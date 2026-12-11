/* ==========================================================================
   Une notification est du texte (js/ui/toasts.js l'écrit en textContent) : rien ne s'y échappe en HTML, sinon une
   apostrophe s'affiche « &#39; » (« La fête de l&#39;ouverture »). Chaque appel à notify( de js/ui/ qui tient sur sa
   ligne ne passe pas par escapeHtml.
   Lancer seul : node tests/run-tests.mjs notifications-texte.
   ========================================================================== */

import { readdirSync, readFileSync } from 'node:fs';
import { assert, test } from './aide.mjs';

const UI = new URL('../../js/ui/', import.meta.url);

test('les notifications : du texte, sans escapeHtml', () => {
  const fautes = [];
  for (const f of readdirSync(UI).filter((x) => x.endsWith('.js'))) {
    readFileSync(new URL(f, UI), 'utf8').split('\n').forEach((l, n) => {
      const i = l.indexOf('notify(');
      if (i >= 0 && l.indexOf('escapeHtml(', i) > i) fautes.push(`js/ui/${f}:${n + 1}`);
    });
  }
  assert(!fautes.length, `escapeHtml dans une notification : ${fautes.join(', ')}`);
});
