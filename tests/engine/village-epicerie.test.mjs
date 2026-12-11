/* ==========================================================================
   Tests de F18, l'épicerie, sixième commerce (docs/jeu.md ; js/engine/artisans.js, data/village.json
   ARTISANS.COMMERCES.epicerie).
   - la sorte sur le socle : son établi, son enseigne, la cueillette, son nom ; le sucre et les épices ne viennent
     plus du bac ;
   - l'étal a toujours le sucre et les épices (TOUJOURS) : en vente dès l'ouverture, sans lot ni stock, au prix de
     l'île ; le joueur les achète, l'épicier encaisse (une vente taxée : economie.revenus) ;
   - ses recettes : l'huile, le bocal de légumes (4 de la sorte que le coffre a le plus), la crème de marrons (le sucre
     de son étal) ; à façon, le joueur apporte la matière, pas le sucre ;
   - le boulanger achète son sucre à l'épicier, pas au coffre ; un villageois sans provisions y achète un bocal.
   Lancer seul : node tests/run-tests.mjs village-epicerie
   ========================================================================== */

import { acheterAuCommerce, acheterAuComptoir, achatsCommercesDuJour, addItem, arriverVillageois, auCommun, commanderAuCommerce, countItem, DATA, enVenteAuCommerce, entreesDuLot, etatCommerce, lotCommerce, ouvrirCommerce, prixArtisan, recettesDe, tacheDef, testMaisonVillageois } from '../../js/engine/index.js';
import { ajouterAmitie } from '../../js/engine/amitie.js';
import { economie } from '../../js/engine/ile/economie.js';
import { testLocalCommerce } from '../../js/engine/testmode.js';
import { existsSync } from 'node:fs';
import { assert, assertEqual, auCoffrePres, auCommunTest, boite, partie, test, poserPortEssai } from './aide.mjs';

const AR = DATA.ARTISANS;
const SEUIL = DATA.AMITIE.ECHELLE.PALIERS[AR.AMITIE];

function ile(n = 2, port = 1, seed = 1) {
  const s = partie(seed);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  s.port = { ...(s.port || {}), niveau: port };
  const V = [];
  for (let k = 0; k < n; k++) {
    assert(testMaisonVillageois(s).ok, `la maison ${k + 1}`);
    V.push(arriverVillageois(s, { direct: true }).villageois);
  }
  return { s, V };
}

function ouvrir(s, v, sorte, palier = AR.AMITIE) {
  v.envies = { ...(v.envies || {}), [sorte]: s.day };
  ajouterAmitie(s, v.id, DATA.AMITIE.ECHELLE.PALIERS[palier]);
  assert(testLocalCommerce(s, sorte, true).ok, `le local de ${sorte}`);
  const r = ouvrirCommerce(s, v.id, sorte);
  assert(r.ok, `${sorte} ouverte : ${r.error || ''}`);
  return r.commerce;
}

const revenus = (s) => economie(s).revenus;

test('l\'épicerie sur le socle : son établi, son enseigne, la cueillette, son nom ; le bac n\'importe plus le sucre ni les épices', () => {
  const d = AR.COMMERCES.epicerie, B = DATA.ATELIER.BLOCS;
  assert(d && B[d.etabli].commerce === 'epicerie' && B[d.enseigne].enseigneCommerce === 'epicerie', 'ses blocs');
  assert(DATA.ATELIER.RECETTES[d.etabli] && DATA.ATELIER.RECETTES[d.enseigne], 'à l\'Atelier');
  assert(DATA.ATELIER.CATEGORIES.commerces.blocs.includes(d.etabli) && DATA.ATELIER.CATEGORIES.commerces.blocs.includes(d.enseigne), 'la catégorie « Commerces »');
  assertEqual([d.tache, tacheDef('epicerie').lieu, AR.AMITIE, AR.JOURS], ['cueillette', 'commerce', 2, 10]);
  assert(DATA.VILLAGE.NOMS.COMMERCES.epicerie, 'son nom');
  for (const k of [d.etabli, d.enseigne]) assert(existsSync(new URL(`../../assets/meuble_${k}.png`, import.meta.url)), `le dessin de ${k}`);
  const importes = DATA.PORT.IMPORT.RANGS.flat().map((x) => x.objet);
  assert(!importes.includes('sucre') && !importes.includes('epices') && importes.includes('cacao'), 'le bac ne les livre plus');
  assertEqual(recettesDe('epicerie').map((r) => r.sortie), ['huile', 'bocal_legumes', 'creme_marrons']);
});

