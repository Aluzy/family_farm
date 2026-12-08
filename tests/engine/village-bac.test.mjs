/* ==========================================================================
   Tests du chantier « l'île à bâtir » : le bac, ses commandes, le catalogue d'import et les niveaux du port
   (docs/jeu.md ; js/engine/bac.js).
   Lancer seul : node tests/run-tests.mjs village-bac
   ========================================================================== */

import { economie } from '../../js/engine/ile/economie.js';
import { choisirProjet } from '../../js/engine/ile/projets.js';
import { acheterAuPort, agrandirPort, avancerBac, awakeMsAtHour, bacAQuai, catalogueImport, chargerPortage, commanderImport, commandesDuBac, comptoirDuPort, contenuPort, createNewGame, DATA, enVenteAuPort, etalPort, etatBac, executerCommande, honorerCommande, jourDeBac, niveauPort, paiementCommande, plafondVillageois, portDe, prendreAvisBac, prochainBac, prochainNiveau, runNight, savoirProduire, sellPrice, tirerCommandes, vendreAuPort } from '../../js/engine/index.js';
import { jourDeBac as jourDuVillageois } from '../../js/engine/villageois.js';
import { assert, assertEqual, fonderVillage, reach, setInv, test } from './aide.mjs';

const B = DATA.PORT.BAC;
const copie = (o) => JSON.parse(JSON.stringify(o));

// Une partie neuve avec son port (le lieu calculé d'après le plan), au niveau du commerce, le jour `jour` à `h` h ;
// la case devant le comptoir.
function auPort(seed = 'bac', jour = 1, h = 10) {
  const s = reach(createNewGame(seed), 'marche');
  fonderVillage(s);   // (l'île de 300 × 300 : le comptoir du port bâti, le village fondé)
  s.day = jour;
  s.awakeMs = awakeMsAtHour(h);
  return { s, ou: comptoirDuPort(s).devant };
}

// Charger `inv` (posé dans l'inventaire), sur la ferme, à la main (MAINS volumes, élargis le temps de l'essai).
function charger(s, inv) {
  setInv(s, inv);
  const P = DATA.VILLAGE.PORTAGE, m = P.MAINS;
  P.MAINS = 999;
  try {
    for (const [k, n] of Object.entries(inv)) assert(chargerPortage(s, k, n, null, { sansPresence: true }).ok, `${k} chargé`);
  } finally { P.MAINS = m; }
}

// Aller au jour `jour`, à `h` h (sans nuit : le bac se déduit du jour).
function aller(s, jour, h = 10) {
  s.day = jour;
  s.awakeMs = awakeMsAtHour(h);
}

/* ---------- les jours du bac ---------- */

test('les jours du bac : tous les PERIODE jours, à quai de HEURES[0] à HEURES[1] h ; le même bac amène les villageois', () => {
  const { s } = auPort();
  const P = B.PERIODE;
  for (let j = 1; j <= 4 * P; j++) {
    assertEqual(jourDeBac(s, j), j % P === 0, `jour ${j}`);
    assertEqual(jourDuVillageois(s, j), jourDeBac(s, j), 'une seule notion du jour de bac');
  }
  assertEqual(prochainBac(s, 1), P);
  assertEqual(prochainBac(s, P), P, 'aujourd\'hui compris');
  assertEqual(prochainBac(s, P + 1), 2 * P);
  aller(s, P, B.HEURES[0] - 1);
  assertEqual(bacAQuai(s), false, 'avant son heure');
  aller(s, P, B.HEURES[0]);
  assertEqual(bacAQuai(s), true, 'à quai');
  aller(s, P, B.HEURES[1]);
  assertEqual(bacAQuai(s), false, 'reparti');
  aller(s, P + 1, 12);
  assertEqual(bacAQuai(s), false, 'pas un jour de bac');
  const e = etatBac(s);
  assertEqual(e.prochain, 2 * P, 'le prochain passage');
});

test('une partie neuve a son port au niveau de départ ; elle ne rattrape pas les bacs d\'avant elle', () => {
  const { s } = auPort();
  assertEqual(s.port.niveau, DATA.PORT.NIVEAU_DEPART);
  assertEqual(niveauPort(s), 1);
  assertEqual(s.port.passe, 0);
  // (une partie d'essai d'avant la fiche, sans port, au jour 10 : il naît au premier besoin, le jour 9 compté passé)
  delete s.port;
  aller(s, 10);
  const p = portDe(s);
  assertEqual(p.passe, 9, 'le dernier bac d\'avant compté passé');
  assertEqual(avancerBac(s).arrivees, [], 'rien à rattraper');
});

/* ---------- la vente sans limite, les caisses ---------- */

