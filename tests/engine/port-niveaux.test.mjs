/* ==========================================================================
   Tests du moteur : le port de l'île qui grandit (js/engine/ile/port-ile.js ; docs/jeu.md § 9.4). Au niveau 1, la
   halle ; au 2, une pièce close en rondins, le comptoir dedans ; au 3, une pièce plus grande et un ponton de pierre ;
   au 4, la cabane du pêcheur ; au 5, la digue et le phare. Chaque niveau prend sa place sur la terre libre ; sans
   elle, le port reste dessiné au niveau d'en dessous et « Développer le port » dit quoi dégager.
   Lancer seul : node --test tests/engine/port-niveaux.test.mjs (ou node tests/run-tests.mjs port-niveaux).
   ========================================================================== */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addItem, createNewGame, DATA, finishSetup, poserBloc, reprendreBloc } from '../../js/engine/index.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { catalogue } from '../../js/engine/ile/catalogue.js';
import { BIOMES, SOL_BIOME } from '../../js/engine/ile/reglages.js';
import {
  casesPortIle,
  dispositionPortIle,
  merDuPort,
  niveauDessine,
  placeDuNiveau,
  planDessine,
  portIle,
  refusPlacePort,
} from '../../js/engine/ile/port-ile.js';

const N = 100,
  RACINE = 50 * N + 50;

// Le biome d'une case de l'île.
const biomeDe = (ile, k) => BIOMES[SOL_BIOME[ile.sol[k]]];

// Les cases voisines (4 directions) d'une case, sur une grille de côté N.
const voisines = (t) => [t - N, t + N, t % N ? t - 1 : -1, t % N < N - 1 ? t + 1 : -1].filter((k) => k >= 0);

test('niveaux 2 à 5, dans les quatre sens et des deux côtés : une pièce close, le comptoir dedans, rien ne se chevauche', () => {
  for (const sens of ['S', 'N', 'E', 'O'])
    for (const cote of [-1, 1])
      for (let niveau = 2; niveau <= 5; niveau++) {
        const d = dispositionPortIle(N, RACINE, sens, cote, niveau),
          quoi = `${sens} ${cote} niveau ${niveau}`;
        assert.ok(d, quoi);
        assert.equal(d.niveau, niveau);
        assert.equal(d.pontonSorte, niveau === 2 ? 'bois' : 'pierre', `${quoi} : le ponton`);
        const murs = new Set(d.piece.murs),
          dedans = new Set(d.piece.dedans);
        assert.ok(murs.has(d.piece.porte), `${quoi} : la porte dans un mur`);
        // le comptoir : trois cases d'une même rangée, dans la pièce ; le joueur devant lui, dedans aussi
        const rangs = new Set(d.comptoir.map((t) => Math.floor(t / N)));
        assert.equal(rangs.size, 1, `${quoi} : le comptoir sur une rangée`);
        for (const t of [...d.comptoir, d.devant, d.caisses]) assert.ok(dedans.has(t), `${quoi} : ${t} dans la pièce`);
        // la porte s'ouvre près de la culée : de la case devant le comptoir, on rejoint le ponton par elle
        const bloquees = new Set(dispositionBloquees(d));
        const ponton = new Set(d.ponton.flatMap(([, a, b]) => [a, b]));
        const vu = new Set([d.devant]),
          file = [d.devant];
        let atteint = false;
        while (file.length && !atteint) {
          const t = file.shift();
          for (const k of voisines(t)) {
            if (vu.has(k) || bloquees.has(k)) continue;
            if (ponton.has(k)) atteint = true;
            vu.add(k);
            if (Math.abs((k % N) - 50) < 20 && Math.abs(Math.floor(k / N) - 50) < 20) file.push(k);
          }
        }
        assert.ok(atteint, `${quoi} : de la pièce au ponton, par la porte`);
        // rien ne se pose deux fois, ni sur le ponton
        const terre = d.terre;
        assert.equal(new Set(terre).size, terre.length, `${quoi} : les cases de terre sans doublon`);
        for (const t of terre) assert.ok(!ponton.has(t) || t === d.racine, `${quoi} : ${t} pas sur le ponton`);
        // la cabane dès le niveau 4, la digue et le phare au 5
        assert.equal(!!d.cabane, niveau >= 4, `${quoi} : la cabane`);
        if (d.cabane) assert.ok(new Set(d.cabane.murs).has(d.cabane.porte), `${quoi} : la porte de la cabane`);
        assert.equal(!!d.digue, niveau === 5, `${quoi} : la digue`);
        if (d.phare) assert.ok(d.digue.length > 5, `${quoi} : les rochers de la digue`);
      }
});

// Les cases que le port ferme à la marche (comme casesPortIle) : les murs sauf la porte, ce qui est posé dedans et
// devant, la cabane.
function dispositionBloquees(d) {
  return [
    ...d.piece.murs.filter((t) => t !== d.piece.porte),
    ...d.comptoir,
    d.caisses,
    ...(d.tonneaux !== null ? [d.tonneaux] : []),
    d.panneau,
    d.mat,
    ...d.lanternes.map((l) => l.case),
    ...(d.cabane ? [...d.cabane.murs.filter((t) => t !== d.cabane.porte), ...d.sechoir] : []),
  ];
}

test('le niveau 1 : la halle, comme avant', () => {
  const d = dispositionPortIle(N, RACINE, 'S', -1, 1);
  assert.equal(d.niveau, 1);
  assert.equal(d.halleCases.length, 9);
  assert.equal(d.poteaux.length, 4);
  assert.deepEqual(d, dispositionPortIle(N, RACINE, 'S', -1));
});

