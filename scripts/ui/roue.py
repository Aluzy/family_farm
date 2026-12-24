#!/usr/bin/env python3
"""La roue des outils (js/ui/outils.js), en médaillons de chêne (des pixels doublés, comme les fenêtres) :

- roue_centre.png (32 × 32) : le médaillon du coin en bas à droite, ce qu'on a en main ;
- roue_case.png, roue_case_on.png (26 × 26) : les petits médaillons qui s'ouvrent en cercle autour de lui, le
  second allumé (le choix en cours : un jonc doré tout autour, le fond réchauffé).

Un médaillon : un anneau de chêne tourné (bombé, veiné, chaque quart de sa nuance), un jonc de laiton, un fond de lin
creusé (l'ombre tombe en haut à gauche, sous la lèvre de l'anneau). Lumière en haut à gauche, contour sombre.

Usage : python3 scripts/ui/roue.py
"""
import math
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from fenetres import CHENE, LAITON, SORTIE, Toile, bruit, doux, rampe, ton  # noqa: E402

# le lin du fond : les ombres froides, les lumières chaudes
LIN = rampe([(96, 88, 84), (170, 150, 120), (226, 208, 170), (246, 234, 206), (255, 248, 230)], 140)


def medaillon(nom, R, ep, on=False):
    t = Toile(2 * R, 2 * R)
    for y in range(2 * R):
        for x in range(2 * R):
            dx, dy = x + 0.5 - R, y + 0.5 - R
            d = math.hypot(dx, dy)
            if d > R - 0.5:
                continue
            a = math.atan2(dy, dx)
            lum = -(dx + dy) / (2 * d + 1e-6)        # 1 en haut à gauche, -1 en bas à droite
            if on and d > R - 2:                     # le jonc doré du choix en cours
                t.put(x, y, ton(LAITON, 0.72 + 0.25 * lum + 0.02 * bruit(x, y, 300)))
            elif d > R - ep:                         # l'anneau de chêne, bombé et veiné
                u = (d - (R - ep)) / ep
                g = 0.5 + 0.24 * lum * math.sin(u * math.pi) + 0.05 * math.cos(u * math.pi)
                g += 0.04 * math.sin(a * 7 + 3 * doux(x, y, 301, 4)) + 0.02 * bruit(x, y, 302)
                t.put(x, y, ton(CHENE[int((a + math.pi) / (math.pi / 2)) % 4], g))
            elif d > R - ep - 1.6:                   # le jonc de laiton
                t.put(x, y, ton(LAITON, 0.6 + 0.3 * lum * (1 if d > R - ep - 0.8 else -0.6)))
            else:                                    # le fond de lin, creusé
                ri = R - ep - 1.6
                g = 0.7 - 0.18 * lum * (d / ri) + 0.02 * doux(x, y, 303, 3) + 0.015 * bruit(x, y, 304)
                g += 0.06 if on else 0
                t.put(x, y, ton(LIN, g))
                if d > ri - 2.5:                     # l'occlusion sous la lèvre de l'anneau
                    t.assombrit(x, y, 0.2 * (1 + lum) / 2)
    t.contour()
    return t.save(nom)


if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    for args in (('roue_centre.png', 16, 5), ('roue_case.png', 13, 4), ('roue_case_on.png', 13, 4, True)):
        print(args[0], medaillon(*args), 'couleurs')
