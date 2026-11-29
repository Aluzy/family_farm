/* ==========================================================================
   Pas d'emoji à l'écran : chaque emoji des textes du jeu (js/, data/, pages .html, hors commentaires) a son dessin
   dans la planche (assets/icones/, js/ui/icones.generated.js : la plus longue suite connue l'emporte, comme
   js/ui/pixel-emoji.js). Ceux qui n'en ont pas encore sont dans emojis-a-resorber.json : la liste ne fait que
   rétrécir. Un emoji neuf se dessine dans scripts/icones/interface.py.
   Lancer seul : node tests/run-tests.mjs emojis-interface.
   ========================================================================== */

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { ICONES } from '../../js/ui/icones.generated.js';
import { assert, test } from './aide.mjs';

const RACINE = new URL('../../', import.meta.url);
const RESORBER = new Set(JSON.parse(readFileSync(new URL('./emojis-a-resorber.json', import.meta.url), 'utf8')).emojis);
const CLES = Object.keys(ICONES).sort((a, b) => b.length - a.length);
const SUITE = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍|\p{Emoji_Modifier}|\p{Extended_Pictographic}|⃣)*/gu;

// Le texte sans ses commentaires (JS, HTML ; dans un JSON, les lignes « //… » et leurs suites de phrases).
const sansCommentaires = (t, f) =>
  f.endsWith('.json')
    ? t.split('\n').filter((l) => !/^\s*"\/\//.test(l) && !/^\s*"[^"]*",?\s*$/.test(l)).join('\n')
    : t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, '');

// emoji sans dessin → ses endroits
function sansDessin() {
  const fichiers = execSync("git ls-files 'js/*.js' 'js/**/*.js' 'data/*.json' '*.html'", { cwd: RACINE })
    .toString().trim().split('\n').filter((f) => !/generated|bundle|^worker\//.test(f)); // (worker/ : les outils, pas le jeu)
  const manque = new Map();
  for (const f of fichiers) {
    sansCommentaires(readFileSync(new URL(f, RACINE), 'utf8'), f).split('\n').forEach((l, n) => {
      for (const m of l.matchAll(SUITE)) {
        const s = m[0].replace(/️/g, '');
        let i = 0;
        while (i < s.length) {
          const k = CLES.find((c) => s.startsWith(c, i));
          if (k) { i += k.length; continue; }
          const c = String.fromCodePoint(s.codePointAt(i));
          i += c.length;
          if (!/\p{Extended_Pictographic}/u.test(c)) continue;
          if (!manque.has(c)) manque.set(c, []);
          manque.get(c).push(`${f}:${n + 1}`);
        }
      }
    });
  }
  return manque;
}
const MANQUE = sansDessin();

test('chaque emoji des textes du jeu, hors de la liste à résorber, a son dessin', () => {
  const fautes = [...MANQUE].filter(([e]) => !RESORBER.has(e)).map(([e, l]) => `${e} (${l.slice(0, 3).join(', ')})`);
  assert(!fautes.length, `emojis sans dessin : ${fautes.join(' ; ')}`);
});

test('la liste à résorber ne garde que des emojis encore sans dessin', () => {
  const finis = [...RESORBER].filter((e) => !MANQUE.has(e));
  assert(!finis.length, `à retirer de tests/engine/emojis-a-resorber.json : ${finis.join(' ')}`);
});
