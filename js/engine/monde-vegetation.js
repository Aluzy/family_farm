import { DATA } from './catalog.js';

/* ---------- la végétation : son catalogue (data/monde.json VEGETATION) ----------

   Les arbres, buissons et plantes que l'île pose (js/engine/ile/catalogue.js, scene.js) et que la scène dessine
   (scripts/carte/vegetation.py : assets/vegetation.png, vegetation.json, une liste d'images par sorte, dans l'ordre
   des variantes). Leur tirage dans le grand monde d'avant l'île (docs/historique/grand-monde.md, fiche 5b) est retiré (lot 1b
   du ménage). */

export const VEGETATION = DATA.VEGETATION;
export const SORTES = VEGETATION.SORTES;
// le code de chaque sorte (SORTE.feuillu : 0…)
export const SORTE = Object.fromEntries(SORTES.map((s, k) => [s.nom, k]));
