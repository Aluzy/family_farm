#!/usr/bin/env python3
"""Les icônes redessinées en 32 × 32 (la planche les garde telles quelles : js/ui/pixel-emoji.js les affiche à la
taille de l'icône). Le style « peint », tiré des planches de référence (fruits, légumes, plats) :
  - peu de couleurs : une palette courte par matière (6 à 8 tons, pas de dégradé lisse), environ 10 à 30 couleurs par
    dessin ; la couleur se pose par taches (un bruit lent de ~4 px), jamais pixel par pixel ;
  - des ombres qui tournent : chaque palette descend vers le lie-de-vin (l'olive pour les verts du style peint), les
    lumières vers l'orange et le crème ; un reflet petit et franc ;
  - un contour d'un pixel : noir pur côté ombre (en bas, à droite), le ton le plus sombre de la matière côté lumière
    (en haut, à gauche) ; beige autour de la vaisselle ; un liseré sombre là où une pièce passe devant une autre ;
  - pas d'ombre au sol ; le dessin remplit sa case (dessiné un peu plus grand, puis plus petit s'il ne tient pas :
    rien n'est jamais coupé) ;
  - la forme vraie de l'objet (sa silhouette, asymétrique, ce qui le fait reconnaître : anneaux de la carotte, creux
    de la pomme, pédoncule en étoile de la tomate) ; les objets longs en diagonale ; les ronds vus de trois quarts.
La lumière vient d'en haut à gauche, comme sur la carte.

Lot 1 : les fruits et les légumes ; lot 2 : les plats ; lot 3 : les poissons, les viandes, les laitages, les
ingrédients ; lot 4 : les ressources, les fleurs, le reste ; lot 5 : les graines (le sachet, les graines
d'arbres, les jeunes arbres) ; lot 6 : l'équipement et les matériaux d'artisan ; lot 7 : les pièces de construction ; lot 8 : les objets de la ferme et les machines. L'icône de l'objet (son emoji, icones.json) prend le fichier
hd_<objet>.png ; l'ancien dessin de 16 × 16 s'en va s'il ne sert plus.

Des fruits et des légumes ne sont pas dessinés ici : leur icône vient d'une planche de référence, découpée et ramenée
à 32 × 32 (scripts/icones/reference/<objet>.png, retouchée à la main là où les chiffres de la capture la
cachaient) ; elle est copiée telle quelle à la place du dessin.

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


def rampe(*cles, n=None):
    """Une palette courte : les couleurs clés et une nuance de plus (de 6 à 7 tons par matière, pas de dégradé)."""
    cles = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in cles]
    r, g, b = cles[0]   # (une ombre de plus, plus profonde, qui tire vers le lie-de-vin)
    cles = [(round(r * 0.62 + 14), round(g * 0.45), round(b * 0.6 + 16))] + cles
    return _rampe(cles, n or len(cles) + 1)


def hx(*h):
    """Des couleurs posées telles quelles (une palette de la planche de référence)."""
    return [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in h]


def tache(x, y, g, pas=4.0):
    """Un bruit lent, de 0 à 1 (des plaques de ~4 px) : la couleur se pose par taches, pas pixel par pixel."""
    x, y = x / pas, y / pas
    i, j = int(math.floor(x)), int(math.floor(y))
    fx, fy = x - i, y - j

    def h(a, b, f):
        return a + (b - a) * (f * f * (3 - 2 * f))
    v = lambda a, b: bruit(a, b, g) * 0.5 + 0.5   # noqa: E731
    return h(h(v(i, j), v(i + 1, j), fx), h(v(i, j + 1), v(i + 1, j + 1), fx), fy)


def ton(r, t):
    return tuple(_ton(r, max(0.0, min(1.0, t)))[:3]) + (255,)


def lumiere(nx, ny):
    nz = math.sqrt(max(0.0, 1 - nx * nx - ny * ny))
    return max(0.0, nx * L[0] + ny * L[1] + nz * L[2])


# Les matières : du plus sombre (froid) au plus clair (chaud).
ROUGE = rampe('#5a1410', '#a01e1c', '#d8302a', '#f24c32', '#ff8a5c', '#ffd4a4')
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
NOIR_PUR = (0, 0, 0, 255)


class Toile:
    def __init__(self):
        self.im = Image.new('RGBA', (W, W))
        self.px = self.im.load()
        self.vaisselle = set()   # (les pixels de la vaisselle : leur contour est clair)
        self.mat = {}            # (x, y) → (sa palette, son calque)
        self.k = 0

    def peindre(self, forme, r, grain=0.03, graine=0, base=0.12, pente=0.86, vaisselle=False, taches=None, pas=4.0,
                lisere=True):
        """forme(x, y) → (nx, ny) dans le volume, ou None : chaque pixel prend un ton de la palette r, selon la
        lumière et des taches lentes (`taches` : leur force ; par défaut, tirée du grain). `vaisselle` : une assiette,
        un bol… (son contour sera clair). `lisere` : un liseré sombre là où ce calque passe devant un autre, côté
        ombre (en bas, à droite)."""
        self.k += 1
        taches = 0.16 + 1.4 * grain if taches is None else taches
        neuf = []
        for y in range(W):
            for x in range(W):
                n = forme(16 + (x - M + 0.5 - 16) / Z[0], 16 + (y - M + 0.5 - 16) / Z[0])
                if n is None:
                    continue
                t = base + pente * lumiere(*n) ** 0.75 + taches * (tache(x, y, graine, pas) - 0.5)
                self.px[x, y] = tuple(r[max(0, min(len(r) - 1, int(t * len(r))))][:3]) + (255,)
                neuf.append((x, y))
                if vaisselle:
                    self.vaisselle.add((x, y))
                else:
                    self.vaisselle.discard((x, y))
        if lisere and not vaisselle:
            dedans = set(neuf)
            avant = {q: self.mat[q] for q in self.mat}
            for x, y in neuf:
                for dx, dy in ((1, 0), (0, 1)):
                    q = (x + dx, y + dy)
                    if q in avant and q not in dedans:
                        self.px[x, y] = tuple(r[0][:3]) + (255,)
        for q in neuf:
            self.mat[q] = (r, self.k)
        return self

    def point(self, x, y, r, t):
        x, y = round(16 + (x - 16) * Z[0]), round(16 + (y - 16) * Z[0])
        if -M <= x < N + M and -M <= y < N + M:
            self.px[x + M, y + M] = ton(r, t)

    def couleur(self, x, y, c):
        """Un pixel d'une couleur posée telle quelle."""
        x, y = round(16 + (x - 16) * Z[0] - 0.5), round(16 + (y - 16) * Z[0] - 0.5)
        if -M <= x < N + M and -M <= y < N + M:
            self.px[x + M, y + M] = tuple(c[:3]) + (255,)

    def plein(self, x, y):
        x, y = round(16 + (x - 16) * Z[0]), round(16 + (y - 16) * Z[0])
        return -M <= x < N + M and -M <= y < N + M and self.px[x + M, y + M][3] > 0

    def contour(self):
        """Un pixel autour : noir pur côté ombre (en bas, à droite), le ton le plus sombre de la matière côté lumière
        (en haut, à gauche) ; autour de la vaisselle, un beige clair. Pas d'ombre au sol."""
        px = self.px
        pts = [(x, y) for y in range(W) for x in range(W) if px[x, y][3]]
        cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        ajout = {}
        for y in range(W):
            for x in range(W):
                if px[x, y][3]:
                    continue
                v = [(i, j) for i, j in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                     if 0 <= i < W and 0 <= j < W and px[i, j][3]]
                if not v:
                    continue
                if all(q in self.vaisselle for q in v):
                    c = px[min(v, key=lambda q: sum(px[q][:3]))]
                    ajout[(x, y)] = (int(c[0] * 0.72), int(c[1] * 0.66), int(c[2] * 0.6), 255)
                    continue
                d = math.hypot(x - cx, y - cy) or 1
                if -((x - cx) + (y - cy)) * 0.7 / d > 0.25:   # (le côté de la lumière)
                    q = min(v, key=lambda q: sum(px[q][:3]))
                    pal = self.mat.get(q, (None,))[0]
                    c = pal[0] if pal else tuple(int(k * 0.45) for k in px[q][:3])
                    ajout[(x, y)] = tuple(c[:3]) + (255,)
                else:
                    ajout[(x, y)] = NOIR_PUR
        for (x, y), c in ajout.items():
            px[x, y] = c
        return self.case()

    def case(self):
        """La case de 32 × 32 : le dessin entier (contour compris), centré ; plus grand, il serait coupé : refusé.
        Un dessin qui touche le bord de la toile y a perdu un morceau (ce qui sort de la marge n'est pas peint) :
        refusé aussi, il sera redessiné plus petit."""
        x0, y0, x1, y1 = self.im.getbbox()
        if x0 <= 0 or y0 <= 0 or x1 >= W or y1 >= W:
            raise ValueError('le dessin touche le bord de la toile')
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
            tt = 0.25 + 0.6 * lumiere(d / max(w, .5) * -uy * 0.7, d / max(w, .5) * ux * 0.7) + 0.2 * (tache(x, y, 21, 2.5) - 0.5)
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


# ---------- lot 2 : les plats ----------

BLANC = rampe('#a08460', '#d8c4a0', '#f2e8d4', '#fdf8ee', '#ffffff')   # (la faïence : blanc chaud)
CROUTE = rampe('#4a2208', '#8a4a14', '#c47a26', '#e8a63c', '#f8d070', '#fff4c4')
OEUF = rampe('#7a5210', '#c4941e', '#f0c83a', '#ffe470', '#fff8c8')
CHOCO = rampe('#1a0c06', '#3a1c0c', '#5e3216', '#8a5428', '#c4905a')
AMBRE = rampe('#4a2006', '#9a4e0e', '#d8861e', '#f4b440', '#ffe49a')
VERRE = rampe('#3a5a6a', '#7aa2b2', '#b8d8e2', '#e2f2f6', '#ffffff')
POISSON = rampe('#2a3a4a', '#4e6a7e', '#8aa2b2', '#c4d4dc', '#f2f8fa')
ROSE = rampe('#7a2a3a', '#c4506a', '#ec8ca0', '#ffc4cc', '#fff0f2')
VIANDE = rampe('#3a0c0e', '#7a1e1c', '#b8463a', '#e08070', '#fcc4b4')
POULET = rampe('#4a1e08', '#8c3e12', '#c86a22', '#eca040', '#fcd27a', '#fff0c8')
FROMAGE = rampe('#6a4a0c', '#b4861c', '#e8bc38', '#ffe070', '#fff6c0')


def plat(cx, cy, rx, ry, pente=0.35):
    """Une surface à plat, vue d'en haut à 45° (un liquide, une garniture) : éclairée presque uniformément."""
    def f(x, y):
        nx, ny = (x - cx) / rx, (y - cy) / ry
        return (nx * pente, -0.45 + ny * 0.25) if nx * nx + ny * ny <= 1 else None
    return f


def coupe(f, y0=None, y1=None):
    return lambda x, y: f(x, y) if (y0 is None or y >= y0) and (y1 is None or y <= y1) else None


def taches(t, r, pts, clair=0.8):
    for x, y in pts:
        t.point(x, y, r, clair)
        t.point(x + 1, y, r, clair - 0.3)
        t.point(x, y + 1, r, clair - 0.4)


def vapeur(t):
    pass   # (la vapeur : un pixel isolé prend le contour et fait des losanges ; pas de vapeur)


def assiette(t, cy=23, rx=15, ry=10.8):
    """L'assiette, vue de haut à 45° (presque ronde), son marli marqué d'un filet."""
    t.peindre(plat(16, cy, rx, ry, 0.55), BLANC, base=0.45, pente=0.55, grain=0.01, vaisselle=True)
    t.peindre(plat(16, cy - 0.5, rx - 3.6, ry - 2.8, 0.2), BLANC, base=0.62, pente=0.38, grain=0.01, vaisselle=True)
    for k in range(0, 360, 4):
        a = math.radians(k)
        t.point(round(16 + (rx - 2.2) * math.cos(a)), round(cy - 0.3 + (ry - 1.8) * math.sin(a)), CREME, 0.6)


def bol(t, liseré=BLEU, contenu=None, grain=0.05):
    """Un bol en faïence (blanc chaud, un liseré de couleur), son contenu à ras bord."""
    t.peindre(coupe(boule(16, 16, 14.5, 13), y0=15), BLANC, base=0.3, pente=0.7, vaisselle=True)
    t.peindre(plat(16, 15, 14.5, 7.2, 0.6), BLANC, base=0.6, pente=0.35, vaisselle=True)
    if contenu:
        t.peindre(plat(16, 15.3, 12.2, 5.6), contenu, grain=grain, base=0.4, pente=0.6)
    for x in range(3, 30):
        y = 22 + round(2.4 * math.sin((x - 3) / 26 * math.pi))
        t.point(x, y, liseré, 0.55 if x < 16 else 0.4)
        t.point(x, y + 1, liseré, 0.35)


def bocal(t, contenu, couvercle=ROUGE, morceaux=None):
    def corps(x, y):
        nx = (x - 16) / 10.5
        return (nx * 0.9, 0.1) if abs(nx) <= 1 and 10 <= y <= 30 and not (abs(nx) > 0.86 and y > 28.5) else None
    t.peindre(corps, VERRE, base=0.3, pente=0.6)
    t.peindre(lambda x, y: (lambda n: n if n and y >= 13 and abs(x - 16) <= 8.6 else None)(corps(x, y)), contenu,
              grain=0.06, base=0.2, pente=0.75)
    for x, y in morceaux or []:
        taches(t, *x) if False else None
    t.peindre(lambda x, y: ((x - 16) / 11 * 0.8, -0.2) if abs(x - 16) <= 11 and 5 <= y <= 9.5 else None, couvercle,
              base=0.2, pente=0.8)
    for x in range(6, 27, 2):
        t.point(x, 9, couvercle, 0.15)
    for y in range(14, 28):
        t.point(9, y, VERRE, 1.0)


def tasse(t, r, liquide):
    t.peindre(coupe(boule(14.5, 19, 11, 11), y0=15), r, base=0.2)
    t.peindre(plat(14.5, 15, 10.5, 3.2), liquide, base=0.3, pente=0.6)
    for a in range(0, 360, 12):   # l'anse
        x, y = 26 + 3.4 * math.cos(math.radians(a)), 21 + 3.6 * math.sin(math.radians(a))
        if x > 25:
            t.point(round(x), round(y), r, 0.5 + 0.3 * math.sin(math.radians(a)))


def verre(t, liquide, paille=ROUGE):
    def corps(x, y):
        w = 7 + (y - 6) * 0.12
        nx = (x - 16) / w
        return (nx * 0.9, 0.05) if abs(nx) <= 1 and 6 <= y <= 30 else None
    t.peindre(corps, VERRE, base=0.4, pente=0.5)
    t.peindre(lambda x, y: (lambda n: n if n and y >= 11 and abs(x - 16) < 6.4 + (y - 6) * 0.12 else None)(corps(x, y)),
              liquide, base=0.25, pente=0.7)
    for k in range(9):
        t.point(19 + k // 3, 9 - k, paille, 0.6)
    for y in range(12, 28):
        t.point(11, y, VERRE, 1.0)


def tarte(t, garniture, deco=None):
    t.peindre(plat(16, 21, 15.5, 10.5, 0.6), CROUTE, base=0.25, pente=0.75, grain=0.05, graine=41)
    t.peindre(plat(16, 20, 12, 7.6), garniture, base=0.4, pente=0.6, grain=0.06)
    for k in range(0, 360, 24):   # le bord festonné
        a = math.radians(k)
        t.point(round(16 + 14 * math.cos(a)), round(21 + 9.4 * math.sin(a)), CROUTE, 0.95)
    if deco:
        deco(t)


def pain():
    t = Toile().peindre(boule(16, 18, 14.5, 10.5), CROUTE, grain=0.04, graine=44, base=0.12, pente=0.88)
    for k in (-1, 0, 1):   # les grignes
        for i in range(-4, 5):
            x, y = 16 + k * 8 + i, 15 + abs(k) - i // 2
            t.point(x, y, CROUTE, 0.98 if i < 0 else 0.4)
            t.point(x, y + 1, CROUTE, 0.3)
    for x, y in ((7, 18), (12, 22), (19, 21), (24, 18), (15, 11), (22, 13)):   # la farine
        t.point(x, y, CREME, 1.0)
    return t.contour()


def pain_ail():
    t = Toile().peindre(fuseau(4, 24, 28, 10, 4.6, 4.6), CROUTE, graine=31, base=0.12)
    for k in range(4):
        x, y = 8 + k * 5, 21 - k * 3
        for i in range(3):
            t.point(x + i, y - i, CROUTE, 0.92)
    taches(t, VERT, [(10, 17), (17, 13), (22, 11)], 0.7)
    return t.contour()


def pain_epices():
    def miche(x, y):
        nx, ny = (x - 16) / 13, (y - 19) / 8
        return (nx * 0.8, ny * 0.8) if abs(nx) <= 1 and abs(ny) <= 1 else None
    t = Toile().peindre(miche, CHOCO, graine=32, base=0.35, pente=0.65)
    t.peindre(plat(16, 12, 13, 2.6), CHOCO, base=0.55, pente=0.4)
    taches(t, AMBRE, [(9, 12), (15, 11), (21, 12), (12, 18), (19, 20)], 0.9)
    return t.contour()


def omelette(champis=False):
    t = Toile()
    assiette(t)
    t.peindre(coupe(boule(16, 20, 11.5, 8), y1=24), OEUF, base=0.25, pente=0.75, graine=33)
    reflet(t, OEUF, ((10, 15), (11, 14), (12, 14)))
    taches(t, VERT, [(12, 17), (19, 19)], 0.6)
    if champis:
        taches(t, BRUN, [(10, 20), (16, 16), (21, 20)], 0.6)
    return t.contour()


def soupe(contenu, morceaux, couleur_bol=BLEU, fumee=False):
    t = Toile()
    bol(t, couleur_bol, contenu)
    for r, pts in morceaux:
        taches(t, r, pts)
    if fumee:
        vapeur(t)
    return t.contour()


def gratin():
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 15 * 0.8, 0.2) if abs(x - 16) <= 15 and 16 <= y <= 27 else None, ROUGE, base=0.2)
    t.peindre(plat(16, 16, 14, 5), FROMAGE, base=0.35, pente=0.65, grain=0.08, graine=34)
    taches(t, CROUTE, [(9, 15), (15, 13), (21, 16), (12, 18), (19, 18)], 0.35)
    return t.contour()


def salade():
    t = Toile()
    bol(t, BLANC, VERT, grain=0.12)
    for cx, cy in ((11, 15), (19, 14), (15, 19)):
        t.peindre(plat(cx, cy, 3.4, 2.4), ROUGE, base=0.5, pente=0.5)
        t.point(cx, cy, JAUNE, 0.8)
    return t.contour()


def quiche():
    t = Toile()
    tarte(t, OEUF, lambda t: taches(t, VERT_SOMBRE, [(10, 20), (15, 18), (20, 21), (13, 23), (19, 23)], 0.55))
    return t.contour()


def tarte_fruits(garniture, fruit):
    def fruits(t):
        for cx, cy in ((11, 17), (16, 15), (21, 17), (9, 21), (14, 21), (19, 21), (23, 22), (16, 25), (11, 24),
                       (21, 25)):
            t.peindre(boule(cx, cy, 2.8, 2.6), fruit, base=0.2, pente=0.85)
            t.point(cx - 1, cy - 1, fruit, 1.0)
    t = Toile()
    tarte(t, garniture, fruits)
    return t.contour()


def tarte_pommes():
    t = Toile()
    def lamelles(t):
        for k in range(-4, 5):
            for i in range(-3, 4):
                t.point(16 + k * 2 + i // 3, 21 + i, AMBRE, 0.85 if i < 0 else 0.55)
    tarte(t, AMBRE, lamelles)
    return t.contour()


def fromage_frais():
    t = Toile()
    t.peindre(plat(16, 25, 14, 5, 0.6), BLEU, base=0.4, pente=0.6)
    t.peindre(coupe(boule(16, 19, 10, 8), y1=25), BLANC, base=0.35, pente=0.7, grain=0.04, graine=35)
    for x in range(9, 24, 3):
        t.point(x, 17 + (x % 2), BLANC, 0.5)
    return t.contour()


def chope():
    t = Toile()
    def corps(x, y):
        nx = (x - 14) / 9
        return (nx * 0.9, 0.05) if abs(nx) <= 1 and 9 <= y <= 30 else None
    t.peindre(corps, AMBRE, base=0.25, pente=0.75)
    t.peindre(coupe(boule(14, 9, 10, 5), y1=11), BLANC, base=0.45, pente=0.6)
    for a in range(0, 360, 10):
        x, y = 25 + 3.6 * math.cos(math.radians(a)), 20 + 5 * math.sin(math.radians(a))
        if x > 24:
            t.point(round(x), round(y), VERRE, 0.6)
    for y in range(13, 28, 4):
        t.point(9, y, AMBRE, 1.0)
    return t.contour()


def creme(r, deco):
    t = Toile()
    t.peindre(coupe(boule(16, 18, 12, 10), y0=18), BLANC, base=0.3)
    t.peindre(plat(16, 18, 11.4, 4), r, base=0.45, pente=0.5)
    taches(t, *deco)
    return t.contour()


def poisson_grille():
    t = Toile()
    assiette(t)
    t.peindre(fuseau(5, 20, 24, 20, 2.5, 6.4, 0.55), POISSON, base=0.25, graine=36)
    t.peindre(lambda x, y: (0.3, 0.0) if 24 <= x <= 29 and abs(y - 20) <= (x - 23) * 1.1 else None, POISSON, base=0.3)
    for x in (10, 14, 18):
        for i in range(5):
            t.point(x + i, 17 + i, CHOCO, 0.25)
    t.point(8, 19, NOIR, 0.05)
    return t.contour()


def raclette():
    t = Toile()
    assiette(t)
    for cx in (11, 20):
        t.peindre(boule(cx, 22, 4.6, 3.4), PATATE, base=0.25)
    t.peindre(coupe(boule(16, 17, 9, 6), y1=21), FROMAGE, base=0.4, pente=0.6)
    for x in (10, 14, 18, 22):
        for y in range(20, 23 + x % 3):
            t.point(x, y, FROMAGE, 0.75)
    return t.contour()


def quenelle():
    t = Toile()
    assiette(t)
    t.peindre(plat(16, 23, 12, 4.4, 0.3), ROSE, base=0.2, pente=0.5)
    for cx in (11, 21):
        t.peindre(boule(cx, 20, 5.6, 3.6), CREME, base=0.2, pente=0.8)
    return t.contour()


def ragout():
    return soupe(CHOCO, [(VIANDE, [(10, 16), (17, 15), (21, 18)]), (ORANGE, [(13, 19), (19, 17)]),
                         (VERT, [(15, 15)])], couleur_bol=CROUTE)


def poivrons_farcis():
    t = Toile()
    assiette(t)
    for cx in (11, 21):
        t.peindre(coupe(boule(cx, 19, 6, 5.4), y0=17), ROUGE, base=0.2)
        t.peindre(plat(cx, 17, 5.6, 2.2), BRUN, base=0.4, pente=0.6, grain=0.1)
        tige(t, [(cx, 13), (cx + 1, 16)], VERT, 0.6)
    return t.contour()


def roti_boeuf():
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 15 * 0.6, 0.2) if abs(x - 16) <= 15 and 22 <= y <= 27 else None, TIGE, base=0.35)
    t.peindre(coupe(boule(13, 18, 10, 7), y1=23), CROUTE, base=0.12, pente=0.8, graine=37)
    for x in range(20, 27, 3):   # les tranches
        t.peindre(lambda xx, yy, x=x: (0.2, 0.1) if abs(xx - x - 1) <= 1.2 and 14 <= yy <= 23 else None, VIANDE, base=0.5)
    return t.contour()


def poulet_roti():
    t = Toile()
    assiette(t)
    t.peindre(coupe(boule(15, 18, 11.5, 9.5), y1=26), POULET, base=0.15, pente=0.85, grain=0.04, graine=40)
    t.peindre(fuseau(23, 15, 28, 10, 3.2, 2.2), POULET, base=0.2, pente=0.8)   # la cuisse
    for x, y in ((28, 9), (29, 8)):
        t.point(x, y, CREME, 0.98)
    reflet(t, POULET, ((9, 13), (10, 12), (11, 12), (10, 13)))
    for x, y in ((14, 14), (18, 16), (12, 19), (20, 20), (16, 21)):   # les herbes
        t.point(x, y, VERT, 0.55)
    for x, y in ((6, 24), (7, 24), (25, 26), (26, 25)):   # l'ail rôti
        t.point(x, y, CREME, 0.9)
    return t.contour()


DESSINS.update({
    'pain': pain, 'omelette': omelette, 'omelette_champignons': lambda: omelette(True),
    'ratatouille': lambda: soupe(ROUGE, [(VERT_SOMBRE, [(10, 16), (19, 17)]), (VIOLET, [(15, 15)]), (JAUNE, [(13, 19)])],
                                 couleur_bol=CROUTE, fumee=False),
    'gratin_patates': gratin,
    'compote': lambda: soupe(POIRE, [(AMBRE, [(12, 16), (18, 17)])], couleur_bol=BLANC, fumee=False),
    'jus_fruits': lambda: (lambda t: (verre(t, ROUGE, JAUNE), t.contour())[1])(Toile()),
    'tarte_pommes': tarte_pommes,
    'soupe_legumes': lambda: soupe(VERT, [(ORANGE, [(10, 16), (18, 15), (14, 19)]), (VERT_SOMBRE, [(21, 18)])]),
    'salade_tomates': salade, 'quiche_epinards': quiche, 'fromage_frais': fromage_frais,
    'riz_au_lait': lambda: soupe(CREME, [(CROUTE, [(11, 16), (17, 15), (20, 18), (14, 19)])], couleur_bol=ROSE,
                                 fumee=False),
    'pain_ail': pain_ail, 'tarte_fraises': lambda: tarte_fruits(CREME, ROUGE),
    'confiture_fraises': lambda: (lambda t: (bocal(t, ROUGE, BLANC), t.contour())[1])(Toile()),
    'chocolat_chaud': lambda: (lambda t: (tasse(t, ROUGE, BRUN), t.contour())[1])(Toile()),
    'cafe_boisson': lambda: (lambda t: (tasse(t, BLANC, CHOCO), t.contour())[1])(Toile()),
    'creme_vanille': lambda: creme(CREME, (CHOCO, [(12, 17), (17, 18), (20, 16)], 0.3)),
    'biere_artisanale': chope,
    'bocal_legumes': lambda: (lambda t: (bocal(t, ORANGE, VERT), taches(t, VERT, [(12, 17), (18, 21), (14, 25)]),
                                         t.contour())[2])(Toile()),
    'poisson_grille': poisson_grille, 'raclette': raclette,
    'creme_marrons': lambda: (lambda t: (bocal(t, BRUN, CROUTE), t.contour())[1])(Toile()),
    'tarte_myrtilles': lambda: tarte_fruits(BLEU, BLEU),
    'pain_epices': pain_epices,
    'mayonnaise': lambda: (lambda t: (bocal(t, OEUF, BLANC), t.contour())[1])(Toile()),
    'quenelle_poisson': quenelle, 'ragout': ragout, 'poivrons_farcis': poivrons_farcis,
    'roti_boeuf': roti_boeuf, 'poulet_roti_ail': poulet_roti,
})


# ---------- les plats, retouchés à la main dans le style peint ----------
# (les matières des plats en palettes courtes et posées ; la vaisselle et les contenants redessinés : ces noms
# remplacent ceux du lot 2, que les dessins des plats appellent)

BLANC = hx('#5a4a52', '#9a8a88', '#cfc2b0', '#ece2cc', '#fbf6e8', '#ffffff')
CROUTE = hx('#4f142e', '#7f2115', '#a94b19', '#c66f39', '#e2a732', '#f7ce6e', '#fdf0b0')
OEUF = hx('#6a3a10', '#a36514', '#d19b05', '#f6ab09', '#ffde24', '#fff88f')
CHOCO = hx('#1c1018', '#2e1a1c', '#502a31', '#6e3e2a', '#96583c', '#c88a5e')
AMBRE = hx('#4f142e', '#8f3328', '#c66f39', '#e2a732', '#f6c84a', '#fff0a0')
VERRE = hx('#2a3a4e', '#5a7a92', '#8eacc7', '#c8dcea', '#f0f8ff')
VIANDE = hx('#3a0c1e', '#4f142e', '#792020', '#ab3b48', '#d15c73', '#f3a0a8')
POULET = hx('#4f142e', '#7f2115', '#a94b19', '#c66f39', '#e2a732', '#f7ce6e', '#fff0c8')
FROMAGE = hx('#7a4a10', '#c4941e', '#e2a732', '#f6d84a', '#fff4a0', '#fffbe0')
ROSE = hx('#5e2139', '#a91e48', '#d15c73', '#f3a0a8', '#fbd0d4', '#fff0f2')
SAUCE = hx('#4f142e', '#792020', '#bb2a2a', '#e5302a', '#fa572e', '#fc7c5f')
FILET = hx('#27375d', '#375b81', '#6285a7')


def taches(t, r, pts, clair=0.8):
    """Des morceaux : une petite motte de 2 × 2, son coin éclairé, son bas dans l'ombre."""
    for x, y in pts:
        t.point(x, y, r, clair + 0.1)
        t.point(x + 1, y, r, clair - 0.15)
        t.point(x, y + 1, r, clair - 0.25)
        t.point(x + 1, y + 1, r, clair - 0.45)


def assiette(t, cy=23, rx=15, ry=10.8):
    """L'assiette, vue de haut à 45° : le marli clair, un filet bleu, le fond un peu creusé ; le bord avant épais."""
    t.peindre(coupe(boule(16, cy + 1.2, rx, ry), y0=cy), BLANC, base=0.2, pente=0.6, taches=0.06, vaisselle=True)
    t.peindre(plat(16, cy, rx, ry, 0.55), BLANC, base=0.5, pente=0.5, taches=0.08, vaisselle=True, graine=50)
    t.peindre(plat(16, cy - 0.4, rx - 3.8, ry - 3.0, -0.25), BLANC, base=0.42, pente=0.4, taches=0.08, vaisselle=True,
              graine=51)
    for k in range(0, 360, 3):   # (le filet du marli)
        a = math.radians(k)
        t.couleur(16 + (rx - 1.9) * math.cos(a), cy + (ry - 1.5) * math.sin(a), FILET[1 if 60 < k < 200 else 2])


def bol(t, liseré=FILET, contenu=None, grain=0.05):
    """Un bol en faïence : la panse arrondie, le bord clair, un liseré peint ; le contenu à ras bord, en taches."""
    t.peindre(coupe(boule(16, 15.5, 14.8, 14), y0=15), BLANC, base=0.12, pente=0.85, taches=0.1, vaisselle=True,
              graine=52)
    t.peindre(plat(16, 15, 14.8, 7.2, 0.6), BLANC, base=0.62, pente=0.3, taches=0.04, vaisselle=True, graine=53)
    if contenu:
        t.peindre(plat(16, 15.3, 12.4, 5.6, 0.4), contenu, base=0.38, pente=0.55, taches=0.28, graine=54, pas=3)
    for x in range(3, 30):   # (le liseré peint)
        y = 22.5 + 2.6 * math.sin((x - 3) / 26 * math.pi)
        if t.plein(x, y):
            t.point(x, y, liseré, 0.75 if x < 16 else 0.45)
            t.point(x, y + 1, liseré, 0.3)


def rond_bas(x, y, x0, x1, y0, y1, r):
    """Dans un rectangle aux coins du bas arrondis (rayon r) ?"""
    if not (x0 <= x <= x1 and y0 <= y <= y1):
        return False
    for cx in (x0 + r, x1 - r):
        cy = y1 - r
        if y > cy and (x - cx) * (1 if cx > 16 else -1) > 0 and math.hypot(x - cx, y - cy) > r:
            return False
    return True


def bocal(t, contenu, couvercle=SAUCE, morceaux=None):
    """Un bocal de verre au bas bien arrondi : le contenu vu à travers, deux reflets en long ; le couvercle de tissu
    vu de haut à 45° (son dessus, ses carreaux) et noué d'une ficelle sur sa face avant."""
    def corps(x, y):
        if not rond_bas(x, y, 5, 27, 11, 30.5, 6):
            return None
        return ((x - 16) / 11 * 0.9, max(0.0, (y - 24) / 7) * 0.6)
    t.peindre(corps, VERRE, base=0.3, pente=0.6, taches=0.05, graine=55)

    def dedans(x, y):
        return corps(x, y) if rond_bas(x, y, 6.8, 25.2, 13.5, 28.8, 4.6) else None
    t.peindre(dedans, contenu, base=0.12, pente=0.85, taches=0.22, graine=56, pas=3)
    t.peindre(plat(16, 13.6, 9.2, 1.6, 0.3), contenu, base=0.6, pente=0.3, graine=59)   # (le dessus du contenu)
    for y in range(14, 27):   # (les reflets du verre)
        t.couleur(8, y, VERRE[4])
        if 15 < y < 22:
            t.couleur(9.5, y, VERRE[3])
    t.peindre(lambda x, y: ((x - 16) / 12 * 0.7, 0.3) if abs(x - 16) <= 11.6 and 5.5 <= y <= 10.5 else None,
              couvercle, base=0.12, pente=0.8, taches=0.12, graine=57)   # (la face avant du tissu)
    t.peindre(plat(16, 5.4, 11.6, 3.0, 0.5), couvercle, base=0.5, pente=0.45, taches=0.1, graine=58)   # (le dessus)
    for i in range(-3, 4):   # (les carreaux du dessus, en perspective)
        for j in (-1, 1):
            x, y = 16 + i * 3.2 + j * 0.8, 5.4 + j * 1.2
            if t.plein(x, y) and (i + j) % 2 == 0:
                t.point(x, y, couvercle, 0.95)
                t.point(x + 1, y, couvercle, 0.85)
    for x in range(5, 28, 3):   # (les carreaux de la face avant)
        t.point(x, 8.5, couvercle, 0.25)
    for x in range(4, 29):   # (la ficelle)
        t.point(x, 10, CROUTE, 0.62 if x < 16 else 0.45)


def tasse(t, r, liquide):
    """Une tasse : la panse, le liquide vu d'en haut avec son reflet, l'anse ronde."""
    for a in range(-80, 90, 6):   # (l'anse, derrière)
        for e in (0, 0.9):
            x = 25 + (3.6 - e) * math.cos(math.radians(a))
            y = 20.5 + (4.2 - e) * math.sin(math.radians(a))
            t.point(x, y, r, 0.6 - 0.3 * math.sin(math.radians(a)) - 0.2 * e)
    t.peindre(coupe(boule(14.5, 18, 11.5, 12), y0=14.5), r, base=0.12, pente=0.9, taches=0.1, vaisselle=r is BLANC,
              graine=58)
    t.peindre(plat(14.5, 14.5, 11.5, 3.8, 0.5), r, base=0.6, pente=0.3, vaisselle=r is BLANC, graine=59)
    t.peindre(plat(14.5, 14.8, 9.8, 2.8, 0.3), liquide, base=0.25, pente=0.6, taches=0.12, graine=60)
    for x in (9, 10, 11):   # (le reflet sur le liquide)
        t.point(x, 14, liquide, 0.95)


