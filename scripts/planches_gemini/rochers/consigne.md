# Consigne pour nano banana — les rochers, les gisements, les cristaux

Deux planches, une génération chacune (la même consigne, au paragraphe « Details » près). Joindre, dans cet ordre :
1. `gabarit_rochers.png` (puis, pour la seconde génération, `gabarit_gisements.png`) : les dessins à refaire ;
2. `references.png` : le style à suivre, des dessins déjà en jeu ;
3. pour la seconde planche seulement : le retour de la première (la même pierre partout).

Les parois des falaises n'y sont pas : elles se raccordent case à case, le jeu les assemble lui-même.

## Prompt 1 — les rochers et les pierres (en anglais, mieux suivi par le modèle)

The first image is a sheet of rocks and stones from a cozy farming game; each cell shows one object, scaled up, with its
French name and its size in the game under it. All objects are at the same scale (each game pixel is an 8 × 8 block).
Redraw EVERY object in its own cell, in the style of the second image (rich, polished pixel art: dark outline, light
from the top-left, many shades per material with warm highlights and cool shadows, darker corners and contact shadows),
keeping for each object:
- the same kind of rock and the same general silhouette; make the three or four variants of a kind clearly different;
- the same place in the cell, the same width and height (its size in the game does not change), its base on the same
  line;
- the game's camera: seen from above at 45° (we see the flat TOP of the rock, lit, AND its front face, darker, about
  half and half); never a pure front view, never a pure top view.

Details: the rocks are real, chiselled stone, not smooth potatoes: clear facets with sharp edges, each facet with its
own tone, a few cracks, chips and small ledges, some grain, a little lichen; the lit edges are almost cream, the
shadows are blue-grey. "Rocher" is a small brownish boulder; "Gros bloc" is a large grey boulder made of two or three
joined masses, with one or two small stones at its foot; "Rocher moussu" is a pale boulder with a thick cushion of
bright green moss flowing down from its top, and a small fern or grass tuft at its base. "Galets" are two or three
smooth round pebbles; "Pierres" are a small heap of angular stones; "Pierres moussues" are the same with a little moss:
they are tiny, keep them simple and readable, at their size.

Draw nothing outside the objects (no ground, no shadow on the ground); keep the grid, the cell borders and the labels
exactly where they are; the background is plain pure magenta (#FF00FF), one flat color, no gradient and no glow: keep it
everywhere around the objects, with a sharp edge. Never use that magenta, nor a magenta reflection, in a drawing.
Nothing touches the cell borders.

## Prompt 2 — les gisements et les cristaux

Le même texte, avec `gabarit_gisements.png` ; le troisième fichier est le retour de la première planche. Remplacer le
paragraphe « Details » par :

Details: use exactly the same chiselled stone as in the third image (the rocks already redrawn), a darker shade of it.
The deposits ("Fer", "Cuivre", "Or", "Platine") are that rock with thick veins and nuggets of ore set in its facets,
readable at first glance: iron = rust-red and brown nuggets with a dull metal shine; copper = orange copper nuggets with
turquoise-green patina around them; gold = bright yellow nuggets and thin golden veins; platinum = pale, almost white
silver nuggets with a cool blue shine. The three variants of a metal have three different silhouettes. "Quartz" is a
cluster of clear, pale blue-white crystals; "Améthyste" is a cluster of deep violet crystals (a blue violet, never
magenta or pink): sharp prisms of different heights, each with a bright facet on the left, a dark one on the right and a
small highlight at the tip, growing from a little base of dark rock.

## Après la génération
Déposer les images ici sous les noms `retour_rochers.jpg` et `retour_gisements.jpg` (ou `.png`). Les autres dessins de
chaque sorte (galets, pierres), les rochers sous la neige et ceux de la mer suivront la même pierre.
