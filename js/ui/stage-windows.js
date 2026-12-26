import { puitsPose } from '../engine/arrosoir.js';
import { gemmesHtml } from './gemmes-solde.js';
import { DATA } from '../engine/catalog.js';
import { brume as brumeMeteo, pleut } from '../engine/meteo.js';
import { demandesBouton } from './demandes.js';
import { isOwned, marcheFerme, starterOf } from '../engine/devices.js';
import { houseRepaired, mainCharacter } from '../engine/depart.js';
import { familyNameHtml } from './depart.js';
import { nightActive } from '../engine/clock.js';
import { asleep, heureDeDormir, PAS_LE_JOUR } from '../engine/night.js';

import { cowCount, sheepCount } from '../engine/animals.js';
import { isUnlocked } from '../engine/campaign.js';
import { levelProgress, levelReached, unlockLevel } from '../engine/levels.js';
import { tableauGestes } from '../engine/ile/gestes.js';
import { gestesEnMain } from './energie.js';
import { notificationCount } from '../engine/alerts.js';
import { formatCoins, formatDay, formatNumber, weekdayShort } from '../engine/format.js';
import { dayOfMonth, monthName, moonPhase } from '../engine/lune.js';
import { renderCalendrier } from './calendrier.js';
import { renderLunette } from './lunette.js';
import {
  activeTab, buildMode, coucher, ecranFerme, FERME_LINKS, NAV_TABS, setActiveTab, setBuildMode, setComptoirTab, setCoucher, setEcranFerme, state, tabAvailable, TABS, testMode, testOpen,
} from './store.js';
import { telView } from './consent.js';
import { notify } from './toasts.js';
import { actionSleep } from './game-actions.js';
import { pxText } from './pixel-art.js';
import { averageHappiness } from '../engine/bonheur.js';
import { morph, morphSlots, refresh, setLastRenderAt } from './render.js';
import { heureDuJour, setStagePan, STAGE_LIEUX, stageActive, stageUsable } from './stage.js';
import {
  backToFerme, renderDeviceFenetre, renderDeviceScreen, renderEauFenetre, renderEnergieFenetre, renderFerme,
  renderInstallationsMaison, renderPotager,
} from './ferme.js';
import { renderPaturage, renderPoulailler, renderSilo } from './elevage.js';
import { renderFridgeCard, renderSerre, renderVerger } from './serre-verger-frigo.js';
import { renderAteliers, renderMoulin, renderRecettes, renderStationFenetre } from './cuisine.js';
import { membrePortraitHtml, persoHtml, renderFamille } from './famille.js';
import { ARMOIRES, nouvelEssayage, renderArmoire } from './armoire.js';
import { ouvrirBibliotheque, renderBibliotheque } from './bibliotheque.js';
import { bibliothequePosee } from '../engine/bibliotheque.js';
import { renderEchecs, reprendreEchecs } from './echecs.js';
import { renderBillard, reprendreBillard } from './billard.js';
import { ouvrirInstrument, renderGuitare, renderPiano } from './musique.js';
import { ouvrirArdoise, renderArdoise } from './ardoise.js';
import { ardoisePosee, billardPose, echiquierPose, instrumentPose } from '../engine/jeux.js';
import { boiteJeuxPosee } from '../engine/minijeux/index.js';
import { ouvrirMinijeux, renderMinijeux } from './minijeux.js';
import { renderNotifications } from './notifications.js';
import { inventoryTabsHtml, renderInventaire, subtabsHtml } from './inventaire.js';
import { fermerSac, sacBarHtml } from './sac.js';
import { renderCoffre } from './coffre.js';
import { ouvrirGestionnaire, renderGestionnaire } from './gestionnaire.js';
import { sortePosee } from '../engine/etage.js';
import { renderAtelier } from './atelier.js';
import { atelierConstruit } from '../engine/atelier.js';
import { couchages } from '../engine/blocs.js';
import { farmTerrain } from '../engine/terrain.js';
import { comptoirTabAOuvrir } from './comptoir.js';
import { portTabsHtml, renderPort } from './port.js';
import { chroniqueBouton } from './chronique.js';
import { objectifsBouton } from './objectifs.js';
import { familleBouton } from './famille-bateau.js';
import { amisBouton, amisNouveaux } from './amis.js';
import { nombreVillageois } from '../engine/villageois.js';
import { ongletsIle, corpsIle, ouvrirOngletIle } from './chapitres.js';
import { renderBoite } from './boite.js';
import { carteCuisineVillage, carteGardeManger } from './garde-manger.js';
import { renderTonnelets } from './tonnelet.js';
import { renderCommun } from './commun.js';
import { cadreCommerce, commerceFenetreOk, renderCommerce, titreCommerce } from './commerce.js';
import { caseCommun } from '../engine/bourse.js';
import { tonneletsPoses } from '../engine/tonnelets.js';
import { renderComposts } from './compost.js';
import { renderArrosage } from './arrosage.js';
import { compostsPoses } from '../engine/compost.js';
import { renderFrigoFenetre } from './frigo.js';
import { boitePosee } from '../engine/repas.js';

import { registerActions } from './actions.js';
import { roueOuverte, toolBarHtml } from './outils.js';
import { rememberFocus } from './modal.js';
import { plural } from './common.js';
import { son } from './son.js';
import { renderPlaceIle } from './place-ile.js';
import { renderEcole } from './ecole.js';
import { renderBanque } from './banque.js';
import { renderRestaurant } from './restaurant.js';
import { ongletsMairie, renderMairie } from './mairie.js';

/* ---------- Fenêtres de la carte ---------- */

// Un appui sur un bâtiment ou sur son étiquette ouvre une fenêtre dont le contenu est celui
// des sections de la Ferme, redessiné à chaque rendu : les boutons y fonctionnent comme
// dans la liste classique. Les fenêtres de #modal-root s'affichent par-dessus.
export let stageWindow = null; // null, 'maison', 'etable', 'poulailler', 'serre', 'moulin', 'verger', 'zone' ou 'chapitres'
export function setStageWindow(value) {
  stageWindow = value;
  return value;
}
export let stageReturn = null; // fenêtre à rouvrir en revenant d'un écran de détail (panneaux, batteries)
export function setStageReturn(value) {
  stageReturn = value;
  return value;
}
// Intérieur affiché à la place de la carte : toujours null depuis que la ferme du grand-père (sa
// maison, sa Serre) n'existe plus ; gardé pour la scène, qui sait encore en afficher un.
export let stageInterior = null;
export function setStageInterior(value) {
  stageInterior = value;
  return value;
}

export function leaveInterior() {
  if (!stageInterior) return;
  stageInterior = null;
  setCoucher(false); // sortir de la maison : il ne va plus se coucher (s'il dort déjà, il continue)
  stageWindow = null;
  stageReturn = null;
  setLastRenderAt(0);
  refresh();
}

let stageWindowShown = null; // dernière fenêtre dessinée (avec son onglet) : pour remonter en haut au changement
let windowFocusBack = null; // rend le focus à ce qui a ouvert la fenêtre (voir rememberFocus)
let maisonTab = 'recettes'; // onglet de la fenêtre Maison
let maisonTabChoisi = 'recettes'; // FLU-03 : le dernier onglet que le joueur a choisi
export function setMaisonTab(value) {
  maisonTab = value;
  return value;
}

// FLU-03 : la Maison s'ouvre là où il y a à faire : les Installations (leur propre fenêtre,
// aussi au menu latéral) tant que la maison est à réparer ou que le panneau manque, ou tant que la Maison n'a aucun onglet ; sinon le dernier onglet choisi.
function maisonOuInstallations() {
  return !houseRepaired(state) || !MAISON_TABS.some((t) => t.ok()) ? 'installations' : 'maison';
}
let ancreVoulue = null; // id de l'élément à amener en haut au prochain rendu (calendrier, eau…)
export function setAncreVoulue(value) {
  ancreVoulue = value;
  return value;
}

