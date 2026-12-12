/* ==========================================================================
   F24 : les étoiles à l'écran (docs/jeu.md § 5.3 ; le moteur : js/engine/etoiles.js). Un objet noté garde une seule
   case dans le sac et les coffres ; un petit badge dit sa meilleure note, et sa fiche (ou sa case choisie au coffre)
   ouvre sa sous-pile : combien de chaque note, et ce qu'une unité se vend.
   ========================================================================== */
import { estNote, parNote, prixNoteExact } from '../engine/etoiles.js';
import { sellPrice } from '../engine/market.js';
import { DATA } from '../engine/catalog.js';
import { state } from './store.js';

const NOMS = ['une étoile', 'deux étoiles', 'trois étoiles', 'l’étoile violette'];

/**
 * Les étoiles d'une note : 1 à 3 dorées, la 4e une seule violette (le dessin ⭐ du niveau du joueur, teinté en CSS).
 * @param {number} n
 */
export function etoilesHtml(n) {
  const e = Math.max(1, Math.min(4, Math.floor(n) || 1));
  return `<span class="etoiles e${e}" role="img" aria-label="${NOMS[e - 1]}">${e === 4 ? '⭐' : '⭐'.repeat(e)}</span>`;
}

/**
 * Le badge d'une case : sa meilleure note (rien pour un objet sans note, ou tout à une étoile).
 * @param {string} item
 * @param {Array<{ qty: number, etoiles?: number }>} lots
 */
export function badgeEtoiles(item, lots) {
  if (!estNote(item)) return '';
  const n = parNote(lots);
  let best = 0;
  for (let i = n.length - 1; i >= 0; i--)
    if (n[i] > 0) {
      best = i + 1;
      break;
    }
  if (best < 2) return '';
  const plusieurs = n.filter((q) => q > 0).length > 1;
  return `<span class="inv-slot-etoiles${plusieurs ? ' mele' : ''}" aria-hidden="true">${etoilesHtml(best)}</span>`;
}

/**
 * La sous-pile d'un objet noté : une ligne par note présente, sa quantité et le prix d'une unité au port.
 * @param {string} item
 * @param {Array<{ qty: number, etoiles?: number }>} lots
 */
export function sousPileHtml(item, lots) {
  if (!estNote(item)) return '';
  const n = parNote(lots);
  if (!n.some((q) => q > 0)) return '';
  const def = DATA.OBJETS[item];
  const prix = def && !def.invendable ? sellPrice(item, state) : 0;
  const lignes = n
    .map((q, i) =>
      q > 0
        ? `<li class="sous-pile-note"><span class="item-icon" aria-hidden="true">${def.icone}</span>${etoilesHtml(i + 1)}<span class="num">× ${q}</span>${
            prix > 0
              ? `<span class="muted">${prixNoteExact(prix, i + 1).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} 💰 l’unité</span>`
              : ''
          }</li>`
        : '',
    )
    .join('');
  return `<ul class="sous-pile" aria-label="Par note">${lignes}</ul>`;
}
