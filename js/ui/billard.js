/* ---------- Le billard : la fenêtre du billard du café (docs/jeu.md « les jeux du salon ») ----------
   Un appui sur un billard posé (BLOCS_CARTE.fenetres, js/carte/ferme/config.js) ouvre le billard du café
   (STAGE_WINDOWS.billard, js/ui/stage-windows.js ; scripts/ui/fenetres.py « B2, le billard du café ») : l'ardoise du
   score à la craie (qui a quel groupe, les billes qui restent), la table vue de haut sous la lampe ; en dessous, qui
   joue, ses étoiles et ses points.
   Sans partie en cours : choisir son adversaire parmi les villageois. Le joueur casse. Pour jouer : toucher le tapis là
   où viser (la ligne de visée et la bille fantôme s'y dessinent), tirer en arrière (la queue recule : la force), lâcher.
   Un léger glissement de côté en tirant affine la visée. La blanche en main (à la casse, ou après une faute de
   l'adversaire) : la glisser où on veut avant de viser. Le villageois vise un moment, puis tire (BILLARD.ATTENTE).
   La physique et les règles : js/engine/billard.js ; la partie : js/engine/jeux.js.

   Les gestes du billard ne passent pas par le registre des actions (js/ui/actions.js) : ce sont les gestes d'un jeu
   (data-jeu, et le canevas), comme ceux de l'échiquier (js/ui/echecs.js). */

