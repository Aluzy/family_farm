#!/usr/bin/env python3
"""Les fenêtres de bois de l'accueil (index.html, et l'écran d'accueil du jeu : css/jeu.css, js/ui/ecran-titre.js), dans
le bois du HUD (hud_bois.py). Un pixel d'art = 2 px CSS. Dans assets/ui :
  page_planches.png  128 × 72 : des planches de sapin, sans couture dans les deux sens (le fond d'une fenêtre) ;
  page_cadre.png     48 × 48, une bordure à 9 morceaux de 12 (le milieu vide) : quatre poutres de chêne, des équerres de
                     fer aux coins ; les côtés se répètent tous les 24 px ;
  page_corde.png     6 × 12 : la corde d'une enseigne, qui se répète vers le bas ;
  page_bouton.png    32 × 24, à 9 morceaux de 8 : une planchette ; page_bouton_vert.png : la même, peinte en vert ;
  page_papier.png    32 × 32, à 9 morceaux de 8 : une feuille de parchemin posée sur le bois.
Usage : python3 scripts/ui/page_bois.py [--apercu <png>]"""
import math
import os
import sys

from PIL import Image

from fenetres import CHENE, CONTOUR, FER, RACINE, Toile, bruit, couleurs, rampe, rivet, ton
from fenetres_foyer import CORDE, SAPIN

UI = os.path.join(RACINE, 'assets', 'ui')
VERT = [rampe([(16, 40, 34), (36, 84, 52), (66, 128, 62), (112, 170, 80), (176, 214, 124)], 160),
        rampe([(18, 42, 32), (40, 88, 48), (72, 132, 58), (118, 174, 78), (182, 216, 120)], 160)]
PARCHEMIN = rampe([(170, 134, 92), (222, 192, 146), (244, 224, 184), (252, 240, 212), (255, 250, 232)], 160)
LARGE = 9


def onde(x, y, px, py, s):
    """Un bruit doux, périodique de px et py."""
    return (math.sin(2 * math.pi * (x / px + 0.13 * s) + 2 * math.sin(2 * math.pi * y / py + s))
            + math.sin(2 * math.pi * (3 * x / px - y / py) + s * 2.1)) / 2


def planches():
    W, H = 128, 8 * LARGE
    t = Toile(W, H)
    # (les joints de chaque rang : deux bouts, jamais au droit de ceux du rang voisin)
    joints = [(5, 71), (40, 104), (22, 88), (58, 120), (11, 79), (47, 97), (30, 112), (66, 126)]
    for y in range(H):
        k, v = divmod(y, LARGE)
        a, b = joints[k]
        for x in range(W):
            j = 1 if a <= x < b else 0
            uu = (x - (a if j else b)) % W
            long = (b - a) if j else W - (b - a)
            R = SAPIN[(k * 2 + j) % 3]
            # (le bout de la planche, le long : la même fonction que les autres bois, sur une abscisse qui boucle)
            g = 0.55 + 0.06 * bruit(k, j, 3) + 0.05 * math.sin(v * 1.25 + 2.2 * onde(x, k, W, 8, k)) + 0.05 * onde(x * 1, y, W, H, 5 + j)
            g += 0.02 * bruit(x, y, 7)
            g += {0: 0.14, 1: 0.05, LARGE - 2: -0.08, LARGE - 1: -0.32}.get(v, 0)
            if uu == 0:
                g -= 0.3
            elif uu == 1:
                g += 0.08
            elif uu == long - 1:
                g -= 0.08
            n = (k * 29 + j * 17) % max(1, long - 16) + 8
            d = (uu - n) ** 2 / 5 + (v - 4) ** 2
            if bruit(k, j, 21) > 0.2 and d < 5:
                g -= 0.17 - d * 0.028
            t.put(x, y, ton(R, max(0.03, min(0.97, g))))
    return t


