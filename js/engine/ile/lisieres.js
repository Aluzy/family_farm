/* ==========================================================================
   Les lisières de l'île (docs/jeu.md) : là où deux sols se touchent, leur frontière est calculée au pixel et non plus
   posée par tuiles. Chaque sol pèse selon les cases autour (un flou de deux cases), poussé par un bruit qui lui est
   propre (une ondulation, des touffes, des brins) : le plus lourd peint le pixel, avec sa tuile. Seulement sur les
   cases dont un voisin, à deux cases près, a un autre sol ; l'eau et ses rives gardent leurs tuiles.
   Module pur : la scène (js/carte/ferme/sol.js paintMonde) lui donne les pixels des planches et pose le résultat.
   ========================================================================== */

import { hasardCase } from '../monde-sol.js';

const T = 16;
/** Les cases de plus, autour du rectangle d'une région, que ses codes de sol décrivent (solDeRegion). */
export const MARGE = 3;
/** Le code de l'eau ; les autres : 0 à 2, les trois verts de l'herbe ; 3 et plus, les sols de SOLS_MONDE.sols. */
export const EAU = 255;
// les bruits : [l'amplitude, les mailles sur le côté de la table]
const TABLE = 256,
  BRUITS = [
    [0.55, 8],
    [0.6, 28],
    [0.46, 85],
  ];
// un sol qui pèse moins ne prend aucun pixel (rien ne se voit au-delà des cases calculées)
const SEUIL = 0.035;
// deux sols presque à égalité se mélangent : l'écart, la part du plus lourd
const FONDU = 0.07,
  PART = 0.6;
const NOYAU = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16];

// La table de bruit, périodique : la somme des bruits, centrée sur 0.
let table = null;
function bruit() {
  if (table) return table;
  table = new Float32Array(TABLE * TABLE);
  BRUITS.forEach(([ampleur, n], k) => {
    const v = new Float32Array(n * n);
    for (let i = 0; i < v.length; i++) v[i] = hasardCase(7919 * (k + 1), i) / 4294967296 - 0.5;
    const lisse = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < TABLE; y++) {
      const fy = (y * n) / TABLE,
        y0 = Math.floor(fy),
        ty = lisse(fy - y0),
        a = y0 * n,
        b = ((y0 + 1) % n) * n;
      for (let x = 0; x < TABLE; x++) {
        const fx = (x * n) / TABLE,
          x0 = Math.floor(fx),
          tx = lisse(fx - x0),
          x1 = (x0 + 1) % n;
        const haut = v[a + x0] + (v[a + x1] - v[a + x0]) * tx,
          bas = v[b + x0] + (v[b + x1] - v[b + x0]) * tx;
        table[y * TABLE + x] += ampleur * (haut + (bas - haut) * ty);
      }
    }
  });
  return table;
}

/**
 * La case (x, y) du tableau `codes` (large de `l`) est-elle d'une lisière : un autre sol à deux cases au plus ?
 * @param {Uint8Array} codes
 * @param {number} l
 * @param {number} x
 * @param {number} y
 */
export function enLisiere(codes, l, x, y) {
  let seul = -1;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const v = codes[(y + dy) * l + x + dx];
      if (v === EAU || v === seul) continue;
      if (seul >= 0) return true;
      seul = v;
    }
  }
  return false;
}

// (réutilisés d'une case à l'autre)
const presents = [],
  poids = new Float32Array(9 * 32),
  ici = new Uint8Array(32),
  gauche = new Float32Array(32),
  pente = new Float32Array(32);

/**
 * Peint la case (x, y) du tableau `codes` dans `sortie` (RVBA, large de `ls` px), au pixel (sx, sy).
 * @param {Uint8Array} codes les sols des cases
 * @param {number} l la largeur de `codes`
 * @param {number} x
 * @param {number} y
 * @param {number} X la case dans l'île (son hasard : le bruit et les variantes de ses tuiles)
 * @param {number} Y
 * @param {(code: number, r: number) => {px: Uint8ClampedArray, l: number, o: number}} tuile les pixels RVBA d'une tuile
 *   du sol `code` (r : un hasard), la largeur de leur image, le rang de son premier pixel
 * @param {Uint8ClampedArray} sortie
 * @param {number} ls
 * @param {number} sx
 * @param {number} sy
 */
