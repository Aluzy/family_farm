import { grainesDuPlat } from './ile/effets-plats.js';
import { DATA, roundPct } from './catalog.js';
import { EPS, randomInt } from './base.js';
import { fail, marcheFerme, marcheOuvert, NO_COINS, pay } from './devices.js';
import { countWithSilo, takeWithSilo } from './animals.js';
import { deposit } from './ramassage.js';
import { bumpCounter, noteCropHarvested, noteWatered } from './campaign.js';
import { gainActionXp, levelReached } from './levels.js';
import { isMoonPhase, moonHarvestPct, moonPhase } from './lune.js';
import { canAfford, spendEnergy, TIRED } from './stamina.js';
import { absoluteHours, dayHour } from './clock.js';
import { aArrosoir, chargesArrosoir, niveauArrosoir, prendreCharge } from './arrosoir.js';
import { casesDuTerrain, farmTerrain, tileCount } from './terrain.js';
import { serrePlaces } from './blocs.js';
import { recolteSauvage } from './sauvages.js';
import { degagerIle } from './ile/jeu.js';
import { hasTool } from './outils.js';
import { produitDuGeste, savoirDuGeste } from './competences.js';
import { estNote, etoilesDeLaRecolte, noterArrosage, noterLabour, noterSemis } from './etoiles.js';


/* ---------- Lot 2 : Zone de culture (identifiant interne : potager) ---------- */

export function makePlot(n, lieu = DATA.POTAGER.LIEU) {
  return { id: `${lieu}-${n}`, lieu, culture: null, stade: 0, arrose: false };
}

export function makePlots(count, lieu = DATA.POTAGER.LIEU) {
  const plots = [];
  for (let i = 1; i <= count; i++) plots.push(makePlot(i, lieu));
  return plots;
}

// Toutes les parcelles de la ferme : la Zone de culture d'abord, puis la Serre. (Le Champ de
// la version 1.4, state.potager.zone2, a rejoint la Zone de culture en version 1.15 : voir
// migrateFreeSoil ; la liste reste vide dans une partie à jour.)
export function allPlots(state) {
  return [...state.potager.parcelles, ...(state.serre ? state.serre.parcelles : [])];
}

// Les mêmes listes, sans les recopier (pour les parcourir).
function plotLists(state) {
  return [state.potager.parcelles, state.serre ? state.serre.parcelles : []];
}

/* ---------- version 1.9 (v2, lot 5) : la houe ; version 1.15 : sur toute la carte ---------- */

// Version 1.15 : plus de zones fixes. Toute tuile labourable de la carte (le terrain de la
// ferme, farmTerrain : herbe foncée, hors chemins, eau, bâtiments, pierres, arbres, arbustes
// et zones interdites) peut devenir de la terre. Une parcelle porte le numéro de sa tuile
// (`case` = rangée × LARGEUR + colonne). Les parcelles sont rangées par tuile.
function terrainChar(tile, T) {
  if (!Number.isInteger(tile) || tile < 0 || tile >= tileCount(T)) return '.';
  return T.LIGNES[Math.floor(tile / T.LARGEUR)][tile % T.LARGEUR];
}

// Les rochers que la pioche casse (le terrain de la ferme, ROCHERS : leurs tuiles). state.outils.rochers
// donne, pour chacun, le nombre de coups reçus (un nombre) ou, une fois cassé, { retour } :
// le jour où il reviendra. Une tuile « o » du terrain est sous un rocher : labourable
// seulement tant qu'il est cassé.
export function rockGone(state, id) {
  const r = state && state.outils && state.outils.rochers && state.outils.rochers[id];
  return !!r && (typeof r === 'object' || r >= DATA.PIOCHE.COUPS);
}

// L'arbre `id` de la carte est-il abattu (state.outils.arbres[id] = { retour }) ?
export function treeGone(state, id) {
  const a = state && state.outils && state.outils.arbres && state.outils.arbres[id];
  return !!a && typeof a === 'object';
}

// Pour chaque tuile « o » du terrain T : les rochers et les arbres qui la couvrent (fait une
// fois par terrain).
let couvertsDe = null, couvertsPour = null;
function coveredBy(T) {
  if (couvertsPour === T) return couvertsDe;
  couvertsDe = new Map();
  const add = (kind, list) => {
    for (const [id, tiles] of Object.entries(list || {})) {
      for (const t of tiles) { if (!couvertsDe.has(t)) couvertsDe.set(t, []); couvertsDe.get(t).push([kind, id]); }
    }
  };
  add('rocher', T.ROCHERS);
  add('arbre', T.ARBRES);
  couvertsPour = T;
  return couvertsDe;
}

// Les tuiles libérées : celles dont tous les rochers sont cassés et tous les arbres abattus.
export function freedRockTiles(state) {
  const out = new Set();
  const o = state && state.outils;
  if (!o || (!o.rochers && !o.arbres)) return out;
  const gone = ([kind, id]) => (kind === 'rocher' ? rockGone(state, id) : treeGone(state, id));
  const T = farmTerrain(state), couverts = coveredBy(T);
  for (const [kind, partis, tuiles] of [['rocher', o.rochers, T.ROCHERS], ['arbre', o.arbres, T.ARBRES]]) {
    for (const id of Object.keys(partis || {})) {
      if (!tuiles || !tuiles[id] || !gone([kind, id])) continue;
      for (const t of tuiles[id]) if (!out.has(t) && couverts.get(t).every(gone)) out.add(t);
    }
  }
  return out;
}

