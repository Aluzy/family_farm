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
     4. et la cabane du pêcheur (une petite pièce close, sa porte ouverte), son séchoir à filets ;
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
import { memoEnLot } from '../blocs.js';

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
// (sa disposition au niveau 1) → sa disposition, ou null quand une case sort de l'île. `ajuste` : la place que le port
// a trouvée sur sa rive (placerPort) : `piece` [da, db] décale la pièce et ce qui est dedans (son mât aussi), `cabane`
// [da, db] la cabane et son séchoir, `miroir` met la digue et le phare de l'autre côté du ponton ; `sans` : les cases
// de l'entrée (panneau, mât, lanternes) laissées de côté (sur l'eau, ou prises).
function poserPlan(base, n, plan, niveau, ajuste = {}) {
  const { ici, point, rect } = repere(base, n);
  const [pa, pb] = ajuste.piece || [0, 0],
    [ca, cb] = ajuste.cabane || [0, 0],
    sans = ajuste.sans || new Set();
  const enPiece = ([a, b]) => ici(a + pa, b + pb);
  const garde = (t) => (sans.has(t) ? null : t);
  const piece = { ...rect(decale(plan.piece, pa, pb)), porte: enPiece(plan.porte) };
  const d = {
    ...base,
    niveau,
    halle: null,
    halleCases: [],
    poteaux: [],
    pontonSorte: plan.ponton,
    piece,
    comptoir: plan.comptoir.map(enPiece),
    devant: enPiece(plan.devant),
    caisses: enPiece(plan.caisses),
    tonneaux: plan.tonneaux ? enPiece(plan.tonneaux) : null,
    panneau: garde(ici(...plan.panneau)),
    mat: 'mat' in ajuste ? ajuste.mat : garde(enPiece(plan.mat)),
    // (une lanterne : sa case, et le point de son pied, sur le bord de la case qui touche le ponton)
    lanternes: plan.lanternes
      .map(([a, b]) => ici(a, b))
      .filter((t) => !sans.has(t))
      .map((t) => ({ case: t, pied: [(t % n) + 0.5, Math.floor(t / n) + 0.8] })),
    cabane: null,
    sechoir: null,
    digue: null,
    phare: null,
  };
  // la terre que le niveau prend (elle doit être libre) : la pièce, l'entrée ; la cabane, le séchoir
  const terre = [...piece.cases, ...[d.panneau, ...d.lanternes.map((l) => l.case), d.mat].filter((t) => t !== null)];
  if (plan.cabane) {
    d.cabane = { ...rect(decale(plan.cabane, ca, cb)), porte: ici(plan.portecabane[0] + ca, plan.portecabane[1] + cb) };
    d.sechoir = sechoirDuPlan(plan, ca, cb, ajuste.sechoirMiroir).map(([a, b]) => ici(a, b));
    terre.push(...d.cabane.cases, ...d.sechoir);
  }
  // la mer : la digue (des rochers le long de son chemin, un tous les 0,8 case) et le phare ; la scène n'en montre
  // que ce qui est sur la mer (merDuPort)
  if (plan.digue) {
    const { roches, phare } = digueDuPlan(plan, point, ajuste.miroir);
    d.digue = roches;
    const [u, v] = ajuste.miroir ? [2 - plan.phare[0], plan.phare[1]] : plan.phare;
    d.phare = { pied: phare, case: ici(Math.floor(u), Math.floor(v)) };
  }
  d.terre = terre;
  // le passage de la porte au ponton (gardé libre : rien ne s'y pose) ; la marge, une case autour de la pièce et de la
  // cabane, avec le passage et les abords du mât : la nature y est dégagée (les arbres devant les murs les cacheraient)
  d.passage = (ajuste.passage || []).map(([a, b]) => ici(a, b));
  const autour = (r) => rect([r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1]).cases;
  d.marge = [
    ...new Set([
      ...autour(decale(plan.piece, pa, pb)),
      ...(plan.cabane ? autour(decale(plan.cabane, ca, cb)) : []),
      ...d.passage,
      ...autourDuMat(d.mat, n),
    ]),
  ].filter((t) => t >= 0 && !terre.includes(t));
  d.cases = [...base.ponton.flatMap(([, a, b]) => [a, b]), ...terre, ...d.passage];
  if (d.cases.some((t) => t < 0) || d.comptoir.some((t) => t < 0)) return null;
  return d;
}

