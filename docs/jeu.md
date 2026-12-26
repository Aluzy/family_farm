# Moon Bloom Village — la conception du jeu

Ce document est **la seule conception qui fait foi**. Il dit ce qu'est le jeu aujourd'hui, ses règles et où elles
vivent dans le code. Les **chiffres** font foi dans les données (`data/*.json`, compilées dans
`js/data.generated.js`) : ce document en donne les clés et les valeurs du moment, pour la lecture ; en cas d'écart,
les données ont raison et ce document se corrige.

Il remplace les documents d'avant (`conception.md`, `conception-v2.md`, `ile.md`, `ile-300.md`, `economie.md`,
`grand-monde.md`, `carte-generee.md`, `phase-4.md`, `monde-partage.md`, `didacticiel.md`, `arbre_technologique.md` et
les notes des lots du crafting), supprimés : ils restent dans l'historique git (`git log --all -- docs/ile.md`, puis
`git show <commit>^:docs/ile.md`), et le jeu d'avant l'île sur la branche `archive/jeu-avant-ile`. Les identifiants de
décision que citent les commentaires du code (C1 à C19, D1 à D18, E1 à E17) sont repris au § 14 ; les évolutions
décidées à faire (F1 à F20) sont au § 16.

Restent à part, parce qu'ils ne sont pas de la conception : `architecture-phaser.md` (la scène), `perf.md` (les
budgets), `son.md`, `icones.md`, `personnage.md`, `personnage-couches.md`, `studio-personnages.md`, `vie-ambiance.md`,
`chantier-allegement.md`, `test-utilisateur.md`, et les fiches de chantier de `docs/fiches/`.

---

## 1. Le jeu en une page

On arrive **seul** sur une **île déserte de 300 × 300 cases**, avec une tente. Rien n'est bâti.

1. **On ramasse, on fabrique, on bâtit** : du bois, des pierres, de la fibre ; l'Atelier fait les outils (houe,
   hache, pioche, faux, canne, arrosoir) et les blocs ; on bâtit sa maison bloc par bloc, où l'on veut.
2. **On cultive et on élève** : la houe laboure n'importe quelle terre de l'île, les graines viennent des plantes
   sauvages ; les bêtes s'attirent à l'Atelier ; on cuisine, on conserve.
3. **On fonde un village** : le panneau du village fait la place ; un villageois arrive dès qu'une maison l'attend.
   On lui confie une tâche, il est payé ou se met à son compte ; on se lie d'amitié, les villageois se lient entre eux.
4. **On exporte** : le port, bâti au bord de la mer, achète les productions de l'île. La taxe remplit la bourse du
   village, qui fait monter la place de niveau et paie les projets (mairie, école…).
5. **L'île prend une vocation** : un village convivial (fêtes, projets, repas partagés) ou une ferme productive
   (machines, énergie, export). Une troisième peut venir.

Il n'y a **pas de récit écrit** : ni personnages imposés, ni courrier, ni scènes, ni fin. Le joueur nomme son île, son
village, ses commerces ; une chronique note ce qui s'y passe.

**Trois règles de fond** : **sans pénalité** (rien ne se perd par absence, pas de dette, une commande manquée ne coûte
rien ; § 13), **chiffres entiers** partout, **le hasard à graine** (la même partie rejoue la même chose).

---

## 2. La carte : l'île

Le code : `js/engine/ile.js` et `js/engine/ile/` (génération, lecture, modification, nuit, sauvegarde) ; les
réglages : `data/ile.json` (`ILE`). La scène : `js/ui/ile-sol.js`, `js/engine/ile/scene.js`, `js/carte/ferme/`.

### 2.1 Ce qu'elle est

- **300 × 300 cases** de 16 px (C1), **entourée par la mer** (une bande de `BORD_MER` = 12 cases, intouchable : C2).
- **Entièrement modifiable** (C3) et **toute la ferme** (C17) : il n'y a plus de « ferme » ni de « dehors » ; toutes
  les règles (bâtir, labourer, planter) valent partout. Seule l'eau ne se laboure pas.
- **Générée une fois** à la nouvelle partie, puis enregistrée : elle est l'état de la partie (C9). La graine ne sert
  qu'à la création.
- **Plate en jeu** (C14) : le relief ne sert qu'à la génération (lacs, plages, lande, minerais des hauts).
- **Le point d'apparition** : le centre (150, 150), une prairie plate de 6 cases de rayon, sans eau ni arbre, avec 3
  pierres et 3 morceaux de bois à ramasser ; la mer est accessible à pied (pour le port). Ni ferme ni port n'y sont
  placés (C8) : le joueur les bâtit où il veut.
- **Le brouillard** : on ne voit l'île qu'autour de ce qu'on a parcouru.

### 2.2 Les biomes et les espèces

- **La plage fait tout le tour de l'île** (`PLAGES.MIN` = 2 cases de large au moins, plus large par endroits sur la
  terre basse) : la dernière touche de la côte, posée après la végétation (ce qui ne pousse pas sur le sable s'en va).
  Une partie d'avant la reçoit au chargement, une fois, sur la terre libre seulement (ni bloc, ni pavé, ni parcelle,
  ni les abords du port ; ce qui y pousse reste) : `js/engine/ile/plage.js`.
- **Le rivage est dégagé** (`js/engine/ile/rivage.js`) : rien ne pousse dans la mer ni sur la case de sable
  qu'elle touche, et le seul arbre de la plage est le cocotier (`PLAGES.ARBRES_DE_PLAGE`) ; les autres s'arrêtent à plus
  de `PLAGES.SANS_ARBRES` = 2 cases du sable. Ni semis ni plant sur la plage. Une partie d'avant est dégagée au
  chargement, une fois ; un arbre fruitier au bord de la plage y reste, seuls ceux du sable s'en vont.
- **Le cocotier** pousse sur le sable de la plage (36 pieds au moins), toujours chargé de ses noix ; à la hache, du
  bois. Les **noix de coco** se ramassent tombées sur le sable (30 au moins, elles reviennent en 5 à 9 jours). La noix
  se mange, donne le **lait de coco** (2 noix, à la cuisine) et le **gâteau coco** (au four : farine, lait de coco,
  œuf, sucre ou miel). Une partie d'avant les reçoit au chargement, une fois, sur son sable libre
  (`plage.js semerAjoutsDeLaPlage`). Les dessins viennent de Gemini (`scripts/planches_gemini/retour_cocotier.py`).
- **Le saule** a le dessin du saule d'ornement de la boutique (`scripts/planches_gemini/retour_hd.py`).
- **Six biomes** : mer, plage, prairie, forêt, lande, lac (`ILE.BIOMES`). Pas de rivière (C13) : l'eau douce, ce sont
  3 à 6 lacs nés des creux du relief. Pas de marais, de falaise, de montagne ni de sommet (C7) : leurs espèces sont
  replacées (berges des lacs, clairières, lande, hauts de la lande pour les minerais).
- **Le sol et ses lisières** : tous les sols sont peints dans des tons et des contrastes voisins
  (`scripts/carte/harmonie_sols.py`), pour que l'île se lise comme un seul paysage. L'herbe suit ses voisins : foncée
  près de la forêt, claire près de la lande et du sable, claire ou moyenne ailleurs. Là où deux sols se touchent, la
  frontière est calculée au pixel, irrégulière, avec des touffes de l'un chez l'autre (`js/engine/ile/lisieres.js`) ;
  l'eau et ses rives gardent leurs tuiles. C'est un dessin : le sol de chaque case (ce qui y pousse, ce qu'on y
  fait) ne change pas.
- **Toutes les espèces végétales** poussent à l'état sauvage (C4), chacune avec un nombre de pieds minimal : les
  arbres, buissons, fleurs, herbes, champignons, les **18 cultures** et les **5 fruitiers** (plus le châtaignier et le cocotier),
  l'ail des ours et la salicorne (sauvages seulement : F15).
  Le catalogue (85 fiches, `js/engine/ile/catalogue.js`) se construit au chargement depuis les données du jeu ;
  `data/ile.json` ne dit que **où** pousse chaque espèce.
- **Les roches** : rochers, pierres, coquillages, **gisements** de fer, de cuivre, d'or et de platine, cristaux de
  quartz et d'améthyste (les minerais précieux sur les hauts de la lande).
- Une culture sauvage **garde le dessin de la culture** (C12) ; il n'y a **qu'un tournesol**, la culture (C16).
- **L'herbe haute** (`js/engine/ile/herbes.js`) : des touffes sur la prairie, la clairière et la lande, que la faux
  fauche (de la fibre). Trois herbes s'y mêlent par taches (`scripts/carte/herbe_haute.py`, `js/carte/nature.js`
  herbeHaute) : les graminées à épis blonds, l'herbe drue, le pré fleuri (les abeilles y butinent). Le dessin seul
  change : toutes donnent la même fibre.
- **Pas d'animaux sauvages** : ne vivent sur l'île que les bêtes de la ferme et la vie d'ambiance
  (`js/ambient-life.js` : oiseaux, papillons…).

### 2.3 Récolter la nature

Les gestes et ce qu'ils donnent : `data/monde.json` (`RECOLTE.SORTES`), `js/engine/monde-recolte.js`,
`js/engine/ile/recoltes.js`.

- **La main** ramasse (fleurs, champignons, cultures sauvages mûres, bois et pierres au sol) ; **la hache** coupe
  arbres et buissons (du bois) ; **la pioche** casse les roches (pierre, minerai) ; **la faux** fauche herbes et
  herbe haute (de la fibre) ; **la canne** pêche dans les lacs et la mer (§ 4.2). **L'ail des ours** (sous-bois) et
  **la salicorne** (sable) se ramassent 2 ou 3 à la fois et repoussent en 4 à 6 nuits ; ils ne donnent pas de graine.
- **Les champignons** : chaque dessin de la carte est une espèce et donne son objet, dont l'icône est ce dessin
  (`scripts/icones/champignons.py`). Quatre se mangent : le **champignon de Paris** (l'identifiant `champignon` d'avant),
  le **cèpe** (le plus nourrissant), le **mousseron**, la **girolle** ; trois se vendent seulement : l'**amanite
  tue-mouches**, la **mycène argentée**, l'**entolome bleu** ; le champignon lumineux fait les potions. La sorte
  `champignons` a quatre dessins : `RECOLTE.SORTES.champignons.parVariante`, dans leur ordre. L'omelette prend n'importe
  lequel des quatre qui se mangent ; les plats des bois comptent pour tous (`OBJETS.<item>.champignon`).
- **Ce qui est coupé ne repousse pas tout seul** : arbre abattu, buisson coupé, fleur ou herbe ramassée, herbe
  fauchée s'en vont pour de bon. Une **culture sauvage** récoltée ne repousse pas (C15). Une **roche cassée** revient
  à sa place (si rien n'est bâti dessus). Un **fruitier sauvage** cueilli garde sa taille et refait ses fruits au rythme
  du verger (C15).
- **Les graines** (`js/engine/ile/graines.js`, `ILE.GRAINES`) : une coupe, un ramassage, une cueillette ou un coup de
  faux donne sa graine une fois sur deux (`CHANCE` = 50 %). Le feuillu donne un gland, les conifères une pomme de pin
  (un conifère du biome), les autres arbres, fleurs et fruitiers leur graine, buissons et herbes une graine de leur
  famille, les champignons des spores, une culture sauvage sa graine du potager. Tout se plante depuis l'Inventaire
  (« Planter »), ni sur l'eau ni sur le sable : pousse en 2 nuits, la plante 3 nuits plus tard (les spores : le
  champignon la nuit suivante, sans pousse). **L'herbe** (toutes les herbes, l'herbe haute comprise) : rien ne se voit en
  terre, la case est seulement prise, et l'herbe est là au bout de **2 nuits**, sans pousse (`ILE.GRAINES.SANS_POUSSE`).
  **La graine d'herbe se sème au pinceau** : « Planter » dans sa fiche, puis un glissement sur les cases en surbrillance sème le cercle de
  3 × 3 cases autour du doigt, sur toutes les cases traversées où elle se pose, tant qu'il en reste (un appui sème une
  case). Les jeunes fruitiers se plantent dès qu'on en a. Rien ne se pose sur une graine en terre.
- **Les gisements** : quelques coups de pioche (6 à 8), chaque coup lâche une pierre, le dernier le minerai. L'or et le
  platine demandent une pioche de fer puis d'or (§ 4.2).

---

## 3. Le temps, le personnage, la famille

### 3.1 La journée et la nuit

Le code : `js/engine/clock.js`, `js/engine/night.js` ; les réglages : `TEMPS` (`data/general.json`).

- **Une heure de jeu = 30 s** de jeu (`SECONDES_PAR_HEURE`). Le réveil est à 6 h ; la nuit va de **22 h à 6 h**.
- **Dormir, c'est toucher son lit** : le premier appui sur un lit (une paillasse, un lit d'une pièce close, une place
  de la tente) en fait le sien ; ensuite, de 20 h à 7 h (`HEURE_COUCHER`, `HEURE_LEVER`), un appui l'y couche et le
  temps défile en accéléré. Il n'y a plus de bouton « Dormir ». C'est toujours le joueur qui le couche : une nuit
  passée jeu fermé ne le laisse pas au lit au retour, et hors de 20 h à 7 h, il n'est jamais couché.
- **Les cultures poussent à l'heure** : une parcelle arrosée gagne son stade `POUSSE_HEURES` (24) heures plus tard.
- **La nuit** fait le reste : repas, pontes (à minuit), lait, laine, la vie de l'île (`ile/vie.js nuit` : repousse
  des roches, croissance de ce qui a été planté), les villageois, l'économie, les vocations.
- **La lune** (`js/engine/lune.js`, `LUNE`) : des mois de 14 jours et quatre phases ; elle a des effets sur les
  cultures (une règle, pas de la magie : D16) et donne la veillée de pleine lune (§ 9.3).
- **La météo** (`js/engine/meteo.js`, `METEO`) : pluie et brume, tirées du jour. Certaines fois après l'averse
  (`METEO.ARC` : 4 fois sur 10, si la pluie cesse avant 18 h), **un arc-en-ciel** paraît sur la vue une heure et demie,
  en fondu (`arcEnCiel` ; la carte : `js/carte/ferme/meteo.js`, `scripts/carte/arc_en_ciel.py`).
- **L'absence** (`js/engine/offline.js`, `HORS_LIGNE`) : jusqu'à 8 h de temps rattrapé à la reprise.

### 3.2 Les gestes du jour (F20)

Le code : `js/engine/ile/gestes.js` (et `js/engine/stamina.js`, la porte de tous les gestes) ; l'écran :
`js/ui/energie.js` ; les réglages : `PERSONNAGE.GESTES` (`data/general.json`).

- **8 gestes par jour et par outil** (`PAR_JOUR`) : la houe, l'arrosoir, la hache, la pioche, la faux, la canne, la
  cueillette et la cuisine ; **+1 par niveau** du joueur (`PAR_NIVEAU` : 17 au niveau 10). Coûtent un geste
  (`GESTES.ACTIONS`) : labourer, arroser, couper, piocher, faucher, pêcher, cueillir, cuisiner. Ne coûtent rien :
  ramasser au sol, semer, récolter, tondre, fabriquer, moudre, vendre, bâtir, parler. Un outil épuisé refuse son geste
  (les autres restent) ; l'automatisation n'en prend pas ; un meilleur outil élargit le geste sans en donner de plus.
- **Un repas**, à n'importe quelle heure (« Manger »), remet les compteurs à 0 ; **un plat** donne `PLAT` (1) geste de
  plus par outil jusqu'au repas suivant (un de plus le restaurant bâti, `VILLAGE.CADENCE.RESTAURANT`) ; un aliment simple ne se mange que si un outil a servi. **Une journée sans
  repas** retire `FAIM` (1) geste par outil le lendemain ; une absence de plusieurs jours, rien. Au plus bas, `MIN`.
- **De plus** : l'équipement
  (`EQUIPEMENT.PIECES[].gestes`, `tous`) et les compétences (niveaux 3 et 7 : une action de plus aux outils de la
  compétence, § 16 F20). La partie : `state.gestes` ; en ligne, `state.gestesDes[compte]`.
- La jauge rouge de l'enseigne du joueur (§ 12, l'écran) montre les gestes de l'outil en main ; le détail (« ✋ Les gestes
  du jour ») les montre tous.

### 3.3 La famille, le repas, le bonheur

Le code : `js/engine/family.js`, `js/engine/repas.js`, `js/engine/bonheur.js` ; les réglages : `FAMILLE`, `BONHEUR`.

- **La page d'accueil et l'écran-titre** (`index.html`, `js/ui/ecran-titre.js`) : des fenêtres de bois
  (`scripts/ui/page_bois.py`) devant **une île vierge qui défile** sans fin, avec ses ombres de nuages, ses papillons et ses
  oiseaux (`js/ui/accueil-vivant.js`). Le panorama est une vraie île, sans rien de bâti, photographiée dans le jeu
  (`scripts/accueil/ile.mjs`, puis `ile.py` : `assets/accueil/ile_*.webp`). Mouvement réduit demandé : l'image reste fixe.
- **Le départ** (`js/ui/depart.js`, `js/engine/depart-ile.js`) : **toujours seul**, un adulte tiré de la graine.
  L'accueil a quatre écrans, dans des cadres dessinés (`scripts/ui/accueil.py`) :
  1. la façade de l'armoire : le logo, « Bienvenue sur Moon Bloom Village ! » (`VILLAGE.DEPART.PHRASE`), la flèche ;
  2. l'armoire fermée : on la touche, elle s'ouvre ;
  3. l'armoire ouverte : le miroir où il marche, son prénom, son apparence (la peau, les yeux, les cheveux, la
     tenue…) ; « Valider » ;
  4. le bateau (le cadre de la barre) : « 🏝️ Lancer l'aventure ».

  L'île garde le nom tiré de la graine. **La famille arrive plus tard, par le bateau, au niveau 5** du joueur (voir
  plus bas). On part avec **450 pièces** (`VILLAGE.DEPART.PIECES`), une tente (`ILE.PARTIE.INVENTAIRE`), sans nourriture :
  tout ce qui se mange se trouve dans la nature.
- **La tente** se pose au sol ; posée, la famille y dort (`ILE.PARTIE.TENTE.places` = 4).
- **La famille qui arrive par le bateau** (`js/engine/famille-bateau.js`, `js/ui/famille-bateau.js` ; les réglages :
  `VILLAGE.FAMILLE_BATEAU`) :
  - au niveau 5 (`NIVEAU`), le joueur encore seul reçoit **une lettre** (le parchemin) : « Nous voulons te rejoindre
    sur l'île ! » ; une partie qui a déjà une famille ne la reçoit pas ;
  - on choisit **qui vient** : un adulte (il devient le compagnon), puis 0 à 2 enfants (`ENFANTS_MAX`), proposés par
    la graine ; chacun s'habille à **l'armoire** (son prénom, son apparence), comme au départ ;
  - il faut **un lit par personne, le joueur compris, dans la maison** : les lits et les paillasses des pièces closes
    et de l'étage ; **la tente ne compte pas**, ni une maison marquée de la boîte aux lettres d'un villageois. Tant
    qu'il en manque, la lettre le dit ;
  - le jour où les lits y sont, le bateau est annoncé ; **le lendemain matin**, il accoste : le voilier si le port est
    bâti, sinon une barque sur la plage ; la famille débarque et entre au foyer. Un lit repris avant le matin : le
    bateau attend de nouveau ;
  - « Plus tard » garde la lettre : l'entrée ✉️ Famille du menu latéral la rouvre (une pastille : « ! », puis les lits
    qui manquent, puis ⛴️) ;
  - une île en ligne ne la montre pas : la famille est celle de la partie solo.
- **Le repas du soir** : la famille mange ce qui est rangé (la boîte à nourriture, le réfrigérateur), les aliments frais
  avant ce qui se garde (conserves, bocaux), et commence par un exemplaire de chacun des **3 meilleurs plats** disponibles.
- **Le bonheur** de chacun (0 à 100, départ 60) vise une cible : les plats du repas la font monter (Cuisine +3,
  Four +5, +2 avec huile ou fruit, +4 avec cacao, café ou vanille ; 3 plats différents au plus), la faim la fait
  baisser, les meubles et la variété aussi comptent (`BONHEUR.CIBLE`). Le bonheur joue sur l'amitié, pas sur les gestes (F20).
- **Le compagnon** (`js/engine/compagnon.js`, `COMPAGNON`) aide dans la journée (arroser, cuisiner) quand le joueur
  est absent ; **le personnage, ses habits, ses expressions** : `docs/personnage-couches.md`.

### 3.4 L'expérience et les niveaux

Le code : `js/engine/levels.js` ; les réglages : `data/niveaux.json` (`NIVEAUX`).

- **Dix niveaux** (`NIVEAUX.SEUILS` : 0 / 500 / 1 200 / 3 000 / 7 500 / 20 000 / 40 000 / 80 000 / 180 000 /
  400 000 XP). Chaque geste rapporte de l'XP (`NIVEAUX.XP` : labourer 10, planter 10, arroser 10, récolter 20,
  pêcher 15, œuf 10, lait 30, tonte 30, plat de la Cuisine 40, du Four 50, vente 1 par pièce…) ; l'arrosage d'un
  asperseur rapporte `NIVEAUX.AUTO` (50) % de l'XP de l'action. Les paliers de l'île et les maîtrises en donnent aussi
  (§ 10.3).
- **Ce que chaque niveau débloque** (`NIVEAUX.liste`) : 1 carotte, patate, tomate ; 2 courgette, aubergine, oignon,
  Cuisine ; 3 poivron, ail, fraise, blé, Silo, Poulailler ; 4 épinard, tournesol, riz, Moulin ; 5 houblon, Four,
  pâturage, moutons ; 6 chaînes de production, verger, écurie, vigne, énergie (le panneau, la batterie) ; 7 cacao, vanille, café, Serre ;
  8 réfrigérateur ; 10 la veillée.
- **Le plafond de terre labourée** grandit avec le niveau (`NIVEAUX.TUILES` : 12, 24, 40… 264 tuiles).

---

## 4. Bâtir

### 4.1 L'Atelier et les blocs

Le code : `js/engine/atelier.js`, `js/engine/blocs.js`, `js/engine/etage.js`, `js/engine/plans.js`,
`js/engine/commandes.js` ; les réglages : `ATELIER` (`data/recipes.json`), `data/plans.json`, `data/meubles.json`.

- **L'Atelier** se bâtit d'abord (`ATELIER.CONSTRUCTION` : 3 bois, 3 pierres). Il fabrique les outils, les meubles,
  les machines et **224 sortes de blocs** (`ATELIER.RECETTES`, `ATELIER.BLOCS`), rangés par catégories dans le mode
  Construire (Bâtir, Jardin, Élevage, Machines…).
- **Les matériaux** : la planche (2 bois), **le papier** (3 fibres ; une petite pile de feuilles ficelée).
- **La machine à bulles** (Jardin ; 2 planches, 1 lingot de cuivre, 1 huile) : un décor posé dehors ; jour et nuit,
  son anneau trempé dans le savon souffle des bulles irisées qui montent, dérivent et éclatent
  (`scripts/batiments/machine_bulles.py` ; la carte : `BLOCS_CARTE.bulles`, `stepSurcouches`).
