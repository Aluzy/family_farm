/* ==========================================================================
   Tests de l'envoi des images à la carte graphique (js/carte/jeu.js filtreSansRenvoi ; docs/perf.md, « La reprise
   après une absence ») : régler le filtre d'une texture ne renvoie pas son image.
   Lancer seul : node tests/run-tests.mjs carte-textures.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { assert, assertEqual, test } from './aide.mjs';

const lire = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const fenetre = { CarteKit: {}, addEventListener() {} };
new Function('window', lire('js/carte/jeu.js'))(fenetre);
const { filtreSansRenvoi } = fenetre.CarteJeu;

const gl = { LINEAR: 9729, NEAREST: 9728, TEXTURE_2D: 1, TEXTURE_MIN_FILTER: 2, TEXTURE_MAG_FILTER: 3 };

// Un moteur de rendu factice, avec ce que setTextureFilter de Phaser utilise.
function rendu() {
  const appels = [];
  class Rendu {
    constructor() {
      this.gl = { ...gl, texParameteri: (_, quoi, v) => appels.push([quoi, v]) };
      const units = [];
      this.glTextureUnits = {
        units,
        bind: (t, k) => {
          units[k] = t;
        },
      };
    }
    setTextureFilter(t) {
      t.update();
      return this;
    }
  }
  filtreSansRenvoi(Rendu.prototype);
  return { r: new Rendu(), appels, Rendu };
}
const texture = (filtre) => ({
  minFilter: filtre,
  magFilter: filtre,
  envois: 0,
  update() {
    this.envois++;
  },
});

test('le filtre déjà bon (toutes les images du jeu) : ni envoi, ni appel', () => {
  const { r, appels } = rendu(),
    t = texture(gl.NEAREST);
  assertEqual(r.setTextureFilter(t, 1) === r, true, 'rend le rendu, comme Phaser');
  assertEqual([t.envois, appels.length], [0, 0]);
});

test('un autre filtre : ses deux paramètres, sans renvoyer l’image ; la texture liée avant le reste', () => {
  const { r, appels } = rendu(),
    t = texture(gl.NEAREST),
    liee = {};
  r.glTextureUnits.bind(liee, 0);
  r.setTextureFilter(t, 0);
  assertEqual(t.envois, 0);
  assertEqual(appels, [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]);
  assertEqual([t.minFilter, t.magFilter], [gl.LINEAR, gl.LINEAR], 'gardés pour un envoi suivant');
  assert(r.glTextureUnits.units[0] === liee, 'la texture liée avant l’est encore');
});

test('posé une fois ; sans Phaser, rien', () => {
  const { Rendu } = rendu(),
    f = Rendu.prototype.setTextureFilter;
  filtreSansRenvoi(Rendu.prototype);
  assert(Rendu.prototype.setTextureFilter === f, 'pas remplacé deux fois');
  filtreSansRenvoi(null);
  filtreSansRenvoi({});
});

test('le Phaser du dépôt renvoie encore l’image pour régler un filtre : la retouche sert, et sa forme est la même', () => {
  const p = lire('vendor/phaser.min.js'),
    i = p.indexOf('setTextureFilter:function(');
  assert(i > 0 && p.indexOf('setTextureFilter:function(', i + 1) < 0, 'une seule fois dans Phaser');
  const corps = p.slice(i, p.indexOf('},setTextureWrap', i));
  for (const m of ['this.glTextureUnits', '.units[0]', '.bind(', '.update(', '0===']) {
    assert(corps.includes(m), `« ${m} » dans setTextureFilter (Phaser mis à jour ? revoir js/carte/jeu.js)`);
  }
});
