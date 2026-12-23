/* scripts/labo-village/labo.mjs — le labo du village : la vie d'un village simulée, pour l'équilibrage.
 *
 * Un scénario (scenarios.json) décrit un village : ses villageois (leurs traits, leur tâche, à leur compte ou employés,
 * leur jour d'arrivée), le joueur modèle (ce qu'il gagne à sa ferme, ce qu'il dépose au coffre commun, ce qu'il met au
 * garde-manger, s'il parle aux villageois, quels commerces il laisse ouvrir), le port, et des réglages qui changent les
 * données le temps de la simulation (« ILE.ECONOMIE.TAUX »: 10…). Le moteur du jeu fait tout le reste, comme en jeu :
 * le travail, les repas, les achats au coffre commun et aux comptoirs, le bac, les touristes, la taxe, les envies de
 * commerce qui naissent après des jours de pratique, les meubles posés.
 *
 * Chaque pièce qui change de main passe par le registre des transferts du moteur (js/engine/mouvements.js) : le labo
 * les range par jour, par villageois et par poste (ce qu'il gagne, ce qu'il dépense, pour quoi).
 *
 * `embellissement` (une hypothèse, pas une règle du jeu) : les commerces achètent leurs meubles au menuisier avec une
 * part de leur bénéfice (la proposition de l'embellissement des commerces), pour en mesurer l'effet avant de l'écrire.
 */

import * as E from '../../js/engine/index.js';
import { ajouterAmitie } from '../../js/engine/amitie.js';
import { noterRevenu } from '../../js/engine/ile/economie.js';
import { suivreTransferts } from '../../js/engine/mouvements.js';
import { reputationIle, touristesDuJour } from '../../js/engine/touristes.js';
import { poserCommunLibre, testLocalCommerce } from '../../js/engine/testmode.js';

const { DATA } = E;

/* ---------- les réglages d'un scénario ---------- */

// Pose `valeur` au chemin « A.B.C » de DATA. → l'ancienne valeur.
function poserReglage(chemin, valeur) {
  const k = chemin.split('.'),
    dernier = k.pop();
  let o = DATA;
  for (const x of k) {
    if (!o || typeof o !== 'object' || !(x in o)) throw new Error(`Réglage inconnu : ${chemin}`);
    o = o[x];
  }
  if (!(dernier in o)) throw new Error(`Réglage inconnu : ${chemin}`);
  const avant = o[dernier];
  o[dernier] = structuredClone(valeur);
  return avant;
}

// Les réglages posés le temps de `fn`, puis remis.
export function avecReglages(reglages, fn) {
  const avant = [];
  try {
    for (const [c, v] of Object.entries(reglages || {})) avant.push([c, poserReglage(c, v)]);
    return fn();
  } finally {
    for (const [c, v] of avant.reverse()) poserReglage(c, v);
  }
}

/* ---------- la sorte d'une dépense ---------- */

const BESOINS = () => DATA.VILLAGE.BOURSE.BESOINS || {};
const estMeuble = (o) =>
  !!o && (o.startsWith('meuble_') || (BESOINS().meuble || []).includes(o) || (BESOINS().lit || []).includes(o));
const estVetement = (o) =>
  !!o && ((BESOINS().vetement || []).includes(o) || (DATA.OBJETS[o] && DATA.OBJETS[o].categorie === 'vêtement'));
const seMange = (o) => !!o && !!DATA.OBJETS[o] && (DATA.OBJETS[o].energie > 0 || DATA.OBJETS[o].mangeable === true);

/**
 * Le poste d'un transfert, vu de celui qui paie (une dépense) ou de celui qui reçoit (un gain).
 * @param {{ poste: string, objet: string|null, de: string, vers: string }} t
 * @param {'gain'|'depense'} cote
 */
