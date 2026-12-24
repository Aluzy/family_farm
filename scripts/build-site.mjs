#!/usr/bin/env node
// Construit le site à mettre en ligne, dans _site/.
//
// Le dépôt contient le jeu tel qu'on le développe : des modules ES (js/engine/,
// js/ui/) que jeu.html charge un par un. Le site en ligne, lui, reçoit :
//
//   - js/jeu.bundle.js : tous les modules regroupés en un seul fichier, minifié
//     (esbuild). Un fichier au lieu d'une cinquantaine, et une version du jeu
//     toujours entière : pas de mélange d'anciens et de nouveaux modules ;
//   - jeu.html : la même page, qui charge ce fichier, chaque fichier local suivi
//     de « ?v=<empreinte de son contenu> ». Un fichier modifié change d'adresse,
//     le navigateur le recharge ; un fichier inchangé reste en cache ;
//   - js/assets-versions.js : l'empreinte de chaque fichier de assets/ (images,
//     cartes), que js/farm-stage.js ajoute à leurs adresses (« ?v=… »). Une image
//     ou une carte modifiée est donc rechargée, même sur un téléphone qui l'a en cache ;
//   - js/carte.bundle.js : les scripts classiques de la carte (ceux que jeu.html charge après Phaser, de
//     js/carte/kit.js à js/farm-stage.js), minifiés un à un (esbuild, sans changer leur forme : mêmes noms
//     globaux) puis mis bout à bout, dans l'ordre de la page. Un fichier au lieu de près de quatre-vingt-dix ;
//     la liste et l'ordre se lisent dans jeu.html, rien à recopier ici. js/telemetry.js, chargé avant
//     Phaser (et strict au niveau du fichier), reste à part, minifié ;
//   - l'écran de chargement de jeu.html : ses images et sa police écrites dans la page (data:) ;
//   - les autres pages, le style, les images et Phaser, copiés tels quels.
//
// Les tests, les scripts, les données sources (data/) et les modules eux-mêmes
// ne sont pas mis en ligne. Dans assets/, les fichiers de travail ne le sont pas non
// plus (ASSETS_HORS_SITE) : cartes et jeux de tuiles Tiled (.tmj, .tsx), images que
// seuls les générateurs Python lisent. Une carte publiée qui demanderait l'une de ces
// images arrête la construction.
//
// _site/atelier/donnees.json : les rampes des scripts de dessin et la liste des images de assets/, pour
// l'atelier des sprites de la console (scripts/atelier-donnees.mjs).
//
// La carte des sources de jeu.bundle.js (.map) n'est pas publiée ; pour l'avoir en
// local : node scripts/build-site.mjs --sourcemap
//
// L'action GitHub (.github/workflows/site.yml) lance ce script à chaque push sur
// main, après les tests, puis publie _site/. En local : npm install, puis
//   node scripts/build-site.mjs      (ou : npm run build)
//   python3 -m http.server -d _site  (pour voir le résultat)

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { ROOT } from './lib/engine-source.mjs';
import { donneesAtelier } from './atelier-donnees.mjs';

let esbuild;
try {
  esbuild = await import('esbuild');
} catch (err) {
  console.error('✗ esbuild est introuvable : lancer « npm install » une fois, puis recommencer.');
  process.exit(1);
}

const OUT = join(ROOT, '_site');
const PAGES = ['index.html', 'jeu.html', 'encyclopedie.html', 'cookies.html', 'cgv.html'];
const FOLDERS = ['css', 'assets', 'vendor'];
// Fichiers de assets/ jamais mis en ligne : le jeu ne les charge pas.
const ASSETS_HORS_SITE = [
  /\.(tmj|tsx)$/,                     // cartes et jeux de tuiles de travail Tiled (scripts/build-map.mjs en tire les .json)
  // images lues seulement par les générateurs (scripts/carte/*.py) ou par Tiled, dont aucune
  // carte construite ne pose de tuile (la vérification plus bas le garantit)
  /^(arbre_clair|pin_clair|barrieres|bordure_eau|bordure_eau_herbe|eau|herbe_chemin|herbe_deco)\.png$/,
  // les icônes une par une et leurs galeries (scripts/icones/build.py) : le jeu lit les planches
  /^(icones|dessins)(\/|$)/,
  /^police\.json$/,
];
const SOURCEMAP = process.argv.includes('--sourcemap');
const ENTRY = 'js/main.js';
const BUNDLE = 'js/jeu.bundle.js';