// Les cases autour du mât `mat` (une case de chaque côté, deux devant : un arbre là cacherait son fanion), ou rien.
function autourDuMat(mat, n) {
  if (mat === null || mat < 0) return [];
  const x = mat % n,
    y = Math.floor(mat / n),
    out = [];
  for (let dy = -1; dy <= 2; dy++)
    for (let dx = -1; dx <= 1; dx++)
      if (x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n) out.push((y + dy) * n + x + dx);
  return out;
}

// Le rectangle [a0, b0, a1, b1] décalé de (da, db).
const decale = ([a0, b0, a1, b1], da, db) => [a0 + da, b0 + db, a1 + da, b1 + db];

// Le repère du plan pour le port de `base` (sa culée, son sens, son côté) sur une île de `n` : ici(a, b) la case
// [a, b] du plan (-1 hors de l'île), point(u, v) le point du plan sur la carte, rect(r) les cases d'un rectangle (et
// ses murs, son dedans).
function repere(base, n) {
  const { racine, sens, cote } = base,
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
  return { ici, point, rect, n };
}

// Les deux cases du séchoir de la cabane décalée de [ca, cb] (en cases du plan) : celles du plan, ou (`miroir`) de
// l'autre côté de la cabane.
function sechoirDuPlan(plan, ca, cb, miroir) {
  const [a0, b0, a1, b1] = decale(plan.cabane, ca, cb),
    cases = plan.sechoir.map(([a, b]) => [a + ca, b + cb]);
  if (!miroir) return cases;
  const enLong = cases.every(([a]) => a < a0 || a > a1);
  return cases.map(([a, b]) => (enLong ? [a0 + a1 - a, b] : [a, b0 + b1 - b]));
}

// La digue du plan sur la carte : ses rochers (un tous les 0,8 case le long de son chemin) et le pied du phare ;
// `miroir` : de l'autre côté du ponton (le plan retourné autour de son axe, u → 2 - u).
function digueDuPlan(plan, point, miroir) {
  const m = ([u, v]) => (miroir ? [2 - u, v] : [u, v]);
  const chemin = plan.digue.map(m),
    roches = [];
  for (let i = 0; i + 1 < chemin.length; i++) {
    const [u0, v0] = chemin[i],
      [u1, v1] = chemin[i + 1];
    const k = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 0.8));
    for (let j = 0; j < k; j++) roches.push(point(u0 + ((u1 - u0) * j) / k, v0 + ((v1 - v0) * j) / k));
  }
  return { roches, phare: point(...m(plan.phare)) };
}

/**
 * Les cases du port dont la culée (la case gauche, ou du haut, du pied du ponton) est en `racine`, sur une île de
 * `n` de côté. → { ponton: [[k, case, case]…] (k : 0 la culée … LONG-1 le bout), halle: { x0, y0 }, halleCases,
 * poteaux, comptoir (ses 3 cases), devant (la case devant le comptoir), cases (toutes) } ou null (hors de l'île).
 * @param {number} n
 * @param {number} racine
 * @param {string} sens
 * @param {number} cote
 * @param {number} [niveau]
 * @param {object} [ajuste] sa place sur la rive (poserPlan, placerPort)
 */
export function dispositionPortIle(n, racine, sens, cote, niveau = 1, ajuste = {}) {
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
  return poserPlan(base, n, plan, niveau, ajuste);
}

// Les décalages essayés, du plus proche au plus loin : la pièce ([da, db] : le long de la rive, vers la terre), la
// cabane (le long de la rive, vers la terre).
const proches = (as, bs) =>
  as
    .flatMap((a) => bs.map((b) => [a, b]))
    .sort((p, q) => Math.abs(p[0]) + Math.abs(p[1]) - Math.abs(q[0]) - Math.abs(q[1]) || q[1] - p[1]);
const etendue = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const DECALAGES_PIECE = proches(etendue(-8, 3), etendue(-6, 0));
const DECALAGES_CABANE = proches(etendue(-18, 14), etendue(-8, 2));

