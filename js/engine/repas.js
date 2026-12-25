import { DATA } from './catalog.js';
import { fail } from './devices.js';
import { addItem, countItem, isPerishable, keepLots, lotList, placeDansLeSac, penalite, pullLots, pushLots, rentrerLots, sacLimite, tirerLots } from './inventory.js';
import { mainCharacter } from './depart.js';
import { cibleBonheur, dishHappiness, memberHappiness, setHappiness, versCible } from './bonheur.js';
import { noter } from './journal.js';
import { faimAidePct, faimMarchePct } from './equipement.js';
import { clockHours, nightActive } from './clock.js';
import { memoEnLot } from './blocs.js';

/* ---------- la boîte à nourriture et la faim de la famille (FAMILLE.FAIM) ---------- */

// Chaque membre de la famille, sauf le personnage principal (qui a son énergie, stamina.js), a
// une jauge m.energie de 0 à FAIM.MAX. Elle baisse quand il marche sur la carte (marcherMembre)
// ou qu'il aide (depenserMembre) ; arrivée à FAIM.SEUIL, il mange jusqu'à MAX (repasStep) :
// au réfrigérateur s'il est construit, sinon dans la boîte à nourriture posée dans le foyer.
// Ce que la famille mange dans la journée s'additionne dans state.repasJour, que la nuit
// recopie dans son compte rendu (feedFamily) : bonheur des plats, réveil.

const F = () => DATA.FAMILLE.FAIM;
const B = () => DATA.ATELIER.BOITE;

// Ce que rend un aliment, à la famille comme au personnage : son énergie ÷ MANGER_DIVISEUR,
// + MANGER_BONUS %, arrondie au-dessus. 0 pour ce qui ne se mange pas.
export function valeurAliment(item) {
  const def = DATA.OBJETS[item];
  if (!def || !def.mangeable) return 0;
  const P = DATA.PERSONNAGE;
  return Math.ceil((def.energie * (100 + P.MANGER_BONUS)) / (P.MANGER_DIVISEUR * 100));
}

/* -- les jauges -- */

// Jauge d'un membre (MAX tant qu'il n'a rien dépensé).
export function jaugeMembre(m) {
  return m && typeof m.energie === 'number' && Number.isFinite(m.energie) ? m.energie : F().MAX;
}

function setJauge(m, v) {
  m.energie = Math.max(0, Math.min(F().MAX, Math.round(v * 100) / 100));
}

// Un repas partagé avec des invités (js/engine/invitations.js) : la famille, à table, a mangé à sa faim.
export function rassasierFamille(state) {
  for (const m of mangeurs(state)) setJauge(m, F().MAX);
}

// Les membres qui mangent à la boîte : tous sauf le personnage principal.
export function mangeurs(state) {
  const p = mainCharacter(state);
  return ((state.famille && state.famille.membres) || []).filter((m) => m !== p);
}

// Jauge moyenne de ces membres (en %, entière) ; 100 sans eux.
export function jaugeFamille(state) {
  const m = mangeurs(state);
  return m.length ? Math.floor(m.reduce((t, x) => t + jaugeMembre(x), 0) / m.length) : 100;
}

function membre(state, id) {
  return mangeurs(state).find((m) => m.id === id) || null;
}

// Le membre `id` dépense `points` de sa jauge (une aide, par exemple).
export function depenserMembre(state, id, points) {
  const m = membre(state, id);
  if (!m || !(points > 0)) return 0;
  setJauge(m, jaugeMembre(m) - points);
  return jaugeMembre(m);
}

// Le membre `id` a marché `px` pixels sur la carte : 1 point tous les PX_PAR_POINT pixels (fiche 11 :
// moins avec ses bottes, equipement.js faimMarchePct).
export function marcherMembre(state, id, px) {
  return depenserMembre(state, id, ((Number(px) || 0) / F().PX_PAR_POINT) * (faimMarchePct(state, id) / 100));
}

// Le membre `id` a aidé (FAIM.AIDE points ; fiche 11 : moins avec son tablier, faimAidePct).
export function aiderMembre(state, id, points = F().AIDE) {
  return depenserMembre(state, id, (points * faimAidePct(state, id)) / 100);
}

/* -- la boîte -- */

