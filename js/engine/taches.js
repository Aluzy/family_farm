import { enSilence } from './journal.js';
import { DATA, recipeOutput, recipeOutputQty } from './catalog.js';
import { aLEcole } from './ile/ecole.js';
import { fail } from './devices.js';
import { absoluteHours, clockHours, nightActive } from './clock.js';
import { farmTerrain } from './terrain.js';
import { casesPrises, countSac, inventoryCounts, listeCoffres, viderAuCoffre } from './inventory.js';
import { canFeedHen, feedAllHens, hensToFeed, remplirMangeoire, wheatTotal, woolReady, shear } from './animals.js';
import { harvestPlot, isMature, plantPlot, rockGone, seedStock, serrePlots, treeGone, waterPlot } from './crops.js';
import { puitsPose } from './arrosoir.js';
import { harvestTree, ripeTrees } from './orchard.js';
import { castLine, chopTree, chopsLeft, fishLeft, foretArbres, foretGrand, grassCut, hasTool, mineRock, scytheGrass, toolDef } from './outils.js';
import { ramassables, ramasser } from './atelier.js';
import { ruchesPosees, recolterRuche, ruchesARecolter } from './ruches.js';
import { pickUp } from './ramassage.js';
import { botteleuses, coffresDePaille, sortirBotte, verserFibres } from './botteleuse.js';
import { recipeStatus, startRecipe } from './kitchen.js';
import { casesCouvertes, memoEnLot, piecesCloses, poseStatus, poserBloc } from './blocs.js';
import { aPlanter } from './ile/graines.js';
import { catalogue } from './ile/catalogue.js';
import { casesChangeesDepuis, refusSemis } from './ile/vie.js';
import { bonusDuPlat, humeurVillageois, repasDuMidi, trouverVillageois, villageoisDe } from './villageois.js';
import { journeeDuVillage, lieuxDuVillage } from './villageois-journee.js';
import { connaissance } from './villageois-liens.js';
import { liensSignature } from './liens.js';
import { auChantier } from './projets-village.js';
import { apporterAuxMachines, chaines, tasDe, verserChaine } from './chaines.js';
import { ramasserMorceau } from './outils.js';
import { millPending, startMilling } from './kitchen.js';
import { estPartieIle, ileDeLaPartie, biomeDeLaCase } from './ile/jeu.js';
import { pieceDeLaCase } from './ile/scene.js';
import { casserMonde, couperMonde, etatObjetMonde, idObjetMonde, lireIdMonde, regleGeste } from './monde-recolte.js';
import { refusMinerai } from './outils.js';
import { niveauOutil } from './ile/niveaux-outils.js';
import { actionsDeCompetence, competenceDeLaTache, competencesDe, exercer } from './competences.js';
import { commerceDuVillageois, estTacheCommerce, lotCommerce, lotsDuJour, postesCommerce, secondDe, tacheCommerce } from './artisans.js';
import { batirFantome, fantomesPrets } from './fantomes.js';
import { cuisineDuVillage, cuisinesDuVillage, deposerDuTravail, platDuVillage, signatureGardeManger } from './garde-manger.js';

/* ---------- les tâches attribuées (le chantier « l'île à bâtir », fiche I3c) ----------

   Le joueur confie une tâche à chaque villageois (attribuer) : les champs, les bêtes, le verger et les ruches, le
   bois, la pierre, la pêche, la cueillette, le fauchage, la cuisine (DATA.TACHES.LISTE,
   data/village.json). Il la fait chaque jour à son poste, aux heures de travail (TACHES.TRAVAIL : la journée,
   villageois-journee.js, lui donne des créneaux « travail » à la place de sorties), et la nuit fait ce qui reste de
   ses ACTIONS du jour (tachesNuit, avant villageoisNuit). Le moteur fait le travail à l'heure (avancerTaches, à chaque
   pas de la ferme, energy.js) : la scène ne fait que le montrer (js/carte/ferme/villageois-travail.js) ; ce qui se
   passe sous les yeux du joueur compte une fois (la règle de la fiche 7b).

   Chaque action passe par les fonctions du joueur (crops.js, animals.js, orchard.js, outils.js, atelier.js,
   ruches.js, ramassage.js, botteleuse.js, kitchen.js, port.js) : une carotte récoltée par lui est une carotte
   récoltée (les compteurs de la campagne et des paliers comptent), dans les bornes du monde (un arbre coupé repousse
   comme les autres, le quota de pêche du jour est celui du joueur). Mais ni l'énergie, ni l'expérience, ni les
   objectifs du jour du joueur (commeLeJoueur : remis comme avant l'action) : c'est le travail du villageois. Ce
   qu'il produit va au coffre de la ferme (l'inventaire, le blé au Silo).

   Les automatisations ne sont pas doublées : tout se lit dans la partie au moment de l'action. Une parcelle arrosée
   (par l'asperseur, l'averse, le joueur) n'a plus soif : il ne l'arrose pas ; une récolte prise par le joueur
   n'est plus mûre : il ne la prend pas, et inversement (le premier passé la prend).

   Les outils : une tâche demande le sien (outil) ; le joueur le fabrique à l'Atelier et le lui donne (donnerOutil :
   il quitte la barre d'outils du joueur, le villageois le garde : v.outil) ; on peut le reprendre (reprendreOutil).
   Sans son outil, ou sans poste (pas d'arbre, pas de champ), la tâche attend (tacheAttente) et le dit : il vit sa
   journée comme avant. L'outil amélioré (la pioche de cuivre, de fer : state.outils.niveauPioche) lui profite comme au
   joueur. En repos (v.repos, I3a), il ne fait rien.

   Ce que la partie garde (format 88) : v.tache (l'id de sa tâche, ou null), v.outil (l'outil confié, ou null),
   v.semis ({ case: culture } : ce qu'il
   ressèmera là), v.travail ({ jour, tache, actions, produit: { objet: n }, utilise (I3d : ce qu'il a pris au coffre),
   essai } : sa journée de travail). Le journal du villageois (villageois.js, nuitDe) reçoit chaque nuit { jour, tache,
   actions, produit, utilise, mange } (le tableau des villageois le lit : tableau.js). Les tests :
   tests/engine/village-taches.test.mjs.

   Fiche I6b (les liens, liens.js) : deux amis (VILLAGE.LIENS.TRAVAIL.PALIER : le degré « ami ») à la même tâche, qui y
   travaillent tous deux aujourd'hui, gagnent TRAVAIL.ACTIONS action par jour à eux deux (actionsDuJour : celui des
   deux qui a le plus petit id la fait) ; dans une équipe de plus de deux, les paires d'amis se forment dans l'ordre
   des id, chacun dans une paire au plus. Un enfant (v.enfant) ne travaille pas.

   Fiche I5a (les commerces, artisans.js) : l'artisan a pour tâche celle de son commerce (v.tache : la sorte, « forge »),
   qui n'est pas dans TACHES.LISTE (tacheDef la lit dans ARTISANS.COMMERCES : tacheCommerce) : son poste est devant
   l'établi (le lieu « commerce »), une action est un lot (lotCommerce), ses actions du jour sont ses lots (lotsDuJour).
   Le joueur ne la confie pas : elle vient avec l'ouverture du commerce (artisans.js ouvrirCommerce). */

const TA = () => DATA.TACHES || {};
const LISTE = () => TA().LISTE || {};
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

// Les tâches, dans l'ordre de la fiche.
export function listeTaches() {
  return Object.keys(LISTE());
}

// La définition de la tâche `id` (TACHES.LISTE), ou null.
// (fiche I5a : la tâche d'un commerce, artisans.js tacheCommerce)
export function tacheDef(id) {
  return (typeof id === 'string' && (LISTE()[id] || tacheCommerce(id))) || null;
}

// Les outils qu'un villageois peut tenir : ceux qu'une tâche demande.
export function outilsDesTaches() {
  return [...new Set(Object.values(LISTE()).map((d) => d.outil).filter(Boolean))];
}

const nomOutil = (o) => { const d = toolDef(o); return d ? d.NOM.toLowerCase() : o; };
const unOutil = (o) => { const d = toolDef(o); return `${d && d.ARTICLE === 'un' ? 'un' : 'une'} ${nomOutil(o)}`; };

/* ---------- les postes ---------- */

const distance = (W, a, b) => Math.max(Math.abs((a % W) - (b % W)), Math.abs(Math.floor(a / W) - Math.floor(b / W)));

// La case d'où il part (sa boîte aux lettres, sinon le puits, sinon le milieu de la ferme).
function origineDe(state, v, L) {
  if (v && Number.isInteger(v.maison)) return v.maison;
  if (Number.isInteger(L.puits)) return L.puits;
  const F = L.F;
  return (F.Y + (F.HAUTEUR >> 1)) * L.W + F.X + (F.LARGEUR >> 1);
}

// Les cases libres à côté de la cible (des cases `cases`) : à gauche et à droite de sa rangée du bas d'abord (on
// travaille de profil, la hache, la pioche, la faux : deux camarades de part et d'autre du même arbre), sinon devant
// (dessous), sinon derrière. → [{ case, vers }] (deux au plus).
function desCotes(L, cases) {
  const W = L.W, bas = Math.max(...cases.map((t) => Math.floor(t / W)));
  const rang = cases.filter((t) => Math.floor(t / W) === bas).sort((a, b) => a - b);
  const pied = rang[rang.length >> 1];
  const l = [rang[0] - 1, rang[rang.length - 1] + 1].filter((t) => L.libre(t)).map((t) => ({ case: t, vers: pied }));
  if (l.length) return l;
  const p = aCote(L, cases, true);
  return p ? [p] : [];
}

function aCote(L, cases, profil = true) {
  const W = L.W, bas = Math.max(...cases.map((t) => Math.floor(t / W)));
  const rang = cases.filter((t) => Math.floor(t / W) === bas).sort((a, b) => a - b);
  const g = rang[0] - 1, d = rang[rang.length - 1] + 1, pied = rang[rang.length >> 1];
  const essais = profil ? [g, d, pied + W, g + W, d + W] : [pied + W, g, d, pied - W * (1 + Math.max(...cases.map((t) => Math.floor(t / W))) - Math.min(...cases.map((t) => Math.floor(t / W))))];
  for (const t of essais) if (L.libre(t)) return { case: t, vers: pied };
  return null;
}

// Les tuiles d'eau de la ferme (leurs quatre coins dans l'eau : terrain.SOMMETS, 2), par étendue : [{ eau ('etang'
// ou 'mare', selon sa taille, comme la scène : FISHING), cases }] ; gardées par terrain.
const eauxMemo = new WeakMap();
function eauxDeLaFerme(T) {
  if (eauxMemo.has(T)) return eauxMemo.get(T);
  const S = T.SOMMETS, W = T.LARGEUR, V = W + 1, F = T.FERME;
  const out = [];
  if (S && F) {
    const est = (c, r) => [S[r * V + c], S[r * V + c + 1], S[(r + 1) * V + c], S[(r + 1) * V + c + 1]].every((x) => x === 2);
    const vu = new Set();
    for (let r = F.Y; r < F.Y + F.HAUTEUR; r++) for (let c = F.X; c < F.X + F.LARGEUR; c++) {
      const t = r * W + c;
      if (vu.has(t) || !est(c, r)) continue;
      const cases = [], pile = [t];
      vu.add(t);
      while (pile.length) {
        const k = pile.pop();
        cases.push(k);
        for (const n of [k - 1, k + 1, k - W, k + W]) {
          const nc = n % W, nr = Math.floor(n / W);
          if (!vu.has(n) && nc >= F.X && nc < F.X + F.LARGEUR && nr >= F.Y && nr < F.Y + F.HAUTEUR && est(nc, nr)) { vu.add(n); pile.push(n); }
        }
      }
      const P = TA().LISTE && TA().LISTE.peche && TA().LISTE.peche.EAUX ? TA().LISTE.peche.EAUX : { etang: 30, mare: 4 };
      const eau = cases.length >= P.etang ? 'etang' : cases.length >= P.mare ? 'mare' : null;
      if (eau) out.push({ eau, cases: new Set(cases) });
    }
  }
  eauxMemo.set(T, out);
  return out;
}


