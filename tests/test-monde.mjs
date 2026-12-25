// Tests du monde partagé (E-1 : worker/src/monde.mjs). La base SQLite du Durable Object est simulée par
// node:sqlite ; le moteur est celui du jeu. Les huit cas obligatoires de l'axe E (la vision) :
//   deux joueurs posent sur la même case ; déconnexion pendant une commande ; reconnexion avec des
//   événements manquants ; retrait d'autorisation en cours de session ; tentatives de duplication ; deux
//   récoltes concurrentes ; propriétaire absent ; changement de version du jeu.
// Et : le Durable Object qui se réveille refait la même partie (instantané + journal).
// Lancer seul : node tests/test-monde.mjs (ou node tests/run-tests.mjs monde).

import { test as nodeTest } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { addItem, allDevices, countItem, createNewGame, DATA, empreintePartie, executerCommande, farmTerrain, findPlot, GAME_VERSION, buildAtelier, morceauxDe, poserBloc, ramassables, testFillBatteries, testSetLevel, poseStatus, refusDuRole, roleDemande, runNight, sensible, testBatir, testFarmMap, testFermeConstruite } from '../js/engine/index.js';
import { clockHours, dureeDuPas, gestesDuCompte, nightActive, pasDe } from '../js/engine/index.js';
import { caseVue, STATE_VERSION, toutVoir } from '../js/engine/index.js';
import { arriverVillageois, attribuer, donnerOutil, testMaisonVillageois, villageoisDe } from '../js/engine/index.js';
import { curseurPeche } from '../js/engine/index.js';
import { atelier, construireFrigo, remplir, fillSheep, garden, partie, pature, plantRipe, reach, setInv, setStraw, tireless } from './engine/aide.mjs';
import { ACTEUR_MONDE, AVANT_ILE, COMMANDES_MONDE, elaguer, etatDesLits, Monde, MONDE, MondeRegistre, SAUVEGARDES, SauvegardesMonde, traiterMessage } from '../worker/src/monde.mjs';

const test = (name, fn) => nodeTest(name, () => fn());
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion fausse'); }
function eq(a, b, msg) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${msg || 'différent'} : ${x} ≠ ${y}`); }

function baseSql() {
  const db = new DatabaseSync(':memory:');
  return { db, exec(q, ...v) { const rows = db.prepare(q).all(...v); return { toArray: () => rows }; } };
}

const A = 'c-proprio', B = 'c-ami';
let n = 0;
const id = () => `cmd-${++n}-xyz`;

// Une partie locale à mettre en ligne : le foyer bâti, des murs en main, une carotte mûre.
function partieLocale() {
  const s = partie();
  addItem(s, DATA.ATELIER.BLOCS.mur_pierre.objet, 60);
  addItem(s, DATA.ATELIER.BLOCS.plancher.objet, 5);
  plantRipe(s, 'potager-1', 'carotte');
  remplir(s);          // (E-5 : un arrosoir plein pour arroser)
  return s;
}
// Des cases où un mur se pose.
function casesLibres(s, k) {
  const out = [];
  for (let t = 0; t < 644 * 400 && out.length < k; t += 7) if (poseStatus(s, 'mur_pierre', t).ok) out.push(t);
  return out;
}
function monde() {
  const sql = baseSql();
  const r = new MondeRegistre(sql);
  const s = partieLocale();
  const c = r.creer({ proprietaire: A, nom: 'Alex', partie: { v: s.version, t: 0, s: JSON.parse(JSON.stringify(s)) }, titre: 'La ferme' });
  assert(c.ok, c.erreur);
  r.ajouterMembre(B, 'Sam', 'batisseur');
  return { r, sql, s };
}
const poser = (t, cid = id()) => ({ id: cid, type: 'bloc.poser', args: { sorte: 'mur_pierre', case: t } });
// (E-5 : la nuit d'un coup, nuit.partagee, que le monde jouait quand tous étaient couchés ; depuis la bascule, I9h, un
// monde fait défiler sa nuit dans ses pas : le moteur la garde pour rejouer le journal d'un monde d'avant à son réveil)
const nuitPartagee = (r) => { const t = r.maintenant(); return r.jouer(ACTEUR_MONDE, { id: `nuit-${r.rev + 1}-${t.toString(36)}`, type: 'nuit.partagee', args: {} }, t); };

test('monde : créé par la copie d\'une partie (F.4) ; la partie locale n\'est pas touchée ; la nuit n\'y est pas encore', () => {
  const { r, s } = monde();
  const avant = empreintePartie(s);
  eq([r.rev, r.fiche().titre, r.fiche().membres.map((m) => m.role)], [0, 'La ferme', ['proprietaire', 'batisseur']]);
  assert(empreintePartie(s) === avant, 'la partie locale reste intacte');
  assert(!COMMANDES_MONDE.has('nuit.dormir') && COMMANDES_MONDE.has('bloc.poser') && COMMANDES_MONDE.has('potager.recolter'));
  eq(r.creer({ proprietaire: A, partie: s }).ok, false, 'une seule fois');
});

test('une ferme d\'avant l\'île : ne se met plus en ligne ; mise en ligne avant la bascule, elle ne s\'ouvre plus (le propriétaire, l\'invité : chacun son mot), sa fiche le dit, on n\'y invite personne', async () => {
  const ferme = partieLocale();
  delete ferme.ile;
  const r0 = new MondeRegistre(baseSql());
  const c0 = r0.creer({ proprietaire: A, partie: { v: ferme.version, t: 0, s: JSON.parse(JSON.stringify(ferme)) } });
  eq([c0.ok, c0.erreur], [false, AVANT_ILE.COPIE], 'pas de mise en ligne');
  // (un monde d'avant la bascule : une île créée, puis sa partie remplacée par une ferme d'avant)
  const sql = baseSql(), sockets = [];
  const ctx = { storage: { sql }, id: { toString: () => 'abc' }, getWebSockets: (tag) => sockets.filter((w) => !tag || w.c === tag), getTags: (w) => [w.c], waitUntil: (p) => p };
  const d = new Monde(ctx, {});
  const req = (chemin, compte, corps) => d.fetch(new Request('https://monde/monde/' + chemin, { method: corps ? 'POST' : 'GET', headers: { 'X-Compte': compte, 'X-Nom': 'X', 'Content-Type': 'application/json' }, body: corps ? JSON.stringify(corps) : undefined })).then(async (x) => ({ statut: x.status, ...(await x.json()) }));
  assert((await req('creer', A, { partie: { v: partieLocale().version, t: 0, s: partieLocale() } })).ok);
  d.registre.ajouterMembre(B, 'Sam');
  eq((await req('fiche', A)).ile, true, 'une île');
  const ancienne = JSON.parse(JSON.stringify(d.registre.charger()));
  delete ancienne.ile;
  sql.exec('UPDATE instantane SET json = ?', JSON.stringify(ancienne));
  d.registre.partie = null;
  eq((await req('fiche', A)).ile, false, 'une ferme d\'avant l\'île');
  const [pa, pb] = [d.registre.accueil(A, { version: GAME_VERSION, format: STATE_VERSION }), d.registre.accueil(B, { version: GAME_VERSION, format: STATE_VERSION })];
  eq([pa.ok, pa.raison, pa.erreur, pb.ok, pb.erreur], [false, 'avant-ile', AVANT_ILE.PROPRIETAIRE, false, AVANT_ILE.INVITE], 'elle ne s\'ouvre plus');
  const inv = await req('inviter', A, { role: 'batisseur' });
  eq([inv.statut, inv.erreur], [403, AVANT_ILE.INVITER], 'on n\'y invite personne');
  // (le propriétaire la remplace par son île : elle s'ouvre de nouveau)
  assert(d.registre.remplacer(A, { v: partieLocale().version, t: 0, s: partieLocale() }).ok);
  eq([(await req('fiche', A)).ile, d.registre.accueil(B, { version: GAME_VERSION, format: STATE_VERSION }).ok], [true, true], 'remplacée par une île');
});

test('la copie d\'une île en ligne garde son brouillard : le cercle de vue autour du point d\'apparition, pas l\'île entière (C17 : sa ferme est toute la carte)', () => {
  const s = createNewGame('29', { nom: 'Île' });
  toutVoir(s);   // (le propriétaire a tout vu en solo : son brouillard reste dans son navigateur)
  const t = elaguer(JSON.parse(JSON.stringify(s)));
  const W = farmTerrain(t).LARGEUR, ici = t.monde.ici;
  assert(caseVue(t, ici) && !caseVue(t, ici + 40 * W) && !caseVue(t, 0), 'autour du point d\'apparition seulement');
});

test('axe E 1 : deux joueurs posent sur la même case : le premier arrivé l\'a, le second est refusé par le moteur', () => {
  const { r } = monde();
  const [t] = casesLibres(r.charger(), 1);
  // (au même instant : l'un un mur, l'autre un plancher ; l'ordre d'arrivée au monde décide)
  const a = r.commande(A, poser(t)), b = r.commande(B, { id: id(), type: 'bloc.poser', args: { sorte: 'plancher', case: t } });
  eq([a.ok, a.rev, b.ok], [true, 1, false]);
  assert(/pas sous un mur/i.test(b.erreur), b.erreur);
  eq(r.rev, 1, 'rien d\'autre au journal');
});

test('axe E 2 et 5 : une commande renvoyée (déconnexion, double envoi) n\'est jouée qu\'une fois ; un id pris par un autre est refusé', () => {
  const { r } = monde();
  const [t] = casesLibres(r.charger(), 1);
  const avant = countItem(r.charger(), DATA.ATELIER.BLOCS.mur_pierre.objet);
  const c = poser(t, 'cmd-renvoyee-1');
  const a1 = r.commande(A, c), a2 = r.commande(A, c), a3 = r.commande(A, { ...c, args: { sorte: 'mur_pierre', case: t + 1 } });
  eq([a1.ok, a1.rev, a2.ok, a2.rev, a2.doublon, a3.doublon], [true, 1, true, 1, true, true], 'le même accusé, rien de rejoué');
  eq(countItem(r.charger(), DATA.ATELIER.BLOCS.mur_pierre.objet), avant - 1, 'un seul mur pris');
  eq(r.commande(B, c).ok, false, 'l\'id d\'un autre');
  eq(r.commande(A, { type: 'bloc.poser', args: c.args }).ok, false, 'sans id : refusée');
});

test('axe E 4 : un membre révoqué en cours de session : ses commandes refusées, son accueil aussi, sa connexion fermée', () => {
  const { r } = monde();
  const [t1, t2] = casesLibres(r.charger(), 2);
  assert(r.commande(B, poser(t1)).ok);
  eq(r.revoquer(B).ok, true);
  eq(r.commande(B, poser(t2)).ok, false);
  eq(r.accueil(B, { version: GAME_VERSION, format: STATE_VERSION }).raison, 'membre');
  eq(r.revoquer(A).ok, false, 'le propriétaire ne se révoque pas');
  // (le Durable Object : la diffusion ferme la connexion de qui n'est plus membre)
  const fermees = [], recus = { [A]: [], [B]: [] };
  const ws = (c) => ({ c, send: (m) => recus[c].push(JSON.parse(m)), close: (code) => fermees.push([c, code]) });
  const sockets = [ws(A), ws(B)];
  const d = Object.create(Monde.prototype);
  Object.assign(d, { registre: r, ctx: { getWebSockets: () => sockets, getTags: (w) => [w.c] } });
  d.diffuser({ t: 'evt', rev: 9 });
  eq([fermees, recus[A].length, recus[B].length], [[[B, 4003]], 1, 0]);
});

test('axe E 6 : deux récoltes concurrentes de la même parcelle : une seule réussit, la récolte n\'est donnée qu\'une fois', () => {
  const { r } = monde();
  const s = r.charger(), avant = countItem(s, 'carotte');
  const a = r.commande(A, { id: id(), type: 'potager.recolter', args: { parcelle: 'potager-1' } });
  const b = r.commande(B, { id: id(), type: 'potager.recolter', args: { parcelle: 'potager-1' } });
  eq([a.ok, b.ok], [true, false]);
  assert(countItem(s, 'carotte') > avant && findPlot(s, 'potager-1').culture === null, 'récoltée une fois (F.1 : dans le coffre commun)');
});

test('axe E 8 : un jeu d\'une autre version est refusé à l\'accueil (« recharge la page »)', () => {
  const { r } = monde();
  const a = r.accueil(A, { version: '0.0.1' });
  eq([a.ok, a.raison], [false, 'version']);
  assert(/recharge la page/.test(a.erreur));
  eq(r.accueil('c-inconnu', { version: GAME_VERSION, format: STATE_VERSION }).raison, 'membre');
});

test('monde : les routes du Worker : mettre sa ferme en ligne, la retrouver dans ses mondes, sa fiche ; refusé sans session ou sans être membre', async () => {
  const W = (await import('../worker/src/index.js')).default;
  const { Comptes } = await import('../worker/src/comptes.mjs');
  const comptes = new Comptes({ storage: { sql: baseSql() } }, {});
  const mondes = new Map();
  const env = {
    COMPTES: { idFromName: (x) => x, get: () => ({ fetch: (req) => comptes.fetch(req) }) },
    MONDES: { idFromName: (x) => x, get: (x) => { if (!mondes.has(x)) mondes.set(x, new Monde({ storage: { sql: baseSql() } }, {})); return { fetch: (req) => mondes.get(x).fetch(req) }; } },
  };
  // un compte connecté (le lien demandé puis suivi, directement au registre des comptes)
  const l = await comptes.registre.demanderLien('alex@exemple.fr');
  const { session } = await comptes.registre.connecter(l.jeton);
  const ORIGINE = 'https://aluzy.github.io';
  const req = (chemin, { methode = 'GET', corps, sess = session } = {}) => new Request('https://w.example' + chemin, {
    method: methode, headers: { Origin: ORIGINE, 'Content-Type': 'application/json', ...(sess ? { Authorization: `Bearer ${sess}` } : {}) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const s = partieLocale();
  eq((await W.fetch(req('/mondes', { methode: 'POST', corps: { partie: s }, sess: '' }), env)).status, 401, 'sans session');
  const cree = await (await W.fetch(req('/mondes', { methode: 'POST', corps: { partie: { v: s.version, t: 0, s }, titre: 'Chez Alex' } }), env)).json();
  assert(cree.ok && /^m-/.test(cree.monde), JSON.stringify(cree));
  const liste = await (await W.fetch(req('/mondes'), env)).json();
  eq(liste.mondes.map((m) => [m.monde, m.titre, m.role]), [[cree.monde, 'Chez Alex', 'proprietaire']]);
  const fiche = await (await W.fetch(req(`/mondes/${cree.monde}/fiche`), env)).json();
  eq([fiche.ok, fiche.titre, fiche.rev, fiche.membres.length], [true, 'Chez Alex', 0, 1]);
  // un autre compte : pas membre
  const l2 = await comptes.registre.demanderLien('sam@exemple.fr');
  const autre = await comptes.registre.connecter(l2.jeton);
  eq((await W.fetch(req(`/mondes/${cree.monde}/fiche`, { sess: autre.session }), env)).status, 403, 'pas membre');
  eq((await W.fetch(req('/mondes/pas-un-id/fiche'), env)).status, 404);
  eq((await W.fetch(req('/mondes'), {})).status, 503, 'sans Durable Objects : pas encore ouvert');
  eq((await W.fetch(req(`/mondes/${cree.monde}/ws`), env)).status, 426, 'la connexion : une WebSocket attendue');
});

/* ---------- E-3 : inviter, rejoindre, retirer ---------- */

test('E-3 : le propriétaire invite ; le lien ne sert qu\'une fois, à un seul compte ; un lien expiré est refusé', async () => {
  const sql = baseSql(), horloge = { t: Date.UTC(2026, 10, 5) };
  const r = new MondeRegistre(sql, () => horloge.t);
  const s = partieLocale();
  r.creer({ proprietaire: A, partie: s });
  eq((await r.inviter(B)).statut, 403, 'un autre que le propriétaire n\'invite pas');
  const inv = await r.inviter(A);
  assert(inv.ok && /^[A-Za-z0-9_-]{32}$/.test(inv.secret));
  const j = await r.rejoindre(B, 'Sam', inv.secret);
  eq([j.ok, j.role, r.membre(B).role], [true, 'batisseur', 'batisseur']);
  eq((await r.rejoindre(B, 'Sam', inv.secret)).ok, true, 'le même compte, de nouveau : toujours membre');
  eq((await r.rejoindre('c-troisieme', 'Lou', inv.secret)).statut, 410, 'déjà servi');
  const vieux = await r.inviter(A);
  horloge.t += (MONDE.INVITATION_JOURS + 1) * 24 * 3600 * 1000;
  eq((await r.rejoindre('c-troisieme', 'Lou', vieux.secret)).statut, 410, 'expiré');
  eq((await r.rejoindre('c-troisieme', 'Lou', 'pas-un-secret')).statut, 400);
  assert(!sql.db.prepare('SELECT * FROM invitations').all().some((x) => JSON.stringify(x).includes(inv.secret)), 'seulement l\'empreinte du secret');
});

test('E-3 : retirer un membre ferme sa connexion ouverte tout de suite ; il ne revient pas par un ancien lien', async () => {
  const sql = baseSql();
  const fermees = [];
  const sockets = [{ c: A, close: () => fermees.push(A), send() {} }, { c: B, close: (code) => fermees.push([B, code]), send() {} }];
  const ctx = { storage: { sql }, getWebSockets: (tag) => sockets.filter((w) => !tag || w.c === tag), getTags: (w) => [w.c] };
  const d = new Monde(ctx, {});
  d.registre.creer({ proprietaire: A, partie: partieLocale() });
  const inv = await d.registre.inviter(A);
  const appel = async (chemin, compte, corps) => (await d.fetch(new Request(`https://monde/monde/${chemin}`, { method: 'POST', headers: { 'X-Compte': compte, 'X-Nom': 'x', 'Content-Type': 'application/json' }, body: JSON.stringify(corps) }))).json();
  eq((await appel('rejoindre', B, { secret: inv.secret })).ok, true);
  eq((await appel('retirer', B, { compte: A })).ok, false, 'un bâtisseur ne retire personne');
  eq((await appel('retirer', A, { compte: B })).ok, true);
  eq(fermees, [[B, 4003]], 'la connexion de B fermée, pas celle de A');
  eq(d.registre.membre(B), null);
  const inv2 = await d.registre.inviter(A);
  eq((await appel('rejoindre', B, { secret: inv2.secret })).ok, false, 'retiré : un nouveau lien ne le fait pas revenir');
});

