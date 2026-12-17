# Le parchemin de la commande du voilier (js/ui/commande-voilier.js, css/jeu.css « le parchemin ») : la maquette A
# (scripts/ui/maquettes/, le parchemin roulé), en morceaux qui s'empilent à la hauteur de la commande. Un pixel d'art
# = 2 px à l'écran (344 px de large) :
#   - parchemin_haut.png : le rouleau du haut, l'ombre qu'il jette, le haut du papier ;
#   - parchemin_corps.png : une bande de papier (CORPS rangées) qui se répète vers le bas sans couture (son grain a
#     la période CORPS, et HAUT en est un multiple) ;
#   - parchemin_bas.png : le bas du papier, la lumière sur le rouleau du bas, le rouleau.
# Lumière en haut à gauche, bords brunis, quelques taches ; les rouleaux : des cylindres (clairs en haut, sombres en
# bas), les tours du papier, leurs bouts plus sombres ; un contour d'encre.
# Usage : python3 scripts/ui/parchemin.py
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', 'carte'))
from nuances import bruit, rampe, ton  # noqa: E402

SORTIE = os.path.join(ICI, '..', '..', 'assets', 'ui')
W = 172
CORPS = 12
HAUT, BAS = 36, 24
X0, X1 = 7, W - 8                      # le papier (ses bords ondulent un peu, avec la période CORPS)
PARCH = [rampe([(92, 58, 34), (150, 106, 60), (198, 156, 98), (226, 196, 140), (240, 220, 172)], 160),
         rampe([(96, 60, 40), (156, 104, 66), (204, 152, 100), (230, 192, 140), (242, 216, 170)], 160)]
ROULEAU = rampe([(54, 32, 20), (112, 70, 38), (176, 124, 70), (224, 182, 120), (246, 222, 170)], 140)
ENCRE = (58, 36, 22)


def lisse(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def doux(x, y, s, pas=9):
    """Un bruit doux (grandes taches), périodique en y (CORPS) : le bruit fixe interpolé sur une grille."""
    gx, gy = x / pas, (y % CORPS) / CORPS * 2
    x0, y0 = int(math.floor(gx)), int(math.floor(gy))
    fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = bruit(x0, y0 % 2, s), bruit(x0 + 1, y0 % 2, s)
    c, d = bruit(x0, (y0 + 1) % 2, s), bruit(x0 + 1, (y0 + 1) % 2, s)
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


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


def bords(y):
    """Les bords du papier à la rangée y (ils ondulent d'un pixel, avec la période CORPS)."""
    r = y % CORPS
    return X0 + (1 if 3 <= r < 7 else 0), X1 - (1 if 8 <= r < 11 else 0)


def papier(t, y0, y1, dy, haut=None, bas=None):
    """Le papier des rangées y0 à y1 (exclue) ; `dy` : la rangée dans le parchemin entier (le grain), `haut` / `bas`
    : la rangée (dans le parchemin) où il commence ou finit (ses bords brunis)."""
    for y in range(y0, y1):
        Y = y + dy
        g, d = bords(Y)
        for x in range(g, d + 1):
            e = min(x - g, d - x)
            if haut is not None:
                e = min(e, (Y - haut) * 1.4)
            if bas is not None:
                e = min(e, (bas - Y) * 1.4)
            k = 0.66 + 0.08 * doux(x, Y, 3) + 0.05 * doux(x, Y, 4, 4) + 0.02 * bruit(x, Y % CORPS, 5)
            k -= 0.34 * (1 - lisse(0, 12, e))                         # les bords brunis
            k -= 0.05 * (x / W)                                       # la lumière à gauche
            if doux(x, Y, 9, 14) > 0.5:                               # quelques taches
                k -= 0.08 * lisse(0.5, 0.75, doux(x, Y, 9, 14))
            t.put(x, y, ton(PARCH[(x // 5 + (Y % CORPS) // 6) % 2], k))
        t.put(g - 1, y, ENCRE)
        t.put(d + 1, y, ENCRE)


def rouleau(t, ra, rb):
    """Un rouleau (un cylindre couché) des rangées ra à rb : clair en haut, sombre en bas, les tours du papier, ses
    bouts plus sombres, un contour d'encre."""
    for y in range(ra, rb + 1):
        v = (y - ra) / (rb - ra)
        k = 0.86 - 0.62 * v + 0.12 * math.sin(v * math.pi) - (0.12 if v < 0.12 else 0)
        for x in range(2, W - 2):
            e = min(x - 2, W - 3 - x)
            kk = k - 0.25 * (1 - lisse(0, 6, e)) + 0.025 * bruit(x, y, 11) - 0.04 * x / W
            if (x + 2) % 11 == 0:
                kk -= 0.06
            t.put(x, y, ton(ROULEAU, kk))
        t.put(1, y, ENCRE)
        t.put(W - 2, y, ENCRE)
    for x in range(1, W - 1):
        t.put(x, ra - 1, ENCRE)
        t.put(x, rb + 1, ENCRE)


def haut():
    t = Toile(W, HAUT)
    papier(t, 8, HAUT, 0, haut=8)
    for y in range(14, 20):                                           # l'ombre sous le rouleau
        for x in range(W):
            t.melange(x, y, (60, 36, 20), 0.34 * (1 - (y - 14) / 6))
    rouleau(t, 2, 13)
    return t.im


def corps():
    t = Toile(W, CORPS)
    papier(t, 0, CORPS, HAUT)
    return t.im


def bas():
    t = Toile(W, BAS)
    papier(t, 0, 16, HAUT, bas=16 + HAUT)
    for y in range(5, 10):                                            # la lumière au-dessus du rouleau
        for x in range(W):
            t.melange(x, y, (90, 56, 32), 0.22 * (y - 5) / 5)
    rouleau(t, 9, BAS - 3)
    return t.im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3] == 255})


if __name__ == '__main__':
    os.makedirs(SORTIE, exist_ok=True)
    for nom, f in (('haut', haut), ('corps', corps), ('bas', bas)):
        im = f()
        im.save(os.path.join(SORTIE, f'parchemin_{nom}.png'))
        print(f'parchemin_{nom}.png : {im.width} × {im.height}, {couleurs(im)} couleurs')
