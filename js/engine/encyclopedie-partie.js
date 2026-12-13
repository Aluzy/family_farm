/*
   L'encyclopédie qui lit la partie (la refonte de l'encyclopédie, chantier D ; docs/jeu.md § 10.5) : une page
   « Comment… » (scripts/encyclopedie/guides.mjs) dit, en plus de ses étapes, où la partie en est. Rien n'est recalculé
   ici : chaque ligne vient de ce que le jeu vérifie déjà (les conditions d'un commerce sur la fiche d'un villageois,
   d'un bâtiment de la ferme dans sa fenêtre, d'un projet à la place du village, de l'arrivée d'un villageois).

   avancementGuide(state, id) → null (pas une page qui lit la partie, ou pas une partie de l'île), ou
   { fait, lignes: [{ ok, texte }] } : `fait`, tout est là (le commerce ouvert, le bâtiment bâti, le projet fini) ;
   une ligne cochée (ok) ou à faire ; `cible`, la fenêtre où se fait la suite (le bouton « Montre-moi » du livre,
   l'action 'aller' de js/ui/stage.js), ou null.
*/

import { DATA } from './catalog.js';
import { isUnlocked } from './campaign.js';
import { blocsPoses, etatEcurie, etatEtable, etatMoulin, etatPoulailler, etatSilo } from './blocs.js';
import { commercesOuverts, conditionPlafond, conditionsCommerce, manqueLocal } from './artisans.js';
import { maisonsLibres, villageoisDe } from './villageois.js';
import { estPartieIle } from './ile/jeu.js';
import { bourseVillage } from './ile/economie.js';
import { capacitePlace, casePlace, casePort, niveauPlace, refusArriveeIle } from './ile/village.js';
import { cleQuiManque, prixProjet, projetEnCours, projetFait, resteAPoser } from './ile/projets.js';
import { niveauPort } from './port.js';

const ligne = (ok, texte) => ({ ok: !!ok, texte });
const adultes = (state) => villageoisDe(state).filter((v) => !v.enfant);
const nomBloc = (b) => (DATA.ATELIER.BLOCS[b] ? DATA.ATELIER.BLOCS[b].nom : b);
const nombre = (n) =>
  Number(n)
    .toLocaleString('fr-FR')
    .replace(/\u202f/g, ' ');
const minuscule = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// Le niveau du joueur qui débloque `id` : une ligne cochée quand il est atteint.
function ligneNiveau(state, id) {
  const n = DATA.NIVEAUX.liste.findIndex((x) => (x.debloque || []).includes(id)) + 1;
  return ligne(isUnlocked(state, id), `Le niveau ${n} du joueur.`);
}

/* ---------- faire venir des villageois ---------- */

function villageois(state) {
  const A = adultes(state),
    cap = capacitePlace(state);
  const lignes = [
    ligne(casePlace(state) !== null, 'La place du village : le panneau du village posé.'),
    ligne(
      maisonsLibres(state).length > 0,
      `Une maison libre (${maisonsLibres(state).length} aujourd'hui) : une pièce close, un lit libre, une boîte aux lettres contre sa porte.`,
    ),
    ligne(
      cap > A.length,
      cap
        ? `De la place au village : ${A.length} villageois sur ${cap} au niveau ${niveauPlace(state)} de la place.`
        : 'De la place au village : la place posée en donne.',
    ),
  ];
  const refus = refusArriveeIle(state, state.day);
  if (casePlace(state) !== null)
    lignes.push(
      ligne(!refus && maisonsLibres(state).length > 0, refus || "Le prochain peut arriver aujourd'hui, de jour."),
    );
  return { fait: false, lignes };
}

/* ---------- ouvrir un commerce ---------- */

function commerce(state, sorte) {
  const d = DATA.ARTISANS.COMMERCES[sorte];
  const ouvert = commercesOuverts(state).find((c) => c.sorte === sorte);
  if (ouvert) {
    const v = villageoisDe(state).find((x) => x.id === ouvert.qui);
    return { fait: true, lignes: [ligne(true, `${d.nom} est ouverte${v ? `, tenue par ${v.prenom}` : ''}.`)] };
  }
  // (le villageois le plus avancé : le plus de conditions remplies ; à égalité, celui qui en a l'envie)
  let mieux = null;
  for (const v of adultes(state)) {
    const c = conditionsCommerce(state, v.id, sorte);
    if (!c || c.deja) continue;
    const score = [c.envie, c.amitie, c.local, c.plafond].filter((x) => x.ok).length * 2 + (c.envie.ok ? 1 : 0);
    if (!mieux || score > mieux.score) mieux = { v, c, score };
  }
  if (!mieux) {
    const manque = manqueLocal(state, sorte);
    const P = conditionPlafond(state);
    return {
      fait: false,
      lignes: [
        ligne(false, 'Un villageois libre, qui en aura l’envie.'),
        ligne(!manque, manque ? `Il manque ${manque}.` : 'Le local est bâti.'),
        ligne(P.ok, P.texte),
      ],
    };
  }
  const { v, c } = mieux;
  return {
    fait: false,
    lignes: [
      ligne(c.envie.ok, `${v.prenom} : ${minuscule(c.envie.texte)}`),
      ligne(c.amitie.ok, c.amitie.texte),
      ligne(c.local.ok, c.local.texte),
      ligne(c.plafond.ok, c.plafond.texte),
    ],
  };
}

/* ---------- les projets du village ---------- */

