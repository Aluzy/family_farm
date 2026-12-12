/* ==========================================================================
   La fenêtre de la mairie (docs/jeu.md 9.6 ; la refonte de la place, lot B) : un appui sur son tableau en liège
   l'ouvre (js/carte/ferme/config.js BLOCS_CARTE.fenetres). Tant que la mairie n'est pas finie, ce qui lui manque et le
   chemin de la place ; finie, la gestion du village : la taxe (le seul levier, E10), ce qu'elle prendra cette nuit et
   qui la paie, les comptes de la bourse du village (aujourd'hui et les 7 jours d'avant) ; les habitants (lot C : leur
   humeur, leur tâche, leur statut, les maisons libres) et l'économie (les commerces, le coffre commun, le port), avec
   les chemins vers ce qui les détaille (la fiche, le tableau, les liens, la chronique, la fenêtre d'un commerce).
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatCoins } from '../engine/format.js';
import { executer } from './commandes.js';
import { bourseVillage, comptesVillage, projetBati, taxeEstimee, tauxTaxe } from '../engine/ile/economie.js';
import { cleQuiManque, projetEnCours } from '../engine/ile/projets.js';
import { capacitePlace, casePort, villageFonde } from '../engine/ile/village.js';
import { bilanCommerce, commercesOuverts } from '../engine/artisans.js';
import { caseCommun, casesDuCommun, casesPrisesCommun } from '../engine/bourse.js';
import { niveauPort } from '../engine/port.js';
import { quiFaitQuoi } from '../engine/taches.js';
import { nomAffiche } from '../engine/noms.js';
import { ficheVillageois, maisonsLibres, trouverVillageois, villageoisDe } from '../engine/villageois.js';
import { HUMEUR_ICONE, portrait } from './villageois.js';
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

// Un bâtiment du village pas encore fini (la mairie, l'école, le restaurant) : ce qui lui manque, et le chemin de la
// place. `fini` : ce qu'il fera, fini.
export function batimentPasFiniHtml(sorte, fini) {
  const d = DATA.ILE.PROJETS[sorte] || { nom: sorte, icone: '🏗️' },
    p = projetEnCours(state);
  const texte =
    p && p.sorte === sorte
      ? p.paye
        ? `🏗️ Le chantier est ouvert. Il manque : ${escapeHtml(cleQuiManque(state) || 'rien, il sera fini au prochain bloc posé.')}`
        : '⏳ Le projet attend que la bourse du village ait la somme.'
      : `Choisis le projet « ${escapeHtml(d.nom)} » à la place du village : la bourse du village le paie, le village donne les blocs.`;
  return `<div class="cards"><div class="card"><span class="card-title"><span>${d.icone} ${escapeHtml(d.nom)} : pas encore fini</span></span>
    <p>${texte}</p><p class="muted">${fini}</p><div class="row">${versPlace}</div></div></div>`;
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
    ['🏫 Formations', 'formations'],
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

// Les habitants : le bonheur moyen, les maisons libres, une ligne par villageois (un appui : sa fiche).
function habitantsHtml() {
  const V = villageoisDe(state)
    .map((v) => [v, ficheVillageois(state, v.id)])
    .filter(([, f]) => f);
  if (!V.length) return '';
  const Q = new Map(quiFaitQuoi(state).map((q) => [q.id, q]));
  const moyen = Math.round(V.reduce((t, [, f]) => t + (Number(f.bonheur) || 0), 0) / V.length);
  const libres = maisonsLibres(state).length;
  const lignes = V.map(([v, f]) => {
    const q = Q.get(v.id);
    const tache = f.enfant
      ? ['🪁', 'joue sur la place']
      : q && q.etat === 'ecole'
        ? ['🏫', "à l'école"]
        : q && q.etat === 'chantier'
          ? ['🏗️', 'au chantier du village']
          : q && q.tache
            ? [q.icone, `${q.nom}${q.etat === 'travail' ? '' : q.etat === 'repos' ? ' (au repos)' : ' (attend)'}`]
            : ['—', 'sans tâche'];
    const statut = f.enfant ? null : v.compte ? ['🏷️', 'à son compte'] : ['🤝', `employé${f.genre === 'm' ? '' : 'e'}`];
    const dit = [f.humeurTexte, tache[1], statut && statut[1], f.chezLui ? '' : 'attend une maison']
      .filter(Boolean)
      .join(', ');
    return `<li><button type="button" class="villageois-ligne mairie-habitant" data-action="villageois-fiche" data-id="${escapeHtml(v.id)}" title="${escapeHtml(dit)}">
        <span class="villageois-portrait">${portrait(f)}</span>
        <strong>${escapeHtml(f.prenom)}</strong>
        <span class="mairie-icones" aria-hidden="true">${HUMEUR_ICONE[f.humeur] || '🙂'} ${tache[0]}${statut ? ` ${statut[0]}` : ''}${f.chezLui ? '' : ' ⛺'}</span>
        <span class="visually-hidden"> : ${escapeHtml(dit)}</span></button></li>`;
  }).join('');
  const info =
    "<p>Un appui sur un villageois : sa fiche. 😊 🙂 😔 🍽️ son humeur ; puis sa tâche ; 🤝 employé (il travaille pour toi) ou 🏷️ à son compte ; ⛺ il attend une maison.</p><p>Un nouveau venu débarque un jour de bac s'il trouve une maison libre : une pièce close avec un lit libre et une boîte aux lettres contre sa porte.</p>";
  return `<div class="card commerce-tete">
      <span class="card-title"><span>👥 Les habitants</span></span>
      <div class="commerce-volets">${volet('Les habitants', info)}</div>
      <div class="place-etat">
        ${pastille(`😊 <span class="num">${moyen}</span>`, `Le bonheur moyen : ${moyen} / ${DATA.BONHEUR.MAX}`)}
        ${pastille(`🏠 <span class="num">${libres}</span>`, libres ? `${libres} maison${libres > 1 ? 's' : ''} libre${libres > 1 ? 's' : ''} : de quoi accueillir un nouveau venu` : 'Pas de maison libre : personne ne débarquera')}
      </div>
      <ul class="villageois-liste mairie-habitants">${lignes}</ul>
      <div class="row mairie-liens">
        <button type="button" class="btn small" data-action="tableau-ouvrir">📊 Le tableau</button>
        <button type="button" class="btn small" data-action="liens-village">🤝 Les liens</button>
        <button type="button" class="btn small" data-action="chronique-open">📜 La chronique</button>
      </div>
    </div>`;
}

// L'économie : les commerces ouverts (un appui : sa fenêtre), le coffre commun, le port.
function economieHtml() {
  const C = commercesOuverts(state).map((c) => bilanCommerce(state, c));
  const commun = caseCommun(state) !== null;
  const port = casePort(state) !== null;
  if (!C.length && !commun && !port) return '';
  const lignes = C.map((b) => {
    const dit = `${b.nom} (${b.prenom}) : ${b.lotsParJour} lot${b.lotsParJour > 1 ? 's' : ''} par jour ; les 7 jours d'avant, ${b.lots} lot${b.lots > 1 ? 's' : ''}, ${b.total} pièce${b.total > 1 ? 's' : ''} de ventes`;
    return `<tr><th scope="row"><button type="button" class="btn small" data-action="stage-open" data-window="commerce" data-commerce="${escapeHtml(b.id)}" title="${escapeHtml(dit)}">${b.icone} ${escapeHtml(b.nom)}<span class="visually-hidden"> : ${escapeHtml(dit)}</span></button> <span class="muted mairie-qui-tient" aria-hidden="true">${escapeHtml(b.prenom)}</span></th>
        <td class="num">${b.lotsParJour}</td><td class="num">${b.total ? `+${formatCoins(b.total)}` : '—'}</td></tr>`;
  }).join('');
  const pastilles = [
    commun
      ? `<button type="button" class="fiche-pastille mairie-lien" data-action="stage-open" data-window="commun" title="Le coffre commun : ${casesPrisesCommun(state)} cases prises sur ${casesDuCommun()}">🧰 <span class="num">${casesPrisesCommun(state)}/${casesDuCommun()}</span><span class="visually-hidden"> : le coffre commun, cases prises</span></button>`
      : '',
    port
      ? pastille(
          villageFonde(state) ? `⚓ niv. ${niveauPort(state)}` : '⚓ ⏳',
          villageFonde(state)
            ? `Le port, niveau ${niveauPort(state)} : il achète les productions de l'île`
            : "Le port attend le village : un villageois qui vit sur l'île",
        )
      : '',
  ].join('');
  const info =
    "<p>Les commerces ouverts : qui les tient, leurs lots par jour, ce qu'ils ont vendu les 7 jours d'avant (à toi, aux villageois, au bac, à façon). Un appui : sa fenêtre. Le détail est au 📊 tableau.</p><p>🧰 le coffre commun : les cases prises. ⚓ le niveau du port, qu'un projet de la place développe.</p>";
  return `<div class="card commerce-tete">
      <span class="card-title"><span>🏪 L'économie</span></span>
      <div class="commerce-volets">${volet("L'économie", info)}</div>
      ${pastilles ? `<div class="place-etat">${pastilles}</div>` : ''}
      ${C.length ? `<table class="commerce-comptes mairie-commerces"><thead><tr><th scope="col">Commerce</th><th scope="col">Lots / jour</th><th scope="col">Vendu 7 j</th></tr></thead><tbody>${lignes}</tbody></table>` : '<p class="muted">Pas encore de commerce ouvert.</p>'}
    </div>`;
}

export function renderMairie() {
  if (!projetBati(state, 'mairie'))
    return batimentPasFiniHtml('mairie', 'Finie, son tableau en liège règle la taxe du village.');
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
    ${habitantsHtml()}
    ${economieHtml()}
  </div>`;
}

registerActions({
  'mairie-taux': (el) => {
    applyResult(executer('mairie.taux', { quantite: Number(el.dataset.n) }));
    refresh();
  },
});
