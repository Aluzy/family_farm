#!/usr/bin/env node
// Régénère encyclopedie.html à partir de encyclopedie_ferme_familiale.json.
//
// Le JSON fait foi pour le contenu (catégories, termes, descriptions, liens) ;
// la page garde sa mise en forme, son en-tête, son pied et sa recherche. Seuls
// le compte des entrées (le ruban de l'en-tête), le menu des catégories et les
// sections de <main> sont réécrits.
//
// Les descriptions peuvent citer les données du jeu (data/*.json) : {{DATA.chemin}} y
// devient la valeur (un nombre est écrit à la française : « 1 500 »), et quelques
// comptes ont un nom court (VALEURS : {{nb_technologies}}, {{nb_branches}}…). Ainsi,
// l'encyclopédie suit les données sans être réécrite. Une valeur introuvable est une erreur.
//
// Le jeu a aussi son encyclopédie, qui se remplit au fil de la partie (js/ui/encyclopedie.js) :
// ce script en écrit les entrées, descriptions remplies, pour le jeu : l'index (l'id, le terme, les conditions de
// découverte : ce que le moteur lit) dans js/encyclopedie.generated.js, et le texte des pages (description, liens,
// fiches, étapes, tableau, dessins) dans assets/encyclopedie.json, que le livre charge à sa première ouverture
// (js/ui/encyclopedie.js) : le texte ne pèse pas sur le chargement du jeu.
// Chaque entrée dit quand elle se découvre (« decouverte » : des conditions, voir
// js/engine/decouverte.js) ; une condition inconnue est une erreur.
//
// Fiche 14 : les pages des bêtes montrent leur dessin d'aujourd'hui, pris dans les planches du jeu
// (« visuels » : une case de la planche, lue ici dans assets/ ; voir VISUELS plus bas) : les bêtes de
// la ferme et le cheval (scripts/carte/betes.py, scripts/personnage/cheval.py) ; la page de la pêche, les icônes
// de ses poissons (« icones », celles du jeu). Une planche ou une case introuvable est une erreur.
//
// Une seule source depuis la bascule (fiche I9h) : le livre de l'île à bâtir (encyclopedie_ile.json, qui se lisait
// par-dessus le livre d'avant pendant le chantier, y a été appliqué puis retiré).
//
// Usage : node scripts/build-encyclopedie.mjs          (réécrit encyclopedie.html, js/encyclopedie.generated.js et assets/encyclopedie.json)
//         node scripts/build-encyclopedie.mjs --check  (vérifie qu'ils sont à jour, sans écrire)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { DATA } from '../js/engine/catalog.js';
import { formatNumber } from '../js/engine/format.js';
import { erreurCondition } from '../js/engine/decouverte.js';
import { entreesGenerees, ficheObjet, objetsDesEntrees } from './encyclopedie/fiches.mjs';
import { CATEGORIE_GUIDES, guidesGeneres } from './encyclopedie/guides.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const jsonPath = join(here, 'encyclopedie_ferme_familiale.json');
const assets = join(here, 'assets');
const htmlPath = join(here, 'encyclopedie.html');
const jeuPath = join(here, 'js', 'encyclopedie.generated.js');
const textesPath = join(here, 'assets', 'encyclopedie.json');

const data = JSON.parse(readFileSync(jsonPath, 'utf8'));

// La refonte, lot 1 (scripts/encyclopedie/fiches.mjs) : les entrées tirées des données s'ajoutent à leur catégorie
// (les objets sans page, le catalogue de l'Atelier, les tableaux des effets), et chaque entrée qui décrit des objets
// reçoit leur fiche (d'où ils viennent, à quoi ils servent, leur effet, leur prix).
const couverts = new Set(data.categories.flatMap((c) => c.entrees.flatMap((e) => (e.decouverte || []).map((d) => d.split(':')[1]))));
// (le lot 2, scripts/encyclopedie/guides.mjs : les pages « Comment… », dans leur catégorie, en tête du livre)
data.categories.unshift({ ...CATEGORIE_GUIDES, entrees: [] });
for (const { categorie, entree: g } of [...guidesGeneres(), ...entreesGenerees(couverts)]) {
  const c = data.categories.find((x) => x.id === categorie);
  if (!c) throw new Error(`Une entrée générée vise une catégorie inconnue : ${categorie}`);
  c.entrees.push(g);
}
const fichesDe = (e) => (e.objets || objetsDesEntrees(e)).map(ficheObjet).filter(Boolean);
const page = readFileSync(htmlPath, 'utf8');

