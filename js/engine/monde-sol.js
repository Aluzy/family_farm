import { blocGid } from './planche.js';

/* ---------- le pavage du sol, région par région (docs/jeu.md) ----------

   Né pour le grand monde d'avant l'île (docs/jeu.md ; retiré au lot 1b du ménage), il pave
   aujourd'hui le sol de l'île : js/engine/ile/scene.js (contexteIle) lui donne le sol de chaque case (ctx.solCase) et
   finit chaque région (ctx.finRegion : sa marche, ses objets). Ce qui suit dit comment les coins se peignent. */

// Le sol d'une case (ctx.solCase) se dessine par les quatre coins de la case, comme l'herbe et l'eau de la ferme.
// Les bords naturels (fiche 5a) : la frontière entre deux sols ne suit pas la grille des cases.
//   - Un coin prend l'eau dès que deux des quatre cases qui le touchent en sont (la rive suit les
//     cases où l'on ne marche pas) ; sinon, le sol qui pèse le plus parmi les seize cases autour,
//     chaque poids poussé par un bruit propre à ce sol : une frontière en biais devient une ligne en
//     biais, qui ondule, et non un escalier.
//   - Les tuiles de bord de assets/sols_monde.png sont tracées comme des « carrés qui marchent »
//     (scripts/carte/sols_monde.py) : la frontière y coupe chaque côté en son milieu et va droit
//     d'un côté à l'autre (une ligne à 45° le long d'une diagonale de coins), ondulée par un bruit,
//     en trois variantes ; les sols doux (les herbes, le sable, la vase…) ont un bord tramé.
//   - Le chemin : une bande autour du fil lissé de chaque chemin du plan (LARGEUR_CHEMIN cases de
//     demi-largeur, ± un bruit), et non trois cases en carré autour de chacune ; aux abords de la
//     ferme, la règle d'avant (son raccord avec la sortie de la ferme ne bouge pas).
//   - L'eau profonde : un coin d'eau sans terre dans un rond de PROFOND coins (± un bruit), posée
//     sur l'eau peu profonde par les tuiles de la planche des sols (même tracé que les bords).
// Puis :
//   - une case toute d'herbe (la prairie) : exactement comme la prairie d'avant (monde.js, étape 3) :
//     l'herbe de herbe_chemin, ses trois teintes et leurs raccords ; ses chemins, aux abords de la
//     ferme par les raccords de herbe_chemin, ailleurs le chemin posé sur l'herbe ;
//   - (sur l'île, la scène peint au pixel les cases près d'une frontière : js/engine/ile/lisieres.js ; ces tuiles de bord
//     n'y servent plus que de repli) une case où se touchent des sols différents : le sol le plus bas (SOLS, dans l'ordre :
//     l'herbe, le sable… la neige) en entier, puis chaque sol plus haut posé sur ses coins (les
//     tuiles « bord » de assets/sols_monde.png) ;
//   - une case qui touche l'eau : l'eau de la planche de la ferme (ses tuiles animées : la scène
//     les anime, js/carte/ferme/eau-monde.js), l'eau profonde sur ses coins, puis la terre posée sur
//     ses coins par une rive (rive_herbe pour l'herbe, rive_sable au bout d'un chemin, les tuiles
//     « rive » des autres sols), d'un seul sol ;
//   - un chemin hors de l'herbe : le chemin de la ferme posé sur ses coins ; sur une rivière, un
//     gué (des pierres plates : on y passe à pied).
//
// Une tuile est un nombre : moins de SOLS_MONDE.DECALAGE, le numéro (gid) d'une tuile de la planche
// de la ferme (assets/farm_spring_summer.png, planche.js) ; à partir de lui, DECALAGE + le numéro
// d'une tuile de assets/sols_monde.png (16 colonnes, à partir de 0).

