#!/usr/bin/env python3
"""Les meubles refaits par Gemini, tournés : leur vue de dos (assets/meublehd_<nom>_dos.png) et de profil, la face vers
la droite (assets/meublehd_<nom>_cote.png), en définition fine comme leur face (assets/meublehd_<nom>.png,
retour_hd.py : 1,5 px d'image par px de jeu). La carte les prend à la place des anciennes (meubles_sens.py).

Gemini n'a dessiné que les faces : chaque vue est faite d'après la sienne, avec ses couleurs (une rampe tirée de ses
pixels, ou celle de PALETTES pour ce qui se repeint), ses objets (la lampe, le vase, les livres) et ses tissus.

- de dos : la face retournée en miroir, son devant (de `y` à `pied`) remplacé par un dos de planches, dans son contour ;
- de profil, un meuble d'une case : de même, un flanc à panneau, et la tranche du devant à droite ;
- de profil, un meuble de deux ou trois cases : son dessus s'allonge vers le haut (24 px d'image par case en plus),
  devant, son flanc ;
- les lits, le canapé, les chaises, les tables, le piano, le coffre : chacun le sien.

    python3 scripts/planches_gemini/vues_hd.py [--apercu <png>]
puis python3 scripts/carte/atlas.py."""
import json
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
from nuances import bruit     # noqa: E402

ASSETS = os.path.join(RACINE, 'assets')
with open(os.path.join(RACINE, 'data', 'meubles.json'), encoding='utf-8') as f:
    PALETTES = json.load(f)['PALETTES']


def face(nom):
    return np.asarray(Image.open(os.path.join(ASSETS, f'meublehd_{nom}.png')).convert('RGBA')).copy()


def lum(c):
    return c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11


# ---------- la matière : une rampe, du plus sombre au plus clair ----------
def rampe_de(a, boite, n=24):
    """La rampe des couleurs du dessin `a` dans `boite` (x0, y0, x1, y1) : ses pixels rangés du sombre au clair, la
    couleur moyenne de chaque tranche."""
    x0, y0, x1, y1 = boite
    c = a[y0:y1, x0:x1]
    c = c[c[..., 3] > 0][:, :3].astype(float)
    c = c[np.argsort(lum(c))]
    return np.array([t.mean(axis=0) for t in np.array_split(c, n)])


def palette(nom):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in PALETTES[nom]], float)


def ton(r, t):
    t = float(np.clip(t, 0, 1)) * (len(r) - 1)
    k = min(int(t), len(r) - 2)
    return np.round(r[k] + (r[k + 1] - r[k]) * (t - k))


