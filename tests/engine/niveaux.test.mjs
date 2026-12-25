/* ==========================================================================
   Tests du moteur : niveaux d'expérience (version 1.7), niveaux 9 et 10 (version 1.14 ; le niveau 10 : la veillée, le récit lot 7).
   Lancer seul : node --test tests/engine/niveaux.test.mjs (ou node tests/run-tests.mjs niveaux).
   ========================================================================== */

import { acknowledgeChapter, acknowledgeLevel, actionXp, addItem, createInitialState, cropUnlocked, DATA, feedAllHens, findPlot, gainXp, harvest, ingredientOptions, isUnlocked, levelForXp, levelProgress, levelReached, levelUnlocks, maxStage, plant, plantableCropsFor, sellItem, shear, startMilling, startRecipe, testBatir, testCompleteChapter, testGoToChapter, testSetLevel, testWoolReady, unlockLevel, updateChapters, water } from '../../js/engine/index.js';
import { assert, assertEqual, atChapter, atelier, auto5, farm, fillCows, fillSheep, garden, holdNights, matin, pature, plantRipe, ranch, reach, runFor, setInv, setStraw, sleepOnce, test } from './aide.mjs';

/* ---------- version 1.7 : niveaux d'expérience ---------- */

test('DATA niveaux : seuils, gains d\'XP, XP des chapitres', () => {
  const N = DATA.NIVEAUX;
  assertEqual(N.SEUILS, [0, 500, 1200, 3000, 7500, 20000, 40000, 80000, 180000, 400000]);
  assertEqual(N.XP, { labourer: 10, ramasser: 2, fabriquer: 10, couper: 10, piocher: 10, faucher: 4, pecher: 15, planter: 10, arroser: 10, recolter: 20, cueillir: 20, oeuf: 10, lait: 30, tondre: 30, cuisiner: 40, cuireFour: 50, moudre: 10, broyer: 10, presser: 10, vendre: 1 });
  // (F2 : les points de technologie d'avant y sont comptés, 200 XP chacun)
  assertEqual([N.AUTO, N.CHAPITRES_XP.slice(0, 4)], [50, [600, 1100, 1600, 3300]]);
  assertEqual([0, 499, 500, 1199, 1200, 400000, 10 ** 7].map(levelForXp), [1, 1, 2, 2, 3, 10, 10]);
  assertEqual(createInitialState(1).progression, { xp: 0, niveau: 1, annonces: [] });
  assertEqual(levelUnlocks(3), { niveau: 3, seuil: 1200, elements: ['silo', 'poulailler', 'marche'], cultures: ['poivron', 'ail', 'fraise', 'ble'], note: null });
  assertEqual([actionXp('arroser'), actionXp('arroser', 1, true), actionXp('recolter', 3, true), actionXp('inconnue')], [10, 5, 30, 0]);
});

test('XP : planter, arroser, récolter, vendre ; un niveau franchi est annoncé une fois', () => {
  const s = garden();
  testSetLevel(s, 1);
  s.progression.xp = 0;
  assert(plant(s, 'potager-1', 'carotte').ok);
  assert(water(s, 'potager-1').ok);
  assertEqual(s.progression.xp, 20);
  findPlot(s, 'potager-1').stade = maxStage(findPlot(s, 'potager-1'));
  harvest(s, 'potager-1');
  assertEqual(s.progression.xp, 40);
  // (la vente : au niveau du Marché)
  const v = garden(), xp = v.progression.xp;
  addItem(v, 'carotte', 6);
  const r = sellItem(v, 'carotte', 6); // 6 × 2 pièces
  assertEqual([r.gain, v.progression.xp - xp], [12, 12]);
  assertEqual(s.progression.annonces, []);
  assertEqual(gainXp(s, 460), [2]);
  assertEqual([s.progression.niveau, s.progression.annonces], [2, [{ niveau: 2, nuit: 1 }]]);
  assertEqual(levelProgress(s), { niveau: 2, xp: 500, debut: 500, fin: 1200, max: false, pct: 0, reste: 700 });
  assertEqual(gainXp(s, 10000), [3, 4, 5], 'plusieurs niveaux d\'un coup');
  assertEqual(s.progression.annonces.map((a) => a.niveau), [2, 3, 4, 5]);
  assertEqual(acknowledgeLevel(s).restantes, 3);
  assertEqual([gainXp(s, 0), gainXp(s, -5)], [[], []]);
  testSetLevel(s, 10);
  assertEqual(levelProgress(s).max, true);
});

