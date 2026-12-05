/* ==========================================================================
   Tests du moteur : les cinq paliers de la hache, de la pioche, de la houe et de la faux (docs/jeu.md § 16, F12).
   - les données : cinq paliers chacun, les recettes (des lames dès le fer), les actions des villageois ;
   - l'énergie d'un geste suit le palier ; une amélioration se fabrique sur le palier d'avant (la houe aussi) ;
   - sur l'île : la hache abat en moins de coups, du bois, des planches et la graine en plus ; la pioche brise en
     moins de coups, de la pierre, du minerai et des cristaux en plus (plus la nuit) ; la faux, sa fibre ;
   - les actions du jour d'un villageois suivent le palier de son outil.
   Lancer seul : node tests/run-tests.mjs outils-paliers.
   ========================================================================== */

import { actionCost, arriverVillageois, buildAtelier, attribuer, awakeMsAtHour, countItem, craft, craftStatus, DATA, testMaisonVillageois } from '../../js/engine/index.js';
import { actionsDuJour } from '../../js/engine/taches.js';
import { niveauOutil } from '../../js/engine/ile/niveaux-outils.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { pieceDeLaCase } from '../../js/engine/ile/scene.js';
import { casserMonde, couperMonde, faucherMonde, idObjetMonde, lireIdMonde } from '../../js/engine/monde-recolte.js';
import { reglesDeLIle } from '../../js/engine/ile/recoltes.js';
import { assert, assertEqual, atelier, boite, partie, poserPortEssai, setInv, test, tireless } from './aide.mjs';

const OUTILS = { hache: 'HACHE', pioche: 'PIOCHE', houe: 'HOUE', faux: 'FAUX' };
const METAUX = ['pierre', 'cuivre', 'fer', 'or', 'platine'];

// Une partie de l'île, tous les outils au palier `n` (1 : en pierre), sans fatigue.
function avecPaliers(n = 1) {
  const s = partie(1);
  tireless(s);
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  s.potager.houe = true;
  for (const o of Object.keys(OUTILS)) s.outils['niveau' + o.charAt(0).toUpperCase() + o.slice(1)] = n;
  return s;
}

// La première pièce de l'île de la sorte qui passe `ok` (sa règle) : son identifiant, ou null.
const memo = new Map();
function pieceDe(cle, ok) {
  if (memo.has(cle)) return memo.get(cle);
  const s = partie(1), ile = ileDeLaPartie(s), regles = reglesDeLIle();
  let id = null;
  for (let i = 0; i < ile.n * ile.n && !id; i++) {
    const p = pieceDeLaCase(ile, s.carte.graine, i);
    const lu = p && !regles[p.nom] && lireIdMonde(idObjetMonde(p.nom, p.x, p.y));
    if (lu && lu.regle && ok(p.nom, lu.regle)) id = idObjetMonde(p.nom, p.x, p.y);
  }
  memo.set(cle, id);
  return id;
}

// Frappe `id` jusqu'à ce qu'il tombe : { coups, items (de la fin) }.
function jusquauBout(s, id, geste) {
  for (let k = 1; k <= 12; k++) {
    const r = geste === 'couper' ? couperMonde(s, id) : casserMonde(s, id);
    assert(r.ok, r.error);
    if (r.fini) return { coups: k, items: r.items };
  }
  throw new Error(`${id} ne tombe pas`);
}

/* ---------- les données ---------- */

