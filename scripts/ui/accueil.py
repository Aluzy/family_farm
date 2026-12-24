#!/usr/bin/env python3
"""Les fenêtres de l'accueil d'une nouvelle partie (js/ui/depart.js), dans la matière des fenêtres des blocs
(scripts/ui/fenetres.py : des pixels doublés, 172 px d'art de large) :

- la bienvenue : la façade de l'armoire fermée (la corniche, des panneaux de chêne entre deux montants, la plinthe et
  ses pieds) : accueil_haut.png, accueil_corps.png (le motif qui se répète), accueil_bas.png ;
- l'armoire fermée (armoire_fermee.png, 96 × 150) : on la touche, elle s'ouvre (l'écran « Personnaliser ») ;
- le bateau (le départ, « À la barre ») : un cadre d'acajou bordé de cordage, la roue de la barre en haut, une plaque
  de laiton en bas : bateau_haut.png, bateau_corps.png, bateau_bas.png.

Usage : python3 scripts/ui/accueil.py
"""
import math
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from fenetres import (  # noqa: E402
    CHENE, CHENE_CLAIR, LAITON, W, Toile, bruit, corniche, doux, famille, lattes_v, plancher, plaque, rampe, ton,
)

AC_P = 24                 # la période du corps (celle de l'armoire)
MONTANT = 12              # les montants de la façade, de chaque côté


