import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatDay, formatNumber } from '../engine/format.js';
import { asleep } from '../engine/night.js';
import { setupPending } from '../engine/depart.js';
import { countItem } from '../engine/inventory.js';
import { villageoisDe, trouverVillageois } from '../engine/villageois.js';
import { listeVocations, texteDeblocage, quiDebloque } from '../engine/vocations.js';
import '../engine/vocation-village.js';
import {
  annulerFete, feteRefus, fetesAVenirVillage, fetesDuMoisVillage, fetesParMois, fetesTenues, fixerFete, platsDisponibles,
  platsPourLaFete, villageVocation,
} from '../engine/fetes-village.js';
import { projetEnCours, projetsVillage } from '../engine/projets-village.js';
import { executer } from './commandes.js';
import { registerActions, SOMMEIL_MESSAGE } from './actions.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { itemsText } from './common.js';

/* ---------- les vocations de l'île, côté page (le chantier « l'île à bâtir », fiche I8a) ----------

   - l'onglet « Vocations » de la fenêtre « L'île » (js/ui/stage-windows.js, js/ui/chapitres.js) : chaque vocation
     enregistrée (js/engine/vocations.js listeVocations) : son score, son palier, ce qui la fait monter (ses causes), ce
     que le palier suivant donne, ses paliers ; et ce qui lui est propre (SECTIONS : pour le village, ses fêtes et ses
     projets) ;
   - les fêtes du village (js/engine/fetes-village.js) : celles qui viennent, en fixer une (un jour, les plats), en
     annuler une ; le calendrier les marque (js/ui/calendrier.js) et la fenêtre « Créer un évènement » en fixe une
     (js/ui/invitations.js) ;
   - les projets du village (js/engine/projets-village.js) : le projet en cours (les matériaux, les journées, le
     chantier à poser, qui y travaille), les autres (à lancer, fermés, finis) ;
   - au matin (watchVocations, js/ui/loop.js) : la fête d'hier, le chantier, les paliers passés, les fêtes qui viennent. */

const objetHtml = (it, n) => { const o = DATA.OBJETS[it] || { nom: it, icone: '' }; return `${n !== undefined ? `${formatNumber(n)} ` : ''}<span aria-hidden="true">${o.icone || ''}</span> ${escapeHtml(o.nom.toLowerCase())}`; };
const leJour = (jour) => (jour === state.day ? 'aujourd\'hui' : jour === state.day + 1 ? 'demain' : formatDay(jour).toLowerCase().replace(/^(\S+)/, 'le $1'));
const pourcent = (n, max) => Math.round(Math.min(1, Math.max(0, n) / Math.max(1, max)) * 100);
const barre = (n, max, label) => `<span class="bar" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pourcent(n, max)}"><span class="bar-fill" style="width:${pourcent(n, max)}%"></span></span>`;

/* -- une vocation --

   Sa carte : l'en-tête (le palier atteint, le score), le palier suivant mis en avant (la barre, ce qu'il débloque en
   pastilles), ce qui la fait monter en tableau (l'icône, le nom, les points alignés à droite, une fine barre vers le
   plafond), puis la frise de ses paliers (un appui sur une pastille : ce qu'elle donne). Les blocs <details> restent
   ouverts ou fermés d'un rendu à l'autre (js/ui/render.js). */