export const MAISON_TABS = [
  // FLU-04 : `court` s'affiche sur l'onglet, `label` reste le nom complet (infobulle, lecteurs d'écran)
  { id: 'recettes', label: 'Livre de recette', court: 'Recettes', icon: '📖', ok: () => tabAvailable('recettes'), corps: () => renderRecettes() },
];

// La Famille n'est plus un onglet de la Maison : elle a sa fenêtre (carte du joueur). Une ancienne cible
// « Maison › Famille » (notification sauvegardée) y mène aussi.
function lieuFamille(fenetre, onglet) {
  if (fenetre !== 'maison') return fenetre;
  if (onglet === 'famille') return onglet;
  // les Installations ont quitté la Maison (onglet « batiments » des anciennes cibles)
  if (onglet === 'batiments') return 'installations';
  if (onglet) return MAISON_TABS.some((t) => t.id === onglet && t.ok()) ? 'maison' : 'installations';
  return maisonOuInstallations();
}

function maisonCurrentTab() {
  const tabs = MAISON_TABS.filter((t) => t.ok());
  return tabs.find((t) => t.id === maisonTab) || tabs[0];
}

// Fenêtre « Installations » (autrefois onglet « batiments » de la Maison) : ce qui n'a pas
// de dessin sur la carte : ateliers (Four, Cuisine, Presse), énergie et eau,
// Silo. L'ancre de l'eau sert à l'indicateur 💧 du bandeau.
function renderBatiments() {
  return `${renderAteliers()}<div id="bat-eau" class="ancre">${renderInstallationsMaison()}</div>${isUnlocked(state, 'silo') ? renderSilo() : ''}`;
}

// Fiche 7c : les animaux ne s'achètent plus (le Marché est devenu la calèche) : ils s'attirent à
// l'Atelier (Élevage), la recette dit ce qu'il faut. (Les arbres, eux, se plantent au Verger.)
function lienAtelierAnimaux(texte) {
  return `<p class="hint">🔨 ${texte}</p>`;
}

export function renderAchatPoules() {
  const R = DATA.ATELIER.RECETTES.nid_poule;
  return state.poulailler.construit ? lienAtelierAnimaux(`Une poule de plus ? Un nid garni (${besoinTexte(R.entrees)}) à l'Atelier, onglet Élevage : une poule du pays vient s'y installer.`) : '';
}

export function renderAchatTroupeau() {
  const R = DATA.ATELIER.RECETTES;
  return state.paturage.construit ? lienAtelierAnimaux(`Un mouton ou une vache de plus ? Une pierre à sel et du foin, à l'Atelier, onglet Élevage (${besoinTexte(R.sel_mouton.entrees)} pour un mouton, ${besoinTexte(R.sel_vache.entrees)} pour une vache).`) : '';
}

// « 4 🪨, 6 🪹 » : ce que prend une recette.
function besoinTexte(entrees) {
  return Object.entries(entrees).map(([item, n]) => `${n} ${DATA.OBJETS[item].icone}`).join(', ');
}


// Une partie peut avoir des animaux avant que le chapitre n'ouvre leur logement (mode
// test, sauvegarde modifiée) : l'Étable et ses sections existent alors quand même, pour
// qu'aucun animal ne soit caché (et qu'aucune alerte ne parle d'animaux invisibles).
// Tant que le niveau d'un bâtiment n'est pas atteint, sa fenêtre dit seulement à quel niveau on
// pourra le bâtir (en blocs, sur la terre sauvage).
// fenêtre → élément débloqué par un niveau (DATA.NIVEAUX.liste).
export const LOCKED_BUILDINGS = { etable: 'paturage', poulailler: 'poulailler', moulin: 'moulin', serre: 'serre', silo: 'silo' };

// La fenêtre `id` est-elle celle d'un bâtiment encore verrouillé (montré, mais pas encore à bâtir) ?
export function windowLocked(id) {
  const w = STAGE_WINDOWS[id];
  return !!(w && LOCKED_BUILDINGS[id] && !w.ok());
}

function lockedBody(id) {
  const el = LOCKED_BUILDINGS[id];
  const def = DATA.NIVEAUX.ELEMENTS[el] || {};
  const n = unlockLevel(el);
  return `
    <div class="card locked-building">
      <span class="card-title"><span>🔒 ${STAGE_WINDOWS[id].nom}</span><span class="chip">🔒 niveau ${n}</span></span>
      <span class="muted">Il se bâtit à partir du <strong>niveau ${n}</strong> (tu es au niveau ${state.progression ? state.progression.niveau : 1}).</span>
      ${def.note ? `<span class="muted">Une fois bâti : ${def.note}.</span>` : ''}
    </div>`;
}

export function coopShown() {
  return isUnlocked(state, 'poulailler') || state.poulailler.construit;
}

export function herdShown() {
  return isUnlocked(state, 'paturage') || state.paturage.construit || sheepCount(state) + cowCount(state) > 0;
}

// L'Étable loge les moutons et les vaches ; le Poulailler, bâtiment à part sur la carte,
// loge les poules (l'ancre garde son ancien nom, `etable-poules`, que la page sans carte
// utilise aussi).
function renderEtableWindow() {
  return herdShown() ? `<div id="etable-troupeau" class="ancre">${renderPaturage()}${renderAchatTroupeau()}</div>` : '';
}

function renderPoulaillerWindow() {
  return coopShown() ? `<div id="etable-poules" class="ancre">${renderPoulailler()}${renderAchatPoules()}</div>` : '';
}

// Les onglets de la fenêtre du four : les recettes d'aliments, puis les objets (les lingots).
const FOUR_TABS = [
  { id: 'aliments', icon: '🍞', label: 'Aliments' },
  { id: 'objets', icon: '🧈', label: 'Objets' },
];
let fourTab = 'aliments';

