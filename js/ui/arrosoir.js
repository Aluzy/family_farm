import { escapeHtml } from '../engine/format.js';
import { choisirLit, couchages, dormeurDuLit, litDuPrincipal } from '../engine/blocs.js';
import { aArrosoir, arrosoirARemplir, iconeArrosoir, jaugeArrosoir, niveauArrosoir, remplirArrosoir } from '../engine/arrosoir.js';
import { executer } from './commandes.js';
import { GROUPE_MIN, groupDiscount } from '../engine/automation.js';
import { TIRED } from '../engine/stamina.js';
import { memberName } from '../engine/family.js';
import { asleep } from '../engine/night.js';
import { mainCharacter } from '../engine/depart.js';
import { arrosoirMode, enLigne, setCoucher, setArrosoirMode, state } from './store.js';
import { actionGoToBed } from './stage-windows.js';
import { villageoisDe } from '../engine/villageois.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { registerActions, SOMMEIL_MESSAGE } from './actions.js';
import { closeModal, openModal } from './modal.js';

/* ---------- l'arrosoir et le lit (fiche 17 ; docs/jeu.md § 16, F5, F7, F8) ----------
   L'arrosoir : sa case dans la roue des outils (js/ui/outils.js) montre les charges qui restent, d'une jauge bleue qui
   baisse à chaque parcelle arrosée (une charge chacune) et remonte au puits. On n'arrose que l'arrosoir pris (un appui
   sur sa case : il vient au centre de la roue) ; un geste arrose la parcelle touchée et celles de la forme de son
   niveau (js/engine/crops.js arroserGeste). Un appui sur sa case, ou sur le puits de la carte, envoie le personnage au
   puits (FarmStage.allerAuPuits, js/carte/ferme/puits.js) : il y marche, puise, et alors seulement l'arrosoir se
   remplit (puiserFromStage, js/engine/arrosoir.js remplirArrosoir).
   Le lit : le premier appui sur un lit (ou une paillasse) de la carte en fait le lit du personnage principal
   (js/engine/blocs.js choisirLit). Ensuite, un appui sur son lit l'y couche, de 20 h à 7 h (TEMPS.HEURE_COUCHER,
   HEURE_LEVER ; le jour : « Tu ne peux pas dormir la journée. ») ; sur un autre, « Tu veux changer de lit ? » (le
   membre de la famille qui l'avait prend son ancien lit ; celui d'un villageois ne se prend pas). Endormi, un appui
   sur lui demande « Tu veux te lever ? ». */

// L'arrosoir dans la roue des outils (sa case, et le centre quand il y est : js/ui/outils.js), ou null sans arrosoir :
// l'icône de son niveau, une jauge verticale (l'eau, de bas en haut), les charges qui restent, et son nom.
export function arrosoirContenu() {
  const j = jaugeArrosoir(state);
  if (!j) return null;
  const pct = Math.round(j.part * 100);
  const d = niveauArrosoir(state);
  const etat = j.vide ? 'vide' : j.pleine ? 'plein' : `${j.charges} charges sur ${j.plein}`;
  return {
    vide: j.vide,
    label: `Arrosoir en ${d.nom} ${etat}`,
    html: `<span class="arrosoir-icone" aria-hidden="true">${iconeArrosoir(state)}</span>`
      + `<span class="arrosoir-jauge" role="meter" aria-label="Eau de l'arrosoir" aria-valuemin="0" aria-valuemax="${j.plein}" aria-valuenow="${j.charges}" aria-valuetext="${j.charges} charges"><span style="height:${pct}%"></span></span>`
      + `<span class="arrosoir-charges num" aria-hidden="true">${j.charges}</span>`,
  };
}

