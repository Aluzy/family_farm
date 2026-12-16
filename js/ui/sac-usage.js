import { safeStorageGet, safeStorageSet } from './storage.js';

/* ---------- les objets épinglés en tête du sac (js/ui/sac.js ; docs/jeu.md F21) ----------
   Un réglage de l'appareil (localStorage), comme la position du personnage : il ne change pas la partie. (La clé
   garde son nom d'avant : la roue du sac, où les épinglés étaient des raccourcis.) */

const CLE = 'ferme-sac-roue';

/** @returns {{ epingles: string[] }} */
function reglagesSac() {
  try {
    const r = JSON.parse(safeStorageGet(CLE) || '{}');
    return { epingles: Array.isArray(r.epingles) ? r.epingles.filter((x) => typeof x === 'string') : [] };
  } catch (e) {
    return { epingles: [] };
  }
}

/**
 * Épingle `item` en tête du sac, ou l'en retire. → true s'il est maintenant épinglé.
 * @param {string} item
 */
export function basculerEpingle(item) {
  const r = reglagesSac();
  const avant = r.epingles.includes(item);
  r.epingles = avant ? r.epingles.filter((k) => k !== item) : [item, ...r.epingles];
  safeStorageSet(CLE, JSON.stringify(r));
  return !avant;
}

/** @param {string} item */
export const estEpingle = (item) => reglagesSac().epingles.includes(item);
