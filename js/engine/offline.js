import { DATA } from './catalog.js';
import { EPS } from './base.js';
import { storageCapacity, storedEnergy } from './devices.js';
import { awakeRequired, nightActive, nightLengthMs } from './clock.js';
import { advanceNight, heureDeDormir } from './night.js';
import { farmStep } from './energy.js';
import { inventoryCounts } from './inventory.js';
import { millPending, millTimeLeft, taskTimeLeft } from './kitchen.js';
import { updateChapters } from './campaign.js';
import { nuitCouchee } from './blocs.js';
import { journeeCompagnon } from './compagnon.js';

/* ---------- Lot 11 : progression hors-ligne ---------- */

// Ce qu'il faut relever avant la simulation pour en faire le bilan ensuite.
export function offlineSnapshot(state) {
  const taches = {};
  for (const id of Object.keys(DATA.STATIONS)) {
    const st = state.stations[id];
    taches[id] = st && st.tache ? st.tache.recette : null;
  }
  return {
    // Stocks au départ : ce qui s'y ajoute pendant l'absence vient des ateliers
    // (aucune nuit ne passe : ni récolte, ni repas, ni ponte).
    stocks: inventoryCounts(state),
    produite: state.jour.produite,
    perdue: state.jour.perdue,
    energie: storedEnergy(state),
    taches,
  };
}

// Bilan d'une période hors-ligne : durée demandée et simulée, énergie,
// préparations terminées ou encore en cours, le réfrigérateur.
export function offlineReport(state, before, demande, simule) {
  // Terminé pendant l'absence : tout ce que les ateliers ont ajouté aux stocks
  // (plats, farine du Moulin, huile), file d'attente et lots compris.
  const terminees = {};
  const avant = before.stocks || {};
  for (const [item, n] of Object.entries(inventoryCounts(state))) {
    if (n > (avant[item] || 0)) terminees[item] = n - (avant[item] || 0);
  }
  const enCours = [];
  for (const id of Object.keys(DATA.STATIONS)) {
    const st = state.stations[id];
    if (!st || !st.tache) continue;
    // Au Moulin : le temps de tout le blé confié, et le nombre de blés restants.
    const lot = id === 'moulin' ? millPending(state) : 1;
    enCours.push({ station: id, recette: st.tache.recette, reste: id === 'moulin' ? millTimeLeft(state) : taskTimeLeft(state, id), quantite: lot });
  }
  const f = state.frigo;
  const frigoConstruit = !!(f && f.construit);
  return {
    demande,
    simule,
    plafonne: demande > simule + EPS,
    nuit: state.day,
    energieProduite: state.jour.produite - before.produite,
    energiePerdue: state.jour.perdue - before.perdue,
    energieDebut: before.energie,
    energieFin: storedEnergy(state),
    capacite: storageCapacity(state),
    terminees,
    enCours,
    frigo: {
      construit: frigoConstruit,
      alimente: frigoConstruit ? !!f.alimente : false,
    },
  };
}

// Simule `seconds` secondes d'absence (plafonnées à HORS_LIGNE.MAX_S) par pas de
// HORS_LIGNE.PAS_S : mêmes flux que tick (panneaux, batteries, moulin,
// presse, réfrigérateur, Four et Cuisine), et jamais de nuit : ni
// pousse, ni repas, ni ponte. Le temps simulé s'ajoute au temps
// d'éveil, mais seulement jusqu'à l'éveil minimal (version 1.1.1) : au retour
// le joueur peut dormir tout de suite, et l'horloge n'a pas dépassé midi (ou
// l'heure où il est parti) ; la nuit de 22 h ne se
// déclenchent pendant une absence. Renvoie le bilan (voir offlineReport). Une
// durée nulle, négative ou invalide ne change rien.
export function simulateOffline(state, seconds) {
  const a = absenceParTranches(state, seconds);
  a.avancer();
  return a.bilan();
}

