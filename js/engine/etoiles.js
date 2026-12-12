/* ==========================================================================
   F24 : les étoiles (docs/jeu.md § 5.3). Une récolte qui se cuisine (un légume, un fruit, un ingrédient d'une
   culture : pas les graines) a une note de 1 à 4 étoiles, la 4e violette ; un plat prend celle de ses ingrédients
   notés. La note voyage avec l'objet dans ses lots (inventory.js : lot.etoiles, absente pour une étoile), ses tas
   au sol et ses tas à ramasser ; un même objet garde une seule pile, faite de lots de notes différentes. Elle fait
   le prix de vente (ETOILES.COEF, market.js encaisserVente).

   La parcelle garde ce qui fera la note (plot.note) : `houe` (le niveau de la houe qui l'a labourée : plot.houe),
   `agriculture` et `lune` (au semis : le niveau de qui sème, la lune pleine ou non), `arrosoir` (le plus bas des
   arrosages), `engrais` (une fois au moins). Les réglages : ETOILES (data/crops.json).
   ========================================================================== */
import { DATA } from './catalog.js';
import { moonPhase } from './lune.js';
import { niveauCompetence } from './competences.js';
import { niveauOutil, niveauxDe } from './ile/niveaux-outils.js';
import { randomInt } from './base.js';

const E = () =>
  DATA.ETOILES || { MAX: 4, COEF: [100, 130, 170, 200], POIDS: {}, LUNE: 'pleine', TROIS: [0, 0], DEUX: [0, 0] };
const entier = (v) => (Number.isFinite(Number(v)) ? Math.floor(Number(v)) : 0);

/**
 * La note d'un lot ou d'un tas (1 sans note).
 * @param {{ etoiles?: number } | null | undefined} x
 */
export function etoilesDe(x) {
  const n = x ? entier(x.etoiles) : 0;
  return n > 1 ? Math.min(E().MAX, n) : 1;
}

/**
 * Le prix d'une unité notée `etoiles` (le prix d'une étoile × ETOILES.COEF), au plus proche.
 * @param {number} prix
 * @param {number} etoiles
 */
export function prixNote(prix, etoiles) {
  const C = E().COEF;
  const k = C[Math.min(C.length, Math.max(1, entier(etoiles))) - 1] || 100;
  return Math.round((prix * k) / 100);
}

/**
 * Le prix exact d'une unité notée `etoiles`, sans arrondi (l'affichage : « 2,6 »).
 * @param {number} prix
 * @param {number} etoiles
 */
export function prixNoteExact(prix, etoiles) {
  const C = E().COEF;
  return (prix * (C[Math.min(C.length, Math.max(1, entier(etoiles))) - 1] || 100)) / 100;
}

/* ---------- ce qui se note ---------- */

let memo = null;

// Les objets notés : ce que rendent les cultures (pas les graines), puis, de proche en proche, les plats dont un
// ingrédient (ou une de ses options) est noté.
function notables() {
  if (memo && memo.data === DATA.CULTURES) return memo.set;
  const set = new Set();
  for (const [k, c] of Object.entries(DATA.CULTURES || {})) {
    if (!c || typeof c !== 'object') continue;
    const o = c.produit || k;
    const d = DATA.OBJETS[o];
    if (d && d.categorie !== 'graine') set.add(o);
  }
  const R = Object.entries(DATA.RECETTES || {}).filter(([, r]) => r && Array.isArray(r.ingredients));
  for (let encore = true; encore;) {
    encore = false;
    for (const [id, r] of R) {
      const item = typeof r.sortie === 'string' ? r.sortie : id;
      // (le mortier fait des colorants : ça ne se mange pas)
      if (!DATA.OBJETS[item] || set.has(item) || r.station === 'mortier') continue;
      if (r.ingredients.some((i) => (i.item ? set.has(i.item) : (i.ou || []).some((o) => set.has(o))))) {
        set.add(item);
        encore = true;
      }
    }
  }
  memo = { data: DATA.CULTURES, set };
  return set;
}

/**
 * L'objet a-t-il une note (une récolte qui se cuisine, un plat qui en est fait) ?
 * @param {string} item
 */
export function estNote(item) {
  return notables().has(item);
}

/**
 * Combien de chaque note dans des lots : [une étoile, deux, trois, quatre].
 * @param {Array<{ qty: number, etoiles?: number }>} lots
 */
export function parNote(lots) {
  const out = new Array(E().MAX).fill(0);
  for (const l of lots || []) if (l && l.qty > 0) out[etoilesDe(l) - 1] += l.qty;
  return out;
}

