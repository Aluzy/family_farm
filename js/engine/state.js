import { DATA } from './catalog.js';
import { STATE_VERSION } from './base.js';
import { startFarm } from './devices.js';
import { addItem, countItem, listeCoffres, lotsFromCounts, poserAuSol } from './inventory.js';
import { familyNumbers, makeMember, newNightStats } from './family.js';
import { startPlots } from './crops.js';
import { newCampaign } from './campaign.js';
import { nouveauPort } from './village.js';
import { commencerPaliers } from './paliers.js';
import { nouveauxNoms } from './noms.js';
import { nouvelleChronique } from './chronique.js';
import { newTutorial } from './alerts.js';
import { gainXp, newProgression } from './levels.js';
import { farmTerrain, regionsFerme } from './terrain.js';
import { vuDesRegions, vuInitial } from './monde-vu.js';
import { nouvelEquipement } from './equipement.js';
import { rangerSurplus } from './rangement.js';
import { sortePosee } from './etage.js';
import { passerLeSiloAuxNiveaux } from './blocs.js';
import { nouveauCompagnon } from './compagnon.js';
import { estPartieIle, installerIle } from './ile/jeu.js';
import { creerIle } from './ile.js';
import { depuisSauvegarde, versSauvegarde } from './ile/sauvegarde.js';

// Lot 2 : inventaire de départ, potager, famille et compte rendu de la nuit.
// Lot 3 : l'inventaire de départ, en lots à conservation pleine.
export function startHousehold() {
  return {
    inventaire: lotsFromCounts(DATA.DEPART.ETAT_INITIAL.INVENTAIRE),
    // zone2 : l'ancien Champ, toujours vide depuis la version 1.15 (voir migrateFreeSoil)
    potager: { parcelles: startPlots(), zone2: [], houe: false, houeVue: false },
    famille: {
      membres: DATA.FAMILLE.MEMBRES.map(makeMember),
      // version 1.2 : animaux de compagnie, et dernier numéro donné à un adulte, à un
      // enfant et à un animal (les identifiants ne sont jamais réutilisés)
      animaux: [],
      numeros: familyNumbers(DATA.FAMILLE.MEMBRES, []),
      reserve: { ...DATA.FAMILLE.RESERVE_DEPART },
      // version 1.12 : nom de famille, personnage principal, configuration faite
      // (une nouvelle partie part de createNewGame, qui ouvre l'écran de configuration)
      nom: '',
      principal: DATA.FAMILLE.MEMBRES.find((m) => !m.enfant).id,
      configuree: true,
    },
    nuit: newNightStats(),
  };
}

// État initial du jeu. `seed` doit être fourni par l'appelant (l'app),
// jamais lu depuis l'horloge ici : l'ENGINE reste pur et testable.
// Lot 4 : Silo et Poulailler, tous deux à construire (l'ancien Champ a rejoint
// la Zone de culture en version 15).
export function startLot4() {
  return {
    silo: { construit: false, niveau: 1, ble: 0, grains: {}, parNiveau: true },
    poulailler: { construit: false, niveau: 1, poules: 0, nourries: 0, restes: 0 },
  };
}

// Lot 5 : les quatre stations, toutes à construire, libres.
export function startLot5() {
  const stations = {};
  for (const id of Object.keys(DATA.STATIONS)) stations[id] = { construit: false, tache: null, appareil: null };
  return { stations };
}

// Lot 6 : l'Étable des moutons et des vaches, à ouvrir (aucune place, aucun animal).
export function startLot6() {
  return {
    paturage: { construit: false, places: 0, compteur: 0, compteurVache: 0, moutons: [], vaches: [] },
  };
}

// Lot 8 : Serre, Verger et Réfrigérateur, tous à construire.
function startLot8() {
  return {
    serre: { construit: false, parcelles: [] },
    verger: { construit: false, places: DATA.VERGER.EMPLACEMENTS_DEPART, achetes: 0, compteur: 0, arbres: [] },
    frigo: { construit: false, niveau: 1, appareil: null, items: {}, alimente: true },
  };
}

// Lot 9 : la campagne commence au chapitre 1, sans historique.
function startLot9() {
  return { campagne: newCampaign() };
}

// Lot 11 : les bulles d'aide commencent à la première (« eau »).
function startLot11() {
  return { aide: newTutorial() };
}

// La graine de la carte d'une partie (state.carte.graine) : tirée de sa graine aléatoire (toujours la même pour elle).
function graineDeLaPartie(state) {
  return String((Number(state.rngSeed) >>> 0) % 1000000);
}

// L'île d'une graine, créée une fois (≈ 400 ms) puis relue de sa sauvegarde (≈ 3 ms) : les parties de test en font
// des centaines, souvent de la même graine.
const iles = new Map();
function creerIleGardee(g) {
  if (!iles.has(g)) iles.set(g, versSauvegarde(creerIle(g)));
  return depuisSauvegarde(iles.get(g));
}

