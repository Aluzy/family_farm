import { DATA } from '../engine/catalog.js';
import { EPS } from '../engine/base.js';
import { countItem } from '../engine/inventory.js';
import { actionsLeft } from '../engine/stamina.js';
import {
  allPlots, cropProduct, findPlot, harvestYield, isMature, maxStage, seedStock,
  growHoursLeft, seedLabel,
} from '../engine/crops.js';
import { executer } from './commandes.js';
import {
  canFeedHen, coopCapacity, coopUpgradeCost,
  cowCount, cowsOnHerbs, freeSheepPlaces, hensToFeed, herbStock, herbsOn, pastureCost,
  sheepCount, sheepToShear, siloCapacity, stableOccupied, strawMissing, auSilo, siloPlein, siloTotal,
  mangeoireCapacite, mangeoireStock, strawNeed, strawStock, wheatTotal, woolReady, coopUpgradeRefus, pastureRefus, stablePlaces,
} from '../engine/animals.js';
import { etatEtable, etatPoulailler, etatSilo } from '../engine/blocs.js';
import { GROUPE_MIN } from '../engine/automation.js';
import { plantableCropsFor } from '../engine/campaign.js';
import { formatCoins, formatNumber, formatQty } from '../engine/format.js';
import { arrosoirMode, enLigne, scytheMode, state } from './store.js';
import { tel } from './consent.js';
import { applyResult } from './game-actions.js';
import { artIcon, artPx, coopArtRow } from './animations.js';
import { pxGauge, pxText } from './pixel-art.js';
import { helpBtn } from './aide.js';
import { notify } from './toasts.js';
import { registerActions, SOMMEIL_MESSAGE } from './actions.js';
import { asleep } from '../engine/night.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { accord, canPay, costLabel, itemsText, plural } from './common.js';
import { chargesArrosoir } from '../engine/arrosoir.js';
import { closeModal, openModal } from './modal.js';
import { distributeurs } from '../engine/distributeur.js';
import { prixEnGros, refusEnGros } from '../engine/port.js';

/* ---------- Ferme : Silo et Poulailler ---------- */

// Le Silo en blocs de silo (etatSilo, blocs.js), le grenier de tous les grains (animals.js) : ce qu'il faut pour le
// bâtir, ou ce qu'il garde (chaque grain, la place qui reste), reprendre au sac, vendre en gros au voilier s'il est
// plein (port.js) ; il s'agrandit par un appui long (le mode Construire). Dans le cadre du Silo (lieu-silo).
function renderSiloBlocs() {
  const s = state.silo, e = etatSilo(state), S = DATA.ATELIER.SILO, o = DATA.OBJETS.bloc_silo, G = DATA.SILO.GROS;
  const enMain = countItem(state, 'bloc_silo');
  const stock = `<span class="muted">${o.icone} ${o.nom} : ${enMain} dans l'inventaire${enMain ? '' : ' (à fabriquer à l\'Atelier, onglet Matériaux)'}.</span>`;
  const nomsGrains = DATA.SILO.GRAINS.map((g) => DATA.OBJETS[g].nom.toLowerCase()).join(', ');
  if (!s.construit) {
    const lignes = e.conditions.map((c) => `<li class="${c.ok ? 'ok' : 'missing'}"><span aria-hidden="true">${c.ok ? '✅' : '❌'}</span> <span>${c.texte}</span></li>`).join('');
    return `
      <div class="card">
        <span class="card-title">Pour bâtir le Silo ${helpBtn('silo')}</span>
        <ul class="ingredients">${lignes}</ul>
        <span class="muted">Des blocs de silo posés dehors, côte à côte ; un bloc posé sur un autre rehausse sa colonne. Formé, il garde ${S.BLES_PAR_BLOC} grains par bloc : ${nomsGrains}.</span>
        ${stock}
      </div>`;
  }
  const cap = siloCapacity(state), total = siloTotal(state), plein = siloPlein(state), bonus = String(G.BONUS).replace('.', ',');
  const pct = cap > 0 ? Math.min(100, Math.round((total / cap) * 100)) : 0;
  const enCours = e.largeur - e.pleines.length;
  const hp = e.hauteurs.filter((h) => h >= S.HAUTEUR), h0 = Math.min(...hp), h1 = Math.max(...hp);
  const lignes = DATA.SILO.GRAINS.map((g) => {
    const d = DATA.OBJETS[g], n = auSilo(state, g), sac = countItem(state, g);
    const refus = refusEnGros(state, g);
    const gros = plein && n >= G.LOT
      ? `<button type="button" class="btn silo-gros" data-action="silo-gros" data-objet="${g}"${refus ? ` disabled title="${refus}"` : ''} aria-label="Vendre ${G.LOT} ${d.nom.toLowerCase()} en gros au voilier pour ${prixEnGros(state, g)} pièces">⛴️ ${G.LOT} → ${formatCoins(prixEnGros(state, g))}</button>`
      : '';
    return `<li class="silo-grain${n > 0 ? '' : ' vide'}">
        <span class="item-icon" aria-hidden="true">${d.icone}</span>
        <span class="silo-grain-nom"><strong>${d.nom}</strong><span class="muted">${formatQty(n)} au Silo${sac > 0 ? ` · 🎒 ${formatQty(sac)}` : ''}</span></span>
        <span class="silo-grain-btns">
          <button type="button" class="btn" data-action="silo-prendre" data-objet="${g}" data-q="10"${n > 0 ? '' : ' disabled'} aria-label="Reprendre ${Math.min(10, Math.floor(n)) || 10} ${d.nom.toLowerCase()} dans le sac">🎒 ${Math.min(10, Math.floor(n)) || 10}</button>
          ${gros}
        </span>
      </li>`;
  }).join('');
  const refusPort = plein ? DATA.SILO.GRAINS.map((g) => refusEnGros(state, g)).find((r) => r && !r.includes('il en faut')) : null;
  return `
    <div class="card">
      <span class="card-title">${formatQty(total)} / ${formatNumber(cap)} grains ${helpBtn('silo')}</span>
      <span class="bar" role="progressbar" aria-label="Remplissage du Silo" aria-valuemin="0" aria-valuemax="${cap}" aria-valuenow="${Math.round(total)}"><span class="bar-fill${plein ? ' warn' : ''}" style="width:${pct}%"></span></span>
      ${plein ? '<span class="chips"><span class="chip warn">Silo plein</span></span>' : ''}
      <span class="muted">${plein ? '⛴️ Le voilier achète en gros' : 'Plein, le voilier achète en gros'} : ${G.LOT} grains d'une sorte, ${bonus} fois le prix du port.</span>
      ${refusPort ? `<span class="muted">${refusPort}</span>` : ''}
    </div>
    <div class="card">
      <span class="card-title">Le grenier</span>
      <ul class="silo-grains">${lignes}</ul>
      <span class="muted">La récolte des grains y va d'elle-même. La cuisine et les semis y puisent, et les commerces du village y achètent au prix de l'île quand le coffre commun n'en a pas : c'est toi qu'ils paient.</span>
    </div>
    <div class="card">
      <span class="card-title">${e.blocs} blocs de silo</span>
      <span class="muted">${e.pleines.length} colonne${e.pleines.length > 1 ? 's' : ''} de ${h0 === h1 ? h0 : `${h0} à ${h1}`} blocs${enCours ? `, ${enCours} en construction (moins de ${S.HAUTEUR} blocs : elle${enCours > 1 ? 's' : ''} ne compte${enCours > 1 ? 'nt' : ''} pas encore)` : ''}. ${S.BLES_PAR_BLOC} grains par bloc. Pour l'agrandir : un appui long sur le silo, puis touche une colonne pour la rehausser (jusqu'à ${S.HAUTEUR_MAX} blocs) ou une case juste à côté pour l'élargir.</span>
      ${stock}
      <button type="button" class="btn" data-action="silo-agrandir">🔨 Agrandir le silo</button>
    </div>`;
}