def verre(t, liquide, paille=SAUCE):
    """Un verre droit : le jus à travers le verre, deux reflets, une paille."""
    def corps(x, y):
        w = 7.4 + (y - 6) * 0.1
        nx = (x - 16) / w
        return (nx * 0.9, 0.05) if abs(nx) <= 1 and 6 <= y <= 30 else None
    for k in range(10):   # (la paille, derrière le bord)
        t.point(19 + k * 0.45, 10 - k, paille, 0.7 if k % 3 else 0.35)
    t.peindre(corps, VERRE, base=0.35, pente=0.5, taches=0.05, graine=61)
    t.peindre(lambda x, y: (lambda n: n if n and y >= 10.5 and abs(x - 16) < 6.6 + (y - 6) * 0.1 else None)(corps(x, y)),
              liquide, base=0.12, pente=0.85, taches=0.2, graine=62)
    t.peindre(plat(16, 10.8, 6.6, 1.5, 0.3), liquide, base=0.65, pente=0.3, graine=63)
    for y in range(12, 28):
        t.couleur(10.5, y, VERRE[4])
        if 14 < y < 20:
            t.couleur(12, y, VERRE[3])


def tarte(t, garniture, deco=None):
    """Une tarte vue de haut à 45° : la croûte épaisse au bord avant, le bord festonné doré, la garniture."""
    t.peindre(coupe(boule(16, 22.2, 15.5, 10.5), y0=21), CROUTE, base=0.08, pente=0.85, taches=0.12, graine=41)
    t.peindre(plat(16, 21, 15.5, 10.5, 0.6), CROUTE, base=0.35, pente=0.7, taches=0.18, graine=42)
    t.peindre(plat(16, 20.3, 12, 7.6, 0.3), garniture, base=0.35, pente=0.6, taches=0.24, graine=43, pas=3)
    for k in range(0, 360, 20):   # (le bord festonné : des bourrelets dorés)
        a = math.radians(k)
        x, y = 16 + 13.8 * math.cos(a), 21 + 9.2 * math.sin(a)
        t.point(x, y, CROUTE, 0.98)
        t.point(x + 1, y, CROUTE, 0.7)
    if deco:
        deco(t)


def chope():
    """Une chope de bière au bas arrondi, l'anse à droite ; la mousse vue de haut à 45° (son dessus bombé, ses bulles),
    qui déborde un peu sur l'avant."""
    t = Toile()
    for a in range(-80, 90, 5):   # (l'anse)
        for e in (0, 0.9, 1.8):
            x = 22 + (5.2 - e) * math.cos(math.radians(a))
            y = 20 + (6 - e) * math.sin(math.radians(a))
            t.point(x, y, VERRE, 0.65 - 0.3 * math.sin(math.radians(a)) - 0.12 * e)

    def corps(x, y):
        if not rond_bas(x + 3, y, 7, 25, 10, 30.5, 5):   # (centré sur x = 13)
            return None
        return ((x - 13) / 9 * 0.9, max(0.0, (y - 25) / 6) * 0.6)
    t.peindre(corps, AMBRE, base=0.12, pente=0.85, taches=0.2, graine=75)
    for y in range(13, 27):   # (le verre épais : deux reflets)
        t.couleur(6.5, y, AMBRE[5])
        if 14 < y < 21:
            t.couleur(8, y, AMBRE[4])
    for x, y in ((10, 22), (15, 18), (12, 26), (17, 24)):   # (des bulles qui montent)
        t.couleur(x, y, AMBRE[4])
    t.peindre(lambda x, y: (0.0, 0.35) if abs(x - 13) <= 10.4 and 7.5 <= y <= 11.5 else None, BLANC, base=0.25,
              pente=0.6, taches=0.12, graine=76)   # (le bord de mousse, devant)
    for x, h in ((6, 3), (15, 2), (20, 4)):   # (la mousse qui coule)
        t.peindre(fuseau(x, 11, x, 11 + h, 1.4, 1.1), BLANC, base=0.3, pente=0.6, graine=77 + x)
    t.peindre(plat(13, 7.2, 10.4, 4.0, 0.5), BLANC, base=0.55, pente=0.45, taches=0.12, graine=80)   # (le dessus)
    for x, y in ((8, 7), (12, 6), (16, 7.5), (19, 6.5), (10, 9), (14, 9)):   # (les bulles du dessus)
        t.point(x, y, BLANC, 0.3)
        t.point(x - 1, y - 1, BLANC, 1.0)
    return t.contour()


def gratin():
    """Un plat à gratin ovale en terre cuite, ses oreilles, le dessus doré et bruni par plaques."""
    t = Toile()
    for x in (2.5, 29.5):   # (les oreilles)
        t.peindre(boule(x, 19, 2.4, 1.6), CROUTE, base=0.2, pente=0.8, graine=64)
    t.peindre(coupe(boule(16, 19.5, 14, 10), y0=18), SAUCE, base=0.05, pente=0.75, taches=0.1, graine=65)
    t.peindre(plat(16, 18, 14, 8.6, 0.5), SAUCE, base=0.35, pente=0.6, graine=66)
    t.peindre(plat(16, 17.6, 11.8, 6.6, 0.3), FROMAGE, base=0.3, pente=0.6, taches=0.3, graine=67, pas=2.5)
    taches(t, CROUTE, [(9, 15), (15, 13), (21, 16), (12, 19), (19, 19), (24, 18)], 0.45)
    return t.contour()


def roti_boeuf():
    """Un rôti sur sa planche : la croûte brune ficelée, les tranches roses devant."""
    t = Toile()
    t.peindre(coupe(boule(16, 23.5, 15.5, 6.5), y0=22), CHOCO, base=0.25, pente=0.6, taches=0.1, graine=68)
    t.peindre(plat(16, 22.5, 15.5, 6, 0.4), CHOCO, base=0.55, pente=0.35, taches=0.15, graine=69)
    t.peindre(fuseau(4, 18, 19, 15, 6.4, 6.0), CROUTE, base=0.06, pente=0.9, taches=0.25, graine=70)
    for x in (7, 11, 15):   # (la ficelle)
        for y in range(10, 23):
            if t.plein(x, y):
                t.point(x, y, BLANC, 0.75 if y < 15 else 0.4)
    for k, x in enumerate((20, 23.5, 27)):   # (les tranches, rosées au cœur)
        t.peindre(boule(x, 19 + k * 0.6, 2.4, 5.4), VIANDE, base=0.25 + 0.05 * k, pente=0.7, taches=0.1,
                  graine=71 + k)
        t.point(x - 1, 18, VIANDE, 0.95)
    return t.contour()


def pain_epices():
    """Un pain d'épices : le dessus bombé et luisant, la tranche coupée devant, plus claire, ses amandes."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 14 * 0.6, 0.35) if abs(x - 16) <= 13.5 and 16 <= y <= 27 else None, CHOCO,
              base=0.25, pente=0.7, taches=0.18, graine=72)
    t.peindre(coupe(boule(16, 16.5, 13.5, 6.4), y1=17), CHOCO, base=0.35, pente=0.75, taches=0.2, graine=73)
    t.peindre(lambda x, y: (0.0, 0.2) if 20 <= x <= 29.5 and 16.5 <= y <= 27 else None, AMBRE, base=0.18,
              pente=0.7, taches=0.25, graine=74, pas=2)
    for x, y in ((8, 13), (13, 11.5), (18, 12), (11, 15), (16, 14.5)):   # (les amandes)
        t.point(x, y, BLANC, 0.95)
        t.point(x + 1, y, BLANC, 0.6)
    return t.contour()


DESSINS.update({'gratin_patates': gratin, 'roti_boeuf': roti_boeuf, 'pain_epices': pain_epices,
                 'biere_artisanale': chope})


# ---------- lot 3 : les poissons, les viandes, les laitages, les ingrédients ----------

ARGENT = rampe('#2a3240', '#55657a', '#8ea0b4', '#c8d6e2', '#f6fbff')
TRUITE = rampe('#2a3620', '#556a3a', '#8a9a5a', '#c4c88a', '#f4f0cc')
SAUMON = rampe('#6a2a1a', '#b4503a', '#e8805a', '#ffb48a', '#ffe8d4')
OR = rampe('#4a3408', '#8a6a14', '#c8a02a', '#f0d258', '#fff6b8')
GRAS = rampe('#a08060', '#d8bc98', '#f2e2c8', '#fdf6ea', '#ffffff')
LAIT = rampe('#9a8a74', '#d0c4b0', '#efe8dc', '#fbf8f2', '#ffffff')
CROUTE_GRISE = rampe('#3a3430', '#6a6058', '#9a9084', '#c8c0b2', '#ece6da')
MIEL = rampe('#4a2004', '#9a4e08', '#dc8a14', '#f8c040', '#fff0a0')
OLIVE = rampe('#2a3008', '#5a6414', '#949a2a', '#cacc5a', '#f4f2a8')
CAFE = rampe('#1a0e06', '#3e220e', '#683c1a', '#94602c', '#c89258')
TOILE = rampe('#5a4228', '#957048', '#c8a46e', '#e8d0a0', '#fbf0d6')


def poisson(t, corps, ventre=ARGENT, lg=26, h=6.0, motif=None, y=17):
    """Un poisson de profil, tourné vers la gauche : le corps en fuseau, le ventre plus clair, les nageoires."""
    x0 = 16 - lg / 2

    def f(x, yy):
        s = (x - x0) / (lg - 6)
        if not 0 <= s <= 1:
            return None
        w = h * math.sin(math.pi * min(1, s * 1.1)) ** 0.7 + 0.6
        d = (yy - y) / w
        return (s * 0.4 - 0.2, d) if abs(d) <= 1 else None
    t.peindre(f, corps, base=0.15, pente=0.85, graine=50)
    t.peindre(lambda x, yy: (lambda n: n if n and n[1] > 0.25 else None)(f(x, yy)), ventre, base=0.35, pente=0.7)
    q = x0 + lg - 6   # la queue : deux lobes
    t.peindre(lambda x, yy: (0.3, 0.0) if q - 1 <= x <= q + 6 and abs(yy - y) <= (x - q + 1) * 0.9 and
              not (x > q + 3 and abs(yy - y) < (x - q - 3) * 0.9) else None, corps, base=0.3, pente=0.6)
    t.peindre(lambda x, yy: (0.1, -0.6) if x0 + lg * 0.35 <= x <= x0 + lg * 0.6 and
              y - h - 2.4 <= yy <= y - h + 0.6 + (x - x0 - lg * 0.35) * 0.2 else None, corps, base=0.25, pente=0.6)
    if motif:
        motif(t, x0, lg, h, y)
    ex, ey = round(x0 + 3.2), round(y - 1.2)   # l'œil
    t.point(ex, ey, LAIT, 1.0)
    t.point(ex + 1, ey, NOIR, 0.05)
    t.point(ex, ey + 1, NOIR, 0.05)
    for k in range(3):   # l'ouïe
        t.point(round(x0 + 6), round(y - 1 + k), corps, 0.15)


def points(r, n, clair, graine):
    def m(t, x0, lg, h, y):
        for k in range(n):
            x = x0 + 6 + (bruit(k, 1, graine) * 0.5 + 0.5) * (lg - 13)
            yy = y - h * 0.6 + (bruit(k, 2, graine) * 0.5 + 0.5) * h * 0.9
            t.point(round(x), round(yy), r, clair)
    return m


def rayures(r, n, clair=0.15):
    def m(t, x0, lg, h, y):
        for k in range(n):
            x = round(x0 + 8 + k * (lg - 14) / max(1, n - 1))
            for yy in range(round(y - h + 1), round(y + 1)):
                t.point(x, yy, r, clair)
    return m


def bande(r, clair):
    def m(t, x0, lg, h, y):
        for x in range(round(x0 + 3), round(x0 + lg - 5)):
            t.point(x, y, r, clair)
    return m


def poisson_dessin(corps, ventre=ARGENT, **k):
    def d():
        t = Toile()
        poisson(t, corps, ventre, **k)
        return t.contour()
    return d


def steak():
    t = Toile()
    t.peindre(boule(16, 17, 14, 11, lobes=3, prof=0.07, rot=0.4), GRAS, base=0.35, pente=0.65, graine=51)
    t.peindre(boule(15.5, 16.5, 11.5, 8.6, lobes=3, prof=0.07, rot=0.4), VIANDE, base=0.18, pente=0.82, graine=52)
    for k in range(5):   # le persillé
        x, y = 9 + k * 3, 14 + (k % 3) * 2
        for i in range(3):
            t.point(x + i, y + (i % 2), GRAS, 0.75)
    reflet(t, VIANDE, ((9, 12), (10, 12), (11, 11)))
    return t.contour()


def cotelette():
    t = Toile()
    t.peindre(boule(13, 19, 11, 9), GRAS, base=0.35, pente=0.65, graine=53)
    t.peindre(boule(12.5, 19, 8.6, 6.8), VIANDE, base=0.2, pente=0.8, graine=54)
    t.peindre(fuseau(20, 15, 29, 6, 1.8, 1.8), LAIT, base=0.4, pente=0.6)   # l'os
    t.peindre(boule(28.5, 5.5, 2.6, 2.2), LAIT, base=0.45, pente=0.55)
    reflet(t, VIANDE, ((8, 16), (9, 15)))
    return t.contour()


def pilon():
    t = Toile()
    t.peindre(goutte(13, 19, 9, 13, pointe='haut'), VIANDE, base=0.3, pente=0.7, graine=55)
    t.peindre(fuseau(19, 12, 27, 4, 2.0, 2.0), LAIT, base=0.4, pente=0.6)
    for cx, cy in ((26, 2.5), (28.5, 5)):
        t.peindre(boule(cx, cy, 2.2, 2.0), LAIT, base=0.45, pente=0.55)
    reflet(t, VIANDE, ((8, 16), (9, 15), (9, 16)))
    return t.contour()


def oeuf():
    def ovale(x, y):   # (plus étroit en haut)
        k = 1 - 0.12 * max(-1.0, min(1.0, (17 - y) / 12))
        return boule(16, 17, 9.6 * k, 12.4)(x, y)
    t = Toile().peindre(ovale, LAIT, base=0.3, pente=0.7, graine=56)
    reflet(t, LAIT, ((11, 13), (12, 12), (11, 14), (12, 13)))
    return t.contour()


def bouteille(t, liquide, bouchon, etiquette=None):
    def corps(x, y):
        if 4 <= y <= 9:
            w = 3.2
        elif 9 < y <= 13:
            w = 3.2 + (y - 9) * 1.3
        elif 13 < y <= 30:
            w = 8.4
        else:
            return None
        nx = (x - 16) / w
        return (nx * 0.9, 0.05) if abs(nx) <= 1 else None
    t.peindre(corps, VERRE, base=0.4, pente=0.5)
    t.peindre(lambda x, y: (lambda n: n if n and y >= 12 and abs(x - 16) <= 7.2 else None)(corps(x, y)), liquide,
              base=0.35, pente=0.65)
    t.peindre(lambda x, y: ((x - 16) / 4 * 0.8, -0.3) if abs(x - 16) <= 4 and 1 <= y <= 4.5 else None, bouchon,
              base=0.3, pente=0.7)
    if etiquette:
        t.peindre(lambda x, y: ((x - 16) / 8.4 * 0.8, 0.0) if abs(x - 16) <= 8.4 and 18 <= y <= 25 else None, etiquette,
                  base=0.45, pente=0.55)
    for y in range(14, 29):
        t.point(10, y, VERRE, 1.0)


def meule(t, croute, pate, cy=17, rx=14, ry=7, h=8, entaille=True):
    """Une meule de fromage : le dessus en ellipse, le flanc, une part ôtée qui montre la pâte."""
    t.peindre(lambda x, y: ((x - 16) / rx * 0.9, 0.35) if abs(x - 16) <= rx and cy <= y <= cy + h and
              ((x - 16) / rx) ** 2 + ((y - cy - h) / ry) ** 2 <= 1 or (abs(x - 16) <= rx and cy <= y <= cy + h
              and False) else None, croute, base=0.2, pente=0.7, graine=57)
    t.peindre(lambda x, y: ((x - 16) / rx * 0.9, 0.3) if abs(x - 16) <= rx and cy <= y <= cy + h else None, croute,
              base=0.18, pente=0.72, graine=57)
    t.peindre(lambda x, y: ((x - 16) / rx * 0.9, 0.3) if ((x - 16) / rx) ** 2 + ((y - cy - h) / ry) ** 2 <= 1 else None,
              croute, base=0.18, pente=0.72, graine=57)
    t.peindre(plat(16, cy, rx, ry, 0.5), croute, base=0.4, pente=0.55, grain=0.05, graine=58)
    if entaille:
        t.peindre(lambda x, y: (0.4, -0.2) if x >= 16 and y >= cy and y <= cy + (x - 16) * 0.5 + 0.5 and
                  ((x - 16) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 else None, pate, base=0.55, pente=0.4)
        t.peindre(lambda x, y: (0.5, 0.2) if 16 <= x <= 16 + rx * 0.9 and cy + (x - 16) * 0.5 < y <= cy + h + 1 and
                  abs(x - 16 - rx * 0.45) < rx * 0.45 else None, pate, base=0.4, pente=0.5)


def fromage_meule(croute, pate):
    def d():
        t = Toile()
        meule(t, croute, pate)
        return t.contour()
    return d


def part_fromage():
    t = Toile()
    t.peindre(lambda x, y: (-0.3, -0.5) if 4 <= x <= 28 and 10 <= y <= 17 and y >= 17 - (x - 4) * 0.3 else None,
              FROMAGE, base=0.5, pente=0.5)   # le dessus
    t.peindre(lambda x, y: (0.2, 0.3) if 4 <= x <= 28 and 17 < y <= 27 else None, FROMAGE, base=0.3, pente=0.6,
              graine=59)
    for cx, cy, r in ((10, 21, 2.0), (18, 23, 2.4), (24, 20, 1.6), (14, 25, 1.4)):   # les trous
        t.peindre(boule(cx, cy, r, r * 0.9), FROMAGE, base=0.05, pente=0.3)
    t.peindre(lambda x, y: (0.5, 0.1) if 27 <= x <= 29 and 13 <= y <= 27 else None, CROUTE, base=0.3)
    return t.contour()


def faisselle():
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / (10 - (y - 14) * 0.18) * 0.8, 0.2)
              if 14 <= y <= 29 and abs(x - 16) <= 10 - (y - 14) * 0.18 else None, LAIT, base=0.4, pente=0.6,
              vaisselle=True)
    for y in range(17, 29, 3):   # les trous d'égouttage
        for x in range(10, 23, 3):
            if abs(x - 16) < 9 - (y - 14) * 0.18:
                t.point(x + (y // 3) % 2, y, LAIT, 0.15)
    t.peindre(coupe(boule(16, 14, 10, 6), y1=15), LAIT, base=0.55, pente=0.45, grain=0.05)
    return t.contour()


def miel():
    t = Toile()
    bocal(t, MIEL, TOILE)
    t.peindre(fuseau(22, 2, 26, 12, 1.0, 1.0), TIGE, base=0.4)   # la cuillère à miel
    for k in range(3):
        t.peindre(boule(26.5, 12 + k * 2.2, 2.6, 1.2), TIGE, base=0.35)
    return t.contour()


def ble():
    t = Toile()
    for a in (-118, -90, -62):   # trois épis en éventail
        ar = math.radians(a)
        ux, uy = math.cos(ar), math.sin(ar)
        tige(t, [(16, 30), (round(16 + 14 * ux), round(30 + 14 * uy))], OR, 0.45)
        for i in range(6):   # les grains, deux par deux de part et d'autre de la tige
            d = 15 + i * 2.2
            x, y = 16 + d * ux, 30 + d * uy
            for sgn in (-1, 1):
                t.peindre(boule(x + sgn * 1.3 * -uy, y + sgn * 1.3 * ux, 1.5, 1.5), OR, base=0.35, pente=0.65)
        x, y = 16 + 29 * ux, 30 + 29 * uy   # les barbes
        for k in range(4):
            t.point(round(x + k * ux), round(y + k * uy), OR, 0.8)
    for x in range(13, 20):   # le lien
        t.point(x, 26, ROUGE, 0.45)
    return t.contour()


def farine():
    t = Toile()
    t.peindre(boule(16, 21, 12.5, 9.5), TOILE, base=0.2, pente=0.8, graine=60, grain=0.06)
    t.peindre(lambda x, y: ((x - 16) / 9 * 0.8, -0.2) if abs(x - 16) <= 9 - (13 - y) * 0.6 and 7 <= y <= 13 else None,
              TOILE, base=0.3, pente=0.7)
    t.peindre(plat(16, 12.5, 7, 2.4), LAIT, base=0.6, pente=0.4)
    for x in range(8, 25):   # la ficelle
        t.point(x, 14, TIGE, 0.3)
    return t.contour()


def huile():
    t = Toile()
    bouteille(t, OLIVE, CROUTE, LAIT)
    t.peindre(boule(16, 21.5, 2.6, 2.4), OLIVE, base=0.3, pente=0.7)   # l'olive de l'étiquette
    return t.contour()


def cacao():
    t = Toile().peindre(fuseau(5, 24, 27, 8, 5.2, 4.2, 1.0), CROUTE, base=0.15, pente=0.85, graine=61)
    for k in range(-2, 3):   # les côtes
        for s in range(3, 20):
            x, y = 5 + s * 1.1, 24 - s * 0.8 + k * 1.6
            t.point(round(x), round(y), CROUTE, 0.2)
    tige(t, [(27, 8), (29, 5)], TIGE, 0.45)
    return t.contour()


def vanille():
    t = Toile()
    for x0 in (8, 13):
        t.peindre(fuseau(x0, 29, x0 + 14, 4, 1.4, 1.0), CAFE, base=0.15, pente=0.8)
    t.peindre(boule(22, 22, 5, 4.5, lobes=6, prof=0.25), LAIT, base=0.45, pente=0.55)   # la fleur
    t.peindre(boule(22, 22, 1.6, 1.4), OR, base=0.5)
    return t.contour()


def cafe():
    t = Toile()
    for cx, cy, a in ((11, 20, 0.5), (20, 22, -0.4), (16, 14, 0.2), (23, 14, 0.9), (9, 12, -0.6)):
        t.peindre(boule(cx, cy, 4.6, 3.4, lobes=2, prof=0.04, rot=a), CAFE, base=0.25, pente=0.75)
        for i in range(-3, 4):   # le sillon
            t.point(round(cx + i * math.cos(a)), round(cy + i * math.sin(a)), CAFE, 0.05)
    return t.contour()


def sucre():
    t = Toile()
    for cx, cy in ((10, 21), (21, 21), (15.5, 12)):
        t.peindre(lambda x, y, cx=cx, cy=cy: (-0.3, -0.6) if abs(x - cx) <= 5.5 and cy - 6 <= y <= cy - 2.5 + (x - cx) * 0.0
                  else None, LAIT, base=0.6, pente=0.4, grain=0.06)
        t.peindre(lambda x, y, cx=cx, cy=cy: (0.3 if x > cx else -0.3, 0.3) if abs(x - cx) <= 5.5 and cy - 2.5 < y <= cy + 4
                  else None, LAIT, base=0.35, pente=0.6, grain=0.08)
    return t.contour()


def epices():
    t = Toile()
    for k, (cx, cy) in enumerate(((13, 17), (20, 21))):   # deux piments recourbés, luisants
        def f(x, y, cx=cx, cy=cy):
            s = (x - cx + 9) / 18
            if not 0 <= s <= 1:
                return None
            yc = cy - 6 + 9 * s * s   # la courbe
            w = 3.4 * (1 - s) ** 0.6 + 0.4
            d = (y - yc) / w
            return (s * 0.3 - 0.15, d) if abs(d) <= 1 else None
        t.peindre(f, ROUGE, base=0.2, pente=0.85, graine=62 + k)
        for i in range(4):
            t.point(cx - 7 + i * 2, cy - 7 + i // 2, ROUGE, 1.0)
        tige(t, [(cx - 9, cy - 6), (cx - 11, cy - 9)], VERT, 0.55)
    return t.contour()


def lait_dessin(bouchon, etiquette=None):
    def d():
        t = Toile()
        bouteille(t, LAIT, bouchon, etiquette)
        return t.contour()
    return d


DESSINS.update({
    'poisson': poisson_dessin(ARGENT, LAIT),
    'truite': poisson_dessin(TRUITE, LAIT, motif=points(ROUGE, 7, 0.45, 3)),
    'brochet': poisson_dessin(VERT_SOMBRE, POIRE, lg=29, h=4.6, motif=points(POIRE, 10, 0.85, 4)),
    'omble': poisson_dessin(VERT_SOMBRE, ORANGE, motif=points(LAIT, 8, 0.95, 5)),
    'dorade': poisson_dessin(ARGENT, LAIT, h=7.5, motif=bande(OR, 0.75)),
    'anchois': poisson_dessin(ARGENT, LAIT, lg=24, h=3.6, motif=bande(BLEU, 0.6)),
    'sardine': poisson_dessin(BLEU, ARGENT, lg=25, h=4.4, motif=points(NOIR, 5, 0.15, 6)),
    'goujon': poisson_dessin(BRUN, PATATE, lg=22, h=4.6, motif=points(CAFE, 6, 0.25, 7)),
    'saumon': poisson_dessin(SAUMON, LAIT, h=6.4, motif=points(NOIR, 6, 0.15, 8)),
    'bar': poisson_dessin(ARGENT, LAIT, h=6.6, motif=rayures(ARGENT, 4, 0.2)),
    'viande_boeuf': steak, 'viande_mouton': cotelette, 'viande_volaille': pilon,
    'oeuf': oeuf, 'lait': lait_dessin(BLEU), 'lait_alpage': lait_dessin(ROUGE, ROUGE),
    'faisselle': faisselle, 'tomme_cave': fromage_meule(CROUTE_GRISE, FROMAGE),
    'tomme_alpage': fromage_meule(CROUTE, FROMAGE), 'fromage_alpage': part_fromage, 'miel': miel,
    'ble': ble, 'farine': farine, 'huile': huile, 'cacao': cacao, 'vanille': vanille, 'cafe': cafe, 'sucre': sucre,
    'epices': epices,
})


# ---------- les poissons, les viandes, les laitages, retouchés à la main dans le style peint ----------

P_ARGENT = hx('#191c24', '#2a2f3c', '#56555e', '#81889c', '#b8c4d0', '#eef4fa')
P_VENTRE = hx('#5a5366', '#9c9186', '#cab9a0', '#f2ead8', '#fffaf0')
P_TRUITE = hx('#1c2414', '#36430a', '#60761e', '#8a9a5a', '#c4c88a', '#f4f0cc')
P_SAUMON = hx('#4f142e', '#8f3328', '#da725c', '#e7985f', '#fbb28d', '#fdd39b')
P_BROCHET = hx('#14240c', '#1c2e10', '#36430a', '#60761e', '#a6b63a', '#d0d095')
P_SARDINE = hx('#141838', '#27375d', '#375b81', '#6285a7', '#b8c4d0', '#eef4fa')
P_GOUJON = hx('#2a212b', '#502a31', '#844939', '#a3723e', '#cb9b52', '#e9c86d')
P_ORANGE = hx('#792020', '#a94b19', '#da4207', '#e86e17', '#fe9234', '#febd4d')
P_LAIT = hx('#5a5366', '#9c9186', '#cab9a0', '#ece2cc', '#fbf6e8', '#ffffff')
P_GRAS = hx('#9c7a6a', '#cab0a0', '#ecdccc', '#fbf2e8')
P_VIANDE = hx('#2e0c1e', '#4f142e', '#792020', '#a91e48', '#d15c73', '#f3a0a8')
P_VOLAILLE = hx('#5e2139', '#a94b5c', '#d6828a', '#f2b2a8', '#fbd8cc')
P_OS = hx('#7a6a5a', '#b8a68e', '#e2d6c0', '#f8f0e0', '#ffffff')


def poisson(t, corps, ventre=P_VENTRE, lg=26, h=6.0, motif=None, y=17):
    """Un poisson de profil, tourné vers la gauche : le dos sombre et son reflet, le ventre clair bien séparé, la
    nageoire du dos et celle du ventre striées, la queue fourchue, l'ouïe en arc, un grand œil brillant."""
    lg = lg * 1.1
    x0 = 16 - lg / 2
    q = x0 + lg - 6

    def f(x, yy):
        s = (x - x0) / (lg - 6)
        if not 0 <= s <= 1:
            return None
        w = h * math.sin(math.pi * min(1, s * 1.1)) ** 0.7 + 0.6
        d = (yy - y) / w
        return (s * 0.4 - 0.2, d * 0.95) if abs(d) <= 1 else None
    for x_a, x_b, haut in ((0.38, 0.62, -1), (0.45, 0.6, 1)):   # (les nageoires, derrière le corps)
        def nageoire(x, yy, x_a=x_a, x_b=x_b, haut=haut):
            if not x0 + lg * x_a <= x <= x0 + lg * x_b:
                return None
            k = (x - x0 - lg * x_a) / (lg * (x_b - x_a))
            bord = y + haut * (h + 0.2 + (3.2 if haut < 0 else 2.2) * (1 - k) ** 0.6)
            dedans = (bord <= yy <= y + haut * h * 0.6) if haut < 0 else (y + h * 0.6 <= yy <= bord)
            return (0.2, -0.5 * haut) if dedans else None
        t.peindre(nageoire, corps, base=0.3, pente=0.6, taches=0.05, graine=90 + haut)
    t.peindre(lambda x, yy: (0.3, 0.0) if q - 1 <= x <= q + 6.5 and abs(yy - y) <= (x - q + 1) * 1.0 + 0.5 and
              not (x > q + 3.5 and abs(yy - y) < (x - q - 3.5) * 1.0) else None, corps, base=0.25, pente=0.6,
              taches=0.08, graine=92)   # (la queue fourchue)
    for k in (-2, 0, 2):   # (les rayons de la queue)
        for i in range(2, 6):
            t.point(q + i, y + k * i / 3.5, corps, 0.15)
    t.peindre(f, corps, base=0.1, pente=0.95, taches=0.14, graine=50)
    t.peindre(lambda x, yy: (lambda n: n if n and n[1] > 0.2 else None)(f(x, yy)), ventre, base=0.3, pente=0.75,
              taches=0.1, graine=93)
    for x in range(round(x0 + 6), round(q - 1)):   # (le reflet du dos)
        s = (x - x0) / (lg - 6)
        w = h * math.sin(math.pi * min(1, s * 1.1)) ** 0.7 + 0.6
        t.point(x, y - w * 0.45, corps, 0.98)
    if motif:
        motif(t, x0, lg, h, y)
    for k in range(-3, 4):   # (l'ouïe, en arc)
        t.point(x0 + 6.5 - abs(k) * 0.35, y + k * h / 5.5, corps, 0.12)
    ex, ey = x0 + 3.3, y - 1.4   # (l'œil)
    for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        t.couleur(ex + dx, ey + dy, (16, 16, 24))
    t.couleur(ex, ey, (255, 255, 255))
    t.couleur(x0 + 0.8, y + 0.6, corps[1])   # (la bouche)


def steak():
    """Une entrecôte : la chair rouge persillée, le bord de gras, un reflet humide."""
    t = Toile()
    forme = boule(16, 17, 14.6, 11.4, lobes=3, prof=0.08, rot=0.4)
    t.peindre(forme, P_GRAS, base=0.3, pente=0.7, taches=0.12, graine=51)
    t.peindre(boule(15, 16.5, 12, 9, lobes=3, prof=0.08, rot=0.4), P_VIANDE, base=0.12, pente=0.9, taches=0.24,
              graine=52, pas=3)
    for k, (x, y) in enumerate(((8, 14), (13, 12), (18, 15), (11, 19), (20, 20), (15, 22), (22, 12))):   # (persillé)
        for i in range(3):
            t.point(x + i, y + (i + k) % 2, P_GRAS, 0.8 - 0.15 * i)
    amas(t, ((8, 11), (9, 11), (10, 10), (8, 12)), P_VIANDE[5])
    return t.contour()


def cotelette():
    """Une côtelette : la noix de chair, son liseré de gras, l'os du manche avec son bout arrondi."""
    t = Toile()
    t.peindre(fuseau(18, 16, 28.5, 5, 2.1, 1.9), P_OS, base=0.25, pente=0.75, graine=95)
    t.peindre(boule(28, 4.5, 2.8, 2.4), P_OS, base=0.35, pente=0.7, graine=96)
    t.peindre(boule(13, 19.5, 11.6, 9.4), P_GRAS, base=0.3, pente=0.7, taches=0.1, graine=53)
    t.peindre(boule(12.4, 19.6, 9, 7.2), P_VIANDE, base=0.14, pente=0.9, taches=0.22, graine=54, pas=3)
    for x, y in ((9, 18), (14, 21), (11, 23)):
        t.point(x, y, P_GRAS, 0.75)
    amas(t, ((7, 15), (8, 15), (7, 16)), P_VIANDE[5])
    return t.contour()


def pilon():
    """Un pilon de volaille : la chair rose et charnue, la peau qui luit, l'os qui dépasse et ses deux bosses."""
    t = Toile()
    t.peindre(fuseau(18, 13, 26.5, 4.5, 2.1, 1.8), P_OS, base=0.25, pente=0.75, graine=97)
    for cx, cy in ((25.5, 2.8), (28.5, 5.5)):
        t.peindre(boule(cx, cy, 2.4, 2.2), P_OS, base=0.35, pente=0.7, graine=98)
    t.peindre(goutte(12.5, 19.5, 10, 14, pointe='haut'), P_VOLAILLE, base=0.12, pente=0.9, taches=0.2, graine=55)
    amas(t, ((7, 15), (7, 16), (8, 14), (8, 15), (7, 17)), P_VOLAILLE[4])
    amas(t, ((7, 15), (8, 14)), (255, 240, 232))
    return t.contour()


def oeuf():
    """Un œuf : plus étroit en haut, la coquille crème, l'ombre qui tire vers le mauve, un reflet net."""
    def ovale(x, y):
        k = 1 - 0.14 * max(-1.0, min(1.0, (17.5 - y) / 12))
        return boule(16, 17.5, 10.4 * k, 13.4)(x, y)
    t = Toile().peindre(ovale, P_LAIT, base=0.1, pente=0.95, taches=0.1, graine=56)
    for x, y in ((19, 12), (21, 18), (14, 23), (18, 26), (12, 16)):   # (de fines taches)
        t.point(x, y, P_LAIT, 0.45)
    amas(t, ((10, 11), (11, 10), (10, 12), (11, 11), (10, 13)), P_LAIT[5])
    return t.contour()


def bouteille(t, liquide, bouchon, etiquette=None):
    """Une bouteille au bas arrondi : l'épaule, le goulot, le bouchon vu de haut à 45° (son dessus), le liquide à
    travers le verre, deux reflets, une étiquette."""
    def corps(x, y):
        if 6 <= y <= 9:
            w = 3.4
        elif 9 < y <= 14:
            w = 3.4 + 5.4 * math.sin((y - 9) / 5 * math.pi / 2)
        elif 14 < y <= 30.5:
            w = 8.8
            if y > 26.5:   # (le bas arrondi)
                w = 8.8 - 4.2 * (1 - math.sqrt(max(0.0, 1 - ((y - 26.5) / 4) ** 2)))
        else:
            return None
        nx = (x - 16) / w
        return (nx * 0.9, 0.05) if abs(nx) <= 1 else None
    t.peindre(corps, VERRE, base=0.35, pente=0.55, taches=0.05, graine=99)
    t.peindre(lambda x, y: (lambda n: n if n and y >= 12.5 and abs(x - 16) <= 7.4 else None)(corps(x, y)), liquide,
              base=0.2, pente=0.75, taches=0.12, graine=100)
    t.peindre(lambda x, y: ((x - 16) / 4.4 * 0.8, 0.3) if abs(x - 16) <= 4.4 and 3 <= y <= 6.5 else None, bouchon,
              base=0.15, pente=0.8, graine=101)   # (le bouchon, sa face avant)
    t.peindre(plat(16, 3, 4.4, 1.6, 0.4), bouchon, base=0.55, pente=0.4, graine=102)   # (son dessus)
    if etiquette:
        t.peindre(lambda x, y: ((x - 16) / 8.8 * 0.8, 0.0) if abs(x - 16) <= 8.6 and 18 <= y <= 25 else None,
                  etiquette, base=0.45, pente=0.55, taches=0.06, graine=103)
    for y in range(14, 28):
        t.couleur(9.5, y, VERRE[4])
        if 15 < y < 20:
            t.couleur(11, y, VERRE[3])


