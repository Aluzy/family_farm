import { DATA, prixIle } from './catalog.js';
import { canPay, fail, NO_COINS, pay } from './devices.js';
import { earn } from './compta.js';
import { clockHours, nightActive } from './clock.js';
import { mulberry32 } from './base.js';
import { hache } from './hache.js';
import { farmSeed, farmTerrain } from './terrain.js';
import { addItem } from './inventory.js';
import { stockCount, takeStock } from './fridge.js';
import { takeWheat, wheatTotal } from './animals.js';
import { goutPour } from './amitie.js';
import { villageoisDe, trouverVillageois } from './villageois.js';
import { journeeDuVillage } from './villageois-journee.js';
import { blocBloque, casesCouvertes, memoEnLot, parBlocs } from './blocs.js';
import { noterRevenu } from './ile/economie.js';
import { niveauPort } from './port.js';
import { noterTransfert } from './mouvements.js';


/* ---------- la part, la bourse et l'étal (le chantier « l'île à bâtir », fiche I4) ----------

   La part (VILLAGE.PART, 30 %) : chaque nuit (villageoisNuit, après les repas de tous), un villageois garde la part de
   la valeur de ce que son travail a produit ce jour-là (J.produit, au prix de l'île : catalog.js prixIle ; moins ce
   qu'il a pris au coffre pour le faire, J.utilise : la cuisine ne prend que sur ce qu'elle ajoute). Elle est prise
   sur le produit, jamais sur la caisse (B-1 : pas de dette) : des objets de sa récolte, les plus chers d'abord, qui
   quittent le coffre de la ferme (l'inventaire, le réfrigérateur, le blé du Silo) pour son panier (v.panier) ; ce qui
   en est déjà parti (vendu, mangé) ne se reprend pas. Un reste plus petit qu'un objet attend le lendemain (v.reste,
   jamais plus que l'objet le plus cher de sa journée). La tournée du port ne prend rien (ses pièces sont celles du
   joueur). J.part : la valeur prise (le tableau la compte dans son coût, tableau.js). Le panier se vend pour lui au
   passage suivant du bac (vendrePaniers, appelé par bac.js à l'arrivée du bac) : sa bourse (v.bourse) ; les objets
   partent avec le bac, dans ses caisses (state.port.vendu).

   La bourse dépensée (VILLAGE.BOURSE) :
   - au coffre commun (F22 : il remplace l'étal du joueur ; plus bas) : chaque lot y garde son déposant (state.commun).
     Chaque jour, achatsDuJour décide qui y va (dans l'ordre des id, un objet chacun au plus, ACHATS) : ce qu'il adore,
     ce dont il a besoin (BESOINS : un vêtement, un meuble, une fois chacun ; v.affaires), puis ce qu'il aime, s'il a
     de quoi le payer ; jamais ce qu'il déteste, ni ce qu'il y a mis. Sa journée (villageois-journee.js) lui donne un
     créneau de la fin d'après-midi devant le coffre commun (le but « commun ») ; le moteur fait l'achat au milieu de ce
     créneau (avancerAchats, à chaque pas de la ferme ; la nuit fait celui qu'on n'a pas vu : achatsNuit). L'objet
     quitte le coffre commun, ses pièces vont au déposant (« Coffre commun : … »), son plaisir monte sa cible de bonheur
     cette nuit-là (v.plaisir : BONHEUR.adore, aime, besoin) ;
   - puis aux commerces (le lot 5) ;
   - enfin par le bac (IMPORT) : au passage du bac, qui a IMPORT.SEUIL pièces ou plus commande pour lui un objet qu'il
     adore (le prix de l'île × MARGE %, MIN au moins ; IMPORT.MAX au plus, sans descendre sous IMPORT.GARDE pièces) :
     l'argent quitte l'île ; l'objet arrive au passage suivant (v.commande ; ce qui se mange va à ses provisions, le
     reste à ses affaires), et son plaisir (IMPORT.BONHEUR) cette nuit-là.

   Ce qui se mange, il le mange (v.provisions : à son prochain repas, avant la boîte commune ; J.siens, que le tableau
   ne compte pas : il l'a payé).

   Ce que la partie garde (format 93) : v.panier ({ objet: n }), v.reste (pièces), v.achat ({ jour, objet } : son achat
   du jour), v.achats ([{ jour, objet, prix, ou ('commun' | 'bac'), l'étal d'avant : 'etal' }] : les ACHATS_GARDES derniers), v.affaires ({ objet:
   n } : ses vêtements et ses meubles), v.provisions ({ objet: n } : ce qu'il s'est acheté à manger), v.commande ({ objet, n, prix (pour tout), arrive } ou null), v.plaisir ({ jour, bonheur } ou
   null), v.vente ({ jour, pieces } : la dernière vente de son panier) ; state.commun. Des entiers partout.
   Les tests : tests/engine/village-bourse.test.mjs. */

const VG = () => DATA.VILLAGE || {};
const BO = () => VG().BOURSE || {};
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const entier = (n) => (Number.isFinite(Number(n)) ? Math.round(Number(n)) : 0);
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
const nom = (o) => (DATA.OBJETS[o] ? DATA.OBJETS[o].nom : o);

// La valeur d'une unité de `o` sur l'île (0 : ce qui ne se vend pas, les pièces de la tournée).
export function valeurIle(o) {
  const d = DATA.OBJETS[o];
  return d && !d.invendable ? Math.max(0, entier(prixIle(o))) : 0;
}

/* ---------- la part ---------- */

