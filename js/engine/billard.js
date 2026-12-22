/* ---------- Le billard : la table, les billes, la physique et les règles du 8 (docs/jeu.md « les jeux du salon ») ----------

   Un module pur (sans l'état du jeu) : js/engine/jeux.js y tient la partie du joueur.

   La table : le tapis fait TAPIS.L × TAPIS.H (en pixels d'art, ceux du dessin assets/ui/billard_table.png), l'origine
   au coin haut gauche du tapis ; le joueur casse depuis le bas. Les billes ont un rayon R. Six poches : les quatre coins
   et le milieu des grands côtés ; près d'une poche, la bande s'ouvre (les mâchoires) et une bille qui entre dans le
   rayon de la poche y tombe.

   Une bille = { n (0 : la blanche ; 1 à 7 : les pleines ; 8 : la noire ; 9 à 15 : les rayées), x, y, dans (empochée) }.
   Un coup = { angle (la direction où part la blanche, en radians : 0 vers la droite, π/2 vers le bas), force (0 à 1),
   blanche ({ x, y } : où le joueur pose la blanche quand il l'a en main) }.

   simuler(boules, coup) : la physique pas à pas (un frottement constant sur le tapis, des chocs élastiques entre billes
   de même masse, les bandes qui rendent une part de la vitesse) ; rend les billes à l'arrêt, les images de
   l'animation (60 par seconde) et ce qui s'est passé (la première bille touchée, les billes empochées, une bande
   touchée après le premier contact).

   regles(partie, resultat) : les règles du 8 (simplifiées : on n'annonce pas la poche) :
   - la casse : la table reste ouverte ; une bille empochée à la casse rend la main au même joueur ; la noire empochée à
     la casse est remise sur le point de la pyramide ;
   - table ouverte : la première bille empochée régulièrement (hors casse) donne son groupe au joueur (pleines ou
     rayées), l'autre groupe à son adversaire ;
   - une faute : la blanche empochée, aucune bille touchée, la première bille touchée n'est pas du groupe du joueur (ou
     la noire avant d'avoir fini son groupe), aucune bande ni bille empochée après le contact ; l'adversaire prend
     alors la blanche en main (il la pose où il veut) ;
   - on rejoue tant qu'on empoche une bille de son groupe sans faute ;
   - la noire : empochée après avoir fini son groupe et sans faute, la partie est gagnée ; empochée trop tôt ou avec une
     faute, elle est perdue.

   coupAdversaire(partie, qui, reglage, rng) : le coup d'un villageois : pour chaque bille de son groupe et chaque
   poche, la visée de la « bille fantôme » (là où doit être la blanche au contact), le chemin libre, l'angle de coupe ;
   il essaie les meilleurs à la physique, puis tremble selon son niveau (reglage.visee : l'écart de sa visée, en
   radians ; reglage.force : l'écart relatif de sa force).
   Les tests : tests/engine/billard.test.mjs. */

export const TAPIS = { L: 136, H: 200 };
export const R = 3.5;
const D2 = 4 * R * R; // (le contact : deux rayons)
const POCHES = [
  { x: 0, y: 0, r: 6 },
  { x: TAPIS.L, y: 0, r: 6 },
  { x: -2, y: TAPIS.H / 2, r: 5.2 },
  { x: TAPIS.L + 2, y: TAPIS.H / 2, r: 5.2 },
  { x: 0, y: TAPIS.H, r: 6 },
  { x: TAPIS.L, y: TAPIS.H, r: 6 },
];
export const POCHES_TABLE = POCHES.map((p) => ({ x: p.x, y: p.y }));
const MACHOIRE_COIN = 7; // (la bande s'ouvre à moins de 7 px d'un coin)
const MACHOIRE_MILIEU = 5.5; // (et à moins de 5,5 px du milieu des grands côtés)
const VMAX = 380; // la vitesse de la blanche au plus fort, en px par seconde
const VMIN = 18;
const FROTTEMENT = 95; // la décélération sur le tapis, en px par seconde²
const ARRET = 2;
const BANDE = 0.76; // la part de la vitesse rendue par une bande
const BANDE_LONG = 0.97; // (le long de la bande)
const CHOC = 0.95; // entre deux billes
const PAS = 1 / 240;
const IMAGE = 4; // une image tous les 4 pas : 60 images par seconde
const DUREE = 14; // au plus, en secondes

