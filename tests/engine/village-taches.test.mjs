/* ==========================================================================
   Tests du chantier « l'île à bâtir » : les tâches attribuées (docs/jeu.md ; js/engine/taches.js).
   - chaque tâche produit ce que dit TACHES (ses ACTIONS, par les fonctions du joueur), dans les bornes du monde
     (l'arbre tombe et repousse, le quota de pêche du jour est celui du joueur) ; sans énergie, XP ni objectif du jour
     du joueur ;
   - sans outil, rien (la tâche attend et le dit) ; en repos, rien ; donner et reprendre un outil ;
   - les automatisations : pas de double récolte avec le robot, pas de double arrosage ;
   - la journée : les créneaux de travail, la pause, les repas ; deux camarades côte à côte, la même clé ;
   - le travail au fil de la journée, à l'heure, puis la nuit finit le reste ; le journal du villageois ;
   - la sauvegarde : v88 → v89 ; les commandes ; le joueur automatique loge un villageois et lui confie une tâche ;
   - éteint, rien.
   Lancer seul : node tests/run-tests.mjs village-taches.
   ========================================================================== */

import { actionsDues, besoinsDesVillageois, repasDuJour, servicesDuJour, addItem, postesDe, reparerPartie, tachesDuPoste, arriverVillageois, attribuer, avancerTaches, botVillageois, clockHours, countItem, DATA, donnerOutil, executerCommande, farmTerrain, harvestAll, isMature, journeeDuVillage, listeTaches, maxStage, paroleVillageois, quiFaitQuoi, reprendreOutil, runNight, tacheAttente, tacheDef, tacheManque, tachesNuit, tachesPour, testBatir, testMaisonVillageois, testSetLevel, unlockLevel, plantableCrops, cropProduct, tick, travailPourLaCarte, villageoisDe, waterPlot } from '../../js/engine/index.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { contexteIle, pieceDeLaCase, regionDeLIle } from '../../js/engine/ile/scene.js';
import { idObjetMonde, lireIdMonde, objetsDeRegion } from '../../js/engine/monde-recolte.js';
import { MONDE } from '../../js/engine/monde.js';
import { reglesDeLIle } from '../../js/engine/ile/recoltes.js';
import { assert, auCoffre, auCoffrePres, avecPuits, assertEqual, boite, partie, test, poserPortEssai } from './aide.mjs';

const copie = (o) => JSON.parse(JSON.stringify(o));
const TA = DATA.TACHES;

// La partie de test : le foyer, le port, `n` maisons de villageois et leurs villageois, la boîte pleine ; tous les
// outils au joueur.
function ile(n = 1, seed = 1) {
  const s = partie(seed);
  poserPortEssai(s);
  boite(s, { pain: 60 });
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const V = [];
  for (let k = 0; k < n; k++) {
    const r = arriverVillageois(s, { direct: true });
    assert(r.ok, 'il arrive');
    V.push(r.villageois);
  }
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  return { s, V };
}

// Ce que le joueur a de son côté (l'énergie, l'XP, les objectifs du jour), pour vérifier que rien ne bouge.
const cote = (s) => JSON.stringify([s.energie, s.progression, s.objectifs && s.objectifs.faits]);

// Toutes les actions du jour d'un coup (la nuit les finit : tachesNuit), sans passer la nuit.
function journee(s) {
  return tachesNuit(s);
}

/* ---------- les tâches ---------- */

test('TACHES : les ACTIONS d\'un service ; chaque tâche a un nom, son lieu, son geste ; les outils sont ceux de l\'Atelier', () => {
  assert(listeTaches().length >= 10, 'au moins dix tâches');
  assertEqual(TA.ACTIONS, 8, 'huit actions par service (F20)');
  for (const id of ['champs', 'betes', 'verger', 'bois', 'pierre', 'peche', 'cueillette', 'fauchage', 'cuisine']) {
    const d = tacheDef(id);
    assert(d && d.ACTIONS === undefined && d.nom && d.lieu && d.geste && d.SANS && d.PHRASES.length, id);
    if (d.outil) assert(['hache', 'pioche', 'faux', 'canne'].includes(d.outil), `${id} : un outil de l'Atelier`);
  }
});

