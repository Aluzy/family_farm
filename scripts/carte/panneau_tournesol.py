#!/usr/bin/env python3
"""Le panneau solaire de la ferme : « le tournesol » (un panneau rond sur sa tige, ses pétales de cuivre doré, deux
feuilles, sa motte au pied), vu de haut à 45° (CLAUDE.md, la règle de dessin).

Définition double de la carte (comme blocs_hd.png) : 3 px par px de la carte, une case = 48 px de large ;
image 60 × 90 (la case de x = 6 à 54, le bas de l'image = le pied de la case).
Projection (scripts/carte/blocs.py) : une hauteur h se voit sur h × 14/16 rangées, une profondeur p sur
p × 10/16 ; x reste x. On voit les dessus et les faces avant (pas les côtés).
Lumière en haut à gauche ; ombres froides, lumières chaudes ; pas d'ombre portée (la scène la peint).
"""
import math
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nuances import bruit, rampe, ton  # noqa: E402

W, H = 60, 90
X0 = 6                     # le bord gauche de la case
B = H - 1                  # la rangée du pied de la case
HAUT, FOND = 14 / 16, 10 / 16
CONTOUR = (30, 26, 36)
N = 140

# ---------- les matières : des rampes dont la teinte glisse (ombre froide → lumière chaude) ----------
CELLULE = [rampe([(10, 14, 40), (22, 40, 98), (40, 82, 160), (88, 140, 206), (176, 214, 240)], N),
           rampe([(12, 12, 46), (26, 36, 106), (48, 74, 168), (96, 128, 214), (186, 206, 244)], N),
           rampe([(8, 18, 38), (18, 46, 92), (34, 92, 150), (80, 150, 196), (170, 220, 232)], N)]
ALU = rampe([(40, 44, 58), (92, 98, 112), (150, 154, 160), (206, 204, 196), (246, 240, 226)], N)
CUIVRE = rampe([(52, 22, 22), (112, 52, 32), (176, 96, 48), (222, 150, 84), (252, 214, 150)], N)
PIERRE = [rampe([(44, 44, 58), (88, 86, 96), (132, 126, 128), (178, 170, 160), (222, 214, 196)], N),
          rampe([(46, 42, 56), (94, 86, 92), (140, 128, 122), (186, 172, 156), (228, 216, 192)], N),
          rampe([(40, 46, 60), (82, 90, 102), (124, 130, 134), (170, 174, 166), (214, 216, 202)], N)]
FER = rampe([(22, 24, 34), (50, 54, 66), (84, 88, 98), (128, 130, 136), (186, 184, 180)], N)
FEUILLE = rampe([(14, 34, 34), (30, 74, 46), (62, 126, 56), (128, 178, 76), (212, 230, 140)], N)
PETALE = rampe([(92, 40, 20), (170, 92, 22), (226, 158, 34), (248, 206, 74), (255, 242, 170)], N)


class Toile:
    def __init__(self):
        self.c = np.zeros((H, W, 3), np.uint8)
        self.a = np.zeros((H, W), bool)
        self.z = np.full((H, W), 1e9)

    def px(self, x, y, coul, prof):
        if 0 <= x < W and 0 <= y < H and prof <= self.z[y, x]:
            self.z[y, x] = prof
            self.c[y, x] = coul
            self.a[y, x] = True


T = None


def sy(y, z):
    return B - (y * FOND + z * HAUT)


def prof(y, z):
    # le long du regard : plus petit = plus près
    return y * HAUT - z * FOND


def nappe(x0, x1, p0, p1, teinte):
    """Une surface tendue le long de x (de x0 à x1), d'un point (y, z) à l'autre (p0 → p1) : un dessus (z fixe), une
    face avant (y fixe) ou un plan incliné. teinte(u, v, x, ry, y, z) : u de 0 (gauche) à 1, v de 0 (p0) à 1 (p1)."""
    (ya, za), (yb, zb) = p0, p1
    s0, s1 = sy(ya, za), sy(yb, zb)
    lo, hi = min(s0, s1), max(s0, s1)
    for ry in range(int(math.floor(lo)), int(math.ceil(hi)) + 1):
        if hi - lo < 1e-6:
            continue
        v = (ry + 0.5 - s0) / (s1 - s0)
        if v < -0.02 or v > 1.02:
            continue
        v = min(1, max(0, v))
        y, z = ya + (yb - ya) * v, za + (zb - za) * v
        for x in range(int(round(x0)), int(round(x1))):
            u = (x + 0.5 - x0) / (x1 - x0)
            c = teinte(u, v, x, ry, y, z)
            if c is not None:
                T.px(x, ry, c, prof(y, z))




def biseau(u, v, fort=0.12):
    """Le modelé d'un élément : le haut et la gauche plus clairs, le bas et la droite plus sombres."""
    return fort * ((0.5 - u) * 0.8 + (0.5 - v) * 0.6)


def occlusion(z, haut=6.0, fort=0.25):
    return -fort * max(0.0, 1 - z / haut)





def poteau(x0, x1, y, z0, z1, mat, graine=0):
    """Un poteau (sa face avant), rond : clair à gauche, sombre à droite, plus sombre au pied."""
    def t(u, v, x, ry, yy, z):
        g = 0.68 - 0.55 * u + 0.12 * math.sin(u * math.pi) + occlusion(z, 5, 0.22) + 0.04 * bruit(x, ry, graine)
        return ton(mat, g)
    nappe(x0, x1, (y, z0), (y, z1), t)