rmSync(OUT, { recursive: true, force: true });
for (const f of PAGES) {
  mkdirSync(dirname(join(OUT, f)), { recursive: true });
  cpSync(join(ROOT, f), join(OUT, f));
}
const assetsDir = join(ROOT, 'assets') + sep;
const published = (src) => {
  if (src.endsWith('.DS_Store')) return false;
  if (!src.startsWith(assetsDir)) return true;
  const name = src.slice(assetsDir.length).split(sep).join('/');
  return !ASSETS_HORS_SITE.some((re) => re.test(name));
};
for (const d of FOLDERS) {
  cpSync(join(ROOT, d), join(OUT, d), { recursive: true, filter: published });
}

/* les scripts classiques : minifiés sans changer de forme (pas de « format » : les noms globaux comme Telemetry
   restent tels quels) ; ceux de la carte, mis bout à bout dans l'ordre de jeu.html (CARTE_BUNDLE) */
const minifier = async (f) => (await esbuild.transform(readFileSync(join(ROOT, f), 'utf8'), {
  loader: 'js', minify: true, charset: 'utf8', legalComments: 'none', sourcefile: f, logLevel: 'warning',
})).code;
const SEULS = ['js/telemetry.js'];
for (const f of SEULS) {
  mkdirSync(dirname(join(OUT, f)), { recursive: true });
  writeFileSync(join(OUT, f), await minifier(f));
}
// (le bloc de la carte : les balises <script src="js/…"> de jeu.html, l'une après l'autre, juste après Phaser)
const PHASER_TAG = '<script src="vendor/phaser.min.js"></script>';
const STAGE_TAG = '<script src="js/farm-stage.js"></script>';
const pageJeu = readFileSync(join(ROOT, 'jeu.html'), 'utf8');
const debutCarte = pageJeu.indexOf(PHASER_TAG) + PHASER_TAG.length, finCarte = pageJeu.indexOf(STAGE_TAG) + STAGE_TAG.length;
if (pageJeu.split(PHASER_TAG).length !== 2 || pageJeu.split(STAGE_TAG).length !== 2 || finCarte < debutCarte) {
  console.error(`✗ jeu.html : ${PHASER_TAG} puis ${STAGE_TAG} sont attendus une fois chacun, dans cet ordre.`);
  process.exit(1);
}
const BLOC_CARTE = pageJeu.slice(debutCarte, finCarte);
const CARTE = [...BLOC_CARTE.matchAll(/<script src="(js\/[^"]+\.js)"><\/script>/g)].map((m) => m[1]);
if (BLOC_CARTE.replace(/<script src="js\/[^"]+\.js"><\/script>/g, '').trim()) {
  console.error('✗ jeu.html : entre Phaser et js/farm-stage.js, seules des balises <script src="js/….js"></script> sont attendues.');
  process.exit(1);
}
const CARTE_BUNDLE = 'js/carte.bundle.js';
const morceaux = [];
for (const f of CARTE) morceaux.push(await minifier(f));
writeFileSync(join(OUT, CARTE_BUNDLE), `${morceaux.join(';\n')}\n`);

/* les cartes publiées : chaque planche qu'elles demandent est publiée aussi (une image de
   assets/ écartée par ASSETS_HORS_SITE ne doit manquer à aucune carte) */
const missing = [];
for (const name of readdirSync(join(OUT, 'assets'), { recursive: true })) {
  if (!String(name).endsWith('.json')) continue;
  let map;
  try { map = JSON.parse(readFileSync(join(OUT, 'assets', name), 'utf8')); } catch { continue; }
  for (const t of (map && Array.isArray(map.tilesets) ? map.tilesets : [])) {
    if (t.image && existsSync(join(ROOT, 'assets', t.image)) && !existsSync(join(OUT, 'assets', t.image))) {
      missing.push(`assets/${name} demande ${t.image}, écartée du site (ASSETS_HORS_SITE)`);
    }
  }
}
if (missing.length) {
  console.error(missing.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}

/* les modules, regroupés */
await esbuild.build({
  entryPoints: [join(ROOT, ENTRY)],
  outfile: join(OUT, BUNDLE),
  bundle: true,
  format: 'iife',       // un script classique : s'exécute en fin de page, comme avant les modules
  target: ['es2020'],
  minify: true,
  sourcemap: SOURCEMAP, // jeu.bundle.js.map : seulement avec --sourcemap (en local), jamais publié
  charset: 'utf8',      // les accents et les émojis restent tels quels
  legalComments: 'none',
  logLevel: 'warning',
});

const fingerprint = (path) => createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 10);

