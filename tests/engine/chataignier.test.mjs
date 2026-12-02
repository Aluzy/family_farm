/* ==========================================================================
   Tests du moteur : le châtaignier du grand monde (le lot 4 des évolutions du crafting).
   - un feuillu des forêts de feuilles et de mousse sur seize en devient un (VEGETATION.REMPLACE), à sa place ;
   - ses châtaignes se cueillent à la main (3 à 5 ; il revient en 4 à 7 jours) : son second geste (aussi) ;
   - la hache l'abat comme un feuillu (du bois), même cueilli ; un bûcheron de hameau aussi ;
   - la migration 80 → 81 : le générateur 4.
   Lancer seul : node tests/run-tests.mjs chataignier.
   ========================================================================== */

import { countItem, couperMonde, cueillirMonde, DATA, farmTerrain, MONDE, mondeCueillis, mondePris, objetsDeRegion, prendreParHabitant, recolterMonde, regleGeste, RECOLTE, solDirect } from '../../js/engine/index.js';
import { assert, assertEqual, garden, test } from './aide.mjs';

const W = MONDE.LARGEUR, N = MONDE.REGION;

function partie() {
  const s = garden();
  s.outils = { hache: true, pioche: true, faux: true, choisi: 'hache' };
  s.energie = DATA.PERSONNAGE.MAX * 1000;
  return s;
}

// Les pièces de la sorte `nom` des régions du monde de la partie, des plus proches de la ferme aux plus loin.
function pieces(s, nom, n = 50) {
  const T = farmTerrain(s), sol = solDirect(T), out = [];
  const liste = [];
  for (let ry = 0; ry * N < MONDE.HAUTEUR; ry++) for (let rx = 0; rx * N < W; rx++) liste.push([rx, ry]);
  liste.sort((a, b) => Math.hypot(a[0] - 5, a[1] - 4) - Math.hypot(b[0] - 5, b[1] - 4));
  for (const [rx, ry] of liste) {
    for (const o of objetsDeRegion(sol.region(rx, ry))) {
      const X = Math.floor(o.x / 16), Y = Math.floor((o.y - 1) / 16);
      if (o.nom === nom && Math.floor(X / N) === rx && Math.floor(Y / N) === ry) out.push(o);
      if (out.length >= n) return out;
    }
  }
  return out;
}

test('les données : une sorte de la forêt, un feuillu sur seize ; couper (comme un feuillu) et cueillir', () => {
  const so = DATA.VEGETATION.SORTES.find((x) => x.nom === 'chataignier'), fe = DATA.VEGETATION.SORTES.find((x) => x.nom === 'feuillu');
  assertEqual([so.genre, so.variantes, so.bloque, so.ecart], ['arbre', 3, fe.bloque, fe.ecart]);
  assertEqual(DATA.VEGETATION.REMPLACE, [{ biome: 'foret', sols: ['feuilles', 'mousse'], de: 'feuillu', vers: 'chataignier', part: 0.0625 }]);
  const r = RECOLTE.SORTES.chataignier, f = RECOLTE.SORTES.feuillu;
  assertEqual([r.geste, r.coups, r.coup, r.fin], ['couper', f.coups, f.coup, f.fin]);
  assertEqual(r.aussi, { geste: 'cueillir', variantes: [0, 1], apres: 2, fin: { chataigne: [3, 5] }, retour: [4, 7] });
  assertEqual([regleGeste(r, 'couper'), regleGeste(r, 'cueillir'), regleGeste(r, 'casser')], [r, r.aussi, null]);
});