import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { trouverVillageois } from '../engine/villageois.js';
import {
  abandonnerBillard,
  adversairesBillard,
  commencerBillard,
  etoilesJeu,
  jouerBillard,
  jouerBillardAdversaire,
  partieBillard,
  pointsJeu,
  JOUEUR,
} from '../engine/index.js';
import {
  LIGNE_CASSE,
  R,
  TAPIS,
  TETE,
  cibles,
  empocheesPar,
  groupeDe,
  groupeJoueur,
  posePermise,
  surNoire,
} from '../engine/billard.js';
import { state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';

const BORD = 10; // le tapis commence à 10 px du bord du dessin de la table (scripts/ui/fenetres.py, BI_BANDE)
const LARGE = TAPIS.L + 2 * BORD,
  HAUT = TAPIS.H + 2 * BORD + 5;
const TIRE_MAX = 45; // en px du tapis : tirer la queue de 45 px, c'est la force entière
const AFFINE = 0.006; // la visée tourne de 0,006 radian par px glissé de côté
const IMG = {};
for (const n of ['table', 'boules', 'queue']) {
  if (typeof Image === 'undefined') break;
  IMG[n] = new Image();
  IMG[n].src = `assets/ui/billard_${n}.png`;
}

let visee = -Math.PI / 2; // l'angle de la visée du joueur (vers le haut, au départ)
let tire = null; // { x, y, angle } : le doigt posé (où il s'est posé, la visée d'alors)
let force = 0;
let placer = false; // le doigt glisse la blanche en main
let pose = null; // où le joueur a posé la blanche en main
let anim = null; // { images, debut, table } : le coup qui roule
let advise = null; // { table, coup } : le villageois vise (la table d'avant son coup)
let occupe = false; // le villageois va jouer
let boucle = 0;

const nomDe = (id) => {
  const v = trouverVillageois(state, id);
  return v ? v.prenom : 'Un villageois';
};
const etoiles = (n) =>
  `<span class="jeu-etoiles" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 4">${'<i class="plein"></i>'.repeat(n)}${'<i></i>'.repeat(4 - n)}</span>`;
const attente = () => (DATA.JEUX && DATA.JEUX.BILLARD && DATA.JEUX.BILLARD.ATTENTE) || 700;
const RESULTAT = { gagne: 'Tu as gagné', perdu: 'Tu as perdu', nulle: 'Partie nulle' };
const GROUPE = { pleines: 'les pleines', rayees: 'les rayées' };

// La table à montrer : celle du coup qui roule, celle d'avant le coup du villageois (il vise), ou celle de la partie.
function tableAffichee() {
  if (anim) return anim.table;
  if (advise) return advise.table;
  const p = partieBillard(state);
  return p ? p.table : null;
}

// Où est la blanche (la pose du joueur quand il l'a en main).
function blancheDe(t) {
  if (t.enMain && t.tour === 'a' && !anim && !advise) {
    const b = t.boules[0];
    if (!pose) pose = !b.dans && posePermise(t.boules, b.x, b.y, t.enMain) ? { x: b.x, y: b.y } : { ...TETE };
    return pose;
  }
  return t.boules[0];
}

/* ---------- l'ardoise et le texte ---------- */

function bouleHtml(n, dans) {
  return `<i class="billard-boule${dans ? ' dans' : ''}" style="--n: ${n}" role="img" aria-label="la ${n}${dans ? ', empochée' : ''}"></i>`;
}

function rangee(t, groupe) {
  return `<span class="billard-rangee">${t.boules
    .filter((o) => groupeDe(o.n) === groupe)
    .map((o) => bouleHtml(o.n, o.dans))
    .join('')}</span>`;
}

function ardoiseHtml(p, t) {
  const nom = escapeHtml(nomDe(p.adversaire));
  const ga = groupeJoueur(t, 'a'),
    gb = groupeJoueur(t, 'b');
  const lignes = ga
    ? `<div class="billard-rangees">${rangee(t, ga)}${rangee(t, gb)}</div>`
    : '<p class="billard-ouverte">Table ouverte</p>';
  return `<div class="billard-ardoise">
    <div class="billard-noms"><span>Toi</span><b class="billard-score num">${empocheesPar(t, 'a')} – ${empocheesPar(t, 'b')}</b><span>${nom}</span></div>
    ${lignes}</div>`;
}

function etatTexte(p, t) {
  const nom = escapeHtml(nomDe(p.adversaire));
  if (anim) return '…';
  if (advise || t.tour === 'b') return `${nom} vise…`;
  const d = t.dernier;
  const avant = d && d.qui === 'b' && d.faute ? `${d.message.replace('Faute', `Faute de ${nom}`)} ` : '';
  const g = groupeJoueur(t, 'a');
  const quoi = surNoire(t, 'a') ? ' Vise la noire !' : g ? ` Tu as ${GROUPE[g]}.` : '';
  if (t.casse) return 'À toi de casser : glisse la blanche sous la ligne, puis vise.';
  if (t.enMain) return `${avant}La blanche est à toi : glisse-la où tu veux, puis vise.${quoi}`;
  return `${avant}À toi de jouer.${quoi}`;
}

function finHtml() {
  const f = state.jeux && state.jeux.fin;
  if (!f || f.jeu !== 'billard') return '';
  const signe = f.gain > 0 ? `+${f.gain}` : `${f.gain}`;
  return `<p class="billard-fin"><strong>${RESULTAT[f.resultat]}</strong> contre ${escapeHtml(nomDe(f.adversaire))} (${escapeHtml(f.comment)}) · <span class="num">${signe}</span> points</p>`;
}

function choixAdversaire() {
  const liste = adversairesBillard(state);
  const lignes = liste.length
    ? liste
        .map(
          (a) =>
            `<button type="button" class="billard-adversaire" data-jeu="billard-commencer" data-id="${escapeHtml(a.id)}"><span class="nom">${escapeHtml(a.nom)}</span>${etoiles(a.etoiles)}<span class="num">${a.points}</span></button>`,
        )
        .join('')
    : '<p class="muted">Aucun villageois sur l’île pour l’instant : il faut un adversaire.</p>';
  return `<div class="billard-ardoise">${finHtml()}<p class="billard-consigne">Choisis ton adversaire</p><div class="billard-adversaires">${lignes}</div></div>
    <p class="billard-points">Tes points : <span class="num">${pointsJeu(state, JOUEUR, 'billard')}</span></p>`;
}

export function renderBillard() {
  const p = partieBillard(state) || (anim && anim.partie) || (advise && advise.partie);
  if (!p) return choixAdversaire();
  const t = tableAffichee();
  demarrer();
  const nom = escapeHtml(nomDe(p.adversaire));
  const aToi = t.tour === 'a' && !anim && !advise;
  return `${ardoiseHtml(p, t)}
    <div class="billard-table"><canvas class="billard-canevas" data-jeu="billard-table" width="${LARGE}" height="${HAUT}" role="img" aria-label="La table de billard"></canvas></div>
    <p class="billard-tour${aToi ? '' : ' attend'}" aria-live="polite">${etatTexte(p, t)}</p>
    ${aToi ? '<p class="billard-aide">Touche où viser, tire en arrière, lâche pour jouer.</p>' : ''}
    <p class="billard-qui">${nom} ${etoiles(etoilesJeu(state, p.adversaire, 'billard'))} <span class="num">${pointsJeu(state, p.adversaire, 'billard')}</span> points</p>
    <div class="row billard-actions"><button type="button" class="btn" data-jeu="billard-abandonner">Abandonner</button></div>`;
}

/* ---------- le dessin de la table ---------- */

// Où la blanche lancée à `angle` touche-t-elle d'abord : une bille (et laquelle), ou une bande.
function trajet(t, bx, by, angle) {
  const dx = Math.cos(angle),
    dy = Math.sin(angle);
  let best = Infinity,
    cible = null;
  for (const o of t.boules) {
    if (o.n === 0 || o.dans) continue;
    const fx = o.x - bx,
      fy = o.y - by;
    const proj = fx * dx + fy * dy;
    if (proj <= 0) continue;
    const perp2 = fx * fx + fy * fy - proj * proj;
    if (perp2 >= 4 * R * R) continue;
    const d = proj - Math.sqrt(4 * R * R - perp2);
    if (d < best) {
      best = d;
      cible = o;
    }
  }
  const murs = [
    dx > 0 ? (TAPIS.L - R - bx) / dx : dx < 0 ? (R - bx) / dx : Infinity,
    dy > 0 ? (TAPIS.H - R - by) / dy : dy < 0 ? (R - by) / dy : Infinity,
  ];
  const mur = Math.max(0, Math.min(...murs));
  if (mur < best) return { d: mur, cible: null };
  return { d: Math.max(0, best), cible };
}

function pointille(ctx, x0, y0, x1, y1, couleur, pas = 3) {
  const n = Math.hypot(x1 - x0, y1 - y0);
  ctx.fillStyle = couleur;
  for (let i = 0; i < n; i += pas) {
    ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
  }
}

function anneau(ctx, cx, cy, r, couleur) {
  ctx.fillStyle = couleur;
  for (let a = 0; a < 360; a += 14) {
    ctx.fillRect(
      Math.round(cx + r * Math.cos((a * Math.PI) / 180)),
      Math.round(cy + r * Math.sin((a * Math.PI) / 180)),
      1,
      1,
    );
  }
}

function dessinerBoule(ctx, n, x, y) {
  if (!IMG.boules || !IMG.boules.complete) return;
  ctx.drawImage(IMG.boules, n * 9, 0, 9, 9, Math.round(x) - 3 + BORD, Math.round(y) - 3 + BORD, 9, 9);
}

function dessinerQueue(ctx, bx, by, angle, recul) {
  if (!IMG.queue || !IMG.queue.complete) return;
  ctx.save();
  ctx.translate(Math.round(bx) + BORD + 0.5, Math.round(by) + BORD + 0.5);
  ctx.rotate(angle + Math.PI);
  ctx.drawImage(IMG.queue, Math.round(R + 2 + recul), -2);
  ctx.restore();
}

// La visée : jusqu'à la bille fantôme, puis où part la bille touchée (jaune : une bonne bille ; rouge : une faute) ;
// la queue, reculée de la force.
function dessinerVisee(ctx, t, pos, aToi) {
  const b = pos[0];
  const angle = advise ? advise.coup.angle : visee;
  const tr = trajet(
    { boules: t.boules.map((o, i) => (pos[i] ? { ...o, ...pos[i] } : { ...o, dans: true })) },
    b.x,
    b.y,
    angle,
  );
  const gx = b.x + Math.cos(angle) * tr.d,
    gy = b.y + Math.sin(angle) * tr.d;
  if (aToi) {
    pointille(ctx, b.x + BORD, b.y + BORD, gx + BORD, gy + BORD, 'rgba(255,255,255,0.75)');
    anneau(ctx, gx + BORD, gy + BORD, R, 'rgba(255,255,255,0.8)');
    if (tr.cible) {
      const c = pos[tr.cible.n];
      const l = Math.hypot(c.x - gx, c.y - gy) || 1;
      const bonne = cibles(t, 'a').some((o) => o.n === tr.cible.n);
      const couleur = bonne ? 'rgba(255,236,150,0.8)' : 'rgba(255,120,110,0.8)';
      pointille(
        ctx,
        c.x + BORD,
        c.y + BORD,
        c.x + BORD + ((c.x - gx) / l) * 28,
        c.y + BORD + ((c.y - gy) / l) * 28,
        couleur,
      );
    }
  }
  dessinerQueue(ctx, b.x, b.y, angle, aToi ? force * 22 : 4);
}

function dessiner(cv) {
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, LARGE, HAUT);
  if (IMG.table && IMG.table.complete) ctx.drawImage(IMG.table, 0, 0);
  const t = tableAffichee();
  if (!t) return;
  let pos = t.boules.map((o) => (o.dans ? null : { x: o.x, y: o.y }));
  if (anim) {
    const k = Math.min(anim.images.length - 1, Math.floor(((performance.now() - anim.debut) * 60) / 1000));
    const im = anim.images[k];
    pos = t.boules.map((_, i) => (Number.isNaN(im[2 * i]) ? null : { x: im[2 * i], y: im[2 * i + 1] }));
  }
  const aToi = t.tour === 'a' && !anim && !advise;
  const enMain = aToi && t.enMain;
  if (enMain) {
    pos[0] = blancheDe(t);
    if (t.enMain === 'cuisine')
      pointille(ctx, BORD, LIGNE_CASSE + BORD, BORD + TAPIS.L, LIGNE_CASSE + BORD, 'rgba(255,255,255,0.5)', 2);
  }
  if (advise && advise.coup.blanche) pos[0] = advise.coup.blanche;
  // les billes (de haut en bas : celles de devant passent devant)
  const ordre = pos
    .map((p, n) => ({ p, n }))
    .filter((o) => o.p)
    .sort((a, b) => a.p.y - b.p.y);
  for (const o of ordre) dessinerBoule(ctx, o.n, o.p.x, o.p.y);
  const b = pos[0];
  if (!b || anim) return;
  if (enMain) anneau(ctx, b.x + BORD, b.y + BORD, R + 2.5, placer ? '#ffe9a0' : 'rgba(255,255,255,0.7)');
  if (aToi || advise) dessinerVisee(ctx, t, pos, aToi);
}

