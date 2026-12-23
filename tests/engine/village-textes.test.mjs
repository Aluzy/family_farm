/* ==========================================================================
   Tests du chantier « l'île à bâtir » : le contrôle des textes (fiche I7d, docs/jeu.md « Le récit retiré de
   l'interface »).
   Aucun texte qu'atteint une partie de l'île ne contient un nom du récit (VILLAGE.SANS_RECIT.NOMS : Maurice,
   Philomène, Adèle, Odile, Achille, Frida, Basile, Théo, Garance, Lise, Fernand, Céron, Cadolon, Le Gué, Bois-Joli,
   Les Genêts, Les Mouettes, Brumeval) ni « calèche », « cocher », « hameau » (VILLAGE.SANS_RECIT.MOTS) :
   - les données compilées que lit l'île (les sections du chantier, ses objectifs tirés, l'écran des niveaux, les
     phrases et les propos de ses villageois) ;
   - l'aide de l'île (js/ui/aide-ile.js) et le livre (encyclopedie_ferme_familiale.json, js/encyclopedie.generated.js) ;
   - les noms proposés (l'île, le village, les commerces, les maisons) et les prénoms tirés (les villageois, leurs
     enfants, le joueur « seul ») : aucun prénom du récit ;
   - une partie de l'île de 30 nuits (le joueur automatique) : ses villageois, ses noms, sa chronique, son livre ; et rien
     du récit ne s'y joue (la bascule, fiche I9h : ni courrier, ni fait du récit, la pousse de toujours, l'amitié des
     seuls villageois) ;
   - la carte du monde de l'île (fiche I7e) : ses lieux, ce qu'elle bâtit, la boussole (trois graines, tout vu) ;
   - éteint, rien ne change : les prénoms, le livre, les niveaux d'avant.
   Lancer seul : node tests/run-tests.mjs village-textes
   ========================================================================== */

import { commencerObjectifs, composeFamily, createNewGame, DATA, familleSeule, finishSetup, levelUnlocks, moonPhase, simulatePlay } from '../../js/engine/index.js';
import { palierAmitieNom, pointsAmitie } from '../../js/engine/amitie.js';
import { relationsInvitables } from '../../js/engine/invitations.js';
import { heuresPousse } from '../../js/engine/crops.js';
import { elementDuNiveau, noteDuNiveau, prenomsDuJeu, texteDuRecit } from '../../js/engine/village.js';
import { listeTiree, semaineDe } from '../../js/engine/objectifs.js';
import { proposerNom } from '../../js/engine/noms.js';
import { tirerVillageois } from '../../js/engine/villageois.js';
import { categoriesDe, entreeEncyclopedie, majEncyclopedie, nombreEntrees, pagesConnues } from '../../js/engine/encyclopedie.js';
import { ENCYCLOPEDIE as ENCYCLOPEDIE_ILE } from '../../js/encyclopedie.generated.js';
import { readFileSync } from 'node:fs';
import { ficheIle, reglesIle, sourceEquipementIle } from '../../js/ui/aide-ile.js';
import { chroniqueHtml, nomsHtml } from '../../js/ui/chronique-html.js';
import { assert, assertEqual, test } from './aide.mjs';

// Les chaînes de `o` (un objet de données : ses clés « // » sont des commentaires) qui citent le récit, avec leur chemin.
function fautes(o, chemin = '', out = []) {
  if (typeof o === 'string') { const n = texteDuRecit(o); if (n) out.push(`${chemin} [${n}] ${o.slice(0, 80)}`); return out; }
  if (Array.isArray(o)) { o.forEach((x, i) => fautes(x, `${chemin}[${i}]`, out)); return out; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!k.startsWith('//')) fautes(v, `${chemin}.${k}`, out);
  return out;
}
const sansBalises = (html) => String(html).replace(/<[^>]*>/g, ' ');

function partieIle(graine = 7) {
  const s = createNewGame(graine);
  assert(composeFamily(s, familleSeule(s)).ok, 'la famille');
  assert(finishSetup(s).ok, 'installée');
  commencerObjectifs(s);
  return s;
}