test('E-3 : les routes du Worker : créer un lien, le suivre (le monde dans la liste de l\'ami), retirer l\'ami (plus dans sa liste)', async () => {
  const W = (await import('../worker/src/index.js')).default;
  const { Comptes } = await import('../worker/src/comptes.mjs');
  const comptes = new Comptes({ storage: { sql: baseSql() } }, {});
  const mondes = new Map();
  const env = {
    COMPTES: { idFromName: (x) => x, get: () => ({ fetch: (q) => comptes.fetch(q) }) },
    MONDES: { idFromName: (x) => x, get: (x) => { if (!mondes.has(x)) mondes.set(x, new Monde({ storage: { sql: baseSql() }, getWebSockets: () => [], getTags: () => [] }, {})); return { fetch: (q) => mondes.get(x).fetch(q) }; } },
  };
  const connecte = async (email) => { const l = await comptes.registre.demanderLien(email); return comptes.registre.connecter(l.jeton); };
  const a = await connecte('alex@exemple.fr'), b = await connecte('sam@exemple.fr');
  const req = (chemin, sess, corps) => new Request('https://w.example' + chemin, { method: corps === undefined ? 'GET' : 'POST', headers: { Origin: 'https://aluzy.github.io', 'Content-Type': 'application/json', Authorization: `Bearer ${sess}` }, body: corps === undefined ? undefined : JSON.stringify(corps) });
  const j = async (q) => (await W.fetch(q, env)).json();
  const s = partieLocale();
  const m = await j(req('/mondes', a.session, { partie: s, titre: 'Chez Alex' }));
  eq((await j(req(`/mondes/${m.monde}/invitations`, b.session, {}))).ok, false, 'pas membre : pas de lien');
  const inv = await j(req(`/mondes/${m.monde}/invitations`, a.session, {}));
  assert(inv.ok && inv.lien.includes(`#invitation=${m.monde}.`), JSON.stringify(inv));
  const rj = await j(req('/rejoindre', b.session, { code: inv.code }));
  eq([rj.ok, rj.monde, rj.titre], [true, m.monde, 'Chez Alex']);
  eq((await j(req('/mondes', b.session))).mondes.map((x) => [x.monde, x.role]), [[m.monde, 'batisseur']], 'dans la liste de l\'ami');
  eq((await j(req(`/mondes/${m.monde}/fiche`, b.session))).membres.length, 2);
  eq((await j(req('/rejoindre', b.session, { code: 'n-importe-quoi' }))).ok, false);
  const ret = await j(req(`/mondes/${m.monde}/retirer`, a.session, { compte: b.compte.id }));
  eq(ret.ok, true);
  eq((await j(req('/mondes', b.session))).mondes, [], 'plus dans sa liste');
  eq((await W.fetch(req(`/mondes/${m.monde}/fiche`, b.session), env)).status, 403, 'plus membre');
});

/* ---------- E-4 : la présence ---------- */

