/* ==========================================================================
   Tests du moteur : les étoiles (F24, js/engine/etoiles.js ; docs/jeu.md § 5.3). Une récolte qui se cuisine a une
   note de 1 à 4 étoiles : 4 quand la houe, l'arrosoir, l'agriculture, l'engrais et la lune du semis sont au
   maximum ; sinon tirée, rarement plus d'une étoile avec des outils de niveau 1. La note voyage dans les lots (une
   seule pile par objet), fait la note d'un plat et son prix de vente.
   Lancer seul : node tests/engine/etoiles.test.mjs
   ========================================================================== */

import { chances, estNote, etoilesDe, noteDuPlat, parNote, prixNote, valeurCulture } from '../../js/engine/etoiles.js';
import { harvestPlot, maxStage, plant, waterPlot } from '../../js/engine/crops.js';
import { casesPrises, lotList, poserAuSol } from '../../js/engine/inventory.js';
import { encaisserVente } from '../../js/engine/market.js';
import { ramasserMorceau } from '../../js/engine/outils.js';
import { addItem, countItem, DATA, findPlot, startRecipe, takeItem } from '../../js/engine/index.js';
import { assert, assertEqual, atelier, avecPuits, garden, runFor, test, tireless } from './aide.mjs';

const PLEINE = 6; // (le 6e jour du mois : la pleine lune, data/crops.json LUNE.PHASES)
const SEUILS = DATA.COMPETENCES.SEUILS;

// Un potager où tout est au maximum (ou au minimum) : la houe, l'arrosoir, l'agriculture.
function potager(max = true) {
  const s = garden();
  s.potager.houe = true;
  s.outils.niveauHoue = max ? DATA.HOUE.NIVEAUX.length : 1;
  s.outils.niveauArrosoir = max ? DATA.ARROSOIR.NIVEAUX.length : 1;
  s.competences = { pts: { agriculture: max ? SEUILS[SEUILS.length - 1] : 0 } };
  return s;
}

// Sème `culture` sur `id`, l'arrose (à la main), l'engraisse si `engrais`, la fait mûrir, la récolte : → ses étoiles.
function recolte(s, id, culture, engrais) {
  tireless(s);
  addItem(s, DATA.CULTURES[culture].graines.item, 1);
  assert(plant(s, id, culture).ok, 'semer');
  const p = findPlot(s, id);
  s.arrosoir.charges = 10;
  assert(waterPlot(s, p).ok, 'arroser');
  if (engrais) p.note.engrais = true;
  p.stade = maxStage(p);
  const r = harvestPlot(s, p, false, true);
  assert(r.ok, r.error);
  return r.notes ? r.notes[culture] || 1 : 1;
}

test('ce qui se note : les récoltes qui se cuisinent et leurs plats ; pas les graines, ni les colorants', () => {
  for (const o of ['carotte', 'tomate', 'ble', 'raisin', 'soupe_legumes', 'pain', 'farine']) assert(estNote(o), o);
  for (const o of ['graine_carotte', 'graine_tournesol', 'bois', 'colorant_vert', 'oeuf']) assert(!estNote(o), o);
});

test('tout au maximum, un jour de pleine lune, avec de l’engrais : 4 étoiles, toujours', () => {
  const s = potager(true);
  s.day = PLEINE;
  for (let i = 0; i < 5; i++) assertEqual(recolte(s, 'potager-1', 'carotte', true), 4, `récolte ${i + 1}`);
  // sans l'engrais, ou un autre jour : plus de 4 étoiles
  assert(recolte(s, 'potager-1', 'carotte', false) < 4, 'sans engrais');
  s.day = PLEINE + 3;
  assert(recolte(s, 'potager-1', 'carotte', true) < 4, 'pas à la pleine lune');
});

test('la parcelle garde la houe du labour, l’agriculture et la lune du semis, l’arrosoir le plus bas', () => {
  const s = potager(true);
  s.day = PLEINE;
  assert(plant(s, 'potager-1', 'carotte').ok);
  const p = findPlot(s, 'potager-1');
  assertEqual([p.note.houe, p.note.agriculture, p.note.lune], [DATA.HOUE.NIVEAUX.length, 10, true]);
  s.outils.niveauArrosoir = 2;
  assert(waterPlot(s, p).ok);
  assertEqual(p.note.arrosoir, 2);
  p.arrose = false;
  s.outils.niveauArrosoir = DATA.ARROSOIR.NIVEAUX.length;
  assert(waterPlot(s, p).ok);
  assertEqual(p.note.arrosoir, 2, 'le plus bas compte');
  const v = valeurCulture(p);
  assert(!v.parfait && v.score > 0.5 && v.score < 1, `score ${v.score}`);
});

