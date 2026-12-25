/* Les potelets : dans une pièce close aux murs de bois ou de pierre, des poteaux de bois et leurs jambes de force
   contre le mur du fond, le seul dont on voit la face d'en haut à 45° (js/engine/papiers.js facesPiece). Ils se posent
   seuls : un à chaque bout du mur, les autres entre eux à intervalles réguliers. Rien n'est gardé dans la partie, tout se
   déduit des blocs : un mur de plus, une fenêtre percée, et ils se replacent.

   Un potelet ne passe jamais devant une porte, une fenêtre ou un tableau accroché : il se décale d'une case au plus, ou
   ne se pose pas ; une jambe de force qui les toucherait disparaît. La Serre, toute en verre, n'en a pas. */

import { DATA } from './catalog.js';
import { blocsDessusPoses, blocsPoses, piecesCloses, serreMurs } from './blocs.js';
import { dessusEtage, etageBlocs, fenetresEtage, fenetresHautes, murEtage, piecesNiveau } from './etage.js';
import { farmTerrain } from './terrain.js';

// Les murs qui portent des potelets (le bois et la pierre ; pas la brique, ni le verre).
export const MURS_A_POTELETS = ['mur_bois', 'mur_pierre', 'pierre_angle', 'mur_pierre_taille'];
// Un mur d'une case n'en a pas ; entre deux potelets, trois ou quatre cases.
const LONGUEUR_MIN = 2,
  TRAVEE = 3.5;

const sorteDe = (s) => DATA.ATELIER.BLOCS[s] || {};

// Ce qu'est la case de mur `m` vue de la pièce au niveau `n` : 'porte', 'pris' (une fenêtre, un tableau), 'mur' (nu, de
// bois ou de pierre), 'autre' (une autre matière), ou null (pas un mur).
function face(m, n, ctx) {
  const { state, B, E, F, H, D } = ctx;
  if (H[m]) return 'pris';
  const s = n ? E[m] || (murEtage(state, m, n) ? B[m] : null) : B[m];
  const b = sorteDe(s);
  if (!s || (!b.mur && !b.porte)) return null;
  if (b.porte) return 'porte';
  if (b.fenetre || s === 'paroi_vitree' || F[m] || D[m]) return 'pris';
  return MURS_A_POTELETS.includes(s) ? 'mur' : 'autre';
}

// Les potelets d'un pan de `f.length` cases (f : ce qu'est chacune) : [{ h, sorte, g, d }], h en demi-cases depuis le
// bout gauche ; g, d : une jambe de force à gauche, à droite.
export function poteletsDuPan(f) {
  const n = f.length,
    out = [];
  if (n < LONGUEUR_MIN || !f.includes('mur') || f.includes('autre')) return out;
  const nue = (i) => f[i] === 'mur';
  if (f[0] !== 'porte') out.push({ h: 0, sorte: 'gauche', g: false, d: nue(0) });
  const travees = Math.max(1, Math.round(n / TRAVEE)),
    pris = new Set();
  for (let k = 1; k < travees; k++) {
    const but = Math.round((2 * n * k) / travees);
    // (sur le joint de deux cases, il mord à peine sur chacune ; au milieu d'une case, il la couvre)
    const libre = (h) => {
      if (h < 3 || h > 2 * n - 3 || pris.has(h) || pris.has(h - 1) || pris.has(h + 1)) return false;
      if (h % 2) return nue((h - 1) / 2);
      const a = f[h / 2 - 1],
        b = f[h / 2];
      return a !== 'porte' && b !== 'porte' && (a === 'mur' || b === 'mur');
    };
    const h = [0, -1, 1, -2, 2].map((e) => but + e).find(libre);
    if (h === undefined) continue;
    pris.add(h);
    // (au milieu d'une case, une jambe avance sur la case voisine)
    const g = h % 2 ? (h - 1) / 2 - 1 : h / 2 - 1,
      d = h % 2 ? (h - 1) / 2 + 1 : h / 2;
    out.push({ h, sorte: 'milieu', g: nue(g), d: nue(d) });
  }
  if (f[n - 1] !== 'porte') out.push({ h: 2 * n, sorte: 'droite', g: nue(n - 1), d: false });
  return out;
}

// Pour la carte (js/ui/stage.js) : les potelets du niveau `n` (0 : en bas), [{ case, demi, sorte, g, d }] ; `case` : le mur
// qui le porte ; `demi` : sa place, en demi-cases depuis le bord gauche de cette case (0, 1 ou 2).
export function poteletsVisibles(state, n = 0) {
  const pieces = n ? piecesNiveau(state, n) : piecesCloses(state);
  if (!pieces.length) return [];
  const W = farmTerrain(state).LARGEUR,
    out = [];
  const ctx = {
    state,
    B: blocsPoses(state),
    E: n ? etageBlocs(state, n) : {},
    F: n ? fenetresEtage(state, n) : {},
    // (une fenêtre percée dans un mur du bas qui monte à ce niveau)
    H: n ? fenetresHautes(state, n) : {},
    D: n ? dessusEtage(state, n) : blocsDessusPoses(state),
  };
  const verre = new Set(serreMurs(state) || []);
  for (const p of pieces) {
    const dedans = new Set(p.cases),
      murs = [];
    for (const c of p.cases) {
      const m = c - W;
      if (m < 0 || dedans.has(m) || verre.has(m)) continue;
      const f = face(m, n, ctx);
      if (f) murs.push([m, f]);
    }
    murs.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < murs.length;) {
      let j = i + 1;
      while (j < murs.length && murs[j][0] === murs[j - 1][0] + 1 && murs[j][0] % W) j++;
      const pan = murs.slice(i, j);
      for (const q of poteletsDuPan(pan.map((x) => x[1]))) {
        // (le mur qui le porte : celui de gauche, sauf au tout début)
        const k = q.h ? Math.ceil(q.h / 2) - 1 : 0;
        out.push({ case: pan[k][0], demi: q.h - 2 * k, sorte: q.sorte, g: q.g, d: q.d });
      }
      i = j;
    }
  }
  return out;
}
