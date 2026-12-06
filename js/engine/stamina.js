import { gestesRestants, outilDuGeste, peutFaireGeste, faireGeste } from './ile/gestes.js';

/* ---------- les gestes du personnage (F20 ; avant : l'énergie, version 1.8) ----------

   L'énergie en points (state.energie, la jauge, son coût par geste, son réveil, l'endurance) a laissé la place aux
   gestes du jour, par outil (js/engine/ile/gestes.js). Ce module garde les quatre portes par où passent tous les
   gestes du jeu (canAfford, spendEnergy, actionsLeft, actionCost) : un geste qui coûte (PERSONNAGE.GESTES.ACTIONS)
   prend un geste à son outil ; les autres ne coûtent rien. */

// Le refus d'un geste épuisé (les écrans le comparent : un seul texte).
export const TIRED = 'Plus de gestes avec cet outil aujourd\'hui : un repas les relance.';

// Ce que coûte le geste `action` : 1 geste (de son outil) ou 0. La qualité de l'outil élargit le geste sans le
// renchérir : `n` (l'ancien multiplicateur d'énergie) est ignoré.
export function actionCost(state, action) {
  return outilDuGeste(action) ? 1 : 0;
}

// Le personnage peut-il faire ce geste ?
export function canAfford(state, action) {
  return peutFaireGeste(state, action);
}

// Le geste est fait : un geste de moins à son outil (à appeler une fois le geste fait).
export function spendEnergy(state, action) {
  faireGeste(state, action);
}

// Combien de fois le geste peut encore être fait aujourd'hui (Infinity : il ne coûte rien).
export function actionsLeft(state, action) {
  const o = outilDuGeste(action);
  return o ? gestesRestants(state, o) : Infinity;
}
