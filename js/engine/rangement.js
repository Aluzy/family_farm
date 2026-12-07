/* ---------- le sac et le coffre (docs/jeu.md § 7 ; les réglages : data/equipement.json RANGEMENT) ----------

   Le sac est l'inventaire du joueur (state.inventaire) ; le coffre est dans la maison (state.coffre.items). Une case
   tient RANGEMENT.PILE unités d'un même objet ; le niveau du sac et celui du coffre (state.rangement = { sac, coffre })
   règlent leurs cases (RANGEMENT.SAC, RANGEMENT.COFFRE) et se fabriquent à l'Atelier (ATELIER.RECETTES sac_2…,
   coffre_2… : « rangement », « niveau »). Le cœur (compter, prendre, ajouter, le surplus au sol) est dans
   js/engine/inventory.js ; ici, ce que fait le joueur :
     - deposerAuCoffre, reprendreDuCoffre, toutDeposer : entre le sac et le coffre ;
     - envoyerDuCoffre : un aliment du coffre au réfrigérateur ou à la boîte à nourriture ;
     - ramasserAuSol : reprendre un tas tombé au sol (ce qui tient dans le sac) ; placerTas : la carte lui donne sa case ;
     - rangementRefus, agrandirRangement : le niveau suivant (l'Atelier) ;
     - rangerSurplus : une partie d'avant (un inventaire sans limite) range au coffre ce qui ne tient pas dans le sac.
   ========================================================================== */

import { DATA } from './catalog.js';
import { fail } from './devices.js';
import {
  casesDuCoffre,
  casesDuSac,
  casesPrises,
  coffreDe,
  countCoffre,
  countSac,
  isFridgeable,
  lotList,
  keepLots,
  niveauRangement,
  pile,
  placeAuCoffre,
  placeDansLeSac,
  pullLots,
  pushLots,
  sacContenu,
  shelfLife,
} from './inventory.js';
import { fridgeCapacity, fridgeLots, fridgeRoom } from './fridge.js';
import { boiteCount, boiteItems, placeBoite, rangementCommun } from './repas.js';

const nom = (item) => (DATA.OBJETS[item] ? DATA.OBJETS[item].nom.toLowerCase() : item);
const entier = (q) => Math.max(0, Math.floor(Number(q)) || 0);

/**
 * Les niveaux du sac et du coffre (créés s'ils manquent).
 * @param {object} state
 */
function niveaux(state) {
  if (!state.rangement || typeof state.rangement !== 'object' || Array.isArray(state.rangement))
    state.rangement = { sac: 1, coffre: 1 };
  return state.rangement;
}

/**
 * Ce que contient le coffre : { item: quantité }.
 * @param {object} state
 */
export function coffreContenu(state) {
  const out = {};
  for (const item of Object.keys(coffreDe(state).items)) {
    const n = countCoffre(state, item);
    if (n > 0) out[item] = n;
  }
  return out;
}

/**
 * Le sac, le coffre et le sol, pour l'interface : { sac: { niveau, cases, prises, contenu }, coffre: { … }, auSol }.
 * @param {object} state
 */
export function etatRangement(state) {
  return {
    pile: pile(),
    sac: {
      niveau: niveauRangement(state, 'sac'),
      cases: casesDuSac(state),
      prises: casesPrises(state.inventaire),
      contenu: sacContenu(state),
    },
    coffre: {
      niveau: niveauRangement(state, 'coffre'),
      cases: casesDuCoffre(state),
      prises: casesPrises(coffreDe(state).items),
      contenu: coffreContenu(state),
    },
    auSol: Array.isArray(state.auSol)
      ? state.auSol.map((t) => ({ id: t.id, case: t.case, coffre: !!t.coffre, items: { ...t.items } }))
      : [],
  };
}

/**
 * Pose `qty` unités de `item` du sac au coffre (autant qu'il y tient). → { ok, n, reste } ou le refus.
 * @param {object} state
 * @param {string} item
 * @param {number} qty
 */
export function deposerAuCoffre(state, item, qty) {
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  const voulu = Math.min(entier(qty), countSac(state, item));
  if (voulu <= 0) return fail(`Pas de ${nom(item)} dans ton sac.`);
  const n = Math.min(voulu, placeAuCoffre(state, item));
  if (n <= 0) return fail(`Le coffre est plein (${casesDuCoffre(state)} cases).`);
  const lots = lotList(state.inventaire, item);
  const pris = pullLots(lots, n);
  keepLots(state.inventaire, item, lots);
  const C = coffreDe(state).items,
    dans = lotList(C, item);
  pushLots(dans, pris);
  C[item] = dans;
  return { ok: true, n, reste: voulu - n };
}

