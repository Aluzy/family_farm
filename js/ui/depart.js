import { DATA } from '../engine/catalog.js';
import { isOwned, starterOf } from '../engine/devices.js';
import {
  composeFamily, familyName, finishSetup, houseRepaired, setMainCharacter, setupPending, starterBlock,
} from '../engine/depart.js';
import { cleanFirstName, validFirstName } from '../engine/family.js';
import { commencerObjectifs } from '../engine/objectifs.js';
import { familleSeule } from '../engine/depart-ile.js';
import { levelBlock } from '../engine/levels.js';
import { escapeHtml } from '../engine/format.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { applyResult } from './game-actions.js';
import { apparenceAuHasard, apparenceChoixHtml, appliquerChoixApparence, persoHtml } from './famille.js';
import { apparenceDuCatalogue, apparencesPretes, chargerApparences, donneesApparence, plancheApparence } from './apparence.js';
import { VUES, figureHtml } from './armoire.js';
import { notify } from './toasts.js';
import { registerActions } from './actions.js';
import { tel } from './consent.js';
import { openModal } from './modal.js';

/* ---------- version 1.12 (v2, lot 8) : le départ d'une nouvelle partie ---------- */

// Le nom de famille est saisi par le joueur : comme les prénoms, il passe toujours par
// escapeHtml(), reste sur l'appareil et ne va jamais dans un attribut data-* ni dans tel().
export function familyNameHtml() {
  return escapeHtml(familyName(state));
}

// « la famille Martin », ou « la famille » sans nom (ancienne partie).
export function familyLabelHtml() {
  const nom = familyNameHtml();
  return nom ? `la famille ${nom}` : 'la famille';
}

const STARTER_LABELS = {
  panneau: { icone: '☀️', nom: 'Panneau solaire', note: 'produit l\'électricité de 7 h à 19 h ; sans batterie, il alimente directement les machines' },
  batterie: { icone: '🔋', nom: 'Batterie (facultative)', note: 'garde l\'électricité pour le soir et la nuit' },
};

// Fenêtre Installations, avant tout : le foyer à bâtir, puis le panneau et la batterie, qui se fabriquent à l'Atelier et se posent sur la carte (étape 5b-2).
export function renderStarterCards() {
  if (!houseRepaired(state)) {
    return `
      <div class="card starter house">
        <span class="card-title"><span>🧱 Ton foyer</span><span class="chip warn">À bâtir</span></span>
        <span class="muted">Pas de maison sur une terre sauvage : bâtis une pièce close (des murs tout autour, une porte) et pose-y une paillasse. Tant qu'elle n'existe pas, rien d'autre ne s'installe.</span>
      </div>`;
  }
  const rows = ['panneau', 'batterie']
    .filter((t) => !isOwned(starterOf(state, t)))
    .map((t) => {
      const L = STARTER_LABELS[t];
      const raison = starterBlock(state, t);
      const verrou = levelBlock(state, 'energie');
      return `
        <div class="starter-row">
          <span><span aria-hidden="true">${L.icone}</span> <strong>${L.nom}</strong><br><span class="muted">${L.note}</span></span>
          <span class="muted">${verrou || (raison ? escapeHtml(raison) : 'À fabriquer à l\'Atelier, puis à poser dehors (🔨).')}</span>
        </div>`;
    });
  if (!rows.length) return '';
  return `
    <div class="card starter">
      <span class="card-title"><span>🛠️ Installer la ferme</span></span>
      <span class="muted">Le panneau fait tourner les machines : l'automatisation commence.</span>
      ${rows.join('')}
    </div>`;
}

/* -- l'accueil d'une nouvelle partie : trois écrans -- */

// Une nouvelle partie commence toujours seule (docs/jeu.md, « Le départ ») : la famille arrivera plus tard par le
// bateau. L'accueil a trois écrans :
//   1. « bienvenue » : le logo, le mot de bienvenue (VILLAGE.DEPART.PHRASE), « Suivant » ;
//   2. « avatar » : le personnage (tiré de la graine, js/engine/depart-ile.js familleSeule), « Personnaliser » et
//      « Lancer l'aventure » ;
//   3. « personnaliser » : dans le cadre de l'armoire (js/ui/armoire.js, css/jeu.css .accueil-armoire), le miroir où il
//      marche, son prénom, puis chaque attribut (la peau, les yeux, la coiffure, la tenue…) ; « C'est moi ! » revient à
//      l'avatar.
// Le nom de l'île est celui que la partie a reçu (nomIlePropose, au départ : commencerNouveauDepart). Le prénom tapé
// reste dans `accueil` (et passe par escapeHtml()) : jamais dans un attribut data-* ni dans tel().
const accueil = {
  etape: 'bienvenue',
  seul: null,                      // le personnage tiré de la graine (familleSeule), à la première ouverture
  prenom: '',
  apparence: null,                 // l'apparence à lui (chantier « couches »), ou null : son personnage
  erreur: '',
};

