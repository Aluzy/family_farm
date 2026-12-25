/* ==========================================================================
   Le village de l'île (docs/jeu.md à H) : la place, ses niveaux, l'arrivée des villageois, le port bâti.

   - La place du village : le panneau du village (le bloc ILE.VILLAGE.PLACE), posé où le joueur veut ; un seul. Son
     niveau (state.place.niveau, 1 à sa pose) fixe combien de villageois l'île accueille (NIVEAUX[n − 1].villageois) ;
     il monte en payant NIVEAUX[n].prix pièces (monterPlace) : l'argent du port sert à cela.
   - Les villageois arrivent sur la place (pas du port) : la place posée, une maison libre (comme avant), une réserve
     de repas pour les suivants, de la place à son niveau ; au plus un toutes les ARRIVEE.PERIODE journées, de jour
     (ARRIVEE.HEURES).
   - Le village est fondé quand la place est posée et qu'un villageois au moins y vit (avec le personnage du joueur).
   - Le port : le comptoir du port (le bloc ILE.VILLAGE.PORT), posé sur une case qui touche la mer ; un seul. Il ne
     commerce qu'une fois le village fondé ; c'est le seul moyen de gagner de l'argent (l'export).
   ========================================================================== */

import { DATA } from '../catalog.js';
import { ileDeLaPartie, estPartieIle } from './jeu.js';
import { bourseVillage, payerParLeVillage } from './economie.js';
import { choisirPortIle } from './port-ile.js';
import { aPortee, porteeRayon } from '../inventory.js';
import { blocsPoses, parBlocs } from '../blocs.js';

const V = () => DATA.ILE.VILLAGE;

// La case d'ancrage du premier bloc posé de la sorte `sorte` (state.blocs : { case: sorte }), ou null. (perf, niveau 1 :
// gardée tant que les blocs posés ne changent pas, blocs.js parBlocs : le pas la demande plusieurs fois, et chaque fois
// elle parcourait tous les blocs)
function caseDe(state, sorte) {
  if (!state) return null;
  return parBlocs(state, `caseDe:${sorte}`, () => {
    const B = blocsPoses(state);
    let mieux = null;
    for (const k in B) if (B[k] === sorte && (mieux === null || Number(k) < mieux)) mieux = Number(k);
    return mieux;
  });
}

/** La case de la place du village (le panneau posé), ou null. */
export const casePlace = (state) => caseDe(state, V().PLACE);
/** La case du comptoir du port (posé), ou null. */
export const casePort = (state) => caseDe(state, V().PORT);

/** Le niveau de la place : 0 sans place, sinon 1 au moins. */
export function niveauPlace(state) {
  if (casePlace(state) === null) return 0;
  const n = state.place && Number.isInteger(state.place.niveau) ? state.place.niveau : 1;
  return Math.max(1, Math.min(V().NIVEAUX.length, n));
}

/** Combien de villageois (adultes) la place accueille à son niveau (0 sans place). */
export function capacitePlace(state) {
  const n = niveauPlace(state);
  return n ? V().NIVEAUX[n - 1].villageois : 0;
}

const adultes = (state) => (Array.isArray(state.villageois) ? state.villageois.filter((v) => !v.enfant) : []);

/** Le village est-il fondé (la place posée, un villageois au moins) ? */
export const villageFonde = (state) => casePlace(state) !== null && adultes(state).length >= 1;

/**
 * Le prochain niveau de la place : { niveau, prix, villageois } ; null au dernier (ou sans place).
 * @param {object} state
 */
export function prochainNiveauPlace(state) {
  const n = niveauPlace(state);
  if (!n || n >= V().NIVEAUX.length) return null;
  return { niveau: n + 1, ...V().NIVEAUX[n] };
}

/**
 * Monter la place d'un niveau, en payant son prix. → { ok, niveau, prix } ou { ok: false, error }.
 * @param {object} state
 */
