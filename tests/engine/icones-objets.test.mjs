/* ==========================================================================
   Chaque objet du jeu a son dessin (assets/icones/, js/ui/icones.generated.js) :
   - son icône est une seule case de la planche (pas d'emoji affiché tel quel, pas deux cases mises côte à côte) ;
   - aucun autre objet n'a la même.
   Un objet neuf se dessine avec scripts/icones/ (graines.py, objets.py, ou depuis_carte.py s'il a un dessin de carte).
   Lancer seul : node tests/run-tests.mjs icones-objets.
   ========================================================================== */

import { DATA } from '../../js/engine/index.js';
import { ICONES } from '../../js/ui/icones.generated.js';
import { assert, test } from './aide.mjs';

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

test('chaque objet a son propre dessin', () => {
  const fautes = Object.keys(DATA.OBJETS).filter((id) => defaut(id)).map((id) => `${id} (${defaut(id)})`);
  assert(!fautes.length, `sans dessin propre : ${fautes.join(' ; ')}`);
});
