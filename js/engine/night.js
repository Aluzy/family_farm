import { DATA } from './catalog.js';
import { EPS } from './base.js';
import { allDevices, fail, isBroken, needsService, newDayStats, storageCapacity, storedEnergy, tankCapacity } from './devices.js';
import { awakeHours, awakeMsAtHour, awakeRequired, bedtimeDue, midnightMs, nightActive, nightLengthMs } from './clock.js';
import { expiringSoon, penalite, spoil } from './inventory.js';
import { fridgeCoversNight, fridgeNight, fridgeUnits, nightPower } from './fridge.js';
import { feedFamily, newNightStats } from './family.js';
import { jaugeFamille } from './repas.js';
import { allPlots, growDue, readyCrops } from './crops.js';
import { amitieDe } from './amitie.js';
import { invitationsNuit } from './invitations.js';
import { energyMax, restoreEnergy, wakeEnergy } from './stamina.js';
import { newStableReport, feedLivestock, fillSilo, layEggs, sheepToShear, strawNeed, strawStock } from './animals.js';
import { chevalNuit } from './cheval.js';
import { growOrchard } from './orchard.js';
import { finishPreparations } from './kitchen.js';
import { refreshUnlocks } from './techtree.js';
import { newAutoReport, autoMaintain, autoTasks, rainNight, robotNight } from './automation.js';
import { recordNight, updateChapters } from './campaign.js';
import { noteTutorialSleep } from './alerts.js';
import { collectLeftovers } from './ramassage.js';
import { regrowGrass, respawnBushes, respawnRocks, respawnTrees } from './outils.js';
import { repousseMonde } from './monde-recolte.js';
import { estPartieIle, ileDeLaPartie } from './ile/jeu.js';
import { nuit as nuitIle } from './ile/vie.js';
import { majDidacticielIle } from './didacticiel-ile.js';
import { remplirRuches } from './ruches.js';
import { affinerTonnelets } from './tonnelets.js';
import { composter } from './compost.js';
import { pousserBacs } from './bacs.js';
import { pousserMassifs } from './massifs.js';
import { casesBaties, enLot, nuitCouchee, nuitSansCouchage } from './blocs.js';
import { distribuerGrain } from './distributeur.js';
import { chainesDeLaJournee } from './chaines.js';
import { horlogeVivante } from './temps-monde.js';
import { demandesNuit, demandesVillageoisNuit } from './demandes.js';
import { voisinsDe } from './voisins.js';
import { enExpedition, tentePortee } from './equipement.js';
import { villageoisDe, villageoisNuit } from './villageois.js';
import { amitieVillageoisNuit } from './villageois-amitie.js';
import { tachesNuit } from './taches.js';
import { avancerContrats } from './contrats.js';
import { productionNuit } from './production.js';
import './vocation-production.js';   // (fiche I8b : le calcul de la ferme productive s'enregistre au socle des vocations)
import { liensFinDeNuit, liensNuit } from './liens.js';
import { avancerBac } from './bac.js';
import { achatsNuit } from './bourse.js';
import { artisansNuit } from './artisans.js';
import { vocationsNuit } from './vocations.js';
import './vocation-village.js';   // (la convivialité s'enregistre au socle des vocations)
import { fetesVillageNuit } from './fetes-village.js';
import { projetsVillageNuit } from './projets-village.js';
import { taxerLaNuit } from './ile/economie.js';
import { avancerProjet } from './ile/projets.js';

