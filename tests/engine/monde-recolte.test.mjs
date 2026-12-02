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

import {
  caseMarchable, casesOuvertesMonde, casserMonde, chopTree, contexteSol, countItem, couperMonde, cueillirMonde, DATA,
  faucherMonde, farmTerrain, fellenTrees, genererMonde, idObjetMonde, lireIdMonde, migrate, MONDE, mondeCueillis,
  mondePris, morceauxDe, noterIci, objetPris, objetsDeRegion, ramasserMonde, ramasserMorceau, RECOLTE, recolterMonde,
  regionDeCase, regionsVues, repousseMonde, solDeRegion, solDirect, STATE_VERSION, testSetEnergyZero, TIRED,
} from '../../js/engine/index.js';
import { assert, assertEqual, garden, sleepOnce, test } from './aide.mjs';
import { SORTES } from '../../js/engine/monde-vegetation.js';
import { SORTES_ROCHES } from '../../js/engine/monde-roches.js';
import { poserCheminDehors, retirerCheminDehors } from '../../js/engine/dehors.js';

const W = MONDE.LARGEUR, N = MONDE.REGION;

// Une partie de test, ses outils, toute son énergie.
function partie() {
  const s = garden();
  s.outils = { hache: true, pioche: true, faux: true, choisi: 'hache' };
  s.energie = DATA.PERSONNAGE.MAX * 1000;
  return s;
}

// La première pièce de la sorte `nom` (grande ou petite, `test` en plus) dans les régions du monde
// de la partie, des plus proches de la ferme aux plus loin : { …objetsDeRegion, cle, case }.
const toutes = new Map();
function trouve(s, nom, test = () => true) {
  const T = farmTerrain(s), sol = solDirect(T);
  if (!toutes.has(T)) {
    const liste = [];
    for (let ry = 0; ry * N < MONDE.HAUTEUR; ry++) for (let rx = 0; rx * N < W; rx++) liste.push([rx, ry]);
    liste.sort((a, b) => Math.hypot(a[0] - 5, a[1] - 4) - Math.hypot(b[0] - 5, b[1] - 4));
    toutes.set(T, liste);
  }
  for (const [rx, ry] of toutes.get(T)) {
    for (const o of objetsDeRegion(sol.region(rx, ry))) {
      const X = Math.floor(o.x / 16), Y = Math.floor((o.y - 1) / 16);
      if (o.nom === nom && Math.floor(X / N) === rx && Math.floor(Y / N) === ry && test(o)) return { ...o, cle: rx + ',' + ry, case: Y * W + X };
    }
  }
  throw new Error('pas de ' + nom);
}

test('le monde : les identifiants des pièces ne dépendent ni de l\'ordre des régions, ni du Worker', async () => {
  const M = genererMonde('recolte-1').terrain.MONDE;
  const a = contexteSol(M.graine, M.cadre, M.ferme, M.taille), b = contexteSol(M.graine, M.cadre, M.ferme, M.taille);
  const liste = [[1, 1], [2, 1], [1, 2], [8, 6], [9, 6], [8, 7]];
  const ra = new Map(), rb = new Map();
  for (const [rx, ry] of liste) ra.set(rx + ',' + ry, objetsDeRegion(solDeRegion(a, rx, ry)).map((o) => o.id));
  for (const [rx, ry] of liste.slice().reverse()) rb.set(rx + ',' + ry, objetsDeRegion(solDeRegion(b, rx, ry)).map((o) => o.id));
  let n = 0;
  for (const [cle, ids] of ra) {
    assertEqual(ids, rb.get(cle), 'les pièces de ' + cle);
    assertEqual(new Set(ids).size, ids.length, 'chacune une fois dans ' + cle);
    for (const id of ids) { const o = lireIdMonde(id); assert(o && o.regle && idObjetMonde(o.nom, o.x, o.y) === id, id); }
    n += ids.length;
  }
  assert(n > 500, `des pièces à prendre (${n})`);
  // une petite pièce du bord commun de deux régions voisines : le même identifiant dans les deux
  const g = new Set(ra.get('1,1')), d = ra.get('2,1').filter((id) => g.has(id));
  assert(d.length > 0 && d.every((id) => Math.abs(lireIdMonde(id).X - 2 * N) <= 2), 'les pièces du bord, les mêmes');
  // le Web Worker (js/monde-worker.js) : les mêmes pièces, donc les mêmes identifiants
  const recus = [];
  globalThis.self = { postMessage: (msg) => recus.push(msg) };
  try {
    await import('../../js/monde-worker.js?recolte');
    self.onmessage({ data: { type: 'init', graine: M.graine, cadre: M.cadre, ferme: M.ferme, taille: M.taille } });
    self.onmessage({ data: { type: 'region', rx: 8, ry: 6 } });
    for (let k = 0; k < 400 && !recus.some((r) => r.type === 'region'); k++) await new Promise((ok) => setTimeout(ok, 10));
    const r = recus.find((x) => x.type === 'region');
    assertEqual(objetsDeRegion(r.region).map((o) => o.id), ra.get('8,6'), 'le Worker et le calcul direct');
  } finally {
    delete globalThis.self;
  }
});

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
