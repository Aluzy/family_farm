// fiche-membre.js — fiche 11 : la fiche de chaque membre de la famille, en haut de la fenêtre
// Famille (le croquis du joueur, docs/fiches/11-croquis.jpg). En bas, un onglet par membre : le
// personnage principal d'abord, puis les adultes, puis les enfants. Au-dessus, à gauche, une
// colonne de cases d'équipement (EQUIPEMENT.CASES ; le personnage principal en a une de plus, sa
// tente) ; au milieu, le membre en pied dans un cadre, avec ce qu'il porte (les calques
// de assets/personnages/equipement.png, scripts/personnage/equipement.py) ; à droite, ses jauges ;
// sous lui, une barre : son prénom et son rôle, ou ce qu'il fait.
//
// Une case vide s'ouvre sur le choix des pièces de l'inventaire qui lui vont ; une case pleine rend
// la pièce à l'inventaire. Le moteur : js/engine/equipement.js. (Le sac à provisions s'en est allé, F21 : le sac
// du joueur et ses cases, js/ui/inventaire.js, le coffre, js/ui/coffre.js.)

import { DATA } from '../engine/catalog.js';
import { findMember, memberName } from '../engine/family.js';
import { mainCharacter } from '../engine/depart.js';
import { memberHappiness } from '../engine/bonheur.js';
import { jaugeMembre } from '../engine/repas.js';
import { gestesEnMain } from './energie.js';
import { asleep } from '../engine/night.js';
import { casesDuSac, casesPrises } from '../engine/inventory.js';
import {
  casesMembre, choixPieces, enExpedition, equiper, pieceDef, piecesEquipement, poserTente, retirerPiece, retirerTente,
  tentePortee,
} from '../engine/equipement.js';
import { escapeHtml, formatNumber } from '../engine/format.js';
import { state } from './store.js';
import { tel } from './consent.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { registerActions } from './actions.js';
import { closeModal, openModal } from './modal.js';
import { applyResult } from './game-actions.js';
import { membrePortraitHtml } from './famille.js';
import { helpBtn } from './aide.js';
import { competencesHtml } from './competences.js';

// Le membre dont la fiche est ouverte (son id) ; le personnage principal par défaut.
let ficheId = null;

// Les membres dans l'ordre des onglets : le principal, les adultes, les enfants.
export function ordreFiches() {
  const p = mainCharacter(state), ms = state.famille.membres;
  return [p, ...ms.filter((m) => m !== p && !m.enfant), ...ms.filter((m) => m !== p && m.enfant)].filter(Boolean);
}

function membreOuvert() {
  const liste = ordreFiches();
  return liste.find((m) => m.id === ficheId) || liste[0] || null;
}

const estPrincipal = (m) => !!m && mainCharacter(state) === m;
const nomHtml = (m) => escapeHtml(memberName(state, m.id));

/* -- le dessin : le personnage et ses calques -- */

// L'adresse de la planche des calques d'équipement (avec l'empreinte du site en ligne).
function calquesSrc() {
  const file = 'personnages/equipement.png', v = window.FERME_ASSET_VERSIONS;
  return `assets/${file}${v && v[file] ? `?v=${v[file]}` : ''}`;
}

// L'ordre où les pièces se dessinent l'une sur l'autre : les pieds, le corps, les mains, la tête.
const ORDRE_PLACES = ['pieds', 'corps', 'mains', 'tete'];

// Le membre en pied (la case idle_bas_0 de sa planche) et, par-dessus, un calque par pièce portée :
// la rangée de la pièce dans la planche des calques (l'ordre de EQUIPEMENT.PIECES), la colonne de son
// âge (adulte, enfant).
function persoEquipeHtml(m) {
  const enfant = !!m.enfant, pieces = casesMembre(state, m.id).filter(Boolean);
  pieces.sort((a, b) => ORDRE_PLACES.indexOf(pieceDef(a).place) - ORDRE_PLACES.indexOf(pieceDef(b).place));
  const rangs = piecesEquipement();
  // (chaque calque en deux : le haut du corps, qui descend d'un pixel quand il respire, et le bas : le
  // portrait est vivant, persoHtml, css/jeu.css .fiche-calque.haut)
  const calque = (item, part) => `<span class="perso-px fiche-calque ${part}" style="background-image: url('${calquesSrc()}'); background-position: ${enfant ? 'calc(var(--s) / -2)' : '0'} calc(var(--s) * -${rangs.indexOf(item)})"></span>`;
  const calques = pieces.map((item) => calque(item, 'bas') + calque(item, 'haut')).join('');
  return `<span class="fiche-perso${enfant ? ' enfant' : ''}" aria-hidden="true">${membrePortraitHtml(m, true)}${calques}</span>`;
}

/* -- les jauges -- */

function barre(icone, nom, v, max, bas = false) {
  const pct = Math.max(0, Math.min(100, Math.round((v / max) * 100)));
  return `<span class="fiche-jauge" title="${nom} : ${formatNumber(Math.floor(v))} / ${formatNumber(max)}">
      <span class="fiche-jauge-nom"><span aria-hidden="true">${icone}</span> ${nom}</span>
      <span class="bar" role="progressbar" aria-label="${nom}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.floor(v)}"><span class="bar-fill${bas ? ' warn' : ''}" style="width:${pct}%"></span></span>
      <span class="num muted">${formatNumber(Math.floor(v))}</span>
    </span>`;
}

