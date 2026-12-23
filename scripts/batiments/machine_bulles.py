# La machine à bulles (data/recipes.json ATELIER.BLOCS machine_bulles, `dessin`) : un décor d'une case, posé dehors,
# vu de haut à 45° (CLAUDE.md) : un coffret de pin sur quatre pieds (sa face avant et son dessus), une plaque de laiton
# sur la face, le bac de savon creusé dans le dessus (son fond irisé, la paroi gauche éclairée, la droite à l'ombre),
# le montant de laiton qui tient l'anneau devant une petite hélice de cuivre, la manivelle sur le côté droit.
# Nuances (CLAUDE.md, règle 5) : chaque planche sa rampe, biseaux, ombres froides, lumières chaudes ; des centaines de
# couleurs.
#
# Les bulles sont à part (assets/machine_bulles_vol.png : BULLES_IMAGES images de W × H, posées par-dessus la machine,
# en bas au milieu, comme elle) : le film de l'anneau qui chatoie, les bulles irisées qui en sortent, montent en
# dérivant vers la droite et éclatent ; la carte les fait défiler (js/carte/ferme/chantier.js stepSurcouches,
# BLOCS_CARTE.bulles), jour et nuit.
#
#   python3 scripts/batiments/machine_bulles.py            écrit assets/meuble_machine_bulles.png et machine_bulles_vol.png
#   python3 scripts/batiments/machine_bulles.py --apercu   écrit aussi apercu_machine_bulles.png (agrandi, sur l'herbe)
import math
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'carte'))
sys.path.insert(0, os.path.join(HERE, '..', 'ui'))
from pixel import ASSETS, ROOT  # noqa: E402
from nuances import bruit, rampe, ton  # noqa: E402
from fenetres import Toile, doux, famille, LAITON, CUIVRE  # noqa: E402

HAUT, FOND = 14 / 16, 10 / 16
MW, MH = 18, 28                              # la machine
W, H = 48, 72                                # une image des bulles (la machine en bas au milieu)
OX, OY = (W - MW) // 2, H - MH               # où la machine tombe dans une image des bulles
BULLES_IMAGES = 16
ANNEAU = (9.5, 6.5, 4.2)                     # l'anneau, dans la machine : milieu x, y, rayon
OUT = (20, 10, 6)
PIN = famille([(40, 22, 18), (104, 62, 34), (168, 116, 62), (212, 166, 102), (240, 210, 150)], s=31, k=3, d=8)
SAVON = rampe([(60, 40, 110), (110, 120, 200), (170, 200, 240), (232, 240, 255)], 120)
POIGNEE = rampe([(70, 20, 36), (150, 50, 70), (210, 100, 110), (246, 170, 168)], 120)
# les bulles : (dans l'anneau : départ x, y en px ; rayon ; vitesse ; dérive ; décalage dans la boucle)
VOL = [(0.0, 0.0, 3.5, 1.0, 0.6, 0.00), (1.5, -1.0, 2.5, 1.3, -0.4, 0.12), (-1.0, 1.0, 4.5, 0.8, 0.9, 0.25),
       (2.0, 0.5, 2.0, 1.5, 0.3, 0.37), (0.5, -0.5, 3.0, 1.1, -0.8, 0.50), (-0.5, 0.5, 4.0, 0.9, 0.5, 0.62),
       (1.0, 0.0, 2.5, 1.2, -0.6, 0.75), (0.0, -1.0, 3.5, 1.0, 0.8, 0.87)]


def melange(a, b, k):
    return tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))


def irise(a):
    """La couleur d'un film de savon : la teinte tourne (rose, or, menthe, cyan, violet)."""
    cles = [(255, 132, 196), (255, 206, 116), (146, 240, 168), (112, 212, 255), (186, 148, 255), (255, 132, 196)]
    f = (a % 1.0) * (len(cles) - 1)
    k = int(f)
    return melange(cles[k], cles[k + 1], f - k)


def ellipse_pts(cx, cy, rx, ry):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
            if d <= 1:
                yield x, y, d


