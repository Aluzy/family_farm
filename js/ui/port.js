import { DATA, prixIle } from '../engine/catalog.js';
import { EPS } from '../engine/base.js';
import { sellableCount } from '../engine/market.js';
import { heuresPort, ouEstLePort, PORT, portOuvert, vendablesPort } from '../engine/port.js';
import { avancerBac, prendreAvisBac } from '../engine/bac.js';
import { setupPending } from '../engine/depart.js';
import { formatCoins, formatQty } from '../engine/format.js';
import { openStageWindow } from './stage-windows.js';
import { persistState } from './storage.js';
import { enLigne, state, tabAvailable } from './store.js';
import { refusPortIle } from '../engine/ile/village.js';
import { executer } from './commandes.js';
import { applyResult } from './game-actions.js';
import { pxText } from './pixel-art.js';
import { tel } from './consent.js';
import { morph, refresh } from './render.js';
import { notify } from './toasts.js';
import { registerActions } from './actions.js';
import { closeModal, openModal } from './modal.js';
import { lotBtn, shopSlot, slotsHtml } from './comptoir.js';
import { deposerDepuisParchemin } from './commande-voilier.js';

/* ---------- le port : la fenêtre du commerce (l'île à bâtir) ----------

   La fenêtre du commerce (la fenêtre « comptoir », menu latéral ; js/ui/stage-windows.js) est celle du port : sous
   la halle, au comptoir, on vend ce qu'on a (l'inventaire et le frigo), à prix fixe (prixIle). Le moteur :
   js/engine/port.js (portOuvert, la commande port.vendre). Le port ne vend rien ; il grandit par un projet du
   village (js/engine/ile/projets.js).
   - Au port (le personnage à PORT.PORTEE cases du comptoir, dans ses heures), les cases se vendent ; loin de lui,
     la fenêtre dit pourquoi (les cases restent visibles, pâlies, avec leurs prix).
   - Un appui sur le comptoir, sur la carte (js/carte/ferme/port-ile.js, comptoirTouche) : le personnage y va et la
     fenêtre s'ouvre (portComptoirDepuisCarte).
   - Le voilier (js/engine/bac.js) : watchBac, à chaque veille, le fait avancer et dit la commande de la semaine
     (js/engine/commande-voilier.js ; son parchemin : js/ui/commande-voilier.js). */

const PORT_TABS = [{ id: 'vendre', label: 'Vendre', icon: '💰' }];
const currentTab = () => PORT_TABS[0];

// La case du personnage sur la carte (-1 : pas de carte).
function ouPerso() {
  const S = window.FarmStage;
  return S && S.persoCase ? S.persoCase() : -1;
}

// Seules les unités entières se vendent (un demi-blé reste en stock).
const vendable = (item) => Math.floor(sellableCount(state, item) + EPS);

// Où en est le personnage : { ici (on commerce), texte }.
function presence() {
  const r = portOuvert(state, ouPerso());
  if (r.ok) return { ici: true, texte: `Te voilà au comptoir du port, sous la halle : vends ce que tu as en trop. Ouvert ${heuresPort()}.` };
  return { ici: false, texte: r.raison };
}

// En-tête : l'onglet en icône seule, et le « ? ».
export function portTabsHtml() {
  const cur = currentTab().id;
  return `<div class="inv-tabs" role="group" aria-label="${PORT.NOM}">${PORT_TABS
    .map((t) => `<button type="button" class="inv-tab${t.id === cur ? ' active' : ''}" data-action="comptoir-tab" data-tab="${t.id}" aria-pressed="${t.id === cur}" title="${t.label}" aria-label="${t.label}"><span aria-hidden="true">${t.icon}</span></button>`)
    .join('')}<button type="button" class="btn help-btn shop-help" data-action="port-aide" aria-label="Aide : ${currentTab().label}" title="Comment ça marche">?</button></div>`;
}

function bandeauHtml(p) {
  return `<div class="port-bandeau${p.ici ? ' ici' : ''}" role="status"><span aria-hidden="true" class="port-ico">${PORT.ICONE}</span><span class="port-texte">${p.texte}</span></div>`;
}

function venteSlot(item, ici) {
  const it = DATA.OBJETS[item], n = vendable(item), prix = prixIle(item);
  return shopSlot(it.icone, it.nom, `data-item="${item}"`, prix, pxText(String(n), 'light'), n < 1 || !ici,
    `${it.nom} : ${formatCoins(prix)} pièces l'unité, ${formatQty(n)} en stock`);
}

// L'onglet Vendre : tout ce qu'on a et qui se vend ; un appui ouvre sa fiche (×1, ×5, tout).
function vendreHtml(p) {
  return slotsHtml(vendablesPort(state).map((k) => venteSlot(k, p.ici)), 'Rien à vendre : récolte, cueille, fabrique, puis reviens.');
}

// La fenêtre (`fenetre` : dans la fenêtre flottante de la carte, les onglets sont dans son en-tête).
export function renderPort(fenetre = false) {
  const p = presence();
  // (la Pêche au trésor, le mini-jeu du port : sa fenêtre, js/ui/minijeux.js)
  const peche = `<div class="row port-peche"><button type="button" class="btn" data-action="stage-open" data-window="peche"><span aria-hidden="true">🎣</span> Pêche au trésor</button></div>`;
  const html = `${bandeauHtml(p)}${vendreHtml(p)}${peche}`;
  return fenetre ? html : `<h2>${PORT.ICONE} ${PORT.NOM}</h2>${portTabsHtml()}${html}`;
}

/* -- la fiche d'un article : ses lots, chacun avec son total (elle suit le jeu à chaque rendu) -- */

let fiche = null; // l'objet dont la fiche est ouverte

