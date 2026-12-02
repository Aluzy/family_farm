/* ==========================================================================
   Tests du moteur : énergie du personnage (1.8), houe (1.9, 1.15), pioche, hache, canne à pêche.
   Lancer seul : node --test tests/engine/outils.test.mjs (ou node tests/run-tests.mjs outils).
   ========================================================================== */

import { actionCost, actionsLeft, actionXp, borderMask, brokenRocks, buyHoe, buyTool, caillou, canBorder, castLine, chopsLeft, chopTree, countItem, createInitialState, cutGrass, DATA, eatSnack, enduranceBonus, energyLevel, energyMax, farmTerrain, fellenTrees, findPlot, fishLeft, grassCut, happinessCostPct, hasHoe, hasTool, hoe, hoeableTiles, hoeStatus, isArable, isBuyable, marcheOuvert, mineRock, morceauxDe, OUTILS, ownedTools, plant, plantAll, plotAtTile, ramasserCaillou, ramasserMorceau, respawnRocks, respawnTrees, restoreEnergy, rockGone, runNight, scytheAround, scytheGrass, selectedTool, selectTool, snackEnergy, soilCap, soilCount, terrainLines, testFillEnergy, testSetEnergyZero, testSetLevel, TIRED, toolDef, wakeEnergy, water, zoneTile } from '../../js/engine/index.js';
import {
  assert, assertEqual, champ, garden, growZone, setInv, sleepOnce, T1, test, tireless,
} from './aide.mjs';

// run-tests.mjs importe ce fichier et lit `results`.
/* ---------- version 1.8 (v2, lot 4) : l'énergie du personnage ---------- */

test('version 1.8 : le coût d\'une action dépend du bonheur ; l\'endurance agrandit la jauge', () => {
  const s = garden();
  testSetLevel(s, 1);
  assertEqual([energyMax(s), energyLevel(s), happinessCostPct(s), enduranceBonus(s)], [100000, 100, 70, 0], 'bonheur 60 : −30 %');
  assertEqual(actionCost(s, 'planter'), 2100);
  assertEqual(actionCost(s, 'moudre', 4), 2800, 'moudre : par blé');
  assertEqual(actionCost(s, 'acheter'), 0, 'ce qui n\'est pas une action au clic ne coûte rien');
  for (const m of s.famille.membres) m.bonheur = 0;
  assertEqual(actionCost(s, 'planter'), 3000, 'bonheur 0 : plein tarif');
  for (const m of s.famille.membres) m.bonheur = 100;
  assertEqual(actionCost(s, 'planter'), 1500, 'bonheur 100 : moitié prix');
  testSetLevel(s, 10);
  assertEqual([enduranceBonus(s), energyMax(s)], [45, 145000], '+5 d\'énergie par niveau');
  assertEqual(actionCost(s, 'planter'), 1500, 'le niveau ne change plus le coût');
  assertEqual(actionsLeft(s, 'recolter'), Math.floor(s.energie / actionCost(s, 'recolter')));
  // le plancher : jamais moins de PLANCHER % du coût de base
  const P = DATA.PERSONNAGE, plancher = P.PLANCHER;
  P.PLANCHER = 60;
  try { assertEqual(actionCost(s, 'planter'), 1800, 'bonheur 100 (−50 %), plancher à 60 %'); } finally { P.PLANCHER = plancher; }
});

test('version 1.8 : sans énergie, plus d\'action au clic ; les automatisations restent gratuites', () => {
  const s = garden();
  const avant = s.energie;
  assert(plant(s, 'potager-1', 'carotte').ok);
  assertEqual(s.energie, avant - actionCost(s, 'planter'));
  testSetEnergyZero(s);
  const r = water(s, 'potager-1');
  assertEqual([r.ok, r.error || r.message || r.texte || ''].map(String)[0], 'false');
  assertEqual(findPlot(s, 'potager-1').arrose, false, 'rien n\'est fait');
  assert(water(s, 'potager-1', true).ok, 'l\'arrosage automatique ne demande pas d\'énergie');
  assertEqual(s.energie, 0);
  assert(plant(s, 'potager-2', 'carotte', true).ok);
  testFillEnergy(s);
  assertEqual(s.energie, energyMax(s));
});

