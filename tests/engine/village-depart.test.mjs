/* ==========================================================================
   Tests du chantier « l'île à bâtir » : le nouveau départ (docs/jeu.md ; js/engine/depart-ile.js,
   js/engine/didacticiel-ile.js).
   - l'écran de départ : « Seul » (un adulte tiré de la graine, sans compagnon), le nom de l'île proposé et borné ;
   - la terre vierge : pas de chemin intérieur (ni coins, ni tuiles de chemin dans le sol de la ferme) ; le seul
     chemin part de la porte de l'abri et va, d'un seul tenant, à la sortie de la ferme ; l'abri tel quel ;
   - le premier jour sans visite : la visite de bienvenue et la scène d'arrivée n'ont pas lieu, ni abri ni rien de bâti
     sur l'île (docs/jeu.md C18), ni plat ni conserves ;
   - le didacticiel : ses étapes passent d'elles-mêmes ; chacune se passe, le tout aussi ;
   - la première semaine d'objectifs : rien de l'ancienne ferme, la cueillette de l'île se note ;
   - une partie seule et une partie à six, jouées par le joueur automatique : elles passent le didacticiel jusqu'au
     premier villageois et à sa tâche ;
   - la sauvegarde : v94 → v95.
   Lancer seul : node tests/run-tests.mjs village-depart
   ========================================================================== */

import { BUTS_ILE, chapitreFiniPar } from '../../js/engine/didacticiel-ile.js';
import { addItem, allerAuJourObjectifs, carnetDuJour, commencerObjectifs, composeFamily, createNewGame, DATA, didacticielIleActif, etapeIle, familleSeule, finishSetup, majDidacticielIle, mangeurs, nomIle, nomIlePropose, nommerIle, passerDidacticielIle, passerEtapeIle, reparerPartie, simulatePlay, villageoisDe } from '../../js/engine/index.js';
import { countItem } from '../../js/engine/inventory.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { pieceDeLaCase } from '../../js/engine/ile/scene.js';
import { cueillirMonde, idObjetMonde } from '../../js/engine/monde-recolte.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

const copie = (o) => JSON.parse(JSON.stringify(o));

// Une partie neuve du chantier, la famille `choix` (sinon seul), commencée comme à l'accueil.
function depart(graine = 5, choix = null) {
  const s = createNewGame(graine);
  const r = composeFamily(s, choix || familleSeule(s));
  assert(r.ok, r.error);
  assert(finishSetup(s).ok, 'installée');
  commencerObjectifs(s);
  return s;
}
const gardees = new Map();
function departGarde(graine = 5) {
  if (!gardees.has(graine)) gardees.set(graine, copie(depart(graine)));
  return copie(gardees.get(graine));
}

/* ---------- l'écran de départ ---------- */

test('seul : un adulte tiré de la graine, sans compagnon, ni enfant, ni animal', () => {
  const s = createNewGame(21);
  const a = familleSeule(s), b = familleSeule(createNewGame(21));
  assertEqual(a, b, 'la même graine, le même');
  assertEqual([a.compagnon, a.enfants, a.animaux], [null, [], []]);
  assert(composeFamily(s, a).ok, 'il se compose');
  assertEqual(s.famille.membres.length, 1);
  assertEqual(s.famille.membres[0].enfant, false);
  assertEqual(s.famille.membres[0].prenom, a.prenom);
  // (d'autres graines, d'autres gens)
  const prenoms = new Set([1, 2, 3, 4, 5, 6].map((g) => familleSeule(createNewGame(g)).prenom));
  assert(prenoms.size > 1, 'pas toujours le même');
});

test('le nom de l\'île : proposé d\'après la graine, modifiable, borné comme le nom de famille', () => {
  const s = createNewGame(22);
  const n = nomIlePropose(s);
  assert(DATA.VILLAGE.NOMS.ILE.includes(n), n);
  assertEqual(nomIlePropose(createNewGame(22)), n, 'la même graine, le même nom');
  for (const x of DATA.VILLAGE.NOMS.ILE) assert(x.length >= DATA.DEPART.NOM_MIN && x.length <= DATA.DEPART.NOM_MAX, `${x} : dans les bornes`);
  assertEqual(nomIle(s), n, 'nommée d\'emblée du nom proposé (I7g), que l\'écran de départ propose');
  assertEqual(nommerIle(s, 'x').ok, false, 'trop court');
  assertEqual(nommerIle(s, 'x'.repeat(DATA.DEPART.NOM_MAX + 1)).ok, false, 'trop long');
  assert(nommerIle(s, '  Île   des Essais ').ok);
  assertEqual(s.noms.ile, 'Île des Essais', 'gardé dans state.noms.ile, nettoyé');
  // (une partie commencée sans nom choisi : le nom proposé)
  const d = depart(22);
  assertEqual(nomIle(d), n);
});