function ficheHtml(id) {
  const it = DATA.OBJETS[id], p = presence();
  const absent = p.ici ? '' : `<li>${p.texte}</li>`;
  const n = vendable(id), attrs = `data-action="port-vendre" data-item="${id}"`, prix = prixIle(id);
  const lots = [lotBtn(attrs, 1, '×1', `+${formatCoins(prix)} 💰`, n >= 1 && p.ici)];
  if (n >= 5) lots.push(lotBtn(attrs, 5, '×5', `+${formatCoins(5 * prix)} 💰`, p.ici));
  if (n > 1 && n !== 5) lots.push(lotBtn(attrs, n, `Tout (${n})`, `+${formatCoins(n * prix)} 💰`, p.ici));
  return `
    <div class="item-head"><span class="item-icon" aria-hidden="true">${it.icone}</span><span class="item-title"><strong id="item-title">${it.nom}</strong><span class="num">${formatCoins(prix)} 💰 l'unité</span></span></div>
    <ul class="item-lines"><li>En stock : ${formatQty(n)}</li>${absent}</ul>
    <div class="row item-actions lot-btns">${lots.join('')}</div>`;
}

function ouvrirFiche(id) {
  fiche = id;
  tel('modal', 'port');
  openModal(`
    <div class="item-body"></div>
    <div class="row"><button type="button" class="btn" data-action="close-modal">Fermer</button></div>`, { labelledBy: 'item-title', className: 'modal bois item-modal shop-modal port-modal' });
  renderPortModal();
}

// Appelé à chaque rendu (js/ui/render.js) : la fiche suit le jeu ; un article qu'on n'a plus à vendre la ferme.
export function renderPortModal() {
  const body = document.querySelector('#modal-root .port-modal .item-body');
  if (!body || !fiche) return;
  if (vendable(fiche) < 1) { fiche = null; closeModal(); return; }
  morph(body, ficheHtml(fiche));
}

function aideTexte() {
  return `${ouEstLePort()} Approche-toi du comptoir, sous la halle (touche-le : ton personnage y va). Le port t'achète tout ce que tu as et qui se vend (l'inventaire et le frigo), à prix fixe : touche un objet, choisis combien. Le prix est celui de l'île ; seule la note en étoiles d'une récolte ou d'un plat le fait monter.`;
}

/* ---------- la carte : le lieu du port, le comptoir touché ---------- */

// À chaque veille (js/ui/loop.js) : le bac (fiche I1c : watchBac).
export function watchPort() {
  watchBac();
}

// Le bac (fiche I1c) : ses passages (bac.js avancerBac : son arrivée, son départ), et ce qu'ils disent au joueur : la
// cloche et le mot à son arrivée ne se disent plus (leurs avis sont vidés sans bruit).
function watchBac() {
  if (!state || setupPending(state)) return;
  // (I9a2 : sur une île en ligne, le bac avance dans le pas du monde, chez chacun : la page n'en dit
  // que les avis, une fois chacun — la partie locale refaite les rend)
  const vivant = !!(enLigne && enLigne.vivante);
  const r = vivant ? { depart: false, arrivees: [] } : avancerBac(state);
  if (!r) return;
  // (le bac ne se dit plus : ni notification ni cloche ; ses avis sont vidés)
  const avis = prendreAvisBac(state);
  // (la commande de la semaine du voilier : apportée, manquée — commande-voilier.js)
  for (const a of avis) {
    if (a.quoi === 'hebdo') notify('⚓ Le voilier apporte la commande de la semaine : touche la caisse du ponton pour lire le parchemin.', { kind: 'info' });
    if (a.quoi === 'hebdo-manquee') notify(`⚓ La commande de la semaine ${a.semaine} n'a pas été remplie à temps : la caisse t'a été rendue.`, { kind: 'info' });
  }
  if (avis.length || r.depart || r.arrivees.length) { persistState(); refresh(); }
}

// Un appui sur le comptoir (le personnage y va) : la fenêtre du port.
export function portComptoirDepuisCarte() {
  // (pas encore ouvert : pourquoi, plutôt que rien ; l'île : le village pas encore fondé)
  if (!tabAvailable('comptoir')) {
    notify(`⚓ ${refusPortIle(state) || portOuvert(state, ouPerso()).raison || 'Le port n\'est pas encore ouvert.'}`, { kind: 'info' });
    return;
  }
  openStageWindow('comptoir');
}

/* ---------- actions ---------- */

registerActions({
  'port-fiche': (target) => ouvrirFiche(target.dataset.item),
  'port-aide': () => {
    const tab = currentTab();
    tel('modal', 'port-aide');
    openModal(`
      <h2 id="port-aide-titre"><span aria-hidden="true">${tab.icon}</span> ${tab.label}</h2>
      <p>${aideTexte()}</p>
      <div class="row"><button type="button" class="btn" data-action="close-modal">Fermer</button></div>`, { labelledBy: 'port-aide-titre', className: 'modal bois item-modal' });
  },
  // (la commande de la semaine du voilier : un dépôt dans la caisse du ponton, depuis son parchemin)
  'port-honorer': (target) => deposerDepuisParchemin(target),
  'port-vendre': (target) => {
    const item = target.dataset.item;
    const r = applyResult(executer('port.vendre', { objet: item, quantite: Math.max(1, Number(target.dataset.q) || 1), case: Math.max(0, ouPerso()) }));
    if (r.ok) notify(null, { cumul: { cle: `port-vente:${item}`, quantites: { n: r.sold, gain: r.gain }, texte: (t) => `Vendu au port : ${formatQty(t.n)} ${DATA.OBJETS[item].icone} (+${formatCoins(t.gain)} 💰)` } });
  },
});
