import { DATA } from './catalog.js';
import { EPS } from './base.js';
import { fail, storedEnergy } from './devices.js';
import { addItem, countItem, penalite } from './inventory.js';
import { plantableCrops } from './crops.js';
import { gainXp, levelReached, unlockLevel } from './levels.js';
import { houseRepaired } from './depart.js';
import { offrirPlan } from './plans.js';
import { styleMaison } from './styles.js';
import { compterObjectifIle, listeDesChapitres } from './paliers.js';
import { chroniqueRecolte, noterChronique } from './chronique.js';

/* ---------- Lot 9 : chapitres ---------- */

// state.campagne = { chapitre, fini, annonces, recompenses, compteurs }.
// chapitre : chapitre en cours (1 à 7) ; fini : la campagne est terminée (mode
// libre, tout est débloqué) ; annonces : chapitres terminés dont l'écran de fin
// n'a pas encore été vu [{ chapitre, nuit }] ; compteurs : eau pompée (mL), record d'énergie
// stockée (mWh), carottes récoltées, nuits de ponte d'affilée, pains cuits, plats
// différents préparés, laines tondues, repas servis à des invités.
export function newCampaign() {
  return {
    chapitre: 1,
    fini: false,
    annonces: [],
    recompenses: [], // le lot 6 : les chapitres dont la récompense est donnée
    compteurs: newCampaignCounters(),
  };
}

export function newCampaignCounters() {
  return {
    arrosages: 0, // plantes arrosées au total (crops.js waterPlot)
    mwhMax: 0, // record d'énergie stockée (mWh)
    carottes: 0,
    serieOeufs: 0,
    pains: 0,
    plats: [],
    laines: 0,
    repasInvites: 0, // la nouvelle vision : repas servis à des invités (invitations.js, servirRepas)
    recoltes: 0, // version 1.12 : récoltes faites au total
    cultures: [], // cultures différentes récoltées
    semisBle: 0, // semis de blé
    labours: 0, // FLU-42 : tuiles labourées au total
    semis: 0, // semis faits au total (toutes cultures)
    arroseesMax: 0, // record de parcelles arrosées le même jour
    objets: {}, // version 1.22 : record de chaque objet suivi par un objectif « objet » { item: qté }
    // fiche 9b : le grand monde (comptés dès le début de la partie, comme les objets)
    calecheVentes: 0, // pièces gagnées en vendant à la calèche (caleche.js, vendreCaleche)
    achatsHameaux: 0, // produits des hameaux achetés à la calèche, son coffre (acheterCaleche)
    pecheMer: 0, // poissons pêchés dans la mer (outils.js, castLine)
  };
}

/* -- chapitres et déblocages -- */

// Le chantier « l'île à bâtir » (fiche I7a, paliers.js) : une partie qui suit les paliers de l'île les a à la
// place des chapitres (listeDesChapitres : DATA.VILLAGE.PALIERS), autant qu'eux ; sans partie, les chapitres.
export function chapterCount(state = null) {
  return listeDesChapitres(state).length;
}

// Le numéro du palier en cours : state.campagne.chapitre, que poserChapitre tient égal à state.palier (ce qui
// lit state.campagne.chapitre, le compte rendu de la nuit, la mesure d'audience, voit le palier).
function numeroEnCours(state) {
  return state.campagne.chapitre;
}
export function poserChapitre(state, n) {
  state.campagne.chapitre = n;
  state.palier = n;
}

// Chapitre atteint : 1 à 7 pendant la campagne, 8 en mode libre (tout est débloqué).
export function chapterReached(state) {
  const c = state.campagne;
  if (!c) return chapterCount() + 1;
  return c.fini ? chapterCount(state) + 1 : numeroEnCours(state);
}

// Version 1.7 : un élément (bâtiment, atelier) ou une culture est débloqué par
// un niveau d'expérience (NIVEAUX.liste), plus par un chapitre.
export function isUnlocked(state, id) {
  return levelReached(state) >= unlockLevel(id);
}

