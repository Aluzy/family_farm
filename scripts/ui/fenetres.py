#!/usr/bin/env python3
# Les cadres des fenêtres des blocs (css/jeu.css « les fenêtres des blocs ») : chacune reprend la matière de son bloc,
# comme la sacoche de cuir pour le sac (scripts/ui/sacoche.py). Un cadre en pixel art, doublé à l'écran (1 pixel d'art
# = 2 px), en morceaux qui s'empilent à la hauteur de la fenêtre :
#   - <bloc>_haut.png : le haut (le titre et ✕ s'y posent) ;
#   - <bloc>_corps.png : une bande qui se répète vers le bas sans couture (tout son grain est périodique) ;
#   - <bloc>_bas.png : le bas (ce qui dépasse en dessous y est dessiné : l'étau, la vanne).
# Le corps est calé sur le bas (css : background-position en bas) : le bas reprend le motif du corps là où il
# s'arrête ; le haut s'arrête sur une ligne franche (le pied d'une paroi, un joint, le bord d'une planche), où le
# motif du corps peut reprendre à n'importe quel endroit sans que cela se voie. La case choisie : le cadre de laiton de
# la sacoche (sacoche_case_choisie.png).
# Le coffre (C1, « le coffre ouvert ») : le dessous du couvercle levé, en chêne, ses pentures de fer et son moraillon ;
#   dedans, le fond de noyer vu d'en haut entre le dessus des parois ; les cases sont des casiers (coffre_case.png) ;
#   une planche de séparation porte le titre du sac (coffre_rebord.png) ; la case choisie et ses boutons sur une plaque
#   de laiton (coffre_plaque.png, une bordure en 9 morceaux) ; en bas, le rebord avant et sa face, ses cornières, sa
#   serrure.
# L'établi (E1, « le plateau d'établi ») : un plateau de chêne vu d'en haut, des lattes collées ; les cases taillées
#   dans le plateau (etabli_case.png) ; la recette choisie sur une feuille clouée (etabli_feuille.png) ; en bas,
#   l'épaisseur du plateau et l'étau, à gauche, qui pend dessous.
# La station d'arrosage (S1, « le réservoir de cuivre ») : des plaques de cuivre rivetées, le nom sur une plaque de
#   laiton ; la jauge dans une verrière (station_verriere.png, le cadre de laiton en 9 morceaux ; station_verre.png, le
#   tube vide ; station_engrais.png, l'engrais irisé) ; un joint riveté entre les parties (station_joint.png) ; en bas,
#   le tuyau et sa vanne.
# Les maquettes d'avant (neuf propositions, trois par bloc) ne sont pas gardées : C1, E1 et S1 ont été choisies.
# Usage : python3 scripts/ui/fenetres.py
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
from nuances import bruit, rampe, ton  # noqa: E402

SORTIE = os.path.join(RACINE, 'assets', 'ui')
W = 172                    # la largeur, en pixels d'art (344 px à l'écran), celle de la sacoche
CASE = 24                  # une case (48 px à l'écran)
CONTOUR = (20, 10, 6)


