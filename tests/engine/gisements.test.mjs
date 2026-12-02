/* ==========================================================================
   Tests du moteur : les gisements de minerai (docs/gisements.md ; js/engine/outils.js gisementsFerme,
   js/engine/monde-recolte.js, data/monde.json ROCHES et RECOLTE).
   - les données : quatre sortes de gisements (fer, cuivre, or, platine), leur règle, leurs dessins ;
   - dans le grand monde : on en trouve ; ils se cassent à la pioche (plus de coups qu'un rocher), le minerai à la
     fin ; l'or et le platine demandent leur niveau de pioche ;
   - sur la ferme : quelques gros rochers sont des gisements de fer et de cuivre, toujours les mêmes ; la pioche
     les casse, leur minerai tombe ; ils reviennent après leur retour.
   Lancer seul : node tests/run-tests.mjs gisements.
   ========================================================================== */

import { casserMonde, countItem, DATA, farmTerrain, gisementsFerme, MONDE, mineRock, objetsDeRegion, ramasserMonde, RECOLTE, rockGone, solDirect, testFarmMap } from '../../js/engine/index.js';
import { SORTES_ROCHES } from '../../js/engine/monde-roches.js';
import { assert, assertEqual, garden, test } from './aide.mjs';

const METAUX = ['fer', 'cuivre', 'or', 'platine'];
const W = MONDE.LARGEUR, N = MONDE.REGION;

function partie() {
  const s = garden();
  s.outils = { hache: true, pioche: true, faux: true, choisi: 'pioche' };
  s.energie = DATA.PERSONNAGE.MAX * 1000;
  return s;
}

// La première pièce de la sorte `nom` dans les régions du monde, des plus proches de la ferme aux plus loin.
function trouve(s, nom) {
  const T = farmTerrain(s), sol = solDirect(T), liste = [];
  for (let ry = 0; ry * N < MONDE.HAUTEUR; ry++) for (let rx = 0; rx * N < W; rx++) liste.push([rx, ry]);
  liste.sort((a, b) => Math.hypot(a[0] - 5, a[1] - 4) - Math.hypot(b[0] - 5, b[1] - 4));
  for (const [rx, ry] of liste) {
    for (const o of objetsDeRegion(sol.region(rx, ry))) {
      const X = Math.floor(o.x / 16), Y = Math.floor((o.y - 1) / 16);
      if (o.nom === nom && Math.floor(X / N) === rx && Math.floor(Y / N) === ry) return o;
    }
  }
  return null;
}

test('les données : quatre gisements, leur règle (casser, le minerai à la fin), leur dessin', () => {
  for (const m of METAUX) {
    const s = SORTES_ROCHES.find((x) => x.nom === 'gisement_' + m), r = RECOLTE.SORTES['gisement_' + m];
    assert(s && s.genre === 'bloc', m);
    assertEqual([r.geste, r.minerai, Object.keys(r.fin)], ['casser', m, ['minerai_' + m]], m);
    assert(r.coups > RECOLTE.SORTES.rocher.coups, `${m} : plus dur qu'un rocher`);
  }
  assertEqual(DATA.PIOCHE.GISEMENTS, { fer: 3, cuivre: 2 });
});

/* ---------- le lot 2 : ce qui brille la nuit ---------- */

test('les données : les champignons lumineux (forêt, à la main), les cristaux (montagne, à la pioche)', () => {
  assertEqual(RECOLTE.SORTES.champignons_lumineux.geste, 'ramasser');
  assertEqual(Object.keys(RECOLTE.SORTES.champignons_lumineux.fin), ['champignon_lumineux']);
  assertEqual([RECOLTE.SORTES.cristaux_quartz.geste, Object.keys(RECOLTE.SORTES.cristaux_quartz.fin)], ['casser', ['quartz']]);
  assertEqual([RECOLTE.SORTES.cristaux_amethyste.geste, Object.keys(RECOLTE.SORTES.cristaux_amethyste.fin)], ['casser', ['amethyste']]);
});

/* ---------- le lot 4 : la fin de la mine ---------- */
