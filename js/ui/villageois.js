import { bourseFicheHtml, direAvisCommun } from './commun.js';
import { competencesHtml } from './competences.js';
import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { setupPending } from '../engine/depart.js';
import { clockHours, hourOfDay, nightActive } from '../engine/clock.js';
import {
  accueillirVillageois, arriveeDue, arriverVillageois, ficheVillageois, nombreVillageois, prendreAvis, trouverVillageois,
  verifierMaisons, villageoisDe, villageoisPourLaCarte,
} from '../engine/villageois.js';
import { journeeDuVillage, journeesPourLaCarte, lieuxDuVillage, paroleVillageois } from '../engine/villageois-journee.js';
import { fetePourLaCarte } from '../engine/fetes-village.js';
import { echangeVillageois, liensPourLaCarte } from '../engine/villageois-liens.js';
import {
  attribuer, besoinsDesVillageois, donnerOutil, outilsDesTaches, quiFaitQuoi, reprendreOutil, tacheDef, tacheManque, tachesDuPoste, tachesPour,
  travailPourLaCarte,
} from '../engine/taches.js';
import { hasTool, toolDef } from '../engine/outils.js';
import { HAMEAU_VILLAGE } from '../engine/amitie.js';
import { amitieVillageois, donnerPresent, parlerVillageois } from '../engine/villageois-amitie.js';
import { demandeCourteHtml } from './demandes.js';
import { itemsText } from './common.js';
import { persoHtml } from './famille.js';
import { apparencesPretes, chargerApparences, plancheAvecChargement } from './apparence.js';
import { openModal } from './modal.js';
import { registerActions } from './actions.js';
import { buildMode, enLigne, state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { direAvisLien, liensFicheHtml } from './liens.js';
import { goutTache, nomTrait, noterIndice, observerTraits, traitDef, traitsPourFiche } from '../engine/traits.js';
import { maisonNomHtml } from './chronique-html.js';
import { commerceFicheHtml, watchCommerces } from './commerce.js';
import { executer } from './commandes.js';
import { estPartieIle } from '../engine/ile/jeu.js';
import { valeurIle } from '../engine/bourse.js';
import { gestePermis, mondeActuel } from './en-ligne.js';

/* ---------- les villageois, côté page (le chantier « l'île à bâtir », fiche I3a) ----------

   Le moteur (js/engine/villageois.js) tient les villageois ; la scène de la carte (js/carte/ferme/villageois.js)
   fait marcher le nouveau venu du port à sa maison, frapper, dire sa ligne, puis dormir dans son lit. Ici :
     - watchVillageois (à chaque image, js/ui/loop.js, au plus une fois par seconde) : un jour de bac, à l'heure,
       le nouveau venu se met en route ; les maisons sont vérifiées (pas pendant qu'on construit : un mur repris
       puis reposé ne le met pas dehors) ; ce que le moteur a à dire devient une notification ;
     - le modèle de la carte (villageoisModele : le port, s'il est dans le plan du monde, sinon le bout du chemin) ;
     - le pont de la carte (villageoisDepuisCarte) : il a frappé (« accueilli »), un appui sur lui (« parle » : sa
       bulle, fiche I3b ; son bouton ouvre sa fiche : l'action villageois-fiche) ;
     - fiche I3b : sa journée (js/engine/villageois-journee.js : où il est à chaque heure) et l'horloge, pour que la
       scène le fasse vivre (villageoisModele, villageoisHorloge) ;
     - le menu latéral compte les villageois (🏝️, js/ui/stage-windows.js) ; un appui ouvre leur liste ;
     - sa fiche : prénom, maison, humeur, depuis quand il est là ;
     - I3c (les tâches, js/engine/taches.js) : sur sa fiche, sa tâche (ce qu'il a fait aujourd'hui, ce qui lui manque),
       le bouton « Tâche » (la liste : celles qu'il peut faire, ce qui manque), son outil (« Donner », « Reprendre ») ; la liste des villageois dit qui fait quoi ; un appui
       long sur un poste de la carte (un arbre, un rocher, l'étang, le poulailler) : « confier à… » (ouvrirConfier) ; le modèle
       de la carte porte sa journée de travail (travail : la scène, js/carte/ferme/villageois-travail.js) ;
     - I6a (l'amitié, js/engine/villageois-amitie.js) : parler fait monter l'amitié (sa bulle montre son palier, sa
       jauge, « 🎁 Offrir ») ; le présent qu'un ami te donne en te saluant ou en te parlant ; sa fiche dit son palier, ses
       goûts connus, sa demande en cours, le présent qu'il garde pour toi, et propose de lui offrir un cadeau ou de
       l'inviter à un repas ; la liste des villageois dit le palier de chacun.
     - I6b (les liens entre villageois, js/engine/liens.js ; la page : js/ui/liens.js) : sa fiche dit ses liens et son
       foyer, la liste des villageois mène à la vue d'ensemble (« 🤝 Les liens ») ; les avis de la nuit (deux amis, un
       foyer, un enfant, un repas apporté) deviennent des notifications.
     - I6c (les traits, js/engine/traits.js) : la carte dit qui est dans la vue (le geste « vus ») : ce qu'on le voit
       faire révèle ses traits ; ce qu'il dit aussi (sa bulle, ses répliques) ; un trait révélé, une notification ; sa
       fiche montre ses traits connus et un « ? » pour chacun des autres (une ligne), la liste des tâches et le tableau
       marquent celle qui est « à son goût » ou « pas son goût ».
     - I9e (en ligne, les rôles : js/engine/roles.js) : les gestes de sa fiche sont des commandes du monde
       (villageois.attribuer, villageois.outil ; les liens : js/ui/liens.js) ; qui fait quoi se lit par
       tous, et ses boutons ne paraissent qu'à qui a le droit (gestePermis) : attribuer une tâche est au propriétaire (ou
       aux bâtisseurs s'il le délègue), confier un outil à l'ami jardinier. */

const WATCH_MS = 1000;
let derniereVeille = -Infinity;

const accord = (v, f, m) => (v && v.genre === 'm' ? m : f);

// Ce que le moteur a à dire au joueur : une notification chacun (la fiche : la carte du joueur, ou un appui sur lui).
// (I9a2 : en ligne, sur une île, les avis déjà dits — la partie locale refaite les rend)
const avisDits = new Set();
function direAvis() {
  for (const { id, quoi } of prendreAvis(state)) {
    if (enLigne && enLigne.vivante) {
      const k = `${state.day}:${id}:${quoi}`;
      if (avisDits.has(k)) continue;
      avisDits.add(k);
    }
    const v = trouverVillageois(state, id);
    if (!v) continue;
    if (quoi === 'arrive') notify(`🏝️ ${v.prenom} est arrivé${accord(v, 'e', '')} par le bac et s'installe dans sa maison.`, { kind: 'info' });
    else if (quoi === 'sans_maison') notify(`🏚️ ${v.prenom} n'a plus de maison (sa boîte aux lettres, son lit ou sa pièce ont disparu) : ${accord(v, 'elle', 'il')} dort à l'abri et attend une maison libre.`, { kind: 'alerte' });
    else if (quoi === 'installe') notify(`🏠 ${v.prenom} a trouvé une maison libre et s'y installe.`, { kind: 'info' });
    else if (quoi === 'coffre_maison') notify(`🧰 ${v.prenom} a acheté son coffre au coffre commun (ou ses planches) et l'a posé dans sa maison.`, { kind: 'info' });
    else if (quoi === 'lit_neuf') notify(`🛏️ ${v.prenom} a installé son lit neuf à la place de sa paillasse : la paillasse revient dans ton inventaire.`, { kind: 'info' });
    else if (quoi === 'coffre_agrandi') notify(`🧰 Le coffre de ${v.prenom} était plein : ${accord(v, 'elle', 'il')} l'a agrandi, de matières achetées au coffre commun.`, { kind: 'info' });
    else if (quoi.startsWith('trait:')) {
      // (I6c : un trait révélé ; noté dans sa fiche)
      const t = quoi.slice(6), d = traitDef(t);
      if (d) notify(`${d.icone || '✨'} Tu as remarqué que ${v.prenom} est ${nomTrait(t, v)} : c'est noté dans sa fiche.`, { kind: 'info' });
    } else direAvisLien(v, quoi);
  }
}

// À chaque image (au plus une fois par seconde) : le nouveau venu en route, les maisons, les avis.
export function watchVillageois() {
  if (!state || setupPending(state)) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - derniereVeille < WATCH_MS) return;
  derniereVeille = now;
  let change = false;
  // (I9a2 : sur une île en ligne, les maisons et les arrivées sont dans le pas du monde, chez chacun : la page n'écrit
  // pas dans la partie)
  const vivant = !!(enLigne && enLigne.vivante);
  if (!buildMode && !vivant) {
    const r = verifierMaisons(state);
    change = r.perdues.length > 0 || r.installes.length > 0;
  }
  if (vivant) { /* (le pas du monde) */ } else if (arriveeDue(state) && arriverVillageois(state).ok) change = true;
  // (en route depuis le matin, sans que la carte l'ait vu arriver — elle était fermée, le personnage ailleurs — : à
  // la fin de l'heure d'arrivée, il est chez lui)
  if (!vivant && hourOfDay(state) >= DATA.PORT.BAC.HEURES[1]) for (const v of villageoisDe(state)) if (v.accueil === 'en_route' && accueillirVillageois(state, v.id)) change = true;
  const avis = villageoisDe(state).some((v) => Array.isArray(v.avis) && v.avis.length);
  if (avis) direAvis();
  // (I4 : un achat à l'étal, une notification)
  if (direAvisCommun()) change = true;
  // (I5a : une vente au comptoir d'un commerce, une commande livrée ; au réveil, une envie née)
  if (watchCommerces()) change = true;
  if (change || avis) {
    persistState();
    refresh();
  }
}

