import { DATA } from '../engine/catalog.js';
import { escapeHtml, formatCoins, formatDay } from '../engine/format.js';
import { setupPending } from '../engine/depart.js';
import { asleep } from '../engine/night.js';
import { porteeRayon } from '../engine/inventory.js';
import { trouverVillageois, villageoisDe } from '../engine/villageois.js';
import { clockHours } from '../engine/clock.js';
import { avanceeDuLot } from '../engine/taches.js';
import {
  auCoffreDuCommerce, aUnCoffre, commerceDuVillageois, commercesOuverts, commercesPourLaFiche, conditionsCommerce, defCommerce, entreesDuLot, etatCommerce, lettresCommerce, localDe, locaux, nomCommerce, prendreAvisCommerces, recettesDe, toujoursDe,
} from '../engine/artisans.js';
import { nomRefus, proposerNom, renommer } from '../engine/noms.js';
import { commerceEnPhrase } from '../engine/noms.js';
import { couleursEnseigne } from '../engine/vocation-village.js';
import { enLigne, state } from './store.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { applyResult } from './game-actions.js';
import { executer } from './commandes.js';
import { registerActions } from './actions.js';
import { openStageWindow } from './stage-windows.js';
import { closeModal } from './modal.js';
import { avisNeufs } from './avis-en-ligne.js';
import { gestePermis } from './en-ligne.js';

/* ---------- les commerces d'artisans, côté page (le chantier « l'île à bâtir », fiche I5a) ----------
   Le moteur : js/engine/artisans.js. Ici :
     - la fenêtre du commerce (un appui sur son établi, son comptoir ou son enseigne : BLOCS_CARTE.fenetres ; la fiche
       de l'artisan, « Le commerce ») : son nom (le nommer), ce qu'il fait aujourd'hui, ce qu'il a en vente (l'acheter),
       lui commander une pièce (payée d'avance, ou à façon : tu déposes la matière dans le coffre du commerce), ses commandes en attente, sa bourse,
       sa semaine ; un onglet par commerce ouvert ;
     - sur la fiche du villageois (js/ui/villageois.js) : son envie d'un commerce, ce qui manque (les trois conditions),
       le bouton qui décide l'ouverture ; l'artisan, son commerce ;
     - watchCommerces (à chaque image, js/ui/loop.js) : une vente au comptoir, une commande livrée (une notification) ;
       au réveil, une envie née, une pièce apprise. */

const OBJ = (o) => DATA.OBJETS[o];
// (dans une notification : du texte, toasts.js l'écrit tel quel)
const nomTexte = (o) => (OBJ(o) ? `${OBJ(o).icone} ${OBJ(o).nom.toLowerCase()}` : o);
const ilElle = (v) => (v && v.genre === 'm' ? 'il' : 'elle');
// (I5b : une pièce teinte, « teint en rouge » ; ARTISANS.TEINTURE)
const couleurT = (id) => ((((DATA.ARTISANS || {}).TEINTURE || {}).COULEURS || {})[id] || {});
const nomTeinte = (id) => couleurT(id).nom || id;
const pointTeinte = (id) => couleurT(id).point || '#888888';
const ACCORD_TEINT = { salopette: 'teinte', gants_travail: 'teints' };   // (« teint » sinon : le tablier)
const teinteTexte = (o, id) => (id ? `, ${ACCORD_TEINT[o] || 'teint'} en ${nomTeinte(id)}` : '');
let commerceChoisi = null;
let rangNom = 0;
// Le local touché (un comptoir dans un local sans artisan : { sorte, etabli }), ou null : la fenêtre ne montre alors que
// lui, jamais le dernier commerce vu.
let localVu = null;

/* -- la fenêtre du commerce -- */

// Peut-on ouvrir la fenêtre ? (un commerce ouvert)
export function commerceFenetreOk() {
  return commercesOuverts(state).length > 0 || !!localTouche();
}

// Le commerce à montrer à la prochaine ouverture de la fenêtre (un lien `data-commerce` : la fiche de l'artisan, la mairie).
export function choisirCommerce(id) {
  localVu = null;
  if (id) commerceChoisi = id;
  rangNom = 0;
}

// Un comptoir touché dans un local sans artisan (localDuComptoir) : la fenêtre montre ce local, et lui seul.
export function choisirLocal(sorte, etabli) {
  localVu = { sorte, etabli };
}

// Le local choisi, s'il est toujours là et toujours sans artisan : { sorte, local } ; sinon null.
function localTouche() {
  if (!localVu) return null;
  const local = locaux(state, localVu.sorte).find((l) => l.etabli === localVu.etabli);
  if (!local) return null;
  const tenu = commercesOuverts(state).some((c) => { const l = c.sorte === localVu.sorte && localDe(state, c); return !!l && l.etabli === local.etabli; });
  return tenu ? null : { sorte: localVu.sorte, local };
}

