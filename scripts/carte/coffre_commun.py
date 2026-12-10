#!/usr/bin/env python3
"""Le coffre commun (docs/jeu.md F23 : le marché de l'île, près de la place du village) : cinq propositions de dessin,
chacune vide et garnie (ce qu'on y a déposé), vues de haut à 45° comme les blocs (CLAUDE.md, la règle de dessin).

La projection (scripts/carte/blocs.py) : une hauteur de h px se voit sur h × 14/16 rangées, une profondeur de p px sur
p × 10/16 rangées ; le bas de l'image est le pied de l'objet (16 px de large : une case ; il dépasse vers le haut).
Les nuances : des rampes de 100 à 120 tons dont la teinte glisse (les ombres froides, les lumières chaudes), une rampe
par planche, pierre, latte ou fruit (tirée d'un bruit fixe), chaque élément biseauté (le haut et la gauche clairs, le
bas et la droite sombres), l'occlusion dans les angles et au pied, un contour sombre teinté du ton voisin.

  1. la caisse du marché : une grande caisse de chêne ouverte, son couvercle relevé contre le fond, une bande rouge ;
  2. l'étal à auvent : une caisse à claire-voie sous un auvent rayé rouge et crème, sur deux poteaux ;
  3. la malle rouge : une malle peinte, bardée de fer ; garnie, son couvercle s'entrouvre sur ce qu'elle garde ;
  4. les casiers : un meuble bas à trois niches ouvertes, un fanion rouge ; garni, des paniers dans les niches ;
  5. le coffre de pierre : un socle de pierres taillées, un couvercle de planches ; garni, des paniers posés dessus.

Le jeu a retenu la 3 (la malle rouge) : `--ecrire` refait assets/meuble_coffre_commun_vide.png et _garni.png (puis
python3 scripts/carte/atlas.py et l'icône, scripts/icones/depuis_carte.py). Les autres restent ici pour les comparer.

  python3 scripts/carte/coffre_commun.py [apercu.png] : les aperçus agrandis et le nombre de couleurs
  python3 scripts/carte/coffre_commun.py --ecrire : les deux images du jeu
"""
import sys

from PIL import Image

from nuances import bruit, rampe, ton

W, H = 16, 28

CHENE = [(34, 22, 36), (66, 38, 42), (104, 62, 46), (146, 92, 56), (186, 128, 74), (220, 168, 104), (246, 212, 150)]
PIN = [(42, 30, 40), (88, 60, 52), (138, 98, 62), (184, 140, 82), (218, 182, 112), (244, 222, 164), (255, 244, 210)]
ROUGE = [(36, 12, 34), (84, 20, 38), (138, 32, 40), (186, 52, 44), (220, 88, 62), (244, 142, 104), (255, 204, 168)]
CREME = [(58, 50, 74), (120, 108, 116), (178, 164, 150), (220, 206, 178), (244, 234, 206), (255, 250, 232)]
PIERRE = [(28, 28, 46), (60, 60, 78), (98, 96, 108), (138, 132, 134), (178, 170, 160), (214, 206, 186), (240, 234, 214)]
FER = [(18, 22, 40), (42, 48, 70), (78, 86, 108), (124, 132, 150), (176, 182, 194), (232, 234, 238)]
LAITON = [(52, 30, 18), (110, 72, 24), (170, 122, 36), (214, 170, 62), (242, 214, 118), (255, 244, 196)]
POMME = [(40, 8, 26), (104, 18, 36), (170, 34, 40), (220, 72, 56), (246, 136, 104), (255, 210, 180)]
CAROTTE = [(64, 20, 18), (140, 54, 20), (206, 100, 32), (240, 150, 60), (255, 206, 130)]
FEUILLE = [(12, 30, 30), (26, 70, 42), (56, 120, 56), (110, 172, 74), (178, 220, 112), (232, 248, 176)]
PAIN = [(56, 28, 22), (120, 66, 32), (182, 120, 58), (224, 172, 100), (246, 214, 150), (255, 240, 204)]
RAISIN = [(22, 10, 40), (56, 24, 80), (98, 50, 124), (148, 96, 170), (204, 168, 214)]
TOILE = [(48, 40, 50), (102, 86, 76), (156, 136, 108), (202, 184, 146), (232, 222, 190), (250, 246, 226)]
OEUF = [(96, 84, 92), (170, 156, 148), (222, 212, 196), (246, 240, 226), (255, 255, 246)]
OSIER = [(48, 28, 26), (102, 64, 36), (156, 106, 54), (204, 156, 86), (236, 204, 134), (252, 236, 190)]


