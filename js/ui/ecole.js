/* ==========================================================================
   La fenêtre de l'école (docs/jeu.md 9.6) : un appui sur son tableau noir l'ouvre. Pas finie, ce qui lui manque ;
   finie, envoyer un villageois s'y former (js/engine/ile/ecole.js) : un volet par villageois, ses compétences, un
   appui sur l'une d'elles l'y envoie ; la bourse du village paie, il passe le lendemain à l'école et gagne un niveau
   le soir. Qui y va, qui y est.
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatCoins } from '../engine/format.js';
import { executer } from './commandes.js';
import { bourseVillage, projetBati } from '../engine/ile/economie.js';
import { formationDe, formationsPour } from '../engine/ile/ecole.js';
import { ficheVillageois, villageoisDe } from '../engine/villageois.js';
import { batimentPasFiniHtml } from './mairie.js';
import { portrait } from './villageois.js';
import { registerActions } from './actions.js';
import { applyResult } from './game-actions.js';
import { refresh } from './render.js';
import { state } from './store.js';
import { notify } from './toasts.js';

const FO = () => DATA.ILE.PROJETS.ecole.formation;
const pieces = (n) => `<span class="num">${formatCoins(n)}</span> 💰`;
const volet = (titre, html) =>
  `<details class="commerce-volet"><summary title="${escapeHtml(titre)}">ℹ️<span class="visually-hidden"> ${escapeHtml(titre)}</span></summary><div class="muted">${html}</div></details>`;

// Où en est la formation de `v` : un texte court, ou ''.
function enCours(v) {
  const f = formationDe(v);
  if (!f || f.fait) return '';
  const d = DATA.COMPETENCES.LISTE[f.competence] || { icone: '', nom: f.competence };
  return `${d.icone} ${escapeHtml(d.nom)} · ${f.jour === state.day ? "aujourd'hui à l'école" : `à l'école le jour ${f.jour}`}`;
}

// Le volet d'un villageois : ses compétences, un appui l'envoie se former.
function eleveHtml(v) {
  const f = ficheVillageois(state, v.id);
  if (!f) return '';
  const pendant = enCours(v);
  const boutons = formationsPour(state, v.id)
    .map((x) => {
      const t =
        x.refus ||
        `${x.nom} : du niveau ${x.niveau} au niveau ${x.niveau + 1}, ${x.prix} pièces de la bourse du village`;
      return `<button type="button" class="btn small ecole-competence" data-action="ecole-former" data-id="${escapeHtml(v.id)}" data-competence="${x.id}"${x.refus ? ' disabled' : ''} title="${escapeHtml(t)}"><span aria-hidden="true">${x.icone}</span> <span class="num">${x.niveau}→${x.niveau + 1}</span>${x.niveau < FO().niveauMax ? ` · ${pieces(x.prix)}` : ''}<span class="visually-hidden"> : ${escapeHtml(t)}</span></button>`;
    })
    .join('');
  return `<details class="ecole-eleve"><summary><span class="villageois-portrait">${portrait(f)}</span> <strong>${escapeHtml(v.prenom)}</strong>${pendant ? ` <span class="muted">🏫 ${pendant}</span>` : ''}</summary>
      <div class="ecole-competences">${boutons}</div></details>`;
}

export function renderEcole() {
  if (!projetBati(state, 'ecole'))
    return batimentPasFiniHtml(
      'ecole',
      "Finie, son tableau noir envoie les villageois s'y former, payés par la bourse du village ; l'envie d'artisan y vient deux fois plus tôt.",
    );
  const V = villageoisDe(state).filter((v) => !v.enfant);
  const eleves = V.filter((v) => enCours(v));
  const info = `<p>Envoie un villageois s'y former dans une compétence : la bourse du village paie ${FO().prix} pièces × le niveau visé. Il passe le lendemain à l'école (il ne travaille pas ce jour-là) et gagne le niveau le soir.</p><p>Jusqu'au niveau ${FO().niveauMax} : au-delà, on apprend en pratiquant. Une formation à la fois ; ${FO().attente} jours entre deux. L'école fait aussi venir l'envie d'artisan deux fois plus tôt.</p>`;
  return `<div class="cards">
    <div class="card commerce-tete">
      <span class="card-title"><span>🏫 L'école</span></span>
      <div class="commerce-volets">${volet("L'école", info)}</div>
      <div class="place-etat">
        <span class="fiche-pastille" title="La bourse du village">${pieces(bourseVillage(state))}<span class="visually-hidden"> : la bourse du village</span></span>
        <span class="fiche-pastille" title="À l'école ou en route">🎒 <span class="num">${eleves.length}</span><span class="visually-hidden"> : à l'école ou en route</span></span>
      </div>
    </div>
    <div class="card">
      <span class="card-title"><span>🎓 Envoyer se former</span></span>
      ${V.length ? `<div class="ecole-eleves">${V.map(eleveHtml).join('')}</div>` : '<p class="muted">Pas encore de villageois.</p>'}
    </div>
  </div>`;
}

registerActions({
  'ecole-former': (el) => {
    const r = applyResult(executer('ecole.former', { id: el.dataset.id, competence: el.dataset.competence }));
    if (r && r.ok) {
      const v = villageoisDe(state).find((x) => x.id === el.dataset.id),
        d = DATA.COMPETENCES.LISTE[r.competence];
      notify(
        `🏫 ${v ? v.prenom : 'Le villageois'} ira à l'école demain (${d.icone} ${d.nom}) : −${r.prix} 💰 à la bourse du village.`,
        { kind: 'success' },
      );
    }
    refresh();
  },
});