// La tuile est-elle labourable ? Sans `state`, une tuile sous un rocher ne l'est pas.
// `libres` : freedRockTiles(state), à passer quand on teste beaucoup de tuiles d'un coup.
export function isArable(tile, state, libres) {
  if (state && state.blocs && state.blocs[tile]) return false;     // un bloc posé
  if (state && state.sols && state.sols[tile]) return false;       // un plancher
  if (state && state.verger.arbres.some((t) => t.case === tile)) return false;   // un arbre planté
  if (state && state.massifs && state.massifs[tile]) return false;   // des fleurs semées (massifs.js)
  const ch = terrainChar(tile, farmTerrain(state));
  return ch === '#' || (ch === 'o' && (libres || freedRockTiles(state)).has(tile));
}

// Version 1.15 : la tuile peut-elle porter une bordure mi-herbe mi-terre (herbe foncée,
// labourable ou aux abords d'un bâtiment, ou libérée par un rocher cassé) ?
export function canBorder(tile, state, libres) {
  const ch = terrainChar(tile, farmTerrain(state));
  return ch === '#' || ch === '+' || (ch === 'o' && (libres || freedRockTiles(state)).has(tile));
}

// Les rangées du terrain pour la carte : une tuile sous un rocher cassé y est labourable
// (« # »), sous un rocher debout non (« . »).
export function terrainLines(state) {
  const T = farmTerrain(state), libres = freedRockTiles(state);
  return T.LIGNES.map((row, r) => (row.includes('o')
    ? [...row].map((ch, c) => (ch === 'o' ? (libres.has(r * T.LARGEUR + c) ? '#' : '.') : ch)).join('')
    : row));
}

// Dessin d'une tuile d'herbe à côté de la terre (comme sur la planche du jeu de tuiles) :
// ses quatre coins, chacun de terre si une des trois autres tuiles qui le partagent est
// labourée. Bits : 8 haut-gauche, 4 haut-droite, 2 bas-gauche, 1 bas-droite. 0 : herbe
// seule ; 15 (terre aux quatre coins : une tuile d'herbe prise entre deux terres, ou entourée) se dessine en
// îlot d'herbe (la case 0 de terre_bords.png). `dirt` : l'ensemble des tuiles labourées ; W : la largeur du terrain.
export function borderMask(dirt, tile, W = farmTerrain().LARGEUR) {
  const c = tile % W;
  const at = (dc, dr) => {
    const cc = c + dc;
    return cc >= 0 && cc < W && dirt.has(tile + dr * W + dc);
  };
  return ((at(-1, -1) || at(0, -1) || at(-1, 0)) ? 8 : 0)
    | ((at(0, -1) || at(1, -1) || at(1, 0)) ? 4 : 0)
    | ((at(-1, 0) || at(-1, 1) || at(0, 1)) ? 2 : 0)
    | ((at(1, 0) || at(0, 1) || at(1, 1)) ? 1 : 0);
}

// Tuiles d'herbe autour de `tile` (elle comprise) dont la bordure ne peut pas se dessiner :
// une bordure sur un chemin, de l'eau, une pierre, un arbre (canBorder). (Une herbe prise entre
// deux terres, ou entourée de terre — masque 15 —, se dessine : l'îlot d'herbe, la case 0 de
// terre_bords.png, scripts/carte/terre_ilot.py.) `libres` : freedRockTiles(state), calculé une
// fois par l'appelant.
function badBorders(state, dirt, tile, libres) {
  const T = farmTerrain(state), W = T.LARGEUR, H = T.HAUTEUR;
  const c = tile % W, r = Math.floor(tile / W);
  let n = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= W || rr >= H) { n += dirt.has(tile) ? 1 : 0; continue; }
      const t = rr * W + cc;
      if (dirt.has(t)) continue;
      const m = borderMask(dirt, t, W);
      if (m && !canBorder(t, state, libres)) n += 1;
    }
  }
  return n;
}

// Le dessin autour de `tile` reste-t-il possible si on la laboure (`labour`) ou la rebouche ?
// Une partie d'avant la règle peut avoir déjà des bordures impossibles : on n'en refuse
// que de nouvelles.
export function soilLayoutOk(state, tile, labour) {
  const dirt = dirtTiles(state);
  const libres = freedRockTiles(state);
  const before = badBorders(state, dirt, tile, libres);
  if (labour) dirt.add(tile); else dirt.delete(tile);
  return badBorders(state, dirt, tile, libres) <= before;
}

