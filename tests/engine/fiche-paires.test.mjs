/* ==========================================================================
   La fiche d'un villageois (js/ui/villageois.js ouvrirFicheVillageois) est une grille de deux colonnes, un titre
   (<dt>) puis sa valeur (<dd>) : une valeur seule, sans son titre juste avant, décale toute la suite (les titres
   passent à droite, les valeurs à gauche). Dans les fichiers qui écrivent la fiche, chaque <dd> suit un </dt>.
   Lancer seul : node tests/run-tests.mjs fiche-paires.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { assert, test } from './aide.mjs';

const FICHE = ['villageois.js', 'commun.js', 'liens.js', 'commerce.js', 'demandes.js', 'competences.js'];

test('la fiche du villageois : chaque valeur suit son titre', () => {
  const fautes = [];
  for (const f of FICHE) {
    const src = readFileSync(new URL(`../../js/ui/${f}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/<dd[\s>]/g)) {
      if (!src.slice(0, m.index).endsWith('</dt>')) fautes.push(`js/ui/${f}:${src.slice(0, m.index).split('\n').length}`);
    }
  }
  assert(!fautes.length, `une valeur <dd> sans son titre juste avant : ${fautes.join(', ')}`);
});
