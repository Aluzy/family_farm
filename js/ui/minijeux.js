/* ---------- La boîte de jeux : les mini-jeux (docs/jeu.md « les mini-jeux ») ----------
   Un appui sur une boîte de jeux posée (BLOCS_CARTE.fenetres, js/carte/ferme/config.js) ouvre sa fenêtre
   (STAGE_WINDOWS.minijeux, js/ui/stage-windows.js) : le choix du jeu (le Mémo du village, le Défi puzzle), de son
   niveau et du mode, la salle d'attente d'une partie à plusieurs, le plateau, puis le résultat.

   Qui tient la partie : seul et hors ligne, cette page (la salle du moteur, js/engine/minijeux/salle.js, à l'heure de
   l'appareil ; la fin passe par la commande minijeu.fin) ; sur l'île en ligne, seul ou à plusieurs, le monde
   (worker/src/monde.mjs) : la page lui envoie ses gestes (envoyerMj, js/ui/en-ligne.js) et montre la salle qu'il
   renvoie à tous (jamais une carte cachée) ; il paie lui-même les gains. Au puzzle, la pièce prise (le premier appui
   d'un échange) reste dans cette page : le monde ne reçoit que l'échange des deux pièces.

   Les appuis de la boîte ne passent pas par le registre des actions (js/ui/actions.js) : ce sont les gestes d'un jeu
   (data-jeu), comme ceux de l'échiquier. Un minuteur tourne tant qu'une partie est en cours : il ne réécrit que le
   chronomètre (pas toute la fenêtre), retourne les cartes à leur heure, et, en ligne, demande au monde de faire passer
   l'heure (« tic ») quand on attend. */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import {
  avancerSalle,
  JEUX_MJ,
  jouerSalle,
  mainCharacter,
  NOMS_MJ,
  nouvelleSalle,
  plateauPuzzle,
  poseesPuzzle,
  quitterSalle,
  recordMinijeu,
  resteDuJour,
  vueSalle,
} from '../engine/index.js';
import { state } from './store.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { executer } from './commandes.js';
import { compteEnLigne, ecouterMj, envoyerMj } from './en-ligne.js';
import { son } from './son.js';

const M = () => DATA.MINIJEUX;
const NOM_NIVEAU = { facile: 'Facile', normal: 'Normal', difficile: 'Difficile', expert: 'Expert' };
const NOM_MODE = { solo: 'Seul', duel: 'Chacun pour soi', coop: 'Ensemble' };
const nomMode = (jeu, mode) => (jeu === 'puzzle' && mode === 'duel' ? 'Course' : NOM_MODE[mode]);
const COLONNES = { 12: 4, 20: 5, 30: 6, 40: 8 };
const JEUX = {
  memo: {
    icone: '🎲',
    regle: "Retourne deux cartes : la même, la paire est à toi et tu rejoues. Les paires d'affilée rapportent plus.",
    niveau: (n) => `${M().MEMO.CARTES[n]} cartes`,
  },
  puzzle: {
    icone: '🧩',
    regle: 'Touche deux pièces pour les échanger. Une pièce à sa place y reste : refais la vue du village.',
    niveau: (n) => `${M().PUZZLE.COTES[n]} × ${M().PUZZLE.COTES[n]}`,
  },
};
const simultane = (jeu) => !!(JEUX_MJ[jeu] && JEUX_MJ[jeu].simultane);

let choix = { jeu: 'memo', niveau: 'facile', mode: 'solo' };
let locale = null; // la salle tenue par cette page (seul, hors ligne)
let vue = null; // la salle telle qu'on la voit (la locale, ou celle du monde)
let sallesMonde = []; // les parties du monde (en ligne), en peu de mots
let minuteur = null;
let dernierTic = 0;
let pris = null; // au puzzle : la place de la pièce prise (le premier appui d'un échange), dans la salle `prisDe`
let prisDe = null;

const moi = () => compteEnLigne() || 'moi';
const enLigne = () => !!compteEnLigne();
const t = () => Date.now();

/* ---------- ce que dit le monde ---------- */

