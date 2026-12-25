import { DATA } from '../engine/catalog.js';
import { escapeHtml } from '../engine/format.js';
import { setupPending } from '../engine/depart.js';
import { categoriesDe, entreeEncyclopedie, lirePage, majEncyclopedie, nombreEntrees, nouveautesEncyclopedie, pageConnue, pageNouvelle, pagesConnues, poserTextesEncyclopedie, textesEncyclopedie } from '../engine/encyclopedie.js';
import { enLigne, state } from './store.js';
import { collectionsNaturaliste, recompensesNaturaliste } from '../engine/naturaliste.js';
import { avancementGuide } from '../engine/encyclopedie-partie.js';
import { tel } from './consent.js';
import { persistState } from './storage.js';
import { showToast } from './toasts.js';
import { registerActions } from './actions.js';
import { livre } from './livre.js';
import { livreRange, livresDuJeu, livresRanges } from '../engine/bibliotheque.js';
import { familyLabelHtml } from './depart.js';

/* ---------- l'Encyclopédie, un livre qui se remplit au fil de la partie ----------
   Comme le Livre de recette (js/ui/livre.js) : une couverture, une page à la fois. Les pages,
   dans l'ordre : le sommaire (les catégories, ce qui est découvert, les nouvelles pages), puis
   pour chaque catégorie sa page (la liste de ses entrées, « ? ? ? » pour celles qui restent à
   découvrir) suivie d'une page par entrée découverte, avec ses liens « Voir aussi », comme un
   wiki. Une page se découvre quand une de ses conditions est remplie (js/engine/encyclopedie.js) :
   un message le dit, et elle reste « Nouveau » tant qu'elle n'a pas été lue.
   Les livres (docs/jeu.md § 10, js/ui/bibliotheque.js) : chaque catégorie est un livre, fabriqué à l'Atelier et rangé
   dans une bibliothèque ; l'encyclopédie s'ouvre par le dos d'un livre rangé et ne montre que les livres rangés (le
   sommaire, les liens, la recherche). Les pages se découvrent quand même : un livre rangé plus tard les montre. */

const MAJ_MS = 500; // au plus une mise à jour des découvertes par demi-seconde
let derniereMaj = 0;

// Les pages du livre : { sorte: 'sommaire' | 'categorie' | 'entree', id }.
const categoriesLues = () => categoriesDe(state).filter((c) => livreRange(state, c.id));
const lisible = (id) => { const e = entreeEncyclopedie(id, state); return !!e && livreRange(state, e.categorie); };
function pagesLivre() {
  const out = [{ sorte: 'sommaire' }];
  for (const c of categoriesLues()) {
    out.push({ sorte: 'categorie', id: c.id });
    for (const id of pagesConnues(state, c.id)) out.push({ sorte: 'entree', id });
  }
  return out;
}

const numero = (sorte, id) => pagesLivre().findIndex((p) => p.sorte === sorte && p.id === id);

// Un lien vers une entrée : la page si elle est découverte, sinon « ? ? ? ».
function lien(id, classe = 'chip') {
  const e = entreeEncyclopedie(id, state);
  if (!e) return '';
  if (!livreRange(state, e.categorie)) {
    const L = DATA.BIBLIOTHEQUE.LIVRES[e.categorie], o = L && DATA.OBJETS[L.objet];
    return `<span class="${classe} encyclo-inconnue" title="${escapeHtml(o ? `Dans le ${o.nom.replace(/^Livre/, 'livre')}, pas encore rangé dans la bibliothèque` : 'Pas encore rangé')}">${o ? o.icone : ''} ${escapeHtml(e.terme)}</span>`;
  }
  if (!pageConnue(state, id)) return `<span class="${classe} encyclo-inconnue" title="Pas encore découvert">? ? ?</span>`;
  const neuf = pageNouvelle(state, id) ? ' <span class="encyclo-neuf">Nouveau</span>' : '';
  return `<button type="button" class="${classe} encyclo-lien" data-action="encyclo-page" data-entree="${id}">${escapeHtml(e.terme)}${neuf}</button>`;
}

