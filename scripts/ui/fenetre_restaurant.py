#!/usr/bin/env python3
"""La fenêtre du restaurant communautaire (js/ui/restaurant.js), dans les mêmes morceaux que celles du village
(scripts/ui/fenetres_village.py ; 172 px de large, 2 px CSS par px) :
  lieu_restaurant_haut.png     le store rayé rouge et crème, son lambrequin en festons, sa barre de laiton ;
  lieu_restaurant_corps.png    la salle : son lambris de noyer entre deux montants ;
  lieu_restaurant_bas.png      le comptoir : son plateau vu d'en haut, la nappe à carreaux, la marmite qui fume, les
                               assiettes empilées, le pain, la bouteille, la bougie ;
  lieu_restaurant_panneau.png  la carte du menu : un papier crème, un filet rouge ;
  lieu_restaurant_case.png     une case : une assiette de faïence sur la nappe à carreaux.
Le CSS : css/jeu.css (« La fenêtre du restaurant »). Lancer : python3 scripts/ui/fenetre_restaurant.py [--apercu <png>]"""
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
sys.path.insert(0, os.path.join(ICI, '..', 'carte'))
import fenetres as F  # noqa: E402
from fenetres import FER, LAITON, Toile, W, bruit, doux, famille, plancher, rampe, rivet, ton  # noqa: E402
from fenetres_lieux import B, CONTOUR, contour_v, ellipse, ombre_bords, sprite  # noqa: E402
from fenetres_village import MIE, POMME, boule, carotte, morceaux, poteaux, poutre  # noqa: E402

P = 24
NOYER = famille([(26, 12, 14), (58, 30, 26), (92, 52, 38), (128, 78, 54), (168, 112, 78)], s=201, k=4, d=4)
CHENE = famille([(62, 34, 20), (126, 78, 42), (178, 120, 66), (212, 160, 98), (242, 208, 148)], s=202, k=4, d=5)
TOILE_R = rampe([(74, 8, 20), (142, 24, 32), (198, 48, 44), (230, 92, 70), (250, 156, 124)], 160)
TOILE_C = rampe([(140, 106, 88), (212, 184, 146), (242, 224, 188), (252, 242, 218), (255, 252, 240)], 160)
PAPIER = rampe([(196, 164, 116), (236, 216, 176), (250, 238, 210), (255, 250, 232)], 160)
FAIENCE = rampe([(98, 96, 122), (176, 178, 196), (226, 228, 234), (248, 248, 246), (255, 255, 252)], 160)
FONTE = rampe([(14, 14, 24), (38, 38, 52), (70, 70, 84), (112, 110, 120), (172, 166, 166)], 140)
VERRE = rampe([(8, 26, 20), (20, 58, 38), (42, 96, 58), (88, 146, 90), (178, 216, 160)], 120)
SOUPE = rampe([(120, 44, 12), (196, 92, 24), (236, 150, 52), (252, 206, 120)], 120)
CIRE = rampe([(156, 132, 96), (226, 208, 168), (250, 240, 214), (255, 252, 240)], 120)


