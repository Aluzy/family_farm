/* ==========================================================================
   Tests du moteur : les calculs gardés le temps d'un pas (fiche I9g, les performances ; docs/jeu.md, « Les
   performances »). Ce qui parcourt tous les blocs posés (les pièces closes, les maisons des villageois, les cases
   couvertes, le quai, les cases devant un comptoir, le nombre de blocs et de sols) n'est relevé qu'une fois par pas « en
   lot » (js/engine/blocs.js enLot) : le pas du monde (I9d), et depuis I9g le tick de la page, le pas de la ferme, la nuit
   (advanceNight, runNight). Les pièces closes se reconnaissent sans refaire le texte de tous les blocs.
   Ce qui est verrouillé : le même résultat, octet pour octet, avec et sans ces calculs gardés (reglerLots({ sans })) ;
   aucun calcul gardé ne change pendant son lot (reglerLots({ verifier }) : chacun refait et comparé) ; les maisons
   relevées d'un coup sont celles de chaque boîte.
   Lancer seul : node tests/run-tests.mjs village-lots.
   ========================================================================== */

import { absenceParTranches, arriverVillageois, attribuer, avancerJusqua, bedtimeDue, blocsPoses, commencerObjectifs, createNewGame, DATA, donnerOutil, farmStep, horlogeDe, maisonDeBoite, maisonsMarquees, nightActive, pasDuMonde, piecesCloses, roleDemande, simulatePlay, startNight, simulateOffline, testMaisonVillageois, tick, villageoisDe } from '../../js/engine/index.js';
import { reglerLots } from '../../js/engine/blocs.js';
import { reglerPostes } from '../../js/engine/taches.js';
import { assert, assertEqual, boite, partie, test, poserPortEssai } from './aide.mjs';
import { sousLeSeuil } from './chrono.mjs';

const cloner = (v) => JSON.parse(JSON.stringify(v));
const texte = (s) => JSON.stringify(s);
const PAS_PAR_HEURE = (DATA.TEMPS.SECONDES_PAR_HEURE * 1000) / DATA.VILLAGE.EN_LIGNE.PAS_MS;   // 6

// Avec les réglages des lots `r` le temps de `f` (puis comme dans le jeu).
function avec(r, f) {
  reglerLots(r);
  try { return f(); } finally { reglerLots(); }
}

// L'île des tests d'I9d (village-en-ligne.test.mjs) : `n` maisons et leurs villageois, une tâche et son outil à chacun.
const TACHES = [['bois', 'hache'], ['pierre', 'pioche'], ['fauchage', 'faux'], ['cueillette', null], ['peche', 'canne']];
function ile(n, { monde = true } = {}) {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, `la maison ${k + 1}`);
  for (let k = 0; k < n; k++) assert(arriverVillageois(s, { direct: true }).ok, `le villageois ${k + 1}`);
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  villageoisDe(s).forEach((v, i) => {
    const [t, o] = TACHES[i % TACHES.length];
    if (o) { s.outils[o] = true; assert(donnerOutil(s, v.id, o).ok, `${v.id} : ${o}`); }
    assert(attribuer(s, v.id, t).ok, `${v.id} : ${t}`);
  });
  if (monde) { s.mondePartage = true; horlogeDe(s); s.amities = {}; s.energies = {}; }
  s.awakeMs = 0;
  return s;
}
// Une journée de la page en solo : tick d'une seconde jusqu'à 22 h, la nuit jusqu'au réveil.
function journeeSolo(s) {
  while (!nightActive(s)) { tick(s, 1); if (bedtimeDue(s)) startNight(s); }
  while (nightActive(s)) tick(s, 1);
  s.reveil = false;
}

// (la partie avec les calculs gardés se joue en les vérifiant : chacun refait et comparé à celui qui est gardé, un écart
// lève une erreur ; reglerLots({ verifier }), js/engine/blocs.js)
test('I9g : le pas du monde (jour, nuit, minuit) donne la même partie, octet pour octet, avec et sans les calculs gardés ; aucun ne change pendant son lot', () => {
  const a = ile(8), b = cloner(a);
  for (let h = 1; h <= 30; h++) {
    avec({ verifier: true }, () => avancerJusqua(a, h * PAS_PAR_HEURE));
    avec({ sans: true }, () => avancerJusqua(b, h * PAS_PAR_HEURE));
    assertEqual(texte(a), texte(b), `la même partie à la ${h}e heure`);
  }
  assert(a.day >= 2 && villageoisDe(a).some((v) => v.travail && v.travail.actions > 0), 'une journée, une nuit, du travail');
});

