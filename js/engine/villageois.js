import { DATA } from './catalog.js';
import { coffresDesMaisons, litsDesMaisons, meublesDesMaisons, rangerLesCoffresDesMaisons } from './coffre-maison.js';
import { niveauPort } from './port.js';
import { jourDeBac, prochainBac } from './bac.js';
import { mulberry32 } from './base.js';
import { fail } from './devices.js';
import { hache } from './hache.js';
import { farmSeed, farmTerrain } from './terrain.js';
import { prenomsDuJeu } from './village.js';
import { hourOfDay, nightActive } from './clock.js';
import { penalite } from './inventory.js';
import { maisonsMarquees, litsDeLaFamille, piecesCloses } from './blocs.js';
import { mangerAuRangement } from './repas.js';
import { platsBonheur, varieteBonheur, versCible } from './bonheur.js';
import { cleDiversite, tirerApparence } from './apparence.js';
import { ajouterAmitie, amitieDe, goutsTires } from './amitie.js';
import { validApparence } from './family.js';
import { bonheurDesLiens, estBebe, foyerDe, poserAffinite } from './liens.js';
import { deposerSurplusAuCommun, mangerSesProvisions, mangerSonPanier, partDue, plaisirDuJour, prendrePart, ventesEntreVillageois } from './bourse.js';
import { bonheurDesTraits, traitsTires } from './traits.js';
import { chroniqueArrivee } from './chronique.js';
import { bonheurDeLaFete } from './fetes-village.js';
import { lienArrivee } from './vocation-village.js';
import { cuisineDuVillage, desservirLaTable, gardeMangerCommun, noterMange, servirLaTable } from './garde-manger.js';
import { estTacheCommerce } from './artisans.js';
import { estPartieIle } from './ile/jeu.js';
import { capacitePlace, casePlace, heuresArrivee, refusArriveeIle } from './ile/village.js';
import { payerLesSalaires, projetBati, salaireDe } from './ile/economie.js';
import { aLEcole, formationLaNuit } from './ile/ecole.js';


/* ---------- les villageois de l'île (le chantier « l'île à bâtir », fiche I3a) ----------

   Le moteur des villageois reprend des habitants des hameaux d'avant ce qui sert : le tirage à graine des
   prénoms et des personnages (HABITANTS.PRENOMS, PERSOS), l'apparence (apparence.js), les goûts (amitie.js), un
   repas qui couvre le besoin d'un adulte (FAMILLE.AJ.adulte) et le bonheur qui suit les règles de la famille
   (bonheur.js). Il laisse le reste (le métier, le garde-manger, la réserve du hameau) : un villageois mange à la
   boîte commune de la ferme. Un villageois est un adulte (fiche I6b, liens.js : deux proches peuvent former un foyer
   sous le même toit, et un foyer accueillir un enfant, v.enfant, venu par le bac) ; son
   travail est ailleurs (ses tâches : taches.js, fiche I3c). Une partie n'a pas de
   state.villageois (le champ naît avec le premier villageois).

   state.villageois = [{
     id (« vg-1 », « vg-2 »… : son rang d'arrivée), prenom, genre ('f' | 'm'), perso (son personnage du catalogue),
     apparence ({ identite, tenue }, comme un habitant), gouts ({ objet: 'adore' | 'aime' | 'deteste' }),
     maison (la case de la boîte aux lettres de sa maison, ou null : il attend une maison et dort à l'abri),
     lit (son couchage : une case de sa maison, ou null), bourse (ses pièces), bonheur (0 à BONHEUR.MAX),
     faim (ce qui a manqué à son dernier repas, en énergie : 0, il a mangé à sa faim), arrive (le jour de son
     arrivée), repos (true : sans lit la nuit dernière, il se repose aujourd'hui ; il ne part pas), cadence (F19 : les
     actions de plus ou de moins aujourd'hui, d'après son repas de la nuit, cadenceDuRepas),
     accueil ('en_route' : il marche du port à sa maison, la scène le montre ; null : il est chez lui),
     sansMaison (le jour où il a perdu sa maison, ou null), avis ([« arrive », « sans_maison », « installe »] :
     ce que la page doit encore dire au joueur), journal ([{ jour, mange, energie, besoin, lit, bonheur, et (I3c) tache,
     actions, produit, et (I3d) repos (true : il s'est reposé ce jour-là), utilise (ce que son travail a pris au coffre) }] : ses derniers jours, VILLAGE.ARRIVEE.JOURNAL
     au plus ; le tableau des villageois les lit, tableau.js) ;
     et (I3c, taches.js) tache, outil, vendre, semis, travail ;
     et (I6c, traits.js) traits (ses deux ou trois traits de personnalité, tirés à son arrivée), traitsConnus (ceux que
     le joueur a découverts), indices ({ trait: [n, dernier jour] } : ce qu'on l'a vu faire ou entendu dire) }].

   Une maison libre : une pièce close du genre maison de la terre du joueur, marquée « à un villageois » par une
   boîte aux lettres posée contre sa porte (blocs.js, maisonsMarquees), où personne n'habite, avec un lit que la
   famille ne prend pas (la famille dort d'abord dans les autres lits : blocs.js, couchages). L'arrivée
   (VILLAGE.ARRIVEE) : un jour de bac, pendant que le bac est à quai (PORT.BAC.HEURES, js/engine/bac.js ; la page appelle arriveeDue puis arriverVillageois ; la nuit
   installe d'un coup celui qui n'est pas venu), voir arriveeRefus. La nuit (villageoisNuit, appelé par runNight) :
   chacun mange à la boîte commune, dort dans son lit ; son bonheur suit la règle de la famille ; sans lit, il se
   repose le lendemain ; son repas règle sa cadence du lendemain (F19, cadenceDuRepas). Sa maison retirée (sa boîte, son lit ou sa pièce disparus), il dort à
   l'abri et attend une maison libre, qu'il prend dès qu'il y en a une (verifierMaisons). */

