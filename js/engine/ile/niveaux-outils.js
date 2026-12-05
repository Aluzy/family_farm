/* ==========================================================================
   Le niveau des outils (docs/jeu.md § 16 : F8 l'arrosoir, F11 la canne, F12 la hache, la pioche, la houe, la faux). Un outil qui a
   des niveaux les porte dans ses réglages (data/crops.json <OUTIL>.NIVEAUX : le premier, celui qu'on fabrique d'abord)
   ; une amélioration se fabrique à l'Atelier (ATELIER.RECETTES : outil, niveau), sur le niveau d'avant. La partie garde
   le niveau de chaque outil dans state.outils.niveau<Outil> (la pioche : niveauPioche, comme avant).
   ========================================================================== */
import { DATA } from '../catalog.js';

// Les réglages de chaque outil (data/crops.json).
const CLES = { houe: 'HOUE', hache: 'HACHE', pioche: 'PIOCHE', faux: 'FAUX', canne: 'CANNE', arrosoir: 'ARROSOIR' };

/**
 * Le champ de la partie qui garde le niveau de l'outil : « niveauPioche », « niveauCanne »…
 * @param {string} outil
 */
export function cleNiveau(outil) {
  return 'niveau' + outil.charAt(0).toUpperCase() + outil.slice(1);
}

/**
 * Les niveaux de l'outil (<OUTIL>.NIVEAUX), ou null s'il n'en a pas.
 * @param {string} outil
 */
export function niveauxDe(outil) {
  const N = CLES[outil] && DATA[CLES[outil]] && DATA[CLES[outil]].NIVEAUX;
  return Array.isArray(N) && N.length ? N : null;
}

// L'outil est-il là ? (la houe : state.potager.houe ; les autres : state.outils)
function aLOutil(state, outil) {
  if (outil === 'houe') return !!(state.potager && state.potager.houe);
  return !!(state.outils && state.outils[outil]);
}

/**
 * Le niveau de l'outil : 0 sans lui, 1 sans niveau noté (celui qu'on fabrique d'abord), au plus le dernier.
 * @param {object} state
 * @param {string} outil
 */
export function niveauOutil(state, outil) {
  if (!aLOutil(state, outil)) return 0;
  const N = niveauxDe(outil);
  if (!N) return 1;
  const n = Math.floor(Number(state.outils && state.outils[cleNiveau(outil)]) || 1);
  return Math.min(N.length, Math.max(1, n));
}

/**
 * Le niveau de l'outil, ses réglages ({ nom, icone, … }), ou null (sans l'outil, ou sans niveaux).
 * @param {object} state
 * @param {string} outil
 */
export function niveauDef(state, outil) {
  const N = niveauxDe(outil),
    n = niveauOutil(state, outil);
  return N && n ? N[n - 1] : null;
}

/**
 * Pourquoi l'amélioration `r` (une recette de l'Atelier : outil, niveau) ne se fabrique pas, ou null. Il faut l'outil
 * du niveau d'avant : pas un plus haut (on ne redescend pas).
 * @param {object} state
 * @param {{ outil: string, niveau: number }} r
 */
export function refusNiveau(state, r) {
  const N = niveauxDe(r.outil);
  if (!N) return null;
  const D = DATA[CLES[r.outil]],
    nom = D.NOM.toLowerCase(),
    n = niveauOutil(state, r.outil);
  // (l'article : « la canne », « l'arrosoir », « la houe », « la hache » : le h est aspiré ; « une canne », « un arrosoir »)
  const le = /^[aeiouyéèê]/.test(nom) ? `l'${nom}` : `${D.ARTICLE === 'un' ? 'le' : 'la'} ${nom}`,
    un = `${D.ARTICLE === 'un' ? 'un' : 'une'} ${nom}`;
  if (n >= r.niveau) return `Tu as déjà ${le} en ${N[n - 1].nom}.`;
  if (n < r.niveau - 1) {
    return n ? `Il te faut d'abord ${le} en ${N[r.niveau - 2].nom}.` : `Il te faut d'abord ${un} (en ${N[0].nom}).`;
  }
  return null;
}

/**
 * Le coût en énergie d'une action quand l'outil qui la fait a un niveau qui le fixe (<OUTIL>.NIVEAUX[].energie), ou
 * null (le coût de PERSONNAGE.COUTS).
 * @param {object} state
 * @param {string} action
 */
export function energieDuNiveau(state, action) {
  const outil = {
    pecher: 'canne',
    arroser: 'arrosoir',
    couper: 'hache',
    piocher: 'pioche',
    faucher: 'faux',
    labourer: 'houe',
  }[action];
  const d = outil ? niveauDef(state, outil) : null;
  return d && Number.isInteger(d.energie) ? d.energie : null;
}
