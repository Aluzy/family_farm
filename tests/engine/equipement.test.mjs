/* ==========================================================================
   Tests du moteur : l'équipement de la famille et le sac à provisions (fiche 11).
   - équiper et retirer : l'inventaire est juste, pas de doublon, une pièce par place, un enfant
     seulement à sa taille ; un membre qui part rend ses pièces ;
   - chaque effet s'applique, et seulement quand la pièce est portée (par le personnage principal,
     ou pour la faim d'un autre membre) ;
   - le sac : le remplir (inventaire, réfrigérateur), loin de la ferme on ne mange que lui, le sac
     vide refuse, sur la ferme rien ne change ; il périme ; les alertes ;
   - la migration v59 → v60, la réparation d'une partie ;
   - le joueur automatique, équipé, tient la route.
   Lancer seul : node --test tests/engine/equipement.test.mjs (ou node tests/run-tests.mjs equipement).
   ========================================================================== */

import { actionCost, addItem, casesMembre, choixPieces, countItem, createInitialState, DATA, economiePct, equiper, mainCharacter, marcherMembre, refusPiece, removeMember, retirerPiece, vueNuitPct, aiderMembre, jaugeMembre, botDay, craft, craftStatus } from '../../js/engine/index.js';
import { assert, assertEqual, partie, reach, setInv, test } from './aide.mjs';

const principal = (s) => mainCharacter(s).id;
const autreAdulte = (s) => s.famille.membres.find((m) => !m.enfant && m.id !== principal(s)).id;
const enfant = (s) => s.famille.membres.find((m) => m.enfant).id;

/* ---------- équiper et retirer ---------- */

test('équipement : les données (8 pièces, la lanterne-tempête comprise, deux sacs, chacune un objet fabriqué à l\'Atelier)', () => {
  const Q = DATA.EQUIPEMENT;
  assertEqual(Object.keys(Q.PIECES).length, 8);
  assertEqual(Object.keys(Q.SACS), ['sac_petit', 'sac_grand']);
  for (const id of [...Object.keys(Q.PIECES), ...Object.keys(Q.SACS)]) {
    assertEqual(DATA.OBJETS[id].categorie, 'équipement', id);
    assert(DATA.ATELIER.RECETTES[id] && DATA.ATELIER.RECETTES[id].sortie[id] === 1, `${id} : sa recette`);
  }
});

test('équipement : équiper prend la pièce de l\'inventaire, retirer l\'y rend ; une pièce par place, pas de doublon', () => {
  const s = partie(1), p = principal(s);
  setInv(s, { casque_lampe: 1, chapeau_paille: 2, bottes: 1, tablier: 1, salopette: 1 });
  assertEqual(casesMembre(s, p), [null, null, null]);
  assert(equiper(s, p, 'casque_lampe').ok);
  assertEqual([casesMembre(s, p), countItem(s, 'casque_lampe')], [['casque_lampe', null, null], 0], 'portée : plus dans l\'inventaire');
  assertEqual(equiper(s, p, 'casque_lampe').error, 'Plus de casque à lampe dans l\'inventaire.');
  assertEqual(equiper(s, p, 'chapeau_paille').ok, false, 'deux pièces de tête');
  assertEqual(refusPiece(s, p, 'chapeau_paille'), 'Tête : déjà casque à lampe.');
  assert(equiper(s, p, 'tablier', 2).ok, 'dans la case choisie');
  assertEqual(equiper(s, p, 'salopette').ok, false, 'un tablier et une salopette : le corps deux fois');
  assert(equiper(s, p, 'bottes').ok);
  assertEqual(casesMembre(s, p), ['casque_lampe', 'bottes', 'tablier']);
  assertEqual(equiper(s, p, 'chapeau_paille').error, 'Ses cases sont pleines : retire d\'abord une pièce.');
  // le choix d'une case : les pièces de l'inventaire, avec ce qui les refuse
  const choix = choixPieces(s, autreAdulte(s), 0);
  assertEqual(choix.map((c) => [c.item, c.n, c.refus]), [['chapeau_paille', 2, ''], ['salopette', 1, '']]);
  // retirer : la pièce revient, la case se vide
  assert(retirerPiece(s, p, 0).ok);
  assertEqual([casesMembre(s, p), countItem(s, 'casque_lampe')], [[null, 'bottes', 'tablier'], 1]);
  assertEqual(retirerPiece(s, p, 0).ok, false, 'une case vide');
  // un autre membre s'équipe à part : chacun ses pièces
  assert(equiper(s, autreAdulte(s), 'chapeau_paille').ok && equiper(s, p, 'chapeau_paille').ok);
  assertEqual([countItem(s, 'chapeau_paille'), casesMembre(s, autreAdulte(s))[0], casesMembre(s, p)[0]], [0, 'chapeau_paille', 'chapeau_paille']);
  // rien ne se perd ni ne se double : inventaire + porté = ce qu'il y avait
  const total = (item) => countItem(s, item) + s.famille.membres.reduce((t, m) => t + casesMembre(s, m.id).filter((x) => x === item).length, 0);
  assertEqual(['casque_lampe', 'chapeau_paille', 'bottes', 'tablier', 'salopette'].map(total), [1, 2, 1, 1, 1]);
  // un sac n'est pas une pièce
  addItem(s, 'sac_petit', 1);
  assertEqual(equiper(s, p, 'sac_petit').ok, false);
});

