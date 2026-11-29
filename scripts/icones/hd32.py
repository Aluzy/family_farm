#!/usr/bin/env python3
"""Les icônes redessinées en 32 × 32 (la planche les garde telles quelles : js/ui/pixel-emoji.js les affiche à la
taille de l'icône). Chaque dessin est fait de volumes éclairés en haut à gauche (une normale par pixel, une rampe de
nuances par matière : scripts/carte/nuances.py), les ombres vers le froid et les lumières vers le chaud, un bruit
fixe ; puis un contour de 2 px, le premier de la teinte de ce qu'il entoure, le second plus sombre.

Lot 1 : les fruits et les légumes. L'icône de l'objet (son emoji, icones.json) prend le fichier hd_<objet>.png ;
l'ancien dessin de 16 × 16 s'en va s'il ne sert plus.

    python3 scripts/icones/hd32.py      puis : python3 scripts/icones/build.py
"""
import json
import math
import os
import subprocess
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
from nuances import bruit, rampe as _rampe, ton as _ton  # noqa: E402

ICONES = os.path.join(RACINE, 'assets', 'icones')
N = 32
_L = (-0.55, -0.62, 0.56)
L = tuple(c / math.sqrt(sum(k * k for k in _L)) for c in _L)


def rampe(*cles, n=140):
    return _rampe([tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in cles], n)


def ton(r, t):
    return tuple(_ton(r, max(0.0, min(1.0, t)))[:3]) + (255,)


def lumiere(nx, ny):
    nz = math.sqrt(max(0.0, 1 - nx * nx - ny * ny))
    return max(0.0, nx * L[0] + ny * L[1] + nz * L[2])


# Les matières : du plus sombre (froid) au plus clair (chaud).
ROUGE = rampe('#5a1030', '#9e1c2c', '#d6302a', '#f24c32', '#ff8a5c', '#ffd4a4')
ORANGE = rampe('#5a1e10', '#a8420e', '#e2701c', '#f99a3a', '#ffd08a')
JAUNE = rampe('#5a4210', '#9c7a16', '#d4b028', '#f0d84a', '#fff4a8')
VERT = rampe('#123020', '#22602e', '#3e9236', '#7cc84c', '#d2f29a')
VERT_SOMBRE = rampe('#0c2418', '#164a26', '#2a7032', '#56a040', '#a8dc78')
POIRE = rampe('#3e4a12', '#7a8a1e', '#b4c032', '#dcdc5a', '#fff4b0')
VIOLET = rampe('#1e0c30', '#3e1a5a', '#6a2e88', '#9a54b4', '#d4a2e8')
BRUN = rampe('#2e160a', '#5e3216', '#94582a', '#c88a4c', '#f0c88e')
PATATE = rampe('#4a2e16', '#7e5428', '#b4844a', '#dcb478', '#f8e4b8')
CREME = rampe('#6a5a48', '#a8967c', '#d8c8aa', '#f2e8d2', '#ffffff')
BLEU = rampe('#141838', '#26306a', '#3c52a0', '#6a86d0', '#b4cef4')
PECHE = rampe('#7a2030', '#c8484a', '#f28a6a', '#ffc39a', '#ffeed2')
ABRICOT = rampe('#6a2a0c', '#b4561a', '#ec8c2c', '#ffbe5c', '#fff0b4')
OIGNON = rampe('#4a1e0c', '#8a4216', '#c8782c', '#eaa850', '#ffe0a0')
NOIR = rampe('#0e0816', '#22122e', '#3e2050', '#64347a', '#a06ab4')
TIGE = rampe('#2a1a0c', '#523218', '#7e5428', '#a8783e', '#d4a86a')


Z = [1.0]   # l'échelle du dessin en cours (dessiner : plus petite pour un dessin qui ne tient pas)
M = 8   # la marge autour de la case, le temps de dessiner (rien n'est coupé ; ce qui dépasse se voit à la mesure)
W = N + 2 * M


