import { DATA, recipeOutput, recipeOutputQty } from './catalog.js';
import { noteRecipeDone } from './campaign.js';
import { fail, isOwned, perSecond, starterOf } from './devices.js';
import { addItem, casesDuCoffre, coffreDe, coffreMachine, placePour, reglerCoffresMachines, countItem, dansLeCoffre, keepLots, lotList, placeAuCoffre, prendreAuCoffre, pullLots, rangerAuCoffre, rangerLots, takeItem } from './inventory.js';
import { farmTerrain } from './terrain.js';
import { poserMorceaux } from './outils.js';
import { availableEnergy } from './fridge.js';
import { drawEnergy } from './energy.js';
import { debloque } from './vocations.js';
import { alimenterBotteleuses, etatBotteleuse, machineDe } from './botteleuse.js';

/* ---------- les chaînes de production ----------
   Des blocs de l'Atelier posés côte à côte sur une rangée de la carte, de gauche à droite :
   un entonnoir (DATA.ATELIER.BLOCS : botteleuse « entonnoir »), un réservoir (chaine
   « reservoir », facultatif), un ou plusieurs outils (chaine « outil » : la presse, la
   centrifugeuse, le mixeur, le chaudron, le tonneau, l'ensacheuse), puis au moins un convoyeur ;
   la case au bout du dernier convoyeur reste libre : les produits y tombent, en tas.
   La suite des outils fait la recette (DATA.CHAINES.RECETTES : l'id d'une recette de
   DATA.RECETTES de station « chaine », dont elle prend les ingrédients et ce qu'elle rend).

   Le joueur jette les ingrédients de son inventaire dans l'entonnoir (verserChaine) : sans
   réservoir, de quoi faire une fois la recette ; avec, jusqu'à CHAINES.RESERVOIR ingrédients. La
   chaîne travaille alors seule (runChaines, un consommateur du courant, js/engine/energy.js) :
   tant qu'elle a de quoi faire la recette, elle les prend, tourne la somme des `secondes` de ses
   outils en tirant la somme de leurs `whParS` (sans courant : elle attend), puis le produit tombe
   au bout du convoyeur (un morceau au sol, à ramasser en marchant dessus), sur le tas. Un tas de
   CHAINES.TAS produits l'arrête : il faut le ramasser.
   Un coffre posé au bout du dernier convoyeur (à la place de la case libre) reçoit les produits : la chaîne s'arrête
   quand il est plein. Un coffre posé juste avant l'entonnoir l'alimente seul, comme le joueur y verserait ce qu'il a
   (inventory.js coffreMachine) : on y range les ingrédients, le villageois qui les récolte les y apporte (taches.js).

   state.chaines = { [case de l'entonnoir]: { stock: { [objet]: n }, reservoir: bool,
   cycle: { recette, resteMs, pris: { [objet]: n } } | null } }. */

const C = () => DATA.CHAINES;
const T = 16;              // une case, en px de carte (les morceaux au sol sont en px)
const POSE = 14;           // px sous le haut de la case du bout : le pied du tas

// Les places du tas, au bout du convoyeur (px depuis le milieu du pied de la case) : d'abord le
// rang du bas, deux devant, puis les rangs du dessus, de plus en plus hauts et étroits.
export const TAS_PLACES = [
  [-6, 0], [-2, 0], [2, 0], [6, 0], [-3, 2], [3, 2],
  [-4, -3], [0, -3], [4, -3], [-2, -6], [2, -6], [0, -9],
];

// Le rôle d'une sorte de bloc dans une chaîne : 'entonnoir', 'reservoir', 'outil', 'convoyeur',
// ou null.
function role(sorte) {
  const b = (DATA.ATELIER.BLOCS || {})[sorte];
  if (!b) return null;
  if (b.botteleuse === 'entonnoir') return 'entonnoir';
  if (b.botteleuse === 'convoyeur') return 'convoyeur';
  if (b.chaine === 'reservoir' || b.chaine === 'outil') return b.chaine;
  return null;
}

function etats(state) {
  if (!state.chaines || typeof state.chaines !== 'object') state.chaines = {};
  return state.chaines;
}

