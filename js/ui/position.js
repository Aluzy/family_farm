/* ---------- où était le personnage (la carte de la ferme) ----------
   Quand on quitte la partie et qu'on la reprend, ou qu'on recharge la page, le personnage réapparaît là où il
   était, et non plus devant sa porte. La carte note sa position (js/carte/ferme/passages.js stepPosition :
   ses pieds, en px de la carte ; au plus une fois par seconde, quand il bouge), ici, sur l'appareil, avec la
   graine de la partie ; elle l'y remet en se créant (makeRetour). Rien de noté (null) : il est rentré chez lui,
   ou à l'étage ; il repart alors de sa porte, comme avant. Une autre partie (une autre graine) ne le reprend
   pas. En ligne, chaque monde a sa position, à part (ferme-position-<monde>) : l'île en ligne est une copie de la
   partie solo, de la même graine, et l'une écrasait l'autre — on revenait dans le monde là où l'on avait quitté la
   partie solo, ou au point d'apparition. */
import { farmSeed, farmTerrain } from '../engine/terrain.js';
import { state } from './store.js';
import { safeStorageGet, safeStorageSet } from './storage.js';

const CLE = 'ferme-position';
// (la clé de cette page : celle de la partie solo, ou celle du monde en ligne de l'adresse, jeu.html?monde=…)
function cle() {
  const m = typeof location !== 'undefined' ? /[?&]monde=([^&#]+)/.exec(location.search) : null;
  return m ? `${CLE}-${decodeURIComponent(m[1])}` : CLE;
}
let derniere = null;   // (la dernière valeur écrite : on n'écrit que ce qui change)
let ou = null;         // (la dernière position notée, { x, y }, dans cette page)

// La position notée pour cette partie : { x, y }, ou null.
export function positionGardee() {
  try {
    const p = JSON.parse(safeStorageGet(cle()) || 'null');
    const g = state ? farmSeed(state) : null;
    if (!p || g === null || p.graine !== g || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
    return { x: p.x, y: p.y };
  } catch (e) {
    return null;
  }
}

// Noter la position `p` ({ x, y } en px de la carte, ou null : rien à reprendre).
export function positionNoter(p) {
  const g = state ? farmSeed(state) : null;
  if (g === null) return;
  ou = p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : null;
  const v = JSON.stringify(p ? { graine: g, x: Math.round(p.x), y: Math.round(p.y) } : { graine: g, x: null, y: null });
  if (v === derniere) return;
  derniere = v;
  safeStorageSet(cle(), v);
}

// La case du personnage sur la carte : sa dernière position notée (en ligne aussi), sinon celle que le jeu a vue
// (state.monde.ici), sinon null. Sert à poser au sol ce qu'on sort du sac (js/ui/sac.js).
export function caseDuPersonnage() {
  const W = state ? farmTerrain(state).LARGEUR : 0;
  if (ou && W > 0) return Math.floor(ou.y / 16) * W + Math.floor(ou.x / 16);
  const ici = state && state.monde ? state.monde.ici : null;
  return Number.isInteger(ici) && ici >= 0 ? ici : null;
}
