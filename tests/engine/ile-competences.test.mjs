/* ==========================================================================
   Tests du moteur : les compétences (docs/jeu.md § 16, F20 lot c ; js/engine/competences.js).
   - huit compétences, niveaux 1 à 10 (COMPETENCES.SEUILS) ; un point par geste du joueur, un par action d'un villageois ;
   - niveaux 3 et 7 : une action de plus par jour (le joueur à ses outils, un villageois à son matin) ;
   - niveaux 5 et 9 : un de plus à chaque geste qui produit ;
   - le maître (niveau 10) : la pêche mord à chaque lancer (deux secondes au plus), une préparation sur cinq en double,
     cinq de plus au rocher qui se brise…
   Lancer seul : node tests/run-tests.mjs ile-competences.
   ========================================================================== */

import {
  arriverVillageois,
  attribuer,
  castLine,
  countItem,
  DATA,
  donnerOutil,
  exercer,
  ficheCompetences,
  gainActionXp,
  gestesMax,
  niveauCompetence,
  niveauDesPoints,
  preparationEnDouble,
  produitDuGeste,
  servicesDuJour,
  tachesNuit,
  testMaisonVillageois,
} from '../../js/engine/index.js';
import { assert, assertEqual, boite, partie, poserPortEssai, test } from './aide.mjs';

const S = DATA.COMPETENCES.SEUILS;
// Les points du niveau `n`.
const pointsDu = (n) => S[n - 1];
const avecNiveau = (o, k, n) => {
  o.competences = { pts: { [k]: pointsDu(n) }, suites: {} };
  return o;
};

// La partie de test : le port, une maison et son villageois, la boîte garnie ; tous les outils au joueur.
function ile() {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 60 });
  assert(testMaisonVillageois(s).ok, 'la maison');
  const r = arriverVillageois(s, { direct: true });
  assert(r.ok, r.error || 'il arrive');
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  return { s, v: r.villageois };
}

test("les niveaux : 1 à 10 d'après les points cumulés", () => {
  assertEqual(S.length, 10, 'dix niveaux');
  assertEqual(niveauDesPoints(0), 1, 'au départ');
  assertEqual(niveauDesPoints(S[1] - 1), 1, 'juste avant le 2');
  assertEqual(niveauDesPoints(S[1]), 2, 'le 2');
  assertEqual(niveauDesPoints(S[9] + 1000), 10, 'au-delà : 10');
  const f = ficheCompetences(avecNiveau({}, 'minage', 10));
  assertEqual(f.length, 8, 'huit compétences');
  const m = f.find((c) => c.id === 'minage');
  assertEqual([m.niveau, m.fin], [10, null], "le maître n'a plus de suivant");
});

test('le joueur : un point par geste de la compétence ; rien pour un geste automatique ni hors compétence', () => {
  const s = partie(1);
  gainActionXp(s, 'couper');
  gainActionXp(s, 'recolter');
  gainActionXp(s, 'recolter', 1, true);
  gainActionXp(s, 'ramasser');
  assertEqual(s.competences.pts, { bucheronnage: 1, agriculture: 1 }, 'couper et récolter');
});

test("niveaux 3 et 7 : une action de plus par jour à l'outil de la compétence", () => {
  const s = partie(1);
  const avant = gestesMax(s, 'hache');
  avecNiveau(s, 'bucheronnage', 3);
  assertEqual(gestesMax(s, 'hache'), avant + 1, 'niveau 3');
  avecNiveau(s, 'bucheronnage', 7);
  assertEqual(gestesMax(s, 'hache'), avant + 2, 'niveau 7');
  assertEqual(gestesMax(s, 'pioche'), avant, 'les autres outils : rien');
});

test('niveaux 5 et 9 : un de plus par geste qui produit ; le maître, son bonus à la fin', () => {
  assertEqual(
    produitDuGeste(avecNiveau({}, 'agriculture', 4), 'agriculture', { ble: 2 }, { fin: true }),
    { ble: 2 },
    'niveau 4 : rien',
  );
  assertEqual(produitDuGeste(avecNiveau({}, 'agriculture', 5), 'agriculture', { ble: 2 }), { ble: 3 }, 'niveau 5 : +1');
  assertEqual(produitDuGeste(avecNiveau({}, 'agriculture', 9), 'agriculture', { ble: 2 }), { ble: 4 }, 'niveau 9 : +2');
  const M = avecNiveau({}, 'minage', 10);
  assertEqual(produitDuGeste(M, 'minage', { pierre: 1 }), { pierre: 3 }, 'un coup : +2, pas le bonus du maître');
  assertEqual(
    produitDuGeste(M, 'minage', { pierre: 1 }, { fin: true, objetMaitre: 'fer' }),
    { pierre: 3, fer: 5 },
    'le rocher se brise : +5 minerais',
  );
});

test('le maître de la cuisine et de la manufacture : une préparation sur cinq en double', () => {
  const M = avecNiveau({}, 'cuisine', 10);
  const doubles = Array.from({ length: 10 }, () => preparationEnDouble(M, 'cuisine'));
  assertEqual(doubles.map((d) => (d ? 1 : 0)).join(''), '0000100001', 'la cinquième, la dixième');
  const N = avecNiveau({}, 'cuisine', 9);
  assert(
    !Array.from({ length: 10 }, () => preparationEnDouble(N, 'cuisine')).some(Boolean),
    'avant le maître : jamais',
  );
});

test('la pêche : un point par lancer ; le maître a une touche à chaque fois, en deux secondes au plus, +2 poissons', () => {
  const s = partie(1);
  s.outils = { canne: true, choisi: 'canne' };
  const r = castLine(s, 'lac');
  assert(r.ok, r.error);
  assertEqual([s.competences.pts.peche, r.attente], [1, null], "un point, l'attente ordinaire");
  avecNiveau(s, 'peche', 10);
  for (let k = 0; k < 3; k++) {
    const avant = (o) => countItem(s, o);
    const pris = Object.fromEntries(Object.keys(DATA.CANNE.PRISES.lac).map((o) => [o, avant(o)]));
    const x = castLine(s, 'lac');
    assert(x.ok && x.poisson, `une touche à chaque lancer : ${JSON.stringify(x)}`);
    assertEqual(x.attente, DATA.COMPETENCES.LISTE.peche.MAITRE.attente, 'deux secondes au plus');
    assertEqual(countItem(s, x.poisson) - pris[x.poisson], 3, '1 + 2 (niveaux 5 et 9)');
  }
});

test("un villageois : un point par action de son métier, une action de plus au matin au niveau 3 ; les gestes du joueur n'y comptent pas", () => {
  const { s, v } = ile();
  donnerOutil(s, v.id, 'faux');
  assert(attribuer(s, v.id, 'fauchage').ok, 'la tâche');
  const A = servicesDuJour(s, v)[0];
  avecNiveau(v, 'agriculture', 3);
  assertEqual(servicesDuJour(s, v)[0], A + 1, 'niveau 3 : une de plus le matin');
  v.competences = { pts: {}, suites: {} };
  tachesNuit(s);
  assertEqual(v.competences.pts.agriculture, v.travail.actions, 'un point par action');
  assertEqual(niveauCompetence(s, 'agriculture'), 1, 'le joueur : rien');
  assert(!(s.competences && s.competences.pts && s.competences.pts.agriculture), 'ses points restent les siens');
  exercer(s, 'agriculture', 5);
  assertEqual(v.competences.pts.agriculture, v.travail.actions, 'et ceux du joueur ne vont pas au villageois');
});
