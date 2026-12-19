/* ==========================================================================
   Tests du chantier « l'île à bâtir » : la vocation « ferme productive » (docs/jeu.md ;
   js/engine/vocation-production.js, contrats.js, production.js, taches.js « Conduire les machines », le socle minimal
   des vocations : vocations.js).
   - le score et chacune de ses causes ; les paliers notés la nuit, ce qu'ils débloquent ;
   - un contrat d'export proposé, accepté, livré en trois passages du bac, sa prime ; un contrat manqué s'efface sans
     pénalité ; la taille suit le niveau du port ;
   - la tâche « Conduire les machines » : une chaîne vidée, alimentée, relancée ; le Moulin ; le four ; le courant
     dans le coût du tableau ;
   - les paliers : les contrats gros, le réservoir double, le vrac de plein champ, le second robot ;
   - la sauvegarde v97 → v98 ; les commandes.
   Lancer seul : node tests/run-tests.mjs village-production
   ========================================================================== */

import { accepterContrat, addItem, arriverVillageois, attribuer, avancerContrats, awakeMsAtHour, bilanJour, buildAtelier, calculProduction, chargerPortage, comptoirDuPort, contratsDuPort, countItem, DATA, debloque, etatChaine, executerCommande, farmTerrain, listeVocations, livrerContrat, machinesDeLaFerme, palierVocation, poserBloc, postesDe, prendreAvisContrats, productionNuit, prixIle, reputationVocation, tacheDef, tacheManque, tachesDuPoste, tachesNuit, testBatir, testFillBatteries, testMaisonVillageois, texteDeblocage, vocationsNuit } from '../../js/engine/index.js';
import { assert, assertEqual, auCoffre, auCoffrePres, boite, partie, runFor, setInv, test, poserPortEssai, fonderVillage } from './aide.mjs';

const PER = DATA.PORT.BAC.PERIODE;
const CC = DATA.PRODUCTION.CONTRATS;

// La partie de test : le foyer, le port (au niveau `niveau`), `n` villageois logés, la boîte pleine, l'Atelier ; de
// jour (10 h).
function ile(n = 1, seed = 1, niveau = 2) {
  const s = partie(seed);
  // (sans villageois, le port de l'île ne commerce pas : celui d'essai de fonderVillage)
  if (n === 0) fonderVillage(s); else poserPortEssai(s);
  boite(s, { pain: 80 });
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok, 'l\'Atelier');
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const V = [];
  for (let k = 0; k < n; k++) {
    const r = arriverVillageois(s, { direct: true });
    assert(r.ok, 'il arrive');
    V.push(r.villageois);
  }
  s.port.niveau = niveau;
  s.progression.niveau = Math.max(s.progression.niveau, 30);   // (le Moulin, le four, les chaînes)
  s.awakeMs = awakeMsAtHour(10);
  return { s, V, ou: comptoirDuPort(s).devant };
}

// Une rangée d'herbe libre de `w` cases, sans bloc ni parcelle autour : la case de son début.
function rangee(s, w) {
  const T = farmTerrain(s), W = T.LARGEUR;
  for (let r = 5; r < T.HAUTEUR - 5; r++) {
    for (let c = 4; c < W - w - 4; c++) {
      let ok = true;
      for (let dr = -1; dr <= 1 && ok; dr++) {
        for (let dc = -1; dc <= w && ok; dc++) {
          const t = (r + dr) * W + c + dc;
          ok = T.LIGNES[r + dr][c + dc] === '#' && !(s.blocs || {})[t] && !s.potager.parcelles.some((p) => p.case === t) && !(T.HERBES && T.HERBES[t]);
        }
      }
      if (ok) return r * W + c;
    }
  }
  return null;
}

// Pose `sortes` à la suite depuis la case `t`.
function poser(s, t, sortes) {
  sortes.forEach((sorte, k) => {
    addItem(s, sorte, 1);
    const r = poserBloc(s, sorte, t + k);
    assert(r.ok, `poser ${sorte} : ${r.error}`);
  });
}

