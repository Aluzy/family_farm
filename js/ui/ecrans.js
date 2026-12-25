// Le registre des écrans : chaque module de l'interface qui s'inscrit en se chargeant (ses actions, registerActions de
// js/ui/actions.js ; ses écouteurs de la page). js/main.js le charge une fois, au démarrage : un écran qui n'est importé
// par aucun autre module y est quand même, et l'ordre n'a pas d'importance (une action déclarée deux fois est une
// erreur, pas un remplacement). Un nouvel écran s'ajoute ici : tests/engine/ecrans.test.mjs vérifie qu'il n'en manque
// aucun. (L'infrastructure, que js/main.js importe par son nom, n'y est pas : store, storage, loop, render, actions,
// toasts, consent, stage, stage-windows, hote.)

import './aide.js';
import './amis.js';
import './amitie.js';
import './animations.js';
import './ardoise.js';
import './arrosage.js';
import './arrosoir.js';
import './atelier.js';
import './bacs.js';
import './banque.js';
import './billard.js';
import './boite.js';
import './carte-monde.js';
import './chaines-aide.js';
import './chantier.js';
import './chapitres.js';
import './chronique.js';
import './coffre.js';
import './commerce.js';
import './common.js';
import './commun.js';
import './compagnon.js';
import './compost.js';
import './compta.js';
import './compte.js';
import './cuisine.js';
import './demandes.js';
import './depart.js';
import './didacticiel-ile.js';
import './echecs.js';
import './ecole.js';
import './elevage.js';
import './en-ligne.js';
import './encyclopedie.js';
import './energie.js';
import './events.js';
import './famille-bateau.js';
import './famille.js';
import './ferme.js';
import './fiche-membre.js';
import './frigo.js';
import './galop.js';
import './game-actions.js';
import './garde-manger.js';
import './gemmes.js';
import './houe.js';
import './inventaire.js';
import './invitations.js';
import './liens.js';
import './livre.js';
import './mairie.js';
import './mesures.js';
import './minijeux.js';
import './modal.js';
import './musique.js';
import './niveaux.js';
import './notifications.js';
import './objectifs.js';
import './options.js';
import './outils.js';
import './place-ile.js';
import './plantation.js';
import './port.js';
import './sac.js';
import './serre-verger-frigo.js';
import './son.js';
import './tableau.js';
import './testmode.js';
import './tonnelet.js';
import './villageois.js';
import './vocations.js';