test('XP : l\'asperseur rapporte la moitié, la nuit donne celle des œufs et du lait', () => {
  const s = auto5('potager');
  s.campagne.chapitre = 3; // version 1.12 : la récolte ne termine pas le chapitre 1 (son XP fausserait le compte)
  const xp0 = s.progression.xp;
  plantRipe(s, 'potager-1', 'carotte'); // planté au clic : 10
  plant(s, 'potager-2', 'carotte'); // 10
  sleepOnce(s);
  const m = matin(s);
  // arrosage de potager-2 par l'asperseur à 7 h : 5 (F2 : plus de robot, la carotte mûre attend)
  assertEqual([findPlot(s, 'potager-1').culture, m.arrosees, s.progression.xp - xp0], ['carotte', 1, 20 + 5]);
  const p = ranch();
  p.poulailler.poules = 2;
  setInv(p, { ble: 5, conserve: 30 });
  feedAllHens(p);
  const x = p.progression.xp;
  const n = sleepOnce(p);
  assertEqual([n.oeufs, p.progression.xp - x], [2, 20]);
  const v = pature();
  fillCows(v, 1);
  setStraw(v, 3);
  const y = v.progression.xp;
  assertEqual([sleepOnce(v).lait, v.progression.xp - y], [1, 30]);
});

test('XP : ateliers (Cuisine 40, Four 50, Moulin 10 par blé), tonte 30, chapitre terminé', () => {
  const s = atelier();
  setInv(s, { ble: 2, farine: 2, oeuf: 3, huile: 1 });
  let x = s.progression.xp;
  startMilling(s, 2);
  runFor(s, 11);
  assertEqual(s.progression.xp - x, 20, '2 blés moulus');
  x = s.progression.xp;
  startRecipe(s, 'pain');
  startRecipe(s, 'omelette');
  runFor(s, 20);
  assertEqual(s.progression.xp - x, 50 + 40);
  const t = pature();
  fillSheep(t, 1);
  testWoolReady(t);
  x = t.progression.xp;
  assert(shear(t, t.paturage.moutons[0].id).ok);
  assertEqual(t.progression.xp - x, 30);
  const c = farm();
  x = c.progression.xp;
  assert(testCompleteChapter(c).ok);
  assertEqual(c.progression.xp - x, DATA.NIVEAUX.CHAPITRES_XP[0], 'chapitre 1 terminé : 600 XP (F2 : ses 2 points de technologie compris)');
});

/* --- annonces --- */

test('annonces : un écran de fin par chapitre terminé, vidé un à un', () => {
  const s = atChapter(1);
  assert(testCompleteChapter(s).ok);
  assert(testCompleteChapter(s).ok);
  assertEqual(s.campagne.annonces.map((a) => a.chapitre), [1, 2]);
  assertEqual(s.campagne.chapitre, 3);
  assertEqual(acknowledgeChapter(s), { ok: true, restantes: 1 });
  assertEqual(s.campagne.annonces.map((a) => a.chapitre), [2]);
  assertEqual(acknowledgeChapter(s), { ok: true, restantes: 0 });
  assertEqual(acknowledgeChapter(s).ok, false);
});

/* --- masquage --- */

