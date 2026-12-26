/* ==========================================================================
   L'île vue par la scène (docs/jeu.md) : les régions de l'île dans le format que la scène de la ferme
   sait déjà peindre (celui de js/engine/monde-sol.js solDeRegion : les couches des sols, la marche, la végétation,
   les roches). Le pavage des sols (les coins, les bords arrondis, les rives, l'eau profonde) est celui du grand monde
   d'avant, nourri par les sols de l'île (ctx.solCase) ; les plantes et les pierres viennent des objets de l'île.

   Les planches : la végétation (assets/vegetation.png) et les roches (assets/roches.png) par les numéros de leurs
   sortes (VEGETATION.SORTES, ROCHES.SORTES) ; les cultures sauvages (assets/crops.png, C12) et les fruitiers
   (assets/verger.png) par deux planches de plus, découpées ici (planchesDeLIle), une image par stade.
   ========================================================================== */

import { DATA } from '../catalog.js';
import { hache, teinteHerbe } from '../hache.js';
import { BIOME, bruitDuMonde } from '../monde-gen.js';
import { CODES_SOLS, SOLS_MONDE, solDeRegion } from '../monde-sol.js';
import { SORTES as SORTES_VEG } from '../monde-vegetation.js';
import { SORTE_ROCHE } from '../monde-roches.js';
import { catalogue } from './catalogue.js';
import { EAU, MARGE, verts } from './lisieres.js';
import { BIOMES, ILE, SOL_BIOME, SOLS } from './reglages.js';
import { marchable } from './vie.js';

const N = ILE.TAILLE;
const T = 16;

// Le code de pavage de chaque sol de l'île (l'eau : 0 ; la clairière, de l'herbe)
const PAVAGE = { eau_profonde: 0, eau: 0, eau_basse: 0, clairiere: CODES_SOLS.herbe };
const CODE_SOL = Uint8Array.from(SOLS, (s) => (s.nom in PAVAGE ? PAVAGE[s.nom] : CODES_SOLS[s.nom]));
// le biome de chaque sol, dans les numéros des biomes de la scène (monde-gen.js BIOMES)
const BIOME_SOL = Uint8Array.from(SOLS, (s, k) => BIOME[BIOMES[SOL_BIOME[k]]]);
const SORTE_VEG = Object.fromEntries(SORTES_VEG.map((s, k) => [s.nom, k]));

/* ---------- les planches des cultures et des fruitiers ---------- */

// Les images de crops.png (24 × 44, une rangée par culture) et de verger.png (80 × 80 : 1 jeune arbre, puis par
// espèce, à 2 + 4 × dessin : arbuste, arbre, en fleur, en fruits). Une variante par stade de la fiche.
const CROP = { l: 24, h: 44, px: 12, py: 41 };
const ARBRE = { l: 80, h: 80, px: 40, py: 74 };

let planches = null;
/**
 * Les deux planches de plus de l'île : { cultures, fruitiers }, chacune { sortes: [{ nom, genre, variantes }],
 * table: { nom: [[x, y, l, h, px, py]…] }, code: Map(numéro de fiche → rang de sa sorte) }.
 */
// La planche des graines plantées et des pousses : assets/graines_ile.png (scripts/carte/graines_ile.py), 16 × 16 par
// image, dans cet ordre (le même que js/carte/nature.js GRAINES_ILE).
const IMAGES_SEMIS = [
  'graine_ile_bouleau',
  'graine_ile_saule',
  'graine_ile_arbre_pre',
  'graine_ile_chataignier',
  'graine_ile_fleurs',
  'graine_coquelicot',
  'graine_pavot',
  'graine_myosotis',
  'graine_lavande',
  'graine_lupin',
  'graine_ile_fleur_rouge',
  'graine_ile_fleur_mauve',
  'graine_ile_pommier_sauvage',
  'graine_ile_poirier_sauvage',
  'graine_ile_cerisier_sauvage',
  'graine_ile_abricotier_sauvage',
  'graine_ile_pecher_sauvage',
  'graine_buisson',
  'graine_herbe',
  'spores_champignon',
  'pousse_plante',
  'pomme_de_pin',
  'gland',
  'pousse_pin',
  'pousse_arbre',
];
export const SEMIS = {
  sortes: IMAGES_SEMIS.map((nom) => ({ nom, genre: 'basse', variantes: 1 })),
  table: Object.fromEntries(IMAGES_SEMIS.map((nom, k) => [nom, [[k * 16, 0, 16, 16, 8, 15]]])),
};
const IMAGE_SEMIS = Object.fromEntries(IMAGES_SEMIS.map((nom, k) => [nom, k]));
const CONIFERES = new Set(['sapin', 'pin_tordu', 'sapin_nain']);

