/* ==========================================================================
   Les compétences, à l'écran (docs/jeu.md § 16, F20 lot c ; js/engine/competences.js) : la fiche du joueur
   (fiche-membre.js) et celle d'un villageois (villageois.js) montrent les huit, leur niveau et la barre vers le
   suivant ; au survol, ce que le prochain palier donne.
   ========================================================================== */
import { DATA } from '../engine/catalog.js';
import { ficheCompetences } from '../engine/competences.js';
import { escapeHtml, formatNumber } from '../engine/format.js';

// Ce que donne le niveau `n` de la compétence `k`, en mots (ou '' : un niveau sans bonus).
function bonusDuNiveau(k, n) {
  const C = DATA.COMPETENCES;
  if (C.ACTIONS.includes(n)) return 'une action de plus par jour';
  if (C.PRODUIT.includes(n)) return 'un de plus à chaque geste qui produit';
  if (n === C.SEUILS.length) return escapeHtml(C.LISTE[k].maitre || 'le bonus du maître');
  return '';
}

/**
 * Les compétences du porteur `o` (la partie, un villageois), pour une fiche.
 * @param {object} o
 */
export function competencesHtml(o) {
  const lignes = ficheCompetences(o).map((c) => {
    const max = c.fin === null;
    const pct = max ? 100 : Math.round(((c.pts - c.debut) / (c.fin - c.debut)) * 100);
    const suivant = max ? 'Maître' : `${formatNumber(c.pts)} / ${formatNumber(c.fin)} points`;
    const prochain = max ? bonusDuNiveau(c.id, c.niveau) : bonusDuNiveau(c.id, c.niveau + 1);
    const titre = `${c.nom}, niveau ${c.niveau} : ${suivant}${prochain ? ` · ${max ? '' : `au niveau ${c.niveau + 1}, `}${prochain}` : ''}`;
    return `<li class="competence" title="${titre}">
        <span class="competence-nom"><span aria-hidden="true">${c.icone}</span> ${escapeHtml(c.nom)}</span>
        <span class="competence-niveau num">${max ? '★ 10' : `niv. ${c.niveau}`}</span>
        <span class="bar" role="progressbar" aria-label="${escapeHtml(c.nom)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span class="bar-fill" style="width:${pct}%"></span></span>
      </li>`;
  });
  return `<ul class="competences" aria-label="Compétences">${lignes.join('')}</ul>`;
}
