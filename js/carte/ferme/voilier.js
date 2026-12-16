/* carte/ferme/voilier.js — la scène de la ferme : le voilier de commerce du port de l'île (docs/jeu.md § 9.4).
 *
 * Dès le port de niveau PORT.BAC.QUOTIDIEN (5), le bac est un voilier qui passe chaque jour (js/engine/bac.js) : il
 * arrive du large pendant l'heure d'avant son accostage (BAC.HEURES[0], 9 h), reste le long du ponton, puis repart à
 * BAC.HEURES[1] (17 h) : il vire de bord vers le large (VIRAGE h, ses vues tournent d'un huitième de tour à la fois),
 * et s'éloigne (APPROCHE h) jusqu'à disparaître. Le modèle (model.portIle.voilier : { heures, approche, large, virage, secondes })
 * dit qu'il passe ; sa place se déduit du ponton (racine, sens) : le long de sa moitié du large, du côté de la mer
 * libre (loin de la digue), la proue vers la terre.
 *
 * L'image : assets/voilier.png (scripts/carte/voilier/decoupe.py), 8 vues de 96 × 97, la proue vers N, NE, E, SE, S,
 * SO, O, NO ; le bas de chaque vue est sa ligne de flottaison (son pied : il est rangé selon lui). Il se balance d'un
 * pixel sur l'eau (immobile avec « animations réduites »).
 *
 * L'heure : celle du modèle (model.heure), avancée entre deux modèles au rythme du jeu (une heure toutes les
 * SECONDES_PAR_HEURE s), sans dépasser un pas de plus (une fenêtre ouverte arrête le temps).
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const F = global.FermeCarte;
  const { T } = F.C;
  const VOILIER = { key: 'voilier', file: 'voilier.png', frame: { frameWidth: 96, frameHeight: 97 }, demiLarge: 16, ecart: 4, balance: 760 };
  F.VOILIER = VOILIER;
  // la caisse de dépôt de la commande de la semaine (scripts/carte/voilier/caisse.py) : la commande en cours, honorée
  const DEPOT = { key: 'caisse_depot', file: 'caisse_depot.png', frame: { frameWidth: 24, frameHeight: 28 } };
  F.DEPOT = DEPOT;
  // les vues : la proue vers N, NE, E, SE, S, SO, O, NO (la vue k : l'angle −90° + 45° × k, y vers le bas)
  const CAP = { N: 0, E: 2, S: 4, O: 6 };
  const SENS = { S: [0, 1], N: [0, -1], E: [1, 0], O: [-1, 0] };
  const vecteur = (k) => {
    const a = ((-90 + 45 * k) * Math.PI) / 180;
    return [Math.cos(a), Math.sin(a)];
  };
  const lisse = (t) => t * t * (3 - 2 * t);

  /**
   * Sa place le long du ponton `p` (racine, sens, eau, roches) : le point de sa ligne de flottaison, sa vue (la proue
   * vers la terre), le côté du ponton où il est (b : un vecteur), la direction du large (d).
   * @param {object} p le port du modèle
   * @param {number} W les colonnes de la carte
   */
  function placeAQuai(p, W) {
    const rx = (p.racine % W) * T,
      ry = Math.floor(p.racine / W) * T;
    const d = SENS[p.sens];
    if (!d) return null;
    const eau = new Set(p.eau || []);
    const mer = (x, y) => eau.has(Math.floor(y / T) * W + Math.floor(x / T));
    const roches = p.roches || [];
    // les deux côtés possibles : chacun, son point et la mer qu'il lui faut (le long de la moitié du large)
    const cotes = [];
    if (p.sens === 'S' || p.sens === 'N') {
      const bas = p.sens === 'S' ? ry + 8 * T - 2 : ry - T;
      for (const s of [-1, 1]) {
        const x = s < 0 ? rx - VOILIER.ecart - VOILIER.demiLarge : rx + 2 * T + VOILIER.ecart + VOILIER.demiLarge;
        const test = [0, 1, 2, 3].map((k) => [x, bas - k * T - T / 2]);
        cotes.push({ x, y: bas, b: [s, 0], test });
      }
    } else {
      const cx = p.sens === 'E' ? rx + 8 * T - 50 : rx - 6 * T + 50;
      for (const s of [-1, 1]) {
        const y = s < 0 ? ry - 8 : ry + 2 * T + 24;
        const test = [-2, -1, 0, 1, 2].map((k) => [cx + k * T, y - 8]);
        cotes.push({ x: cx, y, b: [0, s], test });
      }
    }
    // (la mer libre le long de lui ; à égalité, loin de la digue)
    // (la caisse de dépôt, sur une voie du ponton : de son côté, à mer égale)
    const dc = Number.isInteger(p.depot && p.depot.case) ? p.depot.case : null;
    const cDepot = dc === null ? 0 : d[0] === 0 ? ((dc % W) * T > rx ? 1 : -1) : (Math.floor(dc / W) * T > ry ? 1 : -1);
    const note = (c) => {
      let n = c.test.filter(([x, y]) => mer(x, y)).length * 100 + (cDepot && (c.b[0] || c.b[1]) === cDepot ? 50 : 0);
      for (const [x, y] of roches) n += Math.hypot(x * T - c.x, y * T - c.y) / T;
      return n;
    };
    const c = cotes.reduce((a, b) => (note(b) > note(a) ? b : a));
    const k0 = (CAP[p.sens] + 4) % 8;
    // (il vire vers le large de son côté : le premier huitième de tour qui l'écarte du ponton)
    const [hx, hy] = vecteur(k0 + 1);
    const tourne = hx * c.b[0] + hy * c.b[1] > 0 ? 1 : -1;
    return { x: c.x, y: c.y, k0, tourne, b: c.b, d };
  }

  F.partie({
    // Le voilier du modèle (model.portIle.voilier), et l'heure du modèle : retenus pour stepVoilier.
    syncVoilier(p, heure) {
      const v = p && p.voilier;
      this.syncDepot(p);
      const cle = v ? `${p.racine},${p.sens},${(p.roches || []).length},${(p.eau || []).length},${p.depot ? p.depot.case : ''}` : '';
      if (cle !== this.voilierCle) {
        this.voilierCle = cle;
        this.voilierPlace = v ? placeAQuai(p, this.grid.cols) : null;
      }
      this.voilierReglages = v || null;
      if (typeof heure === 'number' && heure !== this.voilierHeure) {
        this.voilierHeure = heure;
        this.voilierA = this.time.now;
      }
      if (!v && this.voilierImg) this.voilierImg.setVisible(false);
    },

    // La caisse de dépôt du modèle (model.portIle.depot : { case, faite }), posée sur sa case du ponton (ou ôtée).
    syncDepot(p) {
      const dp = p && p.depot;
      if (!dp || !this.textures.exists(DEPOT.key)) {
        if (this.depotImg) this.depotImg.setVisible(false);
        this.depotCase = null;
        return;
      }
      const W = this.grid.cols,
        x = (dp.case % W) * T + T / 2,
        y = Math.floor(dp.case / W) * T + T;
      if (!this.depotImg) this.depotImg = this.add.image(0, 0, DEPOT.key, 0).setOrigin(0.5, 1);
      this.depotImg.setVisible(true).setFrame(dp.faite ? 1 : 0).setPosition(x, y).setDepth(y);
      this.depotCase = dp.case;
    },

    // Un appui sur la caisse de dépôt (sa case, ou celle du dessus où monte son image) → { depot } (hitAt), ou null.
    depotAt(t) {
      const c = this.depotCase;
      if (c == null || t < 0 || (this.ctx.lastModel && this.ctx.lastModel.bati)) return null;
      return t === c || t === c - this.grid.cols ? { depot: c } : null;
    },

    // La caisse touchée : le personnage va à côté d'elle (l'autre voie du ponton), le parchemin de la commande s'ouvre.
    depotTouche(c) {
      const W = this.grid.cols,
        p = this.ctx.lastModel && this.ctx.lastModel.portIle;
      if (p && this.fermier && this.fermier.goTo) {
        const vertical = p.sens === 'S' || p.sens === 'N';
        const r = p.racine,
          voisin = vertical ? (c % W === r % W ? c + 1 : c - 1) : Math.floor(c / W) === Math.floor(r / W) ? c + W : c - W;
        this.fermier.goTo((voisin % W) * T + T / 2, Math.floor(voisin / W) * T + T / 2);
      }
      this.ctx.bridge.act('stage-open', { window: 'commande' });
    },

    // Chaque image : sa place à l'heure qu'il est (au large, à quai, en virant, en partant), ou caché.
    stepVoilier() {
      const v = this.voilierReglages,
        q = this.voilierPlace;
      if (!v || !q || !this.textures.exists(VOILIER.key)) return;
      const sph = (v.secondes || 30) * 1000;
      const h = this.voilierHeure + Math.min(Math.max(0, this.time.now - (this.voilierA || 0)), 1500) / sph;
      const [a, b] = v.heures,
        ap = v.approche,
        vi = v.virage,
        L = v.large * T;
      let x = q.x,
        y = q.y,
        k = q.k0,
        alpha = 1;
      if (h < a - ap || h > b + vi + ap) {
        if (this.voilierImg) this.voilierImg.setVisible(false);
        return;
      }
      if (h < a) {
        // (il arrive du large, en ralentissant)
        const t = lisse((h - (a - ap)) / ap);
        x = q.x + q.d[0] * L * (1 - t);
        y = q.y + q.d[1] * L * (1 - t);
        alpha = Math.min(1, t * 5);
      } else if (h > b && h <= b + vi) {
        // (il vire de bord, s'écartant un peu du ponton)
        const t = (h - b) / vi;
        k = (q.k0 + q.tourne * Math.min(4, Math.floor(t * 5)) + 8) % 8;
        x = q.x + q.b[0] * 8 * t;
        y = q.y + q.b[1] * 8 * t;
      } else if (h > b + vi) {
        // (il part vers le large, en prenant de la vitesse)
        const t = (h - b - vi) / ap,
          e = t * t;
        k = (q.k0 + 4) % 8;
        x = q.x + q.b[0] * 8 + q.d[0] * L * e;
        y = q.y + q.b[1] * 8 + q.d[1] * L * e;
        alpha = Math.min(1, (1 - t) * 5);
      }
      if (!this.voilierImg) this.voilierImg = this.add.image(0, 0, VOILIER.key, 0).setOrigin(0.5, 1);
      const balance = global.CarteKit.reduit() ? 0 : Math.round(Math.sin(this.time.now / VOILIER.balance));
      this.voilierImg
        .setVisible(true)
        .setFrame(k)
        .setAlpha(alpha)
        .setPosition(Math.round(x), Math.round(y) + balance)
        .setDepth(Math.round(y));
    },
  });
})(window);
