/* ==========================================================================
   Tests du moteur : Lot 7 : automatisations du niveau 5, robot, arbre des technologies.
   Lancer seul : node --test tests/engine/automatisation.test.mjs (ou node tests/run-tests.mjs automatisation).
   ========================================================================== */

import { absoluteHours, addItem, asperseursPoses, AUTO_TACHES, casesDeLAsperseur, plotAtTile, sousAsperseur, awakeMsAtHour, awakeRequired, buyTech, canSleep, checkMastery, completeChapter, coopCapacity, countItem, createInitialState, DATA, farmTerrain, findPlot, grantTech, irrigate, isAutomated, makePlot, maxStage, newAutoReport, newNightStats, plant, prepTimeMult, recipeTime, recordNight, robotBattery, robotCapacity, robotChargePct, robotNight, figerStation, robotStation, robotStep, robotTaskCapacity, robotTrip, runRobotCharge, sellItem, setSeedReserve, setSemis, siloCapacity, sleep, soilCap, spend, startRecipe, takeItem, techPoints, techPrereqs, techProgress, techStatus, testAddHens, testAddPieces, testAddWheat, testBatir, testEmptyBatteries, testFillBatteries, testSetBuildingLevel5, testUnlockAllTechs, tick, unlockLevel, upgradeRobotBattery, water, wheatTotal } from '../../js/engine/index.js';
import { asperseur, assert, assertEqual, atelier, auto5, farm, garden, growZone, matin, ml, plantRipe, ranch, reach, runFor, setInv, sleepOnce, test, testBase } from './aide.mjs';

// Toute la journée du robot (de 6 h à 20 h) : il fait toute sa liste. Renvoie s.robot
// (recoltes, semees, sansGraine).
function robotJour(s) {
  s.awakeMs = awakeMsAtHour(DATA.ROBOT.HEURE);
  s.robot = null;
  robotStep(s);
  s.awakeMs = awakeMsAtHour(20);
  robotStep(s);
  return s.robot;
}

/* ---------- Lot 7 : automatisations du niveau 5, arbre des technologies ---------- */

// Arbre v2 : état de test où tous les paliers sont ouverts et les PT abondants.
function techReady(s, pt = 99) {
  s.campagne.chapitre = 7;
  s.palier = 7;   // (l'île : le palier tient la place du chapitre)
  techPoints(s).solde = pt;
  return s;
}

test('DATA arbre v2 : 27 nœuds, 6 branches, paliers, points, ressources et prérequis cohérents', () => {
  assertEqual(DATA.AUTOMATISATION, undefined, 'plus d\'automatisation par le niveau 5');
  assertEqual(DATA.TECHNO, { ONGLET: 'techno', SEUIL_PIECES: 100 });
  const T = DATA.ARBRE;
  const N = T.noeuds;
  assertEqual(Object.keys(N).length, 27); // 27 sans la branche Eau (F6, F9 : l'asperseur remplace l'irrigation) ; 33 sans les quatre nœuds de recettes (F2, docs/jeu.md § 16) ; 34 avant la version 1.1 (la Rôtisserie a disparu avec la viande), 33 puis 34 avec la Récolte du verger (1.13), 31 sans Réveil matinal I et II ni Routine familiale (1.19), 37 avec la branche Outils
  assertEqual(T.branches.map((b) => b.nom), ['Énergie', 'Culture', 'Élevage', 'Cuisine', 'Famille', 'Outils']);
  assertEqual(Object.keys(T.PALIERS).map((p) => T.PALIERS[p].chapitre), [1, 3, 4, 5, 7]);
  assertEqual(T.POINTS.CHAPITRES, [2, 3, 3, 4, 4, 5, 5]);
  assertEqual(T.POINTS.MAITRISE.length, 6);
  // les anciens identifiants restent, pour les sauvegardes
  for (const id of ['semis_auto', 'prepa_1', 'prepa_2']) assert(N[id], id);
  assertEqual([N.prepa_1.effet.tempsPrepa, N.prepa_2.effet.tempsPrepa], [80, 80]);
  let pt = 0;
  for (const [id, n] of Object.entries(N)) {
    assert(T.branches.some((b) => b.id === n.branche), `branche de ${id}`);
    assert(Number.isInteger(n.pt) && n.pt > 0 && Number.isInteger(n.prix), `coûts entiers : ${id}`);
    pt += n.pt;
    // chaque nœud coûte aussi des ressources : bois et pierre aux premiers paliers, des lingots ensuite
    assert(Object.keys(n.ressources || {}).length > 0, `${id} : des ressources`);
    if (n.palier >= 3 && id !== 'el_paturage') assert(Object.keys(n.ressources).some((k) => k.startsWith('lingot_')), `${id} : des lingots dès le palier 3 (sauf l'Étable agrandie : du bois et de la pierre)`);
    if (n.palier <= 1) assert(Object.keys(n.ressources).every((k) => k === 'bois' || k === 'pierre'), `${id} : bois et pierre au palier 1`);
    for (const r of n.requiert) {
      if (r.noeud) {
        assert(N[r.noeud], `${id} : ${r.noeud} existe`);
        assert(N[r.noeud].palier <= n.palier, `${id} : prérequis d'un palier inférieur ou égal`);
      }
      if (r.batiment || r.construit || r.appareil) assert(T.batiments[r.batiment || r.construit || r.appareil], `${id} : bâtiment connu`);
    }
  }
  assertEqual(pt, 38, '38 PT pour tout l\'arbre (48 avec la branche Eau, F6 ; 54 avant le retrait des quatre nœuds de recettes, F2 ; 47 avant la branche Outils ; 50 avant la Récolte du verger, version 1.13 ; 52 avant le retrait de Réveil matinal I et II et de la Routine familiale, version 1.19)');
});

test('état initial Lot 7 : aucune technologie, semis réglé sur « même culture »', () => {
  const s = createInitialState(1);
  assertEqual(s.technologies, []);
  assertEqual(s.potager.parcelles.every((p) => p.semis === 'meme' && p.verrou === null), true);
  assertEqual(s.nuit.auto, newAutoReport());
  assertEqual(makePlot(3, 'champ').semis, 'meme');
});