def contour():
    a = T.a.copy()
    out = np.zeros_like(a)
    out[1:] |= a[:-1]
    out[:-1] |= a[1:]
    out[:, 1:] |= a[:, :-1]
    out[:, :-1] |= a[:, 1:]
    out &= ~a
    T.c[out] = CONTOUR
    T.a |= out
    # le bas : le contour ne descend pas sous le pied de la case
    T.a[B + 1:] = False


def image():
    contour()
    im = np.zeros((H, W, 4), np.uint8)
    im[..., :3] = T.c
    im[..., 3] = T.a * 255
    return Image.fromarray(im, 'RGBA')


# ---------- le tournesol : un panneau rond sur sa tige, ses pétales de cuivre ----------

def tournesol():
    global T
    T = Toile()
    cx = X0 + 24
    # la motte de terre et ses cailloux, au pied
    def motte(u, v, x, ry, y, z):
        d = math.hypot((u - 0.5) * 2, (v - 0.5) * 2)
        if d > 1:
            return None
        return ton(PIERRE[(x * 3 + ry) % 3], 0.30 + 0.25 * (1 - d) + biseau(u, v, 0.2) + 0.06 * bruit(x, ry, 2))
    nappe(cx - 9, cx + 9, (4, 1.5), (16, 1.5), motte)
    # la tige et ses deux feuilles
    poteau(cx - 2, cx + 2, 10, 0, 30, FER, 3)

    def feuille(sens, z0):
        def t(u, v, x, ry, y, z):
            # une feuille en amande, sa nervure
            w = (u if sens > 0 else 1 - u)
            larg = math.sin(min(1, w) * math.pi) * 0.5
            if abs(v - 0.5) > larg:
                return None
            g = 0.42 + 0.35 * (1 - w) * (sens < 0) + 0.25 * (1 - v) + 0.05 * bruit(x, ry, 6)
            if abs(v - 0.5) < 0.07:
                g += 0.2
            return ton(FEUILLE, g)
        x0 = cx + 2 if sens > 0 else cx - 12
        nappe(x0, x0 + 10, (10, z0 + 5), (10, z0), t)
    feuille(1, 10)
    feuille(-1, 15)
    # la fleur : un disque incliné face au soleil, des pétales de cuivre doré autour
    yc, zc, r = 14, 34, 21
    inc = math.radians(55)   # inclinaison sur l'horizontale

    def fleur(u, v, x, ry, y, z):
        px = (u - 0.5) * 2 * r
        s = (v - 0.5) * 2 * r
        d = math.hypot(px, s)
        a = math.atan2(s, px)
        pet = r * (0.80 + 0.20 * abs(math.cos(a * 7)))
        if d > pet:
            return None
        if d > r * 0.74:
            # les pétales : chacun sa nuance, plus clair en haut à gauche
            k = int((a + math.pi) / (2 * math.pi) * 14)
            g = 0.50 + 0.08 * bruit(k, 1, 4) + 0.25 * (-px - s) / (2 * r) + 0.15 * (1 - (d - r * 0.74) / (r * 0.26))
            return ton(PETALE, g)
        if d > r * 0.68:
            return ton(CUIVRE, 0.38 + 0.2 * (-px - s) / (2 * r))
        # les cellules : des anneaux et des secteurs
        ring = int(d / (r * 0.68) * 3)
        sect = int((a + math.pi) / (2 * math.pi) * (6 + ring * 4))
        fr = d / (r * 0.68) * 3 - ring
        fs = (a + math.pi) / (2 * math.pi) * (6 + ring * 4) - sect
        if fr < 0.1 or fs < 0.08 or d < r * 0.12:
            return ton(CUIVRE if d < r * 0.12 else ALU, 0.62 if d < r * 0.12 else 0.32)
        rr = CELLULE[(ring * 5 + sect) % 3]
        g = 0.48 + 0.06 * bruit(ring, sect, 2) + 0.22 * (-px - s) / (2 * r) + biseau(fs, fr, 0.15)
        dd = (px + s) / r + 0.3
        if abs(dd) < 0.18:
            g += 0.25 * (1 - abs(dd) / 0.18)
        return ton(rr, g)
    # le plan incliné : du bas (devant) au haut (fond) du disque
    p0 = (yc - r * math.cos(inc), zc - r * math.sin(inc))
    p1 = (yc + r * math.cos(inc), zc + r * math.sin(inc))
    nappe(cx - r, cx + r, p0, p1, fleur)
    return image()


def couleurs(im):
    """Les couleurs opaques distinctes d'une image."""
    a = np.array(im)
    return len({tuple(p[:3]) for p in a.reshape(-1, 4) if p[3]})


def dessin():
    """L'image du panneau, 60 × 90 (la case de x = 6 à 54, le pied en bas), contour compris."""
    return tournesol()


if __name__ == '__main__':
    # un aperçu agrandi (×6) dans le dossier courant
    im = dessin()
    print(couleurs(im), 'couleurs')
    im.resize((W * 6, H * 6), Image.NEAREST).save('apercu_panneau.png')