// Numéro du premier chapitre qui porte un objectif de ce type (de la liste que suit `state` : ses paliers).
export function objectiveChapter(type, state = null) {
  return listeDesChapitres(state).findIndex((ch) => ch.objectifs.some((o) => o.type === type)) + 1;
}

export function objectiveDef(type, state = null) {
  for (const ch of listeDesChapitres(state)) {
    const o = ch.objectifs.find((x) => x.type === type);
    if (o) return o;
  }
  return null;
}

// Une culture est-elle débloquée ? Il faut son niveau et, si elle demande un
// bâtiment (`requiert` : le blé attend le Silo), que ce bâtiment soit construit.
export function cropUnlocked(state, culture) {
  const requis = DATA.CULTURES[culture].requiert;
  return isUnlocked(state, culture) && (!requis || isBuilt(state, requis));
}

// Cultures qu'on peut planter dans ce lieu avec les chapitres atteints. Comme
// pour les bâtiments, c'est un masquage : plant() lui-même reste libre.
// (les plants sauvages de l'île compris, fiche I7e)
export function plantableCropsFor(state, lieu) {
  return plantableCrops(lieu).filter((c) => cropUnlocked(state, c));
}

// Version 1.12 : une culture récoltée (objectif « cultures différentes »).
export function noteCropHarvested(state, culture) {
  const c = state.campagne;
  if (!c) return;
  c.compteurs.recoltes = (c.compteurs.recoltes || 0) + 1;
  if (!Array.isArray(c.compteurs.cultures)) c.compteurs.cultures = [];
  if (!c.compteurs.cultures.includes(culture)) c.compteurs.cultures.push(culture);
  chroniqueRecolte(state, culture);   // (l'île à bâtir, fiche I7g : la première récolte, dans la chronique)
}

// FLU-42 : record de parcelles arrosées en même temps (un arrosage vaut pour la journée).
export function noteWatered(state, count) {
  const c = state.campagne;
  if (c && count > (c.compteurs.arroseesMax || 0)) c.compteurs.arroseesMax = count;
}

export function bumpCounter(state, key, amount) {
  const c = state.campagne;
  if (c && amount > 0) c.compteurs[key] = (c.compteurs[key] || 0) + amount;
}

// Record d'énergie stockée : somme de la charge des batteries.
export function noteEnergyRecord(state) {
  const c = state.campagne;
  if (!c) return;
  const total = storedEnergy(state);
  if (!(total <= c.compteurs.mwhMax)) c.compteurs.mwhMax = total;
}

// Une recette vient de se terminer : pain cuit, ou plat différent préparé. Les
// transformations (Moulin, Presse) ne comptent ni comme pain ni comme plat.
export function noteRecipeDone(state, recette, qty) {
  const c = state.campagne;
  const r = DATA.RECETTES[recette];
  if (!c || !r || r.transformation) return;
  const pain = objectiveDef('pains', state);
  if (pain && recette === pain.recette) {
    c.compteurs.pains += qty;
    return;
  }
  const exclus = (objectiveDef('plats', state) || {}).exclut || [];
  if (!exclus.includes(recette) && !c.compteurs.plats.includes(recette)) c.compteurs.plats.push(recette);
}

// Version 1.22 : les objets suivis par un objectif « objet » (minerai de fer, lingot de
// fer…), de tous les chapitres.
function trackedItems(state) {
  return [...new Set(listeDesChapitres(state).flatMap((ch) => ch.objectifs.filter((o) => o.type === 'objet').map((o) => o.item)))];
}

