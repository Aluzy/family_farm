/* Tests de la réputation de l'île (docs/jeu.md § 9.4 ; js/engine/reputation.js).
   Lancer seul : node tests/run-tests.mjs reputation */

import { awakeMsAtHour, createNewGame, DATA, runNight } from '../../js/engine/index.js';
import { calculerReputation, reputationDe } from '../../js/engine/reputation.js';
import { commandeHebdo, deposerCommande } from '../../js/engine/commande-voilier.js';
import { reparerPort } from '../../js/engine/bac.js';
import { assert, assertEqual, fonderVillage, reach, setInv, test } from './aide.mjs';

const R = DATA.PORT.REPUTATION;

function ile(seed = 'rep') {
  const s = reach(createNewGame(seed), 'marche');
  fonderVillage(s);
  return s;
}

test('les quatre parts : villageois, bonheur, commerces, commandes', () => {
  const s = ile();
  s.villageois = Array.from({ length: 4 }, (_, k) => ({ id: `v${k}`, bonheur: 60 }));
  s.commerces = [
    { id: 'c1', sorte: 'forge' },
    { id: 'c2', sorte: 'boulangerie' },
    { id: 'c3', sorte: 'mercerie', ouvert: false },
  ];
  s.port.bilanHebdo = { honorees: 2, manquees: 0, points: 20 };
  const r = calculerReputation(s);
  assertEqual(r.villageois, 4 * R.PAR_VILLAGEOIS);
  assertEqual(r.bonheur, Math.round(60 / R.BONHEUR_DIVISEUR));
  assertEqual(r.commerces, Math.round((2 * R.COMMERCES_MAX) / R.COMMERCES_TOUS), 'les commerces ouverts seulement');
  assertEqual(r.commandes, 20);
  assertEqual(r.valeur, r.villageois + r.bonheur + r.commerces + r.commandes);
});

test('chaque part a son plafond ; la réputation ne dépasse pas 100', () => {
  const s = ile();
  s.villageois = Array.from({ length: 40 }, (_, k) => ({ id: `v${k}`, bonheur: 100 }));
  s.commerces = Object.keys(DATA.ARTISANS.COMMERCES).map((sorte, k) => ({ id: `c${k}`, sorte }));
  s.port.bilanHebdo = { honorees: 9, manquees: 0, points: 30 };
  const r = calculerReputation(s);
  assertEqual(r.villageois, R.VILLAGEOIS_MAX);
  assertEqual(r.bonheur, R.BONHEUR_MAX);
  assertEqual(r.commerces, R.COMMERCES_MAX);
  assertEqual(r.commandes, R.COMMANDES_MAX);
  assertEqual(r.valeur, 100);
});

test('les commandes : +10 honorée, -10 manquée, de 0 à 30', () => {
  const s = ile('cmd');
  s.port.niveau = DATA.PORT.BAC.QUOTIDIEN;
  s.day = 1;
  s.awakeMs = awakeMsAtHour(10);
  const c = commandeHebdo(s);
  setInv(s, Object.fromEntries(c.lignes.map((l) => [l.objet, l.quantite])));
  for (const l of c.lignes) deposerCommande(s, l.objet);
  assertEqual(s.port.bilanHebdo.points, R.COMMANDE, 'honorée');
  s.day = 8;
  commandeHebdo(s);
  s.day = 15;
  commandeHebdo(s);
  assertEqual(s.port.bilanHebdo.manquees, 1);
  assertEqual(s.port.bilanHebdo.points, 0, 'manquée');
  s.day = 22;
  commandeHebdo(s);
  assertEqual(s.port.bilanHebdo.points, 0, 'jamais sous 0');
});

test('relevée la nuit, gardée par la sauvegarde', () => {
  const s = ile('nuit');
  s.villageois = [{ id: 'a', bonheur: 50 }];
  s.awakeMs = awakeMsAtHour(23);
  runNight(s);
  assert(s.port.reputation, 'le relevé');
  assertEqual(reputationDe(s).villageois, R.PAR_VILLAGEOIS);
  const p = reparerPort(JSON.parse(JSON.stringify(s.port)), s.day);
  assertEqual(p.reputation.valeur, s.port.reputation.valeur);
});