// Ce que tient un réservoir : CHAINES.RESERVOIR ingrédients ; (fiche I8b) PRODUCTION.MACHINES.RESERVOIR % de plus quand
// la ferme productive a débloqué des machines plus grandes (vocations.js : rien le chantier éteint).
function reservoirDe(state) {
  const R = C().RESERVOIR;
  return debloque(state, 'machines_grandes') ? Math.round((R * ((DATA.PRODUCTION && DATA.PRODUCTION.MACHINES.RESERVOIR) || 100)) / 100) : R;
}

// La recette qu'une suite d'outils fait (id de DATA.RECETTES), ou null.
// (fiche 28 : l'index des suites, fait une fois par table de recettes : elle était relue à chaque pas de
// chaque chaîne)
let indexSuites = null, indexDe = null;
export function recetteDesOutils(sortes) {
  const R = C().RECETTES;
  if (indexDe !== R) { indexDe = R; indexSuites = new Map(); for (const [id, suite] of Object.entries(R)) if (!indexSuites.has(suite.join('>'))) indexSuites.set(suite.join('>'), id); }
  return indexSuites.get(sortes.join('>')) || null;
}

// Ce que la recette `id` rend : { item, qte }.
export function produitDe(id) {
  // (le fromage d'alpage, la bière : la chaîne donne leur tomme, leur moût, qui s'affinent au tonnelet, DATA.TONNELET)
  const cave = DATA.RECETTES[id] && DATA.RECETTES[id].cave;
  return { item: cave || recipeOutput(id), qte: recipeOutputQty(id) };
}

// Les objets qu'accepte chaque ingrédient de la recette `id` : [{ items: [...], qte }].
function besoins(id) {
  return DATA.RECETTES[id].ingredients.map((g) => ({ items: g.ou ? g.ou.slice() : [g.item], qte: g.qte }));
}
const lot = (id) => besoins(id).reduce((n, g) => n + g.qte, 0);
const total = (stock) => Object.values(stock || {}).reduce((n, v) => n + (v | 0), 0);

// Le stock `stock` a-t-il de quoi faire une fois la recette `id` ? Renvoie ce qu'il faut en
// prendre ({ objet: n }), ou null. Comme en cuisine, un ingrédient au choix (« pommes ou
// poires ») se prend d'une seule sorte : celle dont il y a le plus, si elle suffit.
function prelevement(stock, id) {
  const pris = {};
  for (const g of besoins(id)) {
    const it = g.items.slice().sort((a, b) => (stock[b] | 0) - (stock[a] | 0))[0];
    if ((stock[it] | 0) - (pris[it] | 0) < g.qte) return null;
    pris[it] = (pris[it] || 0) + g.qte;
  }
  return pris;
}

// La chaîne qui commence à l'entonnoir `e` : { case, reservoir, outils: [cases], sortes,
// convoyeurs: [cases], bout, recette, produit, ok, raison, capacite, stock, enStock, cycle,
// tas, whParS, secondes }, ou null (pas d'outil juste après l'entonnoir et son réservoir : ce
// n'est pas une chaîne, une botteleuse ou un distributeur peut-être).
// Le courant des chaînes : seules elles en demandent (le moulin tourne sans) ; il faut le panneau solaire ET la
// batterie posés (docs/jeu.md § 4.3).
export const COURANT = 'Il faut un panneau solaire et une batterie posés : la chaîne tourne à l\'électricité.';
export function courantPose(state) {
  return isOwned(starterOf(state, 'panneau')) && isOwned(starterOf(state, 'batterie'));
}

export const BOUT = 'La case au bout du convoyeur doit rester libre (les produits y tombent, en tas) ou porter un coffre (ils y sont rangés).';

// La chaîne `c` doit-elle attendre ? Son coffre du bout n'a plus la place d'un produit, ou (sans coffre) son tas est
// plein.
function pleinDe(state, c) {
  if (c.coffre === null) return c.tas >= C().TAS;
  // (la place sans le filtre du coffre de machine : il prend toujours le produit, et le filtre relit la chaîne)
  const k = coffreDe(state, c.coffre);
  return !c.produit || !k || placePour(k.items, casesDuCoffre(state, c.coffre), c.produit.item) < c.produit.qte;
}

