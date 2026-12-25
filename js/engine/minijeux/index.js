/* ---------- Les mini-jeux de la boîte de jeux (docs/jeu.md « les mini-jeux ») ----------
   La salle (salle.js : seul ou à plusieurs, les tours, les délais, la fin), les jeux (memo.js, puzzle.js, peche.js), ce qu'ils rapportent
   (gains.js : la commande minijeu.fin). */

import { DATA } from '../catalog.js';
import { sortePosee } from '../etage.js';

export {
  avancer as avancerSalle,
  jouer as jouerSalle,
  JEUX_MJ,
  joueursMax as joueursMaxMj,
  modesDe as modesMj,
  lancer as lancerSalle,
  MODES_MJ,
  NOMS_MJ,
  nouvelleSalle,
  quitter as quitterSalle,
  rejoindre as rejoindreSalle,
  resumeSalle,
  vueSalle,
} from './salle.js';
export { codexPeche, finirMinijeu, pechesDuJour, recordMinijeu, resteDuJour } from './gains.js';
export { curseurPeche, prisePeche } from './peche.js';
export {
  classementsMinijeux,
  defisEnCours,
  progresDefi,
  statsMinijeux,
  trophees as tropheesMinijeux,
} from './defis.js';
export { hasard as hasardMj } from './memo.js';
export { plateauDe as plateauPuzzle, posees as poseesPuzzle } from './puzzle.js';

// Une boîte de jeux est-elle posée (sa fenêtre s'ouvre d'un appui sur elle) ?
export function boiteJeuxPosee(state) {
  return ((DATA.MINIJEUX || {}).MEUBLES || []).some((m) => sortePosee(state, m));
}
