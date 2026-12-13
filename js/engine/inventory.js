import { DATA } from './catalog.js';

/* ---------- Lots 2 et 3 : inventaire par lots ---------- */

// state.inventaire = { item: [ { qty, nightsLeft, origin } ] }, les lots étant
// rangés du plus ancien au plus récent. nightsLeft vaut null pour un item qui
// ne périme pas. origin vaut « produit » ou « acheté ». Tout le reste du code
// passe uniquement par countItem, addItem et takeItem (et par buyItem au
// calèche, qui pose l'origine « acheté »).

// Conservation d'un item en nuits, ou null s'il ne périme jamais.
export function shelfLife(item) {
  if (DATA.CONSERVATION[item] !== undefined) return DATA.CONSERVATION[item];
  const def = DATA.OBJETS[item];
  if (def && DATA.CONSERVATION_CATEGORIE[def.categorie] !== undefined) return DATA.CONSERVATION_CATEGORIE[def.categorie];
  return null;
}

export function isPerishable(item) {
  return shelfLife(item) !== null;
}

// Ce qui peut aller au réfrigérateur : tout ce qui périme, sauf le blé, qui se
// conserve au Silo (où il ne périme pas) et pas au frais.
export function isFridgeable(item) {
  return isPerishable(item) && item !== DATA.SILO.ITEM;
}

// Origine d'un lot ajouté sans précision : « produit », sauf les conserves.
export function defaultOrigin(item) {
  const def = DATA.OBJETS[item];
  const byCategory = def ? DATA.ORIGINE.PAR_CATEGORIE[def.categorie] : undefined;
  return byCategory || DATA.ORIGINE.PRODUIT;
}

/* -- les lots, dans un rangement { item: [lots] } : l'inventaire ou le frigo (fridge.js) -- */

// (F24 : `etoiles`, la note d'une récolte ou d'un plat, 2 à 4 : absente, une étoile ; js/engine/etoiles.js)
function newLot(qty, nightsLeft, origin, etoiles = 1) {
  const lot = { qty, nightsLeft, origin };
  if (etoiles > 1) lot.etoiles = etoiles;
  return lot;
}
const etoilesDuLot = (lot) => (lot && lot.etoiles > 1 ? lot.etoiles : 1);

// Un lot à conservation pleine, d'origine par défaut (inventaire de départ, migrations).
export function freshLot(item, qty) {
  return newLot(qty, shelfLife(item), defaultOrigin(item));
}

// Un rangement fait de quantités { item: quantité } : un lot frais par objet.
export function lotsFromCounts(counts) {
  const store = {};
  for (const [item, qty] of Object.entries(counts)) store[item] = [freshLot(item, qty)];
  return store;
}

// Les lots d'un objet dans un rangement (absent : aucun).
export function lotList(store, item) {
  const lots = store ? store[item] : null;
  return Array.isArray(lots) ? lots : [];
}

// Range la liste de lots d'un objet, ou retire l'objet si elle est vide.
function storeLots(store, item, lots) {
  if (lots.length) store[item] = lots;
  else if (store) delete store[item];
}

// La même chose, sans les lots vidés (après un retrait).
export function keepLots(store, item, lots) {
  storeLots(store, item, lots.filter((l) => l.qty > 0));
}

export function lotsOf(state, item) {
  return lotList(state.inventaire, item);
}

// Rang d'un lot pour l'ordre de retrait : moins il lui reste de nuits, plus
// il est « ancien ». Un lot qui ne périme pas passe en dernier.
export function lotRank(lot) {
  return lot.nightsLeft === null ? Infinity : lot.nightsLeft;
}

// Ordre des lots : le plus ancien en tête ; à fraîcheur égale, le moins noté d'abord (F24 : on garde le meilleur).
function compareLots(a, b) {
  if (lotRank(a) !== lotRank(b)) return lotRank(a) < lotRank(b) ? -1 : 1;
  return etoilesDuLot(a) - etoilesDuLot(b);
}

// Retire jusqu'à `qty` unités d'une liste de lots (le plus ancien d'abord) et
// renvoie les morceaux retirés, avec leur conservation et leur origine (les lots
// vidés restent dans la liste : voir keepLots).
export function pullLots(lots, qty) {
  const out = [];
  let rest = qty;
  for (const lot of lots) {
    if (rest <= 0) break;
    const n = Math.min(lot.qty, rest);
    if (n > 0) {
      out.push(newLot(n, lot.nightsLeft, lot.origin, etoilesDuLot(lot)));
      lot.qty -= n;
      rest -= n;
    }
  }
  return out;
}