export function etatChaine(state, e) {
  const blocs = state.blocs || {}, W = farmTerrain(state).LARGEUR;
  if (role(blocs[e]) !== 'entonnoir') return null;
  const ligne = Math.floor(e / W), surLigne = (t) => Math.floor(t / W) === ligne;
  let t = e + 1;
  const reservoir = surLigne(t) && role(blocs[t]) === 'reservoir' ? t : null;
  if (reservoir !== null) t += 1;
  const outils = [];
  while (surLigne(t) && role(blocs[t]) === 'outil') { outils.push(t); t += 1; }
  if (!outils.length) return null;
  const convoyeurs = [];
  while (surLigne(t) && role(blocs[t]) === 'convoyeur') { convoyeurs.push(t); t += 1; }
  const sortes = outils.map((o) => blocs[o]);
  const recette = recetteDesOutils(sortes);
  const st = etats(state)[e] || null;
  const O = C().OUTILS;
  const out = {
    case: e, reservoir, outils, sortes, convoyeurs, bout: t, recette,
    // (le coffre qui reçoit les produits, au bout ; celui qui alimente l'entonnoir, juste avant lui)
    coffre: surLigne(t) && coffreMachine(state, t) ? t : null,
    entree: e % W > 0 && coffreMachine(state, e - 1) ? e - 1 : null,
    produit: recette ? produitDe(recette) : null,
    capacite: recette ? (reservoir !== null ? Math.max(reservoirDe(state), lot(recette)) : lot(recette)) : 0,
    stock: st ? { ...st.stock } : {}, cycle: st && st.cycle ? { ...st.cycle } : null,
    whParS: sortes.reduce((n, s) => n + O[s].whParS, 0),
    secondes: sortes.reduce((n, s) => n + O[s].secondes, 0),
  };
  out.enStock = total(out.stock);
  out.tas = tasDe(state, out).length;
  out.plein = pleinDe(state, out);
  const bloque = (c) => !!(DATA.ATELIER.BLOCS[blocs[c]] || {}).bloque && out.coffre !== c;
  if (!convoyeurs.length) out.raison = 'Pose au moins un convoyeur juste à droite du dernier outil : le produit en sort.';
  else if (!surLigne(t) || bloque(t)) out.raison = BOUT;
  else if (!recette) out.raison = `Ces outils ne vont pas ensemble : ${sortes.map((s) => DATA.ATELIER.BLOCS[s].nom.toLowerCase()).join(', puis ')} ne font rien.`;
  else if (!courantPose(state)) out.raison = COURANT;
  out.ok = !out.raison;
  return out;
}

