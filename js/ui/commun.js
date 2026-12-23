import { DATA, prixIle } from '../engine/catalog.js';
import { inventoryCounts } from '../engine/inventory.js';
import { stockCount } from '../engine/fridge.js';
import {
  bourseDe, caseCommun, deposantsDe, casesDuCommun, casesPrisesCommun, enVenteAuCommun, envieDe, prendreAvisCommun, vendableAuCommun,
} from '../engine/bourse.js';
import { trouverVillageois, villageoisDe } from '../engine/villageois.js';
import { escapeHtml, formatCoins, formatDay } from '../engine/format.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { registerActions } from './actions.js';
import { notify } from './toasts.js';
import { avisNeufs } from './avis-en-ligne.js';

/* ---------- le coffre commun et la bourse des villageois (F22 lot A ; il remplace l'étal du joueur) ----------
   Le coffre commun (un appui sur lui, sur la carte ; js/engine/bourse.js), près de la place du village : ce qui y est
   déposé (chaque lot garde son déposant), au prix de vente de l'île. Le joueur y dépose (de son sac et des coffres, puis
   du réfrigérateur), reprend ce qu'il y a mis sans payer, achète ce que les villageois y ont mis (chacun paie son
   déposant). Un villageois qui a de quoi y vient après le travail et y achète ce qu'il aime : ses pièces vont au
   déposant (une notification quand c'est le joueur). La fiche d'un villageois (js/ui/villageois.js) dit sa bourse : ses
   pièces, sa part qui attend le bac, ses derniers achats, sa commande au bac. */

const OBJ = (o) => DATA.OBJETS[o];

// Qui, parmi les villageois, voudrait `o` (ce qu'il adore, ce dont il a besoin, ce qu'il aime) : un texte court.
function amateurs(o) {
  const l = villageoisDe(state).filter((v) => !v.enfant && envieDe(v, o));
  return l.length ? `<span class="muted">${l.map((v) => `${escapeHtml(v.prenom)}${envieDe(v, o) === 'adore' ? ' ❤️' : ''}`).join(', ')}</span>` : '';
}

function ligne(o, n, boutons, extra = '') {
  const it = OBJ(o);
  return `<li class="boite-ligne">
      <span class="item-icon" aria-hidden="true">${it.icone}</span>
      <span class="boite-nom">${escapeHtml(it.nom)} <span class="muted">(${formatCoins(prixIle(o))} 💰)</span>${extra ? `<br>${extra}` : ''}</span>
      <span class="num">${n}</span>
      <span class="row">${boutons}</span>
    </li>`;
}

export function renderCommun() {
  const E = enVenteAuCommun(state), cases = casesDuCommun(), prises = casesPrisesCommun(state);
  const bouton = (action, o, n, texte, ok) => `<button type="button" class="btn" data-action="${action}" data-item="${o}" data-n="${n}"${ok ? '' : ' disabled'}>${texte}</button>`;
  const pose = caseCommun(state) !== null;
  const contenu = E.length
    ? `<ul class="boite-liste etal-liste">${E.map((x) => {
      const autres = x.n - x.joueur;
      const b = (x.joueur ? bouton('commun-reprendre', x.objet, 1, '−1', true) + bouton('commun-reprendre', x.objet, x.joueur, 'Reprendre', true) : '')
        + (autres ? bouton('commun-acheter', x.objet, 1, `Acheter (${formatCoins(x.prix)} 💰)`, state.pieces >= x.prix) : '');
      // (F23 lot D : qui l'y a déposé, par son prénom)
      const D = deposantsDe(state, x.objet);
      const noms = Object.entries(D).filter(([p]) => p !== 'joueur').map(([p, n]) => `${escapeHtml((trouverVillageois(state, p) || { prenom: 'un villageois' }).prenom)} : ${n}`).join(', ');
      const qui = [x.joueur ? `à toi : ${x.joueur}` : '', noms].filter(Boolean).join(', ');
      return ligne(x.objet, x.n, b, `<span class="muted">${qui}</span>${amateurs(x.objet) ? ` · ${amateurs(x.objet)}` : ''}`);
    }).join('')}</ul>`
    : '<p class="muted">Le coffre commun est vide : les villageois passent sans rien acheter.</p>';
  const sac = Object.keys(inventoryCounts(state)).filter((o) => vendableAuCommun(o)).sort((a, b) => OBJ(a).nom.localeCompare(OBJ(b).nom, 'fr'));
  const ajout = !pose ? '<p class="muted">Pose d\'abord le coffre commun près de la place du village (le mode Construire, l\'onglet Maison).</p>'
    : sac.length ? `<ul class="boite-liste">${sac.map((o) => {
      const n = Math.floor(stockCount(state, o)), ok = n > 0 && prises <= cases;
      return ligne(o, n, bouton('commun-deposer', o, 1, '+1', ok) + bouton('commun-deposer', o, Math.min(5, n), `+${Math.min(5, n)}`, ok && n > 1), amateurs(o));
    }).join('')}</ul>`
    : '<p class="muted">Rien à déposer dans ton sac.</p>';
  const bourses = villageoisDe(state).filter((v) => !v.enfant).map((v) => `${escapeHtml(v.prenom)} <span class="num">${formatCoins(Math.max(0, Math.round(v.bourse || 0)))}</span> 💰`).join(' · ');
  return `
    <div class="cards">
      <div class="card">
        <span class="card-title"><span>🧰 Au coffre commun · <span class="num">${prises} / ${cases}</span> cases</span></span>
        <span class="muted">Chacun y dépose ; chaque lot garde son déposant. Qui en prend paie le déposant au prix de vente de l'île : après le travail, un villageois qui a de quoi vient y acheter ce qu'il aime ou ce qui lui manque (un vêtement, un meuble). Tu reprends ce que tu y as mis ; ce que les villageois y ont mis, tu l'achètes.</span>
        ${contenu}
        ${bourses ? `<span class="muted">Les bourses : ${bourses}</span>` : ''}
      </div>
      <div class="card">
        <span class="card-title"><span>🎒 Depuis ton sac</span></span>
        ${ajout}
      </div>
    </div>`;
}

