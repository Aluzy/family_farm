// Les chaînes de production (js/engine/chaines.js) : un entonnoir, un réservoir (facultatif), des
// outils et des convoyeurs posés à la suite ; la suite des outils fait la recette, le courant les
// fait tourner, les produits tombent en tas au bout.
import { absenceParTranches, addItem, BOUT, buildAtelier, chaineDe, chaines, COURANT, chainesSansCarte, countItem, craft, DATA, etatChaine, farmTerrain, morceauxDe, poserBloc, ramasserMorceau, recetteDesOutils, reprendreBloc, startRecipe, TAS_PLACES, testFarmMap, testFillBatteries, testSetLevel, verserChaine, diagnosticChaine, piecesCloses, blocAt, poseStatus, testBatir, serrePlaces } from '../../js/engine/index.js';
import { assert, assertEqual, garden, runFor, setInv, test, tireless } from './aide.mjs';

const C = DATA.CHAINES;

// Une ferme générée, l'Atelier construit, les chaînes débloquées, les batteries pleines.
function usine(graine) {
  const s = garden();
  tireless(s);
  testFarmMap(s, graine);
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok);
  testSetLevel(s, 10);
  testFillBatteries(s);
  return s;
}

// Une rangée d'herbe libre de `w` cases (et une rangée libre au-dessus et au-dessous) : la case
// de son début.
function rangee(s, w) {
  const T = farmTerrain(s), W = T.LARGEUR;
  for (let r = 5; r < T.HAUTEUR - 5; r++) {
    for (let c = 4; c < W - w - 4; c++) {
      let ok = true;
      for (let dr = -1; dr <= 1 && ok; dr++) {
        for (let dc = 0; dc < w && ok; dc++) {
          const t = (r + dr) * W + c + dc;
          ok = T.LIGNES[r + dr][c + dc] === '#' && !s.potager.parcelles.some((p) => p.case === t) && !(T.HERBES && T.HERBES[t]);
        }
      }
      if (ok) return r * W + c;
    }
  }
  return null;
}

// Comme rangee, sans bloc déjà posé sur ces cases ni autour.
function rangeeLibre(s, w) {
  const T = farmTerrain(s), W = T.LARGEUR;
  for (let r = 5; r < T.HAUTEUR - 5; r++) {
    for (let c = 4; c < W - w - 4; c++) {
      let ok = true;
      for (let dr = -1; dr <= 1 && ok; dr++) {
        for (let dc = -1; dc <= w && ok; dc++) {
          const t = (r + dr) * W + c + dc;
          ok = T.LIGNES[r + dr][c + dc] === '#' && !(s.blocs || {})[t] && !s.potager.parcelles.some((p) => p.case === t) && !(T.HERBES && T.HERBES[t]);
        }
      }
      if (ok) return r * W + c;
    }
  }
  return null;
}

// Pose `sortes` à la suite, depuis la case `t` (les blocs dans l'inventaire d'abord).
function poser(s, t, sortes) {
  sortes.forEach((sorte, k) => {
    addItem(s, sorte, 1);
    const r = poserBloc(s, sorte, t + k);
    assert(r.ok, `poser ${sorte} : ${r.error}`);
  });
}

test('chaînes : les données (outils, recettes, une suite par recette, les plats retirés de la cuisine)', () => {
  assertEqual(Object.keys(C.OUTILS), ['pressoir', 'centrifugeuse', 'mixeur', 'chaudron', 'tonneau', 'ensacheuse']);
  assertEqual(C.RECETTES.huile, ['pressoir']);
  assertEqual(C.RECETTES.jus_fruits, ['mixeur', 'pressoir']);
  assertEqual(C.RECETTES.fromage_frais, ['centrifugeuse', 'pressoir']);
  for (const id of Object.keys(C.RECETTES)) {
    assertEqual(DATA.RECETTES[id].station, 'chaine', id);
    assertEqual(recetteDesOutils(C.RECETTES[id]), id, `${id} : sa suite d'outils`);
  }
  assertEqual(recetteDesOutils(['pressoir', 'mixeur']), null, 'l\'ordre compte');
  assertEqual(DATA.RECETTES.farine.station, 'moulin', 'la farine reste au Moulin');
  assertEqual([DATA.OBJETS.jus_fruits.nom, DATA.OBJETS.jus_fruits.plat], ['Jus de fruits', true]);
  assertEqual(TAS_PLACES.length, C.TAS);
});

