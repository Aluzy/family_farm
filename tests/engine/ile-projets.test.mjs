/* ==========================================================================
   Tests du moteur : les projets du village de l'île (js/engine/ile/projets.js ; docs/jeu.md E15, E17). Un à la
   fois, payé par la bourse du village dès qu'elle a la somme ; le village donne les blocs ; le bâtiment est fini quand
   son meuble clé est dans une pièce close aux murs du bâtiment (les blocs donnés ne se comptent pas). Développer le
   port : le port monte d'un niveau.
   Lancer seul : node --test tests/engine/ile-projets.test.mjs
   ========================================================================== */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNewGame, DATA, finishSetup } from '../../js/engine/index.js';
import { donnerAuVillage, economie, projetBati, reglerTaux } from '../../js/engine/ile/economie.js';
import {
  abandonnerProjet,
  avancerProjet,
  choisirProjet,
  projetEnCours,
  refusProjet,
  cleQuiManque,
  prixProjet,
  resteAPoser,
  verifierProjet,
} from '../../js/engine/ile/projets.js';
import { countItem } from '../../js/engine/inventory.js';
import { niveauPort } from '../../js/engine/port.js';
import { farmTerrain } from '../../js/engine/terrain.js';

const PR = DATA.ILE.PROJETS;
// (développer le port : il faut le comptoir du port posé)
function avecPort(s) {
  s.blocs = { ...s.blocs, [s.monde.ici + 80]: DATA.ILE.VILLAGE.PORT };
  return s;
}
function partie(niveau = 2) {
  const s = createNewGame(9);
  finishSetup(s);
  s.blocs = { ...(s.blocs || {}), [s.monde.ici + 40]: DATA.ILE.VILLAGE.PLACE };
  s.place = { niveau };
  return s;
}

// Une pièce close de 8 × (haut − 1) cases au nord-ouest du personnage (par défaut 8 × 7 : les murs autour, 34 cases) :
// des murs `mur`, quatre fenêtres, la porte dans le mur du bas (une porte dans un coin ne s'ouvre sur rien) ; le meuble
// clé accroché au mur du haut (la case sous lui : la pièce).
function batir(s, cle, haut = 8, mur = 'mur_pierre') {
  const W = farmTerrain(s).LARGEUR,
    x0 = (s.monde.ici % W) - 20,
    y0 = Math.floor(s.monde.ici / W) - 20;
  const anneau = [];
  for (let x = x0; x < x0 + 10; x++) anneau.push(y0 * W + x, (y0 + haut) * W + x);
  for (let y = y0 + 1; y < y0 + haut; y++) anneau.push(y * W + x0, y * W + x0 + 9);
  s.blocs = { ...s.blocs };
  anneau.forEach((t, k) => (s.blocs[t] = k === 9 ? 'porte' : k < 6 && k > 1 ? 'mur_fenetre' : mur));
  if (cle) s.blocsDessus = { ...(s.blocsDessus || {}), [y0 * W + x0 + 4]: cle };
  return anneau.filter((t) => s.blocs[t] === mur).length;
}

test('un projet à la fois ; ses conditions (la place, la mairie d’abord)', () => {
  const s = partie(1);
  assert.match(refusProjet(s, 'mairie'), /niveau 2/);
  assert.match(refusProjet(s, 'ecole'), /mairie/);
  assert.equal(refusProjet(s, 'logement'), null);
  s.place.niveau = 2;
  assert.ok(choisirProjet(s, 'mairie').ok);
  assert.match(refusProjet(s, 'logement'), /un seul à la fois/);
  assert.ok(abandonnerProjet(s).ok, 'pas encore payé : il y renonce');
  assert.equal(projetEnCours(s), null);
});

test('la maison en pierre (F19) : après la mairie, au même prix et au même effet que celle en bois', () => {
  const s = partie(1);
  assert.match(refusProjet(s, 'logement_pierre'), /mairie/);
  s.economie = { ...(s.economie || {}), faits: [...((s.economie && s.economie.faits) || []), { sorte: 'mairie' }] };
  assert.equal(refusProjet(s, 'logement_pierre'), null);
  const b = PR.logement,
    p = PR.logement_pierre;
  assert.equal(p.prix, b.prix);
  assert.equal(p.cle, b.cle);
  assert.equal(p.repetable, true);
  const sansMurs = (blocs) =>
    Object.fromEntries(Object.entries(blocs).filter(([k]) => !k.startsWith('mur_bois') && k !== 'mur_pierre'));
  assert.deepEqual(sansMurs(p.blocs), sansMurs(b.blocs), 'les mêmes fenêtres, porte, paillasse et boîte aux lettres');
  assert.equal(p.blocs.mur_pierre, b.blocs.mur_bois, 'autant de murs, en pierre');
});

test('la bourse du village paie dès qu’elle a la somme ; le village donne les blocs', () => {
  const s = partie();
  s.pieces = 2000;
  assert.equal(choisirProjet(s, 'mairie').paye, false, 'la bourse est vide');
  avancerProjet(s);
  assert.equal(projetEnCours(s).paye, false);
  donnerAuVillage(s, PR.mairie.prix);
  avancerProjet(s);
  assert.equal(projetEnCours(s).paye, true);
  assert.equal(economie(s).bourse, 0);
  assert.equal(countItem(s, 'tableau_liege'), 1);
  assert.equal(countItem(s, 'mur_pierre'), PR.mairie.blocs.mur_pierre);
  assert.deepEqual(resteAPoser(s), PR.mairie.blocs);
  // (le chantier ouvert s'annule : la bourse n'est pas remboursée, les blocs restent au joueur, le projet se rechoisit)
  const r = abandonnerProjet(s);
  assert.equal(r.ok && r.paye, true, 'payé : il s’annule');
  assert.equal(projetEnCours(s), null);
  assert.equal(economie(s).bourse, 0, 'pas remboursé');
  assert.equal(countItem(s, 'mur_pierre'), PR.mairie.blocs.mur_pierre, 'les blocs restent');
  assert.equal(choisirProjet(s, 'mairie').ok, true, 'il se rechoisit');
  assert.equal(projetEnCours(s).paye, false, 'et se repaie');
});

