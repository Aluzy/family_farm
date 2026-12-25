// F21 lot 2 : le sac du villageois (docs/jeu.md § 16 ; js/engine/taches.js avecSonSac, deposerSonSac ; inventory.js).
// Ce qu'il produit entre dans son sac (RANGEMENT.VILLAGEOIS cases), pas dans celui du joueur ; il le vide au coffre
// quand ses actions du jour sont faites, quand il est plein, et la nuit ; le coffre plein, ce qu'il porte (au joueur)
// tombe au pied du coffre.

import { addItem, etatRangement, tasAuSol, arriverVillageois, attribuer, testBatir, avancerTaches, awakeMsAtHour, casesPrises, countCoffre, countSac, DATA, donnerOutil, journeeDuVillage, sacDuVillageois, deposerSonSac, tachesNuit, testMaisonVillageois } from '../../js/engine/index.js';
import { graineAReplanter } from '../../js/engine/taches.js';
import { assert, assertEqual, auCoffre, boite, CASE_COFFRE_TEST, coffreTest, partie, test, poserPortEssai } from './aide.mjs';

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
  s.coffres = {};
  coffreTest(s);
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
  // (il garde les graines de l'arbre qu'il replantera : graineAReplanter)
  const reste = Object.keys(v.sac.items).filter((k) => !graineAReplanter('bois', k));
  assertEqual(reste, [], 'la nuit, son sac vidé');
  assert(countCoffre(s, 'bois') > 0, 'le bois au coffre');
});

test('il vide son sac au coffre', () => {
  const { s, v } = bucheron();
  const sac = sacDuVillageois(v);
  sac.items.pierre = [{ qty: 3, origin: 'produit' }];
  assertEqual(deposerSonSac(s, v), { coffre: { pierre: 3 }, sol: {} });
  assertEqual([countCoffre(s, 'pierre'), Object.keys(sac.items).length], [3, 0]);
});

test('le coffre plein : ce qu\'il porte tombe au pied du coffre (c\'est au joueur) ; il continue de travailler', () => {
  const { s, v } = bucheron();
  // (le coffre plein : 24 sortes)
  const M = Object.keys(DATA.OBJETS).filter((k) => DATA.OBJETS[k].categorie === 'matériau' && k !== 'bois');
  for (const k of M.slice(0, DATA.RANGEMENT.COFFRE[0])) auCoffre(s, k, 99);
  const sac = sacDuVillageois(v);
  for (const k of M.slice(40, 40 + DATA.RANGEMENT.VILLAGEOIS)) sac.items[k] = [{ qty: 99, origin: 'produit' }];
  const d = deposerSonSac(s, v);
  assertEqual([Object.keys(d.coffre).length, Object.keys(d.sol).length, casesPrises(sac.items)], [0, 10, 0], 'tout au sol, son sac vide');
  assertEqual(Object.keys(tasAuSol(s)).length, 10, 'des tas à ramasser');
  // (devant le coffre, la case du dessous)
  const W = DATA.ILE.TAILLE, c = CASE_COFFRE_TEST;
  const m = s.morceaux[s.morceaux.length - 1];
  assert(m.tas && Math.abs(m.x - ((c % W) * 16 + 8)) <= 11 && Math.abs(m.y - (Math.floor(c / W + 1) * 16 + 14)) <= 6, 'devant le coffre');
  // (son sac plein au travail : il le vide, puis travaille)
  for (const k of M.slice(40, 40 + DATA.RANGEMENT.VILLAGEOIS)) sac.items[k] = [{ qty: 99, origin: 'produit' }];
  auTravail(s, v);
  avancerTaches(s);
  assert(v.travail.gestes > 0, 'il a travaillé');
  assertEqual(etatRangement(s).auSol[M[40]], 198, 'les piles déposées, au sol');
  // (F22 : un autre coffre, vide, le reçoit)
  const c2 = coffreTest(s, s.monde.ici - 2);
  sac.items = { [M[41]]: [{ qty: 5, origin: 'produit' }] };
  assertEqual(deposerSonSac(s, v).coffre, { [M[41]]: 5 });
  assertEqual(countCoffre(s, M[41], c2), 5, 'au coffre qui a de la place');
});

test('F22 : il dépose au coffre le plus proche de son poste', () => {
  const { s, v } = bucheron();
  const loin = CASE_COFFRE_TEST, pres = coffreTest(s, s.monde.ici - 2);
  const sac = sacDuVillageois(v);
  sac.items.pierre = [{ qty: 4, origin: 'produit' }];
  deposerSonSac(s, v, s.monde.ici);
  assertEqual([countCoffre(s, 'pierre', pres), countCoffre(s, 'pierre', loin)], [4, 0]);
  sac.items.pierre = [{ qty: 2, origin: 'produit' }];
  deposerSonSac(s, v, loin);
  assertEqual([countCoffre(s, 'pierre', pres), countCoffre(s, 'pierre', loin), countCoffre(s, 'pierre')], [4, 2, 6]);
});

test('il ne puise jamais dans le sac du joueur', () => {
  const { s, v } = bucheron();
  assert(attribuer(s, v.id, 'betes').ok);
  assert(testBatir(s, 'poulailler').ok, 'le poulailler');
  s.poulailler.poules = 3;
  addItem(s, 'ble', 20);
  auTravail(s, v);
  avancerTaches(s);
  assertEqual(countSac(s, 'ble'), 20, 'le blé du joueur reste à lui');
});
