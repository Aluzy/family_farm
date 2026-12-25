import { DATA } from './catalog.js';
import { mulberry32 } from './base.js';
import { fail } from './devices.js';
import { hache } from './hache.js';
import { farmSeed, farmTerrain } from './terrain.js';
import { prenomsDuJeu } from './village.js';
import { maisonsMarquees, litsDeLaFamille } from './blocs.js';
import { amitieDe, ajouterAmitie, goutsTires } from './amitie.js';
import { tirerApparence } from './apparence.js';
import { validApparence } from './family.js';
import { evenementsDe, noterEvenement } from './voisins.js';
import { trouverVillageois, villageoisDe } from './villageois.js';
import { journeeDuVillage, lieuxDuVillage } from './villageois-journee.js';
import { gainAccords } from './traits.js';
import { chroniqueArrivee, noterChronique } from './chronique.js';
import { presentsALaFete } from './fetes-village.js';

/* ---------- les liens entre villageois (le chantier « l'île à bâtir », fiche I6b) ----------

   Entre deux villageois, une affinité entière de 0 à 100 (VILLAGE.LIENS), gardée dans la partie, qui monte chaque nuit
   de ce qu'ils ont vécu ensemble dans la journée (liensNuit, appelé par runNight après les tâches et avant la nuit des
   villageois) et ne baisse jamais (B-1 : pas de brouille) : ILE (ils vivent sur la même île), VOISIN (leurs maisons
   proches), POSTE (la même tâche, à des postes voisins ; le même commerce, I5a), TABLE (la même table au même repas),
   SORTIE (une visite, un rendez-vous, une promenade, un banc à deux), FETE (le même repas du joueur ; I8a : la même
   fête du village, fetes-village.js), FOYER (le même
   toit), ENTRAIDE (un repas apporté) ; et (fiche I6c, traits.js) les paires de traits qui s'accordent (TRAITS.ACCORDS).
   Au-delà de LENT, un gain compte pour moitié.

   Les paliers (NOMS_LIENS) : inconnu, connaissance, camarade, ami, proche (LIENS.PALIERS). La vie sociale d'I3b+
   (villageois-liens.js : connaissance, la journée, la scène, les répliques) lit le « degré » : 0 inconnu, 1
   connaissance ou camarade, 2 ami, 3 proche (degreDuPalier) ; seul son calcul du score a changé (scorePaire).

   Une paire qui n'a pas encore passé de nuit ensemble (un nouveau venu, une partie d'avant I6b) n'a pas de valeur
   gardée : elle vaut l'estimation d'I3b+ (estimation : les jours passés ensemble, les maisons voisines, la table,
   la même tâche, une affinité tirée de la graine et des deux ids), la même que la partie montrait jusque-là ; la nuit
   suivante la garde et la fait monter. Un nouveau venu part donc de l'affinité tirée seule.

   Ce que les liens changent :
     - le bonheur (bonheurDesLiens, villageois.js nuitDe) : un ami au village, un proche, un repas apporté ;
     - le travail à deux (taches.js actionsDuJour) : deux amis au même poste gagnent une action par jour à eux deux ;
     - les habitudes (villageois-journee.js) : des amis s'assoient côte à côte (un banc à deux, à table à côté d'un
       ami), se rendent visite le soir (visitesDuSoir), flânent ensemble (la promenade d'I3b+) ;
     - l'entraide (planifierEntraide, liensFinDeNuit) : un villageois en repos reçoit le lendemain midi la visite d'un
       ami qui lui apporte un repas (entraidesDuJour : la journée le montre) ;
     - les couples (couplesDeLaNuit) : chaque nuit, deux proches libres peuvent tomber amoureux (COUPLE.CHANCE), d'eux-mêmes ;
       ni un enfant, ni deux parents (lienArrivee « parent »), ni qui est déjà en couple ;
     - les foyers (formerFoyer) : un couple s'installe dans une maison à deux lits que le joueur lui a bâtie, s'il le lui
       propose ;
     - les enfants (attendreEnfant, puis naitre) : un foyer dont la maison a un lit d'enfant libre peut attendre un enfant, si
       le joueur le propose ; il naît chez ses parents ENFANT.ATTENTE nuits plus tard, leur ressemble, et reste au lit
       ENFANT.BEBE jours (v.bebe : son dernier jour de bébé) avant de jouer sur la place ; ENFANT.MAX par foyer.
     Personne ne se sépare.
   Ce qui se passe (une visite du soir, un repas apporté) rejoint les événements entre voisins (voisins.js,
   noterEvenement, hameau « village ») : les villageois en parlent (villageois-amitie.js, les sujets de PROPOS).

   state.liens = {
     ordre: [ids] (l'ordre de la demi-matrice : celui des villageois, à leur première nuit),
     aff: '…' (la demi-matrice : pour i < j, deux chiffres en base 36 au rang j (j − 1) / 2 + i de la paire),
     couples: [{ membres: [a, b], jour }] (les amoureux ; un foyer d'avant les couples en est un, sans y être),
     foyers: [{ id ('fy-1'…), membres: [a, b], maison (la boîte aux lettres), jour, enfants: [ids],
       attend (null, ou le jour où l'enfant sera là) }] (une partie d'avant : `enfant`, un seul, et attend: true),
     entraide: [{ jour, de, a }] (un repas que `de` apportera à `a` ce jour-là) }.
   Il ne naît qu'avec les villageois. Les tests : tests/engine/village-liens.test.mjs. */

