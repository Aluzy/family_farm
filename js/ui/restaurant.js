/* ==========================================================================
   La fenêtre du restaurant communautaire (docs/jeu.md 9.6) : un appui sur son comptoir l'ouvre (un comptoir hors des
   commerces ouverts : js/ui/stage.js stage-open). Pas fini, ce qui lui manque ; fini, ce qu'il a à servir : les
   villageois y mangent au garde-manger commun (la boîte ou le réfrigérateur rendu commun, js/engine/garde-manger.js),
   les plats d'abord. Les plats en cases, ce qui se mange d'autre, ce que la cuisine a fait et ce qu'on a mangé
   aujourd'hui.
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { pupitreDuChef } from '../engine/blocs.js';
import { contenuGardeManger, gardeManger, journeeGardeManger } from '../engine/garde-manger.js';
import { projetBati } from '../engine/ile/economie.js';
import { projetEnCours } from '../engine/ile/projets.js';
import { commercesOuverts } from '../engine/artisans.js';
import { batimentPasFiniHtml } from './mairie.js';
import { state } from './store.js';

const OBJ = (o) => DATA.OBJETS[o] || { nom: o, icone: '·' };
const volet = (titre, html) =>
  `<details class="commerce-volet"><summary title="${escapeHtml(titre)}">ℹ️<span class="visually-hidden"> ${escapeHtml(titre)}</span></summary><div class="muted">${html}</div></details>`;

/**
 * Un comptoir hors des commerces ouverts ouvre-t-il le restaurant ? Oui le restaurant bâti ou en chantier, ou sans
 * commerce ouvert (sinon, comme avant, la fenêtre des commerces).
 * @param {object} s
 */
export function comptoirDuRestaurant(s) {
  const p = projetEnCours(s);
  return projetBati(s, 'restaurant') || (!!p && p.sorte === 'restaurant') || commercesOuverts(s).length === 0;
}

// Des objets en cases (le dessin, combien) : { objet: n }, les plus nombreux d'abord.
function cases(m, classe = '') {
  const L = Object.entries(m)
    .filter(([o, n]) => n > 0 && DATA.OBJETS[o])
    .sort((a, b) => b[1] - a[1] || OBJ(a[0]).nom.localeCompare(OBJ(b[0]).nom, 'fr'));
  return L.length
    ? `<div class="inv-slots commerce-grille restaurant-grille${classe}">${L.map(([o, n]) => {
        const t = `${OBJ(o).nom} : ${n}`;
        return `<span class="inv-slot commerce-case" role="img" aria-label="${escapeHtml(t)}" title="${escapeHtml(t)}"><span class="inv-slot-icon" aria-hidden="true">${OBJ(o).icone}</span><span class="commerce-qte num" aria-hidden="true">${n}</span></span>`;
      }).join('')}</div>`
    : '';
}

export function renderRestaurant() {
  const C = DATA.VILLAGE.CADENCE || {},
    plus = (Number(C.PLAT) || 0) + (Number(C.RESTAURANT) || 0);
  if (!projetBati(state, 'restaurant'))
    return batimentPasFiniHtml(
      'restaurant',
      `Fini, les villageois y mangent : un plat leur donne ${plus} actions de plus au lieu de ${Number(C.PLAT) || 0}.`,
    );
  const G = gardeManger(state);
  const info = `<p>Les villageois y mangent quand leurs actions sont épuisées, au garde-manger commun (la boîte ou le réfrigérateur rendu commun) : le plat qui les rend le plus productifs d'abord. Un plat leur donne ${plus} actions de plus par outil au lieu de ${Number(C.PLAT) || 0}.</p><p>La cuisine du village (un cuisinier à la cuisinière ou au four du village) y range ses plats ; tu peux y en déposer.</p><p>📖‍🟧 Le pupitre du chef (fait à l'Atelier, posé dans la salle) : le cuisinier du village prend ses ingrédients dans tous tes coffres, si loin soient-ils.</p>`;
  const source = G
    ? `<button type="button" class="btn small" data-action="stage-open" data-window="${G.sorte}">${G.sorte === 'frigo' ? '🧊 Le réfrigérateur' : '🧺 La boîte'} du village</button>`
    : '';
  const pupitre =
    pupitreDuChef(state) !== null
      ? '<p class="muted">📖‍🟧 Le pupitre du chef est dans la salle : le cuisinier prend ses ingrédients dans tous les coffres.</p>'
      : '<p class="muted">📖‍🟧 Sans pupitre du chef, le cuisinier ne prend ses aliments qu\'au garde-manger ou dans les coffres proches.</p>';
  const tete = `<div class="card commerce-tete restaurant-tete">
      <span class="card-title"><span>Bienvenue</span></span>
      <div class="commerce-volets">${volet('Le restaurant', info)}</div>
      <div class="place-etat"><span class="fiche-pastille" title="Un plat au restaurant : ${plus} actions de plus par outil">🍽️ +${plus}<span class="visually-hidden"> : un plat, ${plus} actions de plus par outil</span></span></div>
      ${source ? `<div class="row">${source}</div>` : ''}
      ${pupitre}
    </div>`;
  if (!G)
    return `<div class="cards">${tete}<div class="card"><p>🧺 Rien à servir : rends la boîte à nourriture ou le réfrigérateur commun au village (sa fenêtre), le restaurant y prendra ses plats.</p>
      <div class="row"><button type="button" class="btn small" data-action="stage-open" data-window="boite">🧺 La boîte</button></div></div></div>`;
  const tout = contenuGardeManger(state),
    plats = {},
    reste = {};
  for (const [o, n] of Object.entries(tout)) {
    const d = DATA.OBJETS[o];
    if (!d || !(n > 0) || !d.mangeable) continue;
    (d.plat ? plats : reste)[o] = n;
  }
  const nPlats = Object.values(plats).reduce((t, n) => t + n, 0);
  const J = journeeGardeManger(state);
  const jour = [
    ['🍳 Cuisinés', J.plats],
    ['🍽️ Mangés', J.mange],
  ]
    .map(([t, m]) => (cases(m) ? `<h4 class="restaurant-sous-titre">${t}</h4>${cases(m, ' petite')}` : ''))
    .join('');
  return `<div class="cards">
    ${tete}
    <div class="card">
      <span class="card-title"><span>Au menu · <span class="num">${nPlats}</span></span></span>
      ${cases(plats) || '<p class="muted">Pas de plat : les villageois mangeront ce qu\'il y a, sans le bonus du restaurant.</p>'}
      ${Object.keys(reste).length ? `<details class="mairie-qui"><summary>🥕 Le reste (${Object.values(reste).reduce((t, n) => t + n, 0)})</summary>${cases(reste, ' petite')}</details>` : ''}
    </div>
    ${jour ? `<div class="card"><span class="card-title"><span>Aujourd'hui</span></span>${jour}</div>` : ''}
  </div>`;
}
