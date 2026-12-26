import { DATA } from '../engine/catalog.js';
import { countSac } from '../engine/inventory.js';
import { etatRangement } from '../engine/rangement.js';
import { state } from './store.js';
import { ACTIONS, registerActions } from './actions.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { slotHtml } from './inventaire.js';
import { eatButton } from './energie.js';
import { sorteAPlanter } from '../engine/plantation.js';
import { stageUsable } from './stage.js';
import { fermerRoueOutils } from './outils.js';
import { basculerEpingle, estEpingle } from './sac-usage.js';
import { executer } from './commandes.js';
import { caseDuPersonnage } from './position.js';
import { persistState } from './storage.js';
import { coffresAPortee, rayonRanger } from './coffre.js';
import { son } from './son.js';

/* ---------- le sac, en bas à gauche de la carte (docs/jeu.md F21) ----------
   Le dessin du sac 🎒 (ouvert, 🎒‍📂, quand la sacoche l'est), posé à même l'écran (sans rond), avec les cases prises.
   Un appui ouvre directement la sacoche
   de cuir (assets/ui/sacoche_*.png, scripts/ui/sacoche.py) ; un second la referme. Sur son rabat, les onglets
   (ONGLETS_SAC : tout, ou une famille d'objets) ; ses cases enfoncées, les objets épinglés en tête ; en bas, l'objet
   choisi (un appui sur une case le choisit, un second ouvre sa fiche : manger, semer, ranger au frigo…), son geste
   (planter, manger), l'épingler en tête du sac, sa fiche entière. Le coffre n'est pas là : son contenu ne se voit
   qu'en le touchant sur la carte (js/ui/coffre.js) ; la sacoche a un petit bouton coffre, qui vide le sac aux coffres
   du joueur à moins de RANGEMENT.RANGER_SAC cases. */

/** @type {false | 'tout' | 'graines'} */
export let sacOuvert = false;
// (l'onglet de la sacoche, et l'objet choisi : sa fiche en bas)
let sacOnglet = 'tout',
  sacChoisi = null;

// Les onglets de la sacoche : tous les objets, ou une famille (les catégories de data/objets).
// (un « produit » se range en cuisine s'il se mange — œufs, poissons, lait —, avec les matériaux sinon — bois, pierre,
// laine, fleurs, coquillages)
export const ONGLETS_SAC = [
  { id: 'tout', nom: 'Tout', icone: '🎒' },
  { id: 'recoltes', nom: 'Récoltes', icone: '🥕' },
  { id: 'cuisine', nom: 'Cuisine', icone: '🍞' },
  { id: 'graines', nom: 'Graines', icone: '🌱' },
  { id: 'materiaux', nom: 'Matériaux', icone: '🪵' },
  { id: 'equipement', nom: 'Équipement', icone: '👢‍🟫' },
];
const ONGLET_DE_CATEGORIE = {
  légume: 'recoltes',
  fruit: 'recoltes',
  plat: 'cuisine',
  conserve: 'cuisine',
  ingrédient: 'cuisine',
  graine: 'graines',
  matériau: 'materiaux',
  équipement: 'equipement',
};

/**
 * L'onglet de la sacoche où se range l'objet `k` (hors « Tout »).
 * @param {string} k
 */
export function ongletDe(k) {
  const it = DATA.OBJETS[k];
  if (it.categorie === 'produit') return it.mangeable ? 'cuisine' : 'materiaux';
  return ONGLET_DE_CATEGORIE[it.categorie] || 'materiaux';
}

/**
 * Les objets du sac (ou de la poche) que montre l'onglet `onglet`.
 * @param {string[]} objets
 * @param {string} onglet
 */
export function objetsDeLOnglet(objets, onglet) {
  return onglet === 'tout' || !ONGLETS_SAC.some((x) => x.id === onglet)
    ? objets
    : objets.filter((k) => ongletDe(k) === onglet);
}

/** La sacoche se referme. */
export function fermerSac() {
  sacOuvert = false;
}

const nomDe = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom : k);

/**
 * Le sac (et sa sacoche ouverte), ou '' sans état.
 * @returns {string}
 */
