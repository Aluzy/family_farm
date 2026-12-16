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
import { basculerEpingle, raccourcisSac } from './sac-usage.js';
import { executer } from './commandes.js';
import { caseDuPersonnage } from './position.js';
import { persistState } from './storage.js';
import { coffresAPortee, rayonRanger } from './coffre.js';

/* ---------- la roue du sac, en bas à gauche de la carte (docs/jeu.md F21) ----------
   Un rond 🎒 montre les cases prises du sac. Un appui l'ouvre : il monte un peu en diagonale et devient une roue de
   six cases, comme celle des outils : cinq raccourcis (les objets épinglés, puis les derniers utilisés, puis les plus
   grosses piles : js/ui/sac-usage.js) et « Tout le sac », qui ouvre la grille de toutes ses cases. Un appui sur un
   objet ouvre sa fiche (manger, semer, ranger au frigo, l'épingler) ; un appui long l'épingle ou le désépingle. Le
   coffre n'est pas là : son contenu ne se voit qu'en le touchant sur la carte (js/ui/coffre.js) ; la grille a un petit
   bouton coffre, qui vide le sac aux coffres du joueur à moins de RANGEMENT.RANGER_SAC cases.
   La grille est une sacoche de cuir (assets/ui/sacoche_*.png, scripts/ui/sacoche.py) : sur son rabat, les onglets
   (ONGLETS_SAC : tout, ou une famille d'objets) ; ses cases enfoncées ; en bas, l'objet choisi (un appui sur une case
   le choisit, un second ouvre sa fiche), son geste (planter, manger), l'épingler, sa fiche entière. */

const RACCOURCIS = 5;
const RAYON = 100; // (px : du centre de la roue au centre d'une case)
const APPUI_LONG_MS = 550;

/** @type {false | 'roue' | 'tout' | 'graines'} */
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
  { id: 'equipement', nom: 'Équipement', icone: '🧰' },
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

/** La roue du sac (ou sa grille) se referme. */
export function fermerSac() {
  sacOuvert = false;
}

const nomDe = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom : k);

/**
 * Une case de la roue : un objet (sa fiche), ou « Tout le sac ».
 * @param {{ item?: string, tout?: boolean }} x
 * @param {number} i
 * @param {number} n
 */
function caseHtml(x, i, n) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const dx = Math.round(Math.cos(a) * RAYON),
    dy = Math.round(Math.sin(a) * RAYON);
  const pos = ` style="--dx:${dx}px;--dy:${dy}px"${sacOuvert === 'roue' ? '' : ' tabindex="-1"'}`;
  if (x.tout)
    return `<button type="button" class="tool-slot roue-case sac-case sac-tout" data-action="sac-tout"${pos} aria-label="Tout le sac" title="Tout le sac">⋯<span class="roue-nom" aria-hidden="true">Tout le sac</span></button>`;
  const it = DATA.OBJETS[x.item],
    q = countSac(state, x.item);
  return `<button type="button" class="tool-slot roue-case sac-case" data-action="inv-item" data-item="${x.item}" data-lieu="sac"${pos} aria-label="${it.nom} : ${q}. Appui long : épingler" title="${it.nom}">${it.icone}<span class="sac-qte" aria-hidden="true">${q}</span></button>`;
}

/**
 * Le rond du sac et sa roue (ou sa grille), ou '' sans état.
 * @returns {string}
 */
export function sacBarHtml() {
  if (!state) return '';
  const R = etatRangement(state).sac;
  const cases = [...raccourcisSac(state, RACCOURCIS).map((item) => ({ item })), { tout: true }];
  const roue = cases.map((x, i) => caseHtml(x, i, cases.length)).join('');
  const label = sacOuvert ? 'Refermer le sac' : `Le sac : ${R.prises} cases prises sur ${R.cases}`;
  const hub = `<button type="button" class="tool-slot roue-centre sac-centre" data-action="sac-centre" aria-expanded="${!!sacOuvert}" aria-label="${label}" title="${label}">🎒<span class="sac-cases" aria-hidden="true">${R.prises}/${R.cases}</span></button>`;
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
  return `${grille}<div class="roue" role="group" aria-label="Roue du sac"><div class="roue-cases"${sacOuvert === 'roue' ? '' : ' inert'}>${roue}</div>${hub}</div>`;
}