class Toile:
    def __init__(self):
        self.im = Image.new('RGBA', (W, W))
        self.px = self.im.load()

    def peindre(self, forme, r, grain=0.03, graine=0, base=0.12, pente=0.86):
        """forme(x, y) → (nx, ny) dans le volume, ou None : chaque pixel prend sa nuance de la rampe r."""
        for y in range(W):
            for x in range(W):
                n = forme(16 + (x - M + 0.5 - 16) / Z[0], 16 + (y - M + 0.5 - 16) / Z[0])
                if n is None:
                    continue
                t = base + pente * lumiere(*n) + grain * bruit(x, y, graine)
                self.px[x, y] = ton(r, t)
        return self

    def point(self, x, y, r, t):
        x, y = round(16 + (x - 16) * Z[0]), round(16 + (y - 16) * Z[0])
        if -M <= x < N + M and -M <= y < N + M:
            self.px[x + M, y + M] = ton(r, t)

    def plein(self, x, y):
        x, y = round(16 + (x - 16) * Z[0]), round(16 + (y - 16) * Z[0])
        return -M <= x < N + M and -M <= y < N + M and self.px[x + M, y + M][3] > 0

    def contour(self):
        """Deux pixels autour : le premier de la teinte qu'il touche (sombre), le second plus sombre encore."""
        for k, f in ((0, (0.42, 0.34, 0.46)), (1, (0.62, 0.62, 0.66))):
            px = self.px
            ajout = {}
            for y in range(W):
                for x in range(W):
                    if px[x, y][3]:
                        continue
                    v = [px[i, j] for i, j in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                         if 0 <= i < W and 0 <= j < W and px[i, j][3]]
                    if v:
                        c = min(v, key=lambda p: sum(p[:3]))
                        ajout[(x, y)] = (int(c[0] * f[0]), int(c[1] * f[1]), int(c[2] * f[2]), 255)
            for (x, y), c in ajout.items():
                px[x, y] = c
        return self.case()

    def case(self):
        """La case de 32 × 32 : le dessin entier (contour compris), centré ; plus grand, il serait coupé : refusé."""
        x0, y0, x1, y1 = self.im.getbbox()
        if x1 - x0 > N or y1 - y0 > N:
            raise ValueError(f'dessin de {x1 - x0} × {y1 - y0} : plus grand que la case')
        out = Image.new('RGBA', (N, N))
        out.alpha_composite(self.im.crop((x0, y0, x1, y1)), ((N - (x1 - x0)) // 2, (N - (y1 - y0)) // 2))
        return out


# ---------- les volumes : chacun rend (nx, ny), sa normale à plat, ou None ----------

def boule(cx, cy, rx, ry, lobes=0, prof=0.0, rot=0.0):
    def f(x, y):
        a = math.atan2(y - cy, x - cx)
        k = 1 + prof * math.cos(lobes * (a - rot)) if lobes else 1
        nx, ny = (x - cx) / (rx * k), (y - cy) / (ry * k)
        return (nx, ny) if nx * nx + ny * ny <= 1 else None
    return f


def fuseau(ax, ay, bx, by, wa, wb, courbe=1.0):
    """Un volume allongé de A (largeur wa) à B (largeur wb)."""
    lg = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / lg, (by - ay) / lg

    def f(x, y):
        s = ((x - ax) * ux + (y - ay) * uy) / lg
        d = (x - ax) * -uy + (y - ay) * ux
        if not -0.02 <= s <= 1.02:
            return None
        s = max(0.0, min(1.0, s))
        w = wa + (wb - wa) * s ** courbe
        bout = min(1.0, min(s, 1 - s) * lg / max(1.0, min(wa, wb) + 1.2))   # (les bouts arrondis)
        w *= math.sqrt(max(0.0, bout)) if bout < 1 else 1
        if w <= 0 or abs(d) > w:
            return None
        nd = d / w
        return (nd * -uy * 0.95 + 0.0, nd * ux * 0.95)
    return f


def goutte(cx, cy, r, haut, pointe='haut'):
    """Un rond prolongé d'une pointe (vers le haut ou le bas) jusqu'à `haut` px du centre."""
    sens = -1 if pointe == 'haut' else 1

    def f(x, y):
        dx, dy = x - cx, (y - cy) * sens
        if dy <= 0 or math.hypot(dx, dy) <= r:
            if math.hypot(dx, dy) <= r:
                return (dx / r, dy * sens / r)
            return None
        if dy > haut:
            return None
        w = r * (1 - (dy / haut)) ** 0.9 * (1 if dy > r * 0.2 else 1)
        w = max(w, 0) if dy > 0 else r
        if abs(dx) > max(w, math.sqrt(max(0, r * r - dy * dy))):
            return None
        return (dx / max(r, 0.1), dy * sens / haut * 0.8)
    return f


def feuille(t, x0, y0, angle, lg, larg, r=VERT, nervure=True):
    z = Z[0]
    x0, y0, lg, larg = 16 + (x0 - 16) * z, 16 + (y0 - 16) * z, lg * z, larg * z
    a = math.radians(angle)
    ux, uy = math.cos(a), math.sin(a)
    for y in range(-M, N + M):
        for x in range(-M, N + M):
            s = ((x + .5 - x0) * ux + (y + .5 - y0) * uy) / lg
            d = (x + .5 - x0) * -uy + (y + .5 - y0) * ux
            if not 0 <= s <= 1:
                continue
            w = larg * math.sin(math.pi * s) ** 0.8
            if abs(d) > w:
                continue
            tt = 0.25 + 0.6 * lumiere(d / max(w, .5) * -uy * 0.7, d / max(w, .5) * ux * 0.7) + 0.03 * bruit(x, y, 21)
            if nervure and abs(d) < 0.55 and s < 0.9:
                tt += 0.22
            t.px[x + M, y + M] = ton(r, tt)


def tige(t, pts, r=TIGE, clair=0.55):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
            t.point(x, y, r, clair)
            t.point(x + 1, y, r, clair - 0.3)


def reflet(t, r, pts, fort=1.0):
    for x, y in pts:
        t.point(x, y, r, fort)


# ---------- les dessins ----------

def carotte():
    t = Toile().peindre(fuseau(22, 10, 6, 28, 5.6, 0.8, 0.9), ORANGE, graine=5)
    for s in (0.25, 0.42, 0.6):   # les stries
        x, y = 22 - 16 * s, 10 + 18 * s
        for k in (-2, -1, 0):
            t.point(round(x + k * 0.8), round(y - k * 0.6), ORANGE, 0.2)
    for a, lg in ((-60, 9), (-35, 10), (-85, 8)):
        feuille(t, 22, 10, a, lg, 1.8)
    return t.contour()


def patate():
    t = Toile().peindre(boule(16, 17.5, 13, 10, lobes=3, prof=0.08, rot=0.6), PATATE, grain=0.06, graine=8)
    for x, y in ((10, 14), (19, 12), (22, 20), (13, 21)):
        t.point(x, y, PATATE, 0.15)
        t.point(x + 1, y, PATATE, 0.5)
    return t.contour()


def tomate():
    t = Toile().peindre(boule(16, 18, 13, 11.5, lobes=5, prof=0.02), ROUGE, grain=0.025, graine=3, base=0.2, pente=0.8)
    reflet(t, ROUGE, ((9, 12), (10, 12), (9, 13), (10, 13), (11, 12)))
    for i in range(5):
        a = -math.pi / 2 + i * 2 * math.pi / 5 + 0.3
        for r in range(6):
            t.point(round(16 + r * math.cos(a)), round(8 + r * math.sin(a) * 0.55), VERT, 0.35 + 0.1 * (5 - r) / 5)
    tige(t, [(16, 3), (16, 8)], VERT, 0.6)
    return t.contour()


def courgette():
    t = Toile().peindre(fuseau(25, 6, 7, 26, 4.6, 5.4), VERT_SOMBRE, graine=12)
    for k in range(6):   # les rayures pâles
        s = 0.12 + k * 0.15
        t.point(round(25 - 18 * s - 1), round(6 + 20 * s - 1), VERT, 0.75)
        t.point(round(25 - 18 * s + 1), round(6 + 20 * s + 1), VERT, 0.6)
    tige(t, [(26, 4), (27, 2)], VERT, 0.5)
    return t.contour()


def aubergine():
    t = Toile().peindre(fuseau(22, 9, 9, 26, 3.6, 8.0, 0.7), VIOLET, graine=13, base=0.15)
    reflet(t, VIOLET, ((10, 19), (11, 18), (12, 17), (10, 20)), 0.95)
    for a in (110, 150, 190, 230):
        feuille(t, 22, 9, a - 90, 5, 2.2, VERT, False)
    tige(t, [(23, 4), (23, 9)], VERT, 0.5)
    return t.contour()


def pomme():
    def creux(x, y):
        n = boule(16, 18, 13, 12)(x, y)
        if n is None or (abs(x - 16) < 2.2 and y < 8.5):
            return None
        return n
    t = Toile().peindre(creux, ROUGE, grain=0.03, graine=4, base=0.16)
    reflet(t, ROUGE, ((9, 12), (10, 11), (9, 13), (10, 12)))
    tige(t, [(15, 9), (17, 3)])
    feuille(t, 18, 6, -20, 8, 2.6)
    return t.contour()


def poire():
    def f(x, y):
        return boule(16, 21, 10, 9)(x, y) or boule(15.5, 11, 6.2, 7)(x, y)
    t = Toile().peindre(f, POIRE, grain=0.04, graine=6)
    tige(t, [(15, 5), (17, 1)])
    feuille(t, 17, 3, -10, 7, 2.2)
    return t.contour()


def cerise():
    def f(x, y):
        return boule(10, 22, 7, 6.6)(x, y) or boule(22, 23, 7, 6.6)(x, y)
    t = Toile().peindre(f, ROUGE, graine=2, base=0.14)
    reflet(t, ROUGE, ((7, 19), (8, 19), (19, 20), (20, 20)))
    tige(t, [(10, 16), (14, 8), (17, 3)], VERT, 0.6)
    tige(t, [(22, 17), (19, 9), (17, 3)], VERT, 0.6)
    feuille(t, 17, 3, -15, 9, 2.6)
    return t.contour()


def abricot():
    t = Toile().peindre(boule(16, 18, 12.5, 12), ABRICOT, graine=9, base=0.16)
    for y in range(9, 26):   # le sillon
        t.point(round(18 + 3 * math.sin((y - 9) / 16 * math.pi)), y, ABRICOT, 0.3)
    reflet(t, ABRICOT, ((9, 12), (10, 12), (9, 13)))
    feuille(t, 16, 7, -30, 9, 2.6)
    tige(t, [(15, 5), (16, 8)])
    return t.contour()


def peche():
    t = Toile().peindre(boule(16, 18, 13, 12), PECHE, grain=0.05, graine=10, base=0.16)
    for y in range(8, 27):
        t.point(round(17 + 3 * math.sin((y - 8) / 18 * math.pi)), y, PECHE, 0.25)
    feuille(t, 16, 7, -150, 10, 3)
    tige(t, [(16, 4), (16, 8)])
    return t.contour()


def oignon():
    t = Toile().peindre(goutte(16, 20, 10.5, 17), OIGNON, grain=0.03, graine=14)
    for k in (-5, 0, 5):   # les tuniques
        for y in range(12, 28):
            x = round(16 + k * math.sin((y - 9) / 20 * math.pi))
            t.point(x, y, OIGNON, 0.35)
    for x in (13, 15, 17, 19):
        t.point(x, 31, CREME, 0.6)
        t.point(x, 30, CREME, 0.7)
    return t.contour()


def ail():
    t = Toile().peindre(goutte(16, 20, 10, 16), CREME, grain=0.03, graine=15, base=0.3, pente=0.7)
    for k in (-6, -2, 2, 6):   # les gousses
        for y in range(13, 28):
            x = round(16 + k * math.sin((y - 10) / 19 * math.pi))
            t.point(x, y, CREME, 0.25)
    for x in (13, 15, 17, 19):
        t.point(x, 30, PATATE, 0.6)
    return t.contour()


def poivron():
    t = Toile().peindre(boule(16, 19, 12.5, 11, lobes=3, prof=0.09, rot=math.pi / 2), ROUGE, graine=16, base=0.16)
    for y in range(12, 28):   # les côtes
        t.point(12, y, ROUGE, 0.3)
        t.point(20, y, ROUGE, 0.3)
    reflet(t, ROUGE, ((8, 14), (9, 13), (8, 15), (9, 14)))
    feuille(t, 12, 9, 0, 9, 2.0, VERT, False)
    tige(t, [(16, 9), (17, 3)], VERT, 0.6)
    return t.contour()


def epinard():
    t = Toile()
    for a, lg, w in ((-120, 24, 7), (-70, 24, 7), (-95, 26, 7.5)):
        feuille(t, 16, 30, a, lg, w, VERT)
    return t.contour()


def fraise():
    t = Toile().peindre(goutte(16, 13, 11, 18, pointe='bas'), ROUGE, graine=17, base=0.2)
    for y in range(9, 30, 3):   # les akènes
        for x in range(6, 27, 4):
            if t.plein(x + (y // 3) % 2 * 2, y):
                t.point(x + (y // 3) % 2 * 2, y, JAUNE, 0.85)
    for a in range(0, 360, 60):
        feuille(t, 16, 5, a - 90 + 20, 7, 2.2, VERT, False)
    tige(t, [(16, 1), (16, 5)], VERT, 0.6)
    return t.contour()


def grappe(r, centres, rayon, base=0.14):
    def f(x, y):
        for cx, cy in centres:
            n = boule(cx, cy, rayon, rayon)(x, y)
            if n:
                return n
        return None
    return Toile().peindre(f, r, graine=18, base=base)


def raisin():
    c = [(10, 10), (16, 10), (22, 10), (13, 15), (19, 15), (25, 15), (10, 19), (16, 20), (22, 20), (13, 25), (19, 25),
         (16, 29)]
    t = grappe(VIOLET, c, 3.6)
    tige(t, [(16, 2), (16, 7)])
    feuille(t, 17, 4, -10, 10, 3.2)
    return t.contour()


def myrtille():
    t = grappe(BLEU, [(11, 13), (21, 12), (16, 22)], 7.0, base=0.2)
    for cx, cy in [(11, 13), (21, 12), (16, 22)]:
        for dx in (-1, 0, 1):
            t.point(cx + dx, cy - 5, BLEU, 0.1)
    return t.contour()


def baies():
    t = grappe(ROUGE, [(9, 20), (17, 23), (23, 16), (15, 14)], 4.6, base=0.18)
    tige(t, [(4, 4), (9, 12), (15, 10), (23, 11)], TIGE, 0.5)
    feuille(t, 6, 6, -40, 9, 2.8)
    return t.contour()


def mures():
    c = [(x, y) for y in range(8, 27, 3) for x in range(10 + (y % 2) * 1, 23, 3)
         if (x - 16) ** 2 / 64 + (y - 17) ** 2 / 100 < 1]
    t = grappe(NOIR, c, 2.2, base=0.2)
    for a in (-60, -100, -140):
        feuille(t, 16, 7, a, 6, 2.0, VERT, False)
    return t.contour()


def chataigne():
    t = Toile().peindre(goutte(16, 18, 11.5, 17), BRUN, grain=0.04, graine=19, base=0.14)
    for y in range(23, 30):
        for x in range(N):
            if t.plein(x, y):
                t.point(x, y, CREME, 0.45 + 0.2 * (y - 23) / 6)
    reflet(t, BRUN, ((10, 12), (11, 11), (10, 13), (11, 12)), 0.98)
    return t.contour()


def champignon():
    def chapeau(x, y):
        return boule(16, 15, 14, 10)(x, y) if y <= 16 else None
    t = Toile().peindre(fuseau(16, 15, 16, 30, 4.4, 5.2), CREME, graine=20, base=0.25, pente=0.7)
    t.peindre(chapeau, BRUN, graine=22, base=0.14)
    for x in range(4, 29):
        t.point(x, 16, CREME, 0.35)
    return t.contour()


def riz():
    def bol(x, y):
        return boule(16, 18, 14, 11)(x, y) if y >= 18 else None
    t = Toile().peindre(lambda x, y: boule(16, 18, 12, 9)(x, y) if y < 19 else None, CREME, grain=0.08, graine=23,
                        base=0.45, pente=0.55)
    t.peindre(bol, BLEU, graine=24, base=0.25)
    for x in range(4, 29, 3):
        t.point(x, 23, CREME, 0.95)
    return t.contour()


def ail_ours():
    t = Toile()
    feuille(t, 10, 30, -105, 26, 5.5, VERT)
    feuille(t, 20, 30, -70, 24, 5.5, VERT)
    for x, y in ((14, 6), (18, 5), (16, 9), (13, 10), (19, 9)):
        for dx, dy in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)):
            t.point(x + dx, y + dy, CREME, 0.95 if dx + dy < 0 else 0.7)
    tige(t, [(16, 12), (16, 29)], VERT, 0.6)
    return t.contour()


def salicorne():
    t = Toile()
    for x0, haut in ((9, 8), (16, 4), (23, 9)):
        for y in range(haut, 30):
            k = (y - haut) % 5
            w = 2 if k else 1
            for dx in range(-w, w + 1):
                t.point(x0 + dx, y, VERT, 0.35 + 0.15 * (-dx) + (0.2 if k == 1 else 0))
        for y, s in ((14, -1), (19, 1)):
            for i in range(1, 5):
                t.point(x0 + s * i, y - i, VERT, 0.5)
    return t.contour()


DESSINS = {
    'carotte': carotte, 'patate': patate, 'tomate': tomate, 'courgette': courgette, 'aubergine': aubergine,
    'pomme': pomme, 'poire': poire, 'cerise': cerise, 'abricot': abricot, 'peche': peche, 'oignon': oignon, 'ail': ail,
    'poivron': poivron, 'epinard': epinard, 'fraise': fraise, 'raisin': raisin, 'ail_ours': ail_ours,
    'salicorne': salicorne, 'riz': riz, 'champignon': champignon, 'myrtille': myrtille, 'baies': baies,
    'chataigne': chataigne, 'mures': mures,
}


def icones_des_objets():
    """L'emoji de chaque objet du jeu, tel que le moteur le donne (data/items.json, data/crops.json…)."""
    code = "import('./js/engine/index.js').then(({ DATA }) => console.log(JSON.stringify(" \
           "Object.fromEntries(Object.entries(DATA.OBJETS).map(([k, o]) => [k, o.icone])))))"
    return json.loads(subprocess.run(['node', '-e', code], cwd=RACINE, capture_output=True, text=True, check=True).stdout)


def dessiner(dessin):
    """Le dessin dans sa case ; s'il ne tient pas, redessiné plus petit (les volumes recalculés, rien de réduit)."""
    Z[0] = 1.0
    while True:
        try:
            return dessin()
        except ValueError:
            Z[0] -= 0.04


def main():
    table = json.load(open(os.path.join(ICONES, 'icones.json'), encoding='utf8'))
    icones = icones_des_objets()
    anciens = set()
    for objet, dessin in DESSINS.items():
        cle = icones[objet].replace('\ufe0f', '')
        fichier = f'hd_{objet}.png'
        dessiner(dessin).save(os.path.join(ICONES, fichier))
        if table.get(cle) and table[cle] != fichier:
            anciens.add(table[cle])
        table[cle] = fichier
    json.dump(table, open(os.path.join(ICONES, 'icones.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    # (les anciens dessins de 16 × 16 qui ne servent plus, et leurs aperçus)
    for f in anciens - set(table.values()):
        for chemin in (os.path.join(ICONES, f), os.path.join(ICONES, 'apercu', f)):
            if os.path.exists(chemin):
                os.remove(chemin)
    print(f'{len(DESSINS)} icônes en 32 × 32')


if __name__ == '__main__':
    main()