// Liste des étapes exécutées au clic sur "Dormir", dans l'ordre. Lot 2 :
// ce que la famille a mangé dans la journée (repas.js ; énergie au réveil), puis pousse. Lot 4 : la
// ponte. Lot 5 : les préparations en cours se terminent (un plat fini pendant la nuit se mange
// dès le lendemain). Lot 6, revu en version 1.1 : les moutons et les
// vaches mangent leur paille juste après la ponte (feedLivestock) ; ceux qui ont
// mangé font avancer leur laine ou donnent leur lait. Lot 3 : la péremption, toujours en dernier. Les
// lots suivants insèrent leurs fonctions avant `spoil`. Lot 7 : les
// automatisations du niveau 5 passent juste après le repas, avant la pousse (une
// parcelle arrosée pousse cette nuit) et avant la ponte (une poule nourrie pond).
// Lot 8 : le verger donne ses fruits juste après les moutons ; puis le bloc
// nocturne du réfrigérateur (nightPower), sa panne éventuelle (fridgeNight) et
// enfin la péremption. Les préparations en cours se terminent avant le frigo :
// la paille du blé qui finit de se moudre pendant la nuit sert donc à partir
// de la nuit suivante. Juste avant la péremption, le blé de l'inventaire
// rejoint le Silo s'il y a de la place (fillSilo) : au Silo, il ne périme pas. Le robot se
// recharge juste après le frigo (robotNight), sur ce qui reste dans les batteries. Le cheval
// mange sa paille juste après l'Étable (chevalNuit, js/engine/cheval.js).
// Chaque étape reçoit l'état et le modifie.
// La pousse des cultures n'en fait plus partie : elle suit l'horloge (growDue).
export const NIGHT_STEPS = [collectLeftovers, feedFamily, rainNight, autoTasks, layEggs, feedLivestock, chevalNuit, growOrchard, finishPreparations, autoMaintain, nightPower, robotNight, fridgeNight, fillSilo, spoil];

/* ---------- la nuit ---------- */

export function canSleep(state) {
  return state.awakeMs >= awakeRequired(state) * 1000;
}

export function buildMorningReport(state) {
  const aSurveiller = (d) => ({ id: d.id, type: d.type, usure: d.usure });
  return {
    nuit: state.day,
    energie: storedEnergy(state),
    capacite: storageCapacity(state),
    energiePerdue: state.jour.perdue,
    eau: state.eauMl,
    capaciteEau: tankCapacity(state),
    aEntretenir: allDevices(state).filter(needsService).map(aSurveiller),
    enPanne: allDevices(state).filter(isBroken).map(aSurveiller),
    // Lot 2 : repas et récoltes prêtes ; version 1.8 : énergie du personnage au réveil.
    besoin: state.nuit.besoin,
    energieMangee: state.nuit.energie,
    couverture: state.nuit.couverture,
    mange: { ...state.nuit.mange },
    energieReveil: state.energie,
    bonheur: state.nuit.bonheur || 0,
    pretes: readyCrops(state),
    // Lot 3 : ce qui a péri cette nuit, et ce qui périra à la prochaine.
    perimes: { ...(state.nuit.perdus || {}) },
    // (ce qui en est allé au bac à compost, compost.js)
    composte: state.nuit.composte || 0,
    aPerimer: expiringSoon(state),
    // Lot 4 : œufs pondus cette nuit, blé mangé par les poules pendant la journée.
    oeufs: state.nuit.oeufs || 0,
    bleConsomme: state.jour.ble || 0,
    poules: state.poulailler.poules,
    // Lot 5 : préparations terminées pendant la nuit.
    termine: { ...(state.nuit.termine || {}) },
    // Lot 6 : moutons présents et moutons dont la laine est prête à tondre.
    moutons: state.paturage.moutons.length,
    lainePrete: sheepToShear(state),
    // Vaches présentes et lait donné cette nuit.
    vaches: state.paturage.vaches.length,
    lait: state.nuit.lait || 0,
    // et le lait d'alpage (les vaches nourries aux herbes de montagne)
    laitAlpage: state.nuit.laitAlpage || 0,
    // Version 1.1 : la nuit à l'Étable (animaux nourris, paille mangée, paille
    // qui a manqué), la paille en stock au réveil et celle qu'il faudra ce soir.
    etable: { ...newStableReport(), ...(state.nuit.etable || {}) },
    paille: strawStock(state),
    pailleBesoin: strawNeed(state),
    // Lot 7 : ce que les automatisations ont fait (ou n'ont pas pu faire) cette nuit.
    auto: { ...newAutoReport(), ...(state.nuit.auto || {}), recoltes: { ...((state.nuit.auto || {}).recoltes || {}) } },
    // Lot 8 : fruits du verger, nuit du frigo (mWh prélevés, panne de froid, lots
    // qui ont perdu une nuit) et contenu du frigo.
    fruits: { ...(state.nuit.fruits || {}) },
    frigo: {
      construit: !!state.frigo.construit,
      mwh: (state.nuit.frigo || {}).mwh || 0,
      panne: !!(state.nuit.frigo || {}).panne,
      vieillis: !!(state.nuit.frigo || {}).vieillis,
      unites: fridgeUnits(state),
      couvreLaNuit: fridgeCoversNight(state),
    },
    // Arbre v2 : eau de pluie reçue et appareils entretenus automatiquement.
    pluie: state.nuit.pluie || 0,
    entretiens: [...(state.nuit.entretiens || [])],
    // Lot 9 : chapitre en cours et chapitres terminés au réveil.
    chapitre: state.campagne ? state.campagne.chapitre : 0,
    chapitresTermines: state.campagne ? state.campagne.annonces.map((a) => a.chapitre) : [],
  };
}