// La ferme de la partie est générée d'après sa graine (state.carte.graine, tirée de `seed`).
// `sansFerme` (reparerPartie, fiche 9a) : la forme d'une partie neuve sans rien calculer de sa ferme ni
// du monde (les régions et le vu vides, pas de parcelles) : un modèle des champs et de leurs types.
export function createInitialState(seed = 1, { sansFerme = false } = {}) {
  const s = {
    version: STATE_VERSION,
    day: 1,
    awakeMs: 0,
    boite: { items: {} }, // la boîte à nourriture : { item: [lots] } (repas.js)
    rangement: { sac: 1 }, // le niveau du sac (state.inventaire, rangement.js)
    coffres: {}, // les coffres posés (F22) : { case: { items: { item: [lots] }, niveau } } (inventory.js, rangement.js)
    repasJour: null, // ce que la famille a mangé aujourd'hui (repas.js : repasJour)
    courrier: [], // version 1.3 : lettres reçues [{ id, nuit, lu }] (voir deliverMail)
    pieces: DATA.DEPART.ETAT_INITIAL.PIECES,
    rngSeed: seed >>> 0,
    unlockedTabs: ['ferme', 'famille', 'inventaire', 'comptoir'],
    stats: {},
    marche: {}, // Lot 3 : coefficients d'achat au-dessus de leur plancher
    progression: newProgression(), // version 1.7 : expérience et niveau
    compta: [], // les Comptes : gains et dépenses récents (voir compta.js)
    meubles: {}, // meubles de la maison (fabriqués à l'Atelier ; absent dans une ancienne sauvegarde : aucun)
    equipement: nouvelEquipement(), // fiche 11 : les pièces de chaque membre, le sac (equipement.js)
    litPrincipal: null, // fiche 17 : le lit choisi par le personnage principal (blocs.js choisirLit ; null : le premier)
    // fiche 19 : le compagnon aide à la ferme (compagnon.js) : l'option, ce qu'il a fait aujourd'hui, son
    // arrosoir. Absent d'une sauvegarde d'avant : reparerPartie le remet (le format ne change pas)
    compagnon: nouveauCompagnon(),
    arrosoir: { charges: 0 }, // F7 : l'eau de l'arrosoir (js/engine/arrosoir.js ; l'outil : outils.arrosoir)
    amitie: { pnj: {}, visites: {}, porte: [] }, // l'amitié avec les habitants des hameaux (js/engine/amitie.js)
    invitations: { seq: 0, liste: [] },
    plans: { connus: {}, explores: {}, amis: {} },
    projets: {}, // les projets collectifs des hameaux (js/engine/projets.js) // les plans des meubles de collection (js/engine/plans.js) // les invitations à un repas, depuis le calendrier (js/engine/invitations.js)
    ...startFarm(),
    ...startHousehold(),
    ...startLot4(),
    ...startLot5(),
    ...startLot6(),
    ...startLot8(),
    ...startLot9(),
    ...startLot11(),
  };
  s.carte = { graine: graineDeLaPartie(s) };
  // les régions du monde vues (terrain.js, voirRegion) : celles de la ferme d'office, puis celles
  // où le personnage entre ; ce qu'il a pris dans le monde (monde-recolte.js, fiche 6a) ; les
  // hameaux où il est allé (monde-hameaux.js, fiche 7a) ; leurs habitants (habitants.js, fiche 7b) ;
  // ce qui a été vu (monde-vu.js, fiche 8 : un bit par cellule de 8 × 8 cases ; fiche 14b : rien que le
  // cercle de vue autour de la case où le personnage apparaît, la ferme se découvre en marchant), le but de la boussole (null : la ferme) et si elle est épinglée sur l'écran (la carte de l'île)
  if (sansFerme) {
    s.monde = { vues: [], pris: {}, hameaux: {}, habitants: {}, vu: '', but: null, epingle: false };
    s.potager.parcelles = [];
    return s;
  }
  // (l'île de la graine `seed`, sans la tente du départ : createNewGame la donne, depart.js)
  installerIle(s, String(seed), () => {}, creerIleGardee);
  const T = farmTerrain(s);
  s.monde = { ...s.monde, pris: {}, hameaux: {}, habitants: {}, vu: vuInitial(T, s.monde.ici), but: null, epingle: false };
  s.potager.parcelles = startPlots(T);
  // l'île à bâtir : la partie suit les paliers de l'île (paliers.js, fiche I7a)
  commencerPaliers(s); s.port = nouveauPort(s.day); s.noms = nouveauxNoms(s); s.chronique = nouvelleChronique();
  return s;
}

