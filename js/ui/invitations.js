import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatDay, weekdayName } from '../engine/format.js';
import { dayOfMonth, moonPhase } from '../engine/lune.js';
import { validApparence } from '../engine/family.js';
import { trouverVillageois } from '../engine/villageois.js';
import { asleep } from '../engine/night.js';
import { countItem } from '../engine/inventory.js';
import { setupPending } from '../engine/depart.js';
import { amitieAvec } from '../engine/amitie.js';
import {
  INVITATION, annulerInvitation, invitation, invitationDuMoment, invitationsAVenir, invitesModele, inviter, platsServables,
  relationsInvitables, reponsesAAnnoncer, servirRepas,
} from '../engine/invitations.js';
import { styleInfo } from '../engine/styles.js';
import { registerActions, SOMMEIL_MESSAGE } from './actions.js';
import { closeModal, openModal } from './modal.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { tel } from './consent.js';
import { feteRefus, heuresFete, platsPourLaFete } from '../engine/fetes-village.js';
import { fixerFeteDuJour } from './vocations.js';
import { persoHtml } from './famille.js';
import { plancheAvecChargement } from './apparence.js';

/* ---------- les invitations à un repas, côté page (js/engine/invitations.js) ----------

   - le calendrier (js/ui/calendrier.js) : un jour à venir se touche (« Créer un évènement ») ; ses
     évènements sont marqués 🍽️, et listés dessous (annulables) ;
   - la fenêtre « Créer un évènement » : un repas (le jour, le moment, les personnes) ou la fête du village ;
   - au matin, les réponses (watchInvitations) ; le jour dit, l'annonce des invités en route ;
   - la carte (js/carte/ferme/invites.js) : le modèle (invitesPourLaCarte), le pont (invitesDepuisCarte) : le
     personnage vient à table, la fenêtre « Servir le repas » s'ouvre.
   Fiche I6a : les villageois s'invitent aussi ; le message passe de porte en porte (plus
   d'Achille quand on n'invite que des villageois) ; la fiche d'un villageois ouvre la fenêtre, lui déjà coché. */

// (le messager : le message passe de porte en porte)

