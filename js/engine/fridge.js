import { DATA } from './catalog.js';
import { EPS } from './base.js';
import { buildWith, fail, isBroken, makeDevice, nextLevelCost, perSecond, perTick, upgradeWith } from './devices.js';
import { drawEnergy, drawNightEnergy } from './energy.js';
import {
  addItem, ageLots, countItem, countSac, penalite, isFridgeable, isPerishable, keepLots, lotList, lotRank, lotsOf, placeDansLeSac, pullLots, pushLots, rentrerLots, sacLimite, takeItem, tirerLots,
} from './inventory.js';
import { newFridgeNightStats, newNightStats } from './family.js';
import { rangerBoite } from './repas.js';

/* ---------- Lot 8 : réfrigérateur ---------- */

// state.frigo = { construit, appareil, items, alimenteMs, eveilMs, panneNuit, alimente }.
// items : { item: [ { qty, nightsLeft, origin } ] }, mêmes lots que l'inventaire
// mais au frais : leur nightsLeft est figé tant que le frigo est alimenté.
// alimenteMs et eveilMs : ms alimentées et ms d'éveil depuis le réveil ;
// panneNuit : le bloc nocturne n'a pas pu être payé ; alimente : le frigo a
// reçu son énergie au dernier tick (❄️ ou ⚠️ à l'écran).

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
  return direct + state.batteries.reduce((t, b) => (b.allume && !isBroken(b) ? t + b.chargeMwh : t), 0);
}

// Besoin du bloc nocturne (mWh) et batterie suffisante pour la nuit ?
export function fridgeNightNeed(state) {
  return fridgeRate(state) * DATA.FRIGO.BLOC_NUIT_S;
}

export function fridgeCoversNight(state) {
  return availableEnergy(state) >= fridgeNightNeed(state);
}

// Consommateur du parc, à chaque tick. Le frigo tourne si l'énergie de ce tick
// est disponible en entier ; sinon il s'arrête (les batteries sont vides).
export function runFridge(state, dtMs) {
  const f = state.frigo;
  if (!f || !f.construit) return;
  const d = f.appareil;
  d.conso = 0;
  f.eveilMs += dtMs;
  f.alimente = false;
  if (!d.allume || isBroken(d)) return;
  const need = perTick(fridgeRate(state), dtMs);
  if (availableEnergy(state) < need) return;
  const got = drawEnergy(state, need);
  d.conso = perSecond(got, dtMs);
  f.alimente = true;
  f.alimenteMs += dtMs;
}

// Le frigo est-il construit et alimenté (au dernier tick) ? Ce qui en sort est frais : un plat à effet y gagne
// de la durée (FRIGO.FRAICHEUR, effets-plats.js). Sans courant, rien.
export function frigoAlimente(state) {
  const f = state && state.frigo;
  return !!(f && f.construit && f.alimente);
}

// Déplace `qty` unités d'un aliment périssable de l'inventaire vers le frigo.
// Les lots gardent leur compteur de conservation, qui se fige au frais.
export function moveToFridge(state, item, qty) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  if (!isPerishable(item)) return fail(`${DATA.OBJETS[item].nom} ne périme pas : inutile de le ranger au frais.`);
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
// aller (voir isFridgeable), tant qu'il y a de la place : d'abord ce qui périme le plus
// tôt (version 1.10). `garder` : { item: quantité } à laisser dans l'inventaire.
// Renvoie { ok, moved, items, reste } où items = { item: quantité rangée } et reste =
// les unités qui n'ont pas trouvé de place.
export function moveAllToFridge(state, garder = {}) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  const lots = [];
  let total = 0;
  for (const item of Object.keys(state.inventaire)) {
    if (!isFridgeable(item)) continue;
    let libre = Math.floor(countSac(state, item) - (garder[item] || 0) + EPS);
    if (libre <= 0) continue;
    total += libre;
    // les lots les plus anciens partent les premiers (comme moveToFridge)
    for (const lot of lotsOf(state, item)) {
      if (libre <= 0) break;
      const n = Math.min(Math.floor(lot.qty + EPS), libre);
      if (n > 0) lots.push({ item, n, rang: lotRank(lot) });
      libre -= n;
    }
  }
  if (total <= 0) return fail('Aucun aliment frais à ranger.');
  if (fridgeRoom(state) <= 0) return fail(`Le frigo est plein (${fridgeCapacity(state)} unités).`);
  lots.sort((a, b) => a.rang - b.rang);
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

