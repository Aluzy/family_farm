#!/usr/bin/env python3
"""Le gestionnaire de coffres (docs/jeu.md § 7) : un casier de chêne à six tiroirs, chacun sa plaque de laiton (l'étiquette
d'un coffre) et son bouton, et posé dessus, ouvert, le registre des coffres. Un appui sur lui ouvre la grille de tous
les coffres du joueur. Vue de haut à 45° comme les autres meubles (CLAUDE.md, la règle de dessin) :

  meuble_gestionnaire_coffres.png   de face (16 × 24)

La projection (scripts/carte/blocs.py) : le casier a 14 px de large, 16 px de haut (14 rangées de face, 14/16) et 10 px
de fond (6 rangées de dessus, 10/16). Le dessus : le plateau (le plus clair, son chant avant éclairé), le registre posé
dessus (ses deux pages et leurs lignes, la reliure, son dessus et sa tranche), une plume dans l'encrier. La face : les
montants et les traverses, les tiroirs en retrait (l'ombre sous la traverse du dessus), leurs plaques et leurs
boutons. Le bas de l'image est le pied du casier (une plinthe) ; pas d'ombre portée (un bloc de la ferme).

  python3 scripts/batiments/gestionnaire_coffres.py            écrit l'image dans assets/
  python3 scripts/batiments/gestionnaire_coffres.py --apercu   et apercus-ile/gestionnaire_coffres.png (×8)
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'carte'))
sys.path.insert(0, os.path.dirname(__file__))
from nuances import bruit, rampe, ton  # noqa: E402
from projets import Toile, glisse, CHENE, NOYER, LAITON, PAPIER, ROUGE, EBENE  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
N = 120

# le cuir de la reliure : de l'ombre froide (prune) au roux chaud
CUIR = [(30, 14, 30), (70, 26, 34), (118, 46, 40), (164, 76, 50), (206, 118, 76), (236, 170, 120)]
PLUME = [(70, 74, 96), (150, 156, 176), (214, 218, 228), (250, 250, 246)]


def chene(k):
    """La rampe de la pièce de bois k : le même chêne, un peu plus chaud ou plus froid, plus clair ou plus sombre."""
    d = round(bruit(k, 3, 17) * 10)
    return glisse([tuple(max(0, min(255, c + d)) for c in col) for col in CHENE], bruit(k, 5, 19) * 8)


def casier():
    W, H = 16, 24
    t = Toile(W, H)
    X0, X1 = 1, 14
    YT = 2            # la première rangée du dessus (le bord arrière du plateau)
    YF = 8            # la première rangée de la face (le chant avant du plateau)
    YP = 22           # la dernière rangée de la face
    larg = X1 - X0

    # ---- la face : les montants et les traverses (un cadre), puis les tiroirs en retrait
    cadre = chene(1)
    for y in range(YF, YP + 1):
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            v = 0.5 - 0.22 * u + 0.03 * bruit(x, y, 2) + (0.03 if (x + y) % 6 == 0 else 0)
            t.mettre(x, y, ton(cadre, v))
    # le chant avant du plateau, qui déborde : le plus clair de la face (il prend la lumière d'en haut)
    for x in range(X0, X1 + 1):
        u = (x - X0) / larg
        t.mettre(x, YF, ton(chene(2), 0.86 - 0.2 * u + 0.03 * bruit(x, YF, 3)))
        t.mettre(x, YF + 1, ton(chene(2), 0.42 - 0.16 * u + 0.03 * bruit(x, YF + 1, 3)))   # le dessous du plateau
    # les six tiroirs : deux colonnes, trois rangées ; chacun sa rampe, modelé, en retrait d'un pixel
    laiton = rampe(LAITON, N)
    ebene = rampe(EBENE, N)
    papier = rampe(PAPIER, N)
    cols = ((X0 + 1, 7), (8, X1 - 1))
    rangs = ((YF + 2, YF + 5), (YF + 7, YF + 10), (YF + 12, YP - 1))
    k = 0
    for (ry0, ry1) in rangs:
        for (cx0, cx1) in cols:
            r = chene(10 + k)
            t.pave(cx0, ry0, cx1, ry1, r, 0.56 - 0.05 * (k // 2) - (0.08 if cx0 > 7 else 0), pente=0.22, biseau=0.1, s=k + 4)
            # l'ombre sous la traverse du dessus : le tiroir est en retrait
            for x in range(cx0, cx1 + 1):
                t.assombrir(x, ry0, 0.8)
            # la plaque de laiton (l'étiquette), avec son papier, et le bouton dessous
            mx = (cx0 + cx1) // 2
            for x in range(mx - 1, mx + 2):
                t.mettre(x, ry0 + 1, ton(laiton, 0.82 - 0.18 * (x - mx + 1) + 0.03 * bruit(x, ry0, k)))
            t.mettre(mx, ry0 + 1, ton(papier, 0.82 - 0.06 * (k % 3)))
            t.mettre(mx, ry1 - 1, ton(laiton, 0.9))
            t.mettre(mx + 1, ry1 - 1, ton(laiton, 0.4))
            t.mettre(mx, ry1, ton(ebene, 0.6))        # l'ombre du bouton
            k += 1
    # l'occlusion au pied, et la plinthe
    for x in range(X0, X1 + 1):
        t.assombrir(x, YP, 0.84)
        u = (x - X0) / larg
        t.mettre(x, YP + 1, ton(rampe(NOYER, N), 0.34 - 0.14 * u + 0.03 * bruit(x, YP + 1, 9)))

    # ---- le dessus : le plateau (le plus clair, plus sombre vers le fond et vers la droite)
    plateau = chene(3)
    for y in range(YT, YF):
        f = (y - YT) / max(1, YF - 1 - YT)
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            v = 0.7 + 0.16 * f - 0.18 * u + 0.03 * bruit(x, y, 5) + (0.03 if (x * 3 + y) % 7 == 0 else 0)
            if x == X0:
                v += 0.08
            if x == X1:
                v -= 0.1
            t.mettre(x, y, ton(plateau, v))

    # ---- le registre, ouvert sur le plateau : la reliure (dessous, tranche), deux pages, leurs lignes, le signet
    cuir = rampe(CUIR, N)
    B0, B1, BY0, BY1 = 3, 11, YT + 1, YF - 2
    for x in range(B0, B1 + 1):                 # la tranche de la couverture, devant les pages
        t.mettre(x, BY1 + 1, ton(cuir, 0.4 - 0.15 * (x - B0) / (B1 - B0)))
    for y in range(BY0, BY1 + 1):               # la couverture qui dépasse des pages, de chaque côté
        t.mettre(B0, y, ton(cuir, 0.66 - 0.05 * (y - BY0)))
        t.mettre(B1, y, ton(cuir, 0.36 - 0.05 * (y - BY0)))
    for y in range(BY0, BY1 + 1):               # les pages : la gauche éclairée, la droite un peu plus sombre
        f = (y - BY0) / max(1, BY1 - BY0)
        for x in range(B0 + 1, B1):
            gauche = x < 7
            v = (0.86 if gauche else 0.72) + 0.06 * f - 0.04 * abs(x - 7) / 3 + 0.02 * bruit(x, y, 7)
            if x in (6, 7):
                v -= 0.16                          # le creux du pli, au milieu
            t.mettre(x, y, ton(papier, v))
    for y in (BY0 + 1, BY0 + 3):                # les lignes du registre (un coffre par ligne), à l'encre pâle
        for x in list(range(B0 + 2, 6)) + list(range(8, B1 - 1)):
            if (x + y) % 3:
                t.mettre(x, y, ton(papier, 0.36 + 0.08 * bruit(x, y, 8) - (0.06 if x >= 8 else 0)))
    t.mettre(9, BY1, ton(rampe(ROUGE, N), 0.6))  # le signet, qui dépasse en bas
    t.mettre(9, BY1 + 1, ton(rampe(ROUGE, N), 0.4))
    # l'ombre du registre sur le plateau, à droite et devant
    for y in range(BY0 + 1, BY1 + 2):
        t.assombrir(B1 + 1, y, 0.84)
    # ---- l'encrier et la plume, à droite du registre
    t.mettre(13, YT + 3, ton(ebene, 0.8))
    t.mettre(13, YT + 4, ton(ebene, 0.4))
    t.assombrir(14, YT + 4, 0.8)
    plume = rampe(PLUME, N)
    for k2, (x, y) in enumerate(((13, YT + 2), (13, YT + 1), (14, YT), (14, YT - 1))):
        t.mettre(x, y, ton(plume, 0.5 + 0.14 * k2))

    t.contour()
    return t.im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


def main():
    im = casier()
    im.save(os.path.join(ASSETS, 'meuble_gestionnaire_coffres.png'))
    print('meuble_gestionnaire_coffres.png', im.size, couleurs(im), 'couleurs')
    if '--apercu' in sys.argv:
        k, marge = 8, 8
        ap = Image.new('RGBA', (im.width * k + 2 * marge, im.height * k + 2 * marge), (98, 132, 74, 255))
        ap.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (marge, marge))
        os.makedirs(os.path.join(ROOT, 'apercus-ile'), exist_ok=True)
        ap.save(os.path.join(ROOT, 'apercus-ile', 'gestionnaire_coffres.png'))


if __name__ == '__main__':
    main()
