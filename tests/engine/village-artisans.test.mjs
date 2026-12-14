/* ==========================================================================
   Tests du chantier « l'île à bâtir » : les commerces d'artisans et la forge (docs/jeu.md ;
   js/engine/artisans.js).
   - l'envie : JOURS jours à la tâche de la filière (comptés la nuit), une ligne de la chronique, sa bulle ; elle ne
     s'éteint pas ; l'affinité (le palier d'amitié) ; le local (l'établi et le comptoir dans une pièce close, l'enseigne
     dehors près de la porte) ; la décision du joueur, ce qui manque dit sans détour ; à l'ouverture, le nom, la
     chronique, la fête, la tâche du commerce ;
   - le travail : le poste devant l'établi ; LOTS lots par jour, un de plus avec l'ancienneté, jamais avec l'argent ;
     les matières achetées au coffre commun de sa bourse (les pièces à chaque déposant), son stock d'abord ; bourse
     vide : rien que les commandes ; l'amitié lui apprend des pièces ;
   - la vente : au joueur, aux villageois (leur créneau au comptoir, ce dont ils ont besoin), au bac ; le travail à
     façon ; les commandes payées ;
   - l'Atelier du joueur : ce que la forge fait, il ne le fait plus, seulement si une forge est ouverte ;
   - le journal et le tableau ; la sauvegarde (98 → 99) ; les commandes du moteur ; le joueur automatique
     rien.
   Lancer seul : node tests/run-tests.mjs village-artisans.
   ========================================================================== */

import { achatsCommercesDuJour, actionsDues, avanceeDuLot, acheterAuCommerce, acheterAuComptoir, actionsDuJour, addItem, auCommun, auCoffreDuCommerce, arriverVillageois, attribuer, awakeMsAtHour, bilanCommerce, botCommerce, chroniqueDe, commanderAuCommerce, commercesAuBac, commercesDe, conditionsCommerce, countItem, craftStatus, DATA, donnerOutil, executerCommande, farmTerrain, journeeDuVillage, locaux, lotCommerce, lotsDuJour, nomDe, ouvrirCommerce, parlerVillageois, paroleVillageois, postesDe, prixArtisan, recetteDebloquee, rembourserCommandes, recettesConnues, runNight, tableauVillage, tacheDef, testMaisonVillageois, lettresCommerce, travailleAujourdhui } from '../../js/engine/index.js';
import { ajouterAmitie, palierAmitie } from '../../js/engine/amitie.js';
import { testLocalCommerce } from '../../js/engine/testmode.js';
import { feteDuJourVillage, villageVocation } from '../../js/engine/fetes-village.js';
import { assert, assertEqual, auCoffre, auCoffrePres, auCommunTest, boite, partie, test, poserPortEssai } from './aide.mjs';

const AR = DATA.ARTISANS;
const SEUIL = DATA.AMITIE.ECHELLE.PALIERS[AR.AMITIE];

// L'île de test : le port, `n` villageois dans leurs maisons, la boîte pleine, les outils du joueur.
function ile(n = 2, seed = 1) {
  const s = partie(seed);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const V = [];
  for (let k = 0; k < n; k++) V.push(arriverVillageois(s, { direct: true }).villageois);
  return { s, V };
}

// Un mineur qui a son envie, ami du joueur, et le local bâti : la forge ouverte. → { s, V, v (l'artisan), c, local }.
function forge(n = 2, seed = 1) {
  const { s, V } = ile(n, seed);
  const v = V[0];
  assert(donnerOutil(s, v.id, 'pioche').ok && attribuer(s, v.id, 'pierre').ok, 'à la pierre');
  v.pratique = { pierre: AR.JOURS };
  runNight(s);
  ajouterAmitie(s, v.id, SEUIL);
  const local = testLocalCommerce(s, 'forge', true);
  assert(local.ok, 'le local');
  const r = ouvrirCommerce(s, v.id, 'forge');
  assert(r.ok, `ouvert : ${r.error || ''}`);
  return { s, V, v, c: r.commerce, local, r };
}

/* ---------- l'envie, les conditions, la décision ---------- */

