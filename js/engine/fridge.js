import { DATA } from './catalog.js';
import { EPS } from './base.js';
import { buildWith, fail, makeDevice, nextLevelCost, perSecond, perTick, upgradeWith } from './devices.js';
import { drawEnergy, drawNightEnergy } from './energy.js';
import {
  addItem, countItem, countSac, isFridgeable, isPerishable, keepLots, lotList, placeDansLeSac, pullLots, pushLots, rentrerLots, sacLimite, takeItem, tirerLots,
} from './inventory.js';
import { newFridgeNightStats, newNightStats } from './family.js';
import { rangerBoite } from './repas.js';

/* ---------- Lot 8 : réfrigérateur ---------- */

// state.frigo = { construit, appareil, items, alimente }.
// items : { item: [ { qty, origin } ] }, mêmes lots que l'inventaire (un garde-manger : la
// famille y mange ; rien ne périme). alimente : le frigo a reçu son énergie au dernier tick
// (❄️ ou ⚠️ à l'écran ; alimenté, un plat à effet qui en sort dure plus : FRIGO.FRAICHEUR).

export function fridgeLots(state, item) {
  return lotList(state.frigo && state.frigo.items, item);
}

export function fridgeCount(state, item) {
  return fridgeLots(state, item).reduce((t, lot) => t + lot.qty, 0);
}

// Quantités stockées au frigo : { item: quantité }.
export function fridgeCounts(state) {
  const out = {};
  if (!state.frigo || !state.frigo.items) return out;
  for (const item of Object.keys(state.frigo.items)) {
    const n = fridgeCount(state, item);
    if (n > 0) out[item] = n;
  }
  return out;
}

export function fridgeUnits(state) {
  return Object.values(fridgeCounts(state)).reduce((t, n) => t + n, 0);
}

/* ---------- version 1.10 (v2, lot 6) : capacité par niveau ---------- */

export function fridgeLevel(state) {
  return state.frigo && state.frigo.construit ? Math.max(1, Number(state.frigo.niveau) || 1) : 0;
}

// Unités que le frigo peut contenir (0 s'il n'est pas construit).
export function fridgeCapacity(state) {
  const n = fridgeLevel(state);
  return n ? DATA.FRIGO.CAPACITE[Math.min(n, DATA.FRIGO.CAPACITE.length) - 1] : 0;
}

export function fridgeRoom(state) {
  return Math.max(0, fridgeCapacity(state) - fridgeUnits(state));
}

export function fridgeUpgradeCost(state) {
  const n = fridgeLevel(state);
  return n ? nextLevelCost(DATA.FRIGO.PRIX_NIVEAUX, n, DATA.FRIGO.CAPACITE.length) : null;
}

export function upgradeFridge(state) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  return upgradeWith(state, fridgeUpgradeCost(state), 'Amélioration : Réfrigérateur', () => {
    state.frigo.niveau = fridgeLevel(state) + 1;
    return { niveau: state.frigo.niveau, capacite: fridgeCapacity(state) };
  });
}

// Consommation du frigo en marche (mWh/s) : base + une part par unité stockée.
export function fridgeRate(state) {
  const F = DATA.FRIGO;
  const base = F.BASE_WH_S * 1000 + F.PAR_UNITE_MWH_S * fridgeUnits(state);
  return Math.floor(base);
}

// Énergie que les batteries en service peuvent fournir (mWh).
export function availableEnergy(state) {
  const direct = state.flux && state.flux.direct > 0 ? state.flux.direct : 0; // version 1.12
  return direct + state.batteries.reduce((t, b) => (b.allume ? t + b.chargeMwh : t), 0);
}

// Besoin du bloc nocturne (mWh) et batterie suffisante pour la nuit ?
export function fridgeNightNeed(state) {
  return fridgeRate(state) * DATA.FRIGO.BLOC_NUIT_S;
}

