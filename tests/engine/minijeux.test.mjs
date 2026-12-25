/* ==========================================================================
   Tests : les mini-jeux de la boîte de jeux (js/engine/minijeux ; docs/jeu.md « les mini-jeux »).
   - le Mémo du village : la donne (les paires, la même graine la même donne), les paires, la série, les cartes qui se
     retournent à leur heure, ce que voient les joueurs (jamais une carte cachée) ;
   - la salle : seul, à plusieurs (rejoindre, lancer, chacun son tour, le tour trop long, quitter), ensemble (le temps
     écoulé), la salle jamais lancée qui ferme ;
   - les gains : selon le niveau et l'issue, plafonnés par jour et par joueur, les records, la commande minijeu.fin et
     ses contrôles ;
   - chaque dessin du Mémo a son icône, la boîte de jeux se fabrique et se pose.
   Lancer seul : node tests/run-tests.mjs minijeux.
   ========================================================================== */

import { assert, assertEqual, test } from './aide.mjs';
import {
  avancerSalle,
  createInitialState,
  DATA,
  executerCommande,
  finirMinijeu,
  jouerSalle,
  lancerSalle,
  nouvelleSalle,
  quitterSalle,
  recordMinijeu,
  rejoindreSalle,
  resteDuJour,
  vueSalle,
} from '../../js/engine/index.js';
import * as memo from '../../js/engine/minijeux/memo.js';
import { ICONES } from '../../js/ui/icones.generated.js';

const MJ = DATA.MINIJEUX;

// (les deux cartes d'un même dessin, et une carte d'un autre dessin)
const paireDe = (cartes, k) => cartes.flatMap((x, i) => (x === k ? [i] : []));
const autre = (cartes, i) => cartes.findIndex((x) => x !== cartes[i]);

// Joue toute la partie seul, sans erreur : chaque paire du premier coup.
function partieParfaite(salle, compte, t0) {
  const cartes = salle.partie.cartes;
  let t = t0;
  for (const k of [...new Set(cartes)]) {
    const [a, b] = paireDe(cartes, k);
    t += 500;
    assert(jouerSalle(salle, compte, { carte: a }, t).ok);
    t += 500;
    assert(jouerSalle(salle, compte, { carte: b }, t).ok);
  }
  return t;
}

test('mini-jeux : la donne du Mémo, des paires, la même graine la même donne', () => {
  for (const niveau of MJ.NIVEAUX) {
    const p = memo.nouvelle(42, niveau);
    assertEqual(p.cartes.length, MJ.MEMO.CARTES[niveau], niveau);
    const compte = {};
    for (const k of p.cartes) compte[k] = (compte[k] || 0) + 1;
    assert(
      Object.values(compte).every((n) => n === 2),
      `${niveau} : chaque dessin deux fois`,
    );
  }
  assertEqual(memo.nouvelle(7, 'expert').cartes, memo.nouvelle(7, 'expert').cartes);
  assert(memo.nouvelle(7, 'expert').cartes.join() !== memo.nouvelle(8, 'expert').cartes.join(), 'une autre graine');
  assert(MJ.MEMO.DESSINS.length * 2 >= MJ.MEMO.CARTES.expert, 'assez de dessins pour le niveau expert');
});

test('mini-jeux : chaque dessin du Mémo a son icône dessinée', () => {
  const sans = MJ.MEMO.DESSINS.filter((d) => !ICONES[d.e.replace(/\uFE0F/g, '')]).map((d) => d.e);
  assertEqual(sans, []);
  const emojis = MJ.MEMO.DESSINS.map((d) => d.e);
  assertEqual(new Set(emojis).size, emojis.length, 'des dessins tous différents');
});

test('mini-jeux : une paire, la série, deux cartes différentes se retournent à leur heure', () => {
  const p = memo.nouvelle(3, 'facile');
  const [a, b] = paireDe(p.cartes, p.cartes[0]);
  assert(memo.jouer(p, { carte: a }, 0, 0).ok);
  assertEqual(memo.jouer(p, { carte: a }, 0, 0).ok, false, 'déjà retournée');
  const r = memo.jouer(p, { carte: b }, 0, 0);
  assertEqual([r.paire, r.points, r.rejoue], [true, MJ.MEMO.POINTS, true]);
  // une deuxième paire d'affilée : la série
  const k2 = p.cartes.find((x) => x !== p.cartes[a]);
  const [c, d] = paireDe(p.cartes, k2);
  memo.jouer(p, { carte: c }, 0, 0);
  assertEqual(memo.jouer(p, { carte: d }, 0, 0).points, MJ.MEMO.POINTS + MJ.MEMO.SERIE);
  // deux différentes : elles restent ouvertes CACHE_MS, et on ne joue pas pendant ce temps
  const libres = p.cartes.map((_, i) => i).filter((i) => p.trouvee[i] < 0);
  const e = libres[0];
  const f = libres.find((i) => p.cartes[i] !== p.cartes[e]);
  memo.jouer(p, { carte: e }, 0, 1000);
  const rate = memo.jouer(p, { carte: f }, 0, 1000);
  assertEqual([rate.paire, rate.rejoue, p.serie], [false, false, 0]);
  assertEqual(memo.jouer(p, { carte: libres[2] }, 0, 1100).ok, false, 'attendre le retour des cartes');
  assertEqual(memo.avancer(p, 1000 + MJ.MEMO.CACHE_MS - 1), false);
  assertEqual(memo.avancer(p, 1000 + MJ.MEMO.CACHE_MS), true);
  assertEqual(p.ouvertes, []);
  assertEqual(p.coups, 3);
});

