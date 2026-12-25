# Performances : téléphone de référence, budgets, mesures (F0-6)

La nouvelle vision du jeu est « mobile d'abord ». Ce document fixe le téléphone de référence, les
budgets à tenir sur lui, la façon de mesurer, et garde les résultats d'une version à l'autre.
Les pistes d'allègement qui restent à faire (révision des blocs, mémoire du son, chargement à la
demande, atlas, cadences, modèle de la carte) sont dans [`docs/chantier-allegement.md`](chantier-allegement.md).

## Le téléphone de référence

**Xiaomi Redmi Note 13 5G** (choix du créateur, novembre 2026) : puce MediaTek Dimensity 6080 (8 cœurs),
8 Go de mémoire, écran de 1080 × 2400 jusqu'à 120 Hz (Chrome y voit 393 × 873, densité 2,53). Le jeu choisit lui-même la qualité
« économie » sur un téléphone (⚙️ Options › Qualité de l'affichage, `CarteKit.qualite`) ; c'est dans ce
réglage qu'on mesure, sauf mention contraire.

## Les budgets (« cosy standard »)

| Mesure | Budget | Pourquoi |
|---|---|---|
| Images par seconde sur la carte | au moins **30** en moyenne, au plus **5 %** d'images lentes, de plus de 37 ms (un trentième de seconde, à 10 % près ; avant le 2026-11-11 : 34 ms) (60 visées sur ordinateur, 30 en qualité économie) | un jeu calme : la fluidité compte plus que la vitesse |
| Jeu affiché (l'écran de chargement retiré) après l'ouverture de la page | moins de **5 s** | une courte session doit commencer vite |
| Une sauvegarde (sérialiser puis écrire) | moins de **16 ms** | elle a lieu après chaque geste (F0-5) : elle ne doit pas coûter une image |

Les budgets sont écrits dans `js/ui/mesures.js` (`BUDGETS`) ; le rapport les marque ✅ ou ❌.

## Le scénario mesuré : la ferme construite

Le cœur de la nouvelle vision est de construire et d'aménager : c'est le cas qu'on mesure. Le mode test
le bâtit d'un coup (`testFermeConstruite`, `js/engine/testmode.js`) :
- les bâtiments du jeu : foyer et ses stations, poulailler, étable, serre, moulin, silo, puits, panneau
  solaire, batterie ;
- deux maisons de 16 × 12 cases (une seule si la ferme manque de place) : plancher partout, un exemplaire
  de chaque meuble à l'intérieur, et un étage (escalier, paillasses, sols) ;
- un jardin d'agrément devant chaque maison : lanternes, bacs à fleurs, bancs, tables, pergola.

Sur une ferme neuve, cela fait environ 280 à 380 blocs, dont 35 à 70 meubles, pour une sauvegarde de
20 à 25 Ko.

## Mesurer, sur le téléphone

1. Ouvrir le jeu sur le site, puis ⚙️ Options › **Activer le panneau de mode test**, et ouvrir 🧪 **Test**
   dans le menu.
2. ⚠️ La ferme d'essai s'ajoute à la partie en cours et la modifie (niveau maximal, bâtiments, maisons).
   Pour garder sa vraie partie : ⚙️ Options › **Exporter** d'abord (copier le texte), puis commencer une
   **nouvelle partie** pour la mesure ; après, ⚙️ Options › **Importer** le texte gardé.
3. Dans 📏 **Mesures**, en haut du mode test, toucher **Bâtir la ferme d'essai**. La page se recharge.
4. Rouvrir 🧪 Test › **Mesurer 30 s**, fermer le panneau, puis jouer normalement pendant 30 s : marcher
   dans la ferme, entrer dans une maison, ouvrir 🔨 Construire, poser et déplacer un meuble, faire glisser
   la vue.
5. Rouvrir 🧪 Test : le rapport est affiché. Toucher **Copier le rapport** et le coller dans un message
   (ou ci-dessous).
6. Pour la durée de chargement, recharger la page une fois la ferme bâtie, puis refaire une mesure : la
   ligne « Jeu affiché » vaut pour ce chargement-là.

Le rapport donne aussi la médiane et les 95 / 99 % des durées d'image, la plus longue, la mémoire du jeu
(Chrome seulement), le temps de chargement de la page, l'appareil et la taille de la partie. Rien ne part
de l'appareil.

Le bloc « Pistes du dossier « chantiers » » du rapport mesure ce que visait la refactorisation proposée
en novembre 2026 (six chantiers), pour décider sur des chiffres :
- **01** les clés JSON des caches du bâti (`js/engine/cles.js`) : combien par seconde, leur temps, leur taille ;
- **02** la mémoire du son décodé (`FermeSon.memoire()`), dont les pistes longues (musiques, ambiances) :
  à relever après une longue session, quand beaucoup de musiques et d'ambiances ont joué ;
- **03** le tri des images de la carte par profondeur (Phaser) : la taille de la liste, combien de tris, leur temps ;
- **04** les scripts : combien, leur poids, le temps de leur réception ;
- **05** les fichiers lus dans le cache du navigateur et les octets téléchargés : refaire la mesure après
  avoir rechargé la page pour la seconde ouverture ;
- **06** en ligne : les octets par minute envoyés et reçus (et la part des positions), et les copies de la
  partie par la synchro (`js/ui/synchro.js`).

## Résultats

| Date | Appareil (version, mémoire) | Version du jeu | Scénario | Images/s · lentes | Carte prête, puis jeu affiché | Sauvegarde max | Mémoire |
|---|---|---|---|---|---|---|---|
| 2026-11-03 | Chromium sans carte graphique, émulation 393 × 873 (pas un téléphone) | 1.22.0 | ferme construite (275 blocs, 34 meubles) | 33,8 · 2,9 % | 2,0 s | 0,7 ms | 169 Mo |
| 2026-11-03 | **Redmi Note 13 5G** (Dimensity 6080, 8 Go), Chrome 156 | 1.22.0 | ferme construite (382 blocs, 67 meubles) | **55,5** ✅ · 2,3 % ✅ (médiane 16,6 ms) | **8,1 s** ❌ (page chargée en 1,1 s) | **1,7 ms** ✅ | 117 Mo |
| 2026-11-04 | **Redmi Note 13 5G**, Chrome 156 | 1.22.0, après les étapes 1 à 2c du lot « chargement » | ferme construite (382 blocs, 67 meubles) | **53,9** ✅ · 0,8 % ✅ (médiane 16,6 ms, la plus longue 482 ms) | **6,8 s** ❌ « jeu affiché » (page chargée en 1,0 s) | **3,5 ms** ✅ | 82 Mo |
| 2026-11-08 | **Redmi Note 13 5G**, Chrome 156, qualité économie | 1.22.0, après la fiche 24 (eau vivante refondue, étapes 1 à 4) | ferme construite (696 blocs, 46 meubles, étage), partie relue de l'appareil | **52,9** ✅ · 2,2 % ✅ (médiane 16,6 ms, 99 % sous 50 ms, la plus longue 150 ms) | **8,7 s** ❌ « jeu affiché » (page chargée en 1,3 s) | **7,3 ms** ✅ | 190 Mo |

### Le chargement : où passent les 8 s (analyse du 2026-11-03)

Sur le téléphone, la page est chargée en 1,1 s ; il faut ensuite 7 s pour que la carte soit prête. Le même
chargement reproduit en local (Chromium, processeur ralenti 4 fois pour approcher le téléphone, profil
du processeur) donne 8,8 s, sans un seul coupable :

| Poste | Temps (ralenti ×4) | Piste |
|---|---|---|
| Images préparées et envoyées à la carte graphique (`texImage2D`, `drawImage`, `getImageData`, `createObjectURL`) | ≈ 2,4 s | ne préparer d'abord que ce qui est à l'écran, le reste après la première image ; moins de textures, plus grandes (atlas) |
| Lecture et compilation des scripts (1,1 Mo de jeu, plus Phaser) | ≈ 1,7 s | charger plus tard ce qui ne sert pas au premier écran (grottes, encyclopédie, récit, mode test) |
| La ferme et son terrain tirés de la graine (`ferme-generee`, `terrain-carte`, `decouverte`, `readMap`) | ≈ 0,7 s | les garder sur l'appareil (IndexedDB), rangés par graine et numéro de générateur (F0-2) |
| L'eau dessinée (rives, berges : `carte/eau.js`) | ≈ 0,5 s | seulement les régions visibles d'abord |
| Phaser lui-même | ≈ 0,5 s | — |
| Les pièces, l'étage et les toits de la ferme construite (`blocs`, `etage`, `toit`) | ≈ 0,6 s | calculs en double à mettre en commun |

La fluidité et la sauvegarde tiennent largement leurs budgets ; seul le chargement est à reprendre.

### Le lot « chargement »

Chaque étape est mesurée de la même façon : la ferme d'essai bâtie, puis 4 rechargements de la page dans
Chromium avec le processeur ralenti 4 fois (au plus près du téléphone), la médiane du temps jusqu'à la
carte prête.

| Étape | Carte prête (médiane, ralenti ×4) |
|---|---|
| Avant (main du 2026-11-03) | 7,09 s |
| 1a. Les toits gardés tant que les blocs, l'étage, les sols et les hauteurs ne changent pas (`toits`, `js/engine/etage.js` : ils étaient recalculés à chaque appel, 1,6 ms par appel sur ordinateur, 0,16 ms après) | 6,80 s |
| 1b. La teinte de l'herbe haute lue juste après que la carte a paru, les touffes montrées une fois teintées (`js/carte/ferme/decor.js`) | **5,99 s** |
| *Pistes suivantes* : voir l'étape 2 | |

**Étape 2 : la bonne mesure.** « Carte prête » (la scène Phaser créée) arrivait avant que le joueur ne
voie la carte : l'écran de chargement attend en plus que la vue soit entièrement dessinée. L'écran de
mesure relève maintenant le moment où il est retiré (`Chargement.fini`, jeu.html) : **« Jeu affiché »**,
le temps que voit le joueur (le budget de 5 s s'y applique). Les jalons d'un chargement de la ferme
d'essai, ralenti ×4 (main après l'étape 1) :

| Jalon | Moment | Ce qui s'y passe |
|---|---|---|
| Page lue (DOM) | 1,4 s | |
| Scène prête | 4,1 s | les images chargées et traitées par Phaser (2,5 s), la scène créée |
| Vue dessinée | 6,4 s | les deux régions sous la vue peintes (1 056 × 1 056 px chacune : 1,4 s, dont 0,5 s d'arbres, de barrières et de rochers posés), le temps hors ligne rattrapé, la ferme tirée de la graine (0,6 s), et la teinte de l'herbe haute (1 s), qui tombait là depuis l'étape 1 |
| Écran retiré | 7,5 s | 0,35 s d'attente voulue avant le fondu, et le fil principal encore occupé |

| Étape | Jeu affiché (médiane, ralenti ×4) |
|---|---|
| main après l'étape 1 | 7,70 s |
| 2a. La teinte de l'herbe haute attend que l'écran de chargement soit retiré (au plus 10 s) ; l'attente avant le fondu de l'écran passe de 350 à 100 ms | **7,29 s** (l'écran retiré 0,45 s après la vue dessinée, contre 1,1 s) |
| 2b. Le sol peint par morceaux de 256 px (`js/carte/ferme/sol.js`) : ceux sous la vue d'un coup, ceux de la marge deux par image ; chacun avec un anneau de 2 cases autour (ce qui en déborde) | **6,51 s** (main le même jour : 7,79 s, soit −1,3 s) ; la vue dessinée 1,6 s après la scène prête (2,5 s avant) |
| 2c. Les images des meubles (leurs vues de dos et de profil, les draps des lits : 96 fichiers) et des bêtes du grand monde (14) chargées juste après que l'écran de chargement est retiré (`chargerTard`, `js/farm-stage.js` ; au plus tard 10 s après la scène) ; meubles et bêtes paraissent à leur arrivée (sur la ferme d'essai, les 67 meubles en moins de 4 s) | **5,39 s** (main le même jour : 6,16 s, soit −0,8 s) |
| 3a. La ferme tirée de la graine gardée sur l'appareil (IndexedDB, `js/ui/ferme-gardee.js`) : relue avant la partie (au plus 0,8 s d'attente) au lieu d'être tirée à nouveau (0,85 s ralenti ×4) | **−0,3 s** en moyenne (4 comparaisons avec main le même jour, 4 puis 8 chargements chacune : −0,54, −0,09, −0,38, −0,15 s ; main entre 6,5 et 7,2 s ce jour-là, la machine variait). Le profil du chargement : `genererFerme` 0,85 s → 0 (la relecture : 3 ms) ; le gain affiché est moindre, car une partie de ce calcul se faisait pendant que les images arrivaient |
| *Pistes suivantes* : l'eau dessinée seulement à l'écran d'abord (≈ 0,4 s : `syncEau`) ; l'encyclopédie relue au chargement (0,33 s : `majEncyclopedie`, `decouverte.js`) ; la teinte de l'herbe haute (1,2 s d'un bloc juste après l'affichage : à étaler) | |

La première mesure du téléphone (8,1 s) s'arrêtait avant la vue dessinée :
la mesure du 2026-11-04 (6,8 s) compte jusqu'à l'écran retiré, elle n'y est pas comparable. Sur le
téléphone, le jeu va environ 1,25 fois moins vite que Chromium ralenti 4 fois (6,8 s contre 5,4 s).

**Étape 3 : la ferme gardée.** La ferme d'une graine ne change pas tant que le générateur ne change pas
(F0-2) : une fois tirée, elle est rangée dans la base IndexedDB de l'appareil sous « version du
générateur : graine », quelques secondes après que le jeu est affiché (une seule ferme gardée). À
l'ouverture suivante, `js/main.js` la relit avant de charger la partie et la donne au moteur
(`fermeRecue`, `js/engine/ferme-generee.js`, qui vérifie sa forme). Base absente, lente, vide ou
refusée : la ferme est tirée comme avant, la partie est la même. Relue dans la page, la ferme a la même
empreinte que tirée ; le rapport de mesure dit d'où elle vient (« Ferme générée : relue de l'appareil »).

Le sol par morceaux est identique au pixel près au sol d'un seul canevas : vérifié dans la page sur
les régions de la ferme et du grand monde (petites plantes comprises) et après une repeinture partielle
(des cases labourées sur les bords des morceaux). La lecture du sol pour les touffes au pied des murs
(`herbes.js`) passe par `lireSol`, qui recompose les morceaux.

## Le mode Construire, un mur en main (version 1.22.0, une partie au jour 54)

Ouvrir Construire, un mur en main, figeait le jeu : 2,4 s par image. Pour montrer en blanc les cases où le
bloc se pose (`syncConstructible`, js/farm-stage.js), chaque case visible passe par `poseStatus` ; pour un
mur, il vérifiait qu'il ne couperait pas la pièce de l'escalier (`etageEnPeril`), en recalculant toutes
les pièces closes de la ferme, deux fois, à chaque case (≈ 26 ms la case avec 665 blocs posés). Seul un
bloc posé dans la pièce de l'escalier peut la couper : la vérification n'a lieu que là. Une case coûte
maintenant ≈ 0,3 ms, et une image de Construire ≈ 60 à 80 ms à 4 × de ralentissement (tests/engine/perf-ferme.test.mjs).

## Une grosse partie, près des ruches et dans Construire (lot 1)

Mesuré avec la même partie (jour 54), sur ordinateur à 4 × de ralentissement (le temps passé dans chaque
calcul, sur 6 s de jeu) :

| Calcul | Avant | Après | Le correctif |
| --- | --- | --- | --- |
| Les découvertes de l'Encyclopédie (toutes les ½ s) | 296 ms | 21 ms | les objets posés relevés une fois par mise à jour, pas une fois par page (`decouverte.js`, `memo`) |
| Les ruches pleines (modèle de la carte, Les choses à faire) | 125 ms | 23 ms | `ruchePleine` lit le bloc de sa case, sans parcourir tous les blocs pour chaque ruche (`ruches.js`) |
| L'étage pour la carte | 116 ms | 53 ms | l'emprise de l'étage, celle du niveau 2, les pièces d'un niveau gardées tant que les pièces closes, l'étage et les hauteurs n'ont pas changé (`etage.js` ; tests/engine/caches.test.mjs) |
| Les touffes d'herbe, en marchant | 512 ms | 44 ms | chaque source de touffes (un mur, un poteau, un sol) garde les siennes ; refaites seulement si un morceau du sol peint depuis touche l'herbe qu'elle lit ; une rangée n'est redessinée que si ses sources ont changé ; au plus deux fois par seconde quand seul le sol a changé (`herbes.js`, `sol.js` : `solSale`) |
| Les cases blanches de Construire | 640 ms | 324 ms | le niveau et l'emprise de l'étage lus une fois par passage sur les cases (`chantier.js`, `leLotTrace`) |

La première image de Construire passe de ≈ 560 ms à ≈ 280 ms. Reste, à l'ouverture : les conseils des
pièces (`conseilsPieces`, ≈ 270 ms une fois par état des blocs), et, partout, le tri et le dessin des
≈ 4 700 images de la scène (lot 2).

## Construire : les cases blanches, sur l'écran seulement, gardées par case

Les cases blanches ne sont testées que sur l'écran (la vue de la caméra, une case autour), plus
`CONSTRUCTIBLE.marge` cases de marge (js/carte/ferme/config.js). Chaque réponse est gardée par case tant que la
partie (son modèle), le bloc en main et le niveau ne changent pas : glisser la vue ne teste que les cases
qui entrent à l'écran ; après une pose, les anciennes réponses restent dessinées le temps que les cases
soient testées de nouveau. Les tests se font `CONSTRUCTIBLE.budgetMs` au plus par image, dans un lot
(`enLot`, js/engine/blocs.js) : la partie ne change pas pendant ces tests, les cases couvertes par les meubles
et les pièces closes ne sont calculées qu'une fois (≈ 0,15 → 0,007 ms la case sur ordinateur).

Mesuré avec la partie du jour 54, en simulant un téléphone (Pixel 7, zoom ≈ 3,3 : ≈ 320 cases à l'écran) à
4 × de ralentissement, sur 3 s : en glissant la vue, 1 155 → 59 ms passées sur les cases blanches (la pire
image : 286 → 119 ms) ; à l'ouverture de Construire, 279 → 74 ms (la pire image : 810 → 525 ms, le reste
est le calcul des conseils des pièces, une fois).

## Les conseils des pièces et les pièces closes : l'extérieur parcouru une fois

Les pièces closes (`piecesCloses`) et les conseils du mode Construire (`conseilsPieces`, js/engine/blocs.js)
partent des cases voisines de chaque mur et s'étendent jusqu'à trouver une pièce fermée, ou l'extérieur
(un bord du monde, plus de PIECE_MAX cases). L'extérieur était parcouru de nouveau, jusqu'à PIECE_MAX
cases, depuis chaque mur qui le touche. Désormais, une étendue qui arrive sur une case d'une étendue
ouverte déjà vue est ouverte elle aussi (une pièce close ne touche aucune autre étendue), sans tout
reparcourir ; les cases des blocs qui ferment sont relevées une fois (un Set). Les résultats sont les
mêmes (vérifié sur la partie du jour 54). Sur ordinateur (médianes) : pièces closes 21 → 13 ms, conseils
39 → 14 ms ; à 4 × de ralentissement, à l'ouverture de Construire, conseils 272 → 50 ms.

Leurs étiquettes sur la carte (« Maison · 2 couchages ») sont des textes nets, chers à dessiner : seules
celles près de l'écran sont faites, les autres quand la vue s'en approche (`syncConseilsTextes`,
js/carte/ferme/chantier.js) : 119 → 31 ms à l'ouverture, à 4 × de ralentissement.

## Construire très lent sur le téléphone : la mesure sur l'appareil, la scène allégée

Sur le téléphone du joueur, avec la partie du jour 54 : 12 s pour ouvrir Construire, 21 s pour poser un
bloc. La simulation (ordinateur à 4 × de ralentissement) en donne trente fois moins : elle dessine sans
processeur graphique et son processeur est plus rapide. D'où :

- **La mesure sur l'appareil** (mode test › 📏 Mesures › « Mesurer Construire », js/ui/mesures.js) : le jeu
  fait seul les gestes de Construire (l'ouvrir, attendre, poser un bloc près du centre de l'écran, prendre la
  gomme, l'effacer, reposer la gomme, fermer). Pour chacun : le délai jusqu'à l'image affichée après lui,
  les images des secondes suivantes, les tâches longues, et le temps passé par poste (js/ui/chrono.js :
  le rendu de l'interface, le modèle de la carte, sa mise à jour, la commande du moteur, la sauvegarde,
  chaque méthode de la scène de la carte, le dessin de Phaser). « Copier le rapport » le copie.
- **La scène allégée** (`cullScene`, js/carte/ferme/decor.js) : le masquage hors de la vue ne couvrait que le
  décor (arbres, rochers, touffes, blocs) ; il couvre maintenant toutes les images de la scène (les sols
  posés, les dessus des murs, les cultures, la terre, les bêtes, les abeilles…), revu quand la vue bouge et
  toutes les 300 ms. Avec la partie du jour 54 : 2 040 → 622 objets dessinés par image, 560 → 175 appels de
  dessin (Pixel 7 simulé).
- **Par geste** : les étiquettes des pièces gardées d'un dessin à l'autre (seules celles qui changent sont
  refaites) ; reprendre un mur ne recalcule les pièces (« mélange » de deux pièces, étage en péril) que s'il
  touche une pièce close, ou borde la pièce de l'escalier.

## Le filet de sécurité du sol : ≈ 250 ms toutes les 3 s sur le téléphone

Premier rapport « Mesurer Construire » du téléphone du joueur (Android 10, 8 cœurs, 8 Go ; la partie du
jour 54), après l'allègement de la scène : 60 images par seconde (médiane 17 ms) ; ouvrir Construire 26 ms,
poser un bloc 155 ms, la gomme 158 ms, effacer 165 ms. Il restait, dans chaque geste, une image de
≈ 250 ms : `repairGround` › `groundWiped`, le filet de sécurité qui vérifie toutes les GROUND_CHECK_MS
(3 s) que le navigateur n'a pas vidé les canevas du sol. Il lisait trois points de chacun des ≈ 30
morceaux : sur un téléphone, chaque lecture rapatrie le canevas de la mémoire graphique. Désormais, le filet
ne lit que MORCEAUX_VERIFIES morceaux (2), à tour de rôle (le navigateur les vide tous à la fois : deux
suffisent à le voir) ; au retour de la page au premier plan (`visibilitychange`), là où le vidage arrive,
tous sont vérifiés à l'image suivante.

## Le sol relu une fois par morceau, les lanternes et les rives (2026-11-12)

Rapport « Mesurer 30 s » du téléphone (la ferme, la partie du jour 75, économie à 30 images par seconde) :
36 % d'images lentes, 25 tâches longues ; les pires images venaient de `regions` (165 ms), `fond` (148 ms),
`herbes` (99 ms) et `traces` (86 ms ; 56,6 ms/s en moyenne). Les trois derniers relisaient le sol peint
(`getImageData` sur les canevas du sol) : une trace de pas, un pixel à chaque case nouvelle (et toutes à
nouveau dès qu'un morceau du sol était repeint) ; les touffes au pied des murs, leur rectangle ; le filet de
sécurité, trois points de deux morceaux toutes les 3 s. Sur un téléphone, chaque lecture rapatrie le
canevas de la mémoire graphique, quelle que soit sa taille.

- `lireSol` (`js/carte/ferme/sol.js`) lit chaque morceau en entier, une fois, et garde ses pixels tant qu'il
  n'est pas repeint (`m.lu`, 24 morceaux au plus, ≈ 256 Ko chacun) ; le filet de sécurité lit un morceau en
  une fois (au lieu de trois), et sa lecture sert de copie.
- `stepLanterns` (`chantier.js`) ne parcourt plus tous les blocs (711 sur cette partie) à chaque image : la
  liste des lumières est refaite quand les blocs changent (`blocsN`).
- `stepRives` (`js/carte/eau.js`) : loin de toute étendue d'eau, plus de recherche de l'eau autour des pieds.

Chromium, la même partie, 15 s de marche sur la ferme avec un morceau du sol repeint en route, avant →
après : lectures des canevas du sol 56–61 → 19–20 (celles qui restent : le filet de sécurité et la
première lecture de chaque morceau) ; touffes identiques au pixel près ; `stepLanterns` (ralenti ×4)
4,2–5,7 → 2,6–3,1 ms/s. Le gain sur les traces et les touffes ne se voit pas dans Chromium (relire y
est presque gratuit) : à vérifier sur le téléphone.

## Près des automates, sur la partie du jour 75 (un étang, les chaînes, le délestage)

Le joueur trouvait le jeu lent en s'approchant de ses automates (trois chaînes de production, une botteleuse,
le distributeur ; 696 blocs). Mesuré sur sa partie, dans Chromium (écran de téléphone 393 × 873, processeur
ralenti 4 fois, sans processeur graphique : seules les comparaisons comptent), 8 s par situation :

| Images par seconde | Loin (40 cases) | En marchant vers eux | Tout près |
|---|---|---|---|
| Avant | 15,2 | 13,2 | **3,8** |
| Après | 16,8 | 14,1 | **8,9** |

- **L'étang au sud des automates** (341 cases, sous l'eau vivante) était repeint en entier, sa rive recalculée
  (`eauRive`), à chaque image de ses tuiles animées : 4,2 s de calcul sur 8 s, dès que son bord entrait dans la
  vue. Comme l'eau du grand monde, un étang sous l'eau vivante n'est plus repeint (`stepTileAnims`,
  js/carte/ferme/sol.js) : le shader le fait onduler, ses tuiles ne changent plus d'image (sur un même coin
  d'étang, 519 pixels bougent en 0,4 s au lieu de 1 302).
