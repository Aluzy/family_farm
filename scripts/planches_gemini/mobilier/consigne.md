# Consigne pour nano banana — le mobilier du dehors

Le lampadaire de la maison et le banc public n'y sont pas : ils sont déjà des dessins de Gemini.

Joindre, dans cet ordre :
1. `gabarit.png` : les dessins à refaire, un par case ;
2. le modèle de style : `scripts/carte/planches/commerces_mobilier.png` (ou `restaurant_decor.png`, au même endroit).

## Prompt (en anglais, mieux suivi par le modèle)

The first image is a sheet of outdoor furniture from a cozy farming game; each cell shows one object, scaled up, with
its French name and its size in the game under it. All objects are at the same scale (each game pixel is a 6 × 6
block). Redraw EVERY object in its own cell, in the style of the second image (rich, polished pixel art: dark 1-pixel outline, light from the top-left, many shades per material with warm
highlights and cool shadows, every plank, stone or leaf with its own slightly different tone, darker corners and
contact shadows), keeping for each object:
- the same object, the same colors and the same main features (it must stay recognisable);
- the same place in the cell, the same footprint and proportions (its size in the game does not change);
- the game's camera: seen from above at 45° (we see the top AND the front of the object; depths are foreshortened);
  never a pure front view, never a pure top view; openings (a planter, a nest box, a trough) show their inside.

Details: the three planters (round, square, long) are empty, filled with dark soil, seen from above; their metal bands
and rims stay plain so the game can repaint them. The benches show their seat from above and their backrest. The two
red chests are the same chest: closed, then slightly open with vegetables and flowers. The nest box has a small
two-sided straw roof and two eggs in the straw. The trough is full of hay.

The two last cells are a wooden fence around a small yard: every post is identical, every horizontal section is
identical and every vertical section is identical, so that the pieces can be cut out and repeated; keep every post
exactly where it is and the rails aligned with them. In the last cell, leave the opening empty.

Draw nothing outside the objects (no ground, no shadow on the ground); keep the grid, the cell borders and the labels
exactly where they are; the background is plain pure magenta
(#FF00FF), one flat color, no gradient and no glow: keep it everywhere around the objects AND in every gap seen through
them (between two branches, two legs, two planks), with a sharp edge. Never use that magenta, nor a magenta reflection,
in a drawing. Nothing touches the cell borders.

## Après la génération
Déposer l'image ici sous le nom `retour.jpg` (ou `.png`). Les vues de dos et de profil des bancs, les autres couleurs
des barrières et le portail suivront le nouveau dessin.
