#!/usr/bin/env python3
"""Le coffre de la maison (le sac et le coffre, docs/jeu.md F21) : une malle de chêne fermée, deux ferrures de
fer qui passent sur le couvercle et descendent sur la face, une serrure de laiton, vue de haut à 45° comme les
autres blocs (CLAUDE.md, la règle de dessin).

La projection (scripts/carte/blocs.py) : la malle a 14 px de large, 8 px de haut (7 rangées de face, 14/16) et
10 px de fond (6 rangées de dessus, 10/16) ; son couvercle avance d'un pixel et a deux rangées de chant. Le bas de
l'image est le pied de la malle ; pas d'ombre portée (la scène peint celle du soleil).

Les nuances : des rampes de 120 tons dont la teinte glisse (les ombres froides et violacées, les lumières chaudes),
une rampe par planche (tirée d'un bruit fixe), chaque planche biseautée (son bord haut clair, son bord bas sombre),
le fil du bois, le dessus plus clair vers la gauche, l'occlusion sous le couvercle et au pied ; le fer et le laiton
ont leurs rampes et leur reflet ; un contour sombre teinté du ton voisin.

  coffre()        l'image du bloc, 16 × 24 (scripts/carte/blocs.py la range dans assets/blocs.png)
  python3 scripts/carte/coffre.py : un aperçu agrandi (apercu_coffre.png), le nombre de couleurs, et
                  assets/coffre_bouton.png : le même dessin, rogné à la malle, l'icône du bouton « tout ranger »
                  de la grille du sac (js/ui/sac.js)
"""
from PIL import Image

from nuances import bruit, rampe, ton

W, H = 16, 24
X0, X1 = 1, 14                 # la malle, de gauche à droite
Y_DESSUS, Y_CHANT, Y_FACE, Y_PIED = 9, 15, 17, 22   # le dessus du couvercle, son chant, la face, le pied (dernière rangée peinte)
FERRURES = ((3, 4), (11, 12))  # les deux ferrures (colonnes)
SERRURE = (7, 8)               # la plaque de la serrure (colonnes), sur le chant et le haut de la face

# le chêne : de l'ombre froide (un brun violacé) à la lumière chaude (un miel doré)
CHENE = [(34, 22, 36), (66, 38, 42), (104, 62, 46), (146, 92, 56), (186, 128, 74), (220, 168, 104), (246, 212, 150)]
FER = [(18, 22, 40), (42, 48, 70), (78, 86, 108), (124, 132, 150), (176, 182, 194), (232, 234, 238)]
LAITON = [(52, 30, 18), (110, 72, 24), (170, 122, 36), (214, 170, 62), (242, 214, 118), (255, 244, 196)]


def chene(k):
    """La rampe de la planche k : le même chêne, un peu plus chaud ou plus froid, plus clair ou plus sombre."""
    d, t = bruit(k, 3, 11) * 10, bruit(k, 7, 13) * 8
    return rampe([(max(0, min(255, r + d + t)), max(0, min(255, g + d)), max(0, min(255, b + d - t))) for r, g, b in CHENE], 120)