/* ---------- la terre vierge ---------- */

/* ---------- le premier jour sans visite ---------- */

test('le premier jour sans visite : pas de visite ni de scène d\'arrivée ; ni abri ni rien de bâti (C18), rien à manger d\'avance', () => {
  const s = departGarde();
  assertEqual(s.bienvenue.etat, 'faite', 'la visite n\'a pas lieu');
  // (le récit est retiré à la bascule, I9h : la partie n'en a plus trace)
  assertEqual(s.recit, undefined, 'pas de récit');
  const plat = DATA.VILLAGE.DEPART.PLAT;
  assertEqual(s.abriDepart || null, null, 'pas d\'abri de départ (docs/jeu.md C18)');
  assertEqual(Object.keys(s.blocs || {}).length, 0, 'rien de bâti');
  assertEqual(countItem(s, plat), 0, 'pas de plat : tout se trouve dans la nature');
  assertEqual(countItem(s, 'conserve'), 0, 'pas de conserves');
  assertEqual(countItem(s, 'tente'), 1, 'la tente, à poser');
});

/* ---------- le didacticiel ---------- */

test('le didacticiel : les étapes passent d\'elles-mêmes, chacune se passe, le tout aussi', () => {
  const s = departGarde(), L = DATA.VILLAGE.DEPART.ETAPES;
  assertEqual(etapeIle(s).id, 'tente', 'la première étape');
  assertEqual(etapeIle(s).total, L.length);
  for (const e of L) assert(e.ligne.length <= 80 && !e.ligne.includes('\n'), `${e.id} : une ligne`);
  assert(passerEtapeIle(s).ok);
  assertEqual(etapeIle(s).id, 'ramasser', 'la tente passée : ramasser');
  addItem(s, 'pierre', 3); addItem(s, 'bois', 3);
  majDidacticielIle(s);
  assertEqual(etapeIle(s).id, 'atelier', 'ramassé : l\'Atelier');
  // (passer : rien ne bloque ; l'île de 300 × 300 : la place, la maison, le villageois, puis le comptoir du port)
  for (let k = 0; etapeIle(s).id !== 'comptoir'; k++) { assert(passerEtapeIle(s).ok); assert(k < L.length, 'jusqu\'au comptoir'); }
  assert(s.didacticielIle.passees.includes('houe'), 'les étapes passées sont notées');
  // (une étape déjà faite passe d'elle-même : une vente au port compte pour le chargement et la vente)
  s.blocs = { ...(s.blocs || {}), 1234: DATA.ILE.VILLAGE.PORT };
  s.campagne.compteurs.ventesPort = 5;
  majDidacticielIle(s);
  assertEqual(didacticielIleActif(s), false, 'le comptoir posé, vendu : fini');
  s.didacticielIle.fini = false; s.didacticielIle.etape = L.length - 1;
  assert(passerDidacticielIle(s).ok);
  assertEqual(didacticielIleActif(s), false, 'fini');
  assertEqual(etapeIle(s), null);
  assertEqual(passerEtapeIle(s).ok, false, 'plus rien à passer');
});

test('les chapitres : chaque étape a son but et son chapitre, dans l\'ordre ; le dernier pas d\'un chapitre l\'annonce', () => {
  const D = DATA.VILLAGE.DEPART, L = D.ETAPES;
  assertEqual(D.CHAPITRES.length, 4);
  let avant = 0;
  for (const e of L) {
    assert(BUTS_ILE.includes(e.id), `${e.id} : un but`);
    assert(Number.isInteger(e.chapitre) && e.chapitre >= avant && e.chapitre < D.CHAPITRES.length, `${e.id} : son chapitre, dans l'ordre`);
    avant = e.chapitre;
  }
  assertEqual(new Set(L.map((e) => e.id)).size, L.length, 'chaque étape une fois');
  assertEqual(L.filter((e) => chapitreFiniPar(e.id)).map((e) => e.id), ['semis', 'recolte', 'tache', 'vendre']);
  assertEqual(chapitreFiniPar('recolte').titre, D.CHAPITRES[1].titre);
  assertEqual(chapitreFiniPar('labour'), null);
  const s = departGarde();
  assertEqual(etapeIle(s).chapitre, { n: 1, total: 4, titre: D.CHAPITRES[0].titre, icone: D.CHAPITRES[0].icone, dernier: false });
});