/* les autres pages : leurs icônes en pixel art (js/icones-page.js), regroupées aussi */
const PAGE_ENTRY = 'js/icones-page.js';
const PAGE_BUNDLE = 'js/icones.bundle.js';
await esbuild.build({
  entryPoints: [join(ROOT, PAGE_ENTRY)],
  outfile: join(OUT, PAGE_BUNDLE),
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
});
const PAGE_TAG = `<script type="module" src="${PAGE_ENTRY}"></script>`;
for (const page of PAGES.filter((p) => p !== 'jeu.html')) {
  const src = readFileSync(join(OUT, page), 'utf8');
  if (!src.includes(PAGE_TAG)) continue;
  writeFileSync(join(OUT, page), src.replace(PAGE_TAG, `<script src="${PAGE_BUNDLE}?v=${fingerprint(join(OUT, PAGE_BUNDLE))}" defer></script>`));
}

/* la page du jeu */
const MODULE_TAG = `<script type="module" src="${ENTRY}"></script>`;
let html = readFileSync(join(OUT, 'jeu.html'), 'utf8');
if (html.split(MODULE_TAG).length !== 2) {
  console.error(`✗ jeu.html : la balise ${MODULE_TAG} est attendue une fois, exactement sous cette forme.`);
  process.exit(1);
}
html = html.replace(MODULE_TAG, `<script src="${BUNDLE}"></script>`);

/* l'écran de chargement (jeu.html, <style id="style-chargement"> et le logo de #chargement) : ses images et sa
   police écrites dans la page (data:), pour qu'il s'affiche complet dès l'arrivée de la page, sans attendre
   d'autres fichiers. Les sources restent dans assets/ ; seul le site construit les reçoit ainsi. */
