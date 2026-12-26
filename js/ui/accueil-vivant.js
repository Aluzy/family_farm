/* ---------- l'île qui défile derrière l'accueil (js/ui/ecran-titre.js, index.html) ----------
   Une bande de l'île du jeu, vierge, d'une mer à l'autre (la plage, les bois, les prés et leurs fleurs, la lande), captée dans le jeu par scripts/accueil/ile.mjs et rangée en TRANCHES images (assets/accueil/ile_<k>.webp,
   FIN px d'image par px du jeu). Elle glisse lentement vers la gauche, sans fin : la mer des deux bouts se rejoint. La
   première tranche chargée est celle du départ ; les autres viennent ensuite, pendant que la vue y arrive.
   Par-dessus, redessinés à chaque image : des papillons, l'ombre des nuages, de temps en temps un vol d'oiseaux. Sans animation (prefers-reduced-motion) : une image fixe.
   animerIle(canvas) → arrêter(). */

const TRANCHES = 4,
  FIN = 2,
  LARGE = 608, // (une tranche, en px du jeu)
  HAUT = 560;
const LONG = TRANCHES * LARGE;
const RANGS = 420; // la hauteur de l'écran montre environ tant de px du jeu
const DEPART = 890; // le milieu de la vue, au départ : le pré entre les deux bois
const VITESSE = 11; // px du jeu par seconde

// Les papillons : chacun sa boucle autour des fleurs (centre, rayons, vitesse, couleur).
const PAPILLONS = [
  { cx: 860, cy: 190, rx: 30, ry: 14, v: 0.21, c: '#ffd0e4' },
  { cx: 955, cy: 120, rx: 30, ry: 12, v: 0.17, c: '#fff6d8' },
  { cx: 1130, cy: 400, rx: 34, ry: 14, v: 0.19, c: '#f6c94a' },
  { cx: 1300, cy: 250, rx: 32, ry: 12, v: 0.18, c: '#ffffff' },
  { cx: 1440, cy: 190, rx: 30, ry: 14, v: 0.16, c: '#ff9a7a' },
  { cx: 1610, cy: 240, rx: 26, ry: 12, v: 0.2, c: '#cfd8ff' },
  { cx: 1300, cy: 455, rx: 36, ry: 12, v: 0.17, c: '#ffd0e4' },
  { cx: 460, cy: 90, rx: 40, ry: 14, v: 0.15, c: '#fff6d8' },
  { cx: 2060, cy: 180, rx: 28, ry: 12, v: 0.19, c: '#ffffff' },
];
// Les nuages : leur ombre, de grandes taches douces, un peu plus vite que l'île.
const NUAGES = [
  { y: 150, r: 150, v: 9, d: 0 },
  { y: 430, r: 190, v: 6, d: 900 },
  { y: 290, r: 120, v: 8, d: 1700 },
];

const charger = (src) =>
  new Promise((ok, non) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = non;
    i.src = src;
  });
const versionne = (f) => {
  const v = window.FERME_ASSET_VERSIONS && window.FERME_ASSET_VERSIONS[f];
  return `assets/${f}${v ? `?v=${v}` : ''}`;
};
const reduit = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function animerIle(canvas) {
  const g = canvas.getContext('2d'),
    im = { tranches: [] };
  let fini = false,
    raf = 0,
    debut = 0;
  const image = (now) => {
    if (fini) return;
    if (!debut) debut = now;
    dessiner(g, canvas, im, reduit() ? 0 : (now - debut) / 1000);
    if (!reduit()) raf = requestAnimationFrame(image);
  };
  const redessiner = () => {
    if (reduit() && !fini) requestAnimationFrame(image);
  };
  const tranche = async (k) => {
    im.tranches[k] = await charger(versionne(`accueil/ile_${k}.webp`));
    redessiner();
  };
  const premiere = Math.floor(DEPART / LARGE);
  tranche(premiere)
    .then(async () => {
      if (fini) return;
      canvas.classList.add('pret');
      raf = requestAnimationFrame(image);
      window.addEventListener('resize', redessiner);
      // (les voisines d'abord, puis les autres : une seule à la fois, sans gêner le chargement du jeu)
      for (const d of [-1, 1, 2]) if (!fini) await tranche((premiere + d + TRANCHES) % TRANCHES);
    })
    .catch(() => {
      /* sans les images : le fond uni de l'écran */
    });
  return () => {
    fini = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', redessiner);
  };
}

