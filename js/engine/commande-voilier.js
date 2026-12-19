/* js/engine/commande-voilier.js — la commande de la semaine du voilier (docs/jeu.md § 9.4).

   Dès le port de niveau PORT.BAC.QUOTIDIEN, le voilier passe chaque jour (bac.js) ; le lundi, il apporte une
   commande : SORTES objets différents que le joueur sait produire (objetsDemandables), d'une valeur au prix de l'île
   qui grandit avec son niveau (HEBDO.VALEUR, du niveau 1 au dernier). Le joueur dépose ce qu'elle demande dans la
   caisse du ponton, depuis son sac, en une ou plusieurs fois (deposerCommande) ; un objet reste grisé sur le
   parchemin tant qu'il n'y est pas en entier. Complète, elle est payée HEBDO.PAIEMENT fois le prix de l'île, plus
   1 XP par pièce et HEBDO.XP. Pas finie au lundi suivant (l'arrivée du voilier), elle est manquée : ce qui est dans la
   caisse revient au joueur (son sac, le reste aux coffres), et le voilier en apporte une autre.

   state.port.hebdo = { semaine (le numéro de la semaine : le jour 1 est un lundi), jour (le passage qui l'a apportée),
   lignes: [{ objet, quantite, depose, lots (les morceaux de lots déposés, à rendre) }], faite (honorée) } ;
   state.port.bilanHebdo = { honorees, manquees, points (la part des commandes dans la réputation de l'île :
   REPUTATION.COMMANDE de plus par commande honorée, de moins par commande manquée, de 0 à COMMANDES_MAX : reputation.js) }.
   Le tirage vient de la graine de la partie et du numéro de la semaine (sans toucher au hasard de la partie). */

import { DATA, prixIle } from './catalog.js';
import { mulberry32 } from './base.js';
import { hache } from './hache.js';
import { farmSeed } from './terrain.js';
import { fail } from './devices.js';
import { earn } from './compta.js';
import { gainXp, levelCount } from './levels.js';
import { countSac, keepLots, lotList, pullLots, rentrerLots } from './inventory.js';
import { niveauPort } from './port.js';
import { avancerBac, portDe, savoirProduire } from './bac.js';

const H = () => DATA.PORT.HEBDO;
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const nom = (k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom.toLowerCase() : k);

/**
 * Le numéro de la semaine du jour `jour` (le jour 1 est un lundi : les jours 1 à 7 font la semaine 1).
 * @param {number} jour
 */
export function semaineDu(jour) {
  return Math.floor((Math.max(1, Math.floor(Number(jour) || 1)) - 1) / 7) + 1;
}

/**
 * Le voilier passe-t-il chaque jour (le port de niveau BAC.QUOTIDIEN) ?
 * @param {object} state
 */
export function voilierQuotidien(state) {
  return niveauPort(state) >= (DATA.PORT.BAC.QUOTIDIEN || Infinity);
}

/**
 * Ce qu'une commande peut demander : ce que le joueur sait produire (bac.js savoirProduire) et HEBDO.BASE.
 * @param {object} state
 */
export function objetsDemandables(state) {
  const base = (H().BASE || []).filter((k) => DATA.OBJETS[k] && prixIle(k) > 0);
  return [...new Set([...savoirProduire(state), ...base])].sort();
}

/**
 * La valeur d'une commande au prix de l'île, au niveau du joueur : de VALEUR[0] (niveau 1) à VALEUR[1] (le dernier).
 * @param {object} state
 */
export function valeurHebdo(state) {
  const [a, b] = H().VALEUR;
  const N = levelCount();
  const n = (state.progression && state.progression.niveau) || 1;
  return Math.round(a + (b - a) * Math.min(1, Math.max(0, (n - 1) / Math.max(1, N - 1))));
}

/**
 * La commande de la semaine `semaine`, apportée au passage `jour`.
 * @param {object} state
 * @param {number} semaine
 * @param {number} jour
 */
export function tirerCommandeHebdo(state, semaine, jour) {
  const C = H();
  const rnd = mulberry32(hache(`${farmSeed(state) || 'ile'}:hebdo:${semaine}`));
  const reste = objetsDemandables(state);
  const [s0, s1] = C.SORTES;
  const n = Math.min(reste.length, s0 + Math.floor(rnd() * (s1 - s0 + 1)));
  const part = valeurHebdo(state) / Math.max(1, n);
  const lignes = [];
  for (let k = 0; k < n; k++) {
    const item = reste.splice(Math.floor(rnd() * reste.length), 1)[0];
    const v = part * (1 + ((rnd() * 2 - 1) * (Number(C.ECART) || 0)) / 100);
    const quantite = Math.max(1, Math.min(C.QUANTITE, Math.round(v / prixIle(item))));
    lignes.push({ objet: item, quantite, depose: 0, lots: [] });
  }
  return { semaine, jour, lignes, faite: false };
}

/**
 * Ce que paie la commande `h` : { valeur (au prix de l'île), pieces (PAIEMENT fois), xp (une par pièce, plus XP) }.
 * @param {object} h
 */
export function paiementHebdo(h) {
  const valeur = h.lignes.reduce((t, l) => t + l.quantite * prixIle(l.objet), 0);
  const pieces = Math.round(valeur * (Number(H().PAIEMENT) || 1));
  return { valeur, pieces, xp: pieces + Math.max(0, Math.floor(Number(H().XP) || 0)) };
}

/**
 * La commande d'une sauvegarde, relue (ce qui ne se lit pas : null).
 * @param {object} h
 */
