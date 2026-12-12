import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { addItem, avecPortee, countItem, porteeRayon, takeItem } from './inventory.js';
import { blocAt, blocsEnMain, empriseMeuble, poserBloc, poseStatus, solAt } from './blocs.js';
import { atelierConstruit, recetteDebloquee } from './atelier.js';
import { canAfford, spendEnergy, TIRED } from './stamina.js';
import { gainActionXp } from './levels.js';
import { noter } from './journal.js';

/* ---------- F22 lot 4 (F23 lot E) : le plan fantôme ----------

   Un bloc qu'on n'a pas se pose quand même, en **plan fantôme** (le mode Construire, js/ui/chantier.js) : sa case
   est retenue, la carte le dessine en transparence. Il se bâtit quand les coffres à RANGEMENT.PORTEE (10) cases de lui
   ont son matériau : le bloc lui-même, ou ce que demande sa recette de l'Atelier (fabriqué sur place, comme à
   l'Atelier). Le joueur le bâtit d'un appui (son sac compte avec ces coffres) ; un villageois à la tâche « Bâtir »
   (sans outil, js/engine/taches.js) le bâtit avec son sac et ces coffres, jamais le sac du joueur.

   Ce qui se pose en plan : un bloc d'une case qui se fabrique à l'Atelier (sa recette débloquée, l'Atelier bâti),
   pas un meuble, ni ce qui s'accroche, se plante, se sème, ni un bloc unique. Le plan prend sa case : rien d'autre ne
   s'y pose (blocs.js poseStatus) ; le retirer ne coûte rien.

   La partie garde state.fantomes = { [case]: { sorte, sens? } }. Les tests : tests/engine/fantomes.test.mjs. */

const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const nomObjet = (o) => ((DATA.OBJETS[o] || {}).nom || o).toLowerCase();

// Les plans posés : { [case]: { sorte, sens? } } (créé s'il manque).
export function fantomesPoses(state) {
  if (!objet(state.fantomes)) state.fantomes = {};
  return state.fantomes;
}

// Le plan de la case `t`, ou null.
export function fantomeAt(state, t) {
  const F = state && objet(state.fantomes) ? state.fantomes : null;
  return (F && objet(F[t]) && F[t]) || null;
}

// La recette de l'Atelier qui donne le bloc `sorte` (celle de son nom, sinon une dont la sortie contient son objet, ni
// outil ni meuble), ou null.
export function recetteDuBloc(sorte) {
  const b = DATA.ATELIER.BLOCS[sorte],
    o = b && b.objet,
    R = DATA.ATELIER.RECETTES;
  if (!o) return null;
  if (R[sorte] && R[sorte].sortie && R[sorte].sortie[o]) return sorte;
  return Object.keys(R).find((k) => R[k].sortie && R[k].sortie[o] && !R[k].outil && !R[k].meuble) || null;
}

// Pourquoi le bloc `sorte` ne se pose pas en plan (un texte), ou null.
export function fantomeRefus(state, sorte) {
  const s = DATA.ATELIER.BLOCS[sorte];
  if (!s) return 'Bloc inconnu.';
  if (
    sorte === 'atelier' ||
    s.meuble ||
    s.sur ||
    s.semis ||
    s.arbre ||
    s.massif ||
    s.ileGraine ||
    s.unique ||
    s.silo ||
    s.frigo ||
    s.coffre
  )
    return `${s.nom} : ne se pose pas en plan.`;
  const id = recetteDuBloc(sorte);
  if (!id) return `${s.nom} : ne se fabrique pas à l'Atelier.`;
  if (!atelierConstruit(state)) return "Il faut d'abord construire l'Atelier.";
  if (!recetteDebloquee(state, id)) return `${s.nom} : sa recette n'est pas encore débloquée.`;
  return null;
}

// Le plan du bloc `sorte` tiendrait-il sur `tile` ? → { ok, raison? }.
export function fantomeStatus(state, sorte, tile, sens = 0) {
  const refus = fantomeRefus(state, sorte);
  if (refus) return { ok: false, raison: refus };
  if (fantomeAt(state, tile)) return { ok: false, raison: 'Un plan est déjà posé ici.' };
  const s = DATA.ATELIER.BLOCS[sorte];
  // (une case libre : pas de bloc à rehausser ni de mur à changer, pas de sol à remplacer)
  if (s.sol ? solAt(state, tile) : blocAt(state, tile)) return { ok: false, raison: 'Il y a déjà un bloc ici.' };
  const e = empriseMeuble(state, sorte, tile, sens);
  if (e && e.length > 1) return { ok: false, raison: `${s.nom} : ne se pose pas en plan.` };
  const st = poseStatus(state, sorte, tile, sens, { sansStock: true });
  return st.ok ? { ok: true } : { ok: false, raison: st.raison };
}

// Pose le plan du bloc `sorte` sur `tile`. → { ok, sorte, case } ou un refus.
export function poserFantome(state, sorte, tile, sens = 0) {
  const st = fantomeStatus(state, sorte, tile, sens);
  if (!st.ok) return fail(st.raison);
  fantomesPoses(state)[tile] = { sorte, ...(sens ? { sens } : {}) };
  return { ok: true, sorte, case: tile };
}

