# Le personnage de la carte (version provisoire)

> Chantier en cours : séparer les personnages de leur tenue et de leurs attributs, et leur donner des
> expressions. Voir [`personnage-couches.md`](personnage-couches.md).

Tout est dans `js/fermier.js`, chargé avant `js/farm-stage.js`. Le fichier et son image sont
facultatifs : sans eux, la carte s'affiche comme avant.

## L'image

Sept personnages : `fermier`, `fermiere`, et cinq autres (`papi`, `jeune_homme`, `rousse`, `lunettes`, `garcon`). Leur style (coupe, chapeau ou casquette, barbe, lunettes, taches de rousseur, motif de la chemise) est décrit dans `VARIANTES`. Pour chacun, `assets/<nom>.png` (cases de 16 × 32
px, 8 par rangée), `assets/<nom>.json` (le nom de chaque case, dans l'ordre). Tout est écrit par
`scripts/personnage/fermier.py` (`--apercu` écrit aussi les planches agrandies) ; les deux
planches ont les mêmes cases, seules les couleurs et le style changent.

**Le catalogue** : 50 personnages de plus, `perso_01` à `perso_50`, décrits dans
`assets/personnages/catalogue.json` (lu par `scripts/personnage/catalogue.py` ; pour chacun, son
identité — peau, yeux, cheveux, coupe, pilosité, signes — et sa tenue — haut et motif, bas,
couvre-chef, accessoires —, et les palettes de couleurs : voir [`personnage-couches.md`](personnage-couches.md)).
`scripts/personnage/fermier.py` leur planche de 70 cases (`assets/personnages/perso_XX.png`, les
noms des cases, les mêmes pour tous, dans `assets/personnages/cases.json`). Coupes : longs, mi,
carré, courts, frange, carré à frange, couettes, chignon, crâne dégarni ; sur la tête : chapeau de
paille, casquette, bonnet, béret, bandeau, fleur ; détails : barbe, moustache, lunettes, taches de
rousseur, boucles d'oreilles ; habits unis, à rayures, à carreaux ou à pois.

**Le dessin** (d'après les modèles dessinés à la main de `perso_01` et `perso_02`) :
une grosse tête (10 px de large), de grands yeux, un contour brun. Chaque personnage a son
**modèle**, `scripts/personnage/modeles/<nom>.png` (12 × 79 px) : de face, de dos et de profil
(tourné vers la droite), debout, empilés (rangées 0, 27 et 54 ; 25 rangées chacune, le contour
du bas compris).
- `scripts/personnage/modeles.py` tire les modèles du catalogue (adultes et enfants), en
  suivant les motifs des modèles dessinés (les yeux de 2 × 2, l'ombre des cheveux à droite, la
  salopette à bretelles, la couture entre les jambes…) : une couche de lettres par élément (le
  corps, le visage, la coiffure, le couvre-chef, les détails). Les modèles de `RETOUCHES`
  (dessinés ou retouchés à la main : `perso_01` à `perso_03`) sont en lettres eux aussi, avec leurs
  couleurs propres : `scripts/personnage/retouches.json` (voir `docs/personnage-couches.md`, § 10).
- `scripts/personnage/chibi.py` en tire les planches (`assets/personnages/perso_XX.png`,
  `enfant_XX.png`, et les planches par défaut `assets/fermiere.png` et `fermier.png`), avec les
  cases, la taille et les positions de mains et d'outils de `frames()` (`fermier.py`) : debout,
  le modèle tel quel ; la marche lève une jambe de face et de dos ; de profil, elle suit les poses
  retouchées à la main (`chibi.POSES_COTE`, `docs/personnage-couches.md`, retouche du profil) ; ses
  cheveux bougent « au vent » (`chibi.meches`) : aux images du passage (`marche_<vue>_1` et `_3`,
  `panier_` aussi), les mèches (les cheveux à partir de la rangée 5 du modèle) s'étirent d'un pixel vers
  le bas, traînent en arrière de profil (d'un pixel, de deux pour les pointes ; seulement les cheveux qui
  descendent sous la tête), s'écartent d'un pixel du côté du pas de face et de dos ; jamais dans la zone du
  visage (le calque des expressions s'y pose tel quel). Les cheveux courts ne bougent presque pas. `couches.py` et l'assembleur du jeu
  (`js/carte/planches.js`) font de même, au pixel près ; avec
  un outil, les bras du modèle sont redessinés vers les mains. Un enfant est raccourci de 4
  rangées (le ventre et les cuisses), la tête garde sa taille. `fermier.py` l'appelle.

**Les adultes de la famille** (version 1.17) ont l'apparence d'un de ces 50 personnages : dans la
fiche d'un adulte (✏️), la grille « Personnage » remplace le sexe, la coiffure et la teinte des
emojis (`member.perso`, 1 à 50 ; sans choix, `PERSO_DEFAUT` selon le sexe : 1 pour une femme, 7
pour un homme). Leur portrait (l'écran de départ, la Famille, la carte du joueur) est leur
personnage de la carte, debout, de face : la première case de sa planche (`persoHtml()` dans
`js/ui/famille.js`, `.perso-px` dans `css/jeu.css`) ;
**sur la carte de la ferme, c'est celui du personnage principal** (le premier adulte : son choix
est masqué à l'écran de départ, `CHOIX_PRINCIPAL` dans `js/ui/depart.js`) :
`modèle.perso`, sa planche est chargée à la demande (`syncPerso`).

**Les enfants** ont de même un des 50 personnages d'enfants (décrits dans le même catalogue ; leur planche `assets/personnages/enfant_XX.png` sert
aussi de portrait ; 9 coupes, chapeaux, nœud, serre-tête, fleur, lunettes, taches de rousseur,
joues roses, pansement, salopette). Leur
fiche a la même grille ; sans choix, `PERSO_DEFAUT_ENFANT` (1 pour un garçon, 2 pour une fille).
Ils ne sont pas encore sur la carte : pas de planche d'enfant.

Avant que la planche choisie soit chargée, la carte montre la fermière.

| Cases | Pour |
|---|---|
| `idle_<vue>_0..1` | debout, il respire |
| `marche_<vue>_0..3` | marcher : contact, passage, contact de l'autre pied, passage ; l'image suit la distance parcourue (`CarteKit.imageMarche(parcouru, qui)` : une tous les `CarteKit.FOULEE[qui]` px, soit 6 images par seconde, un pas et demi, à la vitesse de marche de chacun, en commençant par un passage) |
| `houe_<vue>_0..3` | labourer ; la case change au coup (image 3) |
| `plante_<vue>_0..2` | planter (et récolter) |
| `arrose_<vue>_0..2` | arroser |
| `panier_<vue>_0..3` | marcher avec le panier d'œufs |
| `cuisine_0..3`, `frigo_0..2`, `ramasse_0..2` | cuisiner, ouvrir le frigo, ramasser un œuf |

Une vraie planche remplacera celle-ci : il suffit de garder les mêmes noms de cases (ou d'en
ajouter : le JSON donne l'ordre).

## Ce qu'il fait

- **Le jour** (de 6 h à 21 h 30) il sort de la maison et se tient devant la porte ; le soir il
  rentre et disparaît derrière la porte. Il ne bouge jamais de lui-même : ni flânerie dehors, ni
  pas au hasard dans un intérieur ; il ne marche que pour le joueur (un geste, une bulle, le
  double appui, le doigt) ou pour aller se coucher.
- **Les gestes du joueur.** La carte compare deux modèles de vue qui se suivent, le même jour :
  une case qui devient de la terre (ou redevient de l'herbe), une graine, un arrosage ou une
  récolte est un geste. Il va à la case (à sa gauche, tourné vers elle) et fait le geste. Le jeu
  a déjà changé : la carte garde l'ancien dessin de la case (« retenue ») jusqu'au coup de houe
  ou au geste de la main. Pour un geste sur beaucoup de cases (« Arroser tout », un glissement
  de houe), il va aux 4 plus proches ; les autres changent en cascade après son dernier geste.
  Une retenue ne dure jamais plus de 9 s. Une case loin de lui (plus de 24 tuiles de chemin) :
  il y apparaît directement.
- **Il ramasse** (version 1.18). L'inventaire est celui du personnage principal : ce qui est
  produit n'y entre que quand il le prend. Une récolte au clic sur la carte (une case, « Récolter
  tout », un arbre du Verger), une tonte au clic, les œufs et le lait de la nuit attendent à leur
  place (`state.aRamasser`, `js/engine/ramassage.js`). Une récolte se ramasse au geste même ;
  le reste, il va le chercher quand le joueur appuie sur sa bulle (« 🥚 6 » au-dessus du Poulailler, « 🥛 2 🧶 1 » au-dessus
  de l'Étable, « 🍎 4 » sur l'arbre…), même la nuit. Au Poulailler et à l'Étable, il remplit son
  panier : tout entre aussitôt dans l'inventaire, sans retour à la maison. À chaque prise, une bulle « +6 🥕 » monte au-dessus de
  lui, reste un instant puis s'estompe ; une prise qui arrive avant qu'elle ait disparu s'y
  additionne.
- **Le second adulte du foyer** (un adulte qui n'est pas le personnage principal : `aidant`,
  `js/engine/ramassage.js`) s'occupe des bêtes tout seul. Le jour (de son lever, avec le personnage,
  à 19 h : `FAMILLE.HORAIRE.FIN_TRAVAIL_ADULTES` ; ensuite il flâne jusqu'à son coucher), quand il
  y a à faire au Poulailler (des poules à nourrir et du blé, des œufs) ou à l'Étable (du lait, de la
  laine, des moutons prêts à tondre : `aideAFaire`), il y va, se baisse, puis nourrit les poules,
  tond les moutons (sans l'énergie du personnage principal) et prend ce qui attend : tout entre
  dans l'inventaire, une bulle « +x » monte au-dessus de lui (`aideBetes`,
  `js/famille-ferme.js`). Sans la carte de la ferme à l'écran (une autre carte affichée), il le
  fait quand même, aux mêmes heures.
  Fiche 19 : il prend aussi des initiatives (arroser quelques légumes, remplir son arrosoir au puits,
  cuisiner quand la famille a faim, ramasser du bois et des pierres : `js/engine/compagnon.js`,
  voir `docs/jeu.md`) ; la Famille permet de le laisser faire ou non.
- **Poulailler et Étable** (version 1.19) : ils ne se vident plus d'eux-mêmes. Un double appui
  sur le bâtiment (ou un appui sur sa bulle) l'y envoie (`collect`) : au Poulailler, il prend les
  œufs ; à l'Étable, il tond les moutons prêts (énergie de la tonte, comme le bouton « Tondre » ;
  la laine prête s'annonce dans la bulle de l'Étable) puis prend lait et laine (`collectAt` du
  moteur). Rien à y prendre : le double appui ouvre la fenêtre du bâtiment. L'appui simple ouvre
  toujours la fenêtre, 300 ms plus tard.
- **Ce qui ne l'attend pas** : les automatisations (récolte et tonte de nuit, Arbre des
  technologies) et tout quand la carte n'a pas de personnage (pas de carte, joueur
  automatique, essais du moteur) : directement dans l'inventaire (`state.ramassage` faux, réglé
  par la page à chaque rendu ; ce qui attendait y entre alors). Au début de chaque nuit, ce qui
  traîne encore est rentré (`collectLeftovers`, première étape nocturne) : rien ne se perd et
  les repas de la nuit le trouvent.
