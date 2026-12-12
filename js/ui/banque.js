/* ==========================================================================
   La fenêtre de la banque de graines (docs/jeu.md 9.6, F25) : un appui sur son grainetier l'ouvre. Pas finie, ce qui
   lui manque ; finie, ses collections (js/engine/ile/banque.js) : un onglet par collection, une grille de cases comme
   le sac, une case par semence : grisée tant qu'elle n'est pas déposée (le nombre que le joueur en a, s'il en a), en
   couleur une fois à la banque. Un appui sur une case dépose une semence ; sur une semence perdue (à la banque, le
   joueur n'en a plus), la banque en rend. Elle ne vend rien.
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { executer } from './commandes.js';
import { banqueBatie, collections, refusRendre } from '../engine/ile/banque.js';
import { batimentPasFiniHtml } from './mairie.js';
import { registerActions } from './actions.js';
import { applyResult } from './game-actions.js';
import { refresh } from './render.js';
import { state } from './store.js';
import { notify } from './toasts.js';

const BQ = () => DATA.ILE.PROJETS.banque_graines.banque;
const volet = (titre, html) =>
  `<details class="commerce-volet"><summary title="${escapeHtml(titre)}">ℹ️<span class="visually-hidden"> ${escapeHtml(titre)}</span></summary><div class="muted">${html}</div></details>`;

import { pxText } from './pixel-art.js';

let ongletVu = null; // la collection ouverte (son id) ; au départ, la première où il y a quelque chose à faire

const aDeposer = (x) => !x.depose && x.enMain > 0;
const aRendre = (x) => x.depose && x.enMain === 0 && x.rendable;

// Une semence : une case du sac, son dessin ; grisée tant qu'elle n'est pas à la banque.
function caseHtml(x) {
  const d = DATA.OBJETS[x.objet];
  const etat = x.depose
    ? x.enMain > 0
      ? 'à la banque'
      : x.rendable
        ? `à la banque, tu n'en as plus : touche pour en reprendre ${BQ().rendre}`
        : "à la banque, tu n'en as plus"
    : x.enMain > 0
      ? `tu en as ${x.enMain} : touche pour en déposer une`
      : "à trouver sur l'île";
  const cl = [
    'inv-slot',
    'banque-case',
    x.depose ? 'deposee' : 'grise',
    aDeposer(x) ? 'a-deposer' : '',
    aRendre(x) ? 'a-rendre' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    `<button type="button" class="${cl}" data-action="banque-graines" data-quoi="case" data-objet="${x.objet}" title="${escapeHtml(d.nom)}" aria-label="${escapeHtml(`${d.nom} : ${etat}`)}">` +
    `<span class="inv-slot-icon" aria-hidden="true">${d.icone}</span>` +
    (!x.depose && x.enMain > 0 ? `<span class="inv-slot-qty">${pxText(String(x.enMain), 'light')}</span>` : '') +
    `</button>`
  );
}

// Les onglets : l'icône de chaque collection, le nom de celle qui est ouverte ; un point quand il y a à faire.
function ongletsHtml(C, vu) {
  return `<div class="build-tabs banque-onglets" role="tablist" aria-label="Les collections">${C.map((c) => {
    const on = c.id === vu.id,
      faire = c.semences.some((x) => aDeposer(x) || aRendre(x));
    return `<button type="button" class="build-tab${on ? ' on' : ''}${faire ? ' a-faire' : ''}${c.complete ? ' complete' : ''}" role="tab" data-action="banque-graines" data-quoi="onglet" data-collection="${c.id}" aria-selected="${on}" aria-label="${escapeHtml(`${c.nom} : ${c.deposees} / ${c.total}`)}" title="${escapeHtml(c.nom)}"><span aria-hidden="true">${c.icone}</span>${on ? `<span class="build-tab-nom">${c.deposees} / ${c.total}</span>` : ''}</button>`;
  }).join('')}</div>`;
}

export function renderBanque() {
  if (!banqueBatie(state))
    return batimentPasFiniHtml(
      'banque_graines',
      "Finie, son grainetier garde une semence de chaque espèce de l'île, en collections ; une espèce perdue, elle en rend des semences.",
    );
  const C = collections(state);
  const completes = C.filter((c) => c.complete).length;
  const deposees = C.reduce((t, c) => t + c.deposees, 0),
    total = C.reduce((t, c) => t + c.total, 0);
  const vu =
    C.find((c) => c.id === ongletVu) ||
    C.find((c) => c.semences.some((x) => aDeposer(x) || aRendre(x))) ||
    C.find((c) => !c.complete) ||
    C[0];
  ongletVu = vu.id;
  const info = `<p>La banque ne vend rien : elle garde une semence de chaque espèce de l'île. Dépose une semence (une seule, la banque la garde) : elle rejoint sa collection.</p><p>Une collection complète : ${BQ().xp} XP pour toi, du bonheur pour chaque villageois, une ligne dans la chronique.</p><p>Une espèce perdue (tu n'en as plus une seule semence, ni dans ton sac ni dans tes coffres) : la banque t'en rend ${BQ().rendre}, une fois tous les ${BQ().attente} jours.</p>`;
  return `<div class="cards">
    <div class="card commerce-tete">
      <span class="card-title"><span>🌱 La banque de graines</span></span>
      <div class="commerce-volets">${volet('La banque de graines', info)}</div>
      <div class="place-etat">
        <span class="fiche-pastille" title="Les semences à la banque">🌱 <span class="num">${deposees} / ${total}</span><span class="visually-hidden"> : les semences à la banque</span></span>
        <span class="fiche-pastille" title="Les collections complètes">✅ <span class="num">${completes} / ${C.length}</span><span class="visually-hidden"> : les collections complètes</span></span>
      </div>
    </div>
    <div class="banque-bloc">${ongletsHtml(C, vu)}<div class="card banque-grille">
      <p class="banque-titre"><strong>${escapeHtml(vu.nom)}</strong>${vu.complete ? ' <span class="muted">· complète</span>' : ''}</p>
      <div class="inv-slots">${vu.semences.map(caseHtml).join('')}</div>
      <p class="hint">Touche une graine que tu as pour la déposer ; grisée, la banque ne l'a pas encore.</p>
    </div></div>
  </div>`;
}

registerActions({
  'banque-graines': (el) => {
    if (el.dataset.quoi === 'onglet') {
      ongletVu = el.dataset.collection;
      refresh();
      return;
    }
    const objet = el.dataset.objet,
      nom = DATA.OBJETS[objet] ? DATA.OBJETS[objet].nom : objet;
    const x = collections(state)
      .flatMap((c) => c.semences)
      .find((y) => y.objet === objet);
    if (!x) return;
    if (x.depose && x.enMain === 0) {
      const non = refusRendre(state, objet);
      if (non) notify(`🌱 ${non}`);
      else {
        const r = applyResult(executer('banque.rendre', { objet }));
        if (r && r.ok) notify(`🌱 La banque te rend ${r.n} ${nom.toLowerCase()}.`, { kind: 'success' });
      }
    } else if (x.depose) notify(`🌱 ${nom} : déjà à la banque.`);
    else if (x.enMain < 1) notify(`🌱 ${nom} : à trouver sur l'île.`);
    else {
      const r = applyResult(executer('banque.deposer', { objet }));
      if (r && r.ok) {
        const c = collections(state).find((y) => y.id === r.collection);
        notify(
          r.complete
            ? `🌱 ${c.nom} : la collection est complète ! +${BQ().xp} XP, et du bonheur au village.`
            : `🌱 ${nom} rejoint la banque (${c.nom.toLowerCase()} : ${c.deposees} / ${c.total}).`,
          { kind: 'success' },
        );
      }
    }
    refresh();
  },
});
