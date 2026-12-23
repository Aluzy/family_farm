import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { blocBloque, casesCouvertes, empriseMeuble, poseStatus, setSens } from './blocs.js';
import { farmTerrain } from './terrain.js';
import { bourseLibre, devisAuCommun, prendreAuCommun } from './bourse.js';
import { maisonDe, villageoisDe } from './villageois.js';
import { addItem, casesDuCoffre } from './inventory.js';
import { recetteCoffreSuivante } from './rangement.js';

/* ---------- le coffre de la maison d'un villageois (docs/jeu.md F23, lot C) ----------
   Chaque villageois qui a une maison y a son petit coffre, pour ses affaires. Il le bâtit lui-même : la nuit, s'il n'en
   a pas, il achète au coffre commun un coffre tout fait s'il y en a un, sinon les matières de la recette du coffre
   (ATELIER.RECETTES.coffre : des planches), de sa bourse (bourseLibre), au prix de l'île (les pièces vont à qui les a déposées : bourse.js prendreAuCommun), puis il le pose dans sa
   pièce, dans un coin qui ne gêne pas le passage. Ce coffre est à lui (state.coffres[case].a : son id) : il ne compte ni
   pour le joueur (fabriquer, cuisiner, ses dépôts) ni pour les dépôts des villageois au travail (inventory.js
   listeCoffres) ; le joueur ne le reprend pas. */

const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const entier = (n) => Math.max(0, Math.floor(Number(n)) || 0);
const sorteDe = (o) => (DATA.ATELIER && DATA.ATELIER.BLOCS && DATA.ATELIER.BLOCS[o]) || null;

/**
 * Les matières du coffre (la recette de l'Atelier) : { objet: n }.
 * @returns {Record<string, number>}
 */
export function matieresCoffreMaison() {
  const r = DATA.ATELIER && DATA.ATELIER.RECETTES && DATA.ATELIER.RECETTES.coffre;
  return r && objet(r.entrees) ? { ...r.entrees } : { planche: 6 };
}

/**
 * La case du coffre du villageois `id`, ou null.
 * @param {any} state
 * @param {string} id
 * @returns {number | null}
 */
export function caseCoffreMaison(state, id) {
  const C = objet(state && state.coffres) ? state.coffres : {};
  for (const [t, k] of Object.entries(C))
    if (objet(k) && k.a === id && state.blocs && state.blocs[t] === 'coffre') return Number(t);
  return null;
}

/**
 * Le villageois à qui est le coffre de la case `t` (son id), ou null : un coffre du joueur.
 * @param {any} state
 * @param {number} t
 * @returns {string | null}
 */
export function proprietaireCoffre(state, t) {
  const k = objet(state && state.coffres) ? state.coffres[t] : null;
  return objet(k) && typeof k.a === 'string' ? k.a : null;
}

/**
 * Une case de sa pièce où poser son coffre : libre, contre un mur (un coin d'abord), qui laisse toutes les cases libres
 * de la pièce reliées entre elles (le passage de la porte au lit reste ouvert). → la case, ou null.
 * @param {any} state
 * @param {{ piece: { cases: number[], portes: number[], paillasses: number[] } }} m
 * @returns {number | null}
 */
export function caseLibreDansMaison(state, m) {
  const W = farmTerrain(state).LARGEUR;
  const dans = new Set(m.piece.cases);
  const B = state.blocs || {};
  // (une case couverte par un meuble de plusieurs cases, le pied d'un lit, une table : jamais, même si elle n'a pas de
  // bloc à elle)
  const couvertes = casesCouvertes(state);
  const voisins = (t) => [t - 1, t + 1, t - W, t + W];
  const libre = (t) => dans.has(t) && !blocBloque(state, t) && !m.piece.paillasses.includes(t) && !couvertes.has(t);
  const libres = m.piece.cases.filter(libre);
  // (devant une porte : jamais)
  const devantPorte = (t) => voisins(t).some((x) => m.piece.portes.includes(x));
  const murs = (t) => voisins(t).filter((x) => !dans.has(x)).length;
  const candidats = libres
    .filter((t) => B[t] === undefined && !devantPorte(t) && murs(t) > 0)
    .sort((a, b) => murs(b) - murs(a) || a - b);
  for (const c of candidats) {
    const reste = libres.filter((t) => t !== c);
    if (!reste.length) continue;
    const vu = new Set([reste[0]]);
    const file = [reste[0]];
    while (file.length) {
      const t = file.shift();
      for (const x of voisins(t))
        if (x !== c && libre(x) && !vu.has(x)) {
          vu.add(x);
          file.push(x);
        }
    }
    if (vu.size === reste.length) return c;
  }
  return null;
}