export const ARRIVEE = (DATA.VILLAGE && DATA.VILLAGE.ARRIVEE) || {};
const HABITANTS = DATA.HABITANTS;

const graineDe = (state) => farmSeed(state) || 'ile';
const rngDe = (cle) => mulberry32(hache(cle));
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
const besoinAdulte = () => DATA.FAMILLE.AJ.adulte;

/* ---------- les villageois de la partie ---------- */

// Les villageois de la partie (une liste ; [] sans eux, ou le chantier éteint). Ne crée rien.
export function villageoisDe(state) {
  return Array.isArray(state.villageois) ? state.villageois : [];
}

// Le villageois `id`, ou null.
export function trouverVillageois(state, id) {
  return villageoisDe(state).find((v) => v.id === id) || null;
}

// Combien de villageois sur l'île (la carte du joueur les compte).
export function nombreVillageois(state) {
  return villageoisDe(state).length;
}

/* ---------- les maisons ---------- */

// Les maisons libres : [{ boite (la case de sa boîte aux lettres : le nom de la maison), piece, lits (les
// couchages de la pièce que la famille ne prend pas) }], dans l'ordre des boîtes. Une maison où habite un
// villageois n'est pas libre (un villageois par maison : les foyers viendront avec I6b).
export function maisonsLibres(state) {
  const prises = new Set(villageoisDe(state).map((v) => v.maison).filter((m) => m !== null && m !== undefined));
  const famille = litsDeLaFamille(state);
  const out = [];
  for (const m of maisonsMarquees(state)) {
    if (prises.has(m.boite)) continue;
    const lits = m.piece.paillasses.filter((c) => !famille.has(c));
    if (lits.length) out.push({ boite: m.boite, piece: m.piece, lits });
  }
  return out;
}

// La maison du villageois `v` telle qu'elle est sur la carte : { boite, piece, lits (ceux que la famille ne
// prend pas) }, ou null (sa boîte, sa pièce ou ses lits disparus).
// `deja` : { marquees, famille } (maisonsMarquees, litsDeLaFamille), relevés une fois pour tous (la carte, fiche I3b).
export function maisonDe(state, v, deja = null) {
  if (v.maison === null || v.maison === undefined) return null;
  const m = (deja ? deja.marquees : maisonsMarquees(state)).find((x) => x.boite === v.maison);
  if (!m) return null;
  const famille = deja ? deja.famille : litsDeLaFamille(state);
  const lits = m.piece.paillasses.filter((c) => !famille.has(c));
  return lits.length ? { boite: m.boite, piece: m.piece, lits } : null;
}

// Les maisons des villageois sont-elles toujours là ? Celui dont la maison a disparu (sa boîte aux lettres
// reprise, sa pièce ouverte, ses lits repris ou pris par la famille) dort à l'abri et attend (sansMaison ;
// l'avis « sans_maison ») ; son lit repris mais un autre libre dans sa maison : il le prend. Puis ceux qui
// attendent prennent les maisons libres, dans l'ordre d'arrivée (l'avis « installe »).
// → { perdues: [id], installes: [id] }.
export function verifierMaisons(state) {
  const out = { perdues: [], installes: [] };
  // (fiche I6b : sous le même toit, un foyer, chacun son lit ; un lit d'un autre n'est pas libre)
  const litsPris = (v) => new Set(villageoisDe(state).filter((o) => o !== v && o.maison === v.maison).map((o) => o.lit));
  // (les maisons marquées et les lits de la famille, relevés une fois : ils ne dépendent pas des lits des villageois)
  const deja = { marquees: maisonsMarquees(state), famille: litsDeLaFamille(state) };
  for (const v of villageoisDe(state)) {
    if (v.maison === null || v.maison === undefined) continue;
    const m = maisonDe(state, v, deja);
    if (m && m.lits.includes(v.lit) && !litsPris(v).has(v.lit)) continue;
    if (m) {
      const pris = litsPris(v), libre = m.lits.find((c) => !pris.has(c));
      // (sous un toit partagé sans lit pour lui : il garde sa maison et les siens, il dort par terre en attendant)
      if (libre !== undefined || foyerDe(state, v.id)) { v.lit = libre ?? null; continue; }
    }
    v.maison = null;
    v.lit = null;
    v.sansMaison = jourDe(state);
    avis(v, 'sans_maison');
    out.perdues.push(v.id);
  }
  for (const v of villageoisDe(state)) {
    if (v.maison !== null && v.maison !== undefined) continue;
    const libre = maisonsLibres(state)[0];
    if (!libre) break;
    v.maison = libre.boite;
    v.lit = libre.lits[0];
    v.sansMaison = null;
    // (celui qui attendait sa première maison n'en avait pas perdu : seulement l'avis qu'il s'installe)
    v.avis = (v.avis || []).filter((a) => a !== 'sans_maison');
    avis(v, 'installe');
    out.installes.push(v.id);
  }
  return out;
}

function avis(v, quoi) {
  if (!Array.isArray(v.avis)) v.avis = [];
  if (!v.avis.includes(quoi)) v.avis.push(quoi);
}