- **Les reflets** (`stepReflets`, js/carte/eau.js) passaient en revue toutes les images de la scène (≈ 4 000) à
  chaque image : les images près de l'étendue sont relevées toutes les `miroir.liste` ms (500), à `miroir.marge` px
  près (64) ; 750 → 324 ms sur 8 s.
- **Les grenouilles** (js/son.js, 4 fois par seconde) cherchaient l'eau la plus proche dans toute l'eau
  chargée : elle est rangée dans une grille de 10 cases, seuls les 9 carrés autour du personnage sont regardés
  (≈ 290 ms sur 8 s → rien de mesurable).
- **Les chaînes qui tournent** (mesuré sur une ferme d'essai : la ferme construite et 8 chaînes avec réservoir)
  changeaient le modèle de la carte plusieurs fois par seconde, et toute la carte se resynchronisait
  (les blocs, les ombres du soleil) : quand seules les machines changent (`chaines`, `botteleuses`,
  `distributeurs`), elles seules sont refaites (`syncMachines`, js/carte/ferme/modele.js ; js/farm-stage.js
  `changements`). En 30 s : ≈ 63 → 6 synchronisations complètes.
- **Le délestage** arrêtait et relançait les machines plusieurs fois par seconde quand la batterie oscillait
  autour de 10 % (le panneau la remonte, une chaîne la vide) : en pause, elles ne repartent qu'au-dessus de
  15 % (`delestage.reprise`, data/techtree.json ; `state.flux.delestage`, décidé une fois par pas).

Ce qui reste près de l'étang est surtout le dessin de l'eau vivante (le shader, les reflets), fait ici par le
processeur faute de processeur graphique ; à mesurer sur le téléphone (📏 Mesures › « Mesurer 30 s »).

- **L'eau vivante refondue** (fiche 24, étapes 1 à 4, `js/carte/eau.js`) : une étendue n'est plus qu'un objet
  de scène, son shader. Les vaguelettes glissent dans le shader (`fract((p + t·v) / 64)` sur une texture faite
  une fois) : plus de `DynamicTexture` redessinée à chaque image. La rive et les reflets sont lus par le shader
  (`uRive`, `uRefl`) : plus d'image de terre, plus d'image de reflets ni de filtre Displacement, plus de masque
  `erase`. La texture des reflets n'est redessinée que si son empreinte (place, image, sens, opacité de chaque
  objet reflété ; les ronds) a changé : zéro rendu hors-écran tant que personne ne passe au bord. Les
  scintillements sont tirés d'un hachage dans le shader : plus de sprites en mode ADD. Sur le téléphone
  (relevé du 2026-11-08, ci-dessus) : 52,9 images/s, 2,2 % de lentes, la plus longue 150 ms (482 ms le
  2026-11-04) — le budget tient avec une ferme presque deux fois plus grande ; reste à mesurer tout près de
  l'étang des automates et sur la côte (avant : 8,9 ips tout près, Chromium sans carte graphique).

