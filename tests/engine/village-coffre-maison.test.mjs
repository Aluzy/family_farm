/* ==========================================================================
   Le coffre de la maison d'un villageois (docs/jeu.md F23, lot C ; js/engine/coffre-maison.js) :
   - la nuit, qui a une maison et pas de coffre achète au coffre commun les planches de la recette du coffre (de sa
     bourse, au prix de l'île : les pièces au déposant), le bâtit et le pose dans sa pièce, dans un coin qui laisse le
     passage ouvert ;
   - sans planches au coffre commun, sans de quoi les payer, sans maison : rien ;
   - ce coffre est à lui : le joueur n'y dépose ni n'y reprend, ne le ramasse pas, ses gestes n'y puisent pas ;
   - la sauvegarde : un villageois parti, son coffre revient au joueur.
   Lancer seul : node tests/run-tests.mjs village-coffre-maison.
   ========================================================================== */

import { addItem, arriverVillageois, auCommun, batirCoffreMaison, caseCoffreMaison, caseLibreDansMaison, casesCouvertes, replacerCoffresMalPoses, coffresDesMaisons, countItem, deposerAuCoffre, listeCoffres, matieresCoffreMaison, prixArtisan, proprietaireCoffre, reparerPartie, reprendreBloc, reprendreDuCoffre, runNight, testMaisonVillageois } from '../../js/engine/index.js';
import { maisonDe } from '../../js/engine/villageois.js';
import { assert, assertEqual, auCommunTest, boite, partie, test, poserPortEssai } from './aide.mjs';

// L'île de test : la place et le port, une maison et son villageois, la boîte pleine.
function ile() {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 80 });
  assert(testMaisonVillageois(s).ok, 'la maison');
  const r = arriverVillageois(s, { direct: true });
  assert(r.ok, 'il arrive');
  return { s, v: r.villageois };
}

test('il achète ses planches au coffre commun, bâtit son coffre et le pose dans sa maison', () => {
  const { s, v } = ile();
  assertEqual(matieresCoffreMaison(), { planche: 6 }, 'la recette du coffre');
  v.bourse = 1000;
  assertEqual(coffresDesMaisons(s), [], 'rien au coffre commun : pas de coffre');
  auCommunTest(s, 'planche', 6);
  v.bourse = 0;
  assertEqual(coffresDesMaisons(s), [], 'sans le sou : pas de coffre');
  v.bourse = 1000;
  const pieces = s.pieces;
  assertEqual(coffresDesMaisons(s), [v.id], 'il le bâtit');
  const t = caseCoffreMaison(s, v.id), m = maisonDe(s, v);
  assert(t !== null && m.piece.cases.includes(t), 'dans sa pièce');
  assert(!m.piece.paillasses.includes(t) && !m.piece.portes.includes(t), 'ni sur son lit ni sur la porte');
  assertEqual([s.blocs[t], proprietaireCoffre(s, t)], ['coffre', v.id], 'un coffre, à lui');
  const prix = 6 * prixArtisan('planche');
  assertEqual([auCommun(s, 'planche'), 1000 - v.bourse, s.pieces - pieces], [0, prix, prix], 'les planches payées au joueur, qui les a déposées');
  assertEqual(v.avis.includes('coffre_maison'), true, 'la page le dira');
  assert(!batirCoffreMaison(s, v).ok, 'un seul coffre');
});

