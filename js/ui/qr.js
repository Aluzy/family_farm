/* ==========================================================================
   Un QR code, sans bibliothèque : le lien d'invitation d'un monde en ligne, à montrer à un ami assis à côté (il le
   lit avec l'appareil photo de son téléphone ; js/ui/en-ligne.js, la fenêtre des membres).
   Le texte en octets (UTF-8), la correction d'erreurs moyenne (M, 15 %), les versions 1 à 10 (jusqu'à 213 octets :
   un lien d'invitation en fait une centaine) ; le masque le moins pénalisé des huit (règles 1, 2 et 4 de la norme).
   qrModules(texte) → { taille, noir(x, y) } ou null (trop long) ; qrSvg(texte) → le dessin, en SVG.
   ========================================================================== */

// (par version, 1 à 10 : les octets de correction de chaque bloc, le nombre de blocs ; niveau M)
const ECC_BLOC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
const BLOCS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const VERSION_MAX = 10;

// Le corps de Galois à 256 éléments (polynôme 0x11D) : le produit de deux octets.
function produit(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}
// Le polynôme générateur de Reed-Solomon de degré `n`, puis le reste de `donnees` par lui (les octets de correction).
function generateur(n) {
  const g = new Array(n).fill(0);
  g[n - 1] = 1;
  let racine = 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      g[j] = produit(g[j], racine);
      if (j + 1 < n) g[j] ^= g[j + 1];
    }
    racine = produit(racine, 0x02);
  }
  return g;
}
function correction(donnees, g) {
  const r = new Array(g.length).fill(0);
  for (const b of donnees) {
    const f = b ^ r.shift();
    r.push(0);
    g.forEach((c, i) => {
      r[i] ^= produit(c, f);
    });
  }
  return r;
}

// Les modules de données d'une version (tout, sauf les motifs fixes et les informations de format et de version).
function modulesBruts(v) {
  let n = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const a = Math.floor(v / 7) + 2;
    n -= (25 * a - 10) * a - 55;
    if (v >= 7) n -= 36;
  }
  return n;
}
const octetsDonnees = (v) => Math.floor(modulesBruts(v) / 8) - ECC_BLOC[v] * BLOCS[v];

// Les positions des motifs d'alignement d'une version.
function alignements(v) {
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2,
    taille = v * 4 + 17;
  const pas = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2;
  const p = [6];
  for (let i = 0; i < n - 1; i++) p.splice(1, 0, taille - 7 - i * pas);
  return p;
}

const MASQUES = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// Les mots de code de `octets` en version `v` : les données (mode octet, longueur, octets, fin, bourrage), coupées
// en blocs, chacun suivi de sa correction, puis entrelacés.
function motsDeCode(octets, v) {
  const bits = [];
  const ajoute = (val, n) => {
    for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  ajoute(4, 4);
  ajoute(octets.length, bitsCompte(v));
  for (const b of octets) ajoute(b, 8);
  const cap = octetsDonnees(v) * 8;
  ajoute(0, Math.min(4, cap - bits.length));
  ajoute(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) ajoute(p, 8);
  const donnees = [];
  for (let i = 0; i < bits.length; i += 8) donnees.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  const nb = BLOCS[v],
    ecc = ECC_BLOC[v],
    brut = Math.floor(modulesBruts(v) / 8);
  const courts = nb - (brut % nb),
    longCourt = Math.floor(brut / nb),
    g = generateur(ecc);
  const blocs = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = donnees.slice(k, k + longCourt - ecc + (i < courts ? 0 : 1));
    k += d.length;
    const e = correction(d, g);
    if (i < courts) d.push(0);
    blocs.push(d.concat(e));
  }
  const suite = [];
  for (let i = 0; i < blocs[0].length; i++) {
    blocs.forEach((b, j) => {
      if (i !== longCourt - ecc || j >= courts) suite.push(b[i]);
    });
  }
  return suite;
}
const bitsCompte = (ver) => (ver <= 9 ? 8 : 16);

// La grille d'une version : `m` (noir ou blanc), `fixe` (les modules des motifs), `pose`.
function grille(taille) {
  const m = Array.from({ length: taille }, () => new Array(taille).fill(false));
  const fixe = Array.from({ length: taille }, () => new Array(taille).fill(false));
  const pose = (x, y, noir) => {
    m[y][x] = noir;
    fixe[y][x] = true;
  };
  return { taille, m, fixe, pose };
}

