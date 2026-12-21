#!/usr/bin/env python3
# La sacoche de cuir du sac ouvert (js/ui/sac.js, css/jeu.css « la sacoche ») : un cadre en pixel art, doublé à
# l'écran (1 pixel d'art = 2 px), en morceaux qui s'empilent à la hauteur du sac (12 à 40 cases) :
#   - sacoche_haut.png : le rabat (les onglets s'y posent), sa piqûre, sa boucle de laiton, l'ombre qu'il jette,
#     le haut du corps (l'en-tête du sac) ;
#   - sacoche_corps.png : une bande du corps (CORPS rangées), qui se répète vers le bas sans couture (son grain est
#     périodique) : les cases s'y posent ;
#   - sacoche_bas.png : le bas du corps et l'empiècement de daim où s'affiche l'objet choisi ;
#   - sacoche_case.png : une case enfoncée dans le cuir (un voile : posée sur n'importe quel cuir) ;
#   - sacoche_case_choisie.png : le cadre de laiton de la case choisie ;
#   - sacoche_fiche.png : la fiche d'un objet du sac (js/ui/inventaire.js), à poser en bordure (border-image) : le
#     rabat en haut (HAUT : le nom de l'objet s'y pose), une bande du corps au milieu (CORPS, qui se répète), un bas
#     cousu sans empiècement (FICHE_BAS).
# Les maquettes d'avant (le parchemin roulé, pour les commandes du port ; le carnet lavande) : scripts/ui/maquettes/.
# Usage : python3 scripts/ui/sacoche.py
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
from nuances import bruit, rampe, ton  # noqa: E402

SORTIE = os.path.join(RACINE, 'assets', 'ui')
W = 172                    # la largeur, en pixels d'art (344 px à l'écran)
HAUT, CORPS, BAS = 64, 28, 62
PERIODE = CORPS            # le grain du corps se répète tous les CORPS pixels (y compris dans le haut et le bas)
CASE, PAS_CASE = 24, 26    # une case, et d'une case à la suivante (6 par rangée : 156 px, de 8 à 163)
X_FIL = 5                  # la piqûre des côtés, à X_FIL px du bord

CUIR = [rampe([(36, 18, 12), (78, 42, 24), (122, 70, 38), (160, 102, 58), (190, 134, 82)], 160),
        rampe([(38, 20, 16), (82, 44, 30), (128, 72, 44), (164, 104, 64), (194, 138, 88)], 160)]
RABAT = rampe([(30, 16, 10), (66, 36, 20), (104, 60, 32), (140, 88, 50), (172, 118, 72)], 160)
DAIM = rampe([(70, 40, 24), (130, 80, 48), (172, 116, 72), (204, 152, 102)], 120)
FIL = rampe([(150, 116, 70), (224, 192, 134), (246, 226, 180)], 30)
LAITON = rampe([(84, 52, 18), (158, 112, 36), (220, 176, 70), (250, 228, 150)], 60)
CONTOUR = (20, 10, 6)