// Fenêtres de la carte. Deux tailles seulement : pleine hauteur (`haute`) ou demi-hauteur.
// Toutes sont dans le cadre bois des cartes (`bois: false` pour s'en passer), sauf celles des blocs qui ont le leur.
//   nom      : le lieu, tel qu'il est écrit sur son étiquette ;
//   detail   : complément du titre (niveau, emplacements) ;
//   titre    : le titre écrit, s'il dépend de ce qui est montré (le nom du commerce) ; sinon l'icône et le nom ;
//   sansTitre: le premier titre du contenu répète le titre de la fenêtre, il est masqué (CSS) ;
//   onglets  : rangée d'onglets fixe, sous le titre ;
//   ok       : la fenêtre (et son bâtiment sur la carte) existe-t-elle à ce stade de la partie ?
//   cadre    : la fenêtre d'un bloc, dans la matière du bloc (le coffre, l'établi, la station d'arrosage, le
//              réfrigérateur, le four, la cuisinière, l'armoire ; css/jeu.css
//              « les fenêtres des blocs », scripts/ui/fenetres.py) : son haut, son corps qui s'allonge, son bas ; ou
//              d'un lieu du village, `lieu-<lieu>` (les commerces, la banque de graines, la mairie, l'école ;
//              « les fenêtres des lieux », scripts/ui/fenetres_lieux.py) ; une fonction s'il dépend de ce qui est montré.
export const STAGE_WINDOWS = {
  maison: {
    nom: 'Maison', icone: '🏠', ok: () => true, haute: true, sansTitre: true,
    onglets: () => subtabsHtml(MAISON_TABS.filter((t) => t.ok()), maisonCurrentTab().id, 'maison-tab'),
    corps: () => maisonCurrentTab().corps(),
  },
  // Inventaire (menu latéral) : fenêtre flottante dans le cadre bois ; en-tête : les onglets
  // en icônes seules, à la place du titre.
  inventaire: {
    nom: 'Inventaire', icone: '📦', ok: () => tabAvailable('inventaire'), bois: true, flottante: true,
    enTete: () => inventoryTabsHtml(),
    corps: () => renderInventaire(true),
  },
  // L'Atelier (un appui sur l'Atelier posé sur la carte, la ferme générée seulement :
  // js/ui/atelier.js) : fenêtre flottante sur un plateau d'établi (son cadre) ; dedans, le
  // menu des recettes, comme celui de Construire (onglets intercalaires, cases, bulles).
  atelier: {
    nom: 'Atelier', icone: '🔨', ok: () => true, flottante: true, cadre: 'etabli', sansTitre: true,
    detail: () => (atelierConstruit(state) ? `niveau ${state.atelier.niveau}` : ''),
    corps: () => renderAtelier(),
  },
  // La calèche (menu latéral ; fiche 7c, js/ui/caleche.js) : fenêtre flottante comme l'Inventaire ;
  // en-tête : les onglets en icônes seules et le « ? » de l'onglet ouvert. Le chantier « l'île à bâtir »
  // allumé (fiche I1b), c'est la fenêtre du port (js/ui/port.js) : la calèche ne commerce plus.
  comptoir: {
    get nom() { return DATA.PORT.NOM; },
    get icone() { return DATA.PORT.ICONE; },
    ok: () => tabAvailable('comptoir'), bois: true, flottante: true,
    enTete: () => portTabsHtml(),
    corps: () => renderPort(true),
  },
  // Notifications (menu latéral) : fenêtre flottante dans le cadre bois, comme l'Inventaire.
  notifications: {
    nom: 'Notifications', icone: '✉️', ok: () => true, flottante: true,
    corps: () => renderNotifications(true),
  },
  // Énergie (un appui sur les panneaux solaires du toit) et Eau (sur le puits) : dès qu'ils sont posés.
  // (l'île : la place du village, un appui sur son panneau ; js/ui/place-ile.js)
  place: {
    nom: 'La place du village', icone: '🪧', ok: () => true, flottante: true, cadre: 'lieu-place',
    corps: () => renderPlaceIle(),
  },
  // (l'île : la mairie, un appui sur son tableau en liège ; js/ui/mairie.js)
  // L'école et le restaurant (un appui sur le tableau noir ; sur un comptoir hors des commerces ouverts, stage.js)
  ecole: { nom: "L'école", icone: '🏫', ok: () => true, flottante: true, cadre: 'lieu-ecole', corps: () => renderEcole() },
  restaurant: { nom: 'Le restaurant', icone: '🍲', ok: () => true, flottante: true, cadre: 'lieu-restaurant', corps: () => renderRestaurant() },
  // (la banque de graines : un appui sur son grainetier ; js/ui/banque.js)
  banque: { nom: 'La banque de graines', icone: '🌱', ok: () => true, flottante: true, cadre: 'lieu-banque', corps: () => renderBanque() },
  mairie: {
    nom: 'La mairie', icone: '🏛️', ok: () => true, flottante: true, cadre: 'lieu-mairie',
    onglets: () => ongletsMairie(),
    corps: () => renderMairie(),
  },
  energie: {
    nom: 'Énergie', icone: '⚡', ok: () => isOwned(starterOf(state, 'panneau')), bois: true,
    corps: () => renderEnergieFenetre(),
  },
  // Panneaux solaires et batteries : un appui sur leur carte de la fenêtre Énergie ;
  // interrupteur et amélioration.
  panneaux: {
    nom: 'Production d\'énergie', icone: '☀️', ok: () => isOwned(starterOf(state, 'panneau')), bois: true,
    corps: () => renderDeviceFenetre('panneaux'),
  },
  batteries: {
    nom: 'Stockage d\'énergie', icone: '🔋', ok: () => isOwned(starterOf(state, 'batterie')), bois: true,
    corps: () => renderDeviceFenetre('batteries'),
  },
  eau: {
    nom: 'Eau', icone: '💧', ok: () => puitsPose(state), bois: true,
    corps: () => renderEauFenetre(),
  },
  // La boîte à nourriture posée dans le foyer : ce qu'elle contient, la remplir.
  boite: {
    // (fiche I3e : sur l'île, la boîte rendue commune au village sert encore, le réfrigérateur acheté ; sa carte en tête)
    nom: 'Boîte à nourriture', icone: '🧺', ok: () => boitePosee(state), bois: true,
    corps: () => renderBoite(carteGardeManger('boite')),
  },
  // Le coffre de la maison (un appui sur lui ; le sac et le coffre, F21) : déposer, reprendre, envoyer au frigo, à la boîte.
  coffre: {
    nom: 'Coffre', icone: '🧰', ok: () => sortePosee(state, 'coffre') || sortePosee(state, 'coffre_construction'), flottante: true, cadre: 'coffre',
    corps: () => renderCoffre(),
  },
  // L'armoire (un appui sur l'une des trois armoires posées ; js/ui/armoire.js) : la garde-robe du personnage
  // principal, un miroir et les choix de sa tenue.
  armoire: {
    nom: 'Armoire', icone: DATA.OBJETS.meuble_armoire_chene.icone, ok: () => ARMOIRES.some((b) => sortePosee(state, b)), flottante: true, cadre: 'armoire',
    corps: () => renderArmoire(),
  },
  // La bibliothèque (un appui sur une bibliothèque posée ; js/ui/bibliotheque.js) : ses étagères, un livre par
  // catégorie de l'encyclopédie ; l'ouvrir y range les livres du sac.
  bibliotheque: {
    nom: 'Bibliothèque', icone: DATA.OBJETS.meuble_bibliotheque.icone, ok: () => bibliothequePosee(state), flottante: true, cadre: 'bibliotheque',
    corps: () => renderBibliotheque(),
  },
  // Les échecs (un appui sur une table d'échecs posée ; js/ui/echecs.js) : le coffret ouvert, une partie contre un
  // villageois.
  echecs: {
    nom: 'Échecs', icone: DATA.OBJETS.meuble_table_echecs.icone, ok: () => echiquierPose(state), flottante: true, cadre: 'echecs',
    corps: () => renderEchecs(),
  },
  // Le billard (un appui sur un billard posé ; js/ui/billard.js) : le billard du café, une partie de 8 contre un
  // villageois.
  billard: {
    nom: 'Billard du café', icone: DATA.OBJETS.meuble_billard.icone, ok: () => billardPose(state), flottante: true, cadre: 'billard',
    corps: () => renderBillard(),
  },
  // L'ardoise des scores (un appui sur elle, accrochée au mur ; js/ui/ardoise.js) : le classement des échecs et du
  // billard (toi, les villageois, les joueurs en ligne).
  ardoise: {
    nom: 'Ardoise des scores', icone: DATA.OBJETS.meuble_ardoise_scores.icone, ok: () => ardoisePosee(state), flottante: true, cadre: 'ardoise',
    corps: () => renderArdoise(),
  },
  // La boîte de jeux (un appui sur elle ; js/ui/minijeux.js) : les mini-jeux, seul ou à plusieurs sur l'île en ligne.
  minijeux: {
    nom: 'Boîte de jeux', icone: DATA.OBJETS.meuble_boite_jeux.icone, ok: () => boiteJeuxPosee(state), flottante: true, cadre: 'echecs',
    corps: () => renderMinijeux(),
  },
  // La Pêche au trésor (au port : le bouton de sa fenêtre ; js/ui/minijeux.js) : seul ou à plusieurs sur l'île en ligne.
  peche: {
    nom: 'Pêche au trésor', icone: '🎣', ok: () => tabAvailable('comptoir'), flottante: true, cadre: 'echecs',
    corps: () => renderMinijeux('port'),
  },
  // La lunette astronomique (un appui sur elle, posée dehors ; js/ui/lunette.js) : le ciel de la nuit dans la lunette.
  lunette: {
    nom: 'Lunette astronomique', icone: DATA.OBJETS.lunette_astro.icone, ok: () => sortePosee(state, 'lunette_astro'), flottante: true,
    corps: () => renderLunette(),
  },
  // La guitare et le piano (un appui sur une guitare, sur le piano droit ; js/ui/musique.js) : le jeu libre et les
  // morceaux en rythme.
  guitare: {
    nom: 'Guitare', icone: DATA.OBJETS.meuble_guitare.icone, ok: () => instrumentPose(state, 'guitare'), flottante: true, cadre: 'guitare',
    corps: () => renderGuitare(),
  },
  piano: {
    nom: 'Le piano mécanique', icone: DATA.OBJETS.piano_droit.icone, ok: () => instrumentPose(state, 'piano'), flottante: true, cadre: 'piano',
    corps: () => renderPiano(),
  },
  // Le gestionnaire de coffres (un appui sur lui) : la grille de tous les coffres, puis le contenu de l'un d'eux.
  gestionnaire: {
    nom: 'Gestionnaire de coffres', icone: '🧰', ok: () => sortePosee(state, 'gestionnaire_coffres'), bois: true,
    corps: () => renderGestionnaire(),
  },
  // Les tonnelets posés dehors (un appui sur l'un d'eux) : ce qui s'y affine, y mettre une tomme ou un moût.
  tonnelet: {
    nom: 'Tonnelets', icone: DATA.TONNELET.ICONE, ok: () => tonneletsPoses(state).length > 0, bois: true,
    corps: () => renderTonnelets(),
  },
  // Le coffre commun (F22 lot A, il remplace l'étal ; un appui sur lui) : ce que chacun y a déposé, y déposer, acheter.
  commun: {
    nom: 'Coffre commun', icone: '🧰‍🟥', ok: () => caseCommun(state) !== null, flottante: true, cadre: 'lieu-commun',
    corps: () => renderCommun(),
  },
  // Un commerce d'artisan (l'île à bâtir, fiche I5a ; un appui sur son établi, son comptoir, son enseigne, ou la fiche
  // de l'artisan) : ce qu'il fait aujourd'hui, ce qu'il a en vente, lui commander une pièce. Un seul commerce à la fois,
  // dans la matière de son métier (son cadre, `lieu-<sorte>`) ; on passe à un autre par le sien, sur la carte.
  commerce: {
    nom: 'Commerce', icone: '🏪', ok: () => commerceFenetreOk(), flottante: true, cadre: () => cadreCommerce(), titre: () => titreCommerce(),
    corps: () => renderCommerce(),
  },
  // Les bacs à compost posés dehors (un appui sur l'un d'eux) : ce qu'ils contiennent, y jeter des aliments.
  compost: {
    nom: 'Bacs à compost', icone: DATA.COMPOST.ICONE, ok: () => compostsPoses(state).length > 0, bois: true,
    corps: () => renderComposts(),
  },
  // La station d'arrosage (un appui sur elle) : ses doses d'engrais, les asperseurs qu'elle commande, y charger l'engrais.
  arrosage: {
    nom: DATA.ARROSAGE.NOM, icone: DATA.OBJETS.station_arrosage.icone, ok: () => sortePosee(state, DATA.ARROSAGE.BLOC), flottante: true, cadre: 'station',
    corps: () => renderArrosage(),
  },
  // Meubles de la maison (intérieur) : chacun ouvre sa fenêtre ; le four, la cuisinière et le réfrigérateur dans
  // leur matière (leur cadre), le mortier dans le cadre bois.
  // Le four : deux onglets, les aliments (pains, tartes…) et les objets (la fonte des lingots).
  four: {
    nom: 'Four', icone: '🔥', ok: () => isUnlocked(state, 'four') || state.stations.four.construit, flottante: true, cadre: 'four',
    onglets: () => subtabsHtml(FOUR_TABS, fourTab, 'four-tab'),
    // (fiche I3e : la cuisine du village, une carte en tête)
    corps: () => `${carteCuisineVillage('four') ? `<div class="cards">${carteCuisineVillage('four')}</div>` : ''}${renderStationFenetre('four', fourTab === 'objets')}`,
  },
  cuisine: {
    nom: 'Cuisine', icone: '🍳', ok: () => isUnlocked(state, 'cuisine') || state.stations.cuisine.construit, flottante: true, cadre: 'cuisine',
    corps: () => `${carteCuisineVillage('cuisine') ? `<div class="cards">${carteCuisineVillage('cuisine')}</div>` : ''}${renderStationFenetre('cuisine')}`,
  },
  // Le mortier et son pilon (posé dans la maison) : les fleurs (et les épinards) broyées en colorants.
  mortier: {
    nom: 'Mortier', icone: '⚱', ok: () => !!(state.stations.mortier && state.stations.mortier.construit), bois: true,
    corps: () => renderStationFenetre('mortier'),
  },
  frigo: {
    nom: 'Réfrigérateur', icone: '🧊', ok: () => isUnlocked(state, 'frigo') || state.frigo.construit, flottante: true, cadre: 'frigo',
    // (ranger depuis la fenêtre : l'urgent, la case « + » et son tiroir, js/ui/frigo.js)
    // (fiche I3e : le garde-manger commun, sa carte avec celle du réfrigérateur)
    corps: () => renderFrigoFenetre(carteGardeManger('frigo') + renderFridgeCard()),
  },
  // Installations (menu latéral ; la maison aussi tant qu'elle est à réparer et la ferme à
  // équiper) : la maison, les appareils à acheter, les ateliers, le frigo, le Silo.
  installations: {
    nom: 'Installations', icone: '🏗️', ok: () => true, haute: true, bois: true,
    corps: () => renderBatiments(),
  },
  // Calendrier lunaire (carte en haut à droite) : le mois, ses phases de lune et leurs effets.
  calendrier: {
    nom: 'Calendrier', icone: '📅', ok: () => true, bois: true,
    corps: () => renderCalendrier(),
  },
  // Fenêtre de la Famille (carte du joueur, en haut à gauche) : dans le cadre bois des cartes.
  famille: {
    nom: 'Famille', icone: '👨‍👩‍👧‍👦', ok: () => tabAvailable('famille'), haute: true, sansTitre: true, bois: true,
    detail: () => familyNameHtml(),
    corps: () => renderFamille(),
  },
  etable: {
    nom: 'Étable', icone: '🐄', bois: true,
    ok: () => herdShown(),
    corps: () => renderEtableWindow(),
  },
  poulailler: {
    nom: 'Poulailler', icone: '🐔', bois: true,
    ok: () => coopShown(),
    corps: () => renderPoulaillerWindow(),
  },
  serre: {
    nom: 'Serre', icone: '🪴', ok: () => isUnlocked(state, 'serre'), sansTitre: true,
    detail: () => (state.serre.construit ? `${state.serre.parcelles.length} parcelles` : ''),
    corps: () => renderSerre(),
  },
  // Le Moulin : on y fait la farine (renderMoulin). Les autres ateliers sont dans la Maison.
  moulin: {
    nom: 'Moulin', icone: '⚙️', ok: () => isUnlocked(state, 'moulin'), bois: true,
    corps: () => (typeof renderMoulin === 'function' ? renderMoulin() : renderAteliers()),
  },
  verger: {
    nom: 'Verger', icone: '🍎', ok: () => isUnlocked(state, 'verger'), sansTitre: true,
    corps: () => renderVerger(),
  },
  zone: {
    nom: DATA.POTAGER.NOM, icone: '🌱', ok: () => true, haute: true, sansTitre: true, // version 1.12 : toujours sur la carte, même en herbe
    detail: () => `${state.potager.parcelles.length} parcelles`,
    corps: () => renderPotager(),
  },
  // (le chantier « l'île à bâtir », fiche I7a : la fenêtre « L'île », ses paliers ; fiche I8a : deux onglets, les
  // paliers de l'île et les vocations : chapitres.js)
  chapitres: {
    nom: 'L\'île', icone: '🏝️', onglets: ongletsIle, haute: true,
    ok: () => true, corps: () => corpsIle(),
  },
  // Le Silo : sur la carte dès qu'il est débloqué (comme le Poulailler) ; on le construit, l'agrandit et on voit ses
  // grains dans sa fenêtre, dans le cadre du Silo (scripts/ui/fenetres_lieux.py : le grenier).
  silo: { nom: 'Silo', icone: '🌾', ok: () => isUnlocked(state, 'silo') || state.silo.construit, flottante: true, cadre: 'lieu-silo', corps: () => renderSilo() },
};

