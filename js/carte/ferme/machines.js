/* carte/ferme/machines.js — la scène de la ferme : les asperseurs.
 *
 * Les asperseurs rotatifs (leurs gouttes, calculées à partir de l'instant). (F2 : plus de robot.)
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const { SPRINKLER } = F.C;
  const { reducedMotion } = F;

  F.partie({

    // Les asperseurs (modèle.asperseurs : [{ x, y, on, arc }]) : leur image, et quand ils se
    // mettent à tourner (on), l'instant où le jet commence ; quand ils s'arrêtent, les gouttes
    // déjà en l'air finissent de retomber.
    syncSprinklers(list) {
      if (!this.sprinklers) this.sprinklers = new Map();
      const seen = new Set();
      const now = performance.now() / 1000;
      for (const a of list || []) {
        const key = a.x + ',' + a.y;
        seen.add(key);
        let e = this.sprinklers.get(key);
        if (!e) {
          const img = this.has(SPRINKLER.key) ? this.add.sprite(a.x + 0.5, a.y + 1, SPRINKLER.key, 0).setOrigin(0.5, 1).setDepth(a.y + 1) : null;
          // (les gouttes partent du pied : le centre de la case, SPRINKLER.pied px au-dessus du bas de l'image)
          e = { x: a.x, y: a.y + 1 - (SPRINKLER.pied || 0), img, on: false, arc: false, start: 0, stop: 0, phase: ((a.x * 7 + a.y * 13) % 100) / 100 * Math.PI * 2 };
          this.sprinklers.set(key, e);
        }
        if (a.on && !e.on) { e.on = true; e.start = now; e.stop = Infinity; }
        if (a.on) e.arc = !!a.arc;
        if (!a.on && e.on) { e.on = false; e.stop = now; }
      }
      for (const [key, e] of this.sprinklers) {
        if (seen.has(key)) continue;
        if (e.img) e.img.destroy();
        this.sprinklers.delete(key);
      }
    },

    // Les gouttes des asperseurs qui tournent, à cet instant (voir SPRINKLER) : en l'air
    // (au-dessus des plantes), leurs ombres et les éclaboussures (sur la terre).
    stepSprinklers() {
      const S = SPRINKLER;
      if (!this.sprinklers || !this.sprinklers.size) return;
      if (!this.sprayAir) {
        this.sprayAir = this.add.graphics().setDepth(this.light ? this.light.depth - 2 : 1e5);
        this.sprayGround = this.add.graphics().setDepth(1.5);
      }
      const air = this.sprayAir.clear(), sol = this.sprayGround.clear();
      // Sous un toit (la Serre et son toit de verre, une pièce close) : les gouttes en l'air passent juste sous ce
      // toit (une couche par toit), pas par-dessus ; on les voit au travers du verre, ou quand le toit s'efface.
      if (!this.sprayToits) this.sprayToits = new Map();
      const toits = this.toits || [], cles = new Set(toits.map((r) => r.key));
      for (const [k, g] of this.sprayToits) { if (cles.has(k)) g.clear(); else { g.destroy(); this.sprayToits.delete(k); } }
      const sousToit = (e) => {
        const c = this.tileAtPoint ? this.tileAtPoint(e.x, e.y - 1) : -1;
        const r = c >= 0 ? toits.find((t) => t.dedans.has(c)) : null;
        if (!r) return air;
        let g = this.sprayToits.get(r.key);
        if (!g) { g = this.add.graphics(); this.sprayToits.set(r.key, g); }
        return g.setDepth(r.img.depth - 0.01);
      };
      if (reducedMotion()) return;
      const now = performance.now() / 1000;
      const n = Math.round(S.period / S.de);
      const hash = (k, m) => { const x = Math.sin(k * 12.9898 + m * 78.233) * 43758.5453; return x - Math.floor(x); };
      const dot = (g, x, y, c, a) => { g.fillStyle(c, a); g.fillRect(Math.round(x), Math.round(y), 1, 1); };
      // la couleur de l'arc-en-ciel d'une goutte : celle de sa direction (dx, dy depuis le pied)
      const arcEnCiel = (dx, dy) => S.arc[Math.floor((((Math.atan2(dy, dx) / (2 * Math.PI)) % 1) + 1) % 1 * S.arc.length) % S.arc.length];
      for (const e of this.sprinklers.values()) {
        const t = now - e.start, fin = e.stop - e.start;
        if (!e.start || t > fin + S.life) { if (e.img && e.img.frame.name !== 0) e.img.setFrame(0); continue; }
        if (e.img && t <= fin) e.img.setFrame(((Math.round((2 * Math.PI * t / S.period + e.phase) / (Math.PI / 4)) % S.frames) + S.frames) % S.frames);
        const vol = [], haut = sousToit(e);
        for (let k = Math.max(0, Math.floor((t - S.life) / S.de)); k <= Math.floor(Math.min(t, fin) / S.de); k++) {
          const em = k * S.de, age = t - em, kk = k % n;
          const ang = 2 * Math.PI * em / S.period + e.phase + (hash(kk, 1) - 0.5) * S.jitter;
          const v = S.v[0] + (S.v[1] - S.v[0]) * hash(kk, 2), vz = S.vz[0] + (S.vz[1] - S.vz[0]) * hash(kk, 4);
          const h = S.h0 + vz * age - S.g * age * age / 2;
          if (h > 0) {
            vol.push([e.x + Math.cos(ang) * v * age, e.y + Math.sin(ang) * v * age, h, kk, vz - S.g * age]);
            continue;
          }
          const ta = (vz + Math.sqrt(vz * vz + 2 * S.g * S.h0)) / S.g, a = age - ta;
          if (a >= S.splash) continue;
          const x = e.x + Math.cos(ang) * v * ta, y = e.y + Math.sin(ang) * v * ta;
          if (e.arc) { // (l'arc-en-ciel : l'éclaboussure prend la couleur de sa goutte)
            const c = arcEnCiel(x - e.x, y - e.y);
            if (a < 0.1) { dot(sol, x, y, c, 1); dot(sol, x - 1, y, c, 0.7); dot(sol, x + 1, y, c, 0.7); }
            else { dot(sol, x - 1, y - 1, c, 0.6); dot(sol, x + 1, y - 1, c, 0.6); }
            continue;
          }
          if (a < 0.07) { dot(sol, x, y, S.water[0], 1); dot(sol, x - 1, y, S.water[1], 0.8); dot(sol, x + 1, y, S.water[1], 0.8); }
          else if (a < 0.14) { dot(sol, x - 1, y - 1, S.water[0], 0.85); dot(sol, x + 1, y - 1, S.water[0], 0.85); dot(sol, x, y, S.water[2], 0.55); }
          else { dot(sol, x - 2, y, S.water[1], 0.5); dot(sol, x + 2, y, S.water[1], 0.5); }
        }
        for (const [x, y, h, kk, vzz] of vol) {
          dot(sol, x, y, S.shadow, 0.27);
          if (e.arc) {
            // l'arrosage arc-en-ciel (une dose d'engrais) : la couleur suit la direction du jet, la traîne est blanche
            dot(haut, x, y - h, arcEnCiel(x - e.x, y - e.y), 1);
            dot(haut, x, y - h + (vzz > 0 ? 1 : -1), S.water[0], 0.5);
            continue;
          }
          dot(haut, x, y - h, hash(kk, 3) < 0.45 ? S.water[0] : S.water[1], 1);
          dot(haut, x, y - h + (vzz > 0 ? 1 : -1), S.water[2], 0.6);
        }
      }
    },
  });
})(window);
