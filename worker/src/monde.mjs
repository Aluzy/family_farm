// Le monde partagé (E-1) : un Durable Object par monde, qui fait autorité. Il garde la partie du monde,
// joue les commandes des joueurs avec le même moteur que le jeu (js/engine/, F0-3 : executerCommande),
// les numérote (la révision), les écrit dans un journal et les diffuse aux joueurs connectés, qui les
// rejouent chez eux (le moteur est déterministe : F0-4). Décisions du créateur :
//   F.1 : un coffre commun (l'inventaire de la partie du monde est à tous ses membres) ; D14 (I9c) : la caisse aussi
//         (ses pièces) : une vente de n'importe quel joueur l'alimente, un achat y puise ; chacun porte sa charge ;
//   D13 (I9a2, l'horloge commune : docs/fiches/ile/I9a2-note-horloge.md) : un monde (une île, horlogeVivante,
//         js/engine/temps-monde.js) a une horloge vivante, qui remplace F.2 (le temps figé, la nuit partagée d'un
//         coup : retirés avec la ferme d'avant à la bascule, I9h) : le temps y passe tant qu'un
//         joueur au moins est connecté, par pas de 5 s d'horloge déduits de l'heure du serveur (ils ne sont pas des
//         révisions : avant chaque geste, le monde rejoue les pas dus, et le geste porte son numéro de pas) ; la
//         nuit vient seule à 22 h et défile dix fois plus vite quand tous les joueurs connectés sont couchés
//         (temps.sommeil, acteur « monde ») ; l'énergie est celle de chaque joueur ; le dernier qui part endort le
//         monde, le premier qui revient le réveille là où il s'était arrêté ;
//   F.3 : un compte pour jouer en ligne (comptes.mjs) : un membre est un compte ;
//   F.4 : un monde est créé par copie volontaire d'une partie locale, qui reste intacte.
//
// Le stockage (une base SQLite, celle du Durable Object : `sql.exec(requête, ...valeurs)`) :
//   meta(cle, valeur)                 : version du jeu, propriétaire, nom, révision de l'instantané ; I9a2 :
//                                       horloge ({ pas, reel, actif, depart } : le pas de l'instantané et son
//                                       heure réelle, le monde éveillé ou non, l'heure du dernier départ),
//                                       sauvegarde (l'heure de la dernière sauvegarde à l'heure) ;
//   instantane(rev, json)             : la partie complète à la révision `rev` (refait toutes les
//                                       INSTANTANE_PAS pas ou INSTANTANE_GESTES gestes, et au départ du dernier) ;
//   journal(rev, id, acteur, cmd, ts, bilan) : chaque commande acceptée, dans l'ordre (id unique : un doublon
//                                       n'est jamais rejoué) ; I9a2 : cmd.pas, le pas où elle s'est jouée ; I9c : bilan,
//                                       ce qu'a fait un geste du commerce (vendu, acheté, le niveau du port), jamais rejoué ;
//   membres(compte, nom, role, revoque).
// La partie en mémoire se refait au réveil du Durable Object : le dernier instantané, puis le journal (I9a2 :
// chaque commande à son pas, les pas entre deux rejoués un à un).
//
// Le protocole (des messages JSON, par une WebSocket) :
//   → { t: 'hello', version, depuis?, pas?, prenom? } ← { t: 'bienvenue', rev, role, membres, horloge?, reglages } puis
//                                                      { t: 'rattrape', evts } (depuis `depuis`) ou
//                                                      { t: 'instantane', rev, partie }
//                                                   (I9a2 : horloge = { pas, reel, sommeil, maintenant, dormait? } :
//                                                   le pas du monde, son heure réelle, l'heure du serveur, depuis
//                                                   combien de temps le monde dormait ; au-delà de RETARD_PAS pas de
//                                                   retard, la partie entière plutôt que le journal)
//                                                   ← { t: 'refus', raison } (version, membre)
//   → { t: 'cmd', id, type, args }                ← { t: 'ack', id, ok, rev?, erreur? }
//                                                   ← à tous : { t: 'evt', rev, acteur, cmd: { id, type, args, pas? }, reel? }
//                                                   (I9a2 : le pas de la commande, l'heure réelle de ce pas ;
//                                                   I9c : bilan, ce qu'a fait un geste du commerce : bilanCommerce)
//   → { t: 'pos', x, y }                          ← aux autres : { t: 'pos', acteur, nom, x, y } (E-4 : où regarde
//                                                   chaque joueur ; relayé, jamais écrit ; POS_MS au plus souvent)
//                                                   ← aux autres, à son départ : { t: 'parti', acteur }
//                                                   (I9b, une île : l'intérêt par région. À qui joue dans la même
//                                                   région ou l'une des huit autour : à son pas ; aux autres : une fois
//                                                   toutes les POS_LOIN_MS ; à qui entre dans une région, à lui :
//                                                   { t: 'lot', pos: [les dernières positions des joueurs proches] })
//   → { t: 'coucher', oui }                       ← à tous : { t: 'couches', comptes, connectes } (E-5 : qui est
//                                                   couché ; gardé sur sa connexion, jamais écrit) ; tous
//                                                   couchés : à tous, { t: 'evt', acteur: 'monde', cmd: temps.sommeil
//                                                   { oui } } (I9a2 : la nuit file)
//   I9e : hello porte le prénom du personnage du joueur (prenom : le nom montré aux autres, au journal, dans les avis ;
//         sans lui, celui de l'adresse de la WebSocket) ; changé, la liste des membres est rediffusée.
//   → { t: 'reglages', taches }                   (I9e, le propriétaire seul) ← à tous : { t: 'reglages', reglages }
//                                                   (taches : l'attribution des tâches déléguée aux bâtisseurs)
//   I9a2 :                                         ← à tous, à chaque instantané au temps : { t: 'controle', pas,
//                                                   empreinte, reel, maintenant } (la partie du monde à ce pas :
//                                                   un joueur qui ne la retrouve pas redemande tout)

import {
  avancerJusqua, caseSurLIle, COMMANDES, DATA, farmTerrain, dureeDuPas, empreintePartie, energiesDe, executerCommande, GAME_VERSION, horlogeDe, horlogeVivante,
  limiterSolDirect, migrate, pasDe, pasDuMonde, pickUpAll, ramasserMorceau, refusDuRole,
  COMMANDES_DU_PORT, poserLieuDuPort, reglagesMonde,
  poidsDuMonde, regionsFerme, STATE_VERSION, vuDesRegions,
} from '../../js/engine/index.js';
import { estPartieIle, garderIle } from '../../js/engine/ile/jeu.js';
import { vuInitial } from '../../js/engine/monde-vu.js';
import {
  avancer as avancerSalle, jouer as jouerSalle, lancer as lancerSalle, nouvelleSalle, quitter as quitterSalle,
  rejoindre as rejoindreSalle, resumeSalle, vueSalle,
} from '../../js/engine/minijeux/salle.js';

export const MONDE = {
  JOURNAL_GARDE: 500,       // révisions gardées dans le journal avant le dernier instantané (le rattrapage)
  COMMANDES_PAR_MINUTE: 120,// commandes acceptées au plus par membre et par minute
  NOM_MAX: 40,
  POS_MS: 150,              // E-4 : une position relayée au plus toutes les POS_MS ms par joueur (≈ 5 par seconde)
  POS_MAX: 1e6,             // px : une position au-delà est ignorée
  INVITATION_JOURS: 7,      // E-3 : un lien d'invitation vaut tant de jours, et ne sert qu'une fois
  INVITATIONS_MAX: 20,      // liens en attente au plus par monde
  // I9a2 (un monde de l'île, l'horloge vivante) :
  INSTANTANE_PAS: 120,      // un instantané au temps, tous les 120 pas (10 minutes)…
  INSTANTANE_GESTES: 200,   // …ou tous les 200 gestes (au lieu des 20 révisions), et au départ du dernier joueur
  ALARME_MS: 600000,        // l'alarme du Durable Object, tant qu'un joueur est là : toutes les 10 minutes
  SAUVEGARDE_MS: 3600000,   // E-12 : une sauvegarde par heure de jeu en ligne (et au départ du dernier)
  RATTRAPAGE_MAX_PAS: 240,  // au plus tant de pas rejoués d'un coup (un réveil après une panne) ; au-delà, l'horloge
                            // reprend à l'heure, sans rattraper le reste
  // I9b (les changements de l'île) :
  REGIONS_SOL: 12,          // les régions du sol gardées en mémoire (un bloc posé dehors les lit : dehors.js) ; les plus
                            // anciennes s'en vont (une région ≈ 45 Ko, refaite en ≈ 12 ms)
  POS_LOIN_MS: 2000,        // une position relayée au plus toutes les POS_LOIN_MS ms à qui joue loin (hors des régions voisines)
  // I9c (le port en ligne) :
  ECART_CASES: 12,          // un geste du port dont la case est à plus de 12 cases de la dernière position relayée du
                            // joueur est refusé (la page donne la case ; PORT.PORTEE = 3, plus le chemin entre deux positions)
};
// (I9b : le sol d'une île, tiré de la graine pour un bloc posé dehors : ses dernières régions seulement)
limiterSolDirect(MONDE.REGIONS_SOL);

// Les commandes que le monde partagé accepte d'un joueur. La nuit ne se demande pas : nuit.dormir (la nuit qui défile, en
// solo) n'a pas cours ; temps.sommeil (I9a2) non plus : le monde la joue quand tous sont couchés, ou plus ; nuit.partagee
// (E-5, la nuit d'un coup d'avant la bascule) ne se rejoue que dans le journal d'un monde d'avant, à son réveil.
// (minijeu.fin : seul le monde la joue, à la fin d'une partie qu'il a tenue ; la page ne l'envoie pas)
export const COMMANDES_MONDE = new Set(Object.keys(COMMANDES).filter((t) => t !== 'nuit.dormir' && t !== 'nuit.partagee' && t !== 'temps.sommeil' && t !== 'minijeu.fin'));
export const ACTEUR_MONDE = 'monde';

// E-5 : les lits. `sockets` : [{ compte, couche }] (les connexions des membres) → qui est là, qui est
// couché (un compte l'est si l'une de ses connexions l'est) et si la nuit vient (tous couchés).
export function etatDesLits(sockets) {
  const connectes = new Set(), couches = new Set();
  for (const s of sockets) { connectes.add(s.compte); if (s.couche) couches.add(s.compte); }
  return { connectes: connectes.size, couches: [...couches], nuit: connectes.size > 0 && couches.size === connectes.size };
}
// Les rôles (E-11 : js/engine/roles.js dit ce que chacun peut faire) : le propriétaire, et ceux qu'il
// invite ou dont il change le rôle : bâtisseur, ami jardinier, visiteur.
export const ROLES = { proprietaire: 'proprietaire', batisseur: 'batisseur', jardinier: 'jardinier', visiteur: 'visiteur' };
export const ROLES_INVITES = ['batisseur', 'jardinier', 'visiteur'];
// E-12 : les sauvegardes du monde dans R2 (le bucket du Worker, sous mondes/<id du Durable Object>/) :
// une après chaque nuit partagée, et à la demande du propriétaire ; les GARDER dernières sont gardées. I9a2, un
// monde de l'île (cinq nuits par heure) : une par heure de jeu en ligne (SAUVEGARDE_MS), et au départ du dernier.
export const SAUVEGARDES = { GARDER: 14 };
const RESTAURER = 'monde.restaurer';   // (la marque d'une restauration dans le journal : jamais rejouée)
// I9f : les autres marques du journal, jamais rejouées : le monde passé à la version du serveur (et, pour une ferme d'avant,
// sur l'île), la copie remise à jour depuis la partie solo du propriétaire. Un joueur qui revient d'avant l'une d'elles
// reçoit la partie entière.
const MIGRER = 'monde.migrer', REMPLACER = 'monde.remplacer';
// Une ferme d'avant l'île (mise en ligne avant la bascule) : les refus, en mots.
export const AVANT_ILE = {
  COPIE: 'Cette partie date d\'avant l\'île : seule une île se met en ligne.',
  PROPRIETAIRE: 'Ce monde est ta ferme d\'avant l\'île : il ne s\'ouvre plus. Dans ⚙️ Options › Jeu en ligne, remplace-le par ton île (🔄) ou retire-le de tes mondes.',
  INVITER: 'Ce monde est une ferme d\'avant l\'île : on n\'y invite plus. Invite tes amis sur ton île en ligne.',
  INVITE: 'Ce monde est une ferme d\'avant l\'île : il ne s\'ouvre plus. Retire-le de tes mondes (⚙️ Options › Jeu en ligne) et demande à ton ami de t\'inviter sur son île.',
};
const MARQUES = new Set([RESTAURER, MIGRER, REMPLACER]);
export const JOURNAL_PAGE = 50;

