/* ==========================================================================
   La partie sur l'île (docs/jeu.md) : l'île de la partie, vivante en mémoire et gardée dans sa
   sauvegarde (state.ile) ; le terrain de la ferme qui en découle (l'île devient la ferme : C17) ; une partie
   neuve installée sur l'île (C18 : rien de bâti, une tente à poser).
   Une partie de l'île de 300 × 300 (js/engine/ile.js, docs/jeu.md).

   Ce module ne dépend que de l'île et des données : js/engine/terrain.js le lit (farmTerrain) sans cycle.

   Les performances : l'île vivante se relit une fois par sauvegarde (depuisSauvegarde, ~10 ms) puis se garde ; le
   terrain de la ferme se refait seulement quand l'île a changé (ile.version), en quelques millisecondes.
   ========================================================================== */

import { DATA } from '../catalog.js';
import { BIOMES, ILE, SOL_BIOME } from './reglages.js';
import { depuisSauvegarde, versSauvegarde } from './sauvegarde.js';
import { auLarge, casesChangeesDepuis, estEau, indice, noterCaseChangee, retirerObjet, retirerSemis } from './vie.js';
import { poserPlageDuTour, semerAjoutsDeLaPlage } from './plage.js';
import { degagerLeRivage } from './rivage.js';
import { herbesParCase, toutesLesTouffes, touffesVisibles } from './herbes.js';

const P = () => DATA.ILE.PARTIE;

/**
 * La partie se joue-t-elle sur l'île de 300 × 300 (sa sauvegarde porte une île) ?
 * @param {object} state
 */
export function estPartieIle(state) {
  return !!(state && state.ile && state.ile.format === 'ile-300');
}

// L'île vivante de chaque sauvegarde d'île (state.ile) : relue une fois, puis gardée.
const vivantes = new WeakMap();

/**
 * L'île vivante de la partie (ses tableaux, ses listes : js/engine/ile/vie.js), ou null. Relue de state.ile la
 * première fois, puis gardée : les modifications se font sur elle, garderIle les écrit dans la partie.
 * @param {object} state
 * @returns {import('./vie.js').Ile | null}
 */
export function ileDeLaPartie(state) {
  if (!estPartieIle(state)) return null;
  let ile = vivantes.get(state.ile);
  if (!ile) {
    ile = depuisSauvegarde(state.ile);
    vivantes.set(state.ile, ile);
    // (une île d'avant le tour de plage : il est posé une fois, data/ile.json PLAGES)
    if (!ile.plageTour) {
      poserPlageDuTour(ile, state);
      ile.plageTour = true;
    }
    // (une île d'avant le cocotier : il est semé une fois sur le sable libre, avec ses noix tombées)
    if (!ile.cocotiers) {
      semerAjoutsDeLaPlage(ile, state);
      ile.cocotiers = true;
    }
    // (une île d'avant le rivage dégagé : ses arbres de la plage et ses plantes au bord de la mer s'en vont, une fois)
    if (!ile.rivage) {
      degagerLeRivage(ile);
      ile.rivage = true;
    }
  }
  return ile;
}

// La version de chaque île vivante déjà écrite dans sa partie.
const gardees = new WeakMap();

/**
 * Écrit l'île vivante dans la partie (state.ile : la sauvegarde entière). À faire avant d'écrire la partie.
 * @param {object} state
 */
/**
 * Le biome d'une case de l'île (« foret », « lande », « plage »…), ou null hors d'une partie de l'île.
 * @param {object} state
 * @param {number} tile
 */
export function biomeDeLaCase(state, tile) {
  const ile = ileDeLaPartie(state);
  if (!ile || !Number.isInteger(tile) || tile < 0 || tile >= ile.sol.length) return null;
  return BIOMES[SOL_BIOME[ile.sol[tile]]];
}

export function garderIle(state) {
  const ile = ileDeLaPartie(state);
  if (!ile) return;
  // (rien de changé depuis la dernière fois : la sauvegarde de la partie est à jour ; l'écrire coûte ≈ 3 ms, 4 fois
  // plus sur un téléphone)
  if (gardees.get(ile) === (ile.version ?? 0) && state.ile && state.ile.format === 'ile-300') return;
  gardees.set(ile, ile.version ?? 0);
  const s = versSauvegarde(ile);
  vivantes.delete(state.ile);
  state.ile = s;
  vivantes.set(s, ile);
}