// Le modèle de la carte (js/ui/stage.js) : null sans villageois.
// Fiche I3b : chacun porte sa journée (journee : les segments de 0 à 24 h, js/engine/villageois-journee.js).
export function villageoisModele() {
  if (!state || !nombreVillageois(state)) return null;
  const L = villageoisPourLaCarte(state);
  const J = journeesPourLaCarte(state) || {}, Tr = travailPourLaCarte(state) || {};
  for (const v of L || []) { v.journee = J[v.id] || null; v.travail = Tr[v.id] || null; }
  return L;
}

// Fiche I3b : l'heure du jeu pour la scène des villageois : { h (0 à 24, décimales comprises), t (performance.now()
// du relevé), s (secondes réelles par heure de jeu : la scène avance l'heure entre deux modèles), nuit, chemins
// (les cases des chemins posés de la ferme : ils les préfèrent), vitesse et chemin (VILLAGE.HORAIRE), liens (I3b+ :
// qui se connaît, villageois-liens.js liensPourLaCarte) et social (VILLAGE.SOCIAL.CROISE, les réglages de la scène :
// js/carte/ferme/villageois-social.js) } ; null sans villageois.
export function villageoisHorloge(heure = null) {
  if (!state || !nombreVillageois(state)) return null;
  // (I9d : l'heure donnée par la scène, js/ui/stage.js heureDuJour : en ligne, celle du pas plus la part du pas écoulée,
  // la même que la lumière ; en solo, clockHours)
  return {
    h: Number.isFinite(heure) ? heure : clockHours(state), t: typeof performance !== 'undefined' ? performance.now() : 0, s: DATA.TEMPS.SECONDES_PAR_HEURE,
    nuit: nightActive(state), chemins: lieuxDuVillage(state).chemins,
    vitesse: Number(DATA.VILLAGE.HORAIRE.VITESSE) || 1, chemin: Number(DATA.VILLAGE.HORAIRE.CHEMIN) || 1,
    liens: liensPourLaCarte(state), social: { ...((DATA.VILLAGE.SOCIAL || {}).CROISE || {}), CAUSE: (DATA.TACHES || {}).CAUSE || 26 },
    fete: feteDeLaCarte(),
    // (la refonte des bulles, lot B : les icônes des sujets ; qui a besoin de quoi, la bulle de besoin)
    sujets: (DATA.VILLAGE.SOCIAL || {}).SUJETS || {},
    besoins: besoinsDesVillageois(state),
  };
}

// Fiche I8a : la fête du village du jour, pour la scène (js/carte/ferme/fete.js) : ses heures, ses lumières, les tables
// où l'on s'attable (une guirlande de lampions derrière chacune), les groupes (leurs cases : une flaque de lumière le
// soir) ; null sans fête.
function feteDeLaCarte() {
  const f = fetePourLaCarte(state);
  if (!f) return null;
  const tables = new Set(), groupes = new Set();
  for (const segs of journeeDuVillage(state).values()) for (const s of segs) {
    if (!s.but || s.but.sorte !== 'fete' || !s.lieu) continue;
    if (Number.isInteger(s.lieu.table)) tables.add(s.lieu.table);
    else if (s.lieu.genre === 'groupe' && Number.isInteger(s.lieu.vers)) groupes.add(s.lieu.vers);
    else if (Number.isInteger(s.lieu.case)) groupes.add(s.lieu.case);
  }
  return { ...f, tables: [...tables], groupes: [...groupes] };
}

