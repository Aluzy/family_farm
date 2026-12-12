import { DATA } from '../engine/catalog.js';
import { estEquipement } from '../engine/equipement.js';
import { effetTexte } from './fiche-membre.js';
import { dishHappiness } from '../engine/bonheur.js';
import { countItem, countSac, isFridgeable, isPerishable, lotsAccessibles, lotsOf, penalite } from '../engine/inventory.js';
import { etatRangement } from '../engine/rangement.js';
import { fridgeCapacity, fridgeCount, fridgeCounts, fridgeCoversNight, fridgeLots, fridgeRoom, fridgeUnits } from '../engine/fridge.js';
import { badgeEtoiles, sousPileHtml } from './etoiles.js';
import { isUnlocked } from '../engine/campaign.js';
import { sorteAPlanter } from '../engine/plantation.js';
import { formatQty } from '../engine/format.js';
import { invTab, state } from './store.js';
import { eatButton } from './energie.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { fridgeIcon } from './serre-verger-frigo.js';
import { pxText } from './pixel-art.js';
import { tel } from './consent.js';
import { morph } from './render.js';
import { stageUsable } from './stage.js';
import { accord, costLabel, itemsText, plural } from './common.js';
import { notify } from './toasts.js';
import { registerActions } from './actions.js';
import { estEpingle } from './sac-usage.js';
import { closeModal, openModal } from './modal.js';

/* ---------- Inventaire ---------- */

export function nightsLabel(n) {
  return plural(n, 'nuit');
}

// « 4 jours » : la pousse d'une culture, un stade par cycle de 24 h d'horloge.
export function daysLabel(n) {
  return plural(n, 'jour');
}

// Quantité d'un item qui périt à la prochaine nuit (lots à qui il reste 1 nuit).
function expiringTonight(item) {
  if (!penalite('PEREMPTION')) return 0;   // (B-1 : rien ne périme)
  return lotsOf(state, item)
    .filter((l) => l.nightsLeft === 1)
    .reduce((t, l) => t + l.qty, 0);
}

const INVENTORY_TABS = [
  { id: 'frais', label: 'Frais', icon: '🥕', match: (k) => isPerishable(k), empty: 'Aucun aliment frais pour l\'instant.' },
  { id: 'frigo', label: 'Frigo', icon: '🧊', match: () => false, empty: '' },
  { id: 'graines', label: 'Graines', icon: '🌱', match: (k) => DATA.OBJETS[k].categorie === 'graine', empty: 'Aucune graine pour l\'instant.' },
  { id: 'produits', label: 'Produits', icon: '🥫', match: (k) => !isPerishable(k) && DATA.OBJETS[k].categorie !== 'graine', empty: 'Aucun produit pour l\'instant.' },
];

// Toujours sur une seule rangée. À partir de quatre onglets (`compact`), seul l'onglet
// ouvert affiche son nom ; les autres montrent leur icône (le nom reste dans `title` et
// pour les lecteurs d'écran).
export function subtabsHtml(tabs, current, action) {
  return `<div class="subtabs${tabs.length > 3 ? ' compact' : ''}" role="group" aria-label="Sections">${tabs
    .map(
      (t) =>
        `<button type="button" class="subtab-btn${t.id === current ? ' active' : ''}" data-action="${action}" data-tab="${t.id}" aria-pressed="${t.id === current}" title="${t.label}"${t.court ? ` aria-label="${t.label}"` : ''}><span class="subtab-icon" aria-hidden="true">${t.icon}</span><span class="subtab-label">${t.court || t.label}</span></button>`
    )
    .join('')}</div>`;
}

/* -- Inventaire en cases (comme un sac de jeu vidéo) : le dessin de chaque objet, sa
   quantité en bas à droite, rien d'autre. Un appui ouvre sa fiche (manger, ranger au frigo,
   sortir du frigo). Les prix ne s'affichent qu'au port. -- */

function inventoryTabs() {
  // Lot 9 : l'onglet Frigo n'apparaît qu'avec le chapitre 6.
  return INVENTORY_TABS.filter((t) => t.id !== 'frigo' || isUnlocked(state, 'frigo'));
}

function currentTab() {
  const tabs = inventoryTabs();
  return tabs.find((t) => t.id === invTab) || tabs[0];
}

