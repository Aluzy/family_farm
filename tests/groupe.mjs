#!/usr/bin/env node
// Un groupe de fichiers de tests joués dans un seul processus (lancé par tests/run-tests.mjs, un groupe par
// processeur). Les fichiers se suivent sans isolation (node:test, isolation « none ») : les modules du jeu, les
// données compilées et l'île générée (mise en cache par graine) se chargent une fois pour tout le groupe, au lieu
// d'une fois par fichier.
//
// Entrée : node tests/groupe.mjs <motifs en JSON> <fichier>…   (motifs : les --grep du lanceur, [] pour tous)
// Sortie : un message au lanceur (process.send) : { fichiers: { <chemin>: { passes, echecs, lents, ms } }, ok }.
// `ok` faux sans échec rattaché à un fichier : une erreur hors des tests (une exception lancée après la fin d'un
// test, par exemple) ; le lanceur montre alors la sortie d'erreur du groupe.

import { run } from 'node:test';
import { resolve } from 'node:path';

const [motifsJson, ...entrees] = process.argv.slice(2);
const motifs = JSON.parse(motifsJson || '[]');
const fichiers = entrees.map((f) => resolve(f));
const parFichier = Object.fromEntries(fichiers.map((f) => [f, { passes: 0, echecs: [], lents: [], ms: 0 }]));
const LENT_MS = 50;

function messageDe(err) {
  if (!err) return 'échec';
  const cause = err.cause ?? err;
  return (cause && cause.message) || String(cause);
}

// Un test de premier niveau : compté au fichier qui l'appelle. Un fichier qui ne se charge pas (module
// introuvable, erreur au chargement) arrive comme un test sans fichier, nommé par son chemin.
function noter(d, ok) {
  if (d.nesting !== 0 || d.details?.type === 'suite' || d.skip || d.todo) return;
  const chemin = d.file ?? (parFichier[resolve(String(d.name))] ? resolve(String(d.name)) : null);
  const f = chemin && parFichier[chemin];
  if (!f) {
    if (!ok) echecsHorsFichier.push({ nom: d.name, erreur: messageDe(d.details?.error) });
    return;
  }
  if (!d.file) {
    f.echecs.push({ nom: '(fichier)', erreur: messageDe(d.details?.error) });
    return;
  }
  const ms = d.details?.duration_ms ?? 0;
  f.ms += ms;
  if (ok) f.passes++;
  else f.echecs.push({ nom: d.name, erreur: messageDe(d.details?.error) });
  if (ms > LENT_MS) f.lents.push({ nom: d.name, ms });
}

const echecsHorsFichier = [];
let ok = true;
// (une exception hors des tests n'arrive dans aucun événement de node:test : son message est noté ici)
const horsDesTests = (quoi) => (err) => {
  ok = false;
  echecsHorsFichier.push({ nom: `${quoi} hors des tests`, erreur: (err && err.stack) || String(err) });
};
process.on('uncaughtException', horsDesTests('exception'));
process.on('unhandledRejection', horsDesTests('promesse rejetée'));
const flux = run({
  files: fichiers,
  isolation: 'none',
  testNamePatterns: motifs.length ? motifs.map((m) => new RegExp(m)) : undefined,
});
flux.on('test:pass', (d) => noter(d, true));
flux.on('test:fail', (d) => noter(d, false));
flux.on('test:summary', (d) => {
  if (!d.success) ok = false;
});
for await (const _ of flux); // eslint-disable-line no-unused-vars

process.send({ fichiers: parFichier, horsFichier: echecsHorsFichier, ok }, () => process.exit(0));
