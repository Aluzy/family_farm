import { DATA } from '../engine/catalog.js';
import { executer } from './commandes.js';
import { poseStatus } from '../engine/blocs.js';
import { countItem } from '../engine/inventory.js';
import { asleep } from '../engine/night.js';
import { farmTerrain } from '../engine/terrain.js';
import { casesAPlanter, sorteAPlanter } from '../engine/plantation.js';
import { axeMode, buildMode, hoeMode, pickMode, rodMode, scytheMode, setAxeMode, setBuildMode, setHoeMode, setPickMode, setRodMode, setScytheMode, state } from './store.js';
import { setStageWindow } from './stage-windows.js';
import { persistState } from './storage.js';
import { morph, refresh } from './render.js';
import { notify } from './toasts.js';
import { registerActions, SOMMEIL_MESSAGE } from './actions.js';
import { closeModal, openModal } from './modal.js';

/* ---------- planter un arbre (ou semer des fleurs) depuis l'Inventaire ----------
   La fiche d'une graine d'arbre (pomme de pin, gland) ou d'un jeune arbre fruitier a un bouton
   « Planter » ; celle d'une graine de fleur, « Semer dans l'herbe » (un massif de fleurs, js/engine/massifs.js), même
   mécanique : la fiche se ferme, les cases où il peut aller (autour du personnage) sont en
   surbrillance sur la carte (js/carte/ferme/plantation.js) ; un appui sur l'une d'elles demande
   « Voulez-vous planter un arbre ici ? », et « Oui » le plante. Tant qu'il en reste dans
   l'inventaire, on continue : les cases se rallument (sans celle qui vient d'être plantée, ni
   celles trop proches), et un appui sur l'une d'elles y plante aussitôt le suivant (la question
   n'est posée que pour le premier). Un bandeau, en bas, rappelle quoi
   faire et combien il en reste, et permet de s'arrêter. */

const RAYON = 10;      // les cases proposées : à au plus tant de cases du personnage
const PINCEAU = 'graine_herbe'; // la graine qui se sème au pinceau, d'un glissement
const BOUGE = 3;       // le personnage a bougé de tant de cases : les cases se recalculent

let plante = null;     // { sorte } : l'arbre à planter, ou null
let cache = null;      // { centre, cases } : les cases proposées autour de `centre`

function fermer() {
  plante = null;
  cache = null;
}

// Un autre outil ou mode en main : on ne plante plus.
function autreMode() {
  return hoeMode || axeMode || pickMode || rodMode || scytheMode || !!buildMode;
}

function persoCase() {
  const S = window.FarmStage;
  return S && S.persoCase ? S.persoCase() : -1;
}

// Ce que la carte met en surbrillance : { cases }, ou null.
export function plantationModele() {
  if (!plante) return null;
  if (autreMode()) { fermer(); return null; }
  const c = persoCase();
  if (c < 0) return cache ? { cases: cache.cases } : { cases: [] };
  const W = farmTerrain(state).LARGEUR;
  const loin = !cache || Math.max(Math.abs((c % W) - (cache.centre % W)), Math.abs(Math.floor(c / W) - Math.floor(cache.centre / W))) >= BOUGE;
  if (loin) cache = { centre: c, cases: casesAPlanter(state, plante.sorte, c, RAYON) };
  // (la graine d'herbe : le pinceau, un glissement sème le cercle de 3 × 3 cases autour du doigt, js/farm-stage.js)
  const b = DATA.ATELIER.BLOCS[plante.sorte];
  return b.objet === PINCEAU ? { cases: cache.cases, pinceau: true, stock: countItem(state, b.objet) } : { cases: cache.cases };
}

// Le bandeau du bas : ce qu'on plante, quoi faire, « Annuler ».
export function renderPlantation() {
  const root = document.getElementById('plantation-root');
  if (!root) return;
  if (plante && autreMode()) fermer();
  if (!plante) { if (root.childElementCount) morph(root, ''); return; }
  const b = DATA.ATELIER.BLOCS[plante.sorte], o = DATA.OBJETS[b.objet], n = countItem(state, b.objet);
  const quoi = b.massif ? `semer des ${b.nom.toLowerCase()}` : `planter ${b.semis ? 'une graine' : `un ${b.nom.toLowerCase()}`}`;
  morph(root, `<div class="plantation-bandeau" role="status">
    <span>${o.icone} ${b.objet === PINCEAU ? 'Glisse le doigt sur les cases en surbrillance pour semer l\'herbe au pinceau, ou touche une case' : `Touche une case en surbrillance pour y ${quoi}`} (<span class="num">${n}</span> ${n > 1 ? 'restent' : 'reste'}).</span>
    <button type="button" class="btn" data-action="arbre-annuler">${plante.plantes ? 'Terminer' : 'Annuler'}</button>
  </div>`);
}