ecouterMj((m) => {
  if (m.t === 'mj-salles') {
    sallesMonde = Array.isArray(m.salles) ? m.salles : [];
    // (sa partie en cours, retrouvée à la reconnexion : on la redemande)
    const mienne = sallesMonde.find(
      (s) => s.etat !== 'finie' && s.etat !== 'fermee' && s.joueurs.some((j) => j.compte === moi()),
    );
    if (mienne && (!vue || vue.id !== mienne.id)) envoyerMj({ a: 'tic', id: mienne.id });
    refresh();
    return;
  }
  if (m.t === 'mj-refus') {
    if (m.a !== 'tic') notify(`🌐 ${m.erreur || 'Refusé.'}`);
    return;
  }
  const s = m.salle;
  if (!s) return;
  noterResume(s);
  const dedans = s.joueurs.some((j) => j.compte === moi() && !j.parti);
  if (!dedans) {
    if (vue && vue.id === s.id) vue = null;
    refresh();
    return;
  }
  const avant = vue && vue.id === s.id ? vue : null;
  vue = s;
  sonsDuChangement(avant, s);
  if (s.etat === 'finie' && (!avant || avant.etat !== 'finie')) direFin(s);
  if (s.etat === 'fermee') {
    notify('🎲 La partie est fermée.');
    vue = null;
  }
  lancerMinuteur();
  refresh();
});

function noterResume(s) {
  const r = {
    id: s.id,
    jeu: s.jeu,
    mode: s.mode,
    niveau: s.niveau,
    hote: s.hote,
    etat: s.etat,
    joueurs: s.joueurs.map((j) => ({ compte: j.compte, nom: j.nom })),
  };
  const i = sallesMonde.findIndex((x) => x.id === s.id);
  if (s.etat === 'fermee') {
    if (i >= 0) sallesMonde.splice(i, 1);
  } else if (i >= 0) sallesMonde[i] = r;
  else sallesMonde.push(r);
}

/* ---------- les gestes ---------- */

// Hors ligne : la salle locale, puis ce qu'on en voit.
function majLocale() {
  vue = locale ? vueSalle(locale) : null;
}

function commencer() {
  if (enLigne()) {
    envoyerMj({ a: 'creer', jeu: choix.jeu, mode: choix.mode, niveau: choix.niveau });
    return;
  }
  const r = nouvelleSalle({
    id: `local-${t()}`,
    jeu: choix.jeu,
    mode: 'solo',
    niveau: choix.niveau,
    hote: 'moi',
    nom: nomJoueur(),
    graine: (Math.random() * 2 ** 32) >>> 0,
    t: t(),
  });
  if (!r.ok) {
    notify(r.error);
    return;
  }
  locale = r.salle;
  majLocale();
  son('ouvre');
  lancerMinuteur();
}

function nomJoueur() {
  const p = mainCharacter(state);
  return (p && p.prenom) || 'Toi';
}

// Un geste du jeu (Mémo : une carte retournée ; puzzle : deux pièces échangées).
function jouerGeste(geste) {
  if (!vue || vue.etat !== 'en-cours') return;
  if (enLigne() && !locale) {
    envoyerMj({ a: 'jouer', id: vue.id, geste });
    return;
  }
  const avant = vue;
  const r = jouerSalle(locale, 'moi', geste, t());
  if (!r.ok) {
    notify(r.error);
    return;
  }
  majLocale();
  sonsDuChangement(avant, vue);
  if (locale.etat === 'finie') finirLocale();
}

// Au puzzle, un appui sur la pièce de la place `i` : la prendre, la reposer, ou l'échanger avec celle qu'on tient.
function toucherPiece(i) {
  if (!vue || vue.etat !== 'en-cours' || !vue.partie) return;
  const pl = monPlateau(vue);
  if (!pl || pl.pieces[i] === i) return;
  const tenue = prisDe === vue.id ? pris : null;
  if (tenue === null || tenue === i || pl.pieces[tenue] === tenue) {
    pris = tenue === i ? null : i;
    prisDe = vue.id;
    son('onglet');
    return;
  }
  pris = null;
  jouerGeste({ a: tenue, b: i });
}

// Mon rang dans la salle, et mon puzzle (en course, le mien ; sinon le seul).
const monRang = (v) =>
  Math.max(
    0,
    v.joueurs.findIndex((j) => j.compte === moi()),
  );
const monPlateau = (v) => plateauPuzzle(v.partie, monRang(v));

// Une partie seule finie, hors ligne : ce qu'elle rapporte (minijeu.fin, par le moteur), puis le résultat (sans le
// dire quand on l'a quittée soi-même).
function finirLocale(dire = true) {
  const s = locale;
  const r = executer('minijeu.fin', { jeu: s.jeu, niveau: s.niveau, mode: s.mode, resultat: s.resultat });
  if (r.ok) s.gains = r.gains;
  majLocale();
  if (dire) direFin(vue);
}