// Ce que la page doit encore dire au joueur : [{ id, quoi }] ; ils sont retirés (la page les dit une fois).
export function prendreAvis(state) {
  const out = [];
  for (const v of villageoisDe(state)) {
    for (const quoi of v.avis || []) out.push({ id: v.id, quoi });
    v.avis = [];
  }
  return out;
}

/* ---------- l'arrivée ---------- */

// Le niveau du port : niveauPort (js/engine/port.js, fiche I1a ; un port sans niveau compte pour PORT.NIVEAU_DEPART).

// Combien de villageois (adultes) au plus : un seul plafond, celui de la place du village à son niveau
// (ILE.VILLAGE.NIVEAUX ; docs/jeu.md F19). Le port n'en fait plus venir davantage.
export function plafondVillageois(state) {
  return capacitePlace(state);
}

// Les jours du bac : ceux du bac de la fiche I1c (js/engine/bac.js : jourDeBac, prochainBac ; PORT.BAC.PERIODE),
// le seul bac du jeu : c'est lui qui amène les villageois.
export { jourDeBac, prochainBac };

// Un nouveau venu peut-il débarquer ? null, ou la raison (un texte pour le joueur). `o.jour` : false pour ne
// pas regarder le jour (ce qu'il manque, hors du bac : la fiche de la maison).
export function arriveeRefus(state, o = {}) {
  const V = villageoisDe(state), n = V.length, jour = jourDe(state);
  // (l'île de 300 × 300, docs/jeu.md : ils arrivent sur la place du village, qui fixe combien elle en accueille)
  if (estPartieIle(state)) {
    const r = refusArriveeIle(state, jour, o.jour !== false);
    if (r) return r;
    if (!maisonsLibres(state).length) return 'Il faut une maison libre : une pièce close avec un lit libre et une boîte aux lettres contre sa porte.';
    return null;
  }
  if (o.jour !== false) {
    if (!jourDeBac(state, jour)) return `Le bac ne passe pas aujourd'hui (prochain passage : jour ${prochainBac(state)}).`;
    if (V.some((v) => v.arrive === jour)) return 'Un seul nouveau venu par passage du bac.';
  }
  if (!maisonsLibres(state).length) return 'Il faut une maison libre : une pièce close avec un lit libre et une boîte aux lettres contre sa porte.';
  // (le premier vient dès la première maison libre ; les suivants veulent de la place au village ; F20 : plus de réserve
  // de nourriture)
  if (n >= 1) {
    // (fiche I6b : les enfants ne comptent pas)
    if (V.filter((v) => !v.enfant).length >= plafondVillageois(state)) return `La place du village n'accueille que ${plafondVillageois(state)} villageois à son niveau.`;
  }
  return null;
}

// Est-ce l'heure qu'un nouveau venu débarque (la page le met en route) ? Le jour de bac, de HEURE à FIN h, de
// jour, la famille installée, s'il peut venir (arriveeRefus).
export function arriveeDue(state) {
  if (nightActive(state)) return false;
  if (!state.famille || state.famille.configuree === false) return false;
  const h = hourOfDay(state), [debut, fin] = estPartieIle(state) ? heuresArrivee() : DATA.PORT.BAC.HEURES;
  if (h < debut || h >= fin) return false;
  return arriveeRefus(state) === null;
}

// Le nouveau venu, tiré de la graine de la partie et de son rang d'arrivée : { prenom, genre, perso, apparence,
// gouts, traits }. Ni son prénom, ni son personnage, ni son apparence ne sont ceux d'un autre villageois ou d'un membre
// de la famille (deux villageois ne sont jamais identiques). Ne change pas la partie.
export function tirerVillageois(state, rang = villageoisDe(state).length + 1) {
  const g = graineDe(state), rnd = rngDe(`${g}:villageois:${rang}`);
  const V = villageoisDe(state), F = (state.famille && state.famille.membres) || [];
  const genre = rnd() < 0.5 ? 'f' : 'm';
  const prenomsPris = new Set([...V, ...F].map((m) => String(m.prenom || '').toLowerCase()));
  const persosPris = new Set([...V.map((v) => v.perso), ...F.filter((m) => !m.enfant).map((m) => m.perso)]);
  const un = (liste) => liste[Math.floor(rnd() * liste.length)];
  // (fiche I7d : sans les noms du récit, village.js prenomsDuJeu)
  const tous = prenomsDuJeu(state, genre);
  const prenoms = tous.filter((p) => !prenomsPris.has(p.toLowerCase()));
  const prenom = prenoms.length ? un(prenoms) : `${un(tous)} ${rang}`;
  const persos = (HABITANTS.PERSOS.adulte[genre] || []).filter((p) => !persosPris.has(p));
  const perso = persos.length ? un(persos) : un(HABITANTS.PERSOS.adulte[genre]);
  const deja = new Set(V.filter((v) => objet(v.apparence)).map((v) => cleDiversite(v.apparence)));
  const apparence = tirerApparence(rngDe(`${g}:villageois:apparence:${rang}`), { enfant: false, genre }, deja);
  // (ses goûts : tirés de son rang dans la partie, parmi ceux de tous les métiers des hameaux, gardés avec lui ;
  // fiche I6a, amitie.js goutsTires)
  const gouts = goutsTires(`${g}:villageois:${rang}`);
  // (fiche I6c, traits.js : ses traits de personnalité, tirés de son rang ; pas la même liste qu'un autre villageois)
  const traits = traitsTires(state, rang, V);
  return { prenom, genre, perso, apparence, gouts, traits };
}

