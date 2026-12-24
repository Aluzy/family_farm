/* ---------- L'armoire : la garde-robe du personnage principal ----------
   Un appui sur une armoire posée (l'armoire de chêne, l'armoire peinte, l'armoire à glace : BLOCS_CARTE.fenetres,
   js/carte/ferme/config.js) ouvre sa fenêtre (STAGE_WINDOWS.armoire, js/ui/stage-windows.js), dans la matière du
   meuble (scripts/ui/fenetres.py, « l'armoire ouverte ») : un miroir où le personnage marche, de face, de profil et
   de dos, dans la tenue essayée, puis les choix de la tenue (le haut, son motif, le bas, le couvre-chef et sa
   couleur, les accessoires) rangés sur des étagères. Rien ne change avant « Enfiler cette tenue ».
   La tenue ne se choisit qu'ici : la fenêtre « Modifier » d'un membre (le bouton « 🎨 Apparence » de sa fiche)
   garde son identité (la peau, les yeux, les cheveux, la coupe, la barbe, les signes) et lui laisse sa tenue.

   Les boutons reprennent les actions de l'apparence (js/ui/famille.js : member-apparence, member-apparence-hasard,
   member-save) : dans cette fenêtre, elles agissent sur l'essayage (choisirTenue, tenueAuHasard, enfilerTenue). */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { memberApparence, memberName, memberPerso, setMemberProfile } from '../engine/family.js';
import { mainCharacter } from '../engine/depart.js';
import { tirerApparence } from '../engine/apparence.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { applyResult } from './game-actions.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import {
  apparenceDuCatalogue,
  apparencesPretes,
  chargerApparences,
  donneesApparence,
  plancheApparence,
} from './apparence.js';
import { appliquerChoixApparence, apparenceChoixHtml } from './famille.js';

// Les armoires qui ouvrent la garde-robe (BLOCS_CARTE.fenetres).
export const ARMOIRES = ['meuble_armoire_chene', 'meuble_armoire_peinte', 'meuble_armoire_glace'];

// L'essayage en cours : { id, enfant, perso, apparence } (l'apparence complète : son identité, la tenue essayée).
let essai = null;

// Le personnage habillé : le personnage principal (celui qui ouvre l'armoire).
function habille() {
  return mainCharacter(state);
}

// Un nouvel essayage, à l'ouverture de la fenêtre : la tenue qu'il porte.
export function nouvelEssayage() {
  essai = null;
}

function essayage() {
  const m = habille();
  if (!m || !apparencesPretes()) return null;
  if (!essai || essai.id !== m.id) {
    const enfant = !!m.enfant,
      perso = memberPerso(m);
    const apparence = memberApparence(m) || apparenceDuCatalogue(perso, enfant);
    if (!apparence) return null;
    essai = { id: m.id, enfant, perso, apparence };
  }
  return essai;
}

// Les vues du miroir : la marche de face, de profil et de dos (les cases marche_<vue>_0..3 de la planche, 8 cases de
// 16 × 32 par rangée), en pixels doublés `k` fois ; la case debout si les animations sont réduites (css).
export const VUES = [
  ['bas', 'De face', 4],
  ['cote', 'De profil', 3],
  ['haut', 'De dos', 3],
];

export function figureHtml(url, cases, vue, nom, k) {
  const pos = (n) => {
    const i = cases.indexOf(n);
    return `${-(i % 8) * 16 * k}px ${-Math.floor(i / 8) * 32 * k}px`;
  };
  const p = [0, 1, 2, 3].map((j) => `--p${j}: ${pos(`marche_${vue}_${j}`)}`).join('; ');
  return `<span class="armoire-fig" role="img" aria-label="${nom}" style="--k: ${k}; background-image: url('${url}'); ${p}; --repos: ${pos(`idle_${vue}_0`)}"></span>`;
}

export function renderArmoire() {
  if (!apparencesPretes()) {
    chargerApparences(refresh);
    return '<p class="muted">Un instant…</p>';
  }
  const d = essayage();
  if (!d) return '<p class="muted">Personne à habiller.</p>';
  const m = habille();
  const planche = plancheApparence(d.apparence, d.enfant);
  const cases = donneesApparence().C.cases;
  const figures = planche ? VUES.map(([vue, nom, k]) => figureHtml(planche.url, cases, vue, nom, k)).join('') : '';
  const change =
    JSON.stringify(d.apparence.tenue) !==
    JSON.stringify((memberApparence(m) || apparenceDuCatalogue(d.perso, d.enfant) || {}).tenue);
  return `
    <div class="armoire-miroir">${figures}</div>
    <p class="armoire-qui"><strong class="member-name">${escapeHtml(memberName(state, m.id))}</strong> <span class="muted">· ${change ? 'la tenue essayée' : 'sa tenue'}</span></p>
    <div class="armoire-choix">${apparenceChoixHtml(d, 'member-apparence', ['Tenue'])}</div>
    <div class="row armoire-actions">
      <button type="button" class="btn primary" data-action="member-save"${change ? '' : ' disabled'}>✨ Enfiler cette tenue</button>
    </div>`;
}

// Un choix de la tenue (un bouton de apparenceChoixHtml dans l'armoire).
export function choisirTenue(champ, valeur) {
  const d = essayage();
  if (!d || !champ.startsWith('tenue.')) return;
  appliquerChoixApparence(d, champ, valeur);
  refresh();
}

// « 🎲 Au hasard » : une tenue tirée comme celles des habitants, et, une fois sur deux pour chacune, une pièce de la
// garde-robe (APPARENCE.PIECES : le haut, le bas, les chaussures, le couvre-chef ; un accessoire une fois sur trois) ;
// l'identité ne change pas.
export function tenueAuHasard() {
  const d = essayage();
  if (!d) return;
  const t = tirerApparence(Math.random, { enfant: d.enfant, genre: Math.random() < 0.5 ? 'm' : 'f' }).tenue;
  const P = DATA.FAMILLE.PROFIL.APPARENCE.PIECES;
  const une = (table, p) => {
    const c = Object.keys(table);
    return Math.random() < p ? c[Math.floor(Math.random() * c.length)] : null;
  };
  const haut = une(P.haut, 0.5),
    bas = une(P.bas, 0.5),
    chaussures = une(P.chaussures, 0.5),
    tete = une(P.couvre_chef, 0.5),
    accessoire = une(P.accessoire, 1 / 3);
  if (haut) t.haut.piece = haut;
  if (bas) t.bas.piece = bas;
  if (chaussures) t.chaussures = chaussures;
  if (tete) t.couvre_chef = tete;
  if (accessoire) t.accessoires = [...t.accessoires, accessoire];
  d.apparence = { identite: d.apparence.identite, tenue: t };
  refresh();
}

// « Enfiler cette tenue » : le moteur vérifie l'apparence (validApparence) et la pose.
export function enfilerTenue() {
  const d = essayage();
  if (!d) return;
  const r = applyResult(setMemberProfile(state, d.id, { apparence: d.apparence }));
  if (!r.ok) return;
  persistState();
  essai = null;
  notify('✨ Nouvelle tenue enfilée.');
  refresh();
}
