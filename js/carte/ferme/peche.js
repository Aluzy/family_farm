/* carte/ferme/peche.js — la scène de la ferme : la canne à pêche, les eaux de l'île.
 *
 * Les eaux de la carte, la rive d'où pêcher, le lancer, le bouchon (CarteKit.PECHE), la touche,
 * le poisson qui saute jusqu'au personnage. Toute l'eau de l'île se pêche (« lac », « riviere », « mer » :
 * le biome de la case touchée, d'après sa région, ctx.monde), avec le même geste. (Les coins de pêche du
 * grand monde, qui pêchaient « au coin », sont retirés au lot 1c du ménage.)
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T, FISHING } = F.C;
  const { reducedMotion } = F;

  F.partie({

    /* ---------- la canne à pêche : l'étang et la mare ---------- */

    // Les eaux de la carte (cases d'eau voisines, lues par la vie d'ambiance), une fois :
    // case « x,y » (px) → { eau: 'etang' | 'mare', cells }.
    waters() {
      if (this.waterMap) return this.waterMap;
      const g = this.ambient && this.ambient.ground ? this.ambient.ground() : null;
      const set = g && g.water;
      if (!set || !set.size) return new Map();
      const map = new Map();
      for (const k0 of set) {
        if (map.has(k0)) continue;
        const cells = [], stack = [k0], seen = new Set([k0]);
        while (stack.length) {
          const k = stack.pop();
          cells.push(k);
          const [x, y] = k.split(',').map(Number);
          for (const n of [(x - T) + ',' + y, (x + T) + ',' + y, x + ',' + (y - T), x + ',' + (y + T)]) {
            if (set.has(n) && !seen.has(n)) { seen.add(n); stack.push(n); }
          }
        }
        const eau = cells.length >= FISHING.etang ? 'etang' : cells.length >= FISHING.mare ? 'mare' : null;
        const w = { eau, cells: new Set(cells) };
        for (const k of cells) map.set(k, w);
      }
      return (this.waterMap = map);
    },

    // L'eau qui se pêche sous le point (wx, wy), ou null : celle de la ferme, sinon celle du monde.
    waterAt(wx, wy) {
      const w = this.waters().get(Math.floor(wx / T) * T + ',' + Math.floor(wy / T) * T);
      if (w && w.eau) return w;
      const eau = this.eauMondeSous(wx, wy);
      return eau ? this.eauMonde(eau) : null;
    },

    // L'eau du grand monde sous le point (wx, wy) : « lac », « riviere », « mer », ou null (pas d'eau,
    // la ferme, une région pas encore faite, un ponton ou un gué : on y marche).
    eauMondeSous(wx, wy) {
      const M = this.ctx.monde;
      if (!M || wx < 0 || wy < 0) return null;
      const c = Math.floor(wx / T), r = Math.floor(wy / T), N = K.REGION.tuiles, F = M.ferme;
      if (c >= F.X && r >= F.Y && c < F.X + F.LARGEUR && r < F.Y + F.HAUTEUR) return null;
      const reg = M.region(Math.floor(c / N), Math.floor(r / N));
      if (!reg) return null;
      const k = (r - reg.cy0) * reg.cl + c - reg.cx0;
      if (k < 0 || k >= reg.biome.length || reg.marche[k] === 1) return null;
      if (M.ouvertes && M.n && M.ouvertes().has(r * M.n + c)) return null;   // (le ponton du port, posé sur la mer)
      const b = M.biomes[reg.biome[k]];
      return b === 'lac' || b === 'riviere' || b === 'mer' ? b : null;
    },

    // Une eau du grand monde (« lac », « riviere », « mer ») pour la pêche : { eau, monde, cells }
    // (cells.has(« x,y ») : cette case, en px, est-elle de cette eau ?), une par sorte d'eau.
    eauMonde(eau) {
      this.eauxMonde = this.eauxMonde || {};
      if (!this.eauxMonde[eau]) this.eauxMonde[eau] = { eau, monde: true, cells: { has: (k) => { const [x, y] = k.split(','); return this.eauMondeSous(+x, +y) === eau; } } };
      return this.eauxMonde[eau];
    },

    // La rive d'où pêcher vers (wx, wy) : la case libre la plus proche qui touche (côtés)
    // cette eau ; le personnage s'y tient tourné vers la case d'eau voisine la plus proche du
    // point. Le bouchon se pose quelques cases d'eau plus loin dans ce sens.
    shoreFor(w, wx, wy) {
      if (!this.fermier || !this.fermier.standable) return null;
      const c0 = Math.floor(wx / T), r0 = Math.floor(wy / T);
      const isW = (c, r) => w.cells.has(c * T + ',' + r * T);
      let best = null;
      for (let r = r0 - 7; r <= r0 + 7; r++) {
        for (let c = c0 - 7; c <= c0 + 7; c++) {
          if (isW(c, r)) continue;
          const px = c * T + T / 2, py = r * T + T - 2;
          for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (!isW(c + dc, r + dr)) continue;
            const d = Math.hypot((c + dc) * T + T / 2 - wx, (r + dr) * T + T / 2 - wy) + Math.hypot(px - wx, py - wy) * 0.35;
            if (best && d >= best.d) continue;
            if (!this.fermier.standable(px, py)) break;
            best = { d, c, r, dc, dr, spot: { x: px, y: py } };
          }
        }
      }
      if (!best) return null;
      const { c, r, dc, dr } = best;
      const coin = null;   // (les coins de pêche du grand monde sont retirés, lot 1c du ménage)
      let n = 1;
      while (n < FISHING.reach[1] && isW(c + dc * (n + 1), r + dr * (n + 1))) n++;
      n = Math.max(FISHING.reach[0], Math.min(n, FISHING.reach[0] + Math.floor(Math.random() * (FISHING.reach[1] - FISHING.reach[0] + 1))));
      const tc = c + dc * n, tr = r + dr * n;
      const jitter = () => (Math.random() - 0.5) * 6;
      return {
        spot: best.spot, coin,
        face: dc ? 'cote' : dr > 0 ? 'bas' : 'haut', flip: dc < 0,
        target: { x: tc * T + T / 2 + (dc ? 0 : jitter()), y: tr * T + T / 2 + (dr ? 0 : jitter()) },
      };
    },

    // L'eau où tombe le lancer : la mer pêchée du ponton du port (le personnage s'y tient) est « le fond », la mer
    // profonde et ses poissons (CANNE.PRISES.fond) ; sinon l'eau touchée.
    eauDuLancer(w, rive) {
      const M = this.ctx.monde;
      if (w.eau !== 'mer' || !rive || !M || !M.ouvertes || !M.n) return w.eau;
      const t = Math.floor(rive.spot.y / T) * M.n + Math.floor(rive.spot.x / T);
      return M.ouvertes().has(t) ? 'fond' : w.eau;
    },

    // Pêcher dans l'eau `w` vers (wx, wy) : le jeu tire la prise tout de suite (this.ctx.bridge.fish) ;
    // le personnage va sur la rive, lance, le bouchon flotte ; à la touche il plonge, le
    // personnage ferre et le poisson saute jusqu'à lui (« +1 »).
    goFish(w, wx, wy) {
      if (this.fishing) return;                    // une ligne à la fois
      const rive = this.shoreFor(w, wx, wy);
      if (!rive && this.fermier) return;
      const got = this.ctx.bridge && this.ctx.bridge.fish ? this.ctx.bridge.fish(this.eauDuLancer(w, rive), rive && rive.coin ? rive.coin.id : null) : null;
      if (!got) return;
      const F = { got, target: rive ? rive.target : { x: wx, y: wy }, face: rive ? rive.face : 'bas', bob: null, line: null, t: 0, phase: 'go', reeled: 0 };
      this.fishing = F;
      let sec = K.PECHE.attente[0] + Math.random() * (K.PECHE.attente[1] - K.PECHE.attente[0]);
      if (got.attente > 0) sec = Math.min(sec, got.attente);   // (le maître de la pêche : sa touche vient vite)
      const hooks = {
        cast: () => this.castBobber(F),
        bite: () => this.biteBobber(F),
        reel: () => this.reelLine(F),
      };
      if (!this.fermier || !this.fermier.fish(rive.spot, rive.face, rive.flip, sec, hooks)) {
        this.fishing = null;
        this.landCatch(F, null);
        return;
      }
      // filet de sécurité : la ligne ne reste pas posée si le personnage est parti ailleurs
      F.timer = this.time.delayedCall(30000, () => { if (this.fishing === F) this.endFishing(F); });
    },

    castBobber(F) {
      const tip = this.fermier && this.fermier.rodTip();
      const from = tip || { x: F.target.x, y: F.target.y - 20 };
      const g = this.add.graphics();
      g.fillStyle(K.PECHE.bouchon.haut, 1).fillRect(-1, -2, 3, 2);
      g.fillStyle(K.PECHE.bouchon.bas, 1).fillRect(-1, 0, 3, 1);
      g.setPosition(from.x, from.y).setDepth(F.target.y + 0.4);
      F.bob = g;
      F.line = this.add.graphics();
      F.phase = 'cast';
      if (global.FermeSon) global.FermeSon.joue('lancer', { ecart: 0 });
      const t0 = { k: 0 };
      this.tweens.add({
        targets: t0, k: 1, duration: reducedMotion() ? 1 : FISHING.castMs, ease: 'Sine.easeOut',
        onUpdate: () => {
          const k = t0.k;
          g.setPosition(from.x + (F.target.x - from.x) * k, from.y + (F.target.y - from.y) * k - Math.sin(k * Math.PI) * 14);
        },
        onComplete: () => { F.phase = 'wait'; F.t = 0; this.ripple(F.target.x, F.target.y + 1); if (global.FermeSon) global.FermeSon.joue('plouf', { x: F.target.x, y: F.target.y, gain: 0.7 }); },
      });
    },

    biteBobber(F) {
      if (!F.bob || !F.got.poisson) return;
      F.phase = 'bite';
      F.t = 0;
      this.ripple(F.target.x, F.target.y + 1);
      K.vibre('touche');
      if (global.FermeSon) global.FermeSon.joue('touche', { x: F.target.x, y: F.target.y });
      const p = this.fermier && this.fermier.pos();
      if (p) {
        const mark = K.texte(this, p.x, p.y - 36, '!', 12).setDepth(p.y + 50);
        this.tweens.add({ targets: mark, y: mark.y - 5, alpha: 0, delay: 350, duration: 400, onComplete: () => mark.destroy() });
      }
    },

    reelLine(F) {
      F.phase = 'reel';
      if (global.FermeSon) global.FermeSon.joue('moulinet', { gain: 0.8 });
      const tip = (this.fermier && this.fermier.rodTip()) || { x: F.target.x, y: F.target.y - 20 };
      if (F.bob) {
        this.tweens.add({ targets: F.bob, x: tip.x, y: tip.y, duration: FISHING.reelMs, ease: 'Quad.easeIn', onComplete: () => this.endFishing(F) });
      } else this.endFishing(F);
      this.landCatch(F, tip);
    },

    // Le poisson pris saute de l'eau jusqu'au personnage (« +1 ») ; rien n'a mordu : « … ».
    landCatch(F, tip) {
      const poisson = F.got.poisson;
      const p = this.fermier && this.fermier.pos();
      // (à un coin de pêche du monde : une étoile au-dessus de lui, à la prise)
      if (poisson && F.got.coin && p) {
        const t = K.texte(this, p.x, p.y - 44, '★', 10).setDepth(p.y + 50);
        this.tweens.add({ targets: t, y: t.y - 6, alpha: 0, delay: 600, duration: 500, onComplete: () => t.destroy() });
      }
      if (!poisson) {
        if (global.FermeSon) global.FermeSon.joue('rate', { delai: 0.3 });
        if (!p) return;
        const t = K.texte(this, p.x, p.y - 34, '…', 10).setDepth(p.y + 50);
        this.tweens.add({ targets: t, y: t.y - 6, alpha: 0, delay: 500, duration: 500, onComplete: () => t.destroy() });
        return;
      }
      const key = this.fishTexture(poisson);
      if (global.FermeSon) global.FermeSon.joue('prise', { x: F.target.x, y: F.target.y, portee: 30 });
      if (!key || !p || reducedMotion()) { this.showGain({ [poisson]: 1 }); return; }
      this.ripple(F.target.x, F.target.y + 1);
      const img = this.add.image(F.target.x, F.target.y, key).setDepth(p.y + 40).setFlipX(p.x < F.target.x);
      const from = { x: F.target.x, y: F.target.y }, to = { x: p.x, y: p.y - 16 };
      const t0 = { k: 0 };
      this.tweens.add({
        targets: t0, k: 1, duration: FISHING.jumpMs, ease: 'Sine.easeInOut',
        onUpdate: () => {
          const k = t0.k;
          img.setPosition(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 18);
          img.setAngle(Math.sin(k * Math.PI * 4) * 25);
        },
        onComplete: () => {
          this.showGain({ [poisson]: 1 });
          this.tweens.add({ targets: img, alpha: 0, scale: 0.6, duration: 220, onComplete: () => img.destroy() });
        },
      });
    },

    endFishing(F) {
      if (F.timer) { F.timer.remove(); F.timer = null; }
      if (F.bob) { F.bob.destroy(); F.bob = null; }
      if (F.line) { F.line.destroy(); F.line = null; }
      if (this.fishing === F) this.fishing = null;
    },

    // Un rond qui s'élargit sur l'eau (avec l'eau vivante : le sien, eau.js rond).
    ripple(x, y) {
      if (reducedMotion() || (this.rond && this.rond(x, y, true))) return;
      const g = this.add.graphics().setDepth(y - 1);
      const o = { r: 1.5, a: 0.8 };
      this.tweens.add({
        targets: o, r: 7, a: 0, duration: 650, ease: 'Sine.easeOut',
        onUpdate: () => { g.clear(); g.lineStyle(1, 0xeaf6ff, o.a).strokeEllipse(x, y, o.r * 2, o.r); },
        onComplete: () => g.destroy(),
      });
    },

    // À chaque image : le fil va du bout de la canne au bouchon ; le bouchon flotte, plonge à
    // la touche.
    stepFishing(delta) {
      const F = this.fishing;
      if (!F || !F.bob) return;
      F.t += delta / 1000;
      if (F.phase === 'wait' && !reducedMotion()) F.bob.y = F.target.y + Math.round(Math.sin(F.t * 3) * 0.6);
      if (F.phase === 'bite') F.bob.y = F.target.y + (Math.floor(F.t * 10) % 2 ? 2 : 0);
      const tip = this.fermier && this.fermier.rodTip();
      const L = F.line;
      L.clear();
      if (!tip) return;
      const bx = F.bob.x, by = F.bob.y - 1;
      const sag = F.phase === 'wait' ? 5 : F.phase === 'bite' ? 1 : 2;
      L.lineStyle(1, K.PECHE.bouchon.fil, 0.85).beginPath().moveTo(tip.x, tip.y);
      for (let k = 1; k <= 10; k++) {
        const u = k / 10;
        L.lineTo(tip.x + (bx - tip.x) * u, tip.y + (by - tip.y) * u + Math.sin(u * Math.PI) * sag);
      }
      L.strokePath();
      const p = this.fermier.pos();
      L.setDepth(p ? (tip.face === 'haut' ? p.y - 0.5 : p.y + 0.5) : by);
    },

    // L'image d'un poisson (FISHING.fish, ceux de la ferme ; FISHING.monde, ceux du grand monde),
    // faite une fois.
    fishTexture(id) {
      const rows = FISHING.fish[id] || FISHING.monde[id];
      if (!rows) return null;
      const key = 'poisson_' + id;
      if (this.textures.exists(key)) return key;
      const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
      const tex = this.textures.createCanvas(key, w, h);
      const ctx = tex.getContext();
      rows.forEach((row, y) => [...row].forEach((ch, x) => {
        const c = FISHING.fishColors[ch];
        if (!c) return;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }));
      tex.refresh();
      return key;
    },
  });
})(window);
