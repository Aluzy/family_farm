# Consigne pour nano banana — les poissons

Joindre `gabarit.png` : 9 poissons déjà dans le jeu (leurs icônes de 32 × 32, agrandies) et 12 cases vides, chacune au
nom d'une espèce à dessiner (son eau entre parenthèses : l'étang, la mer, le fond de la mer).

## Prompt (en anglais, mieux suivi par le modèle)

This is a sheet of fish icons from a cozy farming game (32 × 32 pixel icons, scaled up). Fill each EMPTY dashed cell
with the fish named under it, in exactly the same style as the existing fish of the sheet: same size and same
orientation (the fish swims to the left, seen from the side), a dark 1-pixel outline (black on the shadow side),
few colors (10 to 30) painted in patches, light from the top-left, warm highlights and cool shadows, a small bright
eye, no ground shadow, the fish filling the width of its cell. All fish are at the same scale (each icon pixel is a
4 × 4 block): keep that pixel size exactly, no finer detail than the existing fish. Make each species easy to recognise by its real
silhouette and colors:
- Carpe (common carp): deep golden-bronze body, large scales, barbels at the mouth.
- Tanche (tench): olive-green, thick body, small red eye, rounded fins.
- Perche (European perch): greenish with dark vertical bars, orange-red lower fins, spiny dorsal fin.
- Gardon (roach): silver body, red eye, reddish fins.
- Anguille (eel): long snake-like brown-olive body, yellowish belly, curved in an S to fit the square.
- Maquereau (mackerel): blue-green back with dark wavy stripes, silver belly, forked tail.
- Rouget (red mullet): pink-red body, yellow side stripe, two barbels under the chin.
- Sole (common sole): a flat oval flatfish seen from above, sandy brown with dark speckles, both eyes on top.
- Merlan (whiting): slim silver-grey body, three soft dorsal fins.
- Thon (tuna): big torpedo-shaped body, dark blue back, silver belly, small yellow finlets near the tail.
- Lotte (monkfish): huge flat head with a wide toothy mouth, brown mottled body, a small lure on its head.
- Congre (conger eel): long dark grey body, pale belly, continuous dorsal fin, curved to fit.

Output: keep the grid, the cell borders, the labels and the existing fish exactly as they are; remove the dashed
boxes once filled; white background.
