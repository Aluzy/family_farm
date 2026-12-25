/* La Pêche au trésor (docs/jeu.md « les mini-jeux ») : les coins et leurs prises cachées, le lancer, la touche à
   ferrer à temps, le combat (le curseur dans le vert), la prise qui s'échappe et revient dans son coin, l'heure vue par
   la page (bornée), seul (l'objectif), à deux (un duel contre la montre : le plus de points), le codex et les
   pêches qui paient. */
import { assert, assertEqual, test } from './aide.mjs';
import {
  avancerSalle,
  codexPeche,
  createInitialState,
  curseurPeche,
  DATA,
  executerCommande,
  jouerSalle,
  lancerSalle,
  nouvelleSalle,
  pechesDuJour,
  quitterSalle,
  recordMinijeu,
  rejoindreSalle,
  vueSalle,
} from '../../js/engine/index.js';
import * as peche from '../../js/engine/minijeux/peche.js';

const MJ = DATA.MINIJEUX;
const P = MJ.PECHE;

const salleSeule = (niveau = 'facile', graine = 7) =>
  nouvelleSalle({ id: 's', jeu: 'peche', mode: 'solo', niveau, hote: 'moi', nom: 'Moi', graine, t: 0 }).salle;

// Une heure où le curseur de la ligne est (dedans) ou n'est pas dans la zone verte, à partir de `t`.
function heureCurseur(ligne, t, dedans = true) {
  for (let k = t; k < t + 10000; k += 10) {
    const x = peche.curseurPeche(ligne, k);
    const vert = x >= ligne.zone[0] + 0.01 && x <= ligne.zone[0] + ligne.zone[1] - 0.01;
    const loin = x < ligne.zone[0] - 0.05 || x > ligne.zone[0] + ligne.zone[1] + 0.05;
    if (dedans ? vert : loin) return k;
  }
  throw new Error('curseur introuvable');
}

// Une prise remontée par `compte` (son rang `r`) dans le coin `place`, sans un raté ; → l'heure.
function pecherUne(salle, compte, r, place, t0) {
  let t = t0 + 50;
  assert(jouerSalle(salle, compte, { a: 'lancer', place }, t).ok, 'lancer');
  const l = salle.partie.lignes[r];
  t = l.touche + 100;
  assert(jouerSalle(salle, compte, { a: 'ferrer', vu: t }, t).ok, 'ferrer');
  assertEqual(salle.partie.lignes[r].etat, 'combat', 'en combat');
  while (salle.partie.lignes[r].etat === 'combat') {
    t = heureCurseur(salle.partie.lignes[r], t + 20);
    assert(jouerSalle(salle, compte, { a: 'tirer', vu: t }, t).ok, 'tirer');
  }
  return t;
}
const coinNonVide = (salle) => salle.partie.places.findIndex((pl) => pl.fond.length > 0);

test('pêche : les coins, leurs prises cachées, les coffres ; la vue ne dit pas le fond', () => {
  const s = salleSeule('normal', 11);
  const p = s.partie;
  assertEqual(p.places.length, P.PLACES.normal, 'un coin par PLACES');
  assertEqual(p.places.map((pl) => pl.zone).join(), 'bord,large,fond,bord', 'les zones tour à tour');
  const tout = p.places.flatMap((pl) => pl.fond);
  assertEqual(tout.length, P.PLACES.normal * P.PAR_PLACE + P.TRESORS.normal, 'PAR_PLACE prises, plus les coffres');
  assertEqual(tout.filter((x) => x === 'coffre').length, P.TRESORS.normal, 'les coffres cachés');
  assert(
    p.places.every((pl) => pl.zone !== 'bord' || !pl.fond.includes('coffre')),
    'pas de coffre au bord (le large, le fond)',
  );
  assert(
    tout.every((x) => peche.prisePeche(x)),
    'des prises du codex',
  );
  const v = vueSalle(s).partie;
  assert(!JSON.stringify(v).includes('"fond":['), 'la vue ne dit pas le fond');
  assertEqual(v.places[0].reste, P.PAR_PLACE, 'ce qui reste dans un coin');
  // (la même graine, la même pêche)
  assertEqual(JSON.stringify(salleSeule('normal', 11).partie), JSON.stringify(p), 'la même graine');
});