def lait_dessin(bouchon, etiquette=None):
    def d():
        t = Toile()
        bouteille(t, P_LAIT, bouchon, etiquette)
        return t.contour()
    return d


DESSINS.update({
    'poisson': poisson_dessin(P_ARGENT),
    'truite': poisson_dessin(P_TRUITE, motif=points(P_SAUMON, 7, 0.55, 3)),
    'brochet': poisson_dessin(P_BROCHET, lg=29, h=4.6, motif=points(P_BROCHET, 10, 0.95, 4)),
    'omble': poisson_dessin(P_BROCHET, P_ORANGE, motif=points(P_VENTRE, 8, 0.95, 5)),
    'dorade': poisson_dessin(P_ARGENT, h=7.5, motif=bande(hx('#7a4a10', '#c4941e', '#f6d84a'), 0.75)),
    'anchois': poisson_dessin(P_ARGENT, lg=24, h=3.6, motif=bande(P_SARDINE, 0.5)),
    'sardine': poisson_dessin(P_SARDINE, lg=25, h=4.4, motif=points(P_SARDINE, 5, 0.05, 6)),
    'goujon': poisson_dessin(P_GOUJON, lg=22, h=4.6, motif=points(P_GOUJON, 6, 0.1, 7)),
    'saumon': poisson_dessin(P_SAUMON, h=6.4, motif=points(P_ARGENT, 6, 0.05, 8)),
    'bar': poisson_dessin(P_ARGENT, h=6.6, motif=rayures(P_ARGENT, 4, 0.15)),
    'viande_boeuf': steak, 'viande_mouton': cotelette, 'viande_volaille': pilon, 'oeuf': oeuf,
    'lait': lait_dessin(hx('#27375d', '#375b81', '#6285a7', '#8eacc7')),
    'lait_alpage': lait_dessin(SAUCE, P_LAIT),
})


# ---------- lot 4 : les ressources, les trouvailles, les fleurs, le reste ----------

GRIS = rampe('#2e2a30', '#5a5458', '#8a8484', '#bab4ae', '#ece6dc')
ECORCE = rampe('#2a1608', '#4e2e14', '#7a4c24', '#a8743e', '#d4a46a')
BOIS_CLAIR = rampe('#6a4420', '#a8743e', '#d8a868', '#f0d098', '#fff0cc')
LAINE = rampe('#8a7a66', '#c4b49c', '#e8dcc6', '#f8f2e6', '#ffffff')
PAILLE = rampe('#6a4a10', '#a8801e', '#dab43a', '#f4dc6a', '#fff6b8')
QUARTZ = rampe('#6a7a8a', '#a8bccc', '#d8e6f0', '#f2f8fc', '#ffffff')
AMETHYSTE = rampe('#2a0e3a', '#5a2478', '#8c48b0', '#bc84dc', '#ecd0fa')
FOSSILE = rampe('#3a3024', '#6a5a44', '#9a8668', '#c8b494', '#f0e2c6')
CORAIL = rampe('#6a1424', '#b42e44', '#e8586a', '#ff94a0', '#ffd8dc')
ETOILE = rampe('#6a2208', '#b44a14', '#ec7a2a', '#ffae5a', '#ffe4b4')
ALGUE = rampe('#1a2a10', '#34501a', '#58782a', '#8aa84a', '#c8dc8a')
HOUBLON = rampe('#2a4018', '#4e7028', '#7ea43e', '#b4d270', '#e8f6b4')
LAVANDE = rampe('#2a1a4a', '#4e3488', '#7a5cbc', '#a88ae0', '#dccafa')


def rondins():
    t = Toile()
    for cx, cy in ((12, 20), (20, 13)):   # deux rondins, vus en biais : l'écorce puis le bout coupé
        t.peindre(fuseau(cx - 6, cy + 4, cx + 9, cy - 3, 5.6, 5.6), ECORCE, base=0.15, pente=0.8, graine=70 + cx)
        t.peindre(boule(cx - 6, cy + 4, 4.6, 5.6), BOIS_CLAIR, base=0.5, pente=0.45)
        for r in (1.2, 2.6, 3.8):   # les cernes
            for k in range(0, 360, 20):
                a = math.radians(k)
                t.point(round(cx - 6 + r * 0.82 * math.cos(a)), round(cy + 4 + r * math.sin(a)), BOIS_CLAIR, 0.25)
    return t.contour()


def caillou():
    t = Toile().peindre(boule(16, 19, 13, 10, lobes=5, prof=0.1, rot=0.7), GRIS, base=0.12, pente=0.85, grain=0.06,
                        graine=72)
    for i in range(6):   # une arête
        t.point(10 + i, 13 + i // 2, GRIS, 0.95)
        t.point(10 + i, 14 + i // 2, GRIS, 0.3)
    for x, y in ((20, 24), (21, 24), (22, 23)):
        t.point(x, y, VERT, 0.45)
    return t.contour()


def laine():
    t = Toile()
    for cx, cy, r in ((10, 19, 6), (17, 15, 7), (23, 19, 6), (13, 23, 6), (20, 23, 6), (16, 20, 6)):
        t.peindre(boule(cx, cy, r, r * 0.9), LAINE, base=0.25, pente=0.75, grain=0.06, graine=73)
    for cx, cy in ((9, 17), (16, 12), (22, 17), (12, 21), (19, 20)):   # les boucles
        for a in range(0, 300, 40):
            t.point(round(cx + 1.6 * math.cos(math.radians(a))), round(cy + 1.4 * math.sin(math.radians(a))), LAINE, 0.35)
    return t.contour()


def paille():
    t = Toile()
    t.peindre(lambda x, y: (-0.3, -0.6) if 3 <= x <= 25 and 9 <= y <= 14 and x >= 3 + (14 - y) * 0.8 else None, PAILLE,
              base=0.55, pente=0.45, grain=0.08, graine=74)   # le dessus
    t.peindre(lambda x, y: (0.0, 0.3) if 3 <= x <= 25 and 14 < y <= 27 else None, PAILLE, base=0.3, pente=0.6, grain=0.1,
              graine=75)
    t.peindre(lambda x, y: (0.6, 0.2) if 25 < x <= 29 and 9 + (29 - x) * 0.0 <= y <= 27 and y >= 9 + (x - 25) * 0.0 and
              y - 9 >= (29 - x) * 0 else None, PAILLE, base=0.2, pente=0.5, grain=0.1)
    for x in (9, 19):   # les liens
        for y in range(10, 28):
            t.point(x, y, ROUGE, 0.4)
    for k in range(12):   # des brins
        x, y = 4 + (k * 7) % 21, 16 + (k * 5) % 10
        t.point(x, y, PAILLE, 0.85)
        t.point(x + 1, y, PAILLE, 0.6)
    return t.contour()


def cristaux(r, socle=GRIS):
    def d():
        t = Toile()
        t.peindre(boule(16, 25, 13, 5), socle, base=0.2, pente=0.7, grain=0.06)
        for cx, h, w, a in ((16, 20, 4.2, 0), (9, 13, 3.4, -25), (23, 15, 3.6, 22), (12, 9, 2.6, -10), (20, 10, 2.8, 12)):
            ar = math.radians(a)
            bx, by = cx + h * math.sin(ar), 25 - h * math.cos(ar)
            t.peindre(fuseau(cx, 25, bx, by, w, w * 0.9, 1.0), r, base=0.25, pente=0.75)
            t.peindre(goutte(bx, by + 1.5, w * 0.85, w * 1.6), r, base=0.5, pente=0.5)   # la pointe
            for k in range(int(h * 0.7)):
                t.point(round(cx - w * 0.4 + k * math.sin(ar)), round(25 - k * math.cos(ar) - 1), r, 1.0)
        return t.contour()
    return d


def ammonite():
    t = Toile().peindre(boule(16, 17, 13, 12), FOSSILE, base=0.2, pente=0.75, grain=0.05, graine=76)
    for k in range(260):   # la spirale et ses côtes
        a = k * 0.07
        r = 1.2 + a * 1.05
        if r > 12:
            break
        x, y = 16 + r * math.cos(a), 17 + r * 0.92 * math.sin(a)
        t.point(round(x), round(y), FOSSILE, 0.15)
        if k % 6 == 0:
            t.point(round(16 + (r + 1) * math.cos(a)), round(17 + (r + 1) * 0.92 * math.sin(a)), FOSSILE, 0.9)
    return t.contour()


def trilobite():
    t = Toile().peindre(boule(16, 17, 10, 13), FOSSILE, base=0.18, pente=0.8, graine=77)
    t.peindre(boule(16, 7, 9, 4.6), FOSSILE, base=0.3, pente=0.7)   # la tête
    for y in range(11, 30, 2):   # les segments
        for x in range(5, 28):
            if t.plein(x, y):
                t.point(x, y, FOSSILE, 0.15)
    for y in range(9, 29):   # l'axe
        t.point(16, y, FOSSILE, 0.9)
        t.point(17, y, FOSSILE, 0.45)
    return t.contour()


def coquille():
    t = Toile()
    def f(x, y):
        dx, dy = x - 16, 27 - y
        r, a = math.hypot(dx, dy), math.atan2(dx, dy)
        if dy < 0 or r > 15 or abs(a) > 1.15:
            return None
        return (math.sin(a) * 0.8, -0.4 + 0.3 * math.cos(9 * a))   # (les côtes : la lumière ondule)
    t.peindre(f, ETOILE, base=0.2, pente=0.85, graine=78)
    t.peindre(lambda x, y: (0.0, 0.3) if abs(x - 16) <= 4 - (y - 27) * 0.5 and 26 <= y <= 30 else None, ETOILE, base=0.35)
    return t.contour()


def bulot():
    t = Toile().peindre(goutte(14, 20, 9, 18), FOSSILE, base=0.2, pente=0.8, graine=79)
    for k in range(4):   # les tours de spire
        y = 6 + k * 4
        for x in range(4, 28):
            if t.plein(x, y) and t.plein(x, y + 1):
                t.point(x, y, FOSSILE, 0.15)
    t.peindre(boule(19, 22, 4, 6), ROSE, base=0.35, pente=0.6)   # l'ouverture
    return t.contour()


def corail():
    t = Toile()
    def branche(x, y, a, lg, ep):
        if lg < 3:
            return
        ar = math.radians(a)
        x1, y1 = x + lg * math.sin(ar), y - lg * math.cos(ar)
        t.peindre(fuseau(x, y, x1, y1, ep, ep * 0.8), CORAIL, base=0.25, pente=0.75)
        t.peindre(boule(x1, y1, ep * 0.9, ep * 0.9), CORAIL, base=0.4, pente=0.6)
        branche(x1, y1, a - 28, lg * 0.66, ep * 0.8)
        branche(x1, y1, a + 30, lg * 0.6, ep * 0.8)
    branche(16, 31, 0, 12, 3.0)
    return t.contour()


def perle():
    t = Toile()
    t.peindre(coupe(boule(16, 20, 14, 9), y0=19), GRIS, base=0.2, pente=0.75, graine=80)   # la coquille du bas
    t.peindre(plat(16, 19, 13, 5.6), ROSE, base=0.5, pente=0.45)                            # la nacre
    t.peindre(coupe(boule(16, 12, 13.5, 8), y1=13), GRIS, base=0.25, pente=0.7, graine=81)   # le couvercle
    t.peindre(boule(16, 18.5, 3.6, 3.4), LAIT, base=0.4, pente=0.6)                         # la perle
    reflet(t, LAIT, ((15, 17), (14, 17)))
    return t.contour()


def etoile_mer():
    t = Toile()
    def f(x, y):
        dx, dy = x - 16, y - 17
        r, a = math.hypot(dx, dy), math.atan2(dy, dx) + math.pi / 2
        rb = 5 + 9.5 * abs(math.cos(2.5 * a)) ** 2.2
        return (dx / rb * 0.8, dy / rb * 0.8) if r <= rb else None
    t.peindre(f, ETOILE, base=0.2, pente=0.8, graine=82)
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        for r in (4, 7, 10):
            t.point(round(16 + r * math.cos(a)), round(17 + r * math.sin(a)), LAIT, 0.8)
    return t.contour()


def algues():
    t = Toile()
    for x0, ph, h in ((9, 0.0, 26), (16, 1.3, 28), (23, 2.4, 24)):
        for y in range(30 - h, 31):
            x = x0 + 2.2 * math.sin((y / 5.0) + ph)
            w = 2.0 + 0.6 * math.sin(y / 3.0 + ph)
            t.peindre(lambda xx, yy, x=x, y=y, w=w: ((xx - x) / w * 0.8, 0.0) if abs(yy - y) < 0.6 and abs(xx - x) <= w
                      else None, ALGUE, base=0.3, pente=0.7)
    return t.contour()


def herbes():
    t = Toile()
    for a in (-112, -96, -80, -66):
        ar = math.radians(a)
        x1, y1 = 16 + 24 * math.cos(ar), 30 + 24 * math.sin(ar)
        tige(t, [(16, 30), (round(x1), round(y1))], VERT, 0.5)
        for i in range(3, 9):
            x, y = 16 + i * 2.6 * math.cos(ar), 30 + i * 2.6 * math.sin(ar)
            feuille(t, x, y, a - 50, 4, 1.4, VERT, False)
            feuille(t, x, y, a + 50, 4, 1.4, VERT, False)
    for x, y in ((9, 8), (21, 6), (15, 5)):
        t.peindre(boule(x, y, 1.6, 1.6), LAVANDE, base=0.5)
    for x in range(13, 20):
        t.point(x, 25, ROUGE, 0.45)
    return t.contour()


def houblon():
    t = Toile()
    tige(t, [(4, 3), (12, 6), (20, 5), (28, 3)], TIGE, 0.5)
    for cx, cy in ((8, 15), (24, 14), (16, 22)):
        tige(t, [(cx, 5), (cx, cy - 6)], TIGE, 0.45)
        for k in range(5):   # les bractées en écailles, de plus en plus étroites
            w = 4.6 - k * 0.7
            t.peindre(boule(cx, cy - 4 + k * 2.4, w, 2.0), HOUBLON, base=0.3, pente=0.7)
    feuille(t, 22, 6, -30, 8, 3)
    return t.contour()


def fleur(petales, r, coeur, n=5, rayon=10.0, forme=0.5, pistil=3.0):
    """Une fleur de face, un peu de biais, sur sa tige avec une feuille."""
    def d():
        t = Toile()
        tige(t, [(16, 31), (16, 16)], VERT, 0.5)
        feuille(t, 16, 26, -35, 9, 2.8)
        cx, cy = 16, 12
        def f(x, y):
            dx, dy = x - cx, (y - cy) / 0.85
            rr, a = math.hypot(dx, dy), math.atan2(dy, dx)
            rb = rayon * (forme + (1 - forme) * abs(math.cos(n * a / 2)))
            return (dx / rayon * 0.7, dy / rayon * 0.7) if rr <= rb else None
        t.peindre(f, r, base=0.25, pente=0.75, graine=83)
        for k in range(n):   # les sillons entre les pétales
            a = k * 2 * math.pi / n + math.pi / n
            for q in range(2, int(rayon * forme) + 1):
                t.point(round(cx + q * math.cos(a)), round(cy + q * 0.85 * math.sin(a)), r, 0.2)
        t.peindre(boule(cx, cy, pistil, pistil * 0.85), coeur, base=0.3, pente=0.7)
        return t.contour()
    return d


def epi_fleuri(r, conique=False):
    def d():
        t = Toile()
        tige(t, [(16, 31), (16, 6)], VERT, 0.5)
        feuille(t, 16, 27, -40, 8, 2.6)
        feuille(t, 16, 25, -140, 8, 2.6)
        for k in range(9):
            y = 6 + k * 2.2
            w = (1.6 + k * 0.45) if conique else 2.4
            t.peindre(boule(16 - w * 0.7, y, w * 0.7, 1.4), r, base=0.3, pente=0.7)
            t.peindre(boule(16 + w * 0.7, y + 0.8, w * 0.7, 1.4), r, base=0.3, pente=0.7)
        return t.contour()
    return d


def myosotis():
    t = Toile()
    tige(t, [(16, 31), (16, 14)], VERT, 0.5)
    feuille(t, 16, 26, -30, 9, 2.6)
    for cx, cy in ((10, 11), (17, 7), (22, 12), (15, 15), (9, 18), (21, 19)):
        t.peindre(boule(cx, cy, 3.2, 3.0, lobes=5, prof=0.22), BLEU, base=0.4, pente=0.6)
        t.point(cx, cy, JAUNE, 0.9)
    return t.contour()


def croissant():
    t = Toile()
    for k in range(5):   # cinq segments en croissant
        a = math.radians(200 + k * 35)
        cx, cy = 16 + 11 * math.cos(a), 21 + 9 * math.sin(a)
        r = 7.0 if k == 2 else 5.6 if k in (1, 3) else 4.0
        t.peindre(boule(cx, cy, r, r * 0.85), CROUTE, base=0.2, pente=0.8, graine=84 + k)
    return t.contour()


def pizza():
    t = Toile()
    t.peindre(lambda x, y: (-0.2, -0.5) if 5 <= y <= 30 and abs(x - 16) <= (30 - y) * 0.52 else None, FROMAGE,
              base=0.4, pente=0.55, grain=0.06, graine=85)
    t.peindre(lambda x, y: (0.0, -0.6) if 3 <= y <= 7 and abs(x - 16) <= 13.5 - (y - 3) * 0.2 else None, CROUTE,
              base=0.3, pente=0.7)   # la croûte
    for cx, cy in ((13, 12), (19, 13), (16, 19), (15, 25)):
        t.peindre(boule(cx, cy, 2.4, 2.1), VIANDE, base=0.25, pente=0.75)
    for x, y in ((11, 16), (20, 18), (17, 9)):
        t.point(x, y, VERT, 0.5)
    return t.contour()


def burger():
    t = Toile()
    t.peindre(plat(16, 26, 13, 3.6), CROUTE, base=0.3, pente=0.7)                               # le pain du bas
    t.peindre(lambda x, y: (0, 0.3) if abs(x - 16) <= 14 and 21 <= y <= 25 else None, CHOCO, base=0.3, pente=0.6)   # steak
    t.peindre(lambda x, y: (0, -0.2) if abs(x - 16) <= 14.5 - (x % 4 == 0) and 19.5 <= y <= 21 else None, VERT,
              base=0.45)                                                                         # la salade
    t.peindre(lambda x, y: (0, -0.3) if abs(x - 16) <= 13 and 18.5 <= y <= 20 + (abs(x - 16) % 5 == 0) * 1.5 else None,
              FROMAGE, base=0.6)                                                                 # le fromage
    t.peindre(coupe(boule(16, 18, 14, 13), y1=18.5), CROUTE, base=0.15, pente=0.85, graine=86)  # le chapeau
    for x, y in ((10, 10), (14, 8), (19, 9), (22, 12), (12, 13), (17, 12)):   # le sésame
        t.point(x, y, LAIT, 1.0)
    return t.contour()


def frites():
    t = Toile()
    for k in range(7):
        x = 8 + k * 2.6
        h = 9 + (k * 5) % 6
        t.peindre(fuseau(x, 16, x + (k - 3) * 0.6, 16 - h, 1.2, 1.2), FROMAGE, base=0.4, pente=0.6)
    t.peindre(lambda x, y: ((x - 16) / 11 * 0.8, 0.2) if 14 <= y <= 30 and abs(x - 16) <= 11 - (y - 14) * 0.18 else None,
              ROUGE, base=0.25, pente=0.75)
    t.peindre(boule(16, 22, 3.6, 3.2), FROMAGE, base=0.5)   # un motif sur le cornet
    return t.contour()


def ordinateur():
    t = Toile()
    t.peindre(lambda x, y: (0.0, -0.2) if abs(x - 16) <= 13 and 4 <= y <= 20 else None, GRIS, base=0.3, pente=0.6)
    t.peindre(lambda x, y: (-0.2, -0.3) if abs(x - 16) <= 11 and 6 <= y <= 18 else None, BLEU, base=0.35, pente=0.6)
    t.peindre(lambda x, y: (0.0, -0.5) if abs(x - 16) <= 15 - (y - 21) * 0.0 and 21 <= y <= 27 and
              abs(x - 16) <= 13 + (y - 21) * 0.4 else None, GRIS, base=0.45, pente=0.5)   # le clavier
    for y in (23, 25):
        for x in range(6, 27, 2):
            t.point(x, y, GRIS, 0.2)
    for x, y in ((8, 8), (9, 8), (8, 9)):
        t.point(x, y, BLEU, 1.0)
    return t.contour()


def mout():
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 13 * 0.8, 0.2) if 13 <= y <= 29 and abs(x - 16) <= 13 - (y - 13) * 0.12 else None,
              BOIS_CLAIR, base=0.2, pente=0.75, graine=87)   # la cuve
    for y in (16, 26):
        for x in range(3, 30):
            if t.plein(x, y):
                t.point(x, y, GRIS, 0.35)
    t.peindre(plat(16, 13, 13, 4.6), AMBRE, base=0.25, pente=0.6, grain=0.06)
    for x, y in ((10, 12), (14, 13), (19, 12)):
        t.point(x, y, LAIT, 0.8)
    return t.contour()


DESSINS.update({
    'bois': rondins, 'pierre': caillou, 'laine': laine, 'paille': paille, 'quartz': cristaux(QUARTZ),
    'amethyste': cristaux(AMETHYSTE), 'ammonite': ammonite, 'trilobite': trilobite, 'coquille': coquille,
    'bulot': bulot, 'corail': corail, 'perle': perle, 'etoile_mer': etoile_mer, 'algues': algues,
    'herbes_montagne': herbes, 'houblon': houblon,
    'fleur_coquelicot': fleur(4, ROUGE, NOIR, n=4, rayon=11, forme=0.75, pistil=2.6),
    'fleur_pavot': fleur(4, ORANGE, OR, n=4, rayon=10.5, forme=0.7, pistil=2.4),
    'fleur_tournesol': fleur(16, OR, CAFE, n=16, rayon=12, forme=0.7, pistil=5.4),
    'fleur_myosotis': myosotis, 'fleur_lavande': epi_fleuri(LAVANDE), 'fleur_lupin': epi_fleuri(ROSE, conique=True),
    'hibiscus': fleur(5, ROUGE, JAUNE, n=5, rayon=12.5, forme=0.6, pistil=1.8),
    'croissant': croissant, 'pizza': pizza, 'burger': burger, 'frites': frites, 'ordinateur': ordinateur,
    'mout_houblon': mout,
})


# ---------- le style peint (planche de référence) : les quatre premiers dessins refaits à la main ----------
# (une palette courte et fixe par matière, prise sur la planche ; les ombres vers le lie-de-vin et l'olive)

P_TOMATE = hx('#4f142e', '#792020', '#bb2a2a', '#e5302a', '#fa572e', '#fc7c5f')
P_POMME = hx('#4f142e', '#5e2139', '#982553', '#bb2a2a', '#c82f14', '#e5302a', '#fa572e')
P_CAROTTE = hx('#7f2115', '#a7412f', '#da4207', '#e86e17', '#fe9234', '#febd4d')
P_FANE = hx('#36430a', '#60761e', '#78ac35', '#b1d425')
P_FEUILLE = hx('#1f4a2a', '#256533', '#39922f', '#7dbd4c', '#b2df58')
P_RAISIN = hx('#191c24', '#502a31', '#5e2139', '#911d68', '#c83c90', '#de6fa7')
P_TIGE = hx('#502a31', '#73353f', '#96583c', '#c88a5e', '#cea992')
P_CREME = hx('#f2e7a6')[0]

def amas(t, pts, c):
    for x, y in pts:
        t.couleur(x, y, c)


def tomate_peinte():
    def corps(x, y):
        dx, dy = (x - 16) / 14.8, (y - 17.6) / 12.4
        if dx * dx + dy * dy > 1:
            return None
        cote = 0.14 * math.sin((x - 16) / 14.8 * math.pi * 2.2)   # (les côtes, à peine)
        return (dx * 0.92 + cote, dy * 0.92)
    t = Toile().peindre(corps, P_TOMATE, base=0.1, pente=0.95, taches=0.26, graine=3)
    amas(t, ((8, 12), (9, 11), (10, 11), (8, 13), (9, 12), (10, 12), (11, 11), (7, 14)), P_TOMATE[5])
    amas(t, ((9, 11), (10, 11), (9, 12)), P_CREME)
    amas(t, ((24, 15), (25, 16), (25, 17)), P_TOMATE[4])   # (le rebond de lumière côté ombre)

    for k, (bx, by) in enumerate(((6.5, 8.5), (11, 13), (19.5, 13.5), (26, 9.5), (20, 5.5), (11.5, 5.5))):
        t.peindre(fuseau(16, 9, bx, by, 2.2, 0.5, 0.8), P_FANE, base=0.15, pente=0.9, taches=0.1, graine=40 + k)
    t.peindre(boule(16, 9, 2.6, 1.8), P_FANE, base=0.05, pente=0.6, graine=4)
    t.peindre(fuseau(16, 8.5, 17.5, 3, 1.4, 1.1), P_FANE, base=0.35, graine=5)
    return t.contour()


def carotte_peinte():
    t = Toile()
    # le corps : une épaule large et ronde, effilé jusqu'à la pointe (en bas à gauche)
    ax, ay, bx, by = 20.5, 13.5, 4.5, 29.5
    lg = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / lg, (by - ay) / lg

    def corps(x, y):
        s_ = ((x - ax) * ux + (y - ay) * uy) / lg
        d = (x - ax) * -uy + (y - ay) * ux
        if s_ < 0:   # (l'épaule : un demi-disque)
            r = math.hypot(x - ax, y - ay)
            return ((x - ax) / 7.4 * 0.9, (y - ay) / 7.4 * 0.9) if r < 6.6 else None
        if s_ > 1:
            return None
        w = 6.6 * (1 - s_) ** 0.85 + 1.0
        if abs(d) > w:
            return None
        nd = d / w
        return (nd * -uy * 0.9 + ux * -0.15, nd * ux * 0.9 + uy * -0.15)
    t.peindre(corps, P_CAROTTE, base=0.14, pente=0.95, taches=0.1, graine=6)
    # les anneaux : un court sillon sombre côté ombre, un bourrelet clair au-dessus, côté lumière
    for s_ in (0.12, 0.28, 0.44, 0.6, 0.76):
        w = 6.6 * (1 - s_) ** 0.85
        px, py = ax + ux * lg * s_, ay + uy * lg * s_
        for k in range(int(-w * 0.2), int(w * 0.85)):
            t.couleur(px - uy * k, py + ux * k, P_CAROTTE[1])
        for k in range(int(-w * 0.75), int(w * 0.1)):
            t.couleur(px - uy * k - ux, py + ux * k - uy, P_CAROTTE[5])
    # les fanes : trois tiges fines, des folioles de part et d'autre, bien séparées
    for k, (bx, by) in enumerate(((12.5, 2.5), (21, 0.5), (30, 6))):
        n = 10
        for i in range(n + 1):
            x, y = 20.5 + (bx - 20.5) * i / n, 9 + (by - 9) * i / n
            t.couleur(x, y, P_FANE[1])
        for j, f in enumerate((0.5, 0.78, 1.0)):
            x, y = 20.5 + (bx - 20.5) * f, 9 + (by - 9) * f
            ox, oy = -(by - 9), (bx - 20.5)
            l = math.hypot(ox, oy); ox, oy = ox / l, oy / l
            for sg in ((-1, 1) if j < 2 else (0,)):
                cx, cy = x + sg * ox * 1.7, y + sg * oy * 1.7
                t.peindre(boule(cx + 0.5, cy + 0.5, 1.25, 1.25), P_FANE, base=0.2 + 0.08 * j, pente=0.85, taches=0.0,
                          graine=90 + k * 5 + j, lisere=False)
    return t.contour()


def pomme_peinte(pal=None, reflet_c=None):
    pal = pal or P_POMME
    def corps(x, y):
        dans = (math.hypot(x - 10.5, y - 14) < 10 or math.hypot(x - 21.5, y - 14) < 10
                or ((x - 16) / 13.2) ** 2 + ((y - 19) / 11.5) ** 2 < 1)
        if not dans or (abs(x - 16) < 1.6 and y < 7.5):
            return None
        return ((x - 16) / 15.5, (y - 18) / 14)
    t = Toile().peindre(corps, pal, base=0.14, pente=0.95, taches=0.24, graine=11, pas=5)
    amas(t, ((8, 10), (8, 11), (7, 12), (7, 13), (8, 12), (9, 10)), pal[6])
    amas(t, ((8, 10), (8, 11), (7, 12)), reflet_c or hx('#fbb28d')[0])
    amas(t, ((13, 7), (14, 7), (18, 7), (19, 7), (14, 8), (15, 8), (17, 8), (18, 8), (15, 9), (17, 9)), pal[1])
    amas(t, ((12, 8), (13, 8), (12, 9)), pal[5])   # (le creux)
    t.peindre(fuseau(16, 8.5, 18, 1.5, 1.2, 0.9), P_TIGE, base=0.3, graine=12)
    t.peindre(fuseau(18.5, 5, 28, 2, 0.5, 3.0, 0.5), P_FEUILLE, base=0.2, graine=13, pas=2)
    for k in range(8):
        t.couleur(19 + k * 1.1, 4.8 - k * 0.33, P_FEUILLE[1])
    return t.contour()


P_RAISIN2 = hx('#191c24', '#3a1838', '#5e2139', '#912d9a', '#ba4ab5', '#de6fa7')


def raisin_peinte():
    t = Toile()
    t.peindre(fuseau(29.5, 0.5, 21, 6.5, 1.1, 1.3), P_TIGE, base=0.3, graine=20, lisere=False)

    # la feuille de vigne : palmée, cinq lobes pointus et dentelés, des nervures en éventail depuis le pétiole
    fx, fy, R = 8.5, 7.5, 8.4

    def feuille_(x, y):
        dx, dy = x - fx, (y - fy) / 0.78
        r, a = math.hypot(dx, dy), math.atan2(dy, dx)
        u = (a + math.pi / 2) % math.tau   # (0 : vers le haut)
        lobes = 0.62 + 0.38 * abs(math.cos(2.5 * (a + math.pi / 2)))   # (cinq lobes, sinus entre eux)
        dents = 0.07 * (abs(math.sin(9 * a)))
        sinus = 0.55 if abs(u - math.pi) < 0.35 else 1.0   # (l'échancrure du pétiole, en bas)
        if r > R * (lobes - dents) * sinus:
            return None
        return (dx / (R * 1.1), dy / (R * 1.1))
    t.peindre(feuille_, P_FEUILLE, base=0.2, pente=0.95, taches=0.22, graine=21, pas=3, lisere=False)
    for ang in (-90, -30, -150, 30, 150):   # (les nervures)
        a = math.radians(ang)
        for k in range(1, int(R * 0.8)):
            x, y = fx + math.cos(a) * k, fy + math.sin(a) * k * 0.78
            t.couleur(x, y, P_FEUILLE[0] if k < R * 0.5 else P_FEUILLE[1])
    tige(t, [(fx + 1, fy + 1), (20, 6)], P_TIGE, 0.5)
    # les grains : une grappe large en haut, qui s'effile vers le bas, un peu penchée à gauche
    grains = [(13, 10), (19.5, 9.5), (25.5, 11), (9.5, 15), (16, 15), (22.5, 16), (28, 16.5), (8, 20.5), (14, 21),
              (20.5, 21.5), (11, 26), (17.5, 26.5), (14, 30)]
    for i, (cx, cy) in enumerate(grains):   # du haut (derrière) vers le bas (devant), plus sombres en bas
        pal = P_RAISIN2 if i % 3 == 1 else P_RAISIN
        t.peindre(boule(cx, cy, 3.9, 3.7), pal, base=0.1 - 0.004 * cy, pente=0.95, taches=0.15, graine=30 + i)
        t.couleur(cx - 1.6, cy - 1.6, pal[5])
        t.couleur(cx - 0.6, cy - 2.2, pal[5])
        if i % 2 == 0:
            t.couleur(cx - 1.6, cy - 1.6, hx('#f7cacc')[0])
    return t.contour()



DESSINS.update({'tomate': tomate_peinte, 'carotte': carotte_peinte, 'pomme': pomme_peinte, 'raisin': raisin_peinte})


# ---------- les fruits et les légumes, retouchés à la main dans le style peint ----------
# (les palettes : celles de la planche de référence quand le fruit y est, sinon de la même famille)

P_PATATE = hx('#502a31', '#844939', '#96583c', '#a3723e', '#c88a5e', '#cb9b52', '#e9c86d')
P_OIGNON = hx('#4f142e', '#73353f', '#8f3328', '#b35d32', '#c66f39', '#e7985f', '#fdd39b')
P_EPINARD = hx('#14240c', '#1c2e10', '#36430a', '#256533', '#39922f', '#7dbd4c', '#b2df58')
P_VERT = hx('#36430a', '#256533', '#39922f', '#7dbd4c', '#b2df58', '#eafe86')
P_CONCOMBRE = hx('#1c2e10', '#36430a', '#256533', '#39922f', '#78ac35', '#a2ba7d')
P_AIL = hx('#513947', '#746368', '#998466', '#ad9c85', '#cab9a0', '#f6e3c1', '#fff8e6')
P_MYRTILLE = hx('#191c24', '#2a2f3c', '#27375d', '#375b81', '#6285a7', '#8eacc7')
P_POIRE = hx('#36430a', '#60761e', '#718632', '#a6b63a', '#b1d425', '#eafe86')
P_FRAISE = hx('#5e2139', '#981630', '#bb2a2a', '#e5302a', '#fc7c5f', '#fbb28d')
P_CERISE = hx('#2e0c1e', '#4f142e', '#792020', '#981630', '#a91e48', '#d15c73', '#fe8aa2')
P_FRAMBOISE = hx('#4f142e', '#5e2139', '#982553', '#bb2a2a', '#e5302a', '#fc7c5f')
P_PECHE = hx('#5e2139', '#a91e48', '#e5302a', '#fc7c5f', '#fe9234', '#f6ab09', '#ffde24')
P_ABRICOT = hx('#792020', '#a94b19', '#da4207', '#e86e17', '#fe9234', '#febd4d', '#f7ce6e')
P_MURE = hx('#120e18', '#2a212b', '#3a1838', '#5e2139', '#911d68', '#c83c90')
P_BRUN = hx('#2a212b', '#502a31', '#844939', '#96583c', '#a3723e', '#c88a5e', '#e2b27a')
P_AUBERGINE = hx('#191c24', '#2a1a34', '#3a1838', '#5a2a6a', '#7e3a8e', '#ad62c0')
P_BLEU = hx('#191c24', '#27375d', '#375b81', '#6285a7', '#8eacc7', '#d6e4f0')
BLANC_P = hx('#fff8e6')[0]


