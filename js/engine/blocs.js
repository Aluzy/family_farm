import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { addItem, coffreNonVide, coffrePose, coffreRepris, countItem, oublierCoffreQuiBouge, takeItem } from './inventory.js';
import { atelierConstruit, atelierStatus, buildAtelier, recetteDebloquee } from './atelier.js';
import { farmSeed, farmTerrain, tileCount } from './terrain.js';
import { mainCharacter } from './depart.js';
import { memberHappiness, setHappiness } from './bonheur.js';
import { openStation } from './kitchen.js';
import { allPlots, freedRockTiles } from './crops.js';
import { casesBuissonsCoupes, foretArbres, foretProche, foretSurCase, foulerAutour, grassCut, planterGraine } from './outils.js';
import { fillSilo, grainsAuSilo, siloTotal, takeGrain } from './animals.js';
import { arbreProche, arbreSurCase, planterArbre } from './orchard.js';
import { isUnlocked } from './campaign.js';
import { unlockLevel } from './levels.js';
import { installStarter, removeStarter, starterBlock } from './depart.js';
import { couchagesEtage, etageBlocs, etageEmprise, etageHorsEmprise, fenetresHautes, niveauxEtage, rangerEtage, sortePosee } from './etage.js';
import { ruchePosee, rucheReprise } from './ruches.js';
import { tonneletPose, tonneletRepris } from './tonnelets.js';
import { compostPose, compostRepris } from './compost.js';
import { bacReplante, bacRepris } from './bacs.js';
import { casesMassifs, massifSurCase, semerMassif } from './massifs.js';
import { botteleuseReprise } from './botteleuse.js';
import { distributeurReprise } from './distributeur.js';
import { chainesReprise } from './chaines.js';
import { noter } from './journal.js';
import { viderBoite } from './repas.js';
import { closeFridge, openFridge } from './fridge.js';
import { degagerIle, estPartieIle, ileDeLaPartie } from './ile/jeu.js';
import { refusPoseIle } from './ile/village.js';
import { choisirPortIle, portIle } from './ile/port-ile.js';
import { planterGraine as planterGraineIle, refusSemis } from './ile/vie.js';
import { graineDeLIle, planteSemee } from './ile/graines.js';
import { verifierProjet } from './ile/projets.js';
import { cleJson } from './cles.js';



/* ---------- la ferme générée : construire bloc par bloc ---------- */

// docs/jeu.md Sur la ferme générée, on pose des blocs sur les cases de
// la carte (DATA.ATELIER.BLOCS) : murs en pierre, portes, paillasses, et l'Atelier une fois
// construit. state.blocs = { [case]: sorte } (case = rangée × LARGEUR + colonne du terrain).
// Un bloc posé quitte l'inventaire ; repris, il y revient.
//
// Une pièce close : des cases voisines (par les côtés) sans bloc qui ferme, entourées de
// blocs qui ferment (murs, portes, Atelier), sans toucher le bord de la carte, d'au plus
// PIECE_MAX cases, avec au moins une porte. Une paillasse ne se pose que dans une pièce close ;
// la famille ne dort (et ne regagne l'énergie de la nuit) que sur une paillasse d'une pièce
// close : il en faut une par personne (couchages, nuitCouchee).

const sorteDe = (sorte) => DATA.ATELIER.BLOCS[sorte] || null;

export function blocsPoses(state) {
  return state.blocs && typeof state.blocs === 'object' ? state.blocs : {};
}

// La sorte du bloc posé sur `tile`, ou null.
export function blocAt(state, tile) {
  return blocsPoses(state)[tile] || null;
}

// Les sols posés (le plancher) : { [case]: sorte }, sous les blocs (state.sols).
export function solsPoses(state) {
  return state.sols && typeof state.sols === 'object' ? state.sols : {};
}

// La sorte du sol posé sur `tile`, ou null.
export function solAt(state, tile) {
  return solsPoses(state)[tile] || null;
}

// Ce qui est posé sur les blocs (un tableau sur un mur) : { [case]: sorte }.
export function blocsDessusPoses(state) {
  return state.blocsDessus && typeof state.blocsDessus === 'object' ? state.blocsDessus : {};
}

// Ce qui est posé sur le bloc de `tile` (un tableau sur un mur : state.blocsDessus), ou null.
export function blocDessus(state, tile) {
  return blocsDessusPoses(state)[tile] || null;
}

// Les objets qui se posent sur une table (ATELIER.BLOCS[].sur : « table » : un bol, une chope, une lanterne…) : sur une
// case d'un meuble qui a un dessus (ATELIER.BLOCS[].plateau : la hauteur de ce dessus, en px au-dessus du bas de la
// case ; plateauCases : les rangs de son emprise qui en prennent un, toutes si absent), un objet par case
// (state.blocsDessus, comme un tableau sur son mur). → { case du meuble, sorte, dy } ou null.
export function tableSous(state, tile) {
  const c = blocAt(state, tile) ? tile : casesCouvertes(state).get(tile);
  if (c === undefined) return null;
  const sorte = blocAt(state, c), s = sorteDe(sorte);
  if (!s || !s.plateau) return null;
  if (s.plateauCases) {
    const em = empriseMeuble(state, sorte, c, sensBloc(state, c)) || [c];
    if (!s.plateauCases.some((i) => em[i] === tile)) return null;
  }
  return { case: c, sorte, dy: s.plateau };
}

// Les cases du meuble de `c` (sa case) où un objet est posé sur lui.
export function objetsSurTable(state, c) {
  const sorte = blocAt(state, c);
  if (!sorte) return [];
  return (empriseMeuble(state, sorte, c, sensBloc(state, c)) || [c]).filter((t) => {
    const d = sorteDe(blocDessus(state, t));
    return !!(d && d.sur === 'table');
  });
}

// Les fenêtres percées dans un mur : { [case]: sorte du mur } (state.fenetres). Une fenêtre se
// perce dans un mur de n'importe quelle matière, qui reste autour d'elle (la carte la dessine
// dans ce mur) : reprise, elle laisse son mur. Une fenêtre posée seule (pas sur un mur) n'y est
// pas : elle est dans un mur en pierre.
export function fenetresPosees(state) {
  return state.fenetres && typeof state.fenetres === 'object' ? state.fenetres : {};
}

// Le bloc `sorte` est-il une fenêtre (la fenêtre à carreaux, l'œil-de-bœuf…) ?
export const estFenetre = (sorte) => !!(sorteDe(sorte) && sorteDe(sorte).fenetre);

// (un mur plein, où une fenêtre se perce ; pas la paroi vitrée, déjà de verre : la fenêtre la
// remplace)
const murPlein = (sorte) => !!(sorteDe(sorte) && sorteDe(sorte).mur && !sorteDe(sorte).fenetre) && sorte !== 'paroi_vitree';

function setFenetre(state, tile, mur) {
  if (!mur) { if (state.fenetres) delete state.fenetres[tile]; return; }
  if (!state.fenetres || typeof state.fenetres !== 'object') state.fenetres = {};
  state.fenetres[tile] = mur;
}

// Un bloc de cette sorte est-il déjà posé (par terre ou sur un autre) ?
function dejaPose(state, sorte) {
  return Object.values(blocsPoses(state)).includes(sorte) || Object.values(state.blocsDessus || {}).includes(sorte);
}

// Le bloc `tile` empêche-t-il de passer ?
export function blocBloque(state, tile) {
  const s = sorteDe(blocAt(state, tile));
  return !!(s && s.bloque);
}

// Le portail de la case `tile` : ouvert (on passe), il se ferme ; fermé (il bloque), il s'ouvre. Ses deux états sont
// deux sortes (« portail », « portail_ouvert », data/recipes.json) : la ferme les garde comme ses autres blocs. Ouvert
// ou fermé, il compte comme une barrière (« cloture ») : un enclos reste un enclos.
export function basculerPortail(state, tile) {
  const b = blocAt(state, tile);
  if (b !== 'portail' && b !== 'portail_ouvert') return fail('Il n\'y a pas de portail ici.');
  state.blocs[tile] = b === 'portail' ? 'portail_ouvert' : 'portail';
  return { ok: true, case: tile, ouvert: state.blocs[tile] === 'portail_ouvert' };
}

// Poser `sorte` sur `ancien` change le mur sans l'enlever ? (un mur en pierre, une fenêtre,
// une pierre d'angle : BLOCS[].mur ; l'ancien revient dans l'inventaire)
/* ---------- le sens des meubles (le mode Construire : ↻ Tourner) ----------
   Un meuble qui tourne (DATA.ATELIER.BLOCS[].tourne) a un sens : 0 de face (il regarde vers nous), 1 tourné
   vers la droite, 2 de dos, 3 tourné vers la gauche. state.sens = { [case d'ancrage]: 1 | 2 | 3 } (de face :
   rien). De profil (1, 3), un meuble qui tourne vraiment (tourne : true) a l'emprise tournée : sa largeur
   devient sa hauteur ; un meuble rond (« symetrique ») garde la sienne. */

// Le meuble `sorte` tourne-t-il ? → true, 'symetrique' ou false.
export function tourneBloc(sorte) {
  const s = sorteDe(sorte);
  return (s && s.tourne) || false;
}
/* ---------- A-3 : les variantes de couleur des meubles ----------
   Un meuble peut avoir des variantes (data/meubles.json, MEUBLES.<id>.variantes : la première est celle de
   son dessin ; les autres remplacent des rampes de couleurs, PALETTES). state.teintes = { [case d'ancrage]:
   id de la variante } (celle du dessin : rien). Elle se choisit à la pose et se repeint (peindreBloc). */

// Les variantes du bloc `sorte` : [{ id, nom, remplace? }], ou [] (une seule couleur).
// (un bloc qui n'est pas un meuble, les bacs à fleurs : sa peinture, DATA.PEINTURES[peinture], data/meubles.json)
export function variantesBloc(sorte) {
  const s = sorteDe(sorte), m = s && s.meuble && DATA.MEUBLES && DATA.MEUBLES[s.meuble];
  if (s && s.peinture && DATA.PEINTURES && Array.isArray(DATA.PEINTURES[s.peinture])) return DATA.PEINTURES[s.peinture];
  return (m && Array.isArray(m.variantes) && m.variantes) || [];
}
// La variante du bloc posé sur `tile` (son id), ou null : celle du dessin.
export function varianteBloc(state, tile) {
  const v = state.teintes && typeof state.teintes === 'object' ? state.teintes[tile] : null;
  return typeof v === 'string' ? v : null;
}
// (`v` : une variante de `sorte` ; celle du dessin, une inconnue ou null : rien n'est gardé)
function setVariante(state, tile, sorte, v) {
  if (v && variantesBloc(sorte).some((x, i) => i > 0 && x.id === v)) {
    if (!state.teintes || typeof state.teintes !== 'object') state.teintes = {};
    state.teintes[tile] = v;
  } else if (state.teintes) delete state.teintes[tile];
}
// Les couleurs de la variante `v` du bloc `sorte` : [[couleur du dessin, couleur de la variante]…]
// (#rrggbb), ou null (celle du dessin, ou une inconnue). Pour la carte, qui recolore ses images.
export function couleursVariante(sorte, v) {
  const x = v && variantesBloc(sorte).find((y, i) => i > 0 && y.id === v), P = DATA.PALETTES || {};
  if (!x || !x.remplace) return null;
  const out = [];
  for (const [de, vers] of Object.entries(x.remplace)) (P[de] || []).forEach((c, i) => { if (P[vers] && P[vers][i]) out.push([c, P[vers][i]]); });
  return out.length ? out : null;
}
// La variante suivante de `sorte` après `v` (null : celle du dessin), en revenant à la première : son id.
export function varianteSuivante(sorte, v) {
  const l = variantesBloc(sorte);
  if (!l.length) return null;
  const k = l.findIndex((x) => x.id === (v || l[0].id));
  return l[(k + 1) % l.length].id;
}
// Le nom de la variante `v` de `sorte` (celle du dessin si null), ou ''.
export function nomVariante(sorte, v) {
  const l = variantesBloc(sorte), x = l.find((y) => y.id === v) || l[0];
  return x ? x.nom : '';
}

// Repeindre le meuble de la case `tile` (une de ses cases) dans sa variante `v` (son id ; celle du dessin :
// son id ou null). Gratuit. → { ok, sorte, case, variante (id), avant (id) } ou un refus.
export function peindreBloc(state, tile, v) {
  if (!blocAt(state, tile) && casesCouvertes(state).has(tile)) tile = casesCouvertes(state).get(tile);
  const sorte = blocAt(state, tile);
  if (!sorte) return fail('Il n\'y a pas de meuble ici.');
  const l = variantesBloc(sorte);
  if (!l.length) return fail(`${sorteDe(sorte).nom} : une seule couleur pour l'instant.`);
  const id = v || l[0].id;
  if (!l.some((x) => x.id === id)) return fail(`${sorteDe(sorte).nom} : pas de couleur « ${id} ».`);
  const avant = varianteBloc(state, tile) || l[0].id;
  setVariante(state, tile, sorte, id);
  return { ok: true, sorte, case: tile, variante: id, avant };
}

// Le sens du bloc posé sur `tile` (0 à 3).
export function sensBloc(state, tile) {
  const v = state.sens && typeof state.sens === 'object' ? Number(state.sens[tile]) : 0;
  return v >= 1 && v <= 3 ? v : 0;
}
export function setSens(state, tile, sens) {
  if (!state.sens || typeof state.sens !== 'object') state.sens = {};
  const v = ((Math.floor(Number(sens) || 0) % 4) + 4) % 4;
  if (v) state.sens[tile] = v; else delete state.sens[tile];
}
// La largeur et la hauteur (en cases) du meuble `sorte` dans le sens `sens`. De profil, un meuble qui tourne échange
// les deux ; un tapis peut avoir ses mesures de profil à lui (ATELIER.BLOCS[].profil : [largeur, hauteur]) : son
// dessin tourné de 90° est plus large qu'une case.
export function mesuresMeuble(sorte, sens = 0) {
  const s = sorteDe(sorte), l = (s && s.largeur) || 1, h = (s && s.hauteur) || 1;
  if (!(s && s.tourne === true && sens % 2 === 1)) return { largeur: l, hauteur: h };
  return Array.isArray(s.profil) ? { largeur: s.profil[0], hauteur: s.profil[1] } : { largeur: h, hauteur: l };
}

// Les cases qu'un meuble posé en `tile` couvre (DATA.ATELIER.BLOCS : largeur vers la droite,
// hauteur vers le haut ; sa case d'abord ; tourné de profil, l'une devient l'autre : mesuresMeuble),
// ou null s'il sort de la ferme.
export function empriseMeuble(state, sorte, tile, sens = 0) {
  const T = farmTerrain(state), W = T.LARGEUR;
  const { largeur: l, hauteur: h } = mesuresMeuble(sorte, sens), c = tile % W;
  if (c + l > W || Math.floor(tile / W) - h + 1 < 0) return null;
  const out = [];
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < l; dx++) out.push(tile - dy * W + dx);
  return out;
}

// Les cases couvertes par un meuble posé, hors la sienne : Map(case → case du meuble).
// Les cases bâties (un bloc, un plancher, ce qui est posé dessus, un meuble, un arbre planté,
// le dedans d'une pièce close) : rien de la carte n'y repousse (outils.js : l'herbe haute, les
// rochers, les arbres).
export function casesBaties(state) {
  const out = new Set();
  for (const p of piecesCloses(state)) for (const t of p.cases) out.add(t);
  for (const o of [state.blocs, state.sols, state.blocsDessus]) for (const k of Object.keys(o && typeof o === 'object' ? o : {})) out.add(Number(k));
  for (const j of casesCouvertes(state).keys()) out.add(j);
  for (const a of (state.verger && state.verger.arbres) || []) if (Number.isInteger(a.case)) out.add(a.case);
  for (const a of foretArbres(state)) out.add(a.case);   // (les arbres plantés d'une graine : outils.js)
  for (const t of casesMassifs(state)) out.add(t);        // (les fleurs semées dans l'herbe : massifs.js)
  return out;
}

