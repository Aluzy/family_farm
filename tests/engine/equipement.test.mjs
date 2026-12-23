/* ==========================================================================
   Tests du moteur : l'équipement de la famille (fiche 11).
   - équiper et retirer : l'inventaire est juste, pas de doublon, une pièce par place, un enfant
     seulement à sa taille ; un membre qui part rend ses pièces ;
   - chaque effet s'applique, et seulement quand la pièce est portée (par le personnage principal,
     ou pour la faim d'un autre membre) ;
   - le sac à provisions s'en est allé (F21) : une partie qui en avait un le retrouve défait ;
   - la migration v59 → v60, la réparation d'une partie ;
   - le joueur automatique, équipé, tient la route.
   Lancer seul : node --test tests/engine/equipement.test.mjs (ou node tests/run-tests.mjs equipement).
   ========================================================================== */

import { addItem, gestesMax, casesMembre, choixPieces, countItem, DATA, equiper, mainCharacter, marcherMembre, refusPiece, removeMember, retirerPiece, vueNuitPct, aiderMembre, jaugeMembre, botDay, craft, craftStatus, reparerPartie } from '../../js/engine/index.js';
import { assert, assertEqual, CASE_COFFRE_TEST, partie, reach, setInv, test } from './aide.mjs';

const principal = (s) => mainCharacter(s).id;
const autreAdulte = (s) => s.famille.membres.find((m) => !m.enfant && m.id !== principal(s)).id;
const enfant = (s) => s.famille.membres.find((m) => m.enfant).id;

/* ---------- équiper et retirer ---------- */

