/* js/ui/famille-bateau.js — la lettre de la famille et son arrivée par le bateau (docs/jeu.md § 3.3 ; le moteur :
   js/engine/famille-bateau.js).

   - Au niveau VILLAGE.FAMILLE_BATEAU.NIVEAU, le joueur encore seul reçoit une lettre (le parchemin de la commande du
     voilier) : sa famille veut le rejoindre. Il choisit qui vient (un adulte, puis de 0 à ENFANTS_MAX enfants, tirés de
     la graine), habille chacun à l'armoire (le cadre de l'armoire de l'accueil, son miroir), puis répond « Venez ! ».
   - Ensuite, la lettre dit les lits qu'il faut dans le logement construit (ni la tente, ni une maison de villageois).
     « Plus tard » la garde : une entrée ✉️ du menu latéral la rouvre tant qu'ils ne sont pas là (familleBouton).
   - Le jour où les lits y sont, le bateau est annoncé pour le lendemain matin (le moteur : noterLits) ; au matin, il
     accoste (le voilier au port, sinon une barque sur la plage) : la fenêtre du bateau (le cadre de la barre de
     l'accueil) les accueille.

   Les actions : « famille-lettre » (data-quoi : ouvrir, plus, moins, habiller + data-k, valider, venez, retour),
   « famille-apparence » et « famille-apparence-hasard » (les choix de l'armoire, apparenceChoixHtml). Les prénoms
   passent toujours par escapeHtml() et ne vont jamais dans un attribut data-* ni dans le suivi. */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { setupPending } from '../engine/depart.js';
import { cleanFirstName, validFirstName } from '../engine/family.js';
import {
  arriveeFamille,
  choisirFamille,
  familleAttendue,
  famillePropose,
  lettreFamille,
  litsDuLogement,
  litsManquants,
  litsPourLaFamille,
  bateauAnnonce,
  bateauDeLaFamille,
  noterLits,
} from '../engine/famille-bateau.js';
import { asleep } from '../engine/night.js';
import { enLigne, state } from './store.js';
import { persistState } from './storage.js';
import { notify } from './toasts.js';
import { refresh } from './render.js';
import { registerActions } from './actions.js';
import { closeModal, openModal } from './modal.js';
import { modalOpen } from './calme.js';
import { apparenceAuHasard, apparenceChoixHtml, appliquerChoixApparence } from './famille.js';
import {
  apparenceDuCatalogue,
  apparencesPretes,
  chargerApparences,
  donneesApparence,
  plancheApparence,
} from './apparence.js';
import { VUES, figureHtml } from './armoire.js';

const R = () => DATA.VILLAGE.FAMILLE_BATEAU;

// La lettre en cours d'écriture : la famille proposée (prénoms et apparences retouchés), l'écran, le membre habillé.
const lettre = { membres: null, ecran: 'lettre', k: 0, erreur: '', montree: false, manque: null };

function membres() {
  if (!lettre.membres) lettre.membres = famillePropose(state, 0);
  return lettre.membres;
}

const nomDe = (m) => escapeHtml(m.prenom);
const liste = (noms) =>
  noms.length < 2 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
const lits = (n) => `${n} lit${n > 1 ? 's' : ''}`;

// Le portrait d'un membre (de face, debout), ou son initiale tant que les apparences ne sont pas chargées.
function portrait(m, k = 2) {
  if (!apparencesPretes()) {
    // (chargées, la lettre ouverte se refait avec les portraits)
    chargerApparences(() => {
      if (lettre.ecran === 'lettre' && document.getElementById('famille-modal')) ouvrir();
    });
    return `<span class="famille-initiale" aria-hidden="true">${nomDe(m).slice(0, 1)}</span>`;
  }
  const a = m.apparence || apparenceDuCatalogue(m.perso, m.enfant);
  const planche = a ? plancheApparence(a, m.enfant) : null;
  return planche ? figureHtml(planche.url, donneesApparence().C.cases, 'bas', nomDe(m), k) : '';
}

const parchemin = (corps) =>
  `<div class="parchemin-haut" aria-hidden="true"></div><div class="parchemin-corps">${corps}</div><div class="parchemin-bas" aria-hidden="true"></div>`;

