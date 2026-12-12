/* ==========================================================================
   La banque de graines (docs/jeu.md § 9.6, F25) : un projet du village (ILE.PROJETS.banque_graines), son grainetier
   ouvre sa fenêtre. Elle ne vend rien : elle garde une semence de chaque espèce de l'île. Le joueur y dépose une
   semence (une unité, que la banque garde) ; les semences se rangent en collections, par famille de la plante qui en
   sort (arbres, fruitiers, buissons, fleurs, herbes, champignons, potager). Une collection complète : de l'XP pour le
   joueur, du bonheur pour chaque villageois, une ligne dans la chronique. Une espèce perdue (le joueur n'en a plus une
   seule semence) : la banque en rend `rendre`, au plus une fois toutes les `attente` journées par semence.
   La partie garde state.banque = { depots: { semence: jour }, rendus: { semence: jour }, completes: [collection] }.
   ========================================================================== */
import { DATA } from '../catalog.js';
import { fail } from '../devices.js';
import { addItem, countItem, takeItem } from '../inventory.js';
import { gainXp } from '../levels.js';
import { noterChronique } from '../chronique.js';
import { catalogue } from './catalogue.js';
import { semenceDe } from './graines.js';
import { projetBati } from './economie.js';
import { villageoisDe } from '../villageois.js';

const B = () => (DATA.ILE.PROJETS.banque_graines && DATA.ILE.PROJETS.banque_graines.banque) || {};

/** Les collections, dans leur ordre : { id, nom, icone, familles }. */
export const COLLECTIONS = [
  { id: 'arbres', nom: 'Les arbres', icone: '🌳', familles: ['arbre'] },
  { id: 'fruitiers', nom: 'Les fruitiers', icone: '🍎', familles: ['fruitier'] },
  { id: 'buissons', nom: 'Les buissons', icone: '🌿', familles: ['buisson'] },
  { id: 'fleurs', nom: 'Les fleurs', icone: '🌷', familles: ['fleur'] },
  { id: 'herbes', nom: 'Les herbes', icone: '🌾', familles: ['herbe'] },
  { id: 'champignons', nom: 'Les champignons', icone: '🍄', familles: ['champignon'] },
  { id: 'potager', nom: 'Le potager', icone: '🥕', familles: ['culture'] },
];

let memo = null;

/**
 * Les semences de chaque collection : { collection: [semence…] } (une semence dans une seule collection : celle de la
 * première plante du catalogue qui la donne).
 */
export function semencesParCollection() {
  if (memo && memo.data === DATA.OBJETS) return memo.par;
  const par = Object.fromEntries(COLLECTIONS.map((c) => [c.id, []]));
  const vues = new Set();
  for (const f of catalogue().fiches) {
    const c = COLLECTIONS.find((x) => x.familles.includes(f.famille));
    const s = c ? semenceDe(f) : null;
    if (!s || vues.has(s) || !DATA.OBJETS[s]) continue;
    vues.add(s);
    par[c.id].push(s);
  }
  memo = { data: DATA.OBJETS, par };
  return par;
}

/**
 * La collection d'une semence, ou null (pas une semence de l'île).
 * @param {string} objet
 */
export function collectionDe(objet) {
  const par = semencesParCollection();
  return Object.keys(par).find((c) => par[c].includes(objet)) || null;
}

/**
 * Ce que la partie garde de la banque (créé s'il manque).
 * @param {object} state
 */
export function banqueDe(state) {
  const b = state.banque && typeof state.banque === 'object' ? state.banque : (state.banque = {});
  if (!b.depots || typeof b.depots !== 'object') b.depots = {};
  if (!b.rendus || typeof b.rendus !== 'object') b.rendus = {};
  if (!Array.isArray(b.completes)) b.completes = [];
  return b;
}

/**
 * La banque est-elle bâtie ?
 * @param {object} state
 */
export const banqueBatie = (state) => projetBati(state, 'banque_graines');

/**
 * La semence est-elle à la banque ?
 * @param {object} state
 * @param {string} objet
 */