// Consommateur du parc, à chaque tick. Le frigo tourne si l'énergie de ce tick
// est disponible en entier ; sinon il s'arrête (les batteries sont vides).
export function runFridge(state, dtMs) {
  const f = state.frigo;
  if (!f || !f.construit) return;
  const d = f.appareil;
  d.conso = 0;
  f.alimente = false;
  if (!d.allume) return;
  const need = perTick(fridgeRate(state), dtMs);
  if (availableEnergy(state) < need) return;
  const got = drawEnergy(state, need);
  d.conso = perSecond(got, dtMs);
  f.alimente = true;
}

// Le frigo est-il construit et alimenté (au dernier tick) ? Ce qui en sort est frais : un plat à effet y gagne
// de la durée (FRIGO.FRAICHEUR, effets-plats.js). Sans courant, rien.
export function frigoAlimente(state) {
  const f = state && state.frigo;
  return !!(f && f.construit && f.alimente);
}

// Déplace `qty` unités d'un aliment frais de l'inventaire vers le frigo.
export function moveToFridge(state, item, qty) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  if (!isPerishable(item)) return fail(`${DATA.OBJETS[item].nom} n'est pas un aliment frais : il ne va pas au frigo.`);
  if (!isFridgeable(item)) return fail(`${DATA.OBJETS[item].nom} ne se range pas au frigo : sa place est au Silo.`);
  const asked = Math.min(Math.floor(Number(qty)) || 0, Math.floor(countItem(state, item) + EPS));
  if (asked <= 0) return fail('Rien à ranger.');
  // version 1.10 : seulement ce qui tient
  const n = Math.min(asked, fridgeRoom(state));
  if (n <= 0) return fail(`Le frigo est plein (${fridgeCapacity(state)} unités).`);
  const pulled = tirerLots(state, item, n);
  const lots = fridgeLots(state, item);
  pushLots(lots, pulled);
  state.frigo.items[item] = lots;
  return { ok: true, moved: n, reste: asked - n };
}

// « Tout ranger » : range au frigo les aliments frais de l'inventaire qui peuvent y
// aller (voir isFridgeable), tant qu'il y a de la place, dans l'ordre du sac
// (version 1.10). `garder` : { item: quantité } à laisser dans l'inventaire.
// Renvoie { ok, moved, items, reste } où items = { item: quantité rangée } et reste =
// les unités qui n'ont pas trouvé de place.
export function moveAllToFridge(state, garder = {}) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  const lots = [];
  let total = 0;
  for (const item of Object.keys(state.inventaire)) {
    if (!isFridgeable(item)) continue;
    const libre = Math.floor(countSac(state, item) - (garder[item] || 0) + EPS);
    if (libre <= 0) continue;
    total += libre;
    lots.push({ item, n: libre });
  }
  if (total <= 0) return fail('Aucun aliment frais à ranger.');
  if (fridgeRoom(state) <= 0) return fail(`Le frigo est plein (${fridgeCapacity(state)} unités).`);
  const items = {};
  let moved = 0;
  for (const l of lots) {
    if (fridgeRoom(state) <= 0) break;
    const r = moveToFridge(state, l.item, l.n);
    if (r.ok) {
      items[l.item] = (items[l.item] || 0) + r.moved;
      moved += r.moved;
    }
  }
  return { ok: true, moved, items, reste: total - moved };
}

// Sort `qty` unités du frigo vers l'inventaire. Leur compteur reprend.
export function moveFromFridge(state, item, qty) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  const voulu = Math.min(Math.floor(Number(qty)) || 0, fridgeCount(state, item));
  if (voulu <= 0) return fail('Rien à sortir.');
  // (seulement ce qui tient dans le sac : js/engine/rangement.js)
  const n = sacLimite(state) ? Math.min(voulu, placeDansLeSac(state, item)) : voulu;
  if (n <= 0) return fail('Ton sac est plein.');
  const lots = fridgeLots(state, item);
  const pulled = pullLots(lots, n);
  keepLots(state.frigo.items, item, lots);
  rentrerLots(state, item, pulled);
  return { ok: true, moved: n };
}

