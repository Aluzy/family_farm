/* ==========================================================================
   Tests du moteur : la partie sur l'île de 300 × 300 (js/engine/ile/jeu.js ; docs/jeu.md).
   Une partie neuve s'installe sur l'île (C17 : l'île devient la
   ferme ; C18 : rien de bâti, une tente à poser ; C19 : le jeu en ligne ouvert) ; le terrain de la ferme vient
   de l'île et suit ses changements ; l'île se garde dans la partie et s'y relit ; la tente posée fait dormir
   la famille.
   Lancer seul : node --test tests/engine/ile-partie.test.mjs (ou node tests/run-tests.mjs ile-partie).
   ========================================================================== */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DATA } from '../../js/engine/catalog.js';
import { couchages, nuitCouchee, poserBloc } from '../../js/engine/blocs.js';
import { createNewGame } from '../../js/engine/depart.js';
import { countItem } from '../../js/engine/inventory.js';
import { farmTerrain } from '../../js/engine/terrain.js';
import { auLarge, ILE, indice, recolter, SOL, verifierIle } from '../../js/engine/ile.js';
import {
  degagerIle,
  enLigneOuvert,
  estPartieIle,
  garderIle,
  ileDeLaPartie,
  terrainDeLIle,
} from '../../js/engine/ile/jeu.js';
import { recolterPieceMonde, refusPieceMonde } from '../../js/engine/monde-recolte.js';
import { scytheGrass } from '../../js/engine/outils.js';

const N = ILE.TAILLE;
const DEPART = indice(ILE.APPARITION.x, ILE.APPARITION.y);
const lettre = (T, t) => T.LIGNES[Math.floor(t / T.LARGEUR)][t % T.LARGEUR];

test('une partie neuve sur l’île : l’île, le personnage au point d’apparition, rien de bâti, une tente ; le jeu en ligne ouvert', () => {
  const s = createNewGame(7);
  assert.equal(estPartieIle(s), true);
  assert.deepEqual(verifierIle(ileDeLaPartie(s)), []);
  assert.equal(s.monde.ici, DEPART);
  assert.deepEqual(s.blocs, {});
  assert.deepEqual(s.potager.parcelles, []);
  assert.equal(countItem(s, 'tente'), DATA.ILE.PARTIE.INVENTAIRE.tente);
  assert.equal(enLigneOuvert(), true, "le jeu en ligne est ouvert sur l'île");
  // la même graine, la même île
  assert.deepEqual(ileDeLaPartie(createNewGame(7)).objet, ileDeLaPartie(s).objet);
  assert.notDeepEqual(ileDeLaPartie(createNewGame(8)).objet, ileDeLaPartie(s).objet);
});

test('le terrain de la ferme est l’île entière (C17) : sa terre libre (ce qui pousse sans bloquer compris), ses cases prises, son eau', () => {
  const s = createNewGame(7);
  const T = farmTerrain(s);
  assert.equal(T, terrainDeLIle(s));
  assert.deepEqual([T.LARGEUR, T.HAUTEUR, T.LIGNES.length, T.LIGNES[0].length], [N, N, N, N]);
  assert.deepEqual(T.FERME, { X: 0, Y: 0, LARGEUR: N, HAUTEUR: N });
  const ile = ileDeLaPartie(s);
  for (let t = 0; t < N * N; t++) {
    const eau = ile.sol[t] === SOL.eau_profonde || ile.sol[t] === SOL.eau || ile.sol[t] === SOL.eau_basse;
    const attendu = eau ? '.' : ile.bloque[t] ? 'o' : '#';
    if (lettre(T, t) !== attendu && !(attendu === '#' && lettre(T, t) === '.')) assert.fail(`case ${t}`);
  }
  assert.equal(lettre(T, DEPART), '#');
  assert.equal(farmTerrain(s), T, 'gardé tant que l’île ne change pas');
});

test('le terrain suit l’île : un arbre coupé libère sa case', () => {
  const s = createNewGame(7);
  const ile = ileDeLaPartie(s);
  const arbre = [...ile.objet.keys()].find((t) => ile.objet[t] && ile.bloque[t] && lettre(farmTerrain(s), t) === 'o');
  assert.ok(arbre !== undefined);
  const T0 = farmTerrain(s);
  assert.ok(recolter(ile, arbre, 1).ok);
  const T1 = farmTerrain(s);
  assert.notEqual(T1, T0);
  assert.equal(lettre(T1, arbre), '#');
});

