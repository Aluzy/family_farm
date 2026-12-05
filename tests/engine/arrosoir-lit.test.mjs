/* ==========================================================================
   Tests : l'arrosoir (sa jauge, le remplir au puits, ses niveaux, le geste ; docs/jeu.md § 16, F5, F7, F8) et choisir
   son lit (fiche 17).
   - le moteur : la jauge de l'arrosoir baisse d'une charge par parcelle arrosée et remonte au puits ; il ne se remplit
     que sur la case d'un puits posé (remplirArrosoir(state, casePuits)) ; ses niveaux (l'Atelier), la forme d'un
     geste et son énergie ; une vieille partie (la cruche de l'inventaire) le retrouve ;
   - le lit choisi (choisirLit) devient le premier couchage, celui du personnage principal ; le
     membre qui l'avait prend l'ancien lit du personnage ; le choix se sauvegarde (v60 → v61) ;
   - la carte (js/fermier.js, js/carte/ferme/puits.js, chantier.js litAt), chargée dans une fenêtre
     d'essai sans Phaser (comme tests/engine/famille-visible.test.mjs) : le personnage marche
     jusqu'au puits par un vrai chemin (par la porte, sans traverser de mur), puise, et alors
     seulement le jeu remplit l'arrosoir ; un puits enfermé ou trop loin : il ne bouge pas.
   Lancer seul : node --test tests/engine/arrosoir-lit.test.mjs (ou node tests/run-tests.mjs arrosoir-lit).
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { assert, assertEqual, garden, partie, setInv, test, tireless } from './aide.mjs';
import { actionCost, arroserGeste, arrosoirARemplir, blocAt, buildAtelier, caseLibreFoyer, chargesArrosoir, choisirLit, couchages, craft, craftStatus, DATA, dormeurDuLit, farmTerrain, jaugeArrosoir, litDuPrincipal, mainCharacter, nuitSansCouchage, parcellesDuGeste, plant, poserBloc, puitsCases, reparerPartie, remplirArrosoir, reprendreBloc, seedItem, testFarmMap, water } from '../../js/engine/index.js';
import { addItem } from '../../js/engine/inventory.js';
import { niveauOutil } from '../../js/engine/ile/niveaux-outils.js';

const copie = (o) => JSON.parse(JSON.stringify(o));

// Une ferme générée, l'Atelier bâti, des blocs en main.
function chantier(graine) {
  const s = garden();
  tireless(s);
  testFarmMap(s, graine);
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok);
  setInv(s, { mur_pierre: 60, porte: 6, paillasse: 6, puits_pierre: 2, meuble_lit_adulte: 2 });
  delete s.outils.arrosoir;                        // (pas encore d'arrosoir)
  delete s.arrosoir;
  return s;
}

// Une case d'herbe libre de `w` × `h` cases (coin haut-gauche), loin des bords et des parcelles.
function terrainLibre(s, w, h) {
  const T = farmTerrain(s), W = T.LARGEUR;
  for (let r = 4; r < T.HAUTEUR - h - 4; r++) {
    for (let c = 4; c < W - w - 4; c++) {
      let ok = true;
      for (let dr = 0; dr < h && ok; dr++) for (let dc = 0; dc < w && ok; dc++) ok = T.LIGNES[r + dr][c + dc] === '#' && !s.potager.parcelles.some((p) => p.case === (r + dr) * W + c + dc) && !(T.HERBES && T.HERBES[(r + dr) * W + c + dc]);
      if (ok) return { c, r, W };
    }
  }
  return null;
}

/* ---------- l'arrosoir ---------- */

const NV = DATA.ARROSOIR.NIVEAUX;
const avecArrosoir = (s, niveau = 1) => {
  s.outils = { ...(s.outils || {}), arrosoir: true, niveauArrosoir: niveau };
  return s;
};

