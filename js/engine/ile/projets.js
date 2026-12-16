/*
   Les projets de développement du village de l'île (docs/jeu.md, E15 et E17) : la mairie, l'école, le lieu de
   divertissement, le restaurant communautaire, un logement, développer le port (DATA.ILE.PROJETS).

   Le joueur choisit le projet en cours, un seul à la fois (choisirProjet). Dès que la bourse du village a son prix, elle
   le paie (avancerProjet : au choix, après un don, chaque nuit) :
     - développer le port : le port monte d'un niveau, c'est fini ;
     - un bâtiment : le village donne au joueur les blocs de sa liste (BLOCS), qu'il pose où il veut, de la forme qu'il
       veut, avec les siens en plus s'il le souhaite. Le bâtiment est fini (verifierProjet : à chaque bloc posé, et la
       nuit) quand son meuble clé (CLE), posé depuis le paiement, est dans une pièce close dont les murs sont ceux du
       bâtiment (la mairie : en pierre ; portes et fenêtres comptent pour tous) : accroché à un mur de la pièce, dedans
       ou sur la façade ; le logement : sa boîte aux lettres contre une maison qui n'en a pas encore. Les blocs donnés
       ne se comptent pas : un bloc perdu, vendu ou une pièce plus petite ne bloquent pas le bâtiment, ce qui reste
       est au joueur.

   La partie garde (state.economie) : projet { sorte, jour, paye, base: { sorte de bloc: posés au paiement } } ou absent ;
   faits [{ sorte, jour }].
*/

import { DATA } from '../catalog.js';
import { donnerBlocs } from '../inventory.js';
import { farmTerrain } from '../terrain.js';
import { blocsDessusPoses, blocsPoses, maisonDeBoite, pieceDe } from '../blocs.js';
import { monterPortParLeVillage, prochainNiveau } from '../bac.js';
import { economie, payerParLeVillage } from './economie.js';
import { estPartieIle } from './jeu.js';
import { casePort, niveauPlace } from './village.js';
import { refusPlacePort } from './port-ile.js';

const P = () => DATA.ILE.PROJETS;
const refus = (error) => ({ ok: false, error });

function faits(state) {
  const e = economie(state);
  if (!Array.isArray(e.faits)) e.faits = [];
  return e.faits;
}

/** Le projet `sorte` est-il fait (au moins une fois) ? */
export const projetFait = (state, sorte) => estPartieIle(state) && faits(state).some((f) => f.sorte === sorte);

/** Le projet en cours, ou null. */
export const projetEnCours = (state) => (estPartieIle(state) && economie(state).projet) || null;

/**
 * Le prix du projet `sorte` (développer le port : celui de son prochain niveau ; null au dernier).
 * @param {object} state
 * @param {string} sorte
 */
export function prixProjet(state, sorte) {
  if (sorte === 'port') {
    const nx = prochainNiveau(state);
    return nx ? nx.pieces : null;
  }
  return P()[sorte] ? P()[sorte].prix : null;
}

/**
 * Pourquoi le projet `sorte` ne peut pas être choisi (null : il peut).
 * @param {object} state
 * @param {string} sorte
 */
export function refusProjet(state, sorte) {
  const d = P()[sorte];
  if (!d) return 'Projet inconnu.';
  if (projetEnCours(state)) return 'Un projet est déjà en cours : un seul à la fois.';
  if (!d.repetable && projetFait(state, sorte)) return `${d.nom} : déjà fait.`;
  if (d.place && niveauPlace(state) < d.place) return `Il faut la place du village au niveau ${d.place}.`;
  if (d.apres && !projetFait(state, d.apres)) return `Il faut d'abord : ${P()[d.apres].nom.toLowerCase()}.`;
  if (sorte === 'port' && casePort(state) === null) return "Il faut d'abord le port : son comptoir au bord de la mer.";
  if (sorte === 'port' && prixProjet(state, sorte) === null) return 'Le port est à son dernier niveau.';
  // (le port grandit à chaque niveau : sa pièce, sa cabane prennent de la terre libre, js/engine/ile/port-ile.js)
  if (sorte === 'port') return refusPlacePort(state);
  return null;
}

/**
 * Les projets, pour la fenêtre : [{ sorte, nom, icone, prix, refus, fait, enCours, effet }].
 * @param {object} state
 */