// Fiche I7f (migration-ile.js) : le premier ami d'une partie d'avant qui attend une maison (state.candidats), pris
// de la liste. Il garde son prénom, son personnage, son apparence, ses goûts et son amitié ; ses traits sont tirés de
// son rang, comme ceux d'un autre (il n'en avait pas). → { villageois (comme tirerVillageois, et ancienAmi : true),
// pts, connus } ou null.
function prendreCandidat(state, rang) {
  if (!Array.isArray(state.candidats)) return null;
  while (state.candidats.length) {
    const c = state.candidats.shift();
    if (!objet(c) || typeof c.prenom !== 'string' || !c.prenom) continue;
    if (!state.candidats.length) delete state.candidats;
    const t = tirerVillageois(state, rang), genre = c.genre === 'm' ? 'm' : 'f';
    const gouts = objet(c.gouts) && Object.keys(c.gouts).length ? { ...c.gouts } : t.gouts;
    return {
      villageois: {
        prenom: c.prenom, genre, perso: Number.isInteger(c.perso) ? c.perso : t.perso,
        apparence: objet(c.apparence) ? validApparence(c.apparence, false) || t.apparence : t.genre === genre ? t.apparence : tirerApparence(rngDe(`${graineDe(state)}:villageois:apparence:${rang}:ancien`), { enfant: false, genre }),
        gouts, traits: t.traits, ancienAmi: true,
      },
      pts: Math.max(0, Math.min(DATA.AMITIE.ECHELLE.MAX, Math.round(Number(c.pts) || 0))),
      connus: objet(c.connus) ? c.connus : {},
    };
  }
  delete state.candidats;
  return null;
}

// Un nouveau venu débarque et s'installe dans la première maison libre (sans vérifier le jour : arriveeRefus le
// fait). `o.direct` : il y est d'un coup (la nuit, loin de la vue) ; sinon il marche du port à sa maison
// (accueil « en_route » : la scène le montre, puis accueillirVillageois). → { ok, villageois } ou un refus.
export function arriverVillageois(state, o = {}) {
  const libre = maisonsLibres(state)[0];
  if (!libre) return fail('Pas de maison libre.');
  if (!Array.isArray(state.villageois)) state.villageois = [];
  const rang = state.villageois.length + 1;
  // (fiche I7f, migration-ile.js : un ami d'une partie d'avant, candidat, passe avant tout villageois tiré)
  const ancien = prendreCandidat(state, rang);
  const t = ancien ? ancien.villageois : tirerVillageois(state, rang);
  const v = {
    id: `vg-${rang}`, ...t, maison: libre.boite, lit: libre.lits[0], bourse: Number(ARRIVEE.BOURSE) || 0,
    bonheur: DATA.BONHEUR.DEPART, faim: 0, arrive: jourDe(state), repos: false,
    accueil: o.direct ? null : 'en_route', sansMaison: null, avis: o.direct ? ['arrive'] : [], journal: [],
    traitsConnus: [], indices: {},
  };
  state.villageois.push(v);
  // (fiche I6a : la famille l'accueille, l'amitié commence à VILLAGE.AMITIE.ACCUEIL points, « poli »)
  if (!amitieDe(state).pnj[v.id]) ajouterAmitie(state, v.id, ancien ? ancien.pts : Number((DATA.VILLAGE.AMITIE || {}).ACCUEIL) || 0);
  if (ancien) amitieDe(state).pnj[v.id].gouts = { ...ancien.connus };
  // (fiche I8a, vocation-village.js : un village convivial attire des gens qui y ont déjà un ami, un parent)
  const lien = lienArrivee(state, v, rngDe(`${graineDe(state)}:villageois:${rang}:lien`));
  if (lien && poserAffinite(state, v.id, lien.id, lien.affinite)) { v.lienArrivee = { id: lien.id, sorte: lien.sorte }; avis(v, `lien_arrivee:${lien.id}`); }
  // (fiche I7g : il s'installe, dans la chronique ; au troisième, le village prend un nom ; au dixième, sa ligne)
  chroniqueArrivee(state, v);
  return { ok: true, villageois: v };
}

// Il est arrivé à sa maison (la scène : il a frappé et dit sa ligne ; ou la nuit, s'il marchait encore) : il est
// chez lui, la page le dit au joueur (l'avis « arrive »). → le villageois, ou null.
export function accueillirVillageois(state, id) {
  const v = trouverVillageois(state, id);
  if (!v || v.accueil !== 'en_route') return null;
  v.accueil = null;
  avis(v, 'arrive');
  return v;
}

// Sa bulle à la porte : le salut de l'heure (HABITANTS.PHRASES.salut) et sa ligne (ARRIVEE.PHRASES), tirés de la
// graine. Une seule ligne.
export function phraseArrivee(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return '';
  const rnd = rngDe(`${graineDe(state)}:villageois:${v.id}:arrivee`);
  const un = (l) => (l && l.length ? l[Math.floor(rnd() * l.length)] : '');
  const h = hourOfDay(state), S = HABITANTS.PHRASES.salut;
  // (le salut de l'heure, sauf ce que dit qui reçoit une visite : c'est lui qui arrive)
  const salut = un((S[h < 10 ? 'matin' : h < 18 ? 'jour' : h < 22 ? 'soir' : 'nuit'] || []).filter((p) => !/visite|dort déjà/.test(p)));
  return [salut, un(ARRIVEE.PHRASES).replace('{prenom}', v.prenom)].filter(Boolean).join(' ');
}

// La case d'où il arrive : sur la place du village (l'île ; null hors d'elle).
export function caseArrivee(state) {
  return estPartieIle(state) ? casePlace(state) : null;
}