// Le diagnostic de la rangée de blocs de chaîne dont `tile` est un bloc (l'entonnoir, le réservoir, un outil, un
// convoyeur ; la fenêtre « Chaîne de production » : js/ui/chaines-aide.js) : ce qui y est posé, de gauche à droite
// (jusqu'à l'entonnoir d'une chaîne voisine), et chaque règle, tenue ou non.
//   { rangee: [{ case, sorte, role } | { manque: role }], bout: { case, libre } | null, recette, produit, whParS,
//     etapes: [{ id, ok, texte }], ok } ; null : pas un bloc de chaîne.
// ok : la chaîne est prête (etatChaine(...).ok) ; un `manque` dans la rangée : la place du bloc qui manque.
export function diagnosticChaine(state, tile) {
  const blocs = state.blocs || {}, W = farmTerrain(state).LARGEUR, ligne = Math.floor(tile / W);
  const r = (t) => (Number.isInteger(t) && t >= 0 && Math.floor(t / W) === ligne ? role(blocs[t]) : null);
  if (!r(tile)) return null;
  // (de l'entonnoir le plus proche à gauche, ou du premier bloc, jusqu'avant l'entonnoir suivant)
  let s = tile;
  while (r(s) !== 'entonnoir' && r(s - 1)) s -= 1;
  const suite = [];
  for (let t = s; r(t) && !(t > s && r(t) === 'entonnoir'); t += 1) suite.push({ case: t, sorte: blocs[t], role: r(t) });
  const fin = suite[suite.length - 1].case + 1;
  const nomDe = (o) => DATA.ATELIER.BLOCS[o].nom.toLowerCase();
  const etapes = [], rangee = [];
  const ent = suite[0].role === 'entonnoir';
  if (!ent) rangee.push({ manque: 'entonnoir' });
  etapes.push({ id: 'entonnoir', ok: ent, texte: ent ? 'Entonnoir' : 'Il manque l\'entonnoir, tout à gauche : on y jette les ingrédients.' });
  // l'ordre : l'entonnoir, un réservoir au plus, des outils, des convoyeurs
  const RANG = { entonnoir: 0, reservoir: 1, outil: 2, convoyeur: 3 };
  let rang = 0, desordre = null, nRes = 0;
  for (const b of suite) {
    if (b.role === 'reservoir') nRes += 1;
    if (!desordre && RANG[b.role] < rang) desordre = b;
    rang = Math.max(rang, RANG[b.role]);
  }
  const outils = suite.filter((b) => b.role === 'outil'), convoyeurs = suite.filter((b) => b.role === 'convoyeur');
  const sortes = outils.map((b) => b.sorte);
  const recette = outils.length ? recetteDesOutils(sortes) : null;
  if (nRes > 1) etapes.push({ id: 'ordre', ok: false, texte: 'Un seul réservoir par chaîne, juste après l\'entonnoir.' });
  else if (desordre) {
    const t = desordre.role === 'reservoir' ? 'Le réservoir va juste après l\'entonnoir, avant les outils.'
      : desordre.role === 'outil' ? `${DATA.ATELIER.BLOCS[desordre.sorte].nom} : les outils vont avant les convoyeurs.`
        : 'Les blocs ne sont pas dans l\'ordre : entonnoir, réservoir, outils, convoyeurs.';
    etapes.push({ id: 'ordre', ok: false, texte: t });
  }
  for (const b of suite) {
    rangee.push({ case: b.case, sorte: b.sorte, role: b.role });
    // (il manque un convoyeur : sa place, juste après le dernier outil)
    if (!convoyeurs.length && outils.length && b === outils[outils.length - 1] && !desordre) rangee.push({ manque: 'convoyeur' });
  }
  if (!outils.length) {
    rangee.push({ manque: 'outil' });
    etapes.push({ id: 'outils', ok: false, texte: `Il manque les outils, après l'entonnoir${nRes ? ' et le réservoir' : ''} : leur suite fait le produit.` });
  } else if (!recette) {
    etapes.push({ id: 'outils', ok: false, texte: `${sortes.map(nomDe).join(' → ')} : ces outils ne font rien ensemble. Vois les recettes du mode d'emploi.` });
  } else {
    const R = DATA.RECETTES[recette], cave = R.cave && DATA.OBJETS[R.cave];
    etapes.push({ id: 'outils', ok: true, texte: `${sortes.map(nomDe).join(' → ')} : ${cave ? `${cave.icone} ${cave.nom} (au tonnelet : ${R.nom.toLowerCase()})` : `${R.icone} ${R.nom}`}` });
  }
  if (outils.length) {
    const derOutil = outils[outils.length - 1].case;
    const conv = r(derOutil + 1) === 'convoyeur';
    etapes.push({ id: 'convoyeur', ok: conv, texte: conv ? `Convoyeur${convoyeurs.length > 1 ? `s (${convoyeurs.length})` : ''}` : `Il manque un convoyeur juste à droite du dernier outil (${nomDe(sortes[sortes.length - 1])}) : le produit en sort.` });
  }
  let bout = null;
  if (convoyeurs.length && !desordre) {
    const sur = Math.floor(fin / W) === ligne, b = DATA.ATELIER.BLOCS[blocs[fin]];
    const coffre = sur && !!coffreMachine(state, fin);
    const libre = sur && (!(b && b.bloque) || coffre) && r(fin) !== 'entonnoir';
    bout = { case: fin, libre, coffre };
    etapes.push({ id: 'bout', ok: libre, texte: coffre ? 'Un coffre au bout : les produits y sont rangés' : libre ? 'Case libre au bout : les produits y tombent' : BOUT });
  }
  // (un coffre juste avant l'entonnoir : il l'alimente)
  if (ent && suite[0].case % W > 0 && coffreMachine(state, suite[0].case - 1)) etapes.splice(1, 0, { id: 'entree', ok: true, texte: 'Un coffre avant l\'entonnoir : la chaîne y prend ses ingrédients' });
  const courant = courantPose(state);
  etapes.push({ id: 'courant', ok: courant, texte: courant ? 'Panneau solaire et batterie posés' : COURANT });
  const O = C().OUTILS, whParS = sortes.reduce((n, o) => n + ((O[o] && O[o].whParS) || 0), 0);
  const e = ent ? etatChaine(state, suite[0].case) : null;
  return {
    rangee, bout, recette, produit: recette ? produitDe(recette) : null, whParS,
    reservoir: nRes > 0, etapes, ok: !!(e && e.ok && etapes.every((x) => x.ok)),
  };
}