export function projetsIle(state) {
  const p = projetEnCours(state);
  return Object.entries(P())
    .filter(([k]) => !k.startsWith('//'))
    .map(([sorte, d]) => ({
      sorte,
      nom: d.nom,
      icone: d.icone,
      effet: d.effet,
      prix: prixProjet(state, sorte),
      refus: p && p.sorte === sorte ? null : refusProjet(state, sorte),
      fait: faits(state).filter((f) => f.sorte === sorte).length,
      enCours: !!p && p.sorte === sorte,
    }));
}

// Combien de blocs de chaque sorte sont posés (au sol, accrochés).
function poses(state) {
  const n = {};
  for (const s of [...Object.values(blocsPoses(state)), ...Object.values(blocsDessusPoses(state))])
    if (typeof s === 'string') n[s] = (n[s] || 0) + 1;
  return n;
}

/**
 * Le joueur choisit le projet en cours ; la bourse du village le paie tout de suite si elle a la somme.
 * @param {object} state
 * @param {string} sorte
 */
export function choisirProjet(state, sorte) {
  if (!estPartieIle(state)) return refus('Pas de village ici.');
  const r = refusProjet(state, sorte);
  if (r) return refus(r);
  economie(state).projet = { sorte, jour: state.day, paye: false };
  const a = avancerProjet(state);
  return { ok: true, sorte, paye: !!(a && a.paye) || projetFait(state, sorte) };
}

/**
 * Le joueur renonce au projet en cours. Pas encore payé : rien n'est perdu. Son chantier ouvert (payé) : la bourse du
 * village ne le reprend pas, et les blocs donnés restent au joueur ; le projet n'est pas compté fait, il se rechoisit
 * (et se repaie). → { ok, paye } (paye : c'était un chantier ouvert).
 * @param {object} state
 */
export function abandonnerProjet(state) {
  const p = projetEnCours(state);
  if (!p) return refus('Pas de projet en cours.');
  delete economie(state).projet;
  return { ok: true, sorte: p.sorte, paye: !!p.paye };
}

function finir(state, p) {
  faits(state).push({ sorte: p.sorte, jour: state.day });
  delete economie(state).projet;
}

/**
 * Le projet en cours avance : la bourse du village le paie dès qu'elle a son prix (le port monte ; un bâtiment : ses
 * blocs donnés au joueur). → { paye, fini } ou null.
 * @param {object} state
 */
export function avancerProjet(state) {
  const p = projetEnCours(state);
  if (!p) return null;
  if (p.paye) return { paye: false, fini: verifierProjet(state) };
  const d = P()[p.sorte],
    prix = prixProjet(state, p.sorte);
  if (prix === null) {
    delete economie(state).projet;
    return null;
  }
  if (!payerParLeVillage(state, prix, d.nom)) return { paye: false, fini: false };
  if (p.sorte === 'port') {
    monterPortParLeVillage(state);
    finir(state, p);
    return { paye: true, fini: true };
  }
  p.paye = true;
  p.base = poses(state);
  // (au coffre de construction s'il est posé, sinon au sac)
  for (const [b, n] of Object.entries(d.blocs || {}))
    donnerBlocs(state, DATA.ATELIER.BLOCS[b] ? DATA.ATELIER.BLOCS[b].objet : b, n);
  return { paye: true, fini: false };
}

// Le mur du bâtiment `d` : celui de sa liste de blocs qui n'est ni une fenêtre ni une porte (la mairie : mur_pierre).
function murDuBatiment(d) {
  const B = DATA.ATELIER.BLOCS;
  return Object.keys(d.blocs || {}).find((b) => B[b] && B[b].mur && !B[b].fenetre && !B[b].porte) || null;
}

// Les murs de la pièce `p` sont-ils tous `mur` (ses portes et ses fenêtres à part) ? Les cases qui la ferment : les
// voisines de ses cases qui n'en sont pas.
function mursDeLaPiece(state, p, mur) {
  if (!mur) return true;
  const W = farmTerrain(state).LARGEUR,
    B = blocsPoses(state),
    dedans = new Set(p.cases);
  for (const t of p.cases) {
    const c = t % W;
    for (const v of [t + W, t - W, c > 0 ? t - 1 : -1, c < W - 1 ? t + 1 : -1]) {
      if (v < 0 || dedans.has(v)) continue;
      const b = DATA.ATELIER.BLOCS[B[v]];
      if (b && (b.porte || b.fenetre)) continue;
      if (B[v] !== mur) return false;
    }
  }
  return true;
}

