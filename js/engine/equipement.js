import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { addItem, countItem, takeItem } from './inventory.js';
import { farmTerrain } from './terrain.js';
import { clockHours, nightActive } from './clock.js';
import { litDuPrincipal } from './blocs.js';

/* ---------- fiche 11 : l'équipement de la famille ----------

   Chaque membre de la famille a sa fiche (js/ui/fiche-membre.js) et EQUIPEMENT.CASES cases
   d'équipement (data/equipement.json). Une pièce (EQUIPEMENT.PIECES : un objet de l'inventaire,
   fabriqué à l'Atelier) a sa place (la tête, le corps, les mains, les pieds) : un membre ne porte
   qu'une pièce par place, et un enfant seulement celles qui existent en taille enfant. Équiper
   prend la pièce dans l'inventaire ; retirer l'y rend : une pièce portée n'est pas dans
   l'inventaire, elle ne se vend donc pas.

   Ce qu'elle fait (modeste) vaut pour le personnage principal : des gestes de plus à certains
   outils (gestesEquipement, lue par ile/gestes.js gestesMax ; F20), plus loin la nuit dans le grand monde (vueNuitPct, monde-vu.js voirAutour), plus
   vite à pied dans certains biomes (vitessePied). Pour un autre membre, ce qu'il fait de lui-même :
   moins de faim quand il marche (faimMarchePct) et quand il aide (faimAidePct, repas.js).

   Le sac à provisions s'en est allé (F21 : le sac du joueur, ses cases et le coffre, js/engine/rangement.js ; une
   partie qui en portait un le retrouve défait, state.js reparerPartie).

   state.equipement = { membres: { <id>: [pièce | null, …] (CASES cases) }, tente (le récit, lot 8 : vrai si le
   personnage principal porte sa tente, une case à part ; absent : non) } (le jeu en ligne y pose encore le sac d'un
   joueur, state.sacs, le temps d'une commande : temps-monde.js). */

const E = () => DATA.EQUIPEMENT;

export function pieceDef(item) {
  return (E().PIECES && E().PIECES[item]) || null;
}

// Les pièces d'équipement, dans l'ordre des données.
export function piecesEquipement() {
  return Object.keys(E().PIECES || {});
}

export function estEquipement(item) {
  return !!pieceDef(item);
}

export function nouvelEquipement() {
  return { membres: {} };
}

// L'équipement de la partie, réparé s'il le faut (un champ manquant, une case de trop).
export function equipementDe(state) {
  let q = state.equipement;
  if (!q || typeof q !== 'object' || Array.isArray(q)) q = state.equipement = nouvelEquipement();
  if (!q.membres || typeof q.membres !== 'object' || Array.isArray(q.membres)) q.membres = {};
  if (q.tente !== undefined && q.tente !== true) delete q.tente;   // (absente : pas portée)
  return q;
}

/* -- la tente (le récit, lot 8) : une case à part, à côté du sac ; le bivouac : night.js dormirSousTente -- */

// Le personnage principal porte-t-il sa tente ?
export function tentePortee(state) {
  return equipementDe(state).tente === true;
}

// Il prend la tente de l'inventaire dans sa case.
export function poserTente(state) {
  const item = E().TENTE;
  if (tentePortee(state)) return fail('Tu portes déjà ta tente.');
  if (countItem(state, item) < 1) return fail(`Pas de ${DATA.OBJETS[item].nom.toLowerCase()} dans l'inventaire : elle se fabrique à l'Atelier.`);
  takeItem(state, item, 1);
  equipementDe(state).tente = true;
  return { ok: true };
}

// La tente revient dans l'inventaire (pas pendant qu'il dort dessous).
export function retirerTente(state) {
  if (!tentePortee(state)) return fail('Tu ne portes pas de tente.');
  if (state.bivouac) return fail('Tu dors sous ta tente.');
  delete equipementDe(state).tente;
  addItem(state, E().TENTE, 1);
  return { ok: true };
}

function membre(state, id) {
  return ((state.famille && state.famille.membres) || []).find((m) => m.id === id) || null;
}

