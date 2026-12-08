// Le sac et le coffre (docs/jeu.md § 7 ; js/engine/rangement.js, inventory.js).

import {
  addItem,
  createNewGame,
  poseStatus,
  poserBloc,
  casesDuSac,
  casesPrises,
  countCoffre,
  countItem,
  countSac,
  craft,
  DATA,
  deposerAuCoffre,
  envoyerDuCoffre,
  etatRangement,
  executerCommande,
  fridgeCount,
  boiteCount,
  ramasserMorceau,
  tasAuSol,
  rangerSurplus,
  reparerPartie,
  reprendreDuCoffre,
  takeItem,
  toutDeposer,
} from '../../js/engine/index.js';
import { assert, assertEqual, construireFrigo, partie, reach, test } from './aide.mjs';

// Une partie au sac vide, la carte avec son personnage (le sac limité).
function vide() {
  const s = partie(1);
  s.inventaire = {};
  s.coffre = { items: {} };
  s.ramassage = true;
  return s;
}
// Remplit `n` cases du sac de matériaux différents (pas ceux que les essais comptent).
const COMPTES = ['planche', 'fibre', 'tissu', 'laine', 'lingot_fer', 'lingot_or'];
function remplir(s, n) {
  const g = Object.keys(DATA.OBJETS)
    .filter((k) => DATA.OBJETS[k].categorie === 'matériau' && !COMPTES.includes(k))
    .slice(0, n);
  for (const k of g) addItem(s, k, 1);
  return g;
}

test('une case tient 99 unités ; le sac du niveau 1 a 12 cases ; le surplus tombe au sol', () => {
  assertEqual(
    [DATA.RANGEMENT.PILE, DATA.RANGEMENT.SAC[0], DATA.RANGEMENT.COFFRE[0], DATA.RANGEMENT.VILLAGEOIS],
    [99, 12, 24, 10],
  );
  const s = vide();
  addItem(s, 'carotte', 150);
  assertEqual(casesPrises(s.inventaire), 2, '150 carottes : deux cases');
  remplir(s, 9);
  assertEqual(casesPrises(s.inventaire), 11);
  // (les 48 qui manquent à la pile des carottes entrent encore)
  addItem(s, 'carotte', 48);
  assertEqual(countSac(s, 'carotte'), 198);
  addItem(s, 'patate', 120);
  assertEqual([countSac(s, 'patate'), casesPrises(s.inventaire), casesDuSac(s)], [99, 12, 12]);
  assertEqual(tasAuSol(s), { patate: 21 }, 'ce qui ne tient pas, au sol');
  const [m] = s.morceaux;
  assertEqual(
    [m.item, m.qte, m.tas, m.carte],
    ['patate', 21, true, 'ferme'],
    'un morceau à ramasser, au pied du personnage',
  );
  const W = DATA.ILE.TAILLE;
  assertEqual([m.x, m.y], [(s.monde.ici % W) * 16 + 8, Math.floor(s.monde.ici / W) * 16 + 14]);
  addItem(s, 'patate', 100);
  assertEqual(
    s.morceaux.map((x) => x.qte),
    [99, 22],
    'le tas se complète, puis un autre tas à côté',
  );
  addItem(s, 'oeuf', 3);
  assertEqual(tasAuSol(s), { patate: 121, oeuf: 3 });
  // (sans personnage : les essais, le monde en ligne : pas de limite)
  const t = vide();
  t.ramassage = false;
  remplir(t, 30);
  assertEqual(casesPrises(t.inventaire), 30);
});

test('on ramasse un tas en marchant dessus : ce qui tient dans le sac, le reste demeure', () => {
  const s = vide();
  remplir(s, 11);
  addItem(s, 'patate', 150);
  const n = s.morceaux[0].n;
  const r = ramasserMorceau(s, n);
  assert(!r.ok && r.plein, 'le sac plein');
  assert(deposerAuCoffre(s, 'patate', 99).ok);
  const r2 = ramasserMorceau(s, n);
  assert(r2.ok, r2.error);
  assertEqual([r2.n, r2.reste, s.morceaux.length], [51, 0, 0]);
  assertEqual(countItem(s, 'patate'), 150, 'le sac et le coffre comptent ensemble');
  // (une partie : le reste demeure, le tas plus petit)
  const t = vide();
  const g = remplir(t, 12);
  addItem(t, 'carotte', 99);
  assertEqual(tasAuSol(t), { carotte: 99 });
  assert(deposerAuCoffre(t, g[0], 1).ok);
  addItem(t, 'carotte', 60);
  const r3 = ramasserMorceau(t, t.morceaux[0].n);
  assertEqual([r3.n, r3.reste, tasAuSol(t), countSac(t, 'carotte')], [39, 60, { carotte: 60 }, 99]);
});

test('le joueur puise dans le sac puis le coffre ; déposer, reprendre, tout déposer', () => {
  const s = vide();
  addItem(s, 'planche', 10);
  assert(deposerAuCoffre(s, 'planche', 6).ok);
  assertEqual([countSac(s, 'planche'), countCoffre(s, 'planche'), countItem(s, 'planche')], [4, 6, 10]);
  assertEqual(takeItem(s, 'planche', 7), 7);
  assertEqual([countSac(s, 'planche'), countCoffre(s, 'planche')], [0, 3], "le sac d'abord");
  assert(reprendreDuCoffre(s, 'planche', 2).ok);
  assertEqual([countSac(s, 'planche'), countCoffre(s, 'planche')], [2, 1]);
  remplir(s, 11);
  assert(!reprendreDuCoffre(s, 'carotte', 1).ok, 'rien de tel au coffre');
  const r = toutDeposer(s);
  assert(r.ok, r.error);
  assertEqual([casesPrises(s.inventaire), countCoffre(s, 'planche')], [0, 3]);
  // (le coffre plein : on n'y dépose plus)
  const t = vide();
  t.ramassage = false;
  remplir(t, 30);
  const r2 = toutDeposer(t);
  assertEqual([r2.ok, casesPrises(t.coffre.items), casesPrises(t.inventaire)], [true, 24, 6]);
  assert(!deposerAuCoffre(t, Object.keys(t.inventaire)[0], 1).ok, 'le coffre plein');
});

