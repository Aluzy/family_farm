/* ==========================================================================
   Tests : la salle du restaurant (js/engine/blocs.js estSalleRestaurant, villageois-journee.js).
   - une pièce au comptoir sans établi prend des tables, des sièges, une cuisinière et un four, la boîte à nourriture et
     le réfrigérateur (qui y servent) ; pas de couchage ;
   - le pupitre du chef ne se pose que là ; il ouvre tous les coffres au cuisinier du village, sans limite de distance ;
   - un établi de commerce n'y entre plus, une fois des tables posées ;
   - les décorations du restaurant (ATELIER.BLOCS[].salle) y entrent aussi, et restent des meubles de la maison ;
   - le restaurant bâti, les villageois y mangent : ses tables d'abord.
   Lancer seul : node --test tests/engine/restaurant-salle.test.mjs.
   ========================================================================== */

import {
  addItem,
  arriverVillageois,
  DATA,
  designerCuisine,
  designerGardeManger,
  ecartCases,
  lignesPlat,
  journeeDuVillage,
  lieuxDuVillage,
  poserBloc,
  platDuVillage,
  porteeCuisine,
  poseStatus,
  prochainPlat,
  pupitreDuChef,
  rangerAuCoffre,
  testCoinLibre,
  testMaisonVillageois,
  testSetLevel,
  countCoffre,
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

test('les décorations du restaurant entrent dans la salle (et dans la maison), pas les autres meubles', () => {
  const { s, at } = restaurant();
  const B = DATA.ATELIER.BLOCS;
  const decor = Object.keys(B).filter((b) => B[b].salle);
  assert(decor.length >= 30, `${decor.length} décorations`);
  poser(s, 'meuble_tonneau', at(1, 4));
  poser(s, 'meuble_plante_palme_pot', at(7, 4));
  addItem(s, B.meuble_commode.objet, 1);
  assert(!poseStatus(s, 'meuble_commode', at(5, 1)).ok, 'une commode : pas dans la salle');
  for (const b of decor) assert(DATA.OBJETS[B[b].objet] && DATA.MEUBLES[B[b].meuble], `${b} : un objet et un meuble`);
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

test('le pupitre du chef : dans la salle du restaurant seulement ; le cuisinier du village prend aux coffres lointains', () => {
  const { s, at } = restaurant();
  poser(s, 'boite_nourriture', at(1, 3));
  assert(designerGardeManger(s, true, 'boite').ok, 'la boîte commune');
  assert(designerCuisine(s, at(7, 1)).ok, 'la cuisinière du village');
  // un coffre loin de la cuisinière (au-delà de RANGEMENT.PORTEE), six œufs dedans
  const loin = testCoinLibre(s, 3, 3) + DATA.ILE.TAILLE + 1;
  assert(ecartCases(loin, at(7, 1)) > DATA.RANGEMENT.PORTEE, `assez loin : ${ecartCases(loin, at(7, 1))}`);
  poser(s, 'coffre', loin);
  assertEqual(rangerAuCoffre(s, loin, 'oeuf', 6), 6);
  // sans pupitre : les œufs du coffre ne comptent pas
  assert(!lignesPlat(s, 'mayonnaise').ok, 'pas de mayonnaise sans pupitre');
  // le pupitre hors de la salle : refusé
  addItem(s, 'pupitre_chef', 1);
  assert(!poseStatus(s, 'pupitre_chef', loin + 2).ok, 'pas dehors');
  assertEqual(pupitreDuChef(s), null);
  poser(s, 'pupitre_chef', at(5, 1));
  assertEqual(pupitreDuChef(s), at(5, 1), 'le pupitre de la salle');
  assert(!poseStatus(s, 'pupitre_chef', at(5, 4)).ok, 'un seul');
  // avec lui : la recette se fait, les œufs sont pris au coffre lointain
  assert(lignesPlat(s, 'mayonnaise').ok, 'la mayonnaise, avec les œufs du coffre');
  const p = prochainPlat(s);
  assert(p, 'un plat à faire');
  const r = platDuVillage(s);
  assert(r.ok, r.raison || r.error);
  assertEqual(countCoffre(s, 'oeuf', loin), 3, 'trois œufs pris au coffre lointain');
  // à une cuisinière qui n'est pas celle du village : le cuisinier au travail, sans limite ; le joueur garde la portée
  assertEqual(porteeCuisine(s, 'cuisine').rayon, DATA.RANGEMENT.PORTEE, 'le joueur');
  const avant = s.competences;
  s.competences = { ...(avant || {}), auTravail: true };
  assertEqual(porteeCuisine(s, 'cuisine').rayon, Infinity, 'le cuisinier');
  s.competences = avant;
});