test('le contrôle lui-même : les noms, les mots, et ce qui n\'en est pas', () => {
  for (const t of ['Odile', 'au Gué', 'Bois-Joli', 'Île aux Mouettes', 'la calèche', 'des hameaux', 'Le cocher', 'Théo.']) assert(texteDuRecit(t), t);
  for (const t of ['le gué de la rivière', 'les mouettes crient', 'Théodore', 'il utilise', 'décoche la case', 'Bois-Fleuri']) assertEqual(texteDuRecit(t), null, t);
  assertEqual(DATA.VILLAGE.SANS_RECIT.NOMS.length, 18, 'les 18 noms de la fiche');
});

test('les données compilées que lit l\'île : les sections du chantier, ses objectifs, ses niveaux, ses villageois', () => {
  // (les sections du chantier, sauf la liste des noms elle-même et les noms proposés, filtrés à la proposition)
  const V = { ...DATA.VILLAGE, SANS_RECIT: null, NOMS: { ...DATA.VILLAGE.NOMS, ILE: [], COMPLEMENTS: [] } };
  const L = [
    ...fautes(V, 'VILLAGE'), ...fautes(DATA.PORT, 'PORT'), ...fautes(DATA.TACHES, 'TACHES'), ...fautes(DATA.TRAITS, 'TRAITS'),
    ...fautes(DATA.VOCATIONS, 'VOCATIONS'), ...fautes(DATA.PRODUCTION, 'PRODUCTION'), ...fautes(DATA.AMITIE.ECHELLE, 'AMITIE.ECHELLE'),
  ];
  // (les objectifs de l'île : sa semaine, ses objectifs tirés — ceux d'avant qu'elle garde compris)
  const s = partieIle();
  L.push(...fautes(semaineDe(s), 'semaine'), ...fautes(listeTiree(s), 'tirés'));
  // (l'écran de chaque niveau : ses éléments et sa note, tels que l'île les montre)
  for (let n = 1; n <= DATA.NIVEAUX.liste.length; n++) {
    const u = levelUnlocks(n);
    L.push(...fautes(u.elements.map((id) => elementDuNiveau(s, id)).filter(Boolean), `niveau ${n}`), ...fautes(noteDuNiveau(s, n, u.note) || '', `note ${n}`));
  }
  // (ce que disent les villageois : leurs phrases de tous les jours, leurs saluts, et les propos qu'ils gardent)
  const H = DATA.HABITANTS, G = DATA.VILLAGE.PROPOS.GARDES || [];
  L.push(...fautes(H.PHRASES.salut, 'HABITANTS.PHRASES.salut'));
  for (const id of G) if (!DATA.VILLAGE.PROPOS[id]) L.push(...fautes(H.PROPOS[id], `HABITANTS.PROPOS.${id}`));
  assertEqual(L, [], 'un texte de l\'île cite le récit');
  // (le niveau 10 : la veillée des voisins des hameaux n'est plus montrée ; sa note dit la veillée du village)
  assertEqual(elementDuNiveau(s, 'veillee'), null, 'pas de veillée des hameaux');
  assert(/veillée/.test(noteDuNiveau(s, 10, levelUnlocks(10).note)), 'la note du niveau 10');
  assertEqual(noteDuNiveau(s, 9, levelUnlocks(9).note), null, 'pas de carte postale au niveau 9');
  assertEqual(elementDuNiveau(s, 'marche'), DATA.PORT.ELEMENT, 'le port à la place de la calèche');
});