const LI = () => (DATA.VILLAGE && DATA.VILLAGE.LIENS) || {};
const CO = () => (DATA.VILLAGE && DATA.VILLAGE.SOCIAL && DATA.VILLAGE.SOCIAL.CONNAISSANCE) || {};
export const NOMS_LIENS = ['inconnu', 'connaissance', 'camarade', 'ami', 'proche'];
const DEGRE_DU_PALIER = [0, 1, 1, 2, 3];

const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const graineDe = (state) => farmSeed(state) || 'ile';
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
const rngDe = (cle) => mulberry32(hache(cle));
const paire = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const rang = (i, j) => (i < j ? (j * (j - 1)) / 2 + i : (i * (i - 1)) / 2 + j);
const borne = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const enc = (n) => borne(n).toString(36).padStart(2, '0');

/* ---------- la partie ---------- */

// Les liens de la partie (créés au besoin, réparés s'ils sont abîmés).
export function liensEtat(state) {
  if (!objet(state.liens)) state.liens = { ordre: [], aff: '', foyers: [], entraide: [], couples: [] };
  const L = state.liens;
  if (!Array.isArray(L.ordre)) L.ordre = [];
  if (typeof L.aff !== 'string') L.aff = '';
  if (!Array.isArray(L.foyers)) L.foyers = [];
  if (!Array.isArray(L.entraide)) L.entraide = [];
  if (!Array.isArray(L.couples)) L.couples = [];
  // (une partie d'avant les naissances : un seul enfant par foyer, `enfant`, et attend: true)
  for (const f of L.foyers) {
    if (!objet(f) || Array.isArray(f.enfants)) continue;
    f.enfants = enfantsDuFoyer(f);
    delete f.enfant;
  }
  return L;
}

// Ce qui change quand les liens changent (la journée et la connaissance sont gardées tant qu'elle est la même).
export function liensSignature(state) {
  const L = state && objet(state.liens) ? state.liens : null;
  if (!L) return '';
  const f = (L.foyers || []).map((x) => `${(x.membres || []).join('+')}@${x.maison}+${enfantsDuFoyer(x).join('+')}`).join(',');
  const c = (L.couples || []).map((x) => (x.membres || []).join('+')).join(',');
  const e = (L.entraide || []).map((x) => `${x.jour}:${x.de}>${x.a}`).join(',');
  return `${(L.ordre || []).length}|${L.aff || ''}|${f}|${c}|${e}`;
}

// L'affinité gardée de `a` et `b`, ou null (la paire n'a pas encore passé de nuit ensemble).
export function affiniteGardee(state, a, b) {
  const L = objet(state.liens) ? state.liens : null;
  if (!L || !Array.isArray(L.ordre) || typeof L.aff !== 'string') return null;
  const i = L.ordre.indexOf(a), j = L.ordre.indexOf(b);
  if (i < 0 || j < 0 || i === j) return null;
  const k = rang(i, j) * 2;
  if (k + 2 > L.aff.length) return null;
  const n = parseInt(L.aff.slice(k, k + 2), 36);
  return Number.isFinite(n) ? Math.min(100, n) : null;
}

// (pour les tests et les essais : poser l'affinité de `a` et `b` ; le jeu, lui, ne la fait que monter)
export function poserAffinite(state, a, b, n) {
  const L = liensEtat(state);
  completerOrdre(state, L);
  const i = L.ordre.indexOf(a), j = L.ordre.indexOf(b);
  if (i < 0 || j < 0 || i === j) return false;
  const tab = tableau(state, L);
  tab[rang(i, j)] = borne(n);
  L.aff = tab.map(enc).join('');
  return true;
}

// L'ordre de la demi-matrice : chaque villageois y prend sa place (à la fin) la première fois qu'on le voit.
function completerOrdre(state, L) {
  for (const v of villageoisDe(state)) if (!L.ordre.includes(v.id)) L.ordre.push(v.id);
}

// La demi-matrice en tableau, complétée (une paire sans valeur : son estimation).
function tableau(state, L) {
  const n = L.ordre.length, tot = (n * (n - 1)) / 2, out = new Array(tot);
  const V = new Map(villageoisDe(state).map((v) => [v.id, v]));
  let Lx = null, W = 0;
  for (let j = 1; j < n; j++) {
    for (let i = 0; i < j; i++) {
      const k = rang(i, j);
      const s = k * 2 + 2 <= L.aff.length ? parseInt(L.aff.slice(k * 2, k * 2 + 2), 36) : NaN;
      if (Number.isFinite(s)) { out[k] = Math.min(100, s); continue; }
      const va = V.get(L.ordre[i]), vb = V.get(L.ordre[j]);
      if (!va || !vb) { out[k] = 0; continue; }
      if (!Lx) { Lx = lieuxDuVillage(state); W = farmTerrain(state).LARGEUR; }
      out[k] = estimation(state, va, vb, Lx, W);
    }
  }
  return out;
}

/* ---------- le score d'une paire (villageois-liens.js scoreDe) ---------- */

// L'affinité tirée de la paire (de 0 à 1), de la graine et des deux ids : la même dans les deux sens.
function tiree(state, a, b) {
  return hache(`${graineDe(state)}:affinite:${paire(a, b)}`) / 4294967296;
}