test('l\'envie : JOURS jours à la tâche de la filière, comptés la nuit ; une ligne de la chronique, sa bulle ; elle ne s\'éteint pas', () => {
  assertEqual([AR.JOURS, AR.LOTS, AR.AMITIE], [10, 3, 2], 'les réglages proposés');
  const { s, V: [v, w] } = ile();
  assert(donnerOutil(s, v.id, 'pioche').ok && attribuer(s, v.id, 'pierre').ok, 'à la pierre');
  // (une journée de travail compte un jour de pratique ; sans travail, rien)
  s.awakeMs = awakeMsAtHour(12);
  v.travail = { jour: s.day, tache: 'pierre', actions: 2, produit: {}, utilise: {}, essai: 0 };
  runNight(s);
  assertEqual(v.pratique.pierre, 1, 'un jour');
  assertEqual(w.pratique, undefined, 'sans tâche, rien');
  v.pratique.pierre = AR.JOURS - 1;
  // (une nuit sans tâche : pas de jour de pratique, pas d'envie)
  attribuer(s, v.id, null);
  runNight(s);
  assertEqual([v.pratique.pierre, v.envies], [AR.JOURS - 1, undefined], 'pas encore');
  attribuer(s, v.id, 'pierre');
  v.travail ={ jour: s.day, tache: 'pierre', actions: 1, produit: {}, utilise: {}, essai: 0 };
  runNight(s);
  assertEqual(v.envies, { forge: s.day - 1 }, 'l\'envie est née');
  assertEqual(s.nuit.artisans.envies, [{ id: v.id, sorte: 'forge' }], 'la nuit le dit (la page en fait une notification)');
  const l = chroniqueDe(s).lignes.find((x) => x.type === 'envie');
  assert(l && l.d.qui === v.id && l.d.quoi === 'une forge', 'la chronique : « … rêve d\'ouvrir une forge. »');
  // (sa bulle : il la dit à la première conversation du jour)
  const r = parlerVillageois(s, v.id, paroleVillageois(s, v.id, { heure: 17 }));
  assertEqual(r.envie, 'forge', 'il en parle');
  assert(AR.COMMERCES.forge.ENVIE.includes(r.texte), `« ${r.texte} »`);
  // (elle ne s'éteint pas : une autre tâche, des nuits passent)
  attribuer(s, v.id, 'bois');
  for (let k = 0; k < 3; k++) runNight(s);
  assert(Number.isInteger(v.envies.forge), 'toujours là');
  assertEqual(chroniqueDe(s).lignes.filter((x) => x.type === 'envie').length, 1, 'une seule ligne');
});