// La récolte de la nuit : ce que la ferme a produit pendant la nuit, regroupé par
// produit { item: quantité } = œufs pondus + lait + fruits du verger + récoltes
// des automatisations. (Les « récoltes prêtes » à cueillir ne comptent pas : ce n'est
// pas encore récolté.) Pure : ne lit que le rapport.
export function nightHarvest(report) {
  const total = {};
  const add = (item, qty) => {
    const n = Math.floor((Number(qty) || 0) + EPS);
    if (n > 0 && DATA.OBJETS[item]) total[item] = (total[item] || 0) + n;
  };
  add(DATA.ANIMAUX.poule.produit, report.oeufs);
  add(DATA.ANIMAUX.vache.lait, report.lait);
  add(DATA.ANIMAUX.vache.laitAlpage, report.laitAlpage);
  for (const [item, qty] of Object.entries(report.fruits || {})) add(item, qty);
  for (const [item, qty] of Object.entries((report.auto || {}).recoltes || {})) add(item, qty);
  return total;
}

// Ne fait rien tant que l'éveil minimal n'est pas atteint (renvoie null).
// Sinon : toute la nuit d'un coup (runNight), et l'on est réveillé à 6 h. Le jeu ouvert
// passe plutôt par la nuit qui défile (startNight) ; sleep() sert au joueur automatique et
// aux essais.
export function sleep(state) {
  if (!canSleep(state)) return null;
  return nuitEntiere(state);
}

// E-5 : la nuit partagée d'un monde en ligne. Son horloge est figée (F.2) : la journée s'achève quand
// tous les joueurs connectés sont couchés (le monde, worker/src/monde.mjs, joue alors cette commande),
// quelle que soit l'heure ; toute la nuit passe d'un coup et l'on se réveille à 6 h, le jour suivant.
export function nuitPartagee(state) {
  state.nuitEnCours = null;
  // (E-13 : l'horloge figée, le jour n'a pas fait tourner les machines : le distributeur de grain nourrit
  // les poules, les chaînes de production font leur journée, avant la nuit. I9a2 : un monde de l'île a une
  // horloge vivante, ses machines ont tourné dans les pas : les refaire ici doublerait leur production)
  if (!horlogeVivante(state)) {
    distribuerGrain(state, false);
    chainesDeLaJournee(state);
  }
  const report = nuitEntiere(state);
  return { ok: true, jour: state.day, pretes: report.pretes };
}

// Toute la nuit d'un coup (sleep, nuitPartagee) : son rapport de réveil.
function nuitEntiere(state) {
  // jusqu'à minuit, les cycles de pousse qui s'achèvent ; puis la nuit (comme advanceNight)
  state.nuitEnCours = { ms: midnightMs(), minuit: false };
  growDue(state);
  const report = runNight(state);
  state.nuitEnCours = null;
  // toute une nuit de sommeil : l'énergie du réveil (sur la ferme générée, seulement couché
  // sur une paillasse d'une pièce close : nuitCouchee) ; les cycles de pousse jusqu'à 6 h
  if (nuitCouchee(state)) restoreEnergy(state, state.nuit.couverture);
  growDue(state);
  report.energieReveil = state.energie;
  report.pretes = readyCrops(state);
  state.bivouac = null;
  return report;
}

