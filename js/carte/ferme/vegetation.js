/* carte/ferme/vegetation.js — la scène de la ferme : la végétation du grand monde (fiche 5b), ses
 * rochers, ses falaises et sa côte (fiche 5c).
 *
 * Chaque région du monde arrive du Worker avec sa végétation (js/engine/monde-vegetation.js :
 * reg.vegetation, { images, basses }, [sorte, x, y, variante] par plante, le pied en px). Les
 * dessins sont ceux de assets/vegetation.png (scripts/carte/vegetation.py), découpés d'après
 * assets/vegetation.json : une image par variante (cinq pour une plante qui penche), chacune son
 * pied.
 *
 *   - Les petites plantes (genre « basse » : champignons, nénuphars, bois flotté…) sont peintes
 *     dans le canevas de la région, sur son sol (sol.js paintMonde → peintVegetation) : aucune
 *     image de plus. La région en a aussi pour son bord peint (les mêmes que sa voisine). Celles qui
 *     penchent (les fleurs, les touffes, la bruyère, les fougères… : penche, data/monde.json) ont
 *     leur image, comme les plantes hautes (ci-dessous) : on les traverse, elles penchent.
 *   - Les arbres, les buissons et les plantes hautes ont chacun leur image (une découpe de la
 *     planche : pas de canevas), rangée selon son pied comme le personnage et les arbres de la
 *     ferme. Ils sont nombreux (une forêt dense : quelques centaines par région) : une région
 *     dessinée se découpe en blocs de BLOC × BLOC cases ; seuls les blocs près de la vue (à PRES
 *     px) ont leurs images, retirées au-delà de LOIN px (syncVegetation : quelques centaines à la
 *     fois). Un arbre ou un buisson devant le personnage, qui le cache (son masque, lu une fois par
 *     image de la planche), devient transparent comme ceux de la ferme (stepVegetation) ; il porte
 *     son ombre au soleil (soleil.js sunCasters). Les roseaux, les massettes et les petites plantes
 *     qui penchent penchent quand on les traverse, le personnage, les habitants ou les bêtes
 *     (CarteKit.herbe, comme l'herbe haute de la ferme ; marcheurs.js).
 *   - Marcher : les pieds des arbres et des buissons sont fermés dans la marche de la région
 *     (monde-sol.js), que le personnage lit déjà (caseMarchable) : rien à faire ici.
 *
 * Les rochers (fiche 5c, js/engine/monde-roches.js : reg.roches, { images, basses }, de même forme)
 * suivent le même chemin avec leur planche, assets/roches.png (scripts/carte/roches.py, découpée
 * d'après assets/roches.json) : les galets, pierres, coquillages, algues et congères sont peints
 * dans le sol (après les petites plantes) ; les gros blocs, pitons, éboulis, rochers et sapins
 * enneigés, l'épave et les colonnes des falaises sont des images rangées selon leur pied, dans les
 * mêmes blocs, transparentes quand le personnage passe derrière ; tous portent leur ombre, sauf les
 * falaises (leur face regarde le soleil). Autour d'un rocher dans l'eau, l'écume bat : une image
 * sous lui, sur l'eau, dont les quatre dessins tournent (ECUME ms chacun ; immobile avec
 * « animations réduites »).
 *
 * Ce qui se prend (fiche 6a, recolte-monde.js) : chaque image d'une pièce qui se prend porte son
 * identifiant (« sorte:x,y », ctx.monde.idObjet) et sa règle (RECOLTE.SORTES) ; une pièce prise a
 * son image cachée, une plante cueillie son dessin sans fruits (modèle.monde) ; une petite pièce
 * prise n'est pas peinte. Une région refaite (sortie de la vue puis revenue) se dessine d'après eux.
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  // Essai (novembre 2026) : des plantes dessinées en définition double (32 px par case), chacune à la
  // place de toutes les variantes de sa sorte, affichée à la largeur de la plus grande (`largeur`, px
  // de jeu) ; son pied à `pied` de sa hauteur (comme cette variante). w : la largeur du dessin.
  //   (le buisson du pré, buisson_hd.png, n'est plus posé sur l'île : décembre 2026)
  //   sapin : le dessin du pin (pin_hd.png, 64 × 102), à la largeur du plus grand sapin (42 px ; le pied au bas du
  //     tronc, 100 / 102)
  //   arbre_clair (le chêne clair, celui d'un gland planté) : 192 × 204, dessiné en définition double par
  //     scripts/carte/chene.py (96 px de jeu ; le pied au bas du tronc, sous l'herbe, 99 / 102)
  //   pin_clair (le pin, celui d'une pomme de pin plantée) : 64 × 102, à la largeur de l'ancien (48 px ; le pied
  //     au bas du tronc, 100 / 102)
  const PLANTES_HD = {
    sapin: { cle: 'pin_hd', fichier: 'pin_hd.png', w: 64, largeur: 42, pied: 100 / 102 },
    arbre_clair: { cle: 'chene_hd', fichier: 'chene_hd.png', w: 192, largeur: 96, pied: 99 / 102 },
    pin_clair: { cle: 'pin_hd', fichier: 'pin_hd.png', w: 64, largeur: 48, pied: 100 / 102 },
  };
  global.FermeCarte.PLANTES_HD = PLANTES_HD;

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T, OCCLUDER_ALPHA } = F.C;
  const { reducedMotion } = F;
  // les deux planches : la végétation (fiche 5b), les rochers (fiche 5c) ; leurs sortes (ctx.monde)
  const PLANCHES = [
    { cle: 'vegetation', json: 'vegetation_cases', donnees: 'vegetation', sortes: 'sortes', hd: 'vegetation_hd' },
    { cle: 'roches', json: 'roches_cases', donnees: 'roches', sortes: 'roches', hd: 'roches_hd' },
    // l'île de 300 × 300 (docs/jeu.md) : ses cultures sauvages (crops.png) et ses fruitiers (verger.png), une image
    // par stade, découpées d'après la table que donne ctx.monde (js/engine/ile/scene.js planchesDeLIle)
    { cle: 'ile_cultures', table: 'culturesTable', donnees: 'cultures', sortes: 'cultures', ile: true, hd: 'ile_cultures_hd' },
    { cle: 'ile_fruitiers', table: 'fruitiersTable', donnees: 'fruitiers', sortes: 'fruitiers', ile: true },
    // (les graines plantées et les pousses : js/engine/ile/scene.js SEMIS)
    { cle: 'ile_semis', table: 'semisTable', donnees: 'semis', sortes: 'semisSortes', ile: true },
  ];
  // (PRES et LOIN : 96 et 384 px, ou 32 et 192 en qualité « économie » : CarteKit.reglages, fiche 9a)
  const BLOC = 16, MASQUE = 4, ECUME = 240;
  // (les planches en haute définition, P.hd : HD_K px d'image par px de jeu, scripts/carte/village_hd.py K)
  const HD_K = 4;
  const CORPS = { l: 5, h: 26, pied: 2 };

  F.partie({

    // Les planches découpées : chaque image a un numéro dans sa texture (CarteKit.herbe change
    // l'image d'une plante qui penche par son numéro) ; this.veg : { planches: [{ cle, sortes,
    // images: [sorte][k] → numéro, cadres }], ecume (les numéros des images de l'écume) }.
    vegetationPrete() {
      if (this.veg !== undefined) return this.veg;
      this.veg = null;
      const M = this.ctx.monde;
      if (!M || !M.sortes) return null;
      const planches = [];
      for (const P of PLANCHES) {
        if (P.ile && !M.ile300) continue;
        const table = P.table ? M[P.table] : this.cache.json.get(P.json);
        if (!table || !this.has(P.cle) || !M[P.sortes]) return null;
        const tex = this.textures.get(P.cle), src = tex.getSourceImage();
        let d = null;
        try {
          const cv = global.document.createElement('canvas');
          cv.width = src.width; cv.height = src.height;
          const g = cv.getContext('2d', { willReadFrequently: true });
          g.drawImage(src, 0, 0);
          d = g.getImageData(0, 0, src.width, src.height).data;
        } catch (e) { /* sans masques : le rectangle de l'image */ }
        const images = [], cadres = [];
        // (la planche en haute définition, si elle est chargée : les mêmes images, HD_K fois plus fines,
        // scripts/carte/village_hd.py)
        const hd = P.hd && this.has(P.hd) ? this.textures.get(P.hd) : null;
        if (hd) hd.source[0].resolution = HD_K;   // (le rendu : la découpe K fois plus grande dessinée sur w × h)
        let n = 0;
        const decoupe = (liste, x, y, w, h, px, py) => {
          tex.add(n, 0, x, y, w, h);
          // (montrée à la taille du jeu : son cadre « rogné » à w × h, l'image prise sur 2w × 2h)
          if (hd) hd.add(n, 0, x * HD_K, y * HD_K, w * HD_K, h * HD_K).setTrim(w, h, 0, 0, w, h);
          let mask = null;
          if (d) {
            const mw = Math.ceil(w / MASQUE), mh = Math.ceil(h / MASQUE), c = new Uint16Array(mw * mh);
            for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (d[((y + yy) * src.width + x + xx) * 4 + 3] > 128) c[((yy / MASQUE) | 0) * mw + ((xx / MASQUE) | 0)]++;
            mask = { M: MASQUE, mw, mh, cases: c.map((k) => (k * 2 >= MASQUE * MASQUE ? 1 : 0)) };
          }
          cadres[n] = { w, h, px, py, mask };
          liste.push(n++);
        };
        for (const s of M[P.sortes]) {
          const liste = [];
          for (const [x, y, w, h, px, py] of table[s.nom] || []) decoupe(liste, x, y, w, h, px, py);
          images.push(liste);
        }
        const ecume = [];
        for (const [x, y, w, h, px, py] of table.ecume || []) decoupe(ecume, x, y, w, h, px, py);
        // (ce que donne chaque sorte, par son code : RECOLTE.SORTES, ou rien, du décor)
        const regles = M[P.sortes].map((s) => (M.regles && M.regles[s.nom]) || null);
        planches.push({ cle: P.cle, ile: !!P.ile, hd: hd ? P.hd : null, donnees: P.donnees, sortes: M[P.sortes], images, cadres, ecume, regles });
      }
      this.veg = { planches };
      this.vegListe = [];        // les arbres, les buissons, les rochers qui ont leur image
      this.vegHerbes = [];       // les plantes hautes qui penchent, qui ont leur image
      this.vegEcumes = [];       // l'écume autour des rochers dans l'eau
      this.mondeOccupe = this.mondeOccupe || new Set();   // celles dont le geste est en cours
      this.mondeObjets = new Map();   // les pièces qui se prennent et ont leur image, par identifiant (recolte-monde.js)
      return this.veg;
    },

    // Peint les petites plantes et les petites pièces (galets, coquillages…) de la région du monde
    // `reg` dans `ctx` (déjà décalé en px de la carte) : toutes, ou, `seules` (un Set de cases :
    // une repeinture, ctx déjà limité à elles, sol.js paintMonde), celles dont le dessin les touche
    // (celles des cases voisines qui y débordent aussi). Pas celles qui sont prises (modèle.monde).
    peintVegetation(ctx, reg, seules) {
      const V = this.vegetationPrete();
      if (!V) return;
      const W = this.grid.cols;
      let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
      if (seules) {
        for (const i of seules) { const c = i % W, r = (i / W) | 0; bx0 = Math.min(bx0, c * T); by0 = Math.min(by0, r * T); bx1 = Math.max(bx1, (c + 1) * T); by1 = Math.max(by1, (r + 1) * T); }
      }
      const pris = this.mondeEtat && this.mondeEtat.pris.size ? this.mondeEtat.pris : null, M = this.ctx.monde;
      for (const P of V.planches) {
        if (!reg[P.donnees]) continue;
        const b = reg[P.donnees].basses, tex = this.textures.get(P.hd || P.cle), src = tex.getSourceImage(), kd = P.hd ? HD_K : 1;
        for (let k = 0; k < b.length; k += 4) {
          if (P.sortes[b[k]].penche) continue;       // (une petite plante qui penche : son image, vegBlocOn)
          const x = b[k + 1], y = b[k + 2];
          if (this.surPave(x, y)) continue;          // (rien ne pousse sur les pavés : pavage.js)
          const n = P.images[b[k]][b[k + 3]], c = P.cadres[n], f = tex.get(n);
          if (!f) continue;
          if (seules && (x - c.px >= bx1 || x - c.px + c.w <= bx0 || y - c.py >= by1 || y - c.py + c.h <= by0)) continue;
          if (pris && P.regles[b[k]] && pris.has(M.idObjet(P.sortes[b[k]].nom, x, y))) continue;
          ctx.drawImage(src, f.cutX, f.cutY, c.w * kd, c.h * kd, x - c.px, y - c.py, c.w, c.h);
        }
      }
    },

    // Les blocs d'une région dessinée (r.vegBlocs), dès que son sol est fait : ses arbres,
    // buissons et plantes hautes, rangés par bloc.
    vegetationRegion(r) {
      if (r.vegBlocs || !this.vegetationPrete()) return;
      const M = this.ctx.monde, reg = M.region(r.rx, r.ry);
      if (!reg || !reg.vegetation) return;
      r.vegReg = reg;
      r.vegBlocs = [...this.blocsVegetation(r, reg, null).values()];
      this.vegCle = null;
    },

    // Les blocs de végétation de la région `r` d'après sa région du monde `reg` : { « bx,by » : bloc } ; `seuls` (un Set de
    // clés « bx,by ») : ceux-là seulement. Chaque bloc garde sa région du monde (b.reg : ses tableaux, que ses items lisent).
    blocsVegetation(r, reg, seuls) {
      const blocs = new Map(), P = BLOC * T;
      const range = (j, k, x, y, basse) => {
        const cle = Math.floor(x / P) + ',' + Math.floor((y - 1) / P);
        if (seuls && !seuls.has(cle)) return;
        if (!blocs.has(cle)) blocs.set(cle, { cle, reg, x: Math.floor(x / P) * P, y: Math.floor((y - 1) / P) * P, items: [], objets: null });
        blocs.get(cle).items.push(j, k, basse);
      };
      this.veg.planches.forEach((pl, j) => {
        const d = reg[pl.donnees];
        if (!d) return;
        const im = d.images;
        for (let k = 0; k < im.length; k += 4) range(j, k, im[k + 1], im[k + 2], 0);
        // les petites plantes qui penchent ont aussi leur image : celles de la région seulement (ses basses
        // comptent aussi celles de son bord, peintes chez sa voisine)
        const b = d.basses;
        for (let k = 0; k < b.length; k += 4) {
          const x = b[k + 1], y = b[k + 2];
          if (pl.sortes[b[k]].penche && x >= r.x && x < r.x + r.w && y - 1 >= r.y && y - 1 < r.y + r.h) range(j, k, x, y, 1);
        }
      });
      return blocs;
    },

    // L'île de 300 × 300 (docs/jeu.md) : des cases de la région `r` ont changé (une plante coupée, ramassée, une
    // graine qui pousse), pas leur sol : seuls les blocs de végétation qui les portent sont refaits (leurs images), pas
    // toute la région (un geste coûtait jusqu'à une seconde sur téléphone).
    vegetationCases(r, cases) {
      if (!r.vegBlocs || !this.vegetationPrete()) return;
      const M = this.ctx.monde, reg = M.region(r.rx, r.ry);
      if (!reg) return;
      const P = BLOC * T, W = this.grid.cols, cles = new Set();
      for (const i of cases) {
        const x = (i % W) * T + 8, y = Math.floor(i / W) * T;
        // (un pied tiré au hasard dans sa case : sa rangée, et la voisine du bas pour un pied en bas de case)
        for (const yy of [y + 1, y + T]) cles.add(Math.floor(x / P) + ',' + Math.floor((yy - 1) / P));
      }
      const neufs = this.blocsVegetation(r, reg, cles), garde = [];
      // (en ligne : un arbre, un buisson ou un rocher qu'un autre a pris — ni notre geste, ni dans les blocs refaits —
      // tombe ou se brise ici aussi, sous nos yeux : recolte-monde.js mondeChuteDistante ; son image tient le temps de sa
      // chute, puis s'en va, mondeOrpheline)
      const EL = global.FermeEnLigne, chutes = [];
      if (EL && EL.moi) {
        const restent = new Set();
        for (const n of neufs.values()) for (let k = 0; k < n.items.length; k += 3) restent.add(this.vegIdItem(n, k));
        for (const b of r.vegBlocs) {
          if (!b.objets || !cles.has(b.cle || Math.floor(b.x / P) + ',' + Math.floor(b.y / P))) continue;
          for (const o of b.objets) {
            if (chutes.length >= 6 || !o.id || restent.has(o.id) || (this.mondeOccupe && this.mondeOccupe.has(o.id))) continue;
            const g = o.regle && o.regle.geste;
            if ((g === 'couper' || g === 'casser') && o.img && o.img.active && o.img.visible && !o.anim) { o.chuteDistante = true; chutes.push(o); }
          }
        }
      }
      for (const b of r.vegBlocs) {
        if (!cles.has(b.cle || Math.floor(b.x / P) + ',' + Math.floor(b.y / P))) { garde.push(b); continue; }
        const allume = !!b.objets;
        if (allume) this.vegBlocOff(b, true);
        const n = neufs.get(b.cle || Math.floor(b.x / P) + ',' + Math.floor(b.y / P));
        if (n) { neufs.delete(n.cle); if (allume) this.vegBlocOn(n, reg); garde.push(n); }
      }
      // (un bloc qui n'existait pas : une plante née sur une case vide)
      for (const n of neufs.values()) { garde.push(n); if (this.vegListe) this.vegBlocOn(n, reg); }
      r.vegBlocs = garde;
      r.vegReg = reg;
      this.vegListesRefaites();
      for (const o of chutes) {
        o.chuteDistante = false;
        if (!this.mondeOccupe) this.mondeOccupe = new Set();
        this.mondeOccupe.add(o.id);
        if (!this.mondeChuteDistante(o)) { this.mondeOccupe.delete(o.id); this.mondeOrpheline(o); }
      }
    },

    // Les listes des images de végétation (devant le personnage, les plantes qui penchent, l'écume), refaites.
    vegListesRefaites() {
      this.vegListe = [];
      this.vegHerbes = [];
      this.vegEcumes = [];
      for (const r of this.shownRegions()) {
        for (const b of r.vegBlocs || []) {
          for (const o of b.objets || []) {
            (o.herbe ? this.vegHerbes : this.vegListe).push(o.herbe || o);
            if (o.ecume) this.vegEcumes.push(o.ecume);
          }
        }
      }
      this.sunDirty = true;
      this.cullKey = '';
    },

    // La région s'en va : les images de ses blocs avec elle.
    dropVegetation(r) {
      for (const b of r.vegBlocs || []) this.vegBlocOff(b);
      r.vegBlocs = r.vegReg = null;
    },

    // À chaque image : les blocs près de la vue prennent leurs images, ceux qui s'en éloignent
    // les perdent. Revu quand la vue change de case de 64 px.
    syncVegetation() {
      if (!this.ctx.monde || !this.regions || !this.vegetationPrete()) return;
      const c = this.cameras.main, vw = c.width / c.zoom, vh = c.height / c.zoom;
      const mx = c.scrollX + c.width * c.originX, my = c.scrollY + c.height * c.originY;
      const v = { x: mx - vw / 2, y: my - vh / 2, right: mx + vw / 2, bottom: my + vh / 2 };
      const cle = Math.floor(v.x / 64) + ',' + Math.floor(v.y / 64) + ',' + Math.ceil(v.right / 64) + ',' + Math.ceil(v.bottom / 64);
      if (cle === this.vegCle) return;
      this.vegCle = cle;
      const P = BLOC * T, Q = K.reglages(), PRES = Q.vegetationPres, LOIN = Q.vegetationLoin;
      // (un arbre déborde de son bloc : sa cime, au-dessus, jusqu'à 80 px)
      const loin = (b, m) => b.x > v.right + m || b.x + P < v.x - m || b.y - 80 > v.bottom + m || b.y + P < v.y - m;
      let change = false;
      for (const r of this.shownRegions()) {
        if (!r.vegBlocs) this.vegetationRegion(r);
        for (const b of r.vegBlocs || []) {
          if (!b.objets && !loin(b, PRES)) { this.vegBlocOn(b, b.reg || r.vegReg); change = true; } else if (b.objets && loin(b, LOIN)) { this.vegBlocOff(b); change = true; }
        }
      }
      if (change) this.vegListesRefaites();   // (les nouvelles images, hors de la vue : pas dessinées, decor.js cullDecor)
    },

    // L'identifiant de la pièce du k-ième item du bloc `b` (une pièce qui se prend), ou null.
    vegIdItem(b, k) {
      const pl = this.veg.planches[b.items[k]], d = b.reg && b.reg[pl.donnees];
      if (!d) return null;
      const im = d[b.items[k + 2] ? 'basses' : 'images'], j = b.items[k + 1];
      return pl.regles[im[j]] ? this.ctx.monde.idObjet(pl.sortes[im[j]].nom, im[j + 1], im[j + 2]) : null;
    },

    vegBlocOn(b, reg) {
      const V = this.veg, M = this.ctx.monde, E = this.mondeEtat;
      b.objets = [];
      for (let q = 0; q < b.items.length; q += 3) {
        const pl = V.planches[b.items[q]], k = b.items[q + 1], im = reg[pl.donnees][b.items[q + 2] ? 'basses' : 'images'];
        const s = pl.sortes[im[k]], x = im[k + 1], y = im[k + 2], v = im[k + 3];
        // (une pièce qui se prend : son identifiant ; cueillie, son dessin sans fruits)
        const regle = pl.regles[im[k]], id = regle ? M.idObjet(s.nom, x, y) : null;
        const vu = id && E && E.cueillis.has(id) && regle.apres != null ? regle.apres : v;
        const penche = !!s.penche, n = pl.images[im[k]][penche ? vu * 5 : vu], c = pl.cadres[n];
        if (n == null || !c) continue;
        // (les petites plantes, les fleurs, l'herbe haute : cachées sous les pavés, pavage.js ; pas les arbres ni les rochers)
        if ((penche || s.genre === 'basse' || s.genre === 'haute') && this.surPave(x, y)) continue;
        // (un ponton : sur l'eau, sous tout ce qui marche dessus ; il ne cache rien)
        const ponton = s.genre === 'ponton';
        // (essai : une plante dessinée en définition double, PLANTES_HD)
        const hd = Object.prototype.hasOwnProperty.call(PLANTES_HD, s.nom) && this.textures.exists(PLANTES_HD[s.nom].cle) ? PLANTES_HD[s.nom] : null;
        const img = hd
          ? this.add.image(x, y, hd.cle).setOrigin(0.5, hd.pied).setScale(hd.largeur / hd.w).setDepth(y)
          : this.add.image(x, y, pl.hd || pl.cle, n).setOrigin(c.px / c.w, c.py / c.h).setDepth(ponton ? 0.3 : y);
        // (pas d'ombre : les plantes hautes ; les falaises, dont la face regarde le soleil ; le ponton)
        const o = { img, x: hd ? x - img.displayWidth / 2 : x - c.px, y: hd ? y - img.displayHeight * hd.pied : y - c.py, w: hd ? img.displayWidth : c.w, h: hd ? img.displayHeight : c.h, foot: ponton ? -Infinity : y, mask: c.mask, alpha: 1, ombre: s.genre !== 'haute' && s.genre !== 'basse' && s.genre !== 'paroi' && !ponton };
        if (penche) o.herbe = { img, fleurs: null, x, y, base: n, t: -1, dir: 1, inside: false };
        if (s.genre === 'mer' && pl.ecume.length) {
          // l'écume autour, sur l'eau (sous le rocher), chaque rocher à son moment
          const e = pl.ecume[0], ce = pl.cadres[e];
          o.ecume = { img: this.add.image(x, y, pl.hd || pl.cle, e).setOrigin(ce.px / ce.w, ce.py / ce.h).setDepth(0.2), images: pl.ecume, k: (x + y) % pl.ecume.length };
        }
        if (id) {
          Object.assign(o, { id, regle, nom: s.nom, genre: s.genre, pl, code: im[k], v, fx: x, fy: y });
          this.mondeObjets.set(id, o);
          if (E && E.pris.has(id)) img.setVisible(false);
        }
        b.objets.push(o);
      }
    },

    // `garder` (une case refaite, vegetationCases) : la pièce dont le geste est en cours (l'arbre abattu, le rocher brisé
    // au dernier coup : le moteur l'a déjà retirée de l'île) garde son image jusqu'à la fin de sa chute ou de son
    // éclatement (recolte-monde.js mondeOrpheline), qui la défait.
    vegBlocOff(b, garder) {
      for (const o of b.objets || []) {
        if (garder && o.id && ((this.mondeOccupe && this.mondeOccupe.has(o.id) && o.img.active && (o.tombe || o.brise)) || o.chuteDistante)) { o.orpheline = true; continue; }
        if (o.id && this.mondeObjets.get(o.id) === o) this.mondeObjets.delete(o.id);
        // (une pièce qui tombe ou se brise : son geste finit sans elle)
        if (o.anim || o.tombe || o.brise) { this.tweens.killTweensOf(o.img); if (this.mondeOccupe) this.mondeOccupe.delete(o.id); }
        o.img.destroy();
        if (o.ecume) o.ecume.img.destroy();
      }
      b.objets = null;
    },

    // À chaque image : un arbre ou un buisson devant le personnage, qui le cache, devient
    // transparent (comme ceux de la ferme : decor.js stepOccluders) ; les roseaux et les massettes
    // qu'il traverse penchent.
    stepVegetation(dt) {
      if (!this.vegListe) return;
      const p = this.fermier ? this.fermier.pos() : null;
      for (const o of this.vegListe) {
        if (o.anim) continue;      // (une pièce qui tombe, se brise ou repousse : recolte-monde.js)
        // (seulement ceux qui pourraient le cacher : à côté de lui, le pied plus bas que le sien)
        const derriere = !!p && p.y < o.foot && p.x + CORPS.l > o.x && p.x - CORPS.l < o.x + o.w && p.y - CORPS.h < o.y + o.h
          && this.couvre(o, p.x - CORPS.l, p.y - CORPS.h, p.x + CORPS.l, p.y - CORPS.pied);
        const want = derriere ? OCCLUDER_ALPHA : 1;
        if (o.alpha === want) continue;
        o.alpha = K.fondu(o.alpha, want, dt);
        o.img.setAlpha(o.alpha);
      }
      if (this.vegHerbes.length) K.herbes(this.vegHerbes, this.marcheurs(), dt);
      // l'écume qui bat autour des rochers dans l'eau (immobile avec « animations réduites »)
      if (this.vegEcumes.length && !reducedMotion()) {
        const pas = Math.floor(performance.now() / ECUME);
        if (pas !== this.vegEcumePas) {
          this.vegEcumePas = pas;
          for (const e of this.vegEcumes) e.img.setFrame(e.images[(pas + e.k) % e.images.length]);
        }
      }
    },

    // Les arbres, les buissons et les rochers du monde qui portent une ombre (soleil.js sunCasters).
    vegetationOmbres() {
      return (this.vegListe || []).filter((o) => o.ombre);
    },
  });
})(window);