// Les onglets, en icônes seules (le nom est dans l'infobulle et pour les lecteurs d'écran).
export function inventoryTabsHtml() {
  const cur = currentTab().id;
  return `<div class="inv-tabs" role="group" aria-label="Sections de l'inventaire">${inventoryTabs()
    .map((t) => `<button type="button" class="inv-tab${t.id === cur ? ' active' : ''}" data-action="inv-tab" data-tab="${t.id}" aria-pressed="${t.id === cur}" title="${t.label}" aria-label="${t.label}"><span aria-hidden="true">${t.icon}</span></button>`)
    .join('')}</div>`;
}

// Une case : le dessin, la quantité (police pixel, en bas à droite), et un point rouge si
// une partie périt à la prochaine nuit. `lieu` : 'sac' (l'inventaire) ou 'frigo'. `o` (facultatif) :
// { action (au lieu d'ouvrir sa fiche : inv-item), choisi (la case est entourée), lots (F24 : ceux de la case, pour
// le badge de sa meilleure note ; par défaut ceux du sac ou du frigo) }.
export function slotHtml(item, n, lieu, o = {}) {
  const lots = o.lots || (lieu === 'frigo' ? fridgeLots(state, item) : lieu === 'sac' ? lotsOf(state, item) : []);
  const it = DATA.OBJETS[item];
  const soon = lieu === 'sac' && isPerishable(item) ? expiringTonight(item) : 0;
  const label = `${it.nom} : ${formatQty(n)}${lieu === 'frigo' ? ' au frais' : ''}${soon ? `, dont ${formatQty(soon)} ${accord(soon, 'périt', 'périssent')} cette nuit` : ''}`;
  return `<button type="button" class="inv-slot${soon ? ' soon' : ''}${o.choisi ? ' choisi' : ''}" data-action="${o.action || 'inv-item'}" data-item="${item}" data-lieu="${lieu}" title="${it.nom}" aria-label="${label}"${o.action ? ` aria-pressed="${!!o.choisi}"` : ''}>` +
    `<span class="inv-slot-icon" aria-hidden="true">${it.icone}</span>` +
    `<span class="inv-slot-qty">${pxText(String(Math.round(n)), 'light')}</span>` +
    `${soon ? '<span class="inv-slot-soon" aria-hidden="true"></span>' : ''}${badgeEtoiles(item, lots)}</button>`;
}

// « Tout ranger » : un seul bouton pour mettre au frigo tous les aliments frais.
function fridgeAllButton(items) {
  if (!state.frigo.construit) return '';
  const n = items.filter(isFridgeable).reduce((t, k) => t + countSac(state, k), 0);
  if (n < 1) return '';
  const room = fridgeRoom(state);
  if (room < 1) return `<button type="button" class="btn inv-all" disabled>🧊 Frigo plein (${fridgeUnits(state)} / ${fridgeCapacity(state)})</button>`;
  return `<button type="button" class="btn primary inv-all" data-action="fridge-in-all">🧊 Tout ranger au frigo (${formatQty(Math.min(n, room))}${n > room ? ` sur ${formatQty(n)}` : ''})</button>`;
}

// `plus` (facultatif) : une case de plus au bout de la grille (la fenêtre du frigo : « + », frigo.js).
export function fridgeSlots(plus = '') {
  const f = state.frigo;
  if (!f.construit) {
    return `<p class="hint">🧊 Pas encore de Réfrigérateur : construis-le ${stageUsable() ? 'dans les Installations (🏗️, dans le menu)' : 'dans l\'onglet Ferme'} (${costLabel(DATA.FRIGO.PRIX_CONSTRUCTION)}). ${penalite('PEREMPTION') ? 'Les aliments qui y sont rangés ne vieillissent plus.' : 'La famille y prend à manger.'}</p>`;
  }
  const counts = fridgeCounts(state);
  const items = Object.keys(DATA.OBJETS).filter((k) => counts[k] > 0);
  const ok = fridgeIcon() === '❄️';
  return `
    ${!penalite('PEREMPTION') ? `<p class="inv-fridge"><span aria-hidden="true">${fridgeIcon()}</span> <span class="num">${fridgeUnits(state)} / ${fridgeCapacity(state)}</span></p>` : `<p class="inv-fridge${ok ? '' : ' warm'}" title="${ok ? 'Alimenté : la conservation est figée.' : 'Pas alimenté : chaque lot peut perdre une nuit.'}"><span aria-hidden="true">${fridgeIcon()}</span> <span class="num">${fridgeUnits(state)} / ${fridgeCapacity(state)}</span>${ok ? '' : ' · ⚠️ pas alimenté'}${!fridgeCoversNight(state) ? ' · ⚠️ la batterie ne couvrira pas la nuit' : ''}</p>`}
    ${items.length || plus ? `<div class="inv-slots">${items.map((k) => slotHtml(k, counts[k], 'frigo')).join('')}${plus}</div>` : ''}${items.length ? '' : '<p class="hint">Le frigo est vide.</p>'}`;
}