/* ---------- la nuit ---------- */

// Le bonheur que les meubles de sa maison ajoutent à sa cible (comme ceux de la famille : CIBLE.MEUBLES_MAX au
// plus) : les meubles posés dans sa pièce.
export function meublesMaison(state, v) {
  const m = maisonDe(state, v);
  if (!m) return 0;
  let t = 0;
  for (const c of m.piece.cases) {
    const s = DATA.ATELIER.BLOCS[(state.blocs || {})[c]], def = s && s.meuble && DATA.MEUBLES && DATA.MEUBLES[s.meuble];
    if (def) t += def.bonheur || 0;
  }
  return Math.min(DATA.BONHEUR.CIBLE.MEUBLES_MAX, t);
}

// La nuit d'un villageois (le jour `jour`) : il mange au rangement commun (le besoin d'un adulte), dort dans son
// lit ; son bonheur fait CIBLE.VITESSE % du chemin vers sa cible (la base, ses plats, leur variété, les meubles
// de sa maison ; CIBLE.FAIM de moins s'il a eu faim) ; sans pénalité (PENALITES.BONHEUR_BAISSE coupée), il ne
// baisse pas. Sans lit : il se repose demain ; ce qu'il a mangé règle sa cadence (cadenceDuRepas). → son entrée du journal.
// F19 : la cadence de demain d'après le repas de la nuit (`faim` : ce qui a manqué ; `mange` : { objet: n }).
export function cadenceDuRepas(state, faim, mange) {
  const C = DATA.VILLAGE.CADENCE || {};
  if (faim > 0) return Number(C.FAIM) || 0;
  return avecUnPlat(mange) ? bonusDuPlat(state) : 0;
}

// F19, F20 : ce qu'un plat donne de plus : PLAT, et RESTAURANT le restaurant bâti.
export function bonusDuPlat(state) {
  const C = DATA.VILLAGE.CADENCE || {};
  return (Number(C.PLAT) || 0) + (projetBati(state, 'restaurant') ? Number(C.RESTAURANT) || 0 : 0);
}

// Un plat dans le repas `mange` ({ objet: n }) : un plat, ou un objet à effet (F14).
const avecUnPlat = (mange) => Object.entries(mange || {}).some(([o, n]) => n > 0 && DATA.OBJETS[o] && (DATA.OBJETS[o].plat || DATA.OBJETS[o].effet));

// Ce qu'il mange (ses provisions, puis `commun`, puis son panier) jusqu'au besoin d'un repas : { siens: { mange,
// energie }, r0: { mange, energie, source }, besoin } (fiche I4, bourse.js : d'abord ce qu'il s'est acheté).
function mangerUnRepas(state, v, commun, table = null) {
  const besoin = v.enfant ? DATA.FAMILLE.AJ.enfant : besoinAdulte();
  const siens = table ? table.siens : mangerSesProvisions(v, besoin);
  const r0 = table ? { mange: table.mange, energie: table.energie, source: 'table' } : commun(Math.max(0, besoin - siens.energie));
  if (!table && gardeMangerCommun(state)) noterMange(state, r0.mange);
  // (encore faim : sa part qui attend le bac est à lui, il en mange)
  const reste = besoin - siens.energie - r0.energie;
  if (reste > 0) {
    const p = mangerSonPanier(v, reste);
    for (const [o, n] of Object.entries(p.mange)) siens.mange[o] = (siens.mange[o] || 0) + n;
    siens.energie += p.energie;
  }
  return { siens, r0, besoin };
}

// F20 (docs/jeu.md § 16 ; taches.js servicesDuJour) : le repas de midi d'un villageois au travail, la moitié de ses
// heures passée. Il mange au garde-manger commun (les plats d'abord : servirLaTable), sinon au réfrigérateur ou à la
// boîte du village (un plat d'abord). → { jour, mange, siens, energie, besoin, faim, plat, source } (v.travail.repas) :
// sa nuit ne le fait pas remanger.
export function repasDuMidi(state, v) {
  const commun = (besoin) => {
    if (!gardeMangerCommun(state)) return mangerAuRangement(state, besoin, true);
    const servi = servirLaTable(state, besoin), mange = {};
    let energie = 0;
    for (const u of servi.unites) { mange[u.objet] = (mange[u.objet] || 0) + 1; energie += u.energie; }
    return { mange, energie, source: 'garde-manger' };
  };
  const { siens, r0, besoin } = mangerUnRepas(state, v, commun);
  const energie = siens.energie + r0.energie;
  const tout = { ...r0.mange };
  for (const [o, n] of Object.entries(siens.mange)) tout[o] = (tout[o] || 0) + n;
  return { jour: jourDe(state), mange: r0.mange, siens: siens.mange, energieCommun: r0.energie, energie, besoin, faim: Math.max(0, besoin - energie), plat: avecUnPlat(tout), source: r0.source };
}