// En ligne (js/ui/en-ligne.js) : la partie locale est refaite d'une copie (un geste d'un autre joueur) ; son île serait
// une île vivante neuve, et la scène, qui suit celle d'avant (js/ui/ile-sol.js), ne verrait plus rien changer. L'île
// vivante `vivante` (celle d'avant) devient celle de `state` : elle prend son contenu, chaque case qui diffère marquée
// comme un geste l'aurait marquée (la scène repeint ces cases, le terrain de la ferme refait leurs rangées). → le
// nombre de cases changées.
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Les cases où `neuve` diffère de `vivante` : case → son sol a changé.
function casesQuiDifferent(vivante, neuve) {
  const changees = new Map();
  for (let i = 0; i < vivante.n * vivante.n; i++) {
    if (neuve.sol[i] !== vivante.sol[i]) changees.set(i, true);
    else if (neuve.objet[i] !== vivante.objet[i] || neuve.etat[i] !== vivante.etat[i]) changees.set(i, false);
  }
  const noter = (i) => changees.has(i) || changees.set(i, false);
  for (const cle of ['croissance', 'semis', 'touffesSemees']) {
    const a = vivante[cle] || new Map(),
      b = neuve[cle] || new Map();
    for (const [i, v] of b) if (!a.has(i) || !egal(a.get(i), v)) noter(i);
    for (const i of a.keys()) if (!b.has(i)) noter(i);
  }
  return changees;
}
// (ce que l'île vivante garde d'elle-même : ses marques, son journal, sa version)
const MARQUES = ['modifiees', 'aSauver', 'journal', 'version', 'casesTouchees', 'solsTouches'];
export function adopterIle(state, vivante) {
  if (!vivante || !estPartieIle(state)) return 0;
  const neuve = ileDeLaPartie(state);
  if (neuve === vivante || neuve.n !== vivante.n) return 0;
  const changees = casesQuiDifferent(vivante, neuve);
  const garde = Object.fromEntries(MARQUES.map((k) => [k, vivante[k]]));
  Object.assign(vivante, neuve, garde);
  vivante.modifiees ||= new Set();
  vivante.aSauver ||= new Set();
  for (const [i, sol] of changees) noterCaseChangee(vivante, i, sol);
  // (ce qu'elle a de neuf est déjà dans state.ile : rien à réécrire)
  vivante.aSauver.clear();
  gardees.set(vivante, vivante.version ?? 0);
  vivantes.set(state.ile, vivante);
  return changees.size;
}

/* ---------- le terrain de la ferme : l'île entière (C17) ---------- */

// Le terrain de chaque île vivante, et la version de l'île qu'il décrit.
const terrains = new WeakMap();

// Une rangée des LIGNES du terrain : « # » une case de terre libre (on y laboure, on y bâtit), « o » une case prise
// par une plante ou une roche (libre une fois qu'on l'a retirée), « . » l'eau et la mer du large.
function rangee(ile, y) {
  let ligne = '';
  for (let x = 0; x < ile.n; x++) {
    const i = indice(x, y);
    if (estEau(ile, i) || auLarge(i)) ligne += '.';
    else if (ile.bloque[i]) ligne += 'o';
    else ligne += '#';
  }
  return ligne;
}

/**
 * Le terrain de la ferme d'une partie sur l'île, au format de DATA.TERRAIN (js/engine/terrain.js) : l'île entière,
 * de 300 × 300 cases, est la ferme (FERME : tout) ; ses LIGNES viennent de l'île (sa terre libre, ses cases prises,
 * son eau). Pas de rochers ni d'arbres de la carte de Tiled : ceux de l'île sont ses objets. Refait quand l'île change.
 * @param {object} state
 * @returns {object | null}
 */
