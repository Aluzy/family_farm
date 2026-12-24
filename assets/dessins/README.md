# Les dessins

Les 4 dessins sans emoji (bâtiments, arbres, bêtes, boutons), au plus 32×32 : le nom
du fichier est le nom du dessin dans le jeu (`js/ui/pixel-art.js`, `artHtml(nom)`).

## Télécharger

- Une image : l'ouvrir sur GitHub, puis le bouton « Download raw file ».
- Tout le dossier : sur la page du dépôt, « Code » → « Download ZIP ».

## Retoucher

Ces PNG sont les images du jeu, tels quels. Retoucher le fichier du dossier (pas son aperçu
agrandi de `apercu/`) dans un logiciel de pixel art (Aseprite, Piskel, LibreSprite…), sans
anticrénelage ni flou, le remettre à sa place sous le même nom, puis lancer
`python3 scripts/icones/build.py` : il refait la planche lue par le jeu (voir
[`docs/icones.md`](../../docs/icones.md)).

Le style : contour de 1 px dans une teinte très sombre de la couleur de l'objet (jamais du
noir pur), lumière en haut à gauche, 3 à 4 teintes par matière, pas d'anticrénelage.

> Galerie et `apercu/` refaits par `scripts/icones/build.py` : ne pas les modifier à la main.

| Dessin | Fichier |
|:---:|---|
| <img src="apercu/cow.png" width="96" height="96" alt=""> | [`cow.png`](cow.png) |
| <img src="apercu/egg.png" width="96" height="96" alt=""> | [`egg.png`](egg.png) |
| <img src="apercu/sheep-wool.png" width="96" height="96" alt=""> | [`sheep-wool.png`](sheep-wool.png) |
| <img src="apercu/tree-young.png" width="96" height="96" alt=""> | [`tree-young.png`](tree-young.png) |