/**
 * La place du niveau `niveau` du port posé, selon sa rive : la pièce (et ce qui est dedans) sur la terre libre, du
 * côté de la halle ou de l'autre, au plus près du pied du ponton (décalée le long de la rive ou vers la terre s'il
 * le faut) ; la cabane et son séchoir où ils tiennent, au plus près de leur place, à une case au moins de la pièce ;
 * l'entrée (panneau, mât, lanternes) là où c'est libre ; la digue et le phare du côté où la mer est la plus large.
 * La terre libre : sur l'île, ni mer ni lac, ni bloc, ni sol, ni parcelle (les arbres, les rochers, les plantes ne
 * gênent pas : le port les dégage en grandissant, portIle). → { d } (sa disposition) ou { raison }.
 * @param {object} state
 * @param {object} ile
 * @param {object} p state.portIle
 * @param {number} niveau
 */
export function placerPort(state, ile, p, niveau) {
  const n = ile.n;
  const d0 = dispositionPortIle(n, p.case, p.sens, p.cote, niveau);
  if (!d0 || niveau <= 1) return { d: d0 };
  const T = terreDuPort(state, ile, p, d0),
    plan = (p.sens === 'E' || p.sens === 'O' ? PLANS_PORT_COTE : PLANS_PORT)[niveau];
  for (const [pa, pb] of DECALAGES_PIECE)
    for (const cote of [p.cote, -p.cote]) {
      const base = dispositionPortIle(n, p.case, p.sens, cote, 1),
        R = base && repere(base, n),
        passage = R && passageLibre(plan, R, [pa, pb], T.libre);
      if (!passage) continue;
      const ajuste = ajusteDuPort(plan, R, [pa, pb], passage, T.libre);
      if (!ajuste) return { raison: "La cabane du pêcheur n'a pas sa place près du port : dégage la terre autour." };
      const d = dispositionPortIle(n, p.case, p.sens, cote, niveau, ajuste);
      if (!d) continue;
      // la digue du côté où plus de ses rochers sont sur la mer (le phare d'abord)
      const autre = d.digue && dispositionPortIle(n, p.case, p.sens, cote, niveau, { ...ajuste, miroir: true });
      return { d: autre && surMer(ile, autre) > surMer(ile, d) ? autre : d };
    }
  if (T.etat.eau && !T.etat.pris)
    return { raison: "Le port grandit sur la terre : sa pièce et ses abords ne tiennent pas ici, au bord de l'eau." };
  return { raison: 'Le port grandit : dégage la place autour de sa pièce (ce qui y est posé, construit, cultivé).' };
}

// La place de tout le port, sa pièce décalée de [pa, pb] (poserPlan `ajuste`) : son entrée, son mât, sa cabane et
// son séchoir ; ou null quand la cabane n'a pas de place.
function ajusteDuPort(plan, R, [pa, pb], passage, libre) {
  const { occupe, sans, mat, entree } = entreeDuPort(plan, R, [pa, pb], passage, libre);
  const cab = plan.cabane ? placeCabane(plan, R, [pa, pb], occupe, entree, libre) : null;
  if (plan.cabane && !cab) return null;
  return { piece: [pa, pb], cabane: cab && cab.decale, sechoirMiroir: !!(cab && cab.miroir), sans, mat, passage };
}

// La pièce décalée de [pa, pb] tient-elle sur la terre libre, avec un passage libre de sa porte au pied du ponton ?
// → ce passage (passageDuPort), ou null.
function passageLibre(plan, R, [pa, pb], libre) {
  const piece = R.rect(decale(plan.piece, pa, pb)).cases;
  if (!piece.every(libre)) return null;
  const dans = new Set(piece),
    passage = passageDuPort(plan, [pa, pb]);
  return passage.every(([a, b]) => libre(R.ici(a, b)) && !dans.has(R.ici(a, b))) ? passage : null;
}

// La terre libre autour du port de `d0` : libre(t), et ce qui a gêné (etat.eau : la mer ou un lac ; etat.pris : un
// bloc, un sol, une parcelle). Le port ne prend que sa culée dans les blocs : le reste de ses cases, posé sur rien,
// reste libre (blocs.js).
function terreDuPort(state, ile, p, d0) {
  const biome = (t) => BIOMES[SOL_BIOME[ile.sol[t]]];
  const parcelles = new Set(
    [...((state.potager && state.potager.parcelles) || []), ...((state.serre && state.serre.parcelles) || [])].map(
      (q) => q.case,
    ),
  );
  const B = state.blocs || {},
    S = state.sols || {},
    ponton = new Set(d0.ponton.flatMap(([, a, b]) => [a, b])),
    etat = { eau: false, pris: false };
  const libre = (t) => {
    if (t < 0 || (ponton.has(t) && t !== p.case)) return false;
    if (biome(t) === 'mer' || biome(t) === 'lac') return !(etat.eau = true);
    if (t !== p.case && (B[t] || S[t] || parcelles.has(t))) return !(etat.pris = true);
    return true;
  };
  return { libre, etat };
}

