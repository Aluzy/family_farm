import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { asperseursPoses, sousAsperseur } from './ile/asperseur.js';
import { arrosageArcEnCiel } from './ile/station-arrosage.js';
import { allPlots, harvestPlot, isMature, noteWateredPlots, plantPlot, waterPlot } from './crops.js';
import { plantableCropsFor } from './campaign.js';
import { absoluteHours, hourOfDay, nightActive } from './clock.js';

/* ---------- L'arrosage des asperseurs et les gestes groupés ----------
   F2 : plus d'automatisation sur l'île (ni récolte ni semis automatiques, ni mangeoire, tonte, entretien,
   délestage, ni robot) : les villageois font ce travail (js/engine/taches.js). */

// Les asperseurs (docs/jeu.md § 16, F9 ; js/engine/ile/asperseur.js) : tous les jours à TEMPS.ARROSAGE_HEURE (7 h),
// chaque asperseur posé arrose les plantes qui ont soif sur les 8 tuiles qui l'entourent (dehors comme dans la Serre),
// sans charge ni électricité. Ensuite, jusqu'au soir, ils repassent pour toute plante qui a soif à son tour (semée
// après 7 h ; ou dont le cycle, commencé plus tard la veille, vient de finir), au plus tôt
// quand ils ont fini de tourner. Appelée à chaque pas d'horloge (tick, sleep, simulateOffline). Sur la carte, les
// asperseurs tournent ARROSAGE_S secondes (state.irrigation = { jour, h, cases : celles de ce passage, faites :
// celles du jour, serre : les bacs de la Serre arrosés ce jour, arrosees, sansEau, arc : les asperseurs de ce passage
// qui ont pris une dose d'engrais à la station d'arrosage, js/engine/ile/station-arrosage.js).
// Renvoie { arrosees, sansEau, engraissees } (ce passage), ou null s'il n'y a pas de passage.
function thirstyPlots(state) {
  if (!asperseursPoses(state).length) return [];
  return allPlots(state).filter((p) => p.culture && !p.arrose && !isMature(p) && (p.lieu !== 'serre' || (state.serre && state.serre.construit)) && sousAsperseur(state, p));
}

export function irrigate(state) {
  if (nightActive(state) || hourOfDay(state) < DATA.TEMPS.ARROSAGE_HEURE || hourOfDay(state) >= DATA.TEMPS.HEURE_NUIT) return null;
  const I = state.irrigation;
  const dejaCeJour = !!I && I.jour === state.day;
  const now = absoluteHours(state);
  if (dejaCeJour && (now - I.h) * DATA.TEMPS.SECONDES_PAR_HEURE < DATA.TEMPS.ARROSAGE_S) return null;
  const soif = thirstyPlots(state);
  if (dejaCeJour && !soif.length) return null;
  const faites = [];
  let sansEau = 0;
  for (const p of soif) {
    if (waterPlot(state, p, true, false).ok) faites.push(p);
    else sansEau += 1;
  }
  if (faites.length) noteWateredPlots(state); // le record, une fois pour tout le passage
  // un repassage sans eau ne fait pas tourner les asperseurs (ni ne recommence aussitôt)
  if (dejaCeJour && !faites.length) { I.sansEau = sansEau; I.h = now; I.cases = []; return { arrosees: 0, sansEau }; }
  // (la station d'arrosage : une dose d'engrais par asperseur, son arrosage arc-en-ciel fait gagner un cycle)
  const { arc, engraissees } = arrosageArcEnCiel(state, faites);
  const cases = faites.filter((p) => p.lieu === 'potager' && Number.isInteger(p.case)).map((p) => p.case);
  // (les bacs de la Serre arrosés par son irrigation : pas d'asperseur du potager pour eux, mais la carte doit savoir
  // que ce n'est pas un geste du personnage, js/ui/stage.js autoDone)
  const serre = faites.filter((p) => p.lieu === 'serre' && Number.isInteger(p.case)).map((p) => p.case);
  state.irrigation = {
    jour: state.day, h: now, cases,
    faites: (dejaCeJour ? I.faites || I.cases || [] : []).concat(cases),
    serre: (dejaCeJour ? I.serre || [] : []).concat(serre),
    arrosees: (dejaCeJour ? I.arrosees || 0 : 0) + faites.length, sansEau, arc,
  };
  return { arrosees: faites.length, sansEau, engraissees };
}

// « Arroser tout » d'un lieu (au clic : chaque
// parcelle compte comme un arrosage manuel). Renvoie { ok, arrosees, sansEau }.
const inPlace = (lieu) => (p) => p.lieu === lieu;

// Fluidité (FLU-10) : disponible dès le niveau 1, mêmes gestes et XP qu'à la main (F20 : un geste par case).
// Un geste en glissant (arroser, semer) sur au moins GROUPE_MIN cases compte comme une action groupée.
export const GROUPE_MIN = 3;

export function waterAll(state, lieu) {
  let arrosees = 0;
  let sansEau = 0;
  let raison = '';
  for (const p of allPlots(state).filter(inPlace(lieu)).filter((x) => x.culture && !x.arrose && !isMature(x))) {
    const r = waterPlot(state, p, false, false);
    if (r.ok) arrosees += 1;
    else { sansEau += 1; raison = raison || r.error; }
  }
  if (arrosees) noteWateredPlots(state); // le record, une fois pour tout le lot
  if (arrosees === 0 && sansEau === 0) return fail('Rien à arroser.');
  if (arrosees === 0) return fail(raison);
  return { ok: true, arrosees, sansEau, raison };
}

// FLU-09 : « Planter partout » : la même culture sur toutes les parcelles vides d'un lieu
// dans la limite des graines, de l'énergie et du niveau. Même énergie et XP
// que N plantations à la main. Renvoie { ok, plantees, vides, raison } (raison de l'arrêt).
export function plantAll(state, lieu, culture) {
  if (!DATA.CULTURES[culture]) return fail('Culture inconnue.');
  if (!plantableCropsFor(state, lieu).includes(culture)) return fail(`${DATA.CULTURES[culture].nom} ne se plante pas encore ici.`);
  const vides = allPlots(state).filter(inPlace(lieu)).filter((x) => !x.culture);
  if (!vides.length) return fail('Aucune parcelle vide.');
  let plantees = 0;
  let raison = '';
  for (const p of vides) {
    const r = plantPlot(state, p, culture);
    if (!r.ok) { raison = r.error; break; }
    plantees += 1;
  }
  if (!plantees) return fail(raison);
  return { ok: true, plantees, vides: vides.length, raison };
}

// « Récolter tout » d'un lieu (au clic, avec la
// productivité). Renvoie { ok, recoltees, items }.
export function harvestAll(state, lieu, direct = false) {
  const items = {};
  let recoltees = 0;
  let raison = '';
  let aRamasser = false; // version 1.18 : au moins une récolte attend le personnage
  for (const p of allPlots(state).filter(inPlace(lieu)).filter((x) => x.culture && isMature(x))) {
    const r = harvestPlot(state, p, false, direct);
    if (!r.ok) { raison = raison || r.error; continue; }
    recoltees += 1;
    if (r.aRamasser) aRamasser = true;
    for (const [item, qty] of Object.entries(r.items)) items[item] = (items[item] || 0) + qty;
  }
  if (recoltees === 0) return fail(raison || 'Rien à récolter.');
  return { ok: true, recoltees, items, aRamasser };
}