// Un local sans artisan : ce qu'il lui manque, et qui pourrait l'ouvrir (les villageois qui en ont l'envie).
function renderLocalLibre({ sorte, local }) {
  const d = defCommerce(sorte), M = d.LOCAL || {};
  const nb = (b) => { const s = DATA.ATELIER.BLOCS[b]; return s ? s.nom.toLowerCase() : b; };
  const pret = local.complet
    ? `<p>Le local est prêt : ${escapeHtml(M.etabli || nb(d.etabli))}, le comptoir, ${escapeHtml(M.enseigne || nb(d.enseigne))} dehors. <strong>Aucun artisan ne le tient encore.</strong></p>`
    : `<p class="villageois-manque">⏳ Il manque ${local.comptoir === null ? 'un comptoir dans la pièce' : `${escapeHtml(M.enseigne || nb(d.enseigne))} dehors, près de la porte`}.</p>`;
  const L = villageoisDe(state).filter((v) => !v.enfant && v.envies && Number.isInteger(v.envies[sorte]));
  const qui = L.length
    ? `<p>En ${L.length > 1 ? 'ont' : 'a'} l'envie :</p><ul class="commerce-candidats">${L.map((v) => {
        const C = conditionsCommerce(state, v.id, sorte);
        const reste = C ? [C.amitie, C.local, C.plafond].filter((x) => !x.ok).map((x) => x.court).join(' · ') : '';
        return `<li><button type="button" class="btn small" data-action="villageois-fiche" data-id="${escapeHtml(v.id)}">${escapeHtml(v.prenom)}</button> <span class="muted">${C && C.ok ? '✓ peut l\'ouvrir : sa fiche' : escapeHtml(reste)}</span></li>`;
      }).join('')}</ul>`
    : `<p class="muted">Aucun villageois n'en a encore l'envie : elle vient à qui travaille assez longtemps aux tâches de ${escapeHtml(d.nom.toLowerCase())}. Assez ami, il te propose de l'ouvrir ; tu décides, sur sa fiche.</p>`;
  return `<div class="card"><span class="card-title"><span>${d.icone} ${escapeHtml(d.nom)}</span><span class="muted">sans artisan</span></span>${pret}${qui}</div>`;
}

function commerceVu() {
  const L = commercesOuverts(state);
  return L.find((c) => c.id === commerceChoisi) || L[0] || null;
}

// Le titre de la fenêtre : le nom du commerce montré (« Forge des Galets »), ou le métier d'un local sans artisan.
export function titreCommerce() {
  const l = localTouche(), c = l ? null : commerceVu();
  if (!l && !c) return '<span aria-hidden="true">🏪</span> Commerce';
  const d = defCommerce(l ? l.sorte : c.sorte);
  // (la couleur de ses lettres, si le joueur en a choisi une : le palier « Un village où il fait bon vivre »)
  const lettres = c && lettresCommerce(state, c);
  const nom = escapeHtml(l ? d.nom : nomCommerce(state, c));
  return `<span aria-hidden="true">${d.icone}</span> ${lettres ? `<span class="commerce-lettres" style="color:${escapeHtml(lettres)}">${nom}</span>` : nom}`;
}

// Le cadre de la fenêtre : la matière du métier du commerce montré (ou du local sans artisan) ; js/ui/stage-windows.js.
const LIEUX_COMMERCES = ['forge', 'scierie', 'boulangerie', 'fromagerie', 'mercerie', 'epicerie'];
export function cadreCommerce() {
  const l = localTouche(), c = l ? null : commerceVu();
  const sorte = l ? l.sorte : c ? c.sorte : null;
  return LIEUX_COMMERCES.includes(sorte) ? `lieu-${sorte}` : 'lieu-forge';
}

