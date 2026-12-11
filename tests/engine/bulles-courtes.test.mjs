/* ==========================================================================
   La refonte des bulles, lot C (docs/jeu.md) : la bulle du didacticiel de l'île dit l'icône de l'étape, cinq mots au
   plus et le compte. Chaque ligne écrite dans js/ui/didacticiel-ile.js (une phrase entre guillemets qui commence par
   une majuscule et finit par un point) tient en cinq mots ; un emoji, un nombre, « h » ou ${…} ne comptent pas.
   Lancer seul : node tests/run-tests.mjs bulles-courtes.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { assert, test } from './aide.mjs';

const SOURCE = readFileSync(new URL('../../js/ui/didacticiel-ile.js', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');

test('la bulle du didacticiel : chaque ligne, cinq mots au plus', () => {
  const lignes = [...SOURCE.matchAll(/(['`])((?:[A-ZÀ-Ý]|\$\{)(?:\\'|(?!\1).)*?[.!])\1/g)].map((m) => m[2]);
  assert(lignes.length >= 30, `les lignes trouvées (${lignes.length})`);
  const longues = lignes.filter((l) => l.replace(/\$\{[^}]*\}/g, ' ').replace(/\\'/g, "'").split(/\s+/).filter((w) => !/^h[.,]?$/.test(w) && /\p{L}/u.test(w)).length > 5);
  assert(!longues.length, `trop longues : ${longues.join(' | ')}`);
});