export function boiteItems(state) {
  if (!state.boite || typeof state.boite !== 'object') state.boite = { items: {} };
  if (!state.boite.items || typeof state.boite.items !== 'object') state.boite.items = {};
  return state.boite.items;
}

export function boiteCount(state, item) {
  return lotList(boiteItems(state), item).reduce((t, l) => t + l.qty, 0);
}

// Ce que contient la boîte : { item: quantité }.
export function boiteCounts(state) {
  const out = {};
  for (const item of Object.keys(boiteItems(state))) {
    const n = boiteCount(state, item);
    if (n > 0) out[item] = n;
  }
  return out;
}

// La boîte est-elle posée sur la carte ?
export function boitePosee(state) {
  // (I9d : une fois par pas du monde, blocs.js memoEnLot)
  return memoEnLot(state, 'boitePosee', () => Object.values(state.blocs || {}).includes('boite_nourriture') || Object.values(state.etage || {}).includes('boite_nourriture'));
}

// Combien d'unités de `item` peuvent encore entrer dans la boîte (PLATS aliments différents,
// QUANTITE de chacun).
export function placeBoite(state, item) {
  const def = DATA.OBJETS[item];
  if (!def || !def.mangeable) return 0;
  const counts = boiteCounts(state);
  if (!counts[item] && Object.keys(counts).length >= B().PLATS) return 0;
  return Math.max(0, B().QUANTITE - (counts[item] || 0));
}

// Met `qty` unités de `item` de l'inventaire dans la boîte (les plus anciennes d'abord).
export function deposerBoite(state, item, qty = 1) {
  const def = DATA.OBJETS[item];
  if (!def || !def.mangeable) return fail('Seuls les aliments vont dans la boîte.');
  // (fiche I3e : la boîte rendue commune au village sert encore, le réfrigérateur acheté)
  if (state.frigo && state.frigo.construit && rangementCommun(state) !== 'boite') return fail('La famille mange au réfrigérateur.');
  if (!countItem(state, item)) return fail(`Plus de ${def.nom.toLowerCase()} dans l'inventaire.`);
  const place = placeBoite(state, item);
  if (!place) return fail(boiteCount(state, item) ? `La boîte a déjà ${B().QUANTITE} ${def.nom.toLowerCase()}.` : `La boîte a déjà ${B().PLATS} aliments différents.`);
  const n = Math.min(place, countItem(state, item), Math.max(1, Math.floor(Number(qty) || 1)));
  const pulled = tirerLots(state, item, n);
  const lots = lotList(boiteItems(state), item);
  pushLots(lots, pulled);
  boiteItems(state)[item] = lots;
  return { ok: true, moved: n };
}

// Reprend `qty` unités de `item` de la boîte dans l'inventaire.
export function reprendreBoite(state, item, qty = 1) {
  const voulu = Math.min(boiteCount(state, item), Math.max(1, Math.floor(Number(qty) || 1)));
  if (!(voulu > 0)) return fail('Il n\'y en a pas dans la boîte.');
  // (seulement ce qui tient dans le sac : js/engine/rangement.js)
  const n = sacLimite(state) ? Math.min(voulu, placeDansLeSac(state, item)) : voulu;
  if (n <= 0) return fail('Ton sac est plein.');
  const lots = lotList(boiteItems(state), item);
  const pulled = pullLots(lots, n);
  keepLots(boiteItems(state), item, lots);
  rentrerLots(state, item, pulled);
  return { ok: true, moved: n };
}

// Tout le contenu de la boîte revient dans l'inventaire (la boîte reprise, le frigo construit).
export function viderBoite(state) {
  const counts = boiteCounts(state);
  for (const [item, n] of Object.entries(counts)) reprendreBoite(state, item, n);
  return counts;
}

// Le réfrigérateur construit : la boîte posée et son contenu reviennent dans l'inventaire. (Fiche I3e : sauf la boîte
// rendue commune au village, qui reste son garde-manger ; la famille mange au réfrigérateur.)
export function rangerBoite(state) {
  if (rangementCommun(state) === 'boite') return { contenu: {}, boite: false };
  const contenu = viderBoite(state);
  let boite = false;
  // (en bas ou à l'étage)
  for (const cle of ['blocs', 'etage']) {
    for (const [tile, sorte] of Object.entries(state[cle] || {})) {
      if (sorte !== 'boite_nourriture') continue;
      delete state[cle][tile];
      addItem(state, 'boite_nourriture', 1);
      boite = true;
    }
  }
  return { contenu, boite };
}

