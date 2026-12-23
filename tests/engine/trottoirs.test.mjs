/* ==========================================================================
   Tests du moteur : les trottoirs posés d'eux-mêmes (js/engine/trottoirs.js, docs/jeu.md).
   - avant le projet « Des trottoirs », rien ;
   - le projet fini : l'herbe entre chaque mur d'un bâtiment et la rue pavée (au plus ECART cases) devient un trottoir,
     les coins aussi ; pas là où il n'y a pas de pavé au bout, ni trop loin ;
   - un petit décor posé (une boîte aux lettres) n'empêche rien ; une case n'est posée qu'une fois.
   Lancer seul : node tests/run-tests.mjs trottoirs.
   ========================================================================== */

import {
  casesDeTrottoir,
  DATA,
  mursBordesDePave,
  piecesCloses,
  poserTrottoirs,
  testCoinLibre,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

// Une maison de 5 × 4 (les murs ; dedans 3 × 2, la porte au sud), sa rue pavée au sud à 2 cases du mur, et une
// autre à l'est à 1 case ; à l'ouest et au nord, de l'herbe sans pavé. → { s, W, c (la case du coin nord-ouest) }.
function quartier() {
  const s = partie();
  const W = DATA.ILE.TAILLE;
  const c = testCoinLibre(s, 12, 10) + 2 * W + 3;
  s.blocs = { ...s.blocs };
  s.sols = { ...(s.sols || {}) };
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 4; y++) if (x === 0 || y === 0 || x === 4 || y === 3) s.blocs[c + y * W + x] = 'mur_pierre';
  s.blocs[c + 3 * W + 2] = 'porte';
  for (let x = -1; x < 7; x++) s.sols[c + 6 * W + x] = 'pave'; // la rue au sud (rangée 6 : 2 cases d'herbe)
  for (let y = -1; y < 6; y++) s.sols[c + y * W + 6] = 'pave'; // la rue à l'est (colonne 6 : 1 case d'herbe)
  return { s, W, c };
}
const fini = (s) => {
  s.vocations = {
    ...(s.vocations || {}),
    village: {
      ...((s.vocations || {}).village || {}),
      projets: { encours: null, faits: [{ sorte: 'trottoirs', jour: 1 }] },
    },
  };
};

test("les trottoirs : rien avant le projet, puis l'herbe entre la maison et la rue", () => {
  const { s, W, c } = quartier();
  assertEqual(piecesCloses(s).length >= 1, true, 'la maison est une pièce close');
  assertEqual(poserTrottoirs(s), 0, 'avant le projet');
  s.blocs[c + 4 * W + 1] = 'boite_aux_lettres'; // (un petit décor devant la maison : le trottoir passe dessous)
  fini(s);
  const n = poserTrottoirs(s);
  const T = (x, y) => s.sols[c + y * W + x] === 'trottoir';
  // au sud : les rangées 4 et 5, sous toute la façade (colonnes 0 à 4), devant la porte aussi
  for (let x = 0; x < 5; x++) assert(T(x, 4) && T(x, 5), `sud, colonne ${x}`);
  // à l'est : la colonne 5, le long du mur (rangées 0 à 3)
  for (let y = 0; y < 4; y++) assert(T(5, y), `est, rangée ${y}`);
  // le coin sud-est (colonne 5, rangée 4), entre les deux
  assert(T(5, 4), 'le coin sud-est');
  // ni au nord ni à l'ouest (pas de pavé au bout)
  for (let x = 0; x < 5; x++) assert(!s.sols[c - W + x], `nord, colonne ${x}`);
  for (let y = 0; y < 4; y++) assert(!s.sols[c + y * W - 1], `ouest, rangée ${y}`);
  assert(n >= 14, `posés : ${n}`);
  // une seule fois : repris, il ne revient pas
  delete s.sols[c + 4 * W];
  assertEqual(poserTrottoirs(s), 0);
  assert(!s.sols[c + 4 * W], 'repris, il ne revient pas');
});

test('les trottoirs : trop loin de la rue, rien', () => {
  const { s, W, c } = quartier();
  // la rue au sud éloignée : 3 cases d'herbe (plus que ECART)
  for (let x = -1; x < 6; x++) {
    delete s.sols[c + 6 * W + x];
    s.sols[c + 7 * W + x] = 'pave';
  }
  fini(s);
  const cases = new Set(casesDeTrottoir(s));
  assert(!cases.has(c + 4 * W + 0), 'trop loin : rien au sud');
  for (let y = 0; y < 4; y++) assert(cases.has(c + y * W + 5), `est, rangée ${y}`);
});

test('les trottoirs : les murs que les pavés touchent (la demi-case peinte en trottoir)', () => {
  const { s, W, c } = quartier();
  for (let x = 0; x < 5; x++) s.sols[c + 4 * W + x] = 'pave'; // la rue collée à la façade sud
  assertEqual(mursBordesDePave(s).length, 0, 'avant le projet');
  fini(s);
  const murs = new Set(mursBordesDePave(s));
  for (let x = 0; x < 5; x++) assert(murs.has(c + 3 * W + x), `la façade sud, colonne ${x} (la porte aussi)`);
  assert(!murs.has(c), 'le coin nord-ouest ne touche pas de pavé');
});
