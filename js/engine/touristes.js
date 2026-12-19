/* js/engine/touristes.js — les touristes du voilier (docs/jeu.md § 9.4).

   Dès le port de niveau PORT.BAC.QUOTIDIEN, le voilier passe chaque jour (bac.js) et amène des touristes. Leur nombre
   suit la réputation de l'île (reputationIle : la moyenne, sur les vocations, de leur score rapporté à leur dernier
   palier, de 0 à 100 ; vocations.js reputationVocation) : PORT.TOURISTES.PALIERS donne, à partir d'une réputation,
   combien en viennent par jour (un demi : un jour sur deux) et le budget de chacun ; WEEKEND de plus le samedi et le
   dimanche (le jour 1 est un lundi).

   Leur journée (touristesDuJour) se tire de la graine de la partie et du jour (sans toucher au hasard de la partie) :
   chacun descend du voilier (la dernière travée du ponton, du côté où il accoste), flâne sur la place du village,
   visite un à trois commerces ouverts (devant leur comptoir), flâne encore, et remonte à bord avant son départ.
   À mi-visite d'un commerce, il y achète une pièce de ce qui est en vente (artisans.js vendreAuTouriste : ce que son
   budget peut encore payer, tiré parmi les offres ; rien s'il n'y a rien à sa portée) : les pièces vont à l'artisan,
   et sont taxées la nuit comme ses autres revenus. Le moteur fait l'achat à l'heure (avancerTouristes, à chaque pas de
   la ferme) ; la nuit, celui qu'on n'a pas vu (touristesNuit).

   state.port.touristes = { jour, faits: { "touriste:visite": 1 }, depense: { touriste: pièces }, achats: n,
   recette: pièces } : les achats du jour (remis à zéro le jour suivant). */

import { DATA } from './catalog.js';
import { mulberry32 } from './base.js';
import { hache } from './hache.js';
import { farmSeed } from './terrain.js';
import { clockHours, nightActive } from './clock.js';
import { commercesOuverts, devantComptoir, enVenteAuCommerce, vendreAuTouriste } from './artisans.js';
import { idsVocations, paliersDe, reputationVocation } from './vocations.js';
import { voilierQuotidien } from './commande-voilier.js';
import { tirerApparence } from './apparence.js';
import { prenomsDuJeu } from './village.js';
import { casePlace } from './ile/village.js';
import { portIle } from './ile/port-ile.js';
import { estPartieIle } from './ile/jeu.js';

const TO = () => DATA.PORT.TOURISTES || {};
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
const nombre = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
const rngDe = (cle) => mulberry32(hache(cle));
// (les chapeaux de touriste : DATA.FAMILLE.PROFIL.APPARENCE.COUVRE_CHEF)
const CHAPEAUX = ['paille', 'casquette'];

/**
 * La réputation de l'île, de 0 à 100 : la moyenne, sur les vocations, de leur score (leur réputation) rapporté à leur
 * dernier palier.
 * @param {object} state
 */
export function reputationIle(state) {
  const ids = idsVocations();
  if (!ids.length) return 0;
  let t = 0;
  for (const id of ids) {
    const P = paliersDe(id),
      max = P.length ? Number(P[P.length - 1].score) : 0;
    if (max > 0) t += Math.min(1, reputationVocation(state, id).score / max);
  }
  return Math.round((100 * t) / ids.length);
}

/**
 * Le palier des touristes pour une réputation : { des, n, budget }.
 * @param {number} rep
 */
export function palierTouristes(rep) {
  const P = (TO().PALIERS || []).filter(objet);
  let p = P[0] || { des: 0, n: 0, budget: [0, 0] };
  for (const x of P) if (rep >= nombre(x.des, 0)) p = x;
  return p;
}

/** Le jour `jour` est-il un samedi ou un dimanche (le jour 1 est un lundi) ? */
export const weekend = (jour) => (Math.max(1, Math.floor(Number(jour) || 1)) - 1) % 7 >= 5;

// La case où les touristes descendent : la dernière travée du ponton, sur la voie de la caisse de dépôt (celle où le
// voilier accoste) ; à défaut, la case du port.
function caseQuai(state) {
  const d = portIle(state);
  if (!d) return null;
  const travee = Array.isArray(d.ponton) && d.ponton.length ? d.ponton[d.ponton.length - 1] : null;
  const c = travee ? travee[d.cote < 0 ? 2 : 1] : null;
  return Number.isInteger(c) ? c : Number.isInteger(state.portIle && state.portIle.case) ? state.portIle.case : null;
}