// Retire jusqu'à `qty` unités d'un aliment du frigo (le lot le plus ancien
// d'abord) pour un repas. Renvoie le nombre retiré.
export function takeFromFridge(state, item, qty, out = null) {
  const lots = fridgeLots(state, item);
  const pulled = pullLots(lots, qty);
  if (out) out.push(...pulled.map((p) => ({ qty: p.qty, origin: p.origin, etoiles: p.etoiles > 1 ? p.etoiles : 1 })));
  const taken = pulled.reduce((t, p) => t + p.qty, 0);
  keepLots(state.frigo.items, item, lots);
  return taken;
}

/* -- le stock : l'inventaire et le frigo ensemble -- */

// Quantité d'un objet dans l'inventaire et au frigo.
export function stockCount(state, item) {
  return countItem(state, item) + fridgeCount(state, item);
}

// Prend `qty` unités : dans l'inventaire (il périt), puis au frigo. Renvoie ce qui a été pris (`out` : les morceaux
// { qty, origin, etoiles }, F24 : la vente paie la note).
export function takeStock(state, item, qty, out = null) {
  const a = takeItem(state, item, qty, out);
  return a + (qty - a > 0 ? takeFromFridge(state, item, qty - a, out) : 0);
}

function nightFridgeStats(state) {
  if (!state.nuit) state.nuit = newNightStats();
  if (!state.nuit.frigo) state.nuit.frigo = newFridgeNightStats();
  return state.nuit.frigo;
}

// Étape nocturne « nightPower » : prélève d'un coup BLOC_NUIT_S secondes de
// consommation. Si les batteries ne suffisent pas (ou si le frigo est éteint),
// la nuit est notée comme une panne (le rapport du matin ; rien ne se perd).
export function nightPower(state) {
  const f = state.frigo;
  if (!f || !f.construit) return;
  const stats = nightFridgeStats(state);
  const d = f.appareil;
  if (!d.allume) {
    stats.panne = true;
    return;
  }
  const need = fridgeNightNeed(state);
  const avail = availableEnergy(state);
  const wanted = Math.min(need, avail);
  drawNightEnergy(state, wanted);
  stats.mwh = wanted;
  if (avail < need) stats.panne = true;
}

// L'achat du Réfrigérateur : payé, il arrive dans l'inventaire (l'objet FRIGO_OBJET) ; posé dans
// la maison comme un meuble (blocs.js), il est construit (openFridge). Un seul : refusé s'il est
// déjà posé ou dans l'inventaire.
export const FRIGO_OBJET = 'refrigerateur';
export function buildFridge(state) {
  const deja = state.frigo.construit ? 'Le Réfrigérateur est déjà posé.' : 'Le Réfrigérateur t\'attend dans l\'inventaire : pose-le dans la maison (🔨 Construire).';
  return buildWith(state, 'frigo', { built: state.frigo.construit || countItem(state, FRIGO_OBJET) > 0, deja, cost: DATA.FRIGO.PRIX_CONSTRUCTION, libelle: 'Achat : Réfrigérateur' }, () => {
    addItem(state, FRIGO_OBJET, 1);
    return { objet: FRIGO_OBJET };
  });
}

// Pose le frigo dans l'état (sans payer).
export function openFridge(state) {
  const f = state.frigo;
  f.construit = true;
  if (!f.niveau) f.niveau = 1;
  if (!f.appareil) f.appareil = makeDevice('frigo', 'frigo', DATA.FRIGO.PRIX_CONSTRUCTION);
  f.alimente = true;
  rangerBoite(state); // la famille mange au frigo : la boîte à nourriture revient dans l'inventaire
}

// Le Réfrigérateur repris (son bloc) : ce qu'il gardait revient dans l'inventaire, et la famille
// n'y mange plus. Son niveau et son appareil restent pour quand il sera reposé.
export function closeFridge(state) {
  const f = state.frigo;
  if (!f || !f.construit) return;
  for (const [item, n] of Object.entries(fridgeCounts(state))) moveFromFridge(state, item, n);
  f.construit = false;
  f.alimente = false;
}
