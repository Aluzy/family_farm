import { DATA, ingredientOptions, recipeOutput, recipeOutputQty } from './catalog.js';
import { EPS, unlockTab } from './base.js';
import { buildWith, efficiency, fail, isBroken, makeDevice, NO_COINS, pay, perSecond } from './devices.js';
import { puitsPose } from './arrosoir.js';
import { drawEnergy } from './energy.js';
import { addItem, aPortee, avecPortee, porteeRayon } from './inventory.js';
import { casesPosees } from './etage.js';
import { pupitreDuChef } from './blocs.js';
import { availableEnergy } from './fridge.js';
import { countWithSilo, storeWheat, storeWithSilo, takeWheat, takeWithSilo, wheatTotal } from './animals.js';
import { noteRecipeDone } from './campaign.js';
import { gainActionXp } from './levels.js';
import { estNote, noteDuPlat } from './etoiles.js';
import { competenceDuGeste, exercer, preparationEnDouble, produitDeCompetence } from './competences.js';
import { canAfford, spendEnergy, TIRED } from './stamina.js';

/* ---------- Lot 5 : stations, recettes, Livre de recette ---------- */

// state.stations = { four|cuisine|moulin|presse: { construit, tache, appareil } }.
// tache : null (libre) ou { recette, resteMs, dureeMs }, en ms à vitesse 1. Au
// Moulin (version 1.1), la tâche porte aussi `enAttente` : le nombre de blés
// déjà sortis du stock qui seront moulus à la suite (voir startMilling()).
// appareil : l'appareil du parc (Moulin, Presse) une fois construit, sinon null.

// Blés en attente au Moulin derrière celui en cours (tâche.enAttente, entier ≥ 0).
function queuedWheat(job) {
  return Math.max(0, Math.floor(Number(job.enAttente) || 0));
}

function isElectricStation(id) {
  return !!DATA.STATIONS[id].electrique;
}

// Vitesse d'une préparation en % : 100 (version 1.8 : plus de productivité) ; pour
// le Moulin et la Presse, le rendement de l'usure.
function stationSpeed(state, id) {
  const st = state.stations[id];
  let v = 100;
  if (isElectricStation(id) && st.appareil) v = Math.floor((v * efficiency(st.appareil)) / 100);
  return v;
}

// Secondes réelles restantes d'une préparation, arrondies à la seconde
// supérieure (0 si la station est libre).
export function taskTimeLeft(state, id) {
  const job = state.stations[id].tache;
  if (!job) return 0;
  const v = stationSpeed(state, id);
  return v > 0 ? Math.ceil((job.resteMs * 100) / v / 1000) : Infinity;
}

// Objet choisi pour un ingrédient : le premier de ses options en quantité
// suffisante, ou null.
function pickIngredient(state, ing) {
  return ingredientOptions(ing).find((item) => countWithSilo(state, item) + EPS >= ing.qte) || null;
}

// Une ligne par ingrédient (puis une pour l'eau) : { options, qte, have, ok, item }.
// `have` est le meilleur stock parmi les options ; `item` l'option retenue.
function recipeLines(state, id) {
  const r = DATA.RECETTES[id];
  const lines = r.ingredients.map((ing) => {
    const item = pickIngredient(state, ing);
    const have = Math.max(...ingredientOptions(ing).map((it) => countWithSilo(state, it)));
    return { options: ingredientOptions(ing), qte: ing.qte, have, ok: item !== null, item };
  });
  // l'eau : un puits posé suffit, rien ne se consomme (docs/jeu.md § 16, F6)
  if (r.eau) { const ok = puitsPose(state); lines.push({ eau: true, qte: r.eau, have: ok ? 1 : 0, ok, item: null }); }
  return lines;
}

// F22 lot 3 : on cuisine avec le sac, les coffres à moins de RANGEMENT.PORTEE cases d'un four (ou d'une cuisinière)
// posé, et le réfrigérateur s'il est à cette portée (inventory.js avecPortee). → { ou, rayon, frigo }. Le cuisinier du
// village au travail (taches.js commeLeJoueur : state.competences.auTravail), le pupitre du chef posé dans la salle du
// restaurant (blocs.js pupitreDuChef) : tous les coffres, sans limite de distance.
const PRES_DE = { four: 'du four', cuisine: 'de la cuisinière', mortier: 'du mortier' };
export function porteeCuisine(state, stationId) {
  const villageois = !!(state.competences && state.competences.auTravail);
  const rayon = villageois && pupitreDuChef(state) !== null ? Infinity : porteeRayon();
  const ou = casesPosees(state, (sorte, b) => b.station === stationId);
  const frigos = casesPosees(state, (sorte, b) => !!b.frigo);
  return { ou, rayon, frigo: frigos.some((f) => aPortee(ou, f, rayon)) };
}

