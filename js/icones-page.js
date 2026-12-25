// icones-page.js — pour les pages hors du jeu (accueil, encyclopédie, cookies) : leurs emojis
// connus deviennent les icônes en pixel art, comme dans le jeu (voir js/ui/pixel-emoji.js).
// Sur le site construit, ce module est regroupé dans js/icones.bundle.js (scripts/build-site.mjs).
// La page d'accueil a, derrière elle, l'île du jeu qui défile (js/ui/accueil-vivant.js) : son canvas [data-ile].
import { animerIle } from './ui/accueil-vivant.js';
import { watch } from './ui/pixel-emoji.js';

watch();
const ile = document.querySelector('canvas[data-ile]');
if (ile) animerIle(ile);
