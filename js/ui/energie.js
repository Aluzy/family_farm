import { effetEnCours, texteEffet, texteEnCours } from '../engine/ile/effets-plats.js';
import { gestesDe, gestesEnMain as gestesEnMainDe, outilDuGeste, tableauGestes } from '../engine/ile/gestes.js';
import { DATA } from '../engine/catalog.js';
import { levelReached } from '../engine/levels.js';
import { cibleBonheur, meublesBonheur } from '../engine/bonheur.js';
import { STYLES, styleInfo, styleMaison } from '../engine/styles.js';
import { state } from './store.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { notify } from './toasts.js';
import { registerActions } from './actions.js';

/* ---------- les gestes du jour (F20 ; avant : l'énergie du personnage, version 1.8) ---------- */

// Puce des écrans d'action : les gestes qui restent à l'outil du geste `action` (« 🪏 5 / 8 »), ou '' : il ne coûte
// rien.
export function gesteChip(action) {
  const o = outilDuGeste(action);
  if (!o) return '';
  const g = tableauGestes(state).find((x) => x.outil === o);
  const title = `Gestes avec ${g.nom} aujourd'hui : ${g.reste} sur ${g.max}. Un repas les relance.`;
  return `<span class="chip${g.reste < 1 ? ' warn' : ''}" title="${title}">${g.icone} ${g.reste} / ${g.max}</span>`;
}

// « 4 plats différents : +4, 6 : +8 »
function varieteTexte() {
  return Object.entries(DATA.BONHEUR.CIBLE.VARIETE || {}).map(([n, b], i) => `${i ? `${n} : ` : `${n} plats différents : `}+${b}`).join(', ');
}

// L'aménagement de la ferme (js/engine/styles.js) : les styles qu'on y trouve, et le bonus s'il est atteint.
function styleHtml() {
  const S = styleMaison(state), M = STYLES.MAISON;
  const liste = Object.entries(S.decor).sort((a, b) => b[1] - a[1]).map(([id, n]) => { const i = styleInfo(id); return `${i.icone} ${i.nom} ${n}`; }).join(' · ') || 'aucun encore';
  const etat = S.bonus ? `+${S.bonus} à la cible de bonheur (${S.complet ? `un style complet : ${styleInfo(S.complet).nom}` : `${S.varies.length} styles variés`})` : `+${M.BONUS} avec ${M.VARIETE} styles d'au moins ${M.PIECES} sortes de blocs, ou ${M.COMPLET} sortes d'un même style`;
  return `<span class="muted">🏡 L'aménagement (sortes de blocs par style) : ${liste}. ${etat}.</span>`;
}

// L'effet du plat en cours (F14, effets-plats.js), ou ''.
function effetHtml() {
  const e = effetEnCours(state);
  if (!e) return '';
  const def = DATA.OBJETS[e.plat] || {};
  return `<span>${def.icone || '🍽️'} ${def.nom || e.plat} : ${texteEnCours(state)}. Un seul effet de plat à la fois : le suivant le remplace.</span>`;
}

// Ce qui change les gestes aujourd'hui, en mots : le niveau, le plat du dernier repas, la faim d'hier.
function bonusGestes() {
  const G = DATA.PERSONNAGE.GESTES, g = gestesDe(state), n = levelReached(state) - 1;
  const l = [`${G.PAR_JOUR} par outil`];
  if (n > 0) l.push(`+${n * G.PAR_NIVEAU} avec ton niveau`);
  if (g.plat) l.push(`+${g.plat} pour le plat de ton dernier repas`);
  if (g.faim) l.push(`−${g.faim} : tu n'as rien mangé hier`);
  return l.join(', ');
}