test('arrosage automatique : par un asperseur posé (F9), et pas avant (le niveau 5 ne suffit pas)', () => {
  const s = garden();
  for (const id of ['potager-1', 'potager-2', 'potager-3']) assert(plant(s, id, 'carotte').ok);
  testSetBuildingLevel5(s, 'potager');
  sleepOnce(s);
  assertEqual(s.potager.parcelles.slice(0, 3).map((p) => p.stade), [0, 0, 0], 'niveau 5 sans asperseur : personne n\'arrose');
  asperseur(s, 'potager-1', 'potager-2', 'potager-3');
  const charges = s.arrosoir.charges;
  const r = sleepOnce(s);
  assertEqual([r.auto.arrosees, s.potager.parcelles[0].arrose], [0, false], 'la nuit, les asperseurs n\'arrosent pas');
  const m = matin(s);
  assertEqual(s.potager.parcelles.slice(0, 3).map((p) => p.arrose), [true, true, true], 'avec l\'asperseur : arrosées à 7 h');
  assertEqual(s.arrosoir.charges, charges, 'sans charge d\'arrosoir');
  assertEqual([m.arrosees, m.sansEau, s.irrigation.jour, s.irrigation.cases.length], [3, 0, s.day, 3]);
  assertEqual(irrigate(s), null, 'une fois par jour');
  sleepOnce(s);
  matin(s);
  assertEqual(s.potager.parcelles.slice(0, 3).map((p) => p.stade), [1, 1, 1], 'elles poussent 24 h après (le lendemain à 7 h), puis sont réarrosées');
  assertEqual(s.potager.parcelles.slice(0, 3).map((p) => p.arrose), [true, true, true]);
});

test('asperseur : ses 8 voisines seulement, sans pompe ni électricité (F9)', () => {
  const s = garden();
  const W = farmTerrain(s).LARGEUR;
  const p1 = findPlot(s, 'potager-1');
  assertEqual(DATA.ATELIER.RECETTES.asperseur.entrees, { lingot_platine: 3 });
  assertEqual(DATA.ATELIER.BLOCS.asperseur.dehors, true);
  // un asperseur au-dessus de potager-1 : sa voisine de droite est couverte, celle qui est à 2 tuiles ne l'est pas
  const t = p1.case - W;
  assert(!s.blocs[t] && !plotAtTile(s, t), 'tuile libre au-dessus de potager-1');
  s.blocs[t] = 'asperseur';
  assertEqual(asperseursPoses(s), [t]);
  assertEqual(casesDeLAsperseur(s, t).length, 8);
  assertEqual(casesDeLAsperseur(s, t).sort((a, b) => a - b), [t - W - 1, t - W, t - W + 1, t - 1, t + 1, t + W - 1, t + W, t + W + 1]);
  const proche = s.potager.parcelles.find((p) => p.case === p1.case + 1);
  const loin = s.potager.parcelles.find((p) => p.case === p1.case + 2);
  assert(proche && loin, 'deux parcelles à droite de potager-1');
  for (const p of [p1, proche, loin]) assert(plant(s, p.id, 'carotte').ok);
  s.energie = 0;
  testEmptyBatteries(s);
  s.awakeMs = awakeMsAtHour(DATA.TEMPS.ARROSAGE_HEURE);
  assertEqual(irrigate(s).arrosees, 2);
  assertEqual([p1.arrose, proche.arrose, loin.arrose], [true, true, false], 'la troisième reste sèche');
  assertEqual(sousAsperseur(s, loin), false);
});

test('arrosage automatique : une parcelle déjà arrosée à la main n\'est pas arrosée deux fois, une parcelle mûre n\'est pas arrosée', () => {
  const s = auto5('potager');
  plant(s, 'potager-1', 'carotte');
  plant(s, 'potager-2', 'carotte');
  assert(water(s, 'potager-1').ok);
  s.awakeMs = awakeMsAtHour(6.5);
  assertEqual(irrigate(s), null, 'avant 7 h : rien');
  s.awakeMs = awakeMsAtHour(DATA.TEMPS.ARROSAGE_HEURE);
  const rap = irrigate(s);
  assertEqual(rap.arrosees, 1);
});

test('arrosage automatique : les asperseurs repassent dans la journée pour une plante qui a soif à son tour', () => {
  const s = auto5('potager');
  plant(s, 'potager-1', 'carotte');
  s.awakeMs = awakeMsAtHour(DATA.TEMPS.ARROSAGE_HEURE);
  assertEqual(irrigate(s).arrosees, 1);
  plant(s, 'potager-2', 'carotte'); // semée après 7 h (le robot, ou à la main)
  assertEqual(irrigate(s), null, 'pas avant que les asperseurs aient fini de tourner');
  s.awakeMs = awakeMsAtHour(9);
  const r = irrigate(s);
  assertEqual([r.arrosees, s.potager.parcelles[1].arrose], [1, true], 'repassage : elle est arrosée');
  assertEqual([s.irrigation.cases.length, s.irrigation.faites.length, s.irrigation.arrosees], [1, 2, 2]);
  s.awakeMs = awakeMsAtHour(12);
  assertEqual(irrigate(s), null, 'plus personne n\'a soif : pas de passage');
});

testBase('récolte automatique : parcelles mûres seulement, carottes et graines à la clé', () => {
  const s = auto5('potager');
  plantRipe(s, 'potager-1', 'carotte');
  plant(s, 'potager-3', 'carotte');
  findPlot(s, 'potager-3').stade = 2;
  const graines = countItem(s, 'graine_carotte');
  sleepOnce(s);
  assertEqual(findPlot(s, 'potager-1').culture, 'carotte', 'la nuit, rien ne se récolte');
  matin(s);
  assertEqual(findPlot(s, 'potager-1').culture, null, 'mûre : récoltée par le robot (à 6 h), parcelle libérée');
  assertEqual(countItem(s, 'carotte'), 6);
  assertEqual(s.robot.recoltes.carotte, 6);
  const g = s.robot.recoltes.graine_carotte;
  assert(g === 1 || g === 2, `1 ou 2 graines, obtenu ${g}`);
  assertEqual(countItem(s, 'graine_carotte'), graines + g);
  matin(s);
  assertEqual([findPlot(s, 'potager-3').stade, findPlot(s, 'potager-3').arrose], [2, true], 'pas mûre : arrosée à 7 h, elle poussera au bout de 24 h');
  const t = auto5();
  plantRipe(t, 'potager-1', 'carotte');
  sleepOnce(t);
  matin(t);
  assertEqual([findPlot(t, 'potager-1').culture, t.robot], ['carotte', undefined], 'Zone de culture niveau 1 : pas de robot, rien ne se récolte seul');
});