// Le pont de la carte : `geste` « accueilli » (il a frappé et dit sa ligne : il est chez lui, la notification),
// « fiche » (le bouton de sa bulle), « parle » (un appui sur lui, fiche I3b : sa bulle, paroleVillageois ; `o` :
// { activite (ce que la scène le voit faire), n (le rang de l'appui), but (I3b+ : le but de sa sortie) }) ; « echange »
// (I3b+ : deux villageois se croisent, causent ; `o` : { avec (l'autre, ou 'joueur'), n, sorte } : echangeVillageois).
export function villageoisDepuisCarte(geste, id, o = {}) {
  if (geste === 'fiche') { ouvrirFicheVillageois(id); return { ok: true }; }
  // (I3c : un appui long sur un poste de travail, `o.case` : « confier à… »)
  if (geste === 'poste') return ouvrirConfier(o.case);
  // (I6c : les villageois que la carte montre, `o.ids` : ce qu'on les voit faire révèle leurs traits)
  // (I9d, en ligne : le serveur seul fait compter ; ce que la carte voit ne s'écrit pas dans la partie)
  if (geste === 'vus' && enLigne) return { ok: true, reveles: [] };
  if (geste === 'vus') {
    const r = observerTraits(state, o.ids, clockHours(state));
    if (r.length) { direAvis(); persistState(); setTimeout(refresh, 0); }
    return { ok: true, reveles: r };
  }
  if (geste === 'parle') {
    // (I6a : l'amitié complète sa bulle ; un palier passé, un présent reçu : une notification. I9d, en ligne : une
    // commande, jouée chez soi puis par le monde, avec son amitié à soi ; le visiteur parle sans rien changer)
    const r = enLigne ? parlerEnLigne(id, o) : parlerVillageois(state, id, paroleVillageois(state, id, { ...o, heure: clockHours(state) }), { n: o.n });
    // (la bulle : l'icône et le nom de son métier, sa tâche)
    if (r && r.tache && !r.metier) {
      const d = tacheDef(r.tache);
      if (d) r.metier = { icone: d.icone, nom: d.nom };
    }
    // (la refonte des bulles, lot C : un goût qu'il te confie se montre en icônes, ❤ et l'objet)
    if (r && r.gout && DATA.OBJETS[r.gout.objet]) r.gout = { ...r.gout, icone: DATA.OBJETS[r.gout.objet].icone };
    // (I6c : il a parlé d'un de ses traits, qui se révèle : la notification aussitôt)
    if (r && r.revele) direAvis();
    if (r && r.amitie) {
      if (r.present) notify(`🎁 ${r.prenom} t'a donné : ${itemsText({ [r.present.objet]: r.present.n }, 'gain')}`, { son: 'ramasse' });
      if (r.monte) notify(`💛 ${r.prenom} et toi : ${r.amitie.nom} (amitié ${r.amitie.pts}/${r.amitie.max})`, { kind: 'info' });
      persistState();
      if (r.present || r.monte) setTimeout(refresh, 0);
    }
    return r;
  }
  if (geste === 'echange') {
    const r = echangeVillageois(state, id, o.avec, { n: o.n, sorte: o.sorte, heure: clockHours(state) });
    // (I6c : une réplique de l'un de ses traits, sous tes yeux : un indice)
    if (r && r.trait && o.avec !== 'joueur' && !enLigne && noterIndice(state, trouverVillageois(state, id), r.trait, 'dit')) { direAvis(); persistState(); setTimeout(refresh, 0); }
    // (I6a : il salue le personnage et lui donne le présent qu'il gardait ; I9d, en ligne : il te le donnera quand tu lui
    // parleras, par le monde)
    if (r && o.avec === 'joueur' && r.present && !enLigne) {
      const p = donnerPresent(state, id), v = trouverVillageois(state, id);
      if (p && v) {
        r.cadeau = { objet: p.objet, n: p.n };
        notify(`🎁 ${v.prenom} t'a donné : ${itemsText({ [p.objet]: p.n }, 'gain')}`, { son: 'ramasse' });
        persistState();
        setTimeout(refresh, 0);
      }
    }
    return r;
  }
  if (geste !== 'accueilli') return { ok: false };
  // (I9a2, I9d : en ligne, une commande ; le visiteur ne l'envoie pas : le pas du monde l'accueille à la fin de l'heure
  // d'arrivée)
  if (enLigne) {
    const v = trouverVillageois(state, id);
    if (!v || v.accueil !== 'en_route' || estVisiteur()) return { ok: false };
    const r = executer('villageois.accueillir', { id });
    if (r.ok) { direAvis(); setTimeout(refresh, 0); }
    return { ok: !!r.ok };
  }
  const v = accueillirVillageois(state, id);
  if (!v) return { ok: false };
  direAvis();
  persistState();
  // (appelé pendant l'image de la carte : la vue se refait juste après)
  setTimeout(refresh, 0);
  return { ok: true };
}

// I9d : en ligne, parler est une commande (villageois.parler : la bulle et l'amitié de l'acteur, jouées chez soi puis par
// le monde). Le visiteur (E-11) voit le village vivre et parle, sans rien changer : sa bulle est tirée sur une copie de
// la partie, son amitié montrée telle qu'elle est.
const estVisiteur = () => { const m = mondeActuel(); return !!(m && m.role === 'visiteur'); };
function parlerEnLigne(id, o) {
  const args = { id, n: Math.max(0, Math.floor(Number(o.n) || 0)) };
  for (const k of ['activite', 'but']) if (typeof o[k] === 'string' && /^[a-z_]{1,24}$/.test(o[k])) args[k] = o[k];
  if (!estVisiteur()) {
    const r = executer('villageois.parler', args);
    if (r && r.ok) return r;
  }
  const copie = JSON.parse(JSON.stringify(state));
  const r = paroleVillageois(copie, id, { ...o, heure: clockHours(state) });
  const A = amitieVillageois(copie, id);
  if (r && A && r.etat !== 'dormir') r.amitie = { ...A, gain: 0 };
  return r;
}

/* ---------- la carte du joueur, la liste, la fiche ---------- */