// La lettre, avant la réponse : qui vient (chacun son portrait, son prénom, l'armoire ; un enfant se retire), « Venez ! ».
function lettreHtml() {
  const L = membres();
  const cases = L.map(
    (m, k) => `<li class="famille-case">
      <button type="button" class="famille-portrait" data-action="famille-lettre" data-quoi="habiller" data-k="${k}" aria-label="Habiller ${nomDe(m)} à l'armoire">${portrait(m)}</button>
      <strong class="member-name">${nomDe(m)}</strong>
      <span class="muted">${m.enfant ? 'enfant' : 'adulte'}</span>
      ${m.enfant ? `<button type="button" class="parchemin-nombre" data-action="famille-lettre" data-quoi="moins" data-k="${k}" aria-label="${nomDe(m)} ne vient pas">✕</button>` : ''}
    </li>`,
  );
  const enfants = L.filter((m) => m.enfant).length;
  const plus =
    enfants < R().ENFANTS_MAX
      ? '<li class="famille-case"><button type="button" class="famille-portrait famille-plus" data-action="famille-lettre" data-quoi="plus" aria-label="Un enfant de plus">＋</button><span class="muted">un enfant</span></li>'
      : '';
  const erreur = lettre.erreur ? `<p class="alert" role="alert">${escapeHtml(lettre.erreur)}</p>` : '';
  return parchemin(`
    <h2 class="parchemin-titre" id="famille-titre">✉️ Une lettre de ta famille</h2>
    <p class="parchemin-texte">« Nous voulons te rejoindre sur l'île ! Dis-nous qui vient. »</p>
    <ul class="parchemin-cases famille-cases">${cases.join('')}${plus}</ul>
    <p class="parchemin-texte muted">Touche un portrait pour l'habiller à l'armoire.</p>
    <div class="parchemin-filet" aria-hidden="true"></div>
    <p class="parchemin-texte">Il faut ${lits(litsPourLaFamille(L.length))} dans ta maison : un pour chacun, et le tien. Le bateau accostera le lendemain matin.</p>
    ${erreur}
    <div class="famille-actions"><button type="button" class="btn" data-action="close-modal">Plus tard</button><button type="button" class="btn primary" data-action="famille-lettre" data-quoi="venez">✉️ Venez !</button></div>`);
}

// La lettre, après la réponse : qui vient, les lits du logement et ceux qui manquent.
function attenteHtml() {
  const A = familleAttendue(state);
  const faut = litsPourLaFamille(A.length),
    a = litsDuLogement(state),
    manque = Math.max(0, faut - a);
  return parchemin(`
    <h2 class="parchemin-titre" id="famille-titre">✉️ Ta famille arrive</h2>
    <ul class="parchemin-cases famille-cases">${A.map((m) => `<li class="famille-case"><span class="famille-portrait">${portrait(m)}</span><strong class="member-name">${nomDe(m)}</strong></li>`).join('')}</ul>
    <p class="parchemin-texte">${
      bateauAnnonce(state)
        ? `Tout est prêt : ${liste(A.map(nomDe))} ${A.length > 1 ? 'arrivent' : 'arrive'} demain matin ${bateauDeLaFamille(state) === 'voilier' ? 'par le voilier, au port' : 'en barque, sur la plage'}.`
        : `${liste(A.map(nomDe))} ${A.length > 1 ? 'prendront' : 'prendra'} le bateau quand ta maison aura ${lits(faut)} : il accoste le lendemain matin.`
    }</p>
    <p class="parchemin-recompense${manque ? '' : ' faite'}">🛏️ ${a} / ${faut}${manque ? ` : encore ${lits(manque)} à poser` : ' ✓'}</p>
    <p class="parchemin-texte muted">Les lits et les paillasses d'une pièce close (des murs tout autour, une porte) ; ni la tente, ni une maison à la boîte aux lettres d'un villageois.</p>
    <div class="famille-actions"><button type="button" class="btn primary" data-action="close-modal">D'accord</button></div>`);
}

