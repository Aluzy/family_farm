#!/usr/bin/env python3
"""Les icônes des niveaux de l'arrosoir (data/crops.json ARROSOIR.NIVEAUX : bois, cuivre, fer, or, platine ; docs/jeu.md
§ 16, F8) : l'arrosoir de référence (scripts/icones/arrosoir.png, 32 × 32, une cuve verte), sa cuve et son bec repeints
de la matière du niveau, la lumière gardée (la clarté de chaque pixel suit la rampe de la matière, le froid dans
l'ombre, le chaud dans la lumière) ; l'anse de métal reste. Dans assets/icones/, icones.json reçoit leur emoji. Puis :
python3 scripts/icones/build.py.

Usage (depuis la racine du dépôt) : python3 scripts/icones/arrosoirs.py
"""
import colorsys
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
from pixel import ASSETS  # noqa: E402

ICONES = os.path.join(ASSETS, 'icones')
SOURCE = os.path.join(HERE, 'arrosoir.png')
# (l'emoji de chaque niveau, son fichier, la rampe de sa matière, de l'ombre à la lumière)
NIVEAUX = {
    '🚿‍🪵': ('arrosoir_bois', [(40, 26, 24), (92, 58, 36), (146, 96, 56), (198, 146, 92), (236, 200, 150)]),
    '🚿‍🟠': ('arrosoir_cuivre', [(46, 22, 24), (112, 50, 30), (184, 96, 50), (230, 152, 96), (255, 214, 170)]),
    '🚿‍⚙': ('arrosoir_fer', [(26, 30, 40), (66, 74, 88), (116, 126, 140), (172, 182, 194), (226, 232, 238)]),
    '🚿‍🟡': ('arrosoir_or', [(56, 34, 16), (138, 96, 20), (206, 160, 40), (244, 210, 92), (255, 244, 186)]),
    '🚿‍⚪': ('arrosoir_platine', [(40, 46, 62), (100, 112, 134), (160, 174, 194), (212, 222, 236), (250, 252, 255)]),
}


def vert(rgb):
    """La cuve et le bec : les pixels verts (pas l'anse grise ni le contour noir)."""
    h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in rgb))
    return 0.22 <= h <= 0.5 and s >= 0.1


def clarte(rgb):
    return 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]


def rampe(stops, t):
    """La couleur à `t` (0 à 1) le long de la rampe : une interpolation entre ses tons."""
    t = min(1.0, max(0.0, t)) * (len(stops) - 1)
    i = min(int(t), len(stops) - 2)
    f = t - i
    return tuple(round(a + (b - a) * f) for a, b in zip(stops[i], stops[i + 1]))


def main():
    base = Image.open(SOURCE).convert('RGBA')
    px0 = base.load()
    verts = [clarte(px0[x, y][:3]) for y in range(base.height) for x in range(base.width) if px0[x, y][3] and vert(px0[x, y][:3])]
    bas, haut = min(verts), max(verts)
    chemin = os.path.join(ICONES, 'icones.json')
    with open(chemin, encoding='utf8') as f:
        table = json.load(f)
    for emoji, (fichier, stops) in NIVEAUX.items():
        im = base.copy()
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                p = px[x, y]
                if p[3] and vert(p[:3]):
                    px[x, y] = rampe(stops, 0.08 + 0.9 * (clarte(p[:3]) - bas) / (haut - bas)) + (p[3],)
        im.save(os.path.join(ICONES, fichier + '.png'))
        table[emoji] = fichier + '.png'
    with open(chemin, 'w', encoding='utf8') as f:
        json.dump(table, f, ensure_ascii=False, indent=1)
    print(f'{len(NIVEAUX)} icônes d\'arrosoir ; puis : python3 scripts/icones/build.py')


if __name__ == '__main__':
    main()