export function renderSilo() {
  return renderSiloBlocs();
}

// La ferme générée : ce qu'il faut pour que le Poulailler (ou l'Étable) soit là (etatEnclos,
// blocs.js), et les cases libres de chaque côté.
function enclosChecklist(e, nom, unite) {
  const lignes = e.conditions.map((c) => `<li class="${c.ok ? 'ok' : 'missing'}"><span aria-hidden="true">${c.ok ? '✅' : '❌'}</span> <span>${c.texte}</span></li>`).join('');
  const place = e.piece ? `<span class="muted">Cases libres : ${e.libresPiece.length} dans ${nom}, ${e.enclos ? e.libresEnclos.length : 0} dans l'enclos (${unite} par case de chaque côté).</span>` : '';
  return `<ul class="ingredients">${lignes}</ul>${place}`;
}

// Le distributeur de grain du Poulailler (js/engine/distributeur.js) : son blé, ou ce qui manque
// pour qu'il marche ; rien sans distributeur posé.
function distributeurLigne() {
  const d = distributeurs(state)[0], D = DATA.DISTRIBUTEUR;
  if (!d) return '';
  if (!d.ok) return `<span class="alert">⚠️ ${D.NOM} : ${d.raison}</span>`;
  return `<span class="muted">${DATA.OBJETS.distributeur.icone} ${D.NOM} : ${d.grain} / ${d.capacite} 🌾. Chaque jour à ${D.HEURE} h, il nourrit les poules qui ne le sont pas encore ; jette-y du blé par son entonnoir.</span>`;
}

