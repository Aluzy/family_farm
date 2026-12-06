/* carte/ferme/eclats.js — la scène de la ferme : les éclats verts du semis et de la pousse.
 *
 *   - Une graine semée. Quand le personnage sème (semis.js : le jeu a pris la graine), un anneau de lumière vert clair s'élargit sur
 * la terre autour de la graine (aplati : vu de dessus) et s'efface ; trois étincelles vertes montent au passage
 * (DUREE s en tout). Chaque éclat est deux Graphics (l'anneau sur la terre, sous la plante ; les étincelles
 * au-dessus), défaites à la fin.
 *   - Une culture qui passe au stade suivant (modele.js syncCrop) : la plante s'éclaire de vert clair un
 *     instant (une copie d'elle, teinte, qui s'efface), rebondit (POUSSE.REBOND, puis sa taille) et quatre
 *     étincelles vertes montent d'elle. Seulement sur l'écran, POUSSE.MAX à la fois ; quand beaucoup poussent
 *     d'un coup (le réveil), leurs éclats s'étalent sur POUSSE.ETALE s.
 *   - Un repas (docs/jeu.md § 16, F20 point 7 : le joueur, fermier.js manger ; un villageois, villageois.js) : pendant
 *     qu'il a les bras en l'air, l'icône du plat au-dessus de sa tête (un élément de la page, comme la bulle « +x » :
 *     l'emoji y prend son dessin) ; quand il les baisse, il s'éclaire de vert clair un instant (une copie de son image,
 *     teinte, qui s'efface) et des étincelles vertes montent de lui (eclatRepas).
 * Rien avec « animations réduites ».
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const { reducedMotion } = F;

  const ECLAT = {
    DUREE: 0.9, ANNEAU: 0.7, RAYON: [1, 8], APLATI: 0.45, POINTS: 28,
    ETINCELLES: 3, MONTE: 6, DEPART: 0.2, VIE: 0.6,
    // l'anneau (vert clair, un point sur trois blanc), les étincelles (vert, leur cœur plus clair)
    VERT_CLAIR: 0xd2ffaa, BLANC: 0xfffce6, VERT: 0x78dc5a, ALPHA: 0.86,
  };

  const POUSSE = {
    REBOND: 1.2, REBOND_MS: 350, ECLAIRE: 0.55, ECLAIRE_MS: 550, MAX: 12, ETALE: 1.2,
    // les étincelles : leur place autour de la plante (px) et leur départ (s) ; leur hauteur, leur vie
    ETINCELLES: [[-4, 0], [3, 0.1], [-1, 0.2], [5, 0.3]], MONTE: 12, VIE: 0.6, DUREE: 1,
  };

  const REPAS = {
    // ECART : px de carte entre le haut de ses mains levées et le bas du dessin du plat ; DESSUS : sans son image, la
    // hauteur des mains au-dessus des pieds ; CASE : la case d'une icône dans assets/icones.png (scripts/icones)
    BRAS: 1.32, DUREE: 2.4, ECART: 1, DESSUS: 27, CASE: 32, ECLAIRE: 0.45, ECLAIRE_MS: 650,
    // les étincelles : leur place autour de lui (px) et leur départ (s, après les bras baissés) ; leur hauteur, leur vie
    ETINCELLES: [[-6, 0], [5, 0.08], [-2, 0.16], [7, 0.24], [-7, 0.32]], MONTE: 14, VIE: 0.7,
  };

  F.partie({

    // F20 : `cible` mange ({ pos() : ses pieds ou null, image() : son image ou null }) : l'icône `icone` au-dessus de
    // sa tête le temps des bras en l'air (REPAS.BRAS), puis la surbrillance et les étincelles.
    eclatRepas(cible, icone) {
      if (reducedMotion() || !cible) return;
      const L = this.eclats || (this.eclats = []);
      let el = null;
      if (icone && this.ctx.labelLayer) {
        el = document.createElement('div');
        el.className = 'stage-repas';
        el.setAttribute('aria-hidden', 'true');
        el.textContent = icone;
        this.ctx.labelLayer.appendChild(el);
      }
      L.push({ repas: true, cible, t: 0, el, baisse: false, haut: null, x: 0, y: 0 });
    },

    // Le haut du dessin de l'image `img` (sa première rangée non transparente), en px de carte ; null sans dessin.
    // (gardé par image de planche : le geste n'en montre que quelques-unes)
    hautDuDessin(img) {
      const memo = this.hautsDessins || (this.hautsDessins = new Map()), cle = img.texture.key + '|' + img.frame.name;
      if (!memo.has(cle)) {
        const fr = img.frame;
        let r = null;
        for (let y = 0; y < fr.height && r === null; y++) {
          for (let x = 0; x < fr.width; x++) if (this.textures.getPixelAlpha(x, y, img.texture.key, fr.name) > 0) { r = y; break; }
        }
        memo.set(cle, r);
      }
      const r = memo.get(cle);
      return r === null ? null : img.y - img.displayHeight * img.originY + r * img.scaleY;
    },

    // Le vide sous le dessin de l'icône de l'élément `el` (son <i class="px">, js/ui/pixel-emoji.js), en px de la page :
    // les rangées transparentes du bas de sa case dans assets/icones.png, lues une fois (0 tant que la planche n'est pas lue).
    videSousIcone(el) {
      const i = el.querySelector('.px');
      if (!i) return 0;
      const cs = global.getComputedStyle(i), url = (/url\(["']?([^"')]+)["']?\)/.exec(cs.backgroundImage) || [])[1];
      if (!url) return 0;
      const P = this.planchesIcones || (this.planchesIcones = new Map());
      let p = P.get(url);
      if (!p) {
        p = { ctx: null, vides: new Map() };
        P.set(url, p);
        const im = new global.Image();
        im.onload = () => {
          const cv = document.createElement('canvas');
          cv.width = im.naturalWidth; cv.height = im.naturalHeight;
          p.ctx = cv.getContext('2d', { willReadFrequently: true });
          p.ctx.drawImage(im, 0, 0);
        };
        im.src = url;
      }
      if (!p.ctx) return 0;
      const cx = Number(i.style.getPropertyValue('--px-x')) || 0, cy = Number(i.style.getPropertyValue('--px-y')) || 0, C = REPAS.CASE;
      const cle = cx + ',' + cy;
      if (!p.vides.has(cle)) {
        const d = p.ctx.getImageData(cx * C, cy * C, C, C).data;
        let bas = C - 1;
        while (bas > 0 && ![...Array(C).keys()].some((x) => d[(bas * C + x) * 4 + 3] > 0)) bas--;
        p.vides.set(cle, C - 1 - bas);
      }
      return (p.vides.get(cle) * i.getBoundingClientRect().height) / C;
    },

    // Un repas, à chaque image : l'icône qui suit sa tête, puis (les bras baissés) la surbrillance et les étincelles.
    pasRepas(e, dt) {
      e.t += dt;
      const at = e.cible.pos();
      if (at) { e.x = Math.round(at.x); e.y = Math.round(at.y); }
      if (e.el) {
        if (!at || e.t >= REPAS.BRAS) { e.el.remove(); e.el = null; }
        else {
          // (le bas du dessin du plat à ECART px au-dessus du haut de ses mains, qui suit chaque image du geste)
          const f = this.screenFrame(), img = e.cible.image(), haut = img ? this.hautDuDessin(img) : null;
          const mains = haut !== null ? haut : e.y - REPAS.DESSUS;
          const bas = Math.round((mains - REPAS.ECART - f.top) * f.k + this.videSousIcone(e.el));
          e.el.style.transform = `translate(${Math.round((e.x - f.left) * f.k)}px, ${bas}px) translate(-50%, -100%)`;
        }
      }
      if (e.t < REPAS.BRAS) return true;
      if (!e.baisse) {
        e.baisse = true;
        const img = e.cible.image();
        if (img && img.active && img.visible) {
          const c = this.add.image(img.x, img.y, img.texture.key, img.frame.name).setOrigin(img.originX, img.originY)
            .setFlipX(img.flipX).setScale(img.scaleX, img.scaleY).setDepth(img.depth + 0.01).setAlpha(REPAS.ECLAIRE);
          if (c.setTintMode && global.Phaser && global.Phaser.TintModes) c.setTintMode(global.Phaser.TintModes.FILL);
          c.setTint(ECLAT.VERT_CLAIR);
          this.tweens.add({ targets: c, alpha: 0, duration: REPAS.ECLAIRE_MS, onComplete: () => c.destroy() });
        }
        e.haut = this.add.graphics().setDepth(e.y + 1);
      }
      if (e.t >= REPAS.DUREE) { if (e.haut) e.haut.destroy(); return false; }
      const h = e.haut.clear().setDepth(e.y + 1), E = ECLAT;
      for (const [x0, t0] of REPAS.ETINCELLES) {
        const w = (e.t - REPAS.BRAS - t0) / REPAS.VIE;
        if (w < 0 || w > 1) continue;
        const x = Math.round(e.x + x0 + Math.sin(w * 5 + x0) * 1.2), y = Math.round(e.y - 8 - REPAS.MONTE * w), a = 1 - w;
        h.fillStyle(E.VERT, a);
        h.fillRect(x, y - 1, 1, 1).fillRect(x - 1, y, 1, 1).fillRect(x + 1, y, 1, 1).fillRect(x, y + 1, 1, 1);
        h.fillStyle(E.VERT_CLAIR, a).fillRect(x, y, 1, 1);
      }
      return true;
    },

    // La plante `img` (une image de la planche des cultures, son pied en (x, y)) vient de passer au stade
    // suivant : son éclat, s'il est sur l'écran (étalé quand beaucoup poussent d'un coup).
    eclatPousse(img, x, y) {
      if (reducedMotion() || !img || !img.active) return;
      const v = this.cameras.main.worldView;
      if (x < v.x - 16 || x > v.right + 16 || y < v.y - 8 || y > v.bottom + 40) return;
      const L = this.eclats || (this.eclats = []);
      const n = L.filter((e) => e.pousse).length;
      if (n >= POUSSE.MAX) return;
      L.push({ pousse: true, img, x: Math.round(x), y: Math.round(y), t: -Math.random() * Math.min(POUSSE.ETALE, n * 0.12), lance: false, haut: null, copie: null });
    },

    // Lance l'éclat d'une pousse (son retard passé) : le rebond, la copie éclairée, les étincelles.
    lancePousse(e) {
      e.lance = true;
      const img = e.img;
      if (!img.active) return;
      // (une plante sans image, son emoji, a déjà sa taille par stade : pas de rebond ni de copie)
      if (img.type === 'Image') {
        img.setScale(POUSSE.REBOND);
        this.tweens.add({ targets: img, scale: 1, duration: POUSSE.REBOND_MS, ease: 'Back.out' });
        const c = this.add.image(img.x, img.y, img.texture.key, img.frame.name).setOrigin(img.originX, img.originY)
          .setDepth(img.depth + 0.01).setAlpha(POUSSE.ECLAIRE).setScale(POUSSE.REBOND);
        // (toute la copie de la couleur vert clair : la teinte « pleine », comme le voile des amis, amis.js)
        if (c.setTintMode && global.Phaser && global.Phaser.TintModes) c.setTintMode(global.Phaser.TintModes.FILL);
        c.setTint(ECLAT.VERT_CLAIR);
        this.tweens.add({ targets: c, alpha: 0, scale: 1, duration: POUSSE.ECLAIRE_MS, onComplete: () => c.destroy() });
        e.copie = c;
      }
      e.haut = this.add.graphics().setDepth(e.y + 0.5);
    },

    // Une graine semée en (x, y) (le bas du milieu de sa case) : son éclat.
    eclatSemis(x, y) {
      if (reducedMotion()) return;
      const L = this.eclats || (this.eclats = []);
      const sol = this.add.graphics().setDepth(y - 0.5), haut = this.add.graphics().setDepth(y + 0.5);
      // (les étincelles : leur place, de part et d'autre de la graine, et leur départ)
      const et = Array.from({ length: ECLAT.ETINCELLES }, (_, k) => ({ dx: (k - 1) * 3 + (Math.random() - 0.5) * 2, t0: ECLAT.DEPART + k * 0.08, h: ECLAT.MONTE * (0.8 + Math.random() * 0.4) }));
      L.push({ x: Math.round(x), y: Math.round(y) - 2, t: 0, sol, haut, et });
    },

    // À chaque image : les éclats en cours.
    stepEclats(dt) {
      const L = this.eclats;
      if (!L || !L.length) return;
      const E = ECLAT;
      for (let i = L.length - 1; i >= 0; i--) {
        const e = L[i];
        if (e.repas) {
          if (!this.pasRepas(e, dt)) L.splice(i, 1);
          continue;
        }
        e.t += dt;
        if (e.pousse) {
          // une pousse : son retard, puis ses étincelles qui montent de la plante
          if (e.t < 0) continue;
          if (!e.lance) this.lancePousse(e);
          if (e.t >= POUSSE.DUREE || !e.haut) { if (e.haut) e.haut.destroy(); L.splice(i, 1); continue; }
          const h = e.haut.clear();
          for (const [x0, t0] of POUSSE.ETINCELLES) {
            const w = (e.t - t0) / POUSSE.VIE;
            if (w < 0 || w > 1) continue;
            const x = Math.round(e.x + x0 + Math.sin(w * 5 + x0) * 1.2), y = Math.round(e.y - 6 - POUSSE.MONTE * w), a = 1 - w;
            h.fillStyle(E.VERT, a);
            h.fillRect(x, y - 1, 1, 1).fillRect(x - 1, y, 1, 1).fillRect(x + 1, y, 1, 1).fillRect(x, y + 1, 1, 1);
            h.fillStyle(E.VERT_CLAIR, a).fillRect(x, y, 1, 1);
          }
          continue;
        }
        if (e.t >= E.DUREE) { e.sol.destroy(); e.haut.destroy(); L.splice(i, 1); continue; }
        // l'anneau
        const s = e.sol.clear(), u = Math.min(1, e.t / E.ANNEAU);
        if (u < 1) {
          const r = E.RAYON[0] + (E.RAYON[1] - E.RAYON[0]) * u, a = E.ALPHA * (1 - u);
          const vus = new Set();
          for (let k = 0; k < E.POINTS; k++) {
            const ang = (k / E.POINTS) * Math.PI * 2;
            const px = Math.round(Math.cos(ang) * r), py = Math.round(Math.sin(ang) * r * E.APLATI);
            if (vus.has(px + ',' + py)) continue;
            vus.add(px + ',' + py);
            s.fillStyle(k % 3 ? E.VERT_CLAIR : E.BLANC, a).fillRect(e.x + px, e.y + py, 1, 1);
          }
        }
        // les étincelles : une petite croix qui monte et s'éteint
        const h = e.haut.clear();
        for (const p of e.et) {
          const w = (e.t - p.t0) / E.VIE;
          if (w < 0 || w > 1) continue;
          const x = Math.round(e.x + p.dx * 0.6), y = Math.round(e.y - 1 - p.h * w), a = 1 - w;
          h.fillStyle(E.VERT, a);
          h.fillRect(x, y - 1, 1, 1).fillRect(x - 1, y, 1, 1).fillRect(x + 1, y, 1, 1).fillRect(x, y + 1, 1, 1);
          h.fillStyle(E.VERT_CLAIR, a).fillRect(x, y, 1, 1);
        }
      }
    },
  });
})(window);
