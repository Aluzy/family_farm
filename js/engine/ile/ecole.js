/*
   L'école (docs/jeu.md 9.6 ; le projet « École », data/ile.json PROJETS.ecole) : une fois bâtie, son tableau noir envoie
   un villageois s'y former. La bourse du village paie (formation.prix × le niveau visé) ; le villageois passe le
   lendemain à l'école (il ne travaille pas : v.repos, posé la nuit, villageois.js) et gagne, le soir de ce jour-là, un
   niveau dans la compétence choisie (les points jusqu'au niveau suivant), jusqu'au niveau formation.niveauMax. Entre
   deux formations d'un même villageois, formation.attente jours.

   v.formation = { competence, jour (le jour passé à l'école), prix, fait (le niveau donné) }.
*/

import { DATA } from '../catalog.js';
import { competencesDe, listeCompetences, niveauCompetence } from '../competences.js';
import { trouverVillageois } from '../villageois.js';
import { bourseVillage, payerParLeVillage, projetBati } from './economie.js';

const F = () => (DATA.ILE.PROJETS.ecole || {}).formation || { prix: 100, niveauMax: 5, attente: 7 };
const jourDe = (state) => Math.max(1, Math.floor(Number(state && state.day) || 1));
const objet = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** La formation du villageois `v` (prévue ou faite), ou null. */
export const formationDe = (v) =>
  v && objet(v.formation) && typeof v.formation.competence === 'string' ? v.formation : null;

/** Le villageois `v` est-il à l'école ce jour-ci ? */
export function aLEcole(state, v) {
  const f = formationDe(v);
  return !!f && !f.fait && f.jour === jourDe(state);
}

/** Le prix d'une formation vers le niveau `niveau`. */
export const prixFormation = (niveau) => Math.max(0, Math.floor(F().prix * niveau));

/**
 * Pourquoi le villageois `id` ne peut pas aller se former en `k` (un texte), ou null.
 * @param {object} state
 * @param {string} id
 * @param {string} k une compétence (DATA.COMPETENCES.LISTE)
 */
export function refusFormation(state, id, k) {
  if (!projetBati(state, 'ecole')) return "L'école n'est pas encore bâtie.";
  const v = trouverVillageois(state, id);
  if (!v) return 'Ce villageois n’est plus là.';
  if (v.enfant) return 'Les enfants jouent sur la place.';
  if (!DATA.COMPETENCES.LISTE[k]) return 'Cette compétence n’existe pas.';
  const f = formationDe(v),
    il = v.genre === 'm' ? 'Il' : 'Elle';
  if (f && !f.fait) return `${il} va déjà à l'école (jour ${f.jour}).`;
  if (f && jourDe(state) - f.jour < F().attente) return `${il} pourra y retourner le jour ${f.jour + F().attente}.`;
  const n = niveauCompetence(v, k);
  if (n >= F().niveauMax) return `Niveau ${n} : au-delà du niveau ${F().niveauMax}, on apprend en pratiquant.`;
  const prix = prixFormation(n + 1);
  if (bourseVillage(state) < prix)
    return `La bourse du village n'a que ${bourseVillage(state)} pièces (il en faut ${prix}).`;
  return null;
}

/**
 * Ce que l'école offre au villageois `id` : [{ id, nom, icone, niveau, prix, refus }], une par compétence.
 * @param {object} state
 * @param {string} id
 */
export function formationsPour(state, id) {
  const v = trouverVillageois(state, id);
  if (!v) return [];
  return listeCompetences().map((k) => {
    const d = DATA.COMPETENCES.LISTE[k],
      niveau = niveauCompetence(v, k);
    return {
      id: k,
      nom: d.nom,
      icone: d.icone,
      niveau,
      prix: prixFormation(niveau + 1),
      refus: refusFormation(state, id, k),
    };
  });
}

/**
 * Envoyer le villageois `id` se former en `k` : la bourse du village paie, il passe demain à l'école.
 * @param {object} state
 * @param {string} id
 * @param {string} k
 */
export function envoyerEnFormation(state, id, k) {
  const refus = refusFormation(state, id, k);
  if (refus) return { ok: false, error: refus };
  const v = trouverVillageois(state, id),
    prix = prixFormation(niveauCompetence(v, k) + 1);
  if (!payerParLeVillage(state, prix, 'Formation'))
    return { ok: false, error: 'La bourse du village n’a pas la somme.' };
  v.formation = { competence: k, jour: jourDe(state) + 1, prix, fait: false };
  return { ok: true, prix, jour: v.formation.jour, competence: k };
}

/**
 * La nuit qui finit le jour `jour`, pour le villageois `v` : le soir de son jour d'école, le niveau gagné. → true si
 * le villageois passe le lendemain à l'école (il ne travaillera pas).
 * @param {object} v
 * @param {number} jour
 */
export function formationLaNuit(v, jour) {
  const f = formationDe(v);
  if (!f || f.fait) return false;
  if (f.jour <= jour) {
    const S = DATA.COMPETENCES.SEUILS,
      c = competencesDe(v),
      n = niveauCompetence(v, f.competence);
    if (n < S.length) c.pts[f.competence] = Math.max(Math.floor(Number(c.pts[f.competence]) || 0), S[n]);
    f.fait = true;
    return false;
  }
  return f.jour === jour + 1;
}
