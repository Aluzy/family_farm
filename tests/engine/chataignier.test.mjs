/* ==========================================================================
   Tests du moteur : le châtaignier (le lot 4 des évolutions du crafting).
   - l'île le pose dans les forêts de feuilles et de mousse (ILE.ESPECES.PLACEMENTS) ;
   - ses châtaignes se cueillent à la main (3 à 5 ; il revient en 4 à 7 jours) : son second geste (aussi) ;
   - la hache l'abat comme un feuillu (du bois), même cueilli ; un bûcheron de hameau aussi ;
   - la migration 80 → 81 : le générateur 4.
   Lancer seul : node tests/run-tests.mjs chataignier.
   ========================================================================== */

import { DATA, regleGeste, RECOLTE } from '../../js/engine/index.js';
import { assert, assertEqual, test } from './aide.mjs';

test('les données : une sorte de la forêt de l\'île ; couper (comme un feuillu) et cueillir', () => {
  const so = DATA.VEGETATION.SORTES.find((x) => x.nom === 'chataignier'), fe = DATA.VEGETATION.SORTES.find((x) => x.nom === 'feuillu');
  assertEqual([so.genre, so.variantes, so.bloque, so.ecart], ['arbre', 3, fe.bloque, fe.ecart]);
  const F = DATA.ILE.ESPECES.PLACEMENTS.partout.foret;
  assert(F.feuilles.chataignier > 0 && F.mousse.chataignier > 0, 'dans les feuilles et la mousse');
  const r = RECOLTE.SORTES.chataignier, f = RECOLTE.SORTES.feuillu;
  assertEqual([r.geste, r.coups, r.coup, r.fin], ['couper', f.coups, f.coup, f.fin]);
  assertEqual(r.aussi, { geste: 'cueillir', variantes: [0, 1], apres: 2, fin: { chataigne: [3, 5] }, retour: [4, 7] });
  assertEqual([regleGeste(r, 'couper'), regleGeste(r, 'cueillir'), regleGeste(r, 'casser')], [r, r.aussi, null]);
});
