#!/usr/bin/env python3
"""Trois fenêtres du village, chacune dans l'objet qui l'ouvre (scripts/ui/fenetres_lieux.py : les mêmes morceaux, 172 px de
large, 2 px CSS par px) :
  lieu_place_*.png   la place du village : le panneau du village lui-même (assets/meublehd_panneau_village.png), son petit
                     toit de bardeaux, ses poteaux, ses planches dorées, des papiers punaisés, ses pieds dans l'herbe ;
  lieu_commun_*.png  le coffre commun : la malle rouge ouverte, son couvercle ferré, le dedans sombre, les récoltes qui
                     dépassent devant, sa serrure de laiton ;
  registre_*.png     les villageois : le registre du village, un livre relié de cuir vert, ses coins de laiton, la
                     tranche de ses pages (registre_cadre.png, 48 × 48, une bordure à 9 morceaux de 10 : la fenêtre
                     prend la largeur qu'elle veut), son papier (registre_page.png, 64 × 64, sans couture), son
                     marque-page (registre_ruban.png).
Le CSS : css/jeu.css (« Les fenêtres du village »). Lancer : python3 scripts/ui/fenetres_village.py [--apercu <png>]"""
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
sys.path.insert(0, os.path.join(ICI, '..', 'carte'))
import fenetres as F  # noqa: E402
from fenetres import FER, LAITON, PIERRE, Toile, W, bruit, couleurs, doux, famille, plaque, plancher, rampe, rivet, ton  # noqa: E402
from fenetres_lieux import B, CONTOUR, case_base, contour_v, ellipse, ombre_bords, panneau_base, sprite  # noqa: E402

P = 24
# les bois du panneau : ses bardeaux roux, ses poteaux bruns, ses planches dorées
BARDEAU = famille([(44, 20, 22), (98, 50, 34), (150, 84, 50), (186, 116, 70), (222, 162, 108)], s=81, k=5, d=12)
POTEAU = famille([(34, 18, 20), (74, 42, 30), (116, 70, 44), (154, 100, 62), (196, 144, 96)], s=82, k=3)
DORE = famille([(70, 40, 24), (138, 88, 44), (188, 130, 68), (218, 164, 94), (242, 202, 136)], s=83, k=4, d=5)
HERBE = rampe([(18, 40, 30), (40, 80, 36), (78, 122, 44), (126, 164, 58), (186, 208, 104)], 160)
PAPIERS = rampe([(120, 88, 58), (206, 178, 132), (238, 220, 182), (250, 238, 210), (255, 250, 234)], 160)
# la malle
LAQUE = famille([(48, 8, 18), (112, 20, 28), (174, 36, 36), (216, 70, 54), (246, 136, 104)], s=84, k=4, d=8)
DEDANS = famille([(20, 10, 14), (44, 24, 22), (70, 40, 32), (98, 60, 44), (130, 86, 62)], s=85, k=4, d=3)
LIN = rampe([(132, 104, 74), (214, 190, 148), (242, 226, 192), (252, 242, 218), (255, 251, 238)], 160)
# le registre
CUIR = rampe([(10, 24, 26), (22, 50, 42), (42, 84, 62), (76, 122, 84), (136, 172, 118)], 160)
TRANCHE = rampe([(118, 86, 54), (188, 154, 104), (230, 206, 158), (250, 238, 206)], 120)
PAGE = rampe([(214, 186, 138), (244, 228, 192), (252, 242, 214), (255, 250, 232)], 160)
RUBAN = rampe([(70, 10, 24), (144, 28, 40), (204, 58, 54), (240, 122, 96)], 120)


def morceaux(nom, ims):
    for k, t in ims.items():
        t.save(f'{nom}_{k}.png')
        print(f'assets/ui/{nom}_{k}.png : {t.w} × {t.h}, {couleurs(t.im)} couleurs')