def lisse(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def doux(x, y, s, pas=7, py=None):
    """Un bruit doux (grandes taches) : le bruit fixe interpolé sur une grille de `pas` px ; `py` : périodique en y
    (py cases de grille)."""
    gx, gy = x / pas, y / pas
    x0, y0 = int(math.floor(gx)), int(math.floor(gy))
    fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    ya, yb = (y0 % py, (y0 + 1) % py) if py else (y0, y0 + 1)
    a, b = bruit(x0, ya, s), bruit(x0 + 1, ya, s)
    c, d = bruit(x0, yb, s), bruit(x0 + 1, yb, s)
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def arrondi(x, y, x0, y0, x1, y1, r):
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return math.hypot(x - cx, y - cy) <= r + 0.3


def cuir(x, y):
    """Le cuir du corps en (x, y) : son grain (périodique en y), ses bords (le gauche éclairé, le droit dans l'ombre)."""
    yp = y % PERIODE
    k = 0.56 + 0.07 * doux(x, yp, 31, 7, PERIODE // 7) + 0.035 * bruit(x, yp, 32) + 0.02 * bruit(x // 2, yp // 2, 33)
    e = x - 1
    k += 0.12 * (1 - lisse(0, 3, e))                      # le bord gauche, éclairé
    k -= 0.16 * (1 - lisse(0, 4, W - 2 - x))              # le bord droit, dans l'ombre
    k -= 0.04 * x / W
    return ton(CUIR[(x // 6 + yp // 7) % 2], k)


class Toile:
    def __init__(self, w, h):
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()
        self.w, self.h = w, h

    def put(self, x, y, c, a=255):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = (*c[:3], a)

    def melange(self, x, y, c, k):
        if 0 <= x < self.w and 0 <= y < self.h:
            r, g, b, a = self.px[x, y]
            if a:
                self.px[x, y] = (round(r + (c[0] - r) * k), round(g + (c[1] - g) * k), round(b + (c[2] - b) * k), a)


def fil(t, x, y, k=0.7):
    """Un point de piqûre (et son ombre en bas à droite)."""
    t.put(x, y, ton(FIL, k + 0.08 * bruit(x, y, 34)))
    t.melange(x + 1, y + 1, CONTOUR, 0.4)


def cotes(t, y0, y1, dy=0):
    """Le corps entre y0 et y1 (exclus) : le cuir, ses contours, la piqûre des côtés (2 points sur 4 : sa période
    divise CORPS). `dy` : la rangée de l'image dans le sac (pour le grain)."""
    for y in range(y0, y1):
        for x in range(1, W - 1):
            t.put(x, y, cuir(x, y + dy))
        t.put(0, y, CONTOUR)
        t.put(W - 1, y, CONTOUR)
        if (y + dy) % 4 < 2:
            fil(t, X_FIL, y, 0.8)
            fil(t, W - 1 - X_FIL, y, 0.55)


def haut():
    t = Toile(W, HAUT)
    cotes(t, 14, HAUT)
    # le haut du corps : ses coins arrondis (caché sous le rabat, sauf sur les côtés)
    for y in range(10, 20):
        for x in range(W):
            if not arrondi(x, y, 0, 10, W - 1, 200, 8):
                t.put(x, y, (0, 0, 0), 0)
            elif not arrondi(x, y, 1, 11, W - 2, 200, 7):
                t.put(x, y, CONTOUR)
            elif y < 14:
                t.put(x, y, cuir(x, y))
    # le rabat : un cuir plus sombre, son bas en arc, ses coins du haut arrondis
    def bas_rabat(x):
        u = (x - W / 2) / (W / 2 - 1)
        return 38 + 8 * (1 - u * u)
    for y in range(0, 50):
        for x in range(W):
            if y > bas_rabat(x) + 1 or not arrondi(x, y, 0, 0, W - 1, 80, 8):
                continue
            dedans = y <= bas_rabat(x) and arrondi(x, y, 1, 1, W - 2, 80, 7)
            if not dedans:
                t.put(x, y, CONTOUR)
                continue
            e = min(x - 1, W - 2 - x, y - 1, bas_rabat(x) - y)
            k = 0.58 + 0.06 * doux(x, y, 41, 6) + 0.035 * bruit(x, y, 42) + 0.015 * bruit(x // 2, y // 2, 43)
            if y - 1 < 3 or x - 1 < 3:
                k += 0.13 * (1 - lisse(0, 3, min(y - 1, x - 1)))      # le haut et la gauche, éclairés
            else:
                k -= 0.14 * (1 - lisse(0, 3, e))                       # le bas et la droite, dans l'ombre
            k += 0.06 * (1 - y / 50) - 0.05 * x / W
            t.put(x, y, ton(RABAT, k))
    # sa piqûre : en haut, sur les côtés, le long de l'arc
    for x in range(6, W - 6):
        if x % 3 != 2:
            fil(t, x, 4, 0.82 - 0.3 * x / W)
        yb = round(bas_rabat(x) - 3.5)
        if x % 3 != 0:
            fil(t, x, yb, 0.7 - 0.3 * x / W)
    for y in range(5, 40):
        if y % 3 != 2:
            for x in (4, W - 5):
                if y < bas_rabat(x) - 3:
                    fil(t, x, y, 0.75 if x < W / 2 else 0.5)
    # l'ombre qu'il jette sur le corps
    for x in range(1, W - 1):
        yb = bas_rabat(x)
        for d in range(1, 6):
            y = math.floor(yb) + 1 + d
            if t.px[x, y][3] and y < HAUT:
                t.melange(x, y, CONTOUR, 0.5 * (1 - d / 6))
    # la boucle de laiton, au milieu du bas du rabat : son cadre, sa barrette, son ardillon (le cuir sombre dessous)
    bx, by = W // 2 - 8, 40
    for y in range(by, by + 13):
        for x in range(bx, bx + 17):
            bord = x in (bx, bx + 16) or y in (by, by + 12)
            cadre = x in (bx + 1, bx + 2, bx + 14, bx + 15) or y in (by + 1, by + 2, by + 10, by + 11)
            if bord:
                t.put(x, y, CONTOUR)
            elif cadre:
                k = 0.88 - 0.35 * (x - bx) / 16 - 0.35 * (y - by) / 12 + 0.05 * bruit(x, y, 51)
                if x in (bx + 1,) or y in (by + 1,):
                    k += 0.1
                t.put(x, y, ton(LAITON, k))
            elif x == bx + 8:
                t.put(x, y, ton(LAITON, 0.78 - 0.4 * (y - by) / 12))        # l'ardillon
            else:
                t.put(x, y, ton(RABAT, 0.36 + 0.03 * bruit(x, y, 53)))      # la patte, sous la boucle
    return t.im


def corps():
    t = Toile(W, CORPS)
    cotes(t, 0, CORPS, HAUT)
    return t.im


def bas():
    t = Toile(W, BAS)
    dy = HAUT                                   # (HAUT ≡ HAUT + k × CORPS : le grain continue)
    cotes(t, 0, BAS, dy)
    # le bas : ses coins arrondis, son contour, le cuir assombri vers le bas
    for y in range(BAS - 12, BAS):
        for x in range(W):
            if not arrondi(x, y, 0, -100, W - 1, BAS - 1, 8):
                t.put(x, y, (0, 0, 0), 0)
            elif not arrondi(x, y, 1, -100, W - 2, BAS - 2, 7):
                t.put(x, y, CONTOUR)
    for y in range(BAS - 8, BAS - 1):
        for x in range(1, W - 1):
            t.melange(x, y, CONTOUR, 0.22 * (y - (BAS - 8)) / 7)
    # la piqûre du bas, qui rejoint celles des côtés
    for x in range(X_FIL, W - X_FIL):
        if x % 4 < 2:
            fil(t, x, BAS - 1 - X_FIL, 0.6)
    for y in range(BAS - X_FIL - 1, BAS):
        for x in (X_FIL, W - 1 - X_FIL):
            t.put(x, y, cuir(x, y + dy))
    # l'empiècement de daim : plus clair, mat, piqué tout autour
    x0, y0, x1, y1 = 9, 4, W - 10, 50
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if not arrondi(x, y, x0, y0, x1, y1, 4):
                continue
            if not arrondi(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, 3):
                t.put(x, y, CONTOUR if (x == x1 or y == y1 or x - x0 > 1) else ton(DAIM, 0.2))
                continue
            k = 0.62 + 0.05 * doux(x, y, 61, 5) + 0.03 * bruit(x, y, 62) - 0.10 * (y - y0) / (y1 - y0) + 0.05 * (1 - (x - x0) / (x1 - x0))
            t.put(x, y, ton(DAIM, k))
    for y in range(y0 + 2, y1 - 1):
        for x in range(x0 + 2, x1 - 1):
            if arrondi(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, 2) and not arrondi(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, 1):
                if (x + y) % 3 != 2:
                    t.put(x, y, ton(FIL, 0.62 - 0.2 * (x - x0) / (x1 - x0)))
    return t.im


FICHE_BAS = 16


def fiche():
    """La fiche d'un objet : le haut de la sacoche (le rabat et sa boucle), une bande du corps, puis un bas cousu
    (ses coins arrondis, la piqûre qui rejoint celle des côtés) ; le grain continue d'un morceau à l'autre."""
    t = Toile(W, HAUT + CORPS + FICHE_BAS)
    t.im.paste(haut(), (0, 0))
    t.im.paste(corps(), (0, HAUT))
    y0, dy = HAUT + CORPS, HAUT                 # (HAUT + CORPS ≡ HAUT : le grain du bas suit le corps)
    cotes(t, y0, y0 + FICHE_BAS, dy - y0)
    H = y0 + FICHE_BAS
    for y in range(H - 12, H):
        for x in range(W):
            if not arrondi(x, y, 0, -100, W - 1, H - 1, 8):
                t.put(x, y, (0, 0, 0), 0)
            elif not arrondi(x, y, 1, -100, W - 2, H - 2, 7):
                t.put(x, y, CONTOUR)
    for y in range(H - 8, H - 1):
        for x in range(1, W - 1):
            t.melange(x, y, CONTOUR, 0.22 * (y - (H - 8)) / 7)
    for x in range(X_FIL, W - X_FIL):
        if x % 4 < 2:
            fil(t, x, H - 1 - X_FIL, 0.6)
    for y in range(H - X_FIL - 1, H):
        for x in (X_FIL, W - 1 - X_FIL):
            if t.px[x, y][3] and t.px[x, y][:3] != CONTOUR:
                t.put(x, y, cuir(x, y + dy - y0))
    return t.im


def case():
    """La case enfoncée : un voile sombre, l'arête d'ombre en haut à gauche, la lèvre éclairée en bas à droite."""
    t = Toile(CASE, CASE)
    n = CASE - 1
    for y in range(CASE):
        for x in range(CASE):
            if not arrondi(x, y, 0, 0, n, n, 4):
                continue
            a = 0.34 + 0.06 * bruit(x, y, 81)
            c = (34, 18, 10)
            if not arrondi(x, y, 1, 1, n, n, 4) or (x < 2 and y < 2):
                c, a = (12, 5, 3), 0.62                                    # l'arête d'ombre, en haut à gauche
            elif not arrondi(x, y, 1, 1, n - 1, n - 1, 3):
                c, a = (220, 172, 116), 0.42                               # la lèvre, en bas à droite
            elif x < 4 or y < 4:
                a += 0.1 * (1 - min(x, y) / 4)                             # le creux : plus sombre sous l'arête
            t.put(x, y, c, round(255 * a))
    return t.im


def case_choisie():
    """Le cadre de laiton de la case choisie : 2 px, éclairé en haut à gauche, son contour."""
    m = CASE + 4
    t = Toile(m, m)
    n = m - 1
    for y in range(m):
        for x in range(m):
            if not arrondi(x, y, 0, 0, n, n, 6) or arrondi(x, y, 3, 3, n - 3, n - 3, 3):
                continue
            if not arrondi(x, y, 1, 1, n - 1, n - 1, 5) or arrondi(x, y, 3, 3, n - 3, n - 3, 4):
                t.put(x, y, CONTOUR)
            else:
                t.put(x, y, ton(LAITON, 0.95 - 0.55 * (x + y) / (2 * n) + 0.04 * bruit(x, y, 82)))
    return t.im


def couleurs(im):
    return len({p[:3] for p in im.get_flattened_data() if p[3]})


if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    for nom, f in (('haut', haut), ('corps', corps), ('bas', bas), ('case', case), ('case_choisie', case_choisie),
                    ('fiche', fiche)):
        im = f()
        im.save(os.path.join(SORTIE, f'sacoche_{nom}.png'))
        print(f'sacoche_{nom}.png', im.size, couleurs(im), 'couleurs')