test('les données : cinq paliers par outil, leurs recettes (des lames dès le fer)', () => {
  for (const [o, cle] of Object.entries(OUTILS)) {
    assertEqual(DATA[cle].NIVEAUX.map((n) => n.nom), METAUX, o);
    const R = DATA.ATELIER.RECETTES;
    assertEqual(METAUX.slice(1).map((m, i) => [R[`${o}_${m}`].outil, R[`${o}_${m}`].niveau]), [[o, 2], [o, 3], [o, 4], [o, 5]], o);
    assertEqual(R[`${o}_cuivre`].entrees, { lingot_cuivre: 3, planche: 2 });
    assertEqual(R[`${o}_fer`].entrees, { lingot_fer: 3, lingot_cuivre: 1, lame: 1 });
    assertEqual(R[`${o}_or`].entrees, { lingot_or: 3, lingot_fer: 1, lame: 2 });
    assertEqual(R[`${o}_platine`].entrees, { lingot_platine: 3, amethyste: 2, lame: 2 });
  }
  // (la lame se fait à l'Atelier jusqu'à ce que la forge la fasse)
  assertEqual(DATA.ATELIER.RECETTES.lame.commerce, 'forge');
  assertEqual(DATA.HACHE.NIVEAUX.map((n) => n.energie), [3, 3, 2, 2, 1]);
  assertEqual(DATA.PIOCHE.NIVEAUX.map((n) => n.energie), [3, 3, 2, 2, 1]);
  assertEqual(DATA.HOUE.NIVEAUX.map((n) => [n.energie, n.fort.length]), [[5, 3], [4, 4], [3, 6], [2, 8], [1, 9]]);
  assertEqual(DATA.FAUX.NIVEAUX.map((n) => [n.energie, n.fibre, n.rayon]), [[3, 1, 16], [2, 1, 24], [2, 2, 24], [1, 2, 32], [1, 3, 40]]);
  const T = DATA.TACHES.LISTE;
  assertEqual(['bois', 'pierre', 'fauchage', 'champs'].map((t) => [T[t].PALIERS.outil, T[t].PALIERS.ACTIONS]), [
    ['hache', [6, 8, 10, 12, 15]], ['pioche', [6, 8, 10, 12, 15]], ['faux', [8, 10, 12, 15, 18]], ['houe', [12, 14, 16, 19, 22]],
  ]);
  // (le palier en pierre ne change rien : l'énergie de PERSONNAGE.COUTS, les ACTIONS de la tâche)
  const C = DATA.PERSONNAGE.COUTS;
  assertEqual([DATA.HACHE.NIVEAUX[0].energie, DATA.PIOCHE.NIVEAUX[0].energie, DATA.HOUE.NIVEAUX[0].energie, DATA.FAUX.NIVEAUX[0].energie], [C.couper, C.piocher, C.labourer, C.faucher]);
  for (const t of ['bois', 'pierre', 'fauchage', 'champs']) assertEqual(T[t].PALIERS.ACTIONS[0], T[t].ACTIONS, t);
});

/* ---------- l'énergie, les améliorations ---------- */

test('l\'énergie d\'un geste suit le palier de l\'outil', () => {
  const geste = { hache: 'couper', pioche: 'piocher', houe: 'labourer', faux: 'faucher' };
  for (const [o, a] of Object.entries(geste)) {
    const couts = [1, 2, 3, 4, 5].map((n) => actionCost(avecPaliers(n), a));
    const E = DATA[OUTILS[o]].NIVEAUX.map((n) => n.energie);
    // (le coût suit l'énergie du palier : le bonheur et l'équipement le réduisent de la même part)
    couts.forEach((c, i) => assert(Math.abs(c * E[0] - couts[0] * E[i]) <= E[0], `${o} palier ${i + 1} : ${c} (${couts[0]} × ${E[i]}/${E[0]})`));
  }
});

test('les améliorations : sur le palier d\'avant ; la houe aussi garde son niveau', () => {
  const s = atelier();
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok, 'l\'Atelier');
  tireless(s);
  setInv(s, { lingot_cuivre: 20, lingot_fer: 20, lingot_or: 20, lingot_platine: 20, amethyste: 20, lame: 20, planche: 20 });
  s.potager.houe = true;
  assertEqual(craftStatus(s, 'houe_fer').raison, 'Il te faut d\'abord la houe en cuivre.');
  for (const m of METAUX.slice(1)) assert(craft(s, `houe_${m}`).ok, `houe_${m}`);
  assertEqual([niveauOutil(s, 'houe'), s.potager.houe], [5, true]);
  assertEqual(craftStatus(s, 'hache_cuivre').raison, 'Il te faut d\'abord une hache (en pierre).');
  s.outils.hache = true;
  for (const m of METAUX.slice(1)) assert(craft(s, `hache_${m}`).ok, `hache_${m}`);
  assertEqual([niveauOutil(s, 'hache'), countItem(s, 'lame')], [5, 20 - 2 * (1 + 2 + 2)]);
});

/* ---------- sur l'île ---------- */