// Version 1.15 : tuiles d'herbe que la houe peut labourer maintenant, pour le dessin (hors
// plafond et énergie, qui se disent au moment du labour) : labourables, sans terre, et dont
// les bordures se dessineraient.
// `autour` : { centre, rayon } : seulement les cases à au plus `rayon` cases (en ligne, en colonne) de `centre` (l'île de
// 300 × 300 : la carte autour du personnage, plutôt que ses 90 000 cases à chaque labour ; docs/jeu.md).
export function hoeableTiles(state, autour = null) {
  const T = farmTerrain(state);
  let cases = casesDuTerrain(T, state);   // (la ferme et les régions vues)
  if (autour && Number.isInteger(autour.centre)) {
    const W = T.LARGEUR, c0 = autour.centre % W, r0 = Math.floor(autour.centre / W), R = autour.rayon;
    cases = [];
    for (let r = Math.max(0, r0 - R); r <= Math.min(T.HAUTEUR - 1, r0 + R); r++) for (let c = Math.max(0, c0 - R); c <= Math.min(W - 1, c0 + R); c++) cases.push(r * W + c);
  }
  const dirt = dirtTiles(state);
  const libres = freedRockTiles(state); // une fois pour toute la carte
  const serre = new Set(serrePlaces(state));   // (les cases de la Serre : à part, plus bas)
  const out = [];
  for (const t of cases) {
    if (dirt.has(t) || serre.has(t) || !isArable(t, state, libres)) continue;
    const before = badBorders(state, dirt, t, libres);
    dirt.add(t);
    if (badBorders(state, dirt, t, libres) <= before) out.push(t);
    dirt.delete(t);
  }
  // les cases de la Serre pas encore labourées, tant qu'elle a de la place : toutes (un bac en
  // planches sur sa case, sans bordure sur les voisines)
  if (serrePlots(state).length < serreCap(state)) {
    const labourees = new Set(serrePlots(state).map((p) => p.case));
    for (const t of serre) if (!labourees.has(t) && !(state.sols && state.sols[t])) out.push(t);
    out.sort((a, b) => a - b);
  }
  return out;
}

// Les tuiles de terre labourée de la ferme qui débordent en bordure sur l'herbe : celles de la
// Zone de culture (la Serre a ses bacs, sur leur case : pas de bordure).
function dirtTiles(state) {
  return new Set(state.potager.parcelles.map((p) => p.case));
}

const SOIL_LAYOUT_REFUS = 'La terre déborde en bordure sur les 8 tuiles autour : elles doivent pouvoir devenir mi-herbe mi-terre (pas de chemin, d\'eau, de pierre ni d\'arbre à côté).';

// Tuile d'une case des anciennes zones (1 : la Zone de culture, 2 : le Champ) : sauvegardes
// d'avant la version 1.15, parcelles de départ, tests. T : le terrain (par défaut la carte de
// Tiled, celle des parties d'avant).
export function zoneTile(zone, kase, T = farmTerrain()) {
  const Z = T.ZONES[zone === 2 ? 2 : 1];
  return (Z.Y + Math.floor(kase / Z.COLONNES)) * T.LARGEUR + Z.X + (kase % Z.COLONNES);
}

// Parcelle (terre) d'une tuile, ou null (herbe).
export function plotAtTile(state, tile) {
  return state.potager.parcelles.find((p) => p.case === tile) || null;
}

// La Serre : ses parcelles (labourées à la houe sur les cases de sa pièce, chacune sa case),
// combien elle en prend (toutes les cases libres de sa pièce, serrePlaces : plus de niveaux ni de plafond depuis
// la v76 ; 0 tant qu'elle n'est pas bâtie), et celle d'une tuile.
export function serrePlots(state) {
  return (state.serre && state.serre.construit && state.serre.parcelles) || [];
}

export function serreCap(state) {
  const g = state.serre;
  return g && g.construit ? serrePlaces(state).length : 0;
}

export function serrePlotAt(state, tile) {
  return serrePlots(state).find((p) => p.case === tile) || null;
}

// Parcelles de départ d'une partie neuve : les cases DEPART de l'ancienne Zone de culture (du
// terrain T).
export function startPlots(T = farmTerrain()) {
  return DATA.POTAGER.DEPART.map((c, i) => ({ ...makePlot(i + 1), case: zoneTile(1, c, T) }));
}

// Tuiles de terre de la ferme et plafond du niveau.
export function soilCount(state) {
  return state.potager ? state.potager.parcelles.length : 0;
}

export function soilCap(state) {
  const T = DATA.NIVEAUX.TUILES;
  return T[Math.min(T.length, Math.max(1, levelReached(state))) - 1];
}

// Tuiles de plus au niveau suivant (0 au dernier niveau ou si rien ne change).
export function soilCapNext(state) {
  const T = DATA.NIVEAUX.TUILES;
  const n = Math.max(1, levelReached(state));
  return n >= T.length ? 0 : Math.max(0, T[n] - T[n - 1]);
}

export function hasHoe(state) {
  return !!(state.potager && state.potager.houe);
}

// L'ancien achat de la houe au Marché (gardé pour les tests ; l'Atelier la fabrique).
export function buyHoe(state) {
  if (hasHoe(state)) return fail('Tu as déjà une houe.');
  if (!marcheOuvert(state)) return fail(`La houe se fabrique à l'Atelier. ${marcheFerme(state)}`);
  const cost = DATA.HOUE.PRIX;
  if (!pay(state, cost, 'Achat : Houe')) return fail(NO_COINS);
  state.potager.houe = true;
  return { ok: true, cost };
}

// Une culture plantée et pas encore mûre : la houe l'arrache (la parcelle redevient de la terre nue, la graine est
// perdue) ; mûre, on la récolte d'abord (la vigne : on la vendange). → { action: 'arracher', ok, raison } ou null.
function arracheStatus(state, p) {
  const def = p && p.culture && DATA.CULTURES[p.culture];
  if (!def) return null;
  if (isMature(p)) return { action: null, ok: false, raison: def.vivace ? `${def.nom} : vendange d'abord.` : `${def.nom} : récolte d'abord.` };
  if (!canAfford(state, 'labourer')) return { action: 'arracher', ok: false, raison: TIRED };
  return { action: 'arracher', ok: true, raison: '' };
}