function sommaireHtml() {
  const total = nombreEntrees(state);
  const connues = pagesConnues(state).length;
  const nouvelles = nouveautesEncyclopedie(state).filter(lisible);
  const cats = categoriesLues().map((c) => {
    const n = pagesConnues(state, c.id).length;
    return `<li><button type="button" class="book-toc-link" data-action="book-goto" data-page="${numero('categorie', c.id)}"><span>${c.icone} ${escapeHtml(c.nom)}</span><span class="book-toc-dots" aria-hidden="true"></span><span class="num">${n} / ${c.entrees.length}</span></button></li>`;
  }).join('');
  return `
    <h2 class="book-title">Encyclopédie</h2>
    <p class="book-sub">de ${familyLabelHtml()}</p>
    <div class="encyclo-jauge" role="img" aria-label="${connues} pages découvertes sur ${total}"><span style="width:${Math.round((connues / total) * 100)}%"></span></div>
    <p class="encyclo-total num">${connues} / ${total} pages découvertes</p>
    <label class="encyclo-recherche">🔎 <input type="search" data-encyclo-recherche value="${escapeHtml(recherche)}" placeholder="Chercher (ex. « gestes », « forge », « lingot »)" aria-label="Chercher dans l'encyclopédie" autocomplete="off"></label>
    <div class="encyclo-resultats" aria-live="polite">${resultatsHtml()}</div>
    <h3 class="book-h3">Sommaire</h3>
    <p class="encyclo-astuce num">📚 ${livresRanges(state).length} / ${livresDuJeu().length} livres rangés dans la bibliothèque</p>
    <ul class="book-toc">${cats}</ul>
    ${collectionsHtml()}
    ${nouvelles.length ? `<h3 class="book-h3">✨ Nouvelles pages</h3><div class="encyclo-liens">${nouvelles.map((id) => lien(id)).join('')}</div>` : ''}
    <p class="encyclo-astuce">Les pages se découvrent en jouant : un objet obtenu, un outil, un bâtiment, une carte visitée…</p>`;
}

// D-1 : les collections du naturaliste (js/engine/naturaliste.js) : où elles en sont, ce qu'elles donnent.
function collectionsHtml() {
  const L = collectionsNaturaliste(state);
  const li = L.map((c) => {
    const nom = DATA.OBJETS[c.objet] ? DATA.OBJETS[c.objet].nom : c.objet;
    const fin = c.faite ? `✓ complète : ${escapeHtml(c.texte)}` : `donne ${escapeHtml(c.texte)}`;
    return `<li class="encyclo-collection${c.faite ? ' faite' : ''}"><span>${c.icone} <strong>${escapeHtml(c.nom)}</strong></span> <span class="num">${c.connues} / ${c.pages.length}</span> <span class="muted" title="${escapeHtml(nom)}">· ${fin}</span></li>`;
  }).join('');
  return `<h3 class="book-h3">🏆 Collections du naturaliste</h3><ul class="encyclo-collections">${li}</ul>`;
}

function categorieHtml(id) {
  const c = categoriesDe(state).find((x) => x.id === id);
  const n = pagesConnues(state, id).length;
  // les pages découvertes d'abord, puis celles qui restent à découvrir
  const ids = c.entrees.map((e) => e.id);
  const items = [...ids.filter((x) => pageConnue(state, x)), ...ids.filter((x) => !pageConnue(state, x))]
    .map((x) => `<li>${lien(x, 'encyclo-item')}</li>`).join('');
  return `
    <div class="book-dish" aria-hidden="true">${c.icone}</div>
    <h2 class="book-title">${escapeHtml(c.nom)}</h2>
    <p class="book-sub num">${n} / ${c.entrees.length} découvertes</p>
    <ul class="encyclo-liste">${items}</ul>
    <p class="encyclo-retour"><button type="button" class="encyclo-lien-texte" data-action="book-goto" data-page="0">↶ Sommaire</button></p>`;
}

