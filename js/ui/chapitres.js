import { DATA } from '../engine/catalog.js';
import { acknowledgeChapter, chapterCount, chapterProgress } from '../engine/campaign.js';
import { formatNumber } from '../engine/format.js';
import { state } from './store.js';
import { refresh } from './render.js';
import { registerActions } from './actions.js';
import { helpBtn } from './aide.js';
import { escapeHtml } from '../engine/format.js';
import { styleDe, styleInfo } from '../engine/styles.js';
import { listeDesChapitres } from '../engine/paliers.js';
import { notify } from './toasts.js';
import { subtabsHtml } from './inventaire.js';
import { renderVocations } from './vocations.js';
import { reputationHtml } from './reputation.js';

/* ---------- les paliers de l'île (la mécanique des chapitres : js/engine/campaign.js) ---------- */

export function objectiveValueText(o) {
  const n = (x) => formatNumber(Math.floor(x));
  switch (o.type) {
    case 'pontes': return `${n(o.valeur)} / ${formatNumber(o.cible)} nuits`;
    // version 1.12 : étapes faites ou pas (maison, achats, houe, Silo, premier semis ou récolte)
    case 'maison': case 'houe': case 'silo':
      return o.ok ? '✅' : '';
    case 'niveau': return `niv. ${n(o.valeur)} / ${formatNumber(o.cible)}`;
    case 'ventesPort': return `${n(o.valeur)} / ${formatNumber(o.cible)} 💰`;
    // le chantier « l'île à bâtir » (fiche I7a) : le niveau du port
    case 'portNiveau': return `niv. ${n(o.valeur)} / ${formatNumber(o.cible)}`;
    default: return `${n(o.valeur)} / ${formatNumber(o.cible)}`;
  }
}

// FLU-36 : une tâche oui/non (cible 1) n'a que sa case, sans barre de progression.
function objectiveHtml(o) {
  return `
    <li class="objective${o.ok ? ' ok' : ''}">
      <span class="objective-line"><span class="objective-label">${o.ok ? '✅' : '⬜'} ${o.libelle}</span><span class="objective-value">${objectiveValueText(o)}</span></span>
      ${o.cible === 1 ? '' : `<span class="bar" role="progressbar" aria-label="${o.libelle}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(o.ratio * 100)}"><span class="bar-fill${o.ok ? '' : ' warn'}" style="width:${Math.round(o.ratio * 100)}%"></span></span>`}
    </li>`;
}

// Le lot 6 : ce qu'un chapitre offre en plus de l'XP (data/campaign.json recompense, ou ce qui a été donné
// pour de bon, l'annonce) : ses plans et ses objets de décor, avec leur style. → [html d'une puce]
function recompenseItems(r) {
  const style = (id) => { const st = styleInfo(styleDe(id)); return st ? ` <span class="muted" title="style ${st.nom}">${st.icone} ${st.nom}</span>` : ''; };
  const nom = (id) => { const o = DATA.OBJETS[id] || DATA.ATELIER.BLOCS[id]; return o ? `${o.icone || ''} ${escapeHtml(o.nom)}` : escapeHtml(id); };
  return [
    ...(r.plans || []).map((id) => `📜 le plan : ${nom(id)}${style(id)}`),
    ...Object.entries(r.objets || {}).map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${nom(id)}${style(id)}`),
  ];
}
/* -- le chantier « l'île à bâtir » (fiche I7a) : les paliers de l'île, sans texte à lire -- */

// La fenêtre « L'île » : le palier en cours (ses objectifs cochés, sa récompense), puis les paliers passés.
function renderIle() {
  const c = state.campagne, L = listeDesChapitres(state), N = chapterCount(state);
  const passes = (c.fini ? L : L.slice(0, Math.max(0, state.palier - 1))).map((d, i) => `<li>✅ ${d.icone} ${escapeHtml(d.titre)} <span class="muted">${i + 1} / ${N}</span></li>`);
  const passesHtml = passes.length ? `<span class="muted ile-passes-titre">Paliers passés</span><ul class="ile-passes">${passes.reverse().join('')}</ul>` : '';
  if (c.fini) {
    return `
    <div class="card chapter-card ile-card done">
      <span class="card-title"><span>🏝️ Tous les paliers franchis</span><span class="chips"><span class="chip">${N} / ${N}</span>${helpBtn('chapitres')}</span></span>
      ${passesHtml}
    </div>`;
  }
  const p = chapterProgress(state);
  const rec = recompenseItems(L[p.chapitre - 1].recompense || {});
  return `
    <div class="card chapter-card ile-card">
      <span class="card-title"><span>${p.icone} ${escapeHtml(p.titre)}</span><span class="chips"><span class="chip" title="Palier de l'île">${p.chapitre} / ${N}</span><span class="chip" title="Récompense du palier">⭐ ${formatNumber(DATA.NIVEAUX.CHAPITRES_XP[p.chapitre - 1] || 0)} XP</span>${helpBtn('chapitres')}</span></span>
      <ul class="objectives">${p.objectifs.map(objectiveHtml).join('')}</ul>
      ${rec.length ? `<span class="muted chapitre-recompense-titre">🎁 ${rec.join(' · ')}</span>` : ''}
      ${passesHtml}
    </div>`;
}

// La récompense en texte simple (une notification n'a pas de balises) : ['📜 plan : Pergola', '2 × 🏮 Lanterne'].
function recompenseTextes(r) {
  const nom = (id) => { const o = DATA.OBJETS[id] || DATA.ATELIER.BLOCS[id]; return o ? `${o.icone || ''} ${o.nom}`.trim() : id; };
  return [
    ...(r.plans || []).map((id) => `📜 plan : ${nom(id)}`),
    ...Object.entries(r.objets || {}).map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${nom(id)}`),
  ];
}