function projet(state, sorte) {
  const P = DATA.ILE.PROJETS,
    d = P[sorte];
  const lignes = [];
  if (sorte === 'port') {
    if (casePort(state) === null)
      return { fait: false, lignes: [ligne(false, 'Le port posé : son comptoir au bord de la mer.')] };
    const n = niveauPort(state),
      prix = prixProjet(state, sorte);
    if (prix === null) return { fait: true, lignes: [ligne(true, `Le port est à son dernier niveau (${n}).`)] };
    lignes.push(ligne(true, `Le port est au niveau ${n}.`));
  } else if (projetFait(state, sorte)) {
    return { fait: true, lignes: [ligne(true, `${d.nom} : bâti.`)] };
  }
  if (d.place > 1)
    lignes.push(
      ligne(
        niveauPlace(state) >= d.place,
        `La place du village au niveau ${d.place} (${niveauPlace(state)} aujourd'hui).`,
      ),
    );
  else if (sorte !== 'port') lignes.push(ligne(casePlace(state) !== null, 'La place du village posée.'));
  if (d.apres) lignes.push(ligne(projetFait(state, d.apres), `${P[d.apres].nom} bâtie d'abord.`));
  const p = projetEnCours(state),
    ici = !!p && p.sorte === sorte;
  lignes.push(
    ligne(
      ici,
      ici
        ? 'Choisi à la place du village.'
        : p
          ? `À choisir à la place du village (un autre projet est en cours : ${minuscule(P[p.sorte].nom)}).`
          : 'À choisir à la place du village.',
    ),
  );
  const prix = prixProjet(state, sorte),
    bourse = bourseVillage(state);
  lignes.push(
    ligne(
      ici && p.paye,
      ici && p.paye
        ? 'Payé par la bourse du village.'
        : `La bourse du village : ${nombre(bourse)} pièces sur ${nombre(prix)}.`,
    ),
  );
  if (ici && p.paye && sorte !== 'port') {
    const reste = resteAPoser(state) || {};
    const n = Object.values(reste).reduce((a, b) => a + b, 0);
    lignes.push(
      ligne(
        n === 0,
        n
          ? `Encore à poser : ${Object.entries(reste)
              .map(([b, k]) => `${k} ${minuscule(nomBloc(b))}`)
              .join(', ')}.`
          : 'Tous les blocs donnés sont posés.',
      ),
    );
    const m = cleQuiManque(state);
    lignes.push(ligne(!m, m || 'Le bâtiment est fini.'));
  }
  return { fait: false, lignes };
}

/* ---------- les bâtiments de la ferme ---------- */

const ETATS = {
  poulailler: etatPoulailler,
  paturage: etatEtable,
  ecurie: etatEcurie,
  moulin: etatMoulin,
  silo: etatSilo,
};
const FAITS = {
  poulailler: (s) => s.poulailler && s.poulailler.construit,
  paturage: (s) => s.paturage && s.paturage.construit,
  serre: (s) => s.serre && s.serre.construit,
  silo: (s) => s.silo && s.silo.construit,
  moulin: (s) => s.stations && s.stations.moulin && s.stations.moulin.construit,
};

function batiment(state, id) {
  const lignes = [ligneNiveau(state, id)];
  if (ETATS[id]) {
    const e = ETATS[id](state);
    for (const c of e.conditions) lignes.push(ligne(c.ok, `${c.texte}.`));
    return { fait: !!e.ok, lignes };
  }
  // (la Serre : son bac à semis dans une pièce close, blocs.js ouvrirBatiment)
  const pose = Object.values(blocsPoses(state)).includes('bac_semis');
  const fait = !!FAITS.serre(state);
  lignes.push(ligne(pose, `${nomBloc('bac_semis')} posé.`));
  lignes.push(ligne(fait, 'Dans une pièce close : ses murs deviennent du verre.'));
  return { fait, lignes };
}

/**
 * Où la partie en est pour la page « Comment… » `id` (voir l'en-tête), ou null.
 * @param {object} state
 * @param {string} id
 */
export function avancementGuide(state, id) {
  const a = avancement(state, id);
  return a && { ...a, cible: cibleGuide(state, id, a) };
}

// Les fenêtres des bâtiments de la ferme, une fois bâtis (l'Écurie n'en a pas : ses chevaux sont à l'Étable).
const FENETRES = {
  poulailler: 'poulailler',
  paturage: 'etable',
  ecurie: 'etable',
  serre: 'serre',
  moulin: 'moulin',
  silo: 'silo',
};

// Où mène « Montre-moi » : la place du village (les villageois, les projets), la mairie (ses vocations ; la place
// tant qu'elle n'est pas bâtie), l'Atelier tant qu'un bâtiment de la ferme n'est pas bâti (on y fabrique son bloc
// clé), puis sa fenêtre.
function cibleGuide(state, id, a) {
  if (id === 'guide_villageois' || id.startsWith('guide_projet_')) return 'place';
  const m = /^guide_batiment_(.+)$/.exec(id);
  if (m) return a.fait ? FENETRES[m[1]] : 'atelier';
  if (a.fait) return null;
  return projetFait(state, 'mairie') ? 'mairie' : 'place';
}

function avancement(state, id) {
  if (!state || !estPartieIle(state) || typeof id !== 'string') return null;
  if (id === 'guide_villageois') return villageois(state);
  let m = /^guide_projet_(.+)$/.exec(id);
  if (m && DATA.ILE.PROJETS[m[1]]) return projet(state, m[1]);
  m = /^guide_batiment_(.+)$/.exec(id);
  if (m && (ETATS[m[1]] || m[1] === 'serre')) return batiment(state, m[1]);
  m = /^guide_(.+)$/.exec(id);
  if (m && DATA.ARTISANS.COMMERCES[m[1]]) return commerce(state, m[1]);
  return null;
}
