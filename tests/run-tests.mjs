#!/usr/bin/env node
// Lanceur de tests pour Moon Bloom Village, posé sur node:test (le lanceur intégré de Node).
//
// Les tests du moteur sont rangés par thème dans tests/engine/*.test.mjs (aide commune :
// tests/engine/aide.mjs). Les autres suites : tests/test-data.mjs (données),
// tests/test-telemetry.mjs (suivi de session), tests/test-report.mjs (rapport quotidien), tests/test-comptes.mjs (comptes du jeu en ligne), tests/test-monde.mjs (monde partagé), tests/test-synchro.mjs (synchro en ligne), tests/test-admin.mjs (console d'administration), tests/test-atelier.mjs (données de l'atelier des sprites), tests/test-boutique.mjs (boutique).
// Les fichiers se répartissent en autant de groupes que de processeurs ; chaque groupe se joue dans un seul
// processus (tests/groupe.mjs, node:test sans isolation) : les modules du jeu et l'île générée s'y chargent une
// fois pour tout le groupe, pas une fois par fichier. La répartition suit la durée de chaque fichier au dernier
// passage (node_modules/.cache/tests-durees.json, local), ou sa taille faute de mieux. Un fichier qui ne se charge
// pas est compté en échec sans arrêter les autres ; une erreur hors des tests fait échouer son groupe.
// Les fichiers d'un groupe partagent leurs modules : un test qui change un réglage global (DATA, une constante
// du moteur) le remet en place avant de finir (tests/engine/aide.mjs : sansPenalite, avecLune…).
//
// Usage :
//   node tests/run-tests.mjs                  tests du moteur (tous les fichiers de tests/engine/)
//   node tests/run-tests.mjs --tous           toutes les suites (moteur, données, suivi, rapport)
//   node tests/run-tests.mjs cuisine nuit     seulement les fichiers dont le nom contient « cuisine » ou « nuit »
//   node tests/run-tests.mjs --grep "Moulin"  seulement les tests dont le nom correspond (expression régulière)
//   node tests/run-tests.mjs --chronos        les chronos au seuil exact (npm run perf) : les fichiers qui importent
//                                             tests/engine/chrono.mjs, joués l'un après l'autre dans un seul processus
//   node tests/run-tests.mjs --lent           affiche aussi la durée de chaque test de plus de 50 ms
// Un fichier se lance aussi seul : node --test tests/engine/cuisine.test.mjs (ou node tests/engine/cuisine.test.mjs).
// Code de sortie non nul en cas d'échec (ou si aucun test ne correspond).

import { fork } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');

// Suites, dans l'ordre d'affichage. Les tests du moteur rangés à part, tests/engine/village-*.test.mjs (ceux de l'île à
// bâtir, docs/jeu.md), forment leur propre suite, jouée en dernier.
const MOTEUR = readdirSync(join(ICI, 'engine')).filter((f) => f.endsWith('.test.mjs')).sort();
const DU_VILLAGE = (f) => f.startsWith('village-');
const SUITES = [
  { nom: 'moteur', titre: 'tests du moteur', fichiers: MOTEUR.filter((f) => !DU_VILLAGE(f)).map((f) => join(ICI, 'engine', f)) },
  { nom: 'données', titre: 'tests des données', fichiers: [join(ICI, 'test-data.mjs')] },
  { nom: 'suivi', titre: 'tests du suivi de session', fichiers: [join(ICI, 'test-telemetry.mjs')] },
  { nom: 'rapport', titre: 'tests du rapport quotidien', fichiers: [join(ICI, 'test-report.mjs')] },
  { nom: 'comptes', titre: 'tests des comptes du jeu en ligne', fichiers: [join(ICI, 'test-comptes.mjs')] },
  { nom: 'monde', titre: 'tests du monde partagé', fichiers: [join(ICI, 'test-monde.mjs')] },
  { nom: 'synchro', titre: 'tests de la synchro en ligne', fichiers: [join(ICI, 'test-synchro.mjs')] },
  { nom: 'console', titre: 'tests de la console d\'administration', fichiers: [join(ICI, 'test-admin.mjs'), join(ICI, 'test-atelier.mjs')] },
  { nom: 'boutique', titre: 'tests de la boutique (gemmes, Stripe)', fichiers: [join(ICI, 'test-boutique.mjs')] },
  { nom: 'village', titre: 'tests de l\'île à bâtir', fichiers: MOTEUR.filter(DU_VILLAGE).map((f) => join(ICI, 'engine', f)) },
];