// Le personnage du joueur : { perso, prenom, nom, apparence }.
function joueur() {
  if (!accueil.seul) {
    accueil.seul = familleSeule(state);
    accueil.prenom = accueil.seul.prenom;
  }
  return { ...accueil.seul, prenom: accueil.prenom, apparence: accueil.apparence };
}

// La flèche en bas à droite : l'écran suivant ; la flèche ◀ en bas à gauche : l'écran d'avant.
const fleche = (libelle = 'Suivant') => `<button type="button" class="accueil-suite" data-action="accueil-suite" aria-label="${libelle}" title="${libelle}"><span aria-hidden="true"></span></button>`;
const retour = () => '<button type="button" class="accueil-retour" data-action="accueil-retour" aria-label="Retour" title="Retour"><span aria-hidden="true"></span></button>';
// Le portrait en grand, vivant (il respire et cligne des yeux : css/jeu.css .accueil-portrait).
const portrait = (j) => `<div class="accueil-portrait">${persoHtml(j.perso, false, '', 'accueil-joueur', j.apparence ? plancheApparence(j.apparence, false) : null)}</div>`;

// L'écran « Personnaliser », dans le cadre de l'armoire : le miroir (la marche de face, de profil, de dos), le prénom,
// les attributs sur les étagères.
function personnaliserHtml() {
  const j = joueur(), P = DATA.FAMILLE.PROFIL;
  if (!apparencesPretes()) {
    chargerApparences(() => { if (accueil.etape === 'personnaliser') openSetupModal(); });
    return '<p class="muted accueil-armoire-attente">Un instant…</p>';
  }
  const d = { perso: j.perso, enfant: false, apparence: j.apparence || apparenceDuCatalogue(j.perso, false) };
  const planche = d.apparence ? plancheApparence(d.apparence, false) : null;
  const cases = donneesApparence().C.cases;
  const figures = planche ? VUES.map(([vue, nom, k]) => figureHtml(planche.url, cases, vue, nom, k)).join('') : '';
  const rendre = j.apparence ? '<button type="button" class="btn" data-action="accueil-apparence-retour">↺ Comme au début</button>' : '';
  return `
    <div class="armoire-miroir">${figures}</div>
    <label class="accueil-prenom"><span>Prénom</span><input type="text" id="accueil-champ" class="member-input accueil-champ" maxlength="${P.PRENOM_MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${escapeHtml(accueil.prenom)}"></label>
    <div class="armoire-choix">${apparenceChoixHtml({ perso: d.perso, enfant: false, apparence: j.apparence }, 'accueil-apparence')}</div>
    <div class="accueil-choix accueil-armoire-actions">${rendre}<button type="button" class="btn primary" data-action="accueil-suite">✨ C'est moi !</button></div>`;
}

// Un écran tactile (un téléphone, une tablette) : le curseur n'y va pas tout seul dans un champ, ce qui ouvrirait le
// clavier par-dessus l'écran ; le joueur touche le champ quand il veut écrire.
const tactile = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function openSetupModal() {
  const A = accueil;
  if (A.etape === 'bienvenue') tel('modal', 'setup');
  const erreur = `<p class="alert" id="setup-error" role="alert"${A.erreur ? '' : ' hidden'}>${escapeHtml(A.erreur)}</p>`;
  if (A.etape === 'personnaliser') {
    // (le cadre de l'armoire : la corniche et son titre, le fond de noyer qui s'allonge, le tiroir et les pieds)
    openModal(`
      <div class="accueil-armoire-haut"><h2 id="accueil-texte">Ton avatar</h2></div>
      <div class="accueil-armoire-corps">${personnaliserHtml()}${erreur}</div>
      <div class="accueil-armoire-bas"></div>`,
    { labelledBy: 'accueil-texte', className: 'modal accueil-modal accueil-armoire', id: 'setup-modal', dismiss: false, focus: '.accueil-armoire-actions .btn.primary', preventScroll: true });
  } else if (A.etape === 'avatar') {
    const j = joueur();
    openModal(`
      <p class="accueil-texte" id="accueil-texte">Personnalise ton avatar et lance l'aventure !</p>
      <div class="accueil-reglage">${portrait(j)}<p class="accueil-nom"><strong>${escapeHtml(j.prenom)}</strong></p>
        <div class="accueil-choix accueil-depart"><button type="button" class="btn" data-action="accueil-modifier" data-qui="joueur">🎨 Personnaliser</button><button type="button" class="btn primary" data-action="setup-start">🏝️ Lancer l'aventure</button></div>
        ${retour()}</div>${erreur}`,
    { labelledBy: 'accueil-texte', className: 'modal bois accueil-modal accueil-avatar', id: 'setup-modal', dismiss: false, focus: '[data-action="setup-start"]' });
  } else {
    openModal(`
      <div class="accueil-logo"><img src="assets/logo.png" alt="Moon Bloom Village" width="90" height="45"></div>
      <p class="accueil-texte accueil-bienvenue-texte" id="accueil-texte">${escapeHtml(DATA.VILLAGE.DEPART.PHRASE)}</p>
      <div class="accueil-reglage">${fleche()}</div>`,
    { labelledBy: 'accueil-texte', className: 'modal bois accueil-modal accueil-bienvenue', id: 'setup-modal', dismiss: false, focus: '.accueil-suite' });
  }
  const input = document.getElementById('accueil-champ');
  if (input) {
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
    input.addEventListener('input', () => { accueil.prenom = input.value; });
    if (!tactile() && A.etape === 'personnaliser' && A.focusPrenom) { A.focusPrenom = false; input.focus(); }
  }
}