// Le record de chacun de ces objets dans l'inventaire : un minerai fondu ou un lingot
// dépensé reste compté. Appelée par updateChapters (à
// chaque pas d'horloge), dès le début de la partie : ce qu'on a eu avant le chapitre compte.
function noteItemRecords(state) {
  const c = state.campagne;
  if (!c) return;
  for (const item of trackedItems(state)) {
    const n = countItem(state, item);
    if (!c.compteurs.objets || typeof c.compteurs.objets !== 'object') c.compteurs.objets = {};
    if (n > (c.compteurs.objets[item] || 0)) c.compteurs.objets[item] = n;
  }
}

// Valeur actuelle d'un objectif.
export function objectiveValue(state, obj) {
  const k = state.campagne.compteurs;
  // le chantier « l'île à bâtir » (fiche I7a) : le port, les villageois, leurs tâches, les commerces, l'amitié
  const ile = compterObjectifIle(state, obj);
  if (ile !== null) return ile;
  switch (obj.type) {
    case 'pontes': return k.serieOeufs;
    case 'pains': return k.pains;
    case 'plats': return k.plats.length;
    case 'laines': return k.laines;
    case 'styles': { const m = styleMaison(state); return m.complet ? obj.cible : Math.min(obj.cible, m.varies.length); }
    case 'maison': return houseRepaired(state) ? 1 : 0;
    case 'houe': return state.potager && state.potager.houe ? 1 : 0;
    case 'recoltes': return k.recoltes || 0;
    case 'niveau': return levelReached(state);
    case 'cultures': return Array.isArray(k.cultures) ? k.cultures.length : 0;
    case 'silo': return state.silo && state.silo.construit ? 1 : 0;
    case 'semisBle': return k.semisBle || 0;
    case 'siloBle': return state.silo ? Math.floor(state.silo.ble || 0) : 0;
    // FLU-42 : chapitre 1, entre la houe et la première récolte
    case 'labours': return k.labours || 0;
    case 'semis': return k.semis || 0;
    case 'arrosees': return k.arroseesMax || 0;
    // version 1.22 : le plus d'exemplaires d'un objet (`item`) eus en même temps
    case 'objet': return Math.max(countItem(state, obj.item), (k.objets && k.objets[obj.item]) || 0);
    default: return 0;
  }
}

// Progression d'un palier de l'île : { chapitre, titre, icone, intro (vide), objectifs: [{ ...objectif, valeur, ok,
// ratio }], fait, palier (vrai) }.
export function chapterProgress(state, chapitre = numeroEnCours(state)) {
  const def = listeDesChapitres(state)[chapitre - 1];
  const objectifs = def.objectifs.map((o) => {
    const valeur = objectiveValue(state, o);
    return { ...o, valeur, ok: valeur + EPS >= o.cible, ratio: Math.max(0, Math.min(1, valeur / o.cible)) };
  });
  return { chapitre, titre: def.titre, icone: def.icone, intro: '', objectifs, fait: objectifs.every((o) => o.ok), palier: true };
}

// Le lot 6 : la récompense du chapitre `n` (data/campaign.json recompense), donnée une fois : ses plans
// (offrirPlan : un plan déjà connu cède la place au suivant de sa collection ; la collection complète, au
// meuble lui-même) et ses objets de décor. `annonce` : les plans sont annoncés par l'écran de fin (true) ou au
// matin (false : une ancienne partie, rattrapée). → { plans: [id], objets: { id: n } }
export function recompenseChapitre(state, n, annonce = true) {
  const c = state.campagne, r = (listeDesChapitres(state)[n - 1] || {}).recompense || {};
  const out = { plans: [], objets: {} };
  if (!c) return out;
  if (!Array.isArray(c.recompenses)) c.recompenses = [];
  if (c.recompenses.includes(n)) return out;
  c.recompenses.push(n);
  const donner = (id, k) => { addItem(state, id, k); out.objets[id] = (out.objets[id] || 0) + k; };
  for (const id of r.plans || []) {
    const p = offrirPlan(state, id, annonce);
    if (p) out.plans.push(p);
    else donner(id, 1);
  }
  for (const [id, k] of Object.entries(r.objets || {})) donner(id, k);
  return out;
}