test('des outils de niveau 1 et une compétence basse : rarement plus d’une étoile', () => {
  const s = potager(false);
  s.day = PLEINE + 3;
  const n = [0, 0, 0, 0, 0];
  for (let i = 0; i < 400; i++) {
    s.competences = { pts: { agriculture: 0 } }; // (chaque geste fait monter l'agriculture : on la garde au plus bas)
    n[recolte(s, 'potager-1', 'carotte', false)] += 1;
  }
  assertEqual(n[4], 0, 'jamais la violette');
  assert(n[2] + n[3] > 0 && n[2] + n[3] < 80, `plus d'une étoile : ${n[2] + n[3]} / 400`);
  assert(n[3] < 20, `trois étoiles : ${n[3]}`);
  const c = chances(1);
  assert(c.trois + c.deux > 60, 'tout presque au maximum : souvent 2 ou 3 étoiles');
});

test('une seule pile : des notes différentes, une case ; les lots gardent leur note', () => {
  const s = garden();
  s.inventaire = {};
  addItem(s, 'carotte', 10, 1);
  addItem(s, 'carotte', 5, 3);
  addItem(s, 'carotte', 2, 4);
  addItem(s, 'carotte', 3, 3);
  assertEqual(casesPrises(s.inventaire), 1, 'une case');
  assertEqual(parNote(lotList(s.inventaire, 'carotte')), [10, 0, 8, 2]);
  // (on prend d'abord la moins notée : on garde la meilleure)
  const pris = [];
  takeItem(s, 'carotte', 12, pris);
  assertEqual(
    pris.map((p) => [p.qty, p.etoiles]),
    [
      [10, 1],
      [2, 3],
    ],
  );
  assertEqual(parNote(lotList(s.inventaire, 'carotte')), [0, 0, 6, 2]);
});

test('au sol, un tas par note ; ramassé, il garde la sienne', () => {
  const s = garden();
  s.inventaire = {};
  const [a] = poserAuSol(s, 'tomate', 4, null, null, 3);
  const [b] = poserAuSol(s, 'tomate', 2, null, null, 1);
  assert(a !== b && a.etoiles === 3 && !b.etoiles, 'deux tas');
  assert(ramasserMorceau(s, a.n).ok);
  assertEqual(parNote(lotList(s.inventaire, 'tomate')), [0, 0, 4, 0]);
});

test('la note d’un plat : la moyenne de ses ingrédients notés ; la violette si tous l’ont', () => {
  assertEqual(
    noteDuPlat([
      { qty: 2, etoiles: 4 },
      { qty: 1, etoiles: 4 },
    ]),
    4,
  );
  assertEqual(
    noteDuPlat([
      { qty: 2, etoiles: 4 },
      { qty: 1, etoiles: 3 },
    ]),
    3,
    'pas tous violets : 3 au plus',
  );
  assertEqual(noteDuPlat([{ qty: 1, etoiles: 3 }, { qty: 1, etoiles: 2 }, { qty: 1 }]), 2);
  assertEqual(noteDuPlat([]), 1);
  // à la cuisine : une soupe de carottes, oignons et patates notés
  const s = avecPuits(atelier({ stations: ['cuisine'] }));
  addItem(s, 'carotte', 1, 3);
  addItem(s, 'oignon', 1, 3);
  addItem(s, 'patate', 1, 2);
  const r = startRecipe(s, 'soupe_legumes');
  assert(r.ok, r.error);
  runFor(s, 40);
  assertEqual(countItem(s, 'soupe_legumes'), 1);
  assertEqual(parNote(lotList(s.inventaire, 'soupe_legumes')), [0, 0, 1, 0], 'la soupe a 3 étoiles');
});

test('le prix : ×1, ×1,3, ×1,7, ×2 selon la note', () => {
  assertEqual(
    [1, 2, 3, 4].map((e) => prixNote(10, e)),
    [10, 13, 17, 20],
  );
  assertEqual(etoilesDe({ etoiles: 9 }), 4);
  const s = garden();
  const avant = s.pieces;
  const gain = encaisserVente(s, 'carotte', 3, 'Vente', [
    { qty: 1, etoiles: 1 },
    { qty: 2, etoiles: 4 },
  ]);
  const p = encaisserVente(s, 'carotte', 1, 'Vente');
  assertEqual(gain, p + 2 * prixNote(p, 4), 'une à une étoile, deux violettes');
  assert(s.pieces > avant);
});
