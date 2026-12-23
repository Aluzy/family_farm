import { DATA } from './catalog.js';
import { hache } from './hache.js';
import { farmSeed } from './terrain.js';
import { trouverVillageois, villageoisDe } from './villageois.js';
import { traitsDe } from './traits.js';
import { sortePosee } from './etage.js';
import { coupsLegaux, finDePartie, jouer, meilleurCoup, notation, positionDepart } from './echecs.js';
import { coupAdversaire, jouerCoup, nouvellePartie } from './billard.js';

/* ---------- Les jeux du salon : la partie du joueur, le niveau des villageois, les points (docs/jeu.md) ----------

   state.jeux (le champ naît à la première partie) = {
     echecs: la partie d'échecs en cours, ou null : { adversaire (l'id d'un villageois), position (echecs.js), coups
       (le relevé : « e4 », « Cf3 »…), dernier ({ de, a } : le dernier coup, surligné), prises ({ b: [les pièces
       blanches prises], n: [les noires] }), jour (le jour où elle a commencé) } ;
     billard: la partie de billard en cours, ou null : { adversaire, table (la partie de js/engine/billard.js : le
       joueur y est « a », il casse ; le villageois « b »), coups (le nombre de coups joués), jour } ;
     fin: la dernière partie finie, pour la dire au joueur : { jeu, adversaire, resultat ('gagne' | 'perdu' | 'nulle'),
       comment (mat, pat, abandon…), gain (les points gagnés ou perdus) } ;
     points: { echecs: { [qui]: ses points }, billard: { … } } (qui : 'joueur', ou l'id d'un villageois ; absent :
       CLASSEMENT.DEPART) ;
     parties: { [qui]: { echecs: le nombre de parties jouées, billard: … } } (l'entraînement des villageois) ;
     musique: { guitare: { [morceau]: { score, reussite, etoiles } (le meilleur) }, piano: { … } }
   }.
   Le joueur a les blancs. Les jeux ne rapportent rien d'autre que les points du classement (l'ardoise des scores).
   Les tests : tests/engine/jeux.test.mjs. */

const J = () => DATA.JEUX || {};
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
export const JOUEUR = 'joueur';

// L'état des jeux (créé au besoin).
export function etatJeux(state) {
  if (!objet(state.jeux)) state.jeux = {};
  const e = state.jeux;
  if (!objet(e.points)) e.points = {};
  if (!objet(e.parties)) e.parties = {};
  if (e.echecs !== null && !objet(e.echecs)) e.echecs = null;
  if (e.billard !== null && !objet(e.billard)) e.billard = null;
  return e;
}

// Un nombre de 0 à 1 tiré d'une clé (le même à chaque fois).
const tirage = (cle) => (hache(cle) % 100000) / 100000;

// Les parties jouées par `qui` au jeu `jeu`.
export function partiesJouees(state, qui, jeu) {
  const p = objet(state.jeux) && objet(state.jeux.parties) ? state.jeux.parties[qui] : null;
  return objet(p) ? Math.max(0, Math.floor(Number(p[jeu]) || 0)) : 0;
}

// Le niveau du villageois `id` au jeu `jeu` (de NIVEAU.MIN à NIVEAU.MAX, avec ses décimales).
export function niveauJeu(state, id, jeu) {
  const N = J().NIVEAU || {};
  const v = trouverVillageois(state, id);
  if (!v) return N.MIN || 1;
  const graine = farmSeed(state) || 'ile';
  let n = (N.BASE || 1.5) + (tirage(`${graine}:jeu:${jeu}:${id}`) * 2 - 1) * (N.HASARD || 0);
  const T = (N.TRAITS && N.TRAITS[jeu]) || {};
  for (const t of traitsDe(v)) n += Number(T[t]) || 0;
  n += Math.min(N.ENTRAINEMENT_MAX || 0, partiesJouees(state, id, jeu) * (N.ENTRAINEMENT || 0));
  return Math.max(N.MIN || 1, Math.min(N.MAX || 4, n));
}

// Ses étoiles (le niveau arrondi).
export function etoilesJeu(state, id, jeu) {
  return Math.round(niveauJeu(state, id, jeu));
}

// Les points de `qui` au jeu `jeu`.
export function pointsJeu(state, qui, jeu) {
  const p =
    objet(state.jeux) && objet(state.jeux.points) && objet(state.jeux.points[jeu])
      ? state.jeux.points[jeu][qui]
      : undefined;
  return Number.isFinite(p) ? p : (J().CLASSEMENT || {}).DEPART || 1000;
}

