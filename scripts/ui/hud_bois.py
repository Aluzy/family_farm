#!/usr/bin/env python3
# Le HUD de la carte, en enseignes de bois pendues en haut de l'écran (js/ui/stage-windows.js renderIndicators, renderHud ;
# css/jeu.css .player-card, .hud) : assets/hud/bois_*.png. 1 pixel d'art = --hp (2 px CSS).
#   bois_joueur.png    l'enseigne de gauche (GW × GH) : ses deux cordes, la fenêtre du portrait (creuse : le personnage se
#                      pose dedans), les creux des trois jauges et celui de l'XP, leurs icônes ;
#   bois_barres.png    le plein des jauges, l'une sous l'autre : le cœur, l'éclair, le sourire (BW × BH chacune), l'XP ;
#   bois_plaque.png    la planchette de l'argent (24 × 22, découpée en 9 : 7 px en haut (ses cordes), 5 ailleurs) ;
#   bois_lune.png      l'enseigne de droite (LW × LH) : ses cordes, le trou du hublot (vide : le ciel de l'heure se peint
#                      dessous), le bois où s'écrivent l'heure et le jour ;
#   bois_hublot.png    le cercle de laiton du hublot, 14 cases (une par jour de la lunaison) : quatorze clous sur le
#                      cercle, ceux des jours passés dorés, celui d'aujourd'hui allumé, les deux de la pleine lune cernés
#                      de blanc ;
#   bois_lunes.png     la lune du jour, 14 cases de ML × ML (l'ordre de data/crops.json LUNE) : sa part éclairée, ses mers,
#                      sa part dans l'ombre, qui se voit aussi en plein jour ;
#   bois_languette.png la languette du menu ;
#   bois_menu.png      les planches du menu ouvert (34 × 63, qui se répètent vers le bas).
# Usage : python3 scripts/ui/hud_bois.py [--apercu dossier]
import math
import os
import sys

from PIL import Image

from fenetres import CONTOUR, LAITON, RACINE, Toile, bruit, couleurs, doux, plancher, rampe, rivet, ton
from fenetres_foyer import CORDE, SAPIN

DOSSIER = os.path.join(RACINE, 'assets', 'hud')
GW, GH = 112, 51                       # l'enseigne de gauche, cordes comprises (la planche commence à PY)
PY = 6
BX, BW, BH = 62, 44, 4                 # les jauges : leur gauche, leur largeur, leur hauteur
BY = [PY + 7, PY + 18, PY + 29]
XP = (23, PY + 38, 20, 3)              # l'XP, sous le portrait, à droite de l'étoile du niveau : x, y, l, h
LW, LH = 66, 62                        # l'enseigne de droite
HX, HY, HR = 33, 21, 21                # le milieu et le rayon du hublot
ML = 31                                # la lune
CREUX = rampe([(24, 14, 18), (54, 34, 30), (84, 56, 44)], 60)
JAUGES = [rampe([(96, 16, 26), (196, 44, 44), (240, 96, 76), (255, 176, 140)], 60),
          rampe([(20, 40, 104), (44, 104, 200), (92, 168, 240), (190, 228, 255)], 60),
          rampe([(16, 64, 40), (50, 140, 60), (116, 196, 84), (206, 240, 150)], 60),
          rampe([(110, 62, 14), (214, 146, 30), (250, 204, 70), (255, 244, 176)], 60)]
CLAIR = rampe([(150, 132, 128), (206, 190, 160), (240, 226, 180), (255, 247, 214), (255, 254, 244)], 160)
SOMBRE = rampe([(26, 28, 62), (44, 48, 92), (66, 72, 122)], 80)


def bois(t, x0, y0, w, h, s, larg=9, coins=2, trou=None):
    """Un panneau de planches : le dessus éclairé, le bas et la droite dans l'ombre, des angles rabattus."""
    def dans(x, y):
        i, j = x - x0, y - y0
        return min(i, w - 1 - i) + min(j, h - 1 - j) >= coins and not (trou and trou(x, y))
    plancher(t, x0, y0, x0 + w, y0 + h, SAPIN, larg, s, 61, fond=dans)
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            if y <= y0 + 1 or x == x0:
                t.melange(x, y, (255, 236, 190), 0.34)
            if y >= y0 + h - 2:
                t.assombrit(x, y, 0.42)
            if x == x0 + w - 1:
                t.assombrit(x, y, 0.36)


def corde(t, x, y0, y1):
    for y in range(y0, y1):
        for k in (0, 1):
            t.put(x + k, y, ton(CORDE, 0.72 - 0.3 * k + (0.18 if (y + k) % 3 == 0 else -0.12)))
        for q in (x - 1, x + 2):
            t.put(q, y, CONTOUR)