## Les traces de pas (`js/carte/ferme/traces.js`)

Qui marche (le personnage, sa famille, les habitants des hameaux, les invités, les autres joueurs) laisse
ses pas ; le cheval monté, ses fers en U. Pour que l'effet coûte peu :
- **Qui marche** est relevé une fois par seconde (les images marquées `personnage`, celles des autres joueurs,
  la couche de dessous du cheval monté), pas à chaque image ; à chaque image, seules celles-là sont suivies.
- **Une trace est une image** prise dans une réserve de 80 (40 en qualité « économie ») : la plus vieille
  resservant, rien n'est créé en continu ; ses formes (semelle, herbe couchée, fer, dans les quatre sens)
  sont de petites textures faites une fois. Elles pâlissent 5 fois par seconde, s'effacent en 20 s.
- **Le sol d'une trace** (herbe, eau, sol meuble) est lu dans le sol peint une fois par case, tant que le
  sol n'est pas repeint.

Mesuré dans un hameau (17 personnages suivis, la réserve pleine), Chromium, écran de téléphone, sur 15 s : 
`stepTraces` prend 0,05 ms par image en moyenne (95 % des images : 0,2 ms) ; à 4 × de ralentissement,
0,4 ms en moyenne, 1,7 ms pour 95 % des images, 6 ms au pire (le relevé, une fois par seconde).