// Le dessin suit le jeu tant que la table est à l'écran.
function demarrer() {
  if (boucle || typeof requestAnimationFrame === 'undefined') return;
  const pas = () => {
    const cv = document.querySelector('.billard-canevas');
    if (!cv) {
      boucle = 0;
      return;
    }
    dessiner(cv);
    boucle = requestAnimationFrame(pas);
  };
  boucle = requestAnimationFrame(pas);
}

/* ---------- les coups ---------- */

function direFin(fin) {
  if (!fin) return;
  notify(
    `${DATA.OBJETS.meuble_billard.icone} ${RESULTAT[fin.resultat]} (${fin.comment}) : ${fin.gain > 0 ? '+' : ''}${fin.gain} points.`,
  );
}

// Le coup roule (ses images), puis la suite : la fin, ou le tour du villageois.
function rouler(r, partie) {
  anim = { images: r.resultat.images, debut: performance.now(), table: r.table, partie };
  refresh();
  setTimeout(
    () => {
      anim = null;
      if (r.fin) direFin(r.fin);
      else if (r.table.tour === 'b') tourAdversaire();
      refresh();
    },
    (r.resultat.images.length * 1000) / 60 + 250,
  );
}

function tirer() {
  const p = partieBillard(state);
  if (!p || p.table.tour !== 'a' || anim || advise) return;
  const coup = { angle: visee, force };
  if (p.table.enMain) coup.blanche = blancheDe(p.table);
  const partie = { ...p };
  const r = jouerBillard(state, coup);
  force = 0;
  if (!r.ok) {
    notify(r.message);
    refresh();
    return;
  }
  pose = null;
  persistState();
  rouler(r, partie);
}