// Ce que fait la houe sur une tuile : { action: 'labourer' | 'reboucher' | 'arracher' | null, ok, raison }.
export function hoeStatus(state, tile) {
  if (Number.isInteger(tile) && serrePlaces(state).includes(tile)) return serreHoeStatus(state, tile);
  const p = Number.isInteger(tile) ? plotAtTile(state, tile) : null;
  if (!p && !isArable(tile, state)) return { action: null, ok: false, raison: 'On ne laboure ici que l\'herbe : pas les chemins, l\'eau, les pierres, les arbres, ni les abords des bâtiments.' };
  if (!hasHoe(state)) return { action: null, ok: false, raison: `Il te faut une houe (à fabriquer à l'Atelier).` };
  if (p) {
    const ar = arracheStatus(state, p);
    if (ar) return ar;
    if (!soilLayoutOk(state, tile, false)) return { action: 'reboucher', ok: false, raison: SOIL_LAYOUT_REFUS, dessin: true };
    return { action: 'reboucher', ok: true, raison: '' };
  }
  if (!soilLayoutOk(state, tile, true)) return { action: 'labourer', ok: false, raison: SOIL_LAYOUT_REFUS, dessin: true };
  const cap = soilCap(state);
  if (soilCount(state) >= cap) {
    const plus = soilCapNext(state);
    return { action: 'labourer', ok: false, raison: `Plafond atteint : ${cap} tuiles au niveau ${levelReached(state)}.${plus ? ` Niveau suivant : +${plus} tuiles.` : ''}` };
  }
  if (!canAfford(state, 'labourer')) return { action: 'labourer', ok: false, raison: TIRED };
  return { action: 'labourer', ok: true, raison: '' };
}

// La houe dans la Serre (ses cases, serrePlaces) : au plus serreCap(state) parcelles, sans le
// plafond de niveau. Une case labourée de la Serre est un bac en planches, sur sa case seule
// (pas de bordure sur les voisines, soilLayoutOk) : toutes ses cases se labourent.
function serreHoeStatus(state, tile) {
  if (!hasHoe(state)) return { action: null, ok: false, raison: `Il te faut une houe (à fabriquer à l'Atelier).` };
  const p = serrePlotAt(state, tile);
  if (p) {
    const ar = arracheStatus(state, p);
    if (ar) return { ...ar, serre: true };
    return { action: 'reboucher', ok: true, raison: '', serre: true };
  }
  if (state.sols && state.sols[tile]) return { action: null, ok: false, raison: 'Un plancher : on ne laboure pas ici.' };
  const cap = serreCap(state);
  if (serrePlots(state).length >= cap) {
    return { action: 'labourer', ok: false, raison: `Toutes les cases de la Serre sont labourées (${cap}) : agrandis sa pièce pour en avoir plus.` };
  }
  if (!canAfford(state, 'labourer')) return { action: 'labourer', ok: false, raison: TIRED };
  return { action: 'labourer', ok: true, raison: '', serre: true };
}

// Numéro libre pour l'identifiant d'une nouvelle parcelle (« potager-n », « serre-n »).
function nextPlotNumber(list, lieu = DATA.POTAGER.LIEU) {
  let n = 0;
  const re = new RegExp(`^${lieu}-(\\d+)$`);
  for (const p of list) {
    const m = re.exec(p.id);
    if (m) n = Math.max(n, Number(m[1]));
  }
  return n + 1;
}

// Un clic avec la houe : laboure une tuile d'herbe (énergie, XP) ou rebouche une terre
// vide (gratuit). Renvoie { ok, action, plot }.
export function hoe(state, tile) {
  const st = hoeStatus(state, tile);
  if (!st.ok) return fail(st.raison);
  const lieu = st.serre ? DATA.SERRE.LIEU : DATA.POTAGER.LIEU;
  const list = st.serre ? state.serre.parcelles : state.potager.parcelles;
  // (une culture pas mûre : arrachée, la parcelle reste, en terre nue ; elle garde le niveau de son labour)
  if (st.action === 'arracher') {
    const plot = list.find((p) => p.case === tile);
    const culture = plot.culture;
    plot.culture = null;
    plot.stade = 0;
    plot.arrose = false;
    delete plot.engrais;
    delete plot.note;
    spendEnergy(state, 'labourer');
    return { ok: true, action: 'arracher', plot, culture };
  }
  if (st.action === 'reboucher') {
    const i = list.findIndex((p) => p.case === tile);
    const [plot] = list.splice(i, 1);
    return { ok: true, action: 'reboucher', plot };
  }
  const plot = { ...makePlot(nextPlotNumber(list, lieu), lieu), case: tile };
  noterLabour(state, plot);   // (F24 : le niveau de la houe fera la note des récoltes, etoiles.js)
  list.push(plot);
  list.sort((a, b) => a.case - b.case);
  spendEnergy(state, 'labourer');
  gainActionXp(state, 'labourer');
  bumpCounter(state, 'labours', 1); // FLU-42 : chapitre 1
  degagerIle(state, tile);   // (l'île : ce qui y poussait sans bloquer s'en va)
  return { ok: true, action: 'labourer', plot };
}

