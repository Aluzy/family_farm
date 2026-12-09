/* ==========================================================================
   L'aide de l'île à bâtir (fiche I7d, docs/jeu.md « Le récit retiré de l'interface »).

   Les textes de l'aide de l'île : des règles, pas d'histoire, dans le ton de l'aide
   d'avant (js/ui/aide.js, qui les montre). Ce module ne lit que le moteur et les données (aucun élément de la page) :
   tests/engine/village-textes.test.mjs les lit dans Node et vérifie qu'aucun ne cite un nom du récit, la calèche,
   son cocher ni les hameaux (VILLAGE.SANS_RECIT).
     ficheIle(state)          la fiche « L'île à bâtir » (À propos › Fiches d'aide, en tête) : le port, le bac, ses
                              commandes, l'import, le chemin et le portage, les villageois, leurs tâches, le tableau,
                              l'amitié, les liens, les traits, la part, l'étal, les vocations, les fêtes, les projets,
                              la chronique et les noms, les commerces ;
     reglesIle(state)         les règles principales d'À propos qui changent sur l'île (le port, les paliers) ;
     sourceEquipementIle      ce que dit une pièce d'équipement qui ne se fabrique pas à l'Atelier.
   ========================================================================== */

import { DATA } from '../engine/catalog.js';
import { formatNumber } from '../engine/format.js';
import { unlockLevel } from '../engine/levels.js';
import { heuresPort } from '../engine/port.js';
import { chapterCount } from '../engine/campaign.js';

const n = (x) => formatNumber(x);
const nomObjet = (id) => ((DATA.OBJETS[id] && DATA.OBJETS[id].nom) || id).toLowerCase();
const prixNiveau = (k) => {
  const p = (DATA.PORT.NIVEAUX[k - 1] || {}).prix || {};
  return Object.entries(p).map(([o, q]) => (o === 'pieces' ? `${n(q)} pièces` : `${n(q)} ${nomObjet(o)}${q > 1 && !/s$/.test(nomObjet(o)) ? 's' : ''}`)).join(', ');
};
const OUTILS = { hache: 'une hache', pioche: 'une pioche', canne: 'une canne à pêche', faux: 'une faux', houe: 'une houe' };
const tachesNoms = () => Object.values(DATA.TACHES.LISTE).map((t) => `${t.icone} ${t.nom.charAt(0).toLowerCase()}${t.nom.slice(1)}${t.outil ? ` (${OUTILS[t.outil] || t.outil})` : ''}`).join(', ');
const traitsNoms = () => Object.values(DATA.TRAITS.LISTE).map((t) => `${t.icone} ${t.nom[1]}`).join(', ');
const paliersLiens = () => Object.keys(DATA.VILLAGE.LIENS.PALIERS).join(', ');

// (I5b : la mercerie, ses étapes, la teinture, les deux artisans)
function mercerieIle() {
  const M = DATA.ARTISANS.COMMERCES.mercerie, D = M.DEUX || {}, T = DATA.ARTISANS.TEINTURE || {};
  const couleurs = Object.values(T.COULEURS || {}).map((x) => x.nom).join(', ');
  return `Un villageois qui s'occupe des bêtes (${n(DATA.ARTISANS.JOURS)} jours) rêve d'une mercerie : son établi, le rouet et le métier à tisser. Sa laine (celle de la tonte, que tu déposes au coffre commun) devient du fil, le fil du tissu, le tissu des vêtements (gants, manteau, salopette, tablier) ou des tapis ; chaque étape vaut plus que la précédente, ${n(DATA.ARTISANS.LOTS)} lots par jour en tout. Avec un colorant du mortier (${couleurs}), elle teint le vêtement : les villageois le portent, et un manteau les garde au chaud sous la pluie. Sans mercerie, tu tisses et tu couds à l'Atelier. Quand le village compte ${n(D.VILLAGEOIS || 6)} villageois, un second villageois qui en a l'envie peut la rejoindre (sur sa fiche) : l'un file et tisse, l'autre coud, deux fois plus de lots.`;
}

