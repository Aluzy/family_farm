/* ---------- l'icône d'un bloc (le menu Construire, l'Atelier) ----------
   Celle de son objet (les machines des chaînes aussi : leur icône de 32 × 32) ; un meuble : son dessin ;
   l'Atelier : la sienne. Le menu Construire (js/ui/chantier.js) et l'Atelier
   (js/ui/atelier.js, les recettes qui donnent un bloc) montrent la même. */
import { DATA } from '../engine/catalog.js';
import { meubleSrc } from './comptoir.js';

// L'icône du bloc `sorte` (du HTML).
export function iconeBloc(sorte) {
  const b = DATA.ATELIER.BLOCS[sorte];
  // (un rosier grimpant de la boutique : son dessin, dans son coloris)
  if (b.grimpant) return `<span class="build-slot-rosier" style="--f:${['multicolore', 'rouge', 'blanc', 'jaune'].indexOf(b.grimpant)}"></span>`;
  // (une guirlande lumineuse de la boutique : son segment allumé, dans son coloris : sa rangée de guirlandes.png)
  if (b.guirlande) return `<span class="build-slot-guirlande" style="--r:${['blanche', 'multicolore', 'etoiles', 'coeurs'].indexOf(b.guirlande)}"></span>`;
  if (b.meuble) return `<img class="build-slot-img" src="${meubleSrc(b.meuble)}" alt="" draggable="false">`;
  // (le four redessiné : son dessin, éteint)
  if (b.dessin === 'four') return `<img class="build-slot-img" src="${meubleSrc('four')}" alt="" draggable="false">`;
  return b.objet ? DATA.OBJETS[b.objet].icone : DATA.ATELIER.ICONE;
}