def reflets(t, pts, c1, c2=None):
    """Un reflet franc : une tache claire, son cœur presque blanc."""
    amas(t, pts, c1)
    if c2:
        amas(t, pts[:2], c2)


def patate_p():
    t = Toile().peindre(boule(16, 17.5, 14.2, 10.5, lobes=3, prof=0.07, rot=0.6), P_PATATE, base=0.12, pente=0.95,
                        taches=0.3, graine=8, pas=3.5)
    for x, y in ((9, 13), (17, 11), (23, 18), (13, 21), (19, 23)):   # (les yeux : un creux sombre, sa lèvre claire)
        t.couleur(x, y, P_PATATE[0])
        t.couleur(x + 1, y, P_PATATE[1])
        t.couleur(x - 1, y - 1, P_PATATE[6])
    reflets(t, ((8, 10), (9, 10), (10, 10), (8, 11)), P_PATATE[6])
    return t.contour()


def courgette_p():
    t = Toile()
    t.peindre(fuseau(27, 4, 5, 27, 4.6, 5.8, 0.6), P_CONCOMBRE, base=0.12, pente=0.95, taches=0.18, graine=12)
    ux, uy = (5 - 27) / 31.8, (27 - 4) / 31.8
    for k in (-3, 0, 3):   # (les rayures pâles, le long du fruit)
        for s in range(4, 30):
            if s % 3:
                x, y = 27 + ux * s - uy * k, 4 + uy * s + ux * k
                if t.plein(x, y):
                    t.couleur(x, y, P_CONCOMBRE[5] if k < 0 else P_CONCOMBRE[4])
    t.peindre(fuseau(27.5, 3.5, 29.5, 0.8, 1.6, 1.2), P_FANE, base=0.3, graine=13)   # (le pédoncule)
    t.peindre(boule(5.5, 26.5, 2.4, 2.4), P_FANE, base=0.35, graine=14)   # (le bout, où était la fleur)
    return t.contour()


def aubergine_p():
    def corps(x, y):
        return fuseau(23, 8, 7.5, 26.5, 3.6, 9.6, 0.65)(x, y)
    t = Toile().peindre(corps, P_AUBERGINE, base=0.1, pente=0.95, taches=0.16, graine=13)
    reflets(t, ((6, 19), (7, 18), (8, 17), (9, 16), (6, 20), (10, 15)), P_AUBERGINE[5], hx('#e8c8f0')[0])
    for k, (bx, by) in enumerate(((16, 9), (18.5, 14.5), (25, 15), (27.5, 9.5))):   # (le calice qui retombe)
        t.peindre(fuseau(23, 8, bx, by, 2.6, 0.6, 0.8), P_FANE, base=0.15, taches=0.1, graine=60 + k)
    t.peindre(fuseau(23.5, 7.5, 26.5, 1, 1.6, 1.3), P_FANE, base=0.3, graine=15)
    return t.contour()


def poire_p():
    def f(x, y):
        return boule(15.5, 21.5, 10.8, 9.6)(x, y) or boule(14.5, 12, 6.2, 7.2)(x, y)
    t = Toile().peindre(f, P_POIRE, base=0.14, pente=0.95, taches=0.24, graine=6)
    for x, y in ((11, 20), (18, 17), (14, 25), (21, 23), (10, 14), (17, 27)):   # (les points de la peau)
        t.couleur(x, y, P_POIRE[2])
    amas(t, ((21, 25), (22, 24), (23, 22), (22, 26), (20, 27)), hx('#b87a47')[0])   # (une joue rousse, côté ombre)
    reflets(t, ((9, 17), (9, 18), (10, 16), (10, 17)), P_POIRE[5], BLANC_P)
    t.peindre(fuseau(15, 5.5, 17, 0.8, 1.1, 0.8), P_TIGE, base=0.3, graine=7)
    t.peindre(fuseau(16.5, 3.5, 26, 1, 0.5, 3.0, 0.5), P_FEUILLE, base=0.2, graine=70, pas=2)
    for k in range(7):
        t.couleur(17 + k * 1.2, 3.3 - k * 0.3, P_FEUILLE[1])
    return t.contour()


def cerise_p():
    t = Toile()
    tige(t, [(9, 18), (12, 10), (17, 3)], P_FANE, 0.45)
    tige(t, [(23, 19), (20, 10), (17, 3)], P_FANE, 0.45)
    t.peindre(fuseau(17.5, 3, 27, 2, 0.5, 2.8, 0.5), P_FEUILLE, base=0.2, graine=71, pas=2, lisere=False)
    for cx, cy, g in ((9, 23.5, 2), (23, 24.5, 3)):
        t.peindre(boule(cx, cy, 7.4, 6.9), P_CERISE, base=0.1, pente=0.95, taches=0.18, graine=g)
        amas(t, ((cx, cy - 6), (cx + 1, cy - 6)), P_CERISE[0])   # (le creux de la queue)
        reflets(t, ((cx - 4, cy - 3), (cx - 3, cy - 4), (cx - 4, cy - 2), (cx - 2, cy - 4)), P_CERISE[6], BLANC_P)
    return t.contour()


def abricot_p():
    t = Toile().peindre(boule(16, 18, 13.4, 12.6), P_ABRICOT, base=0.14, pente=0.95, taches=0.26, graine=9)
    for y in range(8, 29):   # (le sillon)
        x = 18 + 3.2 * math.sin((y - 8) / 20 * math.pi)
        if t.plein(x, y):
            t.couleur(x, y, P_ABRICOT[1])
            t.couleur(x - 1, y, P_ABRICOT[5])
    amas(t, ((21, 22), (22, 21), (23, 23), (22, 24), (20, 24)), P_ABRICOT[2])   # (des taches de rousseur)
    reflets(t, ((8, 12), (9, 11), (8, 13), (10, 11)), P_ABRICOT[6], BLANC_P)
    t.peindre(fuseau(16, 6.5, 26, 2.5, 0.6, 3.0, 0.5), P_FEUILLE, base=0.2, graine=72, pas=2)
    t.peindre(fuseau(15.5, 7, 15, 3, 1.1, 0.9), P_TIGE, base=0.3, graine=73)
    return t.contour()


def peche_p():
    def corps(x, y):
        n = boule(16, 18.5, 14, 12.6)(x, y)
        if n is None or (abs(x - 17) < 1.4 and y < 8):
            return None
        return n
    t = Toile().peindre(corps, P_PECHE, base=0.1, pente=1.0, taches=0.3, graine=10, pas=5)
    for y in range(7, 29):   # (la fente, nette)
        x = 17 + 3.4 * math.sin((y - 7) / 21 * math.pi)
        if t.plein(x, y):
            t.couleur(x, y, P_PECHE[1])
    t.peindre(fuseau(17, 7, 7, 2.5, 0.6, 3.2, 0.5), P_FEUILLE, base=0.2, graine=74, pas=2)
    for k in range(7):
        t.couleur(16 - k * 1.3, 6.5 - k * 0.55, P_FEUILLE[1])
    return t.contour()


def oignon_p():
    t = Toile().peindre(goutte(16, 19.5, 11.5, 18), P_OIGNON, base=0.12, pente=0.95, taches=0.2, graine=14)
    for k in (-7, -3, 1.5, 6):   # (les tuniques : de fines lignes qui suivent le bulbe)
        for y in range(7, 30):
            x = 16 + k * math.sin((y - 3) / 28 * math.pi)
            if t.plein(x, y) and y % 4:
                t.couleur(x, y, P_OIGNON[1] if k > 0 else P_OIGNON[3])
    reflets(t, ((9, 15), (9, 16), (10, 14), (10, 15), (9, 17)), P_OIGNON[6])
    t.peindre(fuseau(16, 4, 17, 0.5, 1.6, 0.9), P_OIGNON, base=0.35, graine=15)   # (le col sec)
    for x in (12, 14, 16, 18, 20):   # (les racines)
        t.couleur(x, 31, P_AIL[4])
        t.couleur(x + (1 if x > 16 else -1 if x < 16 else 0), 32, P_AIL[3])
    return t.contour()


def ail_p():
    def bulbe(x, y):
        for cx, r in ((9.5, 6.4), (22.5, 6.4), (16, 8.4)):   # (trois gousses qui bombent)
            n = boule(cx, 20.5, r, 9)(x, y)
            if n:
                return n
        return goutte(16, 18, 8, 15)(x, y)
    t = Toile().peindre(bulbe, P_AIL, base=0.16, pente=0.9, taches=0.16, graine=15)
    for k in (-4.5, 4.5):   # (les sillons entre les gousses)
        for y in range(12, 29):
            x = 16 + k * (0.7 + 0.3 * math.sin((y - 12) / 17 * math.pi))
            if t.plein(x, y):
                t.couleur(x, y, P_AIL[1])
    amas(t, ((19, 24), (20, 23), (21, 25), (24, 22)), hx('#b8939b')[0])   # (des veines mauves)
    reflets(t, ((7, 18), (7, 19), (8, 17), (13, 13), (13, 14)), P_AIL[6])
    for x in (12, 14, 16, 18, 20):
        t.couleur(x, 30, P_PATATE[3])
        t.couleur(x, 31, P_PATATE[2])
    return t.contour()


def poivron_p():
    """Un poivron : haut et carré, des épaules, quatre bosses en bas, une grosse queue verte recourbée."""
    def corps(x, y):
        dx = (x - 16) / 12.8
        if abs(dx) > 1:
            return None
        dy = (y - 19.5) / 10.5
        if dy > 0:   # (le bas : quatre bosses)
            dy = (y - 19.5) / (10.0 + 1.8 * abs(math.cos(dx * math.pi * 1.5)))
        if abs(dx) ** 2.6 + abs(dy) ** 2.6 > 1:
            return None
        cote = 0.3 * math.sin(dx * math.pi * 1.5)   # (les côtes, en long)
        return (dx * 0.8 + cote * 0.4, dy * 0.8)
    t = Toile().peindre(corps, P_TOMATE, base=0.12, pente=0.95, taches=0.2, graine=16)
    for cx in (11.5, 20.5):   # (les creux entre les côtes)
        for y in range(13, 30):
            if t.plein(cx, y):
                t.couleur(cx, y, P_TOMATE[1])
                t.couleur(cx - 1, y, P_TOMATE[4])
    reflets(t, ((6, 14), (6, 15), (6, 16), (7, 13), (15, 14), (15, 15)), P_TOMATE[5], hx('#fbb28d')[0])
    t.peindre(boule(16, 10.5, 6.5, 2.8), P_VERT, base=0.1, pente=0.9, graine=17)   # (la collerette)
    t.peindre(fuseau(16, 10, 18, 4, 2.2, 1.8), P_VERT, base=0.3, graine=18)   # (la queue, épaisse)
    t.peindre(fuseau(18, 4.5, 21.5, 2.5, 1.8, 1.4), P_VERT, base=0.4, graine=19)
    return t.contour()


def epinard_p():
    """Une grande feuille en diagonale : la queue en bas à gauche, le limbe ovale, ses nervures en arêtes."""
    ax, ay, bx, by = 8.5, 24.5, 29, 3
    lg = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / lg, (by - ay) / lg

    def limbe(x, y):
        s_ = ((x - ax) * ux + (y - ay) * uy) / lg
        d = (x - ax) * -uy + (y - ay) * ux
        if not 0 <= s_ <= 1:
            return None
        w = 10.5 * math.sin(math.pi * min(1.0, s_ * 1.08)) ** 0.75
        if abs(d) > w:
            return None
        nd = d / max(w, 0.5)
        return (nd * -uy * 0.85 - ux * 0.1, nd * ux * 0.85 - uy * 0.1)
    t = Toile()
    t.peindre(fuseau(3, 30.5, 10, 23, 1.0, 1.5), P_EPINARD, base=0.3, graine=19)
    t.peindre(limbe, P_EPINARD, base=0.0, pente=0.95, taches=0.24, graine=20, pas=3)
    for k in range(int(lg) - 2):   # (la nervure centrale, claire)
        t.couleur(ax + ux * k, ay + uy * k, P_EPINARD[5])
    for s_ in (0.22, 0.4, 0.58, 0.76):   # (les nervures secondaires, vers la pointe)
        px, py = ax + ux * lg * s_, ay + uy * lg * s_
        w = 10.5 * math.sin(math.pi * s_) ** 0.75 * 0.75
        for k in range(1, int(w)):
            for sg in (-1, 1):
                x = px - uy * k * sg + ux * k * 0.55
                y = py + ux * k * sg + uy * k * 0.55
                t.couleur(x, y, P_EPINARD[5] if sg < 0 else P_EPINARD[2])
    return t.contour()


def fraise_p():
    def corps(x, y):   # (un cœur arrondi : large en haut, une pointe en bas)
        dx, dy = (x - 16) / 13, (y - 11) / 19
        if dy < 0:
            return boule(16, 12, 13, 6)(x, y)
        w = 1 - dy ** 1.6
        if dy > 1 or abs(dx) > w:
            return None
        return (dx / max(w, 0.1) * 0.9, dy * 0.6)
    t = Toile().peindre(corps, P_FRAISE, base=0.14, pente=0.95, taches=0.2, graine=17)
    for j, y in enumerate(range(10, 29, 3)):   # (les akènes : un creux sombre, la graine claire)
        for x in range(4 + 2 * (j % 2), 29, 4):
            if t.plein(x, y) and t.plein(x, y + 1):
                t.couleur(x, y, P_FRAISE[1])
                t.couleur(x, y + 1, hx('#f2e7a6')[0])
    for k, (bx, by) in enumerate(((6, 9), (11, 3), (16, 1.5), (21, 3), (26, 8), (16, 9))):   # (le calice)
        t.peindre(fuseau(16, 6, bx, by, 2.2, 0.7, 0.8), P_FEUILLE, base=0.15, taches=0.1, graine=80 + k)
    return t.contour()


def myrtille_p():
    t = Toile()
    for g, (cx, cy) in enumerate(((10, 12), (22, 11), (16, 22))):   # (du fond vers l'avant)
        t.peindre(boule(cx, cy, 8, 7.6), P_MYRTILLE, base=0.12, pente=0.95, taches=0.2, graine=24 + g)
        for dx, dy in ((0, -5), (-1, -5), (1, -5), (0, -4), (-1, -6), (1, -6)):   # (la couronne, au sommet)
            t.couleur(cx + dx, cy + dy, P_MYRTILLE[0])
        t.couleur(cx, cy - 5, P_MYRTILLE[2])
        reflets(t, ((cx - 4, cy - 2), (cx - 4, cy - 1), (cx - 3, cy - 3)), P_MYRTILLE[5])
    return t.contour()


def baies_p():
    t = Toile()
    tige(t, [(3, 3), (9, 11), (15, 9), (24, 10)], P_TIGE, 0.5)
    t.peindre(fuseau(7, 8, 1, 14, 0.6, 3.0, 0.5), P_FEUILLE, base=0.2, graine=90, pas=2, lisere=False)
    for g, (cx, cy) in enumerate(((15, 15), (24, 16), (9, 21), (18, 24))):
        t.peindre(boule(cx, cy, 5.2, 5.0), P_FRAMBOISE, base=0.12, pente=0.95, taches=0.16, graine=40 + g)
        reflets(t, ((cx - 2, cy - 2), (cx - 2, cy - 3), (cx - 1, cy - 3)), P_FRAMBOISE[5], BLANC_P)
    return t.contour()


def mures_p():
    t = Toile()
    for k, (bx, by) in enumerate(((10, 4), (16, 1), (22, 4))):
        t.peindre(fuseau(16, 6, bx, by, 2.0, 0.6, 0.8), P_FEUILLE, base=0.15, taches=0.1, graine=91 + k)
    grains = [(x + 0.5 * (j % 2) * 3, y) for j, y in enumerate(range(9, 29, 3)) for x in range(8, 25, 3)
              if ((x + 0.5 * (j % 2) * 3 - 16) / 8.6) ** 2 + ((y - 18) / 10.6) ** 2 < 1]
    for g, (cx, cy) in enumerate(grains):   # (les drupéoles, chacune son reflet)
        t.peindre(boule(cx, cy, 2.2, 2.2), P_MURE, base=0.1, pente=0.95, taches=0.1, graine=100 + g)
        t.couleur(cx - 1, cy - 1, P_MURE[5])
    return t.contour()


def chataigne_p():
    def corps(x, y):
        return goutte(16, 19, 12, 18)(x, y)
    t = Toile().peindre(corps, P_BRUN, base=0.12, pente=0.95, taches=0.16, graine=19)
    for y in range(25, 32):   # (le hile : la base claire, mate)
        for x in range(N):
            if t.plein(x, y):
                t.couleur(x, y, P_AIL[3] if (x + y) % 3 else P_AIL[2])
    reflets(t, ((9, 13), (9, 14), (10, 12), (10, 13), (9, 15)), P_BRUN[6], hx('#f6e3c1')[0])
    t.peindre(fuseau(16, 3, 16, 0.5, 1.2, 0.6), P_AIL, base=0.4, graine=21)   # (la pointe, sa houppe)
    return t.contour()


def champignon_p():
    t = Toile().peindre(fuseau(16, 15, 16.5, 30, 4.6, 5.6), P_AIL, base=0.22, pente=0.85, taches=0.12, graine=20)

    def chapeau(x, y):
        return boule(16, 15.5, 15, 10.5)(x, y) if y <= 16.5 else None
    t.peindre(chapeau, P_BRUN, base=0.14, pente=0.95, taches=0.22, graine=22)
    for x in range(3, 30):   # (le dessous du chapeau, dans l'ombre)
        if t.plein(x, 17):
            t.couleur(x, 17, P_AIL[1])
    reflets(t, ((8, 9), (9, 8), (10, 8), (8, 10), (11, 7)), P_BRUN[6], hx('#f6e3c1')[0])
    return t.contour()


def riz_p():
    def grains(x, y):
        return boule(16, 18, 12.5, 9)(x, y) if y < 19.5 else None

    def bol_(x, y):
        return boule(16, 18, 14.5, 11.5)(x, y) if y >= 18.5 else None
    t = Toile().peindre(grains, P_AIL, base=0.3, pente=0.7, taches=0.25, graine=23, pas=2)
    for x, y in ((9, 15), (13, 12), (18, 13), (22, 15), (16, 16), (11, 17), (20, 17)):   # (des grains)
        t.couleur(x, y, BLANC_P)
        t.couleur(x + 1, y, P_AIL[2])
    t.peindre(bol_, P_BLEU, base=0.18, pente=0.9, taches=0.12, graine=24)
    for x in range(4, 29, 3):   # (le liseré du bol)
        t.couleur(x, 23, P_BLEU[5])
    return t.contour()


def ail_ours_p():
    t = Toile()
    feuille(t, 9, 31, -105, 26, 5.8, P_VERT)
    feuille(t, 21, 31, -72, 24, 5.8, P_VERT)
    tige(t, [(16, 12), (16, 30)], P_VERT, 0.6)
    for x, y in ((13, 7), (17, 5), (20, 8), (15, 10), (11, 10), (19, 11)):   # (l'ombelle de petites étoiles)
        for dx, dy in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)):
            t.couleur(x + dx, y + dy, BLANC_P if dx + dy < 0 else P_AIL[4])
        t.couleur(x, y, hx('#e9c86d')[0])
    return t.contour()


def salicorne_p():
    t = Toile()
    for g, (x0, haut) in enumerate(((9, 9), (16, 3), (23, 8))):
        for k, y0 in enumerate(range(haut, 30, 5)):   # (des articles charnus, emboîtés)
            t.peindre(fuseau(x0, y0, x0, y0 + 5, 1.6, 2.4), P_CONCOMBRE, base=0.2, pente=0.9, taches=0.12,
                      graine=110 + g * 10 + k)
        for y, s in ((15, -1), (20, 1)):   # (les rameaux)
            t.peindre(fuseau(x0, y, x0 + s * 5, y - 5, 1.6, 1.2), P_CONCOMBRE, base=0.25, graine=130 + g + y)
    return t.contour()


DESSINS.update({
    'patate': patate_p, 'courgette': courgette_p, 'aubergine': aubergine_p, 'poire': poire_p, 'cerise': cerise_p,
    'abricot': abricot_p, 'peche': peche_p, 'oignon': oignon_p, 'ail': ail_p, 'poivron': poivron_p,
    'epinard': epinard_p, 'fraise': fraise_p, 'myrtille': myrtille_p, 'baies': baies_p, 'mures': mures_p,
    'chataigne': chataigne_p, 'champignon': champignon_p, 'riz': riz_p, 'ail_ours': ail_ours_p,
    'salicorne': salicorne_p,
})


# ---------- lot 5 : les graines (un sachet de papier kraft et ce qui pousse dessus), les graines d'arbres ----------

KRAFT = rampe('#4a2e14', '#8a6234', '#c49a62', '#e6c896', '#fff0d0')
PAPIER = rampe('#7a6a52', '#b8a684', '#e4d6b4', '#f8f0dc', '#ffffff')
TERRE = rampe('#1e120a', '#3e2614', '#62401e', '#8a5e30', '#b8884e')


def vignette(dessin, z):
    """Un dessin du jeu, redessiné à l'échelle z (pour le sachet, l'arbre…), contour compris, sans son ombre."""
    avant, Z[0] = Z[0], z
    try:
        im = dessin()
    finally:
        Z[0] = avant
    px = im.load()
    for y in range(N):
        for x in range(N):
            if px[x, y][3] < 255:
                px[x, y] = (0, 0, 0, 0)
    return im


def coller(t, im, dx, dy):
    """La vignette (32 × 32, centrée) posée sur la toile, décalée de (dx, dy)."""
    src = im.load()
    for y in range(N):
        for x in range(N):
            if src[x, y][3]:
                i, j = x + dx + M, y + dy + M
                if 0 <= i < W and 0 <= j < W:
                    t.px[i, j] = src[x, y]
                    t.vaisselle.discard((i, j))


def sachet(*images, z=0.58):
    """Un sachet de papier kraft, le haut serti, une fenêtre claire ; ce qui pousse dessus, en bas à droite."""
    x0, x1, y0, y1 = 4.0, 22.0, 3.0, 28.0

    def papier(x, y):
        if not (x0 <= x <= x1 and y0 <= y <= y1):
            return None
        if y < y0 + 1.5 and int(x) % 2:   # (le bord dentelé)
            return None
        return ((x - (x0 + x1) / 2) / (x1 - x0) * 1.1, -0.15)
    t = Toile().peindre(papier, KRAFT, grain=0.05, graine=40, base=0.2, pente=0.7)
    for y in range(int(y0), int(y0) + 5):   # (le serti : des plis serrés, plus sombres)
        for x in range(int(x0), int(x1) + 1):
            if t.plein(x, y):
                t.point(x, y, KRAFT, 0.3 + 0.25 * ((x % 2) == 0) + 0.05 * (y == int(y0) + 4))
    for x in range(int(x0), int(x1) + 1):
        t.point(x, int(y0) + 5, KRAFT, 0.2)
    for y in range(int(y0) + 8, int(y1) - 2):   # (l'étiquette claire)
        for x in range(int(x0) + 2, int(x1) - 1):
            bord = x == int(x0) + 2 or y == int(y0) + 8
            t.point(x, y, PAPIER, (0.9 if bord else 0.62) + 0.06 * bruit(x, y, 41) - 0.012 * (y - y0))
    for x in range(int(x0) + 4, int(x1) - 4, 1):   # (deux lignes d'écriture)
        if x % 3:
            t.point(x, int(y0) + 11, KRAFT, 0.3)
            if x < x1 - 8:
                t.point(x, int(y0) + 13, KRAFT, 0.38)
    for (dessin, dx, dy, zz) in images:
        coller(t, vignette(dessin, zz or z), dx, dy)
    return t.contour()


def graine_de(*dessins):
    """Le sachet d'un fruit, d'un légume, d'une fleur : son dessin du jeu en bas à droite du sachet."""
    if len(dessins) == 1:
        return lambda: sachet((dessins[0], 7, 6, None))
    return lambda: sachet((dessins[0], 3, 5, 0.5), (dessins[1], 9, 9, 0.5))


def pomme_de_pin():
    t = Toile().peindre(goutte(16, 14, 8.5, 17, pointe='bas'), ECORCE, grain=0.04, graine=42, base=0.18)
    for y in range(N):   # (les écailles : des losanges, le bord du haut clair, le bas dans l'ombre)
        for x in range(N):
            if not t.plein(x, y):
                continue
            u, v = (x + y * 0.9) % 5, (x - y * 0.9) % 5
            if u < 1 or v < 1:
                t.point(x, y, ECORCE, 0.12)
            elif u < 2 and v > 2:
                t.point(x, y, BOIS_CLAIR, 0.45 + 0.25 * lumiere((x - 16) / 9, (y - 14) / 12))
    tige(t, [(16, 3), (17, 6)], ECORCE, 0.5)
    return t.contour()


def gland():
    t = Toile().peindre(goutte(16, 17, 8, 13, pointe='bas'), ABRICOT, grain=0.03, graine=43, base=0.1)
    t.peindre(lambda x, y: boule(16, 15, 10, 7.5)(x, y) if y < 15.5 else None, ECORCE, grain=0.1, graine=44,
              base=0.2)
    for y in range(8, 16):   # (les écailles de la cupule)
        for x in range(6, 27):
            if t.plein(x, y) and (x + 2 * y) % 4 == 0:
                t.point(x, y, BOIS_CLAIR, 0.55)
    tige(t, [(16, 4), (17, 8)], ECORCE, 0.55)
    reflet(t, ABRICOT, ((11, 19), (11, 20), (12, 21)), 0.98)
    return t.contour()


def bogue():
    t = Toile()
    for i in range(26):   # (les piquants)
        a = i * math.tau / 26
        for k in range(10, 14):
            t.point(16 + math.cos(a) * k, 18 + math.sin(a) * k * 0.85, HOUBLON, 0.7 - 0.04 * k + 0.2 * math.cos(a + 2.3))
    t.peindre(boule(16, 18, 10.5, 9), HOUBLON, grain=0.12, graine=45, base=0.12)
    t.peindre(goutte(16, 16, 6, 10), BRUN, graine=46, base=0.2)   # (la châtaigne qui sort)
    for x in range(11, 22):
        t.point(x, 20, CREME, 0.5)
    reflet(t, BRUN, ((13, 12), (13, 13), (14, 11)), 0.98)
    return t.contour()


def chatons():
    """Les chatons du bouleau : trois épis pendants, annelés, et une feuille."""
    t = Toile()
    feuille(t, 18, 8, 20, 13, 4.5, VERT)
    for ax, ay, bx, by in ((9, 5, 7, 27), (15, 6, 15, 29), (21, 7, 24, 25)):
        t.peindre(fuseau(ax, ay, bx, by, 2.8, 1.6), ECORCE, graine=47 + ax, base=0.25, pente=0.75)
        for k in range(1, 9):
            y = ay + (by - ay) * k / 9
            x = ax + (bx - ax) * k / 9
            for d in (-2, -1, 0, 1, 2):
                if t.plein(x + d, y):
                    t.point(x + d, y, BOIS_CLAIR, 0.55 - 0.08 * d)
    tige(t, [(8, 3), (16, 3), (22, 5)], ECORCE, 0.4)
    return t.contour()


def duvet():
    """Les graines du saule : des houppes de duvet blanc, chacune sa petite graine."""
    t = Toile()
    for cx, cy, r in ((11, 14, 7), (20, 12, 6.5), (17, 21, 7.5)):
        t.peindre(boule(cx, cy, r, r * 0.85, lobes=9, prof=0.18), LAINE, grain=0.12, graine=int(cx + cy), base=0.3,
                  pente=0.7)
        for dx, dy in ((0, 0), (1, 0), (0, 1)):
            t.point(cx + dx, cy + dy + 1, BRUN, 0.4)
    return t.contour()


def samares():
    """Les samares de l'érable : deux ailes veinées, les deux graines au centre."""
    t = Toile()
    for angle in (-150, -30):
        feuille(t, 16, 22, angle, 15, 5.2, BOIS_CLAIR)
    t.peindre(boule(13.5, 22, 3.2, 3), BRUN, graine=50, base=0.25)
    t.peindre(boule(18.5, 22, 3.2, 3), BRUN, graine=51, base=0.25)
    tige(t, [(16, 22), (16, 29)], TIGE, 0.5)
    return t.contour()


def pepins(fruit, noyau=False):
    """Les graines d'un arbre fruitier : le fruit, petit, et ses pépins (ou son noyau) devant."""
    def dessin():
        t = Toile()
        coller(t, vignette(fruit, 0.66), -4, -5)
        if noyau:
            t.peindre(boule(21, 23, 6, 4.6), BRUN, grain=0.12, graine=52, base=0.2)
            for x in range(17, 26):
                t.point(x, 23 + (x % 3 == 0), ECORCE, 0.15)
        else:
            for cx, cy, a in ((17, 24, 0.6), (22, 22, -0.4), (24, 27, 0.2)):
                t.peindre(goutte(cx, cy, 2.3, 4.4), ECORCE, graine=53 + cx, base=0.2)
        return t.contour()
    return dessin


def jeune_arbre(fruit):
    """Un jeune arbre : une motte de terre, un tronc fin, une couronne de feuilles et un fruit."""
    def dessin():
        t = Toile().peindre(lambda x, y: boule(16, 27, 9, 3.5)(x, y), TERRE, grain=0.08, graine=56, base=0.2)
        t.peindre(fuseau(16, 27, 16, 14, 1.8, 1.3), ECORCE, graine=57, base=0.25)
        for cx, cy, r in ((12, 12, 6.5), (20, 11, 6.5), (16, 7, 6.5)):
            t.peindre(boule(cx, cy, r, r * 0.9, lobes=7, prof=0.1), VERT, grain=0.08, graine=58 + cx, base=0.16)
        coller(t, vignette(fruit, 0.27), 5, -3)
        return t.contour()
    return dessin


DESSINS.update({
    'graine_carotte': graine_de(DESSINS['carotte']), 'graine_tomate': graine_de(DESSINS['tomate']), 'graine_courgette': graine_de(DESSINS['courgette']),
    'graine_aubergine': graine_de(DESSINS['aubergine']), 'graine_oignon': graine_de(DESSINS['oignon']), 'graine_poivron': graine_de(DESSINS['poivron']),
    'graine_epinard': graine_de(DESSINS['epinard']), 'graine_fraise': graine_de(DESSINS['fraise']),
    'graine_tournesol': graine_de(DESSINS['fleur_tournesol']),
    'graine_coquelicot': graine_de(DESSINS['fleur_coquelicot']), 'graine_pavot': graine_de(DESSINS['fleur_pavot']),
    'graine_myosotis': graine_de(myosotis), 'graine_lavande': graine_de(DESSINS['fleur_lavande']),
    'graine_lupin': graine_de(DESSINS['fleur_lupin']),
    'plant_vigne': graine_de(DESSINS['raisin']), 'plant_ail_ours': graine_de(DESSINS['ail_ours']), 'plant_salicorne': graine_de(DESSINS['salicorne']),
    'graine_ile_fleurs': graine_de(myosotis, DESSINS['fleur_coquelicot']),
    'graine_ile_fleur_rouge': graine_de(fleur(5, ROUGE, OR, n=5, rayon=11, forme=0.55, pistil=2.6)),
    'graine_ile_fleur_mauve': graine_de(fleur(6, LAVANDE, JAUNE, n=6, rayon=11, forme=0.6, pistil=2.6)),
    'graine_herbe': graine_de(herbes), 'graine_buisson': graine_de(DESSINS['baies']), 'spores_champignon': graine_de(DESSINS['champignon']),
    'pomme_de_pin': pomme_de_pin, 'gland': gland, 'graine_ile_chataignier': bogue, 'graine_ile_bouleau': chatons,
    'graine_ile_saule': duvet, 'graine_ile_arbre_pre': samares,
    'graine_ile_pommier_sauvage': pepins(DESSINS['pomme']), 'graine_ile_poirier_sauvage': pepins(DESSINS['poire']),
    'graine_ile_cerisier_sauvage': pepins(DESSINS['cerise'], True), 'graine_ile_abricotier_sauvage': pepins(DESSINS['abricot'], True),
    'graine_ile_pecher_sauvage': pepins(DESSINS['peche'], True),
    'jeune_pommier': jeune_arbre(DESSINS['pomme']), 'jeune_poirier': jeune_arbre(DESSINS['poire']), 'jeune_cerisier': jeune_arbre(DESSINS['cerise']),
    'jeune_abricotier': jeune_arbre(DESSINS['abricot']), 'jeune_pecher': jeune_arbre(DESSINS['peche']),
})


# ---------- les ressources et le reste, retouchés à la main dans le style peint ----------

P_PAILLE = hx('#6a3a10', '#a36514', '#d19b05', '#e2a732', '#f7ce6e', '#fff0a0')
P_BOIS_FIN = hx('#7a4a20', '#b87a47', '#d8a868', '#f0d098', '#fff0cc')
P_ECORCE = hx('#1c1018', '#2a212b', '#502a31', '#844939', '#96583c', '#c88a5e')
P_TOILE = hx('#502a31', '#844939', '#a3723e', '#cb9b52', '#e9c86d', '#f6e3c1')
P_FER = hx('#191c24', '#2a2f3c', '#56555e', '#81889c', '#b8c4d0')
P_FOSSILE = hx('#2a212b', '#513947', '#746368', '#998466', '#ad9c85', '#cab9a0')
P_FLEUR = hx('#3a1838', '#5a2a6a', '#912d9a', '#ba4ab5', '#de6fa7')


def paille_p():
    """Une botte de paille vue de haut à 45° : le dessus, la face avant et le flanc droit, des brins qui dépassent,
    deux ficelles qui passent dessus."""
    def face(x, y):
        if 3 <= x <= 23 and 13 <= y <= 28:
            return (-0.05, 0.35)   # (l'avant)
        dx = 13 - y   # (le recul vers le fond : 0,9 px à droite par rangée)
        if 7 <= y < 13 and 3 + dx * 0.9 <= x <= 23 + dx * 0.9:
            return (-0.25 + 0.15 * math.sin(x * 1.7), -0.7)   # (le dessus)
        if 23 < x <= 28.4 and 13 - (x - 23) / 0.9 <= y <= 28 - (x - 23) / 0.9 * 1.1:
            return (0.85, 0.1)   # (le flanc)
        return None
    t = Toile().peindre(face, P_PAILLE, base=0.05, pente=1.0, taches=0.3, graine=74, pas=1.6)
    for k in range(40):   # (les brins : de petits traits clairs et sombres)
        x, y = 4 + (k * 7.3) % 19, 14 + (k * 5.7) % 13
        t.point(x, y, P_PAILLE, 0.95 if k % 2 else 0.25)
        t.point(x + 1, y, P_PAILLE, 0.75 if k % 2 else 0.35)
    for k in range(46):   # (les brins du dessus : de courts traits en biais, clairs, moyens et sombres)
        x, y = 5 + (k * 5.3) % 21 + (k % 3), 7.5 + (k * 2.7) % 5.2
        dx, dy = (0.9, -1) if k % 3 else (1, 0)
        tt = (1.0, 0.7, 0.45, 0.25)[k % 4]
        for i in range(3):
            if t.plein(x + dx * i, y + dy * i):
                t.point(x + dx * i, y + dy * i, P_PAILLE, tt - 0.1 * i)
    for x0 in (9, 17):   # (les ficelles : sur l'avant, puis sur le dessus en remontant vers le fond)
        for y in range(13, 29):
            t.point(x0, y, SAUCE, 0.55 if y < 20 else 0.35)
        for k in range(7):
            t.point(x0 + k * 0.9, 13 - k, SAUCE, 0.75)
    for x, y in ((2, 16), (2, 22), (3, 29), (12, 29), (20, 29), (29, 10), (29, 17)):   # (des brins qui dépassent)
        t.point(x, y, P_PAILLE, 0.6)
    return t.contour()


