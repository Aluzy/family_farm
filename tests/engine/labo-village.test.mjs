/* ==========================================================================
   Tests : le labo du village (scripts/labo-village/labo.mjs) et le registre des transferts du moteur
   (js/engine/mouvements.js).
   - le registre ne perd aucune pièce : pour chaque villageois, sa bourse à la fin est celle de son arrivée, plus ce
     qu'il a gagné, moins ce qu'il a dépensé (chaque endroit du moteur où une bourse change le dit au registre) ;
   - le village vit : des envies de commerce naissent de la pratique, des commerces ouvrent, l'argent circule ;
   - les réglages d'un scénario sont remis après la simulation ;
   - sans écouteur, le registre ne fait rien.
   Lancer seul : node tests/run-tests.mjs labo-village
   ========================================================================== */

import { readFileSync } from 'node:fs';

import { DATA } from '../../js/engine/index.js';
import { noterTransfert, suivreTransferts } from '../../js/engine/mouvements.js';
import { avecReglages, simulerVillage } from '../../scripts/labo-village/labo.mjs';
import { assert, assertEqual, test } from './aide.mjs';

const SCENARIOS = JSON.parse(
  readFileSync(new URL('../../scripts/labo-village/scenarios.json', import.meta.url), 'utf8'),
);
const somme = (o) => Object.values(o || {}).reduce((t, v) => t + v, 0);

test('le registre ne perd aucune pièce : bourse finale = arrivée + gains − dépenses, pour chaque villageois', () => {
  for (const id of ['village_de_base', 'employes']) {
    const r = simulerVillage(SCENARIOS[id], { graine: 1, nuits: 24 });
    assert(r.villageois.length >= 5, `${id} : les villageois sont arrivés`);
    for (const v of r.villageois) {
      assertEqual(
        v.bourse - (v.bourseArrivee + somme(v.totaux.gains) - somme(v.totaux.depenses)),
        0,
        `${id} : ${v.prenom}`,
      );
    }
    assert(somme(r.village.gains) > 0, `${id} : la taxe remplit la bourse du village`);
  }
});

test('le village vit : des envies naissent, des commerces ouvrent, les villageois gagnent et dépensent', () => {
  const r = simulerVillage(SCENARIOS.village_de_base, { graine: 1, nuits: 24 });
  assert(
    r.evenements.some((e) => e.sorte === 'envie'),
    'une envie de commerce',
  );
  assert(r.commerces.length >= 1, 'un commerce ouvert');
  assert(
    r.commerces.every((c) => c.depuis > 1),
    'après des jours de pratique',
  );
  const gains = r.villageois.reduce((t, v) => t + somme(v.totaux.gains), 0),
    dep = r.villageois.reduce((t, v) => t + somme(v.totaux.depenses), 0);
  assert(gains > 0 && dep > 0, `gains ${gains}, dépenses ${dep}`);
  assertEqual(r.jours.length, 24);
});

test("les réglages d'un scénario sont remis après la simulation", () => {
  const avant = DATA.ILE.ECONOMIE.TAUX;
  const vu = avecReglages({ 'ILE.ECONOMIE.TAUX': avant + 7 }, () => DATA.ILE.ECONOMIE.TAUX);
  assertEqual([vu, DATA.ILE.ECONOMIE.TAUX], [avant + 7, avant]);
  let refus = null;
  try {
    avecReglages({ 'ILE.PAS_DE_TEL_REGLAGE': 1 }, () => null);
  } catch (e) {
    refus = e.message;
  }
  assert(/Réglage inconnu/.test(refus || ''), 'un réglage inconnu est refusé');
});

test('sans écouteur, le registre ne fait rien ; avec, il reçoit chaque transfert', () => {
  noterTransfert({}, 'joueur', 'vg-1', 5, 'salaire');
  const vus = [];
  const arreter = suivreTransferts((s, t) => vus.push(t));
  noterTransfert({}, 'joueur', 'vg-1', 5, 'salaire');
  noterTransfert({}, 'joueur', 'vg-1', 0, 'salaire');
  arreter();
  noterTransfert({}, 'joueur', 'vg-1', 5, 'salaire');
  assertEqual(vus, [{ de: 'joueur', vers: 'vg-1', montant: 5, poste: 'salaire', objet: null }]);
});
