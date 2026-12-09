/* ==========================================================================
   Tests du chantier « l'île à bâtir » : la part, la bourse et le coffre commun (docs/jeu.md ; js/engine/bourse.js).
   - la part : prise sur le produit, jamais sur la caisse (B-1 : pas de dette) ; ce qui ne se mange pas d'abord, les
     graines en dernier ; le reste attend le lendemain ; la tournée du port ne prend rien ; la nuit l'écrit (J.part) ;
   - le bac : le panier se vend pour lui (sa bourse), part dans les caisses ; l'import à lui (l'argent quitte l'île),
     livré au passage suivant ; ce qui se mange, il le mange ;
   - le coffre commun : poser près de la place, déposer, reprendre, acheter, les refus ; qui y va (ses goûts, ce qui lui
     manque, sa bourse, pas ses propres dépôts), son créneau devant le coffre, l'achat au milieu de son créneau, puis
     la nuit ; le déposant payé ; un achat par jour ; jamais ce qu'il déteste ; son plaisir ; des entiers partout ;
   - le joueur automatique pose le coffre commun et le garnit ; l'étal d'avant repris ; les commandes.
   Lancer seul : node tests/run-tests.mjs village-bourse.
   ========================================================================== */

import { acheterAuCommun, achatsDuJour, achatsNuit, addItem, deposantsDe, deposerSurplusAuCommun, aPortee, arriverVillageois, auCommun, avancerAchats, avancerBac, awakeMsAtHour, botCommun, caseCommun, countItem, DATA, deposerAuCommun, deposerAuCommunPar, devantCommun, enVenteAuCommun, envieDe, executerCommande, joueurAcheteAuCommun, journeeDuVillage, mangerSesProvisions, partDue, poserCommunLibre, portDe, prendreAvisCommun, prendrePart, prixIle, prixImport, reparerPartie, reprendreDuCommun, runNight, testMaisonVillageois, valeurIle, vendableAuCommun, vendrePaniers, villageoisDe } from '../../js/engine/index.js';
import { casePlace, refusPoseIle } from '../../js/engine/ile/village.js';
import { assert, assertEqual, boite, partie, test, poserPortEssai } from './aide.mjs';

const copie = (o) => JSON.parse(JSON.stringify(o));
const BO = DATA.VILLAGE.BOURSE;

// La partie de test : le port, `n` maisons de villageois et leurs villageois, la boîte pleine.
function ile(n = 1, seed = 1) {
  const s = partie(seed);
  poserPortEssai(s);
  boite(s, { pain: 80 });
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const V = [];
  for (let k = 0; k < n; k++) {
    const r = arriverVillageois(s, { direct: true });
    assert(r.ok, 'il arrive');
    V.push(r.villageois);
  }
  return { s, V };
}

// Ses goûts, écrits à la main.
function gouts(v, g) {
  v.gouts = { ...g };
}

/* ---------- la part ---------- */

test('la part : PART % de ce qu\'il a produit, prise sur le produit (ce qui ne se mange pas d\'abord), jamais sur la caisse', () => {
  const { s, V: [v] } = ile();
  assertEqual(DATA.VILLAGE.PART, 30, 'la part proposée : 30 %');
  addItem(s, 'laine', 3); addItem(s, 'tomate', 20); addItem(s, 'graine_tomate', 10);
  const J = { jour: s.day, produit: { laine: 3, tomate: 20, graine_tomate: 10, pieces: 50 } };
  const { net, du } = partDue(J);
  assertEqual(net, 3 * valeurIle('laine') + 20 * valeurIle('tomate') + 10 * valeurIle('graine_tomate'), 'sa valeur : le produit (pas les pièces de la tournée)');
  assertEqual(du, Math.floor((net * 30) / 100));
  const caisse = s.pieces, avant = { laine: countItem(s, 'laine'), tomate: countItem(s, 'tomate'), graine: countItem(s, 'graine_tomate') };
  const p = prendrePart(s, v, J);
  assertEqual(s.pieces, caisse, 'la caisse du joueur n\'est pas touchée');
  assert(Number.isInteger(p) && p > 0 && p <= du, `la part prise : ${p} (due ${du})`);
  assert(v.panier.laine >= 1, `la laine d'abord (elle ne se mange pas) : ${JSON.stringify(v.panier)}`);
  assertEqual(countItem(s, 'laine'), avant.laine - (v.panier.laine || 0), 'prise sur le coffre');
  assertEqual(countItem(s, 'graine_tomate'), avant.graine, 'pas les graines : il faut ressemer');
  assertEqual(Object.entries(v.panier).reduce((t, [o, n]) => t + n * valeurIle(o), 0), p, 'le panier vaut la part prise');
  assert(v.reste >= 0 && v.reste < Math.max(valeurIle('laine'), valeurIle('tomate')), `un reste plus petit qu'un objet : ${v.reste}`);
});

