import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { niveauDef } from './ile/niveaux-outils.js';
import { parBlocs } from './blocs.js';

/* ---------- l'arrosoir (docs/jeu.md § 16 : F5, F7, F8) ----------
   Un outil de l'Atelier (state.outils.arrosoir), à cinq niveaux (DATA.ARROSOIR.NIVEAUX : bois, cuivre, fer, or,
   platine ; state.outils.niveauArrosoir). Il se remplit au puits posé sur l'île, d'un plein de « charges » (celles de
   son niveau) ; une parcelle arrosée à la main prend une charge, quelle que soit la plante (crops.js arroserGeste).
   state.arrosoir = { charges }.
   On le remplit AU puits : un appui sur le puits (ou sur l'arrosoir de la roue des outils) fait marcher le personnage
   jusqu'à lui (js/carte/ferme/puits.js) ; arrivé, il puise : remplirArrosoir(state, casePuits) ne remplit que sur la
   case d'un puits posé. Sa jauge (jaugeArrosoir) se voit sur sa case, dans la roue des outils (js/ui/outils.js). */

export function aArrosoir(state) {
  return !!(state.outils && state.outils.arrosoir);
}

// Les charges d'un plein, au niveau de l'arrosoir (0 sans arrosoir).
export function chargesPlein(state) {
  const d = niveauDef(state, 'arrosoir');
  return d ? d.charges : 0;
}

// Les charges qui restent (0 sans arrosoir).
export function chargesArrosoir(state) {
  if (!aArrosoir(state)) return 0;
  return Math.max(0, Math.min(chargesPlein(state), Math.floor(Number(state.arrosoir && state.arrosoir.charges) || 0)));
}

// Un puits est-il posé sur l'île ?
export function puitsPose(state) {
  return puitsCases(state).length > 0;
}

// Les cases des puits posés, dans l'ordre des cases.
export function puitsCases(state) {
  // (gardées tant que les blocs ne changent pas : blocs.js parBlocs)
  return parBlocs(state, 'puits', () => Object.entries(state.blocs || {}).filter(([, s]) => s === 'puits').map(([c]) => Number(c)).sort((a, b) => a - b));
}

// La jauge de l'arrosoir : { charges, plein (les charges d'un plein), part (de 0, vide, à 1, plein), pleine, vide } ;
// null sans arrosoir.
export function jaugeArrosoir(state) {
  if (!aArrosoir(state)) return null;
  const charges = chargesArrosoir(state), plein = chargesPlein(state);
  return { charges, plein, part: plein ? charges / plein : 0, pleine: charges >= plein, vide: charges <= 0 };
}

// Peut-on aller remplir l'arrosoir ? { ok } ou { ok: false, error } (sans arrosoir, sans puits, déjà plein) : ce que
// l'appui sur le puits vérifie avant d'y envoyer le personnage.
export function arrosoirARemplir(state) {
  if (!aArrosoir(state)) return fail('Il te faut un arrosoir : fabrique-le à l\'Atelier.');
  if (!puitsPose(state)) return fail('Il te faut un puits pour remplir l\'arrosoir.');
  if (chargesArrosoir(state) >= chargesPlein(state)) return fail('L\'arrosoir est déjà plein.');
  return { ok: true };
}

// Remplit l'arrosoir au puits de la case `casePuits` : le personnage y est (la carte l'y a mené). Ailleurs que sur un
// puits posé, rien. { ok, charges }
export function remplirArrosoir(state, casePuits) {
  const r = arrosoirARemplir(state);
  if (!r.ok) return r;
  if (!Number.isInteger(casePuits) || (state.blocs || {})[casePuits] !== 'puits') return fail('L\'arrosoir se remplit au puits : va jusqu\'à lui (touche-le).');
  state.arrosoir = { charges: chargesPlein(state) };
  return { ok: true, charges: state.arrosoir.charges };
}

// Prend une charge (s'il en reste). Renvoie vrai si c'est fait.
export function prendreCharge(state) {
  const n = chargesArrosoir(state);
  if (n < 1) return false;
  state.arrosoir = { charges: n - 1 };
  return true;
}

// Le niveau de l'arrosoir ({ nom, icone, charges, energie, forme }), ou null sans arrosoir.
export function niveauArrosoir(state) {
  return niveauDef(state, 'arrosoir');
}

// L'icône de l'arrosoir de la partie (celle de son niveau ; sans lui, celle du premier).
export function iconeArrosoir(state) {
  const d = niveauArrosoir(state);
  return d ? d.icone : DATA.ARROSOIR.ICONE;
}