// Le personnage principal (comme depart.js mainCharacter, sans l'importer : pas de cycle).
function principal(state) {
  const f = state.famille || {};
  const ms = f.membres || [];
  return ms.find((m) => m.id === f.principal) || ms.find((m) => !m.enfant) || ms[0] || null;
}

// Les cases du membre `id` : CASES valeurs (une pièce ou null).
export function casesMembre(state, id) {
  const q = equipementDe(state), n = E().CASES;
  const c = Array.isArray(q.membres[id]) ? q.membres[id] : [];
  return Array.from({ length: n }, (_, k) => (pieceDef(c[k]) ? c[k] : null));
}

// Le couvre-chef que met sur sa tête, sur la carte, la pièce que porte le membre `id` (PIECES[…].carte : un élément
// couvre_chef de assets/personnages/couches.json ; chantier « couches », étape E7), ou null.
export function coiffeCarte(state, id) {
  for (const item of casesMembre(state, id)) {
    const p = item && pieceDef(item);
    if (p && p.place === 'tete' && p.carte) return p.carte;
  }
  return null;
}

// Les pièces que porte le membre `id`.
export function piecesPortees(state, id) {
  return casesMembre(state, id).filter(Boolean);
}

// Le membre `id` porte-t-il `item` ?
export function porte(state, id, item) {
  return piecesPortees(state, id).includes(item);
}

function ecrireCases(state, id, cases) {
  const q = equipementDe(state);
  if (cases.some(Boolean)) q.membres[id] = cases;
  else delete q.membres[id];
}

// Pourquoi le membre ne peut pas porter `item` (un texte), ou '' s'il le peut. `ignorer` : une
// case qu'on remplace (sa place est libre).
export function refusPiece(state, id, item, ignorer = -1) {
  const m = membre(state, id), p = pieceDef(item);
  if (!m) return 'Membre introuvable.';
  if (!p) return 'Ce n\'est pas une pièce d\'équipement.';
  if (m.enfant && !p.enfant) return `${DATA.OBJETS[item].nom} : pas de taille enfant.`;
  const cases = casesMembre(state, id);
  const prise = cases.findIndex((x, k) => k !== ignorer && x && pieceDef(x).place === p.place);
  if (prise >= 0) return cases[prise] === item ? `Il ou elle porte déjà : ${DATA.OBJETS[item].nom.toLowerCase()}.` : `${E().PLACES[p.place]} : déjà ${DATA.OBJETS[cases[prise]].nom.toLowerCase()}.`;
  return '';
}

// Ce qu'on peut mettre au membre `id` dans la case `k` (vide) : [{ item, n, refus }] pour chaque
// pièce de l'inventaire ; refus : '' si elle lui va.
export function choixPieces(state, id, k = -1) {
  return piecesEquipement().filter((item) => countItem(state, item) > 0)
    .map((item) => ({ item, n: countItem(state, item), refus: refusPiece(state, id, item, k) }));
}

// Met `item` (de l'inventaire) au membre `id`, dans la case `k` (la première libre sinon).
export function equiper(state, id, item, k = -1) {
  const p = pieceDef(item);
  if (!p) return fail('Ce n\'est pas une pièce d\'équipement.');
  if (!membre(state, id)) return fail('Membre introuvable.');
  if (countItem(state, item) < 1) return fail(`Plus de ${DATA.OBJETS[item].nom.toLowerCase()} dans l'inventaire.`);
  const cases = casesMembre(state, id);
  const ou = Number.isInteger(k) && k >= 0 && k < cases.length ? k : cases.indexOf(null);
  if (ou < 0) return fail('Ses cases sont pleines : retire d\'abord une pièce.');
  if (cases[ou]) return fail('Cette case est déjà prise : touche-la pour retirer la pièce.');
  const refus = refusPiece(state, id, item);
  if (refus) return fail(refus);
  takeItem(state, item, 1);
  cases[ou] = item;
  ecrireCases(state, id, cases);
  return { ok: true, item, case: ou };
}

// Retire la pièce de la case `k` du membre `id` : elle revient dans l'inventaire.
export function retirerPiece(state, id, k) {
  const cases = casesMembre(state, id);
  const item = cases[k];
  if (!item) return fail('Cette case est vide.');
  cases[k] = null;
  ecrireCases(state, id, cases);
  addItem(state, item, 1);
  return { ok: true, item, case: k };
}