// La sacoche ouverte : le rabat (les onglets, ou le nom de la poche), l'en-tête (le nom de l'onglet, les cases, la
// bascule vers la poche, « tout ranger »), les cases, l'objet choisi.
function sacocheHtml(graines, V, contenu, bascule) {
  const onglet = graines ? null : ONGLETS_SAC.find((o) => o.id === sacOnglet) || ONGLETS_SAC[0];
  const montres = graines ? contenu : objetsDeLOnglet(contenu, onglet.id);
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
// geste (planter, manger), l'épingler à la roue, sa fiche entière.
function ficheChoisi(graines, n) {
  const k = sacChoisi,
    it = k && DATA.OBJETS[k];
  if (!it)
    return `<p class="sacoche-fiche vide">${n ? 'Rien de cette famille dans le sac.' : graines ? 'La poche à graines est vide.' : 'Le sac est vide.'}</p>`;
  const q = countSac(state, k);
  const ligne = it.energie ? `🍽️ ${it.energie} cal${it.mangeable ? '' : ' (ingrédient)'}` : it.categorie;
  const planter = stageUsable() && sorteAPlanter(k);
  const geste = planter
    ? `<button type="button" class="btn" data-action="arbre-planter" data-item="${k}">🌱 Planter</button>`
    : it.mangeable
      ? eatButton(k, 'Manger')
      : '';
  return `<div class="sacoche-fiche"><span class="sacoche-fiche-icone" aria-hidden="true">${it.icone}</span><div class="sacoche-fiche-texte"><b>${it.nom}</b> <span class="sacoche-fiche-n">×${q}</span><br><small>${ligne}</small></div><div class="sacoche-fiche-boutons">${geste}<button type="button" class="btn" data-action="sac-epingler" data-item="${k}" title="Épingler à la roue du sac" aria-label="Épingler ${it.nom} à la roue du sac">📌</button><button type="button" class="btn" data-action="inv-item" data-item="${k}" data-lieu="sac" title="Sa fiche" aria-label="La fiche : ${it.nom}">⋯</button></div></div>`;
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

/* ---------- l'appui long : épingler un raccourci ---------- */

let minuteur = null,
  avale = false;
document.addEventListener('pointerdown', (e) => {
  const c = e.target.closest && e.target.closest('.sac-bar .sac-case[data-item]');
  if (!c) return;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => {
    avale = true;
    const item = c.dataset.item;
    notify(
      basculerEpingle(item) ? `📌 ${nomDe(item)} : épinglé à la roue du sac.` : `${nomDe(item)} : n’est plus épinglé.`,
      { kind: 'info' },
    );
    refresh();
  }, APPUI_LONG_MS);
});
// (le doigt levé, l'appui annulé, ou sorti du raccourci lui-même — pas d'une de ses icônes — : pas d'appui long)
const lacher = (e) => {
  const c = e.target.closest && e.target.closest('.sac-bar .sac-case[data-item]');
  if (e.type !== 'pointerleave' || (c && e.target === c)) clearTimeout(minuteur);
};
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) document.addEventListener(t, lacher, true);
// (l'appui long fait : le clic qui le suit n'ouvre pas la fiche ; un raccourci touché : la roue se referme)
document.addEventListener(
  'click',
  (e) => {
    const c = e.target.closest && e.target.closest('.sac-bar .sac-case');
    if (!c) return;
    if (avale) {
      avale = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (c.dataset.item) {
      sacOuvert = false;
      setTimeout(refresh, 0);
    }
  },
  true,
);

/* ---------- actions ---------- */

registerActions({
  // Le rond du sac : un appui ouvre la roue ; ouverte (ou la grille), un appui la referme.
  'sac-centre': () => {
    sacOuvert = sacOuvert ? false : 'roue';
    if (sacOuvert) fermerRoueOutils();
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
    } else sacOuvert = d.vue === 'graines' ? 'graines' : 'tout';
    refresh();
  },
  // (depuis la fiche d'un objet : js/ui/inventaire.js)
  'sac-epingler': (el) => {
    const item = el.dataset.item;
    notify(
      basculerEpingle(item) ? `📌 ${nomDe(item)} : épinglé à la roue du sac.` : `${nomDe(item)} : n’est plus épinglé.`,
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
