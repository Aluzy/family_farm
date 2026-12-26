/* ==========================================================================
   Tests du moteur : Lot 3 : inventaire par lots, Marché (la péremption est retirée).
   Lancer seul : node --test tests/engine/inventaire.test.mjs (ou node tests/run-tests.mjs inventaire).
   ========================================================================== */

import { addItem, buyItem, buyPrice, countItem, createInitialState, DATA, depenserMembre, harvest, inventoryCounts, isBuyable, isPerishable, lotsOf, mangerMembre, mangeurs, marketCoef, marketFloor, reparerPartie, sellItem, sleep, takeItem, testAddFood, testBatir, tick } from '../../js/engine/index.js';
import {
  assertEqual, garden, plantRipe, reach, setInv, test, testBase, versBoite,
} from './aide.mjs';

/* ---------- Lot 3 : inventaire par lots, Marché ---------- */

// Compte les unités d'un item selon l'origine de leurs lots.
function countByOrigin(s, item, origin) {
  return lotsOf(s, item).filter((l) => l.origin === origin).reduce((t, l) => t + l.qty, 0);
}

test('DATA : les aliments frais (l\'onglet Frais, le frigo, le compost) ; rien ne périme', () => {
  for (const k of ['viande_mouton', 'tomate', 'oeuf', 'carotte', 'pomme', 'pain', 'patate', 'lait', 'ble', 'omelette']) assertEqual(isPerishable(k), true, k);
  for (const k of ['conserve', 'graine_carotte', 'graine_tomate', 'farine', 'huile', 'laine', 'biere_artisanale', 'confiture_fraises', 'bocal_legumes']) {
    assertEqual(isPerishable(k), false, k);
  }
  assertEqual(DATA.FRAIS_CATEGORIE, ['plat']);
  assertEqual('CONSERVATION' in DATA, false);
});

test('DATA Lot 3 : coefficients du Marché', () => {
  assertEqual(DATA.MARCHE.PLANCHER, { defaut: 120, graine: 200 });
  assertEqual(DATA.MARCHE.PAS, 10);
  assertEqual(marketFloor('carotte'), 120);
  assertEqual(marketFloor('conserve'), 120);
  assertEqual(marketFloor('graine_carotte'), 200);
  assertEqual(createInitialState(1).marche, {});
});

test('lots : un ajout crée un lot d\'origine « produit »', () => {
  const s = garden();
  addItem(s, 'carotte', 6);
  assertEqual(lotsOf(s, 'carotte'), [{ qty: 6, origin: 'produit' }]);
  addItem(s, 'carotte', 2); // même origine : le lot grossit
  assertEqual(lotsOf(s, 'carotte'), [{ qty: 8, origin: 'produit' }]);
  addItem(s, 'graine_tomate', 3);
  assertEqual('nightsLeft' in lotsOf(s, 'graine_tomate')[0], false, 'un lot ne compte plus de nuits');
  assertEqual(countItem(s, 'carotte'), 8);
});

test('lots : les conserves et le kit de départ, leur origine', () => {
  const s = createInitialState(1);
  assertEqual(lotsOf(s, 'conserve'), [{ qty: 160, origin: 'acheté' }], 'les conserves comptent comme achetées');
  assertEqual(lotsOf(s, 'patate'), [{ qty: 6, origin: 'produit' }]);
  assertEqual(lotsOf(s, 'graine_carotte'), [{ qty: 10, origin: 'produit' }]);
  addItem(s, 'conserve', 5);
  assertEqual(countByOrigin(s, 'conserve', 'acheté'), 165);
});

test('retrait : toujours dans le premier lot', () => {
  const s = garden();
  setInv(s, {});
  s.inventaire.carotte = [{ qty: 5, origin: 'produit' }, { qty: 3, origin: 'acheté' }]; // deux origines : deux lots
  assertEqual(lotsOf(s, 'carotte'), [
    { qty: 5, origin: 'produit' },
    { qty: 3, origin: 'acheté' },
  ]);
  assertEqual(takeItem(s, 'carotte', 6), 6);
  assertEqual(lotsOf(s, 'carotte'), [{ qty: 2, origin: 'acheté' }], 'le premier lot part en entier, puis 1 du second');
  assertEqual(takeItem(s, 'carotte', 9), 2);
  assertEqual('carotte' in s.inventaire, false);
});

