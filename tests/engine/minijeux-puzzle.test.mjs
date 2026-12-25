/* Le Défi puzzle (docs/jeu.md « les mini-jeux ») : le mélange, l'échange de deux pièces, une pièce à sa place qui y
   reste, seul, ensemble (un même puzzle, tous en même temps, avant la fin du temps), en course (chacun le sien : le
   premier qui finit gagne ; le temps écoulé, le plus de points). */
import { assert, assertEqual, test } from './aide.mjs';
import {
  avancerSalle,
  createInitialState,
  DATA,
  executerCommande,
  jouerSalle,
  lancerSalle,
  nouvelleSalle,
  quitterSalle,
  recordMinijeu,
  rejoindreSalle,
  vueSalle,
} from '../../js/engine/index.js';
import * as puzzle from '../../js/engine/minijeux/puzzle.js';

const MJ = DATA.MINIJEUX;
const P = MJ.PUZZLE;

// L'échange qui met la pièce de la place `i` à sa place (elle va à la place pieces[i]).
const echangeDe = (pieces, i) => ({ a: i, b: pieces[i] });
// Une place qui n'est pas à sa place.
const premiere = (pieces) => pieces.findIndex((x, i) => x !== i);

// Finit le plateau de `compte` (son rang `r`), un échange par pièce mise ; → l'heure de la fin.
function finir(salle, compte, r, t0) {
  let t = t0;
  for (;;) {
    const pl = puzzle.plateauDe(salle.partie, r);
    const i = premiere(pl.pieces);
    if (i < 0 || salle.etat !== 'en-cours') return t;
    t += 300;
    const res = jouerSalle(salle, compte, echangeDe(pl.pieces, i), t);
    assert(res.ok, res.error);
  }
}

test('puzzle : le mélange, aucune pièce à sa place ; la même graine, le même mélange ; chaque niveau', () => {
  for (const niveau of MJ.NIVEAUX) {
    for (let g = 1; g < 60; g++) {
      const p = puzzle.nouvelle(g * 7919, niveau);
      assertEqual(p.plateaux[0].pieces.length, P.COTES[niveau] ** 2);
      assertEqual([...p.plateaux[0].pieces].sort((a, b) => a - b).join(), p.plateaux[0].pieces.map((_, i) => i).join());
      assertEqual(puzzle.posees(p.plateaux[0]), 0, 'aucune pièce à sa place au départ');
      assert(p.image >= 0 && p.image < P.IMAGES.length);
    }
  }
  assertEqual(JSON.stringify(puzzle.nouvelle(42, 'normal')), JSON.stringify(puzzle.nouvelle(42, 'normal')));
  const c = puzzle.nouvelle(42, 'normal', 3, 'duel');
  assertEqual(c.plateaux.length, 3, 'en course, un puzzle par joueur');
  assert(
    c.plateaux.every((pl) => pl.pieces.join() === c.plateaux[0].pieces.join()),
    'le même mélange pour tous',
  );
  assertEqual(puzzle.nouvelle(42, 'normal', 3, 'coop').plateaux.length, 1, 'ensemble, un seul puzzle');
});

test('puzzle : échanger deux pièces ; une pièce à sa place y reste ; les points', () => {
  const p = puzzle.nouvelle(5, 'facile');
  const pl = p.plateaux[0];
  assert(!puzzle.jouer(p, { a: 0, b: 0 }, 0).ok, 'une pièce avec elle-même');
  assert(!puzzle.jouer(p, { a: 0, b: 99 }, 0).ok, 'une place qui n’existe pas');
  assert(!puzzle.jouer(p, { a: '1', b: 2 }, 0).ok, 'pas un nombre');
  const i = premiere(pl.pieces);
  const r = puzzle.jouer(p, echangeDe(pl.pieces, i), 0);
  assert(r.ok && r.paires >= 1 && r.points === r.paires * P.POINTS && !r.fini);
  const placee = pl.pieces.findIndex((x, k) => x === k);
  const autre = premiere(pl.pieces);
  const refus = puzzle.jouer(p, { a: placee, b: autre }, 0);
  assert(!refus.ok && /à sa place/.test(refus.error), 'une pièce à sa place ne bouge plus');
  assertEqual(p.coups, 1);
  // (un échange sans pièce mise : 0 point)
  const q = puzzle.nouvelle(77, 'expert');
  const pq = q.plateaux[0].pieces;
  let a = -1,
    b = -1;
  for (let x = 0; x < pq.length && a < 0; x++)
    for (let y = x + 1; y < pq.length; y++)
      if (pq[x] !== x && pq[y] !== y && pq[x] !== y && pq[y] !== x) {
        a = x;
        b = y;
        break;
      }
  const r2 = puzzle.jouer(q, { a, b }, 0);
  assert(r2.ok && r2.points === 0 && r2.paires === 0);
});