// L'île (docs/jeu.md) : ses arbres (geste 'couper') ou ses rochers ('casser') à RAYON cases de `o`, comme les prend le
// joueur (monde-recolte.js : leur identifiant, celui de la scène) : [{ id, cases (celles qu'ils ferment, leur pied à
// défaut), case (leur pied) }]. Un gisement dont la pioche n'a pas le niveau est laissé (PIOCHE.MINERAIS).
// (la pièce de la case i lue — son identifiant, sa sorte —, gardée tant que l'objet de la case ne change pas : le
// bûcheron et le carrier relisent les mêmes cases autour de leur maison à chaque arbre abattu)
const piecesLues = new WeakMap();
function pieceLue(ile, graine, i) {
  let c = piecesLues.get(ile);
  if (!c || c.graine !== graine) piecesLues.set(ile, (c = { graine, m: new Map() }));
  const o = ile.objet[i];
  let e = c.m.get(i);
  if (!e || e.o !== o) {
    const p = pieceDeLaCase(ile, graine, i), id = p ? idObjetMonde(p.nom, p.x, p.y) : null;
    c.m.set(i, (e = { o, id, lu: id ? lireIdMonde(id) : null }));
  }
  return e;
}
function piecesDeLIle(state, geste, o, R) {
  const ile = ileDeLaPartie(state);
  if (!ile) return [];
  const n = ile.n, ox = o % n, oy = Math.floor(o / n), graine = state.carte && state.carte.graine, l = [];
  for (let y = Math.max(0, oy - R); y <= Math.min(n - 1, oy + R); y++) {
    for (let x = Math.max(0, ox - R); x <= Math.min(n - 1, ox + R); x++) {
      const i = y * n + x;
      if (!ile.objet[i]) continue;
      const { id, lu } = pieceLue(ile, graine, i), regle = lu && regleGeste(lu.regle, geste);
      if (!regle || (regle.minerai && refusMinerai(state, regle.minerai))) continue;
      const e = etatObjetMonde(state, id);
      if (e && typeof e === 'object' && !e.cueilli) continue;
      const cases = (lu.def.bloque || []).map(([dx, dy]) => (lu.Y + dy) * n + lu.X + dx);
      l.push({ id, cases: cases.length ? cases : [i], case: i });
    }
  }
  return l;
}

// L'île : ses rives (une case d'eau d'un lac ou de la mer sous une case de terre, où l'on se tient), toutes, relevées une
// fois par version du sol de l'île : [{ id, eau ('lac', 'mer'), cases, case }]. Le tri (ciblesDe) garde celles à RAYON cases,
// sinon les plus proches : l'eau est souvent loin du village.
const rivesMemo = new WeakMap();
function rivesDeLIle(state) {
  const ile = ileDeLaPartie(state);
  if (!ile) return [];
  const m = rivesMemo.get(ile);
  // (gardées par la version du sol : un arbre coupé, un rocher cassé changent l'île, pas ses rives)
  if (m && m.version === (ile.solVersion ?? 0)) return m.l;
  const n = ile.n, l = [], eau = (i) => { const b = biomeDeLaCase(state, i); return b === 'lac' || b === 'mer' ? b : null; };
  for (let i = n; i < n * n; i++) { const e = eau(i); if (e && !eau(i - n)) l.push({ id: e, eau: e, cases: [i], case: i }); }
  rivesMemo.set(ile, { version: ile.solVersion ?? 0, l });
  return l;
}

const terrainMemo = new WeakMap(), herbesMemo = new WeakMap();
// (le rayon lu par le dernier ciblesDe du bûcheron, du carrier et du faucheur, en cases autour de sa maison : rien de ce
// qui change plus loin ne change ses cibles ; Infinity : toute l'île. postesDe le garde avec ses postes)
let rayonDesCibles = Infinity;

function ciblesDe(state, id, L, o) {
  const T = farmTerrain(state), W = L.W, F = L.F, R = Math.max(4, Number(TA().RAYON) || 28);
  const surFerme = (t) => { const c = t % W, r = Math.floor(t / W); return c >= F.X && c < F.X + F.LARGEUR && r >= F.Y && r < F.Y + F.HAUTEUR; };
  // (sur la ferme ; à RAYON cases de sa maison s'il y en a, sinon les plus proches de la ferme)
  const pres = (t) => surFerme(t);
  // (perf, niveau 1 : la distance relevée une fois par cible, et seules celles à RAYON cases triées : les rives de l'île
  // se comptent par milliers. Le même ordre qu'un tri de toutes : la distance, puis la case)
  const tri = (l) => {
    const d = l.map((x) => ({ x, d: distance(W, x.case, o) }));
    const ordre = (a, b) => a.d - b.d || a.x.case - b.x.case;
    const proches = d.filter((e) => e.d <= R);
    return (proches.length ? proches.sort(ordre) : d.sort(ordre).slice(0, 12)).map((e) => e.x);
  };
  // (les arbres, les rochers, l'herbe haute de la ferme, relevés une fois par terrain ; ceux à RAYON cases d'abord)
  let pt = terrainMemo.get(T);
  if (!pt) {
    const pied = (cases) => cases.reduce((m, t) => (t > m ? t : m), cases[0]);
    const ferme = (obj) => Object.entries(obj || {}).filter(([, c]) => c.length && pres(pied(c))).map(([k, c]) => ({ id: k, cases: c, case: pied(c) }));
    // (l'herbe, gardée par son objet : le terrain de l'île le garde quand aucune touffe ne change, ile/jeu.js)
    let herbes = T.HERBES ? herbesMemo.get(T.HERBES) : null;
    if (!herbes) {
      herbes = Object.entries(T.HERBES || {}).filter(([k]) => pres(Number(k))).map(([k, ids]) => ({ ids, case: Number(k) }));
      if (T.HERBES) herbesMemo.set(T.HERBES, herbes);
    }
    pt = { arbres: ferme(T.ARBRES), rochers: ferme(T.ROCHERS), herbes };
    terrainMemo.set(T, pt);
  }
  const dans = (l) => { const p = l.filter((x) => distance(W, x.case, o) <= R); return p.length ? p : l; };
  // (l'île : ses arbres, ses rochers et ses rives, autour de sa maison)
  // (rien à RAYON cases : il cherche deux fois plus loin, puis encore, jusqu'à trouver ; tri garde les plus proches)
  if (estPartieIle(state) && (id === 'bois' || id === 'pierre')) {
    const geste = id === 'bois' ? 'couper' : 'casser', n = (ileDeLaPartie(state) || {}).n || 0;
    let r = R, l = piecesDeLIle(state, geste, o, r);
    while (!l.length && r < n) l = piecesDeLIle(state, geste, o, (r *= 2));
    rayonDesCibles = l.length ? r : Infinity;
    return tri(l);
  }
  if (estPartieIle(state) && id === 'peche') return tri(rivesDeLIle(state).slice());
  if (id === 'bois') {
    const l = [];
    for (const a of dans(pt.arbres)) if (!treeGone(state, a.id) && chopsLeft(state, a.id) > 0) l.push(a);
    for (const a of foretArbres(state)) if (foretGrand(state, a) && Number.isInteger(a.case) && !treeGone(state, a.id) && pres(a.case)) l.push({ id: a.id, cases: [a.case], case: a.case });
    return tri(l);
  }
  if (id === 'pierre') {
    return tri(dans(pt.rochers).filter((r) => !rockGone(state, r.id)));
  }
  if (id === 'fauchage') {
    // (l'herbe pas encore fauchée à RAYON cases ; toute fauchée là : deux fois plus loin, puis encore, jusqu'à en
    // trouver, comme le bûcheron et le carrier de l'île. Le fauché s'écarte avant le rayon : de l'herbe toute fauchée
    // près de sa maison ne l'empêche plus d'aller faucher plus loin)
    const loin = Math.max(T.LARGEUR, T.HAUTEUR);
    // (perf, niveau 1 : les touffes rangées par rangée de la carte, une fois par terrain : seules les rangées à r cases
    // sont lues ; l'ordre ne change rien, tri les range par distance puis par case)
    if (!pt.herbesParRang) {
      pt.herbesParRang = new Map();
      for (const h of pt.herbes) {
        const y = Math.floor(h.case / W);
        if (!pt.herbesParRang.has(y)) pt.herbesParRang.set(y, []);
        pt.herbesParRang.get(y).push(h);
      }
    }
    const oy = Math.floor(o / W);
    let r = R, l = [];
    for (;;) {
      for (let y = oy - r; y <= oy + r; y++) for (const h of pt.herbesParRang.get(y) || []) {
        if (distance(W, h.case, o) > r) continue;
        const reste = h.ids.filter((x) => !grassCut(state, x));
        if (reste.length) l.push({ id: reste[0], ids: reste, cases: [h.case], case: h.case });
      }
      if (l.length || r >= loin) break;
      r *= 2;
      l = [];
    }
    rayonDesCibles = l.length ? r : Infinity;
    return tri(l);
  }
  if (id === 'cueillette') return tri(ramassables(state).filter((p) => pres(p.case)).map((p) => ({ id: p.id, cases: [p.case], case: p.case })));
  if (id === 'peche') {
    const l = [];
    for (const e of eauxDeLaFerme(T)) for (const t of e.cases) if (!e.cases.has(t - W) && pres(t)) l.push({ id: e.eau, eau: e.eau, cases: [t], case: t });
    return tri(l);
  }
  return [];
}

// Les postes de la tâche `id` pour le villageois `v` : [{ case (où il se tient), vers (ce qu'il travaille), dedans? }],
// les plus proches de sa maison d'abord ; [] : pas de poste (la tâche attend). Rien n'est gardé dans la partie.
// Ce qui change les postes et les cibles, en peu de mots (un texte) : le jour, les arbres abattus, les rochers cassés,
// l'herbe fauchée, la cueillette du jour, le verger, les blocs, les stations, les bêtes, le port, les parcelles. Rien
// n'est parcouru : la journée du village et les postes le relisent souvent. (I9g : le nombre de blocs, compté une fois
// par pas en lot, blocs.js memoEnLot : la signature est refaite des dizaines de fois par pas)
// L'île vivante et sa version, pour les clés des postes gardés : ile.version compte ses changements sans être
// sauvegardée (une île relue repart de 0) ; chaque île vivante a donc son numéro, pour qu'une île relue ne retrouve
// pas les postes gardés d'une autre (le monde partagé, rejoué à froid, en relit une à côté de la sienne).
const numerosDesIles = new WeakMap();
let dernierNumeroIle = 0;
function numeroDeLIle(ile) {
  if (!numerosDesIles.has(ile)) numerosDesIles.set(ile, ++dernierNumeroIle);
  return numerosDesIles.get(ile);
}
function versionDeLIle(ile) {
  return ile ? `${numeroDeLIle(ile)}.${ile.version || 0}` : 0;
}

