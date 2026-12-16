/* carte/ferme/port-ile.js — la scène de la ferme : le port de l'île, son ponton et sa halle (docs/jeu.md).
 *
 * Le moteur choisit sa place (js/engine/ile/port-ile.js : le sens du ponton, le côté de la halle) ; le modèle la
 * donne (model.portIle : { racine, sens, cote, halle: { x0, y0 }, poteaux, comptoir, bloquees }). Ici, ses images
 * (la planche assets/port_ile.png, port_ile.json : scripts/carte/port_ile.py) :
 *   - le ponton, d'une pièce, à plat sur l'eau (sous le personnage : on y marche) ; ses potelets, sa face et ses
 *     pieux font partie de son image ;
 *   - le plancher de la halle, à plat ; ses quatre poteaux et son comptoir, rangés selon leur pied (on passe devant
 *     et derrière) ;
 *   - son toit, au-dessus de tout : il s'efface quand le personnage est sous la halle, à moitié quand il passe
 *     derrière (comme celui d'une maison, toits.js) ;
 *   - un appui sur le comptoir (ou la case du dessus, où monte son dessin) : le personnage va devant lui, la fenêtre
 *     du port s'ouvre (comptoirTouche) ; les poteaux et le comptoir ferment la marche (blockCells).
 * Aux niveaux 2 à 5 (model.portIle.niveau ; le plan : le moteur), une pièce close remplace la halle (portIleNiveau) :
 * ses murs de rondins et sa porte (ceux du jeu, murs_hauts.png), son plancher, son comptoir, un toit de tuiles qui
 * s'efface quand on y entre ; puis un ponton de pierre, la cabane du pêcheur, la digue et le phare. Le soir, ses
 * lanternes et le phare éclairent (chantier.js stepLanterns : portIleVu.lumieres).
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const { T, BLOCS_CARTE } = F.C;
  const R = BLOCS_CARTE.toits;
  // le toit : posé HAUT px au-dessus du pied des poteaux de devant (leur haut, moins son débord : port_ile.py)
  const TOIT = { haut: 44 - 5 };
  // le faisceau du phare (faisceauPhare) : sa texture (long × large px, son pied à `pied` de sa longueur : il part de
  // l'intérieur de la lanterne), un tour en `tour` ms, sa course aplatie de `aplati` (la vue à 45°), `derriere` : ce
  // qu'il garde de lumière passé derrière la lanterne
  const FAISCEAU = { key: 'faisceau_phare', long: 300, large: 68, pied: 0.02, tour: 7000, aplati: 0.55, derriere: 0.4, teinte: [255, 250, 226] };

  // Le pinceau de lumière : un cône qui s'ouvre et s'efface vers le bout, plus dense au milieu, une canvas ajoutée aux
  // textures une fois.
  function dessinerFaisceau(textures) {
    const { long: L, large: H, teinte } = FAISCEAU;
    const tex = textures.createCanvas(FAISCEAU.key, L, H),
      cx = tex.getContext(),
      img = cx.createImageData(L, H);
    for (let x = 0; x < L; x++) {
      const t = x / (L - 1),
        leLong = Math.min(1, t / 0.03) * (1 - t) ** 0.85,
        demi = 1.5 + t * (H / 2 - 2);
      for (let y = 0; y < H; y++) {
        const d = Math.abs(y + 0.5 - H / 2) / demi;
        const a = d >= 1 ? 0 : Math.min(1, 1.25 * leLong * (1 - d * d) ** 0.6);
        const i = (y * L + x) * 4;
        img.data[i] = teinte[0];
        img.data[i + 1] = teinte[1];
        img.data[i + 2] = teinte[2];
        img.data[i + 3] = Math.round(255 * a);
      }
    }
    cx.putImageData(img, 0, 0);
    tex.refresh();
  }

  F.partie({
    // Un appui sur le comptoir `h` ({ comptoir : ses cases }) : le personnage va devant lui, la fenêtre du port s'ouvre
    // (le pont : ctx.bridge.portComptoir, js/ui/port.js).
    comptoirTouche(h) {
      const W = this.grid.cols, B = this.ctx.bridge, c = h.devant != null ? h.devant : h.comptoir[h.comptoir.length >> 1] + W;
      if (this.fermier && this.fermier.goTo) this.fermier.goTo((c % W) * T + T / 2, Math.floor(c / W) * T + T / 2);
      if (B && B.portComptoir) B.portComptoir();
    },

    // Les images de la planche : la texture (ses cadres ajoutés une fois) et la table.
    portIleTexture() {
      if (this.portIleTex !== undefined) return this.portIleTex;
      this.portIleTex = null;
      if (!this.textures.exists('port_ile')) return null;
      const table = this.cache.json.get('port_ile_cases');
      if (!table) return null;
      const tex = this.textures.get('port_ile');
      for (const [nom, [x, y, w, h]] of Object.entries(table)) if (!tex.has(nom)) tex.add(nom, 0, x, y, w, h);
      this.portIleTex = { table };
      return this.portIleTex;
    },

    // Le port du modèle, posé (ou ôté) : ses images refaites quand il change.
    syncPortIle(p) {
      const cle = p ? JSON.stringify(p) : '';
      if (cle === this.portIleCle) return;
      this.portIleCle = cle;
      const e = this.portIleVu;
      if (e) for (const i of e.images) i.destroy();
      if (e && e.toits) for (const t of e.toits) this.textures.remove(t.key);
      this.portIleVu = null;
      // (l'herbe haute ne pousse pas au travers de ses planchers : decor.js showGrass)
      this.sousPort = new Set((p && p.terre) || []);
      for (const g of this.grassAll || []) if (g.img) this.showGrass(g);
      const P = p && this.portIleTexture();
      if (!P) return;
      if (p.niveau > 1) { this.portIleNiveau(p, P.table); return; }
      const W = this.grid.cols, tb = P.table, images = [];
      const pose = (nom, x, y, depth) => {
        const [, , , , px, py] = tb[nom];
        const img = this.add.image(x - px, y - py, 'port_ile', nom).setOrigin(0, 0).setDepth(depth);
        images.push(img);
        return img;
      };
      // le ponton : son ancrage, le coin haut gauche de sa culée ; à plat (on y marche)
      const rx = (p.racine % W) * T, ry = Math.floor(p.racine / W) * T;
      pose(`ponton_${p.sens}`, rx, ry, 0.3);   // (au-dessus de l'eau animée, eau-monde.js : 0.1)
      // la halle : son plancher, puis ses poteaux et son comptoir rangés selon leur pied
      const hx = p.halle.x0 * T, hy = p.halle.y0 * T;
      pose('halle_sol', hx + 24, hy + 3 * T + 2, 0.31);
      for (const c of p.poteaux) {
        const x = (c % W) * T + T / 2, y = (Math.floor(c / W) + 1) * T;
        pose('halle_poteau', x, y, y);
      }
      const cy = hy + 2 * T;
      pose('halle_comptoir', hx + 24, cy, cy);
      // le toit : au-dessus de tout ce qui est sous lui
      const pied = hy + 3 * T;
      const toit = pose('halle_toit', hx + 24, pied - TOIT.haut, pied + R.z);
      const dedans = new Set();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) dedans.add((p.halle.y0 + r) * W + p.halle.x0 + c);
      this.portIleVu = { images, toit, dedans, x0: toit.x, x1: toit.x + toit.width, y0: toit.y, y1: pied, cases: p.comptoir };
    },

    // Le port des niveaux 2 à 5 (docs/jeu.md § 9.4) : le ponton de bois, puis de pierre ; la pièce close en
    // rondins (les murs du jeu, murs_hauts.png : mur_bois et sa porte), son plancher, son comptoir et son toit de
    // tuiles (CarteKit.toit, comme celui d'une maison) ; son entrée (le panneau, les lanternes, le mât) ; la cabane
    // du pêcheur (fermée : ses murs et son toit) et son séchoir ; la digue de rochers et le phare, sur la mer.
    portIleNiveau(p, tb) {
      const W = this.grid.cols, images = [], H = BLOCS_CARTE.hauts, dyToit = BLOCS_CARTE.etage.dy;
      const pose = (nom, x, y, depth, flip) => {
        const [, , , w, , py] = tb[nom];
        const px = tb[nom][4];
        const img = this.add.image(x - (flip ? w - px : px), y - py, 'port_ile', nom).setOrigin(0, 0).setDepth(depth).setFlipX(!!flip);
        images.push(img);
        return img;
      };
      const col = (c) => c % W, row = (c) => Math.floor(c / W);
      // (une image posée par le milieu du bas de sa case, rangée selon son pied)
      const surCase = (nom, c) => { const y = (row(c) + 1) * T; return pose(nom, col(c) * T + T / 2, y, y); };
      // le ponton : à plat (on y marche) ; son ancrage, le coin haut gauche de sa culée
      const nomPonton = p.pontonSorte === 'pierre' ? `ponton_pierre_${p.sens}` : `ponton_${p.sens}`;
      pose(tb[nomPonton] ? nomPonton : `ponton_${p.sens}`, col(p.racine) * T, row(p.racine) * T, 0.3);
      // des murs de rondins (raccordés à leurs voisins, la porte comptant à gauche et à droite) ; la porte : dans un
      // mur horizontal, celle du mur en bois ; dans un mur vertical, celle de planches
      const murs = (bloc) => {
        const tous = new Set(bloc.murs), out = [];
        const haut = this.has(H.key);
        for (const c of bloc.murs) {
          const x = col(c) * T + T / 2, y = (row(c) + 1) * T;
          let key = H.key, f;
          if (c === bloc.porte) {
            const cote = tous.has(c - 1) || tous.has(c + 1);
            if (cote && haut) f = H.portes.mur_bois;
            else { key = BLOCS_CARTE.key; f = cote ? BLOCS_CARTE.frames.porte : BLOCS_CARTE.porteVerticale; }
          } else {
            const n = tous.has(c - W) && c - W !== bloc.porte, s = tous.has(c + W) && c + W !== bloc.porte;
            const m = (n ? 1 : 0) + (tous.has(c + 1) ? 2 : 0) + (s ? 4 : 0) + (tous.has(c - 1) ? 8 : 0);
            if (!haut) { key = BLOCS_CARTE.key; f = BLOCS_CARTE.murs + m; } else f = H.variantes.mur_bois + m;
          }
          const img = this.add.image(x, y, key, f).setOrigin(0.5, 1).setDepth(y);
          images.push(img);
          out.push({ img, case: c, y });
        }
        return out;
      };
      // un toit de tuiles sur les cases du bâtiment, murs compris, posé sur ses murs
      const toits = [];
      const toit = (cases, dedans) => {
        const { cv, c0, r0, r1, dx, monte } = global.CarteKit.toit(cases, W);
        this.portIleToitsN = (this.portIleToitsN || 0) + 1;
        const key = `toit_port_${this.portIleToitsN}`;
        this.textures.addCanvas(key, cv);
        const x = c0 * T - dx, y = r0 * T - dyToit - monte;
        const img = this.add.image(x, y, key).setOrigin(0, 0).setDepth((r1 + 1) * T + R.z);
        images.push(img);
        const t = { key, img, dedans: new Set(dedans), x0: x, x1: x + cv.width, y0: y, pied: (r1 + 1) * T };
        toits.push(t);
        return t;
      };
      // la pièce : son plancher (raccordé), ses murs, son comptoir, ses caisses et ses tonneaux
      const sol = new Set([...p.piece.dedans, p.piece.porte]);
      if (this.has(BLOCS_CARTE.key))
        for (const c of sol) {
          const m = (sol.has(c - W) ? 1 : 0) + (sol.has(c + 1) ? 2 : 0) + (sol.has(c + W) ? 4 : 0) + (sol.has(c - 1) ? 8 : 0);
          images.push(this.add.image(col(c) * T + T / 2, (row(c) + 1) * T, BLOCS_CARTE.key, BLOCS_CARTE.sols + m).setOrigin(0.5, 1).setDepth(BLOCS_CARTE.solDepth));
        }
      const mursPiece = murs(p.piece);
      const mid = p.comptoir[1], cy = (row(mid) + 1) * T;
      pose('halle_comptoir', col(mid) * T + T / 2, cy, cy);
      surCase('caisses', p.caisses);
      if (p.tonneaux !== null && p.tonneaux !== undefined) surCase('tonneaux', p.tonneaux);
      // l'entrée : le panneau, le mât, les lanternes (leur pied, au bord du ponton)
      surCase('panneau', p.panneau);
      surCase('mat', p.mat);
      const lumieres = [];
      for (const [lx, ly] of p.lanternes) {
        pose('lanterne', lx * T, ly * T, ly * T);
        lumieres.push({ x: lx * T, y: ly * T - 31, sol: ly * T, phare: false });
      }
      const piece = toit(p.piece.cases, [...p.piece.dedans, p.piece.porte]);
      // la cabane du pêcheur : fermée (ses murs et son toit) ; son séchoir à filets, sur ses deux cases
      let mursCabane = [], cabane = null;
      if (p.cabane) {
        mursCabane = murs(p.cabane);
        cabane = toit(p.cabane.cases, []);
        const [a, b] = p.sechoir, y = (Math.max(row(a), row(b)) + 1) * T;
        pose('sechoir', ((col(a) + col(b)) / 2) * T + T / 2, y, y);
      }
      // la digue : des rochers (l'un ou l'autre, retournés, tirés de leur place) ; le phare au bout
      (p.roches || []).forEach(([x, y], i) => {
        const h = (Math.imul(Math.round(x * 16) * 73856093 ^ Math.round(y * 16) * 19349663, 2654435761) >>> 0) % 8;
        pose(`rocher_${1 + (h % 4)}`, x * T, y * T, y * T, h >= 4);
        void i;
      });
      if (p.phare) {
        const [x, y] = p.phare.map((v) => v * T);
        pose('phare', x, y, y);
        lumieres.push({ x, y: y - 87, sol: y, phare: true });   // (la lanterne : 17 px sous le haut de son image)
      }
      // (les murs de devant de la pièce : ceux de sa rangée du bas, qui cachent l'intérieur au personnage)
      const basPiece = Math.max(...p.piece.cases.map(row));
      this.portIleVu = { images, toits, toit: piece.img, piece, cabane, dedans: piece.dedans, devant: mursPiece.filter((m) => row(m.case) === basPiece), murs: [...mursPiece, ...mursCabane], lumieres, cases: p.comptoir };
      this.sunDirty = true;
    },

    // Le faisceau du phare (`l` : sa lumière, portIleVu.lumieres) : le soir, un pinceau de lumière part de sa lanterne
    // et tourne (FAISCEAU.tour ms par tour). Vu de haut à 45°, sa course est une ellipse : tourné vers nous ou vers le
    // large, il se raccourcit ; vers nous, il éclaire (le phare « clignote ») ; derrière la lanterne, il pâlit. Posé au
    // -dessus du voile de la nuit (`depth`), en lumière ajoutée. `k` : son intensité (0 : éteint, le jour, ou avec
    // « animations réduites »). → combien il est tourné vers nous (0 à 1), pour l'éclat de la lanterne.
    faisceauPhare(l, k, time, depth) {
      if (!k) {
        if (l.faisceau) l.faisceau.setVisible(false);
        return 0;
      }
      if (!l.faisceau) {
        if (!this.textures.exists(FAISCEAU.key)) dessinerFaisceau(this.textures);
        l.faisceau = this.add.image(l.x, l.y, FAISCEAU.key).setOrigin(FAISCEAU.pied, 0.5).setBlendMode(global.Phaser.BlendModes.ADD).setDepth(depth);
        this.portIleVu.images.push(l.faisceau);
      }
      const a = ((time % FAISCEAU.tour) / FAISCEAU.tour) * Math.PI * 2;
      const c = Math.cos(a),
        s = Math.sin(a) * FAISCEAU.aplati,
        long = Math.hypot(c, s);
      const vers = Math.max(0, Math.sin(a)),
        derriere = Math.sin(a) < 0 ? 1 + Math.sin(a) * (1 - FAISCEAU.derriere) : 1;
      l.faisceau
        .setVisible(true)
        .setPosition(l.x, l.y)
        .setRotation(Math.atan2(s, c))
        .setScale(long, 1 - 0.25 * vers)
        .setAlpha(Math.min(1, k * derriere * (0.9 + 0.1 * vers)));
      return vers ** 6;
    },

    // Chaque image : le toit s'efface sous la halle, à moitié quand le personnage passe derrière.
    stepPortIle() {
      const e = this.portIleVu;
      if (!e || !this.fermier) return;
      const p = this.fermier.info ? this.fermier.info() : null;
      if (!p) return;
      const W = this.grid.cols, ici = Math.floor((p.y - 1) / T) * W + Math.floor(p.x / T);
      if (e.toits) {
        // (les niveaux 2 à 5 : le toit de la pièce s'efface quand le personnage y entre, ses murs de devant pâlissent ;
        // un toit à moitié quand il passe derrière ; en mode Construire, comme ceux des maisons, ils s'effacent)
        const bati = !!this.bati;
        for (const t of e.toits) {
          let but = 1;
          if (bati || t.dedans.has(ici)) but = 0;
          else if (p.x > t.x0 - 6 && p.x < t.x1 + 6 && p.y > t.y0 && p.y - 24 < t.pied && p.y < t.pied) but = R.derriere;
          const a = t.img.alpha;
          if (Math.abs(a - but) > 0.01) t.img.setAlpha(a + (but - a) * 0.2);
          else if (a !== but) t.img.setAlpha(but);
        }
        const dedans = e.dedans.has(ici), H = BLOCS_CARTE.hauts;
        for (const m of e.devant) {
          const but = dedans ? H.alpha : 1, a = m.img.alpha;
          if (a !== but) m.img.setAlpha(Math.abs(a - but) > 0.01 ? a + (but - a) * 0.2 : but);
        }
        return;
      }
      let but = 1;
      if (e.dedans.has(ici)) but = 0;
      else if (p.x > e.x0 - 6 && p.x < e.x1 + 6 && p.y > e.y0 && p.y < e.y1 - 2 * T) but = R.derriere;
      const a = e.toit.alpha;
      if (Math.abs(a - but) > 0.01) e.toit.setAlpha(a + (but - a) * 0.2);
    },

    // Les cases que le port ferme à la marche (ses poteaux, son comptoir).
    portIleCells() {
      const m = this.ctx.lastModel;
      return (m && m.portIle && m.portIle.bloquees) || [];
    },

    // Un appui sur le comptoir du port de l'île (ou la case du dessus) → { comptoir } (hitAt), ou null.
    portIleComptoirAt(t) {
      const m = this.ctx.lastModel;
      if (!m || !m.portIle || m.bati) return null;
      const W = this.grid.cols, c = m.portIle.comptoir;
      return c.includes(t) || c.includes(t + W) ? { comptoir: { comptoir: c, devant: m.portIle.devant } } : null;
    },
  });
})(window);