test('I9g : en solo, le tick de la page et la nuit donnent la même partie avec et sans les calculs gardés ; aucun ne change pendant son lot', () => {
  const a = ile(6, { monde: false }), b = cloner(a);
  for (let j = 0; j < 2; j++) {
    avec({ verifier: true }, () => journeeSolo(a));
    avec({ sans: true }, () => journeeSolo(b));
    assertEqual(texte(a), texte(b), `la même partie au matin du jour ${a.day}`);
  }
});

test('I9g : le joueur automatique (sleep, runNight seule) joue la même partie avec et sans les calculs gardés', () => {
  const jouer = () => { const s = createNewGame(1, { nom: 'Simulation' }); commencerObjectifs(s); simulatePlay(s, 'applique', 25); return s; };
  const a = jouer(), b = avec({ sans: true }, jouer);
  assertEqual(texte(a), texte(b), 'la même partie après 25 nuits');
  assert((a.villageois || []).length >= 1, 'un village');
});

test('I9g : les pièces closes reconnues sans refaire le texte des blocs : les mêmes, gardées tant que les blocs sont les mêmes', () => {
  const s = ile(3, { monde: false });
  const p0 = piecesCloses(s);
  // (les mêmes blocs, dans un autre objet : la même liste, comme avant)
  s.blocs = { ...s.blocs };
  assert(piecesCloses(s) === p0, 'les mêmes blocs, recopiés : la même liste');
  const ref = avec({ sans: true }, () => texte(piecesCloses(cloner(s))));
  assertEqual(texte(piecesCloses(s)), ref, 'le même relevé que sans');
  // (une porte reprise : la pièce s'ouvre, le relevé change ; remise, il revient)
  const porte = p0[0].portes[0], sorte = s.blocs[porte];
  delete s.blocs[porte];
  const p1 = piecesCloses(s);
  assert(p1 !== p0 && p1.length === p0.length - 1, 'une pièce de moins');
  assertEqual(texte(p1), avec({ sans: true }, () => texte(piecesCloses(cloner(s)))), 'sans la porte : le même relevé que sans');
  s.blocs[porte] = sorte;
  assertEqual(texte(piecesCloses(s)), ref, 'la porte remise : le relevé d\'avant');
  // (une autre sorte sur une case : relevé à nouveau)
  const mur = Object.keys(blocsPoses(s)).find((k) => DATA.ATELIER.BLOCS[s.blocs[k]] && DATA.ATELIER.BLOCS[s.blocs[k]].ferme && !DATA.ATELIER.BLOCS[s.blocs[k]].porte);
  s.blocs[mur] = 'paillasse';
  assertEqual(texte(piecesCloses(s)), avec({ sans: true }, () => texte(piecesCloses(cloner(s)))), 'un mur changé : le même relevé que sans');
});

test('I9g : les maisons marquées, relevées d\'un coup, sont celles de chaque boîte ; le contrôle d\'un retrait sur une île est rapide', () => {
  const s = ile(12);
  const M = maisonsMarquees(s);
  assertEqual(M.length, 12, 'douze maisons');
  for (const m of M) assert(maisonDeBoite(s, m.boite) === m.piece, `la maison de la boîte ${m.boite}`);
  const v = villageoisDe(s).find((x) => Number.isInteger(x.maison)), dedans = new Set(M.find((m) => m.boite === v.maison).piece.cases);
  let mur = null;
  for (const t of dedans) for (const d of [-1, 1]) if (mur === null && !dedans.has(t + d)) mur = t + d;
  const t0 = performance.now();
  for (let i = 0; i < 100; i++) assertEqual(roleDemande(s, { type: 'bloc.reprendre', args: { case: mur } }), 'proprietaire', 'le mur d\'une maison habitée');
  const ms = (performance.now() - t0) / 100;
  sousLeSeuil(ms, 5, 'un contrôle');
});

test('I9g : un pas dans le pas (la nuit dans le pas du monde) garde le lot du pas : rien de changé', () => {
  const a = ile(4), b = cloner(a);
  for (let i = 0; i < 26 * PAS_PAR_HEURE; i++) pasDuMonde(a);
  avec({ sans: true }, () => { for (let i = 0; i < 26 * PAS_PAR_HEURE; i++) pasDuMonde(b); });
  assertEqual(texte(a), texte(b), 'la même partie');
});

