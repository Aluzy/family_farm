/* ---------- La lunette astronomique : le ciel vu dans la lunette (docs/jeu.md « la lunette ») ----------
   Un appui sur la lunette posée dehors (BLOCS_CARTE.fenetres, js/carte/ferme/config.js ; STAGE_WINDOWS.lunette,
   js/ui/stage-windows.js ; le dessin : scripts/batiments/lunette.py) ouvre le ciel, le champ large (la maquette B) :
   - le rond de la lunette, un réticule fin ; dedans, le ciel de la nuit : les étoiles (toujours les mêmes, de la
     graine de la ferme), qui tournent lentement avec l'heure ; les trois constellations de l'île (la Faux, le Moulin,
     la Graine), leurs traits et leurs noms ; la lune, dans sa phase du jour (js/engine/lune.js), qui traverse le
     champ de 18 h à 6 h ;
   - le jour, le ciel est trop clair ; sous la pluie, les nuages le cachent ; la nouvelle lune ne se voit pas.
   Le ciel est dessiné en petits pixels (CIEL × CIEL), agrandi sans lissage, une image par heure (gardée). */

import { DATA } from '../engine/catalog.js';
import { hourOfDay, nightActive } from '../engine/clock.js';
import { ageLune, moonPhase } from '../engine/lune.js';
import { pleut } from '../engine/meteo.js';
import { farmSeed } from '../engine/terrain.js';
import { state } from './store.js';

const CIEL = 128; // le ciel en pixels d'art
const ZOOM = 3; // agrandi ×3 (384 px)
const SOIR = 19; // de SOIR h à MATIN h, on voit le ciel
const MATIN = 6;
// Les constellations de l'île : leurs étoiles (x, y dans le champ, 0 à 1, à 21 h) et leurs traits (paires d'étoiles).
const CONSTELLATIONS = [
  {
    nom: 'la Faux',
    dit: 'sa lame courbe annonce les moissons',
    etoiles: [
      [0.18, 0.3],
      [0.26, 0.22],
      [0.36, 0.2],
      [0.45, 0.24],
      [0.4, 0.34],
      [0.33, 0.46],
      [0.27, 0.58],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    nom: 'le Moulin',
    dit: "ses quatre ailes tournent autour de l'étoile du meunier",
    etoiles: [
      [0.68, 0.36],
      [0.6, 0.27],
      [0.77, 0.28],
      [0.76, 0.45],
      [0.59, 0.45],
      [0.68, 0.53],
    ],
    traits: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
    ],
  },
  {
    nom: 'la Graine',
    dit: "une goutte d'étoiles qui germe vers le haut",
    etoiles: [
      [0.5, 0.78],
      [0.44, 0.7],
      [0.48, 0.62],
      [0.55, 0.64],
      [0.57, 0.72],
      [0.52, 0.55],
    ],
    traits: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [2, 5],
    ],
  },
];

let images = new Map(); // clé (graine, jour, heure, pluie) → data URL

function hasard(graine) {
  let s = graine >>> 0 || 1;
  return () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
}

// Le ciel est-il visible (le soir, la nuit) ?
export function cielVisible(s = state) {
  const h = hourOfDay(s);
  return nightActive(s) || h >= SOIR || h < MATIN;
}

const CROIX = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

// Un pinceau sur les pixels P (CIEL × CIEL) : met(x, y, r, v, b, a) mêle la couleur avec l'opacité a (0 à 255).
function pinceau(P) {
  return (fx, fy, r, v, b, a = 255) => {
    const x = Math.round(fx);
    const y = Math.round(fy);
    if (x < 0 || y < 0 || x >= CIEL || y >= CIEL) return;
    const i = (y * CIEL + x) * 4;
    const k = a / 255;
    P[i] = P[i] * (1 - k) + r * k;
    P[i + 1] = P[i + 1] * (1 - k) + v * k;
    P[i + 2] = P[i + 2] * (1 - k) + b * k;
    P[i + 3] = 255;
  };
}

// Le ciel tourne autour d'un pôle au-dessus du champ, un peu chaque heure (rien à 21 h).
function rotation(heure) {
  const ang = (((((heure + 12) % 24) - 9) * 15 * Math.PI) / 180) * 0.35; // de -2 h (19 h) à +9 h (6 h)
  const px = CIEL * 0.5;
  const py = -CIEL * 0.6;
  return (x, y) => {
    const dx = x - px;
    const dy = y - py;
    return [px + dx * Math.cos(ang) - dy * Math.sin(ang), py + dx * Math.sin(ang) + dy * Math.cos(ang)];
  };
}

