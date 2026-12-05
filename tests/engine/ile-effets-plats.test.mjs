/* ==========================================================================
   Tests du moteur : l'effet d'un plat (docs/jeu.md § 16, F14 ; js/engine/ile/effets-plats.js).
   - les données : le café, +25 % à pied pendant 6 h ; la bière, −20 % pendant 4 h et +2 d'amitié ;
   - bu, l'effet commence ; il dure ses heures de jeu, puis s'arrête ; le coucher l'arrête ;
   - un seul effet à la fois : le suivant remplace le précédent ; un plat à effet se boit l'énergie au maximum ;
   - la bière : +2 à la première conversation du jour avec un villageois, jusqu'au coucher, même sa vitesse passée ;
   - les plats des bois (l'omelette aux champignons, le pain d'épices) : +1 mûre, champignon, châtaigne pendant 8 h ;
   - les plats du four et les fromages riches : de l'énergie maximale jusqu'à 22 h ; les tartes : +1 graine pendant 6 h.
   Lancer seul : node tests/run-tests.mjs ile-effets-plats.
   ========================================================================== */

import {
  addItem,
  arriverVillageois,
  DATA,
  eatSnack,
  energyMax,
  parlerVillageois,
  paroleVillageois,
  testMaisonVillageois,
  tick,
} from '../../js/engine/index.js';
import {
  amitieDuPlat,
  effetDuPlat,
  effetEnCours,
  enduranceDuPlat,
  texteEffet,
  vitesseDuPlat,
} from '../../js/engine/ile/effets-plats.js';
import { harvestPlot } from '../../js/engine/crops.js';
import { pointsAmitie } from '../../js/engine/amitie.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { pieceDeLaCase } from '../../js/engine/ile/scene.js';
import { cueillirMonde, idObjetMonde, ramasserMonde } from '../../js/engine/monde-recolte.js';
import { assert, assertEqual, boite, garden, partie, plantRipe, test } from './aide.mjs';