export function renderPoulailler() {
  const p = state.poulailler;
  if (!p.construit) {
    return `
      <div class="section-head"><h3>${artIcon('poulailler')}Poulailler</h3>${helpBtn('poulailler')}</div>
      <div class="card">
        <span class="card-title">Pour bâtir le Poulailler</span>
        ${enclosChecklist(etatPoulailler(state), 'le poulailler', 'une poule')}
        ${p.poules ? `<span class="alert">⚠️ Tes ${plural(p.poules, 'poule')} attendent : elles ne pondent pas tant que le Poulailler n'est pas complet.</span>` : ''}
      </div>`;
  }
  const cap = coopCapacity(state);
  const toFeed = hensToFeed(state);
  const noWheat = !canFeedHen(state);
  const up = coopUpgradeCost(state);
  // (la ferme générée : il faut aussi la place des poules du niveau suivant)
  const refus = coopUpgradeRefus(state);
  const upBtn =
    up === null
      ? '<button type="button" class="btn" disabled>Poulailler au niveau maximum</button>'
      : `<button type="button" class="btn" data-action="upgrade-poulailler"${canPay(up) && !refus ? '' : ' disabled'}>Agrandir : niveau ${p.niveau + 1}, ${DATA.POULAILLER.CAPACITE[p.niveau]} poules (${costLabel(up)})</button>${refus ? `<span class="muted">${refus}</span>` : ''}`;
  // Une ligne d'état, courte ; les règles (rations, ponte, niveaux) sont dans « ? ».
  let hint;
  if (p.poules > cap) hint = `<span class="alert">⚠️ ${plural(p.poules - cap, 'poule')} de trop pour la place : elles ne pondent pas.</span>`;
  else if (p.poules === 0) hint = '<span class="muted">Aucune poule : attire-en une avec un nid garni (Atelier, onglet Élevage).</span>';
  else if (toFeed === 0) hint = '<span class="muted">✅ Toutes nourries : elles pondront cette nuit.</span>';
  else if (noWheat) hint = '<span class="alert">⚠️ Pas assez de blé.</span>';
  else hint = '';
  return `
    <div class="section-head">
      <h3>${artIcon('poulailler')}Poulailler · niveau ${p.niveau}</h3>
      <span class="chips">${helpBtn('poulailler')}</span>
    </div>
    <div class="card">
      ${coopArtRow()}
      <span class="card-title"><span class="big" aria-label="Poules nourries sur total">🥚 ${p.nourries} / ${p.poules} nourries</span><span class="chips"><span class="chip num" title="Poules sur places">🐔 ${p.poules} / ${cap}</span><span class="chip num" title="Blé disponible">🌾 ${formatQty(wheatTotal(state))}</span></span></span>
      <span class="bar" role="progressbar" aria-label="Poules nourries" aria-valuemin="0" aria-valuemax="${p.poules}" aria-valuenow="${p.nourries}"><span class="bar-fill" style="width:${p.poules ? Math.round((p.nourries / p.poules) * 100) : 0}%"></span></span>
      ${hint}
      ${distributeurLigne()}
      <span class="device-actions">
        <button type="button" class="btn primary" data-action="feed-all"${toFeed > 0 && !noWheat ? '' : ' disabled'}>🌾 Nourrir tout</button>
        <button type="button" class="btn" data-action="feed-hen"${toFeed > 0 && !noWheat ? '' : ' disabled'}>Nourrir une poule</button>
      </span>
      ${upBtn}
    </div>`;
}

/* ---------- Ferme : Étable — moutons et vaches (state.paturage) ---------- */

// « 1 place », « 3 places ».
export function formatPlaces(n) {
  return `${plural(n, 'place', formatNumber(n))}`;
}

// « 1 paille », « 2 pailles ».
export function formatStraw(n) {
  return `${plural(n, 'paille', formatNumber(n))}`;
}

function sheepNumber(m) {
  return m.id.replace('mouton-', '');
}

// Numéro d'affichage d'une vache, sur le modèle de sheepNumber().
function cowNumber(v) {
  return v.id.replace('vache-', '');
}

// Animaux qui mangeront cette nuit avec la paille en stock : les moutons
// d'abord, puis les vaches, dans l'ordre de la liste (comme feedLivestock()) ;
// les premières vaches mangent les herbes de montagne, si l'Étable les leur
// donne (`alpage` : celles qui donneront du lait d'alpage).
function strawPlan() {
  const A = DATA.ANIMAUX;
  let left = strawStock(state);
  const fed = new Set();
  const alpage = new Set();
  for (const m of state.paturage.moutons) {
    if (left < A.mouton.pailleParNuit) continue;
    left -= A.mouton.pailleParNuit;
    fed.add(m.id);
  }
  let herbes = cowsOnHerbs(state);
  for (const v of state.paturage.vaches) {
    if (herbes > 0) {
      herbes -= 1;
      fed.add(v.id);
      alpage.add(v.id);
      continue;
    }
    if (left < A.vache.pailleParNuit) continue;
    left -= A.vache.pailleParNuit;
    fed.add(v.id);
  }
  fed.alpage = alpage;
  return fed;
}

// Les animaux de l'Étable en cartes carrées, deux par rangée : le dessin, le nom, ce qu'il
// donne cette nuit (laine qui avance, lait) et, pour un mouton prêt, « Tondre ». Les règles
// (paille, laine, lait) sont dans « ? ».
function sheepCard(m, fed) {
  const M = DATA.ANIMAUX.mouton;
  const ready = woolReady(m);
  const woolPct = Math.round((m.laine / M.joursLaine) * 100);
  const willEat = fed.has(m.id);
  const etat = ready ? '🧶 Prêt à tondre' : willEat ? `Laine ${m.laine} / ${M.joursLaine}` : '⚠️ Sans paille';
  return `
    <article class="card animal-card ancre${ready ? ' ready' : ''}${willEat || ready ? '' : ' hungry'}" id="animal-${m.id}" title="${ready ? 'Laine prête' : `Laine : ${m.laine} / ${M.joursLaine} nuits nourri${willEat ? '' : ' · pas de paille pour lui cette nuit'}`}">
      <span class="animal-art">${artPx([ready ? 'sheep-wool' : 'sheep-shorn'], '', `${m.id}-${ready ? 'laine' : 'tondu'}`, 'grow')}</span>
      <strong>Mouton n°${sheepNumber(m)}</strong>
      <span class="animal-state${willEat || ready ? '' : ' alert'}">${etat}</span>
      ${ready
        ? `<button type="button" class="btn primary" data-action="shear" data-id="${m.id}">✂️ Tondre</button>`
        : `<span class="bar" role="progressbar" aria-label="Laine" aria-valuemin="0" aria-valuemax="${M.joursLaine}" aria-valuenow="${m.laine}"><span class="bar-fill warn" style="width:${woolPct}%"></span></span>`}
    </article>`;
}

// Carte d'une vache : pas de laine, son lait vient la nuit même où elle mange
// (du lait d'alpage si elle mange des herbes de montagne).
function cowCard(v, fed) {
  const willEat = fed.has(v.id);
  const alpage = fed.alpage && fed.alpage.has(v.id);
  const lait = DATA.OBJETS[DATA.ANIMAUX.vache.laitAlpage];
  const etat = alpage ? `${lait.icone} ${lait.nom} cette nuit` : willEat ? '🥛 Lait cette nuit' : '⚠️ Sans paille';
  return `
    <article class="card animal-card ancre${willEat ? '' : ' hungry'}" id="animal-${v.id}">
      <span class="animal-art">${artPx(['cow'], '', v.id, 'grow')}</span>
      <strong>Vache n°${cowNumber(v)}</strong>
      <span class="animal-state${willEat ? '' : ' alert'}">${etat}</span>
    </article>`;
}

// Carte « Herbes de montagne » de l'Étable : le stock (une trouvaille de la
// montagne) et le bouton qui les donne (ou non) aux vaches, chaque nuit, à la
// place de leur paille : elles donnent alors du lait d'alpage.
function herbsCard(cCount) {
  const herbes = DATA.OBJETS[DATA.PATURAGE.HERBES];
  const lait = DATA.OBJETS[DATA.ANIMAUX.vache.laitAlpage];
  const stock = herbStock(state);
  const on = herbsOn(state);
  const n = cowsOnHerbs(state);
  // (les herbes se cueilleront dans les prés de montagne du grand monde : d'ici là, la carte ne
  // sert qu'à finir le stock)
  if (!stock && !on) return '';
  const parVache = DATA.ANIMAUX.vache.herbesParNuit;
  let etat;
  if (!on) etat = `<span class="muted">Les vaches mangent leur paille. Nourries aux herbes (${formatNumber(parVache)} par vache et par nuit, à la place de la paille), elles donnent du ${lait.nom.toLowerCase()}.</span>`;
  else if (!cCount) etat = '<span class="muted">Pas de vache à nourrir.</span>';
  else if (n > 0) etat = `<span>${lait.icone} ${plural(n, 'vache')} au ${lait.nom.toLowerCase()} cette nuit${n < cCount ? ` ; les autres mangent leur paille` : ''}.</span>`;
  else etat = '<span class="alert">Plus d\'herbes : les vaches reprennent leur paille.</span>';
  return `
    <div class="card ancre" id="etable-herbes">
      <span class="card-title"><span><span aria-hidden="true">${herbes.icone}</span> ${herbes.nom} : <span class="num">${formatNumber(stock)}</span></span><span class="chip${on ? ' badge' : ''}">${on ? '✅ données aux vaches' : 'pas données'}</span></span>
      ${etat}
      <button type="button" class="btn${on ? '' : ' primary'}" data-action="cow-herbs" data-on="${on ? '0' : '1'}" aria-pressed="${on}"${on || cCount ? '' : ' disabled'}>${on ? '🌾 Revenir à la paille' : `${herbes.icone} Nourrir les vaches aux herbes`}</button>
    </div>`;
}

// Section « Moutons et vaches » de l'Étable. (Le nom de la fonction et
// state.paturage sont historiques.) L'essentiel seulement : places, paille, animaux ; les
// règles sont dans « ? ».
export function renderPaturage() {
  const p = state.paturage;
  const P = DATA.PATURAGE;
  const M = DATA.ANIMAUX.mouton;
  const V = DATA.ANIMAUX.vache;
  const straw = DATA.OBJETS[P.NOURRITURE];
  if (!p.construit) {
    const betes = p.moutons.length + p.vaches.length;
    return `
      <div class="section-head"><h3>${artIcon('paturage')}Moutons et vaches</h3>${helpBtn('paturage')}</div>
      <div class="card">
        <span class="card-title">Pour bâtir l'Étable</span>
        ${enclosChecklist(etatEtable(state), 'l\'étable', 'une place')}
        ${betes ? `<span class="alert">⚠️ Tes ${plural(betes, 'bête')} attendent : elles ne donnent rien tant que l'Étable n'est pas complète.</span>` : ''}
      </div>`;
  }
  const sCount = sheepCount(state);
  const cCount = cowCount(state);
  const sFree = freeSheepPlaces(state);
  const cost = pastureCost(state);
  const occupied = stableOccupied(state);
  // (la ferme générée : les places achetées, bornées par les cases libres ; refus : pas la place d'une de plus)
  const places = stablePlaces(state), refus = pastureRefus(state);
  const pct = places > 0 ? Math.min(100, Math.round((occupied / places) * 100)) : 0;
  const ready = sheepToShear(state);
  const need = strawNeed(state);
  const stock = strawStock(state);
  const missing = strawMissing(state);
  const fed = strawPlan();
  let hint = '';
  if (sCount === 0 && cCount === 0) hint = '<span class="muted">Aucun animal : une pierre à sel et du foin (Atelier, onglet Élevage) en font venir.</span>';
  else if (occupied > places) hint = '<span class="alert">⚠️ Des bêtes de trop pour la place : elles ne donnent rien.</span>';
  else if (sFree === 0) hint = '<span class="alert">⚠️ Plus de place : achètes-en une.</span>';
  // Les places s'achètent à la suite, tant que les pièces suffisent (voir buyPasture()).
  const buyOk = canPay(cost) && !refus;
  return `
    <div class="section-head">
      <h3>${artIcon('paturage')}Moutons et vaches · ${formatPlaces(places)}</h3>
      <span class="chips">${ready > 0 ? `<span class="chip badge">🧶 ${ready} à tondre</span>` : ''}${helpBtn('paturage')}</span>
    </div>
    <div class="card">
      <span class="card-title"><span class="big" aria-label="Moutons et vaches">${M.icone} ${sCount} · ${V.icone} ${cCount}</span><span class="chip num" title="Places occupées">${formatNumber(occupied)} / ${formatNumber(places)} places</span></span>
      <span class="bar" role="progressbar" aria-label="Places occupées" aria-valuemin="0" aria-valuemax="${places}" aria-valuenow="${occupied}"><span class="bar-fill${sFree === 0 ? ' warn' : ''}" style="width:${pct}%"></span></span>
      ${hint}
      <button type="button" class="btn" data-action="buy-pasture"${buyOk ? '' : ' disabled'}>Acheter une place (${costLabel(cost)})</button>${refus ? `<span class="muted">${refus}</span>` : ''}
    </div>
    <div class="card ancre" id="etable-paille">
      <span class="card-title"><span><span aria-hidden="true">${straw.icone}</span> Paille : <span class="num">${formatQty(stock)} / ${formatQty(need)}</span> pour cette nuit</span><span class="chip${missing > 0 ? ' warn' : ''}">${missing > 0 ? `⚠️ il en manque ${formatNumber(missing)}` : '✅ assez'}</span></span>
      ${missing > 0 ? `<span class="alert">Fauche l'herbe haute de la carte (la faux) et jette ses fibres dans la botteleuse : ${DATA.BOTTELEUSE.FIBRES} fibres font une botte de ${formatStraw(DATA.BOTTELEUSE.PAILLE)}.</span>` : ''}
      <span class="muted" id="etable-mangeoire">Mangeoire : <span class="num">${formatQty(mangeoireStock(state))} / ${formatQty(mangeoireCapacite())}</span> ${straw.icone}. Les bêtes y mangent d'abord. Le villageois qui s'occupe des bêtes la remplit avec la paille du coffre posé au bout d'une botteleuse.</span>
      <button type="button" class="btn" data-action="mangeoire-remplir"${mangeoireStock(state) < mangeoireCapacite() && countItem(state, DATA.PATURAGE.NOURRITURE) > 0 ? '' : ' disabled'}>${straw.icone} Remplir la mangeoire</button>
    </div>
    ${herbsCard(cCount)}
    ${sCount + cCount > 0 ? `<div class="animal-grid ancre" id="etable-animaux">${p.moutons.map((m) => sheepCard(m, fed)).join('')}${p.vaches.map((v) => cowCard(v, fed)).join('')}</div>` : ''}`;
}

// Pastille « Automatique » : les tâches que l'Arbre des technologies automatise ici.
// Arbre v2 (Outils de jardin) : « Arroser tout » et « Récolter tout ».
// Fluidité (FLU-09, FLU-10, FLU-11) : « Planter partout », « Arroser tout » et « Récolter
// tout », dès le niveau 1, avec leur coût (eau, gestes) ; un bouton qui ne peut pas servir
// dit pourquoi, en toutes lettres.
export function groupButtons(lieu) {
  const plots = allPlots(state).filter((p) => p.lieu === lieu);
  const vides = plots.filter((p) => !p.culture).length;
  const aArroser = plots.filter((p) => p.culture && !p.arrose && !isMature(p));
  const murs = plots.filter((p) => p.culture && isMature(p)).length;
  const btns = [];
  const notes = [];
  if (vides) {
    btns.push(`<button type="button" class="btn" data-action="plant-all-open" data-lieu="${lieu}">🌱 Planter partout (${plural(vides, 'vide')})</button>`);
  }
  if (aArroser.length) {
    const gestes = actionsLeft(state, 'arroser');
    let manque = '';
    // (les charges de l'arrosoir, une par parcelle : F5 ; un geste d'arrosoir par parcelle : F20)
    if (chargesArrosoir(state) < aArroser.length) manque = `Il manque ${plural(aArroser.length - chargesArrosoir(state), 'charge')} d'arrosoir pour tout arroser : remplis-le au puits.`;
    else if (gestes < aArroser.length) manque = `Il manque ${plural(aArroser.length - gestes, 'geste')} d'arrosoir pour tout arroser : un repas les relance.`;
    btns.push(`<button type="button" class="btn" data-action="water-all" data-lieu="${lieu}"${manque ? ' disabled' : ''}>💧 Arroser tout (${aArroser.length} · 🚿 ${plural(aArroser.length, 'geste')})</button>`);
    if (manque) notes.push(manque);
  }
  if (murs) {
    btns.push(`<button type="button" class="btn" data-action="harvest-all" data-lieu="${lieu}">🧺 Récolter tout (${murs})</button>`);
  }
  return btns.join('') + notes.map((n) => `<span class="muted group-note">${n}</span>`).join('');
}

