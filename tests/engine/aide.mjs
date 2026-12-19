/* ==========================================================================
   Aide commune aux tests du moteur (tests/engine/*.test.mjs).
   - test / testBase / assert / assertEqual : la petite interface maison des
     tests, posée sur node:test (le lanceur intégré de Node) ;
   - le calendrier lunaire neutralisé (avecLune pour le rallumer) ;
   - les états de départ et aides de mise en place utilisées par plusieurs
     fichiers (une aide propre à un seul fichier reste dans ce fichier).
   Ce module n'est jamais chargé par le navigateur.
   ========================================================================== */

import { test } from 'node:test';
import { makePlot, addItem, awakeMsAtHour, boitePosee, buildFridge, buyCow, buySheep, countItem, createInitialState, DATA, defaultOrigin, findPlot, farmTerrain, growDue, irrigate, maxStage, openStation, plant, plotAtTile, shelfLife, depenserMembre, mangeurs, repasStep, sleep, takeItem, testBatir, testFillBatteries, testGoToChapter, testSetBuildingLevel5, tick, unlockLevel, zoneTile } from '../../js/engine/index.js';
import { gestesDe, toutVoir } from '../../js/engine/index.js';
import { absoluteHours, ajouterMeuble, allPlots, canPay, fail, hasHoe, hasTool, marcheFerme, marcheOuvert, meubleRefus, NO_COINS, pay, selectedTool, spend, stadeGagne, toolDef } from '../../js/engine/index.js';
import { porteeAtelier as porteeAtelierAide } from '../../js/engine/atelier.js';
import { porteeCuisine as porteeCuisineAide } from '../../js/engine/kitchen.js';
import { porteeCommerce as porteeCommerceAide } from '../../js/engine/artisans.js';
import { caseCommun as caseCommunAide, deposerAuCommunPar as deposerAuCommunParAide } from '../../js/engine/bourse.js';
import { poserCommunLibre as poserCommunLibreAide } from '../../js/engine/testmode.js';
import { coffreDe as coffreDeAide, freshLot as freshLotAide, listeCoffres as listeCoffresAide } from '../../js/engine/inventory.js';
import { deposerSonSac as deposerSonSacAide } from '../../js/engine/taches.js';
import { ileDeLaPartie as ileDeLaPartieAide } from '../../js/engine/ile/jeu.js';
import { estEau as estEauAide } from '../../js/engine/ile/vie.js';
import { refusPoseIle as refusPoseIleAide } from '../../js/engine/ile/village.js';
import { choisirPortIle as choisirPortIleAide } from '../../js/engine/ile/port-ile.js';

// Le calendrier lunaire change la pousse, l'eau et les récoltes selon le jour. Les tests écrits
// avant lui tournent lune neutre (un stade par nuit, rendements et eau de base) ; ceux de la
// lune la rallument le temps du test (avecLune). Chaque fichier de tests importe ce module en
// premier : le réglage neutre est posé avant le moindre test.
const LUNE_REGLAGES = { ...DATA.LUNE };
const LUNE_NEUTRE = { POUSSE_CHANCE: 0, POUSSE_NOUVELLE: 1, RECOLTE_PLEINE: 100, GESTE_GRATUIT: false };
Object.assign(DATA.LUNE, LUNE_NEUTRE);
export function avecLune(fn) {
  Object.assign(DATA.LUNE, LUNE_REGLAGES);
  try {
    fn();
  } finally {
    Object.assign(DATA.LUNE, LUNE_NEUTRE);
  }
}

