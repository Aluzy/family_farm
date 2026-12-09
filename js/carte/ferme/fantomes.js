/* carte/ferme/fantomes.js — la scène de la ferme : les plans fantômes (F23 lot E, js/engine/fantomes.js).
 *
 * Un bloc qu'on n'a pas se pose en plan (le mode Construire) : la carte le dessine avec l'image du bloc
 * (raccordée aux blocs posés et aux autres plans, comme un mur à ses voisins), transparente et teintée de bleu
 * (S.alpha, S.teinte), dans sa case. Un appui sur un plan (fantomeAt) le bâtit (hors du mode Construire ; dedans, il
 * le retire : js/ui/chantier.js « bloc »). Le modèle les donne : modèle.fantomes = [{ case, sorte, sens }].
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const { T, BLOCS_CARTE } = F.C;
  const S = { alpha: 0.55, teinte: 0x7fb2ff };

  F.partie({
    // Les images des plans : créées, changées ou ôtées (après les blocs : syncBlocks).
    syncFantomes(list, blocs) {
      if (!this.fantomes) this.fantomes = new Map();
      const G = this.fantomes, cols = this.grid.cols, vus = new Set();
      if (this.has(BLOCS_CARTE.key)) {
        const at = new Map((blocs || []).map((b) => [b.case, b.sorte]));
        for (const f of list || []) at.set(f.case, f.sorte);
        for (const f of list || []) {
          vus.add(f.case);
          let [key, fr] = this.blocImage({ case: f.case, sorte: f.sorte }, at, cols);
          [key, fr] = this.blocHd(f.sorte, key, fr);
          const e = G.get(f.case);
          if (e && e.sorte === f.sorte && e.key === key && e.fr === fr) continue;
          if (e) e.img.destroy();
          const x = (f.case % cols) * T + T / 2, y = (Math.floor(f.case / cols) + 1) * T;
          const img = this.add.image(x, y - F.piedBloc(f.sorte), key, fr).setOrigin(0.5, 1).setDepth(y).setAlpha(S.alpha).setTint(S.teinte);
          if (key === BLOCS_CARTE.hd.key) img.setScale(BLOCS_CARTE.hd.echelle);
          G.set(f.case, { case: f.case, sorte: f.sorte, key, fr, img });
        }
      }
      for (const [c, e] of G) if (!vus.has(c)) { e.img.destroy(); G.delete(c); }
    },

    // Le plan sous le point (wx, wy) : sa case, ou -1.
    fantomeAt(wx, wy) {
      if (!this.fantomes || !this.fantomes.size) return -1;
      const c = this.tileAtPoint(wx, wy);
      return this.fantomes.has(c) ? c : -1;
    },
  });
})(window);