export const PIED = { x: TAPIS.L / 2, y: 50 }; // le point de la pyramide (la tête de la pyramide)
export const TETE = { x: TAPIS.L / 2, y: 155 }; // le point de la blanche à la casse
export const LIGNE_CASSE = 150; // à la casse, la blanche se pose sous cette ligne (la « cuisine »)

export const groupeDe = (n) => (n >= 1 && n <= 7 ? 'pleines' : n >= 9 && n <= 15 ? 'rayees' : null);
export const autreGroupe = (g) => (g === 'pleines' ? 'rayees' : 'pleines');

// La pyramide : la 1 en tête, la noire au milieu de la troisième rangée, une pleine et une rayée aux coins du fond ;
// les autres mêlées (rng). La blanche sur son point.
export function pyramide(rng = Math.random) {
  const reste = [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14];
  for (let i = reste.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [reste[i], reste[j]] = [reste[j], reste[i]];
  }
  const ordre = [];
  // (les places, rangée par rangée : 1 / 2 / 3 / 4 / 5 billes)
  const coins = [15, reste.shift()].sort(() => (rng() < 0.5 ? -1 : 1));
  if (groupeDe(coins[0]) === groupeDe(coins[1])) {
    const k = reste.findIndex((n) => groupeDe(n) !== groupeDe(coins[0]));
    [coins[1], reste[k]] = [reste[k], coins[1]];
  }
  let k = 0;
  const boules = [{ n: 0, x: TETE.x, y: TETE.y, dans: false }];
  const dx = 2 * R + 0.04,
    dy = Math.sqrt(3) * R + 0.04;
  for (let rangee = 0; rangee < 5; rangee++) {
    for (let i = 0; i <= rangee; i++) {
      let n;
      if (rangee === 0) n = 1;
      else if (rangee === 2 && i === 1) n = 8;
      else if (rangee === 4 && i === 0) n = coins[0];
      else if (rangee === 4 && i === 4) n = coins[1];
      else n = reste[k++];
      ordre.push(n);
      boules.push({ n, x: PIED.x + (i - rangee / 2) * dx, y: PIED.y - rangee * dy, dans: false });
    }
  }
  return boules.sort((a, b) => a.n - b.n);
}

const dansMachoire = (x, y, cote) => {
  if (cote === 'g' || cote === 'd')
    return y < MACHOIRE_COIN || y > TAPIS.H - MACHOIRE_COIN || Math.abs(y - TAPIS.H / 2) < MACHOIRE_MILIEU;
  return x < MACHOIRE_COIN || x > TAPIS.L - MACHOIRE_COIN;
};

// La blanche peut-elle se poser là ? (`zone` : 'cuisine' à la casse, sinon tout le tapis)
export function posePermise(boules, x, y, zone = 'partout') {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (x < R || x > TAPIS.L - R || y < R || y > TAPIS.H - R) return false;
  if (zone === 'cuisine' && y < LIGNE_CASSE) return false;
  return boules.every((b) => b.n === 0 || b.dans || (b.x - x) ** 2 + (b.y - y) ** 2 >= D2 * 1.02);
}

// La physique d'un coup. Rend { boules (à l'arrêt), images ([x0, y0, x1, y1…] par image, NaN pour une bille
// empochée), premier (la première bille touchée par la blanche, ou null), empochees (les numéros, dans l'ordre),
// bandeApres (une bille a touché une bande après le premier contact) }.
// Un pas de la physique : les billes avancent et ralentissent. Rend vrai si une bille bouge encore.
function avancer(b) {
  let bouge = false;
  for (const o of b) {
    if (o.dans || (o.vx === 0 && o.vy === 0)) continue;
    bouge = true;
    o.x += o.vx * PAS;
    o.y += o.vy * PAS;
    const s = Math.hypot(o.vx, o.vy);
    const s2 = s - FROTTEMENT * PAS;
    o.vx = s2 < ARRET ? 0 : (o.vx * s2) / s;
    o.vy = s2 < ARRET ? 0 : (o.vy * s2) / s;
  }
  return bouge;
}