// B-1 (la décision F.5) : le jeu ne pénalise plus l'absence ni l'oubli (DATA.PENALITES, et quelques
// réglages : le réveil, la faim, la nuit sans couchage, la dérive de confiance, le cheval). Les tests
// écrits avant tournent avec les pénalités d'avant, qu'ils vérifient (elles se rallument d'un
// réglage) ; ceux de B-1 posent les réglages du jeu le temps du test (sansPenalite).
const reglagesPenalites = () => ({
  PENALITES: { ...DATA.PENALITES },
  FAIM: DATA.BONHEUR.CIBLE.FAIM,
  SANS_COUCHAGE: DATA.ATELIER.BONHEUR_SANS_COUCHAGE,
  CHEVAL: DATA.CHEVAL.VITESSE_FAIM,
});
function poserPenalites(r) {
  Object.assign(DATA.PENALITES, r.PENALITES);
  DATA.BONHEUR.CIBLE.FAIM = r.FAIM;
  DATA.ATELIER.BONHEUR_SANS_COUCHAGE = r.SANS_COUCHAGE;
  DATA.CHEVAL.VITESSE_FAIM = r.CHEVAL;
}
const PENALITES_DU_JEU = reglagesPenalites();
const PENALITES_D_AVANT = {
  PENALITES: Object.fromEntries(Object.keys(DATA.PENALITES).map((k) => [k, true])),
  FAIM: -8, SANS_COUCHAGE: -32, CHEVAL: 1.3,
};
poserPenalites(PENALITES_D_AVANT);
export function sansPenalite(fn) {
  poserPenalites(PENALITES_DU_JEU);
  try {
    fn();
  } finally {
    poserPenalites(PENALITES_D_AVANT);
  }
}
export { PENALITES_DU_JEU };
// (pour un test qui joue avec le vrai jeu, le test à deux par exemple : les réglages du jeu, pour de bon)
export function reglagesDuJeu() {
  poserPenalites(PENALITES_DU_JEU);
}

// Un test : test(nom, () => { … }), celui de node:test tel quel (pour que chaque test soit
// rattaché à son fichier). Tous les tests du moteur sont des fonctions synchrones sans
// paramètre : node:test les lance dans l'ordre du fichier, une fois le fichier entièrement
// chargé, comme l'ancienne file d'attente maison. Plusieurs fichiers se jouent à la suite dans un même
// processus (tests/groupe.mjs) : un test qui change un réglage global le remet en place avant de finir.
export { test };

// Lots 1 à 7 : tests des règles de base. Ils neutralisaient les saisons, retirées en
// version 1.6 ; le nom reste pour ne pas toucher à tous les tests.
export const testBase = test;

export function assert(condition, message) {
  if (!condition) throw new Error(message || 'assertion échouée');
}

// Égalité par JSON.stringify (et pas assert.deepStrictEqual) : l'ordre des clés compte, une clé
// à undefined est ignorée, NaN vaut null. Les tests s'appuient sur ces règles : ne pas changer.
export function assertEqual(actual, expected, message) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error(message || `attendu ${b}, obtenu ${a}`);
  }
}


export function near(a, b, tol = 1e-6) {
  return Math.abs(a - b) <= tol;
}

// Unités entières du moteur : kWh → mWh, L → mL (pour écrire les tests en
// unités lisibles).
export const kwh = (n) => Math.round(n * 1e6);

export const ml = (n) => Math.round(n * 1000);

// État de test : seul le panneau produit.
// Version 1.6 : le panneau ne produit qu'au soleil (7 h – 19 h). La partie de test
// commence à 7 h (`sun`), pour que les tests de flux d'énergie produisent dès le
// premier tick ; `sun: false` la laisse à 6 h, l'heure du réveil.
// Version 1.12 : un bâtiment ne se construit pas avant son niveau ; les aides de test
// montent la partie au niveau qu'il faut (sans XP, sans écran de niveau).
export function reach(s, id) {
  s.progression.niveau = Math.max(s.progression.niveau, unlockLevel(id));
  return s;
}