test('déblocages : chaque niveau atteint ouvre ses éléments', () => {
  const at = (n, id) => { const s = farm(); testSetLevel(s, n); return isUnlocked(s, id); };
  const groups = { 2: ['cuisine'], 3: ['silo', 'poulailler'], 4: ['moulin'], 5: ['four', 'paturage', 'moutons'], 6: ['chaines', 'verger'], 7: ['serre'], 8: ['frigo'] };
  for (const [niv, ids] of Object.entries(groups)) {
    for (const id of ids) {
      assertEqual([id, at(Number(niv) - 1, id)], [id, false], `${id} masqué au niveau ${niv - 1}`);
      assertEqual([id, at(Number(niv), id)], [id, true], `${id} visible au niveau ${niv}`);
      assertEqual([id, at(10, id)], [id, true], `${id} visible ensuite`);
    }
  }
  // un chapitre avancé ne débloque rien par lui-même
  const s = farm();
  s.campagne.chapitre = 6;
  assertEqual([isUnlocked(s, 'four'), isUnlocked(s, 'serre')], [false, false]);
});

test('déblocages : le Potager, la pompe et le Marché sont là dès le départ', () => {
  const s = createInitialState(1);
  assertEqual(levelReached(s), 1);
  for (const id of ['potager', 'panneau', 'batterie', 'comptoir']) assertEqual([id, isUnlocked(s, id)], [id, true]);
  assertEqual(unlockLevel('potager'), 1);
  assertEqual(['cuisine', 'silo', 'moulin', 'four', 'chaines', 'serre', 'frigo'].map(unlockLevel), [2, 3, 4, 5, 6, 7, 8]);
});

test('masquage : un niveau plus bas ne détruit rien de ce que la partie possède', () => {
  const s = createInitialState(1);
  s.pieces = 5000;
  addItem(s, 'ble', 1);
  assert(plant(s, 'potager-1', 'ble').ok, 'les actions du moteur restent libres : le masquage est celui de l\'interface');
  assert(testBatir(reach(s, 'poulailler'), 'poulailler').ok);
  testSetLevel(s, 1);
  assertEqual([findPlot(s, 'potager-1').culture, s.poulailler.construit], ['ble', true]);
  assertEqual([cropUnlocked(s, 'ble'), isUnlocked(s, 'poulailler')], [false, false]);
  assertEqual(plantableCropsFor(s, 'potager').includes('ble'), false, 'le blé n\'est pas proposé avant le niveau 3');
});

/* --- migration --- */

/* --- mode test --- */

test('mode test Lot 9 : valider le chapitre en cours', () => {
  const s = atChapter(1);
  assertEqual(testCompleteChapter(s), { ok: true, chapitre: 2, fini: false });
  assertEqual(s.campagne.annonces.map((a) => a.chapitre), [1]);
  for (let i = 0; i < 5; i++) testCompleteChapter(s);
  assertEqual([s.campagne.chapitre, s.campagne.fini], [7, false]);
  assertEqual(testCompleteChapter(s), { ok: true, chapitre: 7, fini: true });
  assertEqual(testCompleteChapter(s).ok, false, 'la campagne est terminée');
});

test('mode test Lot 9 : aller à un chapitre donné (et au niveau qui va avec)', () => {
  const s = createInitialState(1);
  s.campagne.compteurs.laines = 12;
  s.campagne.annonces.push({ chapitre: 1, nuit: 1 });
  assertEqual(testGoToChapter(s, 4), { ok: true, chapitre: 4, fini: false });
  assertEqual([s.campagne.compteurs.laines, s.campagne.annonces], [0, []], 'compteurs et annonces remis à zéro');
  assertEqual(levelReached(s), DATA.NIVEAUX.CHAPITRE_NIVEAU[3]);
  assertEqual([isUnlocked(s, 'four'), isUnlocked(s, 'frigo')], [true, false]);
  assertEqual(testGoToChapter(s, 8), { ok: true, chapitre: 7, fini: true });
  assertEqual(isUnlocked(s, 'frigo'), true);
  assertEqual(testGoToChapter(s, 2), { ok: true, chapitre: 2, fini: false });
  assertEqual([s.campagne.fini, levelReached(s)], [false, 2]);
  assertEqual(testGoToChapter(s, 0).ok, false);
  assertEqual(testGoToChapter(s, 9).ok, false);
  assertEqual(testGoToChapter(s, 'abc').ok, false);
  s.campagne.compteurs.carottes = 20;
  testGoToChapter(s, 2);
  updateChapters(s);
  assertEqual(s.campagne.chapitre, 2, 'aller à un chapitre ne le valide pas tout de suite');
});