test('son coffre est à lui : le joueur n\'y touche pas, ses gestes n\'y puisent pas', () => {
  const { s, v } = ile();
  auCommunTest(s, 'planche', 6);
  v.bourse = 1000;
  assert(batirCoffreMaison(s, v).ok);
  const t = caseCoffreMaison(s, v.id);
  assert(!listeCoffres(s).some((k) => k.case === t) && listeCoffres(s, true).some((k) => k.case === t), 'pas parmi les coffres du joueur');
  s.coffres[t].items.pomme = [{ qty: 3, fresh: 99, origin: 'achat' }];
  assertEqual(countItem(s, 'pomme'), 0, 'ce qu\'il y range ne compte pas pour le joueur');
  addItem(s, 'tomate', 2);
  assert(/villageois/.test(deposerAuCoffre(s, t, 'tomate', 1).error), 'on n\'y dépose pas');
  assert(/villageois/.test(reprendreDuCoffre(s, t, 'pomme', 1).error), 'on n\'y reprend pas');
  assert(/villageois/.test(reprendreBloc(s, t).error), 'on ne le ramasse pas');
  assertEqual(s.blocs[t], 'coffre');
});

test('la nuit le fait ; parti de l\'île, son coffre revient au joueur', () => {
  const { s, v } = ile();
  auCommunTest(s, 'planche', 6);
  v.bourse = 1000;
  runNight(s);
  const t = caseCoffreMaison(s, v.id);
  assert(t !== null, 'bâti la nuit');
  s.villageois = s.villageois.filter((x) => x.id !== v.id);
  const u = reparerPartie(s);
  const w = u && u.coffres ? u : s;
  assertEqual(proprietaireCoffre(w, t), null, 'au joueur');
});

test('jamais sur une case couverte par un meuble (le pied d\'un lit) ; un coffre mal posé est déplacé la nuit', () => {
  const { s, v } = ile();
  const m = maisonDe(s, v);
  // une table basse (deux cases) dans la pièce : sa deuxième case n'a pas de bloc à elle
  const dans = new Set(m.piece.cases);
  const a = m.piece.cases.find((t) => s.blocs[t] === undefined && s.blocs[t + 1] === undefined && dans.has(t + 1) && !m.piece.paillasses.includes(t));
  assert(a !== undefined, 'deux cases libres côte à côte');
  s.blocs[a] = 'meuble_table_basse';
  assert(casesCouvertes(s).has(a + 1), 'la table couvre la case voisine');
  assert(caseLibreDansMaison(s, m) !== a + 1, 'pas sous la table');
  // un coffre posé là autrefois : la nuit le déplace, avec son contenu
  s.blocs[a + 1] = 'coffre';
  s.coffres = { ...(s.coffres || {}), [a + 1]: { items: { pomme: [{ qty: 2, fresh: 9, origin: 'achat' }] }, niveau: 1, a: v.id } };
  assertEqual(replacerCoffresMalPoses(s), 1, 'un coffre déplacé');
  const t = caseCoffreMaison(s, v.id);
  assert(t !== null && t !== a + 1 && !casesCouvertes(s).has(t), 'sur une case libre');
  assertEqual([s.blocs[a + 1], s.coffres[a + 1], s.coffres[t].items.pomme[0].qty], [undefined, undefined, 2], 'avec ce qu\'il gardait');
});

/* ---------- les meubles qu'il achète : posés dans sa maison ---------- */

