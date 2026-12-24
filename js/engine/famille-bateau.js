/* ==========================================================================
   La famille qui rejoint le joueur par le bateau (docs/jeu.md § 3.3 ; les réglages : VILLAGE.FAMILLE_BATEAU,
   data/village.json).

   On arrive seul sur l'île. Au niveau NIVEAU, une lettre : la famille veut venir. Le joueur choisit qui vient (un
   adulte, qui sera le compagnon, et de 0 à ENFANTS_MAX enfants), les habille à l'armoire (js/ui/famille-bateau.js),
   puis valide. Il faut un lit par personne (et pour le joueur) dans le logement construit : les couchages des pièces
   closes et de l'étage, sans la tente ni les maisons marquées d'une boîte aux lettres (celles des villageois). Le jour
   où les lits y sont (noterLits, à chaque veille de la page), le bateau est annoncé ; **le lendemain matin**, il
   accoste (le voilier au port s'il est bâti, sinon une barque sur la plage : bateauDeLaFamille) et la famille débarque
   (arriveeFamille). Un lit repris avant le matin : le bateau attend de nouveau.

   L'état : state.familleBateau = { attendus: [{ enfant, genre, perso, prenom, apparence }] | null, prete: le jour où
   les lits y étaient | null, arrivee: le jour de l'arrivée | null }. Une partie qui a déjà une famille (plus d'un membre) n'est pas concernée.
   ========================================================================== */

import { DATA } from './catalog.js';
import { mulberry32 } from './base.js';
import { fail } from './devices.js';
import { hache } from './hache.js';
import { farmSeed } from './terrain.js';
import { prenomsDuJeu } from './village.js';
import { levelReached } from './levels.js';
import { addMember, cleanFirstName, persoMax, validApparence, validFirstName } from './family.js';
import { mainCharacter } from './depart.js';
import { maisonsMarquees, piecesCloses } from './blocs.js';
import { couchagesEtage } from './etage.js';
import { casePort } from './ile/village.js';

const R = () => DATA.VILLAGE.FAMILLE_BATEAU;

function etat(state) {
  const e = state.familleBateau;
  return e && typeof e === 'object' && !Array.isArray(e) ? e : { attendus: null, arrivee: null };
}

// La famille est-elle arrivée (ou la partie en avait-elle déjà une) ?
export function familleArrivee(state) {
  const membres = (state.famille && state.famille.membres) || [];
  return membres.length > 1 || etat(state).arrivee != null;
}

// La lettre attend une réponse : le niveau est atteint, le joueur est seul et n'a pas encore choisi qui vient.
export function lettreFamille(state) {
  if (!state.famille || state.famille.configuree === false || familleArrivee(state)) return false;
  return levelReached(state) >= R().NIVEAU && !Array.isArray(etat(state).attendus);
}

// Ceux que le joueur a choisis, qui attendent leurs lits pour venir (une copie), ou [].
export function familleAttendue(state) {
  const a = etat(state).attendus;
  return !familleArrivee(state) && Array.isArray(a) ? a.map((m) => ({ ...m })) : [];
}

// Les lits du logement construit : les couchages des pièces closes et de l'étage, sans les tentes ni les maisons des
// villageois.
export function litsDuLogement(state) {
  const reserves = new Set(maisonsMarquees(state).map((m) => m.piece));
  const enBas = piecesCloses(state)
    .filter((p) => !reserves.has(p))
    .reduce((n, p) => n + p.paillasses.length, 0);
  return enBas + couchagesEtage(state).length;
}

// Les lits qu'il faut pour toute la famille : le joueur et ceux qui viennent (n arrivants).
export function litsPourLaFamille(n) {
  return 1 + n;
}

// Un tirage propre à la partie (la graine) et à la clé.
const rngDe = (state, cle) => mulberry32(hache(`${farmSeed(state) || 'ile'}:famille-bateau:${cle}`));

// Un membre proposé, tiré de la graine : { enfant, genre, perso, prenom, apparence: null }. `k` : son rang (0 pour
// l'adulte, 1 et 2 pour les enfants) ; `pris` : les prénoms déjà donnés (évités).
export function membrePropose(state, enfant, k, pris = []) {
  const r = rngDe(state, `${enfant ? 'enfant' : 'adulte'}-${k}`);
  const principal = mainCharacter(state);
  // (l'adulte : de l'autre genre que le joueur, le plus souvent)
  const genre =
    !enfant && principal && principal.genre && r() < 0.8
      ? principal.genre === 'f'
        ? 'm'
        : 'f'
      : r() < 0.5
        ? 'f'
        : 'm';
  const H = DATA.HABITANTS.PERSOS[enfant ? 'enfant' : 'adulte'] || {};
  const max = persoMax({ enfant });
  const persos = (H[genre] || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= max);
  const deja = new Set(pris.map((p) => String(p).toLowerCase()));
  if (principal && principal.prenom) deja.add(String(principal.prenom).toLowerCase());
  const prenoms = prenomsDuJeu(state, genre).filter((p) => validFirstName(p) && !deja.has(String(p).toLowerCase()));
  const un = (l, d) => (l.length ? l[Math.floor(r() * l.length)] : d);
  return {
    enfant: !!enfant,
    genre,
    perso: un(persos, 1),
    prenom: un(prenoms, genre === 'f' ? 'Lou' : 'Noé'),
    apparence: null,
  };
}

