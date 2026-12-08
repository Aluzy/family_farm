/* ==========================================================================
   Les chemins posés, et l'effet du chemin (le chantier « l'île à bâtir », fiche I2 ; docs/jeu.md, D8).
   Les réglages : data/village.json (VILLAGE.CHEMIN).

   - state.dehors = { troncon, chemins } : les cases de chemin posées, sous une forme compacte
     (encoderSegments : des segments [écart depuis la fin du précédent, longueur], à plat, dans l'ordre des cases).
     Le grand monde d'avant l'île (son tronçon du port, bâtir hors de la ferme) est retiré (lot 1b du ménage) : l'île
     est toute la ferme (horsFerme : non).
   - L'effet du chemin : sur une case de chemin (surChemin : un chemin possédé, un chemin posé sur la ferme, le
     chemin de la ferme), on va VILLAGE.CHEMIN.VITESSE % plus vite (bonusChemin ; la page : js/ui/stage.js).
   ========================================================================== */

import { DATA } from './catalog.js';
import { farmTerrain } from './terrain.js';

const VIDE = new Set();

/* ---------- la forme compacte : des segments ---------- */

// Des cases (des entiers) → [écart, longueur, écart, longueur…] : chaque suite de cases qui se suivent est un
// segment, son écart compté depuis la fin du segment d'avant (le premier, depuis 0).
export function encoderSegments(cases) {
  const t = [...new Set(cases)].filter((c) => Number.isInteger(c) && c >= 0).sort((a, b) => a - b), out = [];
  let fin = 0;
  for (let i = 0; i < t.length;) {
    let n = 1;
    while (i + n < t.length && t[i + n] === t[i] + n) n++;
    out.push(t[i] - fin, n);
    fin = t[i] + n;
    i += n;
  }
  return out;
}

// L'inverse : les segments → les cases (un Set). Une forme abîmée s'arrête au premier segment illisible ;
// `max` : la dernière case possible (exclue).
export function decoderSegments(segs, max = Infinity) {
  const out = new Set();
  if (!Array.isArray(segs)) return out;
  let fin = 0;
  for (let k = 0; k + 1 < segs.length; k += 2) {
    const d = segs[k], n = segs[k + 1];
    if (!Number.isInteger(d) || !Number.isInteger(n) || d < 0 || n < 1 || fin + d + n > max) break;
    for (let c = fin + d; c < fin + d + n; c++) out.add(c);
    fin += d + n;
  }
  return out;
}

/* ---------- les chemins possédés ---------- */

// Le dehors de la partie, ou null (une partie d'avant qui n'a encore rien posé dehors).
export function dehorsDe(state) {
  const d = state && state.dehors;
  return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
}

// Le dehors de la partie, créé s'il manque (une partie d'avant : son tronçon reste généré).
function dehorsCree(state) {
  if (!dehorsDe(state)) state.dehors = { troncon: 'genere', chemins: [] };
  return state.dehors;
}

// Où en est le tronçon du port : 'a_poser', 'pose', 'genere' (une partie d'avant, ou rien posé), ou null (éteint).
export function etatTroncon(state) {
  const d = dehorsDe(state);
  return d && ['a_poser', 'pose', 'genere'].includes(d.troncon) ? d.troncon : 'genere';
}

const sets = new WeakMap();   // les segments d'une partie → leurs cases (un Set, à ne pas changer)

// Les cases de chemin possédées hors de la ferme : un Set (à lire seulement).
export function cheminsDehors(state) {
  const d = dehorsDe(state);
  if (!d || !Array.isArray(d.chemins)) return VIDE;
  let s = sets.get(d.chemins);
  if (!s) { s = decoderSegments(d.chemins); sets.set(d.chemins, s); }
  return s;
}

// La case `t` est-elle un chemin possédé hors de la ferme ?
export function cheminDehorsSur(state, t) {
  return cheminsDehors(state).has(t);
}

// Les cases possédées deviennent `set` (un Set neuf) : les segments refaits.
function garderChemins(state, set) {
  const d = dehorsCree(state);
  d.chemins = encoderSegments(set);
  sets.set(d.chemins, set);
}

// Ajoute ou retire la case `t` des chemins possédés.
export function poserCheminDehors(state, t) {
  const s = new Set(cheminsDehors(state));
  s.add(t);
  garderChemins(state, s);
}
export function retirerCheminDehors(state, t) {
  const s = new Set(cheminsDehors(state));
  if (!s.delete(t)) return false;
  garderChemins(state, s);
  return true;
}

// I9b : le serveur d'un monde en ligne convertissait ici le tronçon généré du port (worker/src/monde.mjs) ; l'île n'en a
// pas (le grand monde est retiré, lot 1b du ménage) : rien à poser.
export function assurerTroncon() {
  return false;
}

// La case t est-elle hors de la ferme (sur le monde de la partie) ?
export function horsFerme(T, t) {
  const F = T && T.FERME;
  if (!F) return false;
  const W = T.LARGEUR, c = t % W, r = Math.floor(t / W);
  return !(c >= F.X && r >= F.Y && c < F.X + F.LARGEUR && r < F.Y + F.HAUTEUR);
}

/* ---------- l'effet du chemin : on y va plus vite ---------- */

// Combien de fois plus vite sur un chemin (1 + VILLAGE.CHEMIN.VITESSE %).
export function bonusChemin(state) {
  const C = DATA.VILLAGE && DATA.VILLAGE.CHEMIN;
  return 1 + Math.max(0, (C && C.VITESSE) || 0) / 100;
}

// La case `t` est-elle un chemin (un chemin possédé hors de la ferme, un chemin posé sur la ferme, le chemin de la
// ferme : trois de ses quatre coins au moins en sont, ses SOMMETS) ?
export function surChemin(state, t, T = farmTerrain(state)) {
  if (!Number.isInteger(t) || t < 0) return false;
  if (cheminDehorsSur(state, t) || (state.sols && state.sols[t] === 'chemin')) return true;
  if (horsFerme(T, t)) return false;
  const S = T.SOMMETS, W = T.LARGEUR, V = W + 1, c = t % W, r = Math.floor(t / W);
  if (!S) return false;
  const n = (S[r * V + c] === 1) + (S[r * V + c + 1] === 1) + (S[(r + 1) * V + c] === 1) + (S[(r + 1) * V + c + 1] === 1);
  return n >= 3;
}

// La vitesse sur la case `t` (le bonus du chemin, ou 1).
export function vitesseSurCase(state, t) {
  return surChemin(state, t) ? bonusChemin(state) : 1;
}

