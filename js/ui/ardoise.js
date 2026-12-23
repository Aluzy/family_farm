/* ---------- L'ardoise des scores : sa fenêtre (docs/jeu.md « les jeux du salon ») ----------
   Un appui sur l'ardoise des scores accrochée au mur ouvre l'ardoise (la maquette A2 ; BLOCS_CARTE.fenetres,
   js/carte/ferme/config.js ; STAGE_WINDOWS.ardoise, js/ui/stage-windows.js ; scripts/ui/fenetres.py, « A2 ») :
   - deux étiquettes de bois, Échecs et Billard : un classement par jeu (la musique n'en a pas) ;
   - le podium à la craie (les trois premiers et leur médaille), puis les suivants, chacun avec son signe (la maison
     d'un villageois, le globe d'un joueur en ligne, l'étoile pour toi) et ses points ;
   - au pied : ton rang et tes points de la semaine, et les dernières parties que les villageois ont jouées entre eux.
   Les joueurs en ligne : connecté au jeu en ligne, la page publie tes points et lit les meilleurs (POST /compte/scores,
   worker/src/scores.mjs) à l'ouverture de l'ardoise ; sans compte, l'ardoise n'a que toi et les villageois.
   Les onglets sont des gestes de jeu (data-jeu, comme l'échiquier : js/ui/echecs.js), pas des actions du registre. */

import { escapeHtml } from '../engine/format.js';
import { ardoise, scoresPublies } from '../engine/index.js';
import { appelServeur, compteGarde } from './compte.js';
import { state } from './store.js';
import { refresh } from './render.js';

const NOMS = { echecs: 'Échecs', billard: 'Billard' };
let jeu = 'echecs';
let enLigne = null; // la dernière réponse du serveur ({ echecs: [...], billard: [...] }), ou null
let demande = false;

// La fenêtre s'ouvre : les points publiés, les joueurs en ligne relus (une fois par ouverture).
export function ouvrirArdoise() {
  if (demande || !compteGarde()) return;
  demande = true;
  appelServeur('/compte/scores', { corps: scoresPublies(state) }).then((r) => {
    demande = false;
    if (!r.ok) return;
    enLigne = r;
    if (document.querySelector('.ardoise-tableau')) refresh();
  });
}

const signe = (qui) => (qui === 'joueur' ? 'toi' : qui === 'en-ligne' ? 'en-ligne' : 'village');
const rangDit = (n) => (n === 1 ? '1er' : `${n}e`);
const gainDit = (g) => (g > 0 ? `+${g}` : String(g));

function marche(l, place) {
  if (!l) return `<div class="ardoise-marche ardoise-${place}"></div>`;
  return `<div class="ardoise-marche ardoise-${place}${l.qui === 'joueur' ? ' moi' : ''}">
      <i class="ardoise-medaille" style="--m: ${l.rang - 1}"></i>
      <span class="nom">${escapeHtml(l.nom)}</span><span class="num">${l.points}</span>
      <i class="ardoise-chiffre" aria-hidden="true">${l.rang}</i>
    </div>`;
}

function soireesHtml(soirees) {
  if (!soirees.length) return '';
  const p = soirees[0];
  const texte =
    p.score === 0.5
      ? `${escapeHtml(p.nomA)} et ${escapeHtml(p.nomB)} ont fait match nul`
      : `${escapeHtml(p.score === 1 ? p.nomA : p.nomB)} a battu ${escapeHtml(p.score === 1 ? p.nomB : p.nomA)}`;
  return `<p class="ardoise-soiree">Dernière partie au village : ${texte}.</p>`;
}

export function renderArdoise() {
  const a = ardoise(state, jeu, enLigne ? enLigne[jeu] : []);
  const [premier, deuxieme, troisieme] = a.lignes;
  const onglets = Object.keys(NOMS)
    .map(
      (j) =>
        `<button type="button" class="ardoise-etiquette${j === jeu ? ' choisie' : ''}" data-jeu="ardoise-jeu" data-id="${j}" aria-pressed="${j === jeu}">${NOMS[j]}</button>`,
    )
    .join('');
  const suite = a.lignes
    .slice(3, 12)
    .map(
      (l) =>
        `<li class="${l.qui === 'joueur' ? 'moi' : ''}"><span class="num rang">${l.rang}.</span><i class="ardoise-picto ${signe(l.qui)}" aria-label="${l.qui === 'en-ligne' ? 'en ligne' : l.qui === 'joueur' ? 'toi' : 'villageois'}"></i><span class="nom">${escapeHtml(l.nom)}</span><span class="num">${l.points}</span></li>`,
    )
    .join('');
  const g = a.moi.gain;
  return `<div class="ardoise-tableau">
      <div class="ardoise-onglets" role="group" aria-label="Le jeu">${onglets}</div>
      <div class="ardoise-podium">${marche(deuxieme, 'deux')}${marche(premier, 'un')}${marche(troisieme, 'trois')}</div>
      <ol class="ardoise-liste" start="4">${suite}</ol>
      <p class="ardoise-moi">Toi : ${rangDit(a.moi.rang)}${g ? `, ${gainDit(g)} cette semaine` : ''}</p>
      ${soireesHtml(a.soirees)}
      ${compteGarde() ? '' : '<p class="ardoise-note">Connecte-toi au jeu en ligne (Options) pour voir les autres joueurs.</p>'}
    </div>`;
}

// (une Map, pas un objet : ce ne sont pas des actions du registre, scripts/check-actions.mjs)
const GESTES = new Map([
  [
    'ardoise-jeu',
    (el) => {
      if (NOMS[el.dataset.id]) jeu = el.dataset.id;
    },
  ],
]);

document.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-jeu]') : null;
  const geste = el && GESTES.get(el.dataset.jeu);
  if (!geste) return;
  geste(el);
  refresh();
});