export function reparerHebdo(h) {
  if (!objet(h) || !Number.isInteger(h.semaine) || !Array.isArray(h.lignes)) return null;
  const lignes = h.lignes
    .filter((l) => objet(l) && DATA.OBJETS[l.objet] && Number.isInteger(l.quantite) && l.quantite > 0)
    .map((l) => ({
      objet: l.objet,
      quantite: l.quantite,
      depose: Number.isInteger(l.depose) ? Math.max(0, Math.min(l.quantite, l.depose)) : 0,
      lots: Array.isArray(l.lots) ? l.lots.filter((x) => objet(x) && x.qty > 0) : [],
    }));
  return { semaine: h.semaine, jour: Number.isInteger(h.jour) ? h.jour : 0, lignes, faite: !!h.faite };
}

/**
 * Le bilan d'une sauvegarde : { honorees, manquees }.
 * @param {object} b
 */
export function reparerBilanHebdo(b) {
  const n = (v) => (Number.isInteger(v) && v > 0 ? v : 0);
  return {
    honorees: n(objet(b) && b.honorees),
    manquees: n(objet(b) && b.manquees),
    points: Math.min(DATA.PORT.REPUTATION.COMMANDES_MAX, n(objet(b) && b.points)),
  };
}

// Les points de réputation d'une commande honorée (`signe` 1) ou manquée (-1), bornés.
function pointsCommande(bilan, signe) {
  const R = DATA.PORT.REPUTATION;
  bilan.points = Math.max(0, Math.min(R.COMMANDES_MAX, bilan.points + signe * R.COMMANDE));
}

// Ce qui est dans la caisse revient au joueur (son sac ; ce qui n'y tient pas, aux coffres).
function rendreCaisse(state, h) {
  const rendu = {};
  for (const l of h.lignes) {
    if (l.lots.length) rentrerLots(state, l.objet, l.lots, 'coffre');
    if (l.depose > 0) rendu[l.objet] = l.depose;
    l.lots = [];
  }
  return rendu;
}

/**
 * Après les passages du voilier (bac.js avancerBac, le port `p`) : la semaine du dernier passage a-t-elle sa
 * commande ? Sinon, celle d'avant, pas finie, est manquée (sa caisse rendue), et le voilier en apporte une autre.
 * @param {object} state
 * @param {object} p le port de la partie
 */
export function avancerHebdo(state, p) {
  if (!voilierQuotidien(state) || !(p.passe >= 1)) return;
  const s = semaineDu(p.passe);
  const h = objet(p.hebdo) ? p.hebdo : null;
  if (h && h.semaine >= s) return;
  p.bilanHebdo = reparerBilanHebdo(p.bilanHebdo);
  if (h && !h.faite) {
    const rendu = rendreCaisse(state, h);
    p.bilanHebdo.manquees += 1;
    pointsCommande(p.bilanHebdo, -1);
    p.avis.push({ quoi: 'hebdo-manquee', semaine: h.semaine, rendu });
  }
  p.hebdo = tirerCommandeHebdo(state, s, p.passe);
  p.avis.push({ quoi: 'hebdo', semaine: s });
}

/**
 * La commande de la semaine (le voilier avancé), ou null (pas de voilier quotidien, ou pas encore venu).
 * @param {object} state
 */
export function commandeHebdo(state) {
  if (!voilierQuotidien(state)) return null;
  const p = portDe(state);
  avancerBac(state);
  return objet(p.hebdo) ? p.hebdo : null;
}

// Elle est complète : payée, l'XP gagnée.
function honorerHebdo(state, p, h) {
  const pay = paiementHebdo(h);
  for (const l of h.lignes) l.lots = [];
  h.faite = true;
  earn(state, pay.pieces, 'Commande du voilier');
  gainXp(state, pay.xp);
  p.bilanHebdo = reparerBilanHebdo(p.bilanHebdo);
  p.bilanHebdo.honorees += 1;
  pointsCommande(p.bilanHebdo, 1);
  return pay;
}

/**
 * Le joueur dépose dans la caisse du ponton, depuis son sac, jusqu'à `quantite` `item` (ce qui manque à la commande au
 * plus). La commande complète est payée. → { ok, objet, n, ligne, complet (cet objet y est en entier), faite, pieces,
 * xp } ou le refus.
 * @param {object} state
 * @param {string} item
 * @param {number} quantite
 */
export function deposerCommande(state, item, quantite = Infinity) {
  if (!voilierQuotidien(state)) return fail('Le voilier ne passe pas encore : il faut le port de niveau 5.');
  const p = portDe(state);
  avancerBac(state);
  const h = objet(p.hebdo) ? p.hebdo : null;
  if (!h) return fail("Le voilier n'a pas encore apporté de commande.");
  if (h.faite) return fail('La commande de la semaine est honorée : le voilier en apportera une autre lundi.');
  const l = h.lignes.find((x) => x.objet === item);
  if (!l) return fail(`La commande ne demande pas de ${nom(item)}.`);
  const manque = l.quantite - l.depose;
  if (manque <= 0) return fail(`La caisse a déjà tout ce qu'il faut de ${nom(item)}.`);
  const n = Math.min(manque, Math.max(0, Math.floor(quantite)), countSac(state, item));
  if (n <= 0) return fail(`Tu n'as pas de ${nom(item)} dans ton sac.`);
  const lots = lotList(state.inventaire, item);
  const pris = pullLots(lots, n);
  keepLots(state.inventaire, item, lots);
  l.lots.push(...pris);
  l.depose += n;
  const complet = l.depose >= l.quantite;
  if (!h.lignes.every((x) => x.depose >= x.quantite))
    return { ok: true, objet: item, n, ligne: l, complet, faite: false, pieces: 0, xp: 0 };
  const pay = honorerHebdo(state, p, h);
  return { ok: true, objet: item, n, ligne: l, complet, faite: true, pieces: pay.pieces, xp: pay.xp };
}