test('équipement : un enfant porte seulement les tailles enfant ; un membre qui part rend ses pièces', () => {
  const s = partie(1), e = enfant(s);
  setInv(s, { casque_lampe: 1, gants_travail: 1, salopette: 1, chapeau_paille: 1, bottes: 1 });
  for (const item of ['casque_lampe', 'gants_travail', 'salopette']) assertEqual(equiper(s, e, item).error, `${DATA.OBJETS[item].nom} : pas de taille enfant.`);
  assert(equiper(s, e, 'chapeau_paille').ok && equiper(s, e, 'bottes').ok);
  assert(removeMember(s, e).ok);
  assertEqual([countItem(s, 'chapeau_paille'), countItem(s, 'bottes'), s.equipement.membres[e]], [1, 1, undefined], 'ses pièces reviennent');
});

test('équipement : le casque à lampe se fabrique à l\'Atelier (au niveau du Four), se porte, éclaire ; retiré, plus rien', () => {
  const s = partie(1), p = principal(s);
  s.atelier = { construit: true, niveau: 1 };
  setInv(s, DATA.ATELIER.RECETTES.casque_lampe.entrees);
  if (s.progression.niveau < 5) assertEqual(craftStatus(s, 'casque_lampe').ok, false, 'avant le niveau du Four');
  reach(s, 'four');
  assert(craft(s, 'casque_lampe').ok);
  assertEqual([countItem(s, 'casque_lampe'), countItem(s, 'lingot_fer')], [1, 0]);
  assert(equiper(s, p, 'casque_lampe').ok);
  assertEqual(vueNuitPct(s), 150);
  assert(retirerPiece(s, p, 0).ok);
  assertEqual([vueNuitPct(s), countItem(s, 'casque_lampe')], [100, 1]);
});

/* ---------- les effets ---------- */