// La partie d'une sauvegarde { v, t, s } (ou d'un état brut), réparée (reparerPartie). Les sauvegardes d'avant l'île de
// 300 × 300 ne sont plus lues (docs/jeu.md C5 : le jeu repart de zéro ; js/ui/storage.js les garde à part et commence
// une nouvelle partie) : il n'y a plus de migration, une partie est au format courant ou n'est pas lue. Ne lance jamais
// d'exception : une entrée invalide retombe sur une partie réparée au mieux. (`jusqua` et `o` : gardés pour le serveur du
// jeu en ligne, worker/src/monde.mjs, qui les passe encore.)
export function migrate(save, jusqua = STATE_VERSION, o = {}) {
  const state = save && typeof save === 'object' && save.s && typeof save.s === 'object' && !Array.isArray(save.s)
    ? { ...save.s }
    : (save && typeof save === 'object' && !Array.isArray(save) && !('s' in save) ? { ...save } : {});
  try {
    return { ...reparerPartie(state), version: STATE_VERSION };
  } catch (e) {
    return createInitialState(1);
  }
}

// Une sauvegarde lisible par ce jeu : une partie sur l'île de 300 × 300 (js/engine/ile/jeu.js estPartieIle).
export function partieLisible(save) {
  const s = save && typeof save === 'object' && save.s && typeof save.s === 'object' ? save.s : save;
  return estPartieIle(s);
}

// Fiche 9a : une partie abîmée (une sauvegarde coupée, bricolée, un champ manquant ou d'un autre type)
// reprend les valeurs d'une partie de départ là où elles manquent ou sont fausses : chaque champ d'une
// partie neuve (createInitialState) et ceux de ses objets (un niveau plus bas) ; un nombre qui n'en est
// pas un (ou pas fini), un texte, un booléen, une liste ou un objet d'un autre type. Ce qui est juste
// (et tout ce qu'une partie neuve n'a pas) reste tel quel ; une valeur de départ nulle accepte tout. La
// ferme est celle de la partie (sa graine) : sans graine lisible, celle d'une partie neuve ; des parcelles
// remises à zéro sont vides ; des régions vues ou un vu remis sont ceux de sa ferme (et des régions qu'elle
// garde). Une partie saine ne coûte presque rien (aucune ferme n'est faite). Renvoie la partie (modifiée).
function rendreLArbre(state) {
  const R = DATA.NIVEAUX.ARBRE_RENDU;
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  if (Array.isArray(state.technologies)) {
    for (const id of new Set(state.technologies)) {
      const n = R.NOEUDS[id];
      if (!n) continue;
      if (Number.isFinite(state.pieces)) state.pieces += n.prix;
      for (const [it, q] of Object.entries(n.ressources || {})) addItem(state, it, q);
    }
  }
  const pt = objet(state.pointsTech) ? state.pointsTech : null;
  if (pt && Number(pt.gagnes) > 0) gainXp(state, Math.floor(Number(pt.gagnes)) * DATA.NIVEAUX.MAITRISE.XP);
  if (pt && Array.isArray(pt.maitrise) && objet(state.campagne)) {
    const c = state.campagne;
    c.maitrises = [...new Set([...(Array.isArray(c.maitrises) ? c.maitrises : []), ...pt.maitrise])];
  }
  for (const k of ['technologies', 'pointsTech', 'robot']) delete state[k];
  if (Array.isArray(state.unlockedTabs)) state.unlockedTabs = state.unlockedTabs.filter((t) => t !== 'techno');
  if (objet(state.nuit)) { delete state.nuit.auto; delete state.nuit.entretiens; }
  for (const liste of [state.potager && state.potager.parcelles, state.serre && state.serre.parcelles]) {
    if (Array.isArray(liste)) for (const p of liste) if (objet(p)) { delete p.semis; delete p.verrou; }
  }
}

// La péremption et l'usure s'en vont : chaque lot (du sac, des coffres, du frigo, de la boîte, des sacs des
// villageois…) perd ses nuits, et les lots devenus pareils (même origine, même note) se regroupent ; le frigo
// oublie son temps alimenté ; la nuit, ce qui avait péri ; les appareils, leur usure (un appareil en panne se
// rallume).
function oublierPeremption(state) {
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const estLot = (l) => objet(l) && typeof l.qty === 'number' && 'nightsLeft' in l;
  const parcourir = (v, profondeur) => {
    if (profondeur > 12) return;
    if (Array.isArray(v)) {
      if (v.length && v.every(estLot)) {
        const out = [];
        for (const l of v) {
          delete l.nightsLeft;
          const same = out.find((o) => o.origin === l.origin && (o.etoiles || 1) === (l.etoiles || 1));
          if (same) same.qty += l.qty;
          else out.push(l);
        }
        out.sort((a, b) => (a.etoiles || 1) - (b.etoiles || 1));
        v.splice(0, v.length, ...out);
        return;
      }
      for (const x of v) if (x && typeof x === 'object') parcourir(x, profondeur + 1);
    } else if (objet(v)) {
      for (const x of Object.values(v)) if (x && typeof x === 'object') parcourir(x, profondeur + 1);
    }
  };
  // (tout l'état, sauf la carte et ce qui est posé dessus : ni lots ni nuits)
  const SANS = new Set(['carte', 'blocs', 'sols', 'blocsDessus', 'hauteurs', 'rehausses', 'etage', 'solsEtage', 'solsHauts', 'monde', 'fantomes']);
  for (const [k, v] of Object.entries(state)) if (!SANS.has(k) && v && typeof v === 'object') parcourir(v, 0);
  if (objet(state.frigo)) { delete state.frigo.alimenteMs; delete state.frigo.eveilMs; delete state.frigo.panneNuit; }
  if (objet(state.nuit)) { delete state.nuit.perdus; delete state.nuit.composte; if (objet(state.nuit.frigo)) delete state.nuit.frigo.vieillis; }
  const appareils = [...(Array.isArray(state.panneaux) ? state.panneaux : []), ...(Array.isArray(state.batteries) ? state.batteries : [])];
  if (objet(state.frigo) && objet(state.frigo.appareil)) appareils.push(state.frigo.appareil);
  for (const d of appareils) {
    if (!objet(d) || !('usure' in d || 'usureMs' in d)) continue;
    if (d.usure >= 100) d.allume = true; // (en panne, il s'était éteint)
    delete d.usure;
    delete d.usureMs;
  }
}

