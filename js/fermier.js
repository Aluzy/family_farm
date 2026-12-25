/* fermier.js — le personnage de la carte (version provisoire).
 *
 * Il vit dans le foyer (une pièce close de la ferme générée) : il en sort, se tient devant, et
 * fait sur la carte ce que le joueur vient de faire (labourer, planter, arroser, récolter). Une
 * partie reprise la nuit le montre aussi dehors, devant le foyer, éveillé ; s'il dormait déjà
 * (« Dormir »), couché sur sa paillasse. La vue le suit toujours.
 *
 * Il ne dort que dans son lit. Le soir, il reste dehors jusqu'à ce que le joueur appuie sur
 * « Dormir » (modèle.coucher) : il marche alors jusqu'à son couchage (goHome : une paillasse ou
 * un lit d'une pièce close) et s'y couche, debout entre lui et sa couverture, des « Z » au-dessus
 * de la tête. Quand il dort, o.asleep() : la nuit défile en accéléré (modèle.dort) ; il reste
 * couché jusqu'au réveil.
 *
 * Version 1.18 : il ramasse. Ce qui est produit attend à sa place (modèle.ramasser : une
 * récolte sur sa case, un arbre cueilli, les œufs au Poulailler, le lait et la laine à
 * l'Étable) et n'entre dans l'inventaire que quand il le prend (o.pickup). Une récolte se
 * ramasse au geste même ; le reste, il va le chercher quand le joueur appuie sur sa bulle
 * (fetch). Il ne bouge jamais de lui-même : ni flânerie, ni promenade. À chaque prise, une bulle
 * « +6 🥕 » monte au-dessus de lui (o.gain) ; des prises rapprochées s'y additionnent.
 *
 * Comme le reste de la carte, il ne lit jamais l'état du jeu : il compare deux modèles de vue
 * qui se suivent (filter). Une parcelle qui change le même jour (une case labourée, une graine,
 * un arrosage, une récolte) est un geste du joueur. Le jeu, lui, a déjà changé : la carte garde
 * l'ancien dessin de la case (« retenue ») jusqu'au coup de houe ou au geste de la main, puis
 * montre le nouveau. Une retenue ne dure jamais plus de HOLD_MS, sauf celle d'une case où il va faire le geste :
 * elle dure tant que ce geste est dans sa file (arroser : la plante n'est arrosée sur la carte qu'au geste,
 * même s'il passe d'abord au puits remplir l'arrosoir), et pas plus de HOLD_PREVU_MS ; le geste oublié (le
 * doigt qui le dirige ailleurs, une file trop longue), la case se montre tout de suite.
 *
 * Son cheval (modèle.cheval : il est en selle ; modèle.chevalVitesse : js/carte/cheval.js) :
 * dehors, quand il marche ou attend, il y est assis et va plus vite ; pendant un geste ou dans un
 * intérieur, il en descend.
 *
 * Image : assets/fermier.png (cases de 16 × 32), noms des cases dans assets/fermier.json
 * (scripts/personnage/fermier.py). Sans elles, pas de personnage : rien d'autre ne change.
 * Animations réduites : pas de marche ni de retenue ; il se pose directement où il travaille.
 *
 * API : Fermier.attach(scène, { sheet, frames, world, objects, ground, reduced, resync, pickup, gain })
 *       → { filter(modèle), update(delta, intérieur), fetch(id), goTo(x, y), steer(dir), goHome(done), gather(pied, coup),
 *           pos(), info(), destroy() }
 */
