import { DATA } from '../engine/catalog.js';
import {
  coffreDe,
  coffresPres,
  ecartCases,
  estBlocAPoser,
  isFridgeable,
  lotList,
  objetsDuCoffre,
} from '../engine/inventory.js';
import { sousPileHtml } from './etoiles.js';
import { boitePosee } from '../engine/repas.js';
import { etatRangement, recetteCoffreSuivante, refusCoffre } from '../engine/rangement.js';
import { blocChoisi } from './garde-manger.js';
import { proprietaireCoffre } from '../engine/coffre-maison.js';
import { trouverVillageois } from '../engine/villageois.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { registerActions } from './actions.js';
import { notify } from './toasts.js';
import { itemsText } from './common.js';
import { slotHtml } from './inventaire.js';
import { refresh } from './render.js';
import { caseDuPersonnage } from './position.js';
import { stageWindow } from './stage-windows.js';

/* ---------- un coffre (un appui sur lui, sur la carte ; le sac et les coffres, docs/jeu.md F21, F22) ----------
   Le sac (ce que le joueur porte) et le coffre touché, chacun avec ses cases prises sur ses cases (une case tient
   RANGEMENT.PILE d'un même objet) : déposer du sac au coffre (un, tout d'un objet, tout le sac), reprendre du coffre,
   envoyer un aliment du coffre au réfrigérateur ou à la boîte à nourriture, améliorer le coffre (son niveau suivant).
   Chaque coffre a son contenu et son niveau. Le moteur : js/engine/rangement.js. */

// Le coffre ouvert depuis le gestionnaire de coffres (js/ui/gestionnaire.js), à distance, ou null.
/** @type {number | null} */
let distant = null;
/** @param {number | null} t */
export function setCoffreDistant(t) {
  distant = Number.isInteger(t) ? t : null;
}

// La case du coffre de la fenêtre : celui du gestionnaire (sa fenêtre ouverte), sinon celui qu'on a touché, sinon le
// plus proche du personnage (null : aucun posé).
function caseDuCoffre() {
  if (distant !== null && stageWindow === 'gestionnaire' && state.coffres && state.coffres[distant]) return distant;
  const t = blocChoisi(),
    B = state.blocs || {};
  if (Number.isInteger(t) && B[t] && DATA.ATELIER.BLOCS[B[t]] && DATA.ATELIER.BLOCS[B[t]].coffre) return t;
  const ici = state.monde && Number.isInteger(state.monde.ici) ? state.monde.ici : null;
  const L = coffresPres(state, ici);
  return L.length ? L[0].case : null;
}

const nomDe = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom : k);
const iconeDe = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].icone : '📦');

/**
 * Un bouton d'action du coffre (la quantité suit le curseur : data-n, et le nombre dans .coffre-qte-n).
 * @param {string} action
 * @param {string} item
 * @param {number} n
 * @param {string} texte
 * @param {string} [vers]
 * @param {string} [classe]
 */
function bouton(action, item, n, texte, vers = '', classe = '') {
  return `<button type="button" class="btn${classe ? ` ${classe}` : ''}" data-action="${action}" data-item="${item}" data-n="${n}"${vers ? ` data-vers="${vers}"` : ''}>${texte}</button>`;
}

// Les objets d'un contenu { item: n }, dans l'ordre des noms.
const tries = (contenu) => Object.keys(contenu).sort((a, b) => (nomDe(a) < nomDe(b) ? -1 : 1));

// La case choisie (un appui sur elle : son cadre doré, ses boutons sous sa grille) : de quel côté, l'objet, combien.
const choix = { lieu: null, item: null, qte: 1 };

/**
 * Une grille de cases, comme celle du sac : le dessin, la quantité en bas à droite ; les cases libres en creux.
 * `lieu` : 'coffre' ou 'sac' (un appui choisit la case) ; null : on n'y touche pas (le coffre d'un villageois, le sol).
 * @param {Record<string, number>} contenu
 * @param {number} libres
 * @param {string|null} lieu
 */
// Le sac et sa poche à graines (etatRangement : les graines à part quand le sac a sa poche).
const sacEtPoche = (R) => ({ ...R.sac.contenu, ...(R.poche ? R.poche.contenu : {}) });

