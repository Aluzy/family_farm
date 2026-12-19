import { farmTerrain } from './terrain.js';

/* ---------- le monde en ligne : ses gestes du port et son poids (docs/jeu.md) ----------

   L'île partagée est toute la ferme (son rectangle couvre l'île) : la frontière d'avant (E-8 : refuser un geste qui
   vise hors de la ferme ; I9b : sauf les gestes du dehors) ne refuse plus rien et est retirée.

   I9c (le port et la caisse en ligne) : la vente au port (port.vendre) porte la case du personnage (`case`, que la page
   donne) ; le monde la compare à la dernière position relayée du joueur (worker/src/monde.mjs), et le moteur vérifie
   ensuite la distance au comptoir (port.js portOuvert : PORT.PORTEE). */

// I9c : les commandes du port (commandes.js ; elles portent `case`).
export const COMMANDES_DU_PORT = Object.freeze(['port.vendre']);

// I9f : ce que pèse la partie d'un monde (en octets de JSON) : { partie, dehors } ; dehors, ce qui a été pris sur l'île
// et quand cela revient (state.monde.pris). Le plafond est VILLAGE.EN_LIGNE (PARTIE_KO, DEHORS_KO) ; ce qui se tire de la
// graine n'y est jamais.
export function poidsDuMonde(state) {
  const taille = (v) => (v === undefined ? 0 : JSON.stringify(v).length);
  return { partie: taille(state), dehors: taille(state.monde && state.monde.pris) };
}

// La case `c` est-elle sur l'île ?
export function caseSurLIle(state, c) {
  const T = farmTerrain(state);
  return Number.isInteger(c) && c >= 0 && c < T.LARGEUR * T.HAUTEUR;
}
