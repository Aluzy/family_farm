// Test de bout en bout du jeu à deux (E-2), dans un vrai navigateur : deux onglets, deux comptes, un monde.
// Le jeu est servi par un petit serveur statique ; le Worker est le vrai (worker/src/index.js), avec ses
// Durable Objects (Comptes, Monde) sur des bases node:sqlite, derrière les routes du navigateur (HTTP et
// WebSocket vers http://127.0.0.1:8787, l'adresse locale du jeu en ligne : js/ui/compte.js).
// Ce qu'il vérifie :
//   (depuis la bascule, I9h, toute partie est une île : la ferme seule d'E-8 et la nuit partagée d'un coup d'E-5, 4a et 4c
//   d'avant, sont retirées ; l'horloge commune est au 9)
//   1. le joueur A met sa ferme en ligne (⚙️ Options › Jeu en ligne) et y entre ;
//   2. E-3 : A crée un lien d'invitation (👥 › Inviter un ami) ; B l'ouvre et entre dans le monde :
//      les deux y sont, bandeau « à jour » ; ils ouvrent le mode Construire ;
//   2b. les amis : B entre le code ami de A (💌 › Ajouter un ami), A accepte : amis ; A voit Sam (son personnage,
//       son niveau, « Avec toi ») ; A l'invite (✉️) : l'invitation arrive dans la boîte de B ; B voit « Rejoindre
//       sa ferme » sur la fiche de A (il est membre de son monde) ; jamais d'adresse e-mail ;
//   3. un mur posé chez l'un est vu chez l'autre en moins d'une seconde, dans les deux sens ;
//   3b. chacun joue son personnage à lui (celui de sa partie solo) ; l'autre le voit là où il est, son prénom
//       au-dessus (E-4) ;
//   4. la partie confirmée de chacun est celle du monde (la même empreinte) ;
//   4b. E-5 : B récolte une carotte mûre : elle va au coffre commun, A voit la parcelle vide ;
//   4b'. E-6 : B nourrit les poules : A les voit nourries ;
//   4b''. E-7 : B mange une omelette (un plat : un aliment simple attend qu'on ait entamé ses gestes) : elle quitte le
//         coffre commun, chez A aussi ;
//   4b'''. E-9 : B coupe un buisson de l'île (une pièce du monde) : le bois arrive au coffre commun chez A ;
//   4b''''. E-10 : B éteint (ou allume) un appareil de la ferme : chez A aussi ;
//   5. la partie solo de A, sur l'appareil, n'est jamais touchée en ligne ;
//   6. une action pas encore en ligne (vendre au Marché) est refusée (un message, rien ne change) ;
//   6b. E-11 : A fait de B un visiteur (👥) : B le voit au bandeau, son mur est refusé tout de suite ; A lit le
//       journal du monde (qui a fait quoi) ;
//   6c. E-12 : A sauvegarde (💾), mange une carotte, puis restaure : la carotte revient chez les deux, et B
//       est prévenu ;
//   7. E-3 : A retire B : la connexion de B est coupée, B revient à sa ferme solo ;
//   8. I9a : l'île partagée (une seule grille, C17 : plus de « dehors » ni de sortie de la ferme). A met en ligne une
//      île, y invite B ; les deux partent du point d'apparition ; B marche au-delà de ce que le monde a vu : la vue le
//      suit, son brouillard se lève chez lui seul et se garde dans son navigateur (la partie confirmée reste celle du
//      monde) ; A le rejoint : chacun voit l'autre. (CAPTURES=<dossier> : l'hôte et l'invité, côte à côte.)
//   9. I9a2 : l'horloge commune. A met en ligne une île à 21 h, y invite B : l'heure avance chez les deux et reste la
//      même (celle du monde) ; B lance une omelette : elle est prête chez les deux à son heure (deux pas plus tard) ; la
//      nuit tombe seule à 22 h ; A se couche, B non : la nuit garde son pas ; B se couche : elle file, le matin vient
//      chez les deux en moins d'une minute ; les parties confirmées sont celle du monde, au même pas.
//      (CAPTURES=<dossier> : le soir, la nuit où tous dorment, le matin, chez l'hôte et chez l'invité.)
//  10. I9b : les changements de l'île (dans l'île de 8, l'un près de l'autre) : A abat un arbre de l'île à la hache, B le
//      voit abattu (sa souche, dans l'île même) en moins d'une seconde, le bois au coffre commun ; A et B coupent le
//      même buisson au même instant : un seul coup gagne, le bois une fois ; B pose un chemin, A le voit ; plus de
//      bandeau « rien d'autre n'est encore synchronisé » ; le brouillard reste à chacun. (CAPTURES : l'arbre abattu chez
//      B, le chemin, les deux joueurs.)
//  11. I9c : le port et la caisse en ligne (une île de 29, le jour 3, à 7 h 30) : les deux au port, devant le
//      comptoir ; le bac accoste à 9 h, vu par les deux au même pas ; A vend ses carottes, B son bois : la caisse commune
//      monte de la somme juste chez l'autre, qui le lit (« … a vendu 12 🥕 carotte au port ») ; le journal dit qui a vendu quoi.
//      (CAPTURES : les deux au port, le bac à quai, la caisse chez B, le journal.)
//  12. I9d : les villageois en ligne (une île à trois villageois au travail, B ami jardinier) : A et B voient chaque
//      villageois au même poste, au travail puis à table à midi ; le bois coupé arrive dans la matinée (au coffre, ou en tas
//      au sol sans coffre près de lui) ;
//      A parle à un villageois : son amitié monte, celle de B reste la sienne ; le tableau du village est le même chez les
//      deux. (CAPTURES : au travail, à table, la bulle, la liste des villageois, chez l'hôte et chez l'invité.)
//  13. I9e : les rôles en ligne (une île à trois villageois, B bâtisseur) : chacun s'appelle du prénom de son personnage ;
//      B lit la tâche d'un villageois sans bouton pour la changer, son geste est refusé tout de suite ; A la change par la
//      fiche, B le voit et son avis dit « Alex a confié à … » ; A confie les tâches aux bâtisseurs (👥), B est prévenu et
//      donne un ordre ; le journal porte chaque ordre et son auteur. (CAPTURES : la fiche sans droit, le refus, l'avis au
//      vrai nom, la fiche de l'hôte, la délégation, le journal.)
//  14. I9f : la mise en ligne d'une île avancée par ⚙️ Options (« Mettre mon île en ligne », les deux îles) ; B y entre par
//      invitation, va au port, coupe un arbre, parle à un villageois ; A restaure une sauvegarde d'avant ces gestes ; A
//      remet la copie à jour depuis sa partie solo (avec confirmation), B en est prévenu.
//  15. I9f : un monde d'avant (au format d'avant I9c) migre à sa première ouverture ; un jeu d'avant est refusé ; le propriétaire et l'invité voient chacun leur fenêtre du retour ; la ferme
//      d'avant est dans 💾 ; ils y jouent à deux. (CAPTURES : la fenêtre « Jeu en ligne », la confirmation, les
//      sauvegardes, la fenêtre du propriétaire et de l'invité d'un monde migré.)
// Lancer : node tests/deux-joueurs.mjs (Playwright et Chromium requis ; sinon, le test est sauté).

import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { arriverVillageois, attribuer, donnerOutil, testMaisonVillageois, villageoisDe } from '../js/engine/index.js';
import {
  lireIdMonde, objetsDeRegion, poseStatus, poserBloc, testCoinLibre, voirAutour,
} from '../js/engine/index.js';
import {
  addItem, avancerJusqua, caseVue, comptoirDuPort, etatBac, countItem, createNewGame, DATA, empreintePartie, farmTerrain, pasDe, testBatir, testFarmMap, testFermeConstruite, testSetLevel,
} from '../js/engine/index.js';
import { ileDeLaPartie } from '../js/engine/ile/jeu.js';
import { fonderVillage, garden, plantRipe, reglagesDuJeu } from './engine/aide.mjs';
import W from '../worker/src/index.js';
import { Comptes } from '../worker/src/comptes.mjs';
import { Monde } from '../worker/src/monde.mjs';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
// (en CI, DEUX_JOUEURS_OBLIGATOIRE=1 : un test sauté est un échec — il ne se périme plus en silence)
const saute = (r) => { console.log(`Test à deux sauté : ${r}`); process.exit(process.env.DEUX_JOUEURS_OBLIGATOIRE ? 1 : 0); };
const require = createRequire(import.meta.url);
let playwright = null;
for (const nom of ['playwright', '/opt/node-tools/node_modules/playwright']) { try { playwright = require(require.resolve(nom)); break; } catch { /* suivant */ } }
if (!playwright) saute('Playwright introuvable.');

