/* ---------- La guitare et le piano : leurs fenêtres (docs/jeu.md « les jeux du salon ») ----------
   Un appui sur une guitare posée ouvre la caisse (G2), sur le piano droit le piano mécanique (P2) (BLOCS_CARTE.fenetres,
   js/carte/ferme/config.js ; STAGE_WINDOWS.guitare et .piano, js/ui/stage-windows.js ; scripts/ui/fenetres.py).
   - La guitare : la table d'épicéa, la rosace, les six cordes (Do, Ré, Mi, Fa, Sol, La) ; on pince une corde en la
     touchant, ou du bouton de sa couleur sur le pickguard ; elle vibre et sonne.
   - Le piano : le rouleau de papier perforé entre ses cylindres de laiton, les bougeoirs, le clavier de deux octaves
     (Do4 à Do6) ; en jeu libre, chaque note jouée perce sa fente qui monte sur le rouleau (le piano enregistre).
   - Les morceaux : on en choisit un ; après un décompte, ses notes descendent (des pastilles sur les cordes, des
     fentes sur le rouleau) vers la ligne de frappe ; il faut les jouer à temps (js/engine/musique.js). Au bout : la
     réussite et les étoiles ; le meilleur score de chaque morceau est gardé (js/engine/jeux.js).
   Le son est fait sur place (Web Audio, par js/son.js : FermeSon.instrument) : une corde pincée (Karplus-Strong) pour
   la guitare, des harmoniques qui s'éteignent pour le piano. La musique de fond se tait pendant qu'on joue.
   Les gestes ne passent pas par le registre des actions (data-jeu et le canevas, comme l'échiquier, js/ui/echecs.js). */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { meilleurMorceau, noterMorceau } from '../engine/index.js';
import {
  CORDES,
  PIANO,
  bilan,
  ecoute,
  finie,
  frapper,
  frequence,
  morceauxDe,
  noire,
  passer,
} from '../engine/musique.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';

const M = () => (DATA.JEUX && DATA.JEUX.MUSIQUE) || {};
const NOMS_CORDES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La'];
// la guitare (scripts/ui/fenetres.py : GU_TABLE, GU_FRAPPE) : les cordes, la ligne de frappe, le chevalet
const GU = { L: 156, H: 210, frappe: 120, chevalet: 198, x: (i) => 48 + 12 * i };
// le piano (PI_TABLE, PI_X0, PI_LB, PI_ROULEAU, PI_CLAVIER, PI_HB)
const PI = { L: 156, H: 190, x0: 10, lb: 9, haut: 8, frappe: 126, clavier: 142, hb: 40, hn: 24 };
const BLANCHES = [];
for (let m = PIANO.bas; m <= PIANO.haut; m++) if (!noire(m)) BLANCHES.push(m);

const IMG = {};
for (const n of ['guitare_table', 'guitare_notes', 'piano_table', 'piano_enfonce']) {
  if (typeof Image === 'undefined') break;
  IMG[n] = new Image();
  IMG[n].src = `assets/ui/${n}.png`;
}

// le jeu en cours : { instrument, liste (le choix des morceaux ouvert), ecoute, t0 (l'instant du temps 0, en ms),
// dernier (le bilan du dernier morceau fini) }
let jeu = null;
const vibre = [0, 0, 0, 0, 0, 0]; // l'instant où chaque corde a été pincée
const enfoncees = new Map(); // touche du piano → l'instant de l'appui
const eclats = []; // { voie, quand, jugement } : les notes réussies, un éclat sur la ligne de frappe
let fentes = []; // le jeu libre du piano : { midi, quand } (les fentes percées qui montent)
let boucle = 0;

/* ---------- le son ---------- */

const tampons = new Map();

// Une corde pincée (Karplus-Strong : un bruit qui tourne dans une boucle de la longueur de la note, adouci à chaque
// tour).
function corde(ctx, f) {
  const sr = ctx.sampleRate;
  const n = Math.floor(sr * 1.8);
  const buf = ctx.createBuffer(1, n, sr);
  const d = buf.getChannelData(0);
  const p = Math.max(2, Math.round(sr / f));
  const anneau = new Float32Array(p);
  let prec = 0;
  for (let i = 0; i < p; i++) {
    prec = prec * 0.5 + (Math.random() * 2 - 1) * 0.5;
    anneau[i] = prec;
  }
  let k = 0;
  for (let i = 0; i < n; i++) {
    const a = anneau[k],
      b = anneau[(k + 1) % p];
    d[i] = a * 0.7;
    anneau[k] = ((a + b) / 2) * 0.997;
    k = (k + 1) % p;
  }
  return buf;
}

