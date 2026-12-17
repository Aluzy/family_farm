# La caisse de dépôt du ponton (la commande de la semaine du voilier, docs/jeu.md § 9.4 ;
# js/engine/commande-voilier.js) : une caisse de chêne cerclée de fer, une fente dans son couvercle, posée sur le
# ponton du port de niveau 5. Deux images côte à côte (assets/caisse_depot.png, 24 × 28 chacune) :
#   0. la commande en cours : le parchemin roulé, noué d'un ruban rouge, posé sur le couvercle ;
#   1. la commande honorée : le parchemin parti, un ruban vert et un sceau de cire sur le couvercle.
#
# Vue de haut à 45° (CLAUDE.md) : le dessus du couvercle (10 px de fond → 6 rangées) au-dessus de sa face (12 px de
# haut → 11 rangées) ; la fente montre son fond et ses parois (la gauche éclairée, la droite dans l'ombre) ; chaque
# planche a sa rampe (scripts/carte/port.py CHENE), la lumière en haut à gauche, les ombres froides ; un contour
# sombre ; une ombre douce au sol (un objet posé). Le bas de l'image est le pied de la caisse.
#
# Relancer : python3 scripts/carte/voilier/caisse.py (écrit assets/caisse_depot.png ; les mêmes pixels à chaque fois).
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', '..'))
from port import CHENE, FER, LAITON, PAPIER, ROUGE, Toile, ombre_portee  # noqa: E402
from nuances import bruit, rampe, ton  # noqa: E402

W, H = 24, 28
VERT = rampe([(10, 30, 26), (20, 58, 40), (34, 92, 54), (60, 128, 70), (104, 164, 96), (160, 204, 140)], 140)
CIRE = rampe([(40, 8, 14), (86, 16, 24), (136, 28, 32), (180, 50, 44), (220, 96, 76)], 140)

X0, L = 3, 18          # la caisse : sa gauche, sa largeur
DESSUS, FACE = 6, 11   # le couvercle vu de dessus, la face avant
Y0 = H - 2 - DESSUS - FACE   # le haut du couvercle (deux rangées pour l'ombre au sol)


def couvercle(t):
    """Le dessus : trois planches en long (chacune sa rampe), la fente au milieu, les coins de fer."""
    for y in range(Y0, Y0 + DESSUS):
        v = (y - Y0) / (DESSUS - 1)
        for x in range(X0, X0 + L):
            u = (x - X0) / (L - 1)
            p = (y - Y0) // 2
            R = CHENE[p % 3]
            g = 0.80 + 0.05 * bruit(p, 7, 10) - 0.16 * u + 0.06 * v + 0.025 * bruit(x, y, 11)
            if (y - Y0) % 2 == 1 and y < Y0 + DESSUS - 1:
                g -= 0.10                                       # le joint entre deux planches
            if x == X0:
                g += 0.06                                       # le bord gauche éclairé
            if x == X0 + L - 1:
                g -= 0.10
            t.put(x, y, ton(R, g))
        # les coins de fer
        for x in (X0, X0 + L - 1):
            t.put(x, y, ton(FER, 0.72 - 0.38 * (x > X0) + 0.04 * v))
    # la fente : son fond sombre, la paroi gauche (éclairée) et la droite (dans l'ombre), la lèvre de laiton
    fy = Y0 + 2
    for x in range(X0 + 6, X0 + L - 6):
        u = (x - X0 - 6) / (L - 13)
        t.put(x, fy - 1, ton(LAITON, 0.80 - 0.30 * u))
        t.put(x, fy, ton(CHENE[1], 0.16 + 0.08 * (1 - u)))       # le fond, plus clair vers l'avant
        t.put(x, fy + 1, ton(LAITON, 0.56 - 0.26 * u))
    t.put(X0 + 6, fy, ton(CHENE[2], 0.42))                      # la paroi gauche
    t.put(X0 + L - 7, fy, ton(CHENE[0], 0.10))                  # la paroi droite