test('F7 : la jauge de l\'arrosoir baisse d\'une charge par parcelle et remonte au puits ; il ne se remplit qu\'au puits', () => {
  const s = chantier('arrosoir');
  for (const k of Object.keys(s.blocs || {})) if (s.blocs[k] === 'puits') delete s.blocs[k];   // (sans puits)
  assertEqual(jaugeArrosoir(s), null, 'sans arrosoir : pas de jauge');
  avecArrosoir(s);
  addItem(s, seedItem('carotte'), 3);
  assertEqual(jaugeArrosoir(s), { charges: 0, plein: NV[0].charges, part: 0, pleine: false, vide: true });
  assertEqual(arrosoirARemplir(s).ok, false, 'pas de puits posé');
  const z = terrainLibre(s, 4, 4), puits = (z.r + 1) * z.W + z.c + 1;
  assert(poserBloc(s, 'puits', puits).ok, 'le puits');
  assertEqual(puitsCases(s), [puits]);
  assert(arrosoirARemplir(s).ok, 'à remplir');
  // ailleurs qu'au puits : rien
  for (const ou of [undefined, null, puits + 1, 'x', puits - z.W]) {
    const r = remplirArrosoir(s, ou);
    assertEqual([r.ok, chargesArrosoir(s)], [false, 0], `pas au puits (${ou})`);
  }
  assert(/au puits/.test(remplirArrosoir(s).error), 'le message le dit');
  // au puits : plein
  assertEqual(remplirArrosoir(s, puits), { ok: true, charges: NV[0].charges });
  assertEqual([jaugeArrosoir(s).part, jaugeArrosoir(s).pleine], [1, true]);
  assertEqual(arrosoirARemplir(s).error, 'L\'arrosoir est déjà plein.');
  assertEqual(remplirArrosoir(s, puits).ok, false, 'déjà plein');
  // chaque parcelle arrosée prend une charge, quelle que soit la plante (F5)
  const parcelles = s.potager.parcelles.filter((p) => !p.culture).slice(0, 3);
  assert(parcelles.length === 3, 'trois parcelles');
  let avant = chargesArrosoir(s);
  for (const p of parcelles) {
    assert(plant(s, p.id, 'carotte').ok, 'planter');
    const r = water(s, p.id);
    assert(r.ok, r.error);
    assertEqual(chargesArrosoir(s), avant - 1, 'une charge');
    avant -= 1;
  }
  // de nouveau au puits : il remonte
  assert(remplirArrosoir(s, puits).ok);
  assertEqual(jaugeArrosoir(s).part, 1);
});

test('F8 : les cinq niveaux (des charges par plein multiples des cases d\'un geste) et leurs améliorations à l\'Atelier', () => {
  assertEqual(NV.map((n) => [n.nom, n.forme.length, n.charges, n.energie]), [['bois', 1, 8, 2], ['cuivre', 2, 16, 2], ['fer', 3, 30, 2], ['or', 4, 48, 1], ['platine', 6, 72, 1]]);
  for (const n of NV) assertEqual(n.charges % n.forme.length, 0, n.nom);
  const s = chantier('niveaux');
  setInv(s, { bois: 3, lingot_cuivre: 10, lingot_fer: 10, lingot_or: 10, lingot_platine: 10, planche: 10 });
  assertEqual(craftStatus(s, 'arrosoir_cuivre').raison, 'Il te faut d\'abord un arrosoir (en bois).');
  assert(craft(s, 'arrosoir').ok, 'l\'arrosoir en bois');
  assertEqual(niveauOutil(s, 'arrosoir'), 1);
  assertEqual(craftStatus(s, 'arrosoir').raison, 'Tu as déjà cet outil.');
  assertEqual(craftStatus(s, 'arrosoir_fer').raison, 'Il te faut d\'abord l\'arrosoir en cuivre.');
  for (const id of ['arrosoir_cuivre', 'arrosoir_fer', 'arrosoir_or', 'arrosoir_platine']) assert(craft(s, id).ok, id);
  assertEqual(niveauOutil(s, 'arrosoir'), 5);
  assertEqual(craftStatus(s, 'arrosoir_or').raison, 'Tu as déjà l\'arrosoir en platine.');
  assertEqual(DATA.ATELIER.RECETTES.arrosoir_platine.entrees, { lingot_platine: 2, lingot_or: 1 });
});

