/* ==========================================================================
   L'effet d'un plat (docs/jeu.md § 16, F14) : certains plats, mangés par le personnage du joueur (family.js eatSnack),
   lui donnent un effet (RECETTES.<plat>.effet, ou OBJETS.<plat>.effet pour un plat d'artisan : la tomme de cave).
   Sa durée : heures (de jeu), ou jusqua (une heure de la journée : 22). Ce qu'il fait :
   - vitesse : la vitesse à pied, en % (le café, la bière) ;
   - recolte : { objet: n } de plus à chaque cueillette ou ramassage qui en donne (les plats des bois : mûres,
     champignons, châtaignes) ;
   - graines : les graines de plus d'une culture récoltée à la main qui en rend (les tartes aux fruits) ;
   - actions : les gestes de plus par outil (les plats du four, les fromages riches ; F20, gestes.js) ;
   - amitie : les points de plus à la première conversation du jour avec un villageois, jusqu'au coucher (la bière).
   Seul le joueur en profite (pas un villageois : taches.js commeLeJoueur). Un seul effet à la fois : le plat suivant
   remplace le précédent. Il s'arrête au coucher (le jour change).
   La partie : state.effetPlat = { plat, jour, debut (l'heure absolue où il a été mangé, clock.js absoluteHours) }.
   ========================================================================== */
import { DATA } from '../catalog.js';
import { absoluteHours, dayHour, nightActive } from '../clock.js';

/**
 * L'effet du plat `item` (RECETTES.<item>.effet, sinon OBJETS.<item>.effet), ou null.
 * @param {string} item
 */
export function effetDuPlat(item) {
  const r = DATA.RECETTES && DATA.RECETTES[item],
    o = DATA.OBJETS && DATA.OBJETS[item];
  const e = (r && r.effet) || (o && o.effet);
  return e && typeof e === 'object' ? e : null;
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
 * L'effet en cours : { plat, vitesse (%, 100 sans rien), recolte ({ objet: n } ou null), graines, actions, amitie,
 * reste (les heures qui restent à sa durée) }, ou null. L'amitié dure jusqu'au coucher ; le reste, sa durée.
 * @param {object} state
 */
export function effetEnCours(state) {
  const p = state && state.effetPlat;
  if (!p || p.jour !== (Number(state.day) || 1) || nightActive(state)) return null;
  const e = effetDuPlat(p.plat);
  if (!e) return null;
  const fin = Number.isFinite(e.jusqua) ? dayHour(state, e.jusqua) : p.debut + (Number(e.heures) || 0);
  const reste = Math.max(0, fin - absoluteHours(state)),
    dure = reste > 0;
  const out = {
    plat: p.plat,
    vitesse: dure && e.vitesse ? e.vitesse : 100,
    recolte: dure && e.recolte ? e.recolte : null,
    graines: dure ? Number(e.graines) || 0 : 0,
    actions: dure ? Number(e.actions) || 0 : 0,
    amitie: Number(e.amitie) || 0,
    reste,
  };
  return out.vitesse !== 100 || out.recolte || out.graines || out.actions || out.amitie ? out : null;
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
 * Les graines de plus d'une culture récoltée à la main (0 sans effet).
 * @param {object} state
 */
export function grainesDuPlat(state) {
  const e = effetEnCours(state);
  return e ? e.graines : 0;
}

/**
 * Les gestes de plus par outil (0 sans effet ; F20, gestes.js).
 * @param {object} state
 */
export function actionsDuPlat(state) {
  const e = effetEnCours(state);
  return e ? e.actions : 0;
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
 * L'effet `e` (effetDuPlat, ou effetEnCours avec `reste`) en mots, sans sa durée : une liste.
 * @param {object} e
 */
function morceaux(e) {
  const l = [];
  if (e.vitesse && e.vitesse !== 100)
    l.push(`${e.vitesse > 100 ? '+' : '−'}${Math.abs(e.vitesse - 100)} % de vitesse à pied`);
  if (e.recolte) {
    const noms = Object.keys(e.recolte).map((k) => (DATA.OBJETS[k] ? DATA.OBJETS[k].nom.toLowerCase() : k));
    l.push(`+1 à chaque cueillette (${noms.join(', ')})`);
  }
  if (e.graines) l.push(`+${e.graines} graine à chaque récolte au potager`);
  if (e.actions) l.push(`+${e.actions} ${e.actions > 1 ? 'gestes' : 'geste'} par outil`);
  return l;
}

/**
 * L'effet du plat `item` en mots (« +25 % de vitesse à pied pendant 6 h »), ou ''.
 * @param {string} item
 */
export function texteEffet(item) {
  const e = effetDuPlat(item);
  if (!e) return '';
  const l = morceaux(e);
  const duree = Number.isFinite(e.jusqua) ? `jusqu'à ${e.jusqua} h` : `pendant ${e.heures} h`;
  const out = l.length ? [`${l.join(', ')} ${duree}`] : [];
  if (e.amitie) out.push(`+${e.amitie} d'amitié à chaque première conversation du jour jusqu'au coucher`);
  return out.join(', ');
}

/**
 * L'effet en cours en mots (« +25 % de vitesse à pied encore 4 h »), ou ''.
 * @param {object} state
 */
export function texteEnCours(state) {
  const e = effetEnCours(state);
  if (!e) return '';
  const l = morceaux(e);
  const out = l.length ? [`${l.join(', ')} encore ${Math.ceil(e.reste)} h`] : [];
  if (e.amitie) out.push(`+${e.amitie} d'amitié à chaque première conversation du jour jusqu'au coucher`);
  return out.join(', ');
}
