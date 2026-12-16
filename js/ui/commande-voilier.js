/* js/ui/commande-voilier.js — le parchemin de la commande de la semaine du voilier (docs/jeu.md § 9.4 ; le moteur :
   js/engine/commande-voilier.js). Un appui sur la caisse de dépôt du ponton (js/carte/ferme/voilier.js, l'action
   « stage-open » de la fenêtre « commande ») l'ouvre : les icônes de ce que demande le voilier, chacune grisée tant que
   la caisse ne l'a pas en entier ; un appui sur l'icône en dépose un, un appui sur le nombre (ce qui manque) en dépose
   autant que le sac en a (l'action « port-honorer », avec data-objet) ; la récompense. Le moins de texte possible.
   Le cadre : scripts/ui/parchemin.py (assets/ui/parchemin_*.png), css/jeu.css « le parchemin ». */

import { DATA } from '../engine/catalog.js';
import { countSac } from '../engine/inventory.js';
import { escapeHtml as esc, formatCoins, formatQty } from '../engine/format.js';
import { commandeHebdo, paiementHebdo, voilierQuotidien } from '../engine/commande-voilier.js';
import { state } from './store.js';
import { executer } from './commandes.js';
import { applyResult } from './game-actions.js';
import { notify } from './toasts.js';
import { refresh } from './render.js';
import { modalDialog, openModal } from './modal.js';
import { son } from './son.js';

// Un objet : son icône (grisée tant que la caisse ne l'a pas en entier ; un appui en dépose un), dessous le nombre
// qui manque (un appui en dépose autant que le sac en a) ; complet, une coche.
function caseHtml(l, faite) {
  const it = DATA.OBJETS[l.objet];
  const reste = l.quantite - l.depose;
  const sac = countSac(state, l.objet);
  const ouvert = !faite && reste > 0;
  const nom = esc(it.nom);
  const icone = ouvert
    ? `<button type="button" class="parchemin-icone" data-action="port-honorer" data-objet="${l.objet}" data-q="1"${sac > 0 ? '' : ' disabled'} title="${nom} : en déposer 1" aria-label="${nom} : en déposer 1">${it.icone}</button>`
    : `<span class="parchemin-icone" role="img" aria-label="${nom} : complet">${it.icone}</span>`;
  const nombre = ouvert
    ? `<button type="button" class="parchemin-nombre" data-action="port-honorer" data-objet="${l.objet}"${sac > 0 ? '' : ' disabled'} title="${nom} : en déposer ${formatQty(Math.min(sac, reste))}" aria-label="${nom} : il en manque ${formatQty(reste)}, tout déposer">${formatQty(reste)}</button>`
    : '<span class="parchemin-coche" aria-hidden="true">✓</span>';
  return `<li class="parchemin-case${ouvert ? '' : ' complet'}">${icone}${nombre}</li>`;
}

// Le contenu du parchemin : presque sans texte.
function parcheminHtml() {
  const h = commandeHebdo(state);
  const fermer =
    '<button type="button" class="parchemin-fermer" data-action="close-modal" aria-label="Fermer">✕</button>';
  if (!h) {
    const texte = voilierQuotidien(state) ? '⚓ 9 h' : '⚓ Port niveau 5';
    return `${fermer}<p class="parchemin-texte">${texte}</p>`;
  }
  const pay = paiementHebdo(h);
  return (
    `${fermer}<ul class="parchemin-cases">${h.lignes.map((l) => caseHtml(l, h.faite)).join('')}</ul>` +
    `<div class="parchemin-filet" aria-hidden="true"></div>` +
    `<p class="parchemin-recompense${h.faite ? ' faite' : ''}">${h.faite ? '✓ ' : ''}${formatCoins(pay.pieces)} 💰 · ${formatQty(pay.xp)} XP</p>`
  );
}

/** Ouvre le parchemin (un appui sur la caisse du ponton). */
export function ouvrirCommande() {
  openModal(cadre(), { label: 'La commande du voilier', className: 'modal parchemin-modal' });
}

// Le cadre : le rouleau du haut, le papier (qui s'allonge), le rouleau du bas.
const cadre = () =>
  `<div class="parchemin-haut" aria-hidden="true"></div><div class="parchemin-corps">${parcheminHtml()}</div><div class="parchemin-bas" aria-hidden="true"></div>`;

// Le parchemin ouvert : redessiné après un dépôt.
function redessiner() {
  const dlg = modalDialog();
  if (dlg && dlg.classList.contains('parchemin-modal')) dlg.innerHTML = cadre();
}

/**
 * Un dépôt (l'action « port-honorer » du parchemin : data-objet ; data-q, combien, sinon autant que possible).
 * @param {HTMLElement} target
 */
export function deposerDepuisParchemin(target) {
  const r = applyResult(
    executer('port.hebdo', {
      objet: target.dataset.objet,
      quantite: target.dataset.q ? Number(target.dataset.q) : 1e6,
    }),
  );
  if (r.ok && r.faite) {
    son('niveau');
    notify(`⚓ Commande du voilier honorée : +${formatCoins(r.pieces)} 💰, +${formatQty(r.xp)} XP.`, { kind: 'info' });
  }
  refresh();
  redessiner();
}