test('version 1.8 : manger un aliment dans la journée rend sa valeur (énergie ÷ 5, + 10 %, arrondie au-dessus)', () => {
  const s = garden();
  assertEqual(eatSnack(s, 'carotte').ok, false, 'énergie pleine');
  s.energie = 10000;
  setInv(s, { carotte: 2 });
  assertEqual(snackEnergy(s, 'carotte'), 2000);
  const r = eatSnack(s, 'carotte');
  assertEqual([r.ok, s.energie, countItem(s, 'carotte')], [true, 10000 + snackEnergy(s, 'carotte'), 1]);
  assertEqual(eatSnack(s, 'graine_carotte').ok, false, 'ne se mange pas');
  setInv(s, {});
  assertEqual(eatSnack(s, 'carotte').ok, false, 'plus rien');
  s.energie = energyMax(s) - 1;
  setInv(s, { conserve: 1 });
  assert(eatSnack(s, 'conserve').ok);
  assertEqual(s.energie, energyMax(s), 'jamais au-delà du maximum');
});

test('version 1.8 : le réveil remonte l\'énergie selon le repas du soir', () => {
  const s = garden();
  testSetLevel(s, 1);
  assertEqual([wakeEnergy(s, 100), wakeEnergy(s, 50), wakeEnergy(s, 0)], [100000, 80000, 60000]);
  s.energie = 90000;
  assertEqual(restoreEnergy(s, 0), 90000, 'une énergie plus haute est gardée');
  s.technologies = [...(s.technologies || []), 'fa_sommeil'];
  assertEqual(wakeEnergy(s, 0), 70000, 'Bon sommeil : +10');
  assertEqual(wakeEnergy(s, 100), 100000, 'plafonné au maximum');
  testSetLevel(s, 5);
  assertEqual([energyMax(s), wakeEnergy(s, 100), wakeEnergy(s, 0)], [120000, 120000, 72000 + 10000], 'en % de la jauge, qui grandit avec le niveau');
});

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

test('hache : chaque coup sur un arbre donne du bois, de l\'XP, coûte de l\'énergie ; au COUPES-ième, il tombe', () => {
  const s = garden();
  assertEqual(chopTree(s, '14,25').error, 'Il te faut une hache (à fabriquer à l\'Atelier).');
  s.outils = { hache: true, pioche: false, choisi: 'hache' };
  const [e, xp] = [s.energie, s.progression.xp];
  const r = chopTree(s, '14,25');
  assertEqual([r.ok, r.bois, r.tombe, r.reste, countItem(s, 'bois'), s.energie, s.progression.xp - xp],
    [true, DATA.HACHE.BOIS, false, DATA.HACHE.COUPES - 1, DATA.HACHE.BOIS, e - actionCost(s, 'couper'), DATA.NIVEAUX.XP.couper]);
  let last = null;
  for (let k = 1; k < DATA.HACHE.COUPES; k++) last = chopTree(s, '14,25');
  assertEqual([last.tombe, chopsLeft(s, '14,25'), fellenTrees(s)], [true, 0, ['14,25']], 'au dernier coup, il tombe');
  assertEqual([chopTree(s, '14,25').error, chopTree(s, '20,30').ok], ['Cet arbre est déjà abattu.', true], 'un autre arbre se coupe');
  s.day += 1;
  assertEqual(chopsLeft(s, '20,30'), DATA.HACHE.COUPES - 1, 'les coups reçus restent d\'un jour à l\'autre');
  s.energie = 0;
  assertEqual(chopTree(s, '20,30').error, TIRED);
  assertEqual([DATA.OBJETS.bois.categorie, isBuyable('bois')], ['produit', false], 'le bois se vend, ne se rachète pas');
});