function entreeHtml(id) {
  const e = entreeEncyclopedie(id, state);
  const c = categoriesDe(state).find((x) => x.id === e.categorie);
  const liens = e.liens.map((l) => lien(l)).join('');
  return `
    ${dessinEntree(e, c)}
    <p class="encyclo-categorie"><button type="button" class="encyclo-lien-texte" data-action="book-goto" data-page="${numero('categorie', c.id)}">${c.icone} ${escapeHtml(c.nom)}</button></p>
    <h2 class="book-title">${escapeHtml(e.terme)}</h2>
    ${e.description ? `<p class="encyclo-texte">${escapeHtml(e.description)}</p>` : ''}
    ${partieHtml(e)}${etapesHtml(e)}${tableauHtml(e)}${fichesHtml(e)}
    ${liens ? `<h3 class="book-h3">Voir aussi</h3><div class="encyclo-liens">${liens}</div>` : ''}`;
}

// La refonte, lot 1 : la fiche de chaque objet que décrit l'entrée (tirée des données par
// scripts/encyclopedie/fiches.mjs : d'où il vient, à quoi il sert, son effet, son prix), et son tableau.
function fichesHtml(e) {
  const F = e.fiche || [];
  return F.map((f) => `<dl class="encyclo-fiche">${F.length > 1 ? `<dt class="encyclo-fiche-titre">${escapeHtml(`${f.icone || ''} ${f.nom}`.trim())}</dt>` : ''}${f.lignes.map(([a, b]) => `<dt>${escapeHtml(a)}</dt><dd>${escapeHtml(b)}</dd>`).join('')}</dl>`).join('');
}

// Le chantier D : où la partie en est pour une page « Comment… » (js/engine/encyclopedie-partie.js), cochée ligne
// par ligne ; rien pour les autres pages.
function partieHtml(e) {
  const a = avancementGuide(state, e.id);
  if (!a) return '';
  const faites = a.lignes.filter((l) => l.ok).length;
  const titre = a.fait ? '✅ Dans ta partie : c\'est fait' : `📌 Dans ta partie : ${faites} / ${a.lignes.length}`;
  const li = a.lignes.map((l) => `<li class="${l.ok ? 'ok' : 'a-faire'}"><span aria-hidden="true">${l.ok ? '✅' : '⬜'}</span><span>${escapeHtml(l.texte)}<span class="visually-hidden">${l.ok ? ' (fait)' : ' (à faire)'}</span></span></li>`).join('');
  return `<section class="encyclo-partie${a.fait ? ' fait' : ''}" aria-label="Dans ta partie"><h3>${titre}</h3><ul>${li}</ul>${a.cible ? `<button type="button" class="btn small encyclo-montre" data-action="aller" data-window="${a.cible}">👀 Montre-moi</button>` : ''}</section>`;
}

// Les étapes d'une page « Comment… » (scripts/encyclopedie/guides.mjs), dans l'ordre.
function etapesHtml(e) {
  if (!e.etapes) return '';
  return `<ol class="encyclo-etapes">${e.etapes.map(([a, b]) => `<li><strong>${escapeHtml(a)}</strong> ${escapeHtml(b)}</li>`).join('')}</ol>`;
}

// Le tableau en lignes empilées (la page du livre est trop étroite pour trois colonnes) : le nom, puis
// « Colonne : valeur » pour chaque autre colonne.
function tableauHtml(e) {
  const T = e.tableau;
  if (!T) return '';
  const ligne = (l) => `<li><strong>${escapeHtml(l[0])}</strong>${l.slice(1).map((x, i) => `<span><em>${escapeHtml(T.colonnes[i + 1])} :</em> ${escapeHtml(x)}</span>`).join('')}</li>`;
  return `<ul class="encyclo-tableau">${T.lignes.map(ligne).join('')}</ul>`;
}