let memoCle = null,
  memoTouristes = null;

/**
 * Les touristes du jour `jour` : [{ id, prenom, genre, apparence, budget, journee: [{ de, a, lieu: 'quai' | 'place' |
 * 'commerce', case, commerce?, achat? (l'heure de l'achat) }] }] ; vide si le voilier ne passe pas chaque jour.
 * @param {object} state
 * @param {number} [jour]
 */
export function touristesDuJour(state, jour = jourDe(state)) {
  if (!estPartieIle(state) || !voilierQuotidien(state)) return [];
  const quai = caseQuai(state);
  if (quai === null) return [];
  // (sans place au village, ils flânent devant la halle du port)
  const d = portIle(state),
    place = casePlace(state) ?? (d && Number.isInteger(d.devant) ? d.devant : null);
  const C = commercesOuverts(state)
    .map((c) => ({ id: c.id, devant: devantComptoir(state, c) }))
    .filter((c) => c.devant.length);
  const rep = reputationIle(state),
    graine = farmSeed(state) || 'ile';
  const cle = JSON.stringify([jour, graine, rep, quai, place, C.map((c) => [c.id, c.devant[0]])]);
  if (memoCle === cle && memoTouristes) return memoTouristes;
  const R = TO(),
    p = palierTouristes(rep),
    rnd = rngDe(`${graine}:touristes:${jour}`);
  let n = Math.floor(nombre(p.n, 0));
  if (rnd() < nombre(p.n, 0) - n) n += 1;
  if (weekend(jour)) n += Math.floor(nombre(R.WEEKEND, 0));
  const lieux = { quai, place, C },
    pris = new Set(),
    out = [];
  for (let i = 0; i < n; i++) out.push(unTouriste(state, rngDe(`${graine}:touriste:${jour}:${i}`), i, p, lieux, pris));
  memoCle = cle;
  memoTouristes = out;
  return out;
}

// Le touriste de rang `i` (tiré avec `r`) : son prénom (pas un de `pris`), son apparence (un chapeau), son budget (du
// palier `p`) et sa journée, entre le quai, la place (`lieux.place`, ou le quai) et les commerces (`lieux.C`).
function unTouriste(state, r, i, p, lieux, pris) {
  const R = TO(),
    { quai, place, C } = lieux;
  const genre = r() < 0.5 ? 'f' : 'm';
  const noms = prenomsDuJeu(state, genre).filter((x) => !pris.has(x));
  const prenom = noms.length ? noms[Math.floor(r() * noms.length)] : `Touriste ${i + 1}`;
  pris.add(prenom);
  const apparence = tirerApparence(r, { enfant: false, genre });
  apparence.tenue = { ...apparence.tenue, couvre_chef: CHAPEAUX[Math.floor(r() * CHAPEAUX.length)] };
  const [b0, b1] = Array.isArray(p.budget) ? p.budget : [0, 0];
  const budget = Math.round(b0 + r() * (b1 - b0));
  const [c0, c1] = Array.isArray(R.COMMERCES) ? R.COMMERCES : [1, 1];
  const visite = nombre(R.VISITE, 0.75),
    [, fin] = DATA.PORT.BAC.HEURES,
    ecart = nombre(R.ECART, 0.2);
  const arrivee = nombre(R.ARRIVEE, 9.25) + i * ecart,
    retour = Math.min(fin - 0.5, nombre(R.RETOUR, 16) + i * ecart);
  const flane = { lieu: place === null ? 'quai' : 'place', case: place === null ? quai : place };
  let t = arrivee + 0.5 + r() * 0.75;
  const journee = [{ de: arrivee, a: t, ...flane }];
  // (les commerces qu'il visite : tirés sans répétition, autant que le temps le permet)
  const reste = C.slice(),
    m = Math.min(reste.length, c0 + Math.floor(r() * (c1 - c0 + 1)), Math.floor((retour - t) / (visite + 0.25)));
  for (let k = 0; k < m; k++) {
    const c = reste.splice(Math.floor(r() * reste.length), 1)[0];
    const a = t + visite + 0.25;
    journee.push({
      de: t,
      a,
      lieu: 'commerce',
      case: c.devant[i % c.devant.length],
      commerce: c.id,
      achat: t + 0.25 + visite / 2,
    });
    t = a;
  }
  if (t < retour) journee.push({ de: t, a: retour, ...flane });
  journee.push({ de: Math.max(t, retour), a: fin, lieu: 'quai', case: quai });
  return { id: `tr-${i + 1}`, prenom, genre, apparence, budget, journee };
}

