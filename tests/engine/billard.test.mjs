/* ==========================================================================
   Tests : le billard, la physique et les règles du 8 (js/engine/billard.js ; docs/jeu.md « les jeux du salon »).
   - la pyramide : seize billes sans se chevaucher, la noire au milieu, une pleine et une rayée aux coins du fond ;
   - la physique : une bille frappée droit vers une poche y tombe, la blanche aussi (la faute), tout s'arrête ;
   - les règles : les groupes donnés par la première bille empochée, les fautes (la blanche en main à l'adversaire),
     la noire (gagnée en fin de groupe, perdue trop tôt, remise sur son point à la casse) ;
   - l'adversaire : un villageois de 4 étoiles bat un villageois d'une étoile.
   Lancer seul : node tests/run-tests.mjs billard.
   ========================================================================== */

import {
  R,
  TAPIS,
  coupAdversaire,
  groupeDe,
  jouerCoup,
  nouvellePartie,
  pyramide,
  regles,
  simuler,
} from '../../js/engine/billard.js';
import { assert, assertEqual, test } from './aide.mjs';

const graine = (s0) => {
  let s = s0;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};
// Une table : la blanche et quelques billes posées (les autres empochées).
const table = (poses) => {
  const boules = Array.from({ length: 16 }, (_, n) => ({ n, x: 0, y: 0, dans: true }));
  for (const [n, x, y] of poses) Object.assign(boules[n], { x, y, dans: false });
  return boules;
};
const partie = (boules, plus = {}) => ({
  boules,
  tour: 'a',
  groupes: null,
  enMain: null,
  casse: false,
  fin: null,
  dernier: null,
  ...plus,
});

test('billard : la pyramide', () => {
  const b = pyramide(graine(3));
  assertEqual(
    b.map((o) => o.n),
    [...Array(16).keys()],
    'les seize billes',
  );
  for (const p of b)
    for (const q of b)
      if (p !== q) assert(Math.hypot(p.x - q.x, p.y - q.y) >= 2 * R, `${p.n} et ${q.n} se chevauchent`);
  const fond = b.filter((o) => o.n && Math.abs(o.y - Math.min(...b.map((x) => x.y))) < 0.1).sort((p, q) => p.x - q.x);
  assertEqual(fond.length, 5, 'cinq billes au fond');
  assert(groupeDe(fond[0].n) !== groupeDe(fond[4].n), 'une pleine et une rayée aux coins');
  const rangee3 = b
    .filter((o) => o.n && Math.abs(o.y - b[1].y + 2 * Math.sqrt(3) * R + 0.08) < 0.2)
    .sort((p, q) => p.x - q.x);
  assertEqual(rangee3[1].n, 8, 'la noire au milieu de la troisième rangée');
});

test('billard : la physique', () => {
  // la 3 en (20, 20), la blanche dans l'axe du coin haut gauche : la 3 tombe
  const b = table([
    [0, 60, 60],
    [3, 20, 20],
  ]);
  const r = simuler(b, { angle: Math.atan2(-40, -40), force: 0.5 });
  assertEqual(r.premier, 3, 'la blanche touche la 3');
  assertEqual(r.empochees, [3], 'la 3 tombe dans le coin');
  assert(!r.blanche, 'la blanche reste');
  assert(r.images.length > 10 && r.images.length < 14 * 60, 'les images de l’animation');
  const fin = r.boules.find((o) => o.n === 0);
  assert(fin.x >= R && fin.x <= TAPIS.L - R && fin.y >= R && fin.y <= TAPIS.H - R, 'la blanche s’arrête sur le tapis');
  // la blanche seule, droit dans la poche du milieu
  const s = simuler(table([[0, 40, 100]]), { angle: Math.PI, force: 0.4 });
  assert(s.blanche && s.premier === null, 'la blanche dans la poche, sans rien toucher');
  // une bande : la blanche revient
  const c = simuler(table([[0, 68, 60]]), { angle: -Math.PI / 2, force: 0.3 });
  assert(c.boules[0].y > 3.5 && !c.blanche, 'elle rebondit sur la bande du haut');
});

