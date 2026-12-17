/* ---------- les commandes : ce que fait le joueur, nommé, vérifié, annulable ----------
   (la nouvelle vision, ticket F0-3 : un pas vers les mondes partagés, où un serveur jouera les mêmes
   commandes avec le même moteur)

   Une commande est un objet simple, que l'on peut écrire, envoyer, garder dans un journal et rejouer :
     { id, type, args }
   `type` est l'une des clés de COMMANDES ; `args` ses arguments (des nombres, des textes) ; `id` un
   identifiant unique donné par celui qui l'émet (l'interface, plus tard un autre joueur) : le moteur
   ne le fabrique pas (il n'a ni horloge ni hasard à lui), il le rend tel quel.

   executerCommande(state, cmd) applique la commande par les fonctions du moteur qui existaient déjà
   (blocs.js, etage.js : elles vérifient tout et mutent la partie) et renvoie leur résultat, plus :
     - `id` : celui de la commande ;
     - `inverses` : les commandes qui la défont (vide : rien à défaire, comme une colonne de silo
       rehaussée). Une commande inverse vérifie d'abord que ce qu'elle défait est
       toujours là (`attendu`) : si la case a changé depuis, elle échoue sans rien toucher.
   Une commande refusée ne change rien à la partie : { ok: false, error }.

   Les commandes du chantier (le mode Construire, js/ui/chantier.js) :
     bloc.poser       { sorte, case, sens? }   poser au sol (sur un mur : le changer ; un meuble : son sens)
     bloc.reprendre   { case, attendu? }       reprendre ce qui est sur la case (un meuble : sur l'une de ses cases)
     bloc.remettre    { case, avant, apres }   défaire un changement : `apres` repris, `avant` reposé
     bloc.deplacer    { de, vers, attendu? }   emporter un bloc seul ou un meuble de sa case d'ancrage `de` à `vers`
     bloc.tourner     { case }                 un quart de tour
     bloc.orienter    { case, sorte, sens }    remettre un meuble dans le sens `sens`
     bloc.peindre     { case, variante }       repeindre un meuble (A-3 : l'id de sa variante de couleur)
     mur.rehausser    { sorte, case }          un bloc de plus sur un mur (niveaux 1 et 2)
     mur.abaisser     { case, niveau?, attendu? } reprendre le bloc du dessus d'un mur
     etage.poser      { sorte, case, sens? }   sur l'étage d'une pièce (un meuble : son sens)
     etage.reprendre  { case, attendu? }       (un meuble : sur l'une de ses cases)
     etage.remettre   { case, avant, apres }   défaire un changement sur l'étage
     etage.deplacer   { de, vers, attendu? }   emporter un bloc seul ou un meuble de l'étage de `de` à `vers`
     etage.tourner    { case }                 un quart de tour, à l'étage (A-1)
     etage.orienter   { case, sorte, sens }    remettre un meuble de l'étage dans le sens `sens`
     etage.peindre    { case, variante }       repeindre un meuble de l'étage (A-3)
   (bloc.poser et etage.poser prennent aussi `variante?` : la couleur d'un meuble qui en a plusieurs)
     fantome.poser    { sorte, case, sens? }   poser le plan fantôme d'un bloc qu'on n'a pas (F23 lot E, fantomes.js)
     fantome.retirer  { case, attendu? }       retirer un plan
     fantome.batir    { case }                 bâtir un plan : le bloc, ou de quoi le fabriquer, du sac et des coffres à
                                                portée du plan (sans inverse : la fabrication ne se défait pas)
     solEtage.poser   { sorte, case, niveau }  un sol aux niveaux 1 et 2
     solEtage.reprendre { case, niveau, attendu? }
     solEtage.remettre { case, niveau, avant, apres } défaire un sol changé pour un autre

   Les commandes du potager et de la nuit (sans inverse : une graine semée, une parcelle arrosée, une
   récolte, une nuit dormie ne se défont pas ; l'énergie dépensée non plus) :
     potager.arroser  { parcelle }             un geste d'arrosoir : la parcelle et la forme de son niveau (crops.js arroserGeste)
     potager.arroser  { parcelle }
     potager.recolter { parcelle, direct?, faux? } (direct : à l'inventaire, sans attendre le personnage ; faux : fauchée)
     potager.labourer { case }                 labourer une case d'herbe (ou reboucher une parcelle vide)
     potager.toutPlanter  { lieu, culture }    « Planter partout », « Arroser tout », « Récolter tout »
     potager.toutArroser  { lieu }
     potager.toutRecolter { lieu, direct? }
     arrosoir.remplir { case }                 remplir l'arrosoir au puits de cette case
     bac.semer        { case, fleur }          semer une graine de fleur dans un bac à fleurs vide (js/engine/bacs.js)
     bac.recolter     { case }                 couper à la faux les fleurs d'un bac en fleurs
     massif.cueillir  { case }                 cueillir à la main les fleurs semées dans l'herbe (js/engine/massifs.js)
     tonnelet.remplir { case, objet }          mettre une tomme d'alpage, un moût de houblon dans un tonnelet vide (tonnelets.js)
     compost.jeter    { case, objet, quantite } jeter des aliments de l'inventaire dans un bac à compost (compost.js)
     potager.engrais  { parcelle }             mettre un engrais sur une culture arrosée : elle gagne un cycle (compost.js)
   Les bêtes (E-6, sans inverse non plus) :
     poules.nourrir   { }                      une poule (« Nourrir une poule »)
     poules.toutNourrir { }                    « Nourrir tout »
     poulailler.agrandir { }                   le niveau suivant du Poulailler
     etable.tondre    { mouton }               tondre ce mouton (son identifiant)
     etable.herbes    { oui }                  les vaches aux herbes de montagne (ou à la paille)
     etable.place     { }                      acheter une place de plus à l'Étable
     etable.mangeoire { }                      remplir la mangeoire de l'Étable (la paille du sac et des coffres)
     ramassage.prendre { tas }                 prendre un tas qui attend (ramassage.js : un id de tas,
                                                une ruche pleine « ruche:<case> », un tonnelet prêt
                                                « tonnelet:<case> », un bac à compost « compost:<case> » compris)
   La cuisine (E-7, sans inverse : une préparation lancée, un plat mangé ne se défont pas comme un mur ;
   « Annuler » une préparation en attente est une commande à part entière) :
     cuisine.lancer   { recette }               lancer une recette à son atelier
     cuisine.annuler  { station, rang }         retirer la préparation en attente n° `rang` de la file
     cuisine.arreter  { station }               arrêter la préparation en cours (ses ingrédients rendus)
     cuisine.ameliorer { station }              monter le Four ou la Cuisine d'un niveau (une place de file de plus)
     moulin.moudre    { quantite }              verser du blé au Moulin
     moulin.annuler   { }                       reprendre le blé du Moulin
     frigo.ranger     { objet, quantite }       mettre au réfrigérateur ; frigo.sortir : l'en sortir
     frigo.sortir     { objet, quantite }
     frigo.toutRanger { }                       « Tout ranger » ; frigo.urgent : ce qui périme bientôt
     frigo.urgent     { }
     frigo.acheter    { }                       le réfrigérateur ; frigo.agrandir : le niveau suivant
     frigo.agrandir   { }
     boite.deposer    { objet, quantite }       la boîte à nourriture du foyer ; boite.reprendre
     boite.reprendre  { objet, quantite }
     coffre.deposer   { objet, quantite }       le sac et le coffre (rangement.js) : du sac au coffre ; coffre.reprendre :
     coffre.reprendre { objet, quantite }       du coffre au sac ; coffre.toutDeposer : tout le sac au coffre
     coffre.toutDeposer { }
     coffre.envoyer   { objet, quantite, vers } un aliment du coffre au réfrigérateur (« frigo ») ou à la boîte (« boite »)
     sac.poser        { objet, quantite, case } poser au sol, en tas sur la case du personnage, ce qu'on sort du sac
     manger           { objet? }                manger sur le pouce (sac?, dehors? : acceptés, sans effet ; F21)
   Les outils de la ferme (E-9, sans inverse ; sans positions de chute : ce qui tombe va droit à
   l'inventaire, comme dans un monde en ligne, qui ne ramasse pas) :
     outil.couper     { arbre, fort? }          un coup de hache (un arbre, un buisson : « col,rang » de son pied)
     outil.casser     { rocher, fort? }         un coup de pioche (« col,rang »)
     outil.caillou    { rocher }                ramasser un caillou à la main
     outil.faucher    { touffe }                un coup de faux (« x,y » en px, le pied de la touffe)
     outil.faucherAutour { touffes }            le coup fort de la faux : les touffes autour (au plus 60)
     outil.pecher     { eau, coin? }            un lancer (etang, mare ; lac, riviere, mer : le grand monde)
     verger.cueillir  { arbre }                 cueillir les fruits d'un arbre du verger (son id)
   Les changements de l'île (I9b : une île partagée ; sans inverse, ce qui est pris revient seul, au jour dit) :
     monde.recolter   { piece, geste?, fort?, variante?, depuis? } couper, casser, faucher, cueillir ou ramasser la
                                                pièce « sorte:x,y » du grand monde (monde-recolte.js) ; ce qu'elle
                                                lâche va au coffre commun ; pêcher dehors : outil.pecher (lac,
                                                riviere, mer) ; bâtir dehors : bloc.poser, bloc.reprendre…
   La progression de la ferme (E-10, M.5 : commune à tous ses joueurs ; sans inverse) :
     atelier.fabriquer { recette }              une recette de l'Atelier (un bloc, un outil, un meuble…)
     atelier.construire { station }             construire un atelier qui s'achète (la Presse)
     appareil.basculer  { appareil }            allumer ou éteindre un appareil
     appareil.ameliorer { appareil }            son niveau suivant ; appareil.entretenir, appareil.reparer
     appareil.entretenir { appareil }
     appareil.reparer { appareil }
     arbre.planter    { sorte, case }           planter un arbre (un plant, une graine) ou semer une fleur sur une case
   Les machines de l'Atelier et ce qui traîne au sol (E-13, sans inverse) :
     botteleuse.verser { case }                 jeter ses fibres dans l'entonnoir d'une botteleuse
     botteleuse.sortir { case }                 la botte d'une botteleuse pleine : sa paille à l'inventaire
     chaine.verser    { case }                  jeter les ingrédients dans l'entonnoir d'une chaîne
     distributeur.verser { case }               jeter son blé dans un distributeur de grain
     morceau.ramasser { n }                     prendre un morceau tombé au sol (bois, pierre, un produit)
     cueillette.ramasser { cueillette }         ramasser à la main (« sorte:case » : une branche, une baie…)
     nuit.dormir      { }                       se coucher, de 20 h à 7 h (le temps défile en accéléré)
     nuit.lever       { }                       se lever (le temps reprend son rythme)
     nuit.partagee    { }                       E-5 : toute la nuit d'un coup, à n'importe quelle heure
                                                (le monde en ligne la joue, quand tous sont couchés)
     temps.sommeil    { oui }                   I9a2 : un monde de l'île, tous les joueurs connectés couchés (ou
                                                plus) : la nuit y défile dix fois plus vite (js/engine/temps-monde.js ;
                                                le monde seul la joue, comme nuit.partagee)
   I9a2 : dans un monde de l'île (l'horloge vivante), executerCommande(state, c, { acteur }) joue la commande avec
   l'énergie de son acteur (state.energies, posée dans state.energie le temps de la commande : temps-monde.js).
   Le commerce au port (l'île à bâtir, fiche I1b ; js/engine/port.js, sans inverse : une vente, un achat ne se
   défont pas) — `case` : celle du personnage, à PORT.PORTEE cases du comptoir :
     port.vendre      { objet, quantite, case } vendre au comptoir (au prix de vente : market.js)
     port.acheter     { objet, quantite, case } acheter une semence (à son cours, qui monte)
   Le bac, les commandes et les niveaux (fiche I1c ; js/engine/bac.js, sans inverse) :
     port.honorer     { commande, case }        honorer une commande du bac avec ce qu'on a porté
     port.contrat     { contrat, case }         accepter un contrat d'export proposé (fiche I8b)
     port.livrer      { contrat, case }         livrer à un contrat accepté ce qu'on a porté de son objet (fiche I8b)
     port.apporter    { case }                  apporter au chantier du port les matériaux portés du niveau suivant
     port.agrandir    { case }                  payer le niveau suivant (ses matériaux apportés)
   Les tâches des villageois (l'île à bâtir, fiche I3c ; js/engine/taches.js, sans inverse) :
     villageois.attribuer { id, tache }        confier une tâche (TACHES.LISTE) au villageois `id` ; « aucune » : plus de tâche
     villageois.outil     { id, outil }        lui donner son outil (hache, pioche, faux, canne) ; « reprendre » : le reprendre
   Les liens entre villageois (l'île à bâtir, fiche I6b ; js/engine/liens.js, sans inverse) :
     villageois.foyer     { a, b, maison? }     proposer à deux proches de vivre ensemble (la maison : sa boîte aux lettres)
     villageois.enfant    { foyer }             proposer à un foyer d'accueillir un enfant (il viendra par le prochain bac)
   L'amitié avec les villageois (fiche I9d, en ligne ; js/engine/villageois-amitie.js, sans inverse ; dans un monde de
   l'île, avec l'amitié de l'acteur : temps-monde.js) :
     villageois.parler    { id, n?, activite?, but? } lui parler (sa bulle ; n : le rang de l'appui, activite : ce que la
                                                carte le voit faire, but : celui de sa sortie)
     villageois.offrir    { id, objet }         lui offrir un cadeau (un par jour)
     villageois.accueillir { id }               le nouveau venu a frappé à sa porte : il est chez lui
   L'étal du joueur (l'île à bâtir, fiche I4 ; js/engine/bourse.js, l'inverse l'un de l'autre) :
     commun.deposer   { objet, quantite }       déposer au coffre commun (du sac et des coffres, puis du réfrigérateur)
     commun.reprendre { objet, quantite }       reprendre ce qu'on y a déposé (au sac)
     commun.acheter   { objet, quantite }       acheter ce que les villageois y ont déposé (chacun paie son déposant)
   Le garde-manger commun et la cuisine du village (l'île à bâtir, fiche I3e ; js/engine/garde-manger.js, sans
   inverse : la même commande, oui à faux, reprend ce qu'elle a donné) :
     village.commun   { oui, sorte? }           rendre la boîte à nourriture (« boite ») ou le réfrigérateur (« frigo ») commun au village, ou non
     village.reserve  { jours }                 les jours de repas du village que le travail y dépose au plus (0 : rien)
     village.cuisine  { case, oui }             la cuisinière ou le four de la case : de la cuisine du village, ou non
   Les commerces d'artisans (l'île à bâtir, fiche I5a ; js/engine/artisans.js, sans inverse) :
     commerce.ouvrir    { id, sorte }                   le villageois `id` ouvre le commerce `sorte` (forge…) : la décision du joueur
     commerce.acheter   { commerce, objet, quantite }   acheter au comptoir du commerce (au prix de vente : à l'artisan)
     commerce.commander { commerce, recette, facon? }   lui commander une pièce, payée d'avance ou à façon (la matière du joueur)
     commerce.lettres   { commerce, lettres? }          les lettres de son enseigne (une couleur débloquée ; sans : d'origine)
     commerce.rejoindre { id, commerce }                I5b : le villageois `id` rejoint le commerce en second (la décision du joueur)
     commerce.suggerer  { id, sorte }                   I9e, en ligne : un invité très ami du villageois suggère au
                                                        propriétaire de l'île qu'il ouvre ce commerce (rien ne change : le
                                                        journal du monde et l'avis au propriétaire ; artisans.js)
   Les noms et la chronique (l'île à bâtir, fiche I7g ; I9e : des commandes, pour qu'en ligne ils soient ceux du monde ;
   js/engine/noms.js, chronique.js, sans inverse) :
     nom.donner        { quoi, texte, id? }      nommer l'île, le village (quoi : ile, village), une maison (id : la case de sa
                                                boîte aux lettres) ou un commerce (id : le sien) ; une maison sans texte perd
                                                son nom
     chronique.epingler { n, oui }              épingler (ou détacher) la ligne `n` de la chronique
     chronique.noter   { n, texte? }            écrire sa note sur la ligne `n` (sans texte : l'effacer) ; dans un monde de
                                                l'île, la ligne porte le compte de qui l'a épinglée ou annotée (par)
*/

