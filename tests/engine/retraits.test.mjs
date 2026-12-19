/* ==========================================================================
   Les retraits : ce qui a quitté le jeu n'y revient pas.
   Un seul fichier pour ces garde-fous, rangés en deux listes au lieu d'être semés dans les tests de chaque thème :
   - les modules retirés (le récit, les hameaux, la calèche, le grand monde, le dehors, le portage…) : le fichier
     n'existe plus, aucun fichier du jeu (js/, worker/src/) ne l'importe, jeu.html ne le charge pas ;
   - les sections et les objets retirés des données (data/*.json, compilés dans js/data.generated.js) ;
   - les fonctions et les constantes retirées du moteur (js/engine/index.js ne les exporte plus ; les anciens achats au
     Marché et la pousse de minuit sont des aides des tests, tests/engine/aide.mjs).
   Ce que devient une ancienne partie (une pièce retirée rendue en matériaux…) reste testé avec son thème.
   Le garde-fou des mots du jeu d'avant dans les textes : tests/engine/encyclopedie-fiches.test.mjs et
   tests/engine/village-textes.test.mjs.
   Lancer seul : node tests/run-tests.mjs retraits
   ========================================================================== */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as MOTEUR from '../../js/engine/index.js';
import { DATA } from '../../js/engine/index.js';
import { assert, assertEqual, test } from './aide.mjs';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Les modules retirés, sous js/. (Un nom qui resservirait à autre chose, comme engine/ile.js pour la carte de l'île,
// sort de la liste.)
const MODULES = [
  // le récit, les hameaux et la calèche (la bascule, I9h)
  'engine/recit.js',
  'engine/recit-aiguillage.js',
  'engine/recit-ancien.js',
  'engine/recit-muet.js',
  'engine/fil-lune.js',
  'engine/secrets.js',
  'engine/bienvenue.js',
  'engine/usure.js',
  'engine/habitants.js',
  'engine/caleche.js',
  'engine/caleche-tournee.js',
  'engine/projets.js',
  'engine/fetes.js',
  'ui/caleche.js',
  'ui/habitants.js',
  'ui/bienvenue.js',
  'ui/carnet.js',
  'ui/scene.js',
  'ui/fetes.js',
  'ui/village.js',
  'carte/ferme/caleche.js',
  'carte/ferme/malle.js',
  'carte/ferme/visite.js',
  'carte/ferme/rencontre.js',
  // le grand monde, ses hameaux, ses lieux, sa faune et le bac
  'engine/monde-carte.js',
  'engine/monde-faune.js',
  'engine/monde-hameaux.js',
  'engine/monde-lieux.js',
  'engine/terrain-carte.js',
  'engine/ferme-generee.js',
  'monde-worker.js',
  'ui/monde-sol.js',
  'ui/ferme-gardee.js',
  'ui/retour-ile.js',
  'carte/ferme/bac.js',
  'carte/ferme/faune-monde.js',
  'carte/ferme/habitants.js',
  'carte/ferme/hameaux.js',
  'carte/ferme/lieux-monde.js',
  // l'arbre des technologies, les charrettes, le portage, les plants sauvages, le jeu d'avant l'île
  'engine/techtree.js',
  'ui/techno.js',
  'engine/charrette.js',
  'carte/ferme/charrette-village.js',
  'engine/cruche.js',
  'engine/portage.js',
  'carte/portage.js',
  'engine/sauvages.js',
  'engine/demenagement.js',
  'ui/etal.js',
  'engine/migration-avant.js',
  'engine/migration-ile.js',
];

// Les données retirées : [chemin dans DATA, ce qu'elles étaient].
const DONNEES = [
  ['RECIT', 'le récit'],
  ['SECRETS', 'les secrets'],
  ['COURRIER', 'le courrier'],
  ['CALECHE', 'la calèche'],
  ['BIENVENUE', 'la bienvenue'],
  ['PROJETS', 'les projets des hameaux'],
  ['FETES', 'les fêtes'],
  ['OBJETS.enveloppe_maurice', "l'enveloppe de Maurice"],
  ['OBJETS.cloche_maurice', 'la cloche de Maurice'],
  ['OBJETS.pierre_lune', 'la pierre de lune'],
  ['AMITIE.ECRITS', 'les goûts des personnages écrits'],
  ['STYLES.ECRITS', 'les styles des personnages écrits'],
  ['VILLAGE.ACTIF', 'le réglage de la bascule'],
  ['ARBRE', "l'arbre des technologies"],
  ['TECHNO', 'les technologies'],
  ['ROBOT', 'le robot'],
  ['OBJETS.station_robot', 'la station du robot'],
  ['ATELIER.BLOCS.station_robot', 'le bloc de la station du robot'],
  ['CHAMP', 'le Champ (version 1.0 : il a rejoint la Zone de culture)'],
  ['SAISONS', 'les saisons (version 1.6)'],
  ['VERGER.FENETRE', 'la saison des fruits'],
  ['FAMILLE.SOIN', 'les soins (version 1.8)'],
  ['PURCHASE', "l'achat d'un appareil de plus"],
  ['COMMERCE', 'le commerce du récit'],
  ['STATIONS.presse', 'la Presse (remplacée par les chaînes)'],
  ['ATELIER.RECETTES.bassin_nenuphars', "l'ancien bassin à nénuphars"],
  ['ATELIER.RECETTES.sac_petit', 'le petit sac à provisions'],
  ['ATELIER.RECETTES.sac_grand', 'le grand sac à provisions'],
  ['VILLAGE.SAUVAGES', 'les plants sauvages à inscrire'],
  ['PORT.IMPORT', "l'import du port"],
  ['EQUIPEMENT.TENTE', 'la tente portée du bivouac (le récit)'],
  ['CONSERVATION', 'la péremption (nuits de conservation)'],
  ['CONSERVATION_CATEGORIE', 'la péremption des plats'],
  ['PENALITES.PEREMPTION', 'la péremption'],
  ['PENALITES.USURE', "l'usure des appareils"],
  ['FRIGO.SEUIL_ALIMENTE', 'la panne de froid'],
  ['FRIGO.PERTE_NUITS', 'la panne de froid'],
  ['USURE', "l'usure des appareils"],
  ['HORS_LIGNE.USURE', "l'usure hors-ligne"],
  ['TEMPS.SECONDES_HEURE_MARCHE', "l'heure de marche de l'usure"],
];

// Ce que le moteur n'exporte plus : [nom, ce que c'était].
const EXPORTS = [
  ['tentePortee', 'la tente portée (le bivouac du récit)'],
  ['poserTente', 'la tente portée'],
  ['retirerTente', 'la tente portée'],
  ['enExpedition', "loin de la ferme d'avant"],
  ['dormirSousTente', 'le bivouac'],
  ['bivouacEnCours', 'le bivouac'],
  ['runElectricStation', 'les stations électriques (Moulin, Presse)'],
  ['noteEnergyRecord', "le record d'énergie stockée de la campagne"],
  ['ownsElement', "ce que possédait une partie d'avant"],
  ['legacyChamp', "l'ancien Champ"],
  ['ownedPlots', "les parcelles de l'ancien Champ"],
  ['GENERATEUR_VERSION', "le générateur de la ferme d'avant l'île"],
  ['buyHoe', "l'achat de la houe au Marché (une aide des tests)"],
  ['buyTool', "l'achat d'un outil au Marché (une aide des tests)"],
  ['buyFurniture', "l'achat d'un meuble au Marché (une aide des tests)"],
  ['growAll', 'la pousse de minuit (une aide des tests)'],
  ...[
    'spoil',
    'expiringSoon',
    'shelfLife',
    'ageLots',
    'lotRank',
    'expiringTonight',
    'expiringToFridge',
    'moveExpiringToFridge',
    'composter',
    'testAgeInventory',
  ].map((nom) => [nom, 'la péremption']),
  ...['fridgeNight', 'fridgeCoversNight'].map((nom) => [nom, 'la panne de froid (les nuits perdues au frigo)']),
  ...[
    'wearStep',
    'isBroken',
    'needsService',
    'efficiency',
    'maintainCost',
    'repairCost',
    'maintainDevice',
    'repairDevice',
    'testSetWear',
  ].map((nom) => [nom, "l'usure des appareils"]),
];

const valeur = (chemin) => chemin.split('.').reduce((o, k) => (o == null ? undefined : o[k]), DATA);

// Tous les fichiers .js et .mjs de `dossier` (récursivement, sans les générés).
function fichiers(dossier, out = []) {
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    const p = join(dossier, e.name);
    if (e.isDirectory()) fichiers(p, out);
    else if (/\.m?js$/.test(e.name) && !e.name.endsWith('.generated.js') && !e.name.endsWith('.bundle.js')) out.push(p);
  }
  return out;
}

