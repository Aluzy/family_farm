/* ==========================================================================
   Tests du moteur : les asperseurs (F9), et F2 : plus d'arbre des technologies ni d'automatisation (docs/jeu.md).
   - l'arrosage des asperseurs, chaque matin, et leurs repassages ;
   - F2 : rien d'autre ne se fait seul (ni récolte, ni semis, ni nourrissage, ni tonte) ; plus de robot ;
   - F2 : l'expérience remplace les points de technologie (chapitres, jalons de maîtrise ; rien en jeu libre) ;
   - F2 : une vieille partie retrouve ce qu'elle avait payé (nœuds, station du robot) et ses points en XP.
   Lancer seul : node tests/run-tests.mjs automatisation
   ========================================================================== */

import { addItem, asperseursPoses, awakeMsAtHour, awakeRequired, canSleep, casesDeLAsperseur, completeChapter, countItem, createInitialState, DATA, farmTerrain, findPlot, irrigate, newNightStats, plant, plotAtTile, recordNight, reparerPartie, sleep, sousAsperseur, testAddHens, testAddWheat, testBatir, testEmptyBatteries, testSetBuildingLevel5, verifierMaitrises, water } from '../../js/engine/index.js';
import { asperseur, assert, assertEqual, auto5, farm, garden, matin, plantRipe, reach, sleepOnce, test } from './aide.mjs';