export function renderCommerce() {
  const libre = localTouche();
  if (libre) return renderLocalLibre(libre);
  const c = commerceVu();
  if (!c) return '<p class="muted">Aucun commerce n\'est ouvert.</p>';
  const E = etatCommerce(state, c.id), v = E.artisan, il = ilElle(v), e = escapeHtml(c.id);
  const J = E.aujourdhui, A = (DATA.ARTISANS || {});
  const jours = Math.max(0, Number(c.jours) || 0);
  const local = E.local && E.local.complet ? '' : `<p class="villageois-manque">⏳ ${escapeHtml(E.def.SANS)}</p>`;
  // (la refonte des textes des commerces, lot B : le comptoir en grille, comme le sac et le coffre — le dessin, combien,
  // le prix ; un appui achète une pièce —, les explications dans son ℹ️)
  const vente = `<div class="inv-slots commerce-grille">${E.enVente.map((x) => {
    const o = OBJ(x.objet), nomX = o.nom + teinteTexte(x.objet, x.teinte);
    const qte = x.toujours ? '∞' : x.n;
    const point = x.teinte ? `<span class="commerce-teinte" aria-hidden="true" style="background:${escapeHtml(pointTeinte(x.teinte))}"></span>` : '';
    const dedans = `<span class="inv-slot-icon" aria-hidden="true">${o.icone}</span>${point}<span class="commerce-qte num" aria-hidden="true">${qte}</span><span class="commerce-prix num" aria-hidden="true">${formatCoins(x.prix)} 💰</span>`;
    // (une pièce teinte : pour les villageois, on ne l'achète pas)
    if (x.teinte) return `<span class="inv-slot commerce-case pour-eux" role="img" aria-label="${escapeHtml(`${nomX}, ${qte === '∞' ? 'toujours' : qte}, ${x.prix} pièces : pour les villageois`)}" title="${escapeHtml(`${nomX} : pour les villageois`)}">${dedans}</span>`;
    return `<button type="button" class="inv-slot commerce-case" data-action="commerce-acheter" data-commerce="${e}" data-item="${x.objet}" data-n="1"${state.pieces >= x.prix ? '' : ' disabled'} aria-label="${escapeHtml(`Acheter : ${nomX}, ${x.prix} pièces (${qte === '∞' ? 'toujours' : `${qte} en vente`})`)}" title="${escapeHtml(`${nomX} · ${x.prix} 💰`)}">${dedans}</button>`;
  }).join('')}</div>${E.enVente.length ? '' : `<p class="muted">Rien en vente pour l'instant.</p>`}`;
  const comptoirInfo = `<p>Au prix de vente de l'île : les pièces vont à l'artisan. Les villageois y passent après le travail ; ce qui dépasse part avec le bac${E.recettes.some((r) => r.teinte) ? `, sauf ce qu'${il} garde pour son travail` : ''}.</p>${E.enVente.some((x) => x.teinte) || E.recettes.some((r) => r.teinte) ? '<p>Les pièces teintes (le point de couleur) sont pour les villageois : un vêtement de couleur, ils le portent.</p>' : ''}${toujoursDe(c.sorte).length ? `<p>∞ : son étal a toujours ${escapeHtml(E.def.TOUJOURS_DIT || '')} ${toujoursDe(c.sorte).map((o) => OBJ(o).icone).join(' ')}, de lui-même : ni lot ni bac ; les artisans et les villageois l'y achètent.</p>` : ''}`;
  // (les recettes, une ligne chacune : la pièce, sa matière, deux boutons — 📋 payée d'avance, 🧺 à façon — ; une
  // recette pas encore apprise, en grisé, et les cœurs du palier d'amitié qui l'apprend)
  const T = toujoursDe(c.sorte), coffre = aUnCoffre(state, c), coeurs = (k) => '💛'.repeat(Math.max(1, Math.min(4, Number(k) || 1)));
  const recettes = `<ul class="commerce-recettes">${E.recettes.map((r) => {
    const mat = [...Object.entries(r.entrees).map(([o, n]) => `${n}${OBJ(o) ? OBJ(o).icone : o}`), ...(r.auChoix ? [`${r.auChoix.n}${r.auChoix.parmi.map((o) => OBJ(o).icone).join('/')}`] : [])].join(' ');
    const matDit = [...Object.entries(r.entrees).map(([o, n]) => `${n} ${OBJ(o) ? OBJ(o).nom.toLowerCase() : o}${T.includes(o) ? ' (de son étal)' : ''}`), ...(r.auChoix ? [`${r.auChoix.n} d'une sorte parmi ${r.auChoix.parmi.map((o) => OBJ(o).nom.toLowerCase()).join(', ')}`] : [])].join(', ');
    const peut = coffre && Object.entries(entreesDuLot(state, c, r, true)).every(([o, n]) => T.includes(o) || auCoffreDuCommerce(state, c, o) >= n);
    const nomR = `${r.qte > 1 ? `${r.qte} × ` : ''}${OBJ(r.sortie).nom}`;
    const notes = [r.commande ? '📋 sur commande' : '', r.cave ? `🕯️ ${r.cave} nuits` : ''].filter(Boolean).join(' ');
    const tete = `<span class="item-icon" aria-hidden="true">${OBJ(r.sortie).icone}</span><span class="commerce-recette-nom" title="${escapeHtml(`${nomR} : ${matDit}`)}">${escapeHtml(nomR)} <span class="muted commerce-mat">${mat}${notes ? ` ${notes}` : ''}</span><span class="visually-hidden"> : ${escapeHtml(matDit)}</span></span>`;
    if (!r.connue) return `<li class="commerce-recette muted">${tete}<span class="commerce-cle" title="${escapeHtml(`Il l'apprendra quand votre amitié sera « ${r.palierNom} »`).replace(/^Il/, il === 'il' ? 'Il' : 'Elle')}">🔒 ${coeurs(r.palier)}<span class="visually-hidden"> : quand votre amitié sera « ${escapeHtml(r.palierNom)} »</span></span></li>`;
    const pourquoi = r.refus || (peut ? '' : coffre ? `Dépose dans le coffre du commerce : ${matDit}.` : 'Pose un coffre dans le local : la matière à façon s\'y dépose.');
    return `<li class="commerce-recette">${tete}<span class="commerce-boutons">
        <button type="button" class="btn small" data-action="commerce-commander" data-commerce="${e}" data-recette="${r.id}"${!r.refus && state.pieces >= r.prix ? '' : ' disabled'} aria-label="${escapeHtml(`Commander ${nomR}, payé d'avance : ${r.prix} pièces`)}" title="${escapeHtml(r.refus || `Payée d'avance : ${r.prix} 💰`)}">📋 ${formatCoins(r.prix)}</button>
        <button type="button" class="btn small" data-action="commerce-commander" data-commerce="${e}" data-recette="${r.id}" data-facon="1"${!r.refus && peut && state.pieces >= r.facon ? '' : ' disabled'} aria-label="${escapeHtml(`Commander ${nomR} à façon : ${r.facon} pièces${pourquoi ? `. ${pourquoi}` : ''}`)}" title="${escapeHtml(pourquoi || `À façon, ta matière : ${r.facon} 💰`)}">🧺 ${formatCoins(r.facon)}</button>
      </span>${r.refus ? `<span class="muted commerce-refus">🏠 ${escapeHtml(r.refus)}</span>` : ''}</li>`;
  }).join('')}</ul>`;
  // (I5c : la cave du fromager, ce qui s'y affine : 🕯️ 2/6 · 🧀 dans 3 nuits)
  const cave = E.caveMax ? `<p class="commerce-cave">🕯️ <span class="num">${E.cave.reduce((t, x) => t + x.n, 0)}/${E.caveMax}</span>${E.cave.length ? ` · ${E.cave.map((x) => `<span title="${escapeHtml(OBJ(x.objet).nom)}${x.pour === 'joueur' ? ', pour toi' : ''}">${x.n > 1 ? `${x.n}` : ''}${OBJ(x.objet).icone} ${x.reste ? `${x.reste} n.` : 'cette nuit'}${x.pour === 'joueur' ? ' 🧑' : ''}</span>`).join(' · ')}` : ' <span class="muted">vide</span>'}</p>` : '';
  // (les commandes en attente : leurs dessins, et combien sur le plus qu'on peut)
  const commandes = E.commandes.length
    ? `<p class="commerce-attente" title="Tes commandes : avant le reste, puis dans ton inventaire">⏳ ${E.commandes.map((k) => { const R = E.recettes.find((r) => r.id === k.recette); return `<span title="${escapeHtml(`${OBJ(R.sortie).nom} (${k.facon ? 'à façon' : 'payée'})`)}">${OBJ(R.sortie).icone}</span>`; }).join(' ')} · <span class="num">${E.commandes.length}/${A.COMMANDES || 3}</span><span class="visually-hidden"> commandes en attente ; ${il} les fait avant le reste, et tu les retrouves dans ton inventaire.</span></p>`
    : '';
  const commanderInfo = `<p>📋 Payée d'avance : ${il} achète la matière au coffre commun.</p><p>🧺 À façon : tu déposes la matière dans le coffre du commerce (à ${porteeRayon()} cases de son établi) et tu ne paies que son travail (${Number(A.FACON) || 25} %).</p><p>${A.COMMANDES || 3} commandes en attente au plus : ${il} les fait avant le reste, et tu les retrouves dans ton inventaire. Ton paiement est mis de côté jusqu'au lot ; pas faite en ${A.COMMANDE_JOURS || 7} jours, la commande t'est rendue.</p>${E.caveMax ? '<p>🕯️ La cave : ce qui s\'y affine, et dans combien de nuits.</p>' : ''}<p>🔒 💛 : une pièce qu'${il} apprendra quand votre amitié aura passé autant de paliers.</p>`;
  const volet = (titre, html) => `<details class="commerce-volet commerce-volet-carte"><summary title="${titre}">ℹ️<span class="visually-hidden"> ${titre}</span></summary><div class="muted">${html}</div></details>`;
  const nom = E.nom;
  const peutNommer = gestePermis('nom.donner', { quoi: 'commerce', texte: nom, id: c.id });
  const lettres = gestePermis('commerce.lettres', { commerce: c.id }) ? lettresHtml(c) : '';
  return `
    <div class="cards">
      <div class="card commerce-tete">
        <span class="card-title"><span>⏳ Aujourd'hui</span></span>
        ${jaugeLot(E, v)}
        ${local}
        <div class="commerce-volets">
          ${peutNommer || lettres ? `<details class="commerce-volet" id="commerce-renommer"><summary title="Le nom du commerce">✏️<span class="visually-hidden"> Le nom du commerce</span></summary><div>
            ${peutNommer ? `<div class="row commerce-nom"><label for="commerce-nom-champ" class="sr-only">Le nom du commerce</label>
              <input type="text" id="commerce-nom-champ" class="member-input" maxlength="${DATA.DEPART.NOM_MAX}" autocomplete="off" spellcheck="false" value="${escapeHtml(nom)}">
              <button type="button" class="btn small" data-action="commerce-nom-autre" data-commerce="${e}" aria-label="Un autre nom" title="Un autre nom">🎲</button>
              <button type="button" class="btn small" data-action="commerce-nommer" data-commerce="${e}">✏️ Nommer</button></div>` : ''}
            ${lettres}</div></details>` : ''}
          <details class="commerce-volet"><summary title="Les comptes du commerce">📊<span class="visually-hidden"> Les comptes du commerce</span></summary><div>${comptesHtml(J, E.bilan)}</div></details>
          <details class="commerce-volet"><summary title="En savoir plus">ℹ️<span class="visually-hidden"> En savoir plus</span></summary><div class="muted">${infoHtml(c, E, jours)}</div></details>
        </div>
      </div>
      <div class="card commerce-tete">
        <span class="card-title"><span>🏪 En vente</span></span>
        <div class="commerce-volets">${volet('Le comptoir', comptoirInfo)}</div>
        ${vente}
      </div>
      <div class="card commerce-tete">
        <span class="card-title"><span>📋 Commander</span></span>
        <div class="commerce-volets">${volet('Commander', commanderInfo)}</div>
        ${commandes}
        ${cave}
        ${recettes}
      </div>
    </div>`;
}