export function renderStageWindow() {
  const root = document.getElementById('window-root');
  // une Maison sans onglet ouvert (Livre de recette, Commerce) : ce sont les Installations
  if (stageWindow === 'maison' && !MAISON_TABS.some((t) => t.ok())) stageWindow = 'installations';
  const w = stageWindow ? STAGE_WINDOWS[stageWindow] : null;
  if (stageWindow && (!w || !(w.ok() || windowLocked(stageWindow)) || !stageActive())) stageWindow = null;
  if (!stageWindow) {
    if (root.childElementCount) morph(root, '');
    stageWindowShown = null;
    // la fenêtre fermée rend le focus au bouton (ou à l'étiquette) qui l'avait ouverte
    if (windowFocusBack) windowFocusBack();
    windowFocusBack = null;
    return;
  }
  if (stageWindowShown === null) windowFocusBack = rememberFocus();
  const detail = w.detail ? w.detail() : '';
  const onglets = w.onglets && !windowLocked(stageWindow) ? w.onglets() : '';
  // (le cadre : la matière d'un bloc ou d'un lieu ; une fonction pour le commerce, qui prend celle de son métier)
  const cadre = typeof w.cadre === 'function' ? w.cadre() : w.cadre;
  morph(root, `
    <div class="window-layer${w.flottante ? ' flottante' : ''}">
      <div class="window-backdrop" data-action="stage-close"></div>
      <section class="stage-window ${w.flottante ? 'flottante' : w.haute ? 'tall' : 'half'}${cadre ? ` cadre cadre-${cadre}` : w.bois === false ? '' : ' bois'}" role="dialog" aria-modal="true" aria-labelledby="stage-window-title">
        <header class="window-head">
          ${w.enTete ? `<h2 id="stage-window-title" class="visually-hidden">${w.nom}</h2>${w.enTete()}` : `<h2 id="stage-window-title">${w.titre ? w.titre() : `<span aria-hidden="true">${w.icone}</span> ${w.nom}`}${detail ? `<span class="window-detail"> · ${detail}</span>` : ''}</h2>`}
          ${stageWindow !== 'chapitres' && !w.enTete ? '<button type="button" class="icon-btn window-chapter" data-action="stage-open" data-window="chapitres" aria-label="Voir le palier de l\'île en cours" title="L\'île">🏝️</button>' : ''}
          <button type="button" class="icon-btn" id="stage-window-close" data-action="stage-close" aria-label="Fermer" title="Fermer">✕</button>
        </header>
        ${onglets ? `<div class="window-tabs">${onglets}</div>` : ''}
        <div class="window-body${w.sansTitre ? ' sans-titre' : ''}">${windowLocked(stageWindow) ? lockedBody(stageWindow) : w.corps()}</div>
        ${cadre ? '<div class="cadre-bas" aria-hidden="true"></div>' : ''}
      </section>
    </div>`);
  // Autre fenêtre ou autre onglet : le contenu repart du haut ; à l'ouverture, le focus va sur ✕.
  const shown = stageWindow + (stageWindow === 'maison' ? ':' + maisonCurrentTab().id : '');
  if (shown !== stageWindowShown) {
    const opening = stageWindowShown === null;
    stageWindowShown = shown;
    root.querySelector('.window-body').scrollTop = 0;
    if (opening) document.getElementById('stage-window-close').focus({ preventScroll: true });
  }
}