test('rien ne périme : les nuits passent, les aliments restent', () => {
  const s = garden();
  setInv(s, { conserve: 100, tomate: 4, carotte: 3 });
  s.famille.reserve = { tomate: 4, carotte: 3 };
  for (let i = 0; i < 12; i++) {
    s.awakeMs = 30000;
    const r = sleep(s);
    assertEqual('perimes' in r, false);
  }
  assertEqual([countItem(s, 'tomate'), countItem(s, 'carotte')], [4, 3]);
});

// L'ordre dans lequel un membre affamé mange (les clés de ce qu'il a mangé, dans l'ordre).
// (ce qui est dans l'inventaire passe dans la boîte, où la famille mange)
function ordreRepas(s) {
  versBoite(s);
  const m = mangeurs(s)[0];
  depenserMembre(s, m.id, 80);
  return Object.keys(mangerMembre(s, m).mange);
}

test('ordre de consommation : par valeur décroissante ; les conserves en dernier', () => {
  const s = garden();
  setInv(s, { conserve: 100, tomate: 2, courgette: 2 });
  s.famille.reserve = {};
  assertEqual(ordreRepas(s), ['courgette', 'tomate', 'conserve']);
});

test('Marché : prix d\'achat = prix de vente × coefficient, plancher 1,2', () => {
  const s = garden();
  assertEqual(marketCoef(s, 'patate'), 120);
  // Lot 12 : prix de vente doublés (patate 4, carotte 2, courgette 4), × 120 %
  // arrondi à l'entier supérieur (4,8 → 5 ; 2,4 → 3).
  assertEqual(buyPrice(s, 'patate'), 5);
  assertEqual(buyPrice(s, 'carotte'), 3);
  assertEqual(buyPrice(s, 'courgette'), 5);
  // fiche 7c : la calèche ne vend plus que les semences (la patate se plante ; la carotte, sa graine)
  assertEqual([isBuyable('carotte'), isBuyable('patate'), isBuyable('graine_carotte')], [false, true, true]);
});

test('Marché : le prix d\'achat monte de 0,1 de coefficient par unité, unité par unité', () => {
  const s = garden();
  s.pieces = 100;
  const paid = [];
  for (let i = 0; i < 3; i++) {
    const before = s.pieces;
    const r = buyItem(s, 'patate');
    assertEqual([r.ok, r.bought], [true, 1]);
    paid.push(before - s.pieces);
    assertEqual(r.cost, paid[i]);
  }
  // Lot 12 : patate à 4 × coefficient 120 %, 130 %, 140 % = 4,8 ; 5,2 ; 5,6,
  // arrondis à l'entier supérieur.
  assertEqual(paid, [5, 6, 6]);
  assertEqual(marketCoef(s, 'patate'), 150);
  assertEqual(buyPrice(s, 'patate'), 6);
  assertEqual(countItem(s, 'patate'), 9, '6 de départ + 3');
  // un achat de plusieurs unités reprend le même chemin, le prix montant entre chacune
  const t = garden();
  t.pieces = 100;
  const r = buyItem(t, 'patate', 3);
  assertEqual([r.bought, r.cost], [3, 17]);
  assertEqual(t.pieces, 83);
});

test('Marché : la vente est au prix fixe et fait baisser le coefficient de 0,1 par unité', () => {
  const s = garden();
  s.pieces = 100;
  buyItem(s, 'patate', 3); // coefficient 150 %
  const before = s.pieces;
  const r = sellItem(s, 'patate', 2);
  // Lot 12 : patate vendue 4 pièces (au lieu de 2) l'unité.
  assertEqual([r.ok, r.sold, r.gain], [true, 2, 8]);
  assertEqual(s.pieces, before + 8, 'prix de vente fixe : 4 pièces par patate');
  assertEqual(marketCoef(s, 'patate'), 130);
  assertEqual(buyPrice(s, 'patate'), 6, 'vendre 2 patates ramène le prix à 5,2, arrondi à 6');
  // la vente ne dépend ni de l'âge ni de l'origine (la conserve n'est pas
  // une production de la ferme : son prix reste inchangé à 3)
  assertEqual(sellItem(s, 'conserve', 10).gain, 30);
});

test('Marché : le coefficient ne descend jamais sous le plancher de 1,2', () => {
  const s = garden();
  sellItem(s, 'patate', 5);
  assertEqual(marketCoef(s, 'patate'), 120);
  assertEqual(buyPrice(s, 'patate'), 5);
  buyItem(s, 'carotte', 1); // acheté : 130 % — puis vendu 10 : bloqué à 120 %
  addItem(s, 'carotte', 10);
  sellItem(s, 'carotte', 11);
  assertEqual(marketCoef(s, 'carotte'), 120);
  assertEqual(s.marche, {}, 'un coefficient revenu à son plancher n\'est plus noté');
});