// État d'une recette pour l'interface : 'absente' (station non construite),
// 'occupee', 'manque' (ingrédients) ou 'pret'.
export function recipeStatus(state, id) {
  const r = DATA.RECETTES[id];
  return r && r.station !== 'chaine' && DATA.STATIONS[r.station] ? avecPortee(state, porteeCuisine(state, r.station), () => recipeStatusIci(state, id)) : recipeStatusIci(state, id);
}
function recipeStatusIci(state, id) {
  const r = DATA.RECETTES[id];
  const st = state.stations[r.station];
  const lines = recipeLines(state, id);
  let code = 'pret';
  // (elle se fait sur une chaîne de production, js/engine/chaines.js : pas en cuisine)
  if (r.station === 'chaine') code = 'chaine';
  else if (!st.construit) code = 'absente';
  else if (st.tache && !queueRoom(state, r.station)) code = 'occupee';
  else if (lines.some((l) => !l.ok)) code = 'manque';
  return { code, lignes: lines, ok: code === 'pret' };
}

// Les places de la file d'un atelier (celle en cours comprise) : CUISINE.FILE.BASE, une de plus par niveau du Four ou
// de la Cuisine (F2 : ameliorerStation, contre des pièces). Sans atelier nommé, la base.
export const FILE_BASE = DATA.CUISINE.FILE.BASE;
export function niveauStation(state, stationId) {
  if (!DATA.CUISINE.STATIONS_NIVEAUX.includes(stationId)) return 1;
  const st = state && state.stations && state.stations[stationId];
  const n = Math.floor(Number(st && st.niveau) || 1);
  return Math.max(1, Math.min(n, DATA.CUISINE.FILE.PRIX.length + 1));
}
export function queueCapacity(state = null, stationId = null) {
  return FILE_BASE + (stationId ? niveauStation(state, stationId) - 1 : 0);
}

// Le prix du niveau suivant du Four ou de la Cuisine, ou null (au dernier niveau, ou pour un autre atelier).
export function prixNiveauStation(state, stationId) {
  if (!DATA.CUISINE.STATIONS_NIVEAUX.includes(stationId)) return null;
  const p = DATA.CUISINE.FILE.PRIX[niveauStation(state, stationId) - 1];
  return p === undefined ? null : p;
}

// Monte le Four ou la Cuisine d'un niveau : une place de plus dans sa file, contre des pièces.
export function ameliorerStation(state, stationId) {
  const def = DATA.STATIONS[stationId];
  if (!def) return fail('Atelier inconnu.');
  if (!DATA.CUISINE.STATIONS_NIVEAUX.includes(stationId)) return fail(`${def.nom} : pas de niveau à monter.`);
  if (!state.stations[stationId].construit) return fail(`Construis d'abord ${def.article} ${def.nom}.`);
  const cost = prixNiveauStation(state, stationId);
  if (cost === null) return fail(`${def.nom} : déjà au dernier niveau.`);
  if (!pay(state, cost, `Amélioration : ${def.nom}`)) return fail(NO_COINS);
  const niveau = niveauStation(state, stationId) + 1;
  state.stations[stationId].niveau = niveau;
  return { ok: true, cost, niveau, places: queueCapacity(state, stationId) };
}

// Le temps de préparation d'une recette, en secondes entières à vitesse 1.
export function recipeTime(id) {
  return Math.ceil(DATA.RECETTES[id].temps);
}

// Reste-t-il une place dans la file d'un atelier occupé ?
function queueRoom(state, stationId) {
  const st = state.stations[stationId];
  const used = (st.tache ? 1 : 0) + (Array.isArray(st.file) ? st.file.length : 0);
  return used < queueCapacity(state, stationId);
}

