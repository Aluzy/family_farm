/* js/engine/ile/port-ile.js — le port de l'île : un ponton et sa halle (docs/jeu.md, « Le port »).

   Le bloc du port (ILE.VILLAGE.PORT, « Comptoir du port ») se pose sur une case de la rive : elle devient la culée
   d'un ponton de 2 cases de large et LONG de long, qui part vers la mer (le jeu choisit le sens : là où il y a de
   l'eau), et d'une halle ouverte de 3 × 3 cases, sur la terre, accolée au pied du ponton (d'un côté ou de l'autre :
   celui où elle tient). Dans la halle, au milieu, le comptoir (3 cases) ; ses quatre poteaux aux coins.
     - le sens : 'S', 'N', 'E' ou 'O' ; le côté de la halle : -1 (à gauche ou au-dessus du ponton) ou 1 ;
       state.portIle = { case, sens, cote } (posé avec le bloc, ôté avec lui) ;
     - les cases du ponton sur l'eau s'ouvrent à la marche ; les poteaux et le comptoir la ferment ; toutes ses
       cases sont prises (rien d'autre ne s'y pose, rien n'y pousse : blocs.js casesCouvertes) ;
     - le dessin : js/carte/ferme/port-ile.js (assets/port_ile.png, scripts/carte/port_ile.py).

   Les niveaux du port (docs/jeu.md § 9.4) changent son dessin et sa place (dispositionPortIle, `niveau`) :
     1. le ponton de bois et la halle ;
     2. la halle devient une pièce close (murs en bois, sa porte face au ponton, son plancher, son toit), le comptoir
        dedans (PLANS_PORT[2]) ;
     3. la pièce s'agrandit ; le ponton est en pierre ;
     4. et la cabane du pêcheur (une petite pièce close qu'on ne visite pas), son séchoir à filets ;
     5. et la digue de rochers, le phare à son bout (sur la mer).
   Chaque niveau prend sa place sur la terre libre (les cases de PLANS_PORT : la pièce, la cabane, le panneau, le
   mât, les lanternes) ; le port se dessine au plus haut niveau qui a sa place (niveauDessine), et « Développer le
   port » demande la place du niveau suivant (placeDuNiveau). Les plans sont écrits pour un port vers le sud, sa
   halle à gauche (cote -1) : `a` le long de la rive (0 la colonne gauche du ponton, 1 sa droite ; négatif, du côté
   de la halle), `b` vers le large (0 la culée ; négatif, vers la terre) ; versCase les tourne dans le sens du port. */

import { BIOMES, SOL_BIOME } from './reglages.js';
import { ileDeLaPartie, estPartieIle } from './jeu.js';
import { degagerCase } from './vie.js';
import { DATA } from '../catalog.js';

export const LONG_PONTON = 8;