function quitterPartie() {
  if (!vue) return;
  if (locale) {
    const enCours = locale.etat === 'en-cours';
    quitterSalle(locale, 'moi', t());
    if (enCours && locale.etat === 'finie') finirLocale(false);
    locale = null;
    vue = null;
    return;
  }
  envoyerMj({ a: 'quitter', id: vue.id });
  if (vue.etat === 'finie') vue = null;
}

function retourAccueil() {
  if (vue && vue.etat !== 'finie' && vue.etat !== 'fermee') return quitterPartie();
  locale = null;
  vue = null;
}

/* ---------- le temps qui passe ---------- */

function lancerMinuteur() {
  if (minuteur || typeof setInterval === 'undefined') return;
  minuteur = setInterval(pas, 250);
}

function pas() {
  if (!vue || vue.etat !== 'en-cours') {
    clearInterval(minuteur);
    minuteur = null;
    return;
  }
  const maintenant = t();
  if (locale) {
    const avant = vue;
    if (avancerSalle(locale, maintenant)) {
      majLocale();
      sonsDuChangement(avant, vue);
      if (locale.etat === 'finie') finirLocale();
      refresh();
    }
  } else {
    // (en ligne : deux cartes à retourner, un tour trop long, le temps ensemble écoulé : le monde le fait au « tic »)
    const p = vue.partie;
    const attendu =
      (p && p.cacherA && maintenant >= p.cacherA) ||
      (vue.mode !== 'solo' && !simultane(vue.jeu) && maintenant - vue.tourDepuis > M().TOUR_MS) ||
      (vue.finA && maintenant >= vue.finA);
    if (attendu && maintenant - dernierTic > 1000) {
      dernierTic = maintenant;
      envoyerMj({ a: 'tic', id: vue.id });
    }
  }
  const el = typeof document !== 'undefined' && document.getElementById('mj-chrono');
  if (el) el.textContent = chrono(vue, maintenant);
}