// Une note de piano : quelques harmoniques qui s'éteignent (les aiguës plus vite), une attaque brève.
function marteau(ctx, f) {
  const sr = ctx.sampleRate;
  const n = Math.floor(sr * 2.4);
  const buf = ctx.createBuffer(1, n, sr);
  const d = buf.getChannelData(0);
  const H = [1, 0.45, 0.22, 0.12, 0.06];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let v = 0;
    for (let h = 0; h < H.length; h++)
      v += H[h] * Math.sin(2 * Math.PI * f * (h + 1) * t) * Math.exp(-t * (1.1 + h * 0.9));
    d[i] = v * 0.32 * Math.min(1, t / 0.004);
  }
  return buf;
}

function sonner(instrument, midi) {
  const S =
    typeof window !== 'undefined' && window.FermeSon && window.FermeSon.instrument && window.FermeSon.instrument();
  if (!S) return;
  const cle = `${instrument}:${midi}`;
  if (!tampons.has(cle)) tampons.set(cle, (instrument === 'guitare' ? corde : marteau)(S.ctx, frequence(midi)));
  const src = S.ctx.createBufferSource();
  src.buffer = tampons.get(cle);
  const g = S.ctx.createGain();
  g.gain.value = 0.7;
  src.connect(g).connect(S.sortie);
  src.start();
}

const sourdine = (oui) => {
  if (typeof window !== 'undefined' && window.FermeSon && window.FermeSon.sourdine) window.FermeSon.sourdine(oui);
};

/* ---------- jouer une note ---------- */

const tempsMorceau = () => (jeu && jeu.ecoute ? (performance.now() - jeu.t0) / 1000 : 0);

// La voie `voie` est jouée (une corde, 0 à 5 ; une touche du piano : sa note).
function jouerVoie(voie) {
  if (!jeu) return;
  const midi = jeu.instrument === 'guitare' ? CORDES[voie] : voie;
  sonner(jeu.instrument, midi);
  const maintenant = performance.now();
  if (jeu.instrument === 'guitare') vibre[voie] = maintenant;
  else enfoncees.set(voie, maintenant);
  if (jeu.ecoute) {
    const r = frapper(jeu.ecoute, voie, tempsMorceau());
    if (r) eclats.push({ voie, quand: maintenant, jugement: r.jugement });
  } else if (jeu.instrument === 'piano') {
    fentes.push({ midi, quand: maintenant });
    if (fentes.length > 80) fentes = fentes.slice(-80);
  }
}

/* ---------- le dessin ---------- */

// Une corde (les trois graves filées de bronze, plus épaisses) ; pincée, elle vibre.
function dessinerCorde(ctx, i, maintenant) {
  const amp = 1.6 * Math.exp(-(maintenant - vibre[i]) / 260);
  const ep = i < 3 ? 2 : 1;
  for (let y = 0; y < GU.chevalet; y++) {
    const dx =
      amp > 0.15 ? Math.round(amp * Math.sin(y * 0.7 + maintenant * 0.09) * Math.sin((y / GU.chevalet) * Math.PI)) : 0;
    const x = GU.x(i) + dx;
    ctx.fillStyle = 'rgba(40,20,10,0.25)';
    ctx.fillRect(x + ep, y, 1, 1);
    ctx.fillStyle = i < 3 ? (y % 2 ? '#c89c50' : '#e2c07e') : '#e6e8ee';
    ctx.fillRect(x, y, 1, 1);
    if (ep > 1) {
      ctx.fillStyle = y % 2 ? '#8a6230' : '#a07a40';
      ctx.fillRect(x + 1, y, 1, 1);
    }
  }
}

