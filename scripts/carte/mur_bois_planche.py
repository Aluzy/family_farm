# La planche du mur en bois rehaussé, vu de haut à 45° : ses éléments séparés, l'angle gauche,
# le milieu, l'angle droit, et le milieu percé d'une porte (pour vérifier la hauteur au-dessus).
#
#   python3 scripts/carte/mur_bois_planche.py    écrit scripts/carte/planches/mur_bois.png (les
#                                                 éléments à 1 ×, côte à côte, séparés de 4 px)
#                                                 et mur_bois_apercu.png (agrandi, puis un pan de
#                                                 mur monté sur l'herbe)
#
# Chaque élément fait 16 × 46 : le mur haut du jeu (16 × 40, scripts/carte/blocs.py mur_bois)
# rehaussé de 6 px, pour qu'il reste au moins 8 px de mur entre le dessus du mur et le linteau
# d'une porte (22 px de porte, comme porte_haute). Rangées :
#   0          le contour ;
#   1 à 8      le dessus : deux planches de couronnement dans le sens du mur, au soleil ;
#   9          l'arête avant du couronnement, la plus claire ;
#   10         son ombre sur la face ;
#   11 à 13    la lisse (une pièce de bois couchée) ;
#   14 à 41    sept planches à clin de 4 px (le chant éclairé, le corps, l'ombre sous la suivante) ;
#   42 à 44    la sablière, sombre au pied ;
#   45         le contour du pied.
# Les angles ont un poteau de 3 px (éclairé à gauche, dans l'ombre à droite) ; le milieu se
# raccorde à lui-même et aux angles (motif de 16 px de période). Lumière en haut à gauche ; les
# ombres tirent vers le froid, les lumières vers le chaud ; chaque planche a sa nuance.
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from nuances import bruit  # noqa: E402

W, H = 16, 46
BAS = H - 1
OUT = (36, 28, 26)

# les couleurs clés du bois, de l'ombre froide à la lumière chaude
CLES = [(34, 30, 38), (62, 48, 50), (98, 70, 58), (136, 98, 68), (172, 128, 84),
        (204, 160, 106), (230, 194, 138), (248, 224, 176)]


def rampe(cles, n=160):
    out = []
    for i in range(n):
        f = i / (n - 1) * (len(cles) - 1)
        k = min(int(f), len(cles) - 2)
        r = f - k
        out.append(tuple(cles[k][j] * (1 - r) + cles[k + 1][j] * r for j in range(3)))
    return out


BOIS = rampe(CLES)


def teinte(t, d=0.0, chaud=0.0):
    """Le ton t (0 sombre … 1 clair) du bois, décalé de d, et une teinte qui glisse : chaud > 0
    vers le roux, < 0 vers le gris."""
    t = max(0.0, min(1.0, t + d))
    r, g, b = BOIS[round(t * (len(BOIS) - 1))]
    s = chaud * 14
    return (round(max(0, min(255, r + s))), round(max(0, min(255, g + s * 0.2))), round(max(0, min(255, b - s * 0.7))))


def planche(cle):
    """La nuance d'une planche : un décalage de ton et de teinte, tiré de sa clé (fixe)."""
    return 0.07 * bruit(*cle, 3), 0.6 * bruit(*cle, 5)