- **La Serre** : les mêmes gestes que dehors. Ses bacs ont chacun leur case de la carte : il
  entre dans la Serre pour labourer, reboucher, semer (la file des gestes), arroser et récolter,
  la case garde son ancien dessin jusqu'à son geste, et la récolte attend sur son bac qu'il la
  ramasse (`diff` et `filter` de `js/fermier.js` lisent `modèle.serre` comme `modèle.plots`).
- **Double appui** (version 1.19) : dehors, deux appuis rapprochés (300 ms, 30 px) sur l'herbe
  ou un chemin l'y envoient (`goTo`, au point libre le plus proche) : il y va avant ses gestes en
  attente, puis y reste. Rien ne marque l'arrivée. Sur l'herbe
  labourable, l'appui simple (la fenêtre de la Zone de culture) attend donc 300 ms. La nuit, rien.
- **Au doigt** : dehors, le doigt posé puis glissé (plus de 8 px) le fait marcher dans la
  direction du glissement tant qu'il reste posé, et il tourne avec le doigt (`steer`,
  `CarteKit.manette`) ; il glisse le long de ce qui le gêne. Le geste qu'il fait finit d'abord,
  ceux qui attendent reprennent au relâchement ; il reste là. Pas avec la
  houe qui laboure en glissant, ni pendant la pêche, ni au lit. Rien ne s'affiche sous le doigt :
  au premier appui sur le sol (un essai de marche), une bulle explique le geste, une fois par
  appareil (`CarteKit.astuceMarche`), sauf à qui a déjà glissé pour marcher.