// Les chocs entre deux billes (de même masse : elles échangent la vitesse le long de la ligne des centres).
function choc(p, q, res) {
  const dx = q.x - p.x,
    dy = q.y - p.y;
  const d2 = dx * dx + dy * dy;
  if (d2 >= D2 || d2 === 0) return;
  const d = Math.sqrt(d2);
  const nx = dx / d,
    ny = dy / d;
  const rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
  const recul = (2 * R - d) / 2;
  p.x -= nx * recul;
  p.y -= ny * recul;
  q.x += nx * recul;
  q.y += ny * recul;
  if (rel <= 0) return;
  if (res.premier === null && (p.n === 0 || q.n === 0)) res.premier = p.n === 0 ? q.n : p.n;
  const imp = (rel * (1 + CHOC)) / 2;
  p.vx -= imp * nx;
  p.vy -= imp * ny;
  q.vx += imp * nx;
  q.vy += imp * ny;
}

function chocs(b, res) {
  for (let i = 0; i < b.length; i++) {
    if (b[i].dans) continue;
    for (let j = i + 1; j < b.length; j++) if (!b[j].dans) choc(b[i], b[j], res);
  }
}

// Une bande sur un axe (`a` : 'x' ou 'y') : la bille revient, la bande lui prend une part de sa vitesse.
function rebond(o, a, haut) {
  const v = a === 'x' ? 'vx' : 'vy',
    w = a === 'x' ? 'vy' : 'vx';
  const lim = haut ? (a === 'x' ? TAPIS.L : TAPIS.H) - R : R;
  if (haut ? o[a] <= lim || o[v] <= 0 : o[a] >= lim || o[v] >= 0) return false;
  if (dansMachoire(o.x, o.y, a === 'x' ? 'g' : 'h')) return false;
  o[a] = 2 * lim - o[a];
  o[v] = -o[v] * BANDE;
  o[w] *= BANDE_LONG;
  return true;
}

// Les bandes et les poches.
function bords(b, res) {
  for (const o of b) {
    if (o.dans) continue;
    const bande = rebond(o, 'x', false) || rebond(o, 'x', true);
    const bande2 = rebond(o, 'y', false) || rebond(o, 'y', true);
    if ((bande || bande2) && res.premier !== null) res.bandeApres = true;
    const dehors = o.x < -R || o.x > TAPIS.L + R || o.y < -R || o.y > TAPIS.H + R;
    if (dehors || POCHES.some((p) => (o.x - p.x) ** 2 + (o.y - p.y) ** 2 < p.r * p.r)) {
      o.dans = true;
      o.vx = 0;
      o.vy = 0;
      if (o.n !== 0) res.empochees.push(o.n);
      else res.blanche = true;
    }
  }
}

// La physique d'un coup. Rend { boules (à l'arrêt), images ([x0, y0, x1, y1…] par image, NaN pour une bille
// empochée), premier (la première bille touchée par la blanche, ou null), empochees (les numéros, dans l'ordre),
// bandeApres (une bille a touché une bande après le premier contact), blanche (la blanche est tombée) }.
export function simuler(boules0, coup, { images: garder = true } = {}) {
  const b = boules0.map((o) => ({ n: o.n, x: o.x, y: o.y, vx: 0, vy: 0, dans: !!o.dans }));
  const blanche = b.find((o) => o.n === 0);
  const v = VMIN + (VMAX - VMIN) * Math.max(0, Math.min(1, Number(coup.force) || 0));
  blanche.vx = Math.cos(coup.angle) * v;
  blanche.vy = Math.sin(coup.angle) * v;
  const res = { premier: null, empochees: [], bandeApres: false, images: [] };
  const image = () =>
    res.images.push(b.flatMap((o) => (o.dans ? [NaN, NaN] : [Math.round(o.x * 10) / 10, Math.round(o.y * 10) / 10])));
  if (garder) image();
  const pas = Math.round(DUREE / PAS);
  for (let k = 0; k < pas && avancer(b); k++) {
    chocs(b, res);
    bords(b, res);
    if (garder && k % IMAGE === IMAGE - 1) image();
  }
  if (garder) image();
  res.boules = b.map((o) => ({ n: o.n, x: Math.round(o.x * 100) / 100, y: Math.round(o.y * 100) / 100, dans: o.dans }));
  return res;
}