test('une partie d\'avant la refonte : le didacticiel reprend au début et passe ce qui est fait ou passé, sans l\'annoncer', () => {
  const s = departGarde();
  addItem(s, 'pierre', 3); addItem(s, 'bois', 3);
  s.didacticielIle = { etape: 9, fini: false, passees: ['tente'] };
  const r = reparerPartie(s);
  assertEqual(majDidacticielIle(r), [], 'rien d\'annoncé');
  assertEqual(etapeIle(r).id, 'atelier', 'la tente passée, le ramassage fait : l\'Atelier');
  assertEqual(r.didacticielIle.v, 2);
  assert(!('reprise' in r.didacticielIle), 'la reprise est faite');
  const fini = departGarde();
  fini.didacticielIle = { etape: 13, fini: true, passees: [] };
  assertEqual(reparerPartie(fini).didacticielIle.fini, true, 'un didacticiel fini le reste');
});

/* ---------- le joueur automatique ---------- */

// Joue la partie nuit après nuit jusqu'à ce que le didacticiel soit fini (au plus `max` nuits). → la nuit, ou null.
function jusquauPremierVillageois(s, max = 40) {
  for (let n = 0; n < max; n++) {
    simulatePlay(s, 'applique', 1);
    majDidacticielIle(s);
    if (!didacticielIleActif(s)) return n + 1;
  }
  return null;
}

test('seul, joué par le joueur automatique : le didacticiel jusqu\'au premier villageois et à sa tâche', () => {
  const s = depart(11);
  assertEqual(mangeurs(s).length, 0, 'seul : personne d\'autre à nourrir');
  const n = jusquauPremierVillageois(s);
  assert(n !== null, `fini (étape ${etapeIle(s) && etapeIle(s).id})`);
  assertEqual(s.didacticielIle.passees, [], 'sans rien passer');
  const V = villageoisDe(s);
  assert(V.some((v) => v.maison !== null && v.tache), 'un villageois logé, à sa tâche');
  assertEqual(s.famille.membres.length, 1, 'toujours seul');
  assert(s.famille.membres[0].bonheur >= 0, 'le bonheur se lit');
});

test('à six, joué par le joueur automatique : le didacticiel jusqu\'au premier villageois', () => {
  const s = depart(12, {
    perso: 3, prenom: 'Léa', nom: 'Essai', compagnon: { perso: 7, prenom: 'Paul' },
    enfants: [{ prenom: 'Zoé' }, { prenom: 'Tom' }, { prenom: 'Lou' }, { prenom: 'Max' }], animaux: [{ espece: 'chien', nom: 'Rex' }],
  });
  assertEqual(s.famille.membres.length, 6);
  const n = jusquauPremierVillageois(s);
  assert(n !== null, `fini (étape ${etapeIle(s) && etapeIle(s).id})`);
  assert(villageoisDe(s).some((v) => v.maison !== null && v.tache), 'un villageois logé, à sa tâche');
});

/* ---------- les objectifs de la première semaine ---------- */

// La première semaine ne se change pas (objectifs.js, changerObjectif) : une tâche que l'île ne sait pas faire
// (les baies des buissons de l'ancienne ferme, « sortir de la ferme » quand la ferme est toute l'île) bloque le
// carnet pour toujours.
test('la première semaine de l\'île : rien de l\'ancienne ferme, la cueillette se note', () => {
  const HORS_ILE = ['sortie', 'hameau', 'boussole_hameau'];
  for (const [k, J] of DATA.VILLAGE.OBJECTIFS.SEMAINE.entries()) {
    for (const b of J.objectifs) for (const t of b.taches) {
      assert(!(t.type === 'etat' && HORS_ILE.includes(t.quoi)), `jour ${k + 1}, ${b.id} : ${t.quoi} ne se fait pas sur l'île`);
    }
  }
  const s = partie(1);
  commencerObjectifs(s);
  allerAuJourObjectifs(s, 2);
  s.awakeMs = (9 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
  const ile = ileDeLaPartie(s);
  let id = null;
  for (let i = 0; i < ile.n * ile.n && !id; i++) {
    const p = pieceDeLaCase(ile, s.carte.graine, i);
    if (p && p.nom === 'ronces') id = idObjetMonde(p.nom, p.x, p.y);
  }
  assert(id, 'un roncier sur l\'île');
  const avant = carnetDuJour(s).objectifs.find((b) => b.id === 'cueillir');
  assert(avant && !avant.fait, 'le jour 2 demande une cueillette');
  const r = cueillirMonde(s, id, 0);
  assert(r.ok, r.error);
  assert(carnetDuJour(s).objectifs.find((b) => b.id === 'cueillir').fait, 'la cueillette de l\'île compte');
});

/* ---------- la sauvegarde ---------- */