export function planchesDeLIle(cat = catalogue()) {
  if (planches) return planches;
  const faire = (planche, cadre) => {
    const sortes = [],
      table = {},
      code = new Map();
    for (const f of cat.fiches) {
      if (f.dessin.planche !== planche) continue;
      const cases = [];
      for (let s = 0; s < f.stades; s++) {
        let x, y;
        if (planche === 'crops') {
          const c = f.dessin.c,
            k = c[Math.min(c.length - 1, Math.round((s * (c.length - 1)) / Math.max(1, f.stades - 1)))];
          x = k * cadre.l;
          y = f.dessin.r * cadre.h;
        } else {
          const d = 2 + 4 * f.dessin.dessin,
            im = [1, d, d + 1, d + 3][Math.min(3, s)];
          x = im * cadre.l;
          y = 0;
        }
        cases.push([x, y, cadre.l, cadre.h, cadre.px, cadre.py]);
      }
      code.set(f.numero, sortes.length);
      sortes.push({ nom: f.id, genre: f.genre, variantes: f.stades, ombre: planche === 'verger' });
      table[f.id] = cases;
    }
    return { sortes, table, code };
  };
  planches = { cultures: faire('crops', CROP), fruitiers: faire('verger', ARBRE) };
  return planches;
}

/* ---------- le contexte de pavage ---------- */

/**
 * Le contexte de solDeRegion pour l'île `ile` (graine : celle de la partie). Une ferme vide hors de la carte, ni
 * chemins ni hameaux.
 * @param {object} ile
 * @param {string} graine
 * @param {number} taille les régions de la scène (MONDE.REGION cases de côté)
 */
export function contexteIle(ile, graine, taille, cat = catalogue()) {
  const S = SOLS_MONDE,
    g = String(graine);
  const b = (usage, pas, octaves, w, h) => bruitDuMonde(g + ':ile:' + usage, pas, octaves, w, h);
  const cadre = { LARGEUR: N, HAUTEUR: N, FERME: { X: -100, Y: -100, LARGEUR: 0, HAUTEUR: 0 } };
  const fiches = [];
  for (const f of cat.fiches) fiches[f.numero] = f;
  const ctx = {
    graine: g,
    cadre,
    taille,
    ile,
    fiches,
    ferme: { sommets: new Uint8Array(1), teintes: new Uint8Array(1) },
    teinte: teinteHerbe(g),
    g0: hache(g + ':ile'),
    gv: hache(g + ':ile:vegetation'),
    bords: b('bords', S.PAS_BORDS, 2, N + 1, N + 1),
    bords2: b('bords2', S.PAS_BORDS, 2, N + 1, N + 1),
    elements: { lieux: {} },
    chemins: new Uint8Array(N * N),
    cheminCoins: new Uint8Array((N + 1) * (N + 1)),
    hameaux: { terre: new Uint8Array(N * N), plans: [] },
    mesures: { elements: 0 },
    solCase: (i) => CODE_SOL[ile.sol[i]],
  };
  // (l'herbe plus foncée près de la forêt, plus claire près de la lande et du sable : lisieres.js ; refait si un sol
  // de l'île change)
  const libre = ctx.teinte,
    noms = SOLS.map((q) => q.nom),
    { X, Y } = cadre.FERME;
  let vert = null,
    vertDe = -1;
  ctx.teinte = (x, y) => {
    if (vertDe !== (ile.solVersion ?? 0)) {
      vertDe = ile.solVersion ?? 0;
      vert = verts(ile.sol, noms, N, (a, b2) => libre(a - X, b2 - Y), ctx.bords);
    }
    return vert(x + X, y + Y);
  };
  ctx.finRegion = (r, t0) => finRegion(ctx, r, t0);
  return ctx;
}