function allerA(etape) {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  accueil.etape = etape;
  accueil.erreur = '';
  openSetupModal();
}

function refus(texte) {
  accueil.erreur = texte;
  openSetupModal();
}

// « Suivant » (la bienvenue), « C'est moi ! » (le prénom vérifié, puis l'avatar).
function suiteAccueil() {
  const A = accueil;
  if (A.etape === 'bienvenue') return allerA('avatar');
  if (A.etape === 'personnaliser') {
    A.prenom = cleanFirstName(A.prenom);
    if (!validFirstName(A.prenom)) return refus(`Un prénom de 1 à ${DATA.FAMILLE.PROFIL.PRENOM_MAX} signes.`);
    return allerA('avatar');
  }
  return undefined;
}

// La flèche ◀ : l'écran d'avant.
function retourAccueil() {
  if (accueil.etape === 'avatar') allerA('bienvenue');
  else if (accueil.etape === 'personnaliser') suiteAccueil();
}

// Appelée à chaque image : l'accueil revient tant que la famille n'est pas installée.
export function watchSetup() {
  if (!state || !setupPending(state)) return;
  if (document.getElementById('modal-root').childElementCount > 0) return;
  openSetupModal();
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({
  'main-character': (target) => {
    const r = applyResult(setMainCharacter(state, target.dataset.id));
    if (setupPending(state)) openSetupModal();
    else if (r.ok) {
      persistState();
      notify('⭐ Nouveau personnage principal.');
    }
  },
  'accueil-suite': () => suiteAccueil(),
  'accueil-retour': () => retourAccueil(),
  // « Personnaliser » : l'écran dans le cadre de l'armoire
  'accueil-modifier': () => allerA('personnaliser'),
  'accueil-apparence': (target) => {
    const j = joueur();
    const d = { perso: j.perso, enfant: false, apparence: j.apparence };
    appliquerChoixApparence(d, target.dataset.champ, target.dataset.valeur);
    accueil.apparence = d.apparence;
    garderDefilement(openSetupModal);
  },
  'accueil-apparence-hasard': () => {
    const j = joueur();
    const d = { perso: j.perso, enfant: false, apparence: j.apparence };
    apparenceAuHasard(d);
    accueil.apparence = d.apparence;
    garderDefilement(openSetupModal);
  },
  'accueil-apparence-retour': () => {
    accueil.apparence = null;
    garderDefilement(openSetupModal);
  },
  // « Lancer l'aventure »
  'setup-start': () => commencer(),
});

// (un choix de l'apparence refait la fenêtre : elle reste à l'étagère où était le joueur)
function garderDefilement(f) {
  const avant = document.querySelector('#setup-modal .accueil-armoire-corps');
  const y = avant ? avant.scrollTop : 0;
  f();
  const apres = document.querySelector('#setup-modal .accueil-armoire-corps');
  if (apres) apres.scrollTop = y;
}

// « Lancer l'aventure » : le joueur seul installé, la partie commence.
function commencer() {
  const j = joueur();
  const r = composeFamily(state, { ...j, prenom: cleanFirstName(j.prenom), compagnon: null, enfants: [], animaux: [] });
  const f = r.ok ? finishSetup(state) : r;
  if (!f.ok) return refus(f.error);
  // la partie est sur sa terre sauvage depuis sa création (js/ui/storage.js) ; elle commence avec le nouveau départ de
  // l'île et son didacticiel (js/engine/objectifs.js commencerObjectifs, js/engine/depart-ile.js : le nom de l'île)
  commencerObjectifs(state);
  persistState();
  location.reload();
  return undefined;
}
