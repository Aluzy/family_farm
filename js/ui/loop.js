import { DATA, recipeOutput } from '../engine/catalog.js';
import { setupPending } from '../engine/depart.js';
import { watchSetup } from './depart.js';
import { bedtimeDue, nightActive } from '../engine/clock.js';
import { tick } from '../engine/energy.js';
import { asleep, heureDeDormir } from '../engine/night.js';
import { memberName } from '../engine/family.js';
import { ecouterJournal } from '../engine/journal.js';
import { absenceParTranches, mergeOfflineReports } from '../engine/offline.js';
import { alertSnapshot, tutorialStep } from '../engine/alerts.js';
import { formatCoins, formatDay, formatNumber } from '../engine/format.js';
import { coucher, enLigne, MAX_FRAME_MS, pasEnLigne, RENDER_THROTTLE_MS, setCoucher, state, tabAvailable, TICK_MS } from './store.js';
import { persistState } from './storage.js';
import { showConsentBanner } from './consent.js';
import { consentBannerDue, modalRoot, storyOpen } from './calme.js';
import { actionNightStart, wakeUp } from './game-actions.js';
import { lastRenderAt, render, renderScheduled, renderSuite, setLastRenderAt, setRenderScheduled, setVeilleDemandee, veilleDemandee } from './render.js';
import { mesurer } from './chrono.js';
import { watchChapters } from './chapitres.js';
import { watchLevels } from './niveaux.js';
import { watchPort } from './port.js';
import { watchVillageois } from './villageois.js';
import { watchFamilleBateau } from './famille-bateau.js';
import { watchChronique } from './chronique.js';
import { watchDemandes } from './demandes.js';
import { pleut } from '../engine/meteo.js';
import { watchInvitations } from './invitations.js';
import { watchVocations } from './vocations.js';
import { watchPlans } from './plans.js';
import {
  ALERT_MUTE_AFTER_CATCH_UP_MS, notify, setAlertMuteUntil, setAlertState, watchAlerts,
} from './toasts.js';
import { openModal } from './modal.js';
import { accord, itemsText, plural } from './common.js';
import { son } from './son.js';

// Lot 11 : heure (Date.now) jusqu'à laquelle la partie a été simulée. Elle est
// écrite dans la sauvegarde ({ v, t, s } : t = simulatedAt) ; au chargement, ou
// quand la boucle reprend après une pause (onglet en arrière-plan, téléphone en
// veille), l'écart avec l'heure actuelle est rattrapé par simulateOffline.
export let simulatedAt = Date.now();
export function setSimulatedAt(value) {
  simulatedAt = value;
  return value;
}
// Écart minimal (ms) traité comme une absence : en dessous, la boucle normale suffit.
const CATCH_UP_MIN_MS = 2000;
// Bilan d'absence pas encore montré (une fenêtre était déjà ouverte).
let pendingAbsence = null;
export function setPendingAbsence(value) {
  pendingAbsence = value;
  return value;
}

/* ---------- boucle à pas fixe ---------- */

let accumulatorMs = 0;
let lastFrameTime = null;

// Recette en cours dans chaque station au dernier passage : sert à annoncer
// « prêt ! » quand une préparation se termine pendant que le joueur joue.
let lastJobs = {};

export function syncJobs() {
  lastJobs = {};
  for (const id of Object.keys(DATA.STATIONS)) {
    const job = state.stations[id].tache;
    lastJobs[id] = job ? job.recette : null;
  }
}

function watchPreparations() {
  for (const id of Object.keys(DATA.STATIONS)) {
    const job = state.stations[id].tache;
    const was = lastJobs[id];
    if (was && !job) {
      const r = DATA.RECETTES[was];
      const out = DATA.OBJETS[recipeOutput(was)];
      notify(`${out.icone} ${r.transformation ? out.nom : r.nom} : prêt !`, { son: 'cuisine' });
    }
    lastJobs[id] = job ? job.recette : null;
  }
}