// Le fond : le bleu de la nuit, plus clair vers le bas (l'horizon), une traînée laiteuse en biais.
function fond(met) {
  for (let y = 0; y < CIEL; y++) {
    for (let x = 0; x < CIEL; x++) {
      const v = y / CIEL;
      const voie = Math.exp(-(((x - y * 0.8 - 20) / 18) ** 2));
      met(x, y, 8 + 14 * v + 10 * voie, 12 + 18 * v + 10 * voie, 34 + 26 * v + 14 * voie);
    }
  }
}

// Les étoiles : 260, toujours les mêmes (la graine de la ferme) ; quelques-unes plus grosses, teintées.
function etoiles(met, tourne) {
  const rnd = hasard(farmSeed(state) * 7 + 11);
  for (let i = 0; i < 260; i++) {
    const [x, y] = tourne(rnd() * CIEL * 1.6 - CIEL * 0.3, rnd() * CIEL * 1.2 - CIEL * 0.1);
    const e = rnd();
    const t = rnd();
    const coul = t < 0.15 ? [255, 214, 170] : t < 0.3 ? [180, 210, 255] : [236, 240, 255];
    met(x, y, ...coul, 90 + 160 * e);
    if (e > 0.94) for (const [dx, dy] of CROIX) met(x + dx, y + dy, ...coul, 90);
  }
}

// Les constellations : leurs traits pâles en pointillé, puis leurs étoiles brillantes (une croix).
function constellations(met, tourne) {
  for (const C of CONSTELLATIONS) {
    const E = C.etoiles.map(([x, y]) => tourne(x * CIEL, y * CIEL));
    for (const [a, b] of C.traits) {
      const n = Math.ceil(Math.hypot(E[b][0] - E[a][0], E[b][1] - E[a][1]));
      for (let k = 3; k < n - 1; k += 2) {
        met(E[a][0] + ((E[b][0] - E[a][0]) * k) / n, E[a][1] + ((E[b][1] - E[a][1]) * k) / n, 150, 180, 240, 110);
      }
    }
    for (const [x, y] of E) {
      met(x, y, 255, 252, 236);
      for (const [dx, dy] of CROIX) met(x + dx, y + dy, 210, 224, 255, 150);
    }
  }
}

// Un pixel de la lune (x, y depuis son centre, rayon R) : éclairé selon son âge, des mers plus sombres.
function pixelLune(x, y, R, age) {
  const d = Math.hypot(x, y) / R;
  const nx = x / R;
  const lim = Math.sqrt(Math.max(0, 1 - (y / R) ** 2));
  const cosA = Math.cos(2 * Math.PI * age);
  const eclaire = age < 0.5 ? nx > cosA * lim : nx < -cosA * lim;
  if (!eclaire) return [34, 38, 62, 200];
  const mer = Math.sin(x * 0.9 + y * 0.4) + Math.sin(x * 0.3 - y * 1.1) + Math.cos((x + 3) * 0.066 * (y - 2)) > 1.3;
  const l = 1 - 0.25 * d * d - (mer ? 0.18 : 0);
  return [236 * l + 14, 232 * l + 10, 210 * l, 255];
}

// La lune : de l'est (18 h) à l'ouest (6 h), haute vers minuit, un halo autour ; la nouvelle lune ne se voit pas.
function laLune(met, heure) {
  const age = ageLune(state.day);
  const u = ((heure - 18 + 24) % 24) / 12;
  if (u > 1 || Math.min(age, 1 - age) <= 0.06) return;
  const mx = CIEL * (0.1 + 0.8 * u);
  const my = CIEL * (0.62 - 0.34 * Math.sin(u * Math.PI));
  const R = 13;
  const halo = 1 - Math.abs(age - 0.5) * 1.6;
  for (let y = -R - 6; y <= R + 6; y++) {
    for (let x = -R - 6; x <= R + 6; x++) {
      const d = Math.hypot(x, y) / R;
      if (d <= 1) met(mx + x, my + y, ...pixelLune(x, y, R, age));
      else if (d < 1.45) met(mx + x, my + y, 220, 226, 255, ((40 * (1.45 - d)) / 0.45) * halo);
    }
  }
}

// La pluie : les nuages couvrent le ciel.
function nuages(met, heure) {
  const r2 = hasard(heure * 31 + 7);
  for (let i = 0; i < 70; i++) {
    const cx = r2() * CIEL;
    const cy = r2() * CIEL;
    const rx = 14 + r2() * 26;
    const ry = 6 + r2() * 9;
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 < 1) met(cx + x, cy + y, 58, 62, 78, 70);
    }
  }
}