// Démarre la préparation `recette` sur un atelier libre. `pris` (les ingrédients sortis du stock) : ce qui
// reviendra au stock si on l'arrête (stopCurrent).
function beginTask(state, stationId, recette, pris = null, savoir = null, etoiles = 1) {
  const temps = recipeTime(recette) * 1000;
  const t = { recette, resteMs: temps, dureeMs: temps };
  if (pris) t.pris = pris;
  if (savoir) t.savoir = savoir;
  if (etoiles > 1) t.etoiles = etoiles;   // (F24 : la note du plat)
  state.stations[stationId].tache = t;
}

// F20 lot c : ce que la compétence de qui lance une préparation (la cuisine, la manufacture : competences.js) lui donne,
// réglé au lancement (le plat sort plus tard, sans lui) : { plus (de plus à la sortie), double (le maître : une sur
// cinq en double) }, ou null. Le lancement compte un point à sa compétence.
function savoirDe(state, stationId) {
  const k = competenceDuGeste(DATA.STATIONS[stationId].action);
  if (!k) return null;
  exercer(state, k);
  const plus = produitDeCompetence(state, k), double = preparationEnDouble(state, k);
  return plus || double ? { plus, double } : null;
}

// Arrête la préparation en cours (pas au Moulin : millCancel) : ses ingrédients reviennent au
// stock, le temps déjà passé est perdu ; la suivante de la file démarre. (Une préparation lancée avant que
// la tâche garde ses ingrédients : ceux de la recette, la première option de chacun.)
export function stopCurrent(state, stationId) {
  const st = state.stations[stationId];
  if (!st || !st.tache) return fail('Rien à arrêter.');
  if (stationId === 'moulin') return fail('Le blé qui se moud ne s\'arrête pas.');
  const t = st.tache, r = DATA.RECETTES[t.recette];
  const pris = Array.isArray(t.pris) ? t.pris : r.ingredients.map((ing) => ({ item: ingredientOptions(ing)[0], qte: ing.qte }));
  for (const p of pris) rendrePris(state, p);
  st.tache = null;
  // (la suivante de la file garde sa note, F24 : comme à la fin d'une préparation, completeTask)
  if (Array.isArray(st.file) && st.file.length) { const e = st.file.shift(); beginTask(state, stationId, e.recette, e.pris || [], e.savoir || null, e.etoiles > 1 ? e.etoiles : 1); }
  return { ok: true, recette: t.recette };
}

// Un ingrédient pris `p` ({ item, qte, notes? }) revient au stock : ses morceaux notés avec leur note (F24 : p.notes,
// [{ qty, etoiles }]), le reste à une étoile.
function rendrePris(state, p) {
  let reste = p.qte;
  for (const n of Array.isArray(p.notes) ? p.notes : []) {
    const q = Math.min(reste, Math.max(0, Math.floor(Number(n && n.qty) || 0)));
    if (q > 0) { storeWithSilo(state, p.item, q, n.etoiles > 1 ? n.etoiles : 1); reste -= q; }
  }
  if (reste > 0) storeWithSilo(state, p.item, reste);
}

// Annule une préparation en file (pas celle en cours) : ses ingrédients reviennent au stock.
export function cancelQueued(state, stationId, index) {
  const st = state.stations[stationId];
  if (!st || !Array.isArray(st.file) || !st.file[index]) return fail('Rien à annuler.');
  const [entry] = st.file.splice(index, 1);
  for (const p of entry.pris || []) rendrePris(state, p);
  return { ok: true, recette: entry.recette };
}