function dessinerGuitare(ctx, t, maintenant) {
  if (IMG.guitare_table.complete) ctx.drawImage(IMG.guitare_table, 0, 0);
  const vitesse = GU.frappe / (M().AVANCE || 2.2);
  // les éclats des notes réussies, sur la ligne de frappe
  for (const e of eclats) {
    const age = (maintenant - e.quand) / 300;
    if (age > 1) continue;
    ctx.fillStyle = `rgba(255,250,220,${(1 - age) * (e.jugement === 'parfait' ? 0.75 : 0.45)})`;
    const r = 3 + age * 6;
    ctx.fillRect(Math.round(GU.x(e.voie) - r), Math.round(GU.frappe - r / 2), Math.round(2 * r + 1), Math.round(r));
  }
  for (let i = 0; i < 6; i++) dessinerCorde(ctx, i, maintenant);
  if (!jeu || !jeu.ecoute || !IMG.guitare_notes.complete) return;
  for (const n of jeu.ecoute.notes) {
    if (n.jugee === 'parfait' || n.jugee === 'bien') continue;
    const y = GU.frappe - (n.t - t) * vitesse;
    if (y < -8) break;
    if (y > GU.frappe + 24) continue;
    ctx.globalAlpha = n.jugee === 'rate' ? 0.35 : 1;
    ctx.drawImage(IMG.guitare_notes, n.voie * 9, 0, 9, 9, GU.x(n.voie) - 4, Math.round(y) - 4, 9, 9);
    ctx.globalAlpha = 1;
  }
}

// La place d'une touche du piano : { x, l (sa largeur), noire }.
function toucheDe(midi) {
  if (noire(midi)) {
    const i = BLANCHES.indexOf(midi - 1);
    return { x: PI.x0 + i * PI.lb + PI.lb - 3, l: 5, noire: true };
  }
  return { x: PI.x0 + BLANCHES.indexOf(midi) * PI.lb, l: PI.lb, noire: false };
}

function fente(ctx, midi, yBas, h) {
  const k = toucheDe(midi);
  const x = k.noire ? k.x + 1 : k.x + 2,
    l = k.noire ? 3 : 4;
  const y0 = Math.max(PI.haut, Math.round(yBas - h)),
    y1 = Math.min(PI.frappe, Math.round(yBas));
  if (y1 <= y0) return;
  ctx.fillStyle = '#2a0e08';
  ctx.fillRect(x, y0, l, y1 - y0);
  ctx.fillStyle = '#1a0604';
  ctx.fillRect(x, y0, l, 1);
  ctx.fillStyle = '#4a2014';
  ctx.fillRect(x, y0 + 1, 1, Math.max(0, y1 - y0 - 1));
}

function dessinerPiano(ctx, t, maintenant) {
  if (IMG.piano_table.complete) ctx.drawImage(IMG.piano_table, 0, 0);
  const vitesse = (PI.frappe - PI.haut) / (M().AVANCE || 2.2);
  if (jeu && jeu.ecoute) {
    for (const n of jeu.ecoute.notes) {
      if (n.jugee === 'parfait' || n.jugee === 'bien') continue;
      const y = PI.frappe - (n.t - t) * vitesse;
      if (y < PI.haut) break;
      ctx.globalAlpha = n.jugee === 'rate' ? 0.35 : 1;
      fente(ctx, n.midi, y, Math.max(3, n.d * vitesse - 2));
      ctx.globalAlpha = 1;
    }
  } else {
    for (const f of fentes) fente(ctx, f.midi, PI.frappe - ((maintenant - f.quand) / 1000) * vitesse, 5);
  }
  for (const e of eclats) {
    const age = (maintenant - e.quand) / 300;
    if (age > 1) continue;
    const k = toucheDe(e.voie);
    ctx.fillStyle = `rgba(255,220,140,${(1 - age) * 0.7})`;
    ctx.fillRect(k.x, PI.frappe - 4, k.l, 5);
  }
  // les touches enfoncées (dorées), les blanches puis les noires par-dessus
  if (!IMG.piano_enfonce.complete) return;
  const bas = [...enfoncees].filter(([, q]) => maintenant - q < 160).map(([m]) => m);
  for (const m of bas.filter((x) => !noire(x))) {
    const k = toucheDe(m);
    ctx.drawImage(IMG.piano_enfonce, k.x, PI.clavier, k.l, PI.hb + 4, k.x, PI.clavier, k.l, PI.hb + 4);
    for (const v of [m - 1, m + 1].filter((x) => noire(x) && x >= PIANO.bas && x <= PIANO.haut)) {
      const kn = toucheDe(v);
      ctx.drawImage(IMG.piano_table, kn.x, PI.clavier, kn.l, PI.hn + 3, kn.x, PI.clavier, kn.l, PI.hn + 3);
    }
  }
  for (const m of bas.filter((x) => noire(x))) {
    const k = toucheDe(m);
    ctx.drawImage(IMG.piano_enfonce, k.x, PI.clavier, k.l, PI.hn + 3, k.x, PI.clavier, k.l, PI.hn + 3);
  }
}