// Les motifs de repérage (et leur bord blanc), la ligne de synchronisation, les motifs d'alignement.
function motifs({ taille, pose }, v) {
  for (let i = 0; i < taille; i++) {
    pose(6, i, i % 2 === 0);
    pose(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [taille - 4, 3],
    [3, taille - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx,
          y = cy + dy,
          d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < taille && y >= 0 && y < taille) pose(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const al = alignements(v),
    der = al.length - 1;
  for (let i = 0; i <= der; i++) {
    for (let j = 0; j <= der; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === der) || (i === der && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) pose(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
}

// Les informations de format (niveau M, le masque `masque`), aux deux endroits.
function format({ taille, pose }, masque) {
  let r = masque;
  for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  const b = ((masque << 10) | r) ^ 0x5412,
    bit = (i) => ((b >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) pose(8, i, bit(i));
  pose(8, 7, bit(6));
  pose(8, 8, bit(7));
  pose(7, 8, bit(8));
  for (let i = 9; i < 15; i++) pose(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) pose(taille - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) pose(8, taille - 15 + i, bit(i));
  pose(8, taille - 8, true);
}

// Les informations de version (à partir de la version 7).
function version({ taille, pose }, v) {
  if (v < 7) return;
  let r = v;
  for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
  const b = (v << 12) | r;
  for (let i = 0; i < 18; i++) {
    const noir = ((b >>> i) & 1) === 1,
      a = taille - 11 + (i % 3),
      c = Math.floor(i / 3);
    pose(a, c, noir);
    pose(c, a, noir);
  }
}

// Les données, en zigzag de deux colonnes, de bas en haut puis de haut en bas.
function placer({ taille, m, fixe }, suite) {
  let n = 0;
  for (let droite = taille - 1; droite >= 1; droite -= 2) {
    if (droite === 6) droite = 5;
    const monte = ((droite + 1) & 2) === 0;
    for (let k = 0; k < taille; k++) {
      const y = monte ? taille - 1 - k : k;
      for (const x of [droite, droite - 1]) {
        if (fixe[y][x] || n >= suite.length * 8) continue;
        m[y][x] = ((suite[n >>> 3] >>> (7 - (n & 7))) & 1) === 1;
        n++;
      }
    }
  }
}

// Le masque le moins pénalisé, appliqué ; son format écrit.
function masquer(G) {
  const { taille, m, fixe } = G;
  let meilleur = null;
  for (let k = 0; k < 8; k++) {
    const essai = m.map((ligne, y) => ligne.map((noir, x) => (fixe[y][x] ? noir : noir !== MASQUES[k](x, y))));
    const p = penalite(essai, taille);
    if (!meilleur || p < meilleur.p) meilleur = { k, p, essai };
  }
  for (let y = 0; y < taille; y++) for (let x = 0; x < taille; x++) m[y][x] = meilleur.essai[y][x];
  format(G, meilleur.k);
}

/**
 * Le QR code de `texte`.
 * @param {string} texte
 * @returns {{ taille: number, noir: (x: number, y: number) => boolean } | null}
 */
export function qrModules(texte) {
  const octets = [...new TextEncoder().encode(String(texte))];
  let v = 1;
  while (v <= VERSION_MAX && 4 + bitsCompte(v) + octets.length * 8 > octetsDonnees(v) * 8) v++;
  if (v > VERSION_MAX) return null;
  const G = grille(v * 4 + 17);
  motifs(G, v);
  format(G, 0); // (réservé ici, réécrit avec le masque)
  version(G, v);
  placer(G, motsDeCode(octets, v));
  masquer(G);
  const { taille, m } = G;
  return { taille, noir: (x, y) => x >= 0 && y >= 0 && x < taille && y < taille && m[y][x] };
}

// La pénalité d'un dessin (règles 1, 2 et 4 de la norme : les suites, les carrés de 2 × 2, l'équilibre).
function penalite(m, n) {
  let p = 0,
    noirs = 0;
  for (let a = 0; a < n; a++) {
    for (const ligne of [(i) => m[a][i], (i) => m[i][a]]) {
      let suite = 1;
      for (let i = 1; i <= n; i++) {
        if (i < n && ligne(i) === ligne(i - 1)) {
          suite++;
          continue;
        }
        if (suite >= 5) p += suite - 2;
        suite = 1;
      }
    }
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (m[y][x]) noirs++;
      if (x + 1 < n && y + 1 < n && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1])
        p += 3;
    }
  }
  return p + Math.floor(Math.abs(noirs * 20 - n * n * 10) / (n * n)) * 10;
}

/**
 * Le QR code de `texte`, en SVG (un chemin noir sur un fond blanc, avec sa marge de 4 modules), ou '' (trop long).
 * @param {string} texte
 * @param {string} [titre] le texte du dessin pour les lecteurs d'écran
 */
export function qrSvg(texte, titre = 'QR code') {
  const q = qrModules(texte);
  if (!q) return '';
  const t = q.taille + 8;
  let d = '';
  for (let y = 0; y < q.taille; y++)
    for (let x = 0; x < q.taille; x++) if (q.noir(x, y)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  const echappe = String(titre).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
  return `<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" role="img" aria-label="${echappe}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
