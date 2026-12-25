/* carte/ferme/chantier.js — la scène de la ferme : les blocs posés et le mode « Construire ».
 *
 * Sur la ferme générée (docs/jeu.md), le joueur pose des blocs sur les cases
 * de la carte (js/engine/blocs.js) : murs en pierre, portes, paillasses, l'Atelier. Le modèle les
 * donne (modèle.blocs : [{ case, sorte }]) ; chacun a son image (assets/blocs.png,
 * scripts/carte/blocs.py), le bas sur le bas de sa case, rangée selon son pied (la paillasse,
 * à plat, sous ce qui est debout). Un mur prend l'image qui le raccorde à ses voisins, une
 * porte celle de son mur, horizontal ou vertical (wallFrame). Le plancher (modèle.sols) est à
 * plat sous tout le reste (syncFloors). Une barrière prend l'image raccordée à ses voisines
 * (wallFrame) ; un chemin change les tuiles du sol (syncPaths). La lanterne s'allume la nuit et
 * éclaire autour d'elle (stepLanterns). Le four qui cuit fait bouger ses flammes (stepFires). Les murs et l'Atelier arrêtent le personnage (blockCells) ;
 * les portes et les paillasses se traversent. Ils portent une ombre (soleil.js).
 *
 * Le mode « Construire » (modèle.bati = { sorte }) : un appui sur une case y pose le bloc choisi,
 * un appui sur un bloc le reprend (le pont : ctx.bridge.act('bloc')). Les pièces closes
 * (modèle.pieces : leurs cases) sont teintées de vert.
 *
 * « Dormir » : le personnage va à la première paillasse (ou au premier lit) d'une pièce close
 * (bedSpot), s'y couche sous sa couverture (js/fermier.js, couchage).
 *
 * Un mur rehaussé (version 1.25, modèle.blocs : b.hauteur) : son image répétée au-dessus de
 * lui, BLOCS_CARTE.etage.dy px plus haut par bloc (syncHauts) ; il s'efface avec lui. Au-dessus
 * d'une fenêtre ou d'une porte, rien ne se dessine tout seul : les blocs que le joueur y pose aux
 * niveaux 1 et 2 (modèle.blocs : b.dessus, leur matière) prennent l'image de ce mur.
 *
 * Les meubles de la maison (modèle.blocs : b.meuble) ont leur propre dessin et couvrent
 * parfois plusieurs cases (syncMeuble) ; les tableaux s'accrochent à la face des murs
 * (syncTableaux).
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const K = global.CarteKit;
  const { T, BLOCS_CARTE, BETES } = F.C;
  // (fiche 32, le troupeau : stepBeasts, troupeauEcart)
  const TROUPEAU = { rayon: { vache: 16, mouton: 12, poule: 7, defaut: 10 }, force: 30, joueur: 18, forceJoueur: 60, attire: 64, autour: 20 };
  // (une porte : celle de planches, ou un de ses modèles, BLOCS_CARTE.hauts.modelesPortes)
  const estPorte = (s) => s === 'porte' || BLOCS_CARTE.hauts.modelesPortes[s] !== undefined;

  // La dalle sous un mur (syncDalle) : les `h` premières rangées de l'image du mur (son dessus,
  // scripts/carte/blocs.py : 10 px), étirées sur sa case ; sur le sol.
  // Sous une porte, le seuil : une planche de chêne de x0 à x1, de y0 à y1 (px de la case).
  const DALLE = { h: 10, profondeur: 1.4, seuil: { x0: 1, x1: 15, y0: 4, y1: 12, bois: '#8a5a34', clair: '#b07a48', sombre: '#3a2414' } };
  // La tache de lumière des lanternes : un disque blanc qui s'estompe vers son bord (R px de
  // rayon), teinté et agrandi dans le voile (la même que les réverbères de la ville).
  const R = 32;
  function lueur(textures) {
    if (textures.exists('lueur')) return;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 2 * R;
    const g = cv.getContext('2d');
    const grad = g.createRadialGradient(R, R, 0, R, R, R);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(255,255,255,0.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 2 * R, 2 * R);
    textures.addCanvas('lueur', cv);
  }

  // les blocs qui éclairent la nuit (stepLanterns) : leurs réglages sont BLOCS_CARTE[sorte]
  const LUMIERES = ['candelabre'];
  // De combien de px l'image d'un bloc est remontée dans sa case (le réverbère : BLOCS_CARTE.candelabre.pied).
  const piedBloc = (sorte) => (BLOCS_CARTE[sorte] && BLOCS_CARTE[sorte].pied) || 0;
  F.piedBloc = piedBloc;

  // la matière d'un bloc, pour le bruit de sa pose (js/son.js : pose_bois, pose_pierre, pose_metal)
  function matiereBloc(sorte) {
    if (/candelabre|panneau|batterie|fer|station|botteleuse|entonnoir|cuisiniere|vitr|convoyeur/.test(sorte)) return 'metal';
    if (/pierre|brique|four|meule|puits|silo|dalle|paves|carrelage|marbre|mosaique|tomettes/.test(sorte)) return 'pierre';
    return 'bois';
  }

  // Les barrières (toutes les couleurs, BLOCS_CARTE.clotures.couleurs).
  const estCloture = (sorte) => BLOCS_CARTE.clotures.couleurs[sorte] !== undefined;
  // Le portail, ouvert ou fermé (BLOCS_CARTE.portails).
  const estPortail = (sorte) => BLOCS_CARTE.portails.sortes.includes(sorte);
  // Le raccord d'une barrière (1 une voisine au-dessus, 2 à droite, 4 au-dessous, 8 à gauche) : une barrière
  // de toute couleur, ou un mur (ses lisses vont jusqu'à lui : l'enclos s'appuie sur l'enceinte). Pas vers un
  // portail : la barrière s'arrête à son poteau, le portail est calé entre les poteaux de ses deux voisines.
  // (`portail` : le raccord du portail lui-même, aux barrières et aux murs : son sens, horizontal ou vertical)
  function masqueCloture(b, at, cols, portail = false) {
    const V = BLOCS_CARTE.hauts.variantes;
    const c = b.case % cols, is = (k) => estCloture(at.get(k)) || (portail && estPortail(at.get(k))) || V[at.get(k)] !== undefined;
    return (is(b.case - cols) ? 1 : 0) + (c < cols - 1 && is(b.case + 1) ? 2 : 0) + (is(b.case + cols) ? 4 : 0) + (c > 0 && is(b.case - 1) ? 8 : 0);
  }
  // Le détail d'une barrière (scripts/carte/blocs.py BARRIERE_VARIANTES), tiré de sa case : toujours le même à
  // la même place, et des voisines différentes. La moitié n'en a pas ; sur 64 : 4 une planche sombre, 4 une neuve
  // clouée, 2 un nœud, 2 un poteau fendu, 4 une planche tombée, 2 une cassée, 2 une rapiécée, 6 une touffe
  // d'herbe, 3 des fleurs, 2 du lierre, 1 un oiseau.
  const DETAILS = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 6, 6, 7, 7, 8, 8, 8, 8, 8, 8, 9, 9, 9, 10, 10, 11];
  // (le détail « oiseau » : la barrière est dessinée sans lui ; un rouge-gorge vivant est posé sur son poteau,
  // js/carte/ferme/rougegorges.js, qui s'envole à l'approche)
  const OISEAU = 11;
  F.estPerchoir = (e) => !!e && estCloture(e.sorte) && detailCloture(e.case) === OISEAU;
  function detailCloture(c) {
    let h = Math.imul(c ^ 0x5bd1e995, 0x9e3779b1) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
    const r = (h >>> 8) % 64;
    return r < 32 ? 0 : DETAILS[r - 32];
  }

  // Le meuble `key` (meuble_<dessin>) a-t-il un dessin fin ?
  // (les bacs à fleurs aussi : BACS, js/carte/ferme/config.js)
  const estFin = (key) => key.startsWith('meuble_bac_') && F.BACS_FINS.has(key) || !!global.CarteAtlas.cases[key.replace('meuble_', 'meublehd_') + '.png'];
  F.BACS_FINS = new Set(F.C.BACS.noms.map(([nom]) => 'meuble_' + nom));
  // L'échelle où se montre l'image d'un bloc prise dans la planche `key` (BLOCS_CARTE.hd : les planches fines).
  const FINES = new Set([BLOCS_CARTE.hd.key, ...BLOCS_CARTE.hd.planches]);
  const echelleBloc = (key) => (FINES.has(key) ? BLOCS_CARTE.hd.echelle : 1);
  F.echelleBloc = echelleBloc;

  // Les couleurs d'une variante ([[#dessin, #variante]…], une rampe après l'autre, chacune du sombre au clair) : les
  // segments entre deux tons voisins, pour les dessins fins (scripts/planches_gemini/retour_hd.py sur_la_rampe).
  function segmentsDesRampes(couleurs) {
    const rvb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), clarte = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    const out = [];
    for (let i = 1; i < couleurs.length; i++) {
      const a = rvb(couleurs[i - 1][0]), b = rvb(couleurs[i][0]);
      if (clarte(b) <= clarte(a)) continue;   // (le début d'une autre rampe)
      out.push({ a, ab: b.map((v, k) => v - a[k]), va: rvb(couleurs[i - 1][1]), vb: rvb(couleurs[i][1]) });
    }
    return out;
  }
  // Le ton (r, v, b) posé sur un de ces segments (à un arrondi près) → sa couleur dans la variante, ou null.
  function entreDeuxTons(segments, r, v, b) {
    for (const S of segments) {
      const q = [r - S.a[0], v - S.a[1], b - S.a[2]], l2 = S.ab[0] ** 2 + S.ab[1] ** 2 + S.ab[2] ** 2;
      const t = Math.max(0, Math.min(1, (q[0] * S.ab[0] + q[1] * S.ab[1] + q[2] * S.ab[2]) / l2));
      if (q.some((x, k) => Math.abs(x - t * S.ab[k]) > 1)) continue;
      const c = S.va.map((x, k) => Math.round(x + (S.vb[k] - x) * t));
      return (c[0] << 16) | (c[1] << 8) | c[2];
    }
    return null;
  }

  F.partie({

    // L'image d'un bloc en définition double (BLOCS_CARTE.hd), si la planche est chargée : [clé, image] ; sinon
    // celle de blocs.png, inchangée. `f` : son image dans blocs.png (à l'arrêt, en marche, la jauge du réservoir, la
    // cuisinière qui cuit, la bande du convoyeur), reportée dans la planche fine.
    blocHd(sorte, key, f) {
      const HD = BLOCS_CARTE.hd, d = HD.images[f];
      if (key !== BLOCS_CARTE.key || d === undefined || !this.has(HD.key)) return [key, f];
      return [HD.key, d];
    },
    // Poser l'image `f` de blocs.png (ou sa version fine) sur l'image `img` d'un bloc : sa texture et son échelle.
    peindreBloc(img, sorte, f) {
      const [key, g] = this.blocHd(sorte, BLOCS_CARTE.key, f);
      if (img.frame.name !== g || img.texture.key !== key) img.setTexture(key, g).setScale(echelleBloc(key));
    },
    // Le dessin de meuble `key` (meuble_<dessin>) et son échelle : celle des dessins fins si l'atlas a sa version fine
    // (assets/meublehd_<dessin>.png, chargée à la même clé : js/farm-stage.js chargerTard).
    meubleHd(key) {
      return [key, estFin(key) ? BLOCS_CARTE.hd.echelle : 1];
    },
    // Le même, dans sa couleur (imageTeinte) : [clé, échelle].
    imageMeuble(key, variante, couleurs) {
      const [k, ech] = this.meubleHd(key);
      return [this.imageTeinte(k, variante, couleurs), ech];
    },

    // Les images des blocs : celles du modèle, créées, changées ou ôtées. Les murs et la porte
    // de l'enceinte de la Serre (`serre` : leurs cases) sont en verre et en bois.
    syncBlocks(list, bati, pieces, serre) {
      this.perchoirsRevus = false;        // (les rouges-gorges revoient leurs perchoirs : rougegorges.js, fiche 33)
      if (!this.blocks) this.blocks = new Map();
      const B = this.blocks, seen = new Set(), cols = this.grid.cols, H = BLOCS_CARTE.hauts;
      let changed = false;
      if (this.has(BLOCS_CARTE.key)) {
        const verre = new Set(serre || []);
        const at = new Map((list || []).map((b) => [b.case, verre.has(b.case) && H.variantes[b.sorte] !== undefined ? 'mur_serre' : b.sorte]));
        // la matière du mur où est percée la porte `b` : celle de ses voisins de gauche ou de
        // droite (un mur horizontal), sinon du dessus ou du dessous, par-delà les autres portes
        // (une porte double) ; une fenêtre : la matière où elle est percée (b.mur, la pierre
        // sans elle) ; une pierre d'angle, une paroi vitrée : on cherche de l'autre côté ;
        // null : pas de mur
        const murs = new Map((list || []).filter((b) => b.mur).map((b) => [b.case, b.mur]));
        const matiere = (k) => {
          const s = at.get(k);
          if (H.fenetres.modeles[s] !== undefined) return murs.get(k) || 'mur_pierre';
          return H.matieresPortes.includes(s) || s === 'mur_serre' ? s : null;
        };
        const murDe = (b, vertical) => {
          const pas = vertical ? cols : 1;
          let repli = null;
          for (const d of [-pas, pas]) {
            let k = b.case + d;
            for (let n = 0; n < 8 && estPorte(at.get(k)) && (vertical || Math.floor(k / cols) === Math.floor(b.case / cols)); n++) k += d;
            if (!vertical && Math.floor(k / cols) !== Math.floor(b.case / cols)) continue;
            const m = matiere(k);
            if (m && m !== 'mur_pierre') return m;
            if (m || H.variantes[at.get(k)] !== undefined) repli = repli || m || at.get(k);
          }
          return repli;
        };
        // (les fenêtres des niveaux percées dans le haut du mur, modèle.blocs : b.fenetresHautes, une par
        // niveau, 1 puis 2 : l'image du bloc de ce niveau, la fenêtre dans la matière du haut de ce mur)
        const fenHaute = (b) => (b.fenetresHautes ? b.fenetresHautes.map((f) => (f ? this.blocImage({ case: b.case, sorte: f, mur: b.dessus || b.sorte }, at, cols) : null)) : null);
        const linteau = (b) => {
          // (au-dessus d'une fenêtre ou d'une porte, des blocs posés : leur mur, raccordé aux voisins)
          if (b.dessus) return { h: b.hauteur || 1, frame: this.blocImage({ case: b.case, sorte: b.dessus }, at, cols) };
          // (rien de posé au-dessus : rien ; le joueur pose les blocs du dessus aux niveaux 1 et 2)
          return null;
        };
        // (sa hauteur ; un bloc dessiné ailleurs, une colonne du silo : silo.js la dessine)
        const haut1 = (b) => (BLOCS_CARTE.ailleurs.includes(b.sorte) ? 1 : b.hauteur || 1);
        for (const b of list || []) {
          seen.add(b.case);
          // (un meuble de la maison : son propre dessin, assets/meuble_<dessin>.png)
          if (b.meuble) { if (this.syncMeuble(b)) changed = true; continue; }
          let [key, f] = this.blocImage({ case: b.case, sorte: at.get(b.case), pleine: b.pleine, mur: b.mur, niveau: b.niveau }, at, cols);
          // (la tente de l'île, docs/jeu.md C18 : son dessin, tente.png, celui du bivouac d'avant)
          if (b.sorte === 'tente' && this.textures.exists('tente')) { key = 'tente'; f = '__BASE'; }
          // (le mobilier de jardin tourné : son image dans ce sens, BLOCS_CARTE.sens ; en miroir vers la gauche)
          const S = BLOCS_CARTE.sens && BLOCS_CARTE.sens[b.sorte], miroir = !!(S && S.miroir[b.sens || 0]);
          if (S) f = S.images[b.sens || 0];
          // (une machine, le panneau, un banc, le coffre… : en définition fine, BLOCS_CARTE.hd)
          [key, f] = this.blocHd(b.sorte, key, f);
          const modele = H.modelesPortes[b.sorte];
          if (verre.has(b.case) && key === H.key && (f === H.porte || f === modele)) f = H.porteSerre;
          // (la porte d'un mur horizontal : le haut de son image est celui du mur voisin)
          else if (key === H.key && f === H.porte && H.portes[murDe(b, false)] !== undefined) f = H.portes[murDe(b, false)];
          // (un modèle de porte : son image dans la matière du mur voisin, la pierre sinon)
          else if (key === H.key && f === modele) f = modele + Math.max(0, H.matieresPortes.indexOf(murDe(b, false)));
          const e = B.get(b.case);
          // (un tonnelet en action : tonnelets.js le fait s'écraser et se relever)
          if (e && e.sorte === b.sorte) e.actif = !!b.actif;
          if (e && e.sorte === b.sorte) {
            // (les flammes du four, la meule qui moud, la lanterne allumée : stepFires, stepLanterns choisissent leur image)
            // (la botteleuse qui travaille, sa bande qui tourne : botteleuse.js)
            const anime = b.sorte === BLOCS_CARTE.feu.sorte || b.sorte === BLOCS_CARTE.meule.sorte || LUMIERES.includes(b.sorte) || (this.botteCycles && this.botteCycles.size && ['botteleuse', 'convoyeur'].includes(b.sorte));
            if ((e.img.frame.name !== f || e.img.texture.key !== key) && !anime) { e.img.setTexture(key, f).setScale(echelleBloc(key)); changed = true; }
            if (e.img.flipX !== miroir) { e.img.setFlipX(miroir); changed = true; }
            e.sens = b.sens || 0;
            const li = linteau(b);
            if (this.syncHauts(e, li ? li.h : haut1(b), li && li.frame, fenHaute(b))) changed = true;
            this.syncDalle(e);
            continue;
          }
          if (e) { e.img.destroy(); this.syncHauts(e, 0); this.syncDalle(e, true); }
          const x = (b.case % cols) * T + T / 2, y = (Math.floor(b.case / cols) + 1) * T;
          const plat = BLOCS_CARTE.plats.includes(b.sorte);
          // (le puits, l'asperseur : leurs propres images, posées par syncWell et syncSprinklers)
          // (le réverbère : son image remontée dans sa case, BLOCS_CARTE.candelabre.pied ; sa profondeur reste celle de la case)
          const img = this.add.image(x, y - piedBloc(b.sorte), key, f).setOrigin(0.5, 1).setDepth(plat ? y - T : y).setVisible(!BLOCS_CARTE.ailleurs.includes(b.sorte));
          // (le portail : son image dépasse de sa case, posée par le milieu du bas de la case ; devant les barrières
          // de sa rangée, sur lesquelles il se rabat ouvert)
          if (key === BLOCS_CARTE.portails.key) img.setOrigin(...BLOCS_CARTE.portails.origine).setDepth(y + 0.5);
          img.setScale(echelleBloc(key)).setFlipX(miroir);
          const ne = { case: b.case, sorte: b.sorte, x, y, img, sens: b.sens || 0, actif: !!b.actif };
          B.set(b.case, ne);
          (this.sonPoses || (this.sonPoses = [])).push(ne);
          const li = linteau(b);
          this.syncHauts(ne, li ? li.h : haut1(b), li && li.frame, fenHaute(b));
          this.syncDalle(ne);
          changed = true;
        }
      }
      let retraits = null;
      for (const [c, e] of B) if (!seen.has(c)) { e.img.destroy(); this.syncHauts(e, 0); this.syncDalle(e, true); B.delete(c); changed = true; retraits = e; }
      // le son d'un bloc posé ou retiré (js/son.js) ; pas au premier dessin de la ferme
      const poses = this.sonPoses || [];
      this.sonPoses = null;
      if (this.blocsVus && global.FermeSon) {
        if (poses.length) { const e = poses[0]; global.FermeSon.joue('pose_' + matiereBloc(e.sorte), { x: e.x, y: e.y }); }
        else if (retraits) global.FermeSon.joue('retrait', { x: retraits.x, y: retraits.y });
      }
      this.blocsVus = true;
      if (changed) {
        this.sunDirty = true;
        this.blocsN = (this.blocsN || 0) + 1;     // (l'intérieur de la maison est à refaire : homeInside)
        if (this.fermier && this.fermier.regrid) this.fermier.regrid();
      }
      this.bati = !!bati;
      this.drawRooms(bati ? pieces : null);
      this.drawConseils(bati ? bati.conseils : null);
      this.syncRang(bati && bati.rang ? bati.rang : 0, pieces, changed);
      this.syncPoseMeuble(bati && bati.meuble);
      this.syncLitsDoubles();
    },

    // Deux lits adulte posés côte à côte (la même rangée, l'un juste à droite de l'autre) : un
    // lit deux places (BLOCS_CARTE.litDouble), dessiné par l'image de celui de gauche sur les deux
    // cases ; celle de droite se cache. Ils restent deux lits (deux couchages) ; seul, chacun
    // reprend son dessin.
    syncLitsDoubles() {
      const B = this.blocks, D = BLOCS_CARTE.litDouble, cols = this.grid.cols;
      if (!B || !this.textures.exists('meuble_' + D.double)) return;
      // (deux lits de face seulement : un lit tourné garde son dessin, A-1)
      const est = (e) => e && e.lit && e.dessin === D.seul && !e.sens && e.img && e.img.active;
      // (A-3 : deux lits de la même couleur ; le lit deux places, recoloré comme eux)
      const lits = [...B.values()].filter(est).sort((a, b) => a.case - b.case);
      const pris = new Set();
      for (const e of lits) e.paire = null;
      for (const e of lits) {
        const v = B.get(e.case + 1);
        if (pris.has(e.case) || e.case % cols === cols - 1 || !est(v) || pris.has(v.case) || (v.variante || null) !== (e.variante || null)) continue;
        pris.add(e.case); pris.add(v.case);
        e.paire = { gauche: true, autre: v };
        v.paire = { gauche: false, autre: e };
      }
      let change = false;
      for (const e of lits) {
        const teinte = (k) => this.imageMeuble(k, e.variante, e.couleurs);
        const [[key, ech], x, vu] = !e.paire ? [teinte('meuble_' + D.seul), e.x, true] : e.paire.gauche ? [teinte('meuble_' + D.double), e.x + T / 2, true] : [teinte('meuble_' + D.seul), e.x, false];
        if (e.img.texture.key !== key || e.img.x !== x || e.img.visible !== vu) { e.img.setTexture(key).setScale(ech).setX(x).setVisible(vu); change = true; }
      }
      if (change) this.sunDirty = true;
    },

    // La pose d'un meuble (modèle.bati.meuble : { grille, etage, apercu: { case, dessin, largeur,
    // hauteur, plat, ok } | null }, js/ui/chantier.js ; etage : à l'étage) : un quadrillage sur la carte, et
    // l'aperçu du meuble calé sur la grille (son dessin, transparent ; ses cases encadrées),
    // vert s'il tient là, rouge sinon. null : rien.
    syncPoseMeuble(m) {
      const P = BLOCS_CARTE.poseMeuble, cols = this.grid.cols;
      if (!this.grilleGfx) {
        const g = this.grilleGfx = this.add.graphics().setDepth(BLOCS_CARTE.voileDepth + 0.01).setVisible(false);
        g.lineStyle(P.trait, P.grille, P.grilleAlpha);
        for (let c = 0; c <= cols; c++) g.lineBetween(c * T, 0, c * T, this.world.h);
        for (let r = 0; r <= Math.ceil(this.world.h / T); r++) g.lineBetween(0, r * T, this.world.w, r * T);
      }
      // (à l'étage : la grille et l'aperçu remontés comme lui, BLOCS_CARTE.etage.dy)
      const lift = m && m.etage ? BLOCS_CARTE.etage.dy : 0;
      this.grilleGfx.setVisible(!!(m && m.grille)).setY(-lift).setDepth(lift ? this.etageZ(9997) : BLOCS_CARTE.voileDepth + 0.01);
      const a = m && m.apercu, cle = a ? JSON.stringify(a) + lift : '';
      if (cle === (this.apercuCle || '')) return;
      this.apercuCle = cle;
      if (this.apercu) { this.apercu.img && this.apercu.img.destroy(); this.apercu.cadre.destroy(); this.apercu = null; }
      if (!a) return;
      const col = a.case % cols, row = Math.floor(a.case / cols), couleur = a.ok ? P.ok : P.non;
      const x0 = col * T, y1 = (row + 1) * T - lift, w = a.largeur * T, h = a.hauteur * T;
      const cadre = this.add.graphics().setDepth(this.etageZ(9998));
      cadre.fillStyle(couleur, P.fond).fillRect(x0, y1 - h, w, h);
      cadre.lineStyle(1, couleur, 1).strokeRect(x0 + 0.5, y1 - h + 0.5, w - 1, h - 1);
      // (tourné : sa vue de dos ou de profil, en miroir vers la gauche)
      const vu = 'meuble_' + a.dessin + (a.vue || ''), [key, ech] = this.imageMeuble(this.textures.exists(vu) ? vu : 'meuble_' + a.dessin, a.variante, a.couleurs);
      const img = this.textures.exists(key)
        ? this.add.image(Math.round((col + a.largeur / 2) * T), y1 - 1, key).setOrigin(0.5, 1).setScale(ech).setAlpha(P.alpha).setTint(a.ok ? 0xffffff : P.non).setDepth(this.etageZ(9998.5)).setFlipX(!!a.miroir)
        : null;
      // (ce que le doigt attrape pour le faire glisser : ses cases et son dessin, meubleSous)
      const b = img ? img.getBounds() : null;
      this.apercu = { img, cadre, case: a.case, x0: Math.min(x0, b ? b.x : x0), y0: Math.min(y1 - h, b ? b.y : y1 - h), x1: Math.max(x0 + w, b ? b.right : x0), y1 };
    },

    // L'aperçu du meuble sous ce point (sa case), ou null : un glissement parti de lui le
    // déplace (js/farm-stage.js, drag.meuble).
    meubleSous(wx, wy) {
      const a = this.apercu;
      return a && wx >= a.x0 && wx <= a.x1 && wy >= a.y0 && wy <= a.y1 ? a.case : null;
    },

    // En mode Construire, au niveau `n` où l'on rehausse les murs (0 : aucun) : un voile sombre
    // sur la ferme ; devant lui, le rang n des murs (leur bloc à cette hauteur), le rang n - 1
    // plus pâle, les autres presque invisibles (BLOCS_CARTE.rang) ; les cases où poser le bloc
    // suivant (le dessus des murs hauts de n blocs) et les pièces closes, remontées à la hauteur
    // du niveau. Un appui vise cette hauteur (etagePoint).
    syncRang(n, pieces, changed) {
      const R = BLOCS_CARTE.rang, dy = BLOCS_CARTE.etage.dy, cols = this.grid.cols;
      // (le bloc en main compte : les cases où il se pose ne sont pas en rouge)
      // (les sols du niveau : au niveau 1, modèle.solsEtage ; plus haut, modèle.solsHauts)
      const m = this.ctx.lastModel;
      const solsHaut = n === 1 ? (m && m.solsEtage) || [] : ((m && m.solsHauts) || []).filter((q) => q.niveau === n);
      const cle = JSON.stringify(pieces) + (m && m.bati ? m.bati.sorte : '') + JSON.stringify(solsHaut);
      if (n === (this.rang || 0) && !changed && (!n || this.rangCle === cle)) return;
      const avant = this.rangImgs || [];
      for (const i of avant) if (i.active) i.setDepth(i.rangZ).setAlpha(1);
      this.rangImgs = [];
      this.rang = n;
      this.rangCle = n ? cle : '';
      if (this.rangGfx) this.rangGfx.clear();
      if (this.rangManque) this.rangManque.clear();
      for (const i of this.rangSols || []) i.destroy();
      this.rangSols = [];
      if (this.rangVoile) this.rangVoile.setVisible(!!n);
      if (!n) return;
      if (!this.rangVoile) this.rangVoile = this.add.rectangle(0, 0, this.world.w, this.world.h, BLOCS_CARTE.etage.voile, R.voile).setOrigin(0);
      this.rangVoile.setDepth(this.etageVoileZ()).setVisible(true);
      if (!this.rangGfx) this.rangGfx = this.add.graphics();
      const g = this.rangGfx.setDepth(this.etageZ(0));
      g.fillStyle(BLOCS_CARTE.voile, BLOCS_CARTE.voileAlpha * 0.6);
      for (const p of pieces || []) for (const c of p) g.fillRect((c % cols) * T, Math.floor(c / cols) * T - n * dy, T, T);
      // les sols posés à ce niveau (raccordés aux leurs, comme en bas : syncFloors)
      if (this.has(BLOCS_CARTE.key)) {
        const at = new Map(solsHaut.map((q) => [q.case, q.sorte]));
        for (const [c, so] of at) {
          const col = c % cols, est = (k) => at.get(k) === so;
          const mq = (est(c - cols) ? 1 : 0) + (col < cols - 1 && est(c + 1) ? 2 : 0) + (est(c + cols) ? 4 : 0) + (col > 0 && est(c - 1) ? 8 : 0);
          const f = (BLOCS_CARTE.modelesSols[so] !== undefined ? BLOCS_CARTE.modelesSols[so] : BLOCS_CARTE.sols) + mq;
          const y = (Math.floor(c / cols) + 1) * T;
          this.rangSols.push(this.add.image(col * T + T / 2, y - n * dy, BLOCS_CARTE.key, f).setOrigin(0.5, 1).setDepth(this.etageZ(y - T - 0.5)));
        }
      }
      g.fillStyle(R.place, R.placeAlpha);
      for (const e of (this.blocks || new Map()).values()) {
        if (e.cases) continue;
        const rangs = [e.img, ...(e.hauts || [])];
        // (remis : les blocs du dessus juste devant lui ; sa profondeur en bas, même s'il est devant le voile de
        // l'étage : js/carte/ferme/etage.js profondeurBase)
        const z0 = this.profondeurBase ? this.profondeurBase(e.img.depth) : e.img.depth;
        rangs.forEach((i, k) => {
          i.rangZ = z0 + 0.01 * k;
          i.setDepth(i.rangZ);
          this.rangImgs.push(i);
          if (k === n || k === n - 1) i.setDepth(this.etageZ(i.rangZ)).setAlpha(k === n ? 1 : R.dessous);
          else i.setAlpha(R.autres);
        });
        // (un mur haut de n blocs : la place du bloc suivant)
        if (e.img.texture.key === BLOCS_CARTE.hauts.key && rangs.length === n) g.fillRect(e.x - T / 2, e.y - T - n * dy, T, T);
      }
      // un mur pas plus haut que le niveau, à côté d'un mur plus haut que lui (un trou dans un
      // mur rehaussé : vu de 3/4, les blocs de ses voisins le cachent) : en rouge, à la place de
      // son bloc suivant
      const B = this.blocks || new Map();
      const mur = (e) => e && !e.cases && e.img.texture.key === BLOCS_CARTE.hauts.key;
      const h = (e) => 1 + (e.hauts || []).length;
      // (devant les murs : les blocs des voisins ne le cachent pas)
      if (!this.rangManque) this.rangManque = this.add.graphics();
      const gm = this.rangManque.setDepth(this.etageZ(9999)).clear();
      gm.fillStyle(R.manque, R.manqueAlpha);
      // (une case où le bloc en main se pose : en blanc, js/farm-stage.js syncConstructible)
      const T0 = this.ctx.bridge && this.ctx.bridge.trace;
      for (const e of B.values()) {
        if (!mur(e) || h(e) > n) continue;
        if (T0 && T0.posable(e.case) === 'ok') continue;
        let haut = false;
        for (let dr = -1; dr <= 1 && !haut; dr++) for (let dc = -1; dc <= 1; dc++) { const v = B.get(e.case + dr * cols + dc); if (v !== e && mur(v) && h(v) > h(e)) { haut = true; break; } }
        if (haut) gm.fillRect(e.x - T / 2, e.y - T - h(e) * dy, T, T);
      }
    },

    // Les blocs du dessus d'un mur rehaussé (`h` blocs de haut ; 0 : tous ôtés) : son image,
    // BLOCS_CARTE.etage.dy px plus haut par bloc, devant celle du dessous (`image` : [clé, image]
    // à la place de la sienne : le mur posé au-dessus d'une fenêtre ou d'une porte). Renvoie vrai s'ils ont changé.
    syncHauts(e, h, image, parRang) {
      const L = e.hauts || [], dy = BLOCS_CARTE.etage.dy, want = Math.max(0, h - 1);
      const [key, f] = image || [e.img.texture.key, e.img.frame.name];
      // (`parRang` : l'image du bloc de chaque niveau (0 : le niveau 1), quand elle diffère des autres : une
      // fenêtre de ce niveau)
      const de = (k) => (parRang && parRang[k] ? parRang[k] : [key, f]);
      let changed = false;
      while (L.length > want) { L.pop().destroy(); changed = true; }
      while (L.length < want) {
        const k = L.length + 1, [kk, ff] = de(k - 1);
        L.push(this.add.image(e.x, e.y - dy * k, kk, ff).setOrigin(0.5, 1).setDepth((this.profondeurBase ? this.profondeurBase(e.img.depth) : e.img.depth) + 0.01 * k));
        changed = true;
      }
      L.forEach((i, k) => { const [kk, ff] = de(k); if (i.frame.name !== ff || i.texture.key !== kk) i.setTexture(kk, ff); });
      e.hauts = L;
      e.hauteur = h;
      e.img.hauts = L;
      return changed;
    },

    // La dalle sous un mur (ou une fenêtre) : sa case au sol, dans la matière et la couleur du
    // dessus du mur (les DALLE.h premières rangées de son image, étirées sur la case), sous tout
    // le reste. Sous une porte, un seuil : la même dalle (le dessus du mur de part et d'autre),
    // traversée d'une planche de chêne là où passe la porte (DALLE.seuil). Quand le mur ou la
    // porte s'efface devant le personnage (stepMurs), c'est elle qu'on voit, et non l'herbe.
    // `ote` : le bloc s'en va, sa dalle aussi.
    syncDalle(e, ote) {
      const H = BLOCS_CARTE.hauts;
      const ok = !ote && e.img && e.img.active && e.img.texture.key === H.key;
      const porte = ok && estPorte(e.sorte);
      const f = ok && (porte || H.variantes[e.sorte] !== undefined) ? e.img.frame.name : null;
      if (e.dalle && e.dalle.f === f) return;
      if (e.dalle) { e.dalle.img.destroy(); e.dalle = null; }
      if (f === null) return;
      const key = (porte ? 'seuil_' : 'dalle_') + H.key + '_' + f;
      if (!this.textures.exists(key)) {
        const src = this.textures.getFrame(H.key, f), cv = this.textures.createCanvas(key, T, T), g = cv.context;
        g.imageSmoothingEnabled = false;
        g.drawImage(src.source.image, src.cutX, src.cutY, T, DALLE.h, 0, 0, T, T);
        if (porte) {
          // (le seuil : une planche couchée, son arête claire, son ombre, les deux joints)
          const S = DALLE.seuil;
          g.fillStyle = S.bois; g.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
          g.fillStyle = S.clair; g.fillRect(S.x0, S.y0, S.x1 - S.x0, 1);
          g.fillStyle = S.sombre; g.fillRect(S.x0, S.y1 - 1, S.x1 - S.x0, 1);
          g.fillRect(S.x0, S.y0, 1, S.y1 - S.y0); g.fillRect(S.x1 - 1, S.y0, 1, S.y1 - S.y0);
        }
        cv.refresh();
      }
      const x = e.x - T / 2, y = e.y - T;
      e.dalle = { f, img: this.add.image(x, y, key).setOrigin(0, 0).setDepth(DALLE.profondeur) };
      e.dalle.img.fixe = true;   // (fiche 26 : décor fixe, decor.js cullScene)
    },

    // Un meuble posé (modèle.blocs : b.meuble = { dessin, largeur, hauteur, bloque, plat, lit }) :
    // son dessin (assets/meuble_<dessin>.png) en bas au milieu des cases qu'il couvre (sa case,
    // puis vers la droite et vers le haut) ; un tapis à plat sous le reste, même sous la paillasse (ou
    // l'escalier) de la rangée juste au-dessus, où son dessin déborde ; un lit un peu plus bas que ce qui
    // est debout (le dormeur passe devant sa tête). Renvoie vrai s'il a changé.
    syncMeuble(b) {
      const B = this.blocks, M = b.meuble, e = B.get(b.case);
      // (tourné : sa vue de dos ou de profil, en miroir vers la gauche ; js/ui/stage.js meubleDe)
      // (A-3 : dans sa couleur, l'image recolorée au premier besoin : imageTeinte ; sa version fine, s'il en a une)
      const tourne = 'meuble_' + M.dessin + (M.vue || ''), [key, ech] = this.imageMeuble(this.textures.exists(tourne) ? tourne : 'meuble_' + M.dessin, M.variante, M.couleurs);
      const sens = M.sens || 0, variante = M.variante || null;
      if (e && e.sorte === b.sorte && e.dessin === M.dessin && (e.sens || 0) === sens && (e.variante || null) === variante) return false;   // (l'image suit son contenu)
      if (e) e.img.destroy();
      B.delete(b.case);
      if (!this.textures.exists(key)) return !!e;
      const cols = this.grid.cols, col = b.case % cols, row = Math.floor(b.case / cols);
      const x = Math.round((col + M.largeur / 2) * T), y = (row + 1) * T;
      const depth = M.plat ? y - T * (M.hauteur + 1) - 0.5 : M.lit ? y - T / 2 : y;
      const img = this.add.image(x, y - 1, key).setOrigin(0.5, 1).setDepth(depth).setFlipX(!!M.miroir).setScale(ech);
      const cases = [];
      for (let dy = 0; dy < M.hauteur; dy++) for (let dx = 0; dx < M.largeur; dx++) cases.push(b.case - dy * cols + dx);
      B.set(b.case, { case: b.case, sorte: b.sorte, x, y, img, cases, bloque: M.bloque, plat: M.plat, lit: M.lit, dessin: M.dessin, sens, variante, couleurs: M.couleurs || null });
      return true;
    },

    // Les tableaux accrochés aux murs (modèle.tableaux : [{ case, dessin }]) : sur la face du mur
    // (BLOCS_CARTE.tableau.dy px au-dessus du bas de sa case), juste devant lui ; ils s'effacent
    // avec lui (stepMurs : img.tableau).
    syncTableaux(list) {
      if (!this.tableaux) this.tableaux = new Map();
      const M = this.tableaux, cols = this.grid.cols, seen = new Set();
      for (const t of list || []) {
        const [key, ech] = this.meubleHd('meuble_' + t.dessin);
        if (!this.textures.exists(key)) continue;
        seen.add(t.case);
        let e = M.get(t.case);
        if (e && e.key !== key) { e.img.destroy(); e = null; }
        if (!e) {
          const x = (t.case % cols) * T + T / 2, y = (Math.floor(t.case / cols) + 1) * T;
          e = { key, img: this.add.image(x, y - BLOCS_CARTE.tableau.dy, key).setOrigin(0.5, 1).setScale(ech).setDepth(y + 0.5) };
          M.set(t.case, e);
        }
        const mur = this.blocks && this.blocks.get(t.case);
        if (mur) mur.img.tableau = e.img;
      }
      for (const [c, e] of M) if (!seen.has(c)) { e.img.destroy(); M.delete(c); }
    },

    // Ce qui est posé sur une table (modèle.surTables : [{ case, dessin, table (la case de la table), dy }]) : sur son
    // dessus (dy px au-dessus du bas de la case de devant de la table, ATELIER.BLOCS[].plateau, et FOND px plus haut
    // par rangée vers le fond), juste devant la table.
    syncSurTables(list) {
      if (!this.surTables) this.surTables = new Map();
      const M = this.surTables, cols = this.grid.cols, seen = new Set();
      for (const t of list || []) {
        const [key, ech] = this.meubleHd('meuble_' + t.dessin);
        if (!this.textures.exists(key)) continue;
        seen.add(t.case);
        const table = this.blocks && this.blocks.get(t.table);
        // (une rangée vers le fond : le dessus monte de FOND px, pas d'une case entière ; la vue de haut à 45°)
        const rang = Math.floor(t.table / cols), fond = rang - Math.floor(t.case / cols);
        const x = (t.case % cols) * T + T / 2, y = (rang + 1) * T - t.dy - fond * BLOCS_CARTE.plateau.fond;
        const z = (table ? table.img.depth : (rang + 1) * T) + 0.2;
        let e = M.get(t.case);
        if (e && (e.key !== key || e.y !== y || e.z !== z)) { e.img.destroy(); e = null; }
        if (!e) {
          e = { key, y, z, img: this.add.image(x, y, key).setOrigin(0.5, 1).setScale(ech).setDepth(z) };
          M.set(t.case, e);
        }
      }
      for (const [c, e] of M) if (!seen.has(c)) { e.img.destroy(); M.delete(c); }
    },

    // Les rosiers grimpants (modèle.grimpants : [{ case, coloris }], la case de leur mur) : sur la face du
    // mur, aussi hauts que lui (une image par bloc de sa hauteur, BLOCS_CARTE.etage.dy px plus haut à chaque
    // bloc, comme le mur rehaussé), juste devant lui ; chaque image s'efface avec le bloc du mur qu'elle
    // couvre (stepMurs : img.tableau).
    // Les papiers peints (modèle : papiers, papiersEtage, papiersNiveau2 : [{ case du mur, frame }], js/engine/papiers.js) :
    // chacun sur la face du mur du fond d'une pièce, les 30 px du bas de l'image du mur, juste devant lui
    // (BLOCS_CARTE.papiers.dz) ; à l'étage, sur la face du mur rehaussé (son image du niveau 1, e.hauts[0])
    // ou du mur posé à l'étage (etageMurs, js/carte/ferme/etage.js). Ils s'effacent avec le mur (stepMurs :
    // img.papier). Refaits quand l'image du mur change.
    // La profondeur d'un papier peint : juste devant son mur (BLOCS_CARTE.papiers.dz) ; un mur passé devant
    // le voile de l'étage a ses profondeurs à l'échelle d'etageZ (1e-5 par unité) : l'écart aussi.
    papierZ(mur) {
      const dz = BLOCS_CARTE.papiers.dz;
      return mur.depth + (this.etageVoileZ && mur.depth > this.etageVoileZ() ? dz * 1e-5 : dz);
    },
    syncPapiers(bas, haut, haut2) {
      const P = BLOCS_CARTE.papiers;
      if (!this.papiers) this.papiers = new Map();
      const M = this.papiers, seen = new Set(), dy = BLOCS_CARTE.etage.dy;
      if (!this.textures.exists(P.key)) return;
      // (une porte : le motif troué autour d'elle, rangé après les motifs pleins ; une porte vue de chant, rien)
      const portes = this.imagesDePortes(), motifs = (this.textures.get(P.key).frameTotal - 1) / 2;
      const pose = (cle, mur, x, y, p) => {
        if (!mur || !mur.active) return;
        if (p.porte && !portes.has(mur.texture.key + ':' + mur.frame.name)) return;
        const frame = p.frame + (p.porte ? motifs : 0);
        seen.add(cle);
        let e = M.get(cle);
        if (e && (e.mur !== mur || e.frame !== frame || e.y !== y)) { e.img.destroy(); e = null; }
        if (!e) {
          e = { mur, frame, y, img: this.add.image(x, y, P.key, frame).setOrigin(0.5, 1).setDepth(this.papierZ(mur)).setAlpha(mur.alpha) };
          M.set(cle, e);
        }
        mur.papier = e.img;
        e.img.setDepth(this.papierZ(mur)).setVisible(mur.visible);
      };
      for (const p of bas || []) {
        const e = this.blocks && this.blocks.get(p.case);
        if (e && e.img.texture.key === BLOCS_CARTE.hauts.key) pose('0:' + p.case, e.img, e.x, e.y, p);
      }
      // (à l'étage et au niveau 2 : le mur posé à ce niveau, sinon le bloc de ce rang du mur rehaussé)
      [haut, haut2].forEach((liste, i) => {
        const n = i + 1, murs = n === 1 ? this.etageMurs : this.etageMurs2;
        for (const p of liste || []) {
          const e = this.blocks && this.blocks.get(p.case), em = murs && murs.get(p.case);
          if (em) pose(n + ':' + p.case, em.img, em.x, em.img.y, p);
          else if (e && e.hauts && e.hauts[n - 1]) pose(n + ':' + p.case, e.hauts[n - 1], e.x, e.y - n * dy, p);
        }
      });
      for (const [c, e] of M) if (!seen.has(c)) { e.img.destroy(); M.delete(c); }
    },

    // Les potelets (modèle.potelets : par niveau, [{ case du mur, demi, sorte, g, d }], js/engine/potelets.js) : un poteau
    // de bois et ses jambes de force sur la face du mur du fond d'une pièce, posés comme les papiers peints, juste
    // devant eux ; ils s'effacent avec leur mur (stepMurs : img.potelets) et suivent sa profondeur (etage.js).
    poteletZ(mur) {
      return this.papierZ(mur) + (this.papierZ(mur) - mur.depth) * (BLOCS_CARTE.potelets.dz / BLOCS_CARTE.papiers.dz - 1);
    },
    syncPotelets(niveaux) {
      const P = BLOCS_CARTE.potelets, dy = BLOCS_CARTE.etage.dy;
      if (!this.potelets) this.potelets = new Map();
      const M = this.potelets, seen = new Set();
      if (!this.textures.exists(P.key)) return;
      const pose = (cle, mur, x, y, p) => {
        if (!mur || !mur.active || mur.texture.key !== BLOCS_CARTE.hauts.key) return;
        const S = P.sortes[p.sorte], frame = S.image + (p.g ? S.g : 0) + (p.d ? S.d : 0);
        seen.add(cle);
        let e = M.get(cle);
        if (e && (e.mur !== mur || e.frame !== frame || e.y !== y)) { this.oteDuMur(e); e = null; }
        if (!e) {
          const img = this.add.image(x - T / 2 + (p.demi * T) / 2, y, P.key, frame).setOrigin(S.ancre, 1).setScale(BLOCS_CARTE.hd.echelle).setAlpha(mur.alpha);
          M.set(cle, (e = { mur, frame, y, img }));
          (mur.potelets = mur.potelets || []).push(img);
        }
        e.img.setDepth(this.poteletZ(mur)).setVisible(mur.visible);
      };
      (niveaux || []).forEach((liste, n) => {
        const murs = n === 1 ? this.etageMurs : n === 2 ? this.etageMurs2 : null;
        for (const p of liste) {
          const cle = n + ':' + p.case + ':' + p.demi, e = this.blocks && this.blocks.get(p.case), em = murs && murs.get(p.case);
          if (!n) { if (e) pose(cle, e.img, e.x, e.y, p); }
          else if (em) pose(cle, em.img, em.x, em.img.y, p);
          else if (e && e.hauts && e.hauts[n - 1]) pose(cle, e.hauts[n - 1], e.x, e.y - n * dy, p);
        }
      });
      for (const [c, e] of M) if (!seen.has(c)) { this.oteDuMur(e); M.delete(c); }
    },
    oteDuMur(e) {
      if (e.mur.potelets) e.mur.potelets = e.mur.potelets.filter((i) => i !== e.img);
      e.img.destroy();
    },

    // Les guirlandes lumineuses (modèle.guirlandes : [{ case, coloris }], la case de leur mur) : un segment en
    // haut de la face extérieure du mur, au bloc le plus haut (BLOCS_CARTE.guirlandes.dy px sous le haut de sa
    // face), juste devant lui ; il s'efface avec ce bloc (stepMurs : img.tableau). Le soir, stepLanterns les
    // allume (leurs images allumées, leur lueur).
    syncGuirlandes(list) {
      if (!this.guirlandes) this.guirlandes = new Map();
      const G = BLOCS_CARTE.guirlandes, M = this.guirlandes, cols = this.grid.cols, seen = new Set(), dy = BLOCS_CARTE.etage.dy;
      if (!this.textures.exists(G.key)) return;
      const hFace = dy;   // (l'image d'un mur : son dessus, puis sa face de dy px en bas)
      for (const t of list || []) {
        const mur = this.blocks && this.blocks.get(t.case);
        const h = (mur && mur.hauteur) || 1, rang = G.coloris[t.coloris] || 0, cle = rang + ':' + h;
        seen.add(t.case);
        let e = M.get(t.case);
        if (e && e.cle !== cle) { e.img.destroy(); e = null; }
        if (!e) {
          const x = (t.case % cols) * T + T / 2, bas = (Math.floor(t.case / cols) + 1) * T - dy * (h - 1);
          const y = bas - hFace + G.dy;
          const d = mur ? mur.img.depth : bas;
          e = { cle, coloris: t.coloris, base: rang * 3, x, y, img: this.add.image(x, y, G.key, rang * 3).setOrigin(0.5, 0).setDepth(d + G.dz + 0.01 * (h - 1)) };
          M.set(t.case, e);
        }
        if (mur) { const m = h > 1 ? (mur.hauts || [])[h - 2] : mur.img; if (m) m.tableau = e.img; }
      }
      for (const [c, e] of M) if (!seen.has(c)) { e.img.destroy(); M.delete(c); }
    },

    syncGrimpants(list) {
      if (!this.grimpants) this.grimpants = new Map();
      const G = BLOCS_CARTE.grimpants, M = this.grimpants, cols = this.grid.cols, seen = new Set(), dy = BLOCS_CARTE.etage.dy;
      if (!this.textures.exists(G.key)) return;
      for (const t of list || []) {
        const mur = this.blocks && this.blocks.get(t.case);
        const h = (mur && mur.hauteur) || 1, f = G.coloris[t.coloris] || 0, cle = f + ':' + h;
        seen.add(t.case);
        let e = M.get(t.case);
        if (e && e.cle !== cle) { e.imgs.forEach((i) => i.destroy()); e = null; }
        if (!e) {
          const x = (t.case % cols) * T + T / 2, y = (Math.floor(t.case / cols) + 1) * T;
          const d = mur ? mur.img.depth : y;
          // (d'un bloc à l'autre, le dessin retourné : la répétition se voit moins)
          e = { cle, imgs: Array.from({ length: h }, (_, k) => this.add.image(x, y - dy * k, G.key, f).setOrigin(0.5, 1).setFlipX(k % 2 === 1).setDepth(d + 0.005 + 0.01 * k)) };
          M.set(t.case, e);
        }
        if (mur) e.imgs.forEach((i, k) => { const m = k ? (mur.hauts || [])[k - 1] : mur.img; if (m) m.tableau = i; });
      }
      for (const [c, e] of M) if (!seen.has(c)) { e.imgs.forEach((i) => i.destroy()); M.delete(c); }
    },

    // Le four qui cuit (modèle.fourAllume) : ses flammes bougent, une image de
    // BLOCS_CARTE.feu après l'autre (le four redessiné, sur deux cases : BLOCS_CARTE.feu.images) ; éteint, il
    // reprend son image (le four redessiné : BLOCS_CARTE.feu.eteint, le fond du foyer sombre). De même la meule quand le
    // Moulin moud (modèle.meuleTourne, BLOCS_CARTE.meule) : elle tourne, ou s'arrête. Et la cuisinière qui cuit
    // (modèle.cuisineAllumee, BLOCS_CARTE.cuisine) : son feu et les flammes sous la marmite bougent (la vapeur :
    // vapeur.js) ; « animations réduites » : le feu pris, immobile.
    // (fiches I5a, I5b : les images des établis des commerces ouverts, BLOCS_CARTE.commerces : image → son réglage)
    etablisAnimes() {
      if (!this.animesCommerces) this.animesCommerces = new Map(Object.values(BLOCS_CARTE.commerces || {}).flatMap((A) => A.images.map((k) => [k, A])));
      return this.animesCommerces;
    },

    stepFires(time) {
      if (!this.blocks) return;
      const Fe = BLOCS_CARTE.feu, M = BLOCS_CARTE.meule, Cu = BLOCS_CARTE.cuisine;
      const image = (A, on) => (on ? A.frames[Math.floor(time * A.fps / 1000) % A.frames.length] : BLOCS_CARTE.frames[A.sorte]);
      const feu = image(Fe, this.fireOn), meule = image(M, this.meuleOn && !F.reducedMotion());
      const cuisine = this.cuisineOn ? (F.reducedMotion() ? Cu.frames[0] : image(Cu, true)) : BLOCS_CARTE.frames[Cu.sorte];
      // (le four redessiné, dessiné comme un meuble : son image éteinte, ou celle de son feu)
      const four = this.fireOn ? Fe.images[Math.floor(time * Fe.fps / 1000) % Fe.images.length] : Fe.eteint;
      // (fiches I5a, I5b, I5c : l'établi d'un commerce ouvert, BLOCS_CARTE.commerces : les braises de la forge rougeoient, ses
      // images alternent au hasard ; le feu du four du boulanger danse et le rouet de la mercerie tourne, les leurs défilent
      // dans l'ordre)
      const calmeF = F.reducedMotion(), animes = this.etablisAnimes();
      // (et ceux des niveaux du dessus, js/carte/ferme/etage.js : etageStations)
      for (const e of [...this.blocks.values(), ...(this.etageStations || [])]) {
        if (!e.img || !e.img.active) continue;
        const Ac = e.dessin && animes.get(e.dessin);
        if (Ac) {
          if (!calmeF && (!e.animT || time >= e.animT)) {
            e.animT = time + (Ac.suite ? 1 : 0.5 + Math.random()) * 1000 / Ac.fps;
            e.animF = Ac.suite ? ((e.animF || 0) + 1) % Ac.images.length : Math.floor(Math.random() * Ac.images.length);
          }
          const k = 'meuble_' + Ac.images[calmeF ? 0 : e.animF || 0];
          if (e.img.texture.key !== k && this.textures.exists(k)) e.img.setTexture(k);
          continue;
        }
        if (e.sorte === Fe.sorte && e.dessin) {
          const [k4, ech] = this.meubleHd(four);
          if (e.img.texture.key !== k4 && this.textures.exists(k4)) e.img.setTexture(k4).setScale(ech);
          continue;
        }
        const f = e.sorte === Fe.sorte ? feu : e.sorte === M.sorte ? meule : e.sorte === Cu.sorte ? cuisine : null;
        if (f !== null) this.peindreBloc(e.img, e.sorte, f);
      }
    },

    // Les réverbères (BLOCS_CARTE.candelabre, fiche 15) : éteints le jour ; quand la nuit tombe, ils s'allument, leurs
    // deux images alternent au hasard (leur lueur vacille) et chacun pose sa lumière
    // dans le voile de l'heure (CarteKit.voile, eclaire : une flaque sur l'herbe, chaude, et
    // la lueur de la vitre), qui vacille un peu ; un petit halo par-dessus (WebGL).
    // Les surcouches animées d'un décor (C : BLOCS_CARTE.fontaine, l'eau qui coule ; BLOCS_CARTE.ornement, les
    // pétales qui tombent ; BLOCS_CARTE.sapin, ses guirlandes ; BLOCS_CARTE.citrouilles, la bougie ; BLOCS_CARTE.bulles, les bulles de la machine ; C.dessins, ou
    // C.prefixe et C.modeles : quels dessins, dans quelle rangée) : jour et nuit, une image par-dessus le décor, au même endroit, sa rangée selon le
    // modèle, défile ; fixe en mode réduit.
    stepSurcouches(liste, C, dt) {
      if (!liste.length || !this.textures.exists(C.key)) return;
      const calme = global.CarteKit.reduit();
      for (const e of liste) {
        const rang = C.dessins ? C.dessins.indexOf(e.dessin) : C.modeles.indexOf(String(e.dessin).replace(C.prefixe, ''));
        if (rang < 0) continue;
        if (!e.eau || !e.eau.active || e.eau.x !== e.img.x || e.eau.y !== e.img.y) {
          if (e.eau) e.eau.destroy();
          // (`fins` : un modèle au dessin fin, sa planche à lui, d'une seule rangée)
          const f = C.fins && C.fins[e.dessin], fin = f && this.textures.exists(f.key) ? f : null;
          e.eauRang = fin ? 0 : rang;
          e.eau = this.add.image(e.img.x, e.img.y, (fin || C).key, e.eauRang * C.images).setScale(fin ? BLOCS_CARTE.hd.echelle : 1).setOrigin(0.5, 1).setDepth(e.img.depth + 0.01);
          e.eauT = Math.random() / C.fps; e.eauF = Math.floor(Math.random() * C.images);
          e.img.once('destroy', () => { if (e.eau) { e.eau.destroy(); e.eau = null; } });
        }
        if (!calme && (e.eauT -= dt) <= 0) { e.eauT = 1 / C.fps; e.eauF = (e.eauF + 1) % C.images; }
        e.eau.setVisible(e.img.visible).setAlpha(e.img.alpha).setFrame(e.eauRang * C.images + (calme ? 0 : e.eauF));
      }
    },

    stepLanterns(time, dt) {
      const V = this.lumiere;
      // (les lumières posées : relevées parmi tous les blocs quand ils changent (blocsN), pas à chaque image)
      if (this.lumieresN !== this.blocsN || !this.lumieresPosees) {
        this.lumieresN = this.blocsN;
        this.lumieresPosees = [];
        for (const e of (this.blocks || new Map()).values()) if (LUMIERES.includes(e.sorte)) this.lumieresPosees.push(e);
      }
      const list = this.lumieresPosees.filter((e) => e.img && e.img.active);
      // (et celles de l'étage, js/carte/ferme/etage.js)
      // (le niveau 2 : seulement quand on le voit, js/carte/ferme/etage.js stepEtage)
      const vu = (e) => e.img && e.img.active && (e.niveau !== 2 || e.img.visible);
      for (const e of this.etageLumieres || []) if (vu(e)) list.push(e);
      // (cachées : leurs halos et leur feu aussi)
      for (const e of [...(this.etageLumieres || []), ...(this.etageLampes || []), ...(this.etageCheminees || [])]) {
        if (e.niveau !== 2 || vu(e)) continue;
        for (const k of ['halo', 'haloLampe', 'haloFeu', 'feu']) if (e[k] && e[k].active) e[k].setVisible(false);
      }
      // (les lampes de chevet, en bas et à l'étage : BLOCS_CARTE.lampeChevet)
      // (le perf, lot 4 : les blocs parcourus une seule fois par image pour toutes ces listes, et non sept fois)
      const LC = BLOCS_CARTE.lampeChevet, lampes = [], forges = [], cheminees = [], animes = this.etablisAnimes();
      const SURC = [BLOCS_CARTE.fontaine, BLOCS_CARTE.ornement, BLOCS_CARTE.sapin, BLOCS_CARTE.citrouilles, BLOCS_CARTE.bulles], surc = SURC.map(() => []);
      for (const e of (this.blocks || new Map()).values()) {
        if (!e.img) continue;
        const d = String(e.dessin || '');
        if (LC.dessins.includes(e.dessin)) lampes.push({ img: e.img, x: e.x, y: e.y - 1, e });
        // (fiches I5a, I5b, I5c : les établis des commerces ouverts qui luisent le soir, la forge, le four du boulanger :
        // BLOCS_CARTE.commerces, lueur)
        const Ac = animes.get(e.dessin);
        if (Ac && Ac.lueur) forges.push(e);
        // (les cheminées, en bas et à l'étage : BLOCS_CARTE.cheminee)
        if (d.startsWith('cheminee_')) cheminees.push({ img: e.img, x: e.x, y: e.y - 1, e });
        // (les fontaines de jardin et les arbres d'ornement : leur eau coule, leurs pétales tombent, jour et nuit ;
        // BLOCS_CARTE.fontaine, BLOCS_CARTE.ornement)
        SURC.forEach((C, k) => { if (C.dessins ? C.dessins.includes(e.dessin) : d.startsWith(C.prefixe)) surc[k].push(e); });
      }
      for (const e of this.etageLampes || []) if (vu(e)) lampes.push({ img: e.img, x: e.x, y: e.y, e });
      for (const e of this.etageCheminees || []) if (vu(e)) cheminees.push({ img: e.img, x: e.x, y: e.y, e });
      SURC.forEach((C, k) => this.stepSurcouches(surc[k], C, dt));
      // (et la lumière des maisons, js/carte/ferme/fenetres.js ; les reflets dans l'eau, eau.js)
      const luit = this.ctx.lastModel && this.ctx.lastModel.fermeLuit;
      const guirlandes = this.guirlandes && this.guirlandes.size ? [...this.guirlandes.values()] : [];
      if (!list.length && !lampes.length && !guirlandes.length && !cheminees.length && !forges.length && !this.lanternLights && !(this.toits || []).some((t) => t.maison) && !this.eauVive && !(this.lumineuxVus && this.lumineuxVus()) && !(this.feteLumieres && this.feteLumieres()) && !(this.portIleVu && this.portIleVu.lumieres && this.portIleVu.lumieres.length) && !this.calecheSprite && !luit) return;
      if (!this.lanternLights) {
        this.lanternLights = [];
        lueur(this.textures);
        V.eclaire(() => this.lanternLights);
      }
      const out = this.lanternLights;
      out.length = 0;
      const nuit = V.nuit, on = nuit > BLOCS_CARTE.soir.allume, calme = global.CarteKit.reduit();
      const Ph = global.Phaser, webgl = this.sys.renderer.type === (Ph && Ph.WEBGL);
      // les lanternes et le phare du port de l'île (port-ile.js) : une lueur chaude le soir ; le phare, plus large,
      // respire lentement
      if (on && this.portIleVu && this.portIleVu.lumieres) {
        const k0 = Math.min(1, nuit / 0.4);
        for (const l of this.portIleVu.lumieres) {
          if (l.phare) {
            // (son faisceau tourne ; tourné vers nous, la lanterne éclate : port-ile.js faisceauPhare)
            const eclat = this.faisceauPhare(l, calme ? 0 : k0, time, V.depth + 1);
            const k = k0 * (calme ? 1 : 0.85 + 0.15 * Math.sin(time / 700));
            out.push({ key: 'lueur', x: l.x, y: l.y, tint: 0xfff0b0, alpha: Math.min(1, k * (1 + eclat)), scaleX: (64 + 40 * eclat) / R, scaleY: (64 + 40 * eclat) / R });
            out.push({ key: 'lueur', x: l.x, y: l.sol, tint: 0xffd890, alpha: 0.7 * k, scaleX: 54 / R, scaleY: 34 / R });
          } else {
            const k = k0 * (calme ? 1 : 0.92 + 0.08 * Math.sin(time / 300 + l.x));
            out.push({ key: 'lueur', x: l.x, y: l.y, tint: 0xffd070, alpha: 0.95 * k, scaleX: 24 / R, scaleY: 24 / R });
            out.push({ key: 'lueur', x: l.x, y: l.sol, tint: 0xffc070, alpha: 0.9 * k, scaleX: 48 / R, scaleY: 32 / R });
          }
        }
      } else if (this.portIleVu && this.portIleVu.lumieres) for (const l of this.portIleVu.lumieres) if (l.phare) this.faisceauPhare(l, 0);   // (le jour : éteint)
      for (const e of list) {
        const L = BLOCS_CARTE[e.sorte];
        // (son image éteinte)
        const eteinte = e.img.texture.key === L.key ? L.eteinte : null;
        if (e.phase == null) { e.phase = Math.random() * 7; e.flip = 0; e.k = 1; }
        if (!on) {
          if (eteinte !== null && e.img.frame.name !== eteinte) e.img.setFrame(eteinte);
          if (e.halo) e.halo.setVisible(false);
          continue;
        }
        // il scintille : une image ou l'autre, et une lumière qui vacille
        if (!calme && (e.flip -= dt) <= 0) {
          e.flip = (0.4 + Math.random()) / L.fps;
          e.frame = L.allumee[Math.random() < 0.5 ? 0 : 1];
          e.k = 1 - L.vacille + Math.random() * L.vacille * 2;
        }
        const frame = calme ? L.allumee[0] : e.frame || L.allumee[0];
        if (eteinte !== null && e.img.frame.name !== frame) e.img.setFrame(frame);
        const k = (calme ? 1 : e.k * (0.92 + 0.08 * Math.sin(time / 300 + e.phase))) * Math.min(1, nuit / 0.4);
        const S = L.sol, W = L.vitre;
        out.push({ key: 'lueur', x: e.x + S.dx, y: e.y + S.dy, tint: S.teinte, alpha: S.alpha * k, scaleX: S.rayon / R, scaleY: (S.rayon * S.aplati) / R });
        out.push({ key: 'lueur', x: e.x + W.dx, y: e.y + W.dy, tint: W.teinte, alpha: W.alpha * k, scaleX: W.rayon / R, scaleY: W.rayon / R });
        if (webgl && !e.halo) {
          const H = L.halo;
          e.halo = this.add.pointlight(e.x + W.dx, e.y + W.dy, H.couleur, H.rayon, H.intensite, H.attenuation).setDepth(V.depth + 1);
          e.img.once('destroy', () => { if (e.halo) e.halo.destroy(); });
        }
        if (e.halo) e.halo.setVisible(true).setAlpha(k);
      }
      // les guirlandes lumineuses : éteintes le jour ; le soir, leurs images allumées alternent au hasard (elles
      // scintillent) et chaque segment pose une lueur de son coloris sous lui (BLOCS_CARTE.guirlandes)
      {
        const G = BLOCS_CARTE.guirlandes, allumees = nuit > G.allume, k0 = Math.min(1, nuit / 0.4);
        for (const g of guirlandes) {
          if (!g.img.active) continue;
          if (!allumees) { if (g.img.frame.name !== g.base) g.img.setFrame(g.base); continue; }
          if (!calme && ((g.flip = (g.flip == null ? Math.random() / G.fps : g.flip) - dt) <= 0)) {
            g.flip = (0.5 + Math.random()) / G.fps;
            g.etat = Math.random() < 0.5 ? 1 : 2;
          }
          const f = g.base + (calme ? 1 : g.etat || 1);
          if (g.img.frame.name !== f) g.img.setFrame(f);
          const L = G.lueur;
          out.push({ key: 'lueur', x: g.x, y: g.y + L.dy, tint: G.teintes[g.coloris] || G.teintes.blanche, alpha: L.alpha * k0 * g.img.alpha, scaleX: L.rayon / R, scaleY: (L.rayon * L.aplati) / R });
        }
      }
      // les cheminées : le soir, le feu danse dans le foyer (ses images, une par une ; fixe en mode réduit) et sa
      // lumière chaude vacille dans le voile ; le jour, il est éteint (les bûches seules)
      {
        const C = BLOCS_CARTE.cheminee, allume = nuit > C.allume && this.textures.exists(C.key);
        for (const c of cheminees) {
          const e = c.e;
          if (!allume) { if (e.feu) e.feu.setVisible(false); if (e.haloFeu) e.haloFeu.setVisible(false); continue; }
          if (!e.feu || !e.feu.active || e.feu.x !== c.x || e.feu.y !== c.y - C.dy) {
            if (e.feu) e.feu.destroy();
            e.feu = this.add.image(c.x, c.y - C.dy, C.key, 0).setOrigin(0.5, 1).setDepth(c.img.depth + 0.01);
            e.feuK = 1; e.feuT = 0; e.feuF = 0;
            c.img.once('destroy', () => { if (e.feu) { e.feu.destroy(); e.feu = null; } if (e.haloFeu) { e.haloFeu.destroy(); e.haloFeu = null; } });
          }
          if (!calme && (e.feuT -= dt) <= 0) {
            e.feuT = 1 / C.fps;
            e.feuF = (e.feuF + 1 + (Math.random() < 0.3 ? 1 : 0)) % C.images;
            e.feuK = 1 - C.vacille + Math.random() * C.vacille * 2;
          }
          e.feu.setVisible(c.img.visible).setAlpha(c.img.alpha).setFrame(calme ? 0 : e.feuF);
          const k = (calme ? 1 : e.feuK) * Math.min(1, nuit / 0.4) * c.img.alpha, S = C.sol, F = C.foyer;
          out.push({ key: 'lueur', x: c.x + S.dx, y: c.y + S.dy, tint: S.teinte, alpha: S.alpha * k, scaleX: S.rayon / R, scaleY: (S.rayon * S.aplati) / R });
          out.push({ key: 'lueur', x: c.x + F.dx, y: c.y + F.dy, tint: F.teinte, alpha: F.alpha * k, scaleX: F.rayon / R, scaleY: F.rayon / R });
          if (webgl && !e.haloFeu) {
            const Hh = C.halo;
            e.haloFeu = this.add.pointlight(c.x + F.dx, c.y + F.dy, Hh.couleur, Hh.rayon, Hh.intensite, Hh.attenuation).setDepth(V.depth + 1);
          }
          if (e.haloFeu) e.haloFeu.setVisible(true).setPosition(c.x + F.dx, c.y + F.dy).setAlpha(k);
        }
      }
      // les établis des commerces qui luisent (fiches I5a, I5c : la forge, le four du boulanger) : le soir, la lueur de leur feu dans le voile, qui
      // vacille ; un halo (WebGL)
      {
        for (const e of forges) {
          const Fo = animes.get(e.dessin).lueur, allumee = nuit > Fo.allume;
          if (!allumee || !e.img.active) { if (e.haloForge) e.haloForge.setVisible(false); continue; }
          if (!calme && (!e.forgeT || time >= e.forgeT)) { e.forgeT = time + 120 + Math.random() * 160; e.forgeK = 1 - Fo.vacille + Math.random() * Fo.vacille * 2; }
          const k = (calme ? 1 : e.forgeK || 1) * Math.min(1, nuit / 0.4) * e.img.alpha, S = Fo.sol, Fy = Fo.foyer;
          out.push({ key: 'lueur', x: e.x + S.dx, y: e.y + S.dy, tint: S.teinte, alpha: S.alpha * k, scaleX: S.rayon / R, scaleY: (S.rayon * S.aplati) / R });
          out.push({ key: 'lueur', x: e.x + Fy.dx, y: e.y + Fy.dy, tint: Fy.teinte, alpha: Fy.alpha * k, scaleX: Fy.rayon / R, scaleY: Fy.rayon / R });
          if (webgl && !e.haloForge) {
            const Hh = Fo.halo;
            e.haloForge = this.add.pointlight(e.x + Fy.dx, e.y + Fy.dy, Hh.couleur, Hh.rayon, Hh.intensite, Hh.attenuation).setDepth(V.depth + 1);
            e.img.once('destroy', () => { if (e.haloForge) { e.haloForge.destroy(); e.haloForge = null; } });
          }
          if (e.haloForge) e.haloForge.setVisible(true).setPosition(e.x + Fy.dx, e.y + Fy.dy).setAlpha(k);
        }
      }
      // les lampes de chevet : allumées le soir, une lueur chaude qui respire à peine ; leur halo (WebGL)
      for (const l of lampes) {
        const e = l.e;
        if (e.phaseLampe == null) e.phaseLampe = Math.random() * 7;
        const allumee = nuit > LC.allume;
        if (e.haloLampe) e.haloLampe.setVisible(allumee);
        if (!allumee) continue;
        const k = (calme ? 1 : 1 - LC.respire + LC.respire * Math.sin(time / 900 + e.phaseLampe)) * Math.min(1, nuit / 0.4);
        const P = (LC.par && LC.par[e.dessin]) || LC, S = P.sol, A = P.abatJour;   // (le sapin : sa lueur à lui)
        out.push({ key: 'lueur', x: l.x + S.dx, y: l.y + S.dy, tint: S.teinte, alpha: S.alpha * k, scaleX: S.rayon / R, scaleY: (S.rayon * S.aplati) / R });
        out.push({ key: 'lueur', x: l.x + A.dx, y: l.y + A.dy, tint: A.teinte, alpha: A.alpha * k, scaleX: A.rayon / R, scaleY: A.rayon / R });
        if (webgl && !e.haloLampe) {
          const H = LC.halo;
          e.haloLampe = this.add.pointlight(l.x + A.dx, l.y + A.dy, H.couleur, H.rayon, H.intensite, H.attenuation).setDepth(V.depth + 1);
          l.img.once('destroy', () => { if (e.haloLampe) { e.haloLampe.destroy(); e.haloLampe = null; } });
        }
        if (e.haloLampe) e.haloLampe.setPosition(l.x + A.dx, l.y + A.dy).setAlpha(k);
      }
      this.stepFenetres(out, nuit, dt);
      if (this.stepLumineux) this.stepLumineux(out, nuit, time);         // (les champignons et les cristaux du monde : lumineux.js)
      if (this.stepFete) this.stepFete(out, nuit, time);                 // (I8a : les lampions de la fête du village : fete.js)
      this.stepEauLumiere(out, nuit, time);
      // (le récit, lot 10 : la pierre de lune posée, les nuits de pleine lune, la ferme luit faiblement : une
      // grande lueur bleutée, à peine, qui respire ; model.fermeLuit : son centre et son rayon, px)
      if (luit) {
        const k = (calme ? 0.8 : 0.8 + 0.2 * Math.sin(time / 1800)) * Math.min(1, nuit / 0.4);
        out.push({ key: 'lueur', x: luit.x, y: luit.y, tint: 0x9fc8ff, alpha: 0.22 * k, scaleX: luit.rayon / R, scaleY: (luit.rayon * 0.8) / R });
      }
    },

    // Les sols posés (modèle.sols : [{ case, sorte }], le plancher et les autres modèles), à plat
    // sous les blocs : chacun prend l'image raccordée à ses voisins de même sorte. Les pas japonais
    // (BLOCS_CARTE.pasJaponais) : leur planche à eux ; leur côté alterne d'une case à l'autre, leur
    // forme se tire de la case.
    syncFloors(list) {
      if (!this.floors) this.floors = new Map();
      const S = this.floors, cols = this.grid.cols, at = new Map((list || []).map((p) => [p.case, p.sorte]));
      if (!this.has(BLOCS_CARTE.key)) return;
      for (const [c, sorte] of at) {
        const col = c % cols, is = (k) => at.get(k) === sorte;
        const m = (is(c - cols) ? 1 : 0) + (col < cols - 1 && is(c + 1) ? 2 : 0) + (is(c + cols) ? 4 : 0) + (col > 0 && is(c - 1) ? 8 : 0);
        const pas = BLOCS_CARTE.pasJaponais, depart = pas.sortes[sorte];
        let key = BLOCS_CARTE.key, frame;
        if (depart !== undefined) {
          const row = Math.floor(c / cols), cote = (col + row) % 2, forme = (Math.imul(c, 2654435761) >>> 16) & 1;
          key = pas.key;
          frame = depart + (cote + 2 * forme) * 16 + m;
        } else frame = (BLOCS_CARTE.modelesSols[sorte] !== undefined ? BLOCS_CARTE.modelesSols[sorte] : BLOCS_CARTE.sols) + m;
        const img = S.get(c);
        if (img) { if (img.texture.key !== key || img.frame.name !== frame) img.setTexture(key, frame); continue; }
        if (!this.has(key)) continue;
        const x = col * T + T / 2, y = (Math.floor(c / cols) + 1) * T;
        const sol = this.add.image(x, y, key, frame).setOrigin(0.5, 1).setDepth(BLOCS_CARTE.solDepth);
        sol.fixe = true;   // (fiche 26 : décor fixe, decor.js cullScene)
        S.set(c, sol);
        this.floorsN = (this.floorsN || 0) + 1;       // (les touffes d'herbe autour : herbes.js)
      }
      for (const [c, img] of S) if (!at.has(c)) { img.destroy(); S.delete(c); this.floorsN = (this.floorsN || 0) + 1; }
    },

    // Les bêtes du Poulailler et de l'Étable de la ferme générée (modèle.enclos : [{ id, piece,
    // enclos (les cases libres), betes: [espèce…] (celles qui y ont leur place) }],
    // js/engine/blocs.js, etatEnclos) : une image par bête. Le jour (BETES.jour), elles vont et
    // viennent dans l'enclos (les poules picorent et grattent, les moutons et les vaches broutent) ;
    // la nuit, elles dorment dans le bâtiment, où elles veulent (à plusieurs sur une case s'il le
    // faut : la place compte une case par bête, pas leur sommeil). Au changement, elles passent de
    // l'un à l'autre en s'effaçant.
    syncBeasts(list, heure) {
      if (!this.beasts) this.beasts = new Map();
      const M = this.beasts, seen = new Set();
      this.beastDay = heure >= BETES.jour[0] && heure < BETES.jour[1];
      for (const b of list || []) {
        const cle = JSON.stringify([b.piece, b.enclos]);
        b.betes.forEach((kind, k) => {
          const def = BETES.especes[kind];
          if (!def || !this.has(def.key)) return;
          const id = b.id + ':' + k;
          seen.add(id);
          let e = M.get(id);
          if (e && e.kind !== kind) { e.img.destroy(); e = null; }
          if (!e) {
            e = { kind, def, img: this.add.image(0, 0, def.key, 0).setOrigin(0.5, 1).setAlpha(0), lieu: null, x: 0, y: 0, to: null, t: 0, age: 0, pose: null, h: this.hasardDe('bete:' + id) };
            M.set(id, e);
          }
          if (e.cle !== cle) { e.cle = cle; e.lieu = null; }
          e.plan = b;
        });
      }
      for (const [id, e] of M) if (!seen.has(id)) { e.img.destroy(); M.delete(id); }
    },

    // Le cheval de l'Écurie sous le doigt ? (un appui : sa fiche, la sacoche du galop, js/ui/galop.js)
    chevalAt(wx, wy) {
      if (!this.beasts) return false;
      for (const e of this.beasts.values()) {
        if (e.kind !== 'cheval' || !e.img.visible || e.img.alpha < 0.5) continue;
        if (Math.abs(wx - e.img.x) <= 16 && wy <= e.img.y + 3 && wy >= e.img.y - 30) return true;
      }
      return false;
    },

    // (fiche 32) Une case de l'enclos `cases` à moins de TROUPEAU.autour px du point p, au hasard, ou null.
    caseAutour(cases, p, h = Math.random) {
      const cols = this.grid.cols, A = TROUPEAU.autour, pres = [];
      for (const c of cases) if (Math.hypot((c % cols) * T + T / 2 - p.x, Math.floor(c / cols) * T + T - 4 - p.y) <= A) pres.push(c);
      return pres.length ? pres[Math.floor(h() * pres.length)] : null;
    },
    // (fiche 32) La bête `e` s'écarte de ses voisines de l'enclos et du personnage (fiche 32 bis : et des
    // membres de la famille), sans quitter ses cases.
    troupeauEcart(e, cases, dt, P) {
      const S = e.casesSet && e.casesCle === cases ? e.casesSet : (e.casesSet = new Set(cases), e.casesCle = cases, e.casesSet);
      const cols = this.grid.cols, peut = (x, y) => S.has(Math.floor((y - 1) / T) * cols + Math.floor(x / T));
      const v = this.troupeauV || (this.troupeauV = []);
      const R = TROUPEAU.rayon[e.kind] || TROUPEAU.rayon.defaut;
      const n = P.voisins(e.x, e.y, R, v, (o) => o.ref !== e && o.genre === (e.plan ? e.plan.id : ''));
      if (n) K.separation(e, v, n, R, TROUPEAU.force, dt, peut);
      const nj = P.voisins(e.x, e.y, TROUPEAU.joueur, v, (o) => o.genre === 'joueur');
      if (nj) K.separation(e, v, nj, TROUPEAU.joueur, TROUPEAU.forceJoueur, dt, peut);
    },

    // Le point (pieds) d'une case, un peu au hasard dans la case (h : le hasard de la bête, fiche 33).
    beastSpot(c, h = Math.random) {
      const cols = this.grid.cols;
      return { x: (c % cols) * T + T / 2 + Math.round((h() - 0.5) * 8), y: Math.floor(c / cols) * T + T - 2 - Math.round(h() * 4) };
    },

    // Fiche 32 (groupe 2) : le troupeau. Les bêtes d'un même enclos gardent `rayon` px entre elles (la
    // séparation douce du socle, CarteKit.separation, à `force` px/s) et s'écartent du personnage qui passe
    // à moins de `joueur` px ; jamais hors de leurs cases. Les poules : le personnage qui a du blé (le
    // Silo, l'inventaire : modèle.grainEnMain) à moins de `attire` px d'elles, elles vont près de lui (à
    // `autour` px au plus).
    troupeauReglages() { return TROUPEAU; },
    stepBeasts(time, dt) {
      if (!this.beasts || !this.beasts.size) return;
      const lieu = this.beastDay ? 'enclos' : 'piece', still = F.reducedMotion && F.reducedMotion();
      // (fiche 32) la grille du socle : les bêtes dehors et le personnage
      const P = this.troupeauP || (this.troupeauP = K.perception ? K.perception(64) : null);
      const joueur = this.fermier && this.fermier.pos ? this.fermier.pos() : null;
      const md = this.ctx.lastModel, grain = !!(md && md.grainEnMain > 0);
      if (P) {
        P.vide();
        if (lieu === 'enclos') for (const e of this.beasts.values()) if (e.lieu === 'enclos') P.ajoute(e.x, e.y, e.plan ? e.plan.id : '', e, dt);
        if (joueur) P.ajoute(joueur.x, joueur.y, 'joueur', 'joueur', dt);
        // (fiche 32 bis : les membres de la famille, comme le personnage : les bêtes s'en écartent)
        if (lieu === 'enclos' && this.family && this.family.positions) for (const m of this.family.positions()) P.ajoute(m.x, m.y, 'joueur', m, dt);
      }
      for (const e of this.beasts.values()) {
        const cases = (e.plan && e.plan[lieu]) || [];
        if (!cases.length) continue;
        const d = e.def, Fr = d.frames;
        if (e.lieu !== lieu) {
          // (de l'enclos au bâtiment, ou l'inverse : elle s'efface, puis apparaît là-bas)
          if (e.lieu && e.img.alpha > 0) { e.img.setAlpha(Math.max(0, e.img.alpha - dt * 3)); continue; }
          e.lieu = lieu;
          const h = e.h;
          const p = this.beastSpot(cases[Math.floor(h() * cases.length)], h);
          e.x = p.x; e.y = p.y; e.to = null; e.t = 0.5 + h() * 2; e.pose = null; e.age = h() * 3;
        }
        if (e.img.alpha < 1) e.img.setAlpha(Math.min(1, e.img.alpha + dt * 3));
        e.age += dt;
        if (lieu === 'enclos' && !still) {
          if (e.to) {
            const dx = e.to.x - e.x, dy = e.to.y - e.y, l = Math.hypot(dx, dy), st = d.vitesse * dt;
            // (la vue du trajet, choisie à son départ : de face, de dos pour qui en a — la poule, la vache —,
            // sinon de profil retourné)
            if (!e.vue) e.vue = d.face && Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 'face' : 'dos') : 'marche';
            e.img.setFlipX(e.vue === 'marche' ? dx < 0 || (Math.abs(dx) <= 0.5 && e.img.flipX) : false);
            if (l <= st) { e.x = e.to.x; e.y = e.to.y; e.to = null; e.t = d.pause[0] + e.h() * (d.pause[1] - d.pause[0]); e.pose = d.poses[Math.floor(e.h() * d.poses.length)]; e.age = 0; } else { e.x += (dx / l) * st; e.y += (dy / l) * st; }
          } else if ((e.t -= dt) <= 0) {
            // (fiche 32 : la poule et le blé du personnage tout près : elle va vers lui)
            const pres = e.kind === 'poule' && grain && joueur && Math.hypot(joueur.x - e.x, joueur.y - e.y) < TROUPEAU.attire ? this.caseAutour(cases, joueur, e.h) : null;
            e.to = this.beastSpot(pres !== null ? pres : cases[Math.floor(e.h() * cases.length)], e.h);
            e.vue = null; e.age = 0;
          }
          if (P && K.separation) this.troupeauEcart(e, cases, dt, P);
        }
        let f;
        if (e.lieu === 'piece') f = Fr[d.nuit[((e.age / 1.6) | 0) % d.nuit.length]];
        else if (e.to) { const m = d[e.vue || 'marche'] || d.marche; f = Fr[m[((e.age / d.pas) | 0) % m.length]]; }
        else if (e.pose) { const [noms, periode, actif] = d.anims[e.pose]; f = (e.age % (periode * noms.length * 2)) < periode * noms.length * actif ? Fr[noms[((e.age / periode) | 0) % noms.length]] : Fr.idle; }
        else f = Fr.idle;
        e.img.setFrame(f).setPosition(Math.round(e.x), Math.round(e.y)).setDepth(e.y);
      }
    },

    // Les chemins posés (modèle.chemins : { cases, tuiles: [[case, tuile]] }) : des tuiles du
    // chemin de la carte à la place du sol (sol.js, drawLayer), raccordées à l'herbe autour ;
    // les fleurs de leurs cases disparaissent. Seules les cases qui changent sont repeintes.
    syncPaths(chemins) {
      const tuiles = new Map((chemins && chemins.tuiles) || []), cases = new Set((chemins && chemins.cases) || []);
      const avant = this.pathOver || new Map(), avantCases = this.pathCells || new Set();
      const changees = new Set();
      for (const [c, g] of tuiles) if (avant.get(c) !== g) changees.add(c);
      for (const c of avant.keys()) if (!tuiles.has(c)) changees.add(c);
      for (const c of cases) if (!avantCases.has(c)) changees.add(c);
      for (const c of avantCases) if (!cases.has(c)) changees.add(c);
      this.pathOver = tuiles;
      this.pathCells = cases;
      // (sur l'île, le chemin posé déborde sur ses voisines, sol.js peintCheminsPoses : elles aussi sont repeintes)
      if (this.ctx.monde && this.ctx.monde.ile300) {
        const W = this.grid.cols;
        for (const c of [...changees]) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) changees.add(c + dr * W + dc);
      }
      if (changees.size && this.mapRaw) this.repaintCells(changees);
    },

    // L'image du bloc b, raccordé à ses voisins (at : case -> sorte) : [clé, image]. Un mur, une
    // fenêtre (dans la matière de son mur), des pierres d'angle : leur version haute
    // (BLOCS_CARTE.hauts.variantes, BLOCS_CARTE.hauts.fenetres), sinon
    // celle du mur de blocs.png.
    blocImage(b, at, cols) {
      const H = BLOCS_CARTE.hauts;
      // (une barrière, de toute couleur : sa couleur, son détail, son raccord, dans assets/clotures.png ; sans
      // elle, la barrière de bois de blocs.png)
      const CL = BLOCS_CARTE.clotures;
      if (estCloture(b.sorte) && this.has(CL.key)) { const d = detailCloture(b.case); return [CL.key, (CL.couleurs[b.sorte] * CL.details + (d === OISEAU ? 0 : d)) * 16 + masqueCloture(b, at, cols)]; }
      // (le portail : dans une barrière verticale, des voisines au-dessus ou au-dessous et aucune à côté)
      const PO = BLOCS_CARTE.portails;
      if (estPortail(b.sorte) && this.has(PO.key)) {
        const m = masqueCloture(b, at, cols, true), vertical = (m & 5) && !(m & 10), ouvert = b.sorte === 'portail_ouvert';
        return [PO.key, vertical ? (ouvert ? PO.verticalOuvert : PO.vertical) : (ouvert ? PO.ouvert : PO.ferme)];
      }
      // (le réverbère, deux blocs de haut : sa planche à lui, éteint)
      if (b.sorte === 'candelabre') return [BLOCS_CARTE.candelabre.key, BLOCS_CARTE.candelabre.eteinte];
      const f = this.wallFrame(b, at, cols);
      // (une fenêtre, une paroi vitrée : prolongée par sa voisine de même sorte, à gauche, à
      // droite, si leurs faces se voient toutes deux)
      const J = H.joints[b.sorte], face = (k) => H.variantes[at.get(k + cols)] === undefined;
      const prolonge = (k) => at.get(k) === b.sorte && face(k) && Math.floor(k / cols) === Math.floor(b.case / cols);
      const j = face(b.case) ? (prolonge(b.case - 1) ? 1 : 0) + (prolonge(b.case + 1) ? 2 : 0) : 0;
      // (une fenêtre : dans la matière de son mur, BLOCS_CARTE.hauts.fenetres)
      const FN = H.fenetres, fb = FN.modeles[b.sorte];
      if (fb !== undefined && this.has(H.key) && f >= BLOCS_CARTE.murs && f < BLOCS_CARTE.murs + 16) {
        const mat = Math.max(0, H.matieresPortes.indexOf(b.mur));
        return [H.key, fb + (FN.prolonge.includes(b.sorte) ? mat * 4 + j : mat) * 16 + f - BLOCS_CARTE.murs];
      }
      const v = J && face(b.case) ? J[j] : H.variantes[b.sorte];
      if (v !== undefined && this.has(H.key) && f >= BLOCS_CARTE.murs && f < BLOCS_CARTE.murs + 16) return [H.key, H.murs + v + f - BLOCS_CARTE.murs];
      // (un modèle de porte dans un mur horizontal : la sienne, dans un mur en pierre)
      if (H.modelesPortes[b.sorte] !== undefined && f === BLOCS_CARTE.frames.porte && this.has(H.key)) return [H.key, H.modelesPortes[b.sorte]];
      return this.hautFrame(f);
    },

    // L'image d'un bloc de blocs.png, ou celle de sa version haute (un mur, la porte d'un mur
    // horizontal : BLOCS_CARTE.hauts, si la planche est là) : [clé, image].
    hautFrame(frame) {
      const H = BLOCS_CARTE.hauts;
      if (!this.has(H.key)) return [BLOCS_CARTE.key, frame];
      if (frame >= BLOCS_CARTE.murs && frame < BLOCS_CARTE.murs + 16) return [H.key, H.murs + frame - BLOCS_CARTE.murs];
      if (frame === BLOCS_CARTE.frames.porte) return [H.key, H.porte];
      return [BLOCS_CARTE.key, frame];
    },

    // Les murs hauts devant quelqu'un (le personnage, la famille : derrière eux, à une ou deux
    // cases au-dessus de leur pied) s'effacent un peu, pour qu'on le voie (devant le personnage :
    // presque tout, BLOCS_CARTE.hauts.joueur) ; les autres reviennent. Dans un bâtiment (en bas,
    // hors du mode Construire), on n'en voit que le niveau où l'on est : les rangs du dessus de
    // ses murs rehaussés s'effacent tout à fait. En mode Construire, tous s'effacent (on voit les
    // cases qu'ils cachent). Dans un intérieur, rien (la carte est cachée).
    stepMurs(dt) {
      const B = this.blocks, H = BLOCS_CARTE.hauts;
      if (!B || !B.size || this.rang) return;        // (au niveau où l'on rehausse : syncRang)
      const cols = this.grid.cols, but = new Map();
      const vise = (i, a) => { if (i && i.active && !(but.get(i) <= a)) but.set(i, a); };
      const p = this.fermier && this.fermier.pos ? this.fermier.pos() : null;
      // (le bâtiment où il est : celui de son toit, js/carte/ferme/toits.js)
      const ici = p && !this.bati && !this.niveau ? Math.floor((p.y - 1) / T) * cols + Math.floor(p.x / T) : -1;
      const bat = ici >= 0 ? (this.toits || []).find((t) => t.dedans.has(ici)) : null;
      const dedans = (e) => !!bat && bat.dedans.has(e.case);
      if (bat) for (const e of B.values()) if (e.hauts && dedans(e)) for (const h of e.hauts) vise(h, 0);
      const cache = (x, y, a) => {
        const gx = Math.floor(x / T), gy = Math.floor((y - 1) / T);
        for (let dy = 1; dy <= 6; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const e = B.get((gy + dy) * cols + gx + dx);
            // (le personnage fait ±6 px de large ; un mur rehaussé, s'il se voit, cache plus loin derrière lui)
            const h = dedans(e || {}) ? 1 : (e && e.hauteur) || 1;
            if (e && e.img.texture.key === H.key && dy <= 2 + 2 * (h - 1) && Math.abs(e.x - x) < T / 2 + 6) {
              vise(e.img, a);
              for (const i of e.hauts || []) vise(i, a);
            }
          }
        }
      };
      if (p) cache(p.x, p.y, H.joueur);
      if (this.family) for (const m of this.family.info()) if (m.visible) cache(m.x, m.y, H.alpha);
      // (en mode Construire, à l'étage : le premier bloc du dessus d'un mur rehaussé est un mur de
      // l'étage, il reste plein)
      const etage = this.vueNiveau === 1;
      if (this.bati) for (const e of B.values()) if (e.img.texture.key === H.key) { vise(e.img, H.alpha); (e.hauts || []).forEach((i, k) => { if (!etage || k) vise(i, H.alpha); }); }
      if (!this.mursEfface) this.mursEfface = new Set();
      for (const i of but.keys()) this.mursEfface.add(i);
      const pas = H.vitesse * dt;
      for (const i of this.mursEfface) {
        if (!i.active) { this.mursEfface.delete(i); continue; }
        // (sous l'étage, quand on y est : sa transparence à lui, js/carte/ferme/etage.js)
        const base = i.etageA || 1, cible = but.has(i) ? Math.min(base, but.get(i)) : base;
        const a = i.alpha < cible ? Math.min(cible, i.alpha + pas) : Math.max(cible, i.alpha - pas);
        i.setAlpha(a);
        if (i.tableau && i.tableau.active) i.tableau.setAlpha(a);
        if (i.papier && i.papier.active) i.papier.setAlpha(a);
        for (const q of i.potelets || []) if (q.active) q.setAlpha(a);
        if (a === base && !but.has(i)) this.mursEfface.delete(i);
      }
    },

    // L'image du bloc b (at : case -> sorte de tous les blocs). Un mur : celle de ses voisins
    // (BLOCS_CARTE.murs + masque : 1 un mur au-dessus, 2 à droite, 4 au-dessous, 8 à gauche ;
    // une porte compte à gauche et à droite seulement). Une porte entre deux murs, l'un
    // au-dessus, l'autre au-dessous, et sans voisin à côté : celle d'un mur vertical.
    wallFrame(b, at, cols) {
      if (estCloture(b.sorte) || estPortail(b.sorte)) return BLOCS_CARTE.barrieres + masqueCloture(b, at, cols);
      // (la fenêtre et les pierres d'angle se raccordent comme le mur en pierre)
      const V = BLOCS_CARTE.hauts.variantes;
      const mur = V[b.sorte] !== undefined;
      // (une ruche : vide, ou pleine, le miel se devine, js/engine/ruches.js)
      if (b.sorte === 'ruche') return BLOCS_CARTE.frames[b.pleine ? 'ruche_pleine' : 'ruche'];
      // (un bac à compost : vide, moins de la moitié de ses engrais, la moitié au moins, js/engine/compost.js)
      if (b.sorte === 'compost') return BLOCS_CARTE.frames.compost + Math.max(0, Math.min(2, b.niveau | 0));
      // (un segment de convoyeur : le dernier de la file a son rouleau d'extrémité, botteleuse.js)
      if (b.sorte === 'convoyeur') return BLOCS_CARTE.frames[b.case % cols < cols - 1 && at.get(b.case + 1) === 'convoyeur' ? 'convoyeur' : 'convoyeur_bout'];
      if (!mur && !estPorte(b.sorte)) return BLOCS_CARTE.frames[b.sorte] || 0;
      const c = b.case % cols;
      const is = (k, porte) => { const s = at.get(k); return V[s] !== undefined || (porte && estPorte(s)); };
      const n = is(b.case - cols), s = is(b.case + cols);
      const e = c < cols - 1 && is(b.case + 1, true), w = c > 0 && is(b.case - 1, true);
      if (!mur) return (n || s) && !(e || w) ? BLOCS_CARTE.portesVerticales[b.sorte] || BLOCS_CARTE.porteVerticale : BLOCS_CARTE.frames.porte;
      return BLOCS_CARTE.murs + (n ? 1 : 0) + (e ? 2 : 0) + (s ? 4 : 0) + (w ? 8 : 0);
    },

    // Le portail sous le doigt (sa case ; son image dépasse d'une demi-case au-dessus de la sienne), ou -1.
    portailAt(wx, wy) {
      if (!this.blocks || !this.grid) return -1;
      const cols = this.grid.cols, c = Math.floor(wx / T), r = Math.floor(wy / T);
      for (const k of [r * cols + c, (r + 1) * cols + c]) {
        const e = this.blocks.get(k);
        if (e && estPortail(e.sorte) && (k === r * cols + c || wy % T >= T / 2)) return k;
      }
      return -1;
    },

    // Le rectangle (px) de la case du premier bloc `sorte` posé, ou null : le puits de la
    // ferme générée y pose son image (modele.js, syncWell).
    blockRect(sorte) {
      for (const e of (this.blocks || new Map()).values()) if (e.sorte === sorte) return { x: e.x - T / 2, y: e.y - T, width: T, height: T };
      return null;
    },

    // Le bloc clé du bâtiment `lieu` (le nichoir du Poulailler), posé : { x, y } (le bas de sa
    // case), ou null.
    keyBlockOf(lieu) {
      const sorte = BLOCS_CARTE.cles[lieu];
      if (!sorte) return null;
      for (const e of (this.blocks || new Map()).values()) if (e.sorte === sorte) return e;
      return null;
    },

    // Les cases que les blocs ferment au passage (murs, Atelier), et les arbres plantés.
    blockCells() {
      // (à l'étage : seule l'emprise, sans ses murs ; js/carte/ferme/etage.js)
      const haut = this.etageCells ? this.etageCells() : null;
      if (haut) return haut;
      const out = [];
      for (const e of (this.blocks || new Map()).values()) {
        if (e.cases) { if (e.bloque) out.push(...e.cases); }      // (un meuble : toutes ses cases)
        else if (BLOCS_CARTE.bloquent.includes(e.sorte)) out.push(e.case);
      }
      // les arbres plantés dans le sol : leur tronc (ceux du Verger, ceux d'une graine : foret.js)
      for (const e of (this.trees || new Map()).values()) if (e.a && e.a.sol) out.push(e.a.case);
      out.push(...this.foretCells());
      if (this.portIleCells) out.push(...this.portIleCells());   // (les poteaux et le comptoir du port de l'île)
      return out;
    },

    // En mode Construire : les pièces closes, teintées de vert (null : rien).
    drawRooms(pieces) {
      const cle = pieces ? JSON.stringify(pieces) : '';
      if (cle === this.roomsKey) return;
      this.roomsKey = cle;
      if (!this.roomsGfx) this.roomsGfx = this.add.graphics().setDepth(BLOCS_CARTE.voileDepth);
      const g = this.roomsGfx, cols = this.grid.cols;
      g.clear();
      if (!pieces) return;
      g.fillStyle(BLOCS_CARTE.voile, BLOCS_CARTE.voileAlpha);
      for (const p of pieces) for (const c of p) g.fillRect((c % cols) * T, Math.floor(c / cols) * T, T, T);
    },

    // Les conseils du mode Construire (modèle.bati.conseils, js/engine/blocs.js conseilsPieces) :
    // le mur qui manque à une enceinte (sa case cernée de rouge), l'enceinte fermée sans porte (ses
    // cases teintées d'orangé, « Pas de porte »), et au milieu de chaque pièce close ce qu'elle est
    // (« Maison · 2 couchages », « Le Poulailler ») ou ce qui la ferait devenir quelque chose.
    // Redessinés seulement quand ils changent.
    drawConseils(k) {
      const cle = k ? JSON.stringify(k) : '';
      if (cle === this.conseilsKey) return;
      this.conseilsKey = cle;
      if (!this.conseilsGfx) this.conseilsGfx = this.add.graphics().setDepth(1e5 - 2);
      const g = this.conseilsGfx, cols = this.grid.cols;
      g.clear();
      // (les étiquettes déjà faites sont gardées, rangées par place et texte : une pose ne refait que
      // celles qui changent ; fermer Construire les cache sans les défaire)
      const avant = this.conseilsFaits || new Map();
      for (const t of avant.values()) t.setVisible(false);
      this.conseilsTextes = [];
      this.conseilsAFaire = null;
      if (!k) return;
      const carre = (c) => [(c % cols) * T, Math.floor(c / cols) * T];
      g.fillStyle(0xffb347, 0.28);
      for (const e of k.sansPorte) for (const c of e) { const [x, y] = carre(c); g.fillRect(x, y, T, T); }
      for (const c of k.trous) {
        const [x, y] = carre(c);
        g.fillStyle(0xff5a3c, 0.4).fillRect(x + 1, y + 1, T - 2, T - 2);
        g.lineStyle(1, 0xffe0d8, 0.95).strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
      }
      // une étiquette au milieu des cases (leur rectangle), du papier du jeu. Un texte net coûte cher à
      // dessiner (sa résolution) : seules les étiquettes près de l'écran sont faites, les autres quand la
      // vue s'en approche (syncConseilsTextes, à chaque image).
      const etiquette = (cases, texte) => {
        let c0 = Infinity, c1 = -Infinity, r0 = Infinity, r1 = -Infinity;
        for (const c of cases) { const x = c % cols, y = Math.floor(c / cols); c0 = Math.min(c0, x); c1 = Math.max(c1, x); r0 = Math.min(r0, y); r1 = Math.max(r1, y); }
        const l = Math.max(3, c1 - c0 + 1) * T - 4;
        this.conseilsAFaire.push({ x: (c0 + c1 + 1) / 2 * T, y: (r0 + r1 + 1) / 2 * T, texte, origine: [0.5, 0.5], style: {
          fontFamily: 'Ferme Dialogue, sans-serif', fontSize: '6px', color: '#3a2a55', backgroundColor: 'rgba(241,227,247,0.88)',
          padding: { x: 2, y: 1 }, align: 'center', wordWrap: { width: Math.max(texte.length > 40 ? 120 : 70, l) },
        } });
      };
      this.conseilsAFaire = [];
      for (const e of k.sansPorte) etiquette(e, 'Pas de porte : pose-la sur un mur');
      for (const p of k.pieces) etiquette(p.cases, p.texte);
      // (le mur qui manque : un petit « mur ? » au-dessus de chaque trou)
      for (const c of k.trous) { const [x, y] = carre(c); this.conseilsAFaire.push({ x: x + T / 2, y: y - 1, texte: 'mur ?', origine: [0.5, 1], style: { fontFamily: 'Ferme Dialogue, sans-serif', fontSize: '6px', color: '#ffffff', backgroundColor: 'rgba(193,68,46,0.9)', padding: { x: 2, y: 0 } } }); }
      // (celles qui ne sont plus : défaites)
      const cleDe = (e) => e.x + ',' + e.y + ',' + (e.style.wordWrap ? e.style.wordWrap.width : '') + ',' + e.texte;
      const voulues = new Set(this.conseilsAFaire.map(cleDe));
      for (const [cle, t] of avant) if (!voulues.has(cle)) { t.destroy(); avant.delete(cle); }
      this.conseilsFaits = avant;
      this.syncConseilsTextes();
    },

    // Les étiquettes des conseils près de l'écran (la vue et une demi-vue autour) : faites une fois.
    syncConseilsTextes() {
      const L = this.conseilsAFaire;
      if (!L || !L.length) return;
      const v = this.cameras.main.worldView, mx = v.width / 2 + 60, my = v.height / 2 + 30;
      for (let i = L.length - 1; i >= 0; i--) {
        const e = L[i];
        if (e.x < v.x - mx || e.x > v.right + mx || e.y < v.y - my || e.y > v.bottom + my) continue;
        L.splice(i, 1);
        const cle = e.x + ',' + e.y + ',' + (e.style.wordWrap ? e.style.wordWrap.width : '') + ',' + e.texte, F = this.conseilsFaits || (this.conseilsFaits = new Map());
        let t = F.get(cle);
        if (t) t.setVisible(true);
        else { t = this.add.text(e.x, e.y, e.texte, e.style).setOrigin(e.origine[0], e.origine[1]).setDepth(1e5 - 1).setResolution(8); F.set(cle, t); }
        this.conseilsTextes.push(t);
      }
    },

    // La case sous le doigt (son numéro), ou -1 hors de la carte.
    tileAtPoint(wx, wy) {
      const cols = this.grid.cols, c = Math.floor(wx / T), r = Math.floor(wy / T);
      return c >= 0 && r >= 0 && c < cols && wy < this.world.h ? r * cols + c : -1;
    },

    // Le foyer : devant la porte de la pièce où l'on dort (modèle.foyer : sa case), sinon devant
    // l'Atelier, sinon (ferme générée) la place de l'ancienne maison ; null sur la ferme dessinée. Le personnage, la famille et le robot s'y rendent comme à la porte
    // de la maison (la ferme générée n'en a pas).
    // Le foyer est la porte de la pièce où l'on dort : elle peut donner dans une autre pièce (une
    // chambre qu'on rejoint par la salle) ; on se tient alors devant une porte d'entrée du même
    // bâtiment, dehors (frontDoor), et pas dans le mur sous la porte de la chambre (fiche 16).
    homeDoor() {
      const m = this.ctx.lastModel, cols = this.grid.cols;
      const c = m && Number.isInteger(m.foyer) ? m.foyer : null;
      if (c !== null) return this.frontDoor(c) || { x: (c % cols) * T + T / 2, y: (Math.floor(c / cols) + 1) * T + 6 };
      for (const e of (this.blocks || new Map()).values()) if (e.sorte === 'atelier') return { x: e.x, y: e.y + 8 };
      // rien de bâti : au bord de la Zone de culture, sur la place de l'ancienne maison
      const z = this.ctx.carte && this.objects.zone_culture;
      return z ? { x: Math.round(z.x + z.width / 2), y: Math.round(z.y - 20) } : null;
    },

    // Devant une porte d'entrée du bâtiment de la porte `porte` (une case) : la case libre, hors
    // de tout bâtiment, qui touche la porte (dessous d'abord, puis dessus, à gauche, à droite) ;
    // `porte` d'abord, puis les autres portes du bâtiment. Ses pieds { x, y }, ou null.
    frontDoor(porte) {
      const cols = this.grid.cols, B = this.blocks || new Map(), toits = this.toits || [];
      const bat = toits.find((t) => t.dedans.has(porte));
      const bati = (k) => toits.some((t) => t.dedans.has(k));
      const libre = (x, y) => !this.fermier || !this.fermier.standable || this.fermier.standable(x, y);
      const portes = [porte].concat(bat ? [...bat.dedans].filter((k) => k !== porte && estPorte((B.get(k) || {}).sorte)) : []);
      for (const d of portes) {
        const c = d % cols, r = Math.floor(d / cols);
        for (const [dc, dr] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
          const k = (r + dr) * cols + c + dc;
          if (c + dc < 0 || c + dc >= cols || bati(k)) continue;
          const p = { x: (c + dc) * T + T / 2, y: dr > 0 ? (r + 1) * T + 6 : (r + dr + 1) * T - 2 };
          if (libre(p.x, p.y)) return p;
        }
      }
      return null;
    },

    // L'intérieur de la maison (le bâtiment du foyer, sous son toit), où se tient un membre de la
    // famille couché sans lit pour lui (js/famille-ferme.js ; fiche 16b : plus de repas à table, les
    // chaises restent décrites), ou null sans maison :
    //   { dedans(x, y) : ses pieds sont-ils dans la maison ?,
    //     places : [{ x, y }] (les pieds au milieu des cases libres : ni bloc, ni meuble, ni le
    //       passage juste derrière une porte),
    //     chaises : [{ x, y (les pieds, assis), face, flip, depth, pied: { x, y } (d'où il s'y
    //       assoit, une case libre à côté) }] (tournées vers la table qui les touche) }
    // Refait quand les blocs ou les toits changent.
    homeInside() {
      const m = this.ctx.lastModel, cols = this.grid.cols, toits = this.toits || [];
      const c = m && Number.isInteger(m.foyer) ? m.foyer : null;
      const bat = c === null ? null : toits.find((t) => t.maison && t.dedans.has(c)) || toits.find((t) => t.maison);
      if (!bat) return null;
      const cle = bat.key + ':' + (this.blocsN || 0);
      if (this.maisonVue && this.maisonVue.cle === cle) return this.maisonVue.val;
      const B = this.blocks || new Map(), pris = new Map(), portes = [];
      for (const e of B.values()) {
        for (const k of e.cases || [e.case]) pris.set(k, e);
        if (estPorte(e.sorte)) portes.push(e.case);
      }
      const passage = new Set();
      for (const d of portes) for (const k of [d - 1, d + 1, d - cols, d + cols]) passage.add(k);
      const libre = (x, y) => !this.fermier || !this.fermier.standable || this.fermier.standable(x, y);
      const pied = (k) => ({ x: (k % cols) * T + T / 2, y: (Math.floor(k / cols) + 1) * T - 3 });
      const vide = (k) => bat.dedans.has(k) && !pris.has(k) && libre(pied(k).x, pied(k).y);
      const places = [...bat.dedans].filter((k) => vide(k) && !passage.has(k)).map(pied);
      const chaises = [];
      for (const e of B.values()) {
        if (e.sorte !== 'meuble_chaise' || !bat.dedans.has(e.case)) continue;
        const k = e.case;
        const cote = [k + cols, k - 1, k + 1, k - cols].find((j) => vide(j));
        if (cote === undefined) continue;
        // (tournée vers la table qui la touche, sinon vers nous)
        const table = [k - cols, k - 1, k + 1, k + cols].find((j) => pris.has(j) && /table/.test(pris.get(j).sorte));
        const vers = table === undefined ? { face: 'bas', flip: false } : global.CarteKit.regard((table % cols) - (k % cols), Math.floor(table / cols) - Math.floor(k / cols));
        chaises.push({ x: e.x, y: e.y - BLOCS_CARTE.assisDy, face: vers.face, flip: vers.flip, depth: e.img.depth + 0.1, pied: pied(cote) });
      }
      const val = { dedans: (x, y) => bat.dedans.has(Math.floor((y - 1) / T) * cols + Math.floor(x / T)), places, chaises };
      this.maisonVue = { cle, val };
      return val;
    },

    // Le four, la cuisinière, une armoire… sous le doigt : la fenêtre de sa station, ou null (le
    // réfrigérateur, plus haut qu'un bloc : toute sa hauteur).
    stationAt(wx, wy) {
      for (const e of (this.blocks || new Map()).values()) {
        // (I4 : l'étal du joueur, deux cases de large et son auvent)
        // (I5a, I5b, I5c : l'établi, le comptoir et l'enseigne d'un commerce — ceux qui ouvrent sa fenêtre —, deux cases de
        // large ; l'établi et l'enseigne, hauts)
        // (une armoire : toute son image, une ou deux cases de large)
        const win = BLOCS_CARTE.fenetres[e.sorte], commerce = win === 'commerce', large = commerce, armoire = win === 'armoire';
        const h = armoire ? e.img.displayHeight - 2 : e.sorte === 'refrigerateur' ? 34 : commerce && e.sorte !== 'comptoir' ? 40 : 24;
        const demi = armoire ? e.img.displayWidth / 2 + 1 : large ? T + 2 : T / 2 + 2;
        // (fiche I3e : la case du bloc touché, pour la cuisine du village : farm-stage.js la passe à la fenêtre)
        if (win && Math.abs(wx - e.x) <= demi && wy <= e.y + 2 && wy >= e.y - h) { this.blocTouche = e.case; return win; }
      }
      // (les tableaux accrochés aux murs, syncTableaux : le tableau en liège de la mairie, le tableau noir de l'école ;
      // un appui sur son image, tant que son mur se voit)
      for (const [c, e] of this.tableaux || new Map()) {
        const win = BLOCS_CARTE.fenetres[e.key.replace(/^meuble_/, '')], img = e.img;
        if (!win || !img.visible || img.alpha < 0.5) continue;
        if (Math.abs(wx - img.x) <= img.displayWidth / 2 + 3 && wy <= img.y + 3 && wy >= img.y - img.displayHeight - 3) { this.blocTouche = c; return win; }
      }
      return null;
    },

    // Où il se couche : la première paillasse (ou le premier lit) d'une pièce close (modèle.couchages), ou null.
    bedSpot() {
      return this.bedSpots()[0] || null;
    },

    // Les couchages, dans l'ordre (modèle.couchages ; le moteur : un par personne, le personnage
    // principal d'abord, puis la famille, js/engine/blocs.js nuitSansCouchage) : où l'on s'y
    // couche, { x, y (les pieds), depth, drap: { key, frame, x, y } }.
    bedSpots() {
      const m = this.ctx.lastModel, list = (m && m.couchages) || [], out = [];
      for (const c of list) {
        const s = this.bedSpotOf(c);
        if (s) out.push(s);
      }
      return out;
    },
    // Fiche 17 : le lit (ou la paillasse) sous le doigt, qu'on choisit pour le personnage : son
    // couchage, comme modèle.couchages l'écrit (en bas, sa case ; à l'étage, « etage:<case> »),
    // ou null. Seulement là où on le voit : sous un toit, quand le toit est levé (le personnage
    // dans le bâtiment) ; à l'étage, quand on le regarde.
    litAt(wx, wy) {
      const cols = this.grid.cols;
      const vu = (k) => !(this.toits || []).some((t) => t.dedans.has(k) && t.img.alpha > 0.5);
      if (this.niveau) {
        const lits = this.niveau >= 2 ? this.etageLits2 : this.etageLits, pre = this.niveau >= 2 ? 'etage2:' : 'etage:';
        if (!lits || !this.etagePoint) return null;
        const q = this.etagePoint(wx, wy), k = this.tileAtPoint(q.x, q.y);
        if (k < 0) return null;
        // (un lit fait deux cases de haut : sa case, celle du pied ; la tête, la case au-dessus)
        const e = lits.get(k), sous = lits.get(k + cols);
        if (e) return pre + k;
        if (sous && !sous.paillasse) return pre + (k + cols);
        return null;
      }
      const k = this.tileAtPoint(wx, wy);
      if (k < 0 || !vu(k)) return null;
      for (const e of (this.blocks || new Map()).values()) {
        if (e.sorte === 'paillasse' ? e.case === k : e.lit && (e.cases || [e.case]).includes(k)) return e.case;
        // (la tente de l'île, docs/jeu.md C18 : un couchage, son dessin dépasse de sa case : un appui dessus)
        if (e.sorte === 'tente' && e.img && e.img.getBounds().contains(wx, wy)) return e.case;
      }
      return null;
    },

    // Un lit tourné (A-1 ; `img` : son image, origine en bas au milieu ; `sens` : 1 à 3) : où se couche le
    // dormeur, pivoté avec lui (`angle`, en degrés : de dos, la tête en bas ; de profil, en travers, la tête
    // vers la tête de lit), sa couverture de cette vue (en miroir vers la gauche) ; null sans elle.
    // (`teinte` : { variante, couleurs } du lit, A-3 : sa couverture dans sa couleur)
    litDormeur(sens, img, dessin, depth, extra = {}, teinte = null) {
      const vue = sens === 2 ? '_dos' : '_cote', brut = 'meuble_' + dessin + vue + '_drap';
      if (!this.has(brut)) return null;
      const [drap, ech] = teinte ? this.imageMeuble(brut, teinte.variante, teinte.couleurs) : this.meubleHd(brut);
      const S = BLOCS_CARTE.litSens, top = img.y - img.displayHeight, gauche = img.x - img.displayWidth / 2;
      const base = { depth, drap: { key: drap, frame: undefined, ech, x: img.x, y: img.y, flip: sens === 3 }, ...extra };
      if (sens === 2) return { ...base, x: img.x, y: top + S.dos, angle: 180 };
      const y = top + S.coteHaut + (img.displayHeight - S.coteHaut - S.coteBas) / 2;
      return sens === 1 ? { ...base, x: gauche + S.cote, y, angle: -90 } : { ...base, x: gauche + img.displayWidth - S.cote, y, angle: 90 };
    },

    // A-3 : l'image `key` dans la variante de couleur `variante` (`couleurs` : [[#rrggbb du dessin, #rrggbb de la
    // variante]…], js/engine/blocs.js couleursVariante) : faite une fois, au premier besoin, en recolorant
    // ses pixels (rien n'est dessiné en plus : data/meubles.json, PALETTES) ; sa clé (« key~variante »). Sans
    // variante, ou l'image pas encore chargée : `key`.
    imageTeinte(key, variante, couleurs) {
      if (!variante || !couleurs || !couleurs.length || !this.textures.exists(key)) return key;
      const k = key + '~' + variante;
      if (this.textures.exists(k)) return k;
      // (son image et sa case : dans son atlas, piste 4, js/carte/atlas.js)
      const D = K.atlas.decoupe(this.textures, key), w = D.w, h = D.h;
      const cv = this.textures.createCanvas(k, w, h), g = cv.context;
      g.imageSmoothingEnabled = false;
      g.drawImage(D.img, D.x, D.y, w, h, 0, 0, w, h);
      const px = g.getImageData(0, 0, w, h), d = px.data;
      const hex = (c) => parseInt(c.slice(1), 16), table = new Map(couleurs.map(([de, vers]) => [hex(de), hex(vers)]));
      const rampes = estFin(key) ? segmentsDesRampes(couleurs) : null;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const rvb = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
        let v = table.get(rvb);
        // (un dessin fin : ses tons sont aussi entre ceux de la rampe)
        if (v === undefined && rampes) { v = entreDeuxTons(rampes, d[i], d[i + 1], d[i + 2]); table.set(rvb, v); }
        if (v === undefined || v === null) continue;
        d[i] = v >> 16; d[i + 1] = (v >> 8) & 255; d[i + 2] = v & 255;
      }
      g.putImageData(px, 0, 0);
      cv.refresh();
      return k;
    },

    // La couverture de la paillasse posée en (x, y) (sa version fine, si elle est chargée : blocHd).
    drapPaillasse(x, y) {
      const [key, frame] = this.blocHd('paillasse', BLOCS_CARTE.key, BLOCS_CARTE.frames.drap);
      return { key, frame, ech: echelleBloc(key), x, y };
    },

    bedSpotOf(c) {
      // un couchage de l'étage (« etage:<tuile> ») : js/carte/ferme/etage.js
      if (typeof c === 'string') {
        if (!this.etageBedSpot) return null;
        if (c.startsWith('etage:')) return this.etageBedSpot(Number(c.slice(6)));
        if (c.startsWith('etage2:')) return this.etageBedSpot(Number(c.slice(7)), 2);
        return null;
      }
      {
        const e = this.blocks && this.blocks.get(c);
        if (e && e.sorte === 'paillasse') return { x: e.x, y: e.y - BLOCS_CARTE.coucheY, depth: e.img.depth, drap: this.drapPaillasse(e.x, e.y) };
        // (la tente de l'île : on y dort dessous, elle couvre le dormeur comme une couverture)
        if (e && e.sorte === 'tente' && this.has('tente')) return { x: e.x, y: e.y - 2, depth: e.img.depth, drap: { key: 'tente', frame: undefined, x: e.x, y: e.y + 3 } };
        // un lit tourné (A-1) : le dormeur pivote avec lui, sous la couverture de cette vue
        if (e && e.lit && e.sens) return this.litDormeur(e.sens, e.img, e.dessin, e.img.depth, {}, e);
        // un lit de la maison : les pieds sous la couverture, la tête sur l'oreiller
        if (e && e.lit && this.has('meuble_' + e.dessin + '_drap')) {
          const top = e.img.y - e.img.displayHeight;
          // (un lit double, syncLitsDoubles : sa moitié, sous la couverture des deux places ; dans sa couleur, A-3)
          const g = e.paire ? (e.paire.gauche ? e : e.paire.autre) : null, dd = 'meuble_' + BLOCS_CARTE.litDouble.double + '_drap';
          const deux = g && this.has(dd), [key, ech] = this.imageMeuble(deux ? dd : 'meuble_' + e.dessin + '_drap', e.variante, e.couleurs);
          const drap = { key, frame: undefined, ech, x: deux ? g.img.x : e.x, y: deux ? g.img.y : e.img.y };
          return { x: e.x, y: Math.min(top + BLOCS_CARTE.litPieds, e.img.y - 1), depth: e.img.depth, drap };
        }
      }
      return null;
    },
  });
})(window);