- **Les potions de peau** (l'atelier ; 30 champignons lumineux et un colorant) : une par colorant (rouge, orange,
  jaune, verte, bleue, violette), une petite fiole ronde bouchée de liège. Le geste « 🧪 Boire » du sac donne au
  personnage du joueur **la peau de sa couleur pendant 3 jours** (`PERSONNAGE.POTION_PEAU.JOURS`) ; une autre potion
  la remplace, puis la peau redevient la sienne (l'apparence choisie ne change pas : `js/engine/potion.js` ; les
  teints `potion_<couleur>` d'`assets/personnages/catalogue.json` ; les icônes : `scripts/icones/potions.py`).
- **La lunette astronomique** (Jardin ; 3 lingots de cuivre, 3 planches, 2 cristaux de quartz) : un objet posé dehors,
  sur deux cases. Un appui dessus, **le soir (dès 19 h) et la nuit**, montre le ciel vu dans la lunette : le champ
  large avec son réticule, les étoiles (les mêmes pour une ferme) qui tournent avec les heures, les trois
  constellations de l'île (**la Faux, le Moulin, la Graine**) et **la lune dans sa phase du jour**, qui traverse le
  champ de 18 h à 6 h (la nouvelle lune ne se voit pas). Le jour, le ciel est trop clair ; sous la pluie, les nuages
  le cachent (`js/ui/lunette.js` ; le dessin : `scripts/batiments/lunette.py`, d'après un visuel en pixel art).
- **Tout se fabrique** : il n'y a ni maison ni bâtiment tout faits. Une **pièce close** (des murs, une porte) devient
  une maison, une cuisine, un commerce selon ce qu'on y pose ; les murs se rehaussent, une pièce peut avoir un étage.
- **Les potelets** (`js/engine/potelets.js`, `scripts/carte/potelets.py`) : dans une pièce close aux murs de bois ou de
  pierre, des poteaux de bois et leurs jambes de force se posent **seuls** contre le mur du fond, un à chaque bout, les
  autres tous les trois ou quatre blocs, en bas comme à l'étage ; jamais devant une porte, une fenêtre ou un tableau.
  Un décor : ils ne coûtent rien, ne prennent pas de case et ne sont pas gardés dans la partie. Ni brique, ni verre.
- **Les plans** : certains blocs demandent leur plan (gagné aux paliers, aux vocations, aux collections). Chaque
  collection de plans a son pays de l'île (`data/plans.json` : la plage, les lacs, la lande, la prairie, la forêt) :
  le parcourir ou le longer (la mer, les lacs) fait trouver un plan, puis le suivant `PLANS.ATTENTE` jours plus tard.
- **Les styles** (`js/engine/styles.js`, `data/styles.json`) : les meubles et les blocs appartiennent à des styles,
  qui comptent pour un palier et pour le bonheur des villageois.
- Chaque geste du chantier est une **commande** nommée, vérifiée et annulable (`commandes.js`) : c'est aussi ce que
  joue le serveur en ligne.
- **Le plan fantôme** (F22 lot 4, F23 lot E ; `js/engine/fantomes.js`, `js/carte/ferme/fantomes.js`) : un bloc qu'on
  n'a pas se pose quand même, en plan (un appui, ou ce qui dépasse d'un tracé), dessiné en transparence ; sa case est
  prise. Il se bâtit avec le bloc, ou de quoi le fabriquer (sa recette de l'Atelier, l'énergie d'une fabrication), pris
  dans le sac et les coffres à `RANGEMENT.PORTEE` (10) cases **du plan**, et le coffre de construction où qu'il soit : par le joueur, d'un appui sur le plan (la
  fenêtre du tracé propose de bâtir tout de suite ceux qui peuvent l'être), ou par un villageois à la tâche **« Bâtir »**
  (sans outil, `TACHES.LISTE.batir` : à côté du plan, avec son sac et ces coffres, jamais le sac du joueur ; compétence
  manufacture). En mode Construire, un appui sur un plan le retire. Se pose en plan un bloc d'une case que l'Atelier
  fabrique (l'Atelier bâti, sa recette débloquée) : pas un meuble, ni ce qui s'accroche, se plante ou se sème, ni un
  bloc unique, ni un coffre. La partie garde `state.fantomes` (`{ case: { sorte, sens } }`).
- **Déplacer la vue** (le dernier bouton de la barre d'outils du mode Construire, la croix fléchée) : allumé, un
  glissement d'un doigt fait défiler la carte sans rien poser, et un appui ne fait rien ; on l'éteint pour reprendre la
  construction (`chantier.js` `build-vue`, `modèle.bati.vue`). Les deux doigts déplacent et zooment la vue comme avant.
- **Chercher un bloc** (le menu Construire, `js/ui/chantier.js`) : le premier onglet, 🔎 « Chercher », a un champ ; ses
  cases sont les blocs débloqués dont le nom (ou celui de leur onglet, de leur groupe : murs, portes, sols…) contient
  tous les mots tapés, sans accents ni majuscules (`catalogue.js` `chercherBlocs`, au plus 60). Un bloc choisi garde
  l'onglet et la recherche ouverts.

### 4.2 Les outils

`ATELIER.RECETTES` (`outil`), `js/engine/outils.js`, `js/engine/equipement.js` ; la roue des outils de la page.

**La roue des outils** (`js/ui/outils.js`), en bas à droite de la carte : un **médaillon de chêne** (un anneau de chêne
tourné, un jonc de laiton, un fond de lin creusé : `scripts/ui/roue.py`, `assets/ui/roue_*.png`) montre ce qu'on a en
main. Un appui le fait monter en diagonale et ouvre en cercle autour de lui de **petits médaillons** du même bois, un par
choix (la main, les outils fabriqués, l'arrosoir, le cheval, Construire), chacun avec son nom sur une étiquette crème ;
le choix en cours a un jonc doré. La jauge d'eau de l'arrosoir est dans son médaillon.

- **Houe** (2 bois, 1 pierre, 1 fibre) : laboure une herbe, rebouche une terre vide (§ 5.1).
- **Hache**, **pioche**, **faux**, **canne** : les gestes de la nature (§ 2.3).
- **La hache, la pioche, la houe et la faux ont cinq paliers** (`<OUTIL>.NIVEAUX`, F12) : pierre → cuivre → fer
  (ouvre l'or à la pioche) → or (ouvre le platine) → platine. Chaque amélioration se fabrique sur la précédente avec
  des lingots, et des lames dès le fer.
- **La canne monte de niveau** (`CANNE.NIVEAUX`, F11) : bois → cuivre (+2 prises par
  jour) → fer (+4, un poisson à 85 % des lancers au moins) → or (+6, jamais bredouille) ; des lingots et des
  cordes, sur la canne d'avant. Trois eaux : le lac (6 prises par jour), la mer (8) et **le fond de la mer** (4),
  pêché depuis le ponton du port. **21 poissons** ; chacun demande son niveau (`CANNE.POISSONS`) : bois goujon,
  truite, gardon, carpe (lac), anchois, sardine, maquereau, merlan (mer) ; cuivre brochet, tanche, perche (lac),
  dorade, rouget (mer), congre (fond) ; fer omble, anguille (lac), bar, sole (mer et fond), lotte (fond) ; or saumon
  (partout), thon (mer et fond). Au fond, rien ne mord à la canne en bois (le lancer est refusé, sans geste).
  Les 12 derniers venus sont dessinés par Gemini (`scripts/planches_gemini/retour_poissons.py`). Le niveau d'un outil se garde dans `state.outils.niveau<Outil>` (`js/engine/ile/niveaux-outils.js`).
- **L'arrosoir** (3 bois, puis cinq niveaux jusqu'au platine, F8) et **le puits** (8 pierres, 2 planches) : l'eau
  d'arrosage à la main (§ 5.1).

### 4.3 L'énergie et l'eau (l'automatisation)

Le code : `js/engine/energy.js`, `js/engine/devices.js`, `js/engine/ile/asperseur.js` ; les réglages : `RESEAU`,
`SOLEIL` (`data/general.json`). Débloqués au niveau 6, avec les chaînes de production.

- **Un panneau, une batterie**, fabriqués à l'Atelier (lingots, planches) et posés ; chacun monte de niveau
  (`RESEAU.*.prixNiveaux`) : panneau 40 → 400 Wh/s, batterie 6 000 → 100 000 Wh. L'électricité sert les
  chaînes de production, qui demandent **le panneau et la batterie posés** (`chaines.js courantPose`), et le
  réfrigérateur. Le moulin tourne sans courant, comme le four et la cuisinière.
- **Le soleil** ne produit qu'entre 7 h et 19 h (`SOLEIL`) ; le soir et la nuit, tout vit sur la batterie. Sans
  batterie, le panneau alimente directement les appareils du moment.
- **L'eau** vient du **puits**, illimitée, sans électricité : on y remplit l'arrosoir, les villageois et le compagnon y
  puisent, les recettes à l'eau le demandent posé (F6). Plus de pompe ni de citerne.
- **L'asperseur** (3 lingots de platine à l'Atelier, posé dehors, ou dans la Serre : § 5.2) arrose chaque matin à 7 h (`TEMPS.ARROSAGE_HEURE`)
  les plantes qui ont soif sur les **8 tuiles qui l'entourent**, sans charge ni électricité ; il repasse dans la
  journée pour une plante qui a soif à son tour (F9). C'est une marguerite de cuivre plantée au centre de sa case
  (l'îlot d'herbe d'un carré de terre), le jet part de son cœur (`scripts/batiments/asperseur.py`).
- **La station d'arrosage** (`js/engine/ile/station-arrosage.js`, `ARROSAGE` ; 6 lingots de cuivre et 2 de fer à
  l'Atelier, une seule sur l'île) : un cube de cuivre à panneau de contrôle qui commande **tous les asperseurs**. Un
  appui ouvre sa fenêtre : on y charge l'engrais du sac (`ARROSAGE.MAX_ENGRAIS` doses). Chaque matin, un asperseur
  qui arrose au moins une culture à engraisser (§ 5.1) prend `PAR_ASPERSEUR` dose : son **arrosage est arc-en-ciel**
  et chacune de ces cultures gagne un cycle, comme un engrais donné à la main. Sans dose, l'arrosage reste ordinaire.
- **Les appareils ne s'usent pas** : ni usure, ni entretien, ni panne (retirées du code) ; chacun a son interrupteur et
  ses niveaux.

---

## 5. Cultiver

### 5.1 La zone de culture

Le code : `js/engine/crops.js`, `js/engine/plantation.js`, `js/engine/arrosoir.js` ; les réglages : `CULTURES`
(`data/crops.json`), `HOUE`, `NIVEAUX.TUILES`.

- **La houe laboure n'importe quelle terre libre de l'île** (pas l'eau, le sable, un bloc, une plante qui bloque) ;
  houe en main, un glissement laboure chaque case traversée. Une terre vide se rebouche. **Un appui de houe sur une
  culture pas encore mûre l'arrache** (un geste de houe ; la graine est perdue, la parcelle reste en terre nue et garde
  le niveau de son labour) ; mûre, on la récolte d'abord. Le glissement et le coup fort passent sur les cultures sans
  les arracher. Le plafond de tuiles labourées
  dépend du niveau (§ 3.4). Une tuile labourée porte des bordures arrondies sur l'herbe voisine ; une tuile d'herbe
  entourée de terre (ou prise entre deux terres) devient un **îlot d'herbe** (`scripts/carte/terre_ilot.py`) : on peut
  reboucher le milieu d'un carré de 3 × 3 et y poser un asperseur, qui arrose les 8 parcelles autour.
- **Planter** une graine de la culture (ou la culture elle-même pour celles qui se replantent : patate, ail, riz,
  houblon, cacao, vanille, café…) ; « Planter partout » pour toutes les parcelles vides.
- **Arroser** : à l'arrosoir rempli au puits, une charge par parcelle ; un geste arrose la case touchée et celles de
  la forme du niveau de l'arrosoir (F8), ou en glissant ; « Arroser
  tout ». Une parcelle arrosée gagne un **stade** `POUSSE_HEURES` heures plus tard ; elle stagne sans eau. L'arrosage
  automatique vient des asperseurs (§ 4.3, F9). À la lune décroissante, un geste d'arrosoir sur deux ne prend pas de
  charge (`LUNE.GESTE_GRATUIT`, F10).
- **Récolter** une culture mûre : la parcelle redevient vide (sauf la vigne, vivace, qui refait ses grappes). Les
  graines reviennent de la récolte (`CULTURES.*.graines` : 1 à 3 selon la plante) ; manger ou replanter.
- **L'engrais** (`js/engine/compost.js`, `COMPOST`) : le bac à compost (4 planches, 2 fibres) change chaque aliment
  jeté en engrais ; un engrais donné à une culture arrosée lui fait gagner un stade tout de suite. Chargé dans la
  station d'arrosage (§ 4.3), il part avec l'arrosage des asperseurs.
- **Les 18 cultures** (`CULTURES`) : carotte, patate, tomate, courgette, aubergine, poivron, oignon, ail, épinard,
  fraise, blé, tournesol, riz, houblon, cacao, vanille, café, vigne. Le blé ne se plante
  qu'une fois le Silo bâti ; cacao, vanille et café ne se mangent pas (vente et recettes de luxe).

### 5.2 La serre, le verger, les bacs à fleurs, les ruches

- **La Serre** (niveau 7) : ses parcelles et ses cultures propres (cacao, vanille, café). C'est une pièce close où
  est posé le **bac à semis** (son bloc clé) ; ses murs se dessinent en verre. Chaque case libre de la pièce, hors le
  passage derrière ses portes, est un bac qui se laboure à la houe (`serrePlaces`, sans le plafond de niveau). Seul le
  bloc clé y entre (et un plancher), **sauf l'asperseur** (`ATELIER.BLOCS.asperseur.serre`) : on rebouche un bac et on
  l'y pose (pas dans le passage) ; il arrose les bacs autour de lui comme dehors, son jet s'anime, et la station
  d'arrosage lui donne l'arc-en-ciel. Les autres pièces closes le refusent toujours.
- **Le verger** (`js/engine/orchard.js`, `VERGER`) : pommier, poirier, cerisier, abricotier, pêcher, plantés sur des
  emplacements ; 4 stades (`NUITS_STADE` = 5 nuits chacun), premiers fruits à la 15ᵉ nuit (`MATURITE`), puis
  `FRUITS` (6) toutes les `PERIODE` (3) nuits. Les fruits attendent sur l'arbre ; on les cueille.
  **L'arbre prêt porte l'icône de son fruit** (celle de l'inventaire, réduite ; `scripts/verger/arbres.py`), six par arbre,
  les fruitiers de l'île et le châtaignier aussi : on voit de loin ce qui se cueille.
- **Les bacs à fleurs** (`js/engine/bacs.js`, `BACS`, `data/meubles.json`) : rond, carré, long ; une fleur des
  colorants y fleurit en 3 nuits, sans arrosage, se fauche (2 à 3 fleurs) et refleurit.
- **Les ruches** (`js/engine/ruches.js`) : les abeilles butinent les fleurs proches ; du miel à ramasser.
- **Les bassins** (`bassin`, 3 pierres) : posés case par case, ils se raccordent ; l'eau vivante des lacs, des
  nénuphars.

### 5.3 Les étoiles (F24)

Le code : `js/engine/etoiles.js`, `js/ui/etoiles.js` ; les réglages : `ETOILES` (`data/crops.json`).

- **Ce qui se note** : ce que rendent les cultures et qui se cuisine (légumes, fruits, blé, houblon, cacao…), pas les
  graines ; puis les plats de la cuisine et du four faits d'un ingrédient noté (pas les colorants du mortier). Une
  étoile par défaut.
- **La parcelle garde ce qui fera la note** (`plot.note`) : le niveau de la **houe** qui l'a labourée (`plot.houe` ; une
  parcelle labourée avant les étoiles : la houe d'aujourd'hui), au **semis** le niveau d'**agriculture** de qui sème (le
  joueur ou le villageois) et la **lune** (pleine ou non), le niveau de l'**arrosoir** (le plus bas des arrosages ;
  l'eau de l'asperseur compte comme le dernier niveau), l'**engrais** (une fois au moins). La vigne garde son semis.
- **La récolte** : tout au maximum, **4 étoiles**, toujours. Sinon un score de 0 à 1 (la moyenne pondérée de chaque
  part, `ETOILES.POIDS` : l'agriculture compte double) donne les chances de 3 étoiles (`TROIS` : 1 % à 35 %) et de 2
  (`DEUX` : 8 % à 45 %), le reste une étoile ; une note pour toute la récolte. Le tas à ramasser, les tas au sol et les
  lots du sac, des coffres et du frigo gardent la note (`lot.etoiles`) ; le Silo mêle le blé (sans note).
- **Un plat** prend la moyenne des notes de ses ingrédients notés (par quantité, arrondie) ; la violette seulement si
  tous l'ont.
- **Le prix** : une unité se vend au prix de l'île × `ETOILES.COEF` (100, 130, 170, 200 %) au port et au marché ; le
  bac et les contrats paient le prix d'une étoile. On prend toujours d'abord la note la plus basse (on garde la
  meilleure).
- **À l'écran** : les étoiles sont le dessin ⭐ du niveau du joueur (la violette : le même, teinté) ; un objet noté garde **une seule case** ; un badge en haut à droite dit sa meilleure note (un « + »
  quand il y en a plusieurs). Sa fiche, et sa case choisie au coffre, ouvre sa **sous-pile** : une ligne par note,
  combien, et le prix d'une unité.

---

## 6. Élever

Le code : `js/engine/animals.js`, `js/engine/cheval.js` ; les réglages : `ANIMAUX` (`data/animals.json`).

- **Les bêtes s'attirent à l'Atelier**, elles ne s'achètent pas : un **nid garni** (4 fibres, 3 blés) fait venir une
  poule (le Poulailler, niveau 3) ; une **pierre à sel et du foin** un mouton ou une vache (le pâturage, niveau 5).
- **La poule** pond un œuf par nuit si elle est nourrie (du blé du Silo : 1 blé pour 2 poules) ; elle pond toute sa
  vie et peut être abattue (de la volaille).
- **Le mouton** grossit chaque nuit, se tond (de la laine) et s'abat (de la viande). **La vache** donne un lait par
  nuit et s'abat (du bœuf). Elles occupent un enclos (`ATELIER.ENCLOS_MAX`).
- **Le cheval** (l'écurie, niveau 6) : on le monte.
- **Les chiens et les chats** de la famille vivent sur la carte (aucune production).

---

## 7. Cuisiner et conserver

Le code : `js/engine/kitchen.js`, `js/engine/chaines.js`, `js/engine/tonnelets.js`, `js/engine/fridge.js`,
`js/engine/inventory.js` ; les réglages : `RECETTES`, `STATIONS`, `CHAINES`, `TONNELET` (`data/recipes.json`), `FRIGO`
(`data/general.json`).

- **Les stations** (`STATIONS`) : la **cuisinière**, le **four**, le **moulin** (la farine), le **mortier** (les
  colorants : 3 fleurs → 1 colorant). Une préparation à la fois par station ; elle continue la nuit. La file du four et
  de la cuisinière : 3 places, une de plus par niveau, acheté en pièces (`CUISINE.FILE` : 250, 600, 1 500, 4 000 ;
  7 places au niveau 5 ; F2). Le **Livre de
  recette** liste les 42 recettes, toutes libres (F2) : ce qui manque, la station et son état.
- **La valeur d'un plat** : son énergie est la somme de ses ingrédients × 1,3 (le gratin de patates a une valeur fixe
  de 150 ; le café 25, la bière 45, le bocal 40) ; les recettes de luxe (cacao, café, vanille, bière) se vendent × 3 ;
  un plat à choix vaut le prix de son option la plus chère.
- **Les chaînes de production** (niveau 6) : des machines posées en file (centrifugeuse, presse, chaudron, tonneau…)
  font huile, jus, fromages, compote, confiture, bière. Le **tonnelet** affine la tomme en fromage d'alpage et fait
  fermenter le moût en bière (2 nuits).
- **Les coffres des machines** (`inventory.js` coffreMachine, `chaines.js`, `botteleuse.js`) : un coffre ordinaire posé
  **au bout du dernier convoyeur** d'une chaîne ou d'une botteleuse (à la place de la case libre) reçoit ce qui en sort
  (la chaîne s'arrête quand il est plein) ; un coffre posé **juste avant l'entonnoir** l'alimente seul (les ingrédients
  de la recette, les fibres de la botteleuse). **Chacun ne prend que ce qui lui revient** : celui du début, les ingrédients
  de la chaîne (les fibres) ; celui du bout, son produit (la paille) ; les deux s'il est au bout d'une machine et au début
  d'une autre (`inventory.js objetsDuCoffre`, `chaines.js objetsDuCoffreMachine`). Le joueur ne peut y déposer rien
  d'autre, et ce qu'un villageois rapporte d'autre va à un autre coffre. Les villageois les reconnaissent : en vidant son sac, chacun met d'abord
  ce qu'une machine prend dans le coffre qui l'alimente (les fibres du faucheur, `chaines.js apporterAuxMachines`) ; le
  villageois des bêtes porte la paille du coffre au bout d'une botteleuse à la **mangeoire de l'Étable**
  (`state.paturage.mangeoire`, jusqu'à `PATURAGE.MANGEOIRE` = 100 pailles, `animals.js remplirMangeoire`), où les
  moutons et les vaches mangent d'abord la nuit (puis dans le sac et les coffres). Le joueur la remplit aussi
  avec la paille de son sac et des coffres (le bouton « Remplir la mangeoire » de l'Étable, la commande `etable.mangeoire`). Sans carte (la journée d'un monde en
  ligne), les bottes d'une botteleuse alimentée sortent tout de suite.
- **Le réfrigérateur** (niveau 8) : capacité 25 → 120 unités selon son niveau (`FRIGO.CAPACITE`), consommation
  électrique selon ce qu'il contient ; ce qu'il garde ne vieillit pas. Sans courant, il ne garde plus au frais.
  **Le bonus de fraîcheur** : un plat à effet pris au frigo alimenté (on le prend là d'abord) fait durer son effet
  **1,5 fois plus longtemps** (`FRIGO.FRAICHEUR` : le café 6 h → 9 h, la tarte 6 h → 9 h, la bière 4 h → 6 h) ; les
  plats « jusqu'au soir » (22 h) n'en gagnent rien, la nuit les arrête de toute façon (`js/engine/ile/effets-plats.js`).
- **Le sac et le coffre** (F21 ; `js/engine/rangement.js`, `RANGEMENT` dans `data/equipement.json`) : le sac (l'inventaire)
  et le coffre de la maison ont des cases de 99 unités d'un même objet, plus nombreuses à chaque niveau (l'Atelier). Le
  joueur puise dans les deux ; ce qui ne tient pas dans le sac tombe au sol en tas, comme les morceaux de la hache, de
  la pioche et des chaînes (`state.morceaux`, `inventory.js` poserAuSol : un tas par pile de 99, au pied du personnage,
  ou devant le coffre pour ce qu'un villageois y apporte le coffre plein) ; on le ramasse en marchant dessus, ce qui
  tient dans le sac (le reste demeure ; « Ton sac est plein » sinon). Le joueur peut aussi **poser au sol** ce qu'il
  sort de son sac (la fiche d'un objet : « Poser 1 au sol », « Tout poser au sol » ; la commande `sac.poser`, `rangement.js`
  poserDuSac) : de quoi faire de la place dans un sac plein ; ce tas posé ne se ramasse qu'une fois que le personnage
  s'en est éloigné, puis y revient. Un objet sans image au sol s'y montre par son
  icône. La fenêtre du coffre dit ce qui attend au sol. Le sac se montre en bas à gauche : **son dessin 🎒 (ouvert, la fane d'une carotte dépassant, quand la sacoche l'est) posé
  à même l'écran** (sans rond, 96 px, ses cases prises), qu'un appui ouvre directement en sacoche (F22 ; `js/ui/sac.js`) ; les coffres ne s'y montrent pas. Le sac n'est limité qu'en jeu (la carte a son personnage).
  **Le sac ouvert est une sacoche de cuir** (un dessin en pixels doublés, `scripts/ui/sacoche.py`,
  `assets/ui/sacoche_*.png`) : sur le rabat, **six onglets** (Tout, Récoltes, Cuisine, Graines, Matériaux, Équipement ;
  un « produit » va en Cuisine s'il se mange, aux Matériaux sinon) ; au milieu ses cases (les objets épinglés en tête) ; en bas, sur une pièce de
  daim, **l'objet choisi** (un appui sur une case) : son nom, combien, ses calories ou sa famille, son geste (Planter,
  Manger), l'épingle (en tête du sac) et « ⋯ » (sa fiche entière, comme un second appui sur la case). La poche à graines
  s'ouvre dans la même sacoche, son nom sur le rabat. **La fiche d'un objet du sac** (« ⋯ », ou un appui sur une case
  de l'Inventaire) est taillée dans le même cuir (`sacoche_fiche.png`) : son nom sur le rabat, au-dessus de la
  boucle ; ses notes sur des bandes de daim piquées ; des boutons de laiton. (Les deux autres maquettes, `scripts/ui/maquettes/` : le
  parchemin roulé servira aux commandes du port.)
  **Les fenêtres des blocs ont la matière de leur bloc**, comme la sacoche pour le sac (`scripts/ui/fenetres.py`,
  `assets/ui/{coffre,etabli,station,frigo,four,cuisine}_*.png` ; un haut, un corps qui s'allonge avec le contenu, un bas) : **le coffre
  ouvert** (le dessous du couvercle levé, ses pentures et son moraillon ; les cases sont des casiers au fond du coffre ;
  le sac sous une planche de séparation ; la case choisie et ses boutons sur une plaque de laiton ; en bas, le rebord
  avant et sa serrure), **le plateau d'établi** pour l'Atelier (un plateau de chêne, les cases taillées dedans, la
  recette choisie sur une feuille clouée, l'étau devant le plateau) et **le réservoir de cuivre** pour la station
  d'arrosage (des plaques rivetées, son nom sur une plaque de laiton, la jauge d'engrais irisé dans une verrière, la
  vanne en bas). Les appareils de cuisine aussi : **le frigo ouvert** pour le réfrigérateur (sa porte d'émail blanc,
  le dedans givré éclairé par la lampe, les cases sur des clayettes de verre, « Ranger au frais » dans le bac à
  légumes, la grille d'aération en bas), **la gueule du four** pour le four (un mur de pierres sèches ; la fournée
  cuit dans sa gueule voûtée, entre les braises, sur la sole de briques ; les plats dans des niches de briques ; la
  recette sur une pelle à pain ; la tablette de l'âtre en bas) et **la cuisinière de fonte** pour la cuisine (son
  dessus et ses feux, l'un allumé, le titre à côté ; la façade noire et ses joncs chromés ; la recette derrière la
  vitre du four, éclairée ; les manettes en bas).
  **Les fenêtres des lieux du village ont la matière de leur métier** (`scripts/ui/fenetres_lieux.py`,
  `assets/ui/lieu_*.png` ; les mêmes morceaux, plus un panneau à 9 morceaux sous chaque carte ; css/jeu.css « Les
  fenêtres des lieux ») : **la forge** sous sa hotte d'acier rivetée, entre deux murs de briques (le baquet et l'enclume en bas), **la scierie** dans
  son atelier de planches (la lame dentée en haut, l'établi et la sciure en bas), **la boulangerie** sous la voûte de briques de son four (les pains sur la planche),
  **la fromagerie** dans sa cave de pierre (les meules et une bougie sur l'étagère), **la mercerie** dans une boîte à couture
  capitonnée (le pique-aiguilles en haut, le mètre ruban et les bobines dans l'osier en bas), **l'épicerie** derrière sa vitrine au store rayé (paniers de
  tomates, de pommes vertes, d'œufs), **la banque de graines** dans son meuble à tiroirs (sa plaque de laiton), **la mairie** sur son pupitre
  d'acajou (le ruban scellé, les papiers, l'encrier et le tampon) et **l'école** sur un cahier à lignes Seyès (la règle et le crayon en bas). La fenêtre
  d'un commerce prend la matière du commerce montré (`cadreCommerce`).
  **Les fenêtres du village** (`scripts/ui/fenetres_village.py` ; css/jeu.css « Les fenêtres du village ») : **la place**
  sur son panneau d'affichage (le toit de bardeaux, les planches entre deux poteaux, l'herbe au pied ; chaque partie est
  un papier punaisé), **le coffre commun** dans la malle rouge ouverte (le couvercle ferré, les récoltes, la serrure en
  bas) et **les villageois** dans le registre du village relié de cuir vert (la liste : une ligne par habitant, sa
  photo, son métier ; la fiche : la photo collée en haut).
  **L'armoire est la garde-robe du personnage principal** : un appui sur une armoire posée (l'armoire de chêne,
  l'armoire peinte ou l'armoire à glace, vendues par la menuiserie) ouvre **l'armoire ouverte** (`js/ui/armoire.js`,
  `assets/ui/armoire_*.png` : la corniche et son fronton en coquille, la tringle de laiton et ses cintres, le fond de
  noyer entre les portes ouvertes, le tiroir et les pieds en boule en bas). En haut, **un miroir** où il marche dans la
  tenue essayée, de face, de profil et de dos ; dessous, sur des étagères, les choix de **la tenue** (le haut et son
  motif, le bas, le couvre-chef et sa couleur, les accessoires) et « 🎲 Au hasard » ; rien ne change avant
  « ✨ Enfiler cette tenue ». **La tenue ne se choisit qu'à l'armoire** : la fenêtre « Modifier » du personnage
  principal (« 🎨 Apparence » de sa fiche) ne garde que son identité (peau, yeux, cheveux, coupe, barbe, signes), et un
  autre personnage du catalogue lui laisse la tenue qu'il porte. (Les autres membres de la famille gardent la tenue
  dans leur fenêtre « Modifier » ; l'accueil d'une nouvelle partie aussi.) De nouvelles tenues se dessinent sur
  **la planche des tenues** (`scripts/personnage/planche_tenues.py`, docs/personnage-couches.md § 15) ; les pièces
  dessinées (`scripts/personnage/tenues.py`, § 16 ; `APPARENCE.PIECES` de data/general.json) s'ajoutent aux choix
  de l'armoire, en vignettes : **un haut** (à la place de la chemise : t-shirt, chemise de bûcheron, maillot rayé,
  polaire, robe de sorcière, cuirasse, tablier de jardin), **un bas** (à la place de la salopette), **des
  chaussures**, des couvre-chefs et des accessoires (montre, écharpe, sifflet, moufles, balai, bouclier, gants). La
  couleur de la chemise, de la salopette ou du couvre-chef ne se choisit que pour eux. Les 35 pièces du premier lot
  (`tenues_lot1.png`) sont toutes dans la garde-robe dès le départ ; les trouver ou les acheter viendra plus tard.
  Un coffre : déposer, reprendre, tout déposer, envoyer un aliment au réfrigérateur ou à la boîte, l'améliorer
  (`coffre.*`, chaque commande avec la case du coffre). Le coffre est un **objet à poser** (`BLOCS.coffre` dans
  `data/recipes.json`), **autant qu'on veut** (F22) : on en a un en arrivant sur l'île avec la tente
  (`ILE.PARTIE.INVENTAIRE`), les autres se fabriquent à l'Atelier (6 planches). Chaque coffre a **son contenu et son
  niveau** (`state.coffres` : `{ case: { items, niveau } }`) ; le toucher ouvre sa fenêtre (`js/ui/coffre.js`) : le
  coffre puis le sac **en grilles, comme le sac** (le dessin, la quantité en bas à droite, les cases libres en creux) ;
  un appui choisit une case (cadre doré) et ouvre sous sa grille ses boutons : combien (−, +, un curseur, tout), puis
  prendre, déposer, envoyer au frigo ou à la boîte ; la grille du sac (« Tout le sac ») a **un petit bouton coffre** (le dessin du coffre,
  `assets/coffre_bouton.png`) : tout le sac aux coffres du joueur à moins de `RANGEMENT.RANGER_SAC` (50) cases du
  personnage, le plus proche d'abord, puis les suivants s'il est plein ; la fenêtre
  l'améliore au niveau suivant (la recette `coffre_<n>`, plus à l'Atelier). Un coffre qui contient quelque chose ne se
  reprend pas (on le vide d'abord) ; déplacé, il emporte son contenu ; repris vide, son niveau va au prochain coffre
  posé (`state.coffresEnMain`). Fabriquer, cuisiner et le lot d'un commerce ne puisent que dans les coffres à 10 cases (F22 lot 3). **Le coffre de construction** (`ATELIER.BLOCS.coffre_construction`, `construction`, fabriqué à
  l'Atelier : 16 planches et 2 lingots de fer ; `scripts/batiments/coffre_construction.py`, une caisse de chantier en pin
  ouverte, qui tourne) : **un seul** sur l'île, **sans limite ni niveau**, qui ne garde que **les blocs à poser** (les
  objets des blocs et meubles de l'Atelier, `inventory.js estBlocAPoser` ; pas les matières ni les graines). Un bloc
  qu'on envoie du sac à un coffre (déposer, tout déposer, tout ranger) **y va de lui-même**, comme ceux que rapporte un
  villageois et ceux que le village donne pour un projet de la place (`donnerBlocs`) ; tant qu'il n'est pas posé, rien
  ne change. Ce qu'il garde sert à **tous les chantiers de l'île, sans distance** : la pose d'un bloc, un plan fantôme
  bâti par le joueur ou par un villageois (la portée d'un chantier, `chantier`). Il est d'aucune pièce (pas un meuble de
  la maison). **Le gestionnaire de coffres** (`ATELIER.BLOCS.gestionnaire_coffres`, fabriqué à l'Atelier : 12 planches
  et 2 lingots de fer ; `scripts/batiments/gestionnaire_coffres.py`, un casier de chêne à six tiroirs étiquetés, le
  registre ouvert dessus ; `js/ui/gestionnaire.js`) : **un seul** sur l'île, posé où l'on veut. Un appui sur lui ouvre
  **la grille de tous les coffres du joueur** (pas ceux des villageois), le plus proche d'abord : chacun son nom, son
  niveau, ses cases prises, ses premiers objets, sa distance ; dessous, tout ce qui est rangé, additionné. **Un appui
  sur un coffre ouvre sa sous-grille** : la fenêtre du coffre, comme si on l'avait touché, **sans y aller** (prendre,
  déposer, envoyer au frigo ou à la boîte) ; « ← Tous les coffres » ramène à la grille. Les villageois déposent au coffre le plus proche de leur poste (de leur maison la nuit),
  aux suivants s'il est plein, puis au sol au pied du plus proche. Une partie d'avant range aux coffres ce qui ne tient
  pas dans son sac (les graines et les aliments restent au sac), rien ne se perd ; le coffre unique d'avant devient
  celui de sa case (pas posé : son contenu tombe au pied du personnage) ; une partie de l'île d'avant le coffre le
  reçoit une fois (`coffreRecu`).
- **Rien ne périme** (la péremption est retirée du code). Les **aliments frais** (`"frais": true` dans
  `data/items.json` et `data/recipes.json` : les récoltes, le lait, les œufs, la viande, le poisson et les plats, sauf
  la bière, la confiture et le bocal de légumes) ont
  leur onglet du sac et vont au réfrigérateur ou au compost ; le réfrigérateur est un garde-manger qui consomme du
  courant par unité rangée (un plat à effet qui en sort frais dure plus longtemps : `FRIGO.FRAICHEUR`).
- **Le Silo** (niveau 3), des blocs de silo empilés, est le **grenier de tous les grains** (`js/engine/animals.js`,
  `SILO.GRAINS` : le blé, le riz, les graines de tournesol, le houblon) : la récolte y va d'elle-même, dans une même place
  (celle de son niveau, `SILO.CAPACITE`), sans pile de 99 ; le surplus va au sac, et la nuit le Silo reprend ce
  qu'il peut. La cuisine, les semis et les poules y puisent (le sac d'abord) ; la fenêtre du Silo (le cadre `lieu-silo`)
  en reprend dans le sac. **Les commerces** y achètent : pour un artisan, les grains du Silo comptent au coffre commun
  comme un dépôt du joueur, pris après le coffre, payés au joueur au prix de l'île (`bourse.js` prendreAuCommun).
  **Le Silo plein, le voilier achète en gros** (`port.js` vendreEnGros) : `SILO.GROS.LOT` grains d'une sorte,
  `SILO.GROS.BONUS` fois le prix du port, le port ouvert (sans s'y rendre) ; la vente compte pour les paliers. **Il s'agrandit en payant**
  (`SILO.PRIX_NIVEAUX`, dans sa fenêtre) : une fois bâti, plus un bloc à rajouter. Un silo agrandi de blocs avant cette
  règle les garde et a pris le niveau qui garde au moins autant (`blocs.js` passerLeSiloAuxNiveaux).

---

## 8. Le village

### 8.1 La place et l'arrivée des villageois

Le code : `js/engine/ile/village.js`, `js/engine/villageois.js` ; les réglages : `ILE.VILLAGE`, `VILLAGE.ARRIVEE`
(`data/village.json`).

- **La place du village** : le panneau du village (3 planches, 2 bois), posé où l'on veut, un seul. Son **niveau**
  fixe combien de villageois l'île accueille (`ILE.VILLAGE.NIVEAUX` : 1, 3, 6, 10, 15) ; il monte en payant 600,
  2 000, 5 000 puis 12 000 pièces **de la bourse du village** (E14).
- **Un villageois arrive sur la place** (pas du port) quand : la place est posée, une **maison libre** l'attend (une
  pièce close avec un lit libre et une boîte aux lettres contre sa porte) et la place a de la place (plus de réserve
  de nourriture exigée, F20). Au plus
  un tous les `ILE.VILLAGE.ARRIVEE.PERIODE` (2) jours, de 9 h à 17 h.
- **Le village est fondé** quand la place est posée et qu'un villageois au moins y vit.
- Chaque villageois est **tiré de la graine** : prénom, personnage, apparence, goûts, 2 ou 3 traits ; jamais deux
  pareils. Il arrive avec `ARRIVEE.BOURSE` (20) pièces. Deux villageois peuvent s'aimer, vivre
  ensemble et avoir des enfants (§ 8.4).

### 8.2 Les tâches, la journée, le tableau

Le code : `js/engine/taches.js`, `js/engine/villageois-journee.js`, `js/engine/tableau.js` ; les réglages : `TACHES`,
`VILLAGE.HORAIRE`.

**Deux services par jour** (F20, `TACHES.ACTIONS`, `servicesDuJour`) : un villageois au travail fait **8 actions le
matin**, réparties sur la première moitié de ses heures de travail ; à la mi-journée il **mange** (au garde-manger
commun, sinon au réfrigérateur ou à la boîte du village, **un plat d'abord**), puis fait **8 actions l'après-midi**.
Chaque palier de l'outil de sa tâche au-dessus de la pierre (`PALIERS.outil`) ajoute une action à chaque service. Aux
champs, seuls labourer et arroser comptent ; récolter et semer sont libres. Un artisan garde ses lots : il mange la nuit. La nuit finit ce qui reste de la journée, service par service, pour tous à la fois.

- **C'est le joueur qui confie les tâches** (D15) : les champs, les bêtes, le verger et les ruches, le bois, la pierre
  et le minerai, la pêche, la cueillette, le fauchage et la paille, la cuisine, conduire les machines, bâtir (les plans fantômes, § 4.1). Une
  tâche demande **son outil**, que le joueur fabrique et lui donne (D12). Chaque villageois a des postes
  qu'il aime ou qu'il boude (ses traits).
- **Aux champs** (le potager et la Serre), le villageois récolte ce qui est mûr et **ressème la même culture dans le même geste** (la graine
  que la récolte lui donne, sinon celle de son sac ou du coffre) : il ne laisse pas de trou derrière lui. Sans graine,
  il revient semer la case quand il en a. Puis il arrose ce qui a soif (un puits posé).
- **Sur l'île**, le bûcheron, le mineur et le faucheur prennent les arbres, buissons, rochers et l'herbe haute à
  `TACHES.RAYON` cases de leur maison par les gestes du joueur (`couperMonde`, `casserMonde`, `scytheGrass` : le même
  identifiant que la scène, `pieceDeLaCase`) ; plus rien si près (une roche cassée ne revient qu'en 5 à 10 nuits,
  l'herbe fauchée ne repousse pas), ils cherchent deux fois plus loin, puis encore,
  jusqu'à trouver ; ce qui tombe va au coffre ; un gisement attend la pioche de son niveau. Le pêcheur va à la rive d'un lac ou de la
  mer la plus proche, même au-delà du rayon. Un appui long sur un arbre, un rocher ou l'eau propose la tâche.
- **Le bûcheron et le faucheur replantent** (`taches.js` replanter) : ce qu'ils coupent ne repoussant pas, ils
  gardent dans leur sac les graines que leurs coupes donnent (le bûcheron celles des arbres : gland, pomme de pin,
  graines d'arbres de l'île ; le faucheur la graine d'herbe) au lieu de les déposer au coffre, et retiennent les cases
  qu'ils ont vidées (un arbre abattu, la dernière touffe d'une case : `v.replanter`, les 40 dernières). Une graine en
  main et une de ces cases libre : il plante (une action) avant de couper. Plus rien à couper : il plante autour de
  sa maison (6 cases), plutôt que de rester les bras croisés.
- **La journée** se déduit de l'heure et de la partie, sans rien garder : lever, travail, repas de midi et du soir,
  flânerie sur la place, veillée, coucher (`VILLAGE.HORAIRE`). Deux joueurs voient la même chose.
- **Le tableau** (D4) : un journal de 7 jours par villageois, ce qu'il coûte et ce qu'il produit.
- **Plus de tournée du port** : la charrette du village, le wagonnet, les rails et la tâche de la tournée sont
  retirés. Une ancienne partie rend leurs matériaux (la brouette, la charrette, les rails : `reparerPartie`,
  `js/engine/state.js`) et le villageois de la tournée se retrouve sans tâche.
- **Plus de portage** : on vend au port ce qu'on a (l'inventaire et le frigo), sans le porter ni le charger.
- **Les chemins** (`VILLAGE.CHEMIN`) : des blocs de chemin que le joueur pose ; **on n'y va pas plus vite** (le bonus
  d'avant est retiré : seuls certains plats donnent de la vitesse, `js/engine/ile/effets-plats.js`). **Rien ne pousse sur un chemin ni sur sa bordure**, les 8 cases autour où son bord déborde
  (`blocs.js auBordDuChemin`) : aucune graine ne s'y plante (le joueur, le pinceau d'herbe, le bûcheron et le faucheur
  qui replantent), une graine plantée avant le chemin n'y devient pas une plante ; une roche cassée y attend que le
  chemin s'en aille.

### 8.3 Le garde-manger commun et la cuisine du village

`js/engine/garde-manger.js`, `VILLAGE.GARDE_MANGER`. La boîte à nourriture ou le réfrigérateur se rend **commun** :
les villageois y mangent, le travail y dépose ce qui se mange (jusqu'à une réserve réglée de 0 à 5 jours). Une
cuisinière ou un four « du village », tenus par un villageois, y cuisinent les plats du menu (`CUISINE.RECETTES`).

**Le repas règle les actions** (F19, F20, `VILLAGE.CADENCE`) : un villageois mange une fois par jour, à midi s'il
travaille (`repasDuMidi`, sa nuit ne le fait pas remanger), la nuit sinon :

- **pas mangé à sa faim : il se repose l'après-midi, et −1 le lendemain matin** (la faim l'emporte, même s'il a eu
  un plat) ;
- **à sa faim, d'ingrédients de base : l'après-midi comme le matin** ;
- **un plat** (un objet `plat`, le pain compris, ou un plat à effet ; un repas mêlé compte) : **+1** l'après-midi ;
  **+2** une fois le restaurant communautaire bâti (le joueur aussi, § 3.2).

Un artisan mange la nuit : son repas règle ses lots du lendemain (`cadenceDuRepas` : −1, +1, +2). Seul un villageois
sans lit se repose toute la journée. Sa fiche dit sa cadence.

### 8.4 L'amitié, les liens, les traits

- **L'amitié avec le joueur** (`js/engine/amitie.js`, `js/engine/villageois-amitie.js`, `data/amitie.json`) : une jauge
  lue en paliers (inconnu, poli, cordial, proche, intime). Elle monte à la première conversation du jour et avec un
  cadeau par jour (selon ses goûts : adoré, aimé, neutre, détesté). **Elle ne baisse jamais** avec l'absence. Le
  villageois fait des demandes, invite à un repas, se confie, se souvient de la chronique.
- **S'asseoir** (`js/engine/sieges.js`, `js/carte/ferme/sieges.js`) : sur tout ce qui est fait pour (chaises, tabourets,
  fauteuil, bancs, canapés, tables vendues avec leurs sièges ; data/recipes.json `siege` : combien de places), dehors,
  dedans et à l'étage. Un appui : le personnage va à la place libre la plus proche du doigt et y reste jusqu'au prochain
  appui ailleurs. Assis, il regarde où regarde le siège : tourné vers nous ou de profil, il est dessiné devant ; de dos, il
  est derrière le dossier, sa tête et ses épaules dépassent. Un banc du commerce tient deux personnes, un canapé deux ou trois, côte à côte. Les villageois passent
  la soirée assis chez eux s'il y a une place (le canapé d'abord, les chaises de la table en dernier), sinon debout.
- **La boîte aux lettres d'une maison du village** (`js/ui/foyer-village.js`, `js/engine/foyer-village.js`) : un appui
  dessus, ou « 📬 Sa maison » sur la fiche d'un villageois, ouvre son foyer (« Maison de Gaston », « Chez Gaston et
  Adèle », ou le nom choisi) : les portraits de ceux qui y vivent (un appui : la fiche), les lits libres, leur courrier
  (un présent, une demande), vivre ensemble ou avoir un enfant pour un couple, nommer la maison, inviter tout le foyer à un repas. Personne : ce qui manque.