const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#x27;');

// Les comptes qu'une description peut citer par leur nom : {{nb_chapitres}}.
const VALEURS = {
  nb_chapitres: DATA.VILLAGE.PALIERS.length,
};

// Remplace {{nom}} (VALEURS) et {{DATA.chemin.vers.valeur}} dans le texte de l'entrée `id`.
function remplir(texte, id) {
  return String(texte).replace(/\{\{([\w.]+)\}\}/g, (m, cle) => {
    let v;
    if (cle.startsWith('DATA.')) v = cle.split('.').slice(1).reduce((o, k) => (o == null ? undefined : o[k]), DATA);
    else v = VALEURS[cle];
    if (typeof v === 'number') return Number.isInteger(v) ? formatNumber(v) : String(v).replace('.', ',');
    if (typeof v === 'string') return v;
    throw new Error(`« ${id} » cite une valeur introuvable : ${m}`);
  });
}

// La taille d'une planche PNG (sa largeur et sa hauteur, lues dans son en-tête IHDR).
function taillePng(fichier) {
  const b = readFileSync(join(assets, fichier));
  if (b.toString('latin1', 12, 16) !== 'IHDR') throw new Error(`assets/${fichier} : pas une image PNG`);
  return { l: b.readUInt32BE(16), hh: b.readUInt32BE(20) };
}

// Les dessins des bêtes (fiche 14). Les bêtes de la ferme et le cheval : leur planche, la taille d'une case
// (celle de js/carte/ferme/config.js, HERD_SHEETS, et de js/carte/cheval.js) et la case montrée (à
// l'arrêt, de profil). → { id de l'entrée : [{ image, w, h, x, l, hh }] } (x : le bord gauche de la case, en px ;
// l, hh : la taille de la planche).
const BETES_FERME = {
  poule: { image: 'poule.png', w: 16, h: 16, cases: [0] },
  mouton: { image: 'mouton.png', w: 32, h: 24, cases: [0] },
  vache: { image: 'vache.png', w: 32, h: 24, cases: [0] },
  cheval: { image: 'cheval.png', w: 48, h: 40, cases: [0] },
};
function visuels() {
  const out = {};
  const casesDe = (image, w, h, cases) => {
    const { l, hh } = taillePng(image);
    return cases.map((k) => {
      if ((k + 1) * w > l || h > hh) throw new Error(`assets/${image} : pas de case ${k} de ${w} × ${h}`);
      return { image, w, h, x: k * w, l, hh };
    });
  };
  for (const [id, b] of Object.entries(BETES_FERME)) out[id] = casesDe(b.image, b.w, b.h, b.cases);
  return out;
}
const VISUELS = visuels();
// Les icônes des poissons (la page de la pêche) : celles de chaque poisson que la canne peut prendre
// (DATA.CANNE : ses prises, et celles des coins de pêche), dans l'ordre où ils y paraissent.
const poissons = () => {
  const noms = [];
  for (const table of [DATA.CANNE.PRISES]) for (const eau of Object.values(table)) for (const n of Object.keys(eau)) if (DATA.OBJETS[n] && !noms.includes(n)) noms.push(n);
  return noms.map((n) => DATA.OBJETS[n].icone);
};
const ICONES = { peche: poissons };

// Tous les termes d'un livre, pour le libellé des liens ; un identifiant en double est une erreur. Puis : chaque
// entrée dit quand elle se découvre (au moins une condition, toutes connues) ; un lien vers un terme inconnu est une
// erreur.
function verifier(livre, nom) {
  const termes = new Map();
  for (const c of livre.categories) {
    for (const e of c.entrees) {
      if (termes.has(e.id)) throw new Error(`${nom} : identifiant en double : ${e.id}`);
      termes.set(e.id, e.terme);
    }
  }
  for (const c of livre.categories) {
    for (const e of c.entrees) {
      if (!Array.isArray(e.decouverte) || !e.decouverte.length) throw new Error(`${nom} : « ${e.id} » ne dit pas quand elle se découvre (decouverte)`);
      for (const cond of e.decouverte) {
        const err = erreurCondition(cond);
        if (err) throw new Error(`${nom} : « ${e.id} » : ${err}`);
      }
      for (const l of e.liens || []) if (!termes.has(l)) throw new Error(`${nom} : « ${e.id} » renvoie vers un terme inconnu : ${l}`);
    }
  }
  return termes;
}

