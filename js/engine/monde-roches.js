import { DATA } from './catalog.js';

/* ---------- les rochers : leur catalogue (data/monde.json ROCHES) ----------

   Les rochers, galets et coquillages que l'île pose (js/engine/ile/catalogue.js, scene.js) et que la scène dessine
   (scripts/carte/roches.py : assets/roches.png, roches.json). Leur tirage dans le grand monde d'avant l'île
   (docs/historique/grand-monde.md, fiche 5c : les falaises en relief, l'épave…) est retiré (lot 1b du ménage). */

export const ROCHES = DATA.ROCHES;
export const SORTES_ROCHES = ROCHES.SORTES;
export const SORTE_ROCHE = Object.fromEntries(SORTES_ROCHES.map((s, k) => [s.nom, k]));
