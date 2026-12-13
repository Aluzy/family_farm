// Les pages « Comment… » de l'encyclopédie (la refonte de l'encyclopédie, lot 2) : ouvrir chaque commerce, bâtir
// chaque projet du village, faire venir les villageois. Les étapes sont écrites ici, les chiffres et les recettes sont
// tirés des données (ARTISANS, ILE.PROJETS, ILE.VILLAGE, ATELIER.RECETTES) : la page suit le jeu sans être réécrite.
//   - guidesGeneres() : [{ categorie: 'guides', entree }] ; une entrée a `etapes` : [[intitulé, texte]], dans l'ordre.
//   - CATEGORIE_GUIDES : la catégorie « Comment faire », en tête du livre.
// Lu par scripts/build-encyclopedie.mjs et tests/engine/encyclopedie-guides.test.mjs.

import { DATA } from '../../js/engine/catalog.js';

export const CATEGORIE_GUIDES = { id: 'guides', icone: '🧭', nom: 'Comment faire', entrees: [] };

const O = () => DATA.OBJETS;
const nombre = (n) =>
  Number(n)
    .toLocaleString('fr-FR')
    .replace(/\u202f/g, ' ');
const bas = (o) => (O()[o] ? O()[o].nom.toLowerCase() : o);
const nomBloc = (b) => (DATA.ATELIER.BLOCS[b] ? DATA.ATELIER.BLOCS[b].nom : O()[b] ? O()[b].nom : b);
const quantites = (m) =>
  Object.entries(m)
    .map(([o, n]) => `${n} ${bas(o)}`)
    .join(', ');
const rang = (k) => (k === 1 ? 'le premier' : `le ${k}e`);
const s = (n) => (n > 1 ? 's' : '');

// La recette de l'Atelier d'un bloc : « (Atelier : 8 pierre, 3 lingot de fer, 4 bois) », ou ''.
function atelier(b) {
  const r = DATA.ATELIER.RECETTES[b];
  return r && r.entrees ? ` (Atelier : ${quantites(r.entrees)})` : '';
}

const palierAmitie = (p) => DATA.AMITIE.ECHELLE.NOMS[p] || `palier ${p}`;

// Le plafond des commerces en mots : « le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; … ».
function textePlafond() {
  const P = DATA.ARTISANS.PLAFOND || {};
  const V = P.VILLAGEOIS || [],
    Q = P.PORT || [];
  return V.map((v, k) => {
    const port = Q[k] > 1 ? ` et le port au niveau ${Q[k]}` : '';
    return `${rang(k + 1)} : ${v} villageois${port}`;
  }).join(' ; ');
}

// Ce que fabrique le commerce `id` : [[pièce, matières, appris]].
function recettesDuCommerce(id) {
  const c = DATA.ARTISANS.COMMERCES[id];
  const lignes = [],
    vu = new Set();
  const ajoute = (r) => {
    for (const [sortie, qte] of Object.entries(r.sortie || {})) {
      if (vu.has(sortie)) continue;
      vu.add(sortie);
      const icone = O()[sortie] && O()[sortie].icone ? `${O()[sortie].icone} ` : '';
      const nom = `${icone}${O()[sortie] ? O()[sortie].nom : sortie}${qte > 1 ? ` (×${qte})` : ''}`;
      // (le palier d'amitié qu'il faut pour ouvrir le commerce : la pièce est apprise dès l'ouverture)
      const appris = r.palier > DATA.ARTISANS.AMITIE ? `amitié « ${palierAmitie(r.palier)} »` : "dès l'ouverture";
      const auChoix = r.auChoix ? `${r.auChoix.n} au choix (${r.auChoix.parmi.map(bas).join(', ')})` : '';
      lignes.push([nom, [quantites(r.entrees || {}), auChoix].filter(Boolean).join(', ') || '—', appris]);
    }
  };
  for (const r of Object.values(c.RECETTES || {})) ajoute(r);
  for (const r of Object.values(DATA.VILLAGE.PRIX.ARTISANS)) if (r.commerce === id) ajoute(r);
  for (const o of Array.isArray(c.TOUJOURS) ? c.TOUJOURS : Object.keys(c.TOUJOURS || {}))
    if (!vu.has(o))
      lignes.push([`${O()[o] ? `${O()[o].icone || ''} ${O()[o].nom}`.trim() : o}`, "toujours à l'étal", '—']);
  return lignes;
}

