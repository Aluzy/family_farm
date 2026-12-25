// Les coffres des machines (docs/jeu.md § 4.3) : un coffre posé avant l'entonnoir d'une chaîne ou d'une botteleuse
// l'alimente, un coffre posé au bout de son convoyeur reçoit ce qui en sort ; le faucheur dépose ses fibres au coffre
// de la botteleuse, le villageois des bêtes porte la paille du coffre du bout à la mangeoire de l'Étable.
import {
  absenceParTranches,
  addItem,
  buildAtelier,
  chainesDeLaJournee,
  coffresDEntree,
  coffresDePaille,
  countItem,
  dansLeCoffre,
  DATA,
  deposerSonSac,
  diagnosticChaine,
  etatBotteleuse,
  etatChaine,
  farmStep,
  farmTerrain,
  feedLivestock,
  fibresDans,
  freshLot,
  mangeoireStock,
  morceauxDe,
  poserBloc,
  rangerAuCoffre,
  remplirMangeoire,
  strawStock,
  testFarmMap,
  testFillBatteries,
  testSetLevel,
  arriverVillageois,
  attribuer,
  avancerTaches,
  awakeMsAtHour,
  journeeDuVillage,
  testAddSheep,
  testBatir,
  testMaisonVillageois,
  executerCommande,
  objetsDuCoffre,
  deposerAuCoffre,
  toutDeposer,
  remplirMangeoireJoueur,
  poseStatus,
} from '../../js/engine/index.js';
import {
  assert,
  assertEqual,
  boite,
  fillCows,
  fillSheep,
  garden,
  partie,
  pature,
  poserPortEssai,
  runFor,
  setInv,
  setStraw,
  test,
  tireless,
} from './aide.mjs';

// Une ferme générée, l'Atelier construit, les chaînes débloquées, les batteries pleines.
function usine(graine) {
  const s = garden();
  tireless(s);
  testFarmMap(s, graine);
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok);
  testSetLevel(s, 10);
  testFillBatteries(s);
  return s;
}

// Une rangée d'herbe libre de `w` cases, sans bloc ni rien autour : la case de son début.
function rangee(s, w) {
  const T = farmTerrain(s),
    W = T.LARGEUR;
  for (let r = 5; r < T.HAUTEUR - 5; r++) {
    for (let c = 4; c < W - w - 4; c++) {
      let ok = true;
      for (let dr = -1; dr <= 1 && ok; dr++) {
        for (let dc = -1; dc <= w && ok; dc++) {
          const t = (r + dr) * W + c + dc;
          ok =
            T.LIGNES[r + dr][c + dc] === '#' &&
            !(s.blocs || {})[t] &&
            !s.potager.parcelles.some((p) => p.case === t) &&
            !(T.HERBES && T.HERBES[t]);
        }
      }
      if (ok) return r * W + c;
    }
  }
  return null;
}

// Pose `sortes` à la suite, depuis la case `t`.
function poser(s, t, sortes) {
  sortes.forEach((sorte, k) => {
    addItem(s, sorte, 1);
    const r = poserBloc(s, sorte, t + k);
    assert(r.ok, `poser ${sorte} : ${r.error}`);
  });
}