// La table où mange le villageois `v` (celle de sa maison, sinon la table commune), ou null.
function tableDe(L, v) {
  const m = v.maison !== null && v.maison !== undefined ? L.maisons.get(v.maison) : null;
  const tb = (m && m.table) || L.commune;
  return tb ? tb.table : null;
}

// L'estimation d'I3b+ (une paire sans valeur gardée) : les jours passés ensemble sur l'île (depuis l'arrivée du
// second) × (PAR_JOUR, VOISIN si leurs maisons sont proches, TABLE à la même table, COLLEGUE à la même tâche), plus
// l'affinité tirée (0 à AFFINITE).
function estimation(state, va, vb, L, W) {
  const c = CO(), jours = Math.max(0, jourDe(state) - Math.max(Number(va.arrive) || 0, Number(vb.arrive) || 0));
  let parJour = Number(c.PAR_JOUR) || 0;
  if (Number.isInteger(va.maison) && Number.isInteger(vb.maison) && W) {
    const d = Math.max(Math.abs((va.maison % W) - (vb.maison % W)), Math.abs(Math.floor(va.maison / W) - Math.floor(vb.maison / W)));
    if (d <= (Number(c.VOISINE) || 0)) parJour += Number(c.VOISIN) || 0;
  }
  const ta = L ? tableDe(L, va) : null;
  if (ta !== null && ta === tableDe(L, vb)) parJour += Number(c.TABLE) || 0;
  if (va.tache && va.tache === vb.tache) parJour += Number(c.COLLEGUE) || 0;
  // (la famille d'un enfant : ses parents, sa fratrie et lui sont proches dès sa naissance)
  const fe = va.enfant || vb.enfant ? foyerDe(state, va.enfant ? va.id : vb.id) : null;
  const parents = !!fe && [...fe.membres, ...enfantsDuFoyer(fe)].includes(va.enfant ? vb.id : va.id);
  const s = borne(jours * parJour + tiree(state, va.id, vb.id) * (Number(LI().AFFINITE ?? c.AFFINITE) || 0));
  return parents ? Math.max(s, Number((LI().ENFANT || {}).PARENTS) || 85) : s;
}

// Le score de la paire (0 à 100) et les jours passés ensemble : l'affinité gardée, sinon l'estimation.
export function scorePaire(state, va, vb, L, W) {
  const jours = Math.max(0, jourDe(state) - Math.max(Number(va.arrive) || 0, Number(vb.arrive) || 0));
  const g = affiniteGardee(state, va.id, vb.id);
  return { score: g !== null ? g : estimation(state, va, vb, L, W), jours, garde: g !== null };
}

// Le palier d'un score (0 inconnu à 4 proche), son degré pour la vie sociale (0 à 3).
export function palierLien(score) {
  const P = LI().PALIERS || {};
  const s = Number(score) || 0;
  return s >= (P.proche ?? 75) ? 4 : s >= (P.ami ?? 45) ? 3 : s >= (P.camarade ?? 25) ? 2 : s >= (P.connaissance ?? 10) ? 1 : 0;
}
export const degreDuPalier = (p) => DEGRE_DU_PALIER[Math.max(0, Math.min(4, p | 0))];

// Ce qu'il reste jusqu'au palier suivant : { palier, nom, score, prochain (le score du suivant, ou null) }.
export function lienDe(score) {
  const P = LI().PALIERS || {}, p = palierLien(score);
  const prochain = p < 4 ? Number(P[NOMS_LIENS[p + 1]]) : null;
  return { palier: p, nom: NOMS_LIENS[p], score: borne(score), prochain: Number.isFinite(prochain) ? prochain : null };
}

/* ---------- la nuit ---------- */

