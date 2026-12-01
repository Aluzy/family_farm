/* carte/ferme/modele.js — la scène de la ferme : la synchronisation avec le modèle de vue.
 *
 * sync(modèle) : crée, met à jour ou détruit ce qui a changé (bâtiments, parcelles, arbres du
 * Verger, panneaux solaires, puits, citerne, personnage du joueur) ; idempotent.
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype : `this` est la
 * scène, `this.ctx` ce que la page lui a donné au montage (voir docs/architecture-phaser.md).
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T, SFX, TREE_OBJECT, ORCHARD_ADULT, TREE_BODY, DEFAULT_OBJECTS, WELL, PUMP_SHAKE_MS, TANK, FERMIER_FRAME, ZONE_LABEL_UP, BLOCS_CARTE, SOLEIL } = F.C;
  const { clamp, reducedMotion, v } = F;
  // Le personnage en essai du mode test (syncPerso ; la planche : scripts/personnage/essai_hd.py ou le Studio de
  // personnages de worker/src/sprites.html, qui écrivent sa taille de case et son échelle dans assets/personnages/essai_hd.json).
  // Les constantes frameWidth / frameHeight / echelle restent des valeurs de repli si le JSON n'a pas pu être lu.
  F.ESSAI_PERSO = { actif: false, cle: 'perso_essai_hd', fichier: 'personnages/essai_hd.png', json: 'personnages/essai_hd.json', frameWidth: 48, frameHeight: 42, echelle: 0.625 };

  F.partie({

    /* ---------- synchronisation avec le jeu ---------- */

    // Seules les machines ont changé (js/farm-stage.js update : `quoi`, un Set de 'chaines', 'botteleuses',
    // 'distributeurs') : leurs images, sans refaire le reste de la carte.
    syncMachines(model, quoi) {
      if (!this.ready) return;
      this.rawModel = model;
      if (quoi.has('botteleuses')) this.syncBotteleuses(model.botteleuses, model.botteVibre, model.fibres);
      if (quoi.has('distributeurs')) this.syncDistributeurs(model.distributeurs, model.grainEnMain);
      if (quoi.has('chaines')) this.syncChaines(model.chaines);
    },

    // Fiche 33 : les parties du modèle qui changent rarement sont annoncées par des événements de la scène
    // (this.events) plutôt que regardées à chaque image : `modele:presents` (la liste des présents devant la
    // porte : amis.js), `modele:citerne` (le texte de la bulle de la citerne : etiquettes.js). Émis quand la
    // partie change (et au premier modèle).
    evenementsModele(model) {
      const E = this.modeleVu || (this.modeleVu = { presents: null, citerne: null });
      if (!this.modeleEcoute) {
        this.modeleEcoute = true;
        this.events.on('modele:presents', (L) => { this.presentsLa = L.length > 0; });
        this.events.on('modele:citerne', (texte) => this.citerneTexte(texte));
      }
      const L = model.presents || [], cle = L.map((x) => x.de + ':' + x.objet + ':' + x.n).join('|');
      if (cle !== E.presents) { E.presents = cle; this.events.emit('modele:presents', L); }
      const c = model.citerneTexte || '';
      if (c !== E.citerne) { E.citerne = c; this.events.emit('modele:citerne', c); }
    },

    sync(model, force) {
      if (!this.ready) return;
      // Le personnage compare ce modèle au précédent : une case qu'il n'a pas encore
      // travaillée garde son ancien dessin (voir js/fermier.js).
      this.rawModel = model;
      this.evenementsModele(model);
      // (fiche 33 : la vie d'ambiance tire son hasard de la partie et du jour : ambient-life.js)
      if (global.AmbientLife && global.AmbientLife.graine && this.ambianceJour !== model.jour) { this.ambianceJour = model.jour; global.AmbientLife.graine(this.hasardDe('ambiance')); }
      if (this.family) this.family.sync(model);
      // (en ligne : ce qu'un autre joueur vient de faire n'est pas un geste de son personnage à lui)
      const EL = global.FermeEnLigne;
      const distant = !!(EL && EL.changement === 'distant');
      if (EL) EL.changement = null;
      if (this.fermier) model = this.fermier.filter(model, { distant });
      const rebuild = !!force;                     // premier affichage ou affichage forcé

      // Lumière de l'heure (CarteKit.voile) : en fondu, sauf au premier affichage.
      this.lumiere.set(model.heure, force);
      // le brouillard du grand monde et la boussole (brouillard.js, boussole.js : fiche 8)
      if (this.syncBrouillard) this.syncBrouillard(model.brouillard);
      if (this.syncBoussole) this.syncBoussole(model.boussole);

      // Lieux : modèle.batiments[id] = { visible, nom, badge } (ou un simple booléen).
      const shown = model.batiments || {};
      const info = (id) => {
        const v = shown[id];
        const o = v && typeof v === 'object' ? v : { visible: !!v };
        return o.visible ? o : null;
      };
      // (en ligne : son personnage à lui, celui de sa partie solo ; js/ui/en-ligne.js)
      const moi = global.FermeEnLigne && global.FermeEnLigne.moi;
      if (moi) this.syncPerso(moi.perso | 0, moi.apparence || null, null);
      else this.syncPerso(model.perso | 0, model.apparence || null, model.coiffe || null);
      this.syncFloors(model.sols);
      this.syncPaths(model.chemins);
      if (this.syncPortIle) this.syncPortIle(model.portIle || null);   // (le port de l'île : port-ile.js)
      this.syncBeasts(model.enclos, model.heure);
      this.fireOn = !!model.fourAllume;
      this.cuisineOn = !!model.cuisineAllumee;
      this.meuleOn = !!model.meuleTourne;
      this.syncBlocks(model.blocs, model.bati, model.pieces, model.serreMurs);   // (avant le puits et la citerne : posés sur leurs blocs)
      this.syncBassins(model.blocs);      // (les bassins : leur image, leur eau vivante, bassins.js)
      this.syncSilo(model.blocs);         // (les blocs de silo : leurs caisses, ou le silo qu'ils forment, silo.js)
      this.syncAbeilles(model);   // (les abeilles des ruches, et les fleurs où elles butinent)
      this.syncBotteleuses(model.botteleuses, model.botteVibre, model.fibres);   // (après les blocs : leurs images)
      this.syncDistributeurs(model.distributeurs, model.grainEnMain);
      this.syncChaines(model.chaines);                                           // (après les blocs : leurs images, chaines.js)
      this.syncTableaux(model.tableaux);                                         // (après les blocs : sur leurs murs)
      this.syncGrimpants(model.grimpants);                                       // (les rosiers grimpants : sur les murs aussi)
      this.syncGuirlandes(model.guirlandes);                                     // (les guirlandes lumineuses : en haut des façades)
      this.syncEtage(model.etage, model.niveau, model.vueNiveau);                // (après les blocs : ceux sous l'étage se cachent)
      this.syncPapiers(model.papiers, model.papiersEtage, model.papiersNiveau2);                     // (les papiers peints : sur les murs, en bas et à l'étage)
      this.syncToits(model.toits);
      this.syncVoilure(model.moulinTour);
      this.syncWell(!!model.pompe, !!model.pompeEnMarche);
      this.syncTank(model.citerne == null ? -1 : model.citerne | 0);
      this.syncGatherables(model.ramassables);
      this.syncPieces(model.morceaux);
      this.syncSurbrillance(model.surbrillance);   // (le didacticiel : après les ramassables et les blocs)
      this.syncPlantation(model.plantation);       // (planter un arbre : les cases possibles)
      this.syncPousses(model.pousses);   // (les arbres plantés d'une graine : une jeune pousse,
      this.syncForet(model.foret);       //  puis un arbre, foret.js)
      this.syncMassifs(model.massifs);   // (les fleurs semées dans l'herbe, massifs.js)

      // Parcelles des deux zones : on crée, met à jour, détruit. Tuiles jointives depuis le
      // coin de chaque rectangle (zone_culture_1, zone_culture_2).
      this.grid.cols = Math.max(1, model.cols | 0);
      const seen = new Set();
      for (const z of this.zones(model)) {
        z.plots.forEach((p, i) => {
          const at = z.pos(z.slot(p, i));
          if (!at) return;                         // plus de parcelles que d'emplacements
          seen.add(p.id);
          const x = at.x + T / 2, y = at.y + T / 2;
          let e = this.plots.get(p.id);
          if (!e) {
            // la terre de la parcelle : à plat sur le sol (au-dessus du plancher de la Serre), sous
            // les ombres du soleil (soleil.js) qui s'y portent comme sur l'herbe
            const terre = (BLOCS_CARTE.solDepth + SOLEIL.depth) / 2;
            e = { soil: this.add.image(x, y, 'ph_dry').setDepth(terre), crop: null, key: '', tween: null };
            e.soil.fixe = true;   // (fiche 26 : décor fixe, decor.js cullScene)
            this.plots.set(p.id, e);
          }
          // (dans la Serre, la terre est celle de son bac, dessinée au sol avec ses planches,
          // drawZoneDirt : rien par-dessus, sauf la tache humide d'une parcelle arrosée)
          if (z.id === 'serre' && this.has('soil_wet_serre')) e.soil.setPosition(x, y).setTexture('soil_wet_serre').setVisible(!!p.arrosee);
          else e.soil.setPosition(x, y).setTexture(p.arrosee ? this.tex('soil_wet', 'ph_wet') : this.tex('soil_dry', 'ph_dry')).setVisible(true);
          this.syncCrop(e, p, x, y);
        });
        // Étiquette de la zone : calée à gauche sur les parcelles, au-dessus de la barrière.
        // version 1.15 : sur l'ancienne Zone de culture, près de la maison
        const o = z.place && this.objects.zone_culture;
        if (o) this.syncLabel(z.id, info(z.id), z.id, Math.round(o.x / T) * T, Math.round(o.y / T) * T - ZONE_LABEL_UP, 'gauche');
      }
      for (const [id, e] of this.plots) {
        if (!seen.has(id)) { this.destroyPlot(e); this.plots.delete(id); }
      }
      this.syncZoneGround(model);
      this.syncHoeGrid(model.labourables);
      this.syncGisements(model.gisements);
      this.syncRocks(model.rochers);
      this.syncFelled(model.abattus);
      if (this.ctx.monde) this.syncMonde(model.monde, distant);   // (ce qui est pris dans le grand monde : recolte-monde.js ; I9b : par un autre joueur)
      this.syncTouffesSemees(model.touffesSemees);
      this.syncCutGrass(model.fauchees);
      this.syncSprinklers(model.asperseurs);
      this.syncRobot(model.robot);
      this.syncTrees(model.arbres || [], rebuild);
      this.syncPiles(model.ramasser || []);
      // L'ambiance reçoit l'heure et les images des arbres (jamais le modèle) : elle
      // ne les anime pas, elle y fait partir feuilles et écureuils. Elle reçoit aussi l'image
      // de l'Étable et du Poulailler (s'ils sont affichés, avec leur vraie image) et le nombre
      // de bêtes : elle ouvre les portes le matin et fait sortir les bêtes.
      if (this.ambient) {
        const leafy = [];
        for (const e of this.trees.values()) if (e.key.indexOf('ph_') !== 0 && e.a.stade >= ORCHARD_ADULT) leafy.push(e.sprite);
        // (les cases bâties : les bâtiments en blocs, sous leur toit, et tous les blocs posés ; ni
        // oiseau, ni luciole, ni papillon n'y vont, ambient-life.js)
        const bati = (model.blocs || []).map((b) => b.case);
        for (const t of model.toits || []) for (const c of t.cases) bati.push(c);
        // (la pluie : les animaux de compagnie rentrent dans la maison, par le chemin du personnage)
        if (!this.abriCompagnons) {
          // (les places libres de la maison, sans les cases où un meuble vient d'être posé)
          this.abriCompagnons = () => {
            const h = this.homeInside(), B = this.blocks, cols = this.grid.cols;
            if (!h || !B) return h;
            const pris = new Set();
            for (const e of B.values()) for (const k of e.cases || [e.case]) pris.add(k);
            return { dedans: h.dedans, places: h.places.filter((q) => !pris.has(Math.floor((q.y - 1) / T) * cols + Math.floor(q.x / T))) };
          };
          this.cheminCompagnons = (x0, y0, x1, y1) => (this.fermier && this.fermier.path ? this.fermier.path(x0, y0, x1, y1) : null);
        }
        this.ambient.setContext({
          hour: model.heure, trees: leafy, herd: model.animaux || {}, compagnons: model.compagnons || [], bati, cols: this.grid.cols,
          pluie: !!(model.meteo && model.meteo.pluie), abri: this.abriCompagnons, chemin: this.cheminCompagnons,
          // (fiche 32 : le chien le suit parfois)
          joueur: this.joueurCompagnons || (this.joueurCompagnons = () => (this.fermier && this.fermier.pos ? this.fermier.pos() : null)),
        });
      }
      this.placeLabels();
    },

    // Version 1.17 : le personnage du joueur, un des 50 du catalogue (assets/personnages). Sa
    // planche est chargée la première fois qu'il est choisi ; d'ici là, la fermière.
    // Étape E6 : son apparence à lui (apparence) remplace son personnage du catalogue (js/carte/planches.js).
    // Étape E7 : coiffe, la pièce d'équipement qu'il porte sur la tête (son casque, son chapeau de paille).
    // Le mode test, « Personnage en essai » (js/ui/testmode.js) : FermeCarte.ESSAI_PERSO.actif, sa planche
    // (scripts/personnage/essai_hd.py, des cases de 48 × 42, ou le Studio de personnages, des cases de 48 × 48 :
    // docs/studio-personnages.md) remplace celle du joueur, à son échelle (la taille des autres personnages).
    // La taille des cases et l'échelle sont lues dans essai_hd.json avant la planche.
    syncPerso(n, apparence, coiffe) {
      this.persoArgs = [n, apparence, coiffe];
      const E = global.FermeCarte.ESSAI_PERSO;
      if (E.actif && this.fermier) {
        if (this.persoCle === E.cle) return;
        this.persoCle = E.cle;
        const poser = () => { if (this.persoCle === E.cle && this.textures.exists(E.cle)) this.fermier.setSheet(E.cle, E.echelle); };
        if (this.textures.exists(E.cle)) { poser(); return; }
        const chargerPlanche = () => {
          const meta = this.cache && this.cache.json && this.cache.json.get(E.cle + '_meta');
          if (meta && typeof meta === 'object') {
            if (Number.isInteger(meta.frameWidth) && meta.frameWidth > 0) E.frameWidth = meta.frameWidth;
            if (Number.isInteger(meta.frameHeight) && meta.frameHeight > 0) E.frameHeight = meta.frameHeight;
            if (typeof meta.echelle === 'number' && Number.isFinite(meta.echelle) && meta.echelle > 0) E.echelle = meta.echelle;
          }
          if (this.textures.exists(E.cle)) { poser(); return; }
          this.load.spritesheet(E.cle, v(E.fichier), { frameWidth: E.frameWidth, frameHeight: E.frameHeight });
          this.load.once('complete', poser);
          this.load.start();
        };
        const cleMeta = E.cle + '_meta';
        if (!E.json || (this.cache && this.cache.json && this.cache.json.exists(cleMeta))) { chargerPlanche(); return; }
        this.load.json(cleMeta, v(E.json));
        this.load.once('complete', chargerPlanche);
        this.load.start();
        return;
      }
      const P = global.CartePlanches;
      const propre = !!(P && (apparence || coiffe));
      const key = propre ? P.cleMembre({ perso: n, enfant: false, apparence, coiffe }) : n ? 'perso_' + n : null;
      if (!this.fermier || !key || key === this.persoCle) return;
      this.persoCle = key;
      this.persoN = n;
      const apply = () => { if (this.persoCle === key && this.has(key)) this.fermier.setSheet(key); };
      if (this.textures.exists(key)) { apply(); return; }
      if (propre) {
        const faire = () => { P.texturesMembre(this, { perso: n, enfant: false, apparence, coiffe }); apply(); };
        if (P.chargerDonnees(this, { couches: v('personnages/couches.json'), catalogue: v('personnages/catalogue.json') }, faire)) faire();
        return;
      }
      // (la planche assemblée depuis ses couches, js/carte/planches.js, si le réglage le demande ; sinon le PNG)
      if (P && P.charger(this, key, null, v(K.planche(n)))) { apply(); return; }
      if (!P) this.load.spritesheet(key, v(K.planche(n)), FERMIER_FRAME);
      this.load.once('complete', apply);
      this.load.start();
    },

    // Arbres du Verger (version 1.13) : chaque case du Verger (arbre ou emplacement libre)
    // se pose sur le rectangle arbre_verger_<case + 1>, pied au bas du rectangle, avec le
    // dessin de son stade. Au-delà des rectangles de la carte, rien n'est dessiné. La ferme
    // générée (a.sol) : l'arbre planté dans le sol, sur sa case de la carte (treeRect).
    // modèle.arbres[] = { case, id, libre, fruits, dessin, stade } (dessin : l'image de verger.png).
    syncTrees(arbres, rebuild) {
      const seen = new Set();
      const own = this.has('verger');
      for (const a of arbres) {
        const o = a.sol ? this.treeRect(a.case) : this.objects[TREE_OBJECT + (a.case + 1)];
        if (!o) continue;
        seen.add(a.case);
        const key = own ? 'verger' : a.libre ? null : this.tex('tree_' + SFX, 'ph_arbre');
        let e = this.trees.get(a.case);
        if (e && (rebuild || e.key !== key)) { e.sprite.destroy(); this.trees.delete(a.case); e = null; this.sunDirty = true; }
        if (!key) continue;
        if (!e) {
          const sprite = this.add.image(0, 0, key, key.indexOf('ph_') !== 0 ? 0 : undefined);
          sprite.setOrigin(0.5, 1);
          e = { sprite, key, a };
          this.trees.set(a.case, e);
          this.sunDirty = true;
        }
        e.a = a;
        if (own && e.sprite.frame.name !== a.dessin) { e.sprite.setFrame(a.dessin); this.sunDirty = true; }
        const x = Math.round(o.x + o.width / 2), y = Math.round(o.y + o.height);
        e.sprite.setPosition(x, y).setDepth(y);
      }
      for (const [c, e] of this.trees) {
        if (!seen.has(c)) { e.sprite.destroy(); this.trees.delete(c); this.sunDirty = true; }
      }
      // la ferme générée : un arbre planté ferme sa case au passage (blockCells)
      const sol = arbres.filter((a) => a.sol).map((a) => a.case).join();
      if (sol !== (this.treesSol || '')) { this.treesSol = sol; if (this.fermier && this.fermier.regrid) this.fermier.regrid(); }
    },

    // Le rectangle d'un arbre planté dans le sol (la ferme générée) : la taille de ceux du Verger,
    // le pied au bas de sa case, centré sur elle.
    treeRect(c) {
      const cols = this.grid.cols, x = (c % cols) * T + T / 2, y = (Math.floor(c / cols) + 1) * T;
      return { x: x - 32, y: y - 78, width: 64, height: 78 };
    },

    // Zone touchable d'une case du Verger : la taille du dessin (les petits dessins
    // n'occupent que le bas de leur image de 80×80).
    orchardBox(e) {
      const st = e.a ? e.a.stade : 2;
      if (st < 0) return { w: 28, h: 12 };
      if (st === 0) return { w: 18, h: 24 };
      if (st === 1) return { w: 30, h: 40 };
      return { w: e.sprite.displayWidth * TREE_BODY, h: 64 };
    },

    // Le puits est toujours là ; la pompe s'y ajoute une fois achetée. Comme un bâtiment :
    // bas-centre de l'image sur le bas-centre du rectangle, profondeur = y du pied.
    // En marche, la pompe vibre : un pixel à droite, puis à sa place, et ainsi de suite.
    // Essai : le puits dessiné en définition double (WELL.hd, s'il est chargé) ; la pompe reste celle de puits.png,
    // posée contre lui (sans le tuyau de l'ancien dessin).
    syncWell(pompe, enMarche) {
      if (!this.has(WELL.key)) return;
      const F = WELL.frames, HD = this.has(WELL.hd.key) ? WELL.hd : null;
      // la ferme générée : le puits est un bloc posé (étape 5b-2), sinon il n'y en a pas
      const rect = this.ctx.carte ? this.blockRect('puits') : null;
      const at = rect ? rect.x + ',' + rect.y : '';
      if (this.ctx.carte && this.well && this.wellAt !== at) {
        this.well.destroy(); this.well = null;
        if (this.pump) { this.pump.destroy(); this.pump = null; }
        if (this.pumpShake) { this.pumpShake.remove(); this.pumpShake = null; }
        this.sunDirty = true;
      }
      if (this.ctx.carte && !rect) return;
      // (sa profondeur : 3 px au-dessus de son pied ; qui puise à côté de lui, les pieds 2 px
      // au-dessus du bas de sa case, passe devant son toit, pas derrière : placesPuits, puits.js)
      if (!this.well) { this.well = HD ? this.placeProp(HD, rect) : this.placeProp(WELL, rect); this.well.setDepth(this.well.y - 3); this.well.dessinFin = !!HD; this.wellAt = at; this.sunDirty = true; }
      const image = pompe ? F.tuyau : F.puits;
      if (!HD && this.well.frame.name !== image) { this.well.setFrame(image); this.sunDirty = true; }
      // (la place de la pompe : sur le bas de l'ancien dessin ; contre le puits en définition double)
      const pompeX = this.well.x + (HD ? HD.pompeX : 0);
      if (pompe && !this.pump) {
        // (la pompe en définition double, WELL.pompeHd, si elle est chargée)
        const PH = WELL.pompeHd;
        this.pump = this.has(PH.key)
          ? this.add.image(pompeX + PH.dx, this.well.y - PH.dy, PH.key).setOrigin(0, 1).setScale(PH.echelle).setDepth(this.well.depth + 0.1)
          : this.add.image(pompeX, this.well.y, WELL.key, F.pompe).setOrigin(0, 1).setDepth(this.well.depth + 0.1);
        this.pumpX = this.pump.x;   // (sa place : la vibration en part)
      } else if (!pompe && this.pump) {
        this.pump.destroy();
        this.pump = null;
      }
      const shake = !!this.pump && enMarche && !reducedMotion();
      if (shake && !this.pumpShake) {
        this.pumpShake = this.time.addEvent({
          delay: PUMP_SHAKE_MS, loop: true,
          callback: () => { if (this.pump) this.pump.x = this.pump.x === this.pumpX ? this.pumpX + 1 : this.pumpX; },
        });
      } else if (!shake && this.pumpShake) {
        this.pumpShake.remove();
        this.pumpShake = null;
        if (this.pump) this.pump.x = this.pumpX;
      }
    },

    // La citerne, une fois le réservoir acheté : l'eau monte dans son tube de niveau.
    syncTank(niveau) {
      // la ferme générée : la citerne est un bloc posé (étape 5b-2)
      const rect = this.ctx.carte ? this.blockRect('citerne') : null;
      const at = rect ? rect.x + ',' + rect.y : '';
      if (niveau < 0 || !this.has(TANK.key) || (this.ctx.carte && !rect) || (this.tank && this.tankAt !== at)) {
        if (this.tank) { this.tank.destroy(); this.tank = null; this.sunDirty = true; }
        if (niveau < 0 || !this.has(TANK.key) || (this.ctx.carte && !rect)) return;
      }
      if (!this.tank) { this.tank = this.placeProp(this.has(TANK.hd.key) ? TANK.hd : TANK, rect); this.tankAt = at; this.sunDirty = true; }
      const f = Math.min(niveau, TANK.max);
      // (un niveau de capacité de plus : la cuve grandit, son ombre aussi)
      if (Math.floor(Number(this.tank.frame.name) / 5) !== Math.floor(f / 5)) this.sunDirty = true;
      this.tank.setFrame(f);
    },

    // Image d'une planche posée comme un bâtiment sur le rectangle `def.object` (ou `rect`). Une image seule
    // dessinée plus fin (def.echelle, sans def.frame : le puits en définition double) : à sa taille affichée.
    placeProp(def, rect) {
      const o = rect || this.objects[def.object] || DEFAULT_OBJECTS[def.object];
      const k = def.echelle || 1, src = def.frame ? null : this.textures.get(def.key).getSourceImage();
      const w = Math.round((src ? src.width : def.frame.frameWidth) * k);
      const h = Math.round((src ? src.height : def.frame.frameHeight) * k);
      const x = clamp(Math.round(o.x + o.width / 2 - w / 2), 0, this.world.w - w);
      const y = clamp(Math.round(o.y + o.height), h, this.world.h);
      return (src ? this.add.image(x, y, def.key) : this.add.image(x, y, def.key, 0)).setOrigin(0, 1).setScale(k).setDepth(y);
    },

    // De combien de px la plante est remontée au-dessus du bas de sa case (config.js CULTURE_MONTE) : la même pour
    // toutes, leurs dessins sont alignés dans crops.png (scripts/carte/aligner_cultures.py).
    cultureMonte() {
      return F.C.CULTURE_MONTE;
    },

    syncCrop(e, p, x, y) {
      const key = p.culture ? p.culture + ':' + p.phase : '';
      if (key !== e.key) {
        if (e.crop) { if (e.tween) e.tween.stop(); e.crop.destroy(); e.crop = null; e.tween = null; }
        // (la même culture, un stade plus loin : elle a poussé, son éclat vert plus bas : eclats.js)
        const avant = e.key ? e.key.split(':') : null;
        const pousse = !!avant && !!p.culture && avant[0] === p.culture && Number(p.phase) > Number(avant[1]);
        e.key = key;
        if (p.culture) {
          const framed = this.has('crops') && this.ctx.crops[p.culture];
          if (framed) {
            e.crop = this.add.image(x, y + T / 2 - this.cultureMonte(p.culture), this.has('crops_x2') ? 'crops_x2' : 'crops', key).setOrigin(0.5, 1);
            e.crop.fixe = true;
          } else {
            // Sans image : l'emoji de la culture, grossit avec les phases.
            e.crop = this.add.text(x, y + 6, p.icone, { fontSize: '12px' }).setOrigin(0.5, 1).setScale(0.45 + 0.18 * Math.max(0, p.phase));
          }
          e.crop.setDepth(y + 1);
          // Petite apparition : la case « change » sous les yeux du joueur.
          e.crop.setAlpha(0);
          this.tweens.add({ targets: e.crop, alpha: 1, duration: 250 });
          if (pousse && this.eclatPousse) this.eclatPousse(e.crop, x, y + T / 2);
        }
      }
      if (e.crop) e.crop.setPosition(x, e.crop.type === 'Text' ? y + 6 : y + T / 2 - this.cultureMonte(p.culture));
      // Mûre : la plante se balance doucement pour attirer l'appui.
      if (e.crop && p.mature && !e.tween && !reducedMotion()) {
        e.tween = this.tweens.add({ targets: e.crop, angle: { from: -4, to: 4 }, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      if (e.crop && !p.mature && e.tween) { e.tween.stop(); e.tween = null; e.crop.setAngle(0); }
    },

    destroyPlot(e) {
      if (e.tween) e.tween.stop();
      if (e.crop) e.crop.destroy();
      e.soil.destroy();
    },
  });
})(window);