const SACS_RENDUS = { sac_petit: { fibre: 6 }, sac_grand: { laine: 3, fibre: 6 } };
function defaireSacsAProvisions(state) {
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const q = state.equipement;
  const n = {};
  // (le jeu en ligne y pose encore le sac d'un joueur, le temps d'une commande : temps-monde.js ; pas sur l'île)
  if (objet(q) && objet(q.sac) && estPartieIle(state)) {
    if (q.sac.objet in SACS_RENDUS) n[q.sac.objet] = 1;
    for (const [item, lots] of Object.entries(objet(q.sac.items) ? q.sac.items : {})) {
      const k = Array.isArray(lots) ? lots.reduce((t, l) => t + (l && l.qty > 0 ? l.qty : 0), 0) : 0;
      if (k > 0) addItem(state, item, k);
    }
  }
  if (objet(q) && 'sac' in q && estPartieIle(state)) delete q.sac;
  // (la tente portée et le bivouac du récit s'en vont : la tente portée revient au sac, à poser sur l'île)
  if (objet(q) && 'tente' in q) {
    if (q.tente === true) addItem(state, 'tente', 1);
    delete q.tente;
  }
  delete state.bivouac;
  for (const store of [state.inventaire, ...listeCoffres(state, true).map((k) => k.items)]) {
    if (!objet(store)) continue;
    for (const sac of Object.keys(SACS_RENDUS)) {
      if (!(sac in store)) continue;
      const k = Array.isArray(store[sac]) ? store[sac].reduce((t, l) => t + (l && l.qty > 0 ? l.qty : 0), 0) : 0;
      delete store[sac];
      n[sac] = (n[sac] || 0) + k;
    }
  }
  for (const [sac, k] of Object.entries(n)) for (const [it, q2] of Object.entries(SACS_RENDUS[sac])) addItem(state, it, q2 * k);
}

// Le manteau chaud s'en va (l'île est tempérée) : chaque manteau (au sac, au coffre, au coffre commun, porté par un
// membre de la famille, dans le sac d'un villageois, au comptoir d'une mercerie) rend son tissu (MANTEAU_TISSU) au sac du
// joueur (rendu par reparerPartie, une fois le reste réparé : retirerManteaux en donne le nombre) ; celui qu'un villageois a dans ses affaires s'en va simplement (le haut de sa tenue garde sa couleur) ; une
// commande de manteau à la mercerie est rendue (son avance revient au joueur).
const MANTEAU = 'manteau_chaud', MANTEAU_TISSU = 3;
function retirerManteaux(state) {
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const qte = (lots) => (Array.isArray(lots) ? lots.reduce((t, l) => t + (l && l.qty > 0 ? l.qty : 0), 0) : Number(lots) > 0 ? Number(lots) : 0);
  let n = 0;
  const V = Array.isArray(state.villageois) ? state.villageois.filter(objet) : [];
  const stores = [state.inventaire, ...listeCoffres(state, true).map((k) => k.items), ...V.map((v) => (objet(v.sac) ? v.sac.items || v.sac : null))];
  for (const store of stores) {
    if (!objet(store) || !(MANTEAU in store)) continue;
    n += qte(store[MANTEAU]);
    delete store[MANTEAU];
  }
  if (objet(state.commun) && objet(state.commun.lots) && Array.isArray(state.commun.lots[MANTEAU])) {
    n += state.commun.lots[MANTEAU].reduce((t, l) => t + (objet(l) && l.n > 0 ? l.n : 0), 0);
    delete state.commun.lots[MANTEAU];
  }
  for (const v of V) {
    if (objet(v.affaires)) delete v.affaires[MANTEAU];
    if (objet(v.panier) && MANTEAU in v.panier) { n += Math.max(0, Math.floor(Number(v.panier[MANTEAU]) || 0)); delete v.panier[MANTEAU]; }
    if (objet(v.present) && v.present.objet === MANTEAU) { n += Math.max(0, Math.floor(Number(v.present.n) || 0)); delete v.present; }
    if (Array.isArray(v.achats)) v.achats = v.achats.filter((a) => !(objet(a) && a.objet === MANTEAU));
  }
  if (objet(state.equipement) && objet(state.equipement.membres)) {
    for (const cases of Object.values(state.equipement.membres)) {
      if (!Array.isArray(cases)) continue;
      cases.forEach((p, k) => {
        if (p === MANTEAU) { cases[k] = null; n += 1; }
      });
    }
  }
  for (const c of Array.isArray(state.commerces) ? state.commerces.filter(objet) : []) {
    if (objet(c.stock) && MANTEAU in c.stock) { n += Math.max(0, Math.floor(Number(c.stock[MANTEAU]) || 0)); delete c.stock[MANTEAU]; }
    if (objet(c.teintes)) delete c.teintes[MANTEAU];
    if (Array.isArray(c.connues)) c.connues = c.connues.filter((r) => r !== MANTEAU);
    if (Array.isArray(c.commandes)) c.commandes = c.commandes.filter((k) => {
      if (!objet(k) || k.recette !== MANTEAU) return true;
      if (Number(k.avance) > 0) state.pieces = (Number(state.pieces) || 0) + Math.floor(Number(k.avance));
      return false;
    });
  }
  return n;
}