function nuitDe(state, v, jour, table = null) {
  // (F20 : au travail, il a mangé à midi, taches.js : sa nuit ne le fait pas remanger)
  const T0 = v.travail, midi = T0 && T0.jour === jour && objet(T0.repas) ? T0.repas : null;
  const { siens, r0, besoin } = midi
    ? { siens: { mange: { ...(midi.siens || {}) }, energie: Math.max(0, midi.energie - midi.energieCommun) }, r0: { mange: { ...(midi.mange || {}) }, energie: midi.energieCommun, source: midi.source }, besoin: midi.besoin }
    : mangerUnRepas(state, v, (b) => mangerAuRangement(state, b), table);
  const r = { ...r0, energie: r0.energie + siens.energie };
  const tout = { ...r0.mange };
  for (const [o, n] of Object.entries(siens.mange)) tout[o] = (tout[o] || 0) + n;
  // (I3e : à la tablée, il a goûté à tous les plats de la table)
  if (table) for (const [o, n] of Object.entries(table.plats || {})) if (n > 0 && !tout[o]) tout[o] = 1;
  const C = DATA.BONHEUR.CIBLE;
  // (fiche I6b, liens.js : un ami au village, un proche, un repas apporté par un ami)
  // (fiche I4, bourse.js : un achat qui lui a plu aujourd'hui, à l'étal ou par le bac ; I6c, traits.js : la tâche qu'il
  // aime, celle qu'il boude ; I8a, fetes-village.js : la fête du village, s'il y était)
  const cible = Math.max(0, Math.min(DATA.BONHEUR.MAX, C.BASE + platsBonheur(tout) + varieteBonheur(tout) + meublesMaison(state, v) + bonheurDesLiens(state, v) + plaisirDuJour(v, jour) + bonheurDesTraits(state, v) + bonheurDeLaFete(state, v)));
  const avant = Number.isFinite(Number(v.bonheur)) ? Number(v.bonheur) : DATA.BONHEUR.DEPART;
  const faim = Math.max(0, besoin - r.energie);
  // (comme la famille : CIBLE.FAIM s'il a eu faim, ATELIER.BONHEUR_SANS_COUCHAGE sans lit ; 0 tous deux dans le jeu, B-1)
  const sansLit = v.lit === null || v.lit === undefined;
  let apres = versCible(avant, cible + (faim > 0 ? C.FAIM : 0) + (sansLit ? DATA.ATELIER.BONHEUR_SANS_COUCHAGE : 0));
  if (!penalite('BONHEUR_BAISSE')) apres = Math.max(avant, apres);
  v.bonheur = Math.max(0, Math.min(DATA.BONHEUR.MAX, Math.round(apres)));
  v.faim = faim;
  const reposDuJour = !!v.repos;   // (I3d : il s'est reposé aujourd'hui, la nuit d'avant l'avait dit)
  // (F19 : un artisan, ce qu'il a mangé règle ses lots de demain, VILLAGE.CADENCE : la faim un de moins, un plat un de
  // plus, au restaurant un encore ; F20 : les autres, la faim une action de moins à chaque service, le plat a déjà joué
  // à midi ; il ne se repose plus que sans lit)
  v.cadence = estTacheCommerce(v.tache) ? cadenceDuRepas(state, faim, tout) : faim > 0 ? Number((DATA.VILLAGE.CADENCE || {}).FAIM) || 0 : 0;
  // (l'école, ile/ecole.js : le soir de son jour d'école, le niveau gagné ; envoyé s'y former, il y passe demain)
  const ecoleDemain = formationLaNuit(v, jour);
  v.repos = sansLit || ecoleDemain;
  const J = { jour, mange: r.mange, energie: r.energie, besoin, lit: v.lit ?? null, bonheur: v.bonheur - Math.round(avant) };
  if (midi) J.midi = true;   // (F20 : il a mangé à midi)
  // (I4 : ce qu'il a mangé de ses provisions, payé de sa bourse : pas un coût pour la ferme)
  if (Object.keys(siens.mange).length) J.siens = siens.mange;
  if (reposDuJour) J.repos = true;
  if (v.cadence) J.cadence = v.cadence;   // (le tableau, tableau.js : un jour de repos compte son repas et aucun produit)
  // (I3c, taches.js : sa journée de travail, que tachesNuit vient de finir ; le tableau la lit : tableau.js)
  const T = v.travail;
  // (fiche I8a, projets-village.js : un jour au chantier du village, à la place de sa tâche : tache « chantier »)
  const auChantier = !!(T && T.jour === jour && T.chantier);
  if (v.tache || (T && T.jour === jour && T.actions)) Object.assign(J, { tache: auChantier ? 'chantier' : v.tache || (T && T.tache) || null, actions: T && T.jour === jour ? T.actions : 0, produit: T && T.jour === jour ? { ...T.produit } : {} });
  if (auChantier) J.chantier = T.chantier;
  // (I3d : ce que son travail a pris au coffre, s'il a pris quelque chose)
  if (T && T.jour === jour && objet(T.utilise) && Object.keys(T.utilise).length) J.utilise = { ...T.utilise };
  // (fiche I8b : le courant des machines qu'il a servies, en Wh, s'il en a consommé)
  if (T && T.jour === jour && Number(T.courant) > 0) J.courant = Math.round(Number(T.courant));
  // (fiche I2b : la ration du cheval du village, notée au premier charretier : ses pailles, déjà dans utilise)
  if (T && T.jour === jour && Number(T.cheval) > 0) J.cheval = Math.round(Number(T.cheval));
  if (!Array.isArray(v.journal)) v.journal = [];
  v.journal.push(J);
  const max = Math.max(1, Number(ARRIVEE.JOURNAL) || 7);
  if (v.journal.length > max) v.journal.splice(0, v.journal.length - max);
  return J;
}