export const SOLS_MONDE = {
  fichier: 'sols_monde.png', colonnes: 16, DECALAGE: 8192,
  // dans l'ordre de la planche (scripts/carte/sols_monde.py, SOLS), du plus bas au plus haut : un
  // sol plus haut se pose sur un plus bas par ses bords (le sable sur l'herbe, la mousse sur les
  // feuilles, la vase sur l'eau basse…)
  sols: ['sable', 'galets', 'eau_basse', 'vase', 'terre', 'lande', 'feuilles', 'aiguilles', 'mousse', 'eboulis', 'roche', 'falaise', 'neige'],
  // les rangées de chaque sol dans la planche : 1 de sols pleins (16 variantes), BORDS de bords
  // sur un sol plus bas, RIVES de rives sur l'eau (16 tuiles de coins chacune) ; puis CHEMINS
  // rangées du chemin posé sur un autre sol que l'herbe (ou sur l'herbe, loin de la ferme), une de
  // gués, une d'eau profonde posée sur l'eau peu profonde
  BORDS: 3, RIVES: 2, CHEMINS: 3,
  // les couches d'une case au plus (l'eau, le profond, la rive, trois sols, le chemin, le gué)
  COUCHES: 8,
  // le bord de la région dessiné en plus (une case de chaque côté : la scène en déborde d'autant,
  // CarteKit.REGION.bord)
  BORD: 1,
  // la montagne : la roche nue au-dessus de ce relief, des éboulis dessous
  ROCHE: 0.8,
  // la plage : des galets là où ce bruit (PAS_GALETS cases) dépasse GALETS
  GALETS: 0.62, PAS_GALETS: 18,
  // les sols de chaque biome, par taches (un bruit de PAS_TACHES cases, SOUS_SOLS) : le marais,
  // de l'eau basse où le bruit passe EAU_BASSE ; la lande, de la terre nue au-delà de TERRE ; la
  // forêt, des aiguilles au-dessus d'un relief AIGUILLES, de la mousse au-dessus d'une humidité
  // MOUSSE, des feuilles ailleurs (le bruit déplace ces seuils de ± TACHES)
  PAS_TACHES: 7, EAU_BASSE: 0.56, TERRE: 0.66, AIGUILLES: 0.54, MOUSSE: 0.7, TACHES: 0.12,
  // les bords naturels (voir solDeRegion) : le poids des cases autour d'un coin (les quatre qui
  // le touchent, les huit d'à côté, les quatre des angles), un bruit de PAS_BORDS coins qui pousse
  // la frontière de ± BRUIT_BORDS ; le chemin, une bande de LARGEUR_CHEMIN cases de demi-largeur
  // autour de son fil, ± BRUIT_CHEMIN (pas à moins de PRES_FERME cases de la ferme : son raccord)
  PROFOND: [1.8, 3.6],
  POIDS: [1, 0.37, 0.14], PAS_BORDS: 5, BRUIT_BORDS: 1.5, DERIVE: 4, PAS_DERIVE: 8,
  LARGEUR_CHEMIN: 1.5, PAS_CHEMIN: 6, BRUIT_CHEMIN: 0.55, PRES_FERME: 6,
};
const D = SOLS_MONDE.DECALAGE, NS = SOLS_MONDE.sols.length;
const RS = 1 + SOLS_MONDE.BORDS + SOLS_MONDE.RIVES;
const tuile = (k) => D + k;
const plein = (s, v) => tuile(RS * s * 16 + v);
const bord = (s, m, j) => tuile((RS * s + 1 + j) * 16 + m);
const rive = (s, m, j) => tuile((RS * s + 1 + SOLS_MONDE.BORDS + j) * 16 + m);
const cheminSur = (m, j) => tuile((RS * NS + j) * 16 + m);
const gue = (v) => tuile((RS * NS + SOLS_MONDE.CHEMINS) * 16 + v);
const profond = (m) => tuile((RS * NS + SOLS_MONDE.CHEMINS + 1) * 16 + m);

// Les sols d'un coin, du plus bas au plus haut (un sol plus haut se pose sur un plus bas) : l'eau,
// l'herbe, puis ceux de la planche (2 + leur rang dans SOLS_MONDE.sols).
const EAU = 0, HERBE = 1;
const SOL = Object.fromEntries(SOLS_MONDE.sols.map((n, k) => [n, 2 + k]));
// (le code de chaque sol par son nom, l'herbe comprise : les tables de la végétation ; l'eau : 0)
export const CODES_SOLS = Object.assign({ herbe: HERBE }, SOL);

