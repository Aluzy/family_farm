/* ==========================================================================
   Tests du moteur : les gestes du jour (docs/jeu.md § 16, F20 ; js/engine/ile/gestes.js).
   - 8 gestes par jour et par outil au niveau 1, +1 par niveau ; ramasser, semer, récolter ne coûtent rien ;
   - un outil épuisé refuse ses gestes (les autres outils restent) ; l'automatisation ne coûte rien ;
   - un repas remet les compteurs à 0 ; un plat donne +1 par outil (+2 au restaurant) ; manger sans avoir rien entamé ne sert à rien ;
   - le lendemain : tout repart ; une journée sans repas en retire 1 ; une absence, rien ;
   - les plats du four et les fromages riches : des gestes de plus jusqu'à 22 h.
   Lancer seul : node tests/run-tests.mjs ile-gestes.
   ========================================================================== */

import {
  actionCost,
  actionsLeft,
  addItem,
  canAfford,
  DATA,
  eatSnack,
  gestesDe,
  gestesMax,
  gestesRestants,
  grantTech,
  plant,
  spendEnergy,
  testFillEnergy,
  testSetEnergyZero,
  testSetLevel,
  TIRED,
  water,
} from '../../js/engine/index.js';
import { assert, assertEqual, garden, gestesFaits, setInv, test } from './aide.mjs';