test('puzzle : seul, mené au bout ; pas de temps limite ; le record', () => {
  const r = nouvelleSalle({
    id: 's',
    jeu: 'puzzle',
    mode: 'solo',
    niveau: 'normal',
    hote: 'moi',
    nom: 'Léon',
    graine: 9,
    t: 0,
  });
  assert(r.ok);
  const s = r.salle;
  assertEqual(s.etat, 'en-cours');
  assertEqual(vueSalle(s).finA, undefined, 'seul : pas de temps limite');
  assert(!avancerSalle(s, 10 * 3600 * 1000) && s.etat === 'en-cours');
  const t = finir(s, 'moi', 0, 1000);
  assertEqual(s.etat, 'finie');
  assert(s.resultat.reussi && s.resultat.joueurs[0].issue === 'fini');
  assertEqual(s.resultat.joueurs[0].points, P.COTES.normal ** 2 * P.POINTS, 'chaque pièce vaut ses points, une fois');
  assertEqual(s.resultat.joueurs[0].paires, P.COTES.normal ** 2);
  assert(s.resultat.coups < P.COTES.normal ** 2, 'un échange met au moins une pièce');
  assertEqual(s.resultat.ms, t);
  const state = createInitialState();
  const f = executerCommande(state, {
    type: 'minijeu.fin',
    args: { jeu: 'puzzle', niveau: 'normal', mode: 'solo', resultat: s.resultat },
  });
  assert(f.ok, f.error);
  assertEqual(f.retour ? f.retour.gains[0].pieces : state.minijeux.gagne.moi, MJ.GAINS.normal.fini);
  assertEqual(recordMinijeu(state, 'moi', 'puzzle', 'normal').coups, s.resultat.coups);
  assertEqual(recordMinijeu(state, 'moi', 'memo', 'normal'), null, 'chaque jeu ses records');
});

test('puzzle : ensemble, tous en même temps sur le même puzzle ; à temps, tous gagnent ; le temps écoulé', () => {
  const ouvrir = (g) => {
    const s = nouvelleSalle({
      id: 'c' + g,
      jeu: 'puzzle',
      mode: 'coop',
      niveau: 'facile',
      hote: 'a',
      nom: 'A',
      graine: g,
      t: 0,
    }).salle;
    assert(rejoindreSalle(s, 'b', 'B').ok);
    assert(lancerSalle(s, 'a', 0).ok);
    return s;
  };
  const s = ouvrir(3);
  assertEqual(s.partie.plateaux.length, 1);
  assertEqual(vueSalle(s).finA, P.TEMPS.facile * 1000);
  // (B joue sans attendre son tour, puis A, puis B encore)
  const pl = s.partie.plateaux[0];
  let t = 100;
  const qui = ['b', 'a', 'b', 'b', 'a'];
  let k = 0;
  while (s.etat === 'en-cours') {
    const res = jouerSalle(s, qui[k % qui.length], echangeDe(pl.pieces, premiere(pl.pieces)), (t += 200));
    assert(res.ok, res.error);
    k++;
  }
  assert(s.resultat.reussi);
  assert(
    s.resultat.joueurs.every((j) => j.issue === 'fini' && j.points > 0),
    'ensemble, tous gagnent',
  );
  assertEqual(
    s.resultat.joueurs.reduce((n, j) => n + j.paires, 0),
    P.COTES.facile ** 2,
    'chaque pièce comptée une fois',
  );
  assert(MJ.TOUR_MS < P.TEMPS.facile * 1000 && !avancerSalle(ouvrir(4), MJ.TOUR_MS + 1), 'pas de tour qui passe');
  const s2 = ouvrir(5);
  jouerSalle(s2, 'a', echangeDe(s2.partie.plateaux[0].pieces, premiere(s2.partie.plateaux[0].pieces)), 10);
  assert(avancerSalle(s2, P.TEMPS.facile * 1000 + 1));
  assertEqual(s2.etat, 'finie');
  assert(!s2.resultat.reussi && s2.resultat.joueurs.every((j) => j.issue === 'joue'), 'le temps écoulé : pas fini');
});