export function openStageWindow(id) {
  if (!STAGE_WINDOWS[id] || !(STAGE_WINDOWS[id].ok() || windowLocked(id))) return;
  if (windowLocked(id)) { // version 1.12 : un bâtiment verrouillé n'ouvre que sa fiche
    stageWindow = id;
    stageReturn = null;
    renderStageWindow();
    refresh();
    return;
  }
  // la Maison : ses onglets, ou les Installations s'il n'y en a pas
  if (id === 'maison') id = maisonOuInstallations();
  if (id === 'maison') maisonTab = maisonTabChoisi;
  if (id === 'armoire' && stageWindow !== id) nouvelEssayage();
  if (id === 'bibliotheque') ouvrirBibliotheque();
  if (id === 'echecs') reprendreEchecs();
  if (id === 'billard') reprendreBillard();
  if (id === 'guitare' || id === 'piano') ouvrirInstrument(id);
  if (id === 'ardoise') ouvrirArdoise();
  if (id === 'minijeux') ouvrirMinijeux('boite');
  if (id === 'peche') ouvrirMinijeux('port');
  if (stageWindow !== id) son(stageWindow ? 'onglet' : 'ouvre');
  stageWindow = id;
  stageReturn = null;
  renderStageWindow(); // tout de suite, sans attendre la cadence de rendu
  refresh();
}

export function closeStageWindow() {
  if (stageWindow) son('ferme');
  stageWindow = null;
  stageReturn = null;
  renderStageWindow();
  refresh();
}

// Règle de rangement : un lieu s'ouvre sur la carte. Va à la fenêtre `fenetre` (et, pour la
// Maison, à son onglet), fait glisser la carte jusqu'au bâtiment et amène `ancre` en haut.
// Sans la carte, ce sont les pages classiques : Famille, Livre de recette, Arbre des
// technologies, ou la liste de la Ferme.
export function allerAuLieu(fenetre, onglet, ancre) {
  fenetre = lieuFamille(fenetre, onglet);
  setEcranFerme(null);
  stageReturn = null;
  if (stageUsable()) {
    setActiveTab('ferme');
    if (fenetre === 'maison' && onglet) maisonTab = onglet;
    if (fenetre === 'gestionnaire') ouvrirGestionnaire(onglet);
    if (fenetre === 'chapitres' && onglet) ouvrirOngletIle(onglet);
    stageWindow = STAGE_WINDOWS[fenetre] && STAGE_WINDOWS[fenetre].ok() ? fenetre : null;
    stageInterior = null;
    if (STAGE_LIEUX.includes(fenetre)) setStagePan(fenetre);
  } else {
    stageWindow = null;
    stageInterior = null;
    setActiveTab(['famille', 'inventaire', 'comptoir'].includes(fenetre) && tabAvailable(fenetre) ? fenetre : fenetre === 'installations' ? 'ferme' : fenetre === 'maison' && FERME_LINKS.includes(onglet) && tabAvailable(onglet) ? onglet : 'ferme');
  }
  ancreVoulue = ancre || null;
  telView();
  setLastRenderAt(0); // rendu tout de suite : la fenêtre s'ouvre sans attendre la cadence
  refresh();
}

// Amène l'ancre demandée en haut de ce qui défile (fenêtre de la carte ou page).
export function applyAnchor() {
  if (!ancreVoulue) return;
  const el = document.getElementById(ancreVoulue);
  ancreVoulue = null;
  if (el) el.scrollIntoView({ block: 'start' });
}