// Une chaîne d'huile (l'entonnoir, la presse, un convoyeur) : la case de son entonnoir.
function chaineHuile(s) {
  const t = rangee(s, 5);
  assert(t !== null, 'une rangée libre');
  poser(s, t, ['entonnoir', 'pressoir', 'convoyeur']);
  assert(etatChaine(s, t).ok, 'la chaîne est prête');
  testFillBatteries(s);
  return t;
}

// Aller au jour `jour`, à `h` h (sans nuit : le bac se déduit du jour).
function aller(s, jour, h = 10) {
  s.day = jour;
  s.awakeMs = awakeMsAtHour(h);
}

// Charger `n` unités de `item` (posées à la ferme), à la main (MAINS volumes, élargis le temps de l'essai).
function charger(s, item, n) {
  addItem(s, item, n);
  const P = DATA.VILLAGE.PORTAGE, m = P.MAINS;
  P.MAINS = 999;
  try {
    assert(chargerPortage(s, item, n, null, { sansPresence: true }).ok, `${item} chargé`);
  } finally { P.MAINS = m; }
}

/* ---------- le score ---------- */

test('le score de la ferme productive : la valeur exportée, les machines, l\'énergie, les contrats ; des entiers', () => {
  const { s, ou } = ile(0);
  const K = DATA.VOCATIONS.production.CAUSES;
  const zero = calculProduction(s);
  assertEqual(zero.causes.map((c) => c.id), ['export', 'machines', 'energie', 'contrats']);
  // (la valeur exportée : une vente au port, au prix de vente)
  charger(s, 'carotte', 30);
  assert(executerCommande(s, { id: 'd', type: 'port.decharger', args: { case: ou } }).ok, 'déchargé, vendu');
  const vendu = 30 * prixIle('carotte');
  const c1 = Object.fromEntries(calculProduction(s).causes.map((c) => [c.id, c.valeur]));
  assertEqual(c1.export, Math.floor(vendu / K.export.PIECES), 'un point par PIECES pièces exportées');
  // (une chaîne prête et le Moulin : deux machines)
  chaineHuile(s);
  assert(testBatir(s, 'moulin').ok, 'le Moulin');
  const c2 = Object.fromEntries(calculProduction(s).causes.map((c) => [c.id, c.valeur]));
  assertEqual(c2.machines, (c1.machines / K.machines.POINTS + 2) * K.machines.POINTS, 'deux machines de plus');
  // (l'énergie produite, notée la nuit ; les contrats honorés)
  s.jour.produite = 12 * K.energie.WH * 1000;
  assertEqual(productionNuit(s).energie, 12 * K.energie.WH);
  s.production.contrats.honores = 2;
  const r = reputationVocation(s, 'production');
  const c3 = Object.fromEntries(r.causes.map((c) => [c.id, c.valeur]));
  assertEqual(c3.energie, 12, 'un point par WH Wh');
  assertEqual(c3.contrats, 2 * K.contrats.POINTS, 'POINTS par contrat');
  assertEqual(r.score, r.causes.reduce((t, c) => t + c.valeur, 0), 'la somme des causes');
  assert(r.causes.every((c) => Number.isInteger(c.valeur)) && Number.isInteger(r.score), 'des entiers');
  // (un mois de lune plus tard, la valeur exportée et l'énergie s'effacent ; les contrats honorés restent)
  s.day += DATA.LUNE.JOURS_MOIS;
  s.jour.produite = 0;
  const c4 = Object.fromEntries(calculProduction(s).causes.map((c) => [c.id, c.valeur]));
  assertEqual([c4.export, c4.energie, c4.contrats], [0, 0, 2 * K.contrats.POINTS], 'le mois de lune glisse');
  // (elle se liste parmi les vocations)
  const L = listeVocations(s);
  assert(L.some((v) => v.id === 'production' && v.nom === DATA.VOCATIONS.production.nom), 'listée');
});