test('les champs : récolter ce qui est mûr, arroser ce qui a soif, ressemer ; pas deux fois ce que le robot a pris', () => {
  const { s, V: [v] } = ile();
  attribuer(s, v.id, 'champs');
  avecPuits(s);
  addItem(s, 'graine_carotte', 10);
  const P = s.potager.parcelles;
  for (const p of P.slice(0, 3)) { p.culture = 'carotte'; p.stade = maxStage(p); }
  for (const p of P.slice(3, 5)) { p.culture = 'carotte'; p.stade = 0; p.arrose = false; }
  // (le robot, une automatisation, passe d'abord sur la première : elle n'est plus mûre)
  const p0 = P[0];
  const avant = countItem(s, 'carotte');
  assert(harvestAll(s, 'potager').ok || !isMature(p0), 'récolte tout');
  const recolte = countItem(s, 'carotte') - avant;
  for (const p of P.slice(0, 3)) assert(!isMature(p), 'plus rien de mûr');
  // (puis il passe : rien à récolter, il arrose et ressème)
  const moi = cote(s);
  const r = journee(s)[v.id];
  assertEqual(countItem(s, 'carotte') - avant, recolte, 'pas de double récolte');
  assert(P.slice(3, 5).every((p) => p.arrose), 'il arrose ce qui a soif');
  assertEqual(cote(s), moi, 'rien pour le joueur');
  assert(r.actions >= 2, 'ses actions');
  // (la carte : ce qu'il a fait à quelle parcelle, pour que le personnage ne le refasse pas et qu'il y fasse le geste)
  const tr = travailPourLaCarte(s)[v.id];
  assert(tr.champs.length >= 2 && tr.champsN === tr.champs.length, 'ses gestes aux champs');
  for (const k of tr.champs) assert(/^(recolter|arroser|planter):\d+$/.test(k) && P.some((p) => p.case === Number(k.split(':')[1])), k);
  assert(tr.champs.some((k) => k.startsWith('arroser:')), 'arroser');
  // (une parcelle déjà arrosée (l'asperseur, l'averse) : il ne l'arrose pas deux fois)
  const p5 = P[5];
  p5.culture = 'carotte'; p5.stade = 0;
  assert(waterPlot(s, p5, true).ok, 'arrosée par une automatisation');
  const eau = s.eauMl;
  v.travail = null;
  journee(s);
  assertEqual(s.eauMl, eau, 'pas d\'eau de plus : tout était arrosé');
  // (il récolte une carotte mûre, puis la ressème (ses graines de carotte))
  P[1].culture = 'carotte'; P[1].stade = maxStage(P[1]);
  P[1].arrose = false;
  v.travail = null;
  const g = countItem(s, 'graine_carotte');
  journee(s);
  assertEqual(P[1].culture, 'carotte', 'ressemée de sa culture');
  assert(countItem(s, 'graine_carotte') <= g + 5, 'les graines de l\'inventaire');
});

test('les champs : la Serre aussi (récolter, ressemer, arroser), même sans parcelle au potager', () => {
  const { s, V: [v] } = ile();
  avecPuits(s);
  testSetLevel(s, unlockLevel('serre'));
  const b = testBatir(s, 'serre');
  assert(b.ok, b.error);
  s.potager.parcelles = [];
  attribuer(s, v.id, 'champs');
  const G = s.serre.parcelles, culture = plantableCrops('serre')[0], produit = cropProduct(culture);
  assert(G.length >= 4, 'des parcelles dans la Serre');
  G[0].culture = culture; G[0].stade = maxStage(G[0]);
  G[1].culture = culture; G[1].stade = 0; G[1].arrose = false;
  const P = postesDe(s, 'champs', v);
  assert(P.length >= 1 && P.every((p) => p.dedans && G.some((g) => g.case === p.vers)), 'un poste dans la Serre, devant une parcelle');
  const avant = countItem(s, produit);
  journee(s);
  assert(countItem(s, produit) > avant, 'récoltée');
  assertEqual([G[0].culture, isMature(G[0]), G[1].arrose], [culture, false, true], 'ressemée ; arrosée');
});