## L'herbe et les petites plantes qui penchent (`js/carte/ferme/marcheurs.js`)

L'herbe haute de la ferme, les roseaux, les massettes et les petites plantes du grand monde (fleurs, touffes,
bruyère, fougères… : `penche`, data/monde.json), les massifs semés penchent quand quelqu'un les traverse : le
personnage, les habitants, les bêtes (`CarteKit.herbes`). Les petites plantes qui penchent ne sont plus peintes
dans le sol : elles ont leur image, par blocs près de la vue, comme les plantes hautes. Pour que l'effet coûte peu :
- **Qui marche** vient du relevé des traces de pas (une fois par seconde, dans le même passage sur les images
  de la scène : `tracesMarcheurs`, `tracesBetes`) ; leurs pieds sont lus une fois par image (`marcheurs()`),
  pour toutes les sortes de plantes.
- **Une plante ne change d'image** que quand elle penche (5 images de sa planche) ; sinon, rien.

Mesuré dans une prairie du grand monde (234 plantes qui penchent près de la vue, 11 marcheurs), Chromium, écran
de téléphone, en marchant 10 s : `stepVegetation` 0,03 ms par image en moyenne, 0,1 ms pour 95 % des images,
0,5 ms au pire.

## Les portes qui s'ouvrent (`js/carte/ferme/portes.js`)

Les portes des murs horizontaux (la ferme, les hameaux) s'ouvrent quand quelqu'un passe. Leurs images
ouvertes (entrouverte, ouverte) sont faites une fois par image de porte fermée, d'après elle ; une porte
ouverte est une image posée par-dessus la fermée. Les portes de la scène sont relevées une fois par seconde,
dans le même passage sur les images de la scène que qui marche (traces.js, `releveMarcheurs`) : deux passages
séparés faisaient des pointes de 8 à 9 ms à 4 × de ralentissement. À chaque image, chaque porte relevée ne
regarde que les personnages suivis.

Mesuré dans le même hameau (14 portes, 17 personnages), à 4 × de ralentissement, sur 15 s : `stepPortes`
0,16 ms par image en moyenne, 0,9 ms pour 95 % des images, 3,1 ms au pire. `stepTraces`, qui fait maintenant
le relevé commun : 0,5 ms en moyenne, 3,5 ms pour 95 % des images, 8,8 ms au pire (une image par seconde ;
d'une mesure à l'autre, ces pointes varient du simple au double).

## Le sol mouillé et les flaques (`js/carte/ferme/flaques.js`)