// Lance une préparation : la station doit exister et être libre, les
// ingrédients présents (et un puits posé pour une recette à l'eau). Tout est vérifié avant de retirer quoi que
// ce soit ; ensuite les ingrédients partent et le minuteur démarre.
export function startRecipe(state, id) {
  const r = DATA.RECETTES[id];
  if (!r) return fail('Recette inconnue.');
  if (r.station === 'chaine' || r.horsLivre || !DATA.STATIONS[r.station]) return startRecipeIci(state, id);
  return avecPortee(state, porteeCuisine(state, r.station), () => startRecipeIci(state, id));
}
function startRecipeIci(state, id) {
  const r = DATA.RECETTES[id];
  if (!r) return fail('Recette inconnue.');
  // Version 1.1 : le blé se moud dans le Moulin lui-même (startMilling()).
  if (r.horsLivre) return fail('Le blé se moud directement au Moulin.');
  if (r.station === 'chaine') return fail(`${r.nom} : elle se fait sur une chaîne de production (l'Atelier, ${DATA.CHAINES.RECETTES[id].length > 1 ? 'ses outils' : 'son outil'} à la suite d'un entonnoir).`);
  const def = DATA.STATIONS[r.station];
  const st = state.stations[r.station];
  if (!st.construit) return fail(`Construis d'abord ${def.article} ${def.nom}.`);
  if (st.tache && !queueRoom(state, r.station)) return fail(`${def.nom} : la file est pleine (${queueCapacity(state, r.station)} préparations).`);
  const lines = recipeLines(state, id);
  const missing = lines.find((l) => !l.ok);
  if (missing) return fail(missing.eau ? 'Il faut de l\'eau : pose un puits.' : `Il manque des ingrédients (ton sac, les coffres et le réfrigérateur à ${porteeRayon()} cases ${PRES_DE[r.station] || `de ${def.article} ${def.nom.toLowerCase()}`}).`);
  const action = def.action; // énergie pour la lancer (version 1.8) et XP une fois finie (1.7)
  if (!canAfford(state, action)) return fail(TIRED); // version 1.8
  spendEnergy(state, action);
  const pris = [];
  const notes = [];   // (F24 : les morceaux des ingrédients notés, pour la note du plat, etoiles.js)
  for (const l of lines) {
    if (l.eau) continue;
    const out = estNote(l.item) ? [] : null;
    takeWithSilo(state, l.item, l.qte, out); // le blé compte celui du Silo
    if (out) {
      // (le blé du Silo n'a pas de note : une étoile)
      const notees = out.reduce((t, p) => t + p.qty, 0);
      notes.push(...out, ...(notees < l.qte ? [{ qty: l.qte - notees }] : []));
    }
    // (les morceaux de plus d'une étoile : rendus avec leur note si la préparation s'arrête, rendrePris)
    const hautes = out ? out.filter((x) => x.etoiles > 1).map((x) => ({ qty: x.qty, etoiles: x.etoiles })) : [];
    pris.push({ item: l.item, qte: l.qte, ...(hautes.length ? { notes: hautes } : {}) });
  }
  const etoiles = estNote(recipeOutput(id)) ? noteDuPlat(notes) : 1;
  // Arbre v2 : atelier occupé mais file disponible, la préparation attend son
  // tour (ingrédients déjà réservés).
  if (st.tache) {
    if (!Array.isArray(st.file)) st.file = [];
    const savoir = savoirDe(state, r.station);
    st.file.push({ recette: id, pris, ...(savoir ? { savoir } : {}), ...(etoiles > 1 ? { etoiles } : {}) });
    return { ok: true, recette: id, enFile: true };
  }
  // Lot 7 : les paliers « Préparation rapide » raccourcissent la préparation à
  // son lancement (une préparation déjà en cours garde son temps).
  beginTask(state, r.station, id, pris, savoirDe(state, r.station), etoiles);
  return { ok: true, recette: id };
}

// Termine la préparation d'une station : le produit entre dans l'inventaire
// (et son sous-produit : la paille du blé moulu) et la station se libère.
// Renvoie { item, qty, sousProduit, suite } (ou null si la station était
// libre) ; `suite` : la même préparation repart aussitôt, parce qu'il restait
// du blé en attente au Moulin.
function completeTask(state, id) {
  const st = state.stations[id];
  // (une station que la partie n'a pas encore : une très vieille partie pas encore migrée, le mortier)
  if (!st || !st.tache) return null;
  const recette = st.tache.recette;
  const enAttente = queuedWheat(st.tache);
  const item = recipeOutput(recette);
  // (F20 lot c : la compétence de qui l'a lancée, savoirDe)
  const base = recipeOutputQty(recette), sv = st.tache.savoir || {};
  const qty = base + (Number(sv.plus) || 0) + (sv.double ? base : 0);
  addItem(state, item, qty, st.tache.etoiles > 1 ? st.tache.etoiles : 1);
  const extra = DATA.RECETTES[recette].sousProduit || null;
  if (extra) addItem(state, extra.item, extra.qte);
  st.tache = null;
  noteRecipeDone(state, recette, qty); // Lot 9
  // (le point de compétence a été compté au lancement : savoirDe)
  gainActionXp(state, DATA.STATIONS[id].action, 1, false, false);
  if (enAttente > 0) {
    // Moulin : le blé suivant du lot se moud à la suite (le même savoir, sans le double).
    beginTask(state, id, recette, null, sv.plus ? { plus: sv.plus } : null);
    st.tache.enAttente = enAttente - 1;
  } else if (Array.isArray(st.file) && st.file.length) {
    // Arbre v2 : la préparation suivante de la file démarre toute seule.
    const e = st.file.shift();
    beginTask(state, id, e.recette, e.pris || [], e.savoir || null, e.etoiles > 1 ? e.etoiles : 1);
  }
  return { item, qty, sousProduit: extra ? { item: extra.item, qty: extra.qte } : null, suite: enAttente > 0 };
}

