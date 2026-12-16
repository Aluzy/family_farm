# Maquettes du sac ouvert (style parchemin pixel) : trois cadres dessinés en pixel art (1 pixel d'art = 2 px CSS),
# puis une page HTML par maquette (les vraies icônes du jeu, la police du jeu) posée sur une capture du jeu.
# B (le cuir) est devenu la sacoche du jeu (scripts/ui/sacoche.py, js/ui/sac.js). A et C sont gardées pour plus
# tard : A (le parchemin roulé) servira aux commandes du port ; C (le carnet lavande) attend son usage.
# Les captures maquette_*.png (réduites de moitié) montrent chacune ; les pages HTML se refont ici même.
import json
import math
import os
import sys

from PIL import Image, ImageFilter, ImageEnhance

RACINE = '/home/user/family_farm'
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
from nuances import bruit, rampe, ton  # noqa: E402

ICI = os.path.dirname(os.path.abspath(__file__))
W, H = 186, 236          # le cadre, en pixels d'art
COLS, ROWS, PAS = 6, 4, 27
OBJETS = [('hd_carotte', 12), ('hd_tomate', 8), ('hd_ble', 24), ('hd_graine_carotte', 15), ('hd_pain', 3),
          ('hd_fromage_frais', 2), ('hd_bois', 40), ('hd_pierre', 18), ('hd_planche', 6), ('hd_poisson', 4),
          ('hd_pomme', 9), ('hd_miel', 1), ('hd_oeuf', 6), ('hd_champignon', 5), ('hd_fleur_lavande', 3)]
CHOISI = 4
ONGLETS = [('hd_sac_petit', 'Tout'), ('hd_graine_carotte', 'Graines'), ('hd_carotte', 'Récoltes'),
           ('hd_pain', 'Plats'), ('hd_bois', 'Matériaux'), ('hache_fer', 'Outils')]