test('F8 : un geste arrose la forme du niveau (une charge par parcelle, l\'énergie une fois) ; un plein, des gestes entiers', () => {
  const s = chantier('geste');
  const W = farmTerrain(s).LARGEUR;
  // un carré de 3 × 2 parcelles plantées, la case touchée en haut à gauche
  const ok = (c) => s.potager.parcelles.some((p) => p.case === c);
  const coin = s.potager.parcelles.map((p) => p.case).find((c) => [0, 1, 2].every((dx) => ok(c + dx) && ok(c + W + dx)));
  assert(Number.isInteger(coin), 'un carré de parcelles');
  const carre = [0, 1, 2].flatMap((dx) => [coin + dx, coin + W + dx]).map((c) => s.potager.parcelles.find((p) => p.case === c));
  addItem(s, seedItem('carotte'), 20);
  for (const p of carre) assert(plant(s, p.id, 'carotte').ok, 'planter');
  const cible = carre[0];
  for (let n = 1; n <= NV.length; n++) {
    avecArrosoir(s, n);
    s.arrosoir = { charges: NV[n - 1].charges };
    for (const p of carre) p.arrose = false;
    assertEqual(parcellesDuGeste(s, cible).length, NV[n - 1].forme.length, `${NV[n - 1].nom} : la forme`);
    const cout = actionCost(s, 'arroser'), e = s.energie;
    const r = arroserGeste(s, cible.id);
    assert(r.ok, r.error);
    assertEqual(r.arrosees.length, NV[n - 1].forme.length, `${NV[n - 1].nom} : des parcelles d'un geste`);
    assertEqual(chargesArrosoir(s), NV[n - 1].charges - NV[n - 1].forme.length, 'une charge par parcelle');
    assertEqual(e - s.energie, cout, 'l\'énergie d\'un geste, une fois');
    assertEqual(carre.filter((p) => p.arrose).length, NV[n - 1].forme.length);
  }
  assert(actionCost(avecArrosoir(s, 4), 'arroser') < actionCost(avecArrosoir(s, 1), 'arroser'), 'l\'arrosoir en or coûte moins');
  // une parcelle déjà arrosée dans la forme : passée, sans charge
  avecArrosoir(s, 2);
  s.arrosoir = { charges: 5 };
  for (const p of carre) p.arrose = false;
  carre.find((p) => p.case === coin + 1).arrose = true;
  const r = arroserGeste(s, cible.id);
  assertEqual([r.arrosees.length, chargesArrosoir(s)], [1, 4]);
  // vide : le message le dit
  s.arrosoir = { charges: 0 };
  assert(/arrosoir est vide/.test(arroserGeste(s, carre.find((p) => p.case === coin + W).id).error));
});

test('F7 : une vieille partie, sa cruche de l\'inventaire et son eau, retrouve l\'arrosoir', () => {
  const s = garden();
  s.inventaire.cruche = [{ qty: 1, nightsLeft: null, origin: 'atelier' }];
  s.cruche = { ml: 4000 };
  s.compagnon = { ...s.compagnon, ml: 3000 };
  s.didacticielIle = { etape: 3, fini: false, passees: ['cruche'] };
  const r = reparerPartie(s);
  assert(!('cruche' in r.inventaire) && !('cruche' in r), 'plus de cruche');
  assertEqual([r.outils.arrosoir, chargesArrosoir(r), 'charges' in r.compagnon, 'ml' in r.compagnon], [true, NV[0].charges, false, false]);
  assertEqual(r.didacticielIle.passees, ['arrosoir']);
});

/* ---------- le lit ---------- */

