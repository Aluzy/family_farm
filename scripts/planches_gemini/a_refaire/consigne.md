# Consigne pour nano banana — les dessins de la carte à refaire

Les dessins de la carte qui ne viennent pas d'une planche générée (dessinés par les scripts de `scripts/carte` et
`scripts/batiments`), par thème : une page par thème (`cuisine.png`, `chambres_1.png`, `chambres_2.png`, `salon.png`,
`commerces.png`, `fetes.png`, `dehors_1.png`, `dehors_2.png`). Chaque case montre le dessin actuel, agrandi, avec son
nom et sa taille en jeu. Leurs vues de dos et de profil, et leurs images animées, suivront le nouveau dessin de face.

Joindre, pour chaque page : la page, puis une planche générée du jeu comme modèle de style
(`scripts/carte/planches/salon_decor.png` ou `scripts/carte/planches/restaurant_decor.png`).

## Prompt (en anglais, mieux suivi par le modèle)

The first image is a sheet of pixel-art objects from a cozy farming game; each cell shows one object, scaled up, with
its name and its size in the game under it. All objects are at the same scale (each game pixel is a 3 × 3 block):
keep that pixel size, so small objects stay as simple as they are in the game. Redraw EVERY object in its own cell, in the style of the second image
(rich, polished pixel art: dark 1-pixel outline, light from the top-left, many shades per material with warm
highlights and cool shadows, every plank, stone, tile or leaf with its own slightly different tone, darker corners
and contact shadows), keeping for each object:
- the same object, the same colors and the same main features (it must stay recognisable);
- the same footprint and proportions (its size in the game, written under it, does not change);
- the game's camera: seen from above at 45° (we see the top AND the front of the object; depths are foreshortened);
  never a pure front view, never a pure top view; openings (an oven mouth, a basin, a drawer) show their inside.
Draw nothing outside the objects (no ground, no shadow on the ground); keep the grid, the cell borders and the labels
exactly where they are; white background.
