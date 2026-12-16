# Consigne pour nano banana — le voilier de commerce (8 directions)

Joindre, dans cet ordre :
1. `planche_voilier_gabarit.png` : le gabarit à remplir (8 cases, une direction par case) ;
2. `planche_voilier_references.png` : le style du jeu (le port, à l'échelle : le personnage fait 16 × 32 px) ;
3. (facultatif) `planche_voilier_eau.png` : l'eau du jeu, pour accorder les couleurs.

## Prompt (en anglais, mieux suivi par le modèle)

Fill the 8 cells of the first image (a 4 × 2 grid on a white background) with the SAME small cargo sailing ship,
one view per cell, in the exact pixel-art style of the second image (a cozy farming game, crisp pixel art, about 16 px
per tile, dark 1-pixel outline, light from the top-left, rich shading with warm highlights and cool shadows).

The ship: a small wooden merchant sailing ship (a coastal trading sloop / cog), about 5 tiles long, one mast with a
large cream canvas square sail (reefed half-way, slightly bellied), a small red pennant at the top of the mast, a
raised stern deck with a tiller and a small wooden cabin, a hull of warm brown planks with a dark tarred waterline band
and a painted teal stripe, rope rigging, and cargo on the open deck: wooden crates, barrels, burlap sacks tied under a
net. Same colors, same cargo and same proportions in every cell.

Camera: the game's top-down 3/4 view (seen from above at 45°): we always see the deck from above AND the side of the
hull; depths are foreshortened (about 10/16). Never a pure side view, never a pure top view, no perspective
vanishing point (orthographic).

Direction: in each cell, the bow points where the arrow of the cell points, and the hull sits on the dashed outline
drawn in the cell (the dashed outline is the hull's footprint on the water; the mast and sail rise above it).
1 N: bow up, we see the stern and the transom. 2 NE: bow up-right. 3 E: bow right, side view of the hull from the
starboard. 4 SE: bow down-right. 5 S: bow down, we see the bow head-on. 6 SW: bow down-left. 7 W: bow left.
8 NW: bow up-left. The sail faces the same wind in every cell (it always fills toward the bow).

Output: keep the 4 × 2 grid and the cell borders exactly where they are; draw nothing outside the ship (no water,
no waves, no shadow, no text, no labels — remove the grey labels, arrows and dashed lines); plain pure white
background (#FFFFFF) around each ship so it can be cut out. One ship per cell, centered on its dashed outline, the
same size in every cell, nothing touching the cell borders.

## Après la génération
Détourer chaque case (fond blanc), réduire à l'échelle du jeu (la coque ≈ 80 px de long, le personnage 16 × 32),
puis repasser les couleurs et les contours au pixel près, comme pour les planches précédentes.