test('les paliers : atteints, notés la nuit, ils le restent ; ce qu\'ils débloquent', () => {
  const { s } = ile(0);
  const P = DATA.VOCATIONS.production.PALIERS;
  assertEqual(palierVocation(s, 'production').palier, 0);
  assertEqual(debloque(s, 'contrats_gros'), false);
  s.production = s.production || { ventes: {}, energie: {}, contrats: { tire: 0, proposes: [], acceptes: [], honores: 0, primes: 0, avis: [] } };
  s.production.contrats.honores = Math.ceil(P[1].score / DATA.VOCATIONS.production.CAUSES.contrats.POINTS);
  // (le socle d'I8a : palier, celui qui est gardé, passé la nuit ; atteint, celui que le score atteint maintenant)
  const p = palierVocation(s, 'production');
  assertEqual(p.atteint >= 2, true, 'deux paliers par le score');
  assertEqual(p.palier, 0, 'passés la nuit seulement');
  assertEqual(p.suivant.score, P[p.palier].score, 'le suivant');
  assertEqual(debloque(s, 'contrats_gros'), false, 'débloqué à la nuit seulement');
  const nuit = (vocationsNuit(s) || []).filter((x) => x.id === 'production').map((x) => x.palier);
  assertEqual(Math.max(...nuit), p.atteint, 'la nuit note les paliers');
  assertEqual([debloque(s, 'contrats_gros'), debloque(s, 'machines_grandes'), debloque(s, 'robot_second')], [true, true, false]);
  s.production.contrats.honores = 0;
  assertEqual(palierVocation(s, 'production').palier, p.atteint, 'un palier atteint le reste');
  assertEqual((vocationsNuit(s) || []).filter((x) => x.id === 'production').length, 0, 'rien de nouveau');
  // (ce qu'ils débloquent se dit en mots, VOCATIONS.production.TEXTES ; chaque cause a son icône)
  for (const [cle, texte] of Object.entries(DATA.VOCATIONS.production.TEXTES)) assertEqual(texteDeblocage(cle), texte, cle);
  assert(calculProduction(s).causes.every((c) => c.icone), 'les causes ont une icône');
});

/* ---------- les contrats d'export ---------- */

test('un contrat manqué s\'efface sans pénalité ; on n\'en accepte que MAX ; avant le niveau 2, aucun', () => {
  const { s, ou } = ile(0, 3, 1);
  s.campagne.compteurs.pains = 5;
  aller(s, PER);
  assertEqual(contratsDuPort(s).proposes.length, 0, 'le port de niveau 1 : pas de contrat');
  s.port.niveau = 2;
  aller(s, 2 * PER);
  avancerContrats(s);
  s.production.contrats.proposes = [1, 2, 3].map((k) => ({ id: `k${k}`, objet: 'pain', quantite: 50, prime: 30, jour: 2 * PER, fin: 2 * PER + 2 * PER }));
  for (let k = 1; k <= CC.MAX; k++) assert(accepterContrat(s, `k${k}`, ou).ok);
  assert(!accepterContrat(s, `k${CC.MAX + 1}`, ou).ok, 'MAX à la fois');
  charger(s, 'pain', 10);
  assert(livrerContrat(s, 'k1', ou).ok, 'une livraison payée');
  const pieces = s.pieces, pain = countItem(s, 'pain');
  // (le bac du dernier passage reparti : ils s'effacent)
  aller(s, 4 * PER, DATA.PORT.BAC.HEURES[1] + 1);
  assertEqual(contratsDuPort(s).acceptes.length, 0, 'effacés');
  assertEqual([s.pieces, countItem(s, 'pain')], [pieces, pain], 'rien de repris, rien à payer');
  assert(prendreAvisContrats(s).some((a) => a.quoi === 'manque'), 'la page le dira');
});