// FLU-09 : choix de la culture pour toutes les parcelles vides d'un lieu.
function openPlantAllModal(lieu) {
  tel('modal', 'plant');
  const vides = allPlots(state).filter((p) => p.lieu === lieu && !p.culture).length;
  const rows = plantableCropsFor(state, lieu)
    .map((c) => {
      const def = DATA.CULTURES[c];
      const n = seedStock(state, c);
      const stock = seedLabel(c);
      return `
        <button type="button" class="btn plant-choice" data-action="plant-all" data-lieu="${lieu}" data-crop="${c}"${n >= 1 ? '' : ' disabled'}>
          <span>${def.icone} ${def.nom}</span>
          <span class="muted">${stock} : ${formatQty(n)} pour ${plural(vides, 'parcelle')} · ${def.stades} jours</span>
        </button>`;
    })
    .join('');
  openModal(`
    <h2 id="plant-title">🌱 Planter partout</h2>
    <p class="muted">La même culture sur les ${plural(vides, 'parcelle')} ${accord(vides, 'vide')}, autant que tes graines le permettent.</p>
    <div class="stack">${rows}</div>
    <button type="button" class="btn" data-action="close-modal">Annuler</button>`, { labelledBy: 'plant-title' });
}

// Bouton d'icône : l'emoji devient son icône en pixel art ; le libellé est dans title / aria-label.
function iconBtn(emoji, label, attrs, { primary = false, done = false, disabled = false } = {}) {
  const cls = `btn icon-btn-px${primary ? ' primary' : ''}${done ? ' done' : ''}`;
  return `<button type="button" class="${cls}" ${attrs} title="${label}" aria-label="${label}"${disabled ? ' disabled' : ''}>${emoji}</button>`;
}