// Les unités de `item` de l'inventaire qui périssent à la prochaine nuit (les lots à qui il
// reste une nuit).
export function expiringTonight(state, item) {
  if (!penalite('PEREMPTION')) return 0;   // (B-1 : rien ne périme)
  return lotsOf(state, item).filter((l) => l.nightsLeft === 1).reduce((t, l) => t + l.qty, 0);
}

// Ce qui, dans l'inventaire, périt à la prochaine nuit et peut aller au frigo : { item: quantité }.
export function expiringToFridge(state) {
  const out = {};
  for (const item of Object.keys(state.inventaire || {})) {
    if (!isFridgeable(item)) continue;
    const n = Math.floor(expiringTonight(state, item) + EPS);
    if (n > 0) out[item] = n;
  }
  return out;
}

// « Les mettre au frais » : range au frigo ce qui périrait cette nuit (expiringToFridge), tant
// qu'il y a de la place (les lots les plus anciens partent les premiers : ce sont eux). Renvoie
// { ok, moved, items, reste } comme moveAllToFridge.
export function moveExpiringToFridge(state) {
  if (!state.frigo.construit) return fail('Construis d\'abord le Réfrigérateur.');
  const urgent = expiringToFridge(state);
  const total = Object.values(urgent).reduce((t, n) => t + n, 0);
  if (total <= 0) return fail('Rien ne périt cette nuit.');
  if (fridgeRoom(state) <= 0) return fail(`Le frigo est plein (${fridgeCapacity(state)} unités).`);
  const items = {};
  let moved = 0;
  for (const [item, n] of Object.entries(urgent)) {
    if (fridgeRoom(state) <= 0) break;
    const r = moveToFridge(state, item, n);
    if (r.ok) { items[item] = r.moved; moved += r.moved; }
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
// consommation. Si les batteries ne suffisent pas (ou si le frigo est éteint ou
// en panne), la nuit compte comme une panne de froid.
export function nightPower(state) {
  const f = state.frigo;
  if (!f || !f.construit) return;
  const stats = nightFridgeStats(state);
  const d = f.appareil;
  if (!d.allume || isBroken(d)) {
    f.panneNuit = true;
    stats.panne = true;
    return;
  }
  const need = fridgeNightNeed(state);
  const avail = availableEnergy(state);
  const wanted = Math.min(need, avail);
  drawNightEnergy(state, wanted);
  stats.mwh = wanted;
  if (avail < need) {
    f.panneNuit = true;
    stats.panne = true;
  }
}

// Étape nocturne « fridgeNight » : si le frigo a été alimenté moins de
// SEUIL_ALIMENTE du temps d'éveil, ou en cas de panne nocturne, chaque lot du
// frigo perd PERTE_NUITS nuit de conservation (ceux qui arrivent à 0 sont
// perdus). Les compteurs de la journée repartent à zéro.
export function fridgeNight(state) {
  const f = state.frigo;
  if (!f || !f.construit) return;
  const F = DATA.FRIGO;
  const stats = nightFridgeStats(state);
  // Sans temps d'éveil observé (test, Dormir immédiat), rien n'a manqué de froid.
  const warm = f.panneNuit || (f.eveilMs > 0 && f.alimenteMs * 100 < f.eveilMs * F.SEUIL_ALIMENTE);
  if (warm && penalite('PEREMPTION')) {
    stats.vieillis = true;
    if (!state.nuit.perdus) state.nuit.perdus = {};
    ageLots(f.items, F.PERTE_NUITS, state.nuit.perdus);
  }
  f.alimenteMs = 0;
  f.eveilMs = 0;
  f.panneNuit = false;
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