// La partie de test : au niveau du Marché (il ouvre à un niveau, NIVEAUX), avec son foyer (une
// pièce close, une paillasse par membre : la famille dort).
// Elle sert de départ à des centaines de tests : faite une fois par graine et par processus, puis copiée (une copie
// coûte un dixième de milliseconde, une partie neuve une trentaine). Le modèle est gardé avec l'empreinte des
// données (DATA, que des tests changent le temps d'un test : lune, pénalités…) : d'autres données, une partie neuve.
// TESTS_PARTIE_VERIFIEE=1 : chaque copie est comparée à une partie neuve (pour vérifier le cache lui-même).
const modelesDePartie = new Map();
function partieNeuve(seed) {
  const s = reach(createInitialState(seed), 'marche');
  assert(testBatir(s, 'foyer').ok, 'bâtir le foyer');
  coffreTest(s);
  return s;
}
export function partie(seed = 1) {
  const donnees = JSON.stringify(DATA);
  let m = modelesDePartie.get(seed);
  if (!m || m.donnees !== donnees) {
    m = { donnees, etat: partieNeuve(seed) };
    modelesDePartie.set(seed, m);
  }
  const s = structuredClone(m.etat);
  if (process.env.TESTS_PARTIE_VERIFIEE === '1') {
    const neuve = JSON.stringify(partieNeuve(seed));
    if (JSON.stringify(s) !== neuve) throw new Error(`partie(${seed}) : la copie du modèle diffère d'une partie neuve`);
  }
  return s;
}

// F22 : un coffre posé (vide, niveau 1) sur la case `t` (par défaut une case loin de tout, au bord de l'île), là
// où les villageois déposent leur travail. → sa case.
export const CASE_COFFRE_TEST = DATA.ILE.TAILLE + 1;
export function coffreTest(s, t = CASE_COFFRE_TEST) {
  if (!s.blocs || typeof s.blocs !== 'object') s.blocs = {};
  s.blocs[t] = 'coffre';
  if (!s.coffres || typeof s.coffres !== 'object') s.coffres = {};
  if (!s.coffres[t]) s.coffres[t] = { items: {}, niveau: 1 };
  return t;
}

export function farm({ sun = true } = {}) {
  const s = partie();
  if (sun) s.awakeMs = awakeMsAtHour(DATA.SOLEIL.DEBUT);
  return s;
}

// État de test : un puits posé et l'arrosoir plein (le potager s'arrose avec ; F5, F6). `charges` : celles de
// l'arrosoir (au-delà d'un plein, pour les tests qui arrosent beaucoup : remplir() le refait).
export function garden() {
  const s = partie();
  assert(testBatir(s, 'puits').ok, 'poser le puits');
  remplir(s);
  return s;
}

// Un puits posé (s'il n'y en a pas) : les recettes à l'eau (F6).
export function avecPuits(s) {
  if (!Object.values(s.blocs || {}).includes('puits')) assert(testBatir(s, 'puits').ok, 'poser le puits');
  return s;
}

// Des asperseurs (F9) posés sur des tuiles libres pour que chaque parcelle donnée en ait un dans ses 8 voisines
// (celles qui n'ont aucune voisine libre, au cœur d'une grande zone, comptent sur un asperseur posé pour une autre).
export function asperseur(s, ...ids) {
  const W = farmTerrain(s).LARGEUR;
  if (!s.blocs) s.blocs = {};
  const couvert = (c) => [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1].some((d) => s.blocs[c + d] === 'asperseur');
  for (const id of ids) {
    const p = findPlot(s, id);
    if (!p || !Number.isInteger(p.case) || couvert(p.case)) continue;
    const t = [-W, W, -1, 1, -W - 1, -W + 1, W - 1, W + 1].map((d) => p.case + d)
      .find((t) => t >= 0 && !s.blocs[t] && !(s.blocsDessus && s.blocsDessus[t]) && !plotAtTile(s, t));
    if (Number.isInteger(t)) s.blocs[t] = 'asperseur';
  }
  return s;
}

// L'arrosoir de la partie, plein (fabriqué s'il le faut).
export function remplir(s) {
  if (!s.outils) s.outils = {};
  s.outils.arrosoir = true;
  s.arrosoir = { charges: DATA.ARROSOIR.NIVEAUX[Math.max(0, (s.outils.niveauArrosoir || 1) - 1)].charges };
  return s;
}