// Le ⓘ : ce qui concerne le commerce lui-même (pas son artisan : sa fiche le dit, sa bourse comprise).
function infoHtml(c, E, jours) {
  return `<p>Ouvert depuis ${escapeHtml(formatDay(c.depuis))} : ${jours} jour${jours > 1 ? 's' : ''} de travail.</p>
    <p>Un commerce reste artisanal : quelques lots par jour, ${escapeHtml(E.def.ou || 'à l\'établi')}, sans machine.</p>`;
}

// Le 📊 : les comptes du commerce, aujourd'hui et les 7 jours d'avant (artisans.js : le journal du commerce,
// bilanCommerce) — ce que l'artisan a dépensé pour lui (les matières au coffre commun, ce qu'il prend à l'étal d'un autre
// commerce), ce qu'il a rapporté (ses ventes à toi, aux villageois, au bac, aux touristes ; le travail à façon), et le solde.
function comptesHtml(J, B) {
  const V = (x) => x.ventes || {}, n = (x) => Math.max(0, Math.round(Number(x) || 0));
  const lignes = [
    ['🧺 Matières, au coffre commun', (x) => -n(x.paye)],
    ['🛒 À l\'étal d\'un autre commerce', (x) => -n(x.payeEtal)],
    ['🧑 Ventes à toi', (x) => n(V(x).joueur)],
    ['🏘️ Ventes aux villageois', (x) => n(V(x).villageois)],
    ['⛴️ Ventes au bac', (x) => n(V(x).bac)],
    ['🧳 Ventes aux touristes', (x) => n(V(x).touristes)],
    ['🧵 Travail à façon', (x) => n(x.facon)],
  ];
  const somme = (x) => lignes.reduce((t, [, f]) => t + f(x), 0);
  const cell = (k) => `<td class="num${k < 0 ? ' perte' : k > 0 ? ' gain' : ''}">${k ? `${k > 0 ? '+' : '−'}${formatCoins(Math.abs(k))}` : '—'}</td>`;
  const rangs = lignes.filter(([, f]) => f(J) || f(B)).map(([nom, f]) => `<tr><th scope="row">${nom}</th>${cell(f(J))}${cell(f(B))}</tr>`).join('');
  return `<table class="commerce-comptes"><caption>📊 Les comptes du commerce (💰)</caption>
      <thead><tr><th scope="col"></th><th scope="col">Aujourd'hui</th><th scope="col">7 jours d'avant</th></tr></thead>
      <tbody>${rangs || '<tr><td colspan="3" class="muted">Rien encore : ni dépense ni vente.</td></tr>'}</tbody>
      <tfoot><tr><th scope="row">Solde</th>${cell(somme(J))}${cell(somme(B))}</tr></tfoot>
    </table>`;
}