test('bâtir ou labourer dégage ce qui pousse sans bloquer', () => {
  const s = createNewGame(7);
  const ile = ileDeLaPartie(s);
  const fleur = [...ile.objet.keys()].find((t) => ile.objet[t] && !ile.bloque[t] && !auLarge(t));
  degagerIle(s, fleur);
  assert.equal(ile.objet[fleur], 0);
  const arbre = [...ile.objet.keys()].find((t) => ile.objet[t] && ile.bloque[t]);
  degagerIle(s, arbre);
  assert.notEqual(ile.objet[arbre], 0, 'un arbre reste : il se coupe');
});

test('l’île se garde dans la partie et s’y relit (JSON compris)', () => {
  const s = createNewGame(7);
  const ile = ileDeLaPartie(s);
  ile.etat[DEPART] = 0;
  garderIle(s);
  const relue = JSON.parse(JSON.stringify(s));
  assert.equal(estPartieIle(relue), true);
  assert.deepEqual(ileDeLaPartie(relue).objet, ile.objet);
  assert.deepEqual(ileDeLaPartie(relue).sol, ile.sol);
  assert.ok(JSON.stringify(relue.ile).length < 150 * 1024);
});

test('la tente posée au sol fait dormir la famille (C18)', () => {
  const s = createNewGame(7);
  assert.equal(nuitCouchee(s), false, 'sans tente posée, pas de couchage');
  const r = poserBloc(s, 'tente', DEPART + 2);
  assert.equal(r.ok, true, r.error);
  assert.equal(countItem(s, 'tente'), 0);
  assert.equal(couchages(s).length, DATA.ILE.PARTIE.TENTE.places);
  assert.equal(nuitCouchee(s), true);
});

test('l’herbe haute pousse sur l’île : des touffes sur l’herbe, la faux les fauche (de la fibre)', () => {
  const s = createNewGame(3);
  const T = farmTerrain(s),
    cases = Object.keys(T.HERBES).map(Number);
  assert.ok(cases.length > 1000, `des cases d'herbe haute (${cases.length})`);
  const ile = ileDeLaPartie(s);
  assert.ok(
    cases.every((c) => !ile.bloque[c]),
    'jamais sous un arbre ou une roche',
  );
  s.outils = { faux: true };
  const r = scytheGrass(s, T.HERBES[cases[0]][0]);
  assert.ok(r.ok, r.error);
  assert.equal(scytheGrass(s, T.HERBES[cases[0]][0]).ok, false, 'déjà fauchée');
});

test('en ligne, une pièce de l’île se prend partout : sa « ferme » couvre toute la carte (C17), le rectangle ne la refuse pas', () => {
  const s = createNewGame('29', { nom: 'Île' });
  const T = farmTerrain(s);
  assert.ok(T.FERME.LARGEUR >= T.LARGEUR && T.FERME.HAUTEUR >= T.HAUTEUR, 'la ferme est l’île entière');
  s.outils = { ...(s.outils || {}), hache: true };
  // (un ajonc de l'île de 29, que le test à deux coupe en ligne : tests/deux-joueurs.mjs, 10b)
  const id = 'ajonc:2298,2239';
  assert.equal(refusPieceMonde(s, id), null);
  const r = recolterPieceMonde(s, id, { geste: 'couper' });
  assert.ok(r.ok && r.tombe, r.error || 'l’ajonc tombe');
  assert.ok(countItem(s, 'bois') > 0, 'le bois au coffre');
});

test('en ligne, la partie refaite d’une copie : l’île vivante d’avant (celle que la scène suit) prend son contenu, les cases changées marquées', async () => {
  const { adopterIle } = await import('../../js/engine/ile/jeu.js');
  const s = createNewGame('29', { nom: 'Île' });
  s.outils = { ...(s.outils || {}), hache: true };
  const avant = ileDeLaPartie(s);
  garderIle(s);
  const copie = JSON.parse(JSON.stringify(s));
  const id = 'ajonc:2298,2239';
  assert.ok(recolterPieceMonde(copie, id, { geste: 'couper' }).tombe, 'coupé dans la copie');
  garderIle(copie);
  const refaite = JSON.parse(JSON.stringify(copie));
  const i = Math.floor(2238 / 16) * N + Math.floor(2298 / 16);
  const objet0 = avant.objet[i],
    v0 = avant.version ?? 0;
  avant.casesTouchees?.clear();
  const n = adopterIle(refaite, avant);
  assert.ok(n >= 1, `des cases changées (${n})`);
  assert.equal(ileDeLaPartie(refaite), avant, 'la même île vivante');
  assert.notEqual(avant.objet[i], objet0, 'l’ajonc coupé, chez elle aussi');
  assert.ok(avant.casesTouchees.has(i) && (avant.version ?? 0) > v0, 'sa case marquée, sa version avancée');
  assert.equal(adopterIle(refaite, avant), 0, 'déjà la sienne : rien');
});
