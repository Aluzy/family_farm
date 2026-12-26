/* carte/nature.js — ce qui pousse, tombe et se pêche, pareil sur toutes les cartes
 * (CarteKit.NATURE, CarteKit.PECHE, CarteKit.herbes, CarteKit.fondu, CarteKit.MORCEAUX,
 * CarteKit.pointsMorceaux).
 *
 * La ferme (js/carte/ferme/), et demain les cartes du grand monde, ont la même herbe haute, les mêmes arbres qui
 * s'éclaircissent devant le personnage, les mêmes arbres qui tombent sous la hache et les
 * mêmes rochers qui éclatent sous la pioche, la même ligne de pêche : un seul réglage ici.
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;

  const NATURE = {
    // L'herbe haute (scripts/carte/herbe_haute.py, assets/herbe_haute.png : une rangée par variante,
    // herbe + 3 × (2 × teinte + fleurs) ; dans la rangée, trois herbes de 5 images : les graminées, l'herbe
    // drue, le pré fleuri), dessinée `echelle` fois plus fin. `melange` : laquelle prend chaque touffe (sa
    // base dans la planche) ; par taches de `tache` px où l'une domine, une fois sur `seule`, une autre. Quand le personnage la traverse, la touffe penche
    // dans le sens de sa marche puis revient (images de `swing`, `step` ms chacune : 0 droite,
    // 1 et 2 à droite, 3 et 4 à gauche). On est dans la touffe à moins de `reach` px de son pied.
    // Chaque touffe a sa nuance (± `shade`) : deux touffes voisines ne se confondent pas.
    herbe: { key: 'herbe_haute', file: 'herbe_haute.png', frame: { frameWidth: 44, frameHeight: 40 }, frames: 5, variantes: 24, herbes: 3, echelle: 0.5,
      tache: 88, seule: 0.5,
      swing: [2, 1, 0, 3, 0, 1, 0], step: 75, reach: { x: 9, up: 6, down: 4 }, shade: 0.12 },
    // Un arbre devant le personnage, qui le cache : son opacité.
    devant: 0.6,
    // L'ombre portée d'un arbre adulte (assets/ombre_arbre.png, scripts/carte/ombre_arbre.py),
    // posée sur le sol : son coin haut-gauche, (dx, dy) px du pied de l'arbre.
    ombre: { key: 'ombre_arbre', file: 'ombre_arbre.png', dx: -16, dy: -8 },
    // La hache : au dernier coup, l'arbre bascule de `angle` degrés autour de son pied (du côté
    // opposé au personnage) en `ms`, rebondit de `rebond` degrés (`rebondMs`), lâche `feuilles`
    // feuilles et copeaux (`couleurs`), reste couché `repos` ms puis s'efface en `fondu` ms. Un
    // arbre qui repousse (quelques jours plus tard) paraît en `repousse` ms.
    chute: {
      ms: 700, angle: 86, rebond: 5, rebondMs: 140, repos: 600, fondu: 700, repousse: 1200, feuilles: 26,
      couleurs: [0x2f6b3a, 0x4e8f43, 0x77ad4f, 0x9cc36a, 0x6b4a2b, 0x8a6337],
    },
    // La pioche : les éclats de pierre, gris (`couleurs`) quand le rocher se brise, plus clairs
    // (`coup`) à chaque coup : ils partent devant le rocher, qui est gris lui aussi.
    eclats: {
      couleurs: [0x5d5a63, 0x8a8790, 0xa9a6ad, 0xc9c5c6, 0x6f6a6c],
      coup: [0xe4e0dc, 0xc9c5c6, 0xa9a6ad, 0xe4e0dc, 0x5d5a63],
    },
  };

  // La pêche : la touche se fait attendre `attente` secondes (au hasard entre les deux) ; le
  // bouchon (haut rouge, bas blanc) et le fil.
  const PECHE = {
    attente: [2.2, 4.8],
    bouchon: { haut: 0xd8483a, bas: 0xf4efe6, fil: 0xe8e4dc },
  };

  // (un tirage de 0 à 1, toujours le même pour deux nombres)
  const tirage = (a, b) => { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); };

  // L'herbe haute dont le pied est en (x, y), variante `v` (js/engine/ile/herbes.js) : { base, fleurie }, sa première
  // image dans la planche, et si elle a des fleurs (les abeilles y vont).
  function herbeHaute(x, y, v) {
    const G = NATURE.herbe, rang = Math.max(0, Number(v) | 0) % G.variantes;
    // (la tache : un quadrillage dont les bords ondulent, pour qu'il ne se voie pas)
    const cx = Math.floor((x + 26 * Math.sin(y / 31)) / G.tache), cy = Math.floor((y + 26 * Math.sin(x / 37)) / G.tache);
    const u = tirage(x, y) < G.seule ? tirage(y + 0.5, x) : tirage(cx + 3, cy + 7);
    const herbe = Math.min(G.herbes - 1, Math.floor(u * G.herbes));
    return { base: (rang * G.herbes + herbe) * G.frames, fleurie: herbe === 2 || (herbe === 1 && Math.floor(rang / 3) % 2 === 1) };
  }

  // Chaque image : l'herbe haute (et ce qui penche comme elle) que quelqu'un traverse penche dans le sens de sa
  // marche (vers la droite s'il va à droite) et revient en se balançant. `list` : les touffes ({ img, x, y,
  // base (sa première image : herbeHaute), t, dir, inside }) ; `W` : ceux qui marchent
  // ([{ x, y, dx, bouge }] : leurs pieds, de combien ils ont avancé vers la droite, s'ils ont avancé :
  // carte/ferme/marcheurs.js) ; `dt` en ms.
  function herbes(list, W, dt) {
    const G = NATURE.herbe, R = G.reach, reduit = K.reduit();
    // (le perf, lot 4 : les marcheurs rangés par colonnes de R.x px ; une touffe ne regarde que ceux des colonnes
    // voisines, dans leur ordre : le même choix qu'en les parcourant tous)
    const cols = new Map();
    W.forEach((w, k) => { const c = Math.floor(w.x / R.x); if (!cols.has(c)) cols.set(c, []); cols.get(c).push(k); });
    const proches = [];
    for (const g of list) {
      let qui = null;
      if (W.length) {
        const c = Math.floor(g.x / R.x);
        proches.length = 0;
        for (let d = -1; d <= 1; d++) { const l = cols.get(c + d); if (l) proches.push(...l); }
        if (proches.length > 1) proches.sort((a, b) => a - b);
        for (const k of proches) {
          const w = W[k];
          if (Math.abs(w.x - g.x) < R.x && w.y > g.y - R.up && w.y < g.y + R.down) { qui = w; if (w.bouge) break; }
        }
      }
      const inside = !!qui;
      if (inside && qui.bouge && (!g.inside || g.t < 0) && g.img.visible && !reduit) {
        g.t = 0;
        g.dir = Math.abs(qui.dx) > 0.05 ? Math.sign(qui.dx) : (qui.x < g.x ? 1 : -1);
      }
      g.inside = inside;
      if (g.t < 0) continue;
      g.t += dt;
      const k = Math.floor(g.t / G.step);
      if (k >= G.swing.length) { g.t = -1; g.img.setFrame(g.base); continue; }
      let f = G.swing[k];
      if (g.dir < 0) f = f === 1 ? 3 : f === 2 ? 4 : f === 3 ? 1 : f === 4 ? 2 : 0;
      g.img.setFrame(g.base + f);
    }
  }

  // L'opacité d'un arbre qui passe de `cur` à `want` (NATURE.devant derrière lui, 1 sinon)
  // doucement : un peu plus à chaque image (`dt` en ms).
  function fondu(cur, want, dt) {
    const k = global.CarteKit.rattrape(dt, 120);   // (fiche 25 : le même fondu à tout rythme)
    return Math.abs(want - cur) < 0.02 ? want : cur + (want - cur) * k;
  }

  // Les morceaux de bois et de pierre qu'un coup de hache ou de pioche lâche au sol (le moteur
  // les garde : state.morceaux ; le joueur les ramasse en marchant dessus, à moins de `prise`
  // px de leur pied). Chaque coup en lâche un au pied, du côté opposé au personnage (à `pied`
  // px du milieu, `bas` px plus bas : il faut faire un pas pour le prendre) ; l'arbre qui
  // tombe lâche les siens là où sa cime touche le sol (`cime` : px du pied, dans le sens de la
  // chute), le rocher qui se brise autour de lui, plutôt devant et loin du personnage (`eclats` :
  // px du milieu). Un point où l'on ne
  // peut pas aller est poussé vers le plus proche où l'on peut (`cherche` px au plus). En
  // tombant, le morceau rebondit (`saut` px, `sautMs` ms). Les images : assets/ramassables.png
  // (`images` : la case de chaque objet).
  // Les graines de l'île (docs/jeu.md) : au sol et plantées, puis leurs pousses (assets/graines_ile.png,
  // scripts/carte/graines_ile.py : 16 × 16 par image, dans cet ordre).
  const GRAINES_ILE = { key: 'graines_ile', file: 'graines_ile.png', frame: { frameWidth: 16, frameHeight: 16 },
    frames: { graine_ile_bouleau: 0, graine_ile_saule: 1, graine_ile_arbre_pre: 2, graine_ile_chataignier: 3, graine_ile_fleurs: 4, graine_coquelicot: 5, graine_pavot: 6, graine_myosotis: 7, graine_lavande: 8, graine_lupin: 9, graine_ile_fleur_rouge: 10, graine_ile_fleur_mauve: 11, graine_ile_pommier_sauvage: 12, graine_ile_poirier_sauvage: 13, graine_ile_cerisier_sauvage: 14, graine_ile_abricotier_sauvage: 15, graine_ile_pecher_sauvage: 16, graine_buisson: 17, graine_herbe: 18, spores_champignon: 19, pousse_plante: 20, pomme_de_pin: 21, gland: 22, pousse_pin: 23, pousse_arbre: 24 } };
  const MORCEAUX = {
    prise: 9, pied: 13, bas: 7, cime: [24, 36, 48], eclats: 15, cherche: 32, saut: 10, sautMs: 380,
    images: { bois: 1, pierre: 0, fibre: 2, paille: 4, pomme_de_pin: 5, gland: 6, botte: 9,
      // les produits des chaînes de production, tombés en tas au bout du convoyeur (js/engine/chaines.js)
      huile: 10, jus_fruits: 11, fromage_frais: 12, fromage_alpage: 13, compote: 14, confiture_fraises: 15, biere_artisanale: 16, bocal_legumes: 17,
      // (la tomme d'alpage, le moût de houblon : ceux du fromage frais, de la bière ; ils s'affinent au tonnelet)
      tomme_alpage: 12, mout_houblon: 16,
      // (les éclats de minerai d'un gisement brisé à la pioche, docs/jeu.md)
      minerai_fer: 18, minerai_cuivre: 19, minerai_or: 20, minerai_platine: 21,
      // (les éclats des cristaux de la montagne)
      quartz: 22, amethyste: 23 },
  };

  // Les points où tombent les morceaux d'un coup : { coup: [3 points], fin: [3 points] } (px de
  // carte). pied : { x, y } (le pied de l'arbre, le bas du rocher) ; joueur : { x } (ou null) ;
  // chute : le sens de la chute de l'arbre (1 à droite, −1 à gauche ; null : un rocher) ;
  // libre(x, y) : le personnage peut-il se tenir là ?
  function pointsMorceaux(pied, joueur, chute, libre) {
    const M = MORCEAUX, side = joueur && joueur.x > pied.x ? 1 : -1;
    const r = () => (Math.random() - 0.5) * 4;
    const pousse = (x, y) => {
      if (!libre || libre(x, y)) return { x: Math.round(x), y: Math.round(y) };
      for (let d = 4; d <= M.cherche; d += 4) {
        for (let a = 0; a < 8; a++) {
          const q = { x: x + Math.cos(a * Math.PI / 4) * d, y: y + Math.sin(a * Math.PI / 4) * d };
          if (libre(q.x, q.y)) return { x: Math.round(q.x), y: Math.round(q.y) };
        }
      }
      return { x: Math.round(x), y: Math.round(y) };
    };
    const coup = [0, 1, 2].map((i) => pousse(pied.x - side * (M.pied + i * 3) + r(), pied.y + M.bas + i * 3 + r()));
    const fin = chute
      ? M.cime.map((d, i) => pousse(pied.x + chute * d + r(), pied.y + (i % 2 ? 4 : -1) + r()))
      : [[-1, 0.3], [-0.4, 0.9], [0.3, 1]].map(([ux, uy]) => pousse(pied.x - side * ux * -M.eclats + r(), pied.y + uy * M.eclats + r()));
    return { coup, fin };
  }

  Object.assign(K, { NATURE, PECHE, MORCEAUX, GRAINES_ILE, herbes, herbeHaute, fondu, pointsMorceaux });
})(window);