export function sacBarHtml() {
  if (!state) return '';
  const R = etatRangement(state).sac;
  const label = sacOuvert ? 'Refermer le sac' : `Le sac : ${R.prises} cases prises sur ${R.cases}`;
  const hub = `<button type="button" class="sac-centre" data-action="sac-centre" aria-expanded="${!!sacOuvert}" aria-label="${label}" title="${label}">${sacOuvert ? '🎒‍📂' : '🎒'}<span class="sac-cases" aria-hidden="true">${R.prises}/${R.cases}</span></button>`;
  // (la poche à graines, RANGEMENT.POCHE : sa grille à elle, un appui sur 🌱 dans l'en-tête du sac ; 🎒 y revient)
  const P = etatRangement(state).poche;
  const graines = sacOuvert === 'graines' && !!P;
  const V = graines ? P : R;
  const contenu = Object.keys(V.contenu || {}).filter((k) => DATA.OBJETS[k] && countSac(state, k) > 0);
  const bascule = P
    ? graines
      ? `<button type="button" class="sac-ranger sac-bascule" data-action="sac-tout" data-vue="sac" aria-label="Le sac : ${R.prises} / ${R.cases} cases" title="Le sac">🎒<span class="sac-bascule-n" aria-hidden="true">${R.prises}/${R.cases}</span></button>`
      : `<button type="button" class="sac-ranger sac-bascule" data-action="sac-tout" data-vue="graines" aria-label="La poche à graines : ${P.prises} / ${P.cases} cases" title="La poche à graines">🌱<span class="sac-bascule-n" aria-hidden="true">${P.prises}/${P.cases}</span></button>`
    : '';
  const grille = sacOuvert === 'tout' || sacOuvert === 'graines' ? sacocheHtml(graines, V, contenu, bascule) : '';
  return `${grille}${hub}`;
}

// La sacoche ouverte : le rabat (les onglets, ou le nom de la poche), l'en-tête (le nom de l'onglet, les cases, la
// bascule vers la poche, « tout ranger »), les cases, l'objet choisi.
function sacocheHtml(graines, V, contenu, bascule) {
  const onglet = graines ? null : ONGLETS_SAC.find((o) => o.id === sacOnglet) || ONGLETS_SAC[0];
  const tries = [...contenu.filter(estEpingle), ...contenu.filter((k) => !estEpingle(k))];
  const montres = graines ? tries : objetsDeLOnglet(tries, onglet.id);
  if (!montres.includes(sacChoisi)) sacChoisi = montres[0] || null;
  const rabat = graines
    ? `<p class="sacoche-poche">🌱 La poche à graines</p>`
    : `<div class="sacoche-onglets" role="tablist" aria-label="Familles d’objets">${ONGLETS_SAC.map(
        (o) =>
          `<button type="button" class="sacoche-onglet${o.id === onglet.id ? ' ouvert' : ''}" role="tab" aria-selected="${o.id === onglet.id}" data-action="sac-tout" data-onglet="${o.id}" title="${o.nom}" aria-label="${o.nom}">${o.icone}</button>`,
      ).join('')}</div>`;
  const nom = graines ? 'Les graines' : onglet.nom;
  const titre = `<p class="sac-grille-titre"><span>${nom}</span><span class="sac-boutons"><span class="sacoche-cases">${V.prises} / ${V.cases}</span>${bascule}${contenu.length ? rangerHtml() : ''}</span></p>`;
  const vides = Math.max(0, V.cases - V.prises);
  const cases =
    montres
      .map((k) => slotHtml(k, countSac(state, k), 'sac', { action: 'sac-tout', choisi: k === sacChoisi }))
      .join('') + '<span class="inv-slot sac-vide" aria-hidden="true"></span>'.repeat(Math.min(vides, 40));
  return `<div class="sac-grille sacoche" role="dialog" aria-label="${graines ? 'La poche à graines' : 'Le sac'}"><div class="sacoche-haut">${rabat}${titre}</div><div class="sacoche-corps"><div class="inv-slots">${cases}</div></div><div class="sacoche-bas">${ficheChoisi(graines, contenu.length)}</div></div>`;
}