import { envoyerEnFormation } from './ile/ecole.js';
import { deposerALaBanque, rendreDeLaBanque } from './ile/banque.js';
import { batirFantome, fantomeAt, poserFantome, retirerFantome } from './fantomes.js';
import { deposerCommande } from './commande-voilier.js';
import { ameliorerCoffre, deposerAuCoffre, envoyerDuCoffre, poserDuSac, reprendreDuCoffre, toutDeposer } from './rangement.js';
import { objectifsARevoir } from './campaign.js';
import { DATA } from './catalog.js';
import { fail, maintainDevice, repairDevice, toggleDevice, upgradeDevice } from './devices.js';
import {
  blocAt, blocDessus, casesCouvertes, deplacerBloc, hauteurPile, matiereDessus, poserBloc, rehausser,
  peindreBloc, reprendreBloc, sensBloc, solAt, basculerPortail, tournerBloc,
} from './blocs.js';
import { AUCUN, tapisserMurs, tapisserPiece } from './papiers.js';
import { deplacerEtage, dessusEtage, etageBlocs, etageCouvertes, fenetresHautes, peindreEtage, poserEtage, poserSolEtage, reprendreEtage, reprendreSolEtage, sensEtage, solsEtage, tournerEtage } from './etage.js';
import { arroserGeste, harvest, hoe, plant } from './crops.js';
import { harvestAll, plantAll, waterAll } from './automation.js';
import { remplirArrosoir } from './arrosoir.js';
import { buyPasture, feedAllHens, feedHen, remplirMangeoireJoueur, setCowHerbs, shear, upgradePoulailler } from './animals.js';
import { pickUp } from './ramassage.js';
import { recolterBac, semerBac } from './bacs.js';
import { cueillirMassif } from './massifs.js';
import { remplirTonnelet } from './tonnelets.js';
import { acheterAuVillageois, changerStatut, deposerAuCommun, joueurAcheteAuCommun, reprendreDuCommun } from './bourse.js';
import { acheterAuCommerce, choisirLettres, commanderAuCommerce, ouvrirCommerce, rejoindreCommerce, suggererCommerce } from './artisans.js';
import { epinglerLigne, noterLigne, renommerEtNoter } from './chronique.js';
import { nomsDe } from './noms.js';
import { engraisser, jeterAuCompost } from './compost.js';
import { chargerStation } from './ile/station-arrosage.js';
import { ameliorerStation, buildStation, cancelMilling, cancelQueued, startMilling, startRecipe, stopCurrent } from './kitchen.js';
import { buildFridge, moveAllToFridge, moveExpiringToFridge, moveFromFridge, moveToFridge, upgradeFridge } from './fridge.js';
import { deposerBoite, reprendreBoite } from './repas.js';
import { eatSnack } from './family.js';
import { castLine, chopTree, mineRock, ramasserCaillou, ramasserMorceau, scytheAround, scytheGrass } from './outils.js';
import { sortirBotte, verserFibres } from './botteleuse.js';
import { verserChaine } from './chaines.js';
import { verserGrain } from './distributeur.js';
import { craft, ramasser } from './atelier.js';
import { harvestTree } from './orchard.js';
import { recolterPieceMonde } from './monde-recolte.js';
import { planterIci } from './plantation.js';
import { goToSleep, nuitPartagee, seLever } from './night.js';
import { avecActeur, poserSommeil } from './temps-monde.js';
import { acheterAuPort, dechargerAuPort, vendreAuPort } from './port.js';
import { agrandirPort, apporterAuChantier, honorerCommande } from './bac.js';
import { accepterContrat, livrerContrat } from './contrats.js';
import { chargerPortage, dechargerPortage } from './portage.js';
import { attribuer, donnerOutil, reprendreOutil } from './taches.js';
import { accueillirEnfant, formerFoyer } from './liens.js';
import { accueillirAuVillage, offrirVillageois, parlerAuVillageois } from './villageois-amitie.js';
import { designerCuisine, designerGardeManger, reglerReserve } from './garde-manger.js';
import { ileDeLaPartie } from './ile/jeu.js';
import { ileEnDonnees } from './ile/sauvegarde.js';
import { monterPlace } from './ile/village.js';
import { donnerAuVillage, reglerTaux } from './ile/economie.js';
import { abandonnerProjet, avancerProjet, choisirProjet } from './ile/projets.js';

