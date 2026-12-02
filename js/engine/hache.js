/* ==========================================================================
   Le hasard fixe, tiré d'un texte (une graine, un identifiant) : toujours le même pour le même texte.
   ========================================================================== */

// Un nombre de 32 bits d'après une chaîne (FNV-1a).
export function hache(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

// Un bruit lisse (valeurs sur une grille de `pas` tuiles, interpolées), entre 0 et 1, plusieurs
// octaves.
export function bruit(graine, pas, octaves = 3) {
  const g0 = hache(graine);
  const val = (ix, iy, o) => {
    let h = (g0 ^ Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(o + 1, 2147483647)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = (h ^ (h >>> 16)) >>> 0;
    return (h & 0xffff) / 0xffff;
  };
  const lisse = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    let s = 0, poids = 0, p = pas, a = 1;
    for (let o = 0; o < octaves; o++) {
      const fx = x / p, fy = y / p, ix = Math.floor(fx), iy = Math.floor(fy), tx = lisse(fx - ix), ty = lisse(fy - iy);
      const v = (val(ix, iy, o) * (1 - tx) + val(ix + 1, iy, o) * tx) * (1 - ty) + (val(ix, iy + 1, o) * (1 - tx) + val(ix + 1, iy + 1, o) * tx) * ty;
      s += v * a; poids += a; p /= 2; a /= 2;
    }
    return s / poids;
  };
}

// La teinte de l'herbe (0, 1 ou 2, de la plus foncée à la plus claire) au coin (x, y) des cases
// (en cases de l'île).
export function teinteHerbe(graine) {
  const b = bruit(graine + ':teinte', 14, 2);
  return (x, y) => { const v = b(x, y); return v < 0.42 ? 0 : v < 0.6 ? 1 : 2; };
}
