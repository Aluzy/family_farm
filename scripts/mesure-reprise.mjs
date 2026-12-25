#!/usr/bin/env node
// La reprise du jeu après une absence (docs/perf.md, « La reprise après une absence »), dans Chromium (Playwright), sur
// le site construit (_site/ : npm run build), à l'écran d'un téléphone, le processeur ralenti. Deux scénarios :
//   - « page » : le joueur rouvre le jeu après des heures. L'écran-titre, « Charger une partie », puis la carte. Les
//     fichiers sont dans le cache du navigateur, mais périmés (GitHub Pages : 10 minutes) : chacun est revérifié.
//   - « onglet » : l'onglet était resté ouvert, caché. L'écran de chargement revient le temps du rattrapage.
// La partie : l'île du joueur automatique (graine 1, « applique ») complétée à 15 villageois, comme
// scripts/mesure-scene-ile.mjs ; ou --partie <fichier> (une sauvegarde { v, t, s }, celle qu'on télécharge dans les
// Options). Fabriquée une fois (≈ 25 s), elle est gardée dans le dossier temporaire du système.
//
// Rien ne sort du poste : le site est servi en local, les autres hôtes sont introuvables pour ce navigateur.
// Les temps valent pour comparer deux versions sur la même machine, pas pour un vrai téléphone (pas de carte graphique) ;
// ils varient de 20 à 30 % d'un essai à l'autre : comparer des médianes, les deux versions en alternance.
//
// Usage : node scripts/mesure-reprise.mjs [--site _site[,autre/_site]] [--scenario page,onglet] [--essais 3]
//           [--absence 8 (heures)] [--cpu 4] [--reseau 4g|lent|aucun] [--cache perime|vide|garde] [--partie <fichier>]

import { createSecureServer } from 'node:http2';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync, execSync } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ROOT } from './lib/engine-source.mjs';
import * as E from '../js/engine/index.js';

const args = process.argv.slice(2);
const opt = (nom, defaut) => {
  const i = args.indexOf(`--${nom}`);
  return i >= 0 ? args[i + 1] : defaut;
};
const SITES = opt('site', join(ROOT, '_site'))
  .split(',')
  .map((d) => resolve(d));
const SCENARIOS = opt('scenario', 'page,onglet').split(',');
const ESSAIS = Number(opt('essais', 3));
const ABSENCE_MS = Number(opt('absence', 8)) * 3600 * 1000;
const CPU = Number(opt('cpu', 4));
const RESEAU = opt('reseau', '4g');
const CACHE = opt('cache', 'perime');
const ATTENTE_MS = 120000;
const RESEAUX = {
  '4g': { latency: 80, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 },
  lent: { latency: 400, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.7e6 / 8 }, // (la campagne, le train)
};

for (const site of SITES) {
  if (existsSync(join(site, 'jeu.html')) && existsSync(join(site, 'js', 'jeu.bundle.js'))) continue;
  console.error(`✗ ${site} n'est pas un site construit : lancer « npm run build » d'abord.`);
  process.exit(1);
}

/* ---------- la partie ---------- */

const TACHES = [
  ['bois', 'hache'],
  ['pierre', 'pioche'],
  ['fauchage', 'faux'],
  ['cueillette', null],
  ['peche', 'canne'],
];
function ileDeQuinze() {
  const s = E.createNewGame(1, { nom: 'Simulation' });
  E.commencerObjectifs(s);
  for (let k = 0; k < 260 && (s.villageois || []).length < 10; k += 5) E.simulatePlay(s, 'applique', 5);
  for (let k = 0; (s.villageois || []).length < 15; k++) {
    if (!E.testMaisonVillageois(s).ok) break;
    const r = E.arriverVillageois(s, { direct: true });
    if (!r.ok) break;
    const [tache, outil] = TACHES[k % TACHES.length];
    if (outil) {
      s.outils[outil] = true;
      E.donnerOutil(s, r.villageois.id, outil);
    }
    E.attribuer(s, r.villageois.id, tache);
  }
  s.awakeMs = 4 * E.DATA.TEMPS.SECONDES_PAR_HEURE * 1000; // (10 h : le village au travail)
  return s;
}
// La partie au format de la sauvegarde ; son heure (t) est mise dans la page, à l'ouverture.
function lirePartie() {
  const fichier = opt('partie', null);
  if (fichier) {
    const p = JSON.parse(readFileSync(fichier, 'utf8'));
    return p.s ? p : { v: p.version, t: 0, s: p };
  }
  // (gardée par version du moteur et des données : une autre version la refait)
  const empreinte = createHash('sha1')
    .update(E.GAME_VERSION + E.STATE_VERSION + JSON.stringify(E.DATA))
    .digest('hex')
    .slice(0, 10);
  const garde = join(tmpdir(), `ferme-reprise-${empreinte}.json`);
  if (existsSync(garde)) return JSON.parse(readFileSync(garde, 'utf8'));
  console.log('La partie de référence se joue (≈ 25 s)…');
  const s = ileDeQuinze();
  const partie = { v: s.version, t: 0, s };
  writeFileSync(garde, JSON.stringify(partie));
  return partie;
}