// Fiche I3e (garde-manger.js) : la tablée. Chacun mange d'abord ses provisions ; puis on sert la table commune, au
// garde-manger, pour ce qui reste du besoin de tous (servirLaTable : les plats d'abord, un de chaque) ; chacun, dans
// l'ordre des id, y prend jusqu'à son besoin, une part entamée passe au suivant (un gratin nourrit trois villageois) ;
// ce qui n'est pas entamé retourne au garde-manger. Le plat ouvert est compté à qui l'entame (le tableau : son coût) ;
// chacun a goûté à tous les plats de la table (son bonheur). → Map(id → { siens, mange, energie, plats }).
function tablee(state, V) {
  const besoins = new Map(), out = new Map();
  for (const v of V) {
    const b = v.enfant ? DATA.FAMILLE.AJ.enfant : besoinAdulte();
    const siens = mangerSesProvisions(v, b);
    besoins.set(v.id, Math.max(0, b - siens.energie));
    out.set(v.id, { siens, mange: {}, energie: 0, plats: {} });
  }
  const total = [...besoins.values()].reduce((t, x) => t + x, 0);
  const servi = servirLaTable(state, total);
  let k = 0, entame = 0;   // (l'unité en cours, ce qu'il en reste)
  for (const v of V) {
    const T = out.get(v.id);
    let reste = besoins.get(v.id);
    while (reste > 0) {
      if (entame <= 0) {
        if (k >= servi.unites.length) break;
        const u = servi.unites[k++];
        entame = u.energie;
        T.mange[u.objet] = (T.mange[u.objet] || 0) + 1;
      }
      const pris = Math.min(reste, entame);
      entame -= pris; reste -= pris; T.energie += pris;
    }
    if (T.energie > 0) T.plats = servi.plats;
  }
  desservirLaTable(state, servi.unites, k);
  const mange = {};
  for (const u of servi.unites.slice(0, k)) mange[u.objet] = (mange[u.objet] || 0) + 1;
  noterMange(state, mange);
  return out;
}

// La nuit (runNight, avant le jour suivant) : les maisons vérifiées ; un jour de bac où personne n'est venu
// (la journée finie avant l'heure, la page fermée), le nouveau venu qui pouvait venir est là d'un coup ; celui
// qui marchait encore est chez lui ; puis chacun vit sa nuit. → { arrive (son id, ou null), repas (combien ont
// mangé à leur faim), sansLit (leurs id) } ; null sans villageois.
export function villageoisNuit(state) {
  verifierMaisons(state);
  // (F23 lot C : qui a une maison et pas de coffre bâtit le sien, de planches achetées au coffre commun)
  coffresDesMaisons(state);
  // (le lit qu'il a acheté : à la place de sa paillasse ; puis les meubles qu'il a achetés, posés dans sa maison)
  litsDesMaisons(state);
  meublesDesMaisons(state);
  // (ce qu'il garde, rangé dans son coffre ; plein, il l'agrandit)
  rangerLesCoffresDesMaisons(state);
  let arrive = null;
  if (arriveeRefus(state) === null) {
    const r = arriverVillageois(state, { direct: true });
    if (r.ok) arrive = r.villageois.id;
  }
  const V = villageoisDe(state);
  if (!V.length) return null;
  const jour = jourDe(state);
  let repas = 0;
  const sansLit = [];
  for (const v of V) if (v.accueil === 'en_route') accueillirVillageois(state, v.id);
  // (fiche I3e : la cuisine du village tourne, le village mange ensemble : tablee)
  // (F20 : qui a mangé à midi ne revient pas à table)
  const aMidi = (v) => objet(v.travail) && v.travail.jour === jour && objet(v.travail.repas);
  const tables = cuisineDuVillage(state) ? tablee(state, V.filter((v) => !aMidi(v))) : null;
  for (const v of V) {
    const J = nuitDe(state, v, jour, tables ? tables.get(v.id) : null);
    if (J.energie >= J.besoin) repas++;
    if (J.lit === null) sansLit.push(v.id);
  }
  // (fiche I4, bourse.js : une fois que tous ont mangé, chacun garde sa part de ce qu'il a produit aujourd'hui, prise
  // sur le produit, jamais sur la caisse ; le tableau la compte dans son coût)
  let part = 0;
  // (l'île, docs/jeu.md E11 : l'employé est payé en pièces par le joueur, pas en nature ; avant la taxe de la nuit)
  if (estPartieIle(state)) {
    const dus = [];
    for (const v of V) {
      const J = Array.isArray(v.journal) ? v.journal[v.journal.length - 1] : null;
      if (J && J.jour === jour && J.produit) dus.push({ v, net: partDue(J).net, J });
    }
    // (à son compte, E12 : tout son produit lui revient, dans son panier ; pas de salaire)
    for (const { v, J } of dus) if (v.compte) J.part = prendrePart(state, v, J, 100);
    const r = payerLesSalaires(state, dus.filter((d) => !d.v.compte));
    for (const { v, net, J } of dus) if (!v.compte && !v.impaye) J.salaire = salaireDe(net);
    const ventes = ventesEntreVillageois(state, jour);
    // (F23 lot D : à son compte, il garde de quoi manger et dépose le reste au coffre commun)
    const depots = deposerSurplusAuCommun(state);
    return { arrive, repas, sansLit, part: 0, salaires: r.paye, impayes: r.impayes, ventes, depots };
  }
  for (const v of V) {
    const J = Array.isArray(v.journal) ? v.journal[v.journal.length - 1] : null;
    if (!J || J.jour !== jour || !J.produit) continue;
    const p = prendrePart(state, v, J);
    if (p > 0) { J.part = p; part += p; }
  }
  return { arrive, repas, sansLit, part };
}

/* ---------- la fiche et la carte ---------- */

// La porte de la maison `m` contre laquelle est sa boîte aux lettres (sinon sa première porte).
function porteDe(state, m) {
  const W = farmTerrain(state).LARGEUR, b = m.boite;
  const pres = (d) => Math.abs((d % W) - (b % W)) <= 1 && Math.abs(Math.floor(d / W) - Math.floor(b / W)) <= 1;
  return m.piece.portes.find(pres) ?? m.piece.portes[0];
}