export function signatureTaches(state, lieu = null) {
  const O = state.outils || {}, n = (x) => (x && typeof x === 'object' ? Object.keys(x).length : 0);
  const S = state.stations || {}, P = state.poulailler, E = state.paturage;
  // (ce qui ne touche que les tâches dehors : les arbres abattus, les rochers cassés, l'herbe fauchée, la cueillette du
  // jour, la forêt, ce qui est pris sur l'île et sa version)
  const ile = () => (estPartieIle(state) ? `${(state.monde && state.monde.pris && Object.keys(state.monde.pris).length) || 0}/${versionDeLIle(ileDeLaPartie(state))}` : 0);
  const base = () => [jourDe(state), ((state.verger && state.verger.arbres) || []).length, memoEnLot(state, 'nombreDeBlocs', () => n(state.blocs)), !!(S.cuisine && S.cuisine.construit), !!(S.four && S.four.construit),
    P ? P.poules : 0, E ? (E.moutons || []).length + (E.vaches || []).length : 0,
    ((state.potager && state.potager.parcelles) || []).length, serrePlots(state).length, !!(S.moulin && S.moulin.construit), signatureGardeManger(state), Object.keys(state.fantomes || {}).join(',')];
  // Le perf, lot A : une tâche n'est relue que si ce qui la touche change (un arbre abattu ne refait plus les postes
  // des champs, de la cuisine, des bêtes, des machines). `lieu` : le lieu de la tâche (TACHES[id].lieu) ; sans lieu,
  // tout (la journée du village).
  if (lieu === 'arbre') return [...base(), n(O.arbres), foretArbres(state).length, ile()].join(':');
  if (lieu === 'rocher') return [...base(), n(O.rochers), ile()].join(':');
  // (les rives ne dépendent que du sol de l'île, pas de ses arbres et de ses rochers : ile.solVersion ; la cueillette,
  // des places du jour, tirées au matin. L'herbe haute, si : une touffe sous un arbre ne se voit pas, ile/herbes.js)
  const sol = () => { const il = estPartieIle(state) ? ileDeLaPartie(state) : null; return il ? `${numeroDeLIle(il)}s${il.solVersion || 0}` : 0; };
  if (lieu === 'herbe') return [...base(), n(O.herbes), ile()].join(':');
  if (lieu === 'rive') return [...base(), sol()].join(':');
  if (lieu === 'cueillette') return [...base(), n(O.arbres), n(O.rochers), n(O.herbes), state.cueillette && state.cueillette.jour === state.day ? state.cueillette.pris.length : 0, foretArbres(state).length].join(':');
  if (lieu) return base().join(':');
  return [...base(), n(O.arbres), n(O.rochers), n(O.herbes), state.cueillette && state.cueillette.jour === state.day ? state.cueillette.pris.length : 0, foretArbres(state).length, ile()].join(':');
}

// (gardés tant que le jour, les lieux, sa maison et ce qui change les cibles (les arbres abattus, les rochers cassés,
// l'herbe fauchée, la cueillette du jour, le verger, les ruches, les stations, les bêtes, le port) ne changent pas :
// la journée du village les relit souvent)
// (gardés pour chaque partie : deux parties aux mêmes blocs (en ligne, la confirmée et la locale ; une partie d'essai)
// ont les mêmes lieux et souvent la même signature, pas la même cueillette du jour : la signature en compte les objets
// pris, sans les nommer. Partagés, les postes de l'une servaient à l'autre, et le jeu dépendait de quand le cache se
// vidait)
const postesMemos = new WeakMap(), zonesMemos = new WeakMap();
export function postesDe(state, id, v = null) {
  const def = tacheDef(id);
  if (!def) return [];
  const L = lieuxDuVillage(state);
  // (I5a : le poste d'un artisan est celui de son commerce ; I5b : à deux, les deux postes)
  const qui = `${id}:${v && Number.isInteger(v.maison) ? v.maison : '-'}:${v && estTacheCommerce(id) ? `${v.id}/${secondDe(commerceDuVillageois(state, v.id)) || ''}` : ''}`;
  const sig = `${qui}:${signatureTaches(state, def.lieu)}`;
  let postesMemo = postesMemos.get(state);
  if (!postesMemo) postesMemos.set(state, (postesMemo = new Map()));
  const m = postesMemo.get(sig);
  if (m && m.L === L) return m.postes;
  // (le perf, niveau 3 : sur l'île, les postes du bûcheron, du carrier, du faucheur ne changent pas pour un arbre
  // abattu, un rocher cassé, une touffe fauchée loin de sa maison : ils sont gardés, voir postesDeLaZone)
  const ile = !sansZones && ZONES.has(def.lieu) && estPartieIle(state) ? ileDeLaPartie(state) : null;
  let zones = null, cleZone = null;
  if (ile) {
    zones = zonesMemos.get(state);
    if (!zones) zonesMemos.set(state, (zones = new Map()));
    cleZone = `${qui}:${signatureDeLaZone(state, def.lieu, ile)}`;
    const z = zones.get(cleZone);
    if (z && z.L === L && z.ile === ile && zoneIntacte(state, def.lieu, ile, z, L.W, origineDe(state, v, L))) {
      if (postesMemo.size > 512) postesMemo.clear();
      postesMemo.set(sig, { L, postes: z.postes });
      gardesAutour += 1;
      return z.postes;
    }
  }
  rayonDesCibles = Infinity;
  const postes = calculerPostes(state, id, v, def, L);
  // (une entrée par tâche et par maison, pour un grand village)
  if (postesMemo.size > 512) postesMemo.clear();
  postesMemo.set(sig, { L, postes });
  if (ile) {
    if (zones.size > 512) zones.clear();
    zones.set(cleZone, { L, ile, postes, rayon: rayonDesCibles, ...etatDeLaZone(state, def.lieu, ile) });
  }
  return postes;
}

/* ---------- le perf, niveau 3 : les postes de l'île gardés autour de la maison ----------
   Le bûcheron, le carrier et le faucheur de l'île cherchent leurs cibles à `rayon` cases de leur maison (ciblesDe :
   RAYON, ou deux fois plus, puis encore, s'il n'y trouve rien). Leur signature (signatureTaches) change à chaque arbre
   abattu, chaque coup donné, chaque touffe fauchée, n'importe où sur l'île : tous refaisaient leurs postes. Gardés avec
   ce qu'ils ont lu (la version de l'île, les pièces entamées, les touffes fauchées), ils ne sont refaits que si l'une
   de ces choses a changé à `rayon` + MARGE cases (une pièce de plusieurs cases, son pied à côté : la marge) :
     - l'île : son journal des cases changées (ile/vie.js casesChangeesDepuis) ; trop ancien, ils sont refaits ;
     - les pièces entamées (state.monde.pris : un coup, une pièce abattue) : leur identifiant dit où elles sont ;
     - les touffes fauchées (outils.herbes, « x,y » en px) : on n'y ajoute que dans la journée (elles repoussent la
       nuit, et le jour est dans la signature) ; une liste qui a changé autrement les fait refaire.
   Le reste de leur signature (le jour, les blocs, les stations, les bêtes…, les outils du joueur : le niveau de la
   pioche) doit être le même. Les mêmes postes que s'ils étaient refaits : les empreintes du protocole le vérifient. */
const ZONES = new Set(['arbre', 'rocher', 'herbe']);
const MARGE = 8;
// (les tests : sansZones, les postes refaits comme avant ; → combien de fois ils ont été gardés depuis le dernier appel)
let sansZones = false, gardesAutour = 0;
export function reglerPostes({ sansZones: sans = false } = {}) {
  sansZones = !!sans;
  const n = gardesAutour;
  gardesAutour = 0;
  return n;
}
function signatureDeLaZone(state, lieu, ile) {
  const O = state.outils || {};
  let outils = '';
  for (const k in O) if (typeof O[k] !== 'object') outils += `${k}=${O[k]};`;
  return `${signatureTaches(state, 'commun')}:${lieu}:${numeroDeLIle(ile)}:${outils}`;
}
function etatDeLaZone(state, lieu, ile) {
  const e = { version: ile.version || 0 };
  if (lieu === 'herbe') {
    const h = (state.outils && state.outils.herbes) || {}, k = Object.keys(h);
    e.herbes = k.length;
    e.derniere = k.length ? k[k.length - 1] : null;
  } else e.pris = new Map(Object.entries((state.monde && state.monde.pris) || {}));
  return e;
}
function zoneIntacte(state, lieu, ile, z, W, o) {
  if (z.rayon === Infinity) return false;
  const ox = o % W, oy = Math.floor(o / W), loin = z.rayon + MARGE;
  const pres = (x, y) => Math.max(Math.abs(x - ox), Math.abs(y - oy)) <= loin;
  const cases = casesChangeesDepuis(ile, z.version);
  if (!cases) return false;
  for (const i of cases) if (pres(i % ile.n, Math.floor(i / ile.n))) return false;
  if (lieu === 'herbe') {
    const h = (state.outils && state.outils.herbes) || {}, k = Object.keys(h);
    if (k.length < z.herbes || (z.herbes && k[z.herbes - 1] !== z.derniere)) return false;
    for (let j = z.herbes; j < k.length; j++) {
      const [x, y] = k[j].split(',').map(Number);
      if (!Number.isFinite(x) || !Number.isFinite(y) || pres(Math.floor(x / 16), Math.floor((y - 1) / 16))) return false;
    }
  } else {
    const P = (state.monde && state.monde.pris) || {};
    const loinDe = (id) => { const lu = lireIdMonde(id); return !!lu && !pres(lu.X, lu.Y); };
    let n = 0;
    for (const id in P) { n++; if (z.pris.get(id) !== P[id] && !loinDe(id)) return false; }
    if (n !== z.pris.size) for (const id of z.pris.keys()) if (!(id in P) && !loinDe(id)) return false;
  }
  // (rien n'a changé près de sa maison : ses postes valent pour l'état d'aujourd'hui)
  Object.assign(z, etatDeLaZone(state, lieu, ile));
  return true;
}

/* ---------- fiche I8b : les machines, la tournée en volume ---------- */

// Les machines que sert « Conduire les machines » : [{ sorte ('chaine', 'moulin', 'four'), case (son bloc), chaine?
// (etatChaine), dedans?, libre? (une case libre de sa pièce) }] : les chaînes de production prêtes, la meule du Moulin
// bâti, les fours posés (la station four bâtie).
export function machinesDeLaFerme(state) {
  const out = [], B = state.blocs || {}, S = state.stations || {};
  for (const c of chaines(state)) if (c.ok) out.push({ sorte: 'chaine', case: c.case, chaine: c });
  const pieces = (S.moulin && S.moulin.construit) || (S.four && S.four.construit) ? piecesCloses(state) : [];
  const couvertes = pieces.length ? casesCouvertes(state) : null;
  const dansPiece = (t) => {
    const p = pieces.find((x) => x.cases.includes(t));
    if (!p) return null;
    const dedans = new Set(p.cases);
    return (q) => dedans.has(q) && B[q] === undefined && !couvertes.has(q) && !p.paillasses.includes(q);
  };
  for (const [k, sorte] of Object.entries(B)) {
    const t = Number(k);
    if (sorte === 'meule' && S.moulin && S.moulin.construit) { const f = dansPiece(t); out.push({ sorte: 'moulin', case: t, ...(f ? { dedans: true, libre: f } : {}) }); }
    if (sorte === 'four' && S.four && S.four.construit) { const f = dansPiece(t); out.push({ sorte: 'four', case: t, ...(f ? { dedans: true, libre: f } : {}) }); }
  }
  return out;
}

// Les parcelles dont s'occupe un villageois aux champs : celles du potager et celles de la Serre bâtie.
function parcellesDesChamps(state) {
  return [...((state.potager && state.potager.parcelles) || []), ...serrePlots(state)].filter((p) => Number.isInteger(p.case));
}

// Les postes de la Serre : au plus quatre cases libres de sa pièce, chacune à côté d'une parcelle (tourné vers elle) ;
// toute labourée, il se tient dans le passage, derrière la porte.
function postesDeLaSerre(state, W) {
  const terres = new Set(parcellesDesChamps(state).map((p) => p.case)), siennes = serrePlots(state).map((p) => p.case);
  const piece = siennes.length ? piecesCloses(state).find((p) => p.cases.includes(siennes[0])) : null;
  if (!piece) return [];
  const B = state.blocs || {}, couvertes = casesCouvertes(state), l = [];
  for (const t of piece.cases) {
    if (l.length >= 4) break;
    if (terres.has(t) || B[t] !== undefined || couvertes.has(t)) continue;
    const c = [t - W, t - 1, t + 1, t + W].find((q) => siennes.includes(q));
    if (c !== undefined) l.push({ case: t, vers: c, dedans: true });
  }
  return l;
}