def rondins_p():
    """Trois rondins couchés, vus de trois quarts du dessus : l'écorce sur toute leur longueur (fissurée, plus claire
    sur le dessus), le bout coupé en ovale à gauche, ses cernes et son bord d'écorce."""
    t = Toile()
    for g, (x0, cy) in enumerate(((8, 17), (12, 10.5), (4.5, 24.5))):   # (derrière, dessus, devant)
        r, lg = 4.8, 19

        def fut(x, y, x0=x0, cy=cy):
            if not x0 <= x <= x0 + lg + r * 0.5:
                return None
            if x > x0 + lg and ((x - x0 - lg) / (r * 0.5)) ** 2 + ((y - cy) / r) ** 2 > 1:
                return None
            if abs(y - cy) > r:
                return None
            return (0.05, (y - cy) / r * 0.95)
        t.peindre(fut, P_ECORCE, base=0.1, pente=0.95, taches=0.18, graine=80 + g)
        for k in range(7):   # (les fissures de l'écorce, en long)
            yy = cy - r + 1.4 + (k * 1.37) % (2 * r - 2.2)
            xa = x0 + 3 + (k * 4.7) % 9
            for x in range(int(xa), int(xa + 5 + k % 3 * 2)):
                if t.plein(x, yy):
                    t.point(x, yy, P_ECORCE, 0.08 if yy > cy - 1 else 0.3)
                    if yy < cy:
                        t.point(x, yy - 1, P_ECORCE, 0.85)
        t.peindre(boule(x0, cy, r * 0.78, r), P_ECORCE, base=0.25, pente=0.6, graine=83 + g)   # (le bout)
        t.peindre(boule(x0, cy, r * 0.62, r * 0.8), P_BOIS_FIN, base=0.45, pente=0.45, taches=0.1, graine=86 + g,
                  lisere=False)
        for rr in (0.35, 0.65):   # (les cernes)
            for k in range(0, 360, 12):
                a_ = math.radians(k)
                t.point(x0 + r * 0.62 * rr * math.cos(a_), cy + r * 0.8 * rr * math.sin(a_), P_BOIS_FIN, 0.15)
        t.couleur(x0, cy, P_BOIS_FIN[0])
    return t.contour()


def farine_p():
    """Un sac de farine en toile, debout : la panse ronde et lourde au bas arrondi, le haut ouvert et roulé en
    bourrelet, la farine en dôme dedans ; un épi de blé imprimé sur le devant."""
    t = Toile()

    def panse(x, y):
        if not 10 <= y <= 30.5:
            return None
        w = 10.2 + 2.2 * math.sin((y - 10) / 20.5 * math.pi * 0.85)   # (plus large en bas, lourde)
        if y > 26.5:
            w -= 4.5 * (1 - math.sqrt(max(0.0, 1 - ((y - 26.5) / 4) ** 2)))
        if abs(x - 16) > w:
            return None
        return ((x - 16) / w * 0.9, max(-0.2, (y - 24) / 8) * 0.5)
    t.peindre(panse, P_TOILE, base=0.12, pente=0.9, taches=0.16, graine=60)
    for k, (x0, sg) in enumerate(((10, -1), (13.5, -1), (18.5, 1), (22, 1))):   # (les plis qui tombent du bord)
        for y in range(12, 18 + k % 2 * 3):
            x = x0 + sg * (y - 12) * 0.25
            t.point(x, y, P_TOILE, 0.25)
            t.point(x - 1, y, P_TOILE, 0.9)
    t.peindre(plat(16, 10, 11.6, 3.8, 0.5), P_TOILE, base=0.55, pente=0.4, taches=0.1, graine=61)   # (le bourrelet)
    t.peindre(plat(16, 10.2, 9.2, 2.6, 0.3), P_TOILE, base=0.0, pente=0.2, graine=62)   # (l'ouverture)
    t.peindre(lambda x, y: boule(16, 10, 8.6, 4.6)(x, y) if y <= 10.5 else None, P_LAIT, base=0.4, pente=0.6,
              taches=0.1, graine=63)   # (la farine, en dôme)
    for x, y in ((13, 7), (14, 7), (12, 8)):
        t.couleur(x, y, P_LAIT[5])
    for y in range(19, 27):   # (l'épi imprimé, discret)
        t.point(16, y, P_TOILE, 0.3)
    for k in range(3):
        y = 19.5 + k * 2
        for sg in (-1, 1):
            t.point(16 + sg * 1.1, y, P_TOILE, 0.3)
    t.point(16, 18, P_TOILE, 0.3)
    for x in range(6, 27):   # (le dessous du bourrelet, dans l'ombre)
        y = 12.6 + 1.2 * math.sin((x - 6) / 20 * math.pi)
        if t.plein(x, y):
            t.point(x, y, P_TOILE, 0.15)
    return t.contour()


P_PIMENT = hx('#2e0c1e', '#4f142e', '#792020', '#bb2a2a', '#e5302a', '#fa572e')


def epices_p():
    """Deux piments, l'un devant l'autre : épais sous le calice, effilés, la pointe recourbée ; la peau luisante, un
    petit calice vert foncé et sa queue fine et courbe."""
    t = Toile()
    for g, (ax, ay, bx, by) in enumerate(((19, 4, 5, 23), (27, 9, 12, 28))):
        t.peindre(fuseau(ax, ay, bx, by, 3.4, 0.9, 1.6), P_PIMENT, base=0.12, pente=0.95, taches=0.16, graine=64 + g)
        ux, uy = (bx - ax) / 24, (by - ay) / 24
        t.peindre(fuseau(bx - ux, by - uy, bx - 2.5, by + 2.2, 1.0, 0.6), P_PIMENT, base=0.2, graine=68 + g)   # (la pointe)
        for k in range(3, 16):   # (le reflet le long du piment)
            t.couleur(ax + ux * k - uy * 1.2, ay + uy * k + ux * 1.2, hx('#fc9c7c')[0] if k < 8 else P_PIMENT[5])
        t.peindre(boule(ax + 0.5, ay, 2.6, 1.9), P_EPINARD, base=0.25, pente=0.85, graine=66 + g)   # (le calice)
        tige(t, [(ax + 1, ay - 1), (ax + 2.5, ay - 3), (ax + 2, ay - 5)], P_VERT, 0.55)
    return t.contour()


def mout_p():
    """Une cuve de bois cerclée de fer : les douelles, deux cercles, le bord vu de haut, le moût qui mousse."""
    t = Toile()

    def largeur(y):
        return 13.2 - (y - 12) * 0.13

    def courbe(x, y):   # (un cercle horizontal vu de haut à 45° : une ellipse, son bord avant plus bas)
        k = (x - 16) / largeur(y)
        return 4.2 * math.sqrt(max(0.0, 1 - k * k))

    def cuve(x, y):
        w = largeur(y)
        if abs(x - 16) > w or y < 12 or y > 26 + courbe(x, y):
            return None
        return ((x - 16) / w * 0.9, 0.15)
    t.peindre(cuve, P_ECORCE, base=0.2, pente=0.85, taches=0.12, graine=87)
    for x0 in (7, 11.5, 16, 20.5, 25):   # (les joints des douelles)
        for y in range(13, 31):
            if t.plein(x0, y) and t.plein(x0, y + 1):
                t.point(x0, y, P_ECORCE, 0.3)
                t.point(x0 + 1, y, P_ECORCE, 0.8 if x0 < 16 else 0.6)
    for y0 in (13.2, 21.5):   # (les cercles de fer : ils épousent le bois, en courbe)
        for x in range(2, 31):
            y = y0 + courbe(x, y0)
            if t.plein(x, y) and t.plein(x, y + 1):
                t.point(x, y, P_FER, 1.0 if x < 16 else 0.75)
                t.point(x, y + 1, P_FER, 0.45 if x < 16 else 0.25)
    t.peindre(plat(16, 12, 13.2, 4.6, 0.5), P_ECORCE, base=0.55, pente=0.4, graine=88)   # (le bord, vu de haut)
    t.peindre(plat(16, 12.4, 11, 3.4, 0.3), AMBRE, base=0.3, pente=0.6, taches=0.15, graine=89)   # (le moût)
    for x, y in ((10, 11), (13, 12.5), (18, 11.5), (21, 12.8), (15, 10.5)):   # (la mousse)
        t.couleur(x, y, P_LAIT[4])
        t.couleur(x + 1, y, P_LAIT[3])
    return t.contour()


def herbes_p():
    """Un bouquet d'herbes de montagne : cinq tiges fines aux petites feuilles par paires, des fleurs mauves au
    bout, un lien rouge au pied."""
    t = Toile()
    for g, a in enumerate((-122, -106, -90, -74, -58)):
        ar = math.radians(a)
        ux, uy = math.cos(ar), math.sin(ar)
        n = 26
        for i in range(n):
            t.couleur(16 + ux * i, 30 + uy * i, P_VERT[1])
        for i in range(9, n - 3, 5):   # (les feuilles, par paires)
            x, y = 16 + ux * i, 30 + uy * i
            for sg in (-1, 1):
                fx, fy = x - uy * sg * 1.6, y + ux * sg * 1.6
                t.peindre(boule(fx + 0.5, fy + 0.5, 1.2, 1.0), P_VERT, base=0.2 + 0.05 * (i % 2), pente=0.8,
                          taches=0.0, graine=100 + g * 10 + i, lisere=False)
        x, y = 16 + ux * n, 30 + uy * n   # (la fleur)
        t.peindre(boule(x + 0.5, y + 0.5, 1.8, 1.8), P_FLEUR, base=0.3, pente=0.8, graine=130 + g)
    for x in range(13, 20):   # (le lien)
        t.point(x, 25, SAUCE, 0.5 if x < 16 else 0.3)
        t.point(x, 26, SAUCE, 0.25)
    return t.contour()


def trilobite_p():
    """Un trilobite fossile : le bouclier de la tête et ses deux yeux, trois lobes en long (l'axe bombé), les
    segments du thorax, la queue arrondie."""
    def corps(x, y):
        n = boule(16, 17.5, 10.5, 13)(x, y)
        if n is None:
            return None
        bosse = 0.35 * math.exp(-((x - 16) / 2.6) ** 2) * (1 if y > 10 else 0)
        return (n[0] * 0.9 - bosse * 0.6, n[1] * 0.9 - bosse)
    t = Toile().peindre(corps, P_FOSSILE, base=0.12, pente=0.9, taches=0.14, graine=90)
    for y in range(12, 28, 2):   # (les segments)
        for x in range(5, 28):
            if t.plein(x, y):
                t.point(x, y, P_FOSSILE, 0.2 if abs(x - 16) > 3 else 0.35)
    for y in range(11, 29):   # (les sillons qui bordent l'axe)
        for x in (12.5, 19.5):
            if t.plein(x, y):
                t.point(x, y, P_FOSSILE, 0.1)
    for x in range(7, 26):   # (le bord du bouclier de la tête)
        if t.plein(x, 10.5):
            t.point(x, 10.5, P_FOSSILE, 0.15)
    for ex in (10.5, 21.5):   # (les yeux)
        t.peindre(boule(ex, 8, 1.8, 1.5), P_FOSSILE, base=0.35, pente=0.8, graine=91)
        t.couleur(ex - 0.5, 7.5, P_FOSSILE[5])
    return t.contour()


DESSINS.update({
    'paille': paille_p, 'bois': rondins_p, 'farine': farine_p, 'epices': epices_p, 'mout_houblon': mout_p,
    'herbes_montagne': herbes_p, 'trilobite': trilobite_p,
    'graine_herbe': graine_de(herbes_p),
})


# ---------- lot 6 : l'équipement et les matériaux d'artisan (de 16 × 16 à 32 × 32, dans le style peint) ----------

P_CASQUE = hx('#6a3a10', '#a36514', '#d19b05', '#f6ab09', '#ffde24', '#fff88f')
P_CUIR = hx('#1c1018', '#2a212b', '#502a31', '#844939', '#a3723e', '#c88a5e')
P_TABLIER = hx('#14240c', '#1c2e10', '#36430a', '#3b511a', '#60761e', '#78ac35')
P_JEAN = hx('#141838', '#1e2a4a', '#27375d', '#375b81', '#6285a7', '#8eacc7')
P_SAC = hx('#2a1a34', '#3a1838', '#5a2a6a', '#7e3a8e', '#ad62c0', '#d6a2e0')
P_TENTE = hx('#14240c', '#36430a', '#3b511a', '#60761e', '#78ac35', '#b1d425')
P_TERRE_CUITE = hx('#4f142e', '#792020', '#a94b19', '#c66f39', '#e7985f', '#fbb28d')
P_CUIVRE = hx('#4f142e', '#792020', '#a94b19', '#da725c', '#e7985f', '#fbb28d')
P_OR = hx('#6a3a10', '#a36514', '#d19b05', '#f6ab09', '#ffde24', '#fff88f')
P_PLATINE = hx('#2a2f3c', '#56555e', '#81889c', '#b8c4d0', '#e2eaf2', '#ffffff')
P_ROCHE = hx('#1c1820', '#2a212b', '#3e3640', '#5a5366', '#746368', '#9c9186', '#c0b4a8')
P_FIL = hx('#5e2139', '#911d68', '#c83c90', '#de6fa7', '#f7cacc')
P_CORDE = hx('#502a31', '#844939', '#a3723e', '#cb9b52', '#e9c86d')
P_FLAMME = hx('#a36514', '#f6ab09', '#ffde24', '#fff88f', '#ffffff')


def casque_lampe():
    """Un casque de mineur : la bombe jaune et sa nervure, la visière vue de haut, la lampe ronde qui brille."""
    t = Toile()
    t.peindre(plat(16, 22, 15, 5.4, 0.5), P_CASQUE, base=0.3, pente=0.6, taches=0.1, graine=140)   # (la visière)
    t.peindre(lambda x, y: boule(16, 21, 12, 13)(x, y) if y <= 21.5 else None, P_CASQUE, base=0.1, pente=0.95,
              taches=0.14, graine=141)
    for y in range(9, 21):   # (la nervure du milieu)
        t.point(16, y, P_CASQUE, 0.95)
        t.point(17, y, P_CASQUE, 0.4)
    t.peindre(boule(16, 15, 4.2, 4), P_FER, base=0.2, pente=0.8, graine=142)   # (la lampe)
    t.peindre(boule(16, 15, 2.8, 2.6), P_FLAMME, base=0.45, pente=0.6, graine=143, lisere=False)
    amas(t, ((15, 14), (14, 14)), (255, 255, 255))
    return t.contour()


def chapeau_paille():
    """Un chapeau de paille vu de trois quarts : le grand bord tressé, la calotte, un ruban rouge."""
    t = Toile()
    t.peindre(plat(16, 20, 15.5, 7.4, 0.55), P_PAILLE, base=0.25, pente=0.65, taches=0.2, graine=144, pas=2)
    for k in range(0, 360, 10):   # (la tresse du bord, en cercles)
        a = math.radians(k)
        for rr in (0.6, 0.85):
            t.point(16 + 15.5 * rr * math.cos(a), 20 + 7.4 * rr * math.sin(a), P_PAILLE, 0.3 + 0.4 * (k % 20 == 0))
    t.peindre(lambda x, y: boule(16, 18, 8.6, 9)(x, y) if y <= 19 else None, P_PAILLE, base=0.15, pente=0.9,
              taches=0.2, graine=145, pas=2)
    for x in range(8, 25):   # (le ruban)
        y = 16.5 + 1.4 * math.sin((x - 7.4) / 17.2 * math.pi)
        for k in range(3):
            if t.plein(x, y + k):
                t.point(x, y + k, SAUCE, 0.7 - 0.2 * k if x < 16 else 0.45 - 0.15 * k)
    return t.contour()


def bottes():
    """Une paire de bottes de cuir : la tige, l'ouverture vue d'en haut, le pied, la semelle sombre."""
    t = Toile()
    for g, dx in enumerate((8, 0)):   # (la botte de derrière, puis celle de devant)
        def botte(x, y, dx=dx):
            x -= dx
            if 11 <= x <= 19 and 4 <= y <= 25:
                return ((x - 15) / 4.5 * 0.85, 0.15)
            if 4 <= x <= 19 and 21 <= y <= 28.5 and not (x < 8 and ((x - 8) / 4) ** 2 + ((y - 25) / 3.6) ** 2 > 1):
                return ((x - 11) / 8 * 0.5, (y - 23) / 6)
            return None
        t.peindre(botte, P_CUIR, base=0.15 - 0.06 * (g == 0), pente=0.9, taches=0.16, graine=146 + g)
        for x in range(4 + dx, 20 + dx):   # (la semelle)
            if t.plein(x, 28):
                t.point(x, 28, P_CUIR, 0.05)
        t.peindre(plat(15 + dx, 4.4, 4.2, 1.6, 0.2), P_CUIR, base=0.0, pente=0.2, graine=148 + g)   # (l'ouverture)
        for y in range(7, 22, 5):   # (les plis de la tige)
            t.point(12 + dx, y, P_CUIR, 0.9)
            t.point(13 + dx, y, P_CUIR, 0.6)
    return t.contour()


def gants_travail():
    """Une paire de gants de travail en cuir clair : les doigts, le pouce, le poignet en tissu."""
    t = Toile()
    for g, (cx, cy, sg) in enumerate(((20, 15, 1), (12, 18, -1))):
        def main_(x, y, cx=cx, cy=cy):
            return boule(cx, cy + 3, 5.4, 5.6)(x, y)
        for k in range(4):   # (les doigts)
            fx = cx - 4 + k * 2.6
            t.peindre(fuseau(fx, cy + 1, fx + sg * 0.3, cy - 8 + abs(k - 1.5) * 1.2, 1.4, 1.2), P_CORDE, base=0.18,
                      pente=0.85, taches=0.1, graine=150 + g * 5 + k)
        t.peindre(fuseau(cx - 5 * sg, cy + 4, cx - 9 * sg, cy - 1, 1.7, 1.4), P_CORDE, base=0.2, pente=0.85,
                  graine=158 + g)   # (le pouce)
        t.peindre(main_, P_CORDE, base=0.15, pente=0.9, taches=0.14, graine=160 + g)
        t.peindre(lambda x, y, cx=cx, cy=cy: ((x - cx) / 5.5 * 0.8, 0.2) if abs(x - cx) <= 5.4 and cy + 8 <= y <= cy + 12
                  else None, P_TABLIER, base=0.25, pente=0.75, graine=162 + g)   # (le poignet)
    return t.contour()


def tablier():
    """Un tablier de jardinier : la bavette, la grande poche, le cordon du cou, les liens de la taille."""
    t = Toile()
    for k in range(0, 181, 8):   # (le cordon du cou)
        a = math.radians(k)
        t.point(16 + 5.5 * math.cos(a), 6 - 4 * math.sin(a), P_CUIR, 0.6)
    def forme(x, y):
        if 10.5 <= x <= 21.5 and 6 <= y <= 13:
            return ((x - 16) / 6 * 0.6, 0.0)
        w = 8 + (y - 13) * 0.35
        if 13 < y <= 29 and abs(x - 16) <= w and not (y > 26 and abs(x - 16) > w - (y - 26) * 1.4):
            return ((x - 16) / w * 0.8, 0.15)
        return None
    t.peindre(forme, P_TABLIER, base=0.15, pente=0.9, taches=0.16, graine=164)
    for sg in (-1, 1):   # (les liens)
        t.peindre(fuseau(16 + sg * 8, 13.5, 16 + sg * 13, 18, 1.0, 0.8), P_TABLIER, base=0.3, graine=166 + sg)
    t.peindre(lambda x, y: (0.0, 0.2) if 10 <= x <= 22 and 18 <= y <= 24 else None, P_TABLIER, base=0.3, pente=0.6,
              graine=168)   # (la poche)
    for x in range(10, 23, 2):   # (la couture de la poche)
        t.point(x, 18, P_LAIT, 0.7)
    tige(t, [(13, 17), (14, 14)], P_CUIR, 0.5)   # (un outil dans la poche)
    return t.contour()


def salopette():
    """Une salopette en jean : la bavette et sa poche, les bretelles à boutons dorés, les deux jambes."""
    t = Toile()
    def forme(x, y):
        if 10 <= x <= 22 and 7 <= y <= 15:
            return ((x - 16) / 6 * 0.6, 0.0)
        if 15 < y <= 30 and 6.5 <= x <= 25.5 and not (y > 20 and 14.8 < x < 17.2):
            return ((x - 16) / 10 * 0.8, 0.1)
        return None
    for sg in (-1, 1):   # (les bretelles)
        t.peindre(fuseau(16 + sg * 5, 8, 16 + sg * 7.5, 1.5, 1.2, 1.2), P_JEAN, base=0.3, graine=170 + sg)
    t.peindre(forme, P_JEAN, base=0.15, pente=0.9, taches=0.18, graine=172)
    t.peindre(lambda x, y: (0.0, 0.2) if 12 <= x <= 20 and 9 <= y <= 13 else None, P_JEAN, base=0.4, pente=0.6,
              graine=173)   # (la poche)
    for x, y in ((11, 8), (21, 8)):   # (les boutons)
        t.peindre(boule(x, y, 1.4, 1.4), P_OR, base=0.35, pente=0.8, graine=174, lisere=False)
    for y in range(17, 30):   # (les coutures)
        t.point(9, y, P_CASQUE, 0.4)
        t.point(23, y, P_CASQUE, 0.3)
    return t.contour()


def tente():
    """Une tente canadienne vue de trois quarts : le pan de devant et son ouverture sombre, le toit en pente."""
    t = Toile()
    def toit(x, y):   # (le flanc droit, qui fuit vers le fond)
        if 16 <= x <= 30 and y <= 28 - (x - 16) * 0.35 and y >= 5 + (x - 16) * 0.55 + (x - 16 > 0) * 0:
            return (0.6, -0.4)
        return None
    def devant(x, y):
        if 5 <= y <= 28 and abs(x - 16) <= (y - 5) * 0.52:
            return (-0.2, 0.2)
        return None
    t.peindre(toit, P_TENTE, base=0.05, pente=0.95, taches=0.16, graine=181)
    t.peindre(devant, P_TENTE, base=0.2, pente=0.85, taches=0.16, graine=182)
    t.peindre(lambda x, y: (0.0, 0.0) if 14 <= y <= 28 and abs(x - 16) <= (y - 14) * 0.38 else None, P_ECORCE,
              base=0.0, pente=0.2, graine=183)   # (l'ouverture)
    for y in range(5, 29):   # (l'arête et le mât)
        t.point(16, y, P_TENTE, 1.0 if y < 14 else 0.6)
    for x, y in ((3, 28), (29, 26)):   # (les piquets)
        t.point(x, y, P_CUIR, 0.6)
        t.point(x, y - 1, P_CUIR, 0.8)
    return t.contour()


def lanterne_tempete():
    """Une lampe tempête : la poignée en anneau, le chapeau de métal, le globe de verre et sa flamme, le réservoir."""
    t = Toile()
    for k in range(0, 181, 6):   # (la poignée)
        a = math.radians(k)
        t.point(16 + 6.5 * math.cos(a), 6 - 4.5 * math.sin(a), P_FER, 0.75 if k > 90 else 0.45)
    t.peindre(plat(16, 6.8, 6.5, 2.2, 0.5), P_FER, base=0.3, pente=0.7, graine=184)   # (le chapeau)
    t.peindre(lambda x, y: ((x - 16) / 7 * 0.8, 0.3) if abs(x - 16) <= 6.5 - (y - 7) * 0.5 and 7 <= y <= 10
              else None, P_FER, base=0.25, pente=0.75, graine=185)
    t.peindre(lambda x, y: boule(16, 17.5, 7.2, 7.8)(x, y) if 10 <= y <= 24 else None, P_FLAMME, base=0.1,
              pente=0.8, taches=0.1, graine=186)   # (le globe éclairé)
    t.peindre(goutte(16, 19, 2.2, 5.5), P_FLAMME, base=0.75, pente=0.3, graine=187, lisere=False)   # (la flamme)
    for x in (10.5, 21.5):   # (les montants)
        for y in range(10, 25):
            t.point(x, y, P_FER, 0.4)
    t.peindre(lambda x, y: ((x - 16) / 9 * 0.8, 0.3) if abs(x - 16) <= 8.5 and 24 <= y <= 29 else None, SAUCE,
              base=0.12, pente=0.85, taches=0.1, graine=188)   # (le réservoir)
    t.peindre(plat(16, 24, 8.5, 2.4, 0.5), SAUCE, base=0.45, pente=0.5, graine=189)
    return t.contour()


def sac(pal, petit):
    """Un sac de toile : la panse, le rabat et sa boucle, la bandoulière ; le petit sac laisse dépasser des herbes."""
    def d():
        t = Toile()
        h = 0.8 if petit else 1.0
        for k in range(0, 181, 6):   # (la bandoulière / les anses)
            a = math.radians(k)
            t.point(16 + 9 * math.cos(a), 11 - 8 * h * math.sin(a), P_CUIR, 0.55 if k > 90 else 0.35)
        if petit:
            for k, (bx, by) in enumerate(((10, 4), (14, 2), (19, 3.5))):   # (des herbes qui dépassent)
                t.peindre(fuseau(14 + k * 2, 12, bx, by, 1.4, 0.8), P_VERT, base=0.25, pente=0.8, graine=190 + k)
        def panse(x, y):
            if not rond_bas(x, y, 4, 28, 11, 29.5, 6):
                return None
            return ((x - 16) / 12 * 0.85, max(0.0, (y - 23) / 7) * 0.5)
        t.peindre(panse, pal, base=0.15, pente=0.9, taches=0.16, graine=194)
        t.peindre(lambda x, y: ((x - 16) / 12 * 0.6, -0.2) if rond_bas(x, y, 4.5, 27.5, 10.5, 19.5, 4) else None,
                  pal, base=0.35, pente=0.7, taches=0.12, graine=195)   # (le rabat)
        for x in range(6, 27, 2):   # (la couture du rabat)
            t.point(x, 12, pal, 0.85)
        t.peindre(lambda x, y: (0.0, 0.0) if 14 <= x <= 18 and 17 <= y <= 21 else None, P_OR, base=0.35,
                  pente=0.6, graine=196)   # (la boucle)
        t.point(16, 19, P_OR, 0.05)
        return t.contour()
    return d


P_PEAU = hx('#5e2a22', '#9c4a34', '#d07a52', '#eca274', '#fbc79a', '#ffe2c0')


def main_ouverte():
    """La main (la roue des outils) : la paume ouverte, vue de face ; cinq doigts ronds, un peu écartés, chacun son
    ombre à droite et sa phalange claire ; le pli de la paume, le revers d'une manche au poignet."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 8 * 0.8, 0.25) if abs(x - 16.5) <= 6.4 and 26.5 <= y <= 31 else None, P_JEAN,
              base=0.2, pente=0.75, taches=0.08, graine=501)   # (la manche)
    t.peindre(lambda x, y: ((x - 16) / 8 * 0.8, -0.3) if abs(x - 16.5) <= 7.2 and 25.5 <= y <= 28 else None, P_JEAN,
              base=0.42, pente=0.6, taches=0.06, graine=502)   # (son revers)
    # les doigts, du petit doigt au pouce : (racine, bout, largeurs)
    for k, (ax, ay, bx, by, wa, wb) in enumerate(((23.2, 17, 27.6, 7.4, 2.5, 2.1), (19.8, 15, 21.4, 2.6, 2.7, 2.3),
                                                  (15.6, 15, 15, 1, 2.8, 2.4), (11.6, 16, 8.8, 3.4, 2.7, 2.3))):
        t.peindre(fuseau(ax, ay, bx, by, wa, wb), P_PEAU, base=0.3, pente=0.68, taches=0.05, graine=503 + k)
    t.peindre(boule(16.6, 19.6, 8.6, 7.8), P_PEAU, base=0.34, pente=0.62, taches=0.07, graine=508, lisere=False)   # (la paume)
    t.peindre(fuseau(12.4, 24, 3.2, 14.6, 3.7, 2.3), P_PEAU, base=0.32, pente=0.68, taches=0.05, graine=509)   # (le pouce)
    t.peindre(boule(12.6, 22.4, 4.4, 4.2), P_PEAU, base=0.44, pente=0.5, taches=0.04, graine=510, lisere=False)
    for x, y in ((15.4, 16.8), (16.4, 17.4), (17.4, 17.8), (18.4, 18), (19.4, 17.8), (20.4, 17.2)):   # (le pli de la paume)
        t.point(x, y, P_PEAU, 0.36)
    for x, y in ((16.6, 20.4), (16.9, 21.4), (17, 22.4), (16.7, 23.4)):   # (celui du pouce)
        t.point(x, y, P_PEAU, 0.42)
    for x, y in ((25.4, 11.6), (20.6, 8), (15.2, 7), (10.2, 9)):   # (les phalanges)
        t.point(x, y, P_PEAU, 0.42)
        t.point(x + 1, y, P_PEAU, 0.36)
    return t.contour()


P_TOILE_SAC = hx('#3a1a16', '#6a3220', '#a0562c', '#cc7e3e', '#e8a85c', '#fbd494')
P_RABAT = hx('#2e100e', '#5e2418', '#8e3e22', '#b85e32', '#dc8a4e')
P_COUVERTURE = hx('#141838', '#26386a', '#3c60a0', '#6a94c8', '#b0d0ea')


def sac_a_dos():
    """Le sac à dos : sa couverture roulée sanglée sur le dessus, le rabat de cuir et ses deux sangles à boucle, la poche
    de devant, les poches des côtés, le bout d'une bretelle."""
    t = Toile()
    for k in range(0, 181, 5):   # (la poignée, derrière la couverture)
        a = math.radians(k)
        t.point(16 + 4.5 * math.cos(a), 5 - 4 * math.sin(a), P_CUIR, 0.75 if k > 90 else 0.45)
    for x0, x1, g in ((2.6, 8, 521), (24, 29.4, 522)):   # (les poches des côtés)
        t.peindre(lambda x, y, x0=x0, x1=x1: ((x - (x0 + x1) / 2) / 4 + (0.25 if x0 > 16 else -0.1), 0.15)
                  if rond_bas(x, y, x0, x1, 17.5, 28, 2.4) else None, P_CUIR, base=0.16, pente=0.8, taches=0.1, graine=g)
        for x in range(int(x0) + 1, int(x1) + 1):
            t.point(x, 18, P_CUIR, 0.85 if x0 < 16 else 0.6)
    t.peindre(lambda x, y: ((x - 16) / 11 * 0.8, max(0.0, (y - 22) / 9) * 0.6) if rond_bas(x, y, 5.6, 26.4, 8, 30, 5) else None,
              P_TOILE_SAC, base=0.14, pente=0.86, taches=0.12, graine=523)   # (le corps, de grosse toile)
    t.peindre(lambda x, y: ((x - 16) / 8 * 0.7, max(0.0, (y - 25) / 5) * 0.5) if rond_bas(x, y, 9.4, 22.6, 20.4, 28.4, 3) else None,
              P_TOILE_SAC, base=0.24, pente=0.76, taches=0.04, graine=524)   # (la poche de devant)
    for x in range(10, 23):   # (son bord du haut, dans l'ombre du rabat)
        t.point(x, 20.6, P_TOILE_SAC, 0.05)
        t.point(x, 21.6, P_TOILE_SAC, 0.95 if x < 18 else 0.7)
    t.peindre(lambda x, y: ((x - 16) / 12 * 0.75, -0.25 + (y - 9) / 30) if rond_bas(x, y, 5, 27, 7.4, 19.4, 5) else None,
              P_RABAT, base=0.2, pente=0.78, taches=0.05, graine=525)   # (le rabat de cuir)
    for x in range(5, 28):   # (son bord : un trait d'ombre dessous ; sa surpiqûre)
        y = max((q for q in range(8, 20) if rond_bas(x, q, 5, 27, 7.4, 19.4, 5)), default=None)
        if y:
            t.point(x, y + 1, P_TOILE_SAC, 0.0)
            if x % 2 == 0 and 7 < x < 25:
                t.point(x, y - 1, P_TOILE_SAC, 0.8)
    t.peindre(lambda x, y: (0.15 * (x - 16) / 13, (y - 6.4) / 4.4) if 3 <= x <= 29 and 2.6 <= y <= 10.4
              and (4.4 <= x <= 27.6 or 3.8 <= y <= 9.2) else None, P_COUVERTURE, base=0.12, pente=0.92, taches=0.08, graine=526)   # (la couverture)
    for y in (4, 5.6, 7.2, 8.8):   # (son bout roulé, à droite)
        t.point(27.4, y, P_COUVERTURE, 0.25)
    for x in (12.4, 13.4, 19, 20):   # (ses rayures)
        for y in range(3, 11):
            if t.plein(x, y):
                t.point(x, y, P_CREME_SAC, 0.9 - 0.08 * abs(y - 5))
    for x in (9, 23):   # (les deux sangles : elles serrent la couverture, passent le rabat, leur boucle)
        t.peindre(lambda x_, y, x=x: ((x_ - x) / 3, (y - 7) / 24) if abs(x_ - x) <= 1.3 and 2.4 <= y <= 23.4 else None, P_ECORCE,
                  base=0.3, pente=0.6, taches=0.0, graine=527)
        t.peindre(lambda x_, y, x=x: ((x_ - x) / 4, (y - 19) / 4) if abs(x_ - x) <= 2 and 17 <= y <= 21 else None, P_OR,
                  base=0.3, pente=0.7, taches=0.0, graine=528)
        t.point(x - 0.4, 19, P_OR, 0.0)
        t.point(x - 0.4, 18, P_OR, 0.0)
    t.peindre(lambda x, y: (0.0, 0.1) if abs(x - 16) <= 1.6 and 23 <= y <= 25.6 else None, P_OR, base=0.35, pente=0.6, graine=529)
    t.point(15.6, 24.4, P_OR, 0.0)
    return t.contour()


P_CREME_SAC = hx('#7a6a5a', '#b8a68e', '#e2d6c0', '#f8f0e0')


def fibre():
    """Une botte de fibres végétales : de longs brins verts, nouée au milieu d'un lien de raphia."""
    t = Toile()
    for k in range(9):
        x0 = 9 + k * 1.8
        ecart = (k - 4) * 0.9
        t.peindre(fuseau(x0 + ecart * 0.5, 16, x0 + ecart, 2.5 + abs(k - 4) * 0.6, 1.2, 0.6), P_VERT,
                  base=0.15 + 0.08 * (k % 3), pente=0.8, taches=0.1, graine=200 + k, lisere=k % 2 == 0)
        t.peindre(fuseau(x0 + ecart * 0.5, 16, x0 + ecart * 1.3, 29.5 - abs(k - 4) * 0.4, 1.2, 0.7), P_VERT,
                  base=0.1 + 0.08 * (k % 3), pente=0.8, taches=0.1, graine=210 + k, lisere=k % 2 == 0)
    t.peindre(lambda x, y: ((x - 16) / 9 * 0.8, 0.2) if abs(x - 16) <= 8.5 and 14 <= y <= 18 else None, P_PAILLE,
              base=0.25, pente=0.75, graine=220)   # (le lien)
    return t.contour()