// La part, en % (0 à 100).
export function partPct() {
  return Math.max(0, Math.min(100, Math.floor(Number(VG().PART) || 0)));
}

// Combien la ferme en a (le blé : l'inventaire et le Silo ; le reste : l'inventaire et le réfrigérateur).
function dispo(state, o) {
  return o === DATA.SILO.ITEM ? Math.floor(wheatTotal(state) + 1e-9) : Math.floor(stockCount(state, o) + 1e-9);
}
function prendre(state, o, n) {
  if (o === DATA.SILO.ITEM) return takeWheat(state, n, 'inventaire') ? n : 0;
  return takeStock(state, o, n);
}

// Ce que sa part vaudrait pour une journée (J : { produit, utilise }) : { net (sa valeur : le produit moins ce qu'il a
// pris), du (la part de net) }.
export function partDue(J, pct = partPct()) {
  let brut = 0, pris = 0;
  for (const [o, n] of Object.entries(objet(J && J.produit) ? J.produit : {})) if (o !== 'pieces') brut += Math.max(0, entier(n)) * valeurIle(o);
  for (const [o, n] of Object.entries(objet(J && J.utilise) ? J.utilise : {})) if (o !== 'pieces') pris += Math.max(0, entier(n)) * valeurIle(o);
  const net = Math.max(0, brut - pris);
  return { net, du: Math.floor((net * pct) / 100) };
}

// La nuit (villageoisNuit) : le villageois `v` garde sa part de la journée `J` (son entrée du journal). → la valeur
// prise (J.part), un entier.
export function prendrePart(state, v, J, pct = partPct()) {
  if (!v || !J) return 0;
  if (!objet(v.panier)) v.panier = {};
  const reste = Math.max(0, entier(v.reste));
  const { du: part } = partDue(J, pct);
  let du = part + reste, prise = 0;
  const produit = objet(J.produit) ? J.produit : {};
  // (ce qui ne se mange pas d'abord : la laine, le bois, la fibre ; puis ce qui se mange ; pas les graines, il faut
  // ressemer, sauf s'il n'a produit que cela ; à rang égal, le plus cher)
  const mangeable = (o) => (DATA.OBJETS[o].categorie === 'graine' ? 2 : DATA.OBJETS[o].energie > 0 ? 1 : 0);
  let candidats = Object.keys(produit).filter((o) => o !== 'pieces' && valeurIle(o) > 0 && entier(produit[o]) > 0)
    .sort((a, b) => mangeable(a) - mangeable(b) || valeurIle(b) - valeurIle(a) || (a < b ? -1 : 1));
  // (les graines, seulement s'il n'a produit que cela)
  if (candidats.some((o) => mangeable(o) < 2)) candidats = candidats.filter((o) => mangeable(o) < 2);
  for (const o of candidats) {
    const u = valeurIle(o);
    if (u > du) continue;
    const k = Math.min(entier(produit[o]), dispo(state, o), Math.floor(du / u));
    if (k <= 0) continue;
    const n = prendre(state, o, k);
    if (n <= 0) continue;
    v.panier[o] = (v.panier[o] || 0) + n;
    du -= n * u;
    prise += n * u;
  }
  // (un reste plus petit qu'un objet attend le lendemain ; jamais plus que l'objet le plus cher de sa journée)
  v.reste = candidats.length ? Math.min(du, Math.max(...candidats.map(valeurIle))) : Math.min(du, reste);
  return prise;
}

/* ---------- à son compte (l'île, docs/jeu.md E12) ----------
   Un villageois à son compte (v.compte) travaille pour lui : ce que sa tâche produit (cueillir, pêcher, couper,
   cultiver) lui revient tout entier la nuit, dans son panier (sa réserve : il en mange) ; il n'a pas de salaire. Il en
   vend au joueur (sa fiche), aux autres villageois (la nuit, un achat par jour chacun) ; F23 lot D : il garde de quoi
   manger et dépose le reste au coffre commun, à son nom (deposerSurplusAuCommun) ; sans coffre commun, il part au
   bac. */

// Met le villageois `id` à son compte (true) ou employé du joueur (false).
export function changerStatut(state, id, compte) {
  const v = trouverVillageois(state, id);
  if (!v) return fail('Villageois inconnu.');
  if (v.enfant) return fail('Un enfant ne travaille pas.');
  if (compte) v.compte = true;
  else delete v.compte;
  return { ok: true, compte: !!v.compte };
}

// Le joueur achète `n` unités de `o` au panier du villageois `id` à son compte, au prix de l'île.
export function acheterAuVillageois(state, id, o, n = 1) {
  const v = trouverVillageois(state, id);
  if (!v || !v.compte) return fail('Il ne vend rien : il n\'est pas à son compte.');
  const k = Math.floor(Number(n) || 0), u = valeurIle(o);
  if (k < 1 || !objet(v.panier) || entier(v.panier[o]) < k) return fail('Il n\'en a pas autant.');
  if (u <= 0) return fail('Cela ne se vend pas.');
  const prix = k * u;
  if (!canPay(state, prix)) return fail(NO_COINS);
  pay(state, prix, `${v.prenom || 'Villageois'} : ${k} ${nom(o)}`);
  v.panier[o] -= k;
  if (v.panier[o] <= 0) delete v.panier[o];
  addItem(state, o, k);
  v.bourse = Math.max(0, entier(v.bourse)) + prix;
  noterTransfert(state, 'joueur', v.id, prix, 'panier', o);
  noterRevenu(state, v.id, prix);
  return { ok: true, objet: o, quantite: k, prix };
}