test('chaînes : l\'Atelier fabrique les blocs une fois les chaînes débloquées', () => {
  const s = usine('fab');
  setInv(s, { planche: 40, lingot_fer: 40, lingot_cuivre: 10, pierre: 10 });
  for (const b of ['reservoir', 'pressoir', 'centrifugeuse', 'mixeur', 'chaudron', 'tonneau', 'ensacheuse']) {
    assert(craft(s, b).ok, `l'Atelier fabrique : ${b}`);
    assertEqual(countItem(s, b), 1, b);
  }
});

test('chaîne d\'huile : entonnoir, presse, convoyeur ; 3 graines jetées, une huile au bout, avec le courant', () => {
  const s = usine('huile');
  const t = rangee(s, 5);
  poser(s, t, ['entonnoir', 'pressoir']);
  assertEqual(etatChaine(s, t).ok, false);
  assertEqual(verserChaine(s, t).error, 'Pose au moins un convoyeur juste à droite du dernier outil : le produit en sort.');
  poser(s, t + 2, ['convoyeur']);
  const c = etatChaine(s, t);
  assertEqual([c.ok, c.recette, c.reservoir, c.outils, c.convoyeurs, c.bout, c.capacite], [true, 'huile', null, [t + 1], [t + 2], t + 3, 3]);
  assertEqual([chaineDe(s, t + 1).case, chaineDe(s, t + 2).case, chaineDe(s, t + 3)], [t, t, null]);
  assertEqual(chaines(s).length, 1);
  // sans graines : le jeu dit ce qu'il faut
  setInv(s, {});
  assertEqual(verserChaine(s, t).error, 'Il faut 3 graines de tournesol pour : huile de tournesol.');
  // sans réservoir : de quoi faire une fois la recette
  setInv(s, { graine_tournesol: 7 });
  const v = verserChaine(s, t + 2);
  assertEqual([v.ok, v.versees, v.stock, countItem(s, 'graine_tournesol')], [true, { graine_tournesol: 3 }, { graine_tournesol: 3 }, 4]);
  assertEqual(verserChaine(s, t).ok, false, 'elle a déjà de quoi faire');
  // elle tourne la durée de sa presse, sur le courant des batteries
  const charge = s.batteries[0].chargeMwh, secondes = C.OUTILS.pressoir.secondes;
  runFor(s, secondes - 1);
  assertEqual([countItem(s, 'huile'), morceauxDe(s, 'ferme').length, etatChaine(s, t).enStock], [0, 0, 0], 'les graines sont dans la presse');
  runFor(s, 1.4);
  const m = morceauxDe(s, 'ferme');
  assertEqual([m.length, m[0].item, m[0].image], [1, 'huile', 'huile'], 'une huile tombe au bout du convoyeur');
  assert(s.batteries[0].chargeMwh < charge, 'elle a tiré du courant');
  assertEqual(etatChaine(s, t).tas, 1);
  assertEqual([ramasserMorceau(s, m[0].n).ok, countItem(s, 'huile')], [true, 1]);
  // sans courant : elle attend
  verserChaine(s, t);
  for (const b of s.batteries) b.chargeMwh = 0;
  s.panneaux.forEach((p) => { p.allume = false; });
  runFor(s, secondes * 2);
  assertEqual([morceauxDe(s, 'ferme').length, !!s.chaines[t].cycle], [0, true], 'pas de courant : rien ne sort');
  testFillBatteries(s);
  runFor(s, secondes + 1);
  assertEqual(morceauxDe(s, 'ferme').length, 1, 'le courant revenu, elle finit');
});

test('chaînes : seules elles demandent le courant, il faut le panneau solaire ET la batterie posés', () => {
  const s = usine('huile');
  const t = rangee(s, 5);
  poser(s, t, ['entonnoir', 'pressoir', 'convoyeur']);
  assertEqual(etatChaine(s, t).ok, true);
  const P = s.panneaux[0], B = s.batteries[0];
  for (const [p, b] of [[false, true], [true, false], [false, false]]) {
    P.achete = p;
    B.achete = b;
    const c = etatChaine(s, t);
    assertEqual([c.ok, c.raison], [false, COURANT], `panneau ${p}, batterie ${b}`);
    assertEqual(diagnosticChaine(s, t).etapes.find((e) => e.id === 'courant').ok, false);
  }
  P.achete = true;
  B.achete = true;
  assertEqual([etatChaine(s, t).ok, diagnosticChaine(s, t).ok], [true, true]);
});

