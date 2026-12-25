/* ==========================================================================
   Tests du moteur : houe (1.9, 1.15), pioche, hache, canne à pêche (les gestes du jour : ile-gestes.test.mjs).
   Lancer seul : node --test tests/engine/outils.test.mjs (ou node tests/run-tests.mjs outils).
   ========================================================================== */

import { actionXp, brokenRocks, castLine, chopsLeft, chopTree, countItem, createInitialState, cutGrass, DATA, fellenTrees, findPlot, fishLeft, hasHoe, hasTool, isBuyable, marcheOuvert, mineRock, morceauxDe, OUTILS, ownedTools, plant, plantAll, ramasserMorceau, rockGone, scytheAround, selectedTool, selectTool, testFillEnergy, testSetEnergyZero, testSetLevel, TIRED, toolDef, water } from '../../js/engine/index.js';
import { assert, assertEqual, garden, gestesFaits, setInv, test, tireless, buyHoe, buyTool } from './aide.mjs';

// run-tests.mjs importe ce fichier et lit `results`.
/* (l'énergie du personnage, version 1.8, a laissé la place aux gestes du jour : ile-gestes.test.mjs, F20) */

/* ---------- version 1.9 (v2, lot 5) : la houe ---------- */

test('version 1.9 : la houe s\'achète une fois au Marché', () => {
  const s = garden();
  assertEqual([hasHoe(s), DATA.HOUE.PRIX], [false, 40]);
  s.pieces = 39;
  assertEqual(buyHoe(s).ok, false, 'pas assez de pièces');
  s.pieces = 100;
  assertEqual([buyHoe(s).cost, s.pieces, hasHoe(s)], [40, 60, true]);
  assertEqual([buyHoe(s).ok, s.pieces], [false, 60], 'une seule houe');
});

/* ---------- les outils : pioche, hache, canne à pêche et outil choisi ---------- */

test('outils : la hache et la pioche s\'achètent une fois au Marché ; l\'outil choisi va sur le bouton', () => {
  const s = garden();
  delete s.outils;                                   // (garden donne l'arrosoir)
  delete s.arrosoir;
  assertEqual([selectedTool(s), ownedTools(s), 'outils' in s], [null, [], false], 'au départ : aucun outil, rien d\'enregistré');
  assertEqual(selectTool(s, 'hache').ok, false, 'pas de hache : on ne la choisit pas');
  s.pieces = DATA.HACHE.PRIX - 1;
  assertEqual(buyTool(s, 'hache').ok, false, 'pas assez de pièces');
  s.pieces = 1000;
  assertEqual([buyTool(s, 'hache').cost, s.pieces, hasTool(s, 'hache'), selectedTool(s)], [DATA.HACHE.PRIX, 1000 - DATA.HACHE.PRIX, true, 'hache'], 'le premier outil va sur le bouton');
  assertEqual(buyTool(s, 'hache').ok, false, 'une seule hache');
  assertEqual([buyTool(s, 'houe').ok, hasHoe(s), selectedTool(s)], [true, true, 'hache'], 'la houe passe par buyHoe ; le choix ne change pas');
  assertEqual([buyTool(s, 'pioche').ok, ownedTools(s)], [true, ['houe', 'pioche', 'hache']], 'dans l\'ordre de la barre d\'outils');
  assertEqual([buyTool(s, 'canne').ok, hasTool(s, 'canne'), ownedTools(s)], [true, true, ['houe', 'pioche', 'hache', 'canne']], 'la canne à pêche, quatrième outil');
  assertEqual([selectTool(s, 'pioche').ok, selectedTool(s)], [true, 'pioche']);
  assertEqual(selectTool(s, 'marteau').ok, false, 'outil inconnu');
  assertEqual(OUTILS.map((id) => toolDef(id).ICONE), ['⛏️', '⚒️', '🪓', '🌾‍🔪', '🎣']);
});