// Un palier franchi : une notification (et la récompense, déjà donnée), pas d'écran à lire ; touchée, elle
// ouvre la fenêtre « L'île ».
function annoncerPaliers() {
  const c = state.campagne, L = listeDesChapitres(state);
  while (c.annonces.length) {
    const a = c.annonces[0], d = L[a.chapitre - 1];
    const gains = [`+${formatNumber(DATA.NIVEAUX.CHAPITRES_XP[a.chapitre - 1] || 0)} XP`, ...recompenseTextes(a.recompense || {})];
    const suite = L[a.chapitre] ? ` Palier suivant : ${L[a.chapitre].icone} ${L[a.chapitre].titre}.` : ' L\'île est à toi.';
    notify(`🏝️ Palier ${a.chapitre} franchi : ${d.icone} ${d.titre} ! ${gains.join(' · ')}.${suite}`, { kind: 'succes', son: 'chapitre', cible: { fenetre: 'chapitres' } });
    acknowledgeChapter(state);
  }
  refresh();
}

// Fiche I8a : la fenêtre « L'île » a deux onglets : les paliers de l'île, puis les vocations
// (js/ui/vocations.js : chaque vocation, son score, ses paliers, ce qui la fait monter ; les fêtes et les projets du
// village).
const ILE_ONGLETS = [
  { id: 'paliers', icon: '🏝️', label: 'Les paliers' },
  { id: 'vocations', icon: '🎉', label: 'Vocations' },
];
let ileOnglet = 'paliers';
export function ongletsIle() {
  return subtabsHtml(ILE_ONGLETS, ileOnglet, 'ile-onglet');
}
export function corpsIle() {
  return ileOnglet === 'vocations' ? renderVocations() : renderChapterBanner();
}
// (une notification qui mène aux vocations : l'onglet s'ouvre)
export function ouvrirOngletIle(id) {
  ileOnglet = ILE_ONGLETS.some((t) => t.id === id) ? id : 'paliers';
}

// La fenêtre « L'île », onglet des paliers.
export function renderChapterBanner() {
  // (la réputation de l'île, au-dessus des paliers, dès que le village a son port : reputation.js)
  return (state.port ? reputationHtml() : '') + renderIle();
}

// Un palier franchi s'annonce (une notification).
export function watchChapters() {
  if (!state.campagne || !state.campagne.annonces.length) return;
  annoncerPaliers();
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({
  'ile-onglet': (target) => {
    ouvrirOngletIle(target.dataset.tab);
    refresh();
  },
});