// Arroser en glissant (js/farm-stage.js arroseStart) : les cultures tracées, un geste d'arrosoir sur chacune qui a
// encore soif, dans l'ordre du tracé (le personnage y passe ensuite, js/fermier.js). L'arrosoir vide en chemin : il va
// le remplir au puits, et les cultures qui restent sont arrosées quand il est plein (arrosageReste, repris par
// puiserFromStage). Plus d'énergie, ou une autre raison : on s'arrête.
let arrosageReste = [];

function parcelleDeCase(c) {
  const listes = [state.potager.parcelles, state.serre && state.serre.construit ? state.serre.parcelles : []];
  for (const l of listes) for (const p of l) if (p.case === c) return p;
  return null;
}

function arroserCases(cases) {
  arrosageReste = [];
  let n = 0, raison = '', vide = false;
  const avant = Number(state.energie) || 0;
  for (let i = 0; i < cases.length; i++) {
    const p = parcelleDeCase(cases[i]);
    if (!p || !p.culture || p.arrose) continue;
    const r = executer('potager.arroser', { parcelle: p.id });
    if (r.ok) { n += r.arrosees ? r.arrosees.length : 1; continue; }
    // (la cruche est vide : la suite attend qu'elle soit remplie)
    if (aArrosoir(state) && /arrosoir est vide/.test(r.error)) { vide = true; arrosageReste = cases.slice(i); break; }
    raison = raison || r.error;
    if (r.error === TIRED) break;
  }
  // (un tracé d'au moins GROUPE_MIN cases : une action groupée, comme « Arroser tout »)
  if (cases.length >= GROUPE_MIN && !enLigne) groupDiscount(state, avant);   // (en ligne, pas de remise)
  if (n) persistState();
  refresh();
  // (l'arrosage réussi ne se dit pas : seuls les refus s'affichent)
  if (vide) notify(`${iconeArrosoir(state)} L'arrosoir est vide : au puits d'abord, puis on arrose.`);
  else if (raison) notify(raison, { son: 'erreur' });
  if (vide) allerAuPuits(true);
}

// Envoie le personnage remplir la cruche au puits (un appui sur le puits ; `apres` :
// arroser en glissant, après les arrosages déjà faits).
export function allerAuPuits(apres = false) {
  if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
  const r = arrosoirARemplir(state);
  if (!r.ok) { notify(`${iconeArrosoir(state)} ${r.error}`); return; }
  const S = window.FarmStage;
  const go = S && S.allerAuPuits ? S.allerAuPuits(apres) : { ok: false, raison: 'sans' };
  if (go.ok) { setArrosoirMode(true); refresh(); return; }   // (la cruche au centre de la roue des outils)
  if (go.raison === 'loin') notify(`${iconeArrosoir(state)} Le puits est trop loin d'ici : rapproche-toi de la ferme pour remplir l'arrosoir.`);
  else if (go.raison === 'ferme') notify(`${iconeArrosoir(state)} Impossible d'aller au puits : aucun chemin n'y mène (une porte manque, ou le puits est enfermé).`);
  else notify(`${iconeArrosoir(state)} Pour remplir l'arrosoir, va au puits de la ferme : touche-le.`);
}

// La carte (js/carte/ferme/puits.js) : le personnage a puisé au puits de la case `casePuits`
// (null : il n'y est pas arrivé). Le jeu remplit la cruche.
export function puiserFromStage(casePuits) {
  if (asleep(state)) return null;
  const c = casePuits === null || casePuits === undefined ? null : Number(casePuits);
  const r = Number.isInteger(c) && c >= 0 ? executer('arrosoir.remplir', { case: c }) : remplirArrosoir(state, c);
  if (!r.ok) { arrosageReste = []; notify(`${iconeArrosoir(state)} ${r.error}`); return r; }
  persistState();
  refresh();
  // (un arrosage en glissant attendait la cruche pleine : il reprend où il s'était arrêté)
  if (arrosageReste.length) arroserCases(arrosageReste);
  return r;
}