test('les conditions : l\'envie, l\'affinité, le local ; la fiche dit ce qui manque ; le joueur décide (ou pas)', () => {
  const { s, V: [v] } = ile();
  let C = conditionsCommerce(s, v.id, 'forge');
  assertEqual([C.ok, C.envie.ok, C.amitie.ok, C.local.ok], [false, false, false, false], 'rien encore');
  assert(/10 jours/.test(C.envie.texte) && /cordial/.test(C.amitie.texte) && /enclume/.test(C.local.texte), `dit : ${C.envie.texte} / ${C.amitie.texte} / ${C.local.texte}`);
  // (la refonte des textes des commerces, lot C : les mêmes en mots courts, pour la fiche)
  assertEqual([C.envie.court, C.amitie.court.replace(/ \(\+\d+\)$/, ''), C.local.court], [`${DATA.TACHES.LISTE.pierre.icone} 0/10 j`, '💛💛 cordial', '🏠 un local à bâtir'], 'en mots courts');
  assert(/^🏘️/.test(C.plafond.court) || /⚓/.test(C.plafond.court), `le plafond : ${C.plafond.court}`);
  assert(!ouvrirCommerce(s, v.id, 'forge').ok, 'refusé');
  v.envies = { forge: s.day };
  ajouterAmitie(s, v.id, SEUIL);
  C = conditionsCommerce(s, v.id, 'forge');
  assertEqual([C.envie.ok, C.amitie.ok, C.local.ok], [true, true, false], 'le local manque');
  // (le local : l'établi seul, puis le comptoir, puis l'enseigne)
  const L = testLocalCommerce(s, 'forge', true);
  const B = s.blocs, ens = B[L.enseigne], comp = B[L.comptoir];
  delete B[L.enseigne]; delete B[L.comptoir];
  assert(/comptoir/.test(conditionsCommerce(s, v.id, 'forge').local.texte), 'il manque le comptoir');
  B[L.comptoir] = comp;
  assert(/enseigne/.test(conditionsCommerce(s, v.id, 'forge').local.texte), 'il manque l\'enseigne');
  B[L.enseigne] = ens;
  assertEqual(locaux(s, 'forge').map((l) => l.complet), [true], 'le local est bâti');
  assert(conditionsCommerce(s, v.id, 'forge').ok, 'tout y est');
  // (le joueur laisse l'envie sans suite : rien ne change, rien n'est compté)
  for (let k = 0; k < 2; k++) runNight(s);
  assertEqual([commercesDe(s).length, v.tache], [0, null], 'pas de minuterie cachée');
  // (il décide)
  const r = ouvrirCommerce(s, v.id, 'forge');
  assert(r.ok, 'ouvert');
  assertEqual([v.tache, v.commerce, r.commerce.qui, r.commerce.etabli], ['forge', r.commerce.id, v.id, L.etabli], 'l\'artisan, son établi');
  assertEqual(nomDe(s, 'commerce', r.commerce.id), r.nom, 'I7g : son nom');
  assert(chroniqueDe(s).lignes.some((x) => x.type === 'commerce' && x.d.qui === v.id), 'la chronique');
  assert(villageVocation(s).fetes.some((f) => f.sorte === 'ouverture' && f.commerce === r.commerce.id), 'I8a : la fête de l\'ouverture');
  assert(feteDuJourVillage(s, r.fete.jour), 'fixée');
  // (le palier 6 le compte ; un seul commerce par artisan ; le local est pris)
  assert(!ouvrirCommerce(s, v.id, 'forge').ok, 'déjà ouvert');
  assert(!attribuer(s, v.id, 'bois').ok, 'l\'artisan garde sa tâche');
  const autre = arriverVillageois(s, { direct: true });
  assert(!autre.ok || !attribuer(s, autre.villageois.id, 'forge').ok, 'la tâche d\'un commerce ne se confie pas');
});

/* ---------- le travail ---------- */

test('le travail : à l\'établi, LOTS lots par jour ; un de plus avec l\'ancienneté ; jamais plus avec l\'argent', () => {
  const { s, v, c, local } = forge();
  assertEqual(tacheDef('forge').lieu, 'commerce');
  const P = postesDe(s, 'forge', v);
  assert(P.length === 1 && P[0].dedans && s.blocs[P[0].case] === undefined, 'un poste dans la pièce');
  assertEqual([P[0].case, P[0].vers], [local.etabli + 1 + farmTerrain(s).LARGEUR, local.etabli + 1], 'devant l\'enclume (la moitié droite de l\'établi)');
  assert(travailleAujourdhui(s, v), 'il travaille');
  v.cadence = 0; // (le repas de la veille, F19 : ici, sans effet ; voir plus bas)
  assertEqual([lotsDuJour(c), actionsDuJour(s, v)], [AR.LOTS, AR.LOTS], 'LOTS');
  v.bourse = 100000;
  auCommunTest(s, 'minerai_fer', 200); auCommunTest(s, 'bois', 200);
  assertEqual(actionsDuJour(s, v), AR.LOTS, 'l\'argent ne change rien');
  c.jours = AR.ANCIENNETE;
  assertEqual(lotsDuJour(c), AR.LOTS + 1, 'l\'ancienneté : un lot de plus');
  c.jours = 100 * AR.ANCIENNETE;
  assertEqual(lotsDuJour(c), AR.LOTS_MAX, 'LOTS_MAX au plus');
  c.jours = 0;
  // (F19 : la cadence du repas de la veille : un plat, un lot de plus ; la faim, un de moins)
  v.cadence = DATA.VILLAGE.CADENCE.PLAT;
  assertEqual(actionsDuJour(s, v), AR.LOTS + DATA.VILLAGE.CADENCE.PLAT, 'un plat : un lot de plus');
  v.cadence = DATA.VILLAGE.CADENCE.FAIM;
  assertEqual(actionsDuJour(s, v), Math.max(0, AR.LOTS + DATA.VILLAGE.CADENCE.FAIM), 'la faim : un lot de moins');
  v.cadence = 0;
  // (la journée : ses créneaux de travail sont devant l'établi)
  const segs = journeeDuVillage(s).get(v.id).filter((x) => x.etat === 'travail');
  assert(segs.length && segs.every((x) => x.lieu.case === P[0].case && x.lieu.dedans), 'à son poste');
  // (la nuit : il fait ses lots, l'ancienneté monte)
  runNight(s);
  const J = v.journal[v.journal.length - 1];
  assertEqual([J.tache, J.actions], ['forge', AR.LOTS], 'son journal');
  assertEqual(c.jours, 1, 'un jour d\'ancienneté');
  assertEqual(c.journal.find((x) => x.jour === s.day - 1).lots, AR.LOTS, 'le journal du commerce');
});

