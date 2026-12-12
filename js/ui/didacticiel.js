// didacticiel.js — les guides des étapes : ce que la bulle dit et montre pour une tâche (ramasser, poser l'Atelier,
// fabriquer un outil, labourer, semer, arroser…). Le didacticiel de l'île (js/ui/didacticiel-ile.js) et les objectifs
// du jour (js/ui/objectifs.js : « Montre-moi ») s'en servent : ETAPES_UI (le texte, HTML sûr : rien de ce que tape le
// joueur ; la cible, un sélecteur de la page ; la carte, la surbrillance de la scène), et les aides pour viser une
// entrée du menu, une recette de l'Atelier, un bloc du menu Construire, un outil de la roue.
//
// (Le didacticiel d'avant, sur la ferme générée, avec son abri et le grand monde, est retiré : docs/jeu.md § 10.1.)

import { countItem } from '../engine/inventory.js';
import { craftStatus } from '../engine/atelier.js';
import { cibleRecette } from './atelier.js';
import { cibleBloc } from './chantier.js';
import { chargesArrosoir, aArrosoir } from '../engine/arrosoir.js';
import { unlockLevel } from '../engine/levels.js';
import { marcheOuvert } from '../engine/devices.js';
import { buildMode, arrosoirMode, hoeMode, scytheMode, state } from './store.js';
import { menuOpen, stageWindow } from './stage-windows.js';
import { roueOuverte } from './outils.js';
import { stageUsable } from './stage.js';
import { setupPending } from '../engine/depart.js';
import { consentBannerPending, consentBannerShown, storyOpen } from './calme.js';

export const fabricable = (id) => craftStatus(state, id).ok;
export const atelierOuvertFenetre = () => stageWindow === 'atelier';
export const tenu = (outil) => !!document.querySelector(`.roue-centre[data-outil="${outil}"]`);

// La première recette de `ids` qu'on peut fabriquer maintenant, sinon la première de la liste.
function recette(ids) {
  return ids.find(fabricable) || ids[0];
}

// L'entrée `tab` du menu latéral (d'abord la flèche, s'il est fermé).
export const menu = (tab) => (menuOpen ? `.nav-btn[data-tab="${tab}"]` : '#side-tab');

// Le menu Construire, ouvert sur le bloc `sorte` : d'abord l'entrée 🔨 du menu, puis la case du
// bloc ; null quand il est en main (on touche alors la carte).
export function construire(sorte) {
  if (!buildMode) return menu('atelier');
  return buildMode === sorte ? null : cibleBloc(sorte);
}

// Un outil de la roue des outils : d'abord fermer la fenêtre ouverte (la roue ne se montre pas
// sous une fenêtre), puis le rond si la roue est fermée, puis la case de l'outil.
export const outil = (id) => (tenu(id) ? null : stageWindow ? '#stage-window-close' : roueOuverte ? `.roue-case[data-choix="${id}"]` : '.roue-centre');

// Ce qu'il faut dire pour prendre un outil (`nom` : son nom, en HTML) dans la roue des outils.
export function prendreOutil(nom) {
  if (stageWindow === 'atelier') return 'Ferme la fenêtre de l\'<b>Atelier</b> (✕) pour retrouver tes outils.';
  if (stageWindow) return 'Ferme cette fenêtre (✕) pour retrouver tes outils.';
  if (!roueOuverte) return 'Touche <b>deux fois</b> le rond en bas à droite de l\'écran pour ouvrir la roue des outils.';
  return `Prends la ${nom} dans la roue des outils.`;
}

// Une recette de l'Atelier : sa fenêtre ouverte, son onglet, sa case (ou celle de son groupe),
// le bouton Fabriquer ; sinon l'Atelier de la carte.
export function fabriquer(ids) {
  if (buildMode) return { cible: '.build-bar-close' };
  if (!atelierOuvertFenetre()) return { carte: { blocs: ['atelier'] } };
  const id = recette(ids);
  const c = cibleRecette(id);
  if (c) return { cible: c };
  return { cible: fabricable(id) ? `[data-action="atelier-fabriquer"][data-recette="${id}"]` : null };
}
// (pour une étape : sa cible et sa surbrillance, d'après la liste de recettes `ids()`)
const fabrique = (ids) => ({ cible: () => fabriquer(ids()).cible || null, carte: () => fabriquer(ids()).carte || null });