const coups = (n) => `${n} coup${n > 1 ? 's' : ''}`;
const points = (n) => `${n} point${n > 1 ? 's' : ''}`;
const deuxChiffres = (n) => String(n).padStart(2, '0');
const duree = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${deuxChiffres(s % 60)}`;
};
function chrono(v, maintenant) {
  if (!v || v.debut == null) return '0:00';
  if (v.finA) return `⏳ ${duree(v.finA - (v.fin || maintenant))}`;
  return `⏱️ ${duree((v.fin || maintenant) - v.debut)}`;
}

/* ---------- les sons et les messages ---------- */

function sonsDuChangement(avant, apres) {
  if (!apres || !apres.partie) return;
  const pa = avant && avant.partie;
  if (apres.jeu === 'puzzle') {
    const mises = (v) => (v && v.partie ? v.partie.plateaux.reduce((n, pl) => n + poseesPuzzle(pl), 0) : 0);
    const miennes = (v) => (v && v.partie ? poseesPuzzle(monPlateau(v)) : 0);
    if (pa && miennes(apres) > miennes(avant)) son('decouverte');
    else if (pa && mises(apres) > mises(avant)) son('info');
    return;
  }
  const trouvees = (p) => (p ? p.cartes.filter((c) => c && c.par >= 0).length : 0);
  if (pa && trouvees(apres.partie) > trouvees(pa)) son('decouverte');
  else if (pa && apres.partie.ouvertes.length > pa.ouvertes.length) son('onglet');
  else if (pa && apres.partie.cacherA && !pa.cacherA) son('info');
}

function direFin(v) {
  if (!v || !v.resultat) return;
  const r = v.resultat;
  const mien = r.joueurs.find((j) => j.compte === moi());
  const gain = (v.gains || []).find((g) => g.compte === moi());
  const pieces = gain && gain.pieces ? ` +${gain.pieces} 💰` : '';
  if (v.jeu === 'puzzle') direFinPuzzle(v, r, mien, pieces);
  else if (v.mode === 'coop')
    notify(
      r.reussi
        ? `🎲 Toutes les paires trouvées ensemble !${pieces}`
        : '🎲 Le temps est écoulé : il restait des paires.',
    );
  else if (v.mode === 'duel')
    notify(mien && mien.issue === 'fini' ? `🎲 Tu gagnes la partie !${pieces}` : `🎲 Partie finie.${pieces}`);
  else if (r.reussi) notify(`🎲 Toutes les paires en ${coups(r.coups)}, ${duree(r.ms)}.${pieces}`);
  son(mien && mien.issue === 'fini' ? 'reussite' : 'info');
}

function direFinPuzzle(v, r, mien, pieces) {
  if (v.mode === 'coop')
    notify(
      r.reussi ? `🧩 Le puzzle est fini, ensemble !${pieces}` : "🧩 Le temps est écoulé : le puzzle n'est pas fini.",
    );
  else if (v.mode === 'duel') {
    const premier = r.joueurs.find((j) => j.issue === 'fini');
    if (mien && mien.issue === 'fini')
      notify(
        r.reussi
          ? `🧩 Tu as fini le premier !${pieces}`
          : `🧩 Le temps est écoulé : tu as le plus de pièces !${pieces}`,
      );
    else notify(premier ? `🧩 ${premier.nom} gagne la course.${pieces}` : `🧩 Le temps est écoulé.${pieces}`);
  } else if (r.reussi) notify(`🧩 Puzzle fini en ${coups(r.coups)}, ${duree(r.ms)}.${pieces}`);
}

/* ---------- la fenêtre ---------- */

const bouton = (jeu, texte, attrs = '', classe = 'btn') =>
  `<button type="button" class="${classe}" data-jeu="${jeu}"${attrs}>${texte}</button>`;

function accueilHtml() {
  const enL = enLigne();
  const J = JEUX[choix.jeu];
  const jeux = Object.keys(JEUX)
    .map((k) =>
      bouton(
        'mj-choisir',
        `<span aria-hidden="true">${JEUX[k].icone}</span> ${NOMS_MJ[k]}`,
        ` data-mj="${k}" aria-pressed="${choix.jeu === k}"`,
        `btn mj-choix${choix.jeu === k ? ' primary' : ''}`,
      ),
    )
    .join('');
  const niveaux = M()
    .NIVEAUX.map((n) =>
      bouton(
        'mj-niveau',
        `${NOM_NIVEAU[n]}<small>${J.niveau(n)}</small>`,
        ` data-niveau="${n}" aria-pressed="${choix.niveau === n}"`,
        `btn mj-choix${choix.niveau === n ? ' primary' : ''}`,
      ),
    )
    .join('');
  const modes = (enL ? ['solo', 'duel', 'coop'] : ['solo'])
    .map((m) =>
      bouton(
        'mj-mode',
        nomMode(choix.jeu, m),
        ` data-mode="${m}" aria-pressed="${choix.mode === m}"`,
        `btn mj-choix${choix.mode === m ? ' primary' : ''}`,
      ),
    )
    .join('');
  const rec = recordMinijeu(state, moi(), choix.jeu, choix.niveau);
  const record = rec ? `<p class="mj-record">🏆 Ta meilleure partie : ${coups(rec.coups)}, ${duree(rec.ms)}</p>` : '';
  const reste = resteDuJour(state, moi());
  const aRejoindre = enL
    ? sallesMonde.filter((s) => s.etat === 'attente' && !s.joueurs.some((j) => j.compte === moi()))
    : [];
  const ouvertes = aRejoindre.length
    ? `<div class="mj-ouvertes"><strong>Des parties t'attendent</strong>${aRejoindre.map((s) => `<div class="row mj-ouverte"><span>${escapeHtml(s.joueurs[0] ? s.joueurs[0].nom : '?')} · ${NOMS_MJ[s.jeu]}, ${NOM_NIVEAU[s.niveau].toLowerCase()}, ${nomMode(s.jeu, s.mode).toLowerCase()} (${s.joueurs.length}/${M().JOUEURS_MAX})</span>${bouton('mj-rejoindre', 'Rejoindre', ` data-id="${escapeHtml(s.id)}"`)}</div>`).join('')}</div>`
    : '';
  const seulHorsLigne = enL
    ? ''
    : '<p class="mj-aide">À plusieurs (2 à 4) : sur ton île en ligne, avec tes amis (⚙️ Options › Jeu en ligne).</p>';
  const limite = JEUX_MJ[choix.jeu].tempsLimite(choix.niveau, choix.mode);
  const texteMode =
    choix.jeu === 'puzzle'
      ? {
          coop: `Ensemble : un même puzzle, tous en même temps, en ${duree(limite)}.`,
          duel: `Course : chacun son puzzle, le même ; le premier qui le finit gagne (${duree(limite)} au plus).`,
        }
      : {
          coop: `Ensemble : toutes les paires en ${duree(limite)}, chacun son tour.`,
          duel: 'Chacun pour soi, chacun son tour : le plus de points gagne.',
        };
  const coop = texteMode[choix.mode] ? `<p class="mj-aide">${texteMode[choix.mode]}</p>` : '';
  return `<div class="mj-accueil">
    <div class="mj-ligne" role="group" aria-label="Jeu">${jeux}</div>
    <div class="mj-jeu"><span class="mj-jeu-icone" aria-hidden="true">${J.icone}</span><div><strong>${NOMS_MJ[choix.jeu]}</strong><p>${J.regle}</p></div></div>
    <div class="mj-ligne" role="group" aria-label="Niveau">${niveaux}</div>
    <div class="mj-ligne ${enL ? 'trois' : 'un'}" role="group" aria-label="Mode">${modes}</div>
    ${coop}${record}
    <div class="row mj-actions">${bouton('mj-commencer', choix.mode === 'solo' ? 'Jouer' : 'Ouvrir une partie', '', 'btn primary')}</div>
    <p class="mj-aide">💰 Encore ${reste} pièce${reste > 1 ? 's' : ''} à gagner aujourd'hui aux mini-jeux.</p>
    ${seulHorsLigne}${ouvertes}
  </div>`;
}