def creux(t, x, y, w, h):
    """Le creux d'une jauge : son contour, son fond sombre, un filet clair dessous (le bord du bois)."""
    for j in range(-1, h + 1):
        for i in range(-1, w + 1):
            t.put(x + i, y + j, CONTOUR if i in (-1, w) or j in (-1, h) else ton(CREUX, 0.2 + 0.5 * j / h + 0.06 * bruit(i, j, 5)))
    for i in range(-1, w + 1):
        t.melange(x + i, y + h + 1, (255, 226, 170), 0.3)


def joueur():
    t = Toile(GW, GH)
    bois(t, 1, PY + 1, GW - 2, GH - PY - 2, 3)
    t.contour()
    for x in (13, 96):
        corde(t, x, 0, PY + 3)
    for x, y in ((5, PY + 5), (107, PY + 5), (107, GH - 6)):
        rivet(t, x, y)
    # la fenêtre du portrait : son cadre, son fond de parchemin en creux
    x0, y0, w, h = 10, PY + 5, 34, 33
    for y in range(y0 - 1, y0 + h + 1):
        for x in range(x0 - 1, x0 + w + 1):
            t.assombrit(x, y, 0.3)
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            if x in (x0, x0 + w - 1) or y in (y0, y0 + h - 1):
                t.put(x, y, CONTOUR)
                continue
            u, v = x - x0, y - y0
            g = 0.95 - 0.35 * v / h - (0.24 if v == 1 else 0.1 if v == 2 else 0) - (0.16 if u == 1 else 0) + 0.05 * doux(x, y, 4, 7)
            t.put(x, y, ton(FOND, max(0, min(0.99, g))))
    for k, nom in enumerate(('coeur', 'eclair', 'smiley')):
        creux(t, BX, BY[k], BW, BH)
        ic = Image.open(os.path.join(DOSSIER, nom + '.png')).convert('RGBA')
        t.im.alpha_composite(ic, (54 - ic.width // 2, BY[k] + 2 - ic.height // 2))
        t.px = t.im.load()
    creux(t, *XP)
    return t


FOND = rampe([(150, 170, 190), (196, 214, 214), (236, 236, 214), (255, 250, 232)], 120)


def barres():
    """Le plein des jauges (4 rangées de BH) : un reflet en haut, l'ombre en bas, un dégradé vers le bout."""
    t = Toile(BW, BH * 4)
    for k, R in enumerate(JAUGES):
        h = XP[3] if k == 3 else BH
        for j in range(h):
            for i in range(BW):
                g = (0.86 if j == 0 else 0.6 if j < h - 1 else 0.3) - 0.1 * i / BW + 0.04 * bruit(i, j, 20 + k)
                t.put(i, BH * k + j, ton(R, g))
    return t


def plaque():
    t = Toile(24, 22)
    bois(t, 1, 6, 22, 15, 9, 8)
    t.contour()
    return t


def dans_hublot(x, y, r):
    return math.hypot(x - HX, y - HY) <= r + 0.3


def enseigne_lune():
    t = Toile(LW, LH)
    bois(t, 1, 13, LW - 2, LH - 14, 14, trou=lambda x, y: dans_hublot(x, y, HR - 2))
    t.contour()
    for x in (6, LW - 8):
        corde(t, x, 0, 16)
    for x in (4, LW - 6):
        rivet(t, x, LH - 7)
    # l'ombre du cercle sur le bois
    for y in range(LH):
        for x in range(LW):
            d = math.hypot(x - HX, y - HY - 1.5)
            if HR < d <= HR + 2.5 and y > HY - 6:
                t.assombrit(x, y, 0.36)
    # (le trou du hublot reste vide)
    for y in range(LH):
        for x in range(LW):
            if dans_hublot(x, y, HR - 3):
                t.put(x, y, (0, 0, 0), 0)
    return t


def hublot(jour):
    """Le cercle de laiton, ses quatorze clous : la lunaison, du haut dans le sens des aiguilles d'une montre."""
    n = 2 * HR + 1
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - HR, y - HR)
            if d > HR + 0.3 or d < HR - 4.6:
                continue
            if d > HR - 0.7 or d < HR - 3.7:
                t.put(x, y, CONTOUR)
                continue
            lum = -((x - HR) + (y - HR)) / (2 * HR)
            bosse = 1 - abs(d - (HR - 2.2)) / 1.6
            t.put(x, y, ton(LAITON, max(0.05, min(0.97, 0.36 + 0.42 * lum + 0.14 * bosse + 0.05 * bruit(x, y, 8)))))
    for k in range(14):
        a = 2 * math.pi * (k + 0.5) / 14
        cx, cy = round(HR + (HR - 2.2) * math.sin(a)), round(HR - (HR - 2.2) * math.cos(a))
        pleine = k in (5, 6)
        if k == jour:
            for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                t.put(cx + dx, cy + dy, (255, 255, 250) if not dx or not dy else (120, 60, 20))
        else:
            t.put(cx, cy, (255, 240, 170) if k < jour else (54, 30, 26))
            if pleine:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    t.put(cx + dx, cy + dy, (250, 246, 232) if dx + dy < 0 else (206, 196, 190))
    return t


# les mers de la lune : x, y, rayon (parts du rayon), profondeur
MERS = [(-0.32, -0.34, 0.34, 0.2), (0.22, -0.4, 0.24, 0.17), (0.36, -0.02, 0.26, 0.15), (-0.5, 0.14, 0.24, 0.16), (-0.1, 0.28, 0.16, 0.1)]
CRATERES = [(0.1, 0.62, 0.12), (0.46, 0.44, 0.1), (-0.36, 0.56, 0.09), (0.64, -0.3, 0.07), (-0.02, -0.72, 0.08)]


def lune(p):
    """La lune à l'âge p de la lunaison (0 : nouvelle, 0,5 : pleine) : éclairée à droite quand elle croît, à gauche quand
    elle décroît. Sa part dans l'ombre est bleu nuit : la phase se lit aussi sur le ciel du jour."""
    t = Toile(ML, ML)
    c = (ML - 1) / 2
    r = c - 1
    cosp = math.cos(2 * math.pi * p)
    for y in range(ML):
        for x in range(ML):
            u, v = (x - c) / r, (y - c) / r
            d = math.hypot(u, v)
            if d > 1.02:
                if d <= 1.09:
                    t.put(x, y, (18, 18, 44), 190)
                continue
            z = math.sqrt(max(0, 1 - d * d))
            bord = math.sqrt(max(0.0001, 1 - v * v))
            q = u / bord if p <= 0.5 else -u / bord         # de l'ombre (-1) à la lumière (1)
            jour = (q - cosp) * bord
            mer = sum(k * max(0, 1 - (math.hypot(u - a, v - b) / R) ** 2) ** 0.5 for a, b, R, k in MERS if math.hypot(u - a, v - b) < R)
            trou = 0
            for a, b, R in CRATERES:
                e = math.hypot(u - a, v - b)
                if e < R:
                    trou += 0.12
                elif e < R + 0.09 and (u - a) + (v - b) > 0:
                    trou -= 0.1
            if jour > 0 and abs(cosp) < 0.97 or cosp <= -0.97:
                g = 0.6 + 0.3 * z - 0.14 * (u + v) - 1.5 * mer - 1.3 * trou + 0.05 * bruit(x, y, 6) - (max(0, 0.2 - jour) * 1.1 if cosp > -0.97 else 0)
                t.put(x, y, ton(CLAIR, max(0.04, min(0.99, g))))
            else:
                g = 0.34 + 0.3 * z - 0.8 * mer - 0.6 * trou + 0.05 * bruit(x, y, 7) + (0.3 if d > 0.93 else 0)
                t.put(x, y, ton(SOMBRE, max(0.02, min(0.99, g))), 226)
    return t


def languette():
    t = Toile(13, 30)
    bois(t, -3, 1, 15, 28, 21, 9)
    t.contour()
    return t


def menu():
    t = Toile(34, 63)
    plancher(t, 0, 0, 34, 63, SAPIN, 9, 33, 61, py=63)
    for y in range(63):
        t.assombrit(33, y, 0.36)
        t.assombrit(32, y, 0.14)
    return t


def bande(cases):
    w, h = cases[0].w, cases[0].h
    out = Image.new('RGBA', (w * len(cases), h), (0, 0, 0, 0))
    for k, t in enumerate(cases):
        out.paste(t.im, (w * k, 0))
    return out


def main():
    ims = {'joueur': joueur().im, 'barres': barres().im, 'plaque': plaque().im, 'lune': enseigne_lune().im,
           'hublot': bande([hublot(k) for k in range(14)]), 'lunes': bande([lune(((k + 1.5) / 14) % 1) for k in range(14)]),
           'languette': languette().im, 'menu': menu().im}
    for nom, im in ims.items():
        im.save(os.path.join(DOSSIER, f'bois_{nom}.png'))
        print(f'assets/hud/bois_{nom}.png : {im.width} × {im.height}, {couleurs(im)} couleurs')
    if '--apercu' in sys.argv:
        W = max(im.width for im in ims.values())
        out = Image.new('RGBA', (W * 3, sum(im.height + 4 for im in ims.values()) * 3), (96, 150, 70, 255))
        y = 0
        for im in ims.values():
            out.alpha_composite(im.resize((im.width * 3, im.height * 3), 0), (0, y * 3))
            y += im.height + 4
        out.save(os.path.join(sys.argv[sys.argv.index('--apercu') + 1], 'hud_bois.png'))


if __name__ == '__main__':
    main()
