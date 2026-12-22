/* ---------- Les échecs : la fenêtre du coffret (docs/jeu.md « les jeux du salon ») ----------
   Un appui sur une table d'échecs posée (BLOCS_CARTE.fenetres, js/carte/ferme/config.js) ouvre le coffret ouvert
   (STAGE_WINDOWS.echecs, js/ui/stage-windows.js ; scripts/ui/fenetres.py « le coffret d'échecs ») : le couvercle
   levé, doublé de velours, range dans ses alvéoles les pièces prises ; l'échiquier de marqueterie est dans le
   coffret ; en dessous, qui joue, ses étoiles et ses points.
   Sans partie en cours : choisir son adversaire parmi les villageois. Le joueur a les blancs ; il touche une pièce,
   puis la case où elle va (les coups permis sont marqués) ; un pion qui arrive au bout demande sa pièce. Le
   villageois réfléchit un moment (ECHECS.REFLEXION, data/jeux.json), puis joue (js/engine/jeux.js).

   Les appuis de l'échiquier ne passent pas par le registre des actions (js/ui/actions.js) : ce sont les gestes
   d'un jeu, comme ceux de la carte, pas des boutons de l'interface ; leur écouteur est ici (data-jeu). */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { trouverVillageois } from '../engine/villageois.js';
import {
  abandonnerEchecs,
  adversairesEchecs,
  arriveesEchecs,
  commencerEchecs,
  etoilesJeu,
  jouerEchecs,
  partieEchecs,
  pointsJeu,
  repondreEchecs,
  JOUEUR,
} from '../engine/index.js';
import { enEchec } from '../engine/echecs.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';

const ORDRE = 'KDTFCP'; // (l'ordre des pièces dans assets/ui/echecs_pieces.png)
const NOMS = { K: 'roi', D: 'dame', T: 'tour', F: 'fou', C: 'cavalier', P: 'pion' };
let choisie = -1; // la case de la pièce touchée
let promotion = null; // { de, a } : le pion arrivé au bout attend sa pièce
let reflechit = false;

const nomDe = (id) => {
  const v = trouverVillageois(state, id);
  return v ? v.prenom : 'Un villageois';
};
const etoiles = (n) =>
  `<span class="jeu-etoiles" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 4">${'<i class="plein"></i>'.repeat(n)}${'<i></i>'.repeat(4 - n)}</span>`;

// Une pièce (son dessin dans echecs_pieces.png) ; `x` : sa lettre (majuscule : blanche).
function pieceHtml(x, classe = 'echecs-piece') {
  const k = ORDRE.indexOf(x.toUpperCase()) + (x === x.toUpperCase() ? 0 : 6);
  return `<span class="${classe}" style="--k: ${k}" role="img" aria-label="${x === x.toUpperCase() ? '' : ''}${NOMS[x.toUpperCase()]} ${x === x.toUpperCase() ? 'blanc' : 'noir'}"></span>`;
}

// Les pièces prises d'un camp, rangées par sorte dans les alvéoles (leur nombre si plus d'une).
function alveoles(prises, titre) {
  const compte = {};
  for (const x of prises) compte[x] = (compte[x] || 0) + 1;
  const sortes = Object.keys(compte).sort((a, b) => ORDRE.indexOf(a.toUpperCase()) - ORDRE.indexOf(b.toUpperCase()));
  const cases = [];
  for (let k = 0; k < 5; k++) {
    const x = sortes[k];
    cases.push(
      `<span class="echecs-alveole">${x ? pieceHtml(x) + (compte[x] > 1 ? `<b class="num">${compte[x]}</b>` : '') : ''}</span>`,
    );
  }
  return `<div class="echecs-rangee"><span class="echecs-rangee-titre">${titre}</span>${cases.join('')}</div>`;
}