test('les meubles qu\'il achète : posés la nuit dans sa maison, à lui ; sans place, ils attendent', async () => {
  const { meublesAPoser, meublesDesMaisons, proprietaireMeuble } = await import('../../js/engine/coffre-maison.js');
  const { s, v } = ile();
  v.affaires = { meuble_chaise: 1, meuble_chevet: 1, gants_travail: 1 };
  assertEqual(meublesAPoser(v), ['meuble_chaise', 'meuble_chevet'], 'ses meubles, pas ses vêtements');
  const m = maisonDe(s, v);
  const R = meublesDesMaisons(s);
  assertEqual(R.map((x) => x.objet).sort(), ['meuble_chaise', 'meuble_chevet'], 'posés');
  for (const x of R) {
    assert(m.piece.cases.includes(x.case) && !m.piece.paillasses.includes(x.case), 'dans sa pièce, pas sur son lit');
    assertEqual([s.blocs[x.case], proprietaireMeuble(s, x.case)], [x.objet, v.id], 'le bloc du meuble, à lui');
    assert(/villageois/.test(reprendreBloc(s, x.case).error), 'le joueur ne le reprend pas');
  }
  assertEqual([meublesAPoser(v), meublesDesMaisons(s)], [[], []], 'une fois chacun');
  // (le passage reste ouvert : sa porte touche toujours une case libre)
  const W = 300, libre = (t) => m.piece.cases.includes(t) && !s.blocs[t] && !casesCouvertes(s).has(t);
  assert(m.piece.portes.every((p) => [p - 1, p + 1, p - W, p + W].some(libre)), 'devant la porte, libre');
  // (plus de place : il attend, et ne réessaie pas chaque nuit)
  v.affaires.meuble_commode = 9;
  const avant = meublesDesMaisons(s).length;
  assert(meublesAPoser(v).length > 0 && v.sansPlace, `sans place pour tout (${avant} posées)`);
  assertEqual(meublesDesMaisons(s), [], 'la nuit suivante : il ne réessaie pas');
  // (parti de l'île : ses meubles se reprennent)
  const t = R[0].case;
  s.villageois = [];
  assertEqual(proprietaireMeuble(s, t), null, 'plus à personne');
});

test('un coffre tout fait au coffre commun : il l\'achète plutôt que ses planches', () => {
  const { s, v } = ile();
  auCommunTest(s, 'coffre', 1); auCommunTest(s, 'planche', 6);
  v.bourse = 1000;
  const pieces = s.pieces;
  assertEqual(coffresDesMaisons(s), [v.id], 'il a son coffre');
  assertEqual([auCommun(s, 'coffre'), auCommun(s, 'planche')], [0, 6], 'le coffre tout fait, pas les planches');
  assert(s.pieces > pieces, 'payé au joueur, qui l\'a déposé');
});

test('sur sa paillasse, il a besoin d\'un lit : acheté au coffre commun ou à la menuiserie, il remplace la paillasse', async () => {
  const { litsDesMaisons, meublesAPoser, proprietaireMeuble } = await import('../../js/engine/coffre-maison.js');
  const { acheterAuCommun, besoinDe } = await import('../../js/engine/bourse.js');
  const { besoinAuComptoir } = await import('../../js/engine/artisans.js');
  const { s, v } = ile();
  const t0 = v.lit;
  assertEqual(s.blocs[t0], 'paillasse', 'il dort sur une paillasse');
  assertEqual(besoinDe(v, 'meuble_lit_adulte'), false, 'pas encore vu');
  assertEqual(litsDesMaisons(s), [], 'pas de lit à installer');
  assert(v.surPaillasse, 'la nuit le note');
  assertEqual([besoinDe(v, 'meuble_lit_adulte'), besoinAuComptoir(v, 'meuble_lit_adulte', 'scierie', s.day)], [true, 'maison'], 'il a besoin d\'un lit, au coffre commun comme au comptoir');
  // (il l'achète au coffre commun)
  auCommunTest(s, 'meuble_lit_adulte', 1);
  v.bourse = 1000;
  assert(acheterAuCommun(s, v.id, 'meuble_lit_adulte').ok, 'il l\'achète');
  assertEqual(besoinDe(v, 'meuble_lit_adulte'), false, 'un seul');
  assertEqual(meublesAPoser(v), [], 'un lit ne se pose pas comme un meuble : il remplace la paillasse');
  const paillasses = countItem(s, 'paillasse');
  const R = litsDesMaisons(s);
  assertEqual(R.length, 1, 'installé');
  const t = R[0].case, m = maisonDe(s, v);
  assertEqual([s.blocs[t], v.lit, proprietaireMeuble(s, t)], ['meuble_lit_adulte', t, v.id], 'son lit, où il dort');
  assert(casesCouvertes(s).get(t0) === t || t === t0, 'à la place de la paillasse');
  assertEqual([s.blocs[t0] === 'paillasse', countItem(s, 'paillasse') - paillasses], [false, 1], 'la paillasse revient au joueur');
  assert(m && m.lits.includes(t), 'un couchage de sa maison');
  assertEqual([v.surPaillasse, besoinDe(v, 'meuble_lit_adulte')], [undefined, false], 'plus besoin de lit');
  assert(v.avis.includes('lit_neuf'), 'la page le dira');
  runNight(s);
  assertEqual(v.lit, t, 'il y dort la nuit suivante');
});