// (I3e : le garde-manger commun et la cuisine du village)
function gardeMangerIle() {
  const G = DATA.VILLAGE.GARDE_MANGER || {};
  return `Un appui sur la boîte à nourriture ou le réfrigérateur, « Le rendre commun » : les villageois y mangent, et ce que leur travail produit qui se mange (les champs, le verger, la pêche, les bêtes…) y va de lui-même, jusqu'à ${n(G.RESERVE)} jours de repas du village (réglable dans sa fenêtre, de rien à ${n(Math.max(...(G.RESERVES || [5])))} jours) ; le reste va au coffre. Tu y déposes toi-même ce que tu veux. Au réfrigérateur, ce qui périt garde sa fraîcheur ; dans la boîte, il vieillit. La boîte commune reste celle du village quand tu achètes le réfrigérateur : la famille mange au réfrigérateur. Sa fenêtre dit combien de jours de repas il contient et ce qui manque à la cuisine du village.`;
}
function cuisineIle() {
  const C = (DATA.VILLAGE.GARDE_MANGER || {}).CUISINE || {};
  return `Un appui sur une cuisinière ou un four posés dans une maison, « Cuisine du village » (${n(C.MAX || 2)} au plus) : avec un garde-manger commun, la tâche « cuisine » devient la sienne. Chaque cuisinier y fait ${n(DATA.TACHES.ACTIONS)} plats le matin, autant l'après-midi après son repas, avec ce que contient le garde-manger (la farine, l'huile, le sucre se prennent au coffre) et les y range ; plusieurs cuisiniers en font plus. Un plat nourrit mieux que ses légumes. Le soir, on mange ensemble à la table commune : les plats se partagent, et chacun goûte à tous ceux de la table (le bonheur des plats et de leur variété). La cuisinière fume tant qu'on y cuisine.`;
}