// La carte de l'île est-elle ouverte (js/ui/carte-monde.js : une fenêtre par-dessus) ?
export const carteOuverte = () => !!document.querySelector('#modal-root .carte-monde');
// L'entrée 🧭 du menu (d'abord la flèche, s'il est fermé).
export const menuCarte = () => (menuOpen ? '.nav-btn[data-action="carte-monde-open"]' : '#side-tab');
// Le premier élément visible de `sel`, ou null (pour une cible qui peut manquer).
export const visibleSel = (sel) => (element(sel) ? sel : null);

// Les guides : leur texte, ce qu'ils montrent ({ cible: sélecteur, carte: surbrillance de la scène }).
export const ETAPES_UI = {
  pierres: { texte: () => 'Pour <b>ramasser</b>, touche simplement l\'objet : ton personnage va le chercher. Commence par les <b>petites pierres</b> (elles brillent sur la carte) : il en faut pour l\'Atelier.', carte: () => ({ ramassables: 'petite_pierre' }) },
  bois: { texte: () => 'Parfait ! Maintenant, ramasse des <b>morceaux de bois</b>.', carte: () => ({ ramassables: 'morceau_bois' }) },
  atelier: {
    texte: () => (buildMode === 'atelier' ? 'Touche une case d\'herbe libre de la carte pour y <b>poser l\'Atelier</b>.' : buildMode ? 'Choisis l\'<b>Atelier</b> dans le menu Construire.' : menuOpen ? 'Touche 🔨 <b>Construire</b>.' : 'Tu as de quoi bâtir ton <b>Atelier</b> ! Ouvre le menu sur le côté (la flèche).'),
    cible: () => construire('atelier'),
  },
  faux: { texte: () => (atelierOuvertFenetre() ? (fabricable('faux') ? 'Fabrique ta première <b>faux</b> : elle coupe l\'herbe haute.' : 'Il te faut de quoi fabriquer la <b>faux</b> : ramasse encore du bois et des pierres.') : 'Ton premier outil sera une <b>faux</b> : touche l\'Atelier.'), ...fabrique(() => ['faux']) },
  fibres: { texte: () => (tenu('faux') || scytheMode ? 'Touche les touffes d\'<b>herbe haute</b> pour les faucher, puis marche sur les <b>fibres</b> tombées pour les ramasser.' : prendreOutil('<b>faux</b>')), cible: () => outil('faux') },
  outils: { texte: () => (atelierOuvertFenetre() ? 'Fabrique la <b>hache</b> (pour le bois des arbres) et la <b>pioche</b> (pour les rochers).' : 'À l\'Atelier, fabrique maintenant la <b>hache</b> et la <b>pioche</b>. Il te faut du bois, des pierres et des fibres.'), ...fabrique(() => ['hache', 'pioche']) },
  houe: { texte: () => (atelierOuvertFenetre() ? 'Fabrique la <b>houe</b> : elle change l\'herbe en terre à cultiver.' : 'Place au potager : fabrique une <b>houe</b> à l\'Atelier.'), ...fabrique(() => ['houe']) },
  labour: { texte: () => (hoeMode || tenu('houe') ? 'Touche des cases d\'herbe pour les <b>labourer</b>.' : prendreOutil('<b>houe</b>')), cible: () => (hoeMode ? null : outil('houe')) },
  semis: { texte: () => (document.querySelector('#modal-root [data-action="plant"]') ? 'Choisis la <b>carotte</b>.' : hoeMode ? 'Range la houe (touche-la), puis touche une terre labourée pour <b>semer</b>.' : 'Touche une terre labourée pour y <b>semer</b> tes graines.'), cible: () => (document.querySelector('#modal-root [data-action="plant"]') ? '#modal-root [data-action="plant"]' : hoeMode ? outil('houe') || '.tool-slot[data-outil="houe"]' : null) },
  puits: {
    texte: () => (countItem(state, 'puits_pierre') > 0 ? (buildMode === 'puits' ? 'Touche une case d\'herbe pour poser le <b>puits</b>.' : 'Pose le <b>puits</b> dehors : 🔨 Construire.') : atelierOuvertFenetre() ? 'Fabrique le <b>puits</b> et un <b>arrosoir</b> : pour arroser, tu y rempliras l\'arrosoir.' : 'Tes graines ont besoin d\'eau : fabrique un <b>puits</b> et un <b>arrosoir</b> à l\'Atelier.'),
    ...puits(),
  },
  arroser: {
    texte: () => (buildMode ? 'Le puits est posé ! Ferme d\'abord la fenêtre <b>Construire</b> (✕) : tu pourras alors toucher le puits.'
      : chargesArrosoir(state) <= 0 ? 'Touche le <b>puits</b> pour remplir ton arrosoir.'
        : !arrosoirMode ? 'Prends l\'<b>arrosoir</b> : touche la roue des outils, en bas à droite, puis l\'arrosoir.'
          : 'Touche ta plante pour l\'<b>arroser</b> avec l\'arrosoir.'),
    cible: () => (buildMode ? '.build-bar-close' : chargesArrosoir(state) > 0 && !arrosoirMode ? (roueOuverte ? '.roue-case[data-choix="arrosoir"]' : '.roue-centre') : null),
    carte: () => (buildMode || chargesArrosoir(state) > 0 ? null : { blocs: ['puits'] }),
  },
  recolte_monde: {
    texte: () => (tenu('hache') || tenu('pioche') ? 'Touche un <b>arbre</b> pour le couper ou un <b>rocher</b> pour le casser. Ce que tu prends repousse quelques jours plus tard.'
      : stageWindow ? prendreOutil('<b>hache</b>')
      : 'Dehors, tout se récolte avec les gestes de la ferme : coupe un <b>arbre</b> à la hache, casse un <b>rocher</b> à la pioche, ou ramasse à la main des <b>mûres</b>, des champignons, des galets… (touche-les).'),
    cible: () => (tenu('hache') || tenu('pioche') ? null : outil('hache')),
  },
  caleche: {
    texte: () => (marcheOuvert(state) ? 'Le <b>port</b>, au bout du chemin, achète ce que tu produis : va y <b>vendre</b> quelque chose (une récolte, du bois, des mûres…), ou passe cette étape.'
      : `Le <b>port</b>, au bout du chemin, commercera avec toi dès le niveau ${unlockLevel('marche')} : passe cette étape en attendant.`),
  },
};