test('automatisations : elles couvrent toute la Zone de culture, plein champ compris (le blé va au Silo)', () => {
  // les nœuds ne citent plus que la zone ('potager') et la Serre : plus de lieu « champ »
  const N = DATA.ARBRE.noeuds;
  assertEqual([N.ea_irrigation, N.cu_recolte_auto.effet.auto, N.semis_auto.effet.auto],
    [undefined, { recolte: ['potager'] }, { semis: ['potager'] }], 'l\'arrosage : les asperseurs (F9)');
  assertEqual(Object.keys(AUTO_TACHES), ['potager', 'serre', 'poulailler', 'paturage', 'verger']);
  assertEqual(newAutoReport(), { potager: false, serre: false, poulailler: false, arrosees: 0, sansEau: 0, recoltes: {}, semees: 0, sansGraine: 0, nourries: 0, sansBle: 0, tondus: 0 });
  const s = auto5('potager');
  testAddWheat(s, 10);
  addItem(s, 'graine_carotte', 1);
  plantRipe(s, 'potager-1', 'ble');
  plant(s, 'potager-2', 'ble');
  plant(s, 'potager-30', 'carotte'); // la dernière parcelle de la zone, à côté du blé
  const silo = s.silo.ble;
  const r = sleepOnce(s);
  const m = matin(s);
  assertEqual(findPlot(s, 'potager-1').culture, null);
  assertEqual(s.silo.ble, silo + 8, '8 blés, comme au clic');
  assertEqual([findPlot(s, 'potager-2').arrose, findPlot(s, 'potager-30').arrose], [true, true]);
  assertEqual([r.auto.potager, m.arrosees, s.robot.recoltes.ble], [true, 2, 8]);
  assertEqual('champ' in r.auto, false, 'le compte rendu n\'a plus de ligne Champ');
  const t = auto5();
  testAddWheat(t, 10);
  plant(t, 'potager-1', 'ble');
  sleepOnce(t);
  assertEqual(findPlot(t, 'potager-1').stade, 0, 'sans asperseur : pas d\'arrosage automatique');
});

test('automatisations : les 10 nouvelles cultures suivent les mêmes règles que les anciennes', () => {
  // Zone de culture automatisée : riz et houblon sont arrosés et récoltés
  // automatiquement, exactement comme le blé (autoTasks() ne fait aucune
  // distinction de culture, seulement de lieu : voir zones = [potager, serre]
  // dans autoTasks()) : 10 riz, 6 houblons.
  const s = auto5('potager');
  addItem(s, 'riz', 2);
  addItem(s, 'houblon', 1);
  plantRipe(s, 'potager-1', 'riz');
  plantRipe(s, 'potager-2', 'houblon');
  plant(s, 'potager-3', 'riz');
  sleepOnce(s);
  matin(s);
  assertEqual(findPlot(s, 'potager-1').culture, null, 'riz mûr : récolté automatiquement');
  assertEqual(findPlot(s, 'potager-2').culture, null, 'houblon mûr : récolté automatiquement');
  assertEqual(s.robot.recoltes, { riz: 10, houblon: 6 });
  assertEqual(findPlot(s, 'potager-3').arrose, true, 'riz pas mûr : arrosé à 7 h, il poussera au bout de 24 h');

  // Oignon, ail, poivron, épinard, fraise pareil.
  const t = auto5('potager');
  addItem(t, 'graine_oignon', 1);
  addItem(t, 'ail', 1);
  addItem(t, 'graine_epinard', 1);
  plantRipe(t, 'potager-1', 'oignon');
  plantRipe(t, 'potager-2', 'ail');
  plant(t, 'potager-3', 'epinard');
  sleepOnce(t);
  matin(t);
  assertEqual(findPlot(t, 'potager-1').culture, null);
  assertEqual(findPlot(t, 'potager-2').culture, null);
  // Rendement de base : 8 oignons, 6 ails. L'oignon est en mode
  // 'recolte' (comme la tomate) : la récolte rend aussi 1 à 2 graines bonus
  // (ici 2, déterministe avec la graine aléatoire n°1 utilisée par garden()).
  assertEqual(t.robot.recoltes, { oignon: 8, graine_oignon: 2, ail: 6 });
  assertEqual(findPlot(t, 'potager-3').arrose, true);
});

test('Serre : ses bacs arrosés par un asperseur sont notés (state.irrigation.serre) : le personnage n\'ira pas refaire le geste', () => {
  const s = garden();
  s.pieces = 5000;
  testBatir(reach(s, 'serre'), 'serre');
  s.serre.niveau = DATA.NIVEAU_MAX;
  const p = findPlot(s, 'serre-1');
  if (!Number.isInteger(p.case)) p.case = 4242;      // (une case de la carte, comme sur la ferme générée)
  addItem(s, 'cacao', 1);
  assert(plant(s, 'serre-1', 'cacao').ok);
  s.blocs[p.case + 1] = 'asperseur';                // (un asperseur dans la Serre, F9)
  s.awakeMs = awakeMsAtHour(DATA.TEMPS.ARROSAGE_HEURE);
  const r = irrigate(s);
  assert(r && r.arrosees === 1 && findPlot(s, 'serre-1').arrose, 'le bac est arrosé');
  assertEqual(s.irrigation.serre, [p.case], 'noté pour la carte (js/ui/stage.js autoDone : « arroser:<case> »)');
  assertEqual(s.irrigation.cases, [], 'pas d\'asperseur du potager pour lui');
});

test('Serre : automatisée seulement par ses nœuds (Serre autonome)', () => {
  const s = garden();
  s.pieces = 5000;
  testBatir(reach(s, 'serre'), 'serre');
  s.serre.niveau = DATA.NIVEAU_MAX;
  addItem(s, 'cacao', 3);
  plantRipe(s, 'serre-1', 'cacao');
  grantTech(s, 'cu_recolte_auto');
  sleepOnce(s);
  matin(s);
  assertEqual(findPlot(s, 'serre-1').culture, 'cacao', 'les nœuds de la Zone de culture ne touchent pas la Serre');
  assertEqual(isAutomated(s, 'serre'), false);
  grantTech(s, 'cu_serre_auto');
  const r = sleepOnce(s);
  matin(s);
  assertEqual(isAutomated(s, 'serre'), true);
  assertEqual(r.auto.serre, true);
  assert(s.robot.recoltes.cacao > 0, 'récolté tout seul (le robot)');
  assertEqual(findPlot(s, 'serre-1').culture, 'cacao', 'et replanté (Serre autonome)');
});