/**
 * Reprend `qty` unités de `item` du coffre dans le sac (autant qu'il y tient). → { ok, n, reste } ou le refus.
 * @param {object} state
 * @param {string} item
 * @param {number} qty
 */
export function reprendreDuCoffre(state, item, qty) {
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  const voulu = Math.min(entier(qty), countCoffre(state, item));
  if (voulu <= 0) return fail(`Pas de ${nom(item)} dans le coffre.`);
  const n = Math.min(voulu, placeDansLeSac(state, item));
  if (n <= 0) return fail(`Ton sac est plein (${casesDuSac(state)} cases).`);
  const C = coffreDe(state).items,
    lots = lotList(C, item);
  const pris = pullLots(lots, n);
  keepLots(C, item, lots);
  const dans = lotList(state.inventaire, item);
  pushLots(dans, pris);
  state.inventaire[item] = dans;
  return { ok: true, n, reste: voulu - n };
}

/**
 * « Tout déposer » : le sac au coffre, autant qu'il y tient. → { ok, items ({ item: n }), reste } ou le refus.
 * @param {object} state
 */
export function toutDeposer(state) {
  const items = {};
  let reste = 0;
  for (const [item, q] of Object.entries(sacContenu(state))) {
    const r = deposerAuCoffre(state, item, q);
    if (r.ok) items[item] = r.n;
    reste += r.ok ? r.reste : q;
  }
  if (!Object.keys(items).length)
    return fail(
      Object.keys(sacContenu(state)).length
        ? `Le coffre est plein (${casesDuCoffre(state)} cases).`
        : 'Ton sac est vide.',
    );
  return { ok: true, items, reste };
}

/**
 * Où un aliment du coffre peut aller : null, ou la raison du refus.
 * @param {object} state
 * @param {string} item
 * @param {string} vers  'frigo' ou 'boite'
 */
function refusEnvoi(state, item, vers) {
  const def = DATA.OBJETS[item];
  if (!def) return 'Objet inconnu.';
  if (vers === 'frigo') {
    if (!(state.frigo && state.frigo.construit)) return "Construis d'abord le Réfrigérateur.";
    if (!isFridgeable(item)) return `${def.nom} ne se range pas au frigo.`;
    return null;
  }
  if (vers === 'boite') {
    if (!def.mangeable) return 'Seuls les aliments vont dans la boîte.';
    if (state.frigo && state.frigo.construit && rangementCommun(state) !== 'boite')
      return 'La famille mange au réfrigérateur.';
    return null;
  }
  return 'Le coffre envoie au réfrigérateur ou à la boîte à nourriture.';
}

/**
 * Envoie `qty` unités d'un aliment du coffre au réfrigérateur (`vers` 'frigo') ou à la boîte à nourriture ('boite'),
 * autant qu'il y tient. → { ok, n, reste } ou le refus.
 * @param {object} state
 * @param {string} item
 * @param {number} qty
 * @param {string} vers
 */
export function envoyerDuCoffre(state, item, qty, vers) {
  const refus = refusEnvoi(state, item, vers);
  if (refus) return fail(refus);
  const voulu = Math.min(entier(qty), countCoffre(state, item));
  if (voulu <= 0) return fail(`Pas de ${nom(item)} dans le coffre.`);
  const place = vers === 'frigo' ? fridgeRoom(state) : placeBoite(state, item);
  const n = Math.min(voulu, place);
  if (n <= 0)
    return fail(
      vers === 'frigo'
        ? `Le frigo est plein (${fridgeCapacity(state)} unités).`
        : boiteCount(state, item)
          ? `La boîte n'a plus de place pour ${nom(item)}.`
          : "La boîte n'a plus de place.",
    );
  const C = coffreDe(state).items,
    lots = lotList(C, item);
  const pris = pullLots(lots, n);
  keepLots(C, item, lots);
  if (vers === 'frigo') {
    const dans = fridgeLots(state, item);
    pushLots(dans, pris);
    state.frigo.items[item] = dans;
  } else {
    const B = boiteItems(state),
      dans = lotList(B, item);
    pushLots(dans, pris);
    B[item] = dans;
  }
  return { ok: true, n, reste: voulu - n };
}

