# Consigne pour nano banana — les herbes qui se récoltent

Joindre, dans cet ordre :
1. `gabarit.png` : les herbes à refaire, une par case (deux dessins par sorte) ;
2. le modèle de style : `scripts/carte/planches/nature_sauvages_dessine.jpg` (les fleurs et les buissons du jeu).

## Prompt (en anglais, mieux suivi par le modèle)

The first image is a sheet of wild grasses and plants from a cozy farming game; each cell shows one plant, scaled up,
with its French name and its size in the game under it. All plants are at the same scale (each game pixel is an 8 × 8
block). Redraw EVERY plant in its own cell, in the style of the second image (rich, polished pixel art: dark 1-pixel outline, light from the top-left, many shades per material with warm
highlights and cool shadows, every plank, stone or leaf with its own slightly different tone, darker corners and
contact shadows).

Keep for each plant its place in the cell, its size (written under it) and its foot exactly where it is. The camera
looks down at 45°: the leaves open around the foot, those at the front overlap those at the back. The two drawings of
the same plant are two different tufts of the same species, with the same colors.

The species, so that each one is recognisable at a glance:
- Fougère: fern, arching fronds. Herbe de la forêt: dark shade grass. Herbe du pré: fresh bright meadow grass.
- Herbe sèche: dry golden grass. Herbes de montagne: short alpine herbs with a few tiny yellow flowers.
- Bruyère: heather, a low cushion of pink-purple flowers. Jonc: rushes, stiff dark stems with brown tips.
- Oyat: dune grass, pale grey-green, long thin blades. Chardon: thistle, spiny blue-grey leaves, blue-violet heads.
- Roseaux: tall reeds with feathery beige plumes. Massette: cattails with brown velvet heads.
- Nénuphar: two water-lily pads lying flat on the water. Ail des ours: wild garlic, wide leaves, white star flowers.
- Salicorne: samphire, jointed green stems with red tips.

Draw nothing outside the objects (no ground, no shadow on the ground); keep the grid, the cell borders and the labels
exactly where they are; the background is plain pure magenta
(#FF00FF), one flat color, no gradient and no glow: keep it everywhere around the objects AND in every gap seen through
them (between two branches, two legs, two planks), with a sharp edge. Never use that magenta, nor a magenta reflection,
in a drawing. Nothing touches the cell borders.

## Après la génération
Déposer l'image ici sous le nom `retour.jpg` (ou `.png`).