const CHANGE = 'Ce qui était posé là a changé depuis.';

// Ce qui est sur la case `c` au sol : le bloc du dessus, le bloc, le sol (ce que reprend un appui).
export function surCase(state, c) {
  return blocDessus(state, c) || blocAt(state, c) || solAt(state, c) || null;
}
// La case d'ancrage du meuble qui couvre `c` (sinon `c`).
function ancreDe(state, c) {
  if (blocAt(state, c)) return c;
  const couvertes = casesCouvertes(state);
  return couvertes.has(c) ? couvertes.get(c) : c;
}

const cmd = (type, args) => ({ type, args });

// Les arguments : chaque commande dit ce qu'elle attend (« case » : une case, « sorte » : un bloc de
// l'Atelier, « sens » : 0 à 3, « niveau » : 1 ou 2, « texte » : un texte quelconque) ; un « ? » le rend
// facultatif.
const CONTROLES = {
  case: (v) => Number.isInteger(v) && v >= 0,
  sorte: (v) => typeof v === 'string' && !!DATA.ATELIER.BLOCS[v],
  sens: (v) => Number.isInteger(v) && v >= 0 && v <= 3,
  variante: (v) => typeof v === 'string' && /^[a-z_]{1,30}$/.test(v),
  niveau: (v) => v === 1 || v === 2,
  texte: (v) => typeof v === 'string' && v.length > 0,
  culture: (v) => typeof v === 'string' && !!DATA.CULTURES[v],
  lieu: (v) => v === 'potager' || v === 'serre',
  drapeau: (v) => v === true || v === false,
  objet: (v) => typeof v === 'string' && !!DATA.OBJETS[v],
  recette: (v) => typeof v === 'string' && !!DATA.RECETTES[v],
  coord: (v) => typeof v === 'string' && /^\d{1,6},\d{1,6}$/.test(v),
  coords: (v) => Array.isArray(v) && v.length > 0 && v.length <= 60 && v.every((x) => typeof x === 'string' && /^\d{1,6},\d{1,6}$/.test(x)),
  eau: (v) => typeof v === 'string' && /^[a-z]{1,20}$/.test(v),
  // (I9b : une pièce du grand monde, « sorte:x,y » ; le geste qu'on y fait)
  piece: (v) => typeof v === 'string' && /^[a-z_]{1,30}:\d{1,6},\d{1,6}$/.test(v),
  geste: (v) => v === 'couper' || v === 'casser' || v === 'faucher' || v === 'cueillir' || v === 'ramasser',
  recetteAtelier: (v) => typeof v === 'string' && !!DATA.ATELIER.RECETTES[v],
  station: (v) => typeof v === 'string' && !!DATA.STATIONS[v],
  appareil: (v) => typeof v === 'string' && /^[A-Za-z0-9_:-]{1,40}$/.test(v),
  mode: (v) => typeof v === 'string' && /^[a-z_]{1,20}$/.test(v),
  fleur: (v) => typeof v === 'string' && !!(DATA.BACS && DATA.BACS.FLEURS[v]),
  quantite: (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e6,   // (0 : le moteur dit pourquoi)
  // (I9d : ce que fait un villageois, le but de sa sortie : un mot)
  mot: (v) => typeof v === 'string' && /^[a-z_]{1,24}$/.test(v),
  // (I3c : une tâche des villageois, ou « aucune » ; un outil de travail, ou « reprendre » ; des objets à vendre)
  tache: (v) => typeof v === 'string' && (v === 'aucune' || !!((DATA.TACHES && DATA.TACHES.LISTE) || {})[v]),
  outil: (v) => v === 'reprendre' || v === 'hache' || v === 'pioche' || v === 'faux' || v === 'canne',
  objets: (v) => Array.isArray(v) && v.length <= 40 && v.every((x) => typeof x === 'string' && !!DATA.OBJETS[x]),
  // (I9e : ce qu'on nomme ; un texte libre, peut-être vide, borné : le moteur le nettoie ; le rang d'une ligne)
  nomme: (v) => v === 'ile' || v === 'village' || v === 'maison' || v === 'commerce',
  ecrit: (v) => typeof v === 'string' && v.length <= 400,
  rang: (v) => Number.isInteger(v) && v >= 0 && v <= 1e9,
  // les papiers peints (js/engine/papiers.js) : un motif, ou « aucun » ; le niveau 0 (en bas) ou 1 (l'étage) ;
  // des murs et leur motif (l'annulation : { [case du mur]: motif | aucun }, 400 au plus)
  motif: (v) => v === AUCUN || (typeof v === 'string' && !!(DATA.PAPIERS_PEINTS || {})[v]),
  niveauPapier: (v) => v === 0 || v === 1 || v === 2,
  murs: (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0 && Object.keys(v).length <= 400
    && Object.entries(v).every(([k, m]) => /^\d{1,7}$/.test(k) && (m === AUCUN || (typeof m === 'string' && !!(DATA.PAPIERS_PEINTS || {})[m]))),
};

export const COMMANDES = {
  'bloc.poser': {
    args: { sorte: 'sorte', case: 'case', sens: 'sens?', variante: 'variante?' },
    executer(state, { sorte, case: c, sens = 0, variante = null }) {
      const b = DATA.ATELIER.BLOCS[sorte];
      const avant = surCase(state, c), sous = blocAt(state, c);
      // (ce qui se pose sur un bloc libre : posé dessus, le bloc reste ; un bloc de silo sur le silo : la
      // colonne monte, rien à défaire)
      const surLibre = !!b.sur && sous === b.sur && !blocDessus(state, c);
      const empile = !!sous && sous === sorte && !!b.silo;
      const r = poserBloc(state, sorte, c, sens, variante);
      if (!r.ok) return r;
      const inverses = empile ? []
        : avant && avant !== sorte && !surLibre ? [cmd('bloc.remettre', { case: c, avant, apres: sorte })]
          : [cmd('bloc.reprendre', { case: c, attendu: sorte })];
      return { ...r, inverses };
    },
  },
  'fantome.poser': {
    args: { sorte: 'sorte', case: 'case', sens: 'sens?' },
    executer(state, { sorte, case: c, sens = 0 }) {
      const r = poserFantome(state, sorte, c, sens);
      return r.ok ? { ...r, inverses: [cmd('fantome.retirer', { case: c, attendu: sorte })] } : r;
    },
  },
  'fantome.retirer': {
    args: { case: 'case', attendu: 'sorte?' },
    executer(state, { case: c, attendu }) {
      const f = fantomeAt(state, c);
      if (attendu && (!f || f.sorte !== attendu)) return fail(CHANGE);
      const r = retirerFantome(state, c);
      return r.ok ? { ...r, inverses: [cmd('fantome.poser', { sorte: r.sorte, case: c, sens: r.sens || 0 })] } : r;
    },
  },
  'fantome.batir': {
    args: { case: 'case' },
    executer: (state, { case: c }) => batirFantome(state, c),
  },
  'bloc.reprendre': {
    args: { case: 'case', attendu: 'sorte?' },
    executer(state, { case: c, attendu }) {
      const avant = surCase(state, c);
      if (attendu && avant !== attendu) return fail(CHANGE);
      const sensAvant = sensBloc(state, ancreDe(state, c));
      const r = reprendreBloc(state, c);
      if (!r.ok) return r;
      const sorte = r.sorte || avant;
      return { ...r, inverses: [cmd('bloc.poser', { sorte, case: r.case !== undefined ? r.case : c, sens: r.sens || sensAvant || 0, ...(r.variante ? { variante: r.variante } : {}) })] };
    },
  },
  'bloc.remettre': {
    args: { case: 'case', avant: 'sorte', apres: 'sorte' },
    executer(state, { case: c, avant, apres }) {
      if (surCase(state, c) !== apres) return fail(CHANGE);
      const r = reprendreBloc(state, c);
      if (!r.ok) return r;
      // (une fenêtre percée rend son mur d'elle-même ; sinon l'ancien bloc est reposé)
      if (surCase(state, c) !== avant) {
        const p = poserBloc(state, avant, c);
        if (!p.ok) { poserBloc(state, apres, c); return p; }
      }
      return { ok: true, sorte: avant, case: c, inverses: [cmd('bloc.poser', { sorte: apres, case: c })] };
    },
  },
  'bloc.deplacer': {
    args: { de: 'case', vers: 'case', attendu: 'sorte?' },
    executer(state, { de, vers, attendu }) {
      if (attendu && surCase(state, de) !== attendu) return fail(CHANGE);
      if (de === vers) return fail('Il est déjà là.');
      const r = deplacerBloc(state, de, vers);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('bloc.deplacer', { de: vers, vers: r.de, attendu: r.sorte })] };
    },
  },
  // (le portail : un appui l'ouvre ou le ferme ; l'inverse le rebascule)
  'portail.basculer': {
    args: { case: 'case' },
    executer(state, { case: c }) {
      const r = basculerPortail(state, c);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('portail.basculer', { case: c })] };
    },
  },
  'bloc.tourner': {
    args: { case: 'case' },
    executer(state, { case: c }) {
      const sensAvant = sensBloc(state, ancreDe(state, c));
      const r = tournerBloc(state, c);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('bloc.orienter', { case: r.case, sorte: r.sorte, sens: sensAvant })] };
    },
  },
  // (tournerBloc saute un sens où le meuble ne tient pas : au plus trois quarts de tour)
  'bloc.orienter': {
    args: { case: 'case', sorte: 'sorte', sens: 'sens' },
    executer(state, { case: c, sorte, sens }) {
      if (blocAt(state, c) !== sorte) return fail(CHANGE);
      const avant = sensBloc(state, c);
      for (let k = 0; k < 3 && sensBloc(state, c) !== sens; k++) if (!tournerBloc(state, c).ok) break;
      if (sensBloc(state, c) !== sens) return fail(`${DATA.ATELIER.BLOCS[sorte].nom} : pas la place de le tourner ici.`);
      return { ok: true, sorte, case: c, sens, inverses: [cmd('bloc.orienter', { case: c, sorte, sens: avant })] };
    },
  },
  'bloc.peindre': {
    args: { case: 'case', variante: 'variante' },
    executer(state, { case: c, variante }) {
      const r = peindreBloc(state, c, variante);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('bloc.peindre', { case: r.case, variante: r.avant })] };
    },
  },
  // les papiers peints : poser un motif (ou « aucun ») sur les murs d'une pièce close ; l'annulation remet ceux d'avant
  'piece.tapisser': {
    args: { case: 'case', motif: 'motif', niveau: 'niveauPapier' },
    executer(state, { case: c, motif, niveau }) {
      const r = tapisserPiece(state, c, motif, niveau);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('murs.tapisser', { murs: r.avant, niveau })] };
    },
  },
  'murs.tapisser': {
    args: { murs: 'murs', niveau: 'niveauPapier' },
    executer(state, { murs, niveau }) {
      const r = tapisserMurs(state, murs, niveau);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('murs.tapisser', { murs: r.avant, niveau })] };
    },
  },
  'mur.rehausser': {
    args: { sorte: 'sorte', case: 'case' },
    executer(state, { sorte, case: c }) {
      const r = rehausser(state, sorte, c);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('mur.abaisser', { case: c, attendu: r.sorte || sorte })] };
    },
  },
  'mur.abaisser': {
    args: { case: 'case', niveau: 'niveau?', attendu: 'sorte?' },
    executer(state, { case: c, niveau, attendu }) {
      if (niveau && hauteurPile(state, c) !== niveau + 1) return fail(`Niveau ${niveau} : la gomme reprend le bloc du dessus des murs hauts de ${niveau + 1} blocs.`);
      if (attendu && !(hauteurPile(state, c) > 1 && matiereDessus(state, c) === attendu)) return fail(CHANGE);
      const r = reprendreBloc(state, c);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('mur.rehausser', { sorte: r.sorte, case: c })] };
    },
  },
  // (le niveau : 1, l'étage, par défaut ; 2 au-dessus ; chaque niveau, les mêmes commandes. Ses inverses le
  // gardent : `nv`)
  'etage.poser': {
    args: { sorte: 'sorte', case: 'case', sens: 'sens?', variante: 'variante?', niveau: 'niveau?' },
    executer(state, { sorte, case: c, sens, variante, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      const avant = etageBlocs(state, n)[c];
      const r = poserEtage(state, sorte, c, sens || 0, variante || null, n);
      if (!r.ok) return r;
      // (un tableau accroché sur un mur : seulement lui à reprendre)
      if (r.dessus) return { ...r, inverses: [cmd('etage.reprendre', { case: c, attendu: sorte, ...nv })] };
      return { ...r, inverses: [avant && avant !== sorte ? cmd('etage.remettre', { case: c, avant, apres: sorte, ...nv }) : cmd('etage.reprendre', { case: c, attendu: sorte, ...nv })] };
    },
  },
  'etage.reprendre': {
    args: { case: 'case', attendu: 'sorte?', niveau: 'niveau?' },
    executer(state, { case: c, attendu, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      // (ce que reprend un appui : le tableau accroché, sinon le bloc, sinon la fenêtre haute)
      const avant = dessusEtage(state, n)[c] || etageBlocs(state, n)[c] || fenetresHautes(state, n)[c];
      if (attendu && avant !== attendu) return fail(CHANGE);
      const r = reprendreEtage(state, c, n);
      if (!r.ok) return r;
      // (un meuble repris sur l'une de ses cases : reposé sur sa case d'ancrage, dans son sens)
      return { ...r, inverses: [cmd('etage.poser', { sorte: r.sorte || avant, case: r.case !== undefined ? r.case : c, ...(r.sens ? { sens: r.sens } : {}), ...(r.variante ? { variante: r.variante } : {}), ...nv })] };
    },
  },
  'etage.remettre': {
    args: { case: 'case', avant: 'sorte', apres: 'sorte', niveau: 'niveau?' },
    executer(state, { case: c, avant, apres, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      if (etageBlocs(state, n)[c] !== apres) return fail(CHANGE);
      const r = reprendreEtage(state, c, n);
      if (!r.ok) return r;
      if (etageBlocs(state, n)[c] !== avant) {
        const p = poserEtage(state, avant, c, 0, null, n);
        if (!p.ok) { poserEtage(state, apres, c, 0, null, n); return p; }
      }
      return { ok: true, sorte: avant, case: c, etage: true, ...nv, inverses: [cmd('etage.poser', { sorte: apres, case: c, ...nv })] };
    },
  },
  'etage.deplacer': {
    args: { de: 'case', vers: 'case', attendu: 'sorte?', niveau: 'niveau?' },
    executer(state, { de, vers, attendu, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      const ancre = !etageBlocs(state, n)[de] && etageCouvertes(state, n).has(de) ? etageCouvertes(state, n).get(de) : de;
      if (attendu && etageBlocs(state, n)[ancre] !== attendu) return fail(CHANGE);
      if (ancre === vers) return fail('Il est déjà là.');
      const r = deplacerEtage(state, de, vers, n);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('etage.deplacer', { de: vers, vers: r.de, attendu: r.sorte, ...nv })] };
    },
  },
  'etage.tourner': {
    args: { case: 'case', niveau: 'niveau?' },
    executer(state, { case: c, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      const ancre = !etageBlocs(state, n)[c] && etageCouvertes(state, n).has(c) ? etageCouvertes(state, n).get(c) : c;
      const sensAvant = sensEtage(state, ancre, n);
      const r = tournerEtage(state, c, 1, n);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('etage.orienter', { case: r.case, sorte: r.sorte, sens: sensAvant, ...nv })] };
    },
  },
  // (tournerEtage saute un sens où le meuble ne tient pas : au plus trois quarts de tour)
  'etage.orienter': {
    args: { case: 'case', sorte: 'sorte', sens: 'sens', niveau: 'niveau?' },
    executer(state, { case: c, sorte, sens, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      if (etageBlocs(state, n)[c] !== sorte) return fail(CHANGE);
      const avant = sensEtage(state, c, n);
      for (let k = 0; k < 3 && sensEtage(state, c, n) !== sens; k++) if (!tournerEtage(state, c, 1, n).ok) break;
      if (sensEtage(state, c, n) !== sens) return fail(`${DATA.ATELIER.BLOCS[sorte].nom} : pas la place de le tourner ici.`);
      return { ok: true, sorte, case: c, sens, etage: true, ...nv, inverses: [cmd('etage.orienter', { case: c, sorte, sens: avant, ...nv })] };
    },
  },
  'etage.peindre': {
    args: { case: 'case', variante: 'variante', niveau: 'niveau?' },
    executer(state, { case: c, variante, niveau }) {
      const n = niveau || 1, nv = n > 1 ? { niveau: n } : {};
      const r = peindreEtage(state, c, variante, n);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('etage.peindre', { case: r.case, variante: r.avant, ...nv })] };
    },
  },
  'solEtage.poser': {
    args: { sorte: 'sorte', case: 'case', niveau: 'niveau' },
    executer(state, { sorte, case: c, niveau }) {
      const avant = solsEtage(state, niveau)[c];
      const r = poserSolEtage(state, sorte, c, niveau);
      if (!r.ok) return r;
      return { ...r, inverses: [avant && avant !== sorte ? cmd('solEtage.remettre', { case: c, niveau, avant, apres: sorte }) : cmd('solEtage.reprendre', { case: c, niveau, attendu: sorte })] };
    },
  },
  'solEtage.reprendre': {
    args: { case: 'case', niveau: 'niveau', attendu: 'sorte?' },
    executer(state, { case: c, niveau, attendu }) {
      const avant = solsEtage(state, niveau)[c];
      if (attendu && avant !== attendu) return fail(CHANGE);
      const r = reprendreSolEtage(state, c, niveau);
      if (!r.ok) return r;
      return { ...r, inverses: [cmd('solEtage.poser', { sorte: r.sorte || avant, case: c, niveau })] };
    },
  },
  'solEtage.remettre': {
    args: { case: 'case', niveau: 'niveau', avant: 'sorte', apres: 'sorte' },
    executer(state, { case: c, niveau, avant, apres }) {
      if (solsEtage(state, niveau)[c] !== apres) return fail(CHANGE);
      // (un sol posé sur un autre prend sa place : l'ancien, reposé, reprend la sienne)
      const r = poserSolEtage(state, avant, c, niveau);
      if (!r.ok) return r;
      return { ok: true, sorte: avant, case: c, sol: true, inverses: [cmd('solEtage.poser', { sorte: apres, case: c, niveau })] };
    },
  },
  'potager.planter': {
    args: { parcelle: 'texte', culture: 'culture' },
    executer: (state, { parcelle, culture }) => plant(state, parcelle, culture),
  },
  'potager.arroser': {
    args: { parcelle: 'texte' },
    executer: (state, { parcelle }) => arroserGeste(state, parcelle),
  },
  'potager.recolter': {
    args: { parcelle: 'texte', direct: 'drapeau?', faux: 'drapeau?' },
    executer: (state, { parcelle, direct = false, faux = false }) => harvest(state, parcelle, false, direct, { faux }),
  },
  'potager.labourer': {
    args: { case: 'case' },
    executer: (state, { case: c }) => hoe(state, c),
  },
  'potager.toutPlanter': {
    args: { lieu: 'lieu', culture: 'culture' },
    executer: (state, { lieu, culture }) => plantAll(state, lieu, culture),
  },
  'potager.toutArroser': {
    args: { lieu: 'lieu' },
    executer: (state, { lieu }) => waterAll(state, lieu),
  },
  'potager.toutRecolter': {
    args: { lieu: 'lieu', direct: 'drapeau?' },
    executer: (state, { lieu, direct = false }) => harvestAll(state, lieu, direct),
  },
  'bac.semer': { args: { case: 'case', fleur: 'fleur' }, executer: (state, { case: c, fleur }) => semerBac(state, c, fleur) },
  'bac.recolter': { args: { case: 'case' }, executer: (state, { case: c }) => recolterBac(state, c) },
  // (l'île : monter la place du village d'un niveau, en pièces ; docs/jeu.md)
  'place.monter': { args: {}, executer: (state) => monterPlace(state) },
  // (l'île : un don du joueur à la bourse du village ; docs/jeu.md E16)
  'village.don': {
    args: { quantite: 'quantite' },
    executer: (state, { quantite }) => {
      const r = donnerAuVillage(state, quantite);
      if (r.ok) avancerProjet(state); // (le projet en cours, payé dès que la bourse a la somme)
      return r;
    },
  },
  // (l'île : les projets du village, le taux de la taxe au panneau de la mairie ; docs/jeu.md E10, E15, E17)
  'projet.choisir': { args: { sorte: 'texte' }, executer: (state, { sorte }) => choisirProjet(state, sorte) },
  'projet.abandonner': { args: {}, executer: (state) => abandonnerProjet(state) },
  'mairie.taux': { args: { quantite: 'quantite' }, executer: (state, { quantite }) => reglerTaux(state, quantite) },
  // (l'école : envoyer un villageois s'y former, payé par la bourse du village ; ile/ecole.js)
  'ecole.former': { args: { id: 'texte', competence: 'texte' }, executer: (state, { id, competence }) => envoyerEnFormation(state, id, competence) },
  'banque.deposer': { args: { objet: 'objet' }, executer: (state, { objet }) => deposerALaBanque(state, objet) },
  'banque.rendre': { args: { objet: 'objet' }, executer: (state, { objet }) => rendreDeLaBanque(state, objet) },
  'massif.cueillir': { args: { case: 'case' }, executer: (state, { case: c }) => cueillirMassif(state, c) },
  'compost.jeter': { args: { case: 'case', objet: 'objet', quantite: 'quantite' }, executer: (state, { case: c, objet, quantite }) => jeterAuCompost(state, c, objet, quantite) },
  // (la station d'arrosage : y charger l'engrais du sac, ile/station-arrosage.js)
  'arrosage.charger': { args: { quantite: 'quantite' }, executer: (state, { quantite }) => chargerStation(state, quantite) },
  'potager.engrais': { args: { parcelle: 'texte' }, executer: (state, { parcelle }) => engraisser(state, parcelle) },
  'tonnelet.remplir': { args: { case: 'case', objet: 'objet' }, executer: (state, { case: c, objet }) => remplirTonnelet(state, c, objet) },
  'arrosoir.remplir': {
    args: { case: 'case' },
    executer: (state, { case: c }) => remplirArrosoir(state, c),
  },
  'poules.nourrir': { args: {}, executer: (state) => feedHen(state) },
  'poules.toutNourrir': { args: {}, executer: (state) => feedAllHens(state) },
  'poulailler.agrandir': { args: {}, executer: (state) => upgradePoulailler(state) },
  'etable.tondre': {
    args: { mouton: 'texte' },
    executer: (state, { mouton }) => shear(state, mouton),
  },
  'etable.herbes': {
    args: { oui: 'drapeau' },
    executer: (state, { oui }) => setCowHerbs(state, oui),
  },
  'etable.place': { args: {}, executer: (state) => buyPasture(state) },
  'etable.mangeoire': { args: {}, executer: (state) => remplirMangeoireJoueur(state) },
  'ramassage.prendre': {
    args: { tas: 'texte' },
    executer: (state, { tas }) => pickUp(state, tas),
  },
  'cuisine.lancer': { args: { recette: 'recette' }, executer: (state, { recette }) => startRecipe(state, recette) },
  'cuisine.annuler': {
    args: { station: 'texte', rang: 'case' },
    executer: (state, { station, rang }) => (DATA.STATIONS[station] ? cancelQueued(state, station, rang) : fail('Atelier inconnu.')),
  },
  'cuisine.arreter': {
    args: { station: 'texte' },
    executer: (state, { station }) => (DATA.STATIONS[station] ? stopCurrent(state, station) : fail('Atelier inconnu.')),
  },
  'cuisine.ameliorer': { args: { station: 'texte' }, executer: (state, { station }) => ameliorerStation(state, station) },
  'moulin.moudre': { args: { quantite: 'quantite' }, executer: (state, { quantite }) => startMilling(state, Math.max(1, Math.floor(quantite))) },
  'moulin.annuler': { args: {}, executer: (state) => cancelMilling(state) },
  'frigo.ranger': { args: { objet: 'objet', quantite: 'quantite' }, executer: (state, { objet, quantite }) => moveToFridge(state, objet, quantite) },
  'frigo.sortir': { args: { objet: 'objet', quantite: 'quantite' }, executer: (state, { objet, quantite }) => moveFromFridge(state, objet, quantite) },
  'frigo.toutRanger': { args: {}, executer: (state) => moveAllToFridge(state) },
  'frigo.urgent': { args: {}, executer: (state) => moveExpiringToFridge(state) },
  'frigo.acheter': { args: {}, executer: (state) => buildFridge(state) },
  'frigo.agrandir': { args: {}, executer: (state) => upgradeFridge(state) },
  'boite.deposer': { args: { objet: 'objet', quantite: 'quantite' }, executer: (state, { objet, quantite }) => deposerBoite(state, objet, quantite) },
  'boite.reprendre': { args: { objet: 'objet', quantite: 'quantite' }, executer: (state, { objet, quantite }) => reprendreBoite(state, objet, quantite) },
  // (le sac et les coffres, docs/jeu.md § 7 : rangement.js)
  // (F22 : plusieurs coffres ; `coffre`, la case du coffre touché)
  'sac.poser': { args: { objet: 'objet', quantite: 'quantite', case: 'case' }, executer: (state, { objet, quantite, case: c }) => poserDuSac(state, objet, quantite, c) },
  'coffre.deposer': { args: { coffre: 'case', objet: 'objet', quantite: 'quantite' }, executer: (state, { coffre, objet, quantite }) => deposerAuCoffre(state, coffre, objet, quantite) },
  'coffre.reprendre': { args: { coffre: 'case', objet: 'objet', quantite: 'quantite' }, executer: (state, { coffre, objet, quantite }) => reprendreDuCoffre(state, coffre, objet, quantite) },
  'coffre.toutDeposer': { args: { coffre: 'case' }, executer: (state, { coffre }) => toutDeposer(state, coffre) },
  'coffre.envoyer': {
    args: { coffre: 'case', objet: 'objet', quantite: 'quantite', vers: 'texte' },
    executer: (state, { coffre, objet, quantite, vers }) => envoyerDuCoffre(state, coffre, objet, quantite, vers),
  },
  'coffre.ameliorer': { args: { coffre: 'case' }, executer: (state, { coffre }) => ameliorerCoffre(state, coffre) },
  'manger': {
    // (sac, dehors : envoyés par d'anciennes pages, du temps du sac à provisions ; sans effet, F21)
    args: { objet: 'objet?', sac: 'drapeau?', dehors: 'drapeau?' },
    executer: (state, { objet = null }) => eatSnack(state, objet),
  },
  'outil.couper': { args: { arbre: 'coord', fort: 'drapeau?' }, executer: (state, { arbre, fort = false }) => chopTree(state, arbre, null, fort) },
  'outil.casser': { args: { rocher: 'coord', fort: 'drapeau?' }, executer: (state, { rocher, fort = false }) => mineRock(state, rocher, null, fort) },
  'outil.caillou': { args: { rocher: 'coord' }, executer: (state, { rocher }) => ramasserCaillou(state, rocher) },
  'outil.faucher': { args: { touffe: 'coord' }, executer: (state, { touffe }) => scytheGrass(state, touffe, null) },
  'outil.faucherAutour': { args: { touffes: 'coords' }, executer: (state, { touffes }) => scytheAround(state, touffes, null) },
  'outil.pecher': { args: { eau: 'eau', coin: 'texte?' }, executer: (state, { eau, coin = null }) => castLine(state, eau, coin) },
  'verger.cueillir': { args: { arbre: 'texte' }, executer: (state, { arbre }) => harvestTree(state, arbre) },
  // (I9b : une pièce du grand monde, sur une île partagée : son geste, ce qu'elle lâche au coffre commun)
  'monde.recolter': {
    args: { piece: 'piece', geste: 'geste?', fort: 'drapeau?', variante: 'case?', depuis: 'case?' },
    executer: (state, { piece, geste, fort = false, variante, depuis }) => recolterPieceMonde(state, piece, { geste, fort, variante, depuis }),
  },
  'atelier.fabriquer': { args: { recette: 'recetteAtelier' }, executer: (state, { recette }) => craft(state, recette) },
  'atelier.construire': { args: { station: 'station' }, executer: (state, { station }) => buildStation(state, station) },
  'appareil.basculer': { args: { appareil: 'appareil' }, executer: (state, { appareil }) => toggleDevice(state, appareil) },
  'appareil.ameliorer': { args: { appareil: 'appareil' }, executer: (state, { appareil }) => upgradeDevice(state, appareil) },
  'appareil.entretenir': { args: { appareil: 'appareil' }, executer: (state, { appareil }) => maintainDevice(state, appareil) },
  'appareil.reparer': { args: { appareil: 'appareil' }, executer: (state, { appareil }) => repairDevice(state, appareil) },
  'arbre.planter': { args: { sorte: 'sorte', case: 'case' }, executer: (state, { sorte, case: c }) => planterIci(state, sorte, c) },
  'botteleuse.verser': { args: { case: 'case' }, executer: (state, { case: c }) => verserFibres(state, c) },
  'botteleuse.sortir': { args: { case: 'case' }, executer: (state, { case: c }) => sortirBotte(state, c, null) },
  'chaine.verser': { args: { case: 'case' }, executer: (state, { case: c }) => verserChaine(state, c) },
  'distributeur.verser': { args: { case: 'case' }, executer: (state, { case: c }) => verserGrain(state, c) },
  'morceau.ramasser': { args: { n: 'case' }, executer: (state, { n }) => ramasserMorceau(state, n) },
  'cueillette.ramasser': { args: { cueillette: 'texte' }, executer: (state, { cueillette }) => ramasser(state, cueillette) },
  'nuit.dormir': {
    args: {},
    executer: (state) => goToSleep(state),
  },
  'nuit.lever': {
    args: {},
    executer: (state) => seLever(state),
  },
  'nuit.partagee': {
    args: {},
    executer: (state) => nuitPartagee(state),
  },
  'temps.sommeil': {
    args: { oui: 'drapeau' },
    executer: (state, { oui }) => poserSommeil(state, oui),
  },
  'port.vendre': {
    args: { objet: 'objet', quantite: 'quantite', case: 'case' },
    executer: (state, { objet, quantite, case: c }) => vendreAuPort(state, objet, Math.max(1, Math.floor(quantite)), c),
  },
  'port.acheter': {
    args: { objet: 'objet', quantite: 'quantite', case: 'case' },
    executer: (state, { objet, quantite, case: c }) => acheterAuPort(state, objet, Math.max(1, Math.floor(quantite)), c),
  },
  'port.honorer': {
    args: { commande: 'texte', case: 'case' },
    executer: (state, { commande, case: c }) => honorerCommande(state, commande, c),
  },
  // (la commande de la semaine du voilier : déposer dans la caisse du ponton, depuis le sac)
  'port.hebdo': {
    args: { objet: 'objet', quantite: 'quantite' },
    executer: (state, { objet, quantite }) => deposerCommande(state, objet, quantite),
  },
  // (fiche I8b : les contrats d'export)
  'port.contrat': {
    args: { contrat: 'texte', case: 'case' },
    executer: (state, { contrat, case: c }) => accepterContrat(state, contrat, c),
  },
  'port.livrer': {
    args: { contrat: 'texte', case: 'case' },
    executer: (state, { contrat, case: c }) => livrerContrat(state, contrat, c),
  },
  'port.apporter': {
    args: { case: 'case' },
    executer: (state, { case: c }) => apporterAuChantier(state, c),
  },
  'port.agrandir': {
    args: { case: 'case' },
    executer: (state, { case: c }) => agrandirPort(state, c),
  },
  // (fiche I2, le portage : on charge et l'on reprend sur la ferme, on décharge sous la halle : tout se vend)
  'port.decharger': {
    args: { case: 'case' },
    executer: (state, { case: c }) => dechargerAuPort(state, c),
  },
  'portage.charger': {
    args: { objet: 'objet', quantite: 'quantite', case: 'case' },
    executer: (state, { objet, quantite, case: c }) => chargerPortage(state, objet, Math.max(1, Math.floor(quantite)), c),
  },
  'portage.reprendre': {
    args: { objet: 'objet?', case: 'case' },
    executer: (state, { objet = null, case: c }) => dechargerPortage(state, objet, Infinity, c),
  },
  'villageois.attribuer': {
    args: { id: 'texte', tache: 'tache' },
    executer: (state, { id, tache }) => attribuer(state, id, tache === 'aucune' ? null : tache),
  },
  'villageois.outil': {
    args: { id: 'texte', outil: 'outil' },
    executer: (state, { id, outil }) => (outil === 'reprendre' ? reprendreOutil(state, id) : donnerOutil(state, id, outil)),
  },
  // (l'île, docs/jeu.md E12 : employé du joueur ou à son compte ; acheter à son panier)
  'villageois.statut': {
    args: { id: 'texte', compte: 'drapeau?' },
    executer: (state, { id, compte = false }) => changerStatut(state, id, compte),
  },
  'villageois.acheter': {
    args: { id: 'texte', objet: 'objet', quantite: 'quantite' },
    executer: (state, { id, objet, quantite }) => acheterAuVillageois(state, id, objet, quantite),
  },
  // (I9d : parler, offrir, l'accueil d'un nouveau venu ; en ligne, avec l'amitié de l'acteur)
  'villageois.parler': {
    args: { id: 'texte', n: 'quantite?', activite: 'mot?', but: 'mot?' },
    executer: (state, { id, n = 0, activite = null, but = null }) => parlerAuVillageois(state, id, { n, activite, but }),
  },
  'villageois.offrir': {
    args: { id: 'texte', objet: 'objet' },
    executer: (state, { id, objet }) => offrirVillageois(state, id, objet),
  },
  'villageois.accueillir': {
    args: { id: 'texte' },
    executer: (state, { id }) => accueillirAuVillage(state, id),
  },
  'villageois.foyer': {
    args: { a: 'texte', b: 'texte', maison: 'case?' },
    executer: (state, { a, b, maison = null }) => formerFoyer(state, a, b, maison),
  },
  'villageois.enfant': {
    args: { foyer: 'texte' },
    executer: (state, { foyer }) => accueillirEnfant(state, foyer),
  },
  'village.commun': {
    args: { oui: 'drapeau', sorte: 'texte?' },
    executer: (state, { oui, sorte = null }) => designerGardeManger(state, oui, sorte === 'boite' || sorte === 'frigo' ? sorte : null),
  },
  'village.reserve': {
    args: { jours: 'quantite' },
    executer: (state, { jours }) => reglerReserve(state, jours),
  },
  'village.cuisine': {
    args: { case: 'case', oui: 'drapeau' },
    executer: (state, { case: c, oui }) => designerCuisine(state, c, oui),
  },
  'commun.deposer': {
    args: { objet: 'objet', quantite: 'quantite' },
    executer: (state, { objet, quantite }) => deposerAuCommun(state, objet, quantite),
  },
  'commun.reprendre': {
    args: { objet: 'objet', quantite: 'quantite' },
    executer: (state, { objet, quantite }) => reprendreDuCommun(state, objet, quantite),
  },
  'commun.acheter': {
    args: { objet: 'objet', quantite: 'quantite' },
    executer: (state, { objet, quantite }) => joueurAcheteAuCommun(state, objet, quantite),
  },
  'commerce.ouvrir': {
    args: { id: 'texte', sorte: 'texte' },
    executer: (state, { id, sorte }) => ouvrirCommerce(state, id, sorte),
  },
  'commerce.acheter': {
    args: { commerce: 'texte', objet: 'objet', quantite: 'quantite' },
    executer: (state, { commerce, objet, quantite }) => acheterAuCommerce(state, commerce, objet, quantite),
  },
  'commerce.commander': {
    args: { commerce: 'texte', recette: 'texte', facon: 'drapeau?' },
    executer: (state, { commerce, recette, facon = false }) => commanderAuCommerce(state, commerce, recette, { facon }),
  },
  'commerce.lettres': {
    args: { commerce: 'texte', lettres: 'texte?' },
    executer: (state, { commerce, lettres = null }) => choisirLettres(state, commerce, lettres),
  },
  'commerce.rejoindre': {
    args: { id: 'texte', commerce: 'texte' },
    executer: (state, { id, commerce }) => rejoindreCommerce(state, id, commerce),
  },
  // (I9e : la suggestion d'un invité ; les noms et la chronique)
  'commerce.suggerer': {
    args: { id: 'texte', sorte: 'texte' },
    executer: (state, { id, sorte }) => suggererCommerce(state, id, sorte),
  },
  'nom.donner': {
    args: { quoi: 'nomme', texte: 'ecrit', id: 'texte?' },
    executer: (state, { quoi, texte, id = null }) => {
      nomsDe(state);
      const r = renommerEtNoter(state, quoi, texte, quoi === 'maison' || quoi === 'commerce' ? id : null);
      return r.ok ? { ...r, quoi } : { ok: false, error: r.error };
    },
  },
  'chronique.epingler': {
    args: { n: 'rang', oui: 'drapeau' },
    executer: (state, { n, oui }) => { const r = epinglerLigne(state, n, oui); return r.ok ? r : { ok: false, error: r.error }; },
  },
  'chronique.noter': {
    args: { n: 'rang', texte: 'ecrit?' },
    executer: (state, { n, texte = '' }) => { const r = noterLigne(state, n, texte); return r.ok ? r : { ok: false, error: r.error }; },
  },
};