// La fiche « L'île à bâtir ».
export function ficheIle(state) {
  const P = DATA.PORT, B = P.BAC, V = DATA.VILLAGE, A = DATA.AMITIE, E = A.ECHELLE;
  const VOC = DATA.VOCATIONS.village;
  return {
    nom: 'L\'île à bâtir',
    icone: '🏝️',
    lignes: [
      ['L\'île', `Une île vierge, un abri sur la terre de ta ferme, un port au bout du chemin : tout le reste est à bâtir. ${chapterCount(state)} paliers (la fenêtre « L'île ») disent où tu en es : remplis leurs objectifs, chacun donne son XP, ses points de technologie et sa récompense. Il n'y a pas d'histoire écrite : la chronique note la tienne.`],
      ['Le port', `Le seul commerce de l'île, sur la côte. Au comptoir, sous la halle (dès le niveau ${unlockLevel('marche')}, ouvert ${heuresPort()}), tout se vend au prix de vente, sans limite : le bac emporte tout. On y achète aussi les semences débloquées ; elles vont droit à la ferme. La carte du monde le montre, la boussole y mène.`],
      ['Le chemin et le portage', `Ce qu'on vend, on le porte : ${n(V.PORTAGE.MAINS)} volumes à la main (le bois et les planches comptent 2, la pierre, les minerais et les lingots 3). Charge sur la ferme (la fenêtre du port, onglet Porter), décharge sous la halle : tout se vend d'un coup. Le chemin est à toi : en mode Construire, pose-le, reprends-le, déplace-le, sur la ferme comme dehors (avec les pas japonais, les lanternes, les barrières, les bancs, le pont de planches pour une rivière) ; dessus, on va ${n(V.CHEMIN.VITESSE)} % plus vite.`],
      ['Le bac', `Il accoste tous les ${n(B.PERIODE)} jours, de ${n(B.HEURES[0])} h à ${n(B.HEURES[1])} h (le calendrier marque ses jours ⛴️) : il emporte les caisses de ce qui a été vendu, livre ce que tu as importé et amène les villageois, un par passage.`],
      ['Les commandes du bac', `À chaque passage, il demande quelques objets que tu sais produire, avec une prime : honore-les au comptoir avec ce que tu as porté (le prix de vente, la prime, ${n(P.COMMANDES.XP)} XP), jusqu'au passage suivant. Une commande manquée s'efface sans rien coûter.`],
      ['L\'import', 'Ce que l\'île ne donne pas se commande au port (onglet Import), un rang par niveau du port : les jeunes arbres et la vigne ; le cacao, la vanille, le café (le sucre et les épices sont à l\'épicerie) ; les bêtes ; les plans des meubles de collection ; des fleurs rares. Payé d\'avance, livré au passage suivant du bac.'],
      ['L\'ail des ours et la salicorne', `Ils ne se cultivent pas : ils poussent sauvages, l'ail des ours dans les sous-bois, la salicorne sur le sable, au bord de la mer. Ramasse-les à la main (${n(DATA.RECOLTE.SORTES.ail_ours_sauvage.fin.ail_ours[0])} à ${n(DATA.RECOLTE.SORTES.ail_ours_sauvage.fin.ail_ours[1])} à la fois) : ils repoussent quelques nuits plus tard.`],
      ['Les niveaux du port', `Il grandit en ${n(P.NIVEAUX.length)} niveaux (onglet Le port) : apporte les matériaux au chantier, puis paie (le niveau 2 : ${prixNiveau(2)}). Chaque niveau allonge le quai, ouvre un rang de l'import, apporte plus de commandes et accueille plus de villageois.`],
      ['Les villageois', `Bâtis une maison libre (une pièce close, un lit que la famille ne prend pas, une boîte aux lettres posée dehors contre la porte) : au passage du bac, un villageois débarque et s'y installe (${n(V.ARRIVEE.BOURSE)} pièces en poche). Les suivants viennent s'il reste de la place au village. Chacun vit sa journée : lever, travail, repas, sorties, causeries, coucher. Au travail, il fait ${n(DATA.TACHES.ACTIONS)} actions le matin, mange à midi (au garde-manger, au réfrigérateur ou à la boîte, un plat d'abord) et en refait autant l'après-midi : un plat lui en donne une de plus (une encore avec le restaurant) ; sans rien à manger, il se repose l'après-midi et fait une action de moins le lendemain. La nuit, il dort dans son lit ; sans lit, il se repose. Personne ne part.`],
      ['Les tâches', `C'est toi qui les donnes, sur la fiche d'un villageois : ${tachesNoms()}. Il la fait chaque jour à son poste, à ses heures ; ce qu'il produit va au coffre de la ferme. L'outil, tu le fabriques et tu le lui donnes : sans lui, ou sans rien à faire, la tâche attend et il le dit.`],
      ['Le garde-manger commun', gardeMangerIle()],
      ['La cuisine du village', cuisineIle()],
      ['Le tableau', 'Le bouton 📊 de la carte du joueur : pour chaque villageois, sa tâche, ce qu\'il a coûté (ses repas, sa part, ce que son travail a pris au coffre), ce qu\'il a produit et le solde, hier ou sur sept jours ; un appui sur un prénom, ses sept jours. Un repère pour décider qui fait quoi.'],
      ['La part', `Chaque nuit, un villageois garde ${n(V.PART)} % de la valeur de ce qu'il a produit : des objets de sa récolte, jamais des pièces de ta caisse. Il en mange s'il a faim ; le reste se vend pour lui au bac et remplit sa bourse.`],
      ['Le coffre commun', `Pose le coffre commun (Atelier) près de la place du village et déposes-y ce que tu veux vendre : en fin d'après-midi, les villageois viennent y acheter ce qu'ils adorent, ce dont ils ont besoin (un vêtement, un meuble), ce qu'ils aiment. Leurs pièces vont à qui l'a déposé, et ils sont plus heureux. Tu reprends tes dépôts sans rien payer et tu achètes ceux des villageois.`],
      ['L\'amitié', `Chaque villageois a sa jauge d'amitié avec toi (${E.NOMS.join(', ')}) : parle-lui (+${n(A.PAROLE)} par jour), offre-lui un cadeau par jour (ses goûts se découvrent en offrant : +${n(A.CADEAU.adore)} pour ce qu'il adore, ${n(A.CADEAU.deteste)} pour ce qu'il déteste). Elle ne baisse jamais en ton absence.`],
      ['Les liens', `Entre eux aussi, ils se lient (${paliersLiens()}) à force de se croiser : voisins, au même poste, à table, en sortie, à la fête. Deux amis sont plus heureux et travaillent mieux ensemble ; deux villageois proches forment un foyer si tu leur bâtis une maison, et un enfant peut y naître.`],
      ['Les traits', `Chacun a deux ou trois traits parmi douze (${traitsNoms()}) : ils pèsent sur ses horaires, ses phrases, ses postes préférés et ses affinités. On les découvre en le voyant vivre ou en l'écoutant ; sa fiche dit ceux qu'on connaît.`],
      ['Les commerces', `Un villageois qui a pratiqué ${n(DATA.ARTISANS.JOURS)} jours la tâche d'une filière a envie d'ouvrir son commerce (sa bulle, sa fiche, la chronique le disent). Il faut son amitié (« ${E.NOMS[DATA.ARTISANS.AMITIE]} » au moins) et un local que tu bâtis : une pièce close avec l'établi et le comptoir, l'enseigne dehors, près de la porte. Puis c'est toi qui décides (« Ouvrir », sur sa fiche). L'artisan achète sa matière au coffre commun avec sa bourse (les pièces vont à qui l'y a déposée ; à façon, tu la déposes dans le coffre du commerce), fait ${n(DATA.ARTISANS.LOTS)} lots par jour (un de plus avec l'ancienneté), vend au comptoir : à toi, aux villageois, et le surplus au bac. Tu peux lui commander une pièce, ou la faire à façon avec ta matière. La forge : des lingots, des clous, des charnières, des lames ; l'amitié lui apprend de nouvelles pièces.`],
      ['La mercerie', mercerieIle()],
      ['La scierie, la boulangerie, la fromagerie', `Trois autres commerces, de trois autres filières. La scierie (un villageois du bois) : des planches, et les ${n(Object.keys(DATA.MEUBLES).length)} meubles de la maison, que le menuisier fait sur commande (ils entrent dans ta maison) ou pour les maisons des villageois. La boulangerie (un villageois des champs) : le pain et les tartes au four à bois ; un villageois sans provisions vient y chercher son pain, qu'il mange à son repas. La fromagerie (un villageois des bêtes) : la faisselle, et la tomme, qui s'affine ${n(Math.max(...Object.values(DATA.VILLAGE.PRIX.ARTISANS).map((r) => r.cave || 0)))} nuits en cave. Un commerce ne te retire rien : tu peux toujours scier, cuire et cailler toi-même ; il fait mieux ou autre chose, en petite quantité. Le village tient d'autant plus de commerces qu'il a de villageois et que son port est grand (sa fiche dit ce qui manque).`],
      ['Les vocations', `L'île prend une vocation de ce que tu y bâtis (la fenêtre « L'île », onglet Vocations) : ${VOC.icone} ${VOC.nom.toLowerCase()} (les fêtes, les projets, les repas partagés, l'amitié entre villageois, une jolie place), ou une ferme productive. Chacune a ses paliers, jamais perdus, qui débloquent des plans et des projets.`],
      ['Les fêtes', 'Fixe une fête un jour à venir (une par mois de lune) : il faut une place (le panneau du village, un puits ou une table de jardin) et des plats cuisinés. De 17 h à 21 h, tous viennent sur la place. La veillée de pleine lune se tient d\'elle-même, dès deux villageois et une place.'],
      ['Les projets', 'Le lavoir, le kiosque, la fontaine, le four commun, la place, le jardin partagé : lance un projet, apporte ses matériaux, pose son chantier, envoie des villageois y travailler. Fini, il prend son dessin achevé.'],
      ['La chronique et les noms', `Le menu 📜 « Chronique » note de lui-même les moments qui comptent (une ligne datée) ; 📌 en épingle une, ✏️ y écrit ta note. Tu nommes ton île au départ, le village quand le ${n(V.NOMS.VILLAGE_A)}e villageois s'installe, les commerces et les maisons (« ✏️ Renommer », à tout moment ; ${n(DATA.DEPART.NOM_MIN)} à ${n(DATA.DEPART.NOM_MAX)} signes). Le panneau du village (Atelier) porte son nom.`],
    ],
  };
}

// Les règles principales d'À propos qui changent sur l'île : { commerce, paliers }.
export function reglesIle(state) {
  return {
    commerce: `Le port, au bout du chemin : on y vend tout ce qui se vend, au prix de vente et sans limite, ce qu'on y a porté ; on y achète les semences (le prix d'achat monte un peu à chaque achat) et, par le bac, tous les ${n(DATA.PORT.BAC.PERIODE)} jours, ce que l'île ne donne pas. Le bac amène aussi les villageois, qui travaillent pour la ferme et gardent une part de ce qu'ils produisent.`,
    paliers: `${chapterCount(state)} paliers disent comment l'île se bâtit : s'installer, vendre au port, accueillir, élever, faire travailler, ouvrir un commerce, un village de dix ; le dernier ouvre le jeu libre.`,
  };
}

// Ce que dit une pièce d'équipement qui ne se fabrique pas à l'Atelier (elle se cousait dans un hameau).
export const sourceEquipementIle = 'Elle viendra d\'un commerce de l\'île.';