// `fenetre` : dans la fenêtre flottante de la carte, les onglets sont dans son en-tête.
export function renderInventaire(fenetre = false) {
  const tab = currentTab();
  const head = fenetre ? '' : `<h2>📦 Inventaire</h2>${inventoryTabsHtml()}`;
  if (tab.id === 'frigo') return `${head}${fridgeSlots()}`;
  // (le sac et le coffre, F21 : l'inventaire montre le sac, ses cases prises ; le coffre a sa fenêtre, un appui sur lui)
  const items = Object.keys(DATA.OBJETS).filter((k) => tab.match(k) && countSac(state, k) > 0);
  // (le coffre ne s'y montre pas : son contenu ne se voit qu'en le touchant sur la carte)
  const R = etatRangement(state);
  // (la poche à graines : ses cases à elle, RANGEMENT.POCHE)
  const poche = R.poche
    ? ` · <span title="La poche à graines : les graines n'y prennent pas de case du sac"><span aria-hidden="true">🌱</span> <span class="num">${R.poche.prises} / ${R.poche.cases}</span><span class="visually-hidden"> cases de la poche à graines</span></span>`
    : '';
  const cases = `<p class="inv-fridge"><span aria-hidden="true">🎒</span> <span class="num">${R.sac.prises} / ${R.sac.cases}</span> cases${poche}</p>`;
  return `${head}${cases}
    ${items.length ? `<div class="inv-slots">${items.map((k) => slotHtml(k, countSac(state, k), 'sac')).join('')}</div>` : `<p class="hint">${tab.empty}</p>`}
    ${tab.id === 'frais' ? fridgeAllButton(items) : ''}`;
}

/* -- Fiche d'un objet (fenêtre de dialogue, cadre bois) : ce qu'il est, et ce qu'on peut
   en faire selon l'onglet : manger, ranger au frigo (Frais) ; sortir du frigo (Frigo). -- */

let itemOpen = null; // { item, lieu }

function itemQty(o) {
  return o.lieu === 'frigo' ? fridgeCount(state, o.item) : countItem(state, o.item);
}

