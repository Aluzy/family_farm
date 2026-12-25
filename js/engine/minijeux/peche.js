/* ---------- La Pêche au trésor (docs/jeu.md « les mini-jeux ») ----------
   Au port : des coins d'eau (MINIJEUX.PECHE.PLACES), chacun une zone (le bord, le large, le fond) où dorment des
   prises cachées (PAR_PLACE, tirées selon les poids de sa zone) et, ici ou là, des coffres (TRESORS). On lance sa
   ligne dans un coin ; la touche vient au bout d'un moment (ATTENTE_MS) ; on ferre à temps (FENETRE_MS) ; puis le
   combat : un curseur va et vient sur une jauge, on tire quand il est dans la zone verte ; assez de bons coups
   (TIRAGES, selon le rang de la prise) la remontent, trop de ratés (ECHAPPE) ou trop long (COMBAT_MS) la laissent
   filer (elle reste dans son coin). C'est un duel à deux (le mode « duel », JOUEURS) contre la montre : chacun sa
   ligne, dans les mêmes coins, en même temps ; à la fin du temps, les plus belles prises (le plus de points)
   gagnent. Seul, c'est l'entraînement : au moins OBJECTIF points au bout du temps.

   La partie (`p`, une donnée pure, en JSON) : niveau, h (l'état du tirage), places (zone, fond : les prises cachées,
   la prochaine en tête), lignes (une par joueur : etat libre | attente | combat, place, depuis, touche, prise, zone
   verte [debut, largeur], reussites, rates, dernier : ce qui vient d'arriver), prises (celles de chaque joueur),
   coups (les lancers), coffres (cachés au début), trouves. Ce que voient les joueurs (vue) ne dit jamais le fond d'un
   coin ; l'heure de la touche se voit (la page fait plonger le bouchon à temps).

   L'heure : `t`, celle de qui tient la partie (le monde, en ligne). Un geste porte `vu`, l'heure que la page voyait
   à l'appui (le curseur, la touche) : elle compte si elle n'a pas plus de TOLERANCE_MS de retard sur `t` (le
   trajet sur le réseau), sinon c'est `t`. */

import { DATA } from '../catalog.js';

const P = () => DATA.MINIJEUX.PECHE;
const ORDRE_ZONES = ['bord', 'large', 'fond'];

// (on joue tous en même temps : la salle ne fait pas de tours, salle.js ; le meilleur se garde aux points, gains.js)
export const simultane = true;
export const recordParPoints = true;
// (un duel à deux contre la montre — les plus belles prises gagnent —, ou seul pour s'entraîner : pas d'« ensemble »)
export const modes = ['solo', 'duel'];
export const joueursMax = () => P().JOUEURS;

// La prise `id` du codex (PRISES) : { id, nom, e, rang, points }, son nom et son icône pris au poisson du jeu.
export function prisePeche(id) {
  const x = P().PRISES.find((v) => v.id === id);
  if (!x) return null;
  const o = x.objet ? DATA.OBJETS[x.objet] : null;
  return { ...x, nom: x.nom || (o ? o.nom : id), e: x.e || (o ? o.icone : '🐟') };
}

