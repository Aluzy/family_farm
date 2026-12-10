import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { blocBloque, casesCouvertes } from './blocs.js';
import { farmTerrain } from './terrain.js';
import { devisAuCommun, prendreAuCommun } from './bourse.js';
import { maisonDe, villageoisDe } from './villageois.js';

/* ---------- le coffre de la maison d'un villageois (docs/jeu.md F23, lot C) ----------
   Chaque villageois qui a une maison y a son petit coffre, pour ses affaires. Il le bâtit lui-même : la nuit, s'il n'en
   a pas, il achète au coffre commun les matières de la recette du coffre (ATELIER.RECETTES.coffre : des planches), de sa
   bourse, au prix de l'île (les pièces vont à qui les a déposées : bourse.js prendreAuCommun), puis il le pose dans sa
   pièce, dans un coin qui ne gêne pas le passage. Ce coffre est à lui (state.coffres[case].a : son id) : il ne compte ni
   pour le joueur (fabriquer, cuisiner, ses dépôts) ni pour les dépôts des villageois au travail (inventory.js
   listeCoffres) ; le joueur ne le reprend pas. Plus tard, il pourra l'acheter chez un marchand du village. */

const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const entier = (n) => Math.max(0, Math.floor(Number(n)) || 0);

/**
 * Les matières du coffre (la recette de l'Atelier) : { objet: n }.
 * @returns {Record<string, number>}
 */
export function matieresCoffreMaison() {
  const r = DATA.ATELIER && DATA.ATELIER.RECETTES && DATA.ATELIER.RECETTES.coffre;
  return r && objet(r.entrees) ? { ...r.entrees } : { planche: 6 };
}

/**
 * La case du coffre du villageois `id`, ou null.
 * @param {any} state
 * @param {string} id
 * @returns {number | null}
 */
export function caseCoffreMaison(state, id) {
  const C = objet(state && state.coffres) ? state.coffres : {};
  for (const [t, k] of Object.entries(C))
    if (objet(k) && k.a === id && state.blocs && state.blocs[t] === 'coffre') return Number(t);
  return null;
}

/**
 * Le villageois à qui est le coffre de la case `t` (son id), ou null : un coffre du joueur.
 * @param {any} state
 * @param {number} t
 * @returns {string | null}
 */
export function proprietaireCoffre(state, t) {
  const k = objet(state && state.coffres) ? state.coffres[t] : null;
  return objet(k) && typeof k.a === 'string' ? k.a : null;
}

/**
 * Une case de sa pièce où poser son coffre : libre, contre un mur (un coin d'abord), qui laisse toutes les cases libres
 * de la pièce reliées entre elles (le passage de la porte au lit reste ouvert). → la case, ou null.
 * @param {any} state
 * @param {{ piece: { cases: number[], portes: number[], paillasses: number[] } }} m
 * @returns {number | null}
 */
export function caseLibreDansMaison(state, m) {
  const W = farmTerrain(state).LARGEUR;
  const dans = new Set(m.piece.cases);
  const B = state.blocs || {};
  // (une case couverte par un meuble de plusieurs cases, le pied d'un lit, une table : jamais, même si elle n'a pas de
  // bloc à elle)
  const couvertes = casesCouvertes(state);
  const voisins = (t) => [t - 1, t + 1, t - W, t + W];
  const libre = (t) => dans.has(t) && !blocBloque(state, t) && !m.piece.paillasses.includes(t) && !couvertes.has(t);
  const libres = m.piece.cases.filter(libre);
  // (devant une porte : jamais)
  const devantPorte = (t) => voisins(t).some((x) => m.piece.portes.includes(x));
  const murs = (t) => voisins(t).filter((x) => !dans.has(x)).length;
  const candidats = libres
    .filter((t) => B[t] === undefined && !devantPorte(t) && murs(t) > 0)
    .sort((a, b) => murs(b) - murs(a) || a - b);
  for (const c of candidats) {
    const reste = libres.filter((t) => t !== c);
    if (!reste.length) continue;
    const vu = new Set([reste[0]]);
    const file = [reste[0]];
    while (file.length) {
      const t = file.shift();
      for (const x of voisins(t))
        if (x !== c && libre(x) && !vu.has(x)) {
          vu.add(x);
          file.push(x);
        }
    }
    if (vu.size === reste.length) return c;
  }
  return null;
}

/**
 * Le villageois `v` bâtit son coffre : il achète ses matières au coffre commun, de sa bourse, et le pose dans sa maison.
 * → { ok, case, prix } ou le refus.
 * @param {any} state
 * @param {any} v
 */
export function batirCoffreMaison(state, v) {
  if (!v || v.enfant) return fail('Pas de coffre pour lui.');
  if (caseCoffreMaison(state, v.id) !== null) return fail('Il a déjà son coffre.');
  const m = maisonDe(state, v);
  if (!m) return fail("Il n'a pas de maison.");
  const t = caseLibreDansMaison(state, m);
  if (t === null) return fail('Plus de place dans sa maison.');
  const M = matieresCoffreMaison();
  let prix = 0;
  for (const [o, n] of Object.entries(M)) {
    const p = devisAuCommun(state, v.id, o, n);
    if (p === null) return fail('Pas assez de matières au coffre commun.');
    prix += p;
  }
  if (prix > entier(v.bourse)) return fail('Pas assez dans sa bourse.');
  for (const [o, n] of Object.entries(M)) {
    const x = prendreAuCommun(state, v.id, o, n);
    if (x) v.bourse = entier(v.bourse) - x.prix;
  }
  if (!state.blocs) state.blocs = {};
  if (!objet(state.coffres)) state.coffres = {};
  state.blocs[t] = 'coffre';
  state.coffres[t] = { items: {}, niveau: 1, a: v.id };
  if (!Array.isArray(v.avis)) v.avis = [];
  v.avis.push('coffre_maison');
  return { ok: true, case: t, prix };
}

/**
 * La nuit : chaque villageois qui a une maison et pas encore de coffre essaie de bâtir le sien. → les ids de ceux qui
 * l'ont bâti.
 * @param {any} state
 * @returns {string[]}
 */
export function coffresDesMaisons(state) {
  const out = [];
  replacerCoffresMalPoses(state);
  for (const v of villageoisDe(state)) {
    if (v.enfant || v.maison === null || v.maison === undefined || caseCoffreMaison(state, v.id) !== null) continue;
    if (batirCoffreMaison(state, v).ok) out.push(v.id);
  }
  return out;
}

/**
 * Les coffres des villageois posés sur une case couverte par un meuble (avant décembre 2026 : le pied d'un lit de deux
 * cases n'était pas vu) vont à une case libre de leur maison, avec leur contenu ; sans place, ils restent. → le nombre
 * de coffres déplacés.
 * @param {any} state
 * @returns {number}
 */
export function replacerCoffresMalPoses(state) {
  if (!objet(state.coffres) || !state.blocs) return 0;
  let n = 0;
  for (const v of villageoisDe(state)) {
    const c = caseCoffreMaison(state, v.id);
    if (c === null || !casesCouvertes(state).has(c)) continue;
    const m = maisonDe(state, v);
    if (!m) continue;
    const k = state.coffres[c];
    delete state.blocs[c];
    delete state.coffres[c];
    const t = caseLibreDansMaison(state, m);
    const ou = t === null ? c : t;
    state.blocs[ou] = 'coffre';
    state.coffres[ou] = k;
    if (t !== null) n += 1;
  }
  return n;
}