def boite(t, x0, ybas, w, h, p, Rf, Rd, s=0, veine=True):
    """Une boîte vue à 45° : sa face avant (h px → h × 14/16 rangées) et son dessus (p px → p × 10/16 rangées), le
    dessus plus clair, le bord gauche éclairé, le droit dans l'ombre. Rend (y du dessus, y de la face)."""
    hf, hd = round(h * HAUT), round(p * FOND)
    yf = ybas - hf + 1
    yd = yf - hd
    for y in range(yd, yf):
        v = (y - yd) / max(1, hd - 1)
        for x in range(x0, x0 + w):
            u = (x - x0) / max(1, w - 1)
            k = 0.78 - 0.12 * v - 0.12 * u + 0.03 * bruit(x, y, s) + (0.03 * doux(x * 3, y, s + 1, 4) if veine else 0)
            if x == x0 or y == yd:
                k += 0.1
            t.put(x, y, ton(Rd, k))
    for y in range(yf, ybas + 1):
        v = (y - yf) / max(1, hf - 1)
        for x in range(x0, x0 + w):
            u = (x - x0) / max(1, w - 1)
            k = 0.55 - 0.2 * v - 0.18 * u + 0.03 * bruit(x, y, s + 2) + (0.04 * doux(x, y * 3, s + 3, 4) if veine else 0)
            k += 0.12 * (x == x0) - 0.1 * (x == x0 + w - 1) + 0.08 * (y == yf) - 0.12 * (y == ybas)
            t.put(x, y, ton(Rf, k))
    return yd, yf


def film_anneau(t, cx, cy, r, phase, opacite, ep=1.0):
    """Le film de savon tendu dans l'anneau : sa teinte tourne avec `phase`."""
    for y in range(int(cy - r) - 1, int(cy + r) + 2):
        for x in range(int(cx - r) - 1, int(cx + r) + 2):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d < r - ep * 0.75:
                ang = math.atan2(y - cy, x - cx) / (2 * math.pi)
                c = melange(irise(ang + phase + d / r * 0.3), (240, 250, 255), 0.4)
                t.px[x, y] = (*c, round(255 * opacite))


def anneau(t, cx, cy, r, ep=1.0):
    """L'anneau de laiton vu de face, éclairé en haut à gauche."""
    for y in range(int(cy - r) - 2, int(cy + r) + 3):
        for x in range(int(cx - r) - 2, int(cx + r) + 3):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if abs(d - r) <= ep * 0.75:
                u, v = (x + 0.5 - cx) / r, (y + 0.5 - cy) / r
                t.put(x, y, ton(LAITON, 0.62 - 0.3 * u - 0.25 * v + 0.02 * bruit(x, y, 7)))


def machine():
    """La boîte à manivelle (sans ses bulles)."""
    t = Toile(MW, MH)
    for x0 in (2, 13):                                         # les pieds
        boite(t, x0, MH - 1, 2, 2, 2, PIN[2], PIN[2], s=5, veine=False)
    yd, yf = boite(t, 1, MH - 3, 15, 9, 12, PIN[0], PIN[1], s=1)
    for x in range(2, 15):                                     # le joint des deux planches de la face
        t.melange(x, yf + 4, (30, 16, 32), 0.35)
        t.melange(x, yf + 5, (255, 230, 180), 0.08)
    for x in range(1, 16):                                     # l'occlusion au pied, sous le coffret
        t.melange(x, MH - 3, (16, 14, 34), 0.25)
    for y in range(yf + 1, yf + 3):                            # la plaque de laiton
        for x in range(6, 11):
            t.put(x, y, ton(LAITON, 0.75 - 0.08 * (x - 6) - 0.15 * (y - yf - 1) + 0.02 * bruit(x, y, 9)))
    # le bac de savon dans le dessus : la paroi (gauche éclairée, droite à l'ombre), puis le savon irisé
    for x, y, d in ellipse_pts(6.5, yd + 3.7, 4.2, 2.4):
        if d > 0.72:
            t.put(x, y, ton(PIN[1], (0.35 if x < 6 else 0.22) + 0.1 * (y - yd) / 6))
        else:
            ang = math.atan2(y - yd - 3.7, x - 6.5) / (2 * math.pi)
            c = melange(ton(SAVON, 0.75 + 0.1 * (y - yd - 2) / 3), irise(ang * 0.6 + (x + y) * 0.05), 0.35)
            t.put(x, y, c)
    t.put(5, yd + 3, (248, 252, 255))
    for y in range(4, yd + 3):                                 # le montant de laiton
        t.put(12, y, ton(LAITON, (0.7 if y % 3 else 0.55) + 0.02 * bruit(12, y, 3)))
        t.put(13, y, ton(LAITON, 0.36 + 0.02 * bruit(13, y, 4)))
    for i in range(4):                                         # l'hélice de cuivre, derrière l'anneau
        a = 0.3 + i * math.pi / 2
        for k in (1, 2):
            t.put(round(14.5 + math.cos(a) * k), round(4 + math.sin(a) * k * 0.9), ton(CUIVRE[i % 3], 0.72 - 0.12 * k))
    t.put(14, 4, ton(LAITON, 0.9))
    film_anneau(t, *ANNEAU, 0.0, 0.32)
    anneau(t, *ANNEAU)
    for y in range(yf + 2, yf + 5):                            # la manivelle
        t.put(16, y, ton(LAITON, 0.45 - 0.05 * (y - yf - 2)))
    t.put(17, yf + 4, ton(POIGNEE, 0.75))
    t.put(17, yf + 5, ton(POIGNEE, 0.45))
    t.contour(OUT)
    return t.im


