/* carte/ferme/touristes.js — la scène de la ferme : les touristes du voilier (docs/jeu.md § 9.4).
 *
 * Le moteur tient leur journée (js/engine/touristes.js : touristesDuJour) ; le modèle de la carte la donne
 * (model.touristes : [{ id, prenom, genre, apparence (un chapeau de touriste), journee: [{ de, a, lieu ('quai',
 * 'place', 'commerce'), case }], parole }], ou null). Ici, l'heure est celle du voilier (voilier.js : model.heure,
 * avancée entre deux modèles) :
 *
 *   - avant son premier segment, un touriste n'est pas là ; au premier, il paraît au bout du ponton (en fondu) ;
 *   - à chaque segment, il marche jusqu'à sa case (la place : une case libre autour d'elle, la sienne ; un commerce :
 *     devant son comptoir ; le quai : le bout du ponton), par les cases libres (fermier.path, comme les invités) ;
 *   - arrivé, il flâne : il regarde autour de lui de temps en temps ;
 *   - son dernier segment fini (le voilier part), il remonte à bord : il s'efface au bout du ponton.
 *
 * Loin de la vue (LOIN px au-delà), il est posé où son horaire le veut, sans trajet. Un appui sur lui (touristeAt,
 * appelé par hitAt) : sa bulle dit son prénom et sa phrase (les bulles des invités : invites.js inviteBulle). Avec
 * « animations réduites », il va d'un point à l'autre sans marcher.
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T } = F.C;
  const { reducedMotion } = F;
  const VITESSE = K.VITESSES.famille.adulte * 0.85; // px/s : il prend son temps
  const FADE_S = 0.6;
  const LOIN = 320; // px hors de la vue : il saute au but
  const VU = 48;
  const REGARD = [3, 9]; // s entre deux coups d'œil
  const FACES = ['bas', 'gauche', 'droite', 'haut'];
  const BULLE_MS = 4500;
  const BOITE = { l: 8, h: 30, bas: 3 };

  F.partie({
    // L'heure du jeu, celle du voilier (voilier.js : model.heure, avancée entre deux modèles) ; null sans voilier.
    heureTouristes() {
      const v = this.voilierReglages;
      if (!v || typeof this.voilierHeure !== 'number') return null;
      const sph = (v.secondes || 30) * 1000;
      return this.voilierHeure + Math.min(Math.max(0, this.time.now - (this.voilierA || 0)), 1500) / sph;
    },

    // À chaque image : chacun où son horaire le veut, en marchant.
    stepTouristes(dt) {
      const md = this.ctx.lastModel,
        L = (md && !md.nuit && md.touristes) || null;
      const G = this.touristesVus || (this.touristesVus = new Map());
      const h = L ? this.heureTouristes() : null;
      const C = this.casesPerso ? this.casesPerso() : null;
      const vus = new Set();
      if (L && h !== null && C && this.fermier) {
        const now = performance.now(),
          calme = reducedMotion();
        const vue = this.cameras.main.worldView;
        const loin = (q) => q.x < vue.x - LOIN || q.x > vue.right + LOIN || q.y < vue.y - LOIN || q.y > vue.bottom + LOIN;
        const f = this.screenFrame ? this.screenFrame() : null;
        L.forEach((t, i) => {
          const J = t.journee || [];
          if (!J.length) return;
          let g = G.get(t.id);
          const seg = J.findIndex((s) => h >= s.de && h < s.a);
          // (pas encore là, ou reparti : rien, ou il s'efface)
          if (seg < 0 && !(g && g.alpha > 0)) return;
          vus.add(t.id);
          if (!g) {
            const d = { apparence: t.apparence || null, perso: 0, enfant: false };
            const key = this.clePerso(d);
            this.chargePerso(key, d);
            // (il descend du voilier : au bout du ponton, la case de son dernier segment)
            const q = this.touristeQuai(J[J.length - 1].case, i);
            g = { id: t.id, prenom: t.prenom, parole: t.parole, key, s: null, bulle: null, x: q.x, y: q.y, face: 'bas', flip: false, marche: 0, alpha: 0, seg: -1, chemin: [], regard: now };
            G.set(t.id, g);
          }
          if (!this.textures.exists(g.key)) return;
          if (!g.s) {
            g.s = this.add.sprite(0, 0, g.key, C('idle_bas_0')).setOrigin(0.5, 1).setVisible(false);
            g.s.personnage = true;
          }
          // un nouveau segment : son but, et le chemin jusque-là
          if (seg >= 0 && seg !== g.seg) {
            g.seg = seg;
            const s = J[seg];
            const but = s.lieu === 'place' ? this.touristePlace(s.case, i) : s.lieu === 'quai' ? this.touristeQuai(s.case, i) : this.pres(s.case, 1) || this.pied(s.case);
            const p = !calme && !(loin(g) && loin(but)) ? this.fermier.path(g.x, g.y, but.x, but.y, {}) : null;
            g.chemin = p && p.length && !p.droit ? p.slice() : [];
            if (!g.chemin.length) {
              g.x = but.x;
              g.y = but.y;
            }
          }
          // marcher
          let marche = false;
          if (g.chemin.length) {
            if (calme || (loin(g) && loin(g.chemin[g.chemin.length - 1]))) {
              const b = g.chemin[g.chemin.length - 1];
              g.x = b.x;
              g.y = b.y;
              g.chemin = [];
            } else {
              const to = g.chemin[0],
                dx = to.x - g.x,
                dy = to.y - g.y,
                l = Math.hypot(dx, dy),
                st = VITESSE * dt;
              ({ face: g.face, flip: g.flip } = (g.allure || (g.allure = K.allure())).pas(dx, dy, Math.min(l, st), g));
              if (l <= st) {
                g.x = to.x;
                g.y = to.y;
                g.chemin.shift();
              } else {
                g.x += (dx / l) * st;
                g.y += (dy / l) * st;
              }
              g.marche += Math.min(l, st);
              marche = true;
            }
          }
          if (!marche) {
            g.marche = 0;
            // (il flâne : un coup d'œil de temps en temps)
            if (now >= g.regard) {
              g.face = FACES[Math.floor(Math.random() * FACES.length)];
              g.flip = g.face === 'gauche';
              if (g.face === 'gauche') g.face = 'droite';
              g.regard = now + 1000 * (REGARD[0] + Math.random() * (REGARD[1] - REGARD[0]));
            }
          }
          // le fondu : il paraît, il remonte à bord
          const part = seg < 0;
          g.alpha = calme ? (part ? 0 : 1) : Math.max(0, Math.min(1, g.alpha + ((part ? -1 : 1) * dt) / FADE_S));
          const s = g.s,
            dedans = g.x > vue.x - VU && g.x < vue.right + VU && g.y > vue.y - VU && g.y < vue.bottom + VU + 32;
          s.setVisible(dedans && g.alpha > 0);
          const nom = marche ? `marche_${g.face}_${K.imageMarche(g.marche)}` : `idle_${g.face}_${Math.floor(now / 600) % 2}`;
          s.setFrame(C(nom)).setPosition(Math.round(g.x), Math.round(g.y)).setFlipX(g.flip).setAlpha(g.alpha).setDepth(g.y);
          if (this.inviteBulleSuit) this.inviteBulleSuit(g, now, f, dedans);
        });
      }
      // ceux qui ne sont plus là
      for (const [id, g] of G) {
        if (vus.has(id)) continue;
        if (g.s) g.s.destroy();
        if (g.bulle) g.bulle.el.remove();
        G.delete(id);
      }
    },

    // Sa place sur la place du village : une case libre autour d'elle, la sienne (son rang `i`), ses pieds.
    touristePlace(c, i) {
      const W = this.grid.cols,
        R = [
          [1, 1],
          [-1, 1],
          [2, 0],
          [-2, 0],
          [0, 2],
          [2, 2],
          [-2, 2],
          [1, -1],
        ];
      const [dx, dy] = R[i % R.length];
      return this.pres(c + dy * W + dx, 2) || this.pres(c, 3) || this.pied(c);
    },

    // Sa place au bout du ponton (son rang `i`) : la case du quai ou une voisine libre, pour qu'ils ne se cachent pas.
    touristeQuai(c, i) {
      const W = this.grid.cols,
        R = [0, 1, -1, W, -W, 2, -2];
      for (let k = 0; k < R.length; k++) {
        const p = this.pied(c + R[(i + k) % R.length]);
        if (this.libre(p.x, p.y)) return p;
      }
      return this.pied(c);
    },

    // Le touriste sous le doigt en (wx, wy), ou null.
    touristeAt(wx, wy) {
      const G = this.touristesVus;
      if (!G) return null;
      for (const g of G.values()) {
        if (!g.s || !g.s.visible || g.alpha < 0.5) continue;
        if (Math.abs(wx - g.x) <= BOITE.l && wy <= g.y + BOITE.bas && wy >= g.y - BOITE.h) return g;
      }
      return null;
    },

    // Un appui sur lui : il se tourne vers le personnage et dit sa phrase.
    touristeTouche(g) {
      const p = this.fermier && this.fermier.pos ? this.fermier.pos() : null;
      if (p) ({ face: g.face, flip: g.flip } = K.regard(p.x - g.x, p.y - g.y));
      g.regard = performance.now() + 4000;
      if (this.inviteBulle) this.inviteBulle(g, g.parole || '', BULLE_MS);
    },

    // (les essais : où ils sont)
    touristesInfo() {
      const G = this.touristesVus;
      return G ? [...G.values()].map((g) => ({ id: g.id, seg: g.seg, x: Math.round(g.x), y: Math.round(g.y), visible: !!(g.s && g.s.visible), alpha: g.alpha })) : [];
    },
  });
})(window);
