# Consigne pour nano banana — les arbres

Deux images à faire, l'une après l'autre dans la même conversation (pour garder le même style).

Le saule n'y est pas : l'île prend le dessin du saule d'ornement.

## 1. Les arbres, sans aucun fruit

Joindre, dans cet ordre : `gabarit_arbres.png` (les arbres à refaire), puis `references.png` (le style à suivre).

### Prompt (en anglais, mieux suivi par le modèle)

The first image is a sheet of trees from a cozy farming game; each cell shows one tree, scaled up, with its French name
and its size in the game under it. All trees are at the same scale (each game pixel is a 4 × 4 block). Redraw EVERY
tree in its own cell, in the exact pixel-art style of the trees of the second image (rich, polished pixel art: visible
clumps of leaves, each clump lit from the top-left and shaded at the bottom right, many shades of green, a trunk with
bark and roots, a dark thin outline). Keep for each tree its place in the cell, its size (written under it) and the
bottom of its trunk exactly where it is. The camera looks down at 45°: the crown is seen slightly from above.

Each species must be recognisable by its shape, its leaves and its bark, not only by its shade of green:
- Chêne: oak, broad irregular crown, lobed leaves, thick brown trunk. Grand chêne: the same oak, old and huge, with
  heavy branches and big roots.
- Hêtre: beech, dense oval crown, bright green, smooth grey trunk.
- Bouleau: birch, light airy crown, yellow-green, thin white trunk with black marks.
- Sapin: fir, tall and narrow, layered drooping branches, dark green. Petit sapin: a small young fir, rounder.
- Châtaignier: chestnut, wide round crown, long toothed leaves, twisted trunk.
- Pommier: apple tree, low round crown, short crooked trunk. Poirier: pear tree, taller, pyramid-shaped crown.
- Cerisier: cherry tree, open spreading crown, shiny reddish-brown bark with horizontal lines.
- Abricotier: apricot tree, wide flattened crown, round yellow-green leaves. Pêcher: peach tree, small open crown, long
  narrow drooping leaves, blue-green.

IMPORTANT: no fruits, no flowers and no chestnuts on any tree, only leaves: the game adds them.

Draw nothing outside the objects (no ground, no shadow on the ground); keep the grid, the cell borders and the labels
exactly where they are; plain pure white background (#FFFFFF). Nothing touches the cell borders.

## 2. Les fruits et les fleurs, seuls

Joindre `gabarit_fruits.png` et l'image des arbres obtenue juste avant.

### Prompt

The first image is an empty grid; each cell has the French name of a fruit or a blossom and its size in the game. Draw
in each dashed box ONE item as very small pixel art: each square of the faint grid is exactly one pixel, one flat
color per square, no smaller detail. Same light (top-left), same outline and same palette as the trees of the second
image, so the fruits can be placed on their leaves: a light pixel at the top-left, a darker side at the bottom right, a
dark thin outline, a tiny stalk or leaf when there is room. Remove the faint grid and the dashed boxes; keep the cell
borders and the labels; plain pure white background (#FFFFFF).

## Après la génération
Déposer les images ici sous les noms `retour_arbres.jpg` et `retour_fruits.jpg` (ou `.png`).