test('choisir son lit : il devient le premier couchage ; le membre qui l\'avait prend l\'ancien', () => {
  const s = partie(3);
  const lits = couchages(s), ordre = [mainCharacter(s)].concat(s.famille.membres.filter((m) => m !== mainCharacter(s)));
  assert(lits.length >= 3 && ordre.length >= 3, `assez de lits (${lits.length}) et de membres (${ordre.length})`);
  assertEqual(s.litPrincipal, null, 'pas encore de choix');
  assertEqual(litDuPrincipal(s), lits[0]);
  assertEqual(dormeurDuLit(s, lits[2]), ordre[2]);
  // ce qui n'est pas un couchage
  assertEqual(choisirLit(s, 'abc').ok, false);
  assertEqual(choisirLit(s, 12345678).ok, false, 'une case sans lit');
  assertEqual(s.litPrincipal, null);
  // le troisième lit : à lui ; le membre qui y dormait prend le premier ; les autres ne bougent pas
  const r = choisirLit(s, lits[2]);
  assertEqual([r.ok, r.deja, r.cede], [true, false, ordre[2]]);
  assertEqual(s.litPrincipal, lits[2]);
  const apres = couchages(s);
  assertEqual(apres[0], lits[2], 'son lit');
  assertEqual(apres[2], lits[0], 'l\'ancien lit du personnage, au membre qui avait celui-ci');
  for (let k = 0; k < lits.length; k++) if (k !== 0 && k !== 2) assertEqual(apres[k], lits[k], 'les autres gardent le leur');
  assertEqual([dormeurDuLit(s, lits[2]), dormeurDuLit(s, lits[0])], [ordre[0], ordre[2]]);
  assertEqual(new Set(apres).size, lits.length, 'autant de lits qu\'avant');
  assertEqual(nuitSansCouchage(copie(s)), [], 'chacun a toujours un couchage');
  // le même : rien ne change ; texte (venu de la carte) : compris
  assertEqual(choisirLit(s, String(lits[2])), { ok: true, deja: true, cede: null });
  assertEqual(couchages(s), apres);
  // un lit de plus, libre (personne n'y dormait) : personne ne cède, chacun garde le sien
  const t = partie(3);
  addItem(t, 'paillasse', 1);
  const place = caseLibreFoyer(t);
  assert(Number.isInteger(place) && poserBloc(t, 'paillasse', place).ok, 'une paillasse de plus');
  const tous = couchages(t), libre = tous.find((c) => dormeurDuLit(t, c) === null);
  assert(libre !== undefined, 'un lit libre');
  assertEqual(choisirLit(t, libre).cede, null);
  assertEqual(couchages(t).slice(1, ordre.length), tous.slice(1, ordre.length), 'la famille garde ses lits');
});

test('le lit choisi est repris : le personnage retrouve le premier couchage', () => {
  const s = partie(5);
  const lits = couchages(s);
  assert(choisirLit(s, lits[1]).ok);
  assertEqual(couchages(s)[0], lits[1]);
  assert(reprendreBloc(s, lits[1]).ok, 'la paillasse reprise');
  assertEqual(blocAt(s, lits[1]), null);
  assertEqual(couchages(s)[0], lits[0], 'de nouveau le premier');
  assertEqual(choisirLit(s, lits[1]).ok, false, 'plus un couchage');
});

/* ---------- la carte : aller au puits, toucher un lit ---------- */

const SCRIPTS = [
  'js/carte/kit.js', 'js/carte/chemins.js', 'js/carte/nature.js', 'js/carte/gestes.js', 'js/carte/lumiere.js', 'js/carte/eau.js', 'js/carte/ressort.js',
  'js/carte/cheval.js', 'js/carte/toit.js', 'js/fermier.js',
  'js/carte/ferme/config.js', 'js/carte/ferme/chantier.js', 'js/carte/ferme/puits.js',
];
const fenetre = { devicePixelRatio: 1, navigator: {}, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} } };
for (const f of SCRIPTS) new Function('window', readFileSync(new URL('../../' + f, import.meta.url), 'utf8'))(fenetre);
const { CarteKit: K, Fermier, FermeCarte } = fenetre;
const T = K.T;

function image() {
  const etat = { visible: true, alpha: 1, x: 0, y: 0, depth: 0 };
  const p = new Proxy(etat, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'setVisible') return (v) => { t.visible = !!v; return p; };
      if (k === 'setAlpha') return (a) => { t.alpha = a; return p; };
      if (k === 'setPosition') return (x, y) => { t.x = x; t.y = y; return p; };
      if (k === 'setDepth') return (d) => { t.depth = d; return p; };
      return () => p;
    },
  });
  return p;
}