// La charrette du village, le wagonnet, les rails, la brouette et la charrette du joueur, la tournée du port s'en vont :
// chaque objet (au sac, au coffre, dans le sac d'un villageois ; les rails posés aussi) rend ce qu'il a coûté à
// l'Atelier (les rails : par huit, arrondi au-dessus) ; la tâche de la tournée est rendue libre.
const VEHICULES_RENDUS = {
  brouette: { planche: 4, lingot_fer: 1, bois: 2 },
  charrette: { planche: 10, lingot_fer: 3, bois: 6, corde: 2 },
  rails: { lingot_fer: 1, planche: 2, pierre: 1 },
};
function defaireCharrettes(state) {
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const n = {};
  const qte = (lots) => (Array.isArray(lots) ? lots.reduce((t, l) => t + (l && l.qty > 0 ? l.qty : 0), 0) : Number(lots) > 0 ? Number(lots) : 0);
  const V = Array.isArray(state.villageois) ? state.villageois.filter(objet) : [];
  const stores = [state.inventaire, ...listeCoffres(state, true).map((k) => k.items), ...V.map((v) => (objet(v.sac) ? v.sac.items || v.sac : null))];
  for (const store of stores) {
    if (!objet(store)) continue;
    for (const it of Object.keys(VEHICULES_RENDUS)) {
      if (!(it in store)) continue;
      n[it] = (n[it] || 0) + qte(store[it]);
      delete store[it];
    }
  }
  if (Array.isArray(state.morceaux)) state.morceaux = state.morceaux.filter((m) => {
    if (!objet(m) || !(m.item in VEHICULES_RENDUS)) return true;
    n[m.item] = (n[m.item] || 0) + (Number(m.qte) > 0 ? Number(m.qte) : 1);
    return false;
  });
  if (objet(state.dehors) && Array.isArray(state.dehors.rails)) {
    // (les segments : [écart, longueur…], à plat)
    for (let k = 1; k < state.dehors.rails.length; k += 2) n.rails = (n.rails || 0) + Math.max(0, Number(state.dehors.rails[k]) || 0);
  }
  // (le dehors d'avant l'île : ses chemins hors de la ferme, ses rails ; l'île est toute la ferme)
  delete state.dehors;
  if (n.rails) n.rails = Math.ceil(n.rails / 8);
  for (const [it, k] of Object.entries(n)) if (k > 0) for (const [o, q] of Object.entries(VEHICULES_RENDUS[it])) addItem(state, o, q * k);
  delete state.charrette;
  for (const v of V) {
    if (v.tache === 'navette') v.tache = null;
    delete v.vendre;
  }
}