def face(t):
    """La face avant : trois planches en travers, les montants d'angle, deux cercles de fer, une poignée de corde."""
    yf = Y0 + DESSUS
    for y in range(yf, yf + FACE):
        yl = y - yf
        p = yl // 4
        R = CHENE[(p + 1) % 3]
        for x in range(X0, X0 + L):
            xl = x - X0
            u = xl / (L - 1)
            g = 0.50 + 0.05 * bruit(p, 3, 20) - 0.18 * u - 0.03 * yl / FACE + 0.025 * bruit(x, y, 21)
            if yl % 4 == 3:
                g -= 0.12                                       # les joints
            if xl <= 1:
                g = 0.66 - 0.04 * yl / FACE                     # le montant gauche, éclairé
            elif xl >= L - 2:
                g = 0.26 - 0.04 * yl / FACE                     # le montant droit, dans l'ombre
            if yl == 0:
                g += 0.10                                       # l'arête sous le couvercle
            if yl >= FACE - 2:
                g -= 0.08                                       # l'occlusion au pied
            t.put(x, y, ton(R, g))
        # les cercles de fer
        if yl in (1, FACE - 3):
            for x in range(X0, X0 + L):
                u = (x - X0) / (L - 1)
                t.put(x, y, ton(FER, 0.62 - 0.40 * u + 0.03 * bruit(x, y, 22)))
    # la plaque de laiton (gravée de trois lignes), au milieu de la face, et son ombre
    px0, px1, py0 = X0 + 5, X0 + L - 6, yf + 4
    for y in range(py0, py0 + 4):
        for x in range(px0, px1 + 1):
            u, v = (x - px0) / (px1 - px0), (y - py0) / 3
            g = 0.86 - 0.34 * u - 0.16 * v + 0.03 * bruit(x, y, 24)
            if x in (px0, px1) or y in (py0, py0 + 3):
                g -= 0.18
            elif y in (py0 + 1, py0 + 2) and (x - px0) % 2 == 1:
                g -= 0.30                                       # la gravure
            t.put(x, y, ton(LAITON, g))
    for x in range(px0 + 1, px1 + 2):
        t.put(x, py0 + 4, ton(CHENE[0], 0.24))


def parchemin(t):
    """Le parchemin roulé, couché en travers du couvercle : un cylindre clair (la lumière en haut), ses deux bouts
    enroulés, un ruban rouge noué au milieu, son ombre sur le couvercle."""
    x0, x1, yc = X0 + 4, X0 + L - 5, Y0 + 3
    for x in range(x0, x1 + 1):
        u = (x - x0) / (x1 - x0)
        t.put(x, yc + 1, ton(CHENE[0], 0.30))                   # l'ombre sur le couvercle
        for k, y in enumerate(range(yc - 2, yc + 1)):
            g = 0.94 - 0.20 * k - 0.10 * u + 0.03 * bruit(x, y, 30)
            t.put(x, y, ton(PAPIER, g))
    for x, s in ((x0, 1), (x1, -1)):                            # les bouts enroulés
        for k, y in enumerate(range(yc - 2, yc + 1)):
            t.put(x, y, ton(PAPIER, 0.50 - 0.08 * k))
        t.put(x, yc - 1, ton(PAPIER, 0.30))
    xm = (x0 + x1) // 2
    for y in range(yc - 2, yc + 1):                             # le ruban
        for dx in (0, 1):
            t.put(xm + dx, y, ton(ROUGE, 0.70 - 0.22 * dx - 0.06 * (y - yc)))
    for (dx, dy, g) in ((-1, -3, 0.78), (2, -3, 0.56), (-1, 1, 0.56), (2, 1, 0.40)):
        t.put(xm + dx, yc + dy, ton(ROUGE, g))                  # le nœud et ses pans


def honoree(t):
    """La commande honorée : un ruban vert noué en croix sur le couvercle, un sceau de cire rouge."""
    xm = X0 + L // 2
    for x in range(X0, X0 + L):                                 # le ruban en long, sur la face aussi
        u = (x - X0) / (L - 1)
        t.put(x, Y0 + 3, ton(VERT, 0.70 - 0.30 * u))
    for y in range(Y0, Y0 + DESSUS + FACE):
        f = y >= Y0 + DESSUS
        t.put(xm - 1, y, ton(VERT, (0.46 if f else 0.72) - 0.04 * ((y - Y0) % 3)))
        t.put(xm, y, ton(VERT, (0.34 if f else 0.58)))
    for (dx, dy, g) in ((-2, 2, 0.72), (-2, 3, 0.66), (-1, 2, 0.86), (0, 2, 0.70), (1, 2, 0.58), (1, 3, 0.46),
                        (-1, 4, 0.52), (0, 4, 0.40), (-2, 4, 0.56), (1, 4, 0.34), (-1, 3, 0.80), (0, 3, 0.64)):
        t.put(xm + dx, Y0 + dy, ton(CIRE, g))                   # le sceau
    t.put(xm - 1, Y0 + 2, ton(CIRE, 0.98))


def image(v):
    t = Toile(W, H)
    couvercle(t)
    face(t)
    (parchemin if v == 0 else honoree)(t)
    return ombre_portee(t.fini(), X0 + L / 2, H - 2.2, L / 2 + 1.5, 1.8, 70)


def main():
    out = Image.new('RGBA', (2 * W, H), (0, 0, 0, 0))
    for v in range(2):
        out.alpha_composite(image(v), (v * W, 0))
    dest = os.path.join(HERE, '..', '..', '..', 'assets', 'caisse_depot.png')
    out.save(dest)
    n = len({out.getpixel((x, y)) for x in range(out.width) for y in range(out.height) if out.getpixel((x, y))[3] == 255})
    print(f'{os.path.normpath(dest)} : {out.size[0]} × {out.size[1]}, {n} couleurs opaques')


if __name__ == '__main__':
    main()