// La nuit : chaque villageois achète au panier d'un autre, à son compte, ce qu'il préfère (ce qu'il adore, ce dont il a
// besoin, ce qu'il aime ; le plus cher qu'il peut payer), s'il n'a rien acheté aujourd'hui. → le nombre d'achats.
/**
 * Ce qu'un villageois peut dépenser pour lui (ses plaisirs, ses besoins, son coffre) : sa bourse, moins ARTISANS.RESERVE
 * s'il tient la caisse d'un commerce ouvert (de quoi acheter ses matières ; docs/jeu.md § 9.5).
 * @param {any} state
 * @param {any} v
 * @returns {number}
 */
export function bourseLibre(state, v) {
  const b = entier(v && v.bourse);
  const C = Array.isArray(state && state.commerces) ? state.commerces : [];
  const caisse = !!v && C.some((c) => c && c.ouvert !== false && c.qui === v.id);
  return caisse ? Math.max(0, b - entier((DATA.ARTISANS || {}).RESERVE)) : b;
}

// Ce qu'un villageois `v` achète (`o`, par `envie`) lui revient : un besoin à ses affaires ; ce qui se mange à ses
// provisions, pour son prochain repas.
function rangerAchatVillageois(v, o, envie) {
  if (envie === 'besoin') { if (!objet(v.affaires)) v.affaires = {}; v.affaires[o] = (v.affaires[o] || 0) + 1; }
  else if (DATA.OBJETS[o] && DATA.OBJETS[o].energie > 0) { if (!objet(v.provisions)) v.provisions = {}; v.provisions[o] = (v.provisions[o] || 0) + 1; }
}

export function ventesEntreVillageois(state, jour = jourDe(state)) {
  const V = [...villageoisDe(state)].sort((a, b) => (a.id < b.id ? -1 : 1));
  const vendeurs = V.filter((x) => x.compte && objet(x.panier));
  if (!vendeurs.length) return 0;
  let n = 0;
  for (const v of V) {
    if (!acheteur(v) || (objet(v.achat) && v.achat.jour === jour)) continue;
    let mieux = null;
    for (const w of vendeurs) {
      if (w === v) continue;
      for (const [o, k] of Object.entries(w.panier)) {
        if (!(k > 0) || !DATA.OBJETS[o]) continue;
        const e = envieDe(v, o), p = valeurIle(o);
        if (!e || p <= 0 || p > bourseLibre(state, v)) continue;
        const c = { w, o, e, r: RANG[e], p };
        if (!mieux || c.r > mieux.r || (c.r === mieux.r && c.p > mieux.p)) mieux = c;
      }
    }
    if (!mieux) continue;
    const { w, o, e, p } = mieux;
    w.panier[o] -= 1;
    if (w.panier[o] <= 0) delete w.panier[o];
    v.bourse = entier(v.bourse) - p;
    w.bourse = Math.max(0, entier(w.bourse)) + p;
    noterTransfert(state, v.id, w.id, p, 'panier', o);
    noterRevenu(state, w.id, p);
    v.achat = { jour, objet: o };
    noterAchat(v, { jour, objet: o, prix: p, ou: 'villageois', vendeur: w.id });
    // (ce qu'il a acheté lui revient, et son plaisir : comme au coffre commun)
    rangerAchatVillageois(v, o, e);
    plaisir(v, jour, entier((BO().BONHEUR || {})[e]));
    n++;
  }
  return n;
}

// F23 lot D : la nuit, chaque villageois à son compte garde dans sa réserve (son panier) COMMUN.GARDE_COMPTE unités de
// chaque aliment, de quoi manger, et dépose le reste de ce qui se dépose au coffre commun, à son nom (autant qu'il y
// tient) : le joueur et les villageois l'y achètent, les pièces sont pour lui. → { id: unités déposées }.
export function deposerSurplusAuCommun(state) {
  const out = {};
  if (caseCommun(state) === null) return out;
  const G = Math.max(0, entier(CO().GARDE_COMPTE ?? 4));
  for (const v of villageoisDe(state)) {
    if (!v.compte || v.enfant || !objet(v.panier)) continue;
    for (const o of Object.keys(v.panier).sort()) {
      const garde = DATA.OBJETS[o] && DATA.OBJETS[o].energie > 0 ? G : 0;
      const q = entier(v.panier[o]) - garde;
      if (q <= 0 || !vendableAuCommun(o)) continue;
      const d = deposerAuCommunPar(state, v.id, o, q);
      if (d <= 0) continue;
      v.panier[o] -= d;
      if (v.panier[o] <= 0) delete v.panier[o];
      out[v.id] = (out[v.id] || 0) + d;
    }
  }
  return out;
}

// Ce que chacun a déposé de `o` au coffre commun : { par: n } (le joueur, les villageois).
export function deposantsDe(state, o) {
  const out = {};
  for (const l of lotsDe(state, o)) if (l && l.n > 0) out[l.par] = (out[l.par] || 0) + l.n;
  return out;
}

// La valeur de son panier (ce qui attend le bac).
export function valeurPanier(v) {
  return Object.entries(objet(v && v.panier) ? v.panier : {}).reduce((t, [o, n]) => t + Math.max(0, entier(n)) * valeurIle(o), 0);
}

/* ---------- au passage du bac ---------- */

const rngDe = (cle) => mulberry32(hache(cle));

// Ce qu'il adore et qui se commande : [objet], dans l'ordre.
function adores(v) {
  return Object.entries(objet(v.gouts) ? v.gouts : {}).filter(([o, g]) => g === 'adore' && valeurIle(o) > 0).map(([o]) => o).sort();
}