// Fiche d'une parcelle : « #n », la culture et son icône, une jauge en cases (une par stade,
// sans texte) et des boutons d'icônes (arroser ou récolter).
export function plotCard(p, n) {
  const head = (name, emoji) =>
    `<span class="plot-head"><span class="plot-num" role="img" aria-label="Parcelle ${n}">${pxText(`#${n}`)}</span><span class="plot-name">${name}</span>${emoji ? `<span class="plot-ico" aria-hidden="true">${emoji}</span>` : ''}</span>`;
  if (!p.culture) {
    const seedsAvailable = plantableCropsFor(state, p.lieu).some((c) => seedStock(state, c) > 0);
    return `
      <div class="card plot ancre empty" id="plot-${p.id}">
        ${head('Vide', '')}
        ${pxGauge(0, 4, 'Parcelle vide', 'off')}
        <span class="plot-btns">${iconBtn('🌱', seedsAvailable ? 'Planter' : 'Planter : aucune graine', `data-action="plant-open" data-id="${p.id}"`, { primary: true, disabled: !seedsAvailable })}</span>
      </div>`;
  }
  const def = DATA.CULTURES[p.culture];
  const max = maxStage(p);
  const mature = isMature(p);
  const etat = mature ? 'mûre' : `stade ${p.stade} sur ${max}`;
  let main;
  if (mature) {
    const label = `Récolter : +${harvestYield(state, p.culture)} ${DATA.OBJETS[cropProduct(p.culture)].nom.toLowerCase()}`;
    main = iconBtn('🧺', label, `data-action="harvest" data-id="${p.id}"`, { primary: true });
  } else {
    // (une charge d'arrosoir par parcelle : F5)
    const noWater = chargesArrosoir(state) < 1;
    const reste = growHoursLeft(state, p);
    const label = p.arrose ? `Arrosée : un stade dans ${Math.max(1, Math.ceil(reste))} h` : noWater ? 'Arroser : remplis l\'arrosoir au puits' : 'Arroser';
    main = iconBtn('💧', label, `data-action="water" data-id="${p.id}"`, { done: p.arrose, disabled: p.arrose || noWater });
  }
  return `
    <div class="card plot ancre${mature ? ' mature' : ''}" id="plot-${p.id}" title="${def.nom} : ${etat}">
      ${head(def.nom, def.icone)}
      ${pxGauge(p.stade, max, `Croissance : ${etat}`, mature ? 'full' : '')}
      <span class="plot-btns">${main}</span>
    </div>`;
}

