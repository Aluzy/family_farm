/* ==========================================================================
   Tests du plan fantôme (F23 lot E ; js/engine/fantomes.js, la tâche « Bâtir » de js/engine/taches.js).
   - ce qui se pose en plan (un bloc qui se fabrique à l'Atelier, l'Atelier bâti ; pas un meuble), la case prise ;
   - le joueur le bâtit : le bloc, sinon sa recette, du sac et des coffres à portée du plan ; sinon le plan reste ;
   - le villageois à la tâche « Bâtir » le bâtit avec les coffres proches, jamais le sac du joueur ;
   - les commandes (poser, retirer, leurs inverses ; bâtir) ; la partie relue oublie les plans illisibles.
   Lancer seul : node tests/run-tests.mjs fantomes.
   ========================================================================== */

import { addItem, arriverVillageois, attribuer, batirFantome, besoinsFantome, blocAt, countItem, DATA, executerCommande, fantomeAt, fantomeStatus, porteeRayon, poseStatus, poserFantome, postesDe, reparerPartie, retirerFantome, tachesDuPoste, tachesNuit, testMaisonVillageois } from '../../js/engine/index.js';
import { assert, assertEqual, coffreTest, partie, test } from './aide.mjs';

// La partie de test, l'Atelier bâti, sans pierre ni bloc de mur en main ; `t` : une case où un mur se pose en plan,
// avec un coffre à deux cases de là (`k`).
function chantier() {
  const s = partie();
  s.atelier = { construit: true, niveau: 1 };
  for (const o of ['pierre', 'mur_pierre']) if (countItem(s, o)) addItem(s, o, -countItem(s, o));
  const W = DATA.ILE.TAILLE;
  let t = null;
  for (let i = W * 20; i < W * W && t === null; i++) if (fantomeStatus(s, 'mur_pierre', i).ok && fantomeStatus(s, 'mur_pierre', i + 2).ok) t = i;
  assert(t !== null, 'une case où bâtir');
  const k = coffreTest(s, t + 2);
  return { s, t, k, W };
}
const auCoffre = (s, k, o, n) => { s.coffres[k].items[o] = [{ qty: n }]; };

test('ce qui se pose en plan : un bloc qui se fabrique à l\'Atelier, sur une case libre ; la case est prise', () => {
  const { s, t } = chantier();
  assert(!poseStatus(s, 'mur_pierre', t).ok, 'sans mur en main, la pose ordinaire est refusée');
  assert(fantomeStatus(s, 'mur_pierre', t).ok, 'le plan, oui');
  assert(!fantomeStatus(s, 'coffre', t).ok, 'pas un coffre');
  const meuble = Object.keys(DATA.ATELIER.BLOCS).find((x) => DATA.ATELIER.BLOCS[x].meuble);
  assert(!fantomeStatus(s, meuble, t).ok, 'pas un meuble');
  const sans = JSON.parse(JSON.stringify(s));
  sans.atelier = { construit: false };
  assert(/Atelier/.test(fantomeStatus(sans, 'mur_pierre', t).raison), 'l\'Atelier d\'abord');
  assert(poserFantome(s, 'mur_pierre', t).ok);
  assertEqual(fantomeAt(s, t), { sorte: 'mur_pierre' }, 'le plan posé');
  assert(!fantomeStatus(s, 'mur_pierre', t).ok, 'pas deux plans sur la case');
  addItem(s, 'mur_bois', 1);
  assert(/plan/.test(poseStatus(s, 'mur_bois', t).raison), 'rien d\'autre ne s\'y pose');
  assertEqual(retirerFantome(s, t), { ok: true, sorte: 'mur_pierre', case: t, sens: 0 }, 'retiré, sans rien coûter');
  assert(!fantomeAt(s, t));
});