// Les chaînes de la ferme (une par entonnoir suivi d'outils).
export function chaines(state) {
  const blocs = state.blocs || {};
  return Object.keys(blocs).filter((t) => role(blocs[t]) === 'entonnoir').map((t) => etatChaine(state, Number(t))).filter(Boolean);
}

// La chaîne dont `tile` est un bloc (l'entonnoir, le réservoir, un outil, un convoyeur), ou null.
export function chaineDe(state, tile) {
  for (const c of chaines(state)) {
    if (c.case === tile || c.reservoir === tile || c.outils.includes(tile) || c.convoyeurs.includes(tile)) return c;
  }
  return null;
}

// Le pied du tas de la chaîne `c` (px de carte), et ses places.
function pied(state, c) {
  const W = farmTerrain(state).LARGEUR;
  return { x: (c.bout % W) * T + T / 2, y: Math.floor(c.bout / W) * T + POSE };
}
// Les morceaux du tas de la chaîne `c` (au sol, sur ses places ; fiche I8b : le villageois qui conduit les machines
// les ramasse, taches.js).
export function tasDe(state, c) {
  const p = pied(state, c), places = new Set(TAS_PLACES.map(([dx, dy]) => `${p.x + dx},${p.y + dy}`));
  return (state.morceaux || []).filter((m) => m.carte === 'ferme' && places.has(`${m.x},${m.y}`));
}

// Le joueur jette dans l'entonnoir de la chaîne dont `tile` est un bloc les ingrédients de sa
// recette qu'il a : jusqu'à ce qu'elle en ait de quoi faire une fois la recette (sans réservoir),
// ou CHAINES.RESERVOIR (avec), à parts égales entre ses ingrédients. { ok, case, versees:
// { objet: n }, stock, capacite } ou un refus.
export function verserChaine(state, tile) {
  const c = chaineDe(state, tile);
  if (!c) return fail('Ce n\'est pas une chaîne de production.');
  if (!c.ok) return fail(c.raison);
  return verser(state, c, (it) => countItem(state, it), (it, n) => takeItem(state, it, n));
}

// Le coffre avant l'entonnoir de la chaîne `c` l'alimente (comme verserChaine, depuis ce coffre seul). → la même
// réponse, ou null (pas de coffre, rien à verser).
function alimenter(state, c) {
  if (c.entree === null || !c.ok) return null;
  const st = etats(state)[c.case];
  if (st && total(st.stock) >= c.capacite) return null;
  const r = verser(state, c, (it) => dansLeCoffre(state, c.entree, it), (it, n) => prendreAuCoffre(state, c.entree, it, n));
  return r.ok ? r : null;
}

// Verse dans la chaîne `c` ce que la source a (`a(objet)` : combien ; `prendre(objet, n)`).
function verser(state, c, a, prendre) {
  const st = etats(state)[c.case] || (etats(state)[c.case] = { stock: {}, reservoir: c.reservoir !== null, cycle: null });
  st.reservoir = c.reservoir !== null;
  let place = c.capacite - total(st.stock);
  if (place <= 0) return fail(c.reservoir !== null ? 'Le réservoir est plein : la chaîne travaille.' : 'La chaîne a déjà de quoi faire : elle travaille.');
  const B = besoins(c.recette), versees = {};
  // pour chaque ingrédient, une seule sorte (« pommes ou poires ») : celle dont la chaîne et
  // l'inventaire ont le plus à eux deux
  const sorte = B.map((g) => g.items.slice().sort((x, y) => ((st.stock[y] | 0) + a(y)) - ((st.stock[x] | 0) + a(x)))[0]);
  // sans réservoir : de quoi faire une fois la recette ; avec : un de chaque à son tour, tant
  // qu'il y a de la place et que l'inventaire en a
  const pour = B.map((g, i) => (c.reservoir === null ? Math.max(0, g.qte - (st.stock[sorte[i]] | 0)) : Infinity));
  let encore = true;
  while (place > 0 && encore) {
    encore = false;
    for (let i = 0; i < B.length && place > 0; i++) {
      const it = sorte[i];
      if (pour[i] <= 0 || a(it) < 1) continue;
      prendre(it, 1);
      st.stock[it] = (st.stock[it] | 0) + 1;
      versees[it] = (versees[it] | 0) + 1;
      pour[i] -= 1;
      place -= 1;
      encore = true;
    }
  }
  if (!Object.keys(versees).length) {
    const noms = B.map((g) => `${g.qte} ${g.items.map((it) => (DATA.OBJETS[it] ? DATA.OBJETS[it].nom.toLowerCase() : it)).join(' ou ')}`).join(', ');
    return fail(`Il faut ${noms} pour : ${DATA.RECETTES[c.recette].nom.toLowerCase()}.`);
  }
  return { ok: true, case: c.case, versees, stock: { ...st.stock }, capacite: c.capacite, recette: c.recette };
}

