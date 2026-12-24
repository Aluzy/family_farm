/* ==========================================================================
   Le port sur l'île (docs/jeu.md). Avec l'abri, le seul bâtiment de l'île au début d'une
   partie : un quai sur la mer, une cale, une halle ouverte, au bout de l'île, relié à la sortie de la
   ferme par un chemin. Les réglages : data/village.json (PORT).
   - Le joueur pose son comptoir au bord de la mer (js/engine/ile/port-ile.js) ; le port du grand monde d'avant
     l'île (son plan, son bâti avec les hameaux) est retiré (lot 1b du ménage).
   Ses niveaux (state.port.niveau) montent par un projet du village (js/engine/ile/projets.js ; bac.js
   monterPortParLeVillage).

   Le commerce (docs/jeu.md E4) : sous la halle, au comptoir, on vend ce qu'on a (l'inventaire et le frigo), à prix
   fixe ; le port ne vend rien. Les prix sont ceux de market.js ; les écritures des Comptes disent « Port : … ».
   - Où est le comptoir : celui que le joueur a posé au bord de la mer (comptoirDuPort, js/engine/ile/port-ile.js).
   - portOuvert(state, ou) : le personnage, sur la case `ou`, est à PORT.PORTEE cases au plus d'une case du
     comptoir, de PORT.HEURES[0] à PORT.HEURES[1] h, et le commerce est ouvert à son niveau (devices.js,
     marcheOuvert : le niveau de l'élément « marche », comme la calèche avant).
   - vendreAuPort : ce qu'on a, tout ce qui a un prix (vendreStockAuPort). Chaque vente compte pour les paliers
     (ventesPort) et pour la valeur exportée de la ferme productive (production.js noterExport) ; l'objectif du jour
     « vendre » se note par l'XP de la vente (levels.js, gainActionXp).
   `o.sansPresence` : le joueur automatique (bot.js), qui n'a pas de carte, compte sa sortie au port en temps
   d'éveil d'après la distance et commerce sans case.
   ========================================================================== */

import { DATA } from './catalog.js';
import { EPS } from './base.js';
import { fail, marcheFerme, marcheOuvert } from './devices.js';
import { clockHours } from './clock.js';
import { encaisserVente, sellableCount, sellPrice } from './market.js';
import { takeStock } from './fridge.js';
import { chroniqueVente } from './chronique.js';
import { bumpCounter } from './campaign.js';
import { farmTerrain } from './terrain.js';
import { noterExport } from './production.js';
import { portIle } from './ile/port-ile.js';
import { estPartieIle } from './ile/jeu.js';
import { casePort, refusPortIle } from './ile/village.js';
import { auSilo, estGrain, siloPlein, takeGrain } from './animals.js';
import { earn } from './compta.js';
import { noterRevenu } from './ile/economie.js';
import { gainActionXp } from './levels.js';


export const PORT = DATA.PORT;
export const NIVEAUX_PORT = PORT.NIVEAUX.length;

// Le niveau du port de la partie (1 à NIVEAUX_PORT), ou 0 : pas de port (le chantier éteint).
export function niveauPort(state) {
  const n = state && state.port && Number.isInteger(state.port.niveau) ? state.port.niveau : PORT.NIVEAU_DEPART;
  return Math.max(1, Math.min(NIVEAUX_PORT, n));
}

// Ce que le port a au niveau n : { quai (sa longueur, en cases), ajoute (Set : les noms de NIVEAUX[].ajoute
// jusqu'à n) }.
export function contenuPort(n) {
  const k = Math.max(1, Math.min(NIVEAUX_PORT, n | 0)), ajoute = new Set();
  for (let i = 0; i < k; i++) for (const a of PORT.NIVEAUX[i].ajoute) ajoute.add(a);
  return { quai: PORT.NIVEAUX[k - 1].quai, ajoute };
}

/* ---------- le commerce (fiche I1b) ---------- */