def coffre():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    P = im.load()
    fer, laiton = rampe(FER, 100), rampe(LAITON, 100)
    planches = {}

    def bois(planche, v, x, y):
        r = planches.setdefault(planche, chene(planche))
        fil = bruit(x // 3, y, planche) * 0.03 + (0.025 if (x + planche * 3) % 7 == 0 else 0)
        return ton(r, v + fil + bruit(x, y, 5) * 0.015)

    for y in range(Y_DESSUS, Y_PIED + 1):
        for x in range(X0, X1 + 1):
            gauche = (x - X0) / (X1 - X0)                  # 0 à gauche (éclairé), 1 à droite (dans l'ombre)
            if y < Y_CHANT:
                # le dessus du couvercle : trois planches dans la longueur, de l'arrière (en haut) vers l'avant
                rang = (y - Y_DESSUS) // 2
                dans = (y - Y_DESSUS) % 2
                v = 0.80 - 0.16 * gauche + (0.06 if dans == 0 else -0.05) + 0.03 * rang
                if y == Y_DESSUS:
                    v += 0.06                              # l'arête du fond, prise dans la lumière
                if x == X0:
                    v += 0.05
                if x == X1:
                    v -= 0.10
                c = bois(10 + rang, v, x, y)
            elif y < Y_FACE:
                # le chant du couvercle, qui avance : une bande plus sombre, son arête haute claire
                v = (0.60 if y == Y_CHANT else 0.46) - 0.16 * gauche
                c = bois(20, v, x, y)
            else:
                # la face : trois planches debout dans la largeur, biseautées ; l'ombre sous le couvercle, au pied
                rang = (x - X0) * 3 // (X1 - X0 + 1)
                bord = [X0, X0 + 5, X0 + 10][rang]
                v = 0.53 - 0.14 * gauche
                if x == bord:
                    v += 0.07                              # le bord gauche de la planche, éclairé
                if x in (X0 + 4, X0 + 9, X1):
                    v -= 0.10                              # son bord droit, dans l'ombre (le joint)
                if y == Y_FACE:
                    v -= 0.20                              # sous le couvercle qui avance
                elif y == Y_FACE + 1:
                    v -= 0.08
                if y == Y_PIED:
                    v -= 0.14                              # l'occlusion au pied
                c = bois(30 + rang, v, x, y)
            # les ferrures : elles passent sur le couvercle et descendent sur la face
            for f0, f1 in FERRURES:
                if f0 <= x <= f1:
                    gx = 0.10 if x == f0 else -0.08
                    if y < Y_CHANT:
                        vf = 0.66 - 0.14 * gauche + gx + (0.10 if y == Y_DESSUS else 0)
                    elif y < Y_FACE:
                        vf = 0.50 - 0.12 * gauche + gx
                    else:
                        vf = 0.40 - 0.12 * gauche + gx - (0.18 if y == Y_FACE else 0) - (0.10 if y == Y_PIED else 0)
                    c = ton(fer, vf + bruit(x, y, 21) * 0.02)
                    if (y - Y_DESSUS) % 4 == 1 and x == f0:
                        c = ton(fer, vf + 0.28)            # le rivet : un point de lumière
            # la serrure : une plaque de laiton à cheval sur le chant et la face, son trou
            if SERRURE[0] <= x <= SERRURE[1] and Y_CHANT <= y <= Y_FACE + 1:
                vl = 0.70 - 0.12 * (y - Y_CHANT) + (0.12 if x == SERRURE[0] else -0.06)
                c = ton(laiton, vl + bruit(x, y, 31) * 0.02)
                if y == Y_FACE and x == SERRURE[1]:
                    c = ton(laiton, 0.08)                  # le trou de la serrure
            P[x, y] = c + (255,)
    # les coins de fer au pied, qui tiennent la malle
    for x, v in ((X0, 0.52), (X0 + 1, 0.42), (X1 - 1, 0.24), (X1, 0.18)):
        P[x, Y_PIED] = ton(fer, v) + (255,)
        P[x, Y_PIED - 1] = ton(fer, v + 0.08) + (255,)
    # le contour : sombre, teinté du ton voisin, plus doux en haut à gauche
    bord = []
    for y in range(H):
        for x in range(W):
            if P[x, y][3]:
                continue
            vois = [(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + a < W and 0 <= y + b < H and P[x + a, y + b][3]]
            if vois:
                r, g, b, _ = P[vois[0]]
                q = 0.40 if (x <= X0 or y <= Y_DESSUS) else 0.26
                bord.append((x, y, (int(r * q + 10), int(g * q + 6), int(b * q + 12), 255)))
    for x, y, c in bord:
        P[x, y] = c
    return im


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


if __name__ == '__main__':
    im = coffre()
    print(f'le coffre : {couleurs(im)} couleurs opaques')
    fond = Image.new('RGBA', (W, H), (106, 150, 84, 255))
    fond.alpha_composite(im)
    fond.resize((W * 12, H * 12), Image.NEAREST).save('apercu_coffre.png')
    import os
    racine = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    im.crop(im.getbbox()).save(os.path.join(racine, 'assets', 'coffre_bouton.png'))
