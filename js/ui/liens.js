import { escapeHtml } from '../engine/format.js';
import { validApparence } from '../engine/family.js';
import { trouverVillageois } from '../engine/villageois.js';
import {
  attendreEnfant, conjointDe, enfantRefus, enfantsDuFoyer, foyerDe, foyerRefus, formerFoyer, liensVillageois, maisonsPourFoyer, quiEstLie, NOMS_LIENS,
} from '../engine/liens.js';
import { persoHtml } from './famille.js';
import { plancheAvecChargement } from './apparence.js';
import { openModal } from './modal.js';
import { registerActions } from './actions.js';
import { enLigne, state } from './store.js';
import { executer } from './commandes.js';
import { gestePermis } from './en-ligne.js';
import { persistState } from './storage.js';
import { refresh } from './render.js';
import { notify } from './toasts.js';
import { ouvrirFicheVillageois } from './villageois.js';
import { ouvrirFoyerVillage } from './foyer-village.js';

/* ---------- les liens entre villageois, côté page (le chantier « l'île à bâtir », fiche I6b) ----------

   Le moteur : js/engine/liens.js (l'affinité de chaque paire, ses paliers, les foyers). Ici :
     - sur la fiche d'un villageois (liensFicheHtml, appelé par villageois.js) : ses liens, du plus fort au plus
       faible (un portrait, le palier, sa jauge jusqu'au suivant) ; son amoureux, leurs enfants (familleHtml) ; « 🏡 Vivre
       ensemble » pour un couple (la liste des maisons à deux lits qui conviennent : ouvrirFoyer) ; « 👶 Un enfant ? » pour
       un foyer dont la maison a un lit d'enfant libre ; la boîte aux lettres de leur maison a les mêmes gestes ;
     - la vue d'ensemble (ouvrirLiensDuVillage, le bouton « 🤝 Les liens » de la liste des villageois) : les familles,
       les couples, puis qui est lié à qui (proches, amis, camarades), une liste ;
     - les avis de la nuit (direAvisLien, appelé par villageois.js direAvis) : deux villageois devenus amis ou proches,
       un couple, un foyer, une naissance, un repas apporté.
   I9e, en ligne : un foyer et un enfant sont des commandes du monde (villageois.foyer, villageois.enfant), au propriétaire
   de l'île ; leurs boutons ne paraissent qu'à lui (gestePermis). */

const portrait = (v) => persoHtml(v.perso, !!v.enfant, '', '', v.apparence ? plancheAvecChargement(validApparence(v.apparence, !!v.enfant), !!v.enfant) : null);
const ICONES = { connaissance: '👋', camarade: '🙂', ami: '😊', proche: '💞', couple: '💕' };
const accord = (v, f, m) => (v && v.genre === 'm' ? m : f);

// Ce que la fiche du villageois `id` dit de ses liens (des lignes de la liste <dl> de la fiche).
export function liensFicheHtml(id) {
  const v = trouverVillageois(state, id);
  if (!v) return '';
  const L = liensVillageois(state, id), f = foyerDe(state, id), e = escapeHtml(id);
  const connus = L.filter((l) => l.palier >= 1);
  const ligne = (l) => {
    // (la refonte de la fiche, lot C : un portrait, le prénom, l'icône du lien ; son nom et la jauge au survol)
    const suite = l.prochain !== null ? `encore ${l.prochain - l.score} pour « ${NOMS_LIENS[l.palier + 1]} »` : 'le plus fort des liens';
    const t = `${l.prenom} : ${l.nom} (${l.score}/100, ${suite})${l.couple ? ', en couple' : ''}${l.foyer ? ', sous le même toit' : ''}`;
    return `<li class="lien-ligne"><button type="button" class="lien-qui" data-action="villageois-fiche" data-id="${escapeHtml(l.id)}" title="${escapeHtml(t)}"><span class="villageois-portrait lien-portrait">${portrait(l)}</span> <strong>${escapeHtml(l.prenom)}</strong> <span class="lien-palier" aria-hidden="true">${ICONES[l.couple ? 'couple' : l.nom] || '·'}${l.foyer ? '🏡' : ''}</span><span class="visually-hidden"> : ${escapeHtml(t)}</span></button></li>`;
  };
  // (personne encore : pas de ligne, plutôt qu'une phrase)
  const liste = connus.length ? `<ul class="liens-liste">${connus.slice(0, 8).map(ligne).join('')}</ul>${connus.length > 8 ? `<span class="muted">+${connus.length - 8}</span>` : ''}` : '';
  const famille = familleHtml(v, f, e);
  return `${famille}${liste ? `<dt>🤝 Liens</dt><dd>${liste}</dd>` : ''}`;
}