- **Créer un évènement** (`js/ui/invitations.js`, un jour du calendrier) : un tableau de liège, quoi (un repas, la fête
  du village), quand, avec qui (4 au plus), et la phrase qui dit ce qui va se passer ou ce qui manque.
- **Sa bulle, quand on le touche** (`js/carte/ferme/villageois.js` villageoisParle ; la refonte des bulles, lot A :
  moins de texte, des icônes) : son prénom, une tête pour son humeur (😄 🙂 😔 🍽️ ; aucune pour un réservé, 💤
  endormi) et l'icône de son métier ; **une seule phrase** (ce qu'il fait, sinon le salut de l'heure) ; l'amitié en
  **quatre cœurs**, un par palier passé (le nom du palier au survol), et ce que la conversation a donné (+2) ; deux
  boutons en icônes, 🎁 offrir et 📋 sa fiche. Le salut, la phrase d'humeur et le palier restent dits en entier aux
  lecteurs d'écran.
- **Ses bulles d'ambiance et de besoin** (lot B : `js/carte/ferme/villageois-social.js` villageoisDit,
  `VILLAGE.SOCIAL.SUJETS` et `BESOIN`, `js/engine/taches.js` besoinsDesVillageois) : ce qu'ils se disent en passant
  ne s'écrit plus, une **icône** le résume — 💬 et le sujet de l'échange (🍲 le repas, 🌧️ la pluie, 🤝 deux
  proches…), 🛒 et l'objet qu'il achète, 🚪 quand il frappe ; le toucher à ce moment-là lit la réplique. Quand
  il est bloqué, une **bulle de besoin** orange reste au-dessus de lui : « ! » et ce qui manque (l'outil de sa
  tâche, 💰 sa paie d'hier, 🏗️ un poste à bâtir, 🍞 la faim) ; le toucher dit la phrase (« Il me faut une
  hache. »), elle s'efface quand le besoin est comblé. La phrase de son arrivée reste écrite.
- **Ses réactions** (lot C : `js/ui/amitie.js`, `js/ui/demandes.js`, FarmStage.villageoisDit et son `emo`) : un cadeau
  reçu, sa bulle n'est que des icônes — sa tête (🥰 adore, 😊 aime, 🙂 neutre, 🤢 déteste), l'objet et les cœurs
  qu'il a comptés (trois, deux, un, aucun) ; un goût qu'il te confie, ❤️ (👍, 👎) et l'objet, noté sur sa fiche ; une
  demande rendue, 😊 et ce qu'il te donne en retour. La phrase reste dite aux lecteurs d'écran, et le toucher à ce
  moment-là la lit.