// La jauge du lot en cours (comme la cuisine et le four) : le rang du lot, ce qu'il lui reste ; les lots se font à parts
// égales sur les heures de travail de l'artisan (taches.js avanceeDuLot). À deux, la jauge suit le titulaire.
function jaugeLot(E, v) {
  const du = E.lots.du, faits = Math.min(E.lots.faits, du), L = v ? avanceeDuLot(state, v) : null;
  let pct = 0, dit;
  if (!du || !L) dit = 'pas de travail aujourd\'hui';
  else if (L.fini || faits >= du) { pct = 100; dit = 'les lots du jour sont faits'; }
  else {
    pct = Math.round(L.part * 100);
    const s = Math.max(1, Math.round(L.heures * (Number((DATA.TEMPS || {}).SECONDES_PAR_HEURE) || 60)));
    const hh = (x) => `${Math.floor(x)} h${x % 1 ? String(Math.round((x % 1) * 60)).padStart(2, '0') : ''}`;
    dit = L.auTravail ? `encore <span class="num">${s < 90 ? `${s} s` : `${Math.round(s / 60)} min`}</span>`
      : L.reprise != null ? `${faits || L.part > 0 ? 'reprend' : 'commence'} à <span class="num">${hh(L.reprise)}</span>` : 'en pause';
  }
  const rang = du ? Math.min(du, faits + (pct < 100 ? 1 : 0)) : 0;
  return `<div class="prep-encours commerce-lot">
      <span class="prep-ico" aria-hidden="true">${E.def.emoji || '🔨'}</span>
      <span class="prep-txt"><span>Lot <span class="num">${rang} / ${du}</span></span><small>${dit}</small>
        <span class="bar" role="progressbar" aria-label="Avancement du lot en cours" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span class="bar-fill" style="width:${pct}%"></span></span>
      </span>
    </div>`;
}

