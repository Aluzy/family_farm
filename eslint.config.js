// La configuration d'ESLint (docs/jeu.md).
//
// Pour l'instant, seul le code neuf du chantier « l'île de 300 × 300 » est vérifié : la liste NOUVEAUX
// plus bas. L'ancien code n'est pas encore passé par ESLint ; il le sera plus tard, à part, pour ne pas
// mêler ses milliers de remarques aux vraies erreurs du code neuf. Un fichier qui rejoint la vérification
// s'ajoute à NOUVEAUX ici et dans .prettierignore.
//
//   npm run lint        (ESLint, puis Prettier en vérification)
//   npm run format      (Prettier réécrit les fichiers vérifiés)

import js from '@eslint/js';
import globals from 'globals';

// Les fichiers vérifiés (des motifs, depuis la racine du dépôt).
const NOUVEAUX = [
  'eslint.config.js',
  'js/ui/qr.js',
  'tests/engine/qr.test.mjs',
  'js/engine/bibliotheque.js',
  'js/ui/bibliotheque.js',
  'tests/engine/bibliotheque.test.mjs',
  'js/engine/famille-bateau.js',
  'js/ui/famille-bateau.js',
  'tests/engine/famille-bateau.test.mjs',
  'js/engine/encyclopedie-partie.js',
  'tests/engine/encyclopedie-partie.test.mjs',
  'tests/engine/taches-loin.test.mjs',
  'tests/engine/restaurant-salle.test.mjs',
  'tests/engine/sur-table.test.mjs',
  'tests/engine/decor-batiments.test.mjs',
  'tests/engine/mobilier-commerces.test.mjs',
  'tests/engine/labo-village.test.mjs',
  'js/engine/mouvements.js',
  'scripts/labo-village.mjs',
  'scripts/mesure-reprise.mjs',
  'tests/engine/carte-textures.test.mjs',
  'scripts/labo-village/labo.mjs',
  'tests/engine/pavage.test.mjs',
  'js/carte/ferme/pavage.js',
  'js/carte/ferme/bulle-meuble.js',
  'js/engine/echecs.js',
  'js/engine/billard.js',
  'js/engine/musique.js',
  'js/ui/musique.js',
  'js/ui/ardoise.js',
  'tests/engine/musique.test.mjs',
  'tests/engine/classement.test.mjs',
  'js/ui/billard.js',
  'tests/engine/billard.test.mjs',
  'js/engine/jeux.js',
  'js/ui/echecs.js',
  'js/ui/minijeux.js',
  'js/engine/minijeux/index.js',
  'js/engine/minijeux/memo.js',
  'js/engine/minijeux/salle.js',
  'js/engine/minijeux/gains.js',
  'js/engine/minijeux/puzzle.js',
  'js/engine/minijeux/peche.js',
  'js/engine/minijeux/defis.js',
  'tests/engine/minijeux-defis.test.mjs',
  'tests/engine/minijeux-peche.test.mjs',
  'scripts/ui/puzzles-captures.mjs',
  'tests/engine/minijeux-puzzle.test.mjs',
  'tests/engine/minijeux.test.mjs',
  'tests/engine/echecs.test.mjs',
  'tests/engine/jeux.test.mjs',
  'tests/engine/coffres-machines.test.mjs',
  'scripts/encyclopedie/fiches.mjs',
  'scripts/encyclopedie/guides.mjs',
  'tests/engine/encyclopedie-guides.test.mjs',
  'tests/engine/encyclopedie-fiches.test.mjs',
  'js/engine/ile.js',
  'js/engine/commande-voilier.js',
  'tests/engine/commande-voilier.test.mjs',
  'js/ui/commande-voilier.js',
  'js/ui/foyer-village.js',
  'js/engine/foyer-village.js',
  'js/engine/sieges.js',
  'tests/engine/sieges.test.mjs',
  'tests/engine/foyer-village.test.mjs',
  'js/engine/touristes.js',
  'js/ui/lunette.js',
  'js/engine/potion.js',
  'tests/engine/potion.test.mjs',
  'js/engine/trottoirs.js',
  'tests/engine/trottoirs.test.mjs',
  'tests/engine/touristes.test.mjs',
  'tests/engine/audit-correctifs.test.mjs',
  'js/engine/competences.js',
  'js/engine/rangement.js',
  'js/engine/coffre-maison.js',
  'js/engine/fantomes.js',
  'js/ui/coffre.js',
  'js/ui/gestionnaire.js',
  'js/ui/armoire.js',
  'tests/engine/personnages-pieces.test.mjs',
  'js/ui/arrosage.js',
  'js/engine/ile/station-arrosage.js',
  'js/ui/sac.js',
  'js/ui/sac-usage.js',
  'tests/engine/rangement.test.mjs',
  'tests/engine/retraits.test.mjs',
  'tests/groupe.mjs',
  'tests/engine/chrono.mjs',
  'js/engine/ile/**/*.js',
  'js/ui/ile-sol.js',
  'js/ui/abri-ile.js',
  'js/ui/place-ile.js',
  'js/ui/mairie.js',
  'js/ui/ecole.js',
  'js/ui/restaurant.js',
  'js/engine/ile/ecole.js',
  'tests/engine/ile-ecole.test.mjs',
  'js/engine/etoiles.js',
  'js/ui/etoiles.js',
  'tests/engine/etoiles.test.mjs',
  'js/engine/ile/banque.js',
  'js/ui/banque.js',
  'tests/engine/ile-banque.test.mjs',
  'js/ui/competences.js',
  'scripts/ile/**/*.mjs',
  'tests/engine/ile*.test.mjs',
  'js/main.js',
  'js/ui/ecrans.js',
  'tests/engine/ecrans.test.mjs',
  'tests/engine/encyclopedie-textes.mjs',
];

export default [
  // Tout le reste est ignoré : un motif « ! » remet un fichier dans la vérification.
  { ignores: ['**/*.{js,mjs,cjs}', ...NOUVEAUX.map((m) => '!' + m)] },

  js.configs.recommended,

  {
    files: NOUVEAUX,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      // Le moteur tourne dans la page et dans Node (les tests, les scripts) : il ne doit compter que sur ce
      // que les deux ont en commun ; les globales des deux sont permises, la règle « pas de page » se vérifie
      // à part (le moteur n'importe rien de js/ui ni de js/carte).
      globals: { ...globals.browser, ...globals.node },
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // La justesse
      eqeqeq: ['error', 'smart'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-shadow': 'error',
      'no-param-reassign': ['error', { props: false }],
      'no-unused-vars': ['error', { args: 'after-used', argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-implicit-coercion': ['error', { allow: ['!!'] }],
      'default-case-last': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      // La lisibilité : un fichier qui dépasse se découpe en dossier (docs/jeu.md)
      'max-lines': ['warn', { max: 1200, skipBlankLines: true, skipComments: true }],
      'max-depth': ['warn', 4],
      complexity: ['warn', 20],
      // Les performances (60 images par seconde, docs/jeu.md) : pas de construction cachée dans les boucles
      'no-loop-func': 'error',
      'no-new-wrappers': 'error',
      'no-array-constructor': 'error',
    },
  },

  // Les scripts et les tests écrivent dans la console
  {
    files: [
      'scripts/ile/**/*.mjs',
      'tests/engine/ile*.test.mjs',
      'scripts/labo-village.mjs',
      'scripts/mesure-reprise.mjs',
    ],
    rules: { 'no-console': 'off' },
  },
];