// Retire le plan de `tile`. → { ok, sorte, case, sens } ou un refus.
export function retirerFantome(state, tile) {
  const f = fantomeAt(state, tile);
  if (!f) return fail("Il n'y a pas de plan ici.");
  delete state.fantomes[tile];
  return { ok: true, sorte: f.sorte, case: tile, sens: f.sens || 0 };
}

// Où l'on puise pour bâtir le plan de `tile` : le sac et les coffres à RANGEMENT.PORTEE cases de lui, et le coffre de
// construction, où qu'il soit (un chantier : inventory.js coffresAccessibles).
export function porteeFantome(tile) {
  return { ou: [tile], rayon: porteeRayon(), frigo: false, chantier: true };
}

// Ce qu'il faut pour bâtir le plan de `tile` (dans le sac et les coffres à portée) : { ok, bloc (le bloc lui-même est
// là), entrees ({ objet: n } : la recette, sans le bloc), manque ({ objet: n }) }, ou null (pas de plan).
export function besoinsFantome(state, tile) {
  const f = fantomeAt(state, tile);
  if (!f) return null;
  return avecPortee(state, porteeFantome(tile), () => besoinsIci(state, f));
}
function besoinsIci(state, f) {
  if (blocsEnMain(state, f.sorte) > 0) return { ok: true, bloc: true, entrees: {}, manque: {} };
  const id = recetteDuBloc(f.sorte),
    entrees = { ...((id && DATA.ATELIER.RECETTES[id].entrees) || {}) },
    manque = {};
  for (const [o, n] of Object.entries(entrees)) if (countItem(state, o) < n) manque[o] = n - countItem(state, o);
  return { ok: !!id && !Object.keys(manque).length, bloc: false, entrees, manque, recette: id };
}

// Ce qui manque, en mots : « 2 planches et 1 pierre ».
function manqueEnMots(manque) {
  return Object.entries(manque || {})
    .map(([o, n]) => `${n} ${nomObjet(o)}`)
    .join(' et ');
}

// Bâtit le plan de `tile` : le bloc pris au sac ou aux coffres à portée, ou fabriqué sur place avec ce que demande sa
// recette (l'énergie et l'expérience d'une fabrication à l'Atelier), puis posé. → le résultat de la pose ({ ok, sorte,
// case, fabrique?, utilise? }) ou un refus (le plan reste).
export function batirFantome(state, tile) {
  const f = fantomeAt(state, tile);
  if (!f) return fail("Il n'y a pas de plan ici.");
  return avecPortee(state, porteeFantome(tile), () => {
    const b = besoinsIci(state, f);
    if (!b.ok)
      return fail(
        `${DATA.ATELIER.BLOCS[f.sorte].nom} : il manque ${manqueEnMots(b.manque)} (ton sac, les coffres à ${porteeRayon()} cases du plan et le coffre de construction).`,
      );
    const refus = fantomeRefus(state, f.sorte);
    if (!b.bloc && refus) return fail(refus);
    if (!b.bloc && !canAfford(state, 'fabriquer')) return fail(TIRED);
    delete state.fantomes[tile];
    const remettre = (r) => {
      fantomesPoses(state)[tile] = f;
      return r;
    };
    const st = poseStatus(state, f.sorte, tile, f.sens || 0, { sansStock: true });
    if (!st.ok) return remettre(fail(st.raison));
    if (!b.bloc) {
      const R = DATA.ATELIER.RECETTES[b.recette];
      for (const [o, n] of Object.entries(b.entrees)) takeItem(state, o, n);
      for (const [o, n] of Object.entries(R.sortie || {})) addItem(state, o, n);
      spendEnergy(state, 'fabriquer');
      gainActionXp(state, 'fabriquer');
      noter('fabrique', { recette: b.recette, items: { ...(R.sortie || {}) }, outil: null });
    }
    const r = poserBloc(state, f.sorte, tile, f.sens || 0);
    if (!r.ok) return remettre(r);
    return { ...r, bati: true, ...(b.bloc ? {} : { fabrique: true, utilise: b.entrees }) };
  });
}

// Les plans qu'on peut bâtir maintenant (ce qu'il faut à portée de chacun), du plus proche de `pres` au plus loin
// (sans `pres` : dans l'ordre des cases). → [case].
export function fantomesPrets(state, pres = null, W = 0) {
  const F = objet(state.fantomes) ? state.fantomes : {};
  const d = (t) =>
    Number.isInteger(pres) && W
      ? Math.max(Math.abs((t % W) - (pres % W)), Math.abs(Math.floor(t / W) - Math.floor(pres / W)))
      : 0;
  return Object.keys(F)
    .map(Number)
    .filter((t) => {
      const b = besoinsFantome(state, t);
      return b && b.ok;
    })
    .sort((a, b) => d(a) - d(b) || a - b);
}
