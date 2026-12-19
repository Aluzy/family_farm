/* ==========================================================================
   Tests du moteur : les villageois en ligne (fiche I9d ; docs/jeu.md, « Les villageois en ligne »). Dans la partie
   d'un monde de l'île (l'horloge commune, I9a2 : js/engine/temps-monde.js) :
   - la journée du village se joue dans les pas, par les mêmes fonctions qu'en solo : chacun travaille à son heure, le
     bois arrive au coffre commun dans la matinée ; deux joueurs qui jouent les mêmes pas ont la même partie ;
   - chacun place les villageois d'après l'heure : la même position, chez deux joueurs, à dix heures tirées au hasard ;
   - l'amitié est par joueur (state.amities) : parler et offrir (villageois.parler, villageois.offrir) ne touchent que
     celle de l'acteur ; celle du village suit la meilleure ; une partie solo garde la sienne ;
   - le geste « accueilli » de la carte est une commande (villageois.accueillir) ; le visiteur ne parle qu'à sa page ;
   - le temps d'un pas avec quinze villageois, sous la limite ; le pas en lot donne le même résultat ;
   - un villageois et un joueur sur le même arbre : le premier joué l'a, l'autre passe proprement ;
   - la sauvegarde passe au format 106.
   Lancer seul : node tests/run-tests.mjs village-en-ligne.
   ========================================================================== */

import { amitieDuJoueur, arriverVillageois, attribuer, avancerJusqua, DATA, donnerOutil, empreintePartie, executerCommande, horlogeDe, journeeDuVillage, mulberry32, pointsAmitie, positionVillageois, refusDuRole, testMaisonVillageois, villageoisDe } from '../../js/engine/index.js';
import { assert, assertEqual, boite, partie, test, poserPortEssai } from './aide.mjs';
import { garderIle } from '../../js/engine/ile/jeu.js';

// (une copie de la partie, son île vivante écrite d'abord, comme le jeu la copie : js/ui/synchro.js)
const cloner = (v) => { garderIle(v); return JSON.parse(JSON.stringify(v)); };
const PAS_PAR_HEURE = (DATA.TEMPS.SECONDES_PAR_HEURE * 1000) / DATA.VILLAGE.EN_LIGNE.PAS_MS;   // 6
const A = 'c-alex', B = 'c-sam';
const ACCUEIL = DATA.VILLAGE.AMITIE.ACCUEIL;

// La partie d'un monde de l'île (comme MondeRegistre.creer la garde : mondePartage, l'horloge, les amitiés de chacun),
// `n` maisons et leurs villageois, la boîte pleine, les outils du joueur ; à 6 h.
function ile(n = 3, seed = 1) {
  const s = partie(seed);
  poserPortEssai(s);
  boite(s, { pain: 200 });
  for (let k = 0; k < n; k++) assert(testMaisonVillageois(s).ok, `la maison ${k + 1}`);
  for (let k = 0; k < n; k++) assert(arriverVillageois(s, { direct: true }).ok, `le villageois ${k + 1}`);
  s.outils = { hache: true, pioche: true, faux: true, canne: true, choisi: 'hache' };
  s.mondePartage = true;
  horlogeDe(s);
  s.amities = {};
  s.energies = {};
  s.awakeMs = 0;
  return s;
}
// Une tâche à chacun (et son outil : le coffre en a autant qu'il faut).
const TACHES = [['bois', 'hache'], ['pierre', 'pioche'], ['fauchage', 'faux'], ['cueillette', null], ['peche', 'canne']];
function auTravail(s, taches = TACHES) {
  villageoisDe(s).forEach((v, i) => {
    const [t, o] = taches[i % taches.length];
    if (o) { s.outils[o] = true; assert(donnerOutil(s, v.id, o).ok, `${v.id} : ${o}`); }
    assert(attribuer(s, v.id, t).ok, `${v.id} : ${t}`);
  });
  for (const [, o] of taches) if (o) s.outils[o] = true;
}
const jouer = (s, type, args, acteur = A) => executerCommande(s, { id: `c-${type}-${Math.random().toString(36).slice(2, 8)}`, type, args }, { acteur });

