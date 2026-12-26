/* ==========================================================================
   Tests du moteur : les lisières de l'île (js/engine/ile/lisieres.js ; docs/jeu.md) : quelles cases en sont, des pixels
   pleins et sans couture d'une case et d'une région à l'autre, l'herbe qui suit ses voisins.
   Lancer seul : node --test tests/engine/ile-lisieres.test.mjs (ou node tests/run-tests.mjs ile-lisieres).
   ========================================================================== */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { creerIle, ILE } from '../../js/engine/ile.js';
import { EAU, enLisiere, MARGE, peindreLisiere, verts } from '../../js/engine/ile/lisieres.js';
import { contexteIle, regionDeLIle } from '../../js/engine/ile/scene.js';

// une tuile d'une seule couleur : le code du sol dans le rouge
const T = 16;
const unie = (code) => {
  const px = new Uint8ClampedArray(T * T * 4).fill(255);
  for (let i = 0; i < T * T; i++) px[i * 4] = code * 20;
  return { px, l: T, o: 0 };
};
const peinte = (codes, l, x, y, X = x, Y = y) => {
  const d = new Uint8ClampedArray(T * T * 4);
  peindreLisiere(codes, l, x, y, X, Y, unie, d, T, 0, 0);
  return d;
};
// deux sols côte à côte : 0 à gauche, 7 à droite de la colonne 8
const L = 16,
  deux = Uint8Array.from({ length: L * L }, (_, i) => (i % L < 8 ? 0 : 7));

test('une case est de la lisière à deux cases d’un autre sol, pas plus loin ; l’eau ne compte pas', () => {
  const vues = [4, 5, 6, 7, 8, 9, 10, 11].filter((x) => enLisiere(deux, L, x, 8));
  assert.deepEqual(vues, [6, 7, 8, 9]);
  const rive = Uint8Array.from(deux, (v) => (v === 7 ? EAU : v));
  assert.equal(enLisiere(rive, L, 7, 8), false);
});

test('une lisière : opaque, les deux sols mêlés, chacun seul au bord de la bande', () => {
  let deuxSols = 0;
  for (const x of [6, 7, 8, 9]) {
    const d = peinte(deux, L, x, 8),
      tons = new Set();
    for (let i = 0; i < T * T; i++) {
      assert.equal(d[i * 4 + 3], 255);
      tons.add(d[i * 4]);
    }
    if (tons.has(0) && tons.has(140)) deuxSols++;
  }
  assert.ok(deuxSols >= 1);
  // (au-delà de la bande, rien de l'autre sol : la tuile pleine s'y raccorde)
  for (const [x, ton] of [
    [5, 0],
    [10, 140],
  ]) {
    const d = peinte(deux, L, x, 8);
    for (let i = 0; i < T * T; i++) assert.equal(d[i * 4], ton);
  }
});

test('l’herbe : foncée près de la forêt, claire près de la lande, celle du hasard au loin', () => {
  const n = 40,
    noms = ['herbe', 'feuilles', 'lande'],
    sol = Uint8Array.from({ length: n * n }, (_, i) => (i % n < 5 ? 1 : i % n > 34 ? 2 : 0));
  const v = verts(
    sol,
    noms,
    n,
    () => 2,
    () => 0.5,
  );
  assert.equal(v(5, 20), 2);
  assert.equal(v(34, 20), 0);
  assert.equal(v(20, 20), 1);
});

test('deux régions voisines peignent pareil les cases qu’elles partagent', () => {
  const ile = creerIle('7'),
    ctx = contexteIle(ile, '7', 64),
    a = regionDeLIle(ctx, 1, 2),
    b = regionDeLIle(ctx, 2, 2);
  assert.equal(a.codes.length, (a.l + 2 * MARGE) * (a.h + 2 * MARGE));
  assert.ok(ILE.TAILLE > 128);
  let vues = 0;
  for (let Y = a.y0; Y < a.y0 + a.h; Y++) {
    for (const X of [127, 128]) {
      const dans = (r) => [r.codes, r.l + 2 * MARGE, X - r.x0 + MARGE, Y - r.y0 + MARGE];
      const la = enLisiere(...dans(a));
      assert.equal(la, enLisiere(...dans(b)));
      if (!la) continue;
      vues++;
      assert.deepEqual(peinte(...dans(a), X, Y), peinte(...dans(b), X, Y));
    }
  }
  assert.ok(vues > 0, 'aucune lisière au bord des deux régions');
});
