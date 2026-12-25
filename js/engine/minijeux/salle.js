/* ---------- La salle d'un mini-jeu (docs/jeu.md « les mini-jeux ») ----------
   Une partie d'un mini-jeu, seul ou à plusieurs (2 à MINIJEUX.JOUEURS_MAX) : qui y joue, à qui le tour, depuis quand,
   et la fin. Les règles du jeu lui-même sont dans son module (JEUX_MJ : memo.js, puzzle.js, peche.js). Tout est une donnée pure (en JSON), et
   l'heure (`t`, en ms) est donnée par qui tient la salle : la page, seul, hors ligne ; le monde de l'île en ligne
   (worker/src/monde.mjs), à plusieurs, et seul quand on est en ligne — les points et les gains ne viennent jamais
   de la page d'un joueur.

   Les modes : « solo » (seul), « duel » (à plusieurs, chacun pour soi : le plus de points gagne), « coop » (à
   plusieurs, ensemble : tout finir à temps). À plusieurs, on joue chacun son tour ; un tour qui dure plus de TOUR_MS
   passe au suivant (un joueur parti, ou qui ne joue plus) ; un joueur qui quitte la partie ne joue plus et ne gagne
   rien. La salle s'ouvre (« attente »), l'hôte la lance (« en-cours »), elle finit (« finie ») ou ferme (« fermee »,
   l'hôte parti avant de la lancer). Un jeu où l'on joue tous en même temps (son module dit `simultane` : le Défi
   puzzle, la Pêche au trésor) n'a pas de tours ; un jeu dit son temps limite par mode (tempsLimite : le Mémo
   ensemble, le puzzle à plusieurs, la pêche toujours) et, s'il le sait, si la partie est réussie quand le temps
   est écoulé (reussiFin : la pêche seul, à ses points) ; il peut garder de chacun plus que ses points
   (resultatJoueur : les prises de la pêche). */

import { DATA } from '../catalog.js';
import * as memo from './memo.js';
import * as peche from './peche.js';
import * as puzzle from './puzzle.js';

export const JEUX_MJ = { memo, puzzle, peche };
export const MODES_MJ = ['solo', 'duel', 'coop'];
export const NOMS_MJ = { memo: 'Mémo du village', puzzle: 'Défi puzzle', peche: 'Pêche au trésor' };
const M = () => DATA.MINIJEUX;

const erreur = (error) => ({ ok: false, error });

// Une salle neuve, ouverte par `hote` (son compte, son nom) ; `graine` : la donne. Seul, elle se lance tout de suite.
export function nouvelleSalle({ id, jeu, mode, niveau, hote, nom, graine, t }) {
  if (!JEUX_MJ[jeu]) return erreur("Ce jeu n'existe pas.");
  if (!MODES_MJ.includes(mode) || (JEUX_MJ[jeu].modes && !JEUX_MJ[jeu].modes.includes(mode)))
    return erreur("Ce mode n'existe pas.");
  if (!M().NIVEAUX.includes(niveau)) return erreur("Ce niveau n'existe pas.");
  const salle = {
    id: String(id),
    jeu,
    mode,
    niveau,
    hote,
    graine: graine >>> 0,
    etat: 'attente',
    cree: t,
    debut: null,
    fin: null,
    tour: 0,
    tourDepuis: null,
    joueurs: [{ compte: hote, nom: String(nom || 'Joueur').slice(0, 20), points: 0, paires: 0, parti: false }],
    partie: null,
    resultat: null,
  };
  if (mode === 'solo') lancerPartie(salle, t);
  return { ok: true, salle };
}

function lancerPartie(salle, t) {
  salle.partie = JEUX_MJ[salle.jeu].nouvelle(salle.graine, salle.niveau, salle.joueurs.length, salle.mode);
  salle.etat = 'en-cours';
  salle.debut = t;
  salle.tourDepuis = t;
  salle.tour = 0;
}

// Le plus de joueurs d'une partie de `jeu` (la pêche : un duel à deux).
export const joueursMax = (jeu) =>
  JEUX_MJ[jeu] && JEUX_MJ[jeu].joueursMax ? JEUX_MJ[jeu].joueursMax() : M().JOUEURS_MAX;