// L'armoire ouverte pour le membre `k` : le miroir, son prénom, ses attributs.
function armoireHtml() {
  const m = membres()[lettre.k];
  if (!apparencesPretes()) {
    chargerApparences(() => {
      if (lettre.ecran === 'armoire') ouvrir();
    });
    return '<p class="muted">Un instant…</p>';
  }
  const d = { perso: m.perso, enfant: m.enfant, apparence: m.apparence || apparenceDuCatalogue(m.perso, m.enfant) };
  const planche = d.apparence ? plancheApparence(d.apparence, m.enfant) : null;
  const cases = donneesApparence().C.cases;
  const figures = planche ? VUES.map(([vue, nom, k]) => figureHtml(planche.url, cases, vue, nom, k)).join('') : '';
  const erreur = lettre.erreur ? `<p class="alert" role="alert">${escapeHtml(lettre.erreur)}</p>` : '';
  return `
    <div class="armoire-miroir">${figures}</div>
    <label class="accueil-prenom"><span>Prénom</span><input type="text" id="famille-champ" class="member-input accueil-champ" maxlength="${DATA.FAMILLE.PROFIL.PRENOM_MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${nomDe(m)}"></label>
    <div class="armoire-choix">${apparenceChoixHtml({ perso: m.perso, enfant: m.enfant, apparence: m.apparence }, 'famille-apparence')}</div>
    ${erreur}
    <div class="accueil-choix accueil-actions"><button type="button" class="btn primary" data-action="famille-lettre" data-quoi="valider">✓ Valider</button></div>`;
}

const cadre = (haut, corps, bas = '') =>
  `<div class="accueil-cadre-haut">${haut}</div><div class="accueil-cadre-corps">${corps}</div><div class="accueil-cadre-bas">${bas}</div>`;

// L'arrivée : la fenêtre du bateau (le cadre de la barre de l'accueil).
function arriveeHtml(noms, bateau) {
  const d = bateau === 'voilier' ? 'du voilier, au port' : "d'une barque, sur la plage";
  return cadre(
    '',
    `<h2 id="famille-titre">Ta famille est là !</h2>
    <p class="accueil-texte">Ce matin, ${liste(noms)} ${noms.length > 1 ? 'descendent' : 'descend'} ${d}. Bienvenue sur l'île !</p>
    <div class="accueil-choix"><button type="button" class="btn primary" data-action="close-modal">✓ Bienvenue</button></div>`,
  );
}

function ouvrir(arrives = null, bateau = 'barque') {
  if (arrives) {
    lettre.ecran = 'arrivee';
    openModal(arriveeHtml(arrives, bateau), {
      labelledBy: 'famille-titre',
      className: 'modal accueil-modal accueil-cadre cadre-bateau famille-arrivee',
      id: 'famille-modal',
    });
    return;
  }
  if (lettre.ecran === 'armoire') {
    openModal(cadre(`<h2 id="famille-titre">${nomDe(membres()[lettre.k])} à l'armoire</h2>`, armoireHtml()), {
      labelledBy: 'famille-titre',
      className: 'modal accueil-modal accueil-cadre cadre-armoire',
      id: 'famille-modal',
      dismiss: false,
      focus: '.accueil-actions .btn.primary',
      preventScroll: true,
    });
    const input = document.getElementById('famille-champ');
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          input.blur();
        }
      });
      input.addEventListener('input', () => {
        membres()[lettre.k].prenom = input.value;
      });
    }
    return;
  }
  lettre.ecran = 'lettre';
  openModal(lettreFamille(state) ? lettreHtml() : attenteHtml(), {
    labelledBy: 'famille-titre',
    className: 'modal parchemin-modal famille-lettre',
    id: 'famille-modal',
  });
}

// (un choix de l'apparence refait la fenêtre : elle reste à l'étagère où était le joueur)
function garderDefilement(f) {
  const avant = document.querySelector('#famille-modal .accueil-cadre-corps');
  const y = avant ? avant.scrollTop : 0;
  f();
  const apres = document.querySelector('#famille-modal .accueil-cadre-corps');
  if (apres) apres.scrollTop = y;
}

// Le membre habillé : ce qu'en garde l'armoire ({ perso, enfant, apparence }).
const habille = () => membres()[lettre.k];

function action(quoi, k) {
  lettre.erreur = '';
  const L = membres();
  if (quoi === 'ouvrir') lettre.ecran = 'lettre';
  else if (quoi === 'plus' && L.filter((m) => m.enfant).length < R().ENFANTS_MAX) {
    // (un enfant tiré à son rang, son prénom différent des autres)
    const propose = famillePropose(state, R().ENFANTS_MAX).filter(
      (m) => m.enfant && !L.some((x) => x.prenom === m.prenom),
    );
    if (propose[0]) L.push(propose[0]);
  } else if (quoi === 'moins' && L[k] && L[k].enfant) L.splice(k, 1);
  else if (quoi === 'habiller' && L[k]) {
    lettre.k = k;
    lettre.ecran = 'armoire';
  } else if (quoi === 'valider') {
    const m = habille();
    m.prenom = cleanFirstName(m.prenom);
    if (!validFirstName(m.prenom)) {
      lettre.erreur = `Un prénom de 1 à ${DATA.FAMILLE.PROFIL.PRENOM_MAX} signes.`;
      return ouvrir();
    }
    lettre.ecran = 'lettre';
  } else if (quoi === 'venez') {
    const r = choisirFamille(state, L);
    if (!r.ok) {
      lettre.erreur = r.error;
      return ouvrir();
    }
    lettre.membres = null;
    lettre.manque = r.manque;
    if (noterLits(state) === 'annonce') lettre.manque = 0;
    persistState();
    refresh();
    notify(
      r.manque
        ? `✉️ Ta famille viendra quand ta maison aura ${lits(r.lits)} : encore ${lits(r.manque)} à poser.`
        : '⛴️ Ta famille arrive demain matin par le bateau !',
      { kind: 'info' },
    );
  }
  return ouvrir();
}