// La case `tile` est-elle un chemin posé, ou une case de sa bordure (une des 8 cases autour, où son bord déborde
// d'une demi-case : js/carte/ferme/sol.js cheminPoseMasque) ? Rien n'y pousse (docs/jeu.md § 8.2).
const RIEN_AU_CHEMIN = 'Rien ne pousse sur un chemin ni à son bord : plante un peu plus loin.';
// (`W` : la largeur du terrain, à passer quand on l'appelle en boucle alors que l'île change : la nuit, chaque graine
// qui germe change l'île, et redemander le terrain le referait chaque fois — js/engine/night.js)
export function auBordDuChemin(state, tile, W = farmTerrain(state).LARGEUR) {
  const S = solsPoses(state), x = tile % W;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (x + dx < 0 || x + dx >= W) continue;
      if (S[tile + dy * W + dx] === 'chemin') return true;
    }
  }
  return false;
}

// Les touffes d'herbe haute (pas fauchées) de la case `tile` (le terrain : HERBES).
export function herbesSur(state, tile) {
  const H = farmTerrain(state).HERBES;
  return ((H && H[tile]) || []).filter((id) => !grassCut(state, id));
}

// Peut-on bâtir sur `tile` (quel que soit le bloc) : de l'herbe libre, sans bloc, sol, meuble,
// arbre, rocher ni terre labourée ; `herbe` : l'herbe haute (à faucher) est acceptée. Sert au
// didacticiel pour choisir où placer l'abri (didacticiel.js, planAbriCases).
export function caseBatissable(state, tile, { herbe = false } = {}) {
  const T = farmTerrain(state);
  if (!Number.isInteger(tile) || tile < 0 || tile >= tileCount(T)) return false;
  const c = tile % T.LARGEUR, r = Math.floor(tile / T.LARGEUR);
  if (c < 1 || r < 1 || c >= T.LARGEUR - 1 || r >= T.HAUTEUR - 1) return false;
  if (blocAt(state, tile) || solAt(state, tile) || casesCouvertes(state).has(tile)) return false;
  if (arbreSurCase(state, tile) || foretSurCase(state, tile) || massifSurCase(state, tile)) return false;
  const ch = T.LIGNES[r][c];
  if (ch !== '#' && ch !== '+') return false;
  if (!herbe && herbesSur(state, tile).length) return false;
  return !allPlots(state).some((p) => p.case === tile);
}

// La case `tile` est-elle sous un rocher ou un arbre de la carte ?
function rocherOuArbre(T, tile) {
  return [T.ROCHERS, T.ARBRES].some((L) => Object.values(L || {}).some((cs) => cs.includes(tile)));
}

// Un « lot » de questions sur une même partie qui ne change pas entre-temps (le mode Construire
// teste chaque case affichée : js/farm-stage.js syncConstructible) : enLot(state, f) appelle f ;
// pendant ce temps, ce qui parcourt tous les blocs posés (les cases couvertes, les pièces closes) n'est
// calculé qu'une fois pour cette partie-là (une autre partie, une partie d'essai `{ ...state }` : comme
// d'habitude). f ne doit pas changer la partie.
let lotEtat = null, lotMemo = null, lotVerifie = false, sansLots = false;
export function enLot(state, f) {
  if (sansLots) return f();
  // (I9g : un lot dans un lot de la même partie — la nuit dans le pas du monde, le pas de la ferme dans tick — garde ce
  // qui est déjà relevé : rien n'a changé entre-temps)
  if (state === lotEtat && lotMemo) return f();
  const avant = [lotEtat, lotMemo];
  lotEtat = state; lotMemo = new Map();
  try { return f(); } finally { [lotEtat, lotMemo] = avant; }
}
function memoLot(state, cle, calcul) {
  if (state !== lotEtat || !lotMemo) return calcul();
  if (!lotMemo.has(cle)) { const r = calcul(); lotMemo.set(cle, r); return r; }
  const m = lotMemo.get(cle);
  if (lotVerifie) verifierMemo(cle, m, calcul());
  return m;
}
// I9g : pour les tests seulement (tests/engine/village-lots.test.mjs), jamais dans le jeu. `verifier` : chaque calcul gardé dans
// un lot est refait et comparé à celui qui est gardé ; un écart (un bloc posé pendant le lot, un résultat changé par qui
// le lit) lève une erreur. `sans` : ni lot, ni pièces reconnues sans leur texte (calculerPieces) : le moteur d'avant
// I9d, pour comparer les parties jouées avec et sans, octet pour octet.
export function reglerLots({ verifier = false, sans = false } = {}) {
  lotVerifie = !!verifier;
  sansLots = !!sans;
}
const enClair = (v) => JSON.stringify(v, (k, x) => (x instanceof Map || x instanceof Set ? [x.constructor.name, ...x] : x));
function verifierMemo(cle, gardee, fraiche) {
  if (enClair(gardee) !== enClair(fraiche)) throw new Error(`Le lot a gardé « ${cle} », qui a changé pendant le lot.`);
}
// La version des blocs posés : elle change quand un bloc est posé, repris ou changé (comparés un à un au dernier relevé,
// une fois par lot, comme memesBlocs). Ce qui ne lit que les blocs posés se garde d'un lot à l'autre : parBlocs.
let versionK = [], versionV = [], versionBlocs = 0;
export function versionDesBlocs(state) {
  return memoLot(state, 'versionBlocs', () => {
    const B = blocsPoses(state);
    let i = 0, pareil = Object.getPrototypeOf(B) === Object.prototype;
    if (pareil) for (const k in B) { if (i >= versionK.length || k !== versionK[i] || B[k] !== versionV[i]) { pareil = false; break; } i++; }
    if (pareil && i === versionK.length) return versionBlocs;
    versionK = []; versionV = [];
    for (const k in B) { versionK.push(k); versionV.push(B[k]); }
    return ++versionBlocs;
  });
}
// (le perf, lot 3 : `calcul` ne lit que les blocs posés et les données ; gardé tant que la version des blocs est la même.
// Le résultat est partagé : qui le lit ne le change pas)
const parBlocsMemo = new Map();
export function parBlocs(state, cle, calcul) {
  if (sansLots) return calcul();
  const v = versionDesBlocs(state), m = parBlocsMemo.get(cle);
  if (m && m.v === v) return m.r;
  const r = calcul();
  parBlocsMemo.set(cle, { v, r });
  return r;
}
// Le texte de tous les blocs posés (les clés des caches du bâti), gardé tant qu'ils ne changent pas.
function cleDesBlocs(state) {
  return parBlocs(state, 'cleJson', () => cleJson(blocsPoses(state)));
}

// (I9d : la même chose, pour ce qui ne lit que les blocs posés ailleurs qu'ici : la boîte à nourriture, l'étal, les
// locaux des commerces ; hors d'un lot, `calcul` tout simplement)
export function memoEnLot(state, cle, calcul) {
  return memoLot(state, cle, calcul);
}

export function casesCouvertes(state) {
  return memoLot(state, 'couvertes', () => calculerCouvertes(state));
}
function calculerCouvertes(state) {
  const out = new Map();
  for (const [k, sorte] of Object.entries(blocsPoses(state))) {
    const s = sorteDe(sorte), t = Number(k);
    if (!s || ((s.largeur || 1) === 1 && (s.hauteur || 1) === 1)) continue;
    for (const j of empriseMeuble(state, sorte, t, sensBloc(state, t)) || []) if (j !== t) out.set(j, t);
  }
  // (l'île : le ponton et la halle du port, ses cases ; js/engine/ile/port-ile.js)
  const port = portIle(state);
  if (port) for (const j of port.cases) if (j !== port.racine) out.set(j, port.racine);
  return out;
}

/* ---------- le four redessiné, sur deux cases (v74 → v75) ---------- */

/* ---------- les murs rehaussés (version 1.25) ---------- */

// La hauteur d'un mur (1 à ATELIER.HAUTEUR_MAX) : state.hauteurs[tuile] quand il est rehaussé.
// 0 sans mur.
export function hauteurMur(state, tile) {
  const s = sorteDe(blocAt(state, tile));
  if (!s || !s.mur) return 0;
  const h = state.hauteurs && Number(state.hauteurs[tile]);
  return h > 1 ? Math.min(h, DATA.ATELIER.HAUTEUR_MAX) : 1;
}

// Les murs rehaussés : { [tuile]: hauteur } (2 ou plus).
export function hauteursPosees(state) {
  return state.hauteurs && typeof state.hauteurs === 'object' ? state.hauteurs : {};
}

function setHauteur(state, tile, h) {
  if (!state.hauteurs || typeof state.hauteurs !== 'object') state.hauteurs = {};
  if (h > 1) state.hauteurs[tile] = h;
  else delete state.hauteurs[tile];
  if (h <= 1 && state.rehausses) delete state.rehausses[tile];
}

// Au-dessus d'une fenêtre ou d'une porte, le mur continue (en mode Construire, niveaux 1 et 2) :
// la matière de ses blocs du dessus, state.rehausses[tuile] (un mur plein), sa hauteur dans
// state.hauteurs, comme un mur rehaussé.
export function rehaussesPosees(state) {
  return state.rehausses && typeof state.rehausses === 'object' ? state.rehausses : {};
}
// La hauteur de ce qui s'empile sur `tile` aux niveaux 1 et 2 : un mur (une fenêtre comprise),
// une porte (1 sans rien au-dessus) ; 0 sinon.
export function hauteurPile(state, tile) {
  const s = sorteDe(blocAt(state, tile));
  if (s && s.porte) {
    const h = state.hauteurs && Number(state.hauteurs[tile]);
    return h > 1 ? Math.min(h, DATA.ATELIER.HAUTEUR_MAX) : 1;
  }
  return hauteurMur(state, tile);
}
// La matière des blocs du dessus de `tile` : celle déjà posée au-dessus d'une fenêtre ou d'une
// porte, celle du mur plein lui-même ; null : pas encore choisie (une fenêtre, une porte).
export function matiereDessus(state, tile) {
  const r = rehaussesPosees(state)[tile];
  if (r) return r;
  const b = blocAt(state, tile);
  return murPlein(b) || b === 'paroi_vitree' ? b : null;
}
// Rehausser `tile` d'un bloc `sorte` (un mur plein) : sur un mur, le même mur ; sur une fenêtre ou
// une porte, un mur plein, le même que ses blocs du dessus s'il y en a. { ok, raison }
export function rehausseStatus(state, sorte, tile) {
  const s = sorteDe(sorte), h = hauteurPile(state, tile);
  if (!s || !s.mur) return { ok: false, raison: 'Un mur seulement se pose au-dessus d\'un autre.' };
  if (!h) return { ok: false, raison: 'Touche un mur, une fenêtre ou une porte pour le rehausser.' };
  if (h >= DATA.ATELIER.HAUTEUR_MAX) return { ok: false, raison: `Ce mur est déjà haut de ${DATA.ATELIER.HAUTEUR_MAX} blocs.` };
  if (etageBlocs(state, h)[tile]) return { ok: false, raison: `Un bloc ${h === 1 ? 'de l\'étage' : `du niveau ${h}`} est posé au-dessus : reprends-le d'abord.` };
  const m = matiereDessus(state, tile);
  if (m ? m !== sorte : !murPlein(sorte)) {
    return { ok: false, raison: m ? `Ce mur se rehausse en ${sorteDe(m).nom.toLowerCase()} : prends-en en main.` : 'Au-dessus d\'une fenêtre ou d\'une porte : un mur plein.' };
  }
  if (blocsEnMain(state, sorte) < 1) return { ok: false, raison: `Plus de ${s.nom.toLowerCase()} : fabrique-en à l'Atelier.` };
  return { ok: true };
}
export function rehausser(state, sorte, tile) {
  const st = rehausseStatus(state, sorte, tile);
  if (!st.ok) return fail(st.raison);
  takeItem(state, sorteDe(sorte).objet, 1);
  if (!murPlein(blocAt(state, tile)) && blocAt(state, tile) !== 'paroi_vitree') {
    if (!state.rehausses || typeof state.rehausses !== 'object') state.rehausses = {};
    state.rehausses[tile] = sorte;
  }
  setHauteur(state, tile, hauteurPile(state, tile) + 1);
  majPoulailler(state);
  return { ok: true, sorte, case: tile, hauteur: hauteurPile(state, tile) };
}

// (une porte aussi : elle se pose sur un mur, à sa place ; une fenêtre, dans le mur, qui reste
// autour d'elle : state.fenetres ; une porte d'un autre modèle, sur une porte)
export function changeMur(ancien, sorte) {
  const a = sorteDe(ancien), s = sorteDe(sorte);
  return !!(a && s && ((a.mur && (s.mur || s.porte)) || (a.porte && s.porte)) && ancien !== sorte);
}

// (un sol d'un autre modèle sur un sol, le plancher, les dalles… : il prend sa place, l'ancien
// revient dans l'inventaire ; pas le chemin, du dehors)
// (dehors aussi : les pavés et le trottoir se posent sur le chemin ou les pas japonais d'une place, et
// l'inverse ; un sol du dehors ne remplace pas un sol d'une pièce, ni l'inverse)
export function changeSol(ancien, sorte) {
  const a = sorteDe(ancien), s = sorteDe(sorte);
  return !!(a && s && a.sol && s.sol && !a.dehors === !s.dehors && ancien !== sorte);
}

// Le bloc `sorte` est-il débloqué (le menu Construire le montre) ? En main ou déjà posé ; sinon,
// une fois son niveau atteint (son bâtiment, sa station, son « debloque »), si une recette de
// l'Atelier débloquée le fabrique (l'Atelier, lui, toujours : il se pose en premier). Un meuble, une ruche, le réfrigérateur : seulement en main ou posé.
export function blocDebloque(state, sorte) {
  const s = sorteDe(sorte);
  if (!s) return false;
  if (blocsEnMain(state, sorte) > 0 || Object.values(blocsPoses(state)).includes(sorte)) return true;
  const verrou = s.batiment || s.debloque || s.station;
  if (verrou && !isUnlocked(state, verrou)) return false;
  if (sorte === 'atelier') return true;
  const R = DATA.ATELIER.RECETTES;
  return Object.keys(R).some((id) => R[id].sortie && s.objet in R[id].sortie && recetteDebloquee(state, id));
}

// La catégorie du menu Construire du bloc `sorte` (DATA.ATELIER.CATEGORIES), ou null.
export function categorieBloc(sorte) {
  const s = sorteDe(sorte);
  if (!s) return null;
  for (const [id, c] of Object.entries(DATA.ATELIER.CATEGORIES)) {
    if ((c.murs && s.mur) || (c.meubles && s.meuble && !s.frigo) || (c.blocs || []).includes(sorte)) return id;
  }
  return null;
}

// Combien de blocs `sorte` peut-on encore poser ? (l'Atelier : 1 s'il est construit et pas
// encore posé)
export function blocsEnMain(state, sorte) {
  const s = sorteDe(sorte);
  if (!s) return 0;
  // l'Atelier : à poser une fois ; pas encore construit, il se construit en le posant (poser)
  if (sorte === 'atelier') return !atelierConstruit(state) || !Object.values(blocsPoses(state)).includes('atelier') ? 1 : 0;
  return countItem(state, s.objet);
}

/* ---------- les pièces closes ---------- */

let piecesCle = null, piecesListe = [];

// Les cases des blocs posés qui ferment une pièce (murs, portes, fenêtres…) : un Set, lu à chaque case
// des étendues (plus rapide que la sorte du bloc, cherchée à chaque fois).
function casesQuiFerment(B) {
  const out = new Set();
  for (const k of Object.keys(B)) { const s = sorteDe(B[k]); if (s && s.ferme) out.add(Number(k)); }
  return out;
}