export function gestesDetailsHtml() {
  const G = DATA.PERSONNAGE.GESTES, C = DATA.BONHEUR.CIBLE;
  // la cible de cette nuit, avec ce que la famille a déjà mangé aujourd'hui
  const cible = Math.round(cibleBonheur(state, (state.repasJour && state.repasJour.mange) || {}));
  const meubles = meublesBonheur(state);
  const lignes = tableauGestes(state).map((x) => {
    const pct = x.max > 0 ? Math.round((x.reste * 100) / x.max) : 0;
    return `<span class="level-line"><span>${x.icone} ${x.nom[0].toUpperCase()}${x.nom.slice(1)}</span><span class="num">${x.reste} / ${x.max}</span></span>
      <span class="bar" role="progressbar" aria-label="Gestes : ${x.nom}" aria-valuemin="0" aria-valuemax="${x.max}" aria-valuenow="${x.reste}"><span class="bar-fill" style="width:${pct}%"></span></span>`;
  }).join('');
  return `
    <div class="card">
      <span class="card-title"><span>✋ Les gestes du jour</span></span>
      <span class="muted">Chaque outil a ses gestes pour la journée (${bonusGestes()}) ; chacun de plus par niveau. Ramasser au sol, semer, récolter et fabriquer ne coûtent rien. Un repas, à n'importe quelle heure, les relance tous ; un plat en donne ${G.PLAT} de plus par outil. Une journée sans manger en retire ${G.FAIM} le lendemain.</span>
      ${lignes}
      ${effetHtml()}
      <span>😊 Bonheur de la famille : il joue sur l'amitié, pas sur tes gestes.</span>
      <span class="muted">Chaque nuit, il fait ${C.VITESSE} % du chemin vers sa cible : ${cible} cette nuit (${C.BASE}, plus les plats différents du jour, plus ${varieteTexte()} pour une table variée, plus ${meubles} pour les meubles, au plus ${C.MEUBLES_MAX}). Qui a eu faim vise un peu plus bas (${C.FAIM}), qui dort sans paillasse aussi.</span>
      ${styleHtml()}
    </div>`;
}

// Ce qu'un repas de `item` ferait, en mots courts (« relance tes gestes, +1 par outil »).
export function texteRepas(item) {
  const def = DATA.OBJETS[item] || {};
  return `relance tes gestes${def.plat ? `, +${DATA.PERSONNAGE.GESTES.PLAT} par outil` : ''}`;
}

// Bouton « Manger » d'un aliment de l'Inventaire (ce qu'il ferait).
export function eatButton(item, texte = '') {
  const def = DATA.OBJETS[item];
  if (!def || !def.mangeable) return '';
  const effet = texteEffet(item);
  return `<button type="button" class="btn" data-action="eat" data-item="${item}" title="Manger : ${texteRepas(item)}${effet ? ` ; ${effet} (un seul effet de plat à la fois)` : ''}">🍴 ${texte || 'Manger'}${def.plat ? ` · +${DATA.PERSONNAGE.GESTES.PLAT}` : ''}</button>`;
}

// La notification d'un repas réussi (`r` : le résultat de « manger »).
export function notifierRepas(r) {
  const def = DATA.OBJETS[r.item] || {};
  notify(`${def.icone || '🍴'} Tes gestes repartent${r.plat ? ` : +${DATA.PERSONNAGE.GESTES.PLAT} par outil` : ''}.`);
  // (F14 : l'effet du plat, qui remplace celui d'avant)
  if (r.effet) notify(`${def.icone || '🍽️'} ${r.effet}.`);
  // (F20 : manger se voit sur la carte : les bras en l'air, l'icône du plat au-dessus de la tête, js/carte/ferme/eclats.js)
  if (typeof window !== 'undefined' && window.FarmStage && window.FarmStage.repas) window.FarmStage.repas(def.icone || '🍴');
}

// Les gestes de l'outil en main (la jauge du médaillon) : { outil, nom, icone, reste, max } ; la houe si l'outil en
// main n'a pas de compteur.
export function gestesEnMain() {
  return gestesEnMainDe(state);
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({
  'eat': (target) => {
    // (I9b : en ligne, son personnage hors de la ferme : il ne mange que ce que contient son sac, js/ui/en-ligne.js)
    const dehors = typeof window !== 'undefined' && !!(window.FermeEnLigne && window.FermeEnLigne.dehors);
    const r = applyResult(executer('manger', { objet: target.dataset.item || null, ...(dehors ? { dehors: true } : {}) }));
    if (r && r.ok) notifierRepas(r);
  },
});
