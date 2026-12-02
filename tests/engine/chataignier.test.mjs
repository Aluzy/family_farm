/* ==========================================================================
   Tests du moteur : le châtaignier du grand monde (le lot 4 des évolutions du crafting).
   - un feuillu des forêts de feuilles et de mousse sur seize en devient un (VEGETATION.REMPLACE), à sa place ;
   - ses châtaignes se cueillent à la main (3 à 5 ; il revient en 4 à 7 jours) : son second geste (aussi) ;
   - la hache l'abat comme un feuillu (du bois), même cueilli ; un bûcheron de hameau aussi ;
   - la migration 80 → 81 : le générateur 4.
   Lancer seul : node tests/run-tests.mjs chataignier.
   ========================================================================== */

import { DATA, regleGeste, RECOLTE } from '../../js/engine/index.js';
import { assertEqual, test } from './aide.mjs';

test('les données : une sorte de la forêt, un feuillu sur seize ; couper (comme un feuillu) et cueillir', () => {
  const so = DATA.VEGETATION.SORTES.find((x) => x.nom === 'chataignier'), fe = DATA.VEGETATION.SORTES.find((x) => x.nom === 'feuillu');
  assertEqual([so.genre, so.variantes, so.bloque, so.ecart], ['arbre', 3, fe.bloque, fe.ecart]);
  assertEqual(DATA.VEGETATION.REMPLACE, [{ biome: 'foret', sols: ['feuilles', 'mousse'], de: 'feuillu', vers: 'chataignier', part: 0.0625 }]);
  const r = RECOLTE.SORTES.chataignier, f = RECOLTE.SORTES.feuillu;
  assertEqual([r.geste, r.coups, r.coup, r.fin], ['couper', f.coups, f.coup, f.fin]);
  assertEqual(r.aussi, { geste: 'cueillir', variantes: [0, 1], apres: 2, fin: { chataigne: [3, 5] }, retour: [4, 7] });
  assertEqual([regleGeste(r, 'couper'), regleGeste(r, 'cueillir'), regleGeste(r, 'casser')], [r, r.aussi, null]);
});
