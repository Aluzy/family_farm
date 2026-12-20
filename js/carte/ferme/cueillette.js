/* carte/ferme/cueillette.js — la scène de la ferme : ce qu'on ramasse à la main.
 *
 * Sur la ferme générée (docs/jeu.md), le moteur pose chaque matin des petites
 * pierres et des morceaux de bois sur l'herbe (js/engine/atelier.js, ramassables) :
 * le modèle les donne (modèle.ramassables : [{ id, sorte, case }]), chacun a son image
 * (assets/ramassables.png, scripts/carte/ramassables.py), rangée selon son pied. Les baies :
 * des grappes posées sur un buisson (modèle : la case du milieu de son pied ; RAMASSABLES.grappes),
 * juste devant lui. Un appui
 * dessus : le personnage va à côté, se baisse et le prend (le pont : ctx.bridge.ramasser) ; la
 * bulle « +1 » monte et l'image s'efface.
 *
 * Le bois et la pierre que la hache et la pioche lâchent (modèle.morceaux, js/engine/outils.js :
 * state.morceaux) : le personnage les prend en marchant dessus (stepPieces) ; ceux d'un coup
 * paraissent quand il porte, ceux de l'arbre qui tombe quand il touche le sol (holdPieces,
 * revealPieces ; où ils tombent : CarteKit.pointsMorceaux). Un arbre de la ferme générée qui
 * tombe lâche aussi sa graine (la pomme de pin, le gland) ; plantée, c'est d'abord une jeune
 * pousse (syncPousses), puis un arbre (foret.js).
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T, RAMASSABLES } = F.C;

  const M = K.MORCEAUX;
  // (un tas posé du sac : ramassé seulement après que le personnage s'en est éloigné de tant de px, deux cases)
  const LOIN = 32;
  const ESSAI_MS = 300;   // (un tas refusé : il réessaie après ce temps, stepPieces)
  // La planche des icônes de l'inventaire (scripts/icones : 32 × 32 par case), pour les tas sans image au sol.
  const ICONES = { key: 'icones_objets', file: 'icones.png', frame: { frameWidth: 32, frameHeight: 32 }, echelle: 0.35 };
  const reduit = () => K.reduit();

  F.partie({

    /* ---------- les arbres plantés d'une graine : une jeune pousse ---------- */

    // Les arbres plantés d'une graine, encore jeunes (modèle.pousses : [{ id, espece, case }],
    // js/engine/outils.js poussesArbres) : une jeune pousse au milieu du bas de leur case
    // (RAMASSABLES.frames : pousse_pin, pousse_arbre) ; grands, ils sont des arbres (foret.js).
    syncPousses(list) {
      if (!this.pousses) this.pousses = new Map();
      if (!this.has(RAMASSABLES.key)) return;
      const seen = new Set(), cols = this.grid.cols;
      for (const p of list || []) {
        seen.add(p.id);
        if (this.pousses.has(p.id)) continue;
        const x = (p.case % cols) * T + T / 2, y = (Math.floor(p.case / cols) + 1) * T;
        const f = RAMASSABLES.frames[p.espece === 'pin' ? 'pousse_pin' : 'pousse_arbre'];
        this.pousses.set(p.id, this.add.image(x, y, RAMASSABLES.key, f).setOrigin(0.5, 1).setDepth(y - 1));
      }
      for (const [id, img] of this.pousses) if (!seen.has(id)) { img.destroy(); this.pousses.delete(id); }
    },

    /* ---------- les morceaux de bois et de pierre lâchés par la hache et la pioche ---------- */

    // Les morceaux au sol (modèle.morceaux : [{ n, item, x, y }]) : leurs images, créées ou
    // ôtées. Ceux d'un coup qui n'a pas encore porté (le personnage va frapper, l'arbre tombe)
    // attendent (piecesWait) : ils paraissent au coup (revealPieces).
    syncPieces(list) {
      if (!this.pieces) { this.pieces = new Map(); this.piecesWait = new Map(); }
      if (!this.has(RAMASSABLES.key)) return;
      const seen = new Set();
      for (const m of list || []) {
        seen.add(m.n);
        if (this.pieces.has(m.n) || this.piecesWait.has(m.n)) continue;
        // (un tas d'un objet sans image au sol : son icône, assets/icones.png, chargée à la première fois)
        if (this.iconeDuTas(m) !== null && !this.textures.exists(ICONES.key)) { this.chargerIcones(); continue; }
        if (this.piecesHold) { this.piecesWait.set(m.n, m); continue; }
        this.showPiece(m, false);
      }
      for (const [n, e] of this.pieces) if (!seen.has(n) && !e.pris) { e.img.destroy(); this.pieces.delete(n); }
      for (const n of [...this.piecesWait.keys()]) if (!seen.has(n)) this.piecesWait.delete(n);
    },

    // La case de l'icône d'un tas tombé d'un sac ou d'un coffre plein (F21) dont l'objet n'a pas d'image au sol, ou null.
    iconeDuTas(m) {
      if (!m.tas || !Number.isInteger(m.icone)) return null;
      const GI = global.CarteKit.GRAINES_ILE;
      return M.images[m.image || m.item] === undefined && !(GI && GI.frames[m.item] !== undefined) ? m.icone : null;
    },
    chargerIcones() {
      if (this.iconesCharge) return;
      this.iconesCharge = true;
      this.load.spritesheet(ICONES.key, F.v(ICONES.file), ICONES.frame);
      if (!this.load.isLoading()) this.load.start();
    },

    showPiece(m, saute) {
      // (la botte de la botteleuse : son image, et toute sa paille d'un coup)
      // (une graine de l'île qui n'a pas d'image parmi les ramassables : la sienne, assets/graines_ile.png)
      // (un tas d'un sac plein, d'un objet sans image au sol : son icône, réduite à 35 %, ICONES)
      const GI = global.CarteKit.GRAINES_ILE, gi = GI && M.images[m.image || m.item] === undefined ? GI.frames[m.item] : undefined;
      const ic = this.iconeDuTas(m);
      const img = ic !== null && this.textures.exists(ICONES.key)
        ? this.add.image(m.x, m.y, ICONES.key, ic).setOrigin(0.5, 1).setScale(ICONES.echelle).setDepth(m.y - 1)
        : gi !== undefined && this.has(GI.key)
        ? this.add.image(m.x, m.y, GI.key, gi).setOrigin(0.5, 1).setDepth(m.y - 1)
        : this.add.image(m.x, m.y, RAMASSABLES.key, M.images[m.image || m.item] || 0).setOrigin(0.5, 1).setDepth(m.y - 1);
      this.pieces.set(m.n, { n: m.n, item: m.item, x: m.x, y: m.y, img, pose: !!m.pose, loin: false });
      if (saute && !reduit()) this.tweens.add({ targets: img, y: { from: m.y - M.saut, to: m.y }, duration: M.sautMs, ease: 'Bounce.easeOut' });
    },

    // Un coup de hache ou de pioche : `appel` demande le coup au jeu (le pont) ; les morceaux
    // qu'il pose attendent. Renvoie ce que le jeu a répondu.
    holdPieces(appel) {
      if (!this.pieces) { this.pieces = new Map(); this.piecesWait = new Map(); }
      this.piecesHold = true;
      let got = null;
      try { got = appel(); } finally { this.piecesHold = false; }
      const garde = new Set();
      const M2 = got && got.morceaux;
      if (M2) for (const m of [...M2.coup, ...M2.fin]) { garde.add(m.n); if (!this.pieces.has(m.n)) this.piecesWait.set(m.n, m); }
      // (d'autres, posés entre-temps : tout de suite)
      for (const [n, m] of [...this.piecesWait]) if (!garde.has(n)) { this.piecesWait.delete(n); this.showPiece(m, false); }
      return got;
    },

    // Les morceaux `list` ([{ n }…]) tombent : ils paraissent, en rebondissant.
    revealPieces(list) {
      for (const q of list || []) {
        const m = this.piecesWait && this.piecesWait.get(q.n);
        if (!m) continue;
        this.piecesWait.delete(q.n);
        this.showPiece(m, true);
      }
    },

    // Où le personnage se placera pour frapper l'arbre ou le rocher dont le pied est en `pied`
    // (comme js/fermier.js, strike : à `dx` px à gauche s'il peut s'y tenir, sinon à droite).
    strikeSide(pied, dx) {
      const ok = this.fermier && this.fermier.standable ? this.fermier.standable(pied.x - dx, pied.y + 1) : true;
      return { x: ok ? pied.x - dx : pied.x + dx, y: pied.y + 1 };
    },

    // Les points où tombent les morceaux d'un coup sur l'arbre ou le rocher dont le pied est en
    // `pied`, le personnage frappant depuis `joueur` (chute : le sens de la chute de l'arbre ;
    // null : un rocher).
    piecePoints(pied, joueur, chute) {
      const libre = this.fermier && this.fermier.standable ? (x, y) => this.fermier.standable(x, y) : null;
      return Object.assign({ carte: 'ferme' }, K.pointsMorceaux(pied, joueur, chute, libre));
    },

    // Chaque image : le morceau sous les pieds du personnage est ramassé (le pont :
    // ctx.bridge.morceau) ; la bulle « +1 » monte. Refusé (il dort) : il reste là. Un tas que le joueur a posé de son
    // sac (pose) attend qu'il s'en soit éloigné (LOIN px) : il ne revient pas dans le sac aussitôt posé.
    stepPieces() {
      if (!this.pieces || !this.pieces.size) return;
      const p = this.fermier && this.fermier.pos();
      if (!p) return;
      for (const e of this.pieces.values()) {
        if (e.pose && !e.loin) {
          if (Math.abs(p.x - e.x) > LOIN || Math.abs(p.y - e.y) > LOIN) e.loin = true;
          continue;
        }
        if (e.pris || Math.abs(p.x - e.x) > M.prise || Math.abs(p.y - e.y) > M.prise) continue;
        // (refusé — le sac plein, il dort — : il réessaie toutes les ESSAI_MS, et non à chaque image)
        const now = performance.now();
        if (e.essai && now < e.essai) continue;
        const got = this.ctx.bridge && this.ctx.bridge.morceau ? this.ctx.bridge.morceau(e.n) : null;
        if (!got) { e.essai = now + ESSAI_MS; continue; }
        e.essai = 0;
        // (un tas dont une partie seulement tient dans le sac : le reste demeure, F21)
        if (got.reste > 0) { this.showGain({ [got.item]: got.n }); K.vibre('ramasse'); continue; }
        e.pris = true;
        this.showGain({ [got.item]: got.n });
        K.vibre('ramasse');
        this.tweens.add({ targets: e.img, y: e.img.y - 8, alpha: 0, duration: reduit() ? 0 : 260, ease: 'Sine.easeOut', onComplete: () => { e.img.destroy(); this.pieces.delete(e.n); } });
      }
    },

    // Les images de ce qui est à ramasser : celles du modèle, créées ou ôtées.
    syncGatherables(list) {
      if (!this.gatherables) this.gatherables = new Map();
      const G = this.gatherables, seen = new Set();
      if (!this.has(RAMASSABLES.key)) return;
      const cols = this.grid.cols;
      for (const r of list || []) {
        seen.add(r.id);
        if (G.has(r.id)) continue;
        const frame = RAMASSABLES.frames[r.sorte] || 0;
        if (r.buisson) {
          // sur le buisson : le bas de son pied, ses grappes devant lui (decor.js : pied − 3)
          const bx = (r.case % cols) * T + T / 2, by = (Math.floor(r.case / cols) + 1) * T;
          const imgs = RAMASSABLES.grappes.map(([dx, dy]) => this.add.image(bx + dx, by + dy, RAMASSABLES.key, frame).setOrigin(0.5, 1).setDepth(by - 2));
          G.set(r.id, { id: r.id, sorte: r.sorte, x: bx, y: by - 8, foot: { x: bx, y: by }, imgs, busy: false });
          continue;
        }
        const x = (r.case % cols) * T + T / 2, y = Math.floor(r.case / cols) * T + RAMASSABLES.pied;
        const img = this.add.image(x, y, RAMASSABLES.key, frame).setOrigin(0.5, 1).setDepth(y);
        G.set(r.id, { id: r.id, sorte: r.sorte, x, y, imgs: [img], busy: false });
      }
      for (const [id, g] of G) if (!seen.has(id) && !g.busy) { g.imgs.forEach((i) => i.destroy()); G.delete(id); }
    },

    // Ce qu'il y a à ramasser sous le doigt (un peu plus large que l'image), ou null.
    gatherAt(wx, wy) {
      if (!this.gatherables) return null;
      const r = Math.max(10, (RAMASSABLES.doigt / this.cameras.main.zoom));
      let best = null, bd = Infinity;
      for (const g of this.gatherables.values()) {
        if (g.busy) continue;
        const d = Math.hypot(wx - g.x, wy - (g.y - 6));
        if (d <= (g.foot ? r + 10 : r) && d < bd) { best = g; bd = d; }
      }
      return best;
    },

    // Le personnage va le prendre (la file des gestes, file.js : il scintille en attendant) : le
    // moteur le met dans l'inventaire au moment du geste.
    gather(g) {
      const prendre = () => {
        const got = this.ctx.bridge && this.ctx.bridge.ramasser ? this.ctx.bridge.ramasser(g.id) : null;
        if (!got || !got.ok) { g.busy = false; return; }
        this.showGain(got.items);
        K.vibre('ramasse');
        for (const img of g.imgs) this.tweens.add({ targets: img, y: img.y - 6, alpha: 0, duration: 260, ease: 'Sine.easeOut', onComplete: () => img.destroy() });
        this.gatherables.delete(g.id);
      };
      this.geste({
        cle: 'ramasse:' + g.id, seul: true, images: () => g.imgs,
        valide: () => !g.busy && this.gatherables.get(g.id) === g, faire: () => { g.busy = true; }, coup: prendre,
        lance: (opts) => this.fermier.gather(g.foot || { x: g.x, y: g.y }, prendre, opts),
      });
    },
  });
})(window);
