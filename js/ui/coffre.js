import { DATA } from '../engine/catalog.js';
import { isFridgeable } from '../engine/inventory.js';
import { boitePosee } from '../engine/repas.js';
import { etatRangement } from '../engine/rangement.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { registerActions } from './actions.js';
import { notify } from './toasts.js';
import { itemsText } from './common.js';

/* ---------- le coffre de la maison (un appui sur lui, sur la carte ; le sac et le coffre, docs/jeu.md F21) ----------
   Le sac (ce que le joueur porte) et le coffre, chacun avec ses cases prises sur ses cases (une case tient
   RANGEMENT.PILE d'un même objet) : déposer du sac au coffre (un, tout d'un objet, tout le sac), reprendre du coffre,
   envoyer un aliment du coffre au réfrigérateur ou à la boîte à nourriture. Le moteur : js/engine/rangement.js. */

const nomDe = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom : k);
const iconeDe = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].icone : '📦');

/**
 * Un bouton d'action du coffre.
 * @param {string} action
 * @param {string} item
 * @param {number} n
 * @param {string} texte
 * @param {string} [vers]
 */
function bouton(action, item, n, texte, vers = '') {
  return `<button type="button" class="btn" data-action="${action}" data-item="${item}" data-n="${n}"${vers ? ` data-vers="${vers}"` : ''}>${texte}</button>`;
}

/**
 * Une ligne : l'icône, le nom, combien, les boutons.
 * @param {string} item
 * @param {number} n
 * @param {string} boutons
 */
function ligne(item, n, boutons) {
  return `<li class="boite-ligne">
      <span class="item-icon" aria-hidden="true">${iconeDe(item)}</span>
      <span class="boite-nom">${nomDe(item)}</span>
      <span class="num">${n}</span>
      <span class="row">${boutons}</span>
    </li>`;
}

// Les objets d'un contenu { item: n }, dans l'ordre des noms.
const tries = (contenu) => Object.keys(contenu).sort((a, b) => (nomDe(a) < nomDe(b) ? -1 : 1));

/**
 * Où un aliment du coffre peut être envoyé : les boutons « → frigo », « → boîte ».
 * @param {string} item
 * @param {number} n
 */
function envois(item, n) {
  const def = DATA.OBJETS[item];
  if (!def || !def.mangeable) return '';
  const frigo = state.frigo && state.frigo.construit && isFridgeable(item);
  const boite = boitePosee(state);
  return (
    (frigo ? bouton('coffre-envoyer', item, n, '→ 🧊', 'frigo') : '') +
    (boite ? bouton('coffre-envoyer', item, n, '→ 🧺', 'boite') : '')
  );
}

// Ce qui attend au sol, tombé d'un sac ou d'un coffre plein (rien : pas de carte).
function auSol(contenu) {
  const L = tries(contenu);
  if (!L.length) return '';
  return `<div class="card">
        <span class="card-title"><span>📦 Au sol</span></span>
        <span class="muted">Ce qui n'a pas tenu dans un sac ou dans le coffre attend en tas, devant le coffre ou là où tu étais : marche dessus pour le ramasser.</span>
        <ul class="boite-liste">${L.map((k) => ligne(k, contenu[k], '')).join('')}</ul>
      </div>`;
}

// La fenêtre : le coffre, puis le sac, puis ce qui attend au sol.
export function renderCoffre() {
  const R = etatRangement(state);
  const coffre = tries(R.coffre.contenu),
    sac = tries(R.sac.contenu);
  const cases = (x) => `<span class="num">${x.prises} / ${x.cases}</span> cases`;
  const dansCoffre = coffre.length
    ? `<ul class="boite-liste">${coffre.map((k) => ligne(k, R.coffre.contenu[k], bouton('coffre-reprendre', k, 1, '−1') + bouton('coffre-reprendre', k, R.coffre.contenu[k], 'Tout') + envois(k, R.coffre.contenu[k]))).join('')}</ul>`
    : '<p class="muted">Le coffre est vide. Ce que font les villageois y arrive.</p>';
  const dansSac = sac.length
    ? `<ul class="boite-liste">${sac.map((k) => ligne(k, R.sac.contenu[k], bouton('coffre-deposer', k, 1, '+1') + bouton('coffre-deposer', k, R.sac.contenu[k], 'Tout'))).join('')}</ul>`
    : '<p class="muted">Ton sac est vide.</p>';
  return `
    <div class="cards">
      <div class="card">
        <span class="card-title"><span>🧰 Le coffre · niveau ${R.coffre.niveau} · ${cases(R.coffre)}</span></span>
        <span class="muted">Une case tient ${R.pile} d'un même objet. Tu puises dans le coffre pour bâtir, cuisiner et fabriquer ; les villageois y déposent leur travail et y prennent ce qu'il leur faut. Un aliment s'envoie au réfrigérateur (🧊) ou à la boîte à nourriture (🧺). Le niveau suivant se fabrique à l'Atelier.</span>
        ${dansCoffre}
      </div>
      <div class="card">
        <span class="card-title"><span>🎒 Ton sac · niveau ${R.sac.niveau} · ${cases(R.sac)}</span></span>
        ${sac.length ? '<button type="button" class="btn primary" data-action="coffre-tout-deposer">Tout déposer au coffre</button>' : ''}
        ${dansSac}
      </div>
      ${auSol(R.auSol)}
    </div>`;
}

// Le résultat d'une action : l'erreur dite, sinon ce qui reste sans place.
function apres(r, sansPlace) {
  const ok = applyResult(r);
  if (ok && ok.ok) {
    if (ok.reste > 0) notify(sansPlace);
    persistState();
  }
}

registerActions({
  'coffre-deposer': (target) =>
    apres(
      executer('coffre.deposer', { objet: target.dataset.item, quantite: Number(target.dataset.n) || 1 }),
      'Le coffre est plein : le reste est resté dans ton sac.',
    ),
  'coffre-reprendre': (target) =>
    apres(
      executer('coffre.reprendre', { objet: target.dataset.item, quantite: Number(target.dataset.n) || 1 }),
      'Ton sac est plein : le reste est resté au coffre.',
    ),
  'coffre-envoyer': (target) =>
    apres(
      executer('coffre.envoyer', {
        objet: target.dataset.item,
        quantite: Number(target.dataset.n) || 1,
        vers: target.dataset.vers,
      }),
      'Plus de place : le reste est resté au coffre.',
    ),
  'coffre-tout-deposer': () => {
    const r = applyResult(executer('coffre.toutDeposer', {}));
    if (r && r.ok) {
      notify(
        `🧰 Au coffre : ${itemsText(r.items, 'gain')}${r.reste > 0 ? ' (le coffre est plein : le reste est resté dans ton sac)' : ''}`,
      );
      persistState();
    }
  },
});