// Plante une culture sur une parcelle et la fait mûrir d'un coup.
export function plantRipe(s, plotId, culture) {
  assert(plant(s, plotId, culture).ok, `planter ${culture}`);
  const p = findPlot(s, plotId);
  p.stade = maxStage(p);
  return p;
}

// Lot 3 : remplace l'inventaire par ces quantités (lots à conservation pleine).
export function setInv(s, quantities) {
  s.inventaire = {};
  for (const [item, n] of Object.entries(quantities)) addItem(s, item, n);
}

// La boîte à nourriture posée dans le foyer (bâti s'il le faut), remplie de ces quantités
// (lots à conservation pleine, au-delà des limites de la boîte) : la famille y mange.
export function boite(s, quantities = {}) {
  if (!boitePosee(s)) assert(testBatir(s, 'boite').ok, 'poser la boîte');
  s.boite.items = {};
  for (const [item, n] of Object.entries(quantities)) if (n > 0) s.boite.items[item] = [{ qty: n, nightsLeft: shelfLife(item), origin: defaultOrigin(item) }];
  return s;
}

// Les aliments de l'inventaire passent dans la boîte à nourriture (posée s'il le faut), avec
// leurs lots (origine, conservation), au-delà des limites de la boîte.
export function versBoite(s) {
  if (!boitePosee(s)) assert(testBatir(s, 'boite').ok, 'poser la boîte');
  for (const [item, lots] of Object.entries(s.inventaire)) {
    if (!DATA.OBJETS[item] || !DATA.OBJETS[item].mangeable) continue;
    s.boite.items[item] = [...(s.boite.items[item] || []), ...lots];
    delete s.inventaire[item];
  }
  return s;
}

// Une partie de test « infatigable », pour les tests qui enchaînent beaucoup de gestes sans parler des gestes du
// jour (F20 : ils ont leurs propres tests, ile-gestes) : des gestes sans fin, pour la journée.
export function tireless(s) {
  gestesDe(s).plat = 1e9;
  return s;
}

// F20 : combien de gestes l'outil `outil` a faits aujourd'hui.
export const gestesFaits = (s, outil) => Number(gestesDe(s).faits[outil]) || 0;

// Version 1.9 : la Zone de culture ne s'agrandit plus en pièces ; les tests qui veulent
// plus de parcelles les labourent (mode test : sans plafond, énergie ni XP).
export function growZone(s, total) {
  s.potager.houe = true;
  for (let c = 0; s.potager.parcelles.length < total && c < DATA.POTAGER.CASES; c++) {
    const tile = zoneTile(1, c, farmTerrain(s));
    if (plotAtTile(s, tile)) continue;
    const n = s.potager.parcelles.length + 1;
    s.potager.parcelles.push({ ...makePlot(n), case: tile });
  }
  s.potager.parcelles.sort((a, b) => a.case - b.case);
  return s;
}

// État de test : riche, Silo et Poulailler construits, réservoir plein. Les
// cultures de plein champ (blé, tournesol, riz, houblon) se plantent dans la
// Zone de culture de départ (potager-1 à potager-6) : plus de Champ à construire.
export function ranch({ silo = true, coop = true } = {}) {
  const s = garden();
  s.pieces = 5000;
  if (silo) assert(testBatir(reach(s, 'silo'), 'silo').ok, 'construire le Silo');
  if (coop) assert(testBatir(reach(s, 'poulailler'), 'poulailler').ok, 'construire le Poulailler');
  return s;
}

// État de test : riche, les quatre stations construites, inventaire vide, batteries
// pleines, réservoir plein, panneau coupé (l'énergie ne bouge que par les consommateurs).
export function atelier({ stations = ['four', 'cuisine', 'moulin'] } = {}) {
  const s = ranch();
  for (const id of stations) assert(testBatir(reach(s, id), id).ok, `construire ${id}`);
  s.pieces = 1000;
  setInv(s, {});
  testFillBatteries(s);
  s.panneaux[0].allume = false;
  return s;
}