// Les plans des niveaux 2 à 5 (voir l'en-tête) : la pièce [a0, b0, a1, b1] (ses murs sur le bord, la porte en [0, -1]),
// le comptoir (3 cases, sa rangée), la case devant lui, les caisses et les tonneaux (dedans), le panneau, le mât, les
// lanternes de l'entrée (aux deux côtés du pied du ponton) ; la cabane [a0, b0, a1, b1] et sa porte, le séchoir
// (2 cases) ; la digue (son chemin, en cases, la mer au-delà de la culée) et le phare à son bout.
const PIECE_2 = {
  piece: [-4, -4, 1, -1],
  comptoir: [
    [-3, -3],
    [-2, -3],
    [-1, -3],
  ],
  devant: [-2, -2],
  caisses: [0, -3],
  tonneaux: null,
  mat: [-5, -1],
};
const PIECE_3 = {
  piece: [-7, -5, 2, -1],
  comptoir: [
    [-5, -4],
    [-4, -4],
    [-3, -4],
  ],
  devant: [-4, -3],
  caisses: [0, -4],
  tonneaux: [1, -2],
  mat: [-8, -1],
};
const ENTREE = {
  porte: [0, -1],
  panneau: [-2, 0],
  lanternes: [
    [-1, 0],
    [2, 0],
  ],
};
const CABANE = {
  cabane: [4, -3, 7, -1],
  portecabane: [5, -1],
  sechoir: [
    [9, -1],
    [10, -1],
  ],
};
const DIGUE = {
  digue: [
    [-9.5, 1.2],
    [-9, 3.5],
    [-7.5, 5.6],
    [-5.2, 6.9],
    [-2.8, 7.4],
  ],
  phare: [-2.3, 7.6],
};
export const PLANS_PORT = {
  2: { ...PIECE_2, ...ENTREE, ponton: 'bois' },
  3: { ...PIECE_3, ...ENTREE, ponton: 'pierre' },
  4: { ...PIECE_3, ...ENTREE, ...CABANE, ponton: 'pierre' },
  5: { ...PIECE_3, ...ENTREE, ...CABANE, ...DIGUE, ponton: 'pierre' },
};
// Un port vers l'est ou l'ouest : la pièce reste large (le comptoir de 3 cases tient dedans, la porte dans un mur
// horizontal) ; elle est le long de la rangée du ponton, côté halle, sa porte ouvre sur cette rangée à 2 cases de la
// culée, les lanternes de part et d'autre, le panneau à côté ; la cabane de l'autre côté du ponton. La digue : celle
// du plan du sud, tournée ; le phare, au-delà du bout du ponton.
const COTE_2 = {
  piece: [-4, -6, -1, -1],
  porte: [-1, -2],
  comptoir: [
    [-3, -5],
    [-3, -4],
    [-3, -3],
  ],
  devant: [-2, -4],
  caisses: [-3, -2],
  tonneaux: null,
  mat: [-1, -7],
};
const COTE_3 = {
  piece: [-5, -10, -1, -1],
  porte: [-1, -2],
  comptoir: [
    [-4, -8],
    [-4, -7],
    [-4, -6],
  ],
  devant: [-3, -7],
  caisses: [-4, -2],
  tonneaux: [-2, -9],
  mat: [-1, -11],
};
const ENTREE_COTE = {
  panneau: [0, -4],
  lanternes: [
    [0, -1],
    [0, -3],
  ],
};
const CABANE_COTE = {
  cabane: [2, -5, 4, -2],
  portecabane: [2, -3],
  sechoir: [
    [2, -8],
    [2, -7],
  ],
};
// (vers l'est ou l'ouest, le phare au-delà du bout du ponton : posé à côté, il monterait devant lui et le cacherait)
const DIGUE_COTE = {
  digue: [
    [-9.5, 1.2],
    [-9, 3.5],
    [-7.5, 5.6],
    [-5.2, 7.2],
    [-2.8, 8.6],
  ],
  phare: [-1.4, 9.4],
};
export const PLANS_PORT_COTE = {
  2: { ...COTE_2, ...ENTREE_COTE, ponton: 'bois' },
  3: { ...COTE_3, ...ENTREE_COTE, ponton: 'pierre' },
  4: { ...COTE_3, ...ENTREE_COTE, ...CABANE_COTE, ponton: 'pierre' },
  5: { ...COTE_3, ...ENTREE_COTE, ...CABANE_COTE, ...DIGUE_COTE, ponton: 'pierre' },
};

// Le point (u, v) du plan (en cases : la case [a, b] couvre u de a à a + 1, v de b à b + 1) sur la carte : [x, y] en
// cases, pour le port de culée (x, y), de sens `sens`, sa halle du côté `cote`.
function versCarte(x, y, sens, cote, u, v) {
  const w = cote < 0 ? u : 2 - u;
  if (sens === 'N') return [x + w, y + 1 - v];
  if (sens === 'E') return [x + v, y + w];
  if (sens === 'O') return [x + 1 - v, y + w];
  return [x + w, y + v];
}
const SENS = { S: [0, 1], N: [0, -1], E: [1, 0], O: [-1, 0] };
const ORDRE = ['S', 'E', 'O', 'N'];

