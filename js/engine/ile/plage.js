/* ==========================================================================
   La plage sur tout le tour de l'île (docs/jeu.md § 2.2, data/ile.json PLAGES.MIN) pour une partie d'avant : une
   île générée avant ce tour avait des côtes d'herbe ou de forêt jusqu'à l'eau. Au chargement (jeu.js
   ileDeLaPartie), la terre libre à moins de MIN cases de la mer devient du sable, une fois (l'île le note :
   ile.plageTour, sauvé avec elle).

   La terre libre : ni un bloc, ni un sol posé (pavé…), ni une parcelle, ni ce qui est posé dessus, ni les abords du
   port ; une plante ou une roche qui s'y trouve reste (rien n'est pris au joueur), et l'herbe haute aussi.
   ========================================================================== */

import { distanceAux } from './grille.js';
import { auLarge, noterCaseChangee } from './vie.js';
import { BIOME, REGLAGES, SOL, SOL_BIOME } from './reglages.js';

// (les abords du port : la place du port au plus grand, autour de sa culée)
const PORT_RAYON = 9;

/**
 * Les cases que le joueur occupe : les blocs, les sols posés, ce qui est posé dessus, les parcelles (potager, serre).
 * @param {object} state
 * @returns {Set<number>}
 */
function casesOccupees(state) {
  const prises = new Set();
  for (const champ of ['blocs', 'sols', 'blocsDessus']) {
    for (const t of Object.keys(state[champ] || {})) prises.add(Number(t));
  }
  for (const lieu of [state.potager, state.serre]) {
    for (const p of (lieu && lieu.parcelles) || []) if (Number.isInteger(p.case)) prises.add(p.case);
  }
  return prises;
}

/**
 * Pose la plage du tour de l'île sur une île d'avant : la terre libre (hors lac) à moins de PLAGES.MIN cases de la
 * mer devient du sable ; ses cases sont marquées (à repeindre, à sauver). Renvoie le nombre de cases changées.
 * @param {import('./vie.js').Ile} ile
 * @param {object} state
 * @returns {number}
 */
export function poserPlageDuTour(ile, state) {
  const n = ile.n;
  const mer = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) mer[i] = SOL_BIOME[ile.sol[i]] === BIOME.mer ? 1 : 0;
  const versMer = distanceAux(mer, n);
  const prises = casesOccupees(state);
  const port = state.portIle && Number.isInteger(state.portIle.case) ? state.portIle.case : -1;
  const [px, py] = [port % n, Math.floor(port / n)];
  let changees = 0;
  for (let i = 0; i < n * n; i++) {
    const b = SOL_BIOME[ile.sol[i]];
    if (b === BIOME.mer || b === BIOME.lac || b === BIOME.plage || versMer[i] > REGLAGES.PLAGES.MIN) continue;
    if (auLarge(i) || prises.has(i)) continue;
    if (port >= 0 && Math.max(Math.abs((i % n) - px), Math.abs(Math.floor(i / n) - py)) <= PORT_RAYON) continue;
    ile.sol[i] = SOL.sable;
    noterCaseChangee(ile, i, true);
    changees++;
  }
  if (changees) ile.solVersion = (ile.solVersion ?? 0) + 1;
  return changees;
}
