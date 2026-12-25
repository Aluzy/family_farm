#!/usr/bin/env node
/* L'île de l'écran d'accueil (js/ui/accueil-vivant.js, js/ui/ecran-titre.js, index.html) : une bande de l'île du jeu, d'une
   mer à l'autre, avec un village bâti dessus. Le script écrit ce village dans une partie neuve (la graine 1), ouvre le jeu
   dans Chromium sans son HUD, y promène la caméra et range la bande en TRANCHES images (assets/accueil/ile_<k>.webp, deux
   px d'image par px du jeu) : la page les fait défiler sans fin (la mer aux deux bouts se rejoint, scripts/accueil/ile.py).

     node scripts/accueil/ile.mjs --dossier <dossier>     les captures (tranche_<k>.png)
     python3 scripts/accueil/ile.py <dossier>             assets/accueil/ile_<k>.webp */
/* eslint-disable no-console -- un script de la ligne de commande */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { ROOT } from '../lib/engine-source.mjs';
import * as E from '../../js/engine/index.js';
import { garderIle, ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { degagerCase } from '../../js/engine/ile/vie.js';
import { refusPoseIle } from '../../js/engine/ile/village.js';
import { montrerLieu } from '../../js/engine/monde-vu.js';

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const DOSSIER = opt('dossier', 'apercus-ile/accueil');
const ZOOM = 2,
  T = 16;
const VUE = { x: 95, y: 207, l: 152, h: 35 }; // (en cases)
const TRANCHES = 4;
const SEUL = opt('tranche', null); // (--tranche k : une seule, pour essayer)

/* ---------- le village ---------- */
const s = E.createNewGame(1, { nom: 'Essai' });
if (E.finishSetup) E.finishSetup(s);
const N = E.farmTerrain(s).LARGEUR,
  ile = ileDeLaPartie(s),
  at = (x, y) => y * N + x;
s.blocs = { ...(s.blocs || {}) };
for (const k of ['sols', 'sens', 'fenetres', 'hauteurs', 'bacs', 'teintes', 'blocsDessus']) s[k] = { ...(s[k] || {}) };

const degage = (x, y, l, h) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) degagerCase(ile, at(x + i, y + j));
};
const pose = (sorte, x, y, o = {}) => {
  const b = E.DATA.ATELIER.BLOCS[sorte];
  if (!b) throw new Error('bloc inconnu : ' + sorte);
  const c = at(x, y);
  s.blocs[c] = sorte;
  if (o.sens) s.sens[c] = o.sens;
  if (o.teinte) s.teintes[c] = o.teinte;
  if (o.fleur) s.bacs[c] = { fleur: o.fleur, nuits: 99 };
  if (o.haut) s.hauteurs[c] = o.haut;
};
const sol = (sorte, x, y, l = 1, h = 1) => {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < l; i++) {
      s.sols[at(x + i, y + j)] = sorte;
      degagerCase(ile, at(x + i, y + j));
    }
};
// Une maison de l × h cases : ses murs, sa porte au rang `p` du bas, ses fenêtres aux rangs `f`.
const maison = (mur, x, y, l, h, { porte = 'porte', p = l >> 1, f = [], fenetre = 'mur_fenetre', haut = 1 } = {}) => {
  degage(x - 1, y - 2, l + 2, h + 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < l; i++) {
      if (j && j < h - 1 && i && i < l - 1) {
        s.sols[at(x + i, y + j)] = 'plancher';
        continue;
      }
      const bas = j === h - 1;
      if (bas && i === p) pose(porte, x + i, y + j);
      else if (bas && f.includes(i)) {
        pose(fenetre, x + i, y + j);
        s.fenetres[at(x + i, y + j)] = mur;
      } else pose(mur, x + i, y + j, { haut: haut > 1 ? haut : 0 });
    }
};
const cloture = (sorte, x, y, l, h, portail) => {
  for (let i = 0; i < l; i++) {
    if (i !== portail) pose(sorte, x + i, y + h - 1);
    else pose('portail_ouvert', x + i, y + h - 1);
    pose(sorte, x + i, y);
  }
  for (let j = 1; j < h - 1; j++) {
    pose(sorte, x, y + j);
    pose(sorte, x + l - 1, y + j);
  }
};
const champ = (x, y, rangs) => {
  rangs.forEach((r, j) =>
    [...r].forEach((k, i) => {
      const culture = { c: 'carotte', t: 'tournesol', b: 'ble', o: 'tomate', a: 'aubergine', f: 'fraise' }[k];
      degagerCase(ile, at(x + i, y + j));
      if (!culture) return;
      const q = E.makePlot(s.potager.parcelles.length + 1);
      Object.assign(q, { case: at(x + i, y + j), culture });
      q.stade = Math.max(1, E.maxStage(q) - ((i * 7 + j * 3) % 5 === 0 ? 1 : 0));
      s.potager.parcelles.push(q);
    }),
  );
};