// Une partie finie entre `a` et `b` (le score de `a` : 1 gagné, 0,5 nulle, 0 perdu) : les points des deux bougent
// (Elo), les parties jouées montent. Rend le gain de `a`.
export function compterPartie(state, jeu, a, b, score) {
  const C = J().CLASSEMENT || {};
  const e = etatJeux(state);
  debutDeSemaine(state); // (les points d'avant la partie, si c'est la première de la semaine)
  if (!objet(e.points[jeu])) e.points[jeu] = {};
  const pa = pointsJeu(state, a, jeu),
    pb = pointsJeu(state, b, jeu);
  const attendu = 1 / (1 + 10 ** ((pb - pa) / (C.ECHELLE || 400)));
  const gain = Math.round((C.K || 32) * (score - attendu));
  e.points[jeu][a] = pa + gain;
  e.points[jeu][b] = pb - gain;
  for (const qui of [a, b]) {
    if (!objet(e.parties[qui])) e.parties[qui] = {};
    e.parties[qui][jeu] = partiesJouees(state, qui, jeu) + 1;
  }
  return gain;
}

/* ---------- les échecs ---------- */

// Une table d'échecs est-elle posée (la fenêtre s'ouvre d'un appui sur elle) ?
export function echiquierPose(state) {
  return ((J().ECHECS || {}).MEUBLES || []).some((m) => sortePosee(state, m));
}

// Les adversaires possibles au jeu `jeu` : les villageois de l'île, avec leurs étoiles et leurs points.
export function adversaires(state, jeu) {
  return villageoisDe(state).map((v) => ({
    id: v.id,
    nom: v.prenom,
    etoiles: etoilesJeu(state, v.id, jeu),
    points: pointsJeu(state, v.id, jeu),
  }));
}

export const adversairesEchecs = (state) => adversaires(state, 'echecs');

// La partie d'échecs en cours, ou null.
export function partieEchecs(state) {
  const p = objet(state.jeux) ? state.jeux.echecs : null;
  return objet(p) && objet(p.position) && Array.isArray(p.position.b) ? p : null;
}

// Commencer une partie contre le villageois `id` (une partie en cours est gardée : il faut la finir ou l'abandonner).
export function commencerEchecs(state, id) {
  if (partieEchecs(state)) return { ok: false, message: 'Une partie est déjà en cours.' };
  const v = trouverVillageois(state, id);
  if (!v) return { ok: false, message: 'Ce villageois n’est pas sur l’île.' };
  const e = etatJeux(state);
  e.echecs = {
    adversaire: id,
    position: positionDepart(),
    coups: [],
    dernier: null,
    prises: { b: [], n: [] },
    jour: state.day || 1,
  };
  e.fin = null;
  return { ok: true, message: `Partie contre ${v.prenom} : à toi de jouer, tu as les blancs.` };
}

// La partie du jeu `jeu` est finie : les points, la fin gardée pour la dire, la partie rangée.
function finir(state, resultat, comment, jeu = 'echecs') {
  const e = etatJeux(state);
  const p = e[jeu];
  const score = resultat === 'gagne' ? 1 : resultat === 'nulle' ? 0.5 : 0;
  const gain = compterPartie(state, jeu, JOUEUR, p.adversaire, score);
  const coups = Array.isArray(p.coups) ? p.coups.length : p.coups || 0;
  e.fin = { jeu, adversaire: p.adversaire, resultat, comment, gain, coups };
  e[jeu] = null;
  return e.fin;
}

const COMMENT = {
  mat: 'échec et mat',
  pat: 'pat',
  cinquante: 'la règle des cinquante coups',
  repetition: 'la triple répétition',
  materiel: 'plus assez de pièces pour mater',
};

// Après un coup : la partie est-elle finie ? (le joueur a les blancs)
function apresCoup(state) {
  const p = state.jeux.echecs;
  const f = finDePartie(p.position);
  if (!f) return null;
  const resultat = f.fin === 'mat' ? (f.gagnant === 'b' ? 'gagne' : 'perdu') : 'nulle';
  return finir(state, resultat, COMMENT[f.fin]);
}