// Range des morceaux dans une liste de lots, en les fusionnant s'ils ont la même
// conservation, la même origine et la même note ; le plus ancien reste en tête.
export function pushLots(lots, pulled) {
  for (const p of pulled) {
    const same = lots.find((l) => l.nightsLeft === p.nightsLeft && l.origin === p.origin && etoilesDuLot(l) === etoilesDuLot(p));
    if (same) same.qty += p.qty;
    else lots.push({ ...p });
  }
  lots.sort(compareLots);
}

// Fait vieillir de `nuits` nuits les lots qui périment d'un rangement : ceux qui arrivent
// à 0 sont perdus et comptés dans `perdus` ({ item: quantité }), qui est renvoyé.
export function ageLots(store, nuits, perdus) {
  for (const item of Object.keys(store)) {
    const kept = [];
    for (const lot of lotList(store, item)) {
      if (lot.nightsLeft === null) {
        kept.push(lot);
        continue;
      }
      lot.nightsLeft -= nuits;
      if (lot.nightsLeft <= 0) perdus[item] = (perdus[item] || 0) + lot.qty;
      else kept.push(lot);
    }
    storeLots(store, item, kept);
  }
  return perdus;
}

/* -- l'inventaire : le sac du joueur et le coffre de la maison (docs/jeu.md § 7) --

   state.inventaire est le sac ; les coffres posés sont dans state.coffres ({ case: { items, niveau } }, F22 : on en
   pose autant qu'on veut, chacun son contenu et son niveau ; ceux qu'on a repris, leurs niveaux, state.coffresEnMain).
   Les items sont des { item: [lots] }. Une case tient RANGEMENT.PILE unités d'un même objet ; le sac a
   RANGEMENT.SAC[niveau - 1] cases (state.rangement.sac), un coffre RANGEMENT.COFFRE[son niveau - 1]. Le joueur puise
   dans le sac et les coffres : countItem les compte ensemble, takeItem prend au sac d'abord, puis aux coffres, dans
   l'ordre de leurs cases. Ce qui entre (addItem) va au sac ; quand la carte a son
   personnage (state.ramassage : le vrai jeu, pas les essais ni le monde en ligne), seulement ce qui y tient, le reste
   tombe au sol en tas à reprendre, en marchant dessus (poserAuSol : des morceaux, state.morceaux, outils.js). Le travail d'un villageois (taches.js) se fait avec son sac : state.inventaire est
   le sien le temps de son geste, et state.porteur = { cases } (RANGEMENT.VILLAGEOIS) ; son sac plein, il le vide au
   coffre (viderAuCoffre) ; le coffre plein, le reste tombe au sol au pied du coffre (c'est au joueur, rien ne se perd). Le reste du jeu (le sac, le coffre, le sol) : js/engine/rangement.js. */

// Les coffres posés : { case: { items, niveau } } (créé s'il manque).
export function coffresDe(state) {
  if (!state.coffres || typeof state.coffres !== 'object' || Array.isArray(state.coffres)) state.coffres = {};
  return state.coffres;
}
// Les coffres posés, dans l'ordre de leurs cases : [{ case, items, niveau }] (sans les créer). F23 lot C : sans les
// coffres des maisons des villageois (k.a : à qui il est), sauf `siens` (tous : le vieillissement, la sauvegarde).
export function listeCoffres(state, siens = false) {
  const C = state && state.coffres && typeof state.coffres === 'object' ? state.coffres : {};
  return Object.keys(C)
    .map(Number)
    .filter((c) => Number.isInteger(c) && C[c] && typeof C[c] === 'object' && (siens || typeof C[c].a !== 'string'))
    .sort((a, b) => a - b)
    .map((c) => {
      const k = C[c];
      if (!k.items || typeof k.items !== 'object' || Array.isArray(k.items)) k.items = {};
      return { case: c, items: k.items, niveau: niveauDuCoffre(k), construction: k.construction === true };
    });
}

/* ---------- le coffre de construction (docs/jeu.md § 7) ----------
   Un coffre à part (ATELIER.BLOCS.coffre_construction : « construction »), un seul sur l'île, sans limite de place, qui
   ne garde que les blocs à poser (estBlocAPoser) : ce que le sac envoie à un coffre y va de lui-même (rangement.js
   deposerAuCoffre), comme ce que rapporte un villageois (viderAuCoffre) et les blocs que le village donne pour un
   projet (js/engine/ile/projets.js). Ce qu'il garde sert à tous les chantiers de l'île, sans distance : la pose d'un
   bloc, un plan fantôme bâti par le joueur ou par un villageois (la portée d'un chantier : `chantier`). */

