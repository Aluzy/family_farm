import { DATA } from '../engine/catalog.js';
import { countItem } from '../engine/inventory.js';
import { deviceStatus } from '../engine/energy.js';
import {
  FRIGO_OBJET, fridgeCapacity, fridgeUnits, fridgeUpgradeCost,
} from '../engine/fridge.js';
import { serreCap } from '../engine/crops.js';
import {
  isTreeAdult, treeAge, treeNextHarvest, treeStageName,
} from '../engine/orchard.js';
import { canAfford } from '../engine/stamina.js';
import { formatCoins, formatNumber } from '../engine/format.js';
import { state } from './store.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { switchHtml } from './ferme.js';
import { groupButtons, plotCard } from './elevage.js';
import { nightsLabel } from './inventaire.js';
import { artIcon, treeArt } from './animations.js';
import { helpBtn } from './aide.js';
import { notify } from './toasts.js';
import { registerActions } from './actions.js';
import { canPay, costLabel, itemsText } from './common.js';

/* ---------- Lot 8 : Serre, Verger, Réfrigérateur ---------- */

export function renderSerre() {
  const g = state.serre;
  if (!g.construit) {
    return `
      <div class="section-head"><h3>${artIcon('serre')}Serre</h3>${helpBtn('serre')}</div>
      <div class="card">
        <span class="muted">Bâtis une pièce close et poses-y le bac à semis (fabriqué à l'Atelier, menu ${DATA.ATELIER.ICONE} Construire) : c'est la Serre.</span>
      </div>`;
  }
  return `
    <div class="section-head">
      <h3>${artIcon('serre')}Serre</h3>
      <span class="chips">${helpBtn('serre')}</span>
    </div>
    <p class="muted">${g.parcelles.length} / ${serreCap(state)} cases labourées. Prends la houe et laboure les cases de la Serre pour y semer : toutes les cases libres de sa pièce vitrée se cultivent. Pour une plus grande Serre, agrandis sa pièce.</p>
    <div class="plots">${g.parcelles.map((p, i) => plotCard(p, i + 1)).join('')}</div>
    <div class="row plot-foot">${groupButtons('serre')}</div>
  `;
}

// Version 1.13 (v2, lot 9) : une carte par case du Verger. Un arbre montre son dessin,
// sa croissance et, en fruits, le bouton « Cueillir » ; une case libre propose de planter.
function treeCard(tree) {
  const V = DATA.VERGER;
  const def = V.ARBRES[tree.espece];
  const fruit = DATA.OBJETS[def.fruit];
  const age = Math.min(V.MATURITE, treeAge(state, tree));
  const adult = isTreeAdult(state, tree);
  const next = treeNextHarvest(state, tree);
  const stade = treeStageName(state, tree);
  let foot;
  if (tree.fruits) {
    foot = `<button type="button" class="btn primary" data-action="harvest-tree" data-id="${tree.id}"${canAfford(state, 'cueillir') ? '' : ' disabled'}>Cueillir ${V.FRUITS} ${fruit.icone}</button>`;
  } else {
    foot = `<span class="muted">${next === state.day ? 'Fruits cette nuit' : `Fruits nuit ${next} (dans ${nightsLabel(next - state.day)})`}</span>`;
  }
  return `
    <div class="card plot tree${adult ? ' adult' : ''}${tree.fruits ? ' ready' : ''}">
      <span class="card-title"><span>${def.nom}</span><span aria-hidden="true">${fruit.icone}</span></span>
      ${treeArt(tree)}
      <span class="muted">${stade}${adult ? '' : ` · ${age} / ${V.MATURITE} nuits`}</span>
      ${adult ? '' : `<span class="bar" role="progressbar" aria-label="Croissance" aria-valuemin="0" aria-valuemax="${V.MATURITE}" aria-valuenow="${age}"><span class="bar-fill" style="width:${Math.round((age / V.MATURITE) * 100)}%"></span></span>`}
      ${foot}
    </div>`;
}

export function renderVerger() {
  const v = state.verger;
  // pas d'emplacements : les arbres plantés dans le sol (étape 5b-8)
  return `
    <div class="section-head">
      <h3>${artIcon('verger')}Arbres fruitiers · ${v.arbres.length}</h3>
      <span class="chips">${helpBtn('verger')}</span>
    </div>
    <p class="muted">Un fruitier sauvage cueilli donne parfois un jeune arbre : plante-le dans le sol, dehors, avec la case ${DATA.ATELIER.ICONE}. Un appui sur un arbre en fruits le cueille.</p>
    ${v.arbres.length ? `<div class="plots">${v.arbres.map(treeCard).join('')}</div>` : ''}`;
}

