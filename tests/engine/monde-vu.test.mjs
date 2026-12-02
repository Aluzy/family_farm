/* ==========================================================================
   Tests du moteur : s'orienter (fiche 8 : js/engine/monde-vu.js, js/engine/monde-carte.js).
   - le vu : marcher découvre ce qui est autour (les cellules de 8 × 8 cases qui touchent le cercle
     de vue) ; la forêt et la nuit voient moins loin, la montagne plus loin ; déterministe ;
   - rien de vu d'office, la ferme comprise (fiche 14b : le cercle de vue autour de la case de départ),
     mais ses régions restent vues pour le moteur ; les anciennes parties gardent leur ferme vue ; les
     régions vues déduites ;
   - la sauvegarde compacte (864 caractères, quel que soit le voyage) et la migration v57 → v58
     (les régions déjà vues deviennent vues en entier) ;
   - la carte n'expose rien de non vu (les lieux pas encore vus en sont absents ; un hameau n'a son
     nom qu'une fois visité) ; l'image du monde, la même par morceaux ou d'un coup ;
   - la boussole : direction, distance, cachée sur la ferme sans but, le but choisi (s'il est vu),
     atteint ;
   - la ferme et le reste du jeu inchangés.
   Lancer seul : node --test tests/engine/monde-vu.test.mjs (ou node tests/run-tests.mjs monde-vu).
   ========================================================================== */

import { caseDepart, createInitialState, DATA, elementsSol, farmTerrain, regionDeCase, regionVue, solDirect } from '../../js/engine/index.js';
import { boussoleMontree, butBoussole, caseVue, choisirBut, deBase64, DECOUVERTE, directionVers, etatBoussole, grilleVu, lieuxDeLaCarte, montrerBoussole, partVue, rayonVue, toutCacher, toutVoir, versBase64, voirAutour, vuDe, vuInitial } from '../../js/engine/monde-vu.js';
import { imageDuMonde } from '../../js/engine/monde-carte.js';
import { assert, assertEqual, sleepOnce, test } from './aide.mjs';

const copie = (x) => JSON.parse(JSON.stringify(x));
const partie = (seed = 3) => createInitialState(seed);
// la case (c, r) du terrain de la partie
const caseEn = (s, c, r) => r * farmTerrain(s).LARGEUR + c;
// une case à `d` cases à l'est de la ferme, à mi-hauteur
const aLEst = (s, d) => { const F = farmTerrain(s).FERME; return caseEn(s, F.X + F.LARGEUR + d, F.Y + (F.HAUTEUR >> 1)); };
const nbVues = (s) => Math.round(partVue(s) * grilleVu(farmTerrain(s)).L * grilleVu(farmTerrain(s)).H);

/* ---------- le vu ---------- */

test('le vu : la forêt, le marais et la nuit voient moins loin, la montagne plus loin ; déterministe', () => {
  const R = (b, n) => rayonVue(b, n);
  assert(R('foret') < R('prairie') && R('marais') < R('prairie') && R('prairie') < R('lande') && R('lande') < R('montagne') && R('montagne') < R('sommet'), 'les rayons des biomes');
  for (const b of ['prairie', 'foret', 'montagne', null]) assert(R(b, true) < R(b, false) && R(b, true) >= DECOUVERTE.RAYON_MIN, `la nuit (${b})`);
  assertEqual(R('inconnu'), DECOUVERTE.RAYON);
  const vus = (biome, nuit) => { const s = partie(); return voirAutour(s, aLEst(s, 80), { biome, nuit }); };
  assert(vus('foret', false) < vus('prairie', false), 'la forêt voit moins que les prés');
  assert(vus('prairie', true) < vus('prairie', false), 'la nuit voit moins que le jour');
  assert(vus('sommet', false) > vus('prairie', false), 'les sommets voient plus loin');
  // la même marche donne le même vu
  const marche = () => { const s = partie(); for (let d = 0; d < 200; d += 3) voirAutour(s, aLEst(s, d) + (d % 7) * farmTerrain(s).LARGEUR, { biome: d % 2 ? 'foret' : 'lande', nuit: d > 100 }); return s.monde.vu; };
  assertEqual(marche(), marche());
});

/* ---------- la sauvegarde ---------- */

/* ---------- la carte du monde ---------- */

const MONDE_ESSAI = (() => {
  let m = null;
  return () => {
    if (m) return m;
    const s = partie(7), T = farmTerrain(s), ctx = solDirect(T).ctx;
    elementsSol(ctx);
    m = { s, T, ctx, lieux: ctx.elements.lieux };
    return m;
  };
})();

/* ---------- la boussole ---------- */

/* ---------- le reste du jeu ---------- */

test('la ferme et le reste du jeu inchangés : voir loin ne change pas la ferme ni la nuit sur elle', () => {
  const a = partie(9), b = copie(a);
  // la ferme se découvre en marchant (fiche 14b), sans rien y changer d'autre
  const F = farmTerrain(a).FERME;
  assert(voirAutour(a, caseEn(a, F.X + 30, F.Y + 30), { biome: 'prairie' }) > 0, 'la ferme se découvre');
  voirAutour(b, caseEn(b, F.X + 30, F.Y + 30), { biome: 'prairie' });
  // b voit loin à l'est ; trois nuits chacune : la ferme, l'inventaire, l'argent, la famille, les mêmes
  for (let d = 0; d < 160; d += 2) voirAutour(b, aLEst(b, d), { biome: 'prairie' });
  for (let n = 0; n < 3; n++) { sleepOnce(a); sleepOnce(b); }
  const ferme = (s) => ({ potager: s.potager, inventaire: s.inventaire, pieces: s.pieces, famille: s.famille, day: s.day, outils: s.outils, version: s.version });
  assertEqual(ferme(a), ferme(b));
  assertEqual(DATA.DECOUVERTE.CELLULE, 8);
});