// --- le jeu, servi tel quel ---
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.tmj': 'application/json', '.tsj': 'application/json' };
const serveur = createServer((req, res) => {
  const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = normalize(join(RACINE, chemin));
  if (f !== RACINE && !f.startsWith(RACINE + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${serveur.address().port}`;

// --- le Worker et ses Durable Objects ---
const baseSql = () => { const db = new DatabaseSync(':memory:'); return { exec(q, ...v) { const r = db.prepare(q).all(...v); return { toArray: () => r }; } }; };
const comptes = new Comptes({ storage: { sql: baseSql() } }, {});
const mondes = new Map(), sockets = new Map();
// (un bucket R2 en mémoire : put, get, list, delete)
const r2m = new Map();
const r2 = {
  async put(k, v, o = {}) { r2m.set(k, { v, o }); },
  async get(k) { const x = r2m.get(k); return x ? { text: async () => x.v } : null; },
  async delete(k) { r2m.delete(k); },
  async list({ prefix }) { return { objects: [...r2m.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: r2m.get(k).v.length, customMetadata: r2m.get(k).o.customMetadata })), truncated: false }; },
};
const env = {
  JEU_URL: '',   // (posée plus bas : l'adresse du serveur du jeu, où mène le lien d'invitation)
  COMPTES: { idFromName: (x) => x, get: () => ({ fetch: (r) => comptes.fetch(r) }) },
  // (les WebSockets du monde : celles que le navigateur ouvre, routées plus bas ; comme celles d'un
  // Durable Object : getWebSockets(étiquette), getTags)
  MONDES: { idFromName: (x) => x, get: (x) => {
    if (!mondes.has(x)) {
      const ctx = { storage: { sql: baseSql() }, id: { toString: () => x }, getWebSockets: (tag) => [...(sockets.get(x) || [])].filter((w) => !tag || w.compte === tag), getTags: (w) => [w.compte], waitUntil: (p) => p };
      mondes.set(x, new Monde(ctx, { SESSIONS: r2 }));   // (E-12 : les sauvegardes, dans un bucket en mémoire)
    }
    return { fetch: (r) => mondes.get(x).fetch(r) };
  } },
};
const compte = async (email) => { const l = await comptes.registre.demanderLien(email); const c = await comptes.registre.connecter(l.jeton); return { session: c.session, email, id: c.compte.id }; };
env.JEU_URL = `${BASE}/jeu.html`;
const A = await compte('alex@exemple.fr'), B = await compte('sam@exemple.fr');

// la partie solo de chacun : la ferme d'essai (F0-6)
const s0 = garden();
reglagesDuJeu();   // (le monde joue avec les réglages du jeu, comme le navigateur : B-1)
testFarmMap(s0, '42');
testFermeConstruite(s0);
addItem(s0, DATA.ATELIER.BLOCS.mur_pierre.objet, 20);
plantRipe(s0, 'potager-1', 'carotte');   // (E-5 : une carotte à récolter en ligne)
s0.poulailler.poules = 2;   // (E-6 : deux poules à nourrir, du blé)
addItem(s0, 'ble', 6);
addItem(s0, 'omelette', 2);   // (E-7 : un plat, qui se mange même avec tous ses gestes : family.js manger)
s0.outils = { hache: true, pioche: true, faux: true, canne: true };   // (E-9 : les outils de la ferme)
// (I9e : le personnage de A s'appelle Alex : c'est le nom que les autres voient, au journal et dans les avis)
Object.assign(s0.famille.membres.find((m) => m.id === s0.famille.principal) || s0.famille.membres[0], { prenom: 'Alex' });
const SAUVEGARDE = JSON.stringify({ v: s0.version, t: Date.now(), s: s0 });
// (la partie solo de B : son personnage à lui, Sam, le personnage 7 du catalogue ; c'est lui qu'il joue en ligne)
const sB = JSON.parse(JSON.stringify(s0));
const mB = sB.famille.membres.find((m) => m.id === sB.famille.principal) || sB.famille.membres[0];
Object.assign(mB, { prenom: 'Sam', perso: 7, apparence: null });
const SAUVEGARDE_B = JSON.stringify({ v: sB.version, t: Date.now(), s: sB });

let navigateur;
try { navigateur = await playwright.chromium.launch(); } catch (e) { serveur.close(); saute(`Chromium ne démarre pas (${String(e.message).split('\n')[0]}).`); }
const erreurs = [];
async function onglet(qui) {
  const ctx = await navigateur.newContext({ viewport: { width: 412, height: 860 } });
  await ctx.addInitScript(([v, c]) => { if (!sessionStorage.getItem('x')) { localStorage.setItem('ferme-save', v); localStorage.setItem('ferme-compte', JSON.stringify(c)); sessionStorage.setItem('x', 1); } sessionStorage.setItem('ferme-titre-vu', '1'); }, [qui === B ? SAUVEGARDE_B : SAUVEGARDE, { session: qui.session, email: qui.email }]);
  await ctx.route('http://127.0.0.1:8787/**', async (route) => {
    const rq = route.request();
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Prenom', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
    if (rq.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await W.fetch(new Request(rq.url(), { method: rq.method(), headers: { ...rq.headers(), origin: 'https://aluzy.github.io' }, body: rq.postData() || undefined }), env);
    return route.fulfill({ status: r.status, contentType: 'application/json', headers: cors, body: await r.text() });
  });
  await ctx.routeWebSocket(/127\.0\.0\.1:8787\/mondes\/.*\/ws/, async (ws) => {
    const u = new URL(ws.url()), id = u.pathname.split('/')[2];
    const moi = await comptes.registre.moi(u.searchParams.get('session'));
    if (!sockets.has(id)) sockets.set(id, new Set());
    const S = sockets.get(id);
    // (comme une WebSocket de Durable Object : ce qu'elle garde d'elle, E-5 : couchée ou non)
    let attache = null;
    const entree = { compte: moi.id, send: (m) => ws.send(m), close: (code, raison) => { try { ws.close({ code, reason: raison }); } catch (e) { /* (déjà fermée) */ } }, serializeAttachment: (a) => { attache = a; }, deserializeAttachment: () => attache };
    S.add(entree);
    const d = mondes.get(id);
    ws.onMessage((m) => d.webSocketMessage(entree, m));
    ws.onClose(() => { S.delete(entree); d.webSocketClose(entree, 1000); });
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erreurs.push(`${qui.email} : ${e.message}`));
  return p;
}
// (I9a, les captures : sans les messages, la bulle d'aide du début ni le bandeau du consentement : la carte et le bandeau du monde)
const pourCapture = (p) => p.evaluate(() => { if (document.getElementById('capture-style')) return; const st = document.createElement('style'); st.id = 'capture-style'; st.textContent = '#tuto-root, #consent-banner, .toast { display: none !important; }'; document.head.appendChild(st); });
const action = (p, nom, data = {}) => p.evaluate(([nom, data]) => { const x = document.createElement('button'); x.dataset.action = nom; Object.assign(x.dataset, data); document.body.appendChild(x); x.click(); x.remove(); }, [nom, data]);
// (une navigation pendant la vérification, le lien d'invitation par exemple : on réessaie)
const attendre = async (p, f, arg, ms = 20000) => { const t0 = Date.now(); for (;;) { let ok = false; try { ok = await p.evaluate(f, arg); } catch (e) { ok = false; } if (ok) return Date.now() - t0; if (Date.now() - t0 > ms) return null; await p.waitForTimeout(25); } };
// (l'île : une pièce abattue ne se coupe plus — elle n'est plus sur l'île, js/engine/monde-recolte.js surLIle)
// (l'objet de l'île sur la case de la pièce `id` : un arbre abattu y laisse sa souche, ou rien ; il revient à la
// restauration d'une sauvegarde)
const objetIle = (st, id) => { const o = lireIdMonde(id), ile = ileDeLaPartie(st); return o && ile ? ile.objet[o.Y * ile.n + o.X] : null; };
// (poser le personnage sur la case `t` de la carte, ses pieds au bas de la case, la vue sur lui : la reprise d'une
// position notée attend que sa région soit faite, js/carte/ferme/passages.js makeRetour)
const poserSur = (p, t) => p.evaluate((t) => { const sc = FarmStage.scene(), W = sc.grid.cols, at = sc.fermier.arrive((t % W) * 16 + 8, Math.floor(t / W) * 16 + 15, null, true); if (at) sc.setCentre(at.x, at.y); return FarmStage.persoCase(); }, t);
// La position notée du personnage, comme la page la note (js/ui/position.js) : celle d'un monde (`monde`), ou celle
// de la partie solo (null).
// (la page ouverte cesse d'abord de noter la sienne : elle l'écraserait avant de partir, js/carte/ferme/passages.js)
const noterPosition = (p, monde, v) => p.evaluate(([k, v]) => { try { FarmStage.scene().positionLue = false; } catch (e) { /* pas de carte */ } localStorage.setItem(k, JSON.stringify(v)); }, [monde ? `ferme-position-${monde}` : 'ferme-position', v]);
const echecs = [];
// (I9a2 : la partie confirmée d'un joueur et celle du monde, au même pas : le monde avance jusqu'à l'heure, la confirmée
// du joueur jusqu'au pas du monde — ou le monde, s'il est derrière, jusqu'au sien)
const memePas = async (p, reg) => {
  reg.avancer();
  const srv = reg.charger(), pas = pasDe(srv);
  const c = await p.evaluate(async (n) => { const E = await import('/js/engine/index.js'); const L = await import('/js/ui/en-ligne.js'); const S = L._lien().synchro; if (S.vivante && n >= E.pasDe(S.confirmee)) S.avancerConfirmee(n); return { pas: E.pasDe(S.confirmee), em: E.empreintePartie(S.confirmee) }; }, pas);
  if (c.pas === pas) return c.em === empreintePartie(srv);
  const copie = JSON.parse(JSON.stringify(srv));
  avancerJusqua(copie, c.pas);
  return c.em === empreintePartie(copie);
};
const verifie = (ok, texte) => { console.log(`${ok ? '✓' : '✗'} ${texte}`); if (!ok) echecs.push(texte); };

try {
  const pa = await onglet(A);
  await pa.goto(`${BASE}/jeu.html`);
  await attendre(pa, () => window.FarmStage && FarmStage.ready && FarmStage.ready());
  await action(pa, 'open-options');
  await attendre(pa, () => !!document.querySelector('[data-action="monde-creer"]'));
  await action(pa, 'monde-creer');
  await attendre(pa, () => /Entrer/.test((document.getElementById('compte-zone') || {}).innerText || ''));
  const idMonde = [...mondes.keys()][0];
  verifie(!!idMonde && /Entrer/.test(await pa.evaluate(() => document.getElementById('compte-zone').innerText)), '1. A a mis sa ferme en ligne, elle est dans ses mondes');
  await pa.goto(`${BASE}/jeu.html?monde=${idMonde}`);
  const pret = () => /à jour/.test((document.getElementById('en-ligne-bandeau') || {}).innerText || '') && !!(window.FarmStage && FarmStage.ready && FarmStage.ready());
  await attendre(pa, pret);
  // E-3 : le lien d'invitation, créé dans 👥
  await action(pa, 'monde-membres');
  await attendre(pa, () => !!document.querySelector('[data-action="monde-inviter"]'));
  await action(pa, 'monde-inviter');
  await attendre(pa, () => !!document.getElementById('invitation-lien'));
  const lienInvitation = await pa.evaluate(() => document.getElementById('invitation-lien').value);
  // (le lien en QR code aussi, à montrer à un ami assis à côté : js/ui/qr.js)
  const qrInvitation = await pa.evaluate(() => !!document.querySelector('.invitation-qr svg.qr path'));
  if (process.env.CAPTURES) await pa.screenshot({ path: process.env.CAPTURES + '/e3-invitation-qr.png' });
  await action(pa, 'close-modal');
  const pb = await onglet(B);
  await pb.goto(`${BASE}/jeu.html`);
  await attendre(pb, () => window.FarmStage && FarmStage.ready && FarmStage.ready());
  await pb.goto(lienInvitation);   // (le lien, dans l'onglet de B, son jeu déjà ouvert)
  await attendre(pb, () => /[?&]monde=/.test(location.search), null, 20000);
  verifie(/#invitation=/.test(lienInvitation) && qrInvitation && (await attendre(pa, pret)) !== null && (await attendre(pb, pret)) !== null && /2/.test(await pa.evaluate(() => document.getElementById('en-ligne-bandeau').innerText)), '2. B a suivi le lien d\'invitation de A (le lien, et son QR code) : les deux sont dans le monde, à jour');
  // 2b. les amis
  const voletOuvert = async (p) => { await action(p, 'amis-fermer'); await action(p, 'amis-ouvrir'); return attendre(p, () => !!document.querySelector('.amis-pied .btn'), null, 5000); };
  await voletOuvert(pa);
  await action(pa, 'amis-ajouter');
  await attendre(pa, () => !!document.querySelector('.amis-code'), null, 5000);
  const codeA = await pa.evaluate(() => document.querySelector('.amis-code').textContent);
  // (« 📤 Partager » : le QR code du lien d'ami de A, celui que B scannerait)
  await action(pa, 'amis-partager');
  await attendre(pa, () => !!document.querySelector('.amis-qr svg.qr path'), null, 3000);
  const qrAmi = await pa.evaluate(async (code) => { const Q = await import('/js/ui/qr.js'); const lien = `${location.origin}${location.pathname}#ami=${code}`; const p = document.querySelector('.amis-qr svg.qr path'), attendu = /d="([^"]+)"/.exec(Q.qrSvg(lien)); return !!p && !!attendu && p.getAttribute('d') === attendu[1]; }, codeA);
  if (process.env.CAPTURES) await pa.screenshot({ path: process.env.CAPTURES + '/e3-ami-qr.png' });
  await voletOuvert(pb);
  await action(pb, 'amis-ajouter');
  await attendre(pb, () => !!document.getElementById('amis-code'), null, 5000);
  await pb.fill('#amis-code', codeA.slice(5).toLowerCase());
  await action(pb, 'amis-envoyer');
  await attendre(pb, () => /En attente/.test(document.getElementById('amis-volet').innerText), null, 5000);
  await voletOuvert(pa);
  const demande = await attendre(pa, () => /veut être ton ami/.test(document.getElementById('amis-volet').innerText), null, 5000);
  await action(pa, 'amis-repondre', { compte: B.id, oui: '1' });
  const amisA = await attendre(pa, (id) => !!document.querySelector(`.amis-qui[data-compte="${id}"]`) && /Avec toi/.test(document.getElementById('amis-volet').innerText), B.id, 5000);
  const ligneSam = await pa.evaluate((id) => { const q = document.querySelector(`.amis-qui[data-compte="${id}"]`); return { texte: q.innerText, image: q.querySelector('.amis-av').style.backgroundImage, marche: q.querySelector('.amis-av').classList.contains('marche') }; }, B.id);
  await action(pa, 'amis-fiche', { compte: B.id });
  await attendre(pa, () => !!document.querySelector('.amis-fiche'), null, 3000);
  await action(pa, 'amis-inviter', { compte: B.id });
  const invite = await attendre(pa, () => /a reçu ton invitation/.test(document.body.innerText), null, 5000);
  await voletOuvert(pb);
  const recue = await attendre(pb, () => /t'invite sur/.test(document.getElementById('amis-volet').innerText), null, 5000);
  await action(pb, 'amis-fiche', { compte: A.id });
  const rejoindreA = await attendre(pb, () => !!document.querySelector('.amis-fiche [data-action="amis-rejoindre"]'), null, 3000);
  const sansEmail = !/@exemple/.test(await pa.evaluate(() => document.getElementById('amis-volet').innerText + document.body.innerText)) && !/@exemple/.test(await pb.evaluate(() => document.getElementById('amis-volet').innerText));
  verifie(qrAmi, `2a. « 📤 Partager » montre le QR code du lien d'ami de A (${codeA})`);
  verifie(demande !== null && amisA !== null && /Sam/.test(ligneSam.texte) && /\d/.test(ligneSam.texte) && /perso_07/.test(ligneSam.image) && ligneSam.marche && invite !== null && recue !== null && rejoindreA !== null && sansEmail,
    `2b. B a demandé A en ami par son code, A a accepté ; A voit Sam (perso 7, en ligne, avec lui), l'invite : B le reçoit et peut rejoindre la ferme de A ; aucune adresse e-mail (${JSON.stringify(ligneSam.texte)})`);
  if (process.env.CAPTURES) {
    const sansMessages = (p) => p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove()));
    for (const p of [pa, pb]) await sansMessages(p);
    await pa.screenshot({ path: process.env.CAPTURES + '/a-fiche.png' });
    await action(pa, 'amis-fiche-fermer'); await pa.waitForTimeout(300); await sansMessages(pa);
    await pa.screenshot({ path: process.env.CAPTURES + '/a-volet.png' });
    await action(pb, 'amis-fiche-fermer'); await pb.waitForTimeout(300); await sansMessages(pb);
    await pb.screenshot({ path: process.env.CAPTURES + '/b-volet.png' });
  }
  for (const p of [pa, pb]) await action(p, 'amis-fermer');
  for (const p of [pa, pb]) { await action(p, 'build-toggle'); await attendre(p, () => document.body.classList.contains('construction'), null, 5000); }
  const soloA = await pa.evaluate(() => localStorage.getItem('ferme-save'));
  const caseLibre = (p) => p.evaluate(() => { const sc = FarmStage.scene(), T0 = sc.ctx.bridge.trace, W = sc.grid.cols, v = sc.cameras.main.worldView; const cx = Math.floor((v.x + v.width / 2) / 16), cy = Math.floor((v.y + v.height / 2) / 16); for (let d = 0; d < 14; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const t = (cy + dy) * W + cx + dx; if (T0.posable(t) === 'ok') return t; } return null; });
  const voit = (t) => !!(FarmStage.scene().blocks && FarmStage.scene().blocks.has(t));
  for (const [de, vers, nom] of [[pa, pb, 'A → B'], [pb, pa, 'B → A']]) {
    await action(de, 'build-pick', { sorte: 'mur_pierre' });   // (un mur en main)
    const t = await caseLibre(de);
    await action(de, 'bloc', { case: String(t) });
    const ms = await attendre(vers, voit, t, 5000);
    verifie(ms !== null && ms < 1000, `3. un mur posé (${nom}) est vu en ${ms} ms`);
  }
  // 3b. E-4 : chacun joue son personnage (B, Sam, le 7) ; A voit celui de B là où il est, avec son prénom
  const persoB = await pb.evaluate(() => FarmStage.scene().fermier.vu() && FarmStage.scene().persoCle);
  const pieds = await pb.evaluate(() => { const v = FarmStage.scene().fermier.vu(); return v && { x: v.x, y: v.y - v.h }; });
  const msAvatar = pieds && await attendre(pa, (c) => { const e = (FarmStage.scene().presences || new Map()).get(c.id); return !!e && Math.hypot(e.img.x - c.x, e.img.y - c.y) < 4 && e.img.texture.key === 'perso_7' && e.nom.text === 'Sam'; }, { id: B.id, ...pieds }, 5000);
  verifie(persoB === 'perso_7' && msAvatar !== null && msAvatar < 3000, `3b. B joue son personnage (${persoB}) ; A le voit là où il est, avec son prénom, en ${msAvatar} ms`);
  await attendre(pa, () => !/en attente/.test(document.getElementById('en-ligne-bandeau').innerText), null, 5000);
  const reg = mondes.get(idMonde).registre;
  const confirmee = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); const L = await import('/js/ui/en-ligne.js'); return E.empreintePartie(L._lien().synchro.confirmee); });
  const em = empreintePartie(reg.charger());
  verifie((await confirmee(pa)) === em && (await confirmee(pb)) === em && reg.rev === 2, `4. les deux parties confirmées sont celle du monde (révision ${reg.rev})`);
  // 4b. E-5 : le potager, hors de Construire
  for (const p of [pa, pb]) { await action(p, 'build-toggle'); await attendre(p, () => !document.body.classList.contains('construction'), null, 5000); }
  // 3c. E-4 : B fait quelques pas : chez A, son avatar marche (les images de marche, de profil), sans à-coups
  await pb.evaluate(() => { const f = FarmStage.scene().fermier, v = f.vu(); f.goTo(v.x - 6 * 16, v.y + 3 * 16); });
  const imagesB = await pa.evaluate((id) => new Promise((ok) => {
    const vues = [], t0 = performance.now();
    const pas = () => { const e = FarmStage.scene().presences.get(id), j = FarmStage.scene().cache.json.get('perso_cases').frames; if (e) vues.push({ n: j[+e.img.frame.name], x: e.img.x }); if (performance.now() - t0 < 2400) requestAnimationFrame(pas); else ok(vues); };
    pas();
  }), B.id);
  const noms = new Set(imagesB.map((v) => v.n)), sauts = imagesB.slice(1).filter((v, i) => Math.abs(v.x - imagesB[i].x) > 12).length;
  const parSens = {};
  for (const n of noms) { const m = /^marche_(bas|haut|cote)_\d$/.exec(n || ''); if (m) parSens[m[1]] = (parSens[m[1]] || 0) + 1; }
  verifie(Math.max(0, ...Object.values(parSens)) >= 3 && sauts === 0, `3c. B fait quelques pas : chez A, son avatar marche (${JSON.stringify(parSens)} images de marche par sens, ${sauts} à-coup)`);
  const carottes = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'carotte'); });
  const avantCarottes = await carottes(pa);
  await action(pb, 'harvest', { id: 'potager-1' });
  const msRecolte = await attendre(pa, async () => { const E = await import('/js/engine/index.js'); return !E.findPlot(FF.state, 'potager-1').culture; }, null, 5000);
  await pa.waitForTimeout(400);
  const fermierA = await pa.evaluate(() => FarmStage.scene().fermier.info());
  verifie(fermierA.jobs === 0 && !fermierA.retenues.length, `4b-. le personnage de A ne refait pas la récolte de B (${fermierA.jobs} tâche, ${fermierA.retenues.length} case retenue)`);
  verifie(msRecolte !== null && (await carottes(pa)) > avantCarottes, `4b. B a récolté une carotte : A voit la parcelle vide et la récolte au coffre commun en ${msRecolte} ms`);
  // 4b'. E-6 : les bêtes
  await action(pb, 'feed-all');
  const msPoules = await attendre(pa, () => FF.state.poulailler.nourries === 2, null, 5000);
  verifie(msPoules !== null, `4b'. B a nourri les poules : A les voit nourries en ${msPoules} ms`);
  // 4b''. E-7 : la cuisine (manger sur le pouce)
  const omelettes = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'omelette'); });
  const avantRepas = await omelettes(pa);
  await action(pb, 'eat', { item: 'omelette' });
  const msRepas = await attendre(pa, async (n) => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'omelette') === n - 1; }, avantRepas, 5000);
  verifie(msRepas !== null, `4b''. B a mangé une omelette : elle quitte le coffre commun chez A en ${msRepas} ms`);
  // 4b'''. E-9 : la hache
  const bois = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'bois'); });
  const bois0 = await bois(pa);
  // (l'île est une seule grille, C17 : ses arbres et buissons sont des pièces du monde ; le buisson le plus proche de B,
  // d'un coup, par le pont de la carte comme un appui de la hache : js/ui/outils.js mondeFromStage)
  const coup = await pb.evaluate(async () => {
    const O = await import('/js/ui/outils.js');
    const sc = FarmStage.scene(), f = sc.fermier.info();
    let best = null, bd = Infinity;
    for (const x of (sc.mondeObjets || new Map()).values()) {
      if (!x.img || !x.img.visible || x.regle.geste !== 'couper' || (x.regle.coups || 1) !== 1) continue;
      const d = Math.hypot(x.fx - f.x, x.fy - f.y);
      if (d < bd) { bd = d; best = x.id; }
    }
    const r = best && O.mondeFromStage(best, { geste: 'couper', depuis: -1 });
    return { id: best, ok: !!r, morceaux: r && r.morceaux, sol: (FF.state.morceaux || []).length };
  });
  const msBois = await attendre(pa, async (n) => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'bois') > n; }, bois0, 5000);
  verifie(coup.ok && !coup.morceaux && coup.sol === 0 && msBois !== null, `4b'''. B a coupé le buisson ${coup.id} : rien au sol, le bois au coffre commun chez A en ${msBois} ms`);
  // 4b''''. E-10 : un appareil
  const etatApp = (p, id) => p.evaluate(async (i) => { const E = await import('/js/engine/index.js'); const d = E.allDevices(FF.state).find((x) => x.id === i); return d ? !!d.allume : null; }, id);
  const app = await pa.evaluate(async () => { const E = await import('/js/engine/index.js'); return E.allDevices(FF.state)[0].id; });
  const avantApp = await etatApp(pa, app);
  await action(pb, 'toggle', { id: app });
  const msApp = await attendre(pa, async (o) => { const E = await import('/js/engine/index.js'); const d = E.allDevices(FF.state).find((x) => x.id === o.id); return !!d && !!d.allume !== o.avant; }, { id: app, avant: avantApp }, 5000);
  verifie(avantApp !== null && msApp !== null, `4b''''. B a basculé l'appareil ${app} : chez A aussi en ${msApp} ms`);
  await pa.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  verifie((await pa.evaluate(() => localStorage.getItem('ferme-save'))) === soloA, '5. la partie solo de A n\'est pas touchée en ligne');
  const avant = reg.rev;
  // (un geste de l'île pas encore en ligne : annuler la fête du village ; le projet du village, qui servait ici, l'est
  // maintenant : projetVillage.*)
  await action(pa, 'vocation-fete-annuler', {});
  await pa.waitForTimeout(300);
  verifie(reg.rev === avant && /viendra bientôt/.test(await pa.evaluate(() => document.body.innerText)), '6. un geste pas encore en ligne est refusé');
  // 6b. E-11 : les rôles et le journal
  await action(pa, 'monde-membres');
  await attendre(pa, () => !!document.querySelector('[data-action="monde-role"][data-role="visiteur"]'));
  await action(pa, 'monde-role', { compte: B.id, role: 'visiteur' });
  const msRole = await attendre(pb, () => !!document.querySelector('#en-ligne-bandeau [title="Ton rôle : Visiteur"]'), null, 5000);
  const revRole = reg.rev;
  await action(pb, 'build-toggle');
  await action(pb, 'build-pick', { sorte: 'mur_pierre' });
  const t6 = await caseLibre(pb);
  await action(pb, 'bloc', { case: String(t6) });
  await pb.waitForTimeout(400);
  const refuseB = reg.rev === revRole && /Visiteur/.test(await pb.evaluate(() => document.body.innerText));
  await action(pa, 'close-modal');
  await action(pa, 'monde-journal');
  await attendre(pa, () => !!document.getElementById('journal-titre'), null, 5000);
  const journal = await pa.evaluate(() => document.querySelector('.journal-monde').innerText);
  verifie(msRole !== null && refuseB && /sam/i.test(journal) && /a posé un bloc/.test(journal), `6b. B devenu visiteur (en ${msRole} ms) : son mur refusé ; le journal de A dit qui a fait quoi`);
  await action(pa, 'close-modal');
  // 6c. E-12 : les sauvegardes
  await action(pa, 'monde-sauvegardes');
  await attendre(pa, () => !!document.getElementById('sauvegardes-titre'), null, 5000);
  const nSv = await pa.evaluate(() => document.querySelectorAll('[data-action="monde-restaurer"]').length);
  await action(pa, 'monde-sauvegarder');
  await attendre(pa, (n) => document.querySelectorAll('[data-action="monde-restaurer"]').length === n + 1, nSv, 5000);
  await action(pa, 'close-modal');
  const c0 = await carottes(pa);
  await action(pa, 'eat', { item: 'carotte' });
  await attendre(pb, async (n) => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'carotte') === n - 1; }, c0, 5000);
  await action(pa, 'monde-sauvegardes');
  await attendre(pa, () => !!document.querySelector('[data-action="monde-restaurer"]'), null, 5000);
  const cle = await pa.evaluate(() => document.querySelector('[data-action="monde-restaurer"]').dataset.cle);
  await action(pa, 'monde-restaurer', { cle });
  await action(pa, 'monde-restaurer-oui', { cle });
  const msRest = await attendre(pb, async (n) => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'carotte') === n && /restauré une sauvegarde/.test(document.body.innerText); }, c0, 5000);
  verifie(msRest !== null && (await carottes(pa)) === c0 && (await confirmee(pa)) === empreintePartie(reg.charger()) && (await confirmee(pb)) === empreintePartie(reg.charger()), `6c. A a restauré sa sauvegarde : la carotte mangée revient chez les deux (B prévenu en ${msRest} ms), les parties confirmées sont celle du monde`);
  // 7. E-3 : A retire B
  await action(pa, 'monde-membres');
  await attendre(pa, () => !!document.querySelector('[data-action="monde-retirer"]'));
  await action(pa, 'monde-retirer', { compte: B.id });
  await action(pa, 'monde-retirer-oui', { compte: B.id });
  const revenu = await attendre(pb, () => location.pathname.endsWith('jeu.html') && !/monde=/.test(location.search) && !document.getElementById('en-ligne-bandeau'), null, 15000);
  verifie(revenu !== null && !mondes.get(idMonde).registre.membre(B.id), '7. A a retiré B : sa connexion coupée, B est revenu à sa ferme solo');
  // 8. I9a : l'île partagée
  const ile = createNewGame('29', { nom: 'Île' });
  addItem(ile, DATA.ATELIER.BLOCS.mur_pierre.objet, 10);
  addItem(ile, DATA.ATELIER.BLOCS.chemin.objet, 10);   // (I9b : des chemins à poser)
  ile.outils = { ...(ile.outils || {}), hache: true, pioche: true, faux: true, canne: true };   // (I9b : la hache)
  // (l'île est une seule grille, C17 : chacun repart près du point d'apparition ; B marche vers une case à l'est, au-delà
  // de ce que la partie du monde a vu)
  const Ti = farmTerrain(ile), Wi = Ti.LARGEUR, sortie = ile.monde.ici;
  const appel = async (qui, chemin, corps) => (await W.fetch(new Request(`http://127.0.0.1:8787${chemin}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${qui.session}`, origin: 'https://aluzy.github.io' }, body: JSON.stringify(corps) }), env)).json();
  const cree = await appel(A, '/mondes', { partie: { v: ile.version, t: Date.now(), s: ile }, titre: 'L\'île' });
  const inv = cree.ok ? await appel(A, `/mondes/${cree.monde}/invitations`, { role: 'batisseur' }) : {};
  const entre = inv.ok ? await appel(B, '/rejoindre', { code: inv.code }) : {};
  const idIle = cree.monde, regIle = idIle && mondes.get(idIle).registre;
  const pres = (dx) => ({ graine: '29', x: ((sortie % Wi) + dx) * 16 + 8, y: Math.floor(sortie / Wi) * 16 + 15 });
  for (const [p, dx] of [[pa, 0], [pb, -2]]) await noterPosition(p, idIle, pres(dx));
  for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${idIle}`);
  const dedans = await attendre(pa, pret, null, 30000) !== null && await attendre(pb, pret, null, 30000) !== null;
  const ileVue = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); return !!(FF.state && FF.state.mondePartage && E.horlogeVivante(FF.state)); });
  verifie(cree.ok && entre.ok && dedans && (await ileVue(pa)) && (await ileVue(pb)),
    `8a. A a mis une île en ligne, B y est entré : les deux sont dans l'île partagée (${idIle})`);
  const caseDe = (p) => p.evaluate(() => { const i = FarmStage.scene().fermier.info(); return Math.floor((i.y - 1) / 16) * FarmStage.scene().grid.cols + Math.floor(i.x / 16); });
  // (marcher vers une case : on redemande tant qu'il n'y est pas ; il s'arrête où il peut)
  const allerA = async (p, t, ms = 20000) => {
    const t0 = Date.now();
    let avant = -1;
    while (Date.now() - t0 < ms) {
      const c = await caseDe(p);
      if (Math.abs((c % Wi) - (t % Wi)) <= 1 && Math.abs(Math.floor(c / Wi) - Math.floor(t / Wi)) <= 1) return c;
      if (c === avant && Date.now() - t0 > 4000) return c;
      avant = c;
      await p.evaluate((o) => { const f = FarmStage.scene().fermier; if (!f.info().jobs) FarmStage.scene().goHere((o.t % o.W) * 16 + 8, Math.floor(o.t / o.W) * 16 + 8); }, { t, W: Wi });
      await p.waitForTimeout(700);
    }
    return caseDe(p);
  };
  const vuAvant = regIle.charger();
  // (au-delà des 15 à 18 cases que le monde a vues autour du point d'apparition : un but après l'autre, tant qu'il n'a
  // pas marché loin — un but dans l'eau ou un bois ne se rejoint pas)
  const loin = (c) => Math.abs((c % Wi) - (sortie % Wi)) + Math.abs(Math.floor(c / Wi) - Math.floor(sortie / Wi));
  let cb = await caseDe(pb);
  for (const [dx, dy] of [[26, 0], [0, 26], [-24, 0], [0, -24], [20, 20], [-20, 20], [20, -20], [-20, -20]]) {
    if (loin(cb) >= 16) break;
    cb = await allerA(pb, sortie + dx + dy * Wi, 25000);
  }
  const vueB = await pb.evaluate(() => { const v = FarmStage.scene().cameras.main.worldView; return { x: v.x, y: v.y, l: v.width, h: v.height }; });
  const vueSuit = (cb % Wi) * 16 >= vueB.x && (cb % Wi) * 16 <= vueB.x + vueB.l && Math.floor(cb / Wi) * 16 >= vueB.y && Math.floor(cb / Wi) * 16 <= vueB.y + vueB.h;
  const bandeauB = await attendre(pb, () => /à jour/.test(document.getElementById('en-ligne-bandeau').innerText), null, 5000);
  const brouillardB = await pb.evaluate(async (o) => { const E = await import('/js/engine/index.js'); return { ici: E.caseVue(FF.state, o.c), garde: (localStorage.getItem('ferme-brouillard-' + o.id) || '').length }; }, { c: cb, id: idIle });
  brouillardB.neuf = !caseVue(vuAvant, cb);
  brouillardB.em = await memePas(pb, regIle);
  verifie(cb !== sortie - 2 && vueSuit && bandeauB !== null && brouillardB.ici && brouillardB.garde > 0 && brouillardB.em,
    `8b. B a marché (case ${cb % Wi},${Math.floor(cb / Wi)}) : la vue le suit, son brouillard s'ouvre chez lui et se garde (${JSON.stringify(brouillardB)}) ; sa partie confirmée est celle du monde`);
  const ca = await allerA(pa, cb + 2 * Wi);
  const piedsDe = (p) => p.evaluate(() => { const v = FarmStage.scene().fermier.vu(); return v && { x: v.x, y: v.y - v.h }; });
  const voitLAutre = (p, id, pieds) => attendre(p, (c) => { const e = (FarmStage.scene().presences || new Map()).get(c.id); return !!e && Math.hypot(e.img.x - c.x, e.img.y - c.y) < 6; }, { id, ...pieds }, 6000);
  const aVoitB = await voitLAutre(pa, B.id, await piedsDe(pb)), bVoitA = await voitLAutre(pb, A.id, await piedsDe(pa));
  verifie(aVoitB !== null && bVoitA !== null, `8c. A l'a rejoint (case ${ca % Wi},${Math.floor(ca / Wi)}) : chacun voit l'autre là où il est (A voit B en ${aVoitB} ms, B voit A en ${bVoitA} ms)`);
  if (process.env.CAPTURES) {
    for (const p of [pa, pb]) { await pourCapture(p); await p.waitForTimeout(800); }
    await pb.screenshot({ path: process.env.CAPTURES + '/ile-invite.png' });
    await pa.screenshot({ path: process.env.CAPTURES + '/ile-hote.png' });
  }
  // 10. I9b : les changements de l'île. A et B sont l'un près de l'autre.
  {
    // (une pièce du monde que les deux cartes dessinent, à prendre avec la hache, la plus proche de A : `coups` coups)
    const pieceVue = (p, coups, sauf = []) => p.evaluate((o) => {
      const sc = FarmStage.scene(), f = sc.fermier.info();
      let best = null, bd = Infinity;
      for (const x of (sc.mondeObjets || new Map()).values()) {
        if (!x.img || !x.img.visible || x.regle.geste !== 'couper' || (x.regle.coups || 1) !== o.coups || o.sauf.includes(x.id)) continue;
        const d = Math.hypot(x.fx - f.x, x.fy - f.y);
        if (d < bd) { bd = d; best = x.id; }
      }
      return best;
    }, { coups, sauf });
    const vuePar = (p, id) => p.evaluate((i) => !!(FarmStage.scene().mondeObjets || new Map()).get(i), id);
    // (le geste par le pont de la carte, comme un appui de la hache : js/ui/outils.js mondeFromStage)
    const couper = (p, id) => p.evaluate(async (i) => { const O = await import('/js/ui/outils.js'); const r = O.mondeFromStage(i, { geste: 'couper', depuis: -1 }); return r ? { ok: true, tombe: !!r.tombe, items: r.items || null } : { ok: false }; }, id);
    const boisDe = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); return E.countItem(FF.state, 'bois'); });
    // 10a. A abat un arbre : B le voit tomber
    let arbre = null;
    for (const c of [3, 2, 4]) { const id = await pieceVue(pa, c); if (id && await vuePar(pb, id)) { arbre = id; break; } }
    const nCoups = arbre ? Number((await pa.evaluate((i) => FarmStage.scene().mondeObjets.get(i).regle.coups, arbre)) || 1) : 0;
    const boisB0 = await boisDe(pb);
    const chutesB0 = await pb.evaluate(() => FarmStage.scene().chutesDistantes || 0);
    const arbreCase = arbre ? (() => { const o = lireIdMonde(arbre), ile = ileDeLaPartie(regIle.charger()); return o.Y * ile.n + o.X; })() : -1;
    const objetArbre = arbre ? objetIle(regIle.charger(), arbre) : null;
    let dernier = null, t0 = 0;
    // (les coups qu'il faut dépendent aussi de la hache et de l'arbre, js/engine/monde-recolte.js : on frappe jusqu'à ce
    // qu'il tombe, au plus quatre fois son compte)
    let frappes = 0;
    for (let k = 0; arbre && k < nCoups * 4; k++) {
      t0 = Date.now();
      dernier = await couper(pa, arbre);
      frappes++;
      if (!dernier.ok || dernier.tombe) break;
      await pa.waitForTimeout(250);
    }
    // (sur l'île, l'arbre abattu l'est dans l'île même, js/engine/monde-recolte.js recolterSurLIle : chez B, il tombe ou
    // s'efface de la carte)
    const msChute = arbre ? await attendre(pb, async (o) => { const J = await import('/js/engine/ile/jeu.js'), ile = J.ileDeLaPartie(FF.state); return ile.objet[o.i] !== o.avant; }, { i: arbreCase, avant: objetArbre }, 3000) : null;
    const msVu = msChute === null ? null : Date.now() - t0;
    // (et chez B, l'arbre tombe sous ses yeux, il ne s'efface pas d'un coup : js/carte/ferme/vegetation.js vegetationCases)
    const chuteB = await attendre(pb, (n) => (FarmStage.scene().chutesDistantes || 0) > n, chutesB0, 3000);
    if (process.env.CAPTURES && arbre) {
      await pb.waitForTimeout(250);
      for (const p of [pa, pb]) await pourCapture(p);
      await pb.screenshot({ path: process.env.CAPTURES + '/i9b-invite-arbre-tombe.png' });
    }
    const boisB = await attendre(pb, (n) => import('/js/engine/index.js').then((E) => E.countItem(FF.state, 'bois') > n), boisB0, 3000);
    verifie(!!arbre && dernier && dernier.ok && dernier.tombe && msChute !== null && msVu < 1000 && chuteB !== null && boisB !== null && (await memePas(pa, regIle)) && (await memePas(pb, regIle)),
      `10a. A a abattu l'arbre ${arbre} (${frappes} coups de hache) : B le voit abattu ${msVu} ms après le dernier coup, et tomber${chuteB === null ? ' (PAS de chute chez B)' : ''} ; le bois au coffre commun chez B ; les parties confirmées sont celle du monde ${dernier && dernier.ok ? '' : JSON.stringify(dernier)}`);
    // 10b. les deux sur le même buisson, au même instant : un seul gagne
    let buisson = null;
    for (const sauf of [[arbre]]) { const id = await pieceVue(pb, 1, sauf); if (id && await vuePar(pa, id)) buisson = id; }
    const boisMonde0 = countItem(regIle.charger(), 'bois'), revB0 = regIle.rev;
    const [ra, rb] = buisson ? await Promise.all([couper(pa, buisson), couper(pb, buisson)]) : [{}, {}];
    await pa.waitForTimeout(800);
    const gagnants = [...regIle.tous('SELECT cmd FROM journal WHERE rev > ?', revB0)].map((e) => JSON.parse(e.cmd)).filter((c) => c.type === 'monde.recolter' && c.args.piece === buisson).length;
    const revs = async () => [regIle.rev, ...(await Promise.all([pa, pb].map((p) => p.evaluate(async () => (await import('/js/ui/en-ligne.js'))._lien().synchro.rev))))];
    const revs0 = await revs(), memeA = await memePas(pa, regIle), memeB = await memePas(pb, regIle);
    const unSeul = gagnants === 1 && countItem(regIle.charger(), 'bois') > boisMonde0 && memeA && memeB;
    const attenteVide = await pb.evaluate(async () => { const L = await import('/js/ui/en-ligne.js'); return L._lien().synchro.enAttente.length === 0; }) && await pa.evaluate(async () => { const L = await import('/js/ui/en-ligne.js'); return L._lien().synchro.enAttente.length === 0; });
    const boisAB = [await boisDe(pa), await boisDe(pb), countItem(regIle.charger(), 'bois')];
    // (I9d : « au même instant » se joue à quelques millisecondes : si l'événement de l'un arrive chez l'autre avant que son coup
    // parte, sa partie locale le refuse déjà — le buisson est pris — ; c'est le même conflit, tranché plus tôt)
    verifie(!!buisson && (ra.ok || rb.ok) && unSeul && attenteVide && boisAB[0] === boisAB[2] && boisAB[1] === boisAB[2],
      `10b. A et B coupent le même buisson (${buisson}) au même instant : le monde n'en garde qu'un (${gagnants} au journal), l'autre coup est annulé ; le bois une seule fois, le même chez les deux (${boisAB.join(' / ')}) ${JSON.stringify({ a: ra.ok, b: rb.ok, unSeul, attenteVide, memeA, memeB, revs: revs0 })}`);
    // 10c. un chemin posé par B, vu chez A
    const posee = await pb.evaluate(async () => {
      const E = await import('/js/engine/index.js'), C = await import('/js/ui/commandes.js');
      const sc = FarmStage.scene(), f = sc.fermier.info(), W = E.farmTerrain(FF.state).LARGEUR;
      const c0 = Math.floor((f.y - 1) / 16) * W + Math.floor(f.x / 16);
      for (let d = 2; d < 8; d++) for (const c of [c0 + d * W, c0 - d * W, c0 + d, c0 - d]) {
        if (!E.poseStatus(FF.state, 'chemin', c).ok) continue;
        const r = C.executer('bloc.poser', { sorte: 'chemin', case: c });
        return { case: c, ok: r.ok, erreur: r.error || '' };
      }
      return { case: null, ok: false, erreur: 'pas de case' };
    });
    const msChemin = posee.ok ? await attendre(pa, (c) => (FF.state.sols || {})[c] === 'chemin', posee.case, 3000) : null;
    const monde = posee.ok && (regIle.charger().sols || {})[posee.case] === 'chemin';
    if (process.env.CAPTURES && posee.ok) {
      await pa.waitForTimeout(600);
      for (const p of [pa, pb]) await pourCapture(p);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9b-hote-chemin.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9b-invite-chemin.png' });
    }
    verifie(posee.ok && msChemin !== null && monde && (await memePas(pa, regIle)), `10c. B a posé un chemin (case ${posee.case}) : A le voit en ${msChemin} ms ; le monde l'a dans ses chemins (${posee.erreur})`);
    // 10d. le bandeau d'I9a est retiré ; chacun garde son brouillard
    const bandeaux = [await pa.evaluate(() => document.getElementById('en-ligne-bandeau').innerText), await pb.evaluate(() => document.getElementById('en-ligne-bandeau').innerText)];
    const vuDe = (p) => p.evaluate(async () => { const L = await import('/js/ui/en-ligne.js'); return { locale: FF.state.monde.vu, confirmee: L._lien().synchro.confirmee.monde.vu }; });
    verifie(bandeaux.every((t) => !/rien d'autre/.test(t) && /à jour/.test(t)), `10d. plus de bandeau « rien d'autre n'est encore synchronisé » (A : « ${bandeaux[0].replace(/\s+/g, ' ')} »)`);
    // (lu jusqu'à 3 s : un événement du monde en route entre la lecture du monde et celle des pages, sur une machine lente)
    let vuA, vuB, vuMonde, brouillardOk = false;
    for (let t0 = Date.now(); !brouillardOk && Date.now() - t0 < 3000; await pa.waitForTimeout(100)) {
      [vuA, vuB, vuMonde] = [await vuDe(pa), await vuDe(pb), regIle.charger().monde.vu];
      // (A et B côte à côte depuis 8c peuvent avoir vu les mêmes régions : leurs brouillards ne diffèrent alors pas ; ce qui
      // compte, c'est que ni l'un ni l'autre n'aille dans le monde, ni dans sa partie confirmée)
      brouillardOk = vuA.confirmee === vuMonde && vuB.confirmee === vuMonde && vuA.locale !== vuMonde && vuB.locale !== vuMonde;
    }
    // (le nombre de cases vues : les bits à 1)
    const court = (v) => (typeof v === 'string' ? [...Buffer.from(v, 'base64')].reduce((n, o) => n + o.toString(2).split('1').length - 1, 0) : String(v));
    verifie(brouillardOk,
      `10e. le brouillard reste à chacun : la partie confirmée de chacun a le vu du monde, sa partie locale le sien (${court(vuA.locale)} et ${court(vuB.locale)} régions vues, le monde ${court(vuMonde)} ; ${vuA.locale === vuB.locale ? 'les mêmes : ils sont côte à côte' : 'pas les mêmes'})${brouillardOk ? '' : ' ' + JSON.stringify({ monde: court(vuMonde), confA: court(vuA.confirmee), confB: court(vuB.confirmee), locA: court(vuA.locale), locB: court(vuB.locale), confA_monde: vuA.confirmee === vuMonde, confB_monde: vuB.confirmee === vuMonde, locA_monde: vuA.locale === vuMonde, locB_monde: vuB.locale === vuMonde, locA_locB: vuA.locale === vuB.locale })}`);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) await pourCapture(p);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9b-hote.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9b-invite.png' });
    }
  }
  // 11. I9c : le port et la caisse en ligne (une île de 29, le jour 3 : un jour de bac ; à 7 h 30, il accoste à 9 h)
  {
    const ile3 = createNewGame('29', { nom: 'Île' });
    testSetLevel(ile3, 5);   // (le commerce du port s'ouvre au niveau 3)
    fonderVillage(ile3);   // (la place et le port de l'île, posés : le port ne s'ouvre qu'à un village fondé)
    ile3.day = 3;
    ile3.awakeMs = Math.round((7.5 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000);
    addItem(ile3, 'carotte', 12);
    addItem(ile3, 'bois', 6);
    const cree3 = await appel(A, '/mondes', { partie: { v: ile3.version, t: Date.now(), s: ile3 }, titre: 'L\'île du port' });
    const inv3 = cree3.ok ? await appel(A, `/mondes/${cree3.monde}/invitations`, { role: 'batisseur' }) : {};
    const entre3 = inv3.ok ? await appel(B, '/rejoindre', { code: inv3.code }) : {};
    const reg3 = cree3.ok && mondes.get(cree3.monde).registre;
    const comptoir = reg3 && comptoirDuPort(reg3.charger());
    // (un geste joué par la page, à la case du personnage, comme un bouton de la fenêtre du port)
    const jouerIci = (p, type, args = {}) => p.evaluate(async ([type, args]) => { const C = await import('/js/ui/commandes.js'); const r = C.executer(type, { ...args, case: Math.max(0, FarmStage.persoCase()) }); return { ok: !!r.ok, erreur: r.error || '', n: r.n, gain: r.gain }; }, [type, args]);
    const attendreMonde = async (f, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return Date.now() - t0; await pa.waitForTimeout(25); } return null; };
    const sansAide = (p) => p.evaluate(() => { if (document.getElementById('capture-style2')) return; const st = document.createElement('style'); st.id = 'capture-style2'; st.textContent = '#tuto-root, #consent-banner { display: none !important; }'; document.head.appendChild(st); });
    // 11a. les deux dans l'île du port (le stock est commun : les carottes et le bois de la partie)
    // (la position de chacun dans ce monde, à part de celle de sa partie solo : js/ui/position.js, ferme-position-<monde>)
    for (const [p, dx] of [[pa, 0], [pb, -2]]) await noterPosition(p, cree3.monde, pres(dx));
    for (const p of [pa, pb]) await noterPosition(p, null, { graine: '29', x: 8, y: 15 });
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${cree3.monde}`);
    const dedans3 = await attendre(pa, pret, null, 30000) !== null && await attendre(pb, pret, null, 30000) !== null;
    await pa.waitForTimeout(1500);
    const repris = [], ouSont = [];
    for (const [p, dx] of [[pa, 0], [pb, -2]]) { const c = await p.evaluate(() => FarmStage.persoCase()), t = sortie + dx; ouSont.push([c, t]); repris.push(Math.abs((c % Wi) - (t % Wi)) + Math.abs(Math.floor(c / Wi) - Math.floor(t / Wi)) <= 2); }
    verifie(repris.every(Boolean), `11a'. chacun reprend le monde là où il l'avait quitté (sa position dans ce monde, pas celle de sa partie solo)${repris.every(Boolean) ? '' : ` ${JSON.stringify(ouSont)}`}`);
    const w3 = reg3.charger();
    verifie(cree3.ok && entre3.ok && dedans3 && !!comptoir && countItem(w3, 'carotte') >= 12 && countItem(w3, 'bois') >= 6,
      `11a. les deux joueurs dans l'île du port ; le stock commun a ses carottes et son bois`);
    // 11b. les deux au port, devant le comptoir (chacun repart là où sa page l'a vu en dernier : on l'y pose)
    const auPort = (k) => ({ graine: '29', x: ((comptoir.devant % Wi) + k) * 16 + 8, y: Math.floor(comptoir.devant / Wi) * 16 + 15 });
    for (const [p, k] of [[pa, 0], [pb, 1]]) await noterPosition(p, cree3.monde, auPort(k));
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${cree3.monde}`);
    const auPort3 = await attendre(pa, pret, null, 30000) !== null && await attendre(pb, pret, null, 30000) !== null;
    for (const [p, k] of [[pa, 0], [pb, 1]]) await poserSur(p, comptoir.devant + k);
    await pa.waitForTimeout(500);
    const ouvert = (p) => p.evaluate(async () => { const P = await import('/js/engine/index.js'); return { ici: FarmStage.persoCase(), raison: P.portOuvert(FF.state, FarmStage.persoCase()).raison, ok: P.portOuvert(FF.state, FarmStage.persoCase()).ok, aQuai: !!(P.etatBac(FF.state) || {}).aQuai, pas: P.pasDe(FF.state) }; });
    const [oa, ob] = [await ouvert(pa), await ouvert(pb)];
    const aVoit3 = await voitLAutre(pa, B.id, await piedsDe(pb)), bVoit3 = await voitLAutre(pb, A.id, await piedsDe(pa));
    verifie(auPort3 && oa.ok && ob.ok && aVoit3 !== null && bVoit3 !== null, `11b. les deux joueurs au port, au comptoir (ouvert chez chacun), chacun voit l'autre ; le bac ${oa.aQuai ? 'est déjà à quai' : 'n\'est pas encore là'} (pas ${oa.pas}) ${oa.ok && ob.ok ? '' : JSON.stringify({ oa, ob, devant: comptoir.devant })}`);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) { await pourCapture(p); await p.waitForTimeout(600); }
      await pa.screenshot({ path: process.env.CAPTURES + '/i9c-hote-port.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9c-invite-port.png' });
    }
    // 11c. le bac accoste à 9 h : chacun le voit arriver au même pas, à quai chez les deux
    const accoste = {};
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && !(accoste.A && accoste.B);) {
      for (const [q, p] of [['A', pa], ['B', pb]]) { if (accoste[q]) continue; const o = await ouvert(p); if (o.aQuai) accoste[q] = o; }
      await pa.waitForTimeout(100);
    }
    const quaiMonde = reg3.avancer() && !!etatBac(reg3.charger()).aQuai;
    verifie(!!accoste.A && !!accoste.B && (oa.aQuai || accoste.A.pas === accoste.B.pas) && quaiMonde, `11c. le bac à quai, vu par les deux ${oa.aQuai ? '' : `au même pas (A : ${accoste.A && accoste.A.pas}, B : ${accoste.B && accoste.B.pas})`} et par le monde`);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) { await pourCapture(p); await p.waitForTimeout(8000 / 2); }
      await pa.screenshot({ path: process.env.CAPTURES + '/i9c-hote-bac.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9c-invite-bac.png' });
    }
    // 11d. A vend ses carottes, B son bois : la caisse commune monte de la somme juste, chez l'autre aussi ; le journal dit qui a vendu quoi
    for (const p of [pa, pb]) await p.evaluate(() => { const st = document.getElementById('capture-style'); if (st) st.remove(); });
    await sansAide(pb);
    await pb.evaluate(async () => { const W = await import('/js/ui/stage-windows.js'); W.openStageWindow('comptoir'); });
    const p0 = reg3.charger().pieces;
    const venteA = await jouerIci(pa, 'port.vendre', { objet: 'carotte', quantite: 12 });
    const msCaisseB = await attendre(pb, (v) => FF.state.pieces === v && /a vendu 12 .*carotte au port/.test(document.body.innerText), p0 + (venteA.gain || 0), 5000);
    if (process.env.CAPTURES) { await pb.waitForTimeout(400); await pb.screenshot({ path: process.env.CAPTURES + '/i9c-invite-caisse.png' }); }
    const venteB = await jouerIci(pb, 'port.vendre', { objet: 'bois', quantite: 6 });
    const msCaisseA = await attendre(pa, (v) => FF.state.pieces === v, p0 + (venteA.gain || 0) + (venteB.gain || 0), 5000);
    await attendreMonde(() => reg3.charger().pieces === p0 + (venteA.gain || 0) + (venteB.gain || 0));
    const caisses = [reg3.charger().pieces, await pa.evaluate(() => FF.state.pieces), await pb.evaluate(() => FF.state.pieces)];
    await action(pa, 'monde-journal');
    const journal3 = await attendre(pa, () => /a vendu 6 .*bois au port/.test(document.body.innerText) && /a vendu 12 .*carotte au port/.test(document.body.innerText), null, 5000);
    // (qui : le journal du monde, par compte — les noms montrés sont ceux des personnages)
    const qui3 = reg3.journal(A.id).evts.filter((e) => e.type === 'port.vendre').map((e) => [e.acteur === A.id ? 'A' : e.acteur === B.id ? 'B' : '?', e.bilan.objet]);
    const texteJournal = await pa.evaluate(() => (document.querySelector('.journal-monde') || {}).innerText || '');
    verifie(venteA.ok && venteB.ok && venteA.gain > 0 && venteB.gain > 0 && msCaisseB !== null && msCaisseA !== null && caisses.every((x) => x === p0 + venteA.gain + venteB.gain) && journal3 !== null && JSON.stringify(qui3) === JSON.stringify([['B', 'bois'], ['A', 'carotte']]) && /carotte/.test(texteJournal) && /bois/.test(texteJournal) && (await memePas(pa, reg3)) && (await memePas(pb, reg3)),
      `11d. A vend ses carottes (+${venteA.gain}), B son bois (+${venteB.gain}) : la caisse commune monte de la somme juste (${p0} → ${caisses[0]}) chez l'autre en ${msCaisseB} ms et ${msCaisseA} ms ; le journal dit qui a vendu quoi`);
    if (process.env.CAPTURES) {
      await sansAide(pa); await pa.waitForTimeout(300);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9c-journal.png' });
    }
    await action(pa, 'close-modal');
  }
  // 9. I9a2 : l'horloge commune d'une île
  {
    const ile2 = createNewGame('31', { nom: 'Île' });
    testSetLevel(ile2, 5);
    for (const st of ['foyer', 'cuisine']) testBatir(ile2, st);
    for (const ing of DATA.RECETTES.omelette.ingredients) addItem(ile2, ing.item, ing.qte * 10);
    ile2.awakeMs = (21 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;   // (21 h)
    const cree2 = await appel(A, '/mondes', { partie: { v: ile2.version, t: Date.now(), s: ile2 }, titre: 'L\'île du soir' });
    const inv2 = cree2.ok ? await appel(A, `/mondes/${cree2.monde}/invitations`, { role: 'batisseur' }) : {};
    const entre2 = inv2.ok ? await appel(B, '/rejoindre', { code: inv2.code }) : {};
    const id2 = cree2.monde, reg2 = id2 && mondes.get(id2).registre;
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${id2}`);
    const dedans2 = (await attendre(pa, pret, null, 30000)) !== null && (await attendre(pb, pret, null, 30000)) !== null;
    const heure = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); return { pas: E.pasDe(FF.state), h: E.clockHours(FF.state), jour: FF.state.day, nuit: E.nightActive(FF.state) }; });
    const h0 = [await heure(pa), await heure(pb)];
    await pa.waitForTimeout(6000);
    const h1 = [await heure(pa), await heure(pb)];
    reg2.avancer();
    const pasMonde = pasDe(reg2.charger());
    verifie(cree2.ok && entre2.ok && dedans2 && h1[0].pas > h0[0].pas && h1[1].pas > h0[1].pas && Math.abs(h1[0].pas - h1[1].pas) <= 1 && Math.abs(h1[0].pas - pasMonde) <= 1,
      `9a. l'île du soir en ligne (${id2}) : l'heure avance chez les deux et reste celle du monde (A ${h0[0].h.toFixed(2)} → ${h1[0].h.toFixed(2)} h, B ${h0[1].h.toFixed(2)} → ${h1[1].h.toFixed(2)} h ; pas ${h1[0].pas} / ${h1[1].pas}, le monde ${pasMonde})`);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) { await pourCapture(p); await p.waitForTimeout(500); }
      await pa.screenshot({ path: process.env.CAPTURES + '/i9a2-hote-soir.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9a2-invite-soir.png' });
    }
    // 9b. une omelette lancée par B : prête chez les deux à son heure (le pas où la cuisine se libère, noté par chacun)
    const guetter = (p) => p.evaluate(async () => { const E = await import('/js/engine/index.js'); window.__prete = null; const voir = () => { const st = FF.state.stations.cuisine; if (st && !st.tache) { window.__prete = { pas: E.pasDe(FF.state), h: E.clockHours(FF.state) }; return; } requestAnimationFrame(voir); }; requestAnimationFrame(voir); });
    const lance = await pb.evaluate(async () => { const E = await import('/js/engine/index.js'); const C = await import('/js/ui/commandes.js'); const r = C.executer('cuisine.lancer', { recette: 'omelette' }); return { ok: r.ok, erreur: r.error || '', pas: E.pasDe(FF.state), h: E.clockHours(FF.state) }; });
    await attendre(pa, () => !!(FF.state.stations.cuisine && FF.state.stations.cuisine.tache), null, 5000);
    for (const p of [pa, pb]) await guetter(p);
    const prA = await attendre(pa, () => !!window.__prete, null, 20000), prB = await attendre(pb, () => !!window.__prete, null, 20000);
    const [pretA, pretB] = [await pa.evaluate(() => window.__prete), await pb.evaluate(() => window.__prete)];
    const om = [...reg2.tous('SELECT cmd FROM journal')].map((e) => JSON.parse(e.cmd)).find((c) => c.type === 'cuisine.lancer');
    const attendu = om ? om.pas + Math.ceil((DATA.RECETTES.omelette.temps * 1000) / DATA.VILLAGE.EN_LIGNE.PAS_MS) : null;
    verifie(lance.ok && prA !== null && prB !== null && pretA.pas === attendu && pretB.pas === attendu && pretA.h === pretB.h,
      `9b. B a lancé une omelette à ${lance.h.toFixed(2)} h (le monde l'a jouée au pas ${om && om.pas}) : prête chez A et chez B au pas ${attendu}, à ${pretA && pretA.h.toFixed(2)} h (${JSON.stringify({ lance, pretA, pretB })})`);
    if (process.env.CAPTURES) {
      // (le mot « prêt ! » de chacun : les messages, cette fois, montrés)
      for (const p of [pa, pb]) await p.evaluate(() => { const st = document.getElementById('capture-style'); if (st) st.remove(); const t = document.getElementById('tuto-root'); if (t) t.style.display = 'none'; });
      await pa.screenshot({ path: process.env.CAPTURES + '/i9a2-hote-plat.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9a2-invite-plat.png' });
    }
    // 9c. la nuit tombe seule à 22 h, chez les deux
    const nuitA = await attendre(pa, async () => { const E = await import('/js/engine/index.js'); return E.nightActive(FF.state); }, null, 45000);
    const nuitB = await attendre(pb, async () => { const E = await import('/js/engine/index.js'); return E.nightActive(FF.state); }, null, 10000);
    verifie(nuitA !== null && nuitB !== null, '9c. la nuit tombe seule à 22 h, chez les deux');
    // 9d. A se couche, B non : la nuit garde son pas
    const jour2 = (await heure(pa)).jour;
    await action(pa, 'monde-coucher');
    await attendre(pb, () => /1\/2/.test(document.getElementById('en-ligne-bandeau').innerText), null, 5000);
    const n0 = await heure(pa);
    await pa.waitForTimeout(5200);
    const n1 = await heure(pa);
    const unSeul = !reg2.charger().horloge.sommeil && n1.pas - n0.pas <= 2 && n1.jour === n0.jour;
    verifie(unSeul && /1\/2/.test(await pb.evaluate(() => document.getElementById('en-ligne-bandeau').innerText)), `9d. A couché, B debout (1/2) : la nuit garde son pas (${n1.pas - n0.pas} pas en 5 s)`);
    // 9e. B se couche : la nuit file, le matin vient chez les deux
    const t0 = Date.now();
    await action(pb, 'monde-coucher');
    await attendre(pa, () => /Couché 2\/2/.test(document.getElementById('en-ligne-bandeau').innerText), null, 5000);
    if (process.env.CAPTURES) {
      await pa.waitForTimeout(2500);
      for (const p of [pa, pb]) await pourCapture(p);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9a2-hote-nuit.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9a2-invite-nuit.png' });
    }
    const matinA = await attendre(pa, (j) => FF.state.day === j + 1 && !FF.state.nuitEnCours, jour2, 70000);
    const matinB = await attendre(pb, (j) => FF.state.day === j + 1 && !FF.state.nuitEnCours, jour2, 10000);
    const duree = (Date.now() - t0) / 1000;
    await pa.waitForTimeout(1500);
    reg2.avancer();
    const leve = !/Couché/.test(await pa.evaluate(() => document.getElementById('en-ligne-bandeau').innerText)) && !reg2.charger().horloge.sommeil;
    const memes = (await memePas(pa, reg2)) && (await memePas(pb, reg2));
    verifie(matinA !== null && matinB !== null && duree < 60 && leve && memes, `9e. B couché aussi : la nuit file, le jour ${jour2 + 1} se lève chez les deux en ${duree.toFixed(0)} s (8 h de nuit) ; chacun est levé ; les parties confirmées sont celle du monde, au même pas`);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) { await pourCapture(p); await p.waitForTimeout(500); }
      await pa.screenshot({ path: process.env.CAPTURES + '/i9a2-hote-matin.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9a2-invite-matin.png' });
    }
  }
  // 12. I9d : les villageois en ligne
  {
    const ile3 = createNewGame('31', { nom: 'Île' });
    testSetLevel(ile3, 5);
    testBatir(ile3, 'foyer');
    for (let k = 0; k < 3; k++) { testMaisonVillageois(ile3); arriverVillageois(ile3, { direct: true }); }
    addItem(ile3, 'pain', 80);
    addItem(ile3, 'pomme', 10);
    ile3.outils = { ...(ile3.outils || {}), hache: true, pioche: true, faux: true };
    villageoisDe(ile3).forEach((v, i) => { const [t, o] = [['bois', 'hache'], ['pierre', 'pioche'], ['fauchage', 'faux']][i]; donnerOutil(ile3, v.id, o); attribuer(ile3, v.id, t); });
    ile3.awakeMs = (10.4 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;   // (10 h 24 : au travail)
    const cree3 = await appel(A, '/mondes', { partie: { v: ile3.version, t: Date.now(), s: ile3 }, titre: 'Le village' });
    const inv3 = cree3.ok ? await appel(A, `/mondes/${cree3.monde}/invitations`, { role: 'jardinier' }) : {};
    const entre3 = inv3.ok ? await appel(B, '/rejoindre', { code: inv3.code }) : {};
    const id3 = cree3.monde, reg3 = id3 && mondes.get(id3).registre;
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${id3}`);
    const dedans3 = (await attendre(pa, pret, null, 30000)) !== null && (await attendre(pb, pret, null, 30000)) !== null;
    const nVg = villageoisDe(ile3).length;
    await attendre(pa, (n) => (FarmStage.scene().villageoisVus || new Map()).size >= n, nVg, 10000);
    await attendre(pb, (n) => (FarmStage.scene().villageoisVus || new Map()).size >= n, nVg, 10000);
    // ce que chacun voit : où le moteur met chaque villageois à l'heure affichée (son état, son lieu), où la scène le dessine
    const vus = (p) => p.evaluate(async () => {
      const E = await import('/js/engine/index.js'), S = await import('/js/ui/stage.js');
      const sc = FarmStage.scene(), h = S.heureDuJour(), out = {};
      for (const [id, m] of sc.villageoisVus || new Map()) {
        const q = E.positionVillageois(FF.state, id, h);
        out[id] = { etat: q && q.etat, lieu: q && q.lieu ? q.lieu.case ?? null : null, x: Math.round(m.x), y: Math.round(m.y) };
      }
      return { h, pas: E.pasDe(FF.state), v: out };
    });
    // (les deux au même instant : on relève quand les deux pages sont au même pas, loin d'un bord de pas)
    const ensemble = async () => {
      for (let k = 0; k < 40; k++) {
        const [x, y] = await Promise.all([vus(pa), vus(pb)]);
        if (x.pas === y.pas && Math.abs(x.h - y.h) < 0.05) return [x, y];
        await pa.waitForTimeout(300);
      }
      return Promise.all([vus(pa), vus(pb)]);
    };
    // (les captures : la fenêtre du moment fermée, la vue posée sur le premier villageois — la caméra ne suit plus le personnage)
    // (les captures : la fenêtre du moment fermée ; chacun est allé près du premier villageois, la vue le suit)
    const versVillageois = (p) => p.evaluate(() => { const sc = FarmStage.scene(), m = (sc.villageoisVus || new Map()).get('vg-1'); if (m) sc.goHere(Math.round(m.x) + 24, Math.round(m.y) + 40); });
    const capture = async (p, nom) => {
      await action(p, 'close-modal');
      await pourCapture(p);
      await p.screenshot({ path: `${process.env.CAPTURES}/${nom}.png` });
    };
    const captures = async (k) => {
      await Promise.all([versVillageois(pa), versVillageois(pb)]);
      await pa.waitForTimeout(6000);
      await Promise.all([capture(pa, `i9d-hote-${k}`), capture(pb, `i9d-invite-${k}`)]);   // (au même instant)
    };
    const compare = ([x, y]) => {
      const ids = Object.keys(x.v);
      const memes = ids.every((id) => y.v[id] && y.v[id].etat === x.v[id].etat && y.v[id].lieu === x.v[id].lieu);
      const ecart = Math.max(0, ...ids.map((id) => (y.v[id] ? Math.hypot(y.v[id].x - x.v[id].x, y.v[id].y - x.v[id].y) : 1e9)));
      return { memes, ecart: Math.round(ecart), etats: ids.map((id) => x.v[id].etat), n: ids.length };
    };
    // (le temps que chacun ait marché jusqu'à son poste : les deux cartes ne l'ont pas fait partir au même instant)
    let travail = null;
    for (let k = 0; k < 15; k++) { await pa.waitForTimeout(1000); travail = compare(await ensemble()); if (travail.memes && travail.ecart <= 32) break; }
    verifie(cree3.ok && entre3.ok && dedans3 && travail.n === nVg && travail.memes && travail.etats.filter((e) => e === 'travail').length >= 2 && travail.ecart <= 32,
      `12a. le village en ligne (${id3}) : A et B voient les ${travail.n} villageois aux mêmes postes, au travail (${travail.etats.join(', ')} ; au plus ${travail.ecart} px d'écart entre les deux cartes)`);
    if (process.env.CAPTURES) {
      await captures('travail');
    }
    // 12b. le bois coupé arrive dans la matinée, chez les deux : au coffre, ou en tas au sol quand aucun coffre n'est
    // près de lui (inventory.js viderAuCoffre)
    const boisDuVillage = (st) => countItem(st, 'bois') + (st.morceaux || []).filter((m) => m.item === 'bois').reduce((t, m) => t + (m.qte || 1), 0);
    const bois3 = boisDuVillage(ile3);
    const boisPage = (p, n) => attendre(p, (n) => import('/js/engine/index.js').then((E) => E.countItem(FF.state, 'bois') + (FF.state.morceaux || []).filter((m) => m.item === 'bois').reduce((t, m) => t + (m.qte || 1), 0) > n), n, p === pa ? 30000 : 5000);
    const boisA = await boisPage(pa, bois3);
    const boisB = await boisPage(pb, bois3);
    const hBois = await pa.evaluate(async () => (await import('/js/engine/index.js')).clockHours(FF.state));
    verifie(boisA !== null && boisB !== null && hBois < 12 && (await memePas(pa, reg3)) && (await memePas(pb, reg3)), `12b. le bois coupé arrive dans la matinée (au coffre ou en tas), chez les deux (à ${hBois.toFixed(2)} h) ; les parties confirmées sont celle du monde`);
    // 12c. à table, à midi
    await attendre(pa, async () => (await import('/js/engine/index.js')).clockHours(FF.state) >= 12.15, null, 70000);
    let table = null;
    for (let k = 0; k < 15; k++) { await pa.waitForTimeout(1000); table = compare(await ensemble()); if (table.memes && table.ecart <= 32) break; }
    verifie(table.memes && table.etats.filter((e) => e === 'repas').length >= 2 && table.ecart <= 32, `12c. à midi, A et B les voient à table, aux mêmes places (${table.etats.join(', ')} ; au plus ${table.ecart} px d'écart)`);
    if (process.env.CAPTURES) {
      await captures('table');
    }
    // 12d. A parle à un villageois : son amitié monte ; celle de B reste la sienne
    const amitieDe = (p, id) => p.evaluate(async (i) => (await import('/js/engine/index.js')).amitieVillageois(FF.state, i).pts, id);
    const vg = 'vg-1', avantA = await amitieDe(pa, vg), avantB = await amitieDe(pb, vg), rev3 = reg3.rev;
    const parle = await pa.evaluate(async (i) => { const V = await import('/js/ui/villageois.js'); const r = V.villageoisDepuisCarte('parle', i, { n: 0, activite: 'repas' }); return r ? { ok: true, gain: r.amitie ? r.amitie.gain : null, texte: r.texte } : { ok: false }; }, vg);
    await attendre(pb, (r) => import('/js/ui/en-ligne.js').then((L) => L._lien().synchro.rev >= r), rev3 + 1, 5000);
    const [apresA, apresB] = [await amitieDe(pa, vg), await amitieDe(pb, vg)];
    const w3 = reg3.charger();
    verifie(parle.ok && parle.gain > 0 && apresA === avantA + parle.gain && apresB === avantB && w3.amities[A.id].pnj[vg].pts === apresA && !(w3.amities[B.id] && w3.amities[B.id].pnj[vg] && w3.amities[B.id].pnj[vg].pts !== avantB) && (await memePas(pb, reg3)),
      `12d. A parle à ${vg} (« ${parle.texte} ») : son amitié passe de ${avantA} à ${apresA} ; celle de B reste ${apresB} ; le monde garde chacune`);
    if (process.env.CAPTURES) {
      await pa.waitForTimeout(300);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9d-hote-parle.png' });
    }
    // 12e. le tableau du village est le même chez les deux
    const tableau = (p) => p.evaluate(async () => { const L = await import('/js/ui/en-ligne.js'); const E = await import('/js/engine/index.js'); const S = L._lien().synchro; return { t: JSON.stringify(E.tableauVillage(FF.state)), pas: E.pasDe(FF.state), c: JSON.stringify(E.tableauVillage(S.confirmee)) }; });
    let tA = null, tB = null;
    for (let k = 0; k < 20; k++) { [tA, tB] = await Promise.all([tableau(pa), tableau(pb)]); if (tA.pas === tB.pas) break; await pa.waitForTimeout(250); }
    verifie(tA.pas === tB.pas && tA.t === tB.t && tA.c === tB.c && tA.t.length > 50, `12e. le tableau du village est le même chez A et chez B (${tA.t.length} caractères, pas ${tA.pas})`);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) { await action(p, 'villageois-liste'); await p.waitForTimeout(400); }
      await pa.screenshot({ path: process.env.CAPTURES + '/i9d-hote-liste.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9d-invite-liste.png' });
      for (const p of [pa, pb]) await action(p, 'close-modal');
    }
  }
  // 13. I9e : les rôles en ligne (une île à trois villageois au travail ; B invité comme bâtisseur)
  {
    const ile4 = createNewGame('31', { nom: 'Île' });
    testSetLevel(ile4, 5);
    testBatir(ile4, 'foyer');
    for (let k = 0; k < 3; k++) { testMaisonVillageois(ile4); arriverVillageois(ile4, { direct: true }); }
    addItem(ile4, 'pain', 80);
    ile4.outils = { ...(ile4.outils || {}), hache: true, pioche: true, faux: true };
    villageoisDe(ile4).forEach((v, i) => { const [t, o] = [['bois', 'hache'], ['pierre', 'pioche'], ['fauchage', 'faux']][i]; donnerOutil(ile4, v.id, o); attribuer(ile4, v.id, t); });
    ile4.awakeMs = (9 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
    const cree4 = await appel(A, '/mondes', { partie: { v: ile4.version, t: Date.now(), s: ile4 }, titre: 'Le village d\'Alex' });
    const inv4 = cree4.ok ? await appel(A, `/mondes/${cree4.monde}/invitations`, { role: 'batisseur' }) : {};
    const entre4 = inv4.ok ? await appel(B, '/rejoindre', { code: inv4.code }) : {};
    const id4 = cree4.monde, reg4 = id4 && mondes.get(id4).registre;
    const vg = villageoisDe(ile4)[0], prenomVg = vg.prenom;
    // (les noms montrés sont ceux que la page envoie : la mise en ligne et l'invitation, par les routes, n'en avaient pas)
    const nomsAvant = reg4 ? reg4.membres().map((m) => m.nom).sort() : [];
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${id4}`);
    const dedans4 = (await attendre(pa, pret, null, 30000)) !== null && (await attendre(pb, pret, null, 30000)) !== null;
    const sansAide4 = (p) => p.evaluate(() => { if (document.getElementById('capture-style4')) return; const st = document.createElement('style'); st.id = 'capture-style4'; st.textContent = '#tuto-root, #consent-banner { display: none !important; }'; document.head.appendChild(st); });
    const sansMessages4 = (p) => p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove()));
    for (const p of [pa, pb]) { await p.evaluate(() => { const st = document.getElementById('capture-style'); if (st) st.remove(); }); await sansAide4(p); }
    // 13a. chacun s'appelle du prénom de son personnage (le hello de sa page), au monde et chez l'autre
    const nomsVus = await attendre(pa, (ids) => import('/js/ui/en-ligne.js').then((L) => { const M = L._lien().membres; const n = (c) => (M.find((m) => m.compte === c) || {}).nom; return n(ids[0]) === 'Alex' && n(ids[1]) === 'Sam'; }), [A.id, B.id], 8000);
    const nomsMonde = reg4 ? reg4.membres().map((m) => m.nom).sort() : [];
    verifie(cree4.ok && entre4.ok && dedans4 && nomsVus !== null && JSON.stringify(nomsMonde) === JSON.stringify(['Alex', 'Sam']),
      `13a. l'île de A (${id4}) : chacun s'appelle du prénom de son personnage (avant ${JSON.stringify(nomsAvant)}, au monde ${JSON.stringify(nomsMonde)})`);
    // 13b. B, bâtisseur, ouvre la fiche d'un villageois : qui fait quoi se lit, pas de bouton « Tâche » ; s'il le tente, refusé
    await action(pb, 'villageois-fiche', { id: vg.id });
    const ficheB = await attendre(pb, () => !!document.getElementById('villageois-tache-droit') && !document.getElementById('villageois-tache') && /Tâche/.test(document.querySelector('.villageois-fiche').innerText), null, 5000);
    if (process.env.CAPTURES) { await sansMessages4(pb); await pb.waitForTimeout(300); await pb.screenshot({ path: process.env.CAPTURES + '/i9e-invite-fiche-sans-droit.png' }); }
    const rev4 = reg4.rev;
    await action(pb, 'villageois-attribuer', { id: vg.id, tache: 'cueillette' });
    const refusB = await attendre(pb, () => /Seul le propriétaire de l'île attribue les tâches/.test(document.body.innerText), null, 5000);
    await pb.waitForTimeout(400);
    const tacheMonde = () => villageoisDe(reg4.charger()).find((v) => v.id === vg.id).tache;
    const enAttenteB = await pb.evaluate(async () => (await import('/js/ui/en-ligne.js'))._lien().synchro.enAttente.length);
    verifie(ficheB !== null && refusB !== null && reg4.rev === rev4 && tacheMonde() === 'bois' && enAttenteB === 0,
      `13b. B (bâtisseur) lit la tâche de ${prenomVg} sans bouton pour la changer ; son geste est refusé tout de suite (« Seul le propriétaire de l'île attribue les tâches… »), rien n'est envoyé`);
    if (process.env.CAPTURES) await pb.screenshot({ path: process.env.CAPTURES + '/i9e-invite-refus.png' });
    // 13c. A, le propriétaire, donne une tâche par la fiche : le monde l'a, B la voit, et l'avis de B dit le vrai nom de A
    await sansMessages4(pb);
    await action(pa, 'villageois-fiche', { id: vg.id });
    await attendre(pa, () => !!document.getElementById('villageois-tache'), null, 5000);
    await pa.click('#villageois-tache');
    await attendre(pa, () => !!document.querySelector('[data-action="villageois-attribuer"][data-tache="cueillette"]'), null, 5000);
    await pa.click('[data-action="villageois-attribuer"][data-tache="cueillette"]');
    const ordreA = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 8000) { if (tacheMonde() === 'cueillette') return Date.now() - t0; await pa.waitForTimeout(25); } return null; })();
    const avisB = await attendre(pb, (p) => /Alex a confié à/.test(document.body.innerText) && document.body.innerText.includes(p), prenomVg, 5000);
    const vuB = await pb.evaluate(async (i) => (await import('/js/engine/index.js')).trouverVillageois(FF.state, i).tache, vg.id);
    verifie(ordreA !== null && avisB !== null && vuB === 'cueillette',
      `13c. A donne à ${prenomVg} la cueillette par sa fiche : le monde l'a en ${ordreA} ms ; B la voit, et son avis dit « Alex a confié à ${prenomVg} … »`);
    if (process.env.CAPTURES) {
      await pb.waitForTimeout(200);
      await pb.screenshot({ path: process.env.CAPTURES + '/i9e-invite-avis-vrai-nom.png' });
      await sansMessages4(pa); await pa.waitForTimeout(200);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9e-hote-fiche.png' });
    }
    // 13d. A confie l'attribution des tâches aux bâtisseurs (👥) : B en est prévenu, le bouton paraît, sa tâche passe
    await action(pa, 'monde-membres');
    await attendre(pa, () => !!document.getElementById('monde-deleguer'), null, 5000);
    await pa.click('#monde-deleguer');
    const delegue = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 5000) { if (reg4.reglages().taches) return true; await pa.waitForTimeout(25); } return false; })();
    await attendre(pa, () => /attribuent aussi les tâches/.test((document.getElementById('monde-deleguer') || {}).innerText || ''), null, 5000);
    if (process.env.CAPTURES) { await sansMessages4(pa); await pa.waitForTimeout(200); await pa.screenshot({ path: process.env.CAPTURES + '/i9e-hote-delegation.png' }); }
    await action(pa, 'close-modal');
    const prevenu = await attendre(pb, () => /te confie l'attribution des tâches/.test(document.body.innerText), null, 5000);
    await action(pb, 'villageois-fiche', { id: vg.id });
    const bouton = await attendre(pb, () => !!document.getElementById('villageois-tache'), null, 5000);
    await action(pb, 'villageois-attribuer', { id: vg.id, tache: 'bois' });
    const ordreB = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 8000) { if (tacheMonde() === 'bois') return Date.now() - t0; await pa.waitForTimeout(25); } return null; })();
    const avisA = await attendre(pa, () => /Sam a confié à/.test(document.body.innerText), null, 5000);
    verifie(delegue && prevenu !== null && bouton !== null && ordreB !== null && avisA !== null,
      `13d. A confie les tâches aux bâtisseurs : B en est prévenu, le bouton « Tâche » paraît, son ordre passe (${ordreB} ms) ; l'avis de A dit « Sam a confié à ${prenomVg} … »`);
    // 13e. le journal du monde : chaque ordre, son auteur (son vrai prénom), la tâche d'avant et d'après
    await sansMessages4(pa);
    await action(pa, 'monde-journal');
    const journal4 = await attendre(pa, () => /Sam\s+a confié à/.test(document.body.innerText) && /Alex\s+a confié à/.test(document.body.innerText) && /avant :/.test(document.body.innerText), null, 5000);
    verifie(journal4 !== null && (await memePas(pa, reg4)) && (await memePas(pb, reg4)), '13e. le journal du monde porte chaque ordre et son auteur, nommé (« Alex a confié à … », « Sam a confié à … ») ; les parties confirmées sont celle du monde');
    if (process.env.CAPTURES) { await pa.waitForTimeout(300); await pa.screenshot({ path: process.env.CAPTURES + '/i9e-journal.png' }); }
    await action(pa, 'close-modal');
    await action(pb, 'close-modal');
  }
  // 14. I9f : A met son île avancée en ligne (⚙️ Options › Jeu en ligne), B y entre par invitation, va au port, coupe un
  // arbre, parle à un villageois ; A restaure une sauvegarde d'avant ces gestes ; puis A remet la copie à jour depuis sa
  // partie solo (avec confirmation), B en est prévenu.
  {
    const ile5 = createNewGame('31', { nom: 'Île' });
    testSetLevel(ile5, 5);
    testBatir(ile5, 'foyer');
    for (let k = 0; k < 3; k++) { testMaisonVillageois(ile5); arriverVillageois(ile5, { direct: true }); }
    addItem(ile5, 'pain', 80);
    ile5.outils = { ...(ile5.outils || {}), hache: true, pioche: true, faux: true };
    villageoisDe(ile5).forEach((v, i) => { const [t, o] = [['bois', 'hache'], ['pierre', 'pioche'], ['fauchage', 'faux']][i]; donnerOutil(ile5, v.id, o); attribuer(ile5, v.id, t); });
    ile5.outils.hache = true;   // (une seconde hache au coffre, pour l'ami : la première est au bûcheron)
    fonderVillage(ile5);   // (la place et le port de l'île, après les trois villageois)
    voirAutour(ile5, ile5.monde.ici + 40, { nuit: false });   // (A a exploré un peu, en solo : son brouillard à lui)
    ile5.awakeMs = (9 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
    Object.assign(ile5.famille.membres.find((m) => m.id === ile5.famille.principal) || ile5.famille.membres[0], { prenom: 'Alex' });
    const T5 = farmTerrain(ile5), W5 = T5.LARGEUR, sortie5 = ile5.monde.ici;   // (une seule grille, C17 : le point d'apparition)
    const sansAide5 = (p) => p.evaluate(() => { if (document.getElementById('capture-style5')) return; const st = document.createElement('style'); st.id = 'capture-style5'; st.textContent = '#tuto-root, #consent-banner { display: none !important; }'; document.head.appendChild(st); });
    const sansMessages5 = (p) => p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove()));
    // la partie solo de A devient cette île (sur son appareil)
    // (posée hors du jeu, sur une page du même site : le jeu ouvert garderait sa partie en partant, par-dessus)
    await pa.goto(`${BASE}/package.json`);
    await pa.evaluate((v) => { localStorage.setItem('ferme-save', v); localStorage.setItem('ferme-position', JSON.stringify({ graine: '31', x: 0, y: 0 })); }, JSON.stringify({ v: ile5.version, t: Date.now(), s: ile5 }));
    await pa.goto(`${BASE}/jeu.html`);
    await attendre(pa, () => window.FarmStage && FarmStage.ready && FarmStage.ready(), null, 30000);
    const mondesAvant = new Set(mondes.keys());
    await action(pa, 'open-options');
    const fenetre = await attendre(pa, () => /Mettre mon île en ligne/.test((document.querySelector('[data-action="monde-creer"]') || {}).innerText || '') && !!document.getElementById('monde-deux-iles'), null, 10000);
    const texte5 = fenetre !== null ? await pa.evaluate(() => document.getElementById('compte-zone').innerText) : '';
    if (process.env.CAPTURES) { await sansAide5(pa); await sansMessages5(pa); await pa.evaluate(() => document.getElementById('compte-zone').scrollIntoView()); await pa.waitForTimeout(300); await pa.screenshot({ path: process.env.CAPTURES + '/i9f-mettre-son-ile-en-ligne.png' }); }
    await action(pa, 'monde-creer');
    const id5 = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 20000) { const n = [...mondes.keys()].find((k) => !mondesAvant.has(k)); if (n && mondes.get(n).registre.existe()) return n; await pa.waitForTimeout(50); } return null; })();
    const reg5 = id5 && mondes.get(id5).registre;
    const w5 = reg5 && reg5.charger();
    // (la page pose son brouillard au retour de la route : on l'attend)
    await attendre(pa, (i) => !!localStorage.getItem('ferme-brouillard-' + i), id5, 8000);
    const brouillard5 = id5 ? await pa.evaluate((i) => (localStorage.getItem('ferme-brouillard-' + i) || '').length, id5) : 0;
    verifie(fenetre !== null && /deux îles/.test(texte5) && !!w5 && villageoisDe(w5).length >= 3 && !!comptoirDuPort(w5) && brouillard5 > 0 && w5.monde.vu !== ile5.monde.vu,
      `14a. A met son île en ligne par ⚙️ Options (« Mettre mon île en ligne » ; « deux îles, chacune vit sa vie ») : ${id5}, ses trois villageois, le lieu du port ; son brouillard dans son navigateur (${brouillard5} signes), pas dans le monde`);
    await action(pa, 'close-modal');
    const inv5 = id5 ? await appel(A, `/mondes/${id5}/invitations`, { role: 'jardinier' }) : {};
    const entre5 = inv5.ok ? await appel(B, '/rejoindre', { code: inv5.code }) : {};
    // 14b. B, invité, va au port (on le pose devant le comptoir) ; A sur sa ferme
    const comptoir5 = w5 && comptoirDuPort(w5);
    const pos5 = (t, dx = 0) => ({ graine: '31', x: ((t % W5) + dx) * 16 + 8, y: Math.floor(t / W5) * 16 + 15 });
    await pa.evaluate((v) => localStorage.setItem('ferme-position', JSON.stringify(v)), pos5(sortie5, -6));
    await pb.evaluate((v) => localStorage.setItem('ferme-position', JSON.stringify(v)), pos5(comptoir5.devant));
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${id5}`);
    const dedans5 = (await attendre(pa, pret, null, 30000)) !== null && (await attendre(pb, pret, null, 30000)) !== null;
    await poserSur(pb, comptoir5.devant);
    await pb.waitForTimeout(500);
    const auPort5 = await pb.evaluate(async () => { const P = await import('/js/engine/index.js'); const r = P.portOuvert(FF.state, FarmStage.persoCase()); return r.ok || `${r.raison} (case ${FarmStage.persoCase()})`; });
    verifie(entre5.ok && dedans5 && auPort5 === true, `14b. B est entré par invitation dans l'île de A ; il est au port, au comptoir (ouvert chez lui) ${auPort5 === true ? '' : auPort5} ${comptoir5 && comptoir5.devant}`);
    if (process.env.CAPTURES) { await pourCapture(pb); await pb.waitForTimeout(600); await pb.screenshot({ path: process.env.CAPTURES + '/i9f-invite-au-port.png' }); }
    // (la sauvegarde d'avant les gestes de B : celle que A restaurera)
    const veille = await mondes.get(id5).sauvegarder('main');
    const emVeille = empreintePartie(reg5.charger());
    // 14c. B, revenu près d'un arbre de l'île (de plusieurs coups, le plus proche du point d'apparition), le coupe ; il
    // parle à un villageois
    // (B repart du point d'apparition ; la carte lui montre les pièces du monde autour : l'arbre le plus proche)
    const cible5 = null;
    await pb.evaluate((v) => localStorage.setItem('ferme-position', JSON.stringify(v)), pos5(cible5 ? cible5.c + W5 : sortie5, 1));
    await pb.goto(`${BASE}/jeu.html?monde=${id5}`);
    await attendre(pb, pret, null, 30000);
    await attendre(pb, (i) => !!(FarmStage.scene().mondeObjets || new Map()).get(i), cible5 && cible5.id, 20000);
    const arbre5 = await pb.evaluate((i) => {
      const o = i && (FarmStage.scene().mondeObjets || new Map()).get(i);
      if (o) return { id: o.id, coups: o.regle.coups || 1 };
      const sc = FarmStage.scene(), f = sc.fermier.info();
      let best = null, bd = Infinity;
      for (const x of (sc.mondeObjets || new Map()).values()) {
        if (!x.img || !x.img.visible || x.regle.geste !== 'couper') continue;
        // (un arbre de plusieurs coups d'abord, s'il y en a un près de lui)
        const d = Math.hypot(x.fx - f.x, x.fy - f.y) + ((x.regle.coups || 1) >= 2 ? 0 : 400);
        if (d < bd) { bd = d; best = { id: x.id, coups: x.regle.coups || 1 }; }
      }
      return best;
    }, cible5 && cible5.id);
    const bois5 = countItem(reg5.charger(), 'bois');
    const objet5 = arbre5 ? objetIle(reg5.charger(), arbre5.id) : null;
    let coup = null;
    for (let k = 0; arbre5 && k < arbre5.coups; k++) { coup = await pb.evaluate(async (i) => { const C = await import('/js/ui/commandes.js'); const r = C.executer('monde.recolter', { piece: i, geste: 'couper' }); return { ok: !!r.ok, tombe: !!r.tombe, erreur: r.error || '' }; }, arbre5.id); if (!coup.ok) break; await pb.waitForTimeout(250); }
    const pris5 = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 8000) { if (arbre5 && objetIle(reg5.charger(), arbre5.id) !== objet5) return true; await pb.waitForTimeout(25); } return false; })();
    const vg5 = villageoisDe(w5)[0].id;
    const parle5 = await pb.evaluate(async (i) => { const V = await import('/js/ui/villageois.js'); const r = V.villageoisDepuisCarte('parle', i, { n: 0 }); return r ? { ok: true, texte: r.texte } : { ok: false }; }, vg5);
    const amitieB5 = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 8000) { const a = reg5.charger().amities[B.id]; if (a && a.pnj && a.pnj[vg5]) return a.pnj[vg5].pts; await pb.waitForTimeout(25); } return null; })();
    verifie(!!arbre5 && coup && coup.ok && pris5 && countItem(reg5.charger(), 'bois') > bois5 && parle5.ok && amitieB5 !== null && (await memePas(pa, reg5)) && (await memePas(pb, reg5)),
      `14c. B coupe l'arbre ${arbre5 && arbre5.id} (${arbre5 && arbre5.coups} coups) : le bois au coffre commun ; il parle à ${vg5} (« ${parle5.texte} ») : son amitié à lui (${amitieB5}) ; les parties confirmées sont celle du monde ${JSON.stringify({ coup, pris5, bois: [bois5, countItem(reg5.charger(), 'bois')], parle: parle5.ok, amitieB5 })}`);
    // 14d. A restaure la sauvegarde d'avant ces gestes (👥 › 💾) : l'arbre revient, l'amitié de B aussi, chez les deux
    await action(pa, 'monde-sauvegardes');
    await attendre(pa, (c) => !!document.querySelector(`[data-action="monde-restaurer"][data-cle="${c}"]`), veille.cle, 5000);
    if (process.env.CAPTURES) { await sansAide5(pa); await sansMessages5(pa); await pa.waitForTimeout(300); await pa.screenshot({ path: process.env.CAPTURES + '/i9f-sauvegardes-ile.png' }); }
    await action(pa, 'monde-restaurer', { cle: veille.cle });
    await action(pa, 'monde-restaurer-oui', { cle: veille.cle });
    const restaure5 = await attendre(pb, (i) => !(FF.state.monde.pris || {})[i] && /restauré une sauvegarde/.test(document.body.innerText), arbre5 && arbre5.id, 8000);
    const amitieApres = (reg5.charger().amities[B.id] || { pnj: {} }).pnj[vg5];
    verifie(restaure5 !== null && !!arbre5 && objetIle(reg5.charger(), arbre5.id) === objet5 && !amitieApres && empreintePartie(reg5.charger()) === emVeille && (await memePas(pa, reg5)) && (await memePas(pb, reg5)),
      `14d. A restaure la sauvegarde d'avant les gestes de B : l'arbre est debout chez B (prévenu en ${restaure5} ms), l'amitié de B d'avant revient ; la partie est celle de la sauvegarde ; les parties confirmées sont celle du monde`);
    await action(pa, 'close-modal');
    // 14e. A, revenu dans sa partie solo, remet la copie à jour (🔄, avec confirmation) : B, resté dans l'île, en est prévenu
    await pa.goto(`${BASE}/jeu.html`);
    await attendre(pa, () => window.FarmStage && FarmStage.ready && FarmStage.ready(), null, 30000);
    await action(pa, 'open-options');
    await attendre(pa, (i) => !!document.querySelector(`[data-action="monde-remplacer"][data-monde="${i}"]`), id5, 10000);
    await action(pa, 'monde-remplacer', { monde: id5 });
    const confirme = await attendre(pa, () => !!document.getElementById('monde-remplacer-confirmation') && /sauvegardé d'abord/.test(document.getElementById('monde-remplacer-confirmation').innerText), null, 5000);
    if (process.env.CAPTURES) { await sansAide5(pa); await sansMessages5(pa); await pa.evaluate(() => document.getElementById('monde-remplacer-confirmation').scrollIntoView()); await pa.waitForTimeout(300); await pa.screenshot({ path: process.env.CAPTURES + '/i9f-remettre-a-jour-confirmation.png' }); }
    const rev5 = reg5.rev;
    await action(pa, 'monde-remplacer-oui', { monde: id5 });
    const remplace = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 15000) { if (reg5.rev > rev5 && reg5.journal(A.id).evts[0].type === 'monde.remplacer') return Date.now() - t0; await pa.waitForTimeout(50); } return null; })();
    const prevenuB = await attendre(pb, () => /remis son île en ligne à jour/.test(document.body.innerText), null, 8000);
    const sv5 = (await mondes.get(id5).sauvegardes().liste()).map((x) => x.raison);
    verifie(confirme !== null && remplace !== null && prevenuB !== null && sv5.includes('avant-remplacement') && (await memePas(pb, reg5)),
      `14e. A remet la copie à jour depuis sa partie solo (confirmation : « … sauvegardé d'abord … ») en ${remplace} ms ; B, dans l'île, en est prévenu ; l'île d'avant est dans les sauvegardes (${sv5.join(', ')})`);
    if (process.env.CAPTURES) { await sansMessages5(pa); await pa.waitForTimeout(300); await pa.screenshot({ path: process.env.CAPTURES + '/i9f-remise-a-jour-faite.png' }); }
    await action(pa, 'close-modal');
  }
  // 15. I9f : un monde d'avant (une ferme seule, son serveur d'avant I9c : sa partie au format 103) migre à sa première
  // ouverture par le serveur d'aujourd'hui ; un jeu d'avant n'y entre plus ; le
  // propriétaire et l'invité voient la fenêtre du retour, chacun la sienne ; puis ils y jouent à deux.
  {
    const sansAide5 = (p) => p.evaluate(() => { if (document.getElementById('capture-style5')) return; const st = document.createElement('style'); st.id = 'capture-style5'; st.textContent = '#tuto-root, #consent-banner { display: none !important; }'; document.head.appendChild(st); });
    const sansMessages5 = (p) => p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove()));
    await pa.goto(`${BASE}/package.json`);
    await pa.evaluate((v) => { localStorage.setItem('ferme-save', v); localStorage.removeItem('ferme-position'); }, SAUVEGARDE);
    const cree6 = await appel(A, '/mondes', { partie: { v: s0.version, t: Date.now(), s: JSON.parse(JSON.stringify(s0)) }, titre: 'La vieille ferme' });
    const inv6 = cree6.ok ? await appel(A, `/mondes/${cree6.monde}/invitations`, { role: 'batisseur' }) : {};
    const entre6 = inv6.ok ? await appel(B, '/rejoindre', { code: inv6.code }) : {};
    const id6 = cree6.monde, ancien = mondes.get(id6);
    const avant6 = JSON.parse(JSON.stringify(ancien.registre.charger()));
    // (sa base telle qu'un serveur d'avant I9c l'a laissée ; puis le serveur redémarre, mis à jour : un autre Durable Object sur la même base)
    const brute6 = JSON.parse(ancien.registre.un('SELECT json FROM instantane ORDER BY rev DESC LIMIT 1').json);
    for (const k of ['charges', 'amities', 'sacs', 'energies', 'horloge', 'port', 'dehors', 'palier', 'noms', 'chronique']) delete brute6[k];
    brute6.version = 103;
    ancien.registre.faire('UPDATE instantane SET json = ?', JSON.stringify(brute6));
    ancien.registre.faire('DELETE FROM meta WHERE cle = ?', 'format');
    mondes.set(id6, new Monde(ancien.ctx, { SESSIONS: r2 }));
    const reg6 = mondes.get(id6).registre;
    // 15a. un jeu d'avant (son hello sans format) est refusé : recharger la page
    await pb.goto(`${BASE}/jeu.html`);
    await attendre(pb, () => window.FarmStage && FarmStage.ready && FarmStage.ready(), null, 30000);
    const refus6 = await pb.evaluate(([id, session]) => new Promise((ok) => { const ws = new WebSocket(`ws://127.0.0.1:8787/mondes/${id}/ws?session=${encodeURIComponent(session)}`); ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', version: '1.22.0' })); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.t === 'refus' || m.t === 'bienvenue') { ok(m); ws.close(); } }; setTimeout(() => ok(null), 8000); }), [id6, B.session]);
    const w6 = reg6.charger();
    verifie(cree6.ok && entre6.ok && refus6 && refus6.t === 'refus' && /recharge la page/.test(refus6.erreur || '') && villageoisDe(w6).length === 0 && JSON.stringify(w6.blocs) === JSON.stringify(avant6.blocs),
      `15a. la ferme d'avant ${id6} a migré à sa première ouverture (une île, aucun villageois, la ferme intacte ; le port s'y bâtit) ; un jeu d'avant y est refusé (« ${refus6 && refus6.erreur} »)`);
    // 15b. A et B entrent dans le monde migré (la fenêtre du retour sur l'île a été retirée du jeu)
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${id6}`);
    const dedans6 = (await attendre(pa, pret, null, 30000)) !== null && (await attendre(pb, pret, null, 30000)) !== null;
    for (const p of [pa, pb]) await sansAide5(p);
    if (process.env.CAPTURES) {
      for (const p of [pa, pb]) await sansMessages5(p);
      await pa.waitForTimeout(400);
      await pa.screenshot({ path: process.env.CAPTURES + '/i9f-proprietaire-monde-migre.png' });
      await pb.screenshot({ path: process.env.CAPTURES + '/i9f-invite-monde-migre.png' });
    }
    verifie(dedans6, '15b. A et B entrent dans le monde migré');
    await action(pa, 'monde-sauvegardes');
    const avantIle = await attendre(pa, () => /avant le passage sur l'île/.test((document.querySelector('.journal-monde') || {}).innerText || ''), null, 5000);
    if (process.env.CAPTURES) { await sansMessages5(pa); await pa.waitForTimeout(300); await pa.screenshot({ path: process.env.CAPTURES + '/i9f-sauvegarde-avant-ile.png' }); }
    await action(pa, 'close-modal');
    // 15c. ils y jouent à deux : B pose un mur, A récolte une carotte ; le temps passe chez les deux
    await action(pb, 'build-toggle');
    await attendre(pb, () => document.body.classList.contains('construction'), null, 5000);
    const libre6 = (() => { for (let t = 0; t < 644 * 400; t += 7) if (poseStatus(reg6.charger(), 'mur_pierre', t).ok) return t; return null; })();
    const mur6 = await pb.evaluate(async (t) => { const C = await import('/js/ui/commandes.js'); const r = C.executer('bloc.poser', { sorte: 'mur_pierre', case: t }); return { ok: !!r.ok, erreur: r.error || '' }; }, libre6);
    const vuA6 = await attendre(pa, (t) => import('/js/engine/index.js').then((E) => E.blocAt(FF.state, t) === 'mur_pierre'), libre6, 5000);
    const pas0 = pasDe(reg6.charger());
    await pa.waitForTimeout(11000);
    reg6.avancer();
    verifie(mur6.ok && vuA6 !== null && pasDe(reg6.charger()) > pas0 && (await memePas(pa, reg6)) && (await memePas(pb, reg6)),
      `15c. dans le monde migré, B pose un mur, A le voit en ${vuA6} ms ; le temps passe (pas ${pas0} → ${pasDe(reg6.charger())}) ; les parties confirmées sont celle du monde`);
    await action(pb, 'build-toggle');
  }
  // 16. une ferme d'avant l'île, mise en ligne avant la bascule (une île dont la partie est remplacée par une ferme sans
  // île) : elle ne s'ouvre plus ; dans les mondes de chacun, 🏚️ et « Retirer » ; son propriétaire peut la remplacer par
  // son île ; l'invité qui la suit est refusé, avec un mot ; il la retire de ses mondes
  {
    const cree7 = await appel(A, '/mondes', { partie: { v: s0.version, t: Date.now(), s: JSON.parse(JSON.stringify(s0)) }, titre: 'La ferme d\'antan' });
    const inv7 = cree7.ok ? await appel(A, `/mondes/${cree7.monde}/invitations`, { role: 'batisseur' }) : {};
    const entre7 = inv7.ok ? await appel(B, '/rejoindre', { code: inv7.code }) : {};
    const id7 = cree7.monde, vieux = mondes.get(id7);
    const ferme7 = JSON.parse(JSON.stringify(vieux.registre.charger()));
    delete ferme7.ile;
    vieux.registre.faire('UPDATE instantane SET json = ?', JSON.stringify(ferme7));
    mondes.set(id7, new Monde(vieux.ctx, { SESSIONS: r2 }));
    // (mise en ligne avant que le registre des comptes ne note ce qu'est un monde : il ne le sait pas, il le demandera)
    comptes.registre.faire('UPDATE mondes SET ile = NULL WHERE monde = ?', id7);
    for (const p of [pa, pb]) { await p.goto(`${BASE}/jeu.html`); await attendre(p, () => window.FarmStage && FarmStage.ready && FarmStage.ready(), null, 30000); await action(p, 'open-options'); }
    // (la ligne de la ferme d'avant l'île dans ⚙️ Options › Jeu en ligne, une fois la liste lue ; attendre rend le délai)
    const ligne7 = (p) => p.evaluate((t) => { const z = document.getElementById('compte-zone'); const l = z && [...z.querySelectorAll('.monde-avant-ile')].find((e) => e.innerText.includes(t)); if (l) l.scrollIntoView({ block: 'center' }); return l ? { texte: l.innerText, retirer: !!l.querySelector('[data-action="monde-oublier"]'), remplacer: !!l.querySelector('[data-action="monde-remplacer"]'), entrer: !!l.querySelector('a[href*="monde="]') } : null; }, 'La ferme d\'antan');
    const liste7 = async (p) => { await attendre(p, (t) => [...document.querySelectorAll('#compte-zone .monde-avant-ile')].some((e) => e.innerText.includes(t)), 'La ferme d\'antan', 8000); return ligne7(p); };
    const [la7, lb7] = [await liste7(pa), await liste7(pb)];
    if (process.env.CAPTURES) { await pa.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await pa.screenshot({ path: process.env.CAPTURES + '/e4-ferme-avant-ile.png' }); }
    verifie(cree7.ok && entre7.ok && la7 && lb7 && /ferme d.avant l.île/.test(la7.texte) && la7.retirer && la7.remplacer && !la7.entrer && lb7.retirer && !lb7.remplacer && !lb7.entrer,
      `16a. une ferme d'avant l'île dans les mondes : 🏚️ (dite d'avant l'île), sans « Entrer » ; A peut la remplacer par son île ou la retirer, B la retirer (${JSON.stringify(la7)} ; ${JSON.stringify(lb7)})`);
    await pb.goto(`${BASE}/jeu.html?monde=${id7}`);
    const refus7 = await attendre(pb, () => /ferme d'avant l'île : il ne s'ouvre plus/.test(document.body.innerText) && !(window.FermeEnLigne && window.FermeEnLigne.moi && /à jour/.test((document.getElementById('en-ligne-bandeau') || {}).innerText || '')), null, 20000);
    verifie(refus7 !== null, '16b. B suit la ferme d\'avant l\'île : refusé, avec un mot (« demande à ton ami de t\'inviter sur son île »)');
    await pb.goto(`${BASE}/jeu.html`);
    await attendre(pb, () => window.FarmStage && FarmStage.ready && FarmStage.ready(), null, 30000);
    await action(pb, 'open-options');
    await liste7(pb);
    await action(pb, 'monde-oublier', { monde: id7 });
    const parti7 = await attendre(pb, (t) => !(document.getElementById('compte-zone') || { innerText: '' }).innerText.includes(t), 'La ferme d\'antan', 8000);
    const restants7 = await (await W.fetch(new Request('http://127.0.0.1:8787/mondes', { headers: { Authorization: `Bearer ${B.session}`, origin: 'https://aluzy.github.io' } }), env)).json();
    verifie(parti7 !== null && restants7.ok && !restants7.mondes.some((m) => m.monde === id7),
      '16c. B retire la ferme d\'avant l\'île de ses mondes');
  }
  // 17. les mini-jeux en ligne (docs/jeu.md § 8.6) : une boîte de jeux posée dans l'île ; A ouvre un Mémo « chacun pour
  // soi », B le voit dans sa boîte et le rejoint, A le lance ; chacun son tour (A se trompe, les cartes se retournent, B
  // trouve tout) ; les cartes cachées ne sont jamais dans les pages ; les pièces de la fin, jouées par le monde
  {
    const ile8 = createNewGame('41', { nom: 'Île' });
    testSetLevel(ile8, 5);
    ile8.awakeMs = (9 - DATA.TEMPS.HEURE_REVEIL) * DATA.TEMPS.SECONDES_PAR_HEURE * 1000;
    Object.assign(ile8.famille.membres.find((m) => m.id === ile8.famille.principal) || ile8.famille.membres[0], { prenom: 'Alex' });
    const W8 = DATA.ILE.TAILLE, c8 = testCoinLibre(ile8, 9, 8), at8 = (x, y) => c8 + W8 + 1 + y * W8 + x;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) if (y === 0 || x === 0 || y === 5 || x === 6) ile8.blocs[at8(x, y)] = 'mur_pierre';
    ile8.blocs[at8(3, 5)] = 'porte';
    addItem(ile8, 'meuble_boite_jeux', 1);
    const boite8 = poserBloc(ile8, 'meuble_boite_jeux', at8(3, 2));
    const cree8 = await appel(A, '/mondes', { partie: { v: ile8.version, t: Date.now(), s: JSON.parse(JSON.stringify(ile8)) }, titre: 'L\'île aux jeux' });
    const inv8 = cree8.ok ? await appel(A, `/mondes/${cree8.monde}/invitations`, { role: 'batisseur' }) : {};
    const entre8 = inv8.ok ? await appel(B, '/rejoindre', { code: inv8.code }) : {};
    const id8 = cree8.monde, reg8 = id8 && mondes.get(id8).registre;
    const pos8 = (dx) => { const t = at8(3 + dx, 3); return { graine: '41', x: (t % W8) * 16 + 8, y: Math.floor(t / W8) * 16 + 15 }; };
    await pa.evaluate((v) => localStorage.setItem('ferme-position-' + v.id, JSON.stringify(v.p)), { id: id8, p: pos8(-1) });
    await pb.evaluate((v) => localStorage.setItem('ferme-position-' + v.id, JSON.stringify(v.p)), { id: id8, p: pos8(1) });
    for (const p of [pa, pb]) await p.goto(`${BASE}/jeu.html?monde=${id8}`);
    const dedans8 = (await attendre(pa, pret, null, 30000)) !== null && (await attendre(pb, pret, null, 30000)) !== null;
    const ouvrir8 = (p) => action(p, 'stage-open', { window: 'minijeux' });
    const jeu8 = (p, sel) => p.evaluate((q) => { const e = document.querySelector(q); if (!e || e.disabled) return false; e.click(); return true; }, sel);
    for (const p of [pa, pb]) await ouvrir8(p);
    const boites8 = (await attendre(pa, () => !!document.querySelector('[data-jeu="mj-commencer"]'), null, 8000)) !== null && (await attendre(pb, () => !!document.querySelector('[data-jeu="mj-commencer"]'), null, 8000)) !== null;
    await jeu8(pa, '[data-jeu="mj-mode"][data-mode="duel"]');
    await jeu8(pa, '[data-jeu="mj-commencer"]');
    const vuB8 = await attendre(pb, () => !!document.querySelector('[data-jeu="mj-rejoindre"]') && /Alex/.test(document.querySelector('.mj-ouvertes').innerText), null, 8000);
    await jeu8(pb, '[data-jeu="mj-rejoindre"]');
    const deux8 = await attendre(pa, () => !!document.querySelector('[data-jeu="mj-lancer"]:not([disabled])') && document.querySelectorAll('.mj-joueurs li').length === 2, null, 8000);
    if (process.env.CAPTURES) { await pa.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await pa.screenshot({ path: process.env.CAPTURES + '/mj-salle-attente.png' }); }
    await jeu8(pa, '[data-jeu="mj-lancer"]');
    const salle8 = () => { const l = reg8.tous('SELECT json FROM minijeux').map((x) => JSON.parse(x.json)).find((x) => x.etat === 'en-cours' || x.etat === 'finie'); return l || null; };
    const lance8 = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 8000) { if (salle8()) return true; await pa.waitForTimeout(25); } return false; })();
    const s8 = salle8();
    const paires8 = s8 ? [...new Set(s8.partie.cartes)].map((k) => s8.partie.cartes.flatMap((x, i) => (x === k ? [i] : []))) : [];
    // (ce que la page de B tient de la partie : jamais le dessin d'une carte cachée, ni la graine)
    const vueB8 = await pb.evaluate(async () => { const M = await import('/js/ui/minijeux.js'); const v = M._minijeux.vue(); return v && { cachees: v.partie.cartes.filter((c) => c === null).length, graine: 'graine' in v, cartes: v.partie.cartes.length }; });
    // une carte retournée par `p` : attendue chez le monde (ses coups ou ses paires) avant la suivante
    const retourne8 = async (p, i) => {
      await attendre(p, (k) => !!document.querySelector(`[data-jeu="mj-carte"][data-i="${k}"]`), i, 4000);
      const avant = JSON.stringify(salle8().partie.ouvertes) + salle8().partie.coups;
      await jeu8(p, `[data-jeu="mj-carte"][data-i="${i}"]`);
      const t0 = Date.now();
      while (Date.now() - t0 < 4000 && JSON.stringify(salle8().partie.ouvertes) + salle8().partie.coups === avant) await p.waitForTimeout(25);
    };
    // A se trompe ; les cartes se retournent (les pages demandent au monde de faire passer l'heure), le tour passe à B
    await retourne8(pa, paires8[0][0]);
    await retourne8(pa, paires8[1][0]);
    const auTourDeB8 = await attendre(pb, () => /À toi de jouer/.test((document.querySelector('.mj-tour') || {}).innerText || ''), null, 8000);
    if (process.env.CAPTURES) { await pb.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await pb.screenshot({ path: process.env.CAPTURES + '/mj-tour-de-b.png' }); }
    const piecesAvant8 = reg8.charger().pieces;
    for (const [a, b] of paires8) { await retourne8(pb, a); await retourne8(pb, b); }
    const finA8 = await attendre(pa, () => !!document.querySelector('.mj-fin'), null, 8000);
    const finB8 = await attendre(pb, () => !!document.querySelector('.mj-fin') && /\+\d+/.test(document.querySelector('.mj-fin').innerText), null, 8000);
    const fin8 = reg8.tous('SELECT json FROM minijeux').map((x) => JSON.parse(x.json)).find((x) => x.etat === 'finie');
    const G8 = DATA.MINIJEUX.GAINS.facile;
    // (finir un Mémo remplit le défi du jour « Finis un Mémo » s'il est en cours : sa récompense s'ajoute, une fois, aux
    // gains de la partie — js/engine/minijeux/defis.js)
    const defis8 = fin8 ? fin8.gains.reduce((n, g) => n + (g.defis || []).reduce((k, d) => k + d.pieces, 0), 0) : 0;
    if (process.env.CAPTURES) { await pb.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await pb.screenshot({ path: process.env.CAPTURES + '/mj-fin-b.png' }); }
    verifie(boite8.ok && cree8.ok && entre8.ok && dedans8 && boites8 && vuB8 !== null && deux8 !== null && lance8,
      `17a. la boîte de jeux de l'île en ligne : A ouvre un Mémo chacun pour soi ; B le voit dans sa boîte (en ${vuB8} ms) et le rejoint ; A le lance`);
    verifie(!!vueB8 && vueB8.cachees === vueB8.cartes && vueB8.cartes === DATA.MINIJEUX.MEMO.CARTES.facile && !vueB8.graine,
      `17b. la page de B ne tient aucune carte cachée (${JSON.stringify(vueB8)}) : la donne reste au monde`);
    verifie(auTourDeB8 !== null && finA8 !== null && finB8 !== null && !!fin8 && fin8.resultat.joueurs.map((j) => j.issue).join() === 'joue,fini' && reg8.charger().pieces - piecesAvant8 === G8.joue + G8.fini + defis8 && (await memePas(pa, reg8)) && (await memePas(pb, reg8)),
      `17c. A se trompe, le tour passe à B, qui trouve toutes les paires : la fin chez les deux, B gagne ; les pièces jouées par le monde (+${G8.joue} et +${G8.fini}, et +${defis8} de défis : ${fin8 && JSON.stringify(fin8.gains)}) ; les parties confirmées sont celle du monde`);
    // 17d. le Défi puzzle en course : A l'ouvre, B la rejoint ; tous les deux en même temps, chacun son puzzle (le même
    // mélange) ; B finit le premier et gagne
    for (const p of [pa, pb]) await jeu8(p, '[data-jeu="mj-retour"]');
    await attendre(pa, () => !!document.querySelector('[data-jeu="mj-choisir"][data-mj="puzzle"]'), null, 4000);
    await jeu8(pa, '[data-jeu="mj-choisir"][data-mj="puzzle"]');
    await jeu8(pa, '[data-jeu="mj-mode"][data-mode="duel"]');
    await jeu8(pa, '[data-jeu="mj-commencer"]');
    const vuPz = await attendre(pb, () => !!document.querySelector('[data-jeu="mj-rejoindre"]') && /Défi puzzle, facile, course/.test(document.querySelector('.mj-ouvertes').innerText), null, 8000);
    await jeu8(pb, '[data-jeu="mj-rejoindre"]');
    await attendre(pa, () => !!document.querySelector('[data-jeu="mj-lancer"]:not([disabled])'), null, 8000);
    await jeu8(pa, '[data-jeu="mj-lancer"]');
    const pz = () => reg8.tous('SELECT json FROM minijeux').map((x) => JSON.parse(x.json)).find((x) => x.jeu === 'puzzle') || null;
    const prets = (await attendre(pa, () => document.querySelectorAll('.mj-puzzle > .mj-piece').length === 9, null, 8000)) !== null && (await attendre(pb, () => document.querySelectorAll('.mj-puzzle > .mj-piece').length === 9, null, 8000)) !== null;
    // (un échange par les appuis de la page : la pièce prise, puis celle avec qui l'échanger ; attendu chez le monde)
    const echange = async (p, rang) => {
      const s = pz();
      const pl = s.partie.plateaux[rang];
      const i = pl.pieces.findIndex((x, k) => x !== k);
      if (i < 0 || s.etat !== 'en-cours') return false;
      const avant = s.partie.coupsDe[rang];
      await jeu8(p, `.mj-puzzle > .mj-piece[data-i="${i}"]`);
      await jeu8(p, `.mj-puzzle > .mj-piece[data-i="${pl.pieces[i]}"]`);
      const t0 = Date.now();
      while (Date.now() - t0 < 4000 && pz().partie.coupsDe[rang] === avant) await p.waitForTimeout(25);
      return pz().partie.coupsDe[rang] > avant;
    };
    const unA = await echange(pa, 0);
    const melangesPz = new Set(pz().partie.plateaux.map((pl) => pl.pieces.join())).size;
    if (process.env.CAPTURES) { await pb.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await pb.screenshot({ path: process.env.CAPTURES + '/pz-course-b.png' }); }
    const piecesAvantPz = reg8.charger().pieces;
    for (let k = 0; k < 9 && pz().etat === 'en-cours'; k++) await echange(pb, 1);
    const finPzA = await attendre(pa, () => !!document.querySelector('.mj-fin') && /Course finie/.test(document.querySelector('.mj-fin').innerText), null, 8000);
    const finPzB = await attendre(pb, () => !!document.querySelector('.mj-fin') && /\+\d+/.test(document.querySelector('.mj-fin').innerText), null, 8000);
    const finPz = pz();
    if (process.env.CAPTURES) { await pa.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove())); await pa.screenshot({ path: process.env.CAPTURES + '/pz-fin-a.png' }); }
    const GP = DATA.MINIJEUX.GAINS.facile;
    verifie(vuPz !== null && prets && unA && melangesPz === 2 && !!finPz && finPz.etat === 'finie' && finPz.resultat.joueurs.map((j) => j.issue).join() === 'joue,fini' && finPzA !== null && finPzB !== null && reg8.charger().pieces - piecesAvantPz === GP.joue + GP.fini,
      `17d. le Défi puzzle en course : B voit la partie de A (${vuPz} ms) et la rejoint ; chacun son puzzle, joué en même temps ; B finit le premier : la fin chez les deux, les pièces du monde (${finPz && JSON.stringify(finPz.gains)})`);
  }
} finally {
  await navigateur.close();
  serveur.close();
}
for (const e of erreurs) console.log(`✗ erreur dans la page : ${e}`);
if (echecs.length || erreurs.length) { console.log(`Test à deux : ${echecs.length + erreurs.length} échec(s).`); process.exit(1); }
console.log('Test à deux : tout est bon.');