// La ferme d'essai : une maison (porte au sud, un lit et une paillasse), un puits dehors ; plus
// loin, un puits enfermé de murs, sans porte ; tout au bout, un puits très loin.
const COLS = 160, ROWS = 40, X0 = 10, Y0 = 6, L = 9, H = 7;
const at = (c, r) => r * COLS + c;
function ferme({ ouvert = true, enfermeSeul = false, loinSeul = false } = {}) {
  const blocs = new Map();
  for (let r = Y0; r < Y0 + H; r++) for (let c = X0; c < X0 + L; c++) if (r === Y0 || r === Y0 + H - 1 || c === X0 || c === X0 + L - 1) blocs.set(at(c, r), 'mur_pierre');
  const PORTE = at(X0 + 4, Y0 + H - 1);
  blocs.set(PORTE, ouvert ? 'porte' : 'mur_pierre');
  const LIT = at(X0 + 2, Y0 + 3), PAILLASSE = at(X0 + 6, Y0 + 4);
  const PUITS = at(X0 + 4, Y0 + H + 6), ENFERME = at(40, 26), LOIN = at(150, 30);
  if (!enfermeSeul && !loinSeul) blocs.set(PUITS, 'puits');
  if (enfermeSeul) {
    blocs.set(ENFERME, 'puits');
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) blocs.set(ENFERME + dy * COLS + dx, 'mur_pierre');
  }
  if (loinSeul) blocs.set(LOIN, 'puits');
  return { blocs, PORTE, LIT, PAILLASSE, PUITS, ENFERME, LOIN };
}

function scene(F) {
  const puise = [];
  const s = {
    world: { w: COLS * T, h: ROWS * T }, grid: { cols: COLS },
    add: { sprite: image, image, graphics: image },
    textures: { exists: () => true },
    load: { spritesheet() {}, once() {}, start() {}, isLoading: () => false },
    ctx: { lastModel: { foyer: F.PORTE }, bridge: { puiser: (c) => puise.push(c) } },
    puise,
  };
  for (const p of FermeCarte.parties) Object.assign(s, p);
  s.blocks = new Map();
  for (const [k, sorte] of F.blocs) {
    const x = (k % COLS) * T + T / 2, y = (Math.floor(k / COLS) + 1) * T;
    s.blocks.set(k, { case: k, sorte, x, y, img: { depth: y } });
  }
  // le lit (deux cases de haut, on y marche) et la paillasse
  s.blocks.set(F.LIT, { case: F.LIT, sorte: 'meuble_lit_adulte', lit: true, cases: [F.LIT, F.LIT - COLS], x: 0, y: 0, img: { depth: 0 } });
  s.blocks.set(F.PAILLASSE, { case: F.PAILLASSE, sorte: 'paillasse', x: 0, y: 0, img: { depth: 0 } });
  const emprise = new Set();
  for (let r = Y0; r < Y0 + H; r++) for (let c = X0; c < X0 + L; c++) emprise.add(at(c, r));
  s.toits = [{ key: 'toit_essai', maison: true, dedans: emprise, img: image() }];
  const fermees = [...F.blocs].filter(([, x]) => x !== 'porte').map(([k]) => k);
  s.fermier = Fermier.attach(s, { sheet: 'fermier', frames: [], world: s.world, objects: {}, reduced: () => false, blocks: () => fermees, foyer: () => s.homeDoor(), cols: () => COLS });
  s.fermees = new Set(fermees);
  return s;
}
const pieds = (c, r) => ({ x: c * T + T / 2, y: (r + 1) * T - 3 });

// Fait vivre le personnage `sec` secondes (images de 50 ms) ; ses positions, image par image.
function vivre(s, sec) {
  const pas = [];
  for (let t = 0; t < sec * 20; t++) {
    s.fermier.update(50);
    const i = s.fermier.info();
    pas.push({ x: i.x, y: i.y });
  }
  return pas;
}

