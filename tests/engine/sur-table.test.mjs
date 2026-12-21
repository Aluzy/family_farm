/* ==========================================================================
   Tests : ce qui se pose sur une table (js/engine/blocs.js tableSous, objetsSurTable ; ATELIER.BLOCS[].sur :
   « table », ATELIER.BLOCS[].plateau).
   - un bol, une chope, une lanterne ne se posent que sur le dessus d'une table, un par case ;
   - la table ronde n'en prend qu'un, au milieu (plateauCases) ;
   - la table ne se reprend pas tant que quelque chose est posé dessus ; reprendre sur la case rend l'objet ;
   - une table qui change d'emprise en tournant ne tourne pas chargée ; une table ronde (symétrique) tourne ;
   - rien de cela ne se pose à l'étage.
   Lancer seul : node --test tests/engine/sur-table.test.mjs.
   ========================================================================== */

import {
  addItem,
  countItem,
  DATA,
  ETAGE_BLOCS,
  objetsSurTable,
  poserBloc,
  poseStatus,
  reprendreBloc,
  tableSous,
  testCoinLibre,
  tournerBloc,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const B = DATA.ATELIER.BLOCS;
const OBJETS = Object.keys(B).filter((k) => B[k].sur === 'table');

// Une pièce close de 9 × 6 cases (murs compris) en pierre, la porte au milieu du bas : at(x, y).
function piece() {
  const s = partie();
  const W = DATA.ILE.TAILLE,
    c0 = testCoinLibre(s, 11, 8);
  assert(c0 !== null, 'un coin libre');
  const at = (x, y) => c0 + W + 1 + y * W + x;
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 9; x++) if (y === 0 || x === 0 || y === 5 || x === 8) s.blocs[at(x, y)] = 'mur_pierre';
  s.blocs[at(4, 5)] = 'porte';
  return { s, at };
}
const poser = (s, sorte, t) => {
  addItem(s, B[sorte].objet, 1);
  const r = poserBloc(s, sorte, t);
  assert(r.ok, `${sorte} : ${r.raison || r.error}`);
  return r;
};

test('les objets de table : un dessin, un objet, un meuble ; les tables ont un dessus', () => {
  assert(OBJETS.length >= 19, `${OBJETS.length} objets`);
  for (const o of OBJETS) {
    assert(DATA.OBJETS[B[o].objet], `${o} : un objet`);
    assert(DATA.MEUBLES[B[o].meuble], `${o} : un meuble`);
    assert(!ETAGE_BLOCS.includes(o), `${o} : en bas seulement`);
  }
  for (const t of ['meuble_table', 'meuble_table_bancs', 'meuble_table_taverne', 'meuble_table_ronde'])
    assert(B[t].plateau > 0, `${t} : un dessus`);
});

test('un bol se pose sur une table, une case chacun ; pas par terre', () => {
  const { s, at } = piece();
  addItem(s, 'meuble_bol_soupe', 4);
  const r = poseStatus(s, 'meuble_bol_soupe', at(1, 1));
  assert(!r.ok && /table/.test(r.raison), `par terre : ${r.raison}`);
  poser(s, 'meuble_table_bancs', at(1, 3));
  for (const x of [1, 2, 3]) {
    assertEqual(tableSous(s, at(x, 3)).case, at(1, 3), `case ${x} : sur la table`);
    poser(s, 'meuble_bol_soupe', at(x, 3));
  }
  assert(!poseStatus(s, 'meuble_chope_bois', at(2, 3)).ok, 'une case : un objet');
  assertEqual(objetsSurTable(s, at(1, 3)).length, 3);
});

test("la table ronde ne prend un objet qu'au milieu", () => {
  const { s, at } = piece();
  poser(s, 'meuble_table_ronde', at(3, 2));
  addItem(s, 'meuble_lanterne_table', 2);
  assert(!poseStatus(s, 'meuble_lanterne_table', at(3, 2)).ok, 'pas sur la chaise de gauche');
  assert(!poseStatus(s, 'meuble_lanterne_table', at(5, 2)).ok, 'pas sur la chaise de droite');
  poser(s, 'meuble_lanterne_table', at(4, 2));
});

test("la table chargée ne se reprend pas ; reprendre sur sa case rend l'objet d'abord", () => {
  const { s, at } = piece();
  poser(s, 'meuble_table_taverne', at(1, 3));
  poser(s, 'meuble_bougeoirs', at(2, 3));
  const r = reprendreBloc(s, at(1, 3));
  assert(!r.ok && /dessus/.test(r.error), `la table chargée : ${r.error}`);
  const avant = countItem(s, 'meuble_bougeoirs');
  const o = reprendreBloc(s, at(2, 3));
  assert(o.ok && o.sorte === 'meuble_bougeoirs', "l'objet revient");
  assertEqual(countItem(s, 'meuble_bougeoirs'), avant + 1);
  assert(reprendreBloc(s, at(1, 3)).ok, 'puis la table');
});

test("une table qui change d'emprise ne tourne pas chargée ; une table symétrique tourne", () => {
  const { s, at } = piece();
  poser(s, 'meuble_table', at(1, 2));
  poser(s, 'meuble_tasse', at(1, 2));
  const r = tournerBloc(s, at(2, 2));
  assert(!r.ok && /dessus/.test(r.error), `la table chargée : ${r.error}`);
  poser(s, 'meuble_table_bancs', at(1, 4));
  poser(s, 'meuble_chopes_biere', at(2, 4));
  assert(tournerBloc(s, at(1, 4)).ok, 'la table à bancs tourne en miroir, ses chopes dessus');
});
