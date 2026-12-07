/* ==========================================================================
   Le nouveau départ (le chantier « l'île à bâtir », fiche I7b ; docs/jeu.md). Les réglages : VILLAGE.DEPART
   (data/village.json).

   - L'écran de départ (js/ui/depart.js) : « Seul » (familleSeule : un adulte tiré de la graine, sans compagnon) ou
     la famille composée comme avant ; puis le nom de l'île (nomIlePropose : le nom tiré de la graine, noms.js ; nommerIle le garde
     dans state.noms.ile, borné comme le nom de famille : DEPART.NOM_MIN à NOM_MAX signes ; la fiche I7g fera le
     module des noms autour de ce champ).
   - Le premier jour sans visite : pas de visite de bienvenue (bienvenue.js : elle est « faite ») ni de scène
     d'arrivée du récit ; le plat que la visite offrait attend dans une boîte à nourriture posée dans l'abri.
   - Le didacticiel de l'île (didacticiel-ile.js) commence.
   commencerNouveauDepart est appelé par commencerObjectifs (objectifs.js) quand le chantier est allumé : l'accueil
   (js/ui/depart.js) et le joueur automatique (bot.js simulateGame) passent par là.
   ========================================================================== */

import { DATA } from './catalog.js';
import { mulberry32 } from './base.js';
import { fail } from './devices.js';
import { hache } from './hache.js';
import { farmSeed, farmTerrain } from './terrain.js';
import { nouveauDehors, prenomsDuJeu } from './village.js';
import { addItem } from './inventory.js';
import { nomDe, proposerNom } from './noms.js';
import { blocAt, poserBloc } from './blocs.js';
import { deposerBoite } from './repas.js';
import { commencerDidacticielIle } from './didacticiel-ile.js';

const D = () => DATA.VILLAGE.DEPART;
const rngDe = (state, cle) => mulberry32(hache(`${farmSeed(state) || 'ile'}:${cle}`));

/* ---------- l'écran de départ ---------- */

// Le nom d'île proposé : celui que la partie a reçu à sa création (fiche I7g, noms.js : un de VILLAGE.NOMS.ILE, tiré de
// la graine), sinon un nom tiré de la même liste.
export function nomIlePropose(state) {
  return nomDe(state, 'ile') || proposerNom(state, 'ile');
}

// Le nom de l'île de la partie, ou '' (une partie d'avant, ou le chantier éteint).
export function nomIle(state) {
  const n = state && state.noms && state.noms.ile;
  return typeof n === 'string' ? n : '';
}

// Le nom de l'île, choisi à l'accueil : nettoyé (les espaces), borné comme le nom de famille.
export function nommerIle(state, nom) {
  const P = DATA.DEPART, n = String(nom || '').trim().replace(/\s+/g, ' ');
  if (n.length < P.NOM_MIN || n.length > P.NOM_MAX) return fail(`Le nom de l'île fait de ${P.NOM_MIN} à ${P.NOM_MAX} signes.`);
  state.noms = { ...(state.noms && typeof state.noms === 'object' && !Array.isArray(state.noms) ? state.noms : {}), ile: n };
  return { ok: true, nom: n };
}

// « Seul » : la famille d'un seul adulte, sans compagnon ni enfant ni animal, tirée de la graine (un genre, un
// personnage des villageois de ce genre, un prénom), au nom de famille proposé (DEPART.NOM). → le choix que
// depart.js composeFamily attend.
export function familleSeule(state) {
  const r = rngDe(state, 'seul'), H = DATA.HABITANTS;
  const genre = r() < 0.5 ? 'f' : 'm';
  const un = (l, d) => (Array.isArray(l) && l.length ? l[Math.floor(r() * l.length)] : d);
  const max = DATA.FAMILLE.PROFIL.PERSOS;
  const persos = ((H.PERSOS && H.PERSOS.adulte && H.PERSOS.adulte[genre]) || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= max);
  const prenoms = prenomsDuJeu(state, genre).filter((p) => typeof p === 'string' && p.length >= 1 && p.length <= DATA.FAMILLE.PROFIL.PRENOM_MAX);
  return { perso: un(persos, 1), prenom: un(prenoms, genre === 'f' ? 'Jeanne' : 'Jules'), nom: DATA.DEPART.NOM, compagnon: null, enfants: [], animaux: [] };
}

/* ---------- le premier jour sans visite ---------- */

// Le plat du premier jour (DEPART.PLAT, celui que la visite de bienvenue apportait), dans une boîte à nourriture posée
// dans l'abri (la rangée du bas, au fond à droite : le four et la cuisinière gardent leur place à gauche, la case
// derrière la porte reste le passage). La visite est notée faite (state.bienvenue, que la page d'avant lit encore
// jusqu'à la fiche I7d). Fiche I7c : rien n'est lu du récit ; la scène d'arrivée n'a plus à être notée dite, aucune
// scène ne se joue sur l'île (recit-muet.js). → le plat.
function platDansLAbri(state) {
  const plat = DATA.VILLAGE.DEPART.PLAT;
  state.bienvenue = { etat: 'faite', qui: null, plat, remis: null, jour: state.day };
  const a = state.abriDepart;
  if (!plat) return plat;
  // (sans abri, l'île de 300 × 300 : pas de plat, le joueur trouve tout dans la nature, docs/jeu.md)
  if (!a || !Array.isArray(a.sols)) return null;
  const W = farmTerrain(state).LARGEUR, P = DATA.DIDACTICIEL.ABRI;
  const bas = a.sols.filter((t) => Math.floor(t / W) === a.r + P.PROFONDEUR).sort((x, y) => x - y);
  const place = [...bas].reverse().find((t) => t !== a.porte - W && !blocAt(state, t));
  if (place === undefined) { addItem(state, plat, 1); return plat; }
  addItem(state, 'boite_nourriture', 1);
  const r = poserBloc(state, 'boite_nourriture', place);
  addItem(state, plat, 1);
  if (r.ok) deposerBoite(state, plat, 1);
  return plat;
}

/* ---------- la partie commence ---------- */

// Une partie neuve du chantier commence (après l'abri : objectifs.js commencerObjectifs) : le nom de l'île (proposé
// s'il n'est pas choisi), ses pièces de départ (DEPART.PIECES, à la place de DEPART.PIECES_SAUVAGE), le plat dans l'abri, les graines du premier semis, le didacticiel de l'île. Une fois
// par partie (state.didacticielIle le dit). → { ok, plat }.
export function commencerNouveauDepart(state) {
  if (state.didacticielIle) return fail('Le nouveau départ est déjà fait.');
  if (!nomIle(state)) nommerIle(state, nomIlePropose(state));
  // (les pièces de départ de l'île : la première vente au port vient plus tard et plus petite qu'à la calèche)
  if (Number.isInteger(D().PIECES) && D().PIECES >= 0) state.pieces = D().PIECES;
  // (la terre vierge : rien de peint, le joueur pose ses chemins)
  if (!state.dehors || typeof state.dehors !== 'object') state.dehors = nouveauDehors();
  state.dehors.ferme = 'vierge';
  const plat = platDansLAbri(state);
  // (les graines du premier semis du didacticiel : la semaine d'objectifs, qui les offrait, attend qu'il finisse)
  for (const [item, n] of Object.entries(D().GRAINES || {})) addItem(state, item, n);
  commencerDidacticielIle(state);
  return { ok: true, plat };
}
