/* ==========================================================================
   L'asperseur (docs/jeu.md § 16, F9) : un bloc posé sur une tuile (ATELIER.BLOCS.asperseur, fabriqué à l'Atelier
   avec 3 lingots de platine) qui arrose chaque matin, tout seul, les 8 tuiles qui l'entourent : sans pompe, sans
   électricité, sans charge d'arrosoir. Il remplace l'arrosage automatique de l'arbre (le Réseau d'irrigation,
   l'Irrigation de la Serre). L'arrosage lui-même : js/engine/automation.js irrigate, à TEMPS.ARROSAGE_HEURE ; la
   scène fait tourner son bras (js/ui/stage.js sprinklers, js/carte/ferme/machines.js).
   ========================================================================== */
import { farmTerrain } from '../terrain.js';
import { memoEnLot, parBlocs } from '../blocs.js';

export const SORTE_ASPERSEUR = 'asperseur';

// Les 8 voisines d'une tuile ([dx, dy]).
const AUTOUR = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

/**
 * Les cases des asperseurs posés sur l'île, dans l'ordre des cases.
 * @param {object} state
 * @returns {number[]}
 */
export function asperseursPoses(state) {
  return parBlocs(state, 'asperseurs', () =>
    Object.entries(state.blocs || {})
      .filter(([, s]) => s === SORTE_ASPERSEUR)
      .map(([c]) => Number(c))
      .sort((a, b) => a - b),
  );
}

/**
 * Les tuiles qu'arrose l'asperseur posé sur `tile` : ses 8 voisines (sans passer d'un bord de l'île à l'autre).
 * @param {object} state
 * @param {number} tile
 * @returns {number[]}
 */
export function casesDeLAsperseur(state, tile) {
  const T = farmTerrain(state),
    W = T.LARGEUR,
    H = T.HAUTEUR;
  const x = tile % W,
    y = Math.floor(tile / W);
  return AUTOUR.filter(([dx, dy]) => x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H).map(
    ([dx, dy]) => (y + dy) * W + x + dx,
  );
}

/**
 * Toutes les tuiles arrosées par les asperseurs posés.
 * @param {object} state
 * @returns {Set<number>}
 */
export function casesArrosees(state) {
  return memoEnLot(state, 'casesAsperseurs', () => {
    const out = new Set();
    for (const t of asperseursPoses(state)) for (const c of casesDeLAsperseur(state, t)) out.add(c);
    return out;
  });
}

/**
 * La parcelle est-elle sous un asperseur ?
 * @param {object} state
 * @param {{ case?: number }} plot
 */
export function sousAsperseur(state, plot) {
  return Number.isInteger(plot.case) && casesArrosees(state).has(plot.case);
}
