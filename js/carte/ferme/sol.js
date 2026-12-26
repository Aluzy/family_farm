/* carte/ferme/sol.js — la scène de la ferme : les textures de secours et le sol de la carte.
 *
 * Les textures (images du pack, dessins de secours, découpes), le sol cuit par régions (toutes
 * les couches de tuiles de la carte, une image par région de CarteKit.REGION.tuiles tuiles de
 * côté, créée autour de la vue : syncRegions), la terre labourée, la grille de la houe, les
 * tuiles animées (l'eau) et la réparation du fond quand le navigateur l'a vidé.
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T, MAP, ZONE_TILES, ZONE_OBJECTS } = F.C;
  const REGION = K.REGION;
  const FOND = '#6a8157';            // le vert de l'herbe, sous les tuiles
  // dans la planche de la carte (js/engine/planche.js BLOCS) : l'eau (colonne, rangée, largeur, hauteur en tuiles), la
  // première rangée de l'herbe (ses trois verts)
  const EAU_PLANCHE = [32, 45, 16, 16], HERBE_RANGEE = 45;
  // Le sol d'une région se peint par morceaux de MORCEAU px de côté (docs/perf.md, le chargement) : ceux
  // sous la vue d'un coup, ceux de la marge MORCEAUX_PAR_IMAGE par image ; chacun avec un anneau de
  // ANNEAU cases autour (ce qui en déborde sur lui).
  const MORCEAU = 256, MORCEAUX_PAR_IMAGE = 2, ANNEAU = 2;
  const MORCEAUX_VERIFIES = 2;       // morceaux du sol vérifiés à chaque filet de sécurité (groundWiped)
  // Le sol peint relu (lireSol : les traces de pas, les touffes au pied des murs) : chaque morceau est relu en
  // entier, une fois, et gardé tant qu'il n'est pas repeint (m.lu) ; LUS morceaux gardés au plus (≈ 256 Ko
  // chacun), les plus anciens oubliés. Sur un téléphone, chaque lecture rapatrie le canevas de la mémoire
  // graphique et coûte des dizaines de ms, quelle que soit sa taille : relire un pixel à chaque pas, ou à
  // chaque touffe refaite, faisait des images de 80 à 100 ms (docs/perf.md).
  const LUS = 24;
  const { reducedMotion } = F;

  F.partie({

    /* ---------- textures ---------- */

    has(key) { return this.textures.exists(key) && !this.missing.has(key); },
    tex(key, fallback) { return this.has(key) ? key : fallback; },

    // Dessins de secours (formes simples) quand une image du pack manque : la carte
    // reste lisible et utilisable, même sans les assets.
    makePlaceholders() {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      const bake = (key, w, h, draw) => { g.clear(); draw(g); g.generateTexture(key, w, h); };
      const shed = (wall, roof, w, h) => (d) => {
        const r = Math.round(h * 0.42);
        d.fillStyle(wall).fillRect(Math.round(w * 0.08), r, Math.round(w * 0.84), h - r);
        d.fillStyle(roof).fillTriangle(0, r + 4, w / 2, 0, w, r + 4);
        d.fillStyle(0x5a3a1a).fillRect(Math.round(w / 2) - 7, h - 30, 14, 30);
      };
      bake('ph_dry', 16, 16, (d) => { d.fillStyle(0x8b5a2b).fillRect(0, 0, 16, 16); d.fillStyle(0x7a4d24).fillRect(0, 5, 16, 2).fillRect(0, 11, 16, 2); });
      // arrosée : la terre sèche, avec une tache sombre en ellipse au pied de la plante (comme
      // assets/soil_wet.png, scripts/carte/terre_arrosee.py)
      bake('ph_wet', 16, 16, (d) => { d.fillStyle(0x8b5a2b).fillRect(0, 0, 16, 16); d.fillStyle(0x7a4d24).fillRect(0, 5, 16, 2).fillRect(0, 11, 16, 2); d.fillStyle(0x4a2e15).fillEllipse(8, 11.8, 13.6, 8.2); });
      bake('ph_maison', 93, 97, shed(0xc9a26b, 0xa8472f, 93, 97));
      bake('ph_etable', 104, 93, shed(0x8a5a34, 0x5a3a1a, 104, 93));
      bake('ph_moulin', 96, 128, shed(0xd8c7a3, 0x6b4423, 96, 128));
      bake('ph_serre', 96, 80, shed(0x9fd3c7, 0x4f8a7a, 96, 80));
      bake('ph_poulailler', 44, 55, shed(0xb07a4a, 0x5c2f40, 44, 55));
      bake('ph_silo', 28, 62, shed(0x9a6040, 0x5e3a4e, 28, 62));
      bake('ph_arbre', 80, 80, (d) => { d.fillStyle(0x6b4423).fillRect(36, 48, 8, 32); d.fillStyle(0x4f8a4a).fillCircle(40, 32, 28); });
      g.destroy();
    },

    // Découpes : crops.png, une image « culture:phase » par case (table reçue au montage : data/crops.json
    // sprite { r : la rangée de la culture, c : la colonne de chaque phase, l × h : la taille d'une case ;
    // scripts/carte/planche_cultures.py).
    defineFrames() {
      if (this.has('crops')) {
        const t = this.textures.get('crops');
        for (const [name, sp] of Object.entries(this.ctx.crops)) {
          sp.c.forEach((col, phase) => t.add(name + ':' + phase, 0, col * sp.l, sp.r * sp.h, sp.l, sp.h));
        }
      }
      // (la haute définition, crops_hd.png, scripts/carte/village_hd.py : les mêmes cases, K fois plus fines,
      // montrées à la taille du jeu, leur cadre « rogné » à l × h)
      if (this.has('crops_hd')) {
        const t = this.textures.get('crops_hd'), K = 4;
        t.source[0].resolution = K;   // (le rendu : la découpe K fois plus grande dessinée sur l × h)
        for (const [name, sp] of Object.entries(this.ctx.crops)) {
          sp.c.forEach((col, phase) => t.add(name + ':' + phase, 0, col * sp.l * K, sp.r * sp.h * K, sp.l * K, sp.h * K).setTrim(sp.l, sp.h, 0, 0, sp.l, sp.h));
        }
      }
    },


    /* ---------- carte Tiled ---------- */

    // La carte et ses rectangles nommés (maison, grange, zone_culture…, la couche d'objets) ; le
    // sol se découpe en régions (makeRegions), dessinées quand la vue en approche (syncRegions).
    bakeGround() {
      const ok = this.cache.tilemap.exists(MAP.key) && !this.missing.has(MAP.key);
      let raw = ok ? this.cache.tilemap.get(MAP.key).data : null;
      // la ferme générée (ctx.carte, js/engine/ferme-generee.js) : à la place de la carte de
      // Tiled, avec ses jeux de tuiles
      if (raw && this.ctx.carte) raw = Object.assign({}, this.ctx.carte, { tilesets: raw.tilesets });
      const valid = !!(raw && raw.width && raw.height && raw.tilewidth && Array.isArray(raw.layers));
      if (valid) {
        this.world = { w: raw.width * raw.tilewidth, h: raw.height * raw.tileheight };
        this.grid.cols = raw.width;
      }
      this.mapRaw = valid ? raw : null;
      if (valid) {
        const named = {};
        for (const layer of raw.layers) {
          if (layer.type === 'objectgroup') for (const o of layer.objects || []) if (o.name) named[o.name] = o;
        }
        Object.assign(this.objects, named);
        // la ferme générée : les rectangles par défaut qu'elle n'a pas (la maison, qui se bâtit)
        // n'y sont pas
        if (this.ctx.carte) for (const k of Object.keys(this.objects)) if (!(k in named)) delete this.objects[k];
        const zone = ZONE_OBJECTS.find((n) => named[n]);
        if (zone) this.objects.zone_culture = named[zone];
        else console.warn('[FarmStage] rectangle ' + ZONE_OBJECTS[0] + ' introuvable dans la carte : zone de culture à sa place par défaut');
        const set = (raw.tilesets || []).find((t) => t.image && String(t.image).split('/').pop() === MAP.image);
        if (!set) console.warn('[FarmStage] jeu de tuiles ' + MAP.image + ' introuvable dans la carte (est-il intégré ?)');
      }
      this.findOccluders();                 // les arbres et les buissons : des images à part (voir plus bas)
      this.findRocks();                     // les rochers aussi (la pioche les casse)
      this.zoneOver = this.zoneGround();   // version 1.9 : les anciennes zones commencent en herbe
      this.dirt = new Set();                // version 1.15 : tuiles labourées de la carte
      this.bacs = new Set();                // celles de la Serre, des bacs (drawZoneDirt)
      this.zoneKey = '';
      this.makeRegions();
      this.makeOccluders();
      this.makeRocks();
      this.makeTallGrass();
    },

    /* ---------- le sol, par régions ---------- */

    // Le jeu de tuiles de la carte (celui dont l'image est la planche chargée, intégré dans le
    // JSON) et son image, ou null.
    planche() {
      const raw = this.mapRaw;
      if (!raw || !this.has(MAP.tiles)) return null;
      const set = (raw.tilesets || []).find((t) => t.image && String(t.image).split('/').pop() === MAP.image);
      return set ? { set, img: this.textures.get(MAP.tiles).getSourceImage() } : null;
    },

    // Les régions du sol (CarteKit.REGION) : chacune ses cases (bord compris : elle déborde d'une
    // tuile sur ses voisines), son rectangle en px ; son canevas et son image seulement quand elle
    // est près de la vue. this.regions : clé « rx,ry » -> région.
    makeRegions() {
      for (const r of (this.regions || new Map()).values()) this.dropRegion(r);
      // une région du monde qui arrive du Worker : ses cases hors de la ferme repeintes, si elle
      // est dessinée (sinon, elle le sera à jour en approchant de la vue)
      if (this.ctx.monde && !this.mondeAbonne) {
        this.mondeAbonne = true;
        this.ctx.monde.quandRegion((cle, info) => {
          const r = this.regions && this.regions.get(cle);
          // (l'île de 300 × 300 : des cases dont le sol n'a pas changé, docs/jeu.md : ces cases et leurs voisines
          // repeintes (les petites plantes y sont peintes), les blocs de végétation qui les portent refaits ; rien d'autre)
          if (info && info.cases) {
            if (!r || !r.tex) return;
            const W = this.grid.cols, cells = new Set();
            for (const i of info.cases) {
              const c = i % W, y = (i / W) | 0;
              for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (c + dx >= r.c0 && c + dx < r.c1 && y + dy >= r.r0 && y + dy < r.r1) cells.add((y + dy) * W + c + dx);
            }
            if (cells.size) this.paintRegion(r, null, [...cells].sort((a, b) => a - b));
            this.vegetationCases(r, info.cases);
            return;
          }
          if (r && r.tex) { this.paintRegion(r, null, this.regionParts(r).monde); this.eauMondeRegion(r); this.eauMondeCle = null; if (r.vegBlocs) this.dropVegetation(r); this.vegetationRegion(r); }
          // (le flanc des falaises lit les cases voisines : ceux des régions d'à côté, refaits)
          if (r) {
            for (const v of this.regions.values()) {
              if (v.tex && Math.abs(v.rx - r.rx) <= 1 && Math.abs(v.ry - r.ry) <= 1 && (v === r || v.falaises)) { this.dropFalaises(v); this.falaisesRegion(v); }
            }
          }
        });
      }
      this.regions = new Map();
      this.regionsKey = '';
      const W = Math.ceil(this.world.w / T), H = Math.ceil(this.world.h / T), N = REGION.tuiles, B = REGION.bord;
      for (let ry = 0; ry * N < H; ry++) {
        for (let rx = 0; rx * N < W; rx++) {
          const c0 = Math.max(0, rx * N - B), r0 = Math.max(0, ry * N - B);
          const c1 = Math.min(W, (rx + 1) * N + B), r1 = Math.min(H, (ry + 1) * N + B);
          this.regions.set(rx + ',' + ry, { rx, ry, c0, r0, c1, r1, x: c0 * T, y: r0 * T, w: (c1 - c0) * T, h: (r1 - r0) * T, cells: null, tex: null, img: null });
        }
      }
    },

    // La région où est le personnage : quand il change de région, la page le sait (pont
    // `region`, avec sa case : js/ui/stage.js en fait une région vue du moteur, state.monde.vues).
    // Une comparaison par image.
    stepRegionPerso() {
      const t = this.persoCase ? this.persoCase() : -1;
      if (t < 0) return;
      // (sa case, pour le moteur : rien ne repousse sous lui, js/engine/monde-recolte.js)
      if (t !== this.iciCase) { this.iciCase = t; if (this.ctx.bridge && this.ctx.bridge.ici) this.ctx.bridge.ici(t); }
      const W = this.grid.cols, N = REGION.tuiles;
      const cle = Math.floor((t % W) / N) + ',' + Math.floor(Math.floor(t / W) / N);
      if (cle === this.regionPerso) return;
      this.regionPerso = cle;
      if (this.ctx.bridge && this.ctx.bridge.region) this.ctx.bridge.region(t);
    },

    // Ses cases (dans l'ordre de la carte), calculées une fois.
    regionCells(r) {
      if (r.cells) return r.cells;
      const W = this.grid.cols, out = [];
      for (let y = r.r0; y < r.r1; y++) for (let x = r.c0; x < r.c1; x++) out.push(y * W + x);
      r.cells = out;
      return out;
    },

    // Les régions près de la vue : créées et dessinées ; loin : retirées (leur canevas avec).
    // Revu quand la vue change de case de REGION.pres px.
    syncRegions(force) {
      if (!this.regions) return;
      // (la vue d'après la caméra elle-même : son worldView n'est mis à jour qu'au rendu)
      const c = this.cameras.main, vw = c.width / c.zoom, vh = c.height / c.zoom;
      const mx = c.scrollX + c.width * c.originX, my = c.scrollY + c.height * c.originY;
      const v = { x: mx - vw / 2, y: my - vh / 2, right: mx + vw / 2, bottom: my + vh / 2 }, P = REGION.pres;
      const cle = Math.floor(v.x / P) + ',' + Math.floor(v.y / P) + ',' + Math.ceil(v.right / P) + ',' + Math.ceil(v.bottom / P);
      if (!force && cle === this.regionsKey) return;
      this.regionsKey = cle;
      const loin = (r, m) => r.x > v.right + m || r.x + r.w < v.x - m || r.y > v.bottom + m || r.y + r.h < v.y - m;
      for (const r of this.regions.values()) {
        if (!r.tex && !loin(r, REGION.pres)) this.showRegion(r);
        else if (r.tex && loin(r, REGION.loin)) this.dropRegion(r);
      }
      // Le sol d'une région se peint par morceaux (MORCEAU px de côté : une région en fait 1 056, la
      // vue d'un téléphone n'en couvre qu'un coin ; docs/perf.md) : ceux sous la vue tout de suite, ceux
      // de la marge (REGION.pres) MORCEAUX_PAR_IMAGE par image ; tant qu'il en reste, revu à l'image
      // suivante.
      let budget = MORCEAUX_PAR_IMAGE, reste = false;
      for (const r of this.regions.values()) {
        if (!r.tex) continue;
        for (const m of r.morceaux) {
          if (m.tex) continue;
          if (!loin(m, 0)) this.showMorceau(r, m);
          else if (!loin(m, REGION.pres)) { if (budget > 0) { budget -= 1; this.showMorceau(r, m); } else reste = true; }
        }
      }
      if (reste) this.regionsKey = '';
    },

    // Une région montrée : `r.tex` vaut true (les autres parties de la scène le lisent : la région est
    // là) ; son sol, en morceaux (r.morceaux), se peint près de la vue (syncRegions, showMorceau).
    showRegion(r) {
      r.tex = true;
      r.morceaux = [];
      for (let y = r.y; y < r.y + r.h; y += MORCEAU) {
        for (let x = r.x; x < r.x + r.w; x += MORCEAU) {
          const w = Math.min(MORCEAU, r.x + r.w - x), h = Math.min(MORCEAU, r.y + r.h - y);
          r.morceaux.push({ x, y, w, h, c0: x / T, r0: y / T, c1: (x + w) / T, r1: (y + h) / T, cells: null, tex: null, img: null });
        }
      }
      this.showRegionObjs(r);              // ses arbres, ses barrières, ses rochers (decor.js)
      this.eauMondeRegion(r);              // ses blocs d'eau (eau-monde.js)
      this.vegetationRegion(r);            // ses arbres, ses buissons (vegetation.js)
      this.falaisesRegion(r);              // le flanc de ses falaises (falaises.js)
    },

    dropRegion(r) {
      this.dropFalaises(r);
      this.dropEauMonde(r);
      this.dropVegetation(r);
      this.dropRegionObjs(r);
      for (const m of r.morceaux || []) this.dropMorceau(m);
      r.morceaux = null;
      r.img = r.tex = null;
    },

    // Un morceau du sol d'une région : son canevas, son image, peints.
    showMorceau(r, m) {
      // (une clé neuve à chaque fois, comme les toits des hameaux : une texture retirée puis refaite sous
      // la même clé, d'un grand saut de la vue à l'autre, peut encore être lue par le rendu de l'image
      // en cours — fiche 9a)
      this.solN = (this.solN || 0) + 1;
      const key = 'sol_' + r.rx + '_' + r.ry + '_' + this.solN;
      // (un pixel de plus à droite et en bas, peint comme le morceau voisin (l'anneau de ses cases) : les deux
      // images se chevauchent d'un pixel de carte. Bord à bord, au zoom non entier d'un téléphone, le calcul de
      // la carte graphique laissait parfois une fente d'un pixel d'écran entre elles, une ligne claire ou
      // sombre à travers toute la vue. Au bord de la région, rien : la région voisine la recouvre d'une case.)
      const ew = m.x + m.w < r.x + r.w ? 1 : 0, eh = m.y + m.h < r.y + r.h ? 1 : 0;
      m.tex = this.textures.createCanvas(key, m.w + ew, m.h + eh);
      m.img = this.add.image(m.x, m.y, key).setOrigin(0).setDepth(0);
      // (canevas rendu vide par le navigateur : on le redessine)
      const c = m.tex.getSourceImage();
      if (c && c.addEventListener) c.addEventListener('contextrestored', () => { if (m.tex) this.paintMorceau(r, m); });
      this.paintMorceau(r, m);
    },

    dropMorceau(m) {
      if (m.img) m.img.destroy();
      if (m.tex) this.textures.remove(m.tex.key);
      m.img = m.tex = m.lu = null;
    },

    // Les cases d'un morceau et l'anneau de ANNEAU cases autour (dans la région) : ce qui déborde d'une
    // case voisine sur le morceau (une petite plante, le bord d'une terre labourée) y est peint aussi,
    // comme sur un canevas de toute la région. Dans l'ordre de la carte ; faites une fois.
    morceauCells(r, m) {
      if (m.cells) return m.cells;
      const W = this.grid.cols, out = [];
      const ca = Math.max(r.c0, m.c0 - ANNEAU), cb = Math.min(r.c1, m.c1 + ANNEAU), ra = Math.max(r.r0, m.r0 - ANNEAU), rb = Math.min(r.r1, m.r1 + ANNEAU);
      for (let y = ra; y < rb; y++) for (let x = ca; x < cb; x++) out.push(y * W + x);
      m.cells = out;
      return out;
    },
    // La case `i` touche-t-elle le morceau (lui ou son anneau) ?
    dansMorceau(m, i) {
      const W = this.grid.cols, c = i % W, y = (i / W) | 0;
      return c >= m.c0 - ANNEAU && c < m.c1 + ANNEAU && y >= m.r0 - ANNEAU && y < m.r1 + ANNEAU;
    },

    // Peint un morceau en entier (son fond, puis ses cases et leur anneau).
    paintMorceau(r, m) {
      this.peindreSol(r, m.tex.getContext(), m.x, m.y, this.morceauCells(r, m), true);
      m.tex.refresh();
      m.lu = null;                                    // (repeint : à relire)
      this.solPeint = (this.solPeint || 0) + 1;       // (les touffes d'herbe en lisent les couleurs : herbes.js)
      (this.solSale || (this.solSale = [])).push(m);  // (ce morceau-ci : seules les touffes qui le lisent sont refaites)
    },

    // Le sol peint sur ce rectangle (px de carte), lu dans les morceaux peints qui le couvrent (un
    // ImageData), ou null s'il n'est pas entièrement peint.
    lireSol(x, y, w, h) {
      const morceaux = [];
      let aire = 0;
      for (const r of (this.regions || new Map()).values()) {
        if (!r.tex) continue;
        for (const m of r.morceaux) {
          if (!m.tex || m.x >= x + w || m.x + m.w <= x || m.y >= y + h || m.y + m.h <= y) continue;
          morceaux.push(m);
          aire += (Math.min(x + w, m.x + m.w) - Math.max(x, m.x)) * (Math.min(y + h, m.y + m.h) - Math.max(y, m.y));
        }
      }
      // (les bords des régions se recouvrent d'une tuile : la même peinture, l'aire comptée deux fois)
      if (!morceaux.length || aire < w * h) return null;
      // (recopié depuis les morceaux relus : le rectangle, dans l'ordre des morceaux, comme le faisait drawImage)
      const out = new Uint8ClampedArray(w * h * 4);
      for (const m of morceaux) {
        const lu = this.morceauLu(m);
        if (!lu) return null;
        const xa = Math.max(x, m.x), xb = Math.min(x + w, m.x + m.w), ya = Math.max(y, m.y), yb = Math.min(y + h, m.y + m.h);
        for (let yy = ya; yy < yb; yy++) {
          const de = ((yy - m.y) * m.w + (xa - m.x)) * 4;
          out.set(lu.subarray(de, de + (xb - xa) * 4), ((yy - y) * w + (xa - x)) * 4);
        }
      }
      return { data: out, width: w, height: h };
    },

    // Les pixels du morceau `m` (Uint8ClampedArray), relus une fois tant qu'il n'est pas repeint (LUS).
    morceauLu(m) {
      if (m.lu) return m.lu;
      let d;
      try { d = m.tex.getContext().getImageData(0, 0, m.w, m.h).data; } catch (e) { return null; }
      return this.garderLu(m, d);
    },
    garderLu(m, d) {
      const L = this.morceauxLus || (this.morceauxLus = []);
      const k = L.indexOf(m);
      if (k >= 0) L.splice(k, 1);
      L.push(m);
      while (L.length > LUS) { const v = L.shift(); if (v !== m) v.lu = null; }
      m.lu = d;
      return d;
    },

    // La part de la vue entièrement dessinée, de 0 à 1 (l'écran de chargement, jeu.html : il
    // s'efface à 1) : les régions sous la caméra montrées, et, dans le grand monde, leur sol hors
    // de la ferme arrivé du Web Worker (avant, un sol provisoire d'une couleur unie : quandRegion).
    vueDessinee() {
      if (!this.regions) return 0;
      const c = this.cameras.main, vw = c.width / c.zoom, vh = c.height / c.zoom;
      const mx = c.scrollX + c.width * c.originX, my = c.scrollY + c.height * c.originY;
      const x0 = mx - vw / 2, y0 = my - vh / 2, x1 = mx + vw / 2, y1 = my + vh / 2;
      const M = this.ctx.monde;
      let n = 0, prets = 0;
      for (const r of this.regions.values()) {
        if (r.x > x1 || r.x + r.w < x0 || r.y > y1 || r.y + r.h < y0) continue;
        n += 1;
        const peinte = r.tex && r.morceaux.every((m) => m.tex || m.x > x1 || m.x + m.w < x0 || m.y > y1 || m.y + m.h < y0);
        if (peinte && (!M || !this.regionParts(r).monde.length || M.region(r.rx, r.ry))) prets += 1;
      }
      return n ? prets / n : 1;
    },

    // Les régions dessinées en ce moment.
    shownRegions() {
      return [...(this.regions || new Map()).values()].filter((r) => r.tex);
    },

    // Dessine une région (toutes les couches de tuiles de ses cases, sur un fond uni) dans `ctx0` (un
    // canevas de toute la région : la teinte de l'herbe haute, decor.js) ; sans `ctx0`, dans ses morceaux
    // peints (ceux qui touchent les cases). `only`, seulement ces cases-là (repeinture partielle).
    paintRegion(r, ctx0, only) {
      if (ctx0) { this.peindreSol(r, ctx0, r.x, r.y, only, false); return; }
      for (const m of r.morceaux || []) {
        if (!m.tex) continue;
        if (!only) { this.paintMorceau(r, m); continue; }
        const cells = only.filter((i) => this.dansMorceau(m, i));
        if (!cells.length) continue;
        this.peindreSol(r, m.tex.getContext(), m.x, m.y, cells, false);
        m.tex.refresh();
        m.lu = null;
        this.solPeint = (this.solPeint || 0) + 1;
        (this.solSale || (this.solSale = [])).push(m);
      }
      if (only) this.falaisesRepeintes(r, only);   // (le flanc des falaises qui les touche : falaises.js)
    },

    // Le dessin du sol de la région `r` dans `ctx`, dont le coin haut-gauche est (ox, oy) en px de carte :
    // ses cases `only` (toutes sans elles), sur le fond (tout le canevas avec `fondEntier`, sinon
    // seulement sous les cases dessinées).
    peindreSol(r, ctx, ox, oy, only, fondEntier) {
      const raw = this.mapRaw, P = this.planche();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.fillStyle = FOND;
      if (fondEntier) ctx.fillRect(ox, oy, ctx.canvas.width, ctx.canvas.height);
      else if (!only) ctx.fillRect(r.x, r.y, r.w, r.h);
      else for (const i of only) ctx.fillRect((i % raw.width) * raw.tilewidth, Math.floor(i / raw.width) * raw.tileheight, raw.tilewidth, raw.tileheight);
      let cells = only || this.regionCells(r);
      // le grand monde : ses cases hors de la ferme ont leur sol (paintMonde), les couches de la
      // carte n'ont rien pour elles
      if (this.ctx.monde && raw) {
        const parts = this.regionParts(r);
        const monde = only ? only.filter((i) => !parts.dansFerme(i)) : parts.monde;
        this.paintMonde(ctx, r, monde, P);
        // (l'île de 300 × 300, docs/jeu.md : toute l'île est la ferme, dessinée comme le monde ; la terre labourée
        // et ses bordures sur l'herbe voisine y sont peintes ici, comme sur la carte de la ferme d'avant)
        if (this.ctx.monde.ile300 && monde.length) this.drawZoneDirt(ctx, raw, monde);
        cells = only ? only.filter((i) => parts.dansFerme(i)) : parts.ferme;
      }
      if (raw && P && cells.length) {
        for (const layer of raw.layers) {
          if (layer.type === 'tilelayer' && layer.visible !== false && Array.isArray(layer.data)) this.drawLayer(ctx, raw, layer, P.set, P.img, cells);
        }
        this.peintGravier(ctx, cells, null);   // (les gravillons, les creux du chemin : gravier.js)
      }
      ctx.restore();
    },

    // Les chemins posés (this.pathCells, syncPaths) sur le sol du grand monde, l'île : un coin est du chemin si une des
    // quatre cases qui le touchent en est un ; la tuile du « chemin posé sur un autre sol » de la planche des sols
    // (assets/sols_monde.png, js/engine/monde-sol.js cheminSur) d'après ses quatre coins. Le chemin déborde ainsi d'une
    // demi-case sur ses voisines, son bord suivant la courbe, comme les chemins de l'île.
    cheminPoseMasque(i) {
      const W = this.grid.cols, P = this.pathCells;
      if (!P || !P.size) return 0;
      const c = i % W, y = (i / W) | 0;
      const coin = (x, yy) => P.has((yy - 1) * W + x - 1) || P.has((yy - 1) * W + x) || P.has(yy * W + x - 1) || P.has(yy * W + x);
      return (coin(c, y) ? 8 : 0) | (coin(c + 1, y) ? 4 : 0) | (coin(c, y + 1) ? 2 : 0) | (coin(c + 1, y + 1) ? 1 : 0);
    },
    peintCheminsPoses(ctx, cells, S, sols) {
      const W = this.grid.cols, RS = 1 + S.BORDS + S.RIVES, NS = S.sols.length;
      for (const i of cells) {
        const m = this.cheminPoseMasque(i);
        if (!m) continue;
        const n = (RS * NS + (((i * 2654435761) >>> 24) % S.CHEMINS)) * 16 + m;
        ctx.drawImage(sols, (n % S.colonnes) * T, ((n / S.colonnes) | 0) * T, T, T, (i % W) * T, ((i / W) | 0) * T, T, T);
      }
    },

    // Les cases d'une région, de la ferme d'un côté, du monde autour de l'autre (dans l'ordre de la
    // carte), et dansFerme(case) : faits une fois par région.
    regionParts(r) {
      if (r.parts) return r.parts;
      const F = this.ctx.monde.ferme, W = this.grid.cols;
      const dansFerme = (i) => { const c = i % W, y = (i / W) | 0; return c >= F.X && y >= F.Y && c < F.X + F.LARGEUR && y < F.Y + F.HAUTEUR; };
      const ferme = [], monde = [];
      for (const i of this.regionCells(r)) (dansFerme(i) ? ferme : monde).push(i);
      r.parts = { ferme, monde, dansFerme };
      return r.parts;
    },

    // Le sol du grand monde sur ces cases (hors de la ferme) : les tuiles de la région, faites dans
    // le Web Worker (js/ui/monde-sol.js, js/engine/monde-sol.js : solDeRegion) ; un nombre sous
    // tuiles.DECALAGE est une tuile de la planche de la carte, au-delà une de assets/sols_monde.png.
    // Tant que la région n'est pas faite (elle est alors demandée), un sol provisoire : la couleur
    // unie de son biome, par blocs (l'aperçu du Worker), ou le vert de l'herbe. Elle sera repeinte
    // à son arrivée (quandRegion, makeRegions).
    paintMonde(ctx, r, cells, P) {
      if (!cells.length) return;
      const M = this.ctx.monde, reg = M.region(r.rx, r.ry), W = this.grid.cols;
      if (!reg || !P) {
        const a = M.apercu();
        if (!a) return;
        const { pas, l, biomes } = a.apercu;
        let style = null;
        for (const i of cells) {
          const c = i % W, y = (i / W) | 0, f = a.couleurs[biomes[((y / pas) | 0) * l + ((c / pas) | 0)]];
          if (f !== style) { ctx.fillStyle = f; style = f; }
          ctx.fillRect(c * T, y * T, T, T);
        }
        return;
      }
      const S = M.tuiles, D = S.DECALAGE, K = S.COUCHES, couches = reg.couches;
      const set = P.set, img = P.img, cols = set.columns || Math.floor(img.width / T);
      const sols = this.has('sols_monde') ? this.textures.get('sols_monde').getSourceImage() : null;
      // (quelques cases repeintes : une petite pièce prise, recolte-monde.js ; le dessin s'y borne,
      // celui des petites pièces voisines qui y débordent compris)
      const partie = cells.length !== this.regionParts(r).monde.length;
      if (partie) {
        ctx.save();
        ctx.beginPath();
        for (const i of cells) ctx.rect((i % W) * T, ((i / W) | 0) * T, T, T);
        ctx.clip();
      }
      // (la frontière de deux sols, sur l'île : au pixel, peintLisieres ; l'eau et ses rives gardent leurs tuiles)
      const lisieres = sols && M.lisieres ? [] : null;
      for (const i of cells) {
        const c = i % W, y = (i / W) | 0, x = c - reg.x0, yy = y - reg.y0;
        if (x < 0 || yy < 0 || x >= reg.l || yy >= reg.h) continue;
        const o = (yy * reg.l + x) * K, dx = c * T, dy = y * T;
        if (lisieres && this.solSansEau(couches[o], D, set) && M.lisieres.est(reg, x, yy)) { lisieres.push(x, yy); continue; }
        for (let k = 0; k < K; k++) {
          const v = couches[o + k];
          if (!v) break;
          if (v >= D) {
            if (!sols) continue;
            const n = v - D;
            ctx.drawImage(sols, (n % S.colonnes) * T, ((n / S.colonnes) | 0) * T, T, T, dx, dy, T, T);
          } else {
            const n = v - set.firstgid;
            ctx.drawImage(img, (n % cols) * T, ((n / cols) | 0) * T, T, T, dx, dy, T, T);
          }
        }
      }
      if (lisieres && lisieres.length) this.peintLisieres(ctx, reg, lisieres, S, sols, set, img);
      // (les chemins posés : sur l'île, pas de tuiles de la carte d'avant, syncPaths ; ceux de la planche des sols)
      if (sols && this.pathCells && this.pathCells.size) this.peintCheminsPoses(ctx, cells, S, sols);
      // (les pavés et les trottoirs du village : pavage.js)
      if (this.paveGenres && this.paveGenres.size) this.peintPaves(ctx, cells);
      // le décor de ses chemins (gravier.js), puis ses petites plantes, sur le sol (vegetation.js) : toutes, ou
      // celles des cases repeintes
      this.peintGravier(ctx, cells, reg);
      this.peintVegetation(ctx, reg, partie ? new Set(cells) : null);
      if (partie) ctx.restore();
    },

    // La première couche d'une case du monde est-elle autre chose que de l'eau (planche.js, bloc « eau ») ?
    solSansEau(v, D, set) {
      if (v >= D) return true;
      const n = v - set.firstgid, col = n % set.columns, rg = (n / set.columns) | 0, [c, r, l, h] = EAU_PLANCHE;
      return !(col >= c && col < c + l && rg >= r && rg < r + h);
    },

    // Les pixels des tuiles pleines de chaque sol, lus une fois dans les planches (peintLisieres).
    tuilesDesSols(S, sols, set, img) {
      const G = this.solsLus;
      if (G && G.sols === sols && G.img === img) return G.tuile;
      const lire = (source, sy, h) => {
        const cv = global.document.createElement('canvas');
        cv.width = 16 * T; cv.height = h;
        const c = cv.getContext('2d', { willReadFrequently: true });
        c.drawImage(source, 0, sy, 16 * T, h, 0, 0, 16 * T, h);
        return c.getImageData(0, 0, 16 * T, h).data;
      };
      const l = 16 * T, RS = 1 + S.BORDS + S.RIVES;
      const herbe = lire(img, HERBE_RANGEE * T, 3 * T), autres = lire(sols, 0, RS * S.sols.length * T);
      const tuile = (code, r) => {
        // (les verts : seize variantes ; les autres sols : les douze courantes, une avec un détail une fois sur six)
        const v = code < 3 || r % 100 >= 84 ? (code < 3 ? r % 16 : 12 + ((r >>> 12) % 4)) : (r >>> 8) % 12;
        return { px: code < 3 ? herbe : autres, l, o: ((code < 3 ? code : (code - 3) * RS) * T * l + v * T) * 4 };
      };
      this.solsLus = { sols, img, tuile };
      return tuile;
    },

    // Les cases de lisière (`cases` : x, y dans la région, l'une après l'autre), calculées au pixel dans un canevas à part
    // (js/engine/ile/lisieres.js), puis posées d'un coup.
    peintLisieres(ctx, reg, cases, S, sols, set, img) {
      const tuile = this.tuilesDesSols(S, sols, set, img), L = this.ctx.monde.lisieres;
      let x0 = Infinity, y0 = Infinity, x1 = 0, y1 = 0;
      for (let k = 0; k < cases.length; k += 2) {
        x0 = Math.min(x0, cases[k]); x1 = Math.max(x1, cases[k] + 1);
        y0 = Math.min(y0, cases[k + 1]); y1 = Math.max(y1, cases[k + 1] + 1);
      }
      const cv = this.lisieresCv || (this.lisieresCv = global.document.createElement('canvas'));
      const w = (x1 - x0) * T, h = (y1 - y0) * T;
      cv.width = w; cv.height = h;
      const c = cv.getContext('2d'), d = c.createImageData(w, h);
      for (let k = 0; k < cases.length; k += 2) L.peindre(reg, cases[k], cases[k + 1], tuile, d.data, w, (cases[k] - x0) * T, (cases[k + 1] - y0) * T);
      c.putImageData(d, 0, 0);
      ctx.drawImage(cv, (reg.x0 + x0) * T, (reg.y0 + y0) * T);
      cv.width = cv.height = 1;   // (sa mémoire rendue)
    },

    // Le sol repeint partout (au démarrage, quand le navigateur a vidé les images) : les régions
    // dessinées et les étendues d'eau animées.
    paintGround() {
      for (const r of this.shownRegions()) this.paintRegion(r);
      for (const a of this.animAreas || []) this.paintAnimArea(a);
    },

    // Le fond a-t-il été vidé ? Chaque région est entièrement opaque quand elle est dessinée :
    // un point transparent veut dire que le navigateur a jeté son contenu (page restée en
    // arrière-plan sur un téléphone, mémoire graphique reprise).
    // Lire un point d'un canevas coûte cher sur un téléphone (le navigateur le rapatrie de la mémoire
    // graphique : ≈ 250 ms pour les trois points de chacun des ≈ 30 morceaux d'une grande vue) : avec
    // `few` (le filet de sécurité, toutes les GROUND_CHECK_MS), seuls MORCEAUX_VERIFIES morceaux, à tour
    // de rôle ; au retour de la page au premier plan (watchGround), tous.
    groundWiped(few) {
      const tous = [];
      for (const r of this.shownRegions()) for (const m of r.morceaux) if (m.tex) tous.push(m);
      let liste = tous;
      if (few && tous.length > MORCEAUX_VERIFIES) {
        const k = (this.groundTour || 0) % tous.length;
        this.groundTour = k + MORCEAUX_VERIFIES;
        liste = tous.slice(k, k + MORCEAUX_VERIFIES).concat(tous.slice(0, Math.max(0, k + MORCEAUX_VERIFIES - tous.length)));
      }
      return liste.some((m) => {
        try {
          const ctx = m.tex.getContext();
          if (ctx.isContextLost && ctx.isContextLost()) return false;   // pas encore rendu : on réessaiera
          // (une seule lecture du morceau entier, au lieu d'une par point : sur un téléphone, chacune rapatrie
          // le canevas ; et ce qu'elle lit sert de copie à lireSol, s'il n'est pas vidé)
          const d = ctx.getImageData(0, 0, m.w, m.h).data;
          const vide = [[0, 0], [m.w >> 1, m.h >> 1], [m.w - 1, m.h - 1]].some((p) => d[(p[1] * m.w + p[0]) * 4 + 3] === 0);
          if (!vide) this.garderLu(m, d);
          return vide;
        } catch (e) {
          return false;
        }
      });
    },

    // Redessine le fond s'il a été vidé (ou d'office avec `force`). Sans cela, au retour
    // d'une absence, la carte n'affichait plus qu'un vert uni sous les bâtiments. Les arbres,
    // les barrières et les rochers (leurs canevas) aussi : sinon il ne restait que leurs
    // ombres. Et les images de la vie d'ambiance (bêtes, nuages, feuilles).
    repairGround(force, few) {
      if (!this.regions) return false;
      if (!force && !this.groundWiped(few) && !this.spritesWiped(few)) return false;
      this.paintGround();
      this.paintSprites();
      if (this.ambient && this.ambient.repaint) this.ambient.repaint();
      return true;
    },

    // Contexte WebGL rendu : Phaser recrée ses textures, puis on renvoie le fond (les canevas
    // des régions rendus vides par le navigateur : showRegion).
    watchGround() {
      const R = this.game.renderer;
      const E = global.Phaser.Renderer && global.Phaser.Renderer.Events;
      if (R && R.on) R.on((E && E.RESTORE_WEBGL) || 'restorewebgl', () => this.repairGround(true));
      this.groundCheckAt = 0;
      // (la page revient au premier plan : c'est là que le navigateur a pu vider les images ; tout est
      // vérifié à l'image suivante)
      if (global.document && global.document.addEventListener) {
        global.document.addEventListener('visibilitychange', () => { if (!global.document.hidden) { this.groundTout = true; this.groundCheckAt = 0; } });
      }
    },

    // Animations de tuiles d'un jeu de tuiles (Tiled les range dans `tiles`) : numéro de
    // tuile dans la planche -> ses images [{ tileid, duration (ms) }].
    // Lue une fois par jeu de tuiles (drawLayer la demande à chaque couche repeinte).
    tileFrames(set) {
      if (!this.tileFramesOf) this.tileFramesOf = new WeakMap();
      if (set && this.tileFramesOf.has(set)) return this.tileFramesOf.get(set);
      const out = new Map();
      for (const t of (set && set.tiles) || []) {
        if (Array.isArray(t.animation) && t.animation.length > 1) out.set(t.id, t.animation);
      }
      if (set) this.tileFramesOf.set(set, out);
      return out;
    },

    // Une tuile animée est dessinée dans le fond avec sa première image, comme dans Tiled
    // à l'arrêt : c'est ce qui reste visible quand les animations sont réduites.
    // Sol des anciennes zones de culture : leur terre d'origine (dans les rectangles et
    // autour, la seule terre du sol de la carte) redevient de l'herbe ; la terre labourée se
    // pose par-dessus (voir drawZoneDirt). Table index -> tuile de sol.
    zoneGround() {
      const raw = this.mapRaw;
      if (!raw) return null;
      const over = new Map();
      const sol = raw.layers.find((l) => l.type === 'tilelayer');
      if (!sol) return over;
      // (dans les régions qui ont quelque chose, CarteKit.casesPleines : la terre est sur la ferme)
      for (const i of K.casesPleines(raw)) if ((sol.data[i] & 0x0fffffff) === ZONE_TILES.terre) over.set(i, ZONE_TILES.herbe);
      return over;
    },

    // Version 1.15 : en mode houe, une grille vert clair transparente sur les tuiles que la
    // houe peut labourer ; rien hors du mode houe (l'image est détruite).
    syncHoeGrid(tiles) {
      const key = tiles ? tiles.join() : '';
      if (key === this.hoeGridKey) return;
      this.hoeGridKey = key;
      if (this.hoeGrid) { this.hoeGrid.destroy(); this.hoeGrid = null; }
      if (!tiles || !tiles.length) return;
      const W = this.grid.cols;
      const g = this.add.graphics().setDepth(1.5);       // sur le sol (et la terre des parcelles)
      g.fillStyle(0xb6f08c, 0.28);
      g.lineStyle(1, 0xd8ffbe, 0.55);
      for (const t of tiles) {
        const x = (t % W) * T, y = Math.floor(t / W) * T;
        g.fillRect(x + 1, y + 1, T - 2, T - 2);
        g.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
      }
      this.hoeGrid = g;
    },

    // Version 1.15 : la terre suit les parcelles (leur tuile), celles de la Serre comprises (sur
    // les cases de sa pièce : des bacs en planches, drawZoneDirt) ; seules les
    // tuiles qui changent, et leurs voisines (leur bordure), sont repeintes.
    syncZoneGround(model) {
      const raw = this.mapRaw;
      if (!raw) return;
      const W = raw.width;
      const serre = new Set(model.serreCases || []);
      const bacs = (model.serre || []).map((p) => p.case).filter((c) => serre.has(c));
      const now = new Set((model.plots || []).map((p) => p.case).filter((c) => typeof c === 'number').concat(bacs));
      const key = [...now].sort((a, b) => a - b).join() + '|' + bacs.sort((a, b) => a - b).join();
      if (key === this.zoneKey) return;
      this.zoneKey = key;
      const changed = [];
      for (const t of now) if (!this.dirt.has(t)) changed.push(t);
      for (const t of this.dirt) if (!now.has(t)) changed.push(t);
      this.dirt = now;
      this.bacs = new Set(bacs);
      const cells = new Set();
      for (const t of changed) {
        const c = t % W, r = Math.floor(t / W);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const cc = c + dc, rr = r + dr;
            if (cc >= 0 && rr >= 0 && cc < W && rr < raw.height) cells.add(rr * W + cc);
          }
        }
      }
      if (cells.size) this.repaintCells(cells);
    },

    // Repeint ces cases (un Set d'index) dans les régions dessinées qui les contiennent (une case
    // du bord est dans deux régions, ou quatre) ; une région qui n'est pas dessinée le sera à
    // jour quand la vue en approchera.
    repaintCells(cells) {
      const raw = this.mapRaw;
      if (!raw || !this.planche()) return;
      const W = raw.width;
      for (const r of this.shownRegions()) {
        const mine = [...cells].filter((i) => { const c = i % W, y = (i / W) | 0; return c >= r.c0 && c < r.c1 && y >= r.r0 && y < r.r1; }).sort((a, b) => a - b);
        if (mine.length) this.paintRegion(r, null, mine);
      }
      for (const a of this.animAreas || []) {           // une étendue d'eau animée touchée
        for (const i of cells) if (a.cells.has(i)) { this.paintAnimArea(a); break; }
      }
    },

    // `only` : seulement ces cases (repeinture partielle : un Set, ou un tableau déjà trié) ; `cur` : l'image du moment des
    // tuiles animées (numéro -> image), sinon leur première ; `arbre` : dessiner aussi les
    // cases des arbres (l'image d'un arbre, voir findOccluders). Sur la carte de la ferme, les
    // cases des zones de culture suivent zoneOver (voir zoneGround).
    drawLayer(ctx, raw, layer, set, img, only, cur, arbre) {
      const tw = raw.tilewidth, th = raw.tileheight;
      const cols = set.columns || Math.floor(img.width / tw);
      const last = set.firstgid + (set.tilecount || cols * Math.floor(img.height / th));
      const anims = this.tileFrames(set);
      const ferme = raw === this.mapRaw;
      const over = ferme && this.zoneOver ? this.zoneOver : null;
      const sol = layer === raw.layers.find((l) => l.type === 'tilelayer');
      if (ferme && layer.name === ZONE_TILES.couche) return;              // l'ancienne bordure des zones
      const dirt = ferme && layer.name === ZONE_TILES.plantes ? this.dirt : null;
      const paths = ferme && this.pathOver && this.pathOver.size ? this.pathOver : null;
      const onPath = dirt && this.pathCells && this.pathCells.size ? this.pathCells : null;
      // les arbres et buissons ont leur image (findOccluders) : pas dans le fond
      const hid = !arbre && ferme && this.occluded ? this.occluded.get(layer) : null;
      ctx.globalAlpha = layer.opacity == null ? 1 : layer.opacity;
      const draw = (orig, i) => {
        if (dirt && dirt.has(i)) return;                                  // les fleurs labourées
        if (onPath && onPath.has(i)) return;                              // et celles d'un chemin posé
        if (hid && hid.has(i)) return;
        let cell = orig;
        if (sol && paths && paths.has(i)) cell = paths.get(i);           // un chemin posé (syncPaths)
        else if (sol && over && over.has(i)) cell = over.get(i);          // le sol des anciennes zones
        else if (ferme && !sol && ZONE_TILES.bordures.has(cell & 0x0fffffff)) return; // leur bordure
        const gid = cell & 0x0fffffff;                   // les bits de poids fort sont des retournements
        if (!gid || gid < set.firstgid || gid >= last) return; // 0 = case vide, ou tuile d'une autre planche
        const a = anims.get(gid - set.firstgid);
        const n = a ? (cur && cur.has(gid - set.firstgid) ? cur.get(gid - set.firstgid) : a[0].tileid) : gid - set.firstgid;
        const sx = (n % cols) * tw, sy = Math.floor(n / cols) * th;
        const dx = (i % layer.width) * tw, dy = Math.floor(i / layer.width) * th;
        const fh = cell & 0x80000000, fv = cell & 0x40000000, fd = cell & 0x20000000;
        if (!fh && !fv && !fd) { ctx.drawImage(img, sx, sy, tw, th, dx, dy, tw, th); return; }
        ctx.save();
        ctx.translate(dx + tw / 2, dy + th / 2);
        if (fh) ctx.scale(-1, 1);
        if (fv) ctx.scale(1, -1);
        if (fd) { ctx.rotate(Math.PI / 2); ctx.scale(1, -1); }
        ctx.drawImage(img, sx, sy, tw, th, -tw / 2, -th / 2, tw, th);
        ctx.restore();
      };
      // Repeinture partielle : seulement les cases demandées, dans l'ordre (et non toute la
      // couche, 4 104 cases, pour une mare de quelques dizaines toutes les 400 ms).
      if (!only) layer.data.forEach(draw);
      else {
        const n = layer.data.length;
        for (const i of Array.isArray(only) ? only : [...only].sort((a, b) => a - b)) if (i >= 0 && i < n) draw(layer.data[i], i);
      }
      ctx.globalAlpha = 1;
      if (ferme && sol) this.drawZoneDirt(ctx, raw, only);
    },

    // La terre labourée (voir ZONE_TILES), sur le sol et sous les couches du dessus : une
    // tuile labourée est toute en terre, une tuile d'herbe voisine porte la bordure de ses
    // coins. Dans la Serre (this.bacs), une case labourée est un bac en planches sur sa case
    // seule (terre_serre.png, scripts/carte/terre_serre.py), d'un seul tenant avec les bacs de
    // ses côtés ; pas de bordure autour. `only` : repeinture partielle (ces tuiles seulement).
    drawZoneDirt(ctx, raw, only) {
      if (!this.dirt || !this.dirt.size || !this.has('terre_bords')) return;
      const W = raw.width, H = raw.height, tw = raw.tilewidth, th = raw.tileheight;
      const img = this.textures.get('terre_bords').getSourceImage();
      const bacs = this.has('terre_serre') && this.bacs && this.bacs.size ? this.bacs : null;
      const imgBac = bacs ? this.textures.get('terre_serre').getSourceImage() : null;
      const dirt = this.dirt;
      const at = (c, r) => c >= 0 && r >= 0 && c < W && r < H && dirt.has(r * W + c) && !(bacs && bacs.has(r * W + c));
      const bac = (c, r) => c >= 0 && r >= 0 && c < W && r < H && bacs.has(r * W + c);
      let cells = only;
      if (!cells) {
        cells = new Set();
        for (const t of dirt) {
          const c = t % W, r = Math.floor(t / W);
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (c + dc >= 0 && c + dc < W && r + dr >= 0 && r + dr < H) cells.add(t + dr * W + dc);
        }
      }
      for (const t of cells) {
        const c = t % W, r = Math.floor(t / W);
        if (bacs && bacs.has(t)) {
          const n = (bac(c, r - 1) ? 8 : 0) | (bac(c + 1, r) ? 4 : 0) | (bac(c, r + 1) ? 2 : 0) | (bac(c - 1, r) ? 1 : 0);
          ctx.drawImage(imgBac, n * tw, 0, tw, th, c * tw, r * th, tw, th);
          // les coins rentrants : les deux voisines d'un coin sont des bacs, pas la diagonale
          [[1, -1], [-1, -1], [1, 1], [-1, 1]].forEach(([dc, dr], k) => {
            if (bac(c + dc, r) && bac(c, r + dr) && !bac(c + dc, r + dr)) ctx.drawImage(imgBac, (16 + k) * tw, 0, tw, th, c * tw, r * th, tw, th);
          });
          continue;
        }
        const m = dirt.has(t) ? 15
          : ((at(c - 1, r - 1) || at(c, r - 1) || at(c - 1, r)) ? 8 : 0)
          | ((at(c, r - 1) || at(c + 1, r - 1) || at(c + 1, r)) ? 4 : 0)
          | ((at(c - 1, r) || at(c - 1, r + 1) || at(c, r + 1)) ? 2 : 0)
          | ((at(c + 1, r) || at(c, r + 1) || at(c + 1, r + 1)) ? 1 : 0);
        // (une herbe dont les quatre coins touchent la terre : l'îlot d'herbe, la case 0 — scripts/carte/terre_ilot.py)
        if (m) ctx.drawImage(img, (m === 15 && !dirt.has(t) ? 0 : m) * tw, 0, tw, th, c * tw, r * th, tw, th);
      }
    },

    // Tuiles animées de la carte (l'eau) : les animations sont celles de Tiled, lues dans
    // le jeu de tuiles. Le fond reste une seule image fixe ; par-dessus, chaque étendue de
    // cases animées (une mare, avec ses rives) a sa propre image, repeinte case par case
    // avec toutes ses couches (un roseau reste devant l'eau) quand une de ses tuiles change
    // d'image. Une seule image par étendue, et non une par case : au zoom non entier (sur
    // un téléphone), des images de tuiles voisines laissaient voir des filets d'un pixel
    // entre elles. Toutes les tuiles d'un même numéro changent ensemble, comme dans Tiled.
    makeTileAnims() {
      const raw = this.mapRaw;
      if (!raw || !this.has(MAP.tiles)) return;
      const set = (raw.tilesets || []).find((t) => t.image && String(t.image).split('/').pop() === MAP.image);
      const anims = set ? this.tileFrames(set) : new Map();
      if (!anims.size) return;
      const W = raw.width, H = raw.height, tw = raw.tilewidth, th = raw.tileheight;
      const img = this.textures.get(MAP.tiles).getSourceImage();
      const cols = set.columns || Math.floor(img.width / tw);
      const last = set.firstgid + (set.tilecount || cols * Math.floor(img.height / th));
      const layers = raw.layers.filter((l) => l.type === 'tilelayer' && l.visible !== false && Array.isArray(l.data));
      const groups = new Map();           // numéro de tuile animée -> { ends, total, cur, ids }
      const cellGroups = new Map();       // case -> numéros des tuiles animées qu'elle porte
      // (dans les régions qui ont quelque chose, CarteKit.casesPleines : pas la prairie du monde)
      for (const i of K.casesPleines(raw)) {
        for (const layer of layers) {
          const gid = layer.data[i] & 0x0fffffff;
          if (!gid || gid < set.firstgid || gid >= last) continue;
          const n = gid - set.firstgid;
          const a = anims.get(n);
          if (!a) continue;
          if (!groups.has(n)) {
            groups.set(n, Object.assign(K.cycle(a), { n, cur: 0 }));
          }
          if (!cellGroups.has(i)) cellGroups.set(i, new Set());
          cellGroups.get(i).add(n);
        }
      }
      // les étendues : cases animées voisines (en comptant les diagonales)
      const seen = new Set();
      const areas = [];
      for (const i0 of cellGroups.keys()) {
        if (seen.has(i0)) continue;
        const cells = new Set(), stack = [i0], ns = new Set();
        seen.add(i0);
        let c0 = W, c1 = 0, r0 = H, r1 = 0;
        while (stack.length) {
          const i = stack.pop(), c = i % W, r = (i / W) | 0;
          cells.add(i);
          for (const n of cellGroups.get(i)) ns.add(n);
          c0 = Math.min(c0, c); c1 = Math.max(c1, c); r0 = Math.min(r0, r); r1 = Math.max(r1, r);
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const cc = c + dc, rr = r + dr, j = rr * W + cc;
              if (cc >= 0 && rr >= 0 && cc < W && rr < H && !seen.has(j) && cellGroups.has(j)) { seen.add(j); stack.push(j); }
            }
          }
        }
        const key = 'eau_anim_' + areas.length;
        if (this.textures.exists(key)) this.textures.remove(key);
        const tex = this.textures.createCanvas(key, (c1 - c0 + 1) * tw, (r1 - r0 + 1) * th);
        const sprite = this.add.image(c0 * tw, r0 * th, key).setOrigin(0).setDepth(0.1);
        // `ordre` : ses cases triées, pour drawLayer (calculé une fois)
        areas.push({ cells, ordre: [...cells].sort((a, b) => a - b), groups: ns, x: c0 * tw, y: r0 * th, tex, sprite });
      }
      this.tileAnims = [...groups.values()];
      this.animAreas = areas;
      this.tileSprites = areas.map((a) => a.sprite);
      for (const a of areas) this.paintAnimArea(a);
    },

    // Repeint une étendue de cases animées : chaque case, toutes ses couches, chaque tuile
    // animée à son image du moment.
    paintAnimArea(area) {
      if (area.monde) { this.paintMondeArea(area); return; }   // un bloc d'eau du monde (eau-monde.js)
      const raw = this.mapRaw;
      const set = (raw.tilesets || []).find((t) => t.image && String(t.image).split('/').pop() === MAP.image);
      if (!set) return;
      const img = this.textures.get(MAP.tiles).getSourceImage();
      const cur = this.animCur || (this.animCur = new Map());   // la même table à chaque fois
      cur.clear();
      for (const g of this.tileAnims) cur.set(g.n, g.ids[g.cur]);
      const ctx = area.tex.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, area.tex.width, area.tex.height);
      ctx.save();
      ctx.translate(-area.x, -area.y);
      ctx.fillStyle = FOND;
      for (const i of area.cells) ctx.fillRect((i % raw.width) * raw.tilewidth, Math.floor(i / raw.width) * raw.tileheight, raw.tilewidth, raw.tileheight);
      for (const layer of raw.layers) {
        if (layer.type === 'tilelayer' && layer.visible !== false && Array.isArray(layer.data)) this.drawLayer(ctx, raw, layer, set, img, area.ordre, cur);
      }
      ctx.restore();
      area.tex.refresh();
      // (l'eau vivante : la rive, qui ne bouge pas, js/carte/ferme/eau.js)
      const v = this.eauVive && this.eauVive.find((e) => e.a === area);
      if (v) this.eauRive(v);
    },

    // Fait avancer les tuiles animées : une comparaison par tuile animée et par image ; une
    // étendue n'est repeinte que si l'une de ses tuiles a changé d'image, et si elle est dans la
    // vue (hors de la vue, elle est repeinte en y revenant : la ferme générée a plusieurs
    // étangs). Rien si le joueur a demandé moins d'animations : les images sont masquées, le
    // fond montre la première.
    stepTileAnims(time) {
      const still = reducedMotion();
      if (still !== this.tilesStill) {
        this.tilesStill = still;
        for (const s of this.tileSprites) s.setVisible(!still);
      }
      if (still) return;
      const changed = new Set();
      for (const g of this.tileAnims) {
        const k = K.imageA(g, time);
        if (k === g.cur) continue;
        g.cur = k;
        changed.add(g.n);
      }
      // (une étendue restée hors de la vue garde `stale` : repeinte dès qu'elle y revient)
      const v = this.cameras.main.worldView;
      for (const a of this.animAreas || []) {
        if (!a.stale) for (const n of a.groups) if (changed.has(n)) { a.stale = true; break; }
        // (une étendue sous l'eau vivante, du monde ou un étang de la ferme : le shader la fait onduler, ses
        // tuiles ne sont pas repeintes ; repeindre un étang refaisait toute sa rive, eau.js eauRive, à chaque
        // image de ses tuiles : jusqu'à 70 % du temps près d'un grand étang, sur une grosse partie)
        if (a.vive) continue;
        if (!a.stale || a.x > v.right || a.y > v.bottom || a.x + a.tex.width < v.x || a.y + a.tex.height < v.y) continue;
        a.stale = false;
        this.paintAnimArea(a);
      }
    },
  });
})(window);