def planche():
    """Une planche de bois en diagonale, vue de haut à 45° : le dessus veiné, la tranche, le bout scié."""
    t = Toile()
    ax, ay, bx, by = 4, 26, 26, 4
    lg = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / lg, (by - ay) / lg
    def dessus(x, y):
        s_ = ((x - ax) * ux + (y - ay) * uy) / lg
        d = (x - ax) * -uy + (y - ay) * ux
        return (-0.2, -0.6) if 0 <= s_ <= 1 and -4.2 <= d <= 0.5 else None
    def tranche(x, y):
        s_ = ((x - ax) * ux + (y - ay) * uy) / lg
        d = (x - ax) * -uy + (y - ay) * ux
        return (0.3, 0.6) if 0 <= s_ <= 1 and 0.5 < d <= 3.2 else None
    t.peindre(tranche, P_ECORCE, base=0.25, pente=0.7, taches=0.12, graine=221)
    t.peindre(dessus, P_BOIS_FIN, base=0.2, pente=0.8, taches=0.2, graine=222, pas=3)
    for k, off in enumerate((-3.2, -1.8, -0.6)):   # (les veines)
        for s_ in range(2, int(lg) - 1):
            if (s_ + k * 3) % 9 < 6:
                t.point(ax + ux * s_ - uy * off, ay + uy * s_ + ux * off, P_BOIS_FIN, 0.15)
    t.peindre(boule(ax + ux * 14 - uy * -1.8, ay + uy * 14 + ux * -1.8, 1.4, 1.0), P_ECORCE, base=0.3, pente=0.6,
              graine=223, lisere=False)   # (un nœud)
    return t.contour()



P_PAPIER = hx('#3e2e36', '#6e5a58', '#9c8670', '#c2ae92', '#dccaa8', '#ece0c4', '#f8f0dc', '#fffbf0')
P_PAPIER_FROID = hx('#2e3040', '#5a5c6a', '#8a8a90', '#b4b0a8', '#d4cec0', '#e8e4d8', '#f6f4ec')
P_ENCRE = hx('#1e2a4a', '#375b81', '#8eacc7')


def papier():
    """Une petite pile de feuilles de papier, vue de haut à 45° : trois feuilles décalées (la tranche de la pile dans
    l'ombre), le dessus de la feuille du haut un peu bombé, quelques lignes d'écriture, une ficelle en travers."""
    t = Toile()

    def feuille(cx, cy, a, epais):
        ca, sa = math.cos(a), math.sin(a)
        def f(x, y):
            u = (x - cx) * ca + (y - cy) * sa
            v = -(x - cx) * sa + (y - cy) * ca
            if abs(u) <= 10 and -7.5 <= v <= 7.5:
                return (u / 10 * 0.85 + 0.15 * math.sin(v * 0.6), -0.45 + v / 7.5 * 0.55)
            if abs(u) <= 10 and 7.5 < v <= 7.5 + epais:   # (la tranche, dans l'ombre)
                return (u / 10 * 0.5, 0.85)
            return None
        return f
    for k, (cx, cy, a) in enumerate(((18, 20, 0.34), (15, 17.5, -0.22), (16, 14, 0.06))):
        t.peindre(feuille(cx, cy, a, 2.4 if k == 0 else 1.4), P_PAPIER_FROID if k == 1 else P_PAPIER, base=0.12 + 0.1 * k,
                  pente=0.95, taches=0.22, graine=640 + k, pas=3)
    for j in range(4):   # (les lignes d'écriture)
        y = 10 + j * 2.7
        for x in range(8, 23 - (6 if j == 3 else 0)):
            if (x * 7 + j * 3) % 11 < 8:
                t.point(x + 0.5, y + (x - 16) * 0.06, P_ENCRE, 0.2 + 0.4 * ((x + j) % 3 == 0))
    # (la ficelle qui tient la pile, en travers)
    t.peindre(fuseau(4.5, 24, 27.5, 8.5, 0.9, 0.9), P_CORDE, base=0.2, pente=0.8, taches=0.2, graine=651)
    return t.contour()

def conserve():
    """Une boîte de conserve : le cylindre, le couvercle vu de haut et son anneau, l'étiquette rayée."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 10 * 0.9, 0.1) if abs(x - 16) <= 9.8 and 7 <= y <= 27 + 2.6 *
              math.sqrt(max(0.0, 1 - ((x - 16) / 9.8) ** 2)) else None, P_PLATINE, base=0.15, pente=0.85,
              graine=229)
    t.peindre(lambda x, y: ((x - 16) / 10 * 0.9, 0.1) if abs(x - 16) <= 9.8 and 11 <= y <= 24 + 2.6 *
              math.sqrt(max(0.0, 1 - ((x - 16) / 9.8) ** 2)) else None, SAUCE, base=0.15, pente=0.85, taches=0.1,
              graine=230)   # (l'étiquette)
    for y0 in (14.5, 19):   # (les bandes claires de l'étiquette, en courbe)
        for x in range(6, 27):
            y = y0 + 2.6 * math.sqrt(max(0.0, 1 - ((x - 16) / 9.8) ** 2))
            for k in range(2):
                if t.plein(x, y + k):
                    t.point(x, y + k, P_LAIT, 0.85 if x < 16 else 0.55)
    t.peindre(plat(16, 7, 9.8, 2.8, 0.5), P_PLATINE, base=0.5, pente=0.45, graine=231)   # (le couvercle)
    for k in range(0, 360, 12):   # (son anneau)
        a = math.radians(k)
        t.point(16 + 7 * math.cos(a), 7 + 1.9 * math.sin(a), P_PLATINE, 0.25)
    return t.contour()


def clous():
    """Quatre clous de fer : la tête ronde vue de haut, la tige qui s'effile, un reflet."""
    t = Toile()
    for g, (hx_, hy, bx, by) in enumerate(((7, 7, 20, 26), (14, 4, 26, 21), (5, 15, 15, 30), (21, 6, 29, 14))):
        t.peindre(fuseau(hx_, hy, bx, by, 1.4, 0.4, 1.0), P_FER, base=0.25, pente=0.8, graine=232 + g)
        t.peindre(boule(hx_, hy, 2.6, 2.0), P_FER, base=0.3, pente=0.8, graine=236 + g)
        t.point(hx_ - 1, hy - 1, P_FER, 1.0)
    return t.contour()


def charniere():
    """Une charnière de fer : deux ailes percées de trous de vis, le nœud roulé au milieu."""
    t = Toile()
    for g, sg in enumerate((-1, 1)):
        t.peindre(lambda x, y, sg=sg: ((x - 16) / 13 * 0.4, 0.1) if 0.8 <= (x - 16) * sg <= 12.5 and 9 <= y <= 25
                  else None, P_FER, base=0.25 + 0.1 * g, pente=0.75, taches=0.08, graine=240 + g)
        for y in (12, 22):
            cx = 16 + sg * 7.5
            t.peindre(boule(cx, y, 1.6, 1.6), P_FER, base=0.0, pente=0.3, graine=242 + g, lisere=False)
            t.point(cx - 0.5, y - 0.5, P_FER, 0.0)
    t.peindre(lambda x, y: ((x - 16) / 2 * 0.9, 0.0) if abs(x - 16) <= 1.8 and 7 <= y <= 27 else None, P_FER,
              base=0.2, pente=0.85, graine=244)
    for y in (13, 21):
        t.point(15, y, P_FER, 0.05)
    return t.contour()


def lame():
    """Une lame d'acier en diagonale : le fil biseauté et brillant, le dos plus sombre, la soie."""
    t = Toile()
    t.peindre(fuseau(5, 27, 10, 22, 1.6, 1.6), P_CUIR, base=0.25, pente=0.8, graine=245)   # (la soie)
    ax, ay, bx, by = 9, 23, 29, 3
    def lame_(x, y):
        lg = math.hypot(bx - ax, by - ay)
        ux, uy = (bx - ax) / lg, (by - ay) / lg
        s_ = ((x - ax) * ux + (y - ay) * uy) / lg
        d = (x - ax) * -uy + (y - ay) * ux
        w = 3.0 * (1 - max(0.0, s_ - 0.75) * 4) if s_ > 0.75 else 3.0
        if not 0 <= s_ <= 1 or not -w * 0.4 <= d <= w:
            return None
        return (-0.4, -0.5) if d > w * 0.35 else (0.3, 0.4)
    t.peindre(lame_, P_PLATINE, base=0.15, pente=0.85, graine=246)
    for k in range(3, 24, 2):   # (l'éclat sur le fil)
        t.point(ax + k * 0.71 + 1.2, ay - k * 0.71 + 1.2, P_PLATINE, 1.0)
    return t.contour()


def fil():
    """Une pelote de laine rose : les tours de fil qui se croisent, un bout qui pend."""
    t = Toile()
    t.peindre(boule(15, 15, 11, 10.5), P_FIL, base=0.12, pente=0.95, taches=0.1, graine=247)
    for k, ang in enumerate((-30, 20, 70, 110)):   # (les tours de fil)
        a = math.radians(ang)
        for i in range(-10, 11):
            for off in (-4, 0, 4):
                x = 15 + i * math.cos(a) - off * math.sin(a)
                y = 15 + i * math.sin(a) * 0.95 + off * math.cos(a)
                if t.plein(x, y) and (i + k) % 3:
                    t.point(x, y, P_FIL, 0.85 if (x - 15) + (y - 15) < 0 else 0.3)
    tige(t, [(22, 22), (25, 27), (29, 28), (30, 25)], P_FIL, 0.6)
    return t.contour()


def tissu():
    """Un rouleau de tissu bleu couché, vu de trois quarts : le rouleau, sa tranche en spirale à gauche, un pan
    déroulé qui retombe devant en plis."""
    t = Toile()
    t.peindre(fuseau(9, 13, 27, 13, 6.4, 6.4), P_JEAN, base=0.12, pente=0.92, taches=0.14, graine=249)
    t.peindre(lambda x, y: (0.0, 0.1 + 0.25 * math.sin(x * 0.9)) if 10 <= x <= 26 and 15 <= y <= 28.5 - (x - 10) * 0.08
              else None, P_JEAN, base=0.35, pente=0.5, taches=0.1, graine=248)   # (le pan qui retombe, en plis)
    for x in range(11, 26, 3):   # (les plis)
        for y in range(17, 28):
            if t.plein(x, y):
                t.point(x, y, P_JEAN, 0.2)
    t.peindre(boule(9, 13, 4.0, 6.4), P_JEAN, base=0.4, pente=0.55, graine=250)   # (la tranche)
    for k in range(0, 900, 18):   # (la spirale)
        a = math.radians(k)
        r = 0.8 + k / 900 * 4.6
        t.point(9 + r * 0.6 * math.cos(a), 13 + r * math.sin(a), P_JEAN, 0.2)
    t.peindre(boule(9, 13, 1.0, 1.4), P_BOIS_FIN, base=0.4, pente=0.6, graine=251, lisere=False)   # (le mandrin)
    return t.contour()


def corde():
    """Une corde lovée vue de haut à 45° : des tours qui s'empilent, torsadés, un bout qui s'échappe."""
    t = Toile()
    for k in range(4):   # (du tour du bas, plus large, au tour du haut)
        rx, ry, cy = 13 - k * 0.8, 7.5 - k * 0.4, 21 - k * 3
        for a_ in range(0, 360, 4):
            a = math.radians(a_)
            x, y = 16 + rx * math.cos(a), cy + ry * math.sin(a)
            devant = math.sin(a) > -0.2
            t.peindre(boule(x, y, 1.8, 1.8), P_CORDE, base=0.25 if devant else 0.05, pente=0.8, taches=0.0,
                      graine=252 + k, lisere=False)
        for a_ in range(0, 360, 16):   # (la torsade)
            a = math.radians(a_)
            t.point(16 + rx * math.cos(a), cy + ry * math.sin(a) + 0.8, P_CORDE, 0.1)
    t.peindre(fuseau(27, 14, 30, 4, 1.7, 1.4), P_CORDE, base=0.3, pente=0.8, graine=256)
    return t.contour()


def colorant(pal):
    """Une coupelle de bois pleine de pigment en poudre, en dôme, sa couleur vive."""
    def d():
        t = Toile()
        t.peindre(lambda x, y: ((x - 16) / 13 * 0.9, 0.2) if abs(x - 16) <= 13 - (y - 16) * 0.5 and 16 <= y <= 27
                  + 1.6 * math.sqrt(max(0.0, 1 - ((x - 16) / 8) ** 2)) else None, P_CUIR, base=0.2, pente=0.8,
                  taches=0.12, graine=257)
        t.peindre(plat(16, 16, 13, 4.2, 0.5), P_BOIS_FIN, base=0.3, pente=0.6, graine=258)   # (le bord)
        t.peindre(lambda x, y: boule(16, 16.5, 11, 8.5)(x, y) if y <= 17.5 else None, pal, base=0.15, pente=0.9,
                  taches=0.25, graine=259, pas=2)   # (le pigment, en dôme)
        for x, y in ((10, 12), (13, 10), (19, 11), (22, 14)):   # (des grains plus clairs)
            t.point(x, y, pal, 1.0)
        return t.contour()
    return d


def engrais():
    """Un tas d'engrais : la terre brune et grumeleuse, des éclats violets (sa magie de fertilité)."""
    t = Toile()
    t.peindre(lambda x, y: boule(16, 27, 14, 20)(x, y) if y <= 28.5 else None, P_ECORCE, base=0.15, pente=0.9,
              taches=0.3, graine=260, pas=2)
    for x, y in ((9, 20), (14, 15), (20, 19), (17, 24), (11, 25), (23, 25)):   # (des mottes)
        t.peindre(boule(x, y, 1.6, 1.4), P_ECORCE, base=0.35, pente=0.7, graine=261 + x, lisere=False)
    for x, y in ((5, 9), (25, 6), (28, 15), (19, 4)):   # (les éclats)
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            t.couleur(x + dx, y + dy, P_SAC[4] if dx or dy else (255, 255, 255))
    return t.contour()