- **Sa fiche** (`js/ui/villageois.js` ouvrirFicheVillageois ; la refonte de la fiche, lot A) : un en-tête en icônes
  — son portrait, son prénom, la tête de son humeur et sa barre de bonheur, l'amitié en quatre cœurs comme dans sa
  bulle, l'icône de ce qu'il fait — et un ℹ️ pour sa maison (à nommer, ✏️) et son arrivée. Dessous, une grille de
  titres et de valeurs (caractère, amitié, goûts, liens, tâche, outil, statut, bourse) : chaque valeur a son titre
  (un test le garde), et les mots s'accordent à son genre (employée, ce qu'elle produit).
  Le lot B met le travail et l'argent en icônes : sa tâche, une jauge de ses actions du jour et ce qu'elles ont produit
  en pastilles ; ses outils en cases (le sien, − pour le reprendre ; les tiens qu'il n'a pas, en pâle, + pour le lui
  donner) ; son statut en une pastille (🤝 employé · 30 %, 🏷️ à son compte) ; son commerce, un lien vers sa fenêtre ;
  sa bourse, ses pièces, sa part qui attend le bac (🧺), ses derniers achats (🛒), sa commande (⛴️). Les phrases sont
  au survol et aux lecteurs d'écran.
  Le lot C fait de même pour l'amitié et la journée : la jauge et ses points (le palier suivant au survol), 🤝 sans
  bouder ; ses goûts en pastilles (❤️ 👍 👎 et les objets ; « ? » tant qu'on n'en connaît aucun) ; le présent qu'il
  garde (🎁 3 🪵), sa demande (📋 4 🪨 · 0/4) ; deux gestes, 🎁 Offrir et 🍽️ Inviter ; ses liens, un portrait, le
  prénom et l'icône du lien (aucune ligne tant qu'il ne connaît personne) ; sa journée dans l'en-tête (😴 au repos,
  🍽️ −2 ou 🍲 +1 selon son repas, 🍽️ 😴 sans repas à midi).
- **Les liens entre villageois** (`js/engine/liens.js`, `VILLAGE.LIENS`) : une affinité qui monte chaque nuit de ce
  qu'ils vivent ensemble (voisins, même table, même poste, fêtes, entraide), lue en paliers (connaissance, camarade,
  ami, proche). Des amis se rendent visite le soir, s'entraident.
- **Les couples et les enfants** (`js/engine/liens.js`, `VILLAGE.LIENS` `COUPLE` et `ENFANT`) :
  - **un couple se forme de lui-même** : chaque nuit, deux « proches » libres s'aiment avec une chance de `CHANCE` (35 %) ;
    jamais deux parents, jamais un enfant. Vers la vingtième nuit pour les premiers. Le joueur l'apprend au réveil
    (💕), la chronique le note. Ils se cherchent pour leurs sorties, ont leurs mots et leurs cœurs quand ils se croisent,
    et sont plus heureux (+9). Personne ne se sépare ;
  - **un foyer** : le joueur leur propose de « vivre ensemble » (leur fiche, leur boîte aux lettres, la fenêtre des liens)
    dans une maison à deux lits d'adulte où personne d'autre n'habite ;
  - **un enfant** : si leur maison a un lit d'enfant libre, le joueur le leur propose ; il **naît chez eux** `ATTENTE` (3)
    nuits plus tard, tient de ses parents (la peau, les yeux, les cheveux), dort dans son lit `BEBE` (4) jours, puis joue
    sur la place. `MAX` (2) enfants par foyer, un lit chacun. Il ne travaille pas, mange comme un enfant, et ne compte pas
    dans la place du village ;
  - en ligne, ces deux gestes sont au propriétaire de l'île. Un foyer d'avant les couples en est un.
- **Les traits** (`js/engine/traits.js`, `TRAITS`) : 2 ou 3 par villageois, jamais opposés, sans mimiques (D6). Ils
  décalent l'horaire, colorent la parole, font aimer ou bouder un poste, accordent des affinités. Ils se **découvrent**
  en le voyant faire ou en l'entendant parler ; ce qu'on en sait est commun à tous les joueurs (D18).

---

### 8.5 Les jeux du salon

Quatre meubles du salon deviennent des jeux, chacun dans une fenêtre à sa matière (comme les fenêtres des blocs) :
**les échecs**, **le billard**, **la guitare** et **le piano**. **Ils ne rapportent rien d'autre que des
points** (les mini-jeux de la boîte de jeux, § 8.6, rapportent en plus quelques pièces, plafonnées par jour) : un classement par jeu (échecs, billard), que montre **l'ardoise des scores** (son podium, puis la
liste), où figurent le joueur, les villageois et, en ligne, les autres joueurs.

- **Les échecs** (`js/engine/echecs.js`, `js/engine/jeux.js`, `js/ui/echecs.js`, `data/jeux.json`) : un appui sur
  une table d'échecs posée ouvre **le coffret ouvert** (`assets/ui/echecs_*.png`, `scripts/ui/fenetres.py`) : le
  couvercle levé, doublé de velours, range dans ses alvéoles les pièces prises ; l'échiquier de marqueterie d'érable
  et de wengé est dans le coffret d'acajou, les pièces d'ivoire et d'ébène vues de haut à 45°. On choisit son
  adversaire parmi les villageois (ses étoiles, ses points) ; le joueur a les blancs. **Toutes les règles** : le
  roque, la prise en passant, la promotion (au choix), l'échec et mat, le pat, la nulle par les cinquante coups, la
  triple répétition ou le manque de matériel. Une partie se garde (on la reprend en rouvrant le coffret) ; on peut
  l'abandonner (elle compte perdue).
- **Le billard** (`js/engine/billard.js`, `js/ui/billard.js`) : un appui sur un billard posé ouvre **le billard du
  café** (`assets/ui/billard_*.png`) : l'ardoise du score à la craie (les billes empochées de chacun, ses billes et
  celles de l'autre), la table vue de haut, son tapis bleu plus clair sous la lampe, les bandes de noyer et leurs
  mouches de nacre. On joue au **8** contre un villageois ; le joueur casse. Pour jouer : toucher le tapis là où viser
  (la ligne de visée et la bille fantôme s'y dessinent, et où part la bille touchée), **tirer en arrière** (la queue
  recule : la force), lâcher ; un glissement de côté affine la visée. **La physique** : un frottement constant, des
  chocs élastiques entre billes, des bandes qui rendent une part de la vitesse, six poches dont la bande s'ouvre
  près d'elles. **Les règles du 8** (sans annoncer la poche) : la table reste ouverte à la casse ; la première bille
  empochée ensuite donne son groupe (pleines ou rayées) ; on rejoue tant qu'on empoche une bille de son groupe ; une
  faute (la blanche tombée, aucune bille touchée, la mauvaise bille touchée d'abord, ni bande ni bille empochée après
  le contact) donne la blanche en main à l'adversaire, qui la pose où il veut ; la noire empochée après avoir fini son
  groupe gagne, trop tôt ou sur une faute elle perd, à la casse elle est remise sur son point. Le villageois vise un
  moment (on voit sa queue et sa visée), puis tire : il cherche, pour chaque bille de son groupe et chaque poche, la
  visée de la bille fantôme au chemin libre, en essaie quelques-unes à la physique, puis sa main tremble selon ses
  étoiles (`JEUX.BILLARD.ADVERSAIRE`).