test('puzzle : en course, chacun son puzzle ; le premier qui finit gagne ; le temps écoulé, le plus de points', () => {
  const ouvrir = (g) => {
    const s = nouvelleSalle({
      id: 'd' + g,
      jeu: 'puzzle',
      mode: 'duel',
      niveau: 'normal',
      hote: 'a',
      nom: 'A',
      graine: g,
      t: 0,
    }).salle;
    assert(rejoindreSalle(s, 'b', 'B').ok);
    assert(rejoindreSalle(s, 'c', 'C').ok);
    assert(lancerSalle(s, 'a', 0).ok);
    return s;
  };
  const s = ouvrir(11);
  assertEqual(s.partie.plateaux.length, 3);
  // (B avance d'un échange : le puzzle de A ne bouge pas)
  const avantA = s.partie.plateaux[0].pieces.join();
  assert(jouerSalle(s, 'b', echangeDe(s.partie.plateaux[1].pieces, premiere(s.partie.plateaux[1].pieces)), 50).ok);
  assertEqual(s.partie.plateaux[0].pieces.join(), avantA, 'chacun son puzzle');
  assertEqual(s.partie.coupsDe.join(), '0,1,0');
  finir(s, 'c', 2, 100);
  assertEqual(s.etat, 'finie');
  const [a, b, c] = s.resultat.joueurs;
  assertEqual(c.issue, 'fini');
  assertEqual(c.points, P.COTES.normal ** 2 * P.POINTS + P.BONUS, 'le premier qui finit : le bonus');
  assert(a.issue === 'joue' && b.issue === 'joue');
  // (le temps écoulé : le plus de points gagne ; personne n'a rien mis, personne ne gagne)
  const s2 = ouvrir(12);
  for (let k = 0; k < 3; k++)
    jouerSalle(s2, 'a', echangeDe(s2.partie.plateaux[0].pieces, premiere(s2.partie.plateaux[0].pieces)), 10 + k);
  jouerSalle(s2, 'b', echangeDe(s2.partie.plateaux[1].pieces, premiere(s2.partie.plateaux[1].pieces)), 20);
  avancerSalle(s2, P.TEMPS.normal * 1000 + 1);
  assertEqual(s2.resultat.joueurs.map((j) => j.issue).join(), 'fini,joue,joue');
  assert(!s2.resultat.reussi);
  const s3 = ouvrir(13);
  avancerSalle(s3, P.TEMPS.normal * 1000 + 1);
  assert(
    s3.resultat.joueurs.every((j) => j.issue === 'joue'),
    'personne n’a joué : personne ne gagne',
  );
  // (partir : il ne joue plus ; le dernier resté gagne)
  const s4 = ouvrir(14);
  quitterSalle(s4, 'a', 5);
  assert(!jouerSalle(s4, 'a', { a: 0, b: 1 }, 6).ok);
  quitterSalle(s4, 'b', 7);
  assertEqual(s4.resultat.joueurs.map((j) => j.issue).join(), 'parti,parti,fini');
});

test('puzzle : chaque vue du village est dans la planche assets/puzzles.webp', async () => {
  const { existsSync } = await import('node:fs');
  assert(existsSync(new URL('../../assets/puzzles.webp', import.meta.url)), 'la planche des vues');
  assert(
    P.IMAGES.length >= 8 && P.IMAGES.every((v) => v.nom && Number.isFinite(v.x) && Number.isFinite(v.y)),
    'des vues nommées',
  );
  for (const n of MJ.NIVEAUX) assert(P.TAILLE % P.COTES[n] === 0, `une pièce entière au niveau ${n}`);
});
