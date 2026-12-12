import { DATA } from '../engine/catalog.js';
import { countSac } from '../engine/inventory.js';
import { etatRangement } from '../engine/rangement.js';
import { state } from './store.js';
import { registerActions } from './actions.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { slotHtml } from './inventaire.js';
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
   bouton coffre, qui vide le sac aux coffres du joueur à moins de RANGEMENT.RANGER_SAC cases. */

const RACCOURCIS = 5;
const RAYON = 100; // (px : du centre de la roue au centre d'une case)
const APPUI_LONG_MS = 550;

/** @type {false | 'roue' | 'tout'} */
export let sacOuvert = false;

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
  const vides = Math.max(0, V.cases - V.prises);
  const bascule = P
    ? graines
      ? `<button type="button" class="sac-ranger sac-bascule" data-action="sac-tout" data-vue="sac" aria-label="Le sac : ${R.prises} / ${R.cases} cases" title="Le sac">🎒<span class="sac-bascule-n" aria-hidden="true">${R.prises}/${R.cases}</span></button>`
      : `<button type="button" class="sac-ranger sac-bascule" data-action="sac-tout" data-vue="graines" aria-label="La poche à graines : ${P.prises} / ${P.cases} cases" title="La poche à graines">🌱<span class="sac-bascule-n" aria-hidden="true">${P.prises}/${P.cases}</span></button>`
    : '';
  const titre = graines
    ? `🌱 Les graines · ${P.prises} / ${P.cases} cases`
    : `🎒 Le sac · ${R.prises} / ${R.cases} cases`;
  const grille =
    sacOuvert === 'tout' || sacOuvert === 'graines'
      ? `<div class="sac-grille bois" role="dialog" aria-label="${graines ? 'La poche à graines' : 'Le sac'}"><p class="sac-grille-titre"><span>${titre}</span><span class="sac-boutons">${bascule}${contenu.length ? rangerHtml() : ''}</span></p><div class="inv-slots">${contenu
          .map((k) => slotHtml(k, countSac(state, k), 'sac'))
          .join('')}${'<span class="inv-slot sac-vide" aria-hidden="true"></span>'.repeat(Math.min(vides, 40))}</div>${
          contenu.length
            ? `<p class="hint">Un appui : la fiche de l’objet. Un appui long sur un raccourci : l’épingler.</p>`
            : `<p class="hint">${graines ? 'La poche à graines est vide.' : 'Le sac est vide.'}</p>`
        }</div>`
      : '';
  return `${grille}<div class="roue" role="group" aria-label="Roue du sac"><div class="roue-cases"${sacOuvert === 'roue' ? '' : ' inert'}>${roue}</div>${hub}</div>`;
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
  // (dans la grille : data-vue « graines », la poche à graines ; « sac », le sac)
  'sac-tout': (el) => {
    sacOuvert = el && el.dataset && el.dataset.vue === 'graines' ? 'graines' : 'tout';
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
