#!/usr/bin/env python3
"""Les potelets des pièces aux murs de bois et de pierre (js/engine/potelets.js ; js/carte/ferme/chantier.js syncPotelets) :
un poteau de chêne contre la face du mur du fond, et ses jambes de force sous la corniche. En définition fine : 1,5 px
d'image par px de jeu (BLOCS_CARTE.hd.echelle) ; une image fait 48 × 45, la hauteur de la face d'un mur (30 px).

assets/potelets.png, 8 images : gauche (nu, jambe à droite), droite (nu, jambe à gauche), milieu (nu, jambe à gauche,
jambe à droite, les deux).

    python3 scripts/carte/potelets.py [--apercu <png>]
"""
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from nuances import bruit, rampe, ton  # noqa: E402

ASSETS = os.path.join(ICI, '..', '..', 'assets')
W, H = 48, 45
LARGE = 8                     # la largeur du poteau, contour compris
PORTEE, CHUTE = 20, 13        # ce que la jambe avance sur le mur, ce qu'elle descend le long du poteau
CONTOUR = (44, 18, 12)
# des chênes voisins, l'ombre vers le froid, la lumière vers le chaud
BOIS = [rampe([(56, 26, 30), (98, 48, 34), (140, 80, 46), (178, 114, 66), (212, 154, 98), (240, 200, 146)], 160),
        rampe([(60, 28, 28), (106, 52, 32), (150, 84, 44), (186, 118, 62), (218, 158, 94), (244, 204, 140)], 160),
        rampe([(56, 26, 28), (98, 48, 34), (140, 79, 44), (178, 113, 64), (212, 153, 96), (238, 199, 144)], 160)]


def bois(u, v, s):
    """Le fil du bois : u en travers, v le long ; → un écart de ton."""
    fil = math.sin(u * 1.9 + 1.3 * math.sin(v * 0.17 + s) + s)
    return 0.05 * fil + 0.045 * bruit(u, v // 5, s) + 0.02 * bruit(u, v, s + 1)


def poteau(px, x0, s):
    R = BOIS[s % 3]
    for y in range(H):
        for x in range(x0, x0 + LARGE):
            u = x - x0
            if u in (0, LARGE - 1):
                px[x, y] = CONTOUR + (255,)
                continue
            # le bord gauche éclairé, la face, le bord droit dans l'ombre
            g = {1: 0.8, 2: 0.66, LARGE - 3: 0.46, LARGE - 2: 0.3}.get(u, 0.57)
            g += bois(u, y, 11 * s)
            g -= max(0, 1 - y / 5) * 0.3              # l'ombre sous la corniche
            g -= 0.1 * max(0, (y - H + 9) / 9)        # le pied, plus sombre
            px[x, y] = ton(R, g) + (255,)
    # une gerce, un nœud, et la cheville qui tient la jambe
    for y in range(27, 35):
        px[x0 + 3 + (y > 31), y] = ton(R, 0.24 + 0.02 * (y % 3)) + (255,)
    for dx, dy, g in ((4, 21, 0.2), (5, 21, 0.28), (4, 22, 0.34), (5, 22, 0.74)):
        px[x0 + dx, y0y(dy)] = ton(R, g) + (255,)
    # le chant du pied, posé sur le sol
    for x in range(x0, x0 + LARGE):
        px[x, H - 1] = CONTOUR + (255,)


def y0y(y):
    return min(H - 2, y)


def jambe(px, x_poteau, sens, s):
    """Une jambe de force : du poteau (en bas) à la corniche (en haut), inclinée ; `sens` : -1 à gauche, 1 à droite. Son
    chant du dessus est clair, son dessous dans l'ombre ; elle porte une ombre sur le mur."""
    R = BOIS[(s + 1) % 3]
    ep = 6
    for k in range(PORTEE):
        x = x_poteau + sens * k
        haut = CHUTE - k                               # le dessus de la jambe à cette colonne
        for v in range(-1, ep + 3):
            y = haut + v
            if not (0 <= y < H and 0 <= x < W):
                continue
            if v in (-1, ep):
                px[x, y] = CONTOUR + (255,)
            elif v > ep:
                if px[x, y][3] < 255:
                    px[x, y] = (24, 10, 18, 80 if v == ep + 1 else 40)
            else:
                g = [0.8, 0.66, 0.56, 0.48, 0.38, 0.28][v] + (0.03 if sens < 0 else -0.03)
                g += bois(v, k, 5 * s + sens)
                g -= max(0, 1 - y / 5) * 0.28
                if k < 2:
                    g -= 0.12                          # l'angle contre le poteau
                px[x, y] = ton(R, g) + (255,)


def image(sorte, g, d, s):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = im.load()
    x0 = {'gauche': 0, 'droite': W - LARGE, 'milieu': (W - LARGE) // 2}[sorte]
    # l'ombre du poteau sur le mur, à sa droite (la lumière vient de la gauche)
    for y in range(H):
        for i, a in ((0, 84), (1, 42)):
            x = x0 + LARGE + i
            if x < W:
                px[x, y] = (24, 10, 18, a)
    if g:
        jambe(px, x0 - 1, -1, s)
    if d:
        jambe(px, x0 + LARGE, 1, s)
    poteau(px, x0, s)
    return im


def images():
    return [image('gauche', 0, 0, 0), image('gauche', 0, 1, 0), image('droite', 0, 0, 1), image('droite', 1, 0, 1),
            image('milieu', 0, 0, 2), image('milieu', 1, 0, 2), image('milieu', 0, 1, 2), image('milieu', 1, 1, 2)]


def main():
    L = images()
    planche = Image.new('RGBA', (W * len(L), H), (0, 0, 0, 0))
    for i, im in enumerate(L):
        planche.paste(im, (i * W, 0))
    planche.save(os.path.join(ASSETS, 'potelets.png'), optimize=True)
    n = len({p for p in planche.get_flattened_data() if p[3] == 255}) if hasattr(planche, 'get_flattened_data') else len(
        {p for p in planche.getdata() if p[3] == 255})
    print(f'assets/potelets.png : {len(L)} images, {n} couleurs')
    if '--apercu' in sys.argv:
        fond = Image.new('RGBA', planche.size, (150, 100, 60, 255))
        fond.alpha_composite(planche)
        fond.resize((fond.width * 5, fond.height * 5), 0).save(sys.argv[sys.argv.index('--apercu') + 1])


if __name__ == '__main__':
    main()