// Les pièces closes : [{ cases: [tuiles], portes: [tuiles], paillasses: [tuiles] }].
export function piecesCloses(state) {
  return memoLot(state, 'pieces', () => calculerPieces(state));
}
function calculerPieces(state) {
  const B = blocsPoses(state), T = farmTerrain(state), W = T.LARGEUR, H = T.HAUTEUR;
  // (I9g : les mêmes blocs que la dernière fois, relus case par case sans refaire le texte de tous les blocs, qui coûtait
  // le quart d'une nuit du village ; le texte, comme avant, seulement quand ils semblent avoir changé)
  if (memesBlocs(W, B)) return piecesListe;
  const cle = W + ':' + cleDesBlocs(state);
  if (cle === piecesCle) { noterBlocs(W, B); return piecesListe; }
  const F = casesQuiFerment(B), ferme = (t) => F.has(t);
  const faites = new Set(), out = [], max = DATA.ATELIER.PIECE_MAX;
  // une pièce touche forcément un bloc qui ferme : on part des cases voisines des blocs. Chaque
  // étendue a ses propres cases vues : celles qu'une étendue ouverte (trop grande) a vues sans
  // aller au-delà ne doivent pas en arrêter une autre (elles feraient un mur qui n'existe
  // pas) ; `faites` : les cases déjà parcourues, d'où l'on ne repart pas.
  for (const k of Object.keys(B)) {
    const b = Number(k);
    if (!ferme(b)) continue;
    const c0 = b % W;
    for (const d of [c0 > 0 ? b - 1 : -1, c0 < W - 1 ? b + 1 : -1, b - W, b + W]) {
      if (d < 0 || d >= W * H || ferme(d) || faites.has(d)) continue;
      const cases = [], bord = new Set(), pile = [d], vus = new Set([d]);
      let ouverte = false;
      while (pile.length) {
        const i = pile.pop(), c = i % W, r = Math.floor(i / W);
        // (une case déjà parcourue, venue d'ailleurs : celle d'une étendue ouverte — une pièce close ne
        // touche aucune autre étendue —, celle-ci l'est donc aussi ; sans refaire tout l'extérieur
        // depuis chaque mur)
        if (faites.has(i)) { ouverte = true; break; }
        cases.push(i);
        faites.add(i);
        if (c === 0 || r === 0 || c === W - 1 || r === H - 1 || cases.length > max) { ouverte = true; break; }
        for (const j of [c > 0 ? i - 1 : -1, c < W - 1 ? i + 1 : -1, r > 0 ? i - W : -1, r < H - 1 ? i + W : -1]) {
          if (j < 0) continue;
          if (ferme(j)) { bord.add(j); continue; }
          if (!vus.has(j)) { vus.add(j); pile.push(j); }
        }
      }
      if (ouverte) { for (const t of vus) faites.add(t); continue; }
      const portes = [...bord].filter((t) => sorteDe(B[t]).porte);
      if (!portes.length) continue;
      out.push({ cases: cases.sort((a, b2) => a - b2), portes: portes.sort((a, b2) => a - b2), paillasses: cases.filter((t) => B[t] === 'paillasse' || (sorteDe(B[t]) && sorteDe(B[t]).lit)).sort((a, b2) => a - b2) });
    }
  }
  piecesCle = cle;
  piecesListe = out;
  noterBlocs(W, B);
  return out;
}
// (les blocs de la dernière pièce relevée, dans l'ordre : leurs cases et leurs sortes. Les mêmes cases, dans le même
// ordre, avec les mêmes sortes en toutes lettres : le même texte JSON, donc la même clé qu'avant)
let piecesW = null, piecesK = [], piecesV = [];
function noterBlocs(W, B) {
  piecesW = W; piecesK = []; piecesV = [];
  for (const k in B) { piecesK.push(k); piecesV.push(B[k]); }
}
function memesBlocs(W, B) {
  if (sansLots || W !== piecesW || piecesCle === null || Object.getPrototypeOf(B) !== Object.prototype) return false;
  let i = 0;
  for (const k in B) {
    const v = B[k];
    if (i >= piecesK.length || k !== piecesK[i] || typeof v !== 'string' || v !== piecesV[i]) return false;
    i++;
  }
  return i === piecesK.length;
}

// Reprendre le mur (ou la porte) de `tile` mêlerait-il deux genres ? null, ou la raison.
function melangeSansMur(state, tile) {
  const B = blocsPoses(state);
  const avant = new Set(piecesCloses(state).map((p) => genreDe(B, p)).filter(Boolean));
  if (!avant.size) return null;
  const { [tile]: _ote, ...reste } = B;
  const essai = { ...state, blocs: reste };
  const pieces = piecesCloses(essai);
  const mele = pieces.find((p) => intrus(reste, p).length);
  piecesCloses(state);   // (le cache revient sur la vraie partie)
  if (!mele) return null;
  const genres = [...new Set(blocsDe(reste, mele.cases).map((b) => genreBloc(b.sorte)).filter(Boolean))].map((g) => GENRES_PIECE[g]);
  return `Ce mur sépare ${genres.join(' et ')} : retiré, les deux ne feraient plus qu'une enceinte.`;
}

// Changer les blocs du bas (`blocs`, les blocs posés après le changement) ferait-il perdre des
// blocs posés à l'étage (la pièce de l'escalier ouverte ou coupée : son emprise rétrécit) ?
function etageEnPeril(state, blocs) {
  if (!niveauxEtage().some((n) => Object.keys(etageBlocs(state, n)).length)) return false;
  const hors = (st) => niveauxEtage().reduce((t, n) => t + etageHorsEmprise(st, n).length, 0);
  const avant = hors(state);
  const perdus = hors({ ...state, blocs });
  piecesCloses(state);   // (le cache revient sur la vraie partie)
  return perdus > avant;
}

/* ---------- ce que devient une pièce close : une maison ou un bâtiment ---------- */

// Le premier lit (paillasse) ou bloc clé posé dans une enceinte décide de ce qu'elle est :
//   - une maison : la paillasse, le four, la cuisinière (et les blocs sans genre, la batterie) ;
//   - un bâtiment : le nichoir (le Poulailler), la mangeoire (l'Étable), le bac à semis (la
//     Serre), la meule (le Moulin). Un bâtiment n'a que son bloc
//     clé (et un plancher au sol, state.sols, qui n'est pas un bloc ; les sols n'ont pas de genre).
// Un bloc d'un autre genre n'y entre pas (poseStatus) ; un mur ou une porte qui, repris,
// mêlerait deux enceintes de genres différents ne se reprend pas (reprendreBloc).
// (fiche I5a, le chantier « l'île à bâtir » : un commerce, l'établi de son métier et son comptoir ; artisans.js)
export const GENRES_PIECE = { maison: 'la maison', poulailler: 'le Poulailler', paturage: 'l\'Étable', ecurie: 'l\'Écurie', serre: 'la Serre', silo: 'le Silo', moulin: 'le Moulin', commerce: 'un commerce' };

// Le genre d'un bloc : 'maison', l'id d'un bâtiment, ou null (sans genre : la batterie ; ou
// dehors : les murs, les portes, le puits…).
export function genreBloc(sorte) {
  const s = sorteDe(sorte);
  if (!s) return null;
  if (s.batiment) return s.batiment;
  if (s.ecurie) return 'ecurie';
  if (s.station === 'moulin') return 'moulin';
  if (s.commerce || s.comptoir) return 'commerce';
  // (le coffre de construction, dessiné comme un meuble pour tourner : un coffre, d'aucune pièce)
  if (s.coffre) return null;
  if (sorte === 'paillasse' || s.station || s.meuble) return 'maison';
  return null;
}

// Les blocs posés dans les cases `cases` (hors murs et portes, qui la bordent) : [{ case, sorte }].
function blocsDe(B, cases) {
  return cases.filter((t) => B[t]).map((t) => ({ case: t, sorte: B[t] }));
}

// Le genre de la pièce `p` (le premier bloc à genre, dans l'ordre des cases), ou null.
function genreDe(B, p) {
  let premier = null;
  for (const b of blocsDe(B, p.cases)) {
    // (une décoration des bâtiments, la botte de foin, ni le mobilier d'un commerce, ne fait d'une enceinte une maison :
    // decorDe, mobilierDe)
    const g = decorDe(b.sorte) || mobilierDe(b.sorte) ? null : genreBloc(b.sorte);
    // (un comptoir fait d'une salle celle d'un commerce, même si ses tables y étaient avant : la salle du restaurant)
    if (g === 'commerce') return g;
    if (g && !premier) premier = g;
  }
  return premier;
}

// La salle du restaurant (docs/jeu.md § 9.6) : une pièce au comptoir sans établi de commerce. On y met, en plus du
// comptoir, des tables et des sièges, une cuisinière et un four, la boîte à nourriture et le réfrigérateur (le
// garde-manger du village, garde-manger.js : ils servent où qu'ils soient posés) ; les villageois y mangent
// (villageois-journee.js).
export const BLOCS_SALLE = new Set(['table_jardin', 'table_rondins', 'meuble_table', 'chaise_jardin', 'banc_jardin', 'meuble_chaise', 'banc_rondins', 'chaise_peinte', 'banc_pierre', 'cuisiniere', 'four', 'boite_nourriture', 'refrigerateur', 'pupitre_chef']);
// (et les décorations du restaurant, data/recipes.json ATELIER.BLOCS[].salle : des meubles de la maison qui entrent
// aussi dans la salle, scripts/batiments/decor_restaurant.py)
const deSalle = (sorte) => BLOCS_SALLE.has(sorte) || !!(DATA.ATELIER.BLOCS[sorte] && DATA.ATELIER.BLOCS[sorte].salle);
// Les décorations des bâtiments de la ferme (data/recipes.json ATELIER.BLOCS[].batiments, scripts/batiments/decor_etable.py :
// la botte de foin, l'abreuvoir, le perchoir, le parc à poussins…) : des meubles qui entrent aussi dans le Poulailler,
// l'Étable et l'Écurie (une fois leur bloc clé posé), sans décider du genre d'une enceinte (genreDe). Chacune y prend sa
// case aux bêtes : il en reste au moins casesBetes (une par place du niveau du Poulailler, par place achetée de l'Étable,
// celles du cheval à l'Écurie).
export const decorDe = (sorte, g) => { const b = DATA.ATELIER.BLOCS[sorte]; return !!(b && Array.isArray(b.batiments) && (g === undefined || b.batiments.includes(g))); };
export function casesBetes(state, g) {
  if (g === 'poulailler') return state.poulailler && state.poulailler.niveau ? DATA.POULAILLER.CAPACITE[state.poulailler.niveau - 1] : 1;
  if (g === 'paturage') return Math.max(1, (state.paturage && state.paturage.places) || 0);
  if (g === 'ecurie') return DATA.CHEVAL.PLACES;
  return 0;
}
const aEtabli = (B, p) => blocsDe(B, p.cases).some((b) => sorteDe(b.sorte) && sorteDe(b.sorte).commerce);
// Le mobilier des commerces (data/recipes.json ATELIER.BLOCS[].commerces, scripts/batiments/mobilier_commerces.py : le four
// à pain, le portant à vêtements, la presse à fromage…) : des meubles de la maison qui entrent aussi dans le local d'un
// commerce de cette sorte (ARTISANS.COMMERCES), une fois son établi posé, sans décider du genre d'une enceinte (genreDe).
export const mobilierDe = (sorte, c) => { const b = DATA.ATELIER.BLOCS[sorte]; return !!(b && Array.isArray(b.commerces) && (c === undefined || b.commerces.includes(c))); };
// La sorte du commerce dont l'établi est dans la pièce `p` (« forge », « boulangerie »…), ou null.
const commerceDe = (B, p) => { const b = blocsDe(B, p.cases).find((x) => sorteDe(x.sorte) && sorteDe(x.sorte).commerce); return b ? sorteDe(b.sorte).commerce : null; };
const aComptoir = (B, p) => blocsDe(B, p.cases).some((b) => sorteDe(b.sorte) && sorteDe(b.sorte).comptoir);
export function estSalleRestaurant(B, p) {
  return aComptoir(B, p) && !aEtabli(B, p);
}

// Le pupitre du chef (docs/jeu.md, la salle du restaurant) : un meuble qui ne se pose que dans la salle du restaurant ;
// là, le cuisinier du village prend ses ingrédients dans tous les coffres, où qu'ils soient (garde-manger.js lignesPlat,
// kitchen.js porteeCuisine). → sa case, posé dans une salle du restaurant, ou null.
export function pupitreDuChef(state) {
  const B = blocsPoses(state);
  for (const k of Object.keys(B)) {
    const s = sorteDe(B[k]);
    if (!s || !s.pupitre) continue;
    const p = pieceDe(state, Number(k));
    if (p && estSalleRestaurant(B, p)) return Number(k);
  }
  return null;
}

// La pièce close de la tuile, ou null.
export function pieceDe(state, tile) {
  return piecesCloses(state).find((p) => p.cases.includes(tile)) || null;
}