function calculerPostes(state, id, v, def, L) {
  const W = L.W, o = origineDe(state, v, L);
  const proche = (l) => l.sort((a, b) => distance(W, a.case, o) - distance(W, b.case, o) || a.case - b.case);
  const vers = (l) => proche(l.map((q) => ({ case: q.case, vers: q.vers })));
  switch (def.lieu) {
    // (les parcelles du potager, puis celles de la Serre)
    case 'champs': return [...vers(L.voir.jardin), ...proche(postesDeLaSerre(state, W))];
    case 'betes': return (state.poulailler && state.poulailler.poules > 0) || (state.paturage && (state.paturage.moutons || []).length + (state.paturage.vaches || []).length > 0) ? vers(L.voir.betes) : [];
    case 'verger': {
      const l = [];
      const pris = new Set();
      const cibles = [...((state.verger && state.verger.arbres) || []).filter((t) => Number.isInteger(t.case)).map((t) => t.case), ...ruchesPosees(state)];
      for (const c of cibles) {
        const p = [c + W, c - 1, c + 1, c - W].find((t) => L.libre(t) && !pris.has(t));
        if (p !== undefined) { pris.add(p); l.push({ case: p, vers: c }); }
      }
      return proche(l);
    }
    case 'arbre': case 'rocher': case 'herbe': case 'cueillette': case 'rive': {
      const cibles = ciblesDe(state, id, L, o), l = [], pris = new Set();
      for (const c of cibles) {
        if (l.length >= 10) break;
        let p = null;
        if (def.lieu === 'rive') {
          // (sur la rive, au-dessus de l'eau (le sable de la berge passé), tourné vers elle)
          const t = [c.case - W, c.case - 2 * W, c.case - 3 * W].find((q) => L.libre(q));
          p = t !== undefined ? { case: t, vers: c.case } : null;
        } else if (def.lieu !== 'cueillette') {
          for (const q of desCotes(L, c.cases)) if (!pris.has(q.case)) { pris.add(q.case); l.push(q); }
          continue;
        } else p = aCote(L, c.cases, false);
        if (p && !pris.has(p.case)) { pris.add(p.case); l.push(p); }
      }
      return l;
    }
    case 'cuisine': {
      const B = state.blocs || {}, S = state.stations || {};
      // (fiche I3e : la cuisine du village, ses seuls blocs, deux postes chacun : on y cuisine à deux)
      const village = cuisineDuVillage(state), siens = village ? new Set(cuisinesDuVillage(state).map((c) => c.case)) : null;
      const sortes = [S.cuisine && S.cuisine.construit ? 'cuisiniere' : null, S.four && S.four.construit ? 'four' : null].filter(Boolean);
      const couvertes = casesCouvertes(state), l = [];
      for (const p of piecesCloses(state)) {
        const dedans = new Set(p.cases);
        for (const t of p.cases) {
          if (!sortes.includes(B[t]) || (siens && !siens.has(t))) continue;
          const cases = [t, ...[...couvertes].filter(([, a]) => a === t).map(([j]) => j)];
          const libre = (q) => dedans.has(q) && B[q] === undefined && !couvertes.has(q) && !p.paillasses.includes(q);
          const qs = cases.map((c) => c + W).concat(cases.map((c) => c - 1), cases.map((c) => c + 1)).filter(libre);
          for (const q of [...new Set(qs)].slice(0, siens ? 2 : 1)) l.push({ case: q, vers: t, dedans: true });
        }
      }
      return proche(l);
    }
    // (fiche I5a : l'artisan, devant l'établi de son commerce, dans la pièce)
    case 'commerce': return postesCommerce(state, v);
    case 'machine': {
      // (fiche I8b : devant chaque machine qu'il sert : l'entonnoir d'une chaîne prête, la meule du Moulin, le four)
      const l = [], pris = new Set();
      for (const m of machinesDeLaFerme(state)) {
        const q = [m.case + W, m.case - W, m.case - 1, m.case + 1].find((t) => !pris.has(t) && (m.dedans ? m.libre(t) : L.libre(t)));
        if (q !== undefined) { pris.add(q); l.push({ case: q, vers: m.case, ...(m.dedans ? { dedans: true } : {}) }); }
      }
      return proche(l);
    }
    case 'fantome': {
      // (F23 lot E : à côté de chaque plan fantôme, tourné vers lui)
      const l = [], pris = new Set();
      for (const t of Object.keys(state.fantomes || {}).map(Number)) {
        const q = [t + W, t - 1, t + 1, t - W].find((x) => !pris.has(x) && L.libre(x) && !(state.fantomes || {})[x]);
        if (q !== undefined) { pris.add(q); l.push({ case: q, vers: t }); }
      }
      return proche(l);
    }
    default: return [];
  }
}

// Un appui long sur la case `t` de la carte (« confier à… ») : les tâches dont c'est un poste ou une cible ([ids],
// dans l'ordre de la fiche ; [] : rien à confier ici). Un arbre, un rocher, l'eau d'un étang, une touffe d'herbe
// haute, un arbre fruitier ou une ruche, la cuisinière ou le four, le poulailler et l'étable (leurs pièces, leurs
// enclos), un buisson ; une parcelle (son appui long ouvre déjà sa zone : les champs passent par la fiche).
const arbresMemo = new WeakMap();
export function tachesDuPoste(state, t) {
  if (!Number.isInteger(t)) return [];
  const T = farmTerrain(state), W = T.LARGEUR, B = state.blocs || {}, out = new Set();
  let parCase = arbresMemo.get(T);
  if (!parCase) {
    parCase = new Map();
    for (const [k, cases] of Object.entries(T.ARBRES || {})) for (const c of cases) parCase.set(c, 'bois');
    for (const [k, cases] of Object.entries(T.ROCHERS || {})) for (const c of cases) parCase.set(c, 'pierre');
    arbresMemo.set(T, parCase);
  }
  if (parCase.has(t)) out.add(parCase.get(t));
  if (foretArbres(state).some((a) => a.case === t)) out.add('bois');
  if (eauxDeLaFerme(T).some((e) => e.cases.has(t))) out.add('peche');
  // (l'île : sa pièce (un arbre, un rocher, comme le joueur les prend), un lac ou la mer)
  const ile = ileDeLaPartie(state);
  if (ile) {
    const p = pieceDeLaCase(ile, state.carte && state.carte.graine, t), lu = p && lireIdMonde(idObjetMonde(p.nom, p.x, p.y));
    if (lu && regleGeste(lu.regle, 'couper')) out.add('bois');
    if (lu && regleGeste(lu.regle, 'casser')) out.add('pierre');
    if (['lac', 'mer'].includes(biomeDeLaCase(state, t))) out.add('peche');
  }
  if ((T.HERBES || {})[t]) out.add('fauchage');
  if ((state.fantomes || {})[t]) out.add('batir');
  const couvertes = casesCouvertes(state), b = B[couvertes.has(t) ? couvertes.get(t) : t];
  if (((state.verger && state.verger.arbres) || []).some((a) => a.case === t) || b === DATA.RUCHE.OBJET) out.add('verger');
  if (b === 'cuisiniere' || b === 'four') out.add('cuisine');
  // (fiche I8b : un bloc d'une chaîne de production, la meule, le four : les machines)
  if (b === 'meule' || b === 'four' || chaines(state).some((c) => c.case === t || c.reservoir === t || c.outils.includes(t) || c.convoyeurs.includes(t))) out.add('chaine');
  if (b === 'nichoir' || b === 'mangeoire' || b === 'barriere') out.add('betes');
  else for (const p of piecesCloses(state)) if (p.cases.includes(t) && p.cases.some((c) => B[c] === 'nichoir' || B[c] === 'mangeoire')) out.add('betes');
  if ((T.BUISSONS || []).some(([x, y, w, h]) => (t % W) >= x && (t % W) < x + w && Math.floor(t / W) <= y && Math.floor(t / W) > y - h)) out.add('cueillette');
  return listeTaches().filter((id) => out.has(id));
}

/* ---------- ce qui manque ---------- */

// Ce qui manque au villageois `v` pour la tâche `id` : null (rien : il peut s'y mettre), ou la raison, un texte.
export function tacheManque(state, v, id) {
  const def = tacheDef(id);
  if (!def) return 'Tâche inconnue.';
  // (l'île : son salaire d'hier pas payé, il ne travaille pas ; docs/jeu.md E11)
  if (v && v.impaye) return `Pas payé hier : il reprend quand tu auras ${v.impaye} pièces pour son salaire.`;
  if (def.outil && (!v || v.outil !== def.outil)) {
    const d = toolDef(def.outil), une = d && d.ARTICLE === 'un' ? 'le' : 'la';
    return hasTool(state, def.outil)
      ? `Il lui faut ${unOutil(def.outil)} : donne-lui ${une} tienne (« Donner un outil »).`
      : `Il lui faut ${unOutil(def.outil)} : fabrique-${une} à l'Atelier, puis donne-${une}-lui.`;
  }
  if (!postesDe(state, id, v).length) return def.SANS || 'Pas de poste pour cette tâche.';
  return null;
}

// Ce qui manque, dit par lui (sa bulle) : « il me faut une hache. », ou ce que dit la fiche ; '' : rien.
export function manqueDit(state, v) {
  const def = v && tacheDef(v.tache);
  if (!def || !tacheAttente(state, v)) return '';
  if (def.outil && v.outil !== def.outil) return `il me faut ${unOutil(def.outil)}.`;
  const s = def.SANS || '';
  return s ? s[0].toLowerCase() + s.slice(1) : '';
}

// La refonte des bulles, lot B : qui a besoin de quoi, pour la bulle de besoin de la carte : { [id]: { icone, texte } }.
// Sa tâche attend (impayé : VILLAGE.SOCIAL.BESOIN.impaye ; l'outil qui manque : l'icône de l'outil ; sans poste :
// BESOIN.poste), sinon il a faim (BESOIN.faim). Rien pour un villageois qui n'en a pas besoin.
export function besoinsDesVillageois(state) {
  const B = (DATA.VILLAGE.SOCIAL || {}).BESOIN || {}, out = {};
  const sansCoffre = !listeCoffres(state).some((k) => !k.construction);
  for (const v of villageoisDe(state)) {
    if (v.accueil) continue;
    const def = tacheDef(v.tache);
    if (def && tacheAttente(state, v)) {
      const outil = def.outil && v.outil !== def.outil ? toolDef(def.outil) : null;
      const icone = v.impaye ? B.impaye : outil ? outil.ICONE : B.poste || def.icone;
      const dit = manqueDit(state, v);
      const texte = v.impaye ? `Pas payé hier : il me faut ${v.impaye} pièces.` : dit ? dit[0].toUpperCase() + dit.slice(1) : '';
      if (icone) out[v.id] = { icone, texte };
    } else if (humeurVillageois(v) === 'faim' && B.faim) out[v.id] = { icone: B.faim, texte: "J'ai faim." };
    // (il travaille, mais l'île n'a aucun coffre où vider son sac : ce qu'il rapporte reste en tas par terre, viderAuCoffre)
    else if (B.coffre && sansCoffre && def && travailleAujourdhui(state, v)) out[v.id] = { icone: B.coffre, texte: 'Pas de coffre où ranger ce que je rapporte : je le laisse en tas par terre.' };
  }
  return out;
}

// Sa tâche attend-elle ? null (il travaille aujourd'hui, ou n'a pas de tâche), ou la raison. (Gardé tant que rien ne
// change : sa tâche, son outil, sa maison, ce qu'il porte, signatureTaches.)
const attenteMemo = new Map();
export function tacheAttente(state, v) {
  if (!v || !tacheDef(v.tache)) return null;
  const cle = `${v.impaye || 0}:${v.tache}:${v.outil || ''}:${v.maison ?? ''}:${hasTool(state, tacheDef(v.tache).outil || 'houe') ? 1 : 0}:${signatureTaches(state, tacheDef(v.tache).lieu)}`;
  const m = attenteMemo.get(v.id);
  if (m && m.cle === cle && m.s === state) return m.r;
  const r = tacheManque(state, v, v.tache);
  if (attenteMemo.size > 200) attenteMemo.clear();
  attenteMemo.set(v.id, { cle, r, s: state });
  return r;
}

