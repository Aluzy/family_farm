# Consigne pour nano banana — la main et le sac à dos

Les deux boutons du bas de l'écran : la **main** (le centre de la roue d'outils) et le **sac à dos** (la sacoche).
Joindre `gabarit.png` (à remplir : quatre cases vides, deux par dessin, le dessin actuel à gauche) et `references.png`
(des icônes du jeu, à la même échelle). Le fond est magenta (#FF00FF).

Au retour, un dessin de chaque est choisi, détouré, réduit à 32 × 32 et remplace `assets/icones/hd_main.png` et
`assets/icones/hd_sac_a_dos.png` (puis `python3 scripts/icones/build.py`).

## Prompt (en anglais, mieux suivi par le modèle)

Image 1 is a template sheet for a cozy farming game in crisp pixel art; image 2 shows icons of the same game (the
style to follow). Fill the FOUR empty dashed boxes of image 1 with new icons. Each box is a 32 × 32 pixel icon shown
at ×10: one game pixel is a square block of 10 × 10 image pixels. Draw on that grid, with crisp square pixels of
exactly that size, no anti-aliasing, no finer detail, no blur.

Row 1, boxes 2 and 3 — THE HAND (the "pick up with bare hands" tool): a friendly farmer's open hand, palm towards us,
exactly four fingers and one thumb, clearly separated and slightly spread, natural proportions, a short blue
work-shirt cuff at the wrist.
- Box 2: the open palm, upright, a bit tilted to the right.
- Box 3: a hand reaching to pick something up, seen from the back, fingers gently curved downwards.

Row 2, boxes 2 and 3 — THE BACKPACK (the inventory button): a sturdy, round, well-filled adventurer's backpack in warm
brown leather, seen from the front and slightly from above (we see the top of the flap), one big flap with a golden
buckle, a front pocket, two small side pockets, a rolled blue blanket tied on top with two straps.
- Box 2: closed, neat.
- Box 3: the same bag, the flap half open, a carrot top and a wooden tool handle sticking out.

Style of all four, like image 2:
- the drawing fills the box (1 or 2 empty game pixels around it), centred, readable at a very small size: a strong,
  simple silhouette, big clear shapes;
- few colours (10 to 30 per icon) laid in clean flat patches, no gradients, no dithering, no noise;
- light from the top-left: warm highlights on the top and left, cooler and darker shades at the bottom right;
- a dark outline ONE game pixel wide, almost black on the shadow side, a dark tint of the object on the lit side;
- no shadow on the ground, no glow, no text, no frame, no extra object.

Output: the whole sheet, same size and same layout as image 1; keep the two current drawings and the labels exactly as
they are; remove the dashed lines of the filled boxes; the background stays a perfectly flat pure magenta (#FF00FF),
including between the fingers and inside the straps. Never use magenta or pink in the drawings.
