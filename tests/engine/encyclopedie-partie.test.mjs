/* ==========================================================================
   Tests : l'encyclopédie qui lit la partie (la refonte de l'encyclopédie, chantier D ;
   js/engine/encyclopedie-partie.js).
   - une page « Comment… » d'un commerce, d'un projet, d'un bâtiment ou des villageois dit où en est une partie
     neuve de l'île : des lignes à faire, et la fenêtre où se fait la suite (« Montre-moi ») ;
   - un bâtiment bâti : la page est cochée et mène à sa fenêtre ;
   - les autres pages ne lisent pas la partie.
   Lancer seul : node --test tests/engine/encyclopedie-partie.test.mjs.
   ========================================================================== */

import { createInitialState, DATA, testBatir, testSetLevel } from '../../js/engine/index.js';
import { avancementGuide } from '../../js/engine/encyclopedie-partie.js';
import { ENCYCLOPEDIE } from '../../js/encyclopedie.generated.js';
import { assert, assertEqual, test } from './aide.mjs';

const guides = ENCYCLOPEDIE.categories[0].entrees;

test('une partie neuve : chaque page qui lit la partie a des lignes à faire et une fenêtre où aller', () => {
  const s = createInitialState(1);
  let lues = 0;
  for (const e of guides) {
    const a = avancementGuide(s, e.id);
    if (!a) continue;
    lues++;
    assert(!a.fait, `${e.id} : rien n'est fait`);
    assert(a.lignes.length >= 1 && a.lignes.some((l) => !l.ok), `${e.id} : une ligne à faire`);
    for (const l of a.lignes) assert(typeof l.texte === 'string' && l.texte.length > 3, `${e.id} : ${l.texte}`);
    assert(a.cible, `${e.id} : Montre-moi`);
  }
  const attendues = 1 + Object.keys(DATA.ILE.PROJETS).length + Object.keys(DATA.ARTISANS.COMMERCES).length + 6;
  assertEqual(lues, attendues);
});

test('les pages des gestes, des pièces et de la famille ne lisent pas la partie', () => {
  const s = createInitialState(1);
  for (const id of ['guide_gestes', 'guide_pieces', 'guide_famille', 'inconnu'])
    assertEqual(avancementGuide(s, id), null, id);
});

test('un bâtiment de la ferme : à fabriquer à l’Atelier, puis coché et mené à sa fenêtre', () => {
  const s = createInitialState(1);
  const avant = avancementGuide(s, 'guide_batiment_poulailler');
  assertEqual(avant.cible, 'atelier');
  testSetLevel(s, DATA.NIVEAUX.liste.length);
  const r = testBatir(s, 'poulailler');
  assert(r.ok, r.error);
  const apres = avancementGuide(s, 'guide_batiment_poulailler');
  assert(apres.fait, 'le poulailler est bâti');
  assert(
    apres.lignes.every((l) => l.ok),
    'toutes les lignes cochées',
  );
  assertEqual(apres.cible, 'poulailler');
});
