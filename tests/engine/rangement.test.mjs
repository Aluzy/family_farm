// Le sac et le coffre (docs/jeu.md § 7 ; js/engine/rangement.js, inventory.js).

import {
  addItem,
  createNewGame,
  poseStatus,
  poserBloc,
  reprendreBloc,
  deplacerBloc,
  casesDuSac,
  casesPrises,
  casesPrisesPoche,
  casesPrisesSac,
  countCoffre,
  countItem,
  countSac,
  craft,
  craftStatus,
  porteeAtelier,
  porteeCuisine,
  porteeCommerce,
  casesPosees,
  testBatir,
  avecPortee,
  recipeStatus,
  startRecipe,
  DATA,
  deposerAuCoffre,
  envoyerDuCoffre,
  etatRangement,
  executerCommande,
  fridgeCount,
  boiteCount,
  ramasserMorceau,
  poserDuSac,
  tasAuSol,
  rangerSurplus,
  reparerPartie,
  reprendreDuCoffre,
  takeItem,
  toutDeposer,
} from '../../js/engine/index.js';
import {
  assert,
  assertEqual,
  CASE_COFFRE_TEST as K,
  coffreTest,
  construireFrigo,
  partie,
  reach,
  test,
} from './aide.mjs';

// Une partie au sac vide, la carte avec son personnage (le sac limité).
function vide() {
  const s = partie(1);
  s.inventaire = {};
  s.coffres = {};
  coffreTest(s);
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
  assert(deposerAuCoffre(s, K, 'patate', 99).ok);
  const r2 = ramasserMorceau(s, n);
  assert(r2.ok, r2.error);
  assertEqual([r2.n, r2.reste, s.morceaux.length], [51, 0, 0]);
  assertEqual(countItem(s, 'patate'), 150, 'le sac et le coffre comptent ensemble');
  // (une partie : le reste demeure, le tas plus petit)
  const t = vide();
  const g = remplir(t, 12);
  addItem(t, 'carotte', 99);
  assertEqual(tasAuSol(t), { carotte: 99 });
  assert(deposerAuCoffre(t, K, g[0], 1).ok);
  addItem(t, 'carotte', 60);
  const r3 = ramasserMorceau(t, t.morceaux[0].n);
  assertEqual([r3.n, r3.reste, tasAuSol(t), countSac(t, 'carotte')], [39, 60, { carotte: 60 }, 99]);
});

test('le joueur puise dans le sac puis le coffre ; déposer, reprendre, tout déposer', () => {
  const s = vide();
  addItem(s, 'planche', 10);
  assert(deposerAuCoffre(s, K, 'planche', 6).ok);
  assertEqual([countSac(s, 'planche'), countCoffre(s, 'planche'), countItem(s, 'planche')], [4, 6, 10]);
  assertEqual(takeItem(s, 'planche', 7), 7);
  assertEqual([countSac(s, 'planche'), countCoffre(s, 'planche')], [0, 3], "le sac d'abord");
  assert(reprendreDuCoffre(s, K, 'planche', 2).ok);
  assertEqual([countSac(s, 'planche'), countCoffre(s, 'planche')], [2, 1]);
  remplir(s, 11);
  assert(!reprendreDuCoffre(s, K, 'carotte', 1).ok, 'rien de tel au coffre');
  const r = toutDeposer(s, K);
  assert(r.ok, r.error);
  assertEqual([casesPrises(s.inventaire), countCoffre(s, 'planche')], [0, 3]);
  // (le coffre plein : on n'y dépose plus)
  const t = vide();
  t.ramassage = false;
  remplir(t, 30);
  const r2 = toutDeposer(t, K);
  assertEqual([r2.ok, casesPrises(t.coffres[K].items), casesPrises(t.inventaire)], [true, 24, 6]);
  assert(!deposerAuCoffre(t, K, Object.keys(t.inventaire)[0], 1).ok, 'le coffre plein');
});