// Version 1.19 : la nuit défile. À 22 h, la famille va dormir (startNight) ; à minuit, toute
// la nuit se calcule comme avant (runNight : repas, automatisations dont la récolte, pousse,
// ponte…, jour suivant) ; à 6 h, réveil (state.reveil : la page montre le résumé). Le bouton
// nuit saute ce qui reste (skipNight). Pendant la nuit, rien d'autre n'avance (voir tick).
export function startNight(state) {
  if (nightActive(state) || !bedtimeDue(state)) return false;
  // (couché dès le soir, il dort toujours : la nuit défile en accéléré)
  state.nuitEnCours = state.sommeilJour ? { ms: 0, minuit: false, dort: true } : { ms: 0, minuit: false };
  state.sommeilJour = false;
  // (les enfants ont pris leur dernier repas à 20 h, avant leur lit : repas.js repasStep)
  return true;
}

// Avance la nuit de `dtMs` ; renvoie 'minuit' si la nuit vient d'être calculée, 'reveil' si
// elle vient de finir (les deux à la fois : 'reveil'), sinon null.
export function advanceNight(state, dtMs) {
  if (!nightActive(state)) return null;
  // (I9g : en lot, blocs.js enLot : les couchages relus à chaque pas de la nuit, et minuit, qui relevait les pièces
  // closes pour chaque villageois ; rien ne s'y pose ni ne s'y reprend)
  return enLot(state, () => avancerLaNuit(state, dtMs));
}
function avancerLaNuit(state, dtMs) {
  const n = state.nuitEnCours;
  const avant = n.ms;
  n.ms = Math.min(nightLengthMs(), n.ms + Math.max(0, Number(dtMs) || 0));
  // il dort : l'énergie remonte peu à peu ; une nuit venue seule aussi (B-1 : PENALITES.NUIT_SANS_DORMIR
  // coupée), le personnage se couche quand le joueur n'a pas touché « Dormir »
  if (n.dort || !penalite('NUIT_SANS_DORMIR')) recoverInSleep(state, n.ms - avant);
  let event = null;
  // les plantes dont le cycle de pousse s'achève (avant minuit : avant la récolte
  // automatique de la nuit)
  growDue(state);
  if (!n.minuit && n.ms >= midnightMs()) {
    runNight(state);
    n.minuit = true; // après runNight : pendant le calcul, le jour n'a pas encore changé (absoluteHours)
    event = 'minuit';
  }
  if (n.ms >= nightLengthMs()) {
    state.nuitEnCours = null;
    // (encore couché au réveil : il dort jusqu'à HEURE_LEVER, le matin en accéléré)
    state.sommeilJour = !!n.dort && heureLever() > DATA.TEMPS.HEURE_REVEIL;
    state.reveil = true;
    state.bivouac = null; // (le récit, lot 8 : la tente se replie au réveil)
    // l'énergie et les plantes mûres au réveil, pas à minuit
    if (state.report) { state.report.energieReveil = state.energie; state.report.pretes = readyCrops(state); }
    event = 'reveil';
  }
  return event;
}

// L'énergie que le sommeil de cette nuit vise : REVEIL_BASE + REVEIL_REPAS × la jauge moyenne
// de la famille (repas.js). Avant minuit, celle d'à présent ; après, celle du coucher.
export function sleepTarget(state) {
  const n = state.nuitEnCours;
  const couverture = n && n.minuit && state.nuit && Number.isFinite(state.nuit.couverture) ? state.nuit.couverture
    : jaugeFamille(state);
  return wakeEnergy(state, couverture);
}

// En dormant, l'énergie remonte peu à peu : PERSONNAGE.SOMMEIL_HEURES heures de sommeil
// pour atteindre sleepTarget (`ms` : temps d'horloge dormi). Une énergie plus haute est gardée.
// Sur la ferme générée, sans paillasse dans une pièce close, on ne dort pas : rien ne revient.
export function recoverInSleep(state, ms) {
  if (!(ms > 0) || !nuitCouchee(state)) return state.energie;
  const cible = sleepTarget(state);
  const e = Number(state.energie) || 0;
  if (e >= cible) return e;
  const parMs = cible / (DATA.PERSONNAGE.SOMMEIL_HEURES * DATA.TEMPS.SECONDES_PAR_HEURE * 1000);
  state.energie = Math.min(cible, energyMax(state), Math.round(e + parMs * ms));
  return state.energie;
}