- **La guitare et le piano** (`js/engine/musique.js`, `js/ui/musique.js`, `JEUX.MUSIQUE`) : un appui sur une
  guitare posée ouvre **la caisse** (la table d'épicéa, la rosace, six cordes : Do, Ré, Mi, Fa, Sol, La ; on pince une
  corde en la touchant ou du bouton de sa couleur sur le pickguard d'écaille) ; sur le piano droit, **le piano
  mécanique** (le rouleau de papier perforé entre deux cylindres de laiton, deux bougeoirs, un clavier de deux octaves,
  du Do4 au Do6, touches noires comprises ; en jeu libre, chaque note jouée perce sa fente qui monte sur le rouleau).
  **Le jeu libre** ou **les morceaux** (des airs du domaine public : Au clair de la lune, Ah ! vous dirai-je, maman,
  Frère Jacques, l'hymne à la joie ; au piano aussi la Gymnopédie et la Lettre à Élise) : après un décompte, les notes
  descendent (des pastilles sur les cordes, des fentes sur le rouleau) vers la ligne de frappe ; une note jouée à
  temps est parfaite ou bonne, sinon ratée ; les points montent avec la série. Au bout, la réussite et ses étoiles ;
  le meilleur score de chaque morceau est gardé. **La musique n'a pas de classement.** Le son est fait sur place (une
  corde pincée, des harmoniques de piano), et la musique de fond se tait pendant qu'on joue.
- **Le niveau d'un villageois** (de 1 à 4 étoiles, par jeu) : une base, un écart tiré de la graine de la partie,
  ses traits (aux échecs, soigneux, réservé, curieux jouent mieux, rêveur et bavard moins bien ; au billard, le
  taquin, le bavard, le couche-tard), et l'entraînement (chaque partie jouée le monte un peu). Aux échecs, ses
  étoiles règlent la profondeur de sa réflexion et la part de coups moins bons qu'il joue (`JEUX.ECHECS.ADVERSAIRE`) ;
  au billard, la justesse de sa visée et de sa force, et le nombre de visées qu'il essaie.
- **Les points** (à la manière d'un classement Elo, `JEUX.CLASSEMENT`) : chacun part de 1000 ; une partie déplace
  les points des deux joueurs selon le résultat et l'écart de leurs points (battre un mieux classé rapporte plus).
- **Les villageois jouent entre eux** (`partiesDuSoir`, `JEUX.SOIREE`) : chaque nuit, pour chaque jeu dont le meuble
  est posé (une table d'échecs, un billard), quelques paires de villageois (adultes, une partie chacun au plus) ont
  joué dans la journée. Le plus fort gagne plus souvent : sa chance vient de l'écart de leurs niveaux ; aux échecs,
  une partie sur huit environ finit nulle. Leurs points bougent comme ceux du joueur, et l'entraînement monte : un
  village qui joue progresse.
- **L'ardoise des scores** (`js/ui/ardoise.js`, `ardoise`, `assets/ui/ardoise_*.png`) : un appui sur l'ardoise
  accrochée au mur ouvre **l'ardoise** (la maquette A2) : deux étiquettes de bois, Échecs et Billard ; les trois
  premiers sur un podium tracé à la craie de couleur, leur médaille (or, argent, bronze) pendue à son ruban ; les
  suivants en dessous, chacun avec son signe (la maison d'un villageois, le globe d'un joueur en ligne) ; au pied, le
  rang du joueur et ses points de la semaine (depuis le lundi), et la dernière partie jouée au village.
- **En ligne** (`worker/src/scores.mjs`, `POST /compte/scores`) : connecté au jeu en ligne, la page publie les points
  du joueur aux jeux où il a joué, à l'ouverture de l'ardoise, et reçoit les dix meilleurs joueurs en ligne de chaque
  jeu (leur prénom, celui du profil des amis, jamais leur adresse ; un compte muet depuis 60 jours n'est plus montré).
  Seuls les points sont partagés.
- Les appuis de l'échiquier, du billard, des instruments et de l'ardoise sont des gestes de jeu (`data-jeu`), pas des actions de l'interface : ils ne passent
  pas par le registre des actions ni par le rapport quotidien.

### 8.6 Les mini-jeux de la boîte de jeux

**La boîte de jeux** (`meuble_boite_jeux`, `scripts/batiments/boite_jeux.py`) : un coffret de noyer, son couvercle
doublé de feutre levé, dedans les cartes du Mémo, des pièces de puzzle et un dé. Elle se fabrique à l'Atelier
(6 planches, 4 fibres, 1 lingot de cuivre), se pose dans une pièce close (le salon, le café…) ; un appui
sur elle ouvre **sa fenêtre** (`js/ui/minijeux.js`, dans le coffret de bois des échecs) : le jeu, son niveau, et
**seul** ou **à plusieurs** : **le Mémo du village** et **le Défi puzzle**. Le troisième, **la Pêche au trésor**, se
joue au port (un bouton de sa fenêtre ouvre la sienne, `STAGE_WINDOWS.peche`), à part du lancer de ligne de la carte,
qui ne change pas.

- **Le Mémo du village** (`js/engine/minijeux/memo.js`, `MINIJEUX.MEMO`) : des cartes face cachée, chacune un dessin du
  village (des bêtes, des fleurs, des fruits, du miel, de la laine, un croissant…), deux fois chacun : 12, 20, 30 ou
  40 cartes (facile, normal, difficile, expert). À son tour, on en retourne deux : la même, la paire est à soi et on
  rejoue ; deux différentes restent visibles un instant (`CACHE_MS`), puis se retournent, et le tour passe. Une paire
  vaut `POINTS`, et `SERIE` de plus par paire d'affilée (dès la deuxième). Le chronomètre et les coups sont affichés.
- **Le Défi puzzle** (`js/engine/minijeux/puzzle.js`, `MINIJEUX.PUZZLE`) : une vue du village (la place du
  kiosque, le moulin, les ruches, le port et son phare…, `IMAGES` : prises dans une partie, à midi, par
  `scripts/ui/puzzles-captures.mjs`, réunies par `scripts/ui/puzzles.py` dans `assets/puzzles.webp`) découpée en
  3 × 3, 4 × 4, 5 × 5 ou 6 × 6 pièces mélangées (aucune à sa place). On touche une pièce, puis celle
  avec qui l'échanger ; **une pièce à sa place y reste**. Une pièce mise à sa
  place vaut `POINTS` à qui l'y a mise (une fois). La vue entière est montrée en petit. **On joue tous en même temps**
  (pas chacun son tour) : **ensemble**, sur un même puzzle, avant la fin du temps (`TEMPS`) ; **en course** (« chacun
  pour soi »), chacun le sien, le même mélange : le premier qui finit gagne (`BONUS` en plus) ; le temps écoulé, le
  plus de points gagne (s'il en a). La pièce prise reste dans la page : le monde ne reçoit que l'échange.
- **La Pêche au trésor** (`js/engine/minijeux/peche.js`, `MINIJEUX.PECHE`) : **un duel à deux contre la montre**
  (`JOUEURS`, `TEMPS` : 1 min 30 à 3 min selon le niveau) ; à la fin du temps, **les plus belles prises gagnent** (le
  plus de points). Des coins d'eau (`PLACES` : 3 à 6), chacun une zone (le bord, le large, le fond : `ZONES`, leurs
  poids) où dorment des prises cachées (`PAR_PLACE`) et, au large ou au fond, des coffres (`TRESORS`). On touche un
  coin pour y lancer sa ligne ; le bouchon plonge au bout d'un moment (`ATTENTE_MS`) : on **ferre** à temps
  (`FENETRE_MS`, plus courte aux niveaux durs ; trop tôt, le poisson fuit) ; puis **le combat** : un curseur va et
  vient sur une jauge, on **tire** quand il est dans la zone verte ; assez de bons coups (`TIRAGES`, selon le rang :
  babiole, commun, rare, légendaire, trésor) remontent la prise, `ECHAPPE` ratés ou `COMBAT_MS` la laissent filer
  (elle retourne dans son coin). Chacun sa ligne, dans les mêmes coins, en même temps. Les prises (`PRISES`) : les
  neuf poissons de la canne, des babioles (seau rouillé, coquillage), des objets anciens (message en bouteille, urne,
  boussole, carte), des perles, du corail, la gemme de lune et le coffre au trésor ; chacune vaut ses points. Seul,
  c'est l'entraînement (`OBJECTIF` points au bout du temps ; partir, c'est rentrer : la pêche compte). **Le codex**
  garde chaque prise remontée (son nombre) ; une prise inconnue y est un « ? » de son rang. Les pièces : les
  `PARTIES_JOUR` premières pêches du jour seulement (puis des points et le codex). Le combat se joue à l'heure du
  monde : un geste porte l'heure que voyait la page (`vu`), qui compte si elle n'a pas plus de `TOLERANCE_MS` de
  retard (le trajet sur le réseau) ; la vue ne dit jamais ce qui dort dans un coin, ni ce qu'on a au bout de la ligne
  (son rang seulement).
- **Les modes** : **seul** ; **chacun pour soi** (2 à 4 joueurs ; à la pêche, à deux, au Mémo chacun son tour, le plus de points gagne) ;
  **ensemble** (2 à 4, au Mémo chacun son tour, toutes les paires avant la fin du temps, `TEMPS_COOP`, que tous
  gagnent ou perdent). À plusieurs, au Mémo, un tour qui dure plus de `TOUR_MS` passe au suivant (un joueur parti, ou qui ne joue plus) ;
  celui qui quitte ne joue plus et ne gagne rien ; chacun pour soi, le dernier resté gagne. Une partie ouverte qu'on
  ne lance pas ferme au bout d'`ATTENTE_MS` ; l'hôte qui part avant de la lancer la ferme.
- **À plusieurs, c'est sur l'île en ligne** (§ 11), entre ses membres : l'un ouvre une partie, les autres la voient
  dans leur boîte de jeux et la rejoignent, l'hôte la lance. **Le monde tient la partie** (`worker/src/monde.mjs`, la
  table `minijeux`) : la donne (les cartes cachées du Mémo ne quittent jamais le monde : chacun ne reçoit que les
  cartes retournées ; les puzzles de chacun), les tours, les délais, la fin. Les gestes sont des messages
  (`{ t: 'mj', a: creer | rejoindre | lancer | jouer | quitter | tic }`) ; à chaque changement, le monde envoie la salle à tous. L'heure qui passe (deux
  cartes qui se retournent, un tour trop long, le temps écoulé) se voit au message suivant, ou au « tic » qu'envoie
  une page qui attend : le monde peut s'endormir au milieu d'une partie, qu'il relit de sa base. En ligne, même seul,
  on joue par le monde. Une partie à la fois : en ouvrir une autre quitte la précédente.
- **Les défis, les trophées, les classements** (`js/engine/minijeux/defis.js`, `MINIJEUX.DEFIS`, `MINIJEUX.TROPHEES`) :
  chaque jour un **défi du jour** et chaque semaine (7 jours) un **défi de la semaine**, tirés à tour de rôle par le
  jour de l'île : les mêmes pour tous ses joueurs (finir un Mémo, remonter 5 prises, gagner 3 parties à plusieurs, une
  partie de chaque jeu…). Chacun y avance par ses parties finies (pas celles qu'il a quittées) ; fait, un défi rapporte
  `RECOMPENSE` pièces (8 le jour, 25 la semaine), une fois, en plus du plafond du jour. **Les trophées** (12) se gagnent
  une fois pour toutes (première partie, un Mémo en expert, un puzzle 6 × 6, le codex complet, 10 victoires…) et ne
  rapportent rien. **Les classements** : entre les joueurs de l'île, les points marqués, les victoires à plusieurs, les
  trophées (hors ligne, on y est seul). Tout se joue avec les gains, dans la commande `minijeu.fin` : en ligne, par le
  monde seul. L'accueil de la boîte de jeux et du port montre les deux défis et où on en est, les trophées et les
  classements ; la fin d'une partie dit les défis faits et les trophées gagnés.
- **Ce qu'ils rapportent** (`js/engine/minijeux/gains.js`, la commande `minijeu.fin`, `MINIJEUX.GAINS`) : des points
  (le score de la partie) et **quelques pièces**, selon le niveau et l'issue (« fini » : menée au bout seul, gagnée
  chacun pour soi, réussie ensemble ; « joue » : jouée sans gagner) ; **au plus `PLAFOND_JOUR` pièces par jour et par
  joueur**, tous les mini-jeux ensemble. **La meilleure partie** (le moins de coups, puis le plus court ; à la pêche, le plus de points) se garde par
  jeu et par niveau, seul. En ligne, seul le monde joue `minijeu.fin` (une page ne peut pas l'envoyer :
  `COMMANDES_MONDE`) : les points et les pièces ne viennent jamais de la page d'un joueur ; les pièces vont à la
  bourse commune de l'île, comme le reste.
- Les appuis de la boîte de jeux sont des gestes de jeu (`data-jeu`), comme ceux des jeux du salon.

## 9. L'économie et le port

### 9.1 Trois bourses

Le code : `js/engine/ile/economie.js` ; les réglages : `ILE.ECONOMIE`.

- **La bourse du joueur** (`state.pieces`) : il gagne en vendant (au port, aux villageois), dépense en achetant aux
  villageois, en payant ses employés, en faisant des dons (E1).
- **La bourse du village** (`state.economie.bourse`) : à personne ; elle reçoit la taxe et les dons, paie les niveaux
  de la place et les projets. Le joueur ne peut pas y puiser (E2).
- **La bourse de chaque villageois** (`v.bourse`) : son salaire ou son commerce, ses achats (E3).
- **Aucune bourse ne descend sous zéro** : pas de dette.

### 9.2 La taxe et les dons

- **La taxe** (E7 à E9) : chaque revenu (une vente au port, à un villageois ou au joueur, un salaire) est taxé au profit
  du village, une fois par nuit, sur le total du jour : ⌈total × taux⌉. Le taux part à **5 %** (`TAUX`), réglable de 0
  à 30 % (E10) au tableau en liège de la mairie. Un don, une pièce trouvée, un remboursement ne sont pas des revenus.
- **Les dons** (E16) : le joueur verse des pièces à la bourse du village (10, 50, 100, 500 : `DONS`), au panneau du
  village ou à la mairie. Un don n'est pas taxé et ne se reprend pas.

### 9.3 Employé ou à son compte

- **Employé** (E11) : il travaille à son poste pour le joueur, ce qu'il produit va au coffre du joueur ; **le joueur
  le paie chaque jour travaillé** : `SALAIRE` (30) % de ce qu'il a rapporté ce jour-là (la valeur de son produit au
  prix de l'île, moins ce qu'il a pris au coffre), arrondi au-dessus, payé la nuit. Sans de quoi payer : il n'est pas
  payé et ne travaille pas le lendemain (pas de dette), il reprend dès que le joueur peut payer.
- **À son compte** (E12) : tout son produit va dans sa réserve ; il le vend au joueur, aux villageois, puis exporte
  le reste au port. Quand le coffre commun est posé, chaque nuit après ses ventes il y **dépose son surplus** à son nom
  (F23 lot D) : il garde `VILLAGE.BOURSE.COMMUN.GARDE_COMPTE` (4) de chaque aliment pour lui, le reste part au coffre
  commun, et il est payé quand le joueur ou un villageois l'achète. C'est aussi la forme des **commerces d'artisans** (§ 9.5).
- **Le coffre commun** (E13, F23, `js/engine/bourse.js`) : le marché de l'île, qui remplace l'étal du joueur. Un seul,
  posé à `RANGEMENT.PORTEE` (10) cases au plus du panneau du village (Atelier : 10 planches et un lingot de fer),
  `VILLAGE.BOURSE.COMMUN.CASES` (24) cases de piles. Chaque dépôt garde son **déposant** (`state.commun.lots` :
  `{ objet: [{ par, n }] }`, le joueur ou un villageois). Les villageois y achètent ce qu'ils aiment et ce dont ils ont
  besoin (`VILLAGE.BOURSE.BESOINS` : vêtements, meubles, qu'ils posent chez eux, un lit pour qui dort sur une paillasse, F23), de leur bourse, jamais ce qu'ils y ont mis eux-mêmes ; le
  prix (celui de l'île) **va au déposant** (un revenu, taxé la nuit). Le joueur y dépose ce qui se vend, reprend ses
  dépôts sans rien payer et achète ceux des villageois. Une partie qui avait un étal le retrouve en coffre commun, ses
  objets en dépôts du joueur.

### 9.4 Le port

Le code : `js/engine/ile/port-ile.js`, `js/engine/port.js`, `js/engine/bac.js` ; les réglages : `PORT`
(`data/village.json`), `ILE.VILLAGE.PORT`.

- **Le port se bâtit** : le bloc du port se pose sur une case de la rive ; il devient un **ponton** de 2 × 8 cases vers
  la mer et une **halle** de 3 × 3 cases sur la terre, le comptoir au milieu. Un seul par île.
- **Il n'ouvre qu'une fois le village fondé**, de 6 h à 21 h (`PORT.HEURES`), à 3 cases du comptoir au plus.
- **Il achète, il ne vend rien** (E4) : on y exporte ce qu'on y a porté, sans limite (D11) ; les graines, les outils,
  les matériaux viennent de l'île. Les villageois à leur compte y exportent leur surplus (E5).
- **Le bac** passe tous les `PORT.BAC.PERIODE` (3) jours ; il emporte les caisses vendues. Il n'apporte ni import, ni
  villageois, ni **commandes** sur l'île (`bac.js` ; le comptoir ne fait que vendre, et l'objectif du jour « honorer
  les commandes du bac » est retiré).
- **Le voilier de commerce** : dès le port de niveau `PORT.BAC.QUOTIDIEN` (5), le bac est un voilier qui passe **chaque
  jour** (`bac.js` periode). Il arrive du large pendant l'heure d'avant 9 h (`BAC.VOILIER.APPROCHE`), accoste le long de
  la moitié du large du ponton, du côté de la mer libre (loin de la digue), la proue vers la terre, et s'y balance ; à
  17 h il vire de bord vers le large (`VIRAGE` h, un huitième de tour à la fois) puis s'éloigne (`LARGE` cases) jusqu'à
  disparaître ; il emporte les caisses vendues. La scène : `js/carte/ferme/voilier.js` ; le dessin : `assets/voilier.png`,
  8 vues (N, NE, E, SE, S, SO, O, NO) tirées d'une planche générée (`scripts/carte/voilier/` : le gabarit, la consigne,
  la découpe). Il amène aussi les touristes (ci-dessous).
- **La commande de la semaine** (`js/engine/commande-voilier.js`, réglages `PORT.HEBDO`) : avec le voilier quotidien,
  chaque lundi à son arrivée (9 h ; la première fois, à son premier passage), il apporte une commande : `SORTES` (3 à
  5) objets différents que le joueur sait produire (ses cultures récoltées, ses plats, ses bêtes : `savoirProduire`, et
  `BASE` : bois, pierre, planche, fibre), d'une valeur au prix de l'île qui va de `VALEUR[0]` (100) au niveau 1 à
  `VALEUR[1]` (600) au dernier niveau (± `ECART` % par objet, `QUANTITE` au plus de chacun). Tirée de la graine de la
  partie et du numéro de la semaine (le jour 1 est un lundi). Une **caisse de dépôt** est posée sur l'avant-dernière
  travée du ponton, du côté opposé à la halle (elle ferme sa case à la marche ; le voilier accoste de son côté quand la
  mer le permet) ; un appui l'ouvre : le **parchemin** (`js/ui/commande-voilier.js`, le cadre `scripts/ui/parchemin.py`)
  montre, presque sans texte, les icônes de ce que demande le voilier, chacune **grisée** tant que la caisse ne l'a pas
  en entier, et sous chacune le nombre qui manque. On y dépose depuis son sac, à toute heure (la commande
  `port.hebdo`) : un appui sur l'icône en dépose un, un appui sur le nombre autant que le sac en a. Complète, elle est payée **`PAIEMENT`
  (2) fois le prix de l'île**, à la bourse du joueur, plus **1 XP par pièce et `XP` (100)** ; la caisse montre alors un
  ruban vert. Pas finie au lundi suivant, elle est **manquée** : ce qui est dans la caisse revient au joueur (son sac,
  le reste aux coffres), et le voilier en apporte une autre. Le bilan (`port.bilanHebdo` : honorées, manquées)
  n'est qu'un compte : les commandes ne font ni monter ni baisser la réputation de l'île (§ 10.4).
- **Les touristes** (`js/engine/touristes.js`, réglages `PORT.TOURISTES` ; la scène `js/carte/ferme/touristes.js`) : avec
  le voilier quotidien, il amène des touristes. Leur nombre suit la **réputation de l'île** (`reputationIle`, de 0 à
  100 : la moyenne, sur les vocations, de leur score rapporté à leur dernier palier, § 10.4) :

  | Réputation | Touristes par jour | Budget de chacun (pièces) |
  |---|---|---|
  | 0 à 19 | un jour sur deux | 15 à 25 |
  | 20 à 39 | 1 | 20 à 35 |
  | 40 à 59 | 2 | 25 à 45 |
  | 60 à 79 | 3 | 30 à 55 |
  | 80 à 94 | 4 | 35 à 65 |
  | 95 à 100 | 5 | 40 à 80 |

  Le samedi et le dimanche, `WEEKEND` (1) de plus. Leur journée est tirée de la graine de la partie et du jour : chacun
  descend du voilier au bout du ponton (à partir de 9 h 15, `ECART` h entre deux), flâne sur la place du village (sans
  place, devant la halle du port), visite **1 à 3 commerces** ouverts (`VISITE` h chacun, devant le comptoir), flâne
  encore, et remonte à bord à 16 h (avant le départ de 17 h). À mi-visite, il achète **une pièce** de ce qui est en
  vente au comptoir (l'étal comme le stock, une pièce teinte comprise), tirée parmi ce que son budget peut encore payer :
  rien s'il n'y a rien à sa portée. Les pièces vont à la bourse de l'artisan, et sont **taxées la nuit** comme ses
  autres revenus (§ 9.2) ; le journal du commerce les compte (« 🧳 Ventes aux touristes », dans ses comptes). Le moteur
  fait l'achat à l'heure ; la nuit, celui qu'on n'a pas vu. On les reconnaît à leur **chapeau** (de paille ou une
  casquette) ; un appui sur l'un d'eux : son prénom et une phrase (`PAROLES`).
- **Développer le port** est un projet du village (§ 9.6) : à chaque niveau, le port change de dessin (le plan de
  chaque niveau : `PLANS_PORT` dans `port-ile.js`) :
  1. la halle ouverte et le ponton de bois ;
  2. une **pièce close** en rondins (les murs et la porte du mur en bois), le comptoir dedans, un plancher, un toit de
     tuiles qui s'efface quand on y entre ; devant, le panneau, deux lanternes et le mât ;
  3. une pièce plus grande, et le **ponton de pierre** (la chape et la face du mur en pierre) ;
  4. en plus, la **cabane du pêcheur** (4 × 3, sa porte ouverte : on y entre, son toit s'efface) et son séchoir à filets ;
  5. en plus, une **digue** de rochers et un **phare** sur la mer (ils ne se dessinent que sur la mer).
  Le soir, les lanternes et le phare éclairent ; un faisceau tourne au sommet du phare (un tour en 7 s ; la lanterne
  éclate quand il passe vers nous ; immobile et sans faisceau avec « animations réduites »). Une écume blanche frange le ponton, les
  rochers de la digue et la base du phare : elle gonfle et se retire (fixe avec « animations réduites »). Un niveau prend sa place sur la **terre** : il dégage lui-même les arbres, les rochers et
  les plantes qui y poussent ; seul ce que le joueur y a construit, posé ou cultivé (un bloc, un sol, une parcelle) le
  gêne. Chaque élément suit la forme de la rive : la pièce va du côté de la halle ou de l'autre côté du ponton, au plus
  près de son pied, décalée le long de la rive ou vers la terre s'il le faut, un passage libre de sa porte au ponton ;
  la cabane où elle tient, au plus près de sa place, à deux cases de la pièce, son séchoir du côté de la cabane le
  plus loin de l'entrée (jamais collé au panneau, au mât ni aux lanternes) ; le panneau et les lanternes là où c'est
  de la terre (sinon sans eux) ; le mât à deux cases d'un coin de devant de la pièce (son toit ne le cache pas), son
  fanion qui ondule, tourné vers le large de la pièce ; la digue et le phare du côté où la mer est la plus large, la
  digue prolongée de rochers jusqu'à toucher la plage. La nature est aussi dégagée une case autour de la pièce, de la
  cabane et du mât. Sans place pour la pièce ou la cabane, le
  projet est refusé et dit quoi dégager, et le port se dessine au plus haut niveau qui tient. Les contrats d'export d'avant sont retirés (E6).

### 9.5 Les commerces d'artisans

Le code : `js/engine/artisans.js` ; les réglages : `ARTISANS`, `VILLAGE.PRIX` (`data/village.json`).

- **Six commerces** : la forge, la mercerie, la scierie, la boulangerie, la fromagerie, l'épicerie (F18). Artisanaux
  (D5) : un local (une pièce close avec l'établi, le comptoir, l'enseigne), un artisan, peu de pièces par jour, pas
  d'électricité.
- **L'épicerie** (F18) : l'envie vient de la cueillette. Son étal a toujours le sucre et les épices
  (`ARTISANS.COMMERCES.epicerie.TOUJOURS`), de lui-même, au prix de l'île (2 et 3 pièces) : ni lot, ni stock, ni bac ;
  le bac ne les importe plus (avant l'épicerie, il n'y a que le miel). L'épicier prépare l'huile (3 graines de
  tournesol), le bocal de légumes (4 de la sorte que le coffre commun a le plus, sans eau : `auChoix`) et la
  crème de marrons (4 châtaignes et le sucre de son étal), en achetant les matières au coffre commun ; ses recettes rendent
  comme celles du joueur. Un artisan qui a besoin de ce qu'un étal a toujours (le sucre, les épices du boulanger)
  l'achète à cet étal, pas au coffre commun ; les villageois y achètent un bocal ou une crème pour leurs repas. Chaque vente est
  taxée.
- **Le comptoir d'un local** (`localDuComptoir`) : un comptoir dans la pièce d'un local n'ouvre que **la fenêtre de
  son commerce** ; un local sans artisan, même complet, montre sa fiche à lui (ce qui manque, les villageois qui ont
  l'envie de l'ouvrir), jamais le dernier commerce vu ni le restaurant. Un comptoir hors des locaux : le restaurant.
- **Qui l'ouvre** (D15) : un villageois assez ami du joueur, qui en manifeste l'envie ; le joueur le décide. Le nombre
  de commerces est plafonné par le nombre de villageois et le niveau du port (`ARTISANS.PLAFOND`).
- L'artisan achète ses matières **au coffre commun** (F23 lot B, `bourse.js` `prendreAuCommun`) : ce qu'il y a déposé
  lui-même d'abord, gratuit, puis le reste au prix de l'île, de sa bourse (la caisse du commerce) ; les pièces vont à
  chaque déposant (le joueur, un villageois). Il fabrique (`VILLAGE.PRIX.ARTISANS` : fil, tissu, vêtements, meubles,
  pain, fromages…), vend au joueur, aux villageois, exporte le reste ; chaque vente est taxée. L'ouverture donne une
  fête.
- **Sa réserve** : l'artisan qui tient la caisse garde `ARTISANS.RESERVE` (40) pièces de sa bourse pour ses matières ;
  ses achats à lui (le coffre commun, les comptoirs, le bac, son coffre) n'y touchent pas (`bourse.js bourseLibre`).
- **Une commande payée d'avance** (ou à façon) : le paiement du joueur est **mis de côté sur la commande**, pas dans
  la bourse de l'artisan ; il paie d'abord les matières du lot, et le reste lui revient quand la pièce est faite. Pas
  faite en `ARTISANS.COMMANDE_JOURS` (7) jours, elle est **rendue au joueur** la nuit, avec un avis
  (`artisans.js rembourserCommandes`).
- **Le coffre du commerce** : un coffre posé à `RANGEMENT.PORTEE` (10) cases de son établi ou de son comptoir. À façon,
  le joueur y dépose la matière (sans coffre, ni matière, la commande à façon est refusée) et paie `FACON` % du prix ; le
  lot l'y prend (le joueur l'a reprise : la commande attend). Payée d'avance, l'artisan achète la matière au coffre
  commun comme pour lui.
- **Sa fenêtre** (`js/ui/commerce.js` ; la refonte des textes des commerces, lot A) : c'est la fiche du commerce, pas
  celle de l'artisan (son nom, sa bourse : sa fiche). **Un seul commerce à la fois** : celui dont on a touché le
  comptoir (ou le lien, depuis la mairie, le tableau, la fiche d'un villageois), son nom en titre, dans la matière de
  son métier (voir « les fenêtres des lieux ») ; pas d'onglets vers les autres commerces. Dans la première carte
  (⏳ Aujourd'hui), la **jauge du lot en cours**, comme la cuisine et le
  four : « Lot 1 / 3 », ce qu'il lui reste (« encore 80 s », « reprend à 13 h », « commence à 8 h »), les lots se
  faisant à parts égales sur les heures de travail de l'artisan (`taches.js` avanceeDuLot). En volets, en haut à
  droite : 📊 **les comptes du commerce** (aujourd'hui et les 7 jours d'avant : ce que l'artisan a dépensé pour lui — les
  matières au coffre commun, ce qu'il prend à l'étal d'un autre commerce (`payeEtal` du journal) —, ce qu'il a rapporté —
  ses ventes à toi, aux villageois, au bac, le travail à façon — et le solde ; `bilanCommerce`), ✏️ (le nom, les
  couleur de ses lettres, dans le titre de la fenêtre : rien n'est écrit sur les enseignes ni sur le panneau du
  village) et ℹ️ (depuis quand il est ouvert, l'artisanat sans machine). Ce qu'il a produit dans la
  journée ne s'affiche pas : la jauge et ce qui est en vente suffisent.
  **En vente** (lot B) : une grille comme le sac et le coffre — le dessin, combien (∞ : ce que son étal a toujours),
  le prix ; un appui achète une pièce ; une pièce teinte (un point de couleur) est pour les villageois. **Commander** :
  une ligne par pièce — sa matière en icônes, 📋 le prix payé d'avance, 🧺 le prix à façon (allumé quand la matière est
  dans le coffre du commerce) ; une pièce pas encore apprise, en grisé, 🔒 et les 💛 du palier d'amitié qui l'apprend ;
  les commandes en attente en tête (⏳ leurs dessins · 1/3), la cave du fromager en une ligne. Les explications de
  chaque carte sont dans son ℹ️.
  Les notifications (lot C) : une vente, « 🏪 Paul · 🔩 · +8 💰 (Forge du Coq) » ; les ventes d'un commerce dans la même
  heure s'ajoutent à la notification affichée (« 🏪 Paul, Léa · 2🔩 🪚 · +23 💰 ») ; une commande prête, « 📦 Commande
  prête : 4 🔩 clous · dans ton inventaire ». Sur la fiche du villageois, son envie dit ses conditions en mots courts
  (« ⛏️ 6/10 j », « 💛💛 cordial (+15) », « 🏪 un comptoir », « 🏘️ 2/4 villageois · ⚓ port niv. 2 » : le `court` de
  `conditionsCommerce`), la phrase entière au survol et aux lecteurs d'écran.
  Une notification est du texte : rien ne s'y échappe en HTML (tests/engine/notifications-texte).

### 9.6 Les projets du village

Le code : `js/engine/ile/projets.js` ; les réglages : `ILE.PROJETS`.

| Projet | Prérequis | Prix (bourse du village) | Effet |
|---|---|---|---|
| Mairie | place niveau 2 | 1 500 | le tableau en liège (le taux de la taxe), ouvre les autres projets |
| Logement (répétable) | place | 400 | une maison de plus pour un arrivant |
| Logement en pierre (répétable) | mairie | 400 | le même, en murs de pierre |
| Restaurant communautaire | mairie | 2 500 | les villageois y mangent : un plat donne +2 actions le lendemain au lieu de +1 |
| École | mairie | 3 000 | l'envie d'artisan vient deux fois plus tôt ; son tableau noir envoie un villageois se former |
| Lieu de divertissement | mairie | 2 000 | l'amitié monte moitié plus vite |
| Banque de graines | mairie | 2 000 | son grainetier garde une semence de chaque espèce, en collections ; rend une espèce perdue |
| Développer le port (répétable) | le port posé | selon son niveau | le port monte d'un niveau, jusqu'au dernier |

**La fenêtre de la place** (`js/ui/place-ile.js` ; la refonte de la place, lot A) : un en-tête en icônes — le niveau
et sa jauge, 👥 les villageois sur ce que la place accueille, ⚓ le niveau du port, 📌 la taxe, la bourse du village en
grand, « ↑ Niv. 4 · 5 000 💰 » avec la jauge de la bourse vers ce prix, les dons (🎁 10 · 50 · 100 · 500) — puis les
projets en cases : l'icône, le prix, ✅ fait (×2 pour un projet refait), 🔒 ce qui manque, ⏳ en cours (le chantier en
tête : la jauge de la bourse vers son prix, ou ce qui manque au bâtiment). Les explications sont dans les ℹ️, au survol
et aux lecteurs d'écran ; un lien « 🎉 Projets et fêtes » (L'île › Vocations : les projets de la place, les
fêtes) et, une fois la mairie bâtie, « 🏛️ La mairie ».

**La fenêtre de la mairie** (`js/ui/mairie.js` ; lot B) : un appui sur son tableau en liège l'ouvre. Tant qu'elle
n'est pas finie, elle dit ce qui lui manque et mène à la place. Finie : le nom du village, la bourse, la taxe, les
villageois ; **la taxe** (− / +, le seul levier, E10), ce qu'elle prendra cette nuit sur les revenus du jour jusqu'ici
(`taxeEstimee`) et qui la paie (revenus du jour, taxe de chacun) ; **les comptes** de la bourse du village, aujourd'hui
et les 7 jours d'avant (`comptesVillage` : taxe, dons, niveaux de la place, projets, formations, solde). Le journal de la bourse
garde 60 lignes (`ECONOMIE.JOURNAL`) ; les dons d'un même jour s'y ajoutent sur une ligne. **Les habitants** (lot C) : le bonheur
moyen, les maisons libres, une ligne par villageois (son humeur, sa tâche, 🤝 employé ou 🏷️ à son compte, ⛺ s'il attend
une maison ; un appui : sa fiche), et les chemins du 📊 tableau, des liens du village et de la chronique. **L'économie** :
le coffre commun (ses cases prises ; un appui l'ouvre), le niveau du port, une ligne par commerce ouvert (qui le tient,
ses lots par jour, ce qu'il a vendu les 7 jours d'avant ; un appui ouvre sa fenêtre, sur son onglet). Rien ne s'y
règle d'autre que la taxe : la mairie montre, les leviers restent où ils sont. Seule exception, **l'onglet
« 💭 Vocations »** (à côté de « 🏛️ Le village ») : chaque villageois qui a l'envie d'un commerce, ses conditions
(l'envie, l'amitié, le local, le nombre de commerces) et, le local bâti, **« Lui confier »** (le même geste que sur sa
fiche : `commerce.ouvrir`) ou « Le rejoindre en second » ; ceux à qui on peut le confier tout de suite d'abord.

Les meubles clés ouvrent leur bâtiment d'un appui (`BLOCS_CARTE.fenetres` ; un tableau accroché au mur se touche
sur son image, `stationAt`). Tant que le bâtiment n'est pas fini, sa fenêtre dit ce qui lui manque et mène à la place.

**La fenêtre de l'école** (`js/ui/ecole.js`, `js/engine/ile/ecole.js`) : un appui sur son tableau noir. Un volet par
villageois, ses compétences en boutons (le niveau, le prix) : un appui l'envoie **se former**. La bourse du village
paie `formation.prix` (100) × le niveau visé (journal : « Formation ») ; le villageois passe **le lendemain à l'école**
(il ne travaille pas ce jour-là : `v.repos`, posé la nuit ; sa fiche et la mairie disent 🏫 à l'école) et gagne le
niveau le soir (les points jusqu'au niveau suivant). Jusqu'au niveau `formation.niveauMax` (5) : au-delà, on apprend en
pratiquant. Une formation à la fois, `formation.attente` (7) jours entre deux (`data/ile.json` PROJETS.ecole).

**La fenêtre de la banque de graines** (F25 ; `js/ui/banque.js`, `js/engine/ile/banque.js`, `ILE.PROJETS.banque_graines`) :
un appui sur son **grainetier** (un meuble de chêne à douze tiroirs, `scripts/batiments/projets.py`). Elle **ne vend
rien** : elle garde une semence de chaque espèce de l'île. Un **onglet par collection** — les arbres, les fruitiers,
les buissons, les fleurs, les herbes, les champignons, le potager (la famille de la plante qui sort de la semence ;
buissons, herbes et champignons n'ont qu'une semence de famille) ; un point sur l'onglet où il y a à faire —, une
**grille de cases** comme le sac, une case par semence : son dessin **grisé** tant que la banque ne l'a pas (le nombre
que le joueur en a, s'il en a), en couleur une fois déposée. **Un appui sur la case** dépose une semence (la banque garde
l'unité) ; sur une **espèce perdue** (la banque l'a, le joueur n'en a plus une seule, ni au sac ni aux coffres), la
banque en rend 3, au plus une fois tous les 7 jours par semence (`banque.rendre`, `attente`). Une **collection complète** : 150 XP, +5 de bonheur à chaque villageois, une ligne de la chronique.
La partie garde `state.banque` (`depots`, `rendus`, `completes`).

**La salle du restaurant** (`blocs.js` `estSalleRestaurant`) : la pièce de son comptoir, sans établi de commerce,
prend aussi des tables, des sièges, une cuisinière et un four, la boîte à nourriture et le réfrigérateur (`BLOCS_SALLE` ;
le garde-manger commun sert où qu'il soit posé), jamais un couchage ni un établi. Le
restaurant bâti, les villageois **mangent à ses tables** d'abord (`villageois-journee.js`, `L.restaurant`), puis à la
table commune ou chez eux quand ses sièges sont pris.

**Les décorations du restaurant** (`ATELIER.BLOCS[].salle`, `scripts/batiments/decor_restaurant.py`) : trente meubles
tirés d'une planche générée (`scripts/carte/planches/restaurant_decor.png`), des meubles de la maison comme les autres
(leur bonheur, `data/meubles.json`) qui entrent **aussi dans la salle du restaurant** : la table à bancs, la table de
taverne, la table ronde et ses chaises, le tabouret, l'étagère garnie, le buffet chaud, le portemanteau, le plan de
travail, l'étagère à bocaux, les bûches, les sacs de farine, la barrique, le tonneau à robinet, la fontaine à eau, la
marmite, l'ardoise du menu, le panneau d'affichage, le porte-parapluies, deux plantes en pot, deux tonneaux fleuris ; au
mur, les ustensiles suspendus, le menu mural et deux guirlandes de fanions ; trois tapis. Le menuisier les fait (ses
recettes, `village.json` `PRIX.ARTISANS`, commerce `scierie`) ; les tapis se cousent aussi à la mercerie. Elles ne
servent à rien d'autre (leurs tables n'ont pas de places : les villageois s'attablent aux tables et aux sièges de
`BLOCS_SALLE`) ; elles tournent en miroir (`tourne: "symetrique"`).

**Sur une table** (`ATELIER.BLOCS[].sur: "table"`, `blocs.js` `tableSous`) : dix-neuf objets de la même planche se posent
sur le dessus d'une table, une case par objet, dans la couche `blocsDessus` (comme un tableau sur un mur) : quatre bols
de soupe, deux assiettes, la chope et la tasse en bois, la tasse, le gobelet, deux lanternes, les bougeoirs, le mortier,
la corbeille de pain, la caisse, les chopes de bière, la planche à pain et les pains sur leur planche. Le menuisier les
fait (`PRIX.ARTISANS`, commerce `scierie`) ; ce sont des meubles de la maison (leur bonheur, `data/meubles.json`, pièce
cuisine). Un meuble a un dessus libre quand il porte `plateau` (la hauteur de son dessus en pixels, depuis le pied de
la case) et, s'il ne s'offre pas tout entier, `plateauCases` (les cases de son emprise qui reçoivent un objet) : la table
(sa case de gauche, le reste porte déjà son couvert), la table à bancs, la table de taverne (toutes leurs cases), la
table ronde (sa case du milieu). Par terre, sur une case déjà prise ou sur un meuble sans dessus, la pose est refusée.
Un objet ne monte pas à l'étage (`ETAGE_BLOCS`). On reprend d'abord les objets avant la table (`reprendreBloc`) ; une
table chargée de plusieurs cases ne tourne pas, sauf en miroir. La scène (`chantier.js` `syncSurTables`) pose l'objet
à la hauteur du plateau, plus haut de 10 px par rangée vers le fond (la projection, `BLOCS_CARTE.plateau.fond`).

**Les décorations du salon et de l'Étable** (`scripts/batiments/decor_salon.py`, `decor_etable.py`, tirées de deux
planches générées, `scripts/carte/planches/salon_decor.png` et `etable_decor.png`, réduites par moyenne) : des meubles
que le menuisier fait (`PRIX.ARTISANS`, commerce `scierie` ; les gros sur commande), comme ceux du restaurant. **Le
salon** (vingt) : le billard, le canapé à coussins, la table basse aux échecs, l'étagère de livres et de jeux, la table
d'échecs et ses chaises, le coin café, le gramophone, la guitare, le porte-queues, le paillasson (cousu aussi à la
mercerie) ; au mur, le panneau de liège, la guirlande d'ampoules, la cible de fléchettes, l'ardoise des scores, les
fanions de couleurs ; sur une table, les jeux de société, les tasses à café, la grande tasse, les papiers, les lettres.
**L'Étable et le Poulailler** (dix-neuf, la pièce « Étable » du mode Construire) : l'abreuvoir, les bottes et la botte de
foin, les sacs de grain et d'aliment, le tonneau de grain, le seau d'eau, la fourche, le balai de paille, le tabouret de
traite, les bidons de lait, la lanterne d'étable, le panier d'œufs frais, le perchoir, le parc à poussins, l'abreuvoir à
volaille, l'auge à grain, le panier de grain ; au mur, le fer à cheval. Ceux-là (`ATELIER.BLOCS[].batiments`, `blocs.js`
`decorDe`) entrent aussi dans le Poulailler, l'Étable et l'Écurie, qui sinon n'ont que leur bloc clé ; ils ne décident pas
du genre d'une enceinte (le bloc clé se pose encore après eux) et laissent aux bêtes leurs cases (`casesBetes` : une case
libre par place du niveau du Poulailler, par place achetée de l'Étable, les places du cheval à l'Écurie ; au-delà, la
pose est refusée). Les bêtes, les barrières, la mangeoire, le râtelier et les nichoirs de la planche ne sont pas repris :
le jeu a les siens.