test('E-4 : une position est relayée aux autres membres (pas à soi), 5 par seconde au plus, jamais écrite ; le départ est dit', () => {
  const sql = baseSql(), horloge = { t: 1000 };
  const r = new MondeRegistre(sql, () => horloge.t);
  r.creer({ proprietaire: A, partie: partieLocale() });
  r.ajouterMembre(B, 'Sam');
  const tables = () => JSON.stringify(['meta', 'instantane', 'journal', 'membres', 'invitations'].map((t) => sql.db.prepare(`SELECT * FROM ${t}`).all()));
  const avant = tables(), soi = [], autres = [];
  const pos = (compte, x, y) => traiterMessage(r, compte, JSON.stringify({ t: 'pos', x, y }), (m) => soi.push(m), () => {}, (m) => autres.push(m));
  pos(B, 100.4, 200.6);
  eq(autres, [{ t: 'pos', acteur: B, nom: 'Sam', x: 100, y: 201, h: 0, img: '', flip: false }]);
  pos(B, 110, 210);
  eq(autres.length, 1, 'trop tôt : ignorée');
  horloge.t += MONDE.POS_MS;
  pos(B, 120, 220);
  eq(autres.length, 2);
  // son personnage : son image, son sens, sa hauteur, son allure ; une image au nom bizarre, une allure trop grosse : laissées
  horloge.t += MONDE.POS_MS;
  traiterMessage(r, B, JSON.stringify({ t: 'pos', x: 1, y: 2, h: 14, img: 'marche_cote_2', flip: true, look: { perso: 7 } }), () => {}, () => {}, (m) => autres.push(m));
  eq(autres[2], { t: 'pos', acteur: B, nom: 'Sam', x: 1, y: 2, h: 14, img: 'marche_cote_2', flip: true, look: { perso: 7 } });
  horloge.t += MONDE.POS_MS;
  traiterMessage(r, B, JSON.stringify({ t: 'pos', x: 1, y: 2, img: '<b>x</b>', look: { a: 'x'.repeat(2000) } }), () => {}, () => {}, (m) => autres.push(m));
  eq([autres[3].img, 'look' in autres[3]], ['', false]);
  autres.length = 2;
  // le nom montré : redit à la connexion (le prénom de son personnage)
  eq([r.renommer(B, 'Zoé'), r.renommer(B, 'Zoé'), r.membre(B).nom], [true, false, 'Zoé']);
  r.renommer(B, 'Sam');
  horloge.t += 1000;
  pos(B, 'abc', 3); pos(B, 1e9, 3); pos('c-inconnu', 5, 5);
  eq([autres.length, soi.length], [2, 0], 'invalide ou pas membre : ignorée ; rien à soi');
  eq(tables(), avant, 'rien d\'écrit');
  // le départ : son dernier onglet fermé
  const fermes = [], msgs = [];
  const ws = (c) => ({ c, send: (m) => msgs.push([c, JSON.parse(m)]), close: () => fermes.push(c) });
  const sockets = [ws(A), ws(B)];
  const d = Object.create(Monde.prototype);
  Object.assign(d, { registre: r, ctx: { getWebSockets: (tag) => sockets.filter((w) => !tag || w.c === tag), getTags: (w) => [w.c] } });
  sockets.splice(1, 1);   // (la connexion de B s'est fermée)
  d.webSocketClose(ws(B), 1000);
  eq(msgs[0], [A, { t: 'parti', acteur: B }], 'A apprend que B est parti');
});

/* ---------- E-5 : le potager et la nuit partagée ---------- */

test('E-5 : les lits : la nuit vient quand tous les comptes connectés sont couchés (un compte, plusieurs onglets)', () => {
  eq(etatDesLits([]), { connectes: 0, couches: [], nuit: false });
  eq(etatDesLits([{ compte: A, couche: true }, { compte: B, couche: false }]), { connectes: 2, couches: [A], nuit: false });
  eq(etatDesLits([{ compte: A, couche: true }, { compte: B, couche: true }, { compte: B, couche: false }]).nuit, true, 'B couché dans un de ses onglets');
});

test('E-5 : le potager se joue en ligne ; la nuit ne se demande pas, le monde la joue : les plantes poussent, le jour change, le journal se rejoue', () => {
  const { r, sql } = monde();
  const s0 = r.charger();
  assert(COMMANDES_MONDE.has('potager.labourer') && COMMANDES_MONDE.has('potager.toutRecolter') && !COMMANDES_MONDE.has('nuit.partagee'));
  const avantCarottes = countItem(s0, 'carotte');
  const rec = r.commande(B, { id: id(), type: 'potager.recolter', args: { parcelle: 'potager-1', direct: true } });
  assert(rec.ok, rec.erreur);
  assert(countItem(r.charger(), 'carotte') > avantCarottes, 'la récolte va droit au coffre commun');
  // semer et arroser la parcelle vide, au nom de l'ami
  const graine = Object.keys(DATA.CULTURES).find((c) => r.charger() && executerCommande(JSON.parse(JSON.stringify(r.charger())), { type: 'potager.planter', args: { parcelle: 'potager-1', culture: c } }).ok);
  assert(graine, 'une graine à semer');
  for (const c of [{ type: 'potager.planter', args: { parcelle: 'potager-1', culture: graine } }, { type: 'potager.arroser', args: { parcelle: 'potager-1' } }]) {
    const x = r.commande(B, { id: id(), ...c });
    assert(x.ok, `${c.type} : ${x.erreur}`);
  }
  eq(r.commande(A, { id: id(), type: 'nuit.partagee', args: {} }).ok, false, 'un joueur ne demande pas la nuit');
  const jour = r.charger().day, stade = findPlot(r.charger(), 'potager-1').stade;
  const n = nuitPartagee(r);
  assert(n.ok, n.erreur);
  eq([n.evt.acteur, n.evt.cmd.type, r.charger().day], [ACTEUR_MONDE, 'nuit.partagee', jour + 1]);
  assert(findPlot(r.charger(), 'potager-1').stade > stade, 'la plante arrosée a poussé');
  // (le Durable Object réveillé rejoue le journal, la nuit comprise : la même partie)
  const r2 = new MondeRegistre(sql);
  eq(empreintePartie(r2.charger()), empreintePartie(r.charger()));
});

/* ---------- E-6 : les bêtes ---------- */

test('E-6 : les bêtes en ligne : le monde ne ramasse pas (les tas entrent au coffre à sa création) ; nourrir, tondre, la nuit : tout va droit au coffre ; le journal se rejoue', () => {
  const s = pature();
  assert(testBatir(reach(s, 'poulailler'), 'poulailler').ok, 'le Poulailler');
  s.poulailler.poules = 2;
  addItem(s, 'ble', 10);
  fillSheep(s, 1);
  setStraw(s, 10);
  s.paturage.moutons[0].laine = DATA.ANIMAUX.mouton.joursLaine;
  s.ramassage = true;
  s.aRamasser = { poulailler: { lieu: 'poulailler', ref: null, items: { oeuf: 3 } } };
  const sql = baseSql(), r = new MondeRegistre(sql);
  assert(r.creer({ proprietaire: A, partie: { v: s.version, t: 0, s: JSON.parse(JSON.stringify(s)) } }).ok);
  r.ajouterMembre(B, 'Sam');
  const w = r.charger();
  eq([w.ramassage, Object.keys(w.aRamasser || {}).length, countItem(w, 'oeuf')], [false, 0, countItem(s, 'oeuf') + 3], 'le tas d\'œufs au coffre');
  for (const c of [{ type: 'poules.toutNourrir', args: {} }, { type: 'etable.tondre', args: { mouton: w.paturage.moutons[0].id } }, { type: 'etable.herbes', args: { oui: false } }]) {
    const x = r.commande(B, { id: id(), ...c });
    assert(x.ok, `${c.type} : ${x.erreur}`);
  }
  eq([w.poulailler.nourries, countItem(w, 'laine')], [2, 1], 'les poules nourries, la laine au coffre');
  eq(r.commande(B, { id: id(), type: 'etable.tondre', args: { mouton: w.paturage.moutons[0].id } }).ok, false, 'pas deux tontes');
  const oeufs = countItem(w, 'oeuf');
  assert(nuitPartagee(r).ok);
  assert(countItem(r.charger(), 'oeuf') > oeufs && !Object.keys(r.charger().aRamasser || {}).length, 'les œufs de la nuit au coffre, pas en tas');
  eq(empreintePartie(new MondeRegistre(sql).charger()), empreintePartie(r.charger()), 'le journal se rejoue');
});

/* ---------- E-7 : la cuisine ---------- */

test('E-7 : la cuisine en ligne : une recette lancée finit pendant la nuit partagée ; le frigo, manger ; les arguments vérifiés', () => {
  const s = atelier();
  s.eauMl = 200000;
  addItem(s, 'oeuf', 6);
  addItem(s, 'huile', 2);
  addItem(s, 'carotte', 5);
  s.pieces = 5000;
  assert(construireFrigo(reach(s, 'frigo')).ok, 'le frigo');
  const sql = baseSql(), r = new MondeRegistre(sql);
  assert(r.creer({ proprietaire: A, partie: { v: s.version, t: 0, s: JSON.parse(JSON.stringify(s)) } }).ok);
  r.ajouterMembre(B, 'Sam');
  const jouer = (type, args) => { const x = r.commande(B, { id: id(), type, args }); assert(x.ok, `${type} : ${x.erreur}`); return x; };
  jouer('cuisine.lancer', { recette: 'omelette' });
  const w = r.charger();
  eq([countItem(w, 'oeuf'), countItem(w, 'omelette')], [3, 0], 'les œufs pris, l\'omelette pas encore là (l\'horloge est figée)');
  jouer('frigo.ranger', { objet: 'carotte', quantite: 2 });
  jouer('frigo.sortir', { objet: 'carotte', quantite: 1 });
  eq(countItem(w, 'carotte'), 4, 'une carotte reste au frigo');
  jouer('manger', { objet: 'carotte' });
  eq(countItem(w, 'carotte'), 3, 'une carotte mangée sur le pouce');
  eq(r.commande(B, { id: id(), type: 'manger', args: { objet: 'licorne' } }).ok, false, 'un objet inconnu est refusé');
  eq(r.commande(B, { id: id(), type: 'cuisine.lancer', args: { recette: 'omelette', en_plus: 1 } }).ok, false, 'un argument inconnu est refusé');
  assert(nuitPartagee(r).ok);
  assert(countItem(r.charger(), 'omelette') >= 1, 'l\'omelette est prête au matin');
});

test('E-7 : le journal de la cuisine se rejoue à l\'identique (la nuit comprise)', () => {
  const s = atelier();
  s.eauMl = 200000;
  addItem(s, 'oeuf', 6);
  addItem(s, 'huile', 2);
  addItem(s, 'carotte', 5);
  s.pieces = 5000;
  assert(construireFrigo(reach(s, 'frigo')).ok, 'le frigo');
  const sql = baseSql(), r = new MondeRegistre(sql);
  assert(r.creer({ proprietaire: A, partie: { v: s.version, t: 0, s: JSON.parse(JSON.stringify(s)) } }).ok);
  for (const [type, args] of [['cuisine.lancer', { recette: 'omelette' }], ['frigo.ranger', { objet: 'carotte', quantite: 2 }], ['frigo.toutRanger', {}], ['manger', { objet: 'carotte' }]]) r.commande(A, { id: id(), type, args });
  assert(nuitPartagee(r).ok);
  eq(empreintePartie(new MondeRegistre(sql).charger()), empreintePartie(r.charger()));
});

/* ---------- E-8 : la ferme, frontière du monde ---------- */

/* ---------- I9a : l'île partagée ---------- */

test('E-8 : la nuit d\'un monde partagé ne fait que la ferme ; 30 nuits sur une copie élaguée, le journal se rejoue', () => {
  // (la même nuit, en solo et dans un monde partagé ; la vie des hameaux, que seul le solo faisait, est retirée à la
  // bascule, I9h : ni l'une ni l'autre ne rapporte l'amitié ni les projets des hameaux)
  const solo = partieLocale(), part = JSON.parse(JSON.stringify(solo));
  part.mondePartage = true;
  runNight(solo); runNight(part);
  eq([solo.nuit.amitie, part.nuit.amitie, part.nuit.projets], [undefined, undefined, undefined]);
  const { r, sql } = monde();
  for (let i = 0; i < 30; i++) { const n = nuitPartagee(r); assert(n.ok, `nuit ${i + 1} : ${n.erreur}`); }
  eq(r.charger().day, partieLocale().day + 30);
  eq(empreintePartie(new MondeRegistre(sql).charger()), empreintePartie(r.charger()));
});

