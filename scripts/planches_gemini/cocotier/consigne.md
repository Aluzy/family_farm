# Consigne pour nano banana — le cocotier et la noix de coco

Joindre, dans cet ordre :
1. `gabarit.png` : le gabarit à remplir (6 cases ; les pointillés sont la place de chaque dessin, 4 px d'image pour
   1 px du jeu, une case de la carte = 16 px du jeu) ;
2. `references.png` : le style du jeu (des cultures de la carte, à leur dernier stade, et des plats de l'inventaire).

## Prompt (en anglais, mieux suivi par le modèle)

Fill the 6 cells of the first image (white background, dashed boxes) in the exact pixel-art style of the second image
(top: crops of the map, the style for the palm and the nut; bottom: dishes of the inventory, the style for the
icons) (a cozy farming game, crisp pixel art, dark 1-pixel outline, light from the top-left, rich shading with warm
highlights and cool shadows, no anti-aliasing, no blur). Both images use the same scale (4 image pixels for 1 game
pixel): keep that pixel size exactly, so the new drawings have the same level of detail as the references, no finer.

Top row — objects of the map, seen from above at 45° (the game's top-down 3/4 view: we see the top AND the front of
things; depths are foreshortened; never a pure side view, never a pure top view). Each drawing stands inside its
dashed box, its foot on the bottom edge of the box (the bottom of the box is the ground under the object):
1. A grown coconut palm on a sandy beach: a slender, slightly curved ringed trunk (warm grey-brown, with the typical
   rings), a crown of 7–8 long arching feathery fronds (bright tropical green, lighter on the top-left), a cluster of
   3–4 brown coconuts under the crown, a small tuft of beach grass and a few grains of sand at its foot. No shadow on
   the ground (the game paints it).
2. The same palm, young: a short trunk, 4–5 fronds, no coconuts.
3. One coconut fallen on the sand: a brown hairy oval nut, lying on its side, a little lighter on top.

Bottom row — inventory icons (32 × 32 pixels each, scaled ×4 in the template): few colors (10 to 30), painted in
patches, a black outline on the shadow side (bottom right), no ground shadow, the object filling its square:
4. A coconut: the whole brown hairy nut seen at 3/4, with half an opened coconut showing the white flesh beside it.
5. Coconut milk: a small glass bottle (or a coconut-shell cup) of creamy white milk, a slice of coconut beside it.
6. Coconut cake: a round cake slice or small cake covered with white grated coconut, on a small plate.

Output: keep the grid and the cell borders exactly where they are; draw nothing outside the dashed boxes; remove the
dashed boxes and the thin grid lines; keep the labels under the cells; white background.