function finirMorceau() {
  const e = jeu.ecoute;
  const b = bilan(e);
  const record = noterMorceau(state, jeu.instrument, e.id, b);
  persistState();
  jeu.dernier = { ...b, nom: e.nom, record };
  jeu.ecoute = null;
  notify(`${e.nom} : réussite ${b.reussite} %, ${b.score} points${record ? ' (ton meilleur score !)' : ''}.`);
  refresh();
}

function dessiner(cv) {
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const maintenant = performance.now();
  const t = tempsMorceau();
  if (jeu && jeu.ecoute) {
    passer(jeu.ecoute, t);
    const score = document.querySelector('.musique-score');
    if (score) score.textContent = String(jeu.ecoute.score);
    const decompte = document.querySelector('.musique-decompte');
    if (decompte) decompte.textContent = t < 0 ? String(Math.ceil(-t)) : '';
    if (finie(jeu.ecoute) && t > jeu.ecoute.fin + 0.6) finirMorceau();
  }
  while (eclats.length && maintenant - eclats[0].quand > 400) eclats.shift();
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (cv.dataset.instrument === 'guitare') dessinerGuitare(ctx, t, maintenant);
  else dessinerPiano(ctx, t, maintenant);
}

// Le dessin suit tant que l'instrument est à l'écran ; la fenêtre fermée, la musique de fond revient.
function demarrer() {
  if (boucle || typeof requestAnimationFrame === 'undefined') return;
  const pas = () => {
    const cv = document.querySelector('.musique-canevas');
    if (!cv) {
      boucle = 0;
      jeu = null;
      fentes = [];
      sourdine(false);
      return;
    }
    dessiner(cv);
    boucle = requestAnimationFrame(pas);
  };
  boucle = requestAnimationFrame(pas);
}

/* ---------- la fenêtre ---------- */

const etoiles = (n) =>
  `<span class="jeu-etoiles" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 4">${'<i class="plein"></i>'.repeat(n)}${'<i></i>'.repeat(4 - n)}</span>`;

function listeHtml(instrument) {
  return `<div class="musique-liste">${morceauxDe(instrument)
    .map((m) => {
      const b = meilleurMorceau(state, instrument, m.id);
      return `<button type="button" class="musique-morceau" data-jeu="musique-morceau" data-id="${escapeHtml(m.id)}"><span class="nom">${escapeHtml(m.nom)}</span>${b ? `${etoiles(b.etoiles)}<span class="num">${b.score}</span>` : '<span class="muted">à jouer</span>'}</button>`;
    })
    .join('')}</div>`;
}

function piedHtml(instrument) {
  if (jeu.ecoute) {
    return `<p class="musique-etat">${escapeHtml(jeu.ecoute.nom)} · <span class="musique-decompte num"></span></p>
      <div class="row musique-actions"><button type="button" class="btn" data-jeu="musique-arreter">Arrêter</button></div>`;
  }
  const d = jeu.dernier;
  const bilanHtml = d
    ? `<p class="musique-etat">${escapeHtml(d.nom)} · réussite <span class="num">${d.reussite}</span> %${d.record ? ' · record !' : ''}</p><p class="musique-etoiles">${etoiles(d.etoiles)}</p>`
    : `<p class="musique-etat">Jeu libre : ${instrument === 'guitare' ? 'touche une corde, ou son bouton' : 'joue sur le clavier'}.</p>`;
  return `${jeu.liste ? listeHtml(instrument) : bilanHtml}
    <div class="row musique-actions">
      <button type="button" class="btn musique-libre${jeu.liste ? '' : ' actif'}" data-jeu="musique-libre">Jeu libre</button>
      <button type="button" class="btn musique-morceaux${jeu.liste ? ' actif' : ''}" data-jeu="musique-liste">Morceaux</button>
    </div>`;
}

function enTete() {
  const titre = jeu.ecoute ? escapeHtml(jeu.ecoute.nom) : jeu.liste ? 'Choisis un morceau' : 'Jeu libre';
  return `<div class="musique-plaque"><span>${titre}</span><span class="musique-score num">${jeu.ecoute ? jeu.ecoute.score : ''}</span></div>`;
}