// La noire remise sur le point de la pyramide (ou juste derrière, si la place est prise).
function replacerNoire(boules) {
  const noire = boules.find((o) => o.n === 8);
  for (let y = PIED.y; y > R; y -= 1) {
    if (boules.every((o) => o === noire || o.dans || (o.x - PIED.x) ** 2 + (o.y - y) ** 2 >= D2 * 1.02)) {
      Object.assign(noire, { x: PIED.x, y, dans: false });
      return;
    }
  }
  Object.assign(noire, { x: PIED.x, y: PIED.y + 3 * R, dans: false });
}

// Le groupe de `qui` ('a' : celui qui a cassé, 'b' : l'autre), ou null (table ouverte).
export const groupeJoueur = (partie, qui) => (partie.groupes ? partie.groupes[qui] : null);

// `qui` a-t-il fini son groupe (il doit alors viser la noire) ?
export function surNoire(partie, qui) {
  const g = groupeJoueur(partie, qui);
  return !!g && partie.boules.filter((o) => groupeDe(o.n) === g).every((o) => o.dans);
}

// Les billes que `qui` peut viser en premier.
export function cibles(partie, qui) {
  const sur = partie.boules.filter((o) => !o.dans && o.n !== 0);
  if (surNoire(partie, qui)) return sur.filter((o) => o.n === 8);
  const g = groupeJoueur(partie, qui);
  return sur.filter((o) => o.n !== 8 && (!g || groupeDe(o.n) === g));
}

/* Une partie de billard (le module pur ; jeux.js la garde dans state.jeux.billard) :
   { boules, tour ('a' ou 'b'), groupes (null, ou { a: 'pleines' | 'rayees', b: … }), enMain ('cuisine', 'partout' ou
   null : le joueur qui a la main pose la blanche), casse (le premier coup), fin (null, ou { gagnant, comment }),
   dernier (ce qui s'est passé au dernier coup : { qui, faute, empochees, message }) }. */
export function nouvellePartie(rng = Math.random) {
  return { boules: pyramide(rng), tour: 'a', groupes: null, enMain: 'cuisine', casse: true, fin: null, dernier: null };
}

const autre = (qui) => (qui === 'a' ? 'b' : 'a');

const FAUTES = {
  blanche: 'la blanche est tombée',
  rien: 'aucune bille touchée',
  groupe: 'la première bille touchée n’était pas la bonne',
  bande: 'aucune bande après le contact',
};

// Jouer le coup de celui dont c'est le tour : la physique, puis les règles. Rend { ok, resultat (simuler), partie (la
// nouvelle), message }.
export function jouerCoup(partie, coup, opts) {
  if (partie.fin) return { ok: false, message: 'La partie est finie.' };
  const boules = partie.boules.map((o) => ({ ...o }));
  const blanche = boules.find((o) => o.n === 0);
  if (partie.enMain) {
    const pose = coup.blanche || (blanche.dans ? TETE : blanche);
    if (!posePermise(boules, pose.x, pose.y, partie.enMain))
      return { ok: false, message: 'La blanche ne se pose pas là.' };
    Object.assign(blanche, { x: pose.x, y: pose.y, dans: false });
  } else if (blanche.dans) Object.assign(blanche, { x: TETE.x, y: TETE.y, dans: false });
  if (!Number.isFinite(coup.angle)) return { ok: false, message: 'Vise d’abord.' };
  const res = simuler(boules, coup, opts);
  return { ok: true, resultat: res, partie: regles({ ...partie, boules: boules.map((o) => ({ ...o })) }, res) };
}

