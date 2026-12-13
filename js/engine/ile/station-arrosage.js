/* ==========================================================================
   La station d'arrosage (docs/jeu.md § 16) : un bloc unique (ATELIER.BLOCS.station_arrosage, un cube de cuivre
   fabriqué à l'Atelier) qui commande tous les asperseurs de l'île. On y charge de l'engrais (le bac à compost) :
   jusqu'à ARROSAGE.MAX_ENGRAIS doses, gardées dans state.stationArrosage = { engrais }. Quand un asperseur tourne
   (js/engine/automation.js irrigate), il prend ARROSAGE.PAR_ASPERSEUR dose s'il reste une culture à engraisser sur
   les tuiles qu'il vient d'arroser : son arrosage devient arc-en-ciel et chacune de ces cultures gagne un cycle,
   comme un engrais à la main (js/engine/compost.js donnerEngrais). Sans dose, l'arrosage reste ordinaire.
   ========================================================================== */
import { DATA } from '../catalog.js';
import { fail } from '../devices.js';
import { countItem, takeItem } from '../inventory.js';
import { sortePosee } from '../etage.js';
import { donnerEngrais, engraissable } from '../compost.js';
import { asperseursPoses, casesDeLAsperseur } from './asperseur.js';

const A = () => DATA.ARROSAGE;

/**
 * La station d'arrosage est-elle posée sur l'île ?
 * @param {object} state
 * @returns {boolean}
 */
export function stationPosee(state) {
  return sortePosee(state, A().BLOC);
}

/**
 * Les doses d'engrais chargées dans la station.
 * @param {object} state
 * @returns {number}
 */
export function dosesStation(state) {
  return Math.max(0, Math.floor((state.stationArrosage && state.stationArrosage.engrais) || 0));
}

/**
 * Charger `quantite` engrais du sac dans la station (au plus ce qu'il reste de place).
 * @param {object} state
 * @param {number} quantite
 * @returns {{ ok: boolean, mis?: number, doses?: number, error?: string }}
 */
export function chargerStation(state, quantite) {
  if (!stationPosee(state)) return fail(`Pose d'abord la ${A().NOM.toLowerCase()} sur l'île.`);
  const objet = DATA.COMPOST.ENGRAIS;
  const place = A().MAX_ENGRAIS - dosesStation(state);
  if (place <= 0) return fail(`La station est pleine : ${A().MAX_ENGRAIS} doses d'engrais.`);
  const n = Math.min(Math.max(1, Math.floor(Number(quantite) || 1)), place, countItem(state, objet));
  if (n < 1) return fail("Il te faut de l'engrais (le bac à compost).");
  takeItem(state, objet, n);
  state.stationArrosage = { engrais: dosesStation(state) + n };
  return { ok: true, mis: n, doses: dosesStation(state) };
}

/**
 * L'arrosage arc-en-ciel d'un passage des asperseurs : `arrosees` sont les parcelles qu'ils viennent d'arroser.
 * Chaque asperseur qui couvre au moins une culture à engraisser prend une dose (tant qu'il en reste) et engraisse
 * toutes celles de ses tuiles. Renvoie les cases des asperseurs arc-en-ciel et le nombre de cultures engraissées.
 * @param {object} state
 * @param {object[]} arrosees
 * @returns {{ arc: number[], engraissees: number }}
 */
export function arrosageArcEnCiel(state, arrosees) {
  const res = { arc: [], engraissees: 0 };
  if (!dosesStation(state) || !stationPosee(state)) return res;
  const parCase = new Map(
    arrosees
      .filter((p) => (p.lieu === 'potager' || p.lieu === 'serre') && Number.isInteger(p.case))
      .map((p) => [p.case, p]),
  );
  if (!parCase.size) return res;
  for (const t of asperseursPoses(state)) {
    if (dosesStation(state) < A().PAR_ASPERSEUR) break;
    const siennes = casesDeLAsperseur(state, t)
      .map((c) => parCase.get(c))
      .filter((p) => engraissable(p));
    if (!siennes.length) continue;
    state.stationArrosage = { engrais: dosesStation(state) - A().PAR_ASPERSEUR };
    for (const p of siennes) donnerEngrais(p);
    res.arc.push(t);
    res.engraissees += siennes.length;
  }
  return res;
}
