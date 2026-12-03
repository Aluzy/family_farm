import { hache } from './hache.js';
import { DATA } from './catalog.js';

/* ---------- les biomes et le bruit lisse (docs/historique/ile-300.md) ----------

   Ce qui reste du générateur du grand monde d'avant l'île (docs/historique/grand-monde.md, étape 4 ; retiré au lot 1b du
   ménage) : la liste des biomes (data/monde.json BIOMES), dont l'île garde les codes, et le bruit lisse qu'elle tire
   pour peindre ses bords (js/engine/ile/scene.js). */

export const BIOMES = DATA.BIOMES;
// le code de chaque biome (BIOME.mer : 0…)
export const BIOME = Object.fromEntries(BIOMES.map((b, i) => [b, i]));

const lisse = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// Un bruit lisse entre 0 et 1 (des valeurs sur une grille de `pas` tuiles, interpolées, plusieurs octaves), sur un
// monde de W × H tuiles : les valeurs de la grille de chaque octave sont tirées une fois, au départ.
export function bruitDuMonde(graine, pas, octaves, W, H) {
  const g0 = hache(graine), grilles = [];
  for (let o = 0, p = pas; o < octaves; o++, p /= 2) {
    const nx = Math.floor((W - 1) / p) + 2, ny = Math.floor((H - 1) / p) + 2, v = new Float32Array(nx * ny);
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        let h = (g0 ^ Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(o + 1, 2147483647)) >>> 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        v[iy * nx + ix] = (((h ^ (h >>> 16)) >>> 0) & 0xffff) / 0xffff;
      }
    }
    grilles.push({ p, nx, v, a: 1 / 2 ** o });
  }
  const total = grilles.reduce((s, g) => s + g.a, 0);
  return (x, y) => {
    x = x < 0 ? 0 : x > W - 1 ? W - 1 : x;
    y = y < 0 ? 0 : y > H - 1 ? H - 1 : y;
    let s = 0;
    for (const { p, nx, v, a } of grilles) {
      const fx = x / p, fy = y / p, ix = Math.floor(fx), iy = Math.floor(fy), k = iy * nx + ix;
      const tx = lisse(fx - ix), ty = lisse(fy - iy);
      s += a * ((v[k] * (1 - tx) + v[k + 1] * tx) * (1 - ty) + (v[k + nx] * (1 - tx) + v[k + nx + 1] * tx) * ty);
    }
    return s / total;
  };
}