// La faute du coup, s'il y en a une ('blanche', 'rien', 'groupe', 'bande'), ou null.
function fauteDe(avant, res) {
  const g = groupeJoueur(avant, avant.tour);
  const surN = surNoire(avant, avant.tour);
  if (res.blanche) return 'blanche';
  if (res.premier === null) return 'rien';
  const bonne = g ? (surN ? res.premier === 8 : groupeDe(res.premier) === g) : avant.casse || res.premier !== 8;
  if (!bonne) return 'groupe';
  if (!avant.casse && !res.bandeApres && !res.empochees.length) return 'bande';
  return null;
}

export function regles(avant, res) {
  const qui = avant.tour;
  const p = { ...avant, boules: res.boules, enMain: null, dernier: null };
  const surN = surNoire(avant, qui);
  const faute = fauteDe(avant, res);
  const noire = res.empochees.includes(8);
  const empochees = res.empochees.filter((n) => n !== 8);
  p.casse = false;
  if (noire && avant.casse) {
    replacerNoire(p.boules);
  } else if (noire) {
    const gagne = surN && !faute;
    p.fin = {
      gagnant: gagne ? qui : autre(qui),
      comment: gagne ? 'la noire empochée' : faute ? 'la noire empochée sur une faute' : 'la noire empochée trop tôt',
    };
    p.dernier = { qui, faute, empochees: res.empochees, message: p.fin.comment };
    return p;
  }
  // la table ouverte : la première bille empochée régulièrement donne les groupes
  if (!p.groupes && !avant.casse && !faute && empochees.length) {
    const gq = groupeDe(empochees[0]);
    p.groupes = { [qui]: gq, [autre(qui)]: autreGroupe(gq) };
  }
  const gq = groupeJoueur(p, qui);
  const bon = empochees.some((n) => !gq || groupeDe(n) === gq);
  if (faute) {
    p.tour = autre(qui);
    p.enMain = 'partout';
    const b = p.boules.find((o) => o.n === 0);
    if (res.blanche) Object.assign(b, { dans: true });
  } else if (!bon) p.tour = autre(qui);
  p.dernier = { qui, faute, empochees: res.empochees, message: faute ? `Faute : ${FAUTES[faute]}.` : '' };
  return p;
}

/* ---------- l'adversaire ---------- */

// La distance d'un point au segment [a, b], et où il tombe dessus (0 à 1).
function versSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
}

const libre = (boules, ax, ay, bx, by, sauf) =>
  boules.every((o) => o.dans || sauf.includes(o.n) || versSegment(o.x, o.y, ax, ay, bx, by).d >= 2 * R - 0.2);

// Les visées possibles depuis la blanche en (bx, by) : pour chaque bille cible et chaque poche, la bille fantôme.
function visees(partie, qui, bx, by) {
  const out = [];
  for (const c of cibles(partie, qui)) {
    for (const p of POCHES) {
      const px = Math.max(R, Math.min(TAPIS.L - R, p.x)),
        py = Math.max(R, Math.min(TAPIS.H - R, p.y));
      const lx = px - c.x,
        ly = py - c.y;
      const l = Math.hypot(lx, ly);
      if (l < 1) continue;
      const fx = c.x - (lx / l) * 2 * R,
        fy = c.y - (ly / l) * 2 * R;
      const vx = fx - bx,
        vy = fy - by;
      const v = Math.hypot(vx, vy);
      if (v < 1) continue;
      const cos = (vx * lx + vy * ly) / (v * l);
      if (cos < 0.25) continue;
      if (!libre(partie.boules, bx, by, fx, fy, [0, c.n])) continue;
      if (!libre(partie.boules, c.x, c.y, px, py, [0, c.n])) continue;
      const note = (cos * cos) / (1 + v / 160 + l / 140);
      const force = Math.min(1, 0.18 + (v + l / Math.max(0.35, cos)) / 420);
      out.push({ angle: Math.atan2(vy, vx), force, note, cible: c.n });
    }
  }
  return out.sort((a, b) => b.note - a.note);
}