// Un membre quitte la famille : ses pièces reviennent dans l'inventaire.
export function rendreEquipement(state, id) {
  const rendu = piecesPortees(state, id);
  for (const item of rendu) addItem(state, item, 1);
  delete equipementDe(state).membres[id];
  return rendu;
}

/* -- les effets -- */

// Les pièces que porte le personnage principal.
export function piecesPrincipal(state) {
  const p = principal(state);
  return p ? piecesPortees(state, p.id) : [];
}

// Le personnage est-il loin de la ferme (sa case, state.monde.ici, que la carte donne à chaque pas,
// hors du rectangle de la ferme) ? Comme didacticiel.js horsDeLaFerme.
export function enExpedition(state) {
  const t = state.monde && state.monde.ici;
  if (!Number.isInteger(t)) return false;
  const T = farmTerrain(state), F = T.FERME;
  if (!F) return false;
  const c = t % T.LARGEUR, r = Math.floor(t / T.LARGEUR);
  return c < F.X || r < F.Y || c >= F.X + F.LARGEUR || r >= F.Y + F.HAUTEUR;
}

// Le soleil (pour le chapeau) : de jour, entre ces heures.
function auSoleil(state, [de, a]) {
  if (nightActive(state)) return false;
  const h = clockHours(state);
  return h >= de && h < a;
}

// La pièce `item` fait-elle son effet maintenant (soleil, loin de la ferme) ?
// Le personnage est-il loin de la maison (l'effet horsFerme : le manteau chaud) ? Loin de la ferme d'avant
// (enExpedition) ; sur l'île, où la ferme est l'île entière, à plus de EQUIPEMENT.LOIN cases (la plus grande des deux
// distances, en colonnes ou en rangées) de son lit ou de sa place sous la tente. Sans lit, jamais.
export function loinDeLaMaison(state) {
  if (enExpedition(state)) return true;
  const t = state.monde && state.monde.ici;
  const lit = litDuPrincipal(state);
  const c = Number.isInteger(lit) ? lit : typeof lit === 'string' ? Number(lit.split(':')[1]) : NaN;
  if (!Number.isInteger(t) || !Number.isInteger(c)) return false;
  const W = farmTerrain(state).LARGEUR;
  const d = Math.max(Math.abs((t % W) - (c % W)), Math.abs(Math.floor(t / W) - Math.floor(c / W)));
  return d > (Number(DATA.EQUIPEMENT.LOIN) || 40);
}

function effetActif(state, p) {
  if (p.soleil && !auSoleil(state, p.soleil)) return false;
  if (p.horsFerme && !loinDeLaMaison(state)) return false;
  return true;
}

// Les gestes de plus par jour que l'équipement du personnage principal donne à `outil` (F20 : gestes, tous).
export function gestesEquipement(state, outil) {
  let n = 0;
  for (const item of piecesPrincipal(state)) {
    const p = pieceDef(item);
    if (!effetActif(state, p)) continue;
    n += ((p.gestes && p.gestes[outil]) || 0) + (p.tous || 0);
  }
  return n;
}


// Le rayon de vue la nuit dans le grand monde (en %, 100 sans rien).
export function vueNuitPct(state) {
  return piecesPrincipal(state).reduce((f, item) => (pieceDef(item).vueNuit ? (f * pieceDef(item).vueNuit) / 100 : f), 100);
}

// Combien de fois plus vite il marche à pied dans le biome `biome` (1 sans rien).
export function vitessePied(state, biome) {
  if (!biome) return 1;
  return piecesPrincipal(state).reduce((f, item) => {
    const v = pieceDef(item).pied && pieceDef(item).pied[biome];
    return v ? (f * v) / 100 : f;
  }, 1);
}

// La faim d'un membre (pas le principal) qui marche ou qui aide, en % (100 sans rien).
function faimPct(state, id, cle) {
  return piecesPortees(state, id).reduce((f, item) => (pieceDef(item)[cle] ? (f * (100 - pieceDef(item)[cle])) / 100 : f), 100);
}
export function faimMarchePct(state, id) {
  return faimPct(state, id, 'faimMarche');
}
export function faimAidePct(state, id) {
  return faimPct(state, id, 'faimAide');
}