/* -- les repas -- */

// Où la famille mange : 'frigo' (le réfrigérateur construit), 'boite' (la boîte posée), ou
// null (rien où manger).
export function sourceRepas(state) {
  if (state.frigo && state.frigo.construit) return 'frigo';
  return boitePosee(state) ? 'boite' : null;
}

function rangement(state, source) {
  if (source === 'frigo') return state.frigo.items || (state.frigo.items = {});
  if (source === 'boite') return boiteItems(state);
  return null;
}

// Fiche I3e (garde-manger.js) : le rangement que le joueur a rendu commun au village ('boite' | 'frigo'), s'il est là ;
// null sinon (ou le chantier éteint).
export function rangementCommun(state) {
  const g = state && state.gardeManger;
  if (!g || typeof g !== 'object' || !g.commun) return null;
  if (g.sorte === 'frigo') return state.frigo && state.frigo.construit ? 'frigo' : null;
  if (g.sorte === 'boite') return boitePosee(state) ? 'boite' : null;
  return null;
}

// Où mangent les villageois : le garde-manger commun, sinon le rangement de la famille (sourceRepas).
export function sourceVillage(state) {
  return rangementCommun(state) || sourceRepas(state);
}

// Les lots d'un rangement ('boite' | 'frigo'), ou null.
export function rangementDe(state, source) {
  return rangement(state, source);
}

// Le prochain aliment d'un rangement : les aliments frais avant ce qui se garde (les conserves, les
// bocaux, la farine : la réserve), puis le plat qui rend le plus de bonheur, puis ce qui rend le plus.
function prochainAliment(store, platsSeuls = false) {
  let best = null;
  for (const item of Object.keys(store)) {
    const def = DATA.OBJETS[item];
    const lots = lotList(store, item);
    if (!def || !def.mangeable || lots.reduce((t, l) => t + l.qty, 0) <= 0) continue;
    if (platsSeuls && !(def.plat && def.energie > 0)) continue;
    const cle = [isPerishable(item) ? 0 : 1, -dishHappiness(item), -valeurAliment(item)];
    if (!best || cle[0] < best.cle[0] || (cle[0] === best.cle[0] && (cle[1] < best.cle[1] || (cle[1] === best.cle[1] && cle[2] < best.cle[2])))) best = { item, cle };
  }
  return best && best.item;
}

// Le chantier « l'île à bâtir » (fiche I3a, js/engine/villageois.js) : les villageois mangent au même rangement
// que la famille (le réfrigérateur, sinon la boîte), dans le même ordre (prochainAliment), en énergie des objets
// (DATA.OBJETS[].energie, comme le besoin FAMILLE.AJ). reserveRangement : l'énergie de tout ce qu'il contient ;
// mangerAuRangement : des aliments jusqu'à `besoin`, tant qu'il y en a (`platDabord` : un plat d'abord, s'il y en a un :
// F20, le repas de midi d'un villageois). → { mange: { objet: n }, energie, source }.
// (Fiche I3e : au garde-manger commun s'il y en a un, sourceVillage.)
export function reserveRangement(state) {
  const store = rangement(state, sourceVillage(state));
  let e = 0;
  for (const item of Object.keys(store || {})) {
    const def = DATA.OBJETS[item];
    if (def && def.mangeable && def.energie > 0) e += def.energie * lotList(store, item).reduce((t, l) => t + l.qty, 0);
  }
  return e;
}
export function mangerAuRangement(state, besoin, platDabord = false) {
  const source = sourceVillage(state), store = rangement(state, source), mange = {};
  let energie = 0;
  while (store && energie < besoin) {
    const item = (platDabord && !energie && prochainAliment(store, true)) || prochainAliment(store);
    if (!item || !(DATA.OBJETS[item].energie > 0)) break;
    const lots = lotList(store, item);
    pullLots(lots, 1);
    keepLots(store, item, lots);
    energie += DATA.OBJETS[item].energie;
    mange[item] = (mange[item] || 0) + 1;
  }
  return { mange, energie, source };
}

