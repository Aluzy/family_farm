/* ==========================================================================
   Les livres et la bibliothèque (docs/jeu.md § 10 ; data/items.json BIBLIOTHEQUE ; js/engine/bibliotheque.js) :
   - un livre par catégorie de l'encyclopédie, fabriqué à l'Atelier avec du papier ; la bibliothèque étroite aussi ;
   - la commande bibliotheque.ranger range un exemplaire de chaque livre du sac (pas deux fois le même), et rien sans
     bibliothèque posée ;
   - une partie d'avant (sans state.bibliotheque) n'a rien de rangé.
   Lancer seul : node tests/run-tests.mjs bibliotheque.
   ========================================================================== */

import {
  CATEGORIES,
  countItem,
  DATA,
  executerCommande,
  livreRange,
  livresDuJeu,
  livresRanges,
  rangerLivres,
} from '../../js/engine/index.js';
import { craft } from '../../js/engine/atelier.js';
import { assert, assertEqual, partie, setInv, test } from './aide.mjs';

const CASE = DATA.ILE.TAILLE + 3;
const avecBibliotheque = (s, sorte = 'meuble_bibliotheque') => {
  if (!s.blocs || typeof s.blocs !== 'object') s.blocs = {};
  s.blocs[CASE] = sorte;
  return s;
};
let n = 0;
const ranger = (s) => executerCommande(s, { id: `t${++n}`, type: 'bibliotheque.ranger', args: {} });

test("un livre par catégorie de l'encyclopédie, chacun fait de papier à l'Atelier", () => {
  const L = livresDuJeu();
  assertEqual(
    L.map((l) => l.categorie),
    CATEGORIES.map((c) => c.id),
  );
  const icones = new Set();
  for (const l of L) {
    const o = DATA.OBJETS[l.objet],
      r = DATA.ATELIER.RECETTES[l.objet];
    assert(o && o.livre === l.categorie, `${l.objet} : l'objet dit sa catégorie`);
    assert(r && r.entrees.papier > 0 && r.sortie[l.objet] === 1, `${l.objet} : sa recette à l'Atelier (du papier)`);
    icones.add(o.icone);
  }
  assertEqual(icones.size, L.length, 'chaque livre a son icône');
  const b = DATA.ATELIER.RECETTES.meuble_bibliotheque;
  assert(b && b.sortie.meuble_bibliotheque === 1, "la bibliothèque étroite se fabrique à l'Atelier");
});

test('fabriquer un livre prend son papier', () => {
  const s = partie();
  s.blocs[s.monde.ici] = 'atelier';
  s.atelier = { construit: true, niveau: DATA.ATELIER.NIVEAU };
  setInv(s, { papier: 3 });
  const r = craft(s, 'livre_cultures');
  assert(r.ok, r.error);
  assertEqual(countItem(s, 'livre_cultures'), 1);
  assertEqual(countItem(s, 'papier'), 0);
});

test('ranger : un exemplaire de chaque livre du sac, une seule fois', () => {
  const s = avecBibliotheque(partie());
  assertEqual(livresRanges(s), [], 'une partie neuve : rien de rangé');
  setInv(s, { livre_cultures: 2, livre_poissons: 1, papier: 4 });
  const r = ranger(s);
  assert(r.ok, r.error);
  assertEqual(r.livres, ['cultures', 'poissons'], "dans l'ordre des catégories");
  assert(livreRange(s, 'cultures') && livreRange(s, 'poissons') && !livreRange(s, 'recettes'));
  assertEqual(countItem(s, 'livre_cultures'), 1, 'le second exemplaire reste dans le sac');
  assertEqual(countItem(s, 'livre_poissons'), 0);
  assertEqual(countItem(s, 'papier'), 4, 'le reste du sac ne bouge pas');
  const r2 = ranger(s);
  assert(r2.ok);
  assertEqual(r2.livres, [], 'déjà rangé : rien de plus');
  assertEqual(countItem(s, 'livre_cultures'), 1);
  setInv(s, { livre_recettes: 1 });
  assertEqual(rangerLivres(s), ['recettes']);
  assertEqual(livresRanges(s), ['cultures', 'poissons', 'recettes'], 'les nouveaux à la suite');
});

test('sans bibliothèque posée, rien ne se range ; la vitrée en est une aussi', () => {
  const s = partie();
  setInv(s, { livre_port: 1 });
  const r = ranger(s);
  assert(!r.ok, 'refusé');
  assertEqual(countItem(s, 'livre_port'), 1);
  avecBibliotheque(s, 'meuble_bibliotheque_vitree');
  assert(ranger(s).ok);
  assert(livreRange(s, 'port'));
});

test("une partie d'avant, ou un état abîmé : rien de rangé, sans erreur", () => {
  for (const b of [undefined, null, 3, {}, { livres: 'x' }, { livres: ['licorne', 'port'] }]) {
    const s = partie();
    s.bibliotheque = b;
    const L = livresRanges(s);
    assert(Array.isArray(L) && L.every((c) => DATA.BIBLIOTHEQUE.LIVRES[c]), JSON.stringify(b));
  }
});