// Le puits et l'arrosoir : les fabriquer, puis poser le puits.
function puits() {
  const aFaire = () => {
    const ids = [];
    if (countItem(state, 'puits_pierre') < 1) ids.push('puits_pierre');
    if (!aArrosoir(state)) ids.push('arrosoir');
    return ids;
  };
  const poser = () => countItem(state, 'puits_pierre') > 0 && (aArrosoir(state) || !fabricable('arrosoir'));
  return {
    cible: () => (poser() && !atelierOuvertFenetre() ? construire('puits') : aFaire().length ? fabriquer(aFaire()).cible || null : construire('puits')),
    carte: () => (poser() ? null : aFaire().length ? fabriquer(aFaire()).carte || null : null),
  };
}

// La cible `sel` : son élément visible, ou null.
export function element(sel) {
  if (!sel) return null;
  const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length > 0);
  return el || null;
}

// Une bulle d'aide peut-elle se montrer ? (la carte est là, ni l'accueil, ni le récit, ni le consentement ;
// le didacticiel de l'île, js/ui/didacticiel-ile.js, et « Montre-moi » des objectifs du jour, js/ui/objectifs.js)
export function affichable() {
  if (!state || !stageUsable() || setupPending(state) || storyOpen()) return false;
  if (consentBannerShown() || consentBannerPending()) return false;
  return !document.querySelector('#modal-root .story-modal, #modal-root .setup-modal');
}