// La maison `p` a-t-elle déjà une boîte aux lettres, autre que celle en `boite` ?
function dejaMarquee(state, p, boite) {
  return Object.entries(blocsPoses(state)).some(
    ([k, s]) =>
      s === 'boite_aux_lettres' &&
      Number(k) !== boite &&
      (maisonDeBoite(state, Number(k)) || {}).cases?.[0] === p.cases[0],
  );
}

// Ce qui manque au bâtiment du projet payé `p` pour être fini : null (rien, il l'est), 'cle' (le meuble clé n'est
// pas posé depuis le paiement, ou dans aucune pièce close), 'murs' (sa pièce n'a pas les murs du bâtiment).
function manqueAuBatiment(state, p) {
  const d = P()[p.sorte];
  if (!d.cle) return null;
  if ((poses(state)[d.cle] || 0) < ((p.base || {})[d.cle] || 0) + 1) return 'cle';
  const W = farmTerrain(state).LARGEUR,
    mur = murDuBatiment(d);
  let murs = false;
  const essai = (piece, t) => {
    if (!piece) return false;
    if (d.cle === 'boite_aux_lettres' && dejaMarquee(state, piece, t)) return false;
    if (mursDeLaPiece(state, piece, mur)) return true;
    murs = true;
    return false;
  };
  for (const [k, s] of Object.entries(blocsPoses(state))) {
    if (s !== d.cle) continue;
    const t = Number(k);
    if (essai(d.cle === 'boite_aux_lettres' ? maisonDeBoite(state, t) : pieceDe(state, t), t)) return null;
  }
  // (accroché à un mur : un mur de la pièce, d'un côté ou de l'autre — la façade, dont on voit la face dehors)
  for (const [k, s] of Object.entries(blocsDessusPoses(state))) {
    if (s !== d.cle) continue;
    const t = Number(k),
      c = t % W;
    for (const v of [t + W, t - W, c > 0 ? t - 1 : -1, c < W - 1 ? t + 1 : -1])
      if (v >= 0 && essai(pieceDe(state, v), t)) return null;
  }
  return murs ? 'murs' : 'cle';
}

/**
 * Le bâtiment du projet en cours est-il fini (son meuble clé dans une pièce close aux murs du bâtiment) ? Fini, il
 * entre dans les projets faits. → true s'il vient d'être fini.
 * @param {object} state
 */
export function verifierProjet(state) {
  const p = projetEnCours(state);
  if (!p || !p.paye) return false;
  if (manqueAuBatiment(state, p)) return false;
  finir(state, p);
  return true;
}

/**
 * Pourquoi le bâtiment du chantier ouvert n'est pas encore fini (null : sans chantier ouvert, ou rien ne manque).
 * @param {object} state
 */
export function cleQuiManque(state) {
  const p = projetEnCours(state);
  if (!p || !p.paye) return null;
  const m = manqueAuBatiment(state, p);
  if (!m) return null;
  const d = P()[p.sorte],
    B = DATA.ATELIER.BLOCS,
    nom = B[d.cle] ? B[d.cle].nom : d.cle,
    mur = murDuBatiment(d);
  const murs = mur && B[mur] ? `, aux murs en ${B[mur].nom.toLowerCase().replace(/^mur en /, '')}` : '';
  if (m === 'murs')
    return `${nom} : sa pièce doit avoir des murs ${B[mur].nom.toLowerCase().replace(/^mur /, '')} tout autour (portes et fenêtres à part).`;
  if (d.cle === 'boite_aux_lettres')
    return `${nom} : à poser contre une maison qui n'en a pas (une pièce close avec une porte et un couchage${murs}).`;
  return `${nom} : dans une pièce close (des murs tout autour${murs}, une porte au milieu d'un mur, pas dans un coin)${B[d.cle] && B[d.cle].sur === 'mur' ? ", accroché à l'un de ses murs" : ''}.`;
}

/**
 * Ce qu'il reste à poser du projet en cours : { bloc: n } (null sans chantier ouvert).
 * @param {object} state
 */
export function resteAPoser(state) {
  const p = projetEnCours(state);
  if (!p || !p.paye) return null;
  const d = P()[p.sorte],
    n = poses(state),
    base = p.base || {},
    out = {};
  for (const [b, k] of Object.entries(d.blocs || {})) {
    const r = (base[b] || 0) + k - (n[b] || 0);
    if (r > 0) out[b] = r;
  }
  return out;
}
