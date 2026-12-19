/* js/engine/reputation.js — la réputation de l'île (docs/jeu.md § 9.4 ; réglages PORT.REPUTATION).

   De 0 à 100, la somme de quatre parts, recalculée chaque nuit (reputationNuit, js/engine/night.js) :
     - 🏘️ les villageois : PAR_VILLAGEOIS points chacun, VILLAGEOIS_MAX au plus ;
     - 😊 leur bonheur moyen, divisé par BONHEUR_DIVISEUR (BONHEUR_MAX au plus) ;
     - 🏪 les commerces ouverts : COMMERCES_MAX partagés entre les COMMERCES_TOUS commerces ;
     - 📜 les commandes du voilier : les points de state.port.bilanHebdo (commande-voilier.js : COMMANDE de plus par
       commande honorée, de moins par manquée, de 0 à COMMANDES_MAX).
   Le relevé de la nuit : state.port.reputation = { valeur, villageois, bonheur, commerces, commandes, jour } ; il fixe
   le nombre de touristes du lendemain (lot suivant). Une partie qui n'en a pas encore : calculé sur l'heure. */

import { DATA } from './catalog.js';
import { villageoisDe } from './villageois.js';
import { commercesOuverts } from './artisans.js';

const R = () => DATA.PORT.REPUTATION;
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * La réputation de l'île à cet instant : { valeur, villageois, bonheur, commerces, commandes } (des entiers).
 * @param {object} state
 */
export function calculerReputation(state) {
  const C = R();
  const V = villageoisDe(state);
  const villageois = Math.min(C.VILLAGEOIS_MAX, V.length * C.PAR_VILLAGEOIS);
  const moyen = V.length ? V.reduce((t, v) => t + (Number(v.bonheur) || 0), 0) / V.length : 0;
  const bonheur = Math.min(C.BONHEUR_MAX, Math.round(moyen / C.BONHEUR_DIVISEUR));
  const ouverts = new Set(commercesOuverts(state).map((c) => c.sorte)).size;
  const commerces = Math.min(C.COMMERCES_MAX, Math.round((ouverts * C.COMMERCES_MAX) / C.COMMERCES_TOUS));
  const b = state.port && objet(state.port.bilanHebdo) ? state.port.bilanHebdo : {};
  const commandes = Math.max(0, Math.min(C.COMMANDES_MAX, Number.isInteger(b.points) ? b.points : 0));
  return {
    valeur: Math.min(100, villageois + bonheur + commerces + commandes),
    villageois,
    bonheur,
    commerces,
    commandes,
  };
}

/**
 * La nuit : le relevé de la réputation (state.port.reputation), et son écart avec celui d'avant.
 * @param {object} state
 */
export function reputationNuit(state) {
  if (!objet(state.port)) return null;
  const avant = objet(state.port.reputation) ? state.port.reputation.valeur : null;
  state.port.reputation = { ...calculerReputation(state), jour: state.day };
  return { valeur: state.port.reputation.valeur, ecart: avant === null ? 0 : state.port.reputation.valeur - avant };
}

/**
 * La réputation de l'île : le relevé de la dernière nuit, ou, s'il n'y en a pas encore, celle de l'instant.
 * @param {object} state
 */
export function reputationDe(state) {
  const r = state && state.port && state.port.reputation;
  if (objet(r) && Number.isInteger(r.valeur)) return r;
  return calculerReputation(state);
}

/**
 * Un relevé d'une sauvegarde, relu (ou null).
 * @param {object} r
 */
export function reparerReputation(r) {
  if (!objet(r) || !Number.isInteger(r.valeur)) return null;
  const n = (v) => (Number.isInteger(v) && v > 0 ? v : 0);
  return {
    valeur: Math.max(0, Math.min(100, r.valeur)),
    villageois: n(r.villageois),
    bonheur: n(r.bonheur),
    commerces: n(r.commerces),
    commandes: n(r.commandes),
    jour: n(r.jour),
  };
}