// Le port des niveaux 2 à 5 : le plan `plan` (PLANS_PORT ou PLANS_PORT_COTE) tourné dans le sens du port de `base`
// (sa disposition au niveau 1) → sa disposition, ou null quand une case sort de l'île.
function poserPlan(base, n, plan, niveau) {
  const { racine, sens, cote, ponton } = base,
    x = racine % n,
    y = Math.floor(racine / n);
  const ix = (cx, cy) => (cx >= 0 && cy >= 0 && cx < n && cy < n ? cy * n + cx : -1);
  const ici = (a, b) => {
      const [cx, cy] = versCarte(x, y, sens, cote, a + 0.5, b + 0.5);
      return ix(Math.floor(cx), Math.floor(cy));
    },
    point = (u, v) => versCarte(x, y, sens, cote, u, v);
  const rect = ([a0, b0, a1, b1]) => {
    const tout = [],
      murs = [],
      dedans = [];
    for (let a = a0; a <= a1; a++)
      for (let b = b0; b <= b1; b++) {
        const t = ici(a, b);
        tout.push(t);
        (a === a0 || a === a1 || b === b0 || b === b1 ? murs : dedans).push(t);
      }
    return { cases: tout, murs, dedans };
  };
  const piece = { ...rect(plan.piece), porte: ici(...plan.porte) };
  const entree = [ici(...plan.panneau), ...plan.lanternes.map((l) => ici(...l)), ici(...plan.mat)];
  const d = {
    ...base,
    niveau,
    halle: null,
    halleCases: [],
    poteaux: [],
    pontonSorte: plan.ponton,
    piece,
    comptoir: plan.comptoir.map((c) => ici(...c)),
    devant: ici(...plan.devant),
    caisses: ici(...plan.caisses),
    tonneaux: plan.tonneaux ? ici(...plan.tonneaux) : null,
    panneau: ici(...plan.panneau),
    mat: ici(...plan.mat),
    // (une lanterne : sa case, et le point de son pied, sur le bord de la case qui touche le ponton)
    lanternes: plan.lanternes.map(([a, b]) => {
      const t = ici(a, b);
      return { case: t, pied: [(t % n) + 0.5, Math.floor(t / n) + 0.8] };
    }),
    cabane: null,
    sechoir: null,
    digue: null,
    phare: null,
  };
  // la terre que le niveau prend (elle doit être libre) : la pièce, l'entrée ; la cabane, le séchoir
  const terre = [...piece.cases, ...entree];
  if (plan.cabane) {
    d.cabane = { ...rect(plan.cabane), porte: ici(...plan.portecabane) };
    d.sechoir = plan.sechoir.map((c) => ici(...c));
    terre.push(...d.cabane.cases, ...d.sechoir);
  }
  // la mer : la digue (des rochers le long de son chemin, un tous les 0,8 case) et le phare ; la scène n'en montre
  // que ce qui est sur la mer (merDuPort)
  if (plan.digue) {
    const roches = [];
    for (let i = 0; i + 1 < plan.digue.length; i++) {
      const [u0, v0] = plan.digue[i],
        [u1, v1] = plan.digue[i + 1];
      const m = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 0.8));
      for (let k = 0; k < m; k++) roches.push(point(u0 + ((u1 - u0) * k) / m, v0 + ((v1 - v0) * k) / m));
    }
    d.digue = roches;
    d.phare = { pied: point(...plan.phare), case: ici(Math.floor(plan.phare[0]), Math.floor(plan.phare[1])) };
  }
  d.terre = terre;
  d.cases = [...ponton.flatMap(([, a, b]) => [a, b]), ...terre];
  if (d.cases.some((t) => t < 0) || d.comptoir.some((t) => t < 0)) return null;
  return d;
}

/**
 * Les cases du port dont la culée (la case gauche, ou du haut, du pied du ponton) est en `racine`, sur une île de
 * `n` de côté. → { ponton: [[k, case, case]…] (k : 0 la culée … LONG-1 le bout), halle: { x0, y0 }, halleCases,
 * poteaux, comptoir (ses 3 cases), devant (la case devant le comptoir), cases (toutes) } ou null (hors de l'île).
 * @param {number} n
 * @param {number} racine
 * @param {string} sens
 * @param {number} cote
 */