def carreaux(x, y, c=4):
    """La nappe à carreaux : le rouge plein, le rouge clair là où les fils se croisent, le blanc."""
    a, b = (x // c) % 2, (y // c) % 2
    g = 0.03 * bruit(x % 16, y % 16, 210) + (0.03 if (x + y) % 2 else -0.02)
    if a and b:
        return ton(TOILE_R, 0.5 + g)
    if a or b:
        return ton(TOILE_R, 0.86 + g)
    return ton(TOILE_C, 0.78 + g)


def salle(t, y0, y1, oy):
    plancher(t, B, y0, W - B, y1, NOYER, 12, 211, 62, py=P, oy=oy)
    ombre_bords(t, y0, y1, k=0.45)
    poteaux(t, y0, y1, oy)


def haut():
    H = 46
    t = Toile(W, H)
    salle(t, 34, H, (34 - H) % P)
    # la toile, tendue vers nous : des raies de 12, plus claires en haut, un creux entre deux baleines
    for y in range(5, 40):
        for x in range(W):
            k, u = divmod(x + 4, 12)
            v = y - 5
            bas = 27 + round(4.4 * math.sqrt(max(0, 1 - ((u - 5.5) / 6) ** 2)))       # (le feston de chaque raie)
            if v > bas:
                continue
            R = TOILE_R if k % 2 else TOILE_C
            g = 0.78 - 0.013 * v + 0.05 * math.sin(math.pi * (u + 0.5) / 12) + 0.035 * doux(x, y, 212, 7) + 0.018 * bruit(x, y, 213)
            if u == 0:
                g -= 0.1
            if v >= 20:                          # (le lambrequin, qui pend : face à nous, plus sombre)
                g -= 0.1 + 0.012 * (v - 20)
            if v == 20:
                g += 0.24
            if v == 21:
                g -= 0.12
            if v >= bas - 1:
                g -= 0.24
            t.put(x, y, ton(R, max(0.04, min(0.98, g - 0.05 * x / W))))
    # l'ombre du store sur la salle
    for x in range(B, W - B):
        u = (x + 4) % 12
        bas = 32 + round(4.4 * math.sqrt(max(0, 1 - ((u - 5.5) / 6) ** 2)))
        t.put(x, bas + 1, CONTOUR)
        for i in range(6):
            t.assombrit(x, bas + 2 + i, 0.55 - 0.09 * i)
    for x in list(range(B)) + list(range(W - B, W)):
        bas = 32 + round(4.4 * math.sqrt(max(0, 1 - (((x + 4) % 12 - 5.5) / 6) ** 2)))
        t.put(x, bas + 1, CONTOUR)
    # la barre de laiton du haut, ses deux boules
    for y in range(1, 5):
        for x in range(2, W - 2):
            t.put(x, y, ton(LAITON, (0.68, 0.94, 0.56, 0.3)[y - 1] + 0.04 * bruit(x, y, 214) + 0.03 * math.sin(x * 0.2)))
    for x in range(2, W - 2):
        t.put(x, 5, CONTOUR)
    for cx in (4, W - 5):
        ellipse(t, cx, 3, 3.4, 3.4, lambda u, v, px, py: ton(LAITON, max(0.1, min(0.98, 0.62 - 0.3 * u - 0.3 * v + 0.03 * bruit(px, py, 215)))))
    t.contour(cotes='hgd')
    return t


def assiettes(o, cx, bas, n):
    """Une pile d'assiettes : leurs tranches, puis celle du dessus, vue d'en haut."""
    for i in range(n):
        y = bas - 2 * i
        for dx in range(-9, 10):
            for k in range(2):
                if abs(dx) == 9 and k:
                    continue
                o.put(cx + dx, y - k, ton(FAIENCE, (0.4 if k == 0 else 0.76) - 0.02 * dx + 0.03 * bruit(dx, y, 216)))
    y = bas - 2 * n - 1

    def dessus(u, v, px, py):
        r = math.hypot(u, v)
        g = 0.84 - 0.08 * u - 0.06 * v + 0.02 * bruit(px, py, 217)
        if 0.52 < r < 0.68:
            g -= 0.2 if u + v < 0 else -0.08
        c = ton(FAIENCE, min(0.98, g))
        return ton(TOILE_R, 0.62) if 0.78 < r < 0.9 else c
    ellipse(o, cx, y, 9.5, 5.4, dessus)


def marmite(o, cx, bas):
    def panse(u, v, px, py):
        g = 0.5 - 0.3 * u - 0.24 * v + 0.3 * max(0, 1 - ((u + 0.5) ** 2 + (v + 0.3) ** 2) * 6) + 0.03 * bruit(px, py, 218)
        return ton(FONTE, max(0.06, min(0.95, g)))
    ellipse(o, cx, bas - 9, 16, 11, panse)
    for s in (-1, 1):                            # les anses
        for i, (dx, dy) in enumerate(((16, -13), (17, -13), (18, -12), (18, -11), (18, -10), (17, -9), (16, -9))):
            o.put(cx + s * dx, bas + dy, ton(FONTE, 0.75 - 0.08 * i - (0.15 if s > 0 else 0)))
    ellipse(o, cx, bas - 17, 15, 5.6, lambda u, v, px, py: ton(FONTE, 0.78 - 0.16 * u - 0.1 * v + 0.03 * bruit(px, py, 219)))

    def dedans(u, v, px, py):
        g = 0.56 - 0.12 * v + 0.12 * math.sin(px * 0.8 + 2 * doux(px, py, 220, 4)) + 0.05 * bruit(px, py, 221)
        if v < -0.45:
            return ton(FONTE, 0.12)
        return ton(SOUPE, g)
    ellipse(o, cx, bas - 17, 12.6, 4.2, dedans)
    for x, y, R in ((-6, -16, SOUPE), (3, -15, VERRE), (-1, -17, POMME), (7, -17, CIRE), (-9, -17, VERRE)):
        o.put(cx + x, bas + y, ton(R, 0.72))
        o.put(cx + x + 1, bas + y, ton(R, 0.5))
    for i in range(22):                          # la louche
        x, y = cx + 7 + i * 0.42, bas - 18 - i * 0.62
        o.put(round(x), round(y), ton(LAITON, 0.78 - 0.01 * i))
        o.put(round(x) + 1, round(y), ton(LAITON, 0.4))


def fumee(t, cx, bas):
    for k, x0 in enumerate((-7, 0, 6)):
        for i in range(15):
            x = cx + x0 + round(1.8 * math.sin(i * 0.42 + 0.4 * k))
            for d, f in ((-1, 0.4), (0, 1), (1, 0.8), (2, 0.3)):
                if 0 <= bas - i:
                    t.melange(x + d, bas - i, (255, 240, 220), 0.3 * f * math.sin(math.pi * (i + 1) / 17))


def bouteille(o, cx, bas):
    for y in range(26):
        l = 5 if y < 15 else max(2, 5 - (y - 14)) if y < 18 else 2
        for dx in range(-l, l + 1):
            g = 0.44 - 0.07 * dx + (0.36 if dx == -l + 2 and y < 22 else 0) + 0.03 * bruit(dx, y, 222)
            c = ton(VERRE, max(0.05, g))
            if 4 <= y <= 11:
                c = ton(PAPIER, 0.8 - 0.05 * dx) if y not in (4, 11) else ton(TOILE_R, 0.55 - 0.04 * dx)
            if y >= 23:
                c = ton(CHENE[1], 0.66 - 0.1 * dx)
            o.put(cx + dx, bas - y, c)


def bougie(o, cx, bas):
    ellipse(o, cx, bas - 1, 6.5, 3.2, lambda u, v, px, py: ton(LAITON, 0.66 - 0.2 * u - 0.24 * v + 0.03 * bruit(px, py, 223)))
    for y in range(2, 14):
        for dx in range(-2, 3):
            o.put(cx + dx, bas - y, ton(CIRE, 0.76 - 0.12 * dx + 0.02 * y + 0.03 * bruit(dx, y, 224)))
    o.put(cx, bas - 14, (60, 30, 20))
    for y, l, c in ((15, 1, (255, 170, 60)), (16, 1, (255, 206, 96)), (17, 1, (255, 236, 160)), (18, 0, (255, 214, 110)), (19, 0, (250, 160, 60))):
        for dx in range(-l, l + 1):
            o.put(cx + dx, bas - y, c)


def bas():
    H = 66
    t = Toile(W, H)
    salle(t, 0, 34, 0)
    for y in range(8, 34):
        for x in range(B, W - B):
            t.assombrit(x, y, 0.012 * (y - 8))
            d = math.hypot((x - 146) / 26, (y - 14) / 18)       # (la lueur de la bougie sur le lambris)
            if d < 1:
                t.melange(x, y, (255, 180, 90), 0.34 * (1 - d) ** 1.4)
    fumee(t, 62, 15)
    # le plateau du comptoir, vu d'en haut : ses planches, la nappe à carreaux au milieu qui retombe devant
    for y in range(30, 48):
        for x in range(1, W - 1):
            v, k = y - 30, (y - 30) // 6
            g = 0.7 + 0.012 * v + 0.05 * math.sin(x * 0.16 + 3 * doux(x, y, 225, 11)) + 0.025 * bruit(x, y, 226) - (0.22 if v % 6 == 5 else 0) - 0.05 * x / W
            t.put(x, y, ton(CHENE[k % 4], min(0.97, g)))
    for x in range(W):
        t.put(x, 29, CONTOUR)
    for y in range(48, H - 1):                   # la face du comptoir
        for x in range(1, W - 1):
            k, u = divmod(x, 19)
            g = 0.5 + 0.05 * math.sin(u * 0.8 + 2 * doux(x, y, 227, 9, 5)) + 0.025 * bruit(x, y, 228) + (0.16 if u == 1 else -0.24 if u in (0, 18) else 0)
            g -= 0.5 * max(0, 1 - (y - 48) / 5) * 0.5 + 0.006 * (y - 48)
            t.put(x, y, ton(CHENE[(k * 3) % 4], max(0.04, g)))
    for x in range(1, W - 1):
        t.put(x, 48, ton(CHENE[1], 0.92 + 0.03 * bruit(x, 0, 229)))
        t.put(x, 49, ton(CHENE[1], 0.6 + 0.03 * bruit(x, 1, 229)))
        t.put(x, 50, CONTOUR)
    for x in range(26, W - 26):
        for y in range(30, 60):
            pointe = 59 - abs((x - 26) % 15 - 7) // 2 * 1
            if y > pointe:
                continue
            c = carreaux(x, (y - 30) * 16 // 10 if y < 48 else y - 1)
            t.put(x, y, c)
            if y == 48:
                t.melange(x, y, (255, 255, 245), 0.35)
            elif y > 48:
                t.assombrit(x, y, 0.16 + 0.007 * (y - 48) + 0.05 * math.sin(x * 0.42))
            if y == pointe:
                t.assombrit(x, y, 0.45)
            if x in (26, W - 27):
                t.assombrit(x, y, 0.3)
        for i in range(1, 4):
            t.assombrit(x, 59 - abs((x - 26) % 15 - 7) // 2 + i, 0.42 - 0.12 * i)

    # ce qui attend d'être servi : les ombres d'abord, vers la droite
    for cx, l, y in ((62, 18, 43), (99, 11, 44), (146, 9, 42), (24, 14, 43), (122, 8, 42)):
        for dy in range(-3, 4):
            for dx in range(-l, l + 4):
                if ((dx - 2) / l) ** 2 + (dy / 3.4) ** 2 < 1:
                    t.assombrit(cx + dx, y + dy, 0.34)

    def objets(o):
        def pain(u, v, px, py):
            g = 0.68 - 0.22 * v - 0.12 * u + 0.03 * bruit(px, py, 230)
            if abs((px + py // 2) % 7 - 3) < 1 and v < 0.3:
                g += 0.22
            return ton(MIE, max(0.06, min(0.97, g)))
        ellipse(o, 24, 36, 14, 7, pain)
        marmite(o, 62, 44)
        assiettes(o, 99, 44, 5)
        bouteille(o, 122, 42)
        bougie(o, 146, 43)
        boule(o, 160, 42, 4, POMME, 231)
    sprite(t, objets, 0, 0)
    for x in (6, W - 7):
        rivet(t, x, 56, FER, 0)
    contour_v(t, 0, H)
    for x in range(W):
        t.put(x, H - 1, CONTOUR)
    return t


def carte():
    """La carte du menu : 32 × 32, un papier crème, le filet rouge, un coin orné ; son milieu se répète tous les 16."""
    t = Toile(32, 32)
    for y in range(32):
        for x in range(32):
            d = min(x, y, 31 - x, 31 - y)
            if x + y < 2 or (31 - x) + y < 2 or x + 31 - y < 2 or 62 - x - y < 2:
                continue
            u, v = x % 16, y % 16
            g = 0.74 + 0.025 * math.sin(2 * math.pi * (u + 2 * v) / 16) + 0.016 * bruit(u, v, 232)
            c = ton(PAPIER, g)
            if d == 0:
                c = (92, 46, 26)
            elif d == 1:
                c = ton(PAPIER, 0.98 if (x == 1 or y == 1) else 0.42)
            elif d == 4 and not (min(x, 31 - x) < 7 and min(y, 31 - y) < 7):
                c = ton(TOILE_R, 0.46 + 0.05 * bruit(u, v, 233))
            elif d == 6 and not (min(x, 31 - x) < 8 and min(y, 31 - y) < 8):
                c = ton(TOILE_R, 0.86)
            a, b = min(x, 31 - x), min(y, 31 - y)
            if (a, b) in ((4, 6), (5, 5), (6, 4), (5, 6), (6, 5), (4, 4)):
                c = ton(LAITON, 0.62 if (a, b) != (4, 4) else 0.36)
            t.put(x, y, c)
    return t


def assiette():
    """Une case, 24 × 24 : la nappe à carreaux, une assiette de faïence vue de haut, son liseré bleu."""
    t = Toile(24, 24)
    for y in range(24):
        for x in range(24):
            if min(x, 23 - x) + min(y, 23 - y) < 1:
                continue
            t.put(x, y, CONTOUR if min(x, y, 23 - x, 23 - y) == 0 else carreaux(x + 1, y + 1))
    for y in range(24):
        for x in range(24):
            if ((x - 12.5) / 10.6) ** 2 + ((y - 13.4) / 8.6) ** 2 < 1:
                t.assombrit(x, y, 0.34)

    def f(u, v, px, py):
        r = math.hypot(u, v)
        g = 0.88 - 0.1 * u - 0.1 * v + 0.02 * bruit(px, py, 234)
        if r < 0.66:
            g = 0.8 + 0.08 * v + 0.05 * u + 0.02 * bruit(px, py, 235)
        elif r < 0.75:
            g += -0.24 if u + v < 0 else 0.04
        if r > 0.93:
            g -= 0.18
        return ton(FAIENCE, max(0.1, min(0.98, g)))
    ellipse(t, 11.5, 11.8, 10.2, 8.4, f)
    return t


def corps():
    t = Toile(W, P)
    salle(t, 0, P, 0)
    return t


def main():
    F.SORTIE = os.path.join(ICI, '..', '..', 'assets', 'ui')
    L = {'haut': haut(), 'corps': corps(), 'bas': bas(), 'panneau': carte(), 'case': assiette()}
    morceaux('lieu_restaurant', L)
    if '--apercu' in sys.argv:
        out, y = Image.new('RGBA', (180, 200), (96, 150, 70, 255)), 4
        for k in ('haut', 'corps', 'corps', 'corps', 'bas'):
            out.alpha_composite(L[k].im, (4, y))
            y += L[k].h
        out.alpha_composite(L['panneau'].im, (20, 60))
        out.alpha_composite(L['case'].im, (70, 64))
        out.resize((1080, 1200), 0).save(sys.argv[sys.argv.index('--apercu') + 1])


if __name__ == '__main__':
    main()