// Les lettres de son nom, dans sa fenêtre (I8a : les couleurs que le village convivial débloque, couleursEnseigne) ; rien tant
// qu'aucune ne l'est.
function lettresHtml(c) {
  const L = couleursEnseigne(state);
  if (!L.length) return '';
  const e = escapeHtml(c.id), choix = (id, nom, couleur) => `<button type="button" class="btn small${(c.lettres || null) === id ? ' primary' : ''}" data-action="commerce-lettres" data-commerce="${e}"${id ? ` data-lettres="${escapeHtml(id)}"` : ''}>${couleur ? `<span style="color:${escapeHtml(couleur)}">●</span> ` : ''}${escapeHtml(nom)}</button>`;
  return `<div class="row commerce-lettres"><span class="muted">🎨 Les lettres de son nom :</span> ${choix(null, 'd\'origine', null)} ${L.map((x) => choix(x.id, x.nom, x.texte)).join(' ')}</div>`;
}

/* -- la fiche du villageois -- */

// Une condition de son envie (la refonte des textes des commerces, lot C) : ✅ ou ⏳ et ses mots courts ; la phrase
// entière au survol et aux lecteurs d'écran.
const puceCondition = (k) => (k ? `<li title="${escapeHtml(k.texte)}">${k.ok ? '✅' : '⏳'} <span aria-hidden="true">${escapeHtml(k.court || k.texte)}</span><span class="visually-hidden">${escapeHtml(k.texte)}</span></li>` : '');

// Sa fiche : son envie d'un commerce (ce qui manque, « Ouvrir »), ou le commerce qu'il tient.
export function commerceFicheHtml(id) {
  const v = trouverVillageois(state, id);
  if (!v || v.enfant) return '';
  const e = escapeHtml(id), il = ilElle(v);
  return commercesPourLaFiche(state, id).map((x) => {
    if (x.commerce) {
      const second = x.commerce.second === id;
      // (la refonte de la fiche, lot B : un lien vers sa fenêtre, rien du commerce n'est redit ici)
      const t = `${il === 'il' ? 'Il' : 'Elle'} ${second ? 'travaille à' : 'tient'} ${commerceEnPhrase(nomCommerce(state, x.commerce), x.sorte)}${second ? ', en second' : ''}`;
      return `<dt>${x.icone} Commerce</dt><dd><button type="button" class="btn small" data-action="stage-open" data-window="commerce" data-commerce="${escapeHtml(x.commerce.id)}" title="${escapeHtml(t)}">${x.icone} ${escapeHtml(nomCommerce(state, x.commerce))}<span class="visually-hidden"> : ${escapeHtml(t)}</span></button>${second ? ' <span class="muted">en second</span>' : ''}</dd>`;
    }
    // (I5b : un commerce de la sorte est déjà ouvert, qui peut le prendre en second)
    if (x.rejoindre) {
      const R = x.rejoindre.conditions, p = (k) => puceCondition(R[k]), cid = escapeHtml(x.rejoindre.commerce.id);
      const ou = commerceEnPhrase(nomCommerce(state, x.rejoindre.commerce), x.sorte);
      return `<dt>💭 Envie</dt><dd class="commerce-envie"><strong>${il === 'il' ? 'Il' : 'Elle'} aimerait travailler à ${escapeHtml(ou)}.</strong>
        <ul class="commerce-conditions">${['village', 'envie', 'amitie', 'poste'].map(p).join('')}</ul>
        ${gestePermis('commerce.rejoindre', { id, commerce: x.rejoindre.commerce.id }) ? `<button type="button" class="btn small primary" data-action="commerce-rejoindre" data-id="${e}" data-commerce="${cid}"${R.ok ? '' : ' disabled'} id="commerce-rejoindre">${x.icone} Rejoindre ${escapeHtml(ou)}</button>` : '<span class="muted">🔒 Le propriétaire de l\'île en décide.</span>'}
        <span class="muted">À deux : deux fois plus de lots.</span></dd>`;
    }
    const C = x.conditions, puce = (k) => puceCondition(C[k]);
    return `<dt>💭 Envie</dt><dd class="commerce-envie"><strong>${il === 'il' ? 'Il' : 'Elle'} aimerait ouvrir ${escapeHtml((defCommerce(x.sorte) || {}).un || x.nom.toLowerCase())}.</strong>
        <ul class="commerce-conditions">${['envie', 'amitie', 'local', 'plafond'].filter((k) => C[k]).map(puce).join('')}</ul>
        ${gestePermis('commerce.ouvrir', { id, sorte: x.sorte }) ? `<button type="button" class="btn small primary" data-action="commerce-ouvrir" data-id="${e}" data-sorte="${escapeHtml(x.sorte)}"${C.ok ? '' : ' disabled'} id="commerce-ouvrir">${x.icone} Ouvrir ${escapeHtml(x.nom.toLowerCase())}</button>`
    : suggestionHtml(e, x, C)}
        <span class="muted" title="Rien ne presse : son envie ne s'éteint pas. Ouverte, ${il} y deviendra ${il === 'il' ? 'artisan' : 'artisane'}, à la place de sa tâche.">Ouvert, ${il} quitte sa tâche ; son envie ne s'éteint pas.</span></dd>`;
  }).join('');
}