// Les objets qui se posent sur la carte (les blocs et les meubles de l'Atelier, ATELIER.BLOCS[…].objet), sauf le coffre
// de construction lui-même ; ni les graines ni les jeunes arbres (ils se plantent).
let BLOCS_A_POSER = null;
export function estBlocAPoser(item) {
  if (!BLOCS_A_POSER) {
    BLOCS_A_POSER = new Set();
    for (const s of Object.values((DATA.ATELIER && DATA.ATELIER.BLOCS) || {})) {
      if (!s || !s.objet || s.construction) continue;
      if ((DATA.OBJETS[s.objet] || {}).categorie === 'matériau') BLOCS_A_POSER.add(s.objet);
    }
  }
  return BLOCS_A_POSER.has(item);
}
// Le coffre de construction posé : { case, items }, ou null.
export function coffreConstruction(state) {
  return listeCoffres(state).find((k) => k.construction) || null;
}
// Donne `qty` unités de `item` (les blocs qu'un projet du village donne) : au coffre de construction s'il est posé et
// que c'est un bloc à poser, sinon au sac (addItem). → où c'est allé : 'construction' ou 'sac'.
export function donnerBlocs(state, item, qty) {
  const K = coffreConstruction(state);
  if (K && estBlocAPoser(item) && DATA.OBJETS[item] && qty > 0) {
    rangerLots(K.items, item, [newLot(qty, shelfLife(item), defaultOrigin(item))]);
    return 'construction';
  }
  addItem(state, item, qty);
  return 'sac';
}
// Le coffre posé sur la case `t` : { items, niveau }, ou null.
export function coffreDe(state, t) {
  const k = state && state.coffres && state.coffres[t];
  if (!k || typeof k !== 'object') return null;
  if (!k.items || typeof k.items !== 'object' || Array.isArray(k.items)) k.items = {};
  return k;
}
// Les coffres, les plus proches de la case `ou` d'abord (sans `ou` : dans l'ordre de leurs cases).
export function coffresPres(state, ou = null) {
  const L = listeCoffres(state);
  if (!Number.isInteger(ou)) return L;
  const W = (DATA.ILE && DATA.ILE.TAILLE) || 300;
  const d = (c) => Math.max(Math.abs((c % W) - (ou % W)), Math.abs(Math.floor(c / W) - Math.floor(ou / W)));
  return L.sort((a, b) => d(a.case) - d(b.case) || a.case - b.case);
}
// F22 lot 3 : la portée d'un geste. Fabriquer à l'Atelier, cuisiner, le lot d'un commerce ne puisent que dans le sac
// et les coffres à moins de RANGEMENT.PORTEE cases (Tchebychev) d'une des cases `ou` (l'Atelier, le four ou la
// cuisinière, l'établi et le comptoir) ; `frigo` : le réfrigérateur compte aussi (il est à portée du four ou de la
// cuisinière). Le temps de `fn()` : state.portee = { ou, rayon, frigo } (jamais sauvegardé). → le résultat de fn().
export const porteeRayon = () => (DATA.RANGEMENT && Number.isInteger(DATA.RANGEMENT.PORTEE) ? DATA.RANGEMENT.PORTEE : 10);
export const ecartCases = (a, b) => {
  const W = (DATA.ILE && DATA.ILE.TAILLE) || 300;
  return Math.max(Math.abs((a % W) - (b % W)), Math.abs(Math.floor(a / W) - Math.floor(b / W)));
};
export function aPortee(ou, t, rayon = porteeRayon()) {
  return (Array.isArray(ou) ? ou : [ou]).some((o) => Number.isInteger(o) && ecartCases(o, t) <= rayon);
}
export function avecPortee(state, portee, fn) {
  const avant = state.portee;
  state.portee = portee;
  try {
    return fn();
  } finally {
    if (avant === undefined) delete state.portee;
    else state.portee = avant;
  }
}
// Les coffres où l'on puise : tous, ou ceux à portée du geste en cours.
// (un chantier, P.chantier : le coffre de construction en plus, où qu'il soit)
export function coffresAccessibles(state) {
  const P = state && state.portee, L = listeCoffres(state);
  return P ? L.filter((k) => aPortee(P.ou, k.case, P.rayon) || (P.chantier && k.construction)) : L;
}
// (le réfrigérateur, à portée du geste en cours : ses lots comptent avec les coffres)
const frigoAccessible = (state) => (state && state.portee && state.portee.frigo && state.frigo && state.frigo.construit && state.frigo.items && typeof state.frigo.items === 'object' ? state.frigo.items : null);
// Les rangements où l'on puise, après le sac : les coffres accessibles, puis le réfrigérateur à portée.
// F24 : les lots de `item` dont le joueur dispose (le sac, les coffres et le frigo à portée : countItem) — la sous-pile.
export function lotsAccessibles(state, item) {
  return [state.inventaire, ...reservesAccessibles(state)].flatMap((st) => lotList(st, item));
}

