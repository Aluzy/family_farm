/* js/ui/foyer-village.js — la boîte aux lettres d'une maison du village (docs/jeu.md § 8.4). Un appui sur elle, sur la
   carte (js/carte/ferme/config.js `fenetres`, l'action « stage-open »), ou « 📬 Sa maison » sur la fiche d'un villageois,
   ouvre son foyer : qui y vit (les portraits ; un appui, sa fiche), les lits libres, le courrier (un présent gardé pour
   le joueur, une demande), « Nommer », « Inviter » tout le foyer à un repas. Une boîte sans maison ou sans habitant dit
   ce qui manque. Le cadre : scripts/ui/fenetres_foyer.py (assets/ui/boite_*.png), css/jeu.css « la boîte aux lettres ». */

import { DATA } from '../engine/catalog.js';
import { escapeHtml as esc } from '../engine/format.js';
import { HAMEAU_VILLAGE } from '../engine/amitie.js';
import { amitieVillageois } from '../engine/villageois-amitie.js';
import { foyerDeLaBoite } from '../engine/foyer-village.js';
import { ficheVillageois } from '../engine/villageois.js';
import { registerActions } from './actions.js';
import { gestePermis } from './en-ligne.js';
import { conjointDe, foyerDe, foyersDe } from '../engine/liens.js';
import { trouverVillageois } from '../engine/villageois.js';
import { enfantHtml, vivreEnsembleHtml } from './liens.js';
import { openModal } from './modal.js';
import { state } from './store.js';
import { HUMEUR_ICONE, portrait } from './villageois.js';

function habitantHtml(v) {
  const f = ficheVillageois(state, v.id);
  const A = amitieVillageois(state, v.id);
  const coeurs = A && A.palier > 0 ? '💛'.repeat(Math.min(4, A.palier)) : '';
  const dit = `${f.prenom}${f.bebe ? ', bébé' : f.enfant ? ', enfant' : ''}, ${f.humeurTexte}${A ? ` ; amitié : ${A.nom}` : ''}`;
  return `<li><button type="button" class="boite-habitant" data-action="villageois-fiche" data-id="${esc(v.id)}" title="${esc(dit)}" aria-label="${esc(dit)}">
      <span class="villageois-portrait">${portrait(f)}</span>
      <strong>${esc(f.prenom)}</strong>
      <span class="boite-etat" aria-hidden="true">${f.bebe ? '🍼' : HUMEUR_ICONE[f.humeur] || '🙂'} ${coeurs}</span></button></li>`;
}

// L'amour, ici : le couple qui y vit (un enfant ?), ou celui dont l'un des deux y vit encore seul (vivre ensemble).
function amourHtml(boite, adultes) {
  const f = foyersDe(state).find((x) => x.maison === boite);
  if (f) return `<div class="boite-amour">${enfantHtml(f, `data-boite="${boite}"`)}</div>`;
  const v = adultes.find((x) => conjointDe(state, x.id) && !foyerDe(state, x.id));
  const c = v && trouverVillageois(state, conjointDe(state, v.id));
  return c
    ? `<div class="boite-amour"><span>💕 ${esc(v.prenom)} et ${esc(c.prenom)} s'aiment</span> ${vivreEnsembleHtml(v.id, c.id)}</div>`
    : '';
}

// Le courrier : ce que chacun garde pour le joueur, ou lui demande.
function courrierHtml(habitants) {
  const lettres = habitants.flatMap((v) => {
    const A = amitieVillageois(state, v.id);
    if (!A) return [];
    const p = A.present && DATA.OBJETS[A.present.objet];
    return [
      p ? `🎁 ${esc(v.prenom)} garde ${A.present.n} ${p.icone} pour toi` : '',
      A.demande ? `📜 ${esc(v.prenom)} a une demande` : '',
    ]
      .filter(Boolean)
      .map(
        (t) =>
          `<li><button type="button" class="boite-lettre" data-action="villageois-fiche" data-id="${esc(v.id)}">${t}</button></li>`,
      );
  });
  return lettres.length ? `<ul class="boite-courrier">${lettres.join('')}</ul>` : '';
}

/**
 * Ouvre la boîte aux lettres de la case `boite`.
 * @param {number} boite
 */
export function ouvrirFoyerVillage(boite) {
  if (!Number.isInteger(boite)) return;
  const F = foyerDeLaBoite(state, boite);
  const adultes = F.habitants.filter((v) => !v.enfant).slice(0, DATA.AMITIE.INVITATION.INVITES_MAX);
  const lits = `🛏️ ${F.libres ? `${F.libres} lit${F.libres > 1 ? 's' : ''} libre${F.libres > 1 ? 's' : ''}` : 'Tous les lits sont pris'}`;
  const vide = !F.maison
    ? "Cette boîte n'est à aucune maison : pose-la dehors, contre la porte d'une pièce close."
    : F.libres
      ? "Personne n'habite encore ici : un villageois s'y installera en débarquant du bac."
      : "Il manque un lit libre : ajoute-en un, et un villageois pourra s'y installer.";
  const nommer =
    F.maison && gestePermis('nom.donner', { quoi: 'maison', texte: 'x' })
      ? `<button type="button" class="btn" data-action="noms-renommer" data-quoi="maison" data-id="${boite}" data-retour="boite">✏️ Nommer</button>`
      : '';
  const inviter = adultes.length
    ? `<button type="button" class="btn primary" data-action="evt-open" data-jour="${state.day + 1}" data-qui="${esc(adultes.map((v) => `${HAMEAU_VILLAGE}|${v.id}`).join(','))}">🍽️ Inviter</button>`
    : '';
  openModal(
    `<div class="accueil-cadre-haut"><h2 id="boite-titre">${esc(F.nom)}</h2></div>
    <div class="accueil-cadre-corps">
      <button type="button" class="cadre-fermer" data-action="close-modal" id="boite-fermer" aria-label="Fermer" title="Fermer">✕</button>
      ${F.habitants.length ? `<ul class="boite-habitants">${F.habitants.map(habitantHtml).join('')}</ul><p class="boite-lits">${lits}</p>` : `<p class="boite-vide">${vide}</p>`}
      ${amourHtml(boite, adultes)}
      ${courrierHtml(F.habitants)}
      ${nommer || inviter ? `<div class="boite-gestes">${nommer}${inviter}</div>` : ''}
    </div>
    <div class="accueil-cadre-bas"></div>`,
    {
      labelledBy: 'boite-titre',
      className: 'modal accueil-cadre cadre-boite',
      focus: '#boite-fermer',
      preventScroll: true,
    },
  );
}

registerActions({
  'foyer-village': (target) => ouvrirFoyerVillage(Number(target.dataset.boite)),
});