// I9e, en ligne : seul le propriétaire de l'île décide ; un invité très ami du villageois peut le lui suggérer (la commande
// commerce.suggerer : rien ne change, le propriétaire est prévenu et le journal du monde le garde).
function suggestionHtml(e, x, C) {
  const peut = gestePermis('commerce.suggerer', { id: e, sorte: x.sorte });
  const ami = C.envie.ok && C.amitie.ok;
  return `<span class="muted">🔒 Le propriétaire de l'île décide.</span>${peut ? ` <button type="button" class="btn small" data-action="commerce-suggerer" data-id="${e}" data-sorte="${escapeHtml(x.sorte)}"${ami ? '' : ' disabled'} id="commerce-suggerer">💡 Le lui suggérer</button>` : ''}`;
}

/* -- au fil du jeu -- */

let annonce = null;

// Le texte d'une notification de ventes cumulées (`t` : { pieces, 'o:<objet>': n, 'v:<prénom>': n }) : qui a acheté
// (deux prénoms, puis « +n »), quoi (les dessins, et combien), ce que le commerce a gagné.
function venteTexte(t, nomCommerce) {
  const qui = Object.keys(t).filter((k) => k.startsWith('v:')).map((k) => k.slice(2));
  const quoi = Object.entries(t).filter(([k]) => k.startsWith('o:')).map(([k, n]) => `${n > 1 ? n : ''}${OBJ(k.slice(2)) ? OBJ(k.slice(2)).icone : ''}`).join(' ');
  const gens = qui.length > 2 ? `${qui.slice(0, 2).join(', ')} +${qui.length - 2}` : qui.join(', ');
  return `🏪 ${gens} · ${quoi} · +${formatCoins(t.pieces || 0)} 💰 (${nomCommerce})`;
}

// À chaque image (js/ui/loop.js) : les ventes au comptoir, les commandes livrées ; au réveil, une envie née, une pièce
// apprise. → vrai s'il y a eu quelque chose.
export function watchCommerces() {
  if (!state || setupPending(state)) return false;
  let n = 0;
  // (I9d : en ligne, un avis déjà dit ne se redit pas quand la partie locale est refaite)
  for (const a of avisNeufs(prendreAvisCommerces(state), (x) => `${x.commerce}:${x.sorte}:${x.id || ''}:${x.objet}:${x.n || x.prix || ''}`)) {
    const c = commercesOuverts(state).find((x) => x.id === a.commerce), nom = c ? nomCommerce(state, c) : 'Le commerce';
    if (a.sorte === 'vente') {
      // (la refonte des textes des commerces, lot C : « 🏪 Paul · 🔩 · +8 💰 » ; les ventes d'un commerce dans la même
      // heure s'ajoutent à la même notification, tant qu'elle est affichée : « 🏪 Paul, Léa · 2🔩 🪚 · +23 💰 »)
      const v = trouverVillageois(state, a.id), o = OBJ(a.objet);
      if (v && o) {
        const cle = `commerce-vente:${a.commerce}:${state.day}:${Math.floor(clockHours(state))}`;
        notify(null, { kind: 'info', cumul: { cle, quantites: { pieces: a.prix, [`o:${a.objet}`]: 1, [`v:${v.prenom}`]: 1 }, texte: (t) => venteTexte(t, nom) } });
      }
    } else if (a.sorte === 'rendue') notify(`💰 ${nom} n'a pas pu faire ta commande (${OBJ(a.objet) ? `${OBJ(a.objet).icone} ${OBJ(a.objet).nom.toLowerCase()}` : a.objet}) : +${a.prix} 💰 rendues.`, { kind: 'info' });
    else if (a.sorte === 'commande') notify(`📦 Commande prête : ${a.n > 1 ? `${a.n} ` : ''}${OBJ(a.objet) ? OBJ(a.objet).icone : ''} ${OBJ(a.objet) ? OBJ(a.objet).nom.toLowerCase() : a.objet} · dans ton inventaire${/^meuble_/.test(a.objet) ? ', à poser' : ''}.`, { kind: 'succes' });
    n++;
  }
  if (!asleep(state) && annonce !== state.day && state.nuit) {
    annonce = state.day;
    const N = state.nuit.artisans;
    for (const x of (N && N.envies) || []) {
      const v = trouverVillageois(state, x.id), d = defCommerce(x.sorte);
      if (v && d) notify(`💭 ${v.prenom} rêve d'ouvrir ${d.un || d.nom.toLowerCase()} : va lui parler, et regarde sa fiche.`, { kind: 'info' });
      n++;
    }
    for (const x of (N && N.appris) || []) {
      const c = commercesOuverts(state).find((y) => y.id === x.commerce), v = c && trouverVillageois(state, c.qui);
      if (v) notify(`📖 Votre amitié grandit : ${v.prenom} sait faire ${x.recettes.map((r) => { const R = recettesDe(c.sorte).find((y) => y.id === r); return nomTexte(R ? R.sortie : r); }).join(', ')}.`, { kind: 'info' });
      n++;
    }
  }
  if (n) persistState();
  return n > 0;
}