test('les matières : son stock d\'abord, puis le coffre commun, achetées de sa bourse au prix de l\'île (les pièces au déposant) ; bourse vide, rien', () => {
  const { s, V: [, w], v, c } = forge();
  // (le coffre du joueur ne compte plus : l'artisan achète au coffre commun, F23 lot B)
  addItem(s, 'minerai_fer', 8); addItem(s, 'bois', 8);
  v.bourse = 30;
  assert(!lotCommerce(s, v).ok, 'rien au coffre commun');
  auCommunTest(s, 'minerai_fer', 8); auCommunTest(s, 'bois', 8);
  const pieces = s.pieces, minerai = countItem(s, 'minerai_fer');
  const r = lotCommerce(s, v);
  assert(r.ok && r.lot.recette === 'lingot_fer', 'un lingot d\'abord (rien en vente)');
  const cout = 4 * prixArtisan('minerai_fer') + 3 * prixArtisan('bois');
  assertEqual([s.pieces - pieces, 30 - v.bourse, 8 - auCommun(s, 'minerai_fer'), countItem(s, 'minerai_fer')], [cout, cout, 4, minerai], 'payé au joueur, qui l\'a déposé, de sa bourse ; rien pris à son coffre');
  assertEqual(r.produit, { pieces: cout }, 'son produit pour le tableau : ce qu\'il a payé à la ferme');
  assertEqual(c.stock, { lingot_fer: 1 }, 'au comptoir');
  // (il fond d'abord, jusqu'à STOCK lingots ; puis des clous : de son lingot, rien acheté)
  c.stock.lingot_fer = AR.STOCK;
  const p2 = s.pieces;
  const r2 = lotCommerce(s, v);
  assert(r2.ok && r2.lot.recette === 'clous' && s.pieces === p2, 'son stock d\'abord');
  assertEqual(c.stock, { lingot_fer: AR.STOCK - 1, clous: 4 });
  // (ce qu'un villageois a déposé : ses pièces vont à lui ; ce que l'artisan a déposé lui-même ne lui coûte rien)
  c.stock = {};
  s.commun.lots = {};
  auCommunTest(s, 'minerai_fer', 4, w.id); auCommunTest(s, 'bois', 3, v.id);
  v.bourse = 1000; w.bourse = 0;
  const p3 = s.pieces;
  const r3 = lotCommerce(s, v);
  assert(r3.ok && r3.lot.recette === 'lingot_fer', 'le lingot');
  assertEqual([w.bourse, 1000 - v.bourse, s.pieces - p3, r3.produit], [4 * prixArtisan('minerai_fer'), 4 * prixArtisan('minerai_fer'), 0, {}], 'le minerai payé au mineur, son bois gratuit');
  // (bourse vide : rien à son compte)
  auCommunTest(s, 'bois', 10); auCommunTest(s, 'minerai_fer', 10);
  c.stock = {};
  v.bourse = 0;
  assert(!lotCommerce(s, v).ok, 'bourse vide : il attend les commandes');
  // (l'amitié lui apprend des pièces)
  assertEqual(recettesConnues(s, c).map((x) => x.id), ['lingot_fer', 'clous', 'lame'], 'cordial');
  ajouterAmitie(s, v.id, DATA.AMITIE.ECHELLE.PALIERS[3]);
  assert(recettesConnues(s, c).some((x) => x.id === 'charniere') && palierAmitie(s, v.id) >= 3, 'proche : les charnières, le cuivre');
});