class Toile:
    def __init__(self, w, h):
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()
        self.w, self.h = w, h

    def put(self, x, y, c, a=255):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = (*c[:3], a)

    def pris(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h and self.px[x, y][3] > 0

    def melange(self, x, y, c, k):
        if self.pris(x, y):
            r, g, b, a = self.px[x, y]
            k = max(0.0, min(1.0, k))
            self.px[x, y] = (round(r + (c[0] - r) * k), round(g + (c[1] - g) * k), round(b + (c[2] - b) * k), a)

    def assombrit(self, x, y, k, froid=(10, 12, 30)):
        """Assombrit vers un ton froid (les ombres tirent vers le froid)."""
        self.melange(x, y, froid, k)

    def contour(self, c=CONTOUR, cotes='hbgd'):
        """Le contour d'un pixel autour de ce qui est dessiné ; `cotes` : seulement vers le haut (h), le bas (b), la
        gauche (g), la droite (d) (un morceau qui se raccorde à un autre n'a pas de contour de ce côté)."""
        dirs = [(d, v) for d, v in (((0, -1), 'h'), ((0, 1), 'b'), ((-1, 0), 'g'), ((1, 0), 'd')) if v in cotes]
        ajout = set()
        for y in range(self.h):
            for x in range(self.w):
                if not self.px[x, y][3]:
                    continue
                for (dx, dy), _ in dirs:
                    q = (x + dx, y + dy)
                    if 0 <= q[0] < self.w and 0 <= q[1] < self.h and not self.px[q][3]:
                        ajout.add(q)
        for q in ajout:
            self.put(q[0], q[1], c)

    def save(self, nom):
        self.im.save(os.path.join(SORTIE, nom))
        return couleurs(self.im)


def couleurs(im):
    px = im.load()
    return len({px[x, y][:3] for x in range(im.width) for y in range(im.height) if px[x, y][3]})


def lisse(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def doux(x, y, s, pas=7, py=None):
    """Un bruit doux (de grandes taches) ; `py` : périodique en y, de py cases de `pas` px."""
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
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.5


# ---------------------------------------------------------------- les matières (plusieurs rampes proches par matière :
# chaque planche, chaque plaque tire la sienne ; les ombres glissent vers le froid, les lumières vers le chaud)
def famille(cles, n=160, k=4, d=10, s=0):
    out = []
    for i in range(k):
        dr, dg, db = (round(d * bruit(i, j, s)) for j in range(3))
        out.append(rampe([(max(0, r + dr), max(0, g + dg), max(0, b + db)) for r, g, b in cles], n))
    return out


CHENE = famille([(30, 18, 20), (78, 46, 28), (124, 80, 44), (168, 118, 66), (210, 164, 104)], s=1)
NOYER = famille([(20, 14, 18), (54, 34, 26), (92, 58, 38), (128, 88, 58), (162, 120, 82)], s=4)
FER = rampe([(12, 14, 24), (40, 42, 54), (72, 76, 90), (112, 118, 132), (166, 170, 180), (214, 212, 206)], 160)
CUIVRE = famille([(36, 16, 16), (96, 44, 24), (156, 82, 44), (204, 128, 76), (240, 184, 128), (254, 226, 184)],
                 s=5, k=3, d=8)
LAITON = rampe([(60, 40, 20), (146, 102, 34), (212, 170, 64), (248, 226, 146), (255, 248, 212)], 120)
PAPIER = rampe([(112, 92, 70), (192, 170, 128), (232, 214, 174), (250, 240, 214)], 100)
VERRE = rampe([(30, 56, 70), (78, 128, 138), (154, 202, 206), (228, 248, 246)], 100)
VERDEGRIS = (72, 150, 124)


# ---------------------------------------------------------------- des motifs
def planche_ton(R, k, u, v, larg, s, py=None):
    """Le ton d'un point d'une planche : sa base (par planche), le fil du bois, son biseau (le haut clair, le bas
    sombre). u : le long de la planche ; v : en travers (0 … larg-1)."""
    base = 0.52 + 0.06 * bruit(k, 0, s + 3)
    fil = 0.06 * math.sin(v * 1.25 + 2.4 * doux(u, k * 5, s + 1, 9)) + 0.05 * doux(u * 0.5, v + k * larg, s + 7, 5, py)
    g = base + fil + 0.025 * bruit(u, v + k * larg, s + 9)
    if v == 0:
        g += 0.15
    elif v == 1:
        g += 0.05
    elif v == larg - 1:
        g -= 0.28
    elif v == larg - 2:
        g -= 0.07
    return g


def plancher(t, x0, y0, x1, y1, R, larg, s, joints, py=None, oy=0, fond=None):
    """Des planches horizontales (chacune sa rampe, ses joints de bout décalés, un nœud parfois). `py` : la période en
    y du motif (un multiple de larg ; le motif est le même en y et en y + py) ; `oy` : le décalage du motif."""
    for y in range(y0, y1):
        for x in range(x0, x1):
            if fond and not fond(x, y):
                continue
            yy = y - y0 + oy
            if py:
                yy %= py
            k, v = yy // larg, yy % larg
            dec = (k * 37 + s * 11) % joints
            j, uu = (x - x0 + dec) // joints, (x - x0 + dec) % joints
            R1 = R[(k + j * 3 + s) % len(R)]
            g = planche_ton(R, k * 7 + j, x, v, larg, s, py=None) + 0.04 * bruit(k, j, s + 30)
            if uu == 0:
                g -= 0.28
            elif uu == 1:
                g += 0.08
            elif uu == joints - 1:
                g -= 0.10
            nx = (j * 23 + k * 41 + s * 7) % (joints - 10) + 5
            dd = (uu - nx) ** 2 / 5 + (v - larg // 2) ** 2
            if bruit(k, j, s + 21) > 0.3 and dd < 5:
                g -= 0.16 - dd * 0.025
            t.put(x, y, ton(R1, g))


def lattes_v(t, x0, x1, y0, y1, R, larg, s, py=None, eclaire=0.0):
    """Des lattes verticales sans joint (le dessus d'une paroi, un montant) ; `eclaire` : plus clair (le dessus)."""
    for y in range(y0, y1):
        for x in range(x0, x1):
            yy = y % py if py else y
            u = x - x0
            k, v = u // larg, u % larg
            g = 0.5 + eclaire + 0.06 * bruit(k, 0, s) + 0.05 * math.sin(v * 1.4 + 2 * doux(k * 9, yy, s + 2, 6, py and py // 6 or None))
            g += 0.025 * bruit(x, yy, s + 4)
            if v == 0:
                g += 0.10
            elif v == larg - 1:
                g -= 0.18
            t.put(x, y, ton(R[(k + s) % len(R)], g))


def rivet(t, cx, cy, R=FER, r=0):
    """Un rivet bombé : le haut gauche éclairé, un point de lumière, le bas droit dans l'ombre."""
    for dy in range(-r - 1, r + 2):
        for dx in range(-r - 1, r + 2):
            d = dx * dx + dy * dy
            if d <= (r + 1) ** 2 - (0 if r else 1):
                g = 0.58 - 0.16 * (dx + dy) / (r + 1)
                if d >= (r + 1) ** 2 - 2:
                    g = 0.16 if dx + dy >= 0 else 0.4
                t.put(cx + dx, cy + dy, ton(R, g))
    t.put(cx - (1 if r else 0), cy - (1 if r else 0), ton(R, 0.97))


def bande(t, x0, y0, x1, y1, R=FER, s=0, rouille=None, vertical=False):
    """Une bande de métal (le bord éclairé, le bord dans l'ombre, des taches de rouille)."""
    for y in range(y0, y1):
        for x in range(x0, x1):
            v = (x - x0) / max(1, x1 - x0 - 1) if vertical else (y - y0) / max(1, y1 - y0 - 1)
            g = 0.62 - 0.26 * v + 0.05 * doux(x, y, s, 5) + 0.03 * bruit(x, y, s)
            if (x == x0 if vertical else y == y0):
                g = 0.86
            elif (x == x1 - 1 if vertical else y == y1 - 1):
                g = 0.16
            t.put(x, y, ton(R, g))
            if rouille and doux(x, y, s + 50, 4) > 0.45:
                t.melange(x, y, rouille, 0.35)


def plaque(t, x0, y0, x1, y1, R=LAITON, s=0, vis=True, r=2):
    """Une plaque de métal bombée (un reflet sous le haut), ses vis aux coins."""
    for y in range(y0, y1):
        for x in range(x0, x1):
            if not arrondi(x, y, x0, y0, x1 - 1, y1 - 1, r):
                continue
            u, v = (x - x0) / (x1 - x0), (y - y0) / (y1 - y0)
            g = 0.64 - 0.22 * v - 0.08 * u + 0.12 * math.exp(-((v - 0.2) ** 2) * 50) + 0.03 * doux(x, y, s, 6)
            g += 0.015 * bruit(x, y, s)
            if not arrondi(x, y, x0 + 1, y0 + 1, x1 - 2, y1 - 2, r):
                g = 0.2 if (y >= y1 - 2 or x >= x1 - 2) else 0.9
            t.put(x, y, ton(R, g))
    if vis:
        for cx, cy in ((x0 + 3, y0 + 3), (x1 - 4, y0 + 3), (x0 + 3, y1 - 4), (x1 - 4, y1 - 4)):
            rivet(t, cx, cy, R, 0)


def creux(t, x0, y0, w, h, R, fond=0.3, prof=3, s=0):
    """Une case enfoncée vue d'en haut : son fond (plus clair vers l'avant), la paroi du haut dans l'ombre (on la voit
    d'en haut), la paroi gauche éclairée, la droite sombre, la lèvre du bas qui accroche la lumière."""
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            u, v = x - x0, y - y0
            if u in (0, w - 1) and v in (0, h - 1):
                continue
            g = fond + 0.12 * v / h + 0.03 * bruit(x, y, s) + 0.03 * doux(x, y, s + 4, 4)
            if v < prof:
                g = fond - 0.16 + 0.045 * v
            elif u < 2:
                g = fond + 0.07 - 0.03 * u
            elif u >= w - 2:
                g = fond - 0.10
            if v == h - 1:
                g = fond + 0.32
            elif v == h - 2 and 1 < u < w - 2:
                g -= 0.04
            if u == 0 or v == 0:
                g = 0.08
            t.put(x, y, ton(R, g))
            # l'occlusion dans les angles du fond
            if v >= prof and v < h - 1:
                k = max(0, 1 - min(u, w - 1 - u) / 4) * 0.18 + max(0, 1 - (v - prof) / 4) * 0.12
                t.assombrit(x, y, k)


# ---------------------------------------------------------------- le coffre ouvert (C1)
CO_P = 26                 # la période du corps : deux planches du fond (13)
CO_PAROI = 6              # le dessus des parois des côtés


def coffre_fond(t, y0, y1, oy):
    """Le fond du coffre (des planches de noyer vues d'en haut) entre le dessus des deux parois, périodique."""
    plancher(t, CO_PAROI, y0, W - CO_PAROI, y1, NOYER, larg=13, s=5, joints=74, py=CO_P, oy=oy)
    for y in range(y0, y1):
        for x in range(CO_PAROI, W - CO_PAROI):
            # l'occlusion le long des parois (plus forte à droite, loin de la lumière)
            e = min(x - CO_PAROI, (W - CO_PAROI - 1 - x) * 0.7)
            t.assombrit(x, y, max(0, 1 - e / 9) * 0.42)
    # le dessus des parois (des lattes de chêne, la gauche éclairée, la droite dans l'ombre)
    lattes_v(t, 0, CO_PAROI, y0, y1, CHENE, 3, 11, py=CO_P, eclaire=0.16)
    lattes_v(t, W - CO_PAROI, W, y0, y1, CHENE, 3, 12, py=CO_P, eclaire=0.0)


def coffre_haut():
    """Le dessous du couvercle levé (raccourci : des planches de chêne, deux pentures de fer, le moraillon), la paroi
    du fond dans l'ombre du couvercle, jusqu'à son pied (une ligne sombre : le corps s'y raccorde)."""
    H, L = 42, 32
    t = Toile(W, H)
    coffre_fond(t, L, H, 0)
    # la paroi du fond, sa face intérieure : sous le couvercle, dans son ombre
    for y in range(L, L + 8):
        for x in range(CO_PAROI, W - CO_PAROI):
            g = 0.30 + 0.04 * math.sin(x * 0.9 + 2 * doux(x, y, 3, 5)) + 0.02 * bruit(x, y, 6) + 0.012 * (y - L)
            if (x - CO_PAROI) % 11 == 0:
                g -= 0.1
            t.put(x, y, ton(CHENE[(x // 11) % 4], g))
            t.assombrit(x, y, 0.35 * (1 - (y - L) / 10))
    for x in range(CO_PAROI, W - CO_PAROI):     # le pied de la paroi : un angle sombre
        t.assombrit(x, L + 8, 0.45)
        t.assombrit(x, L + 9, 0.2)
    # le couvercle (son dessous), arrondi en haut
    plancher(t, 0, 0, W, L, CHENE, larg=8, s=8, joints=96, fond=lambda x, y: arrondi(x, y, 0, 0, W - 1, L + 6, 5))
    for y in range(L):                          # le bord gauche éclairé, le droit dans l'ombre
        t.melange(0, y, (255, 230, 180), 0.25)
        t.melange(1, y, (255, 230, 180), 0.12)
        t.assombrit(W - 1, y, 0.35)
        t.assombrit(W - 2, y, 0.18)
    for x in range(W):                          # la tranche du couvercle, en bas : éclairée
        t.melange(x, L - 2, (255, 226, 170), 0.2)
        t.assombrit(x, L - 1, 0.45)
    for x0 in (26, W - 38):                     # les pentures
        bande(t, x0, 0, x0 + 12, L - 1, FER, s=x0, rouille=(124, 62, 30), vertical=True)
        for y in (5, 13, 21):
            rivet(t, x0 + 5, y, FER, 0)
    # le moraillon, au milieu du bord du couvercle
    plaque(t, W // 2 - 8, L - 12, W // 2 + 8, L + 3, FER, s=4, vis=False)
    for y in range(L - 6, L + 2):
        t.put(W // 2, y, ton(FER, 0.06))
    rivet(t, W // 2, L - 9, FER, 0)
    for x in range(W // 2 - 8, W // 2 + 9):      # son ombre sur la paroi
        t.assombrit(x, L + 3, 0.4)
        t.assombrit(x, L + 4, 0.2)
    t.contour(cotes='hgd')
    return t.save('coffre_haut.png')


def coffre_corps():
    t = Toile(W, CO_P)
    coffre_fond(t, 0, CO_P, 0)
    return t.save('coffre_corps.png')


def coffre_bas():
    """Le rebord avant : le dessus de la paroi avant (raccourci), puis sa face, ses lattes de chêne, deux cornières de
    fer et la serrure."""
    H = 26
    t = Toile(W, H)
    coffre_fond(t, 0, 4, 0)
    for x in range(CO_PAROI, W - CO_PAROI):     # l'occlusion au pied de la paroi avant
        for y in range(4):
            t.assombrit(x, y, 0.12 + 0.12 * y)
    # le dessus de la paroi avant (4 rangées : la paroi a 6 px d'épaisseur, vue à 10/16)
    for y in range(4, 8):
        for x in range(W):
            g = 0.78 - 0.04 * (y - 4) + 0.04 * math.sin(x * 0.7 + 2 * doux(x, y, 9, 6)) + 0.02 * bruit(x, y, 2)
            t.put(x, y, ton(CHENE[(x // 40) % 4], g))
    # la face avant (des lattes verticales, plus sombres vers le bas)
    for y in range(8, H - 1):
        for x in range(W):
            k, v = x // 12, x % 12
            g = 0.5 + 0.06 * bruit(k, 5, 3) + 0.05 * math.sin(v * 1.3 + 2 * doux(k * 9, y, 4, 5)) - 0.012 * (y - 8)
            g += 0.025 * bruit(x, y, 8)
            if v == 0:
                g += 0.1
            elif v == 11:
                g -= 0.24
            if y == 8:
                g -= 0.18
            t.put(x, y, ton(CHENE[(k + 2) % 4], g))
    # les cornières
    for x0, sens in ((0, 1), (W - 14, -1)):
        for y in range(4, H - 1):
            for x in range(x0, x0 + 14):
                u = x - x0 if sens > 0 else x0 + 13 - x
                if u > 13 - max(0, y - 10) * 0.0 and u >= 6 and y > 13:
                    continue
                g = 0.6 - 0.02 * u - 0.012 * (y - 4) + 0.04 * doux(x, y, 7, 4)
                if y == 4 or (sens > 0 and u == 0):
                    g = 0.88
                if (u == 13 and y <= 13) or (u == 5 and y > 13) or y == H - 2:
                    g = 0.18
                t.put(x, y, ton(FER, g))
        rivet(t, x0 + (4 if sens > 0 else 9), 7, FER, 0)
        rivet(t, x0 + (9 if sens > 0 else 4), 10, FER, 0)
        rivet(t, x0 + (3 if sens > 0 else 10), H - 6, FER, 0)
    # la serrure : une plaque de fer, son entrée de clé
    plaque(t, W // 2 - 9, 6, W // 2 + 9, 21, FER, s=11, vis=False)
    for y in range(10, 17):
        for x in range(W // 2 - 1, W // 2 + 1):
            t.put(x, y, (14, 10, 12) if y < 13 or x == W // 2 - 1 else (30, 24, 26))
    for x in range(W // 2 - 2, W // 2 + 2):
        t.put(x, 10, (14, 10, 12))
        t.put(x, 11, (14, 10, 12))
    t.contour(cotes='bgd')
    return t.save('coffre_bas.png')


def coffre_rebord():
    """La planche de séparation (le titre du sac s'y pose) : posée sur les parois ; son ombre sur le fond, dessous, est
    un voile (le fond du corps se voit au travers)."""
    H = 15
    t = Toile(W, H)
    plancher(t, 0, 0, W, 11, CHENE, larg=11, s=14, joints=200)
    for x in range(W):
        t.melange(x, 0, (255, 230, 180), 0.3)
        t.assombrit(x, 10, 0.3)
    for x in range(CO_PAROI, W - CO_PAROI):
        for i, k in enumerate((0.5, 0.32, 0.16, 0.06)):
            t.put(x, 11 + i, (10, 12, 30), round(255 * k))
    for cx in (3, W - 4):
        rivet(t, cx, 5, FER, 0)
    return t.save('coffre_rebord.png')


def coffre_case():
    t = Toile(CASE, CASE)
    creux(t, 0, 0, CASE, CASE, NOYER[1], fond=0.24, s=3)
    return t.save('coffre_case.png')


def plaque_9(nom, R, n=32, s=0, vis=True):
    """Une plaque de métal à poser en bordure à 9 morceaux (border-image, tranche de 8) : les coins et les bords
    portent le relief, le milieu est uni (il se répète)."""
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            if not arrondi(x, y, 0, 0, n - 1, n - 1, 3):
                continue
            g = 0.6 + 0.02 * bruit(x, y, s)
            if x < 8:
                g += 0.05 * (1 - x / 8)
            if y < 8:
                g += 0.08 * (1 - y / 8)
            if y >= n - 8:
                g -= 0.12 * (y - n + 8) / 8
            if x >= n - 8:
                g -= 0.06 * (x - n + 8) / 8
            if not arrondi(x, y, 1, 1, n - 2, n - 2, 3):
                g = 0.2 if (y >= n - 2 or x >= n - 2) else 0.92
            elif not arrondi(x, y, 2, 2, n - 3, n - 3, 3):
                g += -0.1 if (y >= n - 3 or x >= n - 3) else 0.12
            t.put(x, y, ton(R, g))
    if vis:
        for cx, cy in ((4, 4), (n - 5, 4), (4, n - 5), (n - 5, n - 5)):
            rivet(t, cx, cy, R, 0)
    t.contour()
    return t.save(nom)


# ---------------------------------------------------------------- l'établi (E1)
ET_P = 28                 # la période du plateau : deux lattes de 14


def plateau(t, y0, y1, oy):
    plancher(t, 0, y0, W, y1, CHENE, larg=14, s=41, joints=124, py=ET_P, oy=oy)
    for y in range(y0, y1):
        yy = (y - y0 + oy) % ET_P
        for x in range(W):
            # l'usure du travail : des entailles, des taches sombres (périodiques en y)
            if bruit(x // 2, yy // 2, 61) > 0.93:
                t.assombrit(x, y, 0.22)
            elif doux(x, yy, 62, 7, ET_P // 7) > 0.62:
                t.assombrit(x, y, 0.1)
        t.melange(0, y, (255, 228, 176), 0.2)
        t.melange(1, y, (255, 228, 176), 0.08)
        t.assombrit(W - 1, y, 0.3)
        t.assombrit(W - 2, y, 0.12)


def etabli_haut():
    """Le bord arrière du plateau (son arête éclairée), le plateau."""
    H = 30
    t = Toile(W, H)
    plateau(t, 0, H, ET_P - H % ET_P)
    for x in range(W):
        if not arrondi(x, 0, 0, 0, W - 1, 20, 3):
            continue
        t.melange(x, 0, (255, 236, 196), 0.45)
        t.melange(x, 1, (255, 236, 196), 0.18)
    for y in range(3):                          # les coins arrondis
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 20, 3):
                t.put(x, y, (0, 0, 0), 0)
    t.contour(cotes='hgd')
    return t.save('etabli_haut.png')


def etabli_corps():
    t = Toile(W, ET_P)
    plateau(t, 0, ET_P, 0)
    return t.save('etabli_corps.png')


def etabli_bas():
    """L'épaisseur du plateau (son arête avant éclairée, sa face dans l'ombre), et l'étau, à gauche, devant la face :
    sa mâchoire de bois, sa vis et sa barre."""
    H = 30
    t = Toile(W, H)
    plateau(t, 0, 3, 0)
    for x in range(W):
        t.melange(x, 2, (255, 236, 196), 0.35)
    # la face avant du plateau : 10 rangées (12 px d'épaisseur, vus à 14/16), le bois de bout plus sombre
    for y in range(3, 13):
        for x in range(W):
            g = 0.36 - 0.015 * (y - 3) + 0.04 * math.sin(x * 0.45 + 3 * doux(x, y, 5, 4)) + 0.02 * bruit(x, y, 9)
            if y == 3:
                g += 0.12
            t.put(x, y, ton(CHENE[(x // 30) % 4], g))
    # l'étau : la mâchoire de bois devant la face du plateau (son dessus, sa face, plus large que haute), la vis au
    # milieu (une rosace de fer) et la barre de serrage qui la traverse, ses deux boules
    x0, x1, yb = 14, 56, 22
    for y in range(1, yb):
        for x in range(x0, x1):
            if y < 4:
                g = 0.78 - 0.05 * y + 0.03 * bruit(x, y, 3)
            else:
                g = 0.5 - 0.014 * (y - 4) + 0.04 * math.sin(x * 0.8 + 2 * doux(x, y, 6, 4)) + 0.02 * bruit(x, y, 7)
                if x <= x0 + 1:
                    g += 0.1
                elif x >= x1 - 2:
                    g -= 0.2
                if y == yb - 1:
                    g -= 0.2
            t.put(x, y, ton(CHENE[3], g))
    for y in range(1, yb):                       # ses arêtes (elle avance devant la face du plateau)
        t.put(x0 - 1, y, CONTOUR)
        t.put(x1, y, CONTOUR)
    for x in range(x0 - 1, x1 + 1):
        t.put(x, 0, CONTOUR)
    cx, cy = (x0 + x1) // 2, 12
    for y in range(cy - 5, cy + 6):              # la rosace
        for x in range(cx - 5, cx + 6):
            d = (x - cx) ** 2 + (y - cy) ** 2
            if d <= 26:
                g = 0.66 - 0.05 * ((x - cx) + (y - cy)) + 0.02 * bruit(x, y, 5)
                if d >= 20:
                    g = 0.2 if x + y > cx + cy else 0.86
                t.put(x, y, ton(FER, g))
    for x in range(x0 - 8, x1 + 9):              # la barre (du fer, ronde : un reflet en haut)
        for y, g in ((cy - 1, 0.86), (cy, 0.58), (cy + 1, 0.3)):
            if abs(x - cx) > 3:
                t.put(x, y, ton(FER, g + 0.02 * bruit(x, y, 6)))
    for bx in (x0 - 10, x1 + 9):                 # ses boules
        for y in range(cy - 3, cy + 4):
            for x in range(bx - 2, bx + 3):
                d = (x - bx) ** 2 + (y - cy) ** 2
                if d <= 8:
                    t.put(x, y, ton(FER, 0.75 - 0.08 * ((x - bx) + (y - cy))))
    rivet(t, cx, cy, FER, 1)
    t.contour(cotes='bgd')
    return t.save('etabli_bas.png')


def etabli_case():
    t = Toile(CASE, CASE)
    creux(t, 0, 0, CASE, CASE, CHENE[2], fond=0.3, s=8)
    return t.save('etabli_case.png')


def etabli_feuille():
    """La feuille de la recette (bordure à 9 morceaux, tranche de 10) : un papier crème, ses bords un peu plus
    sombres, deux clous en haut ; son ombre sur le plateau, en bas et à droite."""
    n = 36
    t = Toile(n, n)
    for y in range(n - 2):
        for x in range(n - 2):
            g = 0.84 + 0.02 * bruit(x, y, 4)
            if y < 10:
                g += 0.03 * (1 - y / 10)
            if y >= n - 12:
                g -= 0.06 * (y - n + 12) / 10
            if x in (0, n - 3) or y in (0, n - 3):
                g -= 0.24
            elif x in (1, n - 4) or y in (1, n - 4):
                g -= 0.07
            t.put(x, y, ton(PAPIER, g))
    for i in range(2, n):                       # l'ombre portée (dans la tranche)
        for d, k in ((0, 0.42), (1, 0.2)):
            t.put(n - 2 + d, i, (24, 14, 10), round(255 * k))
            t.put(i, n - 2 + d, (24, 14, 10), round(255 * k))
    for cx in (4, n - 7):
        rivet(t, cx, 4, FER, 0)
    return t.save('etabli_feuille.png')


# ---------------------------------------------------------------- la station d'arrosage (S1)
ST_P = 20                 # la période du corps : les rivets des côtés tous les 10 px


def cuivre(t, x0, y0, x1, y1, R, s, py=None, oy=0, v=None, patine=0.62):
    """Une plaque de cuivre : un reflet large à gauche, plus sombre à droite, des taches de patine (périodiques)."""
    for y in range(y0, y1):
        yy = (y - y0 + oy) % py if py else y - y0
        for x in range(x0, x1):
            u = x / W
            g = 0.52 + 0.12 * math.exp(-((u - 0.22) ** 2) * 12) - 0.1 * u + 0.05 * doux(x, yy, s, 9, py and py // 10)
            g += 0.02 * bruit(x, yy, s + 1)
            if v is not None:
                g -= 0.16 * v(y)
            t.put(x, y, ton(R, g))
            p = doux(x, yy, s + 40, 5, py and py // 5) + 0.5 * doux(x, yy, s + 41, 10, py and py // 10)
            if p > patine:
                t.melange(x, y, VERDEGRIS, min(0.3, (p - patine) * 0.8))


def station_bords(t, y0, y1, oy):
    """Les bords de la station : le gauche éclairé, le droit dans l'ombre, une colonne de rivets de chaque côté."""
    for y in range(y0, y1):
        for x, k in ((0, 0.3), (1, 0.15)):
            t.melange(x, y, (255, 222, 176), k)
        for x, k in ((W - 1, 0.4), (W - 2, 0.2)):
            t.assombrit(x, y, k)
        if (y - y0 + oy) % 10 == 5:
            rivet(t, 4, y, CUIVRE[0], 0)
            rivet(t, W - 5, y, CUIVRE[0], 0)


def station_joint_ligne(t, y, R):
    """Le joint de deux plaques : la plaque du dessus déborde (son arête claire), son ombre dessous, des rivets."""
    for x in range(W):
        t.put(x, y, ton(R, 0.2))
        t.melange(x, y - 1, (255, 226, 180), 0.25)
        t.assombrit(x, y + 1, 0.3)
        t.assombrit(x, y + 2, 0.12)
    for x in range(9, W - 6, 11):
        rivet(t, x, y - 3, R, 0)


def station_haut():
    """La plaque du haut (arrondie, une rangée de rivets), la plaque de laiton du nom, à gauche, et le joint."""
    H = 39
    t = Toile(W, H)
    cuivre(t, 0, 0, W, 36, CUIVRE[0], 3)
    cuivre(t, 0, 36, W, H, CUIVRE[1], 4, py=ST_P)
    for y in range(6):
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 40, 6):
                t.put(x, y, (0, 0, 0), 0)
    for x in range(W):
        if arrondi(x, 0, 0, 0, W - 1, 40, 6):
            t.melange(x, 0, (255, 230, 190), 0.4)
    station_bords(t, 0, H, 0)
    for x in range(12, W - 10, 12):
        rivet(t, x, 4, CUIVRE[0], 0)
    plaque(t, 10, 9, 118, 31, LAITON, s=2)
    for x in range(12, 120):                    # l'ombre de la plaque
        t.assombrit(x, 31, 0.35)
        t.assombrit(x + 1, 32, 0.15)
    station_joint_ligne(t, 36, CUIVRE[0])
    t.contour(cotes='hgd')
    return t.save('station_haut.png')


def station_corps():
    t = Toile(W, ST_P)
    cuivre(t, 0, 0, W, ST_P, CUIVRE[1], 4, py=ST_P)
    station_bords(t, 0, ST_P, 6)
    return t.save('station_corps.png')


def station_bas():
    """La plaque du bas (sa patine plus forte vers le sol), une rangée de rivets, le tuyau et sa vanne de laiton qui
    dépassent dessous, à droite."""
    H = 34
    t = Toile(W, H)
    cuivre(t, 0, 0, W, 6, CUIVRE[1], 4, py=ST_P)
    cuivre(t, 0, 6, W, 24, CUIVRE[2], 9, v=lambda y: (y - 6) / 18)
    for y in range(6, 24):
        for x in range(W):
            if doux(x, y, 91, 4) > 0.2 + 0.5 * (24 - y) / 18:
                t.melange(x, y, VERDEGRIS, 0.35)
    for y in range(20, 24):
        for x in range(W):
            if not arrondi(x, y, 0, -20, W - 1, 23, 6):
                t.put(x, y, (0, 0, 0), 0)
    station_bords(t, 0, 24, 6)  # (le même pas de rivets que le corps, qui s'arrête juste au-dessus)
    station_joint_ligne(t, 6, CUIVRE[1])
    for x in range(12, W - 10, 12):
        rivet(t, x, 18, CUIVRE[2], 0)
    # le tuyau (il sort du bas, à droite) et la vanne
    tx = W - 42
    for y in range(20, H - 2):
        for x in range(tx, tx + 8):
            t.put(x, y, ton(CUIVRE[0], 0.66 - 0.06 * (x - tx) + (0.12 if x == tx else 0)))
    for x in range(tx - 2, tx + 10):            # la bague
        for y in (23, 24):
            t.put(x, y, ton(LAITON, 0.8 if y == 23 else 0.45))
    cx, cy = tx + 4, 28                          # le volant de la vanne (vu d'en haut : une ellipse)
    for y in range(cy - 4, cy + 5):
        for x in range(cx - 9, cx + 10):
            d = ((x - cx) / 9) ** 2 + ((y - cy) / 4) ** 2
            if 0.45 <= d <= 1.05 or (abs(x - cx) <= 1 and abs(y - cy) <= 4) or (abs(y - cy) <= 0 and abs(x - cx) <= 9):
                g = 0.74 - 0.08 * (y - cy) - 0.02 * (x - cx)
                t.put(x, y, ton(LAITON, g))
    rivet(t, cx, cy, LAITON, 0)
    t.contour(cotes='bgd')
    return t.save('station_bas.png')


def station_verriere():
    """Le cadre de laiton de la jauge (bordure à 9 morceaux, tranche de 6)."""
    n = 20
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            if not arrondi(x, y, 0, 0, n - 1, n - 1, 3):
                continue
            inner = 6 <= x < n - 6 and 6 <= y < n - 6
            if inner:
                continue
            g = 0.62 - 0.22 * y / n - 0.06 * x / n + 0.03 * bruit(x, y, 5)
            if not arrondi(x, y, 1, 1, n - 2, n - 2, 3):
                g = 0.18 if (y >= n - 2 or x >= n - 2) else 0.92
            if (x in (5, n - 6) and 5 <= y < n - 5) or (y in (5, n - 6) and 5 <= x < n - 5):
                g = 0.92 if (x == n - 6 or y == n - 6) else 0.16
            t.put(x, y, ton(LAITON, g))
    for cx, cy in ((3, 3), (n - 4, 3), (3, n - 4), (n - 4, n - 4)):
        rivet(t, cx, cy, LAITON, 0)
    t.contour()
    return t.save('station_verriere.png')


def station_tube(nom, plein):
    """Une tranche (16 × 8) du tube de verre couché : vide (le verre, son reflet) ou plein d'engrais irisé, qui se
    répète en largeur (les teintes tournent sur 16 px)."""
    w, h = 16, 8
    t = Toile(w, h)
    for y in range(h):
        v = y / (h - 1)
        for x in range(w):
            if plein:
                a = 2 * math.pi * (x / w + 0.12 * doux(x, y, 3, 4))
                c = (120 + 70 * math.sin(a), 160 + 60 * math.sin(a + 2.1), 110 + 70 * math.sin(a + 4.2))
                k = 0.74 + 0.4 * (1 - v)
                c = tuple(max(0, min(255, round(q * k))) for q in c)
                t.put(x, y, c)
            else:
                t.put(x, y, ton(VERRE, 0.34 + 0.22 * v + 0.02 * bruit(x, y, 2)))
            if 1 <= y <= 2:
                t.melange(x, y, (255, 255, 250), 0.5 if y == 1 else 0.25)
            if y == h - 1:
                t.assombrit(x, y, 0.35)
    return t.save(nom)


def station_joint():
    """Le joint riveté entre deux parties de la fenêtre (172 × 6)."""
    t = Toile(W, 6)
    cuivre(t, 0, 0, W, 6, CUIVRE[1], 4, py=ST_P)
    station_bords(t, 0, 6, 0)
    station_joint_ligne(t, 3, CUIVRE[1])
    return t.save('station_joint.png')


def main():
    os.makedirs(SORTIE, exist_ok=True)
    pieces = [
        ('coffre_haut', coffre_haut), ('coffre_corps', coffre_corps), ('coffre_bas', coffre_bas),
        ('coffre_rebord', coffre_rebord), ('coffre_case', coffre_case),
        ('coffre_plaque', lambda: plaque_9('coffre_plaque.png', LAITON, s=6)),
        ('etabli_haut', etabli_haut), ('etabli_corps', etabli_corps), ('etabli_bas', etabli_bas),
        ('etabli_case', etabli_case), ('etabli_feuille', etabli_feuille),
        ('station_haut', station_haut), ('station_corps', station_corps), ('station_bas', station_bas),
        ('station_verriere', station_verriere), ('station_verre', lambda: station_tube('station_verre.png', False)),
        ('station_engrais', lambda: station_tube('station_engrais.png', True)), ('station_joint', station_joint),
    ]
    for nom, f in pieces:
        print(f'{nom} : {f()} couleurs')


if __name__ == '__main__':
    main()