test("par les commandes ; l'état pour l'interface", () => {
  const s = vide();
  addItem(s, 'carotte', 5);
  assert(executerCommande(s, { id: 1, type: 'coffre.deposer', args: { coffre: K, objet: 'carotte', quantite: 3 } }).ok);
  assert(
    executerCommande(s, { id: 2, type: 'coffre.reprendre', args: { coffre: K, objet: 'carotte', quantite: 1 } }).ok,
  );
  assert(executerCommande(s, { id: 3, type: 'coffre.toutDeposer', args: { coffre: K } }).ok);
  const e = etatRangement(s, K);
  assertEqual(
    [e.pile, e.sac.niveau, e.sac.cases, e.sac.prises, e.coffre.cases, e.coffre.contenu],
    [99, 1, 12, 0, 24, { carotte: 5 }],
  );
});

test('le coffre envoie les aliments au frigo ou à la boîte', () => {
  const s = vide();
  addItem(s, 'carotte', 8);
  addItem(s, 'planche', 2);
  toutDeposer(s, K);
  assert(!envoyerDuCoffre(s, K, 'planche', 1, 'boite').ok, 'pas un aliment');
  const b = envoyerDuCoffre(s, K, 'carotte', 3, 'boite');
  assert(b.ok, b.error);
  assertEqual([boiteCount(s, 'carotte'), countCoffre(s, 'carotte')], [3, 5]);
  assert(!envoyerDuCoffre(s, K, 'carotte', 1, 'frigo').ok, 'sans frigo');
  s.pieces = 10000;
  assert(construireFrigo(reach(s, 'frigo')).ok);
  const f = executerCommande(s, {
    id: 1,
    type: 'coffre.envoyer',
    args: { coffre: K, objet: 'carotte', quantite: 4, vers: 'frigo' },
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
  // (F22 : un coffre s'améliore depuis sa fenêtre, chacun le sien)
  assert(!craft(s, 'coffre_2').ok, "pas à l'Atelier");
  const autre = coffreTest(s, s.monde.ici - 2);
  assert(
    !executerCommande(s, { id: 1, type: 'coffre.ameliorer', args: { coffre: s.monde.ici } }).ok,
    'pas de coffre ici',
  );
  const a = executerCommande(s, { id: 2, type: 'coffre.ameliorer', args: { coffre: K } });
  assert(a.ok, a.error);
  assertEqual([a.niveau, etatRangement(s, K).coffre.cases, etatRangement(s, autre).coffre.cases], [2, 36, 24]);
  assertEqual([countItem(s, 'planche'), countItem(s, 'lingot_fer')], [30, 9], 'sa recette payée');
  // (repris vide, son niveau le suit : le prochain coffre posé l'a)
  assert(reprendreBloc(s, K).ok);
  assertEqual(s.coffresEnMain, [2]);
  assert(poserBloc(s, 'coffre', s.monde.ici - 4).ok, 'reposé');
  assertEqual([etatRangement(s, s.monde.ici - 4).coffre.niveau, s.coffresEnMain], [2, undefined]);
});

test('F22 : plusieurs coffres, chacun son contenu ; plein, on ne le reprend pas ; déplacé, il emporte son contenu', () => {
  const s = vide();
  s.ramassage = false;
  addItem(s, 'coffre', 2);
  const a = s.monde.ici - 2,
    b = s.monde.ici - 4;
  assert(poserBloc(s, 'coffre', a).ok && poserBloc(s, 'coffre', b).ok, 'deux coffres posés');
  addItem(s, 'planche', 10);
  assert(deposerAuCoffre(s, a, 'planche', 6).ok && deposerAuCoffre(s, b, 'planche', 3).ok);
  assertEqual(
    [countCoffre(s, 'planche', a), countCoffre(s, 'planche', b), countCoffre(s, 'planche'), countItem(s, 'planche')],
    [6, 3, 9, 10],
  );
  assert(!deposerAuCoffre(s, s.monde.ici, 'planche', 1).ok, 'pas de coffre ici');
  assert(/pas vide/.test(reprendreBloc(s, a).error || reprendreBloc(s, a).raison || ''), 'plein : il reste');
  const c = s.monde.ici - 6;
  assert(deplacerBloc(s, a, c).ok, 'déplacé');
  assertEqual([countCoffre(s, 'planche', c), etatRangement(s, a).coffre], [6, null], 'son contenu avec lui');
  assert(reprendreDuCoffre(s, b, 'planche', 3).ok && reprendreBloc(s, b).ok, 'vidé, il se reprend');
  assertEqual(
    [
      countItem(s, 'coffre'),
      Object.keys(s.coffres)
        .map(Number)
        .sort((x, y) => x - y),
    ],
    [1, [K, c].sort((x, y) => x - y)],
  );
});

test("une partie d'avant : ce qui ne tient pas dans le sac va au coffre, les graines et les aliments restent", () => {
  const s = vide();
  s.ramassage = false;
  addItem(s, 'graine_carotte', 5);
  addItem(s, 'carotte', 250);
  const m = remplir(s, 20);
  const r = rangerSurplus(s);
  // (la graine est dans la poche à graines : elle ne prend pas de case du sac, un matériau de plus y tient)
  assertEqual(
    [casesPrisesSac(s), casesPrisesPoche(s), countSac(s, 'graine_carotte'), countSac(s, 'carotte')],
    [12, 1, 5, 250],
  );
  assertEqual(Object.keys(r).length, 11, 'les matériaux de trop');
  for (const k of m) assertEqual(countItem(s, k), 1, 'rien ne se perd');
  // (à l'ouverture d'une sauvegarde)
  const t = vide();
  t.ramassage = false;
  remplir(t, 20);
  delete t.coffres;
  delete t.rangement;
  t.auSol = [{ id: 1, case: null, coffre: true, items: { patate: 30 } }];
  const u = reparerPartie(JSON.parse(JSON.stringify(t)));
  assertEqual(
    [casesPrises(u.inventaire), casesPrises(u.coffres[K].items), u.rangement, u.auSol, tasAuSol(u)],
    [12, 8, { sac: 1 }, undefined, { patate: 30 }],
  );
});

test("F22 : le coffre unique d'avant devient celui de sa case ; pas posé, son contenu tombe au sol", () => {
  const t = vide();
  delete t.coffres;
  t.coffre = { items: { planche: [{ qty: 12, origin: 'produit' }], inconnu: [{ qty: 1 }] } };
  t.rangement = { sac: 1, coffre: 3 };
  const u = reparerPartie(JSON.parse(JSON.stringify(t)));
  assertEqual(
    [u.coffre, u.rangement, u.coffres[K].niveau, countCoffre(u, 'planche', K), Object.keys(u.coffres[K].items)],
    [undefined, { sac: 1 }, 3, 12, ['planche']],
  );
  // (pas posé : au pied du personnage ; son niveau attend le prochain coffre posé)
  delete t.blocs[K];
  const w = reparerPartie(JSON.parse(JSON.stringify(t)));
  assertEqual([w.coffres, w.coffresEnMain, tasAuSol(w), countCoffre(w, 'planche')], [{}, [3], { planche: 12 }, 0]);
  // (une entrée sans bloc de coffre s'en va, son contenu au sol ; un coffre posé sans entrée en reçoit une)
  const x = vide();
  x.coffres = { 5: { items: { pierre: [{ qty: 2, origin: 'produit' }] }, niveau: 2 } };
  const y = reparerPartie(JSON.parse(JSON.stringify(x)));
  assertEqual(
    [Object.keys(y.coffres), y.coffres[K], tasAuSol(y)],
    [[String(K)], { items: {}, niveau: 1 }, { pierre: 2 }],
  );
});

test("le coffre de la maison : on l'a en arrivant, on le pose ; une partie d'avant le reçoit une fois", () => {
  const s = createNewGame(1, { nom: 'Essai' });
  assertEqual([countItem(s, 'coffre'), s.coffreRecu], [1, true]);
  assert(poserBloc(s, 'coffre', s.monde.ici - 2).ok, 'le coffre se pose');
  assertEqual(countItem(s, 'coffre'), 0);
  assert(
    /fabrique/.test(poseStatus(s, 'coffre', s.monde.ici - 4).raison),
    'un autre se fabrique (F22 : plusieurs coffres)',
  );
  assert(DATA.ATELIER.RECETTES.coffre && DATA.ATELIER.RECETTES.coffre.sortie.coffre === 1, "à l'Atelier");
  // (posé, il ne revient pas au rechargement)
  const posee = reparerPartie(JSON.parse(JSON.stringify({ ...s, coffreRecu: undefined })));
  assertEqual([countItem(posee, 'coffre'), posee.coffreRecu], [0, true]);
  // (une partie de l'île d'avant le coffre, sans lui : il arrive au sac, une seule fois)
  const t = JSON.parse(JSON.stringify(vide()));
  delete t.coffreRecu;
  delete t.blocs[K];
  t.coffres = {};
  const u = reparerPartie(t);
  assertEqual([countItem(u, 'coffre'), u.coffreRecu], [1, true]);
  assertEqual(countItem(reparerPartie(JSON.parse(JSON.stringify(u))), 'coffre'), 1);
});

/* ---------- F22 lot 3 : la portée (fabriquer, cuisiner, les commerces) ---------- */

// Un coffre posé sur la case `t`, avec `items` ({ objet: n }).
function coffreAvec(s, t, items) {
  coffreTest(s, t);
  for (const [o, n] of Object.entries(items)) s.coffres[t].items[o] = [{ qty: n, origin: 'produit' }];
  return t;
}

test("F22 : on fabrique avec le sac et les coffres à moins de 10 cases de l'Atelier", () => {
  const s = vide();
  s.ramassage = false;
  s.coffres = {};
  const W = DATA.ILE.TAILLE,
    A = s.monde.ici;
  s.blocs[A] = 'atelier';
  s.atelier = { construit: true, niveau: DATA.ATELIER.NIVEAU };
  assertEqual(DATA.RANGEMENT.PORTEE, 10);
  coffreAvec(s, A + 11, { planche: 50 });
  assert(!craftStatus(s, 'coffre').ok, 'le coffre à 11 cases : hors de portée');
  assertEqual(countItem(s, 'planche'), 50, 'hors du geste, il compte toujours');
  coffreAvec(s, A + 10 * W - 10, { planche: 4 });
  addItem(s, 'planche', 2);
  const r = craft(s, 'coffre');
  assert(r.ok, r.error);
  assertEqual(
    [countSac(s, 'planche'), countCoffre(s, 'planche', A + 10 * W - 10), countCoffre(s, 'planche', A + 11)],
    [0, 0, 50],
    'le sac, puis le coffre à portée',
  );
  assertEqual(s.portee, undefined, 'la portée ne reste pas dans la partie');
  // (l'Atelier repris : le sac seul)
  delete s.blocs[A];
  addItem(s, 'planche', 6);
  assert(craftStatus(s, 'coffre').ok, 'le sac suffit');
  assertEqual(porteeAtelier(s).ou, []);
});

test('F22 : on cuisine avec les coffres et le réfrigérateur à moins de 10 cases du four ou de la cuisinière', () => {
  const s = vide();
  s.ramassage = false;
  s.coffres = {};
  s.pieces = 10000;
  assert(construireFrigo(reach(s, 'frigo')).ok, 'le réfrigérateur');
  assert(testBatir(s, 'cuisine').ok, 'la cuisinière');
  const [C] = casesPosees(s, (sorte, b) => b.station === 'cuisine');
  assert(Number.isInteger(C), 'une cuisinière posée');
  assert(porteeCuisine(s, 'cuisine').frigo, 'le réfrigérateur posé près de la cuisinière (testBatir) : à portée');
  coffreAvec(s, C + 30, { oeuf: 6, huile: 2 });
  assertEqual(recipeStatus(s, 'omelette').code, 'manque', 'le coffre loin de la cuisinière');
  coffreAvec(s, C + 3, { oeuf: 3 });
  s.frigo.items.huile = [{ qty: 1, origin: 'produit' }];
  assertEqual(recipeStatus(s, 'omelette').code, 'pret', "l'huile du frigo à portée");
  const r = startRecipe(s, 'omelette');
  assert(r.ok, r.error);
  assertEqual([countCoffre(s, 'oeuf', C + 3), fridgeCount(s, 'huile'), countCoffre(s, 'oeuf', C + 30)], [0, 0, 6]);
  // (le frigo hors de portée : son huile ne compte plus)
  s.frigo.items.huile = [{ qty: 1, origin: 'produit' }];
  coffreAvec(s, C + 2, { oeuf: 3 });
  assertEqual(
    avecPortee(s, { ou: [C], rayon: 10, frigo: false }, () => countItem(s, 'huile')),
    0,
  );
});

test('F22 : chaque commerce a son coffre (sa portée : son établi et son comptoir)', () => {
  const s = vide();
  assertEqual(porteeCommerce(s, { id: 'x', sorte: 'forge' }).ou, [], 'sans local : aucun coffre');
});

test("poser au sol ce qu'on sort du sac : un tas sur la case du personnage, marqué posé, qui se ramasse", () => {
  const s = vide();
  addItem(s, 'bois', 30);
  const ici = s.monde.ici;
  assert(!poserDuSac(s, 'pierre', 3, ici).ok, 'rien à poser');
  const r = executerCommande(s, { type: 'sac.poser', args: { objet: 'bois', quantite: 50, case: ici } });
  assertEqual([r.ok, r.n, countSac(s, 'bois'), tasAuSol(s)], [true, 30, 0, { bois: 30 }], 'tout le bois, pas plus');
  const tas = s.morceaux.find((m) => m.tas && m.item === 'bois');
  assertEqual([tas.pose, Math.floor(tas.x / 16) + Math.floor(tas.y / 16) * 300], [true, ici], 'sur sa case, marqué');
  assert(ramasserMorceau(s, tas.n).ok, 'il se reprend');
  assertEqual(countSac(s, 'bois'), 30);
});

test('la poche à graines : les graines ont leurs cases à elles, un sac plein en prend encore ; pleine, au sol', () => {
  assertEqual(DATA.RANGEMENT.POCHE, [8, 12, 16, 20, 24], 'les réglages proposés');
  const s = vide();
  remplir(s, 12);
  assertEqual(casesPrisesSac(s), 12, 'le sac est plein');
  addItem(s, 'graine_carotte', 150);
  assertEqual([countSac(s, 'graine_carotte'), casesPrisesPoche(s), casesPrisesSac(s)], [150, 2, 12], 'dans la poche');
  const graines = Object.keys(DATA.OBJETS).filter(
    (k) => DATA.OBJETS[k].categorie === 'graine' && k !== 'graine_carotte',
  );
  for (const k of graines.slice(0, 7)) addItem(s, k, 1);
  assertEqual(casesPrisesPoche(s), 8, 'la poche est pleine');
  addItem(s, graines[7], 3);
  assertEqual(countSac(s, graines[7]), 0, 'pleine : au sol');
  addItem(s, 'graine_carotte', 48);
  assertEqual(countSac(s, 'graine_carotte'), 198, 'sa dernière pile se complète');
});

test('une ancienne partie : la lanterne scintillante, retirée du jeu, devient un réverbère partout', () => {
  assert(
    !DATA.OBJETS.lanterne && !DATA.ATELIER.BLOCS.lanterne && !DATA.ATELIER.RECETTES.lanterne,
    'ni objet, ni bloc, ni recette',
  );
  const s = createNewGame(5, { nom: 'Essai' });
  addItem(s, 'candelabre', 1);
  s.inventaire.lanterne = [{ qty: 2, origin: 'produit' }];
  s.blocs[1234] = 'lanterne';
  s.etage = { ...(s.etage || {}), 1500: 'lanterne' };
  s.niveauxHauts = { 2: { blocs: { 1600: 'lanterne' } } };
  s.commun = { lots: { lanterne: [{ par: 'joueur', n: 3 }] }, avis: [] };
  reparerPartie(s);
  assertEqual(
    [s.blocs[1234], s.etage[1500], s.niveauxHauts[2].blocs[1600]],
    ['candelabre', 'candelabre', 'candelabre'],
    'posées, à chaque niveau',
  );
  assertEqual(
    [countItem(s, 'candelabre'), 'lanterne' in s.inventaire],
    [3, false],
    'dans le sac, avec les réverbères déjà là',
  );
  assertEqual([s.commun.lots.candelabre[0].n, 'lanterne' in s.commun.lots], [3, false], 'au coffre commun');
});
