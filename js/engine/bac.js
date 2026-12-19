/* ==========================================================================
   Le bac (le voilier, dès le port de niveau BAC.QUOTIDIEN) et les niveaux du port (le chantier « l'île à bâtir »,
   docs/jeu.md § 9.4). Les réglages : data/village.json (PORT.BAC, PORT.NIVEAUX). La scène : js/carte/ferme/voilier.js.

   La vente est libre (port.js) : au comptoir, tout se vend, sans quota ni attente. Le bac « emporte tout ce qu'on
   lui donne » : ce que les paniers des villageois et les commerces lui confient attend sur le quai, en caisses
   (state.port.vendu), et part avec lui. C'est lui qui amène les nouveaux villageois (villageois.js : jourDeBac,
   l'heure du bac) et, le lundi, la commande de la semaine (commande-voilier.js).

   Il accoste tous les BAC.PERIODE jours (les jours multiples de PERIODE), de BAC.HEURES[0] à BAC.HEURES[1] h ; dès le
   port de niveau BAC.QUOTIDIEN, c'est le voilier, chaque jour. Sa venue se déduit du jour : avancerBac (la page à
   chaque veille, la nuit, et chaque fonction d'ici qui lit le port) traite les passages qui ont eu lieu depuis le
   dernier traité (BAC.RATTRAPAGE au plus, les plus récents), puis son départ. À son départ : les caisses partent.

   state.port (né avec la partie, ou au premier besoin : portDe) = {
     niveau (1 à NIVEAUX_PORT), passe (le dernier jour de bac dont l'arrivée est traitée), parti (celui dont le
     départ l'est), vendu ({ objet: n } : confié au bac depuis son dernier départ : les caisses du quai), avis
     ([{ quoi, … }] : ce que la page doit dire au joueur), lieu, hebdo, bilanHebdo, touristes }.
   Les commandes du bac, le catalogue d'import et le chantier du port payé en matériaux du jeu d'avant sont retirés :
   le port de l'île monte d'un niveau par un projet du village (monterPortParLeVillage, js/engine/ile/projets.js).
   ========================================================================== */

import { DATA, prixIle } from './catalog.js';
import { EPS } from './base.js';
import { nouveauPort } from './village.js';
import { clockHours, nightActive } from './clock.js';
import { cropProduct } from './crops.js';
import { cowCount, sheepCount } from './animals.js';
import { lieuLisible, niveauPort } from './port.js';
import { vendrePaniers } from './bourse.js';
import { commercesAuBac } from './artisans.js';
import { noterChronique } from './chronique.js';
import { avancerHebdo, reparerBilanHebdo, reparerHebdo } from './commande-voilier.js';

const B = () => DATA.PORT.BAC;
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
// (le voilier, docs/jeu.md § 9.4 : dès le port de niveau BAC.QUOTIDIEN, il passe chaque jour)
const periode = (state) =>
  state && niveauPort(state) >= (B().QUOTIDIEN || Infinity) ? 1 : Math.max(1, Math.floor(Number(B().PERIODE) || 1));

/* ---------- les jours du bac ---------- */

// Le jour `jour` est-il un jour de bac ? (les jours multiples de PORT.BAC.PERIODE)
export function jourDeBac(state, jour = jourDe(state)) {
  return Number.isInteger(jour) && jour >= 1 && jour % periode(state) === 0;
}

// Le prochain jour de bac à partir de `jour` (compris).
export function prochainBac(state, jour = jourDe(state)) {
  const p = periode(state);
  return Math.ceil(Math.max(1, jour) / p) * p;
}

// Le dernier jour de bac avant `jour` (exclu), ou 0.
function bacAvant(state, jour) {
  const p = periode(state);
  return Math.floor((jour - 1) / p) * p;
}

// L'heure du jeu (décimale) ; la nuit, la journée est finie.
const heure = (state) => clockHours(state);

// Le bac est-il à quai en ce moment ? (un jour de bac, de HEURES[0] à HEURES[1] h, de jour)
export function bacAQuai(state) {
  if (nightActive(state) || !jourDeBac(state)) return false;
  const h = heure(state), [a, b] = B().HEURES;
  return h + EPS >= a && h < b - EPS;
}

// « 9 h à 17 h »
export function heuresBac() {
  const [a, b] = B().HEURES;
  return `de ${a} h à ${b} h`;
}

/* ---------- le port de la partie ---------- */