registerActions({
  // (I9e : un invité suggère au propriétaire de l'île que ce villageois ouvre ce commerce)
  'commerce-suggerer': (target) => {
    const id = target.dataset.id, sorte = target.dataset.sorte;
    const r = applyResult(executer('commerce.suggerer', { id, sorte }));
    if (r.ok) notify(`💡 C'est dit au propriétaire de l'île : ${r.prenom} aimerait ouvrir ${(defCommerce(sorte) || {}).un || r.nom}. Il décidera.`, { kind: 'info' });
  },
  'commerce-ouvrir': (target) => {
    const id = target.dataset.id, sorte = target.dataset.sorte, v = trouverVillageois(state, id);
    const r = applyResult(executer('commerce.ouvrir', { id, sorte }));
    if (!r.ok || !v) return;
    persistState();
    choisirCommerce(r.commerce.id);
    notify(`${defCommerce(sorte).icone} ${v.prenom} ouvre ${commerceEnPhrase(r.nom, sorte)} !${r.fete ? ` La fête de l'ouverture : ${formatDay(r.fete.jour)}, sur la place.` : ''}`, { kind: 'succes', son: 'chapitre' });
    refresh();
    closeModal();
    openStageWindow('commerce');
  },
  'commerce-rejoindre': (target) => {
    const id = target.dataset.id, v = trouverVillageois(state, id);
    const r = applyResult(executer('commerce.rejoindre', { id, commerce: target.dataset.commerce }));
    if (!r.ok || !v) return;
    persistState();
    choisirCommerce(r.commerce.id);
    notify(`${defCommerce(r.commerce.sorte).icone} ${v.prenom} rejoint ${commerceEnPhrase(nomCommerce(state, r.commerce), r.commerce.sorte)} : ils la tiennent à deux.`, { kind: 'succes' });
    refresh();
    closeModal();
    openStageWindow('commerce');
  },
  'commerce-acheter': (target) => {
    const r = applyResult(executer('commerce.acheter', { commerce: target.dataset.commerce, objet: target.dataset.item, quantite: Number(target.dataset.n) || 1 }));
    if (r.ok) { notify(`🏪 Acheté : ${r.n > 1 ? `${r.n} × ` : ''}${nomTexte(r.objet)} (${formatCoins(r.prix)} 💰).`, { kind: 'info' }); persistState(); refresh(); }
  },
  'commerce-commander': (target) => {
    const r = applyResult(executer('commerce.commander', { commerce: target.dataset.commerce, recette: target.dataset.recette, facon: target.dataset.facon === '1' }));
    if (r.ok) { notify(`📋 Commande passée${r.commande.facon ? ' (à façon)' : ''} : au prochain lot, avant le reste.`, { kind: 'info' }); persistState(); refresh(); }
  },
  'commerce-lettres': (target) => {
    const r = applyResult(executer('commerce.lettres', { commerce: target.dataset.commerce, lettres: target.dataset.lettres || null }));
    if (r.ok) { persistState(); refresh(); }
  },
  'commerce-nom-autre': (target) => {
    const c = commercesOuverts(state).find((x) => x.id === target.dataset.commerce), champ = document.getElementById('commerce-nom-champ');
    if (!c || !champ) return;
    rangNom += 1;
    champ.value = proposerNom(state, 'commerce', c.id, rangNom, { sorte: c.sorte });
  },
  'commerce-nommer': (target) => {
    const c = commercesOuverts(state).find((x) => x.id === target.dataset.commerce), champ = document.getElementById('commerce-nom-champ');
    if (!c || !champ) return;
    const refus = nomRefus(champ.value);
    if (refus) { notify(refus, { kind: 'alerte' }); return; }
    // (I9e : en ligne, une commande du monde : nom.donner, au propriétaire)
    const r = enLigne ? executer('nom.donner', { quoi: 'commerce', texte: champ.value, id: c.id }) : renommer(state, 'commerce', champ.value, c.id);
    if (!r.ok) { notify(r.error, { kind: 'alerte' }); return; }
    persistState();
    const volet = document.getElementById('commerce-renommer');
    if (volet) volet.open = false;
    notify(`✏️ Le commerce s'appelle ${r.nom} : son enseigne le dit.`, { kind: 'info' });
    refresh();
  },
});

// (pour la fiche : l'artisan a-t-il un commerce ? js/ui/villageois.js)
export { commerceDuVillageois };