// Les px de l'écran par px du jeu : un multiple de FIN, tel que la bande couvre la hauteur.
function echelle(H) {
  let S = Math.max(FIN, FIN * Math.round(H / RANGS / FIN));
  while (H / S > HAUT) S += FIN;
  return S;
}

function dessiner(g, canvas, im, t) {
  const dpr = window.devicePixelRatio || 1;
  const L = Math.round(canvas.clientWidth * dpr),
    H = Math.round(canvas.clientHeight * dpr);
  if (!L || !H) return;
  if (canvas.width !== L || canvas.height !== H) {
    canvas.width = L;
    canvas.height = H;
  }
  const S = echelle(H),
    l = L / S;
  // le coin haut-gauche de la vue, en px du jeu (la vue glisse d'un px de l'écran à la fois)
  const vx = Math.round((((DEPART - l / 2 + t * VITESSE) % LONG) + LONG) * S) / S;
  const vy = Math.round(((HAUT - H / S) / 2) * S) / S;
  // un point de la bande, à l'écran : au tour où il est le plus près de la vue (`marge` : ce qui dépasse à gauche)
  const X = (x, marge = 0) => Math.round((((((x + marge - vx) % LONG) + LONG) % LONG) - marge) * S),
    Y = (y) => Math.round((y - vy) * S);
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#5f9a3c';
  g.fillRect(0, 0, L, H);
  for (let k = Math.floor(vx / LARGE); k * LARGE < vx + l; k++) {
    const i = im.tranches[k % TRANCHES];
    if (i) g.drawImage(i, Math.round((k * LARGE - vx) * S), Y(0), LARGE * S, HAUT * S);
  }
  for (const p of PAPILLONS) papillon(g, p, t, X, Y, S);
  oiseaux(g, t, L, H, S);
  for (const n of NUAGES) nuage(g, n, t, X, Y, S);
}

// Deux ailes d'un px qui battent, une boucle en huit.
function papillon(g, p, t, X, Y, S) {
  const a = t * p.v * 2 * Math.PI;
  const x = X(Math.round(p.cx + p.rx * Math.sin(a)), 4),
    y = Y(Math.round(p.cy + p.ry * Math.sin(2 * a) - 2 * Math.abs(Math.sin(t * 5 + p.cx))));
  g.fillStyle = p.c;
  if (Math.floor(t * 9 + p.cx) % 2 === 0) {
    g.fillRect(x - S, y, S, S);
    g.fillRect(x + S, y, S, S);
  } else g.fillRect(x, y - S, S, S);
  g.fillStyle = '#3a2414';
  g.fillRect(x, y, S, S);
}

// Un vol d'oiseaux, toutes les 25 s : un V de petites silhouettes qui battent des ailes.
function oiseaux(g, t, L, H, S) {
  const vol = t % 25;
  if (vol >= 9) return;
  g.fillStyle = '#2b2118';
  for (let i = 0; i < 5; i++) {
    const x = Math.round((-20 + (vol * (L / S + 60)) / 9 - Math.abs(i - 2) * 7) * S),
      y = Math.round(H * 0.3 + (Math.abs(i - 2) * 5 + Math.sin(t * 2 + i) * 1.5) * S),
      aile = Math.floor(t * 6 + i) % 2 ? S : 0;
    g.fillRect(x, y, S, S);
    g.fillRect(x - S, y - aile, S, S);
    g.fillRect(x + S, y - aile, S, S);
  }
}

function nuage(g, n, t, X, Y, S) {
  const x = X(n.d + t * n.v, n.r),
    y = Y(n.y),
    r = n.r * S;
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, 'rgba(20, 30, 40, 0.16)');
  d.addColorStop(1, 'rgba(20, 30, 40, 0)');
  g.fillStyle = d;
  g.beginPath();
  g.ellipse(x, y, r, r * 0.55, 0, 0, 2 * Math.PI);
  g.fill();
}