// ❄️ quand le frigo est alimenté ; ⚠️ éteint ou hors tension.
export function fridgeIcon() {
  const f = state.frigo;
  if (!f.construit) return '';
  const d = f.appareil;
  return d.allume && f.alimente ? '❄️' : '⚠️';
}

export function renderFridgeCard() {
  const f = state.frigo;
  if (!f.construit) {
    // acheté, il attend dans l'inventaire d'être posé dans la maison (un bloc, js/engine/blocs.js)
    const cost = DATA.FRIGO.PRIX_CONSTRUCTION, enMain = countItem(state, FRIGO_OBJET) > 0;
    return `
      <div class="card">
        <span class="card-title"><span>${artIcon('frigo')}Réfrigérateur</span><span class="chips"><span class="chip">${enMain ? 'À poser' : 'Non construit'}</span>${helpBtn('frigo')}</span></span>
        <span class="muted">Un garde-manger : la famille y mange. Posé dans la maison, il remplace la boîte à nourriture. Il contient ${formatNumber(DATA.FRIGO.CAPACITE[0])} unités (jusqu'à ${formatNumber(DATA.FRIGO.CAPACITE[DATA.FRIGO.CAPACITE.length - 1])} en l'améliorant) et consomme un peu de courant par unité stockée (rien s'il est vide). Appareil électrique, avec son interrupteur.</span>
        ${enMain
    ? '<span class="hint">Il est dans l\'inventaire : pose-le dans la maison avec 🔨 Construire.</span>'
    : `<button type="button" class="btn primary" data-action="build-fridge"${canPay(cost) ? '' : ' disabled'}>Acheter le Réfrigérateur (${costLabel(cost)})</button>`}
      </div>`;
  }
  const d = f.appareil;
  const st = deviceStatus(state, d);
  const ok = fridgeIcon() === '❄️';
  return `
    <div class="card fridge ancre ${ok ? 'cold' : 'warm'}" id="dev-frigo">
      <span class="card-title"><span>${artIcon('frigo')}${fridgeIcon()} Réfrigérateur</span><span class="chips"><span class="chip">${st.label}</span>${helpBtn('frigo')}</span></span>
      <span class="muted">La famille y prend à manger.${ok ? '' : ' Sans courant : un plat à effet qui en sort ne dure pas plus.'}</span>
      ${fridgeFillHtml()}
      ${fridgeUpgradeHtml()}
      <span class="device-actions">${switchHtml(d)}</span>
    </div>`;
}

// Version 1.10 : remplissage du frigo (unités / capacité) et amélioration.
function fridgeFillHtml() {
  const n = fridgeUnits(state);
  const cap = fridgeCapacity(state);
  const pct = cap ? Math.round((n * 100) / cap) : 0;
  return `<span>Niveau ${state.frigo.niveau} · <span class="num">${n} / ${cap}</span> unités au frais</span>
      <span class="bar" role="progressbar" aria-label="Remplissage du frigo" aria-valuemin="0" aria-valuemax="${cap}" aria-valuenow="${n}"><span class="bar-fill${n >= cap ? ' warn' : ''}" style="width:${pct}%"></span></span>`;
}

function fridgeUpgradeHtml() {
  const cost = fridgeUpgradeCost(state);
  if (cost === null) return '<span class="muted">Niveau maximum.</span>';
  const next = DATA.FRIGO.CAPACITE[state.frigo.niveau];
  return `<button type="button" class="btn" data-action="upgrade-fridge"${canPay(cost) ? '' : ' disabled'}>Agrandir : ${next} unités (${costLabel(cost)})</button>`;
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({





  'harvest-tree': (target) => {
    const result = applyResult(executer('verger.cueillir', { arbre: String(target.dataset.id || '') }));
    // fiche 10 : cueillir arbre après arbre fait monter une seule notification par fruit
    if (result.ok && !result.aRamasser) notify(null, { cumul: { cle: `verger:${result.item}`, quantites: { [result.item]: result.qty }, texte: (t) => itemsText(t, 'gain') } });
  },

  'upgrade-fridge': () => {
    const result = applyResult(executer('frigo.agrandir', {}));
    if (result.ok) notify(`🧊 Réfrigérateur niveau ${result.niveau} : ${result.capacite} unités (−${formatCoins(result.cost)} 💰)`);
  },
  'build-fridge': () => {
    const result = applyResult(executer('frigo.acheter', {}));
    if (result.ok) notify(`🧊 Réfrigérateur acheté (−${formatCoins(result.cost)} 💰) : pose-le dans la maison avec 🔨 Construire.`);
  },
});
