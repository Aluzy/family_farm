/* ==========================================================================
   Tests du chantier « l'île à bâtir » : la charrette du village (fiche I2b ; js/engine/charrette.js, taches.js
   avancerCharrette, dehors.js les rails ; docs/ile.md, D17).
   - la charrette naît avec la tournée du port;
   - les paliers : les prix, l'ordre, le refus sans pièces ; les deux branches libres ; le cheval demande l'Écurie, le
     wagonnet la voie complète ; « Charrette du village : … » aux Comptes ;
   - les voyages du jour pour trois longueurs de chemin (le tableau de la fiche) ; un voyage entier ; le chemin coupé ;
   - la vente : en volumes, les contrats d'abord, le plus cher au volume ensuite, à l'heure d'arrivée ; le port fermé ;
   - le relais des charretiers (D17) : voyage par voyage, le suivant qui travaille ; un jour de repos ne l'arrête pas ;
   - le cheval : par le bac, sa place à l'Écurie, sa ration la nuit, le tableau ;
   - les rails : l'image d'après les voisins, les refus, la voie complète, le wagonnet sur les rails ;
   - la voie en escalier lue en diagonale (les cordes, les demi-courbes, leurs raccords), le tracé que suit le wagonnet ;
   - la sauvegarde v108 → v109 ; les commandes et les rôles ; le joueur automatique (ses paliers, le charretier qu'un
     commerce prend faute d'un autre) ; la journée et la scène.
   Lancer seul : node tests/run-tests.mjs village-charrette
   ========================================================================== */

import { acheterPalier, addItem, arriverVillageois, attribuer, avancerCharrette, awakeMsAtHour, bilanJour, botVillageois, buildAtelier, capaciteCharrette, charretiersDuJour, charretteDu, comptoirDuPort, countItem, DATA, dureeDuVoyage, etatEcurie, executerCommande, farmSeed, farmTerrain, horaireDesVoyages, imageRails, journeeDuVillage, marquerAVendre, modeCharrette, ouEstLaCharrette, palierRoulant, portDuMonde, poserBloc, poserRails, railsSur, refusDuRole, refusPalier, reprendreBloc, roleDemande, runNight, testMaisonVillageois, trajetCharrette, voieDe, voyagesDuJour, accepterContrat, avancerContrats, retirerCheminDehors, retirerRails, cheminsDehors, horlogeDe, assurerTroncon, botCommerce, charretierPourCommerce, courbeRails, formeRails, IMAGES_RAILS, traceSurRails } from '../../js/engine/index.js';
import { assert, assertEqual, boite, partie, setInv, test, poserPortEssai } from './aide.mjs';

const CH = DATA.CHARRETTE;
const copie = (o) => JSON.parse(JSON.stringify(o));

// La partie de test : le port, `n` villageois logés, l'Atelier, de jour (6 h) ; `navette` : le premier à la tournée,
// des carottes marquées « à vendre ».
function ile(n = 1, seed = 1, navette = true) {
  const s = partie(seed);
  poserPortEssai(s);
  assurerTroncon(s);
  boite(s, { pain: 200 });
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok, 'l\'Atelier');
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, 'la maison');
  const V = [];
  for (let k = 0; k < n; k++) V.push(arriverVillageois(s, { direct: true }).villageois);
  s.progression.niveau = Math.max(s.progression.niveau, 30);
  s.awakeMs = awakeMsAtHour(6);
  if (navette) {
    addItem(s, 'carotte', 400);
    assert(attribuer(s, V[0].id, 'navette').ok);
    marquerAVendre(s, V[0].id, ['carotte']);
  }
  return { s, V };
}

// Une journée de 6 h à 21 h, par quarts d'heure (les ventes à l'heure d'arrivée).
function journee(s, de = 6, a = 21) {
  for (let h = de; h <= a; h += 0.25) { s.awakeMs = awakeMsAtHour(h); avancerCharrette(s); }
}