test('les champs : il ressème dans le même geste que la récolte (pas de trou derrière lui)', () => {
  for (const culture of ['carotte', 'patate', 'tomate']) {
    const { s, V: [v] } = ile();
    attribuer(s, v.id, 'champs');
    avecPuits(s);
    const P = s.potager.parcelles.slice(0, 5);
    for (const p of P) { p.culture = culture; p.stade = maxStage(p); }
    journee(s);
    const tr = travailPourLaCarte(s)[v.id];
    for (const p of P) {
      assertEqual(p.culture, culture, `${culture} : ressemée de sa culture`);
      assert(tr.champs.includes(`recolter:${p.case}`) && !tr.champs.includes(`planter:${p.case}`), `${culture} : récoltée et ressemée d'un geste`);
    }
  }
});

test('les bêtes : nourrir les poules ; le verger ; la cuisine', () => {
  const { s, V: [a, b, , d] } = ile(4);
  // les bêtes
  assert(testBatir(s, 'poulailler').ok, 'le poulailler');
  s.poulailler.poules = 3;
  auCoffre(s, 'ble', 20);
  attribuer(s, a.id, 'betes');
  assertEqual(tacheManque(s, a, 'betes'), null, 'des bêtes');
  // la cuisine
  assert(testBatir(s, 'cuisine').ok, 'la cuisinière');
  attribuer(s, b.id, 'cuisine');
  auCoffrePres(s, 'cuisine', 'oeuf', 6); auCoffrePres(s, 'cuisine', 'huile', 2);
  // le verger : un arbre qui a ses fruits
  attribuer(s, d.id, 'verger');
  assert(/arbre fruitier/.test(tacheManque(s, d, 'verger')), 'sans arbre ni ruche : le dit');
  s.awakeMs = 4 * 3600 * 1000 / DATA.TEMPS.SECONDES_PAR_HEURE * DATA.TEMPS.SECONDES_PAR_HEURE;   // (de jour : le comptoir est ouvert)
  const r = journee(s);
  assert(r[a.id].actions >= 1 && s.poulailler.poules > 0, 'les poules nourries');
  assert(r[b.id].actions >= 1, 'une préparation lancée');
  assert(s.stations.cuisine.tache, 'la cuisinière travaille');
  assertEqual(r[d.id].actions, 0, 'le verger attend');
});

/* ---------- les outils, l'attente, le repos ---------- */