export function findPlot(state, id) {
  for (const list of plotLists(state)) {
    for (const p of list) if (p.id === id) return p;
  }
  return null;
}

export function seedItem(culture) {
  return DATA.CULTURES[culture].graines.item;
}

// Objet que rend la récolte : le nom de la culture, sauf `produit` (tournesol).
export function cropProduct(culture) {
  return DATA.CULTURES[culture].produit || culture;
}

// Un item apparaît dans l'onglet Graines du Marché (et donc dans la liste
// filtrée par seedForSale) s'il est de catégorie « graine », ou si c'est le
// blé. Le blé garde sa catégorie « ingrédient » (prix, plancher de marché,
// conservation et origine inchangés : voir DATA.OBJETS.ble et DATA.MARCHE) car
// il reste avant tout la ressource du Silo, de l'alimentation des poules et
// du Moulin ; ce test l'ajoute simplement à l'onglet Graines en plus, sans
// rien retirer à sa présence dans l'onglet Acheter. On ne généralise pas ce
// cas à toute culture en mode « plant » (ex. la patate) : seul le blé est
// concerné par cette règle.
// FLU-15 : une culture qui se plante d'elle-même (la patate, l'ail, le riz…) a sa place
// dans l'onglet Graines, à son prix habituel.
export function isGraineComptoir(item) {
  return DATA.OBJETS[item].categorie === 'graine' || item === DATA.SILO.ITEM
    || Object.values(DATA.CULTURES).some((c) => c.graines.item === item && c.graines.mode === 'plant');
}

// FLU-15 : ce qu'on plante pour une culture, en toutes lettres (« Graines », ou l'objet
// lui-même : « Patates »).
export function seedLabel(culture) {
  const g = DATA.CULTURES[culture].graines;
  if (DATA.OBJETS[g.item].categorie === 'graine') return 'Graines';
  const nom = DATA.OBJETS[g.item].nom;
  return /s$/.test(nom) ? nom : `${nom}s`;
}

// Graines disponibles pour semer une culture. Le blé sert de graine : celui de
// l'inventaire et celui du Silo comptent tous les deux.
export function seedStock(state, culture) {
  return countWithSilo(state, seedItem(culture));
}

// Retire une graine. Le blé se prend d'abord dans l'inventaire (le Silo reste
// pour les poules), puis dans le Silo.
function takeSeed(state, culture) {
  return takeWithSilo(state, seedItem(culture), 1);
}

export function plantableCrops(lieu) {
  return Object.keys(DATA.CULTURES).filter((c) => DATA.CULTURES[c].lieux.includes(lieu));
}

// Dernier stade d'une plante.
export function maxStage(plot) {
  return DATA.CULTURES[plot.culture].stades;
}

export function isMature(plot) {
  return !!plot.culture && plot.stade >= maxStage(plot);
}

// Rendement d'une récolte : le même au clic et en automatique (version 1.8 : plus
// de productivité), partout (version 1.6 : plus de saisons) ; plus fort à la pleine lune.
export function harvestYield(state, culture) {
  return roundPct(DATA.CULTURES[culture].rendement, moonHarvestPct(state));
}

// Parcelles mûres regroupées par culture : [{ culture, nombre }].
export function readyCrops(state) {
  const out = [];
  for (const p of allPlots(state)) {
    if (!isMature(p)) continue;
    let e = out.find((x) => x.culture === p.culture);
    if (!e) {
      e = { culture: p.culture, nombre: 0 };
      out.push(e);
    }
    e.nombre += 1;
  }
  return out;
}

// `auto` : semis d'une automatisation (moitié de l'XP, version 1.7).
export function plant(state, plotId, culture, auto = false) {
  const plot = findPlot(state, plotId);
  if (!plot) return fail('Parcelle introuvable.');
  return plantPlot(state, plot, culture, auto);
}

// plant() sur la parcelle elle-même (les actions groupées l'ont déjà en main).
export function plantPlot(state, plot, culture, auto = false) {
  const def = DATA.CULTURES[culture];
  if (!def) return fail('Culture inconnue.');
  if (plot.culture) return fail('Cette parcelle est déjà plantée.');
  if (!def.lieux.includes(plot.lieu)) return fail(`${def.nom} ne se plante pas ici.`);
  if (!auto && !canAfford(state, 'planter')) return fail(TIRED); // version 1.8
  if (takeSeed(state, culture) < 1) return fail(`Pas de graines : ${def.nom}.`);
  plot.culture = culture;
  plot.stade = 0;
  plot.arrose = false;
  noterSemis(state, plot);   // (F24 : la houe, l'agriculture, la lune du semis)
  if (!auto) spendEnergy(state, 'planter');
  gainActionXp(state, 'planter', 1, auto);
  if (culture === DATA.SILO.ITEM) bumpCounter(state, 'semisBle', 1); // version 1.12 : chapitre 2
  bumpCounter(state, 'semis', 1); // FLU-42 : chapitre 1
  return { ok: true };
}

// Une fois par cycle de pousse (TIME.POUSSE_HEURES heures d'horloge, voir growDue) et par
// parcelle. `auto` : arrosage d'une automatisation (moitié de l'XP, version 1.7 ; sans charge).
export function water(state, plotId, auto = false) {
  const plot = findPlot(state, plotId);
  if (!plot) return fail('Parcelle introuvable.');
  return waterPlot(state, plot, auto);
}