// Le pas des chaînes (un consommateur du courant, js/engine/energy.js) : chacune qui a de quoi
// faire sa recette et de la place sur son tas la commence ; celle qui travaille avance tant que le
// courant le permet ; finie, son produit tombe sur le tas. `etat.conso` (mWh/s) pour l'affichage. → le nombre
// de mouvements d'objets : un produit livré, des ingrédients pris dans un coffre (energy.js, `repos`).
export function runChaines(state, dtMs) {
  let mouvements = 0;
  const entrees = entreesDesCoffres(state);
  // (les botteleuses qu'un coffre alimente : leurs fibres ; la carte sort la botte d'une machine pleine)
  if (entrees.length) {
    const avant = fibresEnMachine(state);
    alimenterBotteleuses(state, entrees);
    if (fibresEnMachine(state) !== avant) mouvements += 1;
  }
  if ((!state.chaines || !Object.keys(state.chaines).length) && !entrees.length) return mouvements;
  for (const k of [...new Set([...Object.keys(state.chaines || {}).map(Number), ...entrees])]) {
    const c = etatChaine(state, k);
    if (!c || !c.ok) { if (state.chaines && state.chaines[k]) state.chaines[k].conso = 0; continue; }
    if (alimenter(state, c)) mouvements += 1;
    const st = state.chaines && state.chaines[k];
    if (!st) continue;
    st.conso = 0;
    let left = dtMs, got = 0;
    while (left > 0) {
      if (!st.cycle) {
        if (c.plein) break;
        if (!prelevement(st.stock, c.recette) && alimenter(state, c)) mouvements += 1;
        const pris = prelevement(st.stock, c.recette);
        if (!pris) break;
        for (const [it, n] of Object.entries(pris)) { st.stock[it] -= n; if (st.stock[it] <= 0) delete st.stock[it]; }
        st.cycle = { recette: c.recette, resteMs: c.secondes * 1000, pris };
      }
      const runMs = Math.min(left, st.cycle.resteMs, Math.floor(availableEnergy(state) / c.whParS));
      if (runMs <= 0) break;
      got += drawEnergy(state, runMs * c.whParS);
      st.cycle.resteMs -= runMs;
      left -= runMs;
      if (st.cycle.resteMs > 0) break;
      sortirProduit(state, c, st.cycle.recette);
      mouvements += 1;
      st.cycle = null;
      c.tas += c.coffre === null ? 1 : 0;
      c.plein = pleinDe(state, c);
    }
    st.conso = perSecond(got, dtMs);
  }
  return mouvements;
}
// Les fibres dans toutes les botteleuses.
const fibresEnMachine = (state) => Object.values(state.botteleuses || {}).reduce((n, b) => n + ((b && b.fibres) | 0), 0);

