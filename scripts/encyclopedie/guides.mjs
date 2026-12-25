// Les pages « Comment… » de l'encyclopédie (la refonte de l'encyclopédie, lot 2) : ouvrir chaque commerce, bâtir
// chaque projet du village, faire venir les villageois ; bâtir chaque bâtiment de la ferme, gagner des gestes, gagner
// des pièces, nourrir sa famille. Les étapes sont écrites ici, les chiffres et les recettes sont
// tirés des données (ARTISANS, ILE.PROJETS, ILE.VILLAGE, ATELIER.RECETTES) : la page suit le jeu sans être réécrite.
//   - guidesGeneres() : [{ categorie: 'guides', entree }] ; une entrée a `etapes` : [[intitulé, texte]], dans l'ordre.
//   - CATEGORIE_GUIDES : la catégorie « Comment faire », en tête du livre.
// Lu par scripts/build-encyclopedie.mjs et tests/engine/encyclopedie-guides.test.mjs.

import { DATA } from '../../js/engine/catalog.js';
import { effetDuPlat, texteEffet } from '../../js/engine/ile/effets-plats.js';
import { texteEquipement } from './fiches.mjs';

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

// Les couples et les enfants du village (js/engine/liens.js, VILLAGE.LIENS).
function guideCouples() {
  const L = DATA.VILLAGE.LIENS;
  return {
    id: 'guide_couples',
    terme: 'Les couples et les enfants du village',
    decouverte: ['depart'],
    liens: [],
    description: "Deux villageois très liés finissent par s'aimer. À toi de leur donner un toit.",
    etapes: [
      [
        'Devenir proches',
        'Les villageois se lient en vivant ensemble : voisins, au même poste, à la même table, à la même fête.',
      ],
      [
        "S'aimer",
        "Une nuit, deux proches forment un couple, d'eux-mêmes : une notification le dit, 💕 sur leur fiche.",
      ],
      [
        'Leur maison',
        "Une maison à deux lits d'adulte, où personne d'autre n'habite ; puis « 🏡 Vivre ensemble », sur leur fiche ou leur boîte aux lettres.",
      ],
      [
        'Un enfant',
        `Un lit d'enfant libre dans leur maison${atelier('meuble_lit_enfant')}, puis « 👶 Un enfant ? » : il naît ${L.ENFANT.ATTENTE} nuits plus tard et leur ressemble. ${L.ENFANT.MAX} enfants au plus, un lit chacun.`,
      ],
      [
        'Il grandit',
        `Un bébé dort dans son lit ${L.ENFANT.BEBE} jours, puis joue sur la place. Un enfant ne travaille pas et ne compte pas dans la place du village.`,
      ],
    ],
    objets: ['meuble_lit_enfant'].filter((o) => O()[o]),
  };
}

/* ---------- les bâtiments de la ferme ---------- */

// Le niveau du joueur qui débloque `id` (NIVEAUX.liste), ou 0.
const niveauDe = (id) => DATA.NIVEAUX.liste.findIndex((n) => (n.debloque || []).includes(id)) + 1;
const avantNiveau = (id) => {
  const n = niveauDe(id);
  return n > 1 ? `Le niveau ${n} du joueur : avant, son bloc clé ne paraît pas à l'Atelier.` : 'Dès le départ.';
};
const piece = 'une pièce close (des murs tout autour, sans toucher le bord de la carte)';

// Une enceinte et son enclos (le Poulailler, l'Étable : blocs.js conditionsEnclos).
function etapesEnclos(cle, bete) {
  return [
    ['Le bloc clé', `${nomBloc(cle)}${atelier(cle)}, posé dans ${piece}.`],
    ['Deux portes', "Une porte de l'enceinte donne sur le dehors ; une autre donne dans l'enclos."],
    [
      "L'enclos",
      `Des barrières${atelier('barriere')} tout autour de la case devant la seconde porte, jointes aux murs, sans ouverture (${DATA.ATELIER.ENCLOS_MAX} cases au plus). Laisse libre la case devant la porte.`,
    ],
    ['La place', `Une case libre par ${bete}, dans l'enceinte (hors ${nomBloc(cle).toLowerCase()}) et dans l'enclos.`],
  ];
}