// la grand-route, de la forêt au port, et la place
degage(158, 209, 72, 32);
sol('chemin', 146, 225, 84, 2);
sol('chemin', 150, 219, 2, 6);
sol('chemin', 208, 217, 2, 8);
sol('chemin', 200, 227, 2, 7);
sol('pave', 172, 220, 18, 10);
// au nord de la place
maison('mur_bois', 160, 212, 8, 6, { porte: 'porte_chene', f: [1, 2, 6] });
maison('mur_pierre', 171, 211, 8, 6, { porte: 'porte_bleue', f: [1, 6], fenetre: 'fenetre_volets' });
maison('mur_brique_rouge', 182, 211, 9, 6, { porte: 'porte_vitree', p: 4, f: [1, 2, 6, 7] });
maison('mur_bois', 194, 212, 7, 6, { porte: 'porte_grange', f: [1, 5] });
// au sud
maison('mur_pierre', 160, 231, 9, 6, { porte: 'porte_chene', p: 4, f: [1, 2, 6, 7] });
maison('mur_bois', 173, 232, 7, 6, { porte: 'porte', f: [1, 5], fenetre: 'fenetre_ronde' });
maison('mur_pierre_taille', 184, 232, 9, 6, {
  porte: 'porte_blanche',
  p: 4,
  f: [1, 2, 6, 7],
  fenetre: 'fenetre_cintree',
});
for (const [x, y] of [
  [163, 218],
  [174, 217],
  [185, 217],
  [196, 218],
  [163, 237],
  [175, 238],
  [187, 238],
])
  pose('boite_aux_lettres', x, y);
for (const [x, y, l] of [
  [161, 218, 'rose'],
  [172, 217, 'lavande'],
  [188, 217, 'tournesol'],
  [165, 237, 'pavot'],
  [190, 238, 'lupin'],
])
  pose('bac_long', x, y, { fleur: l });
// la place : la fontaine, le panneau, les bancs, les réverbères, le kiosque
pose('fontaine_pierre', 180, 224);
pose('panneau_village', 174, 221);
pose('coffre_commun', 178, 221);
for (const x of [173, 188]) for (const y of [220, 228]) pose('candelabre', x, y);
for (const [x, y] of [
  [177, 224],
  [183, 224],
])
  pose('banc_jardin', x, y);
pose('bac_rond', 176, 227, { fleur: 'pavot' });
pose('bac_carre', 185, 227, { fleur: 'lavande' });
pose('table_jardin', 186, 222);
pose('chaise_jardin', 185, 222);
pose('chaise_jardin', 187, 222);
for (const x of [156, 166, 196, 206, 216, 226]) pose('candelabre', x, 224);
pose('puits', 169, 222);
pose('ornement_cerisier_japon', 191, 221);
pose('ornement_erable_rouge', 157, 219);
pose('ornement_magnolia', 195, 230);
// les champs et le verger, à l'est
cloture('barriere', 211, 211, 13, 9, 6);
champ(212, 212, [
  'ttttttttttt',
  '...........',
  'bbbbbbbbbbb',
  'bbbbbbbbbbb',
  '...........',
  'cccccoooooo',
  'cccccoooooo',
]);
pose('asperseur', 217, 213);
cloture('barriere_chene', 203, 229, 23, 11, 3);
Object.keys(E.DATA.VERGER.ARBRES).forEach((espece, k) => {
  for (let r = 0; r < 2; r++) {
    const q = E.planterArbre(s, espece, at(205 + 4 * k, 233 + 4 * r));
    if (q) Object.assign(q, { plantee: s.day - 40, fruits: true });
  }
});
// le campement, dans la forêt
degage(145, 212, 12, 9);
pose('tente', 148, 216);
pose('banc_rondins', 151, 217);
pose('table_rondins', 151, 215);
pose('candelabre', 146, 214);
garderIle(s);
// le port, au bout de la route : la première rive qui regarde la mer à l'est
{
  const PORT = E.DATA.ILE.VILLAGE.PORT;
  let aEst = false;
  for (const y of [226, 225, 227, 224, 228, 223]) {
    for (let x = 236; x > 224 && !aEst; x--) {
      if (refusPoseIle(s, PORT, [at(x, y)]) !== null) continue;
      E.addItem(s, PORT, 1);
      if (!E.poserBloc(s, PORT, at(x, y)).ok) continue;
      if (s.portIle.sens === 'E') aEst = true;
      else E.reprendreBloc(s, at(x, y));
    }
  }
  console.log('port', JSON.stringify(s.portIle));
}
// (le joueur et les siens : plus haut que la vue)
s.monde.ici = at(178, 196);
s.famille.membres = s.famille.membres.filter((x) => x.id === s.famille.principal);
for (let y = 190; y < 260; y += 8) for (let x = 70; x < 270; x += 8) montrerLieu(s, at(x, y), 14);
s.awakeMs = E.awakeMsAtHour(Number(opt('heure', 10)));