// Les entrées pour le jeu : descriptions remplies, liens vérifiés.
const pourLeJeu = (livre) => ({
  categories: livre.categories.map((c) => ({
    id: c.id,
    icone: c.icone,
    nom: c.nom,
    entrees: c.entrees.map((e) => ({
      id: e.id, terme: e.terme, description: remplir(e.description, e.id), liens: e.liens || [], decouverte: e.decouverte,
      ...(fichesDe(e).length ? { fiche: fichesDe(e) } : {}),
      ...(e.etapes ? { etapes: e.etapes } : {}),
      ...(e.tableau ? { tableau: e.tableau } : {}),
      ...(VISUELS[e.id] ? { visuels: VISUELS[e.id] } : {}),
      ...(ICONES[e.id] ? { icones: ICONES[e.id]() } : {}),
    })),
  })),
});

const termes = verifier(data, 'encyclopedie_ferme_familiale.json');
const jeu = pourLeJeu(data);
// (l'index pour le moteur ; le texte de chaque page, par id, à part)
const INDEX = ['id', 'terme', 'decouverte'];
const index = { categories: jeu.categories.map((c) => ({ ...c, entrees: c.entrees.map((e) => Object.fromEntries(INDEX.map((k) => [k, e[k]]))) })) };
const textes = Object.fromEntries(jeu.categories.flatMap((c) => c.entrees.map((e) => [e.id, Object.fromEntries(Object.entries(e).filter(([k]) => !INDEX.includes(k)))])));
const jeuSource = `// FICHIER GÉNÉRÉ par scripts/build-encyclopedie.mjs à partir de encyclopedie_ferme_familiale.json.
// Ne pas le modifier : changer le fichier JSON, puis lancer
//   node scripts/build-encyclopedie.mjs
// (l'index des pages ; leur texte est dans assets/encyclopedie.json)
export const ENCYCLOPEDIE = ${JSON.stringify(index, null, 1)};
`;
const textesSource = `${JSON.stringify(textes)}\n`;
// Une entrée « secret » (le récit, lot 11 ; il n'y en a plus depuis la bascule) n'est que dans le livre du jeu,
// découverte quand on l'a trouvée ; la page publique ne la montre pas, ni les liens vers elle.
const secrets = new Set(data.categories.flatMap((c) => c.entrees.filter((e) => e.secret).map((e) => e.id)));
const publiques = (c) => c.entrees.filter((e) => !secrets.has(e.id));