/* ---------- E-9 : les outils de la ferme ---------- */

/* ---------- E-10 : la progression commune ---------- */

test('E-10 : la progression est commune : l\'ami fabrique à l\'Atelier ; un appareil se bascule ; les arguments vérifiés ; le journal se rejoue', () => {
  const s = garden();
  testFarmMap(s, '42');
  testFermeConstruite(s);
  s.atelier = { construit: true, niveau: 1 };
  s.pieces = 50000;
  for (const it of ['bois', 'pierre', 'fibre', 'planche', 'fer', 'ble', 'laine', 'cuir']) if (DATA.OBJETS[it]) addItem(s, it, 200);
  // (une recette qu'elle peut fabriquer : cherchée sur une copie)
  const essai = (type, args) => executerCommande(JSON.parse(JSON.stringify(s)), { type, args }).ok;
  const recette = Object.keys(DATA.ATELIER.RECETTES).find((r) => essai('atelier.fabriquer', { recette: r }));
  const appareil = allDevices(s).map((d) => d.id).find((d) => essai('appareil.basculer', { appareil: d }));
  assert(recette && appareil, `de quoi essayer : ${recette}, ${appareil}`);
  const sql = baseSql(), r = new MondeRegistre(sql);
  assert(r.creer({ proprietaire: A, partie: { v: s.version, t: 0, s: JSON.parse(JSON.stringify(s)) } }).ok);
  r.ajouterMembre(B, 'Sam');
  const jouer = (type, args) => r.commande(B, { id: id(), type, args });
  for (const [type, args] of [['atelier.fabriquer', { recette }], ['appareil.basculer', { appareil }]]) {
    const x = jouer(type, args);
    assert(x.ok, `${type} : ${x.erreur}`);
  }
  eq(jouer('tech.acheter', { noeud: 'cu_outils' }).ok, false, 'F2 : plus d\'arbre des technologies');
  for (const [type, args] of [['atelier.fabriquer', { recette: 'licorne' }], ['atelier.construire', { station: 'fusee' }], ['appareil.basculer', { appareil: 'a b' }], ['arbre.planter', { sorte: 'mur_pierre', case: -1 }]]) {
    eq(jouer(type, args).ok, false, `${type} ${JSON.stringify(args)} refusé`);
  }
  eq(empreintePartie(new MondeRegistre(sql).charger()), empreintePartie(r.charger()), 'le journal se rejoue');
});

/* ---------- E-11 : les rôles ---------- */

test('E-11 : la table des rôles : le potager pour l\'ami jardinier, Construire pour le bâtisseur, une structure sensible pour le propriétaire seul', () => {
  const s = garden();
  testFarmMap(s, '42');
  testFermeConstruite(s);
  eq(['potager.arroser', 'etable.tondre', 'frigo.ranger', 'outil.couper', 'bloc.poser', 'tech.acheter', 'frigo.acheter', 'etable.place'].map((type) => roleDemande(s, { type, args: {} })),
    ['jardinier', 'jardinier', 'jardinier', 'jardinier', 'batisseur', 'batisseur', 'batisseur', 'batisseur']);
  const c = Number(Object.keys(s.blocs).find((k) => sensible(s.blocs[k])));
  assert(Number.isInteger(c), 'une structure sensible sur la ferme d\'essai');
  eq(roleDemande(s, { type: 'bloc.reprendre', args: { case: c } }), 'proprietaire');
  const mur = Number(Object.keys(s.blocs).find((k) => !sensible(s.blocs[k])));
  eq(roleDemande(s, { type: 'bloc.reprendre', args: { case: mur } }), 'batisseur', 'un bloc ordinaire');
  eq([refusDuRole('visiteur', s, { type: 'potager.arroser', args: {} }) !== null, refusDuRole('jardinier', s, { type: 'potager.arroser', args: {} }), refusDuRole('inconnu', s, { type: 'manger', args: {} }) !== null], [true, null, true]);
});

test('E-11 : l\'invitation donne un rôle ; le monde refuse ce que le rôle ne permet pas ; le propriétaire change les rôles, lui seul ; le journal', async () => {
  const { r } = monde();
  const w = r.charger(), [t1, t2] = casesLibres(w, 2);
  const inv = await r.inviter(A, 'jardinier');
  eq((await r.inviter(A, 'roi')).ok, false, 'un rôle inconnu');
  const C = 'c-jardinier';
  const j = await r.rejoindre(C, 'Lou', inv.secret);
  eq([j.ok, j.role, r.membre(C).role], [true, 'jardinier', 'jardinier']);
  const p = r.commande(C, poser(t1));
  eq(p.ok, false);
  assert(/Ami jardinier/.test(p.erreur), p.erreur);
  const ar = r.commande(C, { id: id(), type: 'potager.arroser', args: { parcelle: 'potager-1' } });
  assert(ar.ok || !/rôle/.test(ar.erreur), 'arroser n\'est pas refusé pour le rôle');
  eq([r.changerRole(C, C, 'batisseur').ok, r.changerRole(B, C, 'batisseur').ok, r.changerRole(A, A, 'visiteur').ok], [false, false, false], 'ni lui, ni un autre membre, ni le propriétaire pour lui-même');
  eq(r.changerRole(A, C, 'batisseur').ok, true);
  assert(r.commande(C, poser(t2)).ok, 'bâtisseur, il construit');
  eq(r.changerRole(A, C, 'visiteur').ok, true);
  assert(/Visiteur/.test(r.commande(C, { id: id(), type: 'manger', args: { objet: 'carotte' } }).erreur || ''), 'visiteur, il ne mange pas le coffre');
  // le journal : au propriétaire seul, du plus récent au plus ancien, avec les noms
  eq(r.journal(C).ok, false);
  const jr = r.journal(A);
  eq([jr.ok, jr.evts[0].nom, jr.evts[0].type, jr.evts.map((e) => e.rev)], [true, 'Lou', 'bloc.poser', [...jr.evts.map((e) => e.rev)].sort((a, b) => b - a)]);
  eq(r.journal(A, jr.evts[0].rev).evts.every((e) => e.rev < jr.evts[0].rev), true, 'la page d\'avant');
});

test('E-11 : une base d\'avant (invitations sans rôle) se reprend : la colonne s\'ajoute, une fois', async () => {
  const sql = baseSql();
  sql.exec('CREATE TABLE invitations (hash TEXT PRIMARY KEY, cree INTEGER NOT NULL, expire INTEGER NOT NULL, par TEXT)');
  const r = new MondeRegistre(sql);
  new MondeRegistre(sql);   // (un deuxième réveil : rien ne casse)
  assert(r.creer({ proprietaire: A, partie: partieLocale() }).ok);
  const inv = await r.inviter(A, 'visiteur');
  eq((await r.rejoindre(B, 'Sam', inv.secret)).role, 'visiteur');
});

/* ---------- E-12 : les sauvegardes du monde ---------- */

// Un bucket R2 en mémoire (put, get, list, delete).
function fauxBucket() {
  const m = new Map();
  return {
    m,
    async put(k, v, o = {}) { m.set(k, { v, o }); },
    async get(k) { const x = m.get(k); return x ? { text: async () => x.v } : null; },
    async delete(k) { m.delete(k); },
    async list({ prefix }) { return { objects: [...m.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: m.get(k).v.length, customMetadata: m.get(k).o.customMetadata })), truncated: false }; },
  };
}

test('E-12 : les sauvegardes : de la plus récente à la plus ancienne, les GARDER dernières gardées, rien d\'un autre monde', async () => {
  const b = fauxBucket(), S = new SauvegardesMonde(b, 'mondes/abc/'), autre = new SauvegardesMonde(b, 'mondes/xyz/');
  for (let i = 1; i <= SAUVEGARDES.GARDER + 2; i++) await S.sauver({ day: i }, { rev: i, jour: i, raison: 'nuit', t: 1000 * i });
  await autre.sauver({ day: 99 }, { rev: 1, jour: 99, raison: 'main', t: 5 });
  const L = await S.liste();
  eq([L.length, L[0].rev, L[L.length - 1].rev], [SAUVEGARDES.GARDER, SAUVEGARDES.GARDER + 2, 3]);
  eq((await S.lire(L[0].cle)).s, { day: SAUVEGARDES.GARDER + 2 });
  eq([await S.lire((await autre.liste())[0].cle), await S.lire('mondes/abc/../xyz/x.json')], [null, null], 'pas la sauvegarde d\'un autre monde');
});

test('E-12 : le propriétaire sauvegarde et restaure (par les routes du Durable Object) : la partie revient, pour tous, le journal le dit', async () => {
  const sql = baseSql(), bucket = fauxBucket(), msgs = [], sockets = [];
  const ctx = { storage: { sql }, id: { toString: () => 'abc' }, getWebSockets: (tag) => sockets.filter((w) => !tag || w.c === tag), getTags: (w) => [w.c], waitUntil: (p) => p };
  const d = new Monde(ctx, { SESSIONS: bucket });
  const req = (chemin, compte, corps, methode = corps ? 'POST' : 'GET') => d.fetch(new Request('https://monde/monde/' + chemin, { method: methode, headers: { 'X-Compte': compte, 'X-Nom': 'X', 'Content-Type': 'application/json' }, body: corps ? JSON.stringify(corps) : undefined })).then(async (r) => ({ statut: r.status, ...(await r.json()) }));
  assert((await req('creer', A, { partie: { v: partieLocale().version, t: 0, s: partieLocale() }, titre: 'La ferme' })).ok);
  d.registre.ajouterMembre(B, 'Sam');
  const r = d.registre, [t1] = casesLibres(r.charger(), 1);
  const avant = empreintePartie(r.charger());
  const sv = await req('sauvegardes', A, {});
  eq([sv.ok, sv.sauvegarde.rev], [true, 0]);
  eq((await req('sauvegardes', B)).statut, 403, 'un membre ne les voit pas');
  assert(r.commande(B, poser(t1)).ok);
  const ws = (c) => ({ c, send: (m) => msgs.push([c, JSON.parse(m)]), close() {} });
  sockets.push(ws(A), ws(B));
  const res = await req('restaurer', A, { cle: sv.sauvegarde.cle });
  eq([res.ok, res.rev, empreintePartie(r.charger())], [true, 2, avant], 'la partie d\'avant le mur');
  eq(msgs.filter(([, m]) => m.t === 'instantane' || m.t === 'restaure').map(([c, m]) => [c, m.t]), [[A, 'instantane'], [B, 'instantane'], [A, 'restaure'], [B, 'restaure']]);
  eq((await req('sauvegardes', A)).sauvegardes.map((x) => x.raison), ['avant-restauration', 'main'], 'la partie d\'avant la restauration est sauvée aussi');
  eq((await req('restaurer', A, { cle: 'mondes/xyz/000000000000001-1.json' })).statut, 404);
  eq(r.journal(A).evts[0].type, 'monde.restaurer');
  // (réveillé, le monde refait la partie restaurée ; un joueur en retard la reçoit entière)
  eq(empreintePartie(new MondeRegistre(sql).charger()), avant);
  assert(!!r.accueil(B, { version: GAME_VERSION, format: STATE_VERSION, depuis: 1 }).partie, 'en retard d\'une restauration : la partie entière');
});

