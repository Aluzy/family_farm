/* ==========================================================================
   Tests : la guitare et le piano (js/engine/musique.js, js/engine/jeux.js ; data/jeux.json MUSIQUE).
   - les notes en français (« Fa#4 ») et leur fréquence ;
   - chaque morceau se lit, et ne sort pas de son instrument (les six cordes de la guitare, les deux octaves du piano) ;
   - jouer en rythme : parfait, bien, trop loin, la note ratée qui passe, la série, le bilan et les étoiles ;
   - le meilleur score gardé ; les fenêtres s'ouvrent sur la guitare et le piano droit.
   Lancer seul : node tests/run-tests.mjs musique.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { DATA } from '../../js/engine/catalog.js';
import { meilleurMorceau, noterMorceau } from '../../js/engine/index.js';
import {
  CORDES,
  PIANO,
  bilan,
  ecoute,
  finie,
  frapper,
  frequence,
  lirePartition,
  midiDe,
  morceauxDe,
  nomDe,
  passer,
} from '../../js/engine/musique.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

test('musique : les notes', () => {
  assertEqual([midiDe('Do4'), midiDe('La4'), midiDe('Fa#4'), midiDe('Si3'), midiDe('Do6')], [60, 69, 66, 59, 84]);
  assertEqual(midiDe('Ut4'), null, 'une note inconnue');
  for (let m = 48; m <= 96; m++) assertEqual(midiDe(nomDe(m)), m, nomDe(m));
  assertEqual(frequence(69), 440, 'le La4');
  assertEqual(
    lirePartition('Do4 Ré4:2 -:1 Mi4:0.5', 60),
    [
      { t: 0, midi: 60, d: 1 },
      { t: 1, midi: 62, d: 2 },
      { t: 4, midi: 64, d: 0.5 },
    ],
    'les durées et le silence',
  );
});

test('musique : les morceaux tiennent dans leur instrument', () => {
  const tous = Object.keys(DATA.JEUX.MUSIQUE.MORCEAUX);
  const guitare = morceauxDe('guitare').map((m) => m.id),
    piano = morceauxDe('piano').map((m) => m.id);
  assert(guitare.length >= 3 && piano.length >= 5, 'des morceaux pour chacun');
  for (const id of tous) {
    const m = DATA.JEUX.MUSIQUE.MORCEAUX[id];
    const notes = lirePartition(m.notes, m.tempo);
    assert(notes.length >= 10, `${id} : des notes`);
    for (const n of notes) {
      if (guitare.includes(id)) assert(CORDES.includes(n.midi), `${id} : ${nomDe(n.midi)} n'est pas une corde`);
      if (piano.includes(id))
        assert(n.midi >= PIANO.bas && n.midi <= PIANO.haut, `${id} : ${nomDe(n.midi)} hors du piano`);
    }
    for (const inst of m.instruments) assert(ecoute(id, inst), `${id} se joue à la ${inst}`);
  }
  assertEqual(ecoute('gymnopedie', 'guitare'), null, 'la Gymnopédie est pour le piano');
});

test('musique : jouer en rythme', () => {
  const e = ecoute('clair', 'guitare');
  const [n0, n1, n2] = e.notes;
  assertEqual(frapper(e, 0, n0.t + 0.03).jugement, 'parfait', 'à 30 ms');
  assertEqual(frapper(e, 0, n1.t - 0.12).jugement, 'bien', 'à 120 ms');
  assertEqual(frapper(e, 0, n2.t + 0.4), null, 'trop loin');
  assertEqual(frapper(e, 3, n2.t), null, 'la mauvaise corde');
  assertEqual(e.serie, 2, 'deux d’affilée');
  passer(e, n2.t + 0.3);
  assertEqual([n2.jugee, e.serie, e.compte.rate], ['rate', 0, 1], 'la note passée est ratée, la série retombe');
  assert(e.score > 150, 'les points');
  // tout le reste parfait
  for (const n of e.notes) if (!n.jugee) frapper(e, n.voie, n.t);
  assert(finie(e), 'le morceau est fini');
  const b = bilan(e);
  assertEqual(b.reussite, Math.round(((e.notes.length - 1.5) / e.notes.length) * 100), 'la réussite');
  assertEqual(b.etoiles, 3, 'trois étoiles (93 %)');
  const rien = ecoute('clair', 'piano');
  passer(rien, 999);
  assertEqual([bilan(rien).reussite, bilan(rien).etoiles, rien.score], [0, 0, 0], 'rien joué');
});

test('musique : le meilleur score', () => {
  const s = partie();
  assert(!noterMorceau(s, 'piano', 'elise', { score: 0, reussite: 0, etoiles: 0 }), 'un score nul ne compte pas');
  assert(noterMorceau(s, 'piano', 'elise', { score: 800, reussite: 70, etoiles: 2 }), 'le premier');
  assert(!noterMorceau(s, 'piano', 'elise', { score: 500, reussite: 60, etoiles: 1 }), 'moins bien');
  assert(noterMorceau(s, 'piano', 'elise', { score: 1200, reussite: 90, etoiles: 3 }), 'mieux');
  assertEqual(meilleurMorceau(s, 'piano', 'elise'), { score: 1200, reussite: 90, etoiles: 3 });
  assertEqual(meilleurMorceau(s, 'guitare', 'elise'), null, 'chaque instrument a les siens');
});

test('musique : la guitare et le piano ouvrent leur fenêtre', () => {
  const config = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  assert(/meuble_guitare: 'guitare'/.test(config) && /piano_droit: 'piano'/.test(config), 'BLOCS_CARTE.fenetres');
  const fenetres = readFileSync(new URL('../../js/ui/stage-windows.js', import.meta.url), 'utf8');
  assert(
    /guitare: \{[\s\S]*?cadre: 'guitare'/.test(fenetres) && /piano: \{[\s\S]*?cadre: 'piano'/.test(fenetres),
    'leurs cadres',
  );
});
