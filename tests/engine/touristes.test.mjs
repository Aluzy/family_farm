/* Tests des touristes du voilier (docs/jeu.md § 9.4 ; js/engine/touristes.js).
   Lancer seul : node tests/run-tests.mjs touristes */

import {
  arriverVillageois,
  awakeMsAtHour,
  DATA,
  enVenteAuCommerce,
  ouvrirCommerce,
  runNight,
  testMaisonVillageois,
} from '../../js/engine/index.js';
import { ajouterAmitie } from '../../js/engine/amitie.js';
import { economie } from '../../js/engine/ile/economie.js';
import { testLocalCommerce } from '../../js/engine/testmode.js';
import {
  avancerTouristes,
  palierTouristes,
  reputationIle,
  touristesDuJour,
  weekend,
} from '../../js/engine/touristes.js';
import { assert, assertEqual, boite, partie, poserPortEssai, test } from './aide.mjs';

const TO = DATA.PORT.TOURISTES,
  AR = DATA.ARTISANS;

// Une île au port de niveau `port`, deux villageois, l'épicerie ouverte (son étal a toujours le sucre et les épices).
function ile(port = DATA.PORT.BAC.QUOTIDIEN, seed = 1) {
  const s = partie(seed);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  s.port = { ...(s.port || {}), niveau: port };
  const V = [];
  for (let k = 0; k < 2; k++) {
    assert(testMaisonVillageois(s).ok, `la maison ${k + 1}`);
    V.push(arriverVillageois(s, { direct: true }).villageois);
  }
  const v = V[0];
  v.envies = { epicerie: s.day };
  ajouterAmitie(s, v.id, DATA.AMITIE.ECHELLE.PALIERS[AR.AMITIE]);
  assert(testLocalCommerce(s, 'epicerie', true).ok, 'le local');
  const r = ouvrirCommerce(s, v.id, 'epicerie');
  assert(r.ok, `l'épicerie : ${r.error || ''}`);
  return { s, v, c: r.commerce };
}
const aller = (s, jour, h) => {
  s.day = jour;
  s.awakeMs = awakeMsAtHour(h);
};
// (le jour où, à cette réputation, il en vient au moins un)
const unJourAvec = (s, depuis = 1) => {
  for (let j = depuis; j < depuis + 30; j++) if (touristesDuJour(s, j).length) return j;
  return null;
};

test("la réputation de l'île et le nombre de touristes : les paliers, le week-end", () => {
  const { s } = ile();
  const r = reputationIle(s);
  assert(r >= 0 && r <= 100, `de 0 à 100 : ${r}`);
  assertEqual(palierTouristes(0).n, 0.5);
  assertEqual(palierTouristes(45).n, 2);
  assertEqual(palierTouristes(100).n, 5);
  assert(weekend(6) && weekend(7) && !weekend(5) && !weekend(8) && weekend(13), 'samedi et dimanche');
  // (à la réputation 0 : un jour sur deux en semaine, un de plus le week-end)
  const semaine = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12].map((j) => touristesDuJour(s, j).length);
  assert(
    semaine.every((n) => n <= 1) && semaine.some((n) => n === 1) && semaine.some((n) => n === 0),
    `un jour sur deux : ${semaine}`,
  );
  for (const j of [6, 7, 13, 14]) assert(touristesDuJour(s, j).length >= 1, `le week-end, jour ${j}`);
});

test('pas de touristes avant le voilier quotidien', () => {
  const { s } = ile(DATA.PORT.BAC.QUOTIDIEN - 1);
  for (let j = 1; j <= 7; j++) assertEqual(touristesDuJour(s, j).length, 0, `jour ${j}`);
});

test('leur journée : du voilier à la place, aux commerces, et à bord avant le départ ; tirée du jour', () => {
  const { s, c } = ile();
  const j = 6,
    L = touristesDuJour(s, j);
  assert(L.length >= 1, 'des touristes');
  const [, fin] = DATA.PORT.BAC.HEURES;
  for (const t of L) {
    const J = t.journee;
    assert(J[0].de >= DATA.PORT.BAC.HEURES[0], "après l'accostage");
    assertEqual(J[J.length - 1].lieu, 'quai');
    assertEqual(J[J.length - 1].a, fin);
    for (let k = 1; k < J.length; k++) assert(J[k].de >= J[k - 1].de, "dans l'ordre");
    const vis = J.filter((x) => x.lieu === 'commerce');
    assert(
      vis.length >= TO.COMMERCES[0] && vis.every((x) => x.commerce === c.id),
      `il visite l'épicerie : ${vis.length}`,
    );
    assert(t.budget >= palierTouristes(reputationIle(s)).budget[0], 'son budget');
    assert(['paille', 'casquette'].includes(t.apparence.tenue.couvre_chef), 'un chapeau');
  }
  assertEqual(JSON.stringify(touristesDuJour(s, j)), JSON.stringify(L), 'le même tirage');
});

test("ils achètent à mi-visite : l'artisan encaisse, la vente est taxée, le journal du commerce la compte", () => {
  const { s, v, c } = ile();
  const j = unJourAvec(s, 6);
  const t = touristesDuJour(s, j)[0],
    vis = t.journee.find((x) => x.lieu === 'commerce');
  aller(s, j, vis.achat - 0.1);
  const bourse = v.bourse || 0,
    rev = economie(s).revenus.villageois[v.id] || 0;
  avancerTouristes(s);
  assertEqual(s.port.touristes ? s.port.touristes.achats : 0, 0, 'pas encore');
  aller(s, j, vis.achat + 0.05);
  assert(avancerTouristes(s) >= 1, 'un achat');
  const gagne = (v.bourse || 0) - bourse;
  assert(gagne > 0 && gagne <= t.budget, `l'artisan encaisse ${gagne}`);
  assertEqual((economie(s).revenus.villageois[v.id] || 0) - rev, gagne, 'pour la taxe de la nuit');
  assertEqual(c.journal[c.journal.length - 1].ventes.touristes, gagne);
  assertEqual(avancerTouristes(s), 0, 'une fois');
  assert(enVenteAuCommerce(s, c).length, "l'étal a toujours");
});

test("la nuit fait les achats qu'on n'a pas vus", () => {
  const { s, v } = ile();
  const j = unJourAvec(s, 6);
  aller(s, j, 8);
  const bourse = v.bourse || 0;
  runNight(s);
  assert((v.bourse || 0) > bourse || (s.nuit.touristes && s.nuit.touristes.achats > 0), 'ils ont acheté');
  assert(s.nuit.touristes && s.nuit.touristes.achats >= 1, 'le rapport de la nuit');
});