function echiquierHtml(p) {
  const pos = p.position;
  const arrivees = choisie >= 0 ? new Set(arriveesEchecs(state, choisie)) : new Set();
  const roiEnEchec = enEchec(pos) ? pos.b.indexOf(pos.t === 'b' ? 'K' : 'k') : -1;
  const cases = [];
  for (let i = 0; i < 64; i++) {
    const r = Math.floor(i / 8),
      c = i % 8;
    const clair = (r + c) % 2 === 0;
    const k = (clair ? 0 : 6) + ((c * 3 + r * 5) % 6);
    const x = pos.b[i];
    const classes = ['echecs-case'];
    if (p.dernier && (p.dernier.de === i || p.dernier.a === i)) classes.push('dernier');
    const marques = [];
    if (i === roiEnEchec) marques.push('<span class="echecs-marque echec"></span>');
    if (i === choisie) marques.push('<span class="echecs-marque choisie"></span>');
    if (arrivees.has(i)) marques.push(`<span class="echecs-marque ${x ? 'prise' : 'point'}"></span>`);
    const nom = 'abcdefgh'[c] + (8 - r);
    cases.push(
      `<button type="button" class="${classes.join(' ')}" style="--k: ${k}" data-jeu="echecs-case" data-i="${i}" aria-label="${nom}${x ? ` : ${NOMS[x.toUpperCase()]} ${x === x.toUpperCase() ? 'blanc' : 'noir'}` : ''}">${marques.join('')}${x ? pieceHtml(x) : ''}</button>`,
    );
  }
  return `<div class="echecs-plateau"><div class="echecs-echiquier" role="grid" aria-label="Échiquier">${cases.join('')}</div></div>`;
}

function choixPromotion() {
  return `<div class="echecs-promo" role="group" aria-label="Le pion devient…">${['D', 'T', 'F', 'C']
    .map(
      (s) =>
        `<button type="button" class="echecs-promo-btn" data-jeu="echecs-promo" data-piece="${s}" aria-label="${NOMS[s]}">${pieceHtml(s)}</button>`,
    )
    .join('')}</div>`;
}

const RESULTAT = { gagne: 'Tu as gagné', perdu: 'Tu as perdu', nulle: 'Partie nulle' };

function finHtml() {
  const f = state.jeux && state.jeux.fin;
  if (!f || f.jeu !== 'echecs') return '';
  const signe = f.gain > 0 ? `+${f.gain}` : `${f.gain}`;
  return `<p class="echecs-fin"><strong>${RESULTAT[f.resultat]}</strong> contre ${escapeHtml(nomDe(f.adversaire))} (${escapeHtml(f.comment)}) · <span class="num">${signe}</span> points</p>`;
}

function choixAdversaire() {
  const liste = adversairesEchecs(state);
  const lignes = liste.length
    ? liste
        .map(
          (a) =>
            `<button type="button" class="echecs-adversaire" data-jeu="echecs-commencer" data-id="${escapeHtml(a.id)}"><span class="nom">${escapeHtml(a.nom)}</span>${etoiles(a.etoiles)}<span class="num">${a.points}</span></button>`,
        )
        .join('')
    : '<p class="muted">Aucun villageois sur l’île pour l’instant : il faut un adversaire.</p>';
  return `<div class="echecs-velours">${finHtml()}<p class="echecs-consigne">Choisis ton adversaire</p><div class="echecs-adversaires">${lignes}</div></div>
    <p class="echecs-points">Tes points : <span class="num">${pointsJeu(state, JOUEUR, 'echecs')}</span></p>`;
}

