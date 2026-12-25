/* ==========================================================================
   Ce qui ne pousse pas au rivage (docs/jeu.md § 2.2, data/ile.json PLAGES) :
   - aucun arbre sur la plage, ni à moins de SANS_ARBRES cases d'elle (sa ramure la couvrirait), sauf ceux
     d'ARBRES_DE_PLAGE (le cocotier) ;
   - aucune plante sur la case de plage qui touche la mer (POUSSE.RIVAGE), ni ce que la mer y laisse de vert
     (LAISSE_DE_MER : les algues, la noix de coco) : son dessin dépasserait dans l'eau.
   La génération s'en sert (pousse.js peutPousser, et cette étape après le tour de plage) ; une île d'avant est
   nettoyée une fois, au chargement (jeu.js, ile.rivage).
   ========================================================================== */

import { catalogue } from './catalogue.js';
import { BIOME, REGLAGES, SOL_BIOME } from './reglages.js';
import { degagerCase } from './vie.js';

const ARBRES = new Set(['arbre', 'fruitier']);
const MINERALES = new Set(['roche', 'decor']);

// Une case du biome `b` à `r` cases de i, au plus (en diagonale aussi) ?
function biomeProche(biomeDe, i, n, b, r) {
  const x = i % n,
    y = (i - x) / n;
  for (let vy = Math.max(0, y - r); vy <= Math.min(n - 1, y + r); vy++)
    for (let vx = Math.max(0, x - r); vx <= Math.min(n - 1, x + r); vx++) if (biomeDe(vy * n + vx) === b) return true;
  return false;
}

/**
 * L'espèce f est-elle interdite en i, à cause du rivage ?
 * @param {object} f          la fiche de l'espèce (catalogue.js)
 * @param {number} i
 * @param {number} n
 * @param {(i: number) => number} biomeDe le biome d'une case (BIOME)
 * @returns {boolean}
 */
export function interditAuRivage(f, i, n, biomeDe) {
  const P = REGLAGES.PLAGES;
  const plage = biomeDe(i) === BIOME.plage;
  if (ARBRES.has(f.famille) && !P.ARBRES_DE_PLAGE.includes(f.id)) {
    if (plage || biomeProche(biomeDe, i, n, BIOME.plage, P.SANS_ARBRES)) return true;
  }
  const verte = !MINERALES.has(f.famille) || P.LAISSE_DE_MER.includes(f.id);
  return plage && verte && biomeProche(biomeDe, i, n, BIOME.mer, REGLAGES.POUSSE.RIVAGE);
}

/**
 * L'étape de la génération, après le tour de plage : ce qui avait poussé là avant lui s'en va.
 * @param {object} ch le chantier de l'île (js/engine/ile.js)
 */
export function rivageDegage(ch) {
  const cat = catalogue();
  const biomeDe = (i) => ch.biome[i];
  for (let i = 0; i < ch.objet.length; i++) {
    const o = ch.objet[i];
    if (!o || !interditAuRivage(cat.fiches[o - 1], i, ch.n, biomeDe)) continue;
    ch.objet[i] = 0;
    ch.etat[i] = 0;
  }
}

/**
 * Une île d'avant : ses arbres de la plage et ses plantes au bord de la mer s'en vont, une fois. Un fruitier à côté
 * de la plage reste (il a pu être planté par le joueur) : seul celui qui a son pied dessus s'en va.
 * @param {import('./vie.js').Ile} ile
 * @returns {number} combien de plantes ôtées
 */
export function degagerLeRivage(ile, cat = catalogue()) {
  const biomeDe = (i) => SOL_BIOME[ile.sol[i]];
  let n = 0;
  for (let i = 0; i < ile.objet.length; i++) {
    const o = ile.objet[i];
    if (!o) continue;
    const f = cat.fiches[o - 1];
    if (!interditAuRivage(f, i, ile.n, biomeDe)) continue;
    if (f.famille === 'fruitier' && biomeDe(i) !== BIOME.plage) continue;
    n += degagerCase(ile, i, cat);
  }
  return n;
}