test('le joueur le bâtit : le bloc, sinon sa recette, de son sac et des coffres à portée du plan ; sinon il reste', () => {
  const { s, t, k } = chantier();
  const R = DATA.ATELIER.RECETTES.mur_pierre.entrees;
  poserFantome(s, 'mur_pierre', t);
  const r0 = batirFantome(s, t);
  assert(!r0.ok && /il manque/.test(r0.error), 'rien sous la main : le plan reste');
  assert(fantomeAt(s, t));
  // (des pierres dans un coffre loin du plan : elles ne comptent pas)
  const loin = coffreTest(s, t + (porteeRayon() + 3) * DATA.ILE.TAILLE);
  auCoffre(s, loin, 'pierre', 20);
  assert(!besoinsFantome(s, t).ok, 'le coffre loin ne compte pas');
  // (dans le coffre à côté : fabriqué sur place et posé)
  auCoffre(s, k, 'pierre', R.pierre);
  const r = batirFantome(s, t);
  assert(r.ok && r.fabrique, 'bâti, fabriqué sur place');
  assertEqual([blocAt(s, t), fantomeAt(s, t), countItem(s, 'pierre'), countItem(s, 'mur_pierre')], ['mur_pierre', null, 20, 0], 'les pierres du coffre proche prises, le bloc posé');
  // (le bloc lui-même dans le sac : posé tel quel)
  poserFantome(s, 'mur_pierre', t + 1);
  addItem(s, 'mur_pierre', 1);
  const r2 = batirFantome(s, t + 1);
  assert(r2.ok && !r2.fabrique, 'le bloc du sac');
  assertEqual(countItem(s, 'mur_pierre'), 0);
});

test('les commandes : poser un plan, le retirer (et l\'annuler), le bâtir', () => {
  const { s, t, k } = chantier();
  const p = executerCommande(s, { type: 'fantome.poser', args: { sorte: 'mur_pierre', case: t } });
  assert(p.ok && p.inverses.length === 1);
  const r = executerCommande(s, p.inverses[0]);
  assert(r.ok && !fantomeAt(s, t), 'annulé : retiré');
  assert(executerCommande(s, r.inverses[0]).ok && fantomeAt(s, t), 'remis');
  assert(!executerCommande(s, { type: 'fantome.retirer', args: { case: t, attendu: 'mur_bois' } }).ok, 'pas le plan attendu : rien');
  auCoffre(s, k, 'pierre', 10);
  assert(executerCommande(s, { type: 'fantome.batir', args: { case: t } }).ok);
  assertEqual(blocAt(s, t), 'mur_pierre');
});

test('la tâche « Bâtir » : un poste à côté du plan, il le bâtit avec les coffres proches, jamais le sac du joueur', () => {
  const { s, t, k, W } = chantier();
  assert(testMaisonVillageois(s).ok);
  const v = arriverVillageois(s, { direct: true }).villageois;
  assert(attribuer(s, v.id, 'batir').ok);
  assertEqual(postesDe(s, 'batir', v), [], 'sans plan : pas de poste');
  poserFantome(s, 'mur_pierre', t);
  poserFantome(s, 'mur_pierre', t + W);
  assert(postesDe(s, 'batir', v).length >= 1, 'un poste à côté du plan');
  assert(tachesDuPoste(s, t).includes('batir'), 'l\'appui long sur le plan propose « Bâtir »');
  addItem(s, 'pierre', 50);
  auCoffre(s, k, 'pierre', DATA.ATELIER.RECETTES.mur_pierre.entrees.pierre);
  tachesNuit(s);
  assertEqual([blocAt(s, t) || blocAt(s, t + W), countItem(s, 'pierre')], ['mur_pierre', 50], 'un plan bâti avec les pierres du coffre ; celles du sac du joueur sont restées');
  assertEqual(Object.keys(s.fantomes).length, 1, 'l\'autre attend ses pierres');
});

test('la partie relue oublie les plans d\'une sorte inconnue ou sur une case bâtie', () => {
  const { s, t } = chantier();
  poserFantome(s, 'mur_pierre', t);
  s.fantomes[t + 1] = { sorte: 'inconnu' };
  s.fantomes[t + 2] = { sorte: 'mur_pierre' };   // (le coffre de chantier() est là)
  reparerPartie(s);
  assertEqual(Object.keys(s.fantomes).map(Number), [t]);
});