test('chaîne de jus avec un réservoir : elle travaille tant qu\'il reste des fruits, les jus s\'entassent au bout', () => {
  const s = usine('jus');
  const t = rangee(s, 7);
  poser(s, t, ['entonnoir', 'reservoir', 'mixeur', 'pressoir', 'convoyeur']);
  const c = etatChaine(s, t);
  assertEqual([c.recette, c.reservoir, c.capacite, c.secondes], ['jus_fruits', t + 1, C.RESERVOIR, C.OUTILS.mixeur.secondes + C.OUTILS.pressoir.secondes]);
  // une seule sorte de fruit par jus : celle dont il y a le plus
  setInv(s, { pomme: 10, poire: 2 });
  assertEqual(verserChaine(s, t).versees, { pomme: 10 });
  assertEqual(countItem(s, 'poire'), 2);
  runFor(s, c.secondes * 3 + 2);
  const tas = morceauxDe(s, 'ferme');
  assertEqual([tas.length, etatChaine(s, t).enStock], [3, 1], '3 jus, une pomme reste dans le réservoir');
  assertEqual(new Set(tas.map((m) => `${m.x},${m.y}`)).size, 3, 'en tas : chacun à sa place, pas l\'un sur l\'autre');
  // reprendre le réservoir : ce qu'il gardait revient
  assertEqual(reprendreBloc(s, t + 1).ok, true);
  assertEqual([countItem(s, 'pomme'), s.chaines[t]], [1, undefined]);
});

test('chaînes : des outils qui ne vont pas ensemble, une recette à débloquer, la case du bout', () => {
  const s = usine('refus');
  const t = rangee(s, 6);
  poser(s, t, ['entonnoir', 'pressoir', 'mixeur', 'convoyeur']);
  assertEqual(etatChaine(s, t).raison, 'Ces outils ne vont pas ensemble : presse, puis mixeur ne font rien.');
  assertEqual(reprendreBloc(s, t + 1).ok && reprendreBloc(s, t + 2).ok, true);
  poser(s, t + 1, ['centrifugeuse', 'pressoir']);   // (le convoyeur est resté en t + 3)
  assertEqual(etatChaine(s, t).recette, 'fromage_frais');
  // le fromage frais est libre (F2, docs/jeu.md § 16) : plus de Laiterie à débloquer
  assertEqual(etatChaine(s, t).ok, true);
  // la case au bout doit rester libre
  poser(s, t + 5, ['mur_pierre']);
  assertEqual(etatChaine(s, t).ok, true, 'le mur n\'est pas au bout');
  poser(s, t + 4, ['convoyeur']);
  assertEqual(etatChaine(s, t).raison, BOUT);
});

test('chaînes : le diagnostic dit ce qui va et ce qui manque, bloc par bloc', () => {
  const s = usine(7);
  const t = rangee(s, 8);
  const ok = (d) => Object.fromEntries(d.etapes.map((e) => [e.id, e.ok]));
  // un mixeur et une presse seuls : il manque l'entonnoir (à gauche) et un convoyeur (après la presse)
  poser(s, t + 1, ['mixeur', 'pressoir']);
  let d = diagnosticChaine(s, t + 2);
  assertEqual(d.rangee.map((c) => c.manque || c.sorte), ['entonnoir', 'mixeur', 'pressoir', 'convoyeur']);
  assertEqual([ok(d).entonnoir, ok(d).outils, ok(d).convoyeur, d.ok, d.recette, d.whParS], [false, true, false, false, 'jus_fruits', 35]);
  assert(d.etapes.find((e) => e.id === 'convoyeur').texte.includes('(presse)'));
  // l'entonnoir, puis le convoyeur : prête (comme etatChaine), la case du bout libre
  poser(s, t, ['entonnoir']);
  poser(s, t + 3, ['convoyeur']);
  d = diagnosticChaine(s, t + 3);
  assertEqual([d.ok, d.bout.case, d.bout.libre, etatChaine(s, t).ok], [true, t + 4, true, true]);
  assertEqual(d.etapes.every((e) => e.ok), true);
  // la case du bout prise : à corriger
  poser(s, t + 4, ['mur_pierre']);
  d = diagnosticChaine(s, t);
  assertEqual([d.ok, d.bout.libre, ok(d).bout], [false, false, false]);
  // des outils qui ne vont pas ensemble ; un bloc qui n'est pas d'une chaîne : null
  const u = rangeeLibre(s, 6);
  poser(s, u, ['entonnoir', 'tonneau', 'mixeur', 'convoyeur']);
  d = diagnosticChaine(s, u + 1);
  assertEqual([ok(d).outils, d.recette, d.ok], [false, null, false]);
  assertEqual(diagnosticChaine(s, t + 4), null);
  // un convoyeur avant l'outil : l'ordre
  const v = rangeeLibre(s, 6);
  poser(s, v, ['entonnoir', 'convoyeur', 'pressoir']);
  d = diagnosticChaine(s, v);
  assertEqual([ok(d).ordre, d.ok], [false, false]);
});

