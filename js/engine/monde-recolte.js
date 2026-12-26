import { hache } from './hache.js';
import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { addItem } from './inventory.js';
import { noter } from './journal.js';
import { gainActionXp } from './levels.js';
import { canAfford, spendEnergy, TIRED } from './stamina.js';
import { farmTerrain, regionVue, voirRegion } from './terrain.js';
import { niveauDef } from './ile/niveaux-outils.js';
import { recolteDuPlat } from './ile/effets-plats.js';
import { bonusDuPalier, fibreDuPalier, force, hasTool, hitsNeeded, lacher, refusMinerai, toolDef } from './outils.js';
import { SORTES as SORTES_VEG } from './monde-vegetation.js';
import { SORTES_ROCHES } from './monde-roches.js';
import { noterObjectif } from './objectifs-compte.js';
import { estPartieIle, ileDeLaPartie } from './ile/jeu.js';
import { reglesDeLIle } from './ile/recoltes.js';
import { varianteDeLaCase } from './ile/scene.js';
import { catalogue } from './ile/catalogue.js';
import { recolter as recolterIle, refusRecolte } from './ile/vie.js';
import { ficheDeLaPiece, semenceDe } from './ile/graines.js';
import { exercer, maitrise, produitDeCompetence, produitDuGeste } from './competences.js';

/* ---------- couper, casser, cueillir et ramasser dans le grand monde (docs/jeu.md : fiche 6a) ---------- */

// Les arbres, les buissons, les plantes et les rochers du monde (fiches 5b et 5c) ne sont pas dans
// la sauvegarde : chaque région les tire de son plan, dans le Web Worker, toujours les mêmes
// (monde-vegetation.js, monde-roches.js : [sorte, x, y, variante], le pied en px). Ce que le joueur
// en a pris se retient donc par un identifiant tiré de la pièce elle-même, jamais d'un rang dans une
// liste : « <sorte>:<x>,<y> » (le nom de sa sorte, son pied en px de la carte ; idObjetMonde). Deux
// pièces n'ont jamais le même (une case porte au plus une image, et au plus une petite pièce ; leurs
// sortes ont des noms différents), et deux régions voisines donnent le même à une petite pièce de
// leur bord commun (elles la peignent toutes les deux).
//
// state.monde.pris[id] : un nombre (les coups qu'elle a reçus : couper, casser), ou { retour } (elle
// est prise, elle revient le jour `retour` ; d'ici là, ni dessinée ni fermée à la marche), ou
// { retour, cueilli: true } (cueillie : elle reste là, sans ses fruits, jusqu'au jour `retour`).
// Au réveil (repousseMonde, night.js), ce dont le jour est venu revient, dans les régions vues
// seulement (comme sur la ferme), et pas sous le personnage (state.monde.ici, la case où la carte
// l'a vu en dernier) ; les coups reçus s'oublient : l'entrée s'efface, la sauvegarde ne garde que ce
// qui manque en ce moment.
//
// Ce que donne chaque sorte : data/monde.json (RECOLTE.SORTES) ; une sorte qui n'y est pas reste du
// décor. Les gestes sont ceux de la ferme (outils.js) : la hache (couper : l'énergie, l'XP, les coups
// des arbres de la ferme ; le bois tombe au sol, à ramasser en marchant
// dessus, state.morceaux), la pioche (casser : comme un rocher), la faux (faucher : la fibre au sol),
// la main (cueillir, ramasser : dans l'inventaire, l'énergie et l'XP du ramassage).

export const RECOLTE = DATA.RECOLTE;
const T = 16;   // une case, en px (le pied d'une pièce est en px de la carte)

// Chaque sorte du monde par son nom : { def (sa sorte : VEGETATION.SORTES ou ROCHES.SORTES), cle
// ('vegetation' ou 'roches' : ses données dans une région), code (son rang dans sa liste), regle
// (RECOLTE.SORTES : ce qu'elle donne, ou null) }.
const PAR_NOM = new Map();
for (const [cle, liste] of [['vegetation', SORTES_VEG], ['roches', SORTES_ROCHES]]) {
  liste.forEach((def, code) => PAR_NOM.set(def.nom, { def, cle, code, regle: RECOLTE.SORTES[def.nom] || null }));
}
// (l'île de 300 × 300 : ses cultures sauvages et ses fruitiers, js/engine/ile/recoltes.js)
for (const [nom, e] of Object.entries(reglesDeLIle())) PAR_NOM.set(nom, { def: e.def, cle: 'ile', code: -1, regle: e.regle });