function attenteHtml(v) {
  const hote = v.hote === moi();
  const joueurs = v.joueurs
    .map((j) => `<li>${escapeHtml(j.nom)}${j.compte === v.hote ? ' (a ouvert la partie)' : ''}</li>`)
    .join('');
  const lancer = hote ? bouton('mj-lancer', 'Commencer', v.joueurs.length < 2 ? ' disabled' : '', 'btn primary') : '';
  return `<div class="mj-attente">
    <p><strong>${NOMS_MJ[v.jeu]}</strong> · ${NOM_NIVEAU[v.niveau]} · ${nomMode(v.jeu, v.mode)}</p>
    <ul class="mj-joueurs">${joueurs}</ul>
    <p class="mj-aide">${hote ? (v.joueurs.length < 2 ? "Les membres de l'île voient ta partie dans leur boîte de jeux : attends qu'un ami entre." : 'Tout le monde est là ? Commence.') : 'Celui qui a ouvert la partie la lance.'}</p>
    <div class="row mj-actions">${lancer}${bouton('mj-quitter', 'Quitter')}</div>
  </div>`;
}

function carteHtml(c, i, v) {
  const D = M().MEMO.DESSINS;
  const peut =
    v.etat === 'en-cours' && !c && v.joueurs[v.tour] && v.joueurs[v.tour].compte === moi() && !v.partie.cacherA;
  if (!c)
    return `<button type="button" class="mj-carte" data-jeu="mj-carte" data-i="${i}" aria-label="Carte cachée ${i + 1}"${peut ? '' : ' aria-disabled="true"'}><span class="mj-dos"></span></button>`;
  const d = D[c.k] || { e: '🎲', nom: '?' };
  const classe = c.par >= 0 ? ' trouvee' : ' ouverte';
  const qui = c.par >= 0 && v.joueurs.length > 1 ? ` mj-j${c.par}` : '';
  return `<button type="button" class="mj-carte${classe}${qui}" aria-label="${escapeHtml(d.nom)}" aria-disabled="true"><span class="mj-face">${d.e}</span></button>`;
}

// (une pièce du puzzle : sa part de la vue, dans la planche des vues, assets/puzzles.webp)
function fondPiece(image, cote, k) {
  const n = M().PUZZLE.IMAGES.length;
  const x = ((image * cote + (k % cote)) / (n * cote - 1)) * 100;
  const y = cote > 1 ? (Math.floor(k / cote) / (cote - 1)) * 100 : 0;
  return `background-size: ${n * cote * 100}% ${cote * 100}%; background-position: ${x.toFixed(4)}% ${y.toFixed(4)}%`;
}