// Le port d'une partie neuve du chantier : village.js nouveauPort (le dernier bac d'avant `jour` compte pour passé).
export { nouveauPort };

// Le port d'une sauvegarde (portDe) : ce qui se lit est gardé, le reste remis (les commandes du bac, les imports, le
// chantier et les plants sauvages du jeu d'avant s'effacent).
export function reparerPort(p, jour = 1) {
  const o = objet(p) ? p : {};
  const d = nouveauPort(jour);
  const N = DATA.PORT.NIVEAUX.length;
  const nombres = (x) => {
    const out = {};
    if (objet(x)) for (const [k, n] of Object.entries(x)) if (DATA.OBJETS[k] && Number.isInteger(n) && n > 0) out[k] = n;
    return out;
  };
  return {
    niveau: Number.isInteger(o.niveau) ? Math.max(1, Math.min(N, o.niveau)) : d.niveau,
    passe: Number.isInteger(o.passe) && o.passe >= 0 ? o.passe : d.passe,
    parti: Number.isInteger(o.parti) && o.parti >= 0 ? o.parti : d.parti,
    vendu: nombres(o.vendu),
    avis: [],
    // (I9c : le lieu du port, dans la partie d'un monde de l'île : port.js poserLieuDuPort)
    ...(lieuLisible(o.lieu) ? { lieu: { case: o.lieu.case, sens: o.lieu.sens, chemin: o.lieu.chemin } } : {}),
    // (la commande de la semaine du voilier et son bilan : commande-voilier.js)
    ...(reparerHebdo(o.hebdo) ? { hebdo: reparerHebdo(o.hebdo) } : {}),
    ...(objet(o.bilanHebdo) ? { bilanHebdo: reparerBilanHebdo(o.bilanHebdo) } : {}),
    // (les achats du jour des touristes du voilier : touristes.js, qui relit leur forme)
    ...(objet(o.touristes) ? { touristes: o.touristes } : {}),
  };
}

// Le port de la partie (créé s'il manque : une partie d'essai d'avant la fiche I1c).
export function portDe(state) {
  if (!objet(state.port)) state.port = nouveauPort(jourDe(state));
  const p = state.port;
  if (!objet(p.vendu) || !Array.isArray(p.avis) || 'commandes' in p) {
    state.port = reparerPort(p, jourDe(state));
  }
  return state.port;
}

/* ---------- le passage du bac ---------- */

// Les passages du bac qui ont eu lieu et ne sont pas traités, puis son départ. `o.nuit` : la journée est finie
// (runNight : le bac du jour est passé et reparti). → { arrivees: [jours], depart (bool) } ou null.
export function avancerBac(state, o = {}) {
  const p = portDe(state);
  if (!p) return null;
  const jour = jourDe(state), fini = !!o.nuit || nightActive(state), h = heure(state), [a, b] = B().HEURES;
  const dernier = jourDeBac(state, jour) && (fini || h + EPS >= a) ? jour : bacAvant(state, jour);
  const arrivees = [];
  if (dernier > p.passe) {
    const per = periode(state), max = Math.max(1, Math.floor(Number(B().RATTRAPAGE) || 1));
    const jours = [];
    for (let j = dernier; j > p.passe && jours.length < max; j -= per) jours.unshift(j);
    // (les passages plus anciens que RATTRAPAGE sont perdus)
    for (const j of jours) arriveeDuBac(state, p, j);
    p.passe = dernier;
    arrivees.push(...jours);
  }
  let depart = false;
  if (p.parti < p.passe && (p.passe < jour || fini || h >= b - EPS)) {
    p.parti = p.passe;
    if (Object.keys(p.vendu).length) depart = true;
    p.vendu = {};
  }
  // (le voilier quotidien apporte la commande de la semaine, le lundi : commande-voilier.js)
  avancerHebdo(state, p);
  return { arrivees, depart };
}

// Le bac du jour `jour` accoste.
function arriveeDuBac(state, p, jour) {
  // (fiche I4, bourse.js : le panier de chaque villageois se vend pour lui, et part dans les caisses ; sa commande
  // arrive, qui a de quoi en passe une)
  const vg = vendrePaniers(state, jour, p.vendu);
  // (fiche I5a, artisans.js : chaque commerce confie au bac ce qui dépasse de sa boutique, pour sa bourse)
  commercesAuBac(state, jour, p.vendu);
  const ventes = Object.values(vg.ventes).reduce((t, n) => t + n, 0);
  p.avis.push({ quoi: 'bac', jour, ...(ventes ? { ventesVillageois: ventes } : {}) });
}

