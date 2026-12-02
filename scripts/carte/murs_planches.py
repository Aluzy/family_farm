# Les planches des murs en pierre et en brique, vus de haut à 45° : leurs éléments séparés (l'angle gauche, le milieu,
# l'angle droit) et un pan monté, comme la planche du mur en bois (scripts/carte/planches/mur_bois_rondins.jpg, d'où
# scripts/carte/mur_rondins.py tire le mur en rondins).
#
#   python3 scripts/carte/murs_planches.py [dossier]   écrit dans scripts/carte/planches (ou `dossier`) :
#                                                       mur_pierre.png, mur_brique.png (les éléments à 1 ×, séparés
#                                                       de 4 px) et leur aperçu (× 8, puis un pan monté sur l'herbe)
#
# Chaque élément fait 16 × 40, la taille des murs hauts du jeu (scripts/carte/blocs.py murs_hauts) :
#   0          le contour ;
#   1 à 8      le dessus (les dalles du chaperon ; les briques posées de chant), au soleil ;
#   9          l'arête avant du dessus, la plus claire ;
#   10         son ombre sur la face ;
#   11 à 35    les assises (pierres : 5, 4, 6, 5, 5 rangées ; briques : 3 + 1 de joint) ;
#   36 à 38    le soubassement, sombre au pied ;
#   39         le contour du pied.
# Les angles ont des pierres d'angle (harpes) ; le milieu se raccorde à lui-même et aux angles (16 px de période).
# Lumière en haut à gauche ; les ombres tirent vers le froid, les lumières vers le chaud ; chaque pierre, chaque brique
# a sa nuance et son biseau.
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from nuances import bruit  # noqa: E402

W, H = 16, 40
BAS = H - 1
OUT = (32, 28, 30)


def rampe(cles, n=160):
    out = []
    for i in range(n):
        f = i / (n - 1) * (len(cles) - 1)
        k = min(int(f), len(cles) - 2)
        r = f - k
        out.append(tuple(cles[k][j] * (1 - r) + cles[k + 1][j] * r for j in range(3)))
    return out


PIERRE = rampe([(30, 32, 42), (60, 62, 74), (94, 94, 100), (132, 128, 122), (170, 162, 146), (204, 196, 174),
                (232, 226, 204), (248, 244, 228)])
BRIQUE = rampe([(38, 22, 30), (80, 34, 36), (124, 52, 44), (164, 78, 56), (198, 110, 76), (226, 152, 108),
                (244, 198, 156)])
MORTIER = rampe([(58, 58, 66), (104, 100, 98), (150, 144, 132), (194, 188, 170), (226, 220, 200)])


def teinte(r, t, chaud=0.0, d=0.0):
    """Le ton t (0 sombre … 1 clair) de la rampe r, décalé de d ; chaud > 0 vers le roux, < 0 vers le bleu-gris."""
    t = max(0.0, min(1.0, t + d))
    c = r[round(t * (len(r) - 1))]
    s = chaud * 12
    return tuple(round(max(0, min(255, v))) for v in (c[0] + s, c[1] + s * 0.25, c[2] - s * 0.6))


def nuance(*cle):
    """Le décalage de ton et de teinte d'un élément (une pierre, une brique), fixe."""
    return 0.08 * bruit(*cle, 3), 0.7 * bruit(*cle, 5)


def bloc(u, v, w, h, cle, base=0.56):
    """Le ton et la teinte d'un pixel (u, v) d'une pierre ou d'une brique de w × h : le biseau (haut et gauche clairs,
    bas et droite sombres), un dégradé, le grain."""
    d, ch = nuance(*cle)
    t = base + d - 0.1 * v / max(1, h - 1) + 0.03 * bruit(u + 5 * cle[1], v + 3 * cle[0], 7)
    if v == 0:
        t, ch = t + 0.2, ch + 0.6
    elif u == 0:
        t, ch = t + 0.12, ch + 0.3
    if v == h - 1:
        t, ch = t - 0.18, ch - 0.6
    elif u == w - 1:
        t, ch = t - 0.13, ch - 0.4
    return t, ch


class Toile:
    def __init__(self):
        self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        self.px = self.im.load()

    def put(self, x, y, c):
        self.px[x, y] = tuple(c) + (255,)


# ---------- les assises ----------
# (chaque assise : sa hauteur, ses joints verticaux dans la case de 16 px)
ASSISES_PIERRE = [(5, (0, 9)), (4, (5, 13)), (6, (2, 11)), (5, (7,)), (5, (0, 10))]
ASSISES_BRIQUE = [(4, (0, 8)), (4, (4, 12))] * 3 + [(1, ())]


def face(t, r, assises, x, y, joint, lisse=0.0):
    """Le pixel (x, y) de la face : la pierre ou la brique où il tombe, ou le joint."""
    y0 = 11
    for k, (h, joints) in enumerate(assises):
        if y < y0 + h:
            v = y - y0
            if v == h - 1 and joint:                        # le joint horizontal (sous l'assise)
                return teinte(MORTIER, (0.55 if r is BRIQUE else 0.3) + 0.04 * bruit(x, y, 9), -0.5)
            debut = max(j for j in joints if j <= x) if any(j <= x for j in joints) else joints[-1] - 16
            fin = min((j for j in joints if j > x), default=joints[0] + 16)
            u = x - debut
            if u == 0 and joint:                            # le joint vertical
                return teinte(MORTIER, 0.62 + 0.04 * bruit(x, y, 9), 0.2) if r is BRIQUE else teinte(MORTIER, 0.3, -0.6)
            w = fin - debut - (1 if joint else 0)
            hh = h - (1 if joint else 0)
            tt, ch = bloc(u - (1 if joint else 0), v, w, hh, (k, debut % 16))
            tt -= 0.1 * (y <= 12) + lisse
            return teinte(r, tt, ch)
        y0 += h
    return None