test('outils : une partie avec la houe seule l\'a sur le bouton ; le Marché fermé ne vend pas la hache', () => {
  const s = garden();
  s.potager.houe = true;
  assertEqual(selectedTool(s), 'houe');
  s.outils = { hache: false, pioche: false, choisi: 'pioche' };
  assertEqual(selectedTool(s), 'houe', 'un outil choisi qu\'on n\'a pas revient à la houe');
  const t = createInitialState(1);
  t.pieces = 1000;
  assertEqual([marcheOuvert(t), buyTool(t, 'hache').ok], [false, false], 'le Marché ouvre à son niveau');
});

test('hache : chaque coup sur un arbre donne du bois, de l\'XP, coûte un geste ; au COUPES-ième, il tombe', () => {
  const s = garden();
  assertEqual(chopTree(s, '14,25').error, 'Il te faut une hache (à fabriquer à l\'Atelier).');
  s.outils = { hache: true, pioche: false, choisi: 'hache' };
  const xp = s.progression.xp;
  const r = chopTree(s, '14,25');
  assertEqual([r.ok, r.bois, r.tombe, r.reste, countItem(s, 'bois'), gestesFaits(s, 'hache'), s.progression.xp - xp],
    [true, DATA.HACHE.BOIS, false, DATA.HACHE.COUPES - 1, DATA.HACHE.BOIS, 1, DATA.NIVEAUX.XP.couper]);
  let last = null;
  for (let k = 1; k < DATA.HACHE.COUPES; k++) last = chopTree(s, '14,25');
  assertEqual([last.tombe, chopsLeft(s, '14,25'), fellenTrees(s)], [true, 0, ['14,25']], 'au dernier coup, il tombe');
  assertEqual([chopTree(s, '14,25').error, chopTree(s, '20,30').ok], ['Cet arbre est déjà abattu.', true], 'un autre arbre se coupe');
  s.day += 1;
  assertEqual(chopsLeft(s, '20,30'), DATA.HACHE.COUPES - 1, 'les coups reçus restent d\'un jour à l\'autre');
  testSetEnergyZero(s);
  assertEqual(chopTree(s, '20,30').error, TIRED);
  assertEqual([DATA.OBJETS.bois.categorie, isBuyable('bois')], ['produit', false], 'le bois se vend, ne se rachète pas');
});

test('pioche : chaque coup sur un rocher donne de la pierre ; au COUPS-ième, il est cassé', () => {
  const s = garden();
  assertEqual(mineRock(s, '25,13').error, 'Il te faut une pioche (à fabriquer à l\'Atelier).');
  s.outils = { hache: false, pioche: true, choisi: 'pioche' };
  const xp = s.progression.xp;
  const r = mineRock(s, '25,13');
  assertEqual([r.ok, r.pierre, r.casse, countItem(s, 'pierre'), gestesFaits(s, 'pioche'), s.progression.xp - xp],
    [true, DATA.PIOCHE.PIERRE, false, DATA.PIOCHE.PIERRE, 1, DATA.NIVEAUX.XP.piocher]);
  let last = r;
  for (let k = 1; k < DATA.PIOCHE.COUPS; k++) last = mineRock(s, '25,13');
  assertEqual([last.casse, rockGone(s, '25,13'), brokenRocks(s), countItem(s, 'pierre')], [true, true, ['25,13'], DATA.PIOCHE.PIERRE * DATA.PIOCHE.COUPS + DATA.PIOCHE.BRIS]);
  assertEqual(mineRock(s, '25,13').ok, false, 'un rocher cassé ne se casse plus');
  assertEqual(mineRock(s, '44,16').ok, true, 'un autre rocher se casse');
  testSetEnergyZero(s);
  assertEqual(mineRock(s, '44,16').error, TIRED);
  assertEqual([DATA.OBJETS.pierre.categorie, isBuyable('pierre')], ['produit', false], 'la pierre se vend, ne se rachète pas');
});