test('mini-jeux : ce que voient les joueurs ne dit jamais une carte cachée', () => {
  const r = nouvelleSalle({
    id: 's',
    jeu: 'memo',
    mode: 'solo',
    niveau: 'normal',
    hote: 'a',
    nom: 'Ana',
    graine: 9,
    t: 0,
  });
  const s = r.salle;
  const v0 = vueSalle(s);
  assert(
    v0.partie.cartes.every((c) => c === null),
    'tout est caché',
  );
  assert(!JSON.stringify(v0).includes('"graine"'), 'ni la graine');
  jouerSalle(s, 'a', { carte: 4 }, 10);
  const v1 = vueSalle(s);
  assertEqual(v1.partie.cartes.filter(Boolean).length, 1);
  assertEqual(v1.partie.cartes[4].k, s.partie.cartes[4]);
});

test('mini-jeux : seul, une partie menée au bout, son résultat', () => {
  const s = nouvelleSalle({
    id: 's',
    jeu: 'memo',
    mode: 'solo',
    niveau: 'facile',
    hote: 'moi',
    nom: 'Ana',
    graine: 1,
    t: 1000,
  }).salle;
  assertEqual(s.etat, 'en-cours', 'seul, la partie commence tout de suite');
  const fin = partieParfaite(s, 'moi', 1000);
  assertEqual(s.etat, 'finie');
  const paires = MJ.MEMO.CARTES.facile / 2;
  // (10, 15, 20, … : la série dès la deuxième paire)
  let attendu = 0;
  for (let k = 1; k <= paires; k++) attendu += MJ.MEMO.POINTS + MJ.MEMO.SERIE * (k - 1);
  assertEqual(s.resultat.joueurs[0].points, attendu);
  assertEqual([s.resultat.coups, s.resultat.ms, s.resultat.reussi], [paires, fin - 1000, true]);
  assertEqual(s.resultat.joueurs[0].issue, 'fini');
});

test('mini-jeux : à plusieurs, rejoindre, lancer, chacun son tour', () => {
  const s = nouvelleSalle({
    id: 'd',
    jeu: 'memo',
    mode: 'duel',
    niveau: 'facile',
    hote: 'a',
    nom: 'Ana',
    graine: 5,
    t: 0,
  }).salle;
  assertEqual(s.etat, 'attente');
  assertEqual(lancerSalle(s, 'a', 1).ok, false, 'pas seul');
  for (const c of ['b', 'c', 'd']) assert(rejoindreSalle(s, c, c.toUpperCase()).ok);
  assertEqual(rejoindreSalle(s, 'e', 'E').ok, false, `au plus ${MJ.JOUEURS_MAX}`);
  assertEqual(lancerSalle(s, 'b', 2).ok, false, "seul l'hôte lance");
  assert(lancerSalle(s, 'a', 2).ok);
  assertEqual(rejoindreSalle(s, 'e', 'E').ok, false, 'déjà commencée');
  assertEqual(jouerSalle(s, 'b', { carte: 0 }, 3).ok, false, "pas à b : c'est à a");
  // a se trompe : les cartes restent ouvertes, puis le tour passe à b
  const i = 0;
  const j = autre(s.partie.cartes, i);
  jouerSalle(s, 'a', { carte: i }, 10);
  jouerSalle(s, 'a', { carte: j }, 20);
  assertEqual(s.tour, 0);
  assertEqual(avancerSalle(s, 20 + MJ.MEMO.CACHE_MS), true);
  assertEqual(s.tour, 1);
  // b trouve une paire : ses points, il rejoue
  const [x, y] = paireDe(s.partie.cartes, s.partie.cartes[0]);
  jouerSalle(s, 'b', { carte: x }, 2000);
  const r = jouerSalle(s, 'b', { carte: y }, 2100);
  assertEqual([r.paire, s.joueurs[1].points, s.tour], [true, MJ.MEMO.POINTS, 1]);
  // b ne joue plus : son tour passe après TOUR_MS
  avancerSalle(s, 2100 + MJ.TOUR_MS + 1);
  assertEqual(s.tour, 2);
});

