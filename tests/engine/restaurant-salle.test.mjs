/* ==========================================================================
   Tests : la salle du restaurant (js/engine/blocs.js estSalleRestaurant, villageois-journee.js).
   - une pièce au comptoir sans établi prend des tables, des sièges, une cuisinière et un four, la boîte à nourriture et
     le réfrigérateur (qui y servent) ; pas de couchage ;
   - un établi de commerce n'y entre plus, une fois des tables posées ;
   - le restaurant bâti, les villageois y mangent : ses tables d'abord.
   Lancer seul : node --test tests/engine/restaurant-salle.test.mjs.
   ========================================================================== */

import {
  addItem,
  arriverVillageois,
  DATA,
  designerGardeManger,
  journeeDuVillage,
  lieuxDuVillage,
  poserBloc,
  poseStatus,
  testCoinLibre,
  testMaisonVillageois,
  testSetLevel,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

// Une pièce close de 9 × 6 cases (murs compris) en pierre, la porte au milieu du bas : at(x, y).
function salle(s) {
  const W = DATA.ILE.TAILLE,
    c0 = testCoinLibre(s, 11, 8);
  assert(c0 !== null, 'un coin libre');
  const at = (x, y) => c0 + W + 1 + y * W + x;
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 9; x++) if (y === 0 || x === 0 || y === 5 || x === 8) s.blocs[at(x, y)] = 'mur_pierre';
  s.blocs[at(4, 5)] = 'porte';
  return at;
}
const poser = (s, sorte, t) => {
  addItem(s, DATA.ATELIER.BLOCS[sorte].objet, 1);
  const r = poserBloc(s, sorte, t);
  assert(r.ok, `${sorte} : ${r.raison || r.error}`);
};

function restaurant() {
  const s = partie();
  assert(testMaisonVillageois(s).ok);
  const v = arriverVillageois(s, { direct: true }).villageois;
  const at = salle(s);
  poser(s, 'comptoir', at(1, 1));
  poser(s, 'meuble_table', at(3, 3));
  poser(s, 'meuble_chaise', at(2, 3));
  poser(s, 'meuble_chaise', at(6, 3));
  poser(s, 'cuisiniere', at(7, 1));
  return { s, v, at };
}

test('la salle du restaurant : tables, sièges et cuisinière près du comptoir ; ni couchage ni établi', () => {
  const { s, at } = restaurant();
  addItem(s, DATA.ATELIER.BLOCS.paillasse.objet, 1);
  assert(!poseStatus(s, 'paillasse', at(1, 4)).ok, 'pas de couchage');
  const etabli = Object.keys(DATA.ATELIER.BLOCS).find((b) => DATA.ATELIER.BLOCS[b].commerce);
  addItem(s, DATA.ATELIER.BLOCS[etabli].objet, 1);
  const r = poseStatus(s, etabli, at(1, 4));
  assert(!r.ok && /restaurant/.test(r.raison), `pas d'établi : ${r.raison}`);
});

test('la salle du restaurant prend la boîte à nourriture et le réfrigérateur, qui y servent', () => {
  const { s, at } = restaurant();
  poser(s, 'boite_nourriture', at(1, 3));
  assertEqual(designerGardeManger(s, true, 'boite').ok, true, 'la boîte de la salle devient le garde-manger commun');
  testSetLevel(s, 8); // (le réfrigérateur se pose au niveau 8)
  poser(s, 'refrigerateur', at(7, 3));
  assert(s.frigo.construit, 'le réfrigérateur posé dans la salle sert');
  // (la boîte commune reste : le village y mange, la famille au réfrigérateur ; repas.js rangerBoite)
  assertEqual(s.blocs[at(1, 3)], 'boite_nourriture', 'la boîte commune reste dans la salle');
  assertEqual(
    designerGardeManger(s, true, 'frigo').ok,
    true,
    'le réfrigérateur de la salle peut devenir le garde-manger',
  );
  // (la salle reste celle du restaurant : un établi n'y entre toujours pas)
  const etabli = Object.keys(DATA.ATELIER.BLOCS).find((b) => DATA.ATELIER.BLOCS[b].commerce);
  addItem(s, DATA.ATELIER.BLOCS[etabli].objet, 1);
  assert(!poseStatus(s, etabli, at(1, 4)).ok, "pas d'établi");
});

test('le restaurant bâti : les villageois mangent à ses tables', () => {
  const { s, v, at } = restaurant();
  assertEqual(lieuxDuVillage(s).restaurant.length, 0, 'pas encore bâti');
  s.economie.faits = [...(s.economie.faits || []), { sorte: 'restaurant' }];
  const L = lieuxDuVillage(s);
  assertEqual(L.restaurant.length, 1, 'sa table');
  assertEqual(L.restaurant[0].table, at(3, 3));
  const repas = journeeDuVillage(s)
    .get(v.id)
    .filter((x) => x.etat === 'repas');
  assert(repas.length >= 1, 'des repas');
  for (const x of repas)
    assert([at(2, 3), at(6, 3)].includes(x.lieu.case), `au restaurant : ${JSON.stringify(x.lieu)}`);
});