test('pêche : la touche à ferrer à temps — trop tôt, trop tard, puis le combat', () => {
  const s = salleSeule();
  const c = coinNonVide(s);
  assert(jouerSalle(s, 'moi', { a: 'lancer', place: c }, 100).ok, 'lancer');
  const l = s.partie.lignes[0];
  assert(l.touche >= 100 + P.ATTENTE_MS[0] && l.touche <= 100 + P.ATTENTE_MS[1], 'la touche, dans ATTENTE_MS');
  assert(!jouerSalle(s, 'moi', { a: 'lancer', place: c }, 200).ok, 'une ligne déjà dans l’eau');
  // (trop tôt : le poisson fuit, la prise reste dans le coin)
  const reste = s.partie.places[c].fond.length;
  jouerSalle(s, 'moi', { a: 'ferrer', vu: l.touche - 300 }, l.touche - 300);
  assertEqual(s.partie.lignes[0].etat, 'libre', 'trop tôt : la ligne revient');
  assertEqual(s.partie.lignes[0].dernier.quoi, 'tot', 'trop tôt, dit');
  assertEqual(s.partie.places[c].fond.length, reste, 'rien n’est pris au coin');
  // (trop tard : l'heure passe, la touche est perdue)
  jouerSalle(s, 'moi', { a: 'lancer', place: c }, 10000);
  const l2 = s.partie.lignes[0];
  assert(avancerSalle(s, l2.touche + P.FENETRE_MS.facile + P.TOLERANCE_MS + 1), 'l’heure passe');
  assertEqual(s.partie.lignes[0].dernier.quoi, 'tard', 'trop tard');
  // (à temps : le combat, la première prise du coin au bout de la ligne)
  jouerSalle(s, 'moi', { a: 'lancer', place: c }, 20000);
  const tete = s.partie.places[c].fond[0];
  const l3 = s.partie.lignes[0];
  jouerSalle(s, 'moi', { a: 'ferrer', vu: l3.touche + 50 }, l3.touche + 50);
  assertEqual(s.partie.lignes[0].etat, 'combat', 'ferré à temps');
  assertEqual(s.partie.lignes[0].prise, tete, 'la prise en tête du coin');
  assertEqual(vueSalle(s).partie.lignes[0].rang, peche.prisePeche(tete).rang, 'la vue dit son rang');
  assert(!JSON.stringify(vueSalle(s).partie.lignes[0]).includes(`"${tete}"`) || tete === 'commun', 'pas son nom');
});

test('pêche : l’heure vue par la page compte, bornée à TOLERANCE_MS', () => {
  const s = salleSeule();
  jouerSalle(s, 'moi', { a: 'lancer', place: coinNonVide(s) }, 100);
  const l = s.partie.lignes[0];
  // (le message arrive après la fenêtre, mais la page a vu la touche à temps, il y a moins de TOLERANCE_MS)
  const t = l.touche + P.FENETRE_MS.facile + P.TOLERANCE_MS - 100;
  jouerSalle(s, 'moi', { a: 'ferrer', vu: l.touche + 10 }, t);
  assertEqual(s.partie.lignes[0].etat, 'combat', 'l’heure vue, dans la tolérance');
  // (une heure vue trop ancienne ne compte pas : c'est l'heure du message moins TOLERANCE_MS)
  const s2 = salleSeule();
  jouerSalle(s2, 'moi', { a: 'lancer', place: coinNonVide(s2) }, 100);
  const l2 = s2.partie.lignes[0];
  jouerSalle(s2, 'moi', { a: 'ferrer', vu: l2.touche + 10 }, l2.touche + P.FENETRE_MS.facile + P.TOLERANCE_MS + 400);
  assertEqual(s2.partie.lignes[0].dernier.quoi, 'tard', 'une heure vue trop ancienne : trop tard');
  // (une heure vue dans le futur ne compte pas non plus)
  const s3 = salleSeule();
  jouerSalle(s3, 'moi', { a: 'lancer', place: coinNonVide(s3) }, 100);
  const l3 = s3.partie.lignes[0];
  jouerSalle(s3, 'moi', { a: 'ferrer', vu: l3.touche + 50 }, l3.touche - 200);
  assertEqual(s3.partie.lignes[0].dernier.quoi, 'tot', 'pas d’heure dans le futur');
});