**Le mobilier des commerces et du village** (`scripts/batiments/mobilier_commerces.py`, tiré de la planche
`scripts/carte/planches/commerces_mobilier.png` : détouré par GrabCut, réduit par moyenne) : soixante-dix-huit meubles que
le menuisier fait, comme les autres (`PRIX.ARTISANS`, commerce `scierie`). **Les commerces** (quarante-huit, la pièce
« Commerces » du mode Construire) : dix pour la boulangerie (le four à pain, les comptoir et présentoir vitrés, le pétrin…),
la mercerie (le portant à vêtements, le mannequin, la cabine d'essayage…), la scierie (l'établi de menuisier, le tour à
bois, l'armoire sculptée…) et la fromagerie (l'étagère d'affinage, la presse, la baratte, la niche à fromages…), huit pour
la forge (le fourneau, l'enclume sur billot, le grand soufflet, l'étagère à lingots… ; ni armes ni armure : une île
paisible). Ceux-là (`ATELIER.BLOCS[].commerces`, `blocs.js` `mobilierDe`) entrent aussi dans le local d'un commerce de
leur sorte, une fois son établi posé (dans un autre commerce, la pose est refusée) ; ils ne décident pas du genre d'une
enceinte (l'établi se pose encore après eux). Ce sont des décors : le four à pain ne cuit pas, l'établi du commerce
reste son seul poste. **Le village** (trente, la pièce « Village ») : dix pour l'école (le bureau du maître, le tableau
noir mural, les pupitres, la carte et le globe, le poêle…), la banque de graines (le meuble à tiroirs de graines, la table
de germination, le séchoir à plantes…) et la mairie (le bureau et le fauteuil du maire, la table du conseil, le meuble
d'archives, la vitrine d'honneur…) : des meubles de la maison, comme les bâtiments du village (`ILE.PROJETS`), qui sont
des pièces de maison à leur meuble clé.

**Le pupitre du chef** (`ATELIER.BLOCS.pupitre_chef`, fabriqué à l'Atelier : 10 planches et 2 lingots de fer ; un seul,
`unique`) ne se pose que dans la salle du restaurant (`blocs.js` `refusGenre`, `pupitreDuChef`). Tant qu'il y est, le
villageois qui cuisine prend ses ingrédients **dans tous les coffres, sans limite de distance** : à la cuisine du village
(`garde-manger.js` `lignesPlat`), ce qui se mange au garde-manger d'abord, puis le reste aux coffres ; à une cuisinière
ou un four qui n'est pas celui du village (`kitchen.js` `porteeCuisine`), les coffres ne sont plus limités à
`RANGEMENT.PORTEE` cases. Le joueur, lui, garde la portée. Un appui sur le pupitre ouvre la fenêtre du restaurant.

**La fenêtre du restaurant** (`js/ui/restaurant.js`) : un appui sur un comptoir qui n'est pas celui d'un commerce
ouvert (celui d'un commerce ouvre la fenêtre de ce commerce), le restaurant bâti ou en chantier. Le restaurant n'a pas
de réserve à lui : les villageois y mangent au garde-manger commun (la boîte ou le réfrigérateur rendu commun). Sa
fenêtre montre ce qu'il a à servir : **les plats** en cases (le dessin, combien), le reste qui se mange dans un volet,
ce que la cuisine du village a fait et ce qu'on a mangé aujourd'hui ; un lien vers la boîte ou le réfrigérateur. Son
cadre (`scripts/ui/fenetre_restaurant.py`) : le store rayé rouge et crème, la salle lambrissée, le comptoir et sa nappe à
carreaux (la marmite, les assiettes, le pain) ; les cartes sont des menus, chaque plat est servi dans une assiette.

Un projet à la fois, choisi par le joueur (E17) ; la bourse du village le paie dès qu'elle a la somme. Il s'annule à la
place (« Renoncer » avant le paiement ; « Annuler le projet » une fois le chantier ouvert, après une question : la bourse
n'est pas remboursée, les blocs donnés restent au joueur, le projet se rechoisit et se repaie). Le village donne
alors **les blocs** du bâtiment (par exemple, pour la mairie : 28 murs de pierre, 4 fenêtres, une porte, le tableau en
liège) : le joueur les pose où il veut, de la forme qu'il veut. Le bâtiment est **fini** quand son **meuble clé**
(tableau en liège, tableau d'ardoise, piano droit, comptoir, boîte aux lettres), posé depuis le paiement, est dans une
pièce close **aux murs du bâtiment** (la mairie, l'école, le restaurant, le logement en pierre : en pierre ; le
logement et le lieu de divertissement : en bois ; portes et fenêtres comptent pour tous). Les blocs donnés **ne se
comptent pas** : une pièce plus petite, un mur perdu ou vendu ne bloquent pas le bâtiment, et ce qui reste est au
joueur. Le logement : sa boîte aux lettres contre une maison qui n'en a pas encore. Un tableau s'accroche à l'un des
murs de la pièce, dedans ou sur la façade (la face qu'on voit dehors) ; tant qu'il manque quelque chose, la fenêtre de
la place le dit (`cleQuiManque`).

---

## 10. La progression

### 10.1 Le didacticiel de l'île

`js/engine/didacticiel-ile.js`, `js/ui/didacticiel-ile.js` ; les étapes : `VILLAGE.DEPART.ETAPES`, les chapitres :
`VILLAGE.DEPART.CHAPITRES`. Dix-huit étapes en **quatre chapitres** :

1. **S'installer** : poser la tente, ramasser, bâtir l'Atelier, la houe, labourer, semer (les graines du premier semis
   sont données au départ, `DEPART.GRAINES`) ;
2. **Faire pousser** : le puits et l'arrosoir, arroser, dormir (toucher sa tente le soir), récolter ;
3. **Le village** : poser la place, fermer une pièce (des murs, une porte), y poser une paillasse, poser la boîte aux
   lettres contre la porte (la maison est libre), attendre le premier villageois (la bulle dit ce qui manque : la
   maison, le délai, les heures d'arrivée), lui confier une tâche ;
4. **Le port** (il n'ouvre qu'une fois le village fondé, § 9.4) : le bâtir, y vendre (la bulle dit le niveau qui
   ouvre la vente et les heures du port).

Une bulle d'une ligne, une flèche dorée, le chapitre et le rang (« 🌱 Faire pousser · 8 / 18 ») ; un chapitre fini
s'annonce. La ligne (la refonte des bulles, lot C) : l'icône de l'étape, **cinq mots au plus** et le compte
(« 🪨 Ramasse les pierres qui brillent. · 2/3 » ; tests/engine/bulles-courtes) ; la phrase des données, plus longue,
au survol et aux lecteurs d'écran. Une étape atteinte passe d'elle-même, chacune se passe, rien ne bloque ; une étape sans bulle écrite montre
sa ligne des données. Une partie d'avant la refonte reprend au début du nouveau didacticiel et passe d'elle-même, sans
l'annoncer, ce qu'elle a fait ou passé.

L'ancien parcours est retiré : le didacticiel de la ferme générée (son abri offert, le grand monde), les sept chapitres
de la campagne (`data/campaign.json`) et la première semaine d'objectifs d'avant (la calèche, les hameaux). Restent
`js/ui/didacticiel.js` (les guides des étapes, que le didacticiel de l'île et « Montre-moi » des objectifs reprennent)
et `js/engine/abri-depart.js` (l'abri que se bâtit le joueur automatique). La mécanique des chapitres
(`js/engine/campaign.js`) sert aux paliers.

### 10.2 Les paliers de l'île et les objectifs du jour

- **Sept paliers** (`js/engine/paliers.js`, `VILLAGE.PALIERS`) : un titre, des objectifs, une récompense (des plans, des
  objets, de l'XP : `NIVEAUX.CHAPITRES_XP`), sans texte à lire. 1 S'installer ; 2 Le
  premier villageois ; 3 La première vente au port ; 4 Les bêtes ; 5 Trois villageois au travail ; 6 Le premier
  commerce ; 7 Un village de dix. Le premier villageois vient avant la vente au port : le comptoir n'ouvre qu'au village
  fondé (la place posée, un villageois installé). La fenêtre « L'île » montre le palier en cours.
- **Les objectifs du jour** (`js/engine/objectifs.js`, `VILLAGE.OBJECTIFS`) : ils **commencent quand le didacticiel
  finit** (ou est passé) et ne le répètent pas. Une première semaine écrite de six jours (les outils, la nature, la
  cuisine, le potager, l'île, le village), puis des objectifs tirés à la mesure du niveau, chacun sa récompense ; un
  jour pas fini reste. **Un objectif se change, une fois par jour, la première semaine aussi** (`TIRES.CHANGER`) : une
  tâche impossible ne bloque jamais le carnet. Le carnet s'ouvre depuis l'entrée 🎯 Jour du menu latéral (§ 12).

### 10.3 Plus d'arbre des technologies : l'XP

L'arbre des technologies est retiré (F2) : plus d'automatisation sur l'île, ce sont les villageois qui font ce travail
(seul l'asperseur reste, § 4.3) ; le robot est parti avec lui. Ce qu'il donnait passe aux outils, aux tenues, aux plats
et au village. Ses points deviennent de l'XP (`data/niveaux.json`) :

- **Les paliers de l'île** donnent `NIVEAUX.CHAPITRES_XP` (200 XP par ancien point).
- **Les maîtrises** (`NIVEAUX.MAITRISE`, `js/engine/campaign.js verifierMaitrises`) : 6 jalons (« arroser 500
  plantes »…), 200 XP chacun, une fois. Le jeu libre, après le dernier palier, n'en donne pas de plus.
- **Une partie d'avant** (`reparerPartie`) est remboursée : chaque nœud acheté rend ses ressources
  (`NIVEAUX.ARBRE_RENDU`), chaque point gagné vaut 200 XP, la station du robot rend ses matériaux ; l'onglet disparaît.

### 10.4 Les vocations

Le socle : `js/engine/vocations.js` ; les réglages : `VOCATIONS` (`data/village.json`). Une vocation n'est pas un choix
dans un menu : c'est un **score recalculé** de ce que le joueur bâtit ; ses paliers atteints ne se perdent pas et
débloquent des plans, des projets, des machines. Ce score (les ⭐ de L'île › Vocations) est la **réputation** de
la vocation (`reputationVocation`, vocations.js) : ce qui fait un village développé, capable d'accueillir des visiteurs ; elle
fait la réputation de l'île, qui fixe le nombre de touristes que le voilier amène (§ 9.4, `touristes.js`).

- **Le village convivial** (`vocation-village.js`) : le bonheur des villageois, les paires d'amis et de proches, les
  fêtes tenues, les projets finis, les repas partagés, le décor de la place. Paliers 20 / 50 / 90 / 140.
  - **Les fêtes** (`fetes-village.js`) : la fête du village (fixée au calendrier, des plats fournis), la veillée de
    pleine lune, la fête d'ouverture d'un commerce ; tous viennent sur la place, l'affinité et le bonheur montent.
  - **Les projets de la place** (`projets-village.js`) : aménager la place, le jardin partagé, le lavoir, le kiosque,
    la fontaine, le four commun ; le joueur apporte les matériaux, les villageois y travaillent (à côté des projets
    payés par la bourse du village, § 9.6). Posé, le bâtiment garde son dessin de chantier (le kiosque sans toit, la
    fontaine sans eau) jusqu'à la dernière journée ; un appui dessus dit ce qui lui manque (`texteChantierVillage`) et
    ouvre L'île › Vocations.
  - **Paver la place, les allées, les trottoirs** (trois projets de la place, l'un après l'autre : « apres » dans
    `PROJETS.SORTES`). Finis, ils donnent des **pavés** (`pave`) et des **trottoirs** (`trottoir`), deux sols du dehors
    (de genre `pavage`, ils ne se fabriquent pas) qui se posent comme le chemin, d'un glissement du doigt (le pinceau
    de l'onglet Bâtir), sur l'herbe ou **par-dessus le chemin** ou les pas japonais d'une place (ils reviennent dans
    l'inventaire ; un sol du dehors en remplace un autre, jamais le sol d'une pièce). Ils sont **peints dans le sol** (`js/carte/ferme/pavage.js`, comme le chemin posé : aucune
    image de plus, rien à chaque image ; seules les cases qui changent et leurs voisines à deux cases sont repeintes).
    Les dessins viennent de la planche `scripts/carte/planches/pavage.jpg` (`scripts/carte/pavage.py` →
    `assets/pavage.png`) : des pavés en éventail aux joints verts, comme la végétation (une tuile pour deux cases
    de côté), les dalles du trottoir (une par case), les nuances des bordures. On n'y laisse pas de traces de pas. **La démarcation** : une case pavée au bord est à moitié pavée, à moitié ce qui la
    touche — le trottoir (sa dalle et sa bordure, dont on voit la face quand il est au nord), ou une petite bordure de
    pierres et l'herbe (le sol de l'île, laissé visible) pour toute autre voisine ; une allée d'une case garde ses
    pavés entre deux bordures étroites ; un coin rentrant prend la taille des bandes de ses voisines (le tracé reste
    continu). Un trottoir qui touche l'herbe montre sa bordure, et sa face au sud. Les pavés ne font pas marcher plus
    vite. Les petites plantes, les fleurs et l'herbe haute y sont cachées (pas les arbres ni les rochers),
    et ce qu'on y fauche ou cueille ne repousse pas (comme sur le chemin).
  - **Les trottoirs se posent d'eux-mêmes** (`js/engine/trottoirs.js`) : le projet « Des trottoirs » fini, ce soir-là
    puis chaque nuit, **l'herbe entre un sol pavé et un bâtiment devient un trottoir**. Le moteur reconnaît chaque
    bâtiment (une pièce close et ses murs, portes, fenêtres) et regarde droit devant chacun de ses murs : les cases
    libres (de l'herbe, un petit décor comme une boîte aux lettres ou un lampadaire, pas une culture, un arbre ni une
    barrière), au plus `VOCATIONS.village.TROTTOIRS.ECART` (2), puis des pavés ou un trottoir au bout : elles prennent
    un trottoir ; le coin d'un bâtiment, entre deux bandes, aussi. Sans pavé au bout (un jardin, un champ), rien. Une
    case n'est posée qu'une fois (`trottoirsAuto`) : un trottoir repris ne revient pas.
    Une rue pavée **collée au mur** (sans case d'herbe entre les deux) garde ses pavés, mais la demi-case qui touche le
    mur est peinte en trottoir (`mursBordesDePave` → `js/carte/ferme/pavage.js`, le genre `MUR`), même pour une allée
    d'une case : plus d'herbe entre la rue et la maison.
- **La ferme productive** (`vocation-production.js`) : la valeur exportée sur le mois de lune, les machines en marche,
  l'énergie produite. Paliers 120 / 300 / 600 (le premier ne débloque plus rien depuis le retrait des contrats d'export,
  puis des machines plus grandes, l'import en vrac) ; le palier du robot second est parti avec le robot (F2).

### 10.5 La chronique, les noms, l'encyclopédie

- **La chronique** (`js/engine/chronique.js`) : une liste datée de ce qui compte (l'arrivée, la première récolte, chaque
  villageois, chaque palier, un commerce ouvert, un foyer, une fête…), résumée au-delà de sa borne ; le joueur épingle
  et annote.
- **Les noms** (`js/engine/noms.js`) : l'île, le village (au `NOMS.VILLAGE_A`-ième villageois), chaque commerce, chaque
  maison si l'on veut ; modifiables, la chronique garde le nom du jour.
- **L'encyclopédie** (`js/engine/encyclopedie.js`, `encyclopedie_ferme_familiale.json`) et **le naturaliste**
  (`js/engine/naturaliste.js`) : ce qu'on a découvert. Le JSON dit les notions en prose ; ce qui est une donnée est
  tiré des données à la compilation (`scripts/encyclopedie/fiches.mjs`, `node scripts/build-encyclopedie.mjs`) :
  la fiche de chaque objet (d'où il vient, à quoi il sert, son effet, son prix, le niveau qui le débloque), les
  tableaux des effets des plats et de l'équipement, le catalogue de l'Atelier par onglet du mode Construire, et une
  page pour chaque objet que le JSON ne décrit pas. Le livre a une recherche (sans accents, sur les pages déjà
  découvertes). Un test (`tests/engine/encyclopedie-fiches.test.mjs`) vérifie que chaque objet dit d'où il vient et
  que le texte n'emploie plus les mots du jeu d'avant. **Les pages « Comment… »** (`scripts/encyclopedie/guides.mjs`,
  la catégorie 🧭 « Comment faire », en tête du livre, lisible dès le départ) : faire venir des villageois, ouvrir
  chacun des commerces (l'envie, l'amitié, le local et ses recettes, le plafond, ce qu'il fabrique), bâtir chacun des
  projets du village (le prérequis, le prix, les blocs, ce qui le finit, l'effet), bâtir chacun des bâtiments de la
  ferme (le Poulailler, l'Étable, l'Écurie, la Serre, le Silo, le Moulin : le niveau, le bloc clé, la pièce, les bêtes),
  gagner des gestes (un tableau : le niveau, les plats, l'équipement, les compétences), gagner des pièces, nourrir sa
  famille ; leurs étapes sont écrites là, les
  chiffres tirés des données (tests/engine/encyclopedie-guides). **Le livre lit la partie** (chantier D,
  `js/engine/encyclopedie-partie.js`) : en tête de la page « Comment… » d'un commerce, d'un projet, d'un bâtiment de la
  ferme ou des villageois, « 📌 Dans ta partie » coche ce qui est fait et dit ce qui manque, avec les vérifications du
  jeu lui-même (les conditions d'un commerce sur la fiche du villageois le plus avancé, celles d'un bâtiment dans sa
  fenêtre, le prérequis, la bourse et les blocs d'un projet, la maison libre et la place d'un villageois) ; « 👀
  Montre-moi » ferme le livre et ouvre la fenêtre où se fait la suite (la place du village, la mairie, l'Atelier pour
  le bloc clé d'un bâtiment, puis sa fenêtre une fois bâti). **Le texte suit l'île** (lot 3) : les entrées du jeu
  d'avant sont réécrites ou retirées (l'import, les niveaux du port, le grand monde, les fossiles, le corail, la perle,
  la myrtille, les cinq paysages disparus) ; le garde-fou n'admet plus aucune exception. **Les paysages** se
  découvrent en marchant au bord (`noterPaysages` : la case du personnage et ses quatre voisines, la mer et les lacs
  vus du bord). **Les collections du naturaliste** ne demandent que des pages qui se trouvent sur l'île : Cristaux et
  gisements (quartz, améthyste, gisements), Trésors de la plage (coquille, bulot, laisse de mer), Cueillette des
  sous-bois (champignon, mûres, châtaigne, herbes de montagne), Poissons d'ici, Les paysages de l'île (les six).
- **Les livres et la bibliothèque** (`js/engine/bibliotheque.js`, `data/items.json` BIBLIOTHEQUE ; la fenêtre :
  `js/ui/bibliotheque.js`) : l'encyclopédie n'a plus de bouton dans le menu ; elle se lit dans les livres. Chaque
  catégorie est un livre (`livre_<catégorie>`, 16 livres, chacun sa reliure), fabriqué à l'Atelier (la bulle « Livres »
  de l'onglet Matériaux) avec 3 📄 papiers. Un appui sur une bibliothèque posée (l'étroite, qui se fabrique aussi à
  l'Atelier avec 6 planches, ou la vitrée) ouvre ses étagères : la commande `bibliotheque.ranger` y range un exemplaire
  de chaque livre du sac et des coffres à portée (un second reste où il est ; jouée aussi dans un monde en ligne, où la
  bibliothèque est celle de l'île, au rôle d'ami jardinier) ; le dos d'un livre rangé ouvre l'encyclopédie à sa
  catégorie ; une place vide dit comment faire le livre qui manque. Le livre ne montre que les catégories rangées (le
  sommaire, les liens « Voir aussi », la recherche, les nouvelles pages et leur message) ; les pages des autres se
  découvrent quand même et paraissent dès que leur livre est rangé. `state.bibliotheque = { livres: [catégorie…] }` ;
  une partie d'avant n'a rien de rangé.

---

## 11. Le jeu en ligne

Le jeu en ligne est **ouvert sur l'île** (C19 ; `ILE.PARTIE.EN_LIGNE` = `true`) : le serveur `worker/`,
`js/engine/temps-monde.js`, `roles.js`, la synchro. ⚙️ Options › Jeu en ligne › « Mettre mon île en ligne » : une copie
de l'île part en ligne, la partie solo reste sur l'appareil (deux îles, chacune vit sa vie, sauf si l'on remet la copie à
jour) ; les amis y viennent par invitation.

- le monde partagé est **l'île entière** du propriétaire (D9), une seule grille (C17) : les invités y bâtissent, y
  récoltent et y coupent comme lui ; un arbre abattu l'est dans l'île même (sa souche, ou rien), chez tous ;
- **le brouillard reste à chacun** : la copie en ligne repart du cercle de vue autour du point d'apparition (comme une
  partie neuve) ; ce que chacun découvre se garde dans son navigateur ;
- **l'horloge est commune** (D13) : le serveur fait avancer le temps tant qu'un joueur est connecté ; la nuit file
  quand tous sont couchés ;
- **la caisse est commune** (D14), le coffre commun aussi ; chacun porte son sac ;
- le propriétaire attribue les tâches et décide des commerces, il peut déléguer (D15, la grille des rôles :
  `js/engine/roles.js`) ;
- les traits découverts sont communs (D18) ; l'amitié avec un villageois est à chacun.

- **les projets du village** passent par le monde (`projetVillage.lancer`, `apporter`, `envoyer`, `abandonner` dans
  `js/engine/commandes.js`) : chacun y apporte des matériaux ; seul le propriétaire lance, envoie au chantier ou abandonne ;
- **ce que fait un autre se voit** : un arbre qu'il abat, une roche qu'il casse tombe ou se brise aussi chez soi
  (`vegetationCases` → `mondeChuteDistante`) ; la partie locale refaite d'une copie garde l'île vivante que la scène
  suit (`adopterIle`, `js/engine/ile/jeu.js`, les cases changées marquées) ;
- **les nouvelles** : les gestes des autres, regroupés toutes les 20 s en un message (« 🌐 Léa a récolté (×3)… ») ; au
  retour, le propriétaire lit « 🌐 Pendant ton absence : … » (le journal du monde depuis le dernier événement vu,
  gardé par monde dans le navigateur) ;
- **le bandeau** se replie en une pastille (🌐, le rôle, l'état ✓ ⏳ ⛔, les joueurs, les couchés) ; ouvert, il montre
  aussi « ➕ Inviter » (au propriétaire) ; l'invitation donne le lien **et son QR code** (`js/ui/qr.js`, écrit à la main,
  sans dépendance) ;
- **la position est gardée par monde** (`js/ui/position.js`, la clé `ferme-position-<monde>`) : revenir dans un monde
  remet là où on l'avait quitté, pas à la place de la partie solo ; une place sur le ponton du port compte comme marchable ;
- **ajouter un ami** (💌 › ➕ Ajouter un ami, `js/ui/amis.js`) : son code ami, le lien à copier, et « 📤 Partager »
  montre **le QR code du lien d'ami** : l'ami le scanne avec l'appareil photo de son téléphone, le jeu s'ouvre
  (`#ami=MOON-…`) et la demande part (après sa connexion s'il ne l'est pas) ; sous le QR code, « Envoyer par une appli »
  quand le navigateur sait partager ; « ✉️ L'inviter sur mon île » invite sur **son île en ligne** (mise en ligne au
  besoin, « Mon île »), « 🚪 Rejoindre son île » mène sur celle de l'ami ;
- **seule une île se met en ligne** : le serveur refuse une partie d'avant l'île (`estPartieIle`, à la création comme au
  remplacement). Une **ferme d'avant l'île** mise en ligne avant la bascule **ne s'ouvre plus** (refus `avant-ile`, le
  jeu reste en solo avec un mot), on n'y invite plus, la fiche d'un ami ne la propose pas ; dans ⚙️ Options › Jeu en
  ligne elle est 🏚️, sans « Entrer » : son propriétaire peut **la remplacer par son île** (🔄, ses membres restent),
  chacun peut **la retirer** de ses mondes (`POST /mondes/<id>/oublier`). Le registre des comptes note ce qu'est chaque
  monde (`mondes.ile`, demandé une fois à sa fiche) ;
- un villageois sans coffre où ranger ses produits le dit (la bulle 📦, `besoinsDesVillageois`).

Le geste de l'île pas encore en ligne (refusé, « il viendra bientôt ») : la fête du village. Le test de bout en bout à
deux navigateurs, avec le vrai serveur : `node tests/deux-joueurs.mjs` (`CAPTURES=<dossier>` pour les captures) ; il
tourne en CI (`.github/workflows/deux-joueurs.yml`) sur une PR qui touche le serveur ou la synchro, et chaque nuit.

Les noms que le serveur importe restent exportés par `js/engine/index.js` ; vérifier avec
`npx esbuild worker/src/index.js --bundle --format=esm --outfile=/dev/null --log-level=error --loader:.html=text`.

---

## 12. Le code, la performance, la sauvegarde

- **Le moteur** (`js/engine/`) est pur : sans la page, testé en Node (`node tests/all.mjs`, qui doit finir sur « Tout
  est vert »). **La page** (`js/ui/`) et **la scène** Phaser (`js/carte/`, `js/farm-stage.js`) le lisent.
- **Les données** : `data/*.json` → `node scripts/build-data.mjs` → `js/data.generated.js`.
- **La sauvegarde** (`js/ui/storage.js`, `js/engine/ile/sauvegarde.js`) : l'île est écrite compressée (≈ 60 Ko) quand
  elle a changé. **Les parties d'avant l'île ne se lisent plus** (C5) : gardées telles quelles sur l'appareil (⚙️ Options
  pour les télécharger), une nouvelle partie commence ; il n'y a plus de migration.
- **La performance** (C10, `docs/perf.md`) : 60 images par seconde visées sur le téléphone de référence. Rien de la carte
  ne se calcule à chaque image ; des tableaux de nombres, pas des objets ; une modification ne repeint que sa région
  (32 × 32) ; le sol peint d'avance ; deux qualités (« belle », « économie »).
- **ESLint et Prettier** (C11) : le code neuf les passe (`npm run lint`, `npm run format`) ; un fichier qui rejoint la
  vérification s'ajoute à `NOUVEAUX` d'`eslint.config.js` et à `.prettierignore`.
- **Le dessin** : la vue de haut à 45° et ses règles (`CLAUDE.md`).
- **L'écran** (`js/ui/stage-windows.js`, `css/jeu.css` ; `scripts/ui/hud_bois.py`, `scripts/icones/hud.py`) : des
  enseignes de bois pendues en haut de l'écran, à la même taille des deux côtés (`--hud-px`) :
  - en haut à gauche, l'enseigne du joueur : son portrait en buste dans sa fenêtre, l'étoile du niveau et la barre dorée
    de l'XP, **les trois jauges** : ❤️ les gestes de l'outil en main (rouge), ⚡ les gestes que le niveau ajoute (bleu),
    😊 le bonheur de la famille (vert) ; dessous, pendue à l'enseigne, la planchette des pièces ;
  - en haut à droite, **la lune, au centre du jeu** : un grand hublot de laiton, la lune du jour dans sa phase (une
    image par jour de la lunaison ; sa part dans l'ombre reste visible en plein jour) sur le ciel de l'heure ; quatorze
    clous sur le cercle, un par jour de la lunaison (aujourd'hui allumé, les deux de la pleine lune cernés de blanc) ;
    dessous, l'heure, le jour et le mois. Un appui ouvre le calendrier ;
  - **la bulle d'un meuble** (`js/carte/ferme/bulle-meuble.js`) : un appui sur un meuble ou un objet posé (au sol, sur
    une table, au mur, à l'étage) écrit son nom au-dessus de lui, sans cadre, avec une petite flèche, et sa couleur s'il
    est repeint (« Canapé rouge ») ; il s'efface seul en deux secondes. Un siège : on s'y assoit aussi. Ce qui ouvre sa
    fenêtre ou dit déjà sa phrase (un four, un coffre, un bac à fleurs) n'en a pas ;
  - **les notifications en pastilles** (`js/ui/toasts.js`) : chaque notification paraît en pastille ronde sous l'enseigne
    du joueur (le disque des notifications, son icône, un point de la couleur de sa sorte : vert réussite, bleu info, rouge
    alerte, or repas et lettre), au plus trois, et reste 3 secondes. Un appui l'ouvre : son texte, dans l'étiquette
    d'avant, sous la rangée (au moins 6 secondes) ; un autre la referme. Si elle mène à un menu, un appui sur son texte y
    va. Les lecteurs d'écran lisent le texte dès qu'elle paraît ;
  - **le menu latéral** (la languette à gauche ; son badge compte les notifications et les nouvelles des amis) :
    Construire (seulement tant que l'Atelier n'est pas posé : il est ensuite dans la roue d'outils), la carte de l'île, 🗺️ L'île (la fenêtre des paliers et des vocations : les fêtes, les projets du
    village) ; 🎯 Jour N (le carnet des objectifs, les faits en pastille), les notifications,
    🏝️ les villageois (leur nombre ; leur liste ouvre le tableau), 💌 les amis ; 📜 la chronique,
    📋 les demandes (tant qu'il y en a), les Options : une icône par entrée. Ni « Carte de la ferme » (fermer une
    fenêtre y ramène), ni l'Inventaire (le sac 🎒 ouvre la sacoche ; le gestionnaire de coffres, tous les
    coffres), ni le port (on ne vend qu'à son comptoir, à 3 cases au plus : il se touche sur la carte), ni pastille
    ou enveloppe sur l'écran ;
  - **la boussole** s'épingle depuis la carte de l'île (« 📌 Épingler la boussole », `state.monde.epingle`, faux par
    défaut) : elle reste alors à l'écran et montre la maison, même tout près. **Un appui long la décroche** : elle suit
    le doigt et se pose où on la lâche ; sa place est gardée sur l'appareil (`localStorage`, en fractions de l'écran).
    Un appui bref ouvre la carte.
- **Le joueur automatique** (`js/engine/bot.js`, `node scripts/simulate.mjs`) joue une partie sans page pour mesurer
  le rythme.
- **Le labo du village** (`node scripts/labo-village.mjs`, scénarios dans `scripts/labo-village/scenarios.json`)
  simule la vie d'un village avec le vrai moteur pour **équilibrer l'économie** : des villageois aux traits et aux
  tâches choisis, qui arrivent au fil des jours, à leur compte ou employés ; un joueur simplifié (il nourrit le
  garde-manger, dépose ses légumes au commun, parle aux villageois, laisse ouvrir les commerces, achète aux comptoirs) ;
  des envies de commerce qui naissent de la pratique ; des réglages de `data/*.json` changés le temps d'un scénario
  (`reglages`). Il compte **d'où vient l'argent** de chaque villageois (le joueur, les autres villageois, le dehors :
  bac et touristes) et **où il va** (nourriture, vêtements, meubles, matières, taxe…), et signale ce qui
  cloche : un villageois sans revenu (sa tâche déjà prise par un autre ?), un village qui dépend du joueur, une épargne
  qui s'empile ou des bourses à sec, un commerce qui végète, aucun vêtement acheté. Il écrit `rapport.html` (graphiques), `jours.csv` et
  `resume.json` dans `labo-village/` (ignoré par git). L'option `embellissement` d'un scénario essaie l'hypothèse des
  meubles de commerce achetés par les artisans (une cagnotte prise sur leur bénéfice) ; `surplusAuPort` essaie le port
  comme soupape du village (ce qu'un villageois à son compte a de trop au coffre commun part au bateau, moins cher que
  le prix de l'île) ; `commandesTouristes` essaie les commandes des touristes (un touriste commande au commerce ce qu'il
  y a vu faire ; la commande attend au port, l'artisan l'envoie par le bateau, payée un peu plus que le comptoir). Ces
  trois options ne sont pas des règles du jeu : le labo en mesure l'effet.
  - **Le registre des transferts** (`js/engine/mouvements.js`) : chaque endroit du moteur où une bourse change
    (salaires, taxe, ventes au panier, au comptoir, au commun, bac, touristes, commandes, projets) le dit
    (`noterTransfert`, de qui, à qui, combien, pour quoi). Sans écouteur il ne fait rien ; le labo l'écoute, et son
    test vérifie que pour chaque villageois, bourse finale = bourse d'arrivée + gains − dépenses.

---

## 13. Les règles qui ne changent pas

- **Sans pénalité** : un villageois mal nourri fait une action de moins le lendemain, il ne part pas ; une commande manquée ne coûte rien ; rien ne
  se perd par absence ; pas de dette. La péremption et l'usure sont **retirées du code** ;
  les autres pénalités qui y restent sont **toutes coupées** (`PENALITES`, `data/general.json` : baisse du bonheur,
  nuit sans dormir, série remise, ration perdue). Les rallumer est une décision de conception, à écrire ici.
- **Chiffres entiers** partout (pièces, énergie, parts en %) ; un coût s'arrondit au-dessus, un stock au-dessous.
- **Le hasard à graine** : l'île, les villageois, les traits, les liens, les commandes se tirent de la graine de la
  partie.
- **La vue à 45°** pour tout nouveau dessin (`CLAUDE.md`).
- **Le français** dans le code, les commentaires et les textes ; le jeu tutoie.

---

## 14. Les décisions et ce qu'elles sont devenues

Les commentaires du code citent ces identifiants ; leur texte d'origine est dans l'historique git (§ en tête).

**La carte (C, l'ancien `ile-300.md`)** — toutes en vigueur, sauf C6 :

| # | Décision |
|---|---|
| C1 | 300 × 300 cases de 16 px |
| C2 | entourée par la mer (une bande intouchable) |
| C3 | entièrement modifiable |
| C4 | toutes les espèces végétales à l'état sauvage, avec un minimum chacune |
| C5 | le jeu repart de zéro : les parties d'avant ne se lisent plus |
| C6 | « le jeu en ligne peut disparaître » : **non**, il a été suspendu puis rouvert sur l'île (C19) |
| C7 | marais, falaise, montagne et sommet retirés ; six biomes |
| C8 | ni ferme ni port placés : le joueur les bâtit |
| C9 | générée une fois, puis enregistrée |
| C10 | 60 images par seconde visées |
| C11 | le code neuf passe ESLint et Prettier |
| C12 | une culture sauvage garde le dessin de la culture |
| C13 | pas de rivière : l'eau douce, ce sont les lacs |
| C14 | la carte est plate en jeu |
| C15 | une culture sauvage récoltée ne repousse pas ; un fruitier cueilli garde sa taille |
| C16 | un seul tournesol : la culture |
| C17 | l'île devient la ferme |
| C18 | on arrive avec une tente, rien de bâti |
| C19 | le jeu en ligne, un temps fermé sur l'île, y est **rouvert** (§ 11) |

**L'île à bâtir (D, l'ancien `ile.md`)** :

| # | Décision | Aujourd'hui |
|---|---|---|
| D1 | le port remplace la calèche et les hameaux | fait ; le port est bâti par le joueur (C8) |
| D2 | le récit est retiré | fait |
| D3 | les villageois vivent sur la terre du joueur et travaillent pour lui | en vigueur |
| D4 | un tableau de ce que coûte et produit chaque villageois | en vigueur |
| D5 | des commerces artisanaux | en vigueur |
| D6 | des traits, sans mimiques | en vigueur |
| D7 | migration des parties en cours | **remplacée** par C5 |
| D8 | un chemin modifiable vers le port | le chemin est fait de blocs que le joueur pose ; plus de tronçon ni de dehors |
| D9 | en ligne, le monde partagé est l'île entière | en vigueur (rouvert, C19) |
| D10 | « le grand monde reste » | **remplacée** : le grand monde est retiré, l'île le remplace |
| D11 | la vente au port n'est pas bornée | en vigueur |
| D12 | la part, l'outil de la tâche, les foyers, les plants sauvages | l'outil et les foyers en vigueur ; la part en nature **remplacée** par le salaire (E11) |
| D13 | en ligne, l'horloge est commune | en vigueur (rouvert, C19) |
| D14 | en ligne, la caisse est commune | en vigueur (rouvert, C19) |
| D15 | le joueur attribue les tâches et décide des commerces | en vigueur |
| D16 | la pierre de lune n'a plus d'effet magique | en vigueur ; les effets de la lune sur les cultures restent |
| D17 | le transport vers le port est le métier de villageois | **retirée** : la tournée et la charrette du village sont retirées |
| D18 | les traits découverts sont communs | en vigueur |

**L'économie (E, l'ancien `economie.md`)** — toutes en vigueur et codées (`js/engine/ile/economie.js`,
`projets.js`) : E1 à E3 les trois bourses ; E4 le port achète et ne vend rien ; E5 l'export des villageois ; E6 plus de
contrats d'export ; E7 à E10 la taxe ; E11 l'employé payé ; E12 à son compte ; E13 le coffre commun (l'étal d'avant) ; E14 la place payée par le
village ; E15 et E17 les projets ; E16 les dons.

---

## 15. Ce qui reste à trancher ou à faire

- **Le cahier d'évolution** (§ 16) : décidé, à faire par lots. Les objets de décoration (`boutique`) ne s'obtiennent
  pour l'instant nulle part (le port ne vend rien) ; on les garde, leur source reste à trouver.
- **L'ordre des paliers** : le palier 2 demande une vente au port, qui n'ouvre qu'avec un villageois installé (le palier
  3) ; les paliers 4 et 6 demandent un port de niveau 2 puis 3, qui passe désormais par un projet du village.
- **Deux sortes de projets** : ceux de la place (vocation, matériaux et travail des villageois, § 10.4) et ceux payés
  par la bourse du village (§ 9.6). Les garder distincts ou les fondre.
- **Le bac** n'est pas montré sur l'île (sa scène d'avant est retirée) ; il n'y apporte plus de commandes.
- **Les pénalités** : toutes coupées (la péremption et l'usure, retirées) ; à décider si l'une revient.
- **La troisième vocation**.
- **Le test sans aide** (`docs/test-utilisateur.md`) n'a pas été passé.

---

## 16. Les évolutions décidées (le cahier d'évolution)

Décidées en décembre 2026 à partir d'une note de réflexion (« cahier d'évolution, de simplification et
d'équilibrage ») ; elles se font **par lots**, et chaque lot réécrit les paragraphes concernés plus haut. Tant qu'un
lot n'est pas fait, les paragraphes d'en haut disent le jeu d'aujourd'hui. Identifiants : F1 à F20.

**Les principes**

- **F1 — Des nombres entiers.** Sur de petites valeurs (2 à 6 unités, 1 à 5 d'énergie), un pourcentage tombe à 0 ou
  fait des seuils : les progressions donnent des gains entiers garantis (+1 ressource, +2 prises, N cases d'un coup,
  un coup de moins).
- **F2 — L'arbre des technologies s'efface** (**fait** : § 10.3 ; plus d'automatisation, le robot retiré, les
  points en XP, les parties remboursées ; la file de cuisine grandit avec le niveau du four et de la cuisinière, § 7). Ses bonus passent à quatre leviers concrets : la qualité des outils
  (Atelier puis forge), les tenues (Atelier puis mercerie), les plats et boissons, le développement du village (les
  vocations, le port). Les 12 recettes qu'il gardait deviennent libres (`ARBRE.RECETTES_LIBRES`) : quiche aux épinards,
  pain à l'ail, tarte aux fraises, fromage frais, fromage d'alpage, riz au lait, bocal de légumes, confiture de
  fraises, chocolat chaud, café chaud, crème à la vanille, bière artisanale. L'onglet se masque à la fin.
- **F3 — Les plats ne baissent pas le coût de l'énergie** : le bonheur le fait déjà (jusqu'à −50 %, plancher 40). Ils
  jouent sur la vitesse de marche, l'endurance maximale, les récoltes, l'amitié.
- **F4 — Les icônes** des nouveaux objets viennent des planches générées (`scripts/icones/`), pas d'un emoji ajouté à
  la main ; un nouvel objet ou établi met à jour son script de dessin.

**L'eau**

- **F5 — Une charge par parcelle** (**fait**). Le champ `litres` des cultures disparaît : une parcelle qui a soif prend une
  charge d'arrosoir, quelle que soit la plante. Le **puits** reste la source d'eau, illimitée, où l'on remplit
  l'arrosoir et où puisent les villageois.
- **F6 — La pompe et la citerne sont retirées** (**fait** ; une vieille partie est remboursée de ses pompes et
  citernes, `reparerPartie`) (`RESEAU.pompe`, `RESEAU.reservoir`, `POMPE`), et la branche Eau de
  l'arbre avec elles. L'électricité sert les chaînes et le réfrigérateur (plus le moulin). **Le réservoir des
  chaînes** (la trémie de 30 ingrédients) reste. Les recettes qui demandent de l'eau (pain, soupe, café, bière, bocal)
  demandent un puits posé sur l'île ; le prix de l'eau dans le prix des plats (`CUISINE.PRIX_EAU`) ne change pas. Les
  villageois et le compagnon arrosent dès qu'un puits existe.
- **F7 — L'arrosoir remplace l'ancien objet d'arrosage partout** : c'est un outil de l'Atelier (`state.outils.arrosoir`,
  plus un objet de l'inventaire), sa sauvegarde (`state.arrosoir = { charges }`), le code (`js/engine/arrosoir.js`,
  `js/ui/arrosoir.js`), ses icônes (`scripts/icones/arrosoirs.py`), le didacticiel. Une vieille partie le retrouve
  (`reparerPartie`).
- **F8 — L'arrosoir a cinq niveaux** (`ARROSOIR.NIVEAUX`) ; chaque niveau arrose plus de cases d'un geste et plus de
  cultures par plein (toujours un multiple exact) :

  | Niveau | Recette | Cases par geste | Cultures par plein |
  |---|---|---|---|
  | bois | 3 bois | 1 | 8 |
  | cuivre | 2 lingots de cuivre, 1 planche | 2 | 16 |
  | fer | 2 lingots de fer, 1 lingot de cuivre | 3 | 30 |
  | or | 2 lingots d'or, 1 lingot de fer | 4 | 48 |
  | platine | 2 lingots de platine, 1 lingot d'or | 6 (2 × 3) | 72 |

  Un geste arrose la case touchée et celles de sa forme (`ARROSOIR.NIVEAUX[].forme`, des `[dx, dy]` vers la droite
  et le bas : une ligne de 2 ou 3, un carré de 2 × 2, 3 de large sur 2 de haut), une charge par parcelle qui a soif,
  un seul geste d'arrosoir (F20 ; `js/engine/crops.js arroserGeste`).

- **F9 — L'asperseur remplace l'irrigation** (**fait** : `js/engine/ile/asperseur.js`, `ATELIER.BLOCS.asperseur`). Un bloc posé sur une tuile arrose chaque matin, tout seul, **les 8
  tuiles qui l'entourent** ; sans pompe ni électricité. Il remplace l'arrosage automatique de l'arbre
  (`ea_irrigation`, `ea_serre`, `ea_gestion`). Il se fabrique à l'Atelier avec **3 lingots de platine**.
- **F10 — La lune décroissante** (**fait** : `LUNE.GESTE_GRATUIT`) ne réduit plus des litres : un geste d'arrosoir sur deux ne prend pas de charge.

**Les outils et la pêche**

- **F11 — La canne a quatre niveaux** (bois, cuivre, fer, or ; des cordes, pas du fil, pour ne pas attendre la
  mercerie) : plus de prises par jour (+0, +2, +4, +6), une touche minimale (85 %
  au fer, 100 % à l'or). **Les poissons se pêchent au lac, en mer et au fond de la mer** (du ponton du port) selon le
  niveau : 21 espèces depuis les 12 poissons ajoutés (§ 4.2, `CANNE.PRISES`).
- **F12 — Hache, pioche, houe, faux ont cinq paliers** (pierre, cuivre, fer, or, platine) : un coup de moins, une
  ressource garantie de plus, plus de cases d'un coup fort, un rayon de faux plus grand (F20 : plus de coût d'énergie). Dès le fer,
  l'amélioration demande des lames (Atelier, puis la forge seule une fois ouverte). L'outil donné à un villageois
  augmente ses actions du jour (de 6 · 8 · 12 au palier pierre à 15 · 18 · 22 au platine, pour bois et pierre · faux ·
  champs). **Fait** (`HACHE`, `PIOCHE`, `HOUE`, `FAUX` : `NIVEAUX` ; `TACHES.LISTE[].PALIERS`) :

  | Palier | Recette | Hache | Pioche | Houe | Faux | Actions (bois et pierre · faux · champs) |
  |---|---|---|---|---|---|---|
  | pierre | celle de l'outil | 3 én. | 3 én. | 5 én., coup fort 3 cases | 3 én., 1 fibre, rayon 16 px | 6 · 8 · 12 |
  | cuivre | 3 lingots de cuivre, 2 planches | −1 coup, 3 én. | −1 coup, +1 pierre au bris, 3 én. | 4 én., 2 × 2 | 2 én., 1 fibre, 24 px | 8 · 10 · 14 |
  | fer | 3 lingots de fer, 1 de cuivre, 1 lame | −1 coup, +1 bois à la chute, 2 én. | −1, +1 pierre, ouvre l'or, +1 minerai, 2 én. | 3 én., 3 × 2 | 2 én., 2 fibres, 24 px | 10 · 12 · 16 |
  | or | 3 lingots d'or, 1 de fer, 2 lames | −1, +2 bois, la graine garantie, 2 én. | −1, +1 pierre, ouvre le platine, +2 minerais, +1 quartz, 2 én. | 2 én., les 8 cases autour | 1 én., 2 fibres, 32 px | 12 · 15 · 19 |
  | platine | 3 lingots de platine, 2 améthystes, 2 lames | abat d'un coup, +2 bois, +1 planche, la graine, 1 én. | −2 coups, +1 pierre, +3 minerais, +1 quartz (2 la nuit), 1 én. | 1 én., 3 × 3 | 1 én., 3 fibres, 40 px | 15 · 18 · 22 |

  Les bonus tombent quand l'arbre tombe ou que le rocher se brise (`js/engine/outils.js bonusDuPalier`, appelé par
  `js/engine/monde-recolte.js`) : un buisson n'en a que l'énergie, un rocher que la pierre (le minerai et le quartz
  sont ceux d'un gisement) ; la nuit est hors des heures de `SOLEIL`. Le minerai en plus n'est plus un pourcentage :
  la Lampe de mineur garde le sien. Le coup fort de la houe laboure les cases de son palier (`HOUE.NIVEAUX[].fort`,
  chacune à son prix), celui de la faux le cercle de son rayon (`js/carte/ferme/coupfort.js`). Le villageois prend
  l'outil de la ferme : ses actions suivent son palier (`js/engine/taches.js actionsDuJour`) ; les champs suivent la
  houe. Les icônes : `scripts/icones/outils_niveaux.py`.

**La cuisine**

- **F13 — Les recettes corrigées** : le poisson grillé accepte truite, sardine, anchois, goujon (ou le poisson) et
  l'ail ou l'ail des ours ; la quenelle accepte les 9 poissons ; le bocal accepte l'ail des ours et la salicorne ; le
  café chaud et la bière ont une énergie fixée (25 et 45). Le prix d'un plat à choix suit l'option la plus chère
  (il ne se vend jamais à perte) : poisson grillé 12, quenelle 20, bocal 27 (avec
  l'ail des ours à 5, F15).
- **F14 — Un effet de plat à la fois.** Le café : +25 % de vitesse à pied pendant 6 h de jeu. La bière : −20 % de
  vitesse pendant 4 h, +2 d'amitié par conversation jusqu'au coucher. **Fait** pour le café et la bière
  (`RECETTES.<plat>.effet`, `js/engine/ile/effets-plats.js`) : l'effet commence quand le joueur boit (le bouton
  « Manger » ; un plat à effet se boit même sans geste entamé), le suivant remplace le précédent, le coucher l'arrête.
  Les +2 de la bière s'ajoutent à la première conversation du jour avec chaque villageois (la seule qui donne des
  points). L'effet en cours se lit dans le détail des gestes. **Les plats des bois** (l'omelette aux champignons, le
  pain d'épices ; **faits**) : pendant 8 h, chaque cueillette ou ramassage de mûres, de champignons, de châtaignes en
  rapporte une de plus (`effet.recolte`) ; le joueur seul en profite, pas un villageois. **Les plats du four et les
  fromages riches** (**faits**, `effet.actions`, `jusqua` ; F20) : des gestes de plus par outil jusqu'à 22 h, quiche
  aux épinards +1, tomme de cave +1 (son effet est sur l'objet, un plat de la fromagerie), gratin de patates +2,
  raclette +3. **Les tartes aux fruits** (pommes, fraises, myrtilles ;
  **faites**, `effet.graines`) : pendant 6 h, une culture qui rend des graines en donne une de plus, récoltée à la
  main (pas par l'automatisation) ; c'est l'effet du nœud `cu_semences`, qui part avec l'arbre (F2).

**La nature**

- **F15 — L'ail des ours et la salicorne ne se cultivent plus** : ils se ramassent, sauvages, et repoussent en 4 à 6
  nuits (2 à 3 par cueillette) ; leurs plants sont retirés, leur prix passe de 3 à 5, ils ne donnent pas de graine.
- **F16 — Les bottes** font marcher plus vite en forêt, sur la lande et sur la plage (les biomes d'avant sont partis).
- **F17 — Les grottes** (plus tard) : dans les collines de la lande, trois paliers ouverts par l'équipement (lanterne,
  casque à lampe, bottes, tente) et la pioche, pas par des combats.

**Le village**

- **F18 — L'épicerie**, sixième commerce. Un villageois qui a fait la cueillette 10 jours et qui est cordial avec le
  joueur (amitié 2) en a l'envie. Le local : une pièce close avec l'établi de l'épicerie et un comptoir, l'enseigne
  dehors (deux dessins à faire). **Le sucre et les épices sont en vente dès son ouverture, d'eux-mêmes** : le bac ne
  la livre pas ; son étal en a toujours (sucre 2 pièces, épices 3). L'épicier prépare aussi l'huile, le bocal de
  légumes et la crème de marrons en achetant les matières au joueur. Le boulanger et les villageois y achètent, et la
  vente est taxée. **Fait** (§ 9.5 ; le bocal : le légume que le coffre a le plus ; le sucre et les épices sont retirés
  du bac pour toujours).
- **F19 — Le repas règle la cadence**, un seul plafond d'habitants, le port (**fait**) :
  - le repas de la nuit donne la cadence du lendemain (§ 8.3) : pas mangé à sa faim, −1 action ; à sa faim
    d'ingrédients de base, rien ; un plat, +1 (+2 avec le restaurant) ; un lot de plus ou de moins chez l'artisan ;
  - un seul plafond d'habitants, celui des niveaux de la place (`ILE.VILLAGE.NIVEAUX` : 1, 3, 6, 10, 15) ;
    `VILLAGE.ARRIVEE.PLAFOND` disparaît ;
  - une maison du village en pierre, au même prix et au même effet que celle en bois, à partir de la mairie ;
  - **le port ne vend rien et achète au prix actuel** (E4 confirmée) : pas de prix majoré par niveau, pas de
    colporteur. Ses niveaux gardent les prix des données (`PORT.NIVEAUX`) ; ils ajoutaient des commandes du bac, retirées
    depuis de l'île.

**Les actions et les compétences**

- **F20 — Des actions par outil, des compétences, des repas qui relancent la journée.** Elle remplace la jauge
  d'énergie du joueur (`PERSONNAGE.MAX`, `COUTS`, l'endurance par niveau, la baisse du coût par le bonheur) et le
  nombre d'actions propre à chaque métier des villageois (`TACHES.LISTE.<tâche>.ACTIONS` et leurs `PALIERS`). Elle
  vaut pareil pour le joueur et pour les villageois. Il n'y a pas de jauge de faim.
  1. **Les actions** : chacun a **8 actions par jour et par outil** : la houe, la hache, la pioche, la faux, la canne,
     l'arrosoir ; la cueillette et la cuisine ont aussi les leurs (8). Un compteur par outil, remis à 0 au lever.
     - **Coûtent une action** : un geste d'outil (labourer, couper, piocher, faucher, lancer la canne, arroser),
       cueillir (une baie, un fruit sauvage, un champignon), cuisiner (une préparation).
     - **Ne coûtent rien** : ramasser au sol le bois et les pierres (pour ne pas freiner le début de la partie),
       semer, récolter (ils comptent pour le niveau d'agriculture), parler, offrir, vendre, bâtir.
  2. **Le niveau du joueur** : chaque niveau (`NIVEAUX`, 1 à 10) ajoute **1 action par outil** (8 au niveau 1, 17 au
     niveau 10).
  3. **La qualité de l'outil élargit le geste** (F8, F12) : un outil d'un niveau de plus fait plus en une action (une
     houe de niveau 2 laboure 2 tuiles, un arrosoir de niveau 2 arrose plus de cases) ; il ne donne pas d'action de
     plus.
  4. **Les compétences** (lot c : **fait** ; `COMPETENCES`, `data/niveaux.json` ; `js/engine/competences.js`) : huit,
     pour le joueur et pour chaque villageois : **agriculture** (labourer, semer, arroser, récolter, faucher),
     **cueillette**, **minage**, **bûcheronnage**, **pêche**, **élevage**, **manufacture** (la chaîne, l'artisan),
     **cuisine**. Chacune a ses niveaux (1 à 10) et monte d'**un point par geste**, semis et récoltes compris (le
     joueur) ou par action de son métier (un villageois : bois → bûcheronnage, pierre → minage, champs et fauchage →
     agriculture, bêtes → élevage, cuisine → cuisine, chaîne et commerce → manufacture, verger et cueillette →
     cueillette, pêche → pêche). La progression est lente (`SEUILS` : 60, 160, 320, 560, 900, 1360, 2000, 2900 et
     4000 points pour les niveaux 2 à 10). Les bonus :
     - **niveaux 3 et 7** (`ACTIONS`) : **une action de plus par jour** (le joueur, aux outils de la compétence ; un
       villageois, à son matin) ;
     - **niveaux 5 et 9** (`PRODUIT`) : **un de plus à chaque geste qui produit** (un coup de hache ou de pioche, une
       récolte, une cueillette, un fauchage, un poisson, un ramassage d'œufs, de lait ou de laine, un plat, un lot) ;
     - **niveau 10, le maître** (`LISTE.<c>.MAITRE`) : minage, **+5 minerais** au rocher qui se brise ; bûcheronnage,
       **+5 bois** à l'arbre qui tombe ; pêche, **une touche à chaque lancer**, en **2 secondes** au plus ; cuisine et
       manufacture, **une préparation sur 5 en double** ; cueillette, **+3** par cueillette ; agriculture, **+5** par
       récolte ; élevage, **+5** à chaque ramassage d'œufs, de lait ou de laine.
     Une automatisation n'en profite pas. En ligne, chaque joueur a les siennes (`state.competencesDes[compte]`). La
     fiche du joueur et celle d'un villageois les montrent (« 🏅 Compétences »).
  5. **Le repas relance la journée**, quand il est mangé, à n'importe quelle heure : il **remet les compteurs à 0**
     (l'agriculteur qui a épuisé ses gestes à midi mange, et repart avec ses 8 actions par outil).
     - **des ingrédients de base** : les compteurs repartent à 0, autant d'actions qu'au lever ;
     - **un plat** : **+1 action par outil** sur ce qui repart (+2 une fois le restaurant bâti, F19) ; ses effets
       restent (F14 : vitesse, récoltes, amitié) ; celui des plats du four et des fromages riches (« de l'énergie
       maximale ») devient des actions de plus ;
     - **pas mangé de la journée** : **−1 action par outil** le lendemain ;
     - un artisan garde ses lots (`ARTISANS.LOTS`, 3 à 5) : le plat lui en donne un de plus, la faim un de moins.
  6. **Les villageois** mangent quand leurs actions sont épuisées (au restaurant s'il est bâti, sinon au frigo ou à
     la boîte du village), en prenant d'abord le plat qui les rend le plus productifs. Le repas de la nuit de F19
     devient celui-là.
  7. **Manger se voit** (le joueur et les villageois ; lot d : **fait**) : les bras en l'air, en V, deux sursauts de
     joie (les cases `mange_<vue>_0..1` des planches, `scripts/personnage/fermier.py` ; le visage joyeux), l'icône du
     plat au-dessus de la tête ; quand il baisse les bras, une légère surbrillance verte et les étincelles du semis
     (`js/carte/ferme/eclats.js eclatRepas`). Le joueur : au bouton « Manger » (`FarmStage.repas`, `js/fermier.js
     manger`) ; un villageois : à son repas de midi, s'il est dans la vue (`travailPourLaCarte` : `repas`,
     `js/carte/ferme/villageois.js villageoisRepasPas`). Rien avec « animations réduites ».
  8. **Ce qui disparaît** : la réserve de nourriture exigée avant l'arrivée d'un villageois
     (`VILLAGE.ARRIVEE.RESERVE_JOURS`) ; le coût en énergie de chaque geste et la jauge d'énergie en points ; le
     bonheur ne joue plus que sur l'amitié.
  9. **Les lots** : a. les actions par outil du joueur, la jauge remplacée dans l'interface (**fait** : § 3.2 ;
     `PERSONNAGE.GESTES`, `js/engine/ile/gestes.js`, `js/ui/energie.js`. Le +2 du restaurant est venu avec le lot b.
     Les technologies et les pièces d'équipement qui économisaient l'énergie donnent des gestes : Outils de jardin
     +2 d'arrosoir, Socs en fer +2 de houe, Outils en platine +2 de hache, pioche, houe et canne, Bon sommeil : la faim
     d'hier ne retire rien, Goûter : tout repas compte comme un plat ; chapeau de paille +1 houe, arrosoir, cueillette
     et faux au soleil, gants +1 hache et pioche, tablier +1 houe, arrosoir et cueillette, salopette +1 à
     chaque outil ; le manteau chaud est retiré, l'île est tempérée. Le coup fort ne prend qu'un geste) ; b. les villageois à
     8 actions et leurs repas du jour (**fait** : § 8.2, § 8.3 ; deux services de `TACHES.ACTIONS`, le repas de midi,
     +1 par palier d'outil et par service, seuls labourer et arroser comptent aux champs ; le +2 du restaurant pour le
     joueur aussi ; plus de réserve de nourriture à l'arrivée) ; c. les huit compétences et leurs bonus (**fait** : le point 4) ; d. le geste du repas et ses dessins (**fait** : le point 7).
- **F21 — Le sac et le coffre.** Le sac du joueur a des **cases** : une case tient **99 unités** d'un même objet
  (`RANGEMENT.PILE`) ; le sac a **12, 18, 24, 32, 40 cases** selon son niveau, le coffre de la maison **24, 36, 48, 72,
  96** (`RANGEMENT.SAC`, `COFFRE`) ; le niveau suivant se fabrique à l'Atelier (`sac_2`…) ; celui d'un coffre, dans sa fenêtre (`coffre_2`…, F22). Le nouveau sac
  remplace le sac à provisions. **La poche à graines** : les graines (catégorie « graine » : semences, glands, jeunes
  arbres) ont leurs cases à elles, **8, 12, 16, 20, 24** selon le niveau du sac (`RANGEMENT.POCHE`) ; elles ne prennent
  plus de case du sac (tout se sème sur l'île : chaque récolte rend ses graines). La poche pleine, une graine de plus
  tombe au sol ; le sac d'un villageois n'a pas de poche. Le joueur **puise dans son sac et dans le coffre** (bâtir, cuisiner, fabriquer) ; ce qui
  ne tient plus dans le sac **tombe au sol**, en tas à reprendre. Un villageois a un sac de **10 cases**
  (`RANGEMENT.VILLAGEOIS`) : ce qu'il produit y entre le temps de l'apporter au coffre ; le coffre plein, ça tombe au
  sol au pied du coffre (c'est au joueur, il ne le garde pas). Le menu du coffre envoie les aliments au
  réfrigérateur ou à la boîte à nourriture. Les lots : 1. le moteur (**fait** : le sac, le coffre, le sol, les niveaux,
  la reprise des parties) ; 2. le
  sac des villageois (**fait** : le temps de son travail, son sac est son inventaire ; il puise dans son sac puis le
  coffre, **jamais dans le sac du joueur** ; il vide son sac au coffre quand il est plein, ses actions du jour faites, et
  la nuit ; ce qu'il porte est au joueur, il ne le garde pas : le coffre plein, le reste **tombe au sol au pied du
  coffre**, en tas à reprendre ; ce qui se mange va encore droit au garde-manger commun ; `js/engine/taches.js` avecSonSac) ; 3. l'interface :
  3a. le coffre (**fait** : son dessin, `scripts/carte/coffre.py`, un bloc à poser, sa fenêtre, le sac dans
  l'inventaire) ; 3b. les tas au sol (**fait** : des morceaux à ramasser en marchant dessus ; la limite du sac allumée, le villageois
  ne puise plus dans le sac du joueur) ;
  3c. le retrait du sac à provisions (**fait** : ni case, ni recette, ni alerte en sortant ; « Manger » puise dans le
  sac et le coffre ; une partie qui en avait un le retrouve défait, son contenu au sac, chaque sac rendu en ses
  matériaux ; la fiche du personnage montre les cases prises de son sac).
- **F22 — La roue du sac, les coffres et la proximité.** Le **sac** est son dessin 🎒 en bas à gauche de la carte (ses
  cases prises) ; un appui ouvre directement **la sacoche** et toutes ses cases (d'abord une roue de raccourcis, retirée :
  la sacoche l'a remplacée) ; un objet épinglé (le bouton 📌 de sa fiche) se range en tête du sac. Le **coffre** est un objet à
  poser dont le contenu ne se voit **qu'en le touchant** sur la carte. Les règles décidées : **plusieurs coffres**, qui
  se fabriquent, chacun son contenu et son niveau ; **fabriquer** prend dans le sac ou dans les coffres à moins de
  **10 cases de l'Atelier** ; **cuisiner** prend dans le sac ou dans les coffres et le réfrigérateur à moins de 10 cases
  du four ou de la cuisinière ; **bâtir** : un bloc qu'on n'a pas se pose en **plan fantôme**, qui se bâtit si un coffre
  à moins de 10 cases en a le matériau (ou le sac du joueur), par le joueur ou par un villageois à la tâche
  **« Bâtir »** (sans outil) ; **chaque commerce a son coffre**. Les lots : 1. la roue du sac, le coffre seulement à son
  appui (**fait** : `js/ui/sac.js`, les épinglés `js/ui/sac-usage.js`, un réglage de l'appareil) ; 2. plusieurs
  coffres (**fait** : `state.coffres`, la recette `coffre` de l'Atelier, l'amélioration dans la fenêtre du coffre, le
  dépôt des villageois au plus proche) ; 3. la proximité (**fait** : `RANGEMENT.PORTEE` 10 cases, Tchebychev,
  `inventory.js` avecPortee : **fabriquer** prend dans le sac et les coffres à portée de l'Atelier posé (repris : le sac
  seul) ; **cuisiner** (le four, la cuisinière, le mortier, le joueur comme le villageois de la cuisine) dans le sac, les
  coffres à portée d'un bloc de la station et le réfrigérateur s'il est à portée ; **un commerce** n'achète que dans les
  coffres à portée de son établi ou de son comptoir : son coffre. Le reste (semer, nourrir les bêtes, bâtir jusqu'au
  lot 4) puise encore dans tous les coffres) ; 4. le plan fantôme et la tâche « Bâtir » (**fait** : F23 lot E, § 4.1).
- **F23 — Le coffre commun, les coffres des villageois et des commerces.** Chaque villageois a **son petit coffre** dans
  sa maison (il le bâtit lui-même en achetant ses matériaux ; plus tard, il pourra l'acheter chez un marchand du
  village) ; **chaque commerce a son coffre** dans son local ; un **coffre commun**, près de la place du village, est le
  marché : le joueur et les villageois y déposent, les villageois y achètent directement, et **le déposant est payé**
  au prix de l'île (un revenu taxé) ; le joueur reprend ses dépôts gratuitement et achète ceux des villageois. Le
  coffre commun **remplace l'étal**. L'artisan achète ses matières **au coffre commun** (plus aux coffres du joueur) ;
  les employés ne changent pas (leur produit va aux coffres du joueur). Les lots : A. le coffre commun et le marché,
  l'étal retiré (**fait** : `bourse.js`, la fenêtre `js/ui/commun.js`, les commandes `commun.deposer`,
  `commun.reprendre`, `commun.acheter`, le dessin de la caisse de collecte, garnie ou vide) ; B. les commerces (**fait** : l'achat
  des matières au coffre commun, `ARTISANS.GARDE` retiré ; le travail à façon par le coffre du local ; le joueur
  automatique y dépose les `MATIERES` des commerces) ; C. le coffre de la maison (**fait** :
  `js/engine/coffre-maison.js` : la nuit, qui a une maison et pas de coffre achète au coffre commun un coffre tout fait
  s'il y en a un, sinon les matières de la recette du coffre, 6 planches, de sa bourse, puis le pose dans un coin de sa pièce qui laisse le passage ouvert, jamais sur une case couverte par un meuble
  (le pied d'un lit ; un coffre mal posé avant cette règle est déplacé la nuit, avec son contenu) ; ce
  coffre est à lui, `state.coffres[case].a` : le joueur n'y dépose ni n'y reprend, ne le ramasse pas, ses gestes et les
  dépôts des villageois au travail n'y puisent pas ; sa fenêtre montre ce qu'il garde ; un villageois parti, son coffre
  revient au joueur. **Il y range ce qu'il garde** (`rangerChezLui`, la nuit) : ses provisions, ses vêtements, les
  meubles qu'il n'a pas pu poser et, à son compte, sa réserve ; le coffre en est le reflet, par piles. **Plein, il
  l'agrandit** : il achète au coffre commun les matières du niveau suivant (`coffre_<n>`), de sa bourse ; sinon il
  attend. **Les meubles qu'il achète** (un besoin, `VILLAGE.BOURSE.BESOINS.meuble`) : la nuit, il les pose dans sa
  maison (`meublesDesMaisons`), sur des cases libres de sa pièce, jamais devant une porte ni sur sa paillasse, en
  laissant le passage ouvert ; ils sont à lui (`state.meublesVillageois`), le joueur ne les reprend pas ; sans place,
  il réessaie tous les 7 jours. **Son lit** : qui dort sur une paillasse (`v.surPaillasse`, revu chaque nuit) a besoin
  d'un lit (`VILLAGE.BOURSE.BESOINS.lit`) et l'achète dès qu'il y en a un à vendre, au coffre commun ou au comptoir de
  la menuiserie ; la nuit (`litsDesMaisons`), il l'installe à la place de sa paillasse (une place qui couvre sa case
  d'abord, sinon ailleurs dans sa pièce), la paillasse revient au joueur, et il y dort ; sans place, il garde sa
  paillasse, le lit attend dans son coffre, et il réessaie tous les 7 jours) ; D. les villageois à leur compte déposent leur surplus au coffre commun (**fait** : `bourse.js`
  `deposerSurplusAuCommun`, la nuit après leurs ventes ; la fenêtre du coffre commun nomme les déposants) ; E. le plan
  fantôme et la tâche « Bâtir » sans outil (le lot 4 de F22 ; **fait** : § 4.1, `js/engine/fantomes.js`).
- **F24 — Les étoiles.** Ce qui se cuisine et se sème a une **note de 1 à 4 étoiles** (la 4ᵉ est **violette**), qui
  fait le prix de vente (× 1 ; × 1,3 ; × 1,7 ; × 2). Elle vient de la culture : le niveau de la houe qui a labouré, celui
  de l'arrosoir, l'agriculture de qui a semé, l'engrais, la lune du semis ; tout au maximum (agriculture 10, houe et
  arrosoir au dernier niveau, semé un jour de pleine lune, de l'engrais) : 4 étoiles ; sinon le hasard, avec peu de
  chances de plus d'une étoile quand les outils sont au niveau 1 et la compétence basse. Un plat prend la note de ses
  ingrédients de base. Des objets de notes différentes gardent **une seule pile** ; un appui ouvre sa **sous-pile**,
  combien de chaque note (**fait** : § 5.3).
- **F25 — La banque de graines.** Un projet du village (après la mairie) qui ne vend rien : le garant des espèces de
  l'île. On y dépose une semence de chaque espèce, rangée en collections (arbres, fruitiers, buissons, fleurs, herbes,
  champignons, potager) ; une collection complète donne de l'XP et du bonheur au village ; une espèce perdue, elle en
  rend des semences (**fait** : § 9.6).

**L'ordre des lots** : 1. les correctifs (F2 les recettes libres, F13, F16 : **faits**) ; 2. la nature et la pêche (F11, F15 : **faits**) ;
3. l'eau (F5 à F10 : **faits**) ; 4. les outils (F12 : **fait**) ; 5. les plats (F14 : **fait**) ; 6. le village (F19, F18 : **faits**) ; 7. les actions et les compétences (F20 : **fait**) ; puis l'arbre
retiré (F2 : **fait**) et les grottes (F17).