// E-13 : la journée des chaînes d'un monde en ligne, jouée à sa nuit partagée (son horloge est figée le
// jour) : chacune fait d'un coup ce que son stock et une journée (de HEURE_REVEIL à HEURE_NUIT) lui
// permettent, sa production en cours d'abord, jusqu'à ce que son tas soit plein ; sans compter le courant.
// Renvoie le nombre de produits faits.
export function chainesDeLaJournee(state) {
  const entrees = entreesDesCoffres(state);
  // (les botteleuses qu'un coffre alimente : sans carte, leurs bottes sortent tout de suite)
  if (entrees.length) alimenterBotteleuses(state, entrees, true);
  if (!state.chaines && !entrees.length) return 0;
  const T = DATA.TEMPS, jourMs = (T.HEURE_NUIT - T.HEURE_REVEIL) * T.SECONDES_PAR_HEURE * 1000;
  let n = 0;
  for (const k of [...new Set([...Object.keys(state.chaines || {}).map(Number), ...entrees])]) {
    const c = etatChaine(state, k);
    if (!c || !c.ok) continue;
    alimenter(state, c);
    const st = state.chaines && state.chaines[k];
    if (!st) continue;
    let reste = jourMs;
    while (reste > 0 && !c.plein) {
      if (!st.cycle) {
        if (!prelevement(st.stock, c.recette)) alimenter(state, c);
        const pris = prelevement(st.stock, c.recette);
        if (!pris) break;
        for (const [it, q] of Object.entries(pris)) { st.stock[it] -= q; if (st.stock[it] <= 0) delete st.stock[it]; }
        st.cycle = { recette: c.recette, resteMs: c.secondes * 1000, pris };
      }
      if (st.cycle.resteMs > reste) { st.cycle.resteMs -= reste; break; }
      reste -= st.cycle.resteMs;
      sortirProduit(state, c, st.cycle.recette);
      st.cycle = null;
      c.tas += c.coffre === null ? 1 : 0;
      c.plein = pleinDe(state, c);
      n += 1;
    }
    st.conso = 0;
  }
  return n;
}

// Le produit de la recette `id` tombe sur le tas de la chaîne `c` (la première place libre ; un
// tas plein : sur la dernière).
function sortirProduit(state, c, id) {
  const { item, qte } = produitDe(id);
  // (un coffre au bout : le produit y est rangé ; ce qui n'y tient pas tombe sur le tas)
  const range = c.coffre !== null ? rangerAuCoffre(state, c.coffre, item, qte) : 0;
  noteRecipeDone(state, id, 1);
  if (range >= qte) return;
  const p = pied(state, c), pris = new Set(tasDe(state, c).map((m) => `${m.x},${m.y}`));
  const place = TAS_PLACES.find(([dx, dy]) => !pris.has(`${p.x + dx},${p.y + dy}`)) || TAS_PLACES[TAS_PLACES.length - 1];
  poserMorceaux(state, item, 1, 'ferme', [{ x: p.x + place[0], y: p.y + place[1] }], { qte: qte - range, image: item });
}

// Les entonnoirs (de chaîne ou de botteleuse) qu'un coffre ordinaire alimente : la case à droite d'un coffre posé.
export function entreesDesCoffres(state) {
  const C0 = state.coffres, blocs = state.blocs || {};
  if (!C0 || typeof C0 !== 'object') return [];
  const W = farmTerrain(state).LARGEUR, out = [];
  for (const k of Object.keys(C0)) {
    const t = Number(k);
    if (Number.isInteger(t) && (t + 1) % W !== 0 && role(blocs[t + 1]) === 'entonnoir' && coffreMachine(state, t)) out.push(t + 1);
  }
  return out;
}

// Après la reprise d'un bloc (js/engine/blocs.js reprendreBloc) : une chaîne défaite (son
// entonnoir, ses outils) ou qui a perdu son réservoir rend à l'inventaire ce qu'elle avait reçu
// (son stock, et les ingrédients de la production en cours).
export function chainesReprise(state) {
  if (!state.chaines) return;
  for (const k of Object.keys(state.chaines)) {
    const st = state.chaines[k], c = etatChaine(state, Number(k));
    const garde = c && c.recette && !(st.reservoir && c.reservoir === null)
      && compatible(st.stock, c.recette) && (!st.cycle || st.cycle.recette === c.recette);
    if (garde) continue;
    for (const [it, n] of Object.entries(st.stock || {})) if (n > 0) addItem(state, it, n);
    if (st.cycle) for (const [it, n] of Object.entries(st.cycle.pris || {})) if (n > 0) addItem(state, it, n);
    delete state.chaines[k];
  }
}
// Le stock n'a-t-il que des ingrédients de la recette `id` ?
function compatible(stock, id) {
  const ok = new Set(besoins(id).flatMap((g) => g.items));
  return Object.keys(stock || {}).every((it) => ok.has(it));
}

