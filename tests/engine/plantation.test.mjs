/* ==========================================================================
   Tests du moteur : planter un arbre depuis l'Inventaire (js/engine/plantation.js).
   Lancer seul : node --test tests/engine/plantation.test.mjs (ou node tests/run-tests.mjs plantation).
   ========================================================================== */

import { assert, assertEqual, test } from './aide.mjs';
import { sorteAPlanter, sortesAPlanter } from '../../js/engine/index.js';

test('planter : les graines d\'arbre et les jeunes arbres fruitiers se plantent depuis l\'Inventaire', () => {
  assertEqual([sorteAPlanter('gland'), sorteAPlanter('pomme_de_pin'), sorteAPlanter('jeune_pommier'), sorteAPlanter('pierre')], ['gland', 'pomme_de_pin', 'pommier', null]);
  assert(sortesAPlanter().includes('gland') && sortesAPlanter().includes('pecher') && !sortesAPlanter().includes('mur_bois'));
});

test('planter sur l\'île : la graine d\'herbe, les graines de l\'île et les jeunes fruitiers se plantent ; rien sur une graine en terre', async () => {
  const { partie } = await import('./aide.mjs');
  const { addItem, countItem, executerCommande, poseStatus } = await import('../../js/engine/index.js');
  const { casesAPlanter } = await import('../../js/engine/plantation.js');
  const { ileDeLaPartie } = await import('../../js/engine/ile/jeu.js');
  const s = partie(1), ici = s.monde.ici, ile = ileDeLaPartie(s);
  // (avant : « Ce n'est pas un arbre ni une fleur à planter » pour les graines de l'île ; le niveau 6 pour les fruitiers)
  for (const objet of ['graine_herbe', 'graine_ile_pommier_sauvage', 'graine_ile_bouleau', 'gland', 'jeune_pommier', 'jeune_pecher']) {
    const sorte = sorteAPlanter(objet);
    addItem(s, objet, 1);
    const L = casesAPlanter(s, sorte, ici, 10);
    assert(L.length > 0, `${objet} : des cases`);
    const r = executerCommande(s, { id: objet, type: 'arbre.planter', args: { sorte, case: L[0] } });
    assert(r.ok, `${objet} : planté (${r.error || ''})`);
    assertEqual(countItem(s, objet), 0, `${objet} : quitte l'inventaire`);
  }
  // (une graine en terre garde sa case : ni un jeune arbre ni un bloc dessus)
  const graine = [...ile.semis.keys()][0];
  addItem(s, 'jeune_poirier', 1); addItem(s, 'coffre', 1);
  assert(!poseStatus(s, 'poirier', graine).ok && !poseStatus(s, 'coffre', graine).ok, 'rien sur une graine qui pousse');
  assert(!casesAPlanter(s, 'poirier', ici, 10).includes(graine), 'elle n\'est pas proposée');
});