let modeleDepart = null;
// F22 : plusieurs coffres, chacun son contenu et son niveau (state.coffres). Le coffre unique d'avant (state.coffre,
// son niveau dans state.rangement.coffre) devient celui de la case où il est posé ; pas posé, son contenu tombe au
// pied du personnage et son niveau attend dans state.coffresEnMain. Un coffre illisible, ou sans bloc de coffre sur sa
// case, s'en va (son contenu au sol, là où il était) ; un coffre posé sans entrée en reçoit une, vide.
function migrerCoffres(state) {
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const C = objet(state.coffres) ? state.coffres : (state.coffres = {});
  const blocs = objet(state.blocs) ? state.blocs : {};
  const estCoffre = (t) => !!(DATA.ATELIER.BLOCS[blocs[t]] && DATA.ATELIER.BLOCS[blocs[t]].coffre);
  const poses = Object.keys(blocs).filter(estCoffre).map(Number).sort((a, b) => a - b);
  const auSol = (items, ou) => {
    for (const [k, L] of Object.entries(objet(items) ? items : {})) {
      const q = Array.isArray(L) ? L.reduce((t, l) => t + (l && l.qty > 0 ? l.qty : 0), 0) : 0;
      if (q > 0) poserAuSol(state, k, q, ou);
    }
  };
  const lisible = (items) => {
    const o = {};
    for (const [k, L] of Object.entries(objet(items) ? items : {})) if (Array.isArray(L) && DATA.OBJETS[k]) o[k] = L;
    return o;
  };
  if (objet(state.coffre) || (objet(state.rangement) && 'coffre' in state.rangement)) {
    const items = lisible(objet(state.coffre) ? state.coffre.items : null);
    const n = objet(state.rangement) && Number.isInteger(state.rangement.coffre) && state.rangement.coffre > 1 ? state.rangement.coffre : 1;
    const t = poses.find((c) => !C[c]);
    if (t !== undefined) C[t] = { items, niveau: n };
    else {
      auSol(items, null);
      if (n > 1) state.coffresEnMain = [...(Array.isArray(state.coffresEnMain) ? state.coffresEnMain : []), n];
    }
    delete state.coffre;
    if (objet(state.rangement)) delete state.rangement.coffre;
  }
  for (const t of Object.keys(C)) {
    const k = C[t];
    if (!objet(k) || !estCoffre(t)) {
      if (objet(k)) auSol(k.items, Number(t));
      delete C[t];
      continue;
    }
    k.items = lisible(k.items);
    if (!Number.isInteger(k.niveau) || k.niveau < 1) k.niveau = 1;
    // (F23 lot C : le coffre de la maison d'un villageois ; parti de l'île, son coffre revient au joueur)
    if ('a' in k && !(typeof k.a === 'string' && Array.isArray(state.villageois) && state.villageois.some((v) => objet(v) && v.id === k.a))) delete k.a;
  }
  for (const t of poses) if (!C[t]) C[t] = { items: {}, niveau: 1 };
  if (Array.isArray(state.coffresEnMain)) {
    state.coffresEnMain = state.coffresEnMain.filter((n) => Number.isInteger(n) && n > 1);
    if (!state.coffresEnMain.length) delete state.coffresEnMain;
  } else delete state.coffresEnMain;
}

// F22 lot A : l'étal du joueur devient le coffre commun. L'étal posé devient le coffre commun, sur sa case ; un étal
// en main, un coffre commun ; ce qui était en vente y reste, déposé par le joueur.
function etalEnCoffreCommun(state) {
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  if (objet(state.blocs)) for (const [t, sorte] of Object.entries(state.blocs)) if (sorte === 'etal') state.blocs[t] = 'coffre_commun';
  const V = Array.isArray(state.villageois) ? state.villageois.filter(objet) : [];
  const stores = [state.inventaire, ...(objet(state.coffres) ? Object.values(state.coffres).map((k) => (objet(k) ? k.items : null)) : []), ...V.map((v) => (objet(v.sac) ? v.sac.items : null))];
  for (const store of stores) {
    if (!objet(store) || !('etal' in store)) continue;
    const L = Array.isArray(store.etal) ? store.etal : [];
    delete store.etal;
    if (L.length) store.coffre_commun = [...(Array.isArray(store.coffre_commun) ? store.coffre_commun : []), ...L];
  }
  if (objet(state.etal)) {
    const E = objet(state.etal.objets) ? state.etal.objets : {};
    for (const [o, n] of Object.entries(E)) {
      const q = Math.floor(Number(n)) || 0;
      if (q <= 0 || !DATA.OBJETS[o]) continue;
      if (!objet(state.commun)) state.commun = { lots: {}, avis: [] };
      if (!objet(state.commun.lots)) state.commun.lots = {};
      state.commun.lots[o] = [...(Array.isArray(state.commun.lots[o]) ? state.commun.lots[o] : []), { par: 'joueur', n: q }];
    }
    delete state.etal;
  }
  // (le coffre commun : des lots lisibles)
  if (objet(state.commun)) {
    const C = state.commun;
    if (!objet(C.lots)) C.lots = {};
    for (const o of Object.keys(C.lots)) {
      const L = Array.isArray(C.lots[o]) && DATA.OBJETS[o] ? C.lots[o].filter((l) => objet(l) && (l.par === 'joueur' || typeof l.par === 'string') && Number.isInteger(l.n) && l.n > 0) : [];
      if (L.length) C.lots[o] = L;
      else delete C.lots[o];
    }
    if (!Array.isArray(C.avis)) C.avis = [];
  }
}

// La lanterne scintillante a quitté le jeu : celles d'une partie d'avant, posées (en bas, à l'étage, en plan), rangées,
// commandées ou promises, deviennent des réverbères, l'autre bloc qui éclaire la nuit. L'île et le monde (des tableaux
// de cases, sans objets) ne se parcourent pas.
const LANTERNE = 'lanterne', REVERBERE = 'candelabre';
export function lanternesEnReverberes(state) {
  const voir = (o) => {
    for (const k of Object.keys(o)) {
      if (o === state && (k === 'carte' || k === 'monde')) continue;
      if (o[k] === LANTERNE) o[k] = REVERBERE;
      else if (o[k] && typeof o[k] === 'object' && !ArrayBuffer.isView(o[k])) voir(o[k]);
    }
    if (!Array.isArray(o) && LANTERNE in o) {
      const a = o[LANTERNE], b = o[REVERBERE];
      o[REVERBERE] = Array.isArray(a) && Array.isArray(b) ? [...b, ...a] : typeof a === 'number' && typeof b === 'number' ? a + b : b === undefined ? a : b;
      delete o[LANTERNE];
    }
  };
  voir(state);
}