test('mini-jeux : à plusieurs, partir ; le dernier resté gagne', () => {
  const s = nouvelleSalle({
    id: 'd',
    jeu: 'memo',
    mode: 'duel',
    niveau: 'facile',
    hote: 'a',
    nom: 'Ana',
    graine: 5,
    t: 0,
  }).salle;
  rejoindreSalle(s, 'b', 'Bo');
  rejoindreSalle(s, 'c', 'Cy');
  lancerSalle(s, 'a', 0);
  quitterSalle(s, 'a', 5);
  assertEqual([s.etat, s.tour], ['en-cours', 1], 'le tour de celui qui part passe');
  assertEqual(jouerSalle(s, 'a', { carte: 0 }, 6).ok, false, 'parti, il ne joue plus');
  quitterSalle(s, 'c', 7);
  assertEqual(s.etat, 'finie');
  assertEqual(
    s.resultat.joueurs.map((j) => j.issue),
    ['parti', 'fini', 'parti'],
  );
});

test("mini-jeux : avant de commencer, l'hôte qui part ferme la salle ; une salle oubliée ferme seule", () => {
  const s = nouvelleSalle({
    id: 'd',
    jeu: 'memo',
    mode: 'coop',
    niveau: 'facile',
    hote: 'a',
    nom: 'Ana',
    graine: 5,
    t: 0,
  }).salle;
  rejoindreSalle(s, 'b', 'Bo');
  quitterSalle(s, 'b', 1);
  assertEqual(s.joueurs.length, 1, 'un invité qui part en sort');
  quitterSalle(s, 'a', 2);
  assertEqual(s.etat, 'fermee');
  const s2 = nouvelleSalle({
    id: 'e',
    jeu: 'memo',
    mode: 'duel',
    niveau: 'facile',
    hote: 'a',
    nom: 'Ana',
    graine: 5,
    t: 0,
  }).salle;
  assertEqual(avancerSalle(s2, MJ.ATTENTE_MS), false);
  assertEqual(avancerSalle(s2, MJ.ATTENTE_MS + 1), true);
  assertEqual(s2.etat, 'fermee');
});

test('mini-jeux : ensemble, le temps écoulé finit la partie ; à temps, tous ont gagné', () => {
  const s = nouvelleSalle({
    id: 'c',
    jeu: 'memo',
    mode: 'coop',
    niveau: 'facile',
    hote: 'a',
    nom: 'Ana',
    graine: 5,
    t: 0,
  }).salle;
  rejoindreSalle(s, 'b', 'Bo');
  lancerSalle(s, 'a', 0);
  assertEqual(vueSalle(s).finA, MJ.MEMO.TEMPS_COOP.facile * 1000);
  avancerSalle(s, MJ.MEMO.TEMPS_COOP.facile * 1000 + 1);
  assertEqual([s.etat, s.resultat.reussi], ['finie', false]);
  assertEqual(
    s.resultat.joueurs.map((j) => j.issue),
    ['joue', 'joue'],
  );

  const s2 = nouvelleSalle({
    id: 'c2',
    jeu: 'memo',
    mode: 'coop',
    niveau: 'facile',
    hote: 'a',
    nom: 'Ana',
    graine: 5,
    t: 0,
  }).salle;
  rejoindreSalle(s2, 'b', 'Bo');
  lancerSalle(s2, 'a', 0);
  partieParfaite(s2, 'a', 0);
  assertEqual([s2.etat, s2.resultat.reussi], ['finie', true]);
  assertEqual(
    s2.resultat.joueurs.map((j) => j.issue),
    ['fini', 'fini'],
  );
});