/* ---------- les villageois et les machines ---------- */

test('« Conduire les machines » : il vide la chaîne, l\'alimente, la relance ; le courant compte dans son coût', () => {
  const { s, V: [v] } = ile(1, 4);
  const t = chaineHuile(s);
  assertEqual(tacheDef('chaine').lieu, 'machine');
  assert(/chaîne de production/.test(tacheManque(s, { ...v, tache: 'chaine' }, 'chaine')) === false, 'une chaîne : un poste');
  assert(attribuer(s, v.id, 'chaine').ok);
  assert(postesDe(s, 'chaine', v).some((p) => p.vers === t), 'son poste : devant l\'entonnoir');
  assert(tachesDuPoste(s, t + 1).includes('chaine'), 'un appui long sur la presse propose la tâche');
  assert(machinesDeLaFerme(s).some((m) => m.sorte === 'chaine' && m.case === t));
  // (F21 : il puise au coffre)
  setInv(s, {});
  auCoffre(s, 'graine_tournesol', 30);
  // (la journée : à chaque tour, il ramasse le tas et verse ; la chaîne tourne entre deux tours)
  let huile = 0;
  for (let k = 0; k < 6; k++) {
    tachesNuit(s);   // (les actions du jour d'un coup : un seul tour verse, les suivants n'ont rien à faire)
    runFor(s, DATA.CHAINES.OUTILS.pressoir.secondes + 1);
    s.villageois[0].travail.actions = 0;   // (un nouveau tour, comme une heure plus tard)
    huile = countItem(s, 'huile');
  }
  assert(huile >= 4, `il a ramassé l'huile au coffre (${huile})`);
  assert(countItem(s, 'graine_tournesol') <= 30 - 3 * huile, 'les graines versées');
  const T = s.villageois[0].travail;
  assert(T.courant > 0, 'le courant des cycles');
  // (le tableau : le courant dans le coût)
  const J = bilanJour({ jour: 1, tache: 'chaine', actions: 3, mange: {}, utilise: { graine_tournesol: 9 }, produit: { huile: 3 }, courant: 1000 });
  assertEqual(J.electricite, Math.round(1000 / DATA.PRODUCTION.COURANT.WH_PAR_PIECE));
  assertEqual(J.cout, J.matieres + J.electricite);
  // (sans chaîne, ni Moulin, ni four : la tâche attend et le dit)
  const { s: s2, V: [w] } = ile(1, 5);
  attribuer(s2, w.id, 'chaine');
  assertEqual(tacheManque(s2, w, 'chaine'), tacheDef('chaine').SANS);
});

test('« Conduire les machines » : le Moulin et la fournée ; plus qu\'un joueur seul', () => {
  const { s, V: [v] } = ile(1, 6);
  assert(testBatir(s, 'moulin').ok && testBatir(s, 'four').ok, 'le Moulin et le four');
  testFillBatteries(s);
  assert(testBatir(s, 'puits').ok, 'le puits : l\'eau du pain (F6)');
  auCoffre(s, 'ble', 40);
  auCoffrePres(s, 'four', 'farine', 4);
  attribuer(s, v.id, 'chaine');
  assertEqual(tacheManque(s, v, 'chaine'), null);
  const r = tachesNuit(s)[v.id];
  assert(r.actions >= 1, 'un tour');
  assert(s.stations.moulin.tache, 'le Moulin moud');
  assert(s.stations.four.tache && s.stations.four.tache.recette === 'pain', 'la fournée au four');
  assertEqual(r.produit.farine, tacheDef('chaine').MOULIN, 'la farine comptée au lancement');
  assertEqual(r.produit.pain, 1, 'le pain compté au lancement');
  assertEqual(s.villageois[0].travail.courant || 0, 0, 'le Moulin ne prend pas de courant');
});

/* ---------- les paliers débloquent ---------- */

/* ---------- la sauvegarde, les commandes ---------- */