test('la part : ce qui est parti du coffre ne se reprend pas (B-1 : pas de dette) ; le reste attend le lendemain', () => {
  const { s, V: [v] } = ile();
  // il a produit 10 laines, mais le joueur les a déjà vendues : rien à prendre, rien de dû
  const p = prendrePart(s, v, { jour: s.day, produit: { laine: 10 } });
  assertEqual([p, Object.keys(v.panier).length], [0, 0], 'rien de pris');
  assert(v.reste <= valeurIle('laine'), `le reste ne dépasse pas un objet : ${v.reste}`);
  // un jour d'une laine : la part (30 % d'une laine) attend ; la journée suivante, elle est prise
  v.reste = 0;
  addItem(s, 'laine', 4);
  assertEqual(prendrePart(s, v, { jour: s.day, produit: { laine: 1 } }), 0, 'moins qu\'une laine : rien encore');
  assertEqual(v.reste, Math.floor((valeurIle('laine') * 30) / 100), 'le reste attend');
  let pris = 0;
  for (let k = 0; k < 4; k++) pris += prendrePart(s, v, { jour: s.day, produit: { laine: 1 } });
  assertEqual(pris, valeurIle('laine'), 'au bout de quelques jours, une laine');
  // la cuisine : la part sur ce qu'elle ajoute (le plat moins ses ingrédients)
  assertEqual(partDue({ produit: { omelette: 1 }, utilise: { oeuf: 3, huile: 1 } }).net, Math.max(0, valeurIle('omelette') - 3 * valeurIle('oeuf') - valeurIle('huile')));
});

/* ---------- le bac ---------- */

test('le bac : le panier se vend pour lui (sa bourse), part dans les caisses ; l\'import à lui quitte l\'île', () => {
  const { s, V: [v] } = ile();
  v.panier = { laine: 2, tomate: 5 };
  v.bourse = 0;
  const caisse = s.pieces, vendu = {};
  const r = vendrePaniers(s, 3, vendu);
  const valeur = 2 * valeurIle('laine') + 5 * valeurIle('tomate');
  assertEqual([v.bourse, r.ventes[v.id], v.vente.pieces], [valeur, valeur, valeur], 'sa bourse');
  assertEqual(vendu, { laine: 2, tomate: 5 }, 'dans les caisses du bac');
  assertEqual([s.pieces, Object.keys(v.panier).length], [caisse, 0], 'la caisse du joueur ne bouge pas ; le panier est vide');
  // l'import : il adore la tarte aux pommes ; sa bourse passe le seuil
  gouts(v, { tarte_pommes: 'adore' });
  v.bourse = BO.IMPORT.SEUIL + 200;
  const avant = v.bourse;
  vendrePaniers(s, 6, {});
  const c = v.commande;
  assert(c && c.objet === 'tarte_pommes' && c.n >= 1 && c.n <= BO.IMPORT.MAX, `sa commande : ${JSON.stringify(c)}`);
  assertEqual(c.prix, c.n * prixImport('tarte_pommes'));
  assertEqual(v.bourse, avant - c.prix, 'payée de sa bourse');
  assert(v.bourse >= BO.IMPORT.GARDE, 'il garde de quoi aller à l\'étal');
  assertEqual(s.pieces, caisse, 'l\'argent quitte l\'île (pas pour le joueur)');
  // le passage suivant : elle arrive ; une tarte se mange : ses provisions ; son plaisir
  vendrePaniers(s, 6 + DATA.PORT.BAC.PERIODE, {});
  assertEqual(v.provisions.tarte_pommes, c.n, 'ses provisions');
  assertEqual(v.plaisir, { jour: 6 + DATA.PORT.BAC.PERIODE, bonheur: BO.IMPORT.BONHEUR }, 'son plaisir');
  assertEqual(v.achats[v.achats.length - 1].ou, 'bac');
  // à son repas, il mange d'abord ses provisions
  const m = mangerSesProvisions(v, 1000);
  assertEqual(m.mange.tarte_pommes, c.n, 'il les mange');
});

