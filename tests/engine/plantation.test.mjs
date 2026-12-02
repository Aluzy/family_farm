/* ==========================================================================
   Tests du moteur : planter un arbre depuis l'Inventaire (js/engine/plantation.js).
   Lancer seul : node --test tests/engine/plantation.test.mjs (ou node tests/run-tests.mjs plantation).
   ========================================================================== */

import { assert, assertEqual, garden, setInv, test } from './aide.mjs';
import {
  caseDepart, casesAPlanter, countItem, farmTerrain, planterIci, poseStatus, poussesArbres, sorteAPlanter, sortesAPlanter, testFarmMap,
} from '../../js/engine/index.js';

test('planter : les graines d\'arbre et les jeunes arbres fruitiers se plantent depuis l\'Inventaire', () => {
  assertEqual([sorteAPlanter('gland'), sorteAPlanter('pomme_de_pin'), sorteAPlanter('jeune_pommier'), sorteAPlanter('pierre')], ['gland', 'pomme_de_pin', 'pommier', null]);
  assert(sortesAPlanter().includes('gland') && sortesAPlanter().includes('pecher') && !sortesAPlanter().includes('mur_bois'));
});