function entree(e) {
  const description = remplir(e.description, e.id);
  const liens = (e.liens || []).filter((id) => !secrets.has(id) || !termes.has(id)).map((id) => {
    if (!termes.has(id)) throw new Error(`« ${e.id} » renvoie vers un terme inconnu : ${id}`);
    return `<a class="chip" href="#${id}">${esc(termes.get(id))}</a>`;
  });
  // (le dessin de la bête, en gros pixels : trois fois sa taille, comme dans le jeu)
  const k = 3;
  const dessins = (VISUELS[e.id] || []).map((v) => `<span class="bete" role="img" aria-label="${esc(e.terme)}" style="width:${v.w * k}px;height:${v.h * k}px;background:url(assets/${v.image}) ${-v.x * k}px 0/${v.l * k}px ${v.hh * k}px no-repeat"></span>`).join('')
    + (ICONES[e.id] ? ICONES[e.id]().map((i) => `<span class="poisson">${i}</span>`).join('') : '');
  const fiches = fichesDe(e);
  const ficheHtml = fiches.map((f) => `<dl class="fiche">${fiches.length > 1 ? `<dt class="fiche-titre">${esc(`${f.icone || ''} ${f.nom}`.trim())}</dt>` : ''}${f.lignes.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`).join('');
  const tableHtml = e.tableau ? `<div class="tableau"><table><thead><tr>${e.tableau.colonnes.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${e.tableau.lignes.map((l) => `<tr>${l.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const etapesHtml = e.etapes ? `<ol class="etapes">${e.etapes.map(([a, b]) => `<li><strong>${esc(a)}</strong> ${esc(b)}</li>`).join('')}</ol>` : '';
  const cherche = [e.terme, description, ...(e.etapes || []).flat(), ...fiches.flatMap((f) => f.lignes.flat()), ...(e.tableau ? e.tableau.lignes.flat() : [])].join(' ');
  return `        <article class="entry${e.tableau || e.etapes ? ' large' : ''}" id="${e.id}" data-search="${esc(cherche.toLowerCase())}">
          ${dessins ? `<div class="betes">${dessins}</div>\n          ` : ''}<h3>${esc(e.terme)}</h3>
          ${description ? `<p>${esc(description)}</p>` : ''}${etapesHtml}${tableHtml}${ficheHtml}
          ${liens.length ? `<div class="links">${liens.join('')}</div>` : ''}
        </article>`;
}

function section(c) {
  return `    <section class="categorie" id="cat-${c.id}">
      <div class="cat-head">
        <div class="cat-icon">${c.icone}</div>
        <div>
          <div class="kicker">Catégorie</div>
          <h2>${esc(c.nom)}</h2>
        </div>
      </div>
      <div class="entry-grid">
${publiques(c).map(entree).join('\n')}</div>
    </section>`;
}

const menu = data.categories
  .map((c) => `<a class="catlink" href="#cat-${c.id}">${c.icone} ${esc(c.nom)} <span>${publiques(c).length}</span></a>`)
  .join('');

function remplacer(texte, debut, fin, contenu) {
  const a = texte.indexOf(debut);
  const b = texte.indexOf(fin, a + debut.length);
  if (a < 0 || b < 0) throw new Error(`Repère introuvable dans encyclopedie.html : ${debut}`);
  return texte.slice(0, a + debut.length) + contenu + texte.slice(b);
}

const publiquesTotal = data.categories.reduce((t, c) => t + publiques(c).length, 0);
let out = remplacer(page, '<div class="ruban">', '</div>', `📖 ${formatNumber(publiquesTotal)} entrées · ${data.categories.length} catégories`);
out = remplacer(out, '<nav class="cat-nav">', '</nav>', `\n        ${menu}\n      `);
out = remplacer(out, '<main class="wrap">', '    <p class="no-results"', `\n    \n${data.categories.map(section).join('\n')}\n`);

const total = data.categories.reduce((t, c) => t + c.entrees.length, 0);
const lire = (f) => { try { return readFileSync(f, 'utf8'); } catch (err) { return null; } };   // (pas encore généré)
const jeuActuel = lire(jeuPath);
const textesActuels = lire(textesPath);
if (process.argv.includes('--check')) {
  const vieux = [out !== page && 'encyclopedie.html', jeuActuel !== jeuSource && 'js/encyclopedie.generated.js', textesActuels !== textesSource && 'assets/encyclopedie.json'].filter(Boolean);
  if (vieux.length) {
    console.error(`${vieux.join(', ')} : pas à jour ; lancer « node scripts/build-encyclopedie.mjs ».`);
    process.exit(1);
  }
  console.log(`encyclopedie.html, js/encyclopedie.generated.js et assets/encyclopedie.json sont à jour (${total} termes, ${data.categories.length} catégories).`);
} else {
  writeFileSync(htmlPath, out);
  if (jeuActuel !== jeuSource) writeFileSync(jeuPath, jeuSource);
  if (textesActuels !== textesSource) writeFileSync(textesPath, textesSource);
  console.log(`encyclopedie.html ${out === page ? 'inchangé' : 'réécrit'}, js/encyclopedie.generated.js ${jeuActuel === jeuSource ? 'inchangé' : 'réécrit'}, assets/encyclopedie.json ${textesActuels === textesSource ? 'inchangé' : 'réécrit'} : ${total} termes, ${data.categories.length} catégories.`);
}