// La bourse d'un villageois, pour sa fiche (la refonte de la fiche, lot B : en icônes) : ses pièces, sa part qui attend
// le bac, ses derniers achats, sa commande ; les mots au survol et aux lecteurs d'écran.
export function bourseFicheHtml(id) {
  const b = bourseDe(state, id);
  if (!b) return '';
  const elle = (trouverVillageois(state, id) || {}).genre === 'f', il = elle ? 'elle' : 'il', lui = elle ? 'elle' : 'lui';
  const pastille = (html, t) => `<span class="fiche-pastille" title="${escapeHtml(t)}">${html}<span class="visually-hidden"> : ${escapeHtml(t)}</span></span>`;
  const nom = (o) => (OBJ(o) ? OBJ(o).nom.toLowerCase() : String(o));
  const panier = b.panier.length
    ? pastille(`🧺 ${b.panier.map((x) => `${x.n} ${OBJ(x.objet).icone}`).join(' ')} · <span class="num">${formatCoins(b.valeurPanier)}</span> 💰`,
      `Sa part (${b.part} % de ce qu'${il} produit), vendue pour ${lui} au prochain bac`)
    : '';
  const achats = b.achats.slice(0, 3)
    .map((a) => `<span title="${escapeHtml(`${OBJ(a.objet).nom} : ${a.ou === 'bac' ? 'par le bac' : a.ou === 'etal' ? 'à ton étal' : 'au coffre commun'}, ${formatDay(a.jour)}`)}">${OBJ(a.objet).icone}</span>`).join(' ');
  const achatsTexte = b.achats.slice(0, 3).map((a) => nom(a.objet)).join(', ');
  const commande = b.commande
    ? pastille(`⛴️ ${b.commande.n > 1 ? `${b.commande.n} ` : ''}${OBJ(b.commande.objet).icone} · <span class="num">${formatCoins(b.commande.prix)}</span> 💰`,
      `Attend du bac : ${b.commande.n > 1 ? `${b.commande.n} × ` : ''}${nom(b.commande.objet)}`)
    : '';
  const bourse = `<span class="fiche-pastille" title="${escapeHtml(`Ses pièces ; sa part : ${b.part} % de ce qu'${il} produit`)}"><span class="num">${formatCoins(b.bourse)}</span> 💰</span>`;
  return `<dt>👛 Bourse</dt><dd class="fiche-bourse">${bourse}${panier}${achats ? `<span class="fiche-pastille">🛒 ${achats}<span class="visually-hidden"> : ses derniers achats, ${escapeHtml(achatsTexte)}</span></span>` : ''}${commande}</dd>`;
}

// Les achats au coffre commun du moteur : une notification chacun (ce que le joueur y avait mis : ses pièces). → true
// s'il y en a eu.
export function direAvisCommun() {
  // (I9d : en ligne, un avis déjà dit ne se redit pas quand la partie locale est refaite)
  const l = avisNeufs(prendreAvisCommun(state), (a) => `commun:${a.id}:${a.objet}:${a.prix}`);
  for (const a of l) {
    const v = trouverVillageois(state, a.id);
    if (!v || !OBJ(a.objet) || a.par !== 'joueur') continue;
    const coeur = a.envie === 'adore' ? ' ❤️' : a.envie === 'besoin' ? ' (il lui en fallait un)' : '';
    notify(`🧰 ${v.prenom} a acheté ${OBJ(a.objet).icone} ${OBJ(a.objet).nom.toLowerCase()} au coffre commun${coeur} : +${formatCoins(a.prix)} 💰`, { kind: 'info' });
  }
  return l.length > 0;
}

registerActions({
  'commun-deposer': (target) => {
    const r = applyResult(executer('commun.deposer', { objet: target.dataset.item, quantite: Number(target.dataset.n) || 1 }));
    if (r.ok) persistState();
  },
  'commun-reprendre': (target) => {
    const r = applyResult(executer('commun.reprendre', { objet: target.dataset.item, quantite: Number(target.dataset.n) || 1 }));
    if (r.ok) persistState();
  },
  'commun-acheter': (target) => {
    const r = applyResult(executer('commun.acheter', { objet: target.dataset.item, quantite: Number(target.dataset.n) || 1 }));
    if (r.ok) persistState();
  },
});
