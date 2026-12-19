/* ==========================================================================
   Ce que la ferme productive garde de ses jours (le chantier « l'île à bâtir », docs/jeu.md ; les
   réglages : data/village.json PRODUCTION, VOCATIONS.production).

   state.production (né au premier besoin ; productionDe) = {
     ventes ({ jour: pièces } : la valeur de ce qui a été vendu au port ce jour-là, au prix de vente : la valeur
       exportée ; noterExport, appelé par bac.js noterVenteBac, que toute vente au port appelle),
     energie ({ jour: Wh } : l'énergie que la ferme a produite ce jour-là, notée la nuit : productionNuit) }.
   Les jours gardés : les LUNE.JOURS_MOIS derniers (un mois de lune) ; ce qui est plus vieux s'efface.
   ========================================================================== */

import { DATA } from './catalog.js';
import { sellPrice } from './market.js';
import { memoEnLot } from './blocs.js';

const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
// Les jours d'un mois de lune (la fenêtre des causes du score : la valeur exportée, l'énergie produite).
export const joursDuMois = () => Math.max(1, Math.floor(Number(DATA.LUNE && DATA.LUNE.JOURS_MOIS) || 14));

// Le quai de chargement posé sur la ferme (sa case, celle de gauche), ou null. (I9g : relevé une fois par pas en lot,
// blocs.js memoEnLot)
export function quaiDeChargement(state) {
  return memoEnLot(state, 'quai', () => {
    for (const [k, sorte] of Object.entries((state && state.blocs) || {})) if (sorte === 'quai_chargement') return Number(k);
    return null;
  });
}

// Ce que la ferme productive garde (créé s'il manque).
export function productionDe(state) {
  if (!objet(state.production) || !objet(state.production.ventes) || !objet(state.production.energie)) {
    state.production = reparerProduction(state.production);
  }
  return state.production;
}

// Les jours plus vieux qu'un mois de lune s'effacent.
function elaguer(o, jour) {
  const depuis = jour - joursDuMois() + 1;
  for (const k of Object.keys(o)) if (Number(k) < depuis) delete o[k];
}

// Une vente au port (bac.js noterVenteBac) : sa valeur, au prix de vente, est exportée.
export function noterExport(state, item, n) {
  const P = productionDe(state);
  if (!P || !(n > 0) || !DATA.OBJETS[item]) return;
  const j = jourDe(state);
  P.ventes[j] = (P.ventes[j] || 0) + Math.floor(n) * Math.max(0, Math.round(sellPrice(item, state)));
  elaguer(P.ventes, j);
}

// La somme d'un relevé sur le mois de lune qui finit aujourd'hui.
function duMois(o, jour) {
  const depuis = jour - joursDuMois() + 1;
  return Object.entries(o || {}).reduce((t, [k, v]) => (Number(k) >= depuis && Number(k) <= jour ? t + (Number(v) || 0) : t), 0);
}

// La valeur exportée sur le mois de lune (pièces, un entier).
export function exporteDuMois(state) {
  const P = objet(state.production) ? state.production : null;
  return P ? Math.round(duMois(P.ventes, jourDe(state))) : 0;
}

// L'énergie produite sur le mois de lune (Wh, un entier) : les jours notés, et aujourd'hui jusqu'ici.
export function energieDuMois(state) {
  const P = objet(state.production) ? state.production : null;
  if (!P) return 0;
  const j = jourDe(state), auj = P.energie[j] === undefined ? Math.floor((Number(state.jour && state.jour.produite) || 0) / 1000) : 0;
  return Math.round(duMois(P.energie, j) + auj);
}

// La nuit (runNight, avant que la journée ne soit remise à zéro) : l'énergie produite aujourd'hui est notée.
// → { energie (Wh), exporte (pièces, aujourd'hui) } ou null éteint.
export function productionNuit(state) {
  const P = productionDe(state);
  if (!P) return null;
  const j = jourDe(state);
  P.energie[j] = Math.floor((Number(state.jour && state.jour.produite) || 0) / 1000);
  elaguer(P.energie, j);
  elaguer(P.ventes, j);
  return { energie: P.energie[j], exporte: P.ventes[j] || 0 };
}

// Ce que garde la ferme productive d'une sauvegarde (productionDe) : ce qui se lit est gardé (les contrats d'export
// d'avant, retirés, s'effacent).
export function reparerProduction(p) {
  const o = objet(p) ? p : {};
  const releve = (x) => {
    const out = {};
    if (objet(x)) for (const [k, v] of Object.entries(x)) if (Number.isInteger(Number(k)) && Number.isFinite(v) && v >= 0) out[k] = Math.round(v);
    return out;
  };
  return { ventes: releve(o.ventes), energie: releve(o.energie) };
}