// Le passage de la porte de la pièce (décalée de [pa, pb]) au pied du ponton : la case devant la porte, puis le long
// de la rive jusqu'à la colonne du ponton (0 ou 1), puis vers le large jusqu'à la culée (non comprise) ; en cases
// du plan [a, b].
function passageDuPort(plan, [pa, pb]) {
  const [a0, b0, a1, b1] = decale(plan.piece, pa, pb),
    [pa0, pb0] = [plan.porte[0] + pa, plan.porte[1] + pb];
  let [oa, ob] = [pa0, pb0 + 1];
  if (pb0 === b0) ob = pb0 - 1;
  else if (pa0 === a1) [oa, ob] = [pa0 + 1, pb0];
  else if (pa0 === a0) [oa, ob] = [pa0 - 1, pb0];
  else if (pb0 !== b1) return [];
  const ca = Math.max(0, Math.min(1, oa)),
    out = [];
  for (let a = Math.min(oa, ca); a <= Math.max(oa, ca); a++) out.push([a, ob]);
  for (let b = ob + 1; b <= -1; b++) out.push([ca, b]);
  return out.filter(([a, b]) => b <= -1 || a < 0 || a > 1);
}

// L'entrée du port (le panneau, les lanternes) : ce qui est libre est pris (occupe, avec la pièce et le passage), le
// reste laissé de côté (sans) ; le mât (mat : sa case, ou null), à l'écart de la pièce, devant elle (le toit qui
// déborde le cacherait à côté d'un mur) : à deux cases d'un coin de devant. `entree` : les cases du panneau, des
// lanternes et du mât (le séchoir s'en tient écarté).
function entreeDuPort(plan, R, [pa, pb], passage, libre) {
  const piece = R.rect(decale(plan.piece, pa, pb)).cases,
    occupe = new Set([...piece, ...passage.map(([a, b]) => R.ici(a, b))]),
    sans = new Set(),
    entree = [];
  for (const t of [R.ici(...plan.panneau), ...plan.lanternes.map((l) => R.ici(...l))])
    if (!libre(t) || occupe.has(t)) sans.add(t);
    else (occupe.add(t), entree.push(t));
  const n = R.n,
    xs = piece.map((t) => t % n),
    ys = piece.map((t) => Math.floor(t / n));
  const [x0, x1, y1] = [Math.min(...xs), Math.max(...xs), Math.max(...ys)];
  const coins = [
    [x0 - 2, y1 + 1],
    [x1 + 2, y1 + 1],
    [x0 - 2, y1 + 2],
    [x1 + 2, y1 + 2],
    [x0 - 1, y1 + 2],
    [x1 + 1, y1 + 2],
  ];
  const ok = ([x, y]) => x >= 0 && y >= 0 && x < n && y < n && libre(y * n + x) && !occupe.has(y * n + x);
  const c = coins.find(ok),
    mat = c ? c[1] * n + c[0] : null;
  if (mat !== null) (occupe.add(mat), entree.push(mat));
  return { occupe, sans, mat, entree };
}

// La place de la cabane et de son séchoir : le décalage le plus proche de leur place du plan où ils tiennent sur la
// terre libre, à deux cases au moins de la pièce (son toit dépasse), hors du passage ; le séchoir d'un côté ou de
// l'autre de la cabane, le plus loin de l'entrée (le panneau, les lanternes, le mât : jamais collé à eux).
// → { decale: [ca, cb], miroir } ou undefined.
function placeCabane(plan, R, [pa, pb], occupe, entree, libre) {
  const [a0, b0, a1, b1] = decale(plan.piece, pa, pb),
    autour = new Set(R.rect([a0 - 2, b0 - 2, a1 + 2, b1 + 2]).cases),
    n = R.n;
  const loin = (t) =>
    Math.min(
      99,
      ...entree.map((e) => Math.max(Math.abs((e % n) - (t % n)), Math.abs(Math.floor(e / n) - Math.floor(t / n)))),
    );
  const tient = (c) => c.every((t) => libre(t) && !occupe.has(t) && !autour.has(t));
  for (const [ca, cb] of DECALAGES_CABANE) {
    if (!tient(R.rect(decale(plan.cabane, ca, cb)).cases)) continue;
    const options = [false, true]
      .map((miroir) => ({ miroir, cases: sechoirDuPlan(plan, ca, cb, miroir).map(([a, b]) => R.ici(a, b)) }))
      .filter((o) => tient(o.cases) && Math.min(...o.cases.map(loin)) >= 2)
      .sort((p, q) => Math.min(...q.cases.map(loin)) - Math.min(...p.cases.map(loin)));
    if (options.length) return { decale: [ca, cb], miroir: options[0].miroir };
  }
  return undefined;
}