const G = DATA.PERSONNAGE.GESTES;
const aHeure = (s, h) => {
  s.awakeMs = (h - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
};

test('8 gestes par outil au niveau 1, +1 par niveau ; ramasser, semer, récolter ne coûtent rien', () => {
  const s = garden();
  testSetLevel(s, 1);
  assertEqual([G.PAR_JOUR, G.PAR_NIVEAU], [8, 1]);
  for (const o of Object.keys(G.OUTILS)) assertEqual(gestesMax(s, o), 8, o);
  testSetLevel(s, 10);
  assertEqual(gestesMax(s, 'houe'), 17, 'niveau 10 : 8 + 9');
  assertEqual(
    ['labourer', 'arroser', 'couper', 'piocher', 'faucher', 'pecher', 'cueillir', 'cuisiner'].map((a) =>
      actionCost(s, a),
    ),
    [1, 1, 1, 1, 1, 1, 1, 1],
  );
  assertEqual(
    ['ramasser', 'planter', 'recolter', 'fabriquer', 'moudre'].map((a) => [actionCost(s, a), actionsLeft(s, a)]),
    [
      [0, Infinity],
      [0, Infinity],
      [0, Infinity],
      [0, Infinity],
      [0, Infinity],
    ],
  );
  assert(plant(s, 'potager-1', 'carotte').ok);
  assertEqual(gestesFaits(s, 'houe'), 0, 'semer : rien');
  assert(water(s, 'potager-1').ok);
  assertEqual([gestesFaits(s, 'arrosoir'), gestesRestants(s, 'arrosoir')], [1, 16], 'arroser : un geste d’arrosoir');
});

test('un outil épuisé refuse ses gestes, les autres restent ; l’automatisation ne coûte rien', () => {
  const s = garden();
  testSetLevel(s, 1);
  for (let k = 0; k < 8; k++) spendEnergy(s, 'arroser');
  assertEqual([gestesRestants(s, 'arrosoir'), canAfford(s, 'arroser'), canAfford(s, 'couper')], [0, false, true]);
  assert(plant(s, 'potager-1', 'carotte').ok);
  assertEqual(water(s, 'potager-1').error, TIRED);
  assert(water(s, 'potager-1', true).ok, 'l’arrosage automatique ne prend pas de geste');
  testSetEnergyZero(s);
  assertEqual(canAfford(s, 'couper'), false, 'tout épuisé');
  testFillEnergy(s);
  assertEqual(gestesRestants(s, 'hache'), 8, 'tout rendu');
});

test('un repas relance les gestes ; un plat donne +1 par outil ; manger sans rien avoir entamé ne sert à rien', () => {
  const s = garden();
  testSetLevel(s, 1);
  setInv(s, { carotte: 2, pain: 1 });
  assertEqual(eatSnack(s, 'carotte').ok, false, 'rien d’entamé : il le garde');
  for (let k = 0; k < 8; k++) spendEnergy(s, 'couper');
  spendEnergy(s, 'labourer');
  const r = eatSnack(s, 'carotte');
  assertEqual(
    [r.ok, r.plat, gestesRestants(s, 'hache'), gestesRestants(s, 'houe')],
    [true, false, 8, 8],
    'tout repart',
  );
  assertEqual(eatSnack(s, 'graine_carotte').ok, false, 'ne se mange pas');
  const p = eatSnack(s, 'pain');
  assertEqual([p.ok, p.plat, gestesMax(s, 'hache')], [true, true, 8 + G.PLAT], 'le pain, un plat : +1');
  spendEnergy(s, 'couper');
  addItem(s, 'carotte', 1);
  eatSnack(s, 'carotte');
  assertEqual(gestesMax(s, 'hache'), 8, 'le repas suivant, de base : le +1 s’en va');
  // (le restaurant bâti : un plat donne une de plus, comme aux villageois)
  s.economie.faits = [...(s.economie.faits || []), { sorte: 'restaurant' }];
  spendEnergy(s, 'couper');
  addItem(s, 'pain', 1);
  eatSnack(s, 'pain');
  assertEqual(gestesMax(s, 'hache'), 8 + G.PLAT + DATA.VILLAGE.CADENCE.RESTAURANT, 'au restaurant : +2');
});

test('le lendemain : tout repart ; une journée sans repas en retire 1 ; une absence, rien', () => {
  const s = garden();
  testSetLevel(s, 1);
  spendEnergy(s, 'couper');
  s.day += 1;
  assertEqual([gestesRestants(s, 'hache'), gestesMax(s, 'hache')], [8 - G.FAIM, 8 - G.FAIM], 'rien mangé hier : −1');
  setInv(s, { carotte: 1 });
  spendEnergy(s, 'couper');
  assert(eatSnack(s, 'carotte').ok);
  assertEqual(gestesMax(s, 'hache'), 8 - G.FAIM, 'la faim d’hier vaut pour la journée');
  s.day += 1;
  assertEqual(gestesMax(s, 'hache'), 8, 'il a mangé hier : rien de moins');
  gestesDe(s);
  s.day += 5;
  assertEqual(gestesMax(s, 'hache'), 8, 'une absence ne retire rien');
  assertEqual(G.MIN, 1);
});

test('les plats du four et les fromages riches : des gestes de plus jusqu’à 22 h', () => {
  const s = garden();
  testSetLevel(s, 1);
  aHeure(s, 9);
  setInv(s, { raclette: 1 });
  assert(eatSnack(s, 'raclette').ok);
  assertEqual(gestesMax(s, 'houe'), 8 + G.PLAT + 3, 'la raclette : le plat +1, son effet +3');
  aHeure(s, 22);
  assertEqual(gestesMax(s, 'houe'), 8 + G.PLAT, 'à 22 h, l’effet passe');
});

test('l’Arbre des technologies : des gestes de plus, la faim d’hier oubliée, tout repas compté comme un plat', () => {
  const s = garden();
  testSetLevel(s, 1);
  grantTech(s, 'out_socs');
  assertEqual([gestesMax(s, 'houe'), gestesMax(s, 'hache')], [10, 8], 'les socs : +2 à la houe');
  grantTech(s, 'out_platine');
  assertEqual(
    ['houe', 'hache', 'pioche', 'canne', 'arrosoir'].map((o) => gestesMax(s, o)),
    [12, 10, 10, 10, 8],
    'le platine : +2 à la hache, la pioche, la houe, la canne',
  );
  spendEnergy(s, 'couper');
  s.day += 1;
  assertEqual(gestesMax(s, 'hache'), 10 - G.FAIM, 'rien mangé hier : −1');
  grantTech(s, 'fa_sommeil');
  assertEqual(gestesMax(s, 'hache'), 10, 'le Bon sommeil : rien de moins');
  grantTech(s, 'fa_gouter');
  setInv(s, { carotte: 1 });
  spendEnergy(s, 'couper');
  assertEqual(
    [eatSnack(s, 'carotte').plat, gestesMax(s, 'hache')],
    [false, 10 + G.PLAT],
    'le Goûter : une carotte vaut un plat',
  );
});