test('nourrissage automatique : avec la Mangeoire à trémie, et pas avant', () => {
  const s = auto5();
  testAddHens(s, 4);
  testAddWheat(s, 10);
  const r1 = sleepOnce(s);
  assertEqual(r1.oeufs, 0, 'sans la Mangeoire : aucune poule nourrie, aucun œuf');
  assertEqual(s.silo.ble, 10);
  grantTech(s, 'el_mangeoire');
  const r2 = sleepOnce(s);
  assertEqual(r2.oeufs, 4);
  assertEqual(s.silo.ble, 8, '4 poules : 2 blé');
  assertEqual([r2.auto.poulailler, r2.auto.nourries, r2.auto.sansBle], [true, 4, 0]);
  assertEqual(r2.bleConsomme, 2);
});

test('blé insuffisant : les automatisations servent ce qu\'elles peuvent et le signalent (les asperseurs, eux, ne manquent jamais d\'eau)', () => {
  const s = auto5('potager', 'poulailler');
  for (let i = 1; i <= 4; i++) plant(s, `potager-${i}`, 'carotte');
  testAddHens(s, 4);
  s.silo.ble = 1; // de quoi nourrir 2 poules
  const r = sleepOnce(s);
  const m = matin(s);
  assertEqual([m.arrosees, m.sansEau], [4, 0]);
  assertEqual([1, 2, 3, 4].map((i) => findPlot(s, `potager-${i}`).arrose), [true, true, true, true]);
  assertEqual([r.auto.nourries, r.auto.sansBle], [2, 2]);
  assertEqual(r.oeufs, 2);
  assertEqual(s.silo.ble, 0);
});

testBase('semis automatique : sans le nœud, la parcelle récoltée reste vide', () => {
  const s = auto5('potager');
  plantRipe(s, 'potager-1', 'patate');
  sleepOnce(s);
  matin(s);
  assertEqual(findPlot(s, 'potager-1').culture, null);
  assertEqual(countItem(s, 'patate'), 13, 'personne n\'a eu faim : les patates du stock restent');
});

testBase('semis automatique : replante la même culture, arrosée dans la foulée', () => {
  const s = auto5('potager');
  s.technologies.push('semis_auto');
  plantRipe(s, 'potager-1', 'patate');
  plantRipe(s, 'potager-2', 'carotte');
  const r = sleepOnce(s);
  matin(s);
  const p1 = findPlot(s, 'potager-1');
  assertEqual([p1.culture, p1.stade, p1.arrose], ['patate', 0, true]);
  assertEqual(countItem(s, 'patate'), 13 - 1, 'personne n\'a eu faim ; le semis en prend 1');
  const p2 = findPlot(s, 'potager-2');
  assertEqual([p2.culture, p2.stade, p2.arrose], ['carotte', 0, true], 'une graine de carotte de l\'inventaire');
  assertEqual(countItem(s, 'graine_carotte'), 10 - 1 + s.robot.recoltes.graine_carotte - 1, 'une pour la plantation à la main, celles de la récolte, une pour le semis');
  assertEqual(s.robot.semees, 2);
  assertEqual(s.robot.taches.map((x) => x.t), ['recolter', 'planter', 'recolter', 'planter'], 'chaque parcelle récoltée est replantée juste après');
});

testBase('robot : sa batterie tient ROBOT.BATTERIE.TACHES tâches ; vide, il rentre à sa station et repart rechargé', () => {
  const B = DATA.ROBOT.BATTERIE;
  const s = auto5('potager');
  assertEqual([robotTaskCapacity(s), robotChargePct(s)], [B.TACHES, 100], 'neuve : pleine, 100 % d\'autonomie');
  plantRipe(s, 'potager-1', 'patate');
  plantRipe(s, 'potager-2', 'carotte');
  plantRipe(s, 'potager-3', 'patate');
  robotBattery(s).mwh = 2 * B.WH_TACHE * 1000;                 // de quoi faire deux tâches
  s.awakeMs = awakeMsAtHour(12);
  robotStep(s);
  assertEqual([s.robot.i, s.robot.charge, robotBattery(s).mwh], [2, true, 0], 'deux récoltes, puis il rentre se recharger');
  assertEqual(findPlot(s, 'potager-3').culture, 'patate', 'la troisième attend');
  // à sa station, il prend l'électricité de la ferme
  testFillBatteries(s);
  runRobotCharge(s, 10000);
  assertEqual(robotBattery(s).mwh, B.CHARGE_WH_S * 1000 * 10, 'CHARGE_WH_S Wh par seconde');
  robotStep(s);
  assertEqual(s.robot.charge, true, 'pas encore assez chargé pour repartir');
  robotBattery(s).mwh = robotCapacity(s);
  robotStep(s);
  assertEqual([s.robot.charge, s.robot.base, s.robot.debut], [false, 2, absoluteHours(s)], 'rechargé : il repart de sa station');
  s.awakeMs = awakeMsAtHour(14);
  robotStep(s);
  assertEqual([s.robot.i, findPlot(s, 'potager-3').culture], [3, null]);
});

testBase('robot : la station ne charge pas pendant le travail ; la nuit, il se recharge sur les batteries', () => {
  const B = DATA.ROBOT.BATTERIE;
  const s = auto5('potager');
  plantRipe(s, 'potager-1', 'patate');
  testFillBatteries(s);
  robotBattery(s).mwh = robotCapacity(s) - 5000;
  s.awakeMs = awakeMsAtHour(DATA.ROBOT.HEURE);
  robotStep(s);
  runRobotCharge(s, 1000);
  assertEqual(robotBattery(s).mwh, robotCapacity(s) - 5000, 'en route vers la parcelle : rien');
  robotBattery(s).mwh = 0;
  const avant = s.batteries.reduce((t, b) => t + b.chargeMwh, 0);
  s.nuit = s.nuit || {};
  const pris = robotNight(s);
  assertEqual([pris, robotChargePct(s)], [robotCapacity(s), 100]);
  assertEqual(s.batteries.reduce((t, b) => t + b.chargeMwh, 0), avant - robotCapacity(s), 'pris sur les batteries');
  testEmptyBatteries(s);
  robotBattery(s).mwh = 0;
  assertEqual(robotNight(s), 0, 'batteries vides : rien');
  assert(B.TACHES > 0);
});