/* ---------- le serveur ---------- */

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
};
const COMPRESSES = new Set(['.html', '.js', '.css', '.json', '.svg']);

// HTTP/2 comme en ligne (les demandes partent ensemble, au lieu de 6 à la fois) : il veut un certificat, fait ici pour
// ce passage (openssl), et reconnu par ce navigateur-là seulement, par son empreinte : avec un certificat simplement
// toléré (--ignore-certificate-errors), Chromium ne garde rien en cache et la mesure est fausse.
function certificat() {
  const d = mkdtempSync(join(tmpdir(), 'ferme-cert-')),
    cle = join(d, 'cle.pem'),
    cert = join(d, 'cert.pem');
  const sujet = ['-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1'];
  const demande = [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-days',
    '2',
    '-keyout',
    cle,
    '-out',
    cert,
    ...sujet,
  ];
  execFileSync('openssl', demande, { stdio: 'ignore' });
  const paire = { key: readFileSync(cle), cert: readFileSync(cert) };
  const publique = new X509Certificate(paire.cert).publicKey.export({ type: 'spki', format: 'der' });
  paire.empreinte = createHash('sha256').update(publique).digest('base64');
  rmSync(d, { recursive: true });
  return paire;
}
const CERTIFICAT = certificat();

// Un site servi comme en ligne : compressé, une empreinte par fichier (ETag), et le cache voulu. « perime » : gardé mais
// à revérifier (no-cache : l'état d'un cache de 10 minutes après une absence) ; « garde » : les adresses « ?v=… » gardées
// pour de bon (ce que donnerait un cache durable). → { base, compte (les requêtes et les octets), fermer }.
async function servir(site) {
  const compte = { requetes: 0, octets: 0 };
  const prets = new Map();
  const preparer = (f) => {
    if (!prets.has(f)) {
      const brut = readFileSync(f),
        type = extname(f).toLowerCase(),
        gz = COMPRESSES.has(type);
      const entetes = {
        'content-type': TYPES[type] || 'application/octet-stream',
        etag: `"${createHash('sha1').update(brut).digest('hex').slice(0, 16)}"`,
        ...(gz ? { 'content-encoding': 'gzip' } : {}),
      };
      prets.set(f, { corps: gz ? gzipSync(brut) : brut, entetes });
    }
    return prets.get(f);
  };
  const serveur = createSecureServer({ key: CERTIFICAT.key, cert: CERTIFICAT.cert }, (req, res) => {
    const url = new URL(req.url, 'http://x');
    const f = normalize(join(site, decodeURIComponent(url.pathname)));
    if (!f.startsWith(site + sep) || !existsSync(f) || statSync(f).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    const { corps, entetes } = preparer(f);
    const durable = CACHE === 'garde' && url.search;
    const h = { ...entetes, 'cache-control': durable ? 'max-age=31536000, immutable' : 'no-cache' };
    compte.requetes += 1;
    if (req.headers['if-none-match'] === entetes.etag) {
      res.writeHead(304, h).end();
      return;
    }
    compte.octets += corps.length;
    res.writeHead(200, h).end(corps);
  });
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  return { base: `https://127.0.0.1:${serveur.address().port}`, compte, fermer: () => serveur.close() };
}

/* ---------- dans la page ---------- */

// La sauvegarde posée à la première page, les jalons du chargement relevés (window.Chargement, jeu.html) et une horloge
// qu'on peut avancer (l'absence d'un onglet resté ouvert). S'exécute avant les scripts de la page.
function preparerPage({ partie, absence, titre }) {
  const heure = Date.now.bind(Date);
  window.__avance = 0;
  Date.now = () => heure() + window.__avance;
  if (!localStorage.getItem('mesure-posee')) {
    localStorage.setItem('ferme-save', JSON.stringify({ ...partie, t: heure() - absence }));
    localStorage.setItem('mesure-posee', '1');
  }
  if (titre) sessionStorage.removeItem('ferme-titre-vu');
  else sessionStorage.setItem('ferme-titre-vu', '1');
  const jalons = (window.__jalons = {});
  const noter = (nom) => {
    if (!(nom in jalons)) jalons[nom] = performance.now();
  };
  const longues = (window.__longues = []);
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) longues.push([e.startTime, e.duration]);
  }).observe({ type: 'longtask', buffered: true });
  const choix = (e) => e.target.closest && e.target.closest('[data-titre="charger"]') && noter('appui');
  addEventListener('click', choix, true);
  let ecran;
  const suivre = (C) => {
    const { avance, fini, retiens, apres } = C;
    C.avance = (p) => {
      if (p >= 0.12) noter('demandees');
      if (p >= 0.549) noter('images');
      if (p >= 0.65) noter('scene');
      if (p >= 1) noter('vue');
      return avance(p);
    };
    C.fini = () => {
      noter('fini');
      return fini();
    };
    C.retiens = () => {
      const liberer = retiens();
      return () => {
        noter('rattrapee');
        return liberer();
      };
    };
    // (le fondu lancé : l'écran s'efface, le joueur voit la carte)
    C.apres = (f) =>
      apres(() => {
        noter('affiche');
        f();
      });
    return C;
  };
  Object.defineProperty(window, 'Chargement', {
    configurable: true,
    get: () => ecran,
    set: (C) => {
      ecran = suivre(C);
    },
  });
}
const affichee = () => !!window.__jalons.affiche;

