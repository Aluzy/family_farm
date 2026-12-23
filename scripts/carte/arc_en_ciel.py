#!/usr/bin/env python3
"""L'arc-en-ciel après la pluie (docs/jeu.md, G-1 ; js/engine/meteo.js arcEnCiel ; js/carte/ferme/meteo.js) : un grand
arc doux posé sur la vue, comme le voile de la pluie (il n'est pas accroché au monde : la carte est vue de haut, le ciel
n'y est pas). Ses sept bandes, du rouge dehors au violet dedans, fondues les unes dans les autres et floues ; il
s'efface vers le bas (ses pieds dans l'air humide) ; le ciel un peu plus clair sous l'arc.

    python3 scripts/carte/arc_en_ciel.py      écrit assets/arc_en_ciel.png (W × H, le milieu de l'arc en bas au milieu)
"""
import math
import os

from PIL import Image, ImageFilter

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W, H = 320, 200
BANDES = [(232, 72, 72), (246, 150, 64), (248, 224, 92), (104, 200, 104), (80, 160, 232), (92, 96, 200), (156, 96, 200)]
R, EP = 186, 7.5                              # le rayon (le bord rouge) et la largeur d'une bande, en px de l'image
ALPHA, HALO = 150, 26


def melange(a, b, k):
    return tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))


def main():
    cx, cy = W / 2, H + 4
    arc = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    halo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pa, ph = arc.load(), halo.load()
    n = len(BANDES)
    for y in range(H):
        haut = max(0.0, min(1.0, (cy - y) / (H * 0.75)))       # il s'efface vers le bas
        for x in range(W):
            d = math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.05)
            k = (R - d) / EP                                   # 0 … 7 : du rouge (dehors) au violet (dedans)
            if -1 < k < n + 1:
                i = max(0, min(n - 1, int(k)))
                c = melange(BANDES[i], BANDES[min(n - 1, i + 1)], k - int(k) if k > 0 else 0)
                bord = min(1, (k + 1) / 1.5, (n + 1 - k) / 1.5)
                pa[x, y] = (*c, round(ALPHA * bord * haut ** 0.7))
            elif k >= n + 1:                                   # sous l'arc, le ciel plus clair
                ph[x, y] = (255, 252, 236, round(HALO * min(1, (k - n - 1) / 3) * haut))
    arc = arc.filter(ImageFilter.GaussianBlur(2.2))
    halo.alpha_composite(arc)
    halo.save(os.path.join(RACINE, 'assets', 'arc_en_ciel.png'), optimize=True)
    print(f'assets/arc_en_ciel.png : {W} × {H}')


if __name__ == '__main__':
    main()