function joue(state, m) {
  const p = state.jeux.echecs;
  const x = p.position.b[m.a] || (m.ep ? (p.position.t === 'b' ? 'p' : 'P') : '');
  p.coups.push(notation(p.position, m));
  if (x) p.prises[x === x.toUpperCase() ? 'b' : 'n'].push(x);
  p.position = jouer(p.position, m);
  p.dernier = { de: m.de, a: m.a };
  return apresCoup(state);
}

// Les coups légaux depuis la case `de` (pour les marquer sur l'échiquier) : les cases d'arrivée.
export function arriveesEchecs(state, de) {
  const p = partieEchecs(state);
  if (!p || p.position.t !== 'b') return [];
  return [
    ...new Set(
      coupsLegaux(p.position)
        .filter((m) => m.de === de)
        .map((m) => m.a),
    ),
  ];
}

// Le joueur joue de `de` à `a` (`promo` : la pièce choisie quand un pion arrive au bout, la dame à défaut).
export function jouerEchecs(state, de, a, promo = 'D') {
  const p = partieEchecs(state);
  if (!p) return { ok: false, message: 'Aucune partie en cours.' };
  if (p.position.t !== 'b') return { ok: false, message: 'Ce n’est pas ton tour.' };
  const coups = coupsLegaux(p.position).filter((m) => m.de === de && m.a === a);
  if (!coups.length) return { ok: false, message: 'Ce coup n’est pas permis.' };
  const m = coups.find((c) => !c.promo || c.promo === promo) || coups[0];
  const fin = joue(state, m);
  return { ok: true, fin };
}

// L'adversaire répond (rng : un tirage de 0 à 1, pour les tests).
export function repondreEchecs(state, rng = Math.random) {
  const p = partieEchecs(state);
  if (!p || p.position.t !== 'n') return { ok: false };
  const A = (J().ECHECS || {}).ADVERSAIRE || [];
  const n = etoilesJeu(state, p.adversaire, 'echecs');
  const m = meilleurCoup(p.position, A[Math.max(0, Math.min(A.length - 1, n - 1))] || {}, rng);
  if (!m) return { ok: false };
  const fin = joue(state, m);
  return { ok: true, coup: m, fin };
}

// Abandonner la partie (elle compte perdue).
export function abandonnerEchecs(state) {
  if (!partieEchecs(state)) return { ok: false, message: 'Aucune partie en cours.' };
  return { ok: true, fin: finir(state, 'perdu', 'abandon') };
}

/* ---------- le billard ---------- */

// Un billard est-il posé ?
export function billardPose(state) {
  return ((J().BILLARD || {}).MEUBLES || []).some((m) => sortePosee(state, m));
}

export const adversairesBillard = (state) => adversaires(state, 'billard');

// La partie de billard en cours, ou null.
export function partieBillard(state) {
  const p = objet(state.jeux) ? state.jeux.billard : null;
  return objet(p) && objet(p.table) && Array.isArray(p.table.boules) && p.table.boules.length === 16 ? p : null;
}

// Commencer une partie contre le villageois `id` : la pyramide montée, le joueur casse.
export function commencerBillard(state, id, rng = Math.random) {
  if (partieBillard(state)) return { ok: false, message: 'Une partie est déjà en cours.' };
  const v = trouverVillageois(state, id);
  if (!v) return { ok: false, message: 'Ce villageois n’est pas sur l’île.' };
  const e = etatJeux(state);
  e.billard = { adversaire: id, table: nouvellePartie(rng), coups: 0, jour: state.day || 1 };
  e.fin = null;
  return { ok: true, message: `Partie contre ${v.prenom} : à toi de casser.` };
}

// Un coup joué sur la table (par le joueur, « a », ou le villageois, « b ») : la nouvelle table, la fin s'il y a lieu.
function coupBillard(state, coup) {
  const p = state.jeux.billard;
  const r = jouerCoup(p.table, coup);
  if (!r.ok) return r;
  p.table = r.partie;
  p.coups += 1;
  const f = r.partie.fin;
  const fin = f ? finir(state, f.gagnant === 'a' ? 'gagne' : 'perdu', f.comment, 'billard') : null;
  return { ok: true, resultat: r.resultat, table: r.partie, fin };
}

// Le joueur joue : coup = { angle, force, blanche (quand il a la blanche en main) }.
export function jouerBillard(state, coup) {
  const p = partieBillard(state);
  if (!p) return { ok: false, message: 'Aucune partie en cours.' };
  if (p.table.tour !== 'a') return { ok: false, message: 'Ce n’est pas ton tour.' };
  return coupBillard(state, coup || {});
}