// Fait avancer la simulation de `seconds` secondes par pas de 0,2 s.
export function runFor(s, seconds, dt = 0.2) {
  const n = Math.round(seconds / dt);
  for (let i = 0; i < n; i++) tick(s, dt);
}

// État de test : Étable ouverte aux moutons et aux vaches (10 places), avec
// assez de pièces pour tout acheter. (« pature » : nom historique.)
export function pature({ built = true } = {}) {
  const s = garden();
  s.pieces = 5000;
  if (built) assert(testBatir(reach(s, 'paturage'), 'etable').ok, 'ouvrir l\'Étable');
  return s;
}

export function fillSheep(s, n) {
  for (let i = 0; i < n; i++) assert(buySheep(s).ok, `mouton ${i + 1}`);
}

// Achète n vaches, sur le modèle de fillSheep().
export function fillCows(s, n) {
  for (let i = 0; i < n; i++) assert(buyCow(s).ok, `vache ${i + 1}`);
}

export function sleepOnce(s) {
  s.awakeMs = 30000;
  return sleep(s);
}

// Le matin des asperseurs : l'horloge à 7 h (les plantes qui ont fini leur cycle poussent), puis les asperseurs
// (irrigate). Renvoie { arrosees, sansEau }.
export function matin(s) {
  s.awakeMs = awakeMsAtHour(DATA.TEMPS.ARROSAGE_HEURE);
  growDue(s);
  return irrigate(s);
}

// Met exactement `n` pailles en stock.
export function setStraw(s, n) {
  takeItem(s, 'paille', countItem(s, 'paille'));
  if (n > 0) addItem(s, 'paille', n);
}

// État de test : riche, réservoir plein, Silo et Poulailler construits (ranch).
// Les bâtiments demandés passent au niveau 5 ('potager' : la Zone de culture).
// La Zone de culture a ses asperseurs (F2 : plus d'autre automatisation).
export function auto5(...batiments) {
  const s = ranch();
  for (const b of batiments) {
    assert(testSetBuildingLevel5(s, b).ok, `niveau 5 : ${b}`);
    if (b === 'potager') {
      asperseur(s, ...s.potager.parcelles.map((p) => p.id));
    }
  }
  return s;
}

// Ce qu'une parcelle porte, sans son identifiant ni son lieu (que la fusion renumérote).
export function plotContent(p) {
  const { id, lieu, case: kase, ...reste } = p;
  return reste;
}

// Le Réfrigérateur acheté (buildFridge : il arrive dans l'inventaire), puis posé dans le foyer
// (testBatir, le foyer bâti d'abord s'il n'y en a pas) : construit. Le résultat de l'achat.
export function construireFrigo(s) {
  const r = buildFridge(s);
  if (r.ok) assert(testBatir(s, 'frigo').ok, 'poser le Réfrigérateur');
  return r;
}

// Version 1.10 : un frigo vide ne consomme rien ; il est construit au niveau 5 (120 unités)
// avec `lest` épinards au frais (50 : 5 Wh/s, l'ancienne consommation de base).
export function coldRoom({ charge = true, lest = 50 } = {}) {
  const s = farm();
  s.pieces = 5000;
  assert(construireFrigo(reach(s, 'frigo')).ok, 'construire le Réfrigérateur');
  s.frigo.niveau = DATA.FRIGO.CAPACITE.length;
  if (lest) s.frigo.items.epinard = [{ qty: lest, nightsLeft: shelfLife('epinard'), origin: defaultOrigin('epinard') }];
  if (charge) testFillBatteries(s);
  s.panneaux[0].allume = false; // seul le frigo consomme, rien ne recharge
  return s;
}

