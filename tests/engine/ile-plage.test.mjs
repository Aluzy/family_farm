/* ==========================================================================
   La plage sur tout le tour de l'île (docs/jeu.md § 2.2 ; data/ile.json PLAGES.MIN) : une île neuve a du sable sur
   toute sa côte (js/engine/ile/biomes.js plageDuTour) ; une partie d'avant le reçoit au chargement, une fois, sur la
   terre libre seulement (js/engine/ile/plage.js). Le cocotier et la noix de coco tombée y poussent ; semés de même,
   une fois, sur le sable libre d'une partie d'avant eux.
   Lancer seul : node --test tests/engine/ile-plage.test.mjs
   ========================================================================== */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNewGame } from '../../js/engine/depart.js';
import { BIOME, genererChantier, ILE, SOL } from '../../js/engine/ile.js';
import { garderIle, ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { REGLAGES, SOL_BIOME } from '../../js/engine/ile/reglages.js';
import { catalogue } from '../../js/engine/ile/catalogue.js';
import { retirerObjet } from '../../js/engine/ile/vie.js';

const N = ILE.TAILLE;
const MIN = REGLAGES.PLAGES.MIN;

test('une île neuve : toute sa côte est une plage, au moins MIN cases de large', () => {
  for (const g of ['ile-1', 'lune', '29']) {
    const ch = genererChantier(g);
    let cote = 0;
    for (let i = 0; i < N * N; i++) {
      if (!ch.terre[i] || ch.lac[i] || ch.cote[i] > MIN) continue;
      cote++;
      assert.equal(ch.biome[i], BIOME.plage, `${g} : la case ${i}, au bord de la mer, n'est pas une plage`);
    }
    assert.ok(cote > 500, `${g} : une côte (${cote} cases)`);
  }
});

// Une partie d'avant le tour de plage : son île sauvée sans « plage », une côte d'herbe là où il n'y avait pas de
// sable (l'herbe remise sur le tour), une case de côte prise par un bloc.
function partieDAvant() {
  const s = createNewGame('29', { nom: 'Île' });
  const ile = ileDeLaPartie(s);
  const mer = (i) => SOL_BIOME[ile.sol[i]] === BIOME.mer;
  const bord = [];
  for (let i = N; i < N * N - N; i++) {
    if (mer(i) || SOL_BIOME[ile.sol[i]] !== BIOME.plage || ile.objet[i]) continue;
    if (mer(i - 1) || mer(i + 1) || mer(i - N) || mer(i + N)) bord.push(i);
  }
  const herbe = bord.slice(0, 40);
  for (const i of herbe) ile.sol[i] = SOL.herbe;
  const bati = herbe[0];
  s.blocs = { ...(s.blocs || {}), [bati]: 'mur_pierre' };
  ile.plageTour = false;
  garderIle(s);
  const sauvee = JSON.parse(JSON.stringify(s));
  delete sauvee.ile.plage;
  return { sauvee, herbe, bati };
}

test('une partie d’avant : sa côte libre devient du sable au chargement, une fois ; une case bâtie garde son sol', () => {
  const { sauvee, herbe, bati } = partieDAvant();
  assert.equal(sauvee.ile.plage, undefined, 'une île sauvée d’avant le tour de plage');
  const ile = ileDeLaPartie(sauvee);
  assert.ok(ile.plageTour, 'le tour de plage est posé');
  for (const i of herbe) {
    if (i === bati) assert.equal(ile.sol[i], SOL.herbe, 'la case bâtie garde son herbe');
    else assert.equal(SOL_BIOME[ile.sol[i]], BIOME.plage, `la case ${i} de la côte devient une plage`);
  }
  assert.ok(ile.aSauver.size > 0, 'ses régions sont à sauver');
  garderIle(sauvee);
  assert.equal(sauvee.ile.plage, 1, 'l’île sauvée le note');
  // relue : rien ne se refait (le joueur peut ensuite changer ce sable, il ne revient pas)
  const relue = JSON.parse(JSON.stringify(sauvee));
  const ile2 = ileDeLaPartie(relue);
  assert.equal(ile2.aSauver.size, 0, 'relue, rien ne change');
});

// Le cocotier et la noix de coco tombée (data/monde.json VEGETATION, data/ile.json ESPECES) : sur la plage d'une île
// neuve ; semés une fois sur le sable libre d'une partie d'avant eux (plage.js semerAjoutsDeLaPlage).
function compterCoco(ile) {
  const cat = catalogue();
  const c = { cocotier: 0, noix_coco: 0 };
  for (let i = 0; i < N * N; i++) {
    const o = ile.objet[i];
    if (!o) continue;
    const id = cat.fiches[o - 1].id;
    if (id in c) {
      c[id]++;
      assert.equal(ile.sol[i], SOL.sable, `un ${id} pousse sur le sable (case ${i})`);
    }
  }
  return c;
}

test('le cocotier et ses noix : sur le sable d’une île neuve, au moins leur minimum', () => {
  const s = createNewGame('29', { nom: 'Île' });
  const c = compterCoco(ileDeLaPartie(s));
  assert.ok(c.cocotier >= REGLAGES.ESPECES.EXCEPTIONS.cocotier.min, `des cocotiers (${c.cocotier})`);
  assert.ok(c.noix_coco >= REGLAGES.ESPECES.EXCEPTIONS.noix_coco.min, `des noix tombées (${c.noix_coco})`);
});

test('une partie d’avant le cocotier : il est semé sur son sable libre au chargement, une fois', () => {
  const s = createNewGame('29', { nom: 'Île' });
  const ile = ileDeLaPartie(s);
  const cat = catalogue();
  for (let i = 0; i < N * N; i++) {
    const o = ile.objet[i];
    if (o && ['cocotier', 'noix_coco'].includes(cat.fiches[o - 1].id)) retirerObjet(ile, i);
  }
  ile.cocotiers = false;
  garderIle(s);
  const sauvee = JSON.parse(JSON.stringify(s));
  delete sauvee.ile.cocotiers;
  const ile2 = ileDeLaPartie(sauvee);
  const c = compterCoco(ile2);
  assert.ok(c.cocotier >= REGLAGES.ESPECES.EXCEPTIONS.cocotier.min, `des cocotiers semés (${c.cocotier})`);
  assert.ok(c.noix_coco >= REGLAGES.ESPECES.EXCEPTIONS.noix_coco.min, `des noix semées (${c.noix_coco})`);
  garderIle(sauvee);
  assert.equal(sauvee.ile.cocotiers, 1, 'l’île sauvée le note');
  const ile3 = ileDeLaPartie(JSON.parse(JSON.stringify(sauvee)));
  assert.deepEqual(compterCoco(ile3), c, 'relue, rien n’est semé de plus');
});

// Le rivage dégagé (js/engine/ile/rivage.js) : ni arbre sur la plage (sauf le cocotier), ni plante au bord de la mer.
function malPlaces(ile) {
  const cat = catalogue();
  const biomeDe = (i) => SOL_BIOME[ile.sol[i]];
  const autour = (i, r, b) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (biomeDe(i + dy * N + dx) === b) return true;
    return false;
  };
  const mal = [];
  for (let i = 3 * N; i < N * N - 3 * N; i++) {
    const f = ile.objet[i] ? cat.fiches[ile.objet[i] - 1] : null;
    if (!f) continue;
    if (['arbre', 'fruitier'].includes(f.famille) && f.id !== 'cocotier' && biomeDe(i) === BIOME.plage) mal.push(f.id);
    if (['roche', 'decor'].includes(f.famille) && !['algues', 'noix_coco'].includes(f.id)) continue;
    if (biomeDe(i) === BIOME.mer || (biomeDe(i) === BIOME.plage && autour(i, 1, BIOME.mer))) mal.push(f.id);
  }
  return mal;
}