const BATIMENTS = {
  poulailler: () => {
    const P = DATA.POULAILLER,
      a = DATA.ANIMAUX.poule,
      r = DATA.ATELIER.RECETTES.nid_poule;
    return {
      nom: 'Le Poulailler',
      icone: '🐔',
      cle: 'nichoir',
      etapes: [
        ['Avant', avantNiveau('poulailler')],
        ...etapesEnclos('nichoir', 'poule'),
        [
          'Les poules',
          `Elles ne s'achètent pas : un nid garni (Atelier : ${quantites(r.entrees)}) en fait venir une. Son niveau fixe combien il en loge (${P.CAPACITE.join(', ')}) ; il monte dans sa fenêtre (${P.PRIX_NIVEAUX.filter(
            (x) => x > 0,
          )
            .map(nombre)
            .join(', ')} pièces).`,
        ],
        [
          'Ensuite',
          `Chaque nuit, une poule nourrie pond ${a.oeufsParNuit} œuf : ${a.poulesParBle} poules mangent 1 blé, pris au Silo.`,
        ],
      ],
    };
  },
  paturage: () => {
    const P = DATA.PATURAGE,
      A = DATA.ANIMAUX,
      R = DATA.ATELIER.RECETTES;
    return {
      nom: "L'Étable",
      icone: '🐑',
      cle: 'mangeoire',
      etapes: [
        ['Avant', avantNiveau('paturage')],
        ...etapesEnclos('mangeoire', `place (un mouton en prend 1, une vache ${P.PLACES_PAR_VACHE})`),
        [
          'Les bêtes',
          `Elles ne s'achètent pas : une pierre à sel et du foin font venir un mouton (Atelier : ${quantites(R.sel_mouton.entrees)}) ou une vache (${quantites(R.sel_vache.entrees)}).`,
        ],
        [
          'Ensuite',
          `Chaque nuit, un mouton mange ${A.mouton.pailleParNuit} paille et sa laine se tond tous les ${A.mouton.joursLaine} jours nourris ; une vache mange ${A.vache.pailleParNuit} paille et donne ${A.vache.laitParNuit} lait.`,
        ],
      ],
    };
  },
  ecurie: () => {
    const C = DATA.CHEVAL,
      r = DATA.ATELIER.RECETTES.licol_cheval;
    return {
      nom: "L'Écurie",
      icone: '🐴',
      cle: 'ratelier',
      etapes: [
        ['Avant', avantNiveau('ecurie')],
        ['Le bloc clé', `${nomBloc('ratelier')}${atelier('ratelier')}, posé dans ${piece}.`],
        ['La porte', "Une porte de l'enceinte donne sur le dehors (pas d'enclos)."],
        ['La place', `${C.PLACES} cases libres dans l'enceinte, hors le râtelier.`],
        [
          'Le cheval',
          `Un licol et des friandises (Atelier : ${quantites(r.entrees)}) le font venir. En selle, tu vas ${String(C.VITESSE).replace('.', ',')} fois plus vite ; il mange ${C.RATION} paille par nuit.`,
        ],
      ],
    };
  },
  serre: () => ({
    nom: 'La Serre',
    icone: '🌱',
    cle: 'bac_semis',
    etapes: [
      ['Avant', avantNiveau('serre')],
      ['Le bloc clé', `${nomBloc('bac_semis')}${atelier('bac_semis')}, posé dans ${piece} avec une porte.`],
      [
        'Les bacs',
        'Ses murs deviennent du verre. Chaque case libre de la pièce, hors le passage derrière ses portes, se laboure à la houe : un bac de culture, sans compter dans le plafond de terre. Pour une plus grande serre, agrandis la pièce.',
      ],
      [
        'Ensuite',
        "Le cacao, la vanille et le café ne poussent que là ; quelques légumes aussi. Seul l'asperseur peut y entrer : on rebouche un bac et on l'y pose.",
      ],
    ],
  }),
  silo: () => {
    const S = DATA.ATELIER.SILO;
    return {
      nom: 'Le Silo',
      icone: '🛖',
      cle: 'bloc_silo',
      etapes: [
        ['Avant', avantNiveau('silo')],
        ['Les blocs', `Des blocs de silo${atelier('bloc_silo')}, posés dehors côte à côte, sur une même rangée.`],
        [
          'La forme',
          `${S.LARGEUR} colonnes hautes de ${S.HAUTEUR} blocs au moins : un bloc posé sur un autre rehausse sa colonne (${S.HAUTEUR_MAX} au plus). Un seul silo.`,
        ],
        [
          'Ensuite',
          `Chaque bloc garde ${S.BLES_PAR_BLOC} blés ; on l'agrandit en largeur ou en hauteur. Le blé ne se sème qu'une fois le Silo bâti ; il nourrit les poules et le moulin.`,
        ],
      ],
    };
  },
  moulin: () => ({
    nom: 'Le Moulin',
    icone: '⚙️',
    cle: 'meule',
    etapes: [
      ['Avant', avantNiveau('moulin')],
      ['La meule', `${nomBloc('meule')}${atelier('meule')}, posée au centre d'${piece} avec une porte.`],
      [
        'La tour',
        `Tous les murs de la pièce hauts de ${DATA.ATELIER.MOULIN.HAUTEUR} blocs : en mode Construire, choisis le niveau 1 puis 2 et touche les murs pour les rehausser.`,
      ],
      [
        'Ensuite',
        `Il moud le blé en farine (1 blé, 1 farine, en ${DATA.RECETTES.farine.temps} secondes), sans courant ; la mouture se lance dans sa fenêtre. Sa voilure tourne quand il moud.`,
      ],
    ],
  }),
};