test("coffres des machines : le coffre avant l'entonnoir alimente la chaîne, celui du bout reçoit ses produits", () => {
  const s = usine('coffres-chaine');
  const t = rangee(s, 6);
  assert(t !== null, 'une rangée libre');
  poser(s, t, ['coffre', 'entonnoir', 'pressoir', 'convoyeur', 'coffre']);
  const c = etatChaine(s, t + 1);
  assertEqual([c.ok, c.entree, c.coffre, c.bout], [true, t, t + 4, t + 4], 'le coffre du bout ne bloque pas la chaîne');
  const d = diagnosticChaine(s, t + 2);
  assertEqual([d.ok, d.bout.coffre, d.etapes.some((e) => e.id === 'entree' && e.ok)], [true, true, true]);
  assertEqual(coffresDEntree(s), [{ case: t, items: ['graine_tournesol'] }]);
  // les graines rangées dans le coffre d'entrée : la chaîne les prend seule, l'huile va au coffre du bout
  setInv(s, {});
  assertEqual(rangerAuCoffre(s, t, 'graine_tournesol', 7), 7);
  runFor(s, 1);
  assertEqual(
    [!!s.chaines[t + 1].cycle, etatChaine(s, t + 1).enStock, dansLeCoffre(s, t, 'graine_tournesol')],
    [true, 3, 1],
    'une recette en cours, la suivante prête',
  );
  runFor(s, DATA.CHAINES.OUTILS.pressoir.secondes * 2 + 3);
  assertEqual(
    [dansLeCoffre(s, t + 4, 'huile'), morceauxDe(s, 'ferme').length, dansLeCoffre(s, t, 'graine_tournesol')],
    [2, 0, 0],
    'deux huiles rangées, rien au sol',
  );
  // la journée d'un monde en ligne : la même chose, sans courant ni carte
  rangerAuCoffre(s, t, 'graine_tournesol', 5);
  assertEqual(chainesDeLaJournee(s), 2);
  assertEqual(dansLeCoffre(s, t + 4, 'huile'), 4);
});

test("coffres des machines : la botteleuse prend ses fibres au coffre d'entrée, sa paille va au coffre du bout", () => {
  const s = usine('coffres-botteleuse');
  const t = rangee(s, 7);
  poser(s, t, ['coffre', 'entonnoir', 'botteleuse', 'convoyeur', 'convoyeur', 'coffre']);
  const b = etatBotteleuse(s, t + 2);
  assertEqual([b.ok, b.entree, b.coffre], [true, t, t + 5]);
  assertEqual(coffresDEntree(s), [{ case: t, items: ['fibre'] }]);
  assertEqual(coffresDePaille(s), [t + 5]);
  rangerAuCoffre(s, t, 'fibre', 25);
  runFor(s, 0.5);
  assertEqual(
    [fibresDans(s, t + 2), dansLeCoffre(s, t, 'fibre')],
    [10, 15],
    'la machine se remplit seule ; la carte sort sa botte',
  );
  // sans carte (la journée d'un monde en ligne) : les bottes sortent tout de suite, dans le coffre du bout
  chainesDeLaJournee(s);
  const P = DATA.BOTTELEUSE.PAILLE;
  assertEqual([dansLeCoffre(s, t + 5, 'paille'), fibresDans(s, t + 2), dansLeCoffre(s, t, 'fibre')], [2 * P, 5, 0]);
  assertEqual(morceauxDe(s, 'ferme').length, 0, 'rien au sol');
});

test('coffres des machines : le faucheur dépose ses fibres au coffre de la botteleuse, le reste ailleurs', () => {
  const s = usine('coffres-faucheur');
  const t = rangee(s, 7);
  poser(s, t, ['coffre', 'entonnoir', 'botteleuse', 'convoyeur', 'convoyeur', 'coffre']);
  const v = {
    id: 'v1',
    tache: 'fauchage',
    sac: { items: { fibre: [freshLot('fibre', 30)], bois: [freshLot('bois', 4)] } },
  };
  deposerSonSac(s, v, t + 6);
  // (le bois : aucun coffre de machine ne le prend, il tombe au sol, faute d'un autre coffre)
  assertEqual(
    [
      dansLeCoffre(s, t, 'fibre'),
      dansLeCoffre(s, t + 5, 'fibre'),
      countItem(s, 'bois'),
      morceauxDe(s, 'ferme').some((m) => m.item === 'bois'),
    ],
    [30, 0, 0, true],
  );
  assertEqual(Object.keys(v.sac.items), [], 'son sac est vide');
});