registerActions({
  // La fiche de l'Inventaire : « Planter ».
  'arbre-planter': (target) => {
    const sorte = sorteAPlanter(target.dataset.item);
    if (!sorte) return;
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    closeModal();
    setStageWindow(null);
    setBuildMode(null); setHoeMode(false); setAxeMode(false); setPickMode(false); setRodMode(false); setScytheMode(false);
    plante = { sorte, plantes: 0 };
    cache = null;
    refresh();
  },
  'arbre-annuler': () => {
    fermer();
    refresh();
  },
  // La carte : un appui sur une case.
  'arbre-case': (target) => {
    if (!plante) return;
    // (le pinceau : plusieurs cases d'un glissement, sans question)
    if (target.dataset.cases) { planterPlusieurs(String(target.dataset.cases).split(',').map(Number).filter(Number.isInteger)); return; }
    const c = Number(target.dataset.case);
    const st = poseStatus(state, plante.sorte, c);
    if (!st.ok) { notify(st.raison); return; }
    // (déjà un de planté : les suivants, sans redemander)
    if (plante.plantes) { planter(c); return; }
    openModal(`
      <p class="plantation-question" id="plantation-question">${DATA.ATELIER.BLOCS[plante.sorte].massif ? `Voulez-vous semer des ${DATA.ATELIER.BLOCS[plante.sorte].nom.toLowerCase()} ici ?` : 'Voulez-vous planter un arbre ici ?'}</p>
      <div class="row plantation-choix">
        <button type="button" class="btn primary" data-action="arbre-oui" data-case="${c}">Oui</button>
        <button type="button" class="btn" data-action="close-modal">Non</button>
      </div>`, { labelledBy: 'plantation-question', className: 'modal bois plantation-modal', focus: '[data-action="arbre-oui"]' });
  },
  'arbre-oui': (target) => {
    closeModal();
    if (plante) planter(Number(target.dataset.case));
  },
});

// Le pinceau : la graine en cours sur les cases `cases`, dans l'ordre, tant qu'il en reste ; une seule notification.
function planterPlusieurs(cases) {
  if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
  const b = DATA.ATELIER.BLOCS[plante.sorte];
  let n = 0, raison = '';
  for (const c of cases) {
    if (!countItem(state, b.objet)) break;
    const r = executer('arbre.planter', { sorte: plante.sorte, case: c });
    if (r.ok) n += 1;
    else raison = raison || r.error;
  }
  plante.plantes += n;
  cache = null;
  const reste = countItem(state, b.objet);
  if (!reste) fermer();
  if (n) persistState();
  if (n) notify(`🌱 ${n} × ${b.nom.toLowerCase()} semé${n > 1 ? 's' : ''}${reste ? ` · encore ${reste}` : ' · plus rien en main'}${raison ? ` · ${raison}` : ''}`);
  else if (raison) notify(raison);
  refresh();
}

// Plante l'arbre en cours sur la case `c` ; il en reste : on continue, sinon c'est fini.
function planter(c) {
  const b = DATA.ATELIER.BLOCS[plante.sorte];
  const r = executer('arbre.planter', { sorte: plante.sorte, case: c });
  if (!r.ok) { notify(r.error); refresh(); return; }
  // il en reste : on continue (les cases se recalculent) ; sinon, c'est fini
  plante.plantes += 1;
  cache = null;
  const reste = countItem(state, b.objet);
  if (!reste) fermer();
  persistState();
  notify(`🌱 ${b.massif ? `${b.nom} semés : en fleurs dans ${DATA.MASSIFS.NUITS} nuits.` : b.semis ? 'Graine plantée : un arbre poussera ici.' : `${b.nom} planté.`}${reste ? ' Touche une autre case pour continuer.' : ''}`);
  refresh();
}
