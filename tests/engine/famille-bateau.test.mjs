/* ==========================================================================
   La famille qui rejoint le joueur par le bateau (docs/jeu.md § 3.3 ; js/engine/famille-bateau.js) :
   - la lettre arrive au niveau VILLAGE.FAMILLE_BATEAU.NIVEAU, pour un joueur seul ; pas avant, ni pour une famille ;
   - le choix : un adulte d'abord, de 0 à ENFANTS_MAX enfants, chacun vérifié ; la proposition tirée de la graine ;
   - l'arrivée : il faut un lit pour chacun et pour le joueur dans le logement construit (ni la tente ni les maisons des
     villageois) ; le jour où ils y sont, le bateau est annoncé ; il accoste le lendemain matin (un lit repris
     l'annule) ; chacun entre alors dans la famille avec son profil ; une barque sans port.
   Lancer seul : node tests/run-tests.mjs famille-bateau
   ========================================================================== */

import {
  blocsPoses,
  composeFamily,
  createNewGame,
  DATA,
  familleSeule,
  finishSetup,
  testMaisonVillageois,
} from '../../js/engine/index.js';
import {
  arriveeFamille,
  choisirFamille,
  familleArrivee,
  famillePropose,
  lettreFamille,
  litsDuLogement,
  litsManquants,
  noterLits,
  bateauAnnonce,
} from '../../js/engine/famille-bateau.js';
import { assert, assertEqual, test } from './aide.mjs';

const R = DATA.VILLAGE.FAMILLE_BATEAU;

function seul(graine = 7) {
  const s = createNewGame(graine);
  assert(composeFamily(s, familleSeule(s)).ok, 'seul');
  assert(finishSetup(s).ok, 'installé');
  return s;
}
const auNiveau = (s, n = R.NIVEAU) => {
  s.progression.niveau = n;
  return s;
};

// Une maison du joueur à `lits` paillasses (celle d'essai, sans sa boîte aux lettres : elle n'est pas aux villageois).
function maison(s, lits) {
  const r = testMaisonVillageois(s, lits);
  assert(r.ok, r.error);
  delete blocsPoses(s)[r.boite];
  return r;
}

test('la lettre arrive au niveau voulu, pour un joueur seul', () => {
  const s = seul();
  assertEqual(lettreFamille(auNiveau(s, R.NIVEAU - 1)), false, 'pas avant le niveau');
  assertEqual(lettreFamille(auNiveau(s)), true, 'au niveau');
  const f = createNewGame(7);
  const j = familleSeule(f);
  assert(composeFamily(f, { ...j, compagnon: { perso: 3, prenom: 'Paul' } }).ok);
  assert(finishSetup(f).ok);
  assertEqual([lettreFamille(auNiveau(f)), familleArrivee(f)], [false, true], 'une famille déjà là');
});

test('la proposition : un adulte puis les enfants, tirée de la graine, prénoms distincts', () => {
  const s = auNiveau(seul());
  const p = famillePropose(s, 5);
  assertEqual(
    p.map((m) => m.enfant),
    [false, ...Array(R.ENFANTS_MAX).fill(true)],
    'un adulte, puis au plus ENFANTS_MAX enfants',
  );
  assertEqual(JSON.stringify(famillePropose(s, 5)), JSON.stringify(p), 'la même à chaque fois');
  assertEqual(new Set(p.map((m) => m.prenom)).size, p.length, 'des prénoms distincts');
  assert(!p.some((m) => m.prenom === s.famille.membres[0].prenom), 'pas le prénom du joueur');
});

test('le choix est vérifié', () => {
  const s = auNiveau(seul());
  const [a, e] = famillePropose(s, 1);
  assertEqual(choisirFamille(s, [e]).ok, false, 'un enfant seul');
  assertEqual(choisirFamille(s, [a, { ...a }]).ok, false, 'deux adultes');
  assertEqual(choisirFamille(s, [{ ...a, prenom: '' }]).ok, false, 'sans prénom');
  assertEqual(choisirFamille(s, [{ ...a, perso: 999 }]).ok, false, 'personnage inconnu');
  const r = choisirFamille(s, [a, e]);
  assertEqual([r.ok, r.attendus, r.lits, r.manque], [true, 2, 3, 3], 'trois lits manquent');
  assertEqual(lettreFamille(s), false, 'la lettre a sa réponse');
});

test('ils arrivent quand le logement a un lit pour chacun ; tentes et maisons des villageois ne comptent pas', () => {
  const s = auNiveau(seul());
  const [a, e] = famillePropose(s, 1);
  assert(choisirFamille(s, [a, e]).ok);
  const avant = litsDuLogement(s);
  assertEqual(arriveeFamille(s).ok, false, 'pas de lits');
  // une maison de villageois (avec sa boîte aux lettres) : elle ne compte pas
  const v = testMaisonVillageois(s, 3);
  assert(v.ok, v.error);
  assertEqual(litsDuLogement(s), avant, 'la maison du villageois ne compte pas');
  maison(s, 2);
  assertEqual(litsManquants(s), Math.max(0, 3 - avant - 2), 'deux lits de plus');
  if (litsManquants(s) > 0) {
    assertEqual(arriveeFamille(s).ok, false, 'il en manque encore');
    maison(s, 3);
  }
  assertEqual([litsManquants(s), noterLits(s), bateauAnnonce(s)], [0, 'annonce', true], 'le bateau annoncé');
  assertEqual(arriveeFamille(s).ok, false, 'pas le jour même');
  const jour = s.day;
  s.day = jour + 1;
  const r = arriveeFamille(s);
  assert(r.ok, r.error);
  assertEqual(r.bateau, 'barque', 'sans port, une barque sur la plage');
  const m = s.famille.membres;
  assertEqual(
    m.map((x) => [x.enfant, x.prenom, x.perso]),
    [
      [false, s.famille.membres[0].prenom, s.famille.membres[0].perso],
      [false, a.prenom, a.perso],
      [true, e.prenom, e.perso],
    ],
    "le joueur, l'adulte, l'enfant",
  );
  assertEqual([familleArrivee(s), lettreFamille(s), litsManquants(s)], [true, false, null], 'arrivés');
  assertEqual(arriveeFamille(s).ok, false, 'une seule fois');
});

test('un lit repris avant le matin : le bateau attend de nouveau', () => {
  const s = auNiveau(seul());
  const [a] = famillePropose(s, 0);
  assert(choisirFamille(s, [a]).ok);
  const r = maison(s, 2);
  assertEqual(noterLits(s), 'annonce', 'annoncé');
  delete blocsPoses(s)[r.lits[0]];
  assertEqual([noterLits(s), bateauAnnonce(s)], ['annule', false], 'annulé');
  s.day += 1;
  assertEqual(arriveeFamille(s).ok, false, 'pas de bateau');
});
