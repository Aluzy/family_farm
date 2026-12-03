/* ==========================================================================
   Tests du moteur : la pêche (outils.js castLine) : un coin de pêche a ses chances (un poisson plus rare), ses prises
   du jour, comptées à part de son eau ; la limite par jour. (Les lieux et les bêtes du grand monde d'avant l'île,
   testés ici avant, sont retirés au lot 1b du ménage.)
   Lancer seul : node --test tests/engine/peche-faune.test.mjs (ou node tests/run-tests.mjs peche-faune).
   ========================================================================== */

import { castLine, DATA, fishLeft, STATE_VERSION } from '../../js/engine/index.js';
import { assert, assertEqual, garden, sleepOnce, test } from './aide.mjs';

/* ---------- la pêche ---------- */

test('la pêche : dans une rivière, au coin, la limite par jour ; le coin se compte à part de son eau ; le lendemain, ça repart', () => {
  const s = garden();
  s.outils = { canne: true, choisi: 'canne' };
  s.energie = DATA.PERSONNAGE.MAX * 1000;
  const C = DATA.CANNE;
  assertEqual(fishLeft(s, 'riviere'), C.JOUR.riviere);
  assertEqual(fishLeft(s, 'riviere', 'peche_3'), C.COINS.JOUR.riviere);
  const prises = new Set();
  for (let i = 0; i < 400 && fishLeft(s, 'riviere', 'peche_3') > 0; i++) {
    const r = castLine(s, 'riviere', 'peche_3');
    assert(r.ok, r.error);
    assertEqual(r.coin, 'peche_3');
    if (r.poisson) prises.add(r.poisson);
  }
  assertEqual(fishLeft(s, 'riviere', 'peche_3'), 0, 'le coin est épuisé');
  assert(castLine(s, 'riviere', 'peche_3').error.includes('Ce coin de pêche'), 'le message du coin');
  assertEqual(fishLeft(s, 'riviere'), C.JOUR.riviere, 'la rivière, elle, donne encore');
  assertEqual(fishLeft(s, 'riviere', 'peche_4'), C.COINS.JOUR.riviere, 'un autre coin aussi');
  assert([...prises].every((p) => p in C.COINS.PRISES.riviere), 'des poissons du coin');
  for (let i = 0; i < 400 && fishLeft(s, 'riviere') > 0; i++) assert(castLine(s, 'riviere').ok);
  assertEqual(fishLeft(s, 'riviere'), 0);
  assert(castLine(s, 'riviere').error.includes('dans les rivières'), 'le message de la rivière');
  assertEqual(fishLeft(s, 'lac'), C.JOUR.lac, 'les lacs se comptent à part');
  // un coin inconnu (ou mal écrit) : l'eau seule
  assertEqual(castLine(s, 'lac', '../x').coin, null);
  sleepOnce(s);
  assertEqual([fishLeft(s, 'riviere'), fishLeft(s, 'riviere', 'peche_3')], [C.JOUR.riviere, C.COINS.JOUR.riviere], 'le lendemain');
  // (la sauvegarde ne change pas de forme : state.outils.peche, { jour, prises })
  assert(Number.isInteger(STATE_VERSION));
});

test('la pêche : un coin de pêche donne mieux (plus de prises, et le poisson rare)', () => {
  const C = DATA.CANNE;
  for (const eau of ['lac', 'riviere', 'mer']) {
    const tire = (coin) => {
      const s = garden();
      s.outils = { canne: true, choisi: 'canne' };
      s.energie = DATA.PERSONNAGE.MAX * 1000;
      let lancers = 0;
      const vus = new Set();
      while (fishLeft(s, eau, coin) > 0 && lancers < 500) { const r = castLine(s, eau, coin); lancers++; if (r.poisson) vus.add(r.poisson); }
      return { prises: coin ? C.COINS.JOUR[eau] - fishLeft(s, eau, coin) : C.JOUR[eau] - fishLeft(s, eau), vus };
    };
    const a = tire(null), b = tire('peche_1');
    assert(b.prises > a.prises, `${eau} : plus de prises au coin (${b.prises} contre ${a.prises})`);
    assert([...b.vus].every((p) => p in C.COINS.PRISES[eau]) && [...a.vus].every((p) => p in C.PRISES[eau]), eau);
  }
});