test('toucher le puits : le personnage y marche par la porte, sans traverser de mur, puis puise', () => {
  const F = ferme(), s = scene(F);
  // il est dans la maison, près du lit
  const dedans = pieds(X0 + 4, Y0 + 2);
  s.fermier.arrive(dedans.x, dedans.y);
  vivre(s, 0.2);
  const r = s.allerAuPuits();
  assertEqual(r, { ok: true, puits: F.PUITS });
  assertEqual(s.puise, [], 'pas encore rempli : il y va d\'abord');
  const pas = vivre(s, 30);
  assertEqual(s.puise, [F.PUITS], 'arrivé, il puise : le jeu remplit l\'arrosoir');
  // tout le trajet : jamais dans un mur, et par la porte
  let porte = false;
  for (const p of pas) {
    const k = at(Math.floor(p.x / T), Math.floor((p.y - 1) / T));
    assert(!s.fermees.has(k), `pas dans un mur (${p.x}, ${p.y})`);
    if (k === F.PORTE) porte = true;
  }
  assert(porte, 'par la porte');
  // arrivé à côté du puits : sur une des quatre cases qui le touchent
  const fin = pas[pas.length - 1], k = at(Math.floor(fin.x / T), Math.floor((fin.y - 1) / T));
  assert([F.PUITS - COLS, F.PUITS + COLS, F.PUITS - 1, F.PUITS + 1].includes(k), `à côté du puits (${k})`);
});

test('un puits enfermé, une maison sans porte, un puits trop loin : il ne bouge pas, on sait pourquoi', () => {
  // le puits enfermé de murs
  let F = ferme({ enfermeSeul: true }), s = scene(F);
  let p = pieds(30, 30);
  s.fermier.arrive(p.x, p.y);
  vivre(s, 0.2);
  assertEqual(s.allerAuPuits(), { ok: false, raison: 'ferme' });
  // le personnage dans une maison sans porte
  F = ferme({ ouvert: false });
  s = scene(F);
  p = pieds(X0 + 4, Y0 + 2);
  s.fermier.arrive(p.x, p.y);
  vivre(s, 0.2);
  assertEqual(s.allerAuPuits(), { ok: false, raison: 'ferme' });
  // trop loin
  F = ferme({ loinSeul: true });
  s = scene(F);
  p = pieds(4, 30);
  s.fermier.arrive(p.x, p.y);
  vivre(s, 0.2);
  const avant = s.fermier.info();
  assertEqual(s.allerAuPuits(), { ok: false, raison: 'loin' });
  vivre(s, 2);
  assertEqual([s.fermier.info().x, s.fermier.info().y, s.puise.length], [avant.x, avant.y, 0], 'resté là, rien de rempli');
  // pas de puits du tout
  F = ferme();
  F.blocs.delete(F.PUITS);
  s = scene(F);
  assertEqual(s.allerAuPuits().raison, 'sans');
});

test('toucher un lit : le couchage sous le doigt, seulement quand le toit est levé', () => {
  const F = ferme(), s = scene(F);
  const c = (k) => ({ x: (k % COLS) * T + T / 2, y: Math.floor(k / COLS) * T + T / 2 });
  // le toit posé (le personnage dehors) : on ne voit pas les lits
  s.toits[0].img.setAlpha(1);
  assertEqual(s.litAt(c(F.LIT).x, c(F.LIT).y), null);
  // le toit levé
  s.toits[0].img.setAlpha(0);
  assertEqual(s.litAt(c(F.LIT).x, c(F.LIT).y), F.LIT, 'le pied du lit');
  assertEqual(s.litAt(c(F.LIT - COLS).x, c(F.LIT - COLS).y), F.LIT, 'sa tête : le même lit');
  assertEqual(s.litAt(c(F.PAILLASSE).x, c(F.PAILLASSE).y), F.PAILLASSE, 'la paillasse');
  assertEqual(s.litAt(c(F.PAILLASSE - COLS).x, c(F.PAILLASSE - COLS).y), null, 'au-dessus d\'une paillasse : rien');
  assertEqual(s.litAt(c(at(X0 + 4, Y0 + 2)).x, c(at(X0 + 4, Y0 + 2)).y), null, 'le sol de la maison');
});

test('les blocs qui bloquent (DATA, bloque) ferment leur case sur la carte : ruche, bac à fleurs…', () => {
  const B = FermeCarte.C.BLOCS_CARTE;
  // (un meuble, ou un bloc dessiné comme lui, porte son « bloque » dans le modèle : stage.js, meubleDe)
  const manquent = Object.entries(DATA.ATELIER.BLOCS).filter(([id, b]) => b.bloque && !b.meuble && !b.dessin && !B.bloquent.includes(id)).map(([id]) => id);
  assertEqual(manquent, []);
  assert(B.bloquent.includes('ruche') && B.bloquent.includes('bac_fleurs'));
});