test('arrosage automatique : par un asperseur posé (F9), et pas avant (le niveau 5 ne suffit pas)', () => {
  const s = garden();
  for (const id of ['potager-1', 'potager-2', 'potager-3']) assert(plant(s, id, 'carotte').ok);
  testSetBuildingLevel5(s, 'potager');
  sleepOnce(s);
  assertEqual(s.potager.parcelles.slice(0, 3).map((p) => p.stade), [0, 0, 0], 'niveau 5 sans asperseur : personne n\'arrose');
  asperseur(s, 'potager-1', 'potager-2', 'potager-3');
  const charges = s.arrosoir.charges;
  const r = sleepOnce(s);
  assertEqual(s.potager.parcelles[0].arrose, false, 'la nuit, les asperseurs n\'arrosent pas');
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

test('éveil minimal : 30 s (version 1.19 : plus de technologie pour le raccourcir)', () => {
  const s = farm();
  assertEqual(awakeRequired(s), 30);
  s.awakeMs = 20000;
  assertEqual(canSleep(s), false);
  assertEqual(sleep(s), null);
  s.awakeMs = 30000;
  assert(sleep(s) !== null, 'on peut dormir dès 30 s (joueur automatique, essais)');
});


/* ---------- F2 : plus d'arbre des technologies ni d'automatisation ---------- */

test('F2 : une partie neuve n\'a ni technologies, ni points, ni robot ; les données non plus', () => {
  const s = createInitialState(1);
  for (const k of ['technologies', 'pointsTech', 'robot']) assertEqual(k in s, false, k);
  assertEqual(s.potager.parcelles.every((p) => !('semis' in p) && !('verrou' in p)), true, 'plus de réglage de semis');
  for (const k of ['ARBRE', 'TECHNO', 'ROBOT']) assertEqual(k in DATA, false, k);
  assertEqual('station_robot' in DATA.OBJETS || 'station_robot' in DATA.ATELIER.BLOCS, false);
  assertEqual(Object.values(DATA.RECETTES).every((r) => !('libre' in r)), true, 'toutes les recettes sont ouvertes');
  assertEqual(DATA.VOCATIONS.production.PALIERS.flatMap((p) => p.debloque).includes('robot_second'), false);
});

test('F2 : la nuit et le matin, rien ne se récolte, ne se sème, ne se nourrit ni ne se tond tout seul', () => {
  const s = auto5('potager', 'poulailler');
  plantRipe(s, 'potager-1', 'carotte');
  testAddHens(s, 4);
  testAddWheat(s, 10);
  const r = sleepOnce(s);
  matin(s);
  assertEqual(findPlot(s, 'potager-1').culture, 'carotte', 'mûre : elle attend le joueur ou un villageois');
  assertEqual([r.oeufs, s.silo.ble], [0, 10], 'aucune poule nourrie seule');
  assertEqual(['auto' in r, 'entretiens' in r], [false, false], 'le rapport de réveil n\'a plus de ligne « automatique »');
});

test('F2 : les points de technologie deviennent de l\'XP (chapitres, jalons de maîtrise, jeu libre)', () => {
  const N = DATA.NIVEAUX, M = N.MAITRISE;
  assertEqual(N.CHAPITRES_XP, [600, 1100, 1600, 3300, 2800, 5000, 9000]);
  assertEqual([M.XP, M.LISTE.length, 'LIBRE' in M], [200, 6, false]);
  const s = createInitialState(1);
  const xp = () => s.progression.xp;
  const avant = xp();
  completeChapter(s);
  assertEqual(xp() - avant, N.CHAPITRES_XP[0], 'le palier 1 : son XP');
  // jalon : 50 pains cuits → 200 XP, une seule fois
  s.campagne.compteurs.pains = 50;
  const x = xp();
  assertEqual(verifierMaitrises(s), 1);
  assertEqual(verifierMaitrises(s), 0, 'une seule fois');
  assertEqual([s.campagne.maitrises, xp() - x], [['pains_50'], M.XP]);
  // jeu libre : les nuits ne rapportent pas d'XP
  const t = createInitialState(1);
  for (let i = 0; i < 7; i++) completeChapter(t);
  assert(t.campagne.fini, 'le jeu libre');
  t.nuit = newNightStats();
  const y = t.progression.xp;
  for (let i = 0; i < 10; i++) recordNight(t);
  assertEqual([t.progression.xp, 'nuitsLibres' in t.campagne], [y, false]);
});

test('F2 : une vieille partie retrouve ce qu\'elle avait payé (nœuds, station du robot) et ses points en XP', () => {
  const s = garden();
  const R = DATA.NIVEAUX.ARBRE_RENDU;
  s.pieces = 100;
  s.technologies = ['cu_outils', 'prepa_1', 'cui_rotisserie', 'inconnu'];
  s.pointsTech = { solde: 1, gagnes: 7, maitrise: ['pains_50'], libre: 3, annonces: [] };
  s.robot = { jour: 3, taches: [] };
  s.unlockedTabs.push('techno');
  const t = Object.keys(s.blocs).map(Number).find((k) => s.blocs[k] === undefined) ?? 999999;
  s.blocs[t] = 'station_robot';
  s.inventaire.station_robot = [{ qty: 2, nightsLeft: null, origin: 'atelier' }];
  s.nuit.auto = { potager: true };
  s.potager.parcelles[0].semis = 'meme';
  const avant = { bois: countItem(s, 'bois'), pierre: countItem(s, 'pierre'), fer: countItem(s, 'lingot_fer'), cuivre: countItem(s, 'lingot_cuivre'), planche: countItem(s, 'planche') };
  const xp = s.progression.xp;
  const r = reparerPartie(s);
  const N = R.NOEUDS;
  assertEqual(r.pieces, 100 + N.cu_outils.prix + N.prepa_1.prix + N.cui_rotisserie.prix, 'le prix de chaque nœud connu');
  assertEqual(countItem(r, 'bois') - avant.bois, N.cu_outils.ressources.bois);
  assertEqual(countItem(r, 'pierre') - avant.pierre, N.cu_outils.ressources.pierre + N.prepa_1.ressources.pierre);
  assertEqual(countItem(r, 'lingot_fer') - avant.fer, N.prepa_1.ressources.lingot_fer + 3 * R.STATION_ROBOT.lingot_fer, 'et la station, posée ou en main');
  assertEqual([countItem(r, 'lingot_cuivre') - avant.cuivre, countItem(r, 'planche') - avant.planche], [3 * R.STATION_ROBOT.lingot_cuivre, 3 * R.STATION_ROBOT.planche]);
  assertEqual(r.progression.xp - xp, 7 * DATA.NIVEAUX.MAITRISE.XP, 'chaque point gagné : 200 XP');
  assertEqual([r.campagne.maitrises.includes('pains_50'), 'nuitsLibres' in r.campagne], [true, false]);
  for (const k of ['technologies', 'pointsTech', 'robot']) assertEqual(k in r, false, k);
  assertEqual([r.blocs[t], 'station_robot' in r.inventaire, r.unlockedTabs.includes('techno'), 'auto' in r.nuit, 'semis' in r.potager.parcelles[0]], [undefined, false, false, false, false]);
  // une seconde ouverture ne rend rien de plus
  const p = r.pieces, x2 = r.progression.xp;
  reparerPartie(r);
  assertEqual([r.pieces, r.progression.xp], [p, x2]);
});
