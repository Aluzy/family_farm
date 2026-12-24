/* ==========================================================================
   Tests du moteur : le Silo, grenier de tous les grains (docs/jeu.md § 7, DATA.SILO.GRAINS) : le blé, le riz, les
   graines de tournesol et le houblon dans une même place, sans pile ; la cuisine et les semis y puisent ; les artisans
   l'achètent au coffre commun ; plein, le voilier achète en gros.
   Lancer seul : node tests/run-tests.mjs silo-grenier
   ========================================================================== */

import {
  addItem, auSilo, majSilo, awakeMsAtHour, countItem, countWithSilo, createNewGame, DATA, devisAuCommun, fillSilo, grainsAuSilo,
  prendreAuCommun, prixCommun, prixEnGros, refusEnGros, reprendreDuSilo, sellPrice, siloCapacity, siloPlace, siloPlein,
  siloTotal, storeWithSilo, takeWithSilo, testBatir, vendreEnGros,
} from '../../js/engine/index.js';
import { assert, assertEqual, auCommunTest, fonderVillage, reach, setInv, test } from './aide.mjs';

const G = DATA.SILO.GROS;

// Une île avec son Silo bâti, le village fondé (le port ouvert), à 9 h, le sac vide.
function grenier(seed = 'grenier') {
  const s = reach(createNewGame(seed), 'silo');
  s.pieces = 5000;
  fonderVillage(s);   // (d'abord : la place du village se pose près du personnage)
  assert(testBatir(s, 'silo').ok, 'le Silo');
  s.awakeMs = awakeMsAtHour(9);
  setInv(s, {});
  return s;
}

test('les grains du grenier : le blé, le riz, les graines de tournesol, le houblon', () => {
  assertEqual(DATA.SILO.GRAINS, ['ble', 'riz', 'graine_tournesol', 'houblon']);
  for (const g of DATA.SILO.GRAINS) assert(DATA.OBJETS[g], g);
});

test('chaque grain va au Silo, dans une même place, le surplus au sac', () => {
  const s = grenier();
  const cap = siloCapacity(s);
  assert(cap > 0, 'le Silo a de la place');
  storeWithSilo(s, 'riz', 10);
  storeWithSilo(s, 'houblon', 5);
  storeWithSilo(s, 'graine_tournesol', 3);
  assertEqual([auSilo(s, 'riz'), auSilo(s, 'houblon'), auSilo(s, 'graine_tournesol'), countItem(s, 'riz')], [10, 5, 3, 0]);
  assertEqual(siloTotal(s), 18);
  assertEqual(grainsAuSilo(s).map((x) => x.item), ['riz', 'graine_tournesol', 'houblon'], 'dans l\'ordre des grains');
  storeWithSilo(s, 'ble', cap);
  assertEqual([s.silo.ble, countItem(s, 'ble'), siloPlace(s), siloPlein(s)], [cap - 18, 18, 0, true], 'la place est partagée');
  // un autre objet ne va pas au Silo
  storeWithSilo(s, 'carotte', 2);
  assertEqual([countItem(s, 'carotte'), auSilo(s, 'carotte')], [2, 0]);
});

test('le Silo se remplit la nuit (fillSilo) de tous les grains, sans pile de 99', () => {
  const s = grenier();
  addItem(s, 'riz', 30);
  addItem(s, 'houblon', 4);
  assertEqual(fillSilo(s), 34);
  assertEqual([countItem(s, 'riz'), auSilo(s, 'riz'), auSilo(s, 'houblon')], [0, 30, 4]);
});

test('la cuisine et les semis y puisent (le sac d\'abord, puis le Silo) ; reprendre au sac', () => {
  const s = grenier();
  storeWithSilo(s, 'riz', 6);
  addItem(s, 'riz', 1);
  assertEqual(countWithSilo(s, 'riz'), 7);
  assertEqual(takeWithSilo(s, 'riz', 3), 3);
  assertEqual([countItem(s, 'riz'), auSilo(s, 'riz')], [0, 4], 'le sac d\'abord');
  assertEqual(takeWithSilo(s, 'riz', 9), 0, 'tout ou rien');
  const r = reprendreDuSilo(s, 'riz', 2);
  assertEqual([r.ok, r.n, countItem(s, 'riz'), auSilo(s, 'riz')], [true, 2, 2, 2]);
  assertEqual(reprendreDuSilo(s, 'carotte', 1).ok, false, 'pas un grain');
});

test('les artisans achètent les grains du Silo au coffre commun : payés au joueur, après le coffre', () => {
  const s = grenier();
  auCommunTest(s, 'houblon', 2, 'joueur');
  storeWithSilo(s, 'houblon', 10);
  const p = prixCommun('houblon');
  assertEqual(devisAuCommun(s, 'vg-essai', 'houblon', 12), 12 * p, 'le coffre et le Silo');
  assertEqual(devisAuCommun(s, 'vg-essai', 'houblon', 13), null, 'pas assez');
  const avant = s.pieces;
  const r = prendreAuCommun(s, 'vg-essai', 'houblon', 5);
  assertEqual([r.prix, r.joueur, s.pieces - avant], [5 * p, 5 * p, 5 * p]);
  assertEqual(auSilo(s, 'houblon'), 7, 'le coffre d\'abord (2), puis le Silo (3)');
  assertEqual(devisAuCommun(s, 'joueur', 'houblon', 1), null, 'le joueur n\'achète pas son propre Silo');
});

test('le voilier achète en gros un Silo plein : LOT grains, BONUS fois le prix', () => {
  const s = grenier();
  storeWithSilo(s, 'riz', G.LOT);
  assert(refusEnGros(s, 'riz').includes('plein'), 'pas plein');
  storeWithSilo(s, 'ble', siloPlace(s));
  assertEqual(siloPlein(s), true);
  assertEqual(refusEnGros(s, 'carotte'), 'Ce n\'est pas un grain.');
  assertEqual(prixEnGros(s, 'riz'), Math.round(G.LOT * sellPrice('riz', s) * G.BONUS));
  const avant = s.pieces, ventes = s.campagne.compteurs.ventesPort || 0, gain = prixEnGros(s, 'riz');
  const r = vendreEnGros(s, 'riz');
  assert(r.ok, r.error);
  assertEqual([r.sold, r.gain, s.pieces - avant, auSilo(s, 'riz')], [G.LOT, gain, gain, 0]);
  assertEqual(s.campagne.compteurs.ventesPort, ventes + gain, 'une vente au port (les paliers)');
  assert(!vendreEnGros(s, 'ble').ok, 'le Silo n\'est plus plein');
});

test('la vente en gros attend le port ouvert', () => {
  const s = grenier();
  storeWithSilo(s, 'ble', siloCapacity(s));
  s.awakeMs = awakeMsAtHour(23);
  assert(refusEnGros(s, 'ble'), 'le comptoir fermé la nuit');
});

test('un Silo plus petit rend au sac ce qui ne tient plus, le dernier grain d\'abord (majSilo)', () => {
  const s = grenier();
  const cap = siloCapacity(s);
  s.silo.ble = cap - 10;
  s.silo.grains = { riz: 10, houblon: 5 };   // (5 de trop, comme après une colonne retirée)
  majSilo(s);
  assertEqual([s.silo.ble, auSilo(s, 'riz'), auSilo(s, 'houblon'), countItem(s, 'houblon')], [cap - 10, 10, 0, 5]);
});