// F24 : les lots d'une case (le coffre ouvert, ou le sac), pour sa note.
function lotsDe(lieu, k) {
  const t = caseDuCoffre();
  if (lieu === 'sac') return lotList(state.inventaire, k);
  const c = Number.isInteger(t) ? coffreDe(state, t) : null;
  return c ? lotList(c.items, k) : [];
}

function grille(contenu, libres, lieu) {
  const cases = tries(contenu)
    .filter((k) => DATA.OBJETS[k] && contenu[k] > 0)
    .map((k) =>
      lieu
        ? slotHtml(k, contenu[k], lieu, {
            action: 'coffre-choisir',
            choisi: choix.lieu === lieu && choix.item === k,
            lots: lotsDe(lieu, k),
          })
        : slotHtml(k, contenu[k], 'coffre').replace(/ data-action="[^"]*"/, ' disabled'),
    )
    .join('');
  const vides = '<span class="inv-slot sac-vide" aria-hidden="true"></span>'.repeat(Math.max(0, Math.min(libres, 60)));
  return `<div class="inv-slots coffre-grille">${cases}${vides}</div>`;
}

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
    (frigo ? bouton('coffre-envoyer', item, n, '→ 🧊 <span class="coffre-qte-n">' + n + '</span>', 'frigo') : '') +
    (boite ? bouton('coffre-envoyer', item, n, '→ 🧺 <span class="coffre-qte-n">' + n + '</span>', 'boite') : '')
  );
}

/**
 * Les boutons de la case choisie : combien (−, le curseur, +, tout), puis prendre ou déposer.
 * @param {string} lieu
 * @param {number} max
 */
function barre(lieu, max) {
  const k = choix.item,
    q = Math.max(1, Math.min(choix.qte, max));
  choix.qte = q;
  const ou = lieu === 'coffre' ? 'au coffre' : 'dans ton sac';
  const agir =
    lieu === 'coffre'
      ? bouton('coffre-reprendre', k, q, '🎒 Prendre <span class="coffre-qte-n">' + q + '</span>', '', 'primary') +
        envois(k, q)
      : bouton('coffre-deposer', k, q, '🧰 Déposer <span class="coffre-qte-n">' + q + '</span>', '', 'primary');
  return `<div class="coffre-barre">
      <div class="frigo-choisi"><span class="item-icon" aria-hidden="true">${iconeDe(k)}</span><span><b>${nomDe(k)}</b><br><span class="muted">${max} ${ou}</span></span></div>
      ${sousPileHtml(k, lotsDe(lieu, k))}
      <div class="frigo-qte">
        <button type="button" class="btn" data-action="coffre-qte" data-delta="-1" aria-label="Un de moins"${q > 1 ? '' : ' disabled'}>−</button>
        <span class="num coffre-qte-n" aria-live="polite">${q}</span>
        <button type="button" class="btn" data-action="coffre-qte" data-delta="1" aria-label="Un de plus"${q < max ? '' : ' disabled'}>+</button>
        <input type="range" class="frigo-curseur coffre-curseur" min="1" max="${max}" value="${q}" aria-label="Combien"${max > 1 ? '' : ' disabled'}>
        <button type="button" class="btn" data-action="coffre-qte" data-qte="tout"${q < max ? '' : ' disabled'}>Tout (${max})</button>
      </div>
      <div class="row">${agir}</div>
    </div>`;
}

// Ce qui attend au sol, tombé d'un sac ou d'un coffre plein (rien : pas de carte).
function auSol(contenu) {
  if (!tries(contenu).length) return '';
  return `<div class="card">
        <span class="card-title"><span>📦 Au sol</span></span>
        <span class="muted">Ce qui n'a pas tenu dans un sac ou dans le coffre attend en tas, devant le coffre ou là où tu étais : marche dessus pour le ramasser.</span>
        ${grille(contenu, 0, null)}
      </div>`;
}

// Le niveau suivant du coffre : ce qu'il coûte, le bouton (rien : il est au dernier).
function amelioration(t) {
  const r = recetteCoffreSuivante(state, t);
  if (!r) return '<span class="muted">Ce coffre est à son dernier niveau.</span>';
  const refus = refusCoffre(state, t);
  return `<span class="row"><button type="button" class="btn" data-action="coffre-envoyer" data-vers="ameliorer"${refus ? ' disabled' : ''}>Améliorer : niveau ${r.niveau}, ${r.cases} cases</button><span class="muted">${itemsText(r.entrees)}${refus ? ` · ${refus}` : ''}</span></span>`;
}