function guideCommerce(id) {
  const A = DATA.ARTISANS,
    c = A.COMMERCES[id];
  const T = (DATA.TACHES.LISTE || {})[c.tache] || {};
  const J = A.JOURS,
    E = DATA.ILE.PROJETS.ecole;
  const L = c.LOCAL || {};
  const voulu = A.AMITIE;
  const etapes = [
    [
      "L'envie",
      `Un villageois en a l'envie après ${J} jours à la tâche « ${T.nom || c.tache} »${E && E.envie ? ` (${Math.ceil(J / E.envie)} jours une fois l'école bâtie)` : ''}. Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent.`,
    ],
    [
      "L'amitié",
      `Être « ${palierAmitie(voulu)} » avec lui (${DATA.AMITIE.ECHELLE.PALIERS[voulu]} points d'amitié) : lui parler, lui offrir ce qu'il aime.`,
    ],
    [
      'Le local',
      `Une pièce close (des murs, une porte) avec ${L.etabli || nomBloc(c.etabli).toLowerCase()}${atelier(c.etabli)} et un comptoir${atelier(A.COMPTOIR)} ; dehors, à ${A.ENSEIGNE} case${s(A.ENSEIGNE)} au plus de la porte, ${L.enseigne || nomBloc(c.enseigne).toLowerCase()}${atelier(c.enseigne)}.`,
    ],
    ['La place au village', `Le nombre de commerces suit le village : ${textePlafond()}.`],
    [
      'Lui confier',
      "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place.",
    ],
    [
      'Ensuite',
      `L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à ${DATA.RANGEMENT.PORTEE} cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (${A.FACON} % du prix). Il apprend de nouvelles pièces quand votre amitié grandit.`,
    ],
  ];
  return {
    id: `guide_${id}`,
    terme: `Ouvrir ${c.nom.replace(/^La |^Le |^L'/, (m) => m.toLowerCase())}`,
    decouverte: ['depart'],
    liens: [],
    description: `${c.nom} est tenue par un villageois devenu ${c.metier} : c'est lui qui en a l'envie, c'est toi qui décides.`,
    etapes,
    tableau: { colonnes: ['Pièce', 'Matières', 'Appris'], lignes: recettesDuCommerce(id) },
    objets: [c.etabli, A.COMPTOIR, c.enseigne].filter((o) => O()[o]),
  };
}

// La matière des murs d'un projet (celle de sa liste qui n'est ni une fenêtre ni une porte), en mots.
function murs(p) {
  const B = DATA.ATELIER.BLOCS;
  const m = Object.keys(p.blocs || {}).find((b) => B[b] && B[b].mur && !B[b].fenetre && !B[b].porte);
  return m === 'mur_pierre' ? 'en pierre' : m === 'mur_bois' ? 'en bois' : m ? `en ${bas(m)}` : '';
}

function guideProjet(id) {
  const P = DATA.ILE.PROJETS,
    p = P[id];
  const avant = [];
  if (p.place) avant.push(p.place > 1 ? `la place du village au niveau ${p.place}` : 'la place du village posée');
  if (p.apres) avant.push(`${P[p.apres].nom.toLowerCase()} bâtie`);
  if (id === 'port') avant.push('le port posé (son comptoir au bord de la mer)');
  const etapes = [];
  etapes.push(['Avant', avant.length ? `Il faut ${avant.join(' et ')}.` : 'La place du village posée.']);
  if (id === 'port') {
    const prix = DATA.PORT.NIVEAUX.map((n, k) =>
      n.prix && n.prix.pieces ? `niveau ${k + 1} : ${nombre(n.prix.pieces)}` : '',
    )
      .filter(Boolean)
      .join(' ; ');
    etapes.push([
      'Le choisir',
      `À la fenêtre de la place (le panneau du village). La bourse du village paie le prochain niveau dès qu'elle a la somme (${prix} pièces).`,
    ]);
    etapes.push(['Ensuite', `${p.effet} Le projet se refait jusqu'au dernier niveau.`]);
  } else {
    etapes.push([
      'Le choisir',
      `À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie ${nombre(p.prix)} pièces dès qu'elle les a.`,
    ]);
    etapes.push([
      'Les blocs',
      `Le village te donne : ${quantites(p.blocs)}. Tu les poses où tu veux, de la forme que tu veux.`,
    ]);
    const cle = nomBloc(p.cle).toLowerCase(),
      mur = DATA.ATELIER.BLOCS[p.cle] && DATA.ATELIER.BLOCS[p.cle].sur === 'mur';
    etapes.push([
      'Le finir',
      p.cle === 'boite_aux_lettres'
        ? `Une pièce close aux murs ${murs(p)} avec un lit (la paillasse), et la boîte aux lettres contre sa porte.`
        : `Une pièce close aux murs ${murs(p)} (portes et fenêtres comptent pour tous), et le ${cle} ${mur ? 'accroché à un de ses murs, dedans ou sur la façade' : 'dedans'}. Les blocs donnés ne se comptent pas : ce qui reste est à toi.`,
    ]);
    etapes.push(["Ce qu'il apporte", p.effet]);
  }
  return {
    id: `guide_projet_${id}`,
    terme: id === 'port' ? 'Développer le port' : `Bâtir : ${p.nom.toLowerCase()}`,
    decouverte: ['depart'],
    liens: [],
    description: `${p.icone} ${p.nom}${p.repetable ? ' (se refait)' : ''} : un projet du village, payé par sa bourse.`,
    etapes,
    objets: id === 'port' ? [] : [p.cle].filter((o) => O()[o]),
  };
}

function guideVillageois() {
  const V = DATA.ILE.VILLAGE;
  const niveaux = V.NIVEAUX.map(
    (n, k) => `niveau ${k + 1} : ${n.villageois} villageois${n.prix ? ` (${nombre(n.prix)} pièces)` : ''}`,
  ).join(' ; ');
  return {
    id: 'guide_villageois',
    terme: 'Faire venir des villageois',
    decouverte: ['depart'],
    liens: [],
    description:
      'Les villageois arrivent sur la place, pas par le port : il leur faut une maison et de la place au village.',
    etapes: [
      ['La place', `Poser le panneau du village${atelier(V.PLACE)} : la place du village, une seule.`],
      [
        'Une maison libre',
        'Une pièce close avec un lit libre et une boîte aux lettres contre sa porte (le projet « Logement » en donne les blocs).',
      ],
      [
        'De la place',
        `Le niveau de la place fixe combien de villageois l'île accueille ; il monte par la bourse du village : ${niveaux}.`,
      ],
      [
        "L'arrivée",
        `Au plus un villageois tous les ${V.ARRIVEE.PERIODE} jours, de ${V.ARRIVEE.HEURES[0]} h à ${V.ARRIVEE.HEURES[1]} h.`,
      ],
    ],
    objets: [V.PLACE, 'boite_aux_lettres'].filter((o) => O()[o]),
  };
}

// Les pages « Comment… » : [{ categorie, entree }].
export function guidesGeneres() {
  const out = [guideVillageois()];
  for (const id of Object.keys(DATA.ARTISANS.COMMERCES)) out.push(guideCommerce(id));
  for (const id of Object.keys(DATA.ILE.PROJETS)) out.push(guideProjet(id));
  return out.map((entree) => ({ categorie: 'guides', entree }));
}