function puzzleHtml(v) {
  const p = v.partie;
  const pl = monPlateau(v);
  const r = monRang(v);
  const total = p.cote * p.cote;
  const mises = poseesPuzzle(pl);
  const tenue = prisDe === v.id && pris !== null && pl.pieces[pris] !== pris ? pris : null;
  const vueNom = (M().PUZZLE.IMAGES[p.image] || {}).nom || 'La vue';
  const n = M().PUZZLE.IMAGES.length;
  const modele = `<span class="mj-modele" role="img" aria-label="${escapeHtml(vueNom)}" style="background-size: ${n * 100}% 100%; background-position: ${((p.image / (n - 1)) * 100).toFixed(4)}% 0"></span>`;
  const pieces = pl.pieces
    .map((k, i) => {
      const placee = k === i;
      const classe = `mj-piece${placee ? ' posee' : ''}${tenue === i ? ' prise' : ''}`;
      const etat = placee ? ' aria-disabled="true"' : ` aria-pressed="${tenue === i}"`;
      return `<button type="button" class="${classe}" data-jeu="mj-piece" data-i="${i}" aria-label="Pièce ${i + 1}${placee ? ', à sa place' : ''}"${etat} style="${fondPiece(p.image, p.cote, k)}"></button>`;
    })
    .join('');
  // (à plusieurs : en course, où en est chacun ; ensemble, les pièces que chacun a mises)
  const autres =
    v.joueurs.length > 1
      ? `<ol class="mj-scores">${v.joueurs
          .map((j, k) => {
            const fait = p.course ? `${poseesPuzzle(p.plateaux[k])}/${total}` : `${j.paires}`;
            return `<li class="mj-j${k}${j.parti ? ' parti' : ''}">${escapeHtml(j.nom)} <span class="num">${fait}</span></li>`;
          })
          .join('')}</ol>`
      : '';
  const mesCoups = p.course ? p.coupsDe[r] || 0 : p.coups;
  return `<div class="mj-partie">
    <div class="mj-tete"><span id="mj-chrono" class="num">${chrono(v, t())}</span><span class="num">${coups(mesCoups)}</span><span class="num">🧩 ${mises}/${total}</span></div>
    ${autres}
    <div class="mj-puzzle-tete">${modele}<p class="mj-aide"><strong>${escapeHtml(vueNom)}</strong><br>${tenue === null ? 'Touche une pièce, puis celle avec qui l’échanger.' : 'Touche la pièce avec qui l’échanger.'}</p></div>
    <div class="mj-puzzle" id="mj-plateau" style="--mj-cote: ${p.cote}">${pieces}</div>
    <div class="row mj-actions">${bouton('mj-quitter', 'Quitter la partie')}</div>
  </div>`;
}

function partieHtml(v) {
  if (v.jeu === 'puzzle') return puzzleHtml(v);
  const p = v.partie;
  const cols = COLONNES[p.cartes.length] || 6;
  const tour = v.joueurs[v.tour];
  const aMoi = tour && tour.compte === moi();
  const scores =
    v.joueurs.length > 1
      ? `<ol class="mj-scores">${v.joueurs.map((j, k) => `<li class="mj-j${k}${k === v.tour ? ' tour' : ''}${j.parti ? ' parti' : ''}">${escapeHtml(j.nom)} <span class="num">${j.points}</span></li>`).join('')}</ol>`
      : '';
  const qui =
    v.joueurs.length > 1
      ? `<p class="mj-tour" aria-live="polite">${aMoi ? 'À toi de jouer' : `Au tour de ${escapeHtml(tour ? tour.nom : '?')}`}</p>`
      : '';
  const serie = p.serie > 1 ? ` · série ×${p.serie}` : '';
  return `<div class="mj-partie">
    <div class="mj-tete"><span id="mj-chrono" class="num">${chrono(v, t())}</span><span class="num">${coups(p.coups)}${serie}</span>${v.joueurs.length === 1 ? `<span class="num">${points(v.joueurs[0].points)}</span>` : ''}</div>
    ${scores}${qui}
    <div class="mj-plateau${cols > 6 ? ' serre' : ''}" id="mj-plateau" style="--mj-cols: ${cols}">${p.cartes.map((c, i) => carteHtml(c, i, v)).join('')}</div>
    <div class="row mj-actions">${bouton('mj-quitter', 'Quitter la partie')}</div>
  </div>`;
}

