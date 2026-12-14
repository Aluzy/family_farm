#!/usr/bin/env python3
"""Le pupitre du chef (docs/jeu.md, la salle du restaurant) : un petit pupitre de chêne au plateau incliné, posé dans la
salle du restaurant. Dessus, ouvert, le registre des coffres (où le chef lit ce que chaque coffre garde) ; derrière, sur
la tablette, la sonnette de service en laiton ; devant, pendu à son crochet, l'anneau des clés des coffres. Tant qu'il
est là, le villageois qui cuisine pour le village prend ses ingrédients dans tous les coffres, sans limite de distance.
Vue de haut à 45° comme les autres meubles (CLAUDE.md, la règle de dessin) :

  meuble_pupitre_chef.png   de face (16 × 24)

La projection (scripts/carte/blocs.py) : le caisson a 12 px de large et 12 px de haut devant (11 rangées de face) ; le
plateau monte vers le fond, il se voit donc plus long qu'un dessus plat (8 rangées), avec à l'arrière une tablette plate
(2 rangées) où pose la sonnette. Le plateau est le plus clair (son rebord avant éclairé, qui retient le registre), la
face a un panneau en retrait (l'ombre sous la traverse), son entrée de serrure et l'anneau des clés. Le bas de l'image
est le pied du pupitre (une plinthe) ; pas d'ombre portée (un bloc de la ferme).

  python3 scripts/batiments/pupitre_chef.py            écrit l'image dans assets/
  python3 scripts/batiments/pupitre_chef.py --apercu   et apercus-ile/pupitre_chef.png (×8)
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
# le fer de l'anneau des clés : de l'ombre bleutée au reflet chaud
FER = [(22, 24, 36), (56, 60, 74), (100, 104, 116), (156, 158, 164), (214, 210, 202)]


def chene(k):
    """La rampe de la pièce de bois k : le même chêne, un peu plus chaud ou plus froid, plus clair ou plus sombre."""
    d = round(bruit(k, 3, 23) * 10)
    return glisse([tuple(max(0, min(255, c + d)) for c in col) for col in CHENE], bruit(k, 5, 29) * 8)


def pupitre():
    W, H = 16, 24
    t = Toile(W, H)
    X0, X1 = 2, 13
    larg = X1 - X0
    YS = 3            # la tablette arrière (2 rangées : 3, 4)
    YT = 5            # le plateau incliné (5 → 11)
    YR = 12           # le rebord avant du plateau
    YF = 13           # la première rangée de la face
    YP = 22           # la dernière rangée de la face (23 : la plinthe)

    laiton = rampe(LAITON, N)
    ebene = rampe(EBENE, N)
    papier = rampe(PAPIER, N)
    cuir = rampe(CUIR, N)
    fer = rampe(FER, N)
    noyer = rampe(NOYER, N)

    # ---- la face : le caisson (montants, traverses), puis le panneau en retrait
    cadre = chene(1)
    for y in range(YF, YP + 1):
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            v = 0.5 - 0.24 * u + 0.03 * bruit(x, y, 2) + (0.03 if (x + 2 * y) % 7 == 0 else 0)
            if x == X0:
                v += 0.06
            t.mettre(x, y, ton(cadre, v))
    t.pave(X0 + 2, YF + 2, X1 - 2, YP - 1, chene(7), 0.48, pente=0.24, biseau=0.12, s=3)
    for x in range(X0 + 2, X1 - 1):                # l'ombre sous la traverse : le panneau est en retrait
        t.assombrir(x, YF + 2, 0.78)
    for y in range(YF + 2, YP):                    # et le long du montant droit
        t.assombrir(X1 - 2, y, 0.88)
    # l'entrée de serrure (laiton) et, pendu à son crochet, l'anneau des clés
    mx = (X0 + X1) // 2
    t.mettre(mx, YF + 4, ton(laiton, 0.84))
    t.mettre(mx + 1, YF + 4, ton(laiton, 0.46))
    t.mettre(mx, YF + 5, ton(ebene, 0.3))
    anneau = ((mx - 2, YF + 6), (mx - 3, YF + 7), (mx - 3, YF + 8), (mx - 2, YF + 9), (mx - 1, YF + 9),
              (mx, YF + 8), (mx, YF + 7), (mx - 1, YF + 6))
    for k, (x, y) in enumerate(anneau):            # éclairé en haut à gauche, sombre en bas à droite
        v = 0.86 - 0.08 * k if k < 5 else 0.42 + 0.1 * (k - 5)
        t.mettre(x, y, ton(fer, v))
    t.mettre(mx - 1, YF + 5, ton(fer, 0.7))        # le crochet
    for x, y, v in ((mx + 1, YF + 8, 0.9), (mx + 1, YF + 9, 0.7), (mx + 2, YF + 9, 0.5), (mx + 1, YF + 10, 0.6),
                    (mx - 2, YF + 10, 0.78), (mx - 2, YF + 11, 0.62), (mx - 3, YF + 11, 0.44)):
        t.mettre(x, y, ton(laiton, v))             # deux clés de laiton qui pendent
    t.assombrir(mx + 2, YF + 10, 0.8)              # leur ombre sur le panneau
    t.assombrir(mx - 1, YF + 11, 0.8)
    # l'occlusion au pied, et la plinthe
    for x in range(X0, X1 + 1):
        t.assombrir(x, YP, 0.82)
        u = (x - X0) / larg
        t.mettre(x, YP + 1, ton(noyer, 0.34 - 0.14 * u + 0.03 * bruit(x, YP + 1, 9)))

    # ---- le rebord avant du plateau (qui retient le registre) : éclairé dessus, son chant dans l'ombre dessous
    for x in range(X0 - 1, X1 + 2):
        u = (x - X0 + 1) / (larg + 2)
        t.mettre(x, YR, ton(chene(2), 0.9 - 0.22 * u + 0.03 * bruit(x, YR, 3)))
        if X0 <= x <= X1:
            t.mettre(x, YF, ton(chene(2), 0.36 - 0.14 * u + 0.03 * bruit(x, YF, 3)))

    # ---- le plateau incliné : clair, plus sombre vers le fond (il monte) et vers la droite ; ses joues de côté
    plateau = chene(3)
    for y in range(YT, YR):
        f = (y - YT) / (YR - 1 - YT)
        for x in range(X0, X1 + 1):
            u = (x - X0) / larg
            v = 0.62 + 0.2 * f - 0.2 * u + 0.03 * bruit(x, y, 5) + (0.03 if (x * 3 + y) % 5 == 0 else 0)
            if x == X0:
                v = 0.86 - 0.04 * (1 - f)          # la joue gauche, éclairée
            if x == X1:
                v = 0.3 + 0.06 * f                 # la joue droite, dans l'ombre
            t.mettre(x, y, ton(plateau, v))

    # ---- la tablette arrière, plate : son dessus et son chant
    tab = chene(4)
    for x in range(X0, X1 + 1):
        u = (x - X0) / larg
        t.mettre(x, YS, ton(tab, 0.8 - 0.2 * u + 0.03 * bruit(x, YS, 6)))
        t.mettre(x, YS + 1, ton(tab, 0.4 - 0.16 * u + 0.03 * bruit(x, YS + 1, 6)))

    # ---- le registre ouvert sur le plateau : la couverture, deux pages, leurs lignes, le signet
    B0, B1, BY0, BY1 = 3, 11, YT + 1, YR - 1
    for y in range(BY0, BY1 + 1):              # la couverture qui dépasse des pages, de chaque côté
        t.mettre(B0, y, ton(cuir, 0.7 - 0.04 * (y - BY0)))
        t.mettre(B1, y, ton(cuir, 0.34 - 0.03 * (y - BY0)))
    for x in range(B0, B1 + 1):                # la tête de la couverture, au fond
        t.mettre(x, BY0, ton(cuir, 0.56 - 0.2 * (x - B0) / (B1 - B0)))
    for y in range(BY0 + 1, BY1 + 1):          # les pages : la gauche éclairée, la droite un peu plus sombre
        f = (y - BY0) / (BY1 - BY0)
        for x in range(B0 + 1, B1):
            v = (0.88 if x < 7 else 0.72) + 0.05 * f - 0.04 * abs(x - 7) / 3 + 0.02 * bruit(x, y, 7)
            if x in (6, 7):
                v -= 0.16                      # le creux du pli, au milieu
            t.mettre(x, y, ton(papier, v))
    for y in (BY0 + 2, BY0 + 4):               # les lignes du registre (un coffre par ligne), à l'encre pâle
        for x in list(range(B0 + 2, 6)) + list(range(8, B1 - 1)):
            if (x * 2 + y) % 3:
                t.mettre(x, y, ton(papier, 0.36 + 0.08 * bruit(x, y, 8) - (0.06 if x >= 8 else 0)))
    t.mettre(4, BY0 + 3, ton(rampe(ROUGE, N), 0.62))   # une ligne cochée à l'encre rouge
    t.mettre(9, BY1, ton(rampe(ROUGE, N), 0.56))       # le signet, qui pend sur le rebord
    t.mettre(9, YR, ton(rampe(ROUGE, N), 0.4))
    for y in range(BY0 + 1, BY1 + 1):          # l'ombre du registre sur le plateau, à droite
        t.assombrir(B1 + 1, y, 0.84)

    # ---- la sonnette de service sur la tablette, à droite : son socle, sa cloche, son bouton
    sx = 11
    for x, y, v in ((sx - 1, YS, 0.36), (sx, YS, 0.3), (sx + 1, YS, 0.22),             # le socle (ébène)
                    (sx - 1, YS - 1, 0.66), (sx, YS - 1, 0.92), (sx + 1, YS - 1, 0.46),  # la cloche
                    (sx - 1, YS - 2, 0.82), (sx, YS - 2, 0.98), (sx + 1, YS - 2, 0.6)):
        t.mettre(x, y, ton(ebene if y == YS else laiton, v))
    t.mettre(sx, YS - 3, ton(laiton, 0.74))                 # le bouton
    t.assombrir(sx + 2, YS, 0.78)                           # son ombre sur la tablette
    # ---- et à gauche, un petit pot de crayons (la toque du chef, en vrai, reste en cuisine)
    t.mettre(4, YS, ton(ebene, 0.5))
    t.mettre(4, YS - 1, ton(ebene, 0.7))
    t.mettre(5, YS - 1, ton(ebene, 0.42))
    t.mettre(4, YS - 2, ton(rampe(ROUGE, N), 0.7))
    t.mettre(5, YS - 2, ton(laiton, 0.6))
    t.assombrir(6, YS, 0.82)

    t.contour()
    return t.im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


def main():
    im = pupitre()
    im.save(os.path.join(ASSETS, 'meuble_pupitre_chef.png'))
    print('meuble_pupitre_chef.png', im.size, couleurs(im), 'couleurs')
    if '--apercu' in sys.argv:
        k, marge = 8, 8
        ap = Image.new('RGBA', (im.width * k + 2 * marge, im.height * k + 2 * marge), (98, 132, 74, 255))
        ap.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (marge, marge))
        os.makedirs(os.path.join(ROOT, 'apercus-ile'), exist_ok=True)
        ap.save(os.path.join(ROOT, 'apercus-ile', 'pupitre_chef.png'))


if __name__ == '__main__':
    main()