test('dès l\'ouverture, son étal a toujours le sucre (2) et les épices (3) : le joueur en achète, l\'épicier encaisse, la vente est taxée', () => {
  const { s, V: [v] } = ile(1);
  const c = ouvrir(s, v, 'epicerie');
  const E = enVenteAuCommerce(s, c);
  assertEqual(E.slice(0, 2).map((x) => [x.objet, x.prix, x.toujours]), [['sucre', 2, true], ['epices', 3, true]]);
  assertEqual(c.stock, {}, 'ni lot ni stock');
  s.pieces = 100;
  v.bourse = 0;
  const avant = revenus(s).villageois[v.id] || 0;
  const r = acheterAuCommerce(s, c.id, 'sucre', 30);
  assert(r.ok && r.prix === 60, 'trente sucres');
  assertEqual([countItem(s, 'sucre'), s.pieces, v.bourse, revenus(s).villageois[v.id] - avant], [30, 40, 60, 60]);
  assert(acheterAuCommerce(s, c.id, 'epices', 1).ok && enVenteAuCommerce(s, c)[1].toujours, 'toujours là');
  assertEqual(etatCommerce(s, c.id).enVente[0].objet, 'sucre');
});

test('ses recettes : l\'huile, le bocal du légume le plus abondant, la crème de marrons au sucre de son étal', () => {
  const { s, V: [v] } = ile(1);
  const c = ouvrir(s, v, 'epicerie', 3);
  v.bourse = 500;
  auCommunTest(s, 'graine_tournesol', 3 * AR.STOCK);
  for (let k = 0; k < AR.STOCK; k++) assertEqual(lotCommerce(s, v).lot.recette, 'huile');
  assertEqual(c.stock.huile, AR.STOCK);
  // (le bocal : 4 de la sorte que le coffre commun a le plus)
  auCommunTest(s, 'carotte', 6);
  auCommunTest(s, 'courgette', 9);
  const r = recettesDe('epicerie').find((x) => x.id === 'bocal_legumes');
  assertEqual(entreesDuLot(s, c, r), { courgette: 4 });
  const avant = s.pieces;
  const b = lotCommerce(s, v);
  assertEqual([b.lot.recette, c.stock.bocal_legumes, auCommun(s, 'courgette'), auCommun(s, 'carotte')], ['bocal_legumes', 1, 5, 6]);
  assertEqual(s.pieces - avant, 4 * prixArtisan('courgette'), 'les courgettes payées au joueur, qui les a déposées');
  // (la crème : quatre châtaignes du coffre commun, le sucre de son étal, rien de plus)
  c.stock.bocal_legumes = 3;
  auCommunTest(s, 'chataigne', 4);
  const p = s.pieces;
  const m = lotCommerce(s, v);
  assertEqual([m.lot.recette, c.stock.creme_marrons, s.pieces - p, countItem(s, 'sucre')], ['creme_marrons', 1, 4 * prixArtisan('chataigne'), 0]);
  // (à façon : le joueur dépose ses châtaignes au coffre du commerce, pas le sucre)
  s.pieces = 100;
  auCoffrePres(s, c, 'chataigne', 4);
  const f = commanderAuCommerce(s, c.id, 'creme_marrons', { facon: true });
  assert(f.ok, f.error);
  assertEqual(countItem(s, 'sucre'), 0);
});

test('le boulanger achète son sucre et ses épices à l\'épicier, pas au coffre ; un villageois sans provisions y achète un bocal', () => {
  const { s, V: [v, w, x] } = ile(4, 2);
  const e = ouvrir(s, v, 'epicerie');
  const b = ouvrir(s, w, 'boulangerie', 4);
  auCommunTest(s, 'farine', 20);
  auCommunTest(s, 'myrtille', 10);
  addItem(s, 'sucre', 5);
  b.stock = { pain: 6, tarte_pommes: 2 };
  w.bourse = 100;
  v.bourse = 0;
  const avant = revenus(s).villageois[v.id] || 0;
  const r = lotCommerce(s, w);
  assertEqual(r.lot.recette, 'tarte_myrtilles');
  assertEqual([countItem(s, 'sucre'), v.bourse, revenus(s).villageois[v.id] - avant], [5, 2, 2], 'le sucre de l\'épicier, taxé');
  assertEqual(b.journal[b.journal.length - 1].chez, { sucre: 1 });
  assertEqual(b.journal[b.journal.length - 1].payeEtal, 2, 'ce qu\'il y a payé : les comptes du commerce');
  assertEqual(e.journal[e.journal.length - 1].ventes.villageois, 2);
  // (un villageois sans provisions : un bocal pour son repas)
  e.stock = { bocal_legumes: 2 };
  x.bourse = 60; x.gouts = {}; x.provisions = {};
  const a = achatsCommercesDuJour(s).get(x.id);
  assert(a && a.commerce === e.id && a.objet === 'bocal_legumes', 'il ira chercher un bocal');
  const q = acheterAuComptoir(s, x.id, e.id, 'bocal_legumes');
  assert(q.ok && q.pour === 'repas' && x.provisions.bocal_legumes === 1, 'pour son repas');
});