// (les postes qui se lisent d'eux-mêmes ; les autres : la sorte de l'objet, ou qui paie)
const DEPENSE_PAR_POSTE = {
  taxe: 'taxe',
  matiere: 'matieres',
  coffre: 'coffre',
  embellissement: 'embellissement',
  projet: 'projets',
  don: 'dons',
  salaire: 'salaires',
};
const GAIN_PAR_POSTE = {
  salaire: 'salaire',
  taxe: 'taxe',
  don: 'dons',
  touriste: 'touristes',
  bac: 'bac',
  commande: 'commandes',
  embellissement: 'ventes_villageois',
  surplus_port: 'surplus_port',
  commande_touriste: 'commandes_touristes',
};
export function posteDe(t, cote) {
  if (cote === 'depense') {
    if (DEPENSE_PAR_POSTE[t.poste]) return DEPENSE_PAR_POSTE[t.poste];
    if (estMeuble(t.objet)) return 'meubles';
    if (estVetement(t.objet)) return 'vetements';
    return seMange(t.objet) ? 'nourriture' : 'autres_achats';
  }
  if (GAIN_PAR_POSTE[t.poste]) return GAIN_PAR_POSTE[t.poste];
  return t.de === 'joueur' ? 'ventes_joueur' : 'ventes_villageois';
}

/* ---------- le village ---------- */

const W = () => DATA.ILE.TAILLE;

// Le port : la case de terre la plus proche du joueur où il se pose.
function poserPort(s) {
  const VI = DATA.ILE.VILLAGE,
    n = W(),
    ici = s.monde.ici;
  const d = (i) => Math.abs((i % n) - (ici % n)) + Math.abs(Math.floor(i / n) - Math.floor(ici / n));
  const cases = [];
  for (let i = n; i < n * n - n; i++) cases.push(i);
  cases.sort((a, b) => d(a) - d(b));
  for (const i of cases) {
    if (!E.poseStatus(s, VI.PORT, i, 0, { sansStock: true }).ok) continue;
    E.addItem(s, VI.PORT, 1);
    if (E.poserBloc(s, VI.PORT, i).ok) return i;
  }
  return null;
}

/**
 * La partie de départ du scénario : la ferme du joueur, la place du village, le port, le coffre commun, le garde-manger
 * commun (la boîte), les outils (pour les donner aux villageois).
 * @param {object} sc le scénario
 * @param {number} graine
 */
export function monterVillage(sc, graine) {
  const s = E.createInitialState(graine);
  s.progression.niveau = Math.max(s.progression.niveau, E.unlockLevel('marche'));
  if (!E.testBatir(s, 'foyer').ok) throw new Error('Le foyer ne se bâtit pas.');
  s.blocs[W() + 1] = 'coffre';
  s.coffres = s.coffres || {};
  s.coffres[W() + 1] = { items: {}, niveau: 1 };
  s.blocs[s.monde.ici + 4] = DATA.ILE.VILLAGE.PLACE;
  if (poserPort(s) === null) throw new Error('Pas de place pour le port.');
  s.port = { ...(s.port || {}), niveau: (sc.port && sc.port.niveau) || 1 };
  s.outils = { hache: true, pioche: true, faux: true, canne: true, houe: true, choisi: 'hache' };
  if (!poserCommunLibre(s, true).ok) throw new Error('Le coffre commun ne se pose pas.');
  if (!E.testBatir(s, 'boite').ok) throw new Error('La boîte ne se pose pas.');
  E.designerGardeManger(s, true, 'boite');
  s.pieces = Number((sc.joueur || {}).pieces) || 500;
  return s;
}

// Un villageois du scénario arrive : sa maison, ses traits, son statut, sa tâche (et son outil).
function arriver(s, x) {
  if (!E.testMaisonVillageois(s).ok) return null;
  const r = E.arriverVillageois(s, { direct: true });
  if (!r.ok) return null;
  const v = r.villageois;
  if (Array.isArray(x.traits)) v.traits = [...x.traits];
  if (x.prenom) v.prenom = x.prenom;
  if (x.compte !== false) E.changerStatut(s, v.id, true);
  if (x.tache) {
    const T = E.tacheDef(x.tache);
    // (le joueur fabrique l'outil qui lui manque : un deuxième bûcheron a sa hache)
    if (T && T.outil) {
      s.outils[T.outil] = true;
      E.donnerOutil(s, v.id, T.outil);
    }
    const r2 = E.attribuer(s, v.id, x.tache);
    if (!r2.ok) v.laboRefus = r2.reason || r2.message || 'refusée';
  }
  return v;
}