// L'outil de chaque geste, et l'action dont il prend l'énergie et l'XP (stamina.js, levels.js).
const GESTES = {
  couper: { outil: 'hache', action: 'couper' },
  casser: { outil: 'pioche', action: 'piocher' },
  faucher: { outil: 'faux', action: 'faucher' },
  cueillir: { outil: null, action: 'ramasser' },
  ramasser: { outil: null, action: 'ramasser' },
};

// L'identifiant de la pièce de la sorte `nom` dont le pied est en (x, y) px.
export function idObjetMonde(nom, x, y) {
  return `${nom}:${x},${y}`;
}

// La règle du geste `geste` dans la règle `regle` d'une sorte : elle-même, ou son second geste (`aussi` : le
// châtaignier se coupe à la hache, et ses châtaignes se cueillent à la main), ou null.
export function regleGeste(regle, geste) {
  if (!regle) return null;
  if (regle.geste === geste) return regle;
  return regle.aussi && regle.aussi.geste === geste ? regle.aussi : null;
}

// L'identifiant `id` lu : { nom, x, y, X, Y (la case de son pied), def, regle }, ou null (ce n'est
// pas une pièce du monde).
export function lireIdMonde(id) {
  const m = /^([a-z_]+):(-?\d+),(-?\d+)$/.exec(String(id));
  const s = m && PAR_NOM.get(m[1]);
  if (!s) return null;
  const x = Number(m[2]), y = Number(m[3]);
  return { nom: m[1], x, y, X: Math.floor(x / T), Y: Math.floor((y - 1) / T), def: s.def, regle: s.regle };
}

// Les pièces que la région `reg` (solDeRegion) dessine et qu'on peut prendre : [{ id, nom, x, y,
// variante, regle, basse }] (les grandes, puis les petites : celles de son bord peint et une case
// autour comprises, comme sa voisine).
export function objetsDeRegion(reg) {
  const out = [];
  for (const cle of ['vegetation', 'roches']) {
    const d = reg[cle];
    if (!d) continue;
    for (const [liste, basse] of [[d.images, false], [d.basses, true]]) {
      for (let k = 0; k < liste.length; k += 4) {
        const so = (cle === 'roches' ? SORTES_ROCHES : SORTES_VEG)[liste[k]], regle = so && RECOLTE.SORTES[so.nom];
        if (regle) out.push({ id: idObjetMonde(so.nom, liste[k + 1], liste[k + 2]), nom: so.nom, x: liste[k + 1], y: liste[k + 2], variante: liste[k + 3], regle, basse });
      }
    }
  }
  return out;
}

/* ---------- ce qui est pris ---------- */

function prisDe(state) {
  if (!state.monde || typeof state.monde !== 'object') state.monde = { vues: [] };
  if (!state.monde.pris || typeof state.monde.pris !== 'object') state.monde.pris = {};
  return state.monde.pris;
}

function ecrire(state, id, v) {
  const P = prisDe(state);
  // (l'île de 300 × 300 : une pièce prise ou cueillie l'est dans l'île même, qui la fait repousser ; rien n'en reste ici)
  // Sauf une plante sauvage cueillie (le roncier, le châtaignier : RECOLTE.SORTES … « apres ») : elle reste sur l'île,
  // sans ses fruits (son dessin « apres »), jusqu'à son retour ; son entrée reste ici (repousseMonde l'efface).
  if (v && typeof v === 'object' && estPartieIle(state) && !(v.cueilli && !v.faux && resteCueillie(id))) { recolterSurLIle(state, id, v); v = undefined; }
  if (v === undefined) delete P[id]; else P[id] = v;
}

// Une pièce cueillie reste-t-elle en place ? Les plantes sauvages du monde (pas les fruitiers ni les cultures de
// l'île, dont l'île même tient le stade : reglesDeLIle).
function resteCueillie(id) {
  const o = lireIdMonde(id);
  return !!o && !reglesDeLIle()[o.nom];
}

// Le dessin de la pièce `o` (lireIdMonde), d'après sa case : le même que sur la carte.
function varianteDeLaPiece(state, o) {
  return varianteDeLaCase(state.carte && state.carte.graine, o.Y * farmTerrain(state).LARGEUR + o.X, o.def.variantes || 1);
}

