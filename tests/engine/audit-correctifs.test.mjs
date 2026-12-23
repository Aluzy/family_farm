/* Les correctifs de l'audit de décembre 2026 (chantier 1) :
   - un villageois qui achète au panier d'un autre reçoit ce qu'il a payé, et son plaisir (bourse.js) ;
   - arrêter une préparation : la suivante garde sa note, les ingrédients notés reviennent avec la leur (kitchen.js) ;
   - les gestes d'un villageois au travail ne vont pas au journal de la partie (journal.js enSilence) ;
   - la récompense des objectifs passe par la comptabilité (objectifs.js, compta.js).
   Lancer seul : node tests/run-tests.mjs audit-correctifs */

import { addItem, createNewGame, finishSetup, startRecipe, stopCurrent } from '../../js/engine/index.js';
import { changerStatut, prendrePart, ventesEntreVillageois } from '../../js/engine/bourse.js';
import { lotList } from '../../js/engine/inventory.js';
import { parNote } from '../../js/engine/etoiles.js';
import { ecouterJournal, enSilence, noter } from '../../js/engine/journal.js';
import { assert, assertEqual, atelier, avecPuits, test } from './aide.mjs';

function partie() {
  const s = createNewGame(9);
  finishSetup(s);
  return s;
}

test("l'achat au panier d'un voisin : la pomme va aux provisions de l'acheteur, avec son plaisir", () => {
  const s = partie();
  const w = { id: 'w', prenom: 'Paul', bourse: 0 },
    a = { id: 'a', prenom: 'Zoé', bourse: 100, gouts: { pomme: 'adore' } };
  s.villageois = [w, a];
  assert(changerStatut(s, 'w', true).ok, 'à son compte');
  addItem(s, 'pomme', 10);
  assert(prendrePart(s, w, { jour: s.day, produit: { pomme: 10 }, utilise: {} }, 100) > 0, 'son panier');
  assertEqual(ventesEntreVillageois(s), 1);
  assertEqual((a.provisions || {}).pomme, 1, 'la pomme est à elle');
  assert(a.plaisir && a.plaisir.jour === s.day && a.plaisir.bonheur > 0, 'son plaisir');
});

test('arrêter une préparation : la suivante garde sa note, les légumes notés reviennent notés', () => {
  const s = avecPuits(atelier({ stations: ['cuisine'] }));
  for (const k of ['carotte', 'oignon', 'patate']) addItem(s, k, 2, 3);
  assert(startRecipe(s, 'soupe_legumes').ok, 'la première');
  const r2 = startRecipe(s, 'soupe_legumes');
  assert(r2.ok && r2.enFile, 'la seconde en file');
  assertEqual(s.stations.cuisine.file[0].etoiles, 3);
  assert(stopCurrent(s, 'cuisine').ok);
  assertEqual(s.stations.cuisine.tache.etoiles, 3, 'la suivante, à 3 étoiles');
  assertEqual(parNote(lotList(s.inventaire, 'carotte')), [0, 0, 1, 0], 'la carotte rendue garde ses 3 étoiles');
  assert(stopCurrent(s, 'cuisine').ok);
  assertEqual(parNote(lotList(s.inventaire, 'oignon')), [0, 0, 2, 0], 'tout est rendu, noté');
});

test("le journal de la partie : rien n'y est noté en silence (un villageois au travail)", () => {
  const vus = [];
  const fin = ecouterJournal((t) => vus.push(t));
  try {
    noter('action', { action: 'x' });
    const r = enSilence(() => {
      noter('action', { action: 'y' });
      return 7;
    });
    assertEqual(r, 7);
    noter('action', { action: 'z' });
  } finally {
    fin();
  }
  assertEqual(vus.length, 2);
});
