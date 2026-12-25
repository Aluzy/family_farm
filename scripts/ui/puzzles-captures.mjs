/* Les vues du Défi puzzle, prises dans une partie (docs/jeu.md « les mini-jeux ») : MINIJEUX.PUZZLE.IMAGES
   (data/minijeux.json) donne le centre de chaque vue sur la carte de l'île (x, y, en px du monde) ; ce script ouvre la
   partie (une sauvegarde exportée du jeu, ⚙️ Options › Exporter) dans le site construit, à midi, au zoom 1 (un pixel
   du jeu par pixel), l'interface cachée, le personnage hors du cadre, et prend un carré de COUPE px autour de chaque
   centre : apercus-ile/puzzles/<rang>.png. Puis scripts/ui/puzzles.py les réunit dans assets/puzzles.webp.

       node scripts/build-site.mjs
       node scripts/ui/puzzles-captures.mjs <sauvegarde.json>
       python3 scripts/ui/puzzles.py

   (les villageois et les bêtes bougent : deux prises ne sont jamais tout à fait les mêmes) */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dire = (...m) => process.stdout.write(m.join(' ') + '\n');
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = join(RACINE, '_site');
const SORTIE = join(RACINE, 'apercus-ile', 'puzzles');
const HEURE = 12.5; // (midi et demi : le plein jour, sans les lumières du soir)
const LARGE = 1600,
  HAUT = 1300; // (la fenêtre du navigateur ; le bandeau du bas n'est jamais dans une vue)
const DECALE = 480; // (le personnage, sous la vue : la caméra le suit, il reste hors du carré)

const fichier = process.argv[2];
if (!fichier || !existsSync(fichier)) {
  dire('Usage : node scripts/ui/puzzles-captures.mjs <sauvegarde.json> (une partie exportée du jeu)');
  process.exit(1);
}
if (!existsSync(join(SITE, 'jeu.html'))) {
  dire("Le site n'est pas construit : node scripts/build-site.mjs");
  process.exit(1);
}
const { DATA } = await import('../../js/engine/index.js');
const P = DATA.MINIJEUX.PUZZLE;
const export_ = JSON.parse(readFileSync(fichier, 'utf8'));
const partie = export_.s || export_;
partie.awakeMs = (HEURE - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;

function trouvePlaywright() {
  const req = createRequire(import.meta.url);
  for (const p of ['playwright', '/opt/node-tools/node_modules/playwright']) {
    try {
      return req(p);
    } catch (e) {
      /* suivant */
    }
  }
  return null;
}
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync('/opt/pw-browsers'))
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const playwright = trouvePlaywright();
if (!playwright) {
  dire('Playwright introuvable (npm i -D playwright).');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
const serveur = createServer((req, res) => {
  let f = normalize(join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (f !== SITE && !f.startsWith(SITE + sep)) return res.writeHead(403).end();
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${serveur.address().port}`;

const navigateur = await playwright.chromium.launch();
const page = await navigateur.newPage({ viewport: { width: LARGE, height: HAUT }, deviceScaleFactor: 1 });
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
await page.goto(`${BASE}/vide.html`);
await page.evaluate((s) => {
  localStorage.setItem('ferme-save', JSON.stringify({ v: s.version, t: Date.now(), s }));
  sessionStorage.setItem('ferme-titre-vu', '1');
}, partie);
await page.goto(`${BASE}/jeu.html`);
await page.waitForFunction(() => window.FarmStage && window.FarmStage.ready && window.FarmStage.ready(), null, {
  timeout: 120000,
});
for (let k = 0; k < 10; k++) {
  await page.evaluate(() => {
    const b = document.querySelector('#modal-root [data-action="close-modal"]');
    if (b) b.click();
  });
  await page.waitForTimeout(300);
}
// (l'interface cachée, la carte seule ; le bandeau du consentement reste tel quel, en bas, hors des vues)
await page.addStyleTag({
  content:
    'body *:not(canvas):not(#consent-banner):not(#consent-banner *) { visibility: hidden !important; } canvas { visibility: visible !important; }',
});
mkdirSync(SORTIE, { recursive: true });
const C = P.COUPE;
for (const [k, v] of P.IMAGES.entries()) {
  // (le personnage posé sous la vue : la caméra le suit et montre la vue, lui en bas, hors du carré)
  for (let n = 0; n < 6; n++) {
    await page.evaluate(
      ([x, y, d]) => {
        const sc = window.FarmStage.scene();
        sc.fermier.arrive(x, y + d, null, true);
        sc.cameras.main.setZoom(1);
        sc.setCentre(x, y);
      },
      [v.x, v.y, DECALE],
    );
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
  // (la caméra glisse vers le personnage : la boucle du jeu est figée le temps de la prise, la dernière image et la
  // vue de la caméra vont ensemble)
  const vue = await page.evaluate(() => {
    const sc = window.FarmStage.scene();
    sc.game.loop.sleep();
    const cam = sc.cameras.main,
      w = cam.worldView;
    const r = sc.game.canvas.getBoundingClientRect();
    // (du monde à la page : le coin du canevas, et ses px de page par px du monde)
    return {
      x: w.x,
      y: w.y,
      gauche: r.left,
      haut: r.top,
      kx: (r.width / sc.scale.width) * cam.zoom,
      ky: (r.height / sc.scale.height) * cam.zoom,
    };
  });
  if (Math.abs(vue.kx - 1) > 0.01 || Math.abs(vue.ky - 1) > 0.01)
    dire(`⚠ ${v.nom} : pas au zoom 1 (${vue.kx}, ${vue.ky})`);
  const clip = {
    x: Math.round(vue.gauche + (v.x - C / 2 - vue.x) * vue.kx),
    y: Math.round(vue.haut + (v.y - C / 2 - vue.y) * vue.ky),
    width: C,
    height: C,
  };
  if (clip.x < 0 || clip.y < 0 || clip.x + C > LARGE || clip.y + C > HAUT - 120) {
    dire(`⚠ ${v.nom} : le carré sort de la vue (${JSON.stringify(clip)}) ; vue ${JSON.stringify(vue)}`);
  }
  await page.screenshot({ path: join(SORTIE, `${k}.png`), clip });
  await page.evaluate(() => window.FarmStage.scene().game.loop.wake());
  dire(`${k} ${v.nom} : ${JSON.stringify(clip)}`);
}
if (erreurs.length) dire('Erreurs de la page :', erreurs);
await navigateur.close();
serveur.close();