// Choix de la graine à planter sur une parcelle vide.
function openPlantModal(plotId) {
  tel('modal', 'plant');
  const plot = findPlot(state, plotId);
  if (!plot || plot.culture) return;
  const rows = plantableCropsFor(state, plot.lieu)
    .map((c) => {
      const def = DATA.CULTURES[c];
      const n = seedStock(state, c);
      const stock = seedLabel(c);
      return `
        <button type="button" class="btn plant-choice" data-action="plant" data-id="${plotId}" data-crop="${c}"${n > 0 ? '' : ' disabled'}>
          <span>${def.icone} ${def.nom}</span>
          <span class="muted">${stock} : ${formatQty(n)} · ${def.stades} jours</span>
        </button>`;
    })
    .join('');
  openModal(`
    <h2 id="plant-title">🌱 Planter</h2>
    <p class="muted">Choisis ce que tu plantes sur cette parcelle.</p>
    <div class="stack">${rows}</div>
    <button type="button" class="btn" data-action="close-modal">Annuler</button>`, { labelledBy: 'plant-title' });
}

// Semer en glissant (js/farm-stage.js) : les terres vides tracées (`cases`, dans l'ordre) ; une
// fenêtre, une seule fois, pour choisir la graine, puis elles sont semées l'une après l'autre.
const parcellesDeCases = (cases) => {
  const plots = allPlots(state);
  return cases.map((c) => plots.find((p) => p.case === c)).filter((p) => p && !p.culture);
};
const casesDe = (raw) => String(raw || '').split(',').map(Number).filter((t) => Number.isInteger(t));