// Le lieu du port de la partie ({ case, sens, chemin : la longueur de son chemin, en cases }), ou null (le
// chantier éteint, ou pas encore posé). I9c : la partie d'un monde de l'île le porte (state.port.lieu, posé à la mise
// en ligne : poserLieuDuPort) ; le serveur et chaque joueur lisent alors le même, sans rien demander à la page (le pas du
// monde le lit : la tournée d'un villageois).
export function lieuPort(state) {
  const L = state && state.port && state.port.lieu;
  return lieuLisible(L) ? L : null;
}
export function lieuLisible(L) {
  return !!L && typeof L === 'object' && Number.isInteger(L.case) && L.case >= 0 && (L.sens === 1 || L.sens === 3) && Number.isInteger(L.chemin) && L.chemin >= 0;
}

// I9c : le lieu du port de la partie, que le serveur lit à la mise en ligne (worker/src/monde.mjs). Le grand monde
// retiré, rien ne le calcule plus : celui que la partie porte, ou null. → le lieu, ou null.
export function poserLieuDuPort(state) {
  return state && state.port && lieuLisible(state.port.lieu) ? state.port.lieu : null;
}
// Le comptoir du port de la partie : { cases (ses trois cases, sous la halle), devant (la case où l'on se tient
// pour commercer), W }, ou null.
export function comptoirDuPort(state) {
  // (l'île : le comptoir du port que le joueur a posé ; on se tient devant, sous lui)
  if (estPartieIle(state)) {
    const c = casePort(state), W = farmTerrain(state).LARGEUR;
    if (c === null) return null;
    // (le port posé avec son ponton et sa halle : le comptoir au milieu de la halle, js/engine/ile/port-ile.js)
    const d = portIle(state);
    if (d) return { cases: d.comptoir.slice(), devant: d.devant, W };
    const lg = (DATA.ATELIER.BLOCS[DATA.ILE.VILLAGE.PORT] || {}).largeur || 1, cases = [];
    for (let k = 0; k < lg; k++) cases.push(c + k);
    return { cases, devant: c + W, W };
  }
  return null;
}

// La distance (en cases, d'un centre à l'autre) de la case `ou` à la case du comptoir la plus proche ; Infinity
// sans comptoir ou sans case.
export function distanceAuComptoir(state, ou) {
  const c = comptoirDuPort(state);
  if (!c || !Number.isInteger(ou) || ou < 0) return Infinity;
  const x = ou % c.W, y = Math.floor(ou / c.W);
  // (I9a2 : la racine carrée, exacte partout, et non Math.hypot : un geste au port se rejoue au serveur et chez chacun)
  return Math.min(...c.cases.map((i) => { const dx = (i % c.W) - x, dy = Math.floor(i / c.W) - y; return Math.sqrt(dx * dx + dy * dy); }));
}

// « 6 h », « 21 h 30 »
const heure = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return mm ? `${hh} h ${String(mm).padStart(2, '0')}` : `${hh} h`; };

// Les heures du port, en mots : « de 6 h à 21 h ».
export function heuresPort() {
  const [a, b] = PORT.HEURES;
  return `de ${heure(a)} à ${heure(b)}`;
}

// Le port est-il dans ses heures ? (`h` : à cette heure-là, plutôt que l'heure de la partie)
export function portDansSesHeures(state, h = clockHours(state)) {
  const [a, b] = PORT.HEURES;
  return h + EPS >= a && h < b - EPS;
}

// Où est le port, en mots (loin de lui) : le ponton que le joueur a bâti au bord de la mer.
export function ouEstLePort() {
  return `Le port est le ponton que tu as bâti au bord de la mer : son comptoir, sous la halle, est ouvert ${heuresPort()}.`;
}

// Peut-on commercer au port, le personnage sur la case `ou` ? { ok, raison, dist }. `o.sansPresence` : sans
// case (le joueur automatique) : seuls le chantier, le niveau et les heures comptent.
export function portOuvert(state, ou = null, o = {}) {
  // (l'île : le comptoir posé, le village fondé, docs/jeu.md)
  if (estPartieIle(state)) { const r = refusPortIle(state); if (r) return { ok: false, raison: r, dist: Infinity }; }
  if (!marcheOuvert(state)) return { ok: false, raison: marcheFerme(state), dist: Infinity };
  const dist = o.sansPresence ? 0 : distanceAuComptoir(state, ou);
  if (dist > PORT.PORTEE + EPS) return { ok: false, raison: `Tu n'es pas au port. ${ouEstLePort()}`, dist };
  if (!portDansSesHeures(state, Number.isFinite(o.heure) ? o.heure : clockHours(state))) return { ok: false, raison: `Le comptoir est fermé : il ouvre ${heuresPort()}.`, dist };
  return { ok: true, raison: null, dist };
}

