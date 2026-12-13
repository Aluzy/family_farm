/* ==========================================================================
   Tests : l'encyclopédie suit le jeu (la refonte de l'encyclopédie, lot 1 ; scripts/encyclopedie/fiches.mjs).
   - chaque objet du jeu dit d'où il vient (sa fiche, tirée des données), sauf les exceptions écrites ici ;
   - chaque espèce de l'île a un nom ; chaque plat à effet est au tableau des effets, chaque pièce d'équipement au
     sien ; chaque bloc d'un onglet du mode Construire est dans le catalogue de l'Atelier ;
   - le garde-fou : le texte n'emploie plus les mots du jeu d'avant (le grand monde, l'import du port…). Les entrées
     encore à réécrire sont listées (A_REECRIRE) : la liste ne fait que rétrécir (une entrée réécrite doit en sortir).
   Lancer seul : node --test tests/engine/encyclopedie-fiches.test.mjs.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { DATA } from '../../js/engine/index.js';
import { catalogue } from '../../js/engine/ile/catalogue.js';
import { effetDuPlat } from '../../js/engine/ile/effets-plats.js';
import { ENCYCLOPEDIE } from '../../js/encyclopedie.generated.js';
import { ficheObjet, NOMS_ESPECES, sources } from '../../scripts/encyclopedie/fiches.mjs';
import { assert, assertEqual, test } from './aide.mjs';

const LIVRE = JSON.parse(readFileSync(new URL('../../encyclopedie_ferme_familiale.json', import.meta.url), 'utf8'));
const entrees = () => ENCYCLOPEDIE.categories.flatMap((c) => c.entrees);

// Les objets dont l'île ne dit pas d'où ils viennent, et pourquoi.
const SANS_SOURCE = {
  conserve: "la boîte du départ d'avant : une partie sur l'île n'en reçoit plus",
  poisson: "le poisson sans espèce d'avant : la canne prend des espèces",
  ammonite: "trouvaille du naturaliste d'avant (la montagne) : pas sur l'île",
  trilobite: "trouvaille du naturaliste d'avant (la montagne) : pas sur l'île",
  corail: "trouvaille du naturaliste d'avant (la plage du grand monde) : pas sur l'île",
  perle: "trouvaille du naturaliste d'avant (la plage du grand monde) : pas sur l'île",
  myrtille: "cueillette du grand monde d'avant : pas sur l'île",
};

// Les mots du jeu d'avant, que le texte ne doit plus employer.
const INTERDITS = [
  /grand monde/i,
  /catalogue d.import|l.import\b|se command\w* au port|commande\w* au port/i,
  /hameau/i,
  /calèche/i,
  /rivi[eè]re/i,
  /marais/i,
  /(la|en|de la|dans la) montagne/i,
  /falaise/i,
  /sommet/i,
  /Zzz/,
  /\babri\b/i,
  /interrupteur/i,
  /courrier/i,
  /bivouac/i,
  /seul commerce/i,
  /débarqu\w+ du bac|amène les villageois|viennent par le bac/i,
  /\bgués?\b/i,
  /étang/i,
];
// Les entrées encore à réécrire (la refonte, lot 3) : cette liste ne fait que rétrécir.
const A_REECRIRE = new Set([
  'port',
  'bac',
  'import',
  'niveaux_port',
  'chemin_port',
  'village',
  'villageois',
  'plans_ile',
  'panneau_solaire',
  'verger',
  'terre_sauvage',
  'cheval',
  'lanterne',
  'bac_a_fleurs',
  'bassin',
  'recolte_du_monde',
  'mures',
  'laisse_de_mer',
  'vigne',
  'autres_fruitiers',
  'fromage_d_alpage',
  'pieces',
  'omelette_aux_champignons',
  'poisson_grille',
  'creme_de_marrons',
  'tarte_aux_myrtilles',
  'hache',
  'pioche',
  'minerai',
  'gisements',
  'cristaux_lumineux',
  'ammonite',
  'trilobite',
  'quartz',
  'amethyste',
  'chataigne',
  'herbes_montagne',
  'b_falaise',
  'b_marais',
  'b_montagne',
  'b_sommet',
  'b_riviere',
  'carte',
  'grand_monde',
  'chemins_et_gues',
  'brouillard',
  'carte_du_monde',
  'bouton_dormir',
  'interrupteur',
  'notifications',
  'famille',
  'casque_a_lampe',
  'manteau_chaud',
  'tente',
  'lanterne_tempete',
]);

test("chaque objet du jeu dit d'où il vient (sa fiche, tirée des données), sauf les exceptions écrites", () => {
  const sans = Object.keys(DATA.OBJETS).filter((o) => !DATA.OBJETS[o].retire && !sources(o).length);
  assertEqual(
    sans.filter((o) => !SANS_SOURCE[o]),
    [],
    'des objets sans source : à décrire dans scripts/encyclopedie/fiches.mjs',
  );
  assertEqual(
    Object.keys(SANS_SOURCE).filter((o) => !sans.includes(o)),
    [],
    "une exception qui n'en est plus une : à retirer",
  );
});

test("chaque objet est décrit quelque part : sa page, une fiche d'une entrée, ou le catalogue de l'Atelier", () => {
  const decrits = new Set();
  for (const e of entrees()) {
    for (const f of e.fiche || []) decrits.add(f.objet);
    for (const d of e.decouverte) decrits.add(d.split(':')[1]);
  }
  const catalogueAtelier = entrees()
    .filter((e) => e.id.startsWith('g_atelier_'))
    .flatMap((e) => e.tableau.lignes.map((l) => l[0]));
  const blocs = Object.values(DATA.ATELIER.BLOCS);
  const oublies = Object.keys(DATA.OBJETS).filter((o) => {
    if (DATA.OBJETS[o].retire || SANS_SOURCE[o] || decrits.has(o)) return false;
    const noms = blocs.filter((b) => b.objet === o).map((b) => b.nom || DATA.OBJETS[o].nom);
    return !catalogueAtelier.some((l) => noms.some((n) => l.endsWith(n)));
  });
  assertEqual(oublies, []);
});

test("les espèces de l'île ont un nom ; une fiche en cite au moins une pour ce qui se récolte dans la nature", () => {
  for (const f of catalogue().fiches) {
    const s = f.source || {};
    assert(NOMS_ESPECES[f.id] || s.table === 'CULTURES' || s.table === 'VERGER.ARBRES', `espèce sans nom : ${f.id}`);
  }
  assert(/un roncier/.test(sources('mures').join()), 'les mûres viennent des ronciers');
  assert(/la forêt/.test(sources('champignon').join()), 'les champignons, de la forêt');
});

test("le tableau des effets des plats a chaque plat à effet ; celui de l'équipement, chaque pièce", () => {
  const E = entrees();
  const plats = E.find((e) => e.id === 'g_effets_plats').tableau.lignes.map((l) => l[0]);
  const aEffet = Object.keys(DATA.OBJETS).filter((o) => effetDuPlat(o) && !DATA.OBJETS[o].retire);
  assertEqual(plats.length, aEffet.length);
  for (const o of aEffet)
    assert(
      plats.some((p) => p.endsWith(DATA.OBJETS[o].nom)),
      `effet absent : ${o}`,
    );
  const eq = E.find((e) => e.id === 'g_equipement').tableau.lignes;
  assertEqual(eq.length, Object.keys(DATA.EQUIPEMENT.PIECES).length);
  assert(
    eq.every((l) => l[2]),
    'chaque pièce dit son effet',
  );
  assert(
    /\+3 gestes par outil/.test(ficheObjet('raclette').lignes.find((l) => l[0] === 'Effet')[1]),
    'la raclette : +3 gestes',
  );
});

test("le garde-fou : le texte n'emploie plus les mots du jeu d'avant (les entrées à réécrire exceptées, et seulement elles)", () => {
  const fautives = [];
  for (const c of LIVRE.categories) {
    for (const e of c.entrees) {
      const t = `${e.terme} ${e.description}`;
      const mal = INTERDITS.some((r) => r.test(t));
      if (mal && !A_REECRIRE.has(e.id)) fautives.push(e.id);
      if (!mal && A_REECRIRE.has(e.id)) fautives.push(`${e.id} (réécrite : à retirer de A_REECRIRE)`);
    }
  }
  const ids = new Set(LIVRE.categories.flatMap((c) => c.entrees.map((e) => e.id)));
  for (const id of A_REECRIRE) if (!ids.has(id)) fautives.push(`${id} (retirée : à retirer de A_REECRIRE)`);
  assertEqual(fautives, []);
});