// Les parcelles qu'un geste d'arrosoir sur `plot` arroserait : celles des cases de la forme de son niveau
// (ARROSOIR.NIVEAUX[].forme, [dx, dy] autour de la case touchée, elle d'abord), du même lieu ; sans arrosoir, elle
// seule. Celles qui n'ont pas soif comptent quand même dans la forme (le geste les passe).
export function parcellesDuGeste(state, plot) {
  const d = niveauArrosoir(state);
  const forme = d ? d.forme : [[0, 0]];
  if (!Number.isInteger(plot.case) || forme.length < 2) return [plot];
  const w = farmTerrain(state).LARGEUR;
  const x = plot.case % w, y = Math.floor(plot.case / w);
  const liste = plotLists(state).find((l) => l.includes(plot)) || [plot];
  const out = [];
  for (const [dx, dy] of forme) {
    if (x + dx >= w) continue;
    const c = (y + dy) * w + x + dx;
    const p = liste.find((q) => q.case === c);
    if (p) out.push(p);
  }
  return out;
}

// Un geste d'arrosoir (docs/jeu.md § 16, F5, F8, F10) : la parcelle touchée et celles de la forme du niveau, une
// charge chacune ; l'énergie du geste (celle du niveau) une fois. Les parcelles qui n'ont pas soif sont passées. À la
// lune décroissante, un geste sur deux ne prend pas de charge (state.arrosoir.lune : le geste d'avant l'était).
// { ok, arrosees: [leurs identifiants], charges, gratuit } ou l'erreur de la parcelle touchée.
export function arroserGeste(state, plotId) {
  const plot = findPlot(state, plotId);
  if (!plot) return fail('Parcelle introuvable.');
  const premier = soif(plot);
  if (premier) return fail(premier);
  if (!canAfford(state, 'arroser')) return fail(TIRED);
  const lune = !!DATA.LUNE.GESTE_GRATUIT && isMoonPhase(state, 'decroissante');
  const gratuit = lune && !(state.arrosoir && state.arrosoir.lune);
  if (!gratuit && chargesArrosoir(state) < 1) return fail(videOuSans(state));
  const arrosees = [];
  for (const p of parcellesDuGeste(state, plot)) {
    if (soif(p)) continue;
    const r = waterPlot(state, p, false, false, gratuit ? 'gratuit' : true);
    if (!r.ok) break;
    arrosees.push(p.id);
  }
  spendEnergy(state, 'arroser');
  noteWateredPlots(state);
  if (lune && aArrosoir(state)) state.arrosoir = { charges: chargesArrosoir(state), lune: gratuit };
  return { ok: true, arrosees, charges: chargesArrosoir(state), gratuit };
}

// Pourquoi la parcelle n'a pas soif (le message), ou '' (elle a soif).
function soif(plot) {
  if (!plot.culture) return 'Rien n\'est planté ici.';
  if (plot.arrose) return 'Déjà arrosée : elle pousse.';
  if (isMature(plot)) return 'Déjà mûre, inutile d\'arroser.';
  return '';
}

// Pourquoi on ne peut pas arroser à la main : l'arrosoir vide, ou pas d'arrosoir.
function videOuSans(state) {
  return aArrosoir(state) ? 'L\'arrosoir est vide : remplis-le au puits (touche-le).' : 'Il te faut un arrosoir : fabrique-le à l\'Atelier.';
}

// water() sur la parcelle elle-même. `note` = false : le record de parcelles arrosées (noteWateredPlots) est laissé à
// l'appelant, qui le fait une fois après tout un lot. À la main, une charge d'arrosoir (F5 : une par parcelle) ;
// `auto` (l'asperseur, un villageois au puits : l'appelant l'a vérifié) : sans charge. `geste` : dans un
// geste d'arrosoir (arroserGeste paie l'énergie) ; 'gratuit' : sans charge non plus (F10, la lune décroissante).
export function waterPlot(state, plot, auto = false, note = true, geste = false) {
  const non = soif(plot);
  if (non) return fail(non);
  const charge = !auto && geste !== 'gratuit';
  if (charge && chargesArrosoir(state) < 1) return fail(videOuSans(state));
  if (!auto && !geste && !canAfford(state, 'arroser')) return fail(TIRED); // version 1.8
  if (charge) prendreCharge(state);
  // (F24 : le niveau de l'arrosoir ; l'eau d'une automatisation, l'asperseur, compte comme le dernier niveau)
  noterArrosage(state, plot, !savoirDuGeste(state, auto));
  plot.arrose = true;
  plot.arroseH = absoluteHours(state); // elle gagne son stade POUSSE_HEURES heures plus tard
  if (!auto && !geste) spendEnergy(state, 'arroser');
  gainActionXp(state, 'arroser', 1, auto);
  bumpCounter(state, 'arrosages', 1); // (le jalon de maîtrise « Arroser 500 plantes »)
  if (note) noteWateredPlots(state);
  return { ok: true };
}

// FLU-42 (chapitre 1) : record de parcelles arrosées en même temps.
export function noteWateredPlots(state) {
  let n = 0;
  for (const list of plotLists(state)) {
    for (const p of list) if (p.arrose) n += 1;
  }
  noteWatered(state, n);
}