test('le bac du moteur : à son arrivée, avancerBac vend les paniers', () => {
  const { s, V: [v] } = ile();
  v.panier = { laine: 1 };
  v.bourse = 0;
  const p = portDe(s);
  s.day = p.passe + DATA.PORT.BAC.PERIODE;
  s.awakeMs = awakeMsAtHour(DATA.PORT.BAC.HEURES[0] + 1);
  avancerBac(s);
  assertEqual(v.bourse, valeurIle('laine'), 'vendue au passage du bac');
});

/* ---------- le coffre commun ---------- */

test('le coffre commun : près de la place ; déposer, reprendre, les refus', () => {
  const { s } = ile();
  addItem(s, 'tomate', 30); addItem(s, 'lingot_fer', 2);
  assert(!deposerAuCommun(s, 'tomate', 1).ok, 'sans coffre commun posé : refusé');
  const r = poserCommunLibre(s, true);
  assert(r.ok, r.error);
  assertEqual(caseCommun(s), r.case);
  assert(aPortee(casePlace(s), r.case), 'à portée du panneau du village');
  assert(devantCommun(s).length >= 1, 'des cases devant');
  assert(deposerAuCommun(s, 'tomate', 5).ok);
  assertEqual([countItem(s, 'tomate'), enVenteAuCommun(s)[0].n, enVenteAuCommun(s)[0].prix, enVenteAuCommun(s)[0].joueur], [25, 5, prixIle('tomate'), 5], 'de l\'inventaire au coffre commun, au prix de l\'île');
  assert(!deposerAuCommun(s, 'lingot_fer', 1).ok || vendableAuCommun('lingot_fer'), 'ce qui ne se vend pas');
  assert(!deposerAuCommun(s, 'coffre_commun', 1).ok, 'pas un objet du village');
  assert(reprendreDuCommun(s, 'tomate', 2).ok);
  assertEqual(countItem(s, 'tomate'), 30 - auCommun(s, 'tomate'), 'reprises');
  // ce qu'un villageois y a mis ne se reprend pas : il s'achète
  deposerAuCommunPar(s, 'vg-x', 'tomate', 4);
  assertEqual(auCommun(s, 'tomate', { sauf: 'joueur' }), 4);
  const avant = countItem(s, 'tomate');
  assert(reprendreDuCommun(s, 'tomate', 99).ok);
  assertEqual([countItem(s, 'tomate') - avant, auCommun(s, 'tomate')], [3, 4], 'seulement les siennes');
  assert(!reprendreDuCommun(s, 'tomate', 1).ok, 'plus rien à lui');
  // les commandes
  assert(executerCommande(s, { type: 'commun.deposer', args: { objet: 'tomate', quantite: 1 } }).ok);
  assert(executerCommande(s, { type: 'commun.reprendre', args: { objet: 'tomate', quantite: 1 } }).ok);
});

