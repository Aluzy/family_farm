/* ==========================================================================
   Tests du moteur : l'effet d'un plat (docs/jeu.md § 16, F14 ; js/engine/ile/effets-plats.js).
   - les données : le café, +25 % à pied pendant 6 h ; la bière, −20 % pendant 4 h et +2 d'amitié ;
   - bu, l'effet commence ; il dure ses heures de jeu, puis s'arrête ; le coucher l'arrête ;
   - un seul effet à la fois : le suivant remplace le précédent ; un plat à effet se boit l'énergie au maximum ;
   - la bière : +2 à la première conversation du jour avec un villageois, jusqu'au coucher, même sa vitesse passée.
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
} from '../../js/engine/index.js';
import { amitieDuPlat, effetEnCours, texteEffet, vitesseDuPlat } from '../../js/engine/ile/effets-plats.js';
import { pointsAmitie } from '../../js/engine/amitie.js';
import { assert, assertEqual, boite, partie, test } from './aide.mjs';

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