// Le villageois vise un moment (on voit sa queue et sa visée), puis tire.
function tourAdversaire() {
  if (occupe) return;
  const p = partieBillard(state);
  if (!p || p.table.tour !== 'b') return;
  occupe = true;
  setTimeout(() => {
    const avant = partieBillard(state);
    if (!avant || avant.table.tour !== 'b') {
      occupe = false;
      return;
    }
    const table = JSON.parse(JSON.stringify(avant.table));
    const partie = { ...avant };
    const r = jouerBillardAdversaire(state);
    if (!r.ok) {
      occupe = false;
      return;
    }
    persistState();
    advise = { table, coup: r.coup, partie };
    refresh();
    setTimeout(() => {
      advise = null;
      occupe = false;
      rouler(r, partie);
    }, attente());
  }, attente());
}

/* ---------- le doigt sur la table ---------- */

function pointDe(e, cv) {
  const rect = cv.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * LARGE - BORD,
    y: ((e.clientY - rect.top) / rect.height) * HAUT - BORD,
  };
}

function suivre(e, cv) {
  const p = partieBillard(state);
  if (!p) return;
  const t = p.table;
  const q = pointDe(e, cv);
  if (placer) {
    const x = Math.max(R, Math.min(TAPIS.L - R, q.x)),
      y = Math.max(t.enMain === 'cuisine' ? LIGNE_CASSE : R, Math.min(TAPIS.H - R, q.y));
    if (posePermise(t.boules, x, y, t.enMain)) pose = { x, y };
    return;
  }
  if (!tire) return;
  const dx = Math.cos(tire.angle),
    dy = Math.sin(tire.angle);
  const recul = (tire.x - q.x) * dx + (tire.y - q.y) * dy;
  const cote = (q.x - tire.x) * -dy + (q.y - tire.y) * dx;
  force = Math.max(0, Math.min(1, recul / TIRE_MAX));
  visee = tire.angle + cote * AFFINE;
}