// Les gains de la journée `jour` (state.day), pour chaque paire, et ce qui s'est passé. Appelé par runNight après
// les tâches (leur journée de travail est finie) et avant la nuit des villageois (leur repos de demain n'est pas
// encore tiré : la journée lue est bien celle qu'ils ont vécue). → { gains (les paires qui ont monté), paliers
// ([{ a, b, palier }] passés), evenements } ; null sans villageois.
export function liensNuit(state) {
  const V = villageoisDe(state);
  if (!V.length) return null;
  const L = liensEtat(state), jour = jourDe(state), G = LI().GAINS || {};
  completerOrdre(state, L);
  const tab = tableau(state, L);
  const J = journeeDuVillage(state, jour), Lx = lieuxDuVillage(state), W = farmTerrain(state).LARGEUR;
  // ce que chacun a vécu aujourd'hui : ses tables (au repas de midi, du soir), ses sorties à plusieurs, sa tâche
  const faits = new Map();
  const A = amitieDe(state).pnj || {};
  // (I8a : ceux qui étaient à la fête du village aujourd'hui)
  const aLaFete = new Set(presentsALaFete(state, jour));
  for (const v of V) {
    const segs = J.get(v.id) || [];
    const tables = new Set(), sorties = new Set();
    for (const s of segs) {
      if (s.etat === 'repas' && s.lieu && Number.isInteger(s.lieu.table)) tables.add(`${s.de < 15 ? 'midi' : 'soir'}:${s.lieu.table}`);
      if (s.but && Array.isArray(s.but.avec) && s.but.avec.length && s.but.sorte !== 'travail') sorties.add(s.but.cle);
      // (le repas apporté : la même table, en quelque sorte)
      if (s.but && s.but.apporte) tables.add(`apporte:${s.but.cle}`);
    }
    const T = v.travail;
    const p = A[v.id], souv = p && Array.isArray(p.souvenirs) ? p.souvenirs[p.souvenirs.length - 1] : null;
    faits.set(v.id, { tables, sorties, tache: T && T.jour === jour && T.actions > 0 ? T.tache : null, fete: !!(souv && souv.jour === jour) || aLaFete.has(v.id) });
  }
  const aides = new Set(L.entraide.filter((e) => e.jour === jour).map((e) => paire(e.de, e.a)));
  const foyerDe = new Map();
  for (const f of L.foyers) for (const id of [...f.membres, ...enfantsDuFoyer(f)]) foyerDe.set(id, f.id);
  const lent = Number(LI().LENT) || 100, out = { gains: 0, paliers: [], evenements: [] };
  const n = L.ordre.length;
  const vus = new Map(V.map((v) => [v.id, v]));
  for (let j = 1; j < n; j++) {
    const vb = vus.get(L.ordre[j]);
    if (!vb) continue;
    for (let i = 0; i < j; i++) {
      const va = vus.get(L.ordre[i]);
      if (!va) continue;
      const fa = faits.get(va.id), fb = faits.get(vb.id);
      let g = Number(G.ILE) || 0;
      if (Number.isInteger(va.maison) && Number.isInteger(vb.maison) && va.maison !== vb.maison) {
        const d = Math.max(Math.abs((va.maison % W) - (vb.maison % W)), Math.abs(Math.floor(va.maison / W) - Math.floor(vb.maison / W)));
        if (d <= (Number(G.VOISINE) || 0)) g += Number(G.VOISIN) || 0;
      }
      if (fa.tache && fa.tache === fb.tache) g += Number(G.POSTE) || 0;
      if ([...fa.tables].some((t) => fb.tables.has(t))) g += Number(G.TABLE) || 0;
      if ([...fa.sorties].some((t) => fb.sorties.has(t))) g += Number(G.SORTIE) || 0;
      if (fa.fete && fb.fete) g += Number(G.FETE) || 0;
      if (foyerDe.has(va.id) && foyerDe.get(va.id) === foyerDe.get(vb.id)) g += Number(G.FOYER) || 0;
      if (aides.has(paire(va.id, vb.id))) g += Number(G.ENTRAIDE) || 0;
      // (fiche I6c, traits.js : des traits qui s'accordent, TRAITS.ACCORDS ; aucun ne fait baisser l'affinité)
      g += gainAccords(va, vb);
      if (!(g > 0)) continue;
      const k = rang(i, j), avant = tab[k];
      const apres = borne(avant + (avant >= lent ? Math.ceil(g / 2) : g));
      if (apres <= avant) continue;
      tab[k] = apres;
      out.gains++;
      const p0 = palierLien(avant), p1 = palierLien(apres);
      if (p1 > p0) out.paliers.push({ a: va.id, b: vb.id, palier: p1 });
    }
  }
  L.aff = tab.map(enc).join('');
  // (les paliers qu'on annonce au joueur : une notification, la page la dit)
  const annonce = new Set(Array.isArray(LI().AVIS) ? LI().AVIS : [3, 4]);
  for (const p of out.paliers) {
    // (fiche I7g : deux villageois devenus proches, dans la chronique)
    if (p.palier === 4 && vus.get(p.a) && vus.get(p.b)) {
      const [x, y] = [vus.get(p.a), vus.get(p.b)].sort((m, n) => (m.id < n.id ? -1 : 1));
      noterChronique(state, 'proche', { a: x.id, b: y.id, pa: x.prenom, pb: y.prenom });
    }
    if (!annonce.has(p.palier)) continue;
    const v = vus.get(p.a);
    if (v) avis(v, `lien_${NOMS_LIENS[p.palier]}:${p.b}`);
  }
  // ce qui s'est passé : les visites du soir, les repas apportés (les événements entre voisins, voisins.js)
  for (const v of V) {
    for (const s of J.get(v.id) || []) {
      if (!s.but || s.but.role !== 'visiteur' || !s.but.avec || !s.but.avec[0]) continue;
      const o = vus.get(s.but.avec[0]);
      if (!o) continue;
      if (s.but.soir) out.evenements.push(noterEvenement(state, { jour, sorte: 'visite', hameau: 'village', soir: true, qui: v.id, quiPrenom: v.prenom, quiGenre: v.genre, chez: o.id, chezPrenom: o.prenom }));
      if (s.but.apporte) {
        out.evenements.push(noterEvenement(state, { jour, sorte: 'entraide', hameau: 'village', qui: v.id, de: v.prenom, chez: o.id, a: o.prenom, n: 1 }));
        avis(o, `entraide:${v.id}`);
      }
    }
  }
  return out;
}

// Après la nuit des villageois (leur repos de demain est tiré) : les repas apportés de demain (planifierEntraide), les
// amoureux de la nuit (couplesDeLaNuit) et les naissances (naissancesDeLaNuit).
// → { entraide: [{ de, a }], couples: [[a, b]], naissances: [ids] } ; null sans villageois.
export function liensFinDeNuit(state) {
  if (!villageoisDe(state).length) return null;
  const L = liensEtat(state), jour = jourDe(state);
  L.entraide = L.entraide.filter((e) => e && e.jour > jour);
  const entraide = planifierEntraide(state, jour + 1);
  return { entraide, couples: couplesDeLaNuit(state), naissances: naissancesDeLaNuit(state) };
}

