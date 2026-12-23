/* ---------- Les trottoirs posés d'eux-mêmes (docs/jeu.md « les trottoirs ») ----------
   Une fois le projet du village « Des trottoirs » fini (VOCATIONS.village.PROJETS.SORTES.trottoirs,
   projets-village.js), l'espace entre un sol pavé et un bâtiment devient un trottoir : plus d'herbe entre la rue et
   la maison. Le moteur reconnaît chaque bâtiment (une pièce close : piecesCloses, ses murs, ses portes, ses
   fenêtres) et, de chaque mur, regarde droit devant lui, vers l'extérieur :
     - les cases libres (de l'herbe ou de la terre nue, sans sol ni culture ni arbre ; un petit décor posé, une boîte
       aux lettres, un lampadaire, n'empêche rien), au plus TROTTOIRS.ECART ;
     - puis un sol pavé (des pavés ou un trottoir, les sols de genre « pavage ») : toutes ces cases deviennent un
       trottoir. Sans pavé au bout (un jardin, un champ, la place pas encore pavée), rien.
   Puis les coins : une case libre au coin d'un bâtiment, entre un trottoir posé au nord ou au sud et un autre à l'est
   ou à l'ouest, en devient un aussi (pas d'herbe dans l'angle).
   Une rue pavée collée au mur (pas une case d'herbe entre les deux) : la case pavée garde ses pavés, mais la
   demi-case qui touche le mur est peinte en trottoir (mursBordesDePave → js/carte/ferme/pavage.js MUR).
   Ils se posent à la fin du projet, puis chaque nuit (une maison bâtie, une rue pavée après coup ont les leurs).
   Une case n'est posée qu'une fois (state.vocations.village.trottoirsAuto) : un trottoir que le joueur reprend ne
   revient pas (repris, il va dans l'inventaire, comme un autre ; il ne se reposera pas tout seul). */

import { DATA } from './catalog.js';
import { blocAt, casesCouvertes, caseBatissable, estCloture, piecesCloses, solAt } from './blocs.js';
import { farmTerrain } from './terrain.js';
import { vocationsEtat } from './vocations.js';

const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const ecart = () => Math.max(1, Number((DATA.VOCATIONS.village.TROTTOIRS || {}).ECART) || 2);
const sorteDe = (s) => DATA.ATELIER.BLOCS[s] || null;
const pave = (state, t) => !!(sorteDe(solAt(state, t)) || {}).pavage;

function projetTrottoirsFini(state) {
  const p = objet(state.vocations) && objet(state.vocations.village) ? state.vocations.village.projets : null;
  return !!(p && Array.isArray(p.faits) && p.faits.some((f) => f && f.sorte === 'trottoirs'));
}

// Les cases déjà posées d'elles-mêmes (une fois chacune) : un Set.
function dejaPosees(state) {
  const V = vocationsEtat(state);
  if (!objet(V.village)) V.village = {};
  if (!Array.isArray(V.village.trottoirsAuto)) V.village.trottoirsAuto = [];
  return V.village.trottoirsAuto;
}

// Le voisinage de la carte : { W, N, ferme, libre, pas, pieces }.
function voisinage(state) {
  const T = farmTerrain(state);
  const W = T.LARGEUR;
  const N = W * T.HAUTEUR;
  const pieces = piecesCloses(state);
  const dedans = new Set();
  for (const p of pieces) for (const t of p.cases) dedans.add(t);
  const couvertes = casesCouvertes(state);
  const ferme = (t) => !!(sorteDe(blocAt(state, t)) || {}).ferme;
  // une case libre : de l'herbe à bâtir, ou un petit décor posé (pas un mur, une barrière) sur l'herbe
  const libre = (t) => {
    if (t < 0 || t >= N || dedans.has(t) || solAt(state, t) || couvertes.has(t)) return false;
    const b = blocAt(state, t);
    return b ? !ferme(t) && !estCloture(b) : caseBatissable(state, t, { herbe: true });
  };
  // la case voisine de `t` dans la direction `d` (±1, ±W), ou -1 hors de la carte
  const pas = (t, d) => {
    if ((d === 1 && t % W === W - 1) || (d === -1 && t % W === 0)) return -1;
    const u = t + d;
    return u >= 0 && u < N ? u : -1;
  };
  return { W, N, ferme, libre, pas, pieces };
}