/* -- version 1.1 : le Moulin moud le blé par quantité -- */

// Blés confiés au Moulin et pas encore moulus : celui en cours et ceux en attente.
export function millPending(state) {
  const job = state.stations && state.stations.moulin ? state.stations.moulin.tache : null;
  return job ? 1 + queuedWheat(job) : 0;
}

// Secondes réelles pour finir tout le blé confié au Moulin, à sa vitesse
// actuelle et s'il ne manque pas d'énergie (0 s'il est libre).
export function millTimeLeft(state) {
  const job = state.stations.moulin.tache;
  if (!job) return 0;
  const v = stationSpeed(state, 'moulin');
  if (!(v > 0)) return Infinity;
  const ms = job.resteMs + (millPending(state) - 1) * recipeTime(job.recette) * 1000;
  return Math.ceil((ms * 100) / v / 1000);
}

// Moud `qty` blés au Moulin : 1 blé donne 1 farine (version 1.23 : plus de paille), en 5 s chacun
// (mêmes temps, énergie et usure qu'une préparation du Moulin). Tout le blé
// demandé sort du stock tout de suite (l'inventaire d'abord, puis le Silo) ; il
// se moud un par un, et la farine arrive au fur et à mesure. Si
// le Moulin tourne déjà, le blé s'ajoute à la suite. Refusé si le Moulin n'est
// pas construit, si la quantité n'est pas un entier d'au moins 1, ou s'il n'y a
// pas assez de blé.
export function startMilling(state, qty = 1) {
  const st = state.stations.moulin;
  const def = DATA.STATIONS.moulin;
  if (!st.construit) return fail(`Construis d'abord ${def.article} ${def.nom}.`);
  const n = Math.floor(Number(qty));
  if (!Number.isFinite(n) || n < 1) return fail('Choisis une quantité de blé.');
  const recette = 'farine';
  const parBle = DATA.RECETTES[recette].ingredients[0].qte;
  if (wheatTotal(state) + EPS < n * parBle) return fail('Pas assez de blé.');
  if (!canAfford(state, 'moudre', n)) return fail(TIRED); // version 1.8 : 1 par blé confié
  spendEnergy(state, 'moudre', n);
  takeWheat(state, n * parBle, 'inventaire');
  if (st.tache) {
    st.tache.enAttente = queuedWheat(st.tache) + n;
  } else {
    beginTask(state, 'moulin', recette, null, savoirDe(state, 'moulin'));
    st.tache.enAttente = n - 1;
  }
  return { ok: true, quantite: n, enAttente: st.tache.enAttente };
}

// Reprend le blé en attente au Moulin (pas celui qui est en train d'être
// moulu) : il retourne au stock, Silo d'abord.
export function cancelMilling(state) {
  const job = state.stations.moulin.tache;
  const n = job ? queuedWheat(job) : 0;
  if (n <= 0) return fail('Aucun blé en attente au Moulin.');
  job.enAttente = 0;
  storeWheat(state, n * DATA.RECETTES[job.recette].ingredients[0].qte);
  return { ok: true, rendu: n };
}

// Four et Cuisine : le minuteur avance à la vitesse de la famille, sans énergie.
export function runCooking(state, dtMs) {
  if (!state.stations) return;
  for (const id of Object.keys(DATA.STATIONS)) {
    if (isElectricStation(id)) continue;
    const st = state.stations[id];
    if (!st || !st.construit || !st.tache) continue;
    st.tache.resteMs -= Math.floor((dtMs * stationSpeed(state, id)) / 100);
    if (st.tache.resteMs <= 0) completeTask(state, id);
  }
}