// La commande `c` est-elle bien formée ? null si oui, sinon la raison.
export function commandeInvalide(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return 'Commande illisible.';
  const def = COMMANDES[c.type];
  if (!def) return `Commande inconnue : ${String(c.type)}.`;
  const args = c.args;
  if (!args || typeof args !== 'object' || Array.isArray(args)) return `${c.type} : arguments illisibles.`;
  for (const k of Object.keys(args)) if (!(k in def.args)) return `${c.type} : argument inconnu « ${k} ».`;
  for (const [k, genre] of Object.entries(def.args)) {
    const facultatif = genre.endsWith('?'), g = facultatif ? genre.slice(0, -1) : genre;
    if (args[k] === undefined || args[k] === null) { if (facultatif) continue; return `${c.type} : il manque « ${k} ».`; }
    if (!CONTROLES[g](args[k])) return `${c.type} : « ${k} » invalide.`;
  }
  return null;
}

// Joue la commande sur la partie (voir l'en-tête). Une commande mal formée ne touche à rien. `o.acteur` (I9a2) :
// le compte qui la joue, dans un monde de l'île (son énergie : avecActeur) ; ailleurs, sans effet.
export function executerCommande(state, c, o = {}) {
  const err = commandeInvalide(c);
  const id = c && typeof c === 'object' ? c.id : undefined;
  if (err) return { ...fail(err), id };
  const args = Object.fromEntries(Object.entries(c.args).filter(([, v]) => v !== undefined && v !== null));
  const r = o && o.acteur ? avecActeur(state, o.acteur, () => COMMANDES[c.type].executer(state, args)) : COMMANDES[c.type].executer(state, args);
  if (r.ok) objectifsARevoir(state);   // (piste 5 : les objectifs du chapitre revus au pas suivant)
  return r.ok ? { ...r, id, inverses: r.inverses || [] } : { ...r, id };
}