test('Marché : graines, coefficient de départ et plancher à 2,0', () => {
  const s = garden();
  assertEqual(marketCoef(s, 'graine_carotte'), 200);
  assertEqual(buyPrice(s, 'graine_carotte'), 2);
  s.pieces = 50;
  buyItem(s, 'graine_carotte');
  assertEqual(marketCoef(s, 'graine_carotte'), 210);
  assertEqual(buyPrice(s, 'graine_carotte'), 3, '1 × 210 % = 2,1, arrondi à 3');
  assertEqual(s.pieces, 48);
  // en vendre ne descend jamais sous 200 %
  sellItem(s, 'graine_carotte', 8);
  assertEqual(marketCoef(s, 'graine_carotte'), 200);
  assertEqual(buyPrice(s, 'graine_carotte'), 2);
  assertEqual(buyPrice(s, 'graine_tomate'), 2);
});

test('Marché : les coefficients sont propres à chaque item et ne redescendent pas avec le temps', () => {
  const s = garden();
  s.pieces = 200;
  buyItem(s, 'patate', 4);
  assertEqual(marketCoef(s, 'patate'), 160);
  assertEqual(marketCoef(s, 'carotte'), 120);
  const c = marketCoef(s, 'patate');
  for (let i = 0; i < 12; i++) {
    s.awakeMs = 30000;
    sleep(s);
    tick(s, 5);
  }
  assertEqual(marketCoef(s, 'patate'), c, 'aucune baisse avec les nuits ni le temps');
});

test('Marché : les conserves ne s\'achètent pas', () => {
  const s = garden();
  s.pieces = 500;
  assertEqual(isBuyable('conserve'), false);
  const r = buyItem(s, 'conserve');
  assertEqual(r.ok, false);
  assertEqual([s.pieces, countItem(s, 'conserve')], [500, 160]);
  assertEqual(s.marche, {});
  assertEqual(buyItem(s, 'inconnu').ok, false);
});

test('Marché : achat refusé sans pièces, et un achat multiple s\'arrête quand elles manquent', () => {
  const s = garden();
  setInv(s, {});
  s.pieces = 1;
  const r = buyItem(s, 'patate');
  assertEqual(r.ok, false);
  assertEqual([s.pieces, countItem(s, 'patate')], [1, 0]);
  // Lot 12 : patate à 4 pièces : 4,8 puis 5,2 → 5 puis 6 pièces (arrondi
  // supérieur) : 1 unité, la 2e dépasse les 3 pièces restantes.
  s.pieces = 8;
  const r2 = buyItem(s, 'patate', 5);
  assertEqual([r2.ok, r2.bought, r2.cost], [true, 1, 5]);
  assertEqual(s.pieces, 3);
  assertEqual(marketCoef(s, 'patate'), 130);
});

test('Marché : un item acheté arrive avec l\'origine « acheté »', () => {
  const s = garden();
  setInv(s, {});
  addItem(s, 'patate', 3);
  s.pieces = 50;
  buyItem(s, 'patate', 2);
  const lots = lotsOf(s, 'patate');
  assertEqual(lots, [
    { qty: 3, origin: 'produit' },
    { qty: 2, origin: 'acheté' },
  ]);
  assertEqual([countByOrigin(s, 'patate', 'produit'), countByOrigin(s, 'patate', 'acheté')], [3, 2]);
  buyItem(s, 'graine_tomate');
  assertEqual(lotsOf(s, 'graine_tomate').slice(-1)[0].origin, 'acheté');
});

testBase('origine des lots : une récolte donne « produit », le Marché « acheté »', () => {
  const s = garden();
  setInv(s, { graine_tomate: 1 });
  plantRipe(s, 'potager-1', 'tomate');
  assertEqual(harvest(s, 'potager-1', true).ok, true);
  assertEqual(countByOrigin(s, 'tomate', 'produit'), 10);
  assertEqual(countByOrigin(s, 'tomate', 'acheté'), 0);
  s.pieces = 20;
  buyItem(s, 'graine_tomate', 2);
  assertEqual(countByOrigin(s, 'graine_tomate', 'acheté'), 2);
  assertEqual(countItem(s, 'tomate'), 10);
});

