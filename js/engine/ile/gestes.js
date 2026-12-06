/* ==========================================================================
   Les gestes du jour (docs/jeu.md § 16, F20) : le joueur a PERSONNAGE.GESTES.PAR_JOUR gestes par jour et par outil
   (la houe, l'arrosoir, la hache, la pioche, la faux, la canne ; la cueillette et la cuisine ont aussi les leurs),
   + PAR_NIVEAU par niveau au-delà du premier. Ils remplacent la jauge d'énergie en points.
   - Un geste qui coûte : GESTES.ACTIONS (labourer, arroser, couper, piocher, faucher, pêcher, cueillir, cuisiner).
     Les autres ne coûtent rien (ramasser au sol, semer, récolter, fabriquer, tondre, moudre…).
   - La qualité de l'outil élargit le geste (F12), elle ne donne pas de geste de plus.
   - Un repas, à n'importe quelle heure, remet les compteurs à 0 ; un plat donne PLAT geste de plus par outil (un de
     plus le restaurant bâti) jusqu'au repas suivant ; les plats du four et les fromages riches, leurs gestes de plus jusqu'à 22 h (effets-plats.js).
   - Une journée sans repas retire FAIM geste par outil le lendemain ; une absence (des jours sans jouer) ne retire
     rien (sans pénalité, § 13). Le repas de la famille, la nuit, nourrit les autres membres, pas le joueur.
   - L'Arbre des technologies (effet gestes : { outil: n } ; sommeilRepu : la faim d'hier ne retire rien ; gouter : tout
     repas compte comme un plat), l'équipement (data/equipement.json gestes, tous) et les compétences (leurs niveaux
     d'ACTIONS, js/engine/competences.js) en donnent de plus.
   La partie : state.gestes = { jour, faits: { outil: n }, plat, faim, mange }. Le jour change de lui-même
   (gestesDe : au premier geste du jour) ; en ligne, chaque joueur a les siens (temps-monde.js avecActeur).
   ========================================================================== */
import { DATA } from '../catalog.js';
import { gestesEquipement } from '../equipement.js';
import { levelReached } from '../levels.js';
import { techEffects, techFlag } from '../techtree.js';
import { projetBati } from './economie.js';
import { actionsDuPlat } from './effets-plats.js';
import { actionsDeCompetence, competenceDeLOutil } from '../competences.js';

const G = () => DATA.PERSONNAGE.GESTES;
const objet = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

/** Les compteurs, dans l'ordre (houe, arrosoir, hache…). */
export const outilsDesGestes = () => Object.keys(G().OUTILS);

/**
 * Le compteur d'un geste (« labourer » → « houe »), ou null : il ne coûte rien.
 * @param {string} action
 */
export function outilDuGeste(action) {
  return G().ACTIONS[action] || null;
}

const nouveaux = (jour) => ({ jour, faits: {}, plat: 0, faim: 0, mange: false });

/**
 * Les gestes du joueur, posés s'il le faut ; un nouveau jour remet les compteurs à 0 (avec la faim d'hier).
 * @param {object} state
 */
export function gestesDe(state) {
  const jour = Number(state.day) || 1;
  let g = state.gestes;
  if (!objet(g) || !Number.isInteger(g.jour)) g = state.gestes = nouveaux(jour);
  if (!objet(g.faits)) g.faits = {};
  if (g.jour !== jour) {
    const suite = nouveaux(jour);
    if (g.jour === jour - 1 && !g.mange) suite.faim = Number(G().FAIM) || 0;
    g = state.gestes = suite;
  }
  return g;
}

/**
 * Les gestes de plus que l'Arbre des technologies, l'équipement et la compétence de l'outil (ses niveaux d'ACTIONS,
 * competences.js) donnent à `outil`.
 * @param {object} state
 * @param {string} outil
 */
export function gestesBonus(state, outil) {
  const arbre = techEffects(state, 'gestes').reduce((t, e) => t + ((objet(e) && Number(e[outil])) || 0), 0);
  return arbre + gestesEquipement(state, outil) + actionsDeCompetence(state, competenceDeLOutil(outil));
}