// Le compte des villageois sur la carte du joueur (sous l'argent) : '' sans eux.
export const portrait = (f) => persoHtml(f.perso, !!f.enfant, '', '', f.apparence ? plancheAvecChargement(f.apparence, !!f.enfant) : null);
export const HUMEUR_ICONE = { heureux: '😊', content: '🙂', triste: '😔', faim: '🍽️' };

function bonheurHtml(f) {
  const b = Math.round(f.bonheur), H = DATA.HABITANTS;
  return `<span class="bar" role="progressbar" aria-label="Bonheur" aria-valuemin="0" aria-valuemax="${DATA.BONHEUR.MAX}" aria-valuenow="${b}"><span class="bar-fill${b >= H.HEUREUX ? '' : b >= H.TRISTE ? ' warn' : ' bad'}" style="width:${Math.round((b / DATA.BONHEUR.MAX) * 100)}%"></span></span> <span class="num">${b}</span>`;
}

function depuisTexte(f) {
  return f.jours === 0 ? `arrivé${f.genre === 'm' ? '' : 'e'} aujourd'hui (jour ${f.depuis})` : `là depuis ${f.jours} jour${f.jours > 1 ? 's' : ''} (arrivé${f.genre === 'm' ? '' : 'e'} le jour ${f.depuis})`;
}

/* ---------- I3c : les tâches ---------- */

const icone = (o) => (DATA.OBJETS[o] ? DATA.OBJETS[o].icone : o === 'pieces' ? '💰' : '');
const produitTexte = (p) => Object.entries(p || {}).filter(([, n]) => n > 0).map(([o, n]) => `${n} ${icone(o)}`).join(' ');
const ETATS_TACHE = { travail: '🔨 au travail', attend: '⏳ attend', repos: '😴 au repos', libre: '— sans tâche', chantier: '🏗️ au chantier du village', ecole: "🏫 à l'école" };
const ilElle = (v) => (v.genre === 'm' ? 'il' : 'elle');

// (l'île, docs/jeu.md E11 et E12) : employé du joueur (payé SALAIRE % de ce qu'il rapporte) ou à son compte (ce
// qu'il produit est à lui : son panier, où le joueur peut acheter).
function statutHtml(v) {
  if (!estPartieIle(state) || v.enfant) return '';
  const e = escapeHtml(v.id), S = DATA.ILE.ECONOMIE.SALAIRE;
  // (la refonte de la fiche, lot B : une pastille ; ce qu'elle veut dire, au survol et aux lecteurs d'écran)
  const il = ilElle(v), Il = il === 'il' ? 'Il' : 'Elle';
  const [pastille, dit] = v.compte
    ? ['🏷️ à son compte', `${Il} est à son compte : ce qu'${il} produit est à ${il === 'il' ? 'lui' : 'elle'}, tu peux le lui acheter.`]
    : [`🤝 employé${v.genre === 'm' ? '' : 'e'} · ${S} %`, `${Il} travaille pour toi : ${S} % de ce qu'${il} rapporte, payé la nuit.`];
  const bouton = v.compte
    ? `<button type="button" class="btn small" data-action="villageois-statut" data-id="${e}" data-compte="">L'employer</button>`
    : `<button type="button" class="btn small" data-action="villageois-statut" data-id="${e}" data-compte="1">À son compte</button>`;
  const panier = v.compte
    ? Object.entries(v.panier || {})
        .filter(([o, n]) => n > 0 && DATA.OBJETS[o] && valeurIle(o) > 0)
        .map(([o, n]) => {
          const t = `Acheter : ${DATA.OBJETS[o].nom} (${n}), ${valeurIle(o)} pièces`;
          return `<button type="button" class="btn small" data-action="villageois-acheter" data-id="${e}" data-objet="${o}" title="${escapeHtml(t)}" aria-label="${escapeHtml(t)}">${icone(o)} ×${n} · ${valeurIle(o)} 💰</button>`;
        })
        .join(' ')
    : '';
  return `<dt>💼 Statut</dt><dd><span class="fiche-pastille" title="${escapeHtml(dit)}">${pastille}<span class="visually-hidden"> : ${escapeHtml(dit)}</span></span> ${bouton}</dd>${v.compte ? `<dt>🧺 ${Il} vend</dt><dd>${panier || '<span class="muted">rien</span>'}</dd>` : ''}`;
}