function reservesAccessibles(state) {
  const f = frigoAccessible(state);
  return [...coffresAccessibles(state).map((k) => k.items), ...(f ? [f] : [])];
}

// La pose et la reprise d'un coffre (js/engine/blocs.js, F22) : posé, il est vide, au plus haut niveau des coffres
// repris (state.coffresEnMain) ; repris vide, son niveau va dans state.coffresEnMain ; déplacé (`deplacement`), il
// emporte son contenu et son niveau jusqu'à sa nouvelle case.
let coffreQuiBouge = null;
export function coffrePose(state, t, construction = false) {
  const C = coffresDe(state);
  if (coffreQuiBouge) {
    C[t] = coffreQuiBouge;
    coffreQuiBouge = null;
    return;
  }
  // (le coffre de construction : sans niveau, sans limite)
  if (construction) {
    C[t] = { items: {}, niveau: 1, construction: true };
    return;
  }
  const M = Array.isArray(state.coffresEnMain) ? state.coffresEnMain.filter((n) => Number.isInteger(n) && n > 1) : [];
  const n = M.length ? Math.max(...M) : 1;
  if (M.length) M.splice(M.indexOf(n), 1);
  if (M.length) state.coffresEnMain = M;
  else delete state.coffresEnMain;
  C[t] = { items: {}, niveau: n };
}
export function coffreRepris(state, t, deplacement = false) {
  const k = coffreDe(state, t);
  if (state.coffres) delete state.coffres[t];
  if (deplacement) {
    coffreQuiBouge = k || { items: {}, niveau: 1 };
    return;
  }
  if (k && !k.construction && niveauDuCoffre(k) > 1) state.coffresEnMain = [...(Array.isArray(state.coffresEnMain) ? state.coffresEnMain : []), niveauDuCoffre(k)];
}
// (le coffre déplacé n'a pas été reposé : une vérification sur une copie de la partie, deplacerStatus)
export function oublierCoffreQuiBouge() {
  coffreQuiBouge = null;
}
// Le coffre de la case `t` contient-il quelque chose ?
export function coffreNonVide(state, t) {
  const k = coffreDe(state, t);
  return !!k && Object.keys(k.items).some((item) => lotList(k.items, item).some((l) => l.qty > 0));
}
function niveauDuCoffre(k) {
  const L = (DATA.RANGEMENT && DATA.RANGEMENT.COFFRE) || [];
  const n = k && Number.isInteger(k.niveau) ? k.niveau : 1;
  return Math.max(1, Math.min(n, L.length || 1));
}

// Combien une case tient d'unités d'un même objet.
export function pile() {
  return (DATA.RANGEMENT && DATA.RANGEMENT.PILE) || 99;
}
// Le niveau du sac (1 sans réglage) ; `sorte` 'coffre' et une case `t` : celui du coffre posé là.
export function niveauRangement(state, sorte, t = null) {
  if (sorte === 'coffre') return niveauDuCoffre(coffreDe(state, t));
  const R = state && state.rangement;
  const n = R && Number.isInteger(R[sorte]) ? R[sorte] : 1;
  const L = (DATA.RANGEMENT && DATA.RANGEMENT[sorte === 'sac' ? 'SAC' : 'COFFRE']) || [];
  return Math.max(1, Math.min(n, L.length || 1));
}
// Les cases du sac et du coffre, à leur niveau (Infinity sans réglage).
export function casesDuSac(state) {
  if (state && state.porteur) return state.porteur.cases;
  const L = DATA.RANGEMENT && DATA.RANGEMENT.SAC;
  return Array.isArray(L) ? L[niveauRangement(state, 'sac') - 1] : Infinity;
}
// (un coffre : celui de la case `t`)
export function casesDuCoffre(state, t) {
  const k = coffreDe(state, t);
  if (k && k.construction) return Infinity;
  const L = DATA.RANGEMENT && DATA.RANGEMENT.COFFRE;
  return Array.isArray(L) ? L[niveauRangement(state, 'coffre', t) - 1] : Infinity;
}
// Une graine ? (la poche à graines du sac : RANGEMENT.POCHE)
export const estGraine = (item) => (DATA.OBJETS[item] || {}).categorie === 'graine';
// Les cases de la poche à graines du sac du joueur, au niveau du sac (0 : pas de poche — le sac d'un villageois,
// ou sans réglage —, les graines prennent les cases du sac).
export function casesDeLaPoche(state) {
  if (state && state.porteur) return 0;
  const L = DATA.RANGEMENT && DATA.RANGEMENT.POCHE;
  return Array.isArray(L) && L.length ? L[Math.min(L.length, niveauRangement(state, 'sac')) - 1] : 0;
}
// Ce qui compte dans les cases du sac : tout, ou tout sauf les graines quand il a sa poche.
const quoiDuSac = (state) => (casesDeLaPoche(state) > 0 ? 'autres' : null);
// Les cases prises dans un rangement { item: [lots] } (une case par PILE unités d'un objet) ; `quoi` : 'graines'
// (seulement elles), 'autres' (tout sauf elles), ou tout.
export function casesPrises(store, quoi = null) {
  let t = 0;
  for (const item of Object.keys(store || {})) {
    if (quoi && (quoi === 'graines') !== estGraine(item)) continue;
    const q = lotList(store, item).reduce((a, l) => a + l.qty, 0);
    if (q > 0) t += Math.ceil(q / pile());
  }
  return t;
}
// Combien d'unités de `item` tiennent encore dans un rangement de `cases` cases (le reste de sa dernière pile,
// plus les cases libres).
export function placePour(store, cases, item, quoi = null) {
  if (cases === Infinity) return Infinity;
  const q = lotList(store, item).reduce((a, l) => a + l.qty, 0);
  const libres = Math.max(0, cases - casesPrises(store, quoi));
  return (q > 0 ? Math.ceil(q / pile()) * pile() - q : 0) + libres * pile();
}
// (une graine : dans la poche, s'il en a une ; le reste : les cases du sac)
export function placeDansLeSac(state, item) {
  if (casesDeLaPoche(state) > 0 && estGraine(item)) return placePour(state.inventaire, casesDeLaPoche(state), item, 'graines');
  return placePour(state.inventaire, casesDuSac(state), item, quoiDuSac(state));
}
// Les cases prises du sac (sans les graines quand il a sa poche) et de la poche.
export const casesPrisesSac = (state) => casesPrises(state.inventaire, quoiDuSac(state));
export const casesPrisesPoche = (state) => (casesDeLaPoche(state) > 0 ? casesPrises(state.inventaire, 'graines') : 0);
// (dans le coffre de la case `t` ; 0 s'il n'y en a pas)
export function placeAuCoffre(state, item, t) {
  const k = coffreDe(state, t);
  return k && coffreAccepte(state, t, item) ? placePour(k.items, casesDuCoffre(state, t), item) : 0;
}

