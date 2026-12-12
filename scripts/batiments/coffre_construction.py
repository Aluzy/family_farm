#!/usr/bin/env python3
"""Le coffre de construction (docs/jeu.md § 7) : une caisse de chantier en pin, ouverte, cerclée de fer aux coins, une
bande peinte en jaune et brun sur la face (le chantier), et dedans, vu d'en haut, ce qu'on y range : des briques, des
planches, un marteau posé dessus. Vue de haut à 45° comme les autres meubles (CLAUDE.md, la règle de dessin) ; il
tourne :

  meuble_coffre_construction.png       de face (16 × 24)
  meuble_coffre_construction_dos.png   de dos (16 × 24) : la face arrière, sans la bande, une poignée de corde
  meuble_coffre_construction_cote.png  de profil (16 × 25) : la caisse en long, sa poignée de corde

La projection (scripts/carte/blocs.py) : la caisse a 14 px de large, 10 px de haut (9 rangées de face, 14/16) et 12 px
de fond (8 rangées de dessus, 10/16) ; de profil, 12 px de large et 14 de fond (9 rangées de dessus). Le dessus : le
chant des quatre parois (le plus clair), l'intérieur (la paroi du fond, la gauche éclairée, la droite dans l'ombre),
le contenu, chaque pièce avec son dessus et sa face. Le bas de l'image est le pied de la caisse (deux patins) ; pas
d'ombre portée (un bloc de la ferme : la scène peint celle du soleil).

  python3 scripts/batiments/coffre_construction.py            écrit les trois images dans assets/
  python3 scripts/batiments/coffre_construction.py --apercu   et apercus-ile/coffre_construction.png (×8), les couleurs
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'carte'))
sys.path.insert(0, os.path.dirname(__file__))
from nuances import bruit, rampe, ton  # noqa: E402
from projets import Toile, glisse, JAUNE, NOYER  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
N = 120

# le pin de la caisse : de l'ombre froide (un brun violacé) à la lumière chaude (un blond de miel)
PIN = [(42, 28, 40), (92, 60, 52), (146, 102, 66), (194, 148, 92), (228, 190, 128), (250, 228, 172)]
# le fer des coins, les briques, le plancher de la caisse (de la sciure, plus pâle)
FER = [(16, 20, 38), (40, 46, 68), (76, 84, 106), (122, 130, 148), (174, 180, 192), (230, 232, 236)]
BRIQUE = [(56, 16, 30), (112, 36, 36), (166, 64, 46), (206, 102, 66), (236, 150, 104), (250, 196, 150)]
SCIURE = [(70, 50, 50), (138, 106, 80), (196, 160, 112), (230, 204, 150), (248, 232, 190)]
BRUN = [(20, 12, 22), (46, 28, 30), (78, 48, 38), (110, 70, 48)]


def pin(k):
    """La rampe de la planche k : le même pin, un peu plus chaud ou plus froid, plus clair ou plus sombre."""
    d = round(bruit(k, 3, 11) * 9)
    return glisse([tuple(max(0, min(255, c + d)) for c in col) for col in PIN], bruit(k, 7, 13) * 7)


def caisse(vue):
    """La caisse vue de face ('face'), de dos ('dos') ou de profil ('cote')."""
    profil = vue == 'cote'
    X0, X1 = (2, 13) if profil else (1, 14)
    YH = 5 if profil else 6                      # la première rangée du dessus (le chant de la paroi du fond)
    YF = 14                                      # la première rangée de la face
    YP = 22                                      # la dernière rangée de la face
    H = YP + 2 + (1 if profil else 0)
    t = Toile(16, H)
    largeur = X1 - X0

    # ---- la face : trois planches couchées, chacune sa rampe, biseautées, plus sombres vers la droite
    for k in range(3):
        r = pin(10 + k + (5 if vue == 'dos' else 0) + (9 if profil else 0))
        y0 = YF + 3 * k
        for y in range(y0, y0 + 3):
            for x in range(X0, X1 + 1):
                u = (x - X0) / largeur
                v = 0.5 - 0.2 * u - 0.04 * k
                if y == y0:
                    v += 0.1                     # le bord haut de la planche, éclairé
                if y == y0 + 2:
                    v -= 0.1                     # le bord bas, dans l'ombre
                v += 0.035 * bruit(x // 2, y, k) + (0.03 if (x + 3 * k) % 5 == 0 else 0)   # le fil du pin
                t.mettre(x, y, ton(r, v))
    # l'occlusion au pied de la face
    for x in range(X0, X1 + 1):
        t.assombrir(x, YP, 0.86)

    # ---- la bande du chantier (de face) : des rayures jaunes et brunes sur la planche du milieu
    if vue == 'face':
        jaune, brun = rampe(JAUNE, N), rampe(BRUN, N)
        for y in range(YF + 3, YF + 6):
            for x in range(4, 12):
                u = (x - 4) / 7
                v = 0.62 - 0.22 * u + (0.08 if y == YF + 3 else -0.08 if y == YF + 5 else 0) + 0.03 * bruit(x, y, 4)
                t.mettre(x, y, ton(jaune if (x + y) // 2 % 2 else brun, v if (x + y) // 2 % 2 else v + 0.25))

    # ---- une poignée de corde (de dos, de profil) : un anneau sur la planche du milieu
    if vue != 'face':
        corde = glisse([(40, 30, 26), (96, 76, 54), (156, 128, 88), (206, 180, 128), (238, 222, 176)], 0)
        cx = 7 if profil else 7
        for (x, y, v) in ((cx, YF + 3, 0.75), (cx + 1, YF + 3, 0.62), (cx - 1, YF + 4, 0.66), (cx + 2, YF + 4, 0.4),
                          (cx, YF + 5, 0.5), (cx + 1, YF + 5, 0.36)):
            t.mettre(x, y, ton(corde, v + 0.04 * bruit(x, y, 8)))
        t.assombrir(cx, YF + 4, 0.7)             # le creux de l'anneau, sur la planche
        t.assombrir(cx + 1, YF + 4, 0.62)

    # ---- les cornières de fer, aux deux bords de la face, et leurs rivets
    fer = rampe(FER, N)
    for y in range(YF, YP + 1):
        for x, v in ((X0, 0.62), (X0 + 1, 0.5), (X1 - 1, 0.34), (X1, 0.26)):
            t.mettre(x, y, ton(fer, v - 0.15 * (y - YF) / (YP - YF) + 0.03 * bruit(x, y, 2)))
    for y in (YF + 1, YP - 1):
        t.mettre(X0 + 1, y, ton(fer, 0.95))
        t.mettre(X1 - 1, y, ton(fer, 0.7))

    # ---- les deux patins (le pied)
    for x in list(range(X0, X0 + 4)) + list(range(X1 - 3, X1 + 1)):
        for y in range(YP + 1, H):
            t.mettre(x, y, ton(rampe(NOYER, N), 0.32 - 0.1 * (x - X0) / largeur - 0.08 * (y - YP - 1) + 0.03 * bruit(x, y, 9)))

    # ---- le dessus : le chant des parois (le plus clair : on le voit d'en haut)
    chant = pin(3 + (4 if vue == 'dos' else 0))
    YA = YF - 2                                   # le chant de la paroi avant : deux rangées, au-dessus de la face
    for x in range(X0, X1 + 1):
        u = (x - X0) / largeur
        t.mettre(x, YH, ton(chant, 0.74 - 0.18 * u + 0.03 * bruit(x, YH, 1)))          # la paroi du fond
        t.mettre(x, YA, ton(chant, 0.92 - 0.2 * u + 0.03 * bruit(x, YA, 1)))           # la paroi avant
        t.mettre(x, YA + 1, ton(chant, 0.8 - 0.2 * u + 0.03 * bruit(x, YA + 1, 1)))
    for y in range(YH, YA):
        f = (y - YH) / max(1, YA - YH)
        t.mettre(X0, y, ton(chant, 0.86 + 0.06 * f + 0.03 * bruit(X0, y, 2)))           # la paroi gauche
        t.mettre(X1, y, ton(chant, 0.6 + 0.06 * f + 0.03 * bruit(X1, y, 2)))            # la paroi droite
    # les coins de fer, sur le chant
    for x, y, v in ((X0, YH, 0.9), (X1, YH, 0.62), (X0, YA, 0.98), (X1, YA, 0.66), (X0, YA + 1, 0.8), (X1, YA + 1, 0.5)):
        t.mettre(x, y, ton(fer, v))

    # ---- l'intérieur : la paroi du fond (une rangée), les parois de côté, le plancher (de la sciure)
    sciure = rampe(SCIURE, N)
    I0, I1 = X0 + 1, X1 - 1
    for x in range(I0, I1 + 1):
        t.mettre(x, YH + 1, ton(pin(21), 0.34 - 0.1 * (x - I0) / (I1 - I0) + 0.03 * bruit(x, 1, 3)))
    for y in range(YH + 2, YA):
        f = (y - YH - 2) / max(1, YA - YH - 3)
        t.mettre(I0, y, ton(pin(22), 0.66 + 0.06 * f + 0.03 * bruit(I0, y, 4)))        # la paroi gauche, éclairée
        t.mettre(I1, y, ton(pin(23), 0.2 + 0.06 * f + 0.03 * bruit(I1, y, 4)))         # la paroi droite, dans l'ombre
        for x in range(I0 + 1, I1):
            u = (x - I0) / (I1 - I0)
            v = 0.42 + 0.3 * f - 0.16 * u + 0.05 * bruit(x, y, 6)
            if y == YH + 2:
                v -= 0.14                         # sous la paroi du fond
            t.mettre(x, y, ton(sciure, v))

    # ---- le contenu : des briques (dessus, face), des planches, un marteau
    brique = [glisse(BRIQUE, d) for d in (0, 9, -7, 4)]

    def piece(x0, x1, y0, r, haut=0.78, face=0.42, s=0):
        """Une pièce posée : son dessus (une rangée, plus claire à gauche) et sa face (la rangée d'en dessous)."""
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0)
            t.mettre(x, y0, ton(r, haut - 0.16 * u + (0.08 if x == x0 else 0) + 0.03 * bruit(x, y0, s)))
            t.mettre(x, y0 + 1, ton(r, face - 0.14 * u + 0.03 * bruit(x, y0 + 1, s)))

    # (de dos, le contenu est retourné : les briques à droite, les planches à gauche ; de profil, en long)
    gauche = vue != 'dos'
    bx = (I0 + 1, I0 + 3) if gauche else (I1 - 3, I1 - 1)
    px = (I0 + 5, I1 - 1) if gauche else (I0 + 1, I1 - 5)
    if profil:
        bx, px = (I0 + 1, I0 + 2), (I0 + 4, I1 - 1)
    piece(bx[0], bx[1], YH + 2, brique[0], s=1)                  # la brique du fond
    piece(bx[0], bx[1] + 1, YH + 4, brique[1], s=2)              # la brique de devant
    piece(px[0], px[1], YH + 2, pin(31), haut=0.9, face=0.5, s=3)   # la planche du fond
    piece(px[0] + 1, px[1], YH + 4, pin(32), haut=0.86, face=0.46, s=4)   # la planche de devant
    if not profil:
        piece(bx[0] + 1, bx[1], YH + 3 if gauche else YH + 3, brique[2], haut=0.72, face=0.38, s=5)   # une brique posée dessus
    # le marteau, posé sur la planche du fond : la tête de fer, le manche de noyer
    hx = px[0] + (1 if gauche else 2)
    t.mettre(hx, YH + 2, ton(fer, 0.92))
    t.mettre(hx, YH + 3, ton(fer, 0.46))
    noyer = rampe(NOYER, N)
    for k, x in enumerate(range(hx + 1, hx + 4)):
        t.mettre(x, YH + 2, ton(noyer, 0.78 - 0.1 * k))
    # l'occlusion : sous les pièces, contre la paroi avant
    for x in range(I0 + 1, I1):
        t.assombrir(x, YA - 1, 0.9)

    t.contour()
    return t.im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


def main():
    images = {
        'meuble_coffre_construction.png': caisse('face'),
        'meuble_coffre_construction_dos.png': caisse('dos'),
        'meuble_coffre_construction_cote.png': caisse('cote'),
    }
    for nom, im in images.items():
        im.save(os.path.join(ASSETS, nom))
        print(nom, im.size, couleurs(im), 'couleurs')
    if '--apercu' in sys.argv:
        k, marge = 8, 8
        W = sum(im.width * k + marge for im in images.values()) + marge
        H = max(im.height for im in images.values()) * k + 2 * marge
        ap = Image.new('RGBA', (W, H), (98, 132, 74, 255))
        x = marge
        for im in images.values():
            ap.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (x, marge))
            x += im.width * k + marge
        os.makedirs(os.path.join(ROOT, 'apercus-ile'), exist_ok=True)
        ap.save(os.path.join(ROOT, 'apercus-ile', 'coffre_construction.png'))


if __name__ == '__main__':
    main()