export const aLaBanque = (state, objet) => !!(state.banque && state.banque.depots && state.banque.depots[objet]);

/**
 * Où en est chaque collection : [{ id, nom, icone, semences: [{ objet, depose, enMain, rendable }], deposees, total,
 * complete }].
 * @param {object} state
 */
export function collections(state) {
  const par = semencesParCollection();
  return COLLECTIONS.map((c) => {
    const semences = par[c.id].map((objet) => ({
      objet,
      depose: aLaBanque(state, objet),
      enMain: countItem(state, objet),
      rendable: !refusRendre(state, objet),
    }));
    const deposees = semences.filter((s) => s.depose).length;
    return {
      ...c,
      semences,
      deposees,
      total: semences.length,
      complete: semences.length > 0 && deposees === semences.length,
    };
  });
}

/**
 * Pourquoi la semence ne se dépose pas, ou null.
 * @param {object} state
 * @param {string} objet
 */
export function refusDeposer(state, objet) {
  if (!banqueBatie(state)) return "La banque de graines n'est pas encore bâtie.";
  const def = DATA.OBJETS[objet];
  if (!def || !collectionDe(objet)) return "Ce n'est pas une semence de l'île.";
  if (aLaBanque(state, objet)) return `${def.nom} : déjà à la banque.`;
  if (countItem(state, objet) < 1) return `Il te faut une semence : ${def.nom.toLowerCase()}.`;
  return null;
}

/**
 * Le joueur dépose une semence à la banque (elle la garde). Une collection complète : l'XP, le bonheur, la chronique.
 * → { ok, objet, collection, complete } ou le refus.
 * @param {object} state
 * @param {string} objet
 */
export function deposerALaBanque(state, objet) {
  const non = refusDeposer(state, objet);
  if (non) return fail(non);
  takeItem(state, objet, 1);
  const b = banqueDe(state);
  b.depots[objet] = state.day;
  const c = collectionDe(objet);
  const col = collections(state).find((x) => x.id === c);
  const complete = !!(col && col.complete && !b.completes.includes(c));
  if (complete) {
    b.completes.push(c);
    gainXp(state, Number(B().xp) || 0);
    const plus = Number(B().bonheur) || 0;
    for (const v of villageoisDe(state))
      if (v && Number.isFinite(Number(v.bonheur)))
        v.bonheur = Math.min(DATA.BONHEUR.MAX, Math.round(Number(v.bonheur) + plus));
    noterChronique(state, 'collection', { id: c, nom: col.nom.replace(/^(Les|Le) /, '').toLowerCase() });
  }
  return { ok: true, objet, collection: c, complete };
}

/**
 * Pourquoi la banque ne rend pas de cette semence, ou null : elle doit l'avoir, le joueur n'en avoir plus une seule, et
 * l'attente passée depuis la dernière fois.
 * @param {object} state
 * @param {string} objet
 */
export function refusRendre(state, objet) {
  if (!banqueBatie(state)) return "La banque de graines n'est pas encore bâtie.";
  const def = DATA.OBJETS[objet];
  if (!def || !aLaBanque(state, objet)) return "La banque n'a pas cette semence.";
  if (countItem(state, objet) > 0)
    return `Tu as encore ${def.nom.toLowerCase()} : la banque ne rend qu'une espèce perdue.`;
  const der = state.banque.rendus && state.banque.rendus[objet];
  const attente = Number(B().attente) || 0;
  if (Number.isFinite(der) && state.day - der < attente) {
    const n = attente - (state.day - der);
    return `La banque en a rendu il y a peu : encore ${n} jour${n > 1 ? 's' : ''}.`;
  }
  return null;
}

/**
 * La banque rend des semences d'une espèce perdue. → { ok, objet, n } ou le refus.
 * @param {object} state
 * @param {string} objet
 */
export function rendreDeLaBanque(state, objet) {
  const non = refusRendre(state, objet);
  if (non) return fail(non);
  const n = Math.max(1, Math.floor(Number(B().rendre) || 1));
  addItem(state, objet, n);
  banqueDe(state).rendus[objet] = state.day;
  return { ok: true, objet, n };
}