// Terminer le chapitre en cours : on l'annonce, puis le suivant s'ouvre (ou la
// campagne s'achève : le jeu libre).
export function completeChapter(state) {
  const c = state.campagne;
  if (!c || c.fini) return fail('La campagne est terminée.');
  // (fiche I7a : un palier de l'île compte comme le chapitre de son rang : même XP)
  const n = numeroEnCours(state);
  c.annonces.push({ chapitre: n, nuit: state.day, recompense: recompenseChapitre(state, n) });
  // Version 1.7 : de l'expérience (le succès « chapitre n terminé » ; F2 : les points de l'ancien arbre y sont comptés).
  gainXp(state, DATA.NIVEAUX.CHAPITRES_XP[n - 1] || 0);
  // (fiche I7g : un palier de l'île franchi, dans la chronique)
  const P = listeDesChapitres(state)[n - 1] || {};
  noterChronique(state, 'palier', { n, titre: P.titre || '', icone: P.icone || undefined });
  if (n >= chapterCount(state)) c.fini = true;
  else poserChapitre(state, n + 1);
  return { ok: true, chapitre: numeroEnCours(state), fini: c.fini };
}

// F2 : les jalons de maîtrise (NIVEAUX.MAITRISE.LISTE) atteints : MAITRISE.XP chacun, une seule fois
// (campagne.maitrises : les jalons donnés). Renvoie le nombre de jalons atteints à cet appel.
export function valeurMaitrise(state, m) {
  const k = state.campagne ? state.campagne.compteurs : {};
  if (m.compteur === 'plats') return Array.isArray(k.plats) ? k.plats.length : 0;
  if (m.compteur === 'nuits') return Math.max(0, state.day - 1);
  return k[m.compteur] || 0;
}
export function verifierMaitrises(state) {
  const c = state.campagne;
  if (!c) return 0;
  const M = DATA.NIVEAUX.MAITRISE;
  if (!Array.isArray(c.maitrises)) c.maitrises = [];
  let n = 0;
  for (const m of M.LISTE) {
    if (c.maitrises.includes(m.id) || valeurMaitrise(state, m) < m.cible) continue;
    c.maitrises.push(m.id);
    gainXp(state, M.XP);
    n++;
  }
  return n;
}

// Un bâtiment est-il construit ? (les stations de state.stations, ou un bâtiment de la partie ; le potager,
// le panneau et la batterie sont toujours là).
export function isBuilt(state, id) {
  if (state.stations && state.stations[id]) return !!state.stations[id].construit;
  if (['potager', 'panneau', 'batterie'].includes(id)) return true;
  const b = state[id];
  return !!(b && b.construit);
}

// Passe au chapitre suivant tant que l'objectif du chapitre en cours est rempli.
// Renvoie le nombre de chapitres terminés. Appelée à chaque tick et à chaque réveil.
export function updateChapters(state) {
  const c = state.campagne;
  if (!c) return 0;
  noteItemRecords(state);
  let done = 0;
  while (!c.fini && done < chapterCount(state) && chapterProgress(state).fait) {
    completeChapter(state);
    done++;
  }
  verifierMaitrises(state); // F2 : jalons de maîtrise, en XP
  return done;
}