/**
 * Le villageois `v` bâtit son coffre : il achète ses matières au coffre commun, de sa bourse, et le pose dans sa maison.
 * → { ok, case, prix } ou le refus.
 * @param {any} state
 * @param {any} v
 */
export function batirCoffreMaison(state, v) {
  if (!v || v.enfant) return fail('Pas de coffre pour lui.');
  if (caseCoffreMaison(state, v.id) !== null) return fail('Il a déjà son coffre.');
  const m = maisonDe(state, v);
  if (!m) return fail("Il n'a pas de maison.");
  const t = caseLibreDansMaison(state, m);
  if (t === null) return fail('Plus de place dans sa maison.');
  // (un coffre tout fait au coffre commun : il l'achète, plutôt que ses planches)
  const tout = devisAuCommun(state, v.id, 'coffre', 1);
  const M = tout !== null && tout <= bourseLibre(state, v) ? { coffre: 1 } : matieresCoffreMaison();
  let prix = 0;
  for (const [o, n] of Object.entries(M)) {
    const p = devisAuCommun(state, v.id, o, n);
    if (p === null) return fail('Pas assez de matières au coffre commun.');
    prix += p;
  }
  if (prix > bourseLibre(state, v)) return fail('Pas assez dans sa bourse.');
  for (const [o, n] of Object.entries(M)) {
    const x = prendreAuCommun(state, v.id, o, n, 'coffre');
    if (x) v.bourse = entier(v.bourse) - x.prix;
  }
  if (!state.blocs) state.blocs = {};
  if (!objet(state.coffres)) state.coffres = {};
  state.blocs[t] = 'coffre';
  state.coffres[t] = { items: {}, niveau: 1, a: v.id };
  if (!Array.isArray(v.avis)) v.avis = [];
  v.avis.push('coffre_maison');
  return { ok: true, case: t, prix };
}

/**
 * La nuit : chaque villageois qui a une maison et pas encore de coffre essaie de bâtir le sien. → les ids de ceux qui
 * l'ont bâti.
 * @param {any} state
 * @returns {string[]}
 */
export function coffresDesMaisons(state) {
  const out = [];
  replacerCoffresMalPoses(state);
  for (const v of villageoisDe(state)) {
    if (v.enfant || v.maison === null || v.maison === undefined || caseCoffreMaison(state, v.id) !== null) continue;
    if (batirCoffreMaison(state, v).ok) out.push(v.id);
  }
  return out;
}

/**
 * Les coffres des villageois posés sur une case couverte par un meuble (avant décembre 2026 : le pied d'un lit de deux
 * cases n'était pas vu) vont à une case libre de leur maison, avec leur contenu ; sans place, ils restent. → le nombre
 * de coffres déplacés.
 * @param {any} state
 * @returns {number}
 */
export function replacerCoffresMalPoses(state) {
  if (!objet(state.coffres) || !state.blocs) return 0;
  let n = 0;
  for (const v of villageoisDe(state)) {
    const c = caseCoffreMaison(state, v.id);
    if (c === null || !casesCouvertes(state).has(c)) continue;
    const m = maisonDe(state, v);
    if (!m) continue;
    const k = state.coffres[c];
    delete state.blocs[c];
    delete state.coffres[c];
    const t = caseLibreDansMaison(state, m);
    const ou = t === null ? c : t;
    state.blocs[ou] = 'coffre';
    state.coffres[ou] = k;
    if (t !== null) n += 1;
  }
  return n;
}

/* ---------- les meubles qu'il achète : posés dans sa maison ----------
   Un meuble dont il avait besoin (VILLAGE.BOURSE.BESOINS.meuble), acheté au coffre commun ou au comptoir de la
   scierie, va à ses affaires (v.affaires) ; la nuit, il le pose dans sa maison (state.meublesVillageois : { case: son
   id }, v.poses : { objet: combien posés }) : sur des cases libres de sa pièce, jamais devant une porte ni sur sa
   paillasse, et un meuble qui bloque laisse toutes les autres cases libres reliées (le passage reste ouvert). Ce meuble
   est à lui : le joueur ne le reprend pas (blocs.js). Sans place, il attend : la nuit suivante, il réessaie. */

/**
 * Les meubles de ses affaires qu'il n'a pas encore posés : [objet] (un par meuble).
 * @param {any} v
 * @returns {string[]}
 */