test('le coffre commun : posé loin de la place, refusé ; unique', () => {
  const { s } = ile();
  const p = casePlace(s);
  assert(p !== null, 'la place');
  const loin = p + 12;
  assert(refusPoseIle(s, 'coffre_commun', [loin]) !== null, 'à plus de PORTEE cases du panneau : refusé');
  const r = poserCommunLibre(s, true);
  assert(r.ok, r.error);
  addItem(s, 'coffre_commun', 1);
  assert(!poserCommunLibre(s).ok, 'un seul coffre commun');
});

test('le joueur achète ce qu\'un villageois a déposé : ses pièces au déposant', () => {
  const { s, V: [v] } = ile();
  assert(poserCommunLibre(s, true).ok);
  v.bourse = 0;
  assertEqual(deposerAuCommunPar(s, v.id, 'tomate', 3), 3);
  s.pieces = 1000;
  const r = joueurAcheteAuCommun(s, 'tomate', 2);
  assert(r.ok, r.error);
  assertEqual([s.pieces, v.bourse, countItem(s, 'tomate'), auCommun(s, 'tomate')], [1000 - 2 * prixIle('tomate'), 2 * prixIle('tomate'), 2, 1], 'payé au déposant');
  assert(executerCommande(s, { type: 'commun.acheter', args: { objet: 'tomate', quantite: 1 } }).ok);
  assert(!joueurAcheteAuCommun(s, 'tomate', 1).ok, 'plus rien');
  s.pieces = 0;
  deposerAuCommunPar(s, v.id, 'tomate', 1);
  assert(!joueurAcheteAuCommun(s, 'tomate', 1).ok, 'sans le sou');
});

test('l\'achat : ce qu\'il adore, ce qui lui manque, ce qu\'il aime ; jamais ce qu\'il déteste ; sa bourse ; pas ses dépôts', () => {
  const { s, V: [v] } = ile();
  gouts(v, { tarte_pommes: 'adore', fraise: 'aime', tomate: 'deteste' });
  assertEqual([envieDe(v, 'tarte_pommes'), envieDe(v, 'fraise'), envieDe(v, 'tomate'), envieDe(v, 'carotte')], ['adore', 'aime', null, null]);
  assertEqual(envieDe(v, 'manteau_chaud'), 'besoin', 'un vêtement qui lui manque');
  v.affaires = { manteau_chaud: 1 };
  assertEqual(envieDe(v, 'manteau_chaud'), null, 'une fois');
  assert(poserCommunLibre(s, true).ok);
  addItem(s, 'tomate', 5); addItem(s, 'fraise', 5); addItem(s, 'tarte_pommes', 2);
  deposerAuCommun(s, 'tomate', 5); deposerAuCommun(s, 'fraise', 5);
  v.bourse = 0;
  assertEqual(achatsDuJour(s).size, 0, 'sans le sou : il ne vient pas');
  v.bourse = 100;
  assertEqual(achatsDuJour(s).get(v.id).objet, 'fraise', 'ce qu\'il aime (jamais ce qu\'il déteste)');
  deposerAuCommunPar(s, v.id, 'tarte_pommes', 2);
  assertEqual(achatsDuJour(s).get(v.id).objet, 'fraise', 'pas ce qu\'il a déposé lui-même');
  deposerAuCommun(s, 'tarte_pommes', 2);
  assertEqual(achatsDuJour(s).get(v.id).objet, 'tarte_pommes', 'ce qu\'il adore d\'abord');
  v.bourse = prixIle('tarte_pommes') - 1;
  assertEqual(achatsDuJour(s).get(v.id).objet, 'fraise', 'ce qu\'il peut payer');
});

