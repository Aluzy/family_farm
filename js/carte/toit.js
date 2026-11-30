/* carte/toit.js — le toit de tuiles d'un bâtiment bâti en blocs, sur toutes les cartes.
 *
 * La ferme (js/carte/ferme/toits.js : un toit sur le dernier niveau de chaque pièce close) pose
 * ce toit, dessiné comme ceux des immeubles de l'ancienne ville vus de 3/4 : un toit
 * à croupes, dont l'emprise est celle du bâtiment, murs compris :
 *   - le pan de devant, face à nous, fait le sommet : il monte de TOIT.monte px au-dessus de
 *     l'emprise, le faîtage en haut, le pan de derrière caché ; aux deux bouts, les croupes en
 *     triangle (la gauche dans la lumière), vues de biais (des rangs serrés, des joints penchés), dont
 *     les arêtiers vont des bouts du faîtage aux angles de devant ; leur haut descend en biais vers
 *     les angles du fond ;
 *   - les tuiles plates du puits (assets/puits_hd.png) : des rangs de 6 px, décalés, des tuiles de
 *     longueurs inégales, chacune son ton, de la mousse par plaques ;
 *   - le faîtage, une ligne de tuiles rondes, entre les deux croupes ;
 *   - le bord sombre, un débord de TOIT.debord px sur les côtés ; sous le pan de devant, l'égout,
 *     la planche de rive et l'ombre du toit sur le haut de la façade.
 *
 *   const { cv, c0, r0, r1, dx, monte } = CarteKit.toit(cases, cols)   // cases : les tuiles couvertes
 *   CarteKit.toit(cases, cols, true)                             // un toit de verre (la Serre)
 *   textures.addCanvas(clé, cv) ; image en (c0 * T − dx, r0 * T − hauteur − monte), origine en haut à gauche
 *
 * Script classique, chargé après le kit (js/carte/kit.js). Voir docs/architecture-phaser.md.
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const T = K.T;
  // la couverture (les tons du toit du puits : la tuile, son arête claire, le rang sombre, le
  // joint), le contour, l'ombrage de chaque pan (le soleil en haut à gauche : le pan
  // de derrière et la croupe gauche dans la lumière, la croupe droite à l'ombre), l'épaisseur du
  // combien le pan de devant monte au-dessus de l'emprise (px), le débord sur les côtés (px), la planche de rive sous l'égout,
  // l'ombre que le toit porte sur la façade
  const R = K.TOIT = {
    tuile: [128, 64, 56], claire: [160, 92, 70], sombre: [72, 38, 32], joint: [92, 48, 40], contour: [40, 31, 31],
    ombrage: { bas: 1, haut: 1.14, gauche: 1.1, droite: 0.78 }, monte: 8, debord: 3,
    planche: [[122, 80, 52], [98, 64, 42]], ombre: 0.35,
  };
  const teinte = (c, f) => (f <= 1 ? c.map((v) => Math.round(v * f)) : c.map((v) => Math.round(v + (255 - v) * (f - 1))));
  const mel = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  // Le toit de verre (la Serre) : des vitres claires, presque transparentes, entre des
  // montants de bois tous les 8 px (des reflets en biais sur les vitres), le faîtage et le bord
  // en bois, comme ses murs (scripts/carte/blocs.py verre_serre).
  const VERRE = { vitre: [196, 232, 226], alpha: 70, reflet: [236, 250, 246], refletAlpha: 150, bois: [138, 96, 58], boisClair: [176, 128, 80], boisSombre: [76, 52, 32] };

  // La couleur et l'opacité du pixel (x, y) d'un pan de verre dont l'égout est du côté `sens`.
  function vitre(x, y, sens) {
    const [a, b] = sens === 'bas' || sens === 'haut' ? [x, y] : [y, x];
    const ta = ((a % 8) + 8) % 8, tb = ((b % 8) + 8) % 8;
    if (ta === 0 || tb === 0) return [teinte(ta === 0 && tb === 0 ? VERRE.boisSombre : VERRE.bois, R.ombrage[sens]), 235];
    if ((ta + tb) % 8 === 3 && ta < 5) return [VERRE.reflet, VERRE.refletAlpha];
    return [teinte(VERRE.vitre, R.ombrage[sens]), VERRE.alpha];
  }

  // (un hasard fixe, de 0 à 1, pour le pixel ou la pièce (a, b))
  const brin = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };

  // La tuile du pixel (x, y) d'un pan dont l'égout est du côté `sens` : les tuiles plates du
  // puits (assets/puits_hd.png). Des rangs de TUILE.rang px, décalés ; dans un rang, des tuiles
  // de TUILE.large px, leurs joints déplacés d'un pixel au hasard (des longueurs inégales) ; chaque
  // tuile prend son ton entre la brique sombre et la claire, le haut du rang dans l'ombre de
  // celui du dessus, le bas éclairé ; çà et là, une tache de mousse.
  const TUILE = { rang: 6, large: 8, tons: [[110, 56, 48], [124, 62, 54], [134, 68, 58], [144, 78, 62]],
    mousse: [[78, 98, 46], [102, 124, 58], [128, 146, 72]], mousseSeuil: 0.78 };
  // (un bruit lent, des cellules de 12 px lissées : où la mousse a pris)
  const lent = (x, y) => {
    const u = x / 12, v = y / 12, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    const sx = fu * fu * (3 - 2 * fu), sy = fv * fv * (3 - 2 * fv);
    const n = (p, q) => brin(p * 13 + 101, q * 17 + 7);
    return n(i, j) * (1 - sx) * (1 - sy) + n(i + 1, j) * sx * (1 - sy) + n(i, j + 1) * (1 - sx) * sy + n(i + 1, j + 1) * sx * sy;
  };
  function tuile(x, y, sens, ombre) {
    const [a, b] = sens === 'bas' || sens === 'haut' ? [x, y] : [y, x];
    const L = TUILE.large, H = TUILE.rang, rang = Math.floor(b / H), dec = (rang * 3) % L;
    const joint = (k) => k * L + dec + Math.round(brin(k, rang * 7 + 1) * 2) - 1;
    let k = Math.floor((a - dec) / L);
    if (a >= joint(k + 1)) k++;
    else if (a < joint(k)) k--;
    const ta = a - joint(k), fin = joint(k + 1) - 1 - a;
    let tb = ((b % H) + H) % H;
    if (sens === 'haut' || sens === 'gauche') tb = H - 1 - tb;
    const base = TUILE.tons[Math.floor(brin(k * 5 + 3, rang) * TUILE.tons.length) % TUILE.tons.length];
    let c;
    if (tb === 0) c = R.sombre;                                       // l'ombre du rang du dessus
    else if (ta === 0) c = tb === 1 ? R.sombre : R.joint;             // le joint
    else if (tb === 1) c = mel(R.joint, base, 0.5);
    else if (tb === H - 1) c = ta === 1 || fin === 0 ? mel(R.joint, base, 0.6) : mel(base, R.claire, 0.55);   // le bas, éclairé, ses coins arrondis
    else c = mel(base, R.claire, (tb - 2) * 0.08 + (brin(a, b) - 0.5) * 0.12);
    // (la mousse : par plaques, au bas des tuiles et dans les joints)
    const m = lent(x, y + 40 * (sens === 'haut'));
    if (m > TUILE.mousseSeuil && tb >= 1 && brin(a * 3, b) < (m - TUILE.mousseSeuil) * 16) c = TUILE.mousse[Math.min(2, Math.floor(brin(a, b * 5) * 2 + (tb >= H - 2 ? 1 : 0)))];
    return teinte(c, R.ombrage[ombre || sens]);
  }

  // L'image d'un toit : un canevas qui couvre les cases `cases` (de la grille à `cols`
  // colonnes) et le débord ; { cv, c0, r0, r1, dx } (dx : le débord, à gauche des cases).
  // `verre` : un toit de verre (la Serre), on voit au travers.
  // (tous les toits ont les tuiles du puits : les hameaux qui demandaient l'ardoise, le chaume ou les
  // roseaux aussi)
  function toit(cases, cols, verre = false) {
    const S = new Set(cases);
    let c0 = Infinity, c1 = -Infinity, r0 = Infinity, r1 = -Infinity;
    for (const t of cases) {
      const c = t % cols, r = Math.floor(t / cols);
      c0 = Math.min(c0, c); c1 = Math.max(c1, c); r0 = Math.min(r0, r); r1 = Math.max(r1, r);
    }
    // (le pan de devant monte de M px au-dessus de l'emprise : il fait le sommet du toit)
    const M = R.monte, D = R.debord, Wc = (c1 - c0 + 1) * T, E = (r1 - r0 + 1) * T + M;
    const w = Wc + 2 * D, h = E + 7;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), img = g.createImageData(w, h), d = img.data;
    const met = (px, py, c, a = 255) => { const i = (py * w + px) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; };
    // (x, y : dans le repère des cases, le débord en x < 0 et x >= Wc)
    const dedans = (x, y) => {
      const c = c0 + Math.min(c1 - c0, Math.max(0, Math.floor(x / T))), r = r0 + Math.min(r1 - r0, Math.floor(Math.max(0, y - M) / T));
      return S.has(r * cols + c);
    };
    // le pan de devant fait le sommet : le faîtage en haut de l'image (sa ligne de tuiles rondes sur
    // les 3 premières rangées), le pan de derrière caché derrière lui
    const faite = 3, devant = E - faite;
    const x0 = -D, x1 = Wc + D;
    const rentre = Math.min(Math.floor((E - M) / 2), Math.floor((x1 - x0) / 2)), pente = devant / rentre;
    // les angles du fond, plus bas que le faîtage (B px) : le haut des croupes descend en biais du
    // bout du faîtage jusqu'à eux ; au-dessus, rien (coupe)
    const B = M + 4;
    const coupe = (x, y) => {
      const dx = Math.min(x - x0, x1 - 1 - x);
      return dx < rentre && y < (B - (B - faite + 3) * dx / rentre);
    };
    // le pan sous le pixel : 'bas' (devant), 'gauche', 'droite' (les croupes, en triangle : leurs
    // arêtiers vont des bouts du faîtage aux angles de devant)
    const zone = (x, y) => {
      if (x < x0 + rentre && (x - x0) < (E - y) / pente) return 'gauche';
      if (x >= x1 - rentre && (x1 - 1 - x) < (E - y) / pente) return 'droite';
      return 'bas';
    };
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const x = px - D, y = py;
        if (!dedans(x, Math.min(y, E - 1)) || coupe(x, y)) continue;
        // l'égout sous le pan de devant : le rang sombre, la planche de rive, son ombre sur la façade
        if (y >= E) {
          const k = y - E;
          if (k < 4) met(px, py, verre ? (k === 1 ? VERRE.boisClair : VERRE.boisSombre) : k === 0 ? R.sombre : k === 3 || x === x0 || x === x1 - 1 ? R.contour : R.planche[k - 1]);
          else met(px, py, [0, 0, 0], Math.round(255 * R.ombre * (7 - k) / 3));
          continue;
        }
        const z = zone(x, y);
        // (les croupes vues de biais : leurs rangs le long de l'égout du côté, plus serrés, les joints
        // penchés comme l'arêtier, plus clair vers le haut du pan)
        const dx = z === 'gauche' ? x - x0 : x1 - 1 - x;
        let [c, a] = verre ? vitre(x, y, z)
          : z !== 'bas' ? [teinte(tuile(Math.round(dx * 1.6), Math.round(y - dx * pente * 0.6), z), z === 'gauche' ? 0.9 + 0.14 * dx / rentre : 1.08 - 0.14 * dx / rentre), 255]
          : [tuile(x, y, z), 255];
        // les arêtiers (là où le pan change), le bord
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => zone(x + u, y + v) !== z)) { c = verre ? (z === 'gauche' ? VERRE.boisClair : VERRE.boisSombre) : z === 'gauche' ? R.claire : R.contour; a = 255; }
        if (x === x0 || x === x1 - 1 || y === 0 || !dedans(x, y - 1) || !dedans(x - 1, y) || !dedans(x + 1, y) || coupe(x, y - 1) || coupe(x - 1, y) || coupe(x + 1, y)) { c = verre ? VERRE.boisSombre : R.contour; a = 255; }
        met(px, py, c, a);
      }
    }
    // le faîtage : une ligne de tuiles rondes entre les deux croupes
    // (de verre : une poutre de bois, plus fine)
    const rangs = verre ? [VERRE.boisSombre, VERRE.boisClair, VERRE.bois, VERRE.boisSombre] : [R.contour, R.claire, teinte(R.claire, 1.08), R.tuile, R.sombre, R.contour];
    for (let x = x0 + rentre; x < x1 - rentre; x++) {
      for (let k = 0; k < rangs.length; k++) {
        const y = faite - (verre ? 2 : 3) + k;
        if (y < 0 || y >= E || !dedans(x, y)) continue;
        met(x + D, y, !verre && (x - x0) % 6 === 0 && k > 0 && k < 5 ? R.sombre : rangs[k]);
      }
    }
    g.putImageData(img, 0, 0);
    return { cv, c0, r0, r1, dx: D, monte: M };
  }

  K.toit = toit;
})(window);
