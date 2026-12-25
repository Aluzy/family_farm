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
# Le réfrigérateur (F1, « le frigo ouvert ») : la porte d'émail blanc (le titre sur son haut), le dedans givré entre
#   ses parois (la gauche éclairée, la droite dans l'ombre), le boîtier de la lampe et sa lumière ; les cases sur des
#   clayettes de verre (frigo_case.png) ; « Ranger au frais » dans le bac à légumes (frigo_bac.png, 9 morceaux) ; en
#   bas, le sol du dedans, le rebord chromé et la grille d'aération.
# Le four (O1, « la gueule du four ») : un mur de pierres sèches, le dessus du mur et le linteau en haut ; la fournée
#   dans la gueule (four_gueule.png, une bordure haut/bas : l'arc de claveaux, la voûte, les jambages, les braises, la
#   sole) ; les plats dans des niches de briques (four_case.png) ; la recette sur une pelle à pain (four_pelle.png) ;
#   en bas, la tablette de l'âtre.
# La cuisinière (K1, « la cuisinière de fonte ») : le dessus vu d'en haut, ses deux feux à gauche (l'un allumé) ; la
#   façade de fonte et ses joncs chromés ; les cases dans la fonte (cuisine_case.png) ; la recette derrière la vitre du
#   four (cuisine_vitre.png) ; en bas, les manettes, la plinthe, les pieds.
# Le coffret d'échecs (E2, « le coffret ouvert », js/ui/echecs.js) : le haut du couvercle levé, sa plaque de laiton (le
#   titre) ; le velours du couvercle (echecs_velours.png, 9 morceaux) et ses alvéoles (echecs_alveole.png), où se
#   rangent les pièces prises ; la charnière et ses pentures (echecs_charniere.png) ; l'échiquier en marqueterie
#   d'érable et de wengé (echecs_cases.png : 6 + 6 cases), les pièces d'ivoire et d'ébène vues de haut à 45°
#   (echecs_pieces.png), les marques du jeu (echecs_marques.png) ; le corps d'acajou ; en bas, la face du coffret et
#   son fermoir.
# Les maquettes d'avant (trois propositions par bloc) ne sont pas gardées : C1, E1, S1, F1, O1 et K1 ont été choisies.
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


# ---------------------------------------------------------------- des aides pour les trois appareils de cuisine
EMAIL = rampe([(52, 60, 82), (140, 150, 168), (206, 212, 222), (236, 238, 242), (252, 252, 250)], 140)
GIVRE = rampe([(56, 84, 116), (140, 176, 202), (198, 222, 236), (230, 242, 250), (250, 254, 255)], 140)
GLACE = rampe([(56, 104, 140), (126, 186, 216), (196, 232, 246), (244, 252, 255)], 100)
CHROME = rampe([(26, 30, 44), (92, 100, 120), (168, 176, 192), (226, 232, 240), (255, 255, 255)], 140)
VERT_EAU = rampe([(34, 80, 74), (108, 168, 150), (180, 220, 204), (228, 246, 238)], 120)
PIERRE = famille([(26, 26, 36), (66, 64, 72), (106, 102, 102), (148, 142, 134), (192, 184, 172)], s=12, k=5, d=12)
BRIQUE = famille([(40, 14, 16), (96, 36, 28), (150, 62, 40), (192, 98, 62), (226, 144, 104)], s=13, k=5, d=14)
FONTE = rampe([(6, 6, 12), (26, 28, 38), (50, 54, 66), (84, 90, 104), (132, 138, 150)], 140)
FEU = rampe([(60, 10, 4), (170, 50, 10), (240, 120, 30), (255, 200, 90), (255, 244, 200)], 120)
LUEUR = (255, 140, 50)


def lueur(t, cx, cy, rx, ry, c, k):
    """La lumière d'une source (le feu, une lampe) qui teinte ce qui l'entoure."""
    for y in range(max(0, int(cy - ry)), min(t.h, int(cy + ry) + 1)):
        for x in range(max(0, int(cx - rx)), min(t.w, int(cx + rx) + 1)):
            d = math.hypot((x - cx) / rx, (y - cy) / ry)
            if d < 1:
                t.melange(x, y, c, k * (1 - d) ** 2)


def tuile(x, y, n=12):
    """Les coordonnées ramenées dans une tuile de n × n (le milieu d'une bordure à 9 morceaux qui se répète)."""
    return x % n, y % n


# ---------------------------------------------------------------- le réfrigérateur (F1, « le frigo ouvert »)
FR_P = 16                 # la période du dedans
FR_EM = 6                 # l'émail du bord de la porte (de chaque côté)
FR_IN = 9                 # le dedans commence là (6 d'émail, 3 de paroi) : 154 px au milieu, la largeur du contenu


def frigo_email(t, x, y, yy, g0=0.8):
    """L'émail blanc des bords : bombé (le bord gauche éclairé, le droit dans l'ombre) ; yy : y dans le motif."""
    u = x / W
    g = g0 - 0.06 * u + 0.012 * bruit(x, yy, 3)
    if x in (0, W - 1):
        g -= 0.1 if x == 0 else 0.3
    elif x == W - 2:
        g -= 0.14
    elif x in (1, 2):
        g += 0.08
    t.put(x, y, ton(EMAIL, g))


def frigo_dedans(t, y0, y1, oy):
    """Le dedans givré entre les deux parois (la gauche éclairée, la droite dans l'ombre), périodique."""
    for y in range(y0, y1):
        yy = (y - y0 + oy) % FR_P
        for x in range(W):
            if x < FR_EM or x >= W - FR_EM:
                frigo_email(t, x, y, yy)
            elif x < FR_IN:                       # la paroi gauche (on la voit de biais, éclairée)
                t.put(x, y, ton(GIVRE, 0.84 - 0.05 * (x - FR_EM) + 0.01 * bruit(x, yy, 2)))
            elif x >= W - FR_IN:                  # la paroi droite, dans l'ombre
                t.put(x, y, ton(GIVRE, 0.42 + 0.04 * (x - W + FR_IN) + 0.01 * bruit(x, yy, 2)))
            else:
                g = 0.66 + 0.02 * bruit(x, yy, 4) + 0.025 * doux(x, yy, 5, 8, 2) - 0.05 * x / W
                e = min(x - FR_IN, (W - FR_IN - 1 - x) * 0.6)
                g -= max(0, 1 - e / 7) * 0.16      # l'occlusion le long des parois
                t.put(x, y, ton(GIVRE, g))


