/* ==========================================================================
   L'effet d'un plat (docs/jeu.md § 16, F14) : certains plats, mangés par le personnage du joueur (family.js eatSnack),
   lui donnent un effet pour quelques heures de jeu (RECETTES.<plat>.effet : heures, et vitesse, la vitesse à pied en
   %, recolte, { objet: n } de plus à chaque cueillette ou ramassage qui en donne (les plats des bois : mûres,
   champignons, châtaignes), ou amitie, les points de plus à la première conversation du jour avec un villageois,
   jusqu'au coucher). Seul le joueur en profite (pas un villageois : taches.js commeLeJoueur). Un
   seul effet à la fois : le plat suivant remplace le précédent. Il s'arrête au coucher (le jour change).
   La partie : state.effetPlat = { plat, jour, debut (l'heure absolue où il a été mangé, clock.js absoluteHours) }.
   ========================================================================== */
import { DATA } from '../catalog.js';
import { absoluteHours, nightActive } from '../clock.js';

/**
 * L'effet du plat `item` (RECETTES.<item>.effet), ou null.
 * @param {string} item
 */
export function effetDuPlat(item) {
  const r = DATA.RECETTES && DATA.RECETTES[item];
  return r && r.effet && typeof r.effet === 'object' ? r.effet : null;
}

/**
 * Le plat `item` vient d'être mangé : son effet commence (et remplace celui d'avant). → l'effet, ou null.
 * @param {object} state
 * @param {string} item
 */
export function commencerEffet(state, item) {
  const e = effetDuPlat(item);
  if (!e) return null;
  state.effetPlat = { plat: item, jour: Number(state.day) || 1, debut: absoluteHours(state) };
  return e;
}

/**
 * L'effet en cours : { plat, vitesse (%, 100 sans rien), amitie (points de plus), reste (heures de vitesse qui
 * restent) }, ou null. La vitesse dure `heures` ; l'amitié, jusqu'au coucher.
 * @param {object} state
 */
export function effetEnCours(state) {
  const p = state && state.effetPlat;
  if (!p || p.jour !== (Number(state.day) || 1) || nightActive(state)) return null;
  const e = effetDuPlat(p.plat);
  if (!e) return null;
  const reste = Math.max(0, p.debut + (Number(e.heures) || 0) - absoluteHours(state));
  const vitesse = e.vitesse && reste > 0 ? e.vitesse : 100;
  const recolte = e.recolte && reste > 0 ? e.recolte : null;
  const amitie = Number(e.amitie) || 0;
  if (vitesse === 100 && !recolte && !amitie) return null;
  return { plat: p.plat, vitesse, recolte, amitie, reste };
}

/**
 * Combien de fois plus vite il marche à pied à cause de son plat (1 sans effet).
 * @param {object} state
 */
export function vitesseDuPlat(state) {
  const e = effetEnCours(state);
  return e ? e.vitesse / 100 : 1;
}

/**
 * Ce qu'une cueillette ou un ramassage de `item` rapporte de plus à cause de son plat (0 sans effet).
 * @param {object} state
 * @param {string} item
 */
export function recolteDuPlat(state, item) {
  const e = effetEnCours(state);
  return e && e.recolte ? Number(e.recolte[item]) || 0 : 0;
}

/**
 * Les points d'amitié de plus d'une première conversation du jour (0 sans effet).
 * @param {object} state
 */
export function amitieDuPlat(state) {
  const e = effetEnCours(state);
  return e ? e.amitie : 0;
}

/**
 * L'effet du plat `item` en mots (« +25 % de vitesse à pied pendant 6 h »), ou ''.
 * @param {string} item
 */
export function texteEffet(item) {
  const e = effetDuPlat(item);
  if (!e) return '';
  const l = [];
  if (e.vitesse)
    l.push(`${e.vitesse > 100 ? '+' : '−'}${Math.abs(e.vitesse - 100)} % de vitesse à pied pendant ${e.heures} h`);
  if (e.recolte) {
    const noms = Object.keys(e.recolte).map((k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom.toLowerCase() : k));
    l.push(`+1 à chaque cueillette de ${noms.join(', ')} pendant ${e.heures} h`);
  }
  if (e.amitie) l.push(`+${e.amitie} d'amitié à chaque première conversation du jour jusqu'au coucher`);
  return l.join(', ');
}