def mur(r, assises, angle_r, gauche=False, droite=False):
    brique = r is BRIQUE
    hauteurs = [8, 8, 9] if brique else [h for h, _ in assises]   # (sur la brique : une harpe pour deux assises)
    t = Toile()
    # le dessus : deux rangs de dalles (pierre) ou de briques posées de chant (brique), dans le sens du mur
    for y in range(1, 10):
        for x in range(W):
            if y == 9:
                c = teinte(r, 0.94 + 0.03 * bruit(x, 9, 2), 0.8)
            elif y == 5:
                c = teinte(MORTIER, 0.42, -0.4)
            else:
                rang, v = (0, y - 1) if y < 5 else (1, y - 6)
                pas = 4 if brique else 8
                dec = (x + (2 if brique else 5) * rang) % pas
                if dec == 0:
                    c = teinte(MORTIER, 0.5, -0.3)
                else:
                    tt, ch = bloc(dec - 1, v, pas - 1, 4 if rang == 0 else 3, (rang + 10, (x + (2 if brique else 5) * rang) // pas), base=0.78)
                    c = teinte(r, tt - 0.04 * v, ch + 0.3)
            t.put(x, y, c)
    for x in range(W):
        t.put(x, 0, OUT)
        t.put(x, 10, teinte(r, 0.08, -1))                    # l'ombre du chaperon
        t.put(x, BAS, OUT)
    # la face
    for y in range(11, 36):
        for x in range(W):
            t.put(x, y, face(t, r, assises, x, y, True))
    # le soubassement (des pierres pour les deux murs)
    for y in range(36, 39):
        for x in range(W):
            j = (x + 3) % 8
            if y == 36:
                c = teinte(PIERRE, 0.62, 0.5)
            elif j == 0:
                c = teinte(PIERRE, 0.2, -0.8)
            else:
                tt, ch = bloc(j - 1, y - 37, 7, 2, (20, (x + 3) // 8), base=0.4)
                c = teinte(PIERRE, tt - 0.08 * (y - 37), ch)
            t.put(x, y, c)
    # les harpes : des pierres d'angle claires, une longue, une courte
    for cote, x0, sens in ((gauche, 1, 1), (droite, 14, -1)):
        if not cote:
            continue
        y = 11
        for k, h in enumerate(hauteurs):
            long = 6 if k % 2 == 0 else 4
            for v in range(h):
                for i in range(long):
                    x = x0 + sens * i
                    if v == h - 1 or i == long - 1:
                        c = teinte(MORTIER, 0.55 if brique else 0.3, -0.5)
                    else:
                        u = i if sens == 1 else long - 2 - i
                        tt, ch = bloc(u, v, long - 1, h - 1, (k + 30, x0), base=0.7 if sens == 1 else 0.5)
                        c = teinte(angle_r, tt, ch)
                    t.put(x, y + v, c)
            y += h
        for y in range(1, BAS):
            t.put(0 if sens == 1 else 15, y, OUT)
            if y < 10:                                       # le bord du dessus : clair à gauche, sombre à droite
                p = t.px[x0, y][:3]
                t.put(x0, y, tuple(min(255, round(c * (1.12 if sens == 1 else 0.8))) for c in p))
    return t.im


def planche(nom, r, assises, angle_r):
    return nom, [mur(r, assises, angle_r, gauche=True), mur(r, assises, angle_r), mur(r, assises, angle_r, droite=True)]


PLANCHES = [planche('mur_pierre', PIERRE, ASSISES_PIERRE, PIERRE), planche('mur_brique', BRIQUE, ASSISES_BRIQUE, PIERRE)]


def couleurs(im):
    return len({p[:3] for p in im.get_flattened_data() if p[3]})


def main():
    dossier = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'planches')
    k = 8
    for nom, (g, m, d) in PLANCHES:
        pl = Image.new('RGBA', (3 * (W + 4) - 4, H), (0, 0, 0, 0))
        for i, im in enumerate((g, m, d)):
            pl.alpha_composite(im, (i * (W + 4), 0))
        pl.save(os.path.join(dossier, nom + '.png'))
        print(nom, ', '.join(f'{couleurs(im)} couleurs' for im in (g, m, d)))
        pan = [g, m, m, m, m, d]
        ap = Image.new('RGBA', ((len(pan) * W + 8) * k, (2 * H + 14) * k), (104, 150, 76, 255))
        ap.alpha_composite(pl.resize((pl.width * k, H * k), Image.NEAREST), (4 * k, 4 * k))
        for i, im in enumerate(pan):
            ap.alpha_composite(im.resize((W * k, H * k), Image.NEAREST), ((4 + i * W) * k, (H + 10) * k))
        ap.save(os.path.join(dossier, nom + '_apercu.png'))


if __name__ == '__main__':
    main()
