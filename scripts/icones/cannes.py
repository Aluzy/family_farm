#!/usr/bin/env python3
"""Les icônes des niveaux de la canne à pêche (data/crops.json CANNE.NIVEAUX : bois, cuivre, fer, or ; docs/jeu.md § 16,
F11) : l'icône de la canne (fishing_pole_and_fish.png, 32 × 32), sa perche de la couleur du métal (la canne en bois
garde l'icône de départ) ; dans assets/icones/, icones.json reçoit leur emoji. Puis : python3 scripts/icones/build.py.

Usage (depuis la racine du dépôt) : python3 scripts/icones/cannes.py
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
from pixel import ASSETS  # noqa: E402

ICONES = os.path.join(ASSETS, 'icones')
PERCHE = [(106, 68, 38), (138, 90, 52), (176, 122, 72)]       # la perche de bois (sombre → clair)
NIVEAUX = {
    '🎣‍🟠': ('canne_cuivre', [(150, 72, 32), (206, 116, 58), (246, 178, 120)]),
    '🎣‍⚙': ('canne_fer', [(96, 104, 116), (150, 160, 172), (214, 220, 226)]),
    '🎣‍🟡': ('canne_or', [(170, 120, 20), (226, 182, 46), (255, 236, 140)]),
}


def main():
    base = Image.open(os.path.join(ICONES, 'fishing_pole_and_fish.png')).convert('RGBA')
    chemin = os.path.join(ICONES, 'icones.json')
    with open(chemin, encoding='utf8') as f:
        table = json.load(f)
    for emoji, (fichier, rampe) in NIVEAUX.items():
        im = base.copy()
        px = im.load()
        t = dict(zip(PERCHE, rampe))
        for y in range(im.height):
            for x in range(im.width):
                if px[x, y][3] and px[x, y][:3] in t:
                    px[x, y] = t[px[x, y][:3]] + (255,)
        im.save(os.path.join(ICONES, fichier + '.png'))
        table[emoji] = fichier + '.png'
    with open(chemin, 'w', encoding='utf8') as f:
        json.dump(table, f, ensure_ascii=False, indent=1)
    print(f'{len(NIVEAUX)} icônes de canne ; puis : python3 scripts/icones/build.py')


if __name__ == '__main__':
    main()
