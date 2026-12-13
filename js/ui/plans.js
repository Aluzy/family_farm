import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { asleep } from '../engine/night.js';
import { setupPending } from '../engine/depart.js';
import { collection, deNom, PLANS, plansAAnnoncer } from '../engine/plans.js';
import { styleDe, styleInfo } from '../engine/styles.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { notify } from './toasts.js';

/* ---------- les plans des meubles de collection, côté page (js/engine/plans.js ; le lot 4) ----------

   - en explorant (trouverPlanBiome, appelé par js/ui/stage.js à chaque case) : le passage dans un paysage d'un pays,
     ou à son bord, fait trouver un plan (puis un autre PLANS.ATTENTE jours plus tard), annoncé sur-le-champ ;
   - au matin (watchPlans, js/ui/loop.js) : les plans offerts par un palier ;
   - l'Atelier (carnetPlansHtml) : le carnet des collections, leurs meubles trouvés ou à trouver. */

// À chaque image : les plans offerts par un ami (annoncés au réveil, une fois).
export function watchPlans() {
  if (!state || setupPending(state) || asleep(state)) return;
  const L = plansAAnnoncer(state);
  if (!L.length) return;
  for (const p of L) {
    const nom = DATA.ATELIER.BLOCS[p.id].nom;
    notify(p.de ? `📜 ${p.de} t'a laissé un cadeau d'ami : le plan ${(deNom(nom))}. Il se fabrique désormais à l'Atelier.` : `📜 Le plan ${(deNom(nom))} se fabrique désormais à l'Atelier.`, { kind: 'info', cible: { fenetre: 'atelier' } });
  }
  persistState();
}

// Le carnet des plans (sous l'Atelier) : chaque pays, ses meubles trouvés (leur style) ou à trouver.
export function carnetPlansHtml() {
  const lignes = Object.entries(PLANS.COLLECTIONS).map(([cid, c]) => {
    const L = collection(state, cid);
    const n = L.filter((x) => x.connu).length;
    const meubles = L.map((x) => {
      const st = styleInfo(styleDe(x.id)), o = DATA.OBJETS[x.id];
      return x.connu
        ? `<li class="plan connu"><span aria-hidden="true">${o ? o.icone : '📜'}</span> ${escapeHtml(x.nom)}${st ? ` <span class="muted" title="style ${st.nom}">${st.icone}</span>` : ''}${x.de ? ` <span class="muted">· offert par ${escapeHtml(x.de)}</span>` : ''}</li>`
        : '<li class="plan inconnu"><span aria-hidden="true">?</span> <span class="muted">à trouver</span></li>';
    }).join('');
    return `<div class="plans-pays"><strong><span aria-hidden="true">${c.icone}</span> ${escapeHtml(c.nom[0].toUpperCase() + c.nom.slice(1))}</strong> <span class="muted num">${n}/${L.length}</span><ul class="plans-liste">${meubles}</ul></div>`;
  }).join('');
  return `
    <div class="card carnet-plans">
      <span class="card-title"><span>📜 Carnet de plans</span></span>
      <span class="muted">Chaque pays de l'île a sa collection de meubles de jardin. Parcours-le, ou longe-le (la mer, les lacs) : tu y trouves un plan, puis un autre ${PLANS.ATTENTE} jours plus tard. Les paliers de l'île en offrent aussi.</span>
      ${lignes}
    </div>`;
}