def bulle(t, cx, cy, r, phase, alpha=1.0):
    """Une bulle irisée : son bord dont la teinte tourne, le dedans presque transparent, un reflet en haut à gauche."""
    for y in range(int(cy - r) - 1, int(cy + r) + 2):
        for x in range(int(cx - r) - 1, int(cx + r) + 2):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy) / r
            if d > 1.0 or not (0 <= x < t.w and 0 <= y < t.h):
                continue
            c = irise(math.atan2(dy, dx) / (2 * math.pi) + phase + 0.15 * d)
            lum = -(dx + dy) / (2 * r)
            if d > 0.72:
                c, a = melange(c, (255, 255, 255), max(0, 0.25 + 0.35 * lum)), 0.78 + 0.18 * lum
            else:
                c, a = melange(c, (230, 248, 255), 0.55), 0.14 + 0.16 * d * d
            t.px[x, y] = (*c, round(255 * max(0, min(1, a * alpha))))
    hx, hy = int(cx - r * 0.42), int(cy - r * 0.42)
    t.put(hx, hy, (255, 255, 255), round(255 * alpha))
    if r >= 3.5:
        t.put(hx + 1, hy, (255, 255, 255), round(200 * alpha))
        t.put(hx, hy + 1, (255, 255, 255), round(170 * alpha))


def eclats(t, cx, cy, phase, alpha):
    """La fin d'une bulle : des gouttelettes irisées qui s'écartent."""
    for j, (dx, dy) in enumerate([(-1, -1), (1, -1), (-1.2, 0.3), (1.2, 0.3), (0, -1.3), (0.4, 1)]):
        e = 2 + 3 * phase
        t.put(round(cx + dx * e), round(cy + dy * e), irise(j / 6), round(255 * alpha))


def vol(i):
    """L'image i des bulles : le film de l'anneau qui chatoie, les bulles qui montent, dérivent et éclatent."""
    t = Toile(W, H)
    f0 = i / BULLES_IMAGES
    ax, ay, ar = ANNEAU[0] + OX, ANNEAU[1] + OY, ANNEAU[2]
    film_anneau(t, ax, ay, ar, f0, 0.36)
    for j, (x0, y0, r, v, der, dec) in enumerate(VOL):
        f = (f0 + dec) % 1.0
        y = ay + y0 - f * (ay - 4) * v
        x = ax + x0 + math.sin(f * 6.3 + j) * 2.2 * der + f * 14 * abs(der)
        rr = r * (0.45 + 0.55 * min(1.0, f * 4))               # elle gonfle en sortant de l'anneau
        if f > 0.86 or y < rr + 1:                             # elle éclate
            if f < 0.97:
                eclats(t, x, max(y, rr + 1), (f - 0.86) / 0.11, 1 - (f - 0.86) / 0.11)
            continue
        bulle(t, x, y, rr, phase=f * 1.5 + j * 0.2)
    return t.im


def main():
    m = machine()
    m.save(os.path.join(ASSETS, 'meuble_machine_bulles.png'), optimize=True)
    planche = Image.new('RGBA', (W * BULLES_IMAGES, H), (0, 0, 0, 0))
    for i in range(BULLES_IMAGES):
        planche.alpha_composite(vol(i), (i * W, 0))
    planche.save(os.path.join(ASSETS, 'machine_bulles_vol.png'), optimize=True)
    n = len({p[:3] for p in m.get_flattened_data() if p[3]})
    print(f'machine à bulles : {MW} × {MH}, {n} couleurs ; les bulles : {BULLES_IMAGES} images de {W} × {H}')
    if '--apercu' in sys.argv:
        ap = Image.new('RGBA', (W * 4 + 12, H + 4), (92, 132, 64, 255))
        for k, i in enumerate((0, 4, 8, 12)):
            im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            im.alpha_composite(m, (OX, OY))
            im.alpha_composite(vol(i))
            ap.alpha_composite(im, (2 + k * (W + 3), 2))
        ap.resize((ap.width * 4, ap.height * 4), Image.NEAREST).save(os.path.join(ROOT, 'apercu_machine_bulles.png'))


if __name__ == '__main__':
    main()