test('l\'aide de l\'île : sa fiche, la fiche « Vivre sur l\'île », les règles ; aucune trace du récit', () => {
  const s = partieIle();
  const f = ficheIle(s);
  const titres = f.lignes.map(([t]) => t);
  for (const t of ['Le port', 'Le bac', 'Le chemin', 'Les niveaux du port', 'Les villageois', 'Les tâches', 'Le tableau', 'L\'amitié', 'Les liens', 'Les traits', 'La part', 'Le coffre commun', 'Les vocations', 'Les fêtes', 'Les projets', 'La chronique et les noms', 'Les commerces', 'La mercerie']) {
    assert(titres.includes(t), `la fiche dit « ${t} »`);
  }
  assertEqual(fautes(f, 'ficheIle'), [], 'la fiche de l\'île');
  // (le port achète et ne vend rien ; le bac n'apporte ni import ni villageois : docs/jeu.md § 9.4)
  for (const [t, x] of [...f.lignes, ['règles', reglesIle(s).commerce]]) assert(!/import|débarque|le bac amène|seul commerce/i.test(x), `« ${t} » sans le port d'avant`);
  assertEqual(fautes(reglesIle(s), 'reglesIle'), [], 'les règles');
  assertEqual(fautes(sourceEquipementIle, 'equipement'), []);
  // (le grand monde, js/ui/aide.js : sans les hameaux, leurs habitants, la visite, les invitations ni la calèche ;
  // la fiche lit la page, on en lit le texte)
  const src = readFileSync(new URL('../../js/ui/aide.js', import.meta.url), 'utf8');
  const monde = src.slice(src.indexOf('  monde: () => {'), src.indexOf('  gisements: () => {'));
  const titres2 = [...monde.matchAll(/^        \['((?:[^'\\]|\\.)*)'/gm)].map((x) => x[1]);
  for (const t of ['L\\\'île', 'Le brouillard', 'La carte de l\\\'île', 'Récolter la nature', 'L\\\'Atelier', 'Pêche']) assert(titres2.includes(t), `la fiche de l'île dit « ${t} »`);
  for (const t of ['Les hameaux', 'Les habitants', 'La calèche', 'La visite de bienvenue', 'Le pays', 'Chemins et gués', 'Les bêtes du monde', 'Récolter dans le monde']) assert(!titres2.includes(t), `« ${t} » sort`);
  // (plus de grand monde, de montagne, de marais ni de rivière dans les textes de la fiche)
  for (const mot of ['grand monde', 'montagne', 'marais', 'rivière', 'Hors de la ferme']) assert(!monde.replace(/\/\/.*$/gm, '').includes(mot), `la fiche ne dit plus « ${mot} »`);
  assertEqual(texteDuRecit(monde.replace(/\/\/.*$/gm, '')), null, 'le grand monde de l\'île');
});

test('le livre de l\'île : sans le récit ni les hameaux ; les entrées neuves ; chaque lien vers une entrée du livre', () => {
  const ile = categoriesDe(partieIle());
  assert(ile === ENCYCLOPEDIE_ILE.categories, 'l\'île lit son livre');
  const ids = new Set(ile.flatMap((c) => c.entrees.map((e) => e.id)));
  for (const c of ['ile', 'hameaux', 'secrets', 'commerce', 'faune']) assert(!ile.some((x) => x.id === c), `la catégorie ${c} sort`);
  for (const id of ['maurice', 'odile', 'le_gue', 'comptoir', 'courrier', 'carnet', 'veillee_lune', 'hameaux', 'habitants', 'commandes_bac']) assert(!ids.has(id), `${id} sort`);
  for (const id of ['port', 'bac', 'guide_projet_port', 'chemins_et_gues', 'village', 'maison_libre', 'villageois', 'taches', 'tableau_villageois', 'part', 'coffre_commun', 'amitie_villageois', 'liens_villageois', 'traits', 'commerces', 'vocations', 'fetes_village', 'projets_village', 'chronique', 'noms']) {
    assert(ids.has(id), `l'entrée neuve ${id}`);
  }
  for (const id of ['tente', 'lanterne_tempete', 'b_foret', 'pain']) assert(ids.has(id), `${id} reste`);
  const L = [];
  for (const c of ile) for (const e of c.entrees) {
    L.push(...fautes([c.nom, e.terme, e.description], `${c.id}/${e.id}`));
    for (const l of e.liens) assert(ids.has(l), `${e.id} → ${l}`);
  }
  assertEqual(L, [], 'une entrée du livre de l\'île cite le récit');
  // (les collections du naturaliste lisent des pages qui restent)
  for (const c of Object.values(DATA.NATURALISTE.COLLECTIONS)) for (const p of c.pages) assert(ids.has(p), `la page ${p}`);
});

