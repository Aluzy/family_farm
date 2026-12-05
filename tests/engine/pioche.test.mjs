/* ==========================================================================
   Tests du moteur : les niveaux de la pioche (docs/jeu.md § 16, F12).
   - pierre → cuivre → fer → or → platine : chaque amélioration se fabrique à l'Atelier avec ce que le niveau d'avant extrait,
     sur la pioche du niveau d'avant ;
   - l'or demande la pioche en fer, le platine celle en or (au moins une pioche en cuivre pour l'or) ; un message clair ;
   - le minerai d'un gisement : la Lampe de mineur seule en donne un %, le palier en garantit (outils-paliers) ;
   - une partie d'avant garde sa pioche, en pierre.
   Lancer seul : node tests/run-tests.mjs pioche.
   ========================================================================== */

import { bonusMinerai, buildAtelier, countItem, craft, craftStatus, DATA, niveauPioche, piocheDef, refusMinerai } from '../../js/engine/index.js';
// (la mine n'est plus : la pioche prend le minerai des gisements, docs/jeu.md ; refusMinerai dit si elle le peut)
const prend = (s, m) => refusMinerai(s, m) === null;
import { assert, assertEqual, atelier, setInv, test, tireless } from './aide.mjs';

function partie() {
  const s = atelier();
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok);
  tireless(s);
  s.outils = { ...(s.outils || {}), pioche: true };
  delete s.outils.niveauPioche;
  return s;
}

test('les données : cinq niveaux, leurs recettes, le minerai qu\'il leur faut', () => {
  assertEqual(DATA.PIOCHE.NIVEAUX.map((n) => [n.nom, n.minerai || 0]), [['pierre', 0], ['cuivre', 0], ['fer', 1], ['or', 2], ['platine', 3]]);
  assertEqual(DATA.PIOCHE.MINERAIS, { or: 3, platine: 4 });
  const R = DATA.ATELIER.RECETTES;
  assertEqual([R.pioche_cuivre.entrees, R.pioche_cuivre.niveau], [{ lingot_cuivre: 3, planche: 2 }, 2]);
  assertEqual([R.pioche_fer.entrees, R.pioche_fer.niveau], [{ lingot_fer: 3, lingot_cuivre: 1, lame: 1 }, 3]);
  assertEqual([R.pioche_or.entrees, R.pioche_or.niveau], [{ lingot_or: 3, lingot_fer: 1, lame: 2 }, 4]);
  assertEqual([R.pioche_platine.entrees, R.pioche_platine.niveau], [{ lingot_platine: 3, amethyste: 2, lame: 2 }, 5]);
  // pas de blocage : ce que demande chaque niveau, le niveau d'avant l'extrait (le lingot de son métal)
  const extrait = (n) => ['fer', 'cuivre', 'quartz', 'amethyste'].filter((m) => (DATA.PIOCHE.MINERAIS[m] || 1) <= n)
    .concat(['or', 'platine'].filter((m) => DATA.PIOCHE.MINERAIS[m] <= n));
  for (const [id, n] of [['pioche_cuivre', 2], ['pioche_fer', 3], ['pioche_or', 4], ['pioche_platine', 5]]) {
    for (const item of Object.keys(R[id].entrees).filter((i) => i.startsWith('lingot_'))) {
      assert(extrait(n - 1).includes(item.slice(7)), `${id} : ${item}, extrait avec la pioche du niveau ${n - 1}`);
    }
  }
});

test('une partie d\'avant : sa pioche est en pierre ; elle prend le fer et le cuivre, pas l\'or ni le platine', () => {
  const s = partie();
  assertEqual([niveauPioche(s), piocheDef(s).nom], [1, 'pierre']);
  assert(prend(s, 'fer') && prend(s, 'cuivre') && prend(s, 'quartz'));
  assertEqual(refusMinerai(s, 'or'), 'L\'or : il faut une pioche en fer au moins (Atelier).');
  assertEqual(refusMinerai(s, 'platine'), 'Le platine : il faut une pioche en or au moins (Atelier).');
  assertEqual(countItem(s, 'minerai_or'), 0);
  s.outils.pioche = false;
  assertEqual([niveauPioche(s), refusMinerai(s, 'fer')], [0, 'Il te faut une pioche (à fabriquer à l\'Atelier).']);
});

test('les améliorations, dans l\'ordre ; l\'or avec la pioche en fer, le platine avec celle en or', () => {
  const s = partie();
  setInv(s, { lingot_cuivre: 10, lingot_fer: 10, lingot_or: 10, lingot_platine: 10, amethyste: 10, lame: 10, planche: 10 });
  assertEqual(craftStatus(s, 'pioche_fer').raison, 'Il te faut d\'abord la pioche en cuivre.');
  assertEqual(craftStatus(s, 'pioche').raison, 'Tu as déjà cet outil.');
  assert(craft(s, 'pioche_cuivre').ok);
  assertEqual([niveauPioche(s), countItem(s, 'lingot_cuivre'), countItem(s, 'planche')], [2, 7, 8]);
  assertEqual(craftStatus(s, 'pioche_cuivre').raison, 'Tu as déjà la pioche en cuivre.');
  assertEqual(prend(s, 'or'), false, 'le cuivre ne suffit pas pour l\'or');
  assert(craft(s, 'pioche_fer').ok);
  assert(prend(s, 'or'), 'la pioche en fer : l\'or');
  assertEqual(prend(s, 'platine'), false);
  assert(craft(s, 'pioche_or').ok);
  assertEqual([niveauPioche(s), piocheDef(s).nom], [4, 'or']);
  assert(prend(s, 'platine'), 'la pioche en or : le platine');
  assertEqual(craftStatus(s, 'pioche_cuivre').raison, 'Tu as déjà la pioche en or.', 'on ne redescend pas');
  assert(craft(s, 'pioche_platine').ok);
  assertEqual([niveauPioche(s), piocheDef(s).nom, countItem(s, 'lame')], [5, 'platine', 5]);
});

test('le bonus de minerai en % : la Lampe de mineur seule, plus le niveau de la pioche', () => {
  const s = partie();
  const m = [1, 2, 3, 4, 5].map((n) => { s.outils.niveauPioche = n; return bonusMinerai(s); });
  assertEqual(m, [0, 0, 0, 0, 0]);
});