export function meublesAPoser(v) {
  const A = objet(v && v.affaires) ? v.affaires : {},
    P = objet(v && v.poses) ? v.poses : {};
  const out = [];
  for (const [o, n] of Object.entries(A)) {
    const s = sorteDe(o);
    // (un lit : il remplace sa paillasse, litsDesMaisons)
    if (!s || !s.meuble || s.lit) continue;
    for (let k = entier(P[o]); k < entier(n); k++) out.push(o);
  }
  return out;
}

/**
 * Le villageois à qui est le meuble posé en `t` (son id, s'il est encore là), ou null.
 * @param {any} state
 * @param {number} t
 * @returns {string | null}
 */
export function proprietaireMeuble(state, t) {
  const M = objet(state && state.meublesVillageois) ? state.meublesVillageois : {};
  const id = M[t];
  return typeof id === 'string' && villageoisDe(state).some((v) => v.id === id) ? id : null;
}

// Les cases `libres` hors de l'emprise `E` restent-elles reliées entre elles (au moins une) ?
function resteRelie(libres, E, voisins, libre) {
  const reste = libres.filter((x) => !E.includes(x));
  if (!reste.length) return false;
  const vu = new Set([reste[0]]);
  const file = [reste[0]];
  while (file.length) {
    const x = file.shift();
    for (const y of voisins(x))
      if (!E.includes(y) && libre(y) && !vu.has(y)) {
        vu.add(y);
        file.push(y);
      }
  }
  return vu.size === reste.length;
}

/**
 * Une place pour le meuble `o` dans la maison `m` : { case, sens }, ou null. Avec `prefere` (une case) : d'abord une
 * place qui la couvre.
 * @param {any} state
 * @param {string} o
 * @param {{ piece: { cases: number[], portes: number[], paillasses: number[] } }} m
 * @param {number} [prefere]
 * @returns {{ case: number, sens: number } | null}
 */
export function placeDuMeuble(state, o, m, prefere) {
  const s = sorteDe(o);
  if (!s) return null;
  const W = farmTerrain(state).LARGEUR;
  const dans = new Set(m.piece.cases);
  const couvertes = casesCouvertes(state);
  const voisins = (t) => [t - 1, t + 1, t - W, t + W];
  const libre = (t) =>
    dans.has(t) &&
    !blocBloque(state, t) &&
    !m.piece.paillasses.includes(t) &&
    !couvertes.has(t) &&
    !(state.blocs && state.blocs[t]);
  const devantPorte = (t) => voisins(t).some((x) => m.piece.portes.includes(x));
  const murs = (t) => voisins(t).filter((x) => !dans.has(x)).length;
  const libres = m.piece.cases.filter(libre);
  const ordre = [...libres].sort((a, b) => murs(b) - murs(a) || a - b);
  for (const couvre of Number.isInteger(prefere) ? [true, false] : [false])
    for (const sens of s.tourne ? [0, 1] : [0]) {
      for (const t of ordre) {
        const E = empriseMeuble(state, o, t, sens);
        if (!E || (couvre && !E.includes(prefere)) || !E.every((x) => libre(x) && !devantPorte(x))) continue;
        if (!poseStatus(state, o, t, sens, { sansStock: true }).ok) continue;
        // (un meuble qui bloque : les autres cases libres restent reliées entre elles)
        if (s.bloque && !resteRelie(libres, E, voisins, libre)) continue;
        return { case: t, sens };
      }
    }
  return null;
}

/**
 * La nuit : chacun pose dans sa maison les meubles achetés qu'il n'a pas encore posés. → [{ id, objet, case }].
 * @param {any} state
 */
const ESSAI = 7;
export function meublesDesMaisons(state) {
  const out = [];
  for (const v of villageoisDe(state)) {
    if (v.enfant) continue;
    const L = meublesAPoser(v);
    if (!L.length) continue;
    // (sans place la dernière fois : il réessaie tous les ESSAI jours, pas chaque nuit ; un meuble neuf, tout de suite)
    const jour = Number(state.day) || 0;
    if (objet(v.sansPlace) && v.sansPlace.n === L.length && jour - v.sansPlace.jour < ESSAI) continue;
    const m = maisonDe(state, v);
    if (!m) continue;
    let manque = 0;
    for (const o of L) {
      const p = placeDuMeuble(state, o, m);
      if (!p) {
        manque++;
        continue;
      }
      if (!state.blocs) state.blocs = {};
      state.blocs[p.case] = o;
      if (sorteDe(o).tourne) setSens(state, p.case, p.sens);
      if (!objet(state.meublesVillageois)) state.meublesVillageois = {};
      state.meublesVillageois[p.case] = v.id;
      if (!objet(v.poses)) v.poses = {};
      v.poses[o] = entier(v.poses[o]) + 1;
      out.push({ id: v.id, objet: o, case: p.case });
    }
    if (manque) v.sansPlace = { jour, n: manque };
    else delete v.sansPlace;
  }
  return out;
}

