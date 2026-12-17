/* Tests de la commande de la semaine du voilier (docs/jeu.md § 9.4 ; js/engine/commande-voilier.js).
   Lancer seul : node tests/run-tests.mjs commande-voilier */

import { awakeMsAtHour, comptoirDuPort, createNewGame, DATA, executerCommande } from '../../js/engine/index.js';
import { countSac } from '../../js/engine/inventory.js';
import { prixIle } from '../../js/engine/catalog.js';
import {
  commandeHebdo,
  deposerCommande,
  objetsDemandables,
  paiementHebdo,
  semaineDu,
  tirerCommandeHebdo,
  valeurHebdo,
} from '../../js/engine/commande-voilier.js';
import { reparerPort } from '../../js/engine/bac.js';
import { assert, assertEqual, fonderVillage, reach, setInv, test } from './aide.mjs';

const H = DATA.PORT.HEBDO;

// Une partie au port de niveau QUOTIDIEN, le jour `jour` à `h` h.
function auVoilier(seed = 'hebdo', jour = 1, h = 10) {
  const s = reach(createNewGame(seed), 'marche');
  fonderVillage(s);
  s.port.niveau = DATA.PORT.BAC.QUOTIDIEN;
  aller(s, jour, h);
  assert(comptoirDuPort(s), 'le port');
  return s;
}
function aller(s, jour, h = 10) {
  s.day = jour;
  s.awakeMs = awakeMsAtHour(h);
}
// Le sac rempli de tout ce que demande la commande `c`.
function remplir(s, c) {
  setInv(s, Object.fromEntries(c.lignes.map((l) => [l.objet, l.quantite])));
}

test('les semaines : le jour 1 est un lundi', () => {
  assertEqual(semaineDu(1), 1);
  assertEqual(semaineDu(7), 1);
  assertEqual(semaineDu(8), 2);
  assertEqual(semaineDu(15), 3);
});

test("pas de commande avant le port de niveau QUOTIDIEN ; avant 9 h, le voilier n'est pas venu", () => {
  const s = auVoilier('a', 1, 10);
  s.port.niveau = DATA.PORT.BAC.QUOTIDIEN - 1;
  assertEqual(commandeHebdo(s), null);
  const t = auVoilier('b', 1, 8);
  assertEqual(commandeHebdo(t), null, "le voilier n'a pas encore accosté");
  aller(t, 1, DATA.PORT.BAC.HEURES[0]);
  assert(commandeHebdo(t), 'il apporte la commande à son arrivée');
});

test('la commande : SORTES objets différents, que le joueur sait produire, de la valeur de son niveau', () => {
  const s = auVoilier();
  const c = commandeHebdo(s);
  assert(c.lignes.length >= H.SORTES[0] && c.lignes.length <= H.SORTES[1], `${c.lignes.length} objets`);
  assertEqual(new Set(c.lignes.map((l) => l.objet)).size, c.lignes.length, 'différents');
  const permis = objetsDemandables(s);
  for (const l of c.lignes) assert(permis.includes(l.objet), `${l.objet} demandable`);
  const v = paiementHebdo(c).valeur;
  const cible = valeurHebdo(s);
  assert(v > cible * 0.5 && v < cible * 1.6, `valeur ${v} pour ${cible}`);
  s.progression.niveau = 1;
  assertEqual(valeurHebdo(s), H.VALEUR[0], 'au niveau 1');
  s.progression.niveau = 10;
  assertEqual(valeurHebdo(s), H.VALEUR[1], 'au dernier niveau');
  // (le même tirage pour la même partie et la même semaine)
  assertEqual(JSON.stringify(tirerCommandeHebdo(s, 3, 15)), JSON.stringify(tirerCommandeHebdo(s, 3, 15)));
});

test("déposer depuis le sac : en plusieurs fois ; complète, elle est payée deux fois le prix de l'île, plus l'XP", () => {
  const s = auVoilier();
  const c = commandeHebdo(s);
  remplir(s, c);
  const [a, ...autres] = c.lignes;
  const r1 = executerCommande(s, { id: 'x1', type: 'port.hebdo', args: { objet: a.objet, quantite: 1 } });
  assert(r1.ok, r1.error);
  assertEqual(a.depose, 1);
  assertEqual(countSac(s, a.objet), a.quantite - 1, 'pris au sac');
  assertEqual(deposerCommande(s, a.objet, 1000).n, a.quantite - 1, 'pas plus que ce qui manque');
  assertEqual(deposerCommande(s, a.objet).ok, false, 'déjà tout');
  const pieces = s.pieces,
    xp = s.progression.xp;
  let r = null;
  for (const l of autres) r = deposerCommande(s, l.objet);
  assertEqual(r.faite, true, 'complète');
  const v = c.lignes.reduce((t, l) => t + l.quantite * prixIle(l.objet), 0);
  assertEqual(s.pieces - pieces, v * H.PAIEMENT, 'payée');
  assertEqual(s.progression.xp - xp, v * H.PAIEMENT + H.XP, "l'XP");
  assertEqual(s.port.bilanHebdo.honorees, 1);
  assertEqual(deposerCommande(s, a.objet).ok, false, 'honorée : plus rien');
});

test('pas finie au lundi suivant : manquée, la caisse rendue, une autre commande', () => {
  const s = auVoilier('m', 3);
  const c = commandeHebdo(s);
  remplir(s, c);
  const l = c.lignes[0];
  deposerCommande(s, l.objet, 2);
  assertEqual(countSac(s, l.objet), l.quantite - 2);
  aller(s, 7, 20);
  assertEqual(commandeHebdo(s).semaine, 1, 'dimanche : la même');
  aller(s, 8, 10);
  const d = commandeHebdo(s);
  assertEqual(d.semaine, 2, 'lundi : une nouvelle');
  assertEqual(countSac(s, l.objet), l.quantite, 'les objets déposés rendus');
  assertEqual(s.port.bilanHebdo.manquees, 1);
  assert(
    s.port.avis.some((x) => x.quoi === 'hebdo-manquee'),
    "l'avis",
  );
});

test('la sauvegarde garde la commande et son bilan', () => {
  const s = auVoilier();
  const c = commandeHebdo(s);
  remplir(s, c);
  deposerCommande(s, c.lignes[0].objet, 1);
  const p = reparerPort(JSON.parse(JSON.stringify(s.port)), s.day);
  assertEqual(p.hebdo.lignes[0].depose, 1);
  assertEqual(p.hebdo.lignes[0].lots.length > 0, true);
  assertEqual(p.hebdo.semaine, c.semaine);
});
