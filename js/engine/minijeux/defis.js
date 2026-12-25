/* ---------- Les défis, les trophées et les classements des mini-jeux (docs/jeu.md « les mini-jeux ») ----------
   À chaque partie finie (gains.js finirMinijeu), chaque joueur qui ne l'a pas quittée :
   - avance au défi du jour et à celui de la semaine (MINIJEUX.DEFIS : tirés par le jour de l'île, les mêmes pour
     tous ses joueurs) ; un défi fait rapporte RECOMPENSE pièces, une fois, en plus du plafond du jour ;
   - gagne les trophées (MINIJEUX.TROPHEES) dont il remplit la condition, une fois pour toutes ;
   - et ses compteurs (state.minijeux.stats) font les classements entre les joueurs de l'île.
   Tout se joue dans la commande minijeu.fin : en ligne, seul le monde la joue, sur les points qu'il a tenus. */

import { DATA } from '../catalog.js';
import { earn } from '../compta.js';
import { noterRevenu } from '../ile/economie.js';
import { JEUX_MJ } from './salle.js';

const M = () => DATA.MINIJEUX;
const RARES = ['rare', 'legende', 'tresor'];
const rangPrise = (id) => (M().PECHE.PRISES.find((x) => x.id === id) || {}).rang;
const ordre = (niveau) => M().NIVEAUX.indexOf(niveau);

// La semaine de l'île du jour `jour` (les jours 1 à 7 : la première).
const semaineDe = (jour) => Math.floor((Math.max(1, jour) - 1) / 7);

// Les défis en cours : { jour: { …défi, cle }, semaine: { …défi, cle } } (cle : le jour, la semaine).
export function defisEnCours(state) {
  const D = M().DEFIS;
  const jour = Math.max(1, state.day || 1);
  const sem = semaineDe(jour);
  return {
    jour: { ...D.JOUR[(jour - 1) % D.JOUR.length], cle: jour, sorte: 'jour' },
    semaine: { ...D.SEMAINE[sem % D.SEMAINE.length], cle: sem, sorte: 'semaine' },
  };
}

// Où en est `qui` à un défi en cours : { n, fait }.
export function progresDefi(state, qui, defi) {
  const d = state.minijeux && state.minijeux.defis && state.minijeux.defis[qui];
  const x = d && d[defi.sorte];
  if (!x || x.cle !== defi.cle || x.id !== defi.id) return { n: 0, fait: false };
  return { n: Math.min(defi.n, x.n), fait: !!x.fait };
}

// Les trophées de `qui` : { [id]: le jour où il l'a gagné }.
export function trophees(state, qui) {
  return (state.minijeux && state.minijeux.trophees && state.minijeux.trophees[qui]) || {};
}

// Les compteurs de `qui` (jamais null).
export function statsMinijeux(state, qui) {
  const s = state.minijeux && state.minijeux.stats && state.minijeux.stats[qui];
  return { parties: 0, finies: 0, victoires: 0, points: 0, prises: 0, coffres: 0, defis: 0, jeux: {}, finis: {}, ...s };
}

// Les classements entre les joueurs de l'île : { points, victoires, trophees } : chacun, une liste triée de
// { compte, nom, valeur } (ceux qui ont joué au moins une partie).
export function classementsMinijeux(state) {
  const m = state.minijeux || {};
  const comptes = Object.keys(m.stats || {});
  const liste = (valeur) =>
    comptes
      .map((compte) => ({ compte, nom: (m.noms || {})[compte] || compte, valeur: valeur(compte) }))
      .sort((a, b) => b.valeur - a.valeur || a.nom.localeCompare(b.nom));
  return {
    points: liste((c) => statsMinijeux(state, c).points),
    victoires: liste((c) => statsMinijeux(state, c).victoires),
    trophees: liste((c) => Object.keys(trophees(state, c)).length),
  };
}

// Ce que la partie apporte au défi `defi` pour le joueur `j` (0 si elle n'y compte pas). `jeux` : les jeux déjà finis
// pour ce défi (le compte « jeux »).
function apport(defi, ctx, j, jeux) {
  if (defi.jeu && defi.jeu !== ctx.jeu) return 0;
  if (defi.niveau && ordre(ctx.niveau) < ordre(defi.niveau)) return 0;
  if (defi.mode === 'multi' && ctx.mode === 'solo') return 0;
  if (defi.issue === 'fini' && j.issue !== 'fini') return 0;
  const prises = j.prises || [];
  switch (defi.compte) {
    case 'points':
      return j.points;
    case 'prises':
      return prises.length;
    case 'rares':
      return prises.filter((id) => RARES.includes(rangPrise(id))).length;
    case 'coffres':
      return prises.filter((id) => rangPrise(id) === 'tresor').length;
    case 'jeux':
      return jeux.includes(ctx.jeu) ? 0 : 1;
    default:
      return 1;
  }
}