// La recherche du sommaire : les pages découvertes dont le titre, le texte, la fiche ou le tableau
// contiennent tous les mots cherchés (sans accents ni majuscules), au plus RECHERCHE_MAX.
const RECHERCHE_MAX = 30;
const plat = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function texteCherche(e) {
  return plat([e.terme, e.description, ...(e.etapes || []).flat(), ...(e.fiche || []).flatMap((f) => [f.nom, ...f.lignes.flat()]), ...(e.tableau ? e.tableau.lignes.flat() : [])].join(' '));
}
export function rechercheEncyclopedie(texte) {
  const mots = plat(texte).split(/\s+/).filter((m) => m.length > 1);
  if (!mots.length || !state) return [];
  const out = [];
  for (const id of pagesConnues(state)) {
    if (!lisible(id)) continue;
    const e = entreeEncyclopedie(id, state);
    const t = texteCherche(e);
    if (!mots.every((m) => t.includes(m))) continue;
    // (un mot dans le titre passe devant)
    out.push({ id, rang: mots.some((m) => plat(e.terme).includes(m)) ? 0 : 1 });
  }
  return out.sort((a, b) => a.rang - b.rang).slice(0, RECHERCHE_MAX).map((r) => r.id);
}
let recherche = '';
function resultatsHtml() {
  if (!recherche.trim()) return '';
  const ids = rechercheEncyclopedie(recherche);
  return ids.length ? `<div class="encyclo-liens">${ids.map((id) => lien(id)).join('')}</div>` : '<p class="encyclo-astuce">Rien parmi les pages découvertes des livres rangés.</p>';
}

// Fiche 14 : le dessin d'une bête, celui de la carte (une case de sa planche : e.visuels, tirés des
// planches du jeu par scripts/build-encyclopedie.mjs), agrandi en gros pixels à environ 96 px de haut ;
// l'adresse de la planche porte son empreinte sur le site en ligne.
function betesHtml(e) {
  const v = window.FERME_ASSET_VERSIONS;
  return e.visuels.map((d) => {
    const k = Math.max(2, Math.min(6, Math.floor(96 / d.h))), src = `assets/${d.image}${v && v[d.image] ? `?v=${v[d.image]}` : ''}`;
    return `<span class="encyclo-bete" style="width:${d.w * k}px;height:${d.h * k}px;background-image:url('${src}');background-position:${-d.x * k}px 0;background-size:${d.l * k}px ${d.hh * k}px"></span>`;
  }).join('');
}

// Ce qui illustre une entrée : le dessin de ses bêtes, les icônes de ses poissons, sinon l'icône du
// premier objet qui la fait découvrir, sinon celle de sa catégorie.
function dessinEntree(e, c) {
  if (e.visuels && e.visuels.length) return `<div class="book-dish encyclo-betes" role="img" aria-label="${escapeHtml(e.terme)}">${betesHtml(e)}</div>`;
  if (e.icones && e.icones.length) return `<div class="book-dish encyclo-icones" aria-hidden="true">${e.icones.map((i) => `<span>${i}</span>`).join('')}</div>`;
  return `<div class="book-dish" aria-hidden="true">${iconeEntree(e) || c.icone}</div>`;
}

// L'icône d'une entrée : celle du premier objet (ou de la première culture) qui la fait découvrir.
function iconeEntree(e) {
  for (const cond of e.decouverte) {
    const [sorte, v] = cond.split(':');
    const o = (sorte === 'objet' || sorte === 'culture' || sorte === 'recette') && DATA.OBJETS[v];
    if (o && o.icone) return o.icone;
  }
  return '';
}

function pageHtml(n) {
  const p = pagesLivre()[n] || { sorte: 'sommaire' };
  if (p.sorte === 'categorie') return categorieHtml(p.id);
  if (p.sorte === 'entree') return textesEncyclopedie() ? entreeHtml(p.id) : chargementHtml(p.id);
  return sommaireHtml();
}

// Le texte des pages (assets/encyclopedie.json, scripts/build-encyclopedie.mjs) : chargé à la première ouverture du
// livre, pas au démarrage du jeu ; en attendant (ou sans réseau : la prochaine ouverture réessaie), une page
// d'entrée dit qu'elle arrive, et la recherche ne lit que les titres.
let chargement = null;
function chargerTextes() {
  if (textesEncyclopedie() || chargement || typeof fetch !== 'function') return;
  const f = 'encyclopedie.json', v = typeof window !== 'undefined' && window.FERME_ASSET_VERSIONS;
  chargement = fetch(`assets/${f}${v && v[f] ? `?v=${v[f]}` : ''}`)
    .then((r) => {
      if (!r.ok) throw new Error(`${f} : ${r.status}`);
      return r.json();
    })
    .then((textes) => {
      poserTextesEncyclopedie(textes);
      encyclo().rendu();
    })
    .catch(() => {
      chargement = null;
    });
}
function chargementHtml(id) {
  const e = entreeEncyclopedie(id, state);
  return `<h2 class="book-title">${escapeHtml(e ? e.terme : '')}</h2><p class="encyclo-astuce">La page se charge…</p>`;
}

