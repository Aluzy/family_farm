/* ==========================================================================
   La fenêtre de la place du village de l'île (docs/jeu.md 9.6) : un appui sur le panneau du village l'ouvre
   (js/carte/ferme/config.js BLOCS_CARTE.fenetres). La refonte de la place, lot A : en icônes et en jauges —
   l'en-tête (le niveau, les villageois, le port, la bourse du village, monter d'un niveau, les dons), puis les projets
   en cases (le chantier en cours en tête). Les explications sont dans les ℹ️, au survol et aux lecteurs d'écran.
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatCoins } from '../engine/format.js';
import { executer } from './commandes.js';
import { bourseVillage, tauxTaxe } from '../engine/ile/economie.js';
import { cleQuiManque, prixProjet, projetEnCours, projetFait, projetsIle } from '../engine/ile/projets.js';
import { capacitePlace, casePort, niveauPlace, prochainNiveauPlace, villageFonde } from '../engine/ile/village.js';
import { niveauPort } from '../engine/port.js';
import { registerActions } from './actions.js';
import { applyResult } from './game-actions.js';
import { closeModal, openModal } from './modal.js';
import { notify } from './toasts.js';
import { refresh } from './render.js';
import { state } from './store.js';

const adultes = () => (state.villageois || []).filter((v) => !v.enfant).length;
const pieces = (n) => `<span class="num">${formatCoins(n)}</span> 💰`;

// Une pastille : `html` à voir, `t` la phrase (au survol et aux lecteurs d'écran).
const pastille = (html, t) =>
  `<span class="fiche-pastille" title="${escapeHtml(t)}">${html}<span class="visually-hidden"> : ${escapeHtml(t)}</span></span>`;

// Une jauge : `n` sur `max`, son nom `t`.
const jauge = (n, max, t) =>
  `<span class="bar place-jauge" role="progressbar" aria-label="${escapeHtml(t)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(n, max)}" title="${escapeHtml(t)}"><span class="bar-fill" style="width:${max ? Math.min(100, Math.round((n * 100) / max)) : 0}%"></span></span>`;

// Un volet ℹ️ (ou un autre `icone`), en haut à droite d'une carte : le même que ceux des commerces.
const volet = (icone, titre, html, id = '') =>
  `<details class="commerce-volet"${id ? ` id="${id}"` : ''}><summary title="${escapeHtml(titre)}">${icone}<span class="visually-hidden"> ${escapeHtml(titre)}</span></summary><div class="muted">${html}</div></details>`;

// Le port, en pastille : son niveau, ou ce qui lui manque.
function portHtml() {
  if (casePort(state) === null)
    return pastille('⚓ —', 'Pas encore de port : construis le comptoir du port au bord de la mer');
  if (!villageFonde(state)) return pastille('⚓ ⏳', "Le port attend le village : un villageois qui vit sur l'île");
  return pastille(`⚓ niv. ${niveauPort(state)}`, "Le port achète les productions de l'île (il ne vend rien)");
}

// L'en-tête : le niveau, les villageois, le port, la taxe ; la bourse ; monter d'un niveau ; les dons.
function teteHtml(n) {
  const N = DATA.ILE.VILLAGE.NIVEAUX.length,
    p = prochainNiveauPlace(state),
    bourse = bourseVillage(state),
    mairie = projetFait(state, 'mairie');
  const etat = [
    pastille(
      `👥 <span class="num">${adultes()}/${capacitePlace(state)}</span>`,
      `${adultes()} villageois, la place en accueille ${capacitePlace(state)}`,
    ),
    portHtml(),
    pastille(`📌 ${tauxTaxe(state)} %`, `La taxe : ${tauxTaxe(state)} % des revenus du jour, prise la nuit`),
  ].join('');
  const monter = p
    ? `<div class="place-monter"><button class="btn primary" type="button" data-action="place-monter"${bourse < p.prix ? ' disabled' : ''} title="${escapeHtml(`Monter la place au niveau ${p.niveau} : ${p.prix} pièces du village ; elle accueillera ${p.villageois} villageois`)}">↑ Niv. ${p.niveau} · ${pieces(p.prix)}</button>${jauge(bourse, p.prix, `La bourse du village : ${bourse} sur ${p.prix} pièces`)}</div>`
    : '<p class="muted">⭐ La place est à son plus haut niveau.</p>';
  const dons = DATA.ILE.ECONOMIE.DONS.map(
    (d) =>
      `<button class="btn small" type="button" data-action="village-don" data-n="${d}"${(state.pieces || 0) < d ? ' disabled' : ''} aria-label="Donner ${d} pièces à la bourse du village">${d}</button>`,
  ).join('');
  const info = `<p>La place accueille plus de villageois à chaque niveau ; la bourse du village paie ses niveaux et les projets.</p>
    <p>La bourse se remplit de la taxe (${tauxTaxe(state)} % des revenus de chacun, prise la nuit${mairie ? ' ; le tableau en liège de la mairie la règle' : ' ; la mairie permettra de la régler'}) et de tes dons. Un don n'est pas taxé et ne se reprend pas.</p>`;
  return `<div class="card commerce-tete place-tete">
      <span class="card-title"><span>🪧 Niveau ${n} / ${N}</span></span>
      ${jauge(n, N, `La place : niveau ${n} sur ${N}`)}
      <div class="place-etat">${etat}</div>
      <p class="place-bourse" title="La bourse du village">🏛️ ${pieces(bourse)}<span class="visually-hidden"> dans la bourse du village</span></p>
      ${monter}
      <div class="place-dons" title="${escapeHtml(`Un don à la bourse du village (tes pièces : ${state.pieces || 0})`)}"><span aria-hidden="true">🎁</span><span class="visually-hidden">Un don à la bourse du village :</span>${dons}</div>
      <div class="row"><button class="btn small" type="button" data-action="stage-goto" data-window="chapitres" data-tab="vocations">🎉 Projets et fêtes</button>${mairie ? '<button class="btn small" type="button" data-action="stage-open" data-window="mairie">🏛️ La mairie</button>' : ''}</div>
      <div class="commerce-volets">${volet('ℹ️', 'En savoir plus', info)}</div>
    </div>`;
}

// Une case de projet : son icône, son prix, son état (✅ fait, 🔒 ce qui manque, ⏳ en cours ; sinon un appui le choisit ;
// un autre projet en cours : pâle, un seul à la fois).
function caseProjet(pr, autre) {
  const d = DATA.ILE.PROJETS[pr.sorte] || {};
  const prix = pr.prix !== null && pr.prix !== undefined ? `${formatCoins(pr.prix)} 💰` : '—';
  const dedans = (marque) =>
    `<span class="inv-slot-icon" aria-hidden="true">${pr.icone}</span>${marque ? `<span class="place-projet-marque" aria-hidden="true">${marque}</span>` : ''}<span class="commerce-prix num" aria-hidden="true">${prix}</span>`;
  const fait = pr.fait ? (pr.fait > 1 ? `×${pr.fait}` : '✅') : '';
  const span = (cls, marque, t) =>
    `<span class="inv-slot place-projet${cls}" role="img" aria-label="${escapeHtml(t)}" title="${escapeHtml(t)}">${dedans(marque)}</span>`;
  if (pr.enCours) return span(' en-cours', '⏳', `${pr.nom} : en cours. ${pr.effet || ''}`);
  if (pr.fait && !d.repetable) return span(' fait', '✅', `${pr.nom} : fait. ${pr.effet || ''}`);
  if (autre)
    return span(
      ' attend',
      fait,
      `${pr.nom}${pr.fait ? ` (fait ${pr.fait} fois)` : ''} : un projet est déjà en cours, un seul à la fois. ${pr.effet || ''}`,
    );
  if (pr.refus) return span(' ferme', '🔒', `${pr.nom} : ${pr.refus} ${pr.effet || ''}`);
  const t = `Choisir : ${pr.nom}, ${pr.prix} pièces du village${pr.fait ? ` (fait ${pr.fait} fois)` : ''}. ${pr.effet || ''}`;
  return `<button class="inv-slot place-projet" type="button" data-action="projet-choisir" data-sorte="${pr.sorte}" aria-label="${escapeHtml(t)}" title="${escapeHtml(t)}">${dedans(fait)}</button>`;
}

// Le chantier en cours : en attente de la bourse (sa jauge, Renoncer) ou ouvert (ce qui manque au bâtiment).
function chantierHtml() {
  const p = projetEnCours(state);
  if (!p) return '<p class="muted">Pas de projet en cours : choisis-en un.</p>';
  const d = projetsIle(state).find((x) => x.sorte === p.sorte) || { icone: '🏗️', nom: p.sorte };
  if (!p.paye) {
    const prix = prixProjet(state, p.sorte) || 0,
      b = bourseVillage(state);
    return `<div class="place-chantier"><span class="place-chantier-nom">${d.icone} ${escapeHtml(d.nom)}</span> ${jauge(b, prix, `La bourse du village : ${b} sur ${prix} pièces`)} <span class="num">${formatCoins(Math.min(b, prix))}/${formatCoins(prix)}</span> 💰 <button class="btn small" type="button" data-action="projet-abandonner">Renoncer</button></div>`;
  }
  const cle = cleQuiManque(state);
  return `<div class="place-chantier"><span class="place-chantier-nom">${d.icone} ${escapeHtml(d.nom)}</span> ${pastille('🏗️ chantier ouvert', 'Bâtis avec les blocs donnés par le village, où tu veux, de la forme que tu veux ; ce qui reste est à toi')}${cle ? `<span class="villageois-manque">⏳ ${escapeHtml(cle)}</span>` : ''} <button class="btn small" type="button" data-action="projet-abandonner">Annuler le projet</button></div>`;
}

export function renderPlaceIle() {
  const n = niveauPlace(state);
  if (!n)
    return '<p class="muted">Pose le panneau du village (Construire, onglet Jardin) : c\'est la place du village. Les villageois y arrivent.</p>';
  const info = `<p>Un projet à la fois, choisi par toi ; la bourse du village le paie dès qu'elle a la somme.</p>
    <p>Le village donne alors les blocs du bâtiment (au coffre de construction s'il est posé, sinon dans ton sac) : pose-les où tu veux. Il est fini quand son meuble clé est dans une pièce close aux bons murs.</p>`;
  return `<div class="cards">
    ${teteHtml(n)}
    <div class="card commerce-tete">
      <span class="card-title"><span>🏗️ Projets</span></span>
      <div class="commerce-volets">${volet('ℹ️', 'Les projets', info)}</div>
      ${chantierHtml()}
      <div class="inv-slots commerce-grille place-projets">${projetsIle(state)
        .map((pr) => caseProjet(pr, !!projetEnCours(state)))
        .join('')}</div>
    </div>
  </div>`;
}

registerActions({
  'projet-choisir': (el) => {
    applyResult(executer('projet.choisir', { sorte: el.dataset.sorte }));
    refresh();
  },
  // (un chantier ouvert : une question d'abord, la bourse ne le reprend pas ; « Oui » revient ici, data-confirme)
  'projet-abandonner': (el) => {
    const p = projetEnCours(state);
    if (p && p.paye && el.dataset.confirme !== '1') {
      const d = projetsIle(state).find((x) => x.sorte === p.sorte) || { icone: '🏗️', nom: p.sorte };
      openModal(
        `<p id="projet-annuler-question"><strong>Annuler le projet « ${escapeHtml(d.nom)} » ?</strong></p>
        <p class="muted">Le village l'a déjà payé : la bourse ne sera pas remboursée, et les blocs donnés restent à toi. Le projet pourra être choisi de nouveau (et payé de nouveau).</p>
        <div class="row"><button type="button" class="btn primary" data-action="projet-abandonner" data-confirme="1">Oui, annuler</button>
        <button type="button" class="btn" data-action="close-modal">Non</button></div>`,
        { labelledBy: 'projet-annuler-question', className: 'modal bois', focus: '[data-action="close-modal"]' },
      );
      return;
    }
    if (el.dataset.confirme === '1') closeModal();
    const r = applyResult(executer('projet.abandonner', {}));
    if (r && r.ok)
      notify(
        r.paye ? '🏗️ Projet annulé : son chantier est fermé. Les blocs donnés restent à toi.' : '🏗️ Projet abandonné.',
      );
    refresh();
  },
  'village-don': (el) => {
    applyResult(executer('village.don', { quantite: Number(el.dataset.n) }));
    refresh();
  },
  'place-monter': () => {
    applyResult(executer('place.monter', {}));
    refresh();
  },
});