// L'Écurie : une enceinte de murs, une porte sur le dehors, le râtelier (comme ferme-generee.cas.mjs).
function ecurie(s) {
  const T = farmTerrain(s), W = T.LARGEUR;
  setInv(s, { mur_pierre: 30, porte: 2, ratelier: 1, carotte: countItem(s, 'carotte') });
  for (let r = T.FERME.Y + 4; r < T.FERME.Y + T.FERME.HAUTEUR - 8; r++) {
    for (let c = T.FERME.X + 4; c < T.FERME.X + T.FERME.LARGEUR - 8; c++) {
      let ok = true;
      for (let dr = 0; dr < 5 && ok; dr++) for (let dc = 0; dc < 6 && ok; dc++) { const t = (r + dr) * W + c + dc; ok = T.LIGNES[r + dr][c + dc] === '#' && !(s.blocs || {})[t] && !(s.sols || {})[t] && !(T.HERBES && T.HERBES[t]) && !s.potager.parcelles.some((p) => p.case === t); }
      if (!ok) continue;
      const t = (x, y) => (r + y) * W + c + x;
      for (let x = 0; x <= 4; x++) for (let y = 0; y <= 3; y++) if (x === 0 || y === 0 || x === 4 || y === 3) poserBloc(s, 'mur_pierre', t(x, y));
      poserBloc(s, 'porte', t(2, 3));
      poserBloc(s, 'ratelier', t(1, 1));
      if (etatEcurie(s).ok) return true;
    }
  }
  return false;
}

/* ---------- la naissance ---------- */

test('la charrette naît avec le premier villageois mis à la tournée du port, aux paliers 1', () => {
  const { s, V: [v] } = ile(1, 1, false);
  assertEqual(charretteDu(s), null, 'pas de tournée, pas de charrette');
  attribuer(s, v.id, 'bois');
  assertEqual(charretteDu(s), null);
  attribuer(s, v.id, 'navette');
  assertEqual([s.charrette.capacite, s.charrette.vitesse, s.charrette.cheval, s.charrette.wagonnet], [1, 1, null, false]);
  assertEqual(capaciteCharrette(s), CH.CAPACITES[0]);
  assertEqual(modeCharrette(s), 'bras');
});

/* ---------- les paliers ---------- */