test("coffres des machines : la mangeoire de l'Étable, remplie depuis un coffre, est mangée d'abord", () => {
  const s = pature();
  fillSheep(s, 2);
  fillCows(s, 1);
  setStraw(s, 0);
  s.coffres = { ...(s.coffres || {}), 7: { items: {} } };
  assertEqual(rangerAuCoffre(s, 7, 'paille', 130), 130);
  const cap = DATA.PATURAGE.MANGEOIRE;
  assertEqual(remplirMangeoire(s, [7]), cap, "jusqu'à sa capacité");
  assertEqual([mangeoireStock(s), dansLeCoffre(s, 7, 'paille'), strawStock(s)], [cap, 130 - cap, 130]);
  const rap = feedLivestock(s);
  assertEqual([rap.moutonsNourris, rap.vachesNourries, rap.manque], [2, 1, 0]);
  const mange = rap.paille;
  assertEqual([mangeoireStock(s), dansLeCoffre(s, 7, 'paille')], [cap - mange, 130 - cap], "la mangeoire d'abord");
  // sans bêtes, il n'y porte rien
  s.paturage.moutons = [];
  s.paturage.vaches = [];
  assertEqual(remplirMangeoire(s, [7]), 0);
});

test('coffres des machines : le villageois des bêtes porte la paille du coffre du bout de la botteleuse à la mangeoire', () => {
  const s = partie(1);
  poserPortEssai(s);
  boite(s, { pain: 60 });
  assert(testMaisonVillageois(s).ok, 'la maison');
  const v = arriverVillageois(s, { direct: true }).villageois;
  testSetLevel(s, 10);
  {
    const r = testBatir(s, 'etable');
    assert(r.ok, r.error);
  }
  testAddSheep(s, 2);
  assert(attribuer(s, v.id, 'betes').ok, 'aux bêtes');
  // une botteleuse et son coffre du bout, sur une rangée libre devant le personnage
  const W = DATA.ILE.TAILLE,
    sortes = ['entonnoir', 'botteleuse', 'convoyeur', 'convoyeur', 'coffre'];
  for (const x of sortes) addItem(s, x, 1);
  let o = null;
  for (let k = 0; k < 400 && o === null; k++) {
    const t = s.monde.ici + (Math.floor(k / 20) - 10) * W + (k % 20) - 10;
    if ([0, 1, 2, 3, 4].every((d) => !(s.blocs || {})[t + d] && poseStatus(s, sortes[d], t + d).ok)) o = t;
  }
  assert(o !== null, 'une rangée libre');
  poser(s, o, sortes);
  assertEqual(coffresDePaille(s), [o + 4]);
  rangerAuCoffre(s, o + 4, 'paille', 30);
  const seg = (journeeDuVillage(s).get(v.id) || []).find((x) => x.etat === 'travail');
  s.awakeMs = awakeMsAtHour((seg.de + seg.a) / 2);
  avancerTaches(s);
  assertEqual([mangeoireStock(s), dansLeCoffre(s, o + 4, 'paille')], [30, 0], 'la paille est dans la mangeoire');
});

test('coffres des machines : le joueur remplit la mangeoire avec la paille de son sac (etable.mangeoire)', () => {
  const s = pature();
  fillSheep(s, 1);
  setStraw(s, 130);
  const cap = DATA.PATURAGE.MANGEOIRE;
  const r = executerCommande(s, { type: 'etable.mangeoire', args: {} });
  assertEqual([r.ok, r.versees, mangeoireStock(s), strawStock(s)], [true, cap, cap, 130]);
  assertEqual(executerCommande(s, { type: 'etable.mangeoire', args: {} }).error, 'La mangeoire est pleine.');
  s.paturage.mangeoire = 0;
  setStraw(s, 0);
  assertEqual(
    remplirMangeoireJoueur(s).error,
    "Il te faut de la paille : fauche l'herbe haute et bottelle ses fibres.",
  );
});