test('sérialisation JSON Lot 9 : la campagne fait l\'aller-retour', () => {
  const s = atChapter(6);
  holdNights(s, 3, 48);
  testCompleteChapter(s);
  const copy = JSON.parse(JSON.stringify(s));
  assertEqual(copy, s);
  assert(sleepOnce(copy) !== null && sleepOnce(s) !== null);
  assertEqual(JSON.parse(JSON.stringify(copy)), JSON.parse(JSON.stringify(s)), 'la partie continue à l\'identique');
});

/* ---------- version 1.14 (v2, lot 10) : niveaux 9 et 10 ---------- */

function atLevel10() {
  const s = farm();
  setInv(s, { conserve: 500 });
  testSetLevel(s, 10);
  s.pieces = 100000;
  return s;
}

// (l'enveloppe de Maurice, au niveau 9, est retirée avec le récit à la bascule, I9h : une partie d'avant qui la
// garde est remboursée à la migration, js/engine/migration-avant.js ; test : village-migration)

// Le récit, lot 7 (archive/jeu-avant-ile:docs/recit/plan.md) : les commerces du niveau 10 disparaissent ; la veillée à la ferme les
// remplace (le jeu d'avant ; sur l'île, la veillée du village : js/engine/fetes-village.js).
test('le récit, lot 7 : au niveau 10, la veillée à la ferme ; plus de commerce', () => {
  const s = farm();
  testSetLevel(s, 9);
  assertEqual(isUnlocked(s, 'veillee'), false, 'pas avant le niveau 10');
  const t = atLevel10();
  assertEqual(isUnlocked(t, 'veillee'), true);
  assertEqual(unlockLevel('veillee'), 10);
  assertEqual('commerce' in t, false, 'plus d\'état du commerce');
});

test('échelle des transformations : une recette sans perte quel que soit l\'intrant', () => {
  // valeur d'une unité prise : le prix effectif de l'intrant le plus cher
  const valeur = (items) => Math.max(...items.map((it) => DATA.OBJETS[it].prix));
  // un plat « l'un ou l'autre » se vend au moins ce que coûtent ses ingrédients, quelle que soit l'option
  for (const [id, r] of Object.entries(DATA.RECETTES)) {
    if (r.transformation || !r.ingredients.some((ing) => ing.ou)) continue;
    const cout = r.ingredients.reduce((t, ing) => t + valeur(ingredientOptions(ing)) * ing.qte, 0);
    assert(DATA.OBJETS[id].prix >= cout, `${id} : ${DATA.OBJETS[id].prix} < ${cout}`);
  }
  // F13 (docs/jeu.md § 16) : l'ail des ours et la salicorne dans le bocal, le saumon dans la quenelle (F15 : l'ail des
  // ours à 5, plus doublé comme une culture)
  assertEqual([DATA.OBJETS.bocal_legumes.prix, DATA.OBJETS.quenelle_poisson.prix, DATA.OBJETS.poisson_grille.prix], [27, 23, 12], 'la quenelle : au prix du poisson le plus cher, le thon');
  assert(ingredientOptions(DATA.RECETTES.quenelle_poisson.ingredients[1]).includes('anchois'), 'l\'anchois fait aussi des quenelles');
  // les lingots valent au moins leurs 4 minerais et leur bois
  for (const m of ['fer', 'cuivre', 'or', 'platine']) {
    const r = DATA.RECETTES['lingot_' + m];
    const cout = r.ingredients.reduce((t, ing) => t + DATA.OBJETS[ing.item].prix * ing.qte, 0);
    assert(DATA.OBJETS['lingot_' + m].prix >= cout, `lingot_${m}`);
  }
});
