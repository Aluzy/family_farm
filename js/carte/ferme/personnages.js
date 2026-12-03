/* carte/ferme/personnages.js — la scène de la ferme : ce que les personnages de la carte (les villageois, les invités,
 * les autres joueurs) ont en commun : leur planche (clePerso, chargePerso, casesPerso), les cases libres (pied, libre,
 * pres), un pas sur leur chemin en contournant le personnage du joueur et leurs voisins (habAvancer), leur bulle et leur
 * voix (habitantDit, habitantBabil). Repris des habitants des hameaux du grand monde (fiche 7b), retirés au lot 1c du
 * ménage.
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T } = F.C;
  const { v } = F;
  const VITESSE = K.VITESSES.famille;     // px/s : { adulte, enfant }
  const PAROLE_MS = 6000;                  // la bulle d'un personnage qu'on a touché
  // contourner le personnage : devant lui à moins de `loin` px, à moins de `pres` px de son chemin,
  // un pas de `cote` px ; `patience` s d'attente au plus, puis il passe (`passe` s sans l'éviter)
  const EVITE = { loin: 26, pres: 11, cote: 14, repos: 0.6, patience: 1.5, passe: 3 };

  F.partie({

    // (étape E7 : son apparence à lui, js/carte/planches.js ; sinon son personnage du catalogue)
    clePerso(d) {
      const P = global.CartePlanches;
      return d.apparence && P ? P.cleApparence(d.enfant ? 'enfant' : 'adulte', d.apparence) : (d.enfant ? 'enfant_' : 'perso_') + d.perso;
    },

    chargePerso(key, d) {
      if (this.textures.exists(key)) return;
      if (!this.habCharges) this.habCharges = new Set();
      if (this.habCharges.has(key)) return;
      this.habCharges.add(key);
      const P = global.CartePlanches;
      // (une apparence à lui, étape E7 : couches.json et catalogue.json d'abord, puis sa planche et son atlas de visages)
      if (d.apparence && P) {
        const faire = () => P.texturesApparence(this, d.enfant ? 'enfant' : 'adulte', d.apparence);
        if (P.chargerDonnees(this, { couches: v('personnages/couches.json'), catalogue: v('personnages/catalogue.json') }, faire)) faire();
        return;
      }
      // (la planche assemblée depuis ses couches, js/carte/planches.js, si le réglage le demande ; sinon le PNG)
      if (P && P.charger(this, key, null, v(K.planche(d.perso, d.enfant)))) return;
      if (!P) this.load.spritesheet(key, v(K.planche(d.perso, d.enfant)), { frameWidth: 16, frameHeight: 32 });
      if (!this.load.isLoading()) this.load.start();
    },

    // Les cases des planches de personnages par leur nom.
    casesPerso() {
      if (!this.habCases) {
        const j = this.cache.json.get('perso_cases');
        if (!j || !Array.isArray(j.frames)) return null;
        this.habCases = K.cases(j.frames);
      }
      return this.habCases;
    },

    pied(t) { const W = this.grid.cols; return { x: (t % W) * T + T / 2, y: (Math.floor(t / W) + 1) * T - 2 }; },
    libre(x, y) { return !this.fermier || !this.fermier.standable || this.fermier.standable(x, y); },
    // La case libre la plus proche de la case t (à `r` cases au plus), ses pieds ; ou null.
    pres(t, r = 2) {
      const W = this.grid.cols, c = t % W, l = Math.floor(t / W);
      for (let d = 0; d <= r; d++) {
        for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
          const p = this.pied((l + dy) * W + c + dx);
          if (this.libre(p.x, p.y)) return p;
        }
      }
      return null;
    },

    // Un pas sur son chemin ; il contourne le personnage du joueur, et (fiche 32) les autres habitants. →
    // true s'il a marché.
    habAvancer(m, dt, joueur, P) {
      if (!m.chemin.length) {
        if (m.puis) { const f = m.puis; m.puis = null; f(); }
        return false;
      }
      if (m.pause > 0) { m.pause -= dt; return false; }
      const to = m.chemin[0];
      let dx = to.x - m.x, dy = to.y - m.y;
      const l = Math.hypot(dx, dy);
      // (le personnage devant lui : un pas de côté, sinon il attend un peu ; s'il attend trop (le
      // personnage dans un passage étroit, sur son lit), il passe quand même)
      if (m.gene > EVITE.patience) { m.gene = 0; m.evite = EVITE.passe; }
      // (le premier gêneur devant lui : le personnage, ou un autre habitant (fiche 32 : la grille du socle))
      let gene = null;
      if (m.evite <= 0 && l > 1) {
        const devant = (o) => { const jx = o.x - m.x, jy = o.y - m.y; return Math.hypot(jx, jy) < EVITE.loin && (jx * dx + jy * dy) / l > 0 && Math.abs(jx * (dy / l) - jy * (dx / l)) < EVITE.pres; };
        if (joueur && devant(joueur)) gene = { x: joueur.x, y: joueur.y, joueur: true };
        // (un voisin : seulement entre lui et son prochain point, pas à côté de son but (il y est déjà, à sa
        // place : il ne tourne pas autour))
        else if (P && m.chemin.length === 1 && l < EVITE.loin) gene = null;
        else if (P) {
          const v = this.habVoisins || (this.habVoisins = []);
          const n = P.voisins(m.x, m.y, EVITE.loin, v, (o) => o.ref !== m && !o.ref.couche);
          for (let i = 0; i < n && !gene; i++) if (devant(v[i]) && (v[i].x - m.x) * dx + (v[i].y - m.y) * dy < l * (l - 4)) gene = { x: v[i].x, y: v[i].y, joueur: false, suit: v[i].vx * dx + v[i].vy * dy > 0 };
        }
      }
      // (un voisin qui va du même côté que lui, devant : il le laisse prendre de l'avance)
      if (gene && gene.suit) { m.pause = 0.3; return false; }
      if (gene) {
        const ux = dx / l, uy = dy / l;
        {
          {
            m.evite = EVITE.repos;
            // (le personnage : du côté le plus loin de lui ; un autre habitant : chacun par sa droite, et ils
            // se croisent)
            const cotes = [1, -1].map((s) => ({ x: m.x - uy * EVITE.cote * s + ux * 6, y: m.y + ux * EVITE.cote * s + uy * 6 }));
            if (gene.joueur) cotes.sort((a, b) => Math.hypot(b.x - gene.x, b.y - gene.y) - Math.hypot(a.x - gene.x, a.y - gene.y));
            // (un pas de côté, s'il ne coupe pas un mur, ni pour y aller ni pour reprendre son chemin)
            const L = this.fermier && this.fermier.ligneLibre ? this.fermier.ligneLibre : () => true;
            const c = cotes.find((q) => this.libre(q.x, q.y) && L(m.x, m.y, q.x, q.y) && L(q.x, q.y, to.x, to.y));
            if (c) { m.chemin.unshift(c); dx = c.x - m.x; dy = c.y - m.y; } else { m.pause = 0.5; m.gene = (m.gene || 0) + 0.5; return false; }
          }
        }
      }
      if (m.evite > 0) m.evite -= dt;
      const ll = Math.hypot(dx, dy), st = (m.def.enfant ? VITESSE.enfant : VITESSE.adulte) * m.vite * dt, cible = m.chemin[0];
      // (le regard lissé : une diagonale en escalier ne le fait pas tourner à chaque case)
      ({ face: m.face, flip: m.flip } = (m.allure || (m.allure = K.allure())).pas(dx, dy, Math.min(ll, st), m));
      if (ll <= st) { m.x = cible.x; m.y = cible.y; m.chemin.shift(); } else { m.x += (dx / ll) * st; m.y += (dy / ll) * st; }
      m.marche += Math.min(ll, st);
      return true;
    },

    // Il dit une petite phrase (une réaction, amis.js) : sa bulle, sans son prénom ni l'amitié, PAROLE_MS / 2.
    habitantDit(m, texte) {
      if (!this.ctx.labelLayer || !texte) return;
      if (!m.bulle) {
        const el = document.createElement('div');
        el.className = 'habitant-bulle';
        el.setAttribute('role', 'status');
        this.ctx.labelLayer.appendChild(el);
        m.bulle = { el, w: 0, h: 0 };
      }
      m.bulle.el.innerHTML = '';
      const t = document.createElement('span');
      t.className = 'habitant-bulle-texte';
      t.textContent = texte;
      m.bulle.el.appendChild(t);
      m.bulle.w = 0;
      m.parle = { until: performance.now() + PAROLE_MS / 2 };
      this.habitantBabil(m, texte);
    },

    // G-2 : ce qu'il dit, en babil (js/son.js FermeSon.babil) : sa voix selon qui il est (un personnage écrit, ou
    // son genre et son âge).
    habitantBabil(m, texte) {
      const S = global.FermeSon;
      if (!S || !S.babil || !m || !m.def) return;
      S.babil(texte, S.voixDe({ id: m.id, genre: m.def.genre, enfant: m.def.enfant, recit: m.def.recit }));
    },
  });
})(window);