/* ---------- la vente, la façon ---------- */

test('la vente : au joueur (ses pièces à l\'artisan), aux villageois (leur créneau au comptoir), au bac', () => {
  const { s, V: [v, w], c, local } = forge();
  c.stock = { lingot_fer: 2, lame: 3, clous: 6 };
  // (au joueur)
  s.pieces = 500;
  const b0 = v.bourse;
  const r = acheterAuCommerce(s, c.id, 'lingot_fer', 1);
  assert(r.ok && r.prix === prixArtisan('lingot_fer'), 'acheté');
  assertEqual([s.pieces, v.bourse - b0, countItem(s, 'lingot_fer') >= 1, c.stock.lingot_fer], [500 - r.prix, r.prix, true, 1], 'ses pièces vont à l\'artisan');
  assert(!acheterAuCommerce(s, c.id, 'lingot_fer', 5).ok, 'pas plus qu\'il n\'en a');
  // (aux villageois : celui qui tient un outil a besoin d'une lame, tous les ENTRETIEN jours)
  w.outil = 'hache'; w.bourse = 100; w.gouts = {};
  const A = achatsCommercesDuJour(s);
  assertEqual(A.get(w.id), { commerce: c.id, objet: 'lame', fait: false }, 'il ira au comptoir');
  assert(!A.has(v.id), 'pas chez lui');
  const seg = journeeDuVillage(s).get(w.id).find((x) => x.but && x.but.sorte === 'commerce');
  assert(seg && seg.lieu.dedans && seg.lieu.vers === local.comptoir, 'son créneau, devant le comptoir');
  assert(seg.de >= DATA.TACHES.TRAVAIL[1][1] - 1, 'après le travail');
  const vb = v.bourse;
  const a = acheterAuComptoir(s, w.id, c.id, 'lame');
  assert(a.ok && a.envie === 'besoin', 'acheté');
  assertEqual([w.bourse, v.bourse - vb, w.entretien, c.stock.lame], [100 - prixArtisan('lame'), prixArtisan('lame'), s.day, 2], 'de sa bourse à celle de l\'artisan');
  assert(!acheterAuComptoir(s, w.id, c.id, 'lame').ok, 'un achat par jour');
  runNight(s);
  assertEqual(achatsCommercesDuJour(s).has(w.id), false, 'pas avant ENTRETIEN jours');
  // (au bac : ce qui dépasse BAC de chaque pièce qui se vend au port ; les lingots restent)
  c.stock = { lingot_fer: 3, clous: 6, lame: 2 };
  const vb2 = v.bourse, vendu = {};
  const out = commercesAuBac(s, s.day, vendu);
  assertEqual(c.stock, { lingot_fer: 3, clous: AR.BAC, lame: AR.BAC }, 'le reste au bac');
  assertEqual(vendu, { clous: 6 - AR.BAC, lame: 2 - AR.BAC }, 'dans ses caisses');
  assertEqual(v.bourse - vb2, out[c.id], 'pour sa bourse');
});