function openPlantManyModal(cases) {
  const vides = parcellesDeCases(cases);
  if (!vides.length) return;
  const lieux = [...new Set(vides.map((p) => p.lieu))];
  const cultures = [...new Set(lieux.flatMap((l) => plantableCropsFor(state, l)))];
  if (!cultures.some((c) => seedStock(state, c) >= 1)) { notify('🌱 Aucune graine à semer : il en faut au Comptoir, ou d\'une récolte.', { son: 'erreur' }); return; }
  tel('modal', 'plant');
  const liste = vides.map((p) => p.case).join(',');
  const rows = cultures
    .map((c) => {
      const def = DATA.CULTURES[c];
      const n = seedStock(state, c);
      const ici = vides.filter((p) => def.lieux.includes(p.lieu)).length;
      const semees = Math.min(ici, Math.floor(n));
      return `
        <button type="button" class="btn plant-choice" data-action="plant-many" data-cases="${liste}" data-crop="${c}"${semees >= 1 ? '' : ' disabled'}>
          <span>${def.icone} ${def.nom}</span>
          <span class="muted">${seedLabel(c)} : ${formatQty(n)} pour ${plural(ici, 'parcelle')} · ${def.stades} jours</span>
        </button>`;
    })
    .join('');
  openModal(`
    <h2 id="plant-title">🌱 Semer ${plural(vides.length, 'parcelle')}</h2>
    <p class="muted">La même graine sur les terres tracées, dans l'ordre, autant que tes graines le permettent.</p>
    <div class="stack">${rows}</div>
    <button type="button" class="btn" data-action="close-modal">Annuler</button>`, { labelledBy: 'plant-title' });
}

function semerCases(cases, culture) {
  const def = DATA.CULTURES[culture];
  if (!def) return;
  const groupe = cases.length >= GROUPE_MIN;   // (un tracé : une action groupée, comme « Planter partout »)
  const plots = parcellesDeCases(cases).filter((p) => def.lieux.includes(p.lieu));   // (pas de graine des champs dans la Serre)
  // sur la carte, le personnage va semer (la file des gestes), dehors comme dans la Serre ; le reste tout de suite
  const restent = semerParLaCarte(plots, culture, groupe);
  let n = 0, raison = '';
  for (const p of restent) {
    const r = executer('potager.planter', { parcelle: p.id, culture });
    if (r.ok) { n += 1; continue; }
    raison = r.error;
    break;   // (plus de graines)
  }
  if (n) persistState();
  refresh();
  if (n) notify(`🌱 ${plural(n, 'parcelle')} de ${def.nom.toLowerCase()} ${accord(n, 'semée')}${raison ? ` · ${raison}` : ''}`);
  else if (raison) notify(raison, { son: 'erreur' });
}

// La file des gestes (js/carte/ferme/semis.js) : sur les terres de la ferme, une graine posée
// scintille sur chacune et le personnage va les semer une à une ; le jeu sème au geste
// (semerFromStage). Autant que les graines le permettent, en comptant celles qui
// attendent déjà. Dans la Serre, les mêmes gestes que dehors : ses parcelles ont aussi leur case.
// Renvoie les parcelles que la carte ne prend pas (sans case, pas de carte) : la page les sème
// tout de suite.
const SUR_LA_CARTE = ['potager', 'serre'];
function semerParLaCarte(plots, culture, groupe) {
  const S = window.FarmStage;
  const dehors = plots.filter((p) => SUR_LA_CARTE.includes(p.lieu) && Number.isInteger(p.case));
  const autres = plots.filter((p) => !dehors.includes(p));
  if (!dehors.length || !S || !S.semer || asleep(state)) return plots;
  const graines = Math.floor(seedStock(state, culture)) - S.semisEnAttente(culture);
  // (semer ne coûte pas de geste : F20 ; seules les graines bornent)
  const n = Math.min(dehors.length, graines);
  if (n <= 0) {
    notify(`Pas de graines : ${DATA.CULTURES[culture].nom}.`, { son: 'erreur' });
    return autres;
  }
  if (!S.semer(dehors.slice(0, n).map((p) => p.case), culture, groupe)) return plots;   // (la carte ne peut pas)
  if (n < dehors.length) notify(`🌱 ${plural(n, 'terre')} à semer · pas assez de graines pour les autres.`);
  return autres;
}

// La carte (semis.js) : arrivé sur la terre `c`, le personnage y sème `culture` : la graine part maintenant (`groupe` : la réduction de groupe d'un tracé). false : refusé
// (le message est donné), ou plus rien à faire là.
export function semerFromStage(c, culture, groupe) {
  if (asleep(state)) { notify(SOMMEIL_MESSAGE); return false; }
  const p = allPlots(state).find((q) => q.case === c && SUR_LA_CARTE.includes(q.lieu));
  if (!p || p.culture) return false;
  const r = executer('potager.planter', { parcelle: p.id, culture });
  if (!r.ok) { notify(r.error, { son: 'erreur' }); return false; }
  persistState();
  refresh();
  const def = DATA.CULTURES[culture];
  notify(null, { cumul: { cle: 'semis-' + culture, quantites: { n: 1 }, texte: (t) => `🌱 ${plural(t.n, 'parcelle')} de ${def.nom.toLowerCase()} ${accord(t.n, 'semée')}` } });
  return true;
}

// La carte : le personnage récolte la parcelle `id` à son geste (la file des gestes, js/carte/ferme/semis.js
// recolterParcelle) : la récolte va droit dans l'inventaire (il est déjà sur place), la bulle « +x » la montre.
// → le résultat, ou null (refusée : le message).
export function recolterFromStage(id) {
  if (asleep(state)) { notify(SOMMEIL_MESSAGE); return null; }
  const r = executer('potager.recolter', { parcelle: String(id), direct: true });
  if (!r.ok) { notify(r.error, { son: 'erreur' }); return null; }
  persistState();
  refresh();
  return r;
}

function harvestToast(result) {
  return `Récolte : ${itemsText(result.items, 'gain')}`;
}

/* ---------- actions de cet écran (voir ui/actions.js) ---------- */