/* ---------- les captures ---------- */
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const serveur = createServer((q, r) => {
  const f = join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || f.endsWith('/') || !existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  return r.end(readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch(),
  larg = (VUE.l / TRANCHES) * T;
mkdirSync(DOSSIER, { recursive: true });
const partie = JSON.stringify({ v: s.version, t: Date.now(), s });
const ctx = await nav.newContext({
  viewport: { width: larg * ZOOM, height: VUE.h * T * ZOOM },
  reducedMotion: 'reduce',
});
await ctx.addInitScript((v) => {
  localStorage.setItem('ferme-save', v);
  sessionStorage.setItem('ferme-titre-vu', '1');
}, partie);
const base = `http://127.0.0.1:${serveur.address().port}/`;
const page = await ctx.newPage();
await page.route(
  (u) => !u.href.startsWith(base),
  (r) => r.abort(),
);
page.on('pageerror', (e) => console.log('erreur', e.message));
await page.goto(base + 'jeu.html', { waitUntil: 'load' });
await page.waitForTimeout(6000);
await page.addStyleTag({
  content: 'body * { visibility: hidden !important; } canvas { visibility: visible !important; }',
});
for (let k = 0; k < TRANCHES; k++) {
  if (SEUL !== null && Number(SEUL) !== k) continue;
  const vu = await page.evaluate(
    ([cx, cy, z]) => {
      const sc = window.FarmStage.scene(),
        cam = sc.cameras.main;
      // (la caméra ne suit plus personne ; elle garde ce zoom)
      sc.fit = () => {};
      cam.stopFollow && cam.stopFollow();
      cam.setZoom(z);
      sc.setCentre(cx, cy);
      if (!sc.fige) {
        sc.fige = true;
        sc.events.on('postupdate', () => {
          cam.setZoom(z);
          cam.centerOn(sc.cible[0], sc.cible[1]);
        });
      }
      sc.cible = [cx, cy];
      sc.cx = cx;
      sc.cy = cy;
      return [cam.zoom, sc.scale.width, sc.scale.height];
    },
    [VUE.x * T + larg * (k + 0.5), (VUE.y + VUE.h / 2) * T, ZOOM],
  );
  await page.waitForTimeout(3000);
  // (les touffes d'herbe haute poussées dans le village : la place reste nette)
  const touffes = await page.evaluate(
    ([x0, x1]) => {
      const vus = {};
      const voir = (o) => {
        const cle = o.texture && o.texture.key;
        if (cle && /herbe_haute/.test(cle) && o.x > x0 && o.x < x1) {
          o.setVisible(false);
          vus[cle] = (vus[cle] || 0) + 1;
        }
        if (o.list) o.list.forEach(voir);
      };
      window.FarmStage.scene().children.list.forEach(voir);
      return JSON.stringify(vus);
    },
    [158 * T, 230 * T],
  );
  console.log(touffes);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(DOSSIER, `tranche_${k}.png`) });
  console.log('tranche', k, vu.join(' '));
}
await nav.close();
serveur.close();