test('la place du niveau : sur la terre libre ; sans elle, le port reste au niveau d’en dessous et le projet dit quoi dégager', () => {
  const s = createNewGame(1, { nom: 'Essai' });
  finishSetup(s);
  const ile = ileDeLaPartie(s),
    n = ile.n,
    PORT = DATA.ILE.VILLAGE.PORT;
  // un port posé sur une rive où le niveau 5 tient (les arbres, les rochers, les plantes ne gênent pas : il les dégage)
  let posee = null;
  const ici = s.monde.ici;
  const loin = (i) => Math.abs((i % n) - (ici % n)) + Math.abs(Math.floor(i / n) - Math.floor(ici / n));
  const rives = [];
  for (let i = n * 20; i < n * n - n * 20; i++) if (loin(i) < 120) rives.push(i);
  rives.sort((a, b) => loin(a) - loin(b));
  for (const i of rives) {
    addItem(s, PORT, 1);
    if (!poserBloc(s, PORT, i).ok) continue;
    const d = dispositionPortIle(n, i, s.portIle.sens, s.portIle.cote, 5);
    if (!d) {
      reprendreBloc(s, i);
      continue;
    }
    s.port = { ...(s.port || {}), niveau: 5 };
    if (!placeDuNiveau(s, ile, s.portIle, 5) && planDessine(s, ile, s.portIle).cote === s.portIle.cote) {
      posee = i;
      break;
    }
    s.port.niveau = 1;
    reprendreBloc(s, i);
  }
  assert.ok(posee !== null, 'un port qui a la place de grandir');
  assert.equal(niveauDessine(s, ile, s.portIle), 5);
  const d = portIle(s);
  assert.equal(d.niveau, 5);
  assert.equal(refusPlacePort(s), null, 'au dernier niveau, rien à dégager');
  const mer = merDuPort(s, d);
  assert.ok(mer.roches.length > 0, 'la digue a des rochers sur la mer');
  // la digue touche la plage : son premier rocher, à moins d'une case et demie de la terre
  const [rx, ry] = mer.roches[0],
    terreProche = [];
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      const k = (Math.floor(ry) + dy) * n + Math.floor(rx) + dx;
      if (biomeDe(ile, k) !== 'mer' && Math.hypot(dx, dy) <= 1.5) terreProche.push(k);
    }
  assert.ok(terreProche.length > 0, 'la digue va jusqu’à la plage');
  // le mât à l'écart de la pièce (une case au moins entre eux) ; le séchoir pas collé à l'entrée
  const dist = (a, b) => Math.max(Math.abs((a % n) - (b % n)), Math.abs(Math.floor(a / n) - Math.floor(b / n)));
  if (d.mat !== null) assert.ok(Math.min(...d.piece.cases.map((t) => dist(t, d.mat))) >= 2, 'le mât loin des murs');
  const entree = [d.panneau, d.mat, ...d.lanternes.map((l) => l.case)].filter((t) => t !== null);
  for (const t of d.sechoir) assert.ok(Math.min(...entree.map((e) => dist(t, e))) >= 2, 'le séchoir loin de l’entrée');
  // on entre dans la cabane : sa porte et son dedans restent ouverts à la marche
  // ses cases sont prises : les murs et le comptoir ferment la marche, la porte non
  const C = casesPortIle(s);
  assert.ok(C.bloquees.includes(d.comptoir[1]));
  assert.ok(!C.bloquees.includes(d.piece.porte));
  for (const t of [d.cabane.porte, ...d.cabane.dedans]) assert.ok(!C.bloquees.includes(t), 'la cabane se visite');
  // ses arbres, ses rochers, ses plantes : dégagés (une partie d'avant, où le port avait grandi sans eux)
  assert.ok(d.terre.every((t) => t === d.racine || (!ile.objet[t] && !ile.bloque[t])), 'sa terre dégagée');
  const arbre = catalogue().fiches.findIndex((f) => f.bloque && f.empreinte.length === 1) + 1;
  const t = d.cabane.dedans[0];
  ile.objet[t] = arbre;
  ile.bloque[t] = 1;
  assert.equal(portIle(s).niveau, 5, 'un arbre sur sa place ne le fait pas redescendre');
  assert.equal(ile.objet[t], 0, "l'arbre est ôté");
  // un bloc posé sur la place de la cabane : elle va ailleurs, le port reste au niveau 5, le bloc hors du port
  s.blocs[t] = 'mur_pierre';
  assert.equal(portIle(s).niveau, 5, 'la cabane se pose ailleurs');
  assert.ok(!portIle(s).cases.includes(t), 'le bloc hors du port');
  // des blocs sur la pièce : elle se décale le long de la rive, ou vers la terre
  const piece = [...d.piece.cases];
  for (const k of piece) if (k !== d.racine) s.blocs[k] = 'mur_pierre';
  const d2 = portIle(s);
  assert.equal(d2.niveau, 5, 'la pièce trouve une autre place');
  assert.ok(!d2.cases.some((k) => s.blocs[k] && k !== d2.racine), 'rien du port sur les blocs');
  // des blocs partout autour : le projet dit quoi dégager
  const x = d.racine % n,
    y = Math.floor(d.racine / n),
    poses = [];
  for (let dy = -30; dy <= 30; dy++)
    for (let dx = -30; dx <= 30; dx++) {
      const k = (y + dy) * n + x + dx;
      if (k !== d.racine && !s.blocs[k]) poses.push(k);
    }
  for (const k of poses) s.blocs[k] = 'mur_pierre';
  s.port.niveau = 4;
  assert.match(refusPlacePort(s) || '', /dégage la place|dégage la terre/);
  for (const k of [...poses, ...piece, t]) if (k !== d.racine) delete s.blocs[k];
  assert.equal(refusPlacePort(s), null);
});