// Carte du joueur, en haut à gauche (elle remplace le bandeau du haut) : une enseigne de bois pendue à ses cordes
// (assets/hud/bois_*.png, scripts/ui/hud_bois.py ; css/jeu.css .player-card). Le personnage principal en buste dans sa
// fenêtre (ouvre la Famille), l'étoile du niveau et la barre dorée de l'XP vers le suivant (ouvre les niveaux), trois
// jauges : les gestes de l'outil en main (❤️), les gestes que le niveau ajoute (⚡ ; F20) et le bonheur de la famille
// (😊) ; dessous, pendue à l'enseigne, la planchette de l'argent (ouvre les comptes). Les valeurs ne sont pas écrites :
// elles sont dans les infobulles et les libellés. (Les villageois et leur tableau sont au menu latéral.)
let playerHeight = 0;
let playerHtml = null; // dernier contenu de la carte du joueur
let playerMeasure = true; // à mesurer : contenu changé, fenêtre redimensionnée, police chargée
window.addEventListener('resize', () => { playerMeasure = true; });
if (document.fonts) document.fonts.ready.then(() => { playerMeasure = true; }); // police chargée : autre hauteur
export function renderIndicators() {
  const m = mainCharacter(state);
  const p = levelProgress(state);
  const xp = p.max ? `${formatNumber(p.xp)} XP, niveau maximal` : `${formatNumber(p.xp)} / ${formatNumber(p.fin)} XP`;
  const niveau = `Niveau ${p.niveau} : ${xp}. Voir les niveaux`;
  const famille = 'data-action="stage-goto" data-window="famille"';
  const el = document.getElementById('player-card');
  const argent = `${formatCoins(state.pieces)} pièces. Voir les comptes`;
  const html =
    `<span class="player-enseigne">` +
      playerGaugesHtml() +
      // le personnage du joueur (version 1.17 : celui choisi dans sa fiche ; le personnage principal est toujours un
      // adulte), en buste dans sa fenêtre
      `<button type="button" class="player-head" ${famille} title="Ouvrir la Famille" aria-label="Ouvrir la Famille">` +
        `<span class="player-portrait">${m ? membrePortraitHtml(m) : persoHtml(0)}</span></button>` +
      `<button type="button" class="player-level" data-action="open-levels" title="${niveau}" aria-label="${niveau}">` +
        `<span class="hud-xp" style="--f:${Math.round(Math.max(0, Math.min(100, p.pct)) / 5)}" aria-hidden="true"></span>` +
        `<span class="hud-niveau" aria-hidden="true">${pxText(String(p.niveau))}</span></button>` +
    `</span>` +
    `<span class="player-cote">` +
      `<button type="button" class="player-money" data-action="open-compta" title="Voir les comptes" aria-label="${argent}">` +
        `<i class="hud-ico piece" aria-hidden="true"></i>` +
        `<span class="hud-montant" aria-hidden="true">${state.pieces >= 0 ? Math.round(state.pieces).toLocaleString('fr-FR') : formatCoins(state.pieces)}</span></button>` +
      // (connecté au jeu en ligne : le solde de gemmes, qui ouvre ses achats : js/ui/gemmes.js)
      gemmesHtml() +
    `</span>`;
  if (html !== playerHtml) {
    playerHtml = html;
    playerMeasure = true;
    morph(el, html);
  }
  // Le contenu des écrans sans carte commence sous la carte du joueur. Sa hauteur n'est lue
  // (ce qui force la mise en page) que si son contenu ou la taille de la fenêtre a changé.
  if (playerMeasure && el.offsetHeight) {
    playerMeasure = false;
    if (el.offsetHeight !== playerHeight) {
      playerHeight = el.offsetHeight;
      document.documentElement.style.setProperty('--player-h', playerHeight + 'px');
    }
  }
  renderHud();
}

// Les trois jauges de l'enseigne (assets/hud/bois_barres.png, --f : de 0 à 20, un vingtième par cran) : les gestes de
// l'outil en main (F20), les gestes que le niveau ajoute et le bonheur de la famille. Elles ouvrent la Famille.
function playerGaugesHtml() {
  const G = DATA.PERSONNAGE.GESTES;
  const m = gestesEnMain();
  const ePct = m.max > 0 ? Math.max(0, Math.min(100, Math.round((m.reste * 100) / m.max))) : 0;
  const niveaux = DATA.NIVEAUX.SEUILS.length - 1, plus = (levelReached(state) - 1) * G.PAR_NIVEAU;
  const dPct = niveaux > 0 ? Math.max(0, Math.min(100, Math.round((plus * 100) / (niveaux * G.PAR_NIVEAU)))) : 0;
  const bonheur = Math.max(0, Math.min(100, Math.round(averageHappiness(state))));
  const autres = tableauGestes(state).filter((x) => x.outil !== m.outil).map((x) => `${x.nom} ${x.reste}`).join(', ');
  const titre = `Gestes avec ${m.nom} : ${m.reste} / ${m.max} (${autres}). Ton niveau : +${plus} par outil. Bonheur de la famille : ${bonheur} %. Ouvrir la Famille`;
  const barre = (nom, pct) => `<span class="hud-jauge ${nom}" style="--f:${Math.round(pct / 5)}"></span>`;
  return `<button type="button" class="player-gauges" data-action="stage-goto" data-window="famille" title="${titre}" aria-label="${titre}">` +
    `<span class="hud-jauges" aria-hidden="true">${barre('coeur', ePct)}${barre('eclair', dPct)}${barre('smiley', bonheur)}</span></button>`;
}

// Le ciel du hublot à l'heure h (0 à 24) : ses trois bandes, du haut vers le bas, et l'éclat des
// étoiles (0 à 1), interpolés entre les repères voisins : la nuit bleu sombre et étoilée de 22 h
// à 5 h, une aube mauve puis dorée, le ciel bleu de 9 h à 16 h, la lumière dorée du soir, puis le
// crépuscule (comme la lumière de la carte, js/carte/lumiere.js).
const CIEL_HUBLOT = [
  [0, 0x1c2246, 0x232b55, 0x2c3664, 1], [5, 0x1c2246, 0x232b55, 0x2c3664, 1],
  [6, 0x4a4c8c, 0x8a6e9e, 0xd89a88, 0.4], [7.5, 0x7fa0d8, 0xe6cc96, 0xf4b878, 0],
  [9, 0x4f9ee8, 0x6cb4f0, 0x9ad0f4, 0], [16, 0x4f9ee8, 0x6cb4f0, 0x9ad0f4, 0],
  [18.5, 0x7a9cd4, 0xe8c68e, 0xf2a866, 0], [20.5, 0x4a4a8a, 0x8a6a9a, 0xc8808a, 0.3],
  [22, 0x1c2246, 0x232b55, 0x2c3664, 1], [24, 0x1c2246, 0x232b55, 0x2c3664, 1],
];
function cielDuHublot(h) {
  let i = 0;
  while (i < CIEL_HUBLOT.length - 2 && h >= CIEL_HUBLOT[i + 1][0]) i++;
  const a = CIEL_HUBLOT[i], b = CIEL_HUBLOT[i + 1];
  const t = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0])));
  const mix = (x, y) => '#' + [16, 8, 0].map((s) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * t)
    .toString(16).padStart(2, '0')).join('');
  return { bandes: [1, 2, 3].map((k) => mix(a[k], b[k])), etoiles: +(a[4] + (b[4] - a[4]) * t).toFixed(2) };
}

// Carte flottante en haut à droite : une enseigne de bois (assets/hud/bois_*.png, scripts/ui/hud_bois.py), un grand
// hublot de laiton au milieu : la lune du jour en grand (data/crops.json LUNE, 14 jours, une image par jour) sur le
// ciel de l'heure (cielDuHublot), quatorze clous autour pour les jours de la lunaison (aujourd'hui allumé, la pleine
// lune cernée de blanc) ; dessous, l'heure, puis le jour et le mois. Un appui ouvre le Calendrier. L'heure avance par
// tranches de 10 minutes.
function renderHud() {
  const h = heureDuJour();
  const heure = Math.floor(h);
  const minutes = Math.floor((h - heure) * 6) * 10;
  const horaire = `${heure} h ${String(minutes).padStart(2, '0')}`;
  const lune = moonPhase(state.day);
  const jour = dayOfMonth(state.day);
  const label = `${formatDay(state.day)}, ${lune.nom.toLowerCase()}, ${horaire}. Ouvrir le calendrier`;
  const ciel = cielDuHublot(heure + minutes / 60);
  const fond = `--ciel1:${ciel.bandes[0]};--ciel2:${ciel.bandes[1]};--ciel3:${ciel.bandes[2]};--etoiles:${ciel.etoiles};--lf:${jour - 1}`;
  morph(document.getElementById('hud'),
    `<button type="button" class="hud-cadran" data-action="stage-goto" data-window="calendrier" title="${lune.nom} : ouvrir le calendrier" aria-label="${label}">` +
      `<span class="hud-hublot" aria-hidden="true" style="${fond}"><span class="hud-ciel"></span><span class="hud-etoiles"></span><span class="hud-lune"></span><span class="hud-cercle"></span></span>` +
      `<span class="hud-heure" aria-hidden="true">${heure}h${String(minutes).padStart(2, '0')}${meteoIcone(heure + minutes / 60)}</span>` +
      `<span class="hud-ruban" aria-hidden="true"><span class="hud-day">${weekdayShort(state.day)} <span class="num">${jour}</span></span><span>·</span>` +
      `<span class="hud-month">${monthName(state.day)}</span></span></button>`
  );
}

