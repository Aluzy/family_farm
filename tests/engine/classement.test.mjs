/* ==========================================================================
   Tests : l'ardoise des scores et les parties entre villageois (js/engine/jeux.js ; data/jeux.json SOIREE,
   CLASSEMENT ; worker/src/scores.mjs se teste dans tests/test-comptes.mjs).
   - la nuit, les villageois jouent entre eux aux jeux dont le meuble est posé (pas sans meuble, pas seuls) ;
   - le plus fort gagne plus souvent ; les points restent en somme nulle ; l'entraînement monte ;
   - l'ardoise : le joueur, les villageois et les joueurs en ligne rangés par points, le rang et la semaine ;
   - l'ardoise accrochée au mur se trouve (sortePosee lit les tableaux) et ouvre sa fenêtre.
   Lancer seul : node tests/run-tests.mjs classement.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import {
  ardoise,
  ardoisePosee,
  compterPartie,
  gainSemaine,
  issueSoiree,
  partiesDuSoir,
  partiesJouees,
  pointsJeu,
  scoresPublies,
} from '../../js/engine/index.js';
import { sleep } from '../../js/engine/night.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const base = {
  genre: 'f',
  perso: 1,
  maison: null,
  lit: null,
  bourse: 0,
  bonheur: 50,
  faim: 0,
  arrive: 0,
  avis: [],
  journal: [],
  traitsConnus: [],
  indices: {},
  gouts: {},
};
const village = (s) => {
  s.villageois = [
    { ...base, id: 'vg-1', prenom: 'Jeanne', traits: ['soigneux', 'reserve', 'curieux'] },
    { ...base, id: 'vg-2', prenom: 'Mathis', traits: ['reveur', 'bavard', 'flaneur'] },
    { ...base, id: 'vg-3', prenom: 'Léa', traits: [] },
    { ...base, id: 'vg-4', prenom: 'Hugo', traits: ['taquin'] },
  ];
  return s;
};
const somme = (s, jeu) => ['joueur', 'vg-1', 'vg-2', 'vg-3', 'vg-4'].reduce((t, q) => t + pointsJeu(s, q, jeu), 0);

test('classement : les villageois jouent entre eux la nuit, aux jeux posés', () => {
  const s = village(partie());
  assertEqual(partiesDuSoir(s), null, 'ni échiquier ni billard');
  s.blocs = { ...(s.blocs || {}), 999999: 'meuble_table_echecs' };
  const p = partiesDuSoir(s);
  assertEqual(p.length, 2, 'deux parties (quatre villageois)');
  assert(
    p.every((x) => x.jeu === 'echecs'),
    'aux échecs seulement',
  );
  const ids = p.flatMap((x) => [x.a, x.b]);
  assertEqual(new Set(ids).size, 4, 'une partie par villageois');
  assertEqual(somme(s, 'echecs'), 5000, 'les points passent de l’un à l’autre');
  assert(
    ids.every((id) => partiesJouees(s, id, 'echecs') === 1),
    'l’entraînement',
  );
  assertEqual(s.jeux.soirees.length, 2, 'gardées pour l’ardoise');
  // seul, on ne joue pas
  const seul = partie();
  seul.villageois = [{ ...base, id: 'vg-1', prenom: 'Jeanne', traits: [] }];
  seul.blocs = { 999999: 'meuble_table_echecs' };
  assertEqual(partiesDuSoir(seul), null, 'pas d’adversaire');
});

test('classement : le plus fort gagne plus souvent', () => {
  const s = village(partie());
  let jeanne = 0;
  for (let k = 0; k < 400; k++) jeanne += issueSoiree(s, 'echecs', 'vg-1', 'vg-2', `essai:${k}`);
  assert(jeanne > 240, `Jeanne (soigneuse, réservée, curieuse) bat Mathis (rêveur) le plus souvent : ${jeanne} / 400`);
  let nulles = 0;
  for (let k = 0; k < 400; k++) nulles += issueSoiree(s, 'echecs', 'vg-1', 'vg-2', `nul:${k}`) === 0.5 ? 1 : 0;
  assert(nulles > 20 && nulles < 90, `des nulles aux échecs : ${nulles}`);
  for (let k = 0; k < 50; k++)
    assert(issueSoiree(s, 'billard', 'vg-1', 'vg-2', `b:${k}`) !== 0.5, 'pas de nulle au billard');
});

test('classement : la nuit les fait jouer', () => {
  const s = village(partie());
  s.blocs = { ...(s.blocs || {}), 999998: 'meuble_billard' };
  s.awakeMs = 999999999;
  const jour = s.day;
  sleep(s);
  assert(s.day === jour + 1, 'la nuit est passée');
  assertEqual(
    (s.nuit.partiesSoiree || []).map((p) => p.jeu),
    ['billard', 'billard'],
    'deux parties de billard',
  );
});

test('classement : l’ardoise, son rang, sa semaine, les joueurs en ligne', () => {
  const s = village(partie());
  s.day = 2;
  compterPartie(s, 'billard', 'joueur', 'vg-2', 1);
  compterPartie(s, 'billard', 'joueur', 'vg-3', 1);
  const a = ardoise(s, 'billard', [
    { prenom: 'Paul', points: 1100 },
    { prenom: 'Inès', points: 990 },
    { prenom: 'Faux', points: 'beaucoup' },
  ]);
  assertEqual(a.lignes[0], { qui: 'en-ligne', nom: 'Paul', points: 1100, rang: 1 }, 'Paul en tête');
  assertEqual([a.lignes[1].qui, a.lignes[1].rang], ['joueur', 2], 'toi deuxième');
  assertEqual(a.lignes.length, 7, 'toi, quatre villageois, deux en ligne (pas le faux)');
  assertEqual(a.moi, { rang: 2, gain: pointsJeu(s, 'joueur', 'billard') - 1000 }, 'ton rang et ta semaine');
  assert(a.moi.gain > 0, 'deux victoires');
  // la semaine d'après repart de zéro
  s.day = 8;
  assertEqual(gainSemaine(s, 'joueur', 'billard'), 0, 'lundi : rien encore');
  compterPartie(s, 'billard', 'joueur', 'vg-4', 0);
  assert(gainSemaine(s, 'joueur', 'billard') < 0, 'une défaite');
  // ce qui part en ligne : les points aux jeux où l'on a joué
  assertEqual(scoresPublies(s), { echecs: null, billard: pointsJeu(s, 'joueur', 'billard') });
});

test('classement : l’ardoise accrochée au mur ouvre sa fenêtre', () => {
  const s = partie();
  assert(!ardoisePosee(s), 'pas d’ardoise');
  s.blocsDessus = { 1234: 'meuble_ardoise_scores' };
  assert(ardoisePosee(s), 'accrochée à un mur du bas');
  s.blocsDessus = {};
  s.dessusEtage = { 1234: 'meuble_ardoise_scores' };
  assert(ardoisePosee(s), 'à l’étage aussi');
  const config = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  assert(/ardoise_scores: 'ardoise'/.test(config), 'BLOCS_CARTE.fenetres (les tableaux : sans « meuble_ »)');
  const fenetres = readFileSync(new URL('../../js/ui/stage-windows.js', import.meta.url), 'utf8');
  assert(/ardoise: \{[\s\S]*?cadre: 'ardoise'/.test(fenetres), 'son cadre');
});
