/* ==========================================================================
   Tests : les décorations de l'Étable et du Poulailler (js/engine/blocs.js decorDe, casesBetes ;
   ATELIER.BLOCS[].batiments ; scripts/batiments/decor_etable.py) et celles du salon (decor_salon.py).
   - chaque décoration a son dessin, son objet, son meuble, sa recette chez le menuisier ;
   - une décoration des bâtiments entre dans le Poulailler, l'Étable et l'Écurie, comme dans la maison ;
   - elle ne décide pas du genre d'une enceinte : le bloc clé se pose encore après elle ;
   - elle laisse aux bêtes une case libre par place (casesBetes) ;
   - les autres meubles n'entrent toujours pas dans un bâtiment.
   Lancer seul : node --test tests/engine/decor-batiments.test.mjs.
   ========================================================================== */

import { existsSync } from 'node:fs';

import { addItem, casesBetes, DATA, decorDe, poserBloc, poseStatus, testCoinLibre } from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const B = DATA.ATELIER.BLOCS;
const ETABLE = Object.keys(B).filter(
  (k) => B[k].meuble && DATA.MEUBLES[B[k].meuble] && DATA.MEUBLES[B[k].meuble].piece === 'etable',
);
const RECETTES = DATA.VILLAGE.PRIX.ARTISANS;

// Une pièce close de `lx` × `ly` cases (murs compris) en pierre, la porte au milieu du bas : at(x, y).
function piece(lx, ly) {
  const s = partie();
  const W = DATA.ILE.TAILLE,
    c0 = testCoinLibre(s, lx + 2, ly + 2);
  assert(c0 !== null, 'un coin libre');
  const at = (x, y) => c0 + W + 1 + y * W + x;
  for (let y = 0; y < ly; y++)
    for (let x = 0; x < lx; x++)
      if (y === 0 || x === 0 || y === ly - 1 || x === lx - 1) s.blocs[at(x, y)] = 'mur_pierre';
  s.blocs[at(Math.floor(lx / 2), ly - 1)] = 'porte';
  return { s, at };
}
const poser = (s, sorte, t) => {
  addItem(s, B[sorte].objet, 1);
  const r = poserBloc(s, sorte, t);
  assert(r.ok, `${sorte} : ${r.raison || r.error}`);
};

test('les décorations du salon et des bâtiments : dessin, objet, meuble, recette du menuisier', () => {
  assert(ETABLE.length >= 19, `${ETABLE.length} décorations de l'Étable`);
  const salon = [
    'billard',
    'canape_coussins',
    'table_echecs',
    'bar_cafe',
    'gramophone',
    'guirlande_ampoules',
    'jeux_societe',
    'lettres',
  ].map((m) => `meuble_${m}`);
  for (const k of [...ETABLE, ...salon]) {
    assert(B[k], `${k} : un bloc`);
    assert(DATA.OBJETS[B[k].objet], `${k} : un objet`);
    assert(existsSync(`assets/meuble_${B[k].meuble}.png`), `${k} : un dessin`);
    assertEqual(RECETTES[k] && RECETTES[k].commerce, 'scierie', `${k} : chez le menuisier`);
  }
  // (au sol, elles entrent dans les trois bâtiments ; le fer à cheval s'accroche au mur)
  for (const k of ETABLE.filter((x) => !B[x].sur)) {
    for (const g of ['poulailler', 'paturage', 'ecurie']) assert(decorDe(k, g), `${k} : dans ${g}`);
  }
  assert(!decorDe('meuble_canape_coussins'), 'un meuble du salon : pas dans les bâtiments');
});

for (const [cle, genre] of [
  ['nichoir', 'poulailler'],
  ['mangeoire', 'paturage'],
  ['ratelier', 'ecurie'],
]) {
  test(`une botte de foin entre dans ${genre} ; une chaise, non`, () => {
    const { s, at } = piece(9, 6);
    s.blocs[at(1, 1)] = cle;
    poser(s, 'meuble_botte_foin', at(3, 2));
    poser(s, 'meuble_abreuvoir', at(4, 1));
    const r = poseStatus(s, 'meuble_chaise', at(6, 3), 0, { sansStock: true });
    assert(!r.ok && /on n'y pose que son bloc/.test(r.raison), r.raison);
  });
}

test("une décoration posée avant le bloc clé ne fait pas de l'enceinte une maison", () => {
  const { s, at } = piece(9, 6);
  poser(s, 'meuble_perchoir', at(3, 2));
  const r = poseStatus(s, 'nichoir', at(1, 1), 0, { sansStock: true });
  assert(!/maison|enceinte vide/.test(r.raison || ''), r.raison);
});

test('les bêtes gardent une case libre par place', () => {
  // (5 × 4 cases, murs compris : 6 cases dedans ; le nichoir en prend une)
  const { s, at } = piece(5, 4);
  s.blocs[at(1, 1)] = 'nichoir';
  assertEqual(
    casesBetes(s, 'poulailler'),
    s.poulailler && s.poulailler.niveau ? DATA.POULAILLER.CAPACITE[s.poulailler.niveau - 1] : 1,
  );
  s.poulailler = { ...(s.poulailler || {}), niveau: 1 };
  // (niveau 1 : 4 poules, 4 cases libres ; 5 libres, une botte passe, la deuxième non)
  assertEqual(casesBetes(s, 'poulailler'), DATA.POULAILLER.CAPACITE[0]);
  poser(s, 'meuble_botte_foin', at(2, 1));
  const r = poseStatus(s, 'meuble_seau_eau', at(3, 1), 0, { sansStock: true });
  assert(!r.ok && /garde 4 cases libres/.test(r.raison), r.raison);
  // (dans l'Écurie : les places du cheval)
  assertEqual(casesBetes(s, 'ecurie'), DATA.CHEVAL.PLACES);
});