const noms = (l) => l.map((p) => escapeHtml(p.prenom)).join(' et ');
const presents = (ids) => ids.map((x) => trouverVillageois(state, x)).filter(Boolean);

// « 👶 Un enfant ? », l'attente, ou ce qui manque, pour le foyer `f` ; `retour` : ce que rouvre le geste (un villageois
// ou une boîte aux lettres).
export function enfantHtml(f, retour) {
  const refus = enfantRefus(state, f.id);
  if (f.attend && refus === null) {
    const n = f.attend === true ? 1 : Math.max(1, f.attend - state.day);
    return `<span class="foyer-attend">🍼 Ils attendent un enfant : ${n > 1 ? `dans ${n} jours` : 'demain'}</span>`;
  }
  if (refus === null) return gestePermis('villageois.enfant', { foyer: f.id }) ? `<button type="button" class="btn small" data-action="liens-enfant" data-foyer="${escapeHtml(f.id)}" ${retour}>👶 Un enfant ?</button>` : '';
  return /lit d'enfant/.test(refus) ? `<span class="muted">🛏️ ${enfantsDuFoyer(f).length ? 'Avec un second lit d\'enfant, ils pourraient en avoir un autre.' : 'Avec un lit d\'enfant chez eux, ils pourraient avoir un enfant.'}</span>` : '';
}

// « 🏡 Vivre ensemble » pour un couple qui n'a pas encore sa maison (`a`, `b` : les ids).
export function vivreEnsembleHtml(a, b) {
  return foyerRefus(state, a, b, { maison: false }) === null && gestePermis('villageois.foyer', { a, b })
    ? `<button type="button" class="btn small" data-action="liens-foyer" data-a="${escapeHtml(a)}" data-b="${escapeHtml(b)}">🏡 Vivre ensemble</button>` : '';
}

// La ligne « En couple » ou « Famille » de la fiche de `v` (`f` : son foyer, ou null ; `e` : son id, échappé).
function familleHtml(v, f, e) {
  if (v.enfant) {
    if (!f) return '';
    const fratrie = presents(enfantsDuFoyer(f).filter((x) => x !== v.id));
    return `<dt>👪 Famille</dt><dd>${accord(v, 'La fille', 'Le fils')} de ${noms(presents(f.membres))}${fratrie.length ? `, avec ${noms(fratrie)}` : ''}</dd>`;
  }
  const c = trouverVillageois(state, conjointDe(state, v.id));
  if (!c) return '';
  const enfants = f ? presents(enfantsDuFoyer(f)) : [];
  const suite = f ? enfantHtml(f, `data-id="${e}"`) : vivreEnsembleHtml(v.id, c.id);
  return `<dt>💕 En couple</dt><dd>Avec ${escapeHtml(c.prenom)}${f ? ', sous le même toit' : ''}${enfants.length ? ` · 👶 ${noms(enfants)}` : ''} ${suite}</dd>`;
}

// Le joueur propose à `a` et `b` de vivre ensemble : les maisons à deux lits qui conviennent.
export function ouvrirFoyer(a, b) {
  const va = trouverVillageois(state, a), vb = trouverVillageois(state, b);
  if (!va || !vb) return;
  const M = maisonsPourFoyer(state, a, b);
  const nom = (m) => (m.chez ? `La maison de ${escapeHtml(trouverVillageois(state, m.chez).prenom)}` : 'Une maison libre') + ` · 2 lits${m.enfant !== null ? ' et un lit d\'enfant' : ''}`;
  const lignes = M.map((m) => `<li><button type="button" class="villageois-ligne" data-action="liens-foyer-ok" data-a="${escapeHtml(a)}" data-b="${escapeHtml(b)}" data-maison="${m.boite}">🏡 <span><strong>${nom(m)}</strong></span></button></li>`).join('');
  openModal(`
    <h2 id="liens-foyer-title">🏡 Un foyer pour ${escapeHtml(va.prenom)} et ${escapeHtml(vb.prenom)}</h2>
    <p class="muted">Ils s'aiment, et voudraient vivre sous le même toit. Choisis leur maison ; ils s'y installeront, chacun son lit, et y mangeront ensemble.</p>
    ${M.length ? `<ul class="villageois-liste">${lignes}</ul>` : `<p>Il leur faut une maison à deux lits : une pièce close avec deux lits d'adulte libres et une boîte aux lettres contre sa porte, où personne d'autre n'habite. Bâtis-la, ou ajoute un lit dans la maison de l'un d'eux.</p>`}
    <div class="row"><button type="button" class="btn primary" data-action="villageois-fiche" data-id="${escapeHtml(a)}" id="liens-foyer-close">Retour</button></div>`,
  { labelledBy: 'liens-foyer-title', className: 'modal bois villageois-modal', focus: '#liens-foyer-close', preventScroll: true });
}

// La vue d'ensemble : les familles, les couples sans maison, puis qui est lié à qui (des proches aux camarades).
export function ouvrirLiensDuVillage() {
  const Q = quiEstLie(state);
  const mini = (id) => { const v = trouverVillageois(state, id); return v ? `<span class="villageois-portrait lien-portrait">${portrait(v)}</span>` : ''; };
  const foyers = Q.foyers.map((f) => `<li class="lien-ligne">${f.membres.map((m) => mini(m.id)).join('')}${f.enfants.map((x) => mini(x.id)).join('')}
      <span><strong>${f.membres.map((m) => escapeHtml(m.prenom)).join(' et ')}</strong>${f.enfants.length ? ` <span class="muted">· 👶 ${noms(f.enfants)}</span>` : ''}${f.attend ? ' <span class="muted">· 🍼 ils attendent un enfant</span>' : ''}</span></li>`).join('');
  const couples = Q.couples.map((c) => `<li class="lien-ligne">${c.map((m) => mini(m.id)).join('')}
      <span><strong>${noms(c)}</strong></span> ${vivreEnsembleHtml(c[0].id, c[1].id)}</li>`).join('');
  const groupe = (nom) => {
    const l = Q.paires.filter((p) => p.nom === nom);
    if (!l.length) return '';
    return `<h3>${ICONES[nom]} ${nom === 'ami' ? 'Amis' : nom === 'proche' ? 'Proches' : 'Camarades'}</h3><ul class="liens-liste">${l.map((p) => `<li class="lien-ligne">${mini(p.a.id)}${mini(p.b.id)}
      <span><strong>${escapeHtml(p.a.prenom)}</strong> et <strong>${escapeHtml(p.b.prenom)}</strong></span> <span class="ami-jauge lien-jauge" role="img" aria-label="Lien : ${p.score} sur 100"><span style="width:${p.score}%"></span></span></li>`).join('')}</ul>`;
  };
  const rien = !Q.foyers.length && !Q.paires.length;
  openModal(`
    <h2 id="liens-village-title">🤝 Les liens du village</h2>
    <p class="muted">Les villageois se lient en vivant ensemble : voisins, au même poste, à la même table, en se rendant visite. Les liens ne se défont pas.</p>
    ${foyers ? `<h3>🏡 Les familles</h3><ul class="liens-liste">${foyers}</ul>` : ''}
    ${couples ? `<h3>💕 Les couples</h3><ul class="liens-liste">${couples}</ul>` : ''}
    ${groupe('proche')}${groupe('ami')}${groupe('camarade')}
    ${rien ? '<p>Personne n\'est encore lié : laisse-leur quelques jours.</p>' : ''}
    <div class="row"><button type="button" class="btn primary" data-action="villageois-liste" id="liens-village-close">Retour</button></div>`,
  { labelledBy: 'liens-village-title', className: 'modal bois villageois-modal', focus: '#liens-village-close', preventScroll: true });
}

// Un avis de la nuit (`quoi` : « lien_ami:vg-2 », « lien_proche:… », « couple:… », « foyer:… », « naissance:… », « entraide:… ») pour le
// villageois `v` : la notification. → true s'il était pour cette page.
export function direAvisLien(v, quoi) {
  const [sorte, autre] = String(quoi).split(':');
  const o = autre ? trouverVillageois(state, autre) : null;
  if (!o) return false;
  if (sorte === 'lien_ami') notify(`😊 ${v.prenom} et ${o.prenom} sont devenus amis.`, { kind: 'info' });
  else if (sorte === 'lien_proche') notify(`💞 ${v.prenom} et ${o.prenom} sont maintenant proches : ils ne se quittent plus.`, { kind: 'info' });
  else if (sorte === 'foyer') notify(`🏡 ${v.prenom} et ${o.prenom} s'installent ensemble.`, { kind: 'info' });
  else if (sorte === 'couple') notify(`💕 ${v.prenom} et ${o.prenom} s'aiment ! Il leur faudrait une maison à deux lits.`, { kind: 'info' });
  else if (sorte === 'naissance') {
    const c = trouverVillageois(state, conjointDe(state, v.id));
    notify(`👶 ${o.prenom} est né${accord(o, 'e', '')} chez ${v.prenom}${c ? ` et ${c.prenom}` : ''} !`, { kind: 'info' });
  }
  else if (sorte === 'entraide') notify(`🍲 ${o.prenom} a apporté un repas à ${v.prenom}, qui se reposait.`, { kind: 'info' });
  // (I8a, un village convivial : le nouveau venu y avait déjà un ami, un parent)
  else if (sorte === 'lien_arrivee') notify(`🤝 ${v.prenom} n'arrive pas en inconnu${accord(v, 'e', '')} : ${v.lienArrivee && v.lienArrivee.sorte === 'parent' ? `c'est de la famille de ${o.prenom}` : `${o.prenom} est un vieil ami`}.`, { kind: 'info' });
  else return false;
  return true;
}

