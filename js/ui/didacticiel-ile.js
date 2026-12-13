// didacticiel-ile.js — le didacticiel de l'île (le chantier « l'île à bâtir », fiche I7b ; le moteur :
// js/engine/didacticiel-ile.js).
//
// Par gestes et flèches, sans discours : une bulle d'une ligne en bas de l'écran (l'icône de l'étape, ce qu'il faut
// faire, le chapitre et le rang « 🌱 Faire pousser · 8 / 18 », « Passer » et ✕ ; un chapitre fini s'annonce), une flèche qui montre ce qu'il faut toucher (et la lueur blanche du
// didacticiel, .didac-ring), et sur la carte ce qui brille (modèle.surbrillance : les pierres, le bois, l'Atelier, le
// puits). La ligne suit ce que fait le joueur (le menu ouvert, l'outil pris, la fenêtre ouverte…), toujours en une
// ligne. Une étape faite passe d'elle-même (majDidacticielIle, à chaque rendu) ; « Passer » laisse l'étape, ✕ arrête
// tout : rien ne bloque. Les cibles reprennent celles du didacticiel (js/ui/didacticiel.js : le menu, Construire,
// l'Atelier, la barre d'outils). Une étape sans bulle écrite montre sa ligne des données. Pendant ce didacticiel, les
// objectifs du jour attendent (js/engine/objectifs.js : ils commencent quand il finit).

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { countItem } from '../engine/inventory.js';
import { aArrosoir, chargesArrosoir } from '../engine/arrosoir.js';
import { chapitreFiniPar, etapeIle, majDidacticielIle, passerDidacticielIle, passerEtapeIle } from '../engine/didacticiel-ile.js';
import { distanceAuComptoir, heuresPort, PORT, portDansSesHeures } from '../engine/port.js';
import { clockHours } from '../engine/clock.js';
import { hasTool } from '../engine/outils.js';
import { arriveeRefus } from '../engine/villageois.js';
import { heuresArrivee } from '../engine/ile/village.js';
import { marcheOuvert } from '../engine/devices.js';
import { unlockLevel } from '../engine/levels.js';
import { buildMode, comptoirTab, hoeMode, state } from './store.js';
import { menuOpen, stageWindow } from './stage-windows.js';
import { roueOuverte } from './outils.js';
import { persistState } from './storage.js';
import { morph, refresh } from './render.js';
import { registerActions } from './actions.js';
import { notify } from './toasts.js';
import { son } from './son.js';
import {
  affichable, atelierOuvertFenetre, construire, element, ETAPES_UI, fabricable, fabriquer, menu, outil, tenu, visibleSel,
} from './didacticiel.js';

// Prendre l'outil `id` (son nom `nom`) : la ligne et la cible.
function prendre(id, nom) {
  if (stageWindow) return { texte: 'Ferme la fenêtre (✕).', cible: '#stage-window-close' };
  if (!roueOuverte) return { texte: 'Touche deux fois le rond.', cible: '.roue-centre' };
  return { texte: `Prends la ${nom}.`, cible: outil(id) };
}
// Fabriquer à l'Atelier les recettes `ids` (`nom` : ce que c'est).
function aLAtelier(ids, nom) {
  const f = fabriquer(ids);
  if (buildMode) return { texte: 'Range le menu Construire (✕).', cible: '.build-bar-close' };
  if (!atelierOuvertFenetre()) return { texte: 'Touche l\'Atelier.', carte: f.carte || { blocs: ['atelier'] } };
  return { texte: ids.some(fabricable) ? `Fabrique ${nom}.` : 'Il manque bois ou pierres.', cible: f.cible || null };
}
// Poser le bloc `id` (`nom` : ce que c'est ; `ligne` : ce qu'il faut faire, le bloc en main) : d'abord le fabriquer à
// l'Atelier s'il n'est pas dans l'inventaire (sauf `donne` : la tente, qu'on a en arrivant).
function poser(id, nom, ligne, donne = false) {
  if (!donne && countItem(state, id) < 1 && buildMode !== id) return aLAtelier([id], nom);
  return {
    texte: buildMode === id ? ligne : buildMode ? `Choisis ${nom}.` : stageWindow ? 'Ferme la fenêtre (✕).' : menuOpen ? 'Touche 🔨 Construire.' : 'Ouvre le menu (la flèche).',
    cible: stageWindow && !buildMode ? '#stage-window-close' : construire(id),
  };
}
// La fenêtre du port, sur l'onglet `onglet` (`texte` : la ligne pour le toucher) ; null quand elle y est.
const ouvrirPort = (onglet, texte) => {
  if (stageWindow !== 'comptoir') return { texte: menuOpen ? 'Touche ⚓ le port.' : 'Ouvre le menu (la flèche).', cible: menu('comptoir') };
  if (comptoirTab !== onglet) return { texte, cible: `.inv-tab[data-tab="${onglet}"]` };
  return null;
};
const persoCase = () => { const S = window.FarmStage; return S && S.persoCase ? S.persoCase() : -1; };
const compte = (icone, n, besoin) => ({ icone, n: Math.min(n, besoin), besoin });