test('les paliers : leur prix, dans l\'ordre, refusés sans pièces ; les deux branches libres ; aux Comptes', () => {
  const { s } = ile();
  s.pieces = 0;
  assertEqual(refusPalier(s, 'capacite'), 'Pas assez de pièces.');
  assertEqual(acheterPalier(s, 'vitesse').ok, false);
  assertEqual(refusPalier(s, 'autre'), 'Branche inconnue.');
  // la capacité monte jusqu'au palier 5 sans aucun palier de vitesse (les branches sont libres)
  s.pieces = 100000;
  for (let p = 2; p <= 5; p++) {
    const avant = s.pieces, r = acheterPalier(s, 'capacite');
    assert(r.ok, `C${p} : ${r.error}`);
    assertEqual([r.palier, avant - s.pieces, capaciteCharrette(s)], [p, CH.PRIX_CAPACITE[p - 1], CH.CAPACITES[p - 1]]);
  }
  assertEqual(s.charrette.vitesse, 1, 'la vitesse n\'a pas bougé : 320 volumes tirés à bras');
  assert(/tout ce qu'elle peut/.test(refusPalier(s, 'capacite')), 'au plus haut');
  // la vitesse : le palier 2 sans rien demander
  assert(acheterPalier(s, 'vitesse').ok, 'V2');
  assertEqual(s.pieces, 100000 - CH.PRIX_CAPACITE.reduce((a, b) => a + b, 0) - CH.PRIX_VITESSE[1]);
  assert(s.compta.some((l) => /^Charrette du village : /.test(l.libelle) && l.montant === -CH.PRIX_VITESSE[1]), 'aux Comptes');
  // une capacité de 160 sans cheval n'est pas refusée (la décision du joueur : les branches sont libres)
  const b = ile(1, 2);
  b.s.pieces = 100000;
  for (let p = 2; p <= 4; p++) assert(acheterPalier(b.s, 'capacite').ok);
  assertEqual(capaciteCharrette(b.s), 160);
  // la commande, de même
  const r = executerCommande(b.s, { id: 'c1', type: 'charrette.palier', args: { branche: 'vitesse' } });
  assert(r.ok && b.s.charrette.vitesse === 2, 'charrette.palier');
  assertEqual(executerCommande(b.s, { id: 'c2', type: 'charrette.palier', args: { branche: 'Capacité!' } }).ok, false, 'une branche mal écrite');
});

test('le cheval de trait (V3) : l\'Écurie et sa place d\'abord ; il vient par le bac ; sa ration la nuit, au tableau', () => {
  const { s, V: [v] } = ile();
  s.pieces = 100000;
  assert(acheterPalier(s, 'vitesse').ok, 'V2');
  assert(/Écurie/.test(refusPalier(s, 'vitesse')), `sans Écurie : ${refusPalier(s, 'vitesse')}`);
  assert(ecurie(s), 'l\'Écurie');
  assertEqual(refusPalier(s, 'vitesse'), null);
  const r = acheterPalier(s, 'vitesse');
  assert(r.ok && Number.isInteger(r.cheval), 'V3, le cheval commandé au bac');
  assertEqual(r.prix, CH.PRIX_VITESSE[2]);
  // tant que le bac ne l'a pas amené : le pas d'avant
  s.port.passe = r.cheval - 1;
  assertEqual([palierRoulant(s), modeCharrette(s)], [CH.CHEVAL.SANS_CHEVAL, 'bras']);
  s.port.passe = r.cheval;
  assertEqual([palierRoulant(s), modeCharrette(s)], [3, 'cheval']);
  // V4 : au trot ; le wagonnet demande la voie
  assert(acheterPalier(s, 'vitesse').ok, 'V4');
  assertEqual(palierRoulant(s), 4);
  assert(/voie complète/.test(refusPalier(s, 'vitesse')), refusPalier(s, 'vitesse'));
  // la nuit : sa ration (2 pailles), notée au premier charretier, au tableau
  setInv(s, { paille: 5, carotte: 200 });
  s.awakeMs = awakeMsAtHour(20);
  runNight(s);
  assertEqual(countItem(s, 'paille'), 5 - CH.CHEVAL.RATION, 'la ration prise au coffre');
  assert(s.charrette.cheval.nourri, 'nourri');
  const J = v.journal[v.journal.length - 1];
  assertEqual([J.cheval, bilanJour(J).cheval], [CH.CHEVAL.RATION, CH.CHEVAL.RATION]);
  assert(J.utilise.paille >= CH.CHEVAL.RATION, 'dans ce qu\'il a pris au coffre (son coût)');
  // sans paille : il ne mange pas (sans pénalité : il roule quand même)
  setInv(s, { paille: 0, carotte: 200 });
  runNight(s);
  assertEqual([s.charrette.cheval.nourri, palierRoulant(s)], [false, 4]);
});

/* ---------- les voyages ---------- */

test('les voyages du jour pour trois longueurs de chemin : ceux du tableau de la fiche', () => {
  const T = { 300: [2, 3, 4, 5, 7], 430: [1, 2, 3, 4, 5], 520: [1, 1, 2, 3, 4] };
  for (const [L, n] of Object.entries(T)) {
    const vu = CH.VITESSES.map((v) => horaireDesVoyages(Number(L) / (CH.MARCHE * v)).length);
    assertEqual(vu, n, `aller de ${L} cases`);
  }
  // un voyage entier : il revient avant la fin de la journée ; au quai, on charge plus vite
  const l = horaireDesVoyages(430 / CH.MARCHE);
  assert(l[l.length - 1].retour <= CH.JOUR[1] + 1e-9 && l[0].depart === CH.JOUR[0], 'de 7 h à 17 h');
  assert(Math.abs(dureeDuVoyage(1) - dureeDuVoyage(1, true) - (CH.CHARGE - CH.QUAI)) < 1e-9, 'le quai');
  assertEqual(horaireDesVoyages(20).length, 0, 'un aller trop long : aucun voyage');
});

/* ---------- les rails, la voie, le wagonnet ---------- */

/* ---------- la sauvegarde ---------- */

/* ---------- en ligne : les rôles ---------- */

test('en ligne : un palier au propriétaire, les rails au bâtisseur, la tournée à qui attribue les tâches ; personne n\'attelle', () => {
  const { s, V: [v] } = ile();
  s.mondePartage = true;
  horlogeDe(s);
  assertEqual(roleDemande(s, { type: 'charrette.palier', args: { branche: 'capacite' } }), 'proprietaire');
  assert(/améliore la charrette/.test(refusDuRole('batisseur', s, { type: 'charrette.palier', args: { branche: 'capacite' } })));
  assertEqual(roleDemande(s, { type: 'bloc.poser', args: { sorte: 'rails', case: 5 } }), 'batisseur');
  assertEqual(roleDemande(s, { type: 'villageois.attribuer', args: { id: v.id, tache: 'navette' } }), 'proprietaire');
  assertEqual(roleDemande(s, { type: 'villageois.attribuer', args: { id: v.id, tache: 'navette' } }, { taches: true }), 'batisseur');
  // la charrette du joueur (I2) garde sa règle : un joueur à la fois ; celle du village n'a pas de commande pour l'atteler
  assert(!Object.keys(DATA).includes('charrette.atteler'));
  // la vente d'un voyage se joue dans le pas du monde (avancerTaches) : la même chez chacun
  const a = copie(s), b = copie(s);
  for (const x of [a, b]) journee(x);
  assertEqual([a.pieces, a.charrette.faits], [b.pieces, b.charrette.faits]);
});

/* ---------- le joueur automatique ---------- */

/* ---------- la voie en diagonale, le charretier du joueur automatique (correctifs d'I2b) ---------- */

// Une voie de pas ('e', 's', 'n', 'o') depuis (x, y), sur une carte de largeur W : ses cases, dans l'ordre.
function voieDePas(W, x, y, pas) {
  const D = { e: [1, 0], o: [-1, 0], s: [0, 1], n: [0, -1] }, out = [y * W + x];
  for (const p of pas) { x += D[p][0]; y += D[p][1]; out.push(y * W + x); }
  return out;
}
const formes = (l) => { const R = new Set(l); return l.map((t) => formeRails(R, 40, t)); };

test('la voie en escalier se lit en diagonale : les cordes, les demi-courbes aux bouts ; droites et vraies courbes gardées', () => {
  const W = 40;
  // une droite vers l'est, un escalier vers le sud-est, une droite vers le sud, une vraie courbe vers l'est, une droite
  const l = voieDePas(W, 1, 1, 'eee' + 'se'.repeat(3) + 'sss' + 'eee');
  assertEqual(formes(l), ['eo', 'eo', 'eo', 'so_ds', 'ne_d', 'so_d', 'ne_d', 'so_d', 'ne_d', 'so_do', 'ns', 'ns', 'ne', 'eo', 'eo', 'eo']);
  // l'escalier vers le nord-est : les coins no et se
  assertEqual(formes(voieDePas(W, 1, 20, 'ee' + 'ne'.repeat(3) + 'e')), ['eo', 'eo', 'no_dn', 'se_d', 'no_d', 'se_d', 'no_d', 'se_ds', 'eo', 'eo']);
  // des marches de deux cases : de vraies courbes, pas de diagonale ; un U : deux quarts de cercle
  assertEqual(formes(voieDePas(W, 1, 30, 'eessee')), ['eo', 'eo', 'so', 'ns', 'ne', 'eo', 'eo']);
  assertEqual(formes(voieDePas(W, 20, 30, 'esssoo')), ['eo', 'so', 'ns', 'ns', 'no', 'eo', 'eo']);
  // une seule marche entre deux droites : deux demi-courbes qui se rejoignent en diagonale
  assertEqual(formes(voieDePas(W, 20, 20, 'eesee')), ['eo', 'eo', 'so_ds', 'ne_dn', 'eo', 'eo']);
  // chaque forme a son image, dans l'ordre du dessin (scripts/carte/charrette_village.py IMAGES_RAILS)
  assertEqual(IMAGES_RAILS.length, 20);
  assertEqual(IMAGES_RAILS.slice(8, 11), ['ne_d', 'ne_dn', 'ne_de']);
  // les tracés se raccordent : d'une case à sa voisine, même point et même tangente au côté commun
  const R = new Set(l);
  for (let k = 1; k < l.length; k++) {
    const a = l[k - 1], b = l[k], fa = courbeRails(formeRails(R, W, a)), fb = courbeRails(formeRails(R, W, b));
    const ca = b - a === 1 ? 'e' : b - a === -1 ? 'o' : b - a === W ? 's' : 'n', cb = { e: 'o', o: 'e', s: 'n', n: 's' }[ca];
    const bout = (f, c, x0, y0) => {
      const i = f.cotes[0] === c ? 0 : 3, j = i === 0 ? 1 : 2;
      return { p: [x0 + f.p[i][0], y0 + f.p[i][1]], t: [f.p[i][0] - f.p[j][0], f.p[i][1] - f.p[j][1]] };
    };
    const A = bout(fa, ca, a % W, Math.floor(a / W)), B = bout(fb, cb, b % W, Math.floor(b / W));
    assert(Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1]) < 1e-9, `le point commun ${k}`);
    const na = Math.hypot(...A.t), nb = Math.hypot(...B.t);
    assert(Math.abs(A.t[0] / na + B.t[0] / nb) < 1e-6 && Math.abs(A.t[1] / na + B.t[1] / nb) < 1e-6, `la tangente commune ${k}`);
  }
});

