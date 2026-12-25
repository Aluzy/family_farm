/* ---------- Ce que rapportent les mini-jeux (docs/jeu.md « les mini-jeux ») ----------
   Une partie finie (la commande minijeu.fin, js/engine/commandes.js) : à chaque joueur, des pièces selon le niveau et
   son issue (MINIJEUX.GAINS : « fini », « joue »), au plus PLAFOND_JOUR par jour tous les mini-jeux ensemble ; et ses
   meilleures parties (le moins de coups, le plus court ; à la pêche, le plus de points), par jeu et par niveau ; à
   la pêche, ses prises au codex, et des pièces aux PECHE.PARTIES_JOUR premières pêches du jour seulement.

   La partie garde (state.minijeux) : jour, gagne (les pièces gagnées ce jour par joueur), records (par joueur, puis
   « jeu:niveau » : { coups, ms, points }), parties (le nombre de parties finies par joueur), peches (les pêches du
   jour par joueur), codex (par joueur, les prises de la pêche : { [prise]: nombre }) ; et, par defis.js, noms, stats,
   defis (où en est chacun au défi du jour et de la semaine), trophees. Le joueur : son compte en
   ligne, ou « moi » (seul, hors ligne). En ligne, seul le monde joue cette commande (worker/src/monde.mjs : la page ne
   peut pas l'envoyer) : il a tenu la partie, les points sont les siens. */

import { DATA } from '../catalog.js';
import { earn } from '../compta.js';
import { noterRevenu } from '../ile/economie.js';
import { noterPartieMinijeu } from './defis.js';
import { JEUX_MJ, NOMS_MJ } from './salle.js';

const M = () => DATA.MINIJEUX;

function etat(state) {
  if (!state.minijeux || typeof state.minijeux !== 'object')
    state.minijeux = { jour: state.day, gagne: {}, records: {}, parties: {} };
  const m = state.minijeux;
  if (m.jour !== state.day) {
    m.jour = state.day;
    m.gagne = {};
    m.peches = {};
  }
  m.records = m.records || {};
  m.parties = m.parties || {};
  m.peches = m.peches || {};
  m.codex = m.codex || {};
  return m;
}

// Les pièces que `qui` peut encore gagner aujourd'hui aux mini-jeux.
export function resteDuJour(state, qui = 'moi') {
  const m = state.minijeux;
  const deja = m && m.jour === state.day ? (m.gagne || {})[qui] || 0 : 0;
  return Math.max(0, M().PLAFOND_JOUR - deja);
}

// Les pêches au trésor que `qui` peut encore faire aujourd'hui pour des pièces (les suivantes : des points et le
// codex seulement).
export function pechesDuJour(state, qui = 'moi') {
  const m = state.minijeux;
  const deja = m && m.jour === state.day ? (m.peches || {})[qui] || 0 : 0;
  return Math.max(0, M().PECHE.PARTIES_JOUR - deja);
}

// Le codex de la pêche de `qui` : { [prise]: combien en ont été remontées }.
export function codexPeche(state, qui = 'moi') {
  return (state.minijeux && state.minijeux.codex && state.minijeux.codex[qui]) || {};
}

// La meilleure partie de `qui` au jeu `jeu`, niveau `niveau` : { coups, ms, points } ou null.
export function recordMinijeu(state, qui, jeu, niveau) {
  const r = state.minijeux && state.minijeux.records && state.minijeux.records[qui];
  return (r && r[`${jeu}:${niveau}`]) || null;
}

// La partie `resultat` (salle.js finir) du jeu `jeu` au niveau `niveau` est finie : les gains, les records. → { ok,
// gains: [{ compte, nom, pieces }] }.
export function finirMinijeu(state, { jeu, niveau, mode, resultat }) {
  const m = etat(state);
  const bareme = M().GAINS[niveau];
  const gains = [];
  for (const j of resultat.joueurs) {
    if (j.issue === 'parti') continue;
    const qui = j.compte;
    m.parties[qui] = (m.parties[qui] || 0) + 1;
    // (la pêche : ses prises au codex ; ses pièces, les PARTIES_JOUR premières pêches du jour)
    let payee = true;
    if (jeu === 'peche') {
      const codex = (m.codex[qui] = m.codex[qui] || {});
      for (const id of j.prises || []) codex[id] = (codex[id] || 0) + 1;
      payee = pechesDuJour(state, qui) > 0;
      m.peches[qui] = (m.peches[qui] || 0) + 1;
    }
    // (la meilleure partie : seul, menée au bout ; le moins de coups, puis le plus court — à la pêche, le plus de
    // points)
    if (mode === 'solo' && j.issue === 'fini') {
      const cle = `${jeu}:${niveau}`;
      const avant = (m.records[qui] || {})[cle];
      const mieux =
        JEUX_MJ[jeu] && JEUX_MJ[jeu].recordParPoints
          ? !avant || j.points > avant.points
          : !avant || resultat.coups < avant.coups || (resultat.coups === avant.coups && resultat.ms < avant.ms);
      if (mieux)
        m.records[qui] = {
          ...(m.records[qui] || {}),
          [cle]: { coups: resultat.coups, ms: resultat.ms, points: j.points },
        };
    }
    const voulu = payee ? (bareme && bareme[j.issue]) || 0 : 0;
    const pieces = Math.min(voulu, resteDuJour(state, qui));
    if (pieces > 0) {
      m.gagne[qui] = (m.gagne[qui] || 0) + pieces;
      earn(state, pieces, `${NOMS_MJ[jeu] || 'Mini-jeu'}${resultat.joueurs.length > 1 ? ` : ${j.nom}` : ''}`);
      noterRevenu(state, 'joueur', pieces);
    }
    // (les défis et les trophées : defis.js)
    const { defis, trophees } = noterPartieMinijeu(
      state,
      { jeu, niveau, mode, plusieurs: resultat.joueurs.length > 1 },
      j,
    );
    gains.push({ compte: qui, nom: j.nom, pieces, defis, trophees });
  }
  return { ok: true, gains };
}

// Le contrôle des arguments de minijeu.fin (le résultat d'une partie, borné).
export function resultatValide(v) {
  if (!v || typeof v !== 'object' || !Array.isArray(v.joueurs)) return false;
  if (v.joueurs.length < 1 || v.joueurs.length > M().JOUEURS_MAX) return false;
  if (!Number.isFinite(v.ms) || v.ms < 0 || !Number.isInteger(v.coups) || v.coups < 0 || v.coups > 1e5) return false;
  return v.joueurs.every(
    (j) =>
      j &&
      typeof j.compte === 'string' &&
      j.compte.length > 0 &&
      j.compte.length <= 64 &&
      typeof j.nom === 'string' &&
      j.nom.length <= 20 &&
      Number.isInteger(j.points) &&
      j.points >= 0 &&
      j.points <= 1e5 &&
      ['fini', 'joue', 'parti'].includes(j.issue) &&
      (j.prises === undefined ||
        (Array.isArray(j.prises) &&
          j.prises.length <= 500 &&
          j.prises.every((id) => typeof id === 'string' && M().PECHE.PRISES.some((x) => x.id === id)))),
  );
}