testBase('robot : un palier d\'autonomie coûte PALIER_PRIX pièces et ajoute PALIER_PCT %', () => {
  const B = DATA.ROBOT.BATTERIE;
  const t = ranch();
  assertEqual(upgradeRobotBattery(t).ok, false, 'sans robot : rien à améliorer');
  const s = auto5('potager');
  s.pieces = B.PALIER_PRIX - 1;
  assertEqual(upgradeRobotBattery(s).ok, false, 'pas assez de pièces');
  s.pieces = B.PALIER_PRIX * 2;
  const r = upgradeRobotBattery(s);
  assertEqual([r.ok, r.autonomie, s.pieces, robotBattery(s).paliers], [true, 100 + B.PALIER_PCT, B.PALIER_PRIX, 1]);
  assertEqual(robotCapacity(s), Math.round(B.TACHES * B.WH_TACHE * 1000 * (100 + B.PALIER_PCT) / 100));
  assertEqual(robotTaskCapacity(s), Math.floor(B.TACHES * (100 + B.PALIER_PCT) / 100));
  robotBattery(s).paliers = B.PALIERS_MAX;
  s.pieces = B.PALIER_PRIX;
  assertEqual(upgradeRobotBattery(s).ok, false, 'au maximum');
});

testBase('robot : à 6 h il dresse sa liste, puis fait chaque tâche après son trajet et ROBOT.MINUTES de travail', () => {
  const s = auto5('potager');
  s.technologies.push('semis_auto');
  plantRipe(s, 'potager-1', 'patate');
  plantRipe(s, 'potager-2', 'carotte');
  s.nuitEnCours = { ms: 0, minuit: false };
  assertEqual([robotStep(s), s.robot], [0, undefined], 'pas la nuit');
  s.nuitEnCours = null;
  s.awakeMs = awakeMsAtHour(DATA.ROBOT.HEURE);
  robotStep(s);
  assertEqual([s.robot.taches.length, s.robot.i, findPlot(s, 'potager-1').culture], [2, 0, 'patate'], 'deux récoltes à faire');
  const d = robotTrip(s, s.robot, 0);
  const W = farmTerrain(s).LARGEUR, c = findPlot(s, 'potager-1').case, st = robotStation(s);
  const dist = Math.hypot((c % W) - 0.2 - ((st % W) + 1.5), Math.floor(c / W) + 0.95 - (Math.floor(st / W) + 0.95));
  assertEqual(Math.round(d.route * 60 * 1000), Math.round((dist / DATA.ROBOT.VITESSE) * 1000), 'le trajet depuis sa base, à ROBOT.VITESSE tuiles par minute');
  const fin = DATA.ROBOT.HEURE + d.route + d.travail;
  s.awakeMs = awakeMsAtHour(fin - 0.01);
  robotStep(s);
  assertEqual(s.robot.i, 0, 'pas avant d\'être arrivé et d\'avoir travaillé');
  s.awakeMs = awakeMsAtHour(fin);
  robotStep(s);
  assertEqual([s.robot.i, findPlot(s, 'potager-1').culture, s.robot.taches[1].t], [1, null, 'planter'], 'la première récolte ; son semis vient juste après');
  assertEqual(robotTrip(s, s.robot, 1).route, 0, 'le semis : sur place');
  s.awakeMs = awakeMsAtHour(fin + DATA.ROBOT.MINUTES / 60);
  robotStep(s);
  assertEqual([s.robot.i, findPlot(s, 'potager-1').culture, findPlot(s, 'potager-2').culture], [2, 'patate', 'carotte'], 'replantée, la carotte attend son tour');
  s.awakeMs = awakeMsAtHour(12);
  robotStep(s);
  assertEqual([s.robot.i, s.robot.taches.length, s.robot.semees, findPlot(s, 'potager-2').culture, findPlot(s, 'potager-2').stade], [4, 4, 2, 'carotte', 0]);
  plantRipe(s, 'potager-3', 'patate');
  robotStep(s);
  assertEqual(findPlot(s, 'potager-3').stade, maxStage(findPlot(s, 'potager-3')), 'une liste par jour : la parcelle mûre plus tard attend le lendemain');
});

testBase('semis automatique : respecte la réserve de semences', () => {
  // 5 patates en stock + 8 récoltées = 13 avant le semis.
  const essai = (reserve) => {
    const s = auto5('potager');
    s.technologies.push('semis_auto');
    setSeedReserve(s, 'patate', reserve);
    plantRipe(s, 'potager-1', 'patate');
    const r = robotJour(s);
    return { culture: findPlot(s, 'potager-1').culture, patates: countItem(s, 'patate'), rap: r };
  };
  const a = essai(12);
  assertEqual([a.culture, a.patates, a.rap.semees, a.rap.sansGraine], ['patate', 12, 1, 0], '13 − 12 = 1 graine au-delà de la réserve');
  const b = essai(13);
  assertEqual([b.culture, b.patates, b.rap.semees, b.rap.sansGraine], [null, 13, 0, 1], 'toute la réserve est intouchable');
  const c = essai(0);
  assertEqual(c.culture, 'patate');
});

test('semis automatique : sans graine, la parcelle reste vide et le rapport le dit', () => {
  const s = auto5('potager');
  s.technologies.push('semis_auto');
  setInv(s, { conserve: 160, patate: 1 });
  plantRipe(s, 'potager-1', 'patate');
  setSemis(s, 'potager-1', 'verrou', 'carotte'); // des carottes à semer, mais aucune graine de carotte
  const r = robotJour(s);
  assertEqual(findPlot(s, 'potager-1').culture, null, 'pas de graine de carotte : rien à semer');
  assertEqual([r.semees, r.sansGraine], [0, 1]);
});

testBase('semis automatique : sans graine en stock, les carottes récoltées rendent leurs graines et se replantent', () => {
  const s = auto5('potager');
  grantTech(s, 'semis_auto');
  addItem(s, 'graine_carotte', 3);
  for (let i = 1; i <= 3; i++) plantRipe(s, `potager-${i}`, 'carotte');
  const reste = countItem(s, 'graine_carotte');
  if (reste > 0) takeItem(s, 'graine_carotte', reste);
  const r = robotJour(s);
  const plots = ['potager-1', 'potager-2', 'potager-3'].map((id) => findPlot(s, id));
  assertEqual(plots.every((p) => p.culture === 'carotte' && p.stade === 0), true, 'chaque récolte rend au moins une graine : tout est replanté');
  assertEqual([countItem(s, 'carotte'), r.semees, r.sansGraine], [18, 3, 0]);
  assertEqual(countItem(s, 'graine_carotte'), r.recoltes.graine_carotte - 3);
});

