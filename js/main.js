// Point d'entrée du jeu : charge les modules, puis démarre la partie.
// jeu.html ne charge que ce fichier (<script type="module">) ; chacun importe ce dont il a besoin.
/* global Telemetry */ // (js/telemetry.js, un script classique de la page)

import { DATA } from './engine/catalog.js';
import { GAME_VERSION } from './engine/base.js';
import { chapterCount } from './engine/campaign.js';
import { alertSnapshot, newGameFrom } from './engine/alerts.js';
import * as engine from './engine/index.js';
import { texteDuRecit } from './engine/village.js';
import { AUTOSAVE_MS, setState, state } from './ui/store.js';
import { setTelChapter, telDay, telView } from './ui/consent.js';
import {
  avantIleAnnonce,
  importSaveText,
  loadOrCreateState,
  makeSeed,
  persistState,
  sauvegardeAnnonce,
} from './ui/storage.js';
import { ecranTitre, ecranTitreVoulu } from './ui/ecran-titre.js';
import { lireTransfert } from './ui/transfert.js';
import { notify, setAlertState } from './ui/toasts.js';
import { catchUp, demarrerBoucles, setPendingAbsence, setSimulatedAt, syncJobs } from './ui/loop.js';
import { oublierAdresseMine } from './ui/hote.js';
import { render } from './ui/render.js';
import { setEmojiNames, watch as watchEmojis } from './ui/pixel-emoji.js';
import { stageModel } from './ui/stage.js';
import { stageWindow } from './ui/stage-windows.js';
import { wantConsentBanner } from './ui/calme.js';
import { connexionDuLien } from './ui/compte.js';
import { bandeau, invitationDuLien, mondeDemande, rejoindre } from './ui/en-ligne.js';
import { demarrerAmis } from './ui/amis.js';
import { demarrerGemmes } from './ui/gemmes.js';
// Chaque écran s'inscrit en se chargeant (ses actions, ses écouteurs) : le registre les charge tous.
import './ui/ecrans.js';

/* ---------- avant la partie ---------- */

// Le nom d'un objet sert de libellé à son icône (lecteurs d'écran) ; un emoji partagé par plusieurs objets de noms
// différents, ou qui sert aussi de symbole dans l'interface (🌿 : l'autonomie), garde l'emoji comme libellé. (Fiche
// I7d : un objet du récit ne prête pas son nom à son emoji — ✉️ n'est pas « Enveloppe de Maurice » : ces emojis servent
// aussi à l'interface, le courrier, les invitations, les alertes.)
const SYMBOLES_UI = new Set(['🌿']);
function nommerLesIcones() {
  const noms = {};
  for (const it of Object.values(DATA.OBJETS)) {
    if (!it.icone || SYMBOLES_UI.has(it.icone) || texteDuRecit(it.nom)) continue;
    noms[it.icone] = it.icone in noms && noms[it.icone] !== it.nom ? null : it.nom;
  }
  setEmojiNames(Object.fromEntries(Object.entries(noms).filter(([, nom]) => nom)));
  watchEmojis(); // emojis → icônes en pixel art partout dans la page (pixel-emoji.js)
}

// Le mode test : les paliers de l'île qu'il propose viennent de DATA.
function remplirModeTest() {
  const choix = document.getElementById('test-chapter');
  if (!choix) return;
  choix.innerHTML =
    DATA.VILLAGE.PALIERS.map((ch, i) => `<option value="${i + 1}">${i + 1} · ${ch.titre}</option>`).join('') +
    `<option value="${chapterCount() + 1}">Jeu libre (fin)</option>`;
}

/* ---------- le démarrage (docs/perf.md) ---------- */

// La partie à jouer : l'écran d'accueil (js/ui/ecran-titre.js : Nouvelle partie ou Charger une partie ; la partie
// d'avant revenue de l'ancienne adresse du jeu, js/ui/transfert.js), puis celle du monde en ligne (E-2 :
// jeu.html?monde=… ; la partie solo reste intacte sur l'appareil), sinon celle de l'appareil.
// → la partie du monde en ligne, ou null.
async function choisirPartie() {
  const transfert = await lireTransfert();
  const titre = transfert || ecranTitreVoulu() ? await ecranTitre(transfert) : null;
  const monde = mondeDemande();
  const partieDuMonde = monde ? await rejoindre(monde) : null;
  if (monde && !partieDuMonde) {
    try {
      history.replaceState(null, '', 'jeu.html');
    } catch {
      /* (rien) */
    }
  }
  setState(partieDuMonde || loadOrCreateState());
  if (titre && titre.choix === 'nouvelle' && !partieDuMonde) {
    // (comme « Recommencer à zéro » des options : une nouvelle partie à la place de celle de l'appareil)
    setState(newGameFrom(state, makeSeed()));
    setSimulatedAt(Date.now());
    setPendingAbsence(null);
    persistState();
  } else if (titre && titre.choix === 'fichier' && !importSaveText(titre.texte)) {
    notify(
      "Ce fichier n'est pas une sauvegarde du jeu (ou c'est une partie d'avant l'île) : une nouvelle partie commence.",
    );
  }
  return partieDuMonde;
}

