/* ==========================================================================
   Tests du moteur : rien ne pousse sur un chemin ni sur sa bordure (docs/jeu.md § 8.2 ; js/engine/blocs.js
   auBordDuChemin). Le bord d'un chemin posé déborde d'une demi-case sur les 8 cases autour : aucune graine ne s'y plante
   (ni le joueur, ni le pinceau, ni le bûcheron ou le faucheur qui replantent), et une graine plantée avant le chemin
   n'y devient pas une plante.
   Lancer seul : node tests/run-tests.mjs chemin-bordure.
   ========================================================================== */

import { addItem, auBordDuChemin, DATA, farmTerrain, poserBloc, poseStatus, runNight } from '../../js/engine/index.js';
import { aPlanter } from '../../js/engine/ile/graines.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const B = DATA.ATELIER.BLOCS;
const GRAINES = Object.keys(B).filter((k) => aPlanter()[B[k].objet] || B[k].semis || B[k].ileGraine);

// Une partie de l'île, et trois cases d'herbe libres en ligne (avec la rangée au-dessus et au-dessous libres) : { s, W, t }.
function ile() {
  const s = partie();
  const W = farmTerrain(s).LARGEUR;
  addItem(s, 'chemin', 10);
  for (let t = W * 147 + 140; t < W * 200; t++) {
    const libres = [-W - 1, -W, -W + 1, -W + 2, -W + 3, -1, 0, 1, 2, 3, W - 1, W, W + 1, W + 2, W + 3, 2 * W, 2 * W + 1];
    if (libres.every((d) => poseStatus(s, 'chemin', t + d).ok)) return { s, W, t };
  }
  throw new Error('pas de place');
}

test('la bordure d\'un chemin : le chemin et ses 8 cases autour, pas plus loin', () => {
  const { s, W, t } = ile();
  assert(poserBloc(s, 'chemin', t).ok, 'le chemin');
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) assert(auBordDuChemin(s, t + dy * W + dx), `${dx},${dy}`);
  assert(!auBordDuChemin(s, t + 2) && !auBordDuChemin(s, t + 2 * W), 'à deux cases : libre');
});

test('aucune graine ne se plante sur un chemin ni sur sa bordure ; à deux cases, oui', () => {
  const { s, W, t } = ile();
  assert(GRAINES.length >= 10, 'les graines de l\'île');
  for (const g of GRAINES) addItem(s, B[g].objet, 3);
  const avant = GRAINES.filter((g) => poseStatus(s, g, t + 1).ok);
  assert(avant.length >= 10, 'avant le chemin, elles se plantent');
  assert(poserBloc(s, 'chemin', t).ok, 'le chemin');
  for (const g of avant) {
    for (const c of [t, t + 1, t + W, t - W + 1, t + W - 1]) {
      const r = poseStatus(s, g, c);
      assert(!r.ok && (c === t || /chemin/.test(r.raison)), `${g} en ${c - t} : ${r.raison}`);
    }
  }
  assert(avant.some((g) => poseStatus(s, g, t + 2 * W).ok), 'à deux cases du chemin, elles se plantent');
});

test('une graine plantée avant le chemin ne pousse pas à son bord', () => {
  const { s, t } = ile();
  const g = GRAINES.find((k) => B[k].ileGraine && poseStatus(s, k, t + 1).ok) || GRAINES.find((k) => (addItem(s, B[k].objet, 1), poseStatus(s, k, t + 1).ok));
  assert(g, 'une graine');
  assert(poserBloc(s, g, t + 1).ok, 'plantée');
  const I = ileDeLaPartie(s);
  assert(I.semis.has(t + 1), 'en terre');
  assert(poserBloc(s, 'chemin', t).ok, 'puis le chemin à côté');
  for (let n = 0; n < 12; n++) runNight(s);
  assertEqual(I.semis.has(t + 1), false, 'la pousse est partie');
  assertEqual(I.objet[t + 1], 0, 'pas de plante au bord du chemin');
});