// Travaille-t-il aujourd'hui ? (une tâche, rien ne lui manque, pas au repos, il est chez lui sur l'île)
// (fiche I8a : envoyé au chantier du village, il y travaille à la place de sa tâche, projets-village.js auChantier)
export function travailleAujourdhui(state, v) {
  return !!v && !!tacheDef(v.tache) && !v.repos && !v.accueil && !tacheAttente(state, v) && !auChantier(state, v);
}

// Les tâches pour la fiche du villageois `id` : [{ id, nom, icone, outil, donne, manque (null ou la raison), prise
// (les prénoms de ceux qui l'ont déjà), choisie }].
export function tachesPour(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return [];
  const V = villageoisDe(state);
  return listeTaches().map((t) => {
    const d = tacheDef(t);
    // (fiche I3e : la cuisine du village a son nom et ce qu'elle donne)
    const village = t === 'cuisine' && cuisineDuVillage(state), CU = ((DATA.VILLAGE.GARDE_MANGER || {}).CUISINE) || {};
    return {
      id: t, nom: village ? CU.NOM || d.nom : d.nom, icone: d.icone, outil: d.outil || null, donne: village ? 'des plats pour le garde-manger commun, avec ce qu\'il contient' : d.donne || '', actions: parService(),
      manque: tacheManque(state, v, t), choisie: v.tache === t, prise: V.filter((x) => x !== v && x.tache === t).map((x) => x.prenom),
    };
  });
}

/* ---------- attribuer, les outils ---------- */

// Le joueur confie la tâche `tache` (TACHES.LISTE ; null : plus de tâche) au villageois `id`. → { ok, tache, manque }.
export function attribuer(state, id, tache) {
  const v = trouverVillageois(state, id);
  if (!v) return fail('Villageois inconnu.');
  if (tache !== null && tache !== '' && !tacheDef(tache)) return fail('Tâche inconnue.');
  // (I6b : les enfants ne travaillent pas, ils jouent sur la place)
  if (v.enfant && tache) return fail('Les enfants ne travaillent pas : ils jouent sur la place.');
  // (fiche I5a : l'artisan tient son commerce, et la tâche d'un commerce vient avec son ouverture)
  const sien = commerceDuVillageois(state, v.id);
  if (sien && tache !== sien.sorte) return fail(`${v.prenom} tient son commerce : c'est sa tâche.`);
  if (!sien && estTacheCommerce(tache)) return fail('On ne la confie pas : elle vient avec l\'ouverture du commerce, sur sa fiche.');
  const avant = v.tache || null;
  v.tache = tache || null;
  // (I9e : la tâche d'avant et le prénom, pour le journal du monde : qui a changé quoi)
  return { ok: true, tache: v.tache, avant, prenom: v.prenom, manque: v.tache ? tacheManque(state, v, v.tache) : null };
}

const outilsJoueur = (state) => {
  if (!objet(state.outils)) state.outils = { hache: false, pioche: false, canne: false, choisi: 'houe' };
  return state.outils;
};

// Le joueur donne son outil `outil` (hache, pioche, faux, canne) au villageois `id`, qui le garde (il quitte la
// barre d'outils du joueur). Celui que le villageois tenait revient au joueur. → { ok, outil } ou un refus.
export function donnerOutil(state, id, outil) {
  const v = trouverVillageois(state, id);
  if (!v) return fail('Villageois inconnu.');
  if (!outilsDesTaches().includes(outil)) return fail('Ce n\'est pas un outil de travail.');
  if (v.outil === outil) return fail(`Il a déjà ${unOutil(outil)}.`);
  if (!hasTool(state, outil)) return fail(`Tu n'as pas de ${nomOutil(outil)} : fabrique-la à l'Atelier.`);
  if (v.outil && hasTool(state, v.outil)) return fail(`Reprends-lui d'abord sa ${nomOutil(v.outil)} : tu en as déjà une.`);
  const o = outilsJoueur(state);
  if (v.outil) o[v.outil] = true;
  o[outil] = false;
  if (o.choisi === outil) o.choisi = 'houe';
  v.outil = outil;
  return { ok: true, outil };
}

// Le joueur reprend l'outil du villageois `id`. → { ok, outil } ou un refus (il n'en a pas, le joueur en a déjà un).
export function reprendreOutil(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return fail('Villageois inconnu.');
  if (!v.outil) return fail('Il n\'a pas d\'outil.');
  if (hasTool(state, v.outil)) return fail(`Tu as déjà ${unOutil(v.outil)}.`);
  const outil = v.outil;
  outilsJoueur(state)[outil] = true;
  v.outil = null;
  return { ok: true, outil };
}

/* ---------- le travail : une action ---------- */

// Ce que la ferme a en stock (l'inventaire, le blé du Silo compris) : { objet: n }.
function stock(state) {
  const s = inventoryCounts(state);
  if (state.silo) s[DATA.SILO.ITEM] = wheatTotal(state);
  return s;
}

// Le villageois dont travailler fait l'action en cours (commeLeJoueur y lit ses compétences), ou null.
let travailleur = null;

// Les préparations en double du maître (competences.js preparationEnDouble) gardent leur compte chez le villageois.
function suitesDuVillageois(v, c) {
  if (objet(c.suites)) competencesDe(v).suites = { ...c.suites };
}

// `fn` comme le joueur le ferait, l'outil `outil` en main, sans rien lui coûter : ses gestes du jour (F20), son expérience et ses
// objectifs du jour sont remis comme avant (le travail est celui du villageois). → le résultat de fn, avec `produit`
// ({ objet: n } : ce qui est entré au coffre) et (I3d) `utilise` ({ objet: n } : ce qui en est sorti pour le travail :
// les ingrédients d'une préparation, la graine ressemée, le blé des poules, ce que la tournée vend).
function commeLeJoueur(state, outil, fn) {
  const gestes = state.gestes;
  // (F20 : ses compétences à lui, une copie : les gestes du joueur n'y comptent pas, un villageois gagne ses points à
  // chaque action de son métier, noterAction ; ses niveaux règlent ce que ses gestes donnent : competences.js)
  const competences = state.competences;
  state.competences = travailleur ? { ...JSON.parse(JSON.stringify(competencesDe(travailleur))), auTravail: true } : undefined;
  const apresPrep = () => { if (travailleur && objet(state.competences)) suitesDuVillageois(travailleur, state.competences); };
  const prog = state.progression ? JSON.stringify(state.progression) : null;
  const faits = state.objectifs && objet(state.objectifs.faits) ? { ...state.objectifs.faits } : null;
  const avait = outil ? hasTool(state, outil) : true;
  if (!avait) outilsJoueur(state)[outil] = true;
  const avant = stock(state);
  delete state.gestes; // (des gestes neufs, jetés après : ceux du joueur ne bougent pas)
  // (F14 : l'effet du plat du joueur n'est pas le sien)
  const effet = state.effetPlat;
  delete state.effetPlat;
  let r;
  try {
    // (ses gestes ne sont pas ceux du joueur : rien au journal de la partie, journal.js)
    r = enSilence(fn);
    apresPrep();
  } finally {
    if (competences === undefined) delete state.competences;
    else state.competences = competences;
    if (effet) state.effetPlat = effet;
    if (gestes === undefined) delete state.gestes;
    else state.gestes = gestes;
    if (prog) state.progression = JSON.parse(prog);
    if (faits) state.objectifs.faits = faits;
    if (!avait) state.outils[outil] = false;
  }
  if (!r || !r.ok) return r || fail('Rien à faire.');
  const apres = stock(state), produit = {}, utilise = {};
  for (const [k, n] of Object.entries(apres)) if (n > (avant[k] || 0)) produit[k] = n - (avant[k] || 0);
  for (const [k, n] of Object.entries(avant)) if (n > (apres[k] || 0)) utilise[k] = n - (apres[k] || 0);
  return { ...r, produit: { ...produit, ...(r.produit || {}) }, utilise };
}

// La cible la plus proche de la case `pres` parmi `l` ([{ case }]).
function laPlusProche(W, l, pres) {
  if (!Number.isInteger(pres)) return l[0] || null;
  let m = null;
  for (const x of l) if (!m || distance(W, x.case, pres) < distance(W, m.case, pres)) m = x;
  return m;
}

// Fiche I8b : un tour des machines (la tâche « Conduire les machines »). Pour chaque chaîne prête : il ramasse au
// coffre le tas au bout de son convoyeur (une chaîne au tas plein repart), puis jette dans son entonnoir les
// ingrédients du coffre (verserChaine, comme le joueur) ; au Moulin bâti, il verse jusqu'à MOULIN blés quand il n'en a
// plus guère à moudre (GARDE blés restent pour les semis, et trois nuits de blé pour les poules) ; au four libre, il
// relance la FOURNEE. Ce qu'il verse au Moulin et au four compte à son lancement (la farine, le pain sortent à leur
// heure, comme la cuisine) ; le courant des chaînes et du Moulin (leurs Wh) entre dans son coût. → { ok, produit,
// utilise, courant } ou un refus (rien à faire : tout tourne).
function tourDesMachines(state, def) {
  const produit = {}, utilise = {};
  let courant = 0, fait = 0;
  const ajoute = (r) => {
    if (!r || !r.ok) return;
    fait += 1;
    for (const [k, n] of Object.entries(r.produit || {})) if (n > 0) produit[k] = (produit[k] || 0) + n;
    for (const [k, n] of Object.entries(r.utilise || {})) if (n > 0) utilise[k] = (utilise[k] || 0) + n;
  };
  const O = DATA.CHAINES.OUTILS;
  for (const m of machinesDeLaFerme(state)) {
    if (m.sorte === 'chaine') {
      const c = m.chaine;
      // (vider : le tas au coffre)
      const tas = tasDe(state, c);
      if (tas.length) ajoute(commeLeJoueur(state, null, () => { let n = 0; for (const x of tas) if (ramasserMorceau(state, x.n).ok) n++; return n ? { ok: true } : fail('Rien à ramasser.'); }));
      // (alimenter : de quoi faire la recette, ou remplir le réservoir)
      const avant = c.enStock;
      const r = commeLeJoueur(state, null, () => verserChaine(state, c.case));
      if (r && r.ok) {
        // (le courant de ce qu'il a versé : les cycles qu'il permet, chacun la somme des Wh de ses outils)
        const lot = DATA.RECETTES[c.recette].ingredients.reduce((t, g) => t + g.qte, 0);
        const verse = Object.values(r.versees || {}).reduce((t, n) => t + n, 0);
        const cycles = Math.floor((avant + verse) / lot) - Math.floor(avant / lot);
        courant += cycles * c.sortes.reduce((t, o) => t + O[o].secondes * O[o].whParS, 0);
        ajoute({ ok: true, utilise: r.utilise });
      }
    } else if (m.sorte === 'moulin') {
      if (millPending(state) > 1) continue;
      const poules = state.poulailler ? Math.ceil((state.poulailler.poules || 0) / Math.max(1, DATA.ANIMAUX.poule.poulesParBle)) * 3 : 0;
      const n = Math.min(Math.max(1, Number(def.MOULIN) || 10), Math.floor(wheatTotal(state)) - (Number(def.GARDE) || 0) - poules);
      if (n < 1) continue;
      const r = commeLeJoueur(state, null, () => startMilling(state, n));
      if (r && r.ok) {
        ajoute({ ok: true, utilise: r.utilise, produit: { [recipeOutput('farine')]: n * recipeOutputQty('farine') } });
      }
    } else if (m.sorte === 'four') {
      const rec = def.FOURNEE;
      if (!rec || !DATA.RECETTES[rec] || (state.stations.four && state.stations.four.tache)) continue;
      if (!recipeStatus(state, rec).ok) continue;
      const r = commeLeJoueur(state, null, () => startRecipe(state, rec));
      if (r && r.ok) ajoute({ ok: true, utilise: r.utilise, produit: { [recipeOutput(rec)]: recipeOutputQty(rec) } });
    }
  }
  if (!fait) return fail('Les machines tournent : rien à faire pour l\'instant.');
  return { ok: true, produit, utilise, courant };
}