test("mini-jeux : les gains selon le niveau et l'issue, plafonnés par jour et par joueur ; les records", () => {
  const state = createInitialState();
  state.day = 3; // (le défi du jour est au puzzle : les pièces ici sont celles des parties seules)
  const avant = state.pieces;
  const res = (issue, coups, ms) => ({
    reussi: true,
    ms,
    coups,
    joueurs: [{ compte: 'moi', nom: 'Ana', points: 50, paires: 6, issue }],
  });
  const r = finirMinijeu(state, { jeu: 'memo', niveau: 'expert', mode: 'solo', resultat: res('fini', 30, 90000) });
  assertEqual(
    r.gains.map(({ compte, nom, pieces }) => ({ compte, nom, pieces })),
    [{ compte: 'moi', nom: 'Ana', pieces: MJ.GAINS.expert.fini }],
  );
  assertEqual(state.pieces - avant, MJ.GAINS.expert.fini);
  assertEqual(recordMinijeu(state, 'moi', 'memo', 'expert'), { coups: 30, ms: 90000, points: 50 });
  // une moins bonne partie ne change pas le record, une meilleure le remplace
  finirMinijeu(state, { jeu: 'memo', niveau: 'expert', mode: 'solo', resultat: res('fini', 32, 60000) });
  assertEqual(recordMinijeu(state, 'moi', 'memo', 'expert').coups, 30);
  // (le plafond du jour est atteint : plus rien, ni pour ce joueur)
  assertEqual(resteDuJour(state, 'moi'), Math.max(0, MJ.PLAFOND_JOUR - 2 * MJ.GAINS.expert.fini));
  for (let k = 0; k < 5; k++)
    finirMinijeu(state, { jeu: 'memo', niveau: 'expert', mode: 'solo', resultat: res('fini', 28, 60000) });
  assertEqual(resteDuJour(state, 'moi'), 0);
  assertEqual(state.pieces - avant, MJ.PLAFOND_JOUR);
  assertEqual(recordMinijeu(state, 'moi', 'memo', 'expert').coups, 28);
  // un autre joueur a son propre plafond ; celui qui est parti ne gagne rien
  const r2 = finirMinijeu(state, {
    jeu: 'memo',
    niveau: 'facile',
    mode: 'duel',
    resultat: {
      reussi: true,
      ms: 1000,
      coups: 6,
      joueurs: [
        { compte: 'b', nom: 'Bo', points: 40, paires: 4, issue: 'fini' },
        { compte: 'c', nom: 'Cy', points: 20, paires: 2, issue: 'joue' },
        { compte: 'd', nom: 'Di', points: 0, paires: 0, issue: 'parti' },
      ],
    },
  });
  assertEqual(
    r2.gains.map((g) => g.pieces),
    [MJ.GAINS.facile.fini, MJ.GAINS.facile.joue],
  );
  assertEqual(recordMinijeu(state, 'b', 'memo', 'facile'), null, 'pas de record à plusieurs');
  // le lendemain, le plafond repart
  state.day += 1;
  assertEqual(resteDuJour(state, 'moi'), MJ.PLAFOND_JOUR);
});

test('mini-jeux : la commande minijeu.fin et ses contrôles', () => {
  const state = createInitialState();
  const ok = executerCommande(state, {
    id: 'mj-1',
    type: 'minijeu.fin',
    args: {
      jeu: 'memo',
      niveau: 'normal',
      mode: 'solo',
      resultat: {
        reussi: true,
        ms: 5000,
        coups: 10,
        joueurs: [{ compte: 'moi', nom: 'Ana', points: 100, paires: 10, issue: 'fini' }],
      },
    },
  });
  assert(ok.ok, ok.error);
  const refus = (args) => executerCommande(state, { id: `mj-${Math.random()}`, type: 'minijeu.fin', args }).ok;
  const bon = {
    reussi: true,
    ms: 1,
    coups: 1,
    joueurs: [{ compte: 'moi', nom: 'Ana', points: 1, paires: 1, issue: 'fini' }],
  };
  assertEqual(refus({ jeu: 'dames', niveau: 'normal', mode: 'solo', resultat: bon }), false);
  assertEqual(refus({ jeu: 'memo', niveau: 'enorme', mode: 'solo', resultat: bon }), false);
  assertEqual(refus({ jeu: 'memo', niveau: 'normal', mode: 'seul', resultat: bon }), false);
  assertEqual(refus({ jeu: 'memo', niveau: 'normal', mode: 'solo', resultat: { ...bon, joueurs: [] } }), false);
  assertEqual(
    refus({
      jeu: 'memo',
      niveau: 'normal',
      mode: 'solo',
      resultat: { ...bon, joueurs: [{ ...bon.joueurs[0], issue: 'triche' }] },
    }),
    false,
  );
  assertEqual(
    refus({
      jeu: 'memo',
      niveau: 'normal',
      mode: 'solo',
      resultat: { ...bon, joueurs: Array(5).fill(bon.joueurs[0]) },
    }),
    false,
  );
});

test("mini-jeux : la boîte de jeux se fabrique à l'atelier et ouvre sa fenêtre", () => {
  assert(DATA.OBJETS.meuble_boite_jeux, "l'objet");
  assert(MJ.MEUBLES.includes('meuble_boite_jeux'));
  const recette = Object.values(DATA.ATELIER.RECETTES || {}).find((r) => r.sortie && r.sortie.meuble_boite_jeux);
  assert(recette, 'sa recette');
  assert(DATA.ATELIER.BLOCS.meuble_boite_jeux, 'son bloc');
  assertEqual(DATA.ATELIER.BLOCS.meuble_boite_jeux.meuble, 'boite_jeux');
});
