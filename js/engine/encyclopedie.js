import { ENCYCLOPEDIE } from '../encyclopedie.generated.js';
import { conditionRemplie } from './decouverte.js';
import { biomeDeLaCase } from './ile/jeu.js';
import { ILE } from './ile/reglages.js';

/* ---------- l'encyclopédie de la partie ----------
   Le jeu a son encyclopédie, un livre (js/ui/encyclopedie.js) qui se remplit au fil de la
   partie : une page par entrée de encyclopedie_ferme_familiale.json (scripts/build-encyclopedie.mjs
   en fait js/encyclopedie.generated.js), découverte dès qu'une de ses conditions est remplie
   (js/engine/decouverte.js : un objet obtenu, un outil, une bête vue…).
   state.encyclopedie = { vues: { id: jour de la découverte }, lues: { id: true },
   evenements: { 'biome:foret': true } }. Sans `vues` (une ancienne partie, ou avant le premier
   passage) : majEncyclopedie les crée, et ce qui est déjà connu n'est pas « nouveau ».
   Un seul livre depuis la bascule (fiche I9h) : celui de l'île à bâtir (sans le récit, les hameaux ni la calèche ;
   le port, le village). */

export const CATEGORIES = ENCYCLOPEDIE.categories;

// (chaque entrée de l'index sait sa catégorie ; parId tient les mêmes objets que CATEGORIES : le texte posé par
// poserTextesEncyclopedie les complète tous)
const indexer = (cats) => { const m = new Map(); for (const c of cats) for (const e of c.entrees) { e.categorie = c.id; m.set(e.id, e); } return m; };
const LIVRE = { categories: CATEGORIES, parId: indexer(CATEGORIES) };
const livreDe = () => LIVRE;

/* Le texte des pages (description, liens, fiches, étapes, tableau, dessins) n'est pas dans l'index : il est dans
   assets/encyclopedie.json (scripts/build-encyclopedie.mjs), que le livre charge à sa première ouverture
   (js/ui/encyclopedie.js) et pose ici. Avant, une entrée n'a que son id, son terme, sa catégorie et ses conditions de
   découverte : de quoi découvrir les pages et les annoncer. */
let textesPoses = false;
export function poserTextesEncyclopedie(textes) {
  for (const [id, e] of LIVRE.parId) Object.assign(e, { liens: [] }, textes[id] || {});
  textesPoses = true;
}
export function textesEncyclopedie() {
  return textesPoses;
}

// Les catégories du livre de la partie (celui de l'île).
export function categoriesDe(state = null) {
  return livreDe(state).categories;
}

export function entreeEncyclopedie(id, state = null) {
  return livreDe(state).parId.get(id) || null;
}

export function nombreEntrees(state = null) {
  return livreDe(state).parId.size;
}

function etat(state) {
  const e = state.encyclopedie;
  return e && typeof e === 'object' ? e : null;
}

export function pageConnue(state, id) {
  const e = etat(state);
  return !!(e && e.vues && e.vues[id] !== undefined);
}

export function pageNouvelle(state, id) {
  const e = etat(state);
  return pageConnue(state, id) && !(e.lues && e.lues[id]);
}

// Les pages découvertes mais pas encore lues.
export function nouveautesEncyclopedie(state) {
  const e = etat(state);
  if (!e) return [];
  const P = livreDe(state).parId;
  return Object.keys(e.vues || {}).filter((id) => P.has(id) && !(e.lues && e.lues[id]));
}

export function pagesConnues(state, categorie = null) {
  const e = etat(state);
  if (!e) return [];
  const L = livreDe(state);
  const ids = categorie ? (L.categories.find((c) => c.id === categorie) || { entrees: [] }).entrees.map((x) => x.id) : [...L.parId.keys()];
  return ids.filter((id) => e.vues && e.vues[id] !== undefined);
}

// Note un événement que l'état ne garde pas (« biome:foret » : un biome où le personnage est entré).
export function noterEncyclopedie(state, evenement) {
  if (!etat(state)) state.encyclopedie = {};
  state.encyclopedie.evenements = state.encyclopedie.evenements || {};
  state.encyclopedie.evenements[evenement] = true;
}

// Les paysages (biomes) de la case `t` de l'île et de ses quatre voisines, sans doublon : [biome].
export function paysagesAutour(state, t) {
  if (!Number.isInteger(t)) return [];
  const W = ILE.TAILLE,
    out = [];
  for (const c of [t, t - 1, t + 1, t - W, t + W]) {
    const b = biomeDeLaCase(state, c);
    if (b && !out.includes(b)) out.push(b);
  }
  return out;
}

// Les paysages de la case `t` de l'île et de ses quatre voisines (on ne marche ni sur la mer ni sur un lac : on les
// voit du bord) : « biome:<biome> » pour chacun (la page du paysage, la collection du naturaliste). Appelé à chaque
// case où passe le personnage (js/ui/stage.js stageIci). → vrai si un paysage est nouveau.
export function noterPaysages(state, t) {
  let neuf = false;
  for (const b of paysagesAutour(state, t)) {
    const ev = state.encyclopedie && state.encyclopedie.evenements;
    if (ev && ev[`biome:${b}`]) continue;
    noterEncyclopedie(state, `biome:${b}`);
    neuf = true;
  }
  return neuf;
}

// Découvre les pages dont une condition est remplie ; renvoie les nouvelles (leurs id). La
// première fois (state.encyclopedie absent), ce qui est déjà connu se découvre sans être
// « nouveau » (renvoie []).
export function majEncyclopedie(state) {
  if (!etat(state)) state.encyclopedie = {};
  const e = state.encyclopedie;
  const premiere = !e.vues;
  e.vues = e.vues || {};
  e.lues = e.lues || {};
  const nouvelles = [], memo = {};
  for (const [id, entree] of livreDe(state).parId) {
    if (e.vues[id] !== undefined) continue;
    if (!entree.decouverte.some((c) => conditionRemplie(state, c, e.evenements || {}, memo))) continue;
    e.vues[id] = state.day;
    if (premiere) e.lues[id] = true;
    else nouvelles.push(id);
  }
  return nouvelles;
}

// La page `id` a été lue : elle n'est plus « nouvelle ».
export function lirePage(state, id) {
  if (!pageConnue(state, id)) return false;
  state.encyclopedie.lues[id] = true;
  return true;
}
