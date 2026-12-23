/* mouvements.js — le registre des transferts d'argent sur l'île, pour le labo du village (scripts/labo-village.mjs).
 *
 * Chaque endroit du moteur où une bourse change (celle du joueur, d'un villageois, du village) le dit ici :
 * noterTransfert(state, de, vers, montant, poste, objet). `de` et `vers` : 'joueur', 'village', l'id d'un villageois,
 * ou 'dehors' (le port, le bac, les touristes, un import : ce qui entre sur l'île ou en sort). `poste` : la raison, en
 * un mot (salaire, taxe, commun, comptoir, touriste, bac, import, coffre, meuble, matiere, commande, projet, don…).
 *
 * Sans écouteur (le jeu), rien ne se passe : pas d'état, pas de sauvegarde, pas de coût. Le labo s'abonne le temps
 * d'une simulation (suivreTransferts) et range chaque transfert par villageois et par poste.
 */

const ecouteurs = new Set();

/**
 * Écoute les transferts ; → la fonction qui arrête d'écouter.
 * @param {(state: object, t: { de: string, vers: string, montant: number, poste: string, objet: string|null }) => void} fn
 */
export function suivreTransferts(fn) {
  ecouteurs.add(fn);
  return () => ecouteurs.delete(fn);
}

/**
 * Un transfert de `montant` pièces, de `de` vers `vers`, pour `poste` (et l'objet, s'il y en a un).
 * @param {object} state
 * @param {string} de
 * @param {string} vers
 * @param {number} montant
 * @param {string} poste
 * @param {string|null} [objet]
 */
export function noterTransfert(state, de, vers, montant, poste, objet = null) {
  if (!ecouteurs.size || !(montant > 0)) return;
  const t = { de: String(de), vers: String(vers), montant: Math.round(montant), poste, objet };
  for (const fn of ecouteurs) fn(state, t);
}