// La couleur unie de chaque biome (dans l'ordre de BIOMES), pour le sol provisoire d'une région
// pas encore faite (la scène la peint ainsi en attendant) : la couleur moyenne de ses sols (celles
// que donne scripts/carte/sols_monde.py ; le marais, sa vase et un peu d'eau basse ; l'eau et
// l'herbe, celles des tuiles de la ferme).
export const COULEURS_BIOMES = {
  mer: '#2461aa', plage: '#dbc28a', falaise: '#736960', prairie: '#84a93c', foret: '#5c6528', marais: '#596a46',
  lande: '#929c3e', montagne: '#8a8278', sommet: '#eaf0f9', lac: '#4facd3', riviere: '#4facd3',
};

// Un nombre au hasard pour la case i (toujours le même pour une même graine) : la variante de ses tuiles.
export function hasardCase(g0, i) {
  let h = (g0 ^ Math.imul(i + 1, 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return (h ^ (h >>> 16)) >>> 0;
}

/* ---------- une région ---------- */

// solDeRegion(ctx, rx, ry) → ctx.finRegion({ cle, x0, y0, l, h (le rectangle des cases peintes : la région et
// BORD case autour, borné au monde), couches (Uint16Array, COUCHES tuiles par case de ce rectangle, rangée par
// rangée ; 0 : rien), cx0, cy0, cl, ch (la région elle-même) }, t0) : ce que l'île en fait (js/engine/ile/scene.js).
export function solDeRegion(ctx, rx, ry) {
  const t0 = Date.now();
  const { cadre, ferme, taille } = ctx, W = cadre.LARGEUR, H = cadre.HAUTEUR, F = cadre.FERME;
  const fv = F.LARGEUR + 1, B = SOLS_MONDE.BORD, K = SOLS_MONDE.COUCHES;
  const cx0 = rx * taille, cy0 = ry * taille, cl = Math.max(0, Math.min(taille, W - cx0)), chh = Math.max(0, Math.min(taille, H - cy0));
  const x0 = Math.max(0, cx0 - B), y0 = Math.max(0, cy0 - B), x1 = Math.min(W, cx0 + cl + B), y1 = Math.min(H, cy0 + chh + B);
  const l = x1 - x0, h = y1 - y0;
  // les cases lues : le rectangle et six de plus autour (bornées au monde : la case du bord)
  const S = SOLS_MONDE;
  const M = 6, gx0 = x0 - M, gy0 = y0 - M, gw = l + 2 * M, gh = h + 2 * M;
  // (le sol de chaque case : ctx.solCase)
  const RD = Math.ceil(S.DERIVE), bw = gw + 2 * RD, bh = gh + 2 * RD, brut = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y++) {
    const wy = Math.min(H - 1, Math.max(0, gy0 - RD + y));
    for (let x = 0; x < bw; x++) {
      const wx = Math.min(W - 1, Math.max(0, gx0 - RD + x)), i = wy * W + wx;
      brut[y * bw + x] = ctx.solCase(i);
    }
  }
  const gSol = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) gSol[y * gw + x] = brut[(y + RD) * bw + x + RD];
  // les coins : de (x0 - 4, y0 - 4) à (x1 + 4, y1 + 4). Les bords naturels : l'eau d'un coin reste
  // celle de ses quatre cases (dès que deux en sont : la rive suit les cases où l'on ne marche pas) ;
  // sinon, le sol d'un coin n'est plus le plus présent de ses quatre cases (un escalier, case par
  // case, le long d'une frontière en biais) mais celui qui pèse le plus parmi les seize cases
  // autour (POIDS : les quatre qui le touchent, les huit d'à côté, les quatre des angles), chaque
  // poids poussé par un bruit propre à ce sol (± BRUIT_BORDS, PAS_BORDS coins) : la frontière
  // s'arrondit et ondule, à l'échelle de quelques cases. Une étendue d'un seul sol (la prairie
  // autour de la ferme) ne change pas.
  const [P0, P1, P2] = S.POIDS, cv = W + 1, CC = ctx.cheminCoins;
  const cw = l + 9, chc = h + 9, kx0 = x0 - 4, ky0 = y0 - 4;
  const cSol = new Uint8Array(cw * chc), cCh = new Uint8Array(cw * chc), cTe = new Uint8Array(cw * chc), cDeep = new Uint8Array(cw * chc);
  const poids = new Float32Array(2 + NS), vus = [];
  // (le coin (X, Y), de sol s, est-il du chemin, d'après ces cases et ces coins des chemins ? Aux abords de la ferme,
  // le chemin d'avant : un coin dont deux des quatre cases sont du chemin ; son raccord avec celui de la ferme ne
  // bouge pas)
  const coinChemin = (s, X, Y, chemins, coins) => {
    if (X >= F.X - S.PRES_FERME && Y >= F.Y - S.PRES_FERME && X <= F.X + F.LARGEUR + S.PRES_FERME && Y <= F.Y + F.HAUTEUR + S.PRES_FERME) {
      let n = 0;
      for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) {
        const x2 = Math.min(W - 1, Math.max(0, X + dx)), y2 = Math.min(H - 1, Math.max(0, Y + dy));
        if (chemins[y2 * W + x2] === 1) n++;
      }
      return s !== EAU && n >= 2 ? 1 : 0;
    }
    return s !== EAU && s !== SOL.falaise && s !== SOL.neige && X >= 0 && Y >= 0 && X <= W && Y <= H && coins[Y * cv + X] ? 1 : 0;
  };
  for (let y = 0; y < chc; y++) {
    for (let x = 0; x < cw; x++) {
      const X = kx0 + x, Y = ky0 + y, k = y * cw + x;
      if (X >= F.X && Y >= F.Y && X <= F.X + F.LARGEUR && Y <= F.Y + F.HAUTEUR) {
        // un coin de la ferme (son bord) : le sien
        const s = ferme.sommets[(Y - F.Y) * fv + X - F.X];
        cSol[k] = s === 2 ? EAU : HERBE; cCh[k] = s === 1 ? 1 : 0; cTe[k] = ferme.teintes[(Y - F.Y) * fv + X - F.X];
        continue;
      }
      const g = (Y - 1 - gy0) * gw + X - 1 - gx0;   // la case haut-gauche du coin
      const a = gSol[g], b2 = gSol[g + 1], c2 = gSol[g + gw], d = gSol[g + gw + 1];
      let s = EAU;
      if ((a === EAU) + (b2 === EAU) + (c2 === EAU) + (d === EAU) < 2) {
        // (seize cases du même sol, le cas de presque tous les coins : ce sol)
        let seul = a === EAU ? b2 === EAU ? c2 : b2 : a, un = true;
        for (let dy = -1; dy <= 2 && un; dy++) for (let dx = -1; dx <= 2; dx++) { const v = gSol[g + dy * gw + dx]; if (v !== EAU && v !== seul) { un = false; break; } }
        if (!un) {
          for (const v of vus) poids[v] = 0;
          vus.length = 0;
          for (let dy = -1; dy <= 2; dy++) {
            for (let dx = -1; dx <= 2; dx++) {
              const v = gSol[g + dy * gw + dx];
              if (v === EAU) continue;
              const bx = dx === 0 || dx === 1, by = dy === 0 || dy === 1;
              if (!poids[v]) vus.push(v);
              poids[v] += bx && by ? P0 : bx || by ? P1 : P2;
            }
          }
          const n1 = ctx.bords(X, Y) - 0.5, n2 = ctx.bords2(X, Y) - 0.5;
          let best = -1;
          // (la falaise et la neige des sommets, où l'on ne marche pas, ne prennent un coin que si
          // toutes ses cases de terre en sont : leur sol reste dans leurs cases, sous les falaises
          // en relief, sans déborder sur la case où l'on marche)
          const tout = (v) => (a === EAU || a === v) && (b2 === EAU || b2 === v) && (c2 === EAU || c2 === v) && (d === EAU || d === v);
          if ((poids[SOL.falaise] && !tout(SOL.falaise)) || (poids[SOL.neige] && !tout(SOL.neige))) {
            if (!tout(SOL.falaise)) poids[SOL.falaise] = 0;
            if (!tout(SOL.neige)) poids[SOL.neige] = 0;
          }
          for (const v of vus) {
            if (!poids[v]) continue;
            const p = poids[v] * (1 + S.BRUIT_BORDS * 2 * (n1 * Math.cos(v * 2.4) + n2 * Math.sin(v * 2.4)));
            if (p > best || (p === best && v > seul)) { best = p; seul = v; }
          }
        }
        s = seul;
      }
      cSol[k] = s;
      cCh[k] = coinChemin(s, X, Y, ctx.chemins, CC);
      // (fiche I2 : la nature lit les chemins du plan, quoi que possède le joueur)
      cTe[k] = ctx.teinte(X - F.X, Y - F.Y);
    }
  }
  // l'eau profonde : un coin d'eau sans terre dans un rond de PROFOND coins de rayon (± un bruit :
  // la limite du profond ondule, sans suivre l'escalier de la rive)
  for (let y = 3; y < chc - 3; y++) {
    for (let x = 3; x < cw - 3; x++) {
      let p = cSol[y * cw + x] === EAU;
      let terre = false;
      for (let dy = -3; dy <= 3 && p && !terre; dy++) for (let dx = -3; dx <= 3; dx++) if (cSol[(y + dy) * cw + x + dx] !== EAU) { terre = true; break; }
      if (p && terre) {
        const R = S.PROFOND[0] + (S.PROFOND[1] - S.PROFOND[0]) * ctx.bords(kx0 + x, ky0 + y), R2 = R * R;
        for (let dy = -3; dy <= 3 && p; dy++) for (let dx = -3; dx <= 3 && p; dx++) if (dx * dx + dy * dy <= R2 && cSol[(y + dy) * cw + x + dx] !== EAU) p = false;
      }
      cDeep[y * cw + x] = p ? 1 : 0;
    }
  }
  const couches = new Uint16Array(l * h * K);
  const masque = (f, k) => (f(k) ? 8 : 0) | (f(k + 1) ? 4 : 0) | (f(k + cw) ? 2 : 0) | (f(k + cw + 1) ? 1 : 0);
  // (les sols pleins : les variantes 0 à 11 le plus souvent, 12 à 15, avec un détail, une fois sur
  // six ; les bords, les rives, le chemin : leurs variantes)
  const variante = (r) => ((r % 100) < 84 ? (r >>> 8) % 12 : 12 + ((r >>> 12) % 4));
  const vb = (r) => (r >>> 20) % S.BORDS, vr = (r) => (r >>> 22) % S.RIVES, vc = (r) => (r >>> 24) % S.CHEMINS;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < l; x++) {
      const X = x0 + x, Y = y0 + y;
      if (X >= F.X && Y >= F.Y && X < F.X + F.LARGEUR && Y < F.Y + F.HAUTEUR) continue;   // la ferme
      const i = Y * W + X, o = (y * l + x) * K, k = (Y - ky0) * cw + X - kx0;
      const r = hasardCase(ctx.g0, i);
      const ks = [k, k + 1, k + cw, k + cw + 1];
      let n = 0;
      const pose = (v) => { couches[o + n++] = v; };
      const s0 = cSol[k], s1 = cSol[k + 1], s2 = cSol[k + cw], s3 = cSol[k + cw + 1];
      const t0 = cTe[k], t1 = cTe[k + 1], t2 = cTe[k + cw], t3 = cTe[k + cw + 1];
      const hh = Math.min(t0, t1, t2, t3);
      const terre = (q) => cSol[q] !== EAU;
      const nCh = masque((q) => cCh[q] === 1, k);
      if (s0 === EAU || s1 === EAU || s2 === EAU || s3 === EAU) {
        // l'eau, puis la terre sur ses coins (une rive), puis le chemin, le gué
        const nd = masque((q) => cDeep[q] === 1, k);
        // (l'eau de la ferme, peu profonde ou profonde ; entre les deux, l'eau profonde de la planche
        // des sols posée sur ses coins : sa limite suit la courbe de la rive)
        const f = nd === 15 ? 8 + (((r >>> 4) % 100) < 70 ? ((r >>> 12) & 1 ? 2 : 0) : (r >>> 16) % 8) : nd === 0 && (r % 100) >= 70 ? 1 + ((r >>> 8) % 7) : 0;
        pose(blocGid('eau', f));
        if (nd && nd !== 15) pose(profond(nd));
        // (une rive n'a qu'un sol, celui de la plupart de ses coins de terre, le sable avant l'herbe : la frontière de
        // deux sols s'arrête à la case d'avant, js/engine/ile/lisieres.js)
        let seul = EAU, voix = 0;
        for (const q of ks) {
          const c = cSol[q];
          if (c === EAU) continue;
          const v = ks.filter((p) => cSol[p] === c).length + (c === SOL.sable ? 0.5 : 0);
          if (v > voix) { voix = v; seul = c; }
        }
        if (seul !== EAU) {
          const m = masque(terre, k);
          if (seul === HERBE) pose(ks.every((q) => !terre(q) || cCh[q]) ? blocGid('rive_sable', m) : blocGid('rive_herbe', hh * 16 + m));
          else pose(rive(seul - 2, m, vr(r)));
        }
        if (nCh) pose(cheminSur(nCh, vc(r)));
        if (ctx.chemins[i] === 2) pose(gue(r % 8));
      } else if (s0 === HERBE && s1 === HERBE && s2 === HERBE && s3 === HERBE) {
        // la prairie, comme avant ; le chemin, aux abords de la ferme, par ses raccords (comme à sa
        // sortie), ailleurs posé sur l'herbe (son bord suit la courbe, pas l'escalier des cases)
        const abords = X >= F.X - S.PRES_FERME && Y >= F.Y - S.PRES_FERME && X < F.X + F.LARGEUR + S.PRES_FERME && Y < F.Y + F.HAUTEUR + S.PRES_FERME;
        if (nCh === 15) pose(blocGid('herbe_chemin', 4 * 16 + (r % 8)));
        else if (nCh && abords) pose(blocGid('herbe_chemin', (5 + hh * 2) * 16 + nCh));
        else {
          if (Math.max(t0, t1, t2, t3) > hh) pose(blocGid('herbe_chemin', (13 + hh) * 16 + masque((q) => cTe[q] > hh, k)));
          else pose(blocGid('herbe_chemin', hh * 16 + (r % 16)));
          if (nCh) pose(cheminSur(nCh, vc(r)));
        }
      } else if (nCh === 15) {
        pose(blocGid('herbe_chemin', 4 * 16 + (r % 8)));
      } else {
        // des sols différents : le plus bas en entier, les autres sur leurs coins
        const bas = Math.min(s0, s1, s2, s3);
        pose(bas === HERBE ? blocGid('herbe_chemin', hh * 16 + (r % 16)) : plein(bas - 2, variante(r)));
        for (let c = bas + 1; c < 2 + NS; c++) if (ks.some((q) => cSol[q] === c)) pose(bord(c - 2, masque((q) => cSol[q] >= c, k), vb(r)));
        if (nCh) pose(cheminSur(nCh, vc(r)));
      }
    }
  }
  // (l'île de 300 × 300, docs/jeu.md : le reste vient d'elle, js/engine/ile/scene.js)
  return ctx.finRegion({ cle: rx + ',' + ry, x0, y0, l, h, couches, cx0, cy0, cl, ch: chh }, t0);
}

/* ---------- le serveur d'un monde en ligne ---------- */

// I9b : le serveur d'un monde en ligne bornait le sol du grand monde qu'il gardait (worker/src : limiterSolDirect).
// L'île garde le sien (js/engine/ile/scene.js) : il n'y a plus rien à borner ici.
export function limiterSolDirect() {}