test('billard : les groupes et les fautes', () => {
  const b = table([
    [0, 60, 120],
    [2, 30, 40],
    [11, 90, 40],
  ]);
  const p1 = regles(partie(b), { boules: b, premier: 2, empochees: [2], bandeApres: false });
  assertEqual(p1.groupes, { a: 'pleines', b: 'rayees' }, 'la 2 empochée : les pleines');
  assertEqual(p1.tour, 'a', 'il rejoue');
  const p2 = regles(partie(b, { groupes: { a: 'pleines', b: 'rayees' } }), {
    boules: b,
    premier: 11,
    empochees: [],
    bandeApres: true,
  });
  assertEqual(
    [p2.tour, p2.enMain, !!p2.dernier.faute],
    ['b', 'partout', true],
    'la 11 touchée d’abord : faute, la blanche en main',
  );
  const p3 = regles(partie(b), { boules: b, premier: 2, empochees: [], bandeApres: false, blanche: true });
  assertEqual([p3.tour, p3.enMain, p3.boules[0].dans], ['b', 'partout', true], 'la blanche tombée');
  const p4 = regles(partie(b), { boules: b, premier: 2, empochees: [], bandeApres: true });
  assertEqual([p4.tour, p4.enMain, p4.dernier.faute], ['b', null, null], 'rien empoché : la main passe');
  const p5 = regles(partie(b), { boules: b, premier: null, empochees: [], bandeApres: false });
  assertEqual(p5.dernier.faute, 'rien', 'aucune bille touchée');
});

test('billard : la noire', () => {
  const fini = table([
    [0, 60, 120],
    [8, 30, 40],
    [11, 90, 40],
  ]);
  const g = { groupes: { a: 'pleines', b: 'rayees' } };
  const ok = regles(partie(fini, g), { boules: fini, premier: 8, empochees: [8], bandeApres: true });
  assertEqual(ok.fin, { gagnant: 'a', comment: 'la noire empochée' }, 'ses pleines finies, la noire gagne');
  const tot = table([
    [0, 60, 120],
    [3, 20, 150],
    [8, 30, 40],
  ]);
  const ko = regles(partie(tot, g), { boules: tot, premier: 8, empochees: [8], bandeApres: true });
  assertEqual(ko.fin.gagnant, 'b', 'la noire trop tôt : perdu');
  const faute = regles(partie(fini, g), { boules: fini, premier: 8, empochees: [8], bandeApres: true, blanche: true });
  assertEqual(faute.fin.gagnant, 'b', 'la noire et la blanche : perdu');
  const casse = regles(partie(tot, { casse: true }), {
    boules: tot.map((o) => (o.n === 8 ? { ...o, dans: true } : o)),
    premier: 1,
    empochees: [8],
    bandeApres: true,
  });
  assert(!casse.fin && !casse.boules[8].dans, 'la noire à la casse : remise sur son point');
});

test('billard : le coup joué et la blanche en main', () => {
  const p = nouvellePartie(graine(5));
  assert(
    !jouerCoup(p, { angle: -Math.PI / 2, force: 1, blanche: { x: 68, y: 100 } }).ok,
    'à la casse, la blanche sous la ligne',
  );
  const r = jouerCoup(p, { angle: -Math.PI / 2, force: 1, blanche: { x: 66, y: 170 } });
  assert(r.ok && !r.partie.casse, 'la casse');
  assertEqual(r.partie.groupes, null, 'la table reste ouverte après la casse');
});

test('billard : un villageois de 4 étoiles bat un villageois d’une étoile', () => {
  const rng = graine(11);
  const fort = { visee: 0.006, force: 0.04, essais: 10 },
    faible = { visee: 0.05, force: 0.15, essais: 1 };
  let gagnees = 0;
  for (let k = 0; k < 6; k++) {
    let p = nouvellePartie(rng);
    for (let n = 0; n < 250 && !p.fin; n++) {
      const r = jouerCoup(p, coupAdversaire(p, p.tour, p.tour === 'a' ? fort : faible, rng), { images: false });
      assert(r.ok, r.message);
      p = r.partie;
    }
    assert(p.fin, 'la partie finit');
    if (p.fin.gagnant === 'a') gagnees++;
  }
  assert(gagnees >= 5, `le fort gagne ${gagnees} parties sur 6`);
});