/* ---------- les coffres des machines (docs/jeu.md § 4.3) ----------
   Un coffre ordinaire posé juste avant l'entonnoir d'une chaîne de production ou d'une botteleuse l'alimente ; un
   coffre posé au bout de son convoyeur reçoit ce qui en sort (js/engine/chaines.js, botteleuse.js). Ni le coffre de
   construction, ni le coffre commun, ni celui d'une maison de villageois. */
export function coffreMachine(state, t) {
  const b = DATA.ATELIER && DATA.ATELIER.BLOCS && DATA.ATELIER.BLOCS[(state.blocs || {})[t]];
  if (!b || !b.coffre || b.construction) return null;
  const k = coffreDe(state, t);
  return k && typeof k.a !== 'string' ? k : null;
}
// Ce qu'accepte un coffre de machine : celui du début d'une chaîne, ses ingrédients (les fibres d'une botteleuse) ;
// celui du bout, son produit (la paille) ; les deux s'il est l'un et l'autre. La règle est dans js/engine/chaines.js
// (objetsDuCoffreMachine), qui la donne ici en se chargeant : (state, t) → Set des objets, ou null (pas une machine).
let accepteMachine = null;
export function reglerCoffresMachines(fn) {
  accepteMachine = typeof fn === 'function' ? fn : null;
}
// Les objets que le coffre de la case `t` accepte : un Set (le coffre d'une machine), ou null (tout).
export function objetsDuCoffre(state, t) {
  return accepteMachine && coffreMachine(state, t) ? accepteMachine(state, t) : null;
}
export function coffreAccepte(state, t, item) {
  const S = objetsDuCoffre(state, t);
  return !S || S.has(item);
}
// Combien le coffre de la case `t` a de `item`.
export function dansLeCoffre(state, t, item) {
  const k = coffreDe(state, t);
  return k ? lotList(k.items, item).reduce((a, l) => a + l.qty, 0) : 0;
}
// Prend jusqu'à `n` unités de `item` dans le coffre de la case `t` (les plus anciennes d'abord). → le nombre pris.
export function prendreAuCoffre(state, t, item, n) {
  const k = coffreDe(state, t);
  if (!k || !(n > 0)) return 0;
  const lots = lotList(k.items, item), pris = pullLots(lots, n);
  keepLots(k.items, item, lots);
  return pris.reduce((a, p) => a + p.qty, 0);
}
// Range `qty` unités neuves de `item` dans le coffre de la case `t`, autant qu'il y tient. → le nombre rangé.
export function rangerAuCoffre(state, t, item, qty) {
  const k = coffreDe(state, t);
  const n = k && DATA.OBJETS[item] ? Math.min(qty, placeAuCoffre(state, item, t)) : 0;
  if (n > 0) rangerLots(k.items, item, [freshLot(item, n)]);
  return Math.max(0, n);
}
// Le sac est-il limité ? (le vrai jeu : la carte a son personnage, state.ramassage ; un villageois au travail)
export function sacLimite(state) {
  return !!(state && (state.porteur || state.ramassage));
}