// L'entraide (reprise de voisins.js : un foyer qui a eu faim reçoit à manger d'un ami) : chaque villageois en repos
// demain (sans lit) reçoit, au repas de midi, la visite de son meilleur ami (le degré « ami » ou plus),
// qui n'est ni en repos, ni un enfant, ni sous le même toit, et n'apporte qu'un repas. → [{ de, a }].
export function planifierEntraide(state, jour) {
  const L = liensEtat(state), V = villageoisDe(state), out = [];
  const occupes = new Set(L.entraide.filter((e) => e.jour === jour).flatMap((e) => [e.de, e.a]));
  for (const v of [...V].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (!v.repos || occupes.has(v.id) || !Number.isInteger(v.maison)) continue;
    const amis = V.filter((o) => o !== v && !o.repos && !o.enfant && !o.accueil && Number.isInteger(o.maison) && o.maison !== v.maison && !occupes.has(o.id))
      .map((o) => ({ o, s: scoreAvec(state, v, o) })).filter((x) => palierLien(x.s) >= 3)
      .sort((x, y) => y.s - x.s || (x.o.id < y.o.id ? -1 : 1));
    if (!amis.length) continue;
    const de = amis[0].o;
    L.entraide.push({ jour, de: de.id, a: v.id });
    occupes.add(de.id); occupes.add(v.id);
    out.push({ de: de.id, a: v.id });
  }
  return out;
}

// Les repas apportés le jour `jour` : [{ de, a }] (la journée les montre, villageois-journee.js).
export function entraidesDuJour(state, jour = jourDe(state)) {
  const L = objet(state.liens) ? state.liens : null;
  return L && Array.isArray(L.entraide) ? L.entraide.filter((e) => e && e.jour === jour && typeof e.de === 'string' && typeof e.a === 'string') : [];
}

// Le score de `v` et `o` (deux villageois), gardé ou estimé.
function scoreAvec(state, v, o) {
  const g = affiniteGardee(state, v.id, o.id);
  if (g !== null) return g;
  return estimation(state, v, o, lieuxDuVillage(state), farmTerrain(state).LARGEUR);
}

function avis(v, quoi) {
  if (!Array.isArray(v.avis)) v.avis = [];
  if (!v.avis.includes(quoi)) v.avis.push(quoi);
}

/* ---------- ce que les liens changent ---------- */

// Ce que ses liens ajoutent à sa cible de bonheur (villageois.js nuitDe) : BONHEUR.AMI s'il a un ami au village,
// BONHEUR.PROCHE un proche, BONHEUR.COUPLE en couple (le plus grand des trois), ENTRAIDE.BONHEUR s'il a reçu un repas
// aujourd'hui.
export function bonheurDesLiens(state, v) {
  if (!v) return 0;
  const B = LI().BONHEUR || {};
  let meilleur = 0;
  for (const o of villageoisDe(state)) if (o !== v) meilleur = Math.max(meilleur, palierLien(scoreAvec(state, v, o)));
  let b = conjointDe(state, v.id) ? Number(B.COUPLE) || 0 : meilleur >= 4 ? Number(B.PROCHE) || 0 : meilleur >= 3 ? Number(B.AMI) || 0 : 0;
  if (entraidesDuJour(state).some((e) => e.a === v.id && villageoisDe(state).some((o) => o.id === e.de && !o.repos))) b += Number((LI().ENTRAIDE || {}).BONHEUR) || 0;
  return b;
}

// Les liens du villageois `id`, du plus fort au plus faible : [{ id, prenom, genre, perso, apparence, enfant,
// score, palier, nom, prochain, foyer (sous le même toit), couple (son amoureux) }] ; ceux qu'il ne connaît pas encore compris.
export function liensVillageois(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return [];
  const f = foyerDe(state, id), c = conjointDe(state, id);
  return villageoisDe(state).filter((o) => o !== v).map((o) => {
    const s = scoreAvec(state, v, o), l = lienDe(s);
    return { id: o.id, prenom: o.prenom, genre: o.genre, perso: o.perso, apparence: o.apparence, enfant: !!o.enfant, ...l, foyer: !!(f && [...f.membres, ...enfantsDuFoyer(f)].includes(o.id)), couple: o.id === c };
  }).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}

// Qui est lié à qui (la vue d'ensemble du village) : { foyers: [{ id, membres: [{ id, prenom }], enfants: [les mêmes],
// attend }], couples: [[{ id, prenom }, le même]] (ceux qui n'ont pas encore leur maison), paires: [{ a, b, score, palier,
// nom }] (camarade ou plus, du plus fort au plus faible) }.
export function quiEstLie(state) {
  const V = villageoisDe(state), out = { foyers: [], couples: [], paires: [] };
  const qui = (ids) => ids.map((x) => trouverVillageois(state, x)).filter(Boolean).map((x) => ({ id: x.id, prenom: x.prenom }));
  for (const f of foyersDe(state)) {
    out.foyers.push({ id: f.id, membres: qui(f.membres), enfants: qui(enfantsDuFoyer(f)), attend: !!f.attend });
  }
  for (const c of couplesDe(state)) if (!foyerDe(state, c.membres[0])) out.couples.push(qui(c.membres));
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const s = scoreAvec(state, V[i], V[j]), p = palierLien(s);
    if (p >= 2) out.paires.push({ a: { id: V[i].id, prenom: V[i].prenom }, b: { id: V[j].id, prenom: V[j].prenom }, score: s, palier: p, nom: NOMS_LIENS[p] });
  }
  out.paires.sort((x, y) => y.score - x.score || (x.a.id < y.a.id ? -1 : 1));
  return out;
}

