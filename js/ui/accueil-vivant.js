/* ---------- l'île qui défile derrière l'accueil (js/ui/ecran-titre.js, index.html) ----------
   Une bande de l'île du jeu, d'une mer à l'autre (la forêt, le campement, le village et sa place, les champs, le verger,
   le port), captée dans le jeu par scripts/accueil/ile.mjs et rangée en TRANCHES images (assets/accueil/ile_<k>.webp,
   FIN px d'image par px du jeu). Elle glisse lentement vers la gauche, sans fin : la mer des deux bouts se rejoint. La
   première tranche chargée est celle du village ; les autres viennent ensuite, pendant que la vue y arrive.
   Par-dessus, redessinés à chaque image : le chat de la famille sur la route (assets/chat.png), des papillons, l'ombre
   des nuages, de temps en temps un vol d'oiseaux. Sans animation (prefers-reduced-motion) : une image fixe.
   animerIle(canvas) → arrêter(). */

const TRANCHES = 4,
  FIN = 2,
  LARGE = 608, // (une tranche, en px du jeu)
  HAUT = 560;
const LONG = TRANCHES * LARGE;
const RANGS = 420; // la hauteur de l'écran montre environ tant de px du jeu
const VILLAGE = 1380; // le milieu de la vue, au départ : la place du village
const VITESSE = 11; // px du jeu par seconde

// Le chat : une boucle de gestes le long de la route (y : le haut de sa case de 16 px), de gauche à droite puis retour.
// marche : jusqu'à x, à `vitesse` px/s ; les autres : `duree` s. Ses images : assets/chat.png.
const CHAT = { x: 1230, y: 281 };
const CHAT_IMAGES = { idle: 0, marche0: 1, marche1: 2, assis: 3, leche: 4, couche: 5, boule0: 6, boule1: 7 };
const CHAT_VITESSE = 14;
const CHAT_GESTES = [
  { quoi: 'marche', x: 1330 },
  { quoi: 'assis', duree: 2.5 },
  { quoi: 'toilette', duree: 3.5 },
  { quoi: 'marche', x: 1620 },
  { quoi: 'idle', duree: 1.2 },
  { quoi: 'assis', duree: 2 },
  { quoi: 'marche', x: 1470 },
  { quoi: 'couche', duree: 2 },
  { quoi: 'dort', duree: 6 },
  { quoi: 'couche', duree: 1 },
  { quoi: 'marche', x: CHAT.x },
  { quoi: 'idle', duree: 2 },
];

// Les papillons : chacun sa boucle autour des fleurs (centre, rayons, vitesse, couleur).
const PAPILLONS = [
  { cx: 1545, cy: 205, rx: 26, ry: 14, v: 0.21, c: '#ffd0e4' },
  { cx: 1900, cy: 92, rx: 34, ry: 12, v: 0.17, c: '#fff6d8' },
  { cx: 1960, cy: 118, rx: 30, ry: 12, v: 0.19, c: '#f6c94a' },
  { cx: 1610, cy: 320, rx: 28, ry: 10, v: 0.18, c: '#ffffff' },
  { cx: 760, cy: 70, rx: 40, ry: 16, v: 0.15, c: '#ff9a7a' },
  { cx: 1180, cy: 160, rx: 26, ry: 12, v: 0.2, c: '#cfd8ff' },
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

// Les gestes du chat, chacun son début, sa durée, d'où il part.
const ETAPES = [];
let DUREE_CHAT = 0;
for (const g of CHAT_GESTES) {
  const de = ETAPES.length ? ETAPES[ETAPES.length - 1].a : CHAT.x,
    a = g.quoi === 'marche' ? g.x : de,
    duree = g.quoi === 'marche' ? Math.abs(a - de) / CHAT_VITESSE : g.duree;
  const avant = ETAPES[ETAPES.length - 1];
  const gauche = g.quoi === 'marche' ? a < de : !!avant && avant.gauche;
  ETAPES.push({ quoi: g.quoi, de, a, debut: DUREE_CHAT, duree, gauche });
  DUREE_CHAT += duree;
}

// Le chat au temps t (s) : { x, image, gauche }.
function chatA(t) {
  const u = t % DUREE_CHAT,
    e = ETAPES.find((k) => u < k.debut + k.duree) || ETAPES[ETAPES.length - 1],
    dt = u - e.debut;
  const alterne = (pas, a, b) => (Math.floor(dt / pas) % 2 ? a : b);
  if (e.quoi === 'marche') {
    const x = Math.round(e.de + Math.sign(e.a - e.de) * Math.min(Math.abs(e.a - e.de), dt * CHAT_VITESSE));
    return { x, image: alterne(0.16, 'marche1', 'marche0'), gauche: e.gauche };
  }
  const image =
    e.quoi === 'toilette'
      ? alterne(0.45, 'leche', 'assis')
      : e.quoi === 'dort'
        ? alterne(1.2, 'boule1', 'boule0')
        : e.quoi;
  return { x: e.a, image, gauche: e.gauche };
}

export function animerIle(canvas) {
  const g = canvas.getContext('2d'),
    im = { tranches: [], chat: null };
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
  const premiere = Math.floor(VILLAGE / LARGE);
  tranche(premiere)
    .then(async () => {
      if (fini) return;
      canvas.classList.add('pret');
      raf = requestAnimationFrame(image);
      window.addEventListener('resize', redessiner);
      charger(versionne('chat.png')).then(
        (c) => {
          im.chat = c;
          redessiner();
        },
        () => {},
      );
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
  const vx = Math.round((((VILLAGE - l / 2 + t * VITESSE) % LONG) + LONG) * S) / S;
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
  if (im.chat) chat(g, im.chat, chatA(t), X, Y, S);
  for (const p of PAPILLONS) papillon(g, p, t, X, Y, S);
  oiseaux(g, t, L, H, S);
  for (const n of NUAGES) nuage(g, n, t, X, Y, S);
}

function chat(g, img, c, X, Y, S) {
  const x = X(c.x, 16),
    y = Y(CHAT.y),
    k = CHAT_IMAGES[c.image];
  g.save();
  g.translate(c.gauche ? x + 16 * S : x, y);
  if (c.gauche) g.scale(-1, 1);
  g.drawImage(img, k * 16, 0, 16, 16, 0, 0, 16 * S, 16 * S);
  g.restore();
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
