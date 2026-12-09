import { DATA } from '../engine/catalog.js';
import { coffresPres, isFridgeable } from '../engine/inventory.js';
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

/* ---------- un coffre (un appui sur lui, sur la carte ; le sac et les coffres, docs/jeu.md F21, F22) ----------
   Le sac (ce que le joueur porte) et le coffre touché, chacun avec ses cases prises sur ses cases (une case tient
   RANGEMENT.PILE d'un même objet) : déposer du sac au coffre (un, tout d'un objet, tout le sac), reprendre du coffre,
   envoyer un aliment du coffre au réfrigérateur ou à la boîte à nourriture, améliorer le coffre (son niveau suivant).
   Chaque coffre a son contenu et son niveau. Le moteur : js/engine/rangement.js. */

// La case du coffre de la fenêtre : celui qu'on a touché, sinon le plus proche du personnage (null : aucun posé).
function caseDuCoffre() {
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

// Le niveau suivant du coffre : ce qu'il coûte, le bouton (rien : il est au dernier).
function amelioration(t) {
  const r = recetteCoffreSuivante(state, t);
  if (!r) return '<span class="muted">Ce coffre est à son dernier niveau.</span>';
  const refus = refusCoffre(state, t);
  return `<span class="row"><button type="button" class="btn" data-action="coffre-envoyer" data-vers="ameliorer"${refus ? ' disabled' : ''}>Améliorer : niveau ${r.niveau}, ${r.cases} cases</button><span class="muted">${itemsText(r.entrees)}${refus ? ` · ${refus}` : ''}</span></span>`;
}

// La fenêtre : le coffre, puis le sac, puis ce qui attend au sol.
/**
 * F23 lot C : le coffre de la maison d'un villageois, à lui : ce qu'il y range, et ce qu'il garde (son panier, ses
 * provisions) ; on n'y touche pas.
 * @param {number} t
 * @param {string} id
 */
function coffreDeVillageois(t, id) {
  const v = trouverVillageois(state, id);
  const R = etatRangement(state, t);
  const prenom = v ? v.prenom : 'un villageois';
  const liste = (contenu) => {
    const L = tries(Object.fromEntries(Object.entries(contenu || {}).filter(([k, n]) => DATA.OBJETS[k] && n > 0)));
    return L.length ? `<ul class="boite-liste">${L.map((k) => ligne(k, contenu[k], '')).join('')}</ul>` : '';
  };
  const dedans = R.coffre ? liste(R.coffre.contenu) : '';
  const panier = v ? liste(v.panier) : '';
  const provisions = v ? liste(v.provisions) : '';
  return `
    <div class="cards">
      <div class="card">
        <span class="card-title"><span>🧰 Le coffre de ${prenom}</span></span>
        <span class="muted">Il l'a bâti lui-même, de planches achetées au coffre commun : il y range ses affaires. Ce coffre est à lui : on n'y touche pas.</span>
        ${dedans || '<p class="muted">Rien d\'autre que ses affaires de tous les jours.</p>'}
        ${panier ? `<p>🧺 Ce qu'il garde pour lui :</p>${panier}` : ''}
        ${provisions ? `<p>🍞 Ses provisions :</p>${provisions}` : ''}
      </div>
    </div>`;
}

export function renderCoffre() {
  const t = caseDuCoffre();
  const a = Number.isInteger(t) ? proprietaireCoffre(state, t) : null;
  if (a) return coffreDeVillageois(t, a);
  const R = etatRangement(state, t);
  if (!R.coffre)
    return '<div class="cards"><div class="card"><p class="muted">Aucun coffre n\'est posé. Un coffre se fabrique à l\'Atelier et se pose sur la carte ; touche-le pour l\'ouvrir.</p></div></div>';
  const coffre = tries(R.coffre.contenu),
    sac = tries(R.sac.contenu);
  const cases = (x) => `<span class="num">${x.prises} / ${x.cases}</span> cases`;
  const dansCoffre = coffre.length
    ? `<ul class="boite-liste">${coffre.map((k) => ligne(k, R.coffre.contenu[k], bouton('coffre-reprendre', k, 1, '−1') + bouton('coffre-reprendre', k, R.coffre.contenu[k], 'Tout') + envois(k, R.coffre.contenu[k]))).join('')}</ul>`
    : '<p class="muted">Ce coffre est vide. Ce que font les villageois arrive au coffre le plus proche de leur poste.</p>';
  const dansSac = sac.length
    ? `<ul class="boite-liste">${sac.map((k) => ligne(k, R.sac.contenu[k], bouton('coffre-deposer', k, 1, '+1') + bouton('coffre-deposer', k, R.sac.contenu[k], 'Tout'))).join('')}</ul>`
    : '<p class="muted">Ton sac est vide.</p>';
  return `
    <div class="cards">
      <div class="card">
        <span class="card-title"><span>🧰 Ce coffre · niveau ${R.coffre.niveau} · ${cases(R.coffre)}</span></span>
        <span class="muted">Une case tient ${R.pile} d'un même objet. Chaque coffre a son contenu ; les villageois déposent leur travail au plus proche de leur poste et y prennent ce qu'il leur faut. Un aliment s'envoie au réfrigérateur (🧊) ou à la boîte à nourriture (🧺).</span>
        ${amelioration(t)}
        ${dansCoffre}
      </div>
      <div class="card">
        <span class="card-title"><span>🎒 Ton sac · niveau ${R.sac.niveau} · ${cases(R.sac)}</span></span>
        ${sac.length ? '<button type="button" class="btn primary" data-action="coffre-tout-deposer">Tout déposer dans ce coffre</button>' : ''}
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

// Le coffre ouvert passe au niveau suivant.
function ameliorer() {
  const r = applyResult(executer('coffre.ameliorer', { coffre: caseDuCoffre() }));
  if (r && r.ok) {
    notify(`🧰 Ce coffre passe au niveau ${r.niveau} : ${r.cases} cases.`);
    persistState();
  }
}

registerActions({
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
  'coffre-tout-deposer': () => {
    const r = applyResult(executer('coffre.toutDeposer', { coffre: caseDuCoffre() }));
    if (r && r.ok) {
      notify(
        `🧰 Au coffre : ${itemsText(r.items, 'gain')}${r.reste > 0 ? ' (le coffre est plein : le reste est resté dans ton sac)' : ''}`,
      );
      persistState();
    }
  },
});
