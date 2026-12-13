/* ==========================================================================
   Tests : le mineur et le bûcheron de l'île vont plus loin quand rien n'est proche (js/engine/taches.js ciblesDe).
   - à TACHES.RAYON cases de sa maison, rien à casser ni à couper : il cherche deux fois plus loin, puis encore ;
   - il a toujours un poste tant que l'île a une roche ou un arbre.
   Lancer seul : node --test tests/engine/taches-loin.test.mjs.
   ========================================================================== */

import { arriverVillageois, attribuer, DATA, postesDe, testMaisonVillageois } from '../../js/engine/index.js';
import { assert, partie, test } from './aide.mjs';

test('rien près de sa maison : le mineur et le bûcheron trouvent un poste plus loin', () => {
  const s = partie();
  assert(testMaisonVillageois(s).ok);
  const v = arriverVillageois(s, { direct: true }).villageois;
  const R = DATA.TACHES.RAYON;
  // (un rayon de 4 cases : il n'y a rien à casser ni à couper si près, sur l'île de départ)
  DATA.TACHES.RAYON = 4;
  try {
    for (const tache of ['pierre', 'bois']) {
      assert(attribuer(s, v.id, tache).ok, tache);
      assert(postesDe(s, tache, v).length >= 1, `${tache} : un poste plus loin`);
    }
  } finally {
    DATA.TACHES.RAYON = R;
  }
});
