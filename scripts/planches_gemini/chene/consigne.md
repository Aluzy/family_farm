# Consigne pour nano banana — le grand chêne

Le chêne clair, celui qui pousse d'un gland planté : le plus gros arbre de l'île (96 × 102 px du jeu, 6 cases de
large). Joindre `gabarit.png` : en haut à gauche la case à remplir (les pointillés, 4 px d'image pour 1 px du jeu,
une case de la carte = 16 px du jeu, le trait rouge = le pied du tronc), à côté le dessin actuel à la même taille, en
bas deux feuillus de la forêt du jeu, à la même échelle (le style de la carte).

Au retour, le dessin remplace assets/chene_hd.png (découpé dans la case, réduit à 192 × 204 : la définition double de
js/carte/ferme/vegetation.js PLANTES_HD).

## Prompt (en anglais, mieux suivi par le modèle)

This sheet is from a cozy farming game in crisp pixel art. Fill the EMPTY dashed box (top left) with a big, majestic
oak tree, the largest tree of the island, in the style of the other trees of the sheet (top right: the current
drawing, same size; bottom: forest trees of the game at the same scale). All drawings use the same scale (4 image
pixels for 1 game pixel): draw with pixels of the same size as the references, no finer detail.

The tree:
- seen from above at 45° like the rest of the map (the game's top-down 3/4 view: we see the crown from slightly
  above, the trunk from the front); never a pure side view, never a pure top view;
- a wide, rounded crown of leaf clusters filling most of the box, each cluster modelled (light from the top-left:
  the top and left of each cluster lit, the bottom and right in shadow), many shades of green per cluster, warm
  yellow-green highlights and cool blue-green shadows, darker hollows between the clusters and under the crown;
- a thick trunk with two or three main branches visible under the crown, rounded (left side lit), with grooved bark;
- tufts of grass at the foot of the trunk that HIDE THE ROOTS completely (no visible roots);
- a thin dark outline, ONE pixel wide (at the game scale), of a dark tint of what it borders: thinner than the bold
  outline of the forest trees;
- the foot of the trunk on the red line; nothing outside the dashed box; no shadow on the ground (the game paints it).

Output: keep the grid, the cell borders, the labels and the other drawings exactly as they are; remove the dashed
box and the thin grid lines of the filled cell; white background.
