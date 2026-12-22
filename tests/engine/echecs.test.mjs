/* ==========================================================================
   Tests : les règles des échecs et l'adversaire (js/engine/echecs.js ; docs/jeu.md « les jeux du salon »).
   - le nombre de positions à quelques coups (perft), sur des positions de référence connues pour leurs pièges
     (roques, prises en passant, promotions, clouages) ;
   - le roque (permis, refusé en échec ou à travers une case attaquée), la prise en passant, la promotion ;
   - la fin de partie : le mat, le pat, les cinquante coups, la triple répétition, le manque de matériel ;
   - l'adversaire voit un mat en un coup et ne laisse pas sa dame en prise ;
   - la notation des coups.
   Lancer seul : node tests/run-tests.mjs echecs.
   ========================================================================== */

import {
  coupsLegaux,
  depuisFen,
  finDePartie,
  jouer,
  meilleurCoup,
  notation,
  positionDepart,
} from '../../js/engine/echecs.js';
import { assert, assertEqual, test } from './aide.mjs';

const perft = (p, d) => (d === 0 ? 1 : coupsLegaux(p).reduce((s, m) => s + perft(jouer(p, m), d - 1), 0));
const cas = (nom) => (8 - Number(nom[1])) * 8 + 'abcdefgh'.indexOf(nom[0]);
const coup = (p, de, a) => coupsLegaux(p).find((m) => m.de === cas(de) && m.a === cas(a));
const suite = (p, ...coups) => coups.reduce((q, [de, a]) => jouer(q, coup(q, de, a)), p);

test('échecs : le perft de la position de départ et de positions piégeuses', () => {
  assertEqual(
    [1, 2, 3].map((d) => perft(positionDepart(), d)),
    [20, 400, 8902],
    'départ',
  );
  const kiwi = depuisFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
  assertEqual(
    [1, 2].map((d) => perft(kiwi, d)),
    [48, 2039],
    'kiwipete',
  );
  const p3 = depuisFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1');
  assertEqual(
    [1, 2, 3].map((d) => perft(p3, d)),
    [14, 191, 2812],
    'position 3 (prises en passant, clouages)',
  );
  const p4 = depuisFen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1');
  assertEqual(
    [1, 2].map((d) => perft(p4, d)),
    [6, 264],
    'position 4 (promotions, roques)',
  );
});

test('échecs : le roque, la prise en passant, la promotion', () => {
  const p = depuisFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const roques = coupsLegaux(p).filter((m) => m.roque);
  assertEqual(roques.length, 2, 'les deux roques des blancs');
  const q = jouer(
    p,
    roques.find((m) => m.roque === 'k'),
  );
  assertEqual([q.b[cas('g1')], q.b[cas('f1')], q.r], ['K', 'T', 'kq'], 'le petit roque : le roi en g1, la tour en f1');
  // en échec : pas de roque ; une case de passage attaquée : pas ce roque-là
  assert(!coupsLegaux(depuisFen('4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1')).some((m) => m.roque), 'pas de roque en échec');
  const travers = coupsLegaux(depuisFen('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1')).filter((m) => m.roque);
  assertEqual(
    travers.map((m) => m.roque),
    ['q'],
    'f1 attaquée : seulement le grand roque',
  );
  // la prise en passant
  let e = suite(positionDepart(), ['e2', 'e4'], ['a7', 'a6'], ['e4', 'e5'], ['d7', 'd5']);
  const ep = coup(e, 'e5', 'd6');
  assert(ep && ep.ep, 'e5xd6 en passant');
  e = jouer(e, ep);
  assertEqual(e.b[cas('d5')], '', 'le pion pris en passant disparaît');
  // la promotion (quatre choix)
  const pr = depuisFen('4k3/1P6/8/8/8/8/8/4K3 w - - 0 1');
  const promos = coupsLegaux(pr).filter((m) => m.de === cas('b7'));
  assertEqual(promos.map((m) => m.promo).sort(), ['C', 'D', 'F', 'T'], 'dame, tour, fou ou cavalier');
  assertEqual(
    jouer(
      pr,
      promos.find((m) => m.promo === 'C'),
    ).b[cas('b8')],
    'C',
    'le pion devient cavalier',
  );
});

test('échecs : le mat, le pat et les nulles', () => {
  const berger = suite(
    positionDepart(),
    ['e2', 'e4'],
    ['e7', 'e5'],
    ['d1', 'h5'],
    ['b8', 'c6'],
    ['f1', 'c4'],
    ['g8', 'f6'],
    ['h5', 'f7'],
  );
  assertEqual(finDePartie(berger), { fin: 'mat', gagnant: 'b' }, 'le mat du berger');
  assertEqual(finDePartie(depuisFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')), { fin: 'pat' }, 'le pat');
  assertEqual(finDePartie(depuisFen('7k/8/6K1/8/8/8/8/R7 b - - 100 80')), { fin: 'cinquante' }, 'cinquante coups');
  assertEqual(
    finDePartie(depuisFen('7k/8/6K1/8/8/8/8/5N2 b - - 0 1')),
    { fin: 'materiel' },
    'roi et cavalier contre roi',
  );
  let r = positionDepart();
  for (let k = 0; k < 2; k++) r = suite(r, ['g1', 'f3'], ['g8', 'f6'], ['f3', 'g1'], ['f6', 'g8']);
  assertEqual(finDePartie(r), { fin: 'repetition' }, 'la même position trois fois');
});

test('échecs : l’adversaire mate en un et protège sa dame', () => {
  const p = depuisFen('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1');
  const m = meilleurCoup(p, { profondeur: 1 }, () => 0.5);
  assertEqual(notation(p, m), 'Td8#', 'le mat du couloir');
  // la dame noire attaquée par un pion : elle s'en va (profondeur 2)
  const q = depuisFen('rnb1kbnr/pppp1ppp/8/4p3/3q4/2P5/PP1PPPPP/RNBQKBNR b KQkq - 0 3');
  const r = meilleurCoup(q, { profondeur: 2 }, () => 0.5);
  assertEqual(r.de, cas('d4'), 'la dame quitte la case attaquée');
});

test('échecs : la notation', () => {
  const p = positionDepart();
  assertEqual(notation(p, coup(p, 'g1', 'f3')), 'Cf3');
  assertEqual(notation(p, coup(p, 'e2', 'e4')), 'e4');
  const r = depuisFen('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');
  assertEqual(
    notation(
      r,
      coupsLegaux(r).find((m) => m.roque === 'q'),
    ),
    'O-O-O',
  );
});
