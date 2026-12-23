import { DATA } from '../engine/catalog.js';
import { alertEvents, alertSnapshot } from '../engine/alerts.js';
import { state } from './store.js';
import { tel } from './consent.js';
import { cibleAlerte } from './stage.js';
import { cumulSuivant } from './notif-cumul.js';
import { son } from './son.js';

/* ---------- Lot 11 : notifications légères, en pastilles ---------- */

// Une notification est une pastille ronde (le disque des notifications, son icône, un point de la couleur de sa
// sorte : vert réussite, bleu info, rouge alerte, or repas et lettre), rangée sous l'anneau des jauges, au plus
// NOTIFY_MAX ; elle reste PASTILLE_MS. Un appui sur la pastille ouvre la notification en entier (son texte, sous la
// rangée) ; un autre la referme et l'efface ; ouverte, elle reste le temps de la lire (notifyDuration). Si elle a une
// cible, un appui sur son texte mène au menu concerné. Les lecteurs d'écran lisent le texte dès qu'elle paraît
// (#toast-root est une région aria-live, non atomique : seule la notification qui arrive ou qui change est lue).
// Une notification identique à une notification affichée la remplace au lieu de s'empiler ; un geste répété
// (option `cumul` de notify) fait monter la quantité d'une seule notification.
const NOTIFY_MAX = 3;
export const PASTILLE_MS = 3000;
const OUVERTE_MS_MIN = 6000; // ouverte, au moins ce temps (le temps d'avoir touché et de lire)
// Ouverte, elle reste de quoi lire le texte (NOTIFY_MS_PAR_SIGNE par signe), entre
// NOTIFY_MS_MIN et NOTIFY_MS_MAX ; une alerte, un repas ou une lettre restent au moins
// leur durée propre.
const NOTIFY_MS_MIN = 2600;
const NOTIFY_MS_MAX = 7000;
const NOTIFY_MS_PAR_SIGNE = 60;
const NOTIFY_MS = { info: NOTIFY_MS_MIN, alerte: 5000, repas: 5000, lettre: NOTIFY_MS_MAX };

export function notifyDuration(message, kind = 'info') {
  const lecture = 1000 + String(message).length * NOTIFY_MS_PAR_SIGNE;
  const min = NOTIFY_MS[kind] || NOTIFY_MS_MIN;
  return Math.max(min, Math.min(NOTIFY_MS_MAX, lecture));
}
// Une même alerte n'est pas répétée avant ce délai (batteries qui se vident et
// se rechargent au fil des ticks, par exemple).
const ALERT_REPEAT_MS = 30000;
const lastAlertAt = new Map();
let alertState = null; // dernière photo des alertes (voir alertSnapshot)
export function setAlertState(value) {
  alertState = value;
  return value;
}
// Juste après un rattrapage hors-ligne, l'écran d'absence fait le bilan : les
// alertes des toutes premières secondes (frigo qui s'arrête sur un reste de
// charge, par exemple) seraient redondantes.
export const ALERT_MUTE_AFTER_CATCH_UP_MS = 3000;
let alertMuteUntil = 0;
export function setAlertMuteUntil(value) {
  alertMuteUntil = value;
  return value;
}

// L'unique façon d'afficher un message au joueur. `kind` : 'info' (par défaut), 'alerte',
// 'repas' ou 'lettre' ; `cible` (voir cibleAlerte) : la notification devient un bouton qui
// mène au menu concerné ; `duree` (ms) : à la place de la durée de lecture (notifyDuration) ;
// `son` : son bruit (une clé de js/son.js), à la place de celui de son genre, ou false ;
// `cumul` (fiche 10) : { cle, quantites, texte } pour un geste que le joueur répète vite. Si une
// notification de même `cle` est encore affichée, `quantites` ({ nom: nombre }, négatif pour une
// dépense) s'ajoute à ses totaux, son texte devient `texte(totaux)` et elle repart pour une durée
// complète, sans nouvelle notification ; sinon elle naît avec `texte(quantites)`. Dans ce cas
// `message` est ignoré (on peut passer null).
const SON_GENRE = { info: 'info', alerte: 'alerte', repas: 'cloche', lettre: 'reussite' };
export function notify(message, { kind = 'info', cible = null, duree = 0, son: bruit, cumul = null } = {}) {
  // chaque appui garde son bruit, même quand la notification se cumule
  if (bruit !== false) son(bruit || SON_GENRE[kind] || 'info');
  if (cumul) { notifyCumul(cumul, { kind, cible, duree }); return; }
  const root = document.getElementById('toast-root');
  for (const el of Array.from(root.children)) {
    if (el.dataset.msg === message) el.remove();
  }
  const el = toastElement(message, kind, cible);
  el.dataset.duree = String(duree || notifyDuration(message, kind));
  ajouter(root, el);
  minuter(el, PASTILLE_MS);
}