export function dispositionPortIle(n, racine, sens, cote, niveau = 1) {
  const x = racine % n,
    y = Math.floor(racine / n),
    [dx, dy] = SENS[sens] || SENS.S;
  const vertical = dx === 0;
  const ix = (cx, cy) => (cx >= 0 && cy >= 0 && cx < n && cy < n ? cy * n + cx : -1);
  const ponton = [];
  for (let k = 0; k < LONG_PONTON; k++) {
    const a = ix(x + dx * k, y + dy * k),
      b = vertical ? ix(x + 1 + dx * k, y + dy * k) : ix(x + dx * k, y + 1 + dy * k);
    ponton.push([k, a, b]);
  }
  // la halle : à côté du pied, sur la terre (vers le sud : sa rangée du bas sur la rangée de la culée ; vers le
  // nord : sa rangée du haut ; vers l'est, sa colonne de droite sur celle de la culée ; vers l'ouest, sa gauche)
  let x0, y0;
  if (vertical) {
    x0 = cote < 0 ? x - 3 : x + 2;
    y0 = sens === 'S' ? y - 2 : y;
  } else {
    y0 = cote < 0 ? y - 3 : y + 2;
    x0 = sens === 'E' ? x - 2 : x;
  }
  const halleCases = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) halleCases.push(ix(x0 + c, y0 + r));
  const poteaux = [ix(x0, y0), ix(x0 + 2, y0), ix(x0, y0 + 2), ix(x0 + 2, y0 + 2)];
  const comptoir = [ix(x0, y0 + 1), ix(x0 + 1, y0 + 1), ix(x0 + 2, y0 + 1)];
  const cases = [...ponton.flatMap(([, a, b]) => [a, b]), ...halleCases];
  if (cases.some((t) => t < 0)) return null;
  const base = {
    niveau: 1,
    sens,
    cote,
    racine,
    ponton,
    halle: { x0, y0 },
    halleCases,
    poteaux,
    comptoir,
    devant: ix(x0 + 1, y0 + 2),
    cases,
  };
  const plan = (vertical ? PLANS_PORT : PLANS_PORT_COTE)[niveau];
  if (!plan) return base;
  return poserPlan(base, n, plan, niveau);
}

/**
 * Le niveau `niveau` du port posé a-t-il sa place ? Ses cases de terre (pièce, entrée, cabane, séchoir) sont sur
 * l'île, sur la terre, libres (ni bloc, ni sol, ni parcelle, ni ce qui bloque l'île : arbre, rocher).
 * → null, ou la raison.
 * @param {object} state
 * @param {object} ile
 * @param {object} p state.portIle
 * @param {number} niveau
 */
export function placeDuNiveau(state, ile, p, niveau) {
  if (niveau <= 1) return null;
  const d = dispositionPortIle(ile.n, p.case, p.sens, p.cote, niveau);
  if (!d) return "Le port n'a pas la place de grandir ici : il touche le bord de l'île.";
  // (le port ne prend que sa culée dans les blocs : le reste de ses cases, posé sur rien, reste libre, js/engine/blocs.js ;
  // celles d'un niveau d'en dessous ne sont donc pas exemptées. Les arbres, les rochers, les plantes ne gênent pas : le
  // port les dégage en grandissant, portIle)
  const biome = (t) => BIOMES[SOL_BIOME[ile.sol[t]]];
  const parcelles = new Set(
    [...((state.potager && state.potager.parcelles) || []), ...((state.serre && state.serre.parcelles) || [])].map(
      (q) => q.case,
    ),
  );
  const B = state.blocs || {},
    S = state.sols || {};
  for (const t of d.terre) {
    if (biome(t) === 'mer' || biome(t) === 'lac')
      return "Le port grandit sur la terre : sa pièce et ses abords ne tiennent pas ici, au bord de l'eau.";
    if (t === p.case) continue;
    if (B[t] || S[t] || parcelles.has(t))
      return 'Le port grandit : dégage la place autour de sa pièce (ce qui y est posé, construit, cultivé).';
  }
  return null;
}