// L'objet choisi, en bas de la sacoche : son icône, son nom et combien, une ligne (son énergie, ou ce qu'il est), son
// geste (planter, manger), l'épingler en tête du sac, sa fiche entière.
function ficheChoisi(graines, n) {
  const k = sacChoisi,
    it = k && DATA.OBJETS[k];
  if (!it)
    return `<p class="sacoche-fiche vide">${n ? 'Rien de cette famille dans le sac.' : graines ? 'La poche à graines est vide.' : 'Le sac est vide.'}</p>`;
  const q = countSac(state, k),
    ep = estEpingle(k);
  const ligne = it.energie ? `🍽️ ${it.energie} cal${it.mangeable ? '' : ' (ingrédient)'}` : it.categorie;
  const planter = stageUsable() && sorteAPlanter(k);
  const geste = planter
    ? `<button type="button" class="btn" data-action="arbre-planter" data-item="${k}">🌱 Planter</button>`
    : it.mangeable
      ? eatButton(k, 'Manger')
      : it.potionPeau
        ? `<button type="button" class="btn" data-action="eat" data-item="${k}" title="Boire : la peau ${it.nom.slice(7)} pendant ${DATA.PERSONNAGE.POTION_PEAU.JOURS} jours">🧪 Boire</button>`
        : '';
  return `<div class="sacoche-fiche"><span class="sacoche-fiche-icone" aria-hidden="true">${it.icone}</span><div class="sacoche-fiche-texte"><b>${it.nom}</b> <span class="sacoche-fiche-n">×${q}</span><br><small>${ligne}</small></div><div class="sacoche-fiche-boutons">${geste}<button type="button" class="btn${ep ? ' epingle' : ''}" data-action="sac-epingler" data-item="${k}" aria-pressed="${ep}" title="${ep ? 'Désépingler' : 'Épingler en tête du sac'}" aria-label="${ep ? 'Désépingler' : 'Épingler en tête du sac'} : ${it.nom}">📌</button><button type="button" class="btn" data-action="inv-item" data-item="${k}" data-lieu="sac" title="Sa fiche" aria-label="La fiche : ${it.nom}">⋯</button></div></div>`;
}

// « Tout ranger » : un petit bouton, le dessin du coffre seul (assets/coffre_bouton.png, scripts/carte/coffre.py) :
// tout le sac aux coffres du joueur à moins de RANGEMENT.RANGER_SAC cases (js/ui/coffre.js) ; pâli sans coffre si
// près (l'appui le dit).
function rangerHtml() {
  const loin = !coffresAPortee().length;
  const dit = loin
    ? `Aucun coffre à moins de ${rayonRanger()} cases`
    : `Tout ranger aux coffres (à moins de ${rayonRanger()} cases)`;
  return `<button type="button" class="sac-ranger${loin ? ' loin' : ''}" data-action="coffre-tout-deposer" data-depuis="sac" aria-label="${dit}" title="${dit}"><img src="assets/coffre_bouton.png" alt="" width="16" height="16"></button>`;
}

/* ---------- actions ---------- */

registerActions({
  // Le sac : un appui ouvre la sacoche ; ouverte, un appui la referme.
  'sac-centre': () => {
    sacOuvert = sacOuvert ? false : 'tout';
    if (sacOuvert) fermerRoueOutils();
    son(sacOuvert ? 'sac_ouvre' : 'sac_ferme'); // (la boucle de laiton et le rabat de cuir)
    refresh();
  },
  // Tout le sac : la sacoche (la même action pour ce qu'on y touche, le rapport quotidien la compte d'un bloc).
  // data-vue « graines », la poche à graines ; « sac », le sac ; data-onglet, un onglet (une famille d'objets) ;
  // data-item, une case : la choisir (sa fiche en bas de la sacoche) ; déjà choisie, sa fiche entière.
  'sac-tout': (el) => {
    const d = (el && el.dataset) || {};
    if (d.onglet) {
      sacOnglet = d.onglet;
      sacChoisi = null;
    } else if (d.item) {
      if (d.item === sacChoisi) {
        ACTIONS['inv-item'](el);
        return;
      }
      sacChoisi = d.item;
    } else {
      if (!sacOuvert) son('sac_ouvre');
      sacOuvert = d.vue === 'graines' ? 'graines' : 'tout';
    }
    refresh();
  },
  // (depuis la fiche d'un objet : js/ui/inventaire.js)
  'sac-epingler': (el) => {
    const item = el.dataset.item;
    notify(
      basculerEpingle(item) ? `📌 ${nomDe(item)} : épinglé en tête du sac.` : `${nomDe(item)} : n’est plus épinglé.`,
      { kind: 'info' },
    );
    refresh();
  },
  // (depuis la fiche d'un objet : le poser au sol, en tas sous les pieds du personnage ; il le reprend en y revenant)
  'sac-au-sol': (el) => {
    const item = el.dataset.item;
    const quantite = el.dataset.qty === 'all' ? countSac(state, item) : 1;
    const ici = caseDuPersonnage();
    if (ici === null) {
      notify('Sors sur la carte pour poser quelque chose au sol.', { kind: 'info' });
      return;
    }
    const r = executer('sac.poser', { objet: item, quantite, case: ici });
    if (!r.ok) {
      notify(r.error);
      return;
    }
    notify(`🎒 ${nomDe(item)} × ${r.n} au sol : éloigne-toi, puis reviens dessus pour le reprendre.`, { kind: 'info' });
    persistState();
    refresh();
  },
});