/* ---------- son lit : la paillasse changée pour un lit ----------
   Qui dort sur une paillasse (v.surPaillasse, revu chaque nuit) a besoin d'un lit (VILLAGE.BOURSE.BESOINS.lit) : il en
   achète un dès qu'il y en a un à vendre, au coffre commun ou au comptoir de la menuiserie (bourse.js besoinDe). La nuit,
   il l'installe : la paillasse est enlevée (elle revient au joueur, qui l'avait posée), le lit est posé à sa place (une
   place qui couvre sa case d'abord, sinon ailleurs dans sa pièce, comme ses meubles), et c'est là qu'il dort désormais.
   Sans place pour le lit, la paillasse reste et le lit attend dans son coffre : il réessaie tous les ESSAI jours. */

/**
 * Le lit de ses affaires qu'il n'a pas encore installé, ou null.
 * @param {any} v
 * @returns {string | null}
 */
export function litAInstaller(v) {
  const A = objet(v && v.affaires) ? v.affaires : {},
    P = objet(v && v.poses) ? v.poses : {};
  for (const [o, n] of Object.entries(A)) {
    const s = sorteDe(o);
    if (s && s.lit && entier(n) > entier(P[o])) return o;
  }
  return null;
}

/**
 * Il remplace sa paillasse par le lit `o` : { case, sens }, ou null (pas de place ; rien n'a changé).
 * @param {any} state
 * @param {any} v
 * @param {string} o
 */
export function changerDeLit(state, v, o) {
  const t0 = v.lit;
  const m = maisonDe(state, v);
  if (!m || !Number.isInteger(t0) || !state.blocs || state.blocs[t0] !== 'paillasse') return null;
  delete state.blocs[t0];
  const p = placeDuMeuble(
    state,
    o,
    { piece: { ...m.piece, paillasses: m.piece.paillasses.filter((t) => t !== t0) } },
    t0,
  );
  if (!p) {
    state.blocs[t0] = 'paillasse';
    return null;
  }
  state.blocs[p.case] = o;
  if (sorteDe(o).tourne) setSens(state, p.case, p.sens);
  if (!objet(state.meublesVillageois)) state.meublesVillageois = {};
  state.meublesVillageois[p.case] = v.id;
  if (!objet(v.poses)) v.poses = {};
  v.poses[o] = entier(v.poses[o]) + 1;
  v.lit = p.case;
  addItem(state, 'paillasse', 1);
  if (!Array.isArray(v.avis)) v.avis = [];
  v.avis.push('lit_neuf');
  return p;
}

/**
 * La nuit : qui a acheté un lit l'installe à la place de sa paillasse ; puis chacun note s'il dort sur une paillasse
 * (v.surPaillasse : il a besoin d'un lit). → [{ id, objet, case }].
 * @param {any} state
 */
export function litsDesMaisons(state) {
  const out = [];
  const jour = Number(state.day) || 0;
  for (const v of villageoisDe(state)) {
    const surPaillasse = () => Number.isInteger(v.lit) && !!state.blocs && state.blocs[v.lit] === 'paillasse';
    const o = !v.enfant && surPaillasse() ? litAInstaller(v) : null;
    if (o && !(Number.isInteger(v.sansPlaceLit) && jour - v.sansPlaceLit < ESSAI)) {
      const p = changerDeLit(state, v, o);
      if (p) {
        out.push({ id: v.id, objet: o, case: p.case });
        delete v.sansPlaceLit;
      } else v.sansPlaceLit = jour;
    }
    if (!v.enfant && surPaillasse()) v.surPaillasse = true;
    else delete v.surPaillasse;
  }
  return out;
}