Sous la pluie, le sol fonce (un voile sur la vue, sous les planchers et l'eau) ; après 10 s de pluie, des
flaques se forment sur la terre et les chemins, loin de leurs bords (la case, ses huit voisines et les deux
d'après, à gauche et à droite, sont du chemin : jamais sur la bordure chemin-herbe), éparses (jamais deux à
moins de 5 cases, ni alignées à moins de 10), avec des ronds de pluie. Pour le coût :
- **Le sol des cases** près de la vue est lu d'un coup, un pixel par case (les morceaux du sol réduits au plus
  proche, `solDesCases`), et non par `lireSol` (un grand rectangle, 10 à 17 ms d'une seule image) ;
- **les cases possibles et leurs tirages** sont faits une fois dans deux tableaux, puis comparés ; revus quand la
  vue a bougé de 4 cases ;
- **les images des flaques** (une par flaque, sa forme dessinée une fois) sont faites deux par image au plus.

Mesuré (Chromium, écran de téléphone, 35 s de pluie dans un hameau) : 0,04 ms par image en moyenne, 0,1 ms pour
95 % des images, 7 ms au pire (la première fois, quand les flaques paraissent). À 4 × de ralentissement, sur la
lande : 0,16 ms en moyenne, 0,7 ms pour 95 % des images ; revoir les flaques quand la vue bouge prend ≈ 7 ms,
une pointe à 27 ms quand elles paraissent.

## Les brins d'herbe sous les pas (`js/carte/ferme/brins.js`)

À chaque pas posé sur l'herbe (traces.js), deux brins légers sautent derrière le talon (un par fer du cheval).
Une réserve de 30 images (16 en « économie ») ; mesuré dans un hameau (17 personnages), à 4 × de
ralentissement : `stepBrins` 0,02 ms par image en moyenne, 0,1 ms pour 95 % des images, 1,3 ms au pire.

## L'éclat d'une graine semée (`js/carte/ferme/eclats.js`)

Quand le personnage sème, un anneau de lumière verte s'élargit sur la terre et trois étincelles montent (0,9 s).
Deux Graphics par éclat, défaites à la fin : rien ne reste, rien ne tourne entre deux semis.

## La goutte de miel des ruches pleines (`js/carte/ferme/miel.js`)

Sous chaque ruche pleine sur l'écran, une goutte se forme, tombe et s'écrase, toutes les 4 à 9 s (tirées à
chaque fois, jamais à moins de 0,8 s de la prochaine d'une autre ruche). Les ruches pleines sont relevées dans
le même passage que qui marche et les portes (traces.js) ; une Graphics par ruche, redessinée seulement
pendant sa goutte.

## Le chemin : son décor et ses gravillons (`js/carte/ferme/gravier.js`)

Le décor (des gravillons, de petits creux, parfois une touffe d'herbe ou une pierre plate) est peint dans le
sol, avec lui (sol.js : peindreSol, paintMonde) : rien ne tourne ensuite. Les cases de chemin sont reconnues
par leurs tuiles, sans lire le sol peint. Mesuré sur 20 morceaux du sol (256 px) : 0,045 ms en moyenne par
morceau (0,2 ms au plus), pour 1,1 ms de peinture du morceau.

Sous les pas sur un chemin, trois gravillons sautent et un peu de poussière s'écarte (deux gravillons pour un
fer du cheval). Des réserves de 36 gravillons et 42 grains de poussière (la moitié en « économie ») ;
mesuré en marchant sur le chemin (une seule personne, ralenti) : `stepGravillons` 0,015 ms par image en
moyenne, 0,1 ms pour 95 % des images, 0,2 ms au pire.

## La cadence et la boucle unique (fiche 25)

Mesuré dans Chromium (sans carte graphique, rendu logiciel), la sauvegarde du jour 75 migrée, la vue
immobile puis un doigt posé (la manette) ; « rAF » : les `requestAnimationFrame` demandés par seconde.

| | Images par seconde | rAF par seconde | Heures de jeu en 4 s (attendu : 0,134) |
|---|---|---|---|
| Avant (main) | 28 | 83 à 87 (trois boucles) | 0,133 |
| Après | 28 | 28 (une seule) | 0,133 |

Cette partie est trop lourde pour que le rendu logiciel atteigne le plafond ; le plafond lui-même, mesuré
avec une scène vide qui passe par `js/carte/jeu.js` (3 s, temps donné à la scène / temps réel) :

| Écran | Qualité | Rien ne bouge | Ça bouge |
|---|---|---|---|
| 60 Hz | normale | 60 images/s, 3 015 / 3 017 ms | — |
| 60 Hz | économie | 30 images/s, 3 033 / 3 033 ms | 60 images/s, 3 016 / 3 017 ms |
| non plafonné (≈ 270 Hz) | normale | 51 images/s (plafond 60), 3 019 / 3 019 ms | — |
| non plafonné | économie | 27 images/s (plafond 30), 3 032 / 3 032 ms | 51 images/s, 3 001 / 3 001 ms |

L'option `fps: { limit: 60 }` de Phaser 4.2.1, mesurée de la même façon avant la correction : 60 images/s
mais 5 557 ms donnés à la scène pour 3 017 ms réels sur un écran à 60 Hz (le jeu 1,8 fois trop vite), et
3 670 pour 3 015 sur l'écran non plafonné. `powerPreference: 'low-power'` n'est pas posé : son effet ne
se mesure que sur le téléphone de référence.

## Le décor loin de la vue hors de la liste d'affichage (fiche 26)

Phaser triait et parcourait à chaque image toute la liste d'affichage (≈ 4 600 images au jour 75, dont
≈ 600 près de la vue). Le décor fixe loin de la vue passe dans un calque caché (`decor.js`, `cullScene`).
Rendu + `cullScene` par image (Chromium, sans ralenti) : ferme 2,66 à 2,77 ms → 2,11 à 2,56 ms ; grand
monde 1,68 à 1,73 ms → 0,98 ms. Les mesures qui ont fait écarter les Layers : `docs/fiches/26-layers-de-la-scene.md`.

## Les shaders préparés d'avance (fiche 27)

Au premier passage à la mer, Phaser compilait et liait 5 à 6 programmes (le shader de la mer, des variantes
du lot d'images par nombre de textures), 30 à 90 ms d'appels WebGL dans une image (Chromium). Ils se
préparent maintenant pendant les temps morts après le chargement (≤ 5,5 ms par tâche) : au premier passage
à la mer, 0 programme compilé. La pluie (≈ 0,1 ms par image) et les allocations (≈ 4,4 Ko par image),
mesurées, n'ont pas été touchées : `docs/fiches/27-pluie-shaders-allocations.md`.

## Le rattrapage hors ligne, 10 fois plus rapide (fiche 28)

Sur la partie du jour 75 (696 blocs, une station de robot, trois chaînes), le rattrapage d'une absence de
8 h prenait 1,47 s dans Node, 6,6 s dans Chromium ralenti ×4 (et non 17 ms comme mesuré plus haut sur une
petite partie) : `robotStation` parcourait tous les blocs plusieurs fois à chacun des 5 760 pas. La station
figée le temps d'un pas et du rattrapage : 148 ms dans Node, le même état à l'octet près. Le chargement
après 8 h d'absence, ralenti ×4 : 16,0 s → 11,0 à 12,1 s.

## La teinte de l'herbe haute, 3 fois plus rapide (fiche 29)

`tintTallGrass` peignait chaque région entière pour lire 16 × 6 px sous chaque touffe : elle ne peint plus
que les cases sous les touffes et ne relit que leurs fenêtres. Ralenti ×4, la partie du jour 75 : ≈ 930 ms
→ ≈ 310 à 350 ms, les mêmes teintes pour ses 4 267 touffes. La peinture des morceaux de sol, mesurée
(≈ 0,27 s ralenti), reste sur le fil principal.

## L'ordonnanceur de la scène (fiche 33)

`update` de la carte est une table de systèmes nommés, chacun à sa cadence (`js/carte/ordonnanceur.js`) : ce
qui décide à 10 Hz, ce qui relève à 2 Hz, ce qui se voit bouger à chaque image. 📏 note le temps de chaque
système (« système : <nom> »). Mesuré sur la partie du jour 75 (Chromium, 3 × 15 s, contre la version d'avant) :
`update` par image au ralenti ×4, 10,39 → 9,99 ms sur la ferme, 11,20 → 10,68 ms dans un hameau ; sans
ralenti, 2,26 → 2,17 et 2,71 → 2,34 ms. Les plus lourds restent le tri du décor (≈ 1,5 ms au ralenti ×4) et le
brouillard (≈ 1,4 ms), qui dessinent à chaque image ; les abeilles d'une ruche loin de la vue (0,56 → 0,19 ms)
et les rouges-gorges (0,34 → 0,19 ms) ont baissé.

## Les atlas de la carte (piste 4 du chantier « allègement », 2026-11-10)

Voir `docs/chantier-allegement.md`, piste 4. 160 petites images dans deux atlas (`assets/atlas_ferme.png`,
`assets/atlas_meubles.png`, `scripts/carte/atlas.py`). Chromium, la partie du jour 75, de l'appui sur
« Charger » à l'écran de chargement effacé (« carte affichée »), puis aux meubles et bêtes du grand monde
arrivés (`imagesTard`) ; main et la branche, trois fois chacune, en alternance :

| Mesure | Avant | Après |
|---|---|---|
| Images PNG demandées (toutes) | 184 | 32 |
| dont celles de la carte (Phaser) | 167 | 15 |
| Carte affichée, ralenti ×4 | 8,9 – 9,1 s | 8,4 – 9,0 s |
| Meubles et bêtes arrivés, ralenti ×4 | 11,4 – 11,7 s | 8,8 – 9,5 s |
| Carte affichée, sans ralenti | 3,0 s | 2,8 s |
| Meubles et bêtes arrivés, sans ralenti | 4,1 s | 3,1 s |
| Mémoire de la carte graphique (ces images) | 3,4 Mo (154 textures) | 5,0 Mo (2 atlas) |
| Octets à télécharger (ces images) | 193 Ko | 200 Ko |

Au pixel près : les mêmes cases et les mêmes pixels pour les 154 clés ; dessinées à zoom non entier, 0,12 %
des pixels tombent sur le pixel voisin de l'image (une lecture « au plus proche » pile entre deux pixels :
`docs/allegement-4-atlas.png`). Pas mesuré sur le téléphone de référence : le gain y est à attendre surtout
sur le nombre de requêtes et d'envois à la carte graphique (≈ 150 de moins).

## Les cadences : veilleurs et objectifs (piste 5 du chantier « allègement », 2026-11-10)

Voir `docs/chantier-allegement.md`, piste 5. Les objectifs du chapitre revus chaque seconde (et au pas qui
suit un geste) au lieu de chaque tick ; les veilleurs de la page au tick au lieu de chaque image.

Le moteur, en Node (la ferme d'essai `testFermeConstruite`, le banc du chantier) :

| Mesure | Avant | Après |
|---|---|---|
| `tick(0,2 s)`, en moyenne | 211 µs | 90 µs (− 58 %) |
| dont `chapterProgress` (une fois par seconde désormais) | 158 µs par pas | 158 µs par seconde |

La page, dans Chromium (la partie du jour 75, ralenti ×4 du processeur, 20 s, deux passages de chaque ;
main et la branche avec les mêmes postes de mesure) :

| Poste | Avant | Après |
|---|---|---|
| « interface : veilleurs », passages par seconde | 15,8 – 16,4 (chaque image) | 5 |
| « interface : veilleurs », ms par seconde | 4,6 – 5,2 | 1,4 – 2,2 |
| « moteur : tick », ms par seconde | 8,4 – 9,3 | 8,2 – 8,7 |

Le tick de cette partie ne baisse pas : ses objectifs coûtent peu (`chapterProgress` 1,6 µs en Node, remise
au chapitre 5, contre 158 µs sur la ferme d'essai) ; son coût, ≈ 1,7 ms au ralenti ×4, est le pas de la ferme
(les chaînes, l'étang, les automates). Les annonces (la fin de chapitre, la nuit à 22 h, « Farine : prêt ! ») arrivent au
même moment sur main et sur la branche, au chargement près.

## Le sol en objets GPU de Phaser 4 : l'essai (fiche 34)

L'essai (retiré depuis : voir l'historique git, fiche 34) : le sol d'une région du grand monde en `TilemapGPULayer`, ses
petites plantes en `SpriteGPULayer`. Chromium (rendu logiciel), la partie du jour 75, chargement puis 20 s de
marche (ouest puis sud) :

| | chargement ×4 | sol peint en marchant ×4 | images en 20 s ×4 (médiane) | mémoire du sol |
|---|---|---|---|---|
| près de la ferme, canevas | 7,6–8,1 s | 177–200 ms | 445 (33 ms) | 5,3 Mo de canevas |
| près de la ferme, sol GPU | 8,8–9,4 s | 41–51 ms | 457–459 (33 ms) | 4,0 Mo + planche 13,3 Mo |
| en forêt, canevas | 9,0–10,9 s | 76–108 ms | 263–320 (50–67 ms) | 3,2 Mo |
| en forêt, sol GPU | 8,6 s | 0 ms (régions faites au chargement) | 437 (33 ms) | 0,2 Mo + planche 13,3 Mo |
| en forêt, sol et décor GPU | 8,9–11,0 s | 0 ms | 176–247 (67–100 ms) | 0,2 Mo + planche 13,3 Mo |

Sans ralenti, près de la ferme : chargement 2,5 → 2,7 s, sol peint 50 → 24 ms, 60 images par seconde dans les
deux cas. Décision : `docs/architecture-phaser.md` (« Les objets GPU de Phaser 4 ») ; la suite : fiche 35.

Sur le téléphone de référence (Android 10, Chrome 156, qualité « économie », fiche 35), « Mesurer 30 s » en marchant
dans le grand monde : le sol peint 55,4 images par seconde (0,4 % de plus de 34 ms, la plus longue 898 ms) ; le sol
GPU 32,4 (4,6 %, 3 226 ms) ; le sol et le décor GPU 30,9 (4,2 %, 3 874 ms). Le sol GPU est écarté.

## L'île à bâtir : un village de quinze (fiche I9g, 2026-11-15)

Le protocole, dans le dépôt : `node scripts/cout-performances.mjs [--racine <une autre copie du dépôt>] [--parties
<dossier>]` (le moteur et le serveur sur Node : les trois parties de référence, l'empreinte de chaque état final) et
`node scripts/mesure-scene-ile.mjs [--racine …]` (la scène dans Chromium, le processeur ralenti ×1, ×4, ×6). Les parties
de référence : l'île du joueur automatique (graine 1, « applique ») à 5 villageois (jour ≈ 41), à 9 (jour 161 : il n'en
fait pas venir plus, faute de maisons), et 15 (celle de 9 plus six maisons bâties, une tâche et son outil à chacun). Avant :
la base 9a646ed (I9f) ; après : I9g, sur les mêmes parties, la même machine.

**Le moteur** (ms ; le pas du monde : 720 pas, cinq journées ; le solo : `tick` d'une seconde, trois journées) :

| Villageois | Pas de jour (p99) | Pas de nuit | Minuit (max) | Alarme de 120 pas | Tick solo (p99) | Minuit solo | Contrôle d'un `bloc.reprendre` |
|---|---|---|---|---|---|---|---|
| 5, avant | 1,61 (3,2) | 0,48 | 9,6 (10,2) | 208 | 1,47 (6,1) | 14 | 0,30 |
| 5, I9g | 1,67 (5,0) | **0,20** | **6,6** | 181 | **0,58** (1,8) | **4,7** | **0,09** |
| 9, avant | 3,35 (6,2) | 0,95 | 23,5 (24,9) | 376 | 3,63 (13,5) | 34,6 | 0,42 |
| 9, I9g | **2,07** (4,7) | **0,22** | **3,8** (4,7) | **199** | **0,83** (2,7) | **4,0** | **0,09** |
| 15, avant | 5,82 (28,6) | 1,85 | 64,1 (68,5) | 775 | 7,66 (58,1) | 65,2 | 0,95 |
| 15, I9g | **3,24** (19,3) | **0,35** | **5,8** (8,3) | **388** | **1,31** (8,2) | **7,1** | **0,11** |

Les mêmes états, octet pour octet : l'empreinte (sha1 du JSON) de chaque partie après les 720 pas, après l'alarme et
après les trois journées en solo est la même avant et après ; le CSV et le graphique de `node scripts/simulate.mjs`,
avec et sans `--village`, et la sortie de `--vocations` sont identiques à ceux de la base (`cmp`).

Ce qui a changé (`js/engine/blocs.js`, docs/jeu.md « Les performances ») : le lot d'I9d (ce qui parcourt tous les blocs
posés, relevé une fois par pas) couvre aussi le `tick` de la page, le pas de la ferme (le rattrapage hors ligne) et la
nuit (`advanceNight`, `runNight`) ; les pièces closes se reconnaissent sans refaire le texte de tous les blocs ; les
maisons des villageois sont relevées d'un coup, et non une fois par boîte ; le quai, le nombre de blocs et de sols, les
cases devant un comptoir sont gardés le temps d'un pas.

**Le serveur et la copie** (15 villageois) : la copie remise à jour 6 à 8 ms au serveur (`remplacer`), 3 à 4 ms chez
le joueur pour refaire la confirmée et la locale (sans la scène) ; la copie du monde 143 Ko après cinq journées (98 Ko
à 5) ; un monde d'avant mis à jour à son réveil 0,47 à 0,50 s (le lieu du port tiré du plan de la graine en fait
l'essentiel : une fois par monde, laissé tel quel).

**La scène** (Chromium sans processeur graphique : le rendu logiciel, qui pèse plus qu'un vrai téléphone ; l'île de 15
ouverte en solo vers 10 h, le village au travail à l'écran, 412 × 860 ; 8 s d'images après le chargement) :

| Appareil émulé | Chargement | Image médiane / p99 | Images par seconde | Tas JS | La copie remise à jour (setState, refresh, l'image suivante) |
|---|---|---|---|---|---|
| bureau, avant | 3,0 s | 33 / 67 ms | 35 | 78 Mo | 61 ms |
| bureau, I9g | 3,0 s | 17 / 50 ms | 46 | 117 Mo | 27 ms |
| ×4, avant | 7,4 s | 50 / 100 ms | 17 | 104 Mo | 94 ms |
| ×4, I9g | 7,4 s | 50 / 100 ms | 18 | 104 Mo | 90 ms |
| ×6, avant | 10,1 s | 67 / 117 ms | 13 | 82 Mo | 127 ms |
| ×6, I9g | 10,3 s | 67 / 150 ms | 13 | 93 Mo | 183 ms |

11,9 Mo téléchargés. La scène elle-même n'a pas été touchée : ralentie six fois, dans le rendu logiciel, elle ne tient
pas 30 images par seconde ni avant ni après ; le moteur n'y compte plus guère (le tick d'une seconde : 1,3 ms × 6). La
borne de la fiche (30 images par seconde sur le téléphone modeste) reste à mesurer sur le téléphone de référence (« Mesurer
30 s », le mode test), avec une vraie carte graphique ; les pistes de la fiche (les villageois loin de la vue animés une
image sur deux, les bulles en un layer) sont pour la scène, si la mesure sur l'appareil le demande.

## Le rendu de la page dans un lot (2026-12-15)

**Le constat** : sur une île de 140 jours (≈ 1 000 blocs posés, un grand village, des asperseurs), le jeu tombait à 15
à 20 images par seconde sur le téléphone. À partie égale, la version du 7 décembre coûtait autant que celle du jour
(≈ 33 ms de script par image dans Chromium sans carte graphique, 412 × 900) : ce n'était pas un changement de code,
c'était l'île qui avait grandi. Le profil désignait `asperseursPoses` (`js/engine/ile/asperseur.js`), à lui seul
≈ 7 % du temps : le rendu de la page (`js/ui/render.js`, jusqu'à 5 fois par seconde) demandait pour **chaque parcelle**
si elle est sous un asperseur (`stageModel`, la terre mouillée), et hors d'un lot chaque question reparcourait tous les
blocs posés ; de même `memesBlocs`, `calculerLocaux`, `calculerCouvertes`. Un coût en parcelles × blocs, qui grandit
avec l'île.

**Ce qui a changé** : `render()` fait tout le rendu dans un seul lot (`enLot`, `js/engine/blocs.js`) : un rendu ne
change pas la partie, ce qui parcourt les blocs posés n'y est relevé qu'une fois. Vérifié avec `reglerLots({ verifier:
true })` pendant les rendus de la même partie : aucun résultat gardé n'a changé pendant un lot.

**La mesure** (la même partie, vers 10 h, 10 s d'images après le chargement) : le script par image passe de ≈ 33 ms à
≈ 16 ms (le soir, 21 h : de ≈ 33 à ≈ 16 ms aussi) ; le reste de l'image est le rendu logiciel, sans rapport avec un
vrai téléphone.

## L'eau par petits bouts, la densité d'un téléphone (2026-12-15)

**Le constat** (le rapport « 📏 Mesures » du téléphone de référence, la même île, qualité « normale » choisie dans les
Options) : 13 images par seconde, 37 % d'images lentes, et trois images de 1,5 à 1,9 s, toutes dans le système `eau`.
En « normale », la mer a son eau vivante : chaque bloc d'eau du monde (256 × 256 px) qui entre dans la vue calcule sa
rive, sa berge, sa distance à la terre (`eauRive`, `js/carte/eau.js`) d'un seul coup, 25 à 80 ms dans Chromium sur un
ordinateur, plus d'une seconde sur le téléphone. Le reste du temps : le modèle de la carte (125 ms par rendu, mesuré
avant le rendu dans un lot, ci-dessus) et un canvas dessiné à la densité 2,53 de l'écran.

**Ce qui a changé** :
- l'eau d'un bloc du monde se fait par petits bouts : `eauRiveEtapes` (et `champEau`, `distance`, `eauBerge`) sont des
  générateurs qui rendent la main entre deux passes et toutes les 32 rangées ; `eauAvance` leur donne `EAU_BUDGET_MS`
  (4 ms) à chaque image, un bloc à la fois. D'ici là, le bloc garde ses tuiles animées ; fini, son shader se montre
  (`eauMontre`). Un bloc qui sort de la vue avant d'être fini est abandonné (`eauAbandon`). Les étangs de la ferme et
  les bassins, petits, se font toujours d'un coup (`eauRive` mène le générateur au bout) ;
- un téléphone en « normale » dessine le canvas à la densité 2 au plus (`CarteKit.ratio`, `js/carte/kit.js`) : 1,6 fois
  moins de pixels à remplir à 2,53, sans différence visible sur des pixels de jeu de 16 ; un ordinateur ne change pas ;
- les toits, les conseils des pièces et l'état des enclos sont gardés le temps d'un lot (`memoEnLot`) : leur clé (le
  texte de tous les blocs, ≈ 12 000 caractères) n'est plus refaite à chaque appel du rendu. La journée du village, elle,
  change pendant un pas du moteur (vérifié par `reglerLots({ verifier: true })`) : elle reste hors du lot.

**La mesure** (Chromium sans carte graphique, 412 × 900, en faisant le tour des côtes de l'île) : la pire image du
système `eau` passe de ≈ 80 ms à ≈ 19 ms. Le modèle de la carte, dans un lot : ≈ 6,5 ms par rendu. Le gain sur le
téléphone est à mesurer avec « 📏 Mesures ».

## Le rendu étalé, les herbes par petits bouts, le tri presque rangé (2026-12-16)

**Le constat** (le rapport du téléphone de référence après les deux corrections ci-dessus, qualité « normale ») : 52,7
images par seconde, mais 8,1 % d'images lentes (budget : 5 %). Le rendu régulier de la page, 5 fois par seconde,
faisait d'un coup le modèle de la carte et son envoi à la scène (≈ 20 ms) : à 53 images par seconde, presque toutes
les images lentes. Une image de 177 ms dans le système `herbes` : une région du sol peinte fait refaire d'un coup les
touffes de centaines de sources. Et le tri des images par profondeur, 52 fois par seconde, sur ≈ 1 100 images.

**Ce qui a changé** :
- le rendu régulier (`render(true)`, `js/ui/loop.js`) est étalé sur trois images : la page, puis le modèle de la carte,
  puis son envoi à la scène (`suiteCarte`, `js/ui/stage.js` ; `renderSuite`, `js/ui/render.js`). Un geste (`refresh`)
  fait toujours tout tout de suite, et jette un modèle en attente ;
- les touffes d'herbe à refaire le sont `HERBES_BUDGET_MS` (4 ms) par image au plus (`js/carte/ferme/herbes.js`) : au-delà,
  une source garde ses anciennes touffes, une nouvelle attend l'image suivante (`herbesSuite`) ;
- le tri par profondeur de la scène (`triPresqueRange`, `js/farm-stage.js`) vérifie d'abord la liste ; quelques images
  à reprendre se rangent par insertion, beaucoup par le tri stable du navigateur. Le même ordre qu'avec Phaser.

**La mesure** (Chromium sans carte graphique, 412 × 900, la partie du jour 140, 20 s, le temps de chaque pas de la
boucle) : les pas de plus de 16 ms passent de 81 à 41, le 95ᵉ centile de 20,8 à 16,7 ms, le plus long de 200 à 144 ms.

## Le moteur, niveau 1 de l'audit : la journée du village gardée par ses postes (2026-12-24)

**Le constat** (l'audit du moteur, `scripts/cout-performances.mjs` et un profil) : le travail des villageois prend les
trois quarts du pas du moteur, et son coût grandit comme le carré de leur nombre. La journée du village
(`journeeDuVillage`, `js/engine/villageois-journee.js`) était refaite pour tout le village à chaque action d'un
villageois : sa clé portait `signatureTaches`, qui change pour un arbre abattu, une herbe fauchée. Les parties de
référence « 5 » et « 10 » du protocole ne comptaient qu'un villageois.

**Ce qui a changé** (le jeu ne change pas : les empreintes du protocole sont les mêmes, octet pour octet) :
- la clé de la journée porte ce que la journée lit du travail : qui travaille, et à quels postes (`signatureTravail`),
  refait seulement quand la clé, `signatureTaches`, le sol de l'île, les outils du joueur ou les salaires changent ;
- les créneaux de travail de chacun (`heuresDeTravail`, `js/engine/taches.js`) relevés une fois par journée calculée ;
- les cibles d'une tâche triées après le filtre du rayon, chaque distance comptée une fois ; les touffes d'herbe rangées
  par rangée de la carte ;
- la place et le comptoir du port (`caseDe`, `js/engine/ile/village.js`) gardés par la version des blocs ; l'empreinte
  autour du port (`calculerEmpreinte`) lit les seules cases posées ; la pousse (`growDue`) ne recopie plus les parcelles ;
  les achats du coffre commun ne trient plus le coffre par nom ;
- le protocole complète les villages de 5 et de 10 (`village`, `scripts/cout-performances.mjs`).

**La mesure** (Node, machine de travail, deux passages chacun ; sur le téléphone : à mesurer) :

| Village | Pas en ligne, moyenne | 99ᵉ centile | Pas solo, moyenne | 99ᵉ centile | Alarme de 120 pas |
|---|---|---|---|---|---|
| 5 | 2,5 → 2,3 ms | 21 → 18 ms | 0,50 → 0,41 ms | 7,0 → 5,5 ms | 246 → 199 ms |
| 10 | 4,4 → 3,7 ms | 23 → 21 ms | 1,12 → 0,85 ms | 16 → 11 ms | 500 → 367 ms |
| 15 | 6,6 → 5,6 ms | 34 → 32 ms | 1,52 → 1,27 ms | 23 → 18 ms | 795 → 663 ms |

Une journée de jeu (480 pas de 1 s) : 25 villageois, 1 931 → 1 418 ms ; 40 villageois, 3 642 → 2 683 ms (− 26 %).

**Ce qui reste** (niveaux 2 et 3 de l'audit) : les pics viennent de plusieurs actions dans un même passage des tâches,
chacune refaisant les postes des autres. Le cache des postes (`postesDe`) a une clé grossière : la cueillette du jour
y est comptée, pas désignée, et un cache plus grand change le jeu (vérifié) ; il reste à 64 entrées tant que sa clé
n'est pas exacte.

## Le moteur, niveau 2 de l'audit : l'absence derrière l'écran de chargement, les postes par partie (2026-12-24)

**L'absence par tranches, derrière l'écran de chargement.** Au retour sur la page, le temps passé (jusqu'à 8 h) se
rattrapait d'un bloc : ≈ 0,45 s avec 15 villageois sur un ordinateur, la page figée bien plus longtemps sur un
téléphone. Au-delà de 5 minutes d'absence (`RATTRAPAGE_D_UN_COUP_S`, `js/ui/loop.js`), il se fait par tranches de
150 ms (`absenceParTranches`, `js/engine/offline.js`), enchaînées par un `MessageChannel` sans attendre les images,
derrière l'écran de chargement du jeu (`window.Chargement`, jeu.html), pas d'écran à part :

- au démarrage, l'écran est déjà là ; le rattrapage le retient (`retiens()`) : la carte dessinée attend qu'il finisse ;
- au retour sur un onglet resté caché, il revient tout de suite (`montre()`, au `visibilitychange`, avant la première
  image : la carte d'avant l'absence ne se montre pas), sa liane se remplit avec l'absence simulée, et il part une
  image après la fin.

Pendant ce temps, ni le pas de la page, ni les veilleurs, ni les gestes (l'écran prend les appuis), ni le clavier.
Sauvegardée en route, la partie garde l'heure jusqu'où elle est simulée. Les mêmes pas dans le même ordre : la même
partie et le même bilan qu'en une fois (tests/engine/village-lots.test.mjs). Des tranches de 8 ms, une par image,
redessinaient la carte derrière l'écran entre chacune : au démarrage avec 8 h d'absence (CPU ×4), 16,8 s au lieu de
11,4 s ; à 150 ms, 11,5 s, comme d'un bloc.

**L'écran de chargement ne se fige plus.** Il s'animait sur la page : chaque long calcul du chargement (les scripts,
la création de la carte, le rattrapage) l'arrêtait. Au démarrage (CPU ×4, 15 villageois, 8 h d'absence), la houle
restait figée jusqu'à 2,4 s d'un coup. Maintenant :

- la houle se dessine dans un Worker (`OffscreenCanvas`, le même code ; dans la page si le navigateur ne le permet
  pas) ;
- les reflets nacrés du logo et de la liane glissent en `transform` (le compositeur les anime seul) ;
- le site construit (`scripts/build-site.mjs`) ne lance les scripts du jeu (Phaser, la carte, le jeu) qu'après la
  première image de l'écran, fond compris (`Chargement.pret`). Ils sont demandés dès le début
  (`<link rel="preload">`). Avant, le navigateur les exécutait avant de rien peindre, et le Worker n'accroche son
  image à la page qu'à une image de la page.

Mesure : de la première image au départ de l'écran, la houle ne s'arrête jamais plus de 43 ms (30 images par
seconde), même pendant des calculs de 1,4 s. La liane, elle, avance entre deux calculs.

**La mesure du rattrapage seul** (Node, 15 villageois, 8 h) : ≈ 480 ms en tout, soit quatre tranches sur un
ordinateur, une vingtaine sur un téléphone. Le premier pas, les calculs gardés encore vides, prend ≈ 120 ms.

**Les postes par partie.** Le cache des postes (`postesDe`, `js/engine/taches.js`) était partagé entre toutes les parties
en mémoire : deux parties aux mêmes blocs (en ligne, la confirmée et la locale ; une partie d'essai) se prêtaient leurs
postes, et le jeu dépendait de quand le cache se vidait. Chaque partie a maintenant le sien ; aucun poste gardé ne
diffère plus du calcul frais, l'empreinte ne dépend plus de la taille du cache (64, 512 ou 100 000 entrées).

**Pas fait.** `commeLeJoueur` (les copies autour d'une action de villageois) : mesuré, 0,4 % du temps, pas 3,8 %
comme l'estimait l'audit ; le temps est dans l'action elle-même. Une clé de la journée faite une fois par pas : sans
gain mesurable (niveau 1).

## Le moteur, niveau 3 de l'audit : les postes de l'île gardés autour de la maison (2026-12-24)

**Ce qui coûtait.** Après les niveaux 1 et 2, avec 25 villageois, les postes des tâches (`postesDe`, `js/engine/taches.js`)
prenaient encore ≈ 28 % du jour, presque tous ceux du bûcheron, du carrier et du faucheur de l'île. Leur signature
(`signatureTaches`) change à chaque coup donné, chaque arbre abattu, chaque touffe fauchée, n'importe où sur l'île :
tous refaisaient leurs postes, même loin de là.

**Ce qui est fait.** Ces postes sont gardés avec ce qu'ils ont lu :
- le rayon où leurs cibles ont été cherchées autour de la maison (`RAYON`, ou deux fois plus, puis encore) ;
- la version de l'île ;
- les pièces entamées (`state.monde.pris`) et les touffes fauchées (`outils.herbes`).

Ils ne sont refaits que si quelque chose a changé à ce rayon, plus 8 cases de marge (une pièce de plusieurs cases).
Ce qui a changé, on le sait par trois sources :
- les cases de l'île, par le journal de l'île (`casesChangeesDepuis`, `js/engine/ile/vie.js`) ;
- les pièces entamées, par leur identifiant, qui dit où elles sont ;
- les touffes fauchées, par celles qui ont été ajoutées à la liste (dans la journée, on ne fait qu'en ajouter).

Le reste de la signature (le jour, les blocs, les stations, les outils du joueur…) doit être le même ; un journal trop
ancien ou une liste changée autrement les fait refaire.

**Vérifié.**
- Les empreintes du protocole (en ligne, l'alarme, solo, à 5, 10 et 15 villageois) sont celles de `main`, comme celles
  du banc à 15, 25 et 40 villageois.
- Un recalcul de chaque poste gardé a donné le même résultat les 6149 fois.
- Le test : la même partie, octet pour octet, en gardant ces postes ou en les refaisant (`reglerPostes`,
  tests/engine/village-lots.test.mjs). Une marge fausse le fait échouer.

**La mesure** (deux jours, la partie de référence complétée ; le compte des calculs, qui ne dépend pas de la charge de
la machine) :

| Villageois | Postes refaits (bûcheron, carrier, faucheur) | Leur temps |
|---:|---|---|
| 25 | 4054 → 2578 (−36 %) | 729 → 427 ms |
| 40 | 8809 → 4583 (−48 %) | 1447 → 888 ms |

Soit ≈ 10 % du jour à 40 villageois ; le temps total varie trop d'une mesure à l'autre sur cette machine pour un
chiffre plus fin.

**Pas fait.**
- La clé de la journée écrite en partie une fois (les constantes des données) : sans gain mesurable.
- La journée du village en trois couches. Chaque fois qu'elle est refaite (≈ 80 fois par jour à 25 villageois),
  c'est que les postes de 1 à 5 villageois ont vraiment changé. Mais la journée se fait pour tout le village à la
  fois : les créneaux de travail, les sièges des repas, les cases dehors sont pris dans la même table. Les postes
  d'un seul peuvent déplacer les autres, et n'en refaire qu'une partie ne donnerait pas sûrement la même journée.
- La simulation dans un Web Worker : pas avant une mesure sur un téléphone.

## L'écran de chargement : la jauge qui avance seule, le départ sans attendre (2026-12-24)

**Ce qui se voyait sur un téléphone.** La jauge restait à 100 % et l'écran ne partait pas. Mesuré dans Chromium (CPU ×6,
15 villageois), avant cette retouche :
- **Avant 100 %**, la jauge avançait par à-coups : 0 → 10 % en 3 s (les scripts), puis les images d'un coup jusqu'à
  57 %, un arrêt de 3,5 s, un autre de 2,5 s vers 70–75 %.
- **À 100 %**, l'écran restait encore de 1,7 s à 7,5 s. Sa fin attendait que la page se libère, et la carte y chargeait
  aussitôt le reste de ses images (les meubles, `chargerTard`) : 3 à 4 s de travail sans répit (les textures
  envoyées à la carte graphique, l'herbe teintée).

**Ce qui est fait** (jeu.html, js/farm-stage.js) :
- La jauge glisse en `transform` : le compositeur la fait avancer, même la page occupée. À chaque étape, elle file
  vers sa valeur puis continue lentement vers la suivante (le quart du chemin qui reste, en 4 s), sans l'atteindre,
  et ne recule jamais. Les fleurs et le pourcentage suivent ce qu'elle montre.
- Les étapes sont mieux réparties :
  - les images, de 12 à 55 % ;
  - la carte créée, 65 % ;
  - la vue dessinée, 100 %.
- À 100 %, le fondu commence tout de suite, fait par le compositeur (`will-change: opacity`). Le reste des images
  n'est chargé qu'une fois le fondu lancé (`Chargement.apres`).

**Mesure** (trois départs de chaque, CPU ×6) : l'écran part à 10,7–12,6 s, contre 12,3–12,8 s avant (il y restait
ensuite 1,7 à 7,5 s à 100 %) ; la houle ne s'arrête jamais plus de 47 ms.

## La reprise après une absence (2026-12-25)

**Où passait le temps.** L'heure s'arrête vite pendant une absence (l'éveil minimal, `eveilMax`), mais chacun des 5 760
pas de 5 s (8 h) rejouait quand même tout ce qui la suit : la pousse, l'arrosage, le grain, la pluie, les repas, les
villageois, les achats. Et chaque image de la carte partait deux fois à la carte graphique : sans lissage, Phaser 4
envoie l'image, puis règle son filtre, et son `setTextureFilter` renvoie toute l'image pour changer deux paramètres.

**Ce qui est fait.**
- **L'horloge au repos** (`repos`, `js/engine/energy.js` et `offline.js`). Une fois l'heure arrêtée, les flux
  (l'électricité, les machines, les stations) avancent toujours à chaque pas. Ce qui suit l'horloge n'est rejoué que si
  son dernier passage a changé quelque chose, ou si un flux vient de livrer ou de prendre un objet (un pain cuit pendant
  l'absence nourrit celui qui a faim, comme avant). Une étape ajoutée à `suivreLHorloge`, ou un consommateur ajouté à
  `CONSUMERS`, doit donc dire s'il a changé quelque chose.
- **Une image, un envoi** (`filtreSansRenvoi`, `js/carte/jeu.js`) : `setTextureFilter` ne règle plus que les deux
  paramètres. `vendor/phaser.min.js` n'est pas modifié ; un test signale un Phaser mis à jour dont la fonction aurait
  changé (`tests/engine/carte-textures.test.mjs`).

**La même partie.** Partie et bilan sont identiques octet pour octet à ceux de tous les pas rejoués : 91 cas de 8 h
(5 graines, jusqu'au jour 261, départs de 6 h à 20 h et la nuit), et les tests (`village-lots`, `chaines`,
`coffres-machines`). Les 59 textures d'images ont les mêmes pixels et les mêmes filtres sur la carte graphique.

**Mesure** (`node scripts/mesure-reprise.mjs`, 15 villageois, 8 h d'absence, CPU ×4 ; médiane de 3 essais, les
extrêmes entre parenthèses) :

| | avant | après |
|---|---|---|
| Retour sur un onglet resté ouvert : l'écran de chargement | 3,1 s (3,0 à 3,6) | 0,6 s (0,3 à 0,6) |
| Page rouverte, de « Charger une partie » à la carte (4G simulée, cache périmé) | 8,0 s (7,9 à 8,3) | 6,5 s (6,2 à 7,8) |
| … dont les images reçues | 5,6 s (5,4 à 6,1) | 4,0 s (3,8 à 4,2) |
| … dont l'absence rattrapée | 2,9 s (2,7 à 3,0) | 1,1 s (1,0 à 1,2) |
| … le plus long blocage une fois la carte affichée | 1,1 s (0,5 à 1,2) | 1,5 s (1,3 à 1,5) |
| Images envoyées à la carte graphique | 118 (45,7 Mpx) | 59 (22,9 Mpx) |

Le dernier blocage semble s'allonger (deux séries de trois essais sur deux) : c'est le reste des images et l'herbe
teintée, chargés après le fondu ; la carte est déjà à l'écran. Le script sert le jeu comme en ligne, en HTTP/2, à un
navigateur qui se dit Android (Phaser n'y charge que 6 images à la fois, contre 32 ailleurs).

Chromium n'a ici pas de carte graphique : ces chiffres comparent
deux versions, ils ne disent pas le temps d'un téléphone. **À mesurer sur le téléphone de référence.**

**Garder les fichiers sur l'appareil : essayé, pas retenu.** Au retour, chaque fichier est revérifié auprès du serveur
(≈ 120 requêtes : GitHub Pages ne laisse le navigateur le garder que 10 minutes). Un Service Worker qui les garde ramène
ces requêtes à 2, sans gain visible en 4G. Charger 32 images à la fois sur Android (`loader.maxParallelDownloads`)
fait aussi bien sur un réseau lent, en une ligne. De « Charger une partie » à la carte, médiane de 3 essais :

| | ce qui est fait ci-dessus | Service Worker | 32 images à la fois |
|---|---|---|---|
| Retour, 4G | 5,9 s (5,8 à 6,9) | 6,2 s (6,1 à 6,8) | 6,6 s (5,0 à 7,1) |
| Retour, réseau lent (`--reseau lent`) | 8,4 s (8,0 à 8,8) | 7,3 s (6,1 à 7,8) | 6,6 s (6,0 à 7,3) |
| Première visite, 4G (`--cache vide`) | 8,7 s (8,3 à 9,0) | pas mesuré | 9,7 s (8,4 à 9,8) |

**Ce qui reste.** Dans le rattrapage, `versionDesBlocs` (`js/engine/blocs.js`) prend la plus grande part.
