/* ==========================================================================
   Tests du chantier « l'île à bâtir » : les deux services d'un villageois (F20, docs/jeu.md § 16 ;
   js/engine/taches.js servicesDuJour, js/engine/villageois.js repasDuMidi).
   - le matin, TACHES.ACTIONS actions ; à la moitié de ses heures, il mange (un plat d'abord) ; l'après-midi, autant,
     une de plus après un plat, deux au restaurant ;
   - sans rien à manger : il se repose l'après-midi, une action de moins le lendemain (au matin) ; sa nuit ne le fait
     pas remanger ;
   - aux champs, seuls labourer et arroser comptent ; récolter et semer sont libres ;
   - l'arrivée ne demande plus de réserve de nourriture ;
   - la carte sait ce qu'il a mangé à midi (travailPourLaCarte : il mange, les bras en l'air, F20 lot d).
   Lancer seul : node tests/run-tests.mjs village-services.
   ========================================================================== */

import { addItem, arriveeRefus, ficheVillageois, travailPourLaCarte, arriverVillageois, attribuer, boiteCounts, DATA, donnerOutil, maxStage, repasDuJour, runNight, servicesDuJour, tachesNuit, testMaisonVillageois } from '../../js/engine/index.js';
import { assert, assertEqual, avecPuits, boite, partie, poserPortEssai, test } from './aide.mjs';

const A = DATA.TACHES.ACTIONS, C = DATA.VILLAGE.CADENCE;

// La partie de test : le port, `n` maisons et leurs villageois, la boîte garnie de `dedans` ; tous les outils au joueur.
function ile(n = 1, dedans = { pain: 60 }) {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, dedans);
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const V = [];
  for (let k = 0; k < n; k++) {
    const r = arriverVillageois(s, { direct: true });
    assert(r.ok, r.error || 'il arrive');
    V.push(r.villageois);
  }
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  return { s, V };
}

// Un faucheur, la faux en main.
function faucheur(s, v) {
  donnerOutil(s, v.id, 'faux');
  assert(attribuer(s, v.id, 'fauchage').ok, 'la tâche');
}

test('deux services : le matin, le repas de midi (un plat d\'abord), l\'après-midi une action de plus', () => {
  const { s, V: [v] } = ile(1, { patate: 20, pain: 20 });
  faucheur(s, v);
  assertEqual(servicesDuJour(s, v), [A, 0], 'avant le repas : le matin seul');
  tachesNuit(s);
  const r = repasDuJour(s, v);
  assert(r && r.plat && r.mange.pain > 0 && !r.mange.patate, `un plat d'abord : ${JSON.stringify(r && r.mange)}`);
  assertEqual(servicesDuJour(s, v), [A, A + C.PLAT], 'l\'après-midi : une de plus');
  assertEqual(v.travail.gestes, 2 * A + C.PLAT, 'les deux services faits');
  assertEqual(ficheVillageois(s, v.id).midi, { plat: true, faim: false, bonus: C.PLAT }, 'sa fiche le dit');
  // (F20 lot d : la carte le voit manger, l'icône du plat au-dessus de sa tête)
  assertEqual(travailPourLaCarte(s)[v.id].repas, { jour: s.day, icone: DATA.OBJETS.pain.icone }, 'la carte : son plat');
});

test('le restaurant bâti : deux actions de plus après un plat ; sans plat, rien de plus', () => {
  const { s, V: [v] } = ile(1, { pain: 20 });
  faucheur(s, v);
  s.economie.faits = [...(s.economie.faits || []), { sorte: 'restaurant' }];
  tachesNuit(s);
  assertEqual(servicesDuJour(s, v)[1], A + C.PLAT + C.RESTAURANT, 'au restaurant');
  const t = ile(1, { patate: 40 });
  faucheur(t.s, t.V[0]);
  t.s.economie.faits = [...(t.s.economie.faits || []), { sorte: 'restaurant' }];
  tachesNuit(t.s);
  assert(repasDuJour(t.s, t.V[0]) && !repasDuJour(t.s, t.V[0]).plat, 'des patates : pas de plat');
  assertEqual(servicesDuJour(t.s, t.V[0])[1], A, 'rien de plus');
});

test('sans rien à manger : l\'après-midi au repos, une action de moins le lendemain matin ; la nuit ne remange pas', () => {
  const { s, V: [v] } = ile(1, {});
  faucheur(s, v);
  runNight(s);
  const J = v.journal[v.journal.length - 1];
  assertEqual(J.actions, A, 'le matin seul');
  assertEqual(v.cadence, C.FAIM, 'une de moins demain');
  assertEqual(servicesDuJour(s, v), [A + C.FAIM, 0], 'le lendemain : au matin seulement');
  // (nourri à midi : la nuit ne reprend rien à la boîte)
  boite(s, { pain: 20 });
  tachesNuit(s);
  const pris = 20 - (boiteCounts(s).pain || 0);
  assert(pris > 0, 'il a mangé à midi');
  runNight(s);
  assertEqual(20 - (boiteCounts(s).pain || 0), pris, 'rien de plus la nuit');
  assertEqual(v.journal[v.journal.length - 1].actions, A + C.FAIM + A + C.PLAT, 'une de moins le matin, une de plus l\'après-midi');
  assertEqual(v.cadence, 0, 'nourri : rien demain');
});

test('aux champs : arroser compte, récolter et semer sont libres', () => {
  const { s, V: [v] } = ile();
  attribuer(s, v.id, 'champs');
  avecPuits(s);
  addItem(s, 'graine_carotte', 40);
  const P = s.potager.parcelles;
  for (const p of P.slice(0, 6)) { p.culture = 'carotte'; p.stade = maxStage(p); }
  for (const p of P.slice(6, 9)) { p.culture = 'carotte'; p.stade = 0; p.arrose = false; }
  tachesNuit(s);
  const T = v.travail, faits = T.champs.map((c) => c.split(':')[0]);
  const arroses = faits.filter((t) => t === 'arroser').length;
  assert(faits.includes('recolter') && arroses > 0, `récolté et arrosé : ${faits.join(', ')}`);
  assertEqual(T.gestes, arroses, 'seuls les arrosages comptent');
  assert(T.actions > T.gestes, 'récolter et semer en plus');
});

test('l\'arrivée : plus de réserve de nourriture, la place du village seule', () => {
  const { s } = ile(1, {});
  assert(testMaisonVillageois(s).ok, 'une autre maison');
  const vide = arriveeRefus(s, { jour: false });
  boite(s, { pain: 60 });
  assertEqual(arriveeRefus(s, { jour: false }), vide, 'la boîte vide ou pleine : le même refus');
  assert(!/manger|nourri/.test(vide || ''), `ce n'est pas la nourriture : ${vide}`);
});