export function terrainDeLIle(state) {
  const ile = ileDeLaPartie(state);
  if (!ile) return null;
  const garde = terrains.get(ile);
  if (garde && garde.version === (ile.version ?? 0)) return garde.terrain;
  const n = ile.n;
  // (un arbre coupé, une roche cassée : seules les rangées et les touffes des cases changées sont refaites ; le sol ou
  // les graines d'herbe changés, ou un journal trop court : tout)
  const semees = signatureSemees(ile),
    changees =
      garde && garde.sol === (ile.solVersion ?? 0) && garde.semees === semees
        ? casesChangeesDepuis(ile, garde.version)
        : null;
  if (changees) {
    const t = garde.terrain,
      LIGNES = t.LIGNES.slice(),
      toutes = touffesParCase(ile, state.carte.graine, semees),
      rangs = new Set(),
      cases = new Set();
    for (const i of changees) {
      rangs.add(Math.floor(i / n));
      cases.add(i);
      cases.add(i - n);
    }
    for (const y of rangs) if (y >= 0 && y < n) LIGNES[y] = rangee(ile, y);
    // (l'herbe : le même objet si aucune touffe n'apparaît ni ne disparaît ; ce qui la lit le garde, taches.js ciblesDe)
    let HERBES = t.HERBES;
    const copie = () => (HERBES === t.HERBES ? (HERBES = { ...t.HERBES }) : HERBES);
    for (const c of cases) {
      const avant = t.HERBES[c],
        vue = toutes[c] && !ile.bloque[c] && !ile.bloque[c + n];
      if (vue && !(avant && avant.length === toutes[c].length && avant.every((id, k) => id === toutes[c][k])))
        copie()[c] = toutes[c].slice();
      else if (!vue && avant) delete copie()[c];
    }
    const terrain = { ...t, LIGNES, HERBES };
    terrains.set(ile, { version: ile.version ?? 0, sol: ile.solVersion ?? 0, semees, terrain });
    return terrain;
  }
  const terrain = {
    LARGEUR: n,
    HAUTEUR: n,
    LIGNES: Array.from({ length: n }, (_, y) => rangee(ile, y)),
    ROCHERS: {},
    ARBRES: {},
    // (l'herbe haute, que la faux fauche : js/engine/ile/herbes.js ; une case où elle pousse se bâtit une fois fauchée)
    HERBES: herbesParCase(touffesVisibles(ile, toutesLesTouffes(ile, state.carte.graine)), n),
    // (les repères des anciennes zones de culture, que lisent le joueur automatique et les outils d'essai pour bâtir
    // « près des cultures » : à côté du point d'apparition)
    ZONES: {
      1: { X: ILE.APPARITION.x + 3, Y: ILE.APPARITION.y - 2, COLONNES: 5 },
      2: { X: ILE.APPARITION.x - 12, Y: ILE.APPARITION.y + 4, COLONNES: 8 },
    },
    FERME: { X: 0, Y: 0, LARGEUR: n, HAUTEUR: n },
    ILE: true,
  };
  terrains.set(ile, { version: ile.version ?? 0, sol: ile.solVersion ?? 0, semees, terrain });
  return terrain;
}

// Les graines d'herbe semées, en un texte (les touffes de chaque case en dépendent).
function signatureSemees(ile) {
  return [...(ile.touffesSemees || [])].map(([id, v]) => `${id}:${v}`).join(';');
}

// Toutes les touffes de chaque case, visibles ou non (herbesParCase), gardées par sol et graines semées.
const touffesMemo = new WeakMap();
function touffesParCase(ile, graine, semees) {
  const m = touffesMemo.get(ile);
  if (m && m.sol === (ile.solVersion ?? 0) && m.semees === semees && m.graine === graine) return m.H;
  const H = herbesParCase(toutesLesTouffes(ile, graine), ile.n);
  touffesMemo.set(ile, { sol: ile.solVersion ?? 0, semees, graine, H });
  return H;
}

/**
 * Ce qui pousse sans bloquer (une fleur, une herbe, une culture sauvage) s'en va de la case `t` quand le joueur y
 * bâtit ou y laboure (js/engine/blocs.js poserBloc, js/engine/crops.js hoe) ; rien sur une partie d'avant l'île.
 * @param {object} state
 * @param {number} t
 */
export function degagerIle(state, t) {
  const ile = ileDeLaPartie(state);
  if (!ile || !Number.isInteger(t) || t < 0 || t >= ile.n * ile.n) return;
  retirerSemis(ile, t); // (une graine plantée, une pousse)
  if (!ile.objet[t] || ile.bloque[t]) return;
  retirerObjet(ile, t);
}