test('équipement : les gants, le tablier et la salopette font économiser l\'énergie du principal, seulement portés', () => {
  const s = partie(1), p = principal(s);
  setInv(s, { gants_travail: 1, tablier: 1, salopette: 1 });
  const avant = Object.fromEntries(Object.keys(DATA.PERSONNAGE.COUTS).map((a) => [a, actionCost(s, a)]));
  // portés par un autre membre : rien ne change pour le principal
  assert(equiper(s, autreAdulte(s), 'gants_travail').ok);
  assertEqual(actionCost(s, 'couper'), avant.couper);
  assert(retirerPiece(s, autreAdulte(s), 0).ok && equiper(s, p, 'gants_travail').ok);
  assertEqual([economiePct(s, 'couper'), economiePct(s, 'piocher'), economiePct(s, 'planter')], [80, 80, 100]);
  assertEqual(actionCost(s, 'couper'), Math.ceil(avant.couper * 0.8 - 1e-9));
  assertEqual(actionCost(s, 'planter'), avant.planter, 'les gants ne font rien pour planter');
  assert(equiper(s, p, 'tablier').ok);
  for (const a of ['labourer', 'planter', 'arroser', 'recolter', 'cueillir']) assertEqual(economiePct(s, a), 85, a);
  assert(retirerPiece(s, p, 1).ok && equiper(s, p, 'salopette').ok);
  for (const a of Object.keys(DATA.PERSONNAGE.COUTS)) assertEqual(economiePct(s, a), a === 'couper' || a === 'piocher' ? (80 * 92) / 100 : 92, a);
  // retirés : les coûts d'avant
  for (let k = 0; k < 3; k++) if (casesMembre(s, p)[k]) retirerPiece(s, p, k);
  for (const a of Object.keys(avant)) assertEqual(actionCost(s, a), avant[a], a);
});

test('équipement : pour un autre membre, les bottes et le tablier lui donnent moins faim', () => {
  const s = partie(1), a = autreAdulte(s);
  setInv(s, { bottes: 1, tablier: 1 });
  const F = DATA.FAMILLE.FAIM;
  marcherMembre(s, a, F.PX_PAR_POINT * 8);
  assertEqual(jaugeMembre(s.famille.membres.find((m) => m.id === a)), F.MAX - 8);
  assert(equiper(s, a, 'bottes').ok && equiper(s, a, 'tablier').ok);
  marcherMembre(s, a, F.PX_PAR_POINT * 8);
  assertEqual(jaugeMembre(s.famille.membres.find((m) => m.id === a)), F.MAX - 8 - 6, '−25 % en marchant');
  const avant = jaugeMembre(s.famille.membres.find((m) => m.id === a));
  aiderMembre(s, a, 4);
  assertEqual(jaugeMembre(s.famille.membres.find((m) => m.id === a)), avant - 3, '−25 % en aidant');
});

/* ---------- le sac à provisions ---------- */

/* ---------- la sauvegarde ---------- */

/* ---------- le joueur automatique ---------- */

test('le joueur automatique, équipé (gants, tablier), joue ses journées : moins d\'énergie, rien ne casse', () => {
  const s = partie(2), p = principal(s);
  addItem(s, 'gants_travail', 1);
  addItem(s, 'tablier', 1);
  assert(equiper(s, p, 'gants_travail').ok && equiper(s, p, 'tablier').ok);
  const coutAvant = actionCost(createInitialState(2), 'recolter');
  assert(actionCost(s, 'recolter') <= coutAvant);
  for (let j = 0; j < 4; j++) botDay(s, { eveilS: 600 }, {});
  assertEqual(casesMembre(s, p), ['gants_travail', 'tablier', null], 'toujours équipé');
  assert(Number.isFinite(s.energie) && s.day >= 5, `jour ${s.day}`);
});

/* ---------- F16 : les bottes sur l'île ---------- */

test('bottes (F16) : plus vite à pied en forêt, sur la lande et sur la plage de l\'île, pas en prairie', async () => {
  const { biomeDeLaCase, ileDeLaPartie } = await import('../../js/engine/ile/jeu.js');
  const { vitessePied } = await import('../../js/engine/equipement.js');
  const s = partie();
  const ile = ileDeLaPartie(s);
  const caseDe = (b) => { for (let t = 0; t < ile.sol.length; t++) if (biomeDeLaCase(s, t) === b) return t; return -1; };
  const p = principal(s);
  addItem(s, 'bottes', 1);
  assert(equiper(s, p, 'bottes').ok);
  for (const [b, v] of [['foret', 1.25], ['lande', 1.25], ['plage', 1.2], ['prairie', 1]]) {
    const t = caseDe(b);
    assert(t >= 0, `une case de ${b}`);
    assertEqual(vitessePied(s, biomeDeLaCase(s, t)), v, b);
  }
  assertEqual(biomeDeLaCase(s, -1), null);
});