function rendre(instrument) {
  if (!jeu || jeu.instrument !== instrument) jeu = { instrument, liste: false, ecoute: null, t0: 0, dernier: null };
  demarrer();
  sourdine(true);
  if (instrument === 'guitare') {
    const boutons = NOMS_CORDES.map(
      (n, i) =>
        `<button type="button" class="guitare-bouton" style="--k: ${i}" data-jeu="musique-corde" data-voie="${i}" aria-label="La corde ${n}"><span>${n}</span></button>`,
    ).join('');
    return `${enTete()}
      <div class="musique-instrument"><canvas class="musique-canevas" data-instrument="guitare" data-jeu="musique-table" width="${GU.L}" height="${GU.H}" role="img" aria-label="Les cordes de la guitare"></canvas></div>
      <div class="guitare-pickguard">${boutons}</div>
      ${piedHtml(instrument)}`;
  }
  return `${enTete()}
    <div class="musique-instrument"><canvas class="musique-canevas" data-instrument="piano" data-jeu="musique-table" width="${PI.L}" height="${PI.H}" role="img" aria-label="Le rouleau et le clavier du piano"></canvas></div>
    ${piedHtml(instrument)}`;
}

export const renderGuitare = () => rendre('guitare');
export const renderPiano = () => rendre('piano');

// La fenêtre s'ouvre : en jeu libre.
export function ouvrirInstrument(instrument) {
  jeu = { instrument, liste: false, ecoute: null, t0: 0, dernier: null };
  fentes = [];
}

/* ---------- le doigt ---------- */

function pointDe(e, cv) {
  const rect = cv.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * cv.width,
    y: ((e.clientY - rect.top) / rect.height) * cv.height,
  };
}

// La voie sous le doigt : la corde la plus proche (à 6 px près), la touche du clavier ; -1 sinon.
function voieSous(cv, q) {
  if (cv.dataset.instrument === 'guitare') {
    let mieux = -1;
    for (let i = 0; i < 6; i++)
      if (Math.abs(q.x - GU.x(i)) <= 6 && (mieux < 0 || Math.abs(q.x - GU.x(i)) < Math.abs(q.x - GU.x(mieux))))
        mieux = i;
    return mieux;
  }
  if (q.y < PI.clavier || q.y > PI.clavier + PI.hb + 4) return -1;
  if (q.y < PI.clavier + PI.hn) {
    for (let m = PIANO.bas; m <= PIANO.haut; m++) {
      if (!noire(m)) continue;
      const k = toucheDe(m);
      if (q.x >= k.x && q.x < k.x + k.l) return m;
    }
  }
  const i = Math.floor((q.x - PI.x0) / PI.lb);
  return i >= 0 && i < BLANCHES.length ? BLANCHES[i] : -1;
}

document.addEventListener('pointerdown', (e) => {
  if (!e.target || !e.target.closest) return;
  const bouton = e.target.closest('.guitare-bouton');
  if (bouton) {
    e.preventDefault();
    jouerVoie(Number(bouton.dataset.voie));
    return;
  }
  const cv = e.target.closest('.musique-canevas');
  if (!cv) return;
  e.preventDefault();
  const v = voieSous(cv, pointDe(e, cv));
  if (v >= 0) jouerVoie(v);
});

/* ---------- les boutons ---------- */

function commencerMorceau(el) {
  const e = ecoute(el.dataset.id, jeu.instrument);
  if (!e) return;
  jeu.ecoute = e;
  jeu.liste = false;
  jeu.dernier = null;
  jeu.t0 = performance.now() + (M().DEPART || 2) * 1000;
}

// (une Map, pas un objet : ce ne sont pas des actions du registre, scripts/check-actions.mjs)
const GESTES = new Map([
  ['musique-liste', () => jeu && !jeu.ecoute && (jeu.liste = true)],
  ['musique-libre', () => jeu && !jeu.ecoute && (jeu.liste = false)],
  ['musique-morceau', (el) => jeu && commencerMorceau(el)],
  [
    'musique-arreter',
    () => {
      if (jeu) jeu.ecoute = null;
    },
  ],
]);

document.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-jeu]') : null;
  const geste = el && GESTES.get(el.dataset.jeu);
  if (!geste) return;
  geste(el);
  refresh();
});