/* ---------- les couples ---------- */

// Les couples déclarés : [{ membres: [a, b], jour }] (un foyer d'une partie d'avant n'y est pas : conjointDe le lit).
export function couplesDe(state) {
  const L = objet(state.liens) ? state.liens : null;
  return L && Array.isArray(L.couples) ? L.couples.filter((c) => c && Array.isArray(c.membres) && c.membres.length === 2) : [];
}

// L'id de l'amoureux du villageois `id`, ou null.
export function conjointDe(state, id) {
  const c = couplesDe(state).find((x) => x.membres.includes(id)) || foyersDe(state).find((x) => x.membres.includes(id));
  return c ? c.membres.find((x) => x !== id) || null : null;
}

// Pourquoi `a` et `b` ne peuvent pas (encore) être en couple, ou null.
export function coupleRefus(state, a, b) {
  const va = trouverVillageois(state, a), vb = trouverVillageois(state, b);
  if (!va || !vb || va === vb) return 'Villageois inconnu.';
  if (va.enfant || vb.enfant) return 'Un enfant ne forme pas de couple.';
  if (conjointDe(state, a) || conjointDe(state, b)) return 'L\'un des deux est déjà en couple.';
  // (vocation-village.js lienArrivee : le nouveau venu est de la famille de l'autre)
  const parent = (x, y) => !!x.lienArrivee && x.lienArrivee.sorte === 'parent' && x.lienArrivee.id === y.id;
  if (parent(va, vb) || parent(vb, va)) return 'Ils sont de la même famille.';
  const P = Number((LI().COUPLE || {}).PALIER) || 4;
  if (palierLien(scoreAvec(state, va, vb)) < P) return `Il faut qu'ils soient ${NOMS_LIENS[P]}s.`;
  return null;
}

// `a` et `b` forment un couple : l'avis, la chronique. → { ok, couple } ou un refus.
export function formerCouple(state, a, b) {
  const r = coupleRefus(state, a, b);
  if (r) return fail(r);
  const membres = [a, b].sort(), [x, y] = membres.map((id) => trouverVillageois(state, id));
  const c = { membres, jour: jourDe(state) };
  liensEtat(state).couples.push(c);
  avis(x, `couple:${y.id}`);
  noterChronique(state, 'couple', { a: x.id, b: y.id, pa: x.prenom, pb: y.prenom });
  return { ok: true, couple: c };
}

// La nuit : chaque paire de proches qui le peut (les plus liés d'abord) tombe amoureuse avec COUPLE.CHANCE (tirée de la
// graine, du jour et de la paire). → [[a, b]].
function couplesDeLaNuit(state) {
  const chance = Number((LI().COUPLE || {}).CHANCE) || 0, P = Number((LI().COUPLE || {}).PALIER) || 4;
  const libres = villageoisDe(state).filter((v) => !v.enfant && !v.accueil && !conjointDe(state, v.id));
  const paires = [], out = [];
  for (let i = 0; i < libres.length; i++) for (let j = i + 1; j < libres.length; j++) {
    const s = scoreAvec(state, libres[i], libres[j]);
    if (palierLien(s) >= P) paires.push({ s, k: paire(libres[i].id, libres[j].id) });
  }
  paires.sort((x, y) => y.s - x.s || (x.k < y.k ? -1 : 1));
  for (const { k } of paires) {
    if (rngDe(`${graineDe(state)}:couple:${k}:${jourDe(state)}`)() >= chance) continue;
    const [a, b] = k.split('|');
    if (formerCouple(state, a, b).ok) out.push([a, b]);
  }
  return out;
}

/* ---------- les foyers ---------- */

export function foyersDe(state) {
  const L = objet(state.liens) ? state.liens : null;
  return L && Array.isArray(L.foyers) ? L.foyers.filter((f) => f && Array.isArray(f.membres)) : [];
}

// Les enfants du foyer `f` (leurs ids ; une partie d'avant : `enfant`, un seul).
export const enfantsDuFoyer = (f) => (Array.isArray(f.enfants) ? f.enfants : f.enfant ? [f.enfant] : []);

// Le foyer du villageois `id` (un membre ou un enfant), ou null.
export function foyerDe(state, id) {
  return foyersDe(state).find((f) => f.membres.includes(id) || enfantsDuFoyer(f).includes(id)) || null;
}

// Un lit d'enfant (la case d'un couchage : un meuble « lit_enfant ») ?
function litEnfant(state, c) {
  const s = DATA.ATELIER.BLOCS[(state.blocs || {})[c]];
  return !!(s && s.meuble === 'lit_enfant');
}

