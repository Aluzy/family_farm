/*
   Un comptoir dans son local n'ouvre que la fenêtre de son commerce (js/engine/artisans.js localDuComptoir,
   commerceDuComptoir ; js/ui/stage.js « stage-open ») : un local complet qu'aucun artisan ne tient est reconnu par sa
   sorte, sans commerce ; jamais celui d'un autre commerce, ni le dernier vu.
*/
import { arriverVillageois, attribuer, commerceDuComptoir, DATA, donnerOutil, localDuComptoir, ouvrirCommerce, runNight, testMaisonVillageois } from '../../js/engine/index.js';
import { ajouterAmitie } from '../../js/engine/amitie.js';
import { testLocalCommerce } from '../../js/engine/testmode.js';
import { assert, assertEqual, boite, partie, poserPortEssai, test } from './aide.mjs';

const AR = DATA.ARTISANS;

test('un comptoir dans un local sans artisan : sa sorte, sans commerce ; celui d\'un commerce ouvert : le sien', () => {
  const s = partie(3);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  for (let k = 0; k < 2; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const v = arriverVillageois(s, { direct: true }).villageois;
  arriverVillageois(s, { direct: true });
  // deux locaux complets : une forge et une boulangerie
  const forge = testLocalCommerce(s, 'forge', true), boul = testLocalCommerce(s, 'boulangerie', true);
  assert(forge.ok && boul.ok, 'les deux locaux');
  // aucun artisan : chaque comptoir est reconnu par son local, sans commerce
  assertEqual([localDuComptoir(s, forge.comptoir).sorte, localDuComptoir(s, forge.comptoir).commerce], ['forge', null]);
  assertEqual([localDuComptoir(s, boul.comptoir).sorte, localDuComptoir(s, boul.comptoir).commerce], ['boulangerie', null]);
  assertEqual(commerceDuComptoir(s, boul.comptoir), null);
  // la forge ouverte : son comptoir est le sien ; celui de la boulangerie, toujours sans commerce (pas la forge)
  assert(donnerOutil(s, v.id, 'pioche').ok && attribuer(s, v.id, 'pierre').ok, 'à la pierre');
  v.pratique = { pierre: AR.JOURS };
  runNight(s);
  ajouterAmitie(s, v.id, DATA.AMITIE.ECHELLE.PALIERS[AR.AMITIE]);
  const r = ouvrirCommerce(s, v.id, 'forge');
  assert(r.ok, r.error);
  assertEqual(commerceDuComptoir(s, forge.comptoir).id, r.commerce.id);
  assertEqual(localDuComptoir(s, forge.comptoir).commerce.id, r.commerce.id);
  assertEqual(commerceDuComptoir(s, boul.comptoir), null, 'le comptoir de la boulangerie n\'ouvre pas la forge');
  assertEqual([localDuComptoir(s, boul.comptoir).sorte, localDuComptoir(s, boul.comptoir).commerce], ['boulangerie', null]);
  // un comptoir hors de tout local : aucun
  assertEqual(localDuComptoir(s, forge.enseigne), null);
});