// Les conseils du mode Construire (js/ui/chantier.js, la carte : js/carte/ferme/chantier.js) : ce
// qui manque aux enceintes, et ce que sont les pièces closes.
//   trous : les cases libres qui, fermées d'un mur, fermeraient une enceinte de plus (le mur qui
//           manque : une case dans l'alignement d'un mur, ou un coin) ;
//   sansPorte : les enceintes fermées sans porte ([cases]) : ce ne sont pas encore des pièces ;
//   pieces : chaque pièce close, { cases, genre, texte } (« Maison · 2 couchages », « Le Poulailler »,
//           « Pièce vide » et ce qui la ferait devenir quelque chose).
// Calculé une fois par état des blocs posés (le cache, comme piecesCloses).
let conseilsCle = null, conseilsListe = null;
export function conseilsPieces(state) {
  // (dans un lot : une seule fois, sans refaire le texte de tous les blocs, enLot)
  return memoLot(state, 'conseils', () => conseilsGardes(state));
}
function conseilsGardes(state) {
  const B = blocsPoses(state), T = farmTerrain(state), W = T.LARGEUR, H = T.HAUTEUR, max = DATA.ATELIER.PIECE_MAX;
  const cle = W + ':' + cleDesBlocs(state);
  if (cle === conseilsCle) return conseilsListe;
  const F = casesQuiFerment(B), ferme = (t, plus) => t === plus || F.has(t);
  const voisins = (i) => { const c = i % W, r = Math.floor(i / W); return [c > 0 ? i - 1 : -1, c < W - 1 ? i + 1 : -1, r > 0 ? i - W : -1, r < H - 1 ? i + W : -1]; };
  // l'étendue de la case `d` (un mur de plus en `plus`) : ses cases, ses bords, ou null si elle est ouverte
  // (`ouvertes` : sans mur de plus, les cases vues d'une étendue ouverte le sont toutes, rangées là ; on
  // n'en repart pas, et une étendue qui en touche une est ouverte elle aussi)
  const etendue = (d, plus, ouvertes = null) => {
    const cases = [], bord = new Set(), pile = [d], vus = new Set([d]);
    const ouverte = () => { if (ouvertes) for (const t of vus) ouvertes.add(t); return null; };
    while (pile.length) {
      const i = pile.pop(), c = i % W, r = Math.floor(i / W);
      cases.push(i);
      if (c === 0 || r === 0 || c === W - 1 || r === H - 1 || cases.length > max || (ouvertes && ouvertes.has(i))) return ouverte();
      for (const j of voisins(i)) {
        if (j < 0) continue;
        if (ferme(j, plus)) { bord.add(j); continue; }
        if (!vus.has(j)) { vus.add(j); pile.push(j); }
      }
    }
    return { cases, bord };
  };
  // les enceintes d'aujourd'hui (fermées, avec ou sans porte)
  const dedans = new Set(), ouvertes = new Set(), enceintes = [];
  for (const k of Object.keys(B)) {
    const b = Number(k);
    if (!ferme(b)) continue;
    for (const d of voisins(b)) {
      if (d < 0 || ferme(d) || dedans.has(d) || ouvertes.has(d)) continue;
      const e = etendue(d, -1, ouvertes);
      if (!e) continue;
      for (const t of e.cases) dedans.add(t);
      enceintes.push(e);
    }
  }
  // les trous : près d'un mur, une case libre hors des enceintes, entre deux murs alignés ou dans un
  // coin ; fermée, une de ses voisines serait dans une enceinte neuve
  const candidats = [], vues = new Set();
  for (const k of Object.keys(B)) {
    const b = Number(k);
    if (!ferme(b)) continue;
    for (const c of voisins(b)) {
      if (c < 0 || vues.has(c) || ferme(c) || dedans.has(c) || B[c]) continue;
      vues.add(c);
      const [g, d, h, bas] = voisins(c).map((j) => j >= 0 && ferme(j));
      if (!((g && d) || (h && bas) || ((g || d) && (h || bas)))) continue;
      // (ce que fermerait un mur sur c : les cases des enceintes neuves autour de lui)
      const ferme2 = new Set();
      for (const j of voisins(c)) {
        if (j < 0 || ferme(j) || dedans.has(j) || ferme2.has(j)) continue;
        const e = etendue(j, c);
        if (e) for (const t of e.cases) ferme2.add(t);
      }
      if (ferme2.size) candidats.push({ c, ferme2 });
    }
  }
  // (une case qu'un autre candidat enfermerait est dans la pièce, pas dans son mur : ce n'est pas
  // le trou ; murée, elle ne ferait qu'un réduit)
  const trous = candidats.filter((x) => !candidats.some((y) => y !== x && y.ferme2.has(x.c))).map((x) => x.c);
  const portesDe = (e) => [...e.bord].filter((t) => sorteDe(B[t]).porte);
  const sansPorte = enceintes.filter((e) => !portesDe(e).length).map((e) => e.cases.sort((x, y) => x - y));
  const NOMS = { maison: 'Maison', poulailler: 'Le Poulailler', paturage: 'L\'Étable', serre: 'La Serre', silo: 'Le Silo', moulin: 'Le Moulin', ecurie: 'L\'Écurie', commerce: 'Un commerce : l\'établi et le comptoir, l\'enseigne dehors' };
  // (fiche I3a : une maison marquée d'une boîte aux lettres est celle d'un villageois)
  const marquees = new Set(maisonsMarquees(state).map((m) => m.piece));
  const pieces = piecesCloses(state).map((p) => {
    const genre = genreDe(B, p);
    const lits = p.paillasses.length;
    const texte = genre === 'maison' ? `${marquees.has(p) ? 'Maison d\'un villageois' : 'Maison'}${lits ? ` · ${lits} couchage${lits > 1 ? 's' : ''}` : ' · sans lit : pose une paillasse'}`
      : genre ? NOMS[genre] || genre
        : 'Pièce vide : une paillasse en fait une maison ; un bloc clé (nichoir, mangeoire, bac à semis, meule), un bâtiment';
    return { cases: p.cases, genre, texte };
  });
  conseilsCle = cle;
  conseilsListe = { trous: trous.sort((x, y) => x - y), sansPorte, pieces };
  return conseilsListe;
}

// Le genre de la pièce close de la tuile ('maison', l'id d'un bâtiment) ou null.
export function genrePiece(state, tile) {
  const p = pieceDe(state, tile);
  return p ? genreDe(blocsPoses(state), p) : null;
}

// Le bloc `sorte` peut-il entrer dans la pièce `p` ? null, ou la raison du refus.
function refusGenre(state, sorte, p, emprise = []) {
  const B = blocsPoses(state), g = genreBloc(sorte), deja = genreDe(B, p);
  const s = sorteDe(sorte);
  // (une décoration des bâtiments dans le Poulailler, l'Étable ou l'Écurie : si elle laisse leurs cases aux bêtes)
  if (decorDe(sorte) && deja && deja !== 'maison' && deja !== 'commerce') {
    if (!decorDe(sorte, deja)) return `${s.nom} : pas dans ${GENRES_PIECE[deja]}.`;
    const couv = casesCouvertes(state), n = casesBetes(state, deja);
    const libres = p.cases.filter((t) => !B[t] && !couv.has(t) && !emprise.includes(t)).length;
    return libres >= n ? null : `${s.nom} : ${GENRES_PIECE[deja]} garde ${n} case${n > 1 ? 's' : ''} libre${n > 1 ? 's' : ''} pour ses bêtes (il en resterait ${libres}).`;
  }
  // (I5a : un commerce a deux blocs, l'établi et le comptoir ; un seul établi)
  // (la salle du restaurant : ses tables, ses sièges, sa cuisinière, son four, la boîte, le réfrigérateur ; son comptoir dans une salle qui n'a
  // encore que cela)
  // (le pupitre du chef : dans la salle du restaurant seulement, une pièce au comptoir sans établi)
  if (s.pupitre) return deja === 'commerce' && !aEtabli(B, p) ? null : `${s.nom} : il se pose dans la salle du restaurant (une pièce close avec son comptoir, sans établi).`;
  if (deja === 'commerce' && deSalle(sorte) && !aEtabli(B, p)) return null;
  // (le mobilier d'un commerce : dans le local de son commerce, son établi posé)
  if (deja === 'commerce' && mobilierDe(sorte)) {
    const c = commerceDe(B, p), noms = s.commerces.map((x) => (DATA.ARTISANS.COMMERCES[x] || { nom: x }).nom.toLowerCase()).join(' ou ');
    if (!c) return `${s.nom} : il se pose dans ${noms}, une fois son établi posé.`;
    return mobilierDe(sorte, c) ? null : `${s.nom} : pas dans ce commerce ; il va dans ${noms}.`;
  }
  if (s.comptoir && deja !== 'commerce' && blocsDe(B, p.cases).every((b) => deSalle(b.sorte) || !genreBloc(b.sorte))) return null;
  if (deja === 'commerce' && g === 'commerce') {
    const B2 = blocsDe(B, p.cases);
    if (s.commerce && B2.some((b) => deSalle(b.sorte))) return `Cette salle a des tables ou une cuisine : c'est celle du restaurant. ${s.nom} : dans une autre enceinte.`;
    if (s.commerce && B2.some((b) => sorteDe(b.sorte).commerce)) return `Ce commerce a déjà son établi. ${s.nom} : dans une autre enceinte.`;
    if (s.comptoir && B2.some((b) => sorteDe(b.sorte).comptoir)) return 'Ce commerce a déjà son comptoir.';
    return null;
  }
  if (deja === 'serre' && s.serre) return null;   // (l'asperseur entre dans la Serre)
  if (deja && deja !== 'maison') return `Cette enceinte est ${GENRES_PIECE[deja]} : on n'y pose que son bloc (et un plancher). ${s.nom} : dans une autre enceinte.`;
  if (g && g !== 'maison') {
    if (deja === 'maison') return `Cette enceinte est la maison : ${GENRES_PIECE[g]} se bâtit dans une autre enceinte.`;
    if (blocsDe(B, p.cases).some((b) => !decorDe(b.sorte) && !(s.commerce && mobilierDe(b.sorte, s.commerce)))) return `${GENRES_PIECE[g][0].toUpperCase()}${GENRES_PIECE[g].slice(1)} se bâtit dans une enceinte vide (seul un plancher peut y être).`;
  }
  return null;
}

// Les blocs de la pièce `p` qui n'y vont pas (une partie d'avant la règle) : tout ce qui n'est
// pas du genre du premier bloc à genre ; dans un bâtiment, tout le reste (sauf, dans la Serre, l'asperseur). [{ case, sorte }]
function intrus(B, p) {
  const g = genreDe(B, p);
  if (!g) return [];
  if (g === 'commerce' && !aEtabli(B, p)) return blocsDe(B, p.cases).filter((b) => genreBloc(b.sorte) !== 'commerce' && !deSalle(b.sorte));
  if (g === 'commerce') { const c = commerceDe(B, p); return blocsDe(B, p.cases).filter((b) => genreBloc(b.sorte) !== 'commerce' && !mobilierDe(b.sorte, c)); }
  return blocsDe(B, p.cases).filter((b) => (g === 'maison' ? genreBloc(b.sorte) && genreBloc(b.sorte) !== 'maison' : genreBloc(b.sorte) !== g && !(g === 'serre' && sorteDe(b.sorte).serre) && !decorDe(b.sorte, g)));
}

// La tuile est-elle dans une pièce close ?
export function dansPiece(state, tile) {
  return piecesCloses(state).some((p) => p.cases.includes(tile));
}

// Les paillasses et les lits où l'on peut dormir : ceux des pièces closes (leurs cases, dans
// l'ordre des pièces), puis ceux de l'étage (« etage:<tuile> », etage.js couchagesEtage).
// Le premier revient au personnage principal, les suivants à la famille (dans l'ordre de
// state.famille.membres, sans lui : nuitSansCouchage, et la carte, js/famille-ferme.js). Le lit
// qu'il a choisi (state.litPrincipal, fiche 17 : choisirLit) passe en tête, et celui qui était en
// tête prend sa place : le membre qui l'avait reçoit l'ancien lit du personnage, personne
// d'autre ne change de lit. Un lit choisi qui n'est plus un couchage (repris, sa pièce ouverte)
// ne compte plus : l'ordre des pièces revient.
export function couchages(state) {
  let l = piecesCloses(state).flatMap((p) => p.paillasses).concat(couchagesEtage(state), couchagesDesTentes(state));
  // (fiche I3a : les lits d'une maison marquée d'une boîte aux lettres, celle d'un villageois, passent après les
  // autres ; la famille n'y dort que s'il ne lui reste pas d'autre lit)
  const reserves = new Set(maisonsMarquees(state).flatMap((m) => m.piece.paillasses));
  if (reserves.size) l = l.filter((c) => !reserves.has(c)).concat(l.filter((c) => reserves.has(c)));
  const k = l.indexOf(state.litPrincipal);
  if (k > 0) [l[0], l[k]] = [l[k], l[0]];
  return l;
}

// Les couchages des tentes posées (l'île de 300 × 300, docs/jeu.md C18 : on arrive avec une tente, qu'on pose au
// sol pour dormir) : la case de chaque tente, autant de fois qu'elle a de places (ILE.PARTIE.TENTE.places).
function couchagesDesTentes(state) {
  const B = blocsPoses(state);
  const places = (DATA.ILE && DATA.ILE.PARTIE && DATA.ILE.PARTIE.TENTE.places) || 0;
  return Object.keys(B).map(Number).filter((t) => sorteDe(B[t]) && sorteDe(B[t]).tente).flatMap((t) => Array(places).fill(t));
}

/* ---------- la maison d'un villageois (le chantier « l'île à bâtir », fiche I3a) ----------

   Une boîte aux lettres (un bloc « villageois », fabriqué à l'Atelier) posée dehors, contre une porte (l'une
   des huit cases qui l'entourent), marque « à un villageois » la maison de cette porte : une pièce close du genre
   maison. Le moteur des villageois (js/engine/villageois.js) y installe un nouveau venu ; la famille n'y dort que
   s'il ne lui reste pas d'autre lit (couchages). La maison se nomme par la case de sa boîte. */

// Les cases des boîtes aux lettres des villageois posées, dans l'ordre des cases.
export function boitesVillage(state) {
  const B = blocsPoses(state);
  return Object.keys(B).map(Number).filter((t) => sorteDe(B[t]) && sorteDe(B[t]).villageois).sort((a, b) => a - b);
}

// La maison que marque la boîte aux lettres de la case `boite` : la pièce close du genre maison (ou encore
// vide) dont une porte touche la boîte ; la première dans l'ordre des pièces. null : aucune.
export function maisonDeBoite(state, boite, pieces = piecesCloses(state)) {
  const W = farmTerrain(state).LARGEUR, c = boite % W, B = blocsPoses(state);
  const autour = new Set();
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && c + dc >= 0 && c + dc < W) autour.add(boite + dr * W + dc);
  return pieces.find((p) => p.portes.some((d) => autour.has(d)) && (genreDe(B, p) || 'maison') === 'maison') || null;
}

// Les maisons marquées : [{ boite (sa case), piece }], une par pièce (la première boîte d'une pièce la nomme).
export function maisonsMarquees(state) {
  return memoLot(state, 'maisonsVillage', () => {
    // (I9g : les pièces relevées une fois pour toutes les boîtes, et non une fois par boîte : le contrôle d'un geste
    // de retrait sur une île, roles.js, les relevait quinze fois)
    const out = [], vues = new Set(), pieces = piecesCloses(state);
    for (const b of boitesVillage(state)) {
      const p = maisonDeBoite(state, b, pieces);
      if (!p || vues.has(p)) continue;
      vues.add(p);
      out.push({ boite: b, piece: p });
    }
    return out;
  });
}

// Les couchages où dort la famille cette nuit (les premiers de couchages, un par personne) : un Set.
export function litsDeLaFamille(state) {
  return new Set(couchages(state).slice(0, dormeurs(state).length));
}

// Un couchage (une case du bas, ou « etage:<case> ») tel que couchages() l'écrit, ou null.
function idCouchage(id) {
  if (Number.isInteger(id)) return id;
  if (typeof id === 'string' && /^\d+$/.test(id)) return Number(id);
  if (typeof id === 'string' && /^etage2?:\d+$/.test(id)) return id;
  return null;
}

// Les dormeurs, dans l'ordre des couchages : le personnage principal, puis la famille.
function dormeurs(state) {
  const principal = mainCharacter(state);
  return [principal].concat(((state.famille && state.famille.membres) || []).filter((m) => m !== principal)).filter(Boolean);
}

// Qui dort dans le couchage `id` cette nuit (un membre de la famille), ou null : un lit libre,
// ou qui n'est pas un couchage.
export function dormeurDuLit(state, id) {
  const k = couchages(state).indexOf(idCouchage(id));
  return k < 0 ? null : dormeurs(state)[k] || null;
}

// Le couchage du personnage principal (le premier), ou null.
export function litDuPrincipal(state) {
  return couchages(state)[0] ?? null;
}

// Fiche 17 : le personnage principal choisit le couchage `id` (un lit, une paillasse d'une pièce
// close ; en bas, sa case ; à l'étage, « etage:<case> »). Il y dormira ; le membre qui l'avait
// reçu prend son ancien lit (couchages). Gardé dans la partie (state.litPrincipal).
// { ok, deja, cede: le membre qui change de lit (ou null) }
export function choisirLit(state, id) {
  const lit = idCouchage(id);
  if (lit === null) return fail('Ce n\'est pas un lit.');
  if (!couchages(state).includes(lit)) {
    return fail('On ne dort que dans une pièce close (des murs tout autour et une porte) : ce lit n\'en est pas une.');
  }
  if (litDuPrincipal(state) === lit) { state.litPrincipal = lit; return { ok: true, deja: true, cede: null }; }
  const cede = dormeurDuLit(state, lit);
  state.litPrincipal = lit;
  return { ok: true, deja: false, cede };
}

// Une case libre du foyer (la première pièce close qui a une paillasse), pas juste derrière une
// de ses portes ; undefined sans foyer ou sans place. Le mode test y pose la boîte, le four… ;
// une ancienne partie, son réfrigérateur (state.js, v47 → v48).
// `largeur` : autant de cases libres côte à côte, vers la droite (le four : 2).
export function caseLibreFoyer(state, largeur = 1) {
  const foyer = piecesCloses(state).find((p) => p.paillasses.length);
  if (!foyer) return undefined;
  const W = farmTerrain(state).LARGEUR, couvertes = casesCouvertes(state), dans = new Set(foyer.cases);
  const libre = (t) => dans.has(t) && !blocAt(state, t) && !couvertes.has(t) && !foyer.portes.some((d) => [d - 1, d + 1, d - W, d + W].includes(t));
  return foyer.cases.find((t) => Array.from({ length: largeur }, (_, i) => t + i).every((j) => Math.floor(j / W) === Math.floor(t / W) && libre(j)));
}

