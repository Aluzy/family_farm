/* ==========================================================================
   Tests du moteur : la potion de peau (js/engine/potion.js, docs/jeu.md).
   - une potion par colorant, fabriquée à l'atelier avec 30 champignons lumineux et le colorant ;
   - la boire (la commande « manger ») la prend du sac et donne la peau de sa couleur pour JOURS jours ;
   - une autre potion la remplace ; l'effet passé, la peau redevient la sienne ; l'apparence choisie ne change pas.
   Lancer seul : node tests/run-tests.mjs potion.
   ========================================================================== */

import { avecPeauPotion, countItem, DATA, eatSnack, joursPotion, peauPotion } from '../../js/engine/index.js';
import { assert, assertEqual, partie, setInv, test } from './aide.mjs';

const POTIONS = Object.keys(DATA.OBJETS).filter((k) => DATA.OBJETS[k].potionPeau);

test('la potion de peau : une par colorant, 30 champignons lumineux et le colorant', () => {
  assertEqual(POTIONS.length, 6);
  for (const k of POTIONS) {
    const c = DATA.OBJETS[k].potionPeau;
    assert(DATA.OBJETS[`colorant_${c}`], `le colorant ${c}`);
    assertEqual(DATA.ATELIER.RECETTES[k].entrees, { champignon_lumineux: 30, [`colorant_${c}`]: 1 }, k);
  }
});

test('boire la potion : la peau de sa couleur pour quelques jours, puis la sienne', () => {
  const s = partie();
  const J = DATA.PERSONNAGE.POTION_PEAU.JOURS;
  setInv(s, { potion_peau_bleu: 1, potion_peau_rouge: 1 });
  assertEqual(peauPotion(s), null);
  const r = eatSnack(s, 'potion_peau_bleu');
  assert(r.ok && r.potion === 'bleu', JSON.stringify(r));
  assertEqual([countItem(s, 'potion_peau_bleu'), peauPotion(s), joursPotion(s)], [0, 'bleu', J]);
  const app = { identite: { peau: 'claire', yeux: 'brun' }, tenue: {} };
  assertEqual(avecPeauPotion(s, app).identite, { peau: 'potion_bleu', yeux: 'brun' });
  assertEqual(app.identite.peau, 'claire', "l'apparence choisie ne change pas");
  // une autre potion la remplace
  s.day += 1;
  eatSnack(s, 'potion_peau_rouge');
  assertEqual([peauPotion(s), joursPotion(s)], ['rouge', J]);
  // l'effet passé
  s.day += J;
  assertEqual([peauPotion(s), joursPotion(s)], [null, 0]);
  assertEqual(avecPeauPotion(s, app), app);
  // plus de potion
  assert(!eatSnack(s, 'potion_peau_rouge').ok, 'plus de potion rouge');
});