// Le prix d'un import pour lui (IMPORT : le prix de l'île × MARGE %, MIN au moins).
export function prixImport(o) {
  const I = BO().IMPORT || {};
  return Math.max(entier(I.MIN), Math.floor((valeurIle(o) * entier(I.MARGE || 100)) / 100));
}

// Le plaisir d'aujourd'hui (une cible de bonheur de plus, cette nuit).
function plaisir(v, jour, n) {
  if (!(n > 0)) return;
  v.plaisir = objet(v.plaisir) && v.plaisir.jour === jour ? { jour, bonheur: v.plaisir.bonheur + n } : { jour, bonheur: n };
}

// (fiche I5a, artisans.js : un achat au comptoir d'un commerce : son plaisir de cette nuit, et la liste de ses achats)
export function plaisirAchat(v, jour, envie, achat) {
  plaisir(v, jour, entier((BO().BONHEUR || {})[envie]));
  if (achat) noterAchat(v, { jour, objet: achat.objet, prix: Math.max(0, entier(achat.prix)), ou: achat.ou || 'commerce' });
}

function noterAchat(v, x) {
  if (!Array.isArray(v.achats)) v.achats = [];
  v.achats.push(x);
  const max = Math.max(1, entier(BO().ACHATS_GARDES) || 6);
  if (v.achats.length > max) v.achats.splice(0, v.achats.length - max);
}

// L'arrivée du bac du jour `jour` (bac.js, arriveeDuBac) : le panier de chacun se vend pour lui (sa bourse ; les objets
// partent dans les caisses du bac : `vendu`), sa commande arrive, et qui a de quoi en passe une. → { ventes ({ id:
// pieces }), commandes ({ id: objet }), livrees ({ id: objet }) }.
export function vendrePaniers(state, jour, vendu = null) {
  const out = { ventes: {}, commandes: {}, livrees: {} };
  // (sa commande arrive au passage suivant : tous les BAC.PERIODE jours, ou le lendemain avec le voilier quotidien)
  const B = (DATA.PORT && DATA.PORT.BAC) || {}, I = BO().IMPORT || {};
  const per = niveauPort(state) >= (B.QUOTIDIEN || Infinity) ? 1 : Math.max(1, Math.floor(Number(B.PERIODE) || 1));
  for (const v of villageoisDe(state)) {
    if (v.enfant) continue;
    const pieces = valeurPanier(v);
    if (pieces > 0) {
      v.bourse = Math.max(0, entier(v.bourse)) + pieces;
      noterTransfert(state, 'dehors', v.id, pieces, 'bac');
      noterRevenu(state, v.id, pieces);
      if (vendu) for (const [o, n] of Object.entries(v.panier)) if (n > 0) vendu[o] = (vendu[o] || 0) + n;
      v.vente = { jour, pieces };
      out.ventes[v.id] = pieces;
    }
    v.panier = {};
    // (sa commande du passage d'avant arrive : son plaisir)
    if (objet(v.commande) && v.commande.arrive <= jour) {
      const c = v.commande, n = Math.max(1, entier(c.n) || 1);
      noterAchat(v, { jour, objet: c.objet, prix: c.prix, ou: 'bac' });
      plaisir(v, jour, entier(I.BONHEUR));
      // (ce qui se mange : ses provisions ; le reste, ses affaires)
      const sac = DATA.OBJETS[c.objet] && DATA.OBJETS[c.objet].energie > 0 ? 'provisions' : 'affaires';
      if (!objet(v[sac])) v[sac] = {};
      v[sac][c.objet] = (v[sac][c.objet] || 0) + n;
      out.livrees[v.id] = c.objet;
      v.commande = null;
    }
    // (une commande à lui : un objet qu'il adore, IMPORT.MAX au plus, sans descendre sous IMPORT.GARDE ; l'argent quitte
    // l'île)
    if (!v.commande && bourseLibre(state, v) >= entier(I.SEUIL) && I.SEUIL > 0) {
      const l = adores(v);
      if (!l.length) continue;
      const o = l[Math.floor(rngDe(`${farmSeed(state) || 'ile'}:import:${v.id}:${jour}`)() * l.length)];
      const prix = prixImport(o);
      const n = prix > 0 ? Math.min(Math.max(1, entier(I.MAX) || 1), Math.floor((bourseLibre(state, v) - entier(I.GARDE)) / prix)) : 0;
      if (n > 0) {
        v.bourse = entier(v.bourse) - n * prix;
        noterTransfert(state, v.id, 'dehors', n * prix, 'import', o);
        v.commande = { objet: o, n, prix: n * prix, arrive: jour + per };
        out.commandes[v.id] = o;
      }
    }
  }
  return out;
}

/* ---------- l'étal ---------- */

const CO = () => BO().COMMUN || {};

/* ---------- le coffre commun (F22 lot A : il remplace l'étal du joueur) ----------
   Un bloc (« coffre_commun », posé à RANGEMENT.PORTEE cases au plus du panneau du village, un seul). Chacun y dépose :
   chaque lot garde son déposant (state.commun.lots : { objet: [{ par ('joueur' ou l'id d'un villageois), n }] }, dans
   l'ordre des dépôts). Qui en prend paie le déposant au prix de vente de l'île (un revenu, taxé la nuit) : un
   villageois y achète (acheterAuCommun), le joueur aussi (ce que les villageois y ont mis : joueurAcheteAuCommun) ;
   le joueur reprend ce qu'il a déposé, sans rien payer. COMMUN.CASES cases de RANGEMENT.PILE. */