test('coffres des machines : celui du début ne prend que les ingrédients, celui du bout que le produit', () => {
  const s = usine('coffres-filtre');
  const t = rangee(s, 6);
  poser(s, t, ['coffre', 'entonnoir', 'pressoir', 'convoyeur', 'coffre']);
  assertEqual([[...objetsDuCoffre(s, t)], [...objetsDuCoffre(s, t + 4)]], [['graine_tournesol'], ['huile']]);
  setInv(s, { graine_tournesol: 5, bois: 4, huile: 2 });
  // le joueur
  assertEqual(
    deposerAuCoffre(s, t, 'bois', 4).error,
    "Ce coffre est celui d'une machine : il ne prend que graines de tournesol.",
  );
  assert(deposerAuCoffre(s, t, 'graine_tournesol', 2).ok, 'les graines au début');
  assertEqual(deposerAuCoffre(s, t + 4, 'graine_tournesol', 1).ok, false, 'pas au bout');
  assert(deposerAuCoffre(s, t + 4, 'huile', 2).ok, "l'huile au bout");
  const r = toutDeposer(s, t);
  assertEqual([r.ok, r.items], [true, { graine_tournesol: 3 }], 'tout déposer : les graines seulement');
  assertEqual(countItem(s, 'bois'), 4, 'le bois reste au sac');
  // un villageois : ce que la machine ne prend pas va à un autre coffre (ou au sol), jamais à elle
  const v = { id: 'v1', tache: 'bois', sac: { items: { bois: [freshLot('bois', 6)] } } };
  deposerSonSac(s, v, t + 2);
  assertEqual([dansLeCoffre(s, t, 'bois'), dansLeCoffre(s, t + 4, 'bois')], [0, 0]);
  // la botteleuse : des fibres au début, de la paille au bout
  const b = rangee(s, 7);
  poser(s, b, ['coffre', 'entonnoir', 'botteleuse', 'convoyeur', 'convoyeur', 'coffre']);
  assertEqual([[...objetsDuCoffre(s, b)], [...objetsDuCoffre(s, b + 5)]], [['fibre'], ['paille']]);
  // un coffre ailleurs prend tout
  const k = rangee(s, 3);
  poser(s, k + 1, ['coffre']);
  assertEqual(objetsDuCoffre(s, k + 1), null);
});

test('coffres des machines : pendant une absence, un objet pris ou livré fait rejouer ce qui suit l’horloge', () => {
  const s = usine('coffres-absence');
  const t = rangee(s, 6);
  poser(s, t, ['coffre', 'entonnoir', 'pressoir', 'convoyeur', 'coffre']);
  setInv(s, {});
  rangerAuCoffre(s, t, 'graine_tournesol', 7);
  // (l'heure arrêtée : au repos, sauf aux pas où la chaîne prend au coffre ou livre)
  const p = JSON.parse(JSON.stringify(s)),
    repos = { calme: false },
    pas = () => farmStep(p, 200, { eveilMax: p.awakeMs, repos });
  const graines = () => dansLeCoffre(p, t, 'graine_tournesol');
  pas();
  pas();
  assertEqual(graines(), 1, 'une recette en cours, la suivante prête');
  for (let k = 0; k < 5; k++) pas();
  assert(repos.calme, 'au repos pendant que la presse tourne');
  // (une plante arrivée à terme : regardée seulement si ce qui suit l'horloge est rejoué)
  const plante = p.potager.parcelles[0];
  Object.assign(plante, { culture: 'carotte', stade: 0, arrose: true, arroseH: -1000 });
  pas();
  assertEqual(plante.stade, 0, 'rien de rejoué');
  for (let k = 0; k < 600 && graines(); k++) pas();
  assertEqual(graines(), 0, 'la dernière graine prise au coffre');
  assert(plante.stade > 0, 'ce qui suit l’horloge rejoué');
  // la même partie qu'en rejouant tout à chaque pas
  const jouer = (o) => {
    const q = JSON.parse(JSON.stringify(s)),
      a = absenceParTranches(q, 3600, o);
    a.avancer();
    return [dansLeCoffre(q, t + 4, 'huile'), JSON.stringify(a.bilan()), JSON.stringify(q)];
  };
  const vite = jouer(),
    tout = jouer({ sansRepos: true });
  assertEqual(vite[0], 2, 'deux huiles rangées');
  assert(vite[1] === tout[1] && vite[2] === tout[2], 'octet pour octet');
});