// Ce que le joueur peut y vendre : [item] (ce qu'il a, l'inventaire et le frigo, tout ce qui a un prix).
export function vendablesPort(state) {
  return Object.keys(DATA.OBJETS).filter((k) => vendableAuPortIle(state, k) && Math.floor(sellableCount(state, k) + EPS) >= 1);
}

// Le joueur (sur la case `ou`) vend `qty` unités de `item` au port. → { ok, sold, gain } ou le refus.
export function vendreAuPort(state, item, qty, ou = null, o = {}) {
  const ici = portOuvert(state, ou, o);
  if (!ici.ok) return fail(ici.raison);
  return vendreStockAuPort(state, item, qty);
}

// L'île (24 novembre) : le port achète directement ce que le joueur a, l'inventaire puis le frigo (market.js
// takeStock) ; plus de chargement à porter. Tout ce qui a un prix se vend. → { ok, sold, gain } ou le refus.
const vendableAuPortIle = (state, item) => !!DATA.OBJETS[item] && !DATA.OBJETS[item].invendable && sellPrice(item, state) > 0;
export function vendreStockAuPort(state, item, qty) {
  const def = DATA.OBJETS[item];
  if (!def) return fail('Objet inconnu.');
  if (!vendableAuPortIle(state, item)) return fail(`${def.nom} ne se vend pas.`);
  const pris = [];   // (F24 : chaque unité se paie selon sa note)
  const n = takeStock(state, item, Math.min(Math.floor(Number(qty)) || 0, Math.floor(sellableCount(state, item) + EPS)), pris);
  if (!(n > 0)) return fail(`${def.nom} : tu n'en as pas.`);
  const gain = encaisserVente(state, item, n, 'Port', pris);
  bumpCounter(state, 'ventesPort', gain);   // (les paliers de l'île, paliers.js : ventesPort)
  noterExport(state, item, n);              // (la valeur exportée : la ferme productive, production.js)
  chroniqueVente(state, item);              // (la première vente au port, dans la chronique)
  return { ok: true, sold: n, gain };
}

// Le grenier (DATA.SILO.GROS) : le Silo plein, le voilier achète en gros, sans qu'on aille au port (il doit être ouvert) :
// LOT grains de `item`, pris au Silo, BONUS fois le prix du port. → la raison du refus, ou null.
export function refusEnGros(state, item) {
  const G = DATA.SILO.GROS, def = DATA.OBJETS[item];
  if (!def || !estGrain(item)) return 'Ce n\'est pas un grain.';
  if (!state.silo || !state.silo.construit) return 'Construis d\'abord le Silo.';
  if (!siloPlein(state)) return 'Le voilier n\'achète en gros qu\'un Silo plein.';
  if (auSilo(state, item) + EPS < G.LOT) return `${def.nom} : il en faut ${G.LOT} au Silo.`;
  if (!vendableAuPortIle(state, item)) return `${def.nom} ne se vend pas.`;
  const ici = portOuvert(state, null, { sansPresence: true });
  return ici.ok ? null : ici.raison;
}

// Ce que le voilier paie un lot de `item`.
export function prixEnGros(state, item) {
  const G = DATA.SILO.GROS;
  return Math.round(G.LOT * sellPrice(item, state) * G.BONUS);
}

// Vend un lot de `item` du Silo au voilier. → { ok, sold, gain } ou le refus.
export function vendreEnGros(state, item) {
  const r = refusEnGros(state, item);
  if (r) return fail(r);
  const G = DATA.SILO.GROS, gain = prixEnGros(state, item);
  takeGrain(state, item, G.LOT, 'silo');
  earn(state, gain, `Vente en gros au voilier : ${DATA.OBJETS[item].nom}`, G.LOT);
  noterRevenu(state, 'joueur', gain);
  gainActionXp(state, 'vendre', gain);
  bumpCounter(state, 'ventesPort', gain);
  noterExport(state, item, G.LOT);
  chroniqueVente(state, item);
  return { ok: true, sold: G.LOT, gain };
}