// La Serre de la ferme générée sur la carte : les cases de la pièce close où est le bac à
// semis, sans bloc, hors celles juste derrière ses portes (le passage), dans l'ordre des
// cases. Ses parcelles s'y posent, une par case (les premières) ; [] sans bac dans une pièce.
export function serrePlaces(state) {
  const B = blocsPoses(state), W = farmTerrain(state).LARGEUR;
  const p = piecesCloses(state).find((q) => q.cases.some((t) => B[t] === 'bac_semis'));
  if (!p) return [];
  const passage = new Set();
  for (const d of p.portes) for (const j of [d - 1, d + 1, d - W, d + W]) passage.add(j);
  return p.cases.filter((t) => !B[t] && !passage.has(t));
}

// Les murs et les portes de l'enceinte de la Serre (la pièce du bac à semis : les blocs qui la
// bordent, coins compris), dans l'ordre des cases ; la carte les dessine en verre et en bois.
export function serreMurs(state) {
  const B = blocsPoses(state), W = farmTerrain(state).LARGEUR;
  const p = piecesCloses(state).find((q) => q.cases.some((t) => B[t] === 'bac_semis'));
  if (!p) return [];
  const out = new Set();
  for (const t of p.cases) {
    const c = t % W;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const j = t + dy * W + dx, s = sorteDe(B[j]);
        if (c + dx >= 0 && c + dx < W && s && (s.mur || s.porte)) out.add(j);
      }
    }
  }
  return [...out].sort((a, b) => a - b);
}

// La famille dort-elle cette nuit ? Il faut une paillasse dans une pièce close pour le
// personnage principal (la première lui revient).
export function nuitCouchee(state) {
  return couchages(state).length > 0;
}

// La nuit (runNight) : il faut une paillasse d'une pièce close par personne, le personnage
// principal d'abord ; chaque membre sans couchage voit sa cible de bonheur baisser de
// ATELIER.BONHEUR_SANS_COUCHAGE (il en perd BONHEUR.CIBLE.VITESSE %, repas.js bonheurRepas).
// Renvoie les membres sans couchage.
export function nuitSansCouchage(state) {
  const sans = dormeurs(state).slice(couchages(state).length);
  for (const m of sans) setHappiness(m, memberHappiness(m) + (DATA.ATELIER.BONHEUR_SANS_COUCHAGE * DATA.BONHEUR.CIBLE.VITESSE) / 100);
  return sans;
}

// Le bâtiment `id` est construit par son bloc clé (comme acheté, sans payer) ; repris puis
// reposé, il retrouve son niveau (l'Étable : ses places ; la Serre : ses parcelles et ce qui y pousse ; le Silo : son blé).
function ouvrirBatiment(state, id) {
  const b = state[id];
  if (!b) return;
  b.construit = true;
  // (la Serre : ses parcelles se labourent à la houe, sur les cases de sa pièce ; reposée, elle
  // garde ses parcelles encore dans sa pièce ou qui ont une culture ; plus de niveau, v76)
  if (id === 'serre') {
    const places = new Set(serrePlaces(state));
    delete b.niveau;
    b.parcelles = (b.parcelles || []).filter((p) => p.culture || places.has(p.case));
    majSerre(state);
    return;
  }
  if (!b.niveau && id !== 'paturage') b.niveau = 1;
  if (id === 'poulailler' || id === 'paturage') { majPoulailler(state); return; }   // (pas sans leur enclos : etatEnclos)
  if (id === 'silo') fillSilo(state);   // le blé de l'inventaire y entre, comme à sa réparation
}

/* ---------- poser, reprendre ---------- */

// Peut-on poser `sorte` sur `tile` ? { ok, raison }
// (`sansStock` : sans compter ce qu'on a en main, pour un plan fantôme : js/engine/fantomes.js)
export function poseStatus(state, sorte, tile, sens = 0, { sansStock = false } = {}) {
  const s = sorteDe(sorte);
  if (!s) return { ok: false, raison: 'Bloc inconnu.' };
  const T = farmTerrain(state);
  if (!Number.isInteger(tile) || tile < 0 || tile >= tileCount(T)) return { ok: false, raison: 'Hors de l\'île.' };
  // (un bloc unique déjà posé, le coffre de la maison : on ne le fabrique pas, on le déplace)
  // (F23 lot E : un plan fantôme prend sa case ; il se bâtit, ou se retire, avant qu'autre chose s'y pose)
  if (state.fantomes && typeof state.fantomes === 'object' && (empriseMeuble(state, sorte, tile, sens) || [tile]).some((t) => state.fantomes[t])) return { ok: false, raison: 'Un plan est posé ici : bâtis-le ou retire-le d\'abord.' };
  if (s.unique && sorte !== 'atelier' && blocsEnMain(state, sorte) < 1 && dejaPose(state, sorte)) return { ok: false, raison: `Il y a déjà un ${s.nom.toLowerCase()} sur l'île : un seul (reprends-le ou déplace-le pour le mettre ailleurs).` };
  if (!sansStock && blocsEnMain(state, sorte) < 1) return { ok: false, raison: sorte === 'atelier' ? 'L\'Atelier est déjà posé (ou pas encore construit).' : s.frigo ? 'Achète d\'abord le Réfrigérateur (sa fenêtre, dans les Installations).' : s.ornement ? `Plus de ${s.nom.toLowerCase()} : achète-en un avec des gemmes (💎, avec le jeu en ligne).` : s.cheminee || s.fontaine || s.enseigne || s.boite_lettres || s.boutique ? `Plus de ${s.nom.toLowerCase()} : achète-en une avec des gemmes (💎, avec le jeu en ligne).` : s.meuble ? `Plus de ${s.nom.toLowerCase()} : le menuisier en fait à la scierie du village (achète-en un à son comptoir, ou commande-le).` : s.grimpant || s.guirlande ? `Plus de ${s.nom.toLowerCase()} : achète-en avec des gemmes (💎, avec le jeu en ligne).` : s.marche ? `Plus de ${s.nom.toLowerCase()} : fabrique-en à l'Atelier.` : s.semis ? `Plus de ${s.nom.toLowerCase()} : abats ${s.semis === 'pin' ? 'un sapin' : 'un arbre'} pour en avoir.` : s.massif ? `Plus de ${DATA.OBJETS[s.objet].nom.toLowerCase()} : on en trouve en cueillant les fleurs sauvages de l'île.` : `Plus de ${s.nom.toLowerCase()} : fabrique-en à l'Atelier.` };
  // le bloc clé d'un bâtiment (ou la meule du Moulin) : pas avant le niveau où il se débloque
  // (l'île : une graine se plante dans l'île, elle ne se bâtit pas, le gland et la pomme de pin compris ;
  // js/engine/ile/graines.js)
  if (graineIle(state, s)) {
    const ile = ileDeLaPartie(state);
    if (blocAt(state, tile) || solAt(state, tile) || allPlots(state).some((p) => p.case === tile)) return { ok: false, raison: 'La place est prise.' };
    if (auBordDuChemin(state, tile)) return { ok: false, raison: RIEN_AU_CHEMIN };
    const r = refusSemis(ile, tile);
    return r ? { ok: false, raison: `${s.nom} : ${r}.` } : { ok: true };
  }
  // (l'île : une graine en terre garde sa case ; rien ne se pose dessus, ni un arbre ni un bloc)
  if (estPartieIle(state)) {
    const ile = ileDeLaPartie(state);
    if (ile && ile.semis && !s.sur && (empriseMeuble(state, sorte, tile, sens) || [tile]).some((t) => ile.semis.has(t))) return { ok: false, raison: 'Une graine pousse ici.' };
  }
  // (l'île : une seule place, un seul port, au bord de la mer : js/engine/ile/village.js)
  const refusIle = refusPoseIle(state, sorte, empriseMeuble(state, sorte, tile, sens) || [tile], libreIle(state));
  if (refusIle) return { ok: false, raison: refusIle };
  const verrou = s.batiment || s.debloque;
  if (verrou && !isUnlocked(state, verrou)) return { ok: false, raison: `${s.nom} : se pose à partir du niveau ${unlockLevel(verrou)}.` };
  // l'Atelier pas encore construit : ses matériaux (DATA.ATELIER.CONSTRUCTION) dans l'inventaire
  if (sorte === 'atelier' && !atelierConstruit(state) && !atelierStatus(state).ok) {
    const C = DATA.ATELIER.CONSTRUCTION;
    return { ok: false, raison: `L'Atelier : il faut ${Object.entries(C).map(([o, n]) => `${n} ${DATA.OBJETS[o].nom.toLowerCase()}`).join(' et ')} (ramasse-les sur la carte).` };
  }
  // (l'île est toute la ferme : rien ne se pose au-delà)
  if (!Number.isInteger(tile) || tile < 0 || tile >= T.LARGEUR * T.HAUTEUR) return { ok: false, raison: 'Hors de l\'île.' };
  // le même mur posé sur un mur : il se rehausse d'un bloc (jusqu'à HAUTEUR_MAX)
  if (s.mur && blocAt(state, tile) === sorte) {
    return hauteurMur(state, tile) < DATA.ATELIER.HAUTEUR_MAX ? { ok: true } : { ok: false, raison: `Ce mur est déjà haut de ${DATA.ATELIER.HAUTEUR_MAX} blocs.` };
  }
  // un bloc de silo posé sur une colonne du silo : elle se rehausse d'un bloc (jusqu'à SILO.HAUTEUR ; le silo bâti
  // s'agrandit en payant)
  if (s.silo && blocAt(state, tile) === sorte) {
    if (etatSilo(state).ok) return { ok: false, raison: SILO_BATI };
    const max = DATA.ATELIER.SILO.HAUTEUR;
    return hauteurSilo(state, tile) < max ? { ok: true } : { ok: false, raison: `Cette colonne du silo est déjà haute de ${max} blocs : rehausse l'autre.` };
  }
  // un mur posé : une fenêtre (ou une pierre d'angle, une porte) le remplace, la pièce reste close
  if (changeMur(blocAt(state, tile), sorte)) {
    return hauteurMur(state, tile) > 1 ? { ok: false, raison: 'Ce mur est rehaussé : reprends d\'abord ses blocs du dessus.' } : { ok: true };
  }
  if (s.unique && dejaPose(state, sorte)) return { ok: false, raison: `Il y a déjà un ${s.nom.toLowerCase()} sur l'île.` };
  if (s.appareil) {
    const r = starterBlock(state, s.appareil);
    if (r) return { ok: false, raison: r };
  }
  // ce qui s'accroche (un tableau sur un mur) : sans prendre de case
  if (s.sur === 'table') {
    if (!tableSous(state, tile)) return { ok: false, raison: `${s.nom} : à poser sur une table (ou un meuble qui a un dessus libre).` };
    if (blocDessus(state, tile)) return { ok: false, raison: 'Il y a déjà quelque chose dessus.' };
    return { ok: true };
  }
  if (s.sur) {
    const sous = sorteDe(s.sur), b = sorteDe(blocAt(state, tile));
    // (un tableau : sur un mur, quel qu'il soit)
    if (s.sur === 'mur' ? !(b && b.mur) : blocAt(state, tile) !== s.sur) return { ok: false, raison: `${s.nom} : à ${s.sur === 'mur' ? 'accrocher à un mur' : `poser sur ${sous ? sous.nom.toLowerCase() : s.sur}`}.` };
    if (blocDessus(state, tile)) return { ok: false, raison: 'Il y a déjà quelque chose dessus.' };
    // (un tableau : sur la face du mur, qu'on voit quand rien ne ferme sous lui)
    const dessous = s.sur === 'mur' && sorteDe(blocAt(state, tile + T.LARGEUR));
    if (dessous && dessous.ferme) return { ok: false, raison: `${s.nom} : sur un mur dont on voit la face (sans mur ni porte juste en dessous).` };
    // (un rosier grimpant : sur la face extérieure du mur, côté jardin : la case devant lui n'est dans aucune
    // pièce close ; et dehors seulement, sur un mur au sol)
    // (une guirlande lumineuse aussi : en haut de la façade, côté jardin)
    if ((s.grimpant || s.guirlande) && pieceDe(state, tile + T.LARGEUR)) return { ok: false, raison: `${s.nom} : sur la face extérieure d'un mur, côté jardin (pas dans une pièce).` };
    return { ok: true };
  }
  // un sol (le plancher) : sous les blocs, pas sous ce qui ferme une pièce
  if (s.sol) {
    if (solAt(state, tile) && !changeSol(solAt(state, tile), sorte)) return { ok: false, raison: `Il y a déjà ${solAt(state, tile) === sorte ? 'ce sol' : `ici : ${sorteDe(solAt(state, tile)).nom.toLowerCase()}`}${solAt(state, tile) === sorte ? ' ici' : ''}.` };
    const b = sorteDe(blocAt(state, tile));
    if (b && b.ferme) return { ok: false, raison: `${s.nom} : pas sous un mur, une porte ni l'Atelier.` };
  } else if (blocAt(state, tile)) return { ok: false, raison: 'Il y a déjà un bloc ici.' };
  else if (casesCouvertes(state).has(tile)) return { ok: false, raison: 'Un meuble occupe cette case.' };
  if (s.ferme && solAt(state, tile)) return { ok: false, raison: `Un ${sorteDe(solAt(state, tile)).nom.toLowerCase()} ici : reprends-le d'abord.` };
  if (arbreSurCase(state, tile) || foretSurCase(state, tile)) return { ok: false, raison: 'Un arbre pousse ici.' };
  if (massifSurCase(state, tile)) return { ok: false, raison: 'Des fleurs sont semées ici.' };
  if (s.massif && solAt(state, tile)) return { ok: false, raison: 'Les fleurs se sèment dans l\'herbe, pas sur un sol.' };
  // (rien ne pousse sur un chemin ni sur sa bordure, les 8 cases autour, où son bord déborde : docs/jeu.md § 8.2)
  if ((s.semis || s.arbre || s.massif) && auBordDuChemin(state, tile)) return { ok: false, raison: RIEN_AU_CHEMIN };
  // un arbre fruitier : loin des autres (son feuillage), à côté d'aucun bloc
  // (une graine d'arbre, la pomme de pin, le gland : n'importe quelle case d'herbe libre, dehors,
  // loin des autres arbres plantés)
  if ((s.arbre || s.semis) && (arbreProche(state, tile, DATA.ATELIER.ARBRE_ECART) || foretProche(state, tile, DATA.ATELIER.ARBRE_ECART))) return { ok: false, raison: 'Trop près d\'un autre arbre : laisse-lui de la place.' };
  // (une case sous un rocher ou un arbre de la carte : une fois cassé, abattu, elle se bâtit)
  const ch = T.LIGNES[Math.floor(tile / T.LARGEUR)][tile % T.LARGEUR];
  if (ch === 'o' && (rocherOuArbre(T, tile)) && !freedRockTiles(state).has(tile)) return { ok: false, raison: 'Un rocher ou un arbre occupe cette case : casse-le ou abats-le d\'abord.' };
  // (une case sous un buisson coupé : de l'herbe, tant qu'il est coupé ; il ne repousse pas sous ce qui est bâti)
  if (ch !== '#' && ch !== '+' && !(ch === 'o' && freedRockTiles(state).has(tile)) && !(ch === '.' && casesBuissonsCoupes(state).has(tile))) return { ok: false, raison: 'On ne bâtit que sur l\'herbe : pas sur les chemins, l\'eau, les arbres, les rochers ni les bâtiments.' };
  // (l'herbe haute : à faucher d'abord)
  if ((empriseMeuble(state, sorte, tile, sens) || [tile]).some((j) => herbesSur(state, j).length)) return { ok: false, raison: 'De l\'herbe haute pousse ici : fauche-la d\'abord (la faux).' };
  if (allPlots(state).some((p) => p.case === tile)) return { ok: false, raison: 'Une terre labourée : rebouche-la d\'abord.' };
  if (s.dedans && !dansPiece(state, tile)) return { ok: false, raison: `${s.nom} : à poser dans une pièce close (des murs tout autour, une porte, et au plus ${DATA.ATELIER.PIECE_MAX} cases dedans).` };
  // (dans une pièce close, un bloc « serre » — l'asperseur — se pose pourtant dans la Serre, sur une case de ses
  // parcelles rebouchée : pas dans le passage derrière ses portes)
  if (s.dehors && dansPiece(state, tile) && !(s.serre && serrePlaces(state).includes(tile))) {
    const B = blocsPoses(state), enSerre = s.serre && piecesCloses(state).some((q) => q.cases.includes(tile) && q.cases.some((j) => B[j] === 'bac_semis'));
    return { ok: false, raison: enSerre ? `${s.nom} : pas devant une porte de la Serre (le passage reste libre).` : `${s.nom} : à poser dehors (ou dans la Serre), pas dans une pièce close.` };
  }
  // (un mur qui couperait la pièce de l'escalier : l'étage perdrait ce qui est posé au-dessus. Seul un
  // bloc posé dans cette pièce peut la couper : ailleurs, la question ne se pose pas, et les pièces ne
  // sont pas recalculées pour chaque case que le mode Construire teste)
  if (s.ferme && etageEmprise(state).has(tile) && etageEnPeril(state, { ...blocsPoses(state), [tile]: sorte })) return { ok: false, raison: `${s.nom} : couperait la pièce sous l'étage, et l'étage perdrait ce qui y est posé. Reprends d'abord ces blocs de l'étage.` };
  // un bloc de silo au sol : à côté des colonnes déjà posées (un seul silo)
  if (s.silo) {
    const refus = refusSilo(state, tile);
    if (refus) return { ok: false, raison: refus };
  }
  // une maison ou un bâtiment : pas de bloc d'un autre genre (le premier posé décide)
  const p = !s.ferme && !s.sol && pieceDe(state, tile);
  const refus = p && refusGenre(state, sorte, p, empriseMeuble(state, sorte, tile, sens) || [tile]);
  if (refus) return { ok: false, raison: refus };
  // un meuble (ou un bloc) de plusieurs cases : toutes libres, dans la même pièce (dehors : de
  // l'herbe, hors de toute pièce)
  const cases = empriseMeuble(state, sorte, tile, sens);
  const mes = mesuresMeuble(sorte, sens);
  if (!cases || cases.length > 1) {
    const couv = casesCouvertes(state), labour = new Set(allPlots(state).map((q) => q.case));
    const herbe = (j) => { const ch = T.LIGNES[Math.floor(j / T.LARGEUR)][j % T.LARGEUR]; return ch === '#' || ch === '+'; };
    const libre = (j) => !blocAt(state, j) && !couv.has(j) && !labour.has(j);
    const ok = cases && (s.dehors ? cases.every((j) => libre(j) && herbe(j) && !dansPiece(state, j) && !herbesSur(state, j).length) : p && cases.every((j) => p.cases.includes(j) && libre(j)));
    if (!ok) return { ok: false, raison: `${s.nom} : il lui faut ${mes.largeur} × ${mes.hauteur} cases libres ${s.dehors ? 'sur l\'herbe' : 'dans la pièce'} (${mes.largeur > 1 ? 'vers la droite' : ''}${mes.largeur > 1 && mes.hauteur > 1 ? ' et ' : ''}${mes.hauteur > 1 ? 'vers le haut' : ''}).` };
  }
  return { ok: true };
}

