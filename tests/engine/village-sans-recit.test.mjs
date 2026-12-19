/* ==========================================================================
   Tests de la bascule (fiche I9h, docs/jeu.md D16) : le récit, les hameaux et la calèche retirés du jeu.
   (Les modules et les données retirés : tests/engine/retraits.test.mjs.)
   - une partie neuve de l'île, 30 nuits du joueur automatique : sans erreur, rien du récit (ni fait, ni courrier),
     la pousse de toujours (plus de pierre de lune), l'amitié des seuls villageois, à son échelle.
   Lancer seul : node tests/run-tests.mjs village-sans-recit
   ========================================================================== */

import { commencerObjectifs, composeFamily, createNewGame, DATA, familleSeule, finishSetup, moonPhase, simulatePlay } from '../../js/engine/index.js';
import { palierAmitieNom, pointsAmitie } from '../../js/engine/amitie.js';
import { relationsInvitables } from '../../js/engine/invitations.js';
import { heuresPousse } from '../../js/engine/crops.js';
import { assert, assertEqual, test } from './aide.mjs';

test('une partie neuve de l\'île : 30 nuits du joueur automatique, sans rien du récit', () => {
  const s = createNewGame(4);
  assert(composeFamily(s, familleSeule(s)).ok, 'la famille');
  assert(finishSetup(s).ok, 'installée');
  commencerObjectifs(s);
  const rows = simulatePlay(s, 'applique', 30);
  assertEqual(rows.length, 30, '30 nuits');
  let pleine = false;
  for (let j = 1; j <= s.day; j++) if (moonPhase(j).id === 'pleine') pleine = true;
  assert(pleine, 'une pleine lune passée');
  assertEqual((s.courrier || []).length, 0, 'aucun courrier');
  assertEqual(Object.keys((s.recit && s.recit.faits) || {}), [], 'aucun fait du récit');
  assertEqual(heuresPousse(s), DATA.TEMPS.POUSSE_HEURES, 'la pousse de toujours (pas de pierre de lune)');
  assert(s.day >= 31 && s.palier >= 3, `la partie avance (jour ${s.day}, palier ${s.palier})`);
  // (l'amitié a son échelle : data/amitie.json ECHELLE ; les villageois seuls)
  const v = (s.villageois || [])[0];
  if (v) assert(DATA.AMITIE.ECHELLE.NOMS.includes(palierAmitieNom(s, v.id)) && pointsAmitie(s, v.id) <= DATA.AMITIE.ECHELLE.MAX, 'le palier d\'amitié d\'un villageois');
  assert(relationsInvitables(s).every((r) => r.villageois), 'on n\'invite que des villageois');
  assert(relationsInvitables(s).every((r) => DATA.AMITIE.ECHELLE.NOMS.includes(r.nomPalier)), 'les noms des paliers d\'amitié');
});