// La pièce `o` (lireIdMonde) est-elle sur l'île de la partie, sur sa case, prête au geste ?
let FICHES = null;
function surLIle(state, o, geste) {
  const ile = ileDeLaPartie(state);
  if (!ile || o.X < 0 || o.Y < 0 || o.X >= ile.n || o.Y >= ile.n) return false;
  if (!FICHES) { FICHES = []; for (const f of catalogue().fiches) FICHES[f.numero] = f; }
  const i = o.Y * ile.n + o.X, f = FICHES[ile.objet[i]];
  if (!f || (f.id !== o.def.nom && f.dessin.sorte !== o.def.nom)) return false;
  // (à la main ou à la faux, ce qui se cueille doit être mûr : une culture sauvage, la vigne revenue à son feuillage,
  // un fruitier sans ses fruits ; sinon l'île refuserait la récolte après coup, et le geste donnerait sans fin)
  if (geste === 'couper' || geste === 'casser') return true;
  return !refusRecolte(ile, i, geste === 'faucher' ? 'faux' : 'main');
}

// La pièce `id` prise (ou cueillie : v.cueilli ; fauchée : v.faux) sur l'île de la partie : sa case suit la récolte
// (js/engine/ile/vie.js recolter : elle s'en va et repousse, ou revient à un stade).
function recolterSurLIle(state, id, v) {
  const o = lireIdMonde(id), ile = ileDeLaPartie(state);
  if (!o || !ile) return;
  recolterIle(ile, o.Y * ile.n + o.X, state.day, v.faux ? 'faux' : 'main');
}

// L'état de la pièce `id` : rien (undefined), un nombre de coups, { retour } ou { retour, cueilli }.
export function etatObjetMonde(state, id) {
  const P = state && state.monde && state.monde.pris;
  return P ? P[id] : undefined;
}

// La pièce est-elle prise (ni dessinée, ni fermée à la marche) ? Cueillie (là, sans ses fruits) ?
const estPrise = (e) => !!e && typeof e === 'object' && !e.cueilli;
const estCueillie = (e) => !!e && typeof e === 'object' && !!e.cueilli;

// Les identifiants des pièces prises, des pièces cueillies (pour la scène : js/ui/stage.js).
export function mondePris(state) {
  const P = (state && state.monde && state.monde.pris) || {};
  return Object.keys(P).filter((id) => estPrise(P[id]));
}
export function mondeCueillis(state) {
  const P = (state && state.monde && state.monde.pris) || {};
  return Object.keys(P).filter((id) => estCueillie(P[id]));
}

// Les cases de la pièce `o` (lireIdMonde) qui ne se traversent pas (sa sorte : bloque).
function casesFermees(o, W) {
  return (o.def.bloque || []).map(([dx, dy]) => (o.Y + dy) * W + o.X + dx);
}

// La case où la carte a vu le personnage en dernier (rien n'y repousse ; js/ui/stage.js).
export function noterIci(state, t) {
  if (!Number.isInteger(t) || t < 0) return;
  prisDe(state);
  state.monde.ici = t;
}

/* ---------- les tirages : d'après la pièce et le jour ---------- */