// Récolte : la parcelle est libérée. `auto` = true pour une automatisation
// (gratuite) ; le clic du joueur coûte de l'énergie (version 1.8).
// `direct` (E-5, en ligne) : la récolte va droit à l'inventaire commun, sans attendre le personnage.
export function harvest(state, plotId, auto = false, direct = false, o = {}) {
  const plot = findPlot(state, plotId);
  if (!plot) return fail('Parcelle introuvable.');
  return harvestPlot(state, plot, auto, direct, o);
}

// harvest() sur la parcelle elle-même.
// o.faux : coupée à la faux (docs/jeu.md C16 : le tournesol donne alors sa fleur, CULTURES.faux, et pas ses graines).
export function harvestPlot(state, plot, auto = false, direct = false, o = {}) {
  if (!plot.culture) return fail('Rien à récolter ici.');
  if (!isMature(plot)) return fail('Pas encore mûre.');
  const fauchee = !!(o.faux && DATA.CULTURES[plot.culture].faux);
  if (fauchee && !hasTool(state, 'faux')) return fail('Il faut la faux (à fabriquer à l\'Atelier).');
  if (!auto && !canAfford(state, 'recolter')) return fail(TIRED); // version 1.8
  const culture = plot.culture;
  const def = DATA.CULTURES[culture];
  const items = {};
  const gain = (item, qty) => {
    if (qty > 0) items[item] = (items[item] || 0) + qty;
  };
  if (fauchee) for (const [item, [a, b]] of Object.entries(def.faux)) gain(item, randomInt(state, a, b));
  else gain(cropProduct(culture), harvestYield(state, culture));
  // (F20 lot c : l'agriculture, un de plus par niveau de PRODUIT, MAITRE.fin de plus au maître : competences.js)
  if (savoirDuGeste(state, auto)) produitDuGeste(state, 'agriculture', items, { fin: true });
  noteCropHarvested(state, culture); // version 1.12 : chapitres 1 et 2
  // (l'île à bâtir, fiche I7e : un plant sauvage récolté la première fois s'inscrit au catalogue d'import du port)
  const sauvage = recolteSauvage(state, culture);
  if (def.graines.mode === 'recolte' && !fauchee) {
    // (F14 : la tarte aux fruits du joueur, à la main, effets-plats.js)
    const bonus = auto ? 0 : grainesDuPlat(state);
    gain(def.graines.item, randomInt(state, def.graines.min + bonus, def.graines.max + bonus));
  }
  // (F24 : la note de ce qui se cuisine, une pour toute la récolte ; pas les graines)
  const notes = {};
  const quelles = Object.keys(items).filter((it) => estNote(it) && it !== def.graines.item);
  if (quelles.length) {
    const e = etoilesDeLaRecolte(state, plot);
    if (e > 1) for (const it of quelles) notes[it] = e;
  }
  // Version 1.18 : au clic, sur la carte (dehors comme dans la Serre), la récolte reste sur sa
  // case jusqu'à ce que le personnage la ramasse ; sinon (automatisation, sans carte) elle va à
  // l'inventaire (le blé d'abord au Silo).
  const aRamasser = deposit(state, 'parcelle', plot.case, items, !auto && !direct && (plot.lieu === 'potager' || plot.lieu === 'serre') && Number.isInteger(plot.case), notes);
  // (une culture vivace, la vigne : le pied reste, revenu à son feuillage ; il refait ses fruits)
  plot.culture = def.vivace ? culture : null;
  plot.stade = def.vivace ? def.vivace.stade : 0;
  plot.arrose = false;
  delete plot.engrais;
  // (la vigne garde son semis, pas son eau ni son engrais)
  if (def.vivace && plot.note) Object.assign(plot.note, { arrosoir: null, engrais: false });
  else delete plot.note;
  if (items.carotte) bumpCounter(state, 'carottes', items.carotte); // Lot 9
  if (!auto) spendEnergy(state, 'recolter');
  gainActionXp(state, 'recolter', 1, auto); // version 1.7
  return { ok: true, culture, items, aRamasser, ...(Object.keys(notes).length ? { notes } : {}), ...(sauvage ? { sauvage } : {}) };
}

// Deuxième étape nocturne : +1 stade si la parcelle a été arrosée (jusqu'au
// dernier stade), puis remise à zéro de l'arrosage.
// La pousse de la nuit (state.day : le jour qui s'achève) : un stade par plante arrosée. À la
// nouvelle lune, LUNE.POUSSE_NOUVELLE stade (0 : rien ne pousse) ; à la lune croissante, une
// plante qui pousse a LUNE.POUSSE_CHANCE % de chances de gagner un stade de plus.
//
// Version des cycles : la pousse n'a plus lieu à minuit (growAll ne sert plus qu'aux essais) ;
// chaque plante gagne son stade POUSSE_HEURES heures d'horloge après son arrosage (growDue).
export function growAll(state) {
  const now = absoluteHours(state);
  for (const p of allPlots(state)) {
    if (p.culture && p.arrose && p.stade < maxStage(p)) p.stade = stadeGagne(state, p, now);
    p.arrose = false;
    delete p.engrais;
  }
}

