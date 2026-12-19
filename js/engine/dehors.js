/* ==========================================================================
   L'effet du chemin (le chantier « l'île à bâtir », fiche I2 ; docs/jeu.md, D8).
   Les réglages : data/village.json (VILLAGE.CHEMIN).

   Sur une case de chemin (un bloc « chemin » posé : state.sols), on va VILLAGE.CHEMIN.VITESSE % plus vite
   (bonusChemin ; la page : js/ui/stage.js). L'île est toute la ferme : le dehors d'avant (le tronçon du port, les
   chemins posés hors de la ferme, gardés à part) est retiré.
   ========================================================================== */

import { DATA } from './catalog.js';

// Combien de fois plus vite sur un chemin (1 + VILLAGE.CHEMIN.VITESSE %).
export function bonusChemin() {
  const C = DATA.VILLAGE && DATA.VILLAGE.CHEMIN;
  return 1 + Math.max(0, (C && C.VITESSE) || 0) / 100;
}

// La case `t` est-elle un chemin posé ?
export function surChemin(state, t) {
  return Number.isInteger(t) && t >= 0 && !!(state.sols && state.sols[t] === 'chemin');
}

// La vitesse sur la case `t` (le bonus du chemin, ou 1).
export function vitesseSurCase(state, t) {
  return surChemin(state, t) ? bonusChemin() : 1;
}
