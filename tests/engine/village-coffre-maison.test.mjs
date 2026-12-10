/* ==========================================================================
   Le coffre de la maison d'un villageois (docs/jeu.md F23, lot C ; js/engine/coffre-maison.js) :
   - la nuit, qui a une maison et pas de coffre achète au coffre commun les planches de la recette du coffre (de sa
     bourse, au prix de l'île : les pièces au déposant), le bâtit et le pose dans sa pièce, dans un coin qui laisse le
     passage ouvert ;
   - sans planches au coffre commun, sans de quoi les payer, sans maison : rien ;
   - ce coffre est à lui : le joueur n'y dépose ni n'y reprend, ne le ramasse pas, ses gestes n'y puisent pas ;
   - la sauvegarde : un villageois parti, son coffre revient au joueur.
   Lancer seul : node tests/run-tests.mjs village-coffre-maison.
   ========================================================================== */

import { addItem, arriverVillageois, auCommun, batirCoffreMaison, caseCoffreMaison, caseLibreDansMaison, casesCouvertes, replacerCoffresMalPoses, coffresDesMaisons, countItem, deposerAuCoffre, listeCoffres, matieresCoffreMaison, prixArtisan, proprietaireCoffre, reparerPartie, reprendreBloc, reprendreDuCoffre, runNight, testMaisonVillageois } from '../../js/engine/index.js';
import { maisonDe } from '../../js/engine/villageois.js';
import { assert, assertEqual, auCommunTest, boite, partie, test, poserPortEssai } from './aide.mjs';

// L'île de test : la place et le port, une maison et son villageois, la boîte pleine.
function ile() {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 80 });
  assert(testMaisonVillageois(s).ok, 'la maison');
  const r = arriverVillageois(s, { direct: true });
  assert(r.ok, 'il arrive');
  return { s, v: r.villageois };
}

test('il achète ses planches au coffre commun, bâtit son coffre et le pose dans sa maison', () => {
  const { s, v } = ile();
  assertEqual(matieresCoffreMaison(), { planche: 6 }, 'la recette du coffre');
  v.bourse = 1000;
  assertEqual(coffresDesMaisons(s), [], 'rien au coffre commun : pas de coffre');
  auCommunTest(s, 'planche', 6);
  v.bourse = 0;
  assertEqual(coffresDesMaisons(s), [], 'sans le sou : pas de coffre');
  v.bourse = 1000;
  const pieces = s.pieces;
  assertEqual(coffresDesMaisons(s), [v.id], 'il le bâtit');
  const t = caseCoffreMaison(s, v.id), m = maisonDe(s, v);
  assert(t !== null && m.piece.cases.includes(t), 'dans sa pièce');
  assert(!m.piece.paillasses.includes(t) && !m.piece.portes.includes(t), 'ni sur son lit ni sur la porte');
  assertEqual([s.blocs[t], proprietaireCoffre(s, t)], ['coffre', v.id], 'un coffre, à lui');
  const prix = 6 * prixArtisan('planche');
  assertEqual([auCommun(s, 'planche'), 1000 - v.bourse, s.pieces - pieces], [0, prix, prix], 'les planches payées au joueur, qui les a déposées');
  assertEqual(v.avis.includes('coffre_maison'), true, 'la page le dira');
  assert(!batirCoffreMaison(s, v).ok, 'un seul coffre');
});

test('son coffre est à lui : le joueur n\'y touche pas, ses gestes n\'y puisent pas', () => {
  const { s, v } = ile();
  auCommunTest(s, 'planche', 6);
  v.bourse = 1000;
  assert(batirCoffreMaison(s, v).ok);
  const t = caseCoffreMaison(s, v.id);
  assert(!listeCoffres(s).some((k) => k.case === t) && listeCoffres(s, true).some((k) => k.case === t), 'pas parmi les coffres du joueur');
  s.coffres[t].items.pomme = [{ qty: 3, fresh: 99, origin: 'achat' }];
  assertEqual(countItem(s, 'pomme'), 0, 'ce qu\'il y range ne compte pas pour le joueur');
  addItem(s, 'tomate', 2);
  assert(/villageois/.test(deposerAuCoffre(s, t, 'tomate', 1).error), 'on n\'y dépose pas');
  assert(/villageois/.test(reprendreDuCoffre(s, t, 'pomme', 1).error), 'on n\'y reprend pas');
  assert(/villageois/.test(reprendreBloc(s, t).error), 'on ne le ramasse pas');
  assertEqual(s.blocs[t], 'coffre');
});

test('la nuit le fait ; parti de l\'île, son coffre revient au joueur', () => {
  const { s, v } = ile();
  auCommunTest(s, 'planche', 6);
  v.bourse = 1000;
  runNight(s);
  const t = caseCoffreMaison(s, v.id);
  assert(t !== null, 'bâti la nuit');
  s.villageois = s.villageois.filter((x) => x.id !== v.id);
  const u = reparerPartie(s);
  const w = u && u.coffres ? u : s;
  assertEqual(proprietaireCoffre(w, t), null, 'au joueur');
});

test('jamais sur une case couverte par un meuble (le pied d\'un lit) ; un coffre mal posé est déplacé la nuit', () => {
  const { s, v } = ile();
  const m = maisonDe(s, v);
  // une table basse (deux cases) dans la pièce : sa deuxième case n'a pas de bloc à elle
  const dans = new Set(m.piece.cases);
  const a = m.piece.cases.find((t) => s.blocs[t] === undefined && s.blocs[t + 1] === undefined && dans.has(t + 1) && !m.piece.paillasses.includes(t));
  assert(a !== undefined, 'deux cases libres côte à côte');
  s.blocs[a] = 'meuble_table_basse';
  assert(casesCouvertes(s).has(a + 1), 'la table couvre la case voisine');
  assert(caseLibreDansMaison(s, m) !== a + 1, 'pas sous la table');
  // un coffre posé là autrefois : la nuit le déplace, avec son contenu
  s.blocs[a + 1] = 'coffre';
  s.coffres = { ...(s.coffres || {}), [a + 1]: { items: { pomme: [{ qty: 2, fresh: 9, origin: 'achat' }] }, niveau: 1, a: v.id } };
  assertEqual(replacerCoffresMalPoses(s), 1, 'un coffre déplacé');
  const t = caseCoffreMaison(s, v.id);
  assert(t !== null && t !== a + 1 && !casesCouvertes(s).has(t), 'sur une case libre');
  assertEqual([s.blocs[a + 1], s.coffres[a + 1], s.coffres[t].items.pomme[0].qty], [undefined, undefined, 2], 'avec ce qu\'il gardait');
});