// La case du coffre commun posé, ou null.
export function caseCommun(state) {
  const B = state && state.blocs;
  if (!B) return null;
  // (I9d : une fois par pas du monde ; gardée tant que les blocs ne changent pas, blocs.js parBlocs)
  return parBlocs(state, 'caseCommun', () => {
    for (const [c, s] of Object.entries(B)) if (DATA.ATELIER.BLOCS[s] && DATA.ATELIER.BLOCS[s].commun) return Number(c);
    return null;
  });
}

// Le coffre commun de la partie (créé au besoin) : { lots: { objet: [{ par, n }] }, avis: [] }.
export function communDe(state) {
  if (!objet(state.commun)) state.commun = { lots: {}, avis: [] };
  if (!objet(state.commun.lots)) state.commun.lots = {};
  if (!Array.isArray(state.commun.avis)) state.commun.avis = [];
  return state.commun;
}
const lotsDe = (state, o) => (objet(state.commun) && objet(state.commun.lots) && Array.isArray(state.commun.lots[o]) ? state.commun.lots[o] : []);

// Combien de `o` au coffre commun (`sauf` : sans ce que ce déposant y a mis ; `seul` : ce qu'il y a mis).
export function auCommun(state, o, { sauf = null, seul = null } = {}) {
  return lotsDe(state, o).reduce((t, l) => t + (l && l.n > 0 && (sauf === null || l.par !== sauf) && (seul === null || l.par === seul) ? l.n : 0), 0);
}

// Ce qui est au coffre commun : [{ objet, n, prix, joueur (ce que le joueur y a mis) }], dans l'ordre des noms.
export function enVenteAuCommun(state) {
  const L = objet(state.commun) && objet(state.commun.lots) ? Object.keys(state.commun.lots) : [];
  return L.filter((o) => DATA.OBJETS[o] && auCommun(state, o) > 0)
    .map((o) => ({ objet: o, n: auCommun(state, o), prix: prixCommun(o), joueur: auCommun(state, o, { seul: 'joueur' }) }))
    .sort((a, b) => nom(a.objet).localeCompare(nom(b.objet), 'fr'));
}

// Le coffre commun a-t-il quelque chose ?
export function communGarni(state) {
  return enVenteAuCommun(state).length > 0;
}

// Ses cases : prises, et en tout.
const PILE = () => Math.max(1, entier((DATA.RANGEMENT || {}).PILE) || 99);
export const casesDuCommun = () => Math.max(1, entier(CO().CASES) || 24);
export function casesPrisesCommun(state) {
  return enVenteAuCommun(state).reduce((t, x) => t + Math.ceil(x.n / PILE()), 0);
}
// Combien de `o` y tiennent encore.
function placeAuCommun(state, o) {
  const deja = auCommun(state, o), libres = casesDuCommun() - casesPrisesCommun(state);
  return Math.max(0, libres * PILE() + (deja % PILE() ? PILE() - (deja % PILE()) : 0));
}

// Le prix d'une unité de `o` au coffre commun : son prix sur l'île (aussi ce qui ne se vend pas au port, le minerai et les
// lingots, matières des artisans, F23 lot B) ; 0 : ce qui ne s'y dépose pas.
export function prixCommun(o) {
  const d = DATA.OBJETS[o];
  return d && !d.village && !d.retire ? Math.max(0, entier(prixIle(o))) : 0;
}

// Ce qui peut s'y déposer : ce qui a un prix sur l'île (ni objet du chantier du village, ni retiré du jeu).
export function vendableAuCommun(o) {
  return prixCommun(o) > 0;
}

// `n` unités de `o` déposées au nom de `par` (le joueur, un villageois), sans rien prendre ailleurs. → combien.
export function deposerAuCommunPar(state, par, o, n) {
  if (caseCommun(state) === null || !vendableAuCommun(o)) return 0;
  const q = Math.min(Math.max(0, Math.floor(Number(n)) || 0), placeAuCommun(state, o));
  if (q <= 0) return 0;
  const C = communDe(state), L = Array.isArray(C.lots[o]) ? C.lots[o] : (C.lots[o] = []);
  const der = L[L.length - 1];
  if (der && der.par === par) der.n += q;
  else L.push({ par, n: q });
  return q;
}

// Le joueur dépose `n` unités de `o` (de son sac et des coffres, puis du réfrigérateur). → { ok, n } ou le refus.
export function deposerAuCommun(state, o, n = 1) {
  if (caseCommun(state) === null) return fail('Pose d\'abord le coffre commun, près de la place du village.');
  if (!vendableAuCommun(o)) return fail(`${nom(o)} ne se dépose pas au coffre commun.`);
  const q = Math.min(Math.max(0, Math.floor(Number(n)) || 0), Math.floor(stockCount(state, o) + 1e-9), placeAuCommun(state, o));
  if (q <= 0) return fail(placeAuCommun(state, o) <= 0 ? 'Le coffre commun est plein.' : `Tu n'as pas de ${nom(o).toLowerCase()}.`);
  const pris = takeStock(state, o, q);
  if (pris <= 0) return fail('Rien à déposer.');
  deposerAuCommunPar(state, 'joueur', o, pris);
  return { ok: true, objet: o, n: pris };
}