// Défait une opération : les inverses de ses commandes, notés dans l'ordre où elles ont été jouées,
// joués de la dernière à la première. Combien ont réussi.
export function defaire(state, inverses) {
  let n = 0;
  for (const c of [...inverses].reverse()) if (executerCommande(state, c).ok) n += 1;
  return n;
}

/* ---------- l'empreinte d'une partie (F0-4 : le rejeu, plus tard le contrôle client/serveur) ----------
   Deux exécutions de la même suite de commandes sur la même partie de départ doivent donner la même
   partie. L'empreinte le vérifie en peu de place : elle lit la partie sous sa forme JSON, les clés des
   objets triées (l'ordre dans lequel un objet a reçu ses clés ne compte pas), un objet vide compté
   comme absent (le moteur crée certains tableaux en passant, `hauteurs: {}`, et lit un tableau
   absent comme vide), et en fait 16 chiffres
   hexadécimaux (deux FNV-1a de 32 bits, de graines différentes). Deux parties égales ont la même
   empreinte ; deux parties différentes, presque sûrement deux empreintes différentes. Sur l'île, elle lit l'île
   vivante (ileEnDonnees), pas sa dernière écriture dans la partie (state.ile, que garderIle refait au coucher, à
   l'instantané du monde) : deux parties qui ont la même île ont la même empreinte, écrite ou non. */

// La valeur `v` (déjà passée par JSON) avec les clés de ses objets triées, à toute profondeur, sans
// les objets vides.
const objetVide = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length;
function triee(v) {
  if (Array.isArray(v)) return v.map(triee);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) {
      const t = triee(v[k]);
      if (!objetVide(t)) o[k] = t;
    }
    return o;
  }
  return v;
}

export function empreintePartie(state) {
  const ile = ileDeLaPartie(state);
  const texte = JSON.stringify(triee(JSON.parse(JSON.stringify(ile ? { ...state, ile: ileEnDonnees(ile) } : state))));
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x9e3779b9;
  for (let i = 0; i < texte.length; i++) {
    const c = texte.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x01000193) ^ (b >>> 15);
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
