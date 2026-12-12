/* ==========================================================================
   Tests du moteur : la banque de graines (js/engine/ile/banque.js ; docs/jeu.md 9.6, F25). Elle ne vend rien : le
   joueur y dépose une semence de chaque espèce, en collections ; une collection complète donne de l'XP, du bonheur
   aux villageois et une ligne de chronique ; une espèce perdue, elle en rend quelques semences, pas trop souvent.
   Lancer seul : node tests/engine/ile-banque.test.mjs
   ========================================================================== */

import {
  collections,
  deposerALaBanque,
  refusDeposer,
  refusRendre,
  rendreDeLaBanque,
  semencesParCollection,
} from '../../js/engine/ile/banque.js';
import { economie } from '../../js/engine/ile/economie.js';
import { chroniqueDe } from '../../js/engine/chronique.js';
import {
  addItem,
  arriverVillageois,
  countItem,
  DATA,
  executerCommande,
  testMaisonVillageois,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, poserPortEssai, test } from './aide.mjs';

const BQ = DATA.ILE.PROJETS.banque_graines.banque;

// Une île où la banque est bâtie (ou pas).
function ile(batie = true) {
  const s = partie(1);
  poserPortEssai(s);
  if (batie)
    economie(s).faits = [
      { sorte: 'mairie', jour: 1 },
      { sorte: 'banque_graines', jour: 1 },
    ];
  return s;
}

test('les collections : chaque semence de l’île dans une seule, le potager a ses graines', () => {
  const par = semencesParCollection();
  assertEqual(Object.keys(par), ['arbres', 'fruitiers', 'buissons', 'fleurs', 'herbes', 'champignons', 'potager']);
  const toutes = Object.values(par).flat();
  assertEqual(new Set(toutes).size, toutes.length, 'pas de semence dans deux collections');
  for (const o of ['gland', 'graine_carotte', 'graine_coquelicot', 'spores_champignon']) assert(toutes.includes(o), o);
  for (const o of toutes) assert(DATA.OBJETS[o], o);
});

test('déposer : une semence, une fois ; la banque la garde ; pas bâtie, rien', () => {
  const s = ile(false);
  addItem(s, 'gland', 3);
  assertEqual(refusDeposer(s, 'gland'), "La banque de graines n'est pas encore bâtie.");
  const t = ile();
  addItem(t, 'gland', 3);
  const r = executerCommande(t, { type: 'banque.deposer', args: { objet: 'gland' } });
  assert(r.ok, r.error);
  assertEqual([r.collection, r.complete, countItem(t, 'gland')], ['arbres', false, 2]);
  assertEqual(refusDeposer(t, 'gland'), 'Gland : déjà à la banque.');
  assertEqual(refusDeposer(t, 'bois'), "Ce n'est pas une semence de l'île.");
  assert(refusDeposer(t, 'pomme_de_pin').startsWith('Il te faut une semence'), 'sans semence en main');
  assertEqual(collections(t).find((c) => c.id === 'arbres').deposees, 1);
});

test('une collection complète : de l’XP, du bonheur aux villageois, la chronique', () => {
  const s = ile();
  assert(testMaisonVillageois(s).ok, 'la maison');
  const v = arriverVillageois(s, { direct: true }).villageois;
  v.bonheur = 50;
  const xp = s.progression.xp;
  const herbes = semencesParCollection().herbes;
  for (const o of herbes) addItem(s, o, 1);
  let r = null;
  for (const o of herbes) r = deposerALaBanque(s, o);
  assert(r.ok && r.complete, 'la dernière semence complète la collection');
  assert(s.progression.xp - xp >= BQ.xp, "l'XP");
  assertEqual(v.bonheur, 50 + BQ.bonheur, 'le bonheur');
  assert(
    chroniqueDe(s).lignes.some((l) => l.type === 'collection'),
    'la chronique',
  );
  assertEqual(s.banque.completes, ['herbes']);
});

test('reprendre : une espèce perdue seulement, puis une attente', () => {
  const s = ile();
  s.inventaire = {};
  s.coffres = {};
  addItem(s, 'graine_carotte', 1);
  assert(refusRendre(s, 'graine_carotte').startsWith("La banque n'a pas"), 'pas déposée');
  assert(deposerALaBanque(s, 'graine_carotte').ok);
  assertEqual(countItem(s, 'graine_carotte'), 0);
  const r = rendreDeLaBanque(s, 'graine_carotte');
  assert(r.ok, r.error);
  assertEqual(countItem(s, 'graine_carotte'), BQ.rendre);
  assert(refusRendre(s, 'graine_carotte').startsWith('Tu as encore'), 'on en a');
  s.inventaire = {};
  assert(refusRendre(s, 'graine_carotte').startsWith('La banque en a rendu il y a peu'), "l'attente");
  s.day += BQ.attente;
  assertEqual(refusRendre(s, 'graine_carotte'), null);
});