// Les maisons où `a` et `b` pourraient s'installer ensemble : [{ boite, lits: [deux lits d'adulte], enfant (un lit
// d'enfant libre, ou null), chez (l'id de celui des deux qui y habite déjà, ou null) }]. Une maison de villageois avec
// deux lits d'adulte que la famille ne prend pas, où n'habite personne d'autre qu'eux.
export function maisonsPourFoyer(state, a, b) {
  const V = villageoisDe(state), famille = litsDeLaFamille(state), out = [];
  for (const m of maisonsMarquees(state)) {
    const qui = V.filter((v) => v.maison === m.boite);
    if (qui.some((v) => v.id !== a && v.id !== b)) continue;
    const lits = m.piece.paillasses.filter((c) => !famille.has(c));
    const adultes = lits.filter((c) => !litEnfant(state, c)), enfants = lits.filter((c) => litEnfant(state, c));
    if (adultes.length < 2) continue;
    out.push({ boite: m.boite, lits: adultes.slice(0, 2), enfant: enfants[0] ?? null, chez: qui.length ? qui[0].id : null });
  }
  return out;
}

// Pourquoi `a` et `b` ne peuvent pas (encore) former un foyer, ou null. `o.maison` : false pour ne pas regarder la
// maison (ce qu'il manque : la fiche).
export function foyerRefus(state, a, b, o = {}) {
  const va = trouverVillageois(state, a), vb = trouverVillageois(state, b);
  if (!va || !vb || va === vb) return 'Villageois inconnu.';
  if (va.enfant || vb.enfant) return 'Un enfant ne fonde pas de foyer.';
  if (foyerDe(state, a) || foyerDe(state, b)) return 'L\'un des deux a déjà un foyer.';
  if (conjointDe(state, a) !== b) return 'Il faut qu\'ils soient en couple : deux proches le deviennent d\'eux-mêmes, une nuit.';
  if (o.maison !== false && !maisonsPourFoyer(state, a, b).length) return 'Il leur faut une maison à deux lits : une pièce close avec deux lits d\'adulte libres et une boîte aux lettres contre sa porte, où personne d\'autre n\'habite.';
  return null;
}

// Le joueur propose à `a` et `b` (un couple) de vivre ensemble dans la maison `boite` (sinon la première qui
// convient) : ils s'y installent (chacun son lit), leurs autres maisons se libèrent. → { ok, foyer } ou un refus.
export function formerFoyer(state, a, b, boite = null) {
  const r = foyerRefus(state, a, b);
  if (r) return fail(r);
  const M = maisonsPourFoyer(state, a, b);
  const m = boite === null || boite === undefined ? M[0] : M.find((x) => x.boite === Number(boite));
  if (!m) return fail('Cette maison ne convient pas : il faut deux lits d\'adulte libres et personne d\'autre.');
  const L = liensEtat(state), va = trouverVillageois(state, a), vb = trouverVillageois(state, b);
  va.maison = m.boite; va.lit = m.lits[0];
  vb.maison = m.boite; vb.lit = m.lits[1];
  va.sansMaison = vb.sansMaison = null;
  const n = L.foyers.reduce((x, f) => Math.max(x, Number(String(f.id).replace('fy-', '')) || 0), 0) + 1;
  const f = { id: `fy-${n}`, membres: [a, b].sort(), maison: m.boite, jour: jourDe(state), enfants: [], attend: null };
  L.foyers.push(f);
  avis(va, `foyer:${b}`);
  // (fiche I7g : le foyer formé, dans la chronique)
  const [x, y] = [va, vb].sort((m, n) => (m.id < n.id ? -1 : 1));
  noterChronique(state, 'foyer', { id: f.id, a: x.id, b: y.id, pa: x.prenom, pb: y.prenom });
  return { ok: true, foyer: f };
}

// Un lit d'enfant libre dans la maison du foyer `f`, ou null.
function litEnfantLibre(state, f) {
  const m = maisonsMarquees(state).find((x) => x.boite === f.maison);
  if (!m) return null;
  const famille = litsDeLaFamille(state), pris = new Set(villageoisDe(state).map((v) => v.lit));
  return m.piece.paillasses.find((c) => !famille.has(c) && !pris.has(c) && litEnfant(state, c)) ?? null;
}

// Le villageois `v` est-il encore un bébé (au lit toute la journée) le jour `jour` ?
export const estBebe = (state, v, jour = jourDe(state)) => !!v && !!v.enfant && Number.isInteger(v.bebe) && jour <= v.bebe;

// Pourquoi le foyer `fid` ne peut pas attendre un enfant, ou null.
export function enfantRefus(state, fid) {
  const f = foyersDe(state).find((x) => x.id === fid);
  if (!f) return 'Foyer inconnu.';
  const max = Number((LI().ENFANT || {}).MAX) || 1;
  if (enfantsDuFoyer(f).length >= max) return `Ce foyer a déjà ${max === 1 ? 'un enfant' : `${max} enfants`}.`;
  if (!f.membres.every((id) => { const v = trouverVillageois(state, id); return v && v.maison === f.maison; })) return 'Ils doivent d\'abord vivre ensemble dans leur maison.';
  if (litEnfantLibre(state, f) === null) return 'Il faut un lit d\'enfant libre dans leur maison (l\'Atelier en fabrique).';
  return null;
}