// Pose `qty` unités de `item` au sol, en tas que le joueur ramasse en marchant dessus (les morceaux de la hache et de
// la pioche, state.morceaux : js/engine/outils.js ; un morceau par pile de RANGEMENT.PILE, `qte`) : au pied du
// personnage (state.monde.ici, la case où la carte l'a vu) ; `ou` une case : devant elle (devant le coffre, ce qu'un
// villageois y apporte, les coffres pleins). Un tas du même objet au même endroit, pas encore plein, se complète d'abord.
const TAS_T = 16, TAS_PIED = 14;
const TAS_PLACES = [[0, 0], [-6, -3], [6, -3], [-6, 3], [6, 3], [0, -6], [0, 6], [-11, 0], [11, 0]];
// (`sur` : la case même du tas, au lieu de « devant `ou` » : le joueur qui pose un objet de son sac, rangement.js)
function caseDuTas(state, ou, sur) {
  if (Number.isInteger(sur) && sur >= 0) return sur;
  if (Number.isInteger(ou) && ou >= 0) return ou + ((DATA.ILE && DATA.ILE.TAILLE) || 300);
  const ici = state.monde && state.monde.ici;
  return Number.isInteger(ici) && ici >= 0 ? ici : 0;
}
export function poserAuSol(state, item, qty, ou = null, sur = null, etoiles = 1) {
  if (!(qty > 0) || !DATA.OBJETS[item]) return [];
  if (!Array.isArray(state.morceaux)) state.morceaux = [];
  const W = (DATA.ILE && DATA.ILE.TAILLE) || 300, c = caseDuTas(state, ou, sur);
  const bx = (c % W) * TAS_T + TAS_T / 2, by = Math.floor(c / W) * TAS_T + TAS_PIED;
  const ici = state.morceaux.filter((m) => m.tas && m.carte === 'ferme' && Math.abs(m.x - bx) <= 11 && Math.abs(m.y - by) <= 6);
  const out = [];
  let reste = qty;
  for (const m of ici) {
    if (m.item !== item || reste <= 0 || (m.etoiles > 1 ? m.etoiles : 1) !== (etoiles > 1 ? etoiles : 1)) continue;
    const n = Math.min(reste, pile() - (m.qte || 1));
    if (n > 0) { m.qte = (m.qte || 1) + n; reste -= n; out.push(m); }
  }
  let k = ici.length;
  while (reste > 0) {
    const q = Math.min(reste, pile()), [dx, dy] = TAS_PLACES[k++ % TAS_PLACES.length];
    state.morceauxN = (state.morceauxN || 0) + 1;
    const m = { n: state.morceauxN, item, carte: 'ferme', x: bx + dx, y: by + dy, tas: true };
    if (q > 1) m.qte = q;
    if (etoiles > 1) m.etoiles = etoiles;
    state.morceaux.push(m);
    out.push(m);
    reste -= q;
  }
  return out;
}

// Des morceaux de lots au sol : un tas par note (F24), les mêmes arguments que poserAuSol.
export function poserLotsAuSol(state, item, pulled, ou = null, sur = null) {
  const par = new Map();
  for (const p of pulled) if (p.qty > 0) par.set(etoilesDuLot(p), (par.get(etoilesDuLot(p)) || 0) + p.qty);
  const out = [];
  for (const [e, q] of [...par].sort((a, b) => a[0] - b[0])) out.push(...poserAuSol(state, item, q, ou, sur, e));
  return out;
}

