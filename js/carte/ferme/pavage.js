/* carte/ferme/pavage.js — la scène de la ferme : les pavés et les trottoirs du village, peints dans le sol.
 *
 * Les sols « pave » et « trottoir » (data/recipes.json ATELIER.BLOCS, pavage : leur genre) ne sont pas des images :
 * comme le chemin posé, ils sont peints une fois dans le canevas du sol (sol.js paintMonde → peintPaves), case par
 * case ; rien de plus à chaque image. Les dessins viennent de assets/pavage.png (scripts/carte/pavage.py, tirée de la
 * planche de l'utilisateur) : les pavés (tuiles de 32 px, une pour deux cases de côté, tirée par bloc), les dalles du
 * trottoir (une par case), et les rampes de nuances des bordures.
 *
 * La démarcation (docs/jeu.md, « Paver la place ») : le bord d'une case pavée est à moitié pavé, à moitié ce qui la
 * touche — le trottoir (sa dalle, sa bordure dont on voit la face quand il est au nord), ou une petite bordure de
 * pierres et l'herbe (le sol de l'île, laissé visible) pour toute autre voisine. La moitié (DEMI px) quand la case
 * d'en face est pavée, ETROIT px sinon (une allée d'une case garde ses pavés entre deux bordures). Un coin rentrant
 * (la diagonale seule n'est pas pavée) prend le coin de ce qui la touche, à la taille des bandes de ses voisines :
 * le tracé reste continu. Un trottoir qui touche l'herbe montre sa bordure, et sa face au sud, dans sa case.
 * Le mur d'un bâtiment bordé de pavés (MUR, le projet « Des trottoirs » fini : js/engine/trottoirs.js
 * mursBordesDePave) n'est pas peint, mais la case pavée qui le touche lui laisse une demi-case de trottoir (pas
 * d'herbe entre la rue et la maison).
 *
 * PAVAGE (exposé pour les tests, tests/engine/pavage.test.mjs) : la classe de chaque pixel (bandes, coins).
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const T = 16;
  const AUTRE = 0;
  const PAVE = 1;
  const TROTTOIR = 2;
  const MUR = 3; // le mur d'un bâtiment bordé de pavés : la bande de la case pavée qui le touche est un trottoir
  const DEMI = 8; // la bande au bord d'une case pavée (px) : la moitié de la case…
  const ETROIT = 2; // …ou presque rien quand la case d'en face n'est pas pavée non plus (une allée d'une case)
  const MARGE = 4; // les pixels des cases voisines lus autour d'une case (ses bordures)
  const FEN = T + 2 * MARGE;
  // l'atlas (scripts/carte/pavage.py) : les pavés (7 tuiles de 32 px, rangées 0 à 31), les dalles (8, rangées 32 à
  // 47), les rampes (128 nuances, rangées 48 à 51)
  const ATLAS = { pave: 0, dalle: 32, rampes: 48, nRampe: 128 };
  const NPAVES = 4;
  const R_BORDURE = 0;
  const R_DESSUS = 1;
  const R_FACE = 2;
  const R_JOINT = 3;
  const SORTES = { pave: PAVE, trottoir: TROTTOIR };

  // un hasard fixe tiré d'entiers (0 … 1)
  const hasard = (a, b, s) => {
    let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1274126177)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) & 0xffff) / 65535;
  };

  /* ---------- la géométrie : la classe de chaque pixel ---------- */

  // Les côtés : [dc, dr] ; N, S, O, E.
  const COTES = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];

  /**
   * La géométrie du pavage d'une carte de W cases de large : genre(i) → AUTRE, PAVE ou TROTTOIR.
   * → { bandes(i) : [n, s, o, e] (px, 0 sans bande), classe(gx, gy) : le genre du pixel (px de carte) }.
   */
  function geometrie(genre, W) {
    const g = (c, r) => (c < 0 || c >= W || r < 0 ? AUTRE : genre(r * W + c));
    const memo = new Map();
    // la largeur de la bande du côté k de la case pavée (c, r)
    const bande = (c, r, k) => {
      const [dc, dr] = COTES[k];
      const v = g(c + dc, r + dr);
      if (v === PAVE) return 0;
      if (v === MUR) return DEMI;
      return g(c - dc, r - dr) === PAVE ? DEMI : ETROIT;
    };
    const bandes = (c, r) => {
      const i = r * W + c;
      let b = memo.get(i);
      if (!b) {
        b = [bande(c, r, 0), bande(c, r, 1), bande(c, r, 2), bande(c, r, 3)];
        memo.set(i, b);
      }
      return b;
    };
    function classe(gx, gy) {
      const c = Math.floor(gx / T);
      const r = Math.floor(gy / T);
      const k = g(c, r);
      if (k !== PAVE) return k;
      const x = gx - c * T;
      const y = gy - r * T;
      const [bn, bs, bo, be] = bandes(c, r);
      // les bandes (le trottoir l'emporte où deux se croisent)
      let pris = -1;
      const prend = (v) => {
        if (pris !== TROTTOIR) pris = v === MUR ? TROTTOIR : v;
      };
      if (y < bn) prend(g(c, r - 1));
      if (y >= T - bs) prend(g(c, r + 1));
      if (x < bo) prend(g(c - 1, r));
      if (x >= T - be) prend(g(c + 1, r));
      if (pris >= 0) return pris;
      // les coins rentrants : la diagonale seule n'est pas pavée ; le coin à la taille des bandes des voisines
      for (const [dc, dr] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        const kd = g(c + dc, r + dr);
        if (kd === PAVE || g(c + dc, r) !== PAVE || g(c, r + dr) !== PAVE) continue;
        // la largeur : la bande de la voisine du dessus/dessous de son côté ; la hauteur : celle de la voisine de côté
        const larg = bandes(c, r + dr)[dc < 0 ? 2 : 3];
        const haut = bandes(c + dc, r)[dr < 0 ? 0 : 1];
        const dansX = dc < 0 ? x < larg : x >= T - larg;
        const dansY = dr < 0 ? y < haut : y >= T - haut;
        if (dansX && dansY) return kd === MUR ? TROTTOIR : kd;
      }
      return PAVE;
    }
    return { bandes: (i) => bandes(i % W, Math.floor(i / W)), classe };
  }

  /* ---------- les couleurs ---------- */

  // La distance (de Tchebychev, jusqu'à MARGE) de chaque pixel de la fenêtre au plus proche pixel où `oui` : deux
  // passes.
  function distances(cl, oui) {
    const d = new Uint8Array(FEN * FEN);
    for (let k = 0; k < d.length; k++) d[k] = oui(cl[k]) ? 0 : 99;
    for (let y = 0; y < FEN; y++)
      for (let x = 0; x < FEN; x++) {
        const k = y * FEN + x;
        if (!d[k]) continue;
        let m = d[k];
        if (x) m = Math.min(m, d[k - 1] + 1);
        if (y) {
          m = Math.min(m, d[k - FEN] + 1);
          if (x) m = Math.min(m, d[k - FEN - 1] + 1);
          if (x < FEN - 1) m = Math.min(m, d[k - FEN + 1] + 1);
        }
        d[k] = m;
      }
    for (let y = FEN - 1; y >= 0; y--)
      for (let x = FEN - 1; x >= 0; x--) {
        const k = y * FEN + x;
        if (!d[k]) continue;
        let m = d[k];
        if (x < FEN - 1) m = Math.min(m, d[k + 1] + 1);
        if (y < FEN - 1) {
          m = Math.min(m, d[k + FEN] + 1);
          if (x < FEN - 1) m = Math.min(m, d[k + FEN + 1] + 1);
          if (x) m = Math.min(m, d[k + FEN - 1] + 1);
        }
        d[k] = m;
      }
    return d;
  }

  // Le nombre de pixels, en ligne droite dans la direction (dx, dy), jusqu'au premier où `oui` (99 au-delà de la
  // marge).
  function ligne(cl, x, y, dx, dy, oui) {
    for (let d = 1; d <= MARGE; d++) {
      const xx = x + dx * d;
      const yy = y + dy * d;
      if (xx < 0 || yy < 0 || xx >= FEN || yy >= FEN) return 99;
      if (oui(cl[yy * FEN + xx])) return d;
    }
    return 99;
  }

  const estAutre = (k) => k === AUTRE;
  const estTrottoir = (k) => k === TROTTOIR;
  // (le mur au bout d'un trottoir le prolonge : pas de bordure contre la maison)
  const nonTrottoir = (k) => k !== TROTTOIR && k !== MUR;
  const herbeOuMur = (k) => k === AUTRE || k === MUR;

  // Le pinceau d'une case : ses distances, l'atlas, la tuile de pavés et la dalle tirées, et les deux gestes (mettre
  // un pixel de l'atlas, une nuance d'une rampe).
  function pinceau(px, cl, gx, gy, A) {
    const mettre = (k, x, y) => {
      const o = (y * A.width + x) * 4;
      px[k] = A.data[o];
      px[k + 1] = A.data[o + 1];
      px[k + 2] = A.data[o + 2];
      px[k + 3] = 255;
    };
    const bx = Math.floor(gx / 32);
    const by = Math.floor(gy / 32);
    return {
      px,
      cl,
      dH: distances(cl, estAutre),
      dT: distances(cl, estTrottoir),
      dNT: distances(cl, nonTrottoir),
      // (une des NPAVES tuiles aux joints verts, scripts/carte/pavage.py PAVES)
      tuilePave: Math.floor(hasard(bx, by, 5) * NPAVES),
      dalle: Math.floor(hasard(gx, gy, 11) * 8),
      mettre,
      // une nuance t (0 sombre … 1 clair) de la rampe r, un peu tirée par la pierre et le pixel
      nuance(k, r, t, pierre, x, y) {
        const j = (hasard(pierre, r, 7) - 0.5) * 0.14 + (hasard(x, y, r) - 0.5) * 0.06;
        const n = Math.max(0, Math.min(ATLAS.nRampe - 1, Math.round((t + j) * (ATLAS.nRampe - 1))));
        mettre(k, n, ATLAS.rampes + r);
      },
    };
  }

  // La petite bordure (un pixel pavé à moins de 4 px de l'herbe) : des pierres de 8 px en long du bord ; le bord vers
  // l'herbe éclairé au nord et à l'ouest, dans l'ombre au sud et à l'est.
  function pixelBordure(P, k, x, y, X, Y, d) {
    const { cl, nuance } = P;
    const vers = (dx, dy) => ligne(cl, x + MARGE, y + MARGE, dx, dy, estAutre);
    const v = Math.min(vers(0, -1), vers(0, 1));
    const hz = Math.min(vers(-1, 0), vers(1, 0));
    const le = v <= hz ? X : Y;
    if (v !== hz && (le & 7) === 0) return nuance(k, R_JOINT, 0.5, le, x, y);
    let t = [0.6, 0.88, 0.62][d - 1];
    if (d === 1 && vers(0, 1) === 1) t = 0.32;
    else if (d === 1 && vers(1, 0) === 1) t = 0.45;
    else if (d === 1 && vers(0, -1) === 1) t = 0.78;
    return nuance(k, R_BORDURE, t, le >> 3, X, Y);
  }

  function pixelPave(P, k, x, y, X, Y, w) {
    const { cl, dH, dT, nuance, px } = P;
    const faceT = ligne(cl, x + MARGE, y + MARGE, 0, -1, estTrottoir);
    // la face de la bordure du trottoir au nord : claire en haut, sombre au pied ; un joint toutes les 8 px
    if (faceT <= 3 && (X & 7) === 0) return nuance(k, R_JOINT, 0.35, X, x, y);
    if (faceT <= 3) return nuance(k, R_FACE, [0.72, 0.45, 0.18][faceT - 1], X >> 3, X, Y);
    if (dH[w] <= 3) return pixelBordure(P, k, x, y, X, Y, dH[w]);
    if (dH[w] === 4) return nuance(k, R_JOINT, 0.55, X, x, y); // le joint entre la bordure et les pavés
    if (dT[w] === 1) return nuance(k, R_JOINT, 0.3, X, x, y); // l'ombre au pied du trottoir
    P.mettre(k, P.tuilePave * 32 + (X & 31), ATLAS.pave + (Y & 31));
    if (dT[w] === 2) for (let o = 0; o < 3; o++) px[k + o] = Math.floor(px[k + o] * 0.86); // l'occlusion
    return undefined;
  }

  function pixelTrottoir(P, k, x, y, X, Y, w) {
    const { cl, dNT, nuance } = P;
    const bas = ligne(cl, x + MARGE, y + MARGE, 0, 1, nonTrottoir);
    const sous = bas <= MARGE ? cl[(y + MARGE + bas) * FEN + x + MARGE] : -1;
    // le bord du trottoir sur l'herbe, au sud : sa face dans sa case (contour, face, arête claire)
    if (sous === AUTRE && bas === 4) return nuance(k, R_DESSUS, 0.95, X >> 3, X, Y);
    if (sous === AUTRE && bas === 1) return nuance(k, R_JOINT, 0.12, X, x, y);
    if (sous === AUTRE && bas <= 3 && (X & 7) === 0) return nuance(k, R_JOINT, 0.3, X, x, y);
    if (sous === AUTRE && bas <= 3) return nuance(k, R_FACE, bas === 3 ? 0.55 : 0.28, X >> 3, X, Y);
    // l'arête de la bordure, au-dessus de sa face (sur les pavés)
    if (sous === PAVE && bas <= 2) return nuance(k, R_DESSUS, bas === 1 ? 0.97 : 0.78, X >> 3, X, Y);
    // la bordure sur ses autres côtés : un contour, puis son dessus (plus clair au nord et à l'ouest)
    if (dNT[w] === 1) return nuance(k, R_JOINT, 0.22, X, x, y);
    if (dNT[w] <= 3) {
      const est = ligne(cl, x + MARGE, y + MARGE, 1, 0, nonTrottoir) <= 3;
      return nuance(k, R_DESSUS, (dNT[w] === 2 ? 0.88 : 0.7) - (est ? 0.18 : 0), (X >> 3) + (Y >> 3) * 31, X, Y);
    }
    return P.mettre(k, P.dalle * 16 + (X & 15), ATLAS.dalle + (Y & 15));
  }

  // l'herbe : un contour sombre, à demi transparent, le long de la bordure ; ailleurs transparente (le sol de l'île)
  function pixelHerbe(P, k, x, y, X, w) {
    const { cl, dT } = P;
    const bord = dT[w] === 1 || [cl[w + FEN], cl[w - FEN], cl[w - 1], cl[w + 1]].some((v) => !herbeOuMur(v));
    if (!bord) return;
    P.nuance(k, R_JOINT, 0.2, X, x, y);
    P.px[k + 3] = 120;
  }

  /**
   * Les pixels d'une case (16 × 16, RGBA dans `px`) : `cl`, la classe de la fenêtre de FEN × FEN px autour d'elle
   * (la case au milieu) ; (gx, gy) son coin, en px de carte ; A, l'atlas lu ({ data, width }).
   */
  function peindreCase(px, cl, gx, gy, A) {
    const P = pinceau(px, cl, gx, gy, A);
    for (let y = 0; y < T; y++)
      for (let x = 0; x < T; x++) {
        const w = (y + MARGE) * FEN + x + MARGE;
        const k = (y * T + x) * 4;
        px[k + 3] = 0;
        if (cl[w] === MUR) continue; // (sous le mur : rien)
        if (cl[w] === PAVE) pixelPave(P, k, x, y, gx + x, gy + y, w);
        else if (cl[w] === TROTTOIR) pixelTrottoir(P, k, x, y, gx + x, gy + y, w);
        else pixelHerbe(P, k, x, y, gx + x, w);
      }
  }

  F.PAVAGE = { AUTRE, PAVE, TROTTOIR, MUR, DEMI, ETROIT, SORTES, geometrie, peindreCase, FEN, MARGE };

  if (!F.partie) return;

  F.partie({
    // Le pied (x, y), en px de carte, est-il sur une case pavée ? (les petites plantes n'y poussent pas : vegetation.js)
    surPave(x, y) {
      const G = this.paveGenres;
      return !!(G && G.size && G.has(Math.floor((y - 1) / T) * this.grid.cols + Math.floor(x / T)));
    },

    // Les cases pavées (modèle.paves : [[case, genre]]) : celles qui changent, et leurs voisines à deux cases (leurs
    // bandes en dépendent), sont repeintes.
    syncPaves(paves) {
      if (paves === this.paveSource) return; // (la même disposition : stage.js la garde)
      this.paveSource = paves;
      const neuf = new Map(paves || []);
      const avant = this.paveGenres || new Map();
      const changees = new Set();
      for (const [c, g] of neuf) if (avant.get(c) !== g) changees.add(c);
      for (const c of avant.keys()) if (!neuf.has(c)) changees.add(c);
      if (!changees.size) return;
      this.paveGenres = neuf;
      this.paveGeo = null;
      const W = this.grid.cols;
      const aussi = new Set();
      for (const c of changees)
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) aussi.add(c + dr * W + dc);
      if (this.mapRaw) this.repaintCells(aussi);
      this.pavesSansPlantes();
    },

    // Les petites plantes, les fleurs et l'herbe haute (leurs images, vegetation.js vegBlocOn) sur les cases pavées s'en
    // vont, et ne se touchent plus (pas les arbres ni les rochers) ; elles reviennent si les pavés sont repris et que
    // la région est refaite.
    pavesSansPlantes() {
      const blocs = (this.shownRegions ? this.shownRegions() : []).flatMap((r) => r.vegBlocs || []);
      const petite = (o) => o.herbe || o.genre === 'basse' || o.genre === 'haute';
      const partent = (o) => petite(o) && this.surPave(o.herbe ? o.herbe.x : o.fx, o.herbe ? o.herbe.y : o.fy);
      let parties = 0;
      for (const b of blocs) {
        const n = (b.objets || []).length;
        for (const o of (b.objets || []).filter(partent)) {
          if (o.id && this.mondeObjets && this.mondeObjets.get(o.id) === o) this.mondeObjets.delete(o.id);
          o.img.destroy();
        }
        if (b.objets) b.objets = b.objets.filter((o) => !partent(o));
        parties += n - (b.objets || []).length;
      }
      if (parties && this.vegListesRefaites) this.vegListesRefaites();
    },

    // Les cases pavées parmi `cells`, peintes dans `ctx` (sur le sol, sous les petites plantes).
    peintPaves(ctx, cells) {
      const G = this.paveGenres;
      if (!G || !G.size || !this.has('pavage')) return;
      const W = this.grid.cols;
      if (!this.paveGeo) this.paveGeo = geometrie((i) => G.get(i) || AUTRE, W);
      if (!this.paveAtlas) this.paveAtlasLu();
      const P = this.paveTmp;
      const geo = this.paveGeo;
      for (const i of cells) {
        // une case touchée : pavée, ou à côté d'une pavée (son contour)
        if (!this.presPave(i)) continue;
        const gx = (i % W) * T;
        const gy = Math.floor(i / W) * T;
        for (let y = 0; y < FEN; y++)
          for (let x = 0; x < FEN; x++) P.cl[y * FEN + x] = geo.classe(gx + x - MARGE, gy + y - MARGE);
        peindreCase(P.img.data, P.cl, gx, gy, this.paveAtlas);
        P.ctx.putImageData(P.img, 0, 0);
        ctx.drawImage(P.cv, gx, gy);
      }
    },

    // La case `i` ou une de ses huit voisines est-elle pavée ?
    presPave(i) {
      const G = this.paveGenres;
      const W = this.grid.cols;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (G.has(i + dr * W + dc)) return true;
      return false;
    },

    // L'atlas lu une fois (ses pixels : les nuances), et le petit canevas d'une case.
    paveAtlasLu() {
      const img = this.textures.get('pavage').getSourceImage();
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height;
      const c2 = cv.getContext('2d');
      c2.drawImage(img, 0, 0);
      this.paveAtlas = { data: c2.getImageData(0, 0, img.width, img.height).data, width: img.width };
      const tmp = document.createElement('canvas');
      tmp.width = T;
      tmp.height = T;
      const t2 = tmp.getContext('2d');
      this.paveTmp = { cv: tmp, ctx: t2, img: t2.createImageData(T, T), cl: new Uint8Array(FEN * FEN) };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