test('la vente reste libre : tout se vend au comptoir, sans quota (l’île : ce qu’on a, directement)', () => {
  const { s, ou } = auPort('vente', B.PERIODE + 1, 10);
  let vendus = 0;
  for (let k = 0; k < 40; k++) {
    setInv(s, { carotte: 12 });
    const r = vendreAuPort(s, 'carotte', 12, ou);
    assert(r.ok, r.error);
    assertEqual(r.gain, 12 * sellPrice('carotte'), 'toujours le prix de vente');
    vendus += r.sold;
  }
  assertEqual(vendus, 480, 'pas de borne');
});

/* ---------- les commandes ---------- */

test('les commandes : tirées de la graine et du jour parmi ce que le joueur sait produire', () => {
  const { s } = auPort('commandes');
  assertEqual(savoirProduire(s), [], 'rien encore');
  s.campagne.compteurs.cultures = ['carotte', 'tomate', 'tournesol'];
  s.campagne.compteurs.plats = ['pain'];
  s.poulailler.poules = 2;
  const sait = savoirProduire(s);
  for (const it of ['carotte', 'tomate', 'graine_tournesol', 'pain', 'oeuf']) assert(sait.includes(it), `${it} : il sait le produire`);
  const a = tirerCommandes(s, 6), b = tirerCommandes(copie(s), 6), c = tirerCommandes(s, 9);
  assertEqual(a, b, 'la même graine, le même jour : les mêmes commandes');
  assert(JSON.stringify(a) !== JSON.stringify(c), 'un autre passage : d\'autres');
  assertEqual(a.length, DATA.PORT.NIVEAUX[0].commandes, 'NIVEAUX[0].commandes');
  const C = DATA.PORT.COMMANDES;
  for (const x of a) {
    assert(sait.includes(x.objet), 'un objet qu\'il sait produire');
    assert(x.quantite >= C.QUANTITE[0] && x.quantite <= C.QUANTITE[1], 'la quantité bornée');
    assert(x.prime >= C.PRIME[0] && x.prime <= C.PRIME[1] && x.prime % 5 === 0, 'la prime, par pas de 5');
  }
  assertEqual(new Set(a.map((x) => x.objet)).size, a.length, 'des objets différents');
});

test('une commande honorée paie le prix de vente, la prime et l\'XP ; manquée, elle s\'efface sans rien coûter', () => {
  const { s, ou } = auPort('honorer', 2, 10);
  s.campagne.compteurs.cultures = ['carotte', 'tomate', 'patate'];
  aller(s, B.PERIODE, B.HEURES[0]);
  const L = commandesDuBac(s);
  assertEqual(L.length, DATA.PORT.NIVEAUX[0].commandes, 'le bac les a apportées');
  assertEqual(prendreAvisBac(s)[0].commandes, L.length, 'l\'avis de son arrivée');
  const c = L[0];
  assertEqual(c.jusqua, 2 * B.PERIODE, 'valable jusqu\'au passage suivant');
  // sans l'avoir portée : refusée
  const non = honorerCommande(s, c.id, ou);
  assert(!non.ok && /portés au port/.test(non.error), non.error);
  charger(s, { [c.objet]: c.quantite });
  const avant = s.pieces, xp = s.progression.xp, pay = paiementCommande(c);
  const r = honorerCommande(s, c.id, ou);
  assert(r.ok, r.error);
  assertEqual(s.pieces - avant, pay.base + pay.prime, 'le prix plus la prime');
  assertEqual(pay.prime, Math.round((pay.base * c.prime) / 100));
  assert(s.progression.xp - xp >= pay.base + DATA.PORT.COMMANDES.XP, 'l\'XP de la vente et celle de la commande');
  assertEqual(s.port.vendu[c.objet], c.quantite, 'elle part avec le bac');
  assertEqual(commandesDuBac(s).length, L.length - 1, 'honorée : retirée');
  assertEqual(s.port.honorees, 1);
  assert(!honorerCommande(s, c.id, ou).ok, 'une seule fois');
  // le passage suivant : celles qui restent s'effacent, sans rien coûter, d'autres arrivent
  const pieces = s.pieces;
  aller(s, 2 * B.PERIODE, B.HEURES[0] + 1);
  const L2 = commandesDuBac(s);
  assertEqual(s.pieces, pieces, 'manquées : rien ne coûte');
  assert(L2.every((x) => x.jour === 2 * B.PERIODE), 'celles du nouveau passage');
  assertEqual(prendreAvisBac(s).pop().manquees, L.length - 1, 'l\'avis compte celles qui se sont effacées');
  // (la commande du moteur)
  const d = L2[0];
  charger(s, { [d.objet]: d.quantite });
  assert(executerCommande(s, { id: 'h', type: 'port.honorer', args: { commande: d.id, case: ou } }).ok, 'port.honorer');
});

/* ---------- le catalogue d'import ---------- */