// Fiche 9b : les objectifs de la campagne qui se font dans le grand monde (la calèche, les hameaux, le
// monde vu, la mer, les bêtes), tous remplis d'un coup : les tests d'un
// chapitre de la ferme n'ont pas à sortir. (Après testGoToChapter, qui remet les compteurs à zéro.)
// La nouvelle vision : les objectifs d'un foyer qui prend vie (un ami, un repas partagé, un projet de hameau,
// des styles, des plans) se font hors des gestes de la ferme : remplis eux aussi (vieFaite).
export const OBJECTIFS_MONDE = ['caleche', 'hameaux', 'monde', 'pecheMer', 'achatsHameaux', 'faune', 'amis', 'repas', 'projets', 'styles', 'plans'];
export function vieFaite(s) {
  const k = s.campagne.compteurs;
  k.repasInvites = Math.max(k.repasInvites || 0, 5);
  // (les amis et les projets des hameaux sont retirés à la bascule, I9h) tous les plans, trois styles mêlés (des sols
  // loin de tout)
  s.plans = { connus: Object.fromEntries(Object.values(DATA.PLANS.COLLECTIONS).flatMap((c) => c.plans).map((id) => [id, { jour: 1, de: null, annonce: true }])), explores: {}, amis: {} };
  s.sols = { ...(s.sols || {}) };
  ['sol_tomettes', 'sol_dalles', 'plancher', 'sol_chevrons', 'sol_carrelage', 'sol_mosaique'].forEach((sorte, i) => { s.sols[1 + i] = sorte; });
  return s;
}
export function mondeFait(s) {
  vieFaite(s);
  const k = s.campagne.compteurs;
  Object.assign(k, { calecheVentes: 1000, achatsHameaux: 100, pecheMer: 10 });
  s.monde.hameaux = {};
  for (let i = 1; i <= 10; i++) s.monde.hameaux['hameau_' + i] = { nom: 'Hameau ' + i, style: 'prairie', jour: 1 };
  toutVoir(s);
  return s;
}

// Partie de test placée au chapitre `n` (1 à 7 ; 8 = campagne finie), pompe coupée.
export function atChapter(n) {
  const s = farm();
  assert(testGoToChapter(s, n).ok, `aller au chapitre ${n}`);
  return s;
}

// La famille a faim : chaque membre (sauf le personnage) dépense `points` de sa jauge
// (FAMILLE.FAIM), puis ceux qui sont au seuil vont manger (repasStep).
export function affamer(s, points = DATA.FAMILLE.FAIM.MAX - DATA.FAMILLE.FAIM.SEUIL) {
  for (const m of mangeurs(s)) depenserMembre(s, m.id, points);
  repasStep(s);
}

// Une nuit où la famille a eu faim (chaque membre au seuil, puis rassasié : 3 membres ×
// 80 points), avec exactement `qty` unités de `item` d'origine « produit » au menu, plus des
// conserves pour le reste. `item` : patate par défaut (valeur 5, mangée avant les conserves
// qui ne périment pas) ; un autre item (ex. courgette, valeur 3) donne d'autres pourcentages.
export function nightWithProduced(s, qty, item = 'patate') {
  setInv(s, {});
  boite(s, { [item]: qty, conserve: 60 });
  affamer(s);
  return sleepOnce(s);
}

// `count` nuits avec `qty` unités de `item` (patate par défaut) produites au menu.
export function holdNights(s, count, qty, item = 'patate') {
  for (let i = 0; i < count; i++) nightWithProduced(s, qty, item);
}

// Version 1.7 : le Champ s'ouvre quand le Moulin est construit (son niveau atteint).
export function withMill() {
  const s = atLevel(unlockLevel('moulin'));
  openStation(s, 'moulin');
  return s;
}

// Version 1.15 : le milieu de l'ancien Champ, de l'herbe tout autour (les bordures s'y
// dessinent) ; (c, r) de 0 à 5.
export const champ = (c, r) => zoneTile(2, (r + 1) * 8 + c + 1, T1);