test('l\'achat dans la journée : son créneau devant le coffre commun après le travail, l\'achat au milieu ; ses pièces au déposant ; un par jour', () => {
  const { s, V: [v, w] } = ile(2);
  gouts(v, { fraise: 'adore' }); gouts(w, { fraise: 'aime' });
  assert(poserCommunLibre(s, true).ok);
  addItem(s, 'fraise', 1);
  deposerAuCommun(s, 'fraise', 1);
  v.bourse = 50; w.bourse = 50;
  const A = achatsDuJour(s);
  assertEqual([A.has(v.id), A.has(w.id)], [true, false], 'une fraise : le premier (dans l\'ordre des id) la prend');
  const seg = journeeDuVillage(s).get(v.id).find((x) => x.but && x.but.sorte === 'commun');
  assert(seg, 'son créneau devant le coffre commun');
  assert(seg.de >= 13, `l'après-midi (${seg.de})`);
  assert(devantCommun(s).includes(seg.lieu.case) && seg.lieu.vers === caseCommun(s), 'devant le coffre, tourné vers lui');
  assert(seg.but.dit && seg.but.dit.toLowerCase().includes('fraise'), `ce qu'il dit : ${seg.but.dit}`);
  // avant le milieu : rien ; après : l'achat
  s.awakeMs = awakeMsAtHour(seg.de);
  assertEqual(avancerAchats(s), 0, 'pas encore');
  const caisse = s.pieces;
  s.awakeMs = awakeMsAtHour((seg.de + seg.a) / 2 + 0.01);
  assertEqual(avancerAchats(s), 1, 'il achète');
  assertEqual([s.pieces - caisse, v.bourse, enVenteAuCommun(s).length], [prixIle('fraise'), 50 - prixIle('fraise'), 0], 'ses pièces au joueur, qui l\'a déposée ; le coffre se vide');
  assert(Number.isInteger(s.pieces) && Number.isInteger(v.bourse), 'des entiers');
  assertEqual(v.plaisir, { jour: s.day, bonheur: BO.BONHEUR.adore }, 'son plaisir');
  assertEqual(v.provisions.fraise, 1, 'une fraise se mange : ses provisions');
  const avis = prendreAvisCommun(s);
  assertEqual(avis.map((a) => [a.id, a.objet, a.prix, a.par]), [[v.id, 'fraise', prixIle('fraise'), 'joueur']], 'la page le dira');
  // le même jour, son créneau reste ; pas d'autre achat
  assert(journeeDuVillage(s).get(v.id).some((x) => x.but && x.but.sorte === 'commun'), 'son créneau reste');
  // une fraise déposée par v : w l'achète, et v est payé
  const bv = v.bourse, bw = w.bourse;
  deposerAuCommunPar(s, v.id, 'fraise', 1);
  s.awakeMs = awakeMsAtHour(18);
  avancerAchats(s);
  assertEqual(v.achats.length, 1, 'un achat par jour pour lui');
  assertEqual([w.achats && w.achats.length, enVenteAuCommun(s).length, v.bourse - bv, bw - w.bourse], [1, 0, prixIle('fraise'), prixIle('fraise')], 'l\'autre l\'achète : les pièces vont de l\'un à l\'autre');
});

test('la nuit fait l\'achat qu\'on n\'a pas vu ; son plaisir monte sa cible ; ce qu\'il a acheté le nourrit', () => {
  const { s, V: [v] } = ile();
  gouts(v, { tarte_pommes: 'adore' });
  assert(poserCommunLibre(s, true).ok);
  addItem(s, 'tarte_pommes', 1);
  deposerAuCommun(s, 'tarte_pommes', 1);
  v.bourse = 100;
  const t = copie(s), u = copie(s);
  assertEqual(achatsNuit(t), 1, 'la nuit : l\'achat');
  // runNight : l'achat, puis il mange sa tarte d'abord (pas à la boîte : le tableau ne la compte pas)
  runNight(u);
  const w = villageoisDe(u)[0], J = w.journal[w.journal.length - 1];
  assertEqual(J.siens, { tarte_pommes: 1 }, 'il a mangé sa tarte');
  assert(!(J.mange && J.mange.tarte_pommes), 'pas comptée dans son repas de la boîte');
  // sans l'achat, la même nuit : sa cible de bonheur est plus basse
  const sans = copie(s);
  sans.commun.lots = {};
  runNight(sans);
  assert(villageoisDe(u)[0].bonheur >= villageoisDe(sans)[0].bonheur, 'le plaisir d\'un achat');
});

