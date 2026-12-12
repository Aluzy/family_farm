/* ==========================================================================
   La fenêtre de la mairie (docs/jeu.md 9.6 ; la refonte de la place, lot B) : un appui sur son tableau en liège
   l'ouvre (js/carte/ferme/config.js BLOCS_CARTE.fenetres). Tant que la mairie n'est pas finie, ce qui lui manque et le
   chemin de la place ; finie, la gestion du village : la taxe (le seul levier, E10), ce qu'elle prendra cette nuit et
   qui la paie, les comptes de la bourse du village (aujourd'hui et les 7 jours d'avant).
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatCoins } from '../engine/format.js';
import { executer } from './commandes.js';
import { bourseVillage, comptesVillage, projetBati, taxeEstimee, tauxTaxe } from '../engine/ile/economie.js';
import { cleQuiManque, projetEnCours } from '../engine/ile/projets.js';
import { capacitePlace } from '../engine/ile/village.js';
import { nomAffiche } from '../engine/noms.js';
import { trouverVillageois } from '../engine/villageois.js';
import { registerActions } from './actions.js';
import { applyResult } from './game-actions.js';
import { refresh } from './render.js';
import { state } from './store.js';

const adultes = () => (state.villageois || []).filter((v) => !v.enfant).length;
const pieces = (n) => `<span class="num">${formatCoins(n)}</span> 💰`;
const pastille = (html, t) =>
  `<span class="fiche-pastille" title="${escapeHtml(t)}">${html}<span class="visually-hidden"> : ${escapeHtml(t)}</span></span>`;
const volet = (titre, html) =>
  `<details class="commerce-volet"><summary title="${escapeHtml(titre)}">ℹ️<span class="visually-hidden"> ${escapeHtml(titre)}</span></summary><div class="muted">${html}</div></details>`;
const versPlace =
  '<button class="btn small" type="button" data-action="stage-open" data-window="place">🪧 La place</button>';

// La mairie pas encore finie : ce qui lui manque, et le chemin de la place.
function pasFinieHtml() {
  const p = projetEnCours(state);
  const texte =
    p && p.sorte === 'mairie'
      ? p.paye
        ? `🏗️ Le chantier est ouvert. Il manque : ${escapeHtml(cleQuiManque(state) || 'rien, elle sera finie au prochain bloc posé.')}`
        : '⏳ Le projet attend que la bourse du village ait la somme.'
      : 'Choisis le projet « Mairie » à la place du village : la bourse du village le paie, le village donne les blocs.';
  return `<div class="cards"><div class="card"><span class="card-title"><span>🏛️ La mairie n'est pas finie</span></span>
    <p>${texte}</p><p class="muted">Finie, son tableau en liège règle la taxe du village.</p><div class="row">${versPlace}</div></div></div>`;
}

// La taxe : − / +, ce qu'elle prendra cette nuit, qui la paie.
function taxeHtml() {
  const T = DATA.ILE.ECONOMIE,
    taux = tauxTaxe(state),
    est = taxeEstimee(state);
  const bouton = (n, signe, t, off) =>
    `<button class="btn small" type="button" data-action="mairie-taux" data-n="${n}"${off ? ' disabled' : ''} aria-label="${t}">${signe}</button>`;
  const qui = [
    est.joueur.revenu > 0 ? ['🧑 Toi', est.joueur] : null,
    ...est.villageois.map((x) => [escapeHtml((trouverVillageois(state, x.id) || {}).prenom || x.id), x]),
  ]
    .filter(Boolean)
    .map(
      ([nom, x]) =>
        `<tr><th scope="row">${nom}</th><td class="num">${formatCoins(x.revenu)}</td><td class="num">${x.taxe ? `−${formatCoins(x.taxe)}` : '—'}</td></tr>`,
    )
    .join('');
  const info = `<p>La taxe est prise la nuit, sur le total des revenus du jour de chacun (ventes, salaires), sans faire passer une bourse sous zéro. Elle va à la bourse du village, qui paie les niveaux de la place et les projets.</p><p>De ${T.TAUX_MIN} à ${T.TAUX_MAX} %. Un don n'est pas taxé.</p>`;
  return `<div class="card commerce-tete">
      <span class="card-title"><span>📌 La taxe</span></span>
      <div class="commerce-volets">${volet('La taxe', info)}</div>
      <div class="mairie-taux">${bouton(Math.max(T.TAUX_MIN, taux - 1), '−', 'Baisser la taxe', taux <= T.TAUX_MIN)}<b class="num">${taux} %</b>${bouton(Math.min(T.TAUX_MAX, taux + 1), '+', 'Monter la taxe', taux >= T.TAUX_MAX)}
        ${pastille(`🌙 ≈ +${pieces(est.total)}`, `Ce que la taxe prendra cette nuit, sur les revenus du jour jusqu'ici : ${est.total} pièces`)}</div>
      ${qui ? `<details class="mairie-qui"><summary>Qui la paie</summary><table class="commerce-comptes"><thead><tr><th scope="col"></th><th scope="col">Revenus du jour</th><th scope="col">Taxe</th></tr></thead><tbody>${qui}</tbody></table></details>` : '<p class="muted">Pas encore de revenus aujourd\'hui.</p>'}
    </div>`;
}

// Les comptes de la bourse du village : aujourd'hui, les 7 jours d'avant.
function comptesHtml() {
  const C = comptesVillage(state);
  const lignes = [
    ['📌 Taxe', 'taxe'],
    ['🎁 Dons', 'dons'],
    ['🪧 Niveaux de la place', 'place'],
    ['🏗️ Projets', 'projets'],
  ];
  const cell = (k) =>
    `<td class="num${k < 0 ? ' perte' : k > 0 ? ' gain' : ''}">${k ? `${k > 0 ? '+' : '−'}${formatCoins(Math.abs(k))}` : '—'}</td>`;
  const rangs = lignes
    .filter(([, k]) => C.aujourdhui[k] || C.semaine[k])
    .map(([nom, k]) => `<tr><th scope="row">${nom}</th>${cell(C.aujourdhui[k])}${cell(C.semaine[k])}</tr>`)
    .join('');
  return `<div class="card">
      <table class="commerce-comptes"><caption>📊 Les comptes du village (💰)</caption>
        <thead><tr><th scope="col"></th><th scope="col">Aujourd'hui</th><th scope="col">7 jours d'avant</th></tr></thead>
        <tbody>${rangs || '<tr><td colspan="3" class="muted">Rien encore : ni recette ni dépense.</td></tr>'}</tbody>
        <tfoot><tr><th scope="row">Solde</th>${cell(C.aujourdhui.solde)}${cell(C.semaine.solde)}</tr></tfoot>
      </table>
    </div>`;
}

export function renderMairie() {
  if (!projetBati(state, 'mairie')) return pasFinieHtml();
  const nom = nomAffiche(state) || 'Le village';
  return `<div class="cards">
    <div class="card mairie-tete">
      <span class="card-title"><span>🏛️ ${escapeHtml(nom)}</span></span>
      <div class="place-etat">
        ${pastille(pieces(bourseVillage(state)), 'La bourse du village')}
        ${pastille(`📌 ${tauxTaxe(state)} %`, `La taxe : ${tauxTaxe(state)} % des revenus du jour, prise la nuit`)}
        ${pastille(`👥 <span class="num">${adultes()}/${capacitePlace(state)}</span>`, `${adultes()} villageois, la place en accueille ${capacitePlace(state)}`)}
      </div>
      <div class="row">${versPlace}</div>
    </div>
    ${taxeHtml()}
    ${comptesHtml()}
  </div>`;
}

registerActions({
  'mairie-taux': (el) => {
    applyResult(executer('mairie.taux', { quantite: Number(el.dataset.n) }));
    refresh();
  },
});