/* ---------- le joueur modèle ---------- */

// Ce qu'il dépose au coffre commun : de quoi y avoir `n` de chaque objet à son nom.
function deposer(s, liste) {
  for (const [o, n] of Object.entries(liste || {})) {
    const manque = n - E.auCommun(s, o, { seul: 'joueur' });
    if (manque <= 0) continue;
    E.addItem(s, o, manque);
    E.deposerAuCommun(s, o, manque);
  }
}

// Ce qu'il met au garde-manger commun (la boîte) : de quoi y avoir `n` de chaque aliment.
function nourrir(s, liste) {
  for (const [o, n] of Object.entries(liste || {})) {
    const manque = n - E.boiteCount(s, o);
    if (manque <= 0) continue;
    E.addItem(s, o, manque);
    E.deposerBoite(s, o, manque);
  }
}

// Les commerces qu'il laisse ouvrir : chaque villageois qui en a l'envie, une sorte permise, le local bâti d'un coup.
function ouvrirCommerces(s, sc, evenements) {
  const C = sc.commerces || {};
  if (C.ouvrir === false) return;
  const permis = (sorte) =>
    C.ouvrir === undefined || C.ouvrir === 'toutes' || (Array.isArray(C.ouvrir) && C.ouvrir.includes(sorte));
  for (const v of E.villageoisDe(s)) {
    if (v.enfant || E.commerceDuVillageois(s, v.id) || !v.envies) continue;
    for (const sorte of Object.keys(v.envies)) {
      if (!permis(sorte) || (C.unique !== false && E.commerceOuvertDeSorte(s, sorte))) continue;
      const k = E.conditionsCommerce(s, v.id, sorte);
      if (!k || !k.envie.ok || !k.amitie.ok || !k.plafond.ok) continue;
      if (!k.local.ok && !testLocalCommerce(s, sorte, true).ok) continue;
      const r = E.ouvrirCommerce(s, v.id, sorte);
      if (r.ok) {
        evenements.push({
          jour: s.day,
          sorte: 'ouverture',
          qui: v.id,
          texte: `${v.prenom} ouvre ${DATA.ARTISANS.COMMERCES[sorte].nom.toLowerCase()}`,
        });
        break;
      }
    }
  }
}

// Ce qu'il achète aux comptoirs : `achats` pièces par jour au plus, ce qui est en vente, le moins cher d'abord.
function acheterAuxCommerces(s, budget) {
  let reste = Number(budget) || 0;
  for (const c of E.commercesOuverts(s)) {
    for (const x of E.enVenteAuCommerce(s, c)
      .filter((y) => !y.teinte)
      .sort((a, b) => a.prix - b.prix)) {
      if (reste < x.prix || s.pieces < x.prix) break;
      if (E.acheterAuCommerce(s, c.id, x.objet, 1).ok) reste -= x.prix;
    }
  }
}

/* ---------- l'hypothèse de l'embellissement des commerces ---------- */

// Les meubles d'un commerce, du moins cher au plus cher (ATELIER.BLOCS[].commerces).
const planDe = (sorte) =>
  Object.keys(DATA.ATELIER.BLOCS)
    .filter((k) => (DATA.ATELIER.BLOCS[k].commerces || []).includes(sorte))
    .map((k) => ({ bloc: k, prix: DATA.MEUBLES[DATA.ATELIER.BLOCS[k].meuble].prix }))
    .sort((a, b) => a.prix - b.prix || (a.bloc < b.bloc ? -1 : 1));

/**
 * La nuit : chaque artisan met `part` % de son bénéfice du jour (ventes − matières) dans la cagnotte de son local ; au
 * bout de `delai` jours ouverts, et pas plus d'un meuble tous les `rythme` jours, il achète le prochain meuble de son plan
 * au menuisier (la scierie ouverte : les pièces vont à son artisan) dès que la cagnotte le paie. Sans scierie, il attend.
 */