/**
 * F23 lot C : le coffre de la maison d'un villageois, à lui : ce qu'il y range, et ce qu'il garde (son panier, ses
 * provisions) ; on n'y touche pas (des grilles sans appui).
 * @param {number} t
 * @param {string} id
 */
function coffreDeVillageois(t, id) {
  const v = trouverVillageois(state, id);
  const R = etatRangement(state, t);
  const prenom = v ? v.prenom : 'un villageois';
  const propre = (contenu) =>
    Object.fromEntries(Object.entries(contenu || {}).filter(([k, n]) => DATA.OBJETS[k] && n > 0));
  const dedans = R.coffre ? propre(R.coffre.contenu) : {};
  const panier = v ? propre(v.panier) : {};
  const provisions = v ? propre(v.provisions) : {};
  const vide = (c) => !Object.keys(c).length;
  return `
    <div class="cards">
      <div class="card">
        <span class="card-title"><span>🧰 Le coffre de ${prenom}</span></span>
        <span class="muted">Il l'a bâti lui-même, de planches achetées au coffre commun : il y range ses affaires. Ce coffre est à lui : on n'y touche pas.</span>
        ${vide(dedans) ? '<p class="muted">Rien d\'autre que ses affaires de tous les jours.</p>' : grille(dedans, 0, null)}
        ${vide(panier) ? '' : `<p>🧺 Ce qu'il garde pour lui :</p>${grille(panier, 0, null)}`}
        ${vide(provisions) ? '' : `<p>🍞 Ses provisions :</p>${grille(provisions, 0, null)}`}
      </div>
    </div>`;
}

// La fenêtre : le coffre en grille, puis le sac en grille ; la case choisie a ses boutons sous sa grille ; le sol.
export function renderCoffre() {
  const t = caseDuCoffre();
  const a = Number.isInteger(t) ? proprietaireCoffre(state, t) : null;
  if (a) return coffreDeVillageois(t, a);
  const R = etatRangement(state, t);
  if (!R.coffre)
    return '<div class="cards"><div class="card"><p class="muted">Aucun coffre n\'est posé. Un coffre se fabrique à l\'Atelier et se pose sur la carte ; touche-le pour l\'ouvrir.</p></div></div>';
  // (la case choisie n'est plus là : rien de choisi)
  const de = (lieu) => (lieu === 'coffre' ? R.coffre.contenu : sacEtPoche(R));
  const max = choix.lieu ? Math.floor(de(choix.lieu)[choix.item] || 0) : 0;
  if (max < 1) choix.lieu = choix.item = null;
  const titre = (icone, texte, x) =>
    `<span class="card-title"><span>${icone} ${texte}</span><span class="muted"><span class="num">${x.prises} / ${x.cases}</span> cases</span></span>`;
  const coffreVide = !tries(R.coffre.contenu).length;
  const sacVide = !tries(sacEtPoche(R)).length;
  const dansPoche = !!(R.poche && choix.lieu === 'sac' && R.poche.contenu[choix.item]);
  // (le coffre de construction : sans limite ni niveau, les blocs à poser seulement ; ils servent à tous les chantiers)
  const chantier = !!(coffreDe(state, t) || {}).construction;
  // (le coffre d'une machine : ses ingrédients au début d'une chaîne, son produit au bout)
  const machine = chantier ? null : objetsDuCoffre(state, t);
  const blocsDuSac = Object.keys(sacEtPoche(R)).filter(estBlocAPoser).length;
  const entete = chantier
    ? `<span class="card-title"><span>🧱 Le coffre de construction</span><span class="muted">sans limite</span></span>
        <span class="muted">Il ne garde que les blocs à poser (murs, sols, portes, meubles…). Ce qu'il contient sert à tous les chantiers de l'île, où qu'ils soient : la pose d'un bloc, un plan bâti par toi ou par un villageois. Les blocs que tu ranges dans un autre coffre arrivent ici d'eux-mêmes, comme ceux que donne le village pour un projet.</span>`
    : titre('🧰', `Ce coffre · niveau ${R.coffre.niveau}`, R.coffre);
  const toutDeposer = chantier
    ? blocsDuSac
      ? '<button type="button" class="btn primary" data-action="coffre-tout-deposer">Déposer tous les blocs du sac</button>'
      : '<p class="hint">Pas de bloc à poser dans ton sac.</p>'
    : sacVide
      ? '<p class="hint">Ton sac est vide.</p>'
      : '<button type="button" class="btn primary" data-action="coffre-tout-deposer">Tout déposer dans ce coffre</button>';
  return `
    <div class="cards">
      <div class="card">
        ${entete}
        ${machine ? `<p class="hint">Ce coffre est celui d'une machine : il ne prend que ${[...machine].map((o) => (DATA.OBJETS[o] ? `${DATA.OBJETS[o].icone} ${DATA.OBJETS[o].nom.toLowerCase()}` : o)).join(', ')}.</p>` : ''}
        ${grille(R.coffre.contenu, chantier ? 0 : R.coffre.cases - R.coffre.prises, 'coffre')}
        ${choix.lieu === 'coffre' ? barre('coffre', max) : ''}
        ${coffreVide ? `<p class="hint">${chantier ? "Ce coffre est vide. Fabrique des blocs à l'Atelier, puis range-les dans un coffre." : 'Ce coffre est vide. Ce que font les villageois arrive au coffre le plus proche de leur poste.'}</p>` : ''}
        ${titre('🎒', `Ton sac · niveau ${R.sac.niveau}`, R.sac)}
        ${grille(R.sac.contenu, R.sac.cases - R.sac.prises, 'sac')}
        ${choix.lieu === 'sac' && !dansPoche ? barre('sac', max) : ''}
        ${R.poche ? `<details class="coffre-poche"${dansPoche ? ' open' : ''}><summary>🌱 Ta poche à graines · <span class="num">${R.poche.prises} / ${R.poche.cases}</span> cases</summary>${grille(R.poche.contenu, R.poche.cases - R.poche.prises, 'sac')}${dansPoche ? barre('sac', max) : ''}</details>` : ''}
        ${toutDeposer}
        <p class="hint">Un appui choisit une case : combien en prendre, en déposer${!chantier && state.frigo && state.frigo.construit ? ', en envoyer au frigo (🧊)' : ''}${!chantier && boitePosee(state) ? ' ou à la boîte (🧺)' : ''}.${chantier ? '' : ` Une case tient ${R.pile} d'un même objet.`}</p>
        ${chantier ? '' : amelioration(t)}
      </div>
      ${auSol(R.auSol)}
    </div>`;
}

// Le curseur de quantité : la quantité suit, sans redessiner la fenêtre (le nombre, et les boutons qui agissent).
document.addEventListener('input', (e) => {
  const c = /** @type {HTMLInputElement} */ (e.target);
  if (!c || !c.classList || !c.classList.contains('coffre-curseur')) return;
  choix.qte = Math.max(1, Number(c.value) || 1);
  const box = c.closest('.coffre-barre');
  if (!box) return;
  for (const n of box.querySelectorAll('.coffre-qte-n')) n.textContent = String(choix.qte);
  for (const b of box.querySelectorAll('[data-n]')) /** @type {HTMLElement} */ (b).dataset.n = String(choix.qte);
});

// Le rayon du bouton « tout ranger » de la grille du sac (RANGEMENT.RANGER_SAC cases).
export const rayonRanger = () =>
  DATA.RANGEMENT && Number.isInteger(DATA.RANGEMENT.RANGER_SAC) ? DATA.RANGEMENT.RANGER_SAC : 50;

/**
 * Les coffres du joueur à moins de RANGEMENT.RANGER_SAC cases du personnage, le plus proche d'abord ; [] hors de la carte.
 * @returns {number[]}
 */
export function coffresAPortee() {
  const ici = caseDuPersonnage();
  if (ici === null) return [];
  return coffresPres(state, ici)
    .map((c) => c.case)
    .filter((c) => ecartCases(c, ici) <= rayonRanger());
}

// « Tout ranger » de la grille du sac : tout le sac au coffre le plus proche, puis aux suivants s'il est plein.
function rangerLeSac() {
  const L = coffresAPortee();
  if (!L.length) {
    notify(`Aucun coffre à moins de ${rayonRanger()} cases : approche-toi d'un coffre.`, { kind: 'info' });
    return;
  }
  const items = {};
  let refus = null;
  for (const t of L) {
    const r = executer('coffre.toutDeposer', { coffre: t });
    if (r && r.ok)
      for (const [k, n] of Object.entries({ ...r.items, ...(r.construction || {}) })) items[k] = (items[k] || 0) + n;
    else if (r && !refus) refus = r.error;
    if (!Object.keys(sacEtPoche(etatRangement(state))).length) break;
  }
  if (!Object.keys(items).length) {
    notify(refus || "Rien n'a pu être rangé.");
    return;
  }
  const reste = Object.keys(sacEtPoche(etatRangement(state))).length;
  notify(
    `🧰 Rangé au coffre : ${itemsText(items, 'gain')}${reste ? ' (les coffres proches sont pleins : le reste est resté dans ton sac)' : ''}`,
  );
  persistState();
  refresh();
}