// Une action de la tâche de `v`, près de la case `pres` (ce qu'il a devant lui à son poste). → { ok, produit } ou un
/* ---------- replanter : le bûcheron et le faucheur (docs/jeu.md § 8) ----------
   Sur l'île, ce qui est coupé ne repousse pas tout seul : le bûcheron replante des arbres, le faucheur de l'herbe, là
   où ils ont coupé (v.replanter : les cases vidées, les REPLANTER dernières), avec les graines que leurs coupes leur
   donnent (une fois sur deux). Ils les gardent dans leur sac au lieu de les déposer au coffre (avecSonSac : garder). Une
   graine en main et une case à replanter : il plante (une action), sinon il coupe ; plus rien à couper, il plante
   autour de sa maison (REPLANTER_RAYON cases) plutôt que de rester les bras croisés. */
const REPLANTER = 40, REPLANTER_RAYON = 6;
const garderMemo = new Map();
// Le villageois de la tâche `tache` garde-t-il la graine `objet` pour la replanter ? Le bûcheron : une graine dont
// sortent des arbres (le gland, la pomme de pin…) ; le faucheur : la graine d'herbe (l'herbe haute en sort).
export function graineAReplanter(tache, objet) {
  if (tache !== 'bois' && tache !== 'fauchage') return false;
  const k = `${tache}:${objet}`;
  if (!garderMemo.has(k)) {
    const p = aPlanter()[objet], cat = catalogue();
    garderMemo.set(k, !!p && (tache === 'fauchage' ? !!p.herbeHaute : p.plantes.length > 0 && p.plantes.every((id) => (cat.parId.get(id) || {}).famille === 'arbre')));
  }
  return garderMemo.get(k);
}
// Le bloc d'une graine de l'île (ATELIER.BLOCS : son objet), pour la planter comme le joueur (blocs.js poserBloc).
const blocDeGraine = (objet) => Object.keys(DATA.ATELIER.BLOCS).find((k) => DATA.ATELIER.BLOCS[k].objet === objet && (DATA.ATELIER.BLOCS[k].ileGraine || DATA.ATELIER.BLOCS[k].semis)) || null;

// Une case vidée par le villageois `v` (un arbre abattu, une touffe fauchée) : à replanter.
function aReplanter(v, t) {
  if (!Number.isInteger(t)) return;
  const L = Array.isArray(v.replanter) ? v.replanter.filter((x) => x !== t) : [];
  L.push(t);
  v.replanter = L.slice(-REPLANTER);
}

// Il replante, s'il a une graine de sa tâche et une case où la mettre : celles qu'il a vidées, la plus proche de `pres`
// d'abord ; `autour` (plus rien à couper) : sinon une case libre autour de `o`. → le résultat de la plantation, ou null.
function replanter(state, v, W, pres, o, autour = false) {
  const ile = ileDeLaPartie(state);
  if (!ile) return null;
  const graine = Object.keys(state.inventaire || {}).find((k) => graineAReplanter(v.tache, k) && countSac(state, k) > 0 && blocDeGraine(k));
  if (!graine) return null;
  const sorte = blocDeGraine(graine);
  const libre = (t) => !refusSemis(ile, t) && poseStatus(state, sorte, t).ok;
  const L = (Array.isArray(v.replanter) ? v.replanter : []).filter(libre);
  v.replanter = L;
  let t = laPlusProche(W, L.map((c) => ({ case: c })), pres ?? o);
  if (!t && autour && Number.isInteger(o)) {
    const ox = o % W, oy = Math.floor(o / W), proches = [];
    for (let dy = -REPLANTER_RAYON; dy <= REPLANTER_RAYON; dy++) {
      for (let dx = -REPLANTER_RAYON; dx <= REPLANTER_RAYON; dx++) {
        const x = ox + dx, y = oy + dy;
        if ((dx || dy) && x > 0 && y > 0 && x < W - 1 && y < W - 1 && libre(y * W + x)) proches.push({ case: y * W + x });
      }
    }
    t = laPlusProche(W, proches, o);
  }
  if (!t) return null;
  return commeLeJoueur(state, null, () => {
    const r = poserBloc(state, sorte, t.case);
    if (r.ok) v.replanter = v.replanter.filter((x) => x !== t.case);
    return r.ok ? { ...r, replante: t.case } : r;
  });
}

// refus (rien à faire : rien de mûr, plus de poisson…).
function uneAction(state, v, pres) {
  const id = v.tache, def = tacheDef(id);
  // (fiche I5a : un lot à l'établi de son commerce)
  if (def && def.commerce) return lotCommerce(state, v);
  const L = lieuxDuVillage(state), W = L.W, o = origineDe(state, v, L);
  const outil = def.outil || null;
  switch (id) {
    case 'champs': {
      const P = parcellesDesChamps(state);   // (le potager et la Serre)
      const mures = P.filter((p) => p.culture && isMature(p)), soif = puitsPose(state) ? P.filter((p) => p.culture && !p.arrose && !isMature(p)) : [];   // (F6 : il arrose dès qu'un puits existe)
      const semis = objet(v.semis) ? v.semis : (v.semis = {});
      const vides = P.filter((p) => !p.culture && semis[p.case] && seedStock(state, semis[p.case]) > 0);
      const p1 = laPlusProche(W, mures, pres);
      if (p1) {
        const culture = p1.culture;
        return commeLeJoueur(state, null, () => {
          const r = harvestPlot(state, p1, true, true);
          if (!r.ok) return r;
          // (il ne laisse pas de trou derrière lui : il ressème aussitôt la même culture, avec la graine que la récolte
          // vient de lui donner, ou celle de son sac et du coffre ; sans graine, il y reviendra quand il en aura)
          if (!p1.culture && !(seedStock(state, culture) > 0 && plantPlot(state, p1, culture, true).ok)) semis[p1.case] = culture;
          return { ...r, champ: { type: 'recolter', case: p1.case } };
        });
      }
      // (champ : la parcelle et le geste, pour la scène : il y va et le fait, travailPourLaCarte)
      const p2 = laPlusProche(W, soif, pres);
      if (p2) return commeLeJoueur(state, null, () => { const r = waterPlot(state, p2, true); return r.ok ? { ...r, champ: { type: 'arroser', case: p2.case } } : r; });
      const p3 = laPlusProche(W, vides, pres);
      if (p3) return commeLeJoueur(state, null, () => { const r = plantPlot(state, p3, semis[p3.case], true); if (r.ok) delete semis[p3.case]; return r.ok ? { ...r, champ: { type: 'planter', case: p3.case } } : r; });
      return fail('Rien à faire aux champs.');
    }
    case 'betes': {
      const P = state.poulailler, E = state.paturage, a = state.aRamasser || {};
      if (P && P.poules > 0 && hensToFeed(state) > 0 && canFeedHen(state)) return commeLeJoueur(state, null, () => feedAllHens(state));
      // (la paille du coffre au bout d'une botteleuse : il la porte à la mangeoire de l'Étable)
      const paille = remplirMangeoire(state, coffresDePaille(state));
      if (paille > 0) return { ok: true, garde: true, mangeoire: paille };
      if (a.poulailler) return commeLeJoueur(state, null, () => pickUp(state, 'poulailler', true));
      const m = E && (E.moutons || []).find(woolReady);
      if (m) return commeLeJoueur(state, null, () => shear(state, m.id, true));
      if (a.etable) return commeLeJoueur(state, null, () => pickUp(state, 'etable', true));
      return fail('Les bêtes n\'ont besoin de rien.');
    }
    case 'verger': {
      const t = laPlusProche(W, ripeTrees(state).filter((x) => Number.isInteger(x.case)), pres);
      if (t) {
        return commeLeJoueur(state, null, () => {
          const r = harvestTree(state, t.id, true);
          if (r.ok) t.prochaine -= 1;   // (cueilli dans la journée, comme par le joueur : harvestTree compte comme la nuit)
          return r;
        });
      }
      const ru = ruchesARecolter(state)[0];
      if (ru) return commeLeJoueur(state, null, () => recolterRuche(state, ru.ref));
      return fail('Rien n\'est mûr au verger.');
    }
    case 'bois': case 'pierre': case 'fauchage': case 'cueillette': {
      // (sur l'île, le bûcheron et le faucheur replantent d'abord, s'ils ont une graine et une case vidée)
      const ile = estPartieIle(state);
      if (ile && (id === 'bois' || id === 'fauchage')) {
        const r = replanter(state, v, W, pres, o);
        if (r && r.ok) return r;
      }
      const l = ciblesDe(state, id, L, o);
      // (un arbre, un rocher entamé : il le finit d'abord)
      const coups = (k) => (id === 'bois' ? state.outils && state.outils.arbres : id === 'pierre' ? state.outils && state.outils.rochers : null) || {};
      const entame = l.filter((x) => { const k = ile ? etatObjetMonde(state, x.id) : coups()[x.id]; return Number.isFinite(k) && k > 0; });
      const c = laPlusProche(W, entame.length ? entame : l, pres);
      if (!c) {
        // (plus rien à couper : il plante autour de sa maison, s'il a de quoi)
        const r = ile && (id === 'bois' || id === 'fauchage') ? replanter(state, v, W, pres, o, true) : null;
        return r && r.ok ? r : fail('Plus rien à faire ici.');
      }
      // (l'île : les gestes du joueur sur ses pièces, ce qui tombe va droit au coffre ; l'arbre abattu laisse sa case
      // à replanter)
      if (ile && id === 'bois') {
        return commeLeJoueur(state, outil, () => {
          const r = couperMonde(state, c.id);
          if (r.ok && r.tombe) aReplanter(v, c.case);
          return r;
        });
      }
      if (ile && id === 'pierre') return commeLeJoueur(state, outil, () => casserMonde(state, c.id));
      if (id === 'bois') return commeLeJoueur(state, outil, () => chopTree(state, c.id));
      if (id === 'pierre') return commeLeJoueur(state, outil, () => mineRock(state, c.id));
      if (id === 'cueillette') return commeLeJoueur(state, null, () => ramasser(state, c.id));
      return commeLeJoueur(state, outil, () => {
        const r = scytheGrass(state, c.id);
        // (la dernière touffe de la case fauchée : la case est à replanter)
        if (r.ok && ile && (!Array.isArray(c.ids) || c.ids.length <= 1)) aReplanter(v, c.case);
        // (une botteleuse posée : la fibre devient de la paille, comme quand le joueur la verse ; celle qu'un coffre
        // alimente, il y dépose ses fibres en vidant son sac : apporterAuxMachines)
        if (r.ok) for (const b of botteleuses(state)) if (b.ok && b.entree === null && verserFibres(state, b.case).pleine) sortirBotte(state, b.case);
        return r;
      });
    }
    case 'peche': {
      // (l'île : le lac ou la mer de la rive la plus proche d'abord ; la ferme d'avant : l'étang, la mare)
      const eaux = new Set(estPartieIle(state) ? ciblesDe(state, id, L, o).sort((a, b) => distance(W, a.case, pres ?? o) - distance(W, b.case, pres ?? o)).map((e) => e.eau) : eauxDeLaFerme(farmTerrain(state)).map((e) => e.eau));
      const ordre = [...eaux, 'etang', 'mare'].filter((e, k, t) => t.indexOf(e) === k && eaux.has(e) && fishLeft(state, e) > 0);
      if (!ordre.length) return fail('Le poisson se fait rare aujourd\'hui.');
      return commeLeJoueur(state, outil, () => castLine(state, ordre[0]));
    }
    case 'cuisine': {
      // (fiche I3e : la cuisine du village — un plat du garde-manger commun, rangé au garde-manger)
      if (cuisineDuVillage(state)) return platDuVillage(state, travailleur);
      const r0 = (def.RECETTES || []).find((rec) => DATA.RECETTES[rec] && recipeStatus(state, rec).ok);
      if (!r0) return fail('Il n\'y a pas de quoi cuisiner.');
      const r = commeLeJoueur(state, null, () => startRecipe(state, r0));
      // (le plat sortira de la cuisinière ou du four à son heure : on le compte au lancement)
      if (r.ok) r.produit = { [recipeOutput(r0)]: recipeOutputQty(r0) };
      return r;
    }
    case 'chaine': return tourDesMachines(state, def);
    case 'batir': {
      // (F23 lot E : le plan le plus proche dont le matériau est dans son sac ou les coffres à portée du plan ; son sac
      // est son inventaire ici, jamais celui du joueur)
      const t = fantomesPrets(state, pres ?? o, W)[0];
      if (t === undefined) return fail(Object.keys(state.fantomes || {}).length ? 'Les plans attendent leurs matériaux dans un coffre proche.' : 'Il n\'y a pas de plan à bâtir.');
      return commeLeJoueur(state, null, () => batirFantome(state, t));
    }
    default: return fail('Tâche inconnue.');
  }
}

