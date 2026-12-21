# Les personnages en couches : identité, tenue, expressions (chantier)

Statut : **E0 validée** (les 9 expressions, de face et de profil) ; **E1 faite** (§ 6) ; **E2 faite** (§ 7) ;
**E3 faite** (§ 8 : la carte ; § 9 : les portraits vivants du menu Famille) ; **E4 faite** (§ 10, § 11) ; **E5 faite** (§ 12) ; **E6 faite** (§ 13) ; **E7 faite** (§ 14 : les habitants ; l'équipement de tête sur la carte).

Le but : séparer un personnage de ses vêtements et de ses attributs (peau, yeux, coiffure, expression),
et donner des expressions aux visages, **en gardant la base actuelle** : les 100 personnages
(`perso_01` à `perso_50`, `enfant_01` à `enfant_50`), leurs planches de 16 × 32 aux 112 cases nommées
(`assets/personnages/cases.json`) et les générateurs Python de `scripts/personnage/` (voir
[`personnage.md`](personnage.md)), qui restent l'outil de dessin.

## 1. Décisions prises

| # | Question | Décision |
|---|---|---|
| 1 | Frontière identité / tenue | La barbe et la moustache sont de l'identité ; lunettes, boucles d'oreilles et couvre-chef sont des accessoires de la tenue |
| 2 | Où se fait l'assemblage final | Dans le jeu, en JS (étape E5). Python reste l'outil de dessin : il écrit des planches par couche, des palettes et des ancrages |
| 3 | Rendu des expressions | Un **calque visage** superposé à la planche (un mini-atlas par personnage), pas une planche refaite par expression |
| 4 | La teinte de peau des émotions (`js/carte/ferme/amis.js`) | Gardée, avec l'emoji ; l'expression s'y ajoute |
| 5 | Le premier lot d'expressions | Les 9 ci-dessous (§ 4) |
| 6 | Les modèles retouchés à la main (`perso_01` à `perso_03`) | Convertis en lettres (étape E4) |
| 7 | Le choix du joueur | Libre, attribut par attribut, dès l'étape E6 ; les 100 personnages restent des modèles prêts |

## 2. Le modèle

```
Personnage = Identité + Tenue + Expression (variable dans le temps)

Identité   : morphologie (adulte, enfant), peau, couleur des yeux, coupe, couleur des cheveux,
             barbe ou moustache, signes (rousseur, joues roses)
Tenue      : haut (forme, couleur, motif), bas, chaussures, couvre-chef, accessoires (lunettes, boucles,
             bandeau, fleur, nœud, serre-tête, pansement) ; plus tard l'équipement (data/equipement.json)
Expression : l'état du visage, choisi par le jeu ; plus le clignement
```

Un modèle prêt (`perso_07`) devient « l'identité 07 avec la tenue 07 ». Une sauvegarde qui ne connaît que
`member.perso` reste valide.

## 3. Ce que dit déjà chaque pixel : les familles de lettres

Les modèles sont tirés de grilles de lettres (`scripts/personnage/modeles.py`, `palette()`) ; chaque
lettre appartient à une famille, qui devient une couche ou une palette :

| Famille | Lettres | Devient |
|---|---|---|
| Peau | `k` la teinte, `e` le clair, `d` `t` `m` les ombres mêlées, `l` l'ombre (lèvres, cou), `P` les joues | couche corps ; palette « peau » |
| Yeux | `g` `i` le blanc, `h` `j` la pupille | calque visage ; palette « yeux » |
| Cheveux | `B` `C` `E` | couche coiffure ; palette « cheveux » (aussi la barbe) |
| Haut | `p` `q` le tissu, `o` le motif, `v_` l'ombre des rayures | couche haut ; palette « tissu » |
| Bas | `s` `r` `u` `v` `A` `Z` | couche bas ; palette « tissu » |
| Chaussures | `w` `x` `y` | couche chaussures |
| Couvre-chef, accessoire | `R` `Q` `H` `V` ; `S` `T` `U` la paille ; `Y` l'or des boucles | couche couvre-chef ou accessoire ; palette « accessoire » |
| Détails | `G` lunettes, `X` rousseur, `W` pansement | couche du détail |
| Contour | `a` (43, 29, 20) | recalculé après l'assemblage (`Canvas.outline()` : la silhouette seule) |

Aujourd'hui, `chibi.py` fabrique les poses à partir des **couleurs** du modèle. L'étape E4 les fera sur les
**lettres** : chaque pixel de chaque case saura alors à quelle couche il appartient.

Les règles de masquage, aujourd'hui écrites en dur, deviendront des données :
- sous une casquette, un bonnet ou un chapeau de paille, le haut des cheveux (rangées 0 à 3) disparaît (`modeles.vue`) ;
- la barbe n'écrase pas les yeux (`modeles.vue`) ;
- les cheveux, la barbe, les lunettes et le couvre-chef couvrent l'expression (§ 4).

## 4. Le visage et les expressions

### La zone du visage

La même pour les 100 modèles, retouchés compris (vérifié sur `perso_01` à `perso_03`), dans les
coordonnées du modèle (12 × 25 par vue ; dans la case de 16 × 32, le modèle est posé en x 2, y 7, puis
la tête se décale de la respiration et de l'accroupi) :

| Vue | Yeux | Bouche | Remarque |
|---|---|---|---|
| De face (`bas`) | colonnes 3-4 et 7-8, rangées 5-6 (le blanc dehors, la pupille vers le nez) | rangée 8, colonnes 5 à 7 | |
| De profil (`cote`, tourné vers la droite) | colonnes 6-7, rangées 5-6 | rangée 9, colonnes 6-7 (sous la moustache) | la gauche est le profil retourné |
| De dos (`haut`) | — | — | aucune expression |

**La rangée 4 est toujours couverte** (frange, visière, bord du chapeau) : pas de sourcils ; tout se joue
dans les rangées 5 à 9, sur 6 colonnes de face.

### Les 9 expressions (`scripts/personnage/expressions.py`)

| Expression | Yeux | Bouche, extra | Usage prévu |
|---|---|---|---|
| neutre | ceux du modèle | celle du modèle | par défaut |
| yeux fermés | trait de cils en bas (les mêmes pixels que le sommeil, `Modele.yeux_fermes`) | | clignement, sommeil |
| joie | ouverts | sourire, coins relevés | cadeau, repas, amitié |
| rire | fermés : un trait sous une rangée de peau (en haut, il se perdait dans la frange ou la visière) | ouverte, joues roses | réaction forte |
| colère | paupière sombre côté nez | trait serré | arbre abattu sous ses yeux |
| tristesse | paupière tombante côté extérieur | à l'envers, une larme | refus, départ |
| peur | pupilles réduites, blanc agrandi | en O | cheval lancé, surprise |
| fatigue | paupières mi-closes | cernes | énergie basse, le soir |
| concentré | plissés : la paupière couleur de peau, la pupille dessous | de côté | houe, hache, pêche |

Une expression ne remplace jamais un pixel de cheveux, de barbe, de lunettes, de couvre-chef, de rousseur
ou de contour : une mèche ou une barbe reste devant. Le blanc, la pupille, la peau et les lèvres sont relevés
sur le modèle lui-même ; quatre lettres s'ajoutent à la palette : `L` trait sombre, `M` bouche marquée,
`O` bouche ouverte, `N` larme.

**Maquettes** : `python3 scripts/personnage/expressions.py --apercu` écrit à la racine du dépôt (fichiers jamais
commités) `apercu_expressions.png` (9 personnages témoins × 9 expressions, de face et de profil, × 8) et
`apercu_expressions_jeu.png` (en pied, dans la case, × 3, l'échelle d'un téléphone).

### Constats sur les maquettes

- De face, à l'échelle du jeu, les yeux fermés, le rire, la peur et la tristesse (la larme) se lisent ;
  la joie, la colère et la fatigue sont plus discrètes. **De profil, presque rien ne se lit à l'échelle du
  jeu** : un œil de 2 px et une bouche d'un pixel. Les portraits de l'interface (agrandis) sont là où les
  expressions se verront le mieux ; sur la carte, l'emoji et la teinte restent utiles.
- Deux défauts du dessin actuel, antérieurs au chantier : les cheveux blancs ou gris (`perso_29`)
  ont presque la couleur du blanc des yeux (239, 239, 239), si bien que les yeux se confondent avec les
  cheveux ; sur les peaux foncées (`perso_12`, `enfant_04`), la pupille sombre se lit mal. À corriger dans
  les palettes (étape E1 ou E2), sans toucher aux expressions.

## 5. Les étapes

Chaque étape s'arrête sur un résultat vérifiable et peut être livrée seule ; à chaque étape, l'image
actuelle reste la référence (comparaison pixel par pixel).

| # | Étape | Condition de sortie |
|---|---|---|
| **E0** | Ce contrat, et les maquettes des 9 expressions | Les visages validés |
| **E1** | Séparer les données : `catalogue.py` et `portraits_enfants.py` scindés en identités, tenues et modèles prêts ; palettes exportées en JSON | Les 100 planches régénérées identiques au bit près |
| **E2** | Les expressions dans les générateurs : pour chaque personnage, un atlas visage et, par case, le décalage de la tête et un drapeau « visage libre » (pas de bras ni d'outil devant) | Aperçu validé ; le visage neutre posé sur la planche redonne exactement la planche |
| **E3** | Les premières expressions en jeu : calque visage sur la carte et les portraits, clignement, émotions de `amis.js`, yeux fermés au lit | Captures Chromium ; `npm test` vert ; mouvements réduits respectés |
| **E4** | Les planches en couches : `chibi.py` sur les lettres, une planche par couche ; `perso_01` à `perso_03` convertis en lettres | L'assemblage redonne les 100 planches actuelles (ou des écarts listés un à un) |
| **E5** | Le composeur JS (couches, masquages, palettes, contour), sans DOM, testé sous Node ; le jeu l'emploie derrière un réglage, repli sur les PNG | Tests de non-régression ; temps mesurés pour 1, 20 et 50 personnages |
| **E6** | L'apparence dans la sauvegarde (`member.apparence = { identite, tenue }`, migration depuis `perso`) ; l'écran de création attribut par attribut, les modèles prêts en raccourci | Une ancienne sauvegarde se charge à l'identique |
| **E7** | Les habitants tirés par graine (identité et tenue indépendantes) ; l'équipement visible sur la carte (fiche 11) | Même graine, mêmes habitants ; l'équipement suit toutes les cases |

## 6. Étape E1 : ce qui a été fait

**Le catalogue en JSON.** `assets/personnages/catalogue.json` est la seule source des 100 personnages :

```json
{ "version": 1,
  "palettes": { "peau": {…}, "yeux": {…}, "cheveux": {…}, "tissus": {…}, "bas": {…}, "accessoires": {…} },
  "personnages": {
    "perso_12": { "age": "adulte",
      "identite": { "peau": "foncee", "yeux": "noisette", "cheveux": "gris", "coupe": "courts", "pilosite": "barbe", "signes": [] },
      "tenue": { "haut": { "tissu": "jean", "motif": null }, "bas": { "tissu": "brun" }, "couvre_chef": "paille",
                 "accessoire": "bleu", "accessoires": [] } } } }
```

- `scripts/personnage/catalogue.py` le lit et le présente aux générateurs comme avant ;
  `python3 scripts/personnage/catalogue.py` le réécrit dans sa mise en forme (un personnage par ligne).
  `portraits_enfants.py` ne fait plus que le relayer.
- Les règles qui étaient cachées dans le code sont résolues une fois pour toutes dans les données : la
  couleur des yeux selon les cheveux, les joues roses des enfants, le bas en alternance, l'accessoire
  rouge par défaut, les habits qui imposent leur motif.
- Les détails du visage se posent dans un ordre fixe (`catalogue.ORDRE_DETAILS` : barbe, moustache,
  rousseur, lunettes, boucles, pansement, joues), le dernier l'emportant.
- Le bas est une salopette pour tous (le corps la dessine) : le détail `salopette` de 4 enfants, qui
  n'était pas dessiné, n'est pas repris.
- **Preuve** : régénérés depuis le JSON, les 97 modèles, les 100 planches, `fermiere.png`,
  `fermier.png` et `peau.json` étaient identiques au bit près (premier commit d'E1).
- **Test** : `tests/engine/personnages-catalogue.test.mjs` (dans `npm test`) vérifie la forme du
  catalogue, que chaque identité et chaque tenue renvoient à des palettes et des formes connues, et qu'il
  y a un modèle prêt et une planche par personnage proposé par le jeu.

**La lisibilité des yeux** (`modeles.py`, second commit d'E1) ; deux règles de dessin, à reprendre telles
quelles dans le composeur JS (E5) :

- **Peau foncée** (teinte moins lumineuse que `PEAU_FONCEE` = 110) : le haut de la pupille est assombri
  (× 0,4), le bas éclairci dans sa propre teinte jusqu'à 40 de luminosité au-dessus de la peau
  (`ECART_PUPILLE`) : les yeux violets restent violets, les bruns deviennent d'un brun chaud.
- **Cheveux pâles** (blancs, gris, platine : le plus petit canal de leur teinte au-dessus de 150) : les
  cheveux qui touchent le blanc d'un œil prennent leur ton sombre (la lettre `D`, `palettes.cheveux.*.sombre`) ;
  au-dessus de l'œil, cela fait comme un sourcil.

33 personnages changent (les 13 aux cheveux pâles et les 23 à la peau foncée, 3 étant les deux), et
seulement autour des yeux : 5 800 pixels, dans les rangées 10 à 21 et les colonnes 4 à 10 des cases.
Au passage, `peau.json` perd une teinte, `#523518` : c'était l'ancienne pupille de 8 personnages à la
peau foncée, prise à tort pour de la peau ; une émotion recolorait leurs pupilles avec la peau.

## 7. Étape E2 : l'atlas des visages

`python3 scripts/personnage/expressions.py` (à relancer après `chibi.py`) écrit :

- **`assets/personnages/visages.png`** (144 × 500 px) : pour chacun des 100 personnages (une rangée, dans
  l'ordre du catalogue), chaque expression de face puis de profil (18 colonnes) : la **zone du visage**,
  8 × 5 px (colonnes 2 à 9, rangées 5 à 9 du modèle), telle qu'elle apparaît sur sa planche, ce qui la
  couvre compris (cheveux, lunettes, barbe, contour). Posée sur la case, la tuile remplace exactement la
  zone : le jeu n'a qu'à la dessiner par-dessus le personnage.
- **`assets/personnages/visages.json`** : les expressions, les vues, l'ordre des personnages et, pour
  chaque âge et chaque case, où est la zone : `{ vue, x, y, expr }` (de profil, la carte retourne la case :
  la zone va en `16 - x - w`, soit le même x, 4), ou `null` quand le visage n'est pas dégagé. `expr` est
  ce que la case montre déjà : `fermes` pour le sommeil.

**Mesuré, pas calculé.** La zone de la pose debout est cherchée, rangée par rangée, dans chaque case de
chaque planche ; on la trouve (telle quelle, ou avec une expression) là où le visage est dégagé. Une même
table vaut pour tous les personnages d'un même âge (vérifié : sinon l'atlas n'est pas écrit).

| | Adultes | Enfants |
|---|---|---|
| Cases au visage dégagé | 51 sur 111 | 49 sur 111 |

- **Dégagées** : debout et la marche (face et profil), le panier, planter, arroser, ramasser, des temps
  de la houe, de la hache, de la pioche, de la pêche et du jet, assis (les mains sur la table), le sommeil
  (yeux fermés).
- **Pas de visage** : tout ce qui est de dos (`_haut_`), la cuisine et le frigo (de dos), la faux, et
  les temps où un bras ou un outil passe devant le visage (outil levé, fourchette à la bouche :
  `assis_*_1`).
- ~~Limite~~ (corrigée à l'étape E4, § 10) : un enfant assis avait le menton rogné par le raccourci des enfants,
  et donc pas de calque ; il en a un maintenant (51 cases au visage dégagé, comme un adulte).
- Les yeux fermés de l'expression `fermes` sont exactement ceux du sommeil de `chibi.py` (la peau relevée
  comme dans `Modele.yeux_fermes`) : les cases `dort_bas_*` sont reconnues comme `fermes`.

**Test** : `tests/engine/personnages-visages.test.mjs` (dans `npm test`) :
- sur les 5 000 cases au visage dégagé des 100 planches, la tuile posée à sa place redonne exactement la planche ;
- une expression garde la silhouette (mêmes pixels transparents) et change bien le visage de chacun des
  100 personnages, de face et de profil ;
- une planche régénérée sans l'atlas fait échouer le test (vérifié en modifiant un pixel).

La lecture des PNG des tests est mise en commun : `tests/engine/png.mjs` (reprise de `marche.test.mjs`).

## 8. Étape E3 : les expressions sur la carte

**`js/carte/visages.js`** (`window.CarteVisages`, script classique chargé après `kit.js`) : le visage d'un
personnage est un petit calque, une tuile de `visages.png` posée sur son image. `CarteVisages.suivre(scène,
image, options)` est appelé juste après que l'image a été placée (sa case, sa place, son sens, sa
profondeur) ; le calque prend la case, la place, le retournement, la rotation (un lit tourné), l'échelle,
l'opacité, et la profondeur de l'image + 0,005 (sous le voile d'une émotion, + 0,01). Il est détruit avec
l'image ; un calque dont l'image n'a pas été suivie pendant une image du jeu (hors de la vue, rentrée) est
caché ; il porte `personnage` (caché en mode Construire).

**L'expression**, à chaque image :

| Situation | Expression |
|---|---|
| La case montre déjà la sienne (le sommeil) | rien n'est posé (les yeux fermés sont sur la planche) |
| Une réaction (`amis.js`) : joie, colère, peur, tristesse | la même ; une joie forte (un cadeau, un invité qui admire le coin) : **rire** |
| Une réaction de dégoût (un plat détesté) | **concentré** (yeux plissés, bouche de côté) : il n'y a pas d'expression de dégoût |
| Un geste de travail : houe, hache, pioche, pêche, planter, arroser, jeter | **concentré** |
| Le soir et la nuit, de 19 h à 6 h (l'heure du modèle de la carte) | **fatigue** |
| Le reste du temps | neutre : rien n'est posé |
| De temps en temps (toutes les 2,2 à 6,5 s, 130 ms) | **yeux fermés** : il cligne ; jamais avec « réduire les animations » |

**Qui** : le personnage principal (`js/fermier.js`), la famille (`js/famille-ferme.js`), les habitants des
hameaux et les invités d'un repas (par `teinteHabitant`, `amis.js`, avec leurs réactions), le visiteur
(`visite.js`). Pas la mine (`js/grotte.js`) : décidé, on la garde ainsi pour l'instant.

**Les émotions** (`amis.js`) gardent leur teinte de peau et leur emoji. Pendant une réaction, les tuiles du
visage sont recolorées comme la planche (`visagePeau`, mêmes teintes de `peau.json` que `planchePeau`).
Au passage, un défaut corrigé : les planches des habitants ont des clés à un chiffre (`perso_7`), `peau.json`
des noms à deux (`perso_07`) : les personnages 1 à 9 n'avaient jamais la peau colorée d'une émotion (ils
avaient le voile) ; `tablePeau` cherche les deux.

**Vérifié** (Chromium, Playwright) :
- au pixel, caméra au zoom 8, boucle du jeu figée : de face (`idle_bas_0`) et de profil retourné
  (`marche_cote_1`, vers la gauche), le soir : l'éclairage de l'aube corrigé (une teinte uniforme, apprise sur
  le corps), le corps redonne l'image attendue à 1 près et la zone du visage est exactement « fatigue » (le
  neutre en diffère jusqu'à 120) ;
- la houe : « concentré » sur les cases au visage dégagé, rien sur celles où l'outil passe devant ; le
  clignement du personnage et de son compagnon ;
- les réactions, pour un adulte (`perso_3`) et un enfant (`enfant_4`) et les 5 émotions : la planche
  recolorée existe (la clé corrigée) et, sur chaque case au visage dégagé, la tuile recolorée est identique à
  la zone de la planche recolorée ;
- `npm run smoke` : une partie, la mine et une grotte, sans erreur.

**Tests** (`tests/engine/personnages-visages.test.mjs`) : le nom d'un personnage d'après la clé de sa planche,
et le choix de l'expression (la case, les réactions, le travail, le soir, le clignement, « réduire les
animations »).

**Retouche après essai** : dans le rire (puis dans « concentré »), les yeux étaient un trait sombre en rangée 5,
collé à la rangée 4 toujours sombre (frange, visière, bord du chapeau) : sous une casquette, on ne voyait plus
d'yeux. Le rire a maintenant les yeux fermés un rang plus bas, sous une rangée de peau ; « concentré », la
paupière couleur de peau au-dessus de la pupille.

## 9. Les portraits vivants du menu Famille

Dans le menu Famille, le portrait de la fiche du membre (avec son équipement) et ceux de la liste des membres
(en mode modification) **respirent et clignent des yeux** (`persoHtml(n, enfant, id, vivant)`,
`js/ui/famille.js` ; les autres portraits du jeu ne bougent pas).

- **Tout en CSS** (`css/jeu.css`, `.perso-px.vivant`) : rien ne tourne quand la fenêtre est fermée ; la
  fenêtre redessinée (`morph`) garde les éléments, l'animation ne repart pas ; « réduire les animations »
  (`prefers-reduced-motion`) les arrête toutes.
- **La respiration** : les cases `idle_bas_0` et `idle_bas_1` de la planche, en alternance (1,2 s), comme sur la
  carte.
- **Le clignement** : un calque (`.perso-cligne`), la tuile des yeux fermés de face de `visages.png`, posé sur
  la zone du visage (x 4, y 12 puis 13 en respirant ; 16 puis 17 pour un enfant), visible 3 % du temps d'une
  période de 3,4 à 6,2 s, avec un décalage : les deux tirés de l'id du membre (toujours les mêmes ; deux
  membres ne clignent pas ensemble).
- **L'équipement** de la fiche suit la respiration : chaque calque en deux, le haut du corps (rangées 0 à 24
  de la case d'un adulte, 0 à 26 d'un enfant) qui descend d'un pixel avec lui, et le bas.
  Chez l'adulte, la respiration est exactement ce décalage (vérifié sur les 50 planches) ; chez l'enfant, le
  raccourci la rend moins simple : le partage à la rangée 27 est une approximation pour l'équipement.

**Vérifié** (Chromium, les animations figées à un instant choisi) : debout et en respirant, yeux ouverts et
fermés, le portrait de la fiche est identique au pixel près à la case de la planche (avec la tuile des yeux
fermés) ; en marche, il passe par 3 images différentes ; avec « réduire les animations », aucune animation ;
le casque-lampe descend avec la tête, les bottes restent ; les portraits de la liste des membres sont vivants.
Test : `tests/engine/personnages-visages.test.mjs` (les constantes du portrait d'accord avec l'atlas).

## 10. Étape E4 : les planches en couches (première partie)

**Les modèles retouchés à la main en lettres.** `perso_01` à `perso_03` sont maintenant des grilles de lettres,
dans `scripts/personnage/retouches.json`, avec leurs 36 couleurs propres. Chacune est une **nuance** d'une
lettre de la palette (sa « base » : sa famille, donc sa couche), rattachée à la main d'après sa place et ses
voisines : la place tranche là où la couleur la plus proche se trompe (le blanc d'une chemise n'est pas le
blanc d'un œil). `modeles.py` écrit les 100 modèles depuis des lettres (`lettres()`, `palette_de()`, `base()`) :
les trois retouchés sont **identiques au pixel près**.

**Des lettres qui disent l'élément.** Quelques lettres servaient à deux éléments ; elles ont maintenant des
sœurs **de mêmes couleurs** (aucune image ne change) :

| Élément | Avant | Maintenant |
|---|---|---|
| La barbe, la moustache | B, C (les cheveux), l (la bouche dans la barbe) | b, c, J |
| La peau que la coupe laisse dans l'ombre (le front), le crâne d'un chauve | d, e | f, z |
| Les rubans des couettes | R (l'accessoire du couvre-chef) | N |
| Le cœur de la fleur | Y (l'or des boucles d'oreilles) | F |

**Les planches lues en lettres** (`scripts/personnage/couches.py`). `chibi.py` est relancé sur un modèle
« marqué » (une couleur unique par lettre, tout près de la vraie, pour que ses tests sur les couleurs donnent
la même réponse) : chaque pixel des 112 cases se relit en lettre, en couleur calculée (`L×0.8` la manche
lointaine, `L×0.7` la chaussure assise, `L×0.85` les cils), en outil (un nom de `fermier.C`), en contour
intérieur (`K`) ou en contour de la silhouette (`Ko`, recalculable). **Preuve** : recolorées, les 100 planches
en lettres redonnent exactement les planches du jeu (`python3 scripts/personnage/couches.py`, une minute).
Chaque lettre a sa couche (`couches.FAMILLES`) : corps, joues, rousseur, coiffure, pilosité, haut, bas,
chaussures, couvre-chef, lunettes, boucles, pansement, outils, contour.

**L'enfant assis.** Le raccourci des enfants retirait les rangées 20, 21, 26 et 27 de chaque case ; assis, la
tête descendue de 4, elles tombaient dans le menton et le cou. Pour les cases `assis_*`, il retire maintenant
les rangées 24, 27, 28 et 29 (le ventre, sous les mains, les cuisses : `chibi.ENFANT_RANGEES_ASSIS`) : la tête et
les pieds restent où ils étaient, la chemise et les mains restent visibles. Seules ces 6 cases des 50 planches
d'enfants changent.

**Ce que la mesure a appris** (la forme de chaque élément, case par case, chez tous ceux qui le portent) :
- **Même forme pour tous** : les chaussures, les couvre-chefs, la barbe, la moustache, les joues, le pansement.
- **Des écarts qui viennent de ce qui recouvre l'élément** (les cheveux sur le corps, le chapeau sur les
  cheveux, les cheveux longs sur le dos) : un assemblage par couches dans le bon ordre les refait.
- **Des écarts qui viennent de règles de chibi.py qui dépendent du contenu** :
  - quand les bras sont redessinés, il efface du torse les pixels **dont la couleur** est celle des bras,
    relevée sur le modèle : un motif (carreaux, pois, rayures : 33 personnages) change ce qui est effacé ;
  - sous une casquette, un bonnet ou un chapeau de paille, le haut des cheveux est effacé du modèle à plat :
    la peau dessous a déjà disparu, il reste un trou (bordé de contour) ;
  - le contour d'un bras devant la tête suit la forme de la tête, donc la coupe et le couvre-chef.

Décision prise : la voie A, rendre la pose indépendante du contenu (§ 11).

## 11. Étape E4 : la pose indépendante du contenu, les couches, l'assembleur

**Décision** (voie A) : `chibi.py` pose un personnage sans dépendre de ses couleurs ni de ses habits ; chaque
élément a la même forme chez tous ceux qui le portent ; le jeu (E5) n'aura qu'à empiler des couches.

**`chibi.py` dessine en lettres** (`chibi.Modele`, lu dans `modeles.lettres` ; `render()` donne les couleurs).
Les règles qui dépendaient du contenu sont fixes :

| Règle | Avant | Maintenant |
|---|---|---|
| Les bras retirés du torse quand ils sont redessinés | les pixels de la couleur des bras, relevée sur le modèle (un motif la changeait) | les cases des zones des bras où le corps (`modeles.CORPS`) a une manche ou une main, `chibi.ZONES` ; seulement le corps et le haut (une mèche reste) |
| Sous une casquette, un bonnet, un chapeau de paille | les cheveux des rangées 0 à 3 effacés (la peau d'un crâne chauve restait) | le corps et la coupe des rangées 0 à 3 effacés (`modeles.MASQUE_TETE`) |
| Les cheveux pâles près des yeux | une lettre D posée d'après la couleur des cheveux | des lettres `B_`, `E_` toujours posées ; la palette les fait sombres pour des cheveux pâles |

Les couleurs que `chibi.py` relevait sur le modèle (la manche, la main, les jambes et les chaussures assises,
la peau des yeux fermés) sont des **rôles de la palette** : `Mp`, `Mk`, `Ms`, `Mr`, `Mw`, `Mv` ; les cils, `L`
(`modeles.palette_de`). Chaque personnage garde ses couleurs (les retouchés aussi) ; seules les formes sont fixes.

**Ce qui change** : 22 planches (et `fermiere.png`, la copie de `perso_01`), seulement quelques pixels par case :

| Personnages | Pixels | Pourquoi |
|---|---|---|
| Les 8 hauts à carreaux (`perso_18`, `34`, `40` ; `enfant_14`, `18`, `34`, `40` ; et `perso_44`) | 69 à 138 par planche | le bord d'un bras ou d'une manche, quand les bras sont redessinés |
| 12 hauts à pois (`perso_13`, `16`, `27`, `32`, `38`, `47` ; `enfant_02`, `08`, `13`, `27`, `38`, `47`) | 1, dans `marche_bas_0` | le col, qui n'est plus effacé |
| `perso_44` (chauve, chapeau de paille) | 778 | les deux pointes de crâne qui dépassaient du chapeau, dans toutes les cases (et les carreaux) |
| `perso_01`, `perso_02` (retouchés à la main) | 110, 155 | le bord d'un bras redessiné (leurs bras dessinés à la main n'étaient pas tout à fait dans les zones) |

**Les éléments** (`modeles.elements`) : chaque modèle est l'empilement de ses éléments, chacun sa grille sans ce
qui le recouvre, dans l'ordre `modeles.ORDRE_COUCHES` (corps, haut, bas, chaussures, coiffure, couvre-chef,
pilosité, rousseur, lunettes, boucles, pansement, joues) ; empilés (`aplatir`, avec le masque du couvre-chef), ils
redonnent les 100 modèles. Un modèle retouché : ses lettres rangées par famille, des éléments à son nom.

**Les couches communes** : `chibi.py` retient, pour chaque pixel, l'étape qui l'a posé (`Canvas.calques` : derrière,
le bras lointain, les jambes, les bras sous le corps, le modèle, les bras posés dessus un par un, devant) et la pose
de chaque case (`cv.trace` : la vue, le décalage du haut du corps, les bras retirés, les yeux fermés, le contour de
chaque bras). Les outils, les bras et les poses sont **les mêmes pour tous** les personnages d'un âge (vérifié) ; les
jambes aussi, sauf celles des trois retouchés.

**L'assembleur** (`scripts/personnage/couches.py`, la référence pour le jeu) : les couches communes et les jambes,
puis chaque élément posé (décalé de `dy`, moins les zones des bras pour le corps et le haut, le masque d'un
couvre-chef, les yeux fermés), puis les bras posés dessus (un contour les détache de la tête, ou du torse, comme
`chibi.bras`), devant, le contour de la silhouette, le raccourci d'un enfant. **Vérifié** :
- les 100 personnages assemblés depuis leurs couches sont identiques, lettre pour lettre, aux cases de `chibi.py` ;
- **60 personnages tirés au hasard, hors du catalogue** (toutes les coupes, couvre-chefs, détails, motifs ; adultes
  et enfants) aussi (`python3 scripts/personnage/couches.py --combinaisons`) : la libre combinaison fonctionne.

**Pour le jeu : `assets/personnages/couches.json`** (`couches.py --exporter` ; 326 Ko, 25 Ko compressé) : les
grilles des éléments, les couches communes et les jambes de chaque case, les poses, les zones des bras, les yeux
fermés, les règles (l'ordre, le masque, le raccourci, le contour), les couleurs des outils, et la palette résolue
des 100 personnages (chaque lettre qu'il emploie, les couleurs calculées comprises : Python arrondit les moitiés au
pair, `Math.round` vers le haut ; rien n'est donc à recalculer dans le jeu). Pixels en texte compact : `x,y,lettre;…`.
Test : `tests/engine/personnages-couches.test.mjs` (chaque personnage, ses éléments, ses jambes, une couleur pour
chaque lettre).

**Suite (E5)** : l'assembleur en JS, qui lit `couches.json`, vérifié contre les planches PNG (au pixel, pour les 100) ;
le jeu l'emploie derrière un réglage, avec repli sur les PNG ; puis les palettes d'une combinaison libre (E6).

## 12. Étape E5 : l'assembleur dans le jeu

**`js/carte/planches.js`** (`window.CartePlanches`, script classique sans dépendance, chargé après `kit.js`) : l'assembleur
de `couches.py` en JS. `CartePlanches.assembler(C, def, palette)` fabrique une planche (128 × 448, RGBA) à partir de
`couches.json` (`C`), d'une définition (`{ age, elements, chapeau, jambes }` : un personnage du catalogue ou une
combinaison nouvelle) et d'une palette ; `CartePlanches.planche(C, nom)` celle d'un personnage du catalogue.

**Dans le jeu, un essai derrière un réglage** (le jeu garde ses PNG, identiques) : `jeu.html?planches=couches`, ou
`localStorage` « ferme-planches » = « couches ». La carte de la ferme charge alors `couches.json` avec ses images, et
`CartePlanches.charger(scène, clé, nom, url)` assemble la planche d'un personnage au lieu de demander son PNG : le
personnage principal (`modele.js`, `syncPerso`), la famille (`famille-ferme.js`), les habitants, les invités et le
visiteur (`habitants.js`, `chargePerso`). Sans le réglage, rien ne change (le PNG, au chargeur). La mine
(`grotte.js`) garde ses PNG ; les portraits de l'interface aussi.

Au passage, un défaut de l'export d'E4 corrigé : les jambes assises sont dessinées avec des noms de `fermier.C`
(`ov`, `ov2`, `bt`, `bt2`) qui sont, depuis E4, des rôles de la palette (`chibi.ROLES` : `Ms`, `Mr`, `Mw`) ; l'export
leur donnait la couleur par défaut de `fermier.C`. Ils sont maintenant écrits en rôles.

**Vérifié** :
- `tests/engine/personnages-planches.test.mjs` (dans `npm test`) : les 100 planches assemblées sont **identiques au
  pixel près** aux PNG (et `fermiere.png`) ; une **combinaison hors du catalogue** (l'identité de `perso_12`, la tenue
  de `perso_40` : sa planche dessinée par `chibi.py` et sa palette, `tests/engine/combinaison.png` et `.json`,
  `couches.py --fixture`) aussi ;
- dans Chromium, avec le réglage : les planches du personnage, de deux habitants et de deux enfants sont des canvas
  assemblés, identiques au pixel près aux PNG ; elles sont là tout de suite (le PNG attend que le chargeur ait fini
  les images de la carte : quelques secondes au démarrage) ; `npm run smoke` passe avec et sans le réglage.

**Mesuré** (Chromium) : une planche s'assemble en **10 ms** sur ce poste, **52 ms** le processeur ralenti 4 fois
(comme un téléphone moyen ; pas mesuré sur un vrai téléphone). Un hameau d'une vingtaine d'habitants qui paraît
d'un coup : un à-coup possible. Si le réglage devient la règle : assembler dans un Web Worker, ou une planche par
image, et garder les planches faites (elles ne changent qu'avec l'apparence).

**Suite (E6)** : l'apparence dans la sauvegarde (`member.apparence = { identite, tenue }`), l'écran de création attribut
par attribut ; il faudra alors la palette d'une combinaison libre (aujourd'hui, `couches.json` donne celle des 100) :
porter `modeles.palette_de` en JS, ou exporter une palette par élément et par couleur.

## 13. Étape E6 : choisir son apparence

**Dans le moteur** (`js/engine/family.js`) : un membre peut avoir une apparence à lui, `member.apparence =
{ identite, tenue }`, facultative ; sans elle, son personnage du catalogue (`member.perso`) reste, et une ancienne
partie ne change pas (aucune migration : la sauvegarde garde le champ tel quel). `validApparence` n'accepte que les
choix de `DATA.FAMILLE.PROFIL.APPARENCE` (`data/general.json` : chaque attribut, son libellé ; les mêmes noms que les
palettes de `catalogue.json`, comparés par un test) et en garde une copie propre ; `memberApparence` la lit (abîmée :
null, le personnage reprend) ; `setMemberProfile({ apparence })` la pose, `apparence: null` la retire.

**Dans le jeu, l'apparence calculée** (`js/carte/planches.js`) : `CartePlanches.apparence(C, K, age, identite, tenue)` en
tire les éléments et la palette, portage exact de `modeles.palette_de` et `elements` (l'arrondi de Python : au pair) ;
`CartePlanches.visages` ses 18 tuiles de visage, portage d'`expressions.py`. **Vérifié**
(`tests/engine/personnages-apparence.test.mjs`) : les 97 personnages tirés du catalogue retrouvent leurs éléments,
leur palette et leurs tuiles de `visages.png` ; 12 apparences au hasard, dessinées par Python
(`couches.py --apparences` : `tests/engine/apparences.json` et `.png`), aussi.

**L'écran** (la fenêtre « Modifier » d'un membre, `js/ui/famille.js`) : sous la grille des personnages, **Personnaliser** :
l'identité (peau, yeux, cheveux, coupe, barbe ou moustache pour un adulte, taches de rousseur, joues roses) et la
tenue (haut, motif, bas, couvre-chef, sa couleur, lunettes, boucles d'oreilles, pansement), chaque choix avec la
pastille de sa couleur ; l'aperçu suit. Le premier choix part du personnage du catalogue en cours ; un personnage de
la grille retire l'apparence. Pour un enfant, les coupes proposées sont celles qui se dessinent différemment
(`COUPE_PROPOSEE` : « mèche », « hérissés », « bouclés » se dessinent comme « courts »).

**Les deux entrées vers cet écran** (ajoutées après E7, l'écran étant trop caché) :
- le bouton **« 🎨 Apparence »** sous le portrait de la fiche du membre (`js/ui/fiche-membre.js`) ouvre la fenêtre
  « Modifier » avec « Personnaliser » déplié et montré ; l'aperçu reste en haut de la fenêtre quand on descend ;
- **l'accueil d'une nouvelle partie** (`js/ui/depart.js`) : après le choix du personnage du joueur, de son compagnon
  et de chaque enfant, un écran « Tu peux personnaliser son apparence… » (les mêmes choix, `apparenceChoixHtml` ;
  « ↺ Comme le personnage choisi » retire l'apparence ; la flèche passe à la suite). `composeFamily`
  (`js/engine/depart.js`) reçoit `apparence` pour chacun, vérifiée par `validApparence` avant de rien changer
  (`tests/engine/famille-apparence.test.mjs`) ; le test de fumée passe par cet écran.

**La présentation des choix** (la proposition 1, couleurs « bois », retenue parmi quatre maquettes) :
- les couleurs (peau, yeux, cheveux, haut, bas, couleur du couvre-chef) en **pastilles** rondes sans texte : le nom
  choisi est à côté du titre (« Cheveux · Roux »), chaque pastille porte le sien pour les lecteurs d'écran ;
- les formes (coupe, barbe, couvre-chef) en **vignettes** : la tête du personnage avec ce choix
  (`vignetteApparence`, js/ui/apparence.js : la seule case `idle_bas_0` assemblée, `CartePlanches.assembler` avec
  `noms` ; la coupe sans couvre-chef, pour la voir) ;
- le reste (motif, signes, accessoires) en puces ;
- **« 🎲 Au hasard »** : une apparence tirée comme celles des habitants (`tirerApparence`, ses probabilités).
- **L'aperçu** (la fenêtre « Modifier », les écrans de l'accueil) : en grand (128 px, quatre fois le dessin) et
  vivant (il respire et cligne des yeux, les portraits vivants du § 9), redessiné à chaque choix.

**Où elle se voit** :
- les portraits (`js/ui/apparence.js` : la planche assemblée en image, gardée) : la fiche du membre, la liste des
  membres, le médaillon du joueur ; vivants (§ 9), le clignement pris dans sa case du sommeil ;
- la carte de la ferme : le personnage principal (`modele.js`, `syncPerso`), la famille (`famille-ferme.js`) ; leur
  planche et leur atlas de visages sont des textures faites à la demande (`CartePlanches.texturesApparence`, après
  `couches.json` et `catalogue.json`, chargés seulement si quelqu'un a une apparence à lui) ; leurs expressions
  (`js/carte/visages.js`) aussi ;
- la mine : le personnage principal y garde son apparence (la texture faite par la ferme).

**Vérifié dans Chromium** : personnaliser le personnage principal et son compagnon (aperçu, enregistrement), leurs
portraits (fiche, liste, médaillon) sont leurs planches assemblées ; après un rechargement de la page aussi ; sur la
carte, leurs textures et leurs atlas de visages, un clignement ; dans la mine, sa planche ; aucune erreur.

**Pas encore** : les habitants des hameaux restent des personnages du catalogue (leur tirage par graine, avec des
identités et des tenues mêlées : étape E7) ; les émotions colorées d'`amis.js` ne concernent que les habitants.

## 14. Étape E7 : les habitants tirés par graine, l'équipement sur la carte

### Les habitants

Chaque habitant d'un hameau a son apparence (`member.apparence`, comme un membre de la famille), tirée **de la
graine du monde** (`js/engine/apparence.js`, `tirerApparence`) au moment où le hameau est peuplé
(`js/engine/habitants.js`) : identité et tenue tirées chacune de son côté, parmi les choix de
`DATA.FAMILLE.PROFIL.APPARENCE`, avec les probabilités de `DATA.HABITANTS.APPARENCE` (`data/monde.json` : barbe ou
moustache pour un homme adulte, rousseur, joues roses, motif, couvre-chef, lunettes, boucles, pansement d'un enfant, la
part des cheveux de fantaisie). Deux habitants d'un hameau n'ont pas la même peau, les mêmes cheveux, la même coupe et
le même haut (`cleDiversite`). L'apparence ne dit rien de ce que fait l'habitant.

- Un **tirage à part** (son propre flux, de la graine, du hameau, de la maison, de la place) : les prénoms, les métiers,
  la composition des foyers et le numéro de personnage (gardé, le repli) ne changent pas.
- Les hameaux **déjà peuplés** d'une partie en cours gardent leurs habitants (rangés dans la sauvegarde) ; ceux qu'on
  découvre ensuite ont une apparence. Les **personnages écrits** du récit gardent la leur (leur personnage du catalogue).
- Elle va partout où va l'habitant : la carte (sa planche et son atlas de visages, `CartePlanches.texturesApparence`,
  ses expressions), la fiche du hameau (les portraits), les invités d'un repas, le visiteur de bienvenue.

**Vérifié** : `tests/engine/habitants-apparence.test.mjs` (sur trois graines : valide, la même pour la même graine,
jamais deux pareils dans un hameau, pas de barbe pour un enfant ni une femme ; sur 2000 tirages, toutes les peaux,
couleurs de cheveux et tissus, et les probabilités tenues ; la carte et la fiche la reçoivent) ; dans Chromium, quatre
habitants d'un hameau (dont un enfant) : leurs planches et atlas faits, leur expression du soir posée ; la fiche du
hameau montre leurs portraits.

### L'équipement sur la carte

Une pièce portée sur la tête se voit sur la carte, dans la mine et au portrait : `data/equipement.json`, `carte` (le
couvre-chef qu'elle met : `couvre_chef:<carte>` de `couches.json`) ; `coiffeCarte(state, id)` (`js/engine/equipement.js`).

- **Le casque-lampe** : un nouveau couvre-chef, `casque` (`modeles.CHAPEAUX`, trois vues ; son dôme jaune et sa lampe,
  des couleurs à lui, `CASQUE_COULEURS`, `couches.json` « couleursFixes » ; rien sous la rangée 4 : le visage et ses
  expressions restent), qui masque le haut de la tête comme une casquette.
- **Le chapeau de paille** : le couvre-chef `paille` des personnages.
- Il remplace le couvre-chef du membre : `CartePlanches.cleMembre`, `defMembre`, `texturesMembre` (un personnage du
  catalogue garde sa rangée de visages, `customData.nom` ; un retouché aussi, ses nuances rattachées à leur base pour le
  masque, `couches.json` « nuances »). Le personnage principal (et la mine), la famille.
- `couches.json` porte maintenant **tous** les éléments (chaque coupe, couvre-chef, motif, détail) et la palette
  **complète** de chaque personnage (une pièce ou un autre couvre-chef emploient des lettres qu'il n'avait pas) :
  371 Ko, 28 Ko compressé.

**Vérifié** : `couches.py --combinaisons` (le casque compris dans les tirages) ; `tests/engine/personnages-planches.test.mjs`
(`perso_07` et le casque, `enfant_05` et le chapeau de paille, `perso_01` retouché et le casque : au pixel près, contre
`couches.py --coiffes`) ; dans Chromium : le personnage principal casqué et son compagnon au chapeau de paille sur la
carte (un clignement sous le chapeau), le casque dans la mine.

**Pas encore** : les autres pièces (bottes, gants, tablier, salopette, manteau, lanterne) ne se voient que sur le
portrait de la fiche. Elles touchent aux jambes et aux bras, que la pose redessine : il faut les dessiner dans les trois
vues et dans les couches des jambes et des bras (les bottes : un jeu de jambes à elles ; les gants, le manteau : la
couleur des mains et des manches redessinées ; la lanterne : un outil tenu). C'est un travail de dessin à décider.

## Retouche du profil (décembre 2026)

Le profil a été retouché à la main par le joueur sur une planche de perso_07 (`idle_cote_0/1`, `marche_cote_0..3`) :

- **Le modèle** (`modeles.py`, `CORPS` / `TETE` / `DETAILS` de profil, et les grilles de profil de perso_01..03 dans
  `retouches.json`) : la tête redessinée, la bouche deux pixels sous le nez (rangée 9, colonnes 6-7 : les expressions
  de profil de `expressions.py` aussi), la moustache et la barbe replacées, le menton rentré ; **le bras proche le
  long du dos, la main à la hanche**, la main lointaine devant le ventre (avant, le bras proche semblait derrière le
  dos) ; les jambes séparées, la lointaine en retrait.
- **La marche de profil** (`chibi.POSES_COTE`) : des gabarits tirés de la planche retouchée, dans
  les coordonnées du modèle. Le haut du corps perd ses bras (masque « marche ») et les reprend par-dessus (manche
  `Mp`, main `Mk`, contours `K` : la couche commune « devant ») ; une case du torse dégagée prend la lettre de sa
  voisine (`remplir`, dans la pose de la case : `couches.json` `poses`) ; les jambes sont les pixels des jambes du
  modèle, déplacés (les couleurs de chacun, celles d'un modèle retouché aussi). Le pas est court : les pieds restent
  au sol, **le corps descend d'un pixel aux passages** (images 1 et 3, le panier aussi) ; l'image 2 est la pose
  debout. La respiration (`idle_cote_1`) reste la pose debout, le haut du corps descendu d'un pixel, comme de face
  et de dos. Au contact 0, le bras proche avance, la main devant la hanche.
- **Les cheveux longs de profil** s'arrêtent à la nuque (`modeles._COTE_DOS` vide, et perso_01, perso_02 dans
  `retouches.json`) : ils ne passent plus sur l'épaule ni le bras proche, des deux côtés (la carte retourne le profil).
- **Les mèches de profil** ne bougent que pour les cheveux qui descendent sous la tête (`chibi.MECHES_COTE`, rangée
  11 ; `couches.json` `modele.meches.cote`) : une coupe courte reste en place.

## 15. L'armoire et la planche des tenues (décembre 2026)

**L'armoire** (`js/ui/armoire.js`) : la tenue du personnage principal se change à une armoire posée (docs/jeu.md),
plus dans la fenêtre « Modifier » (qui ne garde, pour lui, que l'identité). La fenêtre reprend `apparenceChoixHtml`
(le groupe « Tenue » seul) ; son miroir montre la planche assemblée (`plancheApparence`) en marche, les cases
`marche_<vue>_0..3`, de face (quatre fois le dessin), de profil et de dos (trois fois). Ses boutons gardent les actions
de l'apparence (`member-apparence`, `member-apparence-hasard`, `member-save`) : dans l'armoire, elles habillent
l'essayage ; « Enfiler » passe par `setMemberProfile({ apparence })`, vérifiée par `validApparence`.

**La planche des tenues** (`python3 scripts/personnage/planche_tenues.py` → `scripts/personnage/tenues/planche_tenues.png`,
à dessiner, et `planche_tenues_guide.png`, la même agrandie avec les titres) : de quoi dessiner beaucoup de tenues et
d'accessoires dans le format que le jeu sait déjà poser partout (§ 11). Chaque rangée est un ensemble, chaque colonne
une pièce (haut, bas, chaussures, couvre-chef, accessoire) dans ses trois vues (face, dos, profil). Une case fait
16 × 32, celle d'une planche du jeu ; le mannequin (le modèle à plat de 12 × 25) y est à sa place (x 2, y 7), et ce
qui dépasse du modèle (un haut chapeau, un bord large) prend la place autour. Le mannequin est **translucide** : un
guide que l'import ignore ; **le dessin est opaque** (alpha 255), seuls ces pixels comptent. La place habituelle de la
pièce est teintée ; la première rangée est un exemple dessiné (chemise lilas, salopette, chaussures, chapeau de paille,
lunettes).

Ce que le format impose (ce que `chibi.py` sait poser sans rien redessiner à la main) :
- **un dessin, trois vues** : les 112 cases d'une planche (la marche, les gestes des outils, assis, couché) viennent du
  modèle à plat ; on ne dessine ni la marche ni les gestes ;
- **les bras sont redessinés** dans les gestes : la manche y prend une couleur (celle de l'épaule), la main la peau ;
- **les jambes gardent leur forme** en marchant : le bas donne leurs couleurs (la jambe claire, la sombre, la couture) ;
  une jupe ou un manteau long se dessinent dans le haut, sur le haut des jambes ;
- **l'ordre des couches** : le corps, le haut, puis le bas par-dessus (la salopette recouvre la chemise), les
  chaussures, la coiffure, le couvre-chef (qui efface le haut des cheveux, `MASQUE_TETE`), les accessoires ;
- **les enfants** : leurs cases sont raccourcies de quatre rangées (§ 10) ; une pièce d'adulte leur va, à vérifier
  à l'import.

**Suite** : l'import de la planche remplie : fait pour le premier lot (§ 16).

## 16. Les pièces de tenue (décembre 2026)

**L'import** (`python3 scripts/personnage/tenues.py`, relancé aussi par `couches.py --exporter`) : la planche des tenues
remplie, ramenée à 1 pixel par pixel du jeu (`scripts/personnage/tenues/tenues_lot1.png`), est lue pièce par pièce
(`tenues.LOTS` : la rangée et la colonne de chaque pièce, son nom, sa sorte, ses options). Chaque pièce devient un ou
deux éléments de `couches.json` (`haut:tshirt`, `derriere:balai`…), ses pixels en lettres à elle (`tshirt.0`,
`tshirt.1`… : les couleurs lues, les très proches réunies), des **couleurs fixes** (`couleursFixes`, comme le
casque-lampe) ; `couches.json` « pieces » dit ce que la pose doit en savoir :

| Sorte | Pièces du lot 1 | Ce que fait l'assembleur (`js/carte/planches.js`) |
|---|---|---|
| `haut` | t-shirt, chemise de bûcheron, maillot rayé, polaire | à la place de la chemise, sous le bas ; effacé avec les zones des bras quand ils sont redessinés (et ses bords plus larges que le modèle : `zonesPieces`) ; la manche redessinée (`Mp`) prend sa couleur |
| `dessus` | robe de sorcière, cuirasse, tablier de jardin | comme un haut, mais **par-dessus le bas et les chaussures** (la couche `dessus`) |
| `bas` | jean, pantalon de toile, short, pantalon beige, pantalon noir, jambières, pantalon de travail | la taille (au-dessus des jambes) ; **les jambes gardent leur forme en marchant** : la pièce donne leurs couleurs (`palette` : `s`, `r`, `u`, `v`, `A`, `Z`, et `Ms`, `Mr` assis) ; un short (`court`) laisse les rangées du bas des jambes nues (la peau) |
| `chaussures` | baskets, bottines, chaussures de sport, de marche, souliers pointus, solerets, bottes en caoutchouc | la couleur des pieds (`w`, `x`, `y`, `Mw`) ; une botte (`bottes`, 2 ou 3 rangées) monte sur le bas des jambes |
| `couvre_chef` | casquette rouge, bonnet de laine, bandeau de sport, cache-oreilles, chapeau de sorcière, heaume, capeline | sur la tête ; `masqueTete` : le haut des cheveux ne dépasse pas ; `sansCheveux` (le heaume) : aucun cheveu |
| `accessoire` | écharpe, sifflet, bouclier | par-dessus tout ; `gestes: false` (le bouclier, tenu au bras) : caché quand les bras font un geste (houe, hache…), gardé dans la marche |
| `mains` | montre, moufles, gants de jardin | effacé quand les bras sont redessinés ; la main redessinée (`Mk`) prend sa couleur (pas la montre) |
| `derriere` | balai | dans le dos : derrière tout le corps de face et de profil (posé avant les jambes), par-dessus de dos |

Les jambes d'un short et des bottes : sur les jambes communes de chaque case, colonne par colonne, au-dessus du pied,
les `bottes` premières rangées prennent les lettres des chaussures, les suivantes jusqu'à `court` celles de la peau
(`varierJambes`) ; assis (`Ms`, `Mr`), rien ne change. Les pixels d'un haut, d'une robe, d'un accessoire sous la taille
(rangée 18 du modèle) se posent sur les jambes, sauf assis ; une pièce peut dépasser du modèle, pas de la case. La
manche, la main et les jambes assises se relèvent sans les accessoires (une écharpe ne colore pas la manche) ; les
couleurs des pièces sont protégées des expressions du visage (un heaume garde sa visière).

**Dans la tenue** (`member.apparence.tenue`, `validApparence`) : `haut.piece`, `bas.piece`, `chaussures`, et les
couvre-chefs et accessoires des pièces avec les autres (`couvre_chef`, `accessoires`) ; sans pièce, rien n'est écrit
(une tenue d'avant reste telle quelle). Les noms : `DATA.FAMILLE.PROFIL.APPARENCE.PIECES`. Le tirage des habitants
(`tirerApparence`) ne les prend pas ; « 🎲 Au hasard » de l'armoire, si (une fois sur deux pour chaque place).

**Vérifié** : `tests/engine/personnages-pieces.test.mjs` (les pièces proposées sont celles dessinées ; les tenues
valides et refusées ; chacune assemblée dans les 117 cases, adulte et enfant ; le short, les bottes, le bouclier, le
balai, le heaume, les moufles) ; une tenue sans pièce s'assemble comme avant (`personnages-apparence`,
`personnages-planches` inchangés) ; dans Chromium, l'armoire (les vignettes, le miroir), la tenue de sorcière enfilée,
sur la carte et dans le médaillon.

**Limites du lot 1** : les jambes gardent leur forme (les genouillères des jambières, le revers d'un pantalon ne se
voient que par leurs couleurs) ; le chapeau de sorcière descend sur les yeux (dessiné ainsi) ; la montre et le sifflet
font quelques pixels. **Suite** : d'autres lots (`tenues.LOTS`), des pièces à trouver ou à acheter.