// Un nombre dans [0, 1) tiré du texte (FNV-1a, js/engine/hache.js, puis mélangé).
function tirage(texte) {
  const x = hache(texte), h = Math.imul(x ^ (x >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const entre = (cle, [a, b]) => a + Math.floor(tirage(cle) * (b - a + 1));

// Le jour où la pièce `id`, prise aujourd'hui, revient.
function retourDe(state, id, regle) {
  return state.day + entre(`${id}:retour:${state.day}`, regle.retour);
}

// Ce que donne la fin (le dernier coup, la main) : { objet: nombre }.
function butinFinal(state, id, regle) {
  const out = {};
  Object.entries(regle.fin || {}).forEach(([item, q]) => {
    out[item] = entre(`${id}:${item}:${state.day}`, q);
  });
  // (l'île : la graine de la plante, une fois sur ILE.GRAINES.CHANCE ; le gland et la pomme de pin en sont, ils ne
  // tombent plus en plus : js/engine/ile/graines.js)
  // (F12 : la hache en or et plus garantit la graine d'un arbre ; docs/jeu.md § 16)
  const outil = regle.geste === 'couper' ? 'hache' : regle.geste === 'casser' ? 'pioche' : null;
  const arbre = outil === 'hache' && regle.coups > 1, garantie = arbre && !!(niveauDef(state, 'hache') || {}).graine;
  const ile = estPartieIle(state), avant = ile ? Object.values(DATA.ILE.GRAINES.ARBRES) : [];
  for (const [item, pct] of Object.entries(regle.chance || {})) if (!avant.includes(item) && (garantie || tirage(`${id}:${item}:chance:${state.day}`) * 100 < pct)) out[item] = (out[item] || 0) + 1;
  if (ile) {
    const o = lireIdMonde(id), g = o && semenceDe(ficheDeLaPiece(o.def.nom));
    if (g && (garantie || tirage(`${id}:graine:${state.day}`) * 100 < DATA.ILE.GRAINES.CHANCE)) out[g] = (out[g] || 0) + 1;
  }
  // (F14 : le plat des bois du joueur, une mûre, un champignon, une châtaigne de plus : effets-plats.js)
  if (regle.geste === 'cueillir' || regle.geste === 'ramasser') for (const item of Object.keys(out)) out[item] += recolteDuPlat(state, item);
  // (F12 : ce que le palier de l'outil ajoute à l'arbre qui tombe, au rocher qui se brise ; un buisson n'en a rien)
  const pierreuse = outil === 'pioche' && !!((regle.coup && regle.coup.pierre) || (regle.fin && regle.fin.pierre));
  if (arbre || pierreuse) for (const [item, n] of Object.entries(bonusDuPalier(state, outil, regle.minerai))) out[item] = (out[item] || 0) + n;
  return out;
}

/* ---------- les gestes ---------- */

// F20 lot c (competences.js) : ce que la compétence `k` ajoute à un coup : un de plus par niveau de PRODUIT, sur ce qui
// tombe au coup (sinon à la fin) ; le maître, MAITRE.fin de plus du premier objet de la fin quand l'arbre tombe
// (bûcheronnage : pas un buisson) ou que le rocher se brise (minage : son minerai, sinon sa pierre).
function savoirDuCoup(state, k, regle, parCoup, fin, fini) {
  const plus = produitDeCompetence(state, k), cible = Object.keys(parCoup).find((x) => parCoup[x] > 0) ? parCoup : fin;
  const premier = Object.keys(cible).find((x) => cible[x] > 0);
  if (plus && premier) cible[premier] += plus;
  const M = maitrise(state, k), objetFin = Object.keys(regle.fin || {})[0];
  if (fini && M && M.fin > 0 && objetFin && (k === 'minage' || regle.coups > 1)) fin[objetFin] = (fin[objetFin] || 0) + M.fin;
}

// Ce que tous les gestes vérifient : la pièce, son geste, l'outil, la distance (`depuis` : la case
// du personnage, s'il est connu), l'énergie (`n` fois l'action). → { o, G } ou un refus.
function preparer(state, id, geste, depuis) {
  const o = lireIdMonde(id);
  if (!o || !o.regle) return { refus: fail('Il n\'y a rien à prendre ici.') };
  // (l'île de 300 × 300 : la pièce doit y être encore, et un fruitier porter ses fruits pour être cueilli)
  if (estPartieIle(state) && !surLIle(state, o, geste)) return { refus: fail('Ce n\'est pas encore mûr, ou il n\'y a plus rien ici.') };
  const regle = regleGeste(o.regle, geste);
  if (!regle) return { refus: fail(refusGeste(o.regle.geste)) };
  o.regle = regle.parVariante ? { ...regle, fin: regle.parVariante[varianteDeLaPiece(state, o)] || regle.fin } : regle;
  const G = GESTES[geste];
  if (G.outil && !hasTool(state, G.outil)) {
    const def = toolDef(G.outil);
    return { refus: fail(`Il te faut ${def.ARTICLE === 'un' ? 'un' : 'une'} ${def.NOM.toLowerCase()} (à fabriquer à l'Atelier).`) };
  }
  // (un gisement : la pioche doit avoir le niveau de son minerai, PIOCHE.MINERAIS ; docs/jeu.md)
  if (regle.minerai && geste === 'casser') { const r = refusMinerai(state, regle.minerai); if (r) return { refus: fail(r) }; }
  const e = etatObjetMonde(state, id);
  if (estPrise(e)) return { refus: fail('Il n\'y a plus rien ici : ça repoussera.') };
  // (cueilli : on ne le cueille plus, mais la hache l'abat encore : le châtaignier)
  if (estCueillie(e) && geste !== 'couper' && geste !== 'casser') return { refus: fail('Déjà cueilli : les fruits reviendront dans quelques jours.') };
  if (Number.isInteger(depuis) && depuis >= 0) {
    const W = farmTerrain(state).LARGEUR;
    if (Math.max(Math.abs((depuis % W) - o.X), Math.abs(Math.floor(depuis / W) - o.Y)) > RECOLTE.PORTEE) return { refus: fail('C\'est trop loin : approche-toi.') };
  }
  if (!canAfford(state, G.action)) return { refus: fail(TIRED) };
  return { o, G };
}

function refusGeste(geste) {
  if (geste === 'couper') return 'Il faut la hache pour couper ça.';
  if (geste === 'casser') return 'Il faut la pioche pour casser ça.';
  if (geste === 'faucher') return 'Il faut la faux pour faucher ça.';
  return 'Ça se prend à la main.';
}

// Le geste a eu lieu : un geste de son outil, l'XP, la région de la pièce devient vue (elle repoussera).
function finir(state, o, G) {
  spendEnergy(state, G.action);
  gainActionXp(state, G.action);
  voirRegion(state, o.Y * farmTerrain(state).LARGEUR + o.X);
}

// Pose `items` ({ objet: nombre }) au sol : `parCoup` aux points du coup, `fin` aux points de la fin
// (lacher, outils.js ; sans `ou`, dans l'inventaire). → { coup: [...], fin: [...] } ou null.
function poser(state, parCoup, fin, ou) {
  let out = null;
  for (const item of new Set([...Object.keys(parCoup), ...Object.keys(fin)])) {
    const m = lacher(state, item, parCoup[item] || 0, fin[item] || 0, ou);
    if (m) { out = out || { coup: [], fin: [] }; out.coup.push(...m.coup); out.fin.push(...m.fin); }
  }
  return out;
}

const somme = (a, b) => { const out = { ...a }; for (const [k, n] of Object.entries(b)) out[k] = (out[k] || 0) + n; return out; };

// Un coup (de hache : couper ; de pioche : casser) sur la pièce `id` : ce qui tombe à chaque coup
// (regle.coup) au sol, aux points `ou.coup` ; au dernier coup (regle.coups, moins les Lames
// affûtées), la pièce tombe ou se brise : ce qui tombe à la fin, aux points `ou.fin`, et elle est
// prise jusqu'à son retour. `ou`, `fort` : comme chopTree (outils.js). → { ok, coups, fini, reste,
// items (tout ce qui est tombé), morceaux }.
function frapper(state, id, geste, ou, fort, depuis) {
  const f = force(fort);
  const { o, G, refus } = preparer(state, id, geste, depuis);
  if (refus) return refus;
  const e = etatObjetMonde(state, id), base = o.regle.coups;
  // (les coups déjà reçus ; un arbre cueilli les garde avec lui : { retour, cueilli, coups })
  const cueilli = estCueillie(e);
  const coups = (Number.isInteger(e) ? e : cueilli && Number.isInteger(e.coups) ? e.coups : 0) + f.coups;
  const outil = geste === 'couper' ? 'hache' : 'pioche';
  const fini = coups >= hitsNeeded(state, base, outil);
  const parCoup = {};
  for (const [item, n] of Object.entries(o.regle.coup || {})) parCoup[item] = n;
  const fin = fini ? butinFinal(state, id, o.regle) : {};
  savoirDuCoup(state, geste === 'couper' ? 'bucheronnage' : 'minage', o.regle, parCoup, fin, fini);
  ecrire(state, id, fini ? { retour: retourDe(state, id, o.regle) } : cueilli ? { ...e, coups } : coups);
  const morceaux = poser(state, parCoup, fin, ou);
  finir(state, o, G);
  if (fini) noterObjectif(state, geste === 'couper' ? 'abattu' : 'casse');   // (les objectifs du jour)
  return { ok: true, coups, fini, reste: fini ? 0 : Math.max(0, hitsNeeded(state, base, outil) - coups), items: somme(parCoup, fin), morceaux, fort: !!fort };
}

// La hache en main, un coup sur l'arbre, le buisson, la souche ou le tronc couché `id` : comme un
// arbre de la ferme. → frapper ({ tombe } : il vient de tomber).
export function couperMonde(state, id, ou, fort = false, depuis) {
  const r = frapper(state, id, 'couper', ou, fort, depuis);
  return r.ok ? { ...r, tombe: r.fini } : r;
}

// La pioche en main, un coup sur le rocher `id` : comme un rocher de la ferme. → frapper ({ casse }).
export function casserMonde(state, id, ou, fort = false, depuis) {
  const r = frapper(state, id, 'casser', ou, fort, depuis);
  return r.ok ? { ...r, casse: r.fini } : r;
}

// La faux en main, la fougère, le roseau, le jonc… `id` : fauché d'un coup, sa fibre au sol (aux
// points `ou.coup`, comme une touffe d'herbe haute de la ferme). → { ok, items, morceaux }.
export function faucherMonde(state, id, ou, depuis) {
  const { o, G, refus } = preparer(state, id, 'faucher', depuis);
  if (refus) return refus;
  const items = butinFinal(state, id, o.regle);
  // (F12 : la fibre d'une touffe suit le palier de la faux, FAUX.NIVEAUX fibre, au lieu de la première)
  if (items.fibre > 0) items.fibre += fibreDuPalier(state) - 1;
  produitDuGeste(state, 'agriculture', items);   // (F20 lot c : un de plus par niveau de PRODUIT)
  ecrire(state, id, { retour: retourDe(state, id, o.regle), faux: true });
  const morceaux = poser(state, items, {}, ou);
  finir(state, o, G);
  return { ok: true, items, morceaux };
}

// À la main, les fruits de la plante `id` (un roncier : ses mûres) : dans l'inventaire ; elle reste,
// sans fruits (son dessin `apres`), jusqu'à son retour. `variante` : son dessin (la scène le lit
// dans la région) : un roncier en fleur n'a pas encore de fruits. → { ok, items }.
export function cueillirMonde(state, id, variante, depuis) {
  const { o, G, refus } = preparer(state, id, 'cueillir', depuis);
  if (refus) return refus;
  if (!o.regle.variantes.includes(Number(variante))) return fail(o.nom === 'ronces' ? 'Ce roncier est en fleur : pas encore de mûres.' : o.nom === 'chataignier' ? 'Ce châtaignier n\'a pas encore de bogues.' : 'Pas encore de fruits.');
  // (F20 lot c : la cueillette, un de plus par niveau de PRODUIT, MAITRE.fin de plus au maître ; et son point)
  const items = produitDuGeste(state, 'cueillette', butinFinal(state, id, o.regle), { fin: true });
  ecrire(state, id, { retour: retourDe(state, id, o.regle), cueilli: true });
  donner(state, items);
  finir(state, o, G);
  exercer(state, 'cueillette');
  noterObjectif(state, 'cueillir');   // (les objectifs du jour : sur l'île, la cueillette se note ici)
  return { ok: true, items };
}

// À la main, la pièce `id` (un champignon, un coquillage, un galet, du bois flotté…) : dans
// l'inventaire ; elle s'en va jusqu'à son retour. → { ok, items }.
export function ramasserMonde(state, id, depuis) {
  const { o, G, refus } = preparer(state, id, 'ramasser', depuis);
  if (refus) return refus;
  const items = butinFinal(state, id, o.regle);
  ecrire(state, id, { retour: retourDe(state, id, o.regle) });
  donner(state, items);
  finir(state, o, G);
  return { ok: true, items };
}

function donner(state, items) {
  for (const [item, n] of Object.entries(items)) if (n > 0) { addItem(state, item, n); noter('ramasse', { item, n }); }
}

// Le geste qui convient à la pièce `id` (la carte : js/ui/outils.js) ; `o` : { ou, fort, variante,
// depuis, geste (celui que la carte a choisi, pour une sorte qui en a deux : la règle `aussi`) }.
export function recolterMonde(state, id, o = {}) {
  const r = lireIdMonde(id);
  const geste = r && r.regle ? (o.geste && regleGeste(r.regle, o.geste) ? o.geste : r.regle.geste) : null;
  if (geste === 'couper') return couperMonde(state, id, o.ou, o.fort, o.depuis);
  if (geste === 'casser') return casserMonde(state, id, o.ou, o.fort, o.depuis);
  if (geste === 'faucher') return faucherMonde(state, id, o.ou, o.depuis);
  if (geste === 'cueillir') return cueillirMonde(state, id, o.variante, o.depuis);
  if (geste === 'ramasser') return ramasserMonde(state, id, o.depuis);
  return fail('Il n\'y a rien à prendre ici.');
}

/* ---------- I9b : le geste d'un joueur d'une île partagée (la commande monde.recolter) ---------- */

// Le contrôle d'une pièce sans le sol de sa région (docs/jeu.md, I9b : le choix du contrôle) : son identifiant se lit
// (une sorte du monde qui se prend), son pied est sur la carte (hors du rectangle de la ferme, sauf sur l'île). Que la pièce soit
// vraiment là (la région tirée de la graine) n'est pas revu : le joueur ne touche que ce que sa carte dessine, et
// une pièce prise (ou cueillie) est refusée par le geste même (preparer : un doublon, un second joueur sur le même
// arbre). Le même contrôle chez le monde et chez chaque joueur : la même réponse. → null, ou la raison.
export function refusPieceMonde(state, id) {
  const o = lireIdMonde(id);
  if (!o || !o.regle) return 'Il n\'y a rien à prendre ici.';
  const T = farmTerrain(state), F = T.FERME;
  if (o.X < 0 || o.Y < 0 || o.X >= T.LARGEUR || o.Y >= T.HAUTEUR) return 'Il n\'y a rien à prendre ici.';
  // (l'île est une seule grille, C17 : sa « ferme » couvre toute la carte, et ses pièces sont partout ; le rectangle
  // ne compte que pour une ferme posée dans un monde plus grand)
  const ileEntiere = F && F.LARGEUR >= T.LARGEUR && F.HAUTEUR >= T.HAUTEUR;
  if (F && !ileEntiere && o.X >= F.X && o.Y >= F.Y && o.X < F.X + F.LARGEUR && o.Y < F.Y + F.HAUTEUR) return 'Il n\'y a rien à prendre ici.';
  return null;
}

// La commande monde.recolter : le geste qui convient à la pièce `id` (recolterMonde), sans morceaux au sol : ce
// qu'elle lâche va droit à l'inventaire de la partie, le coffre commun d'un monde en ligne (comme les outils de la
// ferme en ligne, E-9). `o` : { geste, fort, variante, depuis }.
export function recolterPieceMonde(state, id, o = {}) {
  const refus = refusPieceMonde(state, id);
  if (refus) return fail(refus);
  return recolterMonde(state, id, { geste: o.geste, fort: !!o.fort, variante: o.variante, depuis: o.depuis });
}

/* ---------- la repousse, au réveil ---------- */

// Au réveil (runNight) : les coups reçus s'oublient ; ce qui est pris ou cueilli et dont le jour est
// venu revient, si sa région est vue et qu'aucune de ses cases fermées n'est sous le personnage
// (state.monde.ici) ni sur un chemin posé : son entrée s'efface. Renvoie les identifiants
// revenus.
export function repousseMonde(state) {
  const P = state.monde && state.monde.pris;
  if (!P) return [];
  const Tr = farmTerrain(state), W = Tr.LARGEUR, ici = state.monde.ici, out = [];
  // (les pavés et les trottoirs du village aussi : les sols de genre « pavage », data/recipes.json)
  const S = state.sols || {}, chemin = (c) => S[c] === 'chemin' || !!(S[c] && (DATA.ATELIER.BLOCS[S[c]] || {}).pavage);
  for (const id of Object.keys(P)) {
    const e = P[id];
    if (typeof e !== 'object' || e === null) { ecrire(state, id, undefined); continue; }
    if (!(Number(e.retour) <= state.day)) continue;
    const o = lireIdMonde(id);
    if (!o) { ecrire(state, id, undefined); continue; }
    if (!regionVue(state, o.Y * W + o.X, Tr)) continue;
    if (Number.isInteger(ici) && !e.cueilli && casesFermees(o, W).includes(ici)) continue;
    // Rien ne repousse sur un chemin posé (ni sur les pavés) : la pièce reste prise tant que le chemin est là.
    const pied = o.Y * W + o.X;
    if (chemin(pied) || casesFermees(o, W).some(chemin)) continue;
    ecrire(state, id, undefined);
    out.push(id);
  }
  return out;
}
