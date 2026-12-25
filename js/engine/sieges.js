/* js/engine/sieges.js — les sièges (docs/jeu.md § 8.4) : tout ce où l'on s'assoit, chaises, tabourets, fauteuils, bancs et
   canapés, avec ses places côte à côte (data/recipes.json, ATELIER.BLOCS[].siege). La carte sait où poser chacun :
   js/carte/ferme/config.js `sieges`, js/carte/ferme/sieges.js. */

import { DATA } from './catalog.js';

/** Combien de places a le bloc `sorte` (0 : on ne s'y assoit pas). @param {string} sorte */
export const placesAssises = (sorte) => Number((DATA.ATELIER.BLOCS[sorte] || {}).siege) || 0;

/** Les sortes de sièges. */
export const SIEGES = new Set(Object.keys(DATA.ATELIER.BLOCS).filter((s) => placesAssises(s) > 0));