// « (à fabriquer à l'Atelier) », que chaque plan redit (js/engine/vocation-village.js) : une seule fois sous les pastilles.
const A_L_ATELIER = / \(à fabriquer à l'Atelier\)$/;
const deblocages = (cles) => {
  const textes = cles.map((k) => texteDeblocage(k));
  const atelier = textes.some((t) => A_L_ATELIER.test(t));
  return `<ul class="vocation-pastilles">${textes.map((t) => `<li>${escapeHtml(t.replace(A_L_ATELIER, ''))}</li>`).join('')}</ul>${atelier ? '<span class="muted vocation-note">Les plans se fabriquent à l\'Atelier.</span>' : ''}`;
};
const nomPalier = (p) => `${p.icone ? `${p.icone} ` : ''}${escapeHtml(p.nom || `Palier ${p.rang}`)}`;

function vocationHtml(v) {
  const N = v.paliers.length, s = v.suivant, base = v.palier > 0 ? v.paliers[v.palier - 1].score : 0;
  const prochain = s
    ? `<div class="vocation-suivant">
        <span class="vocation-sous-titre">Prochain palier</span>
        <strong class="vocation-suivant-nom">${nomPalier(s)}</strong>
        <span class="vocation-suivant-score"><span class="num"><strong>${formatNumber(v.score)}</strong> / ${formatNumber(s.score)} points</span><span class="muted">${s.manque ? `encore ${formatNumber(s.manque)}` : 'atteint : il se passe cette nuit'}</span></span>
        ${barre(v.score - base, s.score - base, `Vers le palier ${s.rang}`)}
        <span class="muted">Il débloque :</span>
        ${deblocages(s.debloque)}
      </div>`
    : '<p class="muted vocation-fini">✅ Tous les paliers sont atteints.</p>';
  const causes = v.causes.map((c) => {
    const d = detailCause(v.id, c);
    return `<li>
        <span class="vocation-cause-icone" aria-hidden="true">${c.icone || ''}</span>
        <span class="vocation-cause-nom">${escapeHtml(c.nom)}${d ? `<span class="muted">${escapeHtml(d)}</span>` : ''}</span>
        <span class="num vocation-pts">${formatNumber(c.valeur)}${c.max ? `<span class="muted"> / ${formatNumber(c.max)}</span>` : ''}</span>
        ${c.max ? barre(c.valeur, c.max, `${c.nom} : ${formatNumber(c.valeur)} sur ${formatNumber(c.max)}`) : ''}
      </li>`;
  }).join('');
  const frise = v.paliers.map((p) => `<details class="vocation-palier${p.atteint ? ' atteint' : ''}${s && p.rang === s.rang ? ' prochain' : ''}" name="paliers-${escapeHtml(v.id)}">
        <summary title="Palier ${p.rang} : ${escapeHtml(p.nom || '')}"><span aria-hidden="true">${p.atteint ? '✅' : p.icone || '⭐'}</span><span class="num">${formatNumber(p.score)}</span><span class="visually-hidden">${p.atteint ? ' (atteint)' : ''}</span></summary>
        <div class="vocation-palier-dit"><strong>Palier ${p.rang} : ${nomPalier(p)}</strong> <span class="muted">à ${formatNumber(p.score)} points${p.atteint ? ', atteint' : ''}</span>${deblocages(p.debloque)}</div>
      </details>`).join('');
  return `
    <div class="card vocation-card" id="vocation-${escapeHtml(v.id)}">
      <span class="card-title"><span>${v.icone} ${escapeHtml(v.nom)}</span><span class="chips"><span class="chip" title="Palier atteint">Palier ${v.palier} / ${N}</span><span class="chip num" title="Score">⭐ ${formatNumber(v.score)}</span></span></span>
      ${v.texte ? `<span class="muted">${escapeHtml(v.texte)}</span>` : ''}
      ${prochain}
      <details class="vocation-bloc" open><summary class="vocation-sous-titre">Ce qui la fait monter</summary>
        <ul class="vocation-causes">${causes}</ul>
      </details>
      <div class="vocation-frise-bloc">
        <span class="vocation-sous-titre">Les paliers <span class="muted">(un appui : ce qu'il donne)</span></span>
        <div class="vocation-frise">${frise}</div>
      </div>
    </div>`;
}

// Ce qui fait une cause, en mots (la vocation « village »), quand cela dit plus que les points : rien sinon.
function detailCause(id, c) {
  if (c.detail === undefined || c.detail === null) return '';
  if (id !== 'village') return String(c.detail);
  const n = Number(c.detail) || 0, s = n > 1 ? 's' : '';
  switch (c.id) {
    case 'bonheur': return `bonheur moyen ${n}`;
    case 'decor': return n ? `${n} objet${s} autour de la place` : 'pose bancs, réverbères et fleurs autour du puits';
    default: break;
  }
  if (!n) return '';
  switch (c.id) {
    case 'ami': return `${n} paire${s} d'amis`;
    case 'proche': return `${n} paire${s} de proches`;
    case 'fete': return `${n} fête${s} tenue${s}`;
    case 'projet': return `${n} projet${s} fini${s}`;
    case 'repas': return `${n} repas partagé${s}`;
    default: return String(n);
  }
}

/* -- le village : ses fêtes -- */

function fetesHtml() {
  const venir = fetesDuMoisVillage(state, state.day).concat(fetesDuMoisVillage(state, state.day + DATA.LUNE.JOURS_MOIS)).filter((f) => f.jour >= state.day);
  const vues = new Set();
  const lignes = venir.filter((f) => (vues.has(f.jour) ? false : vues.add(f.jour))).map((f) => {
    const plats = Object.keys(f.plats).length ? ` · ${itemsText(f.plats, 'resume')}` : '';
    const annuler = f.fixee && f.jour > state.day ? `<button type="button" class="btn small" data-action="vocation-fete-annuler" data-jour="${f.jour}">Annuler</button>` : '';
    return `<li><span class="vocation-agenda-quoi"><span class="vocation-date">${escapeHtml(leJour(f.jour))}, de ${heure(f.debut)} à ${heure(f.fin)}</span><span><span aria-hidden="true">${f.icone}</span> <strong>${escapeHtml(f.nom)}</strong></span>${plats ? `<span class="muted">${plats.replace(/^ · /, 'Les plats : ')}</span>` : ''}</span>${annuler}</li>`;
  }).join('');
  const n = platsPourLaFete(state), dispo = Object.values(platsDisponibles(state)).reduce((a, b) => a + b, 0);
  const jours = [];
  for (let d = state.day + 1; d <= state.day + DATA.LUNE.JOURS_MOIS && jours.length < 14; d++) if (!feteRefus(state, d)) jours.push(d);
  const choix = jours.map((d) => `<option value="${d}">${escapeHtml(formatDay(d))}${d === state.day + 1 ? ' (demain)' : ''}</option>`).join('');
  const refus = jours.length ? '' : feteRefus(state, state.day + 1) || 'Toutes les fêtes du mois sont fixées.';
  const tenues = fetesTenues(state), parMois = fetesParMois(state);
  return `
    <div class="card vocation-fetes">
      <span class="card-title"><span>🎉 Les fêtes</span><span class="chips"><span class="chip" title="Fêtes tenues">${formatNumber(tenues)} tenue${tenues > 1 ? 's' : ''}</span></span></span>
      <span class="muted">${parMois > 1 ? `${parMois} fêtes par mois de lune` : 'Une fête par mois de lune'} : tout le village se retrouve sur la place.</span>
      <details class="vocation-plus"><summary>Comment ça marche</summary><span class="muted">Le jour dit, tout le village vient sur la place, s'attable, cause et danse sous les lampions ; chacun s'y rapproche des autres. La veillée de pleine lune vient d'elle-même.</span></details>
      ${lignes ? `<ul class="vocation-agenda">${lignes}</ul>` : jours.length ? '<span class="muted">Aucune fête prévue.</span>' : ''}
      ${jours.length ? `<form class="vocation-fixer" data-vocation-fete>
        <div class="vocation-fixer-ligne"><label>Le jour <select name="fete-jour">${choix}</select></label>
        <button type="button" class="btn primary" data-action="vocation-fete-fixer"${dispo < n ? ' disabled' : ''}>🎉 Fixer la fête</button></div>
        <span class="muted">${n} plat${n > 1 ? 's' : ''} (un par ${Number(((DATA.VOCATIONS.village || {}).FETES.PLATS || {}).PAR) || 2} villageois), pris dans l'inventaire${dispo < n ? ` : tu n'en as que ${dispo}, cuisine d'abord` : ` (tu en as ${dispo})`}.</span>
      </form>` : `<p class="vocation-alerte">⚠️ ${escapeHtml(refus)}</p>`}
    </div>`;
}
const heure = (h) => { const m = Math.round((h % 1) * 60); return `${Math.floor(h)} h${m ? ` ${String(m).padStart(2, '0')}` : ''}`; };

/* -- le village : ses projets -- */

const coche = (ok) => `<span class="vocation-coche" aria-hidden="true">${ok ? '✅' : '⬜'}</span>`;

function projetsHtml() {
  const e = projetEnCours(state), L = projetsVillage(state);
  let encours = '';
  if (e) {
    const mat = Object.entries(e.besoin).map(([it, n]) => {
      const r = e.recu[it] || 0, ok = r >= n;
      return `<li class="${ok ? 'ok' : ''}">${coche(ok)}<span class="vocation-mat-nom"><span>${objetHtml(it)}</span>${ok ? '' : `<span class="muted">tu en as ${formatNumber(countItem(state, it))}</span>`}</span><span class="num vocation-pts">${formatNumber(r)} / ${formatNumber(n)}</span>${barre(r, n, `${(DATA.OBJETS[it] || { nom: it }).nom} : ${r} sur ${n}`)}</li>`;
    }).join('');
    const lieu = e.bloc
      ? (e.pose !== null ? [true, 'Le chantier est posé.'] : [false, 'Le chantier est dans ton inventaire : pose-le dehors avec 🔨 Construire (onglet Jardin), près de la place.'])
      : (e.lieu ? [true, 'Ils bâtiront sur la place.'] : [false, 'Il faut une place : un puits, ou une table de jardin dehors.']);
    const adultes = villageoisDe(state).filter((v) => !v.enfant);
    const equipe = adultes.map((v) => {
      const la = v.chantier === e.sorte;
      const T = v.tache && DATA.TACHES.LISTE[v.tache];
      return `<li class="${la ? 'ok' : ''}"><span class="vocation-equipe-qui"><strong>${la ? '🔨 ' : ''}${escapeHtml(v.prenom)}</strong><span class="muted">${la ? 'au chantier' : T ? `${T.icone} ${escapeHtml(T.nom)}` : 'sans tâche'}${v.repos ? ' · au repos' : ''}</span></span>
        <button type="button" class="btn small" data-action="vocation-projet-envoyer" data-id="${escapeHtml(v.id)}" data-oui="${la ? '' : '1'}">${la ? 'Rappeler' : 'Envoyer'}</button></li>`;
    }).join('');
    encours = `
      <div class="vocation-projet-encours">
        <span class="vocation-projet-tete"><strong>${e.icone} ${escapeHtml(e.nom)}</strong><span class="chip">En cours</span></span>
        <span class="muted">${escapeHtml(e.texte)}</span>
        <span class="vocation-sous-titre">Les matériaux</span>
        <ul class="vocation-materiaux">${mat}</ul>
        ${e.pret ? '' : '<button type="button" class="btn" data-action="vocation-projet-apporter">🧺 Apporter ce que j\'ai</button>'}
        <p class="vocation-condition">${coche(lieu[0])}<span>${lieu[1]}</span></p>
        <span class="vocation-sous-titre">Les journées <span class="num">${e.faites} / ${e.journees}</span> <span class="muted">(un villageois envoyé : une journée, quand tout est là${e.bloc ? ' et le chantier posé' : ''})</span></span>
        ${barre(e.faites, e.journees, 'Journées de chantier')}
        ${equipe ? `<ul class="vocation-equipe">${equipe}</ul>` : ''}
        ${e.pose === null ? '<button type="button" class="btn small vocation-abandon" data-action="vocation-projet-abandonner">Abandonner le projet</button>' : ''}
      </div>`;
  }
  const ligne = (p) => {
    const etat = p.fait ? ''
      : !p.ouvert && p.apres ? `<span class="muted">🔒 après « ${escapeHtml((L.find((x) => x.sorte === p.apres) || {}).nom || p.apres)} »</span>`
      : !p.ouvert ? (() => { const q = quiDebloque(p.palier); return `<span class="muted">🔒 ${q ? `palier ${q.rang} (${formatNumber(q.score)} points)` : 'fermé'}</span>`; })()
      : e ? '' : `<button type="button" class="btn small" data-action="vocation-projet-lancer" data-sorte="${escapeHtml(p.sorte)}">Lancer</button>`;
    const besoin = Object.entries(p.besoin).map(([it, n]) => `<li>${objetHtml(it, n)}</li>`).join('');
    const donne = p.bloc || !Object.keys(p.donne || {}).length ? '' : `<li>→ ${itemsText(p.donne, 'resume')}</li>`;
    return `<li class="${p.fait ? 'ok' : ''}"><span class="vocation-projet-tete"><span><span aria-hidden="true">${p.icone}</span> <strong>${escapeHtml(p.nom)}</strong></span>${etat}</span>
      <ul class="vocation-pastilles">${besoin}<li>${p.journees} journée${p.journees > 1 ? 's' : ''}</li>${donne}</ul></li>`;
  };
  const autres = L.filter((p) => !p.enCours);
  const groupe = (liste, titre, ouvert) => (liste.length
    ? `<details class="vocation-bloc"${ouvert ? ' open' : ''}><summary class="vocation-sous-titre">${titre} <span class="num muted">(${liste.length})</span></summary><ul class="vocation-projets-liste">${liste.map(ligne).join('')}</ul></details>`
    : '');
  return `
    <div class="card vocation-projets">
      <span class="card-title"><span>🏗️ Les projets</span></span>
      <span class="muted">Un projet à la fois : tu apportes les matériaux, les villageois que tu envoies le bâtissent.</span>
      ${encours}
      ${groupe(autres.filter((p) => p.ouvert && !p.fait), e ? 'Les suivants' : 'À lancer', !e)}
      ${groupe(autres.filter((p) => !p.ouvert && !p.fait), '🔒 Plus tard', false)}
      ${groupe(autres.filter((p) => p.fait), '✅ Finis', false)}
    </div>`;
}

const SECTIONS = { village: { titre: '🏘️ Le village', html: () => fetesHtml() + projetsHtml() } };

// L'onglet « Vocations » de la fenêtre « L'île » : les vocations d'abord, puis ce qui est propre à chacune (pour le
// village : ses fêtes et ses projets), sous son titre.
export function renderVocations() {
  const L = listeVocations(state);
  const parties = L.filter((v) => SECTIONS[v.id]).map((v) => `<h3 class="vocation-partie">${SECTIONS[v.id].titre}</h3>${SECTIONS[v.id].html()}`).join('');
  return `<div class="vocations"><p class="muted vocation-intro">L'île prend une vocation de ce que tu y bâtis : on peut les suivre toutes à la fois.</p>${L.map(vocationHtml).join('')}${parties}</div>`;
}

/* -- au matin -- */

// À chaque image (js/ui/loop.js) : une fois par jour, au réveil, ce que la nuit a fait (la fête, le chantier, les
// paliers) et les fêtes qui viennent.
export function watchVocations() {
  if (!state || setupPending(state) || asleep(state)) return;
  if (!villageoisDe(state).length) return;
  const V = villageVocation(state);
  if (V.annonce === state.day) return;
  V.annonce = state.day;
  const N = state.nuit || {};
  const f = N.feteVillage;
  if (f) notify(`${f.icone} ${f.nom} : ${f.venus > 1 ? `${f.venus} villageois sont venus` : 'un villageois est venu'} sur la place. Les liens se sont resserrés, et tout le monde s'est couché le cœur léger.`, { kind: 'succes', cible: { fenetre: 'chapitres' } });
  const c = N.chantierVillage;
  if (c && c.fini) notify(`${c.icone} ${c.nom} : c'est fini ! Le village l'a bâti ensemble${Object.keys(c.donne || {}).length ? ` ; dans ton inventaire : ${itemsText(c.donne, 'gain')}` : ''}.`, { kind: 'succes', cible: { fenetre: 'chapitres' } });
  else if (c && c.equipe.length) notify(`🔨 Le chantier (${(c.nom.toLowerCase())}) avance : ${c.faites} / ${c.journees} journées.`, { kind: 'info' });
  for (const p of N.vocations || []) {
    const v = (DATA.VOCATIONS || {})[p.id] || {};
    notify(`${v.icone || '⭐'} ${(v.nom || p.id)} : palier ${p.palier}, ${p.icone} ${p.nom} !${p.debloque.length ? ` Débloqué : ${p.debloque.map((k) => (texteDeblocage(k))).join(' · ')}.` : ''}`, { kind: 'succes', son: 'chapitre', cible: { fenetre: 'chapitres' } });
  }
  for (const x of fetesAVenirVillage(state)) notify(`${x.icone} ${x.nom} : ${leJour(x.jour)}, de ${heure(x.debut)} à ${heure(x.fin)}, sur la place. Tout le village y sera !`, { kind: 'info' });
  persistState();
}

/* -- les actions -- */

function apres(r, texte) {
  if (!r.ok) { notify(r.error, { kind: 'alerte' }); return false; }
  if (texte) notify(texte, { kind: 'info' });
  persistState();
  refresh();
  return true;
}

// (la fenêtre « Créer un évènement » : fixer la fête du village au jour choisi ; js/ui/invitations.js)
export function fixerFeteDuJour(jour) {
  if (asleep(state)) { notify(SOMMEIL_MESSAGE); return false; }
  const r = fixerFete(state, jour);
  return apres(r, r.ok ? `🎉 La fête du village est fixée ${leJour(r.fete.jour)} : ${itemsText(r.fete.plats, 'resume')} attendent sur la table. Tout le village sera prévenu.` : '');
}

registerActions({
  'vocation-fete-fixer': (target) => {
    const f = target.closest('[data-vocation-fete]') || document.querySelector('[data-vocation-fete]');
    const jour = Number(f && f.querySelector('[name="fete-jour"]') ? f.querySelector('[name="fete-jour"]').value : NaN);
    fixerFeteDuJour(jour);
  },
  'vocation-fete-annuler': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    const r = annulerFete(state, Number(target.dataset.jour));
    apres(r, r.ok ? `La fête est annulée : ${itemsText(r.plats, 'resume')} reviennent dans ton inventaire.` : '');
  },
  'vocation-projet-lancer': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    const r = executer('projetVillage.lancer', { sorte: target.dataset.sorte });
    apres(r, r.ok ? `${r.projet.icone} ${escapeHtml(r.projet.nom)} : c'est parti !${r.chantier ? ' Son chantier est dans ton inventaire : pose-le dehors (🔨 Construire, onglet Jardin).' : ''} Apporte les matériaux et envoie des villageois au chantier.` : '');
  },
  'vocation-projet-apporter': () => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    const r = executer('projetVillage.apporter', {});
    apres(r, r.ok ? `🧺 Tu as apporté ${itemsText(r.donne, 'resume')}.${r.pret ? ' Tout est là : il ne manque plus que des bras.' : ''}` : '');
  },
  'vocation-projet-envoyer': (target) => {
    const v = trouverVillageois(state, target.dataset.id);
    const oui = !!target.dataset.oui;
    const r = executer('projetVillage.envoyer', { id: target.dataset.id, oui });
    apres(r, r.ok && v ? (oui ? `🔨 ${escapeHtml(v.prenom)} ira au chantier, à la place de sa tâche.` : `${escapeHtml(v.prenom)} reprend sa tâche.`) : '');
  },
  'vocation-projet-abandonner': () => {
    const r = executer('projetVillage.abandonner', {});
    apres(r, r.ok ? `Le projet est abandonné ; ce que tu avais apporté revient dans ton inventaire${Object.keys(r.rendu).length ? ` : ${itemsText(r.rendu, 'resume')}` : ''}.` : '');
  },
});

