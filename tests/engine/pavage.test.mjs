/* ==========================================================================
   Tests : paver la place, les allées, faire des trottoirs (docs/jeu.md ; data/village.json PROJETS ;
   js/carte/ferme/pavage.js ; js/engine/projets-village.js).
   - les sols « pave » et « trottoir » : des sols du dehors de genre « pavage », qui ne se fabriquent pas (les
     projets les donnent) ;
   - les trois projets, l'un après l'autre (« apres ») : la place, puis les allées, puis les trottoirs ;
   - la démarcation peinte dans le sol : une case pavée au bord est à moitié pavée, à moitié ce qui la touche
     (l'herbe derrière une petite bordure, ou le trottoir) ; une allée d'une case garde ses pavés ; un coin rentrant
     suit les bandes de ses voisines (le tracé reste continu) ;
   - les couleurs : des pavés opaques, l'herbe laissée visible (transparente) loin du bord ;
   - les pavés se posent sur le chemin d'une place (il revient dans l'inventaire), pas sur le plancher d'une pièce.
   Lancer seul : node tests/run-tests.mjs pavage.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import {
  DATA,
  addItem,
  countItem,
  lancerRefus,
  poserBloc,
  poseStatus,
  projetOuvert,
  projetsVillage,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const SRC = readFileSync(new URL('../../js/carte/ferme/pavage.js', import.meta.url), 'utf8');

// La partie de la scène, sans Phaser (pas de FermeCarte.partie : seul PAVAGE est posé).
function pavage() {
  const fenetre = { FermeCarte: {} };
  new Function('window', SRC)(fenetre);
  return fenetre.FermeCarte.PAVAGE;
}

// Une carte de W cases de large d'après des lignes (« p » pavé, « t » trottoir, « m » le mur d'un bâtiment bordé
// de pavés, autre chose : l'herbe).
function carte(lignes) {
  const W = lignes[0].length;
  const G = new Map();
  lignes.forEach((l, r) =>
    [...l].forEach((ch, c) => {
      if (ch === 'p') G.set(r * W + c, 1);
      else if (ch === 't') G.set(r * W + c, 2);
      else if (ch === 'm') G.set(r * W + c, 3);
    }),
  );
  return { W, genre: (i) => G.get(i) || 0 };
}

/* ---------- les données ---------- */

test('les pavés et les trottoirs : des sols du dehors, qui viennent des projets du village', () => {
  for (const id of ['pave', 'trottoir']) {
    const b = DATA.ATELIER.BLOCS[id];
    assert(b && b.sol && b.dehors, `${id} : un sol du dehors`);
    assertEqual(b.pavage, id);
    assert(DATA.OBJETS[b.objet], `${id} : son objet`);
    assert(!Object.values(DATA.ATELIER.RECETTES).some((r) => r.sortie && r.sortie[id]), `${id} : pas de recette`);
    assert(DATA.ATELIER.CATEGORIES.batir.blocs.includes(id), `${id} : dans l'onglet Bâtir`);
  }
  const P = DATA.VOCATIONS.village.PROJETS.SORTES;
  assert(
    P.paver_place.donne.pave > 0 && P.allees.donne.pave > 0 && P.trottoirs.donne.trottoir > 0,
    'les projets les donnent',
  );
  assertEqual(P.allees.apres, 'paver_place');
  assertEqual(P.trottoirs.apres, 'allees');
});

test("les projets de pavage : l'un après l'autre", () => {
  const s = partie(3);
  assertEqual(projetOuvert(s, 'paver_place'), true, 'la place : ouvert');
  assertEqual(projetOuvert(s, 'allees'), false, 'les allées : après la place');
  assert(/Paver la place/.test(lancerRefus(s, 'allees')), lancerRefus(s, 'allees'));
  s.vocations = s.vocations || {};
  s.vocations.village = { projets: { encours: null, faits: [{ sorte: 'paver_place', jour: 1 }] } };
  assertEqual(projetOuvert(s, 'allees'), true, 'les allées : la place faite');
  assertEqual(projetOuvert(s, 'trottoirs'), false, 'les trottoirs : après les allées');
  assertEqual(projetsVillage(s).find((p) => p.sorte === 'trottoirs').apres, 'allees');
});

/* ---------- la démarcation ---------- */

test("une case pavée au bord : à moitié pavée, à moitié l'herbe", () => {
  const P = pavage();
  const { W, genre } = carte(['.....', '.ppp.', '.ppp.', '.ppp.', '.....']);
  const g = P.geometrie(genre, W);
  // la case du haut, au milieu (1, 2) : sa moitié haute est l'herbe, sa moitié basse pavée
  const x = 2 * 16 + 8;
  assertEqual(g.classe(x, 16 + 7), P.AUTRE);
  assertEqual(g.classe(x, 16 + 8), P.PAVE);
  assertEqual(g.bandes(W + 2).join(','), `${P.DEMI},0,0,0`);
  // la case du milieu : toute pavée
  for (let y = 0; y < 16; y++) assertEqual(g.classe(2 * 16 + 3, 2 * 16 + y), P.PAVE);
  // un coin : le quart du dehors est l'herbe
  assertEqual(g.classe(16 + 4, 16 + 4), P.AUTRE);
  assertEqual(g.classe(16 + 12, 16 + 12), P.PAVE);
});