// Le livre, fait au premier usage (les modules de l'interface se chargent l'un l'autre).
let livreEncyclo = null;
const encyclo = () => livreEncyclo || (livreEncyclo = livre({
  id: 'encyclopedie',
  label: 'Encyclopédie',
  className: 'encyclo',
  pages: () => pagesLivre().length,
  pageHtml,
  // une page d'entrée affichée est lue : elle n'est plus « Nouveau »
  aLaPage: (n) => {
    const p = pagesLivre()[n];
    if (p && p.sorte === 'entree' && pageNouvelle(state, p.id) && lirePage(state, p.id)) persistState();
  },
}));

// `categorie` : le livre touché sur les étagères (sa page de catégorie) ; sinon le sommaire.
export function openEncyclopedie(categorie = null) {
  tel('modal', 'encyclopedie');
  chargerTextes();
  majDecouvertes(true);
  encyclo().ouvrir(categorie ? Math.max(0, numero('categorie', categorie)) : 0);
}

// Les nouvelles découvertes : un message, la sauvegarde. Pas pendant l'écran d'accueil d'une
// nouvelle partie (la famille n'est pas encore là).
function majDecouvertes(force = false) {
  if (!state || setupPending(state)) return;
  const t = Date.now();
  if (!force && t - derniereMaj < MAJ_MS) return;
  derniereMaj = t;
  const neuves = majEncyclopedie(state);
  // (D-1 : une collection complète donne sa récompense, une fois ; pas dans un monde en ligne, où
  // l'Encyclopédie est celle de chaque joueur et l'inventaire celui du monde)
  const faites = enLigne ? [] : recompensesNaturaliste(state);
  for (const c of faites) {
    const nom = DATA.OBJETS[c.objet] ? DATA.OBJETS[c.objet].nom : c.objet;
    showToast(`🏆 Collection complète : ${c.nom} ! Tu reçois ${c.texte} (${nom}, dans l'inventaire : pose-le avec 🔨 Construire).`, { son: 'decouverte' });
  }
  if (faites.length) persistState();
  if (!neuves.length) return;
  persistState();
  // (une page d'un livre pas rangé se découvre sans message : il la montrera une fois rangé)
  const lues = neuves.filter(lisible);
  if (!lues.length) return;
  const noms = lues.map((id) => entreeEncyclopedie(id, state).terme);
  showToast(lues.length === 1
    ? `📖 Nouvelle page dans un livre de la bibliothèque : ${noms[0]}`
    : `📖 ${lues.length} nouvelles pages dans les livres de la bibliothèque : ${noms.slice(0, 3).join(', ')}${lues.length > 3 ? '…' : ''}`, { son: 'decouverte' });
}

// Appelé à chaque rendu : les découvertes, puis la page ouverte.
export function renderEncyclopedie() {
  majDecouvertes();
  if (encyclo().ouvert()) chargerTextes(); // (le livre ouvert autrement que par son bouton)
  encyclo().rendu();
}

// La recherche se tape sans rendre le livre de nouveau (le champ garde la main) : seuls les résultats changent.
if (typeof document !== 'undefined') {
  document.addEventListener('input', (ev) => {
    const champ = ev.target;
    if (!champ || !champ.matches || !champ.matches('[data-encyclo-recherche]')) return;
    recherche = champ.value;
    const zone = document.querySelector('.encyclo-resultats');
    if (zone) zone.innerHTML = resultatsHtml();
  });
}

registerActions({
  // (le dos d'un livre rangé, js/ui/bibliotheque.js : sa catégorie)
  'encyclo-open': (target) => {
    const c = target && target.dataset ? target.dataset.categorie : null;
    openEncyclopedie(c && livreRange(state, c) ? c : null);
  },
  'encyclo-page': (target) => {
    const n = numero('entree', target.dataset.entree);
    if (n >= 0) encyclo().tourner(n);
  },
});