// La journée suit l'horloge : de 6 h à 22 h, 30 s par heure. Version 1.19 : à 22 h, la famille va dormir et la nuit défile à la même
// vitesse (tick : seule l'heure avance) ; à minuit, la nuit se calcule (récolte automatique
// comprise) et le jour change ; à 6 h, c'est le réveil (sans résumé). Le bouton « Zzz »
// couche le personnage : quand il dort, la nuit défile en accéléré. Jeu ouvert seulement : une absence n'avance l'horloge du jour que jusqu'à
// l'éveil minimal (voir simulateOffline). La nuit attend qu'une fenêtre ouverte soit
// refermée, et ne commence pas tant qu'une bulle d'aide de la première partie est affichée
// (le joueur lit), sauf celle qui explique la nuit.
function watchDay() {
  if (enLigne) return;   // (E-5 : en ligne, la nuit est celle du monde : quand tous sont couchés)
  // (couché le matin : à HEURE_LEVER, il se lève tout seul, night.js ; le coucher demandé ne vaut plus)
  if (coucher && !asleep(state) && !heureDeDormir(state)) { setCoucher(false); scheduleRender(); }
  if (state.reveil && !modalRoot().childElementCount) wakeUp();
  if (nightActive(state)) {
    // minuit vient de passer : les préparations finies dans la nuit, sans toast
    if (state.nuitEnCours.minuit && !midnightSeen) { midnightSeen = true; syncJobs(); persistState(); scheduleRender(); }
    return;
  }
  midnightSeen = false;
  if (!bedtimeDue(state)) return;
  if (modalRoot().childElementCount > 0) return;
  const step = tutorialStep(state);
  if (step && step !== 'dormir') return;
  actionNightStart();
}
let midnightSeen = false;

// G-1 : une averse commence (js/engine/meteo.js) : une annonce, une fois par jour (pas dans un monde en ligne, où
// l'horloge est figée et la pluie n'arrose pas ; I9a2 : sur une île en ligne, l'horloge vit, la pluie arrose).
let averseAnnoncee = null;
function watchMeteo() {
  if ((enLigne && !enLigne.vivante) || averseAnnoncee === state.day || nightActive(state) || !pleut(state)) return;
  averseAnnoncee = state.day;
  notify('🌧️ Une averse ! La pluie arrose les cultures de la ferme (pas la Serre, qui est couverte).', { kind: 'info' });
}

// La faim de la famille (js/engine/repas.js) : un membre qui a faim et ne trouve rien à manger
// le fait savoir (un appui mène à la Famille) ; sur la carte, celui qui mange va au
// réfrigérateur ou à la boîte à nourriture (js/famille-ferme.js : fiche 16b, à n'importe quelle
// heure ; il n'y a rien à manger : il ne mange pas, il n'y va pas).
ecouterJournal((type, d) => {
  if (type === 'faim') {
    const ou = d.source === 'frigo' ? 'le réfrigérateur est vide' : d.source === 'boite' ? 'la boîte à nourriture est vide' : d.source === 'inventaire' ? 'il n\'y a plus rien à manger dans l\'inventaire' : 'il n\'y a pas de boîte à nourriture dans le foyer (fabrique-la à l\'Atelier)';
    notify(`🍽️ ${memberName(state, d.id)} a faim : ${ou}. Sans manger, la famille perdra du bonheur cette nuit.`, { kind: 'alerte', cible: { fenetre: 'famille' } });
  } else if (type === 'repasMembre' && (d.source === 'boite' || d.source === 'frigo') && window.FarmStage && window.FarmStage.allerManger) {
    window.FarmStage.allerManger(d.id);
  } else if (type === 'compagnon') {
    direCompagnon(d);
  }
});

// Fiche 19 : le compagnon a pris une initiative (js/engine/compagnon.js) : une notification le dit
// (celles qui se répètent, arroser et ramasser, se cumulent : « a arrosé 3 plantes »). Un appui
// mène à la Famille (son option, ce qu'il a fait aujourd'hui).
function direCompagnon(d) {
  const nom = memberName(state, d.id), cible = { fenetre: 'famille' };
  if (d.action === 'arroser') {
    // (l'arrosage ne se dit pas)
  } else if (d.action === 'ramasser') {
    notify(null, { cumul: { cle: 'compagnon-ramasser', quantites: d.items, texte: (t) => `🧺 ${nom} a ramassé ${itemsText(t)} autour de la ferme.` }, cible, son: false });
  } else if (d.action === 'recolter' || d.action === 'cueillir') {
    // (ce que le joueur lui a demandé : les légumes mûrs, les fruits des arbres)
    notify(null, { cumul: { cle: `compagnon-${d.action}`, quantites: d.items, texte: (t) => `${d.action === 'recolter' ? '🥕' : '🍎'} ${nom} a ${d.action === 'recolter' ? 'ramassé' : 'récolté'} ${itemsText(t)}.` }, cible, son: false });
  } else if (d.action === 'cuisiner') {
    const [item] = Object.keys(d.items || {}), o = DATA.OBJETS[item];
    if (!o) return;
    const ou = d.ou === 'frigo' ? 'au réfrigérateur' : d.ou === 'boite' ? 'dans la boîte à nourriture' : 'dans l\'inventaire';
    notify(`${o.icone} ${nom} a cuisiné à la cuisinière : ${o.nom.toLowerCase()} (${ou}).`, { kind: 'repas', cible });
  }
}