// La partie posée : les tâches, les alertes, le temps passé page fermée depuis la dernière sauvegarde (lot 11), et
// les annonces d'une partie qu'on n'a pas pu reprendre (d'avant l'île, ou illisible : une nouvelle partie, l'ancienne
// gardée).
function reprendrePartie() {
  setTelChapter(state.campagne ? state.campagne.chapitre : null);
  syncJobs();
  setAlertState(alertSnapshot(state));
  catchUp();
  avantIleAnnonce();
  sauvegardeAnnonce();
}

// La sauvegarde : régulière, au calme (quand le navigateur n'a rien de plus pressé, au plus tard 2 s après l'heure),
// sauf page cachée (elle a été sauvegardée en se cachant) ; et quand la page se cache ou se ferme. À la fermeture,
// visibilitychange (cachée) vient avant pagehide : une seule sauvegarde. (Pas de beforeunload : il empêche le
// navigateur de garder la page pour un retour instantané, et pagehide le remplace.)
const auCalme = (f) =>
  typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 0);
function brancherSauvegarde() {
  setInterval(() => {
    if (document.visibilityState !== 'hidden') auCalme(persistState);
  }, AUTOSAVE_MS);
  let cachee = false;
  document.addEventListener('visibilitychange', () => {
    cachee = document.visibilityState === 'hidden';
    if (cachee) persistState();
  });
  window.addEventListener('pagehide', () => {
    if (!cachee) persistState();
  });
}

// Ce qui vient avec la page, sans gêner le jeu : le suivi de session (seulement si le joueur l'a déjà accepté ; sinon
// FLU-17 : le bandeau qui le demande attend que l'écran soit calme), le monde en ligne (E-2 : son bandeau ; E-5 : on
// y construit et l'on y cultive), les liens d'invitation (E-3, jeu.html#invitation=…) et de connexion (E-0,
// jeu.html#connexion=…), les amis (le bouton 💌, le profil publié, jeu.html#ami=…) et les gemmes (le solde, les
// rosiers à livrer, le retour d'un paiement, #boutique=…).
function brancherServices(partieDuMonde) {
  try {
    if (Telemetry.init({ version: GAME_VERSION }) === 'unknown') wantConsentBanner();
    telView();
    telDay();
  } catch {
    /* le suivi ne doit jamais empêcher de jouer */
  }
  if (partieDuMonde) bandeau();
  invitationDuLien();
  connexionDuLien();
  demarrerAmis();
  demarrerGemmes();
}

async function demarrer() {
  nommerLesIcones();
  remplirModeTest();
  const partieDuMonde = await choisirPartie();
  reprendrePartie();
  brancherSauvegarde();
  demarrerBoucles(); // (fiche 25 : une seule boucle, celle de la carte quand elle est affichée)
  render();
  oublierAdresseMine(); // (une ancienne adresse de la mine, jeu.html?carte=grotte&… : la ferme)
  brancherServices(partieDuMonde);
}

// Une erreur au démarrage : le joueur voit un message (sa sauvegarde est intacte sur l'appareil), et l'erreur reste
// une erreur de la page (la console, le suivi).
function demarrageRate(e) {
  try {
    const p = document.createElement('div');
    p.className = 'demarrage-rate';
    p.setAttribute('role', 'alert');
    p.textContent =
      "Le jeu n'a pas pu démarrer. Ta partie est toujours sauvegardée sur cet appareil : recharge la page pour réessayer.";
    document.body.append(p);
  } catch {
    /* (rien) */
  }
  setTimeout(() => {
    throw e;
  });
}

demarrer().catch(demarrageRate);

// Pour la console du navigateur : l'état de la partie, le moteur et le rendu ne sont plus des variables globales.
// FF.state, FF.engine.countItem(FF.state, 'carotte'), FF.render(), FF.stageModel(), FF.stageWindow.
window.FF = {
  get state() {
    return state;
  },
  get stageWindow() {
    return stageWindow;
  },
  engine,
  render,
  stageModel,
};
