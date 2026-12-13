import { DATA } from '../engine/catalog.js';
import { coffresPres, ecartCases } from '../engine/inventory.js';
import { etatRangement } from '../engine/rangement.js';
import { escapeHtml } from '../engine/format.js';
import { state } from './store.js';
import { slotHtml } from './inventaire.js';
import { renderCoffre, setCoffreDistant } from './coffre.js';
import { caseDuPersonnage } from './position.js';

/* ---------- le gestionnaire de coffres (docs/jeu.md § 7) ----------
   Un meuble qui se fabrique à l'Atelier et se pose (un seul sur l'île). Un appui sur lui ouvre la grille de tous les
   coffres du joueur, le plus proche d'abord : chacun en une case (son dessin, son nom, son niveau, ses cases prises,
   sa distance, ses premiers objets). Un appui sur un coffre ouvre sa sous-grille : la fenêtre du coffre (js/ui/coffre.js),
   comme si on l'avait touché sur la carte, sans y aller (prendre, déposer, envoyer au frigo ou à la boîte). « ← Tous
   les coffres » ramène à la grille. Pas d'action neuve : les cases passent par stage-goto (data-window="gestionnaire",
   data-tab : la case du coffre). Les coffres des villageois n'y sont pas (ils sont à eux). */

/** @type {number | null} */
let vu = null; // la case du coffre ouvert, ou null (la grille)

/**
 * Ce que la fenêtre montre (stage-windows.js allerAuLieu) : `onglet`, la case d'un coffre, sinon la grille.
 * @param {string | undefined} onglet
 */
export function ouvrirGestionnaire(onglet) {
  const t = Number(onglet);
  vu = onglet !== undefined && onglet !== '' && Number.isInteger(t) ? t : null;
}

const ICONE_COFFRE = () => (DATA.OBJETS.coffre ? DATA.OBJETS.coffre.icone : '🧰');

// Les coffres du joueur (pas ceux des villageois), le plus proche du personnage d'abord, numérotés dans l'ordre de leur pose.
function coffres() {
  const ici = caseDuPersonnage();
  const L = coffresPres(state, ici);
  const ordre = [...L].map((c) => c.case).sort((a, b) => a - b);
  return L.map((c) => ({
    ...c,
    numero: ordre.indexOf(c.case) + 1,
    distance: ici === null ? null : ecartCases(c.case, ici),
  }));
}

// Une case de la grille : le coffre, son nom et son niveau, ses cases, sa distance, ses premiers objets.
function caseCoffre(c) {
  const R = etatRangement(state, c.case);
  const k = R.coffre;
  const nom = c.construction ? 'Coffre de construction' : `Coffre ${c.numero}`;
  const icone =
    c.construction && DATA.OBJETS.coffre_construction ? DATA.OBJETS.coffre_construction.icone : ICONE_COFFRE();
  const objets = Object.keys(c.items || {})
    .filter((o) => DATA.OBJETS[o] && c.items[o] && (Array.isArray(c.items[o]) ? c.items[o].length : c.items[o] > 0))
    .slice(0, 4);
  const plein = k ? `${k.prises} / ${c.construction ? '∞' : k.cases}` : '';
  const loin = c.distance === null ? '' : c.distance === 0 ? 'ici' : `à ${c.distance} case${c.distance > 1 ? 's' : ''}`;
  const label = `${nom}${c.construction ? '' : `, niveau ${c.niveau}`} : ${plein} cases prises${loin ? `, ${loin}` : ''}. Ouvrir`;
  return `<button type="button" class="gest-coffre" data-action="stage-goto" data-window="gestionnaire" data-tab="${c.case}" aria-label="${escapeHtml(label)}">
      <span class="gest-icone" aria-hidden="true">${icone}</span>
      <span class="gest-nom">${escapeHtml(nom)}</span>
      <span class="gest-info muted">${c.construction ? 'sans limite' : `niv. ${c.niveau}`} · <span class="num">${plein}</span></span>
      <span class="gest-objets" aria-hidden="true">${objets.length ? objets.map((o) => DATA.OBJETS[o].icone).join('') : '<span class="muted">vide</span>'}</span>
      ${loin ? `<span class="gest-loin muted">${loin}</span>` : ''}
    </button>`;
}

// Le total de tous les coffres, en une grille de cases sans appui (ce que le joueur a de rangé, où qu'il soit).
function total(L) {
  const T = {};
  for (const c of L) {
    const R = etatRangement(state, c.case);
    for (const [o, n] of Object.entries((R.coffre && R.coffre.contenu) || {}))
      if (DATA.OBJETS[o] && n > 0) T[o] = (T[o] || 0) + n;
  }
  const cles = Object.keys(T).sort((a, b) => (DATA.OBJETS[a].nom < DATA.OBJETS[b].nom ? -1 : 1));
  if (!cles.length) return '';
  const cases = cles.map((o) => slotHtml(o, T[o], 'coffre').replace(/ data-action="[^"]*"/, ' disabled')).join('');
  return `<details class="gest-total"><summary>Tout ce qui est rangé (${cles.length} objet${cles.length > 1 ? 's' : ''})</summary><div class="inv-slots coffre-grille">${cases}</div></details>`;
}

export function renderGestionnaire() {
  const L = coffres();
  const c = vu !== null ? L.find((x) => x.case === vu) : null;
  if (c) {
    setCoffreDistant(c.case);
    const nom = c.construction ? 'Le coffre de construction' : `Le coffre ${c.numero}`;
    return `<div class="gest-haut"><button type="button" class="btn" data-action="stage-goto" data-window="gestionnaire">← Tous les coffres</button><span class="muted">${escapeHtml(nom)}${c.distance ? ` · à ${c.distance} case${c.distance > 1 ? 's' : ''}` : ''}</span></div>${renderCoffre()}`;
  }
  vu = null;
  setCoffreDistant(null);
  if (!L.length)
    return '<div class="cards"><div class="card"><p class="muted">Aucun coffre n\'est posé. Un coffre se fabrique à l\'Atelier et se pose sur la carte : il apparaîtra ici.</p></div></div>';
  return `<div class="cards"><div class="card">
      <span class="card-title"><span>${DATA.OBJETS.gestionnaire_coffres.icone} Tous tes coffres</span><span class="muted"><span class="num">${L.length}</span> coffre${L.length > 1 ? 's' : ''}</span></span>
      <span class="muted">Touche un coffre pour ouvrir son contenu, sans y aller : prendre, déposer, envoyer au frigo.</span>
      <div class="gest-grille">${L.map(caseCoffre).join('')}</div>
      ${total(L)}
    </div></div>`;
}