// La même absence, par tranches (l'interface en fait une par image : la page ne se fige pas au retour) : la nuit en
// cours d'un coup, puis `avancer(continuer)` fait des pas de HORS_LIGNE.PAS_S tant que `continuer()` le veut (sans
// `continuer` : jusqu'au bout) et dit si l'absence est finie ; `resteMs()`, ce qu'il reste à simuler ; `bilan()`, une
// fois fini, la suite de simulateOffline et le bilan. Les mêmes pas, dans le même ordre : la partie est la même qu'en une
// fois. Rien d'autre ne doit changer la partie entre deux tranches.
// L'heure s'arrête vite (l'éveil minimal) : ensuite, seuls les flux avancent à chaque pas ; ce qui suit l'horloge n'est
// rejoué que s'il peut encore changer quelque chose (energy.js, `repos`). `sansRepos` : tout rejoué à chaque pas, pour
// les tests seulement (la même partie, tests/engine/village-lots.test.mjs).
export function absenceParTranches(state, seconds, { sansRepos = false } = {}) {
  const H = DATA.HORS_LIGNE;
  const demande = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const simule = Math.min(demande, H.MAX_S);
  const before = offlineSnapshot(state);
  let left = Math.round(simule * 1000);
  // Version 1.19 : parti en pleine nuit, la nuit continue (minuit compris) ; le reste de
  // l'absence suit la règle habituelle à partir du réveil. Jeu fermé, la nuit rend son énergie,
  // s'il a où dormir (sur la ferme générée, une paillasse dans une pièce close : nuitCouchee) ;
  // mais au retour, la nuit pas finie, il est éveillé comme il l'était : le jeu ne le couche pas
  // (c'est le joueur, avec « Dormir »).
  if (nightActive(state)) {
    const reste = nightLengthMs() - state.nuitEnCours.ms;
    const dormait = !!state.nuitEnCours.dort;
    state.nuitEnCours.dort = nuitCouchee(state);
    advanceNight(state, left);
    if (nightActive(state)) state.nuitEnCours.dort = dormait;
    // (la nuit finie pendant l'absence : il ne reste couché au matin que s'il s'était couché ; sinon, au retour, il
    // serait au lit sans l'avoir demandé)
    else if (!dormait) state.sommeilJour = false;
    left = Math.max(0, left - reste);
  }
  const eveilMax = Math.max(state.awakeMs, awakeRequired(state) * 1000);
  const repos = sansRepos ? null : { calme: false };
  const avancer = (continuer = () => true) => {
    while (left > 0) {
      const dtMs = Math.min(H.PAS_S * 1000, left);
      farmStep(state, dtMs, { eveilMax, repos }); // le même pas que tick
      left -= dtMs;
      if (left > 0 && !continuer()) return false;
    }
    return true;
  };
  const bilan = () => finAbsence(state, before, demande, simule);
  return { avancer, bilan, resteMs: () => left };
}
function finAbsence(state, before, demande, simule) {
  // (couché au matin, l'heure du lever passée pendant l'absence : il est levé, comme tick le fait)
  if (state.sommeilJour && !nightActive(state) && !heureDeDormir(state)) state.sommeilJour = false;
  // fiche 19 : une vraie absence (COMPAGNON.ABSENCE_S au moins ; pas une page rechargée, où on le
  // voit faire sur la carte) : le compagnon a fait ce qu'il fait à cette heure-là (le moteur, sans
  // dessin) ; ce qu'il a ramassé compte dans le bilan (terminees), le détail dans report.compagnon
  const compagnon = simule >= DATA.COMPAGNON.ABSENCE_S ? journeeCompagnon(state) : [];
  if (simule > 0) {
    updateChapters(state);
  }
  const report = offlineReport(state, before, demande, simule);
  if (compagnon.length) report.compagnon = compagnon.map((r) => ({ action: r.action, items: r.items }));
  return report;
}

// Additionne deux bilans hors-ligne successifs (le second suit le premier) :
// sert quand une nouvelle absence arrive avant que le joueur ait lu la première.
export function mergeOfflineReports(a, b) {
  if (!a) return b;
  if (!b) return a;
  const terminees = { ...a.terminees };
  for (const [item, n] of Object.entries(b.terminees)) terminees[item] = (terminees[item] || 0) + n;
  return {
    ...b,
    demande: a.demande + b.demande,
    simule: a.simule + b.simule,
    plafonne: a.plafonne || b.plafonne,
    energieProduite: a.energieProduite + b.energieProduite,
    energiePerdue: a.energiePerdue + b.energiePerdue,
    energieDebut: a.energieDebut,
    terminees,
    frigo: { ...b.frigo },
  };
}