// Efface la notification au bout de `ms`, sauf si elle est ouverte (elle a alors son propre délai).
function minuter(el, ms) {
  clearTimeout(el.minuteur);
  el.minuteur = setTimeout(() => { if (!el.classList.contains('ouverte')) el.remove(); }, ms);
}

// L'icône de la pastille : le premier emoji du message, sinon celui de sa sorte.
const ICONE_SORTE = { info: '💬', alerte: '⚠', repas: '🍲', lettre: '📜' };
const EMOJI = /^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier}|[\u{1F7E5}-\u{1F7EB}\u2B1B\u2B1C])*)/u;
export function iconePastille(message, kind = 'info') {
  const m = EMOJI.exec(String(message));
  return m ? m[1] : ICONE_SORTE[kind] || ICONE_SORTE.info;
}

// L'élément d'une notification : la pastille (un bouton qui l'ouvre et la referme) et son texte (un bouton qui mène
// au menu concerné s'il a une cible).
function toastElement(message, kind, cible) {
  const el = document.createElement('div');
  el.className = `toast pastille ${kind}${cible ? ' toast-link' : ''}`;
  const rond = document.createElement('button');
  rond.type = 'button';
  rond.className = 'pastille-rond';
  rond.setAttribute('aria-expanded', 'false');
  rond.innerHTML = '<span class="pastille-ico" aria-hidden="true"></span><span class="pastille-point" aria-hidden="true"></span>';
  rond.addEventListener('click', () => basculer(el));
  const texte = document.createElement(cible ? 'button' : 'span');
  texte.className = 'toast-texte';
  if (cible) {
    texte.type = 'button';
    texte.dataset.action = 'aller';
    if (cible.page) texte.dataset.page = cible.page;
    if (cible.ecran) texte.dataset.screen = cible.ecran;
    if (cible.fenetre) texte.dataset.window = cible.fenetre;
    if (cible.onglet || cible.sous) texte.dataset.tab = cible.onglet || cible.sous;
    if (cible.ancre) texte.dataset.anchor = cible.ancre;
    texte.addEventListener('click', () => setTimeout(() => el.remove(), 0));
  } else texte.addEventListener('click', () => el.remove());
  el.append(rond, texte);
  ecrire(el, message, cible);
  return el;
}

// Ouvre la notification (son texte, le temps de le lire ; les autres se referment), ou la referme et l'efface.
function basculer(el) {
  if (el.classList.contains('ouverte')) { el.remove(); return; }
  for (const autre of Array.from(el.parentNode ? el.parentNode.children : [])) {
    if (autre !== el && autre.classList.contains('ouverte')) autre.remove();
  }
  el.classList.add('ouverte');
  el.querySelector('.pastille-rond').setAttribute('aria-expanded', 'true');
  clearTimeout(el.minuteur);
  el.minuteur = setTimeout(() => el.remove(), Math.max(OUVERTE_MS_MIN, Number(el.dataset.duree) || 0));
}

function ecrire(el, message, cible) {
  el.dataset.msg = message;
  const kind = ['alerte', 'repas', 'lettre'].find((k) => el.classList.contains(k)) || 'info';
  el.querySelector('.pastille-ico').textContent = iconePastille(message, kind);
  el.querySelector('.pastille-rond').setAttribute('aria-label', 'Notification : ' + message);
  const texte = el.querySelector('.toast-texte');
  texte.textContent = message;
  if (cible) texte.insertAdjacentHTML('beforeend', '<span class="toast-go" aria-hidden="true"> ›</span>');
}

