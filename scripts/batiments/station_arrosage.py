#!/usr/bin/env python3
"""La station d'arrosage (docs/jeu.md § 4.3) : un cube de cuivre riveté qui commande tous les asperseurs de l'île. Sur
le dessus, la trémie ouverte où l'on verse l'engrais ; sur la face, un petit panneau de contrôle (un cadran, deux
voyants, un levier). Un appui sur elle ouvre sa fenêtre pour y charger l'engrais. Vue de haut à 45° comme les autres
meubles (CLAUDE.md, la règle de dessin) :

  meuble_station_arrosage.png   de face (16 × 26)

La projection (scripts/carte/blocs.py) : le cube a 14 px de large, 16 px de haut (14 rangées de face) et 16 px de fond
(10 rangées de dessus). Le dessus : les tôles du couvercle (chacune sa nuance), la trémie ouverte (son fond d'engrais,
plus clair vers l'avant, sa paroi gauche éclairée, la droite dans l'ombre), la crête rivetée. La face : quatre tôles
rivetées, chacune sa rampe, le panneau de laiton en retrait et ses instruments, le tuyau qui part vers les asperseurs.
Le bas de l'image est le pied du cube ; pas d'ombre portée (un bloc de la ferme).

  python3 scripts/batiments/station_arrosage.py            écrit l'image dans assets/
  python3 scripts/batiments/station_arrosage.py --apercu   et apercus-ile/station_arrosage.png (×8)
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'carte'))
sys.path.insert(0, os.path.dirname(__file__))
from nuances import bruit, rampe, ton  # noqa: E402
from projets import EBENE, LAITON, Toile, glisse  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
N = 120

CUIVRE = [(46, 20, 26), (110, 48, 34), (170, 86, 50), (214, 132, 78), (240, 184, 126), (252, 226, 180)]
VERDI = [(16, 40, 46), (34, 88, 80), (62, 136, 112), (110, 182, 146), (176, 222, 186)]
ENGRAIS = [(20, 14, 18), (52, 34, 26), (88, 60, 36), (124, 92, 52), (160, 128, 78), (196, 168, 112)]
VERRE_VERT = [(10, 40, 24), (30, 110, 50), (90, 200, 90), (200, 250, 170)]
VERRE_AMBRE = [(60, 24, 10), (160, 80, 20), (240, 160, 50), (255, 230, 150)]
CADRAN = [(120, 112, 100), (190, 182, 164), (236, 230, 210), (252, 250, 238)]


def tole(k):
    """La rampe de la tôle k : le même cuivre, un peu plus rose ou plus doré, plus clair ou plus sombre."""
    d = round(bruit(k, 3, 23) * 10)
    return glisse([tuple(max(0, min(255, c + d)) for c in col) for col in CUIVRE], bruit(k, 5, 29) * 9)


def station():
    W, H = 16, 26
    t = Toile(W, H)
    X0, X1 = 1, 14
    YT, YF, YP = 1, 11, 24          # le dessus : 10 rangées ; la face : 14 rangées ; YP la dernière de la face
    larg = X1 - X0
    laiton, ebene, verdi = rampe(LAITON, N), rampe(EBENE, N), rampe(VERDI, N)

    # ---- la face : quatre tôles (2 × 2), chacune modelée, puis les joints et les rivets
    toles = ((X0, YF, 7, 17), (8, YF, X1, 17), (X0, 18, 7, YP), (8, 18, X1, YP))
    for k, (x0, y0, x1, y1) in enumerate(toles):
        r = rampe(tole(k), N)
        droite = x0 > 7
        t.pave(x0, y0, x1, y1, r, 0.52 - (0.12 if droite else 0) - 0.04 * (y0 > 17), pente=0.24, biseau=0.08, grain=0.035, s=k + 3)
        for x in range(x0, x1 + 1):                 # l'arête haute de chaque tôle prend la lumière
            t.mettre(x, y0, ton(r, 0.74 - 0.2 * (x - X0) / larg + 0.03 * bruit(x, y0, k)))
    for y in range(YF + 1, YP + 1):                   # le joint vertical et ses rivets
        t.assombrir(8, y, 0.72)
    for x in range(X0, X1 + 1):                       # le joint horizontal
        t.assombrir(x, 18, 0.74)
    for (x, y) in ((2, 13), (13, 13), (2, 20), (13, 20), (2, YP - 1), (13, YP - 1), (5, 19), (10, 19)):
        t.mettre(x, y, ton(rampe(tole(x + y), N), 0.88))
        t.assombrir(x + 1, y + 1, 0.8)
    # l'arête verticale gauche éclairée, la droite dans l'ombre
    for y in range(YF, YP + 1):
        t.mettre(X0, y, ton(rampe(tole(9), N), 0.7 - 0.012 * (y - YF)))
        t.assombrir(X1, y, 0.7)
    # le pied : l'occlusion au sol, une semelle de cuivre verdi
    for x in range(X0, X1 + 1):
        t.assombrir(x, YP - 1, 0.9)
        t.mettre(x, YP + 1, ton(verdi, 0.34 - 0.16 * (x - X0) / larg + 0.04 * bruit(x, YP + 1, 7)))

    # ---- le panneau de contrôle : une plaque de laiton en retrait (ombre sous son haut), un cadran, deux voyants
    PX0, PY0, PX1, PY1 = 3, 13, 12, 17
    t.pave(PX0, PY0, PX1, PY1, laiton, 0.62, pente=0.3, biseau=0.12, grain=0.03, s=11)
    for x in range(PX0, PX1 + 1):
        t.assombrir(x, PY0 + 1, 0.86)
    # le cadran (la jauge d'engrais) : un disque clair, son aiguille, son cerclage sombre à droite
    cad = rampe(CADRAN, N)
    for (x, y, v) in ((4, 14, 0.92), (5, 14, 0.86), (6, 14, 0.74), (4, 15, 0.8), (5, 15, 0.72), (6, 15, 0.6), (4, 16, 0.62), (5, 16, 0.56), (6, 16, 0.44)):
        t.mettre(x, y, ton(cad, v + 0.02 * bruit(x, y, 13)))
    t.mettre(5, 15, ton(rampe([(120, 20, 20), (210, 60, 40)], N), 0.6))   # l'axe rouge
    t.mettre(6, 14, ton(ebene, 0.5))                                         # l'aiguille, vers le plein
    t.assombrir(7, 15, 0.7)
    t.assombrir(7, 16, 0.7)
    # les deux voyants : vert (allumé, un reflet chaud) et ambre ; chacun sa lueur sur la plaque
    vv, va = rampe(VERRE_VERT, N), rampe(VERRE_AMBRE, N)
    t.mettre(9, 14, ton(vv, 0.95))
    t.mettre(9, 15, ton(vv, 0.55))
    t.mettre(10, 14, ton(laiton, 0.5))
    t.mettre(11, 14, ton(va, 0.7))
    t.mettre(11, 15, ton(va, 0.42))
    # le levier, sous les voyants : sa rainure, sa poignée d'ébène
    for x in (9, 10, 11):
        t.mettre(x, 16, ton(ebene, 0.36 + 0.04 * (x == 9)))
    t.mettre(10, 17, ton(ebene, 0.7))
    t.mettre(10, 16, ton(ebene, 0.9))
    # le tuyau verdi qui sort à droite, bas, vers les asperseurs (il plonge dans le sol)
    for y in range(20, YP + 2):
        t.mettre(X1 + 1, y, ton(verdi, 0.46 - 0.02 * (y - 20)))
    t.mettre(X1 + 1, 20, ton(verdi, 0.7))
    t.mettre(X1, 21, ton(laiton, 0.7))       # le collier

    # ---- le dessus : les tôles du couvercle, la trémie, la crête
    for y in range(YT, YF):
        f = (y - YT) / (YF - 1 - YT)
        for x in range(X0, X1 + 1):
            k = 20 + (x > 7) + 2 * (y > 5)
            u = (x - X0) / larg
            v = 0.72 + 0.14 * f - 0.18 * u + 0.03 * bruit(x, y, 15)
            if x == X0:
                v += 0.08
            if x == X1:
                v -= 0.12
            t.mettre(x, y, ton(rampe(tole(k), N), v))
    for x in range(X0, X1 + 1):                       # le chant avant du couvercle, le plus clair de tout
        t.mettre(x, YF - 1, ton(rampe(tole(30), N), 0.94 - 0.22 * (x - X0) / larg))
    # la trémie ouverte : le rebord de laiton (dessus), la paroi gauche éclairée, la droite à l'ombre, le fond d'engrais
    HX0, HY0, HX1, HY1 = 4, 3, 11, 8
    eng = rampe(ENGRAIS, N)
    for y in range(HY0, HY1 + 1):
        for x in range(HX0, HX1 + 1):
            bord = x in (HX0, HX1) or y in (HY0, HY1)
            if bord:
                v = 0.86 if (y == HY0 or x == HX0) else 0.5
                t.mettre(x, y, ton(laiton, v - 0.12 * (x - HX0) / (HX1 - HX0) + 0.03 * bruit(x, y, 17)))
            elif y == HY0 + 1:                        # la paroi du fond, vue d'en haut : dans l'ombre
                t.mettre(x, y, ton(rampe(tole(40), N), 0.26 + 0.02 * bruit(x, y, 18)))
            elif x == HX0 + 1:                        # la paroi gauche : éclairée
                t.mettre(x, y, ton(rampe(tole(41), N), 0.46 + 0.04 * (y - HY0)))
            elif x == HX1 - 1:                        # la paroi droite : dans l'ombre
                t.mettre(x, y, ton(rampe(tole(42), N), 0.22))
            else:                                     # l'engrais en grains, plus clair vers l'avant
                v = 0.42 + 0.08 * (y - HY0) + 0.12 * bruit(x * 3, y * 5, 19)
                t.mettre(x, y, ton(eng, v))
    for x in range(HX0, HX1 + 1):                     # l'ombre de la trémie sur le couvercle, devant
        t.assombrir(x, HY1 + 1, 0.86)
    # les rivets de la crête, aux quatre coins du couvercle
    for (x, y) in ((2, 2), (13, 2), (2, 9), (13, 9)):
        t.mettre(x, y, ton(rampe(tole(x * y), N), 0.96))
        t.assombrir(x + 1, y + 1, 0.84)

    t.contour()
    return t.im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


def main():
    im = station()
    im.save(os.path.join(ASSETS, 'meuble_station_arrosage.png'))
    print('meuble_station_arrosage.png', im.size, couleurs(im), 'couleurs')
    if '--apercu' in sys.argv:
        k, marge = 8, 8
        ap = Image.new('RGBA', (im.width * k + 2 * marge, im.height * k + 2 * marge), (98, 132, 74, 255))
        ap.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (marge, marge))
        os.makedirs(os.path.join(ROOT, 'apercus-ile'), exist_ok=True)
        ap.save(os.path.join(ROOT, 'apercus-ile', 'station_arrosage.png'))


if __name__ == '__main__':
    main()