export function peindreLisiere(codes, l, x, y, X, Y, tuile, sortie, ls, sx, sy) {
  const B = bruit(),
    M = TABLE - 1;
  presents.length = 0;
  for (let dy = -MARGE; dy <= MARGE; dy++) {
    for (let dx = -MARGE; dx <= MARGE; dx++) {
      const v = codes[(y + dy) * l + x + dx];
      if (v !== EAU && !presents.includes(v)) presents.push(v);
    }
  }
  const n = presents.length;
  if (!n) return;
  // le poids de chaque sol au centre de la case et de ses huit voisines
  for (let s = 0; s < n; s++) {
    for (let k = 0; k < 9; k++) {
      const cx = x + (k % 3) - 1,
        cy = y + Math.floor(k / 3) - 1;
      let p = 0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++)
          if (codes[(cy + dy) * l + cx + dx] === presents[s]) p += NOYAU[dy + 2] * NOYAU[dx + 2];
      poids[s * 9 + k] = p;
    }
  }
  const r = hasardCase(X * 31 + 17, Y),
    tuiles = presents.map((v) => tuile(v, r));
  for (let j = 0; j < T; j++) {
    const v = (j + 0.5) / T + 0.5,
      ky = v < 1 ? 0 : 3,
      ty = v < 1 ? v : v - 1,
      by = Y * T + j;
    // (la rangée en deux moitiés : entre les centres de la case et de sa voisine de gauche, puis de droite ; seuls les
    // sols qui y pèsent sont comparés, souvent un seul : sa tuile telle quelle)
    for (let moitie = 0; moitie < 2; moitie++) {
      let m = 0;
      for (let s = 0; s < n; s++) {
        const o = s * 9 + ky + moitie,
          g = poids[o] + (poids[o + 3] - poids[o]) * ty,
          d = poids[o + 1] + (poids[o + 4] - poids[o + 1]) * ty;
        if (g <= SEUIL && d <= SEUIL) continue;
        ici[m] = s;
        gauche[m] = g;
        pente[m++] = d - g;
      }
      for (let i = moitie * 8; i < moitie * 8 + 8; i++) {
        const tx = (i + 0.5) / T + 0.5 - moitie,
          bx = X * T + i;
        let a = m ? ici[0] : 0,
          b = a,
          pa = -9,
          pb = -9;
        for (let k = 0; m > 1 && k < m; k++) {
          let f = gauche[k] + pente[k] * tx;
          if (f <= SEUIL) continue;
          const c = presents[ici[k]];
          f += B[((by + c * 61) & M) * TABLE + ((bx + c * 97) & M)] * (f < 0.25 ? f * 4 : 1);
          if (f > pa) {
            b = a;
            pb = pa;
            a = ici[k];
            pa = f;
          } else if (f > pb) {
            b = ici[k];
            pb = f;
          }
        }
        poser(tuiles[a], pa - pb < FONDU && pb > -9 ? tuiles[b] : null, i, j, sortie, ((sy + j) * ls + sx + i) * 4);
      }
    }
  }
}

// Le pixel (i, j) de la tuile `ta` au rang `q` de `sortie`, fondu avec celui de `tb` s'il y en a une.
function poser(ta, tb, i, j, sortie, q) {
  const qa = ta.o + (j * ta.l + i) * 4,
    pa = ta.px;
  if (tb) {
    const qb = tb.o + (j * tb.l + i) * 4;
    for (let k = 0; k < 3; k++) sortie[q + k] = pa[qa + k] * PART + tb.px[qb + k] * (1 - PART);
  } else {
    sortie[q] = pa[qa];
    sortie[q + 1] = pa[qa + 1];
    sortie[q + 2] = pa[qa + 2];
  }
  sortie[q + 3] = 255;
}

// L'herbe suit ses voisins : ce que pèse chaque sol (la forêt la fonce, la lande et le sable l'éclaircissent).
const INFLUENCE = {
  feuilles: 1,
  mousse: 1,
  aiguilles: 1,
  lande: -1,
  terre: -1,
  sable: -1,
  galets: -1,
};
// combien de fois ce poids s'étale d'une case, son bruit, les seuils du vert foncé, du moyen et du clair
const ETALE = 4,
  FLOU = 0.5,
  FONCE = 0.3,
  MOYEN = 0.09,
  CLAIR = -0.12;

/**
 * Le vert de l'herbe de chaque coin de l'île : (x, y) → 0 (clair), 1 (moyen) ou 2 (foncé). Loin de tout autre sol, le
 * clair et le moyen de `libre`.
 * @param {Uint8Array} sol le sol de chaque case
 * @param {string[]} noms le nom de chaque sol
 * @param {number} n le côté de l'île
 * @param {(x: number, y: number) => number} libre le vert tiré au hasard
 * @param {(x: number, y: number) => number} ondule un bruit de 0 à 1
 */
export function verts(sol, noms, n, libre, ondule) {
  let a = null;
  const etaler = () => {
    const p = noms.map((nom) => INFLUENCE[nom] || 0);
    a = Float32Array.from(sol, (s) => p[s]);
    const b = new Float32Array(n * n);
    for (let k = 0; k < ETALE; k++) {
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const i = y * n + x;
          b[i] = (a[x ? i - 1 : i] + a[i] + a[x < n - 1 ? i + 1 : i]) / 3;
        }
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const i = y * n + x;
          a[i] = (b[y ? i - n : i] + b[i] + b[y < n - 1 ? i + n : i]) / 3;
        }
    }
  };
  return (x, y) => {
    if (!a) etaler();
    const f = a[Math.min(n - 1, Math.max(0, y)) * n + Math.min(n - 1, Math.max(0, x))] + (ondule(x, y) - 0.5) * FLOU;
    return f > FONCE ? 2 : f > MOYEN ? 1 : f < CLAIR ? 0 : Math.min(1, libre(x, y));
  };
}
