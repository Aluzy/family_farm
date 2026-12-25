/* js/engine/foyer-village.js — le foyer que marque une boîte aux lettres du village (docs/jeu.md § 8.4) : son nom, ceux qui
   y vivent, ses lits libres. La fenêtre : js/ui/foyer-village.js. */

import { litsDeLaFamille, maisonsMarquees } from './blocs.js';
import { nomDe } from './noms.js';
import { villageoisDe } from './villageois.js';

const liste = (noms) =>
  noms.length < 2 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
const de = (nom) => (/^[aeiouyhàâéèêëîïôöûü]/i.test(nom) ? `d'${nom}` : `de ${nom}`);

/**
 * Le foyer que marque la boîte aux lettres de la case `boite`.
 * @param {object} s la partie
 * @param {number} boite
 * @returns {{ boite: number, nom: string, habitants: object[], lits: number, libres: number, maison: boolean }}
 */
export function foyerDeLaBoite(s, boite) {
  const m = maisonsMarquees(s).find((x) => x.boite === boite) || null;
  const habitants = villageoisDe(s)
    .filter((v) => v.maison === boite)
    .sort((a, b) => Number(!!a.enfant) - Number(!!b.enfant));
  const famille = litsDeLaFamille(s);
  const lits = m ? m.piece.paillasses.filter((c) => !famille.has(c)) : [];
  const pris = new Set(habitants.map((v) => v.lit));
  const adultes = habitants.filter((v) => !v.enfant).map((v) => v.prenom);
  const nom =
    nomDe(s, 'maison', boite) ||
    (adultes.length > 1 ? `Chez ${liste(adultes)}` : adultes.length ? `Maison ${de(adultes[0])}` : 'Maison à louer');
  return { boite, nom, habitants, lits: lits.length, libres: lits.filter((c) => !pris.has(c)).length, maison: !!m };
}
