/* ---------- La musique : la guitare et le piano, les morceaux en rythme (docs/jeu.md « les jeux du salon ») ----------

   Un module pur (sans l'état du jeu) : js/engine/jeux.js garde les meilleurs scores, js/ui/musique.js joue.

   Les notes s'écrivent en français : « Do4 » (le do du milieu, la note MIDI 60), « Fa#4 », « Si3 ». Une partition
   (JEUX.MUSIQUE.MORCEAUX, data/jeux.json) est une suite de notes séparées d'espaces, chacune suivie de sa durée en
   temps (« Mi4:2 » : deux temps ; un temps sans durée écrite) ; « - » est un silence (« -:2 »). Le tempo : les temps
   par minute.

   La guitare a six cordes, une note chacune : Do4, Ré4, Mi4, Fa4, Sol4, La4 (CORDES ; les morceaux de la guitare
   n'en sortent pas). Le piano a deux octaves, du Do4 au Do6 (PIANO), touches noires comprises.

   Un morceau en rythme (ecoute) : les notes tombent vers la ligne de frappe ; frapper la bonne corde ou la bonne
   touche à temps la joue (PARFAIT : à moins de JEUX.MUSIQUE.PARFAIT secondes, BIEN : à moins de BIEN) ; une note qui
   passe sans être jouée est ratée. Les points d'une note montent avec la série (les notes réussies d'affilée). Au
   bout : la réussite (les parfaites comptent entières, les bonnes à moitié), et les étoiles qu'elle vaut (ETOILES).
   La musique ne rapporte rien et n'a pas de classement : le meilleur score de chaque morceau est gardé.
   Les tests : tests/engine/musique.test.mjs. */

import { DATA } from './catalog.js';

const M = () => (DATA.JEUX && DATA.JEUX.MUSIQUE) || {};
export const GAMME = ['Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
export const CORDES = [60, 62, 64, 65, 67, 69];
export const PIANO = { bas: 60, haut: 84 };
export const INSTRUMENTS = ['guitare', 'piano'];

// « Fa#4 » → 66 (null si le nom n'est pas une note).
export function midiDe(nom) {
  const m = /^(Do#?|Ré#?|Mi|Fa#?|Sol#?|La#?|Si)(-?\d)$/.exec(String(nom));
  if (!m) return null;
  return 12 * (Number(m[2]) + 1) + GAMME.indexOf(m[1]);
}

// 66 → « Fa#4 ».
export const nomDe = (midi) => `${GAMME[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;

// La fréquence d'une note (le La4 à 440 Hz).
export const frequence = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Une touche noire ?
export const noire = (midi) => [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);

// La partition lue : [{ t (le départ, en secondes), midi, d (la durée, en secondes) }] (les silences n'y sont pas).
export function lirePartition(texte, tempo = 100) {
  const temps = 60 / tempo;
  const notes = [];
  let t = 0;
  for (const mot of String(texte).trim().split(/\s+/)) {
    if (!mot) continue;
    const [nom, duree] = mot.split(':');
    const d = (duree === undefined ? 1 : Number(duree)) * temps;
    if (nom !== '-') {
      const midi = midiDe(nom);
      if (midi === null) throw new Error(`note inconnue : ${mot}`);
      notes.push({ t: Math.round(t * 1000) / 1000, midi, d: Math.round(d * 1000) / 1000 });
    }
    t += d;
  }
  return notes;
}

// La voie d'une note sur l'instrument : la corde (0 à 5) à la guitare, la note elle-même au piano ; -1 hors de
// l'instrument.
export function voieDe(instrument, midi) {
  if (instrument === 'guitare') return CORDES.indexOf(midi);
  return midi >= PIANO.bas && midi <= PIANO.haut ? midi : -1;
}

// Les morceaux de l'instrument : [{ id, nom, tempo }].
export function morceauxDe(instrument) {
  return Object.entries(M().MORCEAUX || {})
    .filter(([, m]) => (m.instruments || INSTRUMENTS).includes(instrument))
    .map(([id, m]) => ({ id, nom: m.nom, tempo: m.tempo }));
}

// Un morceau à jouer en rythme (null si l'instrument ne le joue pas).
export function ecoute(id, instrument) {
  const m = (M().MORCEAUX || {})[id];
  if (!m || !(m.instruments || INSTRUMENTS).includes(instrument)) return null;
  const notes = lirePartition(m.notes, m.tempo).map((n) => ({ ...n, voie: voieDe(instrument, n.midi), jugee: null }));
  if (notes.some((n) => n.voie < 0)) return null;
  const fin = notes.length ? notes[notes.length - 1].t + notes[notes.length - 1].d : 0;
  return {
    id,
    instrument,
    nom: m.nom,
    notes,
    fin,
    score: 0,
    serie: 0,
    meilleureSerie: 0,
    compte: { parfait: 0, bien: 0, rate: 0 },
  };
}

const points = (e, jugement) => {
  const P = M().POINTS || { parfait: 100, bien: 50 };
  const S = M().SERIE || 0.05;
  return Math.round((P[jugement] || 0) * (1 + Math.min(20, e.serie) * S));
};

// Le joueur frappe la voie `voie` à l'instant `t` (en secondes depuis le début du morceau) : la note la plus proche
// de cette voie, pas encore jouée, si elle est assez près. Rend { jugement ('parfait' | 'bien'), note } ou null.
export function frapper(e, voie, t) {
  const BIEN = M().BIEN || 0.16,
    PARFAIT = M().PARFAIT || 0.08;
  let mieux = null;
  for (const n of e.notes) {
    if (n.jugee || n.voie !== voie) continue;
    const ecart = Math.abs(n.t - t);
    if (ecart <= BIEN && (!mieux || ecart < Math.abs(mieux.t - t))) mieux = n;
    if (n.t > t + BIEN) break;
  }
  if (!mieux) return null;
  const jugement = Math.abs(mieux.t - t) <= PARFAIT ? 'parfait' : 'bien';
  mieux.jugee = jugement;
  e.compte[jugement] += 1;
  e.score += points(e, jugement);
  e.serie += 1;
  e.meilleureSerie = Math.max(e.meilleureSerie, e.serie);
  return { jugement, note: mieux };
}

// Le temps passe jusqu'à `t` : les notes qu'on ne peut plus jouer sont ratées (la série retombe). Rend leur nombre.
export function passer(e, t) {
  const BIEN = M().BIEN || 0.16;
  let n = 0;
  for (const x of e.notes) {
    if (x.t > t - BIEN) break;
    if (x.jugee) continue;
    x.jugee = 'rate';
    e.compte.rate += 1;
    e.serie = 0;
    n++;
  }
  return n;
}

// Le morceau est-il fini (toutes ses notes jugées) ?
export const finie = (e) => e.notes.every((n) => n.jugee);

// Le bilan : le score, la réussite (en %), les étoiles (0 à 4).
export function bilan(e) {
  const total = e.notes.length || 1;
  const reussite = Math.round(((e.compte.parfait + e.compte.bien / 2) / total) * 100);
  const E = M().ETOILES || [50, 70, 85, 95];
  return { score: e.score, reussite, etoiles: E.filter((s) => reussite >= s).length, serie: e.meilleureSerie };
}