def variante(cles, k, s=0, d=9, t=7, n=120):
    """La rampe de l'élément k : la même matière, un peu plus chaude ou froide, plus claire ou sombre."""
    dd, tt = bruit(k, 3, 11 + s) * d, bruit(k, 7, 13 + s) * t
    return rampe([(max(0, min(255, r + dd + tt)), max(0, min(255, g + dd)), max(0, min(255, b + dd - tt))) for r, g, b in cles], n)


class Dessin:
    def __init__(self):
        self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        self.P = self.im.load()
        self.rampes = {}

    def r(self, cles, k, s=0, **kw):
        cle = (id(cles), k, s)
        if cle not in self.rampes:
            self.rampes[cle] = variante(cles, k, s, **kw)
        return self.rampes[cle]

    def put(self, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            self.P[x, y] = tuple(c[:3]) + (255,)

    def matiere(self, cles, k, v, x, y, fil=0.03, s=0):
        """Un pixel de l'élément k de la matière `cles`, au ton v, avec son grain (le fil du bois, le grain de la pierre)."""
        g = bruit(x // 3, y, k + s) * fil + bruit(x, y, 5 + s) * 0.015
        return ton(self.r(cles, k, s), v + g)

    def contour(self, haut=0, gauche=0):
        """Le contour : sombre, teinté du ton voisin, plus doux en haut à gauche (la lumière)."""
        P, bord = self.P, []
        for y in range(H):
            for x in range(W):
                if P[x, y][3]:
                    continue
                vois = [(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + a < W and 0 <= y + b < H and P[x + a, y + b][3]]
                if vois:
                    r, g, b, _ = P[vois[0]]
                    q = 0.40 if (x <= gauche or y <= haut) else 0.26
                    bord.append((x, y, (int(r * q + 10), int(g * q + 6), int(b * q + 12), 255)))
        for x, y, c in bord:
            P[x, y] = c
        return self.im


# ---------- les denrées (garni) : chacune son ton, modelée (lumière en haut à gauche) ----------

def pomme(d, x, y, k=0):
    r = d.r(POMME, k, 40)
    for (a, b), v in {(0, 0): 0.78, (1, 0): 0.56, (0, 1): 0.46, (1, 1): 0.30}.items():
        d.put(x + a, y + b, ton(r, v + bruit(x + a, y + b, 41) * 0.03))
    d.put(x + 1, y - 1, ton(d.r(FEUILLE, k, 42), 0.55))     # la queue, une feuille


def chou(d, x, y, k=0):
    r = d.r(FEUILLE, k, 44)
    for a in range(3):
        for b in range(2):
            v = 0.70 - 0.16 * a - 0.20 * b + (0.10 if (a + b) % 2 == 0 else 0)
            d.put(x + a, y + b, ton(r, v + bruit(x + a, y + b, 45) * 0.04))


def carotte(d, x, y, k=0):
    r = d.r(CAROTTE, k, 46)
    for a, v in enumerate((0.80, 0.62, 0.44)):
        d.put(x + a, y, ton(r, v))
    d.put(x + 1, y + 1, ton(r, 0.30))
    d.put(x - 1, y, ton(d.r(FEUILLE, k, 47), 0.66))


def pain(d, x, y, k=0):
    r = d.r(PAIN, k, 48)
    for a in range(4):
        for b in range(2):
            v = 0.82 - 0.12 * a - 0.30 * b + (0.08 if b == 0 and a in (1, 2) else 0)
            d.put(x + a, y + b, ton(r, v + bruit(x + a, y + b, 49) * 0.03))
    d.put(x + 1, y, ton(r, 0.50))                            # les grignes
    d.put(x + 3, y, ton(r, 0.46))


def raisin(d, x, y, k=0):
    r = d.r(RAISIN, k, 50)
    for (a, b), v in {(0, 0): 0.80, (1, 0): 0.60, (2, 0): 0.50, (0, 1): 0.52, (1, 1): 0.36, (1, 2): 0.22}.items():
        d.put(x + a, y + b, ton(r, v + bruit(x + a, y + b, 51) * 0.04))


def oeufs(d, x, y, k=0):
    r = d.r(OEUF, k, 52)
    for a, b, v in ((0, 0, 0.92), (2, 0, 0.80), (1, 1, 0.70)):
        d.put(x + a, y + b, ton(r, v))


def sac(d, x, y, k=0, h=4):
    """Un petit sac de toile (le grain, la farine), noué en haut."""
    r = d.r(TOILE, k, 53)
    for b in range(h):
        larg = 2 if b == 0 else 4
        x0 = x + (1 if b == 0 else 0)
        for a in range(larg):
            v = 0.84 - 0.13 * (a + (0 if b == 0 else 0)) - 0.08 * b + (0.06 if a == 0 else 0)
            if b == h - 1:
                v -= 0.14
            d.put(x0 + a, y + b, ton(r, v + bruit(x0 + a, y + b, 54) * 0.03))
    d.put(x + 1, y, ton(d.r(FICELLE, 0, 55), 0.40))


FICELLE = [(40, 24, 20), (120, 80, 40), (200, 160, 90)]


def tas(d, x0, y0, larg, plein=True, k=0):
    """Un tas de denrées dans une ouverture large de `larg` px, sa première rangée en y0."""
    if not plein:
        return
    items = [pomme, carotte, chou, raisin, pain, oeufs, pomme]
    x, i = x0, k
    while x < x0 + larg - 1:
        f = items[i % len(items)]
        f(d, x, y0 + (i % 2), i)
        x += 3 if f in (pomme, oeufs) else 4
        i += 1


def panier(d, x, y, larg=5, k=0, garni=True):
    """Un panier d'osier vu de haut à 45° : son bord (le dessus), son intérieur garni, sa face tressée."""
    ro = d.r(OSIER, k, 56)
    for a in range(larg):
        g = a / max(1, larg - 1)
        d.put(x + a, y, ton(ro, 0.80 - 0.20 * g))                 # le bord du fond
        d.put(x + a, y + 2, ton(ro, 0.74 - 0.22 * g))             # le bord de l'avant
        for b in (3, 4):
            v = 0.56 - 0.22 * g - 0.10 * (b - 3) + (0.08 if (a + b) % 2 == 0 else -0.04)
            d.put(x + a, y + b, ton(ro, v))
    d.put(x, y + 1, ton(ro, 0.70))
    d.put(x + larg - 1, y + 1, ton(ro, 0.40))
    for a in range(1, larg - 1):
        d.put(x + a, y + 1, ton(ro, 0.30 + 0.10 * (a / larg)))   # l'intérieur, dans l'ombre du bord
    if garni:
        f = (pomme, raisin, oeufs, carotte)[k % 4]
        f(d, x + 1, y, k)


# ---------- 1. la caisse du marché ----------

def caisse_marche(garni):
    d = Dessin()
    X0, X1 = 1, 14
    YC = 6                              # le haut du couvercle relevé (contre le fond)
    YR, YF, YP = 13, 19, 26             # le rebord du fond, le rebord de l'avant (le haut de la face), le pied
    for y in range(YC, YP + 1):
        for x in range(X0, X1 + 1):
            g = (x - X0) / (X1 - X0)
            if y < YR:
                # le couvercle relevé : sa face intérieure, trois planches debout, la lumière à gauche
                pl = (x - X0) * 3 // 14
                v = 0.58 - 0.18 * g + (0.08 if x in (X0, X0 + 5, X0 + 10) else 0) - (0.10 if x in (X0 + 4, X0 + 9, X1) else 0)
                v += 0.08 if y == YC else 0
                v -= 0.12 * max(0, y - (YR - 2))              # l'ombre où il touche le rebord
                c = d.matiere(CHENE, 10 + pl, v, x, y)
            elif y == YR or x in (X0, X1) and y < YF:
                # le rebord : le dessus des parois (le fond, les côtés), clair
                v = 0.82 - 0.18 * g - (0.12 if x == X1 else 0)
                c = d.matiere(CHENE, 20, v, x, y)
            elif y < YF:
                # l'intérieur : la paroi du fond (deux rangées, sombre), puis le fond, plus clair vers l'avant ;
                # la paroi gauche éclairée, la droite dans l'ombre
                p = y - YR
                if p <= 2:
                    v = 0.24 + 0.05 * p - 0.06 * g
                else:
                    v = 0.38 + 0.07 * (p - 3) - 0.10 * g
                if x == X0 + 1:
                    v += 0.10
                if x == X1 - 1:
                    v -= 0.08
                c = d.matiere(PIN, 30 + (x - X0) // 4, v, x, y, fil=0.02)
            elif y == YF:
                c = d.matiere(CHENE, 21, 0.86 - 0.18 * g, x, y)     # le rebord de l'avant, dans la lumière
            else:
                # la face : deux planches couchées, la bande peinte en rouge au milieu
                p = y - YF - 1
                if p in (2, 3):
                    v = 0.60 - 0.16 * g + (0.08 if p == 2 else -0.06)
                    c = d.matiere(ROUGE, 40, v, x, y, fil=0.01)
                else:
                    pl = 0 if p < 2 else 1
                    v = 0.54 - 0.16 * g + (0.07 if p in (0, 4) else 0) - (0.10 if p in (1, 6) else 0)
                    v -= 0.16 if y == YP else 0
                    c = d.matiere(CHENE, 50 + pl, v, x, y)
            d.put(x, y, c)
    # les coins de fer, du haut au pied de la face
    fer = d.r(FER, 0, 60, n=100)
    for y in range(YF, YP + 1):
        d.put(X0, y, ton(fer, 0.62 - 0.03 * (y - YF)))
        d.put(X1, y, ton(fer, 0.28 - 0.02 * (y - YF)))
    # l'emblème sur la bande : une pièce de laiton
    lai = d.r(LAITON, 0, 61, n=100)
    for (a, b), v in {(7, 22): 0.84, (8, 22): 0.62, (7, 23): 0.58, (8, 23): 0.36}.items():
        d.put(a, b, ton(lai, v))
    if garni:
        # le tas déborde du rebord : ce qu'on y voit d'en haut
        tas(d, X0 + 1, YR + 1, X1 - X0 - 1, True, 0)
        tas(d, X0 + 2, YR + 3, X1 - X0 - 3, True, 3)
    return d.contour(haut=YC, gauche=X0)


# ---------- 2. l'étal à auvent ----------

def etal_auvent(garni):
    d = Dessin()
    X0, X1 = 1, 14
    YA, YAF = 1, 7                      # l'auvent : son dessus (raccourci), puis sa frange
    YR, YF, YP = 15, 18, 26             # la caisse : son ouverture, sa face, son pied
    # les deux poteaux, derrière la caisse
    for y in range(YAF + 2, YR + 1):
        for x, v in ((X0 + 1, 0.62), (X1 - 1, 0.36)):
            d.put(x, y, d.matiere(CHENE, 70 + x, v - 0.10 * (y - YAF - 2) / 7, x, y))
    # l'auvent : des bandes rouges et crème, raccourcies (on voit son dessus), plus claires vers le fond
    for y in range(YA, YAF + 2):
        for x in range(X0 - 1, X1 + 2):
            g = (x - X0 + 1) / (X1 - X0 + 2)
            bande = ((x - X0 + 1) // 3) % 2
            cles = ROUGE if bande == 0 else CREME
            if y <= YAF - 1:
                v = 0.74 - 0.18 * g + 0.04 * (YAF - 1 - y) / 5 - (0.06 if (x - X0 + 1) % 3 == 2 else 0)
                if y == YA:
                    v += 0.06
            elif y == YAF:
                v = 0.52 - 0.16 * g                             # la frange, dans l'ombre
            else:
                # les festons : un sur deux
                if (x - X0 + 1) % 3 == 1:
                    continue
                v = 0.40 - 0.14 * g
            c = d.matiere(cles, 80 + (x - X0 + 1) // 3, v, x, y, fil=0.01)
            d.put(x, y, c)
    # l'ombre de l'auvent sur ce qu'il couvre : rien en dessous que les poteaux ; la caisse à claire-voie
    for y in range(YR, YP + 1):
        for x in range(X0, X1 + 1):
            g = (x - X0) / (X1 - X0)
            if y == YR:
                c = d.matiere(PIN, 90, 0.86 - 0.18 * g, x, y)       # le rebord du fond
            elif y < YF:
                if x in (X0, X1):
                    c = d.matiere(PIN, 91, 0.78 - 0.20 * g, x, y)
                else:
                    v = 0.30 + 0.08 * (y - YR) - 0.10 * g             # l'intérieur, plus clair vers l'avant
                    c = d.matiere(PIN, 92, v, x, y, fil=0.02)
            elif y == YF:
                c = d.matiere(PIN, 93, 0.88 - 0.18 * g, x, y)       # le rebord de l'avant
            else:
                p = y - YF - 1
                if p % 3 == 2 and X0 < x < X1:
                    v = 0.16 - 0.04 * g                              # le jour entre deux lattes : l'intérieur sombre
                    c = d.matiere(PIN, 94, v, x, y)
                else:
                    lat = p // 3
                    v = 0.62 - 0.18 * g + (0.08 if p % 3 == 0 else -0.04)
                    if x in (X0, X1):
                        v = (0.68 if x == X0 else 0.30) - 0.02 * p   # les montants des coins
                    v -= 0.14 if y == YP else 0
                    c = d.matiere(PIN, 100 + lat, v, x, y)
            d.put(x, y, c)
    if garni:
        tas(d, X0 + 1, YR + 1, X1 - X0 - 1, True, 1)
        # deux pommes suspendues au bord de l'auvent ? non : un bouquet de carottes posé sur le rebord
        carotte(d, X1 - 3, YF - 1, 5)
    return d.contour(haut=YA, gauche=X0)


# ---------- 3. la malle rouge ----------

def malle_rouge(garni):
    d = Dessin()
    X0, X1 = 1, 14
    ouvre = 3 if garni else 0           # le couvercle entrouvert : il monte de `ouvre` rangées
    YD, YCH, YF, YP = 12 - ouvre, 18 - ouvre, 20, 26
    fer, lai = d.r(FER, 0, 70, n=100), d.r(LAITON, 0, 71, n=100)
    for y in range(YD, YP + 1):
        for x in range(X0, X1 + 1):
            g = (x - X0) / (X1 - X0)
            if y < YCH:
                # le dessus du couvercle bombé : trois lés, la lumière en haut à gauche
                rang = (y - YD) // 2
                v = 0.78 - 0.18 * g + (0.06 if (y - YD) % 2 == 0 else -0.05) + 0.03 * rang
                v += 0.06 if y == YD else 0
                c = d.matiere(ROUGE, 10 + rang, v, x, y, fil=0.015)
            elif y < YCH + 2:
                v = (0.56 if y == YCH else 0.42) - 0.16 * g            # le chant du couvercle
                c = d.matiere(ROUGE, 20, v, x, y, fil=0.015)
            elif y < YF:
                # l'entrebâillement : ce qu'elle garde, dans l'ombre du couvercle
                v = 0.18 + 0.05 * (y - YCH - 2) - 0.06 * g
                c = d.matiere(PIN, 30, v, x, y)
            else:
                rang = (x - X0) * 3 // 14
                bord = [X0, X0 + 5, X0 + 10][rang]
                v = 0.52 - 0.14 * g + (0.07 if x == bord else 0) - (0.10 if x in (X0 + 4, X0 + 9, X1) else 0)
                v -= 0.20 if y == YF and not garni else 0
                v -= 0.14 if y == YP else 0
                c = d.matiere(ROUGE, 40 + rang, v, x, y, fil=0.015)
            # les bandes de fer, sur le couvercle et la face
            if x in (3, 4, 11, 12) and not (YCH + 2 <= y < YF):
                gx = 0.10 if x in (3, 11) else -0.08
                vf = (0.66 if y < YCH else 0.50 if y < YCH + 2 else 0.40) - 0.12 * g + gx
                c = ton(fer, vf + bruit(x, y, 72) * 0.02)
                if (y - YD) % 4 == 1 and x in (3, 11):
                    c = ton(fer, vf + 0.28)
            d.put(x, y, c)
    # la serrure de laiton, en haut de la face
    for (a, b), v in {(7, YF): 0.82, (8, YF): 0.60, (7, YF + 1): 0.56, (8, YF + 1): 0.10}.items():
        d.put(a, b, ton(lai, v))
    for x, v in ((X0, 0.52), (X0 + 1, 0.42), (X1 - 1, 0.24), (X1, 0.18)):
        d.put(x, YP, ton(fer, v))
    if garni:
        # ce qui dépasse de l'entrebâillement : un pain, des pommes, le coin d'un tissu
        pain(d, X0 + 1, YCH + 2, 0)
        pomme(d, X0 + 6, YCH + 2, 1)
        raisin(d, X0 + 9, YCH + 2, 2)
        r = d.r(CREME, 3, 73)
        for a, v in ((X1 - 1, 0.86), (X1 - 1, 0.70)):
            d.put(a, YF - 1, ton(r, v))
        d.put(X1, YF, ton(r, 0.62))
    return d.contour(haut=YD, gauche=X0)


# ---------- 4. les casiers ----------

def casiers(garni):
    d = Dessin()
    X0, X1 = 1, 14
    YT, YF, YP = 12, 17, 26              # le dessus (5 rangées), la face, le pied
    NICHES = ((2, 5), (6, 9), (10, 13))  # les colonnes des trois niches
    NY = (19, 24)                        # leurs rangées (haut, bas)
    for y in range(YT, YP + 1):
        for x in range(X0, X1 + 1):
            g = (x - X0) / (X1 - X0)
            if y < YF:
                rang = (y - YT) // 2
                v = 0.82 - 0.18 * g + (0.05 if (y - YT) % 2 == 0 else -0.05) + 0.02 * rang
                v += 0.06 if y == YT else 0
                c = d.matiere(CHENE, 10 + rang, v, x, y)
            else:
                n = next((i for i, (a, b) in enumerate(NICHES) if a <= x <= b), None)
                if n is not None and NY[0] <= y <= NY[1]:
                    a, b = NICHES[n]
                    p = y - NY[0]
                    # la niche vue d'en haut : sa paroi du fond (sombre), son sol plus clair vers l'avant,
                    # la paroi gauche éclairée, la droite dans l'ombre
                    if p <= 1:
                        v = 0.16 + 0.04 * p
                    else:
                        v = 0.28 + 0.07 * (p - 2)
                    if x == a:
                        v += 0.12
                    if x == b:
                        v -= 0.06
                    if y == NY[0]:
                        v -= 0.06                                    # sous la traverse qui avance
                    c = d.matiere(PIN, 30 + n, v, x, y, fil=0.02)
                else:
                    v = 0.56 - 0.16 * g
                    if y == YF:
                        v += 0.16                                    # l'arête du dessus, dans la lumière
                    if y == NY[1] + 1:
                        v += 0.08                                    # le chant de la tablette du bas
                    if x in (X0, 2 - 1) or x in (6 - 1, 10 - 1):
                        v -= 0.02
                    v -= 0.16 if y == YP else 0
                    c = d.matiere(CHENE, 40 + (y >= NY[1] + 1), v, x, y)
            d.put(x, y, c)
    # le fanion rouge, planté au fond à droite du dessus
    for y in range(4, YT + 2):
        d.put(X1 - 1, y, d.matiere(CHENE, 60, 0.48 - 0.02 * (y - 4), X1 - 1, y))
    rf = d.r(ROUGE, 0, 74)
    for y in range(4, 8):
        for x in range(X1 - 6 + (y - 4), X1 - 1):
            v = 0.76 - 0.06 * (X1 - 2 - x) / 4 - 0.10 * (y - 4) / 3 + (0.06 if y == 4 else 0)
            d.put(x, y, ton(rf, v + bruit(x, y, 75) * 0.03))
    if garni:
        for i, (a, b) in enumerate(NICHES):
            (pomme if i == 0 else pain if i == 1 else raisin)(d, a + 1, NY[0] + 2, i)
            if i != 1:
                (carotte if i == 0 else oeufs)(d, a + 1 + (1 if i == 0 else 0), NY[0] + 4, i + 3)
        panier(d, X0 + 1, YT - 2, 5, 0)
        sac(d, X0 + 7, YT - 1, 1)
    return d.contour(haut=4, gauche=X0)


# ---------- 5. le coffre de pierre ----------

def coffre_pierre(garni):
    d = Dessin()
    X0, X1 = 1, 14
    YD, YCH, YF, YP = 13, 18, 20, 26
    PIERRES = [(0, 5, 20, 22), (6, 9, 20, 22), (10, 13, 20, 22), (0, 3, 23, 26), (4, 9, 23, 26), (10, 13, 23, 26)]
    fer = d.r(FER, 0, 80, n=100)
    for y in range(YD, YP + 1):
        for x in range(X0, X1 + 1):
            g = (x - X0) / (X1 - X0)
            if y < YCH:
                # le couvercle de planches, dans la largeur ; le dessus
                rang = (y - YD) // 2
                v = 0.80 - 0.18 * g + (0.06 if (y - YD) % 2 == 0 else -0.06) + 0.03 * rang
                v += 0.06 if y == YD else 0
                c = d.matiere(CHENE, 10 + rang, v, x, y)
            elif y < YF:
                v = (0.58 if y == YCH else 0.40) - 0.16 * g                # le chant du couvercle
                c = d.matiere(CHENE, 20, v, x, y)
            else:
                # le socle : six pierres taillées, chacune son ton, biseautée
                i = next((k for k, (a, b, c0, c1) in enumerate(PIERRES) if a <= x - X0 <= b and c0 <= y <= c1), 0)
                a, b, c0, c1 = PIERRES[i]
                v = 0.56 - 0.14 * g
                if x - X0 == a:
                    v += 0.10
                if y == c0:
                    v += 0.10
                if x - X0 == b:
                    v -= 0.26                                             # le joint à droite, dans l'ombre
                if y == c1:
                    v -= 0.24                                             # le joint du dessous
                if y == YF:
                    v -= 0.16                                             # sous le couvercle qui avance
                if y == YP:
                    v -= 0.06
                c = d.matiere(PIERRE, 30 + i, v, x, y, fil=0.02, s=3)
            d.put(x, y, c)
    # la poignée de fer, sur le chant ; les pentures
    for x, v in ((6, 0.70), (7, 0.58), (8, 0.48), (9, 0.36)):
        d.put(x, YCH + 1, ton(fer, v))
    for x0 in (2, 12):
        for y in range(YD, YCH + 1):
            d.put(x0, y, ton(fer, 0.62 - 0.14 * (x0 - X0) / 13 + (0.16 if y == YD else 0)))
    # l'écriteau du commun, planté derrière à gauche : un piquet, une planchette de chêne peinte d'une bande rouge,
    # vue de haut à 45° (son chant clair au-dessus de sa face)
    for y in range(8, YD + 1):
        d.put(X0 + 3, y, d.matiere(CHENE, 60, 0.60 - 0.02 * (y - 8), X0 + 3, y))
    re = d.r(ROUGE, 0, 81)
    for y in range(4, 9):
        for x in range(X0, X0 + 7):
            gx = (x - X0) / 6
            if y == 4:
                c = d.matiere(CHENE, 61, 0.86 - 0.16 * gx, x, y)             # le chant de la planchette
            elif y in (5, 6):
                c = ton(re, 0.72 - 0.18 * gx + (0.06 if y == 5 else -0.04) + bruit(x, y, 82) * 0.03)
            else:
                c = d.matiere(CHENE, 62, 0.56 - 0.16 * gx - (0.10 if y == 8 else 0), x, y)
            d.put(x, y, c)
    rc = d.r(CREME, 0, 83)
    for x in (X0 + 2, X0 + 4):
        d.put(x, 5, ton(rc, 0.90 - 0.08 * (x - X0 - 2)))                   # deux points de l'inscription
    if garni:
        panier(d, X0 + 4, YD - 3, 5, 0)
        panier(d, X0 + 9, YD - 2, 5, 1)
        sac(d, X0 + 1, YD - 1, 2)
    return d.contour(haut=4, gauche=X0)


PROPOSITIONS = [
    ('1. La caisse du marché', caisse_marche),
    ("2. L'étal à auvent", etal_auvent),
    ('3. La malle rouge', malle_rouge),
    ('4. Les casiers', casiers),
    ('5. Le coffre de pierre', coffre_pierre),
]


def couleurs(im):
    return len({im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]})


RETENU = malle_rouge


def ecrire():
    import os
    assets = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')
    for garni, nom in ((False, 'vide'), (True, 'garni')):
        im = RETENU(garni)
        chemin = os.path.normpath(os.path.join(assets, f'meuble_coffre_commun_{nom}.png'))
        im.save(chemin)
        print(f'{chemin} : {couleurs(im)} couleurs opaques')


if __name__ == '__main__':
    if '--ecrire' in sys.argv:
        ecrire()
        sys.exit(0)
    from PIL import ImageDraw, ImageFont
    Z = 10
    herbe = (104, 146, 80)
    colw, rowh = W * Z + 24, H * Z + 60
    planche = Image.new('RGBA', (colw * 2 + 300, rowh * len(PROPOSITIONS) + 20), (40, 34, 52, 255))
    dr = ImageDraw.Draw(planche)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
        petit = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    except OSError:
        font = petit = ImageFont.load_default()
    for i, (nom, f) in enumerate(PROPOSITIONS):
        y0 = 10 + i * rowh
        dr.text((12, y0 + rowh // 2 - 30), nom, fill=(244, 234, 216), font=font)
        reel = None
        for j, garni in enumerate((False, True)):
            im = f(garni)
            n = couleurs(im)
            print(f'{nom} ({"garni" if garni else "vide"}) : {n} couleurs opaques')
            fond = Image.new('RGBA', (W, H), herbe + (255,))
            for yy in range(H):
                for xx in range(W):
                    if (xx + yy) % 5 == 0:
                        fond.putpixel((xx, yy), (96, 138, 74, 255))
            fond.alpha_composite(im)
            x0 = 300 + j * colw
            # (à taille réelle, ×2 : ce qu'on voit sur un téléphone)
            planche.alpha_composite(fond.resize((W * 2, H * 2), Image.NEAREST), (40 + j * 44, y0 + rowh // 2))
            planche.alpha_composite(fond.resize((W * Z, H * Z), Image.NEAREST), (x0, y0))
            dr.text((x0, y0 + H * Z + 6), f'{"garni" if garni else "vide"} · {n} couleurs', fill=(216, 203, 230), font=petit)
    sortie = sys.argv[1] if len(sys.argv) > 1 else 'apercu_coffre_commun.png'
    planche.save(sortie)