test('le wagonnet suit le tracé des rails : la diagonale tout droit, sans sauter de coin, au fil des heures', () => {
  const W = 40, l = voieDePas(W, 1, 1, 'eee' + 'se'.repeat(3) + 'sss'), R = new Set(l);
  // la route du moteur saute les coins en diagonale (huit voisins) : (4,1) → (5,2) → (6,3) → (7,4)
  const route = [l[0], l[1], l[2], l[3], l[5], l[7], l[9], l[10], l[11], l[12]];
  const heures = route.map((_, i) => i * 0.1);
  const tr = traceSurRails(R, W, route, heures);
  for (let i = 1; i < tr.h.length; i++) {
    assert(Math.hypot(tr.x[i] - tr.x[i - 1], tr.y[i] - tr.y[i - 1]) < 0.2, `pas de saut au point ${i}`);
    assert(tr.h[i] >= tr.h[i - 1], 'les heures avancent');
  }
  assertEqual(tr.h[0], 0);
  assert(Math.abs(tr.h[tr.h.length - 1] - heures[heures.length - 1]) < 1e-9, 'à l\'heure de la dernière case');
  // dans l'escalier (ses cordes) : sur la diagonale y = x − 2,5 (en cases), qui passe par le milieu des côtés
  const dans = [...tr.x.keys()].filter((i) => tr.x[i] > 4.5 && tr.x[i] < 7);
  assert(dans.length > 10, 'des points dans l\'escalier');
  for (const i of dans) assert(Math.abs(tr.y[i] - (tr.x[i] - 2.5)) < 1e-6, `sur la diagonale : ${tr.x[i]}, ${tr.y[i]}`);
  // sur une droite, au milieu de la case (là où se pose la charrette ailleurs) ; hors des rails, de milieu en milieu
  assertEqual([tr.x[0], tr.y[0]], [1.5, 1.5]);
  assertEqual(Array.from(traceSurRails(new Set(), W, [0, 1, W + 2], [0, 1, 2]).x), [0.5, 1.5, 2.5]);
});