test("une allée d'une case garde ses pavés entre deux bordures étroites", () => {
  const P = pavage();
  const { W, genre } = carte(['.p.', '.p.', '.p.']);
  const g = P.geometrie(genre, W);
  assertEqual(g.bandes(W + 1).join(','), `0,0,${P.ETROIT},${P.ETROIT}`);
  assertEqual(g.classe(16 + P.ETROIT - 1, 16 + 8), P.AUTRE);
  assertEqual(g.classe(16 + P.ETROIT, 16 + 8), P.PAVE);
  assertEqual(g.classe(16 + 8, 16 + 8), P.PAVE);
});

test("à côté d'un trottoir : à moitié pavée, à moitié trottoir", () => {
  const P = pavage();
  const { W, genre } = carte(['ttt', 'ppp', 'ppp']);
  const g = P.geometrie(genre, W);
  assertEqual(g.classe(16 + 8, 16 + 3), P.TROTTOIR);
  assertEqual(g.classe(16 + 8, 16 + 9), P.PAVE);
  assertEqual(g.classe(16 + 8, 3), P.TROTTOIR, 'le trottoir lui-même');
});

test("collée au mur d'un bâtiment (les trottoirs faits) : une demi-case de trottoir, pas d'herbe", () => {
  const P = pavage();
  const { W, genre } = carte(['mmm', 'ppp', 'ppp']);
  const g = P.geometrie(genre, W);
  assertEqual(g.classe(16 + 8, 16 + 3), P.TROTTOIR, 'la moitié contre le mur');
  assertEqual(g.classe(16 + 8, 16 + 9), P.PAVE);
  // même une allée d'une case : la moitié entière (pas une bordure étroite)
  const a = carte(['mmm', 'ppp', '...']);
  assertEqual(P.geometrie(a.genre, a.W).classe(16 + 8, 16 + 6), P.TROTTOIR);
  // le mur lui-même n'est pas peint
  const px = new Uint8ClampedArray(16 * 16 * 4).fill(7);
  const cl = new Uint8Array(P.FEN * P.FEN).fill(P.MUR);
  P.peindreCase(px, cl, 0, 0, { data: new Uint8ClampedArray(4 * 256 * 64), width: 256 });
  for (let k = 3; k < px.length; k += 4) assertEqual(px[k], 0, 'rien sous le mur (transparent)');
});

test('un coin rentrant suit les bandes des voisines : le tracé reste continu', () => {
  const P = pavage();
  // une allée d'une case (colonne 2) qui débouche sur une place (rangées 2 et 3)
  const { W, genre } = carte(['..p..', '..p..', 'ppppp', 'ppppp']);
  const g = P.geometrie(genre, W);
  // la case (2, 2), sous l'allée : son coin haut-gauche prend la bande étroite de l'allée en largeur, la demi-case de
  // sa voisine de gauche en hauteur
  assertEqual(g.classe(2 * 16 + P.ETROIT - 1, 2 * 16 + 7), P.AUTRE);
  assertEqual(g.classe(2 * 16 + P.ETROIT, 2 * 16 + 7), P.PAVE);
  assertEqual(g.classe(2 * 16 + 1, 2 * 16 + 8), P.PAVE);
  // le long de la limite, de part et d'autre de la frontière des cases : la même ligne
  assertEqual(g.classe(2 * 16 - 1, 2 * 16 + 7), P.AUTRE, "la voisine de gauche : l'herbe en haut");
  assertEqual(g.classe(2 * 16 - 1, 2 * 16 + 8), P.PAVE, 'et pavée dessous');
});

/* ---------- les couleurs ---------- */

test("les pixels : les pavés opaques, l'herbe transparente loin du bord", () => {
  const P = pavage();
  const { W, genre } = carte(['.....', '.ppp.', '.ppp.', '.ppp.', '.....']);
  const g = P.geometrie(genre, W);
  const A = { width: 256, data: new Uint8ClampedArray(256 * 52 * 4).fill(200) };
  const cl = new Uint8Array(P.FEN * P.FEN);
  const px = new Uint8ClampedArray(16 * 16 * 4);
  const peindre = (c, r) => {
    for (let y = 0; y < P.FEN; y++)
      for (let x = 0; x < P.FEN; x++) cl[y * P.FEN + x] = g.classe(c * 16 + x - P.MARGE, r * 16 + y - P.MARGE);
    P.peindreCase(px, cl, c * 16, r * 16, A);
  };
  peindre(2, 2);
  for (let k = 3; k < px.length; k += 4) assertEqual(px[k], 255, 'la case du milieu : toute opaque');
  peindre(2, 1);
  assertEqual(px[(2 * 16 + 8) * 4 + 3], 0, "la case du bord : l'herbe, en haut, laissée visible");
  assertEqual(px[(14 * 16 + 8) * 4 + 3], 255, 'les pavés, en bas');
});

test('les pavés remplacent le chemin (il revient), le chemin les pavés ; pas le plancher', () => {
  const s = partie();
  addItem(s, 'chemin', 2);
  addItem(s, 'pave', 2);
  const t = s.monde.ici + 5;
  assert(poserBloc(s, 'chemin', t).ok, 'le chemin se pose');
  const avant = countItem(s, 'chemin');
  const r = poserBloc(s, 'pave', t);
  assert(r.ok, `les pavés se posent sur le chemin : ${r.raison || ''}`);
  assertEqual(s.sols[t], 'pave');
  assertEqual(countItem(s, 'chemin'), avant + 1, "le chemin revient dans l'inventaire");
  assert(poseStatus(s, 'chemin', t).ok, 'et le chemin sur les pavés');
  assert(!poseStatus(s, 'pave', t).ok, 'pas des pavés sur des pavés');
  s.sols[t + 1] = 'plancher';
  assert(!poseStatus(s, 'pave', t + 1).ok, "pas sur le plancher d'une pièce");
});