// Chaque étape : sa ligne (courte : cinq mots au plus, la refonte des bulles, lot C ; tests/engine/bulles-courtes), sa cible (un sélecteur), ce qui brille sur la
// carte, son compteur. → { texte, cible, carte, compteur: { icone, n, besoin } }.
const UI = {
  tente: () => poser('tente', 'la tente', 'Pose la tente sur l\'herbe.', true),
  ramasser: () => {
    const C = DATA.ATELIER.CONSTRUCTION, p = countItem(state, 'pierre') < C.pierre;
    return p ? { texte: 'Ramasse les pierres qui brillent.', carte: { ramassables: 'petite_pierre' }, compteur: compte('🪨', countItem(state, 'pierre'), C.pierre) }
      : { texte: 'Ramasse le bois qui brille.', carte: { ramassables: 'morceau_bois' }, compteur: compte('🪵', countItem(state, 'bois'), C.bois) };
  },
  atelier: () => ({
    texte: buildMode === 'atelier' ? 'Pose l\'Atelier sur l\'herbe.' : buildMode ? 'Choisis l\'Atelier.' : menuOpen ? 'Touche 🔨 Construire.' : 'Ouvre le menu (la flèche).',
    cible: construire('atelier'),
  }),
  houe: () => aLAtelier(['houe'], 'la houe'),
  labour: () => {
    const L = DATA.DIDACTICIEL.LABOURS, c = compte('🟫', (state.campagne && state.campagne.compteurs.labours) || 0, L);
    return hoeMode || tenu('houe') ? { texte: 'Touche l\'herbe pour la labourer.', compteur: c } : { ...prendre('houe', 'houe'), compteur: c };
  },
  semis: () => ({
    texte: document.querySelector('#modal-root [data-action="plant"]') ? 'Choisis la carotte.' : hoeMode ? 'Range la houe (touche-la).' : 'Touche la terre pour semer.',
    cible: ETAPES_UI.semis.cible(),
  }),
  arrosoir: () => {
    if (countItem(state, 'puits_pierre') > 0 && !atelierOuvertFenetre()) return { texte: buildMode === 'puits' ? 'Pose le puits sur l\'herbe.' : 'Pose le puits : 🔨 Construire.', cible: construire('puits') };
    return aLAtelier(['puits_pierre', 'arrosoir'].filter((id) => (id === 'arrosoir' ? !aArrosoir(state) : countItem(state, 'puits_pierre') < 1)), 'le puits et l\'arrosoir');
  },
  arroser: () => ({
    texte: buildMode ? 'Range le menu Construire (✕).' : chargesArrosoir(state) > 0 ? 'Touche ta plante pour l\'arroser.' : 'Remplis l\'arrosoir au puits.',
    cible: ETAPES_UI.arroser.cible(), carte: ETAPES_UI.arroser.carte(),
  }),
  dormir: () => {
    const h = clockHours(state), soir = h >= DATA.TEMPS.HEURE_COUCHER || h < DATA.TEMPS.HEURE_LEVER;
    return soir ? { texte: 'Touche ta tente pour dormir.', carte: { blocs: ['tente'] } }
      : { texte: `Dors à la tente dès ${DATA.TEMPS.HEURE_COUCHER} h.` };
  },
  recolte: () => ({ texte: 'Ta plante mûrit : récolte-la.' }),
  place: () => poser('panneau_village', 'le panneau du village', 'Pose le panneau du village.'),
  murs: () => {
    if (countItem(state, 'mur_bois') < 1 && countItem(state, 'porte') < 1 && !buildMode) return aLAtelier(['mur_bois', 'porte'], 'murs et porte');
    return {
      texte: buildMode === 'porte' ? 'Mets la porte au mur.' : buildMode ? 'Murs tout autour, une porte.' : menuOpen ? 'Touche 🔨 Construire.' : 'Ouvre le menu (la flèche).',
      cible: buildMode ? null : menu('atelier'),
    };
  },
  lit: () => {
    if (countItem(state, 'paillasse') > 0 || buildMode) return poser('paillasse', 'la paillasse', 'Pose la paillasse dedans.');
    if (countItem(state, 'fibre') >= 2) return aLAtelier(['paillasse'], 'la paillasse');
    if (!hasTool(state, 'faux')) return aLAtelier(['faux'], 'la faux');
    const c = compte('🌾', countItem(state, 'fibre'), 2);
    return tenu('faux') ? { texte: 'Fauche l\'herbe haute.', compteur: c } : { ...prendre('faux', 'faux'), compteur: c };
  },
  maison: () => poser('boite_aux_lettres', 'la boîte aux lettres', 'Pose-la dehors, contre la porte.'),
  villageois: () => {
    const refus = arriveeRefus(state), [h0, h1] = heuresArrivee();
    // (la raison du refus, sa première proposition : « Il faut une maison libre. »)
    return { texte: refus ? `${refus.split(/ [:(]/)[0].replace(/[.…]$/, '')}.` : `Il arrive entre ${h0} et ${h1} h.` };
  },
  comptoir: () => poser('comptoir_port', 'le port', 'Pose-le sur la rive.'),
  vendre: () => {
    if (!marcheOuvert(state)) return { texte: `Le port ouvre au niveau ${unlockLevel('marche')}.` };
    if (!portDansSesHeures(state)) return { texte: `Port ouvert ${heuresPort()}.` };
    if (distanceAuComptoir(state, persoCase()) > PORT.PORTEE && stageWindow !== 'comptoir') return { texte: 'Touche le comptoir.' };
    // (l'île : le port achète directement ce qu'on a ; un appui sur un objet, puis combien)
    return ouvrirPort('vendre', 'Touche 💰 Vendre.') || { texte: 'Choisis quoi, puis combien.', cible: visibleSel('.port-modal [data-action="port-vendre"]') || visibleSel('[data-action="port-fiche"][data-mode="vendre"]') };
  },
  tache: () => ({
    texte: visibleSel('[data-action="villageois-attribuer"]') ? 'Choisis sa tâche.' : visibleSel('#villageois-tache') ? 'Touche « Tâche ».'
      : visibleSel('[data-action="villageois-fiche"]') || menuOpen ? 'Touche 🏝️ : ton villageois.' : 'Ouvre le menu (la flèche).',
    // (les villageois sont au menu latéral : d'abord sa languette)
    cible: visibleSel('[data-action="villageois-attribuer"]') || visibleSel('#villageois-tache') || visibleSel('[data-action="villageois-fiche"]')
      || (menuOpen ? '#bottom-nav [data-action="villageois-liste"]' : '#side-tab'),
  }),
};