test('vente : retire le premier lot, refuse sans stock et ignore les quantités folles', () => {
  const s = garden();
  setInv(s, {});
  addItem(s, 'carotte', 8);
  const r = sellItem(s, 'carotte', 5);
  // Lot 12 : carotte vendue 2 pièces (au lieu de 1) l'unité.
  assertEqual([r.sold, r.gain], [5, 10]);
  assertEqual(lotsOf(s, 'carotte'), [{ qty: 3, origin: 'produit' }]);
  assertEqual(sellItem(s, 'carotte', 99).sold, 3, 'plafonné au stock');
  assertEqual(sellItem(s, 'carotte', 1).ok, false, 'plus rien à vendre');
  assertEqual(sellItem(s, 'tomate', 0).ok, false);
  assertEqual(sellItem(s, 'tomate', 'abc').ok, false);
  assertEqual(sellItem(s, 'inconnu', 1).ok, false);
});

test('les 10 nouvelles cultures : récolte stockée dans l\'inventaire, puis vendable', () => {
  const s = garden();
  s.pieces = 5000;
  testBatir(reach(s, 'serre'), 'serre');
  addItem(s, 'graine_oignon', 1);
  addItem(s, 'riz', 1);
  addItem(s, 'cacao', 1);
  plantRipe(s, 'potager-1', 'oignon');
  plantRipe(s, 'potager-2', 'riz');
  plantRipe(s, 'serre-1', 'cacao');
  // Version 1.6 : plus de saisons, le rendement de base partout (oignon 8, riz 10, cacao 5).
  assertEqual(harvest(s, 'potager-1').items.oignon, 8);
  assertEqual(harvest(s, 'potager-2').items.riz, 10);
  assertEqual(harvest(s, 'serre-1').items.cacao, 5);
  assertEqual([countItem(s, 'oignon'), countItem(s, 'riz'), countItem(s, 'cacao')], [8, 10, 5], 'récoltes bien dans l\'inventaire');
  // (F24 : la récolte a sa note, tirée ; à une étoile, le prix de base : tests/engine/etoiles.test.mjs pour les autres)
  for (const k of ['oignon', 'riz', 'cacao']) for (const l of s.inventaire[k] || []) delete l.etoiles;
  // Lot 12 : prix de vente doublés (oignon 2, riz 2, cacao 16).
  assertEqual(sellItem(s, 'oignon', 8), { ok: true, sold: 8, gain: 16 });
  assertEqual(sellItem(s, 'riz', 10), { ok: true, sold: 10, gain: 20 });
  assertEqual(sellItem(s, 'cacao', 5), { ok: true, sold: 5, gain: 80 }, '5 × 16 : le cacao se vend cher, comme prévu');
  assertEqual([countItem(s, 'oignon'), countItem(s, 'riz'), countItem(s, 'cacao')], [0, 0, 0]);
});

