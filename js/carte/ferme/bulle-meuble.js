/* carte/ferme/bulle-meuble.js — la scène de la ferme : la bulle qui dit ce qu'est un meuble touché.
 *
 * Un appui sur un meuble, un objet posé (au sol, sur une table, au mur), à l'intérieur comme dehors, là où on le voit
 * (sous un toit, le toit levé ; à l'étage où l'on est) : son nom, cerné, sans cadre, et une petite flèche au-dessus de
 * lui ; il s'efface seul (MONTRE, puis la transition de .meuble-bulle, css/jeu.css). Le nom vient de la page
 * (ctx.bridge.nomMeuble(sorte, case, niveau), js/ui/stage.js : sa couleur aussi s'il est repeint ; '' : rien à dire, un
 * mur, un sol, une porte). Rien de plus sur ce qui ouvre déjà sa fenêtre ou dit déjà sa phrase (un four, un bac).
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const { T } = F.C;
  const MONTRE = 1800,
    FONDU = 450; // (ms : le temps de le lire, puis celui du fondu de .meuble-bulle)

  F.partie({
    // Le meuble sous le doigt : { sorte, case, niveau, x, y (le milieu de son haut, sur la carte) }, ou null.
    meubleAt(wx, wy) {
      if (this.niveau) return this.meubleEtageAt(wx, wy);
      const couvert = (k) => (this.toits || []).some((t) => t.dedans.has(k) && t.img.alpha > 0.5);
      let mieux = null;
      const essaie = (img, sorte, c, cases) => {
        if (!img || !img.active || !img.visible || img.alpha < 0.5 || cases.every(couvert)) return;
        const b = img.getBounds();
        if (!b.contains(wx, wy) || (mieux && mieux.z >= img.depth)) return;
        mieux = { sorte, case: c, niveau: 0, x: b.centerX, y: b.y, z: img.depth };
      };
      for (const e of (this.blocks || new Map()).values()) essaie(e.img, e.sorte, e.case, e.cases || [e.case]);
      for (const M of [this.surTables, this.tableaux]) for (const [c, e] of M || []) essaie(e.img, e.key, c, [c]);
      return mieux;
    },

    // À l'étage : par sa case (ou celle du dessous : son dessin dépasse), au plancher de l'étage.
    meubleEtageAt(wx, wy) {
      const et = this.ctx.lastModel && this.ctx.lastModel.etage,
        n = this.niveau,
        cols = this.grid.cols;
      const L = !et ? null : n === 1 ? et.blocs : et.n2 ? et.n2.blocs : null;
      if (!L) return null;
      const c = this.tileAtPoint(wx, this.etagePoint(wx, wy).y),
        dy = this.etagePoint(wx, wy).y - wy;
      let sien = null;
      for (const b of L) {
        const M = b.meuble || { largeur: 1, hauteur: 1 },
          i = (c % cols) - (b.case % cols),
          j = Math.floor(b.case / cols) - Math.floor(c / cols);
        if (i < 0 || i >= M.largeur || j < -1 || j >= M.hauteur) continue;
        if (sien && j < 0) continue; // (sa propre case d'abord)
        const x = ((b.case % cols) + M.largeur / 2) * T,
          y = (Math.floor(b.case / cols) + 1 - M.hauteur) * T - dy;
        sien = { sorte: b.sorte, case: b.case, niveau: n, x, y: y - T / 2 };
        if (j >= 0) break;
      }
      return sien;
    },

    // Un appui en (wx, wy), qui a touché `hit` (hitAt) : le nom du meuble, s'il y en a un et que rien d'autre ne répond.
    direMeuble(wx, wy, hit) {
      const pont = this.ctx.bridge,
        M = this.ctx.lastModel;
      if (!pont || !pont.nomMeuble || (M && M.bati)) return false;
      if (hit && !hit.siege && hit.lit === undefined) return false;
      const m = this.meubleAt(wx, wy),
        nom = m ? pont.nomMeuble(m.sorte, m.case, m.niveau) : '';
      if (!nom) return false;
      const B = this.bulleMeuble || (this.bulleMeuble = { el: null, w: 0, h: 0, fin: 0, at: null, tr: '' });
      if (!B.el) {
        B.el = document.createElement('div');
        B.el.className = 'meuble-bulle';
        B.el.setAttribute('role', 'status');
        this.ctx.labelLayer.appendChild(B.el);
      }
      B.el.textContent = nom;
      B.el.hidden = false;
      B.el.classList.remove('part');
      B.at = { x: m.x, y: m.y };
      B.w = 0;
      B.fin = global.performance.now() + MONTRE;
      this.placeMeuble();
      return true;
    },

    // À chaque image : elle suit son meuble quand la vue glisse, puis s'efface.
    placeMeuble() {
      const B = this.bulleMeuble;
      if (!B || !B.at) return;
      const reste = B.fin - global.performance.now();
      if (reste < -FONDU) {
        B.at = null;
        B.el.hidden = true;
        return;
      }
      if (reste < 0) B.el.classList.add('part');
      if (!B.w) {
        B.w = B.el.offsetWidth;
        B.h = B.el.offsetHeight;
      }
      const f = this.screenFrame(),
        large = global.innerWidth || 0;
      const x = Math.max(4, Math.min(large - B.w - 4, (B.at.x - f.left) * f.k - B.w / 2));
      const tr = `translate(${Math.round(x)}px,${Math.round((B.at.y - f.top) * f.k - B.h - 2)}px)`;
      if (tr === B.tr) return;
      B.tr = tr;
      B.el.style.transform = tr;
    },
  });
})(window);