test('le travail à façon : le joueur dépose la matière dans le coffre du commerce et paie la façon ; la pièce lui revient, même bourse vide', () => {
  const { s, v, c } = forge();
  s.pieces = 300; v.bourse = 0;
  addItem(s, 'lingot_fer', 1);
  assert(/coffre/.test(commanderAuCommerce(s, c.id, 'clous', { facon: true }).error), 'sans coffre au commerce');
  auCoffrePres(s, c, 'bois', 1);
  assert(/manque 1 lingot/.test(commanderAuCommerce(s, c.id, 'clous', { facon: true }).error), 'la matière dans son sac ne compte pas');
  auCoffrePres(s, c, 'lingot_fer', 1);
  const k = commanderAuCommerce(s, c.id, 'clous', { facon: true });
  assert(k.ok, 'commandé');
  const facon = Math.max(AR.FACON_MIN, Math.floor((4 * prixArtisan('clous') * AR.FACON) / 100));
  assertEqual([k.commande.prix, s.pieces, v.bourse, auCoffreDuCommerce(s, c, 'lingot_fer')], [facon, 300 - facon, 0, 1], 'la façon, mise de côté sur la commande ; la matière attend le lot au coffre du commerce');
  const avant = countItem(s, 'clous');
  const r = lotCommerce(s, v);
  assert(r.ok && r.lot.commande && r.lot.commande.facon, 'au lot suivant, avant le reste');
  assertEqual([countItem(s, 'clous') - avant, c.commandes.length, auCoffreDuCommerce(s, c, 'lingot_fer'), countItem(s, 'lingot_fer')], [4, 0, 0, 1], 'les clous dans l\'inventaire ; le lingot pris au coffre du commerce, pas au sac');
  assertEqual(v.bourse, facon, 'la pièce faite : la façon lui revient');
  // (la matière reprise avant le lot : il attend)
  auCoffrePres(s, c, 'lingot_fer', 1);
  assert(commanderAuCommerce(s, c.id, 'clous', { facon: true }).ok, 'commandé');
  c.stock = { clous: AR.STOCK, lingot_fer: AR.STOCK, lame: AR.STOCK };
  for (const k of Object.values(s.coffres)) delete k.items.lingot_fer;
  assert(!lotCommerce(s, v).ok && c.commandes.length === 1, 'il attend la matière');
  c.commandes = []; c.stock = {};
  // (payée d'avance : le prix de la pièce ; il achète la matière au coffre commun comme pour lui)
  auCommunTest(s, 'minerai_fer', 8); auCommunTest(s, 'bois', 8);
  const k2 = commanderAuCommerce(s, c.id, 'lingot_fer');
  assert(k2.ok && k2.commande.prix === prixArtisan('lingot_fer'), 'payée');
  const l0 = countItem(s, 'lingot_fer');
  assert(lotCommerce(s, v).ok && countItem(s, 'lingot_fer') === l0 + 1, 'livrée');
  // (COMMANDES au plus ; ce qu'il ne sait pas encore)
  for (let i = 0; i < AR.COMMANDES; i++) assert(commanderAuCommerce(s, c.id, 'lingot_fer').ok, 'en attente');
  assert(!commanderAuCommerce(s, c.id, 'lingot_fer').ok, 'COMMANDES au plus');
  c.commandes = [];
  assert(/amitié/.test(commanderAuCommerce(s, c.id, 'lingot_or').error), 'l\'or : votre amitié le lui apprendra');
});

test('la commande payée d\'avance : l\'avance mise de côté paie ses matières, il ne la dépense pas ; pas faite à temps, elle est rendue', () => {
  const { s, v, c } = forge();
  s.pieces = 300; v.bourse = 0;
  // (bourse vide : l'avance paie les matières du lot)
  auCommunTest(s, 'minerai_fer', 4); auCommunTest(s, 'bois', 3);
  const k = commanderAuCommerce(s, c.id, 'lingot_fer');
  assert(k.ok, k.error);
  assertEqual([v.bourse, c.commandes[0].avance], [0, k.commande.prix], 'mise de côté, pas dans sa bourse');
  const l0 = countItem(s, 'lingot_fer');
  assert(lotCommerce(s, v).ok && countItem(s, 'lingot_fer') === l0 + 1, 'faite avec l\'avance');
  assert(v.bourse <= k.commande.prix && v.bourse >= 0, 'le reste de l\'avance lui revient');
  // (rien au coffre commun : pas faite ; COMMANDE_JOURS jours plus tard, rendue)
  v.bourse = 5;
  const k2 = commanderAuCommerce(s, c.id, 'lingot_fer');
  assert(k2.ok);
  const p0 = s.pieces;
  s.day += AR.COMMANDE_JOURS - 1;
  assertEqual(rembourserCommandes(s), [], 'pas encore');
  s.day += 1;
  const R = rembourserCommandes(s);
  assertEqual([R.length, s.pieces - p0, c.commandes.length, v.bourse], [1, k2.commande.prix, 0, 5], 'rendue au joueur ; sa bourse n\'y perd rien');
  assert(c.avis.some((a) => a.sorte === 'rendue'), 'l\'avis');
  // (une commande d'avant la règle : son prix était dans sa bourse ; rendue, il en est repris)
  c.commandes = [{ n: 9, recette: 'lingot_fer', facon: false, prix: 20, jour: s.day - AR.COMMANDE_JOURS }];
  v.bourse = 12;
  const p1 = s.pieces;
  rembourserCommandes(s);
  assertEqual([s.pieces - p1, v.bourse, c.commandes.length], [20, 0, 0], 'rendue, reprise à sa bourse');
});