test('à son compte (F23 lot D) : il garde de quoi manger et dépose le reste au coffre commun, à son nom', () => {
  const { s, V: [v, w] } = ile(2);
  const G = BO.COMMUN.GARDE_COMPTE;
  v.compte = true; v.bourse = 0;
  v.panier = { pomme: 10, bois: 5 };
  w.panier = { pomme: 3 };
  assertEqual(deposerSurplusAuCommun(s), {}, 'sans coffre commun : rien');
  assert(poserCommunLibre(s, true).ok);
  assertEqual(deposerSurplusAuCommun(s), { [v.id]: 10 - G + 5 }, 'déposé');
  assertEqual([v.panier, w.panier], [{ pomme: G }, { pomme: 3 }], 'il garde GARDE_COMPTE de chaque aliment ; l\'employé ne dépose rien');
  assertEqual(deposantsDe(s, 'pomme'), { [v.id]: 10 - G }, 'à son nom');
  // (le joueur lui achète son bois ; un autre villageois, une pomme : les pièces sont pour lui)
  s.pieces = 500;
  assert(joueurAcheteAuCommun(s, 'bois', 2).ok);
  assertEqual(v.bourse, 2 * prixIle('bois'), 'payé par le joueur');
  gouts(w, { pomme: 'adore' }); w.bourse = 50;
  assert(acheterAuCommun(s, w.id, 'pomme').ok);
  assertEqual([v.bourse, w.bourse], [2 * prixIle('bois') + prixIle('pomme'), 50 - prixIle('pomme')], 'payé par l\'autre villageois');
  assert(!acheterAuCommun(s, v.id, 'pomme').ok, 'il n\'achète pas ce qu\'il a déposé');
});

/* ---------- le joueur automatique, la sauvegarde ---------- */

test('le joueur automatique pose le coffre commun et y dépose ce que les villageois aiment', () => {
  const { s, V: [v] } = ile();
  gouts(v, { fraise: 'adore' });
  addItem(s, 'coffre_commun', 1);
  addItem(s, 'fraise', DATA.SIMULATION.VIVRES_GARDES * 2 + 5);
  assert(botCommun(s), 'le coffre commun');
  assert(caseCommun(s) !== null, 'posé');
  assertEqual(enVenteAuCommun(s).map((x) => [x.objet, x.n]), [['fraise', DATA.SIMULATION.VILLAGEOIS.COMMUN.PAR_OBJET]], 'garni');
});

test('la sauvegarde : l\'étal d\'avant devient le coffre commun, ses objets des dépôts du joueur', () => {
  const { s } = ile();
  const t = poserCommunLibre(s, true).case;
  s.blocs[t] = 'etal';
  delete s.commun;
  s.etal = { objets: { fraise: 3 }, avis: [] };
  // (l'objet « etal » n'existe plus : son lot, écrit à la main comme une vieille sauvegarde)
  addItem(s, 'coffre_commun', 1);
  s.inventaire.etal = s.inventaire.coffre_commun;
  delete s.inventaire.coffre_commun;
  const r = reparerPartie(s);
  const u = r && r.blocs ? r : s;
  assertEqual(u.blocs[t], 'coffre_commun', 'le bloc');
  assertEqual([countItem(u, 'etal'), countItem(u, 'coffre_commun')], [0, 1], 'l\'objet');
  assertEqual(u.etal, undefined);
  assertEqual(auCommun(u, 'fraise', { seul: 'joueur' }), 3, 'ses objets');
});
