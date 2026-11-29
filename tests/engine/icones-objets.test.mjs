/* ==========================================================================
   Chaque objet du jeu a son dessin (assets/icones/, js/ui/icones.generated.js) :
   - son icône est une seule case de la planche (pas d'emoji affiché tel quel, pas deux cases mises côte à côte) ;
   - aucun autre objet n'a la même.
   Les objets qui ne sont pas encore dessinés sont dans icones-a-resorber.json : la liste ne fait que rétrécir (un objet
   de la liste qui a maintenant son dessin doit en sortir ; un objet qui n'y est pas ne peut pas perdre le sien).
   Lancer seul : node tests/run-tests.mjs icones-objets.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { DATA } from '../../js/engine/index.js';
import { ICONES } from '../../js/ui/icones.generated.js';
import { assert, test } from './aide.mjs';

const RESORBER = new Set(JSON.parse(readFileSync(new URL('./icones-a-resorber.json', import.meta.url), 'utf8')).objets);
const sans = (s) => s.replace(/️/g, '');
const parIcone = new Map();
for (const [id, o] of Object.entries(DATA.OBJETS)) {
  const k = sans(o.icone || '');
  if (!parIcone.has(k)) parIcone.set(k, []);
  parIcone.get(k).push(id);
}
// Le défaut de l'objet `id`, ou null.
function defaut(id) {
  const k = sans(DATA.OBJETS[id].icone || '');
  if (!k) return 'sans icône';
  if (!(k in ICONES)) return `${k} : pas une case de la planche`;
  if (parIcone.get(k).length > 1) return `${k} : partagée avec ${parIcone.get(k).filter((x) => x !== id).join(', ')}`;
  return null;
}

test('chaque objet hors de la liste à résorber a son propre dessin', () => {
  const fautes = Object.keys(DATA.OBJETS).filter((id) => !RESORBER.has(id) && defaut(id)).map((id) => `${id} (${defaut(id)})`);
  assert(!fautes.length, `sans dessin propre : ${fautes.join(' ; ')}`);
});

test('la liste à résorber ne garde que des objets encore sans dessin propre', () => {
  const finis = [...RESORBER].filter((id) => !DATA.OBJETS[id] || !defaut(id));
  assert(!finis.length, `à retirer de tests/engine/icones-a-resorber.json : ${finis.join(', ')}`);
});
