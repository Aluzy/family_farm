/* ==========================================================================
   Tests du moteur : la pêche sur l'île (outils.js castLine ; docs/jeu.md § 16, F11) : les niveaux de la canne (son
   énergie, ses prises par jour, sa touche au moins), les poissons de chaque niveau au lac et en mer, les améliorations
   à l'Atelier ; la limite par jour. (Les coins de pêche et les eaux du grand monde d'avant l'île sont retirés.)
   Lancer seul : node --test tests/engine/peche-faune.test.mjs (ou node tests/run-tests.mjs peche-faune).
   ========================================================================== */

import { actionCost, addItem, buildAtelier, castLine, craft, craftStatus, DATA, fishLeft, STATE_VERSION } from '../../js/engine/index.js';
import { niveauOutil } from '../../js/engine/ile/niveaux-outils.js';
import { prisesDuNiveau } from '../../js/engine/outils.js';
import { assert, assertEqual, atelier, garden, setInv, sleepOnce, test, tireless } from './aide.mjs';

const C = DATA.CANNE;
const avecCanne = (niveau = 1) => {
  const s = garden();
  s.outils = { canne: true, choisi: 'canne', niveauCanne: niveau };
  for (const m of s.famille.membres) m.bonheur = 0;   // (le bonheur baisse le coût : ici, le coût du niveau tel quel)
  tireless(s);
  return s;
};

test('F11 : les données de la canne (4 niveaux, les 9 poissons, deux eaux)', () => {
  assertEqual(C.NIVEAUX.map((n) => [n.nom, n.prisesJour, n.toucheMin]), [['bois', 0, 0], ['cuivre', 2, 0], ['fer', 4, 85], ['or', 6, 100]]);
  assertEqual(Object.keys(C.PRISES), ['lac', 'mer']);
  assertEqual(Object.keys(C.POISSONS).sort(), ['anchois', 'bar', 'brochet', 'dorade', 'goujon', 'omble', 'sardine', 'saumon', 'truite']);
  for (const p of Object.keys(C.POISSONS)) assert(Object.values(C.PRISES).some((e) => p in e), `${p} se pêche quelque part`);
  assertEqual(Object.keys(prisesDuNiveau('lac', 1)), ['goujon', 'truite']);
  assertEqual(Object.keys(prisesDuNiveau('mer', 2)), ['anchois', 'sardine', 'dorade']);
  assertEqual(Object.keys(prisesDuNiveau('lac', 4)), ['goujon', 'truite', 'brochet', 'omble', 'saumon']);
});

test('F11 : chaque niveau ajoute des prises par jour ; un lancer, un geste de canne', () => {
  for (let n = 1; n <= C.NIVEAUX.length; n++) {
    const s = avecCanne(n);
    assertEqual(niveauOutil(s, 'canne'), n);
    assertEqual(actionCost(s, 'pecher'), 1, `niveau ${n} : un geste`);
    assertEqual(fishLeft(s, 'lac'), C.JOUR.lac + C.NIVEAUX[n - 1].prisesJour, `niveau ${n} : prises au lac`);
    assertEqual(fishLeft(s, 'mer'), C.JOUR.mer + C.NIVEAUX[n - 1].prisesJour, `niveau ${n} : prises en mer`);
  }
});

test('F11 : la canne en or ne revient jamais bredouille et prend le saumon ; la canne en bois, jamais', () => {
  const or = avecCanne(4);
  const vus = new Set();
  let lancers = 0;
  while (fishLeft(or, 'lac') > 0 && lancers < 100) {
    tireless(or);
    const r = castLine(or, 'lac');
    lancers++;
    assert(r.ok && r.poisson, 'un poisson à chaque lancer');
    vus.add(r.poisson);
  }
  assertEqual(lancers, C.JOUR.lac + C.NIVEAUX[3].prisesJour);
  let saumon = false;
  const bois = avecCanne(1);
  for (let k = 0; k < 300; k++) {
    bois.day = k;
    tireless(bois);
    const r = castLine(bois, k % 2 ? 'lac' : 'mer');
    if (r.poisson && C.POISSONS[r.poisson] > 1) saumon = true;
  }
  assertEqual(saumon, false, 'rien au-dessus du premier niveau à la canne en bois');
  const sur = avecCanne(4);
  for (let k = 0; k < 300 && !vus.has('saumon'); k++) {
    sur.day = k;
    tireless(sur);
    const r = castLine(sur, 'mer');
    if (r.poisson) vus.add(r.poisson);
  }
  assert(vus.has('saumon'), 'le saumon sort à la canne en or');
});

test('F11 : la canne en fer prend un poisson à 85 % des lancers au moins', () => {
  const s = avecCanne(3);
  let lancers = 0, prises = 0;
  for (let k = 0; k < 400; k++) {
    s.day = k;
    tireless(s);
    const r = castLine(s, 'lac');
    lancers++;
    if (r.poisson) prises++;
  }
  assert(prises / lancers > 0.78, `${prises} prises sur ${lancers}`);
});

test('F11 : l\'Atelier améliore la canne, niveau après niveau (des cordes, pas du fil)', () => {
  const s = atelier();
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok);
  tireless(s);
  s.outils = { ...(s.outils || {}), canne: true };
  setInv(s, { lingot_cuivre: 10, lingot_fer: 10, lingot_or: 10, planche: 10, corde: 10 });
  assertEqual(craftStatus(s, 'canne_fer').raison, 'Il te faut d\'abord la canne à pêche en cuivre.');
  assert(craft(s, 'canne_cuivre').ok);
  assertEqual(niveauOutil(s, 'canne'), 2);
  assertEqual(craftStatus(s, 'canne_cuivre').raison, 'Tu as déjà la canne à pêche en cuivre.');
  assert(craft(s, 'canne_fer').ok && craft(s, 'canne_or').ok);
  assertEqual(niveauOutil(s, 'canne'), 4);
  for (const id of ['canne_cuivre', 'canne_fer', 'canne_or']) assert(!('fil' in DATA.ATELIER.RECETTES[id].entrees), id);
});

test('la pêche : la limite par jour, les eaux comptées à part, le lendemain ça repart', () => {
  const s = avecCanne(1);
  for (let i = 0; i < 400 && fishLeft(s, 'lac') > 0; i++) assert(castLine(s, 'lac').ok);
  assertEqual(fishLeft(s, 'lac'), 0);
  assert(castLine(s, 'lac').error.includes('dans les lacs'), 'le message du lac');
  assertEqual(fishLeft(s, 'mer'), C.JOUR.mer, 'la mer se compte à part');
  assertEqual(castLine(s, 'mer', 'peche_3').coin, null, 'plus de coins de pêche');
  sleepOnce(s);
  assertEqual(fishLeft(s, 'lac'), C.JOUR.lac, 'le lendemain');
  // (la sauvegarde ne change pas de forme : state.outils.peche, { jour, prises })
  assert(Number.isInteger(STATE_VERSION));
});
