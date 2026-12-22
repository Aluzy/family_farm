/* ==========================================================================
   Tests : les jeux du salon, la partie du joueur et les points (js/engine/jeux.js ; data/jeux.json).
   - le niveau d'un villageois : entre 1 et 4, ses traits le font bouger, l'entraînement le monte un peu ;
   - les points (Elo) : une victoire sur un mieux classé rapporte plus ; la somme ne change pas ;
   - une partie d'échecs : commencer contre un villageois, jouer, il répond, abandonner, la fin gardée ;
   - une partie de billard : la casse, le villageois joue à son tour, abandonner ; ses points à part ;
   - les fenêtres s'ouvrent sur une table d'échecs et sur un billard posés (BLOCS_CARTE.fenetres).
   Lancer seul : node tests/run-tests.mjs jeux.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import {
  abandonnerBillard,
  abandonnerEchecs,
  commencerBillard,
  jouerBillard,
  jouerBillardAdversaire,
  partieBillard,
  commencerEchecs,
  compterPartie,
  jouerEchecs,
  niveauJeu,
  partieEchecs,
  pointsJeu,
  repondreEchecs,
  JOUEUR,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const villageois = (s) => {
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
  s.villageois = [
    { ...base, id: 'vg-1', prenom: 'Jeanne', traits: ['soigneux', 'reserve', 'curieux'] },
    { ...base, id: 'vg-2', prenom: 'Mathis', traits: ['reveur', 'bavard', 'flaneur'] },
  ];
  return s;
};

test('jeux : le niveau des villageois', () => {
  const s = villageois(partie());
  const a = niveauJeu(s, 'vg-1', 'echecs'),
    b = niveauJeu(s, 'vg-2', 'echecs');
  assert(a >= 1 && a <= 4 && b >= 1 && b <= 4, 'entre 1 et 4 étoiles');
  assert(a > b, 'soigneuse, réservée et curieuse, Jeanne joue mieux aux échecs que Mathis, rêveur et bavard');
  assert(niveauJeu(s, 'vg-2', 'billard') > b, 'bavard et flâneur, Mathis est meilleur au billard');
  s.jeux = { parties: { 'vg-2': { echecs: 10 } } };
  assert(niveauJeu(s, 'vg-2', 'echecs') > b, 'l’entraînement le fait monter');
});

test('jeux : les points', () => {
  const s = villageois(partie());
  assertEqual(pointsJeu(s, JOUEUR, 'echecs'), 1000, 'les points de départ');
  const g1 = compterPartie(s, 'echecs', JOUEUR, 'vg-1', 1);
  assertEqual(g1, 16, 'à égalité, une victoire rapporte la moitié de K');
  assertEqual(
    pointsJeu(s, JOUEUR, 'echecs') + pointsJeu(s, 'vg-1', 'echecs'),
    2000,
    'les points passent de l’un à l’autre',
  );
  const g2 = compterPartie(s, 'echecs', 'vg-2', JOUEUR, 1);
  assert(g2 > 16, 'battre un mieux classé rapporte plus');
  assertEqual(s.jeux.parties[JOUEUR].echecs, 2, 'les parties jouées');
});

test('jeux : une partie d’échecs contre un villageois', () => {
  const s = villageois(partie());
  assert(!commencerEchecs(s, 'vg-9').ok, 'un villageois absent');
  assert(commencerEchecs(s, 'vg-2').ok, 'contre Mathis');
  assert(!commencerEchecs(s, 'vg-1').ok, 'une seule partie à la fois');
  assert(!jouerEchecs(s, 52, 28).ok, 'un coup interdit');
  assert(jouerEchecs(s, 52, 36).ok, 'e4');
  assert(!jouerEchecs(s, 51, 35).ok, 'pas deux fois de suite');
  const r = repondreEchecs(s, () => 0.5);
  assert(r.ok, 'Mathis répond');
  assertEqual(partieEchecs(s).coups.length, 2, 'le relevé');
  const fin = abandonnerEchecs(s).fin;
  assertEqual([fin.resultat, fin.comment], ['perdu', 'abandon']);
  assertEqual(partieEchecs(s), null, 'la partie est rangée');
  assert(pointsJeu(s, JOUEUR, 'echecs') < 1000 && pointsJeu(s, 'vg-2', 'echecs') > 1000, 'les points ont bougé');
});

test('jeux : le mat du joueur finit la partie', () => {
  const s = villageois(partie());
  commencerEchecs(s, 'vg-1');
  // (une position où les blancs matent d'un coup : Td8#)
  const p = partieEchecs(s);
  p.position.b = Array(64).fill('');
  Object.assign(p.position.b, { 6: 'k', 13: 'p', 14: 'p', 15: 'p', 53: 'P', 54: 'P', 55: 'P', 59: 'T', 62: 'K' });
  p.position.r = '';
  const r = jouerEchecs(s, 59, 3);
  assertEqual([r.fin.resultat, r.fin.comment], ['gagne', 'échec et mat']);
  assert(pointsJeu(s, JOUEUR, 'echecs') > 1000, 'la victoire rapporte des points');
});

test('jeux : la table d’échecs ouvre le coffret', () => {
  const config = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  assert(/meuble_table_echecs: 'echecs'/.test(config), 'BLOCS_CARTE.fenetres');
  const fenetres = readFileSync(new URL('../../js/ui/stage-windows.js', import.meta.url), 'utf8');
  assert(/echecs: \{[\s\S]*?cadre: 'echecs'/.test(fenetres), 'STAGE_WINDOWS.echecs, dans son cadre');
});

test('jeux : une partie de billard contre un villageois', () => {
  const s = villageois(partie());
  assert(commencerBillard(s, 'vg-2').ok, 'contre Mathis');
  assert(!commencerBillard(s, 'vg-1').ok, 'une seule partie à la fois');
  assert(!jouerBillardAdversaire(s).ok, 'le joueur casse');
  const r = jouerBillard(s, { angle: -Math.PI / 2, force: 1, blanche: { x: 66, y: 170 } });
  assert(r.ok && r.resultat.images.length > 0, 'la casse roule');
  // (le villageois joue quand c'est son tour ; le joueur ne joue pas à sa place)
  const p = partieBillard(s);
  if (p.table.tour === 'b') {
    assert(!jouerBillard(s, { angle: 0, force: 0.5 }).ok, 'pas à son tour');
    assert(jouerBillardAdversaire(s, () => 0.5).ok, 'Mathis joue');
  }
  assertEqual(partieBillard(s).coups >= 1, true, 'les coups comptés');
  const fin = abandonnerBillard(s).fin;
  assertEqual([fin.jeu, fin.resultat], ['billard', 'perdu']);
  assert(
    pointsJeu(s, JOUEUR, 'billard') < 1000 && pointsJeu(s, JOUEUR, 'echecs') === 1000,
    'les points du billard, à part',
  );
});

test('jeux : le billard ouvre le billard du café', () => {
  const config = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  assert(/meuble_billard: 'billard'/.test(config), 'BLOCS_CARTE.fenetres');
  const fenetres = readFileSync(new URL('../../js/ui/stage-windows.js', import.meta.url), 'utf8');
  assert(/billard: \{[\s\S]*?cadre: 'billard'/.test(fenetres), 'STAGE_WINDOWS.billard, dans son cadre');
});