/* ---------- une partie neuve sur l'île (C18) ---------- */

/**
 * Installe l'île de la graine `graine` dans une partie neuve (js/engine/depart.js createNewGame) : l'île (state.ile), la graine de la carte, le personnage au point d'apparition (state.monde.ici), rien de
 * bâti ni de labouré, et ce qu'on a en plus en arrivant (PARTIE.INVENTAIRE : la tente et le coffre). Le jeu en ligne est fermé
 * sur l'île (C19).
 * @param {object} state
 * @param {string} graine
 * @param {(state: object, item: string, n: number) => void} ajouter   ajoute à l'inventaire (inventory.js addItem)
 * @param {(graine: string) => import('./vie.js').Ile} creer   crée l'île (js/engine/ile.js creerIle)
 */
export function installerIle(state, graine, ajouter, creer) {
  const ile = creer(String(graine));
  state.ile = versSauvegarde(ile);
  vivantes.set(state.ile, ile);
  state.carte = { graine: String(graine), ile: true };
  const { x, y } = ILE.APPARITION;
  state.monde = { vues: [], ici: indice(x, y) };
  state.potager.parcelles = [];
  for (const k of ['blocs', 'sols', 'blocsDessus', 'hauteurs', 'rehausses', 'etage', 'solsEtage', 'solsHauts'])
    state[k] = {};
  for (const [item, n] of Object.entries(P().INVENTAIRE)) ajouter(state, item, n);
  state.coffreRecu = true; // (le coffre de la maison est dans PARTIE.INVENTAIRE : state.js reparerPartie)
  return state;
}

/**
 * Le jeu en ligne est-il ouvert à cette partie ? Pas sur l'île (C19).
 * @param {object} state
 */
/**
 * La carte de la scène pour l'île (le format de Tiled qu'elle attend) : vide, de la taille de l'île ; tout son sol
 * vient de ctx.monde (js/ui/ile-sol.js), ses constructions de la partie.
 * @param {object} state
 */
export function carteDeLIle(state) {
  if (!estPartieIle(state)) return null;
  const ile = ileDeLaPartie(state);
  const n = ILE.TAILLE,
    vide = () => new Array(n * n).fill(0);
  const couche = (id, name) => ({
    id,
    name,
    type: 'tilelayer',
    width: n,
    height: n,
    x: 0,
    y: 0,
    opacity: 1,
    visible: true,
    data: vide(),
  });
  const groupe = (id, name) => ({
    id,
    name,
    type: 'objectgroup',
    draworder: 'topdown',
    x: 0,
    y: 0,
    opacity: 1,
    visible: true,
    objects: [],
  });
  const noms = [
    'ground',
    'contour_herbe',
    'plantes_pierres',
    'layer_tree_4',
    'layer_tree_3',
    'layer_tree_2',
    'layer_tree_1',
    'layer_tree_0',
  ];
  return {
    type: 'map',
    orientation: 'orthogonal',
    renderorder: 'right-down',
    infinite: false,
    width: n,
    height: n,
    tilewidth: 16,
    tileheight: 16,
    nextlayerid: noms.length + 4,
    nextobjectid: 1,
    graine: state.carte.graine,
    layers: [
      ...noms.map((nm, k) => couche(k + 1, nm)),
      groupe(noms.length + 1, 'batiment'),
      {
        ...groupe(noms.length + 2, 'herbe_haute'),
        objects: touffesVisibles(ile, toutesLesTouffes(ile, state.carte.graine)).map(([x, y, v], k) => ({
          id: 9000 + k,
          name: '',
          type: String(v),
          x,
          y,
          width: 0,
          height: 0,
          rotation: 0,
          visible: true,
          point: true,
        })),
      },
      groupe(noms.length + 3, 'passages'),
    ],
    tilesets: [],
    regionsPleines: [],
    ile: true,
  };
}

// Le jeu en ligne : suspendu tant que ILE.PARTIE.EN_LIGNE est faux (C19 ; son code est gardé, débranché).
export const enLigneOuvert = () => !!(DATA.ILE.PARTIE && DATA.ILE.PARTIE.EN_LIGNE);