/* ---------- la journée de travail ---------- */

// Sa journée de travail (v.travail), remise à zéro un autre jour.
function travailDe(state, v) {
  const j = jourDe(state);
  if (!objet(v.travail) || v.travail.jour !== j) v.travail = { jour: j, tache: v.tache || null, actions: 0, gestes: 0, produit: {}, utilise: {}, essai: 0 };
  v.travail.tache = v.tache || null;
  // (une journée commencée avant F20 : toutes ses actions coûtaient)
  if (!Number.isFinite(v.travail.gestes)) v.travail.gestes = Number(v.travail.actions) || 0;
  return v.travail;
}

// Ses créneaux de travail d'aujourd'hui (villageois-journee.js) : [[de, a]], et leur durée.
// (perf, niveau 1 : relevés une fois par journée calculée, pas à chaque lecture : la journée est une Map neuve à chaque
// calcul, ses créneaux gardés à côté d'elle)
const heuresMemo = new WeakMap();
function heuresDeTravail(state, v) {
  const J = journeeDuVillage(state);
  let parId = heuresMemo.get(J);
  if (!parId) heuresMemo.set(J, (parId = new Map()));
  let h = parId.get(v.id);
  if (!h) {
    const l = (J.get(v.id) || []).filter((s) => s.etat === 'travail').map((s) => [s.de, s.a, s.lieu]);
    parId.set(v.id, (h = { l, total: l.reduce((t, [de, a]) => t + (a - de), 0) }));
  }
  return h;
}

// I6b : les actions de plus du travail à deux (voir plus haut) : Map(id → n), gardée tant que le jour, les tâches et
// les liens ne changent pas.
let deuxCle = null, deuxMemo = null;
function travailADeux(state) {
  const V = villageoisDe(state), TR = ((DATA.VILLAGE || {}).LIENS || {}).TRAVAIL || {};
  const plus = Math.max(0, Math.floor(Number(TR.ACTIONS) || 0)), palier = Number(TR.PALIER) || 3;
  const cle = JSON.stringify([jourDe(state), plus, palier, liensSignature(state), V.map((v) => [v.id, v.tache || 0, !!v.repos, v.outil || 0, v.accueil || 0])]);
  if (deuxMemo && deuxCle === cle && deuxMemo.s === state) return deuxMemo.m;
  const m = new Map();
  if (plus) {
    const parTache = new Map();
    for (const v of [...V].sort((a, b) => (a.id < b.id ? -1 : 1))) {
      if (!v.tache || v.enfant || !travailleAujourdhui(state, v)) continue;
      if (!parTache.has(v.tache)) parTache.set(v.tache, []);
      parTache.get(v.tache).push(v);
    }
    for (const l of parTache.values()) {
      const pris = new Set();
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
        if (pris.has(l[i].id) || pris.has(l[j].id)) continue;
        const c = connaissance(state, l[i].id, l[j].id);
        if (!c || (c.palier ?? 0) < palier) continue;
        pris.add(l[i].id); pris.add(l[j].id);
        m.set(l[i].id, (m.get(l[i].id) || 0) + plus);
      }
    }
  }
  deuxCle = cle;
  deuxMemo = { s: state, m };
  return m;
}

/* ---------- F20 : deux services par jour, et le repas de midi (docs/jeu.md § 16) ----------
   Un villageois au travail fait deux services de TACHES.ACTIONS actions (une de plus par palier de l'outil de la ferme
   au-dessus du premier, PALIERS), chacun sur la moitié de ses heures de travail. À la mi-journée, il mange
   (villageois.js repasDuMidi : au garde-manger, au réfrigérateur ou à la boîte du village, les plats d'abord) : un plat
   lui donne VILLAGE.CADENCE.PLAT action de plus au second service (et RESTAURANT, le restaurant bâti) ; sans de quoi
   manger à sa faim, il se repose l'après-midi, et sa nuit lui retire CADENCE.FAIM action à chaque service le lendemain
   (v.cadence). Un artisan (ses lots) et la tournée du port (ses voyages) font un seul service et mangent la nuit. Aux
   champs, seuls labourer et arroser comptent (récolter, semer ne coûtent rien) : T.gestes compte les actions qui
   coûtent, T.actions toutes. */

const parService = () => Math.max(1, Math.floor(Number(TA().ACTIONS) || 8));
const GESTES_LIBRES = { champs: ['recolter', 'planter'] };

// Sa tâche se fait-elle en deux services (pas un commerce) ?
export function auxServices(v) {
  const def = tacheDef(v && v.tache);
  return !!def && !def.commerce;
}

// Le repas de midi d'aujourd'hui (villageois.js repasDuMidi), ou null.
export function repasDuJour(state, v) {
  const T = v && v.travail;
  return T && T.jour === jourDe(state) && objet(T.repas) ? T.repas : null;
}

// Ce que le repas `r` ajoute au second service : PLAT (et RESTAURANT) avec un plat ; 0 sans.
export function bonusDuRepas(state, r) {
  return r && r.plat ? bonusDuPlat(state) : 0;
}

// Les actions de ses deux services aujourd'hui : [le matin, l'après-midi] (l'après-midi : 0 avant son repas de midi,
// ou s'il n'a pas mangé à sa faim). Un commerce : [ses lots, 0].
export function servicesDuJour(state, v) {
  const def = tacheDef(v && v.tache);
  if (!def) return [0, 0];
  // (F19 : la cadence d'hier, v.cadence, villageois.js : la faim une de moins ; un artisan, son repas de la nuit ±1)
  const cadence = Number(v.cadence) || 0;
  // (fiche I5a : un artisan fait ses lots, pas plus : ni à deux ni avec une machine)
  if (def.commerce) { const c = commerceDuVillageois(state, v.id); return [c ? Math.max(0, lotsDuJour(c) + cadence) : 0, 0]; }
  // (F12, F20 : l'outil de la ferme à un palier plus haut, une action de plus par service et par palier)
  const P = def.PALIERS, palier = P ? niveauOutil(state, P.outil) : 0;
  const base = parService() + Math.max(0, palier - 1);
  // (la faim d'hier, une action de moins pour la journée, et I6b : le travail à deux, une action de plus par jour à eux
  // deux : au premier service)
  // (F20 : les niveaux d'ACTIONS de la compétence de son métier, au matin : competences.js)
  const savoir = actionsDeCompetence(v, competenceDeLaTache(v.tache));
  const matin = Math.max(0, base + cadence + savoir + (travailADeux(state).get(v.id) || 0));
  const r = repasDuJour(state, v);
  const apres = r && !(r.faim > 0) ? Math.max(0, base + bonusDuRepas(state, r)) : 0;
  return [matin, apres];
}

// Ses actions du jour : celles de ses deux services.
export function actionsDuJour(state, v) {
  const [a, b] = servicesDuJour(state, v);
  return a + b;
}

// La part de ses heures de travail passée à l'heure `h` : { fait, total }.
function avanceeDuTravail(state, v, h) {
  const { l, total } = heuresDeTravail(state, v);
  return { fait: l.reduce((t, [de, a]) => t + Math.max(0, Math.min(h, a) - de), 0), total };
}

// Est-ce l'heure de son repas de midi (la moitié de ses heures de travail passée) ?
function aMidi(state, v, h = clockHours(state)) {
  const { fait, total } = avanceeDuTravail(state, v, h);
  return total > 0 && fait >= total / 2 - 1e-9;
}

// Combien d'actions (qui coûtent) il devrait avoir faites à l'heure `h` : celles de chaque service, à parts égales
// sur sa moitié de ses heures de travail (un service seul : sur toutes).
export function actionsDues(state, v, h = clockHours(state)) {
  const def = tacheDef(v.tache);
  if (!def || !travailleAujourdhui(state, v)) return 0;
  const { fait, total } = avanceeDuTravail(state, v, h);
  if (!(total > 0)) return 0;
  const [s1, s2] = servicesDuJour(state, v);
  const part = (n, f, sur) => Math.min(n, Math.floor((n * f) / sur + 1e-9));
  if (!auxServices(v)) return part(s1, fait, total);
  const moitie = total / 2;
  if (fait < moitie - 1e-9) return part(s1, fait, moitie);
  return s1 + part(s2, fait - moitie, moitie);
}

// Où en est son lot en cours, à l'heure `h` (un artisan : la jauge de la fenêtre du commerce, comme la cuisine et le
// four) : ses lots (un seul service) se font à parts égales sur ses heures de travail. → null (pas de travail
// aujourd'hui), ou { part (0 à 1, la part du lot en cours), fini (ses lots du jour sont faits), auTravail (l'heure est
// dans ses heures de travail : sinon la jauge attend), heures (les heures de travail qu'il reste au lot), reprise (l'heure
// où il s'y remet, hors de ses heures de travail ; null) }.
export function avanceeDuLot(state, v, h = clockHours(state)) {
  const def = tacheDef(v && v.tache);
  if (!def || !travailleAujourdhui(state, v)) return null;
  const { l, total } = heuresDeTravail(state, v);
  const n = servicesDuJour(state, v)[0];
  if (!(total > 0) || !(n > 0)) return null;
  const fait = l.reduce((t, [de, a]) => t + Math.max(0, Math.min(h, a) - de), 0);
  const x = (n * fait) / total;
  if (x >= n - 1e-9) return { part: 1, fini: true, auTravail: false, heures: 0 };
  const part = x - Math.floor(x + 1e-9);
  const suite = l.map(([de]) => de).filter((de) => de > h).sort((p, q) => p - q)[0];
  return { part: Math.max(0, part), fini: false, auTravail: l.some(([de, a]) => h >= de && h < a), heures: ((1 - part) * total) / n, reprise: suite ?? null };
}

// Une action faite : son compte et ce qu'elle a donné.
function noterAction(v, T, r) {
  T.actions += 1;
  // (F20 : un point à la compétence de son métier, competences.js)
  exercer(v, competenceDeLaTache(v.tache, !!(tacheDef(v.tache) || {}).commerce));
  // (F20 : aux champs, récolter et semer ne coûtent rien)
  if (!(r.champ && (GESTES_LIBRES[v.tache] || []).includes(r.champ.type))) T.gestes = (Number(T.gestes) || 0) + 1;
  for (const [k, n] of Object.entries(r.produit || {})) if (n > 0) T.produit[k] = (T.produit[k] || 0) + n;
  // (I3d : ce qu'elle a pris au coffre, que le tableau compte dans son coût : tableau.js)
  if (!objet(T.utilise)) T.utilise = {};
  for (const [k, n] of Object.entries(r.utilise || {})) if (n > 0) T.utilise[k] = (T.utilise[k] || 0) + n;
  // (fiche I8b : le courant que consomment les machines qu'il a servies, en Wh ; le tableau le compte dans son coût)
  if (r.courant > 0) T.courant = (Number(T.courant) || 0) + Math.round(r.courant);
  // (les champs : ce qu'il a fait à quelle parcelle aujourd'hui, « recolter:<case> »… : la carte ne le fait pas refaire au
  // personnage du joueur, et le villageois y fait le geste sous nos yeux ; les CHAMPS_GARDES derniers)
  if (r.champ) {
    if (!Array.isArray(T.champs)) T.champs = [];
    T.champs.push(`${r.champ.type}:${r.champ.case}`);
    T.champsN = (Number(T.champsN) || 0) + 1;
    if (T.champs.length > CHAMPS_GARDES) T.champs.splice(0, T.champs.length - CHAMPS_GARDES);
  }
}
const CHAMPS_GARDES = 60;