test('perf, niveau 2 : une absence rattrapée par tranches donne la même partie et le même bilan qu\'en une fois', () => {
  for (const nuit of [false, true]) {
    const s = ile(5, { monde: false });
    if (nuit) { while (!nightActive(s)) { tick(s, 1); if (bedtimeDue(s)) startNight(s); } tick(s, 1); }
    const a = cloner(s), b = cloner(s);
    const r1 = simulateOffline(a, 6 * 3600);
    const t = absenceParTranches(b, 6 * 3600);
    let tranches = 0, n = 0;
    while (!t.avancer(() => ++n % 7 !== 0)) tranches += 1;
    assert(tranches > 100, `plusieurs tranches (${tranches})`);
    assertEqual(t.resteMs(), 0, 'tout simulé');
    const r2 = t.bilan();
    assertEqual(texte(r2), texte(r1), nuit ? 'le bilan, parti la nuit' : 'le bilan');
    assert(texte(a) === texte(b), nuit ? 'la même partie, partie la nuit' : 'la même partie, octet pour octet');
  }
});

// (l'heure arrêtée à l'éveil minimal, ce qui la suit n'est plus rejoué à chaque pas : js/engine/energy.js, `repos`)
test('perf, la reprise : une absence donne la même partie et le même bilan qu\'en rejouant tout à chaque pas, partie à toute heure', () => {
  const s = ile(6, { monde: false });
  const rejouer = (depart, secondes, o) => {
    const p = cloner(depart), t = absenceParTranches(p, secondes, o);
    t.avancer();
    const bilan = t.bilan();
    return [texte(bilan), texte(p)];
  };
  const comparer = (depart, secondes, quand) => {
    const [bilan, etat] = rejouer(depart, secondes), [bilan0, etat0] = rejouer(depart, secondes, { sansRepos: true });
    assertEqual(bilan, bilan0, `le bilan, ${quand}`);
    assert(etat === etat0, `la même partie, octet pour octet, ${quand}`);
  };
  // (le réveil et l'éveil minimal qui avance encore ; en journée ; le soir ; une absence qui finit au milieu d'un pas)
  for (const h of [6, 6.5, 9, 13, 20.2, 21.9]) {
    while (6 + s.awakeMs / (DATA.TEMPS.SECONDES_PAR_HEURE * 1000) < h) tick(s, 1);
    comparer(s, 2 * 3600 + 3, `parti à ${h} h`);
  }
  // (la nuit : elle continue, minuit et le réveil compris, puis l'heure s'arrête à l'éveil minimal)
  while (!nightActive(s)) { tick(s, 1); if (bedtimeDue(s)) startNight(s); }
  tick(s, 1);
  comparer(s, 60, 'parti la nuit, revenu avant le matin');
  comparer(s, 2 * 3600, 'parti la nuit, revenu après le matin');
});

test('perf, la reprise : ce qui suit l\'horloge se repose quand elle est arrêtée, et se réveille quand une station livre', () => {
  const s = ile(2, { monde: false });
  s.awakeMs = 4 * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
  const repos = { calme: false }, pas = () => farmStep(s, 5000, { eveilMax: s.awakeMs, repos });
  for (let k = 0; k < 20 && !repos.calme; k++) pas();
  assert(repos.calme, 'au repos après quelques pas');
  // (au repos, une plante arrosée arrivée à terme n'est pas regardée ; une préparation finie la fait regarder)
  const plante = s.potager.parcelles[0] || (s.potager.parcelles[0] = {});
  Object.assign(plante, { culture: 'carotte', stade: 0, arrose: true, arroseH: -1000 });
  pas();
  assertEqual(plante.stade, 0, 'au repos : rien de rejoué');
  s.stations.four = { ...s.stations.four, construit: true, tache: { recette: 'pain', resteMs: 1 } };
  pas();
  assertEqual(s.stations.four.tache, null, 'le pain est prêt');
  assert(plante.stade > 0, 'la livraison a réveillé ce qui suit l\'horloge');
});

test('perf, niveau 3 : sur l\'île, les postes du bûcheron, du carrier, du faucheur gardés autour de leur maison donnent la même partie qu\'en les refaisant', () => {
  const a = ile(10, { monde: false }), b = cloner(a);
  reglerPostes();
  journeeSolo(a);
  journeeSolo(a);
  const gardes = reglerPostes({ sansZones: true });
  try {
    journeeSolo(b);
    journeeSolo(b);
  } finally { reglerPostes(); }
  assert(gardes > 50, `des postes gardés (${gardes})`);
  assert(texte(a) === texte(b), 'la même partie, octet pour octet');
});