function ajouter(root, el) {
  root.appendChild(el);
  while (root.children.length > NOTIFY_MAX) root.firstElementChild.remove();
}

// Les notifications cumulées encore suivies : cle → { el, totaux, finA, minuteur, calme }.
// Une entrée dont l'élément a quitté la pile (poussée par d'autres, touchée) ne compte plus.
const cumuls = new Map();
// Pendant une rafale d'appuis, la notification est marquée aria-busy : les lecteurs d'écran
// attendent ce délai sans nouvel appui pour lire la quantité, une seule fois, au lieu de
// « +1 », « +2 », « +3 »… à la suite.
const CUMUL_CALME_MS = 700;

function notifyCumul({ cle, quantites, texte }, { kind, cible, duree }) {
  const root = document.getElementById('toast-root');
  const t = Date.now();
  let suivi = cumuls.get(cle);
  if (suivi && !suivi.el.isConnected) suivi = null;
  const { totaux, nouvelle } = cumulSuivant(suivi, quantites, t);
  const message = texte(totaux);
  const ms = duree || notifyDuration(message, kind);
  if (nouvelle) {
    if (suivi) suivi.el.remove();
    for (const el of Array.from(root.children)) {
      if (el.dataset.msg === message) el.remove();
    }
    const el = toastElement(message, kind, cible);
    el.dataset.cumul = cle;
    // le toast se lit en entier quand sa quantité change (et non seulement le texte modifié)
    el.setAttribute('aria-atomic', 'true');
    ajouter(root, el);
    suivi = { el };
  } else {
    clearTimeout(suivi.calme);
    suivi.el.setAttribute('aria-busy', 'true');
    ecrire(suivi.el, message, cible);
    const el = suivi.el;
    suivi.calme = setTimeout(() => el.removeAttribute('aria-busy'), CUMUL_CALME_MS);
  }
  const el = suivi.el;
  suivi.totaux = totaux;
  suivi.finA = t + PASTILLE_MS;
  el.dataset.duree = String(ms);
  const fin = () => { if (cumuls.get(cle) === suivi) cumuls.delete(cle); };
  if (el.classList.contains('ouverte')) {
    clearTimeout(el.minuteur);
    el.minuteur = setTimeout(() => { el.remove(); fin(); }, Math.max(OUVERTE_MS_MIN, ms));
  } else {
    clearTimeout(el.minuteur);
    el.minuteur = setTimeout(() => { if (!el.classList.contains('ouverte')) { el.remove(); fin(); } }, PASTILLE_MS);
  }
  cumuls.set(cle, suivi);
}

// Pour js/ui/excursion.js (FermeHote.say des autres cartes) : une notification simple.
export function showToast(message, options) {
  notify(message, options);
}

function alertMessage(ev) {
  switch (ev.type) {
    case 'batteriesVides': return '🔋 Batterie vide : les machines et les ateliers attendent le soleil.';
    case 'frigoCoupe': return '🧊 Réfrigérateur hors tension : il manque d\'énergie.';
    case 'pailleManque': return `${DATA.OBJETS[DATA.PATURAGE.NOURRITURE].icone} Il manque de la paille pour les animaux cette nuit : fauche l'herbe haute (la faux en main) et jette ses fibres dans la botteleuse.`;
    default: return '';
  }
}

// Compare la situation à la précédente et annonce ce qui vient d'arriver.
export function watchAlerts() {
  const now = alertSnapshot(state);
  if (alertState && Date.now() >= alertMuteUntil) {
    const t = Date.now();
    for (const ev of alertEvents(alertState, now)) {
      const msg = alertMessage(ev);
      if (!msg || t - (lastAlertAt.get(msg) || 0) < ALERT_REPEAT_MS) continue;
      lastAlertAt.set(msg, t);
      notify(msg, { kind: 'alerte', cible: cibleAlerte(ev.type) });
      tel('alert', ev.type);
    }
  }
  alertState = now;
}