test('semis automatique : option par parcelle (désactiver, verrouiller une culture)', () => {
  const s = auto5('potager');
  s.technologies.push('semis_auto');
  for (const id of ['potager-1', 'potager-2', 'potager-3']) plantRipe(s, id, 'patate');
  assertEqual(setSemis(s, 'potager-2', 'off').ok, true);
  assertEqual(setSemis(s, 'potager-3', 'verrou', 'ble').ok, true, 'le blé se verrouille aussi : il pousse dans la zone');
  assertEqual(setSemis(s, 'potager-3', 'verrou', 'carotte').ok, true);
  assertEqual(setSemis(s, 'potager-3', 'verrou', 'cacao').ok, false, 'le cacao ne se plante qu\'en Serre');
  assertEqual(findPlot(s, 'potager-3').verrou, 'carotte', 'un refus ne change pas le réglage');
  assertEqual(setSemis(s, 'potager-1', 'nimporte').ok, false);
  const r = robotJour(s);
  assertEqual(findPlot(s, 'potager-1').culture, 'patate');
  assertEqual(findPlot(s, 'potager-2').culture, null, 'désactivé : reste vide');
  assertEqual(findPlot(s, 'potager-3').culture, 'carotte', 'verrouillé : toujours des carottes');
  assertEqual([r.semees, r.sansGraine], [2, 0], 'une parcelle désactivée n\'est pas comptée comme manque');
  assertEqual(findPlot(s, 'potager-2').semis, 'off');
  setSemis(s, 'potager-3', 'meme');
  assertEqual([findPlot(s, 'potager-3').semis, findPlot(s, 'potager-3').verrou], ['meme', null]);
});

test('semis automatique : aussi pour le plein champ (blé), avec sa réserve', () => {
  const s = auto5('potager');
  s.technologies.push('semis_auto');
  testAddWheat(s, 3);
  plantRipe(s, 'potager-7', 'ble');
  sleepOnce(s);
  matin(s);
  const p = findPlot(s, 'potager-7');
  assertEqual([p.culture, p.stade, p.arrose], ['ble', 0, true]);
  assertEqual(wheatTotal(s), 3 - 1 + 8 - 1, 'plantation à la main, récolte (8), semis');
});

test('temps de préparation : −20 % puis encore −20 %, à tous les ateliers', () => {
  const s = atelier();
  // Lot 14 : pain 10 s et tarte aux pommes 23 s (temps de base des plats divisés par 2) ;
  // le Moulin (5 s) et la Presse (10 s) ne sont pas concernés.
  assertEqual([recipeTime(s, 'pain'), recipeTime(s, 'tarte_pommes'), recipeTime(s, 'farine')], [10, 23, 5]);
  s.technologies.push('prepa_1');
  // Secondes entières, arrondies vers le haut : tarte 23 × 80 % = 18,4 → 19.
  assertEqual([recipeTime(s, 'pain'), recipeTime(s, 'tarte_pommes'), recipeTime(s, 'farine'), recipeTime(s, 'huile')], [8, 19, 4, 8]);
  s.technologies.push('prepa_2');
  assertEqual(prepTimeMult(s), 64);
  assertEqual([recipeTime(s, 'pain'), recipeTime(s, 'tarte_pommes'), recipeTime(s, 'farine')], [7, 15, 4]);
});

test('temps de préparation : la préparation lancée prend le temps réduit, celle en cours garde le sien', () => {
  const s = atelier();
  setInv(s, { farine: 6 });
  assert(startRecipe(s, 'pain').ok);
  assertEqual(s.stations.four.tache.dureeMs, 10000);
  s.pieces = 5000;
  techReady(s);
  addItem(s, 'pierre', 4);
  addItem(s, 'lingot_fer', 2);
  assert(buyTech(s, 'prepa_1').ok);
  assertEqual(s.stations.four.tache.dureeMs, 10000, 'déjà lancée : inchangée');
  runFor(s, 10);
  assertEqual(countItem(s, 'pain'), 1);
  assert(startRecipe(s, 'pain').ok);
  assertEqual([s.stations.four.tache.dureeMs, s.stations.four.tache.resteMs], [8000, 8000]);
  runFor(s, 7);
  assertEqual(countItem(s, 'pain'), 1, 'pas encore finie à 7 s');
  runFor(s, 1);
  assertEqual(countItem(s, 'pain'), 2, 'finie à 8 s au lieu de 10');
});

test('éveil minimal : 30 s (version 1.19 : plus de technologie pour le raccourcir)', () => {
  const s = farm();
  assertEqual(awakeRequired(s), 30);
  s.awakeMs = 20000;
  assertEqual(canSleep(s), false);
  assertEqual(sleep(s), null);
  s.awakeMs = 30000;
  assert(sleep(s) !== null, 'on peut dormir dès 30 s (joueur automatique, essais)');
});