// « Dormir » : le personnage dort dans son lit, la nuit défile en accéléré (une heure toutes
// les TIME.SECONDES_PAR_HEURE_SOMMEIL secondes au lieu de SECONDES_PAR_HEURE). On se couche de HEURE_COUCHER
// (20 h) à HEURE_LEVER (7 h) : couché le soir, avant la nuit (22 h), le soir défile en accéléré jusqu'à elle
// (state.sommeilJour : tick) ; encore couché au réveil (6 h), le matin aussi, jusqu'à HEURE_LEVER où il se lève.
// Sur la ferme générée, il faut une paillasse dans une pièce close (nuitCouchee) : sans elle, on
// ne dort pas, la nuit passe à son rythme et ne rend pas d'énergie.
export const SANS_COUCHAGE = 'Sans paillasse dans une pièce close (des murs tout autour et une porte), on ne peut pas dormir : la nuit passe sans rendre d\'énergie.';
export const PAS_LE_JOUR = 'Tu ne peux pas dormir la journée.';
export function goToSleep(state) {
  if (!heureDeDormir(state)) return fail(PAS_LE_JOUR);
  if (!nuitCouchee(state)) return fail(SANS_COUCHAGE);
  if (nightActive(state)) state.nuitEnCours.dort = true;
  else state.sommeilJour = true;
  return { ok: true };
}

// Peut-on se coucher à cette heure ? La nuit, le soir dès HEURE_COUCHER, le matin avant HEURE_LEVER.
export function heureDeDormir(state) {
  if (nightActive(state)) return true;
  return awakeHours(state) >= heureCoucher() || awakeHours(state) < heureLever();
}
const heureCoucher = () => (Number.isFinite(DATA.TEMPS.HEURE_COUCHER) ? DATA.TEMPS.HEURE_COUCHER : DATA.TEMPS.HEURE_NUIT);
const heureLever = () => (Number.isFinite(DATA.TEMPS.HEURE_LEVER) ? DATA.TEMPS.HEURE_LEVER : DATA.TEMPS.HEURE_REVEIL);

// Il se lève (« Tu veux te lever ? », ou HEURE_LEVER venue) : l'énergie déjà revenue reste ; le temps reprend son
// rythme. Il peut se recoucher tant que c'est l'heure (goToSleep).
export function seLever(state) {
  if (!asleep(state)) return fail('Tu ne dors pas.');
  if (nightActive(state)) state.nuitEnCours.dort = false;
  state.sommeilJour = false;
  return { ok: true };
}

// Le soir ou le matin, couché (state.sommeilJour) : le temps défile en accéléré, l'énergie remonte ; il s'arrête à
// la nuit (22 h : startNight le reprend, il dort toujours) et à HEURE_LEVER (il se lève). Rend le temps d'éveil
// (ms) jusqu'où ce pas peut aller (Infinity : il ne dort pas le jour).
export function finDuSommeilJour(state) {
  if (!state.sommeilJour || nightActive(state)) return Infinity;
  const h = awakeHours(state);
  return awakeMsAtHour(h < heureLever() ? heureLever() : DATA.TEMPS.HEURE_NUIT);
}
export function vitesseSommeil() {
  return DATA.TEMPS.SECONDES_PAR_HEURE / DATA.TEMPS.SECONDES_PAR_HEURE_SOMMEIL;
}

// Le bivouac (le récit, lot 8) : loin de la ferme (enExpedition), la nuit, sa tente portée, le personnage
// dort là où il est (state.bivouac = { case, jour }) au lieu de rentrer à son lit ; l'énergie remonte comme
// dans un lit (nuitCouchee) ; la famille dort à la ferme. Le bivouac finit avec la nuit.
export function dormirSousTente(state) {
  if (!nightActive(state)) return fail(`On ne dort que la nuit, de ${DATA.TEMPS.HEURE_NUIT} h à ${DATA.TEMPS.HEURE_REVEIL} h.`);
  if (!tentePortee(state)) return fail('Il te faut ta tente (à porter, dans ta fiche).');
  if (!enExpedition(state)) return fail('À la ferme, on dort dans son lit.');
  state.bivouac = { case: state.monde.ici, jour: state.day };
  state.nuitEnCours.dort = true;
  return { ok: true };
}