// Ce que la page doit dire au joueur : [{ quoi: 'bac', jour, ventesVillageois? }, …] ; retirés.
export function prendreAvisBac(state) {
  const p = objet(state.port) ? state.port : null;
  if (!p || !Array.isArray(p.avis) || !p.avis.length) return [];
  const out = p.avis;
  p.avis = [];
  return out;
}

/* ---------- ce qui part avec le bac ---------- */

// Le volume d'une unité de `item` (BAC.VOLUMES pour les lourds, un sinon).
export function volumeDe(item) {
  const v = B().VOLUMES && B().VOLUMES[item];
  return Number.isInteger(v) && v > 0 ? v : 1;
}

// Les caisses sur le quai : une par BAC.CAISSE volumes confiés depuis le dernier départ, CAISSES_MAX au plus.
export function caissesAQuai(state) {
  const p = objet(state.port) ? state.port : null;
  if (!p || !objet(p.vendu)) return 0;
  const vol = Object.entries(p.vendu).reduce((t, [k, n]) => t + n * volumeDe(k), 0);
  return vol > 0 ? Math.min(Math.max(1, Number(B().CAISSES_MAX) || 1), Math.ceil(vol / Math.max(1, Number(B().CAISSE) || 1))) : 0;
}

/* ---------- ce que le joueur sait produire ---------- */

// Ce que le joueur sait produire (ce que la commande de la semaine peut demander, commande-voilier.js) : les cultures qu'il a récoltées,
// les plats qu'il a préparés (pas les transformations), les œufs, la laine et le lait de ses bêtes ; ce qui se vend.
export function savoirProduire(state) {
  const k = (state.campagne && state.campagne.compteurs) || {};
  const out = new Set();
  for (const c of Array.isArray(k.cultures) ? k.cultures : []) if (DATA.CULTURES[c]) out.add(cropProduct(c));
  for (const r of Array.isArray(k.plats) ? k.plats : []) if (DATA.RECETTES[r] && DATA.OBJETS[r]) out.add(r);
  if (state.poulailler && state.poulailler.poules > 0) out.add('oeuf');
  if (state.paturage && Array.isArray(state.paturage.moutons) && sheepCount(state) > 0) out.add('laine');
  if (state.paturage && Array.isArray(state.paturage.vaches) && cowCount(state) > 0) out.add('lait');
  return [...out].filter((it) => DATA.OBJETS[it] && !DATA.OBJETS[it].invendable && prixIle(it) > 0).sort();
}

/* ---------- les niveaux du port ---------- */

// Le prochain niveau du port : { niveau, pieces (le prix du projet du village), quai } ; null au dernier.
export function prochainNiveau(state) {
  const p = portDe(state);
  if (!p) return null;
  const n = niveauPort(state), N = DATA.PORT.NIVEAUX;
  if (n >= N.length) return null;
  const def = N[n];
  return { niveau: n + 1, pieces: (def.prix && def.prix.pieces) || 0, quai: def.quai };
}

// L'île : le projet « développer le port », payé par la bourse du village (js/engine/ile/projets.js) : le port monte d'un
// niveau. → le niveau, ou null.
export function monterPortParLeVillage(state) {
  const p = portDe(state);
  if (!p) return null;
  p.niveau = Math.min(DATA.PORT.NIVEAUX.length, niveauPort(state) + 1);
  noterChronique(state, 'port', { niveau: p.niveau });
  return p.niveau;
}

/* ---------- pour la page et la scène ---------- */

// L'état du bac : { aQuai, jour (aujourd'hui), prochain (le prochain jour de bac à venir, aujourd'hui compris s'il
// n'est pas encore reparti), heures, caisses, niveau }.
export function etatBac(state) {
  const p = portDe(state);
  if (!p) return null;
  avancerBac(state);
  const j = jourDe(state), h = heure(state), [, b] = B().HEURES;
  const prochain = jourDeBac(state, j) && !nightActive(state) && h < b - EPS ? j : prochainBac(state, j + 1);
  return { aQuai: bacAQuai(state), jour: j, prochain, heures: B().HEURES.slice(), caisses: caissesAQuai(state), niveau: niveauPort(state) };
}
