/* ==========================================================================
   La plage sur tout le tour de l'île (docs/jeu.md § 2.2, data/ile.json PLAGES.MIN) pour une partie d'avant : une
   île générée avant ce tour avait des côtes d'herbe ou de forêt jusqu'à l'eau. Au chargement (jeu.js
   ileDeLaPartie), la terre libre à moins de MIN cases de la mer devient du sable, une fois (l'île le note :
   ile.plageTour, sauvé avec elle).

   La terre libre : ni un bloc, ni un sol posé (pavé…), ni une parcelle, ni ce qui est posé dessus, ni les abords du
   port ; une plante ou une roche qui s'y trouve reste (rien n'est pris au joueur), et l'herbe haute aussi.

   Les espèces de la plage venues après (AJOUTS : le cocotier, la noix de coco tombée) sont semées de même sur le
   sable libre d'une île d'avant, une fois (ile.cocotiers) : autant qu'une île neuve en a (leur densité sur le sable,
   data/ile.json PLACEMENTS ; au moins leur minimum), sur des cases tirées de la graine de l'île, l'écart des arbres
   gardé.
   ========================================================================== */

import { catalogue } from './catalogue.js';
import { distanceAux } from './grille.js';
import { prng } from './hasard.js';
import { auLarge, noterCaseChangee, poserObjet } from './vie.js';
import { BIOME, REGLAGES, SOL, SOL_BIOME } from './reglages.js';
import { interditAuRivage } from './rivage.js';

// (les espèces de la plage venues après les premières îles)
const AJOUTS = ['cocotier', 'noix_coco'];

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

// Une case libre pour une plante de taille f : rien dans l'écart d'un arbre (ni arbre ni buisson autour d'un arbre).
function placeLibre(ile, i, f, cat) {
  const n = ile.n;
  const x = i % n;
  const y = (i - x) / n;
  const r = f.bloque ? Math.max(1, f.ecart) : 0;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const vx = x + dx;
      const vy = y + dy;
      if (vx < 0 || vy < 0 || vx >= n || vy >= n) return false;
      const o = ile.objet[vy * n + vx];
      if ((dx || dy) && o && cat.fiches[o - 1].bloque) return false;
    }
  }
  return true;
}

/**
 * Sème les espèces de la plage venues après (AJOUTS) sur le sable libre d'une île d'avant. Renvoie { espèce : pieds }.
 * @param {import('./vie.js').Ile} ile
 * @param {object} state
 * @returns {Record<string, number>}
 */
export function semerAjoutsDeLaPlage(ile, state, cat = catalogue()) {
  const n = ile.n;
  const prises = casesOccupees(state);
  const sable = [];
  for (let i = 0; i < n * n; i++) {
    if (ile.sol[i] === SOL.sable && !ile.objet[i] && !ile.bloque[i] && !prises.has(i) && !auLarge(i)) sable.push(i);
  }
  const E = REGLAGES.ESPECES;
  const poses = {};
  for (const id of AJOUTS) {
    const f = cat.parId.get(id);
    if (!f) continue;
    const densite = E.PLACEMENTS.partout.plage.sable[id] ?? 0;
    const min = (E.EXCEPTIONS[id] && E.EXCEPTIONS[id].min) ?? E.PAR_FAMILLE[f.famille].min ?? 0;
    const voulus = Math.max(min, Math.round(densite * sable.length));
    // (les cases du sable dans un ordre tiré de la graine : toujours les mêmes pour une île)
    const alea = prng(ile.graine, `ajout/${id}`);
    const ordre = sable.map((i) => [alea(), i]).sort((a, b) => a[0] - b[0]);
    let k = 0;
    for (const [, i] of ordre) {
      if (k >= voulus) break;
      if (ile.objet[i] || !placeLibre(ile, i, f, cat)) continue;
      if (interditAuRivage(f, i, n, (j) => SOL_BIOME[ile.sol[j]])) continue;
      if (poserObjet(ile, i, f.numero, f.stades - 1, 0, cat).ok) k++;
    }
    poses[id] = k;
  }
  return poses;
}