/**
 * Comment le port se dessine : { niveau, cote }. Le niveau du port, ou le plus haut d'en dessous qui a sa place
 * (placeDuNiveau) ; aux niveaux 2 à 5, la pièce va du côté de la halle, ou de l'autre si elle n'y tient pas.
 * @param {object} state
 * @param {object} ile
 * @param {object} p state.portIle
 */
export function planDessine(state, ile, p) {
  const N = DATA.PORT.NIVEAUX.length,
    voulu = state.port && Number.isInteger(state.port.niveau) ? state.port.niveau : DATA.PORT.NIVEAU_DEPART;
  for (let k = Math.max(1, Math.min(N, voulu)); k > 1; k--)
    for (const cote of [p.cote, -p.cote]) if (!placeDuNiveau(state, ile, { ...p, cote }, k)) return { niveau: k, cote };
  return { niveau: 1, cote: p.cote };
}

/**
 * Le niveau auquel le port se dessine (planDessine).
 * @param {object} state
 * @param {object} ile
 * @param {object} p state.portIle
 */
export function niveauDessine(state, ile, p) {
  return planDessine(state, ile, p).niveau;
}

/**
 * Où va le port posé en `racine` ? Le premier sens (sud, est, ouest, nord) où sa culée est sur la terre, les sept
 * autres travées du ponton sur la mer, et la halle sur la terre libre d'un côté ou de l'autre. → { sens, cote, d }
 * ou { raison }.
 * @param {object} ile
 * @param {number} racine
 * @param {(t: number) => boolean} libre une case de terre où bâtir (sans bloc, ni arbre, ni rocher)
 */
export function choisirPortIle(ile, racine, libre) {
  const n = ile.n,
    biome = (t) => BIOMES[SOL_BIOME[ile.sol[t]]];
  const terre = (t) => t >= 0 && biome(t) !== 'mer' && biome(t) !== 'lac';
  let raison =
    'Le port se pose au bord de la mer : la case touchée sur la rive, le ponton (2 × 8 cases) part vers le large.';
  for (const sens of ORDRE) {
    for (const cote of [-1, 1]) {
      const d = dispositionPortIle(n, racine, sens, cote);
      if (!d) continue;
      const pied = d.ponton[0];
      if (!terre(pied[1]) || !terre(pied[2])) continue;
      if (!d.ponton.slice(1).every(([, a, b]) => biome(a) === 'mer' && biome(b) === 'mer')) continue;
      if (!libre(pied[1]) || !libre(pied[2])) {
        raison = 'Le pied du ponton doit être libre : abats ou casse ce qui y est.';
        continue;
      }
      if (!d.halleCases.every((t) => terre(t) && libre(t))) {
        raison = 'La halle du port (3 × 3 cases) se pose sur la terre, à côté du pied du ponton : dégage la place.';
        continue;
      }
      return { sens, cote, d };
    }
  }
  return { raison };
}

/**
 * Le port posé de la partie : sa disposition, ou null.
 * @param {object} state
 */
export function portIle(state) {
  if (state && !state.portIle && !state.portIleRevu && estPartieIle(state)) rattraperPort(state);
  const p = state && state.portIle;
  if (!p || !estPartieIle(state) || !Number.isInteger(p.case)) return null;
  // (le bloc repris : plus de port)
  if (!state.blocs || state.blocs[p.case] !== DATA.ILE.VILLAGE.PORT) return null;
  const ile = ileDeLaPartie(state);
  if (!ile) return null;
  const { niveau, cote } = planDessine(state, ile, p);
  const d =
    dispositionPortIle(ile.n, p.case, p.sens, cote, niveau) || dispositionPortIle(ile.n, p.case, p.sens, p.cote);
  // (sa terre dégagée : les arbres, les rochers, les plantes qui y ont poussé s'en vont, une partie d'avant comprise)
  if (d && d.niveau > 1)
    for (const t of d.terre) if (t !== p.case && (ile.objet[t] || ile.bloque[t])) degagerCase(ile, t);
  return d;
}