function guideBatiment(id) {
  const b = BATIMENTS[id]();
  return {
    id: `guide_batiment_${id}`,
    terme: `Bâtir : ${b.nom.replace(/^La |^Le |^L'/, (m) => m.toLowerCase())}`,
    decouverte: ['depart'],
    liens: [],
    description: `${b.icone} ${b.nom} : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.`,
    etapes: b.etapes,
    objets: [b.cle].filter((o) => O()[o]),
  };
}

/* ---------- les gestes, les pièces, le repas ---------- */

const OUTIL = (o) => (DATA.PERSONNAGE.GESTES.OUTILS[o] || {}).nom || o;

function guideGestes() {
  const G = DATA.PERSONNAGE.GESTES,
    C = DATA.COMPETENCES,
    E = DATA.EQUIPEMENT;
  const lignes = [
    ['Ton niveau', `${G.PAR_JOUR} gestes par jour et par outil, +${G.PAR_NIVEAU} par niveau`],
    ['Un repas', "remet tous les compteurs à zéro, à n'importe quelle heure (« Manger »)"],
    ['Un plat', `+${G.PLAT} geste par outil jusqu'au repas suivant`],
    ['Le restaurant communautaire bâti', `+${DATA.VILLAGE.CADENCE.RESTAURANT} de plus pour un plat`],
  ];
  for (const o of Object.keys(O())) {
    const e = effetDuPlat(o);
    if (e && e.actions && !O()[o].retire) lignes.push([`${O()[o].icone || ''} ${O()[o].nom}`.trim(), texteEffet(o)]);
  }
  for (const o of Object.keys(E.PIECES)) {
    const p = E.PIECES[o];
    if ((p.gestes || p.tous) && O()[o]) lignes.push([`${O()[o].icone || ''} ${O()[o].nom}`.trim(), texteEquipement(o)]);
  }
  lignes.push(['Les compétences', `+1 aux outils de la compétence à ses niveaux ${C.ACTIONS.join(' et ')}`]);
  lignes.push(['Une journée sans repas', `−${G.FAIM} par outil le lendemain`]);
  return {
    id: 'guide_gestes',
    terme: 'Gagner des gestes',
    decouverte: ['depart'],
    liens: [],
    description: `Chaque outil a ses gestes du jour : ${Object.keys(G.OUTILS).map(OUTIL).join(', ')}. Labourer, arroser, couper, piocher, faucher, pêcher, cueillir et cuisiner en coûtent un ; ramasser, semer, récolter, fabriquer, vendre et bâtir ne coûtent rien.`,
    etapes: [
      ['Monter de niveau', `Chaque niveau du joueur donne +${G.PAR_NIVEAU} geste à chaque outil.`],
      [
        'Manger',
        `Un repas remet les compteurs à zéro ; un plat donne +${G.PLAT} geste par outil jusqu'au repas suivant. Certains plats en donnent plus (le tableau).`,
      ],
      [
        'Porter son équipement',
        'Le chapeau de paille, les gants, le tablier, la salopette : depuis la fiche du personnage, dans la fenêtre Famille.',
      ],
      ['Pratiquer', `Chaque compétence donne un geste de plus à ses outils aux niveaux ${C.ACTIONS.join(' et ')}.`],
      [
        'Ne pas sauter de repas',
        `Une journée sans repas retire ${G.FAIM} geste par outil le lendemain (jamais moins de ${G.MIN}).`,
      ],
    ],
    tableau: { colonnes: ['Source', 'Gestes'], lignes },
  };
}