// Le villageois joue son coup (rng : un tirage de 0 à 1, pour les tests). Rend aussi le coup (pour montrer sa visée).
export function jouerBillardAdversaire(state, rng = Math.random) {
  const p = partieBillard(state);
  if (!p || p.table.tour !== 'b') return { ok: false };
  const A = (J().BILLARD || {}).ADVERSAIRE || [];
  const n = etoilesJeu(state, p.adversaire, 'billard');
  const coup = coupAdversaire(p.table, 'b', A[Math.max(0, Math.min(A.length - 1, n - 1))] || {}, rng);
  const r = coupBillard(state, coup);
  return r.ok ? { ...r, coup } : r;
}

// Abandonner la partie de billard (elle compte perdue).
export function abandonnerBillard(state) {
  if (!partieBillard(state)) return { ok: false, message: 'Aucune partie en cours.' };
  return { ok: true, fin: finir(state, 'perdu', 'abandon', 'billard') };
}

/* ---------- la guitare et le piano ---------- */

// L'instrument `instrument` ('guitare' ou 'piano') est-il posé ?
export function instrumentPose(state, instrument) {
  const M = (J().MUSIQUE || {}).MEUBLES || {};
  return (M[instrument] || []).some((m) => sortePosee(state, m));
}

// Le meilleur score du morceau `id` à l'instrument : { score, reussite, etoiles }, ou null.
export function meilleurMorceau(state, instrument, id) {
  const m = objet(state.jeux) && objet(state.jeux.musique) ? state.jeux.musique[instrument] : null;
  return objet(m) && objet(m[id]) ? m[id] : null;
}

// Un morceau joué jusqu'au bout : le bilan gardé s'il bat le meilleur. Rend vrai si c'est un nouveau record.
export function noterMorceau(state, instrument, id, b) {
  const e = etatJeux(state);
  if (!objet(e.musique)) e.musique = {};
  if (!objet(e.musique[instrument])) e.musique[instrument] = {};
  const avant = meilleurMorceau(state, instrument, id);
  if (b.score <= 0 || (avant && avant.score >= b.score)) return false;
  e.musique[instrument][id] = { score: b.score, reussite: b.reussite, etoiles: b.etoiles };
  return true;
}

/* ---------- les parties entre villageois et l'ardoise des scores ---------- */

export const JEUX_CLASSES = ['echecs', 'billard'];
const MEUBLES_JEU = { echecs: () => echiquierPose, billard: () => billardPose };
const SEMAINE = 7;

// Le numéro de la semaine du jour `jour` (la semaine 0 : les jours 1 à 7).
const semaineDu = (jour) => Math.floor((Math.max(1, jour || 1) - 1) / SEMAINE);

// Les points de tout le monde gardés au début de la semaine (pour « +60 cette semaine ») : pris au premier besoin
// de la semaine.
function debutDeSemaine(state) {
  const e = etatJeux(state);
  const s = semaineDu(state.day);
  if (!objet(e.semaine) || e.semaine.n !== s) {
    const points = {};
    for (const jeu of JEUX_CLASSES) points[jeu] = { ...(objet(e.points[jeu]) ? e.points[jeu] : {}) };
    e.semaine = { n: s, points };
  }
  return e.semaine;
}

// Les gains de la semaine de `qui` au jeu `jeu`.
export function gainSemaine(state, qui, jeu) {
  const s = debutDeSemaine(state);
  const avant = Number.isFinite(s.points[jeu] && s.points[jeu][qui])
    ? s.points[jeu][qui]
    : (J().CLASSEMENT || {}).DEPART || 1000;
  return pointsJeu(state, qui, jeu) - avant;
}

// La partie du soir entre `a` et `b` au jeu `jeu` : le score de `a` (1, 0,5, 0), tiré de la clé `cle` et de l'écart
// de leurs niveaux.
export function issueSoiree(state, jeu, a, b, cle) {
  const S = J().SOIREE || {};
  const ecart = niveauJeu(state, a, jeu) - niveauJeu(state, b, jeu);
  const chance = 1 / (1 + 10 ** (-ecart / (S.ECART || 1.4)));
  const t = tirage(`${cle}:issue`);
  if (jeu === 'echecs') {
    const nulle = S.NULLE || 0;
    if (t < nulle) return 0.5;
    return (t - nulle) / (1 - nulle) < chance ? 1 : 0;
  }
  return t < chance ? 1 : 0;
}