function jaugesHtml(m) {
  const B = DATA.BONHEUR.MAX;
  if (estPrincipal(m)) {
    // (F21 : le sac du joueur, ses cases prises ; plein, ce qu'il prend tombe au sol)
    const g = gestesEnMain(), prises = casesPrises(state.inventaire), cases = casesDuSac(state);
    return barre(g.icone, `Gestes avec ${g.nom}`, g.reste, g.max, g.reste < g.max / 4)
      + barre('😊', 'Bonheur', memberHappiness(m), B, memberHappiness(m) < B / 4)
      + barre('🎒', 'Sac (cases)', prises, cases, prises >= cases);
  }
  const F = DATA.FAMILLE.FAIM, j = jaugeMembre(m);
  return barre('🍽️', 'Faim', j, F.MAX, j <= F.SEUIL) + barre('😊', 'Bonheur', memberHappiness(m), B, memberHappiness(m) < B / 4);
}

// Sous le portrait : son prénom et son rôle, ou ce qu'il fait.
function roleTexte(m) {
  if (asleep(state)) return 'dort';
  if (estPrincipal(m)) return enExpedition(state) ? 'en expédition' : 'personnage principal';
  if (m.affame) return 'a faim';
  return m.enfant ? 'enfant' : 'adulte';
}

/* -- les cases -- */

function caseHtml(m, k, item) {
  const nom = memberName(state, m.id);
  if (!item) {
    return `<button type="button" class="fiche-case vide" data-action="fiche-case" data-id="${m.id}" data-case="${k}" aria-label="Case ${k + 1} vide : équiper ${escapeHtml(nom)}" title="Équiper"><span aria-hidden="true">＋</span></button>`;
  }
  const o = DATA.OBJETS[item];
  return `<button type="button" class="fiche-case" data-action="fiche-case" data-id="${m.id}" data-case="${k}" aria-label="${o.nom} : retirer" title="${o.nom} — ${effetTexte(item)} Touche pour la retirer."><span class="fiche-case-icone" aria-hidden="true">${o.icone}</span></button>`;
}

// Le récit, lot 8 : la case de la tente : portée, ou vide ; un appui la prend de
// l'inventaire, ou la range.
function caseTenteHtml() {
  const o = DATA.OBJETS[DATA.EQUIPEMENT.TENTE];
  if (!tentePortee(state)) return `<button type="button" class="fiche-case tente vide" data-action="fiche-tente" aria-label="Case de la tente, vide : prendre la tente de l'inventaire" title="Tente"><span aria-hidden="true">${o.icone}</span></button>`;
  return `<button type="button" class="fiche-case tente" data-action="fiche-tente" aria-label="${o.nom} : portée (pour dormir loin de la ferme). La ranger" title="${o.nom} : portée"><span class="fiche-case-icone" aria-hidden="true">${o.icone}</span></button>`;
}

// Ce que fait une pièce, en une phrase (d'après data/equipement.json).
export function effetTexte(item) {
  const p = pieceDef(item);
  if (!p) return '';
  const O = DATA.PERSONNAGE.GESTES.OUTILS;
  const out = [];
  if (p.gestes) {
    const n = [...new Set(Object.values(p.gestes))];
    const outils = Object.keys(p.gestes).map((o) => (O[o] ? O[o].nom : o));
    out.push(`${n.length === 1 ? `+${n[0]} ${n[0] > 1 ? 'gestes' : 'geste'}` : 'des gestes de plus'} par jour pour ${outils.slice(0, -1).join(', ')}${outils.length > 1 ? ' et ' : ''}${outils[outils.length - 1]}${p.soleil ? ` au soleil (${p.soleil[0]} h à ${p.soleil[1]} h)` : ''}`);
  }
  if (p.tous) out.push(`+${p.tous} ${p.tous > 1 ? 'gestes' : 'geste'} par jour à chaque outil${p.horsFerme ? ' loin de la ferme' : ''}`);
  if (p.vueNuit) out.push(`voit ${p.vueNuit === 150 ? 'une fois et demie' : `${p.vueNuit} %`} plus loin la nuit dans le grand monde`);
  if (p.pied) out.push(`plus vite à pied dans ${Object.keys(p.pied).map((b) => ({ foret: 'la forêt', lande: 'la lande', plage: 'la plage' }[b] || b)).join(', ')}`);
  if (p.faimMarche) out.push(`pour un autre membre, −${p.faimMarche} % de faim en marchant`);
  if (p.faimAide) out.push(`pour un autre membre, −${p.faimAide} % de faim quand il aide`);
  const t = out.join(' ; ');
  return t ? t.charAt(0).toUpperCase() + t.slice(1) + '.' : '';
}

/* -- la fiche -- */