// Ce que dit la fiche de sa tâche : la tâche, où il en est aujourd'hui, ce qui lui manque, son outil.
function tacheHtml(id) {
  const q = quiFaitQuoi(state).find((x) => x.id === id);
  if (!q) return '';
  const v = trouverVillageois(state, id), il = ilElle(v), e = escapeHtml(id);
  const def = tacheDef(q.tache);
  // (I8a : envoyé au chantier du village, il y travaille à la place de sa tâche)
  // (la refonte de la fiche, lot B : sa tâche, une jauge de ses actions du jour et ce qu'elles ont produit, en pastilles)
  const nom = def ? `<span class="fiche-tache-nom">${def.icone} ${escapeHtml(def.nom)}</span>` : '';
  const produit = Object.entries(q.produit || {}).filter(([, n]) => n > 0)
    .map(([o, n]) => `<span class="fiche-pastille" title="${escapeHtml(DATA.OBJETS[o] ? DATA.OBJETS[o].nom : o)}">${n} ${icone(o)}</span>`).join('');
  const jauge = () => {
    const t = `${q.actions} actions sur ${q.sur} aujourd'hui`;
    return `<span class="fiche-jauge" title="${t}"><span class="bar" role="progressbar" aria-label="${t}" aria-valuemin="0" aria-valuemax="${q.sur}" aria-valuenow="${q.actions}"><span class="bar-fill" style="width:${q.sur ? Math.round((q.actions * 100) / q.sur) : 0}%"></span></span> <span class="num">${q.actions}/${q.sur}</span></span>`;
  };
  const etat = q.etat === 'ecole' ? `<span title="${escapeHtml(`${il === 'il' ? 'Il' : 'Elle'} se forme aujourd'hui : un niveau de plus ce soir`)}">${ETATS_TACHE.ecole}</span>`
    : q.etat === 'chantier' ? `<span title="${def ? escapeHtml(`Sa tâche, ${def.nom.toLowerCase()}, attend la fin du chantier`) : ''}">${ETATS_TACHE.chantier}</span>`
    : !def ? `<span class="muted" title="${escapeHtml(`Pas de tâche : ${il} vit sa journée sur l'île`)}">${ETATS_TACHE.libre}</span>`
    : q.etat === 'repos' ? `${nom} <span class="muted">${ETATS_TACHE.repos}</span>`
    : q.etat === 'attend' ? `${nom} <span class="villageois-manque">⏳ ${escapeHtml(q.raison)}</span>`
    : `${nom} ${jauge()}${produit ? ` <span class="fiche-produit">${produit}</span>` : ''}`;
  const T = (o) => toolDef(o), ton = (o) => (T(o).ARTICLE === 'un' ? 'ton' : 'ta');
  // (I9e : en ligne, les boutons ne paraissent qu'à qui a le droit ; ce qui se fait se lit par tous)
  const outilPermis = gestePermis('villageois.outil', { id, outil: 'reprendre' }), tachePermise = gestePermis('villageois.attribuer', { id, tache: 'aucune' });
  // (lot B : ses outils en cases — le sien, − : un appui le reprend ; les tiens qu'il n'a pas, en pâle, un appui le lui donne)
  const caseOutil = (o, action, t, cls) => (outilPermis
    ? `<button type="button" class="inv-slot fiche-outil${cls}" data-action="${action}" data-id="${e}"${action === 'villageois-donner' ? ` data-outil="${o}"` : ''} title="${escapeHtml(t)}" aria-label="${escapeHtml(t)}"><span class="inv-slot-icon" aria-hidden="true">${T(o).ICONE}</span><span class="fiche-outil-geste" aria-hidden="true">${action === 'villageois-donner' ? '+' : '−'}</span></button>`
    : `<span class="inv-slot fiche-outil${cls}" role="img" aria-label="${escapeHtml(T(o).NOM)}" title="${escapeHtml(T(o).NOM)}"><span class="inv-slot-icon" aria-hidden="true">${T(o).ICONE}</span></span>`);
  const outil = v.outil ? caseOutil(v.outil, 'villageois-reprendre', `${T(v.outil).NOM} : la reprendre`, ' sien') : '';
  const donner = !outilPermis ? '' : outilsDesTaches().filter((o) => o !== v.outil && hasTool(state, o))
    .map((o) => caseOutil(o, 'villageois-donner', `Lui donner ${ton(o)} ${T(o).NOM.toLowerCase()}`, ' a-donner')).join('');
  // (I5a : l'artisan tient son commerce, c'est sa tâche : pas de liste ; le lien vers sa fenêtre est sur la ligne
  // « Commerce » de la fiche)
  const bouton = def && def.commerce ? ''
    : tachePermise ? `<button type="button" class="btn small" data-action="villageois-taches" data-id="${e}" id="villageois-tache">Tâche</button>`
    : '<span class="muted villageois-droit" id="villageois-tache-droit">🔒 Le propriétaire de l\'île attribue les tâches.</span>';
  return `<dt>🧺 Tâche</dt><dd class="fiche-tache">${etat} ${bouton}</dd>
      <dt>🔨 Outil</dt><dd>${outil || donner ? `<span class="inv-slots fiche-outils">${outil}${donner}</span>` : ''}${outil ? '' : '<span class="muted">aucun</span>'}</dd>${statutHtml(v)}`;
}

