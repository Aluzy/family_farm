// F21 lot 2 : le sac du villageois (docs/jeu.md § 16 ; js/engine/taches.js avecSonSac, deposerSonSac ; inventory.js).
// Ce qu'il produit entre dans son sac (RANGEMENT.VILLAGEOIS cases), pas dans celui du joueur ; il le vide au coffre
// quand ses actions du jour sont faites, quand il est plein, et la nuit ; le coffre plein, ce qu'il porte (au joueur)
// tombe au pied du coffre.

import { addItem, etatRangement, arriverVillageois, attribuer, testBatir, avancerTaches, awakeMsAtHour, casesPrises, countCoffre, countSac, DATA, donnerOutil, journeeDuVillage, sacDuVillageois, deposerSonSac, tachesNuit, testMaisonVillageois } from '../../js/engine/index.js';
import { assert, assertEqual, auCoffre, boite, partie, test, poserPortEssai } from './aide.mjs';

function bucheron() {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 60 });
  assert(testMaisonVillageois(s).ok, 'la maison');
  const r = arriverVillageois(s, { direct: true });
  assert(r.ok, 'il arrive');
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  const v = r.villageois;
  assert(attribuer(s, v.id, 'bois').ok && donnerOutil(s, v.id, 'hache').ok, 'au bois, sa hache');
  s.inventaire = {};
  s.coffre = { items: {} };
  return { s, v };
}

// Le milieu de son premier créneau de travail.
function auTravail(s, v) {
  const seg = (journeeDuVillage(s).get(v.id) || []).find((x) => x.etat === 'travail');
  assert(seg, 'un créneau de travail');
  s.awakeMs = awakeMsAtHour((seg.de + seg.a) / 2);
}

test('ce qu\'il coupe entre dans son sac ; ses actions faites, la nuit, il le vide au coffre', () => {
  assertEqual(DATA.RANGEMENT.VILLAGEOIS, 10);
  const { s, v } = bucheron();
  auTravail(s, v);
  avancerTaches(s);
  const T = v.travail;
  assert(T.gestes > 0, 'il a travaillé');
  assert(T.gestes < 8, 'ses actions du jour pas encore faites');
  const porte = (sacDuVillageois(v).items.bois || []).reduce((t, l) => t + l.qty, 0);
  assert(porte > 0, 'le bois coupé dans son sac');
  assertEqual([countSac(s, 'bois'), countCoffre(s, 'bois')], [0, 0], 'ni dans le sac du joueur, ni encore au coffre');
  tachesNuit(s);
  assertEqual(Object.keys(v.sac.items).length, 0, 'la nuit, son sac vidé');
  assert(countCoffre(s, 'bois') > 0, 'le bois au coffre');
});

test('il vide son sac au coffre', () => {
  const { s, v } = bucheron();
  const sac = sacDuVillageois(v);
  sac.items.pierre = [{ qty: 3, nightsLeft: null, origin: 'produit' }];
  assertEqual(deposerSonSac(s, v), { coffre: { pierre: 3 }, sol: {} });
  assertEqual([countCoffre(s, 'pierre'), Object.keys(sac.items).length], [3, 0]);
});

test('le coffre plein : ce qu\'il porte tombe au pied du coffre (c\'est au joueur) ; il continue de travailler', () => {
  const { s, v } = bucheron();
  // (le coffre plein : 24 sortes)
  const M = Object.keys(DATA.OBJETS).filter((k) => DATA.OBJETS[k].categorie === 'matériau' && k !== 'bois');
  for (const k of M.slice(0, DATA.RANGEMENT.COFFRE[0])) auCoffre(s, k, 99);
  const sac = sacDuVillageois(v);
  for (const k of M.slice(40, 40 + DATA.RANGEMENT.VILLAGEOIS)) sac.items[k] = [{ qty: 99, nightsLeft: null, origin: 'produit' }];
  const d = deposerSonSac(s, v);
  assertEqual([Object.keys(d.coffre).length, Object.keys(d.sol).length, casesPrises(sac.items)], [0, 10, 0], 'tout au sol, son sac vide');
  assertEqual(s.auSol.length, 1);
  assert(s.auSol[0].coffre && s.auSol[0].case === null, 'un tas au pied du coffre (la carte le pose à côté de lui)');
  // (son sac plein au travail : il le vide, puis travaille)
  for (const k of M.slice(40, 40 + DATA.RANGEMENT.VILLAGEOIS)) sac.items[k] = [{ qty: 99, nightsLeft: null, origin: 'produit' }];
  auTravail(s, v);
  avancerTaches(s);
  assert(v.travail.gestes > 0, 'il a travaillé');
  assertEqual(etatRangement(s).auSol.filter((t) => t.coffre).length, 1, 'le même tas au pied du coffre');
  assertEqual(etatRangement(s).auSol[0].items[M[40]], 198, 'les deux piles déposées');
});

test('RANGEMENT.LIMITE éteint (le coffre pas encore dans l\'interface) : il puise aussi dans le sac du joueur ; allumé, jamais', () => {
  const avant = DATA.RANGEMENT.LIMITE;
  try {
    for (const limite of [false, true]) {
      DATA.RANGEMENT.LIMITE = limite;
      const { s, v } = bucheron();
      assert(attribuer(s, v.id, 'betes').ok);
      assert(testBatir(s, 'poulailler').ok, 'le poulailler');
      s.poulailler.poules = 3;
      addItem(s, 'ble', 20);
      auTravail(s, v);
      avancerTaches(s);
      assertEqual(countSac(s, 'ble') < 20, !limite, limite ? 'le blé du joueur reste à lui' : 'le blé du joueur nourrit les poules');
    }
  } finally {
    DATA.RANGEMENT.LIMITE = avant;
  }
});