// Vide tout le rangement `store` ({ item: [lots] } : le sac d'un villageois) aux coffres, le plus proche de la case
// `ou` d'abord, autant qu'il y tient ; le reste tombe au sol au pied du plus proche (sans coffre : devant `ou`) : ce
// qu'il porte est au joueur, il ne le garde pas. → { coffre: { item: n }, sol: { item: n } }. `garder(item)` : ce qu'il
// garde dans son sac (le bûcheron, le faucheur : les graines qu'il replante, js/engine/taches.js).
export function viderAuCoffre(state, store, ou = null, garder = null) {
  const out = { coffre: {}, sol: {} };
  // (les blocs à poser vont d'abord au coffre de construction ; le reste, aux autres coffres)
  const L = coffresPres(state, ou).filter((k) => !k.construction), K = coffreConstruction(state);
  const pied = L.length ? L[0].case : K ? K.case : Number.isInteger(ou) ? ou - ((DATA.ILE && DATA.ILE.TAILLE) || 300) : null;
  for (const item of Object.keys(store || {}).sort()) {
    if (garder && garder(item)) continue;
    const lots = lotList(store, item);
    let q = lots.reduce((t, l) => t + l.qty, 0);
    for (const k of K && estBlocAPoser(item) ? [K, ...L] : L) {
      // (le coffre d'une machine ne prend que ses ingrédients ou son produit)
      if (!k.construction && !coffreAccepte(state, k.case, item)) continue;
      const n = Math.min(q, placePour(k.items, casesDuCoffre(state, k.case), item));
      if (n <= 0) continue;
      rangerLots(k.items, item, pullLots(lots, n));
      out.coffre[item] = (out.coffre[item] || 0) + n;
      q -= n;
    }
    if (q > 0) {
      poserLotsAuSol(state, item, pullLots(lots, q), pied);
      out.sol[item] = q;
    }
    delete store[item];
  }
  return out;
}

// Le sac seul, sans le coffre.
export function countSac(state, item) {
  return lotsOf(state, item).reduce((t, lot) => t + lot.qty, 0);
}
// Tous les coffres posés (ou celui de la case `t`).
// Tous les coffres posés (ou celui de la case `t`) ; pendant un geste qui a sa portée, ceux à portée.
export function countCoffre(state, item, t = null) {
  const L = t === null ? coffresAccessibles(state) : coffreDe(state, t) ? [coffreDe(state, t)] : [];
  return L.reduce((n, k) => n + lotList(k.items, item).reduce((a, lot) => a + lot.qty, 0), 0);
}

// Ce dont le joueur dispose : le sac et les coffres (un villageois au travail : son sac et les coffres, taches.js) ;
// pendant un geste qui a sa portée, les coffres à portée et le réfrigérateur s'il l'est (avecPortee).
export function countItem(state, item) {
  const f = frigoAccessible(state);
  return countSac(state, item) + countCoffre(state, item) + (f ? lotList(f, item).reduce((a, lot) => a + lot.qty, 0) : 0);
}

// Quantités totales par item (le sac et le coffre) : { item: quantité }, sans les items à zéro.
export function inventoryCounts(state) {
  const out = {};
  for (const item of new Set([...Object.keys(state.inventaire), ...reservesAccessibles(state).flatMap((k) => Object.keys(k))])) {
    const n = countItem(state, item);
    if (n > 0) out[item] = n;
  }
  return out;
}

// Le sac seul : { item: quantité }.
export function sacContenu(state) {
  const out = {};
  for (const item of Object.keys(state.inventaire)) {
    const n = countSac(state, item);
    if (n > 0) out[item] = n;
  }
  return out;
}

// Range des morceaux de lots dans un rangement { item: [lots] }.
export function rangerLots(store, item, pulled) {
  const lots = lotList(store, item);
  pushLots(lots, pulled);
  if (lots.length) store[item] = lots;
}

// Ajoute un lot à conservation pleine ; il rejoint le lot existant de même
// origine et de même fraîcheur. Au sac (ce qui n'y tient pas : au sol), ou au coffre pendant le travail d'un
// villageois.
export function addLot(state, item, qty, origin, etoiles = 1) {
  const morceau = (n) => [newLot(n, shelfLife(item), origin, etoiles)];
  let n = sacLimite(state) ? Math.min(qty, placeDansLeSac(state, item)) : qty;
  // (un villageois au travail, son sac plein : il le vide au coffre, puis y range ; ce qui ne tient toujours pas tombe
  // au pied du coffre)
  if (state.porteur && n < qty) {
    const ou = Number.isInteger(state.porteur.ou) ? state.porteur.ou : null;
    viderAuCoffre(state, state.inventaire, ou, state.porteur.garder || null);
    n = Math.min(qty, placeDansLeSac(state, item));
    if (n > 0) rangerLots(state.inventaire, item, morceau(n));
    if (qty - n > 0) {
      const L = coffresPres(state, ou);
      poserAuSol(state, item, qty - n, L.length ? L[0].case : null, null, etoiles);
    }
    return;
  }
  if (n > 0) rangerLots(state.inventaire, item, morceau(n));
  if (qty - n > 0) poserAuSol(state, item, qty - n, null, null, etoiles);
}

// `etoiles` (F24) : la note de ce qui entre (une récolte, un plat ; 1 par défaut).
export function addItem(state, item, qty, etoiles = 1) {
  if (!DATA.OBJETS[item] || !(qty > 0)) return 0;
  addLot(state, item, qty, defaultOrigin(item), etoiles);
  return qty;
}

