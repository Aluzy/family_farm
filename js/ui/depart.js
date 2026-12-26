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
import { apparenceAuHasard, apparenceChoixHtml, appliquerChoixApparence } from './famille.js';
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

/* -- l'accueil d'une nouvelle partie : quatre écrans -- */

// Une nouvelle partie commence toujours seule (docs/jeu.md, « Le départ ») : la famille arrivera plus tard par le
// bateau. L'accueil a quatre écrans, chacun dans un cadre dessiné (scripts/ui/accueil.py, css/jeu.css .accueil-cadre) :
//   1. « bienvenue » : la façade de l'armoire, le logo, le mot de bienvenue (VILLAGE.DEPART.PHRASE), la flèche ;
//   2. « armoire » : l'armoire fermée ; on la touche, elle s'ouvre ;
//   3. « personnaliser » : l'armoire ouverte (js/ui/armoire.js) : le miroir où le personnage (tiré de la graine,
//      js/engine/depart-ile.js familleSeule) marche, son prénom, chaque attribut (la peau, les yeux, la coiffure, la
//      tenue…) ; « Valider » ;
//   4. « bateau » : le cadre de la barre, « Lancer l'aventure ».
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
const fleche = () => '<button type="button" class="accueil-suite" data-action="accueil-suite" aria-label="Suivant" title="Suivant"><span aria-hidden="true"></span></button>';
const retour = () => '<button type="button" class="accueil-retour" data-action="accueil-retour" aria-label="Retour" title="Retour"><span aria-hidden="true"></span></button>';

// L'armoire ouverte : le miroir (la marche de face, de profil, de dos), le prénom, les attributs sur les étagères.
function personnaliserHtml() {
  const j = joueur(), P = DATA.FAMILLE.PROFIL;
  if (!apparencesPretes()) {
    chargerApparences(() => { if (accueil.etape === 'personnaliser') openSetupModal(); });
    return '<p class="muted">Un instant…</p>';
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
    <div class="accueil-choix accueil-actions">${rendre}<button type="button" class="btn primary" data-action="accueil-suite">✓ Valider</button></div>`;
}

// Un cadre dessiné : son haut (le titre s'y pose), son corps qui s'allonge sous le contenu, son bas.
const cadre = (haut, corps, bas = '') => `
  <div class="accueil-cadre-haut">${haut}</div>
  <div class="accueil-cadre-corps">${corps}</div>
  <div class="accueil-cadre-bas">${bas}</div>`;

// Un écran tactile (un téléphone, une tablette) : le curseur n'y va pas tout seul dans un champ, ce qui ouvrirait le
// clavier par-dessus l'écran ; le joueur touche le champ quand il veut écrire.
const tactile = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function openSetupModal() {
  const A = accueil;
  if (A.etape === 'bienvenue') tel('modal', 'setup');
  const erreur = `<p class="alert" id="setup-error" role="alert"${A.erreur ? '' : ' hidden'}>${escapeHtml(A.erreur)}</p>`;
  const ouvrir = (sorte, html, focus) => openModal(html, {
    labelledBy: 'accueil-texte', className: `modal accueil-modal accueil-cadre cadre-${sorte}`, id: 'setup-modal', dismiss: false, focus, preventScroll: true,
  });
  if (A.etape === 'armoire') {
    // (l'armoire fermée, seule au milieu de l'écran : un appui l'ouvre)
    ouvrir('nu', `
      <p class="accueil-texte" id="accueil-texte">Touche l'armoire pour choisir ton avatar</p>
      <button type="button" class="accueil-armoire-fermee" data-action="accueil-modifier" aria-label="Ouvrir l'armoire"><img src="assets/ui/armoire_fermee.png" alt="" width="96" height="150"></button>
      <div class="accueil-nu-bas">${retour()}</div>`, '.accueil-armoire-fermee');
  } else if (A.etape === 'personnaliser') {
    ouvrir('armoire', cadre('<h2 id="accueil-texte">Ton avatar</h2>', personnaliserHtml() + erreur), '.accueil-actions .btn.primary');
  } else if (A.etape === 'bateau') {
    ouvrir('bateau', cadre('', `<h2 id="accueil-texte">À la barre</h2>
      <p class="accueil-texte">Ton bateau t'attend au port. Cap sur l'île, ${escapeHtml(joueur().prenom)} !</p>
      <div class="accueil-choix"><button type="button" class="btn primary accueil-lancer" data-action="setup-start">🏝️ Lancer l'aventure</button></div>${erreur}${retour()}`), '[data-action="setup-start"]');
  } else {
    ouvrir('bienvenue', cadre('', `
      <div class="accueil-logo"><img src="assets/logo.png" alt="Moon Bloom Village" width="180" height="90"></div>
      <p class="accueil-texte accueil-bienvenue-texte" id="accueil-texte">${escapeHtml(DATA.VILLAGE.DEPART.PHRASE)}</p>${fleche()}`), '.accueil-suite');
  }
  const input = document.getElementById('accueil-champ');
  if (input) {
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
    input.addEventListener('input', () => { accueil.prenom = input.value; });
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

// La flèche (la bienvenue), « Valider » (l'armoire ouverte : le prénom vérifié, puis le bateau).
function suiteAccueil() {
  const A = accueil;
  if (A.etape === 'bienvenue') return allerA('armoire');
  if (A.etape === 'personnaliser') {
    A.prenom = cleanFirstName(A.prenom);
    if (!validFirstName(A.prenom)) return refus(`Un prénom de 1 à ${DATA.FAMILLE.PROFIL.PRENOM_MAX} signes.`);
    return allerA('bateau');
  }
  return undefined;
}

// La flèche ◀ : l'écran d'avant.
function retourAccueil() {
  if (accueil.etape === 'armoire') allerA('bienvenue');
  else if (accueil.etape === 'bateau') allerA('personnaliser');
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
  // l'armoire fermée, touchée : elle s'ouvre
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
  const avant = document.querySelector('#setup-modal .accueil-cadre-corps');
  const y = avant ? avant.scrollTop : 0;
  f();
  const apres = document.querySelector('#setup-modal .accueil-cadre-corps');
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