// Déplacer un bloc posé (le mode Construire, js/ui/chantier.js) : celui de la case `de` (un meuble,
// une de ses cases) repris, puis reposé avec sa case d'ancrage sur `vers`. S'il ne tient pas là, il
// est reposé où il était, et rien n'a changé : { ok: false, raison }. Sinon { ok: true, sorte, de
// (son ancienne case d'ancrage), vers }.
export function deplacerBloc(state, de, vers) {
  const r = reprendreBloc(state, de, { deplacement: true });
  if (!r.ok) return r;
  // (il garde son sens et sa couleur ; un bac à fleurs, ce qui y pousse)
  const sens = r.sens || 0, v = r.variante || null;
  const remettre = (t) => { const p = poserBloc(state, r.sorte, t, sens, v); if (p.ok && r.plante) bacReplante(state, t, r.plante); return p; };
  if (r.case === vers) { remettre(r.case); return { ok: true, sorte: r.sorte, de: r.case, vers }; }
  const st = poseStatus(state, r.sorte, vers, sens);
  if (!st.ok) { remettre(r.case); return fail(st.raison); }
  const p = remettre(vers);
  if (!p.ok) { remettre(r.case); return p; }
  return { ok: true, sorte: r.sorte, de: r.case, vers };
}

// Le bloc de la case `de` tiendrait-il, ancré sur `vers` ? Sur une copie de la partie : rien ne
// change. { ok, raison, cases } (cases : celles qu'il couvrirait, pour l'aperçu).
export function deplacerStatus(state, de, vers) {
  const copie = structuredClone(state);
  const r = reprendreBloc(copie, de, { deplacement: true });
  oublierCoffreQuiBouge();
  if (!r.ok) return { ok: false, raison: r.error, cases: [vers] };
  const cases = empriseMeuble(copie, r.sorte, vers, r.sens || 0) || [vers];
  const st = poseStatus(copie, r.sorte, vers, r.sens || 0);
  return { ok: st.ok, raison: st.ok ? '' : st.raison, cases };
}

// Pose `sorte` sur `tile` (un meuble qui tourne : dans le sens `sens`) ; l'herbe haute des cases
// voisines qui déborde sur ce qui est bâti est foulée (fauchée, sans paille : foulerAutour).
export function poserBloc(state, sorte, tile, sens = 0, variante = null) {
  const r = poserLeBloc(state, sorte, tile, sens, variante);
  // (l'île : le bâtiment d'un projet du village est peut-être fini, js/engine/ile/projets.js)
  if (r && r.ok && estPartieIle(state)) verifierProjet(state);
  return r;
}
function poserLeBloc(state, sorte, tile, sens = 0, variante = null) {
  // (l'île : une graine plantée, pas un bloc posé ; js/engine/ile/graines.js)
  if (graineIle(state, sorteDe(sorte))) return planterLaGraine(state, sorte, tile);
  const tourne = tourneBloc(sorte);
  // (l'île : le port, son ponton et sa halle, à la place que choisit js/engine/ile/port-ile.js, vue avant la pose)
  const port = estPartieIle(state) && sorte === DATA.ILE.VILLAGE.PORT ? choisirPortIle(ileDeLaPartie(state), tile, libreIleBloque(state)) : null;
  const r = poser(state, sorte, tile, tourne ? sens : 0);
  if (r.ok) {
    // (le sens d'un meuble qui tourne ; un autre bloc n'en a pas)
    if (tourne) setSens(state, tile, sens); else if (state.sens) delete state.sens[tile];
    // (A-3 : sa couleur, s'il en a plusieurs)
    setVariante(state, tile, sorte, variante);
    if (varianteBloc(state, tile)) r.variante = varianteBloc(state, tile);
    foulerAutour(state, tile);
    degagerIle(state, tile);   // (l'île : ce qui y poussait sans bloquer s'en va)
    // (l'île : le port, son ponton et sa halle, à la place que choisit js/engine/ile/port-ile.js ; tout s'y dégage)
    if (port && port.d) {
      state.portIle = { case: tile, sens: port.sens, cote: port.cote };
      for (const t of port.d.cases) degagerIle(state, t);
      r.port = { sens: port.sens, cote: port.cote };
    }
    noter('pose', { sorte });
  }
  return r;
}

// Une case de l'île où bâtir (sans bloc, sol, meuble qui la couvre, ni terre labourée) ; …Bloque : et sans ce qui
// y pousse en bloquant (un arbre, un buisson, un rocher). Le port y cherche sa place (js/engine/ile/port-ile.js).
const libreIle = (state) => (t) => !blocAt(state, t) && !solAt(state, t) && !casesCouvertes(state).has(t) && !allPlots(state).some((p) => p.case === t);
function libreIleBloque(state) {
  const ile = ileDeLaPartie(state), l = libreIle(state);
  return (t) => !ile.bloque[t] && l(t);
}

// Une graine de l'île (son bloc) : une des siennes, ou le gland, la pomme de pin d'avant plantés sur l'île.
const graineIle = (state, s) => !!s && (!!s.ileGraine || (!!s.semis && estPartieIle(state) && graineDeLIle(s.objet)));

// Planter la graine `sorte` en `tile` (l'île) : la graine quitte l'inventaire, l'île la fait pousser.
function planterLaGraine(state, sorte, tile) {
  const st = poseStatus(state, sorte, tile);
  if (!st.ok) return fail(st.raison);
  const s = sorteDe(sorte), ile = ileDeLaPartie(state);
  const r = planterGraineIle(ile, tile, planteSemee(ile, tile, s.objet, state.day), s.objet, state.day);
  if (!r.ok) return fail(r.raison);
  takeItem(state, s.objet, 1);
  noter('pose', { sorte });
  return { ok: true, sorte, case: tile, plantee: true };
}

function poser(state, sorte, tile, sens = 0) {
  const st = poseStatus(state, sorte, tile, sens);
  if (!st.ok) return fail(st.raison);
  const s = sorteDe(sorte);
  const ancien = blocAt(state, tile);
  if (s.objet) takeItem(state, s.objet, 1);
  if (sorte === 'atelier' && !atelierConstruit(state)) buildAtelier(state);   // (ses matériaux quittent l'inventaire)
  if (s.mur && ancien === sorte) {
    setHauteur(state, tile, hauteurMur(state, tile) + 1);
    majPoulailler(state);
    return { ok: true, sorte, case: tile, hauteur: hauteurMur(state, tile) };
  }
  if (s.silo && ancien === sorte) {
    setHauteur(state, tile, hauteurSilo(state, tile) + 1);
    majPoulailler(state);
    return { ok: true, sorte, case: tile, hauteur: hauteurSilo(state, tile) };
  }
  if (changeMur(ancien, sorte)) {
    const dans = fenetresPosees(state)[tile];
    // une fenêtre dans un mur plein : il reste autour d'elle
    if (s.fenetre && murPlein(ancien)) {
      setFenetre(state, tile, ancien);
      state.blocs[tile] = sorte;
      return { ok: true, sorte, case: tile, perce: ancien };
    }
    addItem(state, sorteDe(ancien).objet, 1);
    // (une fenêtre d'un autre modèle : dans le même mur ; un mur, une porte à la place d'une
    // fenêtre : son mur revient aussi)
    if (dans && !(s.fenetre && estFenetre(ancien))) {
      addItem(state, sorteDe(dans).objet, 1);
      setFenetre(state, tile, null);
    }
    state.blocs[tile] = sorte;
    return { ok: true, sorte, case: tile, remplace: ancien };
  }
  // une graine d'arbre : plantée dans le sol, elle n'est pas un bloc ; un arbre y poussera
  if (s.semis) {
    const a = planterGraine(state, s.semis, tile);
    majPoulailler(state);
    return { ok: true, sorte, case: tile, arbre: a.id };
  }
  // une graine de fleur : semée dans l'herbe, un massif y pousse (massifs.js)
  if (s.massif) {
    semerMassif(state, tile, s.massif);
    return { ok: true, sorte, case: tile, massif: s.massif };
  }
  // un arbre fruitier : planté dans le sol, il n'est pas un bloc (orchard.js)
  if (s.arbre) {
    const tree = planterArbre(state, s.arbre, tile);
    majPoulailler(state);
    return { ok: true, sorte, case: tile, arbre: tree.id };
  }
  if (s.sur) {
    if (!state.blocsDessus || typeof state.blocsDessus !== 'object') state.blocsDessus = {};
    state.blocsDessus[tile] = sorte;
  } else if (s.sol) {
    if (!state.sols || typeof state.sols !== 'object') state.sols = {};
    const avant = state.sols[tile];
    if (changeSol(avant, sorte)) {
      addItem(state, sorteDe(avant).objet, 1);
      state.sols[tile] = sorte;
      return { ok: true, sorte, case: tile, remplace: avant };
    }
    state.sols[tile] = sorte;
  } else {
    if (!state.blocs || typeof state.blocs !== 'object') state.blocs = {};
    state.blocs[tile] = sorte;
    setFenetre(state, tile, null);
  }
  // le panneau, la batterie : l'appareil est là (étape 5b-2)
  if (s.appareil) installStarter(state, s.appareil);
  // une ruche : vide, elle commence à se remplir (js/engine/ruches.js)
  if (s.ruche) ruchePosee(state, tile);
  // un tonnelet : vide (js/engine/tonnelets.js)
  if (s.tonnelet) tonneletPose(state, tile);
  // un bac à compost : vide (js/engine/compost.js)
  if (s.compost) compostPose(state, tile);
  // le réfrigérateur : construit, la famille y mange (la boîte revient dans l'inventaire)
  if (s.frigo) openFridge(state);
  // un coffre : vide, ou celui qu'on déplace, son contenu avec lui (F22 : js/engine/inventory.js)
  if (s.coffre) coffrePose(state, tile, !!s.construction);
  // le bloc clé d'un bâtiment (le nichoir : le Poulailler ; la mangeoire : l'Étable , le bac à semis : la Serre) : le bâtiment est construit
  if (s.batiment) ouvrirBatiment(state, s.batiment);
  // un four, une cuisinière : la station est là (étape 5b, la maison) ; la meule : le Moulin
  // quand sa tour est bâtie (majMoulin)
  if (s.station && s.station !== 'moulin' && state.stations[s.station]) openStation(state, s.station);
  majPoulailler(state);
  rangerEtage(state);   // (un mur qui coupe la pièce de l'escalier : l'étage rétrécit)
  return { ok: true, sorte, case: tile };
}

