/* ---------- Les potions de peau (docs/jeu.md « la potion de peau ») ----------
   Une potion (data/items.json : potionPeau, la couleur de son colorant) se fabrique à l'atelier avec 30 champignons
   lumineux et un colorant. La boire (le geste « Boire » du sac : la commande « manger », js/engine/family.js
   eatSnack) donne au personnage du joueur la peau de cette couleur pendant PERSONNAGE.POTION_PEAU.JOURS jours ; une
   autre potion la remplace. Rien ne change à son apparence choisie : la scène peint le teint potion_<couleur>
   (assets/personnages/catalogue.json) tant que la potion agit (js/ui/stage.js).
   state.potionPeau = { couleur, jusqua } : jusqu'au matin du jour `jusqua` (exclu). */

import { DATA } from './catalog.js';
import { countItem, takeItem } from './inventory.js';

const fail = (message) => ({ ok: false, message });

export function estPotionPeau(item) {
  return !!(DATA.OBJETS[item] && DATA.OBJETS[item].potionPeau);
}

// Boire la potion `item` (une du sac). → { ok, potion: couleur, jusqua } ou { ok: false, message }.
export function boirePotion(state, item) {
  const def = DATA.OBJETS[item];
  if (!def || !def.potionPeau) return fail("Ce n'est pas une potion.");
  if (countItem(state, item) <= 0) return fail(`Plus de ${def.nom.toLowerCase()}.`);
  takeItem(state, item, 1);
  const jusqua = (Number(state.day) || 1) + DATA.PERSONNAGE.POTION_PEAU.JOURS;
  state.potionPeau = { couleur: def.potionPeau, jusqua };
  return { ok: true, potion: def.potionPeau, item, jusqua };
}

// La couleur de peau que donne la potion aujourd'hui, ou null (pas de potion, ou son effet est passé).
export function peauPotion(state) {
  const p = state && state.potionPeau;
  if (!p || typeof p !== 'object' || !p.couleur) return null;
  return (Number(state.day) || 1) < Number(p.jusqua) ? String(p.couleur) : null;
}

// Combien de jours encore (le jour même compte) : 0 sans potion.
export function joursPotion(state) {
  return peauPotion(state) ? Number(state.potionPeau.jusqua) - (Number(state.day) || 1) : 0;
}

// L'apparence `apparence` ({ identite, tenue }) avec la peau de la potion, si elle agit ; sinon telle quelle.
export function avecPeauPotion(state, apparence) {
  const c = peauPotion(state);
  if (!c || !apparence || !apparence.identite) return apparence;
  return { ...apparence, identite: { ...apparence.identite, peau: `potion_${c}` } };
}