// Le résultat d'une action : l'erreur dite, sinon ce qui reste sans place.
function apres(r, sansPlace) {
  const ok = applyResult(r);
  if (ok && ok.ok) {
    if (ok.construction !== undefined && ok.construction !== caseDuCoffre())
      notify(`🧱 ${ok.n} ${nomDe(ok.item).toLowerCase()} : au coffre de construction (il garde les blocs à poser).`);
    if (ok.reste > 0) notify(sansPlace);
    persistState();
  }
}

// Le coffre ouvert passe au niveau suivant.
function ameliorer() {
  const r = applyResult(executer('coffre.ameliorer', { coffre: caseDuCoffre() }));
  if (r && r.ok) {
    notify(`🧰 Ce coffre passe au niveau ${r.niveau} : ${r.cases} cases.`);
    persistState();
  }
}

registerActions({
  // (un appui sur une case : la choisir, toute la pile par défaut ; un second appui la laisse)
  'coffre-choisir': (target) => {
    const lieu = target.dataset.lieu === 'sac' ? 'sac' : 'coffre',
      item = target.dataset.item;
    if (choix.lieu === lieu && choix.item === item) choix.lieu = choix.item = null;
    else {
      const R = etatRangement(state, caseDuCoffre());
      const c = lieu === 'sac' ? sacEtPoche(R) : R.coffre ? R.coffre.contenu : {};
      Object.assign(choix, { lieu, item, qte: Math.max(1, Math.floor(c[item] || 1)) });
    }
    refresh();
  },
  'coffre-qte': (target) => {
    if (!choix.lieu) return;
    const R = etatRangement(state, caseDuCoffre());
    const c = choix.lieu === 'sac' ? sacEtPoche(R) : R.coffre ? R.coffre.contenu : {};
    const max = Math.max(1, Math.floor(c[choix.item] || 1));
    choix.qte =
      target.dataset.qte === 'tout' ? max : Math.max(1, Math.min(max, choix.qte + Number(target.dataset.delta || 0)));
    refresh();
  },
  'coffre-deposer': (target) =>
    apres(
      executer('coffre.deposer', {
        coffre: caseDuCoffre(),
        objet: target.dataset.item,
        quantite: Number(target.dataset.n) || 1,
      }),
      'Le coffre est plein : le reste est resté dans ton sac.',
    ),
  'coffre-reprendre': (target) =>
    apres(
      executer('coffre.reprendre', {
        coffre: caseDuCoffre(),
        objet: target.dataset.item,
        quantite: Number(target.dataset.n) || 1,
      }),
      'Ton sac est plein : le reste est resté au coffre.',
    ),
  // (« Améliorer » passe par la même action, vers 'ameliorer' : une action d'interface déjà classée)
  'coffre-envoyer': (target) =>
    target.dataset.vers === 'ameliorer'
      ? ameliorer()
      : apres(
          executer('coffre.envoyer', {
            coffre: caseDuCoffre(),
            objet: target.dataset.item,
            quantite: Number(target.dataset.n) || 1,
            vers: target.dataset.vers,
          }),
          'Plus de place : le reste est resté au coffre.',
        ),
  // (depuis la grille du sac, data-depuis="sac" : aux coffres à portée du personnage, le plus proche d'abord)
  'coffre-tout-deposer': (target) => {
    if (target && target.dataset && target.dataset.depuis === 'sac') return rangerLeSac();
    const r = applyResult(executer('coffre.toutDeposer', { coffre: caseDuCoffre() }));
    if (r && r.ok) {
      if (Object.keys(r.items).length)
        notify(
          `🧰 Au coffre : ${itemsText(r.items, 'gain')}${r.reste > 0 ? ' (le coffre est plein : le reste est resté dans ton sac)' : ''}`,
        );
      if (r.construction) notify(`🧱 Au coffre de construction : ${itemsText(r.construction, 'gain')}`);
      persistState();
    }
  },
});