function finHtml(v) {
  const r = v.resultat;
  const gains = v.gains || [];
  const ligne = (j) => {
    const g = gains.find((x) => x.compte === j.compte);
    const issue = j.issue === 'parti' ? 'parti' : v.mode === 'duel' && j.issue === 'fini' ? '🏆' : '';
    return `<li>${escapeHtml(j.nom)} <span class="num">${points(j.points)}</span> ${issue}${g && g.pieces ? ` <span class="num">+${g.pieces} 💰</span>` : ''}</li>`;
  };
  const classes = [...r.joueurs].sort((a, b) => b.points - a.points);
  const puzzle = v.jeu === 'puzzle';
  const titre =
    v.mode === 'coop'
      ? r.reussi
        ? puzzle
          ? 'Le puzzle est fini, ensemble !'
          : 'Toutes les paires, ensemble !'
        : 'Le temps est écoulé.'
      : v.mode === 'duel'
        ? puzzle
          ? 'Course finie'
          : 'Partie finie'
        : r.reussi
          ? 'Bravo !'
          : 'Partie arrêtée';
  const rec = v.mode === 'solo' ? recordMinijeu(state, moi(), v.jeu, v.niveau) : null;
  const record =
    rec && rec.coups === r.coups && rec.ms === r.ms
      ? '<p class="mj-record">🏆 Ta meilleure partie à ce niveau !</p>'
      : '';
  return `<div class="mj-fin">
    <p class="mj-titre"><strong>${titre}</strong></p>
    ${puzzle && r.reussi && v.partie ? `<span class="mj-modele grand" role="img" aria-label="${escapeHtml((M().PUZZLE.IMAGES[v.partie.image] || {}).nom || '')}" style="background-size: ${M().PUZZLE.IMAGES.length * 100}% 100%; background-position: ${((v.partie.image / (M().PUZZLE.IMAGES.length - 1)) * 100).toFixed(4)}% 0"></span>` : ''}
    <p class="num">${v.mode === 'duel' && puzzle ? duree(r.ms) : `${coups(r.coups)} · ${duree(r.ms)}`}</p>
    <ol class="mj-classement">${classes.map(ligne).join('')}</ol>
    ${record}
    <div class="row mj-actions">${bouton('mj-rejouer', 'Rejouer', '', 'btn primary')}${bouton('mj-retour', 'Retour')}</div>
  </div>`;
}

export function renderMinijeux() {
  if (vue && vue.etat === 'attente') return attenteHtml(vue);
  if (vue && vue.etat === 'en-cours') return partieHtml(vue);
  if (vue && vue.etat === 'finie') return finHtml(vue);
  return accueilHtml();
}

// À l'ouverture de la boîte : en ligne, la liste des parties est celle que le monde a dite ; une partie en cours reprend
// son minuteur.
export function ouvrirMinijeux() {
  if (vue && vue.etat === 'en-cours') lancerMinuteur();
}

// (une Map, pas un objet : ce ne sont pas des actions du registre, scripts/check-actions.mjs)
const GESTES = new Map([
  [
    'mj-choisir',
    (el) => {
      if (JEUX[el.dataset.mj]) choix.jeu = el.dataset.mj;
    },
  ],
  [
    'mj-niveau',
    (el) => {
      choix.niveau = el.dataset.niveau;
    },
  ],
  [
    'mj-mode',
    (el) => {
      choix.mode = el.dataset.mode;
    },
  ],
  ['mj-commencer', () => commencer()],
  ['mj-rejoindre', (el) => envoyerMj({ a: 'rejoindre', id: el.dataset.id })],
  ['mj-lancer', () => vue && envoyerMj({ a: 'lancer', id: vue.id })],
  ['mj-carte', (el) => jouerGeste({ carte: Number(el.dataset.i) })],
  ['mj-piece', (el) => toucherPiece(Number(el.dataset.i))],
  ['mj-quitter', () => quitterPartie()],
  [
    'mj-rejouer',
    () => {
      if (vue) choix = { jeu: vue.jeu, niveau: vue.niveau, mode: vue.mode };
      retourAccueil();
      if (choix.mode === 'solo' || enLigne()) commencer();
    },
  ],
  ['mj-retour', () => retourAccueil()],
]);

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-jeu]') : null;
    const geste = el && GESTES.get(el.dataset.jeu);
    if (!geste || el.disabled) return;
    geste(el);
    refresh();
  });
}

// (les tests : la salle vue, la salle locale)
export const _minijeux = { vue: () => vue, locale: () => locale };