const gauss = (rng) => {
  let s = 0;
  for (let i = 0; i < 4; i++) s += rng();
  return (s - 2) * 1.7;
};

// Où poser la blanche en main : derrière une bille bien placée, dans l'axe de sa poche.
function poseEnMain(partie, qui) {
  const zone = partie.enMain;
  let mieux = null;
  for (const c of cibles(partie, qui)) {
    for (const p of POCHES) {
      const lx = p.x - c.x,
        ly = p.y - c.y;
      const l = Math.hypot(lx, ly);
      for (const recul of [24, 36, 16, 50]) {
        const x = c.x - (lx / l) * (2 * R + recul),
          y = c.y - (ly / l) * (2 * R + recul);
        if (!posePermise(partie.boules, x, y, zone)) continue;
        if (!libre(partie.boules, x, y, c.x, c.y, [0, c.n]) || !libre(partie.boules, c.x, c.y, p.x, p.y, [0, c.n]))
          continue;
        const note = 1 / (1 + l / 140 + recul / 100);
        if (!mieux || note > mieux.note) mieux = { x, y, note };
      }
    }
  }
  if (mieux) return { x: Math.round(mieux.x * 10) / 10, y: Math.round(mieux.y * 10) / 10 };
  for (let y = zone === 'cuisine' ? TETE.y : TAPIS.H / 2; y < TAPIS.H - R; y += 4) {
    for (let x = TAPIS.L / 2; x < TAPIS.L - R; x += 5) if (posePermise(partie.boules, x, y, zone)) return { x, y };
  }
  return { ...TETE };
}

// Le coup d'un villageois (`qui` : 'a' ou 'b'). reglage = { visee, force, essais }.
export function coupAdversaire(partie, qui, reglage = {}, rng = Math.random) {
  const pose = partie.enMain ? poseEnMain(partie, qui) : null;
  const blanche = pose || partie.boules.find((o) => o.n === 0);
  const tremble = (c) => ({
    ...c,
    angle: c.angle + gauss(rng) * (reglage.visee || 0),
    force: Math.max(0.08, Math.min(1, c.force * (1 + gauss(rng) * (reglage.force || 0)))),
    ...(pose ? { blanche: pose } : {}),
  });
  if (partie.casse) {
    const tete = partie.boules.find((o) => o.n === 1 && !o.dans) || { x: PIED.x, y: PIED.y };
    return tremble({ angle: Math.atan2(tete.y - blanche.y, tete.x - blanche.x), force: 0.95 });
  }
  const choix = visees(partie, qui, blanche.x, blanche.y).slice(0, Math.max(1, reglage.essais || 1));
  if (choix.length) {
    // (chaque visée essayée à la physique, sans trembler : celle qui empoche sans faute et garde la main)
    let mieux = choix[0],
      note = -Infinity;
    for (const c of choix) {
      const r = jouerCoup(partie, pose ? { ...c, blanche: pose } : c, { images: false });
      if (!r.ok) continue;
      const q = r.partie;
      let n = c.note;
      if (q.fin) n += q.fin.gagnant === qui ? 10 : -10;
      else if (q.dernier.faute) n -= 3;
      else if (q.tour === qui) n += 2;
      if (n > note) {
        note = n;
        mieux = c;
      }
    }
    return tremble(mieux);
  }
  // rien d'empochable : toucher une de ses billes, doucement
  const cs = cibles(partie, qui);
  const vise = cs.find((c) => libre(partie.boules, blanche.x, blanche.y, c.x, c.y, [0, c.n])) || cs[0];
  if (!vise) return tremble({ angle: -Math.PI / 2, force: 0.4 });
  return tremble({ angle: Math.atan2(vise.y - blanche.y, vise.x - blanche.x), force: 0.42 });
}

// Le nombre de billes empochées par `qui` (celles de son groupe).
export function empocheesPar(partie, qui) {
  const g = groupeJoueur(partie, qui);
  return g ? partie.boules.filter((o) => o.dans && groupeDe(o.n) === g).length : 0;
}