// Le personnage dort-il dans son lit ?
export function asleep(state) {
  if (!state) return false;
  return nightActive(state) ? !!state.nuitEnCours.dort : !!state.sommeilJour;
}

// Vitesse de la nuit : 1 (elle défile à l'heure de l'horloge), plus quand il dort.
export function nightSpeed(state) {
  return asleep(state) ? vitesseSommeil() : 1;
}

// Le bouton nuit : ce qui reste de la nuit passe d'un coup (minuit compris). Renvoie le
// rapport de réveil, ou null s'il n'y a pas de nuit en cours.
export function skipNight(state) {
  if (!nightActive(state)) return null;
  state.nuitEnCours.dort = nuitCouchee(state); // le reste de la nuit, il dort (s'il a où dormir)
  advanceNight(state, nightLengthMs());
  return state.report;
}

// Les étapes nocturnes dans l'ordre, jour suivant, éveil remis à 0 (l'heure du jour
// repart à 6 h), rapport de réveil.
export function runNight(state) {
  // (I9g : en lot, comme advanceNight ; appelée seule par sleep, le joueur automatique)
  return enLot(state, () => nuitEnLot(state));
}
function nuitEnLot(state) {
  state.nuit = newNightStats();
  for (const step of NIGHT_STEPS) step(state);
  // la ferme générée : qui n'a pas de paillasse dans une pièce close perd du bonheur
  const sansCouchage = nuitSansCouchage(state).map((m) => m.id);
  // le chantier « l'île à bâtir » (fiche I3a, villageois.js) : les villageois mangent à la boîte commune, après la
  // famille, et dorment dans leur lit ; un jour de bac, un nouveau venu qui pouvait venir est là
  // (I3c, taches.js : avant, chacun finit ses actions du jour ; sa nuit les met dans son journal)
  const taches = tachesNuit(state);
  if (taches) state.nuit.taches = taches;
  // (fiche I4, bourse.js : l'achat à l'étal qu'on n'a pas vu se fait)
  const achats = achatsNuit(state);
  if (achats) state.nuit.achatsEtal = achats;
  // (fiche I5a, artisans.js : l'achat au comptoir qu'on n'a pas vu ; les jours de pratique, l'envie d'un commerce,
  // l'ancienneté de l'artisan, ce que l'amitié lui a appris)
  const artisans = artisansNuit(state);
  if (artisans) state.nuit.artisans = artisans;
  // (I8a, projets-village.js : ceux qui ont travaillé au chantier du village comptent leur journée ; un projet peut finir)
  const chantier = projetsVillageNuit(state);
  if (chantier) state.nuit.chantierVillage = chantier;
  // (I6b, liens.js : les liens montent de ce que les villageois ont vécu ensemble aujourd'hui, avant leur nuit)
  const liens = liensNuit(state);
  if (liens) state.nuit.liens = liens;
  // (fiche I1c, bac.js : le bac du jour est passé et reparti ; un passage manqué est rattrapé)
  const bac = avancerBac(state, { nuit: true });
  if (bac && bac.arrivees.length) state.nuit.bac = bac;
  // (fiche I8b : les contrats d'export suivent le bac ; l'énergie du jour notée ; les paliers des vocations, plus bas)
  avancerContrats(state);
  const production = productionNuit(state);
  if (production) state.nuit.production = production;
  const villageois = villageoisNuit(state);
  if (villageois) state.nuit.villageois = villageois;
  // (I8a, fetes-village.js : la fête du jour est tenue ; vocations.js : les paliers que les vocations atteignent)
  const fete = fetesVillageNuit(state);
  if (fete) state.nuit.feteVillage = fete;
  const vocations = vocationsNuit(state);
  if (vocations && vocations.length) state.nuit.vocations = vocations;
  // (I6b : un ami apportera demain un repas à qui se repose ; l'enfant d'un foyer, s'il n'est pas venu par le bac)
  const liensFin = liensFinDeNuit(state);
  if (liensFin) state.nuit.liensFin = liensFin;
  // (I6a, villageois-amitie.js : un ami proche prépare parfois un présent, qu'il te donnera en main propre)
  const amisIle = amitieVillageoisNuit(state);
  if (amisIle) state.nuit.amitieVillageois = amisIle;
  // Une partie solo (pas un monde partagé, qui n'en a pas : docs/historique/monde-partage.md, M.3) : les invitations à un repas
  // (invitations.js) : les messages du jour sont passés, les réponses viennent. (Les habitants des hameaux, leur
  // entraide, leurs présents, leurs plans offerts, leurs projets, la visite de bienvenue et le récit sont retirés à la
  // bascule, I9h ; l'amitié et les événements entre voisins gardent leur place dans la partie : amitieDe, voisinsDe.)
  if (!state.mondePartage) {
    voisinsDe(state);
    amitieDe(state);
    state.nuit.invitations = invitationsNuit(state);
  }
  recordNight(state); // Lot 9 : la série de pontes, le jeu libre (nuit encore = state.day)
  state.day += 1;
  state.awakeMs = 0;
  // (sur la ferme et dans les régions vues seulement : state.monde.vues, outils.js)
  respawnRocks(state); // les rochers cassés dont le jour de retour est venu
  respawnTrees(state); // les arbres abattus dont le jour est venu repoussent
  respawnBushes(state); // les buissons coupés aussi
  regrowGrass(state); // l'herbe haute fauchée dont le jour est venu repousse
  // ce qui a été pris dans le grand monde aussi (monde-recolte.js) ; E-8 : pas dans un monde partagé (la ferme seule) ; I9b :
  // une île partagée (l'horloge vivante) l'a, au même pas chez tous (sa nuit vient dans les pas : temps-monde.js)
  if (!state.mondePartage || horlogeVivante(state)) repousseMonde(state);
  // l'île de 300 × 300 : ses plantes poussent, ce qui a été pris repousse (js/engine/ile/vie.js nuit)
  if (estPartieIle(state)) {
    // (une roche cassée ne revient pas sous une construction ; une plante née d'une graine non plus)
    const baties = casesBaties(state), plots = new Set(allPlots(state).map((p) => p.case));
    nuitIle(ileDeLaPartie(state), state.day, undefined, { occupee: (i) => baties.has(i) || plots.has(i) });
    taxerLaNuit(state); // (la taxe du village sur les revenus du jour : docs/jeu.md E9)
    avancerProjet(state); // (le projet en cours : payé dès que la bourse du village a la somme, fini s'il est bâti)
  }
  composter(state); // ce qui a périmé cette nuit va au bac à compost (compost.js ; après la péremption)
  remplirRuches(state); // les abeilles remplissent les ruches
  affinerTonnelets(state); // la tomme s'affine, le moût fermente (tonnelets.js)
  pousserBacs(state); // les fleurs des bacs poussent (bacs.js)
  pousserMassifs(state); // les fleurs semées dans l'herbe aussi (massifs.js)
  if (!state.mondePartage) state.nuit.demande = demandesNuit(state); // V-2 : les demandes passées s'oublient (demandes.js)
  // (I6a : celles des villageois)
  const demandeIle = villageoisDe(state).length ? demandesVillageoisNuit(state, villageoisDe(state)) : null;
  if (demandeIle) state.nuit.demandeVillageois = demandeIle;
  refreshUnlocks(state);
  majDidacticielIle(state); // (fiche I7b : le didacticiel de l'île suit aussi ce qui s'est fait sans la page)
  updateChapters(state); // Lot 9 : un chapitre peut se terminer avec le réveil
  noteTutorialSleep(state); // Lot 11 : la bulle « Dormir » se ferme à la première nuit
  state.report = buildMorningReport(state);
  if (sansCouchage.length) state.report.sansCouchage = sansCouchage;
  state.jour = newDayStats();
  return state.report;
}
