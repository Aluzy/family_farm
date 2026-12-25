/* ==========================================================================
   La plage sur tout le tour de l'île (docs/jeu.md § 2.2 ; data/ile.json PLAGES.MIN) : une île neuve a du sable sur
   toute sa côte (js/engine/ile/biomes.js plageDuTour) ; une partie d'avant le reçoit au chargement, une fois, sur la
   terre libre seulement (js/engine/ile/plage.js).
   Lancer seul : node --test tests/engine/ile-plage.test.mjs
   ========================================================================== */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNewGame } from '../../js/engine/depart.js';
import { BIOME, genererChantier, ILE, SOL } from '../../js/engine/ile.js';
import { garderIle, ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { REGLAGES, SOL_BIOME } from '../../js/engine/ile/reglages.js';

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