test('la réserve de l\'artisan : ses achats à lui n\'entament pas RESERVE pièces ; les autres villageois dépensent toute leur bourse', async () => {
  const { bourseLibre, acheterAuCommun } = await import('../../js/engine/bourse.js');
  const { s, V: [v, w] } = forge();
  v.bourse = AR.RESERVE + 5; w.bourse = AR.RESERVE + 5;
  assertEqual([bourseLibre(s, v), bourseLibre(s, w)], [5, AR.RESERVE + 5], 'l\'artisan : sa bourse moins la réserve');
  // (une commode : il en a besoin, elle coûte plus que ce qu'il peut dépenser)
  auCommunTest(s, 'meuble_commode', 2);
  assert(/Pas assez/.test(acheterAuCommun(s, v.id, 'meuble_commode').error), 'l\'artisan garde sa réserve');
  v.bourse = 0;
  assertEqual(bourseLibre(s, v), 0);
  // (la réserve sert ses matières : le lot les paie)
  v.bourse = AR.RESERVE;
  auCommunTest(s, 'minerai_fer', 4); auCommunTest(s, 'bois', 3);
  c0(s);
  const r = lotCommerce(s, v);
  assert(r.ok && v.bourse < AR.RESERVE, `les matières payées de sa réserve : ${r.error || ''}`);
});
const c0 = (s) => { for (const c of commercesDe(s)) c.stock = {}; };

/* ---------- l'Atelier du joueur : jamais bloqué ---------- */

test('l\'Atelier : sans forge, le joueur fait ses clous, ses charnières, ses lames ; une forge ouverte qui les sait les lui retire', () => {
  const { s, V: [v] } = ile();
  s.atelier = { construit: true, niveau: DATA.ATELIER.NIVEAU };
  addItem(s, 'lingot_fer', 5); addItem(s, 'bois', 5);
  for (const r of ['clous', 'charniere', 'lame', 'comptoir', 'enseigne_forge', 'enclume_foyer']) assert(recetteDebloquee(s, r), `${r} à l'Atelier`);
  assert(craftStatus(s, 'clous').ok, 'il peut faire ses clous');
  v.envies = { forge: 1 };
  ajouterAmitie(s, v.id, SEUIL);
  testLocalCommerce(s, 'forge', true);
  assert(ouvrirCommerce(s, v.id, 'forge').ok, 'la forge ouverte');
  assert(!recetteDebloquee(s, 'clous') && !recetteDebloquee(s, 'lame'), 'la forge les fait désormais');
  assert(/forge/.test(craftStatus(s, 'clous').raison), craftStatus(s, 'clous').raison);
  assert(recetteDebloquee(s, 'charniere'), 'les charnières, tant qu\'il ne les sait pas : le joueur n\'est pas bloqué');
  assert(recetteDebloquee(s, 'comptoir') && recetteDebloquee(s, 'enseigne_forge'), 'ce qui n\'est pas à la forge reste');
});

/* ---------- le tableau, la sauvegarde, les commandes, le joueur automatique ---------- */

test('le tableau : une ligne par commerce ; l\'artisan rapporte ce qu\'il paie à la ferme', () => {
  const { s, v, c } = forge(2);
  auCommunTest(s, 'minerai_fer', 40); auCommunTest(s, 'bois', 40);
  v.bourse = 200;
  const cadence = Number(v.cadence) || 0; // (F19 : le repas de la veille, un lot de plus ou de moins)
  runNight(s);
  const T = tableauVillage(s, 'hier');
  assertEqual(T.commerces.length, 1);
  const L = T.commerces[0], B = bilanCommerce(s, c, 1);
  assertEqual([L.id, L.lots, L.prenom], [c.id, AR.LOTS + cadence, v.prenom], 'la ligne');
  assert(L.paye > 0 && L.paye === B.paye, `payé à la ferme : ${L.paye}`);
  const l = T.lignes.find((x) => x.id === v.id);
  assertEqual([l.tache, l.valeur], ['forge', L.paye], 'son produit : ce qu\'il a payé à la ferme');
  assertEqual(l.part, 0, 'pas de part : il est payé par son commerce');
});

