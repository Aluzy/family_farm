/* ==========================================================================
   Le didacticiel de l'île (docs/jeu.md § 10.1). Les étapes : VILLAGE.DEPART.ETAPES (data/village.json), en quatre
   chapitres (DEPART.CHAPITRES) : s'installer (la tente, ramasser, l'Atelier, la houe, labourer, semer), faire pousser
   (le puits et l'arrosoir, arroser, dormir, récolter), le village (la place, une pièce close, un lit, la boîte aux
   lettres, le premier villageois, sa tâche), le port (le bâtir, y vendre). Une ligne chacune, sans discours : la
   bulle et la flèche sont dans js/ui/didacticiel-ile.js. Les objectifs du jour attendent qu'il finisse (objectifs.js).

   Chaque étape a son but (BUTS : ce qui doit être vrai, lu dans la partie : un état ou un compteur qui ne redescend
   pas) ; une étape dont le but est atteint, maintenant ou avant, passe d'elle-même (majDidacticielIle, à chaque rendu
   de la page et à chaque nuit). Chacune se passe (passerEtapeIle), le tout aussi (passerDidacticielIle) : rien ne
   bloque, et rien n'empêche de jouer pendant qu'une étape attend (la récolte qui mûrit, le villageois qui arrive).

   state.didacticielIle = { v: 2, etape (l'indice dans ETAPES), fini, passees ([les id des étapes passées sans être
   faites]), jour0 (le jour où il a commencé : l'étape « dormir ») } ; une partie d'avant la refonte (sans v) reprend
   au début, et passe d'elle-même ce qu'elle a fait ou passé (reprise : js/engine/state.js).
   ========================================================================== */

import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { countItem } from './inventory.js';
import { atelierConstruit } from './atelier.js';
import { blocsPoses, piecesCloses } from './blocs.js';
import { hasHoe, soilCount } from './crops.js';
import { aArrosoir, puitsPose } from './arrosoir.js';
import { maisonsLibres, villageoisDe } from './villageois.js';
import { casePlace, casePort } from './ile/village.js';

const D = () => DATA.VILLAGE.DEPART;
const compteurs = (s) => (s.campagne && s.campagne.compteurs) || {};
const loges = (s) => villageoisDe(s).filter((v) => v && v.maison !== null && v.maison !== undefined);
const tentePosee = (s) => Object.values(blocsPoses(s)).some((b) => DATA.ATELIER.BLOCS[b] && DATA.ATELIER.BLOCS[b].tente);
const pieces = (s) => piecesCloses(s).filter((q) => q.portes.length);

// Le but de chaque étape : vrai quand il est atteint (et il le reste).
const BUTS = {
  tente: (s) => tentePosee(s) || pieces(s).some((q) => q.paillasses.length),
  ramasser: (s) => atelierConstruit(s) || (countItem(s, 'pierre') >= DATA.ATELIER.CONSTRUCTION.pierre && countItem(s, 'bois') >= DATA.ATELIER.CONSTRUCTION.bois),
  atelier: (s) => atelierConstruit(s),
  houe: (s) => hasHoe(s),
  labour: (s) => (compteurs(s).labours || 0) >= DATA.DIDACTICIEL.LABOURS || soilCount(s) >= DATA.DIDACTICIEL.LABOURS,
  semis: (s) => (compteurs(s).semis || 0) >= 1 || s.potager.parcelles.some((p) => p.culture),
  arrosoir: (s) => puitsPose(s) && aArrosoir(s),
  arroser: (s) => (compteurs(s).arroseesMax || 0) >= 1 || s.potager.parcelles.some((p) => p.culture && p.arrose),
  dormir: (s) => s.day > ((s.didacticielIle && Number(s.didacticielIle.jour0)) || 1) || (compteurs(s).recoltes || 0) >= 1,
  recolte: (s) => (compteurs(s).recoltes || 0) >= 1,
  // (le village, docs/jeu.md § 8.1 : la place, puis une maison libre, pas à pas ; le premier villageois y arrive)
  place: (s) => casePlace(s) !== null,
  murs: (s) => pieces(s).length > 0 || BUTS.maison(s),
  lit: (s) => pieces(s).some((q) => q.paillasses.length) || BUTS.maison(s),
  maison: (s) => maisonsLibres(s).length > 0 || loges(s).length > 0,
  villageois: (s) => loges(s).length > 0,
  tache: (s) => villageoisDe(s).some((v) => v && v.tache),
  // (le port, § 9.4 : il n'ouvre qu'une fois le village fondé ; on y vend)
  comptoir: (s) => casePort(s) !== null,
  vendre: (s) => (compteurs(s).ventesPort || 0) > 0,
};
// (les étapes et leurs buts : un test vérifie qu'à chaque étape des données répond un but)
export const BUTS_ILE = Object.keys(BUTS);