export function monterPlace(state) {
  if (!estPartieIle(state)) return { ok: false, error: 'Pas de place du village ici.' };
  if (casePlace(state) === null) return { ok: false, error: "Pose d'abord le panneau du village : c'est la place." };
  const p = prochainNiveauPlace(state);
  if (!p) return { ok: false, error: 'La place est à son plus haut niveau.' };
  // (la bourse du village paie : docs/jeu.md E14)
  if (!payerParLeVillage(state, p.prix, `Place niveau ${p.niveau}`))
    return {
      ok: false,
      error: `La bourse du village n'a que ${bourseVillage(state)} pièces sur ${p.prix} (la taxe, les dons).`,
    };
  if (!state.place || typeof state.place !== 'object') state.place = {};
  state.place.niveau = p.niveau;
  return { ok: true, niveau: p.niveau, prix: p.prix };
}

/**
 * Pourquoi un nouveau villageois ne peut pas arriver aujourd'hui sur l'île (null : il peut ; la maison libre et la
 * réserve de repas sont vues par js/engine/villageois.js arriveeRefus, comme avant).
 * @param {object} state
 * @param {number} jour
 * @param {boolean} [voirJour] le jour compte (sa période depuis la dernière arrivée)
 */
export function refusArriveeIle(state, jour, voirJour = true) {
  if (casePlace(state) === null) return 'Il faut une place du village : pose le panneau du village (Construire).';
  const A = adultes(state);
  if (A.length >= capacitePlace(state))
    return `La place n'accueille que ${capacitePlace(state)} villageois à son niveau : monte-la de niveau (la bourse du village).`;
  if (voirJour) {
    // (une naissance ne retarde personne)
    const dernier = Math.max(0, ...A.map((v) => Number(v.arrive) || 0));
    if (dernier && jour - dernier < V().ARRIVEE.PERIODE)
      return `Un nouveau venu au plus toutes les ${V().ARRIVEE.PERIODE} journées (prochain : jour ${dernier + V().ARRIVEE.PERIODE}).`;
  }
  return null;
}

/** Les heures où un nouveau venu arrive sur la place : [début, fin]. */
export const heuresArrivee = () => V().ARRIVEE.HEURES;

/**
 * Le bloc PORT, la place se posent-ils en `cases` (leur emprise ; la première : leur case) ? null, ou la raison. Le
 * port : sa case sur la rive, la culée d'un ponton qui part vers la mer, sa halle à côté sur la terre libre
 * (js/engine/ile/port-ile.js choisirPortIle) ; un seul. La place : une seule.
 * @param {object} state
 * @param {string} sorte
 * @param {number[]} cases ses cases (son emprise)
 * @param {(t: number) => boolean} [libre] une case de terre où bâtir (blocs.js)
 */
export function refusPoseIle(state, sorte, cases, libre = () => true) {
  if (!estPartieIle(state)) return null;
  if (sorte === V().PLACE && casePlace(state) !== null)
    return "Le village n'a qu'une place : son panneau est déjà posé.";
  // (F22 : le coffre commun, près de la place)
  if (DATA.ATELIER.BLOCS[sorte] && DATA.ATELIER.BLOCS[sorte].commun) {
    const p = casePlace(state);
    if (p === null) return "Le coffre commun se pose près de la place du village : pose d'abord son panneau.";
    if (!aPortee(p, cases[0]))
      return `Le coffre commun se pose à ${porteeRayon()} cases au plus du panneau du village.`;
  }
  if (sorte !== V().PORT) return null;
  if (casePort(state) !== null) return "L'île n'a qu'un port : son comptoir est déjà posé.";
  const ile = ileDeLaPartie(state);
  const r = choisirPortIle(ile, cases[0], (t) => !ile.bloque[t] && libre(t));
  return r.raison || null;
}

/**
 * Le port de l'île peut-il commercer ? null, ou la raison : pas de comptoir posé, ou pas encore de village.
 * @param {object} state
 */
export function refusPortIle(state) {
  if (casePort(state) === null) return "Il n'y a pas encore de port : construis le comptoir du port au bord de la mer.";
  if (!villageFonde(state))
    return 'Le port commerce une fois le village fondé : la place du village posée, et un villageois qui y vit.';
  return null;
}
