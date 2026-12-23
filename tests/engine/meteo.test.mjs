/* ==========================================================================
   Tests du moteur : G-1, le temps qu'il fait (js/engine/meteo.js, docs/jeu.md).
   - le même ciel pour la même partie ; du beau temps, des averses, de la brume ; rien avant DEPUIS ;
   - l'averse a ses heures ; la brume se lève dans la matinée ;
   - la pluie arrose les cultures de la ferme (pas la Serre), sans eau ni énergie, et seulement pendant l'averse ;
   - au pas de l'horloge (tick), la pluie arrose ;
   - l'arc-en-ciel, certaines fois après l'averse, s'il fait jour : il paraît quand la pluie cesse, en fondu ;
   - la lunette astronomique : l'âge de la lune suit ses phases (nouvelle 0, pleine 0,5) ; elle se fabrique et se pose.
   Lancer seul : node --test tests/engine/meteo.test.mjs (ou node tests/run-tests.mjs meteo).
   ========================================================================== */

import { ageLune, arcEnCiel, arroseesParLaPluie, brume, DATA, findPlot, meteoDuJour, moonPhase, plant, pleut, pluieSurLaFerme, tick } from '../../js/engine/index.js';
import { assert, assertEqual, garden, test } from './aide.mjs';

const M = DATA.METEO;
const copie = (x) => JSON.parse(JSON.stringify(x));
const aHeure = (s, h) => { s.awakeMs = (h - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000; };
// Le premier jour de pluie (et de brume) de la partie.
const premier = (s, sorte) => { for (let d = M.DEPUIS; d < 400; d++) if (meteoDuJour(s, d).sorte === sorte) return d; return null; };

test('G-1 : le même ciel pour la même partie ; du beau temps, des averses, de la brume ; rien avant DEPUIS', () => {
  const a = garden(), b = copie(a);
  const ciel = (s) => Array.from({ length: 360 }, (_, k) => meteoDuJour(s, k + 1));
  assertEqual(ciel(a), ciel(b));
  const n = {};
  for (const m of ciel(a)) n[m.sorte] = (n[m.sorte] || 0) + 1;
  assert(n.clair > 150 && n.pluie > 30 && n.brume > 20, JSON.stringify(n));
  for (let d = 1; d < M.DEPUIS; d++) assertEqual(meteoDuJour(a, d).sorte, 'clair');
  for (const m of ciel(a).filter((x) => x.sorte === 'pluie')) assert(m.debut >= M.PLUIE_HEURES[0] && m.fin > m.debut && m.fin <= 22, JSON.stringify(m));
});

test('G-1 : l\'averse a ses heures ; la brume se lève dans la matinée', () => {
  const s = garden();
  s.day = premier(s, 'pluie');
  const m = meteoDuJour(s);
  assertEqual([pleut(s, m.debut - 0.5), pleut(s, m.debut), pleut(s, m.fin - 0.1), pleut(s, m.fin)], [false, true, true, false]);
  s.day = premier(s, 'brume');
  assert(brume(s, 6) === 1 && brume(s, 8) > 0 && brume(s, 8) < 1 && brume(s, M.BRUME_FIN) === 0, 'elle se lève');
  assertEqual(pleut(s, 12), false);
});

test('G-1 : la pluie arrose les cultures de la ferme, sans eau ni énergie, pendant l\'averse seulement ; au pas de l\'horloge aussi', () => {
  const s = garden();
  s.day = premier(s, 'pluie');
  const m = meteoDuJour(s);
  assert(plant(s, 'potager-1', 'carotte').ok);
  const eau = s.eauMl, energie = s.energie;
  aHeure(s, m.debut - 1);
  assertEqual([pluieSurLaFerme(s), findPlot(s, 'potager-1').arrose], [0, false], 'avant l\'averse');
  aHeure(s, m.debut);
  assertEqual(pluieSurLaFerme(s), 1);
  const p = findPlot(s, 'potager-1');
  assertEqual([p.arrose, s.eauMl, s.energie, s.meteo.arrosees], [true, eau, energie, 1]);
  assertEqual(pluieSurLaFerme(s), 0, 'déjà arrosée');
  // ses cases : la pluie les a arrosées, pas le personnage (la carte n'en fait pas un geste) ; le lendemain, plus rien
  assert(Number.isInteger(p.case), 'la parcelle a sa case');
  assertEqual(arroseesParLaPluie(s), [p.case]);
  s.day += 1;
  assertEqual(arroseesParLaPluie(s), []);
  s.day -= 1;
  // au pas de l'horloge
  const t = garden();
  t.day = s.day;
  assert(plant(t, 'potager-1', 'carotte').ok);
  aHeure(t, m.debut);
  tick(t, 0.2);
  assertEqual(findPlot(t, 'potager-1').arrose, true);
});

test('G-1 : l\'arc-en-ciel, certaines fois après l\'averse, s\'il fait jour ; en fondu', () => {
  const s = garden(), A = M.ARC;
  let avec = 0, pluies = 0;
  for (let d = M.DEPUIS; d < 400; d++) {
    s.day = d;
    const m = meteoDuJour(s);
    if (m.sorte !== 'pluie') { assertEqual(arcEnCiel(s, 15), 0); continue; }
    pluies += 1;
    assertEqual([arcEnCiel(s, m.debut), arcEnCiel(s, m.fin - 0.1), arcEnCiel(s, m.fin + A.DUREE)], [0, 0, 0]);
    const plein = arcEnCiel(s, m.fin + A.DUREE / 2);
    if (!plein) continue;
    avec += 1;
    assert(m.fin < A.FIN_AVANT, 'il fait jour');
    assertEqual(plein, 1);
    assert(arcEnCiel(s, m.fin + A.FONDU / 2) > 0 && arcEnCiel(s, m.fin + A.FONDU / 2) < 1, 'il se lève en fondu');
  }
  assert(avec > 0 && avec < pluies, `certaines fois : ${avec} sur ${pluies}`);
});

test("la lunette : l'âge de la lune suit ses phases", () => {
  const mois = DATA.LUNE.PHASES.reduce((n, p) => n + p.jours, 0);
  for (let d = 1; d <= mois; d++) {
    const a = ageLune(d);
    const id = moonPhase(d).id;
    assert(a >= 0 && a < 1, `jour ${d} : ${a}`);
    if (id === 'pleine') assert(Math.abs(a - 0.5) < 0.1, `pleine, jour ${d} : ${a}`);
    if (id === 'croissante') assert(a > 0.05 && a < 0.45, `croissante, jour ${d} : ${a}`);
    if (id === 'decroissante') assert(a > 0.55 && a < 0.95, `décroissante, jour ${d} : ${a}`);
    if (id === 'nouvelle') assert(a < 0.1 || a > 0.9, `nouvelle, jour ${d} : ${a}`);
  }
  const B = DATA.ATELIER.BLOCS.lunette_astro;
  assertEqual([B.dessin, B.dehors, DATA.ATELIER.RECETTES.lunette_astro.sortie.lunette_astro], ['lunette', true, 1]);
});