const MIME = { png: 'image/png', woff: 'font/woff' };
const enLigne = (ref) => {
  const ext = ref.split('.').pop();
  if (!MIME[ext]) { console.error(`✗ jeu.html, écran de chargement : ${ref}, type inconnu (png ou woff attendus)`); process.exit(1); }
  return `data:${MIME[ext]};base64,${readFileSync(join(ROOT, ref)).toString('base64')}`;
};
const STYLE_CHARGEMENT = /<style id="style-chargement">[\s\S]*?<\/style>/;
const LOGO_CHARGEMENT = /(<div class="chargement-titre"><img src=")(assets\/[^"]+)(")/;
if (!STYLE_CHARGEMENT.test(html) || !LOGO_CHARGEMENT.test(html)) {
  console.error('✗ jeu.html : le bloc <style id="style-chargement"> et le logo de #chargement sont attendus.');
  process.exit(1);
}
html = html
  .replace(STYLE_CHARGEMENT, (bloc) => bloc.replace(/url\('(assets\/[^']+)'\)/g, (_, ref) => `url('${enLigne(ref)}')`))
  .replace(LOGO_CHARGEMENT, (_, avant, ref, apres) => `${avant}${enLigne(ref)}${apres}`);

/* les fichiers de assets/ (images, cartes) : chargés par js/farm-stage.js, qui ajoute
   « ?v=<empreinte> » à chaque adresse d'après la table écrite ici. Ce fichier de table
   reçoit lui-même son empreinte plus bas, comme les autres scripts de la page. */
const ASSET_VERSIONS = 'js/assets-versions.js';
const assetVersions = {};
for (const name of readdirSync(join(OUT, 'assets'), { recursive: true })) {
  const file = join(OUT, 'assets', name);
  if (statSync(file).isFile()) assetVersions[String(name).split(sep).join('/')] = fingerprint(file);
}
writeFileSync(join(OUT, ASSET_VERSIONS),
  `// Généré par scripts/build-site.mjs : empreinte du contenu de chaque fichier de assets/.\n` +
  `window.FERME_ASSET_VERSIONS = ${JSON.stringify(assetVersions, null, 1)};\n`);
// (la table des empreintes avant la carte, qui la lit : js/farm-stage.js ; puis la carte en un fichier)
html = html.replace(BLOC_CARTE, `\n<script src="${ASSET_VERSIONS}"></script>\n<script src="${CARTE_BUNDLE}"></script>`);

const errors = [];
let count = 0;
/* chaque script et style local d'une page suivi de « ?v=<empreinte> » */
const stamp = (page, src) => src.replace(/(<(?:script[^>]*\bsrc|link[^>]*\bhref)=")([^"]+)(")/g, (tag, before, ref, after) => {
  if (/^[a-z]+:\/\//i.test(ref)) return tag; // adresse externe
  if (ref.includes('?')) { errors.push(`${ref} : pas de « ?… » dans ${page}, le suffixe est ajouté ici`); return tag; }
  const file = join(OUT, ref);
  if (!existsSync(file)) { errors.push(`${ref} : fichier absent du site construit (${page})`); return tag; }
  count++;
  return `${before}${ref}?v=${fingerprint(file)}${after}`;
});
html = stamp('jeu.html', html);
/* les scripts du jeu (le suivi, Phaser, la table des empreintes, la carte, le jeu) : demandés tout de suite
   (<link rel="preload">), mais lancés après la première image de l'écran de chargement (window.Chargement.pret,
   jeu.html). En balises <script> au bas
   de la page, le navigateur les exécutait avant de rien peindre : sur un téléphone, une seconde d'écran blanc ou
   figé. Insérés un par un (async = false), ils gardent leur ordre. */
const SCRIPTS_DU_JEU = /(?:<script src="[^"]+"><\/script>\s*)+(?=<\/body>)/;
const blocDuJeu = html.match(SCRIPTS_DU_JEU);
if (!blocDuJeu) errors.push('jeu.html : les balises <script src="…"> du jeu sont attendues à la fin de la page');
else {
  const srcs = [...blocDuJeu[0].matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  html = html.replace(SCRIPTS_DU_JEU, `${srcs.map((s) => `<link rel="preload" as="script" href="${s}">`).join('\n')}
<script>
// (scripts/build-site.mjs : les scripts du jeu après la première image de l'écran de chargement, dans l'ordre)
(function () {
  var l = ${JSON.stringify(srcs)};
  function lance() { for (var i = 0; i < l.length; i++) { var e = document.createElement('script'); e.src = l[i]; e.async = false; document.body.appendChild(e); } }
  if (window.Chargement && window.Chargement.pret) window.Chargement.pret(lance);
  else requestAnimationFrame(function () { setTimeout(lance, 0); });
})();
</script>
`);
}
if (/type="module"/.test(html)) errors.push('jeu.html : il reste un <script type="module"> après le regroupement');
if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
writeFileSync(join(OUT, 'jeu.html'), html);

/* l'atelier des sprites de la console (worker/src/sprites.html) : les rampes des scripts de dessin et la
   liste des images de assets/ (scripts/atelier-donnees.mjs), relues par le Worker (GET /admin/api/atelier) */
const atelier = donneesAtelier(ROOT);
mkdirSync(join(OUT, 'atelier'), { recursive: true });
writeFileSync(join(OUT, 'atelier', 'donnees.json'), JSON.stringify(atelier));

const ko = (f) => Math.round(statSync(join(OUT, f)).size / 1024);
let total = 0;
for (const name of readdirSync(OUT, { recursive: true })) {
  const st = statSync(join(OUT, name));
  if (st.isFile()) total += st.size;
}
console.log(`_site/ construit : ${BUNDLE} ${ko(BUNDLE)} Ko, ${CARTE_BUNDLE} ${ko(CARTE_BUNDLE)} Ko (${CARTE.length} scripts), jeu.html ${ko('jeu.html')} Ko, ${count} fichiers suivis d'une empreinte, ${Object.keys(assetVersions).length} fichiers de assets/ aussi ; ${(total / 1048576).toFixed(1)} Mo en tout.`);