// Le joueur propose au foyer `fid` d'avoir un enfant : il naîtra dans ENFANT.ATTENTE nuits. → { ok, foyer } ou un refus.
export function attendreEnfant(state, fid) {
  const r = enfantRefus(state, fid);
  if (r) return fail(r);
  const f = liensEtat(state).foyers.find((x) => x.id === fid);
  if (f.attend) return fail('Ils attendent déjà un enfant.');
  f.attend = jourDe(state) + Math.max(1, Number((LI().ENFANT || {}).ATTENTE) || 1);
  return { ok: true, foyer: f };
}

// La nuit qui mène au jour attendu : l'enfant de chaque foyer qui l'attend naît (si son lit est toujours là ; sinon il
// attend encore). → [ids].
function naissancesDeLaNuit(state) {
  const demain = jourDe(state) + 1, out = [];
  // (attend: true, une partie d'avant : l'enfant que le bac devait amener)
  for (const f of foyersDe(state)) if (f.attend && (f.attend === true || demain >= f.attend) && enfantRefus(state, f.id) === null) out.push(naitre(state, f).id);
  return out;
}

// L'enfant tient de ses parents : la peau de l'un, les yeux de l'un, les cheveux de l'un (pas des cheveux gris ou blancs).
function ressembler(a, parents, rnd) {
  const P = parents.map((p) => validApparence(p.apparence, false)).filter(Boolean);
  if (!P.length) return a;
  const de = (k) => P[Math.floor(rnd() * P.length)].identite[k];
  const cheveux = de('cheveux');
  return { ...a, identite: { ...a.identite, peau: de('peau'), yeux: de('yeux'), cheveux: ['gris', 'blancs'].includes(cheveux) ? a.identite.cheveux : cheveux } };
}

// L'enfant du foyer `f` naît cette nuit : un villageois enfant (v.enfant, v.foyer, v.bebe), chez ses parents, dans le lit
// d'enfant. → lui.
function naitre(state, f) {
  const lit = litEnfantLibre(state, f), parents = f.membres.map((id) => trouverVillageois(state, id)).filter(Boolean);
  const rangV = state.villageois.length + 1, g = graineDe(state);
  const rnd = rngDe(`${g}:villageois:${rangV}:enfant`);
  const V = villageoisDe(state), F = (state.famille && state.famille.membres) || [];
  const genre = rnd() < 0.5 ? 'f' : 'm';
  const H = DATA.HABITANTS, un = (l) => l[Math.floor(rnd() * l.length)];
  const pris = new Set([...V, ...F].map((m) => String(m.prenom || '').toLowerCase()));
  const tous = prenomsDuJeu(state, genre);   // (fiche I7d : sans les noms du récit)
  const prenoms = tous.filter((p) => !pris.has(p.toLowerCase()));
  const prenom = prenoms.length ? un(prenoms) : `${un(tous)} ${rangV}`;
  const persosPris = new Set(V.filter((v) => v.enfant).map((v) => v.perso));
  const persos = ((H.PERSOS.enfant || {})[genre] || []).filter((p) => !persosPris.has(p));
  const perso = persos.length ? un(persos) : un(H.PERSOS.enfant[genre]);
  const tirage = rngDe(`${g}:villageois:apparence:${rangV}:enfant`);
  const apparence = ressembler(tirerApparence(tirage, { enfant: true, genre }), parents, tirage);
  const jour = jourDe(state);
  const v = {
    id: `vg-${rangV}`, prenom, genre, perso, apparence, gouts: goutsTires(`${g}:villageois:${rangV}`), maison: f.maison, lit,
    bourse: 0, bonheur: DATA.BONHEUR.DEPART, faim: 0, arrive: jour, repos: false, enfant: true, foyer: f.id,
    bebe: jour + Math.max(0, Number((LI().ENFANT || {}).BEBE) || 0),
    accueil: null, sansMaison: null, avis: [], journal: [],
    tache: null, outil: null, vendre: [], semis: {}, travail: null,
  };
  state.villageois.push(v);
  f.enfants = [...enfantsDuFoyer(f), v.id];
  f.attend = null;
  if (!amitieDe(state).pnj[v.id]) ajouterAmitie(state, v.id, Number((DATA.VILLAGE.AMITIE || {}).ACCUEIL) || 0);
  if (parents[0]) avis(parents[0], `naissance:${v.id}`);
  chroniqueArrivee(state, v, parents);   // (fiche I7g)
  return v;
}

/* ---------- ce qu'on en dit (les propos) ---------- */

// Le plus proche voisin de `v` (sa boîte aux lettres la plus près, hors de son toit), s'il le connaît : l'autre, ou null.
export function voisinDe(state, v) {
  if (!Number.isInteger(v.maison)) return null;
  const W = farmTerrain(state).LARGEUR, G = LI().GAINS || {};
  let best = null, bd = Infinity;
  for (const o of villageoisDe(state)) {
    if (o === v || !Number.isInteger(o.maison) || o.maison === v.maison) continue;
    const d = Math.max(Math.abs((o.maison % W) - (v.maison % W)), Math.abs(Math.floor(o.maison / W) - Math.floor(v.maison / W)));
    if (d <= (Number(G.VOISINE) || 14) && (d < bd || (d === bd && o.id < best.id)) && palierLien(scoreAvec(state, v, o)) >= 1) { best = o; bd = d; }
  }
  return best;
}

// Les événements récents du village qui touchent `id` (voisins.js : RECENT jours).
export function evenementsVillageois(state, id) {
  return evenementsDe(state, id).filter((e) => e.hameau === 'village');
}
