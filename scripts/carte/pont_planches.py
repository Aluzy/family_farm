# Le pont de planches du chemin (le chantier « l'île à bâtir », fiche I2 : js/engine/dehors.js), dessiné vu de haut à
# 45° (CLAUDE.md) : on voit le dessus et la face avant de tout ; lumière en haut à gauche, contour sombre ; des rampes de
# tons fines (scripts/carte/nuances.py), une rampe par planche, chaque planche modelée (son biseau, son grain), les ombres froides, les lumières chaudes, l'occlusion dans les angles et au pied.
#   - le pont de planches (un bloc posé sur une rivière, hors de la ferme) : assets/meuble_pont_planches_ns_<m>.png (on
#     le traverse du nord au sud : les planches en travers, deux garde-roues ; m : 1 un pont au-dessus, 2 au-dessous ;
#     sans pont au-dessous, on voit la face avant du tablier et ses poutres) et assets/meuble_pont_planches_eo_<m>.png
#     (d'ouest en est : les planches debout, le garde-roue du fond et celui de devant, la face avant toujours ; m : 1 un
#     pont à gauche, 2 à droite ; sans voisin, un poteau au coin). 16 × 16, le bas de l'image au bas de la case.
#   python3 scripts/carte/pont_planches.py      écrit les images
#   python3 scripts/carte/pont_planches.py --apercu   écrit aussi apercu_pont_planches.png (agrandi) et compte les couleurs
import math
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, HERE)
from pixel import ASSETS, ROOT, contour  # noqa: E402
from nuances import bruit, rampe  # noqa: E402

OUT = (30, 22, 20)
FROID = (22, 28, 52)       # l'ombre tire vers le bleu
CHAUD = (255, 226, 160)    # la lumière vers le miel


def varie(cles, k, d=7):
    """Une rampe proche de `cles` : la k-ième, un peu plus chaude ou plus froide, plus claire ou plus sombre."""
    dr = round(math.sin(k * 2.1) * d)
    dg = round(math.sin(k * 1.3 + 1) * d * 0.6)
    db = round(math.cos(k * 1.7) * d)
    return rampe([(max(0, min(255, r + dr)), max(0, min(255, g + dg)), max(0, min(255, b + db))) for r, g, b in cles], 160)


BOIS_CLES = [(34, 24, 32), (66, 46, 42), (108, 74, 52), (150, 106, 68), (192, 146, 92), (230, 192, 132), (248, 226, 176)]
BOIS = [varie(BOIS_CLES, k) for k in range(9)]
GRIS_CLES = [(30, 30, 40), (60, 56, 60), (98, 88, 80), (140, 126, 104), (182, 166, 134), (222, 208, 172)]
GRIS = [varie(GRIS_CLES, k, 6) for k in range(6)]      # le bois patiné du pont
FER = rampe([(16, 18, 26), (40, 42, 54), (70, 72, 84), (108, 110, 120), (156, 158, 164), (210, 210, 214)], 140)


def ton(r, t):
    return r[round(max(0.0, min(1.0, t)) * (len(r) - 1))]


def mel(a, b, t):
    return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))


