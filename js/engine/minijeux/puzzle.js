/* ---------- Le Défi puzzle (docs/jeu.md « les mini-jeux ») ----------
   Une vue du village (MINIJEUX.PUZZLE.IMAGES) découpée en cote × cote pièces, mélangées : aucune n'est à sa place.
   On échange deux pièces ; une pièce à sa place y reste (on ne la bouge plus). Une pièce mise à sa place vaut POINTS
   à qui l'y a mise. On joue tous en même temps (pas chacun son tour) : seul ; ensemble, sur un même puzzle, avant la
   fin du temps (TEMPS) ; en course (le mode « duel »), chacun le sien, le même mélange : le premier qui finit gagne
   (BONUS en plus) ; le temps écoulé, le plus de points gagne.

   La partie (`p`, une donnée pure, en JSON) : image (son rang dans IMAGES), cote, plateaux (un seul, ou un par joueur
   en course : pieces, la pièce à chaque place — elle est à sa place quand pieces[i] === i), course, coups (tous les
   échanges), coupsDe (ceux de chaque joueur). Rien n'est caché : la vue est la partie. */

import { DATA } from '../catalog.js';
import { hasard } from './memo.js';

const P = () => DATA.MINIJEUX.PUZZLE;

// (on joue tous en même temps : la salle ne fait pas de tours, salle.js)
export const simultane = true;

// Les pièces mélangées de `rnd` : un mélange où aucune pièce n'est à sa place.
function melange(n, rnd) {
  const pieces = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  // (une pièce restée à sa place s'échange avec sa voisine : elles ne le sont plus ni l'une ni l'autre)
  for (let i = 0; i < n; i++) {
    if (pieces[i] !== i) continue;
    const k = (i + 1) % n;
    [pieces[i], pieces[k]] = [pieces[k], pieces[i]];
  }
  return pieces;
}

// Une nouvelle partie au niveau `niveau` pour `joueurs` joueurs, en mode `mode`, tirée de `graine` : la vue, le
// mélange (le même pour tous en course).
export function nouvelle(graine, niveau, joueurs = 1, mode = 'solo') {
  const cote = P().COTES[niveau];
  const rnd = hasard(graine);
  const image = Math.floor(rnd() * P().IMAGES.length);
  const pieces = melange(cote * cote, rnd);
  const course = mode === 'duel';
  const n = course ? Math.max(1, joueurs) : 1;
  return {
    image,
    cote,
    course,
    plateaux: Array.from({ length: n }, () => ({ pieces: [...pieces] })),
    coups: 0,
    coupsDe: Array.from({ length: Math.max(1, joueurs) }, () => 0),
  };
}

// Le plateau où joue `joueur`.
export const plateauDe = (p, joueur) => p.plateaux[p.course ? joueur : 0];
// Les pièces à leur place d'un plateau.
export const posees = (pl) => pl.pieces.reduce((n, x, i) => n + (x === i ? 1 : 0), 0);
const fini = (pl) => pl.pieces.every((x, i) => x === i);

// Le joueur `joueur` (son rang dans la salle) échange les pièces des places `geste.a` et `geste.b`. → { ok, points,
// paires (les pièces mises à leur place), rejoue, fini } ou { ok: false, error }.
export function jouer(p, geste, joueur) {
  const pl = plateauDe(p, joueur);
  if (!pl) return { ok: false, error: 'Tu ne joues pas à cette partie.' };
  const n = pl.pieces.length;
  const a = geste && geste.a;
  const b = geste && geste.b;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= n || b >= n || a === b)
    return { ok: false, error: "Ces pièces n'existent pas." };
  if (pl.pieces[a] === a || pl.pieces[b] === b) return { ok: false, error: 'Cette pièce est déjà à sa place.' };
  [pl.pieces[a], pl.pieces[b]] = [pl.pieces[b], pl.pieces[a]];
  p.coups += 1;
  if (joueur >= 0 && joueur < p.coupsDe.length) p.coupsDe[joueur] += 1;
  const mises = (pl.pieces[a] === a ? 1 : 0) + (pl.pieces[b] === b ? 1 : 0);
  const fin = fini(pl);
  const points = mises * P().POINTS + (fin && p.course ? P().BONUS : 0);
  return { ok: true, points, paires: mises, rejoue: true, fini: fin };
}

// (rien ne se passe avec l'heure, ni quand le tour passe : on joue tous en même temps)
export const avancer = () => false;
export const passer = () => {};

// Le temps d'une partie à plusieurs (ensemble ou en course), en ms ; seul, il n'y en a pas.
export const tempsLimite = (niveau, mode) => (mode === 'solo' ? 0 : (P().TEMPS[niveau] || 0) * 1000);

// Ce que voient les joueurs : tout (il n'y a rien de caché).
export function vue(p) {
  return {
    image: p.image,
    cote: p.cote,
    course: p.course,
    plateaux: p.plateaux.map((pl) => ({ pieces: [...pl.pieces] })),
    coups: p.coups,
    coupsDe: [...p.coupsDe],
  };
}