def fil(x, y, cle):
    """Le fil du bois le long d'une planche couchée : des veines qui ondulent un peu."""
    return 0.05 * bruit(x // 3 + cle[0] * 5, y, 11) + 0.03 * bruit(x, y, 13)


def mur(gauche=False, droite=False):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = im.load()

    def put(x, y, c):
        px[x, y] = tuple(c) + (255,)

    # le dessus : deux planches de couronnement dans le sens du mur
    for y in range(1, 10):
        for x in range(W):
            if y == 1:
                t, d, ch = 0.9, 0, 0.5                      # le bord arrière, au soleil
            elif y == 9:
                t, d, ch = 0.97, 0, 0.8                     # l'arête avant, la plus claire
            elif y == 5:
                t, d, ch = 0.46, 0, -0.6                    # le joint entre les deux planches
            else:
                rang = 0 if y < 5 else 1
                bout = (x + 9 * rang) % 16                  # les aboutements, décalés
                d, ch = planche((rang, (x + 9 * rang) // 16 + 40))
                v = (y - 2) if rang == 0 else (y - 6)
                t = 0.84 - 0.05 * v + fil(x, y, (rang, 0))
                if bout == 0:
                    t, ch = 0.42, -0.5
                elif bout == 1:
                    t += 0.06
                elif bout == 15:
                    t -= 0.07
            put(x, y, teinte(t, d, ch))
    for x in range(W):
        put(x, 0, OUT)
        put(x, 10, teinte(0.1, 0, -1))                       # l'ombre du couronnement
        put(x, BAS, OUT)

    # la lisse
    for x in range(W):
        f = 0.03 * bruit(x, 11, 17)
        put(x, 11, teinte(0.8 + f, 0, 0.6))
        put(x, 12, teinte(0.62 + f, 0, 0.2))
        put(x, 13, teinte(0.24, 0, -0.8))

    # les planches à clin
    for y in range(14, 42):
        rang, v = (y - 14) // 4, (y - 14) % 4
        for x in range(W):
            dec = (5 * rang + 3) % 16                        # où la planche s'arrête
            u = (x - dec) % 16
            d, ch = planche((rang, (x - dec) // 16 + 7))
            t = (0.74, 0.62, 0.55, 0.3)[v] + (fil(x, y, (rang, 1)) if v in (1, 2) else 0)
            ch += (0.7, 0.2, 0, -0.6)[v]
            if u == 0:
                t, ch = (0.36, -0.5) if v < 3 else (0.24, -0.8)   # l'aboutement, un trait fin
            elif u == 1 and v < 3:
                t += 0.07                                   # le bout de la planche, biseauté
            elif u == 15 and v < 3:
                t -= 0.08
            t -= 0.08 * (y < 18) + 0.06 * max(0, y - 37) / 4   # l'occlusion sous la lisse, au pied
            put(x, y, teinte(t, d if v < 3 else 0, ch))

    # la sablière
    for x in range(W):
        f = 0.03 * bruit(x, 42, 19)
        put(x, 42, teinte(0.5 + f, 0, 0.3))
        put(x, 43, teinte(0.34 + f, 0, -0.2))
        put(x, 44, teinte(0.2, 0, -0.9))

    # les poteaux d'angle
    if gauche:
        for y in range(1, BAS):
            put(0, y, OUT)
            face = y >= 10
            for i, x in enumerate((1, 2, 3)):
                if face:
                    t = (0.86, 0.7, 0.5)[i] + 0.04 * bruit(x, y // 3, 23)
                    t -= 0.12 * (y >= 42) + 0.1 * (y == 10)
                    put(x, y, teinte(t, 0, (0.6, 0.2, -0.3)[i]))
                elif y > 1:
                    put(x, y, teinte((0.95, 0.88, 0.8)[i] - 0.02 * (9 - y), 0, 0.6))   # la tête du poteau
        for y in range(10, BAS):
            put(4, y, teinte(0.22 if y < 42 else 0.14, 0, -0.9))              # son ombre sur les planches
    if droite:
        for y in range(1, BAS):
            put(15, y, OUT)
            face = y >= 10
            for i, x in enumerate((12, 13, 14)):
                if face:
                    t = (0.58, 0.42, 0.3)[i] + 0.04 * bruit(x, y // 3, 29)
                    t -= 0.1 * (y >= 42) + 0.08 * (y == 10)
                    put(x, y, teinte(t, 0, (0.3, -0.3, -0.8)[i]))
                elif y > 1:
                    put(x, y, teinte((0.86, 0.78, 0.66)[i] - 0.02 * (9 - y), 0, 0.3))
            put(11, y, teinte(0.3, 0, -0.9) if y >= 10 else px[11, y][:3])
    return im


PORTE = 22   # la hauteur de la porte (porte_haute)


def porte():
    """Le milieu percé d'une porte de planches : un linteau de bois qui avance (son dessus se
    voit), le chambranle, quatre planches debout, deux traverses et une écharpe, un anneau, le
    seuil."""
    im = mur()
    px = im.load()

    def put(x, y, c):
        px[x, y] = tuple(c) + (255,)

    y0 = H - PORTE                                         # le haut de la porte : 24
    for x in range(W):                                     # le linteau : dessus, face, ombre
        f = 0.03 * bruit(x, 20, 31)
        put(x, y0 - 5, OUT)
        put(x, y0 - 4, teinte(0.95 + f, 0, 0.8))
        put(x, y0 - 3, teinte(0.72 + f, 0, 0.3))
        put(x, y0 - 2, teinte(0.58 + f, 0, 0))
        put(x, y0 - 1, teinte(0.12, 0, -1))
    for y in range(y0, BAS):
        put(1, y, teinte(0.66, 0, 0.3))                   # le chambranle : la gauche éclairée
        put(14, y, teinte(0.3, 0, -0.6))
        for x in range(2, 14):
            k = (x - 2) // 3                               # quatre planches de 3 px
            u = (x - 2) % 3
            d, ch = planche((k, 60))
            t = (0.66, 0.56, 0.4)[u] + 0.04 * bruit(x, y // 4, 37 + k)
            t -= 0.16 * max(0, 3 - (y - y0)) / 3           # l'ombre sous le linteau
            t -= 0.05 * (x - 2) / 11                       # plus sombre vers la droite
            put(x, y, teinte(t, d, ch + (0.4, 0, -0.5)[u]))
    for yt in (y0 + 4, y0 + 15):                           # les traverses
        for x in range(2, 14):
            put(x, yt, teinte(0.78 - 0.1 * (x - 2) / 11, 0, 0.6))
            put(x, yt + 1, teinte(0.52 - 0.08 * (x - 2) / 11, 0, 0))
            put(x, yt + 2, teinte(0.22, 0, -0.8))
    for i in range(9):                                     # l'écharpe, de bas à gauche en haut à droite
        x, y = 3 + i, y0 + 14 - i
        put(x, y, teinte(0.72, 0, 0.5))
        put(x, y + 1, teinte(0.3, 0, -0.7))
    put(11, y0 + 10, (210, 214, 222))                     # l'anneau de fer
    put(10, y0 + 11, (120, 126, 140))
    put(12, y0 + 11, (82, 86, 100))
    put(11, y0 + 12, (52, 54, 66))
    for x in range(1, 15):                                 # le seuil, vu d'en haut
        put(x, BAS - 2, teinte(0.82, 0, 0.6))
        put(x, BAS - 1, teinte(0.42, 0, -0.4))
    return im


ELEMENTS = [('angle gauche', mur(gauche=True)), ('milieu', mur()), ('angle droit', mur(droite=True)), ('porte', porte())]


def couleurs(im):
    return len({p[:3] for p in im.get_flattened_data() if p[3]})


def main():
    dossier = os.path.join(HERE, 'planches')
    pl = Image.new('RGBA', (len(ELEMENTS) * (W + 4) - 4, H), (0, 0, 0, 0))
    for i, (_, im) in enumerate(ELEMENTS):
        pl.alpha_composite(im, (i * (W + 4), 0))
    pl.save(os.path.join(dossier, 'mur_bois.png'))
    for nom, im in ELEMENTS:
        print(f'{nom:13s} {couleurs(im)} couleurs')

    # l'aperçu : la planche agrandie, puis un pan monté (angle, milieux, porte, angle) sur l'herbe
    k = 8
    pan = [ELEMENTS[0][1], ELEMENTS[1][1], ELEMENTS[3][1], ELEMENTS[1][1], ELEMENTS[1][1], ELEMENTS[2][1]]
    ap = Image.new('RGBA', ((len(pan) * W + 8) * k, (2 * H + 20) * k), (104, 150, 76, 255))
    ap.alpha_composite(pl.resize((pl.width * k, H * k), Image.NEAREST), (4 * k, 4 * k))
    for i, im in enumerate(pan):
        ap.alpha_composite(im.resize((W * k, H * k), Image.NEAREST), ((4 + i * W) * k, (H + 14) * k))
    ap.save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(dossier, 'mur_bois_apercu.png'))


if __name__ == '__main__':
    main()