registerActions({
  'plant-open': (target) => {
    openPlantModal(target.dataset.id);
  },
  'plant': (target) => {
    closeModal();
    // sur la carte, le personnage va la semer (la file des gestes) ; sinon, tout de suite
    const plot = findPlot(state, target.dataset.id);
    if (plot && !plot.culture && DATA.CULTURES[target.dataset.crop] && !semerParLaCarte([plot], target.dataset.crop, false).length) return;
    applyResult(executer('potager.planter', { parcelle: target.dataset.id, culture: target.dataset.crop }));
  },
  'water': (target) => {
    if (!arrosoirMode) return;   // (on n'arrose que l'arrosoir pris : la roue des outils)
    applyResult(executer('potager.arroser', { parcelle: target.dataset.id }));
  },
  'harvest': (target) => {
    // (E-5 : en ligne, la récolte va droit au coffre commun, sans attendre le personnage)
    const result = applyResult(executer('potager.recolter', { parcelle: target.dataset.id, ...(enLigne ? { direct: true } : {}), ...(scytheMode ? { faux: true } : {}) }));
    // version 1.18 : ce qui attend le personnage s'annonce par sa bulle, au ramassage
    // fiche 10 : récolter parcelle après parcelle cumule la récolte dans une seule notification
    if (result.ok && !result.aRamasser) notify(null, { cumul: { cle: 'recolte', quantites: result.items, texte: (t) => harvestToast({ items: t }) } });
  },



  'upgrade-poulailler': () => {
    applyResult(executer('poulailler.agrandir', {}));
  },
  'feed-hen': () => {
    const result = applyResult(executer('poules.nourrir', {}));
    // fiche 10 : « Nourrir une poule » répété compte les poules nourries
    if (result.ok) notify(null, { cumul: { cle: 'nourrir-poule', quantites: { n: 1 }, texte: (t) => `🌾 ${t.n > 1 ? `${plural(t.n, 'poule')} nourries` : 'Une poule nourrie'} (1 blé pour 2 poules)` }, son: 'grain' });
  },
  // (le grenier : reprendre du grain dans le sac ; vendre un lot en gros au voilier, le Silo plein)
  'silo-prendre': (target) => {
    const r = applyResult(executer('silo.reprendre', { objet: target.dataset.objet, quantite: Number(target.dataset.q) || 10 }));
    if (r.ok) notify(`🎒 ${formatQty(r.n)} ${DATA.OBJETS[target.dataset.objet].nom.toLowerCase()} repris du Silo.`);
  },
  'silo-gros': (target) => {
    const r = applyResult(executer('silo.gros', { objet: target.dataset.objet }));
    if (r.ok) notify(`⛴️ Le voilier emporte ${r.sold} ${DATA.OBJETS[target.dataset.objet].nom.toLowerCase()} : +${formatCoins(r.gain)}.`);
  },
  'feed-all': () => {
    const result = applyResult(executer('poules.toutNourrir', {}));
    if (result.ok) {
      notify(`${plural(result.nourries, 'poule')} ${accord(result.nourries, 'nourrie')}.`, { son: 'grain' });
    }
  },

  'buy-pasture': () => {
    const result = applyResult(executer('etable.place', {}));
    if (result.ok) notify(`Place achetée : ${formatPlaces(result.places)} au total (−${formatCoins(result.cost)} 💰)`);
  },
  'mangeoire-remplir': () => {
    const result = applyResult(executer('etable.mangeoire', {}));
    if (result.ok) notify(`${DATA.OBJETS[DATA.PATURAGE.NOURRITURE].icone} ${formatQty(result.versees)} paille dans la mangeoire : ${formatQty(result.mangeoire)} / ${formatQty(mangeoireCapacite())}.`);
  },
  'cow-herbs': (target) => {
    const result = applyResult(executer('etable.herbes', { oui: target.dataset.on === '1' }));
    if (result.ok) notify(result.herbes ? `${DATA.OBJETS[DATA.PATURAGE.HERBES].icone} Les vaches mangeront les herbes de montagne : lait d'alpage cette nuit.` : '🌾 Les vaches reviennent à la paille.');
  },
  'shear': (target) => {
    const result = applyResult(executer('etable.tondre', { mouton: String(target.dataset.id || '') }));
    if (result.ok && !result.aRamasser) notify(`✂️ Tonte : +${result.laine} 🧶`, { son: 'tonte' });
  },
  'plant-many-open': (target) => {
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    openPlantManyModal(casesDe(target.dataset.cases));
  },
  'plant-many': (target) => {
    closeModal();
    if (asleep(state)) { notify(SOMMEIL_MESSAGE); return; }
    semerCases(casesDe(target.dataset.cases), target.dataset.crop);
  },
  'plant-all-open': (target) => {
    openPlantAllModal(target.dataset.lieu);
  },
  'plant-all': (target) => {
    closeModal();
    const result = applyResult(executer('potager.toutPlanter', { lieu: target.dataset.lieu, culture: target.dataset.crop }));
    if (result.ok) {
      const def = DATA.CULTURES[target.dataset.crop];
      const reste = result.vides - result.plantees;
      notify(`🌱 ${plural(result.plantees, 'parcelle')} de ${def.nom.toLowerCase()} ${accord(result.plantees, 'plantée')}${reste ? ` · ${plural(reste, 'restée')} ${accord(reste, 'vide')} : ${result.raison}` : ''}`);
    }
  },
  'water-all': (target) => {
    applyResult(executer('potager.toutArroser', { lieu: target.dataset.lieu }));
  },
  'harvest-all': (target) => {
    const result = applyResult(executer('potager.toutRecolter', { lieu: target.dataset.lieu, ...(enLigne ? { direct: true } : {}) }));
    if (result.ok && !result.aRamasser) notify(`🧺 ${itemsText(result.items)}`);
  },
});