def frigo_haut():
    """Le haut de la porte d'émail (le titre s'y pose), puis le plafond du dedans : le boîtier de la lampe, sa
    lumière, son bord (une ligne franche où le dedans reprend)."""
    H, L = 44, 32
    t = Toile(W, H)
    for y in range(L):
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 60, 9):
                continue
            g = 0.8 - 0.06 * x / W + 0.04 * (1 - y / L) + 0.012 * bruit(x, y, 3) + 0.02 * doux(x, y, 4, 14)
            if 0.06 < x / W < 0.2:
                g += 0.06 * math.sin((x / W - 0.06) / 0.14 * math.pi)   # le reflet de l'émail bombé
            if not arrondi(x, y, 1, 1, W - 2, 60, 9):
                g += 0.1 if (x < W // 2) else -0.25
            t.put(x, y, ton(EMAIL, g))
    for y in range(L - 3, L):                     # le bord intérieur de la porte : il plonge vers le dedans
        for x in range(FR_EM, W - FR_EM):
            t.put(x, y, ton(EMAIL, 0.62 - 0.1 * (y - L + 3)))
    frigo_dedans(t, L, H, 0)
    for y in range(L, L + 6):                     # le boîtier de la lampe (blanc), sa vitre allumée au milieu
        for x in range(FR_IN, W - FR_IN):
            g = 0.86 - 0.05 * (y - L) - 0.05 * x / W
            if abs(x - W // 2) < 22 and L + 2 <= y <= L + 3:
                t.put(x, y, (255, 252, 228) if y == L + 2 else (236, 240, 226))
                continue
            t.put(x, y, ton(EMAIL, g))
    for x in range(FR_IN, W - FR_IN):
        t.assombrit(x, L + 6, 0.35)
        t.assombrit(x, L + 7, 0.15)
    lueur(t, W // 2, L + 4, 70, 9, (255, 250, 220), 0.45)
    t.contour(cotes='hgd')
    return t.save('frigo_haut.png')


def frigo_corps():
    t = Toile(W, FR_P)
    frigo_dedans(t, 0, FR_P, 0)
    return t.save('frigo_corps.png')


def frigo_bas():
    """Le fond du dedans (plus clair vers l'avant), le rebord chromé, puis le bas de la porte et sa grille
    d'aération."""
    H = 30
    t = Toile(W, H)
    frigo_dedans(t, 0, 6, 0)
    for y in range(6):                            # le sol du dedans, vu d'en haut : plus clair vers l'avant
        for x in range(FR_IN, W - FR_IN):
            t.melange(x, y, (250, 254, 255), 0.08 * y)
    for y in range(6, 9):                         # (les bords d'émail continuent le long du rebord)
        for x in list(range(FR_EM)) + list(range(W - FR_EM, W)):
            frigo_email(t, x, y, y)
    for x in range(FR_EM, W - FR_EM):            # le rebord chromé (son dessus, sa face)
        t.put(x, 6, ton(CHROME, 0.94))
        t.put(x, 7, ton(CHROME, 0.62 - 0.1 * x / W))
        t.put(x, 8, ton(CHROME, 0.3))
    for y in range(9, H):
        for x in range(W):
            if not arrondi(x, y, 0, -30, W - 1, H - 1, 8):
                continue
            g = 0.78 - 0.06 * x / W - 0.1 * (y - 9) / (H - 9) + 0.012 * bruit(x, y, 3)
            if not arrondi(x, y, 1, -30, W - 2, H - 2, 8):
                g += 0.1 if (x < 4) else -0.3
            t.put(x, y, ton(EMAIL, g))
        for x in range(FR_EM, W - FR_EM):
            if y in (9, 10):
                t.assombrit(x, y, 0.3 if y == 9 else 0.12)
    for y in range(15, 23):                       # la grille d'aération (des fentes : leur fond sombre, la lèvre claire)
        for x in range(40, W - 40):
            k = (x - 40) % 4
            if k < 2 and 15 < y < 22:
                t.put(x, y, ton(CHROME, 0.18 + 0.03 * (y - 15) + (0.05 if k == 0 else 0)))
            elif y in (15, 22):
                t.put(x, y, ton(EMAIL, 0.55 if y == 15 else 0.92))
    t.contour(cotes='bgd')
    return t.save('frigo_bas.png')


def frigo_case():
    """Une case : un creux givré ; devant, le chant de la clayette de verre qui accroche la lumière."""
    t = Toile(CASE, CASE)
    creux(t, 0, 0, CASE, CASE, GIVRE, fond=0.5, s=4)
    for x in range(1, CASE - 1):
        t.put(x, CASE - 2, ton(GLACE, 0.98))
        t.put(x, CASE - 1, ton(GLACE, 0.55 - 0.15 * x / CASE))
    return t.save('frigo_case.png')


def frigo_bac():
    """Le bac à légumes (le tiroir « Ranger au frais ») : du plastique vert d'eau, bordure à 9 morceaux (tranche de
    10) ; le rebord vu d'en haut (sa lèvre claire), les parois intérieures (la gauche éclairée), un fond à côtes."""
    n, b = 32, 10
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            if not arrondi(x, y, 1, 1, n - 2, n - 2, 4):
                continue
            tx, ty = tuile(x, y)
            g = 0.56 + 0.04 * math.cos(2 * math.pi * tx / 6) + 0.015 * bruit(tx, ty, 6)   # le fond et ses côtes
            if y < 5:                             # le rebord (son dessus)
                g = 0.9 - 0.04 * (y - 1)
            elif y < b:                           # la paroi du fond, vue d'en haut : dans l'ombre du rebord
                g = 0.46 + 0.02 * (y - 4)
            elif y >= n - 3:                      # le rebord de devant, sa face
                g = 0.88 if y == n - 3 else 0.6 - 0.1 * (y - n + 2)
            if x < 3:
                g = 0.86 - 0.04 * x if y >= 4 else g
            elif x < 6 and 4 <= y < n - 3:
                g = 0.74 - 0.03 * (x - 3)          # la paroi gauche, éclairée
            elif x >= n - 3:
                g = 0.5 - 0.08 * (x - n + 3)
            elif x >= n - 6 and 4 <= y < n - 3:
                g = 0.44                          # la paroi droite, dans l'ombre
            t.put(x, y, ton(VERT_EAU, g))
            if 4 <= y < n - 3 and 3 <= x < n - 3:
                t.melange(x, y, (255, 255, 255), 0.06)   # la transparence du plastique
    t.contour()
    return t.save('frigo_bac.png')


# ---------------------------------------------------------------- le four (O1, « la gueule du four »)
FO_R = 9                  # une rangée de pierres
FO_P = 2 * FO_R           # la période du mur : deux rangées (les pierres décalées d'une rangée à l'autre)


def pierres(t, x0, y0, x1, y1, s, oy=0, py=FO_P, fond=None, lueur_y=None):
    """Un mur de pierres sèches, périodique en y : chaque pierre sa rampe, sa forme un peu ronde, son biseau (le haut
    et la gauche clairs, le bas et la droite sombres), le joint sombre entre elles."""
    for y in range(y0, y1):
        yy = (y - y0 + oy) % py
        rang, v = yy // FO_R, yy % FO_R
        dec = (rang * 9 + s) % 23
        k, x = 0, x0 - dec
        bords = []
        while x < x1 + 30:
            w = 14 + int((bruit(rang, k, s) + 1) * 5)
            bords.append((x, w, k))
            x += w
            k += 1
        for (xa, w, k) in bords:
            R = PIERRE[(rang * 3 + k * 2 + s) % len(PIERRE)]
            base = 0.5 + 0.1 * bruit(k, rang, s + 1)
            for xx in range(max(xa, x0), min(xa + w, x1)):
                if fond and not fond(xx, y):
                    continue
                u = xx - xa
                if not arrondi(u, v, 0, 0, w - 2, FO_R - 2, 2):
                    t.put(xx, y, ton(PIERRE[0], 0.16 + 0.05 * bruit(xx, yy, 3)))
                    continue
                g = base + 0.04 * doux(xx, yy, s + k, 3, py // 3) + 0.03 * bruit(xx, yy, s)
                if v <= 1 or u <= 1:
                    g += 0.13
                if v >= FO_R - 3 or u >= w - 3:
                    g -= 0.15
                t.put(xx, y, ton(R, g))


def four_bords(t, y0, y1):
    """Les bords du mur : le gauche éclairé, le droit dans l'ombre."""
    for y in range(y0, y1):
        for x, k in ((0, 0.25), (1, 0.1)):
            t.melange(x, y, (255, 226, 190), k)
        for x, k in ((W - 1, 0.45), (W - 2, 0.2)):
            t.assombrit(x, y, k)


def four_haut():
    """Le haut du four : le dessus du mur (une rangée de dalles vues d'en haut), le mur, le linteau (une longue
    pierre, son dessus clair, son ombre dessous : le mur reprend en dessous)."""
    H = 32
    t = Toile(W, H)
    pierres(t, 0, 0, W, H, 3)
    for y in range(6):                            # le dessus du mur : des dalles, vues d'en haut
        for x in range(W):
            j = (x + 5) // 21
            g = 0.66 + 0.05 * bruit(j, 0, 7) + 0.02 * bruit(x, y, 8) - 0.02 * y
            if (x + 5) % 21 == 0:
                g = 0.3
            t.put(x, y, ton(PIERRE[j % len(PIERRE)], g))
    for x in range(W):
        t.put(x, 6, ton(PIERRE[1], 0.3))
    for y in range(H - 6, H):                     # le linteau
        for x in range(W):
            g = 0.62 - 0.04 * (y - H + 6) + 0.03 * doux(x, y, 9, 6) + 0.02 * bruit(x, y, 9)
            if y == H - 6:
                g = 0.8
            elif y == H - 1:
                g = 0.28
            t.put(x, y, ton(PIERRE[2], g))
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 60, 5):
                t.put(x, y, (0, 0, 0), 0)
    four_bords(t, 0, H)
    t.contour(cotes='hgd')
    return t.save('four_haut.png')


def four_corps():
    t = Toile(W, FO_P)
    pierres(t, 0, 0, W, FO_P, 3)
    four_bords(t, 0, FO_P)
    return t.save('four_corps.png')


def four_bas():
    """Le bas : le mur reprend où le corps s'arrête, puis la tablette de pierre de l'âtre (son dessus vu d'en haut,
    sa face, l'ombre au pied)."""
    H = 28
    t = Toile(W, H)
    pierres(t, 0, 0, W, 12, 3)
    four_bords(t, 0, 12)
    for y in range(12, H):
        for x in range(W):
            if not arrondi(x, y, 0, -20, W - 1, H - 1, 5):
                continue
            j = (x + 3) // 29
            if y < 18:                            # le dessus de la tablette
                g = 0.7 + 0.03 * (y - 12) / 6 + 0.04 * bruit(j, 1, 5) + 0.02 * bruit(x, y, 5)
                if y == 12:
                    g = 0.86
            else:                                 # sa face
                g = 0.46 - 0.02 * (y - 18) + 0.03 * bruit(j, 1, 5) + 0.02 * bruit(x, y, 6)
                if y == 18:
                    g = 0.32
            if (x + 3) % 29 == 0:
                g -= 0.25
            g -= 0.08 * x / W
            t.put(x, y, ton(PIERRE[(j + 1) % len(PIERRE)], g))
    for x in range(W):
        t.assombrit(x, 11, 0.3)
    four_bords(t, 12, H)
    t.contour(cotes='bgd')
    return t.save('four_bas.png')


GU_W, GU_T, GU_M, GU_B = 154, 34, 8, 30     # la gueule : sa largeur (le contenu), l'arc, le milieu, la sole


def gueule_dedans(x, y_rel):
    """La voûte noircie, éclairée par le feu d'en bas (ne dépend que de x : le milieu se répète en hauteur)."""
    c = GU_W / 2
    return 0.1 + 0.06 * (1 - abs(x - c) / c) + 0.02 * bruit(x, y_rel % GU_M, 6)


def four_gueule():
    """La gueule du four, à poser en bordure (tranches haut 34, bas 22, côtés 0 : sa largeur est celle du contenu) :
    l'arc de claveaux et la voûte noircie (le haut), les jambages (le milieu, qui se répète), les braises au fond, la
    sole de briques vue d'en haut, plus claire vers l'avant, et son bord (le bas). La fournée cuit dedans."""
    H = GU_T + GU_M + GU_B
    t = Toile(GU_W, H)
    c, rx = GU_W / 2, GU_W / 2
    JB = 7                                         # l'épaisseur des jambages et de l'arc

    def haut_arc(x, r_x, top):
        dx = (x + 0.5 - c) / r_x
        return GU_T - (GU_T - top) * math.sqrt(max(0.0, 1 - dx * dx)) ** 0.45 if abs(dx) < 1 else None

    for y in range(H):
        for x in range(GU_W):
            if y < GU_T:
                ext = haut_arc(x, rx, 0)
                inn = haut_arc(x, rx - JB, JB)
                if ext is None or y < ext:
                    continue
                if inn is None or y < inn:      # un claveau de l'arc
                    a = math.degrees(math.atan2(GU_T - y, x + 0.5 - c))
                    joint = (a % 15) < 1.4
                    g = (0.2 if joint else 0.66 - 0.04 * ((x + y) % 3 == 0)) + 0.03 * bruit(x, y, 9) - 0.12 * x / GU_W
                    t.put(x, y, ton(PIERRE[int(a // 15) % len(PIERRE)], g))
                    continue
                t.put(x, y, ton(FONTE, gueule_dedans(x, y) - 0.05 * (1 - y / GU_T)))
            else:
                yr = y - GU_T
                if x < JB or x >= GU_W - JB:     # les jambages : des pierres dressées
                    k = (yr + (0 if x < JB else 4)) // 8 if y < GU_T + GU_M else 9 + (y - GU_T - GU_M) // 7
                    v = (yr + (0 if x < JB else 4)) % 8
                    g = 0.6 + 0.06 * bruit(k, x < JB, 4) + 0.02 * bruit(x, yr % GU_M, 9)
                    if v == 0 and y < GU_T + GU_M:
                        g = 0.22
                    g += 0.1 if x in (0, 1) else (-0.2 if x >= GU_W - 2 else 0)
                    if x == JB - 1 or x == GU_W - JB:
                        g -= 0.15
                    t.put(x, y, ton(PIERRE[k % len(PIERRE)], g))
                    continue
                if y < GU_T + GU_M:
                    t.put(x, y, ton(FONTE, gueule_dedans(x, yr)))
                    continue
                yb = y - GU_T - GU_M
                if yb < 16:                       # le fond, au ras de la sole : la lueur monte
                    t.put(x, y, ton(FONTE, gueule_dedans(x, yr) + 0.02 * yb))
                elif yb < GU_B - 3:               # la sole, vue d'en haut
                    v = yb - 16
                    r = v // 4
                    u = (x + (7 if r % 2 else 0)) % 14
                    g = 0.36 + 0.32 * v / (GU_B - 19) + 0.04 * bruit(x // 14, r, 5) + 0.02 * bruit(x, y, 5)
                    if u == 0 or v % 4 == 3:
                        g -= 0.18
                    t.put(x, y, ton(BRIQUE[(x // 14 + r) % len(BRIQUE)], g))
                else:                             # le bord de la sole, sa face
                    t.put(x, y, ton(PIERRE[2], 0.78 if yb == GU_B - 3 else 0.4 - 0.08 * (yb - GU_B + 2) + 0.02 * bruit(x, y, 2)))
    # les braises et de petites flammes au fond, des deux côtés (le milieu laisse la place à la fournée)
    yf = GU_T + GU_M + 14
    for i in range(150):
        x = JB + 3 + (i * 53) % (GU_W - 2 * JB - 6)
        if abs(x - c) < 42:
            continue
        y = yf - (i * 7) % 4
        r = 1 if i % 3 else 2
        for yy in range(y - r, y + r + 1):
            for xx in range(x - r, x + r + 1):
                d = math.hypot(xx - x, yy - y) / (r + 0.8)
                if d < 1 and t.pris(xx, yy):
                    t.put(xx, yy, ton(FEU, 0.5 + 0.45 * (1 - d) + 0.04 * bruit(i, 1, 2)))
    for fx in (c - 62, c - 52, c - 46, c + 47, c + 54, c + 63):
        h = 8 + int(2 * (bruit(int(fx), 3, 1) + 1))
        for y in range(yf - h, yf):
            w = (y - yf + h) / h * 2.6
            for x in range(round(fx - w), round(fx + w) + 1):
                if t.pris(x, y):
                    t.put(x, y, ton(FEU, 0.5 + 0.45 * (y - yf + h) / h))
    for fx in (c - 54, c + 55):
        lueur(t, fx, yf - 2, 44, 12, LUEUR, 0.55)
    lueur(t, c, GU_T + GU_M + 20, 90, 12, LUEUR, 0.3)
    return t.save('four_gueule.png')


def four_case():
    """Une case : une niche dans les briques réfractaires (son fond plus clair vers l'avant)."""
    t = Toile(CASE, CASE)
    creux(t, 0, 0, CASE, CASE, BRIQUE[1], fond=0.26, s=5)
    return t.save('four_case.png')


def four_pelle():
    """La pelle à pain (la recette choisie) : une palette de chêne, bordure à 9 morceaux (tranche de 12) ; le bord
    biseauté, le fil du bois (périodique sur 12 au milieu), un peu de farine."""
    n, b = 36, 12
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            if not arrondi(x, y, 1, 1, n - 2, n - 2, 8):
                continue
            tx, ty = tuile(x, y)
            g = 0.76 + 0.04 * math.sin(2 * math.pi * ty / 6 + 0.9 * math.sin(2 * math.pi * tx / 12)) + 0.02 * bruit(tx, ty, 4)
            if not arrondi(x, y, 2, 2, n - 3, n - 3, 8):
                g = 0.84 if (x < n // 2 and y < n // 2) else 0.24
            elif not arrondi(x, y, 3, 3, n - 4, n - 4, 8):
                g += 0.1 if (x < n // 2 and y < n // 2) else -0.12
            t.put(x, y, ton(CHENE[1], g))
            t.melange(x, y, (246, 240, 226), 0.18 + (0.2 if bruit(tx, ty, 11) > 0.6 else 0))   # le voile de farine
    t.contour()
    return t.save('four_pelle.png')


# ---------------------------------------------------------------- la cuisinière (K1, « la cuisinière de fonte »)
CU_P = 16


def fonte(t, x0, y0, x1, y1, oy=0, g0=0.4, py=CU_P):
    """La fonte émaillée noire : un reflet large à gauche, plus sombre à droite, un grain fin (périodique)."""
    for y in range(y0, y1):
        yy = (y - y0 + oy) % py
        for x in range(x0, x1):
            u = x / W
            g = g0 + 0.07 * math.exp(-((u - 0.2) ** 2) * 14) - 0.07 * u + 0.02 * doux(x, yy, 3, 8, py // 8)
            g += 0.015 * bruit(x, yy, 2)
            t.put(x, y, ton(FONTE, g))


def cuisine_bords(t, y0, y1):
    """Les bords : la tranche gauche éclairée, la droite dans l'ombre, un jonc chromé de chaque côté."""
    for y in range(y0, y1):
        for x, k in ((0, 0.3), (1, 0.12)):
            t.melange(x, y, (240, 236, 226), k)
        for x, k in ((W - 1, 0.5), (W - 2, 0.2)):
            t.assombrit(x, y, k)
        t.put(4, y, ton(CHROME, 0.86))
        t.put(5, y, ton(CHROME, 0.42))
        t.put(W - 6, y, ton(CHROME, 0.62))
        t.put(W - 5, y, ton(CHROME, 0.26))


def feu_anneaux(t, cx, cy, rx, ry, allume):
    """Un feu vu d'en haut : la grille de fonte (des anneaux), le chapeau au milieu ; allumé, les flammes bleues
    puis rouges entre les anneaux et la lueur autour."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            d = math.hypot((x - cx) / rx, (y - cy) / ry)
            if d > 1:
                continue
            anneau = int(d * 6) % 2 == 0
            g = 0.16 + (0.22 if anneau else 0.04) + 0.12 * (y < cy) * anneau - 0.08 * (x > cx) * anneau
            if d > 0.92:
                g = 0.5 if y < cy else 0.2       # la cuvette (sa lèvre)
            t.put(x, y, ton(FONTE, g))
            if allume and not anneau and 0.25 < d < 0.9:
                t.put(x, y, ton(FEU, 0.42 + 0.35 * (1 - d) + 0.05 * bruit(x, y, 3)))
            if d < 0.2:
                t.put(x, y, ton(FONTE, 0.44 - 0.2 * (y - cy) / ry))
    if allume:
        lueur(t, cx, cy, rx * 1.7, ry * 1.7, LUEUR, 0.32)


def cuisine_haut():
    """Le dessus de fonte, vu d'en haut : la barre de la crédence au fond, un grand feu allumé et un petit feu éteint, à
    gauche (le titre à leur droite) ; le jonc chromé du bord avant, puis la façade."""
    H, L = 44, 34
    t = Toile(W, H)
    fonte(t, 0, 0, W, L, g0=0.3, py=CU_P)
    for y in range(4):                            # la barre chromée du fond
        for x in range(W):
            t.put(x, y, ton(CHROME, 0.9 - 0.18 * y))
    for x in range(W):
        t.assombrit(x, 4, 0.4)
    feu_anneaux(t, 23, 19, 17, 11, True)
    feu_anneaux(t, 56, 21, 11, 8, False)
    for y in range(L, L + 3):                     # le jonc chromé du bord avant (son dessus, sa face)
        for x in range(W):
            t.put(x, y, ton(CHROME, (0.96, 0.66, 0.34)[y - L] - 0.1 * x / W))
    fonte(t, 0, L + 3, W, H)
    for x in range(W):
        t.assombrit(x, L + 3, 0.35)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 60, 5):
                t.put(x, y, (0, 0, 0), 0)
    cuisine_bords(t, L + 3, H)
    t.contour(cotes='hgd')
    return t.save('cuisine_haut.png')


def cuisine_corps():
    t = Toile(W, CU_P)
    fonte(t, 0, 0, W, CU_P)
    cuisine_bords(t, 0, CU_P)
    return t.save('cuisine_corps.png')


def cuisine_bas():
    """Le bas : un jonc chromé, la rangée des manettes (chromées, bombées, leur repère), la plinthe et les pieds."""
    H = 32
    t = Toile(W, H)
    fonte(t, 0, 0, W, 24)
    cuisine_bords(t, 0, 24)
    for y in range(4, 7):
        for x in range(W):
            t.put(x, y, ton(CHROME, (0.94, 0.64, 0.32)[y - 4] - 0.1 * x / W))
    for x in range(W):
        t.assombrit(x, 7, 0.35)
    for i in range(5):                            # les manettes
        cx, cy = 26 + i * 30, 14
        for y in range(cy - 6, cy + 7):
            for x in range(cx - 6, cx + 7):
                d = math.hypot(x - cx, (y - cy) * 1.15)
                if d > 6:
                    continue
                g = 0.78 - 0.07 * (x - cx + y - cy) + (0.15 if d < 2.5 and x <= cx and y <= cy else 0)
                if d > 5.2:
                    g = 0.34 if (x - cx + y - cy) > 0 else 0.9
                t.put(x, y, ton(CHROME, g))
        for k in range(1, 4):                     # le repère
            t.put(cx, cy - k, (40, 26, 26))
        for x in range(cx - 5, cx + 6):
            t.assombrit(x, cy + 7, 0.3)
    for y in range(24, H):                        # la plinthe, puis les pieds
        for x in range(W):
            pied = x < 16 or x >= W - 16
            if y >= 28 and not pied:
                continue
            g = 0.22 - 0.02 * (y - 24) - 0.05 * x / W + 0.01 * bruit(x, y, 4)
            if pied and y >= 28:
                g = 0.3 - 0.04 * (y - 28) - 0.1 * (x >= W - 16)
            t.put(x, y, ton(FONTE, g))
    for x in range(W):
        t.assombrit(x, 24, 0.3)
    t.contour(cotes='bgd')
    return t.save('cuisine_bas.png')


def cuisine_case():
    t = Toile(CASE, CASE)
    creux(t, 0, 0, CASE, CASE, FONTE, fond=0.3, s=6)
    return t.save('cuisine_case.png')


def cuisine_vitre():
    """La vitre du four (la recette choisie) : un cadre chromé et la vitre éclairée de jaune, bordure à 9 morceaux
    (tranche de 8) ; le milieu (12 × 12) se répète : un reflet en biais."""
    n = 28
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            if not arrondi(x, y, 1, 1, n - 2, n - 2, 4):
                continue
            e = min(x, y, n - 1 - x, n - 1 - y) - 1
            if e < 4:                             # le cadre chromé, bombé
                lit = (x < n - 1 - y) if x < y else (y < n - 1 - x)
                g = [0.3, 0.92, 0.74, 0.22][e] if lit else [0.2, 0.62, 0.48, 0.5][e]
                t.put(x, y, ton(CHROME, g))
                continue
            tx, ty = tuile(x - 8, y - 8)
            g = 0.8 - 0.06 * (y / n) + 0.02 * math.sin(2 * math.pi * (tx + ty) / 12) + 0.01 * bruit(tx, ty, 7)
            if e < 6:
                g -= 0.08 * (6 - e) / 2           # l'ombre du cadre sur la vitre
            t.put(x, y, ton(FEU, g))
    t.contour()
    return t.save('cuisine_vitre.png')


# ---------------------------------------------------------------- l'armoire (A1, « l'armoire ouverte »)
AR_P = 24                 # la période du corps (deux planches du fond, des montants des portes)
AR_PO = 9                 # les portes ouvertes, de chaque côté (leur face intérieure, vue de biais)
CHENE_CLAIR = famille([(44, 26, 24), (104, 64, 36), (156, 104, 58), (200, 150, 88), (236, 196, 136)], s=21)


def armoire_porte(t, y0, y1, oy, gauche):
    """La face intérieure d'une porte ouverte (vue de biais, 9 px) : son montant, la feuillure de son panneau ; la
    gauche dans la lumière, la droite dans l'ombre ; périodique (AR_P)."""
    x0 = 0 if gauche else W - AR_PO
    for y in range(y0, y1):
        yy = (y - y0 + oy) % AR_P
        for u in range(AR_PO):
            x = x0 + u
            v = u if gauche else AR_PO - 1 - u          # 0 : le chant de la porte, dehors
            g = (0.62 if gauche else 0.40) + 0.05 * math.sin(yy * 2 * math.pi / AR_P + v * 0.9)
            g += 0.04 * doux(v * 3, yy, 31 + gauche, 4, AR_P // 4) + 0.02 * bruit(x, yy, 33)
            if v == 0:
                g += 0.16 if gauche else 0.06               # le chant, éclairé
            elif v == 1:
                g -= 0.04
            elif v in (3, 4):                               # la feuillure du panneau
                g += -0.14 if v == 3 else 0.08
            elif v == AR_PO - 1:
                g -= 0.22                                   # la charnière, contre la caisse
            t.put(x, y, ton(CHENE_CLAIR[(v // 3 + (0 if gauche else 2)) % 4], g))
            if not gauche:
                t.assombrit(x, y, 0.12)


def armoire_fond(t, y0, y1, oy, haut=0):
    """Le dedans de l'armoire entre les portes : le fond de noyer en lattes verticales, plus sombre que la caisse ;
    l'occlusion contre les portes (plus forte à droite) ; `haut` : l'ombre sous la corniche, sur ses premières
    rangées."""
    lattes_v(t, AR_PO, W - AR_PO, y0, y1, NOYER, 11, 23, py=AR_P)
    for y in range(y0, y1):
        for x in range(AR_PO, W - AR_PO):
            e = min(x - AR_PO, (W - AR_PO - 1 - x) * 0.6)
            k = 0.22 + max(0, 1 - e / 12) * 0.34
            if haut:
                k += max(0, 1 - (y - y0) / haut) * 0.4
            t.assombrit(x, y, min(0.85, k))
    armoire_porte(t, y0, y1, oy, True)
    armoire_porte(t, y0, y1, oy, False)


def corniche(t, y0, h_dessus, h_face):
    """La corniche de chêne : son dessus raccourci, puis sa face moulurée (un listel clair, une gorge, un tore) ; au
    milieu, un fronton sculpté (une coquille) ; débordante de 1 px de chaque côté."""
    for y in range(y0, y0 + h_dessus):
        for x in range(W):
            v = (y - y0) / h_dessus
            g = 0.82 - 0.10 * v + 0.04 * math.sin(x * 0.55 + 2 * doux(x, y, 41, 7)) + 0.02 * bruit(x, y, 42)
            if y == y0:
                g = 0.94
            t.put(x, y, ton(CHENE[(x // 43) % 4], g))
    yf = y0 + h_dessus
    profil = [0.9, 0.78, 0.62, 0.3, 0.24, 0.3, 0.42, 0.58, 0.66, 0.6, 0.52, 0.46, 0.5, 0.62, 0.54, 0.34, 0.2]
    for i in range(h_face):
        g0 = profil[min(i, len(profil) - 1)]
        for x in range(W):
            g = g0 + 0.04 * math.sin(x * 0.4 + 3 * doux(x, i, 43, 8)) + 0.02 * bruit(x, i, 44)
            g += 0.06 * (1 - x / W) - 0.03                 # la lumière vient de la gauche
            t.put(x, yf + i, ton(CHENE[(x // 37 + i // 6) % 4], g))
    # le fronton : une coquille en éventail au milieu de la face
    cx, cy = W // 2, yf + h_face - 2
    for y in range(yf - 2, yf + h_face):
        for x in range(cx - 16, cx + 17):
            dx, dy = x - cx, cy - y
            r = math.hypot(dx * 0.62, dy)
            if dy < 0 or r > 10.5:
                continue
            a = math.atan2(dy, dx)
            cote = math.cos(a * 9)                         # les côtes de la coquille
            g = 0.5 + 0.22 * cote - 0.18 * (dx / 16) + 0.12 * (1 - r / 10.5)
            if r > 9.5:
                g = 0.26
            t.put(x, y, ton(CHENE_CLAIR[1], g))
    for x in range(W):                                 # l'ombre de la corniche sur la caisse
        t.assombrit(x, yf + h_face, 0.5)


def armoire_haut():
    """La corniche (le titre s'y pose), le linteau, puis le haut du dedans : la tringle de laiton et ses cintres, le
    haut des portes ouvertes ; l'ombre de la corniche."""
    H, Y = 50, 28
    t = Toile(W, H)
    armoire_fond(t, Y, H, (Y - H) % AR_P, haut=10)
    # le haut des portes : leur traverse
    for x in list(range(AR_PO)) + list(range(W - AR_PO, W)):
        for y in range(Y, Y + 3):
            t.melange(x, y, (255, 228, 176) if x < AR_PO else (20, 16, 30), 0.25 - 0.06 * (y - Y))
    corniche(t, 0, 6, 18)
    # le linteau (entre la corniche et le dedans), 4 rangées
    for y in range(24, Y):
        for x in range(W):
            g = 0.5 - 0.06 * (y - 24) + 0.03 * math.sin(x * 0.3 + 2 * doux(x, y, 45, 9)) + 0.02 * bruit(x, y, 46)
            t.put(x, y, ton(CHENE[(x // 51) % 4], g))
    for x in range(AR_PO, W - AR_PO):
        t.assombrit(x, Y, 0.55)
        t.assombrit(x, Y + 1, 0.3)
    # la tringle de laiton, d'une paroi à l'autre (ronde : un reflet, une ombre), et ses supports
    yt = Y + 6
    for x in range(AR_PO, W - AR_PO):
        t.put(x, yt, ton(LAITON, 0.92 - 0.1 * x / W))
        t.put(x, yt + 1, ton(LAITON, 0.55 - 0.08 * x / W))
        t.put(x, yt + 2, ton(LAITON, 0.24))
        t.assombrit(x, yt + 3, 0.35)
        t.assombrit(x, yt + 4, 0.15)
    for x0 in (AR_PO, W - AR_PO - 3):
        for y in range(yt - 2, yt + 4):
            for x in range(x0, x0 + 3):
                t.put(x, y, ton(LAITON, 0.7 - 0.15 * (x - x0) - 0.05 * (y - yt)))
    # des cintres de bois pendus à la tringle : le crochet, la barre en épaules
    for i, cx in enumerate((30, 52, 120, 141)):
        for y in range(yt - 3, yt + 1):                 # le crochet
            t.put(cx + (1 if y == yt - 3 else 0), y, ton(FER, 0.75 if y < yt - 1 else 0.4))
        t.put(cx - 1, yt - 2, ton(FER, 0.6))
        for k in range(-8, 9):                           # les épaules : deux pentes
            y = yt + 3 + abs(k) // 3
            g = 0.72 - 0.02 * k
            t.put(cx + k, y, ton(CHENE_CLAIR[i % 4], g))
            t.put(cx + k, y + 1, ton(CHENE_CLAIR[i % 4], g - 0.3))
            t.assombrit(cx + k, y + 2, 0.25)
    t.contour(cotes='hgd')
    return t.save('armoire_haut.png')


def armoire_corps():
    t = Toile(W, AR_P)
    armoire_fond(t, 0, AR_P, 0)
    return t.save('armoire_corps.png')


def armoire_bas():
    """Le bas du dedans : le plancher de l'armoire vu d'en haut, son rebord ; puis la façade : la traverse, le tiroir
    (ses deux boutons de laiton, son entrée de serrure), la plinthe moulurée et les pieds en boule."""
    H = 44
    t = Toile(W, H)
    armoire_fond(t, 0, 4, 0)
    # le plancher (une surface horizontale, raccourcie : 6 rangées, plus clair vers l'avant)
    for y in range(4, 10):
        for x in range(AR_PO, W - AR_PO):
            g = 0.36 + 0.05 * (y - 4) + 0.04 * math.sin(x * 0.25 + 2 * doux(x, y, 51, 9)) + 0.02 * bruit(x, y, 52)
            t.put(x, y, ton(NOYER[(x // 38) % 4], g))
            e = min(x - AR_PO, (W - AR_PO - 1 - x) * 0.6)
            t.assombrit(x, y, max(0, 1 - e / 10) * 0.3 + (0.3 if y == 4 else 0.12 if y == 5 else 0))
    for x in list(range(AR_PO)) + list(range(W - AR_PO, W)):   # le bas des portes
        for y in range(4, 10):
            g = (0.58 if x < AR_PO else 0.36) - 0.02 * (y - 4)
            t.put(x, y, ton(CHENE_CLAIR[2], g + 0.02 * bruit(x, y, 53)))
    # le rebord avant de la caisse : son dessus, puis la traverse
    for y in range(10, 14):
        for x in range(W):
            g = 0.84 - 0.06 * (y - 10) + 0.03 * math.sin(x * 0.5 + 2 * doux(x, y, 54, 6)) + 0.02 * bruit(x, y, 55)
            t.put(x, y, ton(CHENE[(x // 47) % 4], g))
    for y in range(14, 33):
        for x in range(W):
            g = 0.52 - 0.008 * (y - 14) + 0.04 * math.sin(x * 0.18 + 3 * doux(x, y, 56, 10)) + 0.02 * bruit(x, y, 57)
            g += 0.05 * (1 - x / W)
            t.put(x, y, ton(CHENE[(x // 29) % 4], g))
    for x in range(W):
        t.assombrit(x, 14, 0.4)
    # le tiroir : sa façade en léger relief (le bord haut et gauche clairs, le bas et la droite sombres)
    x0, x1, y0, y1 = 8, W - 8, 16, 31
    for y in range(y0, y1):
        for x in range(x0, x1):
            g = 0.6 + 0.04 * math.sin(x * 0.12 + 3 * doux(x, y, 58, 12)) + 0.02 * bruit(x, y, 59) - 0.004 * (y - y0)
            if y == y0 or x == x0:
                g = 0.86
            elif y == y1 - 1 or x == x1 - 1:
                g = 0.22
            elif y == y0 + 1 or x == x0 + 1:
                g += 0.08
            t.put(x, y, ton(CHENE_CLAIR[(x // 41) % 4], g))
    for cx in (40, W - 41):                         # les boutons de laiton, et leur ombre portée
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                d = dx * dx + dy * dy
                if d <= 10:
                    g = 0.6 - 0.1 * (dx + dy) / 3 + (0.3 if d <= 2 and dx + dy < 0 else 0)
                    if d > 7:
                        g = 0.25 if dx + dy >= 0 else 0.5
                    t.put(cx + dx, 23 + dy, ton(LAITON, g))
        t.put(cx - 1, 22, ton(LAITON, 1.0))
        for k in range(3):
            t.assombrit(cx + 2 + k, 27, 0.3)
            t.assombrit(cx + 3, 25 + k, 0.25)
    plaque(t, W // 2 - 5, 19, W // 2 + 5, 28, LAITON, s=60, vis=False, r=2)   # l'entrée de serrure
    for x, y in ((W // 2 - 1, 21), (W // 2, 21), (W // 2 - 1, 22), (W // 2, 22), (W // 2 - 1, 23), (W // 2 - 1, 24),
                 (W // 2 - 1, 25)):
        t.put(x, y, (24, 14, 10))
    t.put(W // 2, 23, (52, 34, 22))
    # la plinthe moulurée (elle déborde d'un pixel)
    profil = [0.86, 0.7, 0.5, 0.34, 0.46, 0.4, 0.2]
    for i, g0 in enumerate(profil):
        for x in range(W):
            t.put(x, 33 + i, ton(CHENE[(x // 33) % 4], g0 + 0.03 * bruit(x, i, 61) + 0.04 * (1 - x / W)))
    # les pieds en boule, sous la plinthe ; le sol entre eux est vide
    for cx in (12, W - 13):
        for y in range(40, H):
            for x in range(cx - 5, cx + 6):
                dx, dy = x - cx, y - 41
                if dx * dx / 30 + dy * dy / 9 <= 1:
                    g = 0.62 - 0.08 * dx / 5 - 0.1 * dy / 3
                    t.put(x, y, ton(CHENE[1], g + 0.02 * bruit(x, y, 62)))
    t.contour(cotes='bgd')
    return t.save('armoire_bas.png')


def armoire_miroir():
    """Le miroir (l'aperçu du personnage) : 154 × 74, un cadre de chêne mouluré de 5 px (biseau : le haut et la gauche
    clairs), le verre argenté qui reflète la pièce (plus clair en haut, deux reflets en biais), le bas du verre
    assombri où se tiennent les pieds."""
    w, h, b = 154, 74, 5
    t = Toile(w, h)
    for y in range(h):
        for x in range(w):
            if not arrondi(x, y, 0, 0, w - 1, h - 1, 3):
                continue
            e = min(x, y, w - 1 - x, h - 1 - y)
            if e < b:
                lit = (y == e and x < w - 1 - e) or (x == e and y < h - 1 - e)
                g = [0.32, 0.86, 0.64, 0.5, 0.2][e] if lit else [0.22, 0.5, 0.4, 0.32, 0.6][e]
                g += 0.03 * math.sin((x + y) * 0.3 + 3 * doux(x, y, 71, 6)) + 0.02 * bruit(x, y, 72)
                t.put(x, y, ton(CHENE[(x // 31 + y // 17) % 4], g))
                continue
            u, v = (x - b) / (w - 2 * b), (y - b) / (h - 2 * b)
            g = 0.62 - 0.22 * v - 0.05 * u + 0.02 * doux(x, y, 73, 9)
            d = (x + y * 1.4) % 90                      # deux reflets en biais
            if 18 <= d < 24:
                g += 0.08 * math.sin((d - 18) / 6 * math.pi)
            if 30 <= d < 33:
                g += 0.05
            if v > 0.86:
                g -= 0.1 * (v - 0.86) / 0.14              # le bas du verre, plus sombre (le sol de la pièce)
            t.put(x, y, ton(VERRE, g))
            # l'ombre du cadre sur le verre, en haut et à gauche
            if e < b + 3:
                t.assombrit(x, y, 0.16 * (b + 3 - e) / 3)
    t.contour()
    return t.save('armoire_miroir.png')


def armoire_etagere():
    """Une étagère (sous chaque choix de la tenue) : 154 × 7, son dessus raccourci (3 rangées, la gauche plus claire),
    son chant (2 rangées), son ombre sur le fond (un voile)."""
    w = 154
    t = Toile(w, 7)
    for y in range(5):
        for x in range(w):
            g = [0.8, 0.74, 0.68, 0.5, 0.3][y] + 0.03 * math.sin(x * 0.3 + 2 * doux(x, y, 81, 8)) + 0.02 * bruit(x, y, 82)
            g += 0.06 * (1 - x / w)
            t.put(x, y, ton(CHENE_CLAIR[(x // 39) % 4], g))
    for x in range(w):
        t.put(x, 5, (10, 12, 30), 110)
        t.put(x, 6, (10, 12, 30), 45)
    return t.save('armoire_etagere.png')


# ---------------------------------------------------------------- le coffret d'échecs (E2, « le coffret ouvert »)
EC_P = 16                 # la période du corps (le fil de l'acajou)
ACAJOU = famille([(24, 8, 10), (70, 22, 18), (118, 44, 28), (162, 76, 46), (200, 118, 78)], k=5, d=8, s=33)
VELOURS = rampe([(20, 6, 14), (70, 14, 30), (124, 30, 48), (176, 64, 76), (220, 120, 120)], 140)
ERABLE = famille([(70, 44, 26), (168, 124, 72), (222, 184, 124), (246, 222, 172), (255, 244, 214)], k=6, d=9, s=31)
WENGE = famille([(14, 8, 10), (46, 26, 20), (86, 50, 32), (124, 78, 48), (160, 110, 70)], k=6, d=9, s=32)
IVOIRE = rampe([(70, 60, 64), (150, 136, 124), (214, 200, 176), (242, 232, 210), (255, 252, 240)], 140)
EBENE = rampe([(4, 4, 12), (24, 22, 34), (56, 48, 58), (100, 90, 96), (172, 162, 160)], 140)
EC_CASE = 17              # une case de l'échiquier (34 px à l'écran)
# les pièces, dans l'ordre de js/ui/echecs.js (K D T F C P : roi, dame, tour, fou, cavalier, pion)
PIECES = {
    'K': ['.....#.....', '....###....', '.....#.....', '...#####...', '...#####...', '....###....', '....###....',
          '....###....', '...#####...', '..#######..', '..#######..', '.#########.', '.#########.'],
    'D': ['..#..#..#..', '..#.###.#..', '..#######..', '...#####...', '....###....', '....###....', '....###....',
          '...#####...', '..#######..', '..#######..', '.#########.', '.#########.'],
    'T': ['..#.#.#.#..', '..#######..', '..#######..', '...#####...', '...#####...', '...#####...', '...#####...',
          '..#######..', '..#######..', '.#########.', '.#########.'],
    'F': ['.....#.....', '....###....', '...##.##...', '...#####...', '...#####...', '....###....', '....###....',
          '....###....', '...#####...', '..#######..', '.#########.', '.#########.'],
    'C': ['....##.....', '...####....', '..######...', '.#######...', '.##..####..', '.....####..', '....#####..',
          '....#####..', '...######..', '..#######..', '.#########.', '.#########.'],
    'P': ['....###....', '...#####...', '...#####...', '....###....', '....###....', '...#####...', '..#######..',
          '.#########.', '.#########.'],
}


def acajou_ton(x, y, s=0):
    """Le ton de l'acajou d'un point (le fil ondulé, périodique en y)."""
    yy = y % EC_P
    g = 0.56 + 0.06 * math.sin(x * 0.35 + 3 * doux(x, yy, s + 84, 8, 2)) + 0.02 * bruit(x, yy, s + 85)
    if x < 2:
        g += 0.12
    if x >= W - 2:
        g -= 0.25
    return ton(ACAJOU[(x // 36) % 5], g)


def echecs_haut():
    """Le haut du couvercle levé : son cadre d'acajou (arrondi), la plaque de laiton du titre, le bord du velours."""
    H = 32
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if arrondi(x, y, 0, 0, W - 1, 60, 7):
                t.put(x, y, acajou_ton(x, y, 1))
    plaque(t, 8, 6, 104, 26, LAITON, s=4)        # (à gauche : les boutons de la fenêtre se posent à droite)
    t.contour(cotes='hgd')
    return t.save('echecs_haut.png')


def echecs_corps():
    t = Toile(W, EC_P)
    for y in range(EC_P):
        for x in range(W):
            t.put(x, y, acajou_ton(x, y, 2))
    t.contour(cotes='gd')
    return t.save('echecs_corps.png')


def echecs_bas():
    """La face avant du coffret (on la voit de biais : plus sombre), son arête éclairée, le fermoir de laiton."""
    H = 22
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, -20, W - 1, H - 1, 6):
                continue
            if y < 3:
                t.put(x, y, acajou_ton(x, y, 2))
                continue
            g = 0.36 - 0.1 * (y - 3) / (H - 3) + 0.05 * math.sin(x * 0.25 + 3 * doux(x, y, 86, 7)) + 0.02 * bruit(x, y, 87)
            if y == 3:
                g = 0.66
            t.put(x, y, ton(ACAJOU[2], g))
    plaque(t, W // 2 - 9, 4, W // 2 + 9, 16, LAITON, s=9)
    t.contour(cotes='bgd')
    return t.save('echecs_bas.png')


def echecs_velours():
    """Le velours du couvercle (une bordure en 9 morceaux : le bord d'acajou qui l'entoure, dans l'ombre en haut)."""
    n = 24
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            e = min(x, y, n - 1 - x, n - 1 - y)
            if e < 2:
                g = 0.2 if (x < 2 or y < 2) else 0.62
                t.put(x, y, ton(ACAJOU[1], g))
                continue
            u, v = tuile(x, y, 8)
            g = 0.5 + 0.05 * doux(u, v, 82, 3, 3) + 0.03 * bruit(u, v, 83)
            g -= 0.14 * max(0, 1 - (e - 2) / 4)
            t.put(x, y, ton(VELOURS, g))
    return t.save('echecs_velours.png')


def echecs_alveole():
    """Une alvéole du velours vue d'en haut, à la taille d'une case (son fond plus clair vers l'avant, la paroi du
    haut dans l'ombre, la gauche éclairée, la droite sombre, la lèvre du bas qui accroche la lumière)."""
    w, h = EC_CASE, 18
    t = Toile(w, h)
    for y in range(h):
        for x in range(w):
            if arrondi(x, y, 0, 0, w - 1, h - 1, 6):
                g = 0.3 + 0.16 * y / h + (0.08 if x < 3 else -0.08 if x > w - 4 else 0) + 0.02 * bruit(x, y, 88)
                if y < 3:
                    g -= 0.1
                if not arrondi(x, y, 0, 0, w - 1, h - 2, 6):
                    g = 0.62
                t.put(x, y, ton(VELOURS, g))
    return t.save('echecs_alveole.png')


def echecs_charniere():
    """La charnière entre le couvercle et le coffret : la fente dans l'ombre, deux pentures de laiton rivetées."""
    H = 8
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            t.put(x, y, ton(ACAJOU[0], 0.18 + 0.05 * y) if 1 <= y < H - 1 else acajou_ton(x, y, 3))
    for cx in (30, W - 30):
        bande(t, cx - 12, 1, cx + 12, H - 1, LAITON, s=cx)
        rivet(t, cx - 7, H // 2, LAITON)
        rivet(t, cx + 7, H // 2, LAITON)
    return t.save('echecs_charniere.png')


def echecs_cases():
    """Les cases de l'échiquier, en marqueterie : six cases d'érable puis six de wengé, chacune sa rampe et son fil
    (le fil de l'érable en long, celui du wengé en travers), un biseau ; une rangée de 12 cases de 17 px."""
    c = EC_CASE
    t = Toile(12 * c, c)
    for k in range(12):
        clair = k < 6
        R = (ERABLE if clair else WENGE)[k % 6]
        for v in range(c):
            for u in range(c):
                x = k * c + u
                fil = 0.05 * math.sin((u if clair else v) * 0.9 + 3 * doux(x, v, 40 + k, 5))
                g = 0.55 + 0.06 * bruit(k, 0, 41) + fil + 0.02 * bruit(x, v, 42) - 0.08 * v / c
                if u == 0 or v == 0:
                    g += 0.07
                if u == c - 1 or v == c - 1:
                    g -= 0.09
                t.put(x, v, ton(R, g))
    return t.save('echecs_cases.png')


def piece(t, x0, ybas, sorte, R, s=0):
    """Une pièce vue de haut à 45° : chaque rangée bombée (la gauche éclairée), le dessus des étages plus clair, le
    pied (sa face avant) sombre ; une ombre douce au pied, un contour."""
    m = PIECES[sorte]
    h = len(m)
    y0 = ybas - h + 1
    for dx in range(-1, 13):
        for dy in range(-1, 2):
            k = 0.32 * (1 - abs(dx - 6) / 7) * (1 - abs(dy) / 2)
            if k > 0:
                t.put(x0 + dx, ybas + dy, (10, 6, 12), round(255 * k))
    pts = set()
    for v, ligne in enumerate(m):
        cols = [u for u, ch in enumerate(ligne) if ch == '#']
        a, b = min(cols), max(cols)
        for u in cols:
            r = (u - a) / max(1, b - a)
            g = 0.78 - 0.5 * r + 0.1 * math.exp(-((r - 0.25) ** 2) * 20) + 0.015 * bruit(u, v, s)
            if v == 0 or len([ch for ch in m[v - 1] if ch == '#']) < len(cols) - 1:
                g += 0.12
            if v >= h - 1:
                g -= 0.28
            elif v >= h - 2 and sorte != 'P':
                g -= 0.05
            g -= 0.12 * v / h
            t.put(x0 + u, y0 + v, ton(R, g))
            pts.add((x0 + u, y0 + v))
    for (x, y) in list(pts):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in pts:
                t.put(x + dx, y + dy, (16, 8, 8) if R is IVOIRE else (6, 4, 10))


def echecs_pieces():
    """Les douze pièces (les blanches d'ivoire, puis les noires d'ébène), chacune dans une case de 17 px, posée sur
    le bas de la case (son ombre au pied)."""
    c = EC_CASE
    t = Toile(12 * c, c)
    for k, sorte in enumerate('KDTFCP' * 2):
        piece(t, k * c + 3, c - 3, sorte, IVOIRE if k < 6 else EBENE, s=k)
    return t.save('echecs_pieces.png')


def echecs_marques():
    """Les marques de l'échiquier (17 px chacune) : la case choisie (un cadre de laiton), un coup possible (un point
    creusé), une prise possible (quatre coins), le roi en échec (une lueur rouge)."""
    c = EC_CASE
    t = Toile(4 * c, c)
    for v in range(c):
        for u in range(c):
            if u < 2 or v < 2 or u >= c - 2 or v >= c - 2:
                t.put(u, v, ton(LAITON, 0.92 if (u < 1 or v < 1) else 0.7 if (u < 2 or v < 2) else 0.4))
    for v in range(-3, 4):
        for u in range(-3, 4):
            d = u * u + v * v
            if d <= 8:
                t.put(c + c // 2 + u, c // 2 + v, (30, 52, 22) if d > 3 else (56, 86, 40), 170)
    for v in range(c):
        for u in range(c):
            coin = (u < 4 or u >= c - 4) and (v < 4 or v >= c - 4) and (u + v < 5 or (c - 1 - u) + v < 5 or u + (c - 1 - v) < 5 or (c - 1 - u) + (c - 1 - v) < 5)
            if coin:
                t.put(2 * c + u, v, (40, 70, 30), 200)
            d = math.hypot(u - c / 2 + 0.5, v - c / 2 + 0.5) / (c / 2)
            if d < 1:
                t.put(3 * c + u, v, (220, 40, 30), round(200 * (1 - d) ** 1.5))
    return t.save('echecs_marques.png')


# ---------------------------------------------------------------- B2, le billard du café (js/ui/billard.js)
# Le fond de fonte sombre de la salle, l'ardoise du score dans son cadre de noyer, la table vue de haut : les bandes
# de noyer et leurs mouches de nacre, le tapis bleu plus clair sous la lampe, les six poches et leurs coins de cuir ;
# les seize billes (la lumière en haut à gauche, une ombre douce au pied) et la queue de frêne.
BI_P = 16                 # la période du corps
NOYER_F = famille([(12, 8, 12), (40, 26, 22), (76, 50, 34), (110, 76, 50), (146, 106, 72)], k=5, d=8, s=34)
TAPIS_B = rampe([(6, 18, 34), (14, 50, 86), (28, 92, 132), (64, 138, 170), (150, 200, 220)], 160)
NACRE = rampe([(120, 120, 130), (200, 204, 210), (240, 244, 246), (255, 255, 255)], 60)
CUIR = rampe([(10, 6, 6), (36, 20, 14), (70, 40, 24), (110, 70, 40)], 60)
ARDOISE = rampe([(14, 16, 22), (34, 38, 46), (56, 60, 68), (88, 92, 98)], 120)
BOULES = {1: (236, 190, 40), 2: (40, 70, 180), 3: (200, 40, 40), 4: (110, 50, 150), 5: (236, 120, 30),
          6: (30, 130, 70), 7: (120, 30, 30), 8: (20, 20, 26)}
BLANCHE = rampe([(90, 96, 120), (190, 194, 206), (236, 236, 236), (252, 250, 244), (255, 255, 255)], 100)
ROND = ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..']
BI_TABLE = (156, 225)     # la table (le tapis : 136 × 200, à 10 px du bord ; 5 px de face avant en bas)
BI_BANDE = 10


def fonte_ton(x, y, s=0):
    return ton(FONTE, 0.47 + 0.04 * doux(x, y, 20 + s, 8, BI_P // 8) + 0.02 * bruit(x % W, y % BI_P, 21 + s))


def billard_haut():
    """Le haut de la fenêtre : la fonte sombre de la salle (arrondie), le titre s'y écrit à la craie."""
    H = 32
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if arrondi(x, y, 0, 0, W - 1, 60, 8):
                g = 0.47 + 0.07 * doux(x, y, 20, 8, 2) + 0.04 * bruit(x, y % BI_P, 21) + 0.04 * (1 - y / 32)
                if y < 2 or x < 2:
                    g += 0.12
                if x >= W - 2:
                    g -= 0.12
                t.put(x, y, ton(FONTE, g))
    t.contour(cotes='hgd')
    return t.save('billard_haut.png')


def billard_corps():
    t = Toile(W, BI_P)
    for y in range(BI_P):
        for x in range(W):
            g = 0.47 + 0.07 * doux(x, y, 20, 8, 2) + 0.04 * bruit(x, y, 21)
            if x < 2:
                g += 0.12
            if x >= W - 2:
                g -= 0.12
            t.put(x, y, ton(FONTE, g))
    t.contour(cotes='gd')
    return t.save('billard_corps.png')


def billard_bas():
    """Le bas : la fonte, puis sa face avant (de biais, plus sombre), l'arête éclairée."""
    H = 22
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, -30, W - 1, H - 1, 8):
                continue
            if y < 12:
                g = 0.47 + 0.07 * doux(x, y, 20, 8, 2) + 0.04 * bruit(x, y, 21) - 0.06 * max(0, y - 8) / 4
            elif y == 12:
                g = 0.7
            else:
                g = 0.34 - 0.12 * (y - 13) / (H - 13) + 0.02 * bruit(x, y, 22)
            if x < 2:
                g += 0.1
            if x >= W - 2:
                g -= 0.12
            t.put(x, y, ton(FONTE, g))
    t.contour(cotes='bgd')
    return t.save('billard_bas.png')


def billard_ardoise():
    """L'ardoise du score (une bordure en 9 morceaux de 8 px) : le cadre de noyer (le haut et la gauche éclairés),
    l'ardoise et ses traces de craie mal effacées."""
    n = 24
    t = Toile(n, n)
    for y in range(n):
        for x in range(n):
            e = min(x, y, n - 1 - x, n - 1 - y)
            if e < 3:
                g = 0.5 + 0.05 * math.sin((x if y < 3 or y > n - 4 else y) * 0.8) + 0.03 * bruit(x, y, 90)
                if x < 3 and y >= x or y < 3 and x >= y:
                    g += 0.14
                else:
                    g -= 0.14
                if e == 2:
                    g -= 0.16
                t.put(x, y, ton(NOYER_F[(x + y) % 3 + 1], g))
                continue
            u, v = tuile(x, y, 8)
            g = 0.5 + 0.06 * doux(u, v, 91, 3, 3) + 0.03 * bruit(u, v, 92)
            g -= 0.12 * max(0, 1 - (min(x, y) - 3) / 3)
            t.put(x, y, ton(ARDOISE, g))
    return t.save('billard_ardoise.png')


def bi_table():
    """La table vue de haut (BI_TABLE) : les bandes de noyer (le dessus, la gauche éclairée, la droite dans l'ombre),
    les mouches de nacre, le tapis (plus clair sous la lampe, sombre aux bords), le caoutchouc des bandes, les poches ;
    en bas, la face avant de la bande vue de biais."""
    w, h = BI_TABLE
    t = Toile(w, h)
    x0, y0, x1, y1 = 0, 0, w, h - 5
    b = BI_BANDE
    fx0, fy0, fx1, fy1 = b, b, w - b, y1 - b
    my = (fy0 + fy1) // 2
    lx, ly = (fx0 + fx1) / 2, (fy0 + fy1) / 2
    for y in range(h):
        for x in range(w):
            if not arrondi(x, y, x0, y0, x1 - 1, h - 1, 6):
                continue
            if y >= y1:
                g = 0.34 - 0.04 * (y - y1) + 0.03 * doux(x, y, 33, 6)
                if y == y1:
                    g = 0.52
                t.put(x, y, ton(NOYER_F[2], g))
                continue
            if fx0 <= x < fx1 and fy0 <= y < fy1:
                g = 0.52 + 0.035 * doux(x, y, 34, 6) + 0.02 * bruit(x, y, 35)
                d = math.hypot((x - lx) / 74, (y - ly) / 116)
                g += 0.16 * max(0, 1 - d) - 0.1 * min(1, d)
                e = min(x - fx0, y - fy0, fx1 - 1 - x, fy1 - 1 - y)
                if e < 2:
                    g = (0.62 if (x - fx0 < 2 or y - fy0 < 2) else 0.34) if e == 0 else g - 0.12
                t.put(x, y, ton(TAPIS_B, g))
                continue
            k = (x // 30 + y // 30) % len(NOYER_F)
            g = 0.56 + 0.06 * math.sin((x if (y < fy0 or y >= fy1) else y) * 0.35 + 3 * doux(x, y, 36, 7))
            g += 0.02 * bruit(x, y, 37)
            if x < 2 or y < 2:
                g += 0.14
            if x >= x1 - 2:
                g -= 0.22
            if (x == fx0 - 1 or y == fy0 - 1) and fx0 - 1 <= x < fx1 + 1 and fy0 - 1 <= y < fy1 + 1:
                g -= 0.12
            t.put(x, y, ton(NOYER_F[k], g))
    for i in range(1, 4):
        xm = fx0 + (fx1 - fx0) * i // 4
        for yy in (b // 2, y1 - b // 2 - 1):
            t.put(xm, yy, ton(NACRE, 0.9))
            t.put(xm + 1, yy, ton(NACRE, 0.6))
    for i in range(1, 8):
        if i == 4:
            continue
        ym = fy0 + (fy1 - fy0) * i // 8
        for xx in (b // 2, w - b // 2 - 1):
            t.put(xx, ym, ton(NACRE, 0.9))
            t.put(xx, ym + 1, ton(NACRE, 0.6))
    for (px, py) in ((fx0, fy0), (fx1 - 1, fy0), (fx0, fy1 - 1), (fx1 - 1, fy1 - 1), (fx0 - 2, my), (fx1 + 1, my)):
        for y in range(py - 7, py + 8):
            for x in range(px - 7, px + 8):
                d = math.hypot(x - px, y - py)
                if d < 6.5:
                    t.put(x, y, ton(CUIR, 0.55 - 0.2 * (x - px + y - py) / 12 + 0.04 * bruit(x, y, 39)))
                if d < 4.6:
                    g = 0.04 + 0.1 * max(0, (y - py + 4) / 9) if y > py - 1 else 0.02
                    t.put(x, y, ton(CUIR, g))
    t.contour()
    return t.save('billard_table.png')


def rampe_boule(c):
    r, g, b = c
    return rampe([(r // 6, g // 6, b // 5 + 8), (r // 2, g // 2, b // 2 + 6), c,
                  (min(255, r + 60), min(255, g + 60), min(255, b + 50)), (255, 250, 236)], 100)


def billard_boules():
    """Les seize billes (0 : la blanche, 1 à 7 pleines, 8 la noire, 9 à 15 rayées : une bande de couleur entre deux
    calottes blanches), 9 px chacune, la bille de 7 px en haut à gauche (son centre en 3, 3), son ombre douce au pied."""
    t = Toile(16 * 9, 9)
    for n in range(16):
        x0 = n * 9
        for y in range(9):
            for x in range(9):
                d = math.hypot((x - 4) / 4.2, (y - 4.6) / 3.4)
                if d < 1:
                    t.put(x0 + x, y, (10, 12, 30), int(255 * 0.42 * (1 - d)))
        R = BLANCHE if n == 0 else rampe_boule(BOULES[(n - 1) % 8 + 1])
        for v, ligne in enumerate(ROND):
            for u, ch in enumerate(ligne):
                if ch != '#':
                    continue
                RR = BLANCHE if (n > 8 and v in (0, 1, 5, 6)) else R
                g = 0.66 - 0.075 * (u + v - 6) + 0.012 * bruit(u, v, n)
                if (u, v) in ((0, 2), (0, 3), (1, 1), (2, 0)):
                    g += 0.08
                if v == 6 or u == 6 or (u, v) in ((5, 5), (5, 1), (1, 5)):
                    g -= 0.16
                t.put(x0 + u, v, ton(RR, g))
        if n:
            t.put(x0 + 3, 3, (248, 246, 236))
        t.put(x0 + 2, 1, (255, 255, 255))
    return t.save('billard_boules.png')


def billard_queue():
    """La queue, couchée (le procédé à gauche, centré sur la rangée 2) : le procédé bleu de craie, la virole blanche,
    le fût de frêne qui s'épaissit, la bague de laiton, le talon d'ébène ; la lumière dessus."""
    n, h = 84, 5
    t = Toile(n, h)
    FRENE = rampe([(80, 50, 24), (170, 120, 64), (226, 186, 120), (250, 226, 176)], 80)
    EB = rampe([(4, 4, 10), (30, 24, 30), (80, 66, 64), (140, 120, 110)], 80)
    for k in range(n):
        f = k / n
        ep = 0.6 + 1.6 * f
        for y in range(h):
            e = y - 2
            if abs(e) > ep:
                continue
            u = e / max(ep, 1)
            if k < 2:
                c = ton(rampe([(30, 60, 140), (70, 120, 210), (150, 190, 240)], 20), 0.6 - 0.3 * u)
            elif k < 5:
                c = ton(BLANCHE, 0.8 - 0.3 * u)
            elif 0.6 < f < 0.64:
                c = ton(LAITON, 0.8 - 0.25 * u)
            elif f < 0.62:
                c = ton(FRENE, 0.6 - 0.22 * u + 0.03 * bruit(k, y, 95))
            else:
                c = ton(EB, 0.55 - 0.25 * u + 0.04 * bruit(k, y, 96))
            t.put(k, y, c)
    return t.save('billard_queue.png')


# ---------------------------------------------------------------- G2, la caisse de la guitare (js/ui/musique.js)
# La table d'épicéa vue de haut (son fil, ses filets d'acajou et d'os), la rosace autour de la bouche (le fond de la
# caisse dedans, plus clair vers l'avant, la paroi gauche éclairée), le chevalet de palissandre et son sillet d'os ;
# les six cordes se dessinent en jeu (elles vibrent) ; les notes : des pastilles de celluloïd, une couleur par corde ;
# les boutons des cordes sur le pickguard d'écaille.
GU_P = 16
EPICEA = famille([(90, 54, 20), (176, 122, 56), (222, 172, 96), (244, 210, 140), (255, 238, 196)], k=5, d=8, s=41)
OS = rampe([(110, 100, 80), (200, 190, 160), (240, 234, 214), (255, 252, 240)], 60)
PALISSANDRE = famille([(10, 4, 4), (34, 18, 14), (60, 34, 24), (90, 56, 38), (126, 86, 60)], k=4, d=6, s=40)
ECAILLE = rampe([(20, 8, 4), (70, 30, 12), (130, 70, 24), (190, 120, 50)], 80)
NOTES_C = [(230, 70, 60), (240, 160, 40), (240, 220, 60), (80, 190, 90), (70, 150, 230), (170, 90, 210)]
CELLU = [rampe([(c[0] // 5, c[1] // 5, c[2] // 5), (c[0] // 2, c[1] // 2, c[2] // 2), c,
                (min(255, c[0] + 70), min(255, c[1] + 70), min(255, c[2] + 70)), (255, 252, 240)], 100)
         for c in NOTES_C]
GU_TABLE = (156, 210)     # le dessin sous les cordes ; la ligne de frappe en y = GU_FRAPPE
GU_FRAPPE = 120


def epicea_ton(x, y, s=0, py=None):
    k = (x // 22) % 5
    v = y % py if py else y
    return ton(EPICEA[k], 0.55 + 0.05 * math.sin(x * 0.9 + 2 * doux(x, v, 10 + s, 9, (py // 9) if py else None))
               + 0.025 * bruit(x, v, 11 + s) - 0.12 * x / W)


def filets(t, x, y, e, gauche):
    """Les filets du bord de la caisse : l'acajou sombre (éclairé à gauche), puis le liseré d'os."""
    if e < 4:
        t.put(x, y, ton(ACAJOU[2], 0.45 + (0.15 if gauche else -0.1)))
        return True
    if e == 4:
        t.put(x, y, ton(OS, 0.8))
        return True
    return False


def guitare_haut():
    H = 32
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 80, 14):
                continue
            e = min(x, y, W - 1 - x) if arrondi(x, y, 5, 5, W - 6, 80, 9) else 0
            if not arrondi(x, y, 4, 4, W - 5, 80, 10):
                e = 0
            elif not arrondi(x, y, 5, 5, W - 6, 80, 9):
                e = 4
            else:
                e = 5
            if filets(t, x, y, e, x < W // 2 and y > x - 6):
                continue
            t.put(x, y, epicea_ton(x, y))
    t.contour(cotes='hgd')
    return t.save('guitare_haut.png')


def guitare_corps():
    t = Toile(W, GU_P)
    for y in range(GU_P):
        for x in range(W):
            e = min(x, W - 1 - x)
            if filets(t, x, y, e, x < W // 2):
                continue
            t.put(x, y, epicea_ton(x, y, py=GU_P))
    t.contour(cotes='gd')
    return t.save('guitare_corps.png')


def guitare_bas():
    """Le bas de la caisse : la table, les filets, puis l'éclisse vue de biais (plus sombre)."""
    H = 22
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, -40, W - 1, H - 1, 14):
                continue
            if y >= H - 6:
                t.put(x, y, ton(ACAJOU[2], 0.4 - 0.05 * (y - H + 6) + 0.03 * bruit(x, y, 13) + (0.2 if y == H - 6 else 0)))
                continue
            if not arrondi(x, y, 4, -40, W - 5, H - 11, 10):
                e = 0
            elif not arrondi(x, y, 5, -40, W - 6, H - 12, 9):
                e = 4
            else:
                e = 5
            if filets(t, x, y, e, x < W // 2):
                continue
            t.put(x, y, epicea_ton(x, y))
    t.contour(cotes='bgd')
    return t.save('guitare_bas.png')


def guitare_table():
    """Sous les cordes (GU_TABLE) : la table d'épicéa, la ligne de frappe, la rosace et la bouche, le chevalet."""
    w, h = GU_TABLE
    t = Toile(w, h)
    for y in range(h):
        for x in range(w):
            t.put(x, y, epicea_ton(x + 8, y, 3))
    cx, cy, rb = w // 2, 160, 26
    for y in range(cy - 36, cy + 37):
        for x in range(cx - 36, cx + 37):
            d = math.hypot(x - cx, y - cy)
            if rb + 3 <= d < rb + 9:
                a = math.atan2(y - cy, x - cx)
                ring = int(d - rb - 3)
                if ring in (0, 5):
                    t.put(x, y, ton(ACAJOU[1], 0.3))
                else:
                    motif = (int(a * 18 / math.pi) + ring) % 2
                    t.put(x, y, ton(OS, 0.82) if motif else ton(ACAJOU[3], 0.55 + 0.1 * math.cos(a)))
            elif d < rb:
                fond = (y - (cy - rb)) / (2 * rb)
                g = 0.12 + 0.28 * fond ** 1.6 + 0.02 * bruit(x, y, 12)
                if x - cx < -rb * 0.55:
                    g += 0.08
                if (y - cy) < -rb * 0.6:
                    g -= 0.06
                t.put(x, y, ton(EPICEA[0], g))
            elif rb <= d < rb + 3:
                t.put(x, y, ton(EPICEA[0], 0.2 if y < cy else 0.62))
    for x in range(w):
        t.melange(x, GU_FRAPPE, (255, 240, 180), 0.65)
        t.melange(x, GU_FRAPPE + 1, (255, 240, 180), 0.35)
    for y in range(h - 12, h):            # le chevalet (coupé par le bas) et son sillet d'os
        for x in range(cx - 44, cx + 45):
            g = 0.5 - 0.02 * (y - h + 12) + 0.03 * bruit(x, y, 14)
            if y == h - 12:
                g += 0.2
            t.put(x, y, ton(PALISSANDRE[1], g))
        if y < h - 9:
            for x in range(cx - 36, cx + 37):
                t.put(x, y, ton(OS, 0.85 - 0.1 * (y - h + 12)))
    return t.save('guitare_table.png')


def guitare_notes():
    """Les six pastilles (9 px chacune) : le celluloïd bombé de la couleur de la corde, son ombre douce."""
    t = Toile(6 * 9, 9)
    for k in range(6):
        cx, cy, r = k * 9 + 4, 4, 3.6
        for y in range(9):
            for x in range(k * 9, k * 9 + 9):
                d = math.hypot((x - cx - 1.2) / (r + 0.6), (y - cy - 1.4) / (r * 0.8 + 0.6))
                if d < 1:
                    t.put(x, y, (10, 12, 30), int(255 * 0.4 * (1 - d)))
        for y in range(9):
            for x in range(k * 9, k * 9 + 9):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                d = math.hypot(dx, dy) / r
                if d > 1:
                    continue
                g = 0.62 - 0.32 * (dx + dy) / (2 * r) + 0.12 * (1 - d) + 0.015 * bruit(x, y, k)
                if d > 0.82:
                    g -= 0.22 if dx + dy > 0 else 0.08
                t.put(x, y, ton(CELLU[k], g))
        t.put(int(cx - r * 0.4), int(cy - r * 0.45), ton(CELLU[k], 1.0))
    return t.save('guitare_notes.png')


def guitare_boutons():
    """Les boutons des cordes sur le pickguard d'écaille (24 × 16 chacun) : en haut au repos, en bas enfoncés
    (le dessus descend d'un pixel et s'éclaire), une ligne de 6 ; puis l'écaille seule (pour le fond)."""
    bw, bh = 24, 16
    t = Toile(7 * bw, 2 * bh)
    for row in range(2):
        for k in range(7):
            for y in range(bh):
                for x in range(bw):
                    X, Y = k * bw + x, row * bh + y
                    t.put(X, Y, ton(ECAILLE, 0.4 + 0.25 * doux(X % 24 + row * 3, y, 15, 3) + 0.04 * bruit(X, y, 16)))
            if k == 6:
                continue
            x0, y0, x1, y1 = k * bw + 1, row * bh + 1 + row, k * bw + bw - 1, row * bh + bh - 1
            for y in range(y0, y1):
                for x in range(x0, x1):
                    if not arrondi(x, y, x0, y0, x1 - 1, y1 - 1, 2):
                        continue
                    v = (y - y0) / (y1 - y0)
                    if y >= y1 - 3 + row:
                        g = 0.3 - 0.05 * (y - y1 + 3)
                    else:
                        g = 0.66 - 0.18 * v - 0.06 * (x - x0) / (x1 - x0) + 0.02 * bruit(x, y, k) + 0.1 * row
                        if y == y0 + 1 or x == x0 + 1:
                            g += 0.14
                    if not arrondi(x, y, x0 + 1, y0 + 1, x1 - 2, y1 - 2, 2):
                        g = 0.06
                    t.put(x, y, ton(CELLU[k], g))
    return t.save('guitare_boutons.png')


def guitare_ecaille():
    """L'écaille du pickguard seule (24 × 16, elle se répète sous les boutons)."""
    t = Toile(24, 16)
    for y in range(16):
        for x in range(24):
            t.put(x, y, ton(ECAILLE, 0.4 + 0.25 * doux(x, y, 15, 3, 16 // 3) + 0.04 * bruit(x, y, 16)))
    return t.save('guitare_ecaille.png')


# ---------------------------------------------------------------- P2, le piano mécanique (js/ui/musique.js)
# Le meuble de cerisier (ses planches, leurs joints), le rouleau de papier entre deux cylindres de laiton, les
# bougeoirs allumés de chaque côté (leur lumière chaude sur le papier et le bois), le clavier vu de haut à 45° (le
# dessus d'ivoire, la face avant, les noires en relief et leur ombre) ; le clavier enfoncé, doré, pour les touches
# jouées.
CERISIER = famille([(30, 10, 8), (90, 36, 20), (146, 70, 38), (192, 112, 66), (228, 160, 108)], k=5, d=8, s=50)
IVOIRE_T = rampe([(90, 84, 80), (170, 162, 150), (226, 218, 200), (246, 240, 226), (255, 253, 246)], 120)
EBENE_T = rampe([(2, 2, 6), (14, 12, 18), (34, 30, 38), (70, 64, 72), (130, 124, 130)], 100)
CIRE = rampe([(120, 100, 80), (210, 196, 170), (244, 236, 218), (255, 252, 240)], 60)
PI_P = 24
PI_LB = 9                 # une touche blanche
PI_N = 15                 # Do4 à Do6
PI_X0 = 10
PI_ROULEAU = (8, 126)     # le papier (du haut à la ligne de frappe)
PI_CLAVIER = 142          # le haut du clavier
PI_HB = 40
PI_TABLE = (156, 190)
PI_NOIRES = (0, 1, 3, 4, 5)   # une noire après do, ré, fa, sol, la


def cerisier_ton(x, y, s=0, py=None):
    k = (x // PI_P) % 5
    v = y % py if py else y
    g = 0.5 + 0.06 * math.sin(x * 0.5 + 3 * doux(x, v, 5 + s, 8, (py // 8) if py else None)) + 0.02 * bruit(x, v, 6 + s)
    if x % PI_P == 0:
        g -= 0.12
    if x < 2:
        g += 0.14
    if x >= W - 2:
        g -= 0.22
    return ton(CERISIER[k], g)


def piano_haut():
    H = 32
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if arrondi(x, y, 0, 0, W - 1, 80, 8):
                c = cerisier_ton(x, y)
                t.put(x, y, c if y >= 2 else tuple(min(255, int(v * 1.18)) for v in c))
    plaque(t, 8, 7, 112, 27, LAITON, s=6)        # (à gauche : les boutons de la fenêtre se posent à droite)
    t.contour(cotes='hgd')
    return t.save('piano_haut.png')


def piano_corps():
    t = Toile(W, 16)
    for y in range(16):
        for x in range(W):
            t.put(x, y, cerisier_ton(x, y, py=16))
    t.contour(cotes='gd')
    return t.save('piano_corps.png')


def piano_bas():
    """Le bas du meuble : la planche du dessous du clavier (son dessus éclairé), puis sa face avant."""
    H = 22
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, -30, W - 1, H - 1, 8):
                continue
            if y < 8:
                t.put(x, y, cerisier_ton(x, y))
            elif y == 8:
                t.put(x, y, ton(CERISIER[2], 0.7))
            else:
                t.put(x, y, ton(CERISIER[1], 0.4 - 0.12 * (y - 9) / (H - 9) + 0.02 * bruit(x, y, 7)))
    t.contour(cotes='bgd')
    return t.save('piano_bas.png')


def clavier(t, enfonce=False):
    """Le clavier, ses 15 blanches puis ses 10 noires ; `enfonce` : toutes enfoncées (dorées), pour les découper."""
    x0, y0, lb, hb = PI_X0, PI_CLAVIER, PI_LB, PI_HB
    DORE = (236, 196, 90)
    for i in range(PI_N):
        x = x0 + i * lb
        d = 1 if enfonce else 0
        for y in range(y0, y0 + hb + 4):
            for u in range(lb):
                xx = x + u
                if u == lb - 1:
                    t.put(xx, y, ton(IVOIRE_T, 0.25))
                    continue
                if y < y0 + hb - d:
                    v = (y - y0) / hb
                    g = 0.62 + 0.14 * v + 0.015 * bruit(xx, y, 60 + i) - (0.06 if u == lb - 2 else 0) + (0.05 if u == 0 else 0)
                    c = ton(IVOIRE_T, g)
                    if enfonce:
                        c = tuple(int(a * 0.55 + b * 0.45) for a, b in zip(c, DORE))
                    t.put(xx, y, c)
                elif y < y0 + hb + 3 - d:
                    t.put(xx, y, ton(IVOIRE_T, 0.36 - 0.05 * (y - y0 - hb)))
                else:
                    t.put(xx, y, (14, 8, 8))
    hn = int(hb * 0.6)
    for i in range(PI_N - 1):
        if i % 7 not in PI_NOIRES:
            continue
        x = x0 + i * lb + lb - 3
        d = 1 if enfonce else 0
        for y in range(y0, y0 + hn + 4):
            for u in range(-1, 7):
                if not enfonce:
                    t.assombrit(x + u + 1, y + 1, 0.3)
        for y in range(y0, y0 + hn + 3):
            for u in range(5):
                xx = x + u
                if y < y0 + hn - 1 - 2 * d:
                    g = 0.5 - 0.05 * u + 0.12 * (u == 0) + 0.015 * bruit(xx, y, 70 + i) - 0.1 * (y - y0) / hn
                    c = ton(EBENE_T, g)
                    if enfonce:
                        c = tuple(int(a * 0.6 + b * 0.4) for a, b in zip(c, (150, 110, 30)))
                    t.put(xx, y, c)
                elif y < y0 + hn + 2 - d:
                    t.put(xx, y, ton(EBENE_T, 0.26))
                else:
                    t.put(xx, y, ton(EBENE_T, 0.08))


def piano_table(enfonce=False):
    """Le dessin du rouleau et du clavier (PI_TABLE) ; enfonce : le clavier doré seul (piano_enfonce.png)."""
    w, h = PI_TABLE
    t = Toile(w, h)
    if enfonce:
        clavier(t, True)
        return t.save('piano_enfonce.png')
    for y in range(h):
        for x in range(w):
            t.put(x, y, cerisier_ton(x + 8, y, 4))
    xa, xb = PI_X0, PI_X0 + PI_N * PI_LB
    ya, yb = PI_ROULEAU
    for y in range(ya, yb + 4):
        for x in range(xa, xb):
            g = 0.7 + 0.04 * doux(x, y, 7, 5) + 0.02 * bruit(x, y, 8) - 0.18 * (abs(y - (ya + yb) / 2) / ((yb - ya) / 2)) ** 3
            t.put(x, y, ton(PAPIER, g))
    for (yc, hc) in ((0, 8), (yb + 4, 8)):
        for y in range(yc, yc + hc):
            for x in range(xa - 4, xb + 4):
                v = (y - yc) / (hc - 1)
                t.put(x, y, ton(LAITON, 0.85 - 0.6 * v + 0.15 * math.exp(-((v - 0.25) ** 2) * 30) + 0.01 * bruit(x, y, 9)))
    for x in range(xa, xb):
        t.melange(x, yb, (255, 200, 120), 0.5)
    for bx in (5, w - 6):
        for y in range(70, yb + 12):
            for x in range(bx - 3, bx + 4):
                if y > yb + 4:
                    t.put(x, y, ton(LAITON, 0.7 - 0.08 * (x - bx) - 0.04 * (y - yb - 4)))
                elif y > 80 and abs(x - bx) < 3:
                    t.put(x, y, ton(CIRE, 0.85 - 0.12 * (x - bx) - 0.1 * (y == 81)))
        for y in range(68, 78):
            for x in range(bx - 1, bx + 2):
                f = (y - 68) / 10
                if abs(x - bx) <= f * 1.3 + 0.2:
                    t.put(x, y, ton(FEU, 0.95 - 0.5 * f))
        lueur(t, bx, 78, 40, 56, (255, 190, 100), 0.3)
    for y in range(yb + 12, PI_CLAVIER):
        for x in range(w):
            t.put(x, y, ton(CERISIER[1], 0.3 + 0.04 * (y - yb - 12)))
    clavier(t)
    t.contour()
    return t.save('piano_table.png')


# ---------- A2, l'ardoise des scores (le classement des échecs et du billard : js/ui/ardoise.js) ----------
# L'ardoise vert-de-gris dans son cadre de merisier (le haut et la gauche éclairés, la droite dans l'ombre), ses
# traces d'éponge ; au pied, la tablette (son dessus, sa face) et les craies, l'éponge. Les onglets sont deux
# étiquettes de bois clouées au cadre ; le podium est tracé à la craie de couleur, les médailles pendent à leur ruban.
AR_P = 16                 # la période du corps
AR_C = 7                  # l'épaisseur du cadre
AR_PIERRE = rampe([(14, 24, 24), (34, 52, 50), (60, 84, 80), (96, 122, 114), (150, 170, 160)], 160)
AR_BOIS = famille([(30, 12, 8), (86, 40, 20), (140, 72, 38), (186, 112, 64), (222, 160, 108)], k=4, d=8, s=60)
AR_CRAIE = (236, 238, 228)
AR_CRAIES = [(250, 226, 120), (250, 170, 180), (150, 200, 250), (170, 230, 160)]
AR_PICTOS = [
    ['...#...', '..###..', '.#####.', '#######', '.#...#.', '.#.#.#.', '.#.#.#.'],      # une maison (un villageois)
    ['..###..', '.#.#.#.', '#######', '#..#..#', '#######', '.#.#.#.', '..###..'],      # le globe (un joueur en ligne)
    ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'],      # une étoile (toi)
]


def ar_pierre(x, y, e, s=0, py=None):
    """Un pixel de l'ardoise : des taches douces, les traînées de l'éponge, plus sombre près du cadre (`e` : la
    distance au bord intérieur)."""
    g = 0.46 + 0.045 * doux(x, y, s + 3, 8, py) + 0.03 * doux(x * 2, y, s + 4, 4, py and py * 2) + 0.02 * bruit(x, y % AR_P, s + 5)
    g += 0.04 * max(0, math.sin((x + (y % AR_P) * 0.4) * 0.08 + doux(x, y, s + 6, 8, py) * 3)) ** 8
    g -= 0.1 * max(0, 1 - e / 8)
    return ton(AR_PIERRE, g)


def ar_cadre(x, y, cote, u, s=0):
    """Un pixel du cadre : `cote` 'h', 'b', 'g' ou 'd' ; `u` : la profondeur dans le cadre (0 dehors, AR_C - 1 contre
    l'ardoise). Les montants ont le fil vertical, les traverses le fil horizontal."""
    vert = cote in 'gd'
    R = AR_BOIS[(1 if vert else 0) + (2 if cote in 'hg' else 0)]
    fil = y if vert else x
    g = 0.55 + 0.06 * math.sin(fil * 0.35 + 3 * doux(x, y, s + 1, 8, 2 if vert else None)) + 0.02 * bruit(x, y % AR_P, s + 2)
    if u == 0:
        g = 0.75 if cote in 'hg' else 0.2
    elif u == AR_C - 1:
        g = 0.22 if cote in 'hg' else 0.7       # (le chanfrein contre l'ardoise : dans l'ombre en haut, éclairé en bas)
    elif cote == 'd':
        g -= 0.12
    elif cote == 'b':
        g -= 0.06
    return ton(R, g)


def ardoise_haut():
    """Le haut : la traverse du cadre aux angles arrondis, puis l'ardoise (les étiquettes s'y clouent)."""
    H = 32
    t = Toile(W, H)
    for y in range(H):
        for x in range(W):
            if not arrondi(x, y, 0, 0, W - 1, 80, 5):
                continue
            d = min(x, W - 1 - x)
            if y < AR_C and y <= d:
                t.put(x, y, ar_cadre(x, y, 'h', y, 20))
            elif d < AR_C:
                t.put(x, y, ar_cadre(x, y, 'g' if x < W // 2 else 'd', d, 20))
            else:
                t.put(x, y, ar_pierre(x, y, min(d - AR_C, y - AR_C), 20, 2))
    t.contour(cotes='hgd')
    return t.save('ardoise_haut.png')


def ardoise_corps():
    t = Toile(W, AR_P)
    for y in range(AR_P):
        for x in range(W):
            d = min(x, W - 1 - x)
            t.put(x, y, ar_cadre(x, y, 'g' if x < W // 2 else 'd', d, 20) if d < AR_C else ar_pierre(x, y, d - AR_C, 20, 2))
    t.contour(cotes='gd')
    return t.save('ardoise_corps.png')


def ardoise_bas():
    """Le bas : la fin de l'ardoise, la traverse, puis la tablette (son dessus, sa face) ; trois craies et l'éponge."""
    H = 26
    t = Toile(W, H)
    y0 = 4 + AR_C                 # le dessus de la tablette
    for y in range(H):
        for x in range(W):
            d = min(x, W - 1 - x)
            if y < y0:
                b = y0 - 1 - y
                if b < AR_C and b <= d:
                    t.put(x, y, ar_cadre(x, y, 'b', b, 20))
                elif d < AR_C:
                    t.put(x, y, ar_cadre(x, y, 'g' if x < W // 2 else 'd', d, 20))
                else:
                    t.put(x, y, ar_pierre(x, y, min(d - AR_C, b - AR_C), 20, 2))
                continue
            if not arrondi(x, y, 0, -40, W - 1, H - 1, 4):
                continue
            v = y - y0
            if v < 6:
                g = 0.68 - 0.03 * v + 0.03 * doux(x, y, 21, 6)
            elif v == 6:
                g = 0.78
            else:
                g = 0.34 - 0.03 * (v - 7) + 0.02 * bruit(x, y, 22)
            if x < 3:
                g += 0.1
            if x >= W - 3:
                g -= 0.2
            t.put(x, y, ton(AR_BOIS[2], g))
    for y in range(y0, y0 + 3):           # l'ombre de la traverse sur la tablette
        for x in range(2, W - 2):
            t.assombrit(x, y, 0.3 - 0.1 * (y - y0))
    for (x, c, lg) in ((22, AR_CRAIE, 14), (40, AR_CRAIES[0], 10), (54, AR_CRAIES[1], 8)):
        R = rampe([tuple(int(a * k) for a in c) for k in (0.45, 0.7, 0.9, 1.0)], 100)
        for u in range(lg):
            for v in range(3):
                t.put(x + u, y0 + 1 + v, ton(R, 0.95 - 0.2 * v - 0.15 * (u == lg - 1) + 0.04 * bruit(x + u, v, 23)))
        for u in range(lg):
            t.assombrit(x + u + 1, y0 + 4, 0.35)
    EP = rampe([(30, 16, 10), (90, 50, 30), (150, 96, 60), (200, 150, 110)], 100)
    FEUTRE = rampe([(120, 124, 120), (180, 184, 176), (204, 208, 200), (226, 228, 222)], 80)
    for y in range(y0 - 3, y0 + 5):       # l'éponge : le bois dessus, le feutre dessous, son ombre
        for x in range(W - 52, W - 22):
            if y < y0 + 2:
                g = 0.72 - 0.06 * (y - y0 + 3) - 0.12 * (x - W + 52) / 30 + (0.12 if y == y0 - 3 else 0)
                t.put(x, y, ton(EP, g))
            else:
                t.put(x, y, ton(FEUTRE, 0.7 - 0.12 * (y - y0 - 2) + 0.06 * bruit(x, y, 24)))
        t.assombrit(x, y0 + 5, 0.3)
    t.contour(cotes='bgd')
    return t.save('ardoise_bas.png')


def ardoise_etiquette():
    """Les étiquettes de bois des onglets (58 × 20, la clou de laiton) : en haut la choisie, claire ; en bas l'autre,
    plus sombre."""
    t = Toile(58, 40)
    for k in range(2):
        for y in range(20):
            for x in range(58):
                if not arrondi(x, y, 0, 0, 57, 19, 3):
                    continue
                g = 0.6 + 0.05 * math.sin(x * 0.4 + 2 * doux(x, y, 22 + k, 5)) - 0.15 * y / 20 + 0.02 * bruit(x, y, 25)
                if k:
                    g -= 0.2
                if y >= 17:
                    g -= 0.2
                if y == 0 or x == 0:
                    g += 0.12
                if x == 57:
                    g -= 0.12
                t.put(x, y + 20 * k, ton(AR_BOIS[3], g))
        rivet(t, 29, 3 + 20 * k, LAITON, 0)
    t.contour()
    return t.save('ardoise_etiquette.png')


def ar_craie(t, x, y, c, k, s=0):
    """Un point de craie sur une toile vide : sa couleur, son voile cassé par endroits."""
    a = k * (0.55 + 0.45 * (0.5 + 0.5 * bruit(x, y, s)))
    t.put(x, y, c, int(255 * max(0, min(1, a))))


def ardoise_podium():
    """Le podium à la craie (172 × 40, sur l'ardoise) : trois marches vues de haut à 45° (leur dessus voilé, leur
    face), la première au milieu, la deuxième à gauche, la troisième à droite ; leurs chiffres s'écrivent par-dessus."""
    H = 40
    t = Toile(W, H)
    for (cx, h, c, s) in ((W // 2, 30, AR_CRAIES[0], 30), (W // 2 - 46, 20, AR_CRAIES[1], 31), (W // 2 + 46, 12, AR_CRAIES[2], 32)):
        y = H - h - 4
        for yy in range(y, H - 1):
            for x in range(cx - 20, cx + 20):
                bord = x in (cx - 20, cx + 19) or yy in (y, y + 6, H - 2)
                if bord:
                    ar_craie(t, x, yy, c, 0.85, s)
                elif yy < y + 6:
                    ar_craie(t, x, yy, c, 0.22, s)
    for x in range(10, W - 10):           # le trait de craie au pied
        ar_craie(t, x, H - 1 if bruit(x // 7, 3, 40) < 0.7 else H - 2, AR_CRAIE, 0.5, 40)
    return t.save('ardoise_podium.png')


def ardoise_medailles():
    """Les trois médailles (16 × 22) : le ruban rouge et bleu, l'or, l'argent, le bronze (une boule bombée, la lumière
    en haut à gauche, son ombre sur l'ardoise)."""
    t = Toile(48, 22)
    for i, R in enumerate((LAITON, CHROME, CUIVRE[0])):
        cx, cy, r = 16 * i + 8, 15, 6
        for v in range(9):                # le ruban
            t.put(cx - 2 - (8 - v) // 3, v, (200, 40, 50) if v % 3 else (230, 70, 80))
            t.put(cx + 2 + (8 - v) // 3, v, (40, 70, 170) if v % 3 else (70, 110, 210))
        for y in range(cy - r - 1, cy + r + 2):
            for x in range(cx - r - 1, cx + r + 2):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                d = math.hypot(dx, dy) / r
                if d > 1:
                    continue
                g = 0.62 - 0.32 * (dx + dy) / (2 * r) + 0.12 * (1 - d) + 0.015 * bruit(x, y, i)
                if d > 0.82:
                    g -= 0.22 if dx + dy > 0 else 0.08
                t.put(x, y, ton(R, g))
        t.put(int(cx - r * 0.4), int(cy - r * 0.45), ton(R, 1.0))
    t.contour()
    return t.save('ardoise_medailles.png')


def ardoise_pictos():
    """Les signes à la craie (7 × 7) : la maison d'un villageois (vert), le globe d'un joueur en ligne (bleu), l'étoile
    du joueur (jaune)."""
    t = Toile(21, 7)
    for i, (motif, c) in enumerate(zip(AR_PICTOS, (AR_CRAIES[3], AR_CRAIES[2], AR_CRAIES[0]))):
        for v, ligne in enumerate(motif):
            for u, ch in enumerate(ligne):
                if ch == '#':
                    ar_craie(t, 7 * i + u, v, c, 0.95, 91)
    return t.save('ardoise_pictos.png')



# ---------------------------------------------------------------- la bibliothèque (L1, « les étagères », js/ui/bibliotheque.js)
BI_P = 24                 # la période du corps (le fond de lattes)
BI_M = 10                 # les montants, de chaque côté (vus de face : leur chant)
BI_LIVRE = (22, 42)       # une case de la planche des livres (le dos le plus haut : 42 rangées)
# la reliure de chaque livre (data/items.json BIBLIOTHEQUE.LIVRES, dans l'ordre des catégories) : une rampe par cuir
BI_CUIRS = ['#c8a040', '#2f5f8f', '#3f8a5a', '#8a4a2a', '#7a6a4a', '#5a9a3a', '#b07a40', '#9a8a5a',
            '#b8402a', '#5a5a6a', '#4a4a7a', '#6a8a7a', '#3a7aa0', '#7a9a4a', '#6a4a8a', '#c06a8a']


def hexa(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def cuir(c, s):
    """La rampe d'un cuir de reliure : l'ombre glisse vers le froid, la lumière vers le chaud."""
    r, g, b = hexa(c)
    return rampe([(max(0, r // 5 - 4), max(0, g // 5 - 2), min(255, b // 4 + 10)),
                  (r * 55 // 100, g * 55 // 100, b * 62 // 100), (r, g, b),
                  (min(255, r + (255 - r) * 45 // 100 + 8), min(255, g + (255 - g) * 40 // 100), min(255, b + (255 - b) * 30 // 100)),
                  (min(255, r + (255 - r) * 75 // 100 + 10), min(255, g + (255 - g) * 70 // 100), min(255, b + (255 - b) * 55 // 100))],
                 110 + s % 7)


def biblio_fond(t, y0, y1, oy, haut=0):
    """Le dedans des étagères : le fond de noyer en lattes verticales, sombre, l'occlusion contre les montants (plus
    forte à droite) ; les montants de chêne (le gauche dans la lumière, le droit dans l'ombre) ; périodique (BI_P)."""
    lattes_v(t, BI_M, W - BI_M, y0, y1, NOYER, 13, 61, py=BI_P)
    for y in range(y0, y1):
        for x in range(BI_M, W - BI_M):
            e = min(x - BI_M, (W - BI_M - 1 - x) * 0.6)
            k = 0.3 + max(0, 1 - e / 14) * 0.36
            if haut:
                k += max(0, 1 - (y - y0) / haut) * 0.4
            t.assombrit(x, y, min(0.85, k))
        yy = (y - y0 + oy) % BI_P
        for u in range(BI_M):
            for gauche in (True, False):
                x = u if gauche else W - 1 - u
                v = u                                     # 0 : le bord extérieur
                g = (0.66 if gauche else 0.42) + 0.04 * math.sin(yy * 2 * math.pi / BI_P + v * 0.8)
                g += 0.04 * doux(v * 3, yy, 63 + gauche, 4, BI_P // 4) + 0.02 * bruit(x, yy, 64)
                if v == 0:
                    g += 0.14 if gauche else 0.04
                elif v == 1:
                    g -= 0.05
                elif v in (4, 5):                         # une rainure dans le chant du montant
                    g += -0.16 if v == 4 else 0.08
                elif v == BI_M - 1:
                    g -= 0.26                             # contre le fond
                t.put(x, y, ton(CHENE[(v // 4 + (0 if gauche else 2)) % 4], g))
                if not gauche:
                    t.assombrit(x, y, 0.1)


def bibliotheque_haut():
    """La corniche (le titre s'y pose), le linteau, puis le haut du dedans ; l'ombre de la corniche."""
    H, Y = 40, 28
    t = Toile(W, H)
    biblio_fond(t, Y, H, (Y - H) % BI_P, haut=9)
    corniche(t, 0, 6, 18)
    for y in range(24, Y):
        for x in range(W):
            g = 0.5 - 0.06 * (y - 24) + 0.03 * math.sin(x * 0.3 + 2 * doux(x, y, 65, 9)) + 0.02 * bruit(x, y, 66)
            t.put(x, y, ton(CHENE[(x // 51) % 4], g))
    for x in range(BI_M, W - BI_M):
        t.assombrit(x, Y, 0.55)
        t.assombrit(x, Y + 1, 0.3)
    t.contour(cotes='hgd')
    return t.save('bibliotheque_haut.png')


def bibliotheque_corps():
    t = Toile(W, BI_P)
    biblio_fond(t, 0, BI_P, 0)
    return t.save('bibliotheque_corps.png')


def bibliotheque_bas():
    """Le bas : la traverse de chêne sous la dernière étagère, la plinthe moulurée, les pieds à volute."""
    H = 26
    t = Toile(W, H)
    biblio_fond(t, 0, 2, 0)
    for y in range(2, 16):
        for x in range(W):
            g = 0.54 - 0.01 * (y - 2) + 0.04 * math.sin(x * 0.18 + 3 * doux(x, y, 67, 10)) + 0.02 * bruit(x, y, 68)
            g += 0.05 * (1 - x / W)
            if y == 2:
                g = 0.84
            elif y == 3:
                g += 0.1
            t.put(x, y, ton(CHENE[(x // 29) % 4], g))
    # un panneau en léger creux au milieu de la traverse (l'ombre en haut et à gauche, la lumière en bas et à droite)
    x0, x1, y0, y1 = 14, W - 14, 5, 14
    for y in range(y0, y1):
        for x in range(x0, x1):
            g = 0.46 + 0.04 * math.sin(x * 0.12 + 3 * doux(x, y, 69, 12)) + 0.02 * bruit(x, y, 70)
            if y == y0 or x == x0:
                g = 0.24
            elif y == y1 - 1 or x == x1 - 1:
                g = 0.74
            t.put(x, y, ton(CHENE[(x // 41) % 4], g))
    profil = [0.86, 0.7, 0.5, 0.34, 0.46, 0.4, 0.2]
    for i, g0 in enumerate(profil):
        for x in range(W):
            t.put(x, 16 + i, ton(CHENE[(x // 33) % 4], g0 + 0.03 * bruit(x, i, 71) + 0.04 * (1 - x / W)))
    for cx in (9, W - 10):                               # les pieds : une volute courte sous la plinthe
        for y in range(23, H):
            for x in range(cx - 6, cx + 7):
                dx, dy = x - cx, y - 23
                if abs(dx) <= 6 - dy * 2:
                    g = 0.6 - 0.07 * dx / 6 - 0.12 * dy
                    t.put(x, y, ton(CHENE[1], g + 0.02 * bruit(x, y, 72)))
    t.contour(cotes='bgd')
    return t.save('bibliotheque_bas.png')


def bibliotheque_etagere():
    """Une étagère (sous chaque rangée de livres) : 152 × 9, son dessus raccourci (4 rangées, plus clair vers
    l'avant), son chant (3 rangées), son ombre sur le fond (un voile)."""
    w = 152
    t = Toile(w, 9)
    for y in range(7):
        for x in range(w):
            g = [0.42, 0.56, 0.66, 0.74, 0.86, 0.6, 0.34][y]
            g += 0.03 * math.sin(x * 0.3 + 2 * doux(x, y, 73, 8)) + 0.02 * bruit(x, y, 74) + 0.06 * (1 - x / w)
            t.put(x, y, ton(CHENE_CLAIR[(x // 39) % 4], g))
            if y < 3:                                    # (le fond de l'étagère, dans l'ombre des livres)
                t.assombrit(x, y, 0.3 - 0.1 * y)
    for x in range(w):
        t.put(x, 7, (10, 12, 30), 120)
        t.put(x, 8, (10, 12, 30), 50)
    return t.save('bibliotheque_etagere.png')


def bibliotheque_livres():
    """La planche des dos (une case de BI_LIVRE par livre, dans l'ordre de BI_CUIRS) : le dos arrondi (la gauche
    éclairée, la droite dans l'ombre), sa coiffe et le haut des pages vus d'en haut, deux nerfs et deux filets dorés,
    une pièce de titre plus sombre (le nom s'y écrit) ; chacun sa hauteur. Puis une case de plus : la place vide (la
    poussière où le livre manque)."""
    cw, ch = BI_LIVRE
    t = Toile(cw * (len(BI_CUIRS) + 1), ch)
    for i, c in enumerate(BI_CUIRS):
        R = cuir(c, i)
        h = ch - (0, 3, 1, 5, 2, 0, 4, 1, 3, 2, 0, 5, 1, 4, 2, 3)[i]
        l = cw - 2 - (0, 2, 1, 0, 3, 1, 2, 0)[i % 8]
        x0, y0 = i * cw + (cw - l) // 2, ch - h
        for y in range(y0, ch):
            v = y - y0
            for u in range(l):
                x = x0 + u
                a = (u + 0.5) / l * 2 - 1                    # -1 : le bord gauche, 1 : le droit
                if v < 3:                                    # la coiffe et le haut des pages, vus d'en haut
                    if 1 <= u < l - 1 and v >= 1:
                        g = 0.92 - 0.12 * (u / l) - 0.08 * (v - 1) + 0.03 * bruit(x, v, 75)
                        t.put(x, y, ton(PAPIER, g))
                        if u % 2 == 0:
                            t.assombrit(x, y, 0.06)
                    else:
                        t.put(x, y, ton(R, 0.72 - 0.25 * max(0, a)))
                    continue
                g = 0.6 - 0.32 * a * abs(a) ** 0.3 + 0.03 * doux(u, v, 76 + i, 4) + 0.025 * bruit(x, v, 77)
                if a < -0.55:
                    g += 0.08
                yb = ch - 1 - y
                for n in (5, h - 9):                         # deux nerfs (un relief : le haut clair, le bas sombre)
                    if v == n:
                        g += 0.14
                    elif v == n + 1:
                        g -= 0.16
                gold = v in (3, 4) or yb in (1, 2)
                titre = 8 <= v <= h - 12 and 2 <= u < l - 2
                if titre:                                    # la pièce de titre, un cuir plus sombre et son filet
                    g -= 0.2
                    if v in (8, h - 12) or u in (2, l - 3):
                        gold = True
                if gold:
                    t.put(x, y, ton(LAITON, 0.78 - 0.34 * a + 0.04 * bruit(x, v, 78)))
                else:
                    t.put(x, y, ton(R, g))
                if yb == 0:
                    t.assombrit(x, y, 0.35)                  # le pied, contre l'étagère
        # le contour d'un pixel, sombre, autour du livre
        for y in range(y0, ch):
            for x in (x0 - 1, x0 + l):
                t.put(x, y, CONTOUR)
        for x in range(x0, x0 + l):
            t.put(x, y0 - 1, CONTOUR)
    # la place vide : un voile de poussière sur l'étagère et la trace laissée sur le fond
    x0 = len(BI_CUIRS) * cw
    for y in range(4, ch):
        for x in range(x0 + 2, x0 + cw - 2):
            k = 0.10 + 0.06 * bruit(x, y, 79) + (0.08 if y > ch - 4 else 0)
            t.put(x, y, (226, 214, 186), round(255 * k))
    return t.save('bibliotheque_livres.png')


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
        ('frigo_haut', frigo_haut), ('frigo_corps', frigo_corps), ('frigo_bas', frigo_bas), ('frigo_case', frigo_case),
        ('frigo_bac', frigo_bac),
        ('four_haut', four_haut), ('four_corps', four_corps), ('four_bas', four_bas), ('four_gueule', four_gueule),
        ('four_case', four_case), ('four_pelle', four_pelle),
        ('cuisine_haut', cuisine_haut), ('cuisine_corps', cuisine_corps), ('cuisine_bas', cuisine_bas),
        ('cuisine_case', cuisine_case), ('cuisine_vitre', cuisine_vitre),
        ('armoire_haut', armoire_haut), ('armoire_corps', armoire_corps), ('armoire_bas', armoire_bas),
        ('armoire_miroir', armoire_miroir), ('armoire_etagere', armoire_etagere),
        ('echecs_haut', echecs_haut), ('echecs_corps', echecs_corps), ('echecs_bas', echecs_bas),
        ('echecs_velours', echecs_velours), ('echecs_alveole', echecs_alveole), ('echecs_charniere', echecs_charniere),
        ('echecs_cases', echecs_cases), ('echecs_pieces', echecs_pieces), ('echecs_marques', echecs_marques),
        ('billard_haut', billard_haut), ('billard_corps', billard_corps), ('billard_bas', billard_bas),
        ('billard_ardoise', billard_ardoise), ('billard_table', bi_table), ('billard_boules', billard_boules),
        ('billard_queue', billard_queue),
        ('guitare_haut', guitare_haut), ('guitare_corps', guitare_corps), ('guitare_bas', guitare_bas),
        ('guitare_table', guitare_table), ('guitare_notes', guitare_notes), ('guitare_boutons', guitare_boutons),
        ('guitare_ecaille', guitare_ecaille),
        ('ardoise_haut', ardoise_haut), ('ardoise_corps', ardoise_corps), ('ardoise_bas', ardoise_bas),
        ('ardoise_etiquette', ardoise_etiquette), ('ardoise_podium', ardoise_podium),
        ('ardoise_medailles', ardoise_medailles), ('ardoise_pictos', ardoise_pictos),
        ('piano_haut', piano_haut), ('piano_corps', piano_corps), ('piano_bas', piano_bas),
        ('piano_table', piano_table), ('piano_enfonce', lambda: piano_table(True)),
        ('bibliotheque_haut', bibliotheque_haut), ('bibliotheque_corps', bibliotheque_corps),
        ('bibliotheque_bas', bibliotheque_bas), ('bibliotheque_etagere', bibliotheque_etagere),
        ('bibliotheque_livres', bibliotheque_livres),
    ]
    for nom, f in pieces:
        print(f'{nom} : {f()} couleurs')


if __name__ == '__main__':
    main()