// Le terrain des parties de test (createInitialState(1) : la ferme générée de la graine '1').
export const T1 = farmTerrain(createInitialState(1));

// L'île de 300 × 300 (docs/jeu.md) : le village fondé, pour les essais du port : la place du village (le panneau)
// près du point d'apparition, le comptoir du port sur la rive la plus proche, un villageois (sans maison) s'il n'y en a
// pas. → la case du comptoir.
export function fonderVillage(s) {
  const port = poserPortEssai(s);
  if (!Array.isArray(s.villageois)) s.villageois = [];
  if (!s.villageois.length) s.villageois.push({ id: 'vg-essai', prenom: 'Essai', genre: 'f', perso: 1, maison: null, lit: null, bourse: 0, bonheur: 50, faim: 0, arrive: 0, repos: false, accueil: null, sansMaison: null, avis: [], journal: [], traitsConnus: [], indices: {}, gouts: {}, traits: [] });
  return port;
}

// La place du village et le port (comme fonderVillage), sans villageois : la case du comptoir.
export function poserPortEssai(s) {
  const VI = DATA.ILE.VILLAGE, ile = ileDeLaPartieAide(s), n = ile.n, ici = s.monde.ici;
  if (!s.blocs) s.blocs = {};
  if (!Object.values(s.blocs).includes(VI.PLACE)) s.blocs[ici + 4] = VI.PLACE;
  let port = Object.keys(s.blocs).find((k) => s.blocs[k] === VI.PORT);
  if (port === undefined) {
    const d = (i) => Math.abs((i % n) - (ici % n)) + Math.abs(Math.floor(i / n) - Math.floor(ici / n));
    let mieux = -1;
    // (le port : sa culée sur la rive, le ponton vers la mer, la halle à côté : js/engine/ile/port-ile.js ; les cases
    // de rive d'abord, les plus proches)
    const rive = (i) => !estEauAide(ile, i) && (estEauAide(ile, i + 1) || estEauAide(ile, i - 1) || estEauAide(ile, i + n) || estEauAide(ile, i - n));
    const rives = [];
    for (let i = n; i < n * n - n; i++) if (rive(i) && s.blocs[i] === undefined) rives.push(i);
    rives.sort((a, b) => d(a) - d(b));
    for (const i of rives) if (refusPoseIleAide(s, VI.PORT, [i]) === null) { mieux = i; break; }
    s.blocs[mieux] = VI.PORT;
    const c = choisirPortIleAide(ile, mieux, (t) => !ile.bloque[t]);
    s.portIle = { case: mieux, sens: c.sens, cote: c.cote };
    port = mieux;
  }
  return Number(port);
}

// F21 (le sac et le coffre) : les villageois puisent dans leur sac et dans le coffre, pas dans le sac du joueur.
// auCoffre : `n` unités de `item` posées au coffre (sans limite de cases) ; toutDeposes : chaque villageois vide son sac
// au coffre (ce qu'il a produit, que le joueur compte ensuite).
export function auCoffre(s, item, n) {
  const k = listeCoffresAide(s)[0] || coffreDeAide(s, coffreTest(s));
  const C = k.items;
  C[item] = [...(Array.isArray(C[item]) ? C[item] : []), freshLotAide(item, n)];
  return s;
}
// F22 lot 3 : `n` unités de `item` au coffre à portée de `quoi` (inventory.js avecPortee) : 'atelier', une station
// ('four', 'cuisine', 'mortier') ou un commerce (son objet, ou son id). Le coffre est noté sur la case même (sans son
// bloc : il ne gêne aucun passage ; une partie relue l'oublierait, state.js migrerCoffres).
export function auCoffrePres(s, quoi, item, n) {
  const c = typeof quoi === 'object' && quoi ? quoi : Array.isArray(s.commerces) ? s.commerces.find((x) => x && x.id === quoi) : null;
  const ou = c ? porteeCommerceAide(s, c).ou : quoi === 'atelier' ? porteeAtelierAide(s).ou : porteeCuisineAide(s, quoi).ou;
  assert(ou.length, `rien de posé pour ${typeof quoi === 'string' ? quoi : 'ce commerce'}`);
  if (!s.coffres || typeof s.coffres !== 'object') s.coffres = {};
  const k = s.coffres[ou[0]] || (s.coffres[ou[0]] = { items: {}, niveau: 1 });
  k.items[item] = [...(Array.isArray(k.items[item]) ? k.items[item] : []), freshLotAide(item, n)];
  return s;
}
// F23 : `n` unités de `item` déposées au coffre commun au nom de `par` (le joueur, ou l'id d'un villageois) ; le coffre
// commun posé au besoin, près de la place du village (poserPortEssai l'a posée).
export function auCommunTest(s, item, n, par = 'joueur') {
  if (caseCommunAide(s) === null) assert(poserCommunLibreAide(s, true).ok, 'le coffre commun');
  assertEqual(deposerAuCommunParAide(s, par, item, n), n, `${n} ${item} au coffre commun`);
  return s;
}
export function toutDeposes(s) {
  for (const v of Array.isArray(s.villageois) ? s.villageois : []) deposerSonSacAide(s, v);
  return s;
}