document.addEventListener('pointerdown', (e) => {
  const cv = e.target && e.target.closest ? e.target.closest('.billard-canevas') : null;
  if (!cv) return;
  const p = partieBillard(state);
  if (!p || p.table.tour !== 'a' || anim || advise) return;
  e.preventDefault();
  if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId);
  const q = pointDe(e, cv);
  const b = blancheDe(p.table);
  if (p.table.enMain && Math.hypot(q.x - b.x, q.y - b.y) < R + 6) {
    placer = true;
    return;
  }
  if (Math.hypot(q.x - b.x, q.y - b.y) > R) visee = Math.atan2(q.y - b.y, q.x - b.x);
  tire = { x: q.x, y: q.y, angle: visee };
  force = 0;
});

document.addEventListener('pointermove', (e) => {
  if (!tire && !placer) return;
  const cv = document.querySelector('.billard-canevas');
  if (cv) suivre(e, cv);
});

const lacher = () => {
  if (placer) {
    placer = false;
    return;
  }
  if (!tire) return;
  tire = null;
  if (force >= 0.04) tirer();
  else force = 0;
};
document.addEventListener('pointerup', lacher);
document.addEventListener('pointercancel', () => {
  tire = null;
  placer = false;
  force = 0;
});

/* ---------- les boutons ---------- */

function commencer(el) {
  const r = commencerBillard(state, el.dataset.id);
  notify(r.message);
  if (r.ok) {
    pose = null;
    visee = -Math.PI / 2;
    persistState();
  }
}

function abandonner() {
  if (anim || advise) return;
  const r = abandonnerBillard(state);
  if (r.ok) {
    persistState();
    direFin(r.fin);
  }
}

// (une Map, pas un objet : ce ne sont pas des actions du registre, scripts/check-actions.mjs)
const GESTES = new Map([
  ['billard-commencer', commencer],
  ['billard-abandonner', abandonner],
]);

document.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-jeu]') : null;
  const geste = el && GESTES.get(el.dataset.jeu);
  if (!geste) return;
  geste(el);
  refresh();
});

// Une partie laissée au tour du villageois : il joue en rouvrant la fenêtre.
export function reprendreBillard() {
  const p = partieBillard(state);
  if (p && p.table.tour === 'b' && !anim) tourAdversaire();
}