// (un tirage Mulberry32 dont l'état est gardé dans la partie : la même graine, la même pêche)
function tirer(p) {
  p.h = (p.h + 0x6d2b79f5) >>> 0;
  let x = p.h;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

function auPoids(p, poids) {
  const ids = Object.keys(poids);
  const total = ids.reduce((s, k) => s + poids[k], 0);
  let r = tirer(p) * total;
  for (const k of ids) {
    r -= poids[k];
    if (r < 0) return k;
  }
  return ids[ids.length - 1];
}

const ligneLibre = (dernier = null) => ({
  etat: 'libre',
  place: -1,
  depuis: null,
  touche: null,
  prise: null,
  zone: null,
  reussites: 0,
  rates: 0,
  dernier,
});

// Une nouvelle partie au niveau `niveau` pour `joueurs` joueurs, tirée de `graine` : les coins, leurs prises, les
// coffres cachés.
export function nouvelle(graine, niveau, joueurs = 1) {
  const p = { niveau, h: graine >>> 0, places: [], lignes: [], prises: [], coups: 0, coffres: 0, trouves: 0 };
  const n = P().PLACES[niveau];
  for (let i = 0; i < n; i++) {
    const zone = ORDRE_ZONES[i % ORDRE_ZONES.length];
    const fond = [];
    for (let k = 0; k < P().PAR_PLACE; k++) fond.push(auPoids(p, P().ZONES[zone].POIDS));
    p.places.push({ zone, fond });
  }
  // (les coffres : au large ou au fond, à une place tirée dans le coin)
  const profonds = p.places.map((pl, i) => (pl.zone === 'bord' ? -1 : i)).filter((i) => i >= 0);
  const coins = profonds.length ? profonds : p.places.map((_, i) => i);
  for (let k = 0; k < P().TRESORS[niveau]; k++) {
    const pl = p.places[coins[Math.floor(tirer(p) * coins.length)]];
    pl.fond.splice(1 + Math.floor(tirer(p) * pl.fond.length), 0, 'coffre');
    p.coffres += 1;
  }
  for (let j = 0; j < Math.max(1, joueurs); j++) {
    p.lignes.push(ligneLibre());
    p.prises.push([]);
  }
  return p;
}

// La position du curseur (0 à 1) d'une ligne en combat à l'heure `t` : il va et vient en PERIODE ms (la ligne de
// la partie, ou celle de la vue, qui ne dit que le rang de la prise).
export function curseurPeche(ligne, t) {
  const rang = P().RANGS[ligne.rang || (prisePeche(ligne.prise) || {}).rang] || P().RANGS.commun;
  const per = rang.PERIODE;
  const phase = ((((t - ligne.depuis) % per) + per) % per) / per;
  return phase < 0.5 ? phase * 2 : 2 - phase * 2;
}

// (l'heure que la page voyait : pas avant `plancher`, ni plus de TOLERANCE_MS avant `t`, ni après)
function heureVue(geste, t, plancher = -Infinity) {
  const vu = geste && Number.isFinite(geste.vu) ? geste.vu : t;
  return Math.min(t, Math.max(vu, t - P().TOLERANCE_MS, plancher));
}

function nouvelleZone(p, ligne) {
  const rang = P().RANGS[prisePeche(ligne.prise).rang];
  const large = Math.min(0.9, rang.ZONE * (P().ZONE_NIVEAU[p.niveau] || 1));
  ligne.zone = [Math.round(tirer(p) * (1 - large) * 1000) / 1000, Math.round(large * 1000) / 1000];
}

// La prise s'échappe : elle retourne en tête de son coin.
function filer(p, ligne, t) {
  if (ligne.prise) p.places[ligne.place].fond.unshift(ligne.prise);
  Object.assign(ligne, ligneLibre({ quoi: 'filee', t }));
}

// Le joueur `joueur` (son rang dans la salle) fait `geste` à l'heure `t` : { a: 'lancer', place }, { a: 'ferrer',
// vu }, { a: 'tirer', vu }. → { ok, points, paires (1 : une prise remontée), fini } ou { ok: false, error }.
export function jouer(p, geste, joueur, t) {
  const ligne = p.lignes[joueur];
  if (!ligne) return { ok: false, error: 'Tu ne joues pas à cette partie.' };
  const a = geste && geste.a;
  if (a === 'lancer') {
    if (ligne.etat !== 'libre') return { ok: false, error: 'Ta ligne est déjà dans l’eau.' };
    const i = geste.place;
    if (!Number.isInteger(i) || i < 0 || i >= p.places.length) return { ok: false, error: "Ce coin n'existe pas." };
    if (!p.places[i].fond.length) return { ok: false, error: 'Plus rien ne mord ici : essaie un autre coin.' };
    const [d0, d1] = P().ATTENTE_MS;
    Object.assign(ligne, ligneLibre(), {
      etat: 'attente',
      place: i,
      depuis: t,
      touche: Math.round(t + d0 + tirer(p) * (d1 - d0)),
    });
    p.coups += 1;
    return { ok: true, points: 0 };
  }
  if (a === 'ferrer') {
    if (ligne.etat !== 'attente') return { ok: false, error: "Rien n'a mordu." };
    const vu = heureVue(geste, t, ligne.depuis);
    if (vu < ligne.touche) {
      Object.assign(ligne, ligneLibre({ quoi: 'tot', t }));
      return { ok: true, points: 0 };
    }
    if (vu > ligne.touche + P().FENETRE_MS[p.niveau]) {
      Object.assign(ligne, ligneLibre({ quoi: 'tard', t }));
      return { ok: true, points: 0 };
    }
    const fond = p.places[ligne.place].fond;
    if (!fond.length) {
      Object.assign(ligne, ligneLibre({ quoi: 'vide', t }));
      return { ok: true, points: 0 };
    }
    Object.assign(ligne, { etat: 'combat', prise: fond.shift(), depuis: t, reussites: 0, rates: 0, dernier: null });
    nouvelleZone(p, ligne);
    return { ok: true, points: 0 };
  }
  if (a === 'tirer') {
    if (ligne.etat !== 'combat') return { ok: false, error: 'Il n’y a rien au bout de ta ligne.' };
    const x = curseurPeche(ligne, heureVue(geste, t, ligne.depuis));
    const [z, l] = ligne.zone;
    if (x >= z && x <= z + l) {
      ligne.reussites += 1;
      const prise = prisePeche(ligne.prise);
      if (ligne.reussites >= P().RANGS[prise.rang].TIRAGES) {
        p.prises[joueur].push(prise.id);
        if (prise.id === 'coffre') p.trouves += 1;
        Object.assign(ligne, ligneLibre({ quoi: 'prise', id: prise.id, t }));
        return { ok: true, points: prise.points, paires: 1, fini: false };
      }
      nouvelleZone(p, ligne);
      ligne.dernier = { quoi: 'bon', t };
      return { ok: true, points: 0 };
    }
    ligne.rates += 1;
    if (ligne.rates >= P().ECHAPPE) filer(p, ligne, t);
    else ligne.dernier = { quoi: 'rate', t };
    return { ok: true, points: 0 };
  }
  return { ok: false, error: 'Ce geste n’existe pas.' };
}

// L'heure passe : une touche qu'on n'a pas ferrée, un combat trop long. → true si une ligne a changé.
export function avancer(p, t) {
  let change = false;
  for (const ligne of p.lignes) {
    if (ligne.etat === 'attente' && t > ligne.touche + P().FENETRE_MS[p.niveau] + P().TOLERANCE_MS) {
      Object.assign(ligne, ligneLibre({ quoi: 'tard', t }));
      change = true;
    } else if (ligne.etat === 'combat' && t > ligne.depuis + P().COMBAT_MS) {
      filer(p, ligne, t);
      change = true;
    }
  }
  return change;
}
export const passer = () => {};

// Le temps d'une partie, dans tous les modes (en ms).
export const tempsLimite = (niveau) => (P().TEMPS[niveau] || 0) * 1000;

// Le temps écoulé (ou la partie quittée seul) : seul, réussie à OBJECTIF points ; à deux, le plus de points gagne.
export function reussiFin(salle) {
  return salle.mode === 'solo' && salle.joueurs[0].points >= P().OBJECTIF[salle.niveau];
}

// Ce que le résultat garde de chaque joueur : ses prises (le codex, gains.js).
export const resultatJoueur = (p, joueur) => ({ prises: [...(p.prises[joueur] || [])] });

// La prochaine heure où la partie change d'elle-même (la page demande alors au monde de faire passer l'heure).
function prochaine(p) {
  let h = null;
  for (const l of p.lignes) {
    const x =
      l.etat === 'attente'
        ? l.touche + P().FENETRE_MS[p.niveau] + P().TOLERANCE_MS
        : l.etat === 'combat'
          ? l.depuis + P().COMBAT_MS
          : null;
    if (x !== null && (h === null || x < h)) h = x;
  }
  return h;
}

// Ce que voient les joueurs : les coins (leur zone, ce qu'il y reste), les lignes (la prise en combat : son rang
// seulement), les prises de chacun, les coffres.
export function vue(p) {
  return {
    niveau: p.niveau,
    places: p.places.map((pl) => ({ zone: pl.zone, reste: pl.fond.length })),
    lignes: p.lignes.map((l) => ({
      etat: l.etat,
      place: l.place,
      depuis: l.depuis,
      touche: l.touche,
      rang: l.etat === 'combat' ? prisePeche(l.prise).rang : null,
      zone: l.zone ? [...l.zone] : null,
      reussites: l.reussites,
      rates: l.rates,
      dernier: l.dernier ? { ...l.dernier } : null,
    })),
    prises: p.prises.map((x) => [...x]),
    coups: p.coups,
    coffres: p.coffres,
    trouves: p.trouves,
    prochainA: prochaine(p),
  };
}