test('mode test Lot 3 : 20 de chaque aliment', () => {
  const s = garden();
  setInv(s, { conserve: 5 });
  testAddFood(s);
  // Lot 5 : la viande, les fruits, le pain et les plats sont aussi des aliments.
  // Lot « 10 cultures » : oignon, ail, poivron, épinard, fraise et riz sont
  // comestibles (contrairement à houblon/cacao/vanille/café, mangeable: false,
  // absents d'ici) — ajoutés à la suite dans DATA.OBJETS, donc à la fin ici.
  // Les trois anciennes viandes et le lait sont à la fin des objets de base
  // (après café), donc juste avant les plats ; la paille, elle, ne se mange pas.
  // Nouvelles recettes : ajoutées à DATA.OBJETS par registerDishItems(),
  // dans l'ordre de déclaration de DATA.RECETTES, donc après tarte_pommes.
  // Version 1.1 : les quatre plats retirés du livre (DATA.PLATS_RETIRES)
  // restent des aliments, ajoutés tout à la fin.
  // Les poissons de la ferme (truite, brochet) sont rangés avec le bois et la pierre, après la poire.
  assertEqual(inventoryCounts(s), {
    conserve: 25, carotte: 20, patate: 20, tomate: 20, courgette: 20, aubergine: 20, oeuf: 20,
    viande_mouton: 20, pomme: 20, poire: 20, cerise: 20, abricot: 20, peche: 20, truite: 20, brochet: 20, omble: 20, dorade: 20, anchois: 20, sardine: 20, goujon: 20, saumon: 20, bar: 20,
    // (les poissons ajoutés : lacs, mer, fond de la mer)
    carpe: 20, gardon: 20, tanche: 20, perche: 20, anguille: 20, maquereau: 20, merlan: 20, rouget: 20, sole: 20, thon: 20, congre: 20, lotte: 20,
    // (l'île à bâtir, I5c : la faisselle et la tomme de cave du fromager)
    faisselle: 20, tomme_cave: 20,
    oignon: 20, ail: 20, poivron: 20, epinard: 20, fraise: 20, raisin: 20, ail_ours: 20, salicorne: 20, riz: 20,
    viande_boeuf: 20, viande_volaille: 20, lait: 20, lait_alpage: 20,
    // version 1.5 : denrées de la ville et de la cueillette (le sucre et les épices ne se mangent pas)
    poisson: 20, miel: 20,
    // les produits des boutiques de la ville (étape 5b ; l'ordinateur ne se mange pas)
    croissant: 20, pizza: 20, burger: 20, frites: 20,
    fromage_alpage: 20, champignon: 20, cepe: 20, mousseron: 20, girolle: 20, myrtille: 20, baies: 20, chataigne: 20, noix_coco: 20,
    // les mûres des ronciers du grand monde (fiche 6a)
    mures: 20,
    pain: 20, omelette: 20, ratatouille: 20, gratin_patates: 20, compote: 20, jus_fruits: 20, tarte_pommes: 20,
    soupe_legumes: 20, salade_tomates: 20, quiche_epinards: 20, fromage_frais: 20, riz_au_lait: 20,
    pain_ail: 20, tarte_fraises: 20, confiture_fraises: 20,
    chocolat_chaud: 20, cafe_boisson: 20, creme_vanille: 20, biere_artisanale: 20,
    bocal_legumes: 20,
    omelette_champignons: 20, poisson_grille: 20, raclette: 20, creme_marrons: 20, lait_coco: 20, gateau_coco: 20, tarte_myrtilles: 20, pain_epices: 20, mayonnaise: 20, quenelle_poisson: 20,
    ragout: 20, poivrons_farcis: 20, roti_boeuf: 20, poulet_roti_ail: 20,
  });
  assertEqual(countItem(s, 'paille'), 0, 'la paille n\'est pas un aliment');
  assertEqual(countItem(s, 'graine_carotte'), 0, 'les graines ne sont pas des aliments');
  assertEqual(countItem(s, 'farine') + countItem(s, 'huile'), 0, 'ni la farine ni l\'huile');
  assertEqual(countItem(s, 'cacao') + countItem(s, 'vanille') + countItem(s, 'cafe') + countItem(s, 'houblon'), 0, 'les cultures de rente non plus');
});

test('sérialisation JSON : lots et coefficients font l\'aller-retour', () => {
  const s = reach(createInitialState(3), 'marche');
  s.pieces = 100;
  buyItem(s, 'patate', 3);
  const copy = JSON.parse(JSON.stringify(s));
  assertEqual(copy, s);
  assertEqual(marketCoef(copy, 'patate'), 150);
});

test('sauvegarde d\'avant : les lots perdent leurs nuits et se regroupent ; les appareils, leur usure', () => {
  const s = garden();
  s.inventaire.carotte = [{ qty: 2, nightsLeft: 1, origin: 'produit' }, { qty: 3, nightsLeft: 6, origin: 'produit' }, { qty: 1, nightsLeft: 4, origin: 'acheté' }];
  s.inventaire.tomate = [{ qty: 4, nightsLeft: 2, origin: 'produit', etoiles: 2 }, { qty: 1, nightsLeft: 5, origin: 'produit' }];
  s.panneaux[0].usure = 100;
  s.panneaux[0].usureMs = 1200;
  s.panneaux[0].allume = false;
  s.nuit.perdus = { pomme: 3 };
  const r = reparerPartie(JSON.parse(JSON.stringify(s)));
  const t = r.state || r;
  assertEqual(t.inventaire.carotte, [{ qty: 5, origin: 'produit' }, { qty: 1, origin: 'acheté' }]);
  assertEqual(t.inventaire.tomate, [{ qty: 1, origin: 'produit' }, { qty: 4, origin: 'produit', etoiles: 2 }]);
  assertEqual(['usure' in t.panneaux[0], 'usureMs' in t.panneaux[0], t.panneaux[0].allume], [false, false, true], 'en panne, il se rallume');
  assertEqual('perdus' in t.nuit, false);
});