/* ---------- F21 lot 2 : le sac du villageois (docs/jeu.md § 16) ----------
   Chacun a son sac (v.sac = { items: { objet: [lots] } }) de RANGEMENT.VILLAGEOIS cases (de RANGEMENT.PILE). Le temps
   de son travail, c'est son inventaire (avecSonSac : state.inventaire, state.porteur ; inventory.js) : ce qu'il produit
   y entre, ce qu'il utilise vient de son sac puis du coffre, jamais du sac du joueur. Il le vide au coffre quand il est plein (inventory.js
   addLot), quand ses actions du jour sont faites, et la nuit ; ce qu'il porte est au joueur : le coffre plein, ce qui
   n'y tient pas tombe au sol devant le coffre (inventory.js poserAuSol : des morceaux à ramasser), son sac se vide toujours. */

// Le sac du villageois `v` (créé s'il manque) : { items }.
export function sacDuVillageois(v) {
  if (!objet(v.sac) || !objet(v.sac.items)) v.sac = { items: {} };
  return v.sac;
}
const casesVillageois = () => (DATA.RANGEMENT && DATA.RANGEMENT.VILLAGEOIS) || 10;

// `fn()` avec le sac de `v` pour inventaire. → son résultat.
function avecSonSac(state, v, fn, ou = null) {
  const sac = sacDuVillageois(v), inv = state.inventaire, porteur = state.porteur;
  state.inventaire = sac.items;
  // (son sac plein, il le vide au coffre le plus proche de son poste, sinon de sa maison : inventory.js addLot)
  const o = Number.isInteger(ou) ? ou : Number.isInteger(v && v.maison) ? v.maison : null;
  // (le bûcheron, le faucheur : les graines qu'il replante restent dans son sac)
  state.porteur = { cases: casesVillageois(), ...(o === null ? {} : { ou: o }), garder: (item) => graineAReplanter(v && v.tache, item) };
  try {
    return fn();
  } finally {
    sac.items = objet(state.inventaire) ? state.inventaire : {};
    state.inventaire = inv;
    if (porteur === undefined) delete state.porteur;
    else state.porteur = porteur;
  }
}

// Il vide son sac au coffre le plus proche de `ou` (sans `ou` : de sa maison), les suivants s'il est plein ; ce qui
// n'y tient pas tombe au pied du coffre (F22). → { coffre: { objet: n }, sol: { objet: n } }.
export function deposerSonSac(state, v, ou = null) {
  // (ce qu'une machine prend va d'abord au coffre qui l'alimente : les fibres du faucheur, chaines.js)
  apporterAuxMachines(state, sacDuVillageois(v).items, (item) => graineAReplanter(v && v.tache, item));
  return viderAuCoffre(state, sacDuVillageois(v).items, Number.isInteger(ou) ? ou : Number.isInteger(v && v.maison) ? v.maison : null, (item) => graineAReplanter(v && v.tache, item));
}

// Il fait ses actions dues jusqu'à `dues` ; une action sans rien à faire se retente ESSAI h plus tard (sauf la
// nuit, qui fait le reste d'un coup : `nuit`). → les actions faites.
function travailler(state, v, dues, nuit = false) {
  const T = travailDe(state, v);
  const maintenant = absoluteHours(state);
  if (!nuit && maintenant < (Number(T.essai) || 0)) return 0;
  let n = 0;
  // (le poste de l'heure : ce qu'il a devant lui)
  let pres = null;
  if (!nuit) {
    const h = clockHours(state);
    const s = (journeeDuVillage(state).get(v.id) || []).find((x) => x.etat === 'travail' && h >= x.de && h < x.a);
    if (s && s.lieu) pres = Number.isInteger(s.lieu.vers) ? s.lieu.vers : s.lieu.case;
  }
  for (let garde = 0; (Number(T.gestes) || 0) < dues && garde < 60; garde++) {
    // (F21 : son sac plein, il le vide au coffre, le reste au pied du coffre)
    if (casesPrises(sacDuVillageois(v).items) >= casesVillageois()) deposerSonSac(state, v, pres);
    travailleur = v;
    let r;
    try {
      r = avecSonSac(state, v, () => uneAction(state, v, pres), pres);
    } finally {
      travailleur = null;
    }
    if (!r || !r.ok) { T.essai = maintenant + Math.max(0.1, Number(TA().ESSAI) || 0.5); break; }
    noterAction(v, T, r);
    // (fiche I3e : ce qui se mange va au garde-manger commun, jusqu'à sa réserve ; le plat de la cuisine du village y est déjà ;
    // un artisan vend ce qu'il fait à son comptoir, rien n'en vient au coffre)
    if (!r.garde && !(tacheDef(v.tache) || {}).commerce) avecSonSac(state, v, () => deposerDuTravail(state, r.produit), pres);
    n++;
  }
  // (F21 : ses actions du jour faites, il vide son sac au coffre)
  if ((Number(T.gestes) || 0) >= actionsDuJour(state, v)) deposerSonSac(state, v, pres);
  return n;
}

const derniers = new WeakMap();   // (la partie → l'heure absolue du dernier passage : avancerTaches, dix fois par heure de jeu au plus)

// À chaque pas de la ferme (energy.js) : chacun fait les actions que l'heure lui doit. Rien le chantier éteint, sans
// villageois au travail, la nuit. → les actions faites.
export function avancerTaches(state) {
  if (!Array.isArray(state.villageois) || !state.villageois.length || nightActive(state)) return 0;
  const t = absoluteHours(state);
  if (t - (derniers.get(state) ?? -Infinity) < 0.1) return 0;
  derniers.set(state, t);
  let n = 0;
  for (const v of villageoisDe(state)) {
    if (!v.tache || !travailleAujourdhui(state, v)) continue;
    const dues = actionsDues(state, v);
    const T = travailDe(state, v);
    if (dues > T.gestes) n += travailler(state, v, dues);
    // (F20 : la moitié de ses heures de travail passée, il mange : villageois.js repasDuMidi)
    if (auxServices(v) && !repasDuJour(state, v) && aMidi(state, v)) T.repas = repasDuMidi(state, v);
  }
  return n;
}

// La nuit (runNight, avant villageoisNuit) : chacun fait ce qui reste de ses ACTIONS (une journée finie avant l'heure,
// la page fermée, l'averse) ; sa journée de travail reste dans v.travail, que la nuit du villageois met dans son
// journal (villageois.js, nuitDe). → { [id]: { tache, actions, produit } } ; null sans tâche.
export function tachesNuit(state) {
  if (!Array.isArray(state.villageois)) return null;
  const out = {};
  const V = villageoisDe(state).filter((v) => v.tache);
  for (const v of V) travailDe(state, v);
  const auTravail = V.filter((v) => travailleAujourdhui(state, v));
  // (F20 : tous font leur premier service, puis mangent à midi s'ils ne l'ont pas fait, puis le second : comme le
  // jour, aucun ne prend tout avant les autres)
  for (const v of auTravail) if (auxServices(v)) travailler(state, v, servicesDuJour(state, v)[0], true);
  for (const v of auTravail) if (auxServices(v) && !repasDuJour(state, v)) v.travail.repas = repasDuMidi(state, v);
  for (const v of auTravail) travailler(state, v, actionsDuJour(state, v), true);
  for (const v of V) out[v.id] = { tache: v.tache, actions: v.travail.actions, produit: { ...v.travail.produit } };
  // (F21 : la nuit, chacun vide son sac au coffre ; le coffre plein, le reste au pied du coffre)
  for (const v of villageoisDe(state)) if (objet(v.sac)) deposerSonSac(state, v);
  return Object.keys(out).length ? out : null;
}

/* ---------- qui fait quoi ---------- */

// La vue d'ensemble : [{ id, prenom, tache (id ou null), nom, icone, outil, etat ('travail', 'attend', 'repos',
// 'libre', et (I8a) 'chantier' : il travaille au chantier du village), chantier (la sorte du projet où il est
// envoyé, ou null), raison (ce qui manque), actions (faites aujourd'hui), sur (ACTIONS), produit }].
export function quiFaitQuoi(state) {
  return villageoisDe(state).map((v) => {
    const def = tacheDef(v.tache), T = objet(v.travail) && v.travail.jour === jourDe(state) ? v.travail : null;
    const raison = def ? tacheAttente(state, v) : null;
    const chantier = auChantier(state, v);
    const etat = aLEcole(state, v) ? 'ecole' : chantier ? 'chantier' : !def ? 'libre' : v.repos ? 'repos' : raison ? 'attend' : 'travail';
    return {
      id: v.id, prenom: v.prenom, genre: v.genre, tache: def ? v.tache : null, nom: def ? def.nom : '', icone: def ? def.icone : '', chantier: v.chantier || null,
      outil: v.outil || null, etat, raison, actions: T ? Number(T.gestes ?? T.actions) || 0 : 0, sur: def ? actionsDuJour(state, v) : 0, produit: T ? { ...T.produit } : {},
    };
  });
}

// Fiche I3e : la cuisine du village fume-t-elle ? Un cuisinier y travaille à cette heure (un créneau de travail de sa
// journée), le jour : la vapeur de la cuisinière (la scène : modèle.cuisineAllumee, js/ui/stage.js).
export function cuisineVillageAllumee(state) {
  if (nightActive(state) || !cuisineDuVillage(state)) return false;
  const h = clockHours(state), J = journeeDuVillage(state);
  return villageoisDe(state).some((v) => v.tache === 'cuisine' && travailleAujourdhui(state, v)
    && (J.get(v.id) || []).some((x) => x.etat === 'travail' && h >= x.de && h < x.a));
}

// Pour la scène : { [id]: { tache, actions, emoji, geste } } (ce qu'il a fait aujourd'hui : la bulle à chaque action
// vue) ; null sans tâche.
// F20 : son repas de midi d'aujourd'hui, pour la carte (il mange, les bras en l'air) : { jour, icone } (l'icône du plat
// mangé, sinon de ce qu'il a mangé), ou null (pas encore mangé, ou rien trouvé à manger).
function repasPourLaCarte(T) {
  const r = T && objet(T.repas) ? T.repas : null;
  if (!r) return null;
  const pris = Object.entries({ ...(r.mange || {}), ...(r.siens || {}) }).filter(([o, n]) => n > 0 && DATA.OBJETS[o]).map(([o]) => o);
  const o = pris.find((x) => DATA.OBJETS[x].plat) || pris[0];
  return o ? { jour: T.jour, icone: DATA.OBJETS[o].icone || '🍴' } : null;
}

export function travailPourLaCarte(state) {
  const out = {};
  for (const v of villageoisDe(state)) {
    const def = tacheDef(v.tache);
    if (!def) continue;
    const T = objet(v.travail) && v.travail.jour === jourDe(state) ? v.travail : null;
    out[v.id] = { tache: v.tache, actions: T ? T.actions : 0, emoji: def.emoji || '', geste: def.geste || 'ramasse', outil: v.outil || null, champs: T && Array.isArray(T.champs) ? T.champs.slice() : [], champsN: T ? Number(T.champsN) || 0 : 0, repas: repasPourLaCarte(T) };
  }
  return Object.keys(out).length ? out : null;
}