test('pioche : chaque coup sur un rocher donne de la pierre ; au COUPS-ième, il est cassé', () => {
  const s = garden();
  assertEqual(mineRock(s, '25,13').error, 'Il te faut une pioche (à fabriquer à l\'Atelier).');
  s.outils = { hache: false, pioche: true, choisi: 'pioche' };
  const [e, xp] = [s.energie, s.progression.xp];
  const r = mineRock(s, '25,13');
  assertEqual([r.ok, r.pierre, r.casse, countItem(s, 'pierre'), s.energie, s.progression.xp - xp],
    [true, DATA.PIOCHE.PIERRE, false, DATA.PIOCHE.PIERRE, e - actionCost(s, 'piocher'), DATA.NIVEAUX.XP.piocher]);
  let last = r;
  for (let k = 1; k < DATA.PIOCHE.COUPS; k++) last = mineRock(s, '25,13');
  assertEqual([last.casse, rockGone(s, '25,13'), brokenRocks(s), countItem(s, 'pierre')], [true, true, ['25,13'], DATA.PIOCHE.PIERRE * DATA.PIOCHE.COUPS + DATA.PIOCHE.BRIS]);
  assertEqual(mineRock(s, '25,13').ok, false, 'un rocher cassé ne se casse plus');
  assertEqual(mineRock(s, '44,16').ok, true, 'un autre rocher se casse');
  s.energie = 0;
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

test('coup fort (version 1.24) : la hache et la pioche comptent COUPS coups pour ENERGIE fois l\'énergie ; la faux fauche tout autour', () => {
  const s = tireless(garden());
  s.pieces = 1000;
  for (const id of ['hache', 'pioche', 'faux']) assert(buyTool(s, id).ok);
  const CF = DATA.COUP_FORT;
  assertEqual([CF.COUPS, CF.ENERGIE], [2, 2]);
  // la hache : un coup fort puis un coup ordinaire abattent l'arbre (3 coups)
  let e0 = s.energie;
  const a = chopTree(s, 'a1', null, true);
  assertEqual([a.ok, a.fort, a.coups, a.tombe, chopsLeft(s, 'a1')], [true, true, 2, false, 1]);
  assertEqual(e0 - s.energie, actionCost(s, 'couper', 2), 'l\'énergie de deux coups');
  assertEqual(chopTree(s, 'a1').tombe, true, 'le coup suivant l\'abat');
  // la pioche : de même pour un rocher
  const r = mineRock(s, 'r1', null, true);
  assertEqual([r.ok, r.coups, r.casse], [true, 2, false]);
  assertEqual(mineRock(s, 'r1').casse, true);
  // la faux : toutes les touffes données, une seule dépense (ENERGIE fauchages), la fibre au sol
  e0 = s.energie;
  const pts = { '10,20': [{ x: 10, y: 20 }], '20,24': [{ x: 20, y: 24 }], '30,18': [{ x: 30, y: 18 }] };
  const f = scytheAround(s, Object.keys(pts), { carte: 'ferme', points: pts });
  assertEqual([f.ok, f.fauchees, f.fibre, f.morceaux.coup.map((m) => [m.x, m.y])], [true, Object.keys(pts), 3, [[10, 20], [20, 24], [30, 18]]]);
  assertEqual(e0 - s.energie, actionCost(s, 'faucher', 2));
  assertEqual(cutGrass(s).sort(), Object.keys(pts).sort());
  assertEqual(scytheAround(s, Object.keys(pts), null).ok, false, 'déjà fauchées : rien à faucher');
  // sans assez d'énergie, rien n'est compté
  testSetEnergyZero(s);
  assertEqual([chopTree(s, 'a2', null, true).ok, (s.outils.arbres || {}).a2], [false, undefined]);
});

test('canne à pêche : un lancer coûte de l\'énergie ; une prise (truite, brochet) donne le poisson et de l\'XP ; JOUR prises par eau et par jour', () => {
  const s = garden();
  assertEqual(castLine(s, 'etang').error, 'Il te faut une canne à pêche (à fabriquer à l\'Atelier).');
  s.outils = { canne: true, choisi: 'canne' };
  assertEqual(castLine(s, 'ocean').ok, false, 'eau inconnue');
  const vus = new Set();
  let lancers = 0, rien = 0;
  const J = DATA.CANNE.JOUR.etang;
  while (fishLeft(s, 'etang') > 0 && lancers < 200) {
    s.energie = energyMax(s);
    const [e, xp] = [s.energie, s.progression.xp];
    const r = castLine(s, 'etang');
    lancers += 1;
    assert(r.ok, 'lancer');
    assertEqual(s.energie, e - actionCost(s, 'pecher'), 'énergie à chaque lancer');
    if (r.poisson) { vus.add(r.poisson); assertEqual(s.progression.xp - xp, DATA.NIVEAUX.XP.pecher); } else { rien += 1; assertEqual(s.progression.xp, xp, 'pas d\'XP sans prise'); }
  }
  assertEqual(countItem(s, 'truite') + countItem(s, 'brochet'), J, `${J} prises dans l'étang`);
  assert(vus.has('truite') && lancers === J + rien, 'des truites ; les lancers vides ne comptent pas');
  assertEqual(castLine(s, 'etang').ok, false, 'l\'étang ne donne plus aujourd\'hui');
  assertEqual(fishLeft(s, 'mare'), DATA.CANNE.JOUR.mare, 'la mare, si');
  s.day += 1;
  assertEqual(fishLeft(s, 'etang'), J, 'le lendemain, l\'étang redonne');
  s.energie = 0;
  assertEqual(castLine(s, 'etang').error, TIRED);
  // sur beaucoup de lancers, le brochet sort (plus rare que la truite)
  const t = garden();
  t.outils = { canne: true };
  const n = { truite: 0, brochet: 0, rien: 0 };
  for (let k = 0; k < 400; k++) { t.day = k; t.energie = energyMax(t); n[castLine(t, 'etang').poisson || 'rien'] += 1; }
  assert(n.brochet > 40 && n.truite > n.brochet && n.rien > 40, `répartition ${JSON.stringify(n)}`);
  assertEqual([DATA.OBJETS.truite.mangeable, DATA.OBJETS.brochet.mangeable, isBuyable('truite'), isBuyable('brochet')], [true, true, false, false]);
});

/* ---------- version 1.15 : la houe sur toute la carte ---------- */

test('FLU-09 : « Planter partout » plante les parcelles vides dans la limite des graines, de l\'énergie et du niveau', () => {
  const s = garden();
  setInv(s, { conserve: 100, graine_carotte: 6 });
  const e = s.energie, xp = s.progression.xp;
  const r = plantAll(s, 'potager', 'carotte');
  assertEqual([r.ok, r.plantees, r.vides], [true, 6, 6]);
  assertEqual([e - s.energie, s.progression.xp - xp], [6 * actionCost(s, 'planter'), 6 * actionXp('planter')], 'comme 6 plantations à la main');
  assertEqual(plantAll(s, 'potager', 'carotte').ok, false, 'plus de parcelle vide');
  const peu = garden();
  setInv(peu, { conserve: 100, graine_carotte: 4 });
  const r2 = plantAll(peu, 'potager', 'carotte');
  assertEqual([r2.ok, r2.plantees, r2.vides, /graines/i.test(r2.raison)], [true, 4, 6, true], 'stock insuffisant');
  const las = garden();
  setInv(las, { conserve: 100, graine_carotte: 6 });
  las.energie = actionCost(las, 'planter') * 2;
  const r3 = plantAll(las, 'potager', 'carotte');
  assertEqual([r3.plantees, r3.raison], [2, TIRED], 'énergie insuffisante');
  const ver = garden();
  testSetLevel(ver, 1);
  setInv(ver, { conserve: 100, graine_poivron: 6 });
  assertEqual(plantAll(ver, 'potager', 'poivron').ok, false, 'culture pas encore débloquée');
});