class Vue:
    """Une image à dessiner : des coordonnées en px d'image, bornes comprises."""

    def __init__(self, w, h, graine=0):
        self.a = np.zeros((h, w, 4), np.uint8)
        self.w, self.h, self.g = w, h, graine

    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.a[y, x, :3], self.a[y, x, 3] = c, 255

    def ligne(self, r, x0, y0, x1, y1, t):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, ton(r, t + 0.03 * bruit(x, y, self.g)))

    def dessus(self, r, x0, y0, x1, y1, clair=0.82, long=True, pas=8, rebord=True):
        """Un dessus de bois vu d'en haut : ses planches (dans la longueur : `long`, vers le fond), leur fil, le bord
        haut et gauche éclairé ; `rebord` : la rangée claire du bord avant."""
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                u, v = (x - x0, y) if long else (y - y0, x)
                planche = u // pas
                t = clair + 0.05 * bruit(planche, 7, self.g) + 0.07 * bruit(u, v // 6, self.g + 1) + 0.03 * bruit(x, y, self.g + 2)
                if u % pas == pas - 1 and (x1 - x0 if long else y1 - y0) - u > 2:
                    t -= 0.22
                if x == x0 or y == y0:
                    t += 0.1
                if x == x1:
                    t -= 0.16
                self.px(x, y, ton(r, t))
        if rebord:
            self.ligne(r, x0, y1, x1, y1, clair + 0.16)

    def planches(self, r, x0, y0, x1, y1, moyen=0.46, pas=6, haut=0.12):
        """Un dos ou un flanc de planches debout : chacune son ton, son biseau ; plus sombre sous le dessus (`haut`) et
        vers le bas."""
        H = max(1, y1 - y0)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                u = (x - x0) % pas
                planche = (x - x0) // pas
                t = moyen + 0.08 * bruit(planche, 3, self.g) + 0.06 * bruit(x, y // 7, self.g + 3) + 0.03 * bruit(x, y, self.g + 4)
                t -= 0.1 * (y - y0) / H
                t += 0.07 if u == 0 else -0.2 if u == pas - 1 and x < x1 else 0
                if y - y0 < 2:
                    t -= haut * (2 - (y - y0))
                self.px(x, y, ton(r, t))

    def panneau(self, r, x0, y0, x1, y1, moyen=0.46, cadre=3, creux=True):
        """Un flanc d'ébéniste : un cadre, son panneau en creux (l'ombre en haut et à gauche, la lumière en bas et à
        droite)."""
        H = max(1, y1 - y0)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                d = min(x - x0, x1 - x, y - y0, y1 - y)
                t = moyen + 0.06 * bruit(x, y // 7, self.g + 5) + 0.03 * bruit(x, y, self.g + 6) - 0.08 * (y - y0) / H
                if creux and d == cadre:
                    t += -0.24 if (x - x0 == cadre or y - y0 == cadre) else 0.2
                elif creux and d > cadre:
                    t += 0.05 if (x + y) % 9 else 0.09
                if x == x0:
                    t += 0.14
                elif x == x1:
                    t -= 0.16
                if y - y0 < 2:
                    t -= 0.12 * (2 - (y - y0))
                self.px(x, y, ton(r, t))

    def coller(self, im, x, y):
        h, w = im.shape[:2]
        for j in range(h):
            for i in range(w):
                if im[j, i, 3] and 0 <= x + i < self.w and 0 <= y + j < self.h:
                    self.a[y + j, x + i] = im[j, i]

    def contour(self, r, t=0.0, force=0.72):
        """Le contour d'un pixel, dans le ton le plus sombre de la matière (autour, là où l'image a la place)."""
        plein = np.pad(self.a[..., 3] > 0, 1)
        autour = plein[:-2, 1:-1] | plein[2:, 1:-1] | plein[1:-1, :-2] | plein[1:-1, 2:]
        vide = self.a[..., 3] == 0
        self.a[autour & vide] = (*(np.round(ton(r, t) * force)), 255)

    def arrondir(self, *coins):
        for x, y in coins:
            self.a[y, x] = 0


def interieur(a, n=1):
    """Les pixels du dessin à plus de n px de son bord."""
    m = a[..., 3] > 0
    for _ in range(n):
        p = np.pad(m, 1)
        m = m & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    return m


# ---------- d'après la face ----------
def devant_remplace(nom, y, pied, r, fait, retourne, bord=2, graine=1):
    """La face de `nom` (en miroir : `retourne`), son devant de la rangée `y` à la rangée `pied` redessiné par
    `fait(vue, x0, y, x1, pied)` entre ses montants (`bord` px de contour gardés de chaque côté) ; ses jours et ses
    niches sont bouchés."""
    a = face(nom)
    if retourne:
        a = a[:, ::-1].copy()
    v = Vue(a.shape[1], a.shape[0], graine)
    v.a[:] = a
    xs = np.nonzero(a[y + 2:pied - 1, :, 3].sum(axis=0) > 255 * 4)[0]
    x0, x1 = xs.min() + bord, xs.max() - bord
    fait(v, x0, y, x1, pied)
    return v


def dos_de_planches(r, moyen=0.44, pas=6):
    def f(v, x0, y0, x1, y1):
        v.planches(r, x0, y0, x1, y1, moyen, pas)
        # (la traverse du haut et celle du bas, clouées sur les planches)
        for yy in (y0 + 3, y1 - 5):
            if y1 - y0 > 16:
                v.ligne(r, x0, yy, x1, yy, moyen + 0.2)
                v.ligne(r, x0, yy + 1, x1, yy + 1, moyen + 0.08)
                v.ligne(r, x0, yy + 2, x1, yy + 2, moyen - 0.24)
                for x in (x0 + 2, x1 - 2):
                    v.px(x, yy + 1, ton(r, 0.05))
    return f


def flanc(r, moyen=0.48, poignees=(), cadre=3, metal=None):
    """Le flanc et, à droite, la tranche du devant (la porte, les tiroirs) avec ses poignées (leurs rangées)."""
    def f(v, x0, y0, x1, y1):
        v.panneau(r, x0, y0, x1 - 2, y1, moyen, cadre)
        v.ligne(r, x1 - 1, y0, x1 - 1, y1, moyen - 0.26)
        v.ligne(r, x1, y0, x1, y1, moyen + 0.02)
        for y in poignees:
            for k in range(3):
                v.px(x1 + 1, y0 + y + k, (214, 176, 92) if k == 0 else (150, 112, 52) if metal is None else metal)
    return f


def une_case(nom, y, pied, zone, poignees=(), moyen=0.46, pas=6):
    """Un meuble d'une case : (dos, profil)."""
    r = rampe_de(face(nom), zone)
    return (devant_remplace(nom, y, pied, r, dos_de_planches(r, moyen, pas), True).a,
            devant_remplace(nom, y, pied, r, flanc(r, moyen + 0.02, poignees), False).a)


def objet(nom, boite, retourne=False):
    x0, y0, x1, y1 = boite
    o = face(nom)[y0:y1, x0:x1]
    return o[:, ::-1] if retourne else o


def long_meuble(nom, zone, hauteur, dessus=39, w=24, poignees=(), corniche=2, moyen=0.46, clair=0.8, graine=1):
    """Le profil d'un meuble de deux cases : le dessus qui s'allonge vers le fond, la corniche, le flanc."""
    r = rampe_de(face(nom), zone)
    v = Vue(w, dessus + hauteur + 1, graine)
    x0, x1, bas = 1, w - 2, v.h - 1
    v.dessus(r, x0, 1, x1, dessus, clair, pas=7)
    v.ligne(r, x0, dessus + 1, x1, dessus + corniche, 0.55)
    v.ligne(r, x0, dessus + corniche, x1, dessus + corniche, 0.28)
    y = dessus + corniche + 1
    flanc(r, moyen, poignees)(v, x0 + 1, y, x1 - 1, bas - 3)
    v.ligne(r, x0, bas - 6, x1, bas - 3, moyen + 0.04)
    v.ligne(r, x0, bas - 6, x1, bas - 6, moyen + 0.24)
    for x in (x0, x1 - 3):
        v.ligne(r, x, bas - 2, x + 3, bas - 1, moyen - 0.18)
    v.contour(r)
    return v


# ---------- les meubles un par un ----------
def canape():
    r = palette('tissu_vert')
    a = face('canape')
    # de dos : le dossier, ses trois coussins qui dépassent, les pieds de la face
    v = Vue(69, 42, 3)
    v.coller(a[37:, ::-1], 0, 37)
    for k in range(3):
        x0 = 6 + k * 19
        for y in range(3, 8):
            for x in range(x0 + (1 if y == 3 else 0), x0 + 19 - (1 if y == 3 else 0)):
                v.px(x, y, ton(r, 0.72 - 0.05 * (y - 3) - (0.28 if x in (x0 + 18, x0) else 0) + 0.03 * bruit(x, y, 1)))
    for y in range(7, 38):
        for x in range(3, 66):
            u = (x - 3) / 62
            t = 0.7 if y < 9 else 0.56 if y < 11 else 0.5 - 0.2 * (y - 11) / 27
            t += 0.06 * (1 - u) + 0.03 * bruit(x, y, 2) + 0.03 * bruit(x // 5, y // 5, 3)
            if x in (23, 24, 44, 45) and y > 10:
                t += -0.18 if x in (23, 44) else 0.06
            if x < 5:
                t += 0.1
            if x > 63:
                t -= 0.14
            if y >= 35:
                t -= 0.1
            v.px(x, y, ton(r, t))
    v.arrondir((3, 7), (65, 7), (3, 37), (65, 37))
    v.contour(r, force=1.0)
    dos = v.a
    # de profil : le dossier à gauche, trois coussins l'un derrière l'autre, un accoudoir au fond, un devant
    v = Vue(26, 81, 4)
    for y in range(2, 63):                                     # (le dessus du dossier)
        for x in range(1, 9):
            t = 0.74 - 0.03 * abs(x - 3) + 0.03 * bruit(x, y, 4) + 0.03 * bruit(x // 3, y // 6, 5)
            if (y - 2) % 20 == 19:
                t -= 0.3
            v.px(x, y, ton(r, t))
    for k in range(3):                                         # (les coussins de l'assise)
        y0 = 11 + k * 17
        for y in range(y0, y0 + 17):
            for x in range(9, 24):
                d = min(x - 9, 23 - x, y - y0, y0 + 16 - y)
                t = 0.8 + 0.04 * bruit(x // 4, y // 4, 6) + 0.02 * bruit(x, y, 7)
                if x == 9:
                    t = 0.2
                elif d == 0:
                    t = 0.3 if y == y0 + 16 or x == 23 else 0.62
                elif d == 1 and (y > y0 + 13 or x > 20):
                    t -= 0.16
                v.px(x, y, ton(r, t))
    def accoudoir(y0, profond, hauteur):
        for y in range(y0, y0 + profond):
            for x in range(6, 25):
                v.px(x, y, ton(r, 0.92 - 0.1 * (y - y0) / profond - (0.12 if x > 22 else 0) + 0.02 * bruit(x, y, 8)))
        for y in range(y0 + profond, y0 + profond + hauteur):
            for x in range(6, 25):
                t = 0.5 - 0.2 * (y - y0 - profond) / max(1, hauteur) + (0.1 if x == 6 else -0.14 if x > 22 else 0) + 0.03 * bruit(x, y, 9)
                v.px(x, y, ton(r, t - (0.12 if y == y0 + profond else 0)))
    accoudoir(4, 7, 3)
    accoudoir(56, 7, 14)
    for y in range(63, 77):                                    # (le bout du dossier, devant)
        for x in range(1, 9):
            v.px(x, y, ton(r, 0.46 - 0.014 * (y - 63) + (0.14 if x == 1 else -0.2 if x == 8 else 0) + 0.03 * bruit(x, y, 10)))
    v.arrondir((1, 2), (24, 4), (24, 56), (6, 4))
    v.contour(r, force=1.0)
    bois = rampe_de(a, (3, 38, 10, 42), 6)
    for x0 in (2, 20):
        v.ligne(bois, x0, 78, x0 + 3, 79, 0.6)
        v.ligne(bois, x0, 80, x0 + 3, 80, 0.2)
    return dos, v.a


def chaise():
    r = palette('bois_miel')
    # de dos : le dossier devant, l'assise qu'on devine entre ses barreaux
    v = Vue(21, 33, 5)
    v.ligne(r, 3, 12, 17, 21, 0.34)                            # (l'assise, dans l'ombre)
    v.ligne(r, 3, 12, 17, 13, 0.6)
    v.ligne(r, 2, 4, 4, 31, 0.52)
    v.ligne(r, 16, 4, 18, 31, 0.44)
    for x in (2, 16):
        v.ligne(r, x, 4, x, 31, 0.72)
    v.ligne(r, 2, 2, 18, 3, 0.94)
    v.ligne(r, 2, 4, 18, 8, 0.58)
    v.ligne(r, 2, 8, 18, 8, 0.24)
    for x in (6, 9, 12):
        v.ligne(r, x, 9, x, 19, 0.7)
        v.ligne(r, x + 1, 9, x + 1, 19, 0.36)
    v.ligne(r, 2, 19, 18, 19, 0.86)
    v.ligne(r, 2, 20, 18, 22, 0.5)
    v.ligne(r, 2, 23, 18, 23, 0.18)
    v.ligne(r, 6, 24, 15, 25, 0.22)
    v.contour(r)
    for y in range(26, 33):
        v.a[y, 6:15] = 0
    dos = v.a
    # de profil : le dossier à gauche, vu par la tranche, l'assise à droite
    v = Vue(24, 33, 6)
    v.ligne(r, 5, 8, 6, 27, 0.2)                               # (le pied et le montant du fond)
    v.ligne(r, 19, 15, 20, 27, 0.2)
    v.dessus(r, 6, 11, 21, 21, 0.84, long=False, pas=6)
    v.ligne(r, 6, 22, 21, 24, 0.5)
    v.ligne(r, 6, 24, 21, 24, 0.26)
    v.ligne(r, 2, 1, 5, 11, 0.9)                               # (le haut du dossier, vu d'en haut)
    v.ligne(r, 5, 1, 5, 11, 0.6)
    v.ligne(r, 2, 12, 5, 31, 0.52)
    v.ligne(r, 2, 12, 2, 31, 0.74)
    v.ligne(r, 5, 12, 5, 31, 0.3)
    v.ligne(r, 2, 12, 5, 12, 0.36)
    v.ligne(r, 18, 25, 21, 31, 0.46)
    v.ligne(r, 18, 25, 18, 31, 0.66)
    v.ligne(r, 21, 25, 21, 31, 0.28)
    v.contour(r)
    return dos, v.a


def table():
    r = palette('bois_miel')
    a = face('table')
    # de dos : la même, sans le tiroir
    d = a[:, ::-1].copy()
    v = Vue(63, 39, 7)
    v.a[:] = d
    v.ligne(r, 9, 27, 53, 30, 0.44)
    v.ligne(r, 9, 27, 53, 27, 0.26)
    v.ligne(r, 9, 31, 53, 31, 0.2)
    dos = v.a
    # de profil : trois cases de long, le napperon et la tasse
    v = Vue(26, 65, 8)
    v.dessus(r, 1, 1, 24, 48, 0.8, pas=8)
    v.ligne(r, 1, 49, 24, 51, 0.5)
    v.ligne(r, 1, 51, 24, 51, 0.24)
    v.ligne(r, 3, 52, 22, 55, 0.36)
    for x in (2, 20):
        v.ligne(r, x, 52, x + 3, 63, 0.5)
        v.ligne(r, x, 52, x, 63, 0.7)
        v.ligne(r, x + 3, 52, x + 3, 63, 0.3)
    v.arrondir((1, 1), (24, 1))
    v.contour(r)
    v.coller(np.rot90(a[10:18, 22:37]), 9, 17)
    v.coller(a[5:16, 41:53], 7, 34)
    return dos, v.a


def table_basse():
    a = face('table_basse')
    r = rampe_de(a, (3, 3, 42, 25))
    v = Vue(45, 27, 9)
    v.a[:] = a[:, ::-1]
    v.ligne(r, 7, 18, 37, 21, 0.4)
    v.ligne(r, 7, 18, 37, 18, 0.22)
    dos = v.a
    v = Vue(24, 45, 10)
    v.dessus(r, 1, 1, 22, 31, 0.84, pas=7)
    v.ligne(r, 1, 32, 22, 34, 0.5)
    v.ligne(r, 1, 34, 22, 34, 0.24)
    v.ligne(r, 3, 35, 20, 37, 0.34)
    for x in (2, 18):
        v.ligne(r, x, 35, x + 3, 43, 0.5)
        v.ligne(r, x, 35, x, 43, 0.7)
        v.ligne(r, x + 3, 35, x + 3, 43, 0.28)
    v.contour(r)
    v.coller(a[3:12, 8:17], 7, 8)
    return dos, v.a


def commode():
    a = face('commode')
    r = palette('chene')
    dos = devant_remplace('commode', 21, 41, r, dos_de_planches(r, 0.44), True).a
    v = Vue(24, 66, 11)
    v.dessus(r, 1, 1, 22, 39, 0.8, pas=7)
    v.ligne(r, 1, 1, 3, 39, 0.62)                              # (le dosseret, à gauche)
    v.ligne(r, 1, 1, 1, 39, 0.9)
    v.ligne(r, 4, 1, 4, 39, 0.4)
    v.ligne(r, 1, 40, 22, 41, 0.5)
    v.ligne(r, 1, 41, 22, 41, 0.24)
    flanc(r, 0.46, (4, 10, 16))(v, 2, 42, 21, 62)
    for x in (1, 19):
        v.ligne(r, x, 61, x + 3, 64, 0.36)
    v.contour(r)
    v.coller(a[0:18, 3:16], 8, 1)
    v.coller(a[3:18, 28:39], 9, 20)
    return dos, v.a


def buffet():
    a = face('buffet')
    r2 = r = rampe_de(a, (2, 41, 46, 61))
    dos = devant_remplace('buffet', 16, 59, r2, dos_de_planches(r2, 0.46), True).a
    v = Vue(24, 90, 12)
    v.dessus(r2, 1, 24, 22, 62, 0.8, pas=7)                    # (le plateau du bas)
    v.ligne(r2, 1, 63, 22, 64, 0.5)
    v.ligne(r2, 1, 64, 22, 64, 0.24)
    flanc(r2, 0.46, (3, 9))(v, 2, 65, 21, 86)
    for x in (1, 19):
        v.ligne(r2, x, 85, x + 3, 88, 0.36)
    v.dessus(r, 1, 1, 13, 37, 0.78, pas=6)                     # (le vaisselier, plus étroit)
    v.ligne(r, 1, 38, 13, 39, 0.5)
    v.ligne(r2, 1, 39, 13, 39, 0.24)
    v.panneau(r2, 2, 40, 12, 62, 0.44, 2)
    v.ligne(r2, 13, 40, 14, 61, 0.16)
    v.contour(r2)
    v.coller(a[30:38, 29:40], 11, 50)
    return dos, v.a


def armoire(nom, zone, hauteur=49, poignees=(18, 21), y=22):
    r = rampe_de(face(nom), zone)
    dos = devant_remplace(nom, y, 63, r, dos_de_planches(r, 0.44), True).a
    return dos, long_meuble(nom, zone, hauteur, poignees=poignees).a


def coffre_jouets():
    a = face('coffre_jouets')
    zone = (1, 6, 4, 43)                                       # (un montant : du bois seul)
    r = rampe_de(a, zone)
    v = Vue(48, 45, 13)
    v.a[:] = a[:, ::-1]
    v.ligne(r, 2, 10, 45, 11, 0.86)
    v.planches(r, 2, 12, 45, 41, 0.46)
    dos_de_planches(r, 0.46)(v, 2, 12, 45, 41)
    dos = v.a
    v = long_meuble('coffre_jouets', zone, 34, graine=14)
    v.coller(a[1:14, 30:44], 6, 4)
    v.coller(a[7:15, 20:29], 8, 22)
    return dos, v.a


def bibliotheque_vitree():
    dos, _ = armoire('bibliotheque_vitree', (2, 42, 46, 68), 50)
    v = long_meuble('bibliotheque_vitree', (2, 42, 46, 68), 50, graine=15, poignees=(22,))
    return dos, v.a


def piano():
    a = face('piano_droit')
    r = rampe_de(a, (3, 31, 45, 39))
    v = devant_remplace('piano_droit', 8, 41, r, dos_de_planches(r, 0.5, 8), True, graine=16)
    dos = v.a
    # de profil : la caisse à gauche, le clavier qui avance à droite, ses touches vues d'en haut
    v = Vue(24, 78, 17)
    v.dessus(r, 11, 22, 22, 57, 0.55, pas=20)
    for y in range(23, 57):                                    # (les touches, dans la longueur)
        for x in range(13, 22):
            blanc = (y - 23) % 4 != 3
            c = np.array([236, 230, 214]) if blanc else np.array([176, 166, 150])
            if (y - 23) % 8 in (2, 3, 4) and x < 17:
                c = np.array([44, 34, 40])
            v.px(x, y, np.clip(c + 6 * bruit(x, y, 18), 0, 255))
    v.ligne(r, 11, 57, 22, 59, 0.62)
    v.ligne(r, 11, 60, 22, 60, 0.22)
    v.ligne(r, 18, 61, 21, 76, 0.42)
    v.ligne(r, 18, 61, 18, 76, 0.6)
    v.dessus(r, 1, 1, 11, 38, 0.86, pas=20)
    v.ligne(r, 1, 39, 11, 40, 0.5)
    v.ligne(r, 1, 40, 11, 40, 0.2)
    v.panneau(r, 2, 41, 11, 75, 0.5, 2)
    v.ligne(r, 12, 41, 12, 56, 0.12)
    v.ligne(r, 1, 74, 12, 76, 0.4)
    v.contour(r)
    return dos, v.a


def coffre_construction():
    a = face('coffre_construction')
    r = rampe_de(a, (4, 24, 25, 39))
    fer = np.array([(40, 38, 48), (70, 70, 84), (112, 112, 128), (160, 160, 176)], float)
    def ferrures(v, x0, x1, y0, y1):
        for x in (x0, x1 - 2):
            v.ligne(fer, x, y0, x + 2, y1, 0.45)
            v.ligne(fer, x, y0, x, y1, 0.85)
            for y in range(y0 + 2, y1, 5):
                v.px(x + 1, y, ton(fer, 1))
    # de dos : le couvercle relevé, vu de derrière, puis la caisse
    v = Vue(28, 41, 19)
    for y in range(2, 21):                                     # (ses planches, en longueur)
        for x in range(3, 25):
            t = 0.74 - 0.018 * (y - 2) + 0.05 * bruit(y // 5, 2, 20) + 0.05 * bruit(x // 6, y, 21) - (0.24 if (y - 2) % 5 == 4 else 0)
            v.px(x, y, ton(r, t))
    v.ligne(r, 3, 2, 24, 2, 0.95)
    v.arrondir((3, 2), (24, 2))
    v.ligne(r, 2, 21, 25, 21, 0.1)
    v.planches(r, 2, 22, 25, 38, 0.5, 24)
    for y in (27, 33):
        v.ligne(r, 2, y, 25, y, 0.22)
        v.ligne(r, 2, y + 1, 25, y + 1, 0.66)
    ferrures(v, 5, 23, 3, 38)
    for x in (9, 17):                                          # (les charnières)
        v.ligne(fer, x, 19, x + 2, 23, 0.7)
    v.ligne(r, 2, 38, 25, 39, 0.2)
    v.contour(r)
    dos = v.a
    # de profil : le couvercle debout à gauche, les outils dans la caisse
    v = Vue(26, 41, 22)
    v.ligne(r, 6, 12, 23, 24, 0.08)
    v.coller(a[9:21, 7:24], 7, 9)
    v.ligne(r, 6, 24, 23, 25, 0.84)
    v.planches(r, 3, 26, 23, 38, 0.48, 24)
    for y in (31,):
        v.ligne(r, 3, y, 23, y, 0.22)
        v.ligne(r, 3, y + 1, 23, y + 1, 0.66)
    ferrures(v, 4, 23, 26, 38)
    v.ligne(r, 2, 2, 5, 13, 0.86)
    v.ligne(r, 2, 14, 5, 25, 0.5)
    v.ligne(r, 5, 2, 5, 25, 0.34)
    v.ligne(fer, 2, 6, 5, 7, 0.5)
    v.ligne(fer, 2, 19, 5, 20, 0.4)
    v.ligne(r, 3, 38, 23, 39, 0.2)
    v.contour(r)
    return dos, v.a


def refrigerateur():
    r = np.array([(108, 116, 130), (150, 158, 172), (192, 200, 210), (222, 228, 234), (240, 243, 246), (252, 253, 254)], float)
    def caisse(v):
        for y in range(4, 13):
            for x in range(1, 23):
                v.px(x, y, ton(r, 0.94 - (0.14 if x == 22 else 0) + 0.02 * bruit(x, y, 23)))
        v.ligne(r, 1, 13, 22, 13, 0.4)
        for y in range(14, 48):
            for x in range(1, 23):
                v.px(x, y, ton(r, 0.74 - 0.2 * (y - 14) / 34 + (0.16 if x == 1 else -0.2 if x == 22 else 0) + 0.02 * bruit(x, y, 24)))
        for x in (2, 18):
            v.ligne(r, x, 48, x + 3, 49, 0)
    v = Vue(24, 51, 23)
    caisse(v)
    for y in range(18, 40, 3):                                 # (la grille du condenseur)
        v.ligne(r, 5, y, 18, y, 0.1)
        v.ligne(r, 5, y + 1, 18, y + 1, 0.55)
    for x in (5, 18):
        v.ligne(r, x, 18, x, 40, 0.2)
    v.ligne(r, 6, 42, 17, 46, 0.16)
    v.contour(r, force=0.6)
    dos = v.a
    v = Vue(25, 51, 24)
    caisse(v)
    v.ligne(r, 19, 14, 19, 47, 0.3)                            # (la tranche des portes, leurs poignées)
    v.ligne(r, 19, 25, 22, 25, 0.12)
    v.contour(r, force=0.6)
    for y0 in (17, 28):
        v.ligne(r, 23, y0, 23, y0 + 5, 0.1)
    return dos, v.a


# ---------- les lits ----------
def lit(nom, drap, pied, chevet, teinture=None):
    """Les boîtes, sur la face : `drap`, la couverture à motif ; `pied`, un bois du lit ; `chevet`, l'oreiller
    (`teinture` : la rampe de PALETTES d'une couverture qui se repeint). → (dos, son drap, profil, son drap)."""
    a = face(nom)
    H, W = a.shape[:2]
    petit = W < 28
    r = rampe_de(a, pied)
    linge = rampe_de(a, chevet, 12)
    linge = np.vstack([linge[0] * (0.66, 0.68, 0.76), linge[0] * (0.84, 0.86, 0.9), linge])   # (ses plis : une ombre froide)
    motif = a[drap[1]:drap[3], drap[0]:drap[2]].copy()
    # (le motif sans son contour ni ses jours)
    plein = motif[..., 3] > 0
    motif[~plein] = (*np.median(motif[plein][:, :3], axis=0).astype(int), 255)

    def tissu(v, x0, y0, x1, y1, tourne, ombre=0.0):
        m = np.rot90(motif, 1) if tourne else motif[::-1]
        mh, mw = m.shape[:2]
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                j, i = (y - y0) % (2 * mh), (x - x0) % (2 * mw)
                c = m[j if j < mh else 2 * mh - 1 - j, i if i < mw else 2 * mw - 1 - i, :3].astype(float)
                k = 1 - ombre - (0.16 if x == x1 or y == y1 else 0) + (0.05 if x == x0 else 0)
                c = np.clip(c * k, 0, 255)
                if teinture is not None:                       # (repeignable : ses ombres restent sur sa rampe)
                    c = ton(teinture, np.interp(lum(c), lum(teinture), np.linspace(0, 1, len(teinture))))
                v.px(x, y, c)

    # de dos : le pied de lit au fond (son chant), la couverture, le drap rabattu, l'oreiller, la tête de lit devant
    v = Vue(W, H, 31)
    x0, x1 = 2, W - 3
    base = H - 2
    ht = 12 if petit else 14                                   # (la tête de lit, vue de derrière)
    ho = 7 if petit else 9
    y_tete = base - ht
    y_oreiller = y_tete - ho
    y_rabat = y_oreiller - (3 if petit else 4)
    v.ligne(r, 1, 1, W - 2, 3, 0.8)
    v.ligne(r, 1, 3, W - 2, 3, 0.3)
    tissu(v, x0, 4, x1, y_rabat - 1, False)
    v.ligne(linge, x0, y_rabat, x1, y_oreiller - 1, 0.72)
    v.ligne(linge, x0, y_rabat, x1, y_rabat, 0.4)
    v.ligne(linge, x0, y_oreiller, x1, y_tete - 1, 0.5)
    for y in range(y_oreiller, y_tete - 1):
        for x in range(x0 + 3, x1 - 2):
            v.px(x, y, ton(linge, 0.95 - 0.03 * (y - y_oreiller) - (0.2 if x == x1 - 3 or y == y_tete - 2 else 0) + 0.03 * bruit(x, y, 32)))
    for y in range(y_oreiller, y_tete - 1):                    # (les bords de l'oreiller)
        for x in (x0 + 2, x1 - 2):
            v.px(x, y, ton(linge, 0.12))
    v.ligne(linge, x0 + 2, y_oreiller, x1 - 2, y_oreiller, 0.1)
    v.ligne(r, 1, y_tete, W - 2, y_tete + 1, 0.86)
    v.planches(r, 1, y_tete + 2, W - 2, base, 0.46, 6)
    for x in (1, W - 4):
        v.ligne(r, x, y_tete - 1, x + 2, base, 0.56)
        v.ligne(r, x, y_tete - 1, x, base, 0.76)
        v.ligne(r, x + 2, y_tete - 1, x + 2, base, 0.26)
    v.ligne(r, 1, base, W - 2, base, 0.14)
    v.contour(r)
    dos = v.a
    dos_drap = dos.copy()
    dos_drap[y_oreiller:] = 0

    # de profil : la tête de lit à gauche, l'oreiller, le drap, la couverture qui tombe devant, le pied de lit
    WL, HL = (45, 33) if petit else (54, 39)
    v = Vue(WL, HL, 33)
    bas = HL - 2
    y0 = 9 if petit else 10                                    # (le fond du matelas)
    y1 = bas - (7 if petit else 8)                             # (son bord avant)
    xo, xr = 6, 15 if petit else 17
    xc = xr + 4
    v.ligne(linge, xo, y0, WL - 6, y1, 0.5)
    for y in range(y0 + 2, y1 - 1):
        for x in range(xo + 1, xr - 1):
            v.px(x, y, ton(linge, 0.95 - (0.22 if x == xr - 2 or y == y1 - 2 else 0) + 0.03 * bruit(x, y, 34)))
    for y in range(y0 + 2, y1 - 1):                            # (le bord de l'oreiller)
        v.px(xr - 2, y, ton(linge, 0.12))
    v.ligne(linge, xo + 1, y1 - 2, xr - 2, y1 - 2, 0.08)
    v.ligne(linge, xo + 1, y0 + 1, xr - 2, y0 + 1, 0.2)
    v.ligne(linge, xr, y0, xc - 1, y1, 0.74)
    v.ligne(linge, xc - 1, y0, xc - 1, y1, 0.36)
    tissu(v, xc, y0, WL - 6, y1, True)
    tissu(v, xc, y1 + 1, WL - 6, y1 + 4, True, 0.24)           # (ce qui tombe devant)
    v.ligne(linge, xo, y1 + 1, xc - 1, y1 + 4, 0.3)
    v.ligne(r, xo, y1 + 5, WL - 5, bas - 1, 0.5)               # (le bois du lit)
    v.ligne(r, xo, y1 + 5, WL - 5, y1 + 5, 0.24)
    v.ligne(r, xo, bas, WL - 5, bas, 0.14)
    for x, h0, haut in ((1, 1, 12), (WL - 5, y0 - 3, 12)):    # (la tête, le pied : leur chant, puis leur bout)
        for y in range(h0, bas + 1):
            for k in range(4):
                t = (0.84 if y < h0 + haut else 0.5) + (0.12 if k == 0 else -0.22 if k == 3 else 0) - (0.2 if y == h0 + haut else 0)
                v.px(x + k, y, ton(r, t + 0.04 * bruit(k, y, 35)))
    v.contour(r)
    cote = v.a
    cote_drap = cote.copy()
    cote_drap[:, :xr] = 0
    return dos, dos_drap, cote, cote_drap


def tapis(nom):
    a = face(nom)
    return a[::-1, ::-1], np.rot90(a, 1)


def dessins():
    out = {}
    def deux(nom, vues):
        out[nom + '_dos'], out[nom + '_cote'] = vues
    deux('canape', canape())
    deux('chaise', chaise())
    deux('table', table())
    deux('table_basse', table_basse())
    deux('commode', commode())
    deux('buffet', buffet())
    deux('armoire_chene', armoire('armoire_chene', (2, 22, 46, 66)))
    deux('armoire_peinte', armoire('armoire_peinte', (3, 23, 8, 62)))
    deux('bibliotheque_vitree', bibliotheque_vitree())
    deux('coffre_jouets', coffre_jouets())
    deux('piano_droit', piano())
    deux('coffre_construction', coffre_construction())
    deux('refrigerateur', refrigerateur())
    # (un meuble d'une case : la première rangée du devant, la dernière, où prendre sa matière, ses poignées)
    deux('armoire_glace', une_case('armoire_glace', 24, 63, (2, 55, 22, 66), (22,)))
    deux('bibliotheque', une_case('bibliotheque', 27, 63, (2, 55, 22, 66), (32,)))
    deux('grainetier', une_case('grainetier', 13, 35, (2, 8, 22, 38), (2, 8, 14)))
    deux('cuisine_porte', une_case('cuisine_porte', 15, 31, (2, 14, 22, 34), (6,)))
    deux('cuisine_tiroirs', une_case('cuisine_tiroirs', 15, 31, (2, 14, 22, 34), (2, 7, 12)))
    deux('cuisine_sauge', une_case('cuisine_sauge', 15, 31, (2, 14, 22, 34), (6,)))
    for nom, y in (('chevet', 18), ('chalet_chevet', 19), ('cottage_chevet', 19), ('fee_chevet', 19), ('mer_chevet', 19)):
        deux(nom, une_case(nom, y, 29, (2, 17, 19, 31), (2,), pas=5))
    # (la couverture, le bois du pied, l'oreiller, sur la face)
    for nom, drap, pied, oreiller in (
            ('lit_adulte', (4, 24, 26, 38), (4, 40, 26, 48), (8, 11, 22, 17)),
            ('chalet_lit', (4, 26, 26, 37), (4, 40, 26, 48), (8, 15, 21, 20)),
            ('cottage_lit', (4, 25, 26, 37), (4, 41, 26, 48), (8, 13, 21, 19)),
            ('mer_lit', (4, 24, 26, 36), (4, 39, 26, 48), (8, 11, 21, 17)),
            ('lit_enfant', (4, 22, 20, 30), (4, 33, 20, 38), (6, 12, 17, 16)),
            ('fee_lit', (4, 25, 20, 32), (3, 7, 21, 12), (6, 16, 17, 19))):
        d, dd, c, cd = lit(nom, drap, pied, oreiller, palette('tissu_vert') if nom == 'lit_adulte' else None)
        out[nom + '_dos'], out[nom + '_dos_drap'], out[nom + '_cote'], out[nom + '_cote_drap'] = d, dd, c, cd
    for nom in ('chalet_tapis', 'cottage_tapis', 'mer_tapis'):
        deux(nom, tapis(nom))
    return out


def main():
    faits = dessins()
    for nom, a in faits.items():
        Image.fromarray(np.ascontiguousarray(a), 'RGBA').save(os.path.join(ASSETS, f'meublehd_{nom}.png'), optimize=True)
    if '--apercu' in sys.argv:
        Z, W = 4, 1640
        toile, x, y, rang = Image.new('RGBA', (W, 4000), (190, 165, 125, 255)), 4, 4, 0
        for nom in dict.fromkeys(n.replace('_drap', '').rsplit('_', 1)[0] for n in faits):
            ims = [face(nom)] + [faits[nom + s] for s in ('_dos', '_cote') if nom + s in faits]
            larg = sum(i.shape[1] * Z + 6 for i in ims) + 16
            if x + larg > W:
                x, y, rang = 4, y + rang + 10, 0
            h = max(i.shape[0] for i in ims) * Z
            for i in ims:
                g = Image.fromarray(np.ascontiguousarray(i), 'RGBA')
                g = g.resize((g.width * Z, g.height * Z), Image.NEAREST)
                toile.alpha_composite(g, (x, y + h - g.height))
                x += g.width + 6
            x, rang = x + 16, max(rang, h)
        toile.crop((0, 0, W, y + rang + 6)).save(sys.argv[sys.argv.index('--apercu') + 1])
    print(f'{len(faits)} vues en définition fine')


if __name__ == '__main__':
    main()
