import { DATA } from './catalog.js';
import {
  batteryCapacity, panelOutput, perSecond, perTick,
  storageCapacity, storedEnergy, sunlitMs,
} from './devices.js';
import { runFridge } from './fridge.js';
import { runCooking } from './kitchen.js';
import { chapitresAuPas } from './campaign.js';
import { awakeHours, nightActive } from './clock.js';
import { growDue } from './crops.js';
import { irrigate } from './automation.js';
import { distribuerGrain } from './distributeur.js';
import { pluieSurLaFerme } from './meteo.js';
import { runChaines } from './chaines.js';
import { advanceNight, finDuSommeilJour, heureDeDormir, nightSpeed, vitesseSommeil } from './night.js';
import { repasStep } from './repas.js';
import { avancerTaches } from './taches.js';
import { avancerAchats } from './bourse.js';
import { avancerCommerces } from './artisans.js';
import { avancerTouristes } from './touristes.js';
import { enLot } from './blocs.js';

/* ---------- énergie : stockage et prélèvement ---------- */

// Range `energy` mWh dans les batteries allumées, l'une après
// l'autre dans l'ordre de la liste. Renvoie ce qui n'a rentré nulle part.
export function storeEnergy(state, energy) {
  let rest = energy;
  for (const b of state.batteries) {
    if (rest <= 0) break;
    if (!b.allume) continue;
    const room = Math.max(0, batteryCapacity(b) - b.chargeMwh);
    const added = Math.min(room, rest);
    if (added > 0) {
      b.chargeMwh += added;
      b.entree += added;
      rest -= added;
    }
  }
  return Math.max(0, rest);
}

// Prélève jusqu'à `energy` mWh dans les batteries, en sens inverse de la liste :
// la dernière remplie se vide la première. Renvoie l'énergie réellement fournie.
// Tous les consommateurs (réfrigérateur, moulin, chaînes) passent ici.
export function drawEnergy(state, energy) {
  let rest = energy;
  // version 1.12 : d'abord la production du moment qui n'a pas trouvé de place en batterie
  // (pas de batterie achetée, ou batterie pleine) : le panneau alimente directement
  const direct = state.flux && state.flux.direct > 0 ? Math.min(state.flux.direct, rest) : 0;
  if (direct > 0) {
    state.flux.direct -= direct;
    rest -= direct;
  }
  for (let i = state.batteries.length - 1; i >= 0; i--) {
    if (rest <= 0) break;
    const b = state.batteries[i];
    if (!b.allume) continue;
    const taken = Math.min(b.chargeMwh, rest);
    if (taken > 0) {
      b.chargeMwh -= taken;
      b.sortie += taken;
      rest -= taken;
    }
  }
  return energy - Math.max(0, rest);
}

// Un prélèvement de la nuit (frigo) : il n'est pas une puissance, les compteurs
// d'affichage (mWh/s) des batteries n'y touchent pas. Renvoie l'énergie fournie.
export function drawNightEnergy(state, energy) {
  const saved = state.batteries.map((b) => b.sortie);
  const got = drawEnergy(state, energy);
  state.batteries.forEach((b, i) => { b.sortie = saved[i]; });
  return got;
}

// Consommateurs d'énergie, exécutés dans l'ordre à chaque tick. Les lots
// suivants y ajouteront le moulin, la presse et le réfrigérateur.
// `run(state, dtMs)` prélève son énergie avec drawEnergy() ; il rend vrai s'il a livré ou
// pris un objet.
export const CONSUMERS = [
  // Lot 8 : le frigo est une charge permanente, servie avant les autres pour que
  // la nourriture passe avant les transformations.
  { id: 'frigo', run: runFridge },
  // les chaînes de production de la ferme générée (js/engine/chaines.js)
  { id: 'chaines', run: (state, dtMs) => runChaines(state, dtMs) },
];

/* ---------- la boucle de simulation ---------- */