test('prérequis : palier, bâtiment, nœud précédent, PT et pièces', () => {
  const s = createInitialState(1);
  s.pieces = 5000;
  // cu_recolte_auto : palier 3 (chapitre 4), Outils de jardin, 24 tuiles de terre
  assertEqual(techStatus(s, 'cu_recolte_auto'), 'verrouille');
  assertEqual(techPrereqs(s, 'cu_recolte_auto').map((p) => p.ok), [false, false, false]);
  s.campagne.chapitre = 4;
  s.palier = 4;   // (l'île : le palier tient la place du chapitre, paliers.js)
  techPoints(s).solde = 10;
  assertEqual(techPrereqs(s, 'cu_recolte_auto').map((p) => p.ok), [true, false, false]);
  const refus = buyTech(s, 'cu_recolte_auto');
  assertEqual([refus.ok, s.pieces, s.technologies, techPoints(s).solde], [false, 5000, [], 10]);
  // les ressources : 8 bois et 5 pierre pour les Outils de jardin
  addItem(s, 'bois', 8);
  addItem(s, 'pierre', 4);
  assertEqual(buyTech(s, 'cu_outils').error, 'Il manque : 1 🪨 pierre.');
  assertEqual([s.pieces, countItem(s, 'bois')], [5000, 8], 'rien de payé');
  addItem(s, 'pierre', 1);
  assertEqual(buyTech(s, 'cu_outils').ok, true);
  assertEqual([s.pieces, techPoints(s).solde, countItem(s, 'bois'), countItem(s, 'pierre')], [4900, 9, 0, 0], '1 PT + 100 💰 + 8 bois + 5 pierre');
  addItem(s, 'lingot_fer', 5);
  addItem(s, 'lingot_cuivre', 2);
  growZone(s, 23);
  assertEqual(buyTech(s, 'cu_recolte_auto').ok, false, '23 tuiles ne suffisent pas');
  assertEqual(techPrereqs(s, 'cu_recolte_auto')[2].texte, '🟫 24 tuiles de terre', 'version 1.9 : des tuiles à la place du niveau 4 de la zone');
  growZone(s, 24);
  assertEqual(techStatus(s, 'cu_recolte_auto'), 'disponible');
  assertEqual(buyTech(s, 'cu_recolte_auto').ok, true);
  assertEqual([s.pieces, techPoints(s).solde, techStatus(s, 'cu_recolte_auto'), countItem(s, 'lingot_fer')], [4000, 7, 'acquis', 0]);
  assertEqual(buyTech(s, 'cu_recolte_auto').ok, false, 'déjà acquis : pas de deuxième paiement');
  // prérequis « construit » et niveau d'un appareil (version 1.6 : batterie niveau 2)
  assertEqual(techPrereqs(s, 'el_ration').map((p) => p.ok), [true, false], 'Poulailler à construire');
  assertEqual(techPrereqs(s, 'en_delestage').slice(2).map((p) => [p.ok, p.texte]), [[false, '🔋 Batterie niveau 2']]);
  s.batteries[0].niveau = 2;
  assertEqual(techPrereqs(s, 'en_delestage')[2].ok, true);
  // PT insuffisants
  addItem(s, 'bois', 10);
  techPoints(s).solde = 0;
  assertEqual(buyTech(s, 'fa_sommeil').error, 'Pas assez de points de technologie.');
  techPoints(s).solde = 1;
  s.pieces = 99;
  assertEqual(buyTech(s, 'fa_sommeil').error, 'Pas assez de pièces.');
  s.pieces = 100;
  assertEqual(buyTech(s, 'fa_sommeil').ok, true);
  assertEqual([s.pieces, techPoints(s).solde], [0, 0]);
  assertEqual(buyTech(s, 'inconnue').ok, false);
});

test('onglet Arbre des technologies : ajouté la première fois qu\'on possède 100 pièces, et il reste', () => {
  const s = createInitialState(1);
  s.pieces = 99; // isole ce test du montant de départ pour tester le franchissement du seuil
  tick(s, 0.2);
  assertEqual(s.unlockedTabs.includes('techno'), false, '99 pièces : pas encore');
  testAddPieces(s, 1);
  assertEqual(s.unlockedTabs.includes('techno'), true, '100 pièces');
  spend(s, 100);
  tick(s, 0.2);
  assertEqual(s.unlockedTabs.includes('techno'), true, 'ne disparaît plus');
  testAddPieces(s, 500);
  assertEqual(s.unlockedTabs.filter((t) => t === 'techno').length, 1);
  // gagné par une vente
  const v = reach(createInitialState(1), 'marche');
  v.pieces = 98;
  assertEqual(sellItem(v, 'conserve', 1).ok, true);
  assertEqual(v.unlockedTabs.includes('techno'), true, '98 + 3 = 101');
});

test('mode test Lot 7 : un bâtiment au niveau 5, tous les nœuds débloqués', () => {
  const s = createInitialState(1);
  assertEqual(testSetBuildingLevel5(s, 'potager').ok, true);
  assertEqual([s.potager.parcelles.length, 'niveau' in s.potager], [30, false]);
  assertEqual(s.pieces, 350, 'sans rien payer');
  assertEqual(testSetBuildingLevel5(s, 'champ').ok, false, 'le Champ n\'est plus un bâtiment');
  assertEqual(s.champ, undefined);
  assertEqual(testSetBuildingLevel5(s, 'poulailler').error, `Disponible au niveau ${unlockLevel('poulailler')}.`, 'bâti d\'un coup, à son niveau');
  reach(reach(s, 'poulailler'), 'silo');
  assertEqual(testSetBuildingLevel5(s, 'poulailler').ok, true);
  assertEqual([s.poulailler.construit, s.poulailler.niveau, coopCapacity(s)], [true, 5, 24]);
  assertEqual(testSetBuildingLevel5(s, 'silo').ok, true);
  const S = DATA.ATELIER.SILO;
  assertEqual(siloCapacity(s), S.LARGEUR * S.HAUTEUR * S.BLES_PAR_BLOC, 'le Silo : ses blocs');
  assertEqual(testSetBuildingLevel5(s, 'moulin').ok, false);
  assertEqual([isAutomated(s, 'potager'), isAutomated(s, 'poulailler'), isAutomated(s, 'silo')], [false, false, false], 'le niveau 5 n\'automatise plus');
  assertEqual(testUnlockAllTechs(s).ok, true);
  assertEqual([isAutomated(s, 'potager'), isAutomated(s, 'serre'), isAutomated(s, 'poulailler'), isAutomated(s, 'paturage')], [true, true, true, true]);
  assertEqual(s.technologies.slice().sort(), Object.keys(DATA.ARBRE.noeuds).sort());
  assertEqual(s.unlockedTabs.includes('techno'), true);
  assertEqual([awakeRequired(s), prepTimeMult(s)], [30, 64]);
  const t = JSON.parse(JSON.stringify(s));
  assertEqual(t, s, 'l\'état reste sérialisable');
});