export function frame(now) {
  // (une longue absence se rattrape par tranches, derrière l'écran de chargement : rien d'autre ne tourne)
  if (rattrapage) {
    lastFrameTime = null;
    accumulatorMs = 0;
    return;
  }
  const wall = Date.now();
  if (wall - simulatedAt >= CATCH_UP_MIN_MS && !enLigne) {
    // La boucle était en pause (onglet caché, veille) : même règle que hors-ligne.
    catchUp(wall);
    lastFrameTime = now;
    accumulatorMs = 0;
  }
  if (lastFrameTime === null) lastFrameTime = now;
  let elapsed = now - lastFrameTime;
  lastFrameTime = now;
  if (elapsed > MAX_FRAME_MS) elapsed = MAX_FRAME_MS;
  accumulatorMs += elapsed;
  let ticked = false;
  // version 1.12 : pas d'heure avant le départ ; FLU-21 : ni pendant l'histoire ou une bulle d'aide
  const horlogeArretee = setupPending(state) || storyOpen();
  // le mode Construire fige le monde : ni l'heure, ni les plantes, ni la famille ne bougent
  if (document.body.classList.contains('construction')) accumulatorMs = 0;
  // E-2 (F.2) : un monde en ligne est figé : son horloge ne tourne pas chez le joueur. I9a2 : une île en ligne a
  // l'horloge du monde, ses pas à l'heure du serveur (js/ui/en-ligne.js), et Construire ne la fige pas
  if (enLigne) {
    accumulatorMs = 0;
    if (enLigne.vivante) {
      const r = mesurer('moteur : pas du monde', () => pasEnLigne());
      if (r && r.pas) { ticked = true; scheduleRender(); }
    }
  }
  while (accumulatorMs >= TICK_MS) {
    mesurer('moteur : tick', () => tick(state, TICK_MS / 1000, horlogeArretee));
    accumulatorMs -= TICK_MS;
    ticked = true;
    scheduleRender();
  }
  simulatedAt = wall;
  watchSetup(); // version 1.12 : la configuration de la famille passe avant tout
  if (consentBannerDue()) showConsentBanner(); // FLU-17 : après l'histoire, la carte seule 500 ms
  // Piste 5 du chantier « allègement » : les autres veilleurs ne regardent que ce qui change au tick ou sur
  // un geste ; ils passent au tick (5 fois par seconde), ou à l'image qui suit un geste (refresh), ou toutes
  // les TICK_MS quand l'horloge est figée (Construire, en ligne), au lieu de chaque image (60 à 120 Hz).
  if (!ticked && !veilleDemandee && now - derniereVeille < TICK_MS) return;
  derniereVeille = now;
  setVeilleDemandee(false);
  mesurer('interface : veilleurs', () => veiller(ticked));
}
let derniereVeille = -Infinity;
function veiller(ticked) {
  watchDay();
  watchPort(); // l'île à bâtir (fiche I1b) : le lieu du port posé dans le moteur
  watchVillageois(); // l'île à bâtir (fiche I3a) : un jour de bac, un villageois arrive ; ses maisons, ses avis
  watchFamilleBateau(); // au niveau 5, la lettre de la famille ; elle débarque quand le logement a ses lits
  watchChronique(); // l'île à bâtir (fiche I7g) : l'arrivée notée, le baptême du village
  watchDemandes(); // V-2 : les petites demandes des villageois, annoncées au matin
  watchMeteo(); // G-1 : l'averse qui commence
  watchInvitations(); // les invitations à un repas : les réponses au matin, les invités en route
  watchVocations(); // l'île à bâtir (fiche I8a) : au matin, la fête d'hier, le chantier du village, les paliers
  watchPlans(); // les plans de meubles offerts (une récompense, annoncée au matin)
  watchPreparations();
  if (ticked) watchAlerts();
  watchAbsence();
  watchChapters();
  watchLevels(); // version 1.7 : après l'écran de fin de chapitre
}

/* ---------- Lot 11 : rattrapage hors-ligne, derrière l'écran de chargement ---------- */

