/* ==========================================================================
   Tests du coffre de construction (docs/jeu.md § 7 ; js/engine/inventory.js, rangement.js, fantomes.js,
   js/engine/ile/projets.js).
   - un seul, fabriqué à l'Atelier, posé : sans limite ni niveau ;
   - il ne garde que les blocs à poser ; un bloc envoyé du sac à un autre coffre y va de lui-même ;
   - ce qu'il garde sert à tous les chantiers, sans distance : un plan bâti loin de lui ;
   - les blocs qu'un projet de la place donne y vont, s'il est posé.
   Lancer seul : node tests/run-tests.mjs coffre-construction.
   ========================================================================== */

import {
  addItem, batirFantome, casesDuCoffre, coffreConstruction, countItem, countSac, DATA, deposerAuCoffre,
  estBlocAPoser, fantomeStatus, poserBloc, poserFantome, poseStatus, porteeRayon, toutDeposer,
} from '../../js/engine/index.js';
import { avancerProjet } from '../../js/engine/ile/projets.js';
import { economie } from '../../js/engine/ile/economie.js';
import { assert, assertEqual, coffreTest, partie, test } from './aide.mjs';

const W = DATA.ILE.TAILLE;
// Une case libre où le coffre de construction se pose, à partir de `de`.
function caseLibre(s, de = W * 30) {
  for (let i = de; i < W * W; i++) if (poseStatus(s, 'coffre_construction', i).ok) return i;
  return null;
}
// La partie de test, l'Atelier bâti, le coffre de construction posé ; `k` : un coffre ordinaire.
function chantier() {
  const s = partie();
  s.atelier = { construit: true, niveau: 1 };
  for (const o of ['pierre', 'mur_pierre', 'planche']) if (countItem(s, o)) addItem(s, o, -countItem(s, o));
  addItem(s, 'coffre_construction', 1);
  const c = caseLibre(s);
  assert(c !== null, 'une case où le poser');
  assert(poserBloc(s, 'coffre_construction', c).ok, 'posé');
  return { s, c, k: Object.keys(s.coffres).map(Number).find((t) => !s.coffres[t].construction) };
}

test('les blocs à poser : murs, portes, meubles ; pas les matières, ni les graines, ni le coffre de construction', () => {
  for (const o of ['mur_pierre', 'porte', 'meuble_chaise', 'coffre']) assert(estBlocAPoser(o), o);
  for (const o of ['planche', 'pierre', 'gland', 'ble', 'coffre_construction']) assert(!estBlocAPoser(o), o);
});

test('un seul, posé : sans limite ni niveau', () => {
  const { s, c } = chantier();
  assert(s.coffres[c] && s.coffres[c].construction, 'un coffre marqué « construction »');
  assertEqual(coffreConstruction(s).case, c);
  assertEqual(casesDuCoffre(s, c), Infinity);
  addItem(s, 'coffre_construction', 1);
  assert(!poseStatus(s, 'coffre_construction', caseLibre(s, c + 5)).ok, 'pas un second');
  addItem(s, 'mur_pierre', 900);
  const r = deposerAuCoffre(s, c, 'mur_pierre', 900);
  assert(r.ok, r.error);
  assertEqual(r.reste, 0, 'tout y tient');
});

test('il ne garde que les blocs ; un bloc envoyé à un autre coffre y va de lui-même', () => {
  const { s, c, k } = chantier();
  addItem(s, 'planche', 5);
  addItem(s, 'mur_pierre', 4);
  assert(!deposerAuCoffre(s, c, 'planche', 5).ok, 'pas de planches au coffre de construction');
  const r = deposerAuCoffre(s, k, 'mur_pierre', 4);
  assert(r.ok, r.error);
  assertEqual(r.construction, c, 'arrivé au coffre de construction');
  assertEqual(countSac(s, 'mur_pierre'), 0);
  assert(!s.coffres[k].items.mur_pierre || !s.coffres[k].items.mur_pierre.length, 'pas dans le coffre ordinaire');
  // tout déposer : les matières au coffre, les blocs au coffre de construction
  addItem(s, 'mur_bois', 3);
  const t = toutDeposer(s, k);
  assert(t.ok, t.error);
  assertEqual(t.items.planche, 5);
  assertEqual(t.construction.mur_bois, 3);
  // au coffre de construction même : les blocs seulement, le reste reste au sac
  addItem(s, 'pierre', 2);
  addItem(s, 'porte', 1);
  const u = toutDeposer(s, c);
  assert(u.ok, u.error);
  assertEqual(u.items, { porte: 1 });
  assertEqual(countSac(s, 'pierre'), 2);
});

test('il sert à tous les chantiers, sans distance : un plan loin de lui se bâtit avec ses blocs', () => {
  const { s, c } = chantier();
  let t = null;
  for (let i = c + (porteeRayon() + 20) * W; i < W * W && t === null; i++) if (fantomeStatus(s, 'mur_pierre', i).ok) t = i;
  assert(t !== null, 'une case loin du coffre');
  // (un coffre ordinaire à côté du coffre de construction : ses blocs ne comptent pas, il est trop loin)
  coffreTest(s, c + 2);
  s.coffres[c + 2].items.mur_pierre = [{ qty: 1 }];
  poserFantome(s, 'mur_pierre', t);
  assert(!batirFantome(s, t).ok, 'le coffre ordinaire est trop loin');
  s.coffres[c].items.mur_pierre = [{ qty: 1 }];
  const r = batirFantome(s, t);
  assert(r.ok, r.error);
  assertEqual(s.blocs[t], 'mur_pierre');
  assertEqual(countItem(s, 'mur_pierre'), 1, 'le mur pris au coffre de construction');
  assert(!s.coffres[c].items.mur_pierre || !s.coffres[c].items.mur_pierre.some((l) => l.qty > 0));
});

test('les blocs d\'un projet de la place vont au coffre de construction, s\'il est posé', () => {
  const { s, c } = chantier();
  const P = DATA.ILE.PROJETS, id = Object.keys(P).find((x) => P[x].blocs && Object.keys(P[x].blocs).length);
  economie(s).bourse = 1e9;
  economie(s).projet = { sorte: id, jour: s.day, paye: false };
  const r = avancerProjet(s);
  assert(r && r.paye, 'le projet payé');
  const [b, n] = Object.entries(P[id].blocs)[0];
  const o = DATA.ATELIER.BLOCS[b] ? DATA.ATELIER.BLOCS[b].objet : b;
  assertEqual(countSac(s, o), 0, 'rien au sac');
  assert(s.coffres[c].items[o].reduce((a, l) => a + l.qty, 0) >= n, 'au coffre de construction');
});
