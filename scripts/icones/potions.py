#!/usr/bin/env python3
"""Les icônes des potions de peau (data/items.json : potion_peau_*), la fiole ronde bouchée de liège (la maquette A),
une par colorant, en 32 × 32 dans assets/icones/ (hd_potion_peau_<couleur>.png) ; icones.json reçoit leur emoji.
Elles suivent la règle de l'inventaire (scripts/icones/hd32.py) : peu de couleurs posées par taches, un contour noir
côté ombre, pas d'ombre au sol. Le liquide prend la couleur du colorant (les poudres du mortier,
scripts/carte/blocs.py POUDRES) ; ses éclats sont ceux des champignons lumineux.

Usage (depuis la racine du dépôt) : python3 scripts/icones/potions.py   puis : python3 scripts/icones/build.py
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'carte'))
from pixel import ASSETS  # noqa: E402
from nuances import bruit  # noqa: E402

ICONES = os.path.join(ASSETS, 'icones')
NOIR = (16, 10, 14)
VERRE = [(70, 96, 110), (150, 190, 200), (214, 238, 240), (255, 255, 255)]
LIEGE = [(84, 52, 30), (150, 100, 58), (204, 154, 98), (232, 196, 140)]
ECLAT = (255, 255, 220)
# la couleur du liquide, celle de chaque colorant ; et l'emoji de chaque potion (data/items.json)
TEINTES = {'rouge': (214, 58, 58), 'orange': (236, 134, 48), 'jaune': (238, 206, 64), 'vert': (82, 176, 84),
           'bleu': (66, 132, 222), 'violet': (148, 84, 200)}
EMOJIS = {'rouge': '🧪‍🟥', 'orange': '🧪‍🟧', 'jaune': '🧪‍🟨', 'vert': '🧪‍🟩', 'bleu': '🧪‍🟦', 'violet': '🧪‍🟪'}


def melange(a, b, k):
    return tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))


def palette(c):
    """Cinq tons pour le liquide : l'ombre tire vers le violet, la lumière vers le crème."""
    sombre, clair = melange(c, (40, 14, 46), 0.6), melange(c, (255, 244, 210), 0.55)
    return [sombre, melange(sombre, c, 0.5), c, melange(c, clair, 0.5), clair]


def fiole(c):
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    px = im.load()

    def put(x, y, col):
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = (*col, 255)

    P = palette(c)
    cx, cy, r = 15.5, 20, 9.5
    niveau = cy - r * 0.25
    for y in range(32):
        for x in range(32):
            dx, dy = (x + 0.5 - cx) / r, (y + 0.5 - cy) / r
            if dx * dx + dy * dy <= 1:
                if y >= niveau:                                  # le liquide, posé par taches
                    k = 2.4 - 1.6 * dx - 1.2 * dy + 0.4 * bruit(x // 3, y // 3, 7)
                    put(x, y, P[max(0, min(4, int(k)))])
                else:                                            # le verre vide
                    put(x, y, VERRE[max(0, min(2, int(1.6 - 1.2 * dx - 0.8 * dy)))])
            elif 12.5 <= x <= 18.5 and 5 <= y < cy - r + 2:      # le col
                put(x, y, VERRE[1] if x < 16 else VERRE[0])
    for x in range(12, 20):                                      # le bouchon de liège
        for y in range(2, 7):
            put(x, y, LIEGE[3 if x < 14 else 2 if x < 17 else 1])
    for x in range(11, 21):
        put(x, 7, VERRE[2] if x < 15 else VERRE[1])              # la lèvre du col
    for x, y in ((11, 22), (17, 24), (14, 26), (19, 20), (9, 19)):
        put(x, y, ECLAT)                                         # les éclats des champignons lumineux
    put(10, 14, VERRE[3])
    put(11, 13, VERRE[3])
    put(10, 15, VERRE[2])                                        # le reflet du verre
    # le contour : noir côté ombre (bas, droite), le ton sombre du liquide côté lumière
    mat = melange(c, (30, 10, 30), 0.7)
    ajout = {}
    for y in range(32):
        for x in range(32):
            if px[x, y][3]:
                continue
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + ddx, y + ddy
                if 0 <= X < 32 and 0 <= Y < 32 and px[X, Y][3]:
                    ajout[(x, y)] = NOIR if (ddx < 0 or ddy < 0) else mat
                    break
    for (x, y), col in ajout.items():
        put(x, y, col)
    return im


def main():
    chemin = os.path.join(ICONES, 'icones.json')
    table = json.load(open(chemin, encoding='utf-8'))
    for nom, c in TEINTES.items():
        fichier = f'hd_potion_peau_{nom}.png'
        fiole(c).save(os.path.join(ICONES, fichier), optimize=True)
        table[EMOJIS[nom]] = fichier
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(table, f, ensure_ascii=False, indent=1)
    print(f'{len(TEINTES)} potions dessinées')


if __name__ == '__main__':
    main()