// Combien la digue de `d` a de rochers sur la mer (le phare compte pour dix).
function surMer(ile, d) {
  const n = ile.n,
    mer = ([x, y]) =>
      x >= 0 && y >= 0 && x < n && y < n && BIOMES[SOL_BIOME[ile.sol[Math.floor(y) * n + Math.floor(x)]]] === 'mer';
  return d.digue.filter(mer).length + (mer([d.phare.pied[0], d.phare.pied[1] - 0.2]) ? 10 : 0);
}

/**
 * Le niveau `niveau` du port posé a-t-il sa place (placerPort) ? → null, ou la raison.
 * @param {object} state
 * @param {object} ile
 * @param {object} p state.portIle
 * @param {number} niveau
 */
export function placeDuNiveau(state, ile, p, niveau) {
  return placerPort(state, ile, p, niveau).raison || null;
}

/**
 * Comment le port se dessine : { niveau, cote, d }. Le niveau du port, ou le plus haut d'en dessous qui a sa place
 * (placerPort) ; `d` sa disposition.
 * @param {object} state
 * @param {object} ile
 * @param {object} p state.portIle
 */
export function planDessine(state, ile, p) {
  const N = DATA.PORT.NIVEAUX.length,
    voulu = state.port && Number.isInteger(state.port.niveau) ? state.port.niveau : DATA.PORT.NIVEAU_DEPART;
  // (gardé tant que rien ne change autour du port : sa recherche essaie des centaines de places)
  const cle = `${p.case},${p.sens},${p.cote},${voulu},${empreinteAutour(state, ile.n, p.case)}`,
    m = memoPlan.get(state);
  if (m && m.cle === cle && m.ile === ile) return m.r;
  let r = null;
  for (let k = Math.max(1, Math.min(N, voulu)); k > 1 && !r; k--) {
    const { d } = placerPort(state, ile, p, k);
    if (d) r = { niveau: k, cote: d.cote, d };
  }
  r = r || { niveau: 1, cote: p.cote, d: dispositionPortIle(ile.n, p.case, p.sens, p.cote) };
  memoPlan.set(state, { cle, ile, r });
  return r;
}
const memoPlan = new WeakMap();
// Ce qui est posé autour de la case `c` (à PORTEE cases) : les blocs, les sols, les parcelles, en un nombre.
const PORTEE = 32;
// (perf, lot A : relevée une fois par lot, blocs.js enLot : le modèle de la carte et le pas du moteur demandent le port
// plusieurs fois, et chaque fois elle parcourait 65 × 65 cases)
function empreinteAutour(state, n, c) {
  return memoEnLot(state, `empreintePort:${n}:${c}`, () => calculerEmpreinte(state, n, c));
}
function calculerEmpreinte(state, n, c) {
  const B = state.blocs || {},
    S = state.sols || {},
    x = c % n,
    y = Math.floor(c / n);
  // (perf, niveau 1 : les cases posées du carré, en ordre croissant, au lieu de lire ses 65 × 65 cases : la même valeur.
  // Les clés entières d'un objet se lisent déjà en ordre croissant)
  const dans = (t) =>
    Number.isInteger(t) &&
    t >= 0 &&
    t < n * n &&
    Math.abs((t % n) - x) <= PORTEE &&
    Math.abs(Math.floor(t / n) - y) <= PORTEE;
  const cases = new Set();
  for (const k in B) if (B[k] && dans(Number(k))) cases.add(Number(k));
  for (const k in S) if (S[k] && dans(Number(k))) cases.add(Number(k));
  let h = 0;
  for (const t of [...cases].sort((a, b) => a - b)) h = (Math.imul(h, 31) + t * (B[t] ? 3 : 7)) | 0;
  for (const q of [
    ...((state.potager && state.potager.parcelles) || []),
    ...((state.serre && state.serre.parcelles) || []),
  ])
    h = (Math.imul(h, 31) + q.case * 11) | 0;
  return h;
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
  const { d } = planDessine(state, ile, p);
  // (sa terre dégagée : les arbres, les rochers, les plantes qui y ont poussé s'en vont, une partie d'avant comprise)
  if (d && d.niveau > 1)
    for (const t of [...d.terre, ...d.marge]) if (t !== p.case && (ile.objet[t] || ile.bloque[t])) degagerCase(ile, t);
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
 * La caisse de dépôt de la commande du voilier (js/engine/commande-voilier.js) : dès le port de niveau
 * PORT.BAC.QUOTIDIEN, sur l'avant-dernière travée du ponton, du côté opposé à la halle. → sa case, ou null.
 * @param {object} state
 * @param {object} d portIle(state)
 */
export function depotDuPort(state, d) {
  const niveau = state && state.port && Number.isInteger(state.port.niveau) ? state.port.niveau : 1;
  if (!d || niveau < (DATA.PORT.BAC.QUOTIDIEN || Infinity)) return null;
  const travee = d.ponton[d.ponton.length - 2];
  return travee ? travee[d.cote < 0 ? 2 : 1] : null;
}

/**
 * Les cases du port de l'île pour la marche : { ouvertes (le ponton sur l'eau), bloquees (les poteaux, le
 * comptoir ; aux niveaux 2 et plus : les murs de la pièce sauf sa porte, le comptoir, les caisses, les tonneaux,
 * le panneau, le mât, les lanternes, les murs de la cabane sauf sa porte, le séchoir), prises (toutes, la culée exceptée : celle du bloc) },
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
          ...[d.panneau, d.mat].filter((t) => t !== null),
          ...d.lanternes.map((l) => l.case),
          ...(d.cabane ? [...d.cabane.murs.filter((t) => t !== d.cabane.porte), ...d.sechoir] : []),
        ]
      : [...d.poteaux, ...d.comptoir];
  const depot = depotDuPort(state, d);
  if (depot !== null) bloquees.push(depot);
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
    roches: [...jusquALaPlage(d.digue, mer), ...d.digue].filter(([x, y]) => mer(x, y)),
    phare: mer(d.phare.pied[0], d.phare.pied[1] - 0.2) ? d.phare.pied : null,
  };
}

// La digue prolongée jusqu'à la plage : quand son premier rocher (son bout du côté de la terre) est sur la mer, des
// rochers de plus (un tous les 0,8 case, du plus proche de la plage au premier) vers la terre la plus proche devant
// elle (à 14 cases au plus), jusqu'à la toucher. → les rochers à mettre avant les siens.
function jusquALaPlage(digue, mer) {
  const [x0, y0] = digue[0],
    [x1, y1] = digue[1];
  if (!mer(x0, y0)) return [];
  const ux = x0 - x1,
    uy = y0 - y1;
  let but = null,
    mieux = Infinity;
  for (let dy = -14; dy <= 14; dy++)
    for (let dx = -14; dx <= 14; dx++) {
      const cx = Math.floor(x0) + dx + 0.5,
        cy = Math.floor(y0) + dy + 0.5,
        vx = cx - x0,
        vy = cy - y0,
        r = Math.hypot(vx, vy);
      if (r > 14 || mer(cx, cy) || cx < 0 || cy < 0) continue;
      // (devant elle d'abord : la terre derrière son bout compte double)
      const cout = r * (vx * ux + vy * uy >= 0 ? 1 : 2);
      if (cout < mieux) ((mieux = cout), (but = [cx, cy]));
    }
  if (!but) return [];
  const r = Math.hypot(but[0] - x0, but[1] - y0),
    out = [];
  for (let k = 1; k * 0.8 < r; k++) {
    const x = x0 + ((but[0] - x0) * k * 0.8) / r,
      y = y0 + ((but[1] - y0) * k * 0.8) / r;
    if (!mer(x, y)) break;
    out.unshift([x, y]);
  }
  return out;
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
  return placeDuNiveau(state, ile, p, n + 1);
}