registerActions({
  'liens-village': () => ouvrirLiensDuVillage(),
  'liens-foyer': (target) => ouvrirFoyer(target.dataset.a, target.dataset.b),
  'liens-foyer-ok': (target) => {
    const { a, b } = target.dataset, maison = Number(target.dataset.maison);
    // (I9e : en ligne, une commande du monde, au propriétaire)
    const r = enLigne ? executer('villageois.foyer', { a, b, maison }) : formerFoyer(state, a, b, maison);
    if (!r.ok) { notify(r.error, { kind: 'alerte' }); return; }
    const va = trouverVillageois(state, a), vb = trouverVillageois(state, b);
    notify(`🏡 ${va.prenom} et ${vb.prenom} s'installent ensemble.`, { kind: 'info' });
    if (!enLigne && Array.isArray(va.avis)) va.avis = va.avis.filter((x) => !x.startsWith('foyer:'));
    persistState();
    refresh();
    ouvrirFicheVillageois(a);
  },
  'liens-enfant': (target) => {
    const r = enLigne ? executer('villageois.enfant', { foyer: target.dataset.foyer }) : attendreEnfant(state, target.dataset.foyer);
    if (!r.ok) { notify(r.error, { kind: 'alerte' }); return; }
    notify('👶 Ils attendent un enfant !', { kind: 'info' });
    persistState();
    refresh();
    if (target.dataset.boite) ouvrirFoyerVillage(Number(target.dataset.boite));
    else ouvrirFicheVillageois(target.dataset.id);
  },
});