// Simule le temps écoulé depuis simulatedAt (plafonné par le moteur), garde le
// bilan pour l'écran d'absence s'il dépasse HORS_LIGNE.ECRAN_S, puis sauvegarde.
// Une horloge qui recule (réglage de l'appareil) ne rattrape rien.
// Au-delà de RATTRAPAGE_D_UN_COUP_S secondes d'absence, le rattrapage se fait par tranches de RATTRAPAGE_TRANCHE_MS
// (le perf, niveau 2 : huit heures, ≈ 0,4 s sur un ordinateur, figeaient la page bien plus longtemps sur un
// téléphone), derrière l'écran de chargement du jeu (jeu.html, window.Chargement) : au démarrage il est déjà là et
// attend la fin du rattrapage ; au retour sur un onglet resté caché, il revient, vide, et sa liane se remplit avec
// l'absence simulée. Son fond et ses reflets s'animent hors de la page (un Worker, le compositeur) : les tranches
// peuvent être longues, et elles s'enchaînent sans attendre les images (un MessageChannel : la page dessine entre
// deux s'il le faut, sans régler leur cadence). En dessous, d'un coup, comme avant (quelques millisecondes : pas
// d'écran).
const RATTRAPAGE_D_UN_COUP_S = 300;
const RATTRAPAGE_TRANCHE_MS = 150;
let rattrapage = null;
/** Une longue absence est-elle en train d'être rattrapée (les gestes et le clavier attendent) ? */
export const rattrapageEnCours = () => !!rattrapage;
const ecranDeChargement = () => (typeof window !== 'undefined' && window.Chargement) || null;

export function catchUp(wall = Date.now()) {
  if (enLigne) { simulatedAt = wall; return null; }   // (E-2 : en ligne, pas de rattrapage : le monde est figé)
  if (rattrapage) return null;
  const seconds = (wall - simulatedAt) / 1000;
  simulatedAt = wall;
  if (!(seconds > 0)) return null;
  const absence = absenceParTranches(state, seconds);
  if (seconds <= RATTRAPAGE_D_UN_COUP_S) {
    absence.avancer();
    return finirRattrapage(absence.bilan());
  }
  // L'écran de chargement : encore ouvert (le démarrage), il attend la fin du rattrapage ; parti (un retour), il
  // revient et c'est le rattrapage qui le remplit puis le retire.
  const C = ecranDeChargement();
  let retour = false, liberer = null;
  if (C) {
    retour = !C.ouvert();
    if (retour) C.montre();
    liberer = C.retiens();
  }
  // (sauvegardée en route, la partie garde l'heure jusqu'où elle est simulée : relue, elle rattrape le reste)
  rattrapage = { absence, fin: wall, total: Math.max(1, absence.resteMs()), retour, liberer };
  simulatedAt = wall - absence.resteMs();
  trancheSuivante();
  return null;
}
// (une tranche par message : sans attendre l'image suivante, après ce que la page a d'autre à faire)
const canalDesTranches = typeof MessageChannel === 'function' ? new MessageChannel() : null;
if (canalDesTranches) canalDesTranches.port1.onmessage = () => { if (rattrapage) avancerRattrapage(); };
function trancheSuivante() {
  if (canalDesTranches) canalDesTranches.port2.postMessage(0);
  else setTimeout(() => { if (rattrapage) avancerRattrapage(); }, 0);
}

function avancerRattrapage() {
  const { absence, fin, total, retour, liberer } = rattrapage;
  const limite = performance.now() + RATTRAPAGE_TRANCHE_MS;
  const fini = absence.avancer(() => performance.now() < limite);
  simulatedAt = fin - absence.resteMs();
  const C = ecranDeChargement();
  if (!fini) {
    if (C && retour) C.avance(0.9 * (1 - absence.resteMs() / total));
    trancheSuivante();
    return;
  }
  rattrapage = null;
  // (simulée jusqu'au début du rattrapage : le temps passé depuis, derrière l'écran ou page cachée, se rattrape à
  // l'image suivante, comme une absence)
  simulatedAt = fin;
  finirRattrapage(absence.bilan());
  if (liberer) liberer();
  // (au retour, l'écran part quand la carte a pris l'heure d'après l'absence : une image plus tard)
  if (C && retour) requestAnimationFrame(() => requestAnimationFrame(() => C.fini()));
}

// (le clavier attend aussi : Échap, la carte, le livre ; les appuis, l'écran de chargement les prend)
window.addEventListener('keydown', (e) => { if (rattrapage) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
// Au retour sur l'onglet, l'écran de chargement vient avant la première image : la carte d'avant l'absence ne se
// montre pas.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || enLigne || rattrapage) return;
  const wall = Date.now();
  if (wall - simulatedAt > RATTRAPAGE_D_UN_COUP_S * 1000) catchUp(wall);
});

function finirRattrapage(report) {
  // Les préparations terminées et les alertes sont dans le bilan : pas de notification en rafale.
  syncJobs();
  setAlertState(alertSnapshot(state));
  setAlertMuteUntil(Date.now() + ALERT_MUTE_AFTER_CATCH_UP_MS);
  if (report.demande >= DATA.HORS_LIGNE.ECRAN_S) pendingAbsence = mergeOfflineReports(pendingAbsence, report);
  persistState();
  scheduleRender();
  return report;
}