test('sans place pour son lit, il garde sa paillasse et réessaie plus tard', async () => {
  const { litsDesMaisons } = await import('../../js/engine/coffre-maison.js');
  const { s, v } = ile();
  const m = maisonDe(s, v);
  // (la pièce encombrée : de quoi remplir chaque case libre)
  for (const t of m.piece.cases) if (!s.blocs[t] && !casesCouvertes(s).has(t)) s.blocs[t] = 'meuble_chaise';
  v.affaires = { meuble_lit_adulte: 1 };
  const t0 = v.lit;
  assertEqual(litsDesMaisons(s), [], 'pas de place');
  assertEqual([s.blocs[t0], v.lit, v.surPaillasse, Number.isInteger(v.sansPlaceLit)], ['paillasse', t0, true, true], 'rien n\'a changé ; il attend');
});

/* ---------- ce qu'il garde, rangé dans son coffre, qu'il agrandit plein ---------- */

test('il range dans son coffre ce qu\'il garde ; plein, il l\'agrandit de matières achetées au coffre commun', async () => {
  const { ceQuIlGarde, rangerChezLui } = await import('../../js/engine/coffre-maison.js');
  const { DATA } = await import('../../js/engine/index.js');
  const { s, v } = ile();
  auCommunTest(s, 'planche', 6);
  v.bourse = 1000;
  assert(batirCoffreMaison(s, v).ok);
  const t = caseCoffreMaison(s, v.id);
  v.provisions = { pain: 3 };
  v.affaires = { gants_travail: 1, meuble_chaise: 1 };
  v.poses = { meuble_chaise: 1 };
  assertEqual(ceQuIlGarde(v), { pain: 3, gants_travail: 1 }, 'ses provisions, ses vêtements ; pas le meuble posé');
  assertEqual(rangerChezLui(s, v), { cases: 2, plein: false, agrandi: false });
  assertEqual(Object.keys(s.coffres[t].items).sort(), ['gants_travail', 'pain'], 'rangés dans son coffre');
  assertEqual(countItem(s, 'pain'), 0, 'à lui, pas au joueur');
  // (plus qu'il n'en tient : sans matières au coffre commun, il attend ; avec, il l'agrandit)
  const C = DATA.RANGEMENT.COFFRE, P = DATA.RANGEMENT.PILE;
  v.provisions = { pain: P * C[0] };
  assertEqual(rangerChezLui(s, v), { cases: C[0] + 1, plein: true, agrandi: false }, 'plein, rien pour l\'agrandir');
  assertEqual(s.coffres[t].niveau, 1);
  auCommunTest(s, 'planche', 10); auCommunTest(s, 'lingot_fer', 1);
  v.bourse = 0;
  assertEqual(rangerChezLui(s, v).agrandi, false, 'sans le sou : il attend');
  v.bourse = 1000;
  const pieces = s.pieces;
  assertEqual(rangerChezLui(s, v), { cases: C[0] + 1, plein: false, agrandi: true }, 'agrandi');
  assertEqual([s.coffres[t].niveau, auCommun(s, 'planche'), auCommun(s, 'lingot_fer')], [2, 0, 0], 'niveau 2, les matières prises au coffre commun');
  assert(s.pieces > pieces && v.bourse < 1000 && v.avis.includes('coffre_agrandi'), 'payées au joueur, qui les a déposées ; l\'avis');
  assert(/villageois/.test(reprendreDuCoffre(s, t, 'pain', 1).error), 'toujours à lui');
});