// Reprend le bloc de `tile` : son objet revient dans l'inventaire (l'Atelier redevient à
// poser). Une paillasse d'une pièce qui s'ouvre reste là, mais on n'y dort plus. Ce qui est
// posé dessus d'abord (un tableau), puis le bloc, puis le sol (le plancher).
export function reprendreBloc(state, tile, opts) {
  // (une case couverte par un meuble, un bloc large : lui)
  if (!blocDessus(state, tile) && !blocAt(state, tile) && casesCouvertes(state).has(tile)) tile = casesCouvertes(state).get(tile);
  const dessus = blocDessus(state, tile), bloc = blocAt(state, tile);
  const sorte = dessus || bloc || solAt(state, tile);
  if (!sorte) return fail('Il n\'y a pas de bloc ici.');
  // (une table : ce qui est posé dessus d'abord)
  if (!dessus && bloc && sorteDe(bloc) && sorteDe(bloc).plateau && objetsSurTable(state, tile).length) return fail(`${sorteDe(bloc).nom} : reprends d'abord ce qui est posé dessus.`);
  // un mur rehaussé, une colonne du silo : le bloc du dessus d'abord
  // (au-dessus d'une fenêtre ou d'une porte : un bloc de la matière posée au-dessus)
  if (!dessus && bloc && hauteurEmpilee(state, tile) > 1) {
    // (une fenêtre de l'étage percée dans ce haut : elle d'abord, à l'étage — etage.js fenetresHautes)
    const hh = hauteurEmpilee(state, tile);
    if (hh >= 2 && fenetresHautes(state, hh - 1)[tile]) return fail(`Une fenêtre ${hh === 2 ? 'de l\'étage' : `du niveau ${hh - 1}`} est percée dans le haut de ce mur : reprends-la d'abord, à ce niveau.`);
    const haut = rehaussesPosees(state)[tile] || bloc;
    setHauteur(state, tile, hauteurEmpilee(state, tile) - 1);
    addItem(state, sorteDe(haut).objet, 1);
    majPoulailler(state);
    rangerEtage(state);   // (la pièce du niveau 1 qui s'ouvre : ses sols reviennent)
    return { ok: true, sorte: haut, case: tile, hauteur: hauteurEmpilee(state, tile) };
  }
  // une fenêtre percée dans un mur : elle revient, le mur reste (la pièce reste close)
  if (!dessus && estFenetre(bloc) && fenetresPosees(state)[tile]) {
    const mur = fenetresPosees(state)[tile];
    state.blocs[tile] = mur;
    setFenetre(state, tile, null);
    addItem(state, sorteDe(bloc).objet, 1);
    majPoulailler(state);
    return { ok: true, sorte: bloc, case: tile, reste: mur };
  }
  // (la colonne du silo du milieu : elle le couperait en deux)
  if (!dessus && estSilo(bloc)) {
    const W = farmTerrain(state).LARGEUR, r = Math.floor(tile / W);
    const voisin = (k) => estSilo(blocAt(state, k)) && Math.floor(k / W) === r;
    if (voisin(tile - 1) && voisin(tile + 1)) return fail('Cette colonne couperait le silo en deux : reprends d\'abord une colonne d\'un bout.');
  }
  // un mur ou une porte entre une maison et un bâtiment (ou deux bâtiments) : il reste
  if (!dessus && bloc && sorteDe(bloc).ferme && !(opts && opts.force)) {
    // (seul un mur qui touche une pièce close peut, retiré, en réunir deux ; seul un mur qui borde la
    // pièce de l'escalier peut l'ouvrir : ailleurs, les pièces ne sont pas recalculées pour le savoir)
    const W = farmTerrain(state).LARGEUR, dansUne = new Set();
    for (const p of piecesCloses(state)) for (const t of p.cases) dansUne.add(t);
    const touche = [tile - 1, tile + 1, tile - W, tile + W].some((j) => dansUne.has(j));
    const melange = touche ? melangeSansMur(state, tile) : null;
    if (melange) return fail(melange);
    // un mur (une porte) qui porte l'étage : retiré, la pièce de l'escalier s'ouvrirait et ce qui
    // est posé à l'étage tomberait ; il reste
    const { [tile]: _ote, ...reste } = blocsPoses(state);
    if (etageEmprise(state).has(tile) && etageEnPeril(state, reste)) return fail(`${sorteDe(bloc).nom} : il porte l'étage. Reprends d'abord ce qui est posé à l'étage au-dessus.`);
  }
  // (un coffre qui contient quelque chose : on le vide d'abord ; déplacé, il emporte son contenu)
  // (F23 lot C : le coffre de la maison d'un villageois est à lui)
  if (!dessus && bloc && sorteDe(bloc).coffre && state.coffres && state.coffres[tile] && typeof state.coffres[tile].a === 'string') return fail('Ce coffre est celui d\'un villageois : il y range ses affaires.');
  // (un meuble qu'un villageois a acheté et posé chez lui est à lui, tant qu'il est là : coffre-maison.js)
  const aQui = !dessus && bloc && state.meublesVillageois && state.meublesVillageois[tile];
  if (aQui && Array.isArray(state.villageois) && state.villageois.some((v) => v && v.id === aQui)) return fail('Ce meuble est celui d\'un villageois : il l\'a acheté pour sa maison.');
  if (!dessus && bloc && sorteDe(bloc).coffre && !(opts && opts.deplacement) && coffreNonVide(state, tile)) return fail('Ce coffre n\'est pas vide : reprends d\'abord ce qu\'il contient (touche-le pour ouvrir sa fenêtre).');
  const sens = !dessus && bloc ? sensBloc(state, tile) : 0;
  const variante = !dessus && bloc ? varianteBloc(state, tile) : null;
  if (dessus) delete state.blocsDessus[tile];
  else if (bloc) { delete state.blocs[tile]; setHauteur(state, tile, 1); setFenetre(state, tile, null); if (state.sens) delete state.sens[tile]; if (state.teintes) delete state.teintes[tile]; }
  else if (state.sols && state.sols[tile]) delete state.sols[tile];
  const s = sorteDe(sorte);
  if (s && s.appareil) removeStarter(state, s.appareil);
  // (une ruche pleine : son miel vient avec elle)
  if (s && s.ruche) rucheReprise(state, tile);
  // (un tonnelet : ce qu'il contient revient, fini ou non, js/engine/tonnelets.js)
  if (s && s.tonnelet) tonneletRepris(state, tile);
  // (un bac à compost : ses engrais reviennent, js/engine/compost.js)
  if (s && s.compost) compostRepris(state, tile);
  if (s && s.coffre && !dessus) coffreRepris(state, tile, !!(opts && opts.deplacement));
  // (un bac à fleurs : ce qui y pousse s'en va avec lui, js/engine/bacs.js ; déplacé, il le garde)
  const plante = s && s.bac ? bacRepris(state, tile) : null;
  // (une botteleuse : les fibres qu'elle a reçues reviennent, js/engine/botteleuse.js)
  if (s && s.botteleuse === 'machine') botteleuseReprise(state, tile);
  // (un distributeur de grain : son blé revient, js/engine/distributeur.js)
  if (s && s.distributeur === 'machine') distributeurReprise(state, tile);
  // (un bloc d'une chaîne de production : une chaîne défaite rend ce qu'elle avait reçu, js/engine/chaines.js)
  if (s && (s.chaine || s.botteleuse)) chainesReprise(state);
  // (la boîte à nourriture, le réfrigérateur : ce qu'ils contiennent revient dans l'inventaire)
  if (s && s.boite && !sortePosee(state, sorte)) viderBoite(state);
  if (s && s.frigo && !sortePosee(state, sorte)) closeFridge(state);
  if (s && s.batiment && state[s.batiment] && !['poulailler', 'paturage'].includes(s.batiment)) state[s.batiment].construit = false;
  if (s && s.objet) addItem(state, s.objet, 1);
  // la station s'en va avec lui (s'il n'y en a pas une autre posée)
  if (s && s.station && s.station !== 'moulin' && state.stations[s.station] && !sortePosee(state, sorte)) state.stations[s.station].construit = false;
  majPoulailler(state);
  rangerEtage(state);   // (l'escalier repris, la pièce ouverte : l'étage s'en va)
  return { ok: true, sorte, case: tile, ...(sens ? { sens } : {}), ...(variante ? { variante } : {}), ...(plante ? { plante } : {}) };
}

// Pourquoi le bloc `sorte` (posé en `tile`) ne tourne pas : un tableau suit le mur où il est accroché ;
// le reste (un mur, une porte, un bloc de la ferme) n'est pas un meuble. (A-1 : tout meuble tourne.)
export function raisonFixe(state, tile, sorte) {
  const dessus = sorteDe(blocsDessusPoses(state)[tile]);
  if (dessus && dessus.sur === 'mur') return `${dessus.nom} : accroché au mur, il suit le mur.`;
  const s = sorteDe(sorte);
  if (s && s.sur === 'mur') return `${s.nom} : accroché au mur, il suit le mur.`;
  return `${s ? s.nom : 'Ce bloc'} : seuls les meubles se tournent.`;
}

// Tourner d'un quart de tour (dans le sens des aiguilles d'une montre : de face, vers la gauche, de dos,
// vers la droite… ; `pas` : -1 pour l'autre sens) le meuble de la case `tile` (une de ses cases). Un
// meuble qui ne tient pas dans le sens suivant (son emprise tournée bute sur un mur, un autre meuble) passe
// au sens d'après ; aucun ne tient : il reste comme il est. → { ok, sorte, case, sens } ou un refus.
export function tournerBloc(state, tile, pas = 1) {
  if (!blocAt(state, tile) && casesCouvertes(state).has(tile)) tile = casesCouvertes(state).get(tile);
  const sorte = blocAt(state, tile);
  if (!sorte) return fail('Il n\'y a pas de meuble ici.');
  const tourne = tourneBloc(sorte);
  if (!tourne) return fail(raisonFixe(state, tile, sorte));
  const avant = sensBloc(state, tile);
  // (un meuble rond, ou d'une case : son emprise ne change pas, il tourne sur place)
  const { largeur, hauteur } = mesuresMeuble(sorte, 0);
  // (une table qui change d'emprise en tournant : ce qui est posé dessus d'abord)
  if (tourne !== 'symetrique' && (largeur > 1 || hauteur > 1) && objetsSurTable(state, tile).length) return fail(`${sorteDe(sorte).nom} : reprends d'abord ce qui est posé dessus pour la tourner.`);
  for (let k = 1; k <= 3; k++) {
    const sens = (((avant + k * (pas < 0 ? 1 : 3)) % 4) + 4) % 4;
    if (tourne === 'symetrique' || (largeur === 1 && hauteur === 1) || sens % 2 === avant % 2) {
      setSens(state, tile, sens);
      return { ok: true, sorte, case: tile, sens };
    }
    // (l'emprise change : reprise, puis reposée dans ce sens si elle tient)
    const copie = structuredClone(state);
    const r = reprendreBloc(copie, tile);
    if (!r.ok) return r;
    if (!poseStatus(copie, sorte, tile, sens).ok) continue;
    const v = varianteBloc(state, tile);
    reprendreBloc(state, tile);
    const p = poserBloc(state, sorte, tile, sens, v);
    if (p.ok) return { ok: true, sorte, case: tile, sens };
    poserBloc(state, sorte, tile, avant, v);
    return p;
  }
  return fail(`${sorteDe(sorte).nom} : pas la place de le tourner ici.`);
}

/* ---------- le Poulailler et l'Étable de la ferme générée : une enceinte, un bloc clé, un enclos ---------- */

// Le Poulailler (le nichoir) et l'Étable (la mangeoire) sont là quand tout y est :
//   - une enceinte de murs (une pièce close) où le bloc clé est posé ;
//   - une porte de l'enceinte qui donne sur l'extérieur ;
//   - un enclos : une étendue close de barrières (elle peut s'appuyer sur les murs de
//     l'enceinte), reliée à l'enceinte par une autre de ses portes ;
//   - une case libre au moins, dans l'enceinte (hors bloc clé) et dans l'enclos.
// Une place par case libre de l'enceinte et de l'enclos : places = le plus petit des deux (une
// poule, un mouton : une place ; une vache : PATURAGE.PLACES_PAR_VACHE). Le Poulailler le borne
// aussi par son niveau (coopCapacity), l'Étable par ses places achetées (stablePlaces).
// etatEnclos(state, cle) → { ok, conditions: [{ id, texte, ok }], piece, enclos (leurs cases),
// porteDehors, porteEnclos, libresPiece, libresEnclos (cases), places }.
// L'Écurie (le râtelier, js/engine/cheval.js) n'a pas d'enclos : le cheval vit dans l'enceinte,
// qui veut CHEVAL.PLACES cases libres (hors râtelier) ; places : ses cases libres.
const ENCLOS = {
  nichoir: { batiment: 'poulailler', bloc: 'Un nichoir', bete: 'poule', horsCle: 'hors nichoir' },
  mangeoire: { batiment: 'paturage', bloc: 'Une mangeoire', bete: 'place (un mouton : 1, une vache : {vache})', horsCle: 'hors mangeoire' },
  ratelier: { batiment: 'ecurie', bloc: 'Un râtelier', sansEnclos: true },
};
function conditionsEnclos(cle) {
  const d = ENCLOS[cle];
  if (d.sansEnclos) {
    return [
      ['enceinte', 'Une enceinte de murs (une pièce close)'],
      ['cle', `${d.bloc} dans l'enceinte`],
      ['dehors', 'Une porte de l\'enceinte qui donne sur l\'extérieur'],
      ['place', `${DATA.CHEVAL.PLACES} cases libres dans l'enceinte (hors râtelier)`],
    ];
  }
  return [
    ['enceinte', 'Une enceinte de murs (une pièce close)'],
    ['cle', `${d.bloc} dans l'enceinte`],
    ['dehors', 'Une porte de l\'enceinte qui donne sur l\'extérieur'],
    ['enclos', 'Un enclos de barrières, relié à l\'enceinte par une autre porte'],
    ['place', `Une case libre par ${d.bete.replace('{vache}', DATA.PATURAGE.PLACES_PAR_VACHE)}, dans l'enceinte (${d.horsCle}) et dans l'enclos`],
  ];
}

const enclosCache = new Map();

// Une barrière, de toute couleur (data/recipes.json : « cloture »).
export function estCloture(sorte) {
  const s = sorteDe(sorte);
  return !!(s && s.cloture);
}

// L'étendue d'herbe atteinte depuis `depart` sans passer un mur, une porte, l'Atelier ou une
// barrière : { cases, close (elle ne touche ni le bord ni ne dépasse ENCLOS_MAX), barriere (une
// barrière la borde) }.
function etendue(state, depart) {
  const B = blocsPoses(state), T = farmTerrain(state), W = T.LARGEUR, H = T.HAUTEUR, max = DATA.ATELIER.ENCLOS_MAX;
  const arret = (t) => { const s = sorteDe(B[t]); return !!(s && (s.ferme || s.cloture)); };
  const vus = new Set([depart]), pile = [depart], cases = [];
  let close = true, barriere = false;
  while (pile.length) {
    const i = pile.pop(), c = i % W, r = Math.floor(i / W);
    cases.push(i);
    if (c === 0 || r === 0 || c === W - 1 || r === H - 1 || cases.length > max) { close = false; break; }
    for (const j of [i - 1, i + 1, i - W, i + W]) {
      if (arret(j)) { if (estCloture(B[j])) barriere = true; continue; }
      if (!vus.has(j)) { vus.add(j); pile.push(j); }
    }
  }
  return { cases, close, barriere };
}

export function etatEnclos(state, sorteCle) {
  // (dans un lot : une seule fois par enclos, sans refaire le texte de tous les blocs, enLot)
  return memoLot(state, 'enclos:' + sorteCle, () => etatEnclosGarde(state, sorteCle));
}
function etatEnclosGarde(state, sorteCle) {
  const B = blocsPoses(state);
  const cle = farmSeed(state) + ':' + cleDesBlocs(state) + ':' + (state.verger ? state.verger.arbres.map((a) => a.case).join(',') : '');
  const vu = enclosCache.get(sorteCle);
  if (vu && vu.cle === cle) return vu.etat;
  const T = farmTerrain(state), W = T.LARGEUR;
  const ok = {}, e = { ok: false, piece: null, enclos: null, porteDehors: null, porteEnclos: null, libresPiece: [], libresEnclos: [], places: 0 };
  const nid = Object.keys(B).map(Number).find((t) => B[t] === sorteCle);
  const pieces = piecesCloses(state);
  const p = nid === undefined ? null : pieces.find((q) => q.cases.includes(nid)) || null;
  ok.cle = nid !== undefined && !!p;
  ok.enceinte = !!p;
  if (p) {
    e.piece = p.cases;
    // chaque porte : la case de l'autre côté (hors de l'enceinte) ; un enclos, ou le dehors
    // (bouchee : une porte qui donne sur une barrière ; ouvert : des barrières, mais l'étendue
    // rejoint le dehors ; pour dire pourquoi il n'y a pas d'enclos)
    let bouchee = false, ouvert = 0;
    for (const d of p.portes) {
      const o = [d - 1, d + 1, d - W, d + W].find((j) => !p.cases.includes(j) && !(sorteDe(B[j]) && (sorteDe(B[j]).ferme || sorteDe(B[j]).cloture)));
      if (o === undefined) { bouchee = bouchee || [d - 1, d + 1, d - W, d + W].some((j) => estCloture(B[j])); continue; }
      if (pieces.some((q) => q !== p && q.cases.includes(o))) continue;
      const x = etendue(state, o);
      if (x.close && x.barriere) { if (!e.enclos || x.cases.length > e.enclos.length) { e.enclos = x.cases; e.porteEnclos = d; } } else if (!x.close) {
        if (x.barriere) ouvert += 1;
        if (e.porteDehors === null) e.porteDehors = d;
      }
    }
    if (!e.enclos) {
      e.pourquoi = bouchee ? 'une porte donne sur une barrière : laisse devant elle une case libre, dans l\'enclos'
        : p.portes.length < 2 ? 'il faut une deuxième porte dans l\'enceinte, qui donne dans l\'enclos'
          : ouvert ? `l'enclos n'est pas fermé : une ouverture (entre deux barrières, ou entre une barrière et un mur) le relie au dehors, ou il dépasse ${DATA.ATELIER.ENCLOS_MAX} cases`
            : 'des barrières tout autour de la case devant une porte, jointes aux murs';
    }
    const arbres = new Set(state.verger ? state.verger.arbres.map((a) => a.case) : []);
    const herbe = (t) => { const ch = T.LIGNES[Math.floor(t / W)][t % W]; return ch === '#' || ch === '+'; };
    const couv = casesCouvertes(state);   // (la mangeoire à grain : ses deux cases)
    e.libresPiece = p.cases.filter((t) => !B[t] && !couv.has(t));
    e.libresEnclos = (e.enclos || []).filter((t) => !B[t] && !couv.has(t) && herbe(t) && !arbres.has(t));
    e.places = ENCLOS[sorteCle].sansEnclos ? e.libresPiece.length : e.enclos ? Math.min(e.libresPiece.length, e.libresEnclos.length) : 0;
  }
  ok.dehors = e.porteDehors !== null;
  ok.enclos = !!e.enclos;
  ok.place = ENCLOS[sorteCle].sansEnclos ? e.places >= DATA.CHEVAL.PLACES : e.places > 0;
  e.conditions = conditionsEnclos(sorteCle).map(([id, texte]) => ({ id, texte: id === 'enclos' && p && !ok[id] && e.pourquoi ? `${texte} (${e.pourquoi})` : texte, ok: !!ok[id] }));
  e.ok = e.conditions.every((c) => c.ok);
  enclosCache.set(sorteCle, { cle, etat: e });
  return e;
}

