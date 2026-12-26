/* L'herbe haute des prés (js/carte/nature.js herbeHaute, assets/herbe_haute.png) : trois herbes mêlées, une par touffe,
   toujours la même au même endroit. Lancer seul : node tests/run-tests.mjs herbe-haute. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { assert, assertEqual, test } from './aide.mjs';

const lire = (f) => readFileSync(new URL(`../../${f}`, import.meta.url));
const fenetre = { CarteKit: {} };
vm.runInNewContext(lire('js/carte/nature.js').toString(), { window: fenetre });
const { herbeHaute, NATURE } = fenetre.CarteKit,
  G = NATURE.herbe;

test('l’herbe haute : les trois herbes se mêlent à parts proches, chaque touffe garde la sienne', () => {
  const vues = [0, 0, 0];
  for (let y = 0; y < 3200; y += 16)
    for (let x = 0; x < 3200; x += 16) {
      const v = (x / 16 + y / 16) % 24,
        h = herbeHaute(x, y, v);
      assertEqual(h.base, herbeHaute(x, y, v).base);
      assertEqual(Math.floor(h.base / G.frames / G.herbes), v, 'la rangée de sa variante');
      vues[(h.base / G.frames) % G.herbes]++;
    }
  const total = vues[0] + vues[1] + vues[2];
  for (const n of vues) assert(n > 0.2 * total && n < 0.47 * total, `parts : ${vues}`);
});

test('l’herbe haute : la planche a une case par image du jeu', () => {
  const png = lire('assets/herbe_haute.png');
  assertEqual(png.readUInt32BE(16), G.frame.frameWidth * G.frames * G.herbes, 'la largeur');
  assertEqual(png.readUInt32BE(20), G.frame.frameHeight * G.variantes, 'la hauteur');
});