// Une partie d'avant le ponton (le comptoir seul, deux cases sur la rive) : son port prend la place qu'il trouve à
// sa case (ou à côté : la culée à sa droite, en dessous) ; sinon le comptoir reste tel quel. Une fois (portIleRevu).
function rattraperPort(state) {
  state.portIleRevu = true;
  const B = state.blocs || {},
    PORT = DATA.ILE.VILLAGE.PORT;
  const k = Object.keys(B).find((c) => B[c] === PORT);
  if (k === undefined) return;
  const ile = ileDeLaPartie(state);
  if (!ile) return;
  const t = Number(k),
    n = ile.n;
  const libre = (j) => !ile.bloque[j] && (j === t || (!B[j] && !(state.sols && state.sols[j])));
  for (const r of [t, t + 1, t - 1, t + n, t - n]) {
    const c = choisirPortIle(ile, r, libre);
    if (!c.d) continue;
    if (r !== t) {
      delete B[t];
      B[r] = PORT;
    }
    state.portIle = { case: r, sens: c.sens, cote: c.cote };
    return;
  }
}

/**
 * Les cases du port de l'île pour la marche : { ouvertes (le ponton sur l'eau), bloquees (les poteaux, le
 * comptoir ; aux niveaux 2 et plus : les murs de la pièce sauf sa porte, le comptoir, les caisses, les tonneaux,
 * le panneau, le mât, les lanternes, la cabane, le séchoir), prises (toutes, la culée exceptée : celle du bloc) },
 * vides sans port.
 * @param {object} state
 */
export function casesPortIle(state) {
  const d = portIle(state);
  if (!d) return { ouvertes: [], bloquees: [], prises: [] };
  const bloquees =
    d.niveau > 1
      ? [
          ...d.piece.murs.filter((t) => t !== d.piece.porte),
          ...d.comptoir,
          d.caisses,
          ...(d.tonneaux !== null ? [d.tonneaux] : []),
          d.panneau,
          d.mat,
          ...d.lanternes.map((l) => l.case),
          ...(d.cabane ? [...d.cabane.cases, ...d.sechoir] : []),
        ]
      : [...d.poteaux, ...d.comptoir];
  return {
    ouvertes: d.ponton.slice(1).flatMap(([, a, b]) => [a, b]),
    bloquees,
    prises: d.cases.filter((t) => t !== d.racine),
  };
}

/**
 * La digue et le phare du port `d`, gardés sur la mer : { roches: [[x, y]…] (en cases), phare: [x, y] ou null }.
 * @param {object} state
 * @param {object} d portIle(state)
 */
export function merDuPort(state, d) {
  if (!d || !d.digue) return { roches: [], phare: null };
  const ile = ileDeLaPartie(state),
    n = ile.n,
    mer = (x, y) =>
      x >= 0 && y >= 0 && x < n && y < n && BIOMES[SOL_BIOME[ile.sol[Math.floor(y) * n + Math.floor(x)]]] === 'mer';
  return {
    roches: d.digue.filter(([x, y]) => mer(x, y)),
    phare: mer(d.phare.pied[0], d.phare.pied[1] - 0.2) ? d.phare.pied : null,
  };
}

/**
 * Pourquoi le port ne peut pas monter au niveau suivant (sa place : placeDuNiveau), ou null.
 * @param {object} state
 */
export function refusPlacePort(state) {
  const p = state && state.portIle;
  if (!p || !estPartieIle(state) || !portIle(state)) return null;
  const ile = ileDeLaPartie(state),
    N = DATA.PORT.NIVEAUX.length,
    n = state.port && Number.isInteger(state.port.niveau) ? state.port.niveau : DATA.PORT.NIVEAU_DEPART;
  if (n >= N) return null;
  // (d'un côté ou de l'autre du ponton : planDessine)
  const refus = placeDuNiveau(state, ile, p, n + 1);
  return refus && placeDuNiveau(state, ile, { ...p, cote: -p.cote }, n + 1) ? refus : null;
}