test('arroser loin du puits : il y marche (jamais de saut), et la plante n\'est arrosée sur la carte qu\'à son geste', () => {
  // Le bug : l'arrosoir rempli au puits, les plantes qui restaient (arrosées par le jeu à ce moment-là) se
  // montraient arrosées pendant qu'il était encore au puits (la retenue durait 9 s au plus), et une plante à plus
  // de 24 cases de chemin le faisait apparaître d'un coup à côté d'elle.
  const F = ferme(), s = scene(F);
  const puits = pieds(X0 + 4, Y0 + H + 7);              // à côté du puits, dessous
  s.fermier.arrive(puits.x, puits.y);
  vivre(s, 0.5);
  const P = at(X0 + 4 + 40, Y0 + H + 7);                // une plante à 40 cases du puits
  const avant = { jour: 1, heure: 9, plots: [{ case: P, culture: 'carotte', arrosee: false }] };
  const apres = { jour: 1, heure: 9, plots: [{ case: P, culture: 'carotte', arrosee: true }] };
  s.fermier.filter(avant);
  // le jeu l'arrose (l'arrosoir rempli, l'arrosage reprend) : la carte la garde sèche jusqu'au geste
  const vue = () => s.fermier.filter(apres).plots.find((p) => p.case === P).arrosee;
  assertEqual(vue(), false, 'pas encore : il est au puits');
  const pas = [], vu = [];
  for (let t = 0; t < 40 * 20; t++) {
    s.fermier.update(50);
    const i = s.fermier.info();
    pas.push({ x: i.x, y: i.y });
    vu.push(vue());
  }
  // il a marché : aucune image ne le déplace de plus d'un pas (pas de saut)
  for (let k = 1; k < pas.length; k++) {
    const d = Math.hypot(pas[k].x - pas[k - 1].x, pas[k].y - pas[k - 1].y);
    assert(d < T, `un pas, pas un saut (image ${k} : ${d.toFixed(1)} px)`);
  }
  // la plante reste sèche tant qu'il n'y est pas (bien plus de 9 s de marche), arrosée après son geste
  const premier = vu.indexOf(true);
  assert(premier > 9 * 20, `arrosée seulement à son arrivée (au bout de ${(premier / 20).toFixed(1)} s)`);
  const ici = pas[premier], plante = { x: (P % COLS) * T + T / 2, y: Math.floor(P / COLS) * T + T / 2 };
  assert(Math.hypot(ici.x - plante.x, ici.y - plante.y) < 2 * T, `à côté de la plante quand elle est arrosée (${Math.round(ici.x)}, ${Math.round(ici.y)})`);
  assertEqual(vu[vu.length - 1], true, 'arrosée ensuite');
});

test('arroser plusieurs plantes : chacune est arrosée à son geste, pas en cascade', () => {
  const F = ferme(), s = scene(F);
  const depart = pieds(30, 30);
  s.fermier.arrive(depart.x, depart.y);
  vivre(s, 0.5);
  // huit plantes en ligne (plus que les quatre visites d'une cascade)
  const cases = Array.from({ length: 8 }, (_, k) => at(34 + 2 * k, 30));
  const modele = (arrosee) => ({ jour: 1, heure: 9, plots: cases.map((c) => ({ case: c, culture: 'carotte', arrosee })) });
  s.fermier.filter(modele(false));
  s.fermier.filter(modele(true));
  const quand = new Map();
  for (let t = 0; t < 60 * 20; t++) {
    s.fermier.update(50);
    const i = s.fermier.info();
    for (const p of s.fermier.filter(modele(true)).plots) {
      if (p.arrosee && !quand.has(p.case)) quand.set(p.case, { t, x: i.x });
    }
  }
  assertEqual(quand.size, cases.length, 'toutes arrosées à la fin');
  for (const c of cases) {
    const q = quand.get(c), x = (c % COLS) * T + T / 2;
    assert(Math.abs(q.x - x) < 2 * T, `la plante ${c} arrosée quand il est à côté (il est en ${Math.round(q.x)}, elle en ${x})`);
  }
});