// Les modes de `jeu`.
export const modesDe = (jeu) => (JEUX_MJ[jeu] && JEUX_MJ[jeu].modes) || MODES_MJ;

const rangDe = (salle, compte) => salle.joueurs.findIndex((j) => j.compte === compte);
const actifs = (salle) => salle.joueurs.filter((j) => !j.parti);

// `compte` entre dans la salle (pas encore lancée, pas pleine).
export function rejoindre(salle, compte, nom) {
  if (salle.etat !== 'attente') return erreur('Cette partie a déjà commencé.');
  if (rangDe(salle, compte) >= 0) return { ok: true };
  const max = joueursMax(salle.jeu);
  if (salle.joueurs.length >= max) return erreur(`Cette partie est pleine (${max} joueurs).`);
  salle.joueurs.push({ compte, nom: String(nom || 'Joueur').slice(0, 20), points: 0, paires: 0, parti: false });
  return { ok: true };
}

// L'hôte lance la partie (à plusieurs : deux joueurs au moins).
export function lancer(salle, compte, t) {
  if (salle.hote !== compte) return erreur('Seul celui qui a ouvert la partie la lance.');
  if (salle.etat !== 'attente') return erreur('Cette partie a déjà commencé.');
  if (salle.joueurs.length < 2) return erreur("Il faut au moins deux joueurs : attends qu'un ami entre.");
  lancerPartie(salle, t);
  return { ok: true };
}

// Le tour passe au joueur suivant encore là.
function suivant(salle, t) {
  JEUX_MJ[salle.jeu].passer(salle.partie);
  const n = salle.joueurs.length;
  for (let k = 1; k <= n; k++) {
    const r = (salle.tour + k) % n;
    if (!salle.joueurs[r].parti) {
      salle.tour = r;
      break;
    }
  }
  salle.tourDepuis = t;
}

// (le temps écoulé, ou seul la partie quittée : réussie ? Le jeu le dit, s'il le sait — la pêche seul, à ses points)
const reussiFin = (salle) => !!(JEUX_MJ[salle.jeu].reussiFin && JEUX_MJ[salle.jeu].reussiFin(salle));

// La partie finit : `reussi` (tout fini : seul, ensemble à temps, ou le premier en course). Le résultat : chaque
// joueur, ses points, son issue (« fini » : seul mené au bout, gagné à plusieurs, ou réussi ensemble ; « joue » : mené
// au bout sans gagner ; « parti »). Chacun pour soi, le plus de points gagne (le temps écoulé : s'il en a).
function finir(salle, t, reussi) {
  salle.etat = 'finie';
  salle.fin = t;
  const restants = actifs(salle);
  const meilleur = Math.max(0, ...restants.map((j) => j.points));
  // (seul, à la pêche — un jeu qui dit reussiFin —, partir, c'est rentrer : la partie compte, à ses points)
  const rentre = salle.mode === 'solo' && !!JEUX_MJ[salle.jeu].reussiFin;
  const issue = (j) => {
    if (j.parti && !rentre) return 'parti';
    if (salle.mode === 'solo') return reussi ? 'fini' : 'joue';
    if (salle.mode === 'coop') return reussi ? 'fini' : 'joue';
    return j.points === meilleur && (reussi || meilleur > 0) ? 'fini' : 'joue';
  };
  const p = salle.partie || {};
  const jeu = JEUX_MJ[salle.jeu];
  salle.resultat = {
    reussi: !!reussi,
    ms: t - (salle.debut ?? t),
    coups: p.coups || 0,
    joueurs: salle.joueurs.map((j, k) => ({
      compte: j.compte,
      nom: j.nom,
      points: j.points,
      paires: j.paires,
      issue: issue(j),
      // (ce que le jeu garde en plus de chacun : à la pêche, ses prises)
      ...(jeu.resultatJoueur && salle.partie ? jeu.resultatJoueur(salle.partie, k) : {}),
    })),
  };
}