// Les achats du jour (state.port.touristes), remis à zéro un autre jour.
function achatsDe(state, jour) {
  const p = objet(state.port) ? state.port : null;
  if (!p) return null;
  const T = p.touristes;
  if (!objet(T) || T.jour !== jour || !objet(T.faits) || !objet(T.depense))
    p.touristes = { jour, faits: {}, depense: {}, achats: 0, recette: 0 };
  return p.touristes;
}

// Le touriste `t` achète au commerce de sa visite `k` : une pièce, tirée parmi les offres que son budget peut payer.
function acheter(state, t, k, A) {
  const s = t.journee[k],
    cle = `${t.id}:${k}`;
  if (A.faits[cle]) return false;
  A.faits[cle] = 1;
  const reste = t.budget - (A.depense[t.id] || 0);
  const c = commercesOuverts(state).find((x) => x.id === s.commerce);
  if (!c || reste <= 0) return false;
  const offres = enVenteAuCommerce(state, c).filter((f) => f.n > 0 && f.prix > 0 && f.prix <= reste);
  if (!offres.length) return false;
  const r = rngDe(`${farmSeed(state) || 'ile'}:achat-touriste:${A.jour}:${t.id}:${k}`);
  const f = offres[Math.floor(r() * offres.length)];
  const x = vendreAuTouriste(state, c.id, f.objet, f.teinte || null);
  if (!x.ok) return false;
  A.depense[t.id] = (A.depense[t.id] || 0) + x.prix;
  A.achats += 1;
  A.recette += x.prix;
  return true;
}

/**
 * À chaque pas de la ferme : les touristes arrivés à mi-visite d'un commerce y achètent. → le nombre d'achats.
 * @param {object} state
 */
export function avancerTouristes(state) {
  if (nightActive(state)) return 0;
  return faireAchats(state, clockHours(state));
}

/**
 * La nuit (runNight) : les achats du jour qu'on n'a pas vus se font. → { achats, recette } ou null.
 * @param {object} state
 */
export function touristesNuit(state) {
  const n = faireAchats(state, Infinity);
  const A =
    objet(state.port) && objet(state.port.touristes) && state.port.touristes.jour === jourDe(state)
      ? state.port.touristes
      : null;
  return n || (A && A.achats) ? { achats: A ? A.achats : n, recette: A ? A.recette : 0 } : null;
}

function faireAchats(state, h) {
  const L = touristesDuJour(state);
  if (!L.length) return 0;
  const A = achatsDe(state, jourDe(state));
  if (!A) return 0;
  let n = 0;
  for (const t of L)
    for (let k = 0; k < t.journee.length; k++) {
      const x = t.journee[k];
      if (x.lieu === 'commerce' && h >= x.achat && !A.faits[`${t.id}:${k}`] && acheter(state, t, k, A)) n++;
    }
  return n;
}

/**
 * Pour la scène (le modèle de la carte) : les touristes du jour, ou null : [{ id, prenom, genre, apparence, journee, parole }].
 * @param {object} state
 */
export function touristesModele(state) {
  const L = touristesDuJour(state);
  return L.length
    ? L.map((t) => ({
        id: t.id,
        prenom: t.prenom,
        genre: t.genre,
        apparence: t.apparence,
        journee: t.journee,
        parole: paroleTouriste(state, t.id),
      }))
    : null;
}

/**
 * Ce que dit un touriste qu'on touche (PORT.TOURISTES.PAROLES), tiré de son id et du jour.
 * @param {object} state
 * @param {string} id
 */
export function paroleTouriste(state, id) {
  const P = TO().PAROLES || [];
  if (!P.length) return '';
  return P[Math.floor(rngDe(`${farmSeed(state) || 'ile'}:parole-touriste:${jourDe(state)}:${id}`)() * P.length)];
}