test('les commandes du moteur : commerce.ouvrir, commerce.acheter, commerce.commander', () => {
  const { s, V: [v] } = ile();
  v.envies = { forge: 1 };
  ajouterAmitie(s, v.id, SEUIL);
  testLocalCommerce(s, 'forge', true);
  const o = executerCommande(s, { id: 'o', type: 'commerce.ouvrir', args: { id: v.id, sorte: 'forge' } });
  assert(o.ok, 'ouvert');
  const c = commercesDe(s)[0];
  c.stock = { clous: 4 };
  s.pieces = 100;
  assert(executerCommande(s, { id: 'a', type: 'commerce.acheter', args: { commerce: c.id, objet: 'clous', quantite: 2 } }).ok, 'acheté');
  auCoffrePres(s, c, 'lingot_fer', 1);
  assert(executerCommande(s, { id: 'c', type: 'commerce.commander', args: { commerce: c.id, recette: 'clous', facon: true } }).ok, 'commandé');
  assert(!executerCommande(s, { id: 'x', type: 'commerce.acheter', args: { commerce: c.id, objet: 'licorne', quantite: 1 } }).ok, 'mal formée');
  // (I8a : les lettres de l'enseigne, une fois débloquées par le village convivial)
  assert(!executerCommande(s, { id: 'l', type: 'commerce.lettres', args: { commerce: c.id, lettres: 'or' } }).ok, 'pas encore débloquées');
  s.vocations = { paliers: { village: DATA.VOCATIONS.village.PALIERS.length } };
  assert(executerCommande(s, { id: 'l2', type: 'commerce.lettres', args: { commerce: c.id, lettres: 'or' } }).ok, 'les lettres dorées');
  assertEqual(lettresCommerce(s, c), DATA.VOCATIONS.village.ENSEIGNES.find((x) => x.id === 'or').texte);
});

test('le joueur automatique : un mineur, une conversation par jour, le local, la décision ; puis il dépose du minerai au coffre commun', () => {
  const { s, V } = ile(3);
  s.palier = DATA.SIMULATION.VILLAGEOIS.COMMERCES[0].PALIER;
  botCommerce(s);
  const v = V.find((x) => x.tache === 'pierre');
  assert(v, 'un villageois à la pierre');
  assertEqual(palierAmitie(s, v.id) >= 1, true);
  v.envies = { forge: s.day };
  ajouterAmitie(s, v.id, SEUIL);
  const id = botCommerce(s);
  assert(id && commercesDe(s)[0].qui === v.id, `ouvert : ${id}`);
  botCommerce(s);
  assert(auCommun(s, 'minerai_fer') >= DATA.SIMULATION.VILLAGEOIS.COMMERCES[0].MATIERES.minerai_fer, 'du minerai au coffre commun');
});

test('la jauge du lot en cours (la fenêtre du commerce) : la part du lot, qui avance avec ses heures de travail ; finie le soir', () => {
  const { s, v } = forge();
  const n = actionsDuJour(s, v);
  assert(n > 0, `des lots aujourd'hui (${n})`);
  let avant = -1, vuAuTravail = false;
  for (let h = 0; h <= 24; h += 0.25) {
    const L = avanceeDuLot(s, v, h);
    assert(L && L.part >= 0 && L.part <= 1, `une part entre 0 et 1 à ${h} h`);
    // (les lots faits et la part du lot en cours : ne reculent jamais)
    const t = L.fini ? n : actionsDues(s, v, h) + L.part;
    assert(t >= avant - 1e-9, `elle avance à ${h} h (${t} après ${avant})`);
    avant = t;
    if (L.auTravail) { vuAuTravail = true; assert(L.heures > 0, 'les heures qu\'il reste au lot'); }
  }
  assert(vuAuTravail, 'des heures de travail');
  assert(avanceeDuLot(s, v, 24).fini, 'le soir, les lots du jour sont faits');
});