test('le bâtiment fini : le meuble clé dans une pièce close ; la mairie règle la taxe', () => {
  const s = partie();
  economie(s).bourse = PR.mairie.prix;
  choisirProjet(s, 'mairie');
  assert.equal(reglerTaux(s, 10).ok, false, 'pas encore de mairie');
  batir(s, null);
  assert.equal(verifierProjet(s), false, 'sans le tableau en liège');
  batir(s, 'tableau_liege');
  assert.equal(verifierProjet(s), true);
  assert.equal(projetBati(s, 'mairie'), true);
  assert.equal(projetEnCours(s), null);
  assert.ok(reglerTaux(s, 10).ok);
  assert.match(refusProjet(s, 'mairie'), /déjà fait/);
  assert.equal(refusProjet(s, 'ecole'), null, 'les autres projets s’ouvrent');
});

test('les blocs donnés ne se comptent pas : une pièce plus petite, un mur perdu (la partie du jour 99)', () => {
  const s = partie();
  economie(s).bourse = PR.mairie.prix;
  choisirProjet(s, 'mairie');
  // (10 × 8 avec ses murs : 32 cases, 27 murs en pierre, quand le village en a donné 28)
  const n = batir(s, 'tableau_liege', 7);
  assert.ok(n < PR.mairie.blocs.mur_pierre, `${n} murs en pierre posés`);
  assert.deepEqual(resteAPoser(s), { mur_pierre: PR.mairie.blocs.mur_pierre - n });
  assert.equal(cleQuiManque(s), null, 'rien ne manque');
  assert.equal(verifierProjet(s), true);
  assert.equal(projetBati(s, 'mairie'), true);
});

test('le bâtiment a ses murs : une mairie en bois ne compte pas ; un tableau posé avant le paiement non plus', () => {
  const s = partie();
  batir(s, 'tableau_liege', 8, 'mur_bois');
  economie(s).bourse = PR.mairie.prix;
  choisirProjet(s, 'mairie');
  assert.equal(verifierProjet(s), false, 'le tableau était là avant le paiement');
  assert.match(cleQuiManque(s), /Tableau en liège : dans une pièce close \(des murs tout autour, aux murs en pierre/);
  const W = farmTerrain(s).LARGEUR,
    x0 = (s.monde.ici % W) - 20,
    y0 = Math.floor(s.monde.ici / W) - 20;
  s.blocsDessus[y0 * W + x0 + 6] = 'tableau_liege';
  assert.equal(verifierProjet(s), false, 'un second tableau, mais la pièce est en bois');
  assert.match(cleQuiManque(s), /des murs en pierre tout autour/);
  batir(s, null);
  assert.equal(verifierProjet(s), true, 'les murs refaits en pierre');
});

test('le tableau en liège sur la façade (la face du mur qu’on voit dehors) compte aussi ; sinon la fenêtre dit ce qui manque', () => {
  const s = partie();
  economie(s).bourse = PR.mairie.prix;
  choisirProjet(s, 'mairie');
  batir(s, null);
  const W = farmTerrain(s).LARGEUR,
    x0 = (s.monde.ici % W) - 20,
    y0 = Math.floor(s.monde.ici / W) - 20;
  // (un mur seul, loin de la pièce : le tableau y est accroché, mais pas à la mairie)
  s.blocs[(y0 + 20) * W + x0] = 'mur_pierre';
  s.blocsDessus = { ...(s.blocsDessus || {}), [(y0 + 20) * W + x0]: 'tableau_liege' };
  assert.equal(verifierProjet(s), false);
  assert.match(cleQuiManque(s), /Tableau en liège : dans une pièce close/);
  delete s.blocsDessus[(y0 + 20) * W + x0];
  s.blocsDessus[(y0 + 8) * W + x0 + 6] = 'tableau_liege';
  assert.equal(verifierProjet(s), true, 'accroché au mur du bas, côté dehors');
  assert.equal(projetBati(s, 'mairie'), true);
});

test('développer le port se refait, niveau après niveau, jusqu’au dernier ; sans port, il ne se choisit pas', () => {
  const s = avecPort(partie());
  const n = niveauPort(s);
  economie(s).bourse = DATA.PORT.NIVEAUX[n].prix.pieces;
  assert.ok(choisirProjet(s, 'port').ok);
  assert.equal(niveauPort(s), n + 1);
  assert.equal(refusProjet(s, 'port'), null, 'un niveau de plus se choisit encore');
  economie(s).bourse = 1e9;
  while (prixProjet(s, 'port') !== null) assert.ok(choisirProjet(s, 'port').ok);
  assert.equal(niveauPort(s), DATA.PORT.NIVEAUX.length);
  assert.match(refusProjet(s, 'port'), /dernier niveau/);
  const t = partie();
  assert.match(refusProjet(t, 'port'), /Il faut d'abord le port/);
});

test('développer le port : payé par la bourse du village, sans matériaux ; le port monte', () => {
  const s = avecPort(partie());
  const n = niveauPort(s),
    prix = DATA.PORT.NIVEAUX[n].prix.pieces;
  economie(s).bourse = prix;
  assert.ok(choisirProjet(s, 'port').ok);
  assert.equal(niveauPort(s), n + 1);
  assert.equal(economie(s).bourse, 0);
  assert.equal(projetEnCours(s), null);
});
