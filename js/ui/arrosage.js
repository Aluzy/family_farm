import { DATA } from '../engine/catalog.js';
import { countItem } from '../engine/inventory.js';
import { asperseursPoses } from '../engine/ile/asperseur.js';
import { dosesStation } from '../engine/ile/station-arrosage.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { registerActions } from './actions.js';
import { plural } from './common.js';
import { notify } from './toasts.js';

/* ---------- la station d'arrosage (docs/jeu.md § 16 ; js/engine/ile/station-arrosage.js) ----------
   La fenêtre de la station (un appui sur elle, sur la carte) : ses doses d'engrais (une jauge jusqu'au plein), les
   asperseurs qu'elle commande, et l'engrais du sac à y charger (1, 10, ou tout ce qui tient). Chaque matin, un
   asperseur qui a une culture à engraisser prend une dose : son arrosage est arc-en-ciel, ses cultures gagnent un
   cycle. */

const A = () => DATA.ARROSAGE;
const ENGRAIS = () => DATA.COMPOST.ENGRAIS;
const icone = (item) => DATA.OBJETS[item].icone;

/**
 * Le corps de la fenêtre de la station d'arrosage.
 * @returns {string}
 */
export function renderArrosage() {
  const doses = dosesStation(state),
    M = A().MAX_ENGRAIS,
    n = asperseursPoses(state).length;
  const enSac = countItem(state, ENGRAIS()),
    place = M - doses;
  const jauge = `<span class="compost-jauge" role="img" aria-label="${doses} doses d'engrais sur ${M}"><span style="width:${Math.round((doses / M) * 100)}%"></span></span>`;
  const bouton = (q, texte) =>
    `<button type="button" class="btn" data-action="arrosage-engrais" data-n="${q}" aria-label="Charger ${q} engrais dans la station">${texte}</button>`;
  let charger;
  if (place <= 0) charger = '<p class="muted">La station est pleine.</p>';
  else if (!enSac)
    charger = `<p class="muted">Pas d'engrais dans le sac : le bac à compost en fait, le port en vend.</p>`;
  else {
    const max = Math.min(place, enSac);
    charger = `<div class="row">${bouton(1, '1')}${max > 10 ? bouton(10, '10') : ''}${max > 1 ? bouton(max, `Tout (${max})`) : ''}</div>`;
  }
  // (le titre de la fenêtre nomme la station ; la jauge est dans sa verrière : css/jeu.css « les fenêtres des blocs »)
  return `
    <div class="cards">
      <div class="card">
        <span class="card-title"><span>${icone(ENGRAIS())} Engrais</span><span class="muted">${icone('asperseur')} ${plural(n, 'asperseur')}</span></span>
        <span class="compost-etat station-jauge">${jauge}<span class="num">${doses} / ${M} doses</span></span>
        <span class="muted">Elle commande tous les asperseurs de l'île. Chaque matin, un asperseur qui arrose une culture prend ${plural(A().PAR_ASPERSEUR, 'dose')} d'engrais : son arrosage devient arc-en-ciel et chaque culture qu'il arrose gagne un cycle. Sans engrais, l'arrosage reste ordinaire.</span>
        ${n ? '' : '<p class="muted">Aucun asperseur posé : fabrique-les à l\'Atelier.</p>'}
      </div>
      <div class="card">
        <span class="card-title"><span>Charger l'engrais</span><span class="muted">dans le sac : <span class="num">${enSac}</span></span></span>
        ${charger}
      </div>
    </div>`;
}

registerActions({
  'arrosage-engrais': (target) => {
    const r = applyResult(executer('arrosage.charger', { quantite: Number(target.dataset.n) || 1 }));
    if (r.ok) {
      persistState();
      notify(`${icone(ENGRAIS())} ${r.mis} engrais dans la station · ${plural(r.doses, 'dose')}.`);
    }
  },
});
