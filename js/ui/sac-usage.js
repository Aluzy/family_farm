import { countSac } from '../engine/inventory.js';
import { safeStorageGet, safeStorageSet } from './storage.js';

/* ---------- ce que le joueur a utilisé de son sac (la roue du sac, js/ui/sac.js ; docs/jeu.md F21) ----------
   Les raccourcis de la roue : les objets épinglés d'abord, puis les derniers utilisés (un objet est « utilisé » quand
   une commande du joueur en ôte de son sac : manger, semer, bâtir, fabriquer, déposer…). Un réglage de l'appareil
   (localStorage), comme la position du personnage : il ne change pas la partie. */

const CLE = 'ferme-sac-roue';
const MAX_RECENTS = 12;

/** @returns {{ recents: string[], epingles: string[] }} */
export function reglagesSac() {
  try {
    const r = JSON.parse(safeStorageGet(CLE) || '{}');
    const liste = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string') : []);
    return { recents: liste(r.recents), epingles: liste(r.epingles) };
  } catch (e) {
    return { recents: [], epingles: [] };
  }
}

/** @param {{ recents: string[], epingles: string[] }} r */
function garder(r) {
  safeStorageSet(CLE, JSON.stringify(r));
}

/**
 * Ce que tient le sac, objet par objet, avant une commande.
 * @param {object} state
 * @returns {Record<string, number>}
 */
export function photoSac(state) {
  const out = {};
  for (const k of Object.keys((state && state.inventaire) || {})) out[k] = countSac(state, k);
  return out;
}

/**
 * Après une commande : les objets dont le sac a perdu des unités passent en tête des derniers utilisés.
 * @param {object} state
 * @param {Record<string, number>} avant
 */
export function noterUsage(state, avant) {
  const pris = Object.keys(avant).filter((k) => countSac(state, k) < avant[k]);
  if (!pris.length) return;
  const r = reglagesSac();
  r.recents = [...pris, ...r.recents.filter((k) => !pris.includes(k))].slice(0, MAX_RECENTS);
  garder(r);
}

/**
 * Épingle `item` à la roue du sac, ou l'en retire. → true s'il est maintenant épinglé.
 * @param {string} item
 */
export function basculerEpingle(item) {
  const r = reglagesSac();
  const avant = r.epingles.includes(item);
  r.epingles = avant ? r.epingles.filter((k) => k !== item) : [item, ...r.epingles];
  garder(r);
  return !avant;
}

/** @param {string} item */
export const estEpingle = (item) => reglagesSac().epingles.includes(item);

/**
 * Les `n` raccourcis de la roue : les épinglés que le sac contient, puis les derniers utilisés, puis les plus grosses
 * piles du sac.
 * @param {object} state
 * @param {number} n
 * @returns {string[]}
 */
export function raccourcisSac(state, n) {
  const r = reglagesSac();
  const dans = (k) => countSac(state, k) > 0;
  const out = [];
  const ajouter = (k) => {
    if (out.length < n && dans(k) && !out.includes(k)) out.push(k);
  };
  for (const k of r.epingles) ajouter(k);
  for (const k of r.recents) ajouter(k);
  const piles = Object.keys((state && state.inventaire) || {})
    .filter(dans)
    .sort((a, b) => countSac(state, b) - countSac(state, a) || a.localeCompare(b));
  for (const k of piles) ajouter(k);
  return out;
}