test('sans outil, rien : la tâche attend et le dit ; donner, reprendre', () => {
  const { s, V: [v] } = ile();
  // (la faux : le fauchage a ses postes sur l'île, l'herbe haute)
  s.outils.faux = false;
  attribuer(s, v.id, 'fauchage');
  assert(/fabrique-la à l'Atelier/.test(tacheAttente(s, v)), 'il lui faut une faux (à fabriquer)');
  const segs = journeeDuVillage(s).get(v.id);
  assert(!segs.some((x) => x.etat === 'travail'), 'pas de créneau de travail : il vit sa journée');
  const p = paroleVillageois(s, v.id, { heure: 9, activite: 'dehors' });
  assert(/faux/.test(p.texte), `il le dit : « ${p.texte} »`);
  const fibre = countItem(s, 'fibre');
  assertEqual(journee(s)[v.id].actions, 0, 'aucune action');
  assertEqual(countItem(s, 'fibre'), fibre, 'pas de fibre');
  // donner : il faut l'avoir
  assert(!donnerOutil(s, v.id, 'faux').ok, 'le joueur n\'en a pas');
  s.outils.faux = true;
  assert(/donne-lui la tienne/.test(tacheAttente(s, v)), 'le joueur en a une : la lui donner');
  assert(donnerOutil(s, v.id, 'faux').ok, 'donnée');
  assertEqual([s.outils.faux, v.outil], [false, 'faux'], 'elle passe chez lui');
  assert(journeeDuVillage(s).get(v.id).some((x) => x.etat === 'travail'), 'il travaille');
  assert(!reprendreOutil(s, 'personne').ok, 'personne');
  s.outils.faux = true;
  assert(!reprendreOutil(s, v.id).ok, 'le joueur en a déjà une : refus');
  s.outils.faux = false;
  assert(reprendreOutil(s, v.id).ok && s.outils.faux && v.outil === null, 'reprise');
  // la pioche améliorée lui profite : c'est le niveau de la ferme
  s.outils.pioche = true; s.outils.niveauPioche = 3;
  assert(donnerOutil(s, v.id, 'pioche').ok, 'la pioche de fer');
  attribuer(s, v.id, 'pierre');
  assertEqual(s.outils.niveauPioche, 3, 'son niveau reste');
});

test('l\'île : le bois, la pierre et la pêche ont leurs postes et produisent, par les gestes du joueur', () => {
  for (const [id, outil, attendu] of [['bois', 'hache', 'bois'], ['pierre', 'pioche', 'pierre'], ['peche', 'canne', null]]) {
    const { s, V: [v] } = ile();
    assert(attribuer(s, v.id, id).ok, id);
    if (outil) assert(donnerOutil(s, v.id, outil).ok, `${id} : son outil`);
    assert(postesDe(s, id, v).length > 0, `${id} : des postes sur l'île`);
    assertEqual(tacheAttente(s, v), null, `${id} : rien n'attend`);
    const moi = cote(s), r = journee(s)[v.id];
    assert(r.actions > 0, `${id} : des actions`);
    if (attendu) assert((r.produit[attendu] || 0) > 0, `${id} : ${attendu} (${JSON.stringify(r.produit)})`);
    else assert(Object.keys(r.produit).some((k) => DATA.OBJETS[k] && DATA.OBJETS[k].categorie === 'poisson') || r.actions > 0, `${id} : des lancers`);
    assertEqual(cote(s), moi, `${id} : rien pour le joueur`);
  }
  // l'appui long : un arbre de l'île propose le bois, la mer la pêche
  const { s, V: [v] } = ile();
  attribuer(s, v.id, 'bois');
  const arbre = postesDe(s, 'bois', v)[0].vers;
  assert(tachesDuPoste(s, arbre).includes('bois'), 'un arbre : le bois');
  attribuer(s, v.id, 'peche');
  assert(tachesDuPoste(s, postesDe(s, 'peche', v)[0].vers).includes('peche'), 'l\'eau : la pêche');
});

test('l\'île : l\'identifiant d\'une pièce (pieceDeLaCase) est celui que la scène dessine', () => {
  const s = partie(1), ile = ileDeLaPartie(s), n = ile.n;
  const ctx = contexteIle(ile, s.carte.graine, MONDE.REGION);
  const reg = regionDeLIle(ctx, 2, 2);
  const ids = new Set(objetsDeRegion(reg).map((o) => o.id));
  let vus = 0, total = 0;
  for (let y = reg.cy0; y < reg.cy0 + reg.ch; y++) for (let x = reg.cx0; x < reg.cx0 + reg.cl; x++) {
    const p = pieceDeLaCase(ile, s.carte.graine, y * n + x);
    // (les cultures et les fruitiers de l'île sont sur leurs propres planches : objetsDeRegion lit les arbres et les roches)
    const lu = p && lireIdMonde(idObjetMonde(p.nom, p.x, p.y));
    if (!lu || !lu.regle || reglesDeLIle()[p.nom]) continue;
    total += 1;
    if (ids.has(idObjetMonde(p.nom, p.x, p.y))) vus += 1;
  }
  assert(total > 10, `des pièces dans la région (${total})`);
  assertEqual([vus, total].join('/'), [total, total].join('/'), 'chaque pièce de l\'île a l\'identifiant que la scène lui donne');
});

test('en repos, rien ; la tâche « aucune » ; une tâche inconnue est refusée', () => {
  const { s, V: [v] } = ile();
  donnerOutil(s, v.id, 'hache'); attribuer(s, v.id, 'bois');
  v.repos = true;
  assert(!journeeDuVillage(s).get(v.id).some((x) => x.etat === 'travail'), 'pas de travail');
  assertEqual(journee(s)[v.id].actions, 0, 'rien');
  assertEqual(quiFaitQuoi(s)[0].etat, 'repos', 'qui fait quoi : au repos');
  v.repos = false;
  assert(!attribuer(s, v.id, 'danser').ok, 'inconnue');
  assert(executerCommande(s, { id: 'a', type: 'villageois.attribuer', args: { id: v.id, tache: 'aucune' } }).ok, 'aucune');
  assertEqual(v.tache, null, 'plus de tâche');
  assert(executerCommande(s, { id: 'b', type: 'villageois.attribuer', args: { id: v.id, tache: 'pierre' } }).ok, 'la pierre');
  assert(executerCommande(s, { id: 'c', type: 'villageois.outil', args: { id: v.id, outil: 'reprendre' } }).ok, 'reprendre');
  assert(executerCommande(s, { id: 'd', type: 'villageois.outil', args: { id: v.id, outil: 'pioche' } }).ok, 'donner');
  assertEqual(v.outil, 'pioche');
  assert(!executerCommande(s, { id: 'e', type: 'villageois.outil', args: { id: v.id, outil: 'marteau' } }).ok, 'pas un outil');
});

/* ---------- la journée ---------- */

test('la journée : les créneaux de travail, une pause par plage, les repas ; deux camarades côte à côte', () => {
  const { s, V: [a, b] } = ile(2);
  for (const v of [a, b]) { attribuer(s, v.id, 'cueillette'); }
  const J = journeeDuVillage(s);
  const [p1, p2] = TA.TRAVAIL;
  for (const v of [a, b]) {
    const segs = J.get(v.id), tr = segs.filter((x) => x.etat === 'travail');
    assert(tr.length > 0, 'du travail');
    for (const x of tr) {
      const m = (x.de + x.a) / 2;
      assert((m >= p1[0] - 0.5 && m < p1[1] + 0.5) || (m >= p2[0] - 0.5 && m < p2[1] + 0.5), 'aux heures de travail');
      assertEqual(x.but.sorte, 'travail');
      assertEqual(x.lieu.genre, 'devant');
    }
    assert(segs.some((x) => x.etat === 'repas' && x.de >= 11.5 && x.de < 13), 'le repas de midi');
    // (la pause : un créneau de la plage du matin qui n'est pas du travail)
    const matin = segs.filter((x) => (x.de + x.a) / 2 >= p1[0] && (x.de + x.a) / 2 < p1[1]);
    assert(matin.some((x) => x.etat !== 'travail'), 'une pause le matin');
    assert(segs.some((x) => x.de >= p2[1] && x.etat !== 'travail' && x.a <= 19), 'la fin d\'après-midi est libre');
  }
  // (les mêmes heures : postes voisins, la même clé, chacun avec l'autre)
  const ta = J.get(a.id).filter((x) => x.etat === 'travail'), tb = J.get(b.id).filter((x) => x.etat === 'travail');
  const W = farmTerrain(s).LARGEUR;
  const ensemble = ta.filter((x) => tb.some((y) => y.but.cle === x.but.cle && x.de < y.a && y.de < x.a));
  assert(ensemble.length > 0, 'au même poste, en même temps');
  for (const x of ensemble) {
    assert(x.but.avec.includes(b.id), 'avec son camarade');
    const y = tb.find((q) => q.but.cle === x.but.cle);
    const d = Math.max(Math.abs((x.lieu.case % W) - (y.lieu.case % W)), Math.abs(Math.floor(x.lieu.case / W) - Math.floor(y.lieu.case / W)));
    assert(d <= 4 && x.lieu.case !== y.lieu.case, 'côte à côte, pas sur la même case');
  }
  // (déterministe)
  const s2 = copie(s);
  assertEqual(JSON.stringify(journeeDuVillage(s2).get(a.id)), JSON.stringify(J.get(a.id)), 'la même journée');
});

test('au fil de la journée : le matin à l\'heure, à parts égales, le repas de midi, l\'après-midi ; la nuit finit le reste, le journal', () => {
  const { s, V: [v] } = ile();
  donnerOutil(s, v.id, 'faux'); attribuer(s, v.id, 'fauchage');
  const [matin, avant] = servicesDuJour(s, v);
  assertEqual([matin, avant], [TA.ACTIONS, 0], 'le matin : huit actions ; l\'après-midi : rien avant le repas');
  assertEqual(actionsDues(s, v, 7), 0, 'avant le travail : rien');
  const midi = actionsDues(s, v, 10);
  assert(midi > 0 && midi < matin, 'au milieu du matin : une partie');
  // (la journée qui avance : le moteur fait le travail à l'heure, et il mange à la moitié de ses heures)
  while (!repasDuJour(s, v)) tick(s, 5);
  assertEqual(v.travail.gestes, matin, 'le matin fini avant le repas');
  assert(repasDuJour(s, v).mange && repasDuJour(s, v).plat, 'il a mangé un plat (le pain de la boîte)');
  const [, apres] = servicesDuJour(s, v);
  assertEqual(apres, TA.ACTIONS + DATA.VILLAGE.CADENCE.PLAT, 'l\'après-midi : huit, une de plus après un plat');
  const A = matin + apres;
  assertEqual(actionsDues(s, v, 17), A, 'après : toutes');
  assertEqual(v.travail.gestes, actionsDues(s, v), 'ce que l\'heure doit');
  assert(avancerTaches(s) === 0, 'rien de plus d\'ici la prochaine action');
  const moi = cote(s);
  runNight(s);
  const J = v.journal[v.journal.length - 1];
  assertEqual([J.tache, J.actions], ['fauchage', A], 'le journal : la tâche, toutes ses actions');
  assert(J.produit.fibre > 0 && J.mange, 'ce qu\'il a produit, ce qu\'il a mangé');
  assertEqual(JSON.parse(cote(s))[1], JSON.parse(moi)[1], 'pas d\'XP pour le joueur');
  assert(v.journal.length <= DATA.VILLAGE.ARRIVEE.JOURNAL, 'sept jours au plus');
});

test('la fiche : les tâches, celles qu\'il peut faire, ce qui manque, qui l\'a déjà', () => {
  const { s, V: [a, b] } = ile(2);
  attribuer(s, a.id, 'cueillette');
  const L = tachesPour(s, b.id);
  assertEqual(L.map((t) => t.id), listeTaches(), 'toutes');
  const cu = L.find((t) => t.id === 'cueillette');
  assertEqual(cu.prise, [a.prenom], 'qui l\'a déjà');
  assert(L.find((t) => t.id === 'cuisine').manque, 'la cuisine : ce qui manque');
  assertEqual(L.find((t) => t.id === 'bois').manque, tacheManque(s, b, 'bois'), 'le bois : ce qui manque');
});

/* ---------- la sauvegarde, le joueur automatique ---------- */

test('le joueur automatique loge un villageois, lui confie une tâche et son outil', () => {
  const { s } = ile(0);
  s.palier = DATA.SIMULATION.VILLAGEOIS.MAISON_PALIER;
  s.outils = { hache: false, pioche: false, choisi: 'houe' };
  addItem(s, 'fibre', 10); addItem(s, 'planche', 10); addItem(s, 'bois', 20); addItem(s, 'pierre', 20);
  botVillageois(s);
  assertEqual(villageoisDe(s).length, 0, 'la maison bâtie, il arrive au bac');
  for (let k = 0; k < 6 && !villageoisDe(s).length; k++) runNight(s);
  const [v] = villageoisDe(s);
  assert(v, 'il est arrivé');
  botVillageois(s);
  assert(v.tache, `une tâche : ${v.tache}`);
  assertEqual(tacheAttente(s, v), null, 'rien ne lui manque');
  if (tacheDef(v.tache).outil) assertEqual(v.outil, tacheDef(v.tache).outil, 'son outil');
});

/* ---------- la tournée du port, retirée ---------- */

test('une partie d\'avant : la brouette, la charrette et les rails rendent leurs matériaux ; la tournée et la charrette du village s\'effacent', () => {
  const { s, V: [v] } = ile(1);
  addItem(s, 'brouette', 1);
  addItem(s, 'charrette', 1);
  const avant = { planche: countItem(s, 'planche'), lingot_fer: countItem(s, 'lingot_fer'), bois: countItem(s, 'bois'), corde: countItem(s, 'corde'), pierre: countItem(s, 'pierre') };
  s.dehors = { ...(s.dehors || {}), rails: [5, 10] };   // (dix cases de rails : deux recettes rendues)
  s.charrette = { capacite: 2, vitesse: 1 };
  v.tache = 'navette';
  v.vendre = ['bois'];
  const r = reparerPartie(s);
  assertEqual([countItem(r, 'brouette'), countItem(r, 'charrette')], [0, 0], 'plus de véhicule');
  assertEqual(countItem(r, 'planche') - avant.planche, 4 + 10 + 2 * 2, 'les planches');
  assertEqual(countItem(r, 'lingot_fer') - avant.lingot_fer, 1 + 3 + 2, 'le fer');
  assertEqual(countItem(r, 'bois') - avant.bois, 2 + 6, 'le bois');
  assertEqual(countItem(r, 'corde') - avant.corde, 2, 'les cordes');
  assertEqual(countItem(r, 'pierre') - avant.pierre, 2, 'les pierres des rails');
  assert(!('charrette' in r) && !('rails' in (r.dehors || {})), 'la charrette du village et les rails effacés');
  const w = r.villageois.find((x) => x.id === v.id);
  assertEqual([w.tache, 'vendre' in w], [null, false], 'le villageois de la tournée sans tâche');
});

test('la bulle de besoin (refonte des bulles, lot B) : l\'outil qui manque, son icône ; rien quand il travaille', () => {
  const { s, V } = ile(2, 3);
  const [a, b] = V;
  assertEqual(besoinsDesVillageois(s), {}, 'sans tâche, aucun besoin');
  attribuer(s, a.id, 'bois');
  const B = besoinsDesVillageois(s);
  assertEqual(B[a.id], { icone: DATA.HACHE.ICONE, texte: 'Il me faut une hache.' }, 'il lui faut une hache');
  assert(!B[b.id], 'l\'autre n\'a besoin de rien');
  assert(donnerOutil(s, a.id, 'hache').ok, 'on lui donne la hache');
  assert(!besoinsDesVillageois(s)[a.id] || besoinsDesVillageois(s)[a.id].icone !== DATA.HACHE.ICONE, 'la hache donnée : ce besoin s\'efface');
  // (il travaille ; l'île n'a aucun coffre où vider son sac : la bulle 📦 ; un coffre posé, elle s'efface)
  const coffres = s.coffres;
  s.coffres = {};
  const sans = besoinsDesVillageois(s)[a.id];
  assert(sans && sans.icone === DATA.VILLAGE.SOCIAL.BESOIN.coffre && /coffre/.test(sans.texte), `sans coffre : ${JSON.stringify(sans)}`);
  s.coffres = { [a.maison ?? 0]: { items: {} } };
  assert(!besoinsDesVillageois(s)[a.id], 'un coffre posé : plus de bulle');
  s.coffres = coffres;
});

test('le bûcheron replante des arbres, le faucheur de l\'herbe, là où ils ont coupé ; ils gardent ces graines dans leur sac', async () => {
  const { sacDuVillageois, graineAReplanter } = await import('../../js/engine/taches.js');
  assert(graineAReplanter('bois', 'gland') && graineAReplanter('bois', 'pomme_de_pin'), 'le bûcheron : le gland, la pomme de pin');
  assert(!graineAReplanter('bois', 'graine_herbe') && graineAReplanter('fauchage', 'graine_herbe'), 'le faucheur : la graine d\'herbe');
  assert(!graineAReplanter('cueillette', 'gland') && !graineAReplanter('fauchage', 'gland'), 'les autres : rien');
  for (const [tache, outil, graine] of [['bois', 'hache', 'gland'], ['fauchage', 'faux', 'graine_herbe']]) {
    const { s, V: [v] } = ile();
    donnerOutil(s, v.id, outil); attribuer(s, v.id, tache);
    const I = ileDeLaPartie(s), avant = I.semis.size;
    sacDuVillageois(v).items[graine] = [{ qty: 4, origin: 'produit' }];
    // (l'herbe pousse en 2 nuits : chaque graine en terre est comptée le jour où elle y est)
    let plantes = 0, plus = false;
    for (let k = 0; k < 3; k++) {
      journee(s);
      plantes = Math.max(plantes, [...I.semis.values()].filter((x) => x.objet === graine).length);
      plus = plus || I.semis.size > avant;
      runNight(s);
    }
    assert(plus && plantes > 0, `${tache} : il a replanté (${plantes})`);
    assert(Array.isArray(v.replanter), `${tache} : les cases à replanter`);
    // (ses graines restent dans son sac, la nuit aussi ; rien d'autre)
    for (const k of Object.keys(sacDuVillageois(v).items)) assert(graineAReplanter(tache, k), `${tache} : ${k} gardé`);
  }
});

test('le faucheur : l\'herbe toute fauchée près de sa maison, il va plus loin ; ses coups de faux donnent des graines qu\'il sème', async () => {
  const { sacDuVillageois } = await import('../../js/engine/taches.js');
  const { s, V: [v] } = ile();
  donnerOutil(s, v.id, 'faux'); attribuer(s, v.id, 'fauchage');
  const T = farmTerrain(s), W = T.LARGEUR, o = v.maison;
  const d = (a, b) => Math.max(Math.abs((a % W) - (b % W)), Math.abs(Math.floor(a / W) - Math.floor(b / W)));
  s.outils.herbes = {};
  let pres = 0;
  for (const [k, ids] of Object.entries(T.HERBES)) if (d(Number(k), o) <= TA.RAYON) for (const id of ids) { s.outils.herbes[id] = { retour: 9999 }; pres++; }
  assert(pres > 0, 'de l\'herbe près de sa maison');
  const r = tachesNuit(s)[v.id];
  assert(r && r.actions > 0, `il fauche plus loin (${r && r.actions})`);
  // (sans graine donnée : celles de ses coups de faux, une fois sur GRAINES.CHANCE ; il les sème)
  const I = ileDeLaPartie(s);
  let graines = 0, semees = 0;
  for (let j = 0; j < 4; j++) {
    runNight(s);
    tachesNuit(s);
    graines += (v.travail && v.travail.produit && v.travail.produit.graine_herbe) || 0;
    semees = Math.max(semees, [...I.semis.values()].filter((x) => x.objet === 'graine_herbe').length);
  }
  assert(graines > 0, `ses coups de faux donnent des graines (${graines})`);
  assert(semees > 0, `il les sème (${semees})`);
  for (const k of Object.keys(sacDuVillageois(v).items)) assertEqual(k, 'graine_herbe', 'rien d\'autre dans son sac');
});