// Retire jusqu'à `n` unités de `item` (le sac d'abord, puis les coffres dans l'ordre de leurs cases, ceux à portée
// pendant un geste qui en a une, puis le réfrigérateur à portée ; le plus ancien d'abord dans chacun) et renvoie les morceaux retirés [{ qty, nightsLeft, origin }].
export function tirerLots(state, item, n) {
  const out = [];
  let reste = Math.max(0, n);
  for (const store of [state.inventaire, ...reservesAccessibles(state)]) {
    if (!store || reste <= 0) continue;
    const lots = lotList(store, item);
    const pris = pullLots(lots, reste);
    keepLots(store, item, lots);
    for (const p of pris) reste -= p.qty;
    out.push(...pris);
  }
  return out;
}

// Rentre des morceaux de lots au sac (ce qui n'y tient pas : aux coffres, le plus proche du personnage d'abord,
// `surplus` 'coffre' ; ou au sol).
export function rentrerLots(state, item, pulled, surplus = 'sol') {
  let place = sacLimite(state) ? placeDansLeSac(state, item) : Infinity;
  const auSac = [], reste = [];
  for (const p of pulled) {
    const n = Math.min(p.qty, place);
    place -= n;
    if (n > 0) auSac.push({ ...p, qty: n });
    if (p.qty - n > 0) reste.push({ ...p, qty: p.qty - n });
  }
  if (auSac.length) rangerLots(state.inventaire, item, auSac);
  if (!reste.length) return;
  if (surplus === 'coffre') {
    const ici = state.monde && Number.isInteger(state.monde.ici) ? state.monde.ici : null;
    const tas = {};
    for (const p of reste) tas[item] = [...(tas[item] || []), p];
    viderAuCoffre(state, tas, ici);
  } else poserLotsAuSol(state, item, reste);
}

// Retire jusqu'à `qty` unités (le sac d'abord, puis les coffres), toujours dans le lot le plus ancien, et renvoie
// le nombre réellement retiré. Lot 9 : si `out` est un tableau, il reçoit les
// morceaux retirés { qty, origin, etoiles } (l'autonomie compte l'origine des repas ; F24 : la note, le prix, le plat).
export function takeItem(state, item, qty, out = null) {
  const n = Math.min(countItem(state, item), qty);
  if (!(n > 0)) return 0;
  const pulled = tirerLots(state, item, n);
  if (out) for (const p of pulled) out.push({ qty: p.qty, origin: p.origin, etoiles: etoilesDuLot(p) });
  return n;
}

// Quantités qui périmeront à la prochaine nuit (il leur reste 1 nuit).
export function expiringSoon(state) {
  const out = {};
  if (!penalite('PEREMPTION')) return out;   // (B-1 : rien ne périme)
  for (const item of Object.keys(state.inventaire)) {
    const n = lotsOf(state, item)
      .filter((l) => l.nightsLeft === 1)
      .reduce((t, l) => t + l.qty, 0);
    if (n > 0) out[item] = n;
  }
  return out;
}

// Étape nocturne de péremption, toujours la dernière : retire une nuit à chaque
// lot qui périme, supprime ceux qui arrivent à 0 et note les pertes dans le
// rapport de la nuit. Renvoie les pertes : { item: quantité }.
// Une pénalité d'absence ou d'oubli est-elle en jeu (DATA.PENALITES, B-1) ? Faute de réglage : oui.
export function penalite(nom) {
  const P = DATA.PENALITES;
  return !P || P[nom] !== false;
}

export function spoil(state) {
  if (!state.nuit.perdus) state.nuit.perdus = {};
  // (B-1 : PENALITES.PEREMPTION coupée, rien ne se gâte)
  if (!penalite('PEREMPTION')) return {};
  const perdus = ageLots(state.inventaire, 1, {});
  for (const k of listeCoffres(state, true)) ageLots(k.items, 1, perdus);
  // (la boîte à nourriture ne garde pas au frais : ce qu'elle contient périme aussi)
  if (state.boite && state.boite.items) ageLots(state.boite.items, 1, perdus);
  // (fiche 11 : le sac à provisions non plus)
  if (state.equipement && state.equipement.sac && state.equipement.sac.items) ageLots(state.equipement.sac.items, 1, perdus);
  // (I9b : le sac de chaque joueur d'un monde de l'île, state.sacs : temps-monde.js)
  if (state.sacs && typeof state.sacs === 'object') for (const k of Object.keys(state.sacs).sort()) { const q = state.sacs[k]; if (q && q.items && typeof q.items === 'object') ageLots(q.items, 1, perdus); }
  if (!state.nuit.perdus) state.nuit.perdus = {};
  for (const [item, n] of Object.entries(perdus)) {
    state.nuit.perdus[item] = (state.nuit.perdus[item] || 0) + n;
  }
  return perdus;
}