def lisse(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def doux(x, y, s, pas=9):
    """Un bruit doux (grandes taches) : le bruit fixe interpolé sur une grille de `pas` px."""
    gx, gy = x / pas, y / pas
    x0, y0 = int(math.floor(gx)), int(math.floor(gy))
    fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = bruit(x0, y0, s), bruit(x0 + 1, y0, s)
    c, d = bruit(x0, y0 + 1, s), bruit(x0 + 1, y0 + 1, s)
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


class Toile:
    def __init__(self, w, h):
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()
        self.w, self.h = w, h

    def put(self, x, y, c, a=255):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = (*c[:3], a)

    def get(self, x, y):
        return self.px[x, y]

    def melange(self, x, y, c, k):
        if 0 <= x < self.w and 0 <= y < self.h:
            r, g, b, a = self.px[x, y]
            if a:
                self.px[x, y] = (round(r + (c[0] - r) * k), round(g + (c[1] - g) * k), round(b + (c[2] - b) * k), a)

    def contour(self, c):
        """Un contour d'un pixel autour de ce qui est peint."""
        pris = {(x, y) for x in range(self.w) for y in range(self.h) if self.px[x, y][3]}
        for x, y in list(pris):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in pris and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    self.put(q[0], q[1], c)


def cases():
    """Les centres des cases (en pixels d'art), selon le départ de la grille (x0, y0)."""
    return [(c, r) for r in range(ROWS) for c in range(COLS)]


# ---------------------------------------------------------------- A. le parchemin roulé
PARCH = [rampe([(92, 58, 34), (150, 106, 60), (198, 156, 98), (226, 196, 140), (240, 220, 172)], 160),
         rampe([(96, 60, 40), (156, 104, 66), (204, 152, 100), (230, 192, 140), (242, 216, 170)], 160)]
ROULEAU = rampe([(54, 32, 20), (112, 70, 38), (176, 124, 70), (224, 182, 120), (246, 222, 170)], 140)
ENCRE = (58, 36, 22)


def parchemin():
    t = Toile(W, H)
    x0, x1, y0, y1 = 9, W - 10, 9, H - 10
    gx, gy = 12, 58
    for y in range(y0, y1 + 1):
        g = x0 + round(1.6 * bruit(0, y // 3, 7))
        d = x1 + round(1.6 * bruit(1, y // 3, 7))
        for x in range(g, d + 1):
            bord = min(x - g, d - x, (y - y0) * 1.4, (y1 - y) * 1.4)
            k = 0.64 + 0.09 * doux(x, y, 3) + 0.05 * doux(x, y, 4, 4) + 0.02 * bruit(x, y, 5)
            k -= 0.34 * (1 - lisse(0, 13, bord))                     # les bords brunis
            k += 0.05 * (1 - y / H) - 0.04 * (x / W)                  # la lumière en haut à gauche
            if doux(x, y, 9, 14) > 0.55:                              # quelques taches
                k -= 0.08 * lisse(0.55, 0.75, doux(x, y, 9, 14))
            t.put(x, y, ton(PARCH[(x // 5 + y // 7) % 2], k))
    # (l'ombre sous le rouleau du haut, la lumière sur celui du bas)
    for y in range(y0, y0 + 5):
        for x in range(x0, x1 + 1):
            t.melange(x, y, (60, 36, 20), 0.30 * (1 - (y - y0) / 5))
    # les deux rouleaux : un cylindre (clair en haut, sombre en bas), leurs bouts plus sombres
    for (ra, rb) in ((2, 13), (H - 14, H - 3)):
        for y in range(ra, rb + 1):
            v = (y - ra) / (rb - ra)
            k = 0.86 - 0.62 * v + 0.12 * math.sin(v * math.pi) - (0.12 if v < 0.12 else 0)
            for x in range(3, W - 3):
                e = min(x - 3, W - 4 - x)
                kk = k - 0.25 * (1 - lisse(0, 6, e)) + 0.025 * bruit(x, y, 11)
                if (x + 2) % 11 == 0:
                    kk -= 0.06                                        # les tours du papier
                t.put(x, y, ton(ROULEAU, kk))
    t.contour(ENCRE)
    # les cases : des creux doux et ronds, comme des taches d'ombre
    for (c, r) in cases():
        cx, cy = gx + c * PAS + 13, gy + r * PAS + 13
        for y in range(cy - 13, cy + 14):
            for x in range(cx - 13, cx + 14):
                dd = math.hypot(x - cx + 0.3, (y - cy + 0.3) * 1.04) + 0.6 * bruit(x, y, 21)
                f = 1 - lisse(8.5, 12.5, dd)
                if f > 0:
                    t.melange(x, y, (98, 62, 38), 0.30 * f)
                    if dd < 10.5 and y < cy - 4:                       # le creux : son haut dans l'ombre
                        t.melange(x, y, (70, 42, 26), 0.10 * f)
        if (r * COLS + c) == CHOISI:                                   # la case choisie : un cerne doré
            for a in range(0, 360, 4):
                x, y = cx + round(11.5 * math.cos(math.radians(a))), cy + round(11.5 * math.sin(math.radians(a)))
                t.put(x, y, ton(rampe([(150, 96, 30), (246, 206, 96)], 20), 0.5 + 0.5 * math.sin(math.radians(a + 135))))
    # le filet sous l'en-tête, à l'encre, un losange au milieu
    for x in range(18, W - 18):
        t.melange(x, 52, ENCRE, 0.55 - 0.25 * abs(x - W / 2) / (W / 2))
    for d in range(4):
        for x in range(W // 2 - d, W // 2 + d + 1):
            t.melange(x, 52 - 3 + d, ENCRE, 0.7)
            t.melange(x, 52 + 3 - d, ENCRE, 0.7)
    # l'onglet ouvert : une tache plus claire et un trait d'encre dessous
    tx = 22 + 0 * 25
    for y in range(17, 39):
        for x in range(tx - 1, tx + 22):
            t.melange(x, y, (246, 226, 182), 0.35 * (1 - lisse(7, 12, math.hypot(x - tx - 10, (y - 28) * 1.2))))
    for x in range(tx + 2, tx + 19):
        t.put(x, 38, ENCRE)
    # le bandeau de la fiche, en bas : un creux plus brun
    for y in range(170, 216):
        for x in range(14, W - 14):
            e = min(x - 14, W - 15 - x, y - 170, 215 - y)
            if e < 0:
                continue
            t.melange(x, y, (92, 58, 34), 0.22 * lisse(0, 3, e) + (0.18 if e == 0 else 0))
    return t, dict(onglets=(14, 18, 25), entete=(16, 39), grille=(gx, gy), fiche=(16, 174), coul=dict(
        texte='#3a2416', clair='#6b4a2c', qte='#3a2416', fond_qte='#f2dcae', bouton='#7a4e2a', bouton_texte='#f6e6c4',
        filtre='sepia(1) saturate(0.45) brightness(0.62) contrast(1.15)'))


# ---------------------------------------------------------------- B. la sacoche en cuir
CUIR = [rampe([(36, 18, 12), (78, 42, 24), (122, 70, 38), (160, 102, 58), (190, 134, 82)], 160),
        rampe([(38, 20, 16), (82, 44, 30), (128, 72, 44), (164, 104, 64), (194, 138, 88)], 160)]
RABAT = rampe([(30, 16, 10), (66, 36, 20), (104, 60, 32), (140, 88, 50), (172, 118, 72)], 160)
FIL = rampe([(150, 116, 70), (224, 192, 134), (246, 226, 180)], 30)
LAITON = rampe([(84, 52, 18), (158, 112, 36), (220, 176, 70), (250, 228, 150)], 60)


def arrondi(x, y, x0, y0, x1, y1, r):
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return math.hypot(x - cx, y - cy) <= r + 0.3


def cuir():
    t = Toile(W, H)
    x0, y0, x1, y1 = 4, 20, W - 5, H - 4
    gx, gy = 12, 66
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if not arrondi(x, y, x0, y0, x1, y1, 9):
                continue
            e = min(x - x0, x1 - x, y - y0, y1 - y)
            k = 0.56 + 0.07 * doux(x, y, 31, 7) + 0.035 * bruit(x, y, 32) + 0.02 * bruit(x // 2, y // 2, 33)
            k += 0.10 * (1 - lisse(0, 4, e)) * (1 if x - x0 < 4 or y - y0 < 4 else -1.6)   # le bord : clair en haut à gauche
            k += 0.06 * (1 - y / H) - 0.05 * x / W
            t.put(x, y, ton(CUIR[(x // 6 + y // 9) % 2], k))
    # la piqûre : un fil clair, deux points sur trois, à 4 px du bord
    def piqure(xa, ya, xb, yb, r, s=0):
        for y in range(ya, yb + 1):
            for x in range(xa, xb + 1):
                if arrondi(x, y, xa, ya, xb, yb, r) and not arrondi(x, y, xa + 1, ya + 1, xb - 1, yb - 1, max(0, r - 1)):
                    if (x + y + s) % 3 != 2:
                        t.put(x, y, ton(FIL, 0.75 - 0.4 * (x - xa) / (xb - xa) + 0.1 * bruit(x, y, 34)))
                        t.melange(x + 1, y + 1, (20, 10, 6), 0.45)
    piqure(x0 + 4, y0 + 30, x1 - 4, y1 - 4, 6)
    # le rabat : un cuir plus sombre, son bord bas en arc, sa piqûre, sa boucle de laiton
    for y in range(4, 50):
        for x in range(3, W - 3):
            u = (x - W / 2) / (W / 2 - 3)
            bas = 40 + 7 * (1 - u * u)
            if y > bas or not arrondi(x, y, 3, 4, W - 4, 60, 8):
                continue
            e = min(x - 3, W - 4 - x, y - 4, bas - y)
            k = 0.58 + 0.06 * doux(x, y, 41, 6) + 0.035 * bruit(x, y, 42)
            k += 0.12 * (1 - lisse(0, 3, e)) * (1 if y - 4 < 3 or x - 3 < 3 else -1.4)
            k += 0.05 * (1 - y / 50) - 0.04 * x / W
            t.put(x, y, ton(RABAT, k))
        if y < 46:
            pass
    for x in range(8, W - 8):                                           # la piqûre du rabat
        u = (x - W / 2) / (W / 2 - 3)
        yb = round(40 + 7 * (1 - u * u) - 3)
        if x % 3 != 2:
            t.put(x, yb, ton(FIL, 0.7 - 0.3 * x / W))
        if x % 3 != 0:
            t.put(x, 8, ton(FIL, 0.8 - 0.3 * x / W))
    for y in range(9, yb):
        pass
    for y in range(8, 44):
        for x in (7, W - 8):
            if y % 3 != 2 and y < 40 + 7 * (1 - ((x - W / 2) / (W / 2 - 3)) ** 2) - 3:
                t.put(x, y, ton(FIL, 0.7))
    # l'ombre du rabat sur le sac
    for x in range(4, W - 4):
        u = (x - W / 2) / (W / 2 - 3)
        yb = 40 + 7 * (1 - u * u)
        for d in range(1, 5):
            t.melange(x, round(yb) + d, (18, 8, 4), 0.45 * (1 - d / 5))
    # la boucle (le laiton) : un cadre et son ardillon, au milieu du bas du rabat
    bx, by = W // 2 - 8, 44
    for y in range(by, by + 13):
        for x in range(bx, bx + 17):
            cadre = x in (bx, bx + 1, bx + 15, bx + 16) or y in (by, by + 1, by + 11, by + 12)
            if cadre:
                k = 0.85 - 0.5 * ((x - bx) / 16) * 0.6 - 0.4 * (y - by) / 12 + 0.05 * bruit(x, y, 51)
                t.put(x, y, ton(LAITON, k))
            elif x in (bx + 8,):
                t.put(x, y, ton(LAITON, 0.7 - 0.3 * (y - by) / 12))
    t.contour((20, 10, 6))
    # les cases : des carrés arrondis enfoncés dans le cuir
    for (c, r) in cases():
        cx, cy = gx + c * PAS, gy + r * PAS
        for y in range(cy, cy + 24):
            for x in range(cx, cx + 24):
                if not arrondi(x, y, cx, cy, cx + 23, cy + 23, 4):
                    continue
                e = min(x - cx, cx + 23 - x, y - cy, cy + 23 - y)
                t.melange(x, y, (34, 18, 10), 0.32)
                if (x - cx < 2 or y - cy < 2) and e < 2:
                    t.melange(x, y, (14, 6, 4), 0.55)                  # l'arête d'ombre en haut à gauche
                elif (cx + 23 - x < 1 or cy + 23 - y < 1):
                    t.melange(x, y, (214, 168, 112), 0.45)              # la lèvre éclairée en bas à droite
        if (r * COLS + c) == CHOISI:
            for y in range(cy - 1, cy + 25):
                for x in range(cx - 1, cx + 25):
                    if arrondi(x, y, cx - 1, cy - 1, cx + 24, cy + 24, 5) and not arrondi(x, y, cx + 1, cy + 1, cx + 22, cy + 22, 3):
                        t.put(x, y, ton(LAITON, 0.9 - 0.5 * ((x - cx) + (y - cy)) / 48))
    # la fiche : un empiècement de daim plus clair, piqué
    for y in range(180, 226):
        for x in range(12, W - 12):
            if arrondi(x, y, 12, 180, W - 13, 225, 5):
                k = 0.70 + 0.04 * doux(x, y, 61, 5) + 0.03 * bruit(x, y, 62) - 0.10 * (y - 180) / 46
                t.put(x, y, ton(CUIR[1], k))
    piqure(14, 182, W - 15, 223, 4, 1)
    return t, dict(onglets=(14, 13, 25), entete=(14, 54), grille=(gx, gy), fiche=(18, 184), coul=dict(
        texte='#f8e8c8', clair='#d8b888', qte='#fff3dc', fond_qte='#1c0d06', bouton='#d6a84a',
        bouton_texte='#2a1608', filtre='grayscale(.35) brightness(.8) contrast(1.05)'))


# ---------------------------------------------------------------- C. le carnet lavande (les couleurs du jeu)
CREME = rampe([(170, 150, 150), (222, 206, 196), (246, 236, 216), (255, 250, 238)], 120)
LAV = rampe([(58, 42, 85), (110, 104, 180), (178, 191, 255), (226, 230, 255)], 120)
TERRE = (58, 42, 85)


def carnet():
    t = Toile(W, H)
    x0, y0, x1, y1 = 5, 24, W - 6, H - 13
    gx, gy = 12, 54
    # les onglets : des intercalaires qui dépassent en haut (l'ouvert, crème, se fond dans la page)
    for i in range(6):
        ox = 10 + i * 28
        ouvert = i == 0
        for y in range(6 if ouvert else 9, 26):
            for x in range(ox, ox + 26):
                if not arrondi(x, y, ox, 6 if ouvert else 9, ox + 25, 40, 5):
                    continue
                if ouvert:
                    k = 0.84 + 0.03 * bruit(x, y, 71) - 0.06 * (x - ox) / 25 - 0.02 * (y - 6) / 20
                    t.put(x, y, ton(CREME, k))
                else:
                    k = 0.60 + 0.12 * (1 - (y - 9) / 17) - 0.08 * (x - ox) / 25 + 0.02 * bruit(x, y, 72) - 0.04 * (i % 2)
                    t.put(x, y, ton(LAV, k))
    # la page : crème, son grain, ses bords
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if not arrondi(x, y, x0, y0, x1, y1, 6):
                continue
            e = min(x - x0, x1 - x, y - y0, y1 - y)
            k = 0.78 + 0.05 * doux(x, y, 73, 8) + 0.03 * doux(x, y, 77, 3) + 0.025 * bruit(x, y, 74) + 0.07 * (1 - y / H) - 0.05 * x / W
            k -= 0.16 * (1 - lisse(0, 6, e))
            if (y - y0) % 9 == 0 and 3 < e:                                      # les lignes du carnet, très pâles
                k -= 0.025
            t.put(x, y, ton(CREME, k))
    # l'ouvert : relié à la page (pas de trait entre eux)
    for y in range(20, 27):
        for x in range(11, 35):
            t.put(x, y, ton(CREME, 0.80 + 0.03 * bruit(x, y, 71)))
    # le filet lavande, à 4 px du bord
    for y in range(y0 + 4, y1 - 3):
        for x in range(x0 + 4, x1 - 3):
            if arrondi(x, y, x0 + 4, y0 + 4, x1 - 4, y1 - 4, 4) and not arrondi(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, 3):
                t.put(x, y, ton(LAV, 0.62 - 0.2 * (x + y) / (W + H)))
    t.contour(TERRE)
    # un ombré d'un pixel sous le contour, à droite et en bas (la page posée)
    # les cases : des carrés arrondis crème plus sombre, leur filet lavande
    for (c, r) in cases():
        cx, cy = gx + c * PAS, gy + r * PAS
        choisi = (r * COLS + c) == CHOISI
        for y in range(cy, cy + 24):
            for x in range(cx, cx + 24):
                if not arrondi(x, y, cx, cy, cx + 23, cy + 23, 5):
                    continue
                bord = not arrondi(x, y, cx + 1, cy + 1, cx + 22, cy + 22, 4)
                if bord:
                    t.put(x, y, ton(LAV, (0.35 if choisi else 0.62) - 0.15 * ((x - cx) + (y - cy)) / 48))
                else:
                    k = 0.72 - 0.12 * (1 - lisse(0, 5, min(x - cx, y - cy))) + 0.06 * (y - cy) / 24 + 0.025 * bruit(x, y, 75)
                    if choisi:
                        t.put(x, y, ton(LAV, 0.93 - 0.12 * (y - cy) / 24 - 0.06 * (1 - lisse(0, 4, min(x - cx, y - cy))) + 0.02 * bruit(x, y, 78)))
                    else:
                        t.put(x, y, ton(CREME, k))
    # la fiche : une étiquette lavande pâle
    for y in range(168, 215):
        for x in range(13, W - 13):
            if arrondi(x, y, 13, 168, W - 14, 214, 5):
                bord = not arrondi(x, y, 14, 169, W - 15, 213, 4)
                t.put(x, y, ton(LAV, 0.45 if bord else 0.94 - 0.10 * (y - 168) / 46 + 0.025 * bruit(x, y, 76) + 0.02 * doux(x, y, 79, 6)))
    return t, dict(onglets=(10, 8, 28), entete=(14, 33), grille=(gx, gy), fiche=(18, 172), coul=dict(
        texte='#2a2f5e', clair='#5c5a8c', qte='#2a2f5e', fond_qte='#fffaee', bouton='#b2bfff',
        bouton_texte='#2a2f5e', filtre='grayscale(.55) brightness(1.05) opacity(.75)'))


# ---------------------------------------------------------------- la page
def page(nom, titre, t, lieu, police):
    t.im.save(os.path.join(ICI, f'cadre_{nom}.png'))
    n = len({t.get(x, y)[:3] for x in range(W) for y in range(H) if t.get(x, y)[3]})
    S = 2
    PX, PY = (412 - W * S) // 2, 170
    c = lieu['coul']
    ox, oy, opas = lieu['onglets']
    gx, gy = lieu['grille']
    el = []
    for i, (ic, nomo) in enumerate(ONGLETS):
        x = PX + (ox + i * opas + (opas - 16) / 2 + (3 if nom == 'parchemin' else 0)) * S
        y = PY + (oy + (2 if nom == 'carnet' and i else 0)) * S + (4 if nom == 'parchemin' else 0)
        f = '' if i == 0 else f'filter:{c["filtre"]};'
        el.append(f'<img class="ic" src="{RACINE}/assets/icones/{ic}.png" style="left:{x}px;top:{y}px;{f}" title="{nomo}">')
    ex, ey = lieu['entete']
    el.append(f'<div class="entete" style="left:{PX + ex * S}px;top:{PY + ey * S}px;width:{(W - 2 * ex) * S}px;color:{c["texte"]}">'
              f'<span>Le sac · Tout</span><span class="cpt"><img src="{RACINE}/assets/icones/hd_sac_petit.png">15 / 24</span></div>')
    for k, (c_, r) in enumerate(cases()):
        if k >= len(OBJETS):
            break
        ic, q = OBJETS[k]
        x = PX + (gx + c_ * PAS + 12) * S - 16
        y = PY + (gy + r * PAS + 12) * S - 16
        el.append(f'<img class="ob" src="{RACINE}/assets/icones/{ic}.png" style="left:{x}px;top:{y}px">')
        if q > 1:
            o = c['fond_qte']
            ombre = ','.join(f'{dx}px {dy}px 0 {o}' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)))
            el.append(f'<span class="q" style="right:{412 - (x + 42)}px;top:{y + 25}px;color:{c["qte"]};text-shadow:{ombre}">{q}</span>')
    fx, fy = lieu['fiche']
    el.append(f'<div class="fiche" style="left:{PX + fx * S}px;top:{PY + fy * S}px;width:{(W - 2 * fx) * S}px;color:{c["texte"]}">'
              f'<img src="{RACINE}/assets/icones/hd_pain.png"><div class="fi"><b>Pain</b> <span style="color:{c["clair"]}">×3</span>'
              f'<br><small style="color:{c["clair"]}">+30 énergie</small></div>'
              f'<div class="bts">' + ''.join(
                  f'<span class="bt" style="background:{c["bouton"]};color:{c["bouton_texte"]}">{b}</span>' for b in ('Manger', '📌', 'Poser')) +
              '</div></div>')
    html = f'''<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: 'Ferme Dialogue'; src: url('{police}') format('woff'); }}
html,body {{ margin:0; width:412px; height:860px; overflow:hidden; font-family:'Ferme Dialogue'; }}
.fond {{ position:absolute; inset:0; background:url('{ICI}/fond.png'); }}
.cadre {{ position:absolute; left:{PX}px; top:{PY}px; width:{W * S}px; height:{H * S}px; image-rendering:pixelated;
  filter: drop-shadow(0 6px 0 rgba(0,0,0,.25)); }}
img.ic, img.ob {{ position:absolute; width:32px; height:32px; image-rendering:pixelated; }}
img.ob {{ filter: drop-shadow(1px 2px 0 rgba(30,15,5,.35)); }}
.q {{ position:absolute; font-size:15px; line-height:13px; text-align:right; }}
.entete {{ position:absolute; display:flex; justify-content:space-between; align-items:center; font-size:17px; }}
.entete .cpt img {{ width:16px; height:16px; image-rendering:pixelated; vertical-align:-2px; margin-right:3px; }}
.fiche {{ position:absolute; display:flex; align-items:center; gap:8px; font-size:16px; line-height:16px; }}
.fiche > img {{ width:32px; height:32px; image-rendering:pixelated; flex:none; }}
.fi {{ flex:1; }} .fi small {{ font-size:13px; }}
.bts {{ display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end; width:118px; }}
.bt {{ padding:3px 7px 4px; border-radius:6px; font-size:14px; box-shadow: inset 0 -2px 0 rgba(0,0,0,.25), 0 0 0 2px rgba(0,0,0,.35); }}
.croix {{ position:absolute; left:{PX + W * S - 34}px; top:{PY - 44}px; width:30px; height:30px; border-radius:50%;
  background:#3a2a55; color:#fff; display:grid; place-items:center; font-size:18px; box-shadow:0 0 0 2px #fff6; }}
.titre {{ position:absolute; left:0; right:0; top:{PY + H * S + 14}px; text-align:center; color:#fff; font-size:22px;
  text-shadow: 0 2px 0 #000a; }}
.titre small {{ display:block; font-size:15px; opacity:.85; }}
</style><div class="fond"></div><img class="cadre" src="{ICI}/cadre_{nom}.png">{''.join(el)}
<div class="croix">✕</div><div class="titre">{titre}<small>{n} couleurs dans le cadre</small></div>'''
    open(os.path.join(ICI, f'maquette_{nom}.html'), 'w').write(html)
    return n


def fond():
    im = Image.open(os.path.join(ICI, 'fond_brut.png')).convert('RGB').crop((0, 0, 412, 860))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    im = ImageEnhance.Brightness(im).enhance(0.55)
    im.save(os.path.join(ICI, 'fond.png'))


if __name__ == '__main__':
    fond()
    police = f'{RACINE}/assets/police_dialogue.woff'
    for nom, titre, f in (('parchemin', 'A · Le parchemin roulé', parchemin), ('cuir', 'B · La sacoche en cuir', cuir),
                          ('carnet', 'C · Le carnet lavande', carnet)):
        t, lieu = f()
        print(nom, page(nom, titre, t, lieu, police), 'couleurs')
