/* ==========================================================================
   Les compétences (docs/jeu.md § 16, F20 lot c) : huit, pour le joueur et pour chaque villageois (agriculture,
   cueillette, minage, bûcheronnage, pêche, élevage, manufacture, cuisine), chacune ses niveaux de 1 à 10
   (COMPETENCES.SEUILS : les points cumulés de chaque niveau).
   - Les points : un par geste de la compétence (exercer : le joueur, à chacun de ses gestes, semis et récoltes
     compris ; un villageois, à chaque action de son métier : taches.js, COMPETENCES.LISTE.<c>.taches).
   - Les niveaux d'ACTIONS (3 et 7) : une action de plus par jour pour ses gestes (le joueur : aux outils de la
     compétence, gestes.js ; un villageois : à son matin, taches.js servicesDuJour).
   - Les niveaux de PRODUIT (5 et 9) : un de plus par geste qui produit (produitDuGeste).
   - Le niveau 10, le maître (COMPETENCES.LISTE.<c>.MAITRE) : minage, cinq minerais de plus au rocher qui se brise ;
     bûcheronnage, cinq bois de plus à l'arbre qui tombe ; pêche, une touche à chaque lancer, en deux secondes au plus ;
     cuisine et manufacture, une préparation sur cinq en double ; cueillette, trois de plus par cueillette ;
     agriculture, cinq de plus par récolte ; élevage, cinq de plus à chaque ramassage d'œufs, de lait ou de laine.
   La partie : state.competences = { pts: { <c>: points }, suites: { <c>: préparations depuis le dernier double } }
   (le joueur ; en ligne, celles de chaque compte : temps-monde.js avecActeur) ; v.competences, de même, pour un
   villageois (taches.js commeLeJoueur les pose dans state.competences le temps de son geste).
   ========================================================================== */
import { DATA } from './catalog.js';

const C = () => DATA.COMPETENCES;
const objet = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const entier = (n) => Math.max(0, Math.floor(Number(n) || 0));

/** Les compétences, dans l'ordre. */
export const listeCompetences = () => Object.keys(C().LISTE);

/**
 * Les compétences du porteur `o` (la partie : state.competences ; un villageois : v.competences), créées au besoin.
 * @param {object} o
 */
export function competencesDe(o) {
  if (!objet(o.competences)) o.competences = { pts: {}, suites: {} };
  const c = o.competences;
  if (!objet(c.pts)) c.pts = {};
  if (!objet(c.suites)) c.suites = {};
  return c;
}

/**
 * Le niveau d'une compétence d'après ses points (1 à 10).
 * @param {number} pts
 */
export function niveauDesPoints(pts) {
  const S = C().SEUILS;
  let n = 1;
  while (n < S.length && pts >= S[n]) n++;
  return n;
}

/**
 * Le niveau de la compétence `k` du porteur `o` (1 sans compétences).
 * @param {object} o
 * @param {string} k
 */
export function niveauCompetence(o, k) {
  return niveauDesPoints(entier(o && objet(o.competences) && objet(o.competences.pts) ? o.competences.pts[k] : 0));
}

/**
 * Un geste de la compétence `k` : un point (n points).
 * @param {object} o
 * @param {string} k
 * @param {number} [n]
 */
export function exercer(o, k, n = 1) {
  if (!o || !C().LISTE[k] || !(n > 0)) return;
  const c = competencesDe(o);
  c.pts[k] = entier(c.pts[k]) + Math.floor(n);
}

// Combien des niveaux `liste` le porteur a atteints dans `k`.
const atteints = (o, k, liste) => {
  const n = niveauCompetence(o, k);
  return (liste || []).filter((x) => n >= x).length;
};

/**
 * Un geste « automatique » (auto : une automatisation, ou un villageois qui fait le geste du joueur) compte-t-il
 * pour les compétences ? Oui pour un villageois au travail (taches.js commeLeJoueur pose les siennes, marquées
 * auTravail), non pour une automatisation.
 * @param {object} state
 * @param {boolean} auto
 */
export function savoirDuGeste(state, auto) {
  return !auto || !!(state && objet(state.competences) && state.competences.auTravail);
}