def cadre():
    N, B, P = 48, 12, 24
    t = Toile(N, N)
    for y in range(N):
        for x in range(N):
            if B <= x < N - B and B <= y < N - B:
                continue
            horiz = y < B or y >= N - B
            if horiz and (x < B or x >= N - B):               # le coin : la poutre du haut (du bas) passe dessus
                pass
            v = (y if y < B else y - (N - B)) if horiz else (x if x < B else x - (N - B))
            u = (x if horiz else y) % P
            R = CHENE[(1 if horiz else 2)]
            g = 0.5 + 0.05 * math.sin(v * 1.4 + 2 * onde(u, 0, P, 7, 2 if horiz else 4)) + 0.05 * onde(u, v, P, 24, 3) + 0.02 * bruit(u, v, 9)
            if v == 0 or v == B - 1:
                t.put(x, y, CONTOUR)
                continue
            if horiz:
                g += {1: 0.34, 2: 0.24, 3: 0.12, B - 3: -0.12, B - 2: -0.24}.get(v, 0) - (0 if y < B else 0.06)
            else:
                gauche = x < B
                g += {1: 0.24, 2: 0.12, B - 3: -0.08, B - 2: -0.2}.get(v, 0) + (0.03 if gauche else -0.1)
            t.put(x, y, ton(R, max(0.03, min(0.97, g))))
    # les bords de l'image, à gauche et à droite des poutres du haut et du bas
    for y in range(N):
        for x in (0, N - 1):
            t.put(x, y, CONTOUR)
    # les équerres de fer
    for cx, cy, sx, sy in ((0, 0, 1, 1), (N - 1, 0, -1, 1), (0, N - 1, 1, -1), (N - 1, N - 1, -1, -1)):
        for a in range(B):
            for b in range(B):
                if a + b > B + 3 or (a, b) == (0, 0):
                    continue
                x, y = cx + sx * a, cy + sy * b
                bord = a == 0 or b == 0 or a + b == B + 3 or a == B - 1 or b == B - 1
                g = 0.56 - 0.02 * (x if x < B else x - N + B) - 0.03 * (y if y < B else y - N + B) + 0.04 * bruit(x, y, 11)
                if a == 1 or b == 1:
                    g += 0.16 if (sx > 0 and a == 1) or (sy > 0 and b == 1) else -0.12
                t.put(x, y, CONTOUR if bord else ton(FER, g))
        for a, b in ((3, 3), (8, 3), (3, 8)):
            rivet(t, cx + sx * a, cy + sy * b, FER, 0)
    t.put(0, 0, (0, 0, 0), 0)
    t.put(N - 1, 0, (0, 0, 0), 0)
    t.put(0, N - 1, (0, 0, 0), 0)
    t.put(N - 1, N - 1, (0, 0, 0), 0)
    return t


def corde():
    t = Toile(6, 12)
    for y in range(12):
        for x in range(6):
            if x in (0, 5):
                t.put(x, y, CONTOUR)
                continue
            brin = (x + y) % 4
            t.put(x, y, ton(CORDE, 0.8 - 0.1 * x + {0: -0.4, 1: 0.14, 2: 0.04, 3: -0.1}[brin] + 0.03 * bruit(x, y, 2)))
    return t


def bouton(RR):
    W, H = 32, 24
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            i, j = min(x, W - 1 - x), min(y, H - 1 - y)
            if i + j < 2:
                continue
            if i == 0 or j == 0 or i + j == 2:
                t.put(x, y, CONTOUR)
                continue
            u = x % 16
            g = 0.56 + 0.05 * math.sin(y * 1.1 + 1.6 * onde(u, 0, 16, 5, 3)) + 0.03 * onde(u, y, 16, 24, 6) + 0.015 * bruit(u, y, 4)
            if y == 1:
                g += 0.34
            elif y == 2:
                g += 0.16
            elif y >= H - 4:
                g -= 0.3                                       # le chant, en bas : la planchette est épaisse
            elif y == H - 5:
                g -= 0.14
            if x == 1:
                g += 0.14
            elif x == W - 2:
                g -= 0.16
            t.put(x, y, ton(RR[0], max(0.03, min(0.97, g))))
    return t


def papier():
    N = 32
    t = Toile(N, N)
    for y in range(N):
        for x in range(N):
            i, j = min(x, N - 1 - x), min(y, N - 1 - y)
            if y >= N - 2 or x == N - 1 and y > 1:             # l'ombre de la feuille sur le bois
                if x > 1:
                    t.put(x, y, (40, 20, 14), 110 if y == N - 2 or x == N - 1 else 60)
                continue
            if i + j < 1:
                continue
            g = 0.76 + 0.02 * onde(x % 16, y % 16, 16, 16, 2) + 0.012 * bruit(x % 16, y % 16, 8)
            if x == 0 or y == 0:
                g = 0.98
            elif x == N - 2 or y == N - 3:
                g = 0.3
            elif x == N - 3 or y == N - 4:
                g = 0.62
            t.put(x, y, ton(PARCHEMIN, max(0.03, min(0.99, g))))
    return t


def main():
    ims = {'planches': planches().im, 'cadre': cadre().im, 'corde': corde().im, 'bouton': bouton(SAPIN).im,
           'bouton_vert': bouton(VERT).im, 'papier': papier().im}
    for nom, im in ims.items():
        im.save(os.path.join(UI, f'page_{nom}.png'), optimize=True)
        print(f'assets/ui/page_{nom}.png : {im.width} × {im.height}, {couleurs(im)} couleurs')
    if '--apercu' in sys.argv:
        out = Image.new('RGBA', (300, 170), (96, 150, 70, 255))
        x = 4
        for nom in ('cadre', 'corde', 'bouton', 'bouton_vert', 'papier'):
            out.alpha_composite(ims[nom], (x, 4))
            x += ims[nom].width + 6
        for k in range(2):
            out.alpha_composite(ims['planches'], (4 + 128 * k, 60))
        out.resize((1200, 680), 0).save(sys.argv[sys.argv.index('--apercu') + 1])


if __name__ == '__main__':
    main()