// La case de la porte de la maison du villageois `id` (fiche I6a : un invité à un repas en part), ou null.
export function porteVillageois(state, id) {
  const v = trouverVillageois(state, id), m = v && maisonDe(state, v);
  return m ? porteDe(state, m) : null;
}

// Son humeur, d'après son bonheur et son dernier repas : 'faim', 'heureux', 'content' ou 'triste' (les seuils des
// habitants, HABITANTS.HEUREUX et TRISTE).
export function humeurVillageois(v) {
  if (v.faim > 0) return 'faim';
  return v.bonheur >= HABITANTS.HEUREUX ? 'heureux' : v.bonheur < HABITANTS.TRISTE ? 'triste' : 'content';
}

const HUMEURS = { heureux: ['heureuse', 'heureux'], content: ['contente', 'content'], triste: ['un peu triste', 'un peu triste'], faim: ['a eu faim', 'a eu faim'] };

// F20 : son repas de midi d'aujourd'hui, pour sa fiche : { plat, faim, bonus } (bonus : les actions de plus de son
// après-midi), ou null (pas encore mangé, ou il ne travaille pas).
function repasDeMidi(state, v) {
  const T = v.travail, r = T && T.jour === jourDe(state) && T.repas && typeof T.repas === 'object' ? T.repas : null;
  if (!r) return null;
  const faim = r.faim > 0;
  return { plat: !!r.plat, faim, bonus: !faim && r.plat ? bonusDuPlat(state) : 0 };
}

// La fiche du villageois `id` (un appui sur lui, ou la liste des villageois) : { id, prenom, genre, perso,
// apparence, maison (un texte : « sa maison », « à l'abri, il attend une maison »), chezLui (bool), humeur (la
// clé), humeurTexte, bonheur, depuis (le jour de son arrivée), jours (depuis combien de jours il est là), repos, cadence (F19),
// midi (F20 : repasDeMidi), bourse, accueil }, ou null.
export function ficheVillageois(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return null;
  const m = maisonDe(state, v);
  const chezLui = !!m && m.boite === v.maison;
  const il = v.genre === 'f' ? 'elle' : 'il';
  const ou = chezLui ? `chez ${il === 'elle' ? 'elle' : 'lui'}, dans sa maison` : `à l'abri : ${il} attend une maison libre`;
  const humeur = humeurVillageois(v);
  return {
    id: v.id, prenom: v.prenom, genre: v.genre, perso: v.perso, apparence: validApparence(v.apparence, !!v.enfant),
    maison: ou, chezLui, humeur, humeurTexte: HUMEURS[humeur][v.genre === 'm' ? 1 : 0], bonheur: v.bonheur, depuis: v.arrive,
    jours: Math.max(0, jourDe(state) - v.arrive), repos: !!v.repos, ecole: aLEcole(state, v), cadence: v.repos ? 0 : Number(v.cadence) || 0, midi: repasDeMidi(state, v), bourse: v.bourse, accueil: v.accueil || null,
    // (bebe : dans combien de jours il ira jouer dehors ; 0 : ce n'est plus, ou pas, un bébé)
    enfant: !!v.enfant, bebe: estBebe(state, v) ? v.bebe - jourDe(state) + 1 : 0, foyer: (foyerDe(state, v.id) || {}).id || null,
  };
}

// Pour la scène (le modèle de la carte) : [{ id, prenom, genre, perso, apparence, accueil, porte (une case d'une
// porte de sa maison, ou null), lit (son couchage, ou null), piece (une case de sa maison, ou null : la lumière de
// ses fenêtres, fiche I3b), depart (la case d'où il arrive), toc, phrase }] ;
// null sans villageois.
// (fiche I3b : la page refait ce modèle à chaque rendu ; gardé tant que les pièces, les villageois, la famille et
// l'heure de leur arrivée ne changent pas, sinon les maisons et les lits de la famille relevés une fois pour tous)
let carteCle = null, carteMemo = null;
export function villageoisPourLaCarte(state) {
  const V = villageoisDe(state);
  if (!V.length) return null;
  const depart = caseArrivee(state);
  const F = (state.famille && state.famille.membres) || [];
  const cle = [piecesCloses(state), JSON.stringify([V.map((v) => [v.id, v.maison, v.lit, v.accueil, v.perso, v.prenom, v.enfant ? 1 : 0]), F.map((m) => m.id), state.litPrincipal ?? null,
    depart, V.some((v) => v.accueil) ? hourOfDay(state) : 0, farmSeed(state)])];
  if (carteMemo && carteCle && carteCle[0] === cle[0] && carteCle[1] === cle[1]) return carteMemo;
  const deja = { marquees: maisonsMarquees(state), famille: litsDeLaFamille(state) };
  carteCle = cle;
  return (carteMemo = V.map((v) => {
    const m = maisonDe(state, v, deja);
    return {
      id: v.id, prenom: v.prenom, genre: v.genre, perso: v.perso, apparence: validApparence(v.apparence, !!v.enfant), enfant: !!v.enfant,
      accueil: v.accueil || null, porte: m ? porteDe(state, m) : null, lit: m && m.lits.includes(v.lit) ? v.lit : null,
      piece: m ? m.piece.cases[0] : null,
      depart, toc: ARRIVEE.TOC || '', phrase: v.accueil ? phraseArrivee(state, v.id) : '',
    };
  }));
}