// Ce lit devient celui du personnage principal (blocs.js choisirLit).
function prendreLit(id) {
  const r = choisirLit(state, id);
  if (!r.ok) { notify(`🛏️ ${r.error}`); return; }
  persistState();
  notify(r.cede ? `🛏️ C'est ton lit. ${memberName(state, r.cede.id)} prend ton ancien lit.` : '🛏️ C\'est ton lit.');
  refresh();
}

// « Tu veux te lever ? » (il dort : un appui sur lui, ou sur son lit).
function demanderLever() {
  openModal(`
    <p class="lit-question" id="lit-question">Tu veux te lever ?</p>
    <div class="row lit-choix">
      <button type="button" class="btn primary" data-action="lit-lever">Oui</button>
      <button type="button" class="btn" data-action="close-modal">Non</button>
    </div>`, { labelledBy: 'lit-question', className: 'modal bois lit-modal', focus: '[data-action="lit-lever"]' });
}

registerActions({
  // Arroser en glissant (js/farm-stage.js) : `cases`, les cultures tracées, dans l'ordre.
  'water-many': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    if (!arrosoirMode) return;                  // (on n'arrose que la cruche prise : la roue des outils)
    arroserCases(String(target.dataset.cases || '').split(',').map(Number).filter((t) => Number.isInteger(t)));
  },
  // La carte : un appui sur un lit (`lit` : son couchage, modèle.couchages). Le premier choisit son lit ; sur son lit,
  // de 20 h à 7 h, il va s'y coucher (le jour : « Tu ne peux pas dormir la journée. ») ; sur un autre lit, « Tu veux
  // changer de lit ? » (pas celui d'un villageois ; celui d'un membre de la famille, oui). Endormi : se lever ?
  'lit-choisir': (target) => {
    if (asleep(state)) { demanderLever(); return; }
    const lit = target.dataset.lit;
    const id = /^\d+$/.test(lit) ? Number(lit) : lit;
    if (!couchages(state).includes(id)) { notify('🛏️ On ne dort que dans une pièce close (des murs tout autour et une porte) : ce lit n\'en est pas une.'); return; }
    const qui = dormeurDuLit(state, id);
    const famille = !!qui && qui !== mainCharacter(state);
    if (!famille && villageoisDe(state).some((v) => v.lit === id)) { notify('🛏️ Tu ne peux pas choisir ce lit.'); return; }
    // (le premier appui : ce lit devient le sien, sans question)
    if (state.litPrincipal === null || state.litPrincipal === undefined || !couchages(state).includes(state.litPrincipal)) { prendreLit(id); return; }
    if (litDuPrincipal(state) === id) { actionGoToBed(); return; }
    const nom = famille ? escapeHtml(memberName(state, qui.id)) : '';
    const dit = nom ? `<p class="muted">C'est le lit de ${nom} : ${nom} prendra le tien.</p>` : '';
    openModal(`
      <p class="lit-question" id="lit-question">Tu veux changer de lit ?</p>
      ${dit}
      <div class="row lit-choix">
        <button type="button" class="btn primary" data-action="lit-oui" data-lit="${escapeHtml(String(lit))}">Oui</button>
        <button type="button" class="btn" data-action="close-modal">Non</button>
      </div>`, { labelledBy: 'lit-question', className: 'modal bois lit-modal', focus: '[data-action="lit-oui"]' });
  },
  // La carte : un appui sur le personnage endormi (ou sur son lit) : « Tu veux te lever ? »
  'lit-reveil': () => {
    if (asleep(state)) demanderLever();
  },
  'lit-lever': () => {
    closeModal();
    const r = executer('nuit.lever', {});
    if (!r.ok) { notify(r.error); return; }
    setCoucher(false);
    persistState();
    refresh();
  },
  'lit-oui': (target) => {
    closeModal();
    const lit = target.dataset.lit;
    prendreLit(/^\d+$/.test(lit) ? Number(lit) : lit);
  },
});