export function renderEchecs() {
  const p = partieEchecs(state);
  if (!p) return choixAdversaire();
  const nom = escapeHtml(nomDe(p.adversaire));
  const tour = p.position.t === 'b';
  const etat = promotion
    ? 'Ton pion arrive au bout : choisis sa pièce.'
    : tour
      ? enEchec(p.position)
        ? 'Échec ! À toi de jouer.'
        : 'À toi de jouer.'
      : `${nom} réfléchit…`;
  const releve = p.coups.slice(-6);
  const debut = p.coups.length - releve.length;
  const coups = releve
    .map(
      (c, k) =>
        `${(debut + k) % 2 === 0 ? `<span class="muted">${Math.floor((debut + k) / 2) + 1}.</span> ` : ''}${escapeHtml(c)}`,
    )
    .join(' ');
  return `<div class="echecs-velours">${alveoles(p.prises.n, 'Tes prises')}${alveoles(p.prises.b, 'Ses prises')}</div>
    <div class="echecs-charniere" aria-hidden="true"></div>
    ${echiquierHtml(p)}
    ${promotion ? choixPromotion() : ''}
    <p class="echecs-tour${tour ? '' : ' attend'}" aria-live="polite">${etat}</p>
    <p class="echecs-qui">${nom} ${etoiles(etoilesJeu(state, p.adversaire, 'echecs'))} <span class="num">${pointsJeu(state, p.adversaire, 'echecs')}</span> points</p>
    ${coups ? `<p class="echecs-releve num">${coups}</p>` : ''}
    <div class="row echecs-actions"><button type="button" class="btn" data-jeu="echecs-abandonner">Abandonner</button></div>`;
}

// Après un coup : la fin de la partie, dite au joueur.
function direFin(fin) {
  if (!fin) return;
  notify(
    `${DATA.OBJETS.meuble_table_echecs.icone} ${RESULTAT[fin.resultat]} (${fin.comment}) : ${fin.gain > 0 ? '+' : ''}${fin.gain} points.`,
  );
}

// Le villageois répond, après un moment.
function faireRepondre() {
  if (reflechit) return;
  reflechit = true;
  setTimeout(
    () => {
      reflechit = false;
      const r = repondreEchecs(state);
      if (r.ok) {
        persistState();
        direFin(r.fin);
      }
      refresh();
    },
    (DATA.JEUX && DATA.JEUX.ECHECS && DATA.JEUX.ECHECS.REFLEXION) || 700,
  );
}

function jouerVers(de, a, piece) {
  const r = jouerEchecs(state, de, a, piece);
  choisie = -1;
  promotion = null;
  if (!r.ok) {
    notify(r.message);
    return;
  }
  persistState();
  if (r.fin) direFin(r.fin);
  else faireRepondre();
}

function toucherCase(i) {
  const p = partieEchecs(state);
  if (!p || p.position.t !== 'b' || promotion) return;
  const x = p.position.b[i];
  if (choisie >= 0 && arriveesEchecs(state, choisie).includes(i)) {
    const pion = p.position.b[choisie] === 'P';
    if (pion && i < 8) promotion = { de: choisie, a: i };
    else jouerVers(choisie, i);
  } else if (x && x === x.toUpperCase()) choisie = choisie === i ? -1 : i;
  else choisie = -1;
}

function commencer(el) {
  const r = commencerEchecs(state, el.dataset.id);
  notify(r.message);
  if (r.ok) {
    choisie = -1;
    promotion = null;
    persistState();
  }
}

function abandonner() {
  const r = abandonnerEchecs(state);
  if (r.ok) {
    choisie = -1;
    promotion = null;
    persistState();
    direFin(r.fin);
  }
}

// (une Map, pas un objet : ce ne sont pas des actions du registre, scripts/check-actions.mjs)
const GESTES = new Map([
  ['echecs-case', (el) => toucherCase(Number(el.dataset.i))],
  ['echecs-promo', (el) => promotion && jouerVers(promotion.de, promotion.a, el.dataset.piece)],
  ['echecs-commencer', commencer],
  ['echecs-abandonner', abandonner],
]);

document.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-jeu]') : null;
  const geste = el && GESTES.get(el.dataset.jeu);
  if (!geste) return;
  geste(el);
  refresh();
});

// Une partie laissée au tour du villageois (la page rechargée pendant qu'il réfléchissait) : il joue en rouvrant.
export function reprendreEchecs() {
  const p = partieEchecs(state);
  if (p && p.position.t === 'n') faireRepondre();
}