test('les noms proposés et les prénoms tirés : aucun nom du récit', () => {
  const s = partieIle(11);
  const L = [];
  for (let rang = 0; rang < 200; rang++) {
    for (const [quoi, id, o] of [['ile', null, {}], ['village', null, {}], ['commerce', 'c1', { sorte: 'forge' }], ['commerce', 'c2', { sorte: 'mercerie' }], ['maison', 'm1', {}]]) {
      const n = proposerNom(s, quoi, id, rang, o);
      if (texteDuRecit(n)) L.push(`${quoi} ${rang} : ${n}`);
    }
  }
  assertEqual(L, [], 'un nom proposé cite le récit');
  const recit = new Set(DATA.VILLAGE.SANS_RECIT.NOMS);
  for (const g of ['f', 'm']) {
    assert(DATA.HABITANTS.PRENOMS[g].some((p) => recit.has(p)), `des prénoms du récit dans HABITANTS.PRENOMS.${g}`);
    assertEqual(prenomsDuJeu(s, g).filter((p) => recit.has(p)), [], `ni Odile ni Achille parmi les prénoms de l'île (${g})`);
  }
  // (les villageois tirés de 60 graines, et le joueur « seul » : le tirage ne lit que la graine de la partie et les
  // prénoms déjà pris ; la partie installée sert pour toutes, sa graine changée, au lieu d'en installer 60)
  const tires = [];
  for (let graine = 1; graine <= 60; graine++) {
    const t = structuredClone(s);
    t.carte.graine = String(graine);
    t.villageois = [];
    t.famille.membres[0].prenom = familleSeule(t).prenom;
    tires.push(t.famille.membres[0].prenom);
    for (let rang = 1; rang <= 8; rang++) tires.push(tirerVillageois(t, rang).prenom);
  }
  assertEqual(tires.filter((p) => recit.has(p)), [], 'un prénom du récit tiré pour l\'île');
});

// (la partie de 30 nuits sert aussi à la bascule, fiche I9h, docs/jeu.md D16 : rien du récit ne s'y joue ; les modules et
// les données retirés : tests/engine/retraits.test.mjs)
test('une partie de l\'île de 30 nuits : ni ses villageois, ni ses noms, ni sa chronique, ni son livre ne citent le récit ; rien du récit ne s\'y joue', () => {
  const s = partieIle(1);
  const rows = simulatePlay(s, 'applique', 30);
  assertEqual(rows.length, 30, '30 nuits');
  // (la bascule : ni courrier, ni fait du récit, la pousse de toujours, l'amitié des seuls villageois à son échelle)
  let pleine = false;
  for (let j = 1; j <= s.day; j++) if (moonPhase(j).id === 'pleine') pleine = true;
  assert(pleine, 'une pleine lune passée');
  assertEqual((s.courrier || []).length, 0, 'aucun courrier');
  assertEqual(Object.keys((s.recit && s.recit.faits) || {}), [], 'aucun fait du récit');
  assertEqual(heuresPousse(s), DATA.TEMPS.POUSSE_HEURES, 'la pousse de toujours (pas de pierre de lune)');
  assert(s.day >= 31 && s.palier >= 3, `la partie avance (jour ${s.day}, palier ${s.palier})`);
  const v = (s.villageois || [])[0];
  if (v) assert(DATA.AMITIE.ECHELLE.NOMS.includes(palierAmitieNom(s, v.id)) && pointsAmitie(s, v.id) <= DATA.AMITIE.ECHELLE.MAX, 'le palier d\'amitié d\'un villageois');
  assert(relationsInvitables(s).every((r) => r.villageois), 'on n\'invite que des villageois');
  assert(relationsInvitables(s).every((r) => DATA.AMITIE.ECHELLE.NOMS.includes(r.nomPalier)), 'les noms des paliers d\'amitié');
  const V = s.villageois || [];
  assert(V.length >= 1, `des villageois (${V.length})`);
  const L = [
    ...fautes(V.map((v) => v.prenom), 'villageois'), ...fautes(s.famille.membres.map((m) => m.prenom), 'famille'),
    ...fautes(s.noms, 'noms'), ...fautes(sansBalises(chroniqueHtml(s)), 'chronique'), ...fautes(sansBalises(nomsHtml(s)), 'noms (page)'),
  ];
  majEncyclopedie(s);
  const pages = pagesConnues(s);
  assert(pages.length > 30 && pages.includes('port') && pages.includes('villageois'), `les pages découvertes (${pages.length})`);
  for (const id of pages) { const e = entreeEncyclopedie(id, s); L.push(...fautes([e.terme, e.description], id)); }
  assertEqual(L, [], 'la partie de l\'île cite le récit');
  assertEqual(nombreEntrees(s), ENCYCLOPEDIE_ILE.categories.reduce((t, c) => t + c.entrees.length, 0), 'le livre de l\'île');
});