/* ---------- E-13 : les machines de l'Atelier ---------- */

// Une ferme générée, l'Atelier construit, le niveau 10 (les chaînes, la botteleuse), et les blocs `sortes`
// posés à la suite sur une rangée d'herbe libre : la case du premier (comme tests/engine/chaines.test.mjs).
function usineAvec(graine, sortes) {
  const s = garden();
  tireless(s);
  testFarmMap(s, graine);
  setInv(s, { bois: 3, pierre: 3 });
  assert(buildAtelier(s).ok);
  testSetLevel(s, 10);
  testFillBatteries(s);
  const T = farmTerrain(s), W = T.LARGEUR, w = sortes.length + 2;
  let t = null;
  for (let r = 5; r < T.HAUTEUR - 5 && t === null; r++) {
    for (let c = 4; c < W - w - 4 && t === null; c++) {
      let ok = true;
      for (let dr = -1; dr <= 1 && ok; dr++) for (let dc = 0; dc < w && ok; dc++) ok = T.LIGNES[r + dr][c + dc] === '#' && !s.potager.parcelles.some((p) => p.case === (r + dr) * W + c + dc) && !(T.HERBES && T.HERBES[(r + dr) * W + c + dc]);
      if (ok) t = r * W + c;
    }
  }
  sortes.forEach((sorte, k) => { addItem(s, sorte, 1); const x = poserBloc(s, sorte, t + k); assert(x.ok, `poser ${sorte} : ${x.error}`); });
  return { s, t };
}
function enLigneDe(s) {
  const sql = baseSql(), r = new MondeRegistre(sql);
  assert(r.creer({ proprietaire: A, partie: { v: s.version, t: 0, s: JSON.parse(JSON.stringify(s)) } }).ok);
  r.ajouterMembre(B, 'Sam', 'jardinier');
  return { r, sql, jouer: (type, args) => r.commande(B, { id: id(), type, args }) };
}

test('E-13 : une botteleuse en ligne : les fibres versées, la botte sort tout de suite, sa paille au coffre ; la cueillette à la main', () => {
  const B2 = DATA.BOTTELEUSE;
  const { s, t } = usineAvec('botte', ['entonnoir', 'botteleuse', 'convoyeur', 'convoyeur']);
  setInv(s, { fibre: B2.FIBRES + 5 });
  const { r, jouer } = enLigneDe(s);
  const v = jouer('botteleuse.verser', { case: t });
  assert(v.ok, v.erreur);
  const paille0 = countItem(r.charger(), 'paille');
  const b = jouer('botteleuse.sortir', { case: t + 1 });
  assert(b.ok, b.erreur);
  eq([countItem(r.charger(), 'paille') - paille0, morceauxDe(r.charger(), 'ferme').length], [B2.PAILLE, 0], 'la paille au coffre, rien au sol');
  eq(jouer('botteleuse.sortir', { case: t + 1 }).ok, false, 'une seule botte');
  const q = ramassables(r.charger())[0];
  if (q) assert(jouer('cueillette.ramasser', { cueillette: q.id }).ok, 'la cueillette');
});

/* ---------- I9a2 : l'horloge commune d'un monde de l'île ---------- */

