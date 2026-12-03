/* ==========================================================================
   Tests du moteur : couper, casser, cueillir et ramasser dans le grand monde
   (js/engine/monde-recolte.js, fiche 6a). Les identifiants des pièces (« sorte:x,y », le pied en
   px) ne dépendent ni de l'ordre des régions ni du Worker ; chaque sorte qui se prend a sa règle
   (data/monde.json, RECOLTE) et son butin existe ; les gestes vérifient l'outil, la distance et
   l'énergie, comme sur la ferme ; ce qui est pris ouvre sa case à la marche, ne revient pas avant
   son jour, revient ensuite, dans une région vue, pas sous le personnage ; la migration v53 → v54 ;
   la ferme et ses identifiants ne changent pas.
   Lancer seul : node --test tests/engine/monde-recolte.test.mjs (ou node tests/run-tests.mjs monde-recolte).
   ========================================================================== */

import { DATA, RECOLTE } from '../../js/engine/index.js';
import { assert, test } from './aide.mjs';
import { SORTES } from '../../js/engine/monde-vegetation.js';
import { SORTES_ROCHES } from '../../js/engine/monde-roches.js';

test('le monde : chaque sorte qui se prend a sa règle, son butin existe ; le décor reste du décor', () => {
  const noms = new Set([...SORTES, ...SORTES_ROCHES].map((s) => s.nom));
  for (const [nom, r] of Object.entries(RECOLTE.SORTES)) {
    assert(noms.has(nom), nom + ' : une sorte du monde');
    for (const item of [...Object.keys(r.coup || {}), ...Object.keys(r.fin), ...Object.keys(r.chance || {})]) assert(DATA.OBJETS[item], `${nom} → ${item}`);
  }
  for (const nom of ['feuillu', 'sapin', 'bouleau', 'saule', 'pin_tordu', 'souche', 'tronc_couche', 'bois_flotte', 'ronces', 'champignons', 'fougere', 'roseaux', 'jonc', 'oyat', 'rocher', 'bloc', 'eboulis', 'coquillages', 'etoile_mer', 'algues']) assert(RECOLTE.SORTES[nom], nom + ' se prend');
  for (const nom of ['paroi', 'paroi_herbe', 'paroi_neige', 'piton', 'piton_neige', 'rocher_mer', 'epave']) assert(!RECOLTE.SORTES[nom], nom + ' reste du décor');
  // les objets nouveaux : vendables, pas rachetables
  for (const id of ['mures', 'etoile_mer', 'algues']) assert(DATA.OBJETS[id] && DATA.OBJETS[id].prix > 0 && DATA.OBJETS[id].rachetable === false, id);
});