// Ouvre l'écran d'absence dès qu'aucune autre fenêtre n'est ouverte (il passe
// avant l'écran de fin de chapitre).
function watchAbsence() {
  if (!pendingAbsence) return;
  if (modalRoot().childElementCount > 0) return;
  const report = pendingAbsence;
  pendingAbsence = null;
  openAbsenceModal(report);
}

// Un panneau de bois pendu à deux cordes (scripts/ui/fenetres_foyer.py, css/jeu.css « le panneau du retour ») : la
// date, l'argent, et les biens produits pendant l'absence (ce que les ateliers ont ajouté aux stocks), chacun dans son
// casier.
function openAbsenceModal(r) {
  son('retour', { delai: 0.2 });
  const biens = Object.entries(r.terminees || {}).filter(([item, n]) => DATA.OBJETS[item] && n > 0)
    .map(([item, n]) => `<li title="${DATA.OBJETS[item].nom}"><span class="retour-icone" aria-hidden="true">${DATA.OBJETS[item].icone}</span><strong class="num">+${formatNumber(n)}</strong><span class="retour-nom">${DATA.OBJETS[item].nom}</span></li>`);
  openModal(`
    <div class="accueil-cadre-haut"><h2 id="absence-title">Ravi de te revoir !</h2></div>
    <div class="accueil-cadre-corps">
      <p class="retour-faits"><span class="retour-fait"><span aria-hidden="true">📅</span> ${formatDay(state.day)}</span>
        <span class="retour-fait"><span aria-hidden="true">💰</span> <strong class="num">${formatCoins(state.pieces)}</strong><span class="visually-hidden"> pièces</span></span></p>
      <h3>Pendant ton absence</h3>
      ${biens.length ? `<ul class="retour-biens">${biens.join('')}</ul>` : '<p class="retour-rien">Tout est resté tel quel.</p>'}
      <button type="button" class="btn primary retour-ok" id="absence-close" data-action="close-modal">C'est reparti !</button>
    </div>
    <div class="accueil-cadre-bas"></div>`, { labelledBy: 'absence-title', focus: '#absence-close', className: 'modal accueil-cadre cadre-retour' });
}

export function scheduleRender() {
  setRenderScheduled(true);
}

export function renderLoop(now) {
  // (la carte du dernier rendu étalé, une image après l'autre : js/ui/stage.js suiteCarte)
  if (renderSuite()) return;
  if (renderScheduled && now - lastRenderAt >= RENDER_THROTTLE_MS) {
    setRenderScheduled(false);
    setLastRenderAt(now);
    render(true);
  }
}

/* ---------- une seule boucle (fiche 25) ----------
   Le tick du moteur et ses veilleurs (frame) et le rendu de la page (renderLoop, 5 fois par seconde au
   plus) suivent le pas de la boucle de Phaser quand la carte est affichée (son événement « poststep » :
   CarteJeu.surPas), au même rythme qu'elle, plafond compris ; sinon, un seul requestAnimationFrame de la
   page les appelle. Plus de trois rappels par image que le navigateur pouvait décaler l'un de l'autre. Un
   filet relance la boucle de la page si rien n'a tourné depuis 250 ms (la carte endormie sans l'avoir dit). */
let imagePage = 0;            // le requestAnimationFrame de la page en attente, ou 0
let dernierTour = 0;          // (performance.now) le dernier tour, d'où qu'il vienne
function tour(now) {
  dernierTour = performance.now();
  frame(now);
  renderLoop(now);
}
const carteTourne = () => !!(window.CarteJeu && window.CarteJeu.tourne && window.CarteJeu.tourne());
function auPasDeLaPage(now) {
  imagePage = 0;
  if (carteTourne()) return;   // (la carte a repris : c'est elle qui mène)
  tour(now);
  imagePage = requestAnimationFrame(auPasDeLaPage);
}
function relancePage() {
  if (!imagePage && !carteTourne()) imagePage = requestAnimationFrame(auPasDeLaPage);
}
export function demarrerBoucles() {
  const J = window.CarteJeu;
  if (J && J.surPas) {
    J.surPas((t) => {
      if (imagePage) { cancelAnimationFrame(imagePage); imagePage = 0; }
      tour(t);
    });
    J.surVeille(relancePage);
  }
  relancePage();
  setInterval(() => {
    if (document.visibilityState === 'visible' && performance.now() - dernierTour > 250) relancePage();
  }, 250);
}