// Les murs de chaque bâtiment : les cases qui ferment autour de son dedans (les 8 voisines). Un Set.
function mursDesBatiments({ W, N, ferme, pieces }) {
  const murs = new Set();
  for (const p of pieces) {
    for (const t of p.cases) {
      for (const d of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) {
        const u = t + d;
        if (u >= 0 && u < N && Math.abs((u % W) - (t % W)) <= 1 && ferme(u)) murs.add(u);
      }
    }
  }
  return murs;
}

// Droit devant chaque mur, vers l'extérieur : les cases libres (au plus ECART) jusqu'à un sol pavé.
function devantLesMurs(state, V, murs, out) {
  const max = ecart();
  for (const m of murs) {
    for (const d of [-V.W, V.W, -1, 1]) {
      const chemin = [];
      let u = V.pas(m, d);
      while (u >= 0 && chemin.length < max && V.libre(u)) {
        chemin.push(u);
        u = V.pas(u, d);
      }
      if (chemin.length && u >= 0 && pave(state, u)) for (const t of chemin) out.add(t);
    }
  }
}

// Les coins : une case libre en diagonale d'un mur, dont les deux voisines du côté du mur sont un trottoir ou des
// pavés (l'une au moins, un trottoir qu'on vient de poser).
function auxCoins(state, V, murs, out) {
  const dur = (x) => x >= 0 && (out.has(x) || pave(state, x));
  for (const m of murs) {
    for (const [dx, dy] of [
      [-1, -V.W],
      [-1, V.W],
      [1, -V.W],
      [1, V.W],
    ]) {
      const h = V.pas(m, dx);
      const a = V.pas(m, dy);
      const t = h >= 0 ? V.pas(h, dy) : -1;
      if (t < 0 || out.has(t) || !V.libre(t)) continue;
      if (dur(a) && dur(h) && (out.has(a) || out.has(h))) out.add(t);
    }
  }
}

// Les cases que les trottoirs du village couvriraient, sans les poser : [cases], triées.
export function casesDeTrottoir(state) {
  const V = voisinage(state);
  const murs = mursDesBatiments(V);
  const out = new Set();
  devantLesMurs(state, V, murs, out);
  auxCoins(state, V, murs, out);
  return [...out].sort((a, b) => a - b);
}

// Les murs des bâtiments qu'un sol pavé touche (au nord, au sud, à l'ouest ou à l'est), le projet fini : [cases],
// triées. La scène y laisse une demi-case de trottoir, prise sur la case pavée (js/carte/ferme/pavage.js MUR).
export function mursBordesDePave(state) {
  if (!projetTrottoirsFini(state)) return [];
  const V = voisinage(state);
  const out = [];
  for (const m of mursDesBatiments(V)) {
    if (
      [-V.W, V.W, -1, 1].some((d) => {
        const u = V.pas(m, d);
        return u >= 0 && pave(state, u);
      })
    )
      out.push(m);
  }
  return out.sort((a, b) => a - b);
}

// Pose les trottoirs du village (si le projet est fini) sur les cases qui n'en ont jamais eu. → le nombre posé.
export function poserTrottoirs(state) {
  if (!projetTrottoirsFini(state)) return 0;
  const faites = dejaPosees(state);
  const vues = new Set(faites);
  if (!objet(state.sols)) state.sols = {};
  let n = 0;
  for (const t of casesDeTrottoir(state)) {
    if (vues.has(t)) continue;
    state.sols[t] = 'trottoir';
    faites.push(t);
    vues.add(t);
    n++;
  }
  return n;
}