// Le rond de la lunette : rien hors du champ, le bord assombri, le réticule fin en pointillé.
function rond(met, P) {
  const m = CIEL / 2;
  for (let y = 0; y < CIEL; y++) {
    for (let x = 0; x < CIEL; x++) {
      const d = Math.hypot(x + 0.5 - m, y + 0.5 - m) / m;
      if (d > 1) P[(y * CIEL + x) * 4 + 3] = 0;
      else if (d > 0.9) met(x, y, 0, 0, 6, 255 * Math.min(1, (d - 0.9) / 0.1) * 0.85);
      else if ((x === m || y === m) && d < 0.88 && (x + y) % 2 === 0) met(x, y, 200, 230, 210, 60);
    }
  }
}

function dessiner(heure, pluie) {
  const c = document.createElement('canvas');
  c.width = c.height = CIEL;
  const g = c.getContext('2d');
  const img = g.createImageData(CIEL, CIEL);
  const met = pinceau(img.data);
  const tourne = rotation(heure);
  fond(met);
  etoiles(met, tourne);
  constellations(met, tourne);
  laLune(met, heure);
  if (pluie) nuages(met, heure);
  rond(met, img.data);
  g.putImageData(img, 0, 0);
  const grand = document.createElement('canvas');
  grand.width = grand.height = CIEL * ZOOM;
  const G = grand.getContext('2d');
  G.imageSmoothingEnabled = false;
  G.drawImage(c, 0, 0, CIEL * ZOOM, CIEL * ZOOM);
  // les noms des constellations, sous chacune
  G.font = '14px "Ferme Dialogue", sans-serif';
  G.fillStyle = 'rgba(200, 220, 255, 0.85)';
  const m = CIEL / 2;
  for (const C of pluie ? [] : CONSTELLATIONS) {
    const cx = C.etoiles.reduce((n, e) => n + e[0], 0) / C.etoiles.length;
    const cy = Math.max(...C.etoiles.map((e) => e[1]));
    const [x, y] = tourne(cx * CIEL, cy * CIEL);
    if (Math.hypot(x - m, y - m) < m * 0.82)
      G.fillText(C.nom, x * ZOOM - G.measureText(C.nom).width / 2, y * ZOOM + 22);
  }
  return grand.toDataURL();
}

// L'image du ciel de cette heure (gardée : on ne la redessine qu'en changeant d'heure).
function imageDuCiel() {
  const heure = Math.floor(hourOfDay(state));
  const pluie = pleut(state);
  const cle = `${farmSeed(state)}:${state.day}:${heure}:${pluie ? 1 : 0}`;
  if (!images.has(cle)) {
    if (images.size > 6) images = new Map();
    images.set(cle, dessiner(heure, pluie));
  }
  return images.get(cle);
}

// La phrase sous le ciel : la lune ce soir, les constellations.
function legende() {
  const p = moonPhase(state.day);
  const age = ageLune(state.day);
  const jours = Math.round(((0.5 - age + 1) % 1) * DATA.LUNE.PHASES.reduce((n, x) => n + x.jours, 0));
  const lune =
    p.id === 'nouvelle'
      ? `${p.icone} ${p.nom} : on ne la voit pas, les étoiles n'en brillent que mieux.`
      : p.id === 'pleine'
        ? `${p.icone} ${p.nom} : ses mers et ses cratères se voient bien.`
        : `${p.icone} ${p.nom} : la pleine lune dans ${jours} jour${jours > 1 ? 's' : ''}.`;
  const cons = CONSTELLATIONS.map(
    (c) => `<li><strong>${c.nom[0].toUpperCase() + c.nom.slice(1)}</strong> : ${c.dit}.</li>`,
  ).join('');
  return `<p class="lunette-lune">${lune}</p><ul class="lunette-constellations">${cons}</ul>`;
}

export function renderLunette() {
  if (!cielVisible()) {
    return (
      '<div class="lunette-vue"><div class="lunette-jour" aria-hidden="true"></div>' +
      '<p class="lunette-dit">Le ciel est trop clair : reviens le soir, à partir de 19 h, pour voir la lune et les étoiles.</p></div>'
    );
  }
  const pluie = pleut(state);
  return `<div class="lunette-vue"><img class="lunette-ciel" src="${imageDuCiel()}" width="${CIEL * ZOOM}" height="${CIEL * ZOOM}"
    alt="Le ciel de la nuit dans la lunette : la lune et les constellations de l'île">
    ${pluie ? '<p class="lunette-dit">Les nuages cachent le ciel ce soir : reviens quand la pluie aura cessé.</p>' : legende()}</div>`;
}
