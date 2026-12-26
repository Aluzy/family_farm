#!/usr/bin/env node
/* L'île de l'écran d'accueil (js/ui/accueil-vivant.js, js/ui/ecran-titre.js, index.html) : une bande de l'île du jeu, d'une
   mer à l'autre, vierge : ses bois, ses prés, sa lande, ses fleurs, comme au premier jour. Le script prend une partie
   neuve (la graine 1), ouvre le jeu dans Chromium sans son HUD, y promène la caméra et range la bande en TRANCHES images (assets/accueil/ile_<k>.webp, deux
   px d'image par px du jeu) : la page les fait défiler sans fin (la mer aux deux bouts se rejoint, scripts/accueil/ile.py).

     node scripts/accueil/ile.mjs --dossier <dossier>     les captures (tranche_<k>.png)
     (--herbe <png> : avec une autre herbe haute, scripts/carte/herbe_haute_propositions.py, pour la comparer)
     python3 scripts/accueil/ile.py <dossier>             assets/accueil/ile_<k>.webp */
/* eslint-disable no-console -- un script de la ligne de commande */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { ROOT } from '../lib/engine-source.mjs';
import * as E from '../../js/engine/index.js';
import { montrerLieu } from '../../js/engine/monde-vu.js';

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const DOSSIER = opt('dossier', 'apercus-ile/accueil');
const ZOOM = 2,
  T = 16;
const VUE = { x: 95, y: 207, l: 152, h: 35 }; // (en cases)
const TRANCHES = 4;
const HERBE = opt('herbe', null);
const SEUL = opt('tranche', null); // (--tranche k : une seule, pour essayer)

/* ---------- la partie neuve ---------- */
const s = E.createNewGame(1, { nom: 'Essai' });
if (E.finishSetup) E.finishSetup(s);
const N = E.farmTerrain(s).LARGEUR,
  at = (x, y) => y * N + x;
// (le joueur et les siens : plus haut que la vue)
s.monde.ici = at(178, 196);
s.famille.membres = s.famille.membres.filter((x) => x.id === s.famille.principal);
for (let y = 190; y < 260; y += 8) for (let x = 70; x < 270; x += 8) montrerLieu(s, at(x, y), 14);
s.awakeMs = E.awakeMsAtHour(Number(opt('heure', 10)));

/* ---------- une autre herbe haute, pour la comparer ---------- */
// (dans la page : la planche `b64`, deux fois plus fine, à la place de celle du jeu ; la teinte du sol, adoucie)
async function essayerHerbe(b64) {
  const sc = window.FarmStage.scene(),
    im = new Image();
  im.src = `data:image/png;base64,${b64}`;
  await im.decode();
  if (!sc.textures.exists('herbe_essai'))
    sc.textures.addSpriteSheet('herbe_essai', im, { frameWidth: 44, frameHeight: 40 });
  for (const g of sc.grassAll || []) {
    if (!g.img) continue;
    const doux = (d) => Math.round(255 * Math.pow(((g.tint >> d) & 255) / 255, 0.3));
    g.img
      .setTexture('herbe_essai', g.base)
      .setScale(0.5)
      .setTint((doux(16) << 16) | (doux(8) << 8) | doux(0));
    if (g.fleurs) g.fleurs.setVisible(false);
  }
}

/* ---------- les captures ---------- */
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const serveur = createServer((q, r) => {
  const f = join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || f.endsWith('/') || !existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  return r.end(readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch(),
  larg = (VUE.l / TRANCHES) * T;
mkdirSync(DOSSIER, { recursive: true });
const partie = JSON.stringify({ v: s.version, t: Date.now(), s });
const ctx = await nav.newContext({
  viewport: { width: larg * ZOOM, height: VUE.h * T * ZOOM },
  reducedMotion: 'reduce',
});
await ctx.addInitScript((v) => {
  localStorage.setItem('ferme-save', v);
  sessionStorage.setItem('ferme-titre-vu', '1');
}, partie);
const base = `http://127.0.0.1:${serveur.address().port}/`;
const page = await ctx.newPage();
await page.route(
  (u) => !u.href.startsWith(base),
  (r) => r.abort(),
);
page.on('pageerror', (e) => console.log('erreur', e.message));
await page.goto(base + 'jeu.html', { waitUntil: 'load' });
await page.waitForTimeout(6000);
await page.addStyleTag({
  content: 'body * { visibility: hidden !important; } canvas { visibility: visible !important; }',
});
for (let k = 0; k < TRANCHES; k++) {
  if (SEUL !== null && Number(SEUL) !== k) continue;
  const vu = await page.evaluate(
    ([cx, cy, z]) => {
      const sc = window.FarmStage.scene(),
        cam = sc.cameras.main;
      // (la caméra ne suit plus personne ; elle garde ce zoom)
      sc.fit = () => {};
      cam.stopFollow && cam.stopFollow();
      cam.setZoom(z);
      sc.setCentre(cx, cy);
      if (!sc.fige) {
        sc.fige = true;
        sc.events.on('postupdate', () => {
          cam.setZoom(z);
          cam.centerOn(sc.cible[0], sc.cible[1]);
        });
      }
      sc.cible = [cx, cy];
      sc.cx = cx;
      sc.cy = cy;
      return [cam.zoom, sc.scale.width, sc.scale.height];
    },
    [VUE.x * T + larg * (k + 0.5), (VUE.y + VUE.h / 2) * T, ZOOM],
  );
  await page.waitForTimeout(3000);
  if (HERBE !== null) {
    if (HERBE !== '-') await page.evaluate(essayerHerbe, readFileSync(HERBE).toString('base64'));
  } else
    // (les touffes d'herbe haute mauve foncé, presque noires sur le pré, ne se montrent pas à l'accueil)
    await page.evaluate(() => {
      for (const g of window.FarmStage.scene().grassAll || []) if (g.base >= 90 && g.img) g.img.setVisible(false);
    });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(DOSSIER, `tranche_${k}.png`) });
  console.log('tranche', k, vu.join(' '));
}
await nav.close();
serveur.close();