// G-1 : le temps du moment au cadran (js/engine/meteo.js) : une averse, la brume du matin ; rien quand il fait beau.
function meteoIcone(h) {
  if (nightActive(state)) return '';
  if (pleut(state, h)) return '<span class="hud-meteo" title="Averse" aria-label="Il pleut">🌧️</span>';
  if (brumeMeteo(state, h) > 0.05) return '<span class="hud-meteo" title="Brume du matin" aria-label="Brume du matin">🌫️</span>';
  return '';
}

// Menu latéral rabattable, à gauche de l'écran (il remplace le menu du bas) : les icônes
// les unes au-dessus des autres, dans le cadre bois des cartes. Fermé, il ne dépasse que sa
// languette (un triangle en pixel art pointé vers la droite, et le nombre d'alertes). Il se
// referme dès qu'on choisit une entrée, ou avec Échap.
export let menuOpen = false;
export function setMenuOpen(open) {
  menuOpen = !!open;
  renderTabbar();
}
let menuClickBound = false;

// Triangle en pixel art (5 × 9 pixels), pointé vers la droite.
const MENU_ARROW = '<svg class="side-tab-arrow" viewBox="0 0 5 9" width="10" height="18" aria-hidden="true" shape-rendering="crispEdges">' +
  '<rect x="0" y="0" width="1" height="9"/><rect x="1" y="1" width="1" height="7"/><rect x="2" y="2" width="1" height="5"/><rect x="3" y="3" width="1" height="3"/><rect x="4" y="4" width="1" height="1"/></svg>';

// Fiche 8 : la carte du monde (js/ui/carte-monde.js ; aussi la touche M et la boussole), avec la carte de
// la ferme et son grand monde.
function carteMondeBouton() {
  const T = farmTerrain(state);
  if (!stageUsable() || !(T.MONDE || T.ILE)) return '';
  // (sur l'île de 300 × 300 : la carte de l'île, docs/jeu.md)
  const nom = T.ILE ? 'Carte de l\'île' : 'Carte du monde';
  return `<button type="button" class="nav-btn" data-action="carte-monde-open" title="${nom} (touche M)" aria-label="${nom}" aria-keyshortcuts="M"><span class="nav-icon" aria-hidden="true">🧭</span><span class="nav-label">${nom}</span></button>`;
}

// Les villageois (I3a) : leur nombre en pastille ; leur liste ouvre aussi le tableau (I3d).
function villageoisBouton() {
  const n = state ? nombreVillageois(state) : 0;
  if (!n) return '';
  const t = `${n} villageois sur l'île. Voir les villageois`;
  return `<button type="button" class="nav-btn" data-action="villageois-liste" title="Les villageois" aria-label="${t}">` +
    `<span class="nav-icon" aria-hidden="true">🏝️<span class="nav-badge doux">${n > 99 ? '99+' : n}</span></span><span class="nav-label">Villageois</span></button>`;
}

// La fenêtre « L'île » (ses paliers, ses vocations, les fêtes et les projets du village) : avant, elle ne s'ouvrait que
// par le 🏝️ du titre d'une autre fenêtre ; une boussole de l'île, pour ne pas la confondre avec les villageois.
function ileBouton() {
  if (!stageUsable() || !STAGE_WINDOWS.chapitres.ok()) return '';
  return '<button type="button" class="nav-btn" data-action="stage-goto" data-window="chapitres" title="L\'île : paliers, vocations, projets" aria-label="L\'île : paliers, vocations, fêtes et projets du village">' +
    '<span class="nav-icon" aria-hidden="true">🗺️</span><span class="nav-label">L\'île</span></button>';
}

// Un onglet du menu (`alertes` : le compte en pastille rouge, les notifications).
function ongletBouton(t, current, alertes) {
  const badge = alertes > 0 ? `<span class="nav-badge" aria-hidden="true">${alertes}</span>` : '';
  const label = alertes > 0 ? `${t.label} (${plural(alertes, 'alerte')})` : t.label;
  return `<button type="button" class="nav-btn${t.id === current ? ' active' : ''}" data-action="switch-tab" data-tab="${t.id}" title="${t.label}" aria-label="${label}"${t.id === current ? ' aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${t.icon}${badge}</span><span class="nav-label">${t.label}</span></button>`;
}

// Le menu : Construire, la carte de l'île ; 🎯 le jour et ses objectifs, les notifications, les villageois, les amis ;
// l'Encyclopédie, 📜 la chronique, 📋 les demandes ; les Options. (« Carte de la ferme » n'y est plus : fermer une
// fenêtre y ramène ; le port non plus : on ne vend qu'à son comptoir, qui se touche sur la carte.)
export function renderTabbar() {
  const current = ['inventaire', 'atelier', 'comptoir'].includes(stageWindow) ? stageWindow : FERME_LINKS.includes(activeTab) ? 'ferme' : activeTab;
  const amis = amisNouveaux();
  const alerts = notificationCount(state) + amis;
  const nav = document.getElementById('bottom-nav');
  if (!menuClickBound) {
    menuClickBound = true;
    document.addEventListener('amis-maj', () => renderTabbar());
    // choisir une entrée referme le menu (l'action, elle, passe par le registre comme d'habitude)
    nav.addEventListener('click', (e) => { if (menuOpen && e.target.closest('.nav-btn')) setMenuOpen(false); });
  }
  document.getElementById('side-menu').classList.toggle('open', menuOpen);
  nav.inert = !menuOpen;
  const tab = document.getElementById('side-tab');
  tab.setAttribute('aria-expanded', String(menuOpen));
  tab.setAttribute('aria-label', menuOpen ? 'Fermer le menu' : `Ouvrir le menu${alerts > 0 ? ` (${plural(alerts, 'alerte')})` : ''}`);
  morph(tab, MENU_ARROW + (alerts > 0 && !menuOpen ? `<span class="side-tab-badge" aria-hidden="true">${alerts > 9 ? '9+' : alerts}</span>` : ''));
  morph(
    nav,
    NAV_TABS.map((id) => TABS.find((t) => t.id === id))
      // (la carte de la ferme : fermer une fenêtre y ramène ; l'Inventaire : la roue du sac 🎒, en bas à gauche de la
      // carte, ouvre tout le sac, et le gestionnaire de coffres, les coffres ; le port : on ne vend qu'à son comptoir,
      // qui se touche sur la carte ; sans Phaser, ils restent des listes)
      .filter((t) => !(['ferme', 'inventaire', 'comptoir'].includes(t.id) && stageUsable()))
      // (le port fermé : pas d'entrée, son comptoir se touche sur la carte)
      // (les notifications : plus bas, avec le jour, les villageois et les amis)
      .filter((t) => tabAvailable(t.id) && t.id !== 'notifications')
      // (Construire : l'entrée du menu ne sert qu'à poser l'Atelier ; ensuite, il est dans la roue des outils)
      .filter((t) => !(t.id === 'atelier' && atelierConstruit(state) && stageUsable()))
      .map((t) => {
        // la ferme générée : 🔨 Construire ouvre le menu Construire (l'Atelier, lui, se touche sur la carte)
        if (t.id === 'atelier') return `<button type="button" class="nav-btn${buildMode ? ' active' : ''}" data-action="build-toggle" data-tab="atelier" title="Construire" aria-label="Construire" aria-pressed="${!!buildMode}"><span class="nav-icon" aria-hidden="true">${t.icon}</span><span class="nav-label">Construire</span></button>`;
        return ongletBouton(t, current, 0);
      })
      .join('') +
      carteMondeBouton() +
      ileBouton() +
      // (les objectifs du jour, js/ui/objectifs.js : plus de pastille sur l'écran)
      objectifsBouton() +
      // (la lettre de la famille, puis les lits qui manquent pour qu'elle arrive : js/ui/famille-bateau.js)
      familleBouton() +
      ongletBouton(TABS.find((t) => t.id === 'notifications'), current, alerts - amis) +
      villageoisBouton() +
      // (les amis, js/ui/amis.js : plus d'enveloppe sur l'écran)
      amisBouton() +
      // (l'Encyclopédie n'a plus de bouton : on lit les livres rangés dans une bibliothèque, js/ui/bibliotheque.js)
      // (fiche I7g : la chronique, à la place du carnet du récit d'avant)
      chroniqueBouton() +
      demandesBouton() +
      // Le mode test (activé dans les Options) : son panneau, par-dessus la carte.
      (testMode ? `<button type="button" class="nav-btn${testOpen ? ' active' : ''}" data-action="test-open" title="Mode test" aria-label="Mode test" aria-pressed="${testOpen}"><span class="nav-icon" aria-hidden="true">🧪</span><span class="nav-label">Test</span></button>` : '') +
      // Version 1.4 : les Options ne sont plus dans le bandeau mais ici, au bout du menu.
      '<button type="button" class="nav-btn" id="options-btn" data-action="open-options" title="Options" aria-label="Options"><span class="nav-icon" aria-hidden="true">⚙️</span><span class="nav-label">Options</span></button>'
  );
}