const lignes = (r) => (r && typeof r.toArray === 'function' ? r.toArray() : Array.isArray(r) ? r : []);
const ID_RE = /^[A-Za-z0-9_-]{6,64}$/;

export function creerTablesMonde(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS meta (cle TEXT PRIMARY KEY, valeur TEXT NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS instantane (rev INTEGER PRIMARY KEY, json TEXT NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS journal (rev INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, acteur TEXT NOT NULL, cmd TEXT NOT NULL, ts INTEGER NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS membres (compte TEXT PRIMARY KEY, nom TEXT NOT NULL, role TEXT NOT NULL, revoque INTEGER NOT NULL DEFAULT 0)');
  // (E-3 : les invitations : l'empreinte du secret, sa date, sa fin, qui l'a utilisée)
  sql.exec('CREATE TABLE IF NOT EXISTS invitations (hash TEXT PRIMARY KEY, cree INTEGER NOT NULL, expire INTEGER NOT NULL, par TEXT)');
  // (E-11 : le rôle que donne une invitation ; une base d'avant l'a sans cette colonne)
  // (ajoutée une fois : sur une base qui l'a déjà, SQLite refuse, et c'est bien)
  try { lignes(sql.exec('ALTER TABLE invitations ADD COLUMN role TEXT')); } catch (e) { /* (déjà là) */ }
  // (I9c : le bilan d'un geste du commerce au journal : qui a vendu quoi, pour combien ; une base d'avant l'a sans)
  try { lignes(sql.exec('ALTER TABLE journal ADD COLUMN bilan TEXT')); } catch (e) { /* (déjà là) */ }
  // (I9f : la partie d'avant la dernière mise à jour du monde, gardée ici aussi : la sauvegarde du monde peut manquer)
  sql.exec('CREATE TABLE IF NOT EXISTS avant_migration (t INTEGER PRIMARY KEY, de TEXT NOT NULL, rev INTEGER NOT NULL, json TEXT NOT NULL)');
  // (les mini-jeux : les salles ouvertes, en cours ou juste finies ; le monde peut s'endormir pendant une partie)
  sql.exec('CREATE TABLE IF NOT EXISTS minijeux (id TEXT PRIMARY KEY, json TEXT NOT NULL, maj INTEGER NOT NULL)');
}

// I9c : les gestes du port (leur case est vérifiée : refusDeLaCase).
const GESTES_DU_PORT = new Set(COMMANDES_DU_PORT);
// I9c : le bilan d'un geste du commerce (`c`, la commande ; `r`, son résultat), pour le journal du monde et pour les
// autres joueurs : { objet, n, gain } ; null pour un autre geste.
export function bilanCommerce(c, r) {
  const a = (c && c.args) || {};
  switch (c && c.type) {
    case 'port.vendre': return { objet: a.objet, n: r.sold, gain: r.gain };
    default: return null;
  }
}

// I9e : le bilan d'un geste du village (`s` : la partie, après le geste) : qui a changé quoi, signé dans le journal du
// monde et dit au propriétaire (un ordre de tâche, la tâche d'avant et d'après ; un commerce ouvert ou suggéré ; un
// nom…) ; pour un geste du commerce, son bilan (bilanCommerce) ; null pour un autre geste.
const prenomDe = (s, id) => { const v = s && Array.isArray(s.villageois) ? s.villageois.find((x) => x && x.id === id) : null; return v ? v.prenom : null; };
export function bilanGeste(c, r, s = null) {
  const b = bilanCommerce(c, r);
  if (b) return b;
  const a = (c && c.args) || {};
  switch (c && c.type) {
    case 'villageois.attribuer': return { id: a.id, prenom: r.prenom || prenomDe(s, a.id), avant: r.avant || null, apres: r.tache || null };
    case 'villageois.outil': return { id: a.id, prenom: prenomDe(s, a.id), outil: r.outil || null, repris: a.outil === 'reprendre' };
    case 'villageois.vendre': return { id: a.id, prenom: prenomDe(s, a.id), n: Array.isArray(r.vendre) ? r.vendre.length : 0 };
    case 'villageois.foyer': return { a: prenomDe(s, a.a), b: prenomDe(s, a.b) };
    case 'villageois.enfant': return { foyer: a.foyer };
    case 'commerce.ouvrir': return { id: a.id, prenom: prenomDe(s, a.id), sorte: a.sorte, nom: r.nom || null };
    case 'commerce.rejoindre': return { id: a.id, prenom: prenomDe(s, a.id), commerce: a.commerce };
    case 'commerce.suggerer': return { id: a.id, prenom: r.prenom || prenomDe(s, a.id), sorte: a.sorte, nom: r.nom || null };
    case 'nom.donner': return { quoi: a.quoi, nom: r.nom || null, avant: r.avant || null };
    // (I2b : un palier de la charrette du village : la branche, le palier, son prix)
    case 'charrette.palier': return { branche: r.branche, palier: r.palier, prix: r.prix, nom: r.nom || null };
    default: return null;
  }
}

// I9e : le prénom qu'envoie la page (hello), nettoyé comme celui de l'adresse (worker/src/index.js nomAffiche) : sans
// caractère de contrôle ni balise, 20 caractères au plus ; '' sans prénom (le nom du membre ne change pas).
export function prenomDuJoueur(v) {
  return Array.from(String(typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f<>]+/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 20).join('').trim();
}

// I9f : deux versions du jeu (« 1.22.0 ») comparées : < 0, 0, > 0.
export function comparerVersions(a, b) {
  const x = String(a || '').split('.').map((n) => Number(n) || 0), y = String(b || '').split('.').map((n) => Number(n) || 0);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}

// I9f : ce qu'une île a de plus en ligne, posé là où il manque (la mise en ligne, une restauration, une île mise en ligne
// avant I9b, I9c ou I9d) : son horloge ; l'énergie, le sac et l'amitié du propriétaire, celles de la partie (I9a2,
// I9b, I9d) ; le lieu du port (I9c). Ce qui est déjà là est gardé (la charge du portage d'avant s'efface).
function preparerIle(s, proprietaire) {
  horlogeDe(s);
  const E = energiesDe(s);
  if (!(proprietaire in E) && Number.isFinite(s.energie)) E[proprietaire] = Math.max(0, Math.round(s.energie));
  if (!s.sacs || typeof s.sacs !== 'object' || Array.isArray(s.sacs)) s.sacs = {};
  if (s.equipement && s.equipement.sac && !s.sacs[proprietaire]) { s.sacs[proprietaire] = s.equipement.sac; s.equipement.sac = null; }
  delete s.charges;
  delete s.portage;
  poserLieuDuPort(s);
  if (!s.amities || typeof s.amities !== 'object' || Array.isArray(s.amities)) s.amities = {};
  poserAmitieDuProprietaire(s, proprietaire);
}

// I9d : l'amitié du propriétaire d'une île (state.amities, temps-monde.js amitieDuJoueur) : à la mise en ligne, et à
// une restauration dont la partie n'en porte aucune (une sauvegarde d'avant I9d, une partie solo), c'est l'amitié de sa
// partie, qui reste aussi celle du village ; une amitié de chacun déjà là est gardée telle quelle.
function poserAmitieDuProprietaire(s, proprietaire) {
  const A = s.amities && typeof s.amities === 'object' && !Array.isArray(s.amities) ? s.amities : (s.amities = {});
  if (Object.keys(A).length || !s.amitie || typeof s.amitie !== 'object') return;
  A[proprietaire] = JSON.parse(JSON.stringify(s.amitie));
}

// E-3 : un secret d'invitation au hasard (24 octets : 192 bits, en base64url) et son empreinte.
export function secretAuHasard() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function empreinteSecret(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const SECRET_RE = /^[A-Za-z0-9_-]{32}$/;

// La copie d'une île (I9f ; la ferme seule d'E-8 est retirée depuis la bascule, I9h) : elle garde ce qui a été pris
// dehors (et le jour où cela revient) et les régions vues du monde (là où l'on repousse) ; les chemins et les rails posés
// (dehors), les liens du village (voisins) restent aussi. Le brouillard du propriétaire (monde.vu) part dans son
// navigateur (js/ui/compte.js, comme celui des invités, I9a) : la copie garde le vu des régions de sa ferme (sur l'île,
// le cercle de vue autour du point d'apparition), celui que chacun a en entrant. Ce qu'une partie d'avant gardait des voisinages d'avant (state.monde.habitants, hameaux, les
// fêtes, les secrets) ne part pas en ligne. Le personnage, s'il était hors de la ferme, y revient.
export const GRAND_MONDE_ILE = ['habitants', 'hameaux'];
export function elaguer(s) {
  const m = s.monde && typeof s.monde === 'object' ? s.monde : {};
  for (const k of GRAND_MONDE_ILE) delete m[k];
  const T = farmTerrain(s), F = T.FERME;
  // (l'île est une seule grille, C17 : sa « ferme » couvre toute la carte ; le vu de ses régions serait l'île entière,
  // sans brouillard : chacun y entre avec le cercle de vue autour du point d'apparition, comme une partie neuve)
  const ileEntiere = !!F && F.LARGEUR >= T.LARGEUR && F.HAUTEUR >= T.HAUTEUR;
  m.vu = ileEntiere ? vuInitial(T, Number.isInteger(m.ici) ? m.ici : null) : vuDesRegions(T, regionsFerme(T));
  delete s.fetes;     // (V-4 : les fêtes des hameaux d'avant)
  delete s.secrets;   // (D-2 : les secrets du monde d'avant)
  m.but = null;
  const t = migrate({ v: s.version, t: 0, s });
  t.mondePartage = true;
  if (t.monde && Number.isInteger(t.monde.ici) && !caseSurLIle(t, t.monde.ici)) t.monde.ici = null;
  return t;
}

// E-12 : les sauvegardes d'un monde, dans un bucket R2 (`bucket` : put, get, list, delete), sous `prefixe`.
// Une clé : <prefixe><ms, sur 15 chiffres>-<rev>.json (l'ordre des clés est celui du temps).
export class SauvegardesMonde {
  constructor(bucket, prefixe) {
    this.bucket = bucket;
    this.prefixe = prefixe;
  }

  // La partie `partie` (révision `rev`, jour `jour`), sauvée ; les plus anciennes au-delà de GARDER, retirées.
  async sauver(partie, { rev, jour, raison, t }) {
    const cle = `${this.prefixe}${String(Math.floor(t)).padStart(15, '0')}-${rev}.json`;
    const meta = { rev: String(rev), jour: String(jour), raison: String(raison), t: String(Math.floor(t)) };
    await this.bucket.put(cle, JSON.stringify({ v: GAME_VERSION, rev, jour, raison, t, s: partie }), { httpMetadata: { contentType: 'application/json' }, customMetadata: meta });
    const toutes = await this.liste();
    for (const x of toutes.slice(SAUVEGARDES.GARDER)) await this.bucket.delete(x.cle);
    return { cle, rev, jour, raison, t };
  }

  // Les sauvegardes, de la plus récente à la plus ancienne : [{ cle, rev, jour, raison, t, taille }].
  async liste() {
    const out = [];
    let cursor;
    do {
      const page = await this.bucket.list({ prefix: this.prefixe, cursor, include: ['customMetadata'] });
      for (const o of page.objects || []) {
        const m = o.customMetadata || {};
        out.push({ cle: o.key, rev: Number(m.rev) || 0, jour: Number(m.jour) || 0, raison: m.raison || '', t: Number(m.t) || 0, taille: o.size || 0 });
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    return out.sort((a, b) => (a.cle < b.cle ? 1 : a.cle > b.cle ? -1 : 0));
  }

  // La sauvegarde `cle` (de ce monde seulement), ou null.
  async lire(cle) {
    if (typeof cle !== 'string' || !cle.startsWith(this.prefixe) || !/^[0-9]{15}-[0-9]+\.json$/.test(cle.slice(this.prefixe.length))) return null;
    const o = await this.bucket.get(cle);
    if (!o) return null;
    try { return JSON.parse(await o.text()); } catch (e) { return null; }
  }
}

export class MondeRegistre {
  constructor(sql, maintenant = () => Date.now()) {
    this.sql = sql;
    this.maintenant = maintenant;
    this.partie = null;      // la partie en mémoire (refaite à la demande : charger)
    this.rev = 0;
    this.debits = new Map(); // compte → [heures des dernières commandes]
    this.positions = new Map(); // E-4 : compte → l'heure de sa dernière position relayée (rien n'est écrit)
    // I9b, l'intérêt par région (une île) : compte → { rx, ry } (la région de sa dernière position) ; le dernier message
    // de position de chacun (pour le lot d'une région où l'on entre) ; « source>dest » → l'heure du dernier relais loin
    this.regionsJoueurs = new Map();
    this.dernieresPos = new Map();
    this.relaisLoin = new Map();
    // I9a2 (un monde de l'île) : l'heure réelle du pas où en est la partie en mémoire, le monde éveillé ou non, le pas
    // et les gestes depuis le dernier instantané ; `quandAvance(r)` : le Durable Object écoute ce que le temps a fait
    this.reel = null;
    this.actif = false;
    this.depart = null;
    this.pasInstantane = 0;
    this.gestes = 0;
    this.quandAvance = null;
    creerTablesMonde(sql);
  }

  un(q, ...v) { return lignes(this.sql.exec(q, ...v))[0] || null; }
  tous(q, ...v) { return lignes(this.sql.exec(q, ...v)); }
  faire(q, ...v) { lignes(this.sql.exec(q, ...v)); }
  meta(cle) { const r = this.un('SELECT valeur FROM meta WHERE cle = ?', cle); return r ? r.valeur : null; }
  poserMeta(cle, valeur) { this.faire('INSERT INTO meta (cle, valeur) VALUES (?, ?) ON CONFLICT(cle) DO UPDATE SET valeur = excluded.valeur', cle, String(valeur)); }

  existe() { return this.meta('version') !== null; }

  // F.4 : la copie d'une partie locale (`partie` : { v, t, s } comme le jeu l'exporte, ou la partie seule), prête à
  // devenir la partie d'un monde de `proprietaire` : { ok, s } ou { ok: false, statut?, erreur }. I9f : la même pour la
  // mise en ligne et pour la copie remise à jour (remplacer) ; une île emporte tout ce qu'elle a (la ferme, ce qui est pris
  // dehors, les chemins et les rails, le port, les villageois et leurs liens, les commerces, la charrette du village, la
  // chronique, ce qu'on sait des traits), dans le plafond de poids (VILLAGE.EN_LIGNE) ; ce qui se tire de la graine n'y
  // est pas.
  copie(partie, proprietaire) {
    let s;
    try { s = migrate(partie && partie.s ? partie : { v: partie && partie.version, t: 0, s: partie }); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !s.carte) return { ok: false, erreur: 'Cette partie ne peut pas être mise en ligne (illisible).' };
    // (seule une île se met en ligne : une ferme d'avant l'île ne s'ouvrirait pas, MondeRegistre.accueil)
    if (!estPartieIle(s)) return { ok: false, statut: 400, erreur: AVANT_ILE.COPIE };
    // (I9a2 : une île garde sa nuit en cours, que ses pas feront défiler)
    s.reveil = false;
    // (E-6 : le monde ne ramasse pas, il n'a pas de personnage à lui : ce qui attendait entre au coffre
    // commun, et désormais tout y va droit : les œufs, le lait, la laine, la récolte)
    pickUpAll(s);
    for (const m of [...(s.morceaux || [])]) ramasserMorceau(s, m.n);   // (E-9 : les morceaux au sol aussi)
    s.ramassage = false;
    // (I9f : la fenêtre du retour d'une partie solo passée sur l'île, et son cadeau, restent à la partie solo)
    if (s.retourIle && !s.retourIle.monde) delete s.retourIle;
    s = elaguer(s);
    // (I9a2 : l'horloge commune d'une île, au pas 0 ; l'énergie du propriétaire est celle de sa partie ; I9b : le sac de
    // chacun, celui du propriétaire est le sac de sa partie, les autres arrivent sans ; I9c : le lieu du port est écrit
    // dans la partie : le comptoir est le même pour le monde et pour chacun ; I9d : l'amitié de chacun avec les villageois,
    // celle du propriétaire est l'amitié de sa partie, qui reste aussi celle du village : temps-monde.js amitieDuJoueur)
    if (horlogeVivante(s)) {
      s.sacs = {};
      s.amities = {};
      s.energies = {};
      preparerIle(s, proprietaire);
      // (I9f : le plafond de poids d'un monde de l'île : ce que reçoit un joueur qui entre, chaque instantané, chaque
      // sauvegarde ; dans elle, l'île hors de la ferme)
      const P = DATA.VILLAGE.EN_LIGNE, p = poidsDuMonde(s), ko = (n) => Math.ceil(n / 1024);
      if (p.partie > P.PARTIE_KO * 1024) return { ok: false, statut: 413, poids: p, erreur: `Ton île pèse ${ko(p.partie)} Ko en ligne : un monde en porte ${P.PARTIE_KO} Ko au plus. Elle ne peut pas être mise en ligne telle quelle.` };
      if (p.dehors > P.DEHORS_KO * 1024) return { ok: false, statut: 413, poids: p, erreur: `Ce qui a été pris sur ton île pèse ${ko(p.dehors)} Ko : un monde en porte ${P.DEHORS_KO} Ko au plus. Laisse repousser ce que tu as pris dehors, puis réessaie.` };
    }
    return { ok: true, s };
  }

  // Le monde est-il une île (et non une ferme d'avant l'île, mise en ligne avant la bascule) ? Une partie illisible : non.
  estIle() {
    try { return estPartieIle(this.charger()); } catch (e) { return false; }
  }

  // F.4 : le monde naît de la copie d'une partie locale (copie), au nom de son propriétaire.
  creer({ proprietaire, nom = 'Propriétaire', partie, version = GAME_VERSION, titre = 'Ma ferme' }) {
    if (this.existe()) return { ok: false, erreur: 'Ce monde existe déjà.' };
    if (!proprietaire) return { ok: false, erreur: 'Un monde a un propriétaire.' };
    const c = this.copie(partie, proprietaire);
    if (!c.ok) return c;
    const s = c.s;
    if (horlogeVivante(s)) this.poserMeta('horloge', JSON.stringify({ pas: pasDe(s), reel: this.maintenant(), actif: false, depart: null }));
    this.faire('INSERT INTO instantane (rev, json) VALUES (?, ?)', 0, JSON.stringify(s));
    this.poserMeta('version', version);
    // (I9f : le format de la partie, celui du moteur du serveur : un jeu qui en dit un autre n'entre pas, refusDuJeu)
    this.poserMeta('format', STATE_VERSION);
    this.poserMeta('proprietaire', proprietaire);
    this.poserMeta('titre', String(titre).slice(0, MONDE.NOM_MAX));
    this.poserMeta('cree', this.maintenant());
    this.ajouterMembre(proprietaire, nom, ROLES.proprietaire);
    this.partie = s;
    this.rev = 0;
    this.reel = this.maintenant();
    this.actif = false;
    this.pasInstantane = pasDe(s);
    this.gestes = 0;
    return { ok: true, rev: 0 };
  }

  // La partie en mémoire : le dernier instantané, puis les commandes du journal jouées depuis. I9a2 (un monde de
  // l'île) : chaque commande à son pas (cmd.pas), les pas d'entre deux rejoués un à un ; l'heure réelle du pas où
  // l'on arrive se déduit de celle de l'instantané (l'ancre, meta horloge) et de la durée de chaque pas joué.
  charger() {
    if (this.partie) return this.partie;
    const inst = this.un('SELECT rev, json FROM instantane ORDER BY rev DESC LIMIT 1');
    if (!inst) return null;
    const s = JSON.parse(inst.json);
    // (I9f : une partie d'une autre version du jeu, ou une ferme d'avant à faire passer sur l'île : mise à jour d'abord)
    if (this.aMettreAJour()) return this.mettreAJour(s, inst.rev);
    const vivante = horlogeVivante(s), H = this.horloge();
    let rev = inst.rev, reel = Number.isFinite(H.reel) ? H.reel : this.maintenant(), gestes = 0;
    const suivre = (ev, d) => { reel += d; };
    this.pasInstantane = pasDe(s);
    for (const e of this.tous('SELECT rev, acteur, cmd FROM journal WHERE rev > ? ORDER BY rev', inst.rev)) {
      const c = JSON.parse(e.cmd);
      if (MARQUES.has(c.type)) { rev = e.rev; continue; }   // (E-12, I9f : une marque, pas une commande)
      if (vivante && Number.isInteger(c.pas)) avancerJusqua(s, c.pas, suivre);
      const r = executerCommande(s, c, vivante && e.acteur !== ACTEUR_MONDE ? { acteur: e.acteur } : {});
      if (!r.ok) throw new Error(`le journal ne se rejoue pas à la révision ${e.rev} : ${r.error}`);
      rev = e.rev;
      gestes += 1;
    }
    this.partie = s;
    this.rev = rev;
    this.reel = reel;
    this.actif = vivante && H.actif === true;
    this.depart = Number.isFinite(H.depart) ? H.depart : null;
    this.gestes = gestes;
    return s;
  }

  /* -- I9f : la mise à jour d'un monde (une autre version du jeu) -- */

  // La partie du monde est-elle d'une autre version que celle du serveur (sa version du jeu, le format de son moteur) ?
  // (Le passage d'une ferme d'avant sur l'île, I7f, est retiré : les parties d'avant ne se lisent plus.)
  aMettreAJour() {
    return this.meta('version') !== GAME_VERSION || this.meta('format') !== String(STATE_VERSION);
  }
  // La mise à jour, à la première ouverture du monde par ce serveur (charger) : la partie lue (son dernier instantané, à la
  // révision `rev0`) passe au format du serveur (migrate, sans l'île), le journal d'après se rejoue (une commande qui ne
  // passe plus est sautée et comptée : perdus), la partie d'avant est gardée (la table avant_migration, et une sauvegarde
  // du monde par le Durable Object : aSauver). Une île d'avant I9b, I9c ou I9d reçoit ce qui lui manque (preparerIle).
  // Une marque au journal (monde.migrer) : un joueur qui revient d'avant elle reçoit la partie entière. Le monde prend la
  // version du serveur ; un jeu d'avant n'y entre plus (refusDuJeu).
  mettreAJour(brute, rev0) {
    const t = this.maintenant();
    const de = { version: this.meta('version') || '', format: Number.isInteger(brute && brute.version) ? brute.version : 0 };
    const s = migrate({ v: brute && brute.version, t: 0, s: brute }, STATE_VERSION, { ile: false });
    const vivante = horlogeVivante(s);
    let rev = rev0, perdus = 0;
    for (const e of this.tous('SELECT rev, acteur, cmd FROM journal WHERE rev > ? ORDER BY rev', rev0)) {
      rev = e.rev;
      let c = null;
      try { c = JSON.parse(e.cmd); } catch (x) { c = null; }
      if (!c || MARQUES.has(c.type)) continue;
      try {
        if (vivante && Number.isInteger(c.pas)) avancerJusqua(s, c.pas);
        if (!executerCommande(s, c, vivante && e.acteur !== ACTEUR_MONDE ? { acteur: e.acteur } : {}).ok) perdus += 1;
      } catch (x) { perdus += 1; }
    }
    const proprietaire = this.meta('proprietaire');
    // (la partie d'avant, gardée : ici, et dans les sauvegardes du monde)
    garderIle(s); // (l'île vivante écrite dans la partie)
    const avant = JSON.stringify(s), raison = 'avant-mise-a-jour';
    this.faire('DELETE FROM avant_migration');
    this.faire('INSERT INTO avant_migration (t, de, rev, json) VALUES (?, ?, ?, ?)', t, `${de.version}/${de.format}`, rev, avant);
    this.aSauver = { partie: JSON.parse(avant), rev, jour: s.day, raison };
    if (horlogeVivante(s)) preparerIle(s, proprietaire);
    this.partie = s;
    this.rev = rev + 1;
    const marque = { id: `migre-${this.rev}-${t.toString(36)}`, type: MIGRER, args: { de: de.version, format: de.format, vers: GAME_VERSION, versFormat: STATE_VERSION } };
    const bilan = { de: de.version, format: de.format, vers: GAME_VERSION, versFormat: STATE_VERSION, ...(perdus ? { perdus } : {}) };
    this.faire('INSERT INTO journal (rev, id, acteur, cmd, ts, bilan) VALUES (?, ?, ?, ?, ?, ?)', this.rev, marque.id, ACTEUR_MONDE, JSON.stringify(marque), t, JSON.stringify(bilan));
    this.poserMeta('version', GAME_VERSION);
    this.poserMeta('format', STATE_VERSION);
    this.poserMeta('migre', t);
    this.reel = t;
    this.actif = false;
    this.depart = null;
    this.gestes = 0;
    this.instantane();
    this.migration = bilan;
    return s;
  }
  // La partie gardée avant la dernière mise à jour : { t, de, rev, partie }, ou null.
  avantMigration() {
    const r = this.un('SELECT t, de, rev, json FROM avant_migration ORDER BY t DESC LIMIT 1');
    if (!r) return null;
    try { return { t: r.t, de: r.de, rev: r.rev, partie: JSON.parse(r.json) }; } catch (e) { return null; }
  }

  // I9f : le jeu d'un joueur (sa version, le format de son moteur) peut-il jouer ici ? Le monde joue la version du serveur
  // (mise à jour à sa première ouverture) : un jeu plus ancien recharge la page ; un plus récent attend que le serveur le
  // soit ; un jeu qui ne dit pas son format (d'avant I9f) n'entre pas dans un monde mis à jour. → le refus en mots, ou null.
  refusDuJeu(version, format) {
    const v = this.meta('version'), f = Number(this.meta('format')) || STATE_VERSION;
    const fj = Number.isInteger(format) ? format : null;
    if (version === v && (fj === f || (fj === null && this.meta('migre') === null))) return null;
    const recent = comparerVersions(version, v) > 0 || (version === v && fj !== null && fj > f);
    if (recent) return `Ce monde joue encore la version ${v} du jeu ; la tienne est plus récente (${version}) : le serveur se met à jour, réessaie dans quelques minutes.`;
    return `Ce monde joue la version ${v} du jeu ; la tienne est ${version || 'inconnue'}${version === v ? ', d\'avant sa mise à jour' : ''} : recharge la page pour mettre le jeu à jour.`;
  }

  /* -- I9a2 : l'horloge commune d'un monde de l'île -- */

  // L'ancre gardée (meta horloge) : { pas, reel, actif, depart }.
  horloge() {
    try { const h = JSON.parse(this.meta('horloge') || 'null'); return h && typeof h === 'object' ? h : {}; } catch (e) { return {}; }
  }
  poserHorloge() {
    this.poserMeta('horloge', JSON.stringify({ pas: pasDe(this.partie), reel: this.reel, actif: this.actif, depart: this.depart }));
  }
  vivante() {
    return horlogeVivante(this.charger());
  }

  // Les pas dus à l'heure `t` (réelle, celle du serveur), joués un à un ; rien si le monde dort, ou si son horloge
  // est figée (F.2). Un instantané au temps, tous les INSTANTANE_PAS pas. Rend { pas (joués), reveil, instantane }.
  avancer(t = this.maintenant()) {
    const s = this.charger();
    const out = { pas: 0, reveil: false, instantane: false };
    if (!s || !horlogeVivante(s) || !this.actif) return out;
    if (!Number.isFinite(this.reel)) this.reel = t;
    while (this.reel + dureeDuPas(s) <= t) {
      // (une panne, un réveil très tardif : l'horloge reprend à l'heure, sans tout rattraper)
      if (out.pas >= MONDE.RATTRAPAGE_MAX_PAS) { this.reel = t; out.instantane = true; break; }
      const d = dureeDuPas(s);
      if (pasDuMonde(s).reveil) out.reveil = true;
      this.reel += d;
      out.pas += 1;
    }
    if (out.instantane || pasDe(s) - this.pasInstantane >= MONDE.INSTANTANE_PAS) { this.instantane(); out.instantane = true; }
    if ((out.reveil || out.instantane) && this.quandAvance) this.quandAvance(out);
    return out;
  }

  // Le premier joueur arrive : le monde se réveille là où il s'était arrêté, sans rattraper le temps passé sans
  // personne (l'ancre : son pas, à l'heure `t`). Rend { dormait (ms, ou null) } s'il dormait, sinon null.
  reprendre(t = this.maintenant()) {
    const s = this.charger();
    if (!s || !horlogeVivante(s) || this.actif) return null;
    const dormait = Number.isFinite(this.depart) ? Math.max(0, t - this.depart) : null;
    this.reel = t;
    this.actif = true;
    this.instantane();
    if (this.meta('sauvegarde') === null) this.poserMeta('sauvegarde', t);
    return { dormait };
  }

  // Le dernier joueur part : les pas dus, un instantané (avec son pas), et le monde s'endort (plus rien ne tourne).
  endormir(t = this.maintenant()) {
    const s = this.charger();
    if (!s || !horlogeVivante(s) || !this.actif) return null;
    this.avancer(t);
    this.actif = false;
    this.depart = t;
    this.instantane();
    return { pas: pasDe(s), jour: s.day };
  }

  // Tous les joueurs connectés sont couchés (`oui`), ou plus : la commande du monde temps.sommeil, si elle change
  // quelque chose.
  sommeil(oui, t = this.maintenant()) {
    const s = this.charger();
    if (!s || !horlogeVivante(s)) return { ok: false, erreur: 'Ce monde n\'a pas d\'horloge vivante.' };
    this.avancer(t);
    if (horlogeDe(s).sommeil === (oui === true)) return { ok: true, rien: true };
    return this.jouer(ACTEUR_MONDE, { id: `sommeil-${this.rev + 1}-${t.toString(36)}`, type: 'temps.sommeil', args: { oui: oui === true } }, t);
  }

  // Ce qu'un joueur reçoit de l'horloge : { pas, reel, sommeil, maintenant } (null : F.2).
  horlogeAccueil(t = this.maintenant()) {
    const s = this.charger();
    if (!s || !horlogeVivante(s)) return null;
    return { pas: pasDe(s), reel: this.reel, sommeil: horlogeDe(s).sommeil, maintenant: t };
  }

  // La sauvegarde à l'heure (E-12) est-elle due : une par heure de jeu en ligne ? Si oui, l'heure est notée.
  sauvegardeDue(t = this.maintenant()) {
    if (!this.vivante() || !this.actif) return false;
    const der = Number(this.meta('sauvegarde'));
    if (Number.isFinite(der) && der > 0 && t - der < MONDE.SAUVEGARDE_MS) return false;
    this.poserMeta('sauvegarde', t);
    return Number.isFinite(der) && der > 0;
  }

  ajouterMembre(compte, nom, role = ROLES.batisseur) {
    if (!ROLES[role]) return { ok: false, erreur: 'Rôle inconnu.' };
    this.faire('INSERT INTO membres (compte, nom, role, revoque) VALUES (?, ?, ?, 0) ON CONFLICT(compte) DO UPDATE SET nom = excluded.nom, role = excluded.role, revoque = 0',
      compte, String(nom || 'Joueur').slice(0, MONDE.NOM_MAX), role);
    return { ok: true };
  }
  revoquer(compte) {
    if (compte === this.meta('proprietaire')) return { ok: false, erreur: 'Le propriétaire ne se révoque pas.' };
    this.faire('UPDATE membres SET revoque = 1 WHERE compte = ?', compte);
    return { ok: true };
  }
  // Le membre `compte` (actif), ou null.
  membre(compte) {
    const m = this.un('SELECT compte, nom, role, revoque FROM membres WHERE compte = ?', String(compte || ''));
    return m && !m.revoque ? m : null;
  }
  // E-4 : le nom montré du membre `compte` (le prénom de son personnage, redit à chaque connexion) : vrai
  // s'il a changé.
  renommer(compte, nom) {
    const m = this.membre(compte), n = String(nom || '').slice(0, MONDE.NOM_MAX);
    if (!m || !n || m.nom === n) return false;
    this.faire('UPDATE membres SET nom = ? WHERE compte = ?', n, String(compte));
    return true;
  }
  membres() { return this.tous('SELECT compte, nom, role FROM membres WHERE revoque = 0 ORDER BY role DESC, nom'); }

  // I9e : les réglages du monde (js/engine/roles.js reglagesMonde : taches, l'attribution des tâches déléguée aux
  // bâtisseurs ; éteint par défaut), gardés dans meta.
  reglages() {
    let r = null;
    try { r = JSON.parse(this.meta('reglages') || 'null'); } catch (e) { r = null; }
    return reglagesMonde(r);
  }
  changerReglages(par, r) {
    if (par !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde change ses réglages.' };
    const avant = this.reglages(), apres = reglagesMonde({ ...avant, ...(r && typeof r === 'object' ? r : {}) });
    this.poserMeta('reglages', JSON.stringify(apres));
    return { ok: true, reglages: apres };
  }

  // L'accueil d'un joueur : refusé si ce n'est pas un membre, ou si son jeu n'a pas la version du monde ;
  // sinon ce qui lui manque depuis la révision `depuis` (les commandes du journal), ou tout (l'instantané
  // de la partie à la révision courante).
  accueil(compte, { version, format, depuis, pas } = {}) {
    const m = this.membre(compte);
    if (!m) return { ok: false, raison: 'membre', erreur: 'Tu n\'es pas (ou plus) membre de ce monde.' };
    // (I9f : la partie d'abord, que le monde met à jour s'il le faut ; puis le jeu du joueur, comparé à la version du monde)
    const s = this.charger();
    // (une ferme d'avant l'île ne s'ouvre plus : son propriétaire peut la remplacer par son île, chacun la retirer de ses mondes)
    if (!estPartieIle(s)) return { ok: false, raison: 'avant-ile', erreur: compte === this.meta('proprietaire') ? AVANT_ILE.PROPRIETAIRE : AVANT_ILE.INVITE };
    const refusJeu = this.refusDuJeu(version, format);
    if (refusJeu) return { ok: false, raison: 'version', erreur: refusJeu };
    // (I9a2 : un joueur arrive : le monde, s'il dormait, se réveille là où il s'était arrêté ; sinon, ses pas dus)
    const t = this.maintenant();
    const reprise = this.reprendre(t);
    if (!reprise) this.avancer(t);
    const horloge = this.horlogeAccueil(t);
    if (horloge && reprise && reprise.dormait !== null) horloge.dormait = reprise.dormait;
    const base = { ok: true, rev: this.rev, role: m.role, titre: this.meta('titre'), proprietaire: this.meta('proprietaire'), membres: this.membres(), reglages: this.reglages(), ...(horloge ? { horloge } : {}) };
    const d = Number(depuis);
    // (I9a2 : trop de pas de retard, ou un retard inconnu : la partie entière, plutôt que le journal et les pas à rejouer)
    const enRetard = !!horloge && !(Number.isInteger(pas) && pas >= 0 && pas <= horloge.pas && horloge.pas - pas <= DATA.VILLAGE.EN_LIGNE.RETARD_PAS);
    if (Number.isInteger(d) && d >= 0 && d <= this.rev && !enRetard) {
      const plusVieux = this.un('SELECT MIN(rev) AS r FROM journal');
      if (d === this.rev) return { ...base, evts: [] };
      // (E-12 : une restauration depuis : la partie entière)
      // (I9f : de même après une mise à jour du monde, ou une copie remise à jour)
      const restauree = [...MARQUES].some((k) => this.un('SELECT rev FROM journal WHERE rev > ? AND cmd LIKE ?', d, `%"${k}"%`));
      if (plusVieux && plusVieux.r !== null && plusVieux.r <= d + 1 && !restauree) {
        const evts = this.tous('SELECT rev, acteur, cmd FROM journal WHERE rev > ? ORDER BY rev', d).map((e) => ({ rev: e.rev, acteur: e.acteur, cmd: JSON.parse(e.cmd) }));
        return { ...base, evts };
      }
    }
    garderIle(s); // (l'île vivante écrite dans la partie : ce qui y a changé depuis le dernier instantané)
    return { ...base, partie: JSON.parse(JSON.stringify(s)) };
  }

  // Une commande d'un membre : { ok, rev, evt } (à diffuser), ou { ok: false, erreur }. Un doublon (le même
  // id, déjà joué) rend le même accusé sans rien rejouer : { ok, rev, doublon: true }.
  commande(compte, c) {
    const m = this.membre(compte);
    if (!m) return { ok: false, erreur: 'Tu n\'es pas (ou plus) membre de ce monde.' };
    if (!c || typeof c !== 'object' || !ID_RE.test(String(c.id || ''))) return { ok: false, erreur: 'Commande sans identifiant.' };
    const deja = this.un('SELECT rev, acteur FROM journal WHERE id = ?', c.id);
    if (deja) return deja.acteur === compte ? { ok: true, rev: deja.rev, doublon: true } : { ok: false, erreur: 'Cet identifiant de commande est déjà pris.' };
    if (!COMMANDES_MONDE.has(c.type)) return { ok: false, erreur: `Cette action ne se joue pas encore en ligne (${String(c.type)}).` };
    // (I9a2 : les pas dus d'abord ; la commande se joue au pas où le monde est quand elle arrive)
    this.avancer();
    // (E-11 : le rôle du membre le permet-il ? I9e : avec les réglages du monde, la délégation des tâches)
    const refus = refusDuRole(m.role, this.charger(), c, this.reglages());
    if (refus) return { ok: false, erreur: refus };
    // (le débit : COMMANDES_PAR_MINUTE au plus par membre)
    const t = this.maintenant(), L = (this.debits.get(compte) || []).filter((x) => x > t - 60000);
    if (L.length >= MONDE.COMMANDES_PAR_MINUTE) return { ok: false, erreur: 'Trop d\'actions d\'un coup : attends un instant.' };
    L.push(t);
    this.debits.set(compte, L);
    // (I9c : la case d'un geste du port vient de la page ; le monde la compare à la dernière position relayée du joueur)
    const loin = this.refusDeLaCase(compte, c);
    if (loin) return { ok: false, erreur: loin };
    return this.jouer(compte, { id: c.id, type: c.type, args: c.args }, t);
  }

  // I9c : un geste du port (sa case : celle du personnage, que la page donne) loin de la dernière position
  // que le joueur a relayée (E-4 : ses pieds, en px) est refusé : plus de MONDE.ECART_CASES cases (le chemin parcouru
  // entre deux positions, l'arrondi). Sans position connue (il n'a pas encore bougé, une ferme d'avant), rien à comparer.
  refusDeLaCase(compte, c) {
    if (!c || !GESTES_DU_PORT.has(c.type) || !c.args || !Number.isInteger(c.args.case)) return null;
    const pos = this.dernieresPos.get(compte), s = this.charger();
    if (!pos) return null;
    const W = farmTerrain(s).LARGEUR, x = Math.floor(pos.x / 16), y = Math.floor((pos.y - 1) / 16);
    const dx = (c.args.case % W) - x, dy = Math.floor(c.args.case / W) - y;
    if (dx * dx + dy * dy <= MONDE.ECART_CASES * MONDE.ECART_CASES) return null;
    return 'Ton personnage n\'est pas là où ce geste se fait (le monde l\'a vu ailleurs) : approche-toi.';
  }

  // Joue la commande `cmd` au nom d'`acteur` ; acceptée, elle prend la révision suivante et va au journal. I9a2 : elle
  // prend aussi le pas du monde (cmd.pas) et se joue avec l'énergie de son acteur ; l'événement dit l'heure réelle de ce
  // pas (reel).
  jouer(acteur, cmd, t) {
    const s = this.charger();
    const c = { ...cmd, pas: pasDe(s) };
    const r = executerCommande(s, c, acteur !== ACTEUR_MONDE ? { acteur } : {});
    if (!r.ok) return { ok: false, erreur: r.error || 'Refusé.' };
    this.rev += 1;
    // (I9c : ce qu'a fait un geste du commerce, en peu de mots : au journal, et à tous avec l'événement ; I9e : un geste du
    // village aussi, l'ordre d'une tâche par exemple)
    const bilan = bilanGeste(c, r, s);
    this.faire('INSERT INTO journal (rev, id, acteur, cmd, ts, bilan) VALUES (?, ?, ?, ?, ?, ?)', this.rev, c.id, acteur, JSON.stringify(c), t, bilan ? JSON.stringify(bilan) : null);
    this.gestes += 1;
    if (this.gestes >= MONDE.INSTANTANE_GESTES) this.instantane();
    return { ok: true, rev: this.rev, evt: { t: 'evt', rev: this.rev, acteur, cmd: c, reel: this.reel, ...(bilan ? { bilan } : {}) }, retour: r };
  }

  /* -- les mini-jeux (la boîte de jeux, js/engine/minijeux/ ; docs/jeu.md « les mini-jeux ») --
     Le monde tient les parties de ses membres : la donne (les cartes cachées ne quittent jamais le monde), les tours,
     les délais, la fin, et les gains (minijeu.fin, qu'il est seul à jouer). Une salle est écrite à chaque changement
     (le monde peut s'endormir au milieu d'une partie) ; l'heure qui passe (deux cartes qui se retournent, un tour trop
     long) se voit au message suivant, ou au « tic » qu'envoie un joueur qui attend. */
  salleMj(id) {
    const l = typeof id === 'string' && id.length <= 40 ? this.un('SELECT json FROM minijeux WHERE id = ?', id) : null;
    return l ? JSON.parse(l.json) : null;
  }
  garderSalle(s, t) { this.faire('INSERT OR REPLACE INTO minijeux (id, json, maj) VALUES (?, ?, ?)', s.id, JSON.stringify(s), t); }
  graineMj() { return crypto.getRandomValues(new Uint32Array(1))[0]; }
  // Les salles du monde (ouvertes, en cours, juste finies), l'heure passée sur chacune ; les vieilles effacées. → les
  // salles et les événements de leurs gains (une partie ensemble finie, faute de temps).
  sallesMj(t = this.maintenant(), payer = true) {
    const out = [], evts = [];
    for (const l of this.tous('SELECT json FROM minijeux')) {
      const s = JSON.parse(l.json);
      if (avancerSalle(s, t)) this.garderSalle(s, t);
      if ((s.etat === 'finie' || s.etat === 'fermee') && t - (s.fin || 0) > DATA.MINIJEUX.FIN_MS) {
        this.faire('DELETE FROM minijeux WHERE id = ?', s.id);
        continue;
      }
      const e = payer ? this.payerSalle(s, t) : null;
      if (e) evts.push(e);
      out.push(s);
    }
    return { salles: out, evts };
  }
  // Une partie qui vient de finir : minijeu.fin, une fois (les pièces de chacun, plafonnées, ses records).
  payerSalle(s, t) {
    if (s.etat !== 'finie' || s.paye) return null;
    s.paye = true;
    const r = this.jouer(ACTEUR_MONDE, { id: `mj-${s.id}`, type: 'minijeu.fin', args: { jeu: s.jeu, niveau: s.niveau, mode: s.mode, resultat: s.resultat } }, t);
    if (r.ok) s.gains = r.retour.gains;
    this.garderSalle(s, t);
    return r.ok ? r.evt : null;
  }
  // Un geste de `compte` à un mini-jeu (m.a : creer, rejoindre, lancer, jouer, quitter, tic). → { ok, salle (ce que
  // voient les joueurs), evts (les gains, s'il y en a) } ou { ok: false, erreur }.
  minijeu(compte, m) {
    const membre = this.membre(compte);
    if (!membre) return { ok: false, erreur: 'Tu n\'es pas membre de ce monde.' };
    const t = this.maintenant();
    const { salles, evts } = this.sallesMj(t);
    let s, r;
    const aussi = []; // (les autres salles changées : celle qu'on quitte en en ouvrant une autre)
    if (m.a === 'creer') {
      const id = 'mj' + this.graineMj().toString(36) + t.toString(36);
      r = nouvelleSalle({ id, jeu: m.jeu, mode: m.mode, niveau: m.niveau, hote: compte, nom: membre.nom, graine: this.graineMj(), t });
      if (!r.ok) return { ok: false, erreur: r.error };
      // (une partie à la fois : celle où l'on était encore, quittée ; une fois la nouvelle acceptée)
      for (const x of salles) {
        if ((x.etat === 'attente' || x.etat === 'en-cours') && x.joueurs.some((j) => j.compte === compte && !j.parti)) {
          quitterSalle(x, compte, t);
          this.garderSalle(x, t);
          const e = this.payerSalle(x, t);
          if (e) evts.push(e);
          aussi.push(vueSalle(x));
        }
      }
      s = r.salle;
    } else {
      s = salles.find((x) => x.id === m.id) || null;
      if (!s) return { ok: false, erreur: 'Cette partie n\'existe plus.' };
      if (m.a === 'rejoindre') r = rejoindreSalle(s, compte, membre.nom);
      else if (m.a === 'lancer') r = lancerSalle(s, compte, t);
      else if (m.a === 'jouer') r = jouerSalle(s, compte, m.geste && typeof m.geste === 'object' ? m.geste : {}, t);
      else if (m.a === 'quitter') r = quitterSalle(s, compte, t);
      else if (m.a === 'tic') r = { ok: true };
      else return { ok: false, erreur: 'Ce geste n\'existe pas.' };
      if (!r.ok) return { ok: false, erreur: r.error };
    }
    this.garderSalle(s, t);
    const e = this.payerSalle(s, t);
    if (e) evts.push(e);
    return { ok: true, salle: vueSalle(s), aussi, evts };
  }
  // Les salles du monde en peu de mots (à l'arrivée d'un joueur : les parties qu'il peut rejoindre, la sienne).
  // (sans les gains d'une partie finie entre-temps : ils viendront au geste suivant, avec leur événement à tous)
  resumeMj() { return this.sallesMj(this.maintenant(), false).salles.map((s) => resumeSalle(s)); }

  // Un instantané de la partie à la révision courante ; le journal plus ancien que JOURNAL_GARDE
  // révisions avant lui, et les instantanés d'avant, retirés. I9a2 : avec son pas et son heure (l'ancre).
  instantane() {
    const s = this.charger();
    // (l'île vivante écrite dans la partie d'abord : ce qui y a changé depuis, un arbre coupé, est dans l'instantané)
    garderIle(s);
    this.faire('INSERT OR REPLACE INTO instantane (rev, json) VALUES (?, ?)', this.rev, JSON.stringify(s));
    this.faire('DELETE FROM instantane WHERE rev < ?', this.rev);
    this.faire('DELETE FROM journal WHERE rev <= ?', this.rev - MONDE.JOURNAL_GARDE);
    if (!Number.isFinite(this.reel)) this.reel = this.maintenant();
    this.poserHorloge();
    this.pasInstantane = pasDe(s);
    this.gestes = 0;
  }

  /* -- I9b : l'intérêt par région (les positions relayées) -- */

  // La région de la position (x, y) en px (celle des régions du sol : MONDE.taille cases de côté), ou null (une partie
  // sans monde autour : une ferme d'avant).
  regionDe(x, y) {
    const s = this.charger(), T = s && farmTerrain(s), N = T && T.MONDE && T.MONDE.taille;
    if (!N) return null;
    return { rx: Math.floor(x / 16 / N), ry: Math.floor((y - 1) / 16 / N) };
  }
  // La position de `compte` notée : sa région ; `entre` : il vient d'en changer (ou il arrive).
  noterRegion(compte, x, y) {
    const g = this.regionDe(x, y), avant = this.regionsJoueurs.get(compte);
    if (!g) return { region: null, entre: false };
    this.regionsJoueurs.set(compte, g);
    return { region: g, entre: !avant || avant.rx !== g.rx || avant.ry !== g.ry };
  }
  // `a` et `b` jouent-ils près l'un de l'autre (la même région, ou l'une des huit autour) ? Une région inconnue : oui.
  proches(a, b) {
    const A = this.regionsJoueurs.get(a), B = this.regionsJoueurs.get(b);
    return !A || !B || (Math.abs(A.rx - B.rx) <= 1 && Math.abs(A.ry - B.ry) <= 1);
  }
  // La position de `source` va-t-elle à `dest`, à l'heure `t` ? Près : toujours (au pas de POS_MS) ; loin : une fois
  // toutes les POS_LOIN_MS (son avatar reste là où il est, chez l'autre, sans le suivre pas à pas).
  relayer(source, dest, t) {
    if (this.proches(source, dest)) { this.relaisLoin.delete(`${source}>${dest}`); return true; }
    const k = `${source}>${dest}`, avant = this.relaisLoin.get(k);
    if (avant !== undefined && t - avant < MONDE.POS_LOIN_MS) return false;
    this.relaisLoin.set(k, t);
    return true;
  }
  // Le lot d'une région où `compte` entre : les dernières positions des autres joueurs qui y sont près de lui.
  lotDeRegion(compte) {
    const out = [];
    for (const [autre, m] of this.dernieresPos) if (autre !== compte && this.proches(compte, autre)) out.push(m);
    return out;
  }
  // Un joueur parti : il n'a plus de région.
  oublierRegion(compte) {
    this.regionsJoueurs.delete(compte);
    this.dernieresPos.delete(compte);
    for (const k of [...this.relaisLoin.keys()]) if (k.startsWith(`${compte}>`) || k.endsWith(`>${compte}`)) this.relaisLoin.delete(k);
  }

  /* -- E-3 : inviter, rejoindre -- */

  // Un lien d'invitation, créé par le propriétaire (`role` : celui qu'il donnera, E-11) : { ok, secret, expire }.
  async inviter(compte, role = ROLES.batisseur) {
    if (compte !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde invite.' };
    if (!ROLES_INVITES.includes(role)) return { ok: false, statut: 400, erreur: 'Rôle inconnu.' };
    const t = this.maintenant();
    this.faire('DELETE FROM invitations WHERE expire < ? OR par IS NOT NULL', t);
    if (this.un('SELECT COUNT(*) AS n FROM invitations').n >= MONDE.INVITATIONS_MAX) return { ok: false, statut: 429, erreur: 'Trop de liens d\'invitation en attente : attends qu\'ils servent ou expirent.' };
    const secret = secretAuHasard(), expire = t + MONDE.INVITATION_JOURS * 24 * 3600 * 1000;
    this.faire('INSERT INTO invitations (hash, cree, expire, par, role) VALUES (?, ?, ?, NULL, ?)', await empreinteSecret(secret), t, expire, role);
    return { ok: true, secret, expire };
  }

  // Le lien suivi par `compte` (`nom` : son nom affiché) : il devient bâtisseur. Un lien expiré, ou déjà
  // utilisé par un autre, est refusé ; un membre qui le suit de nouveau reste membre.
  async rejoindre(compte, nom, secret) {
    if (!SECRET_RE.test(String(secret || ''))) return { ok: false, statut: 400, erreur: 'Ce lien d\'invitation n\'est pas valide.' };
    const deja = this.membre(compte);
    if (deja) return { ok: true, role: deja.role, titre: this.meta('titre'), deja: true };
    const h = await empreinteSecret(secret), inv = this.un('SELECT expire, par, role FROM invitations WHERE hash = ?', h);
    if (!inv) return { ok: false, statut: 410, erreur: 'Ce lien d\'invitation n\'existe pas (ou plus).' };
    if (inv.par && inv.par !== compte) return { ok: false, statut: 410, erreur: 'Ce lien d\'invitation a déjà servi : demande-en un autre.' };
    if (inv.expire < this.maintenant()) return { ok: false, statut: 410, erreur: 'Ce lien d\'invitation a expiré : demande-en un autre.' };
    const ancien = this.un('SELECT revoque FROM membres WHERE compte = ?', compte);
    if (ancien && ancien.revoque) return { ok: false, statut: 403, erreur: 'Le propriétaire t\'a retiré de ce monde.' };
    this.faire('UPDATE invitations SET par = ? WHERE hash = ?', compte, h);
    const role = ROLES_INVITES.includes(inv.role) ? inv.role : ROLES.batisseur;
    this.ajouterMembre(compte, nom, role);
    return { ok: true, role, titre: this.meta('titre') };
  }

  // E-12 : la partie de la sauvegarde `save` ({ v, rev, jour, s }) remplace celle du monde, par le propriétaire
  // `par` : une révision de plus, marquée au journal (qui garde l'histoire d'avant), et un instantané.
  restaurer(par, save) {
    if (par !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde restaure une sauvegarde.' };
    let s;
    try { s = migrate({ v: save && save.v, t: 0, s: JSON.parse(JSON.stringify(save.s)) }, STATE_VERSION, { ile: false }); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !s.carte) return { ok: false, statut: 400, erreur: 'Cette sauvegarde est illisible.' };
    s.mondePartage = true;
    s.ramassage = false;
    // (I9f : une île garde sa nuit en cours, que ses pas feront défiler, comme à la mise en ligne)
    this.charger();
    this.partie = s;
    this.rev += 1;
    const t = this.maintenant();
    // (I9a2 : une île repart du pas de sa sauvegarde, à l'heure de la restauration ; I9c : avec le lieu de son port ;
    // I9d : avec l'amitié de chacun, et celle du propriétaire si la sauvegarde n'en a aucune)
    preparerIle(s, par);
    this.reel = t;
    const marque = { id: `restaure-${this.rev}-${t.toString(36)}`, type: RESTAURER, args: { rev: save.rev, jour: save.jour } };
    this.faire('INSERT INTO journal (rev, id, acteur, cmd, ts) VALUES (?, ?, ?, ?, ?)', this.rev, marque.id, par, JSON.stringify(marque), t);
    this.instantane();
    return { ok: true, rev: this.rev, jour: s.day };
  }

  // I9f : la copie remise à jour : la partie locale `partie` du propriétaire `par` (sa partie solo, copiée comme à la mise
  // en ligne) remplace celle du monde. Les membres restent (leurs rôles, les réglages du monde aussi) ; ce qui était à
  // chacun dans l'île en ligne (l'énergie, le sac, la charge, l'amitié des invités) repart de zéro, comme à leur arrivée :
  // les villageois de la partie solo ne sont plus forcément les mêmes. Une révision de plus, marquée au journal
  // (monde.remplacer), un instantané ; la sauvegarde d'avant est faite par le Durable Object.
  remplacer(par, partie) {
    if (par !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde remet sa copie à jour.' };
    const c = this.copie(partie, par);
    if (!c.ok) return { statut: 400, ...c };
    const s = c.s, t = this.maintenant();
    this.charger();
    this.partie = s;
    this.rev += 1;
    this.reel = t;
    const marque = { id: `remplace-${this.rev}-${t.toString(36)}`, type: REMPLACER, args: { jour: s.day } };
    this.faire('INSERT INTO journal (rev, id, acteur, cmd, ts, bilan) VALUES (?, ?, ?, ?, ?, ?)', this.rev, marque.id, par, JSON.stringify(marque), t, JSON.stringify({ jour: s.day }));
    this.poserMeta('version', GAME_VERSION);
    this.poserMeta('format', STATE_VERSION);
    this.instantane();
    return { ok: true, rev: this.rev, jour: s.day, poids: poidsDuMonde(s) };
  }

  // E-11 : le propriétaire change le rôle d'un membre (pas le sien).
  changerRole(par, compte, role) {
    if (par !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde change les rôles.' };
    if (!ROLES_INVITES.includes(role)) return { ok: false, statut: 400, erreur: 'Rôle inconnu.' };
    const m = this.membre(compte);
    if (!m) return { ok: false, statut: 404, erreur: 'Ce joueur n\'est pas membre du monde.' };
    if (m.role === ROLES.proprietaire) return { ok: false, statut: 400, erreur: 'Le propriétaire garde son rôle.' };
    this.faire('UPDATE membres SET role = ? WHERE compte = ?', role, compte);
    return { ok: true, role, titre: this.meta('titre') };
  }

  // E-11 : le journal, pour le propriétaire : les JOURNAL_PAGE dernières commandes avant la révision `avant`
  // (toutes : sans elle), du plus récent au plus ancien : { rev, acteur, nom, type, ts }.
  journal(par, avant = null) {
    if (par !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde lit son journal.' };
    const a = Number(avant), borne = Number.isInteger(a) && a > 0 ? a : Number.MAX_SAFE_INTEGER;
    const noms = Object.fromEntries(this.tous('SELECT compte, nom FROM membres').map((m) => [m.compte, m.nom]));
    const evts = this.tous('SELECT rev, acteur, cmd, ts, bilan FROM journal WHERE rev < ? ORDER BY rev DESC LIMIT ?', borne, JOURNAL_PAGE).map((e) => {
      let type = '';
      try { type = JSON.parse(e.cmd).type || ''; } catch (x) { type = ''; }
      let bilan = null;
      try { bilan = e.bilan ? JSON.parse(e.bilan) : null; } catch (x) { bilan = null; }
      return { rev: e.rev, acteur: e.acteur, nom: e.acteur === ACTEUR_MONDE ? 'Le monde' : noms[e.acteur] || 'Un ancien membre', type, ts: e.ts, ...(bilan ? { bilan } : {}) };
    });
    return { ok: true, evts };
  }

  // Le propriétaire retire un membre (`compte`) ; les liens en attente sont annulés aussi.
  retirer(par, compte) {
    if (par !== this.meta('proprietaire')) return { ok: false, statut: 403, erreur: 'Seul le propriétaire du monde retire un membre.' };
    const r = this.revoquer(compte);
    return r.ok ? { ok: true } : { ...r, statut: 400 };
  }

  // Ce que le monde montre de lui (la liste des mondes d'un compte, la fiche) : sans la partie.
  fiche() {
    const rev = this.charger() ? this.rev : 0;
    return { titre: this.meta('titre'), proprietaire: this.meta('proprietaire'), version: this.meta('version'), rev, membres: this.membres(), ile: this.estIle() };
  }
}

/* ---------- le Durable Object Monde ---------- */

// Les requêtes qu'il reçoit (du Worker, qui a vérifié la session : l'en-tête X-Compte et X-Nom) :
//   POST /monde/creer { partie, titre }         : créer ce monde (F.4 : la copie d'une partie)
//   GET  /monde/fiche                           : sa fiche (membre seulement)
//   GET  /monde/ws (Upgrade: websocket)         : la connexion d'un joueur (le protocole, en tête)
// Les WebSockets sont acceptées en hibernation : le Durable Object peut dormir entre deux messages,
// et sa partie en mémoire se refait au réveil (MondeRegistre.charger).
export class Monde {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.registre = new MondeRegistre(ctx.storage.sql);
    // (I9a2 : ce que le temps a fait, en avançant : un réveil, un instantané au temps)
    this.registre.quandAvance = (r) => this.apresAvance(r);
  }

  // I9f : la partie lue (et mise à jour s'il le faut, MondeRegistre.mettreAJour) ; la partie d'avant une mise à jour, gardée
  // dans les sauvegardes du monde (« avant le passage sur l'île »), avant toute autre chose.
  async charger() {
    if (!this.registre.existe()) return null;
    const s = this.registre.charger();
    const a = this.registre.aSauver;
    if (a) {
      this.registre.aSauver = null;
      const S = this.sauvegardes();
      if (S) { try { await S.sauver(a.partie, { rev: a.rev, jour: a.jour, raison: a.raison, t: this.registre.maintenant() }); } catch (e) { /* (la table avant_migration la garde aussi) */ } }
    }
    return s;
  }

  // E-12 : les sauvegardes de ce monde (null : pas de bucket R2 lié).
  sauvegardes() {
    if (!this.env || !this.env.SESSIONS) return null;
    const id = this.ctx.id && this.ctx.id.toString ? this.ctx.id.toString() : 'local';
    return new SauvegardesMonde(this.env.SESSIONS, `mondes/${id}/`);
  }
  async sauvegarder(raison) {
    const S = this.sauvegardes();
    if (!S || !this.registre.existe()) return null;
    const s = this.registre.charger();
    garderIle(s); // (l'île vivante écrite dans la partie)
    return S.sauver(s, { rev: this.registre.rev, jour: s.day, raison, t: this.registre.maintenant() });
  }

  async fetch(request) {
    const url = new URL(request.url);
    const compte = request.headers.get('X-Compte') || '';
    const nom = request.headers.get('X-Nom') || 'Joueur';
    const json = (corps, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } });
    if (url.pathname.endsWith('/creer') && request.method === 'POST') {
      let b = {};
      try { b = await request.json(); } catch (e) { b = {}; }
      const r = this.registre.creer({ proprietaire: compte, nom, partie: b.partie, titre: b.titre });
      return json(r, r.ok ? 200 : r.statut || 400);
    }
    // (I9f : un monde d'une autre version, ou une ferme d'avant, se met à jour à sa première ouverture ; sa partie d'avant
    // est sauvée d'abord)
    await this.charger();
    // I9f : la copie remise à jour depuis la partie solo du propriétaire (la partie du monde sauvée d'abord)
    if (url.pathname.endsWith('/remplacer') && request.method === 'POST') {
      if (!this.registre.existe()) return json({ ok: false, erreur: 'Monde inconnu.' }, 404);
      if (compte !== this.registre.meta('proprietaire')) return json({ ok: false, erreur: 'Seul le propriétaire du monde remet sa copie à jour.' }, 403);
      let b = {};
      try { b = await request.json(); } catch (e) { b = {}; }
      if (this.sauvegardes()) await this.sauvegarder('avant-remplacement');
      const r = this.registre.remplacer(compte, b.partie);
      if (!r.ok) return json(r, r.statut || 400);
      // (le temps reprend pour qui est là : une ferme remplacée par une île)
      if (this.connexions().length) { this.registre.reprendre(); this.programmerAlarme(); }
      const horloge = this.registre.horlogeAccueil();
      this.diffuser({ t: 'instantane', rev: r.rev, partie: this.registre.charger(), ...(horloge ? { horloge } : {}) });
      this.diffuser({ t: 'remplace', rev: r.rev, jour: r.jour });
      return json({ ok: true, rev: r.rev, jour: r.jour, poids: r.poids });
    }
    if (url.pathname.endsWith('/inviter') && request.method === 'POST') {
      if (!this.registre.existe()) return json({ ok: false, erreur: 'Monde inconnu.' }, 404);
      // (une ferme d'avant l'île ne s'ouvre plus : on n'y invite personne)
      if (!this.registre.estIle()) return json({ ok: false, erreur: AVANT_ILE.INVITER }, 403);
      let b = {};
      try { b = await request.json(); } catch (e) { b = {}; }
      const r = await this.registre.inviter(compte, b.role || ROLES.batisseur);
      return json(r, r.ok ? 200 : r.statut);
    }
    if (url.pathname.endsWith('/rejoindre') && request.method === 'POST') {
      if (!this.registre.existe()) return json({ ok: false, erreur: 'Ce monde n\'existe pas (ou plus).' }, 404);
      let b = {};
      try { b = await request.json(); } catch (e) { b = {}; }
      const r = await this.registre.rejoindre(compte, nom, b.secret);
      if (r.ok && !r.deja) this.diffuser({ t: 'membres', membres: this.registre.membres() });
      return json(r, r.ok ? 200 : r.statut);
    }
    if (url.pathname.endsWith('/retirer') && request.method === 'POST') {
      let b = {};
      try { b = await request.json(); } catch (e) { b = {}; }
      const r = this.registre.retirer(compte, String(b.compte || ''));
      // (la nouvelle liste des membres diffusée ; la connexion ouverte du retiré, fermée tout de suite par
      // la diffusion : elle ferme celle de qui n'est plus membre)
      if (r.ok) this.diffuser({ t: 'membres', membres: this.registre.membres() });
      return json(r, r.ok ? 200 : r.statut);
    }
    if (url.pathname.endsWith('/role') && request.method === 'POST') {
      let b = {};
      try { b = await request.json(); } catch (e) { b = {}; }
      const r = this.registre.changerRole(compte, String(b.compte || ''), String(b.role || ''));
      // (la nouvelle liste des membres, rôles compris, à tous : le jeu de chacun s'y règle)
      if (r.ok) this.diffuser({ t: 'membres', membres: this.registre.membres() });
      return json(r, r.ok ? 200 : r.statut);
    }
    if (url.pathname.endsWith('/journal')) {
      const r = this.registre.journal(compte, url.searchParams.get('avant'));
      return json(r, r.ok ? 200 : r.statut);
    }
    // E-12 : les sauvegardes (le propriétaire) : les lister, en faire une, en restaurer une
    if (url.pathname.endsWith('/sauvegardes') || url.pathname.endsWith('/restaurer')) {
      if (compte !== this.registre.meta('proprietaire')) return json({ ok: false, erreur: 'Seul le propriétaire du monde gère ses sauvegardes.' }, 403);
      const S = this.sauvegardes();
      if (!S) return json({ ok: false, erreur: 'Les sauvegardes ne sont pas disponibles ici.' }, 503);
      if (url.pathname.endsWith('/sauvegardes') && request.method === 'GET') return json({ ok: true, sauvegardes: await S.liste() });
      if (url.pathname.endsWith('/sauvegardes') && request.method === 'POST') return json({ ok: true, sauvegarde: await this.sauvegarder('main') });
      if (url.pathname.endsWith('/restaurer') && request.method === 'POST') {
        let b = {};
        try { b = await request.json(); } catch (e) { b = {}; }
        const save = await S.lire(String(b.cle || ''));
        if (!save) return json({ ok: false, erreur: 'Cette sauvegarde n\'existe pas (ou plus).' }, 404);
        // (la partie d'avant, sauvée elle aussi : une restauration se défait)
        await this.sauvegarder('avant-restauration');
        const r = this.registre.restaurer(compte, save);
        if (!r.ok) return json(r, r.statut);
        // (chacun reçoit la partie restaurée, et le mot qui le dit)
        // (I9a2 : avec l'horloge du monde, à son pas restauré)
        const horloge = this.registre.horlogeAccueil();
        this.diffuser({ t: 'instantane', rev: r.rev, partie: this.registre.charger(), ...(horloge ? { horloge } : {}) });
        this.diffuser({ t: 'restaure', rev: r.rev, jour: r.jour });
        return json({ ok: true, rev: r.rev, jour: r.jour });
      }
    }
    if (url.pathname.endsWith('/fiche')) {
      if (!this.registre.existe()) return json({ ok: false, erreur: 'Monde inconnu.' }, 404);
      if (!this.registre.membre(compte)) return json({ ok: false, erreur: 'Tu n\'es pas membre de ce monde.' }, 403);
      return json({ ok: true, ...this.registre.fiche() });
    }
    if (url.pathname.endsWith('/ws')) {
      if (request.headers.get('Upgrade') !== 'websocket') return json({ ok: false, erreur: 'WebSocket attendue.' }, 426);
      if (!this.registre.existe()) return json({ ok: false, erreur: 'Monde inconnu.' }, 404);
      if (!this.registre.membre(compte)) return json({ ok: false, erreur: 'Tu n\'es pas membre de ce monde.' }, 403);
      if (this.registre.renommer(compte, nom)) this.diffuser({ t: 'membres', membres: this.registre.membres() });
      const paire = new WebSocketPair();
      this.ctx.acceptWebSocket(paire[1], [compte]);
      return new Response(null, { status: 101, webSocket: paire[0] });
    }
    return json({ ok: false, erreur: 'not found' }, 404);
  }

  async webSocketMessage(ws, message) {
    const compte = (this.ctx.getTags(ws) || [])[0] || '';
    // (I9f : un Durable Object réveillé par un message, après une mise à jour : la partie d'avant, sauvée d'abord)
    if (!this.registre.partie || this.registre.aSauver) await this.charger();
    traiterMessage(this.registre, compte, message, (m) => envoyer(ws, m), (m) => this.diffuser(m), (m, pour) => this.diffuser(m, compte, pour), {
      // (I9a2 : un lit ne vaut que pour la nuit où l'on s'est couché : le compte des réveils du monde)
      coucher: (oui) => { attacher(ws, { couche: !!oui, reveils: this.reveils() }); this.lits(); },
      accueilli: () => { this.lits(); this.programmerAlarme(); },
      // (I9f : le jeu de cette connexion, dit par son hello : une commande d'un jeu qui ne joue plus la version du monde
      // est refusée)
      jeu: (version, format) => attacher(ws, { jeu: { version: String(version || ''), format: Number.isInteger(format) ? format : null } }),
      jeuDe: () => (lireAttache(ws) || {}).jeu || null,
    });
  }

  async webSocketClose(ws, code) {
    const compte = (this.ctx.getTags(ws) || [])[0] || '';
    try { ws.close(code === 1005 ? 1000 : code, 'au revoir'); } catch (e) { /* (déjà fermée) */ }
    // (E-4 : son dernier onglet fermé, son avatar s'en va chez les autres ; I9b : sa région oubliée)
    if (!this.ctx.getWebSockets(compte).some((w) => w !== ws)) { this.registre.oublierRegion(compte); this.diffuser({ t: 'parti', acteur: compte }, compte); }
    // (I9a2 : le dernier joueur parti, le monde s'endort ; sinon, E-5 : celui qui part ne retient plus la nuit)
    if (!this.connexions(ws).length) { this.endormir(); return; }
    this.lits(ws);
  }

  // Les connexions des membres (`sauf` : une connexion qui se ferme).
  connexions(sauf = null) {
    return this.ctx.getWebSockets().filter((w) => w !== sauf && this.registre.membre((this.ctx.getTags(w) || [])[0]));
  }

  /* -- I9a2 : l'horloge commune d'un monde de l'île -- */

  reveils() {
    const s = this.registre.existe() ? this.registre.charger() : null;
    return s && s.horloge && Number.isInteger(s.horloge.reveils) ? s.horloge.reveils : 0;
  }

  // Ce que le temps a fait en avançant (MondeRegistre.avancer) : au réveil, les lits se vident (chacun se lève) ; à
  // l'instantané au temps, l'empreinte de la partie à ce pas, à tous (un joueur qui ne la retrouve pas redemande
  // tout) ; une sauvegarde par heure de jeu.
  apresAvance(r) {
    if (r.reveil) this.diffuserLits();
    if (r.instantane && this.connexions().length) {
      const s = this.registre.charger();
      this.diffuser({ t: 'controle', pas: pasDe(s), empreinte: empreintePartie(s), reel: this.registre.reel, maintenant: this.registre.maintenant() });
    }
    if (this.registre.sauvegardeDue()) this.sauvegarderPlusTard('heure');
  }
  sauvegarderPlusTard(raison) {
    const p = this.sauvegarder(raison).catch(() => null);
    if (this.ctx.waitUntil) this.ctx.waitUntil(p);
  }

  // L'alarme du Durable Object (toutes les ALARME_MS tant qu'un joueur est là) : les pas dus (l'instantané au temps,
  // la sauvegarde à l'heure) ; sans joueur (une connexion perdue sans adieu), le monde s'endort.
  async alarm() {
    await this.charger();
    if (!this.registre.existe() || !this.registre.vivante()) return;
    if (!this.connexions().length) { this.endormir(); return; }
    this.registre.avancer();
    this.programmerAlarme();
  }
  programmerAlarme() {
    const st = this.ctx.storage;
    if (!st || typeof st.setAlarm !== 'function' || !this.registre.existe() || !this.registre.vivante() || !this.registre.actif) return;
    try {
      const p = st.setAlarm(this.registre.maintenant() + MONDE.ALARME_MS);
      if (p && p.catch) p.catch(() => null);
    } catch (e) { /* (pas d'alarme ici : les gestes font avancer le monde) */ }
  }
  endormir() {
    if (!this.registre.existe()) return;
    const r = this.registre.endormir();
    if (r) this.sauvegarderPlusTard('depart');
    const st = this.ctx.storage;
    if (r && st && typeof st.deleteAlarm === 'function') { try { const p = st.deleteAlarm(); if (p && p.catch) p.catch(() => null); } catch (e) { /* (rien) */ } }
  }

  // E-5, I9a2 : qui est couché, dit à tous ; tous couchés, la nuit file (temps.sommeil) ; un seul debout, elle reprend son
  // pas. `sauf` : une connexion qui se ferme.
  lits(sauf = null) {
    const ws = this.connexions(sauf);
    if (!this.registre.existe() || !this.registre.vivante()) return;
    const e = this.etatDesLitsVivants(ws);
    const s = this.registre.charger();
    if (e.nuit !== !!(s.horloge && s.horloge.sommeil)) {
      const r = this.registre.sommeil(e.nuit);
      if (r.ok && r.evt) this.diffuser(r.evt);
    }
    this.diffuser({ t: 'couches', comptes: e.couches, connectes: e.connectes });
  }

  // I9a2 : les lits d'un monde de l'île (un lit d'une nuit passée ne compte plus) ; le dire à tous.
  etatDesLitsVivants(ws) {
    const R = this.reveils();
    return etatDesLits(ws.map((w) => { const a = lireAttache(w) || {}; return { compte: (this.ctx.getTags(w) || [])[0], couche: !!a.couche && a.reveils === R }; }));
  }
  diffuserLits() {
    const e = this.etatDesLitsVivants(this.connexions());
    this.diffuser({ t: 'couches', comptes: e.couches, connectes: e.connectes });
  }

  // Un message à tous les membres connectés (`sauf` : pas à ce compte-là ; `pour(compte)` : I9b, seulement à ceux-là).
  diffuser(m, sauf = null, pour = null) {
    for (const ws of this.ctx.getWebSockets()) {
      const compte = (this.ctx.getTags(ws) || [])[0];
      if (sauf && compte === sauf) continue;
      if (pour && this.registre.membre(compte) && !pour(compte)) continue;
      // (un membre révoqué entre-temps : sa connexion est fermée)
      if (!this.registre.membre(compte)) { try { ws.close(4003, 'plus membre'); } catch (e) { /* (rien) */ } continue; }
      envoyer(ws, m);
    }
  }
}

function envoyer(ws, m) {
  try { ws.send(JSON.stringify(m)); } catch (e) { /* (connexion perdue) */ }
}
// (E-5 : ce qu'une connexion garde d'elle, qui survit à l'hibernation du Durable Object)
function lireAttache(ws) {
  try { return ws.deserializeAttachment ? ws.deserializeAttachment() : null; } catch (e) { return null; }
}
function attacher(ws, a) {
  try { if (ws.serializeAttachment) ws.serializeAttachment({ ...(lireAttache(ws) || {}), ...a }); } catch (e) { /* (rien) */ }
}

// Un message d'un joueur (le protocole, en tête). `repondre(m)` : à lui seul ; `diffuser(m)` : à tous ;
// `lits` (E-5) : { coucher(oui), accueilli() }, ce que le Durable Object fait des lits.
export function traiterMessage(registre, compte, message, repondre, diffuser, diffuserAutres = diffuser, lits = null) {
  let m;
  try { m = JSON.parse(typeof message === 'string' ? message : new TextDecoder().decode(message)); } catch (e) { repondre({ t: 'erreur', erreur: 'Message illisible.' }); return; }
  if (!m || typeof m !== 'object') return;
  if (m.t === 'hello') {
    // (I9e : le prénom du personnage du joueur, que sa page envoie : le nom montré aux autres)
    const prenom = prenomDuJoueur(m.prenom);
    if (prenom && registre.renommer(compte, prenom)) diffuser({ t: 'membres', membres: registre.membres() });
    const a = registre.accueil(compte, { version: m.version, format: m.format, depuis: m.depuis, pas: m.pas });
    if (!a.ok) { repondre({ t: 'refus', raison: a.raison, erreur: a.erreur }); return; }
    if (lits && lits.jeu) lits.jeu(m.version, m.format);
    repondre({ t: 'bienvenue', rev: a.rev, role: a.role, titre: a.titre, proprietaire: a.proprietaire, moi: compte, membres: a.membres, reglages: a.reglages, ...(a.horloge ? { horloge: a.horloge } : {}) });
    if (a.partie) repondre({ t: 'instantane', rev: a.rev, partie: a.partie });
    else repondre({ t: 'rattrape', evts: a.evts });
    // (les mini-jeux du monde : les parties ouvertes, en cours, juste finies)
    repondre({ t: 'mj-salles', salles: registre.resumeMj() });
    if (lits) lits.accueilli();
    return;
  }
  if (m.t === 'mj') {
    // (un geste à un mini-jeu : le monde tient la partie ; à tous, la salle telle qu'on la voit, puis les gains)
    const r = registre.minijeu(compte, m);
    if (!r.ok) { repondre({ t: 'mj-refus', a: m.a, erreur: r.erreur }); return; }
    for (const x of r.aussi) diffuser({ t: 'mj', salle: x });
    diffuser({ t: 'mj', salle: r.salle });
    for (const e of r.evts) diffuser(e);
    return;
  }
  if (m.t === 'reglages') {
    // I9e : le propriétaire change un réglage du monde ; à tous, les réglages
    const r = registre.changerReglages(compte, { taches: m.taches === true });
    if (!r.ok) { repondre({ t: 'erreur', erreur: r.erreur }); return; }
    diffuser({ t: 'reglages', reglages: r.reglages });
    return;
  }
  if (m.t === 'coucher') {
    // E-5 : se coucher (ou se relever) ; le Durable Object compte les lits
    if (registre.membre(compte) && lits) lits.coucher(m.oui === true);
    return;
  }
  if (m.t === 'cmd') {
    // (I9f : le serveur refuse une commande d'un jeu qui ne joue pas la version du monde : son moteur n'est pas le même)
    const jeu = lits && lits.jeuDe ? lits.jeuDe() : null;
    const refusJeu = jeu ? registre.refusDuJeu(jeu.version, jeu.format) : null;
    if (refusJeu) { repondre({ t: 'ack', id: m.id, ok: false, erreur: refusJeu }); return; }
    const r = registre.commande(compte, m);
    repondre(r.ok ? { t: 'ack', id: m.id, ok: true, rev: r.rev, ...(r.doublon ? { doublon: true } : {}) } : { t: 'ack', id: m.id, ok: false, erreur: r.erreur });
    if (r.ok && r.evt) diffuser(r.evt);
    return;
  }
  if (m.t === 'pos') {
    // E-4 : la position d'un membre, relayée aux autres, jamais écrite ; trop tôt, ou hors du monde : ignorée
    const membre = registre.membre(compte);
    const x = Number(m.x), y = Number(m.y);
    if (!membre || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > MONDE.POS_MAX || Math.abs(y) > MONDE.POS_MAX) return;
    const t = registre.maintenant(), avant = registre.positions.get(compte) || 0;
    if (t - avant < MONDE.POS_MS) return;
    registre.positions.set(compte, t);
    // (son personnage : sa hauteur à l'étage, le nom de son image, son sens ; son allure, de temps en temps,
    // petite : chacun la revoit chez lui)
    const h = Number(m.h), img = typeof m.img === 'string' && /^[a-z]+(_[a-z]+)*_\d{1,2}$/.test(m.img) && m.img.length <= 32 ? m.img : '';
    let look;
    try { look = m.look && typeof m.look === 'object' && JSON.stringify(m.look).length <= 1000 ? m.look : undefined; } catch (e) { look = undefined; }
    const pos = { t: 'pos', acteur: compte, nom: membre.nom, x: Math.round(x), y: Math.round(y), h: Number.isFinite(h) ? Math.max(0, Math.min(200, Math.round(h))) : 0, img, flip: m.flip === true };
    // (I9b : l'intérêt par région)
    registre.charger();
    const g = registre.noterRegion(compte, x, y);
    { const prec = registre.dernieresPos.get(compte), lk = look || (prec && prec.look); registre.dernieresPos.set(compte, lk ? { ...pos, look: lk } : pos); }
    diffuserAutres({ ...pos, ...(look ? { look } : {}) }, g.region ? (dest) => registre.relayer(compte, dest, t) : null);
    // (il entre dans une région : les joueurs qui y sont près de lui, en un lot, tout de suite)
    if (g.entre) { const lot = registre.lotDeRegion(compte); if (lot.length) repondre({ t: 'lot', pos: lot }); }
    return;
  }
  repondre({ t: 'erreur', erreur: `Message inconnu : ${String(m.t)}.` });
}