// (l'île : le port ne vend rien, ni au comptoir ni en import ; docs/jeu.md E4)
test('l\'île : le port ne vend rien, pas d\'import ni de graine au comptoir', () => {
  const { s, ou } = auPort('catalogue');
  s.progression.niveau = 40;
  s.pieces = 1000;
  assertEqual(catalogueImport(s), [], 'pas de catalogue');
  assertEqual(enVenteAuPort(s, 'graine_carotte'), false, 'pas de graines');
  assertEqual(etalPort(s), []);
  assert(/ne vend rien/.test(commanderImport(s, 'objet:plant_vigne', 1, ou).error), 'pas d\'import');
  assert(/ne vend rien/.test(acheterAuPort(s, 'graine_carotte', 1, ou).error), 'pas d\'achat');
  assertEqual(s.pieces, 1000, 'rien payé');
});

// (F19 : le port achète au prix actuel, le même à tous ses niveaux ; ses niveaux ajoutent des commandes du bac)
test('F19 : le port achète au cours du jour, sans prix majoré par niveau ; ses niveaux ajoutent des commandes', () => {
  const { s } = auPort('cours');
  const prix = sellPrice('carotte', s);
  s.port.niveau = DATA.PORT.NIVEAUX.length;
  assertEqual(sellPrice('carotte', s), prix, 'le même prix au dernier niveau');
  const C = DATA.PORT.NIVEAUX.map((n) => n.commandes);
  assert(C.every((c, k) => !k || c >= C[k - 1]) && C[C.length - 1] > C[0], `plus de commandes : ${C}`);
});

test('une absence rattrape les passages manqués, RATTRAPAGE au plus ; la nuit fait passer le bac du jour', () => {
  const { s, ou } = auPort('absence', 2, 10);
  s.progression.niveau = 40;
  s.pieces = 500;
  s.campagne.compteurs.cultures = ['carotte', 'tomate'];
  aller(s, 2 + 10 * B.PERIODE, 8);
  const r = avancerBac(s);
  assertEqual(r.arrivees.length, B.RATTRAPAGE, 'RATTRAPAGE passages au plus');
  assertEqual(r.arrivees[r.arrivees.length - 1], 10 * B.PERIODE, 'les plus récents');
  assertEqual(prendreAvisBac(s).length, B.RATTRAPAGE);
  assert(s.port.commandes.every((c) => c.jour === 10 * B.PERIODE), 'seules les commandes du dernier');
  assertEqual(avancerBac(s).arrivees, [], 'rien deux fois');
  // la nuit d'un jour de bac (la journée finie avant son heure) : il est passé
  aller(s, 11 * B.PERIODE, 7);
  runNight(s);
  assertEqual(s.port.passe, 11 * B.PERIODE, 'la nuit l\'a fait passer');
  assertEqual(s.port.parti, 11 * B.PERIODE, 'et repartir');
});

/* ---------- les niveaux ---------- */

// (l'île : développer le port est un projet du village, payé en pièces par sa bourse, sans matériaux ; docs/jeu.md,
// tests/engine/ile-projets.test.mjs ; ici : ce que chaque niveau apporte)
test('les niveaux : un projet du village sur l\'île, sans matériaux ; le quai s\'allonge, les commandes et les villageois suivent', () => {
  const { s, ou } = auPort('niveaux', 2, 10);
  const nx = prochainNiveau(s);
  assertEqual(nx.niveau, 2);
  const prix = DATA.PORT.NIVEAUX[1].prix;
  assertEqual(nx.pieces, prix.pieces);
  assertEqual([nx.materiaux, nx.pret], [{}, true], 'sans matériaux');
  s.pieces = prix.pieces + 10;
  assert(/projet du village/.test(agrandirPort(s, ou).error), 'pas au comptoir : à la place du village');
  assert(/projet du village/.test(executerCommande(s, { id: 'a', type: 'port.agrandir', args: { case: ou } }).error));
  const plafond = plafondVillageois(s), quai = contenuPort(niveauPort(s)).quai;
  economie(s).bourse = prix.pieces;
  assert(choisirProjet(s, 'port').ok);
  assertEqual(s.pieces, prix.pieces + 10, 'le joueur ne paie rien');
  assertEqual(economie(s).bourse, 0, 'la bourse du village paie');
  assertEqual(niveauPort(s), 2);
  assert(contenuPort(2).quai > quai, 'le quai s\'allonge');
  assertEqual(plafondVillageois(s), plafond, 'le port ne change pas le plafond (la place du village le fixe)');
  assertEqual(tirerCommandes({ ...s, campagne: { compteurs: { cultures: ['carotte', 'tomate', 'patate', 'oignon'] } } }, 99).length, DATA.PORT.NIVEAUX[1].commandes, 'plus de commandes par passage');
  assertEqual(prochainNiveau(s).niveau, 3);
  s.port.niveau = DATA.PORT.NIVEAUX.length;
  assertEqual(prochainNiveau(s), null, 'le dernier niveau');
});

/* ---------- la sauvegarde ---------- */