// Retire `n` unités de `o` du coffre commun, les plus anciens dépôts d'abord, parmi ceux que `garde(par)` accepte.
// → [{ par, n }] (ce qui a été pris, par déposant).
function tirerDuCommun(state, o, n, garde = () => true) {
  const L = lotsDe(state, o), out = [];
  let reste = n;
  for (const l of L) {
    if (reste <= 0) break;
    if (!(l.n > 0) || !garde(l.par)) continue;
    const k = Math.min(reste, l.n);
    l.n -= k;
    reste -= k;
    const d = out.find((x) => x.par === l.par);
    if (d) d.n += k;
    else out.push({ par: l.par, n: k });
  }
  const C = communDe(state);
  C.lots[o] = L.filter((l) => l.n > 0);
  if (!C.lots[o].length) delete C.lots[o];
  return out;
}

// Paie `prix` au déposant `par` (le joueur, ou un villageois ; parti de l'île : la bourse du village le garde).
function payerDeposant(state, par, prix, o, de = null, poste = 'commun') {
  if (!(prix > 0)) return;
  if (de) noterTransfert(state, de, objet(state.economie) && par !== 'joueur' && !trouverVillageois(state, par) ? 'village' : par, prix, poste, o);
  if (par === 'joueur') {
    earn(state, prix, `Coffre commun : ${nom(o)}`);
    noterRevenu(state, 'joueur', prix);
    return;
  }
  const w = trouverVillageois(state, par);
  if (w) {
    w.bourse = entier(w.bourse) + prix;
    noterRevenu(state, par, prix);
  } else if (objet(state.economie)) state.economie.bourse = entier(state.economie.bourse) + prix;
}

// Le joueur reprend `n` unités de `o` qu'il a déposées (à son sac), sans rien payer. → { ok, n } ou le refus.
export function reprendreDuCommun(state, o, n = 1) {
  const q = Math.min(auCommun(state, o, { seul: 'joueur' }), Math.max(0, Math.floor(Number(n)) || 0));
  if (q <= 0) return fail('Tu n\'as rien déposé de tel au coffre commun.');
  tirerDuCommun(state, o, q, (par) => par === 'joueur');
  addItem(state, o, q);
  return { ok: true, objet: o, n: q };
}

// Le joueur achète `n` unités de `o` que les villageois ont déposées : chacune paie son déposant. → { ok, n, prix }.
export function joueurAcheteAuCommun(state, o, n = 1) {
  const dispo = auCommun(state, o, { sauf: 'joueur' }), p = prixCommun(o);
  const q = Math.min(dispo, Math.max(0, Math.floor(Number(n)) || 0));
  if (q <= 0) return fail('Les villageois n\'en ont pas déposé.');
  if (!canPay(state, q * p)) return fail(NO_COINS);
  const pris = tirerDuCommun(state, o, q, (par) => par !== 'joueur');
  pay(state, q * p, `Coffre commun : ${nom(o)}`);
  for (const x of pris) payerDeposant(state, x.par, x.n * p, o, 'joueur');
  addItem(state, o, q);
  return { ok: true, objet: o, n: q, prix: q * p };
}

// F23 lot B : ce que coûteraient `n` unités de `o` prises au coffre commun par `par` (un artisan) : ses propres dépôts
// d'abord (gratuits), puis ceux des autres, au prix de l'île. → le prix, ou null (il n'y en a pas assez).
export function devisAuCommun(state, par, o, n) {
  const q = Math.max(0, Math.floor(Number(n)) || 0);
  if (caseCommun(state) === null || auCommun(state, o) < q) return null;
  return Math.max(0, q - auCommun(state, o, { seul: par })) * prixCommun(o);
}

// F23 lot B : `par` (un artisan) prend `n` unités de `o` au coffre commun : ses dépôts d'abord, puis ceux des autres, les
// plus anciens d'abord ; chaque déposant est payé (le joueur, un villageois). L'acheteur paie de sa bourse ou de sa caisse
// (l'appelant la débite). → { prix (payé en tout), joueur (ce qui en est allé au joueur) }, ou null (il n'y en a pas
// assez : rien n'est pris).
export function prendreAuCommun(state, par, o, n, poste = 'matiere') {
  const q = Math.max(0, Math.floor(Number(n)) || 0), prix = devisAuCommun(state, par, o, q);
  if (prix === null) return null;
  const siens = Math.min(q, auCommun(state, o, { seul: par }));
  if (siens > 0) tirerDuCommun(state, o, siens, (x) => x === par);
  const p = prixCommun(o);
  let joueur = 0;
  for (const x of q - siens > 0 ? tirerDuCommun(state, o, q - siens, (y) => y !== par) : []) {
    payerDeposant(state, x.par, x.n * p, o, par, poste);
    if (x.par === 'joueur') joueur += x.n * p;
  }
  return { prix, joueur };
}

/* ---------- les achats ---------- */

const RANG = { adore: 3, besoin: 2, aime: 1 };

// En a-t-il besoin (BESOINS : un vêtement, un meuble pour sa maison, une fois chacun ; un lit, s'il dort sur une
// paillasse : v.surPaillasse, revu chaque nuit, coffre-maison.js litsDesMaisons) ?
export function besoinDe(v, o) {
  const B = BO().BESOINS || {}, a = objet(v.affaires) ? v.affaires : {};
  if (a[o] > 0) return false;
  if ((B.lit || []).includes(o)) return !!v.surPaillasse && !v.enfant && !(B.lit || []).some((x) => a[x] > 0);
  if ((B.vetement || []).includes(o)) return true;
  return (B.meuble || []).includes(o) && v.maison !== null && v.maison !== undefined;
}

