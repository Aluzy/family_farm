/* ==========================================================================
   Tests du moteur : les gisements de minerai (docs/historique/gisements.md ; js/engine/outils.js gisementsFerme,
   js/engine/monde-recolte.js, data/monde.json ROCHES et RECOLTE).
   - les données : quatre sortes de gisements (fer, cuivre, or, platine), leur règle, leurs dessins ;
   - dans le grand monde : on en trouve ; ils se cassent à la pioche (plus de coups qu'un rocher), le minerai à la
     fin ; l'or et le platine demandent leur niveau de pioche ;
   - sur la ferme : quelques gros rochers sont des gisements de fer et de cuivre, toujours les mêmes ; la pioche
     les casse, leur minerai tombe ; ils reviennent après leur retour.
   Lancer seul : node tests/run-tests.mjs gisements.
   ========================================================================== */

import { DATA, RECOLTE } from '../../js/engine/index.js';
import { SORTES_ROCHES } from '../../js/engine/monde-roches.js';
import { assert, assertEqual, test } from './aide.mjs';

const METAUX = ['fer', 'cuivre', 'or', 'platine'];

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