/**
 * Le tas au sol `id` reçoit sa case (la carte la lui donne : celle du personnage quand il est tombé).
 * @param {object} state
 * @param {number} id
 * @param {number} c
 */
export function placerTas(state, id, c) {
  const t = Array.isArray(state.auSol) ? state.auSol.find((x) => x && x.id === id) : null;
  if (t && t.case === null && Number.isInteger(c)) t.case = c;
}

/**
 * Reprend le tas au sol `id` : ce qui tient dans le sac (le reste demeure au sol). → { ok, items, reste } ou le refus.
 * @param {object} state
 * @param {number} id
 */
export function ramasserAuSol(state, id) {
  const L = Array.isArray(state.auSol) ? state.auSol : [];
  const t = L.find((x) => x && x.id === Number(id));
  if (!t) return fail("Il n'y a plus rien ici.");
  const items = {};
  let reste = 0;
  for (const [item, q] of Object.entries(t.items || {})) {
    if (!DATA.OBJETS[item] || !(q > 0)) {
      delete t.items[item];
      continue;
    }
    const n = Math.min(q, placeDansLeSac(state, item));
    if (n > 0) {
      const dans = lotList(state.inventaire, item);
      pushLots(dans, [{ qty: n, nightsLeft: shelfLife(item), origin: DATA.ORIGINE.PRODUIT }]);
      state.inventaire[item] = dans;
      items[item] = n;
    }
    if (q - n > 0) t.items[item] = q - n;
    else delete t.items[item];
    reste += q - n;
  }
  if (!Object.keys(t.items).length) state.auSol = L.filter((x) => x !== t);
  if (!Object.keys(items).length) return fail(`Ton sac est plein (${casesDuSac(state)} cases).`);
  return { ok: true, items, reste };
}

/**
 * Peut-on fabriquer le niveau `niveau` du sac ou du coffre (`sorte`) ? null, ou la raison.
 * @param {object} state
 * @param {string} sorte  'sac' ou 'coffre'
 * @param {number} niveau
 */
export function rangementRefus(state, sorte, niveau) {
  const n = niveauRangement(state, sorte),
    quoi = sorte === 'sac' ? 'Ton sac' : 'Le coffre';
  if (n >= niveau) return `${quoi} est déjà au niveau ${n}.`;
  if (niveau !== n + 1) return `${quoi} doit d'abord passer au niveau ${n + 1}.`;
  return null;
}

/**
 * Le sac ou le coffre passe au niveau `niveau` (fabriqué à l'Atelier : js/engine/atelier.js).
 * @param {object} state
 * @param {string} sorte
 * @param {number} niveau
 */
export function agrandirRangement(state, sorte, niveau) {
  const r = rangementRefus(state, sorte, niveau);
  if (r) return fail(r);
  niveaux(state)[sorte] = niveau;
  return { ok: true, niveau };
}

/**
 * Une partie d'avant le sac (un inventaire sans limite) : ce qui ne tient pas dans le sac va au coffre, rien ne se
 * perd (le coffre peut déborder : on n'y dépose plus tant qu'il déborde). Le sac garde d'abord les graines, puis les
 * aliments, puis le reste, les plus nombreux d'abord. → { item: quantité rangée au coffre }.
 * @param {object} state
 */
export function rangerSurplus(state) {
  const out = {};
  const cases = casesDuSac(state);
  if (!(cases < Infinity) || casesPrises(state.inventaire) <= cases) return out;
  const rang = (item) => {
    const d = DATA.OBJETS[item] || {};
    return d.categorie === 'graine' ? 0 : d.mangeable ? 1 : 2;
  };
  const tous = Object.entries(sacContenu(state)).sort(
    (a, b) => rang(a[0]) - rang(b[0]) || b[1] - a[1] || (a[0] < b[0] ? -1 : 1),
  );
  let prises = 0;
  for (const [item, q] of tous) {
    const c = Math.ceil(q / pile());
    if (prises + c <= cases) {
      prises += c;
      continue;
    }
    const lots = lotList(state.inventaire, item);
    const pris = pullLots(lots, q);
    keepLots(state.inventaire, item, lots);
    const C = coffreDe(state).items,
      dans = lotList(C, item);
    pushLots(dans, pris);
    C[item] = dans;
    out[item] = q;
  }
  return out;
}