/* ---------- B-2 : la pousse, calculable depuis l'heure ---------- */
// Le stade d'une plante ne dépend que de ce qu'elle garde (son stade, son heure d'arrosage) et de l'heure :
// avancer de N heures d'un coup ou heure par heure donne la même partie (un monde partagé vide ne
// tourne pas : au retour, on calcule). La lune est celle du jour où le cycle s'achève, et le stade de plus
// de la lune croissante un tirage fixé par la ferme, la parcelle et l'heure (pas le hasard de la partie,
// dont l'ordre dépendrait des appels).

// Le jour (state.day) d'une heure absolue (clock.js, absoluteHours : minuit du jour 1 = 0).
const jourDe = (h) => Math.floor(h / 24) + 1;

// Un nombre dans [0, 1) fixé par la ferme, la parcelle et l'heure de fin de son cycle.
function tirageCycle(state, p, fin) {
  const graine = String((state && state.carte && state.carte.graine) || '');
  let h = 2166136261;
  for (const ch of `${graine}|${p.id}|${Math.round(fin * 1000)}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// Le stade d'une plante arrosée qui n'est pas mûre, une fois son cycle achevé à l'heure `fin`, selon la
// lune de ce jour-là. À la nouvelle lune, LUNE.POUSSE_NOUVELLE stade (0 : rien ne pousse) ; à la lune
// croissante, LUNE.POUSSE_CHANCE % de chances d'un stade de plus. Pure.
export function stadeGagne(state, p, fin) {
  const phase = moonPhase(jourDe(fin)).id;
  const stades = phase === 'nouvelle' ? DATA.LUNE.POUSSE_NOUVELLE : 1;
  if (stades <= 0) return p.stade;
  let stade = Math.min(maxStage(p), p.stade + stades);
  if (phase === 'croissante' && DATA.LUNE.POUSSE_CHANCE > 0 && stade < maxStage(p) && tirageCycle(state, p, fin) * 100 < DATA.LUNE.POUSSE_CHANCE) stade += 1;
  return stade;
}

// L'heure absolue où le cycle de la plante arrosée s'achève (null : pas arrosée). Une plante arrosée
// sans heure connue (ancienne sauvegarde) compte depuis 6 h du jour.
export function finDuCycle(state, p) {
  if (!p || !p.arrose) return null;
  const debut = Number.isFinite(p.arroseH) ? p.arroseH : dayHour(state, DATA.TEMPS.HEURE_REVEIL);
  return debut + heuresPousse(state);
}

// B-2 : la plante `p` à l'heure absolue `t`, sans rien changer : { stade, arrose, mure }. Arrosée, elle
// gagne son stade à la fin de son cycle (finDuCycle), puis attend d'être arrosée de nouveau. Pure.
export function stadeA(state, p, t) {
  const fin = finDuCycle(state, p);
  if (fin === null || t + EPS < fin) return { stade: p.stade, arrose: !!p.arrose, mure: !!p.culture && p.stade >= maxStage(p) };
  const stade = p.culture && p.stade < maxStage(p) ? stadeGagne(state, p, fin) : p.stade;
  return { stade, arrose: false, mure: !!p.culture && stade >= maxStage(p) };
}

// La pousse suit l'horloge (le récit, lot 10 : heuresPousse, plus vite avec la pierre de lune) : une plante arrosée gagne son stade TIME.POUSSE_HEURES heures
// d'horloge après son arrosage (p.arroseH, heure absolue), de jour comme de nuit, puis
// redemande de l'eau. La lune joue au moment où le stade est gagné (voir growAll). Une
// plante arrosée sans heure connue (ancienne sauvegarde) compte depuis 6 h du jour. Appelée
// à chaque pas d'horloge (tick, advanceNight, sleep, simulateOffline). Renvoie le nombre de
// plantes qui ont fini leur cycle.
export function growDue(state) {
  const now = absoluteHours(state);
  const debutJour = dayHour(state, DATA.TEMPS.HEURE_REVEIL);
  let n = 0;
  for (const p of allPlots(state)) {
    if (!p.arrose) continue;
    if (!Number.isFinite(p.arroseH)) p.arroseH = Math.min(debutJour, now);
    const e = stadeA(state, p, now);
    if (e.arrose) continue;
    p.stade = e.stade;
    p.arrose = false;
    delete p.arroseH;
    delete p.engrais;   // (l'engrais de ce cycle : un autre au prochain arrosage, compost.js)
    n += 1;
  }
  return n;
}

// Heures d'horloge avant que la plante arrosée gagne son stade (null : pas arrosée).
export function growHoursLeft(state, plot) {
  const fin = finDuCycle(state, plot);
  return fin === null ? null : Math.max(0, fin - absoluteHours(state));
}

// Les heures d'un cycle de pousse : TEMPS.POUSSE_HEURES. (D16 : la pierre de lune, qui faisait tout pousser plus vite,
// est retirée avec le récit à la bascule, I9h ; les effets de la lune restent une règle des cultures : LUNE, lune.js.)
export function heuresPousse() {
  return DATA.TEMPS.POUSSE_HEURES;
}

/* ---------- Lot 8 : Serre ---------- */

// state.serre = { construit, parcelles }. Mêmes règles que le Potager (arrosage, pousse, récolte).

// Pose la Serre (sans payer) ; ses parcelles se labourent à la houe, sur les cases de sa pièce.
export function openSerre(state) {
  const g = state.serre;
  g.construit = true;
  delete g.niveau;
  g.parcelles = [];
}