test('pêche : le combat — le curseur dans le vert remonte la prise ; des ratés la font filer dans son coin', () => {
  const s = salleSeule('normal', 3);
  const c = coinNonVide(s);
  // (une prise remontée : ses points, au joueur ; au codex de la partie)
  const t = pecherUne(s, 'moi', 0, c, 0);
  const id = s.partie.prises[0][0];
  assertEqual(s.joueurs[0].points, peche.prisePeche(id).points, 'les points de la prise');
  assertEqual(s.joueurs[0].paires, 1, 'une prise');
  assertEqual(s.partie.lignes[0].dernier.quoi, 'prise', 'dit');
  // (ECHAPPE ratés : elle file, et revient en tête de son coin)
  jouerSalle(s, 'moi', { a: 'lancer', place: c }, t + 100);
  const l = s.partie.lignes[0];
  jouerSalle(s, 'moi', { a: 'ferrer', vu: l.touche + 50 }, l.touche + 50);
  const prise = s.partie.lignes[0].prise;
  let k = l.touche + 50;
  for (let n = 0; n < P.ECHAPPE; n++) {
    k = heureCurseur(s.partie.lignes[0], k + 20, false);
    jouerSalle(s, 'moi', { a: 'tirer', vu: k }, k);
  }
  assertEqual(s.partie.lignes[0].etat, 'libre', 'elle a filé');
  assertEqual(s.partie.lignes[0].dernier.quoi, 'filee', 'dit');
  assertEqual(s.partie.places[c].fond[0], prise, 'elle revient en tête de son coin');
  // (un combat trop long : elle file aussi)
  jouerSalle(s, 'moi', { a: 'lancer', place: c }, k + 100);
  const l2 = s.partie.lignes[0];
  jouerSalle(s, 'moi', { a: 'ferrer', vu: l2.touche + 50 }, l2.touche + 50);
  assert(avancerSalle(s, l2.touche + 50 + P.COMBAT_MS + 1), 'l’heure passe');
  assertEqual(s.partie.lignes[0].dernier.quoi, 'filee', 'trop long');
  assert(!jouerSalle(s, 'moi', { a: 'nager' }, k + 99999).ok || s.etat !== 'en-cours', 'un geste inconnu');
});

test('pêche seul : réussie à OBJECTIF points au bout du temps ; quittée avant, à ses points ; le record aux points', () => {
  const s = salleSeule('facile', 5);
  let t = 0;
  while (s.joueurs[0].points < P.OBJECTIF.facile) t = pecherUne(s, 'moi', 0, coinNonVide(s), t);
  assertEqual(s.etat, 'en-cours', 'on pêche jusqu’au bout du temps');
  avancerSalle(s, P.TEMPS.facile * 1000 + 1);
  assertEqual(s.etat, 'finie', 'le temps écoulé');
  assert(s.resultat.reussi, 'réussie : l’objectif');
  assertEqual(s.resultat.joueurs[0].issue, 'fini', 'fini');
  assertEqual(s.resultat.joueurs[0].prises.join(), s.partie.prises[0].join(), 'le résultat garde les prises');
  // (une pêche sans assez de points : jouée)
  const s2 = salleSeule('facile', 5);
  jouerSalle(s2, 'moi', { a: 'lancer', place: coinNonVide(s2) }, 100);
  quitterSalle(s2, 'moi', 3000);
  assertEqual(s2.resultat.joueurs[0].issue, 'joue', 'quittée sans l’objectif : jouée');
  // (gains : le record aux points, le codex)
  const st = createInitialState();
  const r = executerCommande(st, {
    type: 'minijeu.fin',
    args: { jeu: 'peche', niveau: 'facile', mode: 'solo', resultat: s.resultat },
  });
  assert(r.ok, r.error);
  assertEqual(recordMinijeu(st, 'moi', 'peche', 'facile').points, s.joueurs[0].points, 'le record, ses points');
  const codex = codexPeche(st, 'moi');
  assertEqual(
    Object.values(codex).reduce((a, b) => a + b, 0),
    s.partie.prises[0].length,
    'le codex : chaque prise',
  );
  assert(r.gains[0].pieces === MJ.GAINS.facile.fini, 'les pièces d’une pêche réussie');
});