test('équipement : les données (7 pièces, la lanterne-tempête comprise, chacune un objet fabriqué à l\'Atelier)', () => {
  const Q = DATA.EQUIPEMENT;
  assertEqual(Object.keys(Q.PIECES).length, 7);
  assertEqual(Q.SACS, undefined, 'plus de sac à provisions (F21)');
  for (const id of Object.keys(Q.PIECES)) {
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

test('équipement : les gants, le tablier et la salopette donnent des gestes au principal, seulement portés (F20)', () => {
  const s = partie(1), p = principal(s);
  setInv(s, { gants_travail: 1, tablier: 1, salopette: 1 });
  const outils = Object.keys(DATA.PERSONNAGE.GESTES.OUTILS);
  const avant = Object.fromEntries(outils.map((o) => [o, gestesMax(s, o)]));
  const plus = () => outils.filter((o) => gestesMax(s, o) !== avant[o]).map((o) => [o, gestesMax(s, o) - avant[o]]);
  // portés par un autre membre : rien ne change pour le principal
  assert(equiper(s, autreAdulte(s), 'gants_travail').ok);
  assertEqual(plus(), []);
  assert(retirerPiece(s, autreAdulte(s), 0).ok && equiper(s, p, 'gants_travail').ok);
  assertEqual(plus(), [['hache', 1], ['pioche', 1]], 'les gants : la hache et la pioche');
  assert(equiper(s, p, 'tablier').ok);
  assertEqual(plus(), [['houe', 1], ['arrosoir', 1], ['hache', 1], ['pioche', 1], ['cueillette', 1]], 'le tablier : la houe, l\'arrosoir, la cueillette');
  assert(retirerPiece(s, p, 1).ok && equiper(s, p, 'salopette').ok);
  for (const o of outils) assertEqual(gestesMax(s, o) - avant[o], o === 'hache' || o === 'pioche' ? 2 : 1, o);
  // retirés : les gestes d'avant
  for (let k = 0; k < 3; k++) if (casesMembre(s, p)[k]) retirerPiece(s, p, k);
  assertEqual(plus(), []);
});

test('équipement : le manteau chaud n’existe plus (l’île est tempérée)', () => {
  assert(!DATA.OBJETS.manteau_chaud && !DATA.EQUIPEMENT.PIECES.manteau_chaud, 'ni objet ni pièce');
  assert(!Object.values(DATA.EQUIPEMENT.PIECES).some((p) => p.horsFerme), 'plus d’effet loin de la maison');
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

/* ---------- le sac à provisions, retiré (F21) ---------- */

test('le sac à provisions retiré : porté, son contenu revient au sac ; chaque sac rend ses matériaux', () => {
  const s = partie(1);
  setInv(s, { sac_grand: 1 });
  s.coffres[CASE_COFFRE_TEST].items.sac_petit = [{ qty: 2, origin: 'produit' }];
  s.equipement.sac = { objet: 'sac_petit', items: { pomme: [{ qty: 3, origin: 'produit' }] } };
  const u = reparerPartie(JSON.parse(JSON.stringify(s)));
  assertEqual(
    [u.equipement.sac, countItem(u, 'sac_petit'), countItem(u, 'sac_grand'), countItem(u, 'pomme'), countItem(u, 'fibre'), countItem(u, 'laine')],
    [undefined, 0, 0, 3, 6 * 3 + 6, 3],
  );
});

test('une ancienne partie : chaque manteau chaud (au sac, au coffre, porté, au comptoir, au coffre commun) rend son tissu ; une commande de manteau est rendue', () => {
  const s = partie(3), p = principal(s);
  const tissu = countItem(s, 'tissu'), pieces = s.pieces;
  s.inventaire.manteau_chaud = [{ qty: 2, origin: 'produit' }];
  s.coffres[CASE_COFFRE_TEST].items.manteau_chaud = [{ qty: 1, origin: 'produit' }];
  s.equipement.membres[p] = [null, 'manteau_chaud', null];
  s.commerces = [{ id: 1, sorte: 'mercerie', stock: { manteau_chaud: 1, tissu: 1 }, teintes: { manteau_chaud: { rouge: 1 } }, connues: ['manteau_chaud', 'tissu'], commandes: [{ n: 1, recette: 'manteau_chaud', avance: 20 }, { n: 2, recette: 'tissu', avance: 5 }] }];
  s.commun = { ...(s.commun || {}), lots: { manteau_chaud: [{ par: 'joueur', n: 1 }] } };
  const u = reparerPartie(JSON.parse(JSON.stringify(s)));
  const c = u.commerces[0];
  assertEqual(countItem(u, 'manteau_chaud'), 0, 'plus de manteau');
  assertEqual(countItem(u, 'tissu'), tissu + 3 * 6, 'trois tissus par manteau (2 au sac, 1 au coffre, 1 porté, 1 au comptoir, 1 au coffre commun)');
  assertEqual(u.equipement.membres[p], [null, null, null], 'la place du corps libre');
  assertEqual([c.stock, c.teintes, c.connues, c.commandes.map((k) => k.recette)], [{ tissu: 1 }, {}, ['tissu'], ['tissu']], 'le comptoir et ses commandes');
  assertEqual(u.pieces, pieces + 20, 'l\'avance rendue');
  assert(!u.commun.lots.manteau_chaud, 'le coffre commun');
  const w = reparerPartie(JSON.parse(JSON.stringify(u)));
  assertEqual([countItem(w, 'tissu'), w.pieces], [countItem(u, 'tissu'), u.pieces], 'une seule fois');
});

test('une ancienne partie : la tente portée (le bivouac du récit) revient au sac ; le bivouac s\'en va', () => {
  const s = partie(3);
  const n = countItem(s, 'tente');
  s.equipement.tente = true;
  s.bivouac = { case: 0, jour: s.day };
  const u = reparerPartie(JSON.parse(JSON.stringify(s)));
  assertEqual(['tente' in u.equipement, 'bivouac' in u, countItem(u, 'tente')], [false, false, n + 1]);
  s.equipement.tente = 'oui';
  const v = reparerPartie(JSON.parse(JSON.stringify(s)));
  assertEqual(['tente' in v.equipement, countItem(v, 'tente')], [false, n], 'une valeur autre que vrai ne rend rien');
});

/* ---------- la sauvegarde ---------- */

/* ---------- le joueur automatique ---------- */

test('le joueur automatique, équipé (gants, tablier), joue ses journées : des gestes de plus, rien ne casse', () => {
  const s = partie(2), p = principal(s);
  const hache = gestesMax(s, 'hache');
  addItem(s, 'gants_travail', 1);
  addItem(s, 'tablier', 1);
  assert(equiper(s, p, 'gants_travail').ok && equiper(s, p, 'tablier').ok);
  assertEqual(gestesMax(s, 'hache') - hache, 1, 'les gants : un geste de hache');
  for (let j = 0; j < 4; j++) botDay(s, { eveilS: 600 }, {});
  assertEqual(casesMembre(s, p), ['gants_travail', 'tablier', null], 'toujours équipé');
  assert(s.day >= 5, `jour ${s.day}`);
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