// La liste des tâches pour le villageois `id` : celles qu'il peut faire, ce qui manque aux autres.
export function ouvrirTachesVillageois(id) {
  const v = trouverVillageois(state, id);
  if (!v) return;
  const L = tachesPour(state, id), e = escapeHtml(id), il = ilElle(v);
  // (I6c : la tâche à son goût, celle qu'il boude, quand on connaît le trait qui le dit)
  const gout = (t) => ({ aime: ' <span class="villageois-gout">💚 à son goût</span>', boude: ' <span class="villageois-gout">🙄 pas son goût</span>' }[goutTache(v, t.id, { connus: true })] || '');
  const ligne = (t) => `<li><button type="button" class="villageois-ligne villageois-tache${t.choisie ? ' choisie' : ''}" data-action="villageois-attribuer" data-id="${e}" data-tache="${t.id}" aria-pressed="${t.choisie}">
      <span class="villageois-tache-icone" aria-hidden="true">${t.icone}</span>
      <span><strong>${escapeHtml(t.nom)}</strong>${t.choisie ? ' ✓' : ''}${gout(t)} <span class="muted">${t.actions} par jour${t.prise.length ? ` · avec ${escapeHtml(t.prise.join(', '))}` : ''}</span>
      ${t.manque ? `<span class="villageois-manque">⏳ ${escapeHtml(t.manque)}</span>` : ''}</span></button></li>`;
  const prets = L.filter((t) => !t.manque), autres = L.filter((t) => t.manque);
  openModal(`
    <h2 id="villageois-taches-title">🧺 Une tâche pour ${escapeHtml(v.prenom)}</h2>
    <p class="muted">Chaque jour, ${il} va à son poste le matin et l'après-midi, avec une pause et les repas avec les autres ; ce qu'${il} produit va au coffre de la ferme.</p>
    ${prets.length ? `<h3>Ce qu'${il} peut faire</h3><ul class="villageois-liste">${prets.map(ligne).join('')}</ul>` : ''}
    ${autres.length ? `<h3>Ce qui manque</h3><ul class="villageois-liste">${autres.map(ligne).join('')}</ul>` : ''}
    <div class="row"><button type="button" class="btn" data-action="villageois-attribuer" data-id="${e}" data-tache="">Pas de tâche</button>
    <button type="button" class="btn primary" data-action="villageois-fiche" data-id="${e}" id="villageois-taches-close">Retour</button></div>`, { labelledBy: 'villageois-taches-title', className: 'modal bois villageois-modal', focus: '#villageois-taches-close', preventScroll: true });
}

// Un appui long sur la case `t` de la carte : les tâches qui s'y font, « confier à… » un villageois. → { ok } (rien à
// confier ici : { ok: false }, l'appui reste un appui).
export function ouvrirConfier(t) {
  const ids = tachesDuPoste(state, t), V = villageoisDe(state);
  if (!ids.length || !V.length) return { ok: false };
  // (I9e : en ligne, qui n'attribue pas les tâches n'a rien à confier ici : l'appui reste un appui)
  if (!gestePermis('villageois.attribuer', { id: V[0].id, tache: 'aucune' })) return { ok: false };
  const Q = new Map(quiFaitQuoi(state).map((q) => [q.id, q]));
  const blocs = ids.map((tid) => {
    const def = tacheDef(tid);
    const lignes = V.map((v) => {
      const q = Q.get(v.id), manque = tacheManque(state, v, tid);
      return `<li><button type="button" class="villageois-ligne" data-action="villageois-attribuer" data-id="${escapeHtml(v.id)}" data-tache="${tid}" aria-pressed="${v.tache === tid}">
        <span><strong>${escapeHtml(v.prenom)}</strong>${v.tache === tid ? ' ✓' : ''} <span class="muted">${q && q.tache ? `${q.icone} ${escapeHtml(q.nom)}` : ETATS_TACHE.libre}</span>
        ${manque ? `<span class="villageois-manque">⏳ ${escapeHtml(manque)}</span>` : ''}</span></button></li>`;
    }).join('');
    return `<h3>${def.icone} ${escapeHtml(def.nom)}</h3><ul class="villageois-liste">${lignes}</ul>`;
  }).join('');
  openModal(`
    <h2 id="villageois-confier-title">🧺 Confier à…</h2>
    <p class="muted">Le villageois choisi y travaillera chaque jour, le matin et l'après-midi.</p>
    ${blocs}
    <button type="button" class="btn primary" data-action="close-modal" id="villageois-confier-close">Fermer</button>`, { labelledBy: 'villageois-confier-title', className: 'modal bois villageois-modal', focus: '#villageois-confier-close', preventScroll: true });
  return { ok: true };
}

// Après un geste sur la fiche : la notification, la partie enregistrée, la fiche de nouveau.
function apres(r, id, texte) {
  if (!r.ok) { notify(r.error, { kind: 'alerte' }); return false; }
  if (texte) notify(texte, { kind: 'info' });
  persistState();
  refresh();
  ouvrirFicheVillageois(id);
  return true;
}

/* ---------- I6a : l'amitié ---------- */

const GOUTS = { adore: ['❤️', 'Adore'], aime: ['👍', 'Aime'], deteste: ['👎', 'Déteste'] };

// Sa jauge d'amitié : le palier, la barre, ses points ; ce qu'il reste jusqu'au palier suivant, au survol.
function jaugeAmitie(A) {
  const suite = A.prochain !== null ? `encore ${A.prochain - A.pts} pour « ${DATA.AMITIE.ECHELLE.NOMS[A.palier + 1]} »` : 'le plus haut palier';
  return `<span class="ami-palier">💛 ${escapeHtml(A.nom)}</span> <span class="ami-jauge grande" role="img" aria-label="Amitié : ${A.pts} sur ${A.max}, ${suite}" title="${suite}"><span style="width:${Math.round((A.pts * 100) / A.max)}%"></span></span> <span class="muted num">${A.pts}/${A.max}</span>`;
}

// Une pastille de la fiche : `html` à voir, `t` la phrase (au survol et aux lecteurs d'écran).
const pastille = (html, t, cls = '') => `<span class="fiche-pastille${cls}" title="${escapeHtml(t)}">${html}<span class="visually-hidden"> : ${escapeHtml(t)}</span></span>`;
const iconeObjet = (o) => `<span title="${escapeHtml(DATA.OBJETS[o].nom)}" role="img" aria-label="${escapeHtml(DATA.OBJETS[o].nom)}">${DATA.OBJETS[o].icone}</span>`;

// Ce que la fiche dit de l'amitié (la refonte de la fiche, lot C : en icônes) : le palier, ses goûts connus en
// pastilles (❤️ 👍 👎 et les objets), le présent qu'il garde, sa demande, les deux gestes.
function amitieHtml(id, f) {
  const A = amitieVillageois(state, id);
  if (!A) return '';
  const e = escapeHtml(id), il = f.genre === 'm' ? 'il' : 'elle', Il = il === 'il' ? 'Il' : 'Elle';
  const par = { adore: [], aime: [], deteste: [] };
  for (const [it, g] of Object.entries(A.gouts)) if (par[g] && DATA.OBJETS[it]) par[g].push(it);
  const gouts = Object.entries(par).filter(([, l]) => l.length)
    .map(([g, l]) => `<span class="fiche-pastille"><span aria-hidden="true">${GOUTS[g][0]}</span><span class="visually-hidden">${GOUTS[g][1]} :</span> ${l.map(iconeObjet).join(' ')}</span>`).join('');
  const inconnus = pastille('?', `Tu ne connais pas encore ses goûts : offre-lui un cadeau, ou deviens son ami${f.genre === 'm' ? '' : 'e'}, ${il} te les dira`, ' inconnu');
  const sansHumeur = A.sansHumeur ? pastille('🤝 sans bouder', `${Il} accepte une tâche qu'${il} n'aime pas sans perdre d'humeur`) : '';
  const present = A.present ? pastille(`🎁 ${A.present.n} ${iconeObjet(A.present.objet)}`, `${Il} garde ${A.present.n} × ${DATA.OBJETS[A.present.objet] ? DATA.OBJETS[A.present.objet].nom.toLowerCase() : A.present.objet} pour toi : va lui dire bonjour !`) : '';
  return `<dt>💛 Amitié</dt><dd class="ami-ligne">${jaugeAmitie(A)}${sansHumeur}</dd>
      <dt>🍽️ Goûts</dt><dd class="fiche-gouts">${gouts || inconnus}</dd>
      ${present ? `<dt>🎁 Présent</dt><dd>${present}</dd>` : ''}
      ${A.demande ? `<dt>📜 Demande</dt><dd>${demandeCourteHtml(id)}</dd>` : ''}
      <dt></dt><dd class="villageois-amitie-gestes"><button type="button" class="btn small" data-action="ami-offrir-open" data-hameau="${HAMEAU_VILLAGE}" data-id="${e}" id="villageois-offrir">🎁 Offrir</button>
        ${f.bebe ? '' : `<button type="button" class="btn small" data-action="evt-open" data-jour="${state.day + 1}" data-qui="${HAMEAU_VILLAGE}|${e}" title="L'inviter à un repas">🍽️ Inviter</button>`}</dd>`;
}

// (lot C : sa journée en pastilles dans l'en-tête — le repos, le repas de la nuit, celui de midi ; rien quand tout va)
function journeeHtml(f) {
  const il = f.genre === 'm' ? 'il' : 'elle', Il = il === 'il' ? 'Il' : 'Elle', pl = (n) => `${n} action${n > 1 ? 's' : ''}`;
  const L = [];
  if (f.repos) L.push(pastille('😴', `Aujourd'hui, ${il} se repose (sans lit la nuit dernière)`));
  else if (f.cadence < 0) L.push(pastille(`🍽️ <span class="num">−${-f.cadence}</span>`, `${Il} n'a pas mangé à sa faim : ${pl(-f.cadence)} de moins aujourd'hui`));
  else if (f.cadence > 0) L.push(pastille(`🍲 <span class="num">+${f.cadence}</span>`, `${Il} a mangé un plat : ${pl(f.cadence)} de plus aujourd'hui`));
  const m = f.midi;
  if (m && m.faim) L.push(pastille('🍽️ 😴', `${Il} n'a pas trouvé de quoi manger à midi : ${il} se repose cet après-midi`));
  else if (m && m.bonus > 0) L.push(pastille(`🍲 <span class="num">+${m.bonus}</span>`, `${Il} a mangé un plat à midi : ${pl(m.bonus)} de plus cet après-midi`));
  return L.join('');
}

/* ---------- I6c : les traits ---------- */

// Ses traits sur une ligne : ceux qu'on connaît (l'icône, le nom ; au survol, ce qui le montre), un « ? » par trait à
// découvrir ; la tâche qu'il aime, celle qu'il boude, quand on le sait.
function traitsHtml(id) {
  const v = trouverVillageois(state, id);
  if (!v || v.enfant) return '';
  const F = traitsPourFiche(v);
  if (!F.traits.length) return '';
  const puces = F.traits.map((t) => (t.id ? `<span class="villageois-trait" title="${escapeHtml(t.dit)}">${t.icone} ${escapeHtml(t.nom)}</span>`
    : `<span class="villageois-trait inconnu" title="À découvrir : regarde-${v.genre === 'm' ? 'le' : 'la'} vivre, écoute ce qu'${ilElle(v)} dit">?</span>`)).join(' ');
  const nom = (t) => escapeHtml((tacheDef(t) || {}).nom || t).toLowerCase();
  const postes = [F.aime.length ? `💚 ${F.aime.map(nom).join(', ')}` : '', F.boude.length ? `🙄 ${F.boude.map(nom).join(', ')}` : ''].filter(Boolean).join(' · ');
  return `<dt>✨ Caractère</dt><dd>${puces}${postes ? ` <span class="muted villageois-trait-postes">· ${postes}</span>` : ''}</dd>`;
}

// (la refonte de la fiche, lot A : l'en-tête en icônes — la tête de son humeur et sa barre de bonheur, l'amitié en
// quatre cœurs comme dans sa bulle, l'icône de ce qu'il fait ; le reste, son arrivée et sa maison, dans le ℹ️)
function enTeteHtml(id, f) {
  const v = trouverVillageois(state, id), A = amitieVillageois(state, id);
  const q = quiFaitQuoi(state).find((x) => x.id === id), def = q && tacheDef(q.tache);
  const metier = f.bebe ? ['🍼', 'un bébé, au lit'] : f.enfant ? ['🪁', 'joue sur la place'] : q && q.etat === 'ecole' ? ['🏫', "à l'école"] : q && q.etat === 'chantier' ? ['🏗️', 'au chantier du village'] : def ? [def.icone, def.nom.toLowerCase()] : null;
  const humeur = `${f.humeurTexte} · bonheur ${Math.round(f.bonheur)} / ${DATA.BONHEUR.MAX}`;
  const coeurs = A ? `<span class="bulle-coeurs fiche-coeurs" title="Amitié : ${escapeHtml(A.nom)} (${A.pts}/${A.max})">${[1, 2, 3, 4].map((k) => `<span class="bulle-coeur${k <= A.palier ? '' : ' vide'}" aria-hidden="true">💛</span>`).join('')}<span class="visually-hidden">Amitié : ${escapeHtml(A.nom)}</span></span>` : '';
  const qui = `${f.bebe ? 'Bébé' : f.enfant ? 'Enfant' : `Villageois${f.genre === 'm' ? '' : 'e'}`} de l'île, ${escapeHtml(depuisTexte(f))}.`;
  const maison = `🏠 ${escapeHtml(f.maison)}${maisonNomHtml(state, v, { nommer: gestePermis('nom.donner', { quoi: 'maison', texte: 'x' }) })}`;
  return `<div class="fiche-tete">
      <h2 id="villageois-title"><span class="villageois-portrait registre-photo">${portrait(f)}</span> ${escapeHtml(f.prenom)}</h2>
      <div class="fiche-etat">
        <span class="fiche-humeur" title="${escapeHtml(humeur)}"><span aria-hidden="true">${HUMEUR_ICONE[f.humeur] || '🙂'}</span><span class="visually-hidden">Humeur : ${escapeHtml(humeur)}</span> ${bonheurHtml(f)}</span>
        ${coeurs}
        ${journeeHtml(f)}
        ${metier ? `<span class="fiche-metier" title="${escapeHtml(metier[1])}"><span aria-hidden="true">${metier[0]}</span><span class="visually-hidden">${escapeHtml(metier[1])}</span></span>` : ''}
      </div>
      <div class="commerce-volets"><details class="commerce-volet" id="villageois-info"><summary title="Sa maison, son arrivée">ℹ️<span class="visually-hidden"> Sa maison, son arrivée</span></summary><div>
        <p>${maison}${f.chezLui ? ` <button type="button" class="btn small" data-action="foyer-village" data-boite="${v.maison}">📬 Sa maison</button>` : ''}</p><p class="muted">${qui}</p></div></details></div>
    </div>`;
}

// La fiche du villageois `id`.
// Une fenêtre ouverte avant que les visages soient chargés montre des portraits d'attente : elle est refaite une fois
// qu'ils sont là, si elle est encore ouverte (`titre` : son titre ; refresh ne redessine pas les fenêtres).
function visagesAttendus(titre, refaire) {
  if (!apparencesPretes()) chargerApparences(() => { if (document.getElementById(titre)) refaire(); });
}

export function ouvrirFicheVillageois(id) {
  visagesAttendus('villageois-title', () => ouvrirFicheVillageois(id));
  const f = ficheVillageois(state, id);
  if (!f) return;
  openModal(`
    ${enTeteHtml(id, f)}
    <dl class="villageois-fiche">
      ${traitsHtml(id)}
      ${amitieHtml(id, f)}
      ${liensFicheHtml(id)}
      ${f.bebe ? `<dt>🍼 Journée</dt><dd>Un bébé dort beaucoup : ${f.genre === 'm' ? 'il' : 'elle'} ira jouer sur la place dans ${f.bebe} jour${f.bebe > 1 ? 's' : ''}.</dd>` : f.enfant ? `<dt>🪁 Journée</dt><dd>Les enfants ne travaillent pas : ${f.genre === 'm' ? 'il' : 'elle'} joue sur la place.</dd>` : tacheHtml(id)}
      ${f.enfant ? '' : commerceFicheHtml(id)}
      ${f.enfant ? '' : bourseFicheHtml(id)}
    </dl>
    ${f.enfant ? '' : `<details class="fiche-competences"><summary>🏅 Compétences</summary>${competencesHtml(trouverVillageois(state, id))}</details>`}
    <button type="button" class="btn primary" data-action="close-modal" id="villageois-close">Fermer</button>`, { labelledBy: 'villageois-title', className: 'modal bois villageois-modal', focus: '#villageois-close', preventScroll: true });
}

// (I6a : son palier d'amitié, sur sa ligne de la liste ; 🎁 s'il garde un présent, 📜 s'il a une demande)
function amiMini(id) {
  const A = amitieVillageois(state, id);
  return A ? ` <span class="ami-mini" title="Amitié : ${A.pts}/${A.max}">💛 ${escapeHtml(A.nom)}${A.present ? ' 🎁' : ''}${A.demande ? ' 📜' : ''}</span>` : '';
}

// La liste des villageois (un appui sur le compte de la carte du joueur).
export function ouvrirListeVillageois() {
  visagesAttendus('villageois-liste-title', ouvrirListeVillageois);
  const V = villageoisDe(state).map((v) => ficheVillageois(state, v.id)).filter(Boolean);
  // (I3c : qui fait quoi, sur chaque ligne)
  const Q = new Map(quiFaitQuoi(state).map((q) => [q.id, q]));
  const fait = (q) => (q && q.etat === 'ecole' ? `<span class="villageois-qui">${ETATS_TACHE.ecole}</span>` : q && q.etat === 'chantier' ? `<span class="villageois-qui">${ETATS_TACHE.chantier}</span>` : !q || !q.tache ? `<span class="villageois-qui muted">${ETATS_TACHE.libre}</span>`
    : `<span class="villageois-qui">${q.icone} ${escapeHtml(q.nom)} · ${q.etat === 'travail' ? `${q.actions} / ${q.sur}${produitTexte(q.produit) ? ` : ${produitTexte(q.produit)}` : ''}` : escapeHtml(ETATS_TACHE[q.etat])}</span>`);
  // (une page du registre : sa photo, son prénom et ses cœurs, son humeur et sa maison, ce qu'il fait)
  const lignes = V.map((f) => `<li><button type="button" class="villageois-ligne registre-ligne" data-action="villageois-fiche" data-id="${escapeHtml(f.id)}">
      <span class="villageois-portrait registre-photo">${portrait(f)}</span>
      <span class="registre-qui"><span class="registre-nom"><strong>${escapeHtml(f.prenom)}</strong>${amiMini(f.id)}</span>
      <span class="registre-etat"><span title="${escapeHtml(f.humeurTexte)}">${HUMEUR_ICONE[f.humeur] || '🙂'} ${escapeHtml(f.humeurTexte)}</span> <span title="${f.chezLui ? 'Sa maison' : 'À l\'abri, attend une maison libre'}">${f.chezLui ? `🏠 ${f.genre === 'm' ? 'chez lui' : 'chez elle'}` : '🏚️ sans maison'}</span></span>
      ${fait(Q.get(f.id))}</span></button></li>`).join('');
  openModal(`
    <h2 id="villageois-liste-title">Le registre du village</h2>
    <p class="registre-compte">${V.length} villageois sur l'île</p>
    <div class="commerce-volets"><details class="commerce-volet" id="villageois-liste-info"><summary title="Les nouveaux venus">ℹ️<span class="visually-hidden"> Les nouveaux venus</span></summary><p>Un nouveau venu débarque un jour de bac s'il trouve une maison libre : une pièce close avec un lit libre et une boîte aux lettres contre sa porte.</p></details></div>
    <ul class="villageois-liste">${lignes}</ul>
    <div class="row"><button type="button" class="btn" data-action="tableau-ouvrir">📊 Le tableau</button>
    <button type="button" class="btn" data-action="liens-village">🤝 Les liens du village</button>
    <button type="button" class="btn" data-action="chronique-open">📜 La chronique</button>
    <button type="button" class="btn primary" data-action="close-modal" id="villageois-liste-close">Fermer</button></div>`, { labelledBy: 'villageois-liste-title', className: 'modal bois villageois-modal', focus: '#villageois-liste-close', preventScroll: true });
}

registerActions({
  'villageois-liste': () => ouvrirListeVillageois(),
  'villageois-fiche': (target) => ouvrirFicheVillageois(target.dataset.id),
  // I3c : les tâches et les outils
  'villageois-taches': (target) => ouvrirTachesVillageois(target.dataset.id),
  'villageois-attribuer': (target) => {
    const id = target.dataset.id, t = target.dataset.tache || null, v = trouverVillageois(state, id);
    if (!v) return;
    // (I9e : en ligne, une commande du monde : villageois.attribuer, au propriétaire, signée au journal)
    const r = enLigne ? executer('villageois.attribuer', { id, tache: t || 'aucune' }) : attribuer(state, id, t), def = tacheDef(t);
    const texte = !r.ok ? '' : def ? `${def.icone} ${v.prenom} : ${def.nom.toLowerCase()}${r.manque ? ` (${r.manque})` : ', dès son prochain créneau de travail.'}` : `${v.prenom} n'a plus de tâche.`;
    apres(r, id, texte);
  },
  'villageois-donner': (target) => {
    const id = target.dataset.id, o = target.dataset.outil, v = trouverVillageois(state, id), d = toolDef(o);
    if (!v || !d) return;
    apres(enLigne ? executer('villageois.outil', { id, outil: o }) : donnerOutil(state, id, o), id, `${d.ICONE} ${v.prenom} a ${d.ARTICLE === 'un' ? 'ton' : 'ta'} ${d.NOM.toLowerCase()} : ${ilElle(v)} ${d.ARTICLE === 'un' ? 'le' : 'la'} garde.`);
  },
  'villageois-reprendre': (target) => {
    const id = target.dataset.id, v = trouverVillageois(state, id), d = v && v.outil ? toolDef(v.outil) : null;
    if (!d) return;
    apres(enLigne ? executer('villageois.outil', { id, outil: 'reprendre' }) : reprendreOutil(state, id), id, `${d.ICONE} Tu as repris ${d.ARTICLE === 'un' ? 'le' : 'la'} ${d.NOM.toLowerCase()} de ${v.prenom}.`);
  },
  'villageois-statut': (target) => {
    const id = target.dataset.id;
    apres(executer('villageois.statut', { id, compte: !!target.dataset.compte }), id, '');
  },
  'villageois-acheter': (target) => {
    const id = target.dataset.id;
    apres(executer('villageois.acheter', { id, objet: target.dataset.objet, quantite: 1 }), id, '');
  },
});
