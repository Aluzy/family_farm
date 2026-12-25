/* ---------- Le Mémo du village (docs/jeu.md « les mini-jeux ») ----------
   Des cartes face cachée, chacune un dessin du jeu (MINIJEUX.MEMO.DESSINS), deux fois chacun. À son tour, on en
   retourne deux : la même, la paire est à soi et on rejoue ; deux différentes restent visibles un moment
   (CACHE_MS), puis se retournent, et le tour passe. Une paire vaut POINTS, et SERIE de plus par paire trouvée
   d'affilée (dès la deuxième).

   La partie (`p`, une donnée pure, en JSON) : cartes (le dessin de chaque carte, son rang dans DESSINS), trouvee
   (pour chaque carte, le joueur qui l'a trouvée, ou -1), ouvertes (une ou deux cartes retournées), cacherA (l'heure
   où deux cartes différentes se retournent, ou null), coups (les paires de cartes retournées), serie (les paires
   d'affilée du joueur dont c'est le tour). Ce que voient les joueurs (vue) ne dit jamais le dessin d'une carte
   cachée : à plusieurs, c'est le monde qui tient la partie (worker/src/monde.mjs). */

import { DATA } from '../catalog.js';

const MEMO = () => DATA.MINIJEUX.MEMO;

// (un tirage pseudo-aléatoire de graine fixe, Mulberry32 : la même graine, la même donne)
export function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Une nouvelle partie au niveau `niveau`, la donne tirée de `graine` : les dessins tirés parmi DESSINS, chacun deux
// fois, mélangés.
export function nouvelle(graine, niveau) {
  const n = MEMO().CARTES[niveau];
  const rnd = hasard(graine);
  const dessins = MEMO().DESSINS.map((_, k) => k);
  for (let i = dessins.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [dessins[i], dessins[j]] = [dessins[j], dessins[i]];
  }
  const cartes = [];
  for (let k = 0; k < n / 2; k++) cartes.push(dessins[k], dessins[k]);
  for (let i = cartes.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [cartes[i], cartes[j]] = [cartes[j], cartes[i]];
  }
  return { cartes, trouvee: cartes.map(() => -1), ouvertes: [], cacherA: null, coups: 0, serie: 0 };
}

// Toutes les paires sont-elles trouvées ?
export const finie = (p) => p.trouvee.every((x) => x >= 0);

// Le joueur `joueur` (son rang dans la salle) retourne la carte `geste.carte` à l'heure `t`. → { ok, paire, points,
// rejoue, fini } ou { ok: false, error }.
export function jouer(p, geste, joueur, t) {
  const i = geste && geste.carte;
  if (p.cacherA !== null) return { ok: false, error: 'Attends que les deux cartes se retournent.' };
  if (!Number.isInteger(i) || i < 0 || i >= p.cartes.length) return { ok: false, error: "Cette carte n'existe pas." };
  if (p.trouvee[i] >= 0 || p.ouvertes.includes(i)) return { ok: false, error: 'Cette carte est déjà retournée.' };
  p.ouvertes.push(i);
  if (p.ouvertes.length < 2) return { ok: true, paire: false, points: 0, rejoue: true, fini: false };
  p.coups += 1;
  const [a, b] = p.ouvertes;
  if (p.cartes[a] === p.cartes[b]) {
    p.trouvee[a] = joueur;
    p.trouvee[b] = joueur;
    p.ouvertes = [];
    p.serie += 1;
    const points = MEMO().POINTS + (p.serie > 1 ? MEMO().SERIE * (p.serie - 1) : 0);
    return { ok: true, paire: true, points, rejoue: true, fini: finie(p) };
  }
  p.cacherA = t + MEMO().CACHE_MS;
  p.serie = 0;
  return { ok: true, paire: false, points: 0, rejoue: false, fini: false };
}

// L'heure passe : deux cartes différentes se retournent à leur heure. → true si le tour est fini (il passe).
export function avancer(p, t) {
  if (p.cacherA === null || t < p.cacherA) return false;
  p.ouvertes = [];
  p.cacherA = null;
  return true;
}

// Le tour passe (le temps d'un tour écoulé, ou le joueur parti) : une carte seule retournée se recache.
export function passer(p) {
  p.ouvertes = [];
  p.cacherA = null;
  p.serie = 0;
}

// Le temps d'une partie ensemble (mode « coop »), en ms.
export const tempsCoop = (niveau) => (MEMO().TEMPS_COOP[niveau] || 0) * 1000;
// Le temps limite d'une partie en mode `mode` (ensemble seulement), en ms ; 0 : pas de limite.
export const tempsLimite = (niveau, mode) => (mode === 'coop' ? tempsCoop(niveau) : 0);

// Ce que voient les joueurs : pour chaque carte, son dessin si elle est retournée ou trouvée (et qui l'a trouvée),
// sinon rien.
export function vue(p) {
  return {
    cartes: p.cartes.map((k, i) => (p.trouvee[i] >= 0 || p.ouvertes.includes(i) ? { k, par: p.trouvee[i] } : null)),
    ouvertes: [...p.ouvertes],
    cacherA: p.cacherA,
    coups: p.coups,
    serie: p.serie,
  };
}