export function didacticielIleActif(state) {
  const d = state && state.didacticielIle;
  return !!(d && !d.fini);
}

// L'étape en cours : { id, icone, ligne, n (1, 2…), total, chapitre: { n, total, titre, icone, dernier (la dernière
// étape du chapitre) } }, ou null.
export function etapeIle(state) {
  if (!didacticielIleActif(state)) return null;
  const L = D().ETAPES, k = state.didacticielIle.etape, e = L[k];
  return e ? { ...e, n: k + 1, total: L.length, chapitre: chapitreDe(k) } : null;
}

// Le chapitre de l'étape de rang `k` : { n (1, 2…), total, titre, icone, dernier }.
function chapitreDe(k) {
  const L = D().ETAPES, C = D().CHAPITRES || [], c = Number(L[k].chapitre) || 0;
  const suivante = L[k + 1];
  return { n: c + 1, total: C.length, titre: (C[c] && C[c].titre) || '', icone: (C[c] && C[c].icone) || '', dernier: !suivante || Number(suivante.chapitre) !== c };
}

// Le chapitre que l'étape `id` finit (elle en est la dernière) : { n, total, titre, icone }, ou null.
export function chapitreFiniPar(id) {
  const k = D().ETAPES.findIndex((e) => e.id === id);
  if (k < 0) return null;
  const c = chapitreDe(k);
  return c.dernier ? c : null;
}

// Le but de l'étape `id` est-il atteint ?
export function butIleAtteint(state, id) {
  return !!(BUTS[id] && BUTS[id](state));
}

// Une partie neuve du chantier : le didacticiel commence à la première étape.
export function commencerDidacticielIle(state) {
  state.didacticielIle = { v: 2, etape: 0, fini: false, passees: [], jour0: state.day };
  majDidacticielIle(state);
  return { ok: true };
}

function avancer(state) {
  const d = state.didacticielIle;
  d.etape += 1;
  if (d.etape >= D().ETAPES.length) d.fini = true;
}

// Après chaque changement : tant que le but de l'étape en cours est atteint, la suivante. → les étapes faites ([id]).
// (une partie reprise d'avant la refonte : ce qu'elle avait passé passe aussi, sans être annoncé)
export function majDidacticielIle(state) {
  const faites = [], d = state.didacticielIle;
  const reprise = !!(d && d.reprise);
  for (let k = 0; k <= D().ETAPES.length && didacticielIleActif(state); k++) {
    const e = etapeIle(state);
    if (!e) break;
    if (butIleAtteint(state, e.id)) { if (!reprise) faites.push(e.id); avancer(state); continue; }
    if (reprise && (d.passees || []).includes(e.id)) { avancer(state); continue; }
    break;
  }
  if (d && reprise) delete d.reprise;
  return faites;
}

// « Passer » : l'étape en cours est laissée (elle ne bloque jamais).
export function passerEtapeIle(state) {
  const e = etapeIle(state);
  if (!e) return fail('Le didacticiel est terminé.');
  state.didacticielIle.passees = [...(state.didacticielIle.passees || []), e.id];
  avancer(state);
  majDidacticielIle(state);
  return { ok: true, etape: etapeIle(state) };
}

// « Passer le didacticiel » : tout s'arrête.
export function passerDidacticielIle(state) {
  if (!didacticielIleActif(state)) return fail('Le didacticiel est terminé.');
  state.didacticielIle.fini = true;
  return { ok: true };
}