test('pêche : PARTIES_JOUR pêches paient ; les suivantes, le codex seulement ; une prise inconnue est refusée', () => {
  const st = createInitialState();
  const resultat = {
    reussi: false,
    ms: 1000,
    coups: 1,
    joueurs: [{ compte: 'moi', nom: 'Moi', points: 6, paires: 1, issue: 'joue', prises: ['goujon'] }],
  };
  const fin = (niveau = 'normal') =>
    executerCommande(st, { type: 'minijeu.fin', args: { jeu: 'peche', niveau, mode: 'duel', resultat } });
  for (let k = 0; k < P.PARTIES_JOUR; k++) fin();
  assertEqual(pechesDuJour(st, 'moi'), 0, 'plus de pêche qui paie');
  const avant = st.coins;
  const r = fin('expert');
  assert(r.ok, r.error);
  assertEqual(r.gains[0].pieces, 0, 'pas de pièces');
  assertEqual(st.coins, avant, 'la bourse ne bouge pas');
  assertEqual(codexPeche(st, 'moi').goujon, P.PARTIES_JOUR + 1, 'le codex, oui');
  const faux = executerCommande(st, {
    type: 'minijeu.fin',
    args: {
      jeu: 'peche',
      niveau: 'normal',
      mode: 'duel',
      resultat: { ...resultat, joueurs: [{ ...resultat.joueurs[0], prises: ['baleine'] }] },
    },
  });
  assert(!faux.ok, 'une prise qui n’existe pas : refusé');
});

test('pêche à deux : un duel contre la montre (pas d’ensemble, pas de troisième) ; les plus belles prises gagnent', () => {
  const ouvrir = (mode) =>
    nouvelleSalle({ id: 'd', jeu: 'peche', mode, niveau: 'facile', hote: 'a', nom: 'A', graine: 4, t: 0 });
  assert(!ouvrir('coop').ok, 'pas de pêche ensemble');
  const d = ouvrir('duel').salle;
  assert(rejoindreSalle(d, 'b', 'B').ok, 'B entre');
  assertEqual(P.JOUEURS, 2, 'à deux');
  assert(!rejoindreSalle(d, 'c', 'C').ok, 'pas de troisième');
  assert(lancerSalle(d, 'a', 0).ok, 'lancée');
  assertEqual(d.partie.lignes.length, 2, 'une ligne chacun');
  // (les deux pêchent en même temps, dans le même coin : chacun sa prise)
  const c = coinNonVide(d);
  jouerSalle(d, 'a', { a: 'lancer', place: c }, 10);
  jouerSalle(d, 'b', { a: 'lancer', place: c }, 20);
  assertEqual(d.partie.lignes.filter((l) => l.etat === 'attente').length, 2, 'deux lignes dans l’eau');
  avancerSalle(d, 20000);
  // (A pêche deux prises, B une : au bout du temps, A a le plus de points)
  let t = pecherUne(d, 'a', 0, coinNonVide(d), 20000);
  t = pecherUne(d, 'a', 0, coinNonVide(d), t);
  pecherUne(d, 'b', 1, coinNonVide(d), t);
  const gagne = d.joueurs[0].points > d.joueurs[1].points ? 0 : 1;
  avancerSalle(d, P.TEMPS.facile * 1000 + 1);
  assertEqual(d.etat, 'finie', 'le temps écoulé');
  assertEqual(d.resultat.joueurs[gagne].issue, 'fini', 'le plus de points gagne');
  assertEqual(d.resultat.joueurs[1 - gagne].issue, 'joue', 'l’autre a joué');
  assertEqual(d.resultat.joueurs[0].prises.length, 2, 'les prises de chacun au résultat');
  assert(curseurPeche({ rang: 'rare', depuis: 0 }, 0) === 0, 'le curseur part de la gauche');
});