test('la hache sur l\'île : moins de coups, du bois et des planches à la chute, la graine garantie', () => {
  const id = pieceDe('arbre', (nom, r) => r.geste === 'couper' && r.coups === 3 && r.chance);
  assert(id, 'un arbre à trois coups de l\'île');
  const R = [1, 2, 3, 4, 5].map((n) => jusquauBout(avecPaliers(n), id, 'couper'));
  assertEqual(R.map((r) => r.coups), [3, 2, 2, 2, 1]);
  const bois = R.map((r) => r.items.bois);
  assertEqual(bois.map((b) => b - bois[0]), [0, 0, 1, 2, 2], `le bois de plus à la chute (le dernier coup : ${bois})`);
  assertEqual(R.map((r) => r.items.planche || 0), [0, 0, 0, 0, 1]);
  // (dès l'or, la graine de l'arbre tombe à tous les coups)
  const graine = (r) => Object.keys(r.items).some((k) => k !== 'bois' && k !== 'planche');
  assert(graine(R[3]) && graine(R[4]), 'la graine, garantie dès l\'or');
});

test('la pioche sur l\'île : moins de coups ; pierre, minerai et cristaux de plus (deux la nuit)', () => {
  const id = pieceDe('fer', (nom) => nom === 'gisement_fer');
  assert(id, 'un gisement de fer');
  const R = [1, 2, 3, 4, 5].map((n) => {
    const s = avecPaliers(n);
    s.awakeMs = awakeMsAtHour(10);
    return jusquauBout(s, id, 'casser');
  });
  assertEqual(R.map((r) => r.coups), [6, 5, 5, 5, 4]);
  const fer = R.map((r) => r.items.minerai_fer);
  assertEqual(fer.map((n) => n - fer[0]), [0, 0, 1, 2, 3], 'le minerai garanti');
  assertEqual(R.map((r) => r.items.quartz || 0), [0, 0, 0, 1, 1], 'un cristal de quartz, le jour');
  // (la pierre du dernier coup : une, plus une au bris dès le cuivre)
  assertEqual(R.map((r) => r.items.pierre), [1, 2, 2, 2, 2]);
  const nuit = avecPaliers(5);
  nuit.awakeMs = awakeMsAtHour(DATA.SOLEIL.FIN + 1);
  assertEqual(jusquauBout(nuit, id, 'casser').items.quartz, 2, 'la pioche en platine, la nuit : deux cristaux');
  // (un rocher sans minerai : la pierre du bris, pas de cristal)
  const roc = pieceDe('rocher', (nom) => nom === 'rocher');
  const r = jusquauBout(avecPaliers(2), roc, 'casser');
  assertEqual([r.coups, r.items.quartz || 0], [2, 0]);
});

test('la faux sur l\'île : la fibre de son palier', () => {
  const id = pieceDe('touffe', (nom, r) => r.geste === 'faucher' && r.fin && r.fin.fibre);
  assert(id, 'une touffe de l\'île');
  const fibre = [1, 2, 3, 4, 5].map((n) => { const r = faucherMonde(avecPaliers(n), id); assert(r.ok, r.error); return r.items.fibre; });
  assertEqual(fibre, [1, 1, 2, 2, 3]);
});

/* ---------- les villageois ---------- */

test('les actions du jour d\'un villageois suivent le palier de son outil', () => {
  const s = avecPaliers(1);
  poserPortEssai(s);
  boite(s, { pain: 60 });
  assert(testMaisonVillageois(s).ok, 'la maison');
  const { villageois: v } = arriverVillageois(s, { direct: true });
  const actions = (tache) => { assert(attribuer(s, v.id, tache).ok, tache); return actionsDuJour(s, v); };
  const par = (n) => {
    for (const o of Object.keys(OUTILS)) s.outils['niveau' + o.charAt(0).toUpperCase() + o.slice(1)] = n;
    return ['bois', 'pierre', 'fauchage', 'champs'].map(actions);
  };
  assertEqual([1, 2, 3, 4, 5].map(par), [[6, 6, 8, 12], [8, 8, 10, 14], [10, 10, 12, 16], [12, 12, 15, 19], [15, 15, 18, 22]]);
  // (sans la houe, les champs gardent leurs ACTIONS)
  s.potager.houe = false;
  assertEqual(actions('champs'), DATA.TACHES.LISTE.champs.ACTIONS);
});