test('hache et pioche sur une carte : chaque coup lâche un morceau au sol, la chute et le bris deux de plus ; on les ramasse', () => {
  const s = garden();
  s.outils = { hache: true, pioche: true, choisi: 'hache' };
  const ou = { carte: 'ferme', coup: [{ x: 10, y: 20 }, { x: 12, y: 22 }], fin: [{ x: 40, y: 20 }, { x: 52, y: 24 }] };
  const coups = [];
  for (let k = 0; k < DATA.HACHE.COUPES; k++) { testFillEnergy(s); coups.push(chopTree(s, '14,25', ou)); }
  assertEqual(coups.map((r) => [r.morceaux.coup.length, r.morceaux.fin.length]), [[1, 0], [1, 0], [1, DATA.HACHE.CHUTE]], '1 par coup, CHUTE de plus à la chute');
  const B = 2 + 1 + DATA.HACHE.CHUTE;
  assertEqual([countItem(s, 'bois'), morceauxDe(s, 'ferme').length, morceauxDe(s, 'ville').length], [0, B, 0], 'au sol, pas dans l\'inventaire');
  assertEqual(coups[2].morceaux.fin.slice(0, 2).map((m) => [m.item, m.x, m.y]), [['bois', 40, 20], ['bois', 52, 24]], 'là où la cime touche le sol');
  // la pioche : pareil, 1 + 1 + 3 pierres
  for (let k = 0; k < DATA.PIOCHE.COUPS; k++) { testFillEnergy(s); mineRock(s, '25,13', ou); }
  const L = morceauxDe(s, 'ferme');
  assertEqual([L.length, L.filter((m) => m.item === 'pierre').length, new Set(L.map((m) => m.n)).size], [B + 5, 5, B + 5]);
  // ramassés un à un (une fois chacun)
  for (const m of L) assert(ramasserMorceau(s, m.n).ok);
  assertEqual([countItem(s, 'bois'), countItem(s, 'pierre'), morceauxDe(s, 'ferme').length, ramasserMorceau(s, L[0].n).ok], [B, 5, 0, false]);
});

test('coup fort (version 1.24) : la hache et la pioche comptent COUPS coups pour un seul geste ; la faux fauche tout autour', () => {
  const s = tireless(garden());
  s.pieces = 1000;
  for (const id of ['hache', 'pioche', 'faux']) assert(buyTool(s, id).ok);
  const CF = DATA.COUP_FORT;
  assertEqual(CF.COUPS, 2);
  // la hache : un coup fort puis un coup ordinaire abattent l'arbre (3 coups)
  const a = chopTree(s, 'a1', null, true);
  assertEqual([a.ok, a.fort, a.coups, a.tombe, chopsLeft(s, 'a1')], [true, true, 2, false, 1]);
  assertEqual(gestesFaits(s, 'hache'), 1, 'un seul geste (F20 : l\'outil élargit le geste)');
  assertEqual(chopTree(s, 'a1').tombe, true, 'le coup suivant l\'abat');
  // la pioche : de même pour un rocher
  const r = mineRock(s, 'r1', null, true);
  assertEqual([r.ok, r.coups, r.casse], [true, 2, false]);
  assertEqual(mineRock(s, 'r1').casse, true);
  // la faux : toutes les touffes données, un seul geste, la fibre au sol
  const pts = { '10,20': [{ x: 10, y: 20 }], '20,24': [{ x: 20, y: 24 }], '30,18': [{ x: 30, y: 18 }] };
  const f = scytheAround(s, Object.keys(pts), { carte: 'ferme', points: pts });
  // (la fibre ; une graine d'herbe tombe aussi, une fois sur GRAINES.CHANCE)
  assertEqual([f.ok, f.fauchees, f.fibre, f.morceaux.coup.filter((m) => m.item === 'fibre').map((m) => [m.x, m.y])], [true, Object.keys(pts), 3, [[10, 20], [20, 24], [30, 18]]]);
  assert(f.morceaux.coup.every((m) => m.item === 'fibre' || m.item === 'graine_herbe'), 'la fibre et des graines d\'herbe');
  assertEqual(gestesFaits(s, 'faux'), 1);
  assertEqual(cutGrass(s).sort(), Object.keys(pts).sort());
  assertEqual(scytheAround(s, Object.keys(pts), null).ok, false, 'déjà fauchées : rien à faucher');
  // sans geste, rien n'est compté
  testSetEnergyZero(s);
  assertEqual([chopTree(s, 'a2', null, true).ok, (s.outils.arbres || {}).a2], [false, undefined]);
});