# ---------------------------------------------------------------- la place : le panneau du village
def bardeaux(t, y0, y1, x0, x1, s):
    """Les rangs de bardeaux du toit, vus d'en haut : chacun sa teinte, son bout inégal, l'ombre du rang du dessus."""
    for y in range(y0, y1):
        rang, v = divmod(y - y0, 6)
        for x in range(x0, x1):
            xx = x + rang * 7 + 3
            k, u = divmod(xx, 14)
            R = BARDEAU[(k * 3 + rang * 2) % len(BARDEAU)]
            long = 4 + (1 if bruit(k, rang, s) > 0.1 else 0)       # (le bout : plus ou moins long)
            g = 0.56 + 0.12 * bruit(k, rang, s + 1) + 0.04 * math.sin(u * 0.9 + 2 * doux(x, y, s + 2, 5)) + 0.025 * bruit(x, y, s + 3)
            g += (0.16, 0.06, 0, -0.03, -0.08, -0.26)[v]
            if v > long:
                g = 0.12
            if u == 0:
                g -= 0.26
            elif u == 1:
                g += 0.08
            g += 0.07 * (1 - (x - x0) / (x1 - x0)) - 0.03
            t.put(x, y, ton(R, max(0.03, min(0.97, g))))


def poteaux(t, y0, y1, oy=0, larg=B, x_g=0):
    for y in range(y0, y1):
        yy = (y + oy) % P
        for cote in (0, 1):
            for u in range(larg):
                x = x_g + u if not cote else W - x_g - larg + u
                g = 0.54 + 0.05 * math.sin(u * 1.4 + 2 * doux(u + cote * 40, yy, 86, 6, P // 6)) + 0.025 * bruit(x, yy, 87)
                g += 0.2 if u == 1 else 0.08 if u == 2 else -0.22 if u == larg - 2 else 0
                g += -0.08 if cote else 0.03
                t.put(x, y, CONTOUR if u in (0, larg - 1) else ton(POTEAU[cote], g))


def poutre(t, y0, h, R, s, x0=0, x1=W, dessus=2):
    for y in range(y0, y0 + h):
        v = y - y0
        for x in range(x0, x1):
            g = 0.8 - 0.05 * v if v < dessus else 0.54 - 0.2 * (v - dessus) / max(1, h - dessus)
            g += 0.04 * math.sin(x * 0.21 + 3 * doux(x, v, s, 9)) + 0.025 * bruit(x, y, s + 1)
            t.put(x, y, ton(R[(x // 58) % len(R)], g))
    for x in range(x0, x1):
        t.put(x, y0 - 1, CONTOUR)
        t.put(x, y0 + h, CONTOUR)


def place_fond(t, y0, y1, oy):
    plancher(t, B, y0, W - B, y1, DORE, 12, 88, 77, py=P, oy=oy)
    ombre_bords(t, y0, y1)
    poteaux(t, y0, y1, oy)


def place_haut():
    H = 46
    t = Toile(W, H)
    place_fond(t, 34, H, (34 - H) % P)
    bardeaux(t, 5, 31, 0, W, 90)
    # le faîte : sa planche ronde, ses deux bouts qui dépassent
    for y in range(1, 6):
        for x in range(2, W - 2):
            g = (0.62, 0.84, 0.72, 0.52, 0.32)[y - 1] + 0.04 * math.sin(x * 0.3 + 2 * doux(x, y, 91, 8)) + 0.02 * bruit(x, y, 92)
            t.put(x, y, ton(POTEAU[2], g))
    for cx in (4, W - 5):
        for y in range(0, 7):
            for x in range(cx - 3, cx + 4):
                t.put(x, y, ton(POTEAU[1], 0.72 - 0.07 * y - 0.03 * (x - cx) + 0.03 * bruit(x, y, 93)))
    # la rive : le chant du toit, puis son ombre sur les planches
    for x in range(W):
        t.put(x, 31, ton(POTEAU[2], 0.7 + 0.04 * bruit(x, 0, 94)))
        t.put(x, 32, ton(POTEAU[2], 0.4 + 0.04 * bruit(x, 1, 94)))
        t.put(x, 33, CONTOUR)
        for i in range(7):
            t.assombrit(x, 34 + i, 0.6 - 0.08 * i)
    # quelques feuilles tombées, un peu de mousse au bas du toit
    for i, (cx, cy) in enumerate(((13, 27), (40, 29), (96, 28), (150, 26), (161, 28), (66, 12), (128, 16))):
        for dy in range(-2, 2):
            for dx in range(-4, 5):
                if dx * dx / 16 + dy * dy / 3 < 1 + 0.4 * bruit(cx + dx, cy + dy, 95):
                    t.put(cx + dx, cy + dy, ton(HERBE, 0.5 - 0.08 * dy - 0.03 * dx + 0.12 * bruit(cx + dx, cy + dy, 96)))
    t.contour(cotes='hgd')
    return t


def place_bas():
    H = 44
    t = Toile(W, H)
    place_fond(t, 0, 8, 0)
    # l'herbe du sol, au fond, puis la traverse et les pieds
    for y in range(8, H):
        for x in range(W):
            t.put(x, y, ton(HERBE, 0.44 + 0.012 * (y - 18) + 0.09 * doux(x, y, 97, 6) + 0.07 * bruit(x, y, 98)))
    for y in range(18, 27):
        for x in range(W):
            t.assombrit(x, y, 0.42 - 0.045 * (y - 18))
    poutre(t, 8, 9, DORE, 99, 0, W)
    for x in (4, W - 5):
        rivet(t, x, 12, FER, 0)
    poteaux(t, 18, H - 6)
    for x0 in (0, W - B):                       # les ombres des pieds, vers la droite
        for i in range(12):
            for k in range(3):
                if B + x0 + i < W:
                    t.assombrit(B + x0 + i, 34 + k + i // 4, 0.3 - 0.02 * i)
    for x0 in (0, W - B - 3):                   # les deux pierres au pied des poteaux
        for y in range(H - 13, H - 3):
            for x in range(x0, x0 + B + 3):
                v = y - (H - 13)
                if v in (0, 9) and x in (x0, x0 + B + 2):
                    continue
                g = 0.84 - 0.05 * v if v < 4 else 0.56 - 0.05 * (v - 4)
                t.put(x, y, ton(PIERRE if not isinstance(PIERRE[0], list) else PIERRE[0], g + 0.05 * bruit(x, y, 100) + 0.05 * doux(x, y, 101, 3)))
    for i in range(170):                        # les brins, une touffe ici et là
        x = int(((bruit(i, 0, 102) + 1) / 2) * W)
        bas = H - 1 - int((bruit(i, 1, 102) + 1) * 7)
        h = 3 + int((bruit(i, 2, 102) + 1) * 2)
        for k in range(h):
            if 18 < bas - k < H:
                t.put(x + round(k * 0.3 * bruit(i, 3, 102)), bas - k, ton(HERBE, 0.34 + 0.5 * k / h + 0.1 * bruit(i, 4, 102)))
    fleurs = ((34, 33, (250, 236, 240)), (52, 38, (246, 206, 90)), (118, 34, (222, 130, 190)), (136, 39, (250, 236, 240)), (84, 40, (246, 206, 90)))
    for cx, cy, c in fleurs:
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            t.put(cx + dx, cy + dy, tuple(round(v * (1 if dy < 1 else 0.8)) for v in c))
        t.put(cx, cy, (232, 160, 40))
        for k in range(2, 5):
            t.put(cx, cy + k, ton(HERBE, 0.25))
    contour_v(t, 0, 18)
    for x in range(W):
        t.put(x, H - 1, CONTOUR)
    contour_v(t, 18, H)
    return t


def papier_9():
    """Un papier punaisé : son bord clair en haut, son ombre sur la planche, le milieu tous les 16 px."""
    t = Toile(32, 32)
    for y in range(32):
        for x in range(32):
            bas = 28
            droite = 28
            if x > droite or y > bas or x < 1 or y < 1:
                if 3 < x <= droite + 2 and 3 < y <= bas + 2:
                    t.put(x, y, (44, 22, 12), 90)
                continue
            u, v = x % 16, y % 16
            g = 0.72 + 0.03 * math.sin(2 * math.pi * (u + 2 * v) / 16) + 0.018 * bruit(u, v, 112)
            if x == 1 or y == 1:
                g = 0.97
            elif x >= droite or y >= bas:
                g = 0.34
            elif x >= droite - 1 or y >= bas - 1:
                g = 0.58
            t.put(x, y, ton(PAPIERS, g))
    return t


def note_24():
    """Une case : un petit papier épinglé dans un creux de la planche."""
    t = Toile(24, 24)
    for y in range(24):
        for x in range(24):
            if x > 21 or y > 21 or x < 1 or y < 1:
                if 2 < x and 2 < y:
                    t.put(x, y, (44, 22, 12), 100)
                continue
            g = 0.68 - 0.006 * y + 0.03 * doux(x, y, 113, 5) + 0.02 * bruit(x, y, 114)
            g = 0.95 if x == 1 or y == 1 else 0.3 if x == 21 or y == 21 else g
            t.put(x, y, ton(PAPIERS, g))
    return t


# ---------------------------------------------------------------- le coffre commun : la malle rouge
def bandes_fer(t, y0, y1, xs=(26, W - 36), larg=10, s=120, rivets=8):
    """Les ferrures de la malle, qui montent sur le couvercle : le bord éclairé, un rivet tous les `rivets`."""
    for x0 in xs:
        for y in range(y0, y1):
            for u in range(larg):
                g = 0.7 - 0.045 * u + 0.05 * doux(x0 + u, y, s, 4) + 0.03 * bruit(x0 + u, y, s)
                g = 0.94 if u == 1 else 0.24 if u == larg - 2 else g
                t.put(x0 + u, y, CONTOUR if u in (0, larg - 1) else ton(FER, g))
        for y in range(y0 + 4, y1 - 2, rivets):
            rivet(t, x0 + larg // 2, y, FER, 0)


def commun_fond(t, y0, y1, oy):
    plancher(t, B, y0, W - B, y1, DEDANS, 12, 121, 63, py=P, oy=oy)
    ombre_bords(t, y0, y1, k=0.5)
    for y in range(y0, y1):                     # les flancs laqués, leur cornière de fer
        yy = (y + oy) % P
        for cote in (0, 1):
            for u in range(B):
                x = u if not cote else W - 1 - u
                g = 0.5 + 0.05 * doux(u, yy, 122, 5, 6 if P % 6 == 0 else None) + 0.03 * bruit(u, yy, 123 + cote)
                g += (0.1 if u < 3 else 0) - (0.12 if cote else -0.04)
                c = ton(LAQUE[cote], g)
                if u in (6, 7):
                    c = ton(FER, 0.78 if (u == 6) != bool(cote) else 0.42)
                t.put(x, y, CONTOUR if u in (0, 5, 8) else c)
        if yy % 12 == 6:
            for x in (3, W - 4):
                rivet(t, x, y, LAITON, 0)


def laque(t, y0, y1, s, larg=8, clair=0.0):
    for y in range(y0, y1):
        k, v = divmod(y - y0, larg)
        for x in range(1, W - 1):
            g = 0.52 + clair + 0.05 * bruit(k, 0, s) + 0.05 * math.sin(v * 1.2 + 2 * doux(x, y, s + 1, 10)) + 0.02 * bruit(x, y, s + 2)
            g += {0: 0.16, 1: 0.07, larg - 2: -0.08, larg - 1: -0.26}.get(v, 0) + 0.07 * (1 - x / W) - 0.03
            t.put(x, y, ton(LAQUE[k % 4], max(0.03, min(0.97, g))))


def commun_haut():
    H = 44
    t = Toile(W, H)
    commun_fond(t, 33, H, (33 - H) % P)
    laque(t, 2, 30, 130, 7, 0.02)
    for y in range(2, 30):                      # le bombé du couvercle : clair en haut, sombre vers le bas
        for x in range(1, W - 1):
            v = (y - 2) / 28
            if v < 0.3:
                t.melange(x, y, (255, 214, 170), 0.2 * (1 - v / 0.3))
            else:
                t.assombrit(x, y, 0.3 * (v - 0.3))
    bandes_fer(t, 1, 30, rivets=9)
    for x in range(1, W - 1):                   # le jonc de laiton du bord, l'ombre du couvercle dedans
        for i, g in enumerate((0.9, 0.6, 0.3)):
            t.put(x, 30 + i, ton(LAITON, g + 0.05 * bruit(x, i, 131)))
        t.put(x, 29, CONTOUR)
        t.put(x, 33, CONTOUR)
        for i in range(6):
            t.assombrit(x, 34 + i, 0.6 - 0.1 * i)
    for x, y in ((0, 0), (1, 0), (0, 1), (0, 2), (2, 0), (1, 1), (3, 0), (0, 3)):   # les coins arrondis
        for xx in (x, W - 1 - x):
            t.put(xx, y, (0, 0, 0), 0)
    plaque(t, W // 2 - 9, 26, W // 2 + 9, 37, LAITON, 132, vis=False)
    t.contour(cotes='hgd')
    return t


def carotte(o, x, y, s):
    for i in range(13):
        l = max(0, round(3.2 - i * 0.24))
        for d in range(-l, l + 1):
            g = 0.7 - 0.1 * d / 3 - 0.012 * i + (-0.16 if (i % 4 == 2 and d > -l + 1) else 0) + 0.03 * bruit(i, d, s)
            o.put(x + i, y + d + i // 5, ton(CAROTTE, g))
    for k in range(-2, 3):
        for i in range(7):
            o.put(x - 1 - i, y - round(k * i * 0.34) - i // 3, ton(HERBE, 0.5 + 0.06 * i - 0.05 * k + 0.05 * bruit(i, k, s)))


def boule(o, x, y, r, R, s, queue=True):
    def f(u, v, px, py):
        g = 0.62 - 0.22 * u - 0.24 * v + 0.35 * max(0, 1 - ((u + 0.4) ** 2 + (v + 0.45) ** 2) * 7) + 0.03 * bruit(px, py, s)
        return ton(R, max(0.05, min(0.97, g)))
    ellipse(o, x, y, r, r * 0.94, f)
    if queue:
        o.put(x, y - r, (70, 40, 24))
        o.put(x + 1, y - r - 1, (90, 54, 30))
        o.put(x + 2, y - r - 1, ton(HERBE, 0.6))


CAROTTE = rampe([(110, 36, 14), (190, 78, 20), (236, 126, 36), (252, 182, 88), (255, 226, 160)], 120)
POMME = rampe([(76, 8, 18), (156, 24, 30), (214, 54, 42), (244, 122, 84), (255, 214, 180)], 120)
POIRE = rampe([(70, 74, 20), (136, 142, 36), (190, 192, 62), (226, 224, 116), (250, 246, 190)], 120)
MIE = rampe([(84, 44, 18), (156, 92, 40), (206, 142, 70), (236, 186, 112), (252, 224, 168)], 120)


def commun_bas():
    H = 56
    t = Toile(W, H)
    commun_fond(t, 0, 22, 0)
    for y in range(4, 22):                      # le fond de la malle, plus sombre derrière les récoltes
        for x in range(B, W - B):
            t.assombrit(x, y, 0.03 * (y - 4))

    def recoltes(o):
        for i, x in enumerate((16, 26, 145, 155)):
            boule(o, x, 17 - (i % 2) * 2, 6, POMME, 140 + i)
        for i, x in enumerate((112, 122)):
            boule(o, x, 16, 6, POIRE, 144 + i)
        for i, (x, y) in enumerate(((48, 15), (54, 11), (46, 19))):
            carotte(o, x, y, 146 + i)

        def pain(u, v, px, py):
            g = 0.66 - 0.2 * v - 0.12 * u + 0.03 * bruit(px, py, 150)
            if abs((px + py // 2) % 8 - 4) < 1 and v < 0.3:
                g += 0.2
            return ton(MIE, g)
        ellipse(o, 90, 17, 15, 7, pain)
        ellipse(o, 133, 20, 6, 6, lambda u, v, px, py: ton(HERBE, 0.62 - 0.2 * u - 0.2 * v + 0.14 * math.sin(math.atan2(v, u) * 7) + 0.04 * bruit(px, py, 151)))
    sprite(t, recoltes, 0, 0)
    # le devant : son bord vu d'en haut, ses planches laquées, ses ferrures, la serrure
    for x in range(1, W - 1):
        for i in range(4):
            t.put(x, 23 + i, ton(LAITON if i < 1 else LAQUE[1], (0.92 if i < 1 else 0.86 - 0.04 * i) + 0.03 * bruit(x, i, 152)))
        t.put(x, 22, CONTOUR)
        t.put(x, 27, CONTOUR)
    laque(t, 28, H - 1, 153, 9)
    for y in range(44, H - 1):
        for x in range(1, W - 1):
            t.assombrit(x, y, 0.025 * (y - 44))
    bandes_fer(t, 28, H - 1, rivets=9)
    for x0 in (1, W - 13):                      # les coins ferrés
        for y in range(H - 13, H - 1):
            for x in range(x0, x0 + 12):
                a, b = (x - x0 if x0 == 1 else x0 + 11 - x), H - 2 - y
                if a + b <= 12:
                    t.put(x, y, CONTOUR if a + b == 12 else ton(FER, 0.6 - 0.02 * (x - x0) + 0.02 * b + 0.04 * bruit(x, y, 154)))
        rivet(t, x0 + (3 if x0 == 1 else 8), H - 5, FER, 0)
    plaque(t, W // 2 - 11, 27, W // 2 + 11, 45, LAITON, 155)
    for y in range(32, 41):
        for x in range(W // 2 - 2, W // 2 + 2):
            if y < 36 or x in (W // 2 - 1, W // 2):
                t.put(x, y, (26, 12, 8))
    contour_v(t, 0, H)
    for x in range(W):
        t.put(x, H - 1, CONTOUR)
    return t


def commun():
    f = commun_fond

    def panneau(t):
        panneau_base(t, lambda x, y: ton(LIN, 0.7 + 0.03 * math.sin(math.pi * x / 2) * math.sin(math.pi * y / 2) + 0.015 * bruit(x % 16, y % 16, 160)),
                     3, LAQUE[2], s=161)
    corps, pan, case = Toile(W, P), Toile(32, 32), Toile(24, 24)
    f(corps, 0, P, 0)
    panneau(pan)
    case_base(case, DEDANS[2], 0.46, 162)
    return {'haut': commun_haut(), 'corps': corps, 'bas': commun_bas(), 'panneau': pan, 'case': case}


def place():
    corps = Toile(W, P)
    place_fond(corps, 0, P, 0)
    return {'haut': place_haut(), 'corps': corps, 'bas': place_bas(), 'panneau': papier_9(), 'case': note_24()}


# ---------------------------------------------------------------- les villageois : le registre
def registre():
    N, E, C = 48, 10, 6                         # la bordure : 6 de cuir, 4 de tranche
    t = Toile(N, N)
    for y in range(N):
        for x in range(N):
            d = min(x, y, N - 1 - x, N - 1 - y)
            if d >= E or (min(x, N - 1 - x) + min(y, N - 1 - y)) < 3:
                continue
            u, v = (x - E) % 28, (y - E) % 28
            lum = 0.1 if d == min(x, y) else -0.1
            if d < C:
                g = 0.46 + lum * 0.7 + 0.06 * bruit(u, v, 170) + {0: 0, 1: 0.22, 2: 0.08, 5: -0.2}.get(d, 0) * (1 if lum > 0 else 0.6)
                c = ton(CUIR, g)
                le_long = u if min(y, N - 1 - y) == d else v
                if d == 3 and le_long % 4 < 2:      # la couture
                    c = ton(LAITON, 0.62 + lum)
                if d in (0, C - 1):
                    c = CONTOUR
            else:
                k = d - C                            # la tranche des pages, feuille à feuille
                c = ton(TRANCHE, (0.36, 0.78, 0.5, 0.86)[k] + (0.08 if lum > 0 else -0.06) + 0.03 * bruit(u, v, 171))
            t.put(x, y, c)
    for sx, sy in ((0, 0), (1, 0), (0, 1), (1, 1)):  # les coins de laiton
        for a in range(E):
            for b in range(E):
                if a + b < 3 or a + b > 12:
                    continue
                x, y = (a if not sx else N - 1 - a), (b if not sy else N - 1 - b)
                bord = a == 0 or b == 0 or a + b == 3 and min(a, b) < 2 or a + b == 12
                g = 0.6 + (0.1 if not sx else -0.06) + (0.1 if not sy else -0.08) - 0.02 * (a + b) + 0.04 * bruit(x, y, 172)
                t.put(x, y, CONTOUR if bord else ton(LAITON, g))
        rivet(t, 4 if not sx else N - 5, 4 if not sy else N - 5, LAITON, 0)
    page = Toile(64, 64)
    for y in range(64):
        for x in range(64):
            o = (math.sin(2 * math.pi * (x + 2 * math.sin(2 * math.pi * y / 64)) / 64) + math.sin(2 * math.pi * (2 * y - x) / 64)
                 + math.sin(2 * math.pi * (3 * x + y) / 64)) / 3
            page.put(x, y, ton(PAGE, 0.56 + 0.06 * o + 0.022 * bruit(x, y, 173) + (0.05 if bruit(x // 3, y, 174) > 0.9 else 0)))
    r = Toile(12, 34)
    for y in range(34):
        for x in range(12):
            if y > 26 and abs(x - 5.5) < (y - 26) * 0.8:
                continue
            g = 0.6 - 0.03 * x + 0.06 * math.sin(y * 0.5) + 0.03 * bruit(x, y, 175) + (0.16 if x == 1 else -0.14 if x == 10 else 0)
            r.put(x, y, ton(RUBAN, g - (0.3 - 0.06 * y if y < 5 else 0)))
    r.contour()
    return {'cadre': t, 'page': page, 'ruban': r}


def main():
    F.SORTIE = os.path.join(ICI, '..', '..', 'assets', 'ui')
    L = {'lieu_place': place(), 'lieu_commun': commun(), 'registre': registre()}
    for nom, ims in L.items():
        morceaux(nom, ims)
    if '--apercu' in sys.argv:
        out = Image.new('RGBA', (560, 230), (96, 150, 70, 255))
        for i, nom in enumerate(('lieu_place', 'lieu_commun')):
            y = 4
            for k in ('haut', 'corps', 'corps', 'corps', 'bas'):
                out.alpha_composite(L[nom][k].im, (4 + 180 * i, y))
                y += L[nom][k].h
            out.alpha_composite(L[nom]['panneau'].im, (16 + 180 * i, 60))
            out.alpha_composite(L[nom]['case'].im, (60 + 180 * i, 60))
        out.alpha_composite(L['registre']['cadre'].im, (370, 4))
        out.alpha_composite(L['registre']['page'].im, (424, 4))
        out.alpha_composite(L['registre']['ruban'].im, (494, 4))
        out.resize((1680, 690), 0).save(sys.argv[sys.argv.index('--apercu') + 1])


if __name__ == '__main__':
    main()
