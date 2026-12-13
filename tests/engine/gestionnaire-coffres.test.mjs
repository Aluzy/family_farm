/* ==========================================================================
   Tests du gestionnaire de coffres (docs/jeu.md § 7 ; data/recipes.json, js/ui/gestionnaire.js).
   - il se fabrique à l'Atelier et se pose, un seul sur l'île ;
   - il ouvre la fenêtre « gestionnaire » (js/carte/ferme/config.js), qui liste les coffres du joueur, pas ceux des
     villageois.
   Lancer seul : node tests/run-tests.mjs gestionnaire-coffres.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { addItem, DATA, listeCoffres, poserBloc, poseStatus } from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const W = DATA.ILE.TAILLE;
function caseLibre(s, de = W * 30) {
  for (let i = de; i < W * W; i++) if (poseStatus(s, 'gestionnaire_coffres', i).ok) return i;
  return null;
}

test('le gestionnaire : une recette de l\'Atelier, un bloc unique de la catégorie Maison', () => {
  const r = DATA.ATELIER.RECETTES.gestionnaire_coffres, b = DATA.ATELIER.BLOCS.gestionnaire_coffres;
  assert(r && r.sortie.gestionnaire_coffres === 1, 'la recette');
  assert(b && b.unique && b.objet === 'gestionnaire_coffres', 'le bloc, unique');
  assert(DATA.OBJETS.gestionnaire_coffres, "l'objet");
  assert(DATA.ATELIER.CATEGORIES.maison.blocs.includes('gestionnaire_coffres'), 'dans Maison');
});

test('il se pose, un seul ; il ne compte pas comme un coffre', () => {
  const s = partie();
  addItem(s, 'gestionnaire_coffres', 2);
  const avant = listeCoffres(s).length;
  const c = caseLibre(s);
  assert(c !== null, 'une case libre');
  assert(poserBloc(s, 'gestionnaire_coffres', c).ok, 'posé');
  assertEqual(listeCoffres(s).length, avant, 'pas un coffre de plus');
  const d = caseLibre(s, c + 4);
  assert(!poseStatus(s, 'gestionnaire_coffres', d).ok, 'pas un second');
});

test('un appui sur lui ouvre la fenêtre du gestionnaire', () => {
  const src = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  assert(/gestionnaire_coffres: 'gestionnaire'/.test(src), 'fenetres : gestionnaire_coffres → gestionnaire');
});