// Piste 5 du chantier « allègement » (docs/chantier-allegement.md) : tick() n'évalue plus les objectifs du
// chapitre (chapterProgress : ≈ 85 % de son coût) à chaque pas de 200 ms, mais tous les PAS_OBJECTIFS pas
// (1 s) ; et au pas suivant toute commande du joueur (objectifsARevoir, appelée par executerCommande et par
// le rendu de la page après chaque geste), pour qu'un geste soit reconnu comme avant. Les records d'objets
// (noteItemRecords) restent notés à chaque pas : un maximum ne se perd pas entre deux évaluations. Le
// compteur n'est pas sauvegardé (une partie rechargée évalue dès son premier pas). La nuit, l'absence et le
// départ appellent toujours updateChapters directement.
export const PAS_OBJECTIFS = 5;
const pasObjectifs = new WeakMap();   // partie → pas depuis la dernière évaluation
const objectifsVus = new WeakSet();   // parties dont un geste attend d'être évalué
export function objectifsARevoir(state) {
  if (state && typeof state === 'object') objectifsVus.add(state);
}
export function chapitresAuPas(state) {
  const n = pasObjectifs.get(state) || 0;
  if (n % PAS_OBJECTIFS === 0 || objectifsVus.has(state)) {
    pasObjectifs.set(state, 1);
    objectifsVus.delete(state);
    return updateChapters(state);
  }
  pasObjectifs.set(state, n + 1);
  if (state.campagne) noteItemRecords(state);
  return 0;
}

// Le joueur a vu l'écran de fin du chapitre : on l'enlève de la file.
export function acknowledgeChapter(state) {
  const c = state.campagne;
  if (!c || !c.annonces.length) return fail('Rien à annoncer.');
  c.annonces.shift();
  return { ok: true, restantes: c.annonces.length };
}

/* -- compteurs de nuit -- */

// Fin de la nuit (avant le passage au jour suivant) : la série de pontes (remise à zéro dès qu'une nuit
// l'interrompt).
export function recordNight(state) {
  const c = state.campagne;
  if (!c) return;
  const k = c.compteurs;
  // (B-1 : PENALITES.SERIE_REMISE coupée, une nuit sans œuf ne remet pas la série à zéro : les nuits se cumulent)
  if (chapterReached(state) >= objectiveChapter('pontes', state)) k.serieOeufs = (state.nuit.oeufs || 0) > 0 ? k.serieOeufs + 1 : penalite('SERIE_REMISE') ? 0 : k.serieOeufs;
}

/* -- ce que possède une partie (migration) -- */

// L'ancien Champ d'une sauvegarde d'avant la version 15 (MIGRATIONS[14]), ou
// null : une partie à jour n'a plus ce bâtiment. Ne sert qu'aux migrations.
export function legacyChamp(state) {
  return state.champ && typeof state.champ === 'object' ? state.champ : null;
}

// Parcelles de la Zone de culture d'une sauvegarde, ancienne (Potager + Champ) ou à jour.
export function ownedPlots(state) {
  const list = (b) => (b && Array.isArray(b.parcelles) ? b.parcelles : []);
  return [...list(state.potager), ...list(legacyChamp(state))];
}

// Une partie possède-t-elle déjà cet élément débloqué par un chapitre ?
export function ownsElement(state, id) {
  const built = (b) => !!(b && b.construit);
  switch (id) {
    // 'champ' : l'ancien Champ construit (sauvegarde d'avant la version 15), ou
    // une culture de plein champ en terre. (La liste n'est pas DATA.CULTURES[].pleinChamp : le
    // tournesol, de plein champ lui aussi, datait du chapitre 4 et a sa propre ligne.)
    case 'champ': return built(legacyChamp(state)) || ownedPlots(state).some((p) => p && ['ble', 'riz', 'houblon'].includes(p.culture));
    case 'silo': return built(state.silo);
    case 'poulailler': return built(state.poulailler) || (state.poulailler && state.poulailler.poules > 0);
    case 'four': case 'cuisine': case 'moulin': case 'presse':
      return built(state.stations && state.stations[id]);
    case 'tournesol':
      return ownedPlots(state).some((p) => p && p.culture === 'tournesol');
    case 'paturage': return built(state.paturage);
    case 'moutons': return !!(state.paturage && Array.isArray(state.paturage.moutons) && state.paturage.moutons.length > 0);
    case 'serre': return built(state.serre);
    case 'verger': return built(state.verger) || !!(state.verger && Array.isArray(state.verger.arbres) && state.verger.arbres.length > 0);
    case 'frigo': return built(state.frigo);
    default: return false;
  }
}