function embellir(s, H, jour, flux, evenements) {
  for (const c of E.commercesOuverts(s)) {
    const v = E.trouverVillageois(s, c.qui);
    if (!v) continue;
    const e = (c.labo = c.labo || { cagnotte: 0, meubles: [], dernier: -Infinity });
    const f = flux[v.id] || { gains: {}, depenses: {} };
    const ventes = [
      'ventes_joueur',
      'ventes_villageois',
      'touristes',
      'bac',
      'commandes',
      'commandes_touristes',
    ].reduce((t, k) => t + (f.gains[k] || 0), 0);
    const benefice = ventes - (f.depenses.matieres || 0);
    if (benefice > 0) e.cagnotte += Math.floor((benefice * H.part) / 100);
    e.cagnotte = Math.min(e.cagnotte, E.bourseLibre(s, v));
    const plan = planDe(c.sorte).filter((x) => !e.meubles.includes(x.bloc));
    const scierie = E.commercesOuverts(s).find((x) => x.sorte === 'scierie');
    const menuisier = scierie ? E.trouverVillageois(s, scierie.qui) : null;
    if (
      !plan.length ||
      !menuisier ||
      jour - c.depuis < H.delai ||
      jour - e.dernier < H.rythme ||
      e.cagnotte < plan[0].prix
    )
      continue;
    const m = plan[0];
    if (menuisier !== v) {
      v.bourse -= m.prix;
      menuisier.bourse += m.prix;
      noterRevenu(s, menuisier.id, m.prix);
    }
    H.noter(s, { de: v.id, vers: menuisier.id, montant: m.prix, poste: 'embellissement', objet: m.bloc });
    e.cagnotte -= m.prix;
    e.meubles.push(m.bloc);
    e.dernier = jour;
    evenements.push({
      jour,
      sorte: 'meuble',
      qui: v.id,
      texte: `${v.prenom} achète ${DATA.ATELIER.BLOCS[m.bloc].nom.toLowerCase()} (${m.prix} 💰)`,
    });
  }
}

/* ---------- l'hypothèse du port, soupape du village (sc.surplusAuPort) ----------
   Ce qu'un villageois à son compte a mis au coffre commun et qui n'y trouve pas preneur : au-delà de `garde` unités
   de chaque objet (à son nom), le reste part au bateau de la nuit, à `part` % du prix de l'île (le port l'achète moins
   cher que le village, pour que le village reste le premier client). Aussi ce que le coffre commun plein lui a laissé
   dans sa réserve, au-delà de quoi manger. Rien de cela n'est une règle du jeu : le labo en mesure l'effet. */

function surplusAuPort(s, P, jour, evenements) {
  const G = DATA.VILLAGE.BOURSE.COMMUN.GARDE_COMPTE ?? 4;
  for (const v of E.villageoisDe(s)) {
    if (!v.compte || v.enfant) continue;
    let pieces = 0,
      unites = 0;
    const vendre = (o, k) => {
      const u = Math.floor((E.prixIle(o) * P.part) / 100);
      if (u <= 0 || k <= 0) return 0;
      pieces += u * k;
      unites += k;
      return k;
    };
    const lots = (s.commun && s.commun.lots) || {};
    for (const [o, L] of Object.entries(lots)) {
      let trop = L.filter((l) => l.par === v.id).reduce((t, l) => t + l.n, 0) - P.garde;
      for (const l of L) {
        if (trop <= 0) break;
        if (l.par !== v.id) continue;
        const k = vendre(o, Math.min(l.n, trop));
        l.n -= k;
        trop -= k;
      }
      lots[o] = L.filter((l) => l.n > 0);
      if (!lots[o].length) delete lots[o];
    }
    for (const [o, n] of Object.entries(v.panier || {})) {
      const garde = DATA.OBJETS[o] && DATA.OBJETS[o].energie > 0 ? G : 0;
      if (!E.vendableAuCommun(o)) continue;
      const k = vendre(o, n - garde - P.garde);
      if (k > 0) v.panier[o] = n - k;
    }
    if (pieces > 0) {
      v.bourse = (v.bourse || 0) + pieces;
      noterRevenu(s, v.id, pieces);
      P.noter(s, { de: 'dehors', vers: v.id, montant: pieces, poste: 'surplus_port', objet: null });
      P.total = (P.total || 0) + pieces;
      if (!P.vu.has(v.id)) {
        P.vu.add(v.id);
        evenements.push({
          jour,
          sorte: 'port',
          qui: v.id,
          texte: `${v.prenom} envoie pour la première fois son surplus au port (${unites} pour ${pieces} 💰)`,
        });
      }
    }
  }
}