const MOMENTS = INVITATION.MOMENTS;
const liste = (noms) => (noms.length < 2 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`);
const leJour = (jour) => (jour === state.day ? 'aujourd\'hui' : jour === state.day + 1 ? 'demain' : formatDay(jour).toLowerCase().replace(/^(\S+)/, 'le $1'));

/* -- le calendrier -- */

// Les jours du calendrier qui ont un évènement : { jour: [invitation] }.
export function evenementsParJour() {
  const out = {};
  for (const inv of invitationsAVenir(state)) (out[inv.jour] = out[inv.jour] || []).push(inv);
  return out;
}

// Peut-on créer un évènement ce jour-là ?
export function jourInvitable(jour) {
  return jour >= state.day + INVITATION.DELAI[0] && jour <= state.day + INVITATION.DELAI[1];
}

function etatTexte(inv) {
  if (inv.etat === 'envoyee') return '✉️ Le message passe de porte en porte : réponses demain matin';
  if (inv.etat === 'servie') return '😊 Repas partagé';
  const oui = inv.invites.filter((q) => q.reponse === 'oui').map((q) => escapeHtml(q.prenom));
  const non = inv.invites.filter((q) => q.reponse === 'non').map((q) => escapeHtml(q.prenom));
  return [oui.length ? `✅ ${liste(oui)} ${oui.length > 1 ? 'viendront' : 'viendra'}` : '', non.length ? `❌ ${liste(non)} ne ${non.length > 1 ? 'pourront' : 'pourra'} pas` : ''].filter(Boolean).join(' · ') || 'Personne ne viendra';
}

// Sous la grille du calendrier : les évènements à venir, et de quoi en créer un.
export function renderEvenements() {
  const L = invitationsAVenir(state);
  const lignes = L.map((inv) => {
    const M = MOMENTS[inv.moment], qui = inv.invites.map((q) => escapeHtml(q.prenom));
    const annulable = inv.etat !== 'servie' && !(inv.jour === state.day && invitationDuMoment(state) === inv);
    return `<li class="evt"><span class="evt-quand"><span aria-hidden="true">🍽️</span> <strong>${escapeHtml(formatDay(inv.jour))}</strong>, ${M.icone} ${M.nom}</span>
      <span>Avec ${liste(qui)}.</span><span class="muted">${etatTexte(inv)}</span>
      ${annulable ? `<button type="button" class="btn evt-annuler" data-action="evt-annuler" data-id="${inv.id}">Annuler</button>` : ''}</li>`;
  }).join('');
  return `
    <div class="evenements" id="evenements">
      <strong class="evt-titre">🍽️ Évènements</strong>
      ${lignes ? `<ul class="evt-liste">${lignes}</ul>` : '<span class="muted">Aucun évènement prévu. Touche un jour à venir pour inviter des amis à un repas.</span>'}
      <button type="button" class="btn primary" data-action="evt-open" data-jour="${state.day + 1}">＋ Créer un évènement</button>
    </div>`;
}

/* -- la fenêtre « Créer un évènement » -- */

// Un tableau d'affichage en liège (scripts/ui/fenetres_foyer.py, css/jeu.css « le tableau des évènements ») : quatre
// papiers punaisés — quoi (un repas, la fête du village), quand (les jours à venir, en frise), à quelle heure, avec qui
// (les portraits) —, puis ce qui va se passer et le bouton qui envoie. `coche` : « hameau|id », déjà coché (plusieurs,
// séparés par des virgules : tout un foyer).
function openEvenement(jour, coche = null) {
  const j = jourInvitable(jour) ? jour : state.day + 1;
  const R = relationsInvitables(state), deja = new Set(String(coche || '').split(',')), evts = evenementsParJour();
  const jours = Array.from({ length: INVITATION.DELAI[1] - INVITATION.DELAI[0] + 1 }, (_, k) => state.day + INVITATION.DELAI[0] + k)
    .map((d) => `<label class="evt-jour${evts[d] ? ' pris' : ''}" title="${escapeHtml(formatDay(d))}${evts[d] ? ' : un repas est déjà prévu' : ''}"><input type="radio" name="evt-jour" value="${d}"${d === j ? ' checked' : ''}>
      <span aria-hidden="true">${escapeHtml(weekdayName(d).slice(0, 3))}.</span><strong class="num" aria-hidden="true">${dayOfMonth(d)}</strong><span aria-hidden="true">${evts[d] ? '🍽️' : moonPhase(d).icone}</span><span class="visually-hidden">${escapeHtml(formatDay(d))}</span></label>`).join('');
  const moments = Object.entries(MOMENTS).map(([id, M], k) => `<label class="evt-carte"><input type="radio" name="evt-moment" value="${id}"${k === 0 ? ' checked' : ''}><span aria-hidden="true">${M.icone}</span> <strong>${M.nom.replace(/^le /, '').replace(/^./, (c) => c.toUpperCase())}</strong> <span class="num">${M.heure} h</span></label>`).join('');
  const gens = R.map((r) => {
    const v = trouverVillageois(state, r.id), t = `${r.prenom}, ${r.metier.toLowerCase()} (${r.nomPalier})`;
    return `<label class="evt-invite" title="${escapeHtml(t)}"><input type="checkbox" name="evt-qui" value="${escapeHtml(r.hameau)}|${escapeHtml(r.id)}" aria-label="${escapeHtml(t)}"${deja.has(`${r.hameau}|${r.id}`) ? ' checked' : ''}>
      ${v ? `<span class="villageois-portrait evt-portrait">${persoHtml(v.perso, !!v.enfant, '', '', v.apparence ? plancheAvecChargement(validApparence(v.apparence, !!v.enfant), !!v.enfant) : null)}</span>` : ''}
      <strong>${escapeHtml(r.prenom)}</strong><span class="evt-coeurs" aria-hidden="true">${'💛'.repeat(Math.max(0, Math.min(4, r.palier))) || '·'}</span></label>`;
  }).join('');
  const dlg = openModal(`
    <div class="accueil-cadre-haut"><h2 id="evt-titre">Créer un évènement</h2>
      <button type="button" class="cadre-fermer" data-action="close-modal" aria-label="Fermer" title="Fermer">✕</button></div>
    <form class="accueil-cadre-corps evt-form" data-evt-form>
      <fieldset class="evt-papier"><legend>Quoi ?</legend><div class="evt-cartes">
        <label class="evt-carte"><input type="radio" name="evt-sorte" value="repas" checked><span aria-hidden="true">🍽️</span> <strong>Un repas</strong></label>
        <label class="evt-carte"><input type="radio" name="evt-sorte" value="fete"><span aria-hidden="true">🎉</span> <strong>La fête du village</strong></label></div>
      </fieldset>
      <fieldset class="evt-papier"><legend>Quand ?</legend><div class="evt-jours">${jours}</div>
        <div class="evt-cartes evt-pour-repas">${moments}</div>
      </fieldset>
      <fieldset class="evt-papier evt-pour-repas"><legend>Avec qui ? <span class="num" id="evt-compte"></span></legend>
        ${gens ? `<div class="evt-gens">${gens}</div>` : '<p>Tu ne connais encore personne : un villageois viendra par le bac.</p>'}
      </fieldset>
      <p class="evt-papier evt-resume" id="evt-resume" aria-live="polite"></p>
      <button type="button" class="btn primary evt-envoyer evt-pour-repas" data-action="evt-inviter">✉️ Envoyer l'invitation</button>
      <button type="button" class="btn primary evt-envoyer evt-pour-fete" data-action="evt-fete">🎉 Fixer la fête</button>
    </form>
    <div class="accueil-cadre-bas"></div>`, { labelledBy: 'evt-titre', className: 'modal accueil-cadre cadre-evenement', focus: '[name="evt-sorte"]:checked', preventScroll: true });
  const f = dlg.querySelector('[data-evt-form]');
  f.addEventListener('change', () => majEvenement(f));
  majEvenement(f);
  const choisi = f.querySelector('.evt-jour:has(input:checked)'), frise = f.querySelector('.evt-jours');
  if (choisi && frise) frise.scrollLeft = choisi.offsetLeft - (frise.clientWidth - choisi.offsetWidth) / 2;
}

// Ce que le tableau dit des choix faits : les papiers du repas ou de la fête, le compte des invités (au plus
// INVITES_MAX : les autres portraits se ferment), la phrase du bas, ce qui manque (le bouton se ferme).
function majEvenement(f) {
  const fete = f.querySelector('[name="evt-sorte"]:checked').value === 'fete';
  const jour = Number(f.querySelector('[name="evt-jour"]:checked').value);
  const M = MOMENTS[f.querySelector('[name="evt-moment"]:checked').value];
  const cases = [...f.querySelectorAll('[name="evt-qui"]')], qui = cases.filter((x) => x.checked);
  f.classList.toggle('fete', fete);
  for (const x of cases) x.disabled = !x.checked && qui.length >= INVITATION.INVITES_MAX;
  f.querySelector('#evt-compte').textContent = `${qui.length} / ${INVITATION.INVITES_MAX}`;
  const noms = qui.map((x) => escapeHtml((trouverVillageois(state, x.value.split('|')[1]) || {}).prenom || ''));
  const [H0, H1] = heuresFete('mois'), refus = fete ? feteRefus(state, jour) : null;
  f.querySelector('#evt-resume').innerHTML = fete
    ? refus ? `<span aria-hidden="true">⚠️</span> ${escapeHtml(refus)}`
      : `Tout le village sur la place, ${leJour(jour)}, de ${H0} h à ${H1} h. Il faut <strong>${platsPourLaFete(state)} plats cuisinés</strong>.`
    : qui.length ? `Un repas avec <strong>${liste(noms)}</strong>, ${leJour(jour)} à ${M.heure} h. Les réponses arrivent demain matin ; le jour dit, touche la table pour servir.`
      : 'Choisis au moins une personne.';
  f.querySelector('[data-action="evt-inviter"]').disabled = !qui.length;
  f.querySelector('[data-action="evt-fete"]').disabled = !!refus;
}

/* -- au matin, le jour dit -- */

// À chaque image (js/ui/loop.js) : les réponses rapportées par Achille (au matin) ; l'annonce des invités qui
// arrivent.
export function watchInvitations() {
  if (!state || setupPending(state) || asleep(state)) return;
  const R = reponsesAAnnoncer(state);
  for (const r of R) {
    if (r.oui.length) tel('creation', 'invitation_acceptee', r.oui.length);   // (F0-7 : les invités qui viennent)
    const M = MOMENTS[r.moment];
    const oui = r.oui.map(escapeHtml), non = r.non.map(escapeHtml);
    const quand = `${M.nom} ${leJour(r.jour)}`;
    const porte = '✉️ Ton invitation a fait le tour des portes';
    const texte = oui.length
      ? `${porte} pour ${quand} : ${liste(oui)} ${oui.length > 1 ? 'viendront' : 'viendra'} avec plaisir${non.length ? ` ; ${liste(non)} ne ${non.length > 1 ? 'pourront' : 'pourra'} pas` : ''}.`
      : `${porte} pour ${quand} : ${liste(non)} ne ${non.length > 1 ? 'pourront' : 'pourra'} pas venir, cette fois.`;
    notify(texte, { kind: 'info', cible: { fenetre: 'calendrier' } });
  }
  const inv = invitationDuMoment(state);
  let sauve = R.length > 0;
  if (inv && !inv.prevenu) {
    inv.prevenu = true;
    sauve = true;
    const oui = inv.invites.filter((q) => q.reponse === 'oui').map((q) => escapeHtml(q.prenom));
    notify(`🍽️ ${liste(oui)} ${oui.length > 1 ? 'arrivent' : 'arrive'} pour ${MOMENTS[inv.moment].nom} (${MOMENTS[inv.moment].heure} h)  : touche la table pour servir le repas !`, { kind: 'info' });
  }
  if (sauve) { persistState(); refresh(); }
}

/* -- la carte -- */

// Pour le modèle de la carte : l'invitation du moment (js/engine/invitations.js invitesModele), ou null.
export function invitesPourLaCarte() {
  return invitesModele(state);
}

let terrasse = false;

// Le pont de la carte : `geste` « table » (le personnage vient à table : la fenêtre « Servir le repas » ;
// `o.terrasse` : la table est une table de jardin).
export function invitesDepuisCarte(geste, o = {}) {
  if (geste !== 'table') return null;
  const inv = invitationDuMoment(state);
  if (!inv || inv.etat !== 'repondue' || asleep(state)) return null;
  if (document.querySelector('#modal-root .repas-modal')) return null;
  terrasse = !!o.terrasse;
  openServir(inv);
  return true;
}

function openServir(inv) {
  const P = platsServables(state), R = INVITATION.REPAS;
  const invites = inv.invites.filter((q) => q.reponse === 'oui');
  const amis = invites.map((q) => amitieAvec(state, q.hameau, q.id)).filter(Boolean);
  const marques = (it) => amis.map((A) => {
    const g = A.gouts[it];
    return g === 'adore' ? `❤️ ${escapeHtml(A.prenom)}` : g === 'aime' ? `👍 ${escapeHtml(A.prenom)}` : g === 'deteste' ? `👎 ${escapeHtml(A.prenom)}` : '';
  }).filter(Boolean).join(' ');
  const plats = P.map((it) => {
    const o = DATA.OBJETS[it], m = marques(it);
    return `<label class="evt-choix repas-plat"><input type="checkbox" name="repas-plat" value="${it}"> <span aria-hidden="true">${o.icone}</span> ${escapeHtml(o.nom)} <span class="muted num">×${countItem(state, it)}</span>${m ? ` <span class="repas-gouts">${m}</span>` : ''}</label>`;
  }).join('');
  openModal(`
    <h2 id="repas-titre">🍽️ ${MOMENTS[inv.moment].nom[0].toUpperCase() + MOMENTS[inv.moment].nom.slice(1)} avec ${liste(invites.map((q) => escapeHtml(q.prenom)))}</h2>
    <form class="evt-form" data-evt-form>
      <p>${terrasse ? 'Sur ta terrasse, à la table de jardin.' : 'À ta table.'} Que sers-tu ? (${R.PLATS_MAX} plats au plus, un de chaque)</p>
      <div class="repas-plats">${plats || '<p class="muted">Rien à servir : un plat cuisiné, un fruit, une conserve. Un repas tout simple fait plaisir aussi.</p>'}</div>
      <p class="muted">Un plat qu'ils aiment rapproche davantage ; la famille, attablée avec eux, sera plus heureuse cette nuit.</p>
      <div class="evt-boutons">
        <button type="button" class="btn primary" data-action="repas-servir" data-id="${inv.id}">🍽️ Servir le repas</button>
        <button type="button" class="btn" data-action="close-modal">Pas encore</button>
      </div>
    </form>`, { labelledBy: 'repas-titre', className: 'modal bois evt-modal repas-modal' });
}

const formDe = (target) => (target.closest('[data-evt-form]') || document.querySelector('#modal-root [data-evt-form]'));

registerActions({
  'evt-open': (target) => {
    openEvenement(Number(target.dataset.jour), target.dataset.qui || null);
  },
  'evt-inviter': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    const f = formDe(target);
    if (!f) return;
    const jour = Number(f.querySelector('[name="evt-jour"]:checked').value);
    const moment = (f.querySelector('[name="evt-moment"]:checked') || {}).value;
    const qui = [...f.querySelectorAll('[name="evt-qui"]:checked')].map((x) => { const [hameau, id] = x.value.split('|'); return { hameau, id }; });
    const r = inviter(state, jour, moment, qui);
    if (!r.ok) { notify(r.error, { son: 'erreur' }); return; }
    tel('creation', 'invitation');   // (F0-7)
    closeModal();
    persistState();
    refresh();
    const M = MOMENTS[moment];
    const qui2 = liste(r.invitation.invites.map((q) => escapeHtml(q.prenom)));
    notify(`✉️ Ton invitation pour ${M.nom} ${leJour(jour)} passe de porte en porte, chez ${qui2} : les réponses demain matin.`, { kind: 'info' });
  },
  // (fiche I8a : la fête du village, le jour choisi : js/ui/vocations.js)
  'evt-fete': (target) => {
    const f = formDe(target);
    if (!f) return;
    if (fixerFeteDuJour(Number(f.querySelector('[name="evt-jour"]:checked').value))) closeModal();
  },
  'evt-annuler': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    const inv = invitation(state, target.dataset.id);
    const r = annulerInvitation(state, target.dataset.id);
    if (!r.ok) { notify(r.error, { son: 'erreur' }); return; }
    persistState();
    refresh();
    if (inv) notify(`Invitation annulée${inv.etat === 'repondue' ? (' : tes invités en seront prévenus') : ''}.`, { kind: 'info' });
  },
  'repas-servir': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    const f = formDe(target);
    const plats = f ? [...f.querySelectorAll('[name="repas-plat"]:checked')].map((x) => x.value) : [];
    const r = servirRepas(state, target.dataset.id, plats, terrasse);
    if (!r.ok) { notify(r.error, { son: 'erreur' }); return; }
    closeModal();
    persistState();
    refresh();
    const servis = r.plats.map((it) => `${DATA.OBJETS[it].icone} ${escapeHtml(DATA.OBJETS[it].nom)}`);
    const qui = r.invites.map((x) => `${escapeHtml(x.prenom)} +${x.points}`).join(', ');
    notify(`🍽️ ${servis.length ? `Au menu : ${servis.join(', ')}.` : 'Un repas tout simple.'} 💛 ${qui}. La famille est heureuse de ce moment partagé.`, { kind: 'info' });
    // (ceux qui ont admiré le coin de la table, de leur style : js/engine/styles.js)
    for (const x of r.invites.filter((i) => i.admire)) {
      const st = styleInfo(x.style);
      if (st) notify(`${st.icone} ${x.prenom} adore ce coin ${st.adj} : c'est tout à fait son style !`, { kind: 'info' });
    }
    for (const x of r.invites) if (x.emotion && window.FarmStage && window.FarmStage.emotion) window.FarmStage.emotion(x.id, x.emotion);
  },
});