/* ---------- les anciens achats au Marché et la pousse de minuit (des aides des tests : le jeu ne s'en sert plus) ---------- */

// L'ancien achat de la houe au Marché (l'Atelier la fabrique).
export function buyHoe(state) {
  if (hasHoe(state)) return fail('Tu as déjà une houe.');
  if (!marcheOuvert(state)) return fail(`La houe se fabrique à l'Atelier. ${marcheFerme(state)}`);
  const cost = DATA.HOUE.PRIX;
  if (!pay(state, cost, 'Achat : Houe')) return fail(NO_COINS);
  state.potager.houe = true;
  return { ok: true, cost };
}

// L'ancien achat d'un outil au Marché (l'Atelier les fabrique). Le premier outil acheté devient celui choisi s'il n'y
// en avait pas.
export function buyTool(state, id) {
  const def = toolDef(id);
  if (!def) return fail('Outil inconnu.');
  if (id === 'houe') return buyHoe(state);
  const un = def.ARTICLE === 'un';
  if (hasTool(state, id)) return fail(`Tu as déjà ${un ? 'un' : 'une'} ${def.NOM.toLowerCase()}.`);
  if (!marcheOuvert(state)) return fail(`${un ? 'Le' : 'La'} ${def.NOM.toLowerCase()} se fabrique à l'Atelier. ${marcheFerme(state)}`);
  if (!canPay(state, def.PRIX)) return fail(NO_COINS);
  const avant = selectedTool(state);
  spend(state, def.PRIX, `Achat : ${def.NOM}`);
  if (!state.outils || typeof state.outils !== 'object') state.outils = { hache: false, pioche: false, canne: false, choisi: 'houe' };
  state.outils[id] = true;
  if (!avant) state.outils.choisi = id;
  return { ok: true, cost: def.PRIX };
}

// L'ancien achat d'un meuble au Marché (plus aucune fenêtre ne vend de meuble).
export function buyFurniture(state, id) {
  const refus = meubleRefus(state, id);
  if (refus) return fail(refus);
  const def = DATA.MEUBLES[id];
  if (!pay(state, def.prix, `Meuble : ${def.nom}`)) return fail(NO_COINS);
  return { ...ajouterMeuble(state, id), cost: def.prix };
}

// L'ancienne pousse de minuit : un stade par plante arrosée (la lune comprise), puis l'arrosage remis à zéro (le jeu fait
// pousser chaque plante POUSSE_HEURES heures après son arrosage : crops.js growDue).
export function growAll(state) {
  const now = absoluteHours(state);
  for (const p of allPlots(state)) {
    if (p.culture && p.arrose && p.stade < maxStage(p)) p.stade = stadeGagne(state, p, now);
    p.arrose = false;
    delete p.engrais;
  }
}