def minerai(eclats):
    """Un bloc de roche, ses facettes, et des éclats du métal qui affleurent."""
    def d():
        t = Toile().peindre(boule(16, 18, 14, 11, lobes=5, prof=0.12, rot=0.5), P_ROCHE, base=0.12, pente=0.95,
                            taches=0.2, graine=270)
        for i in range(7):   # (une arête)
            t.point(9 + i, 12 + i // 2, P_ROCHE, 0.95)
            t.point(9 + i, 13 + i // 2, P_ROCHE, 0.2)
        for g, (x, y) in enumerate(((10, 18), (17, 14), (22, 20), (14, 23), (20, 11), (8, 14))):
            t.peindre(boule(x, y, 1.9, 1.5), eclats, base=0.2, pente=0.8, graine=271 + g, lisere=False)
            t.point(x - 0.6, y - 0.6, eclats, 1.0)
        return t.contour()
    return d


def lingot(pal):
    """Un lingot vu de haut à 45° : le dessus clair et son reflet, la face avant, le flanc droit dans l'ombre."""
    def d():
        t = Toile()
        def face(x, y):
            if 4 <= x <= 24 and 18 <= y <= 26 and x >= 4 + (y - 18) * 0 and not (x < 4 + (26 - y) * 0):
                return (0.0, 0.4)
            if 13 <= y < 18 and 6 + (18 - y) * 0.6 <= x <= 24 + (18 - y) * 0.9 - (18 - y) * 0.3:
                return (-0.3, -0.8)
            if 24 < x <= 28.5 and 13 + (x - 24) * 0 <= y <= 26 - (x - 24) * 1.2 and y >= 18 - (x - 24) * 1.1:
                return (0.85, 0.1)
            return None
        t.peindre(face, pal, base=0.08, pente=1.0, taches=0.1, graine=280)
        for x in range(9, 21):   # (le reflet du dessus)
            t.point(x, 15, pal, 1.0)
        for y in range(19, 25):
            t.point(6, y, pal, 0.85)
        return t.contour()
    return d


DESSINS.update({
    'casque_lampe': casque_lampe, 'chapeau_paille': chapeau_paille, 'bottes': bottes,
    'gants_travail': gants_travail, 'tablier': tablier, 'salopette': salopette,
    'tente': tente, 'lanterne_tempete': lanterne_tempete, 'sac_petit': sac(P_TOILE, True),
    'sac_grand': sac(P_SAC, False), 'fibre': fibre, 'planche': planche, 'papier': papier, 'conserve': conserve,
    'clous': clous, 'charniere': charniere, 'lame': lame, 'fil': fil, 'tissu': tissu, 'corde': corde,
    'colorant_rouge': colorant(P_PIMENT), 'colorant_orange': colorant(P_ORANGE), 'colorant_jaune': colorant(P_OR),
    'colorant_vert': colorant(P_VERT), 'colorant_bleu': colorant(P_SARDINE), 'colorant_violet': colorant(P_SAC),
    'engrais': engrais,
    'minerai_fer': minerai(P_CUIVRE), 'minerai_cuivre': minerai(hx('#1c3a30', '#256533', '#4f9673', '#7bcc9c')),
    'minerai_or': minerai(P_OR), 'minerai_platine': minerai(P_PLATINE),
    'lingot_fer': lingot(P_FER), 'lingot_cuivre': lingot(P_CUIVRE), 'lingot_or': lingot(P_OR),
    'lingot_platine': lingot(P_PLATINE),
    'pomme_doree': lambda: pomme_peinte(hx('#4a2a10', '#6a3a10', '#a36514', '#d19b05', '#f6ab09', '#ffde24', '#fff88f'),
                                         (255, 255, 255)),
})


# ---------- lot 6, repris : les lingots, la lampe tempête, le tablier ----------

def dans_poly(x, y, pts):
    """Le point (x, y) est-il dans le polygone pts ?"""
    dedans = False
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            dedans = not dedans
    return dedans


def lingot(pal):
    """Un lingot vu de haut à 45° : un tronc de pyramide (le dessus plus petit que la base), le dessus le plus clair
    avec son poinçon, la face avant en pente, les flancs ; un liseré de lumière sur l'arête du devant."""
    def ecran(X, D, H):
        return (16 + X + D * 0.3, 26 - H * 0.85 - D * 0.85)

    def d():
        t = Toile()
        b = [ecran(-13.5, 0, 0), ecran(12.5, 0, 0), ecran(12.5, 12, 0), ecran(-13.5, 12, 0)]
        h = [ecran(-10.5, 2.2, 5), ecran(9.5, 2.2, 5), ecran(9.5, 9.8, 5), ecran(-10.5, 9.8, 5)]
        faces = (([b[3], b[0], h[0], h[3]], (-0.85, -0.2)),   # (le flanc gauche)
                 ([b[1], b[2], h[2], h[1]], (0.85, 0.15)),    # (le flanc droit)
                 ([b[0], b[1], h[1], h[0]], (0.0, 0.45)),     # (la face avant)
                 (h, (-0.2, -0.9)))                           # (le dessus)
        for k, (poly, n) in enumerate(faces):
            t.peindre(lambda x, y, poly=poly, n=n: n if dans_poly(x, y, poly) else None, pal, base=0.05, pente=1.0,
                      taches=0.08, graine=280 + k, lisere=False)
        (xa, ya), (xb, yb) = h[0], h[1]
        for i in range(int(xb - xa)):   # (l'arête du devant, brillante)
            t.point(xa + i + 0.5, ya + 0.3, pal, 1.0)
        cx, cy = (h[0][0] + h[2][0]) / 2, (h[0][1] + h[2][1]) / 2
        cx, cy = round(cx), round(cy)
        for dx in range(-3, 4):   # (le poinçon : un cartouche en creux, l'ombre en haut et à gauche)
            t.couleur(cx + dx, cy - 2, pal[1])
            t.couleur(cx + dx, cy + 2, pal[2])
            if abs(dx) < 3:
                for dy in (-1, 0, 1):
                    t.couleur(cx + dx, cy + dy, pal[-2])
        for dy in range(-2, 3):
            t.couleur(cx - 4, cy + dy, pal[1])
            t.couleur(cx + 4, cy + dy, pal[2])
        return t.contour()
    return d


def lanterne_tempete():
    """Une lampe tempête : l'anse de fil, le chapeau rouge en cône vu de haut, le globe de verre bombé qui luit, sa
    flamme, les quatre gardes de fil qui l'enserrent, le réservoir rouge et son bouchon."""
    t = Toile()
    for k in range(0, 181, 5):   # (l'anse)
        a = math.radians(k)
        t.point(16 + 8 * math.cos(a), 7.5 - 6 * math.sin(a), P_FER, 0.8 if k > 90 else 0.45)
    t.peindre(lambda x, y: ((x - 16) / 8 * 0.8, -0.3) if 4 <= y <= 9.5 and abs(x - 16) <= 2.5 + (y - 4) * 1.0
              else None, SAUCE, base=0.15, pente=0.85, taches=0.08, graine=300)   # (le chapeau)
    t.peindre(plat(16, 4.2, 2.6, 1.0, 0.3), P_FER, base=0.4, pente=0.6, graine=301)   # (la cheminée)
    t.peindre(lambda x, y: boule(16, 17.5, 7.6, 8.2)(x, y) if 10 <= y <= 24.5 else None, P_FLAMME, base=0.05,
              pente=0.75, taches=0.08, graine=302)   # (le globe)
    t.peindre(goutte(16, 19.5, 2.3, 6), P_FLAMME, base=0.75, pente=0.3, graine=303, lisere=False)   # (la flamme)
    for k in range(4):   # (les reflets du verre)
        t.couleur(11, 14 + k, (255, 255, 255) if k < 2 else P_FLAMME[3])
    for dx in (-7.2, -3.4, 3.4, 7.2):   # (les gardes de fil, qui suivent le globe)
        for y in range(10, 25):
            x = 16 + dx * math.sqrt(max(0.15, 1 - ((y - 17.5) / 8.6) ** 2))
            t.point(x, y, P_FER, 0.6 if dx < 0 else 0.3)
    t.peindre(lambda x, y: ((x - 16) / 9.5 * 0.8, 0.2) if abs(x - 16) <= 9.5 and 24 <= y <= 27.5 +
              1.8 * math.sqrt(max(0.0, 1 - ((x - 16) / 9.5) ** 2)) else None, SAUCE, base=0.1, pente=0.9,
              taches=0.1, graine=304)   # (le réservoir)
    t.peindre(plat(16, 24, 9.5, 2.6, 0.5), SAUCE, base=0.45, pente=0.5, graine=305)   # (son dessus)
    t.peindre(boule(22, 23.5, 1.4, 1.1), P_FER, base=0.4, pente=0.6, graine=306, lisere=False)   # (le bouchon)
    return t.contour()


def tablier():
    """Un tablier de jardinier en toile écrue : la bavette étroite aux coins arrondis et son cordon passé au cou, la
    jupe plus large qui s'évase un peu, les liens noués en boucle à la taille, la grande poche verte et un plantoir."""
    t = Toile()
    for k in range(0, 181, 6):   # (le cordon du cou)
        a = math.radians(k)
        t.point(16 + 4.2 * math.cos(a), 6 - 3.6 * math.sin(a), P_CUIR, 0.65 if k > 90 else 0.4)
    for sg in (-1, 1):   # (les liens : une boucle de chaque côté, un bout qui pend)
        for k in range(0, 360, 12):
            a = math.radians(k)
            t.point(16 + sg * 11.5 + 2.2 * math.cos(a), 13.5 + 1.4 * math.sin(a), P_TOILE, 0.55)
        t.peindre(fuseau(16 + sg * 11, 14.5, 16 + sg * 12.5, 21, 0.8, 0.6), P_TOILE, base=0.3, pente=0.7,
                  graine=310 + sg)

    def forme(x, y):
        if 6 <= y <= 13:   # (la bavette, étroite)
            w = 4.8
            if abs(x - 16) > w or (y < 7.5 and abs(x - 16) > w - (7.5 - y) * 1.3):
                return None
            return ((x - 16) / w * 0.5, -0.1)
        if 13 < y <= 30:   # (la jupe)
            w = 8.6 + (y - 13) * 0.12
            if abs(x - 16) > w or y > 30 - 1.2 * ((x - 16) / w) ** 2:
                return None
            pli = 0.22 * math.sin((x - 16) * 0.8)
            return ((x - 16) / w * 0.7 + pli, 0.15)
        return None
    t.peindre(forme, P_TOILE, base=0.15, pente=0.9, taches=0.12, graine=314)
    for x in range(7, 26):   # (la ceinture)
        if t.plein(x, 13.5):
            t.point(x, 13.5, P_TOILE, 0.2)
            t.point(x, 14.5, P_TOILE, 0.75)
    t.peindre(lambda x, y: (0.0, 0.25) if 10 <= x <= 22 and 18.5 <= y <= 25 else None, P_TABLIER, base=0.3,
              pente=0.65, taches=0.1, graine=316)   # (la poche)
    for x in range(11, 22, 2):   # (les points de couture)
        t.couleur(x, 19, P_LAIT[4])
    for y in range(19, 25):
        t.point(16, y, P_TABLIER, 0.1)
    t.peindre(fuseau(12.5, 19.5, 11.5, 15.5, 1.0, 1.1), P_CUIR, base=0.3, pente=0.7, graine=318)   # (le plantoir)
    t.peindre(goutte(11.3, 13.5, 1.6, 3.6), P_FER, base=0.3, pente=0.7, graine=319)
    return t.contour()


DESSINS.update({
    'lingot_fer': lingot(P_FER), 'lingot_cuivre': lingot(P_CUIVRE), 'lingot_or': lingot(P_OR),
    'lingot_platine': lingot(P_PLATINE), 'lanterne_tempete': lanterne_tempete, 'tablier': tablier,
})


# ---------- lot 6, d'après des images de référence : le lingot, la lanterne, le tablier (l'arrosoir : scripts/icones/arrosoirs.py) ----------

P_LAITON = hx('#2a1a10', '#5a3a10', '#8a5a14', '#c48a1e', '#e8b440', '#ffe08a')
P_BORDEAUX = hx('#2e0c1e', '#4f142e', '#792036', '#a8344a', '#c84a5e', '#e07080')


def lingot(pal):
    """Un lingot vu en perspective, comme une brique, en pente régulière de pixel art (deux pixels pour un) : le
    grand dessus et son biseau (le bord haut clair, le bord bas plus sombre), la face avant, le bout dans
    l'ombre ; un poinçon en creux. Dessiné à l'échelle 1, pixel pour pixel (les marches restent régulières)."""
    def ecran(X, Y, Z):   # (X vers la droite et le bas, Y vers la gauche et le bas : pente 1/2)
        return (20 + 2 * (X - Y), 9 + (X + Y) - Z)

    def d():
        Z[0] = 1.0
        t = Toile()
        L, l, h = 8, 4, 5
        dessus = [ecran(0, 0, h), ecran(l, 0, h), ecran(l, L, h), ecran(0, L, h)]
        gauche = [ecran(0, L, h), ecran(l, L, h), ecran(l, L, 0), ecran(0, L, 0)]
        droite = [ecran(l, 0, h), ecran(l, L, h), ecran(l, L, 0), ecran(l, 0, 0)]
        pts = {}
        for k, (poly, tt) in enumerate(((gauche, 0.5), (droite, 0.15), (dessus, 0.72))):
            for y in range(N):
                for x in range(N):
                    if dans_poly(x + 0.5, y + 0.5, poly):
                        pts[(x, y)] = k
                        t.couleur(x + 0.5, y + 0.5, ton(pal, tt + 0.08 * (k == 2) * ((x - 14) / 14)))
        haut = {q for q, k in pts.items() if k == 2}
        for x, y in haut:   # (le biseau du dessus : il suit les marches)
            if (x, y - 1) not in haut:
                t.couleur(x + 0.5, y + 0.5, ton(pal, 1.0))
            elif (x, y + 1) not in haut:
                t.couleur(x + 0.5, y + 0.5, ton(pal, 0.55))
        cx, cy = ecran(l / 2, L / 2, h)
        for k in range(-3, 3):   # (le poinçon : un trait en creux, dans le sens de la longueur)
            x, y = cx - 2 * k, cy + k
            t.couleur(x + 0.5, y + 0.5, ton(pal, 0.4))
            t.couleur(x + 1.5, y + 0.5, ton(pal, 0.4))
            t.couleur(x + 0.5, y + 1.5, ton(pal, 0.95))
        return t.contour()
    return d


def lanterne_tempete():
    """Une lanterne de laiton : l'anneau, le toit bombé, la corniche, la cage de verre où luit la flamme entre
    quatre montants, le pied à moulures."""
    t = Toile()
    for k in range(0, 360, 10):   # (l'anneau)
        a = math.radians(k)
        t.point(16 + 2.4 * math.cos(a), 3 + 2 * math.sin(a), P_LAITON, 0.75 if k > 180 else 0.35)

    def corps(x, y):
        dx = abs(x - 16)
        if 5 <= y <= 10.5:
            w = 2.2 + (y - 5) * 1.25
        elif 10.5 < y <= 12.5:
            w = 9.6
        elif 12.5 < y <= 23:
            w = 7.8
        elif 23 < y <= 25:
            w = 9.6
        elif 25 < y <= 27.5:
            w = 6.5
        elif 27.5 < y <= 30.5:
            w = 9
        else:
            return None
        return ((x - 16) / w * 0.9, 0.0 if 12.5 < y <= 23 else -0.2) if dx <= w else None
    t.peindre(corps, P_LAITON, base=0.1, pente=0.95, taches=0.12, graine=330)
    t.peindre(lambda x, y: boule(16, 17.8, 7, 6)(x, y) if 13 <= y <= 22.5 and abs(x - 16) <= 6.8 else None,
              P_FLAMME, base=0.15, pente=0.6, taches=0.08, graine=331)   # (le verre éclairé)
    t.peindre(goutte(16, 19.5, 2.2, 5.5), P_FLAMME, base=0.8, pente=0.2, graine=332, lisere=False)   # (la flamme)
    for x0 in (9, 13.2, 18.8, 23):   # (les montants)
        for y in range(13, 23):
            t.point(x0, y, P_LAITON, 0.6 if x0 < 16 else 0.25)
    for y in (11, 24):   # (les moulures)
        for x in range(6, 27):
            if t.plein(x, y):
                t.point(x, y, P_LAITON, 0.95 if x < 16 else 0.6)
    t.couleur(11, 15, (255, 255, 255))
    t.couleur(11, 16, P_FLAMME[3])
    return t.contour()


def tablier():
    """Un tablier bordeaux, vu un peu de trois quarts : la longue boucle du cou, la bavette droite, la jupe qui
    s'évase en trapèze, le flanc gauche dans l'ombre, la poche et son étiquette dorée, des rivets aux coins."""
    t = Toile()
    for k in range(0, 181, 4):   # (la boucle du cou)
        a = math.radians(k)
        t.point(16 + 5 * math.cos(a), 10 - 9 * math.sin(a) ** 0.8, P_BORDEAUX, 0.6 if k < 90 else 0.4)

    def forme(x, y):
        if not 9 <= y <= 31:
            return None
        w = 5.6 if y <= 15 else 5.6 + (y - 15) * 0.38
        cx = 16.5 - (y - 9) * 0.06
        if abs(x - cx) > w:
            return None
        cote = -0.5 if x < cx - w + 2.2 else 0.0   # (le flanc gauche, qui tourne)
        return ((x - cx) / w * 0.6 + cote, 0.1)
    t.peindre(forme, P_BORDEAUX, base=0.12, pente=0.92, taches=0.1, graine=340)
    for x, y in ((11.6, 10.5), (21, 10.5)):   # (les rivets)
        t.couleur(x, y, hx('#f0c050')[0])
    t.peindre(lambda x, y: (0.0, 0.25) if 10.5 <= x <= 23 and 21 <= y <= 25.5 else None, P_BORDEAUX, base=0.3,
              pente=0.6, taches=0.06, graine=342)   # (la poche)
    for x in range(11, 23):
        t.point(x, 21, P_BORDEAUX, 0.1)
    for x in range(19, 22):   # (l'étiquette dorée)
        t.couleur(x, 22.5, hx('#f0c050')[0])
    for y in range(10, 31, 2):   # (la couture du bord)
        t.point(17 + (y - 9) * 0.0 - (5.6 if y <= 15 else 5.6 + (y - 15) * 0.38) + 1.8, y, P_BORDEAUX, 0.75)
    return t.contour()


DESSINS.update({
    'lingot_fer': lingot(P_FER), 'lingot_cuivre': lingot(P_CUIVRE), 'lingot_or': lingot(P_OR),
    'lingot_platine': lingot(P_PLATINE), 'lanterne_tempete': lanterne_tempete, 'tablier': tablier,
})


# ---------- lot 7 : les pièces de construction (murs, fenêtres, sols, portes, barrières, chemins) ----------
# Chacune en petit bloc vu de haut à 45° (son dessus, puis sa face avant), tracé pixel pour pixel (échelle 1 :
# les joints restent droits) ; chaque brique, pierre, planche prend sa nuance (bruit fixe), un biseau clair en
# haut et sombre en bas.

P_PIERRE = hx('#2a2630', '#4a4450', '#6a6270', '#8a8290', '#aaa2a8', '#ccc4c4')
P_JOINT = hx('#3a3238', '#5a5258', '#7a7278')
P_BRIQUE_ROUGE = hx('#3a0c14', '#6a1a1e', '#9a2a26', '#c0402e', '#d86a4a', '#eca078')
P_BRIQUE_ORANGE = hx('#4a1a0c', '#8a3a14', '#c0561e', '#e0783a', '#f09a5a', '#fcc490')
P_BRIQUE_OCRE = hx('#4a3410', '#806024', '#b08a3a', '#d0aa58', '#e6c87a', '#f6e2a8')
P_BRIQUE_BLEUE = hx('#141a34', '#24325a', '#3a5080', '#5a74a4', '#86a0c8', '#bccce4')
P_TAILLE = hx('#5a5048', '#8a7e70', '#b0a48e', '#d0c6ae', '#e8e0cc', '#f8f4e6')
P_PLANCHE = hx('#2a160c', '#502a14', '#7a4422', '#a0663a', '#c48a58', '#e2b282')
P_CHENE = hx('#1a0c08', '#2e1a10', '#4a2a18', '#6a4024', '#8a5a34', '#ac7a4c')
P_VITRE = hx('#1e3a4a', '#2e5a72', '#4a84a0', '#7ab0c8', '#b4dcec', '#f0fcff')
P_MARBRE = hx('#6a6670', '#9a96a0', '#c6c2c8', '#e4e0e4', '#f6f4f6', '#ffffff')
P_HERBE = hx('#14240c', '#1f4a1c', '#2e6e24', '#4a9030', '#72b440', '#a8d860')
P_TERRE = hx('#2a1a10', '#4a2e18', '#6e4826', '#96683a', '#b88a54', '#d8b07a')
P_ARDOISE = hx('#14161e', '#22262e', '#363a46', '#4e5464', '#6e7484', '#9298a8')
P_BLANC_PEINT = hx('#5a5866', '#8c8a96', '#b8b6c0', '#dcdae2', '#f2f0f4', '#ffffff')
P_VERT_PEINT = hx('#0c2418', '#164a26', '#1f6e3a', '#2e8a48', '#4aa860', '#7ccc88')
P_LAVANDE_PEINT = hx('#2a2040', '#4a3a6a', '#6a5a94', '#8a7ab8', '#aa9cd4', '#d0c6ec')
P_GRIS_PEINT = hx('#22242a', '#3a3c44', '#565a62', '#767a84', '#9a9ea8', '#c4c8d0')


def bruit01(a, b, g):
    return bruit(a, b, g) * 0.5 + 0.5


def pixels(t, fn, x0, y0, x1, y1):
    """Peint pixel pour pixel le rectangle [x0, x1[ × [y0, y1[ : fn(u, v) → une couleur ou None (u, v locaux)."""
    for y in range(y0, y1):
        for x in range(x0, x1):
            c = fn(x - x0, y - y0)
            if c is not None:
                t.couleur(x + 0.5, y + 0.5, c)


def appareil(pal, joint, hb, lb, decal=True, graine=1, biseau=True):
    """Un appareil de briques ou de pierres : des rangées de hauteur hb, des pièces de largeur lb (décalées d'une
    rangée à l'autre), un joint d'un pixel ; chaque pièce sa nuance, un biseau."""
    def fn(u, v):
        r = v // hb
        du = (lb // 2) * (r % 2) if decal else 0
        k = (u + du) // lb
        uu, vv = (u + du) % lb, v % hb
        if vv == hb - 1 or uu == lb - 1:
            return joint[1 if (uu == lb - 1) else 0]
        t_ = 0.35 + 0.35 * bruit01(k, r, graine)
        if biseau and vv == 0:
            t_ += 0.25
        elif biseau and vv == hb - 2:
            t_ -= 0.2
        if biseau and uu == 0:
            t_ += 0.1
        return ton(pal, t_)
    return fn


def bloc(face, dessus, x0=5, x1=27, yd=4, yf=11, yb=29):
    """Un bloc : son dessus (de yd à yf) au-dessus de sa face avant (de yf à yb)."""
    def d():
        Z[0] = 1.0
        t = Toile()
        pixels(t, dessus, x0, yd, x1, yf)
        pixels(t, face, x0, yf, x1, yb)
        return t.contour()
    return d


def dessus_mur(pal, graine=2):
    """Le dessus d'un mur : son chaperon, plus clair, quelques joints en long."""
    def fn(u, v):
        if v == 6:
            return ton(pal, 0.45)
        if u % 7 == 6:
            return ton(pal, 0.55)
        return ton(pal, 0.75 + 0.15 * bruit01(u // 7, 0, graine) - 0.03 * v)
    return fn


def mur(pal, hb=4, lb=7, joint=P_JOINT, decal=True, g=1):
    return bloc(appareil(pal, joint, hb, lb, decal, g), dessus_mur(pal, g))


def mur_bois():
    def face(u, v):
        if v % 4 == 3:
            return ton(P_PLANCHE, 0.12)
        t_ = 0.45 + 0.25 * bruit01(v // 4, 0, 9) + (0.2 if v % 4 == 0 else 0)
        if (u * 7 + v * 3) % 11 == 0:
            t_ -= 0.2   # (le fil du bois)
        return ton(P_PLANCHE, t_)
    return bloc(face, dessus_mur(P_PLANCHE, 9))


def ouverture(fond, forme, cadre, vitre=P_VITRE, carreaux=True, deco=None):
    """Un mur percé d'une fenêtre : le cadre, le verre et son reflet en biais, les petits bois."""
    def face(u, v):
        f = forme(u, v)
        if f is None:
            return fond(u, v)
        if f == 'cadre':
            return ton(cadre, 0.7 if (u < 11) else 0.4)
        if deco:
            c = deco(u, v)
            if c is not None:
                return c
        if carreaux and (u == 11 or v == 8):
            return ton(cadre, 0.55)
        reflet_ = (u + v) % 9 in (0, 1) and u < 11
        return ton(vitre, 0.95 if reflet_ else 0.3 + 0.35 * (1 - v / 18))
    return bloc(face, dessus_mur(P_PIERRE, 3))


def rect_fen(u, v):
    if 4 <= u <= 17 and 2 <= v <= 15:
        return 'cadre' if u in (4, 17) or v in (2, 15) else 'verre'
    return None


def rond_fen(u, v):
    d_ = math.hypot(u - 10.5, v - 8.5)
    if d_ <= 7:
        return 'cadre' if d_ > 5.9 else 'verre'
    return None


def arc_fen(u, v):
    if 5 <= u <= 16 and 6 <= v <= 16:
        return 'cadre' if u in (5, 16) or v == 16 else 'verre'
    d_ = math.hypot(u - 10.5, v - 6)
    if v < 6 and d_ <= 5.6:
        return 'cadre' if d_ > 4.6 else 'verre'
    return None


def volets_fen(u, v):
    if 7 <= u <= 14 and 2 <= v <= 15:
        return 'cadre' if u in (7, 14) or v in (2, 15) else 'verre'
    if (2 <= u <= 6 or 15 <= u <= 19) and 2 <= v <= 15:
        return 'volet'
    return None


def fenetre_volets():
    pierre = appareil(P_PIERRE, P_JOINT, 4, 7, True, 4)

    def face(u, v):
        f = volets_fen(u, v)
        if f is None:
            return pierre(u, v)
        if f == 'volet':
            return ton(P_VERT_PEINT, (0.75 if v % 3 == 0 else 0.45) - (0.15 if u > 14 else 0))
        if f == 'cadre':
            return ton(P_BLANC_PEINT, 0.7)
        return ton(P_VITRE, 0.95 if (u + v) % 7 == 0 else 0.35 + 0.3 * (1 - v / 16))
    return bloc(face, dessus_mur(P_PIERRE, 4))


def vitrail(u, v):
    if u == 11 or v in (6, 11) or (u + v) % 5 == 0:
        return ton(P_FER, 0.15)
    couleurs = (P_PIMENT, P_OR, P_SARDINE, P_VERT, P_SAC)
    return ton(couleurs[(u // 3 + v // 3) % 5], 0.55 + 0.25 * (1 - v / 16))


def pierre_angle():
    """Une pierre d'angle : un gros bloc taillé, ses arêtes nettes, une équerre gravée."""
    def face(u, v):
        t_ = 0.55 + 0.2 * bruit01(u // 5, v // 5, 12) - 0.012 * v + (0.3 if v == 0 else 0) + (0.12 if u == 0 else 0)
        if (u in (4, 5) and 3 <= v <= 13) or (v in (12, 13) and 4 <= u <= 14):
            t_ -= 0.35
        return ton(P_TAILLE, t_)
    return bloc(face, lambda u, v: ton(P_TAILLE, 0.85 + 0.1 * bruit01(u // 5, v, 13) - 0.04 * v))


def paroi_vitree():
    def face(u, v):
        if u in (0, 10, 21) or v in (0, 17):
            return ton(P_FER, 0.5 if u < 11 else 0.3)
        return ton(P_VITRE, 0.95 if (u + v) % 10 in (0, 1) else 0.35 + 0.35 * (1 - v / 18))
    return bloc(face, lambda u, v: ton(P_FER, 0.7 - 0.05 * v))


def sol(motif, bord):
    """Un morceau de sol vu de haut à 45° : la surface (le motif), puis son épaisseur, en bas."""
    return bloc(bord, motif, x0=3, x1=29, yd=7, yf=24, yb=28)


def bord_de(pal):
    return lambda u, v: ton(pal, 0.4 - 0.08 * v)


def plancher(u, v):
    k = v // 4
    if v % 4 == 3 or (u + k * 9) % 17 == 16:
        return ton(P_PLANCHE, 0.15)
    return ton(P_PLANCHE, 0.55 + 0.25 * bruit01(k, (u + k * 9) // 17, 20) + (0.12 if v % 4 == 0 else 0))


def chevrons(u, v):
    k = ((u + v) // 4 if (u // 4) % 2 == 0 else (u - v) // 4)
    if (u + v) % 4 == 0 and (u // 4) % 2 == 0 or (u - v) % 4 == 0 and (u // 4) % 2 == 1:
        return ton(P_PLANCHE, 0.2)
    return ton(P_PLANCHE, 0.5 + 0.3 * bruit01(k, u // 4, 21))


def carrelage(u, v):
    noir = ((u // 4) + (v // 4)) % 2
    return ton(P_ARDOISE, 0.15 + 0.1 * (v % 4 == 0)) if noir else ton(P_MARBRE, 0.8 + 0.15 * (v % 4 == 0))


def marbre(u, v):
    veine = abs((u * 0.6 + v * 1.1 + 4 * math.sin(u * 0.4)) % 13 - 6.5) < 0.7
    if u % 13 == 12 or v % 9 == 8:
        return ton(P_MARBRE, 0.35)
    return ton(P_MARBRE, 0.45 if veine else 0.75 + 0.15 * bruit01(u // 13, v // 9, 22))


def mosaique(u, v):
    if u % 3 == 2 or v % 3 == 2:
        return ton(P_MARBRE, 0.7)
    c = (P_SARDINE, P_OR, P_SARDINE, P_BLANC_PEINT)[int(bruit01(u // 3, v // 3, 23) * 3.99)]
    return ton(c, 0.55 + 0.2 * bruit01(u // 3, v // 3, 24))


def paves(u, v):
    r = v // 4
    du = 2 * (r % 2)
    k = (u + du) // 4
    if v % 4 == 3 or (u + du) % 4 == 3:
        return ton(P_TERRE, 0.2)
    return ton(P_PIERRE, 0.4 + 0.35 * bruit01(k, r, 25) + (0.15 if v % 4 == 0 else 0))


def herbe_sol(u, v, g=30):
    return ton(P_HERBE, 0.45 + 0.35 * bruit01(u, v, g) * (0.6 + 0.4 * ((u + v * 2) % 3 == 0)))


def chemin(u, v):
    bord = abs(u - 13) > 8 + 1.5 * math.sin(v * 0.9)
    if bord:
        return herbe_sol(u, v)
    if bruit01(u, v, 31) > 0.86:
        return ton(P_PIERRE, 0.75)
    return ton(P_TERRE, 0.5 + 0.25 * bruit01(u // 2, v // 2, 32))


def pas_de(pal, pierres):
    def fn(u, v):
        for cx, cy, rx, ry in pierres:
            d_ = ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2
            if d_ <= 1:
                return ton(pal, 0.85 if v < cy - ry * 0.4 else 0.3 if v > cy + ry * 0.5 else 0.6)
        return herbe_sol(u, v, 33)
    return fn


PAS = ((7, 5, 5, 3.6), (18, 11, 5.5, 3.8), (9, 14, 4.5, 2.6))


def porte(pal, deco=None, x0=8, x1=24):
    """Une porte, debout : le linteau vu de haut, les planches, le cadre, la poignée (et ce qui la distingue)."""
    def face(u, v):
        w = x1 - x0
        if u in (0, w - 1) or v == 0:
            return ton(pal, 0.25 if u == w - 1 else 0.7)
        if deco:
            c = deco(u, v, w)
            if c is not None:
                return c
        if u % 4 == 0:
            return ton(pal, 0.3)
        return ton(pal, 0.5 + 0.2 * bruit01(u // 4, 0, 40) - 0.006 * v + (0.1 if u % 4 == 1 else 0))
    def d():
        Z[0] = 1.0
        t = Toile()
        pixels(t, lambda u, v: ton(pal, 0.85 - 0.1 * v), x0 - 1, 3, x1 + 1, 6)
        pixels(t, face, x0, 6, x1, 30)
        t.peindre(boule(x1 - 4, 18.5, 1.4, 1.4), P_OR, base=0.35, pente=0.75, graine=41, lisere=False)
        return t.contour()
    return d


def deco_vitree(u, v, w):
    if 3 <= u <= w - 4 and 3 <= v <= 10:
        if u == w // 2 or v == 6:
            return ton(P_CHENE, 0.6)
        return ton(P_VITRE, 0.95 if (u + v) % 6 == 0 else 0.45)
    return None


def deco_grange(u, v, w):
    if v in (2, 22) or abs(u - v * (w - 1) / 22) < 0.8 or abs((w - 1 - u) - v * (w - 1) / 22) < 0.8:
        return ton(P_BLANC_PEINT, 0.7)
    return None


def deco_fer(u, v, w):
    if (u in (2, w - 3) or v in (3, 12, 21)) and (u + v) % 3 == 0:
        return ton(P_FER, 0.95)
    return ton(P_FER, 0.35 + 0.15 * bruit01(u // 5, v // 6, 42) + (0.12 if v % 9 == 0 else 0))


def deco_ecurie(u, v, w):
    if v == 11:
        return ton(P_VERT_PEINT, 0.15)
    if abs(u - (v % 11) * (w - 1) / 10) < 0.8:
        return ton(P_VERT_PEINT, 0.85)
    return None


def deco_panneaux(u, v, w):
    for v0, v1 in ((3, 10), (13, 21)):
        if 3 <= u <= w - 4 and v0 <= v <= v1:
            if u in (3, w - 4) or v in (v0, v1):
                return ton(P_BLANC_PEINT, 0.35 if (u == w - 4 or v == v1) else 0.95)
            return ton(P_BLANC_PEINT, 0.75)
    return ton(P_BLANC_PEINT, 0.85)


def barriere(pal):
    """Un bout de barrière : deux poteaux (leur dessus visible), deux lisses entre eux, chaque planche sa nuance."""
    def d():
        Z[0] = 1.0
        t = Toile()
        for v0 in (12, 20):   # (les lisses, derrière les poteaux)
            pixels(t, lambda u, v, v0=v0: ton(pal, (0.85 if v == 0 else 0.6 if v == 1 else 0.35) +
                                                    0.1 * bruit01(u // 6, v0, 50)), 3, v0, 29, v0 + 4)
        for x0 in (5, 21):   # (les poteaux)
            pixels(t, lambda u, v: ton(pal, 0.9 - 0.08 * v), x0, 7, x0 + 6, 10)   # (le dessus, en biseau)
            pixels(t, lambda u, v: ton(pal, (0.7 if u == 0 else 0.3 if u == 5 else 0.5) - 0.006 * v +
                                       0.05 * bruit01(u, v // 4, 51)), x0, 10, x0 + 6, 29)
        return t.contour()
    return d


DESSINS.update({
    'mur_pierre': mur(P_PIERRE, 4, 6, g=1), 'mur_pierre_taille': mur(P_TAILLE, 6, 11, g=2),
    'mur_brique_rouge': mur(P_BRIQUE_ROUGE, 3, 7, g=3), 'mur_brique_orange': mur(P_BRIQUE_ORANGE, 3, 7, g=4),
    'mur_brique_ocre': mur(P_BRIQUE_OCRE, 3, 7, g=5), 'mur_brique_bleue': mur(P_BRIQUE_BLEUE, 3, 7, g=6),
    'mur_bois': mur_bois(), 'pierre_angle': pierre_angle(), 'paroi_vitree': paroi_vitree(),
    'mur_fenetre': ouverture(appareil(P_PIERRE, P_JOINT, 4, 6, True, 7), rect_fen, P_CHENE),
    'fenetre_ronde': ouverture(appareil(P_PIERRE, P_JOINT, 4, 6, True, 8), rond_fen, P_TAILLE, carreaux=False),
    'fenetre_cintree': ouverture(appareil(P_TAILLE, P_JOINT, 6, 11, True, 9), arc_fen, P_TAILLE),
    'fenetre_volets': fenetre_volets(),
    'fenetre_vitrail': ouverture(appareil(P_TAILLE, P_JOINT, 6, 11, True, 10), arc_fen, P_FER, deco=vitrail),
    'plancher': sol(plancher, bord_de(P_PLANCHE)), 'sol_chevrons': sol(chevrons, bord_de(P_PLANCHE)),
    'sol_dalles': sol(appareil(P_PIERRE, P_JOINT, 8, 9, True, 26), bord_de(P_PIERRE)),
    'sol_carrelage': sol(carrelage, bord_de(P_MARBRE)), 'sol_marbre': sol(marbre, bord_de(P_MARBRE)),
    'sol_tomettes': sol(appareil(P_BRIQUE_ORANGE, P_JOINT, 4, 5, True, 27), bord_de(P_BRIQUE_ORANGE)),
    'sol_paves': sol(paves, bord_de(P_PIERRE)), 'sol_mosaique': sol(mosaique, bord_de(P_MARBRE)),
    'chemin': sol(chemin, bord_de(P_TERRE)),
    'sol_pas_ardoise': sol(pas_de(P_ARDOISE, PAS), bord_de(P_TERRE)),
    'sol_pas_pierre': sol(pas_de(P_PIERRE, PAS), bord_de(P_TERRE)),
    'sol_pas_bois': sol(pas_de(P_PLANCHE, ((7, 5, 5, 3.2), (18, 11, 5.5, 3.2), (9, 14, 5, 2.6))), bord_de(P_TERRE)),
    'porte': porte(P_PLANCHE), 'porte_chene': porte(P_CHENE), 'porte_vitree': porte(P_PLANCHE, deco_vitree),
    'porte_grange': porte(P_PIMENT, deco_grange), 'porte_bleue': porte(P_BRIQUE_BLEUE),
    'porte_fer': porte(P_FER, deco_fer), 'porte_ecurie': porte(P_VERT_PEINT, deco_ecurie),
    'porte_blanche': porte(P_BLANC_PEINT, deco_panneaux),
    'barriere': barriere(P_PLANCHE), 'barriere_blanche': barriere(P_BLANC_PEINT),
    'barriere_rouge': barriere(P_PIMENT), 'barriere_grise': barriere(P_GRIS_PEINT),
    'barriere_chene': barriere(P_CHENE), 'barriere_verte': barriere(P_VERT_PEINT),
    'barriere_lavande': barriere(P_LAVANDE_PEINT),
})


# ---------- lot 8 : les objets de la ferme et les machines (de 16 × 16 à 32 × 32) ----------

P_LUMIERE = hx('#0c3a4a', '#1a6a7a', '#2aa0a8', '#5ad0c8', '#a8f4e4', '#f0fffa')
P_ETOILE = hx('#6a3a10', '#c4941e', '#f6c84a', '#ffe470', '#fff8c8', '#ffffff')
P_ROUGE_MACHINE = hx('#2e0c1e', '#4f142e', '#792020', '#bb2a2a', '#e5302a', '#fa572e')
P_OSIER = hx('#3a1e0c', '#6a3a14', '#9a5e22', '#c48a3a', '#e2b25e', '#f6d898')
P_EAU = hx('#0e2440', '#1a3e66', '#2a5e8e', '#4a88b4', '#7ab4d4', '#c4e8f4')
P_GRAIN = hx('#6a4a10', '#a8801e', '#d0aa3a', '#ecc85a', '#fae48a')


def caisse(t, pal, x0=5, x1=27, yd=11, yf=17, yb=29, interieur=None, planches=4, g=1):
    """Une caisse de bois vue de haut à 45° : la face avant en planches, le bord du dessus, l'intérieur (terre,
    paille, grain…) vu d'en haut, plus sombre vers le fond."""
    def face(u, v):
        if v % planches == planches - 1:
            return ton(pal, 0.12)
        return ton(pal, 0.45 + 0.2 * bruit01(v // planches, g, 60) + (0.15 if v % planches == 0 else 0)
                   - (0.15 if u >= x1 - x0 - 2 else 0) + (0.1 if u < 2 else 0))
    pixels(t, face, x0, yf, x1, yb)

    def dessus(u, v):
        if u < 2 or u >= x1 - x0 - 2 or v < 1 or v >= yf - yd - 1:
            return ton(pal, 0.85 if v < yf - yd - 1 else 0.6)
        if interieur:
            return ton(interieur, 0.25 + 0.5 * (v / (yf - yd)) + 0.15 * bruit01(u // 2, v, g + 61))
        return ton(pal, 0.2)
    pixels(t, dessus, x0, yd, x1, yf)


def champignon_lumineux():
    t = Toile()
    t.peindre(fuseau(16, 17, 16.5, 29, 3.6, 4.4), P_AIL, base=0.25, pente=0.8, graine=400)
    t.peindre(lambda x, y: boule(16, 18, 13, 11.5)(x, y) if y <= 18.5 else None, P_LUMIERE, base=0.2, pente=0.85,
              taches=0.15, graine=401)
    for x in range(4, 29):   # (le dessous du chapeau)
        if t.plein(x, 18):
            t.point(x, 18, P_LUMIERE, 0.15)
    for x, y in ((10, 11), (17, 9), (21, 13), (13, 15)):   # (les taches qui luisent)
        t.peindre(boule(x, y, 1.5, 1.2), P_LUMIERE, base=0.85, pente=0.2, graine=402, lisere=False)
    for x, y in ((3, 6), (28, 8), (5, 24), (27, 22)):   # (les spores lumineuses)
        t.couleur(x, y, P_LUMIERE[5])
    return t.contour()


def bois_infra():
    """Un rondin de bois enchanté : l'écorce sombre, le bout coupé aux cernes en arc-en-ciel."""
    t = Toile()
    t.peindre(fuseau(10, 18, 27, 10, 7, 6.6), P_ECORCE, base=0.1, pente=0.9, taches=0.2, graine=403)
    t.peindre(boule(10, 18, 5.4, 7), P_ECORCE, base=0.3, pente=0.6, graine=404)
    arc = (P_PIMENT, P_ORANGE, P_OR, P_VERT, P_SARDINE, P_SAC)
    for k, pal in enumerate(arc):
        r = 4.4 - k * 0.7
        t.peindre(boule(10, 18, r * 0.78, r * 1.25), pal, base=0.45, pente=0.5, graine=405 + k, lisere=False)
    t.couleur(10, 18, (255, 255, 255))
    return t.contour()


def bac_fleurs(pal_fleur=P_PIMENT, terre=P_TERRE, bois=P_PLANCHE, forme='long'):
    """Un bac de bois vu de haut à 45°, sa terre, et des fleurs qui en sortent (tiges, feuilles, corolles)."""
    def d():
        t = Toile()
        fleurs = ((9, 5), (14, 3), (19, 6), (24, 4), (12, 9), (21, 9))
        for k, (x, y) in enumerate(fleurs):
            tige(t, [(x, 15), (x + (k % 2), y + 2)], P_VERT, 0.5)
            t.peindre(boule(x - 1.5, y + 5, 1.6, 0.9), P_VERT, base=0.3, pente=0.7, graine=410 + k, lisere=False)
            t.peindre(boule(x + (k % 2), y, 2.4, 2.1), pal_fleur, base=0.25 + 0.1 * (k % 3), pente=0.75,
                      graine=420 + k)
            t.couleur(x + (k % 2), y, P_OR[4])
        if forme == 'rond':
            t.peindre(lambda x, y: ((x - 16) / 11 * 0.9, 0.2) if abs(x - 16) <= 11 - (y - 14) * 0.08 and 14 <= y <=
                      27 + 2.4 * math.sqrt(max(0.0, 1 - ((x - 16) / 10) ** 2)) else None, bois, base=0.15,
                      pente=0.85, taches=0.15, graine=430)
            for y0 in (17, 24):
                for x in range(4, 29):
                    y = y0 + 2.4 * math.sqrt(max(0.0, 1 - ((x - 16) / 11) ** 2))
                    if t.plein(x, y):
                        t.point(x, y, P_FER, 0.6 if x < 16 else 0.3)
            t.peindre(plat(16, 14, 11, 3.2, 0.5), bois, base=0.55, pente=0.4, graine=431)
            t.peindre(plat(16, 14.2, 9, 2.2, 0.2), terre, base=0.2, pente=0.4, graine=432, lisere=False)
        else:
            x0, x1 = (8, 24) if forme == 'carre' else (2, 30)
            caisse(t, bois, x0, x1, 12, 17, 27 if forme == 'long' else 29, terre, g=433)
        return t.contour()
    return d


def bassin_():
    """Un petit bassin de pierre vu de haut à 45° : la margelle, l'eau et ses reflets, un nénuphar."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 14 * 0.9, 0.3) if abs(x - 16) <= 14 and 16 <= y <= 24 + 3 *
              math.sqrt(max(0.0, 1 - ((x - 16) / 14) ** 2)) else None, P_PIERRE, base=0.15, pente=0.85,
              taches=0.2, graine=440)
    t.peindre(plat(16, 16, 14, 8, 0.5), P_PIERRE, base=0.55, pente=0.4, taches=0.2, graine=441)
    t.peindre(plat(16, 16.3, 11, 5.6, 0.2), P_EAU, base=0.25, pente=0.6, taches=0.1, graine=442, lisere=False)
    for x in range(9, 15):   # (un reflet)
        t.point(x, 14, P_EAU, 1.0)
    t.peindre(lambda x, y: boule(20, 17.5, 3.4, 2)(x, y) if not (x > 20 and abs(y - 17.5) < 0.6) else None, P_VERT,
              base=0.3, pente=0.7, graine=443)
    t.couleur(19, 17, P_SAC[4])
    for k in range(0, 360, 30):   # (les pierres de la margelle)
        a = math.radians(k)
        t.point(16 + 12.6 * math.cos(a), 16 + 6.9 * math.sin(a), P_PIERRE, 0.3)
    return t.contour()


def guirlande(etoiles):
    """Une guirlande : le fil qui pend en deux arcs, ses ampoules (ou ses étoiles) qui brillent."""
    def d():
        t = Toile()
        pts = []
        for i in range(29):
            x = 2 + i
            y = 8 + 9 * math.sin((i % 14) / 14 * math.pi) * (1 if i < 14 else 0.85)
            pts.append((x, y))
            t.couleur(x, y, P_CHENE[2])
        for k, (x, y) in enumerate(pts[3::4]):
            if etoiles:
                for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (0, 2), (1, 3), (-1, 3)):
                    t.couleur(x + dx, y + 1 + dy, ton(P_ETOILE, 0.9 if dy < 1 else 0.6))
                t.couleur(x, y + 1, (255, 255, 255))
            else:
                t.peindre(goutte(x, y + 3, 1.8, 3.2, pointe='haut'), P_ETOILE if k % 2 else P_LAIT, base=0.55,
                          pente=0.45, graine=450 + k, lisere=False)
                t.couleur(x - 0.5, y + 2.5, (255, 255, 255))
        return t.contour()
    return d


def ruche():
    """Une ruche de bois : deux hausses empilées, le toit vu de haut, la planche d'envol et une abeille."""
    t = Toile()
    caisse(t, P_OR, 6, 26, 16, 18, 30, None, planches=6, g=455)
    caisse(t, P_PLANCHE, 6, 26, 8, 10, 18, None, planches=4, g=456)
    t.peindre(lambda x, y: (0.0, -0.6) if dans_poly(x, y, [(4, 9), (28, 9), (25, 3), (7, 3)]) else None, P_CHENE,
              base=0.35, pente=0.7, taches=0.1, graine=457)   # (le toit)
    pixels(t, lambda u, v: ton(P_ECORCE, 0.05), 12, 26, 20, 27)   # (le trou d'envol)
    pixels(t, lambda u, v: ton(P_PLANCHE, 0.7), 10, 28, 22, 29)
    t.peindre(boule(26, 23, 1.8, 1.4), P_OR, base=0.5, pente=0.6, graine=458)   # (l'abeille)
    for x in (25.5, 26.5):
        t.couleur(x, 23, P_ECORCE[0])
    t.peindre(boule(26.5, 21.5, 1.3, 0.8), P_LAIT, base=0.7, pente=0.3, graine=459, lisere=False)
    return t.contour()


def candelabre():
    """Un réverbère : le pied à moulures, le fût de fonte, la lanterne vitrée qui luit, son chapeau."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 6 * 0.9, 0.2) if abs(x - 16) <= 5.5 - (y - 26) * -0.4 and 26 <= y <= 30
              else None, P_FER, base=0.15, pente=0.85, graine=460)
    t.peindre(fuseau(16, 26, 16, 12, 1.6, 1.3), P_FER, base=0.2, pente=0.85, graine=461)
    t.peindre(lambda x, y: ((x - 16) / 5 * 0.9, 0.0) if abs(x - 16) <= 4.5 - (y - 5) * -0.12 and 5 <= y <= 12
              else None, P_FLAMME, base=0.3, pente=0.6, graine=462)
    for x in (12, 16, 20):
        for y in range(5, 13):
            t.point(x, y, P_FER, 0.35)
    t.peindre(lambda x, y: (0.0, -0.4) if abs(x - 16) <= 1 + (y - 1) * 1.3 and 1 <= y <= 5 else None, P_FER,
              base=0.3, pente=0.7, graine=463)
    return t.contour()


def panier():
    """Un panier d'osier tressé, son anse, du pain et des pommes dedans."""
    t = Toile()
    for k in range(0, 181, 5):
        a = math.radians(k)
        for e in (0, 0.9):
            t.point(16 + (10 - e) * math.cos(a), 15 - (10 - e) * math.sin(a), P_OSIER, 0.7 if k > 90 else 0.4)
    t.peindre(boule(12, 14, 4.6, 3.2), CROUTE, base=0.3, pente=0.7, graine=470)
    t.peindre(boule(19, 14, 3.2, 3), P_POMME, base=0.2, pente=0.8, graine=471)
    t.peindre(boule(23, 15, 2.8, 2.6), P_OR, base=0.25, pente=0.8, graine=472)

    def corps(x, y):
        w = 12.5 - (y - 15) * 0.18
        if abs(x - 16) > w or y < 15 or y > 27 + 1.6 * math.sqrt(max(0.0, 1 - ((x - 16) / w) ** 2)):
            return None
        return ((x - 16) / w * 0.9, 0.2)
    t.peindre(corps, P_OSIER, base=0.15, pente=0.85, graine=473)
    for y in range(15, 30):   # (le tressage)
        for x in range(3, 30):
            if t.plein(x, y) and ((x + (y // 2) * 2) % 4 == 0):
                t.point(x, y, P_OSIER, 0.15)
    for x in range(4, 29):
        if t.plein(x, 15.5):
            t.point(x, 15.5, P_OSIER, 0.9)
    return t.contour()


def rails():
    """Un bout de voie vu de haut à 45° : les traverses de bois, les deux rails d'acier et leur reflet."""
    def d():
        Z[0] = 1.0
        t = Toile()
        for k, y0 in enumerate((8, 14, 20, 26)):   # (les traverses)
            pixels(t, lambda u, v, k=k: ton(P_PLANCHE, (0.8 if v == 0 else 0.4) + 0.12 * bruit01(k, 0, 480)), 3, y0,
                   29, y0 + 3)
        for x0 in (8, 21):   # (les rails)
            pixels(t, lambda u, v: ton(P_FER, 0.95 if u == 0 else 0.55 if u == 1 else 0.25), x0, 4, x0 + 3, 30)
        return t.contour()
    return d


def quai():
    """Un quai de chargement : une plate-forme de planches vue de haut, une potence et sa caisse suspendue."""
    t = Toile()
    caisse(t, P_PLANCHE, 3, 29, 20, 24, 30, P_PLANCHE, planches=3, g=481)
    t.peindre(fuseau(7, 21, 7, 3, 1.5, 1.3), P_CHENE, base=0.25, pente=0.8, graine=482)
    t.peindre(fuseau(6, 4, 23, 4, 1.3, 1.1), P_CHENE, base=0.35, pente=0.75, graine=483)
    t.peindre(fuseau(8, 10, 13, 4.5, 0.7, 0.7), P_CHENE, base=0.3, graine=484)
    tige(t, [(21, 5), (21, 10)], P_CORDE, 0.6)
    caisse(t, P_BOIS_FIN, 16, 27, 10, 12, 18, P_PLANCHE, planches=3, g=485)
    return t.contour()


def comptoir():
    """Un comptoir de marché : le plateau vu de haut, la façade en planches, l'auvent rayé rouge et blanc."""
    t = Toile()
    caisse(t, P_PLANCHE, 3, 29, 17, 20, 30, P_BOIS_FIN, planches=3, g=486)
    for x in (4, 27):
        t.peindre(fuseau(x + 0.5, 17, x + 0.5, 6, 0.9, 0.9), P_CHENE, base=0.3, graine=487)
    def auvent(x, y):
        if not (2 <= x <= 30 and 3 <= y <= 9):
            return None
        return (0.0, -0.3 if y < 7 else 0.4)
    t.peindre(auvent, P_LAIT, base=0.4, pente=0.6, graine=488)
    for x in range(2, 31):
        if (x // 3) % 2 == 0:
            for y in range(3, 10):
                if t.plein(x, y):
                    t.point(x, y, SAUCE, 0.6 if y < 7 else 0.35)
    for x in range(3, 30, 3):   # (le feston)
        t.peindre(boule(x + 1, 10, 1.4, 1.0), SAUCE if (x // 3) % 2 == 0 else P_LAIT, base=0.35, pente=0.6,
                  graine=489, lisere=False)
    for k, (x, c) in enumerate(((8, P_POMME), (13, P_OR), (19, P_VERT), (24, P_ORANGE))):   # (des fruits)
        t.peindre(boule(x, 17, 2.2, 1.8), c, base=0.25, pente=0.8, graine=490 + k)
    return t.contour()


def brouette():
    """Une brouette : la caisse de métal vue de haut (l'intérieur), la roue devant, les deux bras et les pieds."""
    t = Toile()
    for y0 in (18, 21):   # (les bras)
        t.peindre(fuseau(14, y0, 30, y0 + 3, 1.0, 0.8), P_CHENE, base=0.3, pente=0.75, graine=495 + y0)
    t.peindre(fuseau(22, 23, 23, 29, 0.9, 0.8), P_FER, base=0.3, graine=497)   # (le pied)
    t.peindre(lambda x, y: (-0.2, -0.3) if dans_poly(x, y, [(3, 10), (22, 10), (20, 23), (7, 23)]) else None,
              P_ROUGE_MACHINE, base=0.25, pente=0.8, taches=0.1, graine=498)
    t.peindre(lambda x, y: (0.0, -0.5) if dans_poly(x, y, [(5, 11.5), (20.5, 11.5), (18.8, 20), (8, 20)]) else None,
              P_ROUGE_MACHINE, base=0.05, pente=0.5, graine=499)   # (l'intérieur)
    t.peindre(boule(8, 25, 4.4, 4.6), P_ECORCE, base=0.15, pente=0.85, graine=500)   # (la roue)
    t.peindre(boule(8, 25, 1.4, 1.5), P_FER, base=0.5, pente=0.6, graine=501, lisere=False)
    return t.contour()


def frigo():
    """Un réfrigérateur ancien : la caisse blanche aux coins arrondis, le dessus vu de haut, deux portes et leurs
    poignées de chrome."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 10 * 0.9, 0.1) if rond_bas(x, y, 6, 26, 7, 30, 2.5) else None, P_BLANC_PEINT,
              base=0.2, pente=0.85, taches=0.06, graine=505)
    t.peindre(lambda x, y: (0.0, -0.8) if 6.5 <= x <= 25.5 and 3 <= y <= 7 and not (abs(x - 16) > 9 and y < 4)
              else None, P_BLANC_PEINT, base=0.55, pente=0.4, graine=506)
    for x in range(7, 26):
        t.point(x, 14, P_BLANC_PEINT, 0.2)
    for y0, y1 in ((9, 12), (17, 23)):
        for y in range(y0, y1):
            t.point(22, y, P_PLATINE, 0.95)
            t.point(23, y, P_PLATINE, 0.4)
    t.couleur(9, 9, P_SARDINE[3])
    return t.contour()


def poubelle():
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 9 * 0.9, 0.1) if abs(x - 16) <= 9 - (y - 9) * 0.1 and 9 <= y <= 28 + 2 *
              math.sqrt(max(0.0, 1 - ((x - 16) / 7.5) ** 2)) else None, P_GRIS_PEINT, base=0.15, pente=0.85,
              graine=510)
    for x in (10, 13, 16, 19, 22):   # (les nervures)
        for y in range(11, 28):
            t.point(x, y, P_GRIS_PEINT, 0.25)
            t.point(x + 1, y, P_GRIS_PEINT, 0.7)
    t.peindre(plat(16, 8, 10.5, 3, 0.5), P_GRIS_PEINT, base=0.5, pente=0.45, graine=511)   # (le couvercle)
    t.peindre(lambda x, y: (0.0, -0.5) if abs(x - 16) <= 2.5 and 4 <= y <= 7 else None, P_GRIS_PEINT, base=0.45,
              pente=0.5, graine=512)
    return t.contour()


def mortier():
    """Un mortier de pierre vu de haut à 45° : le bol épais, la poudre rouge dedans, le pilon penché."""
    t = Toile()
    t.peindre(fuseau(18, 15, 27, 3, 1.8, 1.4), P_PIERRE, base=0.3, pente=0.75, graine=515)   # (le pilon)
    t.peindre(lambda x, y: boule(16, 17, 12.5, 12)(x, y) if y >= 16 else None, P_PIERRE, base=0.1, pente=0.9,
              taches=0.18, graine=516)
    t.peindre(plat(16, 16, 12.5, 4.6, 0.5), P_PIERRE, base=0.55, pente=0.4, graine=517)
    t.peindre(plat(16, 16.3, 9.5, 3.2, 0.2), P_PIMENT, base=0.3, pente=0.5, taches=0.2, graine=518, lisere=False)
    t.peindre(fuseau(17, 16, 21, 10, 1.9, 1.7), P_PIERRE, base=0.45, pente=0.6, graine=519)
    return t.contour()


def nid():
    """Un nid de brindilles et ses trois œufs tachetés."""
    t = Toile()
    for k, (x, y) in enumerate(((11, 15), (17, 13), (21, 16))):
        t.peindre(boule(x, y, 3.6, 4.4), P_LAIT, base=0.2, pente=0.85, graine=520 + k)
        t.point(x + 1, y + 1, P_FOSSILE, 0.4)
        t.couleur(x - 1, y - 2, (255, 255, 255))
    t.peindre(lambda x, y: boule(16, 19, 14, 9)(x, y) if y >= 17 else None, P_OSIER, base=0.15, pente=0.85,
              taches=0.3, graine=523, pas=1.5)
    for k in range(18):   # (les brindilles)
        a = k * 0.7
        x, y = 16 + 12 * math.cos(a), 21 + 5 * abs(math.sin(a))
        tige(t, [(x, y), (x + 3 * math.cos(a + 1.6), y + 1.5 * math.sin(a + 1.6))], P_OSIER, 0.3 + 0.3 * (k % 2))
    return t.contour()


def mangeoire(contenu, pieds=True):
    """Une auge de bois (vue de haut à 45°), sur ses pieds, pleine (foin, grain…)."""
    def d():
        t = Toile()
        if pieds:
            for x in (6, 25):
                t.peindre(fuseau(x, 24, x, 30, 1.2, 1.2), P_CHENE, base=0.25, graine=525 + x)
        caisse(t, P_PLANCHE, 3, 29, 13, 18, 26, contenu, planches=4, g=527)
        for k in range(10):   # (ce qui dépasse)
            t.couleur(6 + k * 2.3, 13 - (k % 3), ton(contenu, 0.85 if k % 2 else 0.6))
        return t.contour()
    return d


def ratelier():
    """Un râtelier à foin : un cadre de bois à barreaux, le foin qui dépasse entre eux."""
    t = Toile()
    t.peindre(lambda x, y: boule(16, 12, 12, 8)(x, y) if y <= 16 else None, P_PAILLE, base=0.25, pente=0.75,
              taches=0.3, graine=530, pas=1.5)
    caisse(t, P_PLANCHE, 4, 28, 14, 16, 28, P_PAILLE, planches=12, g=531)
    for x in range(6, 27, 3):   # (les barreaux)
        pixels(t, lambda u, v: ton(P_CHENE, 0.7 if u == 0 else 0.3), x, 16, x + 2, 26)
    return t.contour()


def poteau():
    """Un poteau d'attache : le pieu de bois, son anneau de fer, la corde nouée qui pend."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 3.5 * 0.9, 0.1) if abs(x - 16) <= 3.4 and 5 <= y <= 29 else None, P_PLANCHE,
              base=0.12, pente=0.9, taches=0.15, graine=535)
    t.peindre(plat(16, 5, 3.4, 1.4, 0.5), P_BOIS_FIN, base=0.5, pente=0.5, graine=536)
    for k in range(0, 360, 15):
        a = math.radians(k)
        t.point(21 + 2.6 * math.cos(a), 12 + 3 * math.sin(a), P_FER, 0.8 if k > 180 else 0.4)
    tige(t, [(21, 15), (23, 19), (22, 23), (24, 27)], P_CORDE, 0.65)
    return t.contour()


def bac_semis():
    t = Toile()
    caisse(t, P_TERRE_CUITE, 2, 30, 12, 19, 25, P_TERRE, planches=7, g=540)
    for k in range(5):   # (les pousses, en rangs)
        for j in range(2):
            x, y = 6 + k * 5, 14 + j * 3
            tige(t, [(x, y), (x, y - 3)], P_VERT, 0.5)
            t.couleur(x - 1, y - 4, P_VERT[4])
            t.couleur(x + 1, y - 4, P_VERT[3])
    return t.contour()


def silo():
    """Un silo : la tour ronde en tôle ondulée, ses cercles, le dôme vu de haut, l'échelle."""
    t = Toile()
    t.peindre(lambda x, y: ((x - 16) / 9 * 0.9, 0.1) if abs(x - 16) <= 9 and 9 <= y <= 28 + 2 *
              math.sqrt(max(0.0, 1 - ((x - 16) / 9) ** 2)) else None, P_GRIS_PEINT, base=0.15, pente=0.9,
              graine=545)
    for x in range(8, 25, 2):
        for y in range(10, 29):
            if t.plein(x, y):
                t.point(x, y, P_GRIS_PEINT, 0.3 if x > 16 else 0.75)
    for y0 in (15, 22):
        for x in range(7, 26):
            y = y0 + 2 * math.sqrt(max(0.0, 1 - ((x - 16) / 9) ** 2))
            if t.plein(x, y):
                t.point(x, y, P_PIMENT, 0.5)
    t.peindre(lambda x, y: boule(16, 9.5, 9.4, 7)(x, y) if y <= 10 else None, P_PIMENT, base=0.2, pente=0.85,
              graine=546)
    for y in range(6, 29, 2):   # (l'échelle)
        t.point(22, y, P_FER, 0.85)
    return t.contour()


def meule_p():
    """Une meule de moulin dressée : le disque de pierre, ses rainures en rayons, l'œil au centre, l'épaisseur."""
    t = Toile()
    t.peindre(boule(18, 16.5, 11, 13), P_PIERRE, base=0.1, pente=0.7, taches=0.15, graine=550)   # (l'épaisseur)
    t.peindre(boule(15, 16, 11, 13), P_PIERRE, base=0.3, pente=0.65, taches=0.2, graine=551)
    for k in range(8):   # (les rainures)
        a = k * math.pi / 4 + 0.3
        for r in range(4, 10):
            t.point(15 + r * 0.85 * math.cos(a), 16 + r * math.sin(a), P_PIERRE, 0.2)
    t.peindre(boule(15, 16, 2.6, 3), P_ECORCE, base=0.05, pente=0.2, graine=552, lisere=False)
    pixels(t, lambda u, v: ton(P_PLANCHE, 0.6 - 0.1 * v), 4, 28, 28, 30)
    return t.contour()


def entonnoir():
    """Un entonnoir de métal vu de haut à 45° : l'ouverture large (son intérieur), le cône, la douille."""
    t = Toile()
    t.peindre(fuseau(16, 22, 16, 30, 2, 1.6), P_PLATINE, base=0.25, pente=0.8, graine=555)
    t.peindre(lambda x, y: ((x - 16) / 12 * 0.9, 0.3) if abs(x - 16) <= 13 - (y - 8) * 0.55 and 8 <= y <= 22
              else None, P_PLATINE, base=0.15, pente=0.85, graine=556)
    t.peindre(plat(16, 8, 13, 4, 0.5), P_PLATINE, base=0.5, pente=0.45, graine=557)
    t.peindre(plat(16, 8.3, 11, 3, 0.2), P_FER, base=0.1, pente=0.3, graine=558, lisere=False)
    return t.contour()


def botteleuse():
    """Une botteleuse : la machine rouge (son dessus, sa face), la trémie, une roue, une botte qui en sort."""
    t = Toile()
    t.peindre(boule(8, 26, 4, 4.2), P_ECORCE, base=0.15, pente=0.85, graine=560)
    t.peindre(lambda x, y: (0.0, 0.3) if 4 <= x <= 22 and 13 <= y <= 25 else None, P_ROUGE_MACHINE, base=0.15,
              pente=0.85, taches=0.1, graine=561)
    t.peindre(lambda x, y: (0.0, -0.8) if dans_poly(x, y, [(4, 13), (22, 13), (24, 9), (6, 9)]) else None,
              P_ROUGE_MACHINE, base=0.45, pente=0.5, graine=562)
    t.peindre(lambda x, y: (0.0, -0.5) if dans_poly(x, y, [(8, 10), (16, 10), (18, 3), (6, 3)]) else None, P_FER,
              base=0.3, pente=0.6, graine=563)   # (la trémie)
    t.peindre(boule(8, 26, 4, 4.2), P_ECORCE, base=0.15, pente=0.85, graine=564)
    t.peindre(boule(8, 26, 1.3, 1.4), P_FER, base=0.5, graine=565, lisere=False)
    caisse(t, P_PAILLE, 20, 31, 15, 18, 26, P_PAILLE, planches=3, g=566)   # (la botte qui sort)
    return t.contour()


def distributeur():
    """Un distributeur de grain : la trémie de bois pleine de grain vue de haut, la goulotte, l'auget dessous."""
    t = Toile()
    caisse(t, P_PLANCHE, 7, 25, 4, 9, 20, P_GRAIN, planches=4, g=570)
    t.peindre(lambda x, y: (0.0, 0.3) if dans_poly(x, y, [(7, 20), (25, 20), (19, 25), (13, 25)]) else None,
              P_PLANCHE, base=0.2, pente=0.8, graine=571)
    caisse(t, P_PLANCHE, 4, 28, 24, 27, 31, P_GRAIN, planches=3, g=572)
    return t.contour()


def compost():
    """Un bac à compost de planches ajourées, vu de haut à 45° : le compost brun dedans, des épluchures."""
    t = Toile()
    caisse(t, P_PLANCHE, 4, 28, 9, 15, 30, P_ECORCE, planches=4, g=575)
    for x in range(4, 28):
        for y in range(15, 30):
            if y % 4 == 3 and (x // 2) % 3 == 0:
                t.couleur(x, y, P_ECORCE[1])
    for k, (x, y, c) in enumerate(((10, 11, P_ORANGE), (16, 12, P_VERT), (21, 11, P_OR), (13, 13, P_VERT))):
        t.peindre(boule(x, y, 1.6, 1.0), c, base=0.4, pente=0.6, graine=576 + k, lisere=False)
    return t.contour()


def escalier():
    """Un escalier de bois vu de haut à 45° : chaque marche, son dessus clair et sa contremarche."""
    def d():
        Z[0] = 1.0
        t = Toile()
        for k in range(5):
            x0 = 4 + k * 4
            y0 = 25 - k * 5
            pixels(t, lambda u, v, k=k: ton(P_PLANCHE, 0.85 - 0.05 * v + 0.08 * bruit01(k, u // 6, 580)), x0, y0, 29,
                   y0 + 2)   # (le dessus de la marche)
            pixels(t, lambda u, v, k=k: ton(P_PLANCHE, 0.4 - 0.03 * v + 0.08 * bruit01(k, 1, 581)), x0, y0 + 2, 29,
                   y0 + 5)   # (la contremarche)
        pixels(t, lambda u, v: ton(P_CHENE, 0.3), 28, 5, 30, 30)
        return t.contour()
    return d


def cuisiniere():
    """Une cuisinière à bois : la fonte noire, le dessus et ses plaques rondes, la porte du four et sa vitre où
    rougeoie le feu, le tuyau ; une poêle posée."""
    t = Toile()
    t.peindre(fuseau(24, 10, 24, 1, 1.6, 1.6), P_FER, base=0.25, pente=0.8, graine=585)   # (le tuyau)
    t.peindre(lambda x, y: (0.0, 0.3) if 3 <= x <= 29 and 13 <= y <= 29 else None, P_FER, base=0.12, pente=0.85,
              taches=0.08, graine=586)
    t.peindre(lambda x, y: (0.0, -0.8) if 3 <= x <= 29 and 7 <= y < 13 else None, P_FER, base=0.4, pente=0.5,
              graine=587)
    for cx in (9, 18):   # (les plaques)
        t.peindre(plat(cx, 10, 3.4, 1.6, 0.3), P_FER, base=0.1, pente=0.3, graine=588 + cx, lisere=False)
    t.peindre(lambda x, y: (0.0, 0.0) if 6 <= x <= 20 and 16 <= y <= 26 else None, P_FER, base=0.3, pente=0.5,
              graine=590)   # (la porte)
    t.peindre(lambda x, y: (0.0, 0.0) if 9 <= x <= 17 and 18 <= y <= 23 else None, P_FLAMME, base=0.3, pente=0.5,
              taches=0.2, graine=591, lisere=False)   # (le feu derrière la vitre)
    t.peindre(boule(18, 9.5, 3.6, 1.8), P_FER, base=0.05, pente=0.4, graine=592)   # (la poêle)
    t.peindre(boule(18, 9.5, 1.6, 0.9), P_LAIT, base=0.7, pente=0.3, graine=593, lisere=False)
    t.couleur(18, 9.5, P_OR[4])
    for x in (23, 26):
        t.peindre(boule(x, 20, 1.0, 1.0), P_PLATINE, base=0.5, graine=594, lisere=False)
    return t.contour()


DESSINS.update({
    'champignon_lumineux': champignon_lumineux, 'bois_infra': bois_infra,
    'bac_fleurs': bac_fleurs(P_PIMENT, forme='long'), 'bassin': bassin_,
    'guirlande_blanche': guirlande(False), 'guirlande_etoiles': guirlande(True),
    'bac_carre': bac_fleurs(P_SARDINE, forme='carre'), 'bac_rond': bac_fleurs(P_SAC, forme='rond'),
    'bac_long': bac_fleurs(P_OR, forme='long'), 'ruche': ruche, 'candelabre': candelabre,
    'boite_nourriture': panier, 'rails': rails(), 'quai_chargement': quai, 'comptoir': comptoir,
    'brouette': brouette, 'refrigerateur': frigo, 'meuble_poubelle': poubelle, 'mortier': mortier,
    'nichoir': nid, 'mangeoire': mangeoire(P_PAILLE), 'ratelier': ratelier, 'poteau_attache': poteau,
    'bac_semis': bac_semis, 'bloc_silo': silo, 'meule': meule_p, 'entonnoir': entonnoir,
    'botteleuse': botteleuse, 'distributeur': distributeur, 'mangeoire_grain': mangeoire(P_GRAIN),
    'bac_compost': compost, 'escalier': escalier(), 'cuisiniere': cuisiniere,
})


# ---------- lot 8, repris : la caisse en volume (plus de quadrillage), la brouette, la botteleuse ----------

def caisse(t, pal, x0=5, x1=27, yd=11, yf=17, yb=29, interieur=None, planches=4, g=1):
    """Une caisse de bois vue de haut à 45°, peinte en volume (à l'échelle du dessin, sans quadrillage) : la face
    avant éclairée à gauche et sombre à droite, ses planches en lignes continues, l'ombre sous le rebord ; le
    rebord vu d'en haut, les parois intérieures (la gauche éclairée, la droite et le fond dans l'ombre) et ce
    qu'elle contient, plus clair vers l'avant."""
    cx, w = (x0 + x1) / 2, (x1 - x0) / 2

    def face(x, y):
        if not (x0 <= x <= x1 and yf <= y <= yb):
            return None
        if y > yb - 1.2 and (x < x0 + 1.2 or x > x1 - 1.2):
            return None
        return ((x - cx) / w * 0.75, 0.3 + 0.15 * (y - yf) / max(1, yb - yf))
    t.peindre(face, pal, base=0.12, pente=0.9, taches=0.1, graine=g)
    y = yf + planches
    while y < yb - 0.5:   # (les joints des planches)
        for x in range(int(x0) + 1, int(x1) + 1):
            if t.plein(x, y):
                t.point(x, y, pal, 0.18 if x < cx else 0.08)
                t.point(x, y - 1, pal, 0.7 if x < cx else 0.5)
        y += planches
    for x in range(int(x0) + 1, int(x1) + 1):   # (l'ombre sous le rebord)
        if t.plein(x, yf + 0.6):
            t.point(x, yf + 0.6, pal, 0.2)
    t.peindre(lambda x, y: (-0.2, -0.85) if x0 <= x <= x1 and yd <= y < yf else None, pal, base=0.55, pente=0.45,
              taches=0.06, graine=g + 1)   # (le rebord)
    ix0, ix1, iy0, iy1 = x0 + 1.6, x1 - 1.6, yd + 1.2, yf - 1.2
    if ix1 - ix0 > 2 and iy1 - iy0 > 1:
        def dedans(x, y):
            if not (ix0 <= x <= ix1 and iy0 <= y <= iy1):
                return None
            if y < iy0 + 1.2:
                return (0.3, 0.6)   # (la paroi du fond, dans l'ombre)
            if x < ix0 + 1.0:
                return (-0.6, -0.3)   # (la paroi gauche, éclairée)
            if x > ix1 - 1.0:
                return (0.7, 0.3)   # (la paroi droite, dans l'ombre)
            return None
        t.peindre(dedans, pal, base=0.15, pente=0.6, graine=g + 2, lisere=False)
        if interieur:
            t.peindre(lambda x, y: (0.0, -0.6 + 0.4 * (y - iy0) / max(1, iy1 - iy0)) if ix0 + 1 <= x <= ix1 - 1
                      and iy0 + 1.2 <= y <= iy1 else None, interieur, base=0.2, pente=0.7, taches=0.25,
                      graine=g + 3, pas=2, lisere=False)


def ruche():
    """Une ruche de bois : deux hausses empilées (la jaune devant, la planche dessus), le toit en bâtière vu de
    trois quarts, le trou d'envol, la planche d'envol et une abeille."""
    t = Toile()
    caisse(t, P_OR, 6, 26, 17, 18, 30, None, planches=6, g=455)
    caisse(t, P_PLANCHE, 6, 26, 9, 10, 18, None, planches=4, g=456)
    t.peindre(lambda x, y: (-0.2, -0.8) if dans_poly(x, y, [(4, 10), (28, 10), (25, 3), (7, 3)]) else None,
              P_CHENE, base=0.3, pente=0.75, taches=0.1, graine=457)   # (le toit)
    for x in range(5, 28):
        t.point(x, 9.5, P_CHENE, 0.1)
    t.peindre(lambda x, y: (0.0, 0.5) if 12 <= x <= 20 and 25.5 <= y <= 27 else None, P_ECORCE, base=0.0,
              pente=0.2, graine=458, lisere=False)   # (le trou d'envol)
    t.peindre(lambda x, y: (0.0, -0.6) if 9 <= x <= 23 and 27.5 <= y <= 29 else None, P_PLANCHE, base=0.4,
              pente=0.6, graine=459)   # (la planche d'envol)
    t.peindre(boule(27, 21, 1.9, 1.5), P_OR, base=0.45, pente=0.6, graine=460)   # (l'abeille)
    for x in (26.5, 27.5):
        t.couleur(x, 21, P_ECORCE[0])
    t.peindre(boule(27.5, 19.5, 1.3, 0.8), P_LAIT, base=0.7, pente=0.3, graine=461, lisere=False)
    return t.contour()


def meule_p():
    t = Toile()
    t.peindre(lambda x, y: (0.0, -0.4) if 3 <= x <= 29 and 27 <= y <= 30 else None, P_PLANCHE, base=0.3, pente=0.7,
              graine=549)   # (le socle)
    t.peindre(boule(18, 16.5, 11, 13), P_PIERRE, base=0.1, pente=0.7, taches=0.15, graine=550)   # (l'épaisseur)
    t.peindre(boule(15, 16, 11, 13), P_PIERRE, base=0.3, pente=0.65, taches=0.2, graine=551)
    for k in range(8):   # (les rainures)
        a = k * math.pi / 4 + 0.3
        for r in range(4, 10):
            t.point(15 + r * 0.85 * math.cos(a), 16 + r * math.sin(a), P_PIERRE, 0.2)
    t.peindre(boule(15, 16, 2.6, 3), P_ECORCE, base=0.05, pente=0.2, graine=552, lisere=False)
    return t.contour()


def brouette():
    """Une brouette vue de trois quarts du dessus : la caisse de tôle en auge (ses bords évasés, l'intérieur vu d'en
    haut, la paroi gauche éclairée), la roue devant avec son moyeu, les deux bras de bois et le pied."""
    t = Toile()
    for y0 in (17, 22):   # (les bras, derrière)
        t.peindre(fuseau(13, y0, 30, y0 + 4, 1.1, 0.9), P_CHENE, base=0.3, pente=0.75, graine=495 + y0)
    t.peindre(fuseau(21, 24, 22, 30, 1.0, 0.9), P_FER, base=0.3, graine=497)   # (le pied)
    exterieur = [(2, 9), (23, 9), (20, 23), (6, 23)]
    t.peindre(lambda x, y: (-0.1 + (x - 13) / 25, 0.45) if dans_poly(x, y, exterieur) else None, P_ROUGE_MACHINE,
              base=0.15, pente=0.85, taches=0.1, graine=498)   # (la caisse, sa face avant en pente)
    bord = [(2, 9), (23, 9), (22, 13), (3.5, 13)]
    t.peindre(lambda x, y: (-0.2, -0.85) if dans_poly(x, y, bord) else None, P_ROUGE_MACHINE, base=0.55, pente=0.45,
              graine=499)   # (le rebord, vu d'en haut)
    fond = [(4.5, 10), (20.5, 10), (19.5, 12.4), (5.5, 12.4)]
    t.peindre(lambda x, y: (0.3 if x > 12.5 else -0.5, 0.5) if dans_poly(x, y, fond) else None, P_ROUGE_MACHINE,
              base=0.0, pente=0.6, graine=500, lisere=False)   # (l'intérieur : parois et fond)
    for x in range(3, 23):   # (le bord roulé, brillant)
        t.point(x, 9.5, P_ROUGE_MACHINE, 1.0 if x < 12 else 0.8)
    t.peindre(boule(8, 25.5, 4.6, 4.8), P_ECORCE, base=0.12, pente=0.85, graine=501)   # (la roue)
    t.peindre(boule(8, 25.5, 3.0, 3.2), P_ECORCE, base=0.3, pente=0.6, graine=502, lisere=False)
    t.peindre(boule(8, 25.5, 1.3, 1.4), P_FER, base=0.5, pente=0.6, graine=503, lisere=False)
    return t.contour()


def botteleuse():
    """Une botteleuse vue de trois quarts : la caisse rouge (son dessus, sa face, son flanc), la trémie de métal
    ouverte dessus, une grande roue, la botte de paille qui sort à droite."""
    t = Toile()
    caisse(t, P_PAILLE, 19, 31, 14, 18, 27, P_PAILLE, planches=3, g=566)   # (la botte qui sort)
    face = [(3, 13), (20, 13), (20, 26), (3, 26)]
    t.peindre(lambda x, y: ((x - 11.5) / 9 * 0.7, 0.35) if dans_poly(x, y, face) else None, P_ROUGE_MACHINE,
              base=0.12, pente=0.9, taches=0.1, graine=561)
    t.peindre(lambda x, y: (-0.2, -0.85) if dans_poly(x, y, [(3, 13), (20, 13), (22, 9), (5, 9)]) else None,
              P_ROUGE_MACHINE, base=0.5, pente=0.45, graine=562)   # (le dessus)
    t.peindre(lambda x, y: (0.8, 0.2) if dans_poly(x, y, [(20, 13), (22, 9), (22, 22), (20, 26)]) else None,
              P_ROUGE_MACHINE, base=0.05, pente=0.6, graine=567)   # (le flanc)
    t.peindre(lambda x, y: ((x - 12) / 6 * 0.6, 0.3) if dans_poly(x, y, [(8, 11), (17, 11), (19, 3), (6, 3)])
              else None, P_FER, base=0.2, pente=0.75, graine=563)   # (la trémie)
    t.peindre(plat(12.5, 3.5, 6.5, 1.6, 0.3), P_FER, base=0.05, pente=0.3, graine=568, lisere=False)
    for x in range(4, 20, 4):   # (les rivets)
        t.couleur(x, 15, P_ROUGE_MACHINE[5])
    t.peindre(boule(8, 26, 4.4, 4.6), P_ECORCE, base=0.15, pente=0.85, graine=564)
    t.peindre(boule(8, 26, 2.6, 2.8), P_ECORCE, base=0.35, pente=0.6, graine=569, lisere=False)
    t.peindre(boule(8, 26, 1.2, 1.3), P_FER, base=0.5, graine=565, lisere=False)
    return t.contour()


def guirlande(etoiles):
    """Une guirlande qui pend en deux festons : le fil sombre, des ampoules bombées (ou des étoiles) qui luisent,
    chacune son halo."""
    def d():
        t = Toile()
        pts = [(2 + i, 7 + 8 * math.sin((i % 14) / 14 * math.pi) * (1 if i < 14 else 0.85)) for i in range(29)]
        for x, y in pts:
            t.couleur(x, y, P_CHENE[1])
        for k, (x, y) in enumerate(pts[2::6] if etoiles else pts[2::4]):
            if etoiles:
                etoile = [(x + (4.4 if j % 2 == 0 else 1.9) * math.cos(-math.pi / 2 + j * math.pi / 5),
                           y + 4.4 + (4.4 if j % 2 == 0 else 1.9) * math.sin(-math.pi / 2 + j * math.pi / 5))
                          for j in range(10)]
                t.peindre(lambda xx, yy, e=etoile, x=x, y=y: ((xx - x) / 5, (yy - y - 4.4) / 5) if dans_poly(xx, yy, e)
                          else None, P_ETOILE, base=0.35, pente=0.65, graine=450 + k)
                t.couleur(x, y + 3, (255, 255, 255))
            else:
                t.peindre(fuseau(x, y + 0.5, x, y + 2, 1.0, 1.0), P_FER, base=0.3, graine=460 + k)   # (la douille)
                t.peindre(boule(x, y + 4.2, 2.2, 2.6), P_ETOILE if k % 2 else P_FLAMME, base=0.35, pente=0.6,
                          graine=470 + k)
                t.couleur(x - 0.8, y + 3.4, (255, 255, 255))
        return t.contour()
    return d


DESSINS.update({
    'ruche': ruche, 'meule': meule_p, 'brouette': brouette, 'botteleuse': botteleuse,
    'guirlande_blanche': guirlande(False), 'guirlande_etoiles': guirlande(True),
})


# ---------- les livres de la bibliothèque (data/items.json BIBLIOTHEQUE) ----------
# Un livre par catégorie de l'encyclopédie : le même livre couché, vu de haut à 45° (le plat du dessus dans sa reliure
# de cuir, le dos arrondi à gauche, la tranche des pages devant), un filet doré et l'emblème de sa catégorie au milieu
# du plat (un petit motif d'or de 5 × 5).
EMBLEMES = {
    'rond': ('.###.', '#...#', '#.#.#', '#...#', '.###.'), 'ancre': ('..#..', '.###.', '..#..', '#.#.#', '.###.'),
    'vague': ('.....', '.#..#', '#.##.', '.....', '#####'), 'maison': ('..#..', '.###.', '#####', '.#.#.', '.###.'),
    'marteau': ('####.', '####.', '..#..', '..#..', '..#..'), 'epi': ('..#..', '.#.#.', '..#..', '.#.#.', '..#..'),
    'fer': ('#...#', '#...#', '#...#', '.#.#.', '..#..'), 'caisse': ('#####', '#.#.#', '#####', '#.#.#', '#####'),
    'bol': ('.#.#.', '.....', '#####', '.###.', '..#..'), 'cle': ('.##..', '#..#.', '.##..', '..#..', '..##.'),
    'gemme': ('.###.', '#####', '.###.', '..#..', '.....'), 'loupe': ('.##..', '#..#.', '#..#.', '.##..', '....#'),
    'poisson': ('.....', '.##.#', '#####', '.##.#', '.....'), 'mont': ('.....', '..#..', '.###.', '##.##', '#####'),
    'roue': ('#.#.#', '.###.', '##.##', '.###.', '#.#.#'), 'coeur': ('.#.#.', '#####', '#####', '.###.', '..#..'),
}


def livre(couleur, embleme):
    def d():
        r, g, b = (int(couleur[i:i + 2], 16) for i in (1, 3, 5))
        mix = lambda k, c: '#%02x%02x%02x' % tuple(round(v + (c[j] - v) * k) for j, v in enumerate((r, g, b)))  # noqa: E731
        pal = rampe(mix(0.6, (20, 16, 40)), mix(0.38, (40, 24, 46)), mix(0.16, (40, 24, 46)), couleur,
                    mix(0.22, (255, 220, 160)), mix(0.45, (255, 236, 190)), n=10)
        t = Toile()
        A, B, C, D = (4.5, 11.5), (21.5, 6.5), (27.5, 18.5), (10.5, 23.5)
        e = 5.0
        bas = lambda p: (p[0], p[1] + e)   # noqa: E731
        # (le dos, à gauche : arrondi, la lumière sur son bord)
        t.peindre(lambda x, y: ((-0.9 + 0.5 * ((y - A[1] - (x - A[0]) * (D[1] - A[1]) / (D[0] - A[0])) / e), 0.1)
                               if dans_poly(x, y, [A, D, bas(D), bas(A)]) else None), pal, base=0.08, pente=0.95,
                  taches=0.08, graine=700, lisere=False)
        # (la tranche des pages, devant : crème, des lignes fines ; le plat de dessous, un liseré de cuir)
        Dp, Cp = (D[0] + 0.6, D[1] + 0.8), (C[0] - 0.4, C[1] + 0.8)
        t.peindre(lambda x, y: (0.15, 0.55) if dans_poly(x, y, [Dp, Cp, (Cp[0], Cp[1] + e - 1.8), (Dp[0], Dp[1] + e - 1.8)])
                  else None, P_PAPIER, base=0.5, pente=0.5, taches=0.12, graine=701, lisere=False)
        for k in range(1, 3):
            for i in range(int(Cp[0] - Dp[0])):
                x = Dp[0] + i + 0.5
                y = Dp[1] + (x - Dp[0]) * (Cp[1] - Dp[1]) / (Cp[0] - Dp[0]) + k * 1.1
                t.point(x, y, P_PAPIER, 0.45)
        t.peindre(lambda x, y: (0.1, 0.7) if dans_poly(x, y, [(D[0], D[1] + e - 1.2), (C[0], C[1] + e - 1.2), bas(C), bas(D)])
                  else None, pal, base=0.0, pente=0.6, taches=0.05, graine=702, lisere=False)
        # (le plat du dessus)
        t.peindre(lambda x, y: (-0.25 + 0.3 * (x - 16) / 12, -0.85 + 0.25 * (y - 15) / 9) if dans_poly(x, y, [A, B, C, D])
                  else None, pal, base=-0.12, pente=0.8, taches=0.2, graine=703, lisere=False)
        # (le filet doré, en retrait du bord du plat)
        def vers(p, q, k):
            return (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)
        cx, cy = (A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4
        coins = [vers(p, (cx, cy), 0.26) for p in (A, B, C, D)]
        for (x1, y1), (x2, y2) in zip(coins, coins[1:] + coins[:1]):
            n = int(max(abs(x2 - x1), abs(y2 - y1)) * 1.4) + 1
            for i in range(n):
                k = i / n
                t.point(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, P_OR, 0.55)
        # (l'emblème, au milieu du plat, un peu penché avec lui)
        for j, ligne in enumerate(EMBLEMES[embleme]):
            for i, c in enumerate(ligne):
                if c == '#':
                    x, y = cx - 2 + i + (j - 2) * 0.25, cy - 2 + j - (i - 2) * 0.28
                    t.point(x, y, P_OR, 0.85 if i + j < 4 else 0.62)
        return t.contour()
    return d


DESSINS.update({f'livre_{c}': livre(col, emb) for c, col, emb in (
    ('guides', '#c8a040', 'rond'), ('port', '#2f5f8f', 'ancre'), ('village', '#3f8a5a', 'vague'),
    ('batiments', '#8a4a2a', 'maison'), ('construction', '#7a6a4a', 'marteau'), ('cultures', '#5a9a3a', 'epi'),
    ('animaux', '#b07a40', 'fer'), ('ressources', '#9a8a5a', 'caisse'), ('recettes', '#b8402a', 'bol'),
    ('outils', '#5a5a6a', 'cle'), ('mine', '#4a4a7a', 'gemme'), ('trouvailles', '#6a8a7a', 'loupe'),
    ('poissons', '#3a7aa0', 'poisson'), ('biomes', '#7a9a4a', 'mont'), ('mecaniques', '#6a4a8a', 'roue'),
    ('famille', '#c06a8a', 'coeur'))})


# l'interface : emoji → (fichier, dessin)
INTERFACE = {'✋': ('hd_main.png', main_ouverte), '🎒': ('hd_sac_a_dos.png', sac_a_dos)}


def icones_des_objets():
    """L'emoji de chaque objet du jeu, tel que le moteur le donne (data/items.json, data/crops.json…)."""
    code = "import('./js/engine/index.js').then(({ DATA }) => console.log(JSON.stringify(" \
           "Object.fromEntries(Object.entries(DATA.OBJETS).map(([k, o]) => [k, o.icone])))))"
    return json.loads(subprocess.run(['node', '-e', code], cwd=RACINE, capture_output=True, text=True, check=True).stdout)


def dessiner(dessin):
    """Le dessin dans sa case ; s'il ne tient pas, redessiné plus petit (les volumes recalculés, rien de réduit)."""
    Z[0] = 1.1
    while True:
        try:
            return dessin()
        except ValueError:
            Z[0] -= 0.04


REFERENCE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'reference')


def main():
    table = json.load(open(os.path.join(ICONES, 'icones.json'), encoding='utf8'))
    icones = icones_des_objets()
    anciens = set()
    for objet, dessin in DESSINS.items():
        cle = icones[objet].replace('\ufe0f', '')
        fichier = f'hd_{objet}.png'
        ref = os.path.join(REFERENCE, objet + '.png')
        (Image.open(ref) if os.path.exists(ref) else dessiner(dessin)).save(os.path.join(ICONES, fichier))
        if table.get(cle) and table[cle] != fichier:
            anciens.add(table[cle])
        table[cle] = fichier
    # (les objets que ce script ne dessine pas — les machines, l'énergie… : leur icône de référence seule)
    for f in sorted(os.listdir(REFERENCE)):
        objet = f[:-4]
        if not f.endswith('.png') or objet in DESSINS or objet not in icones:
            continue
        cle = icones[objet].replace('\ufe0f', '')
        fichier = f'hd_{objet}.png'
        Image.open(os.path.join(REFERENCE, f)).save(os.path.join(ICONES, fichier))
        for k in [k for k in table if k != cle and k.replace('\ufe0f', '') == cle]:   # (la même clé, écrite avec U+FE0F)
            anciens.add(table.pop(k))
        if table.get(cle) and table[cle] != fichier:
            anciens.add(table[cle])
        table[cle] = fichier
    # (les icônes de l'interface, sans objet : leur emoji)
    for cle, (fichier, dessin) in INTERFACE.items():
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
