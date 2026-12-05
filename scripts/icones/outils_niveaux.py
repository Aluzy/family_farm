#!/usr/bin/env python3
"""Les icônes des niveaux de la hache, de la pioche, de la houe et de la faux (data/crops.json <OUTIL>.NIVEAUX : pierre,
cuivre, fer, or, platine ; docs/jeu.md § 16, F12) : l'icône de l'outil (32 × 32), sa tête (sa lame) de la couleur du
métal ; dans assets/icones/, icones.json reçoit leur emoji. Puis : python3 scripts/icones/build.py.

Usage (depuis la racine du dépôt) : python3 scripts/icones/outils_niveaux.py
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
from pixel import ASSETS  # noqa: E402

ICONES = os.path.join(ASSETS, 'icones')

# Les métaux (sombre → clair).
METAUX = {
    'pierre': ('🪨', [(104, 98, 88), (146, 138, 124), (196, 188, 172)]),
    'cuivre': ('🟠', [(150, 72, 32), (206, 116, 58), (246, 178, 120)]),
    'fer': ('⚙', [(96, 104, 116), (150, 160, 172), (214, 220, 226)]),
    'or': ('🟡', [(170, 120, 20), (226, 182, 46), (255, 236, 140)]),
    'platine': ('⚪', [(124, 136, 158), (186, 198, 216), (248, 250, 255)]),
}
ACIER = [(108, 116, 126), (154, 163, 173), (214, 220, 226)]
# Chaque outil : son emoji, son image, les tons de sa tête (sombre → clair), le nom de ses fichiers.
OUTILS = [
    ('⚒', 'hammer_and_pick.png', ACIER, 'pioche'),
    ('🪓', 'axe.png', ACIER, 'hache'),
    ('⛏', 'pick.png', ACIER, 'houe'),
    ('🌾‍🔪', 'ear_of_rice+hocho.png', [(100, 112, 126), (154, 168, 184), (223, 231, 239)], 'faux'),
]


def main():
    chemin = os.path.join(ICONES, 'icones.json')
    with open(chemin, encoding='utf8') as f:
        table = json.load(f)
    n = 0
    for emoji, image, tete, nom in OUTILS:
        base = Image.open(os.path.join(ICONES, image)).convert('RGBA')
        for metal, (marque, rampe) in METAUX.items():
            im = base.copy()
            px = im.load()
            t = dict(zip(tete, rampe))
            for y in range(im.height):
                for x in range(im.width):
                    if px[x, y][3] and px[x, y][:3] in t:
                        px[x, y] = t[px[x, y][:3]] + (255,)
            fichier = f'{nom}_{metal}.png'
            im.save(os.path.join(ICONES, fichier))
            table[f'{emoji}‍{marque}'] = fichier
            n += 1
    with open(chemin, 'w', encoding='utf8') as f:
        json.dump(table, f, ensure_ascii=False, indent=1)
    print(f'{n} icônes d\'outils ; puis : python3 scripts/icones/build.py')


if __name__ == '__main__':
    main()
