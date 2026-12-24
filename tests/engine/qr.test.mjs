/* ==========================================================================
   Le QR code du lien d'invitation (js/ui/qr.js) : la version qui suffit au texte, trop long refusé, et les dessins
   eux-mêmes, figés (leurs empreintes : ils ont été lus par un vrai lecteur, OpenCV, avant d'être figés ici).
   Lancer seul : node tests/run-tests.mjs qr.
   ========================================================================== */

import { createHash } from 'node:crypto';
import { qrModules, qrSvg } from '../../js/ui/qr.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const empreinte = (q) => {
  let b = '';
  for (let y = 0; y < q.taille; y++) for (let x = 0; x < q.taille; x++) b += q.noir(x, y) ? 1 : 0;
  return createHash('sha1').update(b).digest('hex').slice(0, 16);
};

test('qr : la version qui suffit (1 à 10, correction M), le dessin figé de textes lus par un lecteur', () => {
  const cas = [
    ['A', 21, 'f53efe8c20ad02cc'],
    ['bonjour', 21, 'b9872c3941c62d46'],
    ['https://aluzy.github.io/family_farm/jeu.html#invitation=abcDEF123456', 37, 'ae740a173e5a6422'],
    ['é'.repeat(40), 37, '61b34fd4acd73515'],
    ['z'.repeat(200), 57, 'a17878f10cae8247'],
  ];
  for (const [t, taille, e] of cas) {
    const q = qrModules(t);
    assert.equal(q.taille, taille, `la taille pour ${t.slice(0, 12)}…`);
    assert.equal(empreinte(q), e, `le dessin de ${t.slice(0, 12)}…`);
    // (les trois motifs de repérage, aux coins)
    for (const [x, y] of [
      [0, 0],
      [taille - 1, 0],
      [0, taille - 1],
    ])
      assert.ok(q.noir(x, y));
  }
});

test('qr : un texte trop long (au-delà de la version 10) est refusé ; le SVG a son fond et sa marge', () => {
  assert.equal(qrModules('x'.repeat(214)), null);
  assert.equal(qrSvg('x'.repeat(214)), '');
  const svg = qrSvg('bonjour', 'Le code');
  assert.ok(/viewBox="0 0 29 29"/.test(svg) && /aria-label="Le code"/.test(svg) && /fill="#fff"/.test(svg));
});