/* ---------- ce qu'il garde : rangé dans son coffre, qu'il agrandit plein ----------
   La nuit, chacun range dans son coffre ce qu'il garde (rangerChezLui) : ses provisions (v.provisions), ses vêtements
   et les meubles qu'il n'a pas pu poser (v.affaires, moins v.poses), et, à son compte, sa réserve (v.panier). Le coffre
   en est le reflet : ce qu'il garde reste à lui (ses repas, ses ventes le prennent toujours là où il est), le coffre le
   montre, par piles de RANGEMENT.PILE, autant que ses cases en tiennent. Plein (il garde plus qu'il n'en tient), il
   l'agrandit : il achète au coffre commun les matières du niveau suivant (ATELIER.RECETTES.coffre_<n>), de sa bourse
   (bourseLibre), au prix de l'île ; il n'en manque rien et il a de quoi payer, ou il attend. */

/**
 * Ce qu'il garde : { objet: n }.
 * @param {any} v
 * @returns {Record<string, number>}
 */
export function ceQuIlGarde(v) {
  const out = {};
  const ajoute = (o, n) => {
    if (entier(n) > 0 && DATA.OBJETS[o]) out[o] = (out[o] || 0) + entier(n);
  };
  for (const [o, n] of Object.entries(objet(v && v.provisions) ? v.provisions : {})) ajoute(o, n);
  const P = objet(v && v.poses) ? v.poses : {};
  for (const [o, n] of Object.entries(objet(v && v.affaires) ? v.affaires : {})) ajoute(o, entier(n) - entier(P[o]));
  if (v && v.compte) for (const [o, n] of Object.entries(objet(v.panier) ? v.panier : {})) ajoute(o, n);
  return out;
}

// Les cases qu'il faut pour garder `G` ({ objet: n }), par piles.
function casesPour(G) {
  const pile = Math.max(1, entier((DATA.RANGEMENT || {}).PILE) || 99);
  return Object.values(G).reduce((a, n) => a + Math.ceil(n / pile), 0);
}

/**
 * Il agrandit son coffre (la case `t`) : les matières du niveau suivant achetées au coffre commun. → { ok, niveau } ou
 * un refus.
 * @param {any} state
 * @param {any} v
 * @param {number} t
 */
export function agrandirCoffreMaison(state, v, t) {
  const k = objet(state.coffres) ? state.coffres[t] : null;
  if (!k || k.a !== v.id) return fail("Ce n'est pas son coffre.");
  const r = recetteCoffreSuivante(state, t);
  if (!r) return fail('Son coffre est à son dernier niveau.');
  let prix = 0;
  for (const [o, n] of Object.entries(r.entrees)) {
    const p = devisAuCommun(state, v.id, o, n);
    if (p === null) return fail('Pas assez de matières au coffre commun.');
    prix += p;
  }
  if (prix > bourseLibre(state, v)) return fail('Pas assez dans sa bourse.');
  for (const [o, n] of Object.entries(r.entrees)) {
    const x = prendreAuCommun(state, v.id, o, n, 'coffre');
    if (x) v.bourse = entier(v.bourse) - x.prix;
  }
  k.niveau = r.niveau;
  if (!Array.isArray(v.avis)) v.avis = [];
  v.avis.push('coffre_agrandi');
  return { ok: true, niveau: r.niveau, prix };
}

/**
 * La nuit : il range dans son coffre ce qu'il garde ; plein, il l'agrandit s'il le peut. → { cases, plein, agrandi }
 * ou null (pas de coffre).
 * @param {any} state
 * @param {any} v
 */
export function rangerChezLui(state, v) {
  const t = caseCoffreMaison(state, v.id);
  if (t === null) return null;
  const G = ceQuIlGarde(v);
  let agrandi = false;
  while (casesPour(G) > casesDuCoffre(state, t) && agrandirCoffreMaison(state, v, t).ok) agrandi = true;
  const pile = Math.max(1, entier((DATA.RANGEMENT || {}).PILE) || 99);
  const cases = casesDuCoffre(state, t);
  const items = {};
  let prises = 0;
  for (const [o, n] of Object.entries(G).sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const lots = [];
    for (let reste = n; reste > 0 && prises < cases; reste -= pile, prises++)
      lots.push({ qty: Math.min(pile, reste), origin: 'villageois' });
    if (lots.length) items[o] = lots;
  }
  state.coffres[t].items = items;
  return { cases: casesPour(G), plein: casesPour(G) > cases, agrandi };
}

/**
 * La nuit, pour chacun (après son coffre et ses meubles) : rangerChezLui. → [id de ceux qui l'ont agrandi].
 * @param {any} state
 */
export function rangerLesCoffresDesMaisons(state) {
  const out = [];
  for (const v of villageoisDe(state)) {
    const r = v.enfant ? null : rangerChezLui(state, v);
    if (r && r.agrandi) out.push(v.id);
  }
  return out;
}