test('canne à pêche : un lancer coûte un geste ; une prise donne le poisson et de l\'XP ; JOUR prises par eau et par jour', () => {
  const s = garden();
  assertEqual(castLine(s, 'lac').error, 'Il te faut une canne à pêche (à fabriquer à l\'Atelier).');
  s.outils = { canne: true, choisi: 'canne' };
  assertEqual(castLine(s, 'ocean').ok, false, 'eau inconnue');
  assertEqual(castLine(s, 'etang').ok, false, 'plus d\'étang sur l\'île');
  const vus = new Set();
  let lancers = 0, rien = 0;
  const J = DATA.CANNE.JOUR.lac;
  while (fishLeft(s, 'lac') > 0 && lancers < 200) {
    testFillEnergy(s);
    const xp = s.progression.xp;
    const r = castLine(s, 'lac');
    lancers += 1;
    assert(r.ok, 'lancer');
    assertEqual(gestesFaits(s, 'canne'), 1, 'un geste à chaque lancer');
    if (r.poisson) { vus.add(r.poisson); assertEqual(s.progression.xp - xp, DATA.NIVEAUX.XP.pecher); } else { rien += 1; assertEqual(s.progression.xp, xp, 'pas d\'XP sans prise'); }
  }
  assertEqual(['truite', 'goujon', 'gardon', 'carpe'].reduce((t, p) => t + countItem(s, p), 0), J, `${J} prises au lac`);
  assert(vus.size > 0 && lancers === J + rien, 'des poissons ; les lancers vides ne comptent pas');
  assertEqual(castLine(s, 'lac').ok, false, 'le lac ne donne plus aujourd\'hui');
  assertEqual(fishLeft(s, 'mer'), DATA.CANNE.JOUR.mer, 'la mer, si');
  s.day += 1;
  assertEqual(fishLeft(s, 'lac'), J, 'le lendemain, le lac redonne');
  testSetEnergyZero(s);
  assertEqual(castLine(s, 'lac').error, TIRED);
  assertEqual([DATA.OBJETS.truite.mangeable, DATA.OBJETS.brochet.mangeable, isBuyable('truite'), isBuyable('brochet')], [true, true, false, false]);
});

/* ---------- version 1.15 : la houe sur toute la carte ---------- */

test('FLU-09 : « Planter partout » plante les parcelles vides dans la limite des graines et du niveau (semer ne coûte pas de geste)', () => {
  const s = garden();
  setInv(s, { conserve: 100, graine_carotte: 6 });
  const xp = s.progression.xp;
  const r = plantAll(s, 'potager', 'carotte');
  assertEqual([r.ok, r.plantees, r.vides], [true, 6, 6]);
  assertEqual([gestesFaits(s, 'houe'), s.progression.xp - xp], [0, 6 * actionXp('planter')], 'comme 6 plantations à la main');
  assertEqual(plantAll(s, 'potager', 'carotte').ok, false, 'plus de parcelle vide');
  const peu = garden();
  setInv(peu, { conserve: 100, graine_carotte: 4 });
  const r2 = plantAll(peu, 'potager', 'carotte');
  assertEqual([r2.ok, r2.plantees, r2.vides, /graines/i.test(r2.raison)], [true, 4, 6, true], 'stock insuffisant');
  const las = garden();
  setInv(las, { conserve: 100, graine_carotte: 6 });
  testSetEnergyZero(las);
  assertEqual(plantAll(las, 'potager', 'carotte').plantees, 6, 'sans geste, on sème quand même');
  const ver = garden();
  testSetLevel(ver, 1);
  setInv(ver, { conserve: 100, graine_poivron: 6 });
  assertEqual(plantAll(ver, 'potager', 'poivron').ok, false, 'culture pas encore débloquée');
});