/* ---------- les scénarios ---------- */

const ANDROID =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36';
async function ouvrir(navigateur, partie, { titre, absence }) {
  const ctx = await navigateur.newContext({
    viewport: { width: 393, height: 873 },
    isMobile: true,
    hasTouch: true,
    // (un Android : Phaser y règle autrement ses chargements)
    userAgent: ANDROID,
  });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.addInitScript(preparerPage, { partie, absence, titre });
  return { ctx, page, erreurs, cdp: await ctx.newCDPSession(page) };
}
async function charger(page, base, titre) {
  await page.goto(`${base}/jeu.html`, { waitUntil: 'commit' });
  if (titre) {
    await page.waitForSelector('[data-titre="charger"]', { timeout: ATTENTE_MS });
    await page.evaluate(() => (window.__jalons.titre = performance.now()));
    await page.waitForTimeout(2000); // (le joueur lit l'écran)
    await page.click('[data-titre="charger"]');
  }
  await page.waitForFunction(affichee, null, { timeout: ATTENTE_MS });
}

async function mesurerPage(navigateur, site, partie) {
  const { ctx, page, erreurs, cdp } = await ouvrir(navigateur, partie, { titre: true, absence: ABSENCE_MS });
  if (CACHE !== 'vide') {
    // (une première visite, à pleine vitesse, remplit le cache du navigateur ; puis la sauvegarde est reposée)
    await charger(page, site.base, true);
    await page.waitForTimeout(3000);
    await page.goto(`${site.base}/cookies.html`);
    await page.evaluate(() => localStorage.removeItem('mesure-posee'));
  }
  if (RESEAUX[RESEAU]) {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, ...RESEAUX[RESEAU] });
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  Object.assign(site.compte, { requetes: 0, octets: 0 });
  await charger(page, site.base, true);
  const titre = await page.evaluate(() => window.__jalons.titre);
  const { requetes, octets } = site.compte;
  await page.waitForTimeout(3000);
  const { jalons, longues } = await page.evaluate(() => ({ jalons: window.__jalons, longues: window.__longues }));
  await ctx.close();
  const depuis = (nom) => (nom in jalons ? jalons[nom] - jalons.appui : NaN);
  const apres = longues.filter(([t]) => t >= jalons.affiche).map(([, d]) => d);
  return {
    erreurs,
    mesures: {
      'écran-titre (depuis l’ouverture)': titre,
      'images demandées': depuis('demandees'),
      'images reçues': depuis('images'),
      'scène créée': depuis('scene'),
      'vue dessinée': depuis('vue'),
      'absence rattrapée': depuis('rattrapee'),
      'carte affichée': depuis('affiche'),
      'pire blocage ensuite': Math.max(0, ...apres),
      requêtes: requetes,
      'Ko reçus': octets / 1024,
    },
  };
}