function guidePieces() {
  const Et = DATA.ETOILES,
    V = DATA.VILLAGE.BOURSE,
    Ec = DATA.ILE.ECONOMIE;
  return {
    id: 'guide_pieces',
    terme: 'Gagner des pièces',
    decouverte: ['depart'],
    liens: [],
    description: `Tu pars avec ${nombre(DATA.VILLAGE.DEPART.PIECES)} pièces. Elles se gagnent en vendant : au port, au coffre commun, aux villageois.`,
    etapes: [
      [
        'Vendre au port',
        "Le port bâti et le village fondé, son comptoir achète tout ce qui se vend, sans limite, à prix fixe : le prix de l'île, le même à chaque vente.",
      ],
      [
        'Soigner la récolte',
        `Seules les étoiles font varier ce prix : une récolte ou un plat se vend ${Et.COEF.map((c) => `${c} %`).join(', ')} du prix selon sa note (la houe, l'arrosoir, l'engrais, la pleine lune, la compétence d'agriculture).`,
      ],
      [
        'Transformer',
        'Un plat ou un produit des chaînes vaut plus que ses ingrédients ; les recettes de luxe (cacao, café, vanille, bière) se vendent le triple.',
      ],
      [
        'Le coffre commun',
        `Posé près de la place, il est le marché de l'île (${V.COMMUN.CASES} cases) : les villageois y achètent ce qu'ils aiment et ce dont ils ont besoin (un vêtement, un meuble), et leurs pièces vont à toi.`,
      ],
      [
        'La taxe',
        `Chaque revenu est taxé la nuit au profit du village (${Ec.TAUX} % au départ, réglable à la mairie de ${Ec.TAUX_MIN} à ${Ec.TAUX_MAX} %) : cette bourse paie la place et les projets.`,
      ],
    ],
  };
}

function guideFamille() {
  const Bo = DATA.ATELIER.BOITE,
    H = DATA.BONHEUR;
  return {
    id: 'guide_famille',
    terme: 'Nourrir sa famille',
    decouverte: ['depart'],
    liens: [],
    description:
      "On arrive sans nourriture : tout ce qui se mange vient de l'île. La famille mange à la boîte à nourriture, puis au réfrigérateur.",
    etapes: [
      [
        'Les premiers jours',
        'Cueille les baies et les fruits sauvages, pêche, ramasse : un aliment se mange depuis le sac (« Manger »).',
      ],
      [
        'La boîte à nourriture',
        `Posée dans une pièce close du foyer${atelier('boite_nourriture')} : ${Bo.PLATS} aliments différents, ${Bo.QUANTITE} de chacun. Les membres qui ont faim y mangent, d'abord ce qui périme le plus tôt.`,
      ],
      [
        'Cuisiner',
        `La cuisinière${atelier('cuisiniere')} (niveau ${niveauDe('cuisine')}) et le four${atelier('four_pierre')} (niveau ${niveauDe('four')}), posés dans la maison. Un plat nourrit mieux que ses ingrédients.`,
      ],
      [
        'Le bonheur',
        `Les ${H.PLATS_MAX} meilleurs plats différents de la journée le font monter (+${H.PLATS.cuisine} de la cuisinière, +${H.PLATS.four} du four, plus avec de l'huile, un fruit, du cacao, du café ou de la vanille) ; une table variée encore plus. Les aliments crus ne donnent rien.`,
      ],
      [
        'Le réfrigérateur',
        `Niveau ${niveauDe('frigo')} : la boîte revient au sac et la famille mange au frigo ; un plat pris frais y dure plus longtemps.`,
      ],
    ],
  };
}

// Les pages « Comment… » : [{ categorie, entree }].
export function guidesGeneres() {
  const out = [guideVillageois(), guideCouples()];
  for (const id of Object.keys(DATA.ARTISANS.COMMERCES)) out.push(guideCommerce(id));
  for (const id of Object.keys(DATA.ILE.PROJETS)) out.push(guideProjet(id));
  for (const id of Object.keys(BATIMENTS)) out.push(guideBatiment(id));
  out.push(guideGestes(), guidePieces(), guideFamille());
  return out.map((entree) => ({ categorie: 'guides', entree }));
}