// Ce que la famille a mangé aujourd'hui : { mange: { item: n }, energie } (points rendus), et les étapes
// du jour faites.
export function repasJour(state) {
  if (!state.repasJour || typeof state.repasJour !== 'object') state.repasJour = { mange: {}, energie: 0 };
  return state.repasJour;
}

// Le membre `m` mange jusqu'à `cible` (MAX par défaut), tant qu'il y a de quoi.
// Renvoie { ok, mange: { item: n }, energie }.
export function mangerMembre(state, m, cible = F().MAX) {
  const source = sourceRepas(state);
  const store = rangement(state, source);
  const mange = {};
  let e = jaugeMembre(m);
  while (store && e < cible) {
    const item = prochainAliment(store);
    if (!item) break;
    const lots = lotList(store, item);
    pullLots(lots, 1);
    keepLots(store, item, lots);
    const v = valeurAliment(item);
    e = Math.min(F().MAX, e + v);
    mange[item] = (mange[item] || 0) + 1;
    const R = repasJour(state);
    R.mange[item] = (R.mange[item] || 0) + 1;
    R.energie += v;
  }
  setJauge(m, e);
  const ok = Object.keys(mange).length > 0;
  if (ok) noter('repasMembre', { id: m.id, mange, source });
  return { ok, mange, energie: jaugeMembre(m), source };
}

// Un pas de la journée : chaque membre arrivé à SEUIL va manger ;
// s'il n'y a rien, il a faim (m.affame : il perdra du bonheur la nuit). Fiche 16b : à
// FAMILLE.HORAIRE.COUCHER_ENFANTS (20 h), avant d'aller au lit, les enfants prennent leur dernier
// repas (repasCoucher) ; la carte les envoie à la boîte ou au frigo, puis au lit.
// → le nombre de changements (un repas, une faim notée, le dernier repas des enfants).
export function repasStep(state) {
  let n = 0;
  if (!state.famille) return n;
  repasJour(state);   // (le compte de la journée existe dès le premier pas, même sans repas)
  for (const m of mangeurs(state)) {
    if (jaugeMembre(m) > F().SEUIL) continue;
    if (mangerMembre(state, m).ok) n += 1;
    if (jaugeMembre(m) <= F().SEUIL && !m.affame) {
      m.affame = true;
      n += 1;
      noter('faim', { id: m.id, source: sourceRepas(state) });
    }
  }
  if (!nightActive(state) && clockHours(state) >= DATA.FAMILLE.HORAIRE.COUCHER_ENFANTS && repasCoucher(state)) n += 1;
  return n;
}

// Au coucher des enfants (20 h, repasStep), ils mangent jusqu'à MAX, une fois par jour : leur
// dernier repas, avant le lit (rien à manger : ils se couchent quand même). Plus de repas à
// 22 h pendant leur sommeil (fiche 16b) ; la nuit (feedFamily) ne le fait que pour une journée
// finie avant 20 h (le joueur automatique, les essais : sleep), et jamais deux fois.
export function repasCoucher(state) {
  const R = repasJour(state);
  if (R.coucher) return false;
  R.coucher = true;
  for (const m of mangeurs(state)) if (m.enfant) mangerMembre(state, m);
  return true;
}

// Ceux qui ont eu faim aujourd'hui (leurs id).
export function affames(state) {
  return mangeurs(state).filter((m) => m.affame).map((m) => m.id);
}

// Le bonheur de la nuit (BONHEUR.CIBLE) : celui de chaque membre fait CIBLE.VITESSE % du chemin vers
// la cible commune (cibleBonheur : la base, les plats différents de la journée, les meubles),
// CIBLE.FAIM en moins pour qui a eu faim. Renvoie la variation moyenne (arrondie).
export function bonheurRepas(state, mange) {
  const C = DATA.BONHEUR.CIBLE;
  const cible = cibleBonheur(state, mange);
  const membres = state.famille.membres;
  let total = 0;
  for (const m of membres) {
    const avant = memberHappiness(m);
    const apres = versCible(avant, cible + (m.affame ? C.FAIM : 0));
    // (B-1 : PENALITES.BONHEUR_BAISSE coupée, la nuit ne fait que monter le bonheur)
    setHappiness(m, penalite('BONHEUR_BAISSE') ? apres : Math.max(avant, apres));
    total += memberHappiness(m) - avant;
  }
  return membres.length ? Math.round(total / membres.length) : 0;
}
