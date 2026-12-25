/* Les défis du jour et de la semaine, les trophées et les classements des mini-jeux (js/engine/minijeux/defis.js). */

import { assert, assertEqual, test } from './aide.mjs';
import {
  classementsMinijeux,
  createInitialState,
  defisEnCours,
  executerCommande,
  progresDefi,
  statsMinijeux,
  tropheesMinijeux,
} from '../../js/engine/index.js';
import { DATA } from '../../js/engine/catalog.js';

const MJ = DATA.MINIJEUX;
const D = MJ.DEFIS;

let num = 0;
// Une partie finie de `jeu`, jouée par les joueurs donnés ({ compte, nom, points, issue, prises? }).
function fin(state, jeu, niveau, mode, joueurs) {
  const r = executerCommande(state, {
    id: `d${++num}`,
    type: 'minijeu.fin',
    args: { jeu, niveau, mode, resultat: { joueurs, coups: 10, ms: 30000, reussi: true } },
  });
  assert(r.ok, r.error);
  return r.gains;
}
const ana = (extra = {}) => ({ compte: 'moi', nom: 'Ana', points: 20, issue: 'fini', ...extra });

test('défis : un du jour et un de la semaine, les mêmes pour tous, qui changent avec le jour et la semaine', () => {
  const s = createInitialState();
  s.day = 1;
  const a = defisEnCours(s);
  assertEqual(a.jour.id, D.JOUR[0].id);
  assertEqual(a.semaine.id, D.SEMAINE[0].id);
  s.day = 2;
  assertEqual(defisEnCours(s).jour.id, D.JOUR[1].id, 'un autre défi le lendemain');
  assertEqual(defisEnCours(s).semaine.id, D.SEMAINE[0].id, 'la même semaine');
  s.day = 8;
  assertEqual(defisEnCours(s).semaine.id, D.SEMAINE[1].id, 'la semaine suivante');
  s.day = D.JOUR.length + 1;
  assertEqual(defisEnCours(s).jour.id, D.JOUR[0].id, 'les défis du jour tournent');
});

test('défi du jour : avance par les parties qui comptent, payé une fois, en plus du plafond du jour', () => {
  const s = createInitialState();
  s.day = 1; // (« Finis un Mémo du village »)
  const avant = s.pieces;
  // (une partie quittée ou une partie d'un autre jeu ne compte pas)
  fin(s, 'puzzle', 'facile', 'solo', [ana()]);
  fin(s, 'memo', 'facile', 'solo', [ana({ issue: 'parti' })]);
  assertEqual(progresDefi(s, 'moi', defisEnCours(s).jour), { n: 0, fait: false });
  // (le plafond du jour déjà atteint : le défi paie quand même)
  s.minijeux.gagne.moi = MJ.PLAFOND_JOUR;
  const g = fin(s, 'memo', 'facile', 'solo', [ana()]);
  assertEqual(g[0].pieces, 0, 'plus de pièces de partie');
  assertEqual(g[0].defis.length, 1, 'le défi fait');
  assertEqual(g[0].defis[0].pieces, D.RECOMPENSE.jour);
  assert(progresDefi(s, 'moi', defisEnCours(s).jour).fait, 'fait');
  const g2 = fin(s, 'memo', 'facile', 'solo', [ana()]);
  assertEqual(g2[0].defis.length, 0, 'une fois');
  assertEqual(s.pieces - avant, D.RECOMPENSE.jour + MJ.GAINS.facile.fini, 'le puzzle, puis le défi seul');
  // (le lendemain, un autre défi, à zéro)
  s.day = 2;
  assertEqual(progresDefi(s, 'moi', defisEnCours(s).jour), { n: 0, fait: false });
});