export function reparerPartie(old) {
  const state = old && typeof old === 'object' && !Array.isArray(old) ? old : {};
  const seed = Number.isInteger(state.rngSeed) && state.rngSeed >= 0 ? state.rngSeed : 1;
  // (le modèle : la forme d'une partie neuve, faite une fois, sans sa ferme ni le monde — ce qui en
  // dépend, refait plus bas pour la ferme de la partie s'il a fallu le remettre ; ses valeurs sont
  // copiées, jamais prêtées)
  const depart = modeleDepart || (modeleDepart = createInitialState(seed, { sansFerme: true }));
  if (!state.carte || typeof state.carte !== 'object' || Array.isArray(state.carte)) state.carte = { graine: graineDeLaPartie({ rngSeed: seed }) };
  lanternesEnReverberes(state);
  // (le manteau chaud, retiré avant que la réparation n'oublie les objets inconnus ; son tissu rendu à la fin)
  const manteaux = retirerManteaux(state);
  const remis = new Set();
  const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const juste = (v, d) => {
    if (d === null || d === undefined) return true;
    if (typeof d === 'number') return typeof v === 'number' && Number.isFinite(v);
    if (Array.isArray(d)) return Array.isArray(v);
    if (typeof d === 'object') return objet(v);
    return typeof v === typeof d;
  };
  const repare = (o, cle, d, chemin, niveau) => {
    if (!juste(o[cle], d)) { o[cle] = JSON.parse(JSON.stringify(d)); remis.add(chemin); return; }
    // (I9h, la répétition de la bascule : l'inventaire est une liste d'objets, pas une forme ; un objet qui manque y est à
    // zéro, il n'est pas remis : sinon la partie qui avait mangé toutes ses conserves en retrouvait 160 à chaque
    // ouverture, et les graines et les patates du départ. Un objet illisible s'en va.)
    if (chemin === 'inventaire') { for (const k of Object.keys(o[cle])) if (!Array.isArray(o[cle][k])) { delete o[cle][k]; remis.add(`${chemin}.${k}`); } return; }
    if (niveau < 1 && objet(d)) for (const k of Object.keys(d)) repare(o[cle], k, d[k], `${chemin}.${k}`, niveau + 1);
  };
  for (const k of Object.keys(depart)) if (k !== 'version' && k !== 'carte') repare(state, k, depart[k], k, 0);
  if (remis.has('rngSeed')) state.rngSeed = seed;
  migrerCoffres(state);
  // (F23 lot E, js/engine/fantomes.js : les plans d'une sorte inconnue, ou sur une case déjà bâtie, sont oubliés)
  if (state.fantomes && typeof state.fantomes === 'object' && !Array.isArray(state.fantomes)) {
    for (const [k, f] of Object.entries(state.fantomes)) {
      const s = f && typeof f === 'object' && DATA.ATELIER.BLOCS[f.sorte];
      if (!s || !/^\d+$/.test(k) || (s.sol ? (state.sols || {})[k] : (state.blocs || {})[k])) delete state.fantomes[k];
    }
  } else delete state.fantomes;
  etalEnCoffreCommun(state);
  // (F15, docs/jeu.md § 16 : une culture retirée des données, l'ail des ours, la salicorne : sa parcelle redevient vide)
  for (const liste of [state.potager && state.potager.parcelles, state.serre && state.serre.parcelles]) {
    if (!Array.isArray(liste)) continue;
    for (const p of liste) {
      if (!objet(p)) continue;
      if (p.culture && !DATA.CULTURES[p.culture]) Object.assign(p, { culture: null, stade: 0, arrose: false });
    }
  }
  // (F7, docs/jeu.md § 16 : la cruche, un objet de l'inventaire, devient l'arrosoir, un outil ; son eau, un plein
  // s'il en restait ; l'étape du didacticiel passée garde son nom nouveau)
  const inv = objet(state.inventaire) ? state.inventaire : null;
  if (inv && 'cruche' in inv) {
    const avait = Array.isArray(inv.cruche) && inv.cruche.some((lot) => lot && lot.qty > 0);
    delete inv.cruche;
    if (avait) {
      if (!objet(state.outils)) state.outils = {};
      state.outils.arrosoir = true;
    }
  }
  if ('cruche' in state) {
    const ml = objet(state.cruche) ? Number(state.cruche.ml) || 0 : 0;
    const plein = DATA.ARROSOIR.NIVEAUX[0].charges;
    if (ml > 0 && !(state.arrosoir && state.arrosoir.charges > 0)) state.arrosoir = { charges: plein };
    delete state.cruche;
  }
  if (objet(state.compagnon)) delete state.compagnon.ml;
  // (F6, docs/jeu.md § 16 : la pompe, la citerne, le réservoir d'eau et ses litres s'en vont ; une pompe ou une
  // citerne, posée ou dans l'inventaire, rend ce qu'elle avait coûté)
  // (F2 : la station du robot aussi, posée ou en main)
  const RENDU = { pompe: { lingot_fer: 2, planche: 1 }, citerne: { planche: 6, lingot_fer: 1 }, station_robot: DATA.NIVEAUX.ARBRE_RENDU.STATION_ROBOT };
  const rendre = (sorte, n) => { for (const [it, q] of Object.entries(RENDU[sorte])) addItem(state, it, q * n); };
  for (const [cle, sortes] of [['blocs', state.blocs], ['blocsDessus', state.blocsDessus]]) {
    if (!objet(sortes)) continue;
    for (const [t, sorte] of Object.entries(sortes)) if (sorte in RENDU) { delete state[cle][t]; rendre(sorte, 1); }
  }
  if (inv) for (const sorte of Object.keys(RENDU)) if (sorte in inv) {
    const n = Array.isArray(inv[sorte]) ? inv[sorte].reduce((t, lot) => t + (lot && lot.qty > 0 ? lot.qty : 0), 0) : 0;
    delete inv[sorte];
    if (n > 0) rendre(sorte, n);
  }
  for (const k of ['pompe', 'reservoir', 'eauMl']) delete state[k];
  if (objet(state.flux)) delete state.flux.eau;
  if (objet(state.nuit)) delete state.nuit.pluie;
  if (objet(state.compagnon)) delete state.compagnon.charges;
  if (objet(state.campagne) && objet(state.campagne.compteurs)) delete state.campagne.compteurs.eauMl;
  // (F2, docs/jeu.md § 16 : l'arbre des technologies, ses automatisations et le robot s'en vont. Chaque nœud acquis rend
  // son prix et ses ressources ; chaque point de technologie gagné devient de l'XP ; les jalons de maîtrise déjà donnés
  // le restent)
  rendreLArbre(state);
  const dI = state.didacticielIle;
  if (objet(dI) && Array.isArray(dI.passees)) dI.passees = dI.passees.map((id) => (id === 'cruche' ? 'arrosoir' : id));
  // (la refonte du didacticiel, docs/jeu.md § 10.1 : d'autres étapes, en quatre chapitres. Un didacticiel en cours
  // reprend au début et passe de lui-même, sans l'annoncer, ce que la partie a fait ou passé : didacticiel-ile.js)
  if (objet(dI) && !dI.fini && dI.v !== 2) Object.assign(dI, { v: 2, etape: 0, reprise: true });
  // (le sac et le coffre, docs/jeu.md § 7 : un objet illisible du coffre s'en va ; une
  // partie d'avant, à l'inventaire sans limite, range au coffre ce qui ne tient pas dans son sac : rangement.js)
  // (les tas au sol d'avant, state.auSol : des morceaux à ramasser, devant le coffre ou au pied du personnage)
  if (Array.isArray(state.auSol)) {
    for (const t of state.auSol) {
      if (objet(t) && objet(t.items)) for (const [k, q] of Object.entries(t.items)) poserAuSol(state, k, Math.floor(Number(q)) || 0, t.coffre && listeCoffres(state).length ? listeCoffres(state)[0].case : null);
    }
  }
  delete state.auSol;
  if (!Number.isInteger(state.rangement.sac) || state.rangement.sac < 1) state.rangement.sac = 1;
  rangerSurplus(state);
  // (F21 : le sac à provisions s'en va. Porté, ce qu'il contient revient au sac du joueur ; chaque sac à provisions,
  // porté, au sac ou au coffre, rend ce qu'il a coûté à l'Atelier)
  defaireSacsAProvisions(state);
  oublierPeremption(state);
  defaireCharrettes(state);
  if (manteaux > 0) addItem(state, 'tissu', manteaux * MANTEAU_TISSU);
  // (le Silo d'avant les niveaux payés : sa place comptée en blocs devient un niveau)
  if (remis.has('silo.parNiveau')) passerLeSiloAuxNiveaux(state);
  // (le coffre de la maison, un objet à poser : une partie de l'île d'avant le coffre le reçoit, une fois, si elle ne
  // l'a ni posé ni en main ; une partie neuve est notée l'avoir reçu, installerIle)
  if (estPartieIle(state) && state.coffreRecu !== true) {
    if (!sortePosee(state, 'coffre') && !countItem(state, 'coffre')) addItem(state, 'coffre', 1);
    state.coffreRecu = true;
  }
  if (remis.has('monde') || remis.has('monde.vues') || remis.has('monde.vu')) {
    const T = farmTerrain(state);
    if (remis.has('monde') || remis.has('monde.vues')) state.monde.vues = regionsFerme(T);
    if (remis.has('monde') || remis.has('monde.vu')) state.monde.vu = vuDesRegions(T, state.monde.vues);
  }
  return state;
}