test("les modules retirés n'existent plus, et rien ne les importe ni ne les charge", () => {
  assertEqual(
    MODULES.filter((f) => existsSync(join(RACINE, 'js', f))),
    [],
    'un module retiré existe encore',
  );
  const L = [...fichiers(join(RACINE, 'js')), ...fichiers(join(RACINE, 'worker', 'src'))];
  assert(L.length > 150, `les fichiers du jeu (${L.length})`);
  const retires = new Set(MODULES.map((r) => join(RACINE, 'js', r)));
  const fautifs = [];
  for (const f of L) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.[^'"]+)['"]/g))
      if (retires.has(join(dirname(f), m[1]))) fautifs.push(`${f} → ${m[1]}`);
  }
  assertEqual(fautifs, [], 'un fichier importe un module retiré');
  const page = readFileSync(join(RACINE, 'jeu.html'), 'utf8');
  assertEqual(
    MODULES.filter((f) => page.includes(`src="js/${f}"`)),
    [],
    'jeu.html charge un module retiré',
  );
});

test("les données retirées n'y sont plus", () => {
  assertEqual(
    DONNEES.filter(([chemin]) => valeur(chemin) !== undefined).map(([chemin, quoi]) => `${chemin} (${quoi})`),
    [],
    'une donnée retirée est revenue',
  );
});

test("le moteur n'exporte plus ce qui est retiré", () => {
  assertEqual(
    EXPORTS.filter(([nom]) => nom in MOTEUR).map(([nom, quoi]) => `${nom} (${quoi})`),
    [],
    'une fonction retirée est revenue',
  );
});