// Avance la simulation de dt secondes (converties en ms entières) : flux
// (production, stockage, consommation, préparations), puis le temps d'éveil.
// Lot 11 : la progression hors-ligne réutilise exactement les mêmes flux (voir simulateOffline).
// `horlogeArretee` (le départ, l'histoire ou une bulle d'aide à l'écran) : tout
// continue de tourner, mais l'heure n'avance pas.
export function tick(state, dt, horlogeArretee = false) {
  const dtMs = Math.round((Number(dt) || 0) * 1000);
  if (!(dtMs > 0)) return state;
  // (I9g : en lot, comme le pas du monde (blocs.js enLot) : ce qui parcourt tous les blocs posés n'est relevé qu'une
  // fois par seconde de jeu ; aucun bloc ne se pose pendant un tick — les gestes viennent entre deux)
  return enLot(state, () => tickEnLot(state, dtMs, horlogeArretee));
}
function tickEnLot(state, dtMs, horlogeArretee) {
  // Version 1.19 : la nuit, seule l'heure avance (la nuit se calcule d'un coup à minuit).
  if (nightActive(state)) {
    if (!horlogeArretee) advanceNight(state, dtMs * nightSpeed(state)); // il dort : en accéléré
    return state;
  }
  // couché le soir ou le matin (night.js goToSleep) : le temps défile en accéléré jusqu'à la nuit ou au lever
  // (couché hors des heures de sommeil, une partie reprise par exemple : il est levé, sinon il dormirait jusqu'à 22 h)
  if (state.sommeilJour && !heureDeDormir(state)) state.sommeilJour = false;
  const fin = finDuSommeilJour(state);
  if (fin < Infinity && !horlogeArretee) {
    const avant = state.awakeMs;
    farmStep(state, dtMs * vitesseSommeil(), { horloge: true, eveilMax: Math.max(avant, fin) });
    if (state.awakeMs >= fin && awakeHours(state) < DATA.TEMPS.HEURE_NUIT && awakeHours(state) < (DATA.TEMPS.HEURE_COUCHER ?? 24)) state.sommeilJour = false;
  } else farmStep(state, dtMs, { horloge: !horlogeArretee });
  chapitresAuPas(state); // objectifs du chapitre (piste 5 : chaque seconde, et après un geste)
  return state;
}

// Un pas de jour de la ferme, le même pour tick, simulateOffline et advanceHours : flux, puis, si l'heure avance (`horloge`), le temps d'éveil
// (plafonné à `eveilMax`) et ce qui suit l'horloge : pousse, asperseurs.
// Enfin le record d'énergie stockée (Lot 9). Ni nuit, ni repas : chaque appelant s'en charge.
// `repos` (l'absence, offline.js : un objet gardé d'un pas à l'autre) : l'heure arrêtée à `eveilMax`, ce qui la suit
// n'est rejoué que s'il peut encore changer quelque chose (son dernier passage a eu un effet, ou les flux viennent de
// livrer ou de prendre un objet) ; la même partie, sans refaire des milliers de fois le même calcul.
export function farmStep(state, dtMs, opts) {
  // (I9g : ce qui parcourt les blocs, en lot : aucun bloc ne change pendant un pas, blocs.js enLot)
  enLot(state, () => pasDeFerme(state, dtMs, opts));
}
function pasDeFerme(state, dtMs, { horloge = true, eveilMax = Infinity, repos = null } = {}) {
  const mouvement = flowStep(state, dtMs);

  // e. temps d'éveil (l'heure s'en déduit) ; les plantes suivent l'horloge
  if (!horloge) return;
  const avant = state.awakeMs;
  state.awakeMs = Math.min(eveilMax, avant + dtMs);
  const arretee = state.awakeMs === avant;
  if (repos && repos.calme && arretee && !mouvement) return;
  const effet = suivreLHorloge(state);
  if (repos) repos.calme = arretee && !effet;
}

// Ce qui suit l'horloge, à l'heure de la partie. → vrai si quelque chose a changé (chaque étape rend ce qu'elle a fait :
// une étape de plus ici doit le rendre aussi, `repos` compte dessus).
function suivreLHorloge(state) {
  const faits = [
    growDue(state),
    irrigate(state),
    distribuerGrain(state), // le distributeur de grain nourrit les poules (distributeur.js)
    pluieSurLaFerme(state), // G-1 : l'averse arrose les cultures de la ferme (meteo.js)
    repasStep(state), // la famille mange à la boîte quand elle a faim (repas.js)
    avancerTaches(state), // I3c : les villageois font les actions que l'heure leur doit (taches.js)
    avancerAchats(state), // I4 : qui est à l'étal y achète (bourse.js)
    avancerCommerces(state), // I5a : qui est au comptoir d'un commerce y achète (artisans.js)
    avancerTouristes(state), // les touristes du voilier achètent aux commerces (touristes.js)
  ];
  return faits.some(Boolean);
}