(function (global) {
  'use strict';

  const K = global.CarteKit;
  const T = K.T;
  const SPEED = K.VITESSES.fermier;   // px de carte par seconde
  // (l'image du pas : CarteKit.imageMarche, d'après les px parcourus ; les pieds suivent la distance)
  const BREATH_S = 0.8;          // debout : secondes par souffle
  const HOLD_VILLAGEOIS_MS = 25000;   // …celle qui attend le geste d'un villageois aux champs, pas plus que ça
  const HOLD_MS = 9000;          // une case n'est jamais retenue plus longtemps…
  const HOLD_PREVU_MS = 90000;   // …sauf s'il y va faire le geste (l'arrosoir à remplir au puits d'abord)
  const MAX_VISITS = 4;          // cases d'un même geste où il va lui-même ; les autres suivent en cascade
  const CASCADE_MS = 90;         // entre deux cases de la cascade
  // le bruit de chaque geste du potager, au coup (js/son.js)
  const GESTE_SON = { labourer: 'houe', planter: 'semis', arroser: 'arrosage', recolter: 'recolte' };
  const TELEPORT = 24 * T;       // chemin plus long : il apparaît directement sur place
  const TELEPORT_FAR = 70 * T;   // le matin, il traverse la ferme jusqu'au Poulailler
  // Les trajets dans le grand monde : la recherche du chemin ne regarde que les cases autour du
  // départ et du but (MARGE cases de plus tout autour) ; plus loin que TRAJET_MAX cases (la
  // ferme fait 144 cases de large), il n'en cherche pas : il va tout droit, aussi loin que rien ne
  // le gêne (ou il reste là).
  // La recherche examine au plus RECHERCHE_MAX cases (un but qu'on ne peut pas atteindre, enfermé,
  // ferait sinon parcourir toute la boîte : quelques dizaines de ms) ; au-delà, pas de chemin.
  const MARGE = 48;
  const TRAJET_MAX = 150;
  const RECHERCHE_MAX = 8000;
  const FADE_S = 0.25;
  const HOME_MAX = 30 * T;
  const MARCHE_GESTE = { far: true, marche: true };   // vers un geste : toujours à pied (pas de saut)       // « Dormir » : il arrive à la porte de moins loin que ça (il se presse)
  const ASLEEP_S = 2.4;          // couché depuis ce temps, il dort : la nuit passe
  const Z_S = 1.8;               // un « Z » monte pendant ce temps ; trois à la fois
  // Gestes : images (suffixe de la vue), durée de chacune (s), image du coup (la case change).
  const ACTS = {
    labourer: { anim: 'houe', frames: [0, 1, 2, 3, 3], dur: [0.14, 0.16, 0.08, 0.12, 0.18], hit: 3 },
    couper: { anim: 'hache', frames: [0, 1, 1, 2, 3, 3], dur: [0.12, 0.16, 0.1, 0.06, 0.1, 0.24], hit: 4 },
    lancer: { anim: 'peche', frames: [0, 1, 1, 2], dur: [0.25, 0.22, 0.1, 0.2], hit: 3 },
    ferrer: { anim: 'peche', frames: [3, 3, 0], dur: [0.12, 0.4, 0.25], hit: 1 },
    piocher: { anim: 'pioche', frames: [0, 1, 1, 2, 3, 3], dur: [0.12, 0.18, 0.1, 0.06, 0.12, 0.26], hit: 4 },
    faucher: { anim: 'faux', frames: [0, 1, 1, 2, 3, 3], dur: [0.1, 0.16, 0.08, 0.08, 0.12, 0.22], hit: 3 },
    planter: { anim: 'plante', frames: [0, 1, 2, 2], dur: [0.14, 0.16, 0.18, 0.14], hit: 2 },
    arroser: { anim: 'arrose', frames: [0, 1, 2, 1, 2], dur: [0.14, 0.14, 0.2, 0.1, 0.24], hit: 2 },
    recolter: { anim: 'plante', frames: [1, 2, 1, 0], dur: [0.14, 0.2, 0.14, 0.12], hit: 2 },
    ramasse: { anim: 'ramasse', frames: [0, 1, 2, 1, 2, 0], dur: [0.2, 0.2, 0.3, 0.2, 0.3, 0.2], hit: -1 },
    cueille: { anim: 'ramasse', frames: [0, 1, 2, 1, 0], dur: [0.16, 0.18, 0.26, 0.16, 0.16], hit: 3 },
    frigo: { anim: 'frigo', frames: [0, 1, 2, 2, 1, 0], dur: [0.2, 0.25, 0.9, 0.3, 0.25, 0.2], hit: -1 },
    // jeter des fibres dans l'entonnoir de la botteleuse : la brassée contre lui, au-dessus de
    // sa tête, lancée (hit : les brins partent)
    jeter: { anim: 'jette', frames: [0, 1, 1, 2, 2], dur: [0.22, 0.3, 0.18, 0.1, 0.3], hit: 3 },
    // manger (docs/jeu.md § 16, F20 point 7) : les bras en l'air, un sursaut de joie, deux fois ; hit : il baisse
    // les bras (la scène pose l'icône du plat et la surbrillance verte : eclats.js eclatRepas)
    manger: { anim: 'mange', frames: [0, 1, 0, 1, 0, 0], dur: [0.22, 0.22, 0.22, 0.22, 0.22, 0.22], hit: 6 },
    // remplir l'arrosoir au puits (fiche 17) : penché sur la margelle, il plonge l'arrosoir, la
    // remonte, la replonge et se redresse (hit : elle est pleine)
    puiser: { anim: 'plante', frames: [0, 1, 2, 2, 1, 2, 2, 1, 0], dur: [0.16, 0.16, 0.3, 0.2, 0.14, 0.24, 0.3, 0.16, 0.14], hit: 7 },
  };

  // Le bout de la canne à pêche dans chaque image peche_<vue>_<n> (x, y dans la case de
  // 16 × 32, voir scripts/personnage/fermier.py) : le fil part de là.
  const PECHE_BOUT = {
    cote: [[15, 8], [1, 3], [15, 13], [13, 2]],
    bas: [[14, 9], [13, 1], [15, 27], [15, 4]],
    haut: [[14, 8], [13, 29], [15, 5], [14, 1]],
  };

  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- les « Z » de qui dort (le personnage, les villageois au lit : js/carte/ferme/villageois.js) ---------- */

  // Un « Z » dessiné en pixels, `n` px de côté (clair, cerné de sombre).
  function zTexture(scene, n) {
    const key = `fermier_z${n}`;
    if (scene.textures.exists(key)) return key;
    const c = scene.textures.createCanvas(key, n + 2, n + 2);
    const g = c.getContext();
    const dot = (px, py, col) => { g.fillStyle = col; g.fillRect(px, py, 1, 1); };
    const on = new Set();
    for (let i = 0; i < n; i++) { on.add(`${i},0`); on.add(`${i},${n - 1}`); }
    for (let r = 1; r < n - 1; r++) on.add(`${Math.round((n - 1) * (1 - r / (n - 1)))},${r}`);
    for (const k of on) { const [a, b] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(a + 1 + dx, b + 1 + dy, '#22314a'); }
    for (const k of on) { const [a, b] = k.split(',').map(Number); dot(a + 1, b + 1, '#f4f1e6'); }
    c.refresh();
    return key;
  }
  // Les « Z » (les images de `zs`, faites au besoin) au-dessus de la tête de qui dort depuis `t` s, en (`hx`, `hy`) :
  // trois à la fois, qui grandissent (4, 5, puis 6 px) en montant et s'effacent ; `t` < 0 : ils disparaissent ;
  // `calme` (animations réduites) : un seul, immobile.
  function zzz(scene, zs, hx, hy, t, calme) {
    if (t < 0 || calme) {
      for (const z of zs) z.setVisible(false);
      if (t >= 0 && calme) {
        if (!zs[0]) zs[0] = scene.add.image(0, 0, zTexture(scene, 6)).setOrigin(0.5, 1);
        zs[0].setTexture(zTexture(scene, 6)).setPosition(Math.round(hx + 8), Math.round(hy - 6)).setAlpha(1).setDepth(1e6).setVisible(true);
      }
      return;
    }
    for (let i = 0; i < 3; i++) {
      if (!zs[i]) zs[i] = scene.add.image(0, 0, zTexture(scene, 4)).setOrigin(0.5, 1);
      const p = ((t + (i * Z_S) / 3) % Z_S) / Z_S;            // 0 → 1 en montant
      const z = zs[i];
      z.setTexture(zTexture(scene, p < 0.33 ? 4 : p < 0.66 ? 5 : 6));
      z.setPosition(Math.round(hx + 4 + p * 12 + Math.sin(p * Math.PI * 2) * 1.5), Math.round(hy - 1 - p * 24))
        .setAlpha(t < (i * Z_S) / 3 ? 0 : Math.min(1, p * 5, (1 - p) * 3)).setDepth(1e6).setVisible(true);
    }
  }

  function attach(scene, o) {
    const world = o.world;
    // F : le numéro de chaque case par son nom ; imagesMarche : les images de marche de chaque vue (4 ; une planche qui en a
    // plus, le personnage en essai du mode test : setSheet)
    let F = {}, imagesMarche = 4;
    const nommer = (noms) => { F = {}; (noms || []).forEach((name, i) => { if (F[name] === undefined) F[name] = i; }); imagesMarche = Math.max(4, (noms || []).filter((n) => n.startsWith('marche_bas_')).length); };
    nommer(o.frames);
    const reduced = o.reduced || (() => false);
    const cols = Math.ceil(world.w / T), rows = Math.ceil(world.h / T);

    /* ---------- où il peut marcher ---------- */
    // Bâtiments (rectangles nommés de la carte), eau, troncs des arbres, pieds des buissons, barrières ; les zones de culture
    // et l'herbe restent libres : il marche dans ses parcelles. Les passages (vers_la_…) aussi : on y va.
    let blocked = null;
    function buildGrid() {
      blocked = new Uint8Array(cols * rows);
      const mark = (x0, y0, x1, y1) => {
        for (let r = Math.max(0, Math.floor(y0 / T)); r <= Math.min(rows - 1, Math.floor((y1 - 1) / T)); r++) {
          for (let c = Math.max(0, Math.floor(x0 / T)); c <= Math.min(cols - 1, Math.floor((x1 - 1) / T)); c++) blocked[r * cols + c] = 1;
        }
      };
      for (const [name, r] of Object.entries(o.objects || {})) {
        if (!r || !r.width || !r.height || /^zone_culture|^verger$|^vers_la_/.test(name)) continue;
        if (/^arbre_verger_/.test(name)) { const cx = r.x + r.width / 2; mark(cx - 8, r.y + r.height - 20, cx + 8, r.y + r.height); continue; }
        mark(r.x, r.y, r.x + r.width, r.y + r.height);
      }
      const g = o.ground ? o.ground() : null;
      if (g) {
        for (const key of g.water || []) { const [x, y] = key.split(',').map(Number); mark(x, y, x + T, y + T); }
        // les arbres : la case de leur tronc seulement (on passe derrière et à côté, sous le
        // feuillage ; un tronc à cheval sur deux cases, celle de gauche)
        for (const m of g.trees || []) mark(m.x - 1, m.base - 6, m.x, m.base);
        // les buissons : leur pied, sur presque toute leur largeur (on passe derrière, pas dedans)
        for (const b of g.bushes || []) mark(b.x0 + 6, b.base - 12, b.x1 - 6, b.base);
        // les barrières : leurs cases, sauf l'ouverture des portails (il les passe)
        for (const f of g.fences || []) mark(f.x, f.y, f.x + T, f.y + T);
        // les rochers encore debout (sauf les cailloux) : leur pied
        for (const k of g.rocks || []) mark(k.x0 + 3, k.base - 8, k.x1 - 3, k.base);
      }
      // la ferme générée : les murs et l'Atelier posés (leurs cases)
      if (o.blocks) for (const c of o.blocks()) blocked[c] = 1;
    }
    // (le grand monde : o.marchable(case) dit où l'on marche hors de la ferme, d'après son plan)
    const marche = o.marchable || null;
    const free = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows && !blocked[r * cols + c] && (!marche || marche(r * cols + c));
    const cellOf = (x, y) => [Math.floor(x / T), Math.floor((y - 1) / T)];
    const freeAt = (x, y) => { const [c, r] = cellOf(x, y); return free(c, r); };
    // La ligne droite de (x0, y0) à (x1, y1) ne passe-t-elle que par des cases libres ? Toutes
    // les cases qu'elle touche, une à une (un point tous les quelques px laissait couper le coin
    // d'un mur : fiche 16), pour sa ligne du milieu et ses deux bords, à EPAULES px de part et
    // d'autre (il ne frôle pas un mur de l'épaule). La case d'où part chaque ligne ne compte pas
    // (il peut se tenir au ras d'un mur, ou en sortir).
    const EPAULES = 3;
    function cellsFree(x0, y0, x1, y1) {
      // (les pieds : la case de (x, y - 1), comme cellOf)
      const ya = y0 - 1, dx = x1 - x0, dy = y1 - y0;
      let c = Math.floor(x0 / T), r = Math.floor(ya / T);
      const c0 = c, r0 = r, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
      const pasX = dx ? T / Math.abs(dx) : Infinity, pasY = dy ? T / Math.abs(dy) : Infinity;
      // (la part de la ligne faite quand elle passe le prochain bord vertical, horizontal)
      let tx = dx ? (sx > 0 ? (c + 1) * T - x0 : x0 - c * T) / Math.abs(dx) : Infinity;
      let ty = dy ? (sy > 0 ? (r + 1) * T - ya : ya - r * T) / Math.abs(dy) : Infinity;
      const ok = (cc, rr) => (cc === c0 && rr === r0) || free(cc, rr);
      for (let n = 0; n < 4 * (cols + rows); n++) {
        if (!ok(c, r)) return false;
        if (tx > 1 && ty > 1) return true;
        if (Math.abs(tx - ty) < 1e-9) {
          // (par un coin : les deux cases qui le bordent comptent)
          if (!ok(c + sx, r) || !ok(c, r + sy)) return false;
          c += sx; r += sy; tx += pasX; ty += pasY;
        } else if (tx < ty) { c += sx; tx += pasX; } else { r += sy; ty += pasY; }
      }
      return true;
    }
    function lineFree(x0, y0, x1, y1) {
      const l = Math.hypot(x1 - x0, y1 - y0);
      if (!cellsFree(x0, y0, x1, y1)) return false;
      if (l < 0.5) return true;
      const ox = (-(y1 - y0) / l) * EPAULES, oy = ((x1 - x0) / l) * EPAULES;
      return cellsFree(x0 + ox, y0 + oy, x1 + ox, y1 + oy) && cellsFree(x0 - ox, y0 - oy, x1 - ox, y1 - oy);
    }
    // Le chemin le plus court sur les cases (CarteKit.chemin : A*, 8 directions, sans couper
    // les coins), puis tendu : il va tout droit tant que rien ne le gêne. null : pas de chemin.
    // Trop loin pour chercher (TRAJET_MAX) : la ligne droite vers (x1, y1), jusqu'au dernier point
    // libre avant ce qui la coupe ; [] s'il ne peut pas avancer. Le chemin porte `droit` : il le
    // marche (il ne saute pas au bout, walkTo).
    function straight(x0, y0, x1, y1) {
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 4));
      let k = 0;
      while (k < n && freeAt(x0 + ((x1 - x0) * (k + 1)) / n, y0 + ((y1 - y0) * (k + 1)) / n)) k++;
      const out = k * (d / n) >= T / 2 ? [{ x: x0 + ((x1 - x0) * k) / n, y: y0 + ((y1 - y0) * k) / n }] : [];
      out.droit = true;
      return out;
    }
    let grid = null;
    // `info` (un objet, facultatif) : sans chemin, info.impossible dit si le but est sûrement
    // hors d'atteinte (une case fermée, une pièce sans porte, enfermé derrière des blocs : la
    // recherche partie du but a vu toutes les cases qu'il rejoint) ; sinon il est seulement trop
    // loin pour la recherche (RECHERCHE_MAX).
    function findPath(x0, y0, x1, y1, info) {
      if (!blocked) buildGrid();
      if (info) info.impossible = false;
      const [sc, sr] = cellOf(x0, y0);
      const [gc, gr] = cellOf(x1, y1);
      if (Math.max(Math.abs(gc - sc), Math.abs(gr - sr)) > TRAJET_MAX) return straight(x0, y0, x1, y1);
      if (!free(gc, gr)) { if (info) info.impossible = true; return null; }
      // (fiche I3b : info.cout(case), le prix d'un pas (au moins 1) : les villageois préfèrent les chemins posés ;
      // pas de ligne droite d'office, et le chemin tendu ne coupe qu'entre deux cases du même prix)
      const cout = info && info.cout ? info.cout : null;
      if (!cout && lineFree(x0, y0, x1, y1)) return [{ x: x1, y: y1 }];
      if (!grid) grid = { cols, rows, libre: marche ? (i) => !blocked[i] && marche(i) : (i) => !blocked[i] };
      const boite = K.boite(sc, sr, gc, gr, MARGE, cols, rows);
      const cells = K.chemin(cout ? { cols, rows, libre: grid.libre, cout } : grid, sr * cols + sc, gr * cols + gc, { boite, max: RECHERCHE_MAX });
      if (!cells) {
        // (le but enfermé : la recherche à rebours, partie de lui, a vite tout vu)
        if (info) { const r = {}; K.chemin(grid, gr * cols + gc, sr * cols + sc, { boite, max: RECHERCHE_MAX, info: r }); info.impossible = !!r.epuise; }
        return null;
      }
      const pts = cells.map((i) => ({ x: (i % cols) * T + T / 2, y: ((i / cols) | 0) * T + T - 2 }));
      pts[pts.length - 1] = { x: x1, y: y1 };
      if (!cout) return K.tendre(pts, x0, y0, lineFree);
      const prix = (x, y) => cout(Math.floor((y - 1) / T) * cols + Math.floor(x / T));
      const memePrix = (xa, ya, xb, yb) => {
        const p0 = prix(xa, ya), n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / 4));
        for (let k = 1; k <= n; k++) if (prix(xa + ((xb - xa) * k) / n, ya + ((yb - ya) * k) / n) !== p0) return false;
        return true;
      };
      return K.tendre(pts, x0, y0, (xa, ya, xb, yb) => lineFree(xa, ya, xb, yb) && memePrix(xa, ya, xb, yb));
    }
    const pathLength = (x, y, path) => path.reduce((s, p) => { const d = Math.hypot(p.x - x, p.y - y); x = p.x; y = p.y; return s + d; }, 0);

    /* ---------- l'image ---------- */

    const s = scene.add.sprite(0, 0, o.sheet, 0).setOrigin(0.5, 1).setVisible(false);
    s.personnage = true;   // (caché en mode Construire : farm-stage.js figer)
    s.moi = true;          // (l'herbe qu'il traverse : ses pieds, pos ; carte/ferme/marcheurs.js)
    let x = 0, y = 0, face = 'bas', flip = false, shown = false, alpha = 0, fade = 0;
    let tremble = 0;                // le coup fort qui se charge (0 à 1, voir charge)
    let lastPos = null;             // dernière position donnée par pos()
    const dz = (yy) => (o.depth ? o.depth(yy) : yy);   // sa profondeur (à l'étage : devant son plancher)
    const lift = () => (o.lift ? o.lift() : 0);   // à l'étage : dessiné remonté (au sommet des murs)
    function frame(name) {
      const k = F[name];
      if (k !== undefined) s.setFrame(k);
      s.caseNom = name;   // (le nom de sa case : assis_<vue>_k en selle ; les traces de pas, js/carte/ferme/traces.js)
    }
    // le cheval (js/carte/cheval.js) : dehors, quand il marche ou attend, il y est assis et va
    // plus vite (ctx.cheval : le modèle dit qu'il est en selle) ; pendant un geste, dans un
    // intérieur, il en descend
    const selles = { cheval: K.cheval ? K.cheval(scene) : null };
    const monture = () => (ctx.cheval ? 'cheval' : null);
    const cacheSelles = () => { for (const k in selles) if (selles[k]) selles[k].cache(); };
    const ROULE = /^(marche|panier|idle)_(bas|haut|cote)_\d$/;
    let roule = 0, rx = 0, ry = 0;
    const enSelle = () => !!(monture() && selles[monture()] && shown && !home && !where);
    // (à pied : ctx.pied, ses bottes dans le marais et la montagne, fiche 11 : modèle.pied)
    const vitesse = () => (!enSelle() ? ctx.pied || 1 : ctx.chevalVitesse || 1);
    let drawn = '';
    // le son des pas (js/son.js) : un pas aux images 0 et 2 de la marche ; en selle, les sabots,
    // tant qu'il avance
    const PAS = /^(marche|panier)_\w+_(\d)$/;
    let pasVu = -1;
    function bruitPas(name) {
      const S = global.FermeSon, mp = PAS.exec(name);
      if (!S || !mp) { pasVu = -1; return; }
      if (enSelle()) { S.pas(x, y, monture(), roule); return; }
      const k = +mp[2];
      if (k !== pasVu && k % 2 === 0) S.pas(x, y, null, 0);
      pasVu = k;
    }
    // le galop (js/ui/galop.js) : ctx.galop, le modèle dit qu'il mange une pomme ; avance : il a bougé à la
    // dernière image (le temps du galop ne compte qu'en avançant) ; des bouffées de poussière derrière les sabots,
    // tous les POUSSIERE.pas px
    let avance = false, galopMs = 0, poussiereRoule = 0;
    const POUSSIERE = { pas: 7, ms: 380, couleurs: [0xd8c8a4, 0xb8a27a, 0xeae0c8] };
    function poussiere(dx, dy) {
      if (reduced() || !scene.add) return;
      // (en gros pixels : trois grains de 1 ou 2 px qui s'écartent vers l'arrière et montent en pâlissant)
      const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
      const bx = Math.round(x - ux * 9), by = Math.round(y - uy * 4 - 1);
      for (let i = 0; i < 3; i++) {
        const t = 1 + (i === 0 ? 1 : Math.round(Math.random())), ox = Math.round(Math.random() * 4 - 2), oy = Math.round(Math.random() * 2 - 1);
        const g = scene.add.rectangle(bx + ox, by + oy, t, t, POUSSIERE.couleurs[i % 3], 0.9).setOrigin(0.5, 1).setDepth(dz(y) - 1);
        scene.tweens.add({ targets: g, x: bx + ox - ux * (3 + i * 2) + (Math.random() * 2 - 1), y: by + oy - 2 - Math.random() * 3, alpha: 0, duration: POUSSIERE.ms + i * 60, ease: 'Sine.easeOut', onUpdate: () => { g.x = Math.round(g.x); g.y = Math.round(g.y); }, onComplete: () => g.destroy() });
      }
    }
    function draw(name) {
      drawn = name;
      bruitPas(name);
      if (enSelle() && ROULE.test(name)) {
        const d = Math.hypot(x - rx, y - ry);
        avance = d > 0.01;
        if (ctx.galop && avance) {
          poussiereRoule += d;
          if (poussiereRoule >= POUSSIERE.pas) { poussiereRoule = 0; poussiere(x - rx, y - ry); }
        }
        roule += d;
        for (const k in selles) if (k !== monture() && selles[k]) selles[k].cache();
        const r = selles[monture()].place(x, y, face, flip, roule, alpha);
        frame(r.image);
        s.setPosition(Math.round(x + r.dx), Math.round(y - r.dy - lift())).setFlipX(flip).setDepth(dz(y)).setAlpha(alpha);
      } else {
        cacheSelles();
        frame(name);
        s.setPosition(Math.round(x), Math.round(y - lift())).setFlipX(flip).setDepth(dz(y)).setAlpha(alpha);
        // le coup fort qui se charge : il tremble (d'autant plus que la charge monte)
        if (tremble > 0 && !reduced()) s.x += Math.round((Math.random() * 2 - 1) * (0.6 + tremble));
      }
      rx = x; ry = y;
    }
    // en marchant : le regard lissé (CarteKit.allure : une diagonale en escalier ne le fait pas
    // tourner à chaque case) ; d : les px de ce pas
    const allure = K.allure();
    function lookWalk(dx, dy, d) {
      ({ face, flip } = allure.pas(dx, dy, d, { face, flip }));
    }

    /* ---------- dehors : le foyer, le Poulailler ---------- */

    function door() {
      // la porte de son foyer (la pièce où il dort)
      const f = o.foyer ? o.foyer() : null;
      if (f) return f;
      const r = (o.objects || {}).maison;
      return r ? { x: r.x + r.width / 2, y: r.y + r.height + 6 } : { x: world.w / 2, y: world.h / 2 };
    }
    // Devant le nichoir du Poulailler.
    function coopSpot() {
      return o.cle ? o.cle('poulailler') : null;
    }

    /* ---------- ce qu'il fait : une file de tâches ---------- */
    // Chaque tâche : { start(), step(dt) → true quand elle est finie }.
    let jobs = [];
    let job = null;
    let idleAge = 0, idleLen = rand(4, 9);
    let ctx = { hour: 12, jour: null, out: true };
    let home = true;                // il est dans la maison (dehors : caché)
    let where = 'maison';           // où il est : null (dehors), 'maison' ou 'serre'

    function walkTo(tx, ty, opts) {
      let path = null, walked = 0, age = 0;
      return {
        walk: true,
        start() {
          // Rentré dans la maison : il en ressort par la porte.
          if (!shown) { const d = door(); x = d.x; y = d.y; face = 'bas'; flip = false; appear(); }
          const info = {};
          path = findPath(x, y, tx, ty, info);
          const len = path ? pathLength(x, y, path) : 0;
          // (trop loin pour chercher : il marche tout droit, jusqu'où il peut)
          if (path && path.droit) { if (opts && opts.max && len > opts.max && !reduced()) skipAlong(path, len - opts.max); }
          else if (path && opts && opts.max && len > opts.max && !reduced()) skipAlong(path, len - opts.max);
          // (à l'étage, sans chemin : il ne saute pas hors de l'étage, il reste où il est ; un but
          // qu'on ne peut pas atteindre, une pièce sans porte, enfermé : il reste aussi où il est,
          // il ne passe pas au travers d'un mur, fiche 16)
          else if (!path && (lift() > 0 || info.impossible)) path = [];
          // (opts.marche : un vrai trajet, toujours marché, jamais sauté ; sans chemin, il reste là)
          else if (opts && opts.marche && !reduced()) { if (!path) path = []; }
          else if (!path || reduced() || len > (opts && opts.far ? TELEPORT_FAR : TELEPORT)) { x = tx; y = ty; path = []; }
        },
        step(dt) {
          age += dt;
          if (!path.length) return true;
          const p = path[0];
          const dx = p.x - x, dy = p.y - y, left = Math.hypot(dx, dy);
          const v = SPEED * vitesse() * (opts && opts.hurry ? 2 : 1) * Math.min(1, 0.4 + age * 3);
          const d = Math.min(left, v * dt);
          if (left > 0.01) { x += (dx / left) * d; y += (dy / left) * d; lookWalk(dx, dy, d); }
          walked += d;
          draw(`marche_${face}_${K.imageMarche(walked, 'fermier', imagesMarche)}`);
          if (left - d > 0.3) return false;
          path.shift();
          return !path.length;
        },
      };
    }
    // Il saute `d` px du chemin (hors de la vue : il arrive de moins loin).
    function skipAlong(path, d) {
      while (path.length && d > 0) {
        const p = path[0], left = Math.hypot(p.x - x, p.y - y);
        if (left <= d) { x = p.x; y = p.y; d -= left; path.shift(); continue; }
        x += ((p.x - x) / left) * d; y += ((p.y - y) / left) * d; d = 0;
      }
    }
    function act(name, opts) {
      const A = ACTS[name];
      let i = 0, t = 0;
      return {
        start() {
          if (opts && opts.face) { face = opts.face; flip = !!opts.flip; }
          if (reduced()) { if (opts && opts.onHit) opts.onHit(); i = A.frames.length; }
        },
        step(dt) {
          if (i >= A.frames.length) { draw(`idle_${face}_0`); return true; }
          t += dt;
          while (i < A.frames.length && t >= A.dur[i]) {
            t -= A.dur[i]; i++;
            if (i === A.hit && opts && opts.onHit) opts.onHit();
          }
          if (i >= A.frames.length) return true;
          const f = A.frames[i];
          draw(A.anim === 'ramasse' || A.anim === 'frigo' ? `${A.anim}_${f}` : `${A.anim}_${face}_${f}`);
          return false;
        },
      };
    }
    function wait(sec, then) {
      let t = 0;
      return { idle: !then, start() {}, step(dt) { t += dt; draw(`idle_${face}_${((t / BREATH_S) | 0) % 2}`); if (t >= sec) { if (then) then(); return true; } return false; } };
    }
    const once = (fn) => ({ start() { fn(); }, step() { return true; } });
    function appear() { if (!shown) { shown = true; home = false; where = null; fade = 1; s.setVisible(true); } }
    function vanish() { fade = -1; }

    /* ---------- le coup fort (appui maintenu sur lui, un outil en main) ---------- */

    // La charge, de 0 (rien) à 1 (pleine) : il s'arrête, tient l'outil prêt (`pose` : l'image ;
    // une vue de profil seulement : il se tourne de profil) et tremble. 0 : il se relâche.
    function charge(level, pose) {
      tremble = Math.max(0, Math.min(1, level));
      if (tremble <= 0 || (job && job.charge)) return;
      const vue = /_cote_\d$/.test(pose || '') ? 'cote' : face;
      if (vue !== face) { face = vue; }
      job = { charge: true, joueur: true, start() {}, step() { draw(pose ? pose.replace('{vue}', face) : `idle_${face}_0`); return tremble <= 0; } };
      jobs = [];
      idleAge = 0;
    }
    // Un geste sur place (le coup fort de la houe, de la hache sans arbre…), tourné vers `vers`
    // ({ x } : de profil, vers ce point ; rien : comme il est). onHit : au coup.
    function actHere(name, onHit, vers) {
      tremble = 0;
      const prof = vers ? { face: 'cote', flip: vers.x < x } : { face, flip };
      job = null;
      jobs = [act(name, Object.assign(prof, { onHit })), wait(rand(0.4, 0.8))];
      idleAge = 0;
    }
    // F20 : il mange, là où il est (debout, ni couché ni assis, sur la carte) : les bras en l'air, tourné vers nous ;
    // onFin quand il les baisse. Le pas ou le geste en cours finit d'abord ; la suite reprend après. → false s'il ne
    // peut pas (rentré, couché, assis).
    function manger(onFin) {
      if (!shown || home || couche || assis) return false;
      if (job && job.idle) job = null;
      const geste = act('manger', { face: face === 'haut' ? 'bas' : face, flip, onHit: onFin });
      geste.joueur = true;
      jobs = [geste].concat(jobs.filter((j) => !j.idle));
      idleAge = 0;
      return true;
    }
    // Le coup fort de la faux : il tournoie sur lui-même, la lame balaie tout autour (gauche,
    // droite, deux fois). onHit : au milieu du tour.
    function spin(onHit) {
      tremble = 0;
      const pas = [['faux_cote_1', false], ['faux_cote_2', false], ['idle_bas_0', false], ['faux_cote_2', true], ['idle_haut_0', false], ['faux_cote_2', false], ['faux_cote_2', true], ['faux_cote_3', true]];
      let i = 0, t = 0, frappe = false;
      job = null;
      jobs = [{
        joueur: true,
        start() { if (reduced()) { if (onHit) onHit(); i = pas.length; } },
        step(dt) {
          t += dt;
          if (t >= 0.07) { t -= 0.07; i++; }
          if (!frappe && i >= 3) { frappe = true; if (onHit) onHit(); }
          if (i >= pas.length) { face = 'cote'; draw(`idle_${face}_0`); return true; }
          const [n, fl] = pas[i];
          flip = fl;
          face = n.indexOf('_bas_') >= 0 ? 'bas' : n.indexOf('_haut_') >= 0 ? 'haut' : 'cote';
          draw(n);
          return false;
        },
      }, wait(rand(0.4, 0.8))];
      idleAge = 0;
    }

    /* ---------- les gestes du joueur (comparaison des modèles) ---------- */

    const NONE = { none: true };
    const holds = new Map();        // case → { view: parcelle d'avant (ou NONE), t0 }
    // les gestes que la file des gestes a déjà faits sur la carte (« planter:12 » : semer en
    // arrivant, js/carte/ferme/semis.js) : le changement du modèle ne les fait pas rejouer
    const faits = new Set();
    let prevRaw = null;
    let serreCases = new Set();     // les cases de la pièce de la Serre (modèle.serreCases)
    const tileXY = (c) => ({ x: (c % o.cols()) * T, y: Math.floor(c / o.cols()) * T });

    function release(c) {
      if (!holds.delete(c)) return;
      if (o.resync) o.resync();
    }
    function releaseAll() {
      if (!holds.size) return;
      holds.clear();
      if (o.resync) o.resync();
    }

    /* ---------- ce qu'il ramasse ---------- */

    let pilesNow = new Map();       // tas à ramasser du dernier modèle : id → { id, lieu, ref }
    const claimed = new Set();      // tas qu'il a déjà prévu d'aller prendre
    // Il prend le tas `id` : le jeu le met dans l'inventaire, la bulle « +x » monte.
    function take(id) {
      claimed.delete(id);
      if (!pilesNow.has(id) || !o.pickup) return;
      pilesNow.delete(id);
      o.pickup(id, (items) => { if (items && o.gain) o.gain(items); });
    }

    // Où se tenir pour travailler la case c : à sa gauche (tourné vers la droite), sinon à sa droite.
    function standFor(c) {
      const p = tileXY(c);
      const left = { x: p.x - 2, y: p.y + 14, face: 'cote', flip: false };
      const right = { x: p.x + T + 2, y: p.y + 14, face: 'cote', flip: true };
      if (!blocked) buildGrid();
      return freeAt(left.x, left.y) ? left : freeAt(right.x, right.y) ? right : left;
    }

    function queueGeste(type, cases) {
      // Il laisse tomber ce qu'il faisait en attendant (souffler).
      if (job && job.idle) job = null;
      jobs = jobs.filter((j) => !j.idle);
      // Ordre de visite : la case la plus proche, puis la plus proche de celle-là…
      const left = cases.slice();
      const order = [];
      let px = x, py = y;
      while (left.length) {
        let best = 0, bd = Infinity;
        left.forEach((c, i) => { const p = tileXY(c); const d = Math.hypot(p.x - px, p.y - py); if (d < bd) { bd = d; best = i; } });
        const c = left.splice(best, 1)[0];
        order.push(c);
        const p = tileXY(c); px = p.x; py = p.y;
      }
      // (arroser : il va à chaque plante, l'arrosoir à la main : pas de cascade, chacune est arrosée à son geste)
      const arrose = type === 'arroser';
      const visits = arrose ? order : order.slice(0, MAX_VISITS), rest = arrose ? [] : order.slice(MAX_VISITS);
      if (type === 'recolter') order.forEach((c) => claimed.add(`parcelle:${c}`));
      visits.forEach((c, n) => {
        const st = standFor(c);
        // (la case attend son geste : retenue tant qu'il est dans la file, voir pas())
        const h = holds.get(c);
        if (h) h.prevu = true;
        // (toujours à pied, jamais en sautant : MARCHE_GESTE ; même loin, après le puits)
        const w = walkTo(st.x, st.y, MARCHE_GESTE);
        w.cases = [c];
        w.arrosage = arrose;
        jobs.push(w);
        const geste = act(type, {
          face: st.face, flip: st.flip,
          onHit: () => {
            release(c);
            if (global.FermeSon) { const p = tileXY(c); global.FermeSon.joue(GESTE_SON[type] || 'houe', { x: p.x, y: p.y, depuis: type === 'labourer' ? 0.12 : 0 }); }
            if (type === 'recolter') take(`parcelle:${c}`);
            // Après le dernier geste, les autres cases changent une à une autour de lui.
            if (n === visits.length - 1) {
              rest.forEach((r, k) => setTimeout(() => { release(r); if (type === 'recolter') take(`parcelle:${r}`); }, (k + 1) * CASCADE_MS));
            }
          },
        });
        geste.cases = [c];
        geste.arrosage = arrose;
        jobs.push(geste);
      });
      jobs.push(wait(rand(0.4, 1)));
    }

    function diff(prev, next) {
      // (les terres de la ferme et les bacs de la Serre : les mêmes gestes, chacun sur sa case)
      const before = new Map(), after = new Map();
      for (const p of (prev.plots || []).concat(prev.serre || [])) before.set(p.case, p);
      for (const p of (next.plots || []).concat(next.serre || [])) after.set(p.case, p);
      const found = {};
      // ce qu'a fait un asperseur, la pluie ou le compagnon : pas un geste du personnage
      const auto = new Set(next.parAuto || []);
      // ce qu'a fait un villageois aux champs : pas un geste du personnage ; la case garde son ancien dessin jusqu'au
      // geste du villageois (js/carte/ferme/villageois-travail.js : relacher)
      const parVillageois = new Set(next.parVillageois || []);
      const add = (type, c, view) => {
        if (auto.has(`${type}:${c}`)) return;
        if (parVillageois.has(`${type}:${c}`)) {
          if (!reduced() && !holds.has(c)) holds.set(c, { view: view || NONE, t0: performance.now(), serre: serreCases.has(c), villageois: true });
          return;
        }
        if (faits.delete(`${type}:${c}`)) return;
        (found[type] = found[type] || []).push(c);
        if (!holds.has(c)) holds.set(c, { view: view || NONE, t0: performance.now(), serre: serreCases.has(c) });
      };
      for (const [c, p] of after) {
        const q = before.get(c);
        if (!q) add('labourer', c, null);
        else if (!q.culture && p.culture) add('planter', c, q);
        else if (q.culture && !p.culture) add('recolter', c, q);
        else if (!q.arrosee && p.arrosee) add('arroser', c, q);
      }
      for (const [c, q] of before) if (!after.has(c)) add('labourer', c, q);   // rebouchée
      return found;
    }

    // opts.distant : le changement vient d'un autre joueur (en ligne) : rien à refaire ici, la case se
    // montre tout de suite
    function filter(model, opts) {
      const raw = model;
      ctx.hour = raw.heure == null ? 12 : raw.heure;
      ctx.cheval = !!raw.cheval;
      ctx.chevalVitesse = raw.chevalVitesse || 1;
      ctx.galop = !!raw.galop;
      ctx.pied = raw.pied || 1;
      ctx.coucher = !!raw.coucher;
      ctx.dort = !!raw.dort;
      pilesNow = new Map((raw.ramasser || []).map((p) => [p.id, p]));
      for (const id of [...claimed]) if (!pilesNow.has(id)) claimed.delete(id);
      serreCases = new Set(raw.serreCases || []);
      if (prevRaw && raw.jour === prevRaw.jour && !(opts && opts.distant)) {
        const found = diff(prevRaw, raw);
        if (reduced()) holds.clear();
        else {
          // Trop de retard : ce qui attend encore se montre tout de suite.
          // (sauf les arrosages et ce que le joueur lui a demandé, le puits : ils restent dans la file)
          const garde = (j) => j.joueur || j.arrosage;
          if (jobs.filter((j) => !garde(j)).length > 3 * MAX_VISITS * 2) {
            jobs = jobs.filter(garde);
            claimed.clear();
            const gardees = new Set(jobs.flatMap((j) => j.cases || []));
            holds.forEach((h, c) => { if (!gardees.has(c) && !Object.values(found).some((l) => l.includes(c))) holds.delete(c); });
          }
          for (const type of ['labourer', 'planter', 'arroser', 'recolter']) if (found[type]) queueGeste(type, found[type]);
        }
        if (reduced()) for (const type of Object.keys(found)) { const st = standFor(found[type][0]); x = st.x; y = st.y; face = st.face; flip = st.flip; appear(); }
        if (reduced() && found.recolter) found.recolter.forEach((c) => take(`parcelle:${c}`));
      }
      prevRaw = raw;
      // Une récolte qu'il va prendre au geste (case retenue ou prévue) n'a pas de bulle.
      const shownPiles = (raw.ramasser || []).filter((p) => !(p.lieu === 'parcelle' && (holds.has(p.ref) || claimed.has(p.id))));
      if (!holds.size) return shownPiles.length === (raw.ramasser || []).length ? raw : Object.assign({}, raw, { ramasser: shownPiles });
      // (la case retenue garde son ancien dessin, dans sa liste : les terres, ou les bacs de la Serre)
      const seen = new Set();
      const retenir = (list, serre) => {
        const out = [];
        for (const p of list || []) {
          seen.add(p.case);
          const h = holds.get(p.case);
          if (!h) out.push(p);
          else if (!h.view.none) out.push(h.view);
        }
        for (const [c, h] of holds) if (!seen.has(c) && !!h.serre === serre && !h.view.none) out.push(h.view);
        return out;
      };
      const plots = retenir(raw.plots, false);
      const serre = raw.serre ? retenir(raw.serre, true) : raw.serre;
      return Object.assign({}, raw, { plots, serre, ramasser: shownPiles });
    }

    /* ---------- la journée ---------- */

    // Où se tenir pour prendre un tas, et le geste : au Poulailler et à l'Étable, il remplit
    // son panier et le rapporte devant la maison ; à un arbre ou sur une case, il se baisse.
    // Devant la mangeoire de l'Étable.
    function barnSpot() {
      return o.cle ? o.cle('etable') : null;
    }
    function treeSpot(c) {
      // (la ferme générée : l'arbre planté sur la case c de la carte)
      const r = (o.objects || {})['arbre_verger_' + (c + 1)] || (o.arbre ? o.arbre(c) : null);
      return r ? { x: Math.round(r.x + r.width / 2 - 12), y: Math.round(r.y + r.height + 2), face: 'cote', flip: false } : null;
    }
    // Version 1.19 : le Poulailler et l'Étable ne se vident pas d'eux-mêmes ; le joueur l'y
    // envoie (double appui sur le bâtiment, ou appui sur sa bulle). Il y va, remplit son panier
    // (o.collect : les œufs ; le lait, et il tond les moutons prêts) : tout entre aussitôt dans
    // l'inventaire (la bulle « +x » monte au-dessus de lui), sans le rapporter à la maison.
    const isBuilding = (lieu) => lieu === 'poulailler' || lieu === 'etable';
    function fillBasket(lieu) {
      claimed.delete(lieu);
      pilesNow.delete(lieu);
      if (o.collect) o.collect(lieu, (items) => { if (items && o.gain) o.gain(items); });
    }
    function collect(lieu) {
      if (!isBuilding(lieu) || !pilesNow.has(lieu) || claimed.has(lieu)) return false;
      const spot = lieu === 'poulailler' ? coopSpot() : barnSpot();
      if (reduced() || !spot) { fillBasket(lieu); return true; }
      claimed.add(lieu);
      const list = [
        walkTo(spot.x, spot.y, { far: true }),
        act('ramasse', { face: 'cote', flip: false }),
        once(() => fillBasket(lieu)),
        wait(0.6),
      ];
      if (job && job.idle) job = null;
      jobs = list.concat(jobs.filter((j) => !j.idle));
      return true;
    }
    // Les tâches pour aller prendre le tas `p` d'une case ou d'un arbre (false : on ne sait
    // pas où il est).
    function fetchJobs(p) {
      const st = p.lieu === 'arbre' ? treeSpot(p.ref) : Number.isInteger(p.ref) ? standFor(p.ref) : null;
      if (!st) return false;
      return [
        walkTo(st.x, st.y),
        act('recolter', { face: st.face, flip: st.flip, onHit: () => take(p.id) }),
        once(() => take(p.id)),
        wait(0.6),
      ];
    }
    // Va chercher le tas `id`. `now` : le joueur a appuyé sur sa bulle, il y va avant le reste.
    function fetch(id, now) {
      const p = pilesNow.get(id);
      if (!p || claimed.has(id)) return false;
      if (isBuilding(p.lieu)) return collect(p.lieu);
      if (reduced()) { take(id); return true; }
      const list = fetchJobs(p);
      if (!list) { take(id); return true; }   // pas d'endroit où aller : il le prend de loin
      claimed.add(id);
      if (now) {
        if (job && job.idle) job = null;
        jobs = list.concat(jobs.filter((j) => !j.idle));
      } else jobs.push(...list);
      return true;
    }
    // Le tas le plus proche qu'il n'a pas encore prévu d'aller prendre.
    function schedule() {
      // Il dort déjà au montage de la carte (une partie reprise après « Dormir ») : il est
      // couché sur sa paillasse, la vue sur lui (pas caché dans le foyer).
      if (ctx.dort && home && !couche && o.couchage) {
        const lit = o.couchage();
        if (lit) { x = lit.x; y = lit.y; couche = { lit, t: 0, slept: true }; appear(); return; }
      }
      // Il dort, et la ferme générée lui a une paillasse : il va s'y coucher.
      const lit = ctx.dort && !home && shown && o.couchage ? o.couchage() : null;
      if (lit) {
        const v = litVers(lit);
        jobs.push(walkTo(v.x, v.y, { far: true }));
        jobs.push(once(() => { couche = { lit, t: 0, slept: true }; }));
        return;
      }
      // Il dort (sans passer par l'intérieur : maison en ruine) : il rentre se coucher.
      if (ctx.dort && !home && shown) {
        const d = door();
        jobs.push(walkTo(d.x, d.y));
        jobs.push(once(() => { face = 'haut'; vanish(); home = true; where = 'maison'; }));
        jobs.push(wait(FADE_S));
        return;
      }
      // Au foyer sans dormir : il en sort (le matin, ou une partie reprise la nuit : dehors
      // jusqu'à ce que le joueur le couche, la vue sur lui).
      if (home && !ctx.dort && !ctx.coucher) {
        const d = door();
        x = d.x; y = d.y; face = 'bas'; flip = false;
        appear();
        jobs.push(walkTo(d.x, d.y + T));
        return;
      }
      // Libre : il reste où il est (il ne bouge que pour le joueur : ses gestes, le doigt,
      // le double appui, une bulle de tas).
      if (shown) { idleAge = 0; idleLen = rand(5, 12); }
    }

    // Le point libre le plus proche de (tx, ty) (6 cases au plus, CarteKit.plusProche), null
    // s'il n'y en a pas.
    function nearestFree(tx, ty) {
      if (!blocked) buildGrid();
      if (freeAt(tx, ty)) return { x: tx, y: ty };
      const [c0, r0] = cellOf(tx, ty);
      const at = (i, j) => ({ x: (c0 + i) * T + T / 2, y: (r0 + j) * T + T - 2 });
      const best = K.plusProche((i, j) => free(c0 + i, r0 + j), 6, { dist: (i, j) => { const p = at(i, j); return Math.hypot(p.x - tx, p.y - ty); } });
      return best ? at(best.i, best.j) : null;
    }

    // Version 1.19 : le joueur l'envoie en (tx, ty) (double appui sur la carte). Il y va avant
    // le reste (ses gestes en attente suivent), puis y reste.
    // Renvoie le point où il va, ou null.
    function goTo(tx, ty) {
      if (passe) return null;
      const spot = nearestFree(Math.max(0, Math.min(world.w - 1, tx)), Math.max(1, Math.min(world.h - 1, ty)));
      if (!spot) return null;
      if (job && job.idle) job = null;
      const w = walkTo(spot.x, spot.y, { far: true });
      w.joueur = true;               // (le doigt qui le dirige l'annule : steer)
      jobs = [w, wait(rand(3, 5))].concat(jobs.filter((j) => !j.idle));
      idleAge = 0;
      return spot;
    }

    // Le joueur le dirige au doigt (CarteKit.manette) : steer({ x, y }), il marche dans cette
    // direction (de longueur 1) et glisse le long de ce qui le gêne ; steer(null), il s'arrête,
    // et reste là. Le geste qu'il fait finit d'abord ; ceux qui attendent
    // reprennent après (le chemin vers un geste repart d'où il est). Au lit (ou en y allant) : rien.
    // (fiche 30 : `pousse`, de 0 à 1, sa vitesse montée en CarteKit.CORPS.accel s ; `elan`, au lâcher, la
    // vitesse qui lui reste, perdue en CarteKit.CORPS.arret s)
    let steer = null, steerWalked = 0, pousse = 0, elan = null;
    function steerTo(dir) {
      if (passe) return;
      if (dir && !ctx.coucher && !ctx.dort) {
        // (il prend la main : les gestes que le joueur avait demandés sont oubliés ; celui qui est
        // en cours finit d'abord)
        if (!steer) { steerWalked = 0; jobs = jobs.filter((j) => !j.geste); if (job && job.geste && job.walk) job = null; if (!elan) pousse = 0; }
        steer = dir;
        elan = null;
        return;
      }
      if (!steer) return;
      if (pousse > 0 && !reduced()) elan = { x: steer.x, y: steer.y, v: pousse };
      steer = null;
      idleAge = 0;
      jobs.unshift(wait(rand(3, 5)));
    }
    // Un pas de (dirx, diry) × v px : le corps (CarteKit.deplacer) ; coincé (sa boîte sur une case fermée,
    // à son arrivée), comme avant : il en sort dans n'importe quelle direction. La distance faite.
    function pasDuCorps(dirx, diry, v) {
      const nx = Math.max(0, Math.min(world.w - 1, x + dirx * v)), ny = Math.max(1, Math.min(world.h - 1, y + diry * v));
      const r = K.deplacer ? K.deplacer(x, y, nx - x, ny - y, free) : null;
      let mx = x, my = y;
      if (r) { mx = r.x; my = r.y; } else {
        const libre = (px, py) => freeAt(px, py) || !freeAt(x, y);
        if (libre(nx, ny)) { mx = nx; my = ny; } else if (libre(nx, y)) mx = nx; else if (libre(x, ny)) my = ny;
      }
      const d = Math.hypot(mx - x, my - y);
      x = mx; y = my;
      return d;
    }
    function stepSteer(dt) {
      if (!blocked) buildGrid();
      if (!shown) { const d = door(); x = d.x; y = d.y; appear(); }
      const C = K.CORPS || { accel: 0 };
      pousse = reduced() || !C.accel ? 1 : Math.min(1, pousse + dt / C.accel);
      const d = pasDuCorps(steer.x, steer.y, SPEED * vitesse() * dt * pousse);
      lookWalk(steer.x, steer.y, d);
      // (arrêté contre un obstacle : debout ; il repartira par un passage)
      if (d > 0.01) steerWalked += d; else steerWalked = 0;
      draw(d > 0.01 ? `marche_${face}_${K.imageMarche(steerWalked, 'fermier', imagesMarche)}` : `idle_${face}_0`);
    }

    // Il arrive d'une autre carte : il apparaît en (tx, ty) (la case
    // libre la plus proche) et reste là, au lieu de sortir de la maison. `porte` ({ x, y }) : il
    // sort d'une porte (la mine) : il y apparaît, s'éclaire et descend jusqu'en (tx, ty). `exact` : sans
    // case libre autour (la région du grand monde pas encore faite : tout y semble fermé), en (tx, ty)
    // même (la partie reprise : il y était ; js/carte/ferme/passages.js le vérifie quand elle arrive).
    function arrive(tx, ty, porte, exact) {
      const cx = Math.max(0, Math.min(world.w - 1, tx)), cy = Math.max(1, Math.min(world.h - 1, ty));
      const spot = nearestFree(cx, cy) || (exact ? { x: cx, y: cy } : null);
      if (!spot) return null;
      passe = false;
      job = null;
      idleAge = 0;
      if (porte && !reduced()) {
        x = porte.x; y = porte.y; face = 'bas'; flip = false;
        shown = false; alpha = 0;
        appear();
        jobs = [glisse(spot.x, spot.y), wait(rand(3, 5))];
        draw(`idle_${face}_0`);
        return spot;
      }
      x = spot.x; y = spot.y; face = porte ? 'bas' : 'cote'; flip = !porte;
      appear();
      jobs = [wait(rand(3, 5))];
      draw(`idle_${face}_0`);
      return spot;
    }

    // Une marche tout droit jusqu'en (tx, ty), sans chercher de chemin : le seuil d'une porte
    // (la mine), qu'il passe en y entrant ou en en sortant.
    function glisse(tx, ty) {
      let walked = 0;
      return {
        start() {},
        step(dt) {
          const dx = tx - x, dy = ty - y, left = Math.hypot(dx, dy);
          const d = Math.min(left, SPEED * 0.6 * dt);
          if (left > 0.01) { x += (dx / left) * d; y += (dy / left) * d; lookWalk(dx, dy, d); }
          walked += d;
          draw(`marche_${face}_${K.imageMarche(walked, 'fermier', imagesMarche)}`);
          return left - d <= 0.3;
        },
      };
    }

    // Il entre par une porte (la mine) : il va devant (`devant`), puis monte jusqu'à la porte
    // (`porte`) en s'effaçant ; `done` quand il a disparu. Pendant ce temps, le doigt ne le
    // dirige plus (passe).
    let passe = false;
    function entre(devant, porte, done) {
      releaseAll(); claimed.clear(); job = null; steer = null;
      passe = true;
      if (reduced()) { x = porte.x; y = porte.y; jobs = []; vanish(); setTimeout(done, 0); return; }
      if (!shown || home) { const d = door(); x = d.x; y = d.y; face = 'bas'; flip = false; appear(); }
      const w = walkTo(devant.x, devant.y, { far: true });
      w.joueur = true;
      jobs = [w, glisse(devant.x, devant.y), once(() => { face = 'haut'; flip = false; vanish(); }), glisse(porte.x, porte.y), wait(FADE_S / 2), once(done)];
      idleAge = 0;
    }

    // « Dormir » : il laisse tout et marche (vite) jusqu'à son couchage (o.couchage : une paillasse,
    // un lit) ; sans couchage, jusqu'à la porte du foyer, où il s'efface. `done` quand il y est.
    function goHome(done) {
      // la ferme générée : il va se coucher sur sa paillasse, dehors (couchage)
      const lit = o.couchage ? o.couchage() : null;
      if (lit) {
        releaseAll(); claimed.clear(); job = null;
        // déjà rentré : il ressort par la porte
        if (!shown || home) { const d = door(); x = d.x; y = d.y + 4; face = 'bas'; flip = false; home = false; where = null; appear(); }
        if (reduced()) { jobs = []; x = lit.x; y = lit.y; couche = { lit, t: 0, slept: false }; setTimeout(done, 0); return; }
        const v = litVers(lit);
        jobs = [walkTo(v.x, v.y, { far: true, hurry: true }), once(() => { couche = { lit, t: 0, slept: false }; }), once(done)];
        idleAge = 0;
        return;
      }
      if (!shown || home) { setTimeout(done, 0); return; }
      const d = door();
      const inside = () => { face = 'haut'; vanish(); home = true; where = 'maison'; };
      releaseAll(); claimed.clear(); job = null;
      if (reduced()) { jobs = []; inside(); setTimeout(done, 0); return; }
      jobs = [walkTo(d.x, d.y, { far: true, hurry: true, max: HOME_MAX }), once(inside), wait(FADE_S), once(done)];
      idleAge = 0;
    }

    // La hache en main, le joueur a touché un arbre : il va se placer à côté du tronc (à
    // gauche, sinon à droite), tourné vers lui, et donne un coup de hache. onHit : au coup.
    // Renvoie false s'il n'y a pas de place près du tronc (onHit est alors appelé tout de suite).
    // `dx` : à quelle distance du pied il se place (un buisson est plus large qu'un tronc).
    // `opts` (facultatif, pour ces gestes) : voir enchaine (valide, avant).
    function chop(foot, onHit, dx, opts) {
      return strike('couper', foot, dx || 11, onHit, opts);
    }
    // La pioche en main, le joueur a touché un rocher (son pied en `foot`, sa demi-largeur
    // `half`) : il se place à côté, le fer de la pioche tombe sur le rocher.
    function mine(foot, half, onHit, opts) {
      return strike('piocher', foot, Math.max(8, half + 5), onHit, opts);
    }
    // La faux en main, le joueur a touché une touffe d'herbe haute (son pied en `foot`) : il se
    // place à côté, la lame balaie l'herbe à ses pieds.
    function scythe(foot, onHit, opts) {
      return strike('faucher', foot, 7, onHit, opts);
    }
    // La ferme générée : prendre à la main ce qui est au sol en `foot` (une pierre, un bout de
    // bois, une herbe) ; il se baisse à côté.
    function gather(foot, onHit, opts) {
      return strike('cueille', foot, 9, onHit, opts);
    }
    // Semer sur la terre `c` (la file des gestes, js/carte/ferme/semis.js) : il se place à côté, se
    // penche et sème. Le geste fait ici, le modèle qui change ensuite ne le fait pas rejouer.
    function semer(c, onHit, opts) {
      const st = standFor(c);
      // (refusé au dernier moment : plus de graine, plus d'énergie, onHit renvoie false)
      const hit = () => { faits.add('planter:' + c); if (onHit && onHit() === false) faits.delete('planter:' + c); };
      enchaine([walkTo(st.x, st.y, MARCHE_GESTE), coup(act('planter', { face: st.face, flip: st.flip, onHit: hit })), wait(rand(0.15, 0.4))], onHit, opts, st);
      return true;
    }
    // Récolter la parcelle `c` (la file des gestes, js/carte/ferme/semis.js recolterParcelle) : il se place à côté, se
    // penche et cueille ; le jeu récolte au geste (onHit). Le modèle qui change ensuite ne le fait pas rejouer.
    function recolter(c, onHit, opts) {
      const st = standFor(c);
      const hit = () => { faits.add('recolter:' + c); if (onHit && onHit() === false) faits.delete('recolter:' + c); };
      enchaine([walkTo(st.x, st.y, MARCHE_GESTE), coup(act('recolter', { face: st.face, flip: st.flip, onHit: hit })), wait(rand(0.15, 0.4))], onHit, opts, st);
      return true;
    }
    // Un geste (un coup d'outil, des fibres jetées) : une marche jusqu'en `spot`, le geste, un
    // souffle. Les gestes se suivent dans l'ordre où le joueur les a demandés (le dernier après
    // les autres), avant le reste (les tas à prendre). Ils marchent toujours (jamais de saut : sans
    // chemin, il reste où il est). Chacun porte `cible` (son onHit : voir attend).
    // `opts` (facultatif) :
    //   valide() : quand vient son tour, le geste a-t-il encore lieu d'être ? Sinon, sa marche et
    //     son geste sont sautés (rien à faire là-bas : ni marche, ni geste dans le vide) ;
    //   avant(arrive) : arrivé, juste avant le geste ; `arrive` : il est bien à sa place (sinon,
    //     pas de chemin jusque-là). Renvoie false : le geste n'a pas lieu (le jeu l'a refusé).
    function enchaine(list, onHit, opts, spot) {
      const valide = opts && opts.valide, avant = opts && opts.avant;
      let saute = false;
      for (const j of list) {
        j.geste = true;
        j.cible = onHit;
        const start = j.start, step = j.step;
        j.start = function () {
          if (!saute && valide && !valide()) saute = true;
          if (!saute && j.coup && avant && avant(!spot || Math.hypot(x - spot.x, y - spot.y) <= T * 0.75) === false) saute = true;
          if (!saute) start.call(this);
        };
        j.step = function (dt) { return saute || step.call(this, dt); };
      }
      if (job && job.idle) job = null;
      const reste = jobs.filter((j) => !j.idle);
      let k = 0;
      for (let i = 0; i < reste.length; i++) if (reste[i].geste) k = i + 1;
      jobs = reste.slice(0, k).concat(list, reste.slice(k));
      idleAge = 0;
    }
    // Le coup d'un geste (le seul de sa liste à appeler `avant`).
    function coup(j) { j.coup = true; return j; }
    // Le geste dont le coup appelle `onHit` est-il encore à faire (en cours ou en attente) ?
    function attend(onHit) {
      return !!onHit && ((job && job.cible === onHit) || jobs.some((j) => j.cible === onHit));
    }
    function strike(name, foot, dx, onHit, opts) {
      if (!blocked) buildGrid();
      const sides = [{ x: foot.x - dx, flip: false }, { x: foot.x + dx, flip: true }];
      let spot = null, side = sides[0];
      for (const sd of sides) { if (freeAt(sd.x, foot.y + 1)) { spot = { x: sd.x, y: foot.y + 1 }; side = sd; break; } }
      if (!spot) {
        spot = nearestFree(foot.x - dx, foot.y + 1);
        if (spot) side = spot.x <= foot.x ? sides[0] : sides[1];
      }
      if (!spot) return false;      // (pas de place près de la cible : l'appelant fait le geste de loin)
      enchaine([walkTo(spot.x, spot.y, MARCHE_GESTE), coup(act(name, { face: 'cote', flip: side.flip, onHit })), wait(rand(0.4, 1))], onHit, opts, spot);
      return true;
    }

    // La botteleuse : il va en `spot` (devant l'entonnoir), tourné vers lui (`face`, `flip`), et
    // y jette ses fibres (onHit : quand elles partent). Renvoie false s'il ne peut pas y aller.
    function jeter(spot, face, flip, onHit, opts) {
      if (!blocked) buildGrid();
      if (!freeAt(spot.x, spot.y)) return false;
      enchaine([walkTo(spot.x, spot.y, MARCHE_GESTE), coup(act('jeter', { face, flip, onHit })), wait(rand(0.4, 0.8))], onHit, opts, spot);
      return true;
    }

    // Fiche 17 : l'arrosoir à remplir. Il marche jusqu'en `spot` (à côté du puits) par un vrai
    // chemin (opts.marche : ni saut ni traversée), tourné vers le puits (`face`, `flip`), et y
    // puise ; onHit(arrive) au moment où l'arrosoir remonte plein : `arrive` dit s'il est bien
    // au puits (un chemin fermé en route : il est resté en chemin). Le doigt qui le dirige
    // l'en détourne : la marche et le geste sont oubliés (comme un double appui). false : il ne
    // peut pas se tenir là. `apres` : après ce qu'il a déjà à faire (arroser en glissant, l'arrosoir
    // vide en chemin : il finit d'abord les arrosages faits), sinon tout de suite.
    function puiser(spot, face, flip, onHit, apres) {
      if (!blocked) buildGrid();
      if (!freeAt(spot.x, spot.y)) return false;
      if (job && job.idle) job = null;
      const w = walkTo(spot.x, spot.y, { far: true, marche: true });
      w.joueur = true;
      const plonge = act('puiser', { face, flip, onHit: () => onHit(Math.hypot(x - spot.x, y - spot.y) <= T / 2) });
      plonge.joueur = true;
      const reste = jobs.filter((j) => !j.idle), va = [w, plonge, wait(rand(0.4, 0.8))];
      jobs = apres ? reste.concat(va) : va.concat(reste);
      idleAge = 0;
      return true;
    }

    // La canne à pêche en main, le joueur a touché l'eau : il va sur la rive en `spot`, tourné
    // vers l'eau (`face`, `flip`), lance (hooks.cast), attend la touche `wait` secondes
    // (hooks.bite), puis ferre (hooks.reel). Renvoie false s'il ne peut pas y aller.
    function fish(spot, face, flip, sec, hooks) {
      if (!blocked) buildGrid();
      if (!freeAt(spot.x, spot.y)) return false;
      if (job && job.idle) job = null;
      let t = 0;
      const hold = {
        start() {},
        step(dt) {
          t += dt;
          draw(`peche_${face}_2`);
          if (t < sec) return false;
          if (hooks.bite) hooks.bite();
          return true;
        },
      };
      jobs = [walkTo(spot.x, spot.y), act('lancer', { face, flip, onHit: hooks.cast }), hold, act('ferrer', { face, flip, onHit: hooks.reel }), wait(rand(0.6, 1.2))]
        .concat(jobs.filter((j) => !j.idle));
      idleAge = 0;
      return true;
    }
    // Le bout de la canne, en px de carte, s'il pêche (image peche_…), sinon null.
    function rodTip() {
      const m = /^peche_(cote|bas|haut)_(\d)$/.exec(drawn);
      if (!m || !shown || home) return null;
      const [fx, fy] = PECHE_BOUT[m[1]][+m[2]];
      return { x: flip ? Math.round(x) + 8 - fx - 0.5 : Math.round(x) - 8 + fx + 0.5, y: Math.round(y) - 32 + fy + 0.5, face: m[1] };
    }

    /* ---------- endormi : le souffle et les « Z » ---------- */

    // La case de celui qui dort depuis `t` s : les yeux fermés (dort_bas_*, les planches
    // d'avant : debout), un souffle lent.
    function dortCase(t) {
      const n = Math.floor(t / (BREATH_S * 2)) % 2;
      return F[`dort_bas_${n}`] !== undefined ? `dort_bas_${n}` : `idle_bas_${n}`;
    }
    // Les « Z » au-dessus de sa tête (zzz, plus bas : les mêmes pour les villageois au lit).
    const zs = [];
    const stepZ = (hx, hy, t) => zzz(scene, zs, hx, hy, t, reduced());

    /* ---------- couché dehors, sur une paillasse (la ferme générée) ---------- */

    // couche = { lit: { x, y (ses pieds), depth, drap: { key, frame, x, y } }, t, slept } : il
    // dort debout entre la paillasse et sa couverture, tourné vers nous, comme dans son lit de
    // la maison ; endormi (ASLEEP_S), la nuit défile.
    let couche = null, drapDehors = null;
    // Où il marche pour aller à son couchage : le couchage lui-même ; à l'étage (lit.via), le pied
    // de l'escalier (il y monte), ou sa case s'il est déjà à l'étage (lit.etage).
    function litVers(lit) {
      if (!lit.via) return lit;
      return lift() > 0 && lit.etage ? lit.etage : lit.via;
    }
    function sleepOutside(dt) {
      const L = couche.lit;
      couche.t += dt;
      x = L.x; y = L.y; face = 'bas'; flip = false;
      if (!shown) appear();
      const k = F[dortCase(couche.t)];
      if (k !== undefined) s.setFrame(k);
      // (L.z : un couchage de l'étage, dont la profondeur a sa propre échelle)
      const z = (k) => (L.z ? L.z(k) : L.depth + k);
      // (un lit tourné, A-1 : il pivote avec lui, L.angle ; sa couverture de cette vue, en miroir vers la gauche)
      const a = L.angle || 0, rad = (a * Math.PI) / 180;
      s.setVisible(true).setAlpha(alpha).setFlipX(false).setPosition(L.x, L.y).setAngle(a).setDepth(z(0.1));
      if (!drapDehors) drapDehors = scene.add.image(0, 0, L.drap.key, L.drap.frame).setOrigin(0.5, 1);
      if (drapDehors.texture.key !== L.drap.key) drapDehors.setTexture(L.drap.key, L.drap.frame);
      drapDehors.setScale(L.drap.ech || 1).setPosition(L.drap.x, L.drap.y).setFlipX(!!L.drap.flip).setDepth(z(0.2)).setVisible(true);
      // (les « Z » au-dessus de sa tête, où qu'elle soit)
      stepZ(L.x + 27 * Math.sin(rad), L.y - 27 * Math.cos(rad), couche.t);
      if (!couche.slept && couche.t >= (reduced() ? 0.8 : ASLEEP_S)) {
        couche.slept = true;
        if (global.FermeSon) global.FermeSon.joue('dodo');
        if (o.asleep && !ctx.dort) o.asleep();
      }
    }
    // Il se lève : à côté de la paillasse, sans couverture ni « Z ».
    function getUpOutside() {
      // (un couchage de l'étage : il se lève en bas de l'escalier, ou sur sa case s'il y est resté)
      const L = couche && couche.lit;
      if (L && L.via) { const v = litVers(L); x = v.x; y = v.y - 4; }
      couche = null;
      s.setAngle(0);
      if (drapDehors) drapDehors.setVisible(false);
      stepZ(0, 0, -1);
      y += 4;
      idleAge = 0;
    }

    /* ---------- assis sur une chaise, un banc (un appui sur le siège : js/carte/ferme/sieges.js) ---------- */

    // assis = { x, y (ses pieds, assis), face, flip, depth, pied: { x, y } (la case libre d'où il s'assoit) } :
    // il y reste (sans flâner) jusqu'à ce qu'on le dirige, qu'on l'envoie ailleurs, ou qu'il aille dormir ;
    // `mange` : à table, le repas servi (la fourchette à la bouche).
    let assis = null, mange = false;
    function asseoir(place) {
      if (passe || !place || !place.pied) return false;
      if (assis) leverSiege();
      if (job && (job.idle || job.walk || job.joueur)) job = null;
      const w = walkTo(place.pied.x, place.pied.y, { far: true });
      w.joueur = true;
      jobs = [w, once(() => { assis = place; idleAge = 0; })].concat(jobs.filter((j) => !j.idle && !j.joueur));
      idleAge = 0;
      return true;
    }
    // Il se lève : debout sur la case d'où il s'était assis.
    function leverSiege() {
      if (!assis) return;
      x = assis.pied.x; y = assis.pied.y;
      assis = null; mange = false; idleAge = 0;
    }
    function resteAssis() {
      const autre = (job && !job.idle) || jobs.some((j) => !j.idle);
      if (steer || autre || ctx.coucher || ctx.dort || home || !shown) { leverSiege(); return false; }
      if (job && job.idle) job = null;
      jobs = [];
      x = assis.x; y = assis.y; face = assis.face; flip = assis.flip;
      const n = mange ? Math.floor(performance.now() / 700) % 2 : 0;
      draw(F[`assis_${face}_${n}`] !== undefined ? `assis_${face}_${n}` : `idle_${face}_0`);
      s.setDepth(assis.depth);
      return true;
    }

    /* ---------- par image ---------- */

    // (son visage, js/carte/visages.js : après chaque image, quelle que soit la branche de pas())
    function update(delta) {
      pas(delta);
      if (global.CarteVisages) global.CarteVisages.suivre(scene, s);
    }
    function pas(delta) {
      const dt = Math.min(delta, 50) / 1000;
      // (au galop, en avançant : le temps compte ; la page le reçoit chaque seconde environ, hors de l'image)
      if (ctx.galop && avance && enSelle()) {
        galopMs += dt * 1000;
        if (galopMs >= 1000 && o.galop) { const ms = galopMs; galopMs = 0; setTimeout(() => o.galop(ms), 0); }
      }
      avance = false;
      // (rentré, caché, descendu : plus de cheval sous lui ; draw le repose s'il avance)
      if (!enSelle() || !s.visible || !ROULE.test(drawn)) cacheSelles();
      // Retenues trop longues (onglet caché, chemin bloqué) : la case se montre.
      if (holds.size) {
        const now = performance.now();
        let changed = false;
        // (une case où il va faire le geste reste retenue tant que ce geste est dans sa file ; oublié, elle se montre)
        const prevues = new Set();
        for (const j of job ? [job, ...jobs] : jobs) for (const c of j.cases || []) prevues.add(c);
        for (const [c, h] of holds) {
          const age = now - h.t0;
          if (h.villageois ? age > HOLD_VILLAGEOIS_MS : h.prevu ? !prevues.has(c) || age > HOLD_PREVU_MS : age > HOLD_MS) { holds.delete(c); changed = true; }
        }
        if (changed && o.resync) o.resync();
      }
      if (shown && !s.visible) s.setVisible(true);
      if (fade) {
        alpha = Math.max(0, Math.min(1, alpha + (fade * dt) / FADE_S));
        if (alpha >= 1 && fade > 0) fade = 0;
        if (alpha <= 0 && fade < 0) { fade = 0; shown = false; s.setVisible(false); }
      }
      if (couche) {
        if (ctx.coucher || ctx.dort) { sleepOutside(dt); return; }
        getUpOutside();
      }
      if (assis && resteAssis()) return;
      if (steer && (ctx.coucher || ctx.dort)) steerTo(null);
      // (fiche 30 : le doigt levé, il finit son pas en freinant)
      if (elan && !steer) {
        const C = K.CORPS || { arret: 0 };
        elan.v -= C.arret ? dt / C.arret : 1;
        if (elan.v <= 0) { elan = null; pousse = 0; } else { const d = pasDuCorps(elan.x, elan.y, SPEED * vitesse() * dt * elan.v); steerWalked += d; draw(`marche_${face}_${K.imageMarche(steerWalked, 'fermier', imagesMarche)}`); return; }
      }
      if (steer && (!job || job.idle || job.walk)) {
        // une marche vers un tas reprendra au relâchement ; double appui : oublié
        if (job && !job.idle && !job.joueur && !job.geste) jobs.unshift(job);
        job = null;
        jobs = jobs.filter((j) => !j.idle && !j.joueur && !j.geste);
        stepSteer(dt);
        return;
      }
      if (!job && jobs.length) { job = jobs.shift(); job.start(); }
      if (job) {
        if (job.step(dt)) job = null;
        return;
      }
      if (!shown) { schedule(); return; }
      idleAge += dt;
      draw(`idle_${face}_${Math.floor(idleAge / BREATH_S) % 2}`);
      if (idleAge >= idleLen || ctx.dort) schedule();
    }

    return {
      filter,
      update,
      // Le couchage où il est couché (dehors : une paillasse, un lit, à l'étage peut-être), ou null.
      lit: () => (couche ? couche.lit : null),
      info: () => ({ x: Math.round(x), y: Math.round(y), face, shown, home, ou: where, couche: !!couche, jobs: jobs.length + (job ? 1 : 0), dirige: !!steer, retenues: [...holds.keys()], aRamasser: [...pilesNow.keys()], prevus: [...claimed] }),
      // Le joueur a appuyé sur la bulle d'un tas : il va le chercher tout de suite.
      fetch: (id) => fetch(id, true),
      goTo,
      // Au doigt : il marche dans la direction { x, y } ; null : il s'arrête.
      steer: steerTo,
      // Il arrive d'une autre carte, en (x, y) (sorti d'une porte : arrive(x, y, porte) ; en (x, y) même,
      // sans case libre autour : arrive(x, y, null, true)).
      arrive,
      // Il entre par une porte (la mine) : entre(devant, porte, done).
      entre,
      // Il est en train de passer une porte.
      passe: () => passe,
      // Un chemin par les cases libres, de (x0, y0) à (x1, y1) : [{ x, y }…] ou null (pour
      // les autres membres de la famille, js/famille-ferme.js).
      // `info` (facultatif) : sans chemin, info.impossible (le but hors d'atteinte, voir findPath).
      path: (x0, y0, x1, y1, info) => findPath(x0, y0, x1, y1, info),
      // La ligne droite de (x0, y0) à (x1, y1) ne touche-t-elle que des cases libres (voir lineFree) ?
      ligneLibre: (x0, y0, x1, y1) => { if (!blocked) buildGrid(); return lineFree(x0, y0, x1, y1); },
      // Le point libre le plus proche de (x, y) (6 cases au plus), ou null.
      librePres: (px, py) => nearestFree(px, py),
      // Où se tenir pour prendre ce qui attend au Poulailler ou à l'Étable ({ x, y }, ou null).
      lieu: (l) => (l === 'poulailler' ? coopSpot() : l === 'etable' ? barnSpot() : String(l).startsWith('ruche:') && o.cle ? o.cle(l) : null),
      // « Dormir » : il rentre dans la maison (done : il est dedans).
      goHome,
      // La hache : couper l'arbre dont le pied est en `foot` ({ x, y }).
      chop,
      // La pioche : casser le rocher dont le pied est en `foot`, de demi-largeur `half`.
      mine,
      // La faux : faucher la touffe d'herbe haute dont le pied est en `foot`.
      scythe,
      // Le geste dont le coup appelle `onHit` est-il encore à faire (en cours ou en attente) ?
      attend,
      // Le coup fort : la charge (il tremble), un geste sur place, le tournoiement de la faux.
      charge,
      actHere,
      spin,
      // Sa vue et son sens (pour tenir l'outil prêt pendant la charge).
      regard: () => ({ face, flip }),
      // Assis sur un siège (asseoir(place) : il y va et s'y assoit ; lever() ; assis() : sa place, ou null ;
      // aTable(oui) : il mange, le repas servi).
      asseoir,
      lever: leverSiege,
      assis: () => assis,
      aTable: (oui) => { mange = !!oui; },
      // Se tourner (arrêté) : vers le bas, le haut ou de côté (flip : vers la gauche) ; une rencontre sur la
      // carte (js/carte/ferme/rencontre.js : il regarde qui lui parle).
      tourne: (f, fl) => {
        if (!(f === 'bas' || f === 'haut' || f === 'cote') || (face === f && flip === !!fl)) return;
        face = f; flip = !!fl;
        if (shown && !home && !job && !jobs.length && !steer) draw(`idle_${face}_0`);
      },
      // À la main : prendre ce qui est au sol en `foot` (la ferme générée).
      gather,
      // Semer sur la terre `c` (la file des gestes, semis.js).
      semer,
      recolter,
      // (un villageois aux champs a fait son geste sur la case c : elle montre son nouveau dessin)
      relacher: (c) => release(c),
      retenue: (c) => !!(holds.get(c) && holds.get(c).villageois),
      // La botteleuse : jeter ses fibres dans l'entonnoir, depuis `spot`.
      jeter,
      // Le puits : y aller et remplir l'arrosoir, depuis `spot` (fiche 17).
      puiser,
      // La canne à pêche : pêcher depuis `spot`, et où est le bout de la canne.
      fish,
      rodTip,
      // Peut-il se tenir en (x, y) (ses pieds) ?
      standable: (px, py) => { if (!blocked) buildGrid(); return freeAt(px, py); },
      // Le sol a changé (un rocher cassé) : la grille des cases libres est refaite.
      regrid() { buildGrid(); },
      // Double appui sur le Poulailler ou l'Étable : il va y ramasser (false : rien à prendre).
      collect,
      // Où il est (pour la bulle « +x ») : ses pieds, ou null s'il n'est pas sur la carte.
      // Le même objet tant qu'il n'a pas bougé (demandé plusieurs fois par image) ; un nouveau
      // dès qu'il bouge : celui qu'un appelant a gardé ne change jamais sous lui.
      pos: () => {
        if (!shown || home) return null;
        if (!lastPos || lastPos.x !== x || lastPos.y !== y) lastPos = { x, y };
        return lastPos;
      },
      // E-4 : ce que voient les autres joueurs d'un monde en ligne : ses pieds, sa hauteur (à l'étage), le nom
      // de son image (sans le cheval), son sens ; null s'il n'est pas sur la carte.
      vu: () => (!shown || home ? null : { x, y, h: lift(), img: drawn, flip }),
      // F20 : il mange (bras en l'air) ; son image, pour la surbrillance de la fin (eclats.js).
      manger,
      image: () => (!shown || home ? null : s),
      destroy() { s.destroy(); for (const k in selles) if (selles[k]) selles[k].destroy(); if (drapDehors) drapDehors.destroy(); zs.forEach((z) => z.destroy()); holds.clear(); },
      // Autre planche (le personnage du joueur a changé) : mêmes cases, dans le même ordre. echelle : sa
      // taille d'affichage (1 ; une planche plus fine, le personnage en essai du mode test, plus petite). noms : ses
      // cases, si elle en a d'autres (le personnage en essai : 8 images de marche par vue).
      setSheet(key, echelle = 1, noms = null) {
        o.sheet = key;
        nommer(noms || o.frames);
        s.setTexture(key, s.frame ? s.frame.name : 0);
        s.setScale(echelle);
      },
    };
  }

  global.Fermier = { attach, zzz };
})(window);