class Toile:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()

    def put(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h and c is not None:
            self.px[x, y] = tuple(int(v) for v in c[:3]) + (255,)

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h and self.px[x, y][3]:
            return self.px[x, y][:3]
        return None

    def assombrit(self, x, y, f):
        """L'occlusion : le pixel (x, y), plus sombre et plus froid de f (0 à 1)."""
        c = self.get(x, y)
        if c is not None:
            self.put(x, y, mel(mel(c, (0, 0, 0), f * 0.55), FROID, f * 0.35))

    def eclaire(self, x, y, f, teinte=CHAUD):
        c = self.get(x, y)
        if c is not None:
            self.put(x, y, mel(c, teinte, f))

    def colle(self, im, x, y):
        calque = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        calque.paste(im, (x, y))
        self.im.alpha_composite(calque)
        self.px = self.im.load()


def planche(t, x0, y0, x1, y1, r, base, s, sens='h', clous=()):
    """Une planche (le rectangle x0..x1 × y0..y1, inclus), modelée : sa rampe `r` autour du ton `base`, un dégradé
    le long de son fil (plus chaude au bout éclairé), le biseau (le bord haut et gauche clairs, le bas et la droite
    sombres), le grain (un bruit fixe qui suit le fil) ; des clous."""
    L = max(1, (x1 - x0) if sens == 'h' else (y1 - y0))
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            u = ((x - x0) if sens == 'h' else (y - y0)) / L
            v = base + 0.06 * (0.5 - u)
            g = bruit((x // 3) if sens == 'h' else x, y if sens == 'h' else (y // 3), s) * 0.05 + bruit(x, y, s + 7) * 0.025
            v += g
            if y == y0:
                v += 0.11
            if x == x0:
                v += 0.08
            if y == y1:
                v -= 0.12
            if x == x1:
                v -= 0.1
            t.put(x, y, ton(r, v))
    for cx, cy in clous:
        t.put(cx, cy, ton(FER, 0.3))
        t.put(cx - 1, cy - 1, ton(FER, 0.55))


def face(t, x0, y0, x1, y1, r, base, s, sens='h'):
    """La face d'une pièce de bois (dans l'ombre plus que son dessus) : plus claire en haut, sombre au pied."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            h = (y - y0) / max(1, y1 - y0)
            v = base - 0.12 * h + bruit(x // 2 if sens == 'h' else x, y, s) * 0.04
            if x == x0:
                v += 0.07
            if x == x1:
                v -= 0.08
            if y == y1:
                v -= 0.08
            t.put(x, y, ton(r, v))


def bout(t, x0, y0, x1, y1, r, s):
    """Le bout d'une poutre (le bois de bout : des cernes)."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            d = math.hypot(x - cx, (y - cy) * 1.2)
            v = 0.32 + 0.1 * math.cos(d * 2.2) + bruit(x, y, s) * 0.03 - 0.06 * (y - y0) / max(1, y1 - y0)
            t.put(x, y, ton(r, v))


def ovale(t, cx, cy, rx, ry, f):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            dx, dy = (x - cx) / max(0.5, rx), (y - cy) / max(0.5, ry)
            d = dx * dx + dy * dy
            if d <= 1:
                t.put(x, y, f(x, y, dx, dy, d))


def boule(t, cx, cy, rx, ry, r, s=0):
    """Un légume rond (un chou, une pomme, une citrouille) : éclairé en haut à gauche, sombre et froid en bas à droite."""
    ovale(t, cx, cy, rx, ry, lambda x, y, dx, dy, d: ton(r, 0.62 - 0.32 * dx - 0.38 * dy - 0.18 * d + bruit(x, y, s) * 0.04))
    t.put(cx - rx * 0.4, cy - ry * 0.45, ton(r, 0.97))


# ---------------------------------------------------------------- le pont de planches

def pont_ns(m):
    """Le pont traversé du nord au sud (m : 1 un pont au-dessus, 2 au-dessous)."""
    t = Toile(16, 16)
    bas = not (m & 2)
    fin = 12 if bas else 15                       # la dernière rangée du tablier
    # les garde-roues : deux poutres le long des bords (leur dessus, leur face intérieure)
    for x0, s in ((0, 1), (14, 2)):
        planche(t, x0, 0, x0 + 1, fin, GRIS[s], 0.6, 30 + s, sens='v')
    # les planches en travers, chacune son ton (trois rangées : une planche de 5 px vue de haut)
    k = 0
    for y0 in range(0, fin + 1, 3):
        y1 = min(fin, y0 + 2)
        planche(t, 2, y0, 13, y1, GRIS[(k * 5 + m) % 6], 0.52 + 0.05 * math.sin(k * 1.9), 40 + k * 3 + m * 17, sens='h',
                clous=((3, y0 + 1), (12, y0 + 1)) if y1 - y0 >= 2 else ())
        k += 1
    # l'occlusion : l'ombre du garde-roue de gauche sur les planches, les joints
    for y in range(0, fin + 1):
        t.assombrit(2, y, 0.35)
        t.assombrit(13, y, 0.12)
        t.eclaire(1, y, 0.12)
    if not (m & 1):                                # le haut du pont : le seuil, posé sur la rive
        planche(t, 0, 0, 15, 1, GRIS[3], 0.66, 77, sens='h', clous=((4, 1), (11, 1)))
    if bas:                                        # le bas du pont : la face avant du tablier, ses poutres
        face(t, 2, 13, 13, 13, GRIS[4], 0.36, 81)
        face(t, 2, 14, 13, 15, GRIS[5], 0.22, 82)
        for x0 in (0, 14):
            bout(t, x0, 13, x0 + 1, 15, GRIS[1], 83 + x0)
        for x in range(2, 14):
            t.assombrit(x, 15, 0.4)
    return contour_interieur(t.im)


def pont_eo(m):
    """Le pont traversé d'ouest en est (m : 1 un pont à gauche, 2 à droite)."""
    t = Toile(16, 16)
    # le garde-roue du fond (son dessus), puis les planches debout, le garde-roue de devant, la face avant
    planche(t, 0, 0, 15, 1, GRIS[1], 0.6, 90, sens='h')
    for k, x0 in enumerate(range(0, 16, 3)):
        x1 = min(15, x0 + 2)
        planche(t, x0, 2, x1, 10, GRIS[(k * 5 + m * 2) % 6], 0.5 + 0.05 * math.sin(k * 2.3 + m), 100 + k * 3 + m * 11, sens='v',
                clous=((x0 + 1, 3), (x0 + 1, 9)) if x1 - x0 >= 2 else ())
    for x in range(16):
        t.assombrit(x, 2, 0.3)                     # sous le garde-roue du fond
    planche(t, 0, 11, 15, 12, GRIS[2], 0.62, 120, sens='h')
    face(t, 0, 13, 15, 13, GRIS[4], 0.36, 121)
    face(t, 0, 14, 15, 15, GRIS[5], 0.2, 122)
    for x in range(16):
        t.assombrit(x, 15, 0.35)
    # les poteaux des coins, sans voisin : leur dessus, leur face
    for bord, x0 in ((1, 0), (2, 13)):
        if not (m & bord):
            for y0 in (0, 10):
                planche(t, x0, y0 - 2 if y0 else 0, x0 + 2, y0 + 1 if y0 else 1, BOIS[4], 0.62, 130 + x0 + y0, sens='v')
                face(t, x0, y0 + 2, x0 + 2, y0 + 3 if y0 else 2, BOIS[5], 0.34, 131 + x0 + y0)
    return contour_interieur(t.im)


def contour_interieur(im):
    """Le contour sombre d'un pixel, posé dans l'image (le tablier va d'un bord à l'autre de sa case)."""
    w, h = im.size
    p = im.load()
    out = im.copy()
    q = out.load()
    for y in range(h):
        for x in range(w):
            if not p[x, y][3]:
                continue
            if any(not (0 <= x + dx < w and 0 <= y + dy < h) or not p[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                if (y == 0 or y == h - 1) and 0 < x < w - 1:
                    continue           # (les bords haut et bas : le pont continue, ou la face fait le bord)
                if (x == 0 or x == w - 1):
                    continue
                q[x, y] = OUT + (255,)
    return out


# ---------------------------------------------------------------- les roues

def couleurs(im):
    return len({p[:3] for p in im.getdata() if p[3] == 255})


def main():
    ims = {}
    for m in range(4):
        for nom, f in (('ns', pont_ns), ('eo', pont_eo)):
            im = f(m)
            im.save(os.path.join(ASSETS, f'meuble_pont_planches_{nom}_{m}.png'))
            ims[f'pont_{nom}_{m}'] = im
    if '--apercu' in sys.argv:
        print('couleurs opaques distinctes :')
        tous = Image.new('RGBA', (16 * 8, 16), (0, 0, 0, 0))
        for i, (n, im) in enumerate(ims.items()):
            tous.paste(im, (i * 16, 0))
        print('  le pont (8 images)', couleurs(tous), ' — une image :', couleurs(ims['pont_ns_2']), couleurs(ims['pont_eo_0']))
        # l'aperçu : sur l'eau, agrandi
        ap = Image.new('RGBA', (16 * 10, 40), (52, 120, 170, 255))
        ap.alpha_composite(ims['pont_ns_2'], (8, 4))
        ap.alpha_composite(ims['pont_ns_3'], (8, 20))
        ap.alpha_composite(ims['pont_ns_1'], (40, 4))
        for i, m in enumerate((2, 3, 1)):
            ap.alpha_composite(ims[f'pont_eo_{m}'], (64 + i * 16, 12))
        ap.alpha_composite(ims['pont_ns_0'], (120, 12))
        ap.resize((ap.width * 3, ap.height * 3), Image.NEAREST).save(os.path.join(ROOT, 'apercu_pont_planches.png'))


if __name__ == '__main__':
    main()