/* ---------- l'hypothèse des commandes des touristes (sc.commandesTouristes) ----------
   Chaque touriste du jour, `chance` fois sur 100, commande à un commerce ouvert un objet qu'il y a vu faire (ce que
   le commerce a fait ces derniers jours ; au hasard, graine fixe) ; la commande attend au bloc du port. La nuit, le commerce qui l'a en boutique l'envoie par le bateau :
   l'objet quitte sa boutique, l'artisan est payé son prix de comptoir + `bonus` % (le port de la commande). Au bout de
   `delai` jours sans être servie, elle est perdue. */

function commandesDesTouristes(s, T, jour, graine, evenements) {
  const rng = (k) => {
    let h = 2166136261 ^ (graine * 977 + jour * 131 + k);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const C = E.commercesOuverts(s);
  const n = touristesDuJour(s, jour).length;
  T.attente = T.attente || [];
  for (let i = 0; i < n && C.length; i++) {
    if (rng(i * 3) * 100 >= T.chance) continue;
    const c = C[Math.floor(rng(i * 3 + 1) * C.length)];
    // (ce qu'il a vu faire : ce que le commerce a fait ces derniers jours, son journal)
    const R = [...new Set((c.journal || []).flatMap((x) => Object.keys(x.fait || {})))]
      .filter((o) => E.prixArtisan(o) > 0)
      .sort();
    if (!R.length) continue;
    T.attente.push({ jour, commerce: c.id, objet: R[Math.floor(rng(i * 3 + 2) * R.length)] });
    T.passees = (T.passees || 0) + 1;
  }
  const reste = [];
  for (const x of T.attente) {
    const c = C.find((k) => k.id === x.commerce),
      v = c && E.trouverVillageois(s, c.qui);
    const offre = c && E.enVenteAuCommerce(s, c).find((o) => o.objet === x.objet && !o.teinte && o.n > 0);
    if (v && offre) {
      // (ce que son étal a toujours ne se décompte pas)
      if (!offre.toujours) {
        c.stock[x.objet] -= 1;
        if (c.stock[x.objet] <= 0) delete c.stock[x.objet];
      }
      const prix = Math.round(E.prixArtisan(x.objet) * (1 + T.bonus / 100));
      v.bourse = (v.bourse || 0) + prix;
      noterRevenu(s, v.id, prix);
      T.noter(s, { de: 'dehors', vers: v.id, montant: prix, poste: 'commande_touriste', objet: x.objet });
      T.servies = (T.servies || 0) + 1;
      if (T.servies === 1)
        evenements.push({
          jour,
          sorte: 'commande',
          qui: v.id,
          texte: `${v.prenom} envoie la première commande d'un touriste par le bateau (${DATA.OBJETS[x.objet].nom.toLowerCase()}, ${prix} 💰)`,
        });
    } else if (jour - x.jour < T.delai) reste.push(x);
    else T.perdues = (T.perdues || 0) + 1;
  }
  T.attente = reste;
}

/* ---------- la simulation ---------- */

// Les arrivées du jour (`faits` : les rangs des villageois du scénario déjà passés).
function arriveesDuJour(s, sc, jour, faits, fiches, evenements) {
  (sc.villageois || []).forEach((x, i) => {
    if ((x.arrive || 1) !== jour || faits.has(i)) return;
    faits.add(i);
    const v = arriver(s, x);
    if (!v) {
      evenements.push({ jour, sorte: 'refus', texte: 'un villageois ne trouve pas de maison' });
      return;
    }
    fiches[v.id] = {
      id: v.id,
      prenom: v.prenom,
      traits: [...(v.traits || [])],
      tache: x.tache || null,
      compte: !!v.compte,
      arrive: jour,
      bourseArrivee: v.bourse || 0,
    };
    evenements.push({
      jour,
      sorte: 'arrivee',
      qui: v.id,
      texte: `${v.prenom} arrive (${(v.traits || []).join(', ')}) : ${x.tache || 'sans tâche'}${v.laboRefus ? ` (tâche refusée : ${v.laboRefus})` : ''}`,
    });
    delete v.laboRefus;
  });
}

// Le matin du joueur : sa ferme, ses dépôts, le garde-manger, ses conversations.
function matinDuJoueur(s, J) {
  if (J.revenu) s.pieces += Number(J.revenu);
  deposer(s, J.depose);
  nourrir(s, J.nourrit);
  for (const v of E.villageoisDe(s)) {
    if (J.parle !== false) E.parlerAmitie(s, E.HAMEAU_VILLAGE, v.id);
    if (J.amitie === 'directe') ajouterAmitie(s, v.id, DATA.AMITIE.ECHELLE.PALIERS[DATA.ARTISANS.AMITIE]);
  }
}

// Les envies nées depuis `avant` ({ id: [sortes] }).
function enviesNees(s, avant, jour, evenements) {
  for (const v of E.villageoisDe(s)) {
    for (const sorte of Object.keys(v.envies || {}).filter((x) => !(avant[v.id] || []).includes(x))) {
      evenements.push({
        jour,
        sorte: 'envie',
        qui: v.id,
        texte: `${v.prenom} a envie d'ouvrir ${DATA.ARTISANS.COMMERCES[sorte].nom.toLowerCase()}`,
      });
    }
  }
}

// La ligne du jour.
function releve(s, jour, flux) {
  const lots = Object.values((s.commun && s.commun.lots) || {});
  return {
    jour,
    joueur: Math.round(s.pieces),
    village: (s.economie && s.economie.bourse) || 0,
    reputation: reputationIle(s),
    touristes: touristesDuJour(s, jour).length,
    commun: lots.reduce((t, L) => t + L.reduce((u, l) => u + l.n, 0), 0),
    villageois: Object.fromEntries(
      E.villageoisDe(s).map((v) => [
        v.id,
        {
          bourse: v.bourse || 0,
          bonheur: v.bonheur,
          faim: v.faim || 0,
          tache: v.tache || null,
          commerce: v.commerce || null,
        },
      ]),
    ),
    flux: structuredClone(flux),
  };
}

// Les commerces à la fin : leurs ventes (le journal garde les derniers jours), leurs matières, leurs meubles (l'hypothèse).
function bilanCommerces(s) {
  return (s.commerces || []).map((c) => {
    const V = { joueur: 0, villageois: 0, bac: 0, touristes: 0 };
    for (const j of c.journal || []) for (const k of Object.keys(V)) V[k] += (j.ventes && j.ventes[k]) || 0;
    const matieres = (c.journal || []).reduce((t, j) => t + (j.paye || 0), 0);
    return {
      id: c.id,
      sorte: c.sorte,
      qui: c.qui,
      depuis: c.depuis,
      ventes: V,
      matieres,
      meubles: c.labo ? c.labo.meubles : [],
    };
  });
}

// Le registre : chaque transfert, rangé par jour (`flux.jour`) et en tout (`totaux`), par personne, gains et dépenses.
function registre(s) {
  const R = { jour: {}, totaux: {} };
  R.noter = (st, t) => {
    if (st !== s) return;
    for (const [qui, cote] of [
      [t.de, 'depense'],
      [t.vers, 'gain'],
    ]) {
      const p = posteDe(t, cote),
        sens = cote === 'gain' ? 'gains' : 'depenses';
      for (const T of [R.jour, R.totaux]) {
        const x = (T[qui] = T[qui] || { gains: {}, depenses: {} });
        x[sens][p] = (x[sens][p] || 0) + t.montant;
      }
    }
  };
  return R;
}

/**
 * Simule le scénario `sc` sur `nuits` nuits avec la graine `graine`. → { scenario, graine, nuits, jours, villageois,
 * commerces, evenements, totaux, joueur, village }.
 *   - jours : une ligne par jour (le joueur, le village, la réputation, les touristes, chaque villageois : bourse,
 *     bonheur, faim, tâche ; les flux du jour : gains et dépenses par poste, par personne) ;
 *   - villageois : leur fiche (traits, tâche, commerce, bourse d'arrivée et de fin) et leurs totaux par poste ;
 *   - commerces : sorte, artisan, jour d'ouverture, ventes par client, meubles de l'hypothèse.
 * @param {object} sc
 * @param {{ graine?: number, nuits?: number }} [o]
 */
export function simulerVillage(sc, o = {}) {
  const graine = o.graine ?? (sc.graines || [1])[0];
  const nuits = o.nuits ?? sc.nuits ?? 60;
  return avecReglages(sc.reglages, () => {
    const s = monterVillage(sc, graine);
    const J = sc.joueur || {};
    const R = registre(s);
    const P = sc.surplusAuPort ? { garde: 6, part: 70, ...sc.surplusAuPort, noter: R.noter, vu: new Set() } : null;
    const T = sc.commandesTouristes
      ? { chance: 30, bonus: 25, delai: 4, ...sc.commandesTouristes, noter: R.noter }
      : null;
    const H = sc.embellissement ? { part: 20, delai: 7, rythme: 7, ...sc.embellissement, noter: R.noter } : null;
    const evenements = [],
      fiches = {},
      faits = new Set(),
      jours = [];
    const pas = 5,
      eveil = (DATA.TEMPS.HEURE_NUIT - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE;
    const arreter = suivreTransferts(R.noter);
    try {
      for (let n = 0; n < nuits; n++) {
        const jour = s.day;
        R.jour = {};
        arriveesDuJour(s, sc, jour, faits, fiches, evenements);
        matinDuJoueur(s, J);
        const avant = Object.fromEntries(E.villageoisDe(s).map((v) => [v.id, Object.keys(v.envies || {})]));
        ouvrirCommerces(s, sc, evenements);
        // (la journée, au pas de `pas` s, jusqu'à la nuit ; le soir, ses achats aux comptoirs ; puis la nuit)
        for (let t = 0; t < eveil; t += pas) E.tick(s, pas);
        acheterAuxCommerces(s, J.achats);
        E.sleep(s);
        if (P) surplusAuPort(s, P, jour, evenements);
        if (T) commandesDesTouristes(s, T, jour, graine, evenements);
        if (H) embellir(s, H, jour, R.jour, evenements);
        enviesNees(s, avant, jour, evenements);
        jours.push(releve(s, jour, R.jour));
      }
    } finally {
      arreter();
    }
    for (const v of E.villageoisDe(s)) {
      const f = fiches[v.id] || (fiches[v.id] = { id: v.id, prenom: v.prenom, traits: v.traits || [] });
      Object.assign(f, {
        bourse: v.bourse || 0,
        bonheur: v.bonheur,
        commerce: v.commerce || null,
        tacheFinale: v.tache || null,
        totaux: R.totaux[v.id] || { gains: {}, depenses: {} },
        envies: Object.keys(v.envies || {}),
      });
    }
    const vide = { gains: {}, depenses: {} };
    return {
      scenario: sc.nom,
      graine,
      nuits,
      jours,
      villageois: Object.values(fiches),
      commerces: bilanCommerces(s),
      evenements,
      totaux: R.totaux,
      joueur: R.totaux.joueur || vide,
      village: R.totaux.village || vide,
      commandesTouristes: T ? { passees: T.passees || 0, servies: T.servies || 0, perdues: T.perdues || 0 } : null,
    };
  });
}