// Le joueur automatique (sans carte ni blocs), une fois les chaînes débloquées : il transforme
// ce qu'il a comme le ferait une chaîne, recette par recette, tant qu'il a de quoi (sans
// courant ni temps : ses chaînes tournent pendant qu'il fait le reste). `ids` : les recettes à
// faire (par défaut l'huile). Renvoie le nombre de produits faits.
export function chainesSansCarte(state, ids = ['huile'], max = Infinity) {
  let n = 0;
  for (const id of ids) {
    const inv = {};
    for (const g of besoins(id)) for (const it of g.items) inv[it] = countItem(state, it);
    for (let pris = prelevement(inv, id); pris && n < max; pris = prelevement(inv, id)) {
      for (const [it, k] of Object.entries(pris)) { takeItem(state, it, k); inv[it] -= k; }
      const { item, qte } = produitDe(id);
      addItem(state, item, qte);
      noteRecipeDone(state, id, 1);
      n += 1;
    }
  }
  return n;
}

// Les coffres qui alimentent une machine prête (une chaîne, une botteleuse) : [{ case, items: [objets qu'elle prend] }].
export function coffresDEntree(state) {
  const out = [];
  for (const e of entreesDesCoffres(state)) {
    const c = etatChaine(state, e);
    if (c) { if (c.ok) out.push({ case: e - 1, items: [...new Set(besoins(c.recette).flatMap((g) => g.items))] }); continue; }
    const m = machineDe(state, e);
    if (m !== null && etatBotteleuse(state, m).ok) out.push({ case: e - 1, items: ['fibre'] });
  }
  return out;
}

// Un villageois vide son sac (`store`) : ce qu'une machine prend va d'abord au coffre qui l'alimente (les fibres du
// faucheur au coffre avant l'entonnoir de la botteleuse), autant qu'il y tient ; `garder(objet)` : ce qu'il garde.
// → { objet: n } apporté.
export function apporterAuxMachines(state, store, garder = null) {
  const out = {};
  for (const k of coffresDEntree(state)) {
    for (const item of k.items) {
      if (garder && garder(item)) continue;
      const lots = lotList(store, item), q = lots.reduce((a, l) => a + l.qty, 0);
      const n = Math.min(q, placeAuCoffre(state, item, k.case));
      if (!(n > 0)) continue;
      rangerLots(coffreDe(state, k.case).items, item, pullLots(lots, n));
      keepLots(store, item, lots);
      out[item] = (out[item] || 0) + n;
    }
  }
  return out;
}

// Ce qu'accepte le coffre de la case `t` posé à une machine (inventory.js objetsDuCoffre) : juste avant un entonnoir,
// les ingrédients de la chaîne (les fibres d'une botteleuse) ; au bout du dernier convoyeur, son produit (la paille
// d'une botteleuse) ; les deux s'il est au bout d'une machine et au début d'une autre. → un Set, ou null (le coffre
// n'est à aucune machine qui sait ce qu'elle fait : il prend tout).
function objetsDuCoffreMachine(state, t) {
  const blocs = state.blocs || {}, W = farmTerrain(state).LARGEUR, ligne = Math.floor(t / W);
  const r = (c) => (c >= 0 && Math.floor(c / W) === ligne ? role(blocs[c]) : null);
  const S = new Set();
  let machine = false;
  // (au début : l'entonnoir juste à droite)
  if (r(t + 1) === 'entonnoir') {
    const c = etatChaine(state, t + 1);
    if (c && c.recette) {
      machine = true;
      for (const g of besoins(c.recette)) for (const it of g.items) S.add(it);
    } else if (!c && machineDe(state, t + 1) !== null) {
      machine = true;
      S.add('fibre');
    }
  }
  // (au bout : le dernier convoyeur juste à gauche)
  if (r(t - 1) === 'convoyeur') {
    const m = machineDe(state, t - 1);
    if (m !== null && etatBotteleuse(state, m).bout === t) {
      machine = true;
      S.add(DATA.PATURAGE.NOURRITURE);
    } else {
      let e = t - 1;
      while (r(e) === 'convoyeur') e -= 1;
      while (r(e) === 'outil') e -= 1;
      if (r(e) === 'reservoir') e -= 1;
      const c = r(e) === 'entonnoir' ? etatChaine(state, e) : null;
      if (c && c.bout === t && c.produit) {
        machine = true;
        S.add(c.produit.item);
      }
    }
  }
  return machine ? S : null;
}
reglerCoffresMachines(objetsDuCoffreMachine);
