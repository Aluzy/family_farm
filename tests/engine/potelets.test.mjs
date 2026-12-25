// Les potelets de bois des pièces (js/engine/potelets.js) : posés seuls contre le mur du fond, aux deux bouts puis à
// intervalles réguliers ; jamais devant une porte, une fenêtre ou un tableau ; seulement le bois et la pierre.
import {
  blocsPoses,
  DATA,
  facesPiece,
  farmTerrain,
  piecesCloses,
  poteletsDuPan,
  poteletsVisibles,
  serreMurs,
  testFarmMap,
  testFermeConstruite,
} from '../../js/engine/index.js';
import { assert, assertEqual, garden, test } from './aide.mjs';

const pan = (t) => [...t].map((c) => ({ m: 'mur', p: 'porte', f: 'pris', a: 'autre' })[c]);
const places = (t) => poteletsDuPan(pan(t)).map((q) => q.h);

test('potelets : un à chaque bout, les autres entre eux, toutes les trois ou quatre cases', () => {
  assertEqual(places('m'), [], 'un mur d’une case : rien');
  assertEqual(places('mmm'), [0, 6], 'une petite pièce : les deux coins');
  assertEqual(places('mmmmmm'), [0, 6, 12], 'six cases : un au milieu');
  assertEqual(places('mmmmmmmmmmmm').length, 4, 'douze cases : quatre');
  const [g, m, d] = poteletsDuPan(pan('mmmmmm'));
  assertEqual([g.g, g.d, m.g, m.d, d.g, d.d], [false, true, true, true, true, false], 'les jambes vont vers le mur');
});

test('potelets : jamais devant une porte, une fenêtre ou un tableau ; la brique n’en a pas', () => {
  assertEqual(places('mmaammm'), [], 'une autre matière dans le mur : rien');
  assertEqual(places('pmmp'), [], 'des portes aux deux bouts et un mur court : rien');
  for (const t of ['mmmfmmm', 'mmpmmm', 'mmmffmmm', 'fmmmmmmf', 'mmppmmmmm', 'mfmfmfmfm']) {
    const f = pan(t);
    for (const q of poteletsDuPan(f)) {
      if (q.sorte !== 'milieu') continue;
      if (q.h % 2) assertEqual(f[(q.h - 1) / 2], 'mur', `${t} : au milieu d’une case, sur un mur nu`);
      else assert(f[q.h / 2 - 1] !== 'porte' && f[q.h / 2] !== 'porte', `${t} : pas contre une porte`);
    }
  }
  const [a] = poteletsDuPan(pan('fmmm'));
  assert(!a.d, 'à côté d’une fenêtre : un poteau sans jambe');
});

test('potelets : dans la ferme construite, chacun est sur le mur du fond d’une pièce, jamais dans la Serre', () => {
  const s = garden();
  testFarmMap(s, '42');
  testFermeConstruite(s);
  const L = poteletsVisibles(s, 0),
    B = blocsPoses(s),
    verre = new Set(serreMurs(s));
  assert(L.length > 4, 'des potelets');
  const faces = new Set(piecesCloses(s).flatMap((p) => facesPiece(s, p, 0)));
  const W = farmTerrain(s).LARGEUR;
  for (const q of L) {
    const b = DATA.ATELIER.BLOCS[B[q.case]];
    assert(b && (b.mur || b.porte), 'sur un mur');
    assert(faces.has(q.case) || b.fenetre, 'sur le mur du fond');
    assert(!verre.has(q.case), 'pas dans la Serre');
    assert(q.demi >= 0 && q.demi <= 2 && q.case % W >= 0, 'à sa place');
  }
});
