/* ---------- le sac et le coffre (docs/jeu.md § 7 ; les réglages : data/equipement.json RANGEMENT) ----------

   Le sac est l'inventaire du joueur (state.inventaire) ; les coffres sont des blocs posés, autant qu'on veut, chacun
   son contenu et son niveau (state.coffres : { case: { items, niveau } }, F22). Une case tient RANGEMENT.PILE unités
   d'un même objet ; le niveau du sac (state.rangement.sac) et celui d'un coffre règlent leurs cases (RANGEMENT.SAC,
   RANGEMENT.COFFRE). Le sac passe au niveau suivant à l'Atelier (ATELIER.RECETTES sac_2… : « rangement », « niveau ») ;
   un coffre, depuis sa fenêtre, au prix de la recette coffre_2… (ameliorerCoffre). Le cœur (compter, prendre,
   ajouter, le surplus au sol) est dans js/engine/inventory.js ; ici, ce que fait le joueur, au coffre touché (sa case
   `t`) :
     - deposerAuCoffre, reprendreDuCoffre, toutDeposer : entre le sac et ce coffre ;
     - envoyerDuCoffre : un aliment de ce coffre au réfrigérateur ou à la boîte à nourriture ;
     - tasAuSol : ce qui attend au sol (des morceaux qu'on ramasse en marchant dessus, outils.js ramasserMorceau) ;
     - rangementRefus, agrandirRangement : le niveau suivant du sac (l'Atelier) ; refusCoffre, ameliorerCoffre : celui
       d'un coffre ;
     - rangerSurplus : une partie d'avant (un inventaire sans limite) range au coffre ce qui ne tient pas dans le sac.
   ========================================================================== */