- **Dans la maison** (l'intérieur) : il cuisine devant la Cuisine (ou le Four) tant qu'une
  préparation est en cours ; quand le contenu du réfrigérateur change, il va l'ouvrir.
- **Animations réduites** : ni marche ni retenue ; il se pose directement où il travaille.

Le modèle de vue lui donne `jour`, `cuisson` (`'cuisine'`, `'four'` ou `null`), `frigo` (les
unités au frais) et `ramasser` (les tas : `{ id, lieu, ref, texte }`), en plus des parcelles. Il
prend un tas par `o.pickup(id, fin)` (`FarmStage.mount(…, { pickup })`, qui appelle `pickUp()` du
moteur hors de la boucle d'image) et montre la bulle par `o.gain(items)`.

## Chemin

A\* sur les cases de la carte (8 directions), puis le chemin est tendu (il va tout droit tant
que rien ne le gêne). Bloqué : les rectangles nommés des bâtiments, l'eau et les pieds des
arbres (lus par `js/ambient-life.js`, `ground()`). Les zones de culture restent libres.

## Limites

- Image provisoire, dessinée par un script.
- Il ne voit ni les barrières ni les rochers du décor (comme le chat).
- Un seul personnage : la famille n'est pas encore sur la carte.
- Dehors et dans la maison, ce sont deux images : on ne voit jamais les deux à la fois.

Pour les essais : `FarmStage.scene().fermier.info()` (dont `aRamasser` et `prevus`), et
`.fetch('poulailler')` l'envoie chercher un tas, comme un appui sur sa bulle.

## Le corps dirigé au doigt (fiche 30)

Dirigé au doigt, le personnage a un corps : une boîte de 12 × 5 px à ses pieds (`CarteKit.CORPS`,
js/carte/kit.js), qui ne chevauche jamais une case fermée. Il avance un axe après l'autre jusqu'au contact
(il glisse le long d'un mur), passe un coin dont il ne dépasse que de 5 px au plus (une porte prise de
biais), monte en vitesse en 0,2 s et, le doigt levé, s'arrête en 0,15 s. Déjà coincé (une marche vers un
but l'a laissé au ras d'un mur), il en sort comme avant. La marche vers un but (`walkTo`) ne change pas.