// Une île mise en ligne, la Cuisine et le foyer bâtis, de quoi faire
// des omelettes ; `heure` : l'heure de la partie à sa mise en ligne. Le monde a une horloge à lui (`t`, en ms).
function ileEnLigne({ heure = 6, graine = '17' } = {}) {
  const ile = createNewGame(graine, { nom: 'Île' });
  ile.essais = { ...(ile.essais || {}), village: true };
  testSetLevel(ile, 5);
  for (const st of ['foyer', 'cuisine']) assert(testBatir(ile, st).ok, `bâtir ${st}`);
  for (const ing of DATA.RECETTES.omelette.ingredients) addItem(ile, ing.item, ing.qte * 20);
  addItem(ile, DATA.ATELIER.BLOCS.mur_pierre.objet, 40);
  ile.awakeMs = (heure - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
  const sql = baseSql(), h = { t: 1_700_000_000_000 };
  const r = new MondeRegistre(sql, () => h.t);
  assert(r.creer({ proprietaire: A, nom: 'Alex', partie: { v: ile.version, t: 0, s: ile } }).ok);
  r.ajouterMembre(B, 'Sam', 'batisseur');
  return { r, sql, h };
}
// Le même monde, servi par son Durable Object (des WebSockets simulées, comme celles d'un Durable Object : ce qu'elles
// gardent d'elles, E-5) : les messages reçus par chacun ; `dire(compte, m)`, `partir(compte)`.
function ileServie(o = {}) {
  const sql = baseSql(), h = { t: 1_700_000_000_000 }, sockets = [], msgs = [], bucket = fauxBucket();
  const ctx = { storage: { sql }, id: { toString: () => 'ile' }, getWebSockets: (tag) => sockets.filter((w) => !tag || w.c === tag), getTags: (w) => [w.c], waitUntil: (p) => p };
  const d = new Monde(ctx, { SESSIONS: bucket });
  d.registre.maintenant = () => h.t;
  const ile = createNewGame(o.graine || '17', { nom: 'Île' });
  ile.essais = { ...(ile.essais || {}), village: true };
  ile.awakeMs = ((o.heure || 6) - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
  addItem(ile, DATA.ATELIER.BLOCS.mur_pierre.objet, 40);
  assert(d.registre.creer({ proprietaire: A, nom: 'Alex', partie: { v: ile.version, t: 0, s: ile } }).ok);
  d.registre.ajouterMembre(B, 'Sam', 'batisseur');
  const ws = (c) => { let att = null; return { c, send: (m) => msgs.push([c, JSON.parse(m)]), close() {}, serializeAttachment: (a) => { att = a; }, deserializeAttachment: () => att }; };
  const de = (c) => sockets.find((w) => w.c === c);
  const dire = (c, m) => d.webSocketMessage(de(c), JSON.stringify(m));
  const entrer = (c) => { sockets.push(ws(c)); dire(c, { t: 'hello', version: GAME_VERSION, format: STATE_VERSION }); };
  const partir = (c) => { const w = sockets.filter((x) => x.c === c).pop(); sockets.splice(sockets.indexOf(w), 1); d.webSocketClose(w, 1000); };
  return { d, r: d.registre, sql, h, msgs, bucket, dire, entrer, partir };
}
const PAS = DATA.VILLAGE.EN_LIGNE.PAS_MS, C = 'c-trois';

test('I9a2 : un monde de l\'île a une horloge vivante : sans joueur, il dort ; le premier qui arrive le réveille là où il s\'était arrêté, sans rattrapage ; le dernier qui part l\'endort', () => {
  const { r, sql, h } = ileEnLigne();
  const s = r.charger();
  eq([s.mondePartage, s.horloge, r.actif], [true, { pas: 0, sommeil: false, reveils: 0 }, false]);
  h.t += 3600 * 1000;
  eq(r.avancer().pas, 0, 'personne : rien ne tourne');
  const a = r.accueil(A, { version: GAME_VERSION, format: STATE_VERSION });
  eq([a.horloge.pas, a.horloge.reel, a.horloge.maintenant, 'dormait' in a.horloge, r.actif], [0, h.t, h.t, false, true], 'le premier arrive : l\'horloge part de là');
  h.t += 60 * 1000;
  eq([r.avancer().pas, pasDe(r.charger())], [12, 12], 'une minute : 12 pas de 5 s');
  h.t += 2500;
  eq(r.avancer().pas, 0, 'un demi-pas : rien');
  const jour = r.charger().day, heure = clockHours(r.charger());
  h.t += 2500;
  eq(r.endormir().pas, 13, 'le dernier part : les pas dus, puis le sommeil');
  h.t += 3 * 3600 * 1000;
  eq(r.avancer().pas, 0, 'trois heures sans personne : rien');
  const b = r.accueil(B, { version: GAME_VERSION, format: STATE_VERSION });
  eq([b.horloge.pas, b.horloge.dormait, r.charger().day, Math.round(clockHours(r.charger()) * 600)], [13, 3 * 3600 * 1000, jour, Math.round(heure * 600) + 100], 'il reprend où il s\'était arrêté (et le dit)');
  // le Durable Object évincé : réveillé à froid, la même partie, la même heure, le même pas
  h.t += 7000;
  r.avancer();
  const froid = new MondeRegistre(sql, () => h.t);
  froid.charger();
  froid.avancer();   // (réveillé, il rejoue l'instantané, puis les pas dus jusqu'à l'heure)
  eq([empreintePartie(froid.charger()), froid.reel, froid.actif, pasDe(froid.charger())], [empreintePartie(r.charger()), r.reel, true, 14]);
});

test('I9a2 : chaque geste porte son pas ; le Durable Object réveillé à froid rejoue le journal pas à pas (la même empreinte) ; les gestes sont ceux de chacun', () => {
  const { r, sql, h } = ileEnLigne();
  r.accueil(A, { version: GAME_VERSION, format: STATE_VERSION });
  const cases = casesLibres(r.charger(), 6);
  const evts = [], attendus = [];
  let ecoule = 0;
  for (const [k, c] of cases.entries()) {
    h.t += 7300 + k * 1100;
    ecoule += 7300 + k * 1100;
    attendus.push(Math.floor(ecoule / PAS));
    const x = r.commande(k % 2 ? B : A, poser(c));
    assert(x.ok, x.erreur);
    evts.push(x.evt);
  }
  eq(evts.map((e) => e.cmd.pas), attendus, 'le pas où le monde était à l\'arrivée de chaque geste');
  assert(evts.every((e) => Number.isFinite(e.reel) && e.reel <= h.t), 'l\'heure réelle du pas');
  const om = r.commande(B, { id: id(), type: 'cuisine.lancer', args: { recette: 'omelette' } });
  assert(om.ok, om.erreur);
  const s = r.charger();
  // (F20 : A n'a fait que poser des murs, qui ne coûtent rien ; B a lancé une omelette : un geste de cuisine, à lui)
  eq((gestesDuCompte(s, A) || { faits: {} }).faits.cuisine || 0, 0, 'A : aucun geste de cuisine');
  eq(gestesDuCompte(s, B).faits.cuisine, 1, `B : le sien : ${JSON.stringify(s.gestesDes)}`);
  h.t += 30000;
  r.avancer();
  const froid = new MondeRegistre(sql, () => h.t);
  froid.avancer();   // (le journal rejoué pas à pas, puis les pas dus jusqu'à l'heure)
  eq([empreintePartie(froid.charger()), froid.reel], [empreintePartie(r.charger()), r.reel], 'le même monde, à la même heure');
});

test('I9a2 : une préparation finit à son heure (dans les pas, pas à la nuit) ; le soir, la nuit vient seule à 22 h', () => {
  const { r, h } = ileEnLigne({ heure: 21 });
  r.accueil(A, { version: GAME_VERSION, format: STATE_VERSION });
  const om = r.commande(B, { id: id(), type: 'cuisine.lancer', args: { recette: 'omelette' } });
  assert(om.ok, om.erreur);
  const prete = Math.ceil((DATA.RECETTES.omelette.temps * 1000) / PAS);
  h.t += (prete - 1) * PAS;
  r.avancer();
  assert(r.charger().stations.cuisine.tache, 'pas encore');
  h.t += PAS;
  r.avancer();
  eq([r.charger().stations.cuisine.tache, nightActive(r.charger())], [null, false], `prête au pas ${prete}`);
  h.t += 3600 * 1000 / 60;   // (une minute réelle, deux heures de jeu : 22 h passé)
  r.avancer();
  assert(nightActive(r.charger()), 'la nuit est venue seule');
});

test('I9a2 : le Durable Object : tous couchés, la nuit file dix fois plus vite (temps.sommeil) ; un seul debout, elle garde son pas ; au réveil, chacun se lève ; qui arrive pendant la nuit arrive debout', () => {
  const { r, h, msgs, dire, entrer, partir } = ileServie({ heure: 21.5 });
  entrer(A); entrer(B);
  dire(A, { t: 'coucher', oui: true });
  eq(msgs.filter(([, m]) => m.t === 'couches').pop()[1], { t: 'couches', comptes: [A], connectes: 2 });
  h.t += 30000 + PAS;   // (22 h passé)
  r.avancer();
  const s = r.charger();
  assert(nightActive(s) && !s.horloge.sommeil, 'la nuit, à son pas : B est debout');
  eq(dureeDuPas(s), PAS);
  msgs.length = 0;
  dire(B, { t: 'coucher', oui: true });
  const evt = msgs.find(([, m]) => m.t === 'evt');
  eq([evt && evt[1].acteur, evt && evt[1].cmd.type, evt && evt[1].cmd.args, s.horloge.sommeil, dureeDuPas(s)], [ACTEUR_MONDE, 'temps.sommeil', { oui: true }, true, PAS / 10], 'tous couchés : la nuit file');
  // C arrive : il arrive debout, la nuit reprend son pas ; il repart : tous couchés de nouveau
  r.ajouterMembre(C, 'Cam', 'visiteur');
  entrer(C);
  eq([r.charger().horloge.sommeil, msgs.filter(([, m]) => m.t === 'evt').pop()[1].cmd.args], [false, { oui: false }], 'C est debout');
  partir(C);
  eq(r.charger().horloge.sommeil, true);
  const jour = s.day;
  h.t += 60 * 1000;   // (une minute réelle : la nuit entière, à 0,5 s le pas, en 48 s)
  msgs.length = 0;
  r.avancer();
  eq([s.day, nightActive(s), s.horloge.sommeil, s.horloge.reveils], [jour + 1, false, false, 1], 'le matin, en moins d\'une minute');
  eq(msgs.filter(([, m]) => m.t === 'couches').map(([c, m]) => [c, m.comptes]), [[A, []], [B, []]], 'chacun se lève');
  // la nuit suivante, A seul couché : elle garde son pas
  dire(A, { t: 'coucher', oui: true });
  h.t += 16 * 30 * 1000;
  r.avancer();
  assert(nightActive(s) && !s.horloge.sommeil && dureeDuPas(s) === PAS, 'un seul couché : la nuit à son pas');
});

test('I9a2 : le Durable Object : un instantané toutes les 120 pas (l\'empreinte, à tous), pas aux 20 gestes ; une sauvegarde par heure ; le départ du dernier endort le monde et le sauve', async () => {
  const { r, sql, h, msgs, entrer, partir, bucket } = ileServie();
  entrer(A); entrer(B);
  const inst = () => sql.db.prepare('SELECT MAX(rev) AS r FROM instantane').get().r;
  const avant = inst();
  for (const c of casesLibres(r.charger(), 25)) { h.t += 1000; r.commande(A, poser(c)); }
  assert(r.rev >= 20, `${r.rev} gestes`);
  eq(inst(), avant, 'pas d\'instantané aux 20 gestes');
  msgs.length = 0;
  h.t += MONDE.INSTANTANE_PAS * PAS;
  r.avancer();
  const ctl = msgs.filter(([, m]) => m.t === 'controle');
  eq([ctl.length, ctl[0][1].pas, ctl[0][1].empreinte], [2, pasDe(r.charger()), empreintePartie(r.charger())], 'l\'instantané au temps, son empreinte à tous');
  const ancre = () => JSON.parse(sql.db.prepare('SELECT valeur FROM meta WHERE cle = \'horloge\'').get().valeur);
  eq([inst(), ancre().pas, ancre().actif], [r.rev, pasDe(r.charger()), true], 'l\'ancre : le pas de l\'instantané');
  // une heure de jeu plus tard : une sauvegarde
  h.t += MONDE.SAUVEGARDE_MS;
  r.avancer();
  await new Promise((ok) => setTimeout(ok, 20));
  eq([...bucket.m.values()].map((x) => JSON.parse(x.v).raison), ['heure']);
  // les deux partent : le monde s'endort, sauvé
  h.t += 3 * PAS;
  partir(A); partir(B);
  await new Promise((ok) => setTimeout(ok, 20));
  eq([[...bucket.m.values()].map((x) => JSON.parse(x.v).raison).sort(), ancre().actif, ancre().pas, inst()], [['depart', 'heure'], false, pasDe(r.charger()), r.rev], 'endormi et sauvé');
});

test('I9a2 : un joueur en retard de plus de 60 pas reçoit la partie entière ; en deçà, le journal', () => {
  const { r, h } = ileEnLigne();
  r.accueil(A, { version: GAME_VERSION, format: STATE_VERSION });
  const [c] = casesLibres(r.charger(), 1);
  h.t += 10 * PAS;
  assert(r.commande(A, poser(c)).ok);
  h.t += 20 * PAS;
  const proche = r.accueil(B, { version: GAME_VERSION, format: STATE_VERSION, depuis: 0, pas: 0 });
  eq([!!proche.evts, proche.evts && proche.evts.length], [true, 1], '30 pas : le journal');
  h.t += 40 * PAS;
  eq('partie' in r.accueil(B, { version: GAME_VERSION, format: STATE_VERSION, depuis: 0, pas: 0 }), true, '70 pas : la partie entière');
  eq('partie' in r.accueil(B, { version: GAME_VERSION, format: STATE_VERSION, depuis: 0 }), true, 'un retard inconnu : la partie entière');
});

/* ---------- I9b : les changements de l'île ---------- */

/* ---------- I9c : le port et la caisse en ligne ---------- */

// I9d : une île à villageois (le chantier allumé pour sa partie), mise en ligne à 8 h, deux villageois au travail.
function ileAuVillage(n = 2) {
  const ile = createNewGame('17', { nom: 'Île' });
  ile.essais = { ...(ile.essais || {}), village: true };
  testSetLevel(ile, 5);
  assert(testBatir(ile, 'foyer').ok, 'le foyer de la famille');
  for (let k = 0; k < n; k++) {
    assert(testMaisonVillageois(ile).ok, 'la maison');
    assert(arriverVillageois(ile, { direct: true }).ok, 'il arrive');
  }
  ile.outils = { ...(ile.outils || {}), hache: true, pioche: true };
  for (const [v, t, o] of [[villageoisDe(ile)[0], 'bois', 'hache'], [villageoisDe(ile)[1], 'pierre', 'pioche']]) {
    if (!v) continue;
    assert(donnerOutil(ile, v.id, o).ok && attribuer(ile, v.id, t).ok, `${v.id} : ${t}`);
  }
  ile.awakeMs = 2 * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;   // (8 h)
  return ile;
}

test('I9e : les gestes de gestion du village par le monde, selon le rôle ; refusés par le monde même si le jeu est modifié ; la délégation des tâches ; le journal signé et nommé', () => {
  const ile = ileAuVillage();
  const [v, w] = villageoisDe(ile);
  v.envies = { forge: ile.day };   // (l'envie d'un commerce : l'invité la suggère)
  const h = { t: 1_700_000_000_000 }, sql = baseSql();
  const r = new MondeRegistre(sql, () => h.t);
  assert(r.creer({ proprietaire: A, nom: 'Voisin', partie: { v: ile.version, t: 0, s: JSON.parse(JSON.stringify(ile)) } }).ok);
  r.ajouterMembre(B, 'Voisin', 'jardinier');
  r.ajouterMembre('c-bat', 'Voisin', 'batisseur');
  r.ajouterMembre('c-vis', 'Voisin', 'visiteur');
  // (l'ami est très ami du villageois : son amitié à lui, dans la partie du monde, gardée par un instantané)
  r.charger().amities[B] = { pnj: { [v.id]: { pts: DATA.AMITIE.ECHELLE.MAX } } };
  r.instantane();
  // (les noms : chaque page envoie le prénom de son personnage avec hello ; le monde le nettoie et le redit à tous)
  const tous = [];
  for (const [qui, prenom] of [[A, 'Alex'], [B, ' Sam <b>'], ['c-bat', 'Lou'], ['c-vis', '']]) traiterMessage(r, qui, JSON.stringify({ t: 'hello', version: GAME_VERSION, prenom }), () => {}, (m) => tous.push(m));
  eq(r.membres().map((m) => [m.compte, m.nom]).sort(), [[A, 'Alex'], [B, 'Sam b'], ['c-bat', 'Lou'], ['c-vis', 'Voisin']].sort(), 'les vrais prénoms ; sans prénom, le nom d\'avant');
  eq(tous.filter((m) => m.t === 'membres').length, 3, 'la liste des membres rediffusée à chaque nom changé');
  const jouer = (qui, type, args) => r.commande(qui, { id: id(), type, args });
  h.t += 6 * 5000;
  // la tâche : au propriétaire ; refusée à l'ami (même si son jeu envoyait la commande), au bâtisseur sans la délégation
  let x = jouer(B, 'villageois.attribuer', { id: v.id, tache: 'pierre' });
  eq([x.ok, /attribue les tâches/.test(x.erreur)], [false, true], `l'ami jardinier (${x.erreur})`);
  x = jouer('c-bat', 'villageois.attribuer', { id: v.id, tache: 'pierre' });
  eq(x.ok, false, 'le bâtisseur, sans la délégation');
  // (la délégation : un réglage du monde, que le propriétaire seul change ; à tous)
  const a = [], d = [];
  traiterMessage(r, B, JSON.stringify({ t: 'reglages', taches: true }), (m) => a.push(m), (m) => d.push(m));
  eq([a[0].t, d.length, r.reglages().taches], ['erreur', 0, false], 'pas l\'ami');
  traiterMessage(r, A, JSON.stringify({ t: 'reglages', taches: true }), (m) => a.push(m), (m) => d.push(m));
  eq([d[0], r.reglages()], [{ t: 'reglages', reglages: { taches: true } }, { taches: true }]);
  const acc = [];
  traiterMessage(r, 'c-bat', JSON.stringify({ t: 'hello', version: GAME_VERSION, format: STATE_VERSION }), (m) => acc.push(m), () => {});
  eq(acc[0].reglages, { taches: true }, 'l\'accueil dit les réglages');
  x = jouer('c-bat', 'villageois.attribuer', { id: v.id, tache: 'pierre' });
  assert(x.ok, `le bâtisseur, avec la délégation (${x.erreur})`);
  x = jouer(B, 'villageois.attribuer', { id: v.id, tache: 'bois' });
  eq(x.ok, false, 'l\'ami, toujours pas');
  traiterMessage(r, A, JSON.stringify({ t: 'reglages', taches: false }), () => {}, () => {});
  x = jouer(A, 'villageois.attribuer', { id: v.id, tache: 'bois' });
  assert(x.ok, x.erreur);
  eq(x.evt.bilan, { id: v.id, prenom: v.prenom, avant: 'pierre', apres: 'bois' }, 'le bilan de l\'ordre : le villageois, avant, après');
  // l'outil : l'ami jardinier ; le visiteur, rien
  x = jouer(B, 'villageois.outil', { id: w.id, outil: 'reprendre' });
  assert(x.ok, x.erreur);
  eq(jouer('c-vis', 'villageois.outil', { id: w.id, outil: 'pioche' }).ok, false, 'le visiteur');
  // le nom : au propriétaire
  eq(jouer('c-bat', 'nom.donner', { quoi: 'village', texte: 'Bourg' }).ok, false);
  x = jouer(A, 'nom.donner', { quoi: 'village', texte: 'Bourg-Lune' });
  eq([x.ok, x.evt.bilan.nom], [true, 'Bourg-Lune']);
  // le commerce : l'ami très ami le suggère, le propriétaire décide ; le bâtisseur, pas plus que l'ami, ne l'ouvre
  x = jouer(B, 'commerce.suggerer', { id: v.id, sorte: 'forge' });
  assert(x.ok, x.erreur);
  eq([x.evt.bilan.prenom, x.evt.bilan.sorte], [v.prenom, 'forge'], 'l\'avis au propriétaire');
  x = jouer('c-bat', 'commerce.ouvrir', { id: v.id, sorte: 'forge' });
  eq([x.ok, /suggère-le-lui/.test(x.erreur)], [false, true]);
  x = jouer(A, 'villageois.attribuer', { id: w.id, tache: 'cueillette' });
  assert(x.ok, x.erreur);
  // la maison d'un villageois : le propriétaire seul la retire
  x = jouer('c-bat', 'bloc.reprendre', { case: v.maison });
  eq([x.ok, /maison d'un villageois/.test(x.erreur)], [false, true], x.erreur);
  // le journal : chaque ordre et son auteur, nommé du prénom de son personnage ; le monde réveillé à froid refait tout
  const jr = r.journal(A).evts;
  const ordres = jr.filter((e) => e.type === 'villageois.attribuer').map((e) => [e.nom, e.bilan.apres]);
  eq(ordres, [['Alex', 'cueillette'], ['Alex', 'bois'], ['Lou', 'pierre']], 'qui a donné quel ordre');
  eq(jr.find((e) => e.type === 'commerce.suggerer').nom, 'Sam b');
  h.t += 30 * 5000;
  r.avancer();
  const froid = new MondeRegistre(sql, () => h.t);
  froid.avancer();
  eq(empreintePartie(froid.charger()), empreintePartie(r.charger()), 'le journal se rejoue');
});

test('I9e : la grille d\'une île (fabriquer : l\'ami jardinier)', () => {
  const ile = ileAuVillage(1);
  eq(roleDemande(ile, { type: 'atelier.fabriquer', args: { recette: 'x' } }), 'jardinier', 'une île');
});

/* ---------- I9f : mettre son île en ligne, migrer les mondes d'avant ---------- */


/* -- les mini-jeux (la boîte de jeux, js/engine/minijeux/ ; docs/jeu.md « les mini-jeux ») -- */
const MJ = DATA.MINIJEUX;
// (les deux cartes de chaque dessin, d'après la donne que seul le monde connaît)
const pairesMj = (s) => [...new Set(s.partie.cartes)].map((k) => s.partie.cartes.flatMap((x, i) => (x === k ? [i] : [])));

test('mini-jeux : à deux par le monde : ouvrir, rejoindre, lancer, jouer chacun son tour ; les cartes cachées ne quittent jamais le monde ; les gains joués par le monde', () => {
  const { r, h, msgs, dire, entrer } = ileServie();
  entrer(A); entrer(B);
  eq(msgs.filter(([, m]) => m.t === 'mj-salles').map(([c, m]) => [c, m.salles]), [[A, []], [B, []]], 'à l\'arrivée : les parties du monde');
  const avant = r.charger().pieces;
  dire(A, { t: 'mj', a: 'creer', jeu: 'memo', mode: 'duel', niveau: 'facile' });
  const vu = () => msgs.filter(([, m]) => m.t === 'mj');
  eq(vu().map(([c, m]) => [c, m.salle.etat]), [[A, 'attente'], [B, 'attente']], 'à tous');
  const id = vu()[0][1].salle.id;
  dire(B, { t: 'mj', a: 'lancer', id });
  eq(msgs.at(-1), [B, { t: 'mj-refus', a: 'lancer', erreur: 'Seul celui qui a ouvert la partie la lance.' }]);
  dire(B, { t: 'mj', a: 'rejoindre', id });
  dire(A, { t: 'mj', a: 'lancer', id });
  eq(vu().at(-1)[1].salle.etat, 'en-cours');
  const donne = r.salleMj(id);
  // A se trompe ; les cartes se retournent à leur heure (au « tic » de qui attend) ; le tour passe à B
  const [p0, p1] = pairesMj(donne);
  dire(A, { t: 'mj', a: 'jouer', id, geste: { carte: p0[0] } });
  dire(A, { t: 'mj', a: 'jouer', id, geste: { carte: p1[0] } });
  dire(B, { t: 'mj', a: 'jouer', id, geste: { carte: p0[1] } });
  eq(msgs.at(-1)[1].t, 'mj-refus', 'pas encore à B');
  h.t += MJ.MEMO.CACHE_MS;
  dire(B, { t: 'mj', a: 'tic', id });
  eq(vu().at(-1)[1].salle.tour, 1);
  // B trouve toutes les paires
  for (const [a, b] of pairesMj(donne)) {
    h.t += 300;
    dire(B, { t: 'mj', a: 'jouer', id, geste: { carte: a } });
    dire(B, { t: 'mj', a: 'jouer', id, geste: { carte: b } });
  }
  const fin = vu().at(-1)[1].salle;
  eq([fin.etat, fin.resultat.joueurs.map((j) => j.issue)], ['finie', ['joue', 'fini']]);
  eq(fin.gains.map(({ compte, nom, pieces }) => ({ compte, nom, pieces })), [{ compte: A, nom: 'Alex', pieces: MJ.GAINS.facile.joue }, { compte: B, nom: 'Sam', pieces: MJ.GAINS.facile.fini }]);
  // (les défis et les trophées, joués par le monde avec les gains : la première partie de chacun)
  eq(fin.gains.map((g) => g.trophees.map((t) => t.id)), [['premiere'], ['premiere']], 'un trophée chacun');
  const desDefis = fin.gains.flatMap((g) => g.defis).reduce((n, d) => n + d.pieces, 0);
  eq(r.charger().pieces - avant, MJ.GAINS.facile.joue + MJ.GAINS.facile.fini + desDefis, 'les pièces, dans la partie du monde');
  eq(Object.keys(r.charger().minijeux.stats).sort(), [A, B].sort(), 'les classements de l\'île : les deux joueurs');
  const evts = msgs.filter(([, m]) => m.t === 'evt' && m.cmd.type === 'minijeu.fin');
  eq(evts.map(([c]) => c), [A, B], 'l\'événement des gains, à tous (une fois)');
  // jamais la donne : aucune carte cachée dans ce qu'a reçu un joueur, ni la graine
  for (const [, m] of vu()) {
    assert(!('graine' in m.salle), 'pas de graine');
    const cachees = m.salle.partie ? m.salle.partie.cartes.filter((c) => c === null).length : 0;
    const montrees = m.salle.partie ? m.salle.partie.cartes.filter(Boolean).length : 0;
    if (m.salle.partie) eq(cachees + montrees, MJ.MEMO.CARTES.facile);
  }
  assert(vu().some(([, m]) => m.salle.partie && m.salle.partie.cartes.every((c) => c === null)), 'au début, tout est caché');
  // rejouée par la suite (un tic de plus) : pas de nouveaux gains
  dire(A, { t: 'mj', a: 'tic', id });
  eq(msgs.filter(([, m]) => m.t === 'evt' && m.cmd.type === 'minijeu.fin').length, 2);
});

test('mini-jeux : un client ne peut pas envoyer minijeu.fin ; un non-membre ne joue pas ; une salle survit au réveil à froid', () => {
  const { r, sql, h } = ileEnLigne();
  const res = { reussi: true, ms: 1, coups: 1, joueurs: [{ compte: A, nom: 'Alex', points: 999, paires: 1, issue: 'fini' }] };
  assert(!COMMANDES_MONDE.has('minijeu.fin'), 'pas parmi les commandes des clients');
  eq(r.commande(A, { id: id(), type: 'minijeu.fin', args: { jeu: 'memo', niveau: 'expert', mode: 'solo', resultat: res } }).ok, false);
  eq(r.minijeu('c-inconnu', { a: 'creer', jeu: 'memo', mode: 'solo', niveau: 'facile' }).ok, false);
  eq(r.minijeu(A, { a: 'creer', jeu: 'memo', mode: 'solo', niveau: 'facile' }).salle.etat, 'en-cours', 'seul : tout de suite');
  const c = r.minijeu(A, { a: 'creer', jeu: 'memo', mode: 'coop', niveau: 'normal' });
  eq(c.aussi.map((s) => s.etat), ['finie'], 'ouvrir une autre partie quitte la première (et le dit)');
  eq(r.minijeu(A, { a: 'creer', jeu: 'dames', mode: 'solo', niveau: 'facile' }).ok, false);
  eq(r.minijeu(A, { a: 'sauter', id: c.salle.id }).ok, false);
  const rj = r.minijeu(B, { a: 'rejoindre', id: c.salle.id });
  const la = r.minijeu(A, { a: 'lancer', id: c.salle.id });
  eq([rj.ok, la.ok], [true, true], 'un geste refusé ne ferme pas la partie en cours');
  const froid = new MondeRegistre(sql, () => h.t);
  eq(froid.salleMj(c.salle.id).partie.cartes, r.salleMj(c.salle.id).partie.cartes, 'la même donne, relue de la base');
  // le temps d'une partie ensemble écoulé : la partie finit au message suivant (le barème de « joue »)
  h.t += MJ.MEMO.TEMPS_COOP.normal * 1000 + 1;
  const t = froid.minijeu(B, { a: 'tic', id: c.salle.id });
  eq([t.salle.etat, t.salle.resultat.reussi], ['finie', false]);
  eq(t.salle.gains.map((g) => g.pieces), [MJ.GAINS.normal.joue, MJ.GAINS.normal.joue]);
  // une salle finie depuis longtemps est effacée
  h.t += MJ.FIN_MS + 1;
  eq(froid.resumeMj().length, 0);
});

test('mini-jeux : à quatre par le monde ; un cinquième refusé ; celui qui part ne gagne rien ; le plafond du jour par joueur', () => {
  const { r, h } = ileEnLigne();
  r.ajouterMembre(C, 'Lou', 'batisseur');
  r.ajouterMembre('c-quatre', 'Mia', 'batisseur');
  r.ajouterMembre('c-cinq', 'Noé', 'batisseur');
  const o = r.minijeu(A, { a: 'creer', jeu: 'memo', mode: 'duel', niveau: 'facile' });
  for (const x of [B, C, 'c-quatre']) assert(r.minijeu(x, { a: 'rejoindre', id: o.salle.id }).ok);
  eq(r.minijeu('c-cinq', { a: 'rejoindre', id: o.salle.id }).erreur, `Cette partie est pleine (${MJ.JOUEURS_MAX} joueurs).`);
  r.minijeu(A, { a: 'lancer', id: o.salle.id });
  r.minijeu(C, { a: 'quitter', id: o.salle.id });
  // chacun son tour, dans l'ordre (C sauté) : A se trompe, puis B, puis le quatrième finit tout
  const donne = r.salleMj(o.salle.id);
  const [p0, p1] = pairesMj(donne);
  for (const x of [A, B]) {
    r.minijeu(x, { a: 'jouer', id: o.salle.id, geste: { carte: p0[0] } });
    r.minijeu(x, { a: 'jouer', id: o.salle.id, geste: { carte: p1[0] } });
    h.t += MJ.MEMO.CACHE_MS;
  }
  let v;
  for (const [a, b] of pairesMj(donne)) {
    r.minijeu('c-quatre', { a: 'jouer', id: o.salle.id, geste: { carte: a } });
    v = r.minijeu('c-quatre', { a: 'jouer', id: o.salle.id, geste: { carte: b } });
  }
  eq(v.salle.resultat.joueurs.map((j) => j.issue), ['joue', 'joue', 'parti', 'fini']);
  eq(v.salle.gains.map((g) => [g.compte, g.pieces]), [[A, MJ.GAINS.facile.joue], [B, MJ.GAINS.facile.joue], ['c-quatre', MJ.GAINS.facile.fini]]);
  // le plafond : le quatrième gagne seul jusqu'à PLAFOND_JOUR, pas plus
  let total = MJ.GAINS.facile.fini;
  for (let k = 0; k < 10; k++) {
    const s = r.minijeu('c-quatre', { a: 'creer', jeu: 'memo', mode: 'solo', niveau: 'expert' });
    let w;
    for (const [a, b] of pairesMj(r.salleMj(s.salle.id))) {
      r.minijeu('c-quatre', { a: 'jouer', id: s.salle.id, geste: { carte: a } });
      w = r.minijeu('c-quatre', { a: 'jouer', id: s.salle.id, geste: { carte: b } });
    }
    total += w.salle.gains[0].pieces;
  }
  eq(total, MJ.PLAFOND_JOUR);
});

// (le Défi puzzle : l'échange qui met la pièce d'une place à sa place, sur le puzzle de `rang`)
const echangePz = (s, rang) => {
  const pl = s.partie.plateaux[s.partie.course ? rang : 0];
  const i = pl.pieces.findIndex((x, k) => x !== k);
  return i < 0 ? null : { a: i, b: pl.pieces[i] };
};

test('Défi puzzle : en course par le monde, tous en même temps, chacun son puzzle ; le premier qui finit gagne ; ensemble, le même puzzle', () => {
  const { r, h } = ileEnLigne();
  r.ajouterMembre(C, 'Lou', 'batisseur');
  const o = r.minijeu(A, { a: 'creer', jeu: 'puzzle', mode: 'duel', niveau: 'facile' });
  for (const x of [B, C]) assert(r.minijeu(x, { a: 'rejoindre', id: o.salle.id }).ok);
  const l = r.minijeu(A, { a: 'lancer', id: o.salle.id });
  eq([l.salle.partie.plateaux.length, l.salle.finA - l.salle.debut], [3, MJ.PUZZLE.TEMPS.facile * 1000]);
  eq(new Set(l.salle.partie.plateaux.map((pl) => pl.pieces.join())).size, 1, 'le même mélange pour tous');
  // B et C jouent sans attendre leur tour ; un échange de B ne touche pas le puzzle de C
  const b1 = r.minijeu(B, { a: 'jouer', id: o.salle.id, geste: echangePz(r.salleMj(o.salle.id), 1) });
  const c1 = r.minijeu(C, { a: 'jouer', id: o.salle.id, geste: echangePz(r.salleMj(o.salle.id), 2) });
  eq([b1.ok, c1.ok], [true, true]);
  eq(c1.salle.partie.coupsDe, [0, 1, 1]);
  assert(c1.salle.partie.plateaux[1].pieces.join() !== c1.salle.partie.plateaux[0].pieces.join(), 'chacun son puzzle');
  eq(r.minijeu(A, { a: 'jouer', id: o.salle.id, geste: { a: 0, b: 'x' } }).ok, false, 'un geste mal formé refusé');
  // pas de tour qui passe : TOUR_MS plus tard, rien n'a bougé ; puis C finit le premier
  h.t += MJ.TOUR_MS + 1;
  eq(r.minijeu(A, { a: 'tic', id: o.salle.id }).salle.etat, 'en-cours');
  let v;
  for (let g = echangePz(r.salleMj(o.salle.id), 2); g; g = echangePz(r.salleMj(o.salle.id), 2)) {
    v = r.minijeu(C, { a: 'jouer', id: o.salle.id, geste: g });
    if (v.salle.etat === 'finie') break;
  }
  eq(v.salle.resultat.joueurs.map((j) => j.issue), ['joue', 'joue', 'fini']);
  eq(v.salle.resultat.joueurs[2].points, MJ.PUZZLE.COTES.facile ** 2 * MJ.PUZZLE.POINTS + MJ.PUZZLE.BONUS);
  eq(v.salle.gains.map((g) => g.pieces), [MJ.GAINS.facile.joue, MJ.GAINS.facile.joue, MJ.GAINS.facile.fini]);
  eq(v.evts.length, 1, 'les gains joués par le monde, une fois');
  // ensemble : un seul puzzle ; A et B y mettent chacun des pièces ; tout fini à temps, les deux gagnent
  const e = r.minijeu(A, { a: 'creer', jeu: 'puzzle', mode: 'coop', niveau: 'normal' });
  r.minijeu(B, { a: 'rejoindre', id: e.salle.id });
  r.minijeu(A, { a: 'lancer', id: e.salle.id });
  let w, k = 0;
  for (let g = echangePz(r.salleMj(e.salle.id), 0); g; g = echangePz(r.salleMj(e.salle.id), 0)) {
    h.t += 500;
    w = r.minijeu(k++ % 2 ? B : A, { a: 'jouer', id: e.salle.id, geste: g });
    assert(w.ok, w.erreur);
    if (w.salle.etat === 'finie') break;
  }
  eq(w.salle.partie.plateaux.length, 1);
  eq([w.salle.resultat.reussi, ...w.salle.resultat.joueurs.map((j) => j.issue)], [true, 'fini', 'fini']);
  assert(w.salle.resultat.joueurs.every((j) => j.paires > 0), 'chacun a mis des pièces');
  // une pièce à sa place ne bouge plus, même envoyée par le client
  const s2 = r.minijeu(A, { a: 'creer', jeu: 'puzzle', mode: 'solo', niveau: 'facile' });
  const g2 = echangePz(r.salleMj(s2.salle.id), 0);
  r.minijeu(A, { a: 'jouer', id: s2.salle.id, geste: g2 });
  const autre = r.salleMj(s2.salle.id).partie.plateaux[0].pieces.findIndex((x, i) => x !== i);
  eq(r.minijeu(A, { a: 'jouer', id: s2.salle.id, geste: { a: g2.b, b: autre } }).erreur, 'Cette pièce est déjà à sa place.');
});

test('Pêche au trésor : en concours par le monde, chacun sa ligne ; le fond caché ; l’heure vue bornée ; les prises au résultat', () => {
  const { r, h } = ileEnLigne();
  const P = MJ.PECHE;
  const o = r.minijeu(A, { a: 'creer', jeu: 'peche', mode: 'duel', niveau: 'facile' });
  assert(r.minijeu(B, { a: 'rejoindre', id: o.salle.id }).ok);
  const l = r.minijeu(A, { a: 'lancer', id: o.salle.id });
  eq([l.salle.partie.lignes.length, l.salle.finA - l.salle.debut], [2, P.TEMPS.facile * 1000]);
  assert(!JSON.stringify(l.salle).includes('"fond":'), 'la vue envoyée ne dit pas le fond des coins');
  const id = o.salle.id;
  // A et B lancent en même temps, dans le même coin ; un geste mal formé est refusé
  eq(r.minijeu(A, { a: 'jouer', id, geste: { a: 'lancer', place: 99 } }).ok, false);
  eq(r.minijeu(A, { a: 'jouer', id, geste: { a: 'lancer', place: 0 } }).ok, true);
  eq(r.minijeu(B, { a: 'jouer', id, geste: { a: 'lancer', place: 0 } }).salle.partie.lignes.map((x) => x.etat), ['attente', 'attente']);
  // A ferre à temps (l'heure vue par sa page, juste après la touche, arrivée un peu plus tard)
  const la = r.salleMj(id).partie.lignes[0];
  h.t = la.touche + 200;
  eq(r.minijeu(A, { a: 'jouer', id, geste: { a: 'ferrer', vu: la.touche + 50 } }).salle.partie.lignes[0].etat, 'combat');
  // B triche sur l'heure vue (bien avant le message) : elle ne compte pas — trop tard pour lui
  const lb = r.salleMj(id).partie.lignes[1];
  h.t = lb.touche + P.FENETRE_MS.facile + P.TOLERANCE_MS + 300;
  r.minijeu(B, { a: 'jouer', id, geste: { a: 'ferrer', vu: lb.touche + 10 } });
  eq(r.salleMj(id).partie.lignes[1].dernier.quoi, 'tard', 'une heure vue trop ancienne ne compte pas');
  // A remonte sa prise : le curseur dans le vert, à l'heure du monde
  let v;
  for (let n = 0; n < 10 && r.salleMj(id).partie.lignes[0].etat === 'combat'; n++) {
    const x = r.salleMj(id).partie.lignes[0];
    let k = h.t + 10;
    while (true) {
      const c = curseurPeche(x, k);
      if (c >= x.zone[0] + 0.01 && c <= x.zone[0] + x.zone[1] - 0.01) break;
      k += 10;
    }
    h.t = k;
    v = r.minijeu(A, { a: 'jouer', id, geste: { a: 'tirer' } });
    assert(v.ok, v.erreur);
  }
  const prise = v.salle.partie.prises[0][0];
  assert(prise && v.salle.joueurs[0].points > 0, 'A a une prise et ses points, comptés par le monde');
  // le temps écoulé : A gagne le concours ; le résultat garde ses prises ; les gains, joués une fois par le monde
  h.t = l.salle.finA + 1;
  const f = r.minijeu(B, { a: 'tic', id });
  eq(f.salle.resultat.joueurs.map((j) => j.issue), ['fini', 'joue']);
  eq(f.salle.resultat.joueurs[0].prises, [prise]);
  eq(f.salle.gains.map((g) => g.pieces), [MJ.GAINS.facile.fini, MJ.GAINS.facile.joue]);
  eq(f.evts.length, 1, 'minijeu.fin, une fois');
});