const aHeure = (s, h) => {
  s.awakeMs = (h - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
};
// Le joueur boit `item` à `h` heures (un de son inventaire), l'énergie un peu entamée.
function boire(s, item, h = 9) {
  aHeure(s, h);
  addItem(s, item, 1);
  s.energie = energyMax(s) / 2;
  const r = eatSnack(s, item);
  assert(r.ok, r.error);
  return r;
}

test('les données : le café et la bière ont leur effet', () => {
  assertEqual(DATA.RECETTES.cafe_boisson.effet, { vitesse: 125, heures: 6 });
  assertEqual(DATA.RECETTES.biere_artisanale.effet, { vitesse: 80, heures: 4, amitie: 2 });
  assertEqual(texteEffet('cafe_boisson'), '+25 % de vitesse à pied pendant 6 h');
  assertEqual(texteEffet('pain'), '');
});

test("le café : +25 % à pied pendant 6 h de jeu, puis plus rien ; le coucher l'arrête", () => {
  const s = partie(1);
  assertEqual([vitesseDuPlat(s), effetEnCours(s)], [1, null], 'sans plat');
  const r = boire(s, 'cafe_boisson', 9);
  assertEqual(r.effet, '+25 % de vitesse à pied pendant 6 h');
  assertEqual([vitesseDuPlat(s), effetEnCours(s).reste], [1.25, 6]);
  aHeure(s, 14.5);
  assertEqual(vitesseDuPlat(s), 1.25, 'encore à 14 h 30');
  aHeure(s, 15);
  assertEqual([vitesseDuPlat(s), effetEnCours(s)], [1, null], 'fini à 15 h');
  // (le lendemain : plus rien, même dans ses heures)
  boire(s, 'cafe_boisson', 20);
  s.day += 1;
  aHeure(s, 7);
  assertEqual(vitesseDuPlat(s), 1, "le coucher l'a arrêté");
});

test("un seul effet à la fois : la bière remplace le café ; un plat à effet se boit l'énergie au maximum", () => {
  const s = partie(1);
  boire(s, 'cafe_boisson', 9);
  boire(s, 'biere_artisanale', 10);
  assertEqual([effetEnCours(s).plat, vitesseDuPlat(s), amitieDuPlat(s)], ['biere_artisanale', 0.8, 2]);
  // (la vitesse de la bière dure 4 h ; son amitié, jusqu'au coucher)
  aHeure(s, 14);
  assertEqual([vitesseDuPlat(s), amitieDuPlat(s)], [1, 2]);
  // (l'énergie au maximum : un plat sans effet ne se mange pas, le café se boit pour son effet)
  s.energie = energyMax(s);
  addItem(s, 'pain', 1);
  addItem(s, 'cafe_boisson', 1);
  assertEqual(eatSnack(s, 'pain').ok, false);
  assert(eatSnack(s, 'cafe_boisson').ok, "le café, l'énergie pleine");
  assertEqual([effetEnCours(s).plat, amitieDuPlat(s)], ['cafe_boisson', 0], 'le café a remplacé la bière');
});

test("la bière : +2 d'amitié à la première conversation du jour avec un villageois", () => {
  const s = partie(1);
  boite(s, { pain: 80 });
  for (let k = 0; k < 2; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const v = arriverVillageois(s, { direct: true }).villageois,
    w = arriverVillageois(s, { direct: true }).villageois;
  const parler = (id) => parlerVillageois(s, id, paroleVillageois(s, id, { heure: 10, n: 0 }), { n: 0 });
  aHeure(s, 10);
  const a = pointsAmitie(s, v.id);
  parler(v.id);
  const sans = pointsAmitie(s, v.id) - a;
  assertEqual(sans, DATA.AMITIE.PAROLE, 'sans bière');
  boire(s, 'biere_artisanale', 10);
  const b = pointsAmitie(s, w.id);
  parler(w.id);
  assertEqual(pointsAmitie(s, w.id) - b, DATA.AMITIE.PAROLE + 2, 'avec la bière');
  const c = pointsAmitie(s, w.id);
  parler(w.id);
  assertEqual(pointsAmitie(s, w.id), c, 'une seule fois par jour');
});

// La première pièce de l'île de la sorte `nom` : son identifiant (tests/engine/outils-paliers.test.mjs).
function pieceDe(s, nom) {
  const ile = ileDeLaPartie(s);
  for (let i = 0; i < ile.n * ile.n; i++) {
    const p = pieceDeLaCase(ile, s.carte.graine, i);
    if (p && p.nom === nom) return idObjetMonde(p.nom, p.x, p.y);
  }
  return null;
}

test('les plats des bois : +1 mûre, champignon, châtaigne à chaque cueillette pendant 8 h', () => {
  assertEqual(DATA.RECETTES.omelette_champignons.effet, {
    heures: 8,
    recolte: { mures: 1, champignon: 1, chataigne: 1 },
  });
  assertEqual(DATA.RECETTES.pain_epices.effet, DATA.RECETTES.omelette_champignons.effet);
  const prendre = (avec, nom, geste) => {
    const s = partie(1);
    aHeure(s, 9);
    if (avec) boire(s, avec, 9);
    const id = pieceDe(s, nom);
    assert(id, nom);
    const r = geste === 'cueillir' ? cueillirMonde(s, id, 0) : ramasserMonde(s, id);
    assert(r.ok, r.error);
    return r.items;
  };
  for (const [nom, geste, item] of [
    ['champignons', 'ramasser', 'champignon'],
    ['ronces', 'cueillir', 'mures'],
    ['chataignier', 'cueillir', 'chataigne'],
  ]) {
    const sans = prendre(null, nom, geste)[item];
    assertEqual(prendre('omelette_champignons', nom, geste)[item], sans + 1, `${nom} : l'omelette`);
    assertEqual(prendre('pain_epices', nom, geste)[item], sans + 1, `${nom} : le pain d'épices`);
  }
  // (8 h après, plus rien ; le café remplace l'effet)
  const s = partie(1);
  boire(s, 'pain_epices', 9);
  assertEqual(effetEnCours(s).recolte.champignon, 1);
  aHeure(s, 17);
  assertEqual(effetEnCours(s), null, 'fini à 17 h');
  boire(s, 'pain_epices', 10);
  boire(s, 'cafe_boisson', 11);
  assertEqual(effetEnCours(s).recolte, null, "le café a remplacé le pain d'épices");
  assertEqual(texteEffet('pain_epices'), '+1 à chaque cueillette (mûres, champignon, châtaigne) pendant 8 h');
});

test("les plats du four et les fromages riches : de l'énergie maximale en plus jusqu'à 22 h", () => {
  assertEqual(
    ['quiche_epinards', 'tomme_cave', 'gratin_patates', 'raclette'].map((p) => effetDuPlat(p)),
    [20, 25, 35, 45].map((endurance) => ({ endurance, jusqua: 22 })),
  );
  const s = partie(1);
  aHeure(s, 9);
  const max = energyMax(s);
  boire(s, 'raclette', 18);
  assertEqual(energyMax(s), max + 45 * 1000, 'la raclette : +45');
  assertEqual(texteEffet('raclette'), "+45 d'énergie maximale jusqu'à 22 h");
  s.energie = energyMax(s);
  aHeure(s, 21.9);
  assertEqual(energyMax(s), max + 45 * 1000, 'encore à 21 h 54');
  aHeure(s, 22);
  assertEqual(energyMax(s), max, 'fini à 22 h');
  // (le pas du jeu ramène l'énergie à la jauge)
  tick(s, 0.1);
  assertEqual(s.energie <= energyMax(s), true, "l'énergie redescend à la jauge");
  // (la tomme de cave, un plat de la fromagerie, a son effet aussi)
  const t = partie(1);
  boire(t, 'tomme_cave', 9);
  assertEqual(enduranceDuPlat(t), 25);
});

test('les tartes aux fruits : +1 graine à chaque récolte à la main au potager pendant 6 h', () => {
  for (const p of ['tarte_pommes', 'tarte_fraises', 'tarte_myrtilles'])
    assertEqual(effetDuPlat(p), { heures: 6, graines: 1 }, p);
  const recolte = (tarte, auto = false) => {
    const s = garden();
    aHeure(s, 9);
    if (tarte) boire(s, tarte, 9);
    const p = plantRipe(s, 'potager-1', 'carotte');
    const r = harvestPlot(s, p, auto, true);
    assert(r.ok, r.error);
    return r.items.graine_carotte || 0;
  };
  const sans = recolte(null);
  assertEqual(recolte('tarte_pommes'), sans + 1, 'la tarte aux pommes');
  assertEqual(recolte('tarte_myrtilles', true), sans, 'pas pour une récolte automatique');
  assertEqual(texteEffet('tarte_fraises'), '+1 graine à chaque récolte au potager pendant 6 h');
});