// La famille proposée par la lettre : l'adulte, puis `enfants` enfants (0 à ENFANTS_MAX).
export function famillePropose(state, enfants = 0) {
  const n = Math.max(0, Math.min(R().ENFANTS_MAX, Math.floor(Number(enfants) || 0)));
  const l = [];
  for (let k = 0; k <= n; k++)
    l.push(
      membrePropose(
        state,
        k > 0,
        k,
        l.map((m) => m.prenom),
      ),
    );
  return l;
}

// La réponse à la lettre : `membres`, la famille qui vient (l'adulte d'abord, puis les enfants), chacun vérifié.
// → { ok, attendus, lits: ceux qu'il faut, manque: ceux qui manquent encore }.
export function choisirFamille(state, membres) {
  if (!lettreFamille(state)) return fail("La lettre de ta famille n'attend pas de réponse.");
  if (!Array.isArray(membres) || !membres.length) return fail('Choisis qui vient.');
  const adultes = membres.filter((m) => m && !m.enfant),
    enfants = membres.filter((m) => m && m.enfant);
  if (adultes.length !== 1 || !membres[0] || membres[0].enfant) return fail("Un adulte vient avec toi, d'abord.");
  if (enfants.length > R().ENFANTS_MAX) return fail(`${R().ENFANTS_MAX} enfants au plus.`);
  if (1 + membres.length > DATA.FAMILLE.COMPOSITION.MEMBRES_MAX) return fail('La famille est trop grande.');
  const attendus = [];
  for (const m of membres) {
    const enfant = !!m.enfant;
    const prenom = cleanFirstName(m.prenom);
    if (!validFirstName(prenom)) return fail(`Un prénom de 1 à ${DATA.FAMILLE.PROFIL.PRENOM_MAX} signes.`);
    if (!Number.isInteger(m.perso) || m.perso < 1 || m.perso > persoMax({ enfant })) return fail('Personnage inconnu.');
    const apparence = m.apparence == null ? null : validApparence(m.apparence, enfant);
    if (m.apparence != null && !apparence) return fail('Apparence inconnue.');
    attendus.push({ enfant, genre: m.genre === 'm' ? 'm' : 'f', perso: m.perso, prenom, apparence });
  }
  state.familleBateau = { ...etat(state), attendus, prete: null, arrivee: null };
  const lits = litsPourLaFamille(attendus.length);
  return { ok: true, attendus: attendus.length, lits, manque: Math.max(0, lits - litsDuLogement(state)) };
}

// Les lits qui manquent encore pour que la famille attendue arrive (0 : elle peut venir), ou null : personne n'est
// attendu.
export function litsManquants(state) {
  const a = familleAttendue(state);
  if (!a.length) return null;
  return Math.max(0, litsPourLaFamille(a.length) - litsDuLogement(state));
}

// Les lits relevés (à chaque veille de la page) : le jour où ils y sont, le bateau est annoncé pour le lendemain matin ;
// un lit qui manque de nouveau l'annule. → 'annonce' (le bateau vient d'être annoncé), 'annule' ou null.
export function noterLits(state) {
  const manque = litsManquants(state);
  if (manque == null) return null;
  const e = etat(state);
  if (manque === 0 && e.prete == null) {
    state.familleBateau = { ...e, prete: state.day };
    return 'annonce';
  }
  if (manque > 0 && e.prete != null) {
    state.familleBateau = { ...e, prete: null };
    return 'annule';
  }
  return null;
}

// Le bateau est-il annoncé (les lits y sont : il accoste au matin) ?
export function bateauAnnonce(state) {
  return familleAttendue(state).length > 0 && etat(state).prete != null;
}

// Le bateau qui amène la famille : 'voilier' si le port est bâti, sinon 'barque' (sur la plage).
export function bateauDeLaFamille(state) {
  return casePort(state) === null ? 'barque' : 'voilier';
}

// Le matin venu (le jour d'après celui où les lits y étaient), la famille attendue débarque : chacun entre dans la
// famille (addMember), avec son prénom, son personnage, son apparence. → { ok, arrives: [ids], bateau } ; refusé tant
// qu'il manque des lits ou que le matin n'est pas venu.
export function arriveeFamille(state) {
  const a = familleAttendue(state);
  if (!a.length) return fail("Personne n'est attendu.");
  const manque = litsManquants(state);
  if (manque > 0) return fail(`Il manque ${manque} lit${manque > 1 ? 's' : ''} dans ton logement.`);
  const e = etat(state);
  if (e.prete == null || !(state.day > e.prete)) return fail('Le bateau accoste demain matin.');
  const arrives = [];
  for (const m of a) {
    const r = addMember(state, m.enfant);
    if (!r.ok) return r;
    const membre = state.famille.membres.find((x) => x.id === r.id);
    membre.prenom = m.prenom;
    membre.genre = m.genre;
    membre.perso = m.perso;
    if (m.apparence) membre.apparence = m.apparence;
    arrives.push(r.id);
  }
  state.familleBateau = { attendus: null, prete: null, arrivee: state.day };
  return { ok: true, arrives, bateau: bateauDeLaFamille(state) };
}