// Phases a à c de tick : production, stockage, consommateurs, Four et Cuisine.
// Les quantités du pas (mWh) deviennent des puissances (mWh/s) pour l'affichage. → vrai si une machine ou une
// station a livré ou pris un objet.
function flowStep(state, dtMs) {
  for (const b of state.batteries) {
    b.entree = 0;
    b.sortie = 0;
  }

  // a. production : le panneau allumé, seulement au soleil
  // (version 1.6 : de 7 h à 19 h ; un pas qui chevauche 7 h ou 19 h produit au prorata)
  let produced = 0;
  const sun = sunlitMs(state.awakeMs, dtMs);
  for (const p of state.panneaux) {
    p.prod = 0;
    if (p.allume && sun > 0) {
      const e = perTick(panelOutput(p), sun);
      produced += e;
      p.prod = perSecond(e, dtMs);
    }
  }

  // b. stockage : batteries remplies l'une après l'autre ; version 1.12 : le reste
  // alimente directement les consommateurs de ce pas, puis il est perdu
  state.flux.direct = storeEnergy(state, produced);
  state.jour.produite += produced;

  // c. consommation : chaque consommateur tire sur ce reste, puis sur les batteries
  let mouvement = false;
  for (const c of CONSUMERS) if (c.run(state, dtMs)) mouvement = true;
  const lost = Math.max(0, state.flux.direct);
  state.flux.direct = 0;
  state.jour.perdue += lost;
  state.flux.perdue = perSecond(lost, dtMs);

  // c bis. Lot 5 : le Four et la Cuisine n'ont pas besoin d'électricité
  if (runCooking(state, dtMs)) mouvement = true;

  // les quantités du tick deviennent des puissances (mWh/s)
  for (const b of state.batteries) {
    b.entree = perSecond(b.entree, dtMs);
    b.sortie = perSecond(b.sortie, dtMs);
  }
  return mouvement;
}

/* ---------- synthèses pour l'interface (fonctions pures) ---------- */

export function energyStats(state) {
  const producing = state.panneaux.filter((p) => p.allume);
  const s = {
    production: state.panneaux.reduce((t, p) => t + p.prod, 0),
    panneauxEnMarche: producing.length,
    panneauxTotal: state.panneaux.length,
    charge: storedEnergy(state),
    capacite: storageCapacity(state),
    entree: state.batteries.reduce((t, b) => t + b.entree, 0),
    sortie: state.batteries.reduce((t, b) => t + b.sortie, 0),
  };
  s.net = s.entree - s.sortie;
  return s;
}

// État affichable d'un appareil : { code, label }.
export function deviceStatus(state, d) {
  let code;
  let label;
  if (!d.allume) {
    code = 'arret';
    label = 'À l\'arrêt';
  } else if (d.type === 'panneau') {
    code = 'marche';
    label = 'En marche';
  } else if (d.type === 'batterie') {
    const net = d.entree - d.sortie;
    if (net < 0) { code = 'decharge'; label = 'En décharge'; }
    else if (net > 0) { code = 'charge'; label = 'En charge'; }
    else if (d.chargeMwh * 100 >= batteryCapacity(d) * DATA.RESEAU.batterie.pleine) { code = 'pleine'; label = 'Pleine'; }
    else if (d.chargeMwh <= 0) { code = 'vide'; label = 'Vide'; }
    else { code = 'attente'; label = 'En attente'; }
  } else if (d.type === 'frigo') {
    if (state.frigo.alimente) { code = 'marche'; label = 'Alimenté'; }
    else { code = 'attente'; label = 'Hors tension'; }
  } else if (DATA.STATIONS[d.type]) { // le Moulin, la Presse
    const job = state.stations[d.type].tache;
    if (!job) { code = 'repos'; label = 'Au repos'; }
    else if (d.conso > 0) { code = 'marche'; label = 'En marche'; }
    else { code = 'attente'; label = 'En pause : énergie manquante'; }
  } else { code = 'marche'; label = 'En marche'; }
  return { code, label };
}