// La partie finie (ctx : { jeu, niveau, mode }) pour le joueur `j` du résultat : ses compteurs, ses défis, ses
// trophées. → { defis: [{ id, texte, pieces }], trophees: [{ id, nom, e }] } (ce qui vient d'être gagné).
export function noterPartieMinijeu(state, ctx, j) {
  const m = state.minijeux;
  const qui = j.compte;
  m.noms = m.noms || {};
  m.stats = m.stats || {};
  m.defis = m.defis || {};
  m.trophees = m.trophees || {};
  m.noms[qui] = j.nom;
  // (les compteurs)
  const s = (m.stats[qui] = statsMinijeux(state, qui));
  const prises = j.prises || [];
  s.parties += 1;
  s.points += j.points;
  s.prises += prises.length;
  s.coffres += prises.filter((id) => rangPrise(id) === 'tresor').length;
  if (j.issue === 'fini') {
    s.finies += 1;
    if (ctx.mode !== 'solo') s.victoires += 1;
    s.jeux = { ...s.jeux, [ctx.jeu]: true };
    const cle = `${ctx.jeu}:${ctx.niveau}`;
    s.finis = { ...s.finis, [cle]: true };
  }
  // (les défis)
  const faits = [];
  const D = M().DEFIS;
  const mesDefis = (m.defis[qui] = m.defis[qui] || {});
  for (const defi of Object.values(defisEnCours(state))) {
    let x = mesDefis[defi.sorte];
    if (!x || x.cle !== defi.cle || x.id !== defi.id)
      x = mesDefis[defi.sorte] = { id: defi.id, cle: defi.cle, n: 0, fait: false, jeux: [] };
    if (x.fait) continue;
    const plus = apport(defi, ctx, j, x.jeux);
    if (plus <= 0) continue;
    x.n += plus;
    if (defi.compte === 'jeux') x.jeux = [...x.jeux, ctx.jeu];
    if (x.n >= defi.n) {
      x.fait = true;
      s.defis += 1;
      const pieces = D.RECOMPENSE[defi.sorte] || 0;
      if (pieces > 0) {
        earn(
          state,
          pieces,
          `Défi ${defi.sorte === 'jour' ? 'du jour' : 'de la semaine'}${ctx.plusieurs ? ` : ${j.nom}` : ''}`,
        );
        noterRevenu(state, 'joueur', pieces);
      }
      faits.push({ id: defi.id, texte: defi.texte, sorte: defi.sorte, pieces });
    }
  }
  // (les trophées)
  const gagnes = [];
  const mesTrophees = (m.trophees[qui] = m.trophees[qui] || {});
  const codex = (m.codex || {})[qui] || {};
  for (const t of M().TROPHEES.LISTE) {
    if (mesTrophees[t.id] !== undefined) continue;
    if (!tropheeRempli(t, s, codex)) continue;
    mesTrophees[t.id] = state.day;
    gagnes.push({ id: t.id, nom: t.nom, e: t.e });
  }
  return { defis: faits, trophees: gagnes };
}

function finiAuMoins(s, cle) {
  const [jeu, niveau] = cle.split(':');
  return Object.keys(s.finis).some((k) => {
    const [kj, kn] = k.split(':');
    return kj === jeu && ordre(kn) >= ordre(niveau);
  });
}

// Le trophée `t` est-il rempli par les compteurs `s` et le codex ?
function tropheeRempli(t, s, codex) {
  const seuils = ['parties', 'finies', 'victoires', 'points', 'prises', 'coffres', 'defis'];
  for (const k of seuils) if (t[k] !== undefined && s[k] < t[k]) return false;
  if (t.fini && !finiAuMoins(s, t.fini)) return false;
  if (t.codex && !codex[t.codex]) return false;
  if (t.codexComplet && !M().PECHE.PRISES.every((x) => codex[x.id])) return false;
  if (t.tousLesJeux && !Object.keys(JEUX_MJ).every((jeu) => s.jeux[jeu])) return false;
  return true;
}