test('chaînes : elles se posent dans une pièce (la maison, une pièce à elles), pas dans un bâtiment', () => {
  const s = usine(7);
  assert(testBatir(s, 'foyer').ok);
  // une rangée de 5 cases libres dans la maison (4 blocs, puis le bout)
  const W = farmTerrain(s).LARGEUR, p = piecesCloses(s)[0], dedans = new Set(p.cases);
  const t = p.cases.find((c) => [0, 1, 2, 3, 4].every((k) => dedans.has(c + k) && !blocAt(s, c + k) && Math.floor((c + k) / W) === Math.floor(c / W)));
  assert(t !== undefined, 'une rangée libre dans la maison');
  for (const o of ['reservoir', 'pressoir']) assertEqual(DATA.ATELIER.BLOCS[o].dehors, undefined, `${o} : plus seulement dehors`);
  poser(s, t, ['entonnoir', 'reservoir', 'pressoir', 'convoyeur']);
  const c = etatChaine(s, t);
  assertEqual([c.ok, c.recette, c.bout], [true, 'huile', t + 4]);
  // 3 graines jetées : une huile au bout, dans la maison
  setInv(s, { graine_tournesol: 3 });
  assert(verserChaine(s, t).ok);
  runFor(s, C.OUTILS.pressoir.secondes + 2);
  assertEqual(morceauxDe(s, 'ferme').filter((m) => m.item === 'huile').length, 1);
  // dans la Serre : refusé (elle n'y prend que son bloc)
  assert(testBatir(s, 'serre').ok);
  const serre = serrePlaces(s)[0];
  s.serre.parcelles = s.serre.parcelles.filter((q) => q.case !== serre);   // (sa case rebouchée)
  addItem(s, 'pressoir', 1);
  const r = poseStatus(s, 'pressoir', serre);
  assertEqual(r.ok, false);
  assert(/Serre/.test(r.raison), r.raison);
});

test('chaînes : la cuisine ne fait plus ces recettes ; le joueur automatique les fait sans carte', () => {
  const s = usine('cuisine');
  setInv(s, { graine_tournesol: 7 });
  assertEqual(startRecipe(s, 'huile').ok, false);
  assertEqual(chainesSansCarte(s, ['huile']), 2);
  assertEqual([countItem(s, 'huile'), countItem(s, 'graine_tournesol')], [2, 1]);
});

test('chaînes : elles travaillent pendant une absence comme si tout était rejoué à chaque pas (js/engine/energy.js, repos)', () => {
  const s = usine('huile-absence');
  const t = rangeeLibre(s, 5);
  poser(s, t, ['entonnoir', 'pressoir', 'convoyeur']);
  setInv(s, { graine_tournesol: 3 });
  assert(verserChaine(s, t).ok);
  s.panneaux.forEach((p) => { p.allume = true; });
  const texte = (v) => JSON.stringify(v), jouer = (o) => {
    const p = JSON.parse(texte(s)), a = absenceParTranches(p, 3600, o);
    a.avancer();
    return [texte(a.bilan()), texte(p), morceauxDe(p, 'ferme').length];
  };
  const [bilan, partie, tas] = jouer(), [bilan0, partie0] = jouer({ sansRepos: true });
  assertEqual(tas, 1, 'une huile au bout');
  assertEqual(bilan, bilan0, 'le même bilan');
  assert(partie === partie0, 'la même partie, octet pour octet');
});