// `compte` joue `geste` à l'heure `t` (à son tour).
export function jouer(salle, compte, geste, t) {
  avancer(salle, t);
  if (salle.etat !== 'en-cours') return erreur("La partie n'est pas en cours.");
  const r = rangDe(salle, compte);
  if (r < 0 || salle.joueurs[r].parti) return erreur('Tu ne joues pas à cette partie.');
  const jeu = JEUX_MJ[salle.jeu];
  if (!jeu.simultane && r !== salle.tour) return erreur(`C'est au tour de ${salle.joueurs[salle.tour].nom}.`);
  const res = jeu.jouer(salle.partie, geste, r, t);
  if (!res.ok) return res;
  const j = salle.joueurs[r];
  j.points += res.points || 0;
  j.paires += res.paires ?? (res.paire ? 1 : 0);
  salle.tourDepuis = t;
  if (res.fini) finir(salle, t, true);
  return {
    ok: true,
    paire: !!res.paire,
    paires: res.paires || 0,
    points: res.points || 0,
    fini: salle.etat === 'finie',
  };
}

// L'heure passe (à chaque message, et à la demande d'un joueur qui attend) : les cartes qui se retournent, le tour qui
// passe, le temps d'une partie écoulé (ensemble, en course), une salle restée ouverte trop longtemps. → true si la
// salle a changé.
export function avancer(salle, t) {
  if (salle.etat === 'attente') {
    if (t - salle.cree > M().ATTENTE_MS) {
      salle.etat = 'fermee';
      salle.fin = t;
      return true;
    }
    return false;
  }
  if (salle.etat !== 'en-cours') return false;
  const jeu = JEUX_MJ[salle.jeu];
  const limite = jeu.tempsLimite(salle.niveau, salle.mode);
  if (limite > 0 && t - salle.debut > limite) {
    finir(salle, t, reussiFin(salle));
    return true;
  }
  let change = false;
  if (jeu.avancer(salle.partie, t)) {
    if (!jeu.simultane) suivant(salle, t);
    change = true;
  }
  if (salle.mode !== 'solo' && !jeu.simultane && t - salle.tourDepuis > M().TOUR_MS) {
    suivant(salle, t);
    change = true;
  }
  return change;
}

// `compte` quitte la salle : avant qu'elle commence, il en sort (l'hôte la ferme) ; en cours, il ne joue plus (seul,
// la partie finit ; à plusieurs, le dernier resté chacun-pour-soi gagne).
export function quitter(salle, compte, t) {
  const r = rangDe(salle, compte);
  if (r < 0) return { ok: true };
  if (salle.etat === 'attente') {
    if (salle.hote === compte) {
      salle.etat = 'fermee';
      salle.fin = t;
    } else salle.joueurs.splice(r, 1);
    return { ok: true };
  }
  if (salle.etat !== 'en-cours') return { ok: true };
  salle.joueurs[r].parti = true;
  const restants = actifs(salle);
  if (salle.mode === 'solo') finir(salle, t, reussiFin(salle));
  else if (restants.length === 0) finir(salle, t, false);
  else if (salle.mode === 'duel' && restants.length === 1) finir(salle, t, true);
  else if (salle.tour === r) suivant(salle, t);
  return { ok: true };
}

// Ce que voient les joueurs de la salle (jamais une carte cachée).
export function vueSalle(salle) {
  const jeu = JEUX_MJ[salle.jeu];
  return {
    id: salle.id,
    jeu: salle.jeu,
    mode: salle.mode,
    niveau: salle.niveau,
    hote: salle.hote,
    etat: salle.etat,
    debut: salle.debut,
    fin: salle.fin,
    tour: salle.tour,
    tourDepuis: salle.tourDepuis,
    joueurs: salle.joueurs.map((j) => ({
      compte: j.compte,
      nom: j.nom,
      points: j.points,
      paires: j.paires,
      parti: j.parti,
    })),
    partie: salle.partie ? jeu.vue(salle.partie) : null,
    resultat: salle.resultat,
    gains: salle.gains || null,
    ...(jeu.tempsLimite(salle.niveau, salle.mode) > 0 && salle.debut != null
      ? { finA: salle.debut + jeu.tempsLimite(salle.niveau, salle.mode) }
      : {}),
  };
}

// La salle en peu de mots, pour la liste des parties ouvertes du monde.
export function resumeSalle(salle) {
  return {
    id: salle.id,
    jeu: salle.jeu,
    mode: salle.mode,
    niveau: salle.niveau,
    hote: salle.hote,
    etat: salle.etat,
    joueurs: salle.joueurs.map((j) => ({ compte: j.compte, nom: j.nom })),
  };
}
