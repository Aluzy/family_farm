#!/usr/bin/env python3
"""La boîte de jeux (docs/jeu.md, les mini-jeux) : un coffret de noyer posé au sol, son couvercle levé, doublé de feutre
vert, et dedans, vus d'en haut : le paquet des cartes du Mémo du village (leur dos à la fleur de lune), une poignée de
pièces de puzzle de couleur et un dé d'ivoire. Un appui sur elle ouvre la boîte de jeux (js/ui/minijeux.js). Vue de
haut à 45° comme les autres meubles (CLAUDE.md, la règle de dessin) :

  meuble_boite_jeux.png   de face (16 × 20)

La projection (scripts/carte/blocs.py) : la caisse a 14 px de large, 7 px de haut (6 rangées de face) et 10 px de fond
(6 rangées de dessus) : son rebord avant (le dessus de la paroi avant, éclairé), l'intérieur (le fond de feutre, plus
clair vers l'avant, la paroi gauche éclairée, la droite dans l'ombre, la paroi du fond vue de face) et le rebord du fond.
Le couvercle, levé et penché vers l'arrière, montre sa face intérieure (le feutre, ses charnières de laiton) au-dessus
de la caisse ; son chant, en haut, est le plus clair. La face avant : des planches de noyer, chacune sa nuance, le
fermoir de laiton au milieu. Le bas de l'image est le pied du coffret ; pas d'ombre portée (un bloc de la ferme).

  python3 scripts/batiments/boite_jeux.py            écrit l'image dans assets/
  python3 scripts/batiments/boite_jeux.py --apercu   et apercus-ile/boite_jeux.png (×8)
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'carte'))
sys.path.insert(0, os.path.dirname(__file__))
from nuances import bruit, rampe, ton  # noqa: E402
from projets import Toile, glisse, NOYER, LAITON, IVOIRE, ROUGE, BLEU, VERT, JAUNE, EBENE  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
N = 120

# le feutre : de l'ombre froide (bleu nuit) au vert tendre et chaud
FEUTRE = [(10, 22, 30), (20, 48, 44), (34, 82, 56), (58, 120, 70), (96, 158, 88), (150, 196, 120)]
# le dos des cartes : un carton crème, sa fleur de lune mauve
CARTE = [(96, 80, 100), (164, 146, 150), (214, 200, 190), (240, 230, 214), (252, 248, 236)]
MAUVE = [(48, 26, 64), (92, 52, 112), (146, 96, 168), (198, 156, 214)]


def noyer(k):
    """La rampe de la pièce de bois k : le même noyer, un peu plus chaud ou plus froid, plus clair ou plus sombre."""
    d = round(bruit(k, 3, 31) * 12)
    return glisse([tuple(max(0, min(255, c + d)) for c in col) for col in NOYER], bruit(k, 7, 37) * 9)


def boite():
    W, H = 16, 20
    t = Toile(W, H)
    X0, X1 = 1, 14
    larg = X1 - X0
    YC = 0            # le chant du couvercle levé (le plus clair)
    YL = 1            # la face intérieure du couvercle (1 → 6)
    YB = 7            # le rebord du fond de la caisse
    YI = 8            # l'intérieur, vu d'en haut (8 → 11)
    YA = 12           # le rebord avant (le dessus de la paroi avant : 2 rangées, 12 et 13)
    YF = 14           # la face avant (14 → 18)
    YP = 19           # le pied

    feutre = rampe(FEUTRE, N)
    laiton = rampe(LAITON, N)
    ivoire = rampe(IVOIRE, N)
    carte = rampe(CARTE, N)
    mauve = rampe(MAUVE, N)
    ebene = rampe(EBENE, N)

    # ---- le couvercle levé : son chant, puis sa face intérieure de feutre dans son cadre de noyer
    chant = noyer(1)
    for x in range(X0, X1 + 1):
        u = (x - X0) / larg
        t.mettre(x, YC, ton(chant, 0.86 - 0.26 * u + 0.03 * bruit(x, YC, 1)))
    cadre = noyer(2)
    for y in range(YL, YB):
        f = (y - YL) / (YB - 1 - YL)
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            if x in (X0, X1) or y == YL:
                v = (0.7 if x == X0 else 0.34 if x == X1 else 0.6 - 0.2 * u) - 0.08 * f + 0.03 * bruit(x, y, 2)
                t.mettre(x, y, ton(cadre, v))
            else:
                # (le feutre : plus clair en haut à gauche, sombre en bas, où la caisse lui fait de l'ombre)
                v = 0.62 - 0.22 * u - 0.24 * f + 0.05 * bruit(x, y, 3) + (0.03 if (x * 5 + y * 3) % 7 == 0 else 0)
                t.mettre(x, y, ton(feutre, v))
    # les charnières de laiton, au bas du couvercle
    for hx in (X0 + 2, X1 - 3):
        t.mettre(hx, YB - 1, ton(laiton, 0.9 if hx < 8 else 0.7))
        t.mettre(hx + 1, YB - 1, ton(laiton, 0.56 if hx < 8 else 0.42))
    # une carte glissée dans le ruban du couvercle (une règle du Mémo, écrite à l'encre)
    for y in range(YL + 1, YL + 4):
        for x in range(X0 + 3, X0 + 7):
            v = 0.86 - 0.05 * (x - X0 - 3) - 0.04 * (y - YL - 1) + 0.02 * bruit(x, y, 4)
            t.mettre(x, y, ton(carte, v))
    for x in (X0 + 4, X0 + 5):
        t.mettre(x, YL + 2, ton(carte, 0.42 + 0.06 * bruit(x, 9, 5)))
    rouge = rampe(ROUGE, N)
    for x in range(X0 + 2, X1 - 1):            # le ruban qui tient la carte
        t.mettre(x, YL + 3, ton(rouge, 0.66 - 0.3 * (x - X0) / larg))

    # ---- la caisse : le rebord du fond (le dessus de la paroi du fond)
    for x in range(X0, X1 + 1):
        u = (x - X0) / larg
        t.mettre(x, YB, ton(noyer(3), 0.78 - 0.26 * u + 0.03 * bruit(x, YB, 6)))
    # ---- l'intérieur : le fond de feutre (plus clair vers l'avant), la paroi gauche éclairée, la droite dans l'ombre
    for y in range(YI, YA):
        f = (y - YI) / (YA - 1 - YI)
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            if x == X0:
                t.mettre(x, y, ton(noyer(4), 0.72 - 0.06 * f))
            elif x == X1:
                t.mettre(x, y, ton(noyer(4), 0.24 + 0.04 * f))
            else:
                v = 0.3 + 0.22 * f - 0.12 * u + 0.04 * bruit(x, y, 7)
                if y == YI:
                    v -= 0.14                           # l'ombre de la paroi du fond
                if x == X0 + 1:
                    v -= 0.06                           # l'angle, près de la paroi gauche
                if x == X1 - 1:
                    v -= 0.1
                t.mettre(x, y, ton(feutre, v))
    # le paquet des cartes du Mémo, à gauche : leurs tranches empilées, le dos du dessus à la fleur de lune
    for y in range(YI, YA):
        for x in range(X0 + 2, X0 + 6):
            if y == YA - 1:                             # les tranches du paquet, vues de face
                v = 0.5 + 0.12 * ((x + y) % 2) - 0.06 * (x - X0 - 2)
                t.mettre(x, y, ton(carte, v))
            else:
                v = 0.82 - 0.05 * (x - X0 - 2) + 0.04 * (y - YI) + 0.02 * bruit(x, y, 8)
                t.mettre(x, y, ton(carte, v))
    t.mettre(X0 + 3, YI + 1, ton(mauve, 0.78))           # la fleur de lune, au dos
    t.mettre(X0 + 4, YI + 1, ton(mauve, 0.56))
    t.mettre(X0 + 3, YI + 2, ton(mauve, 0.5))
    t.mettre(X0 + 4, YI + 2, ton(mauve, 0.34))
    for y in range(YI, YA):                              # l'ombre du paquet sur le feutre, à droite
        t.assombrir(X0 + 6, y, 0.8)
    # les pièces de puzzle, à droite : chacune sa couleur, éclairée en haut à gauche, son ombre en bas à droite
    pieces = ((X0 + 8, YI + 1, BLEU), (X0 + 10, YI, JAUNE), (X0 + 9, YI + 3, ROUGE), (X0 + 11, YI + 2, VERT))
    for k, (px, py, couleur) in enumerate(pieces):
        r = glisse(couleur, bruit(k, 2, 41) * 10)
        t.mettre(px, py, ton(r, 0.86))
        t.mettre(px + 1, py, ton(r, 0.62))
        t.mettre(px, py + 1, ton(r, 0.58))
        t.mettre(px + 1, py + 1, ton(r, 0.4))
        t.assombrir(px + 2, py + 1, 0.82)
        t.assombrir(px + 1, py + 2, 0.82)
    # le dé d'ivoire, entre les deux : son dessus clair, sa face avant, ses points d'ébène
    dx, dy = X0 + 7, YI + 2
    t.mettre(dx, dy, ton(ivoire, 0.96))
    t.mettre(dx, dy + 1, ton(ivoire, 0.6))
    t.mettre(dx - 1, dy + 1, ton(ivoire, 0.72))
    t.mettre(dx - 1, dy, ton(ivoire, 0.84))
    t.mettre(dx, dy + 1, ton(ebene, 0.6))
    t.assombrir(dx + 1, dy + 1, 0.8)

    # ---- le rebord avant (le dessus de la paroi avant) : éclairé, son arête plus claire
    for y in (YA, YA + 1):
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            v = (0.92 if y == YA else 0.74) - 0.28 * u + 0.03 * bruit(x, y, 9)
            t.mettre(x, y, ton(noyer(5), v))

    # ---- la face avant : trois planches de noyer, chacune sa nuance ; le fermoir de laiton au milieu
    for y in range(YF, YP):
        k = 6 + (y - YF) // 2                            # (une planche toutes les deux rangées et demie)
        r = noyer(k)
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            v = 0.5 - 0.26 * u + 0.04 * bruit(x, y, 10) + (0.04 if (x + 3 * y) % 6 == 0 else 0)
            if x == X0:
                v += 0.12                                # l'arête gauche, éclairée
            if x == X1:
                v -= 0.1
            if (y - YF) % 2 == 1 and y < YP - 1:
                v -= 0.05                                # le joint entre deux planches
            if y == YF:
                v -= 0.12                                # l'ombre sous le rebord qui avance
            t.mettre(x, y, ton(r, v))
    mx = (X0 + X1) // 2
    for x, y, v in ((mx, YF, 0.92), (mx + 1, YF, 0.66), (mx, YF + 1, 0.74), (mx + 1, YF + 1, 0.46),
                    (mx, YF + 2, 0.5), (mx + 1, YF + 2, 0.32)):
        t.mettre(x, y, ton(laiton, v))
    t.mettre(mx, YF + 2, ton(ebene, 0.4))                # l'entrée de la clé
    t.assombrir(mx + 2, YF + 1, 0.8)                     # l'ombre du fermoir
    t.assombrir(mx + 2, YF + 2, 0.84)
    # les coins de laiton, en bas
    t.mettre(X0, YP - 1, ton(laiton, 0.82))
    t.mettre(X1, YP - 1, ton(laiton, 0.4))
    # ---- le pied : le socle, plus sombre (l'occlusion au sol)
    for x in range(X0, X1 + 1):
        u = (x - X0) / larg
        t.mettre(x, YP, ton(noyer(9), 0.26 - 0.12 * u + 0.03 * bruit(x, YP, 11)))

    t.contour()
    return t.im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


def main():
    im = boite()
    im.save(os.path.join(ASSETS, 'meuble_boite_jeux.png'))
    print('meuble_boite_jeux.png', im.size, couleurs(im), 'couleurs')
    if '--apercu' in sys.argv:
        k, marge = 8, 8
        ap = Image.new('RGBA', (im.width * k + 2 * marge, im.height * k + 2 * marge), (98, 132, 74, 255))
        ap.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (marge, marge))
        os.makedirs(os.path.join(ROOT, 'apercus-ile'), exist_ok=True)
        ap.save(os.path.join(ROOT, 'apercus-ile', 'boite_jeux.png'))


if __name__ == '__main__':
    main()