test('I9d : deux joueurs placent chaque villageois au même endroit, à dix heures tirées au hasard (rien n\'est envoyé : l\'heure et l\'horaire)', () => {
  const s = ile(4);
  auTravail(s);
  avancerJusqua(s, 3 * PAS_PAR_HEURE);
  const a = cloner(s), b = cloner(s);
  // (chacun refait la journée du village de son côté : rien n'est gardé de l'autre)
  avancerJusqua(a, 4 * PAS_PAR_HEURE);
  avancerJusqua(b, 4 * PAS_PAR_HEURE);
  const rnd = mulberry32(0x19d);
  const etats = new Set();
  for (let k = 0; k < 10; k++) {
    const h = 6 + rnd() * 16;
    for (const v of villageoisDe(a)) {
      const pa = positionVillageois(a, v.id, h), pb = positionVillageois(b, v.id, h);
      assertEqual(pa, pb, `${v.id} à ${h.toFixed(2)} h`);
      if (pa) etats.add(pa.etat);
    }
  }
  assert(etats.has('travail') && etats.has('repas'), `au travail et à table (${[...etats].join(', ')})`);
  assertEqual(cloner(journeeDuVillage(a).get('vg-1')), cloner(journeeDuVillage(b).get('vg-1')), 'la même journée');
});

test('I9d : l\'amitié est par joueur : parler et offrir ne touchent que celle de l\'acteur ; celle du village suit la meilleure ; un joueur nouveau commence à l\'accueil', () => {
  const s = ile(2);
  const v = villageoisDe(s)[0];
  avancerJusqua(s, 2 * PAS_PAR_HEURE);   // (8 h : il est debout)
  const monde0 = pointsAmitie(s, v.id);
  const r = jouer(s, 'villageois.parler', { id: v.id, n: 0 }, A);
  assert(r.ok && r.prenom === v.prenom && r.amitie, `la bulle (${r.error || ''})`);
  const pa = s.amities[A].pnj[v.id].pts;
  assertEqual([pa, r.amitie.pts, B in s.amities], [ACCUEIL + DATA.AMITIE.PAROLE, pa, false], 'A a gagné la conversation du jour ; B n\'a rien');
  assertEqual(amitieDuJoueur(s, B).pnj[v.id].pts, ACCUEIL, 'B commence à l\'accueil');
  assertEqual(pointsAmitie(s, v.id), Math.max(monde0, pa), 'l\'amitié du village suit la meilleure');
  // (une deuxième conversation du jour ne rapporte rien ; celle de B, si)
  jouer(s, 'villageois.parler', { id: v.id, n: 1 }, A);
  assertEqual(s.amities[A].pnj[v.id].pts, pa, 'une fois par jour');
  const pomme = 'pomme';
  s.inventaire[pomme] = [{ qty: 3, origin: 'produit' }];
  const o = jouer(s, 'villageois.offrir', { id: v.id, objet: pomme }, B);
  assert(o.ok, o.error);
  assertEqual([s.amities[A].pnj[v.id].pts, s.amities[B].pnj[v.id].pts, s.amities[B].pnj[v.id].cadeau], [pa, Math.max(0, ACCUEIL + o.points), s.day], 'le cadeau de B est à B');
  assertEqual(jouer(s, 'villageois.offrir', { id: v.id, objet: pomme }, B).ok, false, 'un cadeau par jour, pour B');
  assertEqual(jouer(s, 'villageois.offrir', { id: v.id, objet: pomme }, A).ok, true, 'A offre le sien');
  // (rejoué chez un autre : le même résultat)
  const t = cloner(s);
  assertEqual(empreintePartie(t), empreintePartie(s));
  // (le monde, entre deux commandes, a l'amitié du village ; une partie solo n'a pas d'amitiés par joueur)
  assert(!('pnj' in s) && s.amitie.pnj[v.id].pts >= pa, 'l\'amitié du village');
  const solo = ile(1);
  delete solo.amities;
  solo.mondePartage = false;
  avancerJusqua(solo, 2 * PAS_PAR_HEURE);
  const u = villageoisDe(solo)[0];
  assert(executerCommande(solo, { id: 'c-solo', type: 'villageois.parler', args: { id: u.id } }).ok);
  assertEqual([pointsAmitie(solo, u.id), 'amities' in solo], [ACCUEIL + DATA.AMITIE.PAROLE, false], 'en solo, l\'amitié de la partie');
});

test('I9d : l\'accueil du nouveau venu est une commande ; parler, offrir et accueillir demandent un ami jardinier (le visiteur parle à sa page, sans rien changer)', () => {
  const s = ile(1);
  assert(testMaisonVillageois(s).ok);
  assert(arriverVillageois(s).ok);
  const v = villageoisDe(s)[1];
  assertEqual(v.accueil, 'en_route');
  assert(jouer(s, 'villageois.accueillir', { id: v.id }).ok);
  assertEqual([v.accueil, v.avis.includes('arrive'), jouer(s, 'villageois.accueillir', { id: v.id }).ok], [null, true, false]);
  for (const type of ['villageois.parler', 'villageois.offrir', 'villageois.accueillir']) {
    const c = { type, args: { id: v.id, objet: 'pomme' } };
    assert(refusDuRole('visiteur', s, c), `${type} : pas le visiteur`);
    assertEqual(refusDuRole('jardinier', s, c), null, `${type} : l'ami jardinier`);
  }
});
