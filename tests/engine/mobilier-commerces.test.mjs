/* ==========================================================================
   Tests : le mobilier des commerces et des bâtiments du village (scripts/batiments/mobilier_commerces.py ;
   ATELIER.BLOCS[].commerces ; js/engine/blocs.js mobilierDe).
   - chacun des 78 meubles a son dessin, son objet, son meuble (pièce « commerce » ou « village »), sa recette chez le
     menuisier ; ni le râtelier d'armes ni le présentoir d'armure ;
   - un meuble d'un commerce entre dans le local de ce commerce (son établi posé), pas dans celui d'un autre ;
   - il ne décide pas du genre d'une enceinte : l'établi se pose encore après lui ;
   - un meuble de la maison n'entre toujours pas dans un commerce ; le mobilier entre aussi dans la maison ;
   - une partie d'avant : rien du local n'est un intrus.
   Lancer seul : node --test tests/engine/mobilier-commerces.test.mjs.
   ========================================================================== */

import { existsSync } from 'node:fs';

import {
  addItem,
  DATA,
  mobilierDe,
  poserBloc,
  poseStatus,
  testCoinLibre,
  testLocalCommerce,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const B = DATA.ATELIER.BLOCS;
const RECETTES = DATA.VILLAGE.PRIX.ARTISANS;
const DE = (piece) =>
  Object.keys(B).filter((k) => B[k].meuble && DATA.MEUBLES[B[k].meuble] && DATA.MEUBLES[B[k].meuble].piece === piece);
const COMMERCE = DE('commerce'),
  VILLAGE = DE('village');

const poser = (s, sorte, t) => {
  addItem(s, B[sorte].objet, 1);
  const r = poserBloc(s, sorte, t);
  assert(r.ok, `${sorte} : ${r.raison || r.error}`);
};
const refus = (s, sorte, t) => {
  const r = poseStatus(s, sorte, t, 0, { sansStock: true });
  assert(!r.ok, `${sorte} : refusé`);
  return r.raison || r.error || '';
};

test('le mobilier : 78 meubles, chacun son dessin, son objet, sa recette chez le menuisier', () => {
  assertEqual(
    [COMMERCE.length, VILLAGE.length],
    [48, 30],
    'cinq commerces (la forge en a huit), trois bâtiments du village',
  );
  for (const k of [...COMMERCE, ...VILLAGE]) {
    assert(DATA.OBJETS[B[k].objet], `${k} : un objet`);
    assert(existsSync(`assets/meuble_${B[k].meuble}.png`), `${k} : un dessin`);
    assertEqual(RECETTES[k] && RECETTES[k].commerce, 'scierie', `${k} : chez le menuisier`);
  }
  for (const k of COMMERCE)
    assert(
      B[k].commerces.every((c) => DATA.ARTISANS.COMMERCES[c]),
      `${k} : un commerce qui existe`,
    );
  for (const k of VILLAGE) assert(!mobilierDe(k), `${k} : un meuble du village, pas d'un commerce`);
  assert(!B.meuble_ratelier_armes && !B.meuble_presentoir_armure, "pas d'armes");
  // (les noms ne se confondent pas avec l'établi de la fromagerie ni l'étagère du restaurant)
  assert(B.meuble_niche_fromages && B.meuble_etagere_bocaux_graines && B.cave_affinage.commerce === 'fromagerie');
});

test('un meuble de la boulangerie entre dans la boulangerie ; pas dans la forge ; une chaise, non plus', () => {
  const s = partie();
  const L = testLocalCommerce(s, 'boulangerie');
  assert(L.ok, L.error);
  const W = DATA.ILE.TAILLE,
    at = (x, y) => L.coin + y * W + x;
  poser(s, 'meuble_rack_baguettes', at(1, 3));
  poser(s, 'meuble_chevalet_menu', at(4, 1));
  assert(/on n'y pose que son bloc/.test(refus(s, 'meuble_chaise', at(4, 3))), 'une chaise de la maison');
  const F = testLocalCommerce(s, 'forge');
  assert(F.ok, F.error);
  const af = (x, y) => F.coin + y * W + x;
  assert(
    /pas dans ce commerce ; il va dans la boulangerie/.test(refus(s, 'meuble_rack_baguettes', af(1, 3))),
    'pas dans la forge',
  );
  poser(s, 'meuble_enclume_billot', af(1, 3));
});

test("un meuble d'un commerce posé avant l'établi ne fait pas de l'enceinte une maison", () => {
  const s = partie();
  const W = DATA.ILE.TAILLE,
    c0 = testCoinLibre(s, 8, 7);
  assert(c0 !== null, 'un coin libre');
  const at = (x, y) => c0 + W + 1 + y * W + x;
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 6; x++) if (y === 0 || x === 0 || y === 4 || x === 5) s.blocs[at(x, y)] = 'mur_pierre';
  s.blocs[at(3, 4)] = 'porte';
  poser(s, 'meuble_presse_fromage', at(4, 3));
  poser(s, DATA.ARTISANS.COMMERCES.fromagerie.etabli, at(1, 1));
  poser(s, 'meuble_baratte', at(1, 3));
});

test('le mobilier entre aussi dans la maison', () => {
  const s = partie();
  const W = DATA.ILE.TAILLE,
    c0 = testCoinLibre(s, 8, 7);
  const at = (x, y) => c0 + W + 1 + y * W + x;
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 6; x++) if (y === 0 || x === 0 || y === 4 || x === 5) s.blocs[at(x, y)] = 'mur_bois';
  s.blocs[at(3, 4)] = 'porte';
  poser(s, 'paillasse', at(1, 1));
  poser(s, 'meuble_miroir_psyche', at(4, 1));
  poser(s, 'meuble_pupitre_ecolier', at(1, 3));
});
