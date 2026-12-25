/* Tests du foyer que marque une boîte aux lettres du village (js/engine/foyer-village.js ; docs/jeu.md § 8.4).
   Lancer seul : node tests/run-tests.mjs foyer-village */

import { renommer, testMaisonVillageois } from '../../js/engine/index.js';
import { foyerDeLaBoite } from '../../js/engine/foyer-village.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

// Une maison du village à trois lits (la famille a ses lits dans son foyer).
function maison() {
  const s = partie(7);
  const libre = testMaisonVillageois(s, 3);
  assert(libre.ok, libre.error);
  s.villageois = [];
  return { s, m: libre };
}
const habitant = (s, m, k, prenom, enfant = false) =>
  s.villageois.push({ id: `vg-${k}`, prenom, genre: 'm', perso: 1, maison: m.boite, lit: m.lits[k], enfant });

test('la boîte aux lettres : une maison à louer, puis celle de Gaston, puis chez deux', () => {
  const { s, m } = maison();
  let F = foyerDeLaBoite(s, m.boite);
  const libres = F.libres;
  assert(F.maison && libres > 0 && !F.habitants.length, 'des lits, personne');
  assertEqual(F.nom, 'Maison à louer');
  habitant(s, m, 0, 'Gaston');
  F = foyerDeLaBoite(s, m.boite);
  assertEqual(F.nom, 'Maison de Gaston');
  assertEqual(F.libres, libres - 1, 'son lit est pris');
  habitant(s, m, 1, 'Zoé', true);
  F = foyerDeLaBoite(s, m.boite);
  assertEqual(F.nom, 'Maison de Gaston', "l'enfant ne la nomme pas");
  assertEqual(F.habitants.map((v) => v.prenom).join(' '), 'Gaston Zoé');
  habitant(s, m, 2, 'Adèle');
  F = foyerDeLaBoite(s, m.boite);
  assertEqual(F.nom, 'Chez Gaston et Adèle');
  assertEqual(F.habitants[2].prenom, 'Zoé', "l'enfant en dernier");
});

test("la boîte aux lettres : « d' » devant une voyelle, le nom choisi, une boîte sans maison", () => {
  const { s, m } = maison();
  habitant(s, m, 0, 'Émile');
  assertEqual(foyerDeLaBoite(s, m.boite).nom, "Maison d'Émile");
  assert(renommer(s, 'maison', 'Les Glycines', m.boite).ok, 'renommée');
  assertEqual(foyerDeLaBoite(s, m.boite).nom, 'Les Glycines');
  const F = foyerDeLaBoite(s, 5);
  assert(!F.maison && !F.lits && !F.habitants.length, 'une boîte à personne');
});