// Ce que `o` est pour lui : 'adore', 'besoin', 'aime', ou null (il ne l'achète pas : neutre, ou détesté).
export function envieDe(v, o) {
  const g = goutPour(v, o);
  if (g === 'deteste') return null;
  if (g === 'adore') return 'adore';
  if (besoinDe(v, o)) return 'besoin';
  return g === 'aime' ? 'aime' : null;
}

// Peut-il aller au coffre commun aujourd'hui (un adulte chez lui, qui ne se repose pas) ?
function acheteur(v) {
  return !v.enfant && !v.repos && !v.accueil;
}

let memoCle = null, memoAchats = null;

// Qui va au coffre commun aujourd'hui, et pour quoi : Map(id → { objet, fait }) (fait : il l'a déjà acheté). Dans
// l'ordre des id, chacun prend ce qu'il préfère parmi ce qui reste (ce qu'il adore, ce dont il a besoin, ce qu'il aime ;
// à égalité, le plus cher qu'il peut payer ; jamais ce qu'il a déposé lui-même) ; ACHATS par jour au plus (un). Rien
// sans coffre commun posé.
export function achatsDuJour(state, jour = jourDe(state)) {
  const out = new Map();
  if (caseCommun(state) === null) return out;
  const V = [...villageoisDe(state)].sort((a, b) => (a.id < b.id ? -1 : 1));
  const stock = Object.fromEntries(enVenteAuCommun(state).map((x) => [x.objet, x.n]));
  const cle = JSON.stringify([jour, stock, V.map((v) => [v.id, entier(v.bourse), !!v.enfant, !!v.repos, v.accueil || 0, v.maison ?? null, v.affaires || 0, v.achat || 0, v.gouts || 0])]);
  if (memoCle === cle && memoAchats && memoAchats.s === state) return memoAchats.m;
  for (const v of V) {
    if (objet(v.achat) && v.achat.jour === jour) { out.set(v.id, { objet: v.achat.objet, fait: true }); continue; }
    if (!acheteur(v) || entier(BO().ACHATS) <= 0) continue;
    let mieux = null;
    for (const [o, n] of Object.entries(stock)) {
      if (!(n > 0) || !DATA.OBJETS[o] || n - auCommun(state, o, { seul: v.id }) <= 0) continue;
      const e = envieDe(v, o), p = prixCommun(o);
      if (!e || p <= 0 || p > bourseLibre(state, v)) continue;
      const c = { o, r: RANG[e], p };
      if (!mieux || c.r > mieux.r || (c.r === mieux.r && (c.p > mieux.p || (c.p === mieux.p && o < mieux.o)))) mieux = c;
    }
    if (!mieux) continue;
    stock[mieux.o] -= 1;
    out.set(v.id, { objet: mieux.o, fait: false });
  }
  memoCle = cle;
  memoAchats = { s: state, m: out };
  return out;
}

// La signature des achats du jour (la clé de la journée, villageois-journee.js) : qui va au coffre commun, et sa case.
export function achatsSignature(state, jour = jourDe(state)) {
  const m = achatsDuJour(state, jour);
  return m.size ? [caseCommun(state), [...m].map(([id, a]) => [id, a.objet])] : 0;
}

// Les cases d'où l'on prend au coffre commun : celle du dessous (devant lui), sinon à ses côtés, sinon derrière ;
// celles où l'on passe (pas un bloc qui bloque, ni une case couverte par un meuble). → [case].
export function devantCommun(state) {
  const c = caseCommun(state);
  if (c === null) return [];
  const T = farmTerrain(state), W = T.LARGEUR, H = T.HAUTEUR || Infinity;
  const larg = Math.max(1, entier((DATA.ATELIER.BLOCS[state.blocs[c]] || {}).largeur) || 1);
  const couvertes = casesCouvertes(state);
  const libre = (t) => t >= 0 && Math.floor(t / W) < H && !blocBloque(state, t) && !couvertes.has(t);
  const rangs = [Array.from({ length: larg }, (_, k) => c + k + W), [c - 1, c + larg], Array.from({ length: larg }, (_, k) => c + k - W)];
  for (const r of rangs) {
    const l = r.filter(libre);
    if (l.length) return l;
  }
  return [];
}

// Ce qu'il dit en arrivant au coffre commun (BOURSE.PHRASES, tirée du jour et de son id).
export function phraseCommun(state, id, o) {
  const P = BO().PHRASES || [];
  if (!P.length || !DATA.OBJETS[o]) return '';
  const p = P[Math.floor(rngDe(`${farmSeed(state) || 'ile'}:commun:${id}:${jourDe(state)}`)() * P.length)];
  const d = DATA.OBJETS[o], n = d.nom.charAt(0).toLowerCase() + d.nom.slice(1);
  return p.replace('{objet}', `${n} ${d.icone}`).replace(/^./, (x) => x.toUpperCase());
}