function ongletsHtml(ouvert) {
  return `<div class="fiche-onglets" role="tablist" aria-label="Membres de la famille">${ordreFiches().map((m) => {
    const on = m === ouvert;
    return `<button type="button" class="fiche-onglet${on ? ' active' : ''}" role="tab" aria-selected="${on}" data-action="fiche-onglet" data-id="${m.id}">${estPrincipal(m) ? '<span aria-hidden="true">⭐</span> ' : ''}<span class="member-name">${nomHtml(m)}</span></button>`;
  }).join('')}</div>`;
}

export function renderFicheMembre() {
  const m = membreOuvert();
  if (!m) return '';
  const cases = casesMembre(state, m.id).map((item, k) => caseHtml(m, k, item)).join('') + (estPrincipal(m) ? caseTenteHtml() : '');
  return `
    <section class="fiche-membre" aria-label="Fiche de ${nomHtml(m)}">
      <div class="fiche-corps">
        <div class="fiche-cases" role="group" aria-label="Équipement">${cases}</div>
        <div class="fiche-centre">
          <div class="fiche-cadre">${persoEquipeHtml(m)}</div>
          <p class="fiche-nom"><strong class="member-name">${nomHtml(m)}</strong> <span class="muted">· ${roleTexte(m)}</span></p>
          <button type="button" class="btn fiche-apparence" data-action="member-edit" data-id="${m.id}" data-personnaliser="1">🎨 Apparence</button>
        </div>
        <div class="fiche-jauges">${jaugesHtml(m)}<span class="fiche-aide">${helpBtn('equipement')}</span></div>
      </div>
      ${estPrincipal(m) ? `<details class="fiche-competences"><summary>🏅 Compétences</summary>${competencesHtml(state)}</details>` : ''}
      ${ongletsHtml(m)}
    </section>`;
}

/* -- le choix d'une pièce (une case vide) -- */

function openChoix(id, k) {
  const m = findMember(state, id);
  if (!m) return;
  tel('modal', 'equipement');
  const choix = choixPieces(state, id, k);
  const lignes = choix.length ? choix.map(({ item, n, refus }) => {
    const o = DATA.OBJETS[item];
    return `<li class="choix-piece${refus ? ' non' : ''}">
        <span class="item-icon" aria-hidden="true">${o.icone}</span>
        <span class="choix-piece-texte"><strong>${o.nom}</strong> <span class="num muted">× ${n}</span><span class="muted">${refus ? escapeHtml(refus) : effetTexte(item)}</span></span>
        <button type="button" class="btn${refus ? '' : ' primary'}" data-action="fiche-equiper" data-id="${id}" data-case="${k}" data-item="${item}"${refus ? ' disabled' : ''}>Équiper</button>
      </li>`;
  }).join('') : '';
  openModal(`
    <h2 id="choix-title">🧰 Équiper ${nomHtml(m)}</h2>
    ${lignes ? `<ul class="choix-pieces">${lignes}</ul>` : `<p class="muted">Aucune pièce d'équipement dans l'inventaire. Elles se fabriquent à l'Atelier (onglet Équipement) : ${piecesEquipement().map((i) => DATA.OBJETS[i].icone).join(' ')}.</p>`}
    <p class="muted">Une pièce par place (tête, corps, mains, pieds)${m.enfant ? ' ; un enfant porte seulement ce qui existe à sa taille' : ''}.</p>
    <div class="row"><button type="button" class="btn" data-action="close-modal" id="choix-close">Fermer</button></div>`, { labelledBy: 'choix-title', className: 'modal choix-modal', focus: '#choix-close', preventScroll: true });
}

/* ---------- les actions de la fiche (voir ui/actions.js) ---------- */

function apres(r) {
  if (r && r.ok) persistState();
  refresh();
  return r;
}

registerActions({
  'fiche-onglet': (target) => {
    ficheId = target.dataset.id;
    refresh();
  },
  'fiche-case': (target) => {
    const id = target.dataset.id, k = Number(target.dataset.case);
    const item = casesMembre(state, id)[k];
    if (!item) { openChoix(id, k); return; }
    const r = applyResult(retirerPiece(state, id, k));
    if (r.ok) { persistState(); notify(`${DATA.OBJETS[item].icone} ${DATA.OBJETS[item].nom} : retiré, rangé dans l'inventaire.`); }
  },
  'fiche-equiper': (target) => {
    const r = applyResult(equiper(state, target.dataset.id, target.dataset.item, Number(target.dataset.case)));
    if (r.ok) {
      persistState();
      closeModal();
      notify(`${DATA.OBJETS[r.item].icone} ${memberName(state, target.dataset.id)} porte : ${DATA.OBJETS[r.item].nom.toLowerCase()}.`);
    }
  },
  // le récit, lot 8 : la tente, portée ou rangée
  'fiche-tente': () => {
    const portee = tentePortee(state);
    const r = apres(applyResult(portee ? retirerTente(state) : poserTente(state)));
    if (r.ok) notify(portee ? '⛺ La tente est rangée dans l\'inventaire.' : '⛺ Tu portes ta tente : loin de la ferme, la nuit, tu dormiras là où tu es (Dormir).');
  },
});