testBase('rapport de réveil : ce que les automatisations ont fait', () => {
  const s = auto5('potager', 'poulailler');
  s.technologies.push('semis_auto');
  testAddHens(s, 4);
  testAddWheat(s, 10);
  plantRipe(s, 'potager-1', 'patate');
  plant(s, 'potager-2', 'carotte');
  const r = sleepOnce(s);
  assertEqual([r.auto.potager, r.auto.serre, r.auto.poulailler], [true, false, true]);
  assertEqual('champ' in r.auto, false);
  assertEqual([r.auto.recoltes, r.auto.semees, r.auto.arrosees, r.auto.nourries], [{}, 0, 0, 4], 'la nuit : le nourrissage ; la récolte et le semis sont au robot, l\'arrosage aux asperseurs');
  assertEqual(matin(s).arrosees, 2);
  assertEqual([s.robot.recoltes, s.robot.semees], [{ patate: 8 }, 1]);
  const n = createInitialState(1);
  const rn = sleepOnce(n);
  assertEqual([rn.auto.potager, rn.auto.serre, rn.auto.poulailler, rn.auto.arrosees], [false, false, false, 0]);
});

testBase('une nuit complète au niveau 5 : arrosage, pousse, récolte et semis s\'enchaînent', () => {
  const s = auto5('potager');
  s.technologies.push('semis_auto');
  testFillBatteries(s);
  plant(s, 'potager-1', 'patate');
  const stades = [];
  const recoltes = [];
  for (let i = 0; i < 8; i++) {
    runFor(s, 30);
    recoltes.push(s.robot && s.robot.jour === s.day ? s.robot.recoltes.patate || 0 : 0);
    sleepOnce(s);
    stades.push(findPlot(s, 'potager-1').stade);
  }
  // Arrosée à 7 h (runFor passe 7 h), elle gagne son stade le lendemain à 7 h : elle mûrit
  // le 7e matin, après le passage du robot (sa liste est faite à 6 h) ; le robot la récolte
  // et la replante le 8e matin, les asperseurs l'arrosent à 7 h.
  assertEqual(stades, [0, 1, 2, 3, 4, 5, 6, 0]);
  assertEqual(recoltes, [0, 0, 0, 0, 0, 0, 0, 8], '8 patates récoltées par le robot le 8e matin');
});

test('progression affichée dans l\'arbre : niveaux des bâtiments et appareils', () => {
  const s = auto5('potager');
  const culture = techProgress(s, 'culture');
  // une seule ligne : la Zone de culture (l'ancien Champ n'est plus suivi)
  // (max : le plafond du niveau, ou les tuiles déjà là s'il y en a plus)
  assertEqual(culture.map((e) => [e.cle, e.nom, e.type, e.tuiles, e.max, e.automatise]), [['potager', 'Zone de culture', 'tuiles', 30, Math.max(30, soilCap(s)), true]], 'version 1.9 : les tuiles de terre, plus de niveau');
  assertEqual([DATA.ARBRE.batiments.champ, DATA.ARBRE.suivi.champ], [undefined, undefined]);
  assertEqual(DATA.ARBRE.batiments.potager.nom, 'Zone de culture');
  const energie = techProgress(s, 'energie');
  assertEqual(energie.map((e) => [e.cle, e.type, e.niveau]), [['panneau', 'niveau', 1], ['batterie', 'niveau', 1]]);
  s.panneaux[0].niveau = 3;
  assertEqual(techProgress(s, 'energie')[0].niveau, 3);
  assertEqual(DATA.ARBRE.branches.some((b) => b.id === 'eau'), false, 'plus de branche Eau');
  assertEqual(techProgress(s, 'famille'), []);
  const cuisine = techProgress(s, 'cuisine')[0];
  assertEqual(cuisine.ateliers.map((a) => a.construit), [false, false, false, false], 'le four, la cuisine, le moulin, le mortier');
  assertEqual(techProgress(createInitialState(1), 'elevage').map((e) => e.niveau), [0, 0], 'pas construits : niveau 0');
});

test('points de technologie : chapitres, jalons de maîtrise, mode libre', () => {
  const s = createInitialState(1);
  assertEqual(s.pointsTech, { solde: 0, gagnes: 0, maitrise: [], libre: 0, annonces: [] });
  // chapitre terminé : 2 PT pour le chapitre 1
  completeChapter(s);
  assertEqual([techPoints(s).solde, techPoints(s).gagnes], [2, 2]);
  assertEqual(techPoints(s).annonces[0], { pt: 2, raison: 'Palier 1 franchi' });
  // jalon : 50 pains cuits → 1 PT, une seule fois
  s.campagne.compteurs.pains = 50;
  assertEqual(checkMastery(s), 1);
  assertEqual(checkMastery(s), 0, 'une seule fois');
  assertEqual(techPoints(s).maitrise, ['pains_50']);
  assertEqual(techPoints(s).solde, 3);
  // les 7 chapitres rapportent 26 PT
  const t = createInitialState(1);
  for (let i = 0; i < 7; i++) completeChapter(t);
  assertEqual([t.campagne.fini, techPoints(t).gagnes], [true, 26]);
  // jeu libre : +1 PT toutes les 5 nuits (la nouvelle vision : plus d'autonomie à tenir)
  t.nuit = newNightStats();
  for (let i = 0; i < 5; i++) recordNight(t);
  assertEqual([techPoints(t).libre, techPoints(t).gagnes], [5, 27]);
  // jalon : 5 repas partagés avec des invités
  t.campagne.compteurs.repasInvites = 5;
  checkMastery(t);
  assert(techPoints(t).maitrise.includes('repas_5'));
});

/* --- migration v14 → v15 : le Potager et le Champ deviennent la Zone de culture --- */

// Fiche 28 : la station du robot, figée le temps d'un pas ou d'un rattrapage (figerStation) ; hors de là,
// cherchée à chaque fois (un bloc posé ou ôté se voit tout de suite).
testBase('robot : sa station, figée le temps d\'un pas (fiche 28), revue hors de là', () => {
  const s = auto5('potager');
  const st = robotStation(s);
  assert(Number.isInteger(st), 'une station posée');
  const blocs = s.blocs;
  // figée : la même, même si le bloc change pendant (ce qui n'arrive pas dans un pas)
  const vu = figerStation(s, () => { delete blocs[st]; const a = robotStation(s); blocs[st] = 'station_robot'; return a; });
  assertEqual(vu, st);
  // hors du gel : ôtée, plus de station ; reposée, la revoilà
  delete blocs[st];
  assertEqual(robotStation(s), null);
  blocs[st] = 'station_robot';
  assertEqual(robotStation(s), st);
  // réentrant ; une autre partie n'est pas figée par celle-ci
  const t = auto5('potager');
  delete t.blocs[robotStation(t)];
  assertEqual(figerStation(s, () => figerStation(s, () => [robotStation(s), robotStation(t)])), [st, null]);
});