/**
 * Les actions de plus par jour de la compétence `k` (ses niveaux d'ACTIONS atteints).
 * @param {object} o
 * @param {string} k
 */
export function actionsDeCompetence(o, k) {
  return k ? atteints(o, k, C().ACTIONS) : 0;
}

/**
 * Ce que chaque geste qui produit de la compétence `k` donne de plus (ses niveaux de PRODUIT atteints).
 * @param {object} o
 * @param {string} k
 */
export function produitDeCompetence(o, k) {
  return k ? atteints(o, k, C().PRODUIT) : 0;
}

/**
 * Le maître de `k` (le dernier niveau) : son bonus (COMPETENCES.LISTE.<k>.MAITRE), ou null.
 * @param {object} o
 * @param {string} k
 */
export function maitrise(o, k) {
  const def = C().LISTE[k];
  return def && niveauCompetence(o, k) >= C().SEUILS.length ? def.MAITRE || null : null;
}

/**
 * Ce qu'un geste de `k` donne de plus à `items` ({ objet: n }), sur son premier objet : un par niveau de PRODUIT
 * atteint, et (`fin` : la récolte, l'arbre qui tombe, le rocher qui se brise, la cueillette, le ramassage des bêtes)
 * le bonus du maître (MAITRE.fin), sur `objetMaitre` s'il est donné (le minerai du rocher). Change `items`, le rend.
 * @param {object} o
 * @param {string} k
 * @param {object} items
 * @param {{ fin?: boolean, objetMaitre?: string }} [opt]
 */
export function produitDuGeste(o, k, items, { fin = false, objetMaitre = null } = {}) {
  const premier = Object.keys(items).find((x) => items[x] > 0);
  if (!premier) return items;
  const plus = produitDeCompetence(o, k);
  if (plus) items[premier] += plus;
  const M = maitrise(o, k);
  if (fin && M && M.fin > 0) {
    const cible = objetMaitre || premier;
    items[cible] = (items[cible] || 0) + M.fin;
  }
  return items;
}

/**
 * Une préparation de `k` (cuisine, manufacture) : le maître en fait une sur MAITRE.double en double. → true si
 * celle-ci sort en double (le compte repart).
 * @param {object} o
 * @param {string} k
 */
export function preparationEnDouble(o, k) {
  const M = maitrise(o, k);
  if (!M || !(M.double > 0)) return false;
  const c = competencesDe(o);
  c.suites[k] = entier(c.suites[k]) + 1;
  if (c.suites[k] < M.double) return false;
  c.suites[k] = 0;
  return true;
}

/**
 * La compétence d'un geste du joueur (« recolter » → « agriculture », levels.js gainActionXp), ou null.
 * @param {string} action
 */
export function competenceDuGeste(action) {
  return listeCompetences().find((k) => (C().LISTE[k].gestes || []).includes(action)) || null;
}

/**
 * La compétence d'un outil des gestes (« houe » → « agriculture »), ou null.
 * @param {string} outil
 */
export function competenceDeLOutil(outil) {
  return listeCompetences().find((k) => (C().LISTE[k].outils || []).includes(outil)) || null;
}

/**
 * La compétence d'une tâche de villageois (« bois » → « bucheronnage »), ou null (la tournée du port).
 * @param {string} tache
 * @param {boolean} [commerce] une tâche de commerce : la manufacture
 */
export function competenceDeLaTache(tache, commerce = false) {
  const cle = commerce ? 'commerce' : tache;
  return listeCompetences().find((k) => (C().LISTE[k].taches || []).includes(cle)) || null;
}

/**
 * Pour une fiche : [{ id, nom, icone, niveau, pts, debut, fin (null au dernier niveau) }].
 * @param {object} o
 */
export function ficheCompetences(o) {
  const S = C().SEUILS;
  return listeCompetences().map((k) => {
    const def = C().LISTE[k],
      pts = entier(o && objet(o.competences) && objet(o.competences.pts) ? o.competences.pts[k] : 0);
    const niveau = niveauDesPoints(pts);
    return {
      id: k,
      nom: def.nom,
      icone: def.icone,
      niveau,
      pts,
      debut: S[niveau - 1],
      fin: niveau < S.length ? S[niveau] : null,
    };
  });
}