// Le hasard d'une case (toujours le même) : sa variante, le léger décalage de son pied.
function hasard(g, i) {
  let h = (g ^ Math.imul(i + 1, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2654435761);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return (h ^ (h >>> 16)) >>> 0;
}

const VIDE = () => ({ images: new Int32Array(0), basses: new Int32Array(0) });

// Le pied (en px de la carte) de la pièce de la case (X, Y), d'après le hasard `q` de sa case : le léger décalage qui
// fait qu'une forêt n'est pas une grille.
function piedDe(q, X, Y, basse) {
  return [
    X * T + 8 + (basse ? ((q >>> 16) % 9) - 4 : ((q >>> 4) % 5) - 2),
    Y * T + (basse ? 11 + ((q >>> 26) % 5) : 13 + ((q >>> 8) % 3)),
  ];
}

/**
 * Le dessin (la variante) de la plante ou du rocher de la case `i`, parmi `variantes` : celui que peint la scène.
 * @param {string|number} graine la graine de la carte (state.carte.graine)
 * @param {number} i
 * @param {number} variantes
 */
export function varianteDeLaCase(graine, i, variantes) {
  return hasard(hache(String(graine) + ':ile:vegetation'), i) % variantes;
}

/**
 * La pièce de la case `i` de l'île telle que la scène la dessine : { nom (sa sorte, ou sa fiche pour une culture et un
 * fruitier), x, y (son pied, en px) }, de quoi faire son identifiant (js/engine/monde-recolte.js idObjetMonde), le même
 * que celui des gestes du joueur ; null sans pièce.
 * @param {object} ile
 * @param {string|number} graine la graine de la carte (state.carte.graine)
 * @param {number} i
 */
export function pieceDeLaCase(ile, graine, i, cat = catalogue()) {
  const n = ile.objet[i];
  if (!n) return null;
  if (!FICHES_PAR_NUMERO) {
    FICHES_PAR_NUMERO = [];
    for (const f of cat.fiches) FICHES_PAR_NUMERO[f.numero] = f;
  }
  const f = FICHES_PAR_NUMERO[n];
  if (!f) return null;
  const d = f.dessin,
    nom = d.planche === 'vegetation' || d.planche === 'roches' ? d.sorte : f.id;
  // (une sorte que la scène ne dessine pas, comme finRegion : pas de pièce à prendre)
  if (
    (d.planche === 'vegetation' && SORTE_VEG[d.sorte] === undefined) ||
    (d.planche === 'roches' && SORTE_ROCHE[d.sorte] === undefined)
  )
    return null;
  const X = i % N,
    Y = (i - X) / N,
    [x, y] = piedDe(hasard(hache(String(graine) + ':ile:vegetation'), i), X, Y, f.genre === 'basse');
  return { nom, x, y };
}
let FICHES_PAR_NUMERO = null;

// Le sol de chaque case de la région `r` et de MARGE cases de plus autour, pour ses lisières (lisieres.js) : EAU, le vert
// de l'herbe (0 à 2), ou 3 et plus.
function codesDeRegion(ctx, r) {
  const l = r.l + 2 * MARGE,
    h = r.h + 2 * MARGE,
    codes = new Uint8Array(l * h),
    { X, Y } = ctx.cadre.FERME;
  for (let y = 0; y < h; y++) {
    const wy = Math.min(N - 1, Math.max(0, r.y0 - MARGE + y));
    for (let x = 0; x < l; x++) {
      const wx = Math.min(N - 1, Math.max(0, r.x0 - MARGE + x)),
        s = ctx.solCase(wy * N + wx);
      codes[y * l + x] = s === 0 ? EAU : s === CODES_SOLS.herbe ? ctx.teinte(wx - X, wy - Y) : s + 1;
    }
  }
  return codes;
}

// La fin d'une région : sa marche, ses biomes, ses objets rangés par planche.
function finRegion(ctx, r, t0) {
  const { ile, fiches, gv } = ctx,
    P = planchesDeLIle();
  const { cx0, cy0, cl, ch, x0, y0, l, h } = r;
  const biome = new Uint8Array(cl * ch),
    marche = new Uint8Array(cl * ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cl; x++) {
      const i = (cy0 + y) * N + cx0 + x;
      biome[y * cl + x] = BIOME_SOL[ile.sol[i]];
      marche[y * cl + x] = marchable(ile, i) ? 1 : 0;
    }
  }
  const listes = { vegetation: [[], []], roches: [[], []], cultures: [[], []], fruitiers: [[], []], semis: [[], []] };
  // (les objets de la région et de son bord : le bord se peint aussi ; les images, celles de la région seule)
  for (let Y = y0; Y < y0 + h; Y++) {
    for (let X = x0; X < x0 + l; X++) {
      const i = Y * N + X,
        n = ile.objet[i];
      if (!n) continue;
      const f = fiches[n];
      if (!f) continue;
      const dedans = X >= cx0 && X < cx0 + cl && Y >= cy0 && Y < cy0 + ch;
      const q = hasard(gv, i),
        d = f.dessin,
        basse = f.genre === 'basse';
      if (!basse && !dedans) continue;
      let cle, code, v;
      if (d.planche === 'vegetation') {
        cle = 'vegetation';
        code = SORTE_VEG[d.sorte];
        v = q % d.variantes;
      } else if (d.planche === 'roches') {
        cle = 'roches';
        code = SORTE_ROCHE[d.sorte];
        v = q % d.variantes;
      } else if (d.planche === 'crops') {
        cle = 'cultures';
        code = P.cultures.code.get(n);
        v = ile.etat[i];
      } else {
        cle = 'fruitiers';
        code = P.fruitiers.code.get(n);
        v = ile.etat[i];
      }
      if (code === undefined) continue;
      const [px, py] = piedDe(q, X, Y, basse);
      listes[cle][basse ? 1 : 0].push(code, px, py, v);
    }
  }
  // les graines plantées (le dessin de la graine), puis les pousses (graines.js) : celle d'un conifère, d'un autre arbre,
  // le jeune arbre d'un fruitier, la pousse d'une autre plante (l'herbe haute comprise)
  for (const [i, s] of ile.semis) {
    const X = i % N,
      Y = (i - X) / N;
    if (X < cx0 || X >= cx0 + cl || Y < cy0 || Y >= cy0 + ch) continue;
    const f = s.numero ? fiches[s.numero] : null,
      px = X * T + 8,
      py = Y * T + 13;
    // (une herbe en terre, l'herbe haute comprise : rien ne se voit, la case est seulement prise)
    if (!f || f.famille === 'herbe') continue;
    if (s.stade === 1 && f && f.dessin.planche === 'verger') {
      listes.fruitiers[0].push(P.fruitiers.code.get(s.numero), px, py, 0);
      continue;
    }
    const image =
      s.stade === 0 || (f && DATA.ILE.GRAINES.SANS_POUSSE[f.famille])
        ? IMAGE_SEMIS[s.objet]
        : f && f.famille === 'arbre'
          ? IMAGE_SEMIS[CONIFERES.has(f.id) ? 'pousse_pin' : 'pousse_arbre']
          : IMAGE_SEMIS.pousse_plante;
    if (image !== undefined) listes.semis[1].push(image, px, py + 1, 0);
  }
  const sortie = (c) => ({ images: Int32Array.from(listes[c][0]), basses: Int32Array.from(listes[c][1]) });
  return {
    ...r,
    codes: r.codes || codesDeRegion(ctx, r),
    biome,
    marche,
    vegetation: sortie('vegetation'),
    roches: sortie('roches'),
    cultures: sortie('cultures'),
    fruitiers: sortie('fruitiers'),
    semis: sortie('semis'),
    lieux: VIDE(),
    hameau: VIDE(),
    faune: new Int32Array(0),
    ms: Date.now() - t0,
  };
}

/**
 * La région (rx, ry) de la scène (MONDE.REGION cases de côté), d'après l'île.
 * @param {object} ctx contexteIle
 */
export const regionDeLIle = (ctx, rx, ry) => solDeRegion(ctx, rx, ry);

/**
 * Les régions de la scène que touchent ces régions de l'île (ILE.REGION cases de côté) : leurs clés « rx,ry ».
 * @param {number[]} regionsIle
 * @param {number} taille
 */
export function regionsDeLaScene(regionsIle, taille) {
  const R = ILE.REGION,
    par = Math.ceil(N / R),
    out = new Set();
  for (const k of regionsIle) {
    const x0 = (k % par) * R,
      y0 = Math.floor(k / par) * R;
    // (une case de bord : la région voisine peint aussi celle-ci)
    for (let y = Math.max(0, y0 - 1); y <= Math.min(N - 1, y0 + R); y += R + 1) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(N - 1, x0 + R); x += R + 1)
        out.add(Math.floor(x / taille) + ',' + Math.floor(y / taille));
    }
  }
  return [...out];
}