test('défi de la semaine : compté par niveau, mode, prises ; « chaque jeu » une fois par jeu', () => {
  const s = createInitialState();
  s.day = 1 + 7 * 5; // (la sixième semaine : « Finis une partie de chaque mini-jeu »)
  const d = defisEnCours(s).semaine;
  assertEqual(d.compte, 'jeux');
  fin(s, 'memo', 'facile', 'solo', [ana()]);
  fin(s, 'memo', 'normal', 'solo', [ana()]);
  assertEqual(progresDefi(s, 'moi', d).n, 1, 'le même jeu une fois');
  fin(s, 'puzzle', 'facile', 'solo', [ana()]);
  const g = fin(s, 'peche', 'facile', 'solo', [ana({ prises: ['goujon'] })]);
  assert(
    g[0].defis.some((x) => x.sorte === 'semaine'),
    'fait',
  );
  // (« 5 prises rares ou mieux » : la deuxième semaine)
  const s2 = createInitialState();
  s2.day = 8;
  fin(s2, 'peche', 'facile', 'solo', [ana({ prises: ['saumon', 'goujon', 'coffre', 'brochet', 'gemme'] })]);
  assertEqual(progresDefi(s2, 'moi', defisEnCours(s2).semaine).n, 4, 'rares, légendaires, trésor (pas le goujon)');
  // (« Gagne 3 parties à plusieurs » : la quatrième semaine ; seul ne compte pas)
  const s3 = createInitialState();
  s3.day = 22;
  fin(s3, 'memo', 'facile', 'solo', [ana()]);
  fin(s3, 'memo', 'facile', 'duel', [ana(), { compte: 'b', nom: 'Bob', points: 2, issue: 'joue' }]);
  assertEqual(progresDefi(s3, 'moi', defisEnCours(s3).semaine).n, 1, 'à plusieurs seulement');
  assertEqual(progresDefi(s3, 'b', defisEnCours(s3).semaine).n, 0, 'Bob a perdu');
});

test('trophées : gagnés une fois pour toutes, à leurs conditions', () => {
  const s = createInitialState();
  s.day = 3;
  const g = fin(s, 'memo', 'normal', 'solo', [ana()]);
  assertEqual(
    g[0].trophees.map((t) => t.id),
    ['premiere'],
  );
  const g2 = fin(s, 'memo', 'normal', 'solo', [ana()]);
  assertEqual(g2[0].trophees.length, 0, 'une fois');
  // (une pêche réussie en expert vaut « en difficile » ; la gemme et le coffre)
  const g3 = fin(s, 'peche', 'expert', 'solo', [ana({ prises: ['gemme', 'coffre'] })]);
  const ids = g3[0].trophees.map((t) => t.id);
  for (const id of ['pecheur', 'tresor', 'gemme']) assert(ids.includes(id), id);
  assert(!ids.includes('codex'), 'le codex n’est pas complet');
  // (toutes les prises : le codex complet ; chaque jeu fini : touche-à-tout)
  fin(s, 'peche', 'facile', 'solo', [ana({ prises: MJ.PECHE.PRISES.map((x) => x.id) })]);
  const g4 = fin(s, 'puzzle', 'facile', 'solo', [ana()]);
  assert(tropheesMinijeux(s, 'moi').codex !== undefined, 'codex complet');
  assert(
    g4[0].trophees.some((t) => t.id === 'touche_a_tout'),
    'touche-à-tout',
  );
  assertEqual(tropheesMinijeux(s, 'moi').premiere, 3, 'le jour où il a été gagné');
});

test('classements : les joueurs de l’île, par points, victoires et trophées', () => {
  const s = createInitialState();
  s.day = 1;
  fin(s, 'memo', 'facile', 'duel', [
    { compte: 'a', nom: 'Ana', points: 8, issue: 'fini' },
    { compte: 'b', nom: 'Bob', points: 12, issue: 'joue' },
    { compte: 'c', nom: 'Cléo', points: 30, issue: 'parti' },
  ]);
  const c = classementsMinijeux(s);
  assertEqual(
    c.points.map((x) => [x.nom, x.valeur]),
    [
      ['Bob', 12],
      ['Ana', 8],
    ],
    'qui a quitté n’entre pas',
  );
  assertEqual(c.victoires[0].nom, 'Ana');
  assertEqual(statsMinijeux(s, 'a').victoires, 1);
  assertEqual(statsMinijeux(s, 'nul').parties, 0, 'un inconnu : zéro');
});
