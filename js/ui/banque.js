/* ==========================================================================
   La fenêtre de la banque de graines (docs/jeu.md 9.6, F25) : un appui sur son grainetier l'ouvre. Pas finie, ce qui
   lui manque ; finie, ses collections (js/engine/ile/banque.js) : un volet par collection, une ligne par semence —
   déposée (✅), à déposer (le joueur en a une : « Déposer »), ou perdue (la banque l'a, le joueur n'en a plus :
   « Reprendre »). Elle ne vend rien.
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

// Une semence : son dessin, son nom, où elle en est, son bouton.
function semenceHtml(s) {
  const d = DATA.OBJETS[s.objet];
  let etat,
    bouton = '';
  if (s.depose && s.enMain > 0) etat = `✅ <span class="muted">à la banque</span>`;
  else if (s.depose) {
    etat = `✅ <span class="muted">à la banque · tu n'en as plus</span>`;
    const non = refusRendre(state, s.objet);
    bouton = `<button type="button" class="btn small" data-action="banque-graines" data-quoi="rendre" data-objet="${s.objet}"${non ? ` disabled title="${escapeHtml(non)}"` : ''}>Reprendre ${BQ().rendre}</button>`;
  } else if (s.enMain > 0) {
    etat = `<span class="muted">tu en as ${s.enMain}</span>`;
    bouton = `<button type="button" class="btn small primary" data-action="banque-graines" data-quoi="deposer" data-objet="${s.objet}">Déposer 1</button>`;
  } else etat = `<span class="muted">à trouver sur l'île</span>`;
  return `<li class="banque-semence${s.depose ? ' deposee' : ''}"><span class="item-icon" aria-hidden="true">${d.icone}</span><span class="banque-nom"><b>${escapeHtml(d.nom)}</b><br>${etat}</span>${bouton}</li>`;
}

// Le volet d'une collection : ouvert s'il y a quelque chose à y faire.
function collectionHtml(c) {
  const aFaire = c.semences.some((s) => (!s.depose && s.enMain > 0) || (s.depose && s.enMain === 0 && s.rendable));
  return `<details class="banque-collection${c.complete ? ' complete' : ''}"${aFaire ? ' open' : ''}><summary><span aria-hidden="true">${c.icone}</span> <strong>${escapeHtml(c.nom)}</strong> <span class="num">${c.deposees} / ${c.total}</span>${c.complete ? ' ✅' : ''}</summary>
      <ul class="banque-semences">${c.semences.map(semenceHtml).join('')}</ul></details>`;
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
    <div class="card banque-collections">${C.map(collectionHtml).join('')}</div>
  </div>`;
}

registerActions({
  'banque-graines': (el) => {
    const objet = el.dataset.objet,
      nom = DATA.OBJETS[objet] ? DATA.OBJETS[objet].nom : objet;
    if (el.dataset.quoi === 'rendre') {
      const r = applyResult(executer('banque.rendre', { objet }));
      if (r && r.ok) notify(`🌱 La banque te rend ${r.n} ${nom.toLowerCase()}.`, { kind: 'success' });
    } else {
      const r = applyResult(executer('banque.deposer', { objet }));
      if (r && r.ok) {
        const c = collections(state).find((x) => x.id === r.collection);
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
