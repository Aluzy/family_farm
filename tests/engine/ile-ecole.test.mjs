/* ==========================================================================
   Tests du moteur : l'école (js/engine/ile/ecole.js ; docs/jeu.md 9.6). Son tableau noir envoie un villageois se
   former : la bourse du village paie (prix × le niveau visé), il passe le lendemain à l'école sans travailler et gagne
   un niveau le soir ; jusqu'au niveau niveauMax ; une attente entre deux formations.
   Lancer seul : node tests/engine/ile-ecole.test.mjs
   ========================================================================== */

import { comptesVillage, economie } from '../../js/engine/ile/economie.js';
import { niveauCompetence } from '../../js/engine/competences.js';
import {
  arriverVillageois,
  attribuer,
  DATA,
  donnerOutil,
  envoyerEnFormation,
  executerCommande,
  formationsPour,
  quiFaitQuoi,
  refusFormation,
  runNight,
  testMaisonVillageois,
  travailleAujourdhui,
} from '../../js/engine/index.js';
import { assert, assertEqual, boite, partie, poserPortEssai, test } from './aide.mjs';

const FO = DATA.ILE.PROJETS.ecole.formation;

// Une île avec un villageois au bois (sa hache), l'école bâtie et `bourse` pièces au village. → { s, v }.
function ile(bourse = 1000, ecole = true) {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  assert(testMaisonVillageois(s).ok, 'la maison');
  const v = arriverVillageois(s, { direct: true }).villageois;
  assert(donnerOutil(s, v.id, 'hache').ok && attribuer(s, v.id, 'bois').ok, 'au bois');
  const e = economie(s);
  e.bourse = bourse;
  if (ecole) e.faits = [...(e.faits || []), { sorte: 'mairie', jour: 1 }, { sorte: 'ecole', jour: 1 }];
  return { s, v };
}

test("l'école : les réglages, et rien tant qu'elle n'est pas bâtie", () => {
  assertEqual([FO.prix, FO.niveauMax, FO.attente], [100, 5, 7], 'les réglages proposés');
  const { s, v } = ile(1000, false);
  assertEqual(refusFormation(s, v.id, 'bucheronnage'), "L'école n'est pas encore bâtie.");
  assert(!envoyerEnFormation(s, v.id, 'bucheronnage').ok, 'refusé');
});

test("envoyé se former : la bourse paie, il passe demain à l'école sans travailler, il gagne un niveau le soir", () => {
  const { s, v } = ile(1000);
  assertEqual(niveauCompetence(v, 'bucheronnage'), 1);
  const r = executerCommande(s, { type: 'ecole.former', args: { id: v.id, competence: 'bucheronnage' } });
  assert(r.ok, r.error || '');
  assertEqual([economie(s).bourse, r.prix, r.jour], [800, 200, s.day + 1], '100 × le niveau 2, payé tout de suite');
  assertEqual(comptesVillage(s).aujourdhui.formations, -200, 'aux comptes');
  assert(/déjà/.test(refusFormation(s, v.id, 'peche')), 'une formation à la fois');
  runNight(s);
  assert(!travailleAujourdhui(s, v), "à l'école : pas au travail");
  assertEqual(quiFaitQuoi(s).find((q) => q.id === v.id).etat, 'ecole');
  assertEqual(niveauCompetence(v, 'bucheronnage'), 1, 'pas encore le niveau');
  runNight(s);
  assertEqual(niveauCompetence(v, 'bucheronnage'), 2, 'le niveau, le soir');
  assert(travailleAujourdhui(s, v), 'il reprend le travail');
  assert(/retourner le jour/.test(refusFormation(s, v.id, 'peche')), "l'attente");
  s.day += FO.attente;
  assertEqual(refusFormation(s, v.id, 'peche'), null, "l'attente passée");
});

test("l'école : la bourse doit avoir la somme ; au-delà du niveau 5, on apprend en pratiquant", () => {
  const { s, v } = ile(150);
  const F = formationsPour(s, v.id);
  assertEqual(F.length, Object.keys(DATA.COMPETENCES.LISTE).length, 'une ligne par compétence');
  assert(/n'a que 150/.test(F.find((x) => x.id === 'peche').refus), 'pas la somme');
  v.competences = { pts: { peche: DATA.COMPETENCES.SEUILS[FO.niveauMax - 1] }, suites: {} };
  economie(s).bourse = 5000;
  assert(/au-delà du niveau 5/.test(refusFormation(s, v.id, 'peche')), 'le plafond');
  assertEqual(economie(s).bourse, 5000, 'rien payé');
});
