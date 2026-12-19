/* js/ui/reputation.js — la réputation de l'île à l'écran (docs/jeu.md § 9.4 ; le moteur : js/engine/reputation.js) :
   une carte, la jauge de 0 à 100 et ses quatre parts en icônes (les villageois, leur bonheur, les commerces ouverts,
   les commandes du voilier), chacune sur son maximum. À la mairie et dans la fenêtre « L'île ». */

import { DATA } from '../engine/catalog.js';
import { reputationDe } from '../engine/reputation.js';
import { state } from './store.js';

/** La carte de la réputation. */
export function reputationHtml() {
  const r = reputationDe(state);
  const C = DATA.PORT.REPUTATION;
  const parts = [
    ['🏘️', r.villageois, C.VILLAGEOIS_MAX, 'Les villageois'],
    ['😊', r.bonheur, C.BONHEUR_MAX, 'Leur bonheur'],
    ['🏪', r.commerces, C.COMMERCES_MAX, 'Les commerces ouverts'],
    ['📜', r.commandes, C.COMMANDES_MAX, 'Les commandes du voilier'],
  ];
  const part = ([icone, n, max, nom]) =>
    `<li class="reputation-part" title="${nom} : ${n} / ${max}"><span aria-hidden="true">${icone}</span> <span class="num">${n}</span><span class="muted">/${max}</span><span class="visually-hidden"> : ${nom}</span></li>`;
  return `<div class="card reputation-card">
    <span class="card-title"><span>⭐ Réputation</span><span class="chip"><span class="num">${r.valeur}</span> / 100</span></span>
    <div class="reputation-jauge" role="progressbar" aria-label="La réputation de l'île" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.valeur}"><span style="width:${r.valeur}%"></span></div>
    <ul class="reputation-parts">${parts.map(part).join('')}</ul>
  </div>`;
}