/**
 * Combien de gestes l'outil `outil` a aujourd'hui, en tout (le niveau, le plat, la faim d'hier, les bonus).
 * @param {object} state
 * @param {string} outil
 */
export function gestesMax(state, outil) {
  const g = gestesDe(state);
  const faim = techFlag(state, 'sommeilRepu') ? 0 : g.faim;
  const base = Number(G().PAR_JOUR) + Number(G().PAR_NIVEAU) * (levelReached(state) - 1);
  const n = base + g.plat + actionsDuPlat(state) + gestesBonus(state, outil) - faim;
  return Math.max(Number(G().MIN) || 0, outil ? n : 0);
}

/**
 * Ceux qui lui restent.
 * @param {object} state
 * @param {string} outil
 */
export function gestesRestants(state, outil) {
  const g = gestesDe(state);
  return Math.max(0, gestesMax(state, outil) - (Number(g.faits[outil]) || 0));
}

/**
 * Le geste `action` peut-il se faire (un geste qui ne coûte rien : toujours) ?
 * @param {object} state
 * @param {string} action
 */
export function peutFaireGeste(state, action) {
  const o = outilDuGeste(action);
  return !o || gestesRestants(state, o) >= 1;
}

/**
 * Le geste `action` est fait : son compteur monte d'un.
 * @param {object} state
 * @param {string} action
 */
export function faireGeste(state, action) {
  const o = outilDuGeste(action);
  if (!o) return;
  const g = gestesDe(state);
  g.faits[o] = (Number(g.faits[o]) || 0) + 1;
}

/**
 * Le joueur mange `item` : les compteurs repartent à 0 ; un plat (tout repas, avec le Goûter) donne PLAT geste de plus
 * par outil, un de plus le restaurant bâti.
 * @param {object} state
 * @param {string} item
 */
export function repasDuJoueur(state, item) {
  const g = gestesDe(state);
  const def = DATA.OBJETS[item] || {};
  g.faits = {};
  // (F20 : le restaurant bâti, une de plus : VILLAGE.CADENCE.RESTAURANT, comme pour les villageois)
  const restaurant = projetBati(state, 'restaurant') ? Number((DATA.VILLAGE.CADENCE || {}).RESTAURANT) || 0 : 0;
  g.plat = def.plat || techFlag(state, 'gouter') ? (Number(G().PLAT) || 0) + restaurant : 0;
  g.mange = true;
}

/**
 * Le joueur a-t-il entamé un compteur depuis son dernier repas ? (Manger ne lui rend alors rien, sauf un plat.)
 * @param {object} state
 */
export function gestesEntames(state) {
  return Object.values(gestesDe(state).faits).some((n) => n > 0);
}

/**
 * Les compteurs du jour, pour l'écran : [{ outil, nom, icone, reste, max }].
 * @param {object} state
 */
export function tableauGestes(state) {
  return outilsDesGestes().map((outil) => {
    const d = G().OUTILS[outil];
    return { outil, nom: d.nom, icone: d.icone, reste: gestesRestants(state, outil), max: gestesMax(state, outil) };
  });
}

/**
 * Les gestes de l'outil en main (le médaillon du bandeau) : { outil, nom, icone, reste, max } ; la houe si l'outil en
 * main n'a pas de compteur.
 * @param {object} state
 */
export function gestesEnMain(state) {
  const choisi = state.outils && state.outils.choisi;
  const T = tableauGestes(state);
  return T.find((x) => x.outil === choisi) || T.find((x) => x.outil === 'houe');
}

/**
 * Le refus d'un geste épuisé, en mots.
 * @param {string} action
 */
export function refusGeste(action) {
  const o = outilDuGeste(action);
  const nom = o ? G().OUTILS[o].nom : 'cet outil';
  return `Plus de gestes avec ${nom} aujourd'hui : un repas les relance.`;
}