// La nuit : les villageois ont joué entre eux dans la journée, à chaque jeu dont le meuble est posé (leurs points et
// leur entraînement montent). Rend les parties jouées [{ jeu, a, b, score }] (score de a), ou null.
export function partiesDuSoir(state) {
  const S = J().SOIREE || {};
  const ids = villageoisDe(state)
    .filter((v) => !v.enfant)
    .map((v) => v.id);
  if (ids.length < 2) return null;
  debutDeSemaine(state);
  const graine = farmSeed(state) || 'ile';
  const jouees = [];
  for (const jeu of JEUX_CLASSES) {
    if (!MEUBLES_JEU[jeu]()(state)) continue;
    // (les villageois rangés au hasard du jour, puis pris deux par deux)
    const ordre = ids
      .map((id) => [tirage(`${graine}:soiree:${state.day}:${jeu}:${id}`), id])
      .sort((x, y) => x[0] - y[0])
      .map((x) => x[1]);
    const n = Math.min(S.PARTIES || 0, Math.floor(ordre.length / 2));
    for (let k = 0; k < n; k++) {
      const a = ordre[2 * k],
        b = ordre[2 * k + 1];
      const score = issueSoiree(state, jeu, a, b, `${graine}:soiree:${state.day}:${jeu}:${k}`);
      compterPartie(state, jeu, a, b, score);
      jouees.push({ jeu, a, b, score, jour: state.day });
    }
  }
  if (!jouees.length) return null;
  const e = etatJeux(state);
  e.soirees = [...jouees, ...(Array.isArray(e.soirees) ? e.soirees : [])].slice(0, S.GARDER || 8);
  return jouees;
}

// L'ardoise des scores (la fenêtre de l'ardoise, js/ui/ardoise.js) au jeu `jeu` : le joueur et les villageois, rangés
// par points, avec les joueurs en ligne `enLigne` ([{ prenom, points }], ceux du serveur, sans le joueur lui-même).
// Rend { lignes: [{ qui ('joueur', l'id d'un villageois, 'en-ligne'), nom, points, rang, etoiles }], moi: { rang,
// gain (la semaine) }, soirees (les dernières parties entre villageois à ce jeu) }.
export function ardoise(state, jeu, enLigne = []) {
  const lignes = [{ qui: JOUEUR, nom: 'Toi', points: pointsJeu(state, JOUEUR, jeu) }];
  for (const v of villageoisDe(state)) {
    lignes.push({
      qui: v.id,
      nom: v.prenom,
      points: pointsJeu(state, v.id, jeu),
      etoiles: etoilesJeu(state, v.id, jeu),
    });
  }
  for (const o of Array.isArray(enLigne) ? enLigne : []) {
    if (o && Number.isFinite(o.points))
      lignes.push({ qui: 'en-ligne', nom: String(o.prenom || 'Voisin'), points: o.points });
  }
  lignes.sort((x, y) => y.points - x.points || (x.qui === JOUEUR ? -1 : y.qui === JOUEUR ? 1 : 0));
  lignes.forEach((l, i) => {
    l.rang = i + 1;
  });
  const noms = new Map(villageoisDe(state).map((v) => [v.id, v.prenom]));
  const soirees = (objet(state.jeux) && Array.isArray(state.jeux.soirees) ? state.jeux.soirees : [])
    .filter((p) => p && p.jeu === jeu && noms.has(p.a) && noms.has(p.b))
    .map((p) => ({ ...p, nomA: noms.get(p.a), nomB: noms.get(p.b) }));
  return {
    lignes,
    moi: { rang: lignes.find((l) => l.qui === JOUEUR).rang, gain: gainSemaine(state, JOUEUR, jeu) },
    soirees,
  };
}

// Une ardoise des scores est-elle posée ?
export function ardoisePosee(state) {
  return ((J().CLASSEMENT || {}).MEUBLES || []).some((m) => sortePosee(state, m));
}

// Ce que le joueur publie en ligne : ses points aux jeux où il a joué (null ailleurs).
export function scoresPublies(state) {
  const r = {};
  for (const jeu of JEUX_CLASSES) r[jeu] = partiesJouees(state, JOUEUR, jeu) > 0 ? pointsJeu(state, JOUEUR, jeu) : null;
  return r;
}