async function mesurerOnglet(navigateur, site, partie) {
  const { ctx, page, erreurs, cdp } = await ouvrir(navigateur, partie, { titre: false, absence: 0 });
  await charger(page, site.base, false);
  await page.waitForTimeout(5000); // (les images qui suivent la carte)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.waitForTimeout(1000);
  // (l'horloge avance, la page redevient visible ; jusqu'à ce que l'écran de chargement s'efface)
  const duree = await page.evaluate(
    (absence) =>
      new Promise((ok) => {
        const debut = performance.now();
        window.__avance += absence;
        document.dispatchEvent(new Event('visibilitychange'));
        const voir = () => {
          if (window.Chargement.ouvert()) setTimeout(voir, 5);
          else ok(performance.now() - debut);
        };
        setTimeout(voir, 5);
      }),
    ABSENCE_MS,
  );
  await ctx.close();
  return { erreurs, mesures: { 'écran de chargement': duree } };
}

/* ---------- le passage ---------- */

function trouvePlaywright() {
  const req = createRequire(import.meta.url);
  const pistes = ['playwright', '/opt/node-tools/node_modules/playwright'];
  try {
    pistes.push(join(execSync('npm root -g').toString().trim(), 'playwright'));
  } catch {
    /* (pas de npm) */
  }
  for (const p of pistes) {
    try {
      return req(p);
    } catch {
      /* suivant */
    }
  }
  return null;
}
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync('/opt/pw-browsers')) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
}
const playwright = trouvePlaywright();
if (!playwright) {
  console.error('✗ Playwright introuvable : rien de mesuré.');
  process.exit(1);
}

const mediane = (L) => [...L].sort((a, b) => a - b)[L.length >> 1];
const partie = lirePartie();
// (les autres hôtes introuvables, plutôt que des requêtes interceptées : l'interception coupe le cache du navigateur)
const navigateur = await playwright.chromium.launch({
  args: [
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
    `--ignore-certificate-errors-spki-list=${CERTIFICAT.empreinte}`,
  ],
});
const MESURER = { page: mesurerPage, onglet: mesurerOnglet };
let rates = 0;
for (const scenario of SCENARIOS) {
  const mesurer = MESURER[scenario];
  if (!mesurer) {
    console.error(`✗ Scénario inconnu : ${scenario} (page, onglet).`);
    rates += 1;
    continue;
  }
  const releves = SITES.map(() => []);
  for (let k = 0; k < ESSAIS; k++) {
    // (les sites en alternance : la machine varie d'une minute à l'autre)
    for (const [i, dossier] of SITES.entries()) {
      const site = await servir(dossier);
      const { erreurs, mesures } = await mesurer(navigateur, site, partie);
      site.fermer();
      releves[i].push(mesures);
      if (erreurs.length) {
        rates += 1;
        console.error(`✗ ${dossier} : ${erreurs.slice(0, 3).join(' · ')}`);
      }
    }
  }
  const conditions = scenario === 'page' ? `, réseau ${RESEAU}, cache ${CACHE}, depuis l'appui sur « Charger »` : '';
  console.log(
    `\nScénario « ${scenario} » : ${ABSENCE_MS / 3600000} h d'absence, processeur ×${CPU}${conditions}. Médiane de ${ESSAIS} (ms) :`,
  );
  const table = {};
  for (const [i, dossier] of SITES.entries()) {
    for (const nom of Object.keys(releves[i][0])) {
      const L = releves[i].map((m) => m[nom]);
      (table[nom] ||= {})[dossier] =
        `${Math.round(mediane(L))} (${Math.round(Math.min(...L))} à ${Math.round(Math.max(...L))})`;
    }
  }
  console.table(table);
}
await navigateur.close();
process.exit(rates ? 1 : 0);