const args = process.argv.slice(2);
let tous = false;
let chronos = false;
let lent = false;
const motifs = [];
const filtres = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--tous' || a === '--all') tous = true;
  else if (a === '--chronos') chronos = true;
  else if (a === '--lent') lent = true;
  else if (a === '--grep' || a === '-g') motifs.push(args[++i]);
  else if (a.startsWith('--grep=')) motifs.push(a.slice(7));
  else if (a === '--help' || a === '-h') {
    console.log('Usage : node tests/run-tests.mjs [--tous] [--grep motif] [--lent] [nom de fichier…]');
    process.exit(0);
  } else filtres.push(a);
}
if (motifs.some((m) => !m)) {
  console.error('--grep : motif manquant.');
  process.exit(2);
}

// --chronos : les fichiers qui mesurent une durée (ils importent tests/engine/chrono.mjs).
const mesureLeTemps = (f) => readFileSync(f, 'utf8').includes("from './chrono.mjs'");

// Un nom de fichier donné cherche dans toutes les suites ; sinon le moteur seul (ou tout avec --tous).
const nomCourt = (f) => basename(f).replace(/\.test\.mjs$|\.mjs$/, '').replace(/^test-/, '');
const choisis = SUITES.map((s) => ({
  ...s,
  fichiers: s.fichiers.filter((f) =>
    chronos ? mesureLeTemps(f) && (!filtres.length || filtres.some((m) => nomCourt(f).includes(m)))
    : filtres.length ? filtres.some((m) => nomCourt(f).includes(m)) : tous || s.nom === 'moteur' || s.nom === 'village'),
})).filter((s) => s.fichiers.length);
if (!choisis.length) {
  console.error(`Aucun fichier de tests ne correspond à : ${filtres.join(', ')}.`);
  process.exit(1);
}

const fichiers = choisis.flatMap((s) => s.fichiers);
const parFichier = new Map(fichiers.map((f) => [f, { passes: 0, echecs: [], lents: [], ms: 0 }]));
const debut = performance.now();

// La répartition : du plus long au plus court, chaque fichier au groupe le moins chargé.
const CACHE = join(RACINE, 'node_modules', '.cache', 'tests-durees.json');
let durees = {};
try {
  durees = JSON.parse(readFileSync(CACHE, 'utf8'));
} catch {
  durees = {};
}
const nomCache = (f) => relative(RACINE, f);
const poids = (f) => durees[nomCache(f)] ?? statSync(f).size / 10; // (faute de durée : ~1 s pour 10 Ko)
// (--chronos : un seul groupe, au calme : rien d'autre ne tourne pendant une mesure)
const groupes = Array.from({ length: chronos ? 1 : Math.min(fichiers.length, Math.max(1, availableParallelism())) }, () => ({ poids: 0, fichiers: [] }));
for (const f of [...fichiers].sort((x, y) => poids(y) - poids(x))) {
  const g = groupes.reduce((a, b) => (b.poids < a.poids ? b : a));
  g.poids += poids(f);
  g.fichiers.push(f);
}