export function etatPoulailler(state) {
  return etatEnclos(state, 'nichoir');
}

export function etatEtable(state) {
  return etatEnclos(state, 'mangeoire');
}

// L'Écurie du cheval (js/engine/cheval.js) : son enceinte, son râtelier, sa porte sur le dehors.
export function etatEcurie(state) {
  return etatEnclos(state, 'ratelier');
}

// Le Poulailler et l'Étable existent quand tout y est (etatEnclos) ; ils gardent leur niveau,
// leurs places et leurs bêtes quand ils ne le sont plus. Appelée après chaque bloc posé ou repris.
export function majPoulailler(state) {
  if (state.poulailler) {
    const e = etatPoulailler(state);
    state.poulailler.construit = e.ok;
    if (e.ok && !state.poulailler.niveau) state.poulailler.niveau = 1;
  }
  if (state.paturage) {
    const e = etatEtable(state);
    state.paturage.construit = e.ok;
    if (e.ok && !state.paturage.places) state.paturage.places = DATA.PATURAGE.PLACES_DEPART;
  }
  majMoulin(state);
  majSilo(state);
  majSerre(state);
}

// Une parcelle du potager sur une case de la Serre bâtie (labourée avant que sa pièce soit la Serre) y devient
// une parcelle de la Serre, avec ce qui y pousse : sur la carte, un bac en planches comme ses voisines (et non de
// la terre nue, que les cadres des bacs voisins entouraient). Une case qui a déjà sa parcelle de la Serre garde
// celle-ci (la parcelle du potager, vide, s'en va ; plantée, elle cède sa culture à une parcelle de la Serre vide).
export function majSerre(state) {
  const g = state.serre, P = state.potager;
  if (!g || !g.construit || !P || !Array.isArray(P.parcelles) || !state.carte) return;
  const places = new Set(serrePlaces(state));
  if (!P.parcelles.some((p) => places.has(p.case))) return;
  if (!Array.isArray(g.parcelles)) g.parcelles = [];
  const lieu = DATA.SERRE.LIEU, re = new RegExp(`^${lieu}-(\\d+)$`);
  let n = g.parcelles.reduce((m, p) => { const k = re.exec(p.id); return k ? Math.max(m, Number(k[1])) : m; }, 0);
  P.parcelles = P.parcelles.filter((p) => {
    if (!places.has(p.case)) return true;
    const deja = g.parcelles.find((q) => q.case === p.case);
    if (!deja) { n += 1; g.parcelles.push({ ...p, id: `${lieu}-${n}`, lieu }); return false; }
    if (!p.culture) return false;
    if (!deja.culture) { Object.assign(deja, { ...p, id: deja.id, lieu }); return false; }
    return true;   // (les deux plantées : celle du potager reste jusqu'à sa récolte)
  });
  g.parcelles.sort((a, b) => a.case - b.case);
}

/* ---------- le Moulin de la ferme générée : une tour et sa meule (version 1.25) ---------- */

// Le Moulin est là quand :
//   - la meule est posée dans une pièce close ;
//   - elle est au centre de la pièce (la case du milieu de ses cases, en largeur et en hauteur ;
//     l'une des deux du milieu quand le côté est pair) ;
//   - tous les murs de la pièce (les blocs `mur` qui la bordent, ses huit voisines ; pas les
//     portes) ont MOULIN.HAUTEUR blocs de haut.
// etatMoulin(state) → { ok, conditions: [{ id, texte, ok }], piece, meule, bornes: { c0, c1, r0, r1 }
// (les cases de la pièce), murs: { hauts, total } }.
export function etatMoulin(state) {
  const H = DATA.ATELIER.MOULIN.HAUTEUR;
  const B = blocsPoses(state), W = farmTerrain(state).LARGEUR;
  const meule = Object.keys(B).map(Number).find((t) => B[t] === 'meule');
  const piece = meule !== undefined ? pieceDe(state, meule) : null;
  let centre = false, bornes = null, hauts = 0, total = 0, murs = new Set();
  if (piece) {
    const cs = piece.cases.map((t) => t % W), rs = piece.cases.map((t) => Math.floor(t / W));
    bornes = { c0: Math.min(...cs), c1: Math.max(...cs), r0: Math.min(...rs), r1: Math.max(...rs) };
    const mil = (a, b) => [Math.floor((a + b) / 2), Math.ceil((a + b) / 2)];
    centre = mil(bornes.c0, bornes.c1).includes(meule % W) && mil(bornes.r0, bornes.r1).includes(Math.floor(meule / W));
    for (const t of piece.cases) {
      const c = t % W;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (c + dx < 0 || c + dx >= W) continue;
          const j = t + dy * W + dx, s = sorteDe(B[j]);
          if (s && s.mur) murs.add(j);
        }
      }
    }
    total = murs.size;
    hauts = [...murs].filter((j) => hauteurMur(state, j) >= H).length;
  }
  const conditions = [
    { id: 'meule', texte: 'Une meule dans une pièce close (des murs tout autour, et une porte)', ok: !!piece },
    { id: 'centre', texte: 'La meule au centre de la pièce', ok: centre },
    { id: 'hauteur', texte: `Les murs de la pièce hauts de ${H} blocs (${hauts} / ${total}) : en mode Construire, choisis le niveau 1 puis 2 et touche les murs pour les rehausser${total > hauts && hauts > 0 ? ` ; ${manquants(state, murs, H)}` : ''}`, ok: !!piece && total > 0 && hauts === total },
  ];
  return { ok: conditions.every((c) => c.ok), conditions, piece, meule: meule === undefined ? null : meule, bornes, murs: { hauts, total } };
}

// Les murs de la tour encore trop bas, dits pour les trouver (vu de 3/4, les blocs de leurs
// voisins les cachent) : leur côté et leur hauteur.
function manquants(state, murs, H) {
  const W = farmTerrain(state).LARGEUR, liste = [...murs].filter((j) => hauteurMur(state, j) < H);
  const cs = [...murs].map((t) => t % W), rs = [...murs].map((t) => Math.floor(t / W));
  const c0 = Math.min(...cs), c1 = Math.max(...cs), r0 = Math.min(...rs), r1 = Math.max(...rs);
  const cote = (t) => { const c = t % W, r = Math.floor(t / W); return r === r0 ? 'au fond' : r === r1 ? 'en façade' : c === c0 ? 'à gauche' : c === c1 ? 'à droite' : 'dedans'; };
  const parCote = {};
  for (const t of liste) { const k = `${cote(t)} (${hauteurMur(state, t)} bloc${hauteurMur(state, t) > 1 ? 's' : ''})`; parCote[k] = (parCote[k] || 0) + 1; }
  return `à rehausser : ${Object.entries(parCote).map(([k, n]) => `${n} ${k}`).join(', ')} — marqués en rouge aux niveaux 1 et 2`;
}

// Le Moulin existe quand sa tour est bâtie (etatMoulin) : la station moulin (son appareil, ses
// moutures) suit. Appelée après chaque bloc posé ou repris.
export function majMoulin(state) {
  if (!state.stations || !state.stations.moulin) return;
  const ok = etatMoulin(state).ok;
  if (ok && !state.stations.moulin.construit) openStation(state, 'moulin');
  else if (!ok) state.stations.moulin.construit = false;
}

/* ---------- le Silo de la ferme générée : des blocs de silo empilés ---------- */

// Les blocs de silo (fabriqués à l'Atelier une fois le Silo débloqué) se posent dehors, en
// colonnes jointives sur une même rangée de la carte : un bloc posé sur un autre rehausse sa
// colonne (jusqu'à SILO.HAUTEUR). Le Silo est là quand au moins SILO.LARGEUR colonnes
// sont hautes d'au moins SILO.HAUTEUR blocs : leurs blocs deviennent un silo en bois
// (js/carte/ferme/silo.js). Un seul silo ; sa capacité est celle de son niveau (DATA.SILO.CAPACITE), qu'on
// monte en payant (animals.js, upgradeSilo) : plus un bloc à rajouter. Repris puis reposé, il garde son niveau.
const SILO_BATI = 'Le Silo est bâti : pour l\'agrandir, paie son niveau suivant dans sa fenêtre (un appui sur lui).';

const estSilo = (sorte) => !!(sorteDe(sorte) && sorteDe(sorte).silo);

// Les cases des blocs de silo posés (les colonnes), de gauche à droite.
export function casesSilo(state) {
  const B = blocsPoses(state);
  return Object.keys(B).map(Number).filter((t) => estSilo(B[t])).sort((a, b) => a - b);
}

// La hauteur de la colonne de silo de `tile` (en blocs), 0 sans bloc de silo.
export function hauteurSilo(state, tile) {
  if (!estSilo(blocAt(state, tile))) return 0;
  const h = state.hauteurs && Number(state.hauteurs[tile]);
  return h > 1 ? Math.min(h, DATA.ATELIER.SILO.HAUTEUR_MAX) : 1;
}

// La hauteur d'un bloc qui s'empile (un mur, une colonne de silo), 0 sinon.
const hauteurEmpilee = (state, tile) => hauteurPile(state, tile) || hauteurSilo(state, tile);

// Un bloc de silo posé au sol en `tile` : pas d'autre silo ailleurs, la même rangée, à côté
// d'une colonne déjà là (ou le premier). Renvoie la raison d'un refus, ou ''.
function refusSilo(state, tile) {
  const cases = casesSilo(state);
  if (!cases.length) return '';
  if (etatSilo(state).ok) return SILO_BATI;
  const W = farmTerrain(state).LARGEUR, r = Math.floor(tile / W);
  const voisin = (k) => cases.includes(k) && Math.floor(k / W) === r;
  return voisin(tile - 1) || voisin(tile + 1) ? '' : 'Un seul silo sur l\'île : pose ce bloc juste à côté de ses colonnes (sur la même rangée), ou sur l\'une d\'elles pour la rehausser.';
}

// Ce qu'il faut pour que le Silo soit là, et ce qu'il est. Une colonne haute d'au moins
// SILO.HAUTEUR blocs est « pleine » : elle fait partie du silo ; plus basse, elle est en
// construction (ses blocs ne comptent pas encore). etatSilo(state) → { ok, conditions: [{ id,
// texte, ok }], cases (les colonnes, de gauche à droite), hauteurs, pleines (les cases des
// colonnes pleines), largeur, blocs (ceux des colonnes pleines), capacite (les grains de son niveau, 0 tant
// qu'il n'est pas là) }.
export function etatSilo(state) {
  const S = DATA.ATELIER.SILO, cases = casesSilo(state);
  const hauteurs = cases.map((t) => hauteurSilo(state, t));
  const pleines = cases.filter((_, i) => hauteurs[i] >= S.HAUTEUR);
  const blocs = hauteurs.filter((h) => h >= S.HAUTEUR).reduce((a, b) => a + b, 0);
  const conditions = [
    { id: 'largeur', texte: `Au moins ${S.LARGEUR} colonnes de blocs de silo côte à côte, dehors, sur une même rangée (${Math.min(cases.length, S.LARGEUR)} / ${S.LARGEUR})`, ok: cases.length >= S.LARGEUR },
    { id: 'hauteur', texte: `Au moins ${S.LARGEUR} colonnes hautes de ${S.HAUTEUR} blocs : pose un bloc sur une colonne pour la rehausser (${Math.min(pleines.length, S.LARGEUR)} / ${S.LARGEUR})`, ok: pleines.length >= S.LARGEUR },
  ];
  const ok = conditions.every((c) => c.ok);
  return { ok, conditions, cases, hauteurs, pleines, largeur: cases.length, blocs, capacite: ok ? capaciteDuNiveau(state) : 0 };
}

// Le niveau du Silo (1 à SILO.CAPACITE.length), et les grains qu'il garde à ce niveau (`acquis` : la place d'un silo
// de blocs d'avant les niveaux, plus grand que le dernier).
export function niveauSilo(state) {
  return Math.max(1, Math.min(DATA.SILO.CAPACITE.length, Math.floor(Number(state.silo && state.silo.niveau)) || 1));
}
function capaciteDuNiveau(state) {
  return Math.max(DATA.SILO.CAPACITE[niveauSilo(state) - 1], Number(state.silo && state.silo.acquis) || 0);
}

// Une partie d'avant les niveaux payés (au chargement, une fois : silo.parNiveau y manque) : la place du Silo se comptait en
// blocs ; il prend le premier niveau qui garde au moins autant, et ne perd pas un grain.
export function passerLeSiloAuxNiveaux(state) {
  const s = state.silo;
  if (!s || typeof s !== 'object') return;
  s.parNiveau = true;
  s.niveau = 1;
  const e = etatSilo(state), C = DATA.SILO.CAPACITE;
  if (!e.ok) return;
  const avant = e.blocs * DATA.ATELIER.SILO.BLES_PAR_BLOC, k = C.findIndex((c) => c >= avant);
  s.niveau = k < 0 ? C.length : k + 1;
  if (k < 0) s.acquis = avant;
}

// Le Silo existe quand ses blocs le forment (etatSilo) ; son blé reste quand il ne l'est plus.
// Plus petit, ce qui ne tient plus revient dans l'inventaire ; plus grand, le blé de
// l'inventaire y entre. Appelée après chaque bloc posé ou repris.
export function majSilo(state) {
  if (!state.silo || typeof state.silo !== 'object') return;
  const e = etatSilo(state), s = state.silo;
  s.construit = e.ok;
  if (!e.ok) return;
  if (!s.niveau) s.niveau = 1;
  // (le grenier : ce qui dépasse revient au sac, le dernier grain d'abord, le blé en dernier)
  let trop = siloTotal(state) - e.capacite;
  for (const g of [...grainsAuSilo(state)].reverse()) {
    if (!(trop > 0)) break;
    const n = Math.min(trop, g.n);
    takeGrain(state, g.item, n, 'silo');
    addItem(state, g.item, n);
    trop -= n;
  }
  fillSilo(state);
}