// Il achète `o` au coffre commun (le dépôt le plus ancien qui n'est pas le sien) : ses pièces vont au déposant.
// → { ok, objet, prix, envie, par } ou le refus.
export function acheterAuCommun(state, id, o) {
  // (l'île : les villageois achètent au coffre commun, docs/jeu.md F22 ; la vente est un revenu du déposant, taxé la nuit)
  const v = trouverVillageois(state, id);
  if (!v) return fail('Villageois inconnu.');
  const jour = jourDe(state);
  if (caseCommun(state) === null) return fail('Pas de coffre commun posé.');
  if (!(auCommun(state, o, { sauf: v.id }) > 0)) return fail('Plus au coffre commun.');
  if (objet(v.achat) && v.achat.jour === jour) return fail('Déjà un achat aujourd\'hui.');
  const envie = envieDe(v, o), prix = prixCommun(o);
  if (!envie || prix <= 0) return fail('Il n\'en veut pas.');
  if (bourseLibre(state, v) < prix) return fail('Pas assez dans sa bourse.');
  const [pris] = tirerDuCommun(state, o, 1, (par) => par !== v.id);
  v.bourse = entier(v.bourse) - prix;
  payerDeposant(state, pris.par, prix, o, v.id);
  v.achat = { jour, objet: o };
  noterAchat(v, { jour, objet: o, prix, ou: 'commun' });
  rangerAchatVillageois(v, o, envie);
  plaisir(v, jour, entier((BO().BONHEUR || {})[envie]));
  // (I9d : dans la partie d'un monde de l'île, l'avis porte son pas : la page ne le redit pas quand sa partie est refaite)
  const C = communDe(state);
  C.avis.push({ id: v.id, objet: o, prix, envie, par: pris.par, ...(state.horloge && Number.isInteger(state.horloge.pas) ? { pas: state.horloge.pas } : {}) });
  if (C.avis.length > 20) C.avis.splice(0, C.avis.length - 20);
  return { ok: true, objet: o, prix, envie, par: pris.par };
}

// Le créneau du coffre commun de `id` aujourd'hui (sa journée) : { de, a } ou null.
function creneauCommun(state, id) {
  const segs = journeeDuVillage(state).get(id) || [];
  const s = segs.find((x) => x.but && x.but.sorte === 'commun');
  return s ? { de: s.de, a: s.a } : null;
}

// À chaque pas de la ferme (energy.js) : qui est au coffre commun depuis la moitié de son créneau y achète. → les
// achats faits.
export function avancerAchats(state) {
  if (nightActive(state) || caseCommun(state) === null || !Array.isArray(state.villageois) || !state.villageois.length) return 0;
  const h = clockHours(state);
  let n = 0;
  for (const [id, a] of achatsDuJour(state)) {
    if (a.fait) continue;
    const c = creneauCommun(state, id);
    if (c && h >= (c.de + c.a) / 2 && acheterAuCommun(state, id, a.objet).ok) n++;
  }
  return n;
}

// La nuit (runNight, avant la nuit des villageois) : l'achat du jour qu'on n'a pas vu (la page fermée) se fait. → les
// achats faits.
export function achatsNuit(state) {
  if (caseCommun(state) === null) return 0;
  let n = 0;
  for (const [id, a] of achatsDuJour(state)) if (!a.fait && creneauCommun(state, id) && acheterAuCommun(state, id, a.objet).ok) n++;
  return n;
}

// Mange dans `sac` ({ objet: n }) jusqu'à `besoin` (les plus nourrissants d'abord). → { mange, energie }.
function mangerDans(sac, besoin, mange = {}, energie = 0) {
  if (!objet(sac)) return { mange, energie };
  for (const o of Object.keys(sac).sort((a, b) => (DATA.OBJETS[b] ? DATA.OBJETS[b].energie : 0) - (DATA.OBJETS[a] ? DATA.OBJETS[a].energie : 0) || (a < b ? -1 : 1))) {
    const e = DATA.OBJETS[o] ? DATA.OBJETS[o].energie || 0 : 0;
    while (energie < besoin && sac[o] > 0 && e > 0) {
      sac[o] -= 1;
      energie += e;
      mange[o] = (mange[o] || 0) + 1;
    }
    if (!(sac[o] > 0)) delete sac[o];
  }
  return { mange, energie };
}

// Son repas de la nuit (villageois.js nuitDe), avant la boîte commune : ce qu'il s'est acheté (v.provisions), jusqu'à
// son besoin ; ce qui reste attend le lendemain. → { mange ({ objet: n }), energie }.
export function mangerSesProvisions(v, besoin) {
  return mangerDans(v && v.provisions, besoin);
}

// Après la boîte commune, s'il a encore faim : sa part qui attend le bac (v.panier) est à lui, il en mange (elle ne se
// vendra pas). → { mange, energie }.
export function mangerSonPanier(v, besoin) {
  return mangerDans(v && v.panier, besoin);
}

// Le plaisir de cette nuit (la cible de bonheur de sa nuit, villageois.js nuitDe).
export function plaisirDuJour(v, jour) {
  return objet(v && v.plaisir) && v.plaisir.jour === jour ? Math.max(0, entier(v.plaisir.bonheur)) : 0;
}

// Ce que la page doit dire (un achat à l'étal) : [{ id, objet, prix, envie }] ; retirés.
export function prendreAvisCommun(state) {
  if (!objet(state.commun) || !Array.isArray(state.commun.avis) || !state.commun.avis.length) return [];
  const out = state.commun.avis;
  state.commun.avis = [];
  return out;
}

// Sa bourse, pour la fiche : { bourse, panier ([{ objet, n }]), valeurPanier, reste, achats, commande, vente, affaires }.
export function bourseDe(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return null;
  return {
    bourse: Math.max(0, entier(v.bourse)),
    panier: Object.entries(objet(v.panier) ? v.panier : {}).filter(([o, n]) => n > 0 && DATA.OBJETS[o]).map(([o, n]) => ({ objet: o, n })),
    valeurPanier: valeurPanier(v), reste: Math.max(0, entier(v.reste)),
    achats: Array.isArray(v.achats) ? [...v.achats].reverse() : [],
    commande: objet(v.commande) ? { ...v.commande } : null,
    vente: objet(v.vente) ? { ...v.vente } : null,
    affaires: objet(v.affaires) ? { ...v.affaires } : {},
    part: partPct(),
  };
}