// L'étape montrée, ou null (rien à montrer : fini, l'accueil, une scène…).
function etapeMontree() {
  if (!state || !affichable()) return null;
  return etapeIle(state);
}
// (une étape sans bulle écrite montre sa ligne des données : rien ne casse la page)
function bulleDe(e) {
  if (!e) return null;
  const b = (UI[e.id] && UI[e.id]()) || {};
  return { texte: b.texte || e.ligne, cible: b.cible || null, carte: b.carte || null, compteur: b.compteur || null };
}

// Pour la carte (modèle.surbrillance, js/ui/stage.js) : ce que la scène fait briller, ou null.
export function surbrillanceIle() {
  const b = bulleDe(etapeMontree());
  return b ? b.carte : null;
}

// Le didacticiel de l'île se montre-t-il ? (le carnet des objectifs du jour se tait pendant ce temps)
export function didacticielIleMontre() {
  return !!(state && etapeIle(state));
}

let anneau = null;
export function renderDidacticielIle() {
  const root = document.getElementById('ile-guide-root');
  if (!root) return;
  if (state && etapeIle(state)) {
    const faites = majDidacticielIle(state);
    if (faites.length) {
      persistState();
      son('reussite');
      const c = faites.map(chapitreFiniPar).filter(Boolean).pop();
      if (!etapeIle(state)) notify('🏝️ L\'île est à toi : les objectifs du jour prennent le relais.', { kind: 'succes' });
      else if (c) notify(`${c.icone} Chapitre ${c.n} fini : ${c.titre}.`, { kind: 'succes' });
    }
  }
  const e = etapeMontree(), b = bulleDe(e);
  const el = b && b.cible ? element(b.cible) : null;
  if (anneau && anneau !== el) anneau.classList.remove('didac-ring');
  if (el && el !== anneau) el.classList.add('didac-ring');
  anneau = el;
  document.body.classList.toggle('didacticiel-ile', !!e);
  if (!e) { morph(root, ''); return; }
  // la flèche : au-dessus de ce qu'il faut toucher (en dessous s'il est en haut de l'écran)
  let fleche = '';
  if (el) {
    const r = el.getBoundingClientRect(), bas = r.top < 70, x = Math.round(r.left + r.width / 2), y = Math.round(bas ? r.bottom + 4 : r.top - 4);
    fleche = `<span class="ile-fleche${bas ? ' vers-haut' : ''}" style="left:${x}px;top:${y}px" aria-hidden="true"></span>`;
  }
  const haut = el && el.getBoundingClientRect().top > window.innerHeight * 0.55;
  // (la refonte des bulles, lot C : l'icône, cinq mots au plus et le compte, sur la même ligne ; la phrase des données,
  // plus longue, au survol et aux lecteurs d'écran)
  const c = b.compteur ? ` <span class="ile-compte num${c0(b.compteur)}">· ${b.compteur.icone === e.icone ? '' : `${b.compteur.icone} `}${b.compteur.n}/${b.compteur.besoin}</span>` : '';
  const complet = e.ligne && e.ligne !== b.texte ? `<span class="visually-hidden"> ${escapeHtml(e.ligne)}</span>` : '';
  morph(root, `${fleche}<section class="didac-bulle ile-bulle${haut ? ' haut' : ''}" aria-live="polite" aria-label="Didacticiel de l'île">
      <p class="ile-ligne" title="${escapeHtml(e.ligne || '')}"><span class="ile-icone" aria-hidden="true">${e.icone}</span> ${escapeHtml(b.texte)}${c}${complet}</p>
      <div class="ile-pied">
        <span class="ile-rang muted" title="Chapitre ${e.chapitre.n} sur ${e.chapitre.total}, étape ${e.n} sur ${e.total}">${e.chapitre.icone} ${escapeHtml(e.chapitre.titre)} · <span class="num">${e.n} / ${e.total}</span></span>
        <button type="button" class="ile-passer" data-action="ile-passer" title="Passer cette étape">Passer ›</button>
        <button type="button" class="ile-arreter" data-action="ile-arreter" title="Arrêter le didacticiel" aria-label="Arrêter le didacticiel">✕</button>
      </div>
    </section>`);
}
const c0 = (k) => (k.n >= k.besoin ? ' ok' : '');

registerActions({
  'ile-passer': () => { if (passerEtapeIle(state).ok) { persistState(); refresh(); } },
  'ile-arreter': () => { if (passerDidacticielIle(state).ok) { persistState(); refresh(); } },
});
