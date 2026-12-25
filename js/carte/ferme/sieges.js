/* carte/ferme/sieges.js — la scène de la ferme : les sièges (chaises, bancs) et la table d'un repas.
 *
 *   - un appui sur un siège posé au sol (siegeAt, appelé par hitAt ; là où on le voit : sous un toit, le toit
 *     levé) : le personnage y va et s'y assoit (asseoirSur → fermier.asseoir), tourné où regarde le siège ;
 *     un appui ailleurs (ou le diriger, l'envoyer quelque part, aller dormir) le relève (farm-stage.js tap) ;
 *     un siège où un invité est assis : rien (quelqu'un de la famille, lui, lui laisse la place) ;
 *   - pendant un repas avec des invités (js/carte/ferme/invites.js), un appui sur la table (tableRepasAt) ouvre
 *     « Servir le repas » (ctx.bridge.invites('table', { terrasse })), une fois les invités à table ;
 *   - un banc, un canapé ont plusieurs places (BLOCS_CARTE.sieges) : on s'assoit à la place libre la plus près du doigt ;
 *   - à l'étage aussi (siegeEtageAt) ;
 *   - placeSiege(e, i) : où l'on s'assoit à la place `i` du siège `e` (le bloc de this.blocks) : { x, y (les pieds, assis),
 *     face, flip, depth, pied: { x, y } (la case libre d'où l'on s'y assoit), siege (sa case), place }, ou null (aucune
 *     case libre autour) ; invites.js placesTable s'en sert aussi pour les places autour d'une table.
 *
 * Méthodes de la scène de la ferme (js/farm-stage.js), posées sur son prototype.
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const F = global.FermeCarte;
  const { T, BLOCS_CARTE } = F.C;
  const SIEGES = new Set(Object.keys(BLOCS_CARTE.sieges));
  const TABLES = new Set(['table_jardin', 'table_rondins', 'meuble_table']);
  F.SIEGES = SIEGES;
  F.TABLES = TABLES;

  F.partie({

    // Où l'on s'assoit à la place `i` du siège `e` (voir plus haut), ou null.
    placeSiege(e, i = 0) {
      if (!e) return null;
      const S = BLOCS_CARTE.sieges[e.sorte] || { places: 1 };
      if (i >= S.places) return null;
      const cols = this.grid.cols, pris = new Set(e.cases || [e.case]);
      // (un tapis n'empêche pas d'y passer ; à l'étage, les cases prises sont celles où l'on ne se tient pas)
      if (!e.niveau) for (const b of (this.blocks || new Map()).values()) if (!b.plat || b.lit) for (const k of b.cases || [b.case]) pris.add(k);
      const libre = (x, y) => !this.fermier || !this.fermier.standable || this.fermier.standable(x, y);
      const pied = (k) => ({ x: (k % cols) * T + T / 2, y: (Math.floor(k / cols) + 1) * T - 3 });
      const vide = (k) => !pris.has(k) && libre(pied(k).x, pied(k).y);
      // (assis, il regarde où regarde son siège : de face, vers la droite, de dos, vers la gauche ;
      // js/engine/blocs.js sensBloc ; `fixe` : un dessin qui ne tourne pas, toujours de face)
      const sens = Array.isArray(S.vers) ? S.vers[i] : S.vers !== undefined ? S.vers : S.fixe ? 0 : e.sens || 0, V = [[0, 1], [1, 0], [0, -1], [-1, 0]][sens];
      const vers = K.regard(V[0], V[1]);
      const assis = S.dy || BLOCS_CARTE.assisDy || 3, prof = e.img ? e.img.depth : e.y;
      // (plusieurs places : côte à côte, de gauche à droite ; de profil, l'une derrière l'autre, de l'avant vers le fond)
      const profil = sens % 2 === 1 && S.cote;
      const x = profil ? e.x + V[0] * S.cote.dx : e.x + (i - (S.places - 1) / 2) * (S.pas || 0);
      // (le siège tourné vers nous ou de profil : il est dessiné devant ; de dos, l'assise est derrière le dossier (`dossier` :
      // de combien de px plus au fond) : il est dessiné derrière lui, sa tête et ses épaules dépassent)
      const derriere = sens === 2 && !!S.dossier;
      const y = profil ? e.y - S.cote.dy - i * S.cote.pas : e.y - assis - (derriere ? S.dossier : 0);
      // (d'où il s'y assoit : une case libre contre le siège, la plus près de la place, devant lui de préférence ; une table à bancs :
      // de n'importe quel côté)
      const siennes = e.cases || [e.case];
      let mieux = null;
      for (const j of siennes) {
        [cols, -1, 1, -cols].forEach((d, rang) => {
          if (!vide(j + d)) return;
          const p = pied(j + d), loin = Math.abs(p.x - x) + Math.abs(p.y - y) + rang * 0.1 + (d === V[1] * cols + V[0] || S.vers !== undefined || siennes.length < 2 ? 0 : T);
          if (!mieux || loin < mieux.loin) mieux = { loin, p };
        });
      }
      if (!mieux) return null;
      const depth = derriere ? (e.niveau ? this.niveauZ(e.niveau, e.y + 0.8) : prof - 0.1) : prof + (e.niveau ? 0 : 0.1 + (profil ? (S.places - i) * 0.01 : 0));
      return { x: Math.round(x), y, face: vers.face, flip: vers.flip, depth, pied: mieux.p, siege: e.niveau ? `${e.niveau}:${e.case}` : e.case, place: i };
    },

    // La place libre du siège `e` la plus près de (wx, wy) — sans eux : la première —, ou null. `moi` : celui qui cherche
    // (un villageois : sa propre place ne le gêne pas), ou le personnage.
    placeLibre(e, wx = null, wy = null, moi = null) {
      const n = e ? (BLOCS_CARTE.sieges[e.sorte] || { places: 1 }).places : 0;
      const L = Array.from({ length: n }, (_, i) => this.placeSiege(e, i)).filter((q) => q && !this.siegePris(q.siege, q.place, moi));
      if (wx !== null) L.sort((a, b) => Math.abs(a.x - wx) + Math.abs(a.y - 8 - wy) - Math.abs(b.x - wx) - Math.abs(b.y - 8 - wy));
      return L[0] || null;
    },

    // Le bloc de sorte `sortes` sous le doigt, au sol, là où on le voit (sous un toit : le toit levé), ou null.
    blocSousLeDoigt(wx, wy, sortes) {
      if (this.niveau) return null;
      const k = this.tileAtPoint(wx, wy);
      if (k < 0) return null;
      const vu = !(this.toits || []).some((t) => t.dedans.has(k) && t.img.alpha > 0.5);
      if (!vu) return null;
      // (le dossier d'une chaise dépasse de sa case : la case du dessous la touche aussi)
      const cols = this.grid.cols;
      for (const e of (this.blocks || new Map()).values()) {
        if (!sortes.has(e.sorte)) continue;
        const cases = e.cases || [e.case];
        if (cases.includes(k) || cases.includes(k + cols)) return e;
      }
      return null;
    },

    siegeAt(wx, wy) {
      return this.niveau ? this.siegeEtageAt(wx, wy) : this.blocSousLeDoigt(wx, wy, SIEGES);
    },

    // À l'étage où l'on est (js/carte/ferme/etage.js), le siège sous le doigt, comme un bloc de this.blocks (au sol de la
    // grille de l'étage : le personnage y est remonté en le dessinant) avec son `niveau`, ou null.
    siegeEtageAt(wx, wy) {
      const et = this.ctx.lastModel && this.ctx.lastModel.etage, n = this.niveau;
      const L = !et ? null : n === 1 ? et.blocs : et.n2 ? et.n2.blocs : null;
      if (!L) return null;
      const q = this.etagePoint(wx, wy), c = this.tileAtPoint(q.x, q.y), cols = this.grid.cols;
      for (const b of L) {
        if (!SIEGES.has(b.sorte)) continue;
        const M = b.meuble || { largeur: 1, hauteur: 1 }, cases = [];
        for (let j = 0; j < M.hauteur; j++) for (let i = 0; i < M.largeur; i++) cases.push(b.case - j * cols + i);
        if (!cases.includes(c) && !cases.includes(c + cols)) continue;
        const y = (Math.floor(b.case / cols) + 1) * T;
        // (devant son siège, derrière les murs de la rangée du dessous)
        return { case: b.case, sorte: b.sorte, sens: b.sens || (b.meuble && b.meuble.sens) || 0, cases, niveau: n, x: Math.round(((b.case % cols) + M.largeur / 2) * T), y, img: { depth: this.niveauZ(n, y + 1.1) } };
      }
      return null;
    },

    // Pendant un repas (les invités à table, pas encore servis), la table du repas sous le doigt → true.
    tableRepasAt(wx, wy) {
      const G = this.invitesVus, V = this.ctx.lastModel && this.ctx.lastModel.invites;
      if (!G || !G.table || !V || V.etat !== 'repondue') return false;
      if (![...G.gens.values()].some((g) => g.phase === 'table')) return false;
      const e = this.blocSousLeDoigt(wx, wy, TABLES);
      return !!e && (G.table.cases || []).includes(e.case);
    },

    // Un appui sur le siège `e`, en (wx, wy) : il va s'asseoir à la place libre la plus proche (s'il y est déjà : une autre
    // place du même siège, sinon rien).
    asseoirSur(e, wx = null, wy = null) {
      const fm = this.fermier;
      if (!fm || !fm.asseoir) return false;
      const deja = fm.assis && fm.assis(), q = this.placeLibre(e, wx, wy);
      if (deja && deja.siege === e.case && (!q || q.place === deja.place)) return true;
      return q ? fm.asseoir(q) : false;
    },

    // La place `place` du siège `c` est-elle prise par un invité (qui y vient, y est assis) ou un villageois assis, autre
    // que `moi` ? (Quelqu'un de la famille, lui, se lève et va s'asseoir ailleurs : invites.js ne lui donne pas la place
    // du personnage.)
    siegePris(c, place = 0, moi = null) {
      const la = (q) => !!q && q.siege === c && (q.place || 0) === place;
      const G = this.invitesVus;
      if (G) for (const g of G.gens.values()) if (la(g.place) && (g.phase === 'vient' || g.phase === 'table' || g.phase === 'merci')) return true;
      for (const m of (this.villageoisVus || new Map()).values()) if (m !== moi && la(m.assis)) return true;
      return false;
    },
  });
})(window);
