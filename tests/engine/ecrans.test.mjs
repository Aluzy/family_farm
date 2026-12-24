/* ==========================================================================
   Tests : le registre des écrans (js/ui/ecrans.js). Chaque module de l'interface qui s'inscrit en se chargeant (ses
   actions, ses écouteurs de la page) y est, pour ne pas dépendre de ce qu'un autre module importe ; et js/main.js le
   charge.
   ========================================================================== */

import { readdirSync, readFileSync } from 'node:fs';
import { assert, assertEqual, test } from './aide.mjs';

const UI = new URL('../../js/ui/', import.meta.url);
const lire = (f) => readFileSync(new URL(f, UI), 'utf8');
const INFRA = [
  'store.js',
  'storage.js',
  'loop.js',
  'render.js',
  'actions.js',
  'toasts.js',
  'consent.js',
  'stage.js',
  'stage-windows.js',
  'hote.js',
];

test("le registre des écrans : chaque écran qui s'inscrit en se chargeant y est", () => {
  const registre = lire('ecrans.js');
  const listes = new Set([...registre.matchAll(/^import '\.\/([\w-]+\.js)';$/gm)].map((m) => m[1]));
  const sInscrit = (src) =>
    src.includes('registerActions(') ||
    /^(document|window)\.addEventListener\(|^if \(typeof document !== 'undefined'\) \{\n {2}document\.addEventListener/m.test(
      src,
    );
  const manquent = readdirSync(UI)
    .filter((f) => f.endsWith('.js') && f !== 'ecrans.js' && !INFRA.includes(f) && !f.endsWith('.generated.js'))
    .filter((f) => sInscrit(lire(f)) && !listes.has(f));
  assertEqual(manquent, [], 'à ajouter dans js/ui/ecrans.js');
  for (const f of listes) assert(readdirSync(UI).includes(f), `${f} n'existe plus`);
  assert(
    readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8').includes("import './ui/ecrans.js';"),
    'js/main.js charge le registre',
  );
});
