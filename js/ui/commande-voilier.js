/* js/ui/commande-voilier.js — le parchemin de la commande de la semaine du voilier (docs/jeu.md § 9.4 ; le moteur :
   js/engine/commande-voilier.js). Un appui sur la caisse de dépôt du ponton (js/carte/ferme/voilier.js, l'action
   « stage-open » de la fenêtre « commande ») l'ouvre : ce que demande le voilier, chaque objet grisé tant que la caisse
   ne l'a pas en entier, ce que le sac en a, un bouton pour l'y déposer (l'action « port-honorer », avec data-objet ;
   « tout déposer » : data-tout), la récompense, l'échéance (lundi, quand le voilier en apporte une autre).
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

// Une ligne : l'icône (grisée tant que la caisse ne l'a pas en entier), le nom, déposé / demandé, le bouton.
function ligneHtml(l, faite) {
  const it = DATA.OBJETS[l.objet];
  const complet = l.depose >= l.quantite;
  const sac = countSac(state, l.objet);
  const n = Math.min(sac, l.quantite - l.depose);
  const bouton =
    faite || complet
      ? `<span class="parchemin-coche" aria-hidden="true">✔</span>`
      : `<button type="button" class="parchemin-btn" data-action="port-honorer" data-objet="${l.objet}"${n > 0 ? '' : ' disabled'} title="${n > 0 ? `Déposer ${formatQty(n)} ${esc(it.nom.toLowerCase())} de ton sac` : `Ton sac n'en a pas`}">${n > 0 ? `Déposer ${formatQty(n)}` : 'Sac vide'}</button>`;
  return (
    `<li class="parchemin-ligne${complet ? ' complet' : ''}">` +
    `<span class="parchemin-icone" aria-hidden="true">${it.icone}</span>` +
    `<span class="parchemin-nom">${esc(it.nom)}<span class="parchemin-sac">${sac > 0 && !complet && !faite ? `${formatQty(sac)} dans le sac` : ''}</span></span>` +
    `<span class="parchemin-droite"><span class="parchemin-qte"><strong>${formatQty(l.depose)}</strong> / ${formatQty(l.quantite)}</span>${bouton}</span></li>`
  );
}

// Le contenu du parchemin.
function parcheminHtml() {
  const h = commandeHebdo(state);
  const titre = '<h2 id="parchemin-titre" class="parchemin-titre">⚓ Commande du voilier</h2>';
  const fermer =
    '<button type="button" class="parchemin-fermer" data-action="close-modal" aria-label="Fermer">✕</button>';
  if (!h) {
    const texte = voilierQuotidien(state)
      ? "Le voilier n'est pas encore venu : il accoste au ponton à 9 h et apporte la commande de la semaine."
      : 'Le voilier passera chaque jour quand le port sera au niveau 5 ; il apportera une commande chaque lundi.';
    return `${fermer}${titre}<p class="parchemin-texte">${texte}</p>`;
  }
  const pay = paiementHebdo(h);
  const faits = h.lignes.filter((l) => l.depose >= l.quantite).length;
  const peut = !h.faite && h.lignes.some((l) => l.depose < l.quantite && countSac(state, l.objet) > 0);
  const sous = h.faite
    ? '<p class="parchemin-texte parchemin-honoree">Honorée ! Le voilier en apportera une autre lundi.</p>'
    : `<p class="parchemin-texte">Semaine ${h.semaine} · à remplir avant lundi, 9 h. ${faits} sur ${h.lignes.length} prêts.</p>`;
  return (
    `${fermer}${titre}${sous}<div class="parchemin-filet" aria-hidden="true"></div>` +
    `<ul class="parchemin-lignes">${h.lignes.map((l) => ligneHtml(l, h.faite)).join('')}</ul>` +
    `<div class="parchemin-filet" aria-hidden="true"></div>` +
    `<p class="parchemin-recompense">Récompense :<br><strong>${formatCoins(pay.pieces)} 💰</strong> · <strong>${formatQty(pay.xp)} XP</strong><br><span>Le voilier paie deux fois le prix de l'île.</span></p>` +
    (h.faite
      ? ''
      : `<div class="parchemin-actions"><button type="button" class="parchemin-btn grand" data-action="port-honorer" data-tout="1"${peut ? '' : ' disabled'}>Tout déposer</button></div>`)
  );
}

/** Ouvre le parchemin (un appui sur la caisse du ponton). */
export function ouvrirCommande() {
  openModal(cadre(), { labelledBy: 'parchemin-titre', className: 'modal parchemin-modal' });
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
 * Un dépôt (l'action « port-honorer » d'un bouton du parchemin : data-objet, ou data-tout).
 * @param {HTMLElement} target
 */
export function deposerDepuisParchemin(target) {
  const h = commandeHebdo(state);
  if (!h) return;
  const objets = target.dataset.tout
    ? h.lignes.filter((l) => l.depose < l.quantite).map((l) => l.objet)
    : [target.dataset.objet];
  let n = 0,
    fin = null;
  for (const o of objets) {
    if (!countSac(state, o) && target.dataset.tout) continue;
    const r = target.dataset.tout
      ? executer('port.hebdo', { objet: o, quantite: 1e6 })
      : applyResult(executer('port.hebdo', { objet: o, quantite: 1e6 }));
    if (!r.ok) continue;
    n += r.n;
    if (r.faite) fin = r;
  }
  if (fin) {
    son('niveau');
    notify(`⚓ Commande du voilier honorée : +${formatCoins(fin.pieces)} 💰, +${formatQty(fin.xp)} XP.`, {
      kind: 'info',
    });
  } else if (n) notify(`📦 Déposé dans la caisse : ${formatQty(n)}.`, { kind: 'info' });
  refresh();
  redessiner();
}