/**
 * La note d'un plat fait des morceaux `pris` ({ item, qty, etoiles } : ses ingrédients notés) : la moyenne par
 * quantité, arrondie ; la 4e étoile seulement si tous l'ont. 1 sans ingrédient noté.
 * @param {Array<{ qty: number, etoiles?: number }>} pris
 */
export function noteDuPlat(pris) {
  let q = 0,
    s = 0,
    tous = true;
  for (const p of pris || []) {
    if (!(p && p.qty > 0)) continue;
    const e = etoilesDe(p);
    q += p.qty;
    s += p.qty * e;
    if (e < E().MAX) tous = false;
  }
  if (!q) return 1;
  if (tous) return E().MAX;
  return Math.max(1, Math.min(E().MAX - 1, Math.round(s / q)));
}

/* ---------- la parcelle : ce qui fera la note ---------- */

const niveauMax = (outil) => (niveauxDe(outil) || [1]).length;

/**
 * La houe laboure la parcelle : elle garde son niveau.
 * @param {object} state
 * @param {object} plot
 */
export function noterLabour(state, plot) {
  if (plot) plot.houe = Math.max(1, niveauOutil(state, 'houe'));
}

/**
 * Le semis : le niveau de la houe du labour (une parcelle d'avant les étoiles : celui de la houe d'aujourd'hui), le
 * niveau d'agriculture de qui sème (state : le joueur, ou le villageois au travail), la lune du jour.
 * @param {object} state
 * @param {object} plot
 */
export function noterSemis(state, plot) {
  if (!plot) return;
  const houe = entier(plot.houe) || Math.max(1, niveauOutil(state, 'houe'));
  plot.note = {
    houe,
    agriculture: niveauCompetence(state, 'agriculture'),
    lune: moonPhase(state.day).id === E().LUNE,
    arrosoir: null,
    engrais: false,
  };
}

/**
 * Un arrosage : le niveau de l'arrosoir (le plus bas compte). `asperseur` : l'eau de l'asperseur, le dernier niveau.
 * @param {object} state
 * @param {object} plot
 * @param {boolean} asperseur
 */
export function noterArrosage(state, plot, asperseur = false) {
  if (!plot || !plot.note) return;
  const n = asperseur ? niveauMax('arrosoir') : Math.max(1, niveauOutil(state, 'arrosoir'));
  plot.note.arrosoir =
    plot.note.arrosoir === null || plot.note.arrosoir === undefined ? n : Math.min(plot.note.arrosoir, n);
}

/**
 * Un engrais sur la parcelle.
 * @param {object} plot
 */
export function noterEngrais(plot) {
  if (plot && plot.note) plot.note.engrais = true;
}

/**
 * Ce que vaut la culture de la parcelle : { parfait, score (0 à 1), parts: { houe, arrosoir, agriculture, engrais,
 * lune } (chacune de 0 à 1) }. Une culture semée avant les étoiles : tout au plus bas.
 * @param {object} plot
 */
export function valeurCulture(plot) {
  const n = (plot && plot.note) || {};
  const maxAgri = ((DATA.COMPETENCES && DATA.COMPETENCES.SEUILS) || new Array(10)).length || 10;
  const part = (v, max) => (max > 1 ? Math.max(0, Math.min(1, (entier(v) - 1) / (max - 1))) : 1);
  const parts = {
    houe: part(n.houe, niveauMax('houe')),
    arrosoir: part(n.arrosoir, niveauMax('arrosoir')),
    agriculture: part(n.agriculture, maxAgri),
    engrais: n.engrais ? 1 : 0,
    lune: n.lune ? 1 : 0,
  };
  const P = E().POIDS;
  let t = 0,
    s = 0;
  for (const [k, v] of Object.entries(parts)) {
    const w = Number(P[k]) || 0;
    t += w;
    s += w * v;
  }
  const parfait = Object.values(parts).every((v) => v >= 1);
  return { parfait, score: t ? s / t : 0, parts };
}

/**
 * Les chances (%) de 3 et de 2 étoiles à un score (0 à 1) : { trois, deux }.
 * @param {number} score
 */
export function chances(score) {
  const s = Math.max(0, Math.min(1, Number(score) || 0));
  const [t0, t1] = E().TROIS,
    [d0, d1] = E().DEUX;
  return { trois: t0 + (t1 - t0) * s, deux: d0 + (d1 - d0) * s };
}

/**
 * La note de la récolte de la parcelle : 4 si tout est au maximum ; sinon tirée (le hasard de la partie).
 * @param {object} state
 * @param {object} plot
 */
export function etoilesDeLaRecolte(state, plot) {
  const v = valeurCulture(plot);
  if (v.parfait) return E().MAX;
  const c = chances(v.score);
  const r = randomInt(state, 0, 9999) / 100;
  if (r < c.trois) return 3;
  if (r < c.trois + c.deux) return 2;
  return 1;
}