// Moulin et Presse : appareils électriques au sens du Lot 1. Ils tirent leur
// énergie par drawEnergy (batteries en sens inverse). Éteints ou en panne, ils
// ne font rien ; sans énergie, ils sont en pause ; avec peu d'énergie, ils
// avancent au prorata. Ils s'usent seulement quand ils tournent (voir tick).
export function runElectricStation(state, id, dtMs) {
  const st = state.stations && state.stations[id];
  if (!st || !st.appareil) return;
  const d = st.appareil;
  d.conso = 0;
  if (!st.tache || !d.allume || isBroken(d)) return;
  const speed = stationSpeed(state, id);
  if (!(speed > 0)) return;
  // ms de marche nécessaires pour finir, puis ms que l'énergie disponible
  // permet (whParS Wh/s = whParS mWh par ms).
  const whParS = DATA.STATIONS[id].whParS;
  let left = dtMs;
  let got = 0;
  while (left > 0 && st.tache) {
    const job = st.tache;
    const needMs = Math.ceil((job.resteMs * 100) / speed);
    const runMs = Math.min(left, needMs, Math.floor(availableEnergy(state) / whParS));
    if (runMs <= 0) break;
    got += drawEnergy(state, runMs * whParS);
    job.resteMs = runMs >= needMs ? 0 : job.resteMs - Math.floor((runMs * speed) / 100);
    left -= runMs;
    if (job.resteMs > 0) break;
    // Un lot de blé au Moulin : le blé suivant profite du temps qui reste dans ce pas.
    const out = completeTask(state, id);
    if (!out || !out.suite) break;
  }
  d.conso = perSecond(got, dtMs);
}

// Étape nocturne : toute préparation en cours se termine immédiatement, puis
// celles de la file (arbre v2). Au Moulin, seul le blé en train d'être moulu se
// termine : le blé en attente reste au Moulin et reprend au réveil (sinon un
// gros lot lancé juste avant de dormir serait moulu d'un coup).
export function finishPreparations(state) {
  const done = {};
  const add = (item, qty) => { done[item] = (done[item] || 0) + qty; };
  if (state.stations) {
    for (const id of Object.keys(DATA.STATIONS)) {
      for (let out = completeTask(state, id); out; out = completeTask(state, id)) {
        add(out.item, out.qty);
        if (out.sousProduit) add(out.sousProduit.item, out.sousProduit.qty);
        if (out.suite) break;
      }
    }
  }
  state.nuit.termine = done;
  return done;
}

// Construit une station qui s'achète (la Presse ; les autres sont des blocs posés). Elle devient
// un appareil du parc.
export function buildStation(state, id) {
  const def = DATA.STATIONS[id];
  if (!def) return fail('Atelier inconnu.');
  // le four, la cuisinière et la meule du Moulin se fabriquent à l'Atelier et se posent (blocs.js)
  const bloc = Object.values(DATA.ATELIER.BLOCS).find((b) => b.station === id);
  if (bloc) {
    return fail(`${def.nom} : son bloc (${bloc.nom.toLowerCase()}) se fabrique à l'Atelier et se pose dans une pièce close.`);
  }
  // la Cuisine demande le Four
  const requis = () => {
    if (!def.requiert || state.stations[def.requiert].construit) return '';
    const need = DATA.STATIONS[def.requiert];
    return `Construis d'abord ${need.article} ${need.nom}.`;
  };
  const opts = { built: state.stations[id].construit, deja: 'Cet atelier est déjà construit.', cost: def.prixConstruction, libelle: `Construction : ${def.nom}`, requis };
  return buildWith(state, id, opts, () => { openStation(state, id); });
}

// Pose la station dans l'état (sans payer) : appareil pour les stations
// électriques, onglets débloqués.
export function openStation(state, id) {
  const def = DATA.STATIONS[id];
  const st = state.stations[id];
  st.construit = true;
  if (def.electrique && !st.appareil) st.appareil = makeDevice(id, id, def.prixConstruction);
  for (const tab of def.debloque || []) unlockTab(state, tab);
}