function itemBodyHtml(o) {
  const it = DATA.OBJETS[o.item];
  const n = itemQty(o);
  const nom = it.nom.toLowerCase();
  const lines = [];
  // (F24 : la sous-pile d'un objet noté, combien de chaque note : le sac et les coffres, ou le frigo)
  const sousPile = sousPileHtml(o.item, o.lieu === 'frigo' ? fridgeLots(state, o.item) : lotsAccessibles(state, o.item));
  if (it.energie) lines.push(`🍽️ ${it.energie} cal${it.mangeable ? '' : ' (ingrédient)'}`);
  if (dishHappiness(o.item)) lines.push(`😊 +${dishHappiness(o.item)} bonheur`);
  if (o.lieu === 'sac' && isPerishable(o.item) && penalite('PEREMPTION')) {
    const soon = expiringTonight(o.item);
    const lots = lotsOf(state, o.item).map((l) => `${formatQty(l.qty)} : encore ${nightsLabel(l.nightsLeft)}`).join(' · ');
    if (lots) lines.push(`⏳ ${lots}`);
    if (soon) lines.push(`⚠️ ${formatQty(soon)} ${accord(soon, 'périt', 'périssent')} cette nuit`);
  }
  if (o.lieu === 'frigo' && penalite('PEREMPTION')) lines.push('🧊 Au frais : il ne vieillit pas tant que le frigo est alimenté.');
  if (o.item === DATA.SILO.ITEM && state.silo.construit) lines.push(`🛖 Silo : ${formatQty(state.silo.ble)}`);
  const aPlanter = o.lieu === 'sac' && stageUsable() && sorteAPlanter(o.item);
  if (it.categorie === 'graine' && !sorteAPlanter(o.item)) lines.push('🌱 Se sème dans la Zone de culture.');
  const massif = aPlanter && DATA.ATELIER.BLOCS[aPlanter].massif;
  if (aPlanter) lines.push(massif ? `🌻 Se sème dehors, sur une case d'herbe libre : en fleurs dans ${DATA.MASSIFS.NUITS} nuits, à cueillir à la main ; elles refleurissent ensuite. Aussi dans un bac à fleurs.` : '🌳 Se plante dehors, sur une case d\'herbe libre, loin des autres arbres.');
  // fiche 11 : une pièce d'équipement
  if (estEquipement(o.item)) lines.push(`🧰 ${effetTexte(o.item)} Elle se porte : Famille, la fiche d'un membre, une case vide.`);
  let actions = '';
  if (o.lieu === 'frigo') {
    actions = `
      <button type="button" class="btn" data-action="fridge-out" data-item="${o.item}" data-qty="1">Sortir 1</button>
      <button type="button" class="btn" data-action="fridge-out" data-item="${o.item}" data-qty="all">Tout sortir</button>`;
  } else {
    if (aPlanter) actions += `<button type="button" class="btn primary" data-action="arbre-planter" data-item="${o.item}">🌱 ${massif ? 'Semer dans l\'herbe' : 'Planter'}</button>`;
    // (l'engrais : le prendre en main, puis le glisser sur les cultures arrosées de la carte, js/ui/compost.js)
    if (DATA.COMPOST && o.item === DATA.COMPOST.ENGRAIS && stageUsable()) actions += `<button type="button" class="btn primary" data-action="engrais-toggle">${it.icone} Prendre en main</button>`;
    if (it.mangeable) actions += eatButton(o.item, 'Manger');
    if (state.frigo.construit && isFridgeable(o.item)) {
      const off = fridgeRoom(state) < 1 ? ' disabled title="Le frigo est plein"' : '';
      actions += `
      <button type="button" class="btn" data-action="fridge-in" data-item="${o.item}" data-qty="1" aria-label="Ranger 1 ${nom} au frigo"${off}>🧊 Ranger 1</button>
      <button type="button" class="btn" data-action="fridge-in" data-item="${o.item}" data-qty="all" aria-label="Ranger tout ${nom} au frigo"${off}>🧊 Tout ranger</button>`;
    }
  }
  return `
    <div class="item-head">
      <span class="item-icon" aria-hidden="true">${it.icone}</span>
      <span class="item-title"><strong id="item-title">${it.nom}</strong><span class="num">${o.lieu === 'frigo' ? 'Au frigo' : 'Quantité'} : ${formatQty(n)}</span></span>
    </div>
    ${sousPile}
    ${lines.length ? `<ul class="item-lines">${lines.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}
    ${actions ? `<div class="row item-actions">${actions}</div>` : ''}${epingleHtml(o)}`;
}

// (le sac : épingler l'objet à la roue du sac, js/ui/sac.js)
function epingleHtml(o) {
  if (o.lieu !== 'sac' || countSac(state, o.item) <= 0) return '';
  const ep = estEpingle(o.item);
  // (poser au sol : de quoi faire de la place dans un sac plein ; le tas se reprend en y revenant, js/ui/sac.js)
  const n = countSac(state, o.item);
  const poser = `<button type="button" class="btn" data-action="sac-au-sol" data-item="${o.item}" data-qty="1">🎒 Poser 1 au sol</button>${n > 1 ? `<button type="button" class="btn" data-action="sac-au-sol" data-item="${o.item}" data-qty="all">🎒 Tout poser au sol</button>` : ''}`;
  return `<div class="row item-actions"><button type="button" class="btn" data-action="sac-epingler" data-item="${o.item}" aria-pressed="${ep}">📌 ${ep ? 'Désépingler de la roue du sac' : 'Épingler à la roue du sac'}</button></div>
    <div class="row item-actions">${poser}</div>`;
}

function openItemModal(item, lieu) {
  if (!DATA.OBJETS[item]) return;
  itemOpen = { item, lieu: lieu === 'frigo' ? 'frigo' : 'sac' };
  tel('modal', 'item');
  openModal(`
    <div class="item-body"></div>
    <div class="row"><button type="button" class="btn" data-action="close-modal">Fermer</button></div>`, { labelledBy: 'item-title', className: 'modal bois item-modal' });
  renderItemModal();
}

// Appelé à chaque rendu : la fiche suit le jeu ; elle se ferme quand l'objet n'est plus là.
export function renderItemModal() {
  const body = document.querySelector('#modal-root .item-modal .item-body');
  if (!body || !itemOpen) return;
  if (itemQty(itemOpen) <= 0) {
    itemOpen = null;
    closeModal();
    return;
  }
  morph(body, itemBodyHtml(itemOpen));
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({
  'inv-item': (target) => {
    openItemModal(target.dataset.item, target.dataset.lieu);
  },
  'fridge-in-all': () => {
    const result = applyResult(executer('frigo.toutRanger', {}));
    if (result.ok) notify(`🧊 Rangé au frigo : ${itemsText(result.items)}${result.reste ? ` · frigo plein, ${formatQty(result.reste)} restent dehors` : ''}`);
  },
});