import { DATA } from './catalog.js';
import { fail } from './devices.js';
import {
  casesDuCoffre,
  casesDeLaPoche,
  casesDuSac,
  casesPrises,
  casesPrisesPoche,
  casesPrisesSac,
  estGraine,
  coffreDe,
  countCoffre,
  countSac,
  isFridgeable,
  lotList,
  keepLots,
  niveauRangement,
  pile,
  objetsDuCoffre,
  placeAuCoffre,
  poserLotsAuSol,
  placeDansLeSac,
  pullLots,
  pushLots,
  sacContenu,
  takeItem,
  countItem,
  viderAuCoffre,
  coffreConstruction,
  estBlocAPoser,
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
 * Ce que contient le coffre de la case `t` : { item: quantité } (vide sans coffre).
 * @param {object} state
 * @param {number} t
 */
export function coffreContenu(state, t) {
  const out = {};
  const k = coffreDe(state, t);
  for (const item of Object.keys(k ? k.items : {})) {
    const n = countCoffre(state, item, t);
    if (n > 0) out[item] = n;
  }
  return out;
}

// Le coffre de la case `t`, ou le refus (pas de coffre là).
function leCoffre(state, t) {
  return coffreDe(state, Number(t)) || null;
}
const PAS_DE_COFFRE = "Il n'y a pas de coffre ici.";
// (F23 lot C : le coffre de la maison d'un villageois est à lui : on n'y touche pas)
const SIEN = "Ce coffre est celui d'un villageois : il y range ses affaires.";
const CONSTRUCTION = 'Le coffre de construction ne garde que les blocs à poser (murs, sols, portes, meubles…).';

/**
 * Ce qui attend au sol en tas, tombé d'un sac plein ou d'un coffre plein (inventory.js poserAuSol) : { item: quantité }.
 * @param {object} state
 */
export function tasAuSol(state) {
  const out = {};
  for (const m of Array.isArray(state.morceaux) ? state.morceaux : []) {
    if (m && m.tas && DATA.OBJETS[m.item]) out[m.item] = (out[m.item] || 0) + (m.qte > 1 ? m.qte : 1);
  }
  return out;
}

/**
 * Le sac, le coffre de la case `t` (s'il y en a un) et le sol, pour l'interface : { sac: { niveau, cases, prises,
 * contenu }, coffre: { case, niveau, cases, prises, contenu } ou null, auSol }.
 * @param {object} state
 * @param {number|null} [t]
 */
const sansGraines = (c) => Object.fromEntries(Object.entries(c).filter(([o]) => !estGraine(o)));
const grainesDe = (c) => Object.fromEntries(Object.entries(c).filter(([o]) => estGraine(o)));

export function etatRangement(state, t = null) {
  const k = t === null ? null : coffreDe(state, t);
  return {
    pile: pile(),
    // (la poche à graines : les graines y sont comptées à part, RANGEMENT.POCHE ; sans poche, tout est au sac)
    sac: {
      niveau: niveauRangement(state, 'sac'),
      cases: casesDuSac(state),
      prises: casesPrisesSac(state),
      contenu: casesDeLaPoche(state) > 0 ? sansGraines(sacContenu(state)) : sacContenu(state),
    },
    poche:
      casesDeLaPoche(state) > 0
        ? { cases: casesDeLaPoche(state), prises: casesPrisesPoche(state), contenu: grainesDe(sacContenu(state)) }
        : null,
    coffre: k
      ? {
          case: t,
          niveau: niveauRangement(state, 'coffre', t),
          cases: casesDuCoffre(state, t),
          prises: casesPrises(k.items),
          contenu: coffreContenu(state, t),
        }
      : null,
    auSol: tasAuSol(state),
  };
}

// Le refus du coffre d'une machine : ce qu'il prend.
function refusMachine(S) {
  return `Ce coffre est celui d'une machine : il ne prend que ${[...S].map(nom).join(', ')}.`;
}

/**
 * Pose `qty` unités de `item` du sac au coffre de la case `t` (autant qu'il y tient). → { ok, n, reste } ou le refus.
 * @param {object} state
 * @param {number} touche  la case du coffre touché
 * @param {string} item
 * @param {number} qty
 */
export function deposerAuCoffre(state, touche, item, qty) {
  let t = touche;
  let k = leCoffre(state, t);
  if (!k) return fail(PAS_DE_COFFRE);
  if (typeof k.a === 'string') return fail(SIEN);
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  // (le coffre de construction ne garde que les blocs à poser ; un bloc à poser envoyé à un autre coffre y va de
  // lui-même, s'il est posé : `construction`, sa case)
  const K = coffreConstruction(state);
  if (k.construction && !estBlocAPoser(item)) return fail(CONSTRUCTION);
  if (K && !k.construction && estBlocAPoser(item)) {
    t = K.case;
    k = leCoffre(state, t);
  }
  const voulu = Math.min(entier(qty), countSac(state, item));
  if (voulu <= 0) return fail(`Pas de ${nom(item)} dans ton sac.`);
  // (le coffre d'une machine : ses ingrédients au début, son produit au bout)
  const S = objetsDuCoffre(state, Number(t));
  if (S && !S.has(item)) return fail(refusMachine(S));
  const n = Math.min(voulu, placeAuCoffre(state, item, Number(t)));
  if (n <= 0) return fail(`Le coffre est plein (${casesDuCoffre(state, Number(t))} cases).`);
  const lots = lotList(state.inventaire, item);
  const pris = pullLots(lots, n);
  keepLots(state.inventaire, item, lots);
  const C = k.items,
    dans = lotList(C, item);
  pushLots(dans, pris);
  C[item] = dans;
  return { ok: true, n, reste: voulu - n, ...(k.construction ? { construction: Number(t), item } : {}) };
}

/**
 * Pose `qty` unités de `item` du sac au sol, en tas sur la case `ici` (celle du personnage) : de quoi faire de la place
 * dans un sac plein. Le tas est marqué `pose` : la carte ne le ramasse que quand le personnage s'en est éloigné puis y
 * revient (js/carte/ferme/cueillette.js stepPieces). → { ok, n } ou le refus.
 * @param {object} state
 * @param {string} item
 * @param {number} qty
 * @param {number} ici
 */
export function poserDuSac(state, item, qty, ici) {
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  const n = Math.min(entier(qty), countSac(state, item));
  if (n <= 0) return fail(`Pas de ${nom(item)} dans ton sac.`);
  const lots = lotList(state.inventaire, item);
  const pris = pullLots(lots, n);
  keepLots(state.inventaire, item, lots);
  for (const m of poserLotsAuSol(state, item, pris, null, Number.isInteger(ici) && ici >= 0 ? ici : null))
    m.pose = true;
  return { ok: true, n };
}

/**
 * Reprend `qty` unités de `item` du coffre de la case `t` dans le sac (autant qu'il y tient). → { ok, n, reste } ou le
 * refus.
 * @param {object} state
 * @param {number} t
 * @param {string} item
 * @param {number} qty
 */
export function reprendreDuCoffre(state, t, item, qty) {
  const k = leCoffre(state, t);
  if (!k) return fail(PAS_DE_COFFRE);
  if (typeof k.a === 'string') return fail(SIEN);
  if (!DATA.OBJETS[item]) return fail('Objet inconnu.');
  const voulu = Math.min(entier(qty), countCoffre(state, item, Number(t)));
  if (voulu <= 0) return fail(`Pas de ${nom(item)} dans ce coffre.`);
  const n = Math.min(voulu, placeDansLeSac(state, item));
  if (n <= 0)
    return fail(
      casesDeLaPoche(state) > 0 && estGraine(item)
        ? `Ta poche à graines est pleine (${casesDeLaPoche(state)} cases).`
        : `Ton sac est plein (${casesDuSac(state)} cases).`,
    );
  const C = k.items,
    lots = lotList(C, item);
  const pris = pullLots(lots, n);
  keepLots(C, item, lots);
  const dans = lotList(state.inventaire, item);
  pushLots(dans, pris);
  state.inventaire[item] = dans;
  return { ok: true, n, reste: voulu - n };
}

/**
 * « Tout déposer » : le sac au coffre de la case `t`, autant qu'il y tient. → { ok, items ({ item: n }), reste } ou le
 * refus.
 * @param {object} state
 * @param {number} t
 */
export function toutDeposer(state, t) {
  if (!leCoffre(state, t)) return fail(PAS_DE_COFFRE);
  if (typeof leCoffre(state, t).a === 'string') return fail(SIEN);
  // (au coffre de construction, les blocs à poser seulement ; les blocs envoyés à un autre coffre vont au coffre de
  // construction : `construction`, ce qui y est allé)
  const items = {},
    construction = {},
    seulsBlocs = !!leCoffre(state, t).construction,
    machine = objetsDuCoffre(state, Number(t));
  let reste = 0;
  for (const [item, q] of Object.entries(sacContenu(state))) {
    if (seulsBlocs && !estBlocAPoser(item)) continue;
    if (machine && !machine.has(item)) continue;
    const r = deposerAuCoffre(state, t, item, q);
    if (r.ok) (r.construction !== undefined && !seulsBlocs ? construction : items)[item] = r.n;
    reste += r.ok ? r.reste : q;
  }
  if (!Object.keys(items).length && !Object.keys(construction).length)
    return fail(
      seulsBlocs
        ? 'Pas de bloc à poser dans ton sac : ce coffre ne garde que les blocs.'
        : machine
          ? refusMachine(machine)
          : Object.keys(sacContenu(state)).length
            ? `Le coffre est plein (${casesDuCoffre(state, Number(t))} cases).`
            : 'Ton sac est vide.',
    );
  return { ok: true, items, reste, ...(Object.keys(construction).length ? { construction } : {}) };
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
 * Envoie `qty` unités d'un aliment du coffre de la case `t` au réfrigérateur (`vers` 'frigo') ou à la boîte à
 * nourriture ('boite'), autant qu'il y tient. → { ok, n, reste } ou le refus.
 * @param {object} state
 * @param {number} t
 * @param {string} item
 * @param {number} qty
 * @param {string} vers
 */
export function envoyerDuCoffre(state, t, item, qty, vers) {
  const k = leCoffre(state, t);
  if (!k) return fail(PAS_DE_COFFRE);
  if (typeof k.a === 'string') return fail(SIEN);
  const refus = refusEnvoi(state, item, vers);
  if (refus) return fail(refus);
  const voulu = Math.min(entier(qty), countCoffre(state, item, Number(t)));
  if (voulu <= 0) return fail(`Pas de ${nom(item)} dans ce coffre.`);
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
  const C = k.items,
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
 * Peut-on fabriquer le niveau `niveau` du sac ou du coffre (`sorte`) ? null, ou la raison.
 * @param {object} state
 * @param {string} sorte  'sac' ou 'coffre'
 * @param {number} niveau
 */
export function rangementRefus(state, sorte, niveau) {
  // (un coffre s'améliore depuis sa fenêtre, F22 : ameliorerCoffre)
  if (sorte === 'coffre') return 'Un coffre s’améliore depuis sa fenêtre (touche-le sur la carte).';
  const n = niveauRangement(state, sorte),
    quoi = sorte === 'sac' ? 'Ton sac' : 'Le coffre';
  if (n >= niveau) return `${quoi} est déjà au niveau ${n}.`;
  if (niveau !== n + 1) return `${quoi} doit d'abord passer au niveau ${n + 1}.`;
  return null;
}

/**
 * Le sac passe au niveau `niveau` (fabriqué à l'Atelier : js/engine/atelier.js).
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
 * La recette du niveau suivant du coffre de la case `t` (ATELIER.RECETTES coffre_<n>), ou null au dernier.
 * @param {object} state
 * @param {number} t
 */
export function recetteCoffreSuivante(state, t) {
  const n = niveauRangement(state, 'coffre', t) + 1;
  const R = (DATA.ATELIER && DATA.ATELIER.RECETTES) || {};
  const id = Object.keys(R).find((k) => R[k].rangement === 'coffre' && R[k].niveau === n);
  return id ? { id, niveau: n, entrees: R[id].entrees || {}, cases: (DATA.RANGEMENT.COFFRE || [])[n - 1] } : null;
}

/**
 * Peut-on améliorer le coffre de la case `t` ? null, ou la raison.
 * @param {object} state
 * @param {number} t
 */
export function refusCoffre(state, t) {
  if (!coffreDe(state, Number(t))) return PAS_DE_COFFRE;
  if (typeof coffreDe(state, Number(t)).a === 'string') return SIEN;
  if (coffreDe(state, Number(t)).construction) return "Le coffre de construction n'a pas de niveau : il prend tout.";
  const r = recetteCoffreSuivante(state, Number(t));
  if (!r) return `Ce coffre est à son dernier niveau (${niveauRangement(state, 'coffre', Number(t))}).`;
  const manque = Object.entries(r.entrees).filter(([o, q]) => countItem(state, o) < q);
  if (manque.length) return `Il manque : ${manque.map(([o, q]) => `${q - countItem(state, o)} ${nom(o)}`).join(', ')}.`;
  return null;
}

/**
 * Le coffre de la case `t` passe au niveau suivant, au prix de sa recette (coffre_<n>). → { ok, niveau, cases }.
 * @param {object} state
 * @param {number} t
 */
export function ameliorerCoffre(state, t) {
  const refus = refusCoffre(state, t);
  if (refus) return fail(refus);
  const r = recetteCoffreSuivante(state, Number(t));
  for (const [o, q] of Object.entries(r.entrees)) takeItem(state, o, q);
  coffreDe(state, Number(t)).niveau = r.niveau;
  return { ok: true, niveau: r.niveau, cases: r.cases };
}

/**
 * Une partie d'avant le sac (un inventaire sans limite) : ce qui ne tient pas dans le sac va aux coffres posés, le
 * plus proche du personnage d'abord, puis au sol à ses pieds : rien ne se perd. Le sac garde d'abord les graines, puis les
 * aliments, puis le reste, les plus nombreux d'abord. → { item: quantité rangée au coffre }.
 * @param {object} state
 */
export function rangerSurplus(state) {
  const out = {};
  const poche = casesDeLaPoche(state) > 0;
  // (le sac, sans les graines s'il a sa poche ; puis la poche, ses seules graines)
  for (const [cases, prises, garde] of [
    [casesDuSac(state), casesPrisesSac(state), (o) => !poche || !estGraine(o)],
    [poche ? casesDeLaPoche(state) : Infinity, casesPrisesPoche(state), (o) => poche && estGraine(o)],
  ]) {
    if (!(cases < Infinity) || prises <= cases) continue;
    const rang = (item) => {
      const d = DATA.OBJETS[item] || {};
      return d.categorie === 'graine' ? 0 : d.mangeable ? 1 : 2;
    };
    const tous = Object.entries(sacContenu(state))
      .filter(([o]) => garde(o))
      .sort((a, b) => rang(a[0]) - rang(b[0]) || b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    let n = 0;
    for (const [item, q] of tous) {
      const c = Math.ceil(q / pile());
      if (n + c <= cases) {
        n += c;
        continue;
      }
      const lots = lotList(state.inventaire, item);
      const pris = pullLots(lots, q);
      keepLots(state.inventaire, item, lots);
      viderAuCoffre(state, { [item]: pris }, state.monde && Number.isInteger(state.monde.ici) ? state.monde.ici : null);
      out[item] = q;
    }
  }
  return out;
}
