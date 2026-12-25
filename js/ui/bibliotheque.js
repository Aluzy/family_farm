import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { livreRange, livresDuJeu, livresRanges } from '../engine/bibliotheque.js';
import { pagesConnues } from '../engine/encyclopedie.js';
import { state } from './store.js';
import { executer } from './commandes.js';
import { notify } from './toasts.js';

/* ---------- la bibliothèque (un appui sur une bibliothèque posée ; docs/jeu.md § 10) ----------
   Ses étagères, vues de face (scripts/ui/fenetres.py « la bibliothèque ») : un emplacement par livre de
   l'encyclopédie (js/engine/bibliotheque.js), dans l'ordre de ses catégories. L'ouvrir y range les livres du sac et
   des coffres à portée (la commande bibliotheque.ranger, jouée aussi dans un monde en ligne) ; le dos d'un livre rangé
   ouvre l'encyclopédie à sa catégorie (encyclo-open, js/ui/encyclopedie.js) ; un emplacement vide dit comment faire
   le livre qui manque. */

const PAR_ETAGERE = 4;

// À l'ouverture de la fenêtre : les livres du sac vont sur les étagères.
export function ouvrirBibliotheque() {
  const r = executer('bibliotheque.ranger', {});
  if (!r.ok || !r.livres || !r.livres.length) return;
  const noms = r.livres.map((c) => DATA.OBJETS[DATA.BIBLIOTHEQUE.LIVRES[c].objet].nom);
  notify(
    `📚 ${noms.length === 1 ? `${noms[0]} rangé` : `${noms.length} livres rangés`} dans la bibliothèque : touche son dos pour le lire.`,
  );
}

function dosHtml(L, i) {
  const o = DATA.OBJETS[L.objet];
  // (sa case dans la planche des dos, assets/ui/bibliotheque_livres.png ; un livre sur quatre un peu penché)
  const style = `--i:${i};--penche:${[0, 0, -2, 0, 1, 0, 0, -1][i % 8]}deg`;
  if (!livreRange(state, L.categorie)) {
    const recette = DATA.ATELIER.RECETTES[L.objet];
    const besoin = recette
      ? Object.entries(recette.entrees)
          .map(([k, n]) => `${n} ${DATA.OBJETS[k].icone} ${DATA.OBJETS[k].nom.toLowerCase()}`)
          .join(', ')
      : '';
    const titre = `${o.nom} : pas encore rangé. Il se fabrique à l'Atelier (${besoin}), puis se range ici.`;
    return `<span class="biblio-place" style="${style}" title="${escapeHtml(titre)}" aria-label="${escapeHtml(titre)}"><span class="biblio-place-icone" aria-hidden="true">${L.icone}</span></span>`;
  }
  const n = pagesConnues(state, L.categorie).length;
  const titre = `${L.nom} : ${n} page${n > 1 ? 's' : ''} découverte${n > 1 ? 's' : ''}. Le lire`;
  return (
    `<button type="button" class="biblio-dos" style="${style}" data-action="encyclo-open" data-categorie="${L.categorie}" title="${escapeHtml(titre)}" aria-label="${escapeHtml(titre)}">` +
    `<span class="biblio-dos-icone" aria-hidden="true">${L.icone}</span><span class="biblio-dos-nom" aria-hidden="true">${escapeHtml(L.dos)}</span></button>`
  );
}

export function renderBibliotheque() {
  const L = livresDuJeu(),
    n = livresRanges(state).length;
  const P = DATA.OBJETS.papier,
    F = DATA.OBJETS.fibre,
    papier = DATA.ATELIER.RECETTES.papier.entrees.fibre;
  const etageres = [];
  for (let i = 0; i < L.length; i += PAR_ETAGERE) {
    etageres.push(
      `<div class="biblio-etagere">${L.slice(i, i + PAR_ETAGERE)
        .map((x, k) => dosHtml(x, i + k))
        .join('')}</div>`,
    );
  }
  const aide = n
    ? "Touche le dos d'un livre pour le lire. Les autres se fabriquent à l'Atelier avec du papier."
    : `Les livres se fabriquent à l'Atelier avec du ${P.icone} papier (${papier} ${F.icone} fibres la feuille), puis se rangent ici : ouvre la bibliothèque avec un livre dans ton sac.`;
  return `<p class="biblio-compte num">${n} / ${L.length} livres rangés</p>
    <div class="biblio-etageres">${etageres.join('')}</div>
    <p class="biblio-aide">${aide}</p>`;
}