// Chaque onglet donne une liste de tranches (la Ferme en a une par section).
// render() ramène déjà un onglet non débloqué sur la Ferme.
const TAB_RENDERERS = {
  // Avec la carte, tout passe par elle et ses fenêtres ; sans Phaser, la liste classique.
  ferme: () => (ecranFerme === 'panneaux' || ecranFerme === 'batteries' ? [renderDeviceScreen(ecranFerme)] : stageActive() ? [''] : renderFerme()),
  famille: () => [backToFerme() + renderFamille()],
  inventaire: () => [renderInventaire()],
  comptoir: () => [renderPort()],
  recettes: () => [backToFerme() + renderRecettes()],
  notifications: () => [renderNotifications()],
};

export function renderTabContent() {
  morphSlots(document.getElementById('tab-content'), (TAB_RENDERERS[activeTab] || TAB_RENDERERS.ferme)());
}

// La barre du bas. (Plus de bouton « Dormir » : on se couche d'un appui sur son lit, de 20 h à 7 h,
// js/ui/arrosoir.js « lit-choisir ».)
export function renderSleepBar() {
  // La roue des outils (js/ui/outils.js), en bas à droite de la carte de la ferme, sans fenêtre
  // ouverte, dès qu'on a un outil, l'arrosoir, le cheval ou Construire.
  const outils = activeTab === 'ferme' && stageActive() && !stageWindow && !stageInterior ? toolBarHtml() : '';
  const barre = document.getElementById('tool-bar');
  morph(barre, outils);
  barre.hidden = !outils;
  barre.classList.toggle('roue-ouverte', roueOuverte);
  // Le sac (js/ui/sac.js), en bas à gauche, aux mêmes moments.
  const sac = activeTab === 'ferme' && stageActive() && !stageWindow && !stageInterior ? sacBarHtml() : '';
  const barreSac = document.getElementById('sac-bar');
  if (!sac) fermerSac();
  morph(barreSac, sac);
  barreSac.hidden = !sac;
  morph(document.getElementById('sleep-fab'), '');
}

// « Dormir » : pour dormir, le personnage doit être dans son lit. Sur la carte de la ferme, il
// marche jusqu'à la porte de la maison (la vue glisse jusqu'à elle), puis l'intérieur s'ouvre ;
// il va à son lit, s'y couche, et quand il dort la nuit défile en accéléré (asleepFromStage).
// Un deuxième appui, pendant qu'il y va, l'endort tout de suite. Sans la carte, sans
// l'intérieur de la maison (encore en ruine) ou sans personnage, il s'endort tout de suite.
// On ne dort que la nuit.
export function actionGoToBed() {
  if (!heureDeDormir(state)) { notify(PAS_LE_JOUR); return; }   // « Tu ne peux pas dormir la journée. »
  if (asleep(state)) return;
  if (coucher) { actionSleep(); return; }
  const scene = window.FarmStage;
  // On dort sur une paillasse d'une pièce close (js/engine/blocs.js), dehors sur la carte ; sans
  // elle, la famille ne dort pas : la nuit passe sans rendre d'énergie.
  if (!couchages(state).length) { notify('🛏 Sans paillasse dans une pièce close (des murs tout autour et une porte), on ne peut pas dormir : la nuit passe sans rendre d\'énergie.'); return; }
  if (!(scene && scene.hasFermier && scene.hasFermier() && scene.goHome)) { actionSleep(); return; }
  if (stageInterior) leaveInterior();
  setCoucher(true);
  setBuildMode(null);
  setActiveTab('ferme');
  setEcranFerme(null);
  stageWindow = null;
  stageReturn = null;
  setLastRenderAt(0);
  refresh();
  scene.goHome(() => {});   // il va à sa paillasse ; endormi, la nuit défile (asleepFromStage)
}

// La carte : il est couché dans son lit, il s'endort ; la nuit défile en accéléré.
export function asleepFromStage() {
  if (!coucher) return;
  if (!heureDeDormir(state)) { setCoucher(false); refresh(); return; }
  actionSleep();
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({
  'stage-close': () => {
    closeStageWindow();
  },
  'four-tab': (target) => {
    fourTab = target.dataset.tab === 'objets' ? 'objets' : 'aliments';
    renderStageWindow();
  },
  'maison-tab': (target) => {
    maisonTab = target.dataset.tab;
    maisonTabChoisi = maisonTab;
    renderStageWindow();
    refresh();
  },
  'menu-toggle': () => {
    setMenuOpen(!menuOpen);
  },
  'market-locked': () => {
    notify(`🔒 ${marcheFerme(state)}`);
  },
  'stage-goto': (target) => {
    allerAuLieu(target.dataset.window, target.dataset.tab, target.dataset.anchor);
  },
  'switch-tab': (target) => {
    son('onglet');
    // L'Inventaire et la calèche, avec la carte, sont des fenêtres flottantes par-dessus elle.
    if (['installations', 'inventaire', 'atelier', 'comptoir', 'notifications'].includes(target.dataset.tab) && stageUsable()) {
      if (target.dataset.tab === 'comptoir') setComptoirTab(comptoirTabAOuvrir()); // FLU-13
      allerAuLieu(target.dataset.tab);
      return;
    }
    if (FERME_LINKS.includes(target.dataset.tab) && stageUsable()) {
      allerAuLieu('maison', target.dataset.tab);
      return;
    }
    setActiveTab(target.dataset.tab);
    if (target.dataset.tab === 'comptoir') setComptoirTab(comptoirTabAOuvrir()); // FLU-13
    stageWindow = null;
    stageReturn = null;
    stageInterior = null; // changer d'onglet (ou revenir sur « Ferme ») ramène à la carte
    setCoucher(false);
    setEcranFerme(null);
    telView();
    refresh();
  },
  'sleep': () => {
    actionGoToBed();
  },
});