// Un groupe : son processus, son message de fin, sa sortie d'erreur (montrée s'il échoue hors des tests).
const problemes = [];
function jouer(g, k) {
  return new Promise((fin) => {
    const enfant = fork(join(ICI, 'groupe.mjs'), [JSON.stringify(motifs), ...g.fichiers], {
      cwd: RACINE,
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      env: { ...process.env, TESTS_CHRONOS: chronos ? '1' : '0' },
    });
    let stderr = '';
    let recu = null;
    enfant.stdout.resume();
    enfant.stderr.on('data', (b) => (stderr += b));
    enfant.on('message', (m) => (recu = m));
    enfant.on('exit', (code) => {
      if (recu) {
        for (const [f, r] of Object.entries(recu.fichiers)) Object.assign(parFichier.get(f), r);
        for (const e of recu.horsFichier) problemes.push(`groupe ${k + 1} : ${e.nom}\n      ${e.erreur}`);
        const rattache = Object.values(recu.fichiers).some((r) => r.echecs.length) || recu.horsFichier.length;
        if (!recu.ok && !rattache) problemes.push(`groupe ${k + 1} : une erreur hors des tests\n      ${stderr.trim().split('\n').slice(-12).join('\n      ')}`);
      } else {
        problemes.push(`groupe ${k + 1} : le processus s'est arrêté (code ${code}) avant la fin\n      ${stderr.trim().split('\n').slice(-12).join('\n      ')}`);
      }
      fin();
    });
  });
}
await Promise.all(groupes.map(jouer));

// Les durées de ce passage, pour répartir le suivant (seulement sans --grep : une durée partielle tromperait).
if (!motifs.length) {
  for (const [f, r] of parFichier) if (r.ms) durees[nomCache(f)] = Math.round(r.ms);
  try {
    mkdirSync(dirname(CACHE), { recursive: true });
    writeFileSync(CACHE, `${JSON.stringify(durees, null, 1)}\n`);
  } catch {
    // (pas de cache : la répartition suivra la taille des fichiers)
  }
}

const total = { passes: 0, echecs: 0 };
const fmtMs = (ms) => `${Math.round(ms)} ms`;
for (const s of choisis) {
  const titre = `Moon Bloom Village — ${s.titre}${motifs.length ? ` (--grep ${motifs.join(' | ')})` : ''}`;
  console.log('');
  console.log(titre);
  console.log('-'.repeat(titre.length));
  let passes = 0;
  let echecs = 0;
  for (const fichier of s.fichiers) {
    const f = parFichier.get(fichier);
    const nom = relative(RACINE, fichier);
    passes += f.passes;
    echecs += f.echecs.length;
    if (motifs.length && !f.passes && !f.echecs.length) continue; // --grep : rien de retenu dans ce fichier
    const marque = f.echecs.length ? '✗' : '✓';
    console.log(`${marque} ${nom.padEnd(42)} ${String(f.passes + f.echecs.length).padStart(4)} test(s)  ${fmtMs(f.ms).padStart(7)}`);
    for (const e of f.echecs) {
      console.log(`    ✗ ${e.nom}`);
      console.log(`      ${String(e.erreur).split('\n').join('\n      ')}`);
    }
    if (lent) for (const l of f.lents) console.log(`    … ${fmtMs(l.ms).padStart(7)}  ${l.nom}`);
  }
  console.log(`${passes}/${passes + echecs} test(s) passé(s), ${echecs} échec(s).`);
  total.passes += passes;
  total.echecs += echecs;
}

if (problemes.length) {
  console.log('');
  console.log('Hors des fichiers de tests');
  console.log('--------------------------');
  for (const p of problemes) console.log(`✗ ${p}`);
  total.echecs += problemes.length;
}

const duree = ((performance.now() - debut) / 1000).toFixed(1);
console.log('');
if (choisis.length > 1) console.log(`Total : ${total.passes}/${total.passes + total.echecs} test(s) passé(s), ${total.echecs} échec(s), en ${duree} s.`);
else console.log(`Durée : ${duree} s.`);

if (total.echecs > 0) process.exit(1);
if (total.passes === 0) {
  console.error('Aucun test lancé.');
  process.exit(1);
}
process.exit(0);
