/* ==========================================================================
   Tests du chantier « l'île à bâtir » : le bac, ses caisses et les niveaux du port
   (docs/jeu.md ; js/engine/bac.js).
   Lancer seul : node tests/run-tests.mjs village-bac
   ========================================================================== */

import { economie } from '../../js/engine/ile/economie.js';
import { choisirProjet } from '../../js/engine/ile/projets.js';
import { avancerBac, awakeMsAtHour, bacAQuai, caissesAQuai, comptoirDuPort, contenuPort, createNewGame, DATA, etatBac, executerCommande, jourDeBac, niveauPort, plafondVillageois, portDe, prendreAvisBac, prochainBac, prochainNiveau, runNight, savoirProduire, sellPrice, vendreAuPort } from '../../js/engine/index.js';
import { jourDeBac as jourDuVillageois } from '../../js/engine/villageois.js';
import { assert, assertEqual, fonderVillage, reach, setInv, test } from './aide.mjs';
import { refusPlacePort } from '../../js/engine/ile/port-ile.js';

const B = DATA.PORT.BAC;

// Une partie neuve avec son port (le lieu calculé d'après le plan), au niveau du commerce, le jour `jour` à `h` h ;
// la case devant le comptoir.
function auPort(seed = 'bac', jour = 1, h = 10) {
  const s = reach(createNewGame(seed), 'marche');
  fonderVillage(s);   // (l'île de 300 × 300 : le comptoir du port bâti, le village fondé)
  s.day = jour;
  s.awakeMs = awakeMsAtHour(h);
  return { s, ou: comptoirDuPort(s).devant };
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

test('le voilier : dès le port de niveau BAC.QUOTIDIEN, le bac passe chaque jour ; ses caisses partent le soir même', () => {
  const { s } = auPort();
  s.port.niveau = B.QUOTIDIEN - 1;
  assertEqual(jourDeBac(s, B.PERIODE + 1), false, 'avant : tous les PERIODE jours');
  s.port.niveau = B.QUOTIDIEN;
  for (let j = 1; j <= 5; j++) assertEqual(jourDeBac(s, j), true, `jour ${j}`);
  assertEqual(prochainBac(s, 4), 4, 'aujourd\'hui');
  aller(s, 4, B.HEURES[0]);
  assertEqual(bacAQuai(s), true, 'à quai à son heure');
  avancerBac(s);
  assertEqual(s.port.passe, 4, 'le passage du jour traité');
  s.port.vendu = { carotte: 3 };
  aller(s, 4, B.HEURES[1]);
  assertEqual(avancerBac(s).depart, true, 'il repart avec les caisses');
  assertEqual(Object.keys(s.port.vendu).length, 0, 'le quai vidé');
  aller(s, 5, B.HEURES[0] + 1);
  avancerBac(s);
  assertEqual(s.port.passe, 5, 'et revient le lendemain');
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

/* ---------- les caisses, ce que le joueur sait produire ---------- */

test('les caisses du quai : une par CAISSE volumes vendus, CAISSES_MAX au plus ; les lourds comptent VOLUMES', () => {
  const { s } = auPort('caisses');
  assertEqual(caissesAQuai(s), 0, 'rien de vendu');
  s.port.vendu = { carotte: 1 };
  assertEqual(caissesAQuai(s), 1);
  s.port.vendu = { carotte: B.CAISSE + 1 };
  assertEqual(caissesAQuai(s), 2);
  s.port.vendu = { pierre: B.CAISSE };
  assertEqual(caissesAQuai(s), Math.min(B.CAISSES_MAX, Math.ceil((B.CAISSE * B.VOLUMES.pierre) / B.CAISSE)), 'la pierre est lourde');
  s.port.vendu = { carotte: 1000 * B.CAISSE };
  assertEqual(caissesAQuai(s), B.CAISSES_MAX);
});

test('ce que le joueur sait produire : ses récoltes, ses plats, les produits de ses bêtes', () => {
  const { s } = auPort('savoir');
  assertEqual(savoirProduire(s), [], 'rien encore');
  s.campagne.compteurs.cultures = ['carotte', 'tomate', 'tournesol'];
  s.campagne.compteurs.plats = ['pain'];
  s.poulailler.poules = 2;
  const sait = savoirProduire(s);
  for (const it of ['carotte', 'tomate', 'graine_tournesol', 'pain', 'oeuf']) assert(sait.includes(it), `${it} : il sait le produire`);
});

// (le jeu d'avant : les commandes du bac, le catalogue d'import, le chantier du port ; une sauvegarde les efface)
test('le port d\'avant s\'efface : ni commandes, ni imports, ni chantier ; ces gestes n\'existent plus', () => {
  const { s, ou } = auPort('avant', 2, 10);
  s.port.commandes = [{ id: 'c1', objet: 'carotte', quantite: 3 }];
  s.port.imports = [{ objet: 'plant_vigne' }];
  s.port.chantier = { pierre: 4 };
  s.port.vendu = { carotte: 2 };
  const p = portDe(s);
  for (const k of ['commandes', 'imports', 'chantier', 'honorees', 'sauvages']) assert(!(k in p), `${k} effacé`);
  assertEqual(p.vendu, { carotte: 2 }, 'les caisses gardées');
  for (const type of ['port.acheter', 'port.honorer', 'port.decharger', 'port.apporter', 'port.agrandir', 'portage.charger', 'portage.reprendre']) {
    assert(/Commande inconnue/.test(executerCommande(s, { id: type, type, args: { case: ou } }).error), `${type} refusé`);
  }
});

// (F19 : le port achète au prix actuel, le même à tous ses niveaux ; ses niveaux ajoutent des commandes du bac)
test('F19 : le port achète au cours du jour, sans prix majoré par niveau', () => {
  const { s } = auPort('cours');
  const prix = sellPrice('carotte', s);
  s.port.niveau = DATA.PORT.NIVEAUX.length;
  assertEqual(sellPrice('carotte', s), prix, 'le même prix au dernier niveau');
});

test('une absence rattrape les passages manqués, RATTRAPAGE au plus ; la nuit fait passer le bac du jour', () => {
  const { s } = auPort('absence', 2, 10);
  aller(s, 2 + 10 * B.PERIODE, 8);
  const r = avancerBac(s);
  assertEqual(r.arrivees.length, B.RATTRAPAGE, 'RATTRAPAGE passages au plus');
  assertEqual(r.arrivees[r.arrivees.length - 1], 10 * B.PERIODE, 'les plus récents');
  assertEqual(prendreAvisBac(s).length, B.RATTRAPAGE);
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
test('les niveaux : un projet du village sur l\'île, sans matériaux ; le quai s\'allonge', () => {
  const { s } = auPort('niveaux', 2, 10);
  const nx = prochainNiveau(s);
  assertEqual(nx.niveau, 2);
  const prix = DATA.PORT.NIVEAUX[1].prix;
  assertEqual(nx.pieces, prix.pieces);
  s.pieces = prix.pieces + 10;
  const plafond = plafondVillageois(s), quai = contenuPort(niveauPort(s)).quai;
  economie(s).bourse = prix.pieces;
  // (le niveau 2 prend sa place sur la terre : il dégage lui-même les arbres et les rochers, docs/jeu.md § 9.4)
  assertEqual(refusPlacePort(s), null, 'sa place');
  assert(choisirProjet(s, 'port').ok);
  assertEqual(s.pieces, prix.pieces + 10, 'le joueur ne paie rien');
  assertEqual(economie(s).bourse, 0, 'la bourse du village paie');
  assertEqual(niveauPort(s), 2);
  assert(contenuPort(2).quai > quai, 'le quai s\'allonge');
  assertEqual(plafondVillageois(s), plafond, 'le port ne change pas le plafond (la place du village le fixe)');
  assertEqual(prochainNiveau(s).niveau, 3);
  s.port.niveau = DATA.PORT.NIVEAUX.length;
  assertEqual(prochainNiveau(s), null, 'le dernier niveau');
});

/* ---------- la sauvegarde ---------- */

