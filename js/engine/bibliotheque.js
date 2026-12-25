import { DATA } from './catalog.js';
import { CATEGORIES } from './encyclopedie.js';
import { sortePosee } from './etage.js';
import { countItem, takeItem } from './inventory.js';

/* ==========================================================================
   Les livres et la bibliothèque (docs/jeu.md § 10 ; data/items.json BIBLIOTHEQUE)
   Un livre par catégorie de l'encyclopédie, fabriqué à l'Atelier avec du papier. Un appui sur une bibliothèque posée
   (BIBLIOTHEQUE.MEUBLES) y range les livres du sac et des coffres à portée (un exemplaire de chaque : un second reste
   où il est) ; on ne lit que les livres rangés : la catégorie de l'encyclopédie qu'ils racontent.
   state.bibliotheque = { livres: [catégorie…] } (dans l'ordre où ils ont été rangés) ; absent : rien de rangé.
   ========================================================================== */

const B = () => DATA.BIBLIOTHEQUE;

/**
 * Les livres du jeu, dans l'ordre des catégories de l'encyclopédie : [{ categorie, objet, couleur, dos, nom, icone }].
 */
export function livresDuJeu() {
  return CATEGORIES.filter((c) => B().LIVRES[c.id]).map((c) => {
    const L = B().LIVRES[c.id];
    return { categorie: c.id, objet: L.objet, couleur: L.couleur, dos: L.dos || c.nom, nom: c.nom, icone: c.icone };
  });
}

/**
 * Les catégories des livres rangés (dans l'ordre où ils l'ont été).
 * @param {object} state
 * @returns {string[]}
 */
export function livresRanges(state) {
  const b = state && state.bibliotheque;
  return b && Array.isArray(b.livres) ? b.livres.filter((c) => B().LIVRES[c]) : [];
}

/** Le livre de cette catégorie est-il rangé (et donc lisible) ? */
export function livreRange(state, categorie) {
  return livresRanges(state).includes(categorie);
}

/** Une bibliothèque est-elle posée (en bas ou à un étage) ? */
export function bibliothequePosee(state) {
  return B().MEUBLES.some((m) => sortePosee(state, m));
}

/** Le meuble `sorte` est-il une bibliothèque (son appui ouvre ses étagères) ? */
export function estBibliotheque(sorte) {
  return B().MEUBLES.includes(sorte);
}

/**
 * Range dans la bibliothèque les livres du sac et des coffres à portée qui n'y sont pas encore (un de chaque).
 * Renvoie les catégories rangées.
 * @param {object} state
 * @returns {string[]}
 */
export function rangerLivres(state) {
  const deja = new Set(livresRanges(state));
  const ranges = [];
  for (const L of livresDuJeu()) {
    if (deja.has(L.categorie) || countItem(state, L.objet) < 1) continue;
    if (takeItem(state, L.objet, 1) !== 1) continue;
    ranges.push(L.categorie);
  }
  if (ranges.length) state.bibliotheque = { livres: [...livresRanges(state), ...ranges] };
  return ranges;
}