test('le rivage : une île neuve n’a ni arbre sur la plage (sauf le cocotier), ni plante au bord de la mer', () => {
  for (const g of ['29', 'lune']) assert.deepEqual(malPlaces(ileDeLaPartie(createNewGame(g, { nom: 'Île' }))), []);
});

test('le rivage : une partie d’avant est nettoyée au chargement, une fois', () => {
  const s = createNewGame('29', { nom: 'Île' });
  const ile = ileDeLaPartie(s);
  const cat = catalogue();
  const libres = [];
  for (let i = 3 * N; i < N * N - 3 * N && libres.length < 2; i++) {
    if (SOL_BIOME[ile.sol[i]] !== BIOME.plage || ile.objet[i] || ile.bloque[i]) continue;
    if (SOL_BIOME[ile.sol[i - 1]] === BIOME.mer) libres.push(i);
  }
  ile.objet[libres[0]] = cat.parId.get('feuillu').numero;
  ile.objet[libres[1]] = cat.parId.get('oyat').numero;
  ile.rivage = false;
  ile.version = (ile.version ?? 0) + 1;
  garderIle(s);
  const sauvee = JSON.parse(JSON.stringify(s));
  delete sauvee.ile.rivage;
  const ile2 = ileDeLaPartie(sauvee);
  assert.deepEqual(malPlaces(ile2), []);
  assert.ok(ile2.aSauver.size > 0, 'ses régions sont à sauver');
  garderIle(sauvee);
  assert.equal(sauvee.ile.rivage, 1, 'l’île sauvée le note');
});