// Au matin du bateau, la famille attendue débarque : l'arrivée s'ouvre. → vrai si elle est arrivée.
function arriver() {
  const avant = familleAttendue(state);
  const r = arriveeFamille(state);
  if (!r.ok) return false;
  lettre.manque = null;
  persistState();
  refresh();
  const noms = avant.map(nomDe);
  notify(`⛴️ ${liste(noms)} ${noms.length > 1 ? 'sont arrivés' : 'est arrivé'} par le bateau !`, { kind: 'succes' });
  if (modalOpen()) closeModal();
  ouvrir(noms, r.bateau);
  return true;
}

// L'entrée du menu latéral (js/ui/stage-windows.js renderTabbar) : la lettre sans réponse (une pastille « ! »), ou les
// lits qui manquent ; '' sinon.
export function familleBouton() {
  if (!state || setupPending(state) || (enLigne && enLigne.vivante)) return '';
  const sans = lettreFamille(state),
    manque = sans ? null : litsManquants(state);
  if (!sans && manque == null) return '';
  const badge = sans ? '!' : manque ? `${manque}🛏️` : '⛴️';
  const label = sans
    ? 'Une lettre de ta famille'
    : manque
      ? `Ta famille arrive : encore ${lits(manque)}`
      : 'Ta famille arrive demain matin';
  return `<button type="button" class="nav-btn" data-action="famille-lettre" data-quoi="ouvrir" title="${label}" aria-label="${label}"><span class="nav-icon" aria-hidden="true">✉️<span class="nav-badge doux">${badge}</span></span><span class="nav-label">Famille</span></button>`;
}

// À chaque veille (js/ui/loop.js) : la lettre s'ouvre une fois, au calme ; les lits relevés : le bateau annoncé (ou
// annulé, un lit repris), les lits qui manquent encore dits quand ils changent ; au matin du bateau, l'arrivée.
export function watchFamilleBateau() {
  // (une île en ligne : la famille est celle de la partie solo, js/ui/en-ligne.js FAMILLE_SOLO)
  if (!state || setupPending(state) || asleep(state) || (enLigne && enLigne.vivante)) return;
  if (lettreFamille(state)) {
    if (!lettre.montree && !modalOpen()) {
      lettre.montree = true;
      notify("✉️ Une lettre de ta famille : elle veut te rejoindre sur l'île !", { kind: 'info' });
      refresh();
      ouvrir();
    }
    return;
  }
  const manque = litsManquants(state);
  if (manque == null) return;
  const note = noterLits(state);
  if (note) persistState();
  if (note === 'annonce')
    notify('⛴️ Tout est prêt : ta famille arrive demain matin par le bateau !', { kind: 'succes' });
  else if (note === 'annule')
    notify('🛏️ Il manque de nouveau un lit : le bateau de ta famille attend.', { kind: 'info' });
  if (manque === 0 && !modalOpen() && arriver()) return;
  if (manque > 0 && lettre.manque !== null && manque < lettre.manque)
    notify(`🛏️ Encore ${lits(manque)} pour que ta famille arrive.`, { kind: 'info' });
  if (manque !== lettre.manque) {
    lettre.manque = manque;
    refresh();
  }
}

registerActions({
  'famille-lettre': (target) => action(target.dataset.quoi, Number(target.dataset.k)),
  'famille-apparence': (target) => {
    const d = habille();
    appliquerChoixApparence(d, target.dataset.champ, target.dataset.valeur);
    garderDefilement(ouvrir);
  },
  'famille-apparence-hasard': () => {
    const d = habille();
    apparenceAuHasard(d);
    garderDefilement(ouvrir);
  },
});