test("par les commandes ; l'état pour l'interface", () => {
  const s = vide();
  addItem(s, 'carotte', 5);
  assert(executerCommande(s, { id: 1, type: 'coffre.deposer', args: { objet: 'carotte', quantite: 3 } }).ok);
  assert(executerCommande(s, { id: 2, type: 'coffre.reprendre', args: { objet: 'carotte', quantite: 1 } }).ok);
  assert(executerCommande(s, { id: 3, type: 'coffre.toutDeposer', args: {} }).ok);
  const e = etatRangement(s);
  assertEqual(
    [e.pile, e.sac.niveau, e.sac.cases, e.sac.prises, e.coffre.cases, e.coffre.contenu],
    [99, 1, 12, 0, 24, { carotte: 5 }],
  );
});

test('le coffre envoie les aliments au frigo ou à la boîte', () => {
  const s = vide();
  addItem(s, 'carotte', 8);
  addItem(s, 'planche', 2);
  toutDeposer(s);
  assert(!envoyerDuCoffre(s, 'planche', 1, 'boite').ok, 'pas un aliment');
  const b = envoyerDuCoffre(s, 'carotte', 3, 'boite');
  assert(b.ok, b.error);
  assertEqual([boiteCount(s, 'carotte'), countCoffre(s, 'carotte')], [3, 5]);
  assert(!envoyerDuCoffre(s, 'carotte', 1, 'frigo').ok, 'sans frigo');
  s.pieces = 10000;
  assert(construireFrigo(reach(s, 'frigo')).ok);
  const f = executerCommande(s, {
    id: 1,
    type: 'coffre.envoyer',
    args: { objet: 'carotte', quantite: 4, vers: 'frigo' },
  });
  assert(f.ok, f.error);
  assertEqual([fridgeCount(s, 'carotte'), countCoffre(s, 'carotte')], [4, 1]);
});

test("le sac et le coffre montent de niveau à l'Atelier, l'un après l'autre", () => {
  const s = vide();
  s.ramassage = false;
  s.pieces = 10000;
  reach(s, 'atelier');
  s.atelier = { ...(s.atelier || {}), construit: true };
  for (const [k, n] of Object.entries({ fibre: 20, tissu: 20, laine: 10, planche: 40, lingot_fer: 10 }))
    addItem(s, k, n);
  const avant = craft(s, 'sac_3');
  assert(!avant.ok, "le niveau 2 d'abord");
  const r = craft(s, 'sac_2');
  assert(r.ok, r.error);
  assertEqual([s.rangement.sac, casesDuSac(s)], [2, 18]);
  assert(!craft(s, 'sac_2').ok, 'déjà au niveau 2');
  assert(craft(s, 'coffre_2').ok);
  assertEqual(etatRangement(s).coffre.cases, 36);
});

test("une partie d'avant : ce qui ne tient pas dans le sac va au coffre, les graines et les aliments restent", () => {
  const s = vide();
  s.ramassage = false;
  addItem(s, 'graine_carotte', 5);
  addItem(s, 'carotte', 250);
  const m = remplir(s, 20);
  const r = rangerSurplus(s);
  assertEqual([casesPrises(s.inventaire), countSac(s, 'graine_carotte'), countSac(s, 'carotte')], [12, 5, 250]);
  assertEqual(Object.keys(r).length, 12, 'les matériaux de trop');
  for (const k of m) assertEqual(countItem(s, k), 1, 'rien ne se perd');
  // (à l'ouverture d'une sauvegarde)
  const t = vide();
  t.ramassage = false;
  remplir(t, 20);
  delete t.coffre;
  delete t.rangement;
  t.auSol = [{ id: 1, case: null, coffre: true, items: { patate: 30 } }];
  const u = reparerPartie(JSON.parse(JSON.stringify(t)));
  assertEqual(
    [casesPrises(u.inventaire), casesPrises(u.coffre.items), u.rangement, u.auSol, tasAuSol(u)],
    [12, 8, { sac: 1, coffre: 1 }, undefined, { patate: 30 }],
  );
});

test("le coffre de la maison : on l'a en arrivant, on le pose ; une partie d'avant le reçoit une fois", () => {
  const s = createNewGame(1, { nom: 'Essai' });
  assertEqual([countItem(s, 'coffre'), s.coffreRecu], [1, true]);
  assert(poserBloc(s, 'coffre', s.monde.ici - 2).ok, 'le coffre se pose');
  assertEqual(countItem(s, 'coffre'), 0);
  assert(/déjà un coffre/.test(poseStatus(s, 'coffre', s.monde.ici - 4).raison), 'un seul : pas « fabrique-en »');
  // (posé, il ne revient pas au rechargement)
  const posee = reparerPartie(JSON.parse(JSON.stringify({ ...s, coffreRecu: undefined })));
  assertEqual([countItem(posee, 'coffre'), posee.coffreRecu], [0, true]);
  // (une partie de l'île d'avant le coffre, sans lui : il arrive au sac, une seule fois)
  const t = JSON.parse(JSON.stringify(vide()));
  delete t.coffreRecu;
  const u = reparerPartie(t);
  assertEqual([countItem(u, 'coffre'), u.coffreRecu], [1, true]);
  assertEqual(countItem(reparerPartie(JSON.parse(JSON.stringify(u))), 'coffre'), 1);
});