# ---------------------------------------------------------------- la façade de chêne (la bienvenue)
def montants(t, y0, y1, oy):
    """Les deux montants de la façade (chêne clair, un biseau : la gauche éclairée, la droite dans l'ombre)."""
    for y in range(y0, y1):
        yy = (y - y0 + oy) % AC_P
        for u in range(MONTANT):
            for gauche in (True, False):
                x = u if gauche else W - 1 - u
                g = 0.6 + 0.05 * math.sin(yy * 2 * math.pi / AC_P + u * 0.7) + 0.03 * doux(u * 3, yy, 91 + gauche, 4, AC_P // 4)
                g += 0.02 * bruit(x, yy, 92)
                if u == 0:
                    g += 0.18 if gauche else -0.1
                elif u == MONTANT - 1:
                    g -= 0.3                                  # la feuillure contre le panneau
                elif u == MONTANT - 2:
                    g -= 0.1
                if not gauche:
                    g -= 0.12
                t.put(x, y, ton(CHENE_CLAIR[(u // 4 + (0 if gauche else 2)) % 4], g))


def panneau(t, y0, y1, oy):
    """Le panneau entre les montants : des lattes de chêne verticales, plus sombres que les montants ; l'occlusion
    contre eux."""
    lattes_v(t, MONTANT, W - MONTANT, y0, y1, CHENE, 12, 95, py=AC_P, eclaire=-0.06)
    for y in range(y0, y1):
        for x in range(MONTANT, W - MONTANT):
            e = min(x - MONTANT, (W - MONTANT - 1 - x) * 0.6)
            t.assombrit(x, y, max(0, 1 - e / 8) * 0.3 + 0.08)


def accueil_haut():
    H, Y = 34, 24
    t = Toile(W, H)
    panneau(t, Y, H, (Y - H) % AC_P)
    montants(t, Y, H, (Y - H) % AC_P)
    corniche(t, 0, 6, 18)
    for x in range(MONTANT, W - MONTANT):
        t.assombrit(x, Y, 0.5)
        t.assombrit(x, Y + 1, 0.25)
    t.contour(cotes='hgd')
    return t.save('accueil_haut.png')


def accueil_corps():
    t = Toile(W, AC_P)
    panneau(t, 0, AC_P, 0)
    montants(t, 0, AC_P, 0)
    return t.save('accueil_corps.png')


def plinthe_pieds(t, y0, H):
    """La plinthe moulurée (elle déborde d'un pixel) et les pieds en boule, comme l'armoire."""
    profil = [0.86, 0.7, 0.5, 0.34, 0.46, 0.4, 0.2]
    for i, g0 in enumerate(profil):
        for x in range(t.w):
            t.put(x, y0 + i, ton(CHENE[(x // 33) % 4], g0 + 0.03 * bruit(x, i, 61) + 0.04 * (1 - x / t.w)))
    for cx in (12, t.w - 13):
        for y in range(y0 + 7, H):
            for x in range(cx - 5, cx + 6):
                dx, dy = x - cx, y - (y0 + 8)
                if dx * dx / 30 + dy * dy / 9 <= 1:
                    t.put(x, y, ton(CHENE[1], 0.62 - 0.08 * dx / 5 - 0.1 * dy / 3 + 0.02 * bruit(x, y, 62)))


def accueil_bas():
    H = 22
    t = Toile(W, H)
    panneau(t, 0, 6, 0)
    montants(t, 0, 6, 0)
    for x in range(MONTANT, W - MONTANT):     # le bas du panneau, dans l'ombre de la traverse
        for y in range(3, 6):
            t.assombrit(x, y, 0.1 * (y - 2))
    for y in range(6, 11):                    # la traverse basse
        for x in range(W):
            g = 0.58 - 0.05 * (y - 6) + 0.03 * math.sin(x * 0.3 + 2 * doux(x, y, 97, 8)) + 0.02 * bruit(x, y, 98)
            if y == 6:
                g = 0.84
            t.put(x, y, ton(CHENE[(x // 47) % 4], g + 0.05 * (1 - x / W)))
    plinthe_pieds(t, 11, H)
    t.contour(cotes='bgd')
    return t.save('accueil_bas.png')


# ---------------------------------------------------------------- l'armoire fermée (96 × 150)
def armoire_fermee():
    """L'armoire de chêne fermée, vue de face un peu d'en haut (son dessus raccourci) : la corniche et sa coquille, deux
    portes à panneaux en relief, leurs boutons de laiton et l'entrée de serrure, le tiroir, la plinthe et les pieds ;
    une ombre douce au sol."""
    w, h = 96, 150
    t = Toile(w, h)
    # le dessus de la corniche (raccourci) puis sa face moulurée
    for y in range(0, 6):
        for x in range(w):
            g = 0.82 - 0.1 * y / 6 + 0.04 * math.sin(x * 0.55 + 2 * doux(x, y, 41, 7)) + 0.02 * bruit(x, y, 42)
            t.put(x, y, ton(CHENE[(x // 31) % 4], 0.94 if y == 0 else g))
    profil = [0.9, 0.78, 0.62, 0.3, 0.24, 0.3, 0.42, 0.58, 0.66, 0.6, 0.52, 0.46, 0.5, 0.62, 0.54, 0.34]
    for i, g0 in enumerate(profil):
        for x in range(w):
            t.put(x, 6 + i, ton(CHENE[(x // 29 + i // 6) % 4], g0 + 0.04 * math.sin(x * 0.4 + 3 * doux(x, i, 43, 8)) + 0.06 * (1 - x / w) - 0.03))
    cx, cy = w // 2, 20
    for y in range(5, 22):
        for x in range(cx - 12, cx + 13):
            dx, dy = x - cx, cy - y
            r = math.hypot(dx * 0.62, dy)
            if dy < 0 or r > 8.5:
                continue
            g = 0.5 + 0.22 * math.cos(math.atan2(dy, dx) * 9) - 0.18 * dx / 12 + 0.12 * (1 - r / 8.5)
            t.put(x, y, ton(CHENE_CLAIR[1], 0.26 if r > 7.6 else g))
    # la caisse : les deux côtés (2 px de chant), les portes
    y0, y1 = 22, 118
    for y in range(y0, y1):
        for x in range(2, w - 2):
            g = 0.56 + 0.04 * math.sin(x * 0.2 + 3 * doux(x, y, 101, 10)) + 0.02 * bruit(x, y, 102)
            t.put(x, y, ton(CHENE[(x // 23) % 4], g + 0.05 * (1 - x / w)))
        for x in (0, 1):
            t.put(x, y, ton(CHENE_CLAIR[2], 0.78 - 0.1 * x))
        for x in (w - 2, w - 1):
            t.put(x, y, ton(CHENE[2], 0.3 - 0.06 * (x - w + 2)))
    for x in range(w):                         # l'ombre de la corniche
        t.assombrit(x, y0, 0.5)
        t.assombrit(x, y0 + 1, 0.25)

    def porte(x0, x1, s):
        # le cadre de la porte (montants et traverses), le panneau en relief (biseau), une fente au milieu
        for y in range(y0 + 3, y1 - 2):
            for x in range(x0, x1):
                u, v = x - x0, y - (y0 + 3)
                hh = y1 - 2 - (y0 + 3)
                g = 0.62 + 0.05 * math.sin(v * 0.21 + 2 * doux(u, v, s, 8)) + 0.02 * bruit(x, y, s + 1)
                if u == 0 or v == 0:
                    g = 0.88
                elif u == x1 - x0 - 1 or v == hh - 1:
                    g = 0.2
                t.put(x, y, ton(CHENE_CLAIR[(s + u // 9) % 4], g))
        for (py0, py1) in ((y0 + 9, y0 + 48), (y0 + 54, y1 - 9)):   # deux panneaux par porte
            for y in range(py0, py1):
                for x in range(x0 + 5, x1 - 5):
                    u, v = x - (x0 + 5), y - py0
                    pw, ph = x1 - 5 - (x0 + 5), py1 - py0
                    e = min(u, v, pw - 1 - u, ph - 1 - v)
                    g = 0.56 + 0.04 * math.sin(v * 0.3 + 2 * doux(u, v, s + 3, 7)) + 0.02 * bruit(x, y, s + 4)
                    if e < 3:                          # le biseau du panneau en relief
                        haut_gauche = (v == e and u < pw - 1 - e) or (u == e and v < ph - 1 - e)
                        g = (0.82 - 0.08 * e) if haut_gauche else (0.26 + 0.06 * e)
                    t.put(x, y, ton(CHENE[(s + v // 13) % 4], g))
                    if e >= 3 and e < 6:
                        t.assombrit(x, y, 0.06 * (6 - e) * (1 if v < ph / 2 else 0.4))

    porte(4, w // 2 - 1, 3)
    porte(w // 2 + 1, w - 4, 6)
    for y in range(y0 + 3, y1 - 2):            # la fente entre les portes
        t.put(w // 2 - 1, y, (24, 14, 12))
        t.put(w // 2, y, (36, 22, 16))
    for cx in (w // 2 - 5, w // 2 + 4):        # les boutons de laiton, leur ombre
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                d = dx * dx + dy * dy
                if d <= 5:
                    g = 0.62 - 0.12 * (dx + dy) / 2 + (0.3 if d <= 1 and dx + dy < 0 else 0)
                    if d > 3:
                        g = 0.24 if dx + dy >= 0 else 0.5
                    t.put(cx + dx, 72 + dy, ton(LAITON, g))
        t.put(cx - 1, 71, ton(LAITON, 1.0))
        for k in range(3):
            t.assombrit(cx + 2, 74 + k // 2, 0.25)
            t.assombrit(cx + 3, 73 + k, 0.2)
    plaque(t, w // 2 + 2, 78, w // 2 + 8, 86, LAITON, s=60, vis=False, r=1)   # l'entrée de serrure
    for y in (80, 81, 82, 83):
        t.put(w // 2 + 5, y, (24, 14, 10))
    # le tiroir, sous les portes
    for y in range(y1, y1 + 14):
        for x in range(2, w - 2):
            g = 0.52 + 0.04 * math.sin(x * 0.15 + 3 * doux(x, y, 105, 11)) + 0.02 * bruit(x, y, 106)
            t.put(x, y, ton(CHENE[(x // 29) % 4], g + 0.05 * (1 - x / w)))
        t.put(0, y, ton(CHENE_CLAIR[2], 0.76))
        t.put(1, y, ton(CHENE_CLAIR[2], 0.68))
        t.put(w - 2, y, ton(CHENE[2], 0.28))
        t.put(w - 1, y, ton(CHENE[2], 0.24))
    for y in range(y1 + 2, y1 + 12):
        for x in range(6, w - 6):
            g = 0.62 + 0.03 * math.sin(x * 0.12 + 3 * doux(x, y, 107, 12)) + 0.02 * bruit(x, y, 108)
            if y == y1 + 2 or x == 6:
                g = 0.86
            elif y == y1 + 11 or x == w - 7:
                g = 0.22
            t.put(x, y, ton(CHENE_CLAIR[(x // 31) % 4], g))
    for cx in (24, w - 25):
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if dx * dx + dy * dy <= 5:
                    t.put(cx + dx, y1 + 7 + dy, ton(LAITON, 0.62 - 0.12 * (dx + dy) / 2))
        t.put(cx - 1, y1 + 6, ton(LAITON, 1.0))
    # la plinthe et les pieds
    yp = y1 + 14
    profil = [0.86, 0.7, 0.5, 0.34, 0.46, 0.4, 0.2]
    for i, g0 in enumerate(profil):
        for x in range(w):
            t.put(x, yp + i, ton(CHENE[(x // 33) % 4], g0 + 0.03 * bruit(x, i, 61) + 0.04 * (1 - x / w)))
    for cx in (9, w - 10):
        for y in range(yp + 7, yp + 12):
            for x in range(cx - 5, cx + 6):
                dx, dy = x - cx, y - (yp + 8)
                if dx * dx / 26 + dy * dy / 9 <= 1:
                    t.put(x, y, ton(CHENE[1], 0.62 - 0.08 * dx / 5 - 0.1 * dy / 3 + 0.02 * bruit(x, y, 62)))
    t.contour()
    # l'ombre douce au sol, sous les pieds (après le contour : elle n'en a pas)
    for y in range(yp + 10, h):
        for x in range(w):
            dx, dy = (x - w / 2) / (w / 2 + 2), (y - (yp + 12)) / 5
            d = dx * dx + dy * dy
            if d < 1 and not t.pris(x, y):
                t.put(x, y, (10, 12, 30), round(120 * (1 - d)))
    return t.save('armoire_fermee.png')


# ---------------------------------------------------------------- le bateau (le départ, « à la barre »)
TECK = famille([(40, 22, 16), (96, 54, 30), (150, 92, 50), (196, 136, 80), (232, 182, 120)], s=111)
CORDE = rampe([(56, 36, 20), (122, 88, 48), (184, 146, 88), (226, 196, 136), (248, 230, 184)], 140)


def corde_h(t, x0, x1, y, ep=4, s=0):
    """Une corde horizontale torsadée : des torons en biais, le dessus éclairé, le dessous dans l'ombre."""
    for x in range(x0, x1):
        for v in range(ep):
            tor = ((x + v * 2) % 5) / 4
            g = 0.66 - 0.3 * v / (ep - 1) + 0.14 * math.sin(tor * math.pi) - 0.08 + 0.03 * bruit(x, v, s)
            if (x + v * 2) % 5 == 0:
                g -= 0.22
            t.put(x, y + v, ton(CORDE, g))


def corde_v(t, x, y0, y1, ep=4, s=0, py=None):
    for y in range(y0, y1):
        yy = y % py if py else y
        for u in range(ep):
            tor = ((yy + u * 2) % 5) / 4
            g = 0.62 - 0.26 * u / (ep - 1) + 0.14 * math.sin(tor * math.pi) - 0.06 + 0.03 * bruit(u, yy, s)
            if (yy + u * 2) % 5 == 0:
                g -= 0.22
            t.put(x + u, y, ton(CORDE, g))


# La barre : un cadre d'acajou sombre bordé de cordage, la roue de la barre en haut, une plaque de laiton en bas
ACA = famille([(20, 8, 10), (62, 24, 18), (108, 48, 30), (152, 82, 50), (192, 124, 80)], s=151)
CD = 8                    # la bordure de cordage, de chaque côté


def cadre_barre(t, y0, y1, oy):
    plancher(t, CD, y0, W - CD, y1, ACA, larg=12, s=152, joints=70, py=AC_P, oy=oy)
    for y in range(y0, y1):
        for x in range(CD, W - CD):
            e = min(x - CD, (W - CD - 1 - x) * 0.6)
            t.assombrit(x, y, max(0, 1 - e / 8) * 0.35 + 0.1)
    corde_v(t, 2, y0, y1, ep=5, s=153, py=AC_P)
    corde_v(t, W - 7, y0, y1, ep=5, s=154, py=AC_P)
    for x in (0, 1, W - 2, W - 1):
        for y in range(y0, y1):
            t.put(x, y, ton(ACA[1], 0.46 if x < 2 else 0.24))


def roue(t, cx, cy, r):
    """La roue de la barre : la jante de bois, les rayons et leurs poignées tournées, le moyeu de laiton."""
    for y in range(cy - r - 8, cy + r + 9):
        for x in range(cx - r - 8, cx + r + 9):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            a = math.atan2(dy, dx)
            if r - 3 <= d <= r:                              # la jante
                g = 0.66 - 0.26 * (dx + dy) / (2 * r) + 0.06 * math.sin(a * 6) + 0.02 * bruit(x, y, 155)
                if d > r - 0.6:
                    g -= 0.2
                t.put(x, y, ton(TECK[1], g))
            elif d < r + 8:
                k = (a / (math.pi / 4)) % 1
                if min(k, 1 - k) * d * math.pi / 4 < 1.3 and d >= 4:   # les 8 rayons et leurs poignées
                    g = 0.62 - 0.2 * (dx + dy) / (2 * (r + 8))
                    if d > r + 1:
                        g += 0.08 * math.sin((d - r) * 1.4)
                    t.put(x, y, ton(TECK[2], g))
            if d < 4:
                t.put(x, y, ton(LAITON, 0.8 - 0.4 * (dx + dy) / 8))


def bateau():
    H = 62
    t = Toile(W, H)
    cadre_barre(t, 18, H, (18 - H) % AC_P)
    corde_h(t, 0, W, 12, ep=6, s=156)                       # la corde du haut, une boucle à chaque bout
    for y in range(0, 12):
        for x in range(W):
            g = 0.5 - 0.02 * y + 0.04 * math.sin(x * 0.3 + 2 * doux(x, y, 157, 9))
            t.put(x, y, ton(ACA[(x // 41) % 4], 0.8 if y == 0 else g))
    for x in range(CD, W - CD):
        t.assombrit(x, 18, 0.5)
    roue(t, W // 2, 34, 17)
    t.contour(cotes='hgd')
    t.save('bateau_haut.png')
    t = Toile(W, AC_P)
    cadre_barre(t, 0, AC_P, 0)
    t.save('bateau_corps.png')
    H = 30
    t = Toile(W, H)
    cadre_barre(t, 0, 10, 0)
    corde_h(t, 0, W, 10, ep=6, s=158)
    for y in range(16, H):
        for x in range(W):
            t.put(x, y, ton(ACA[(x // 37) % 4], 0.46 - 0.02 * (y - 16) + 0.04 * math.sin(x * 0.3 + 2 * doux(x, y, 159, 9))))
    plaque(t, W // 2 - 28, 15, W // 2 + 28, 28, LAITON, s=160)
    t.contour(cotes='bgd')
    return t.save('bateau_bas.png')


def main():
    pieces = [('accueil_haut', accueil_haut), ('accueil_corps', accueil_corps), ('accueil_bas', accueil_bas),
              ('armoire_fermee', armoire_fermee), ('bateau', bateau)]
    for nom, f in pieces:
        print(f'{nom} : {f()} couleurs')


if __name__ == '__main__':
    main()
