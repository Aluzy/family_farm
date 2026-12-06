# L'épicerie (F18, docs/jeu.md : le sixième commerce ; data/recipes.json ATELIER.BLOCS etabli_epicerie,
# enseigne_epicerie ; le moteur : js/engine/artisans.js). Vus de haut à 45° (CLAUDE.md ; la projection de
# scripts/carte/blocs.py : une hauteur de h px sur h × 14/16 rangées, une profondeur de p px sur p × 10/16) ; le bas de
# l'image est le bas de la case, ce qui monte empiète sur la case du dessus ; la lumière en haut à gauche (les dessus les
# plus clairs, le bord gauche éclairé, le droit et les dessous dans l'ombre ; les ombres tirent vers le froid, les
# lumières vers le chaud), un contour sombre d'un pixel ; pas d'ombre portée (des blocs de la ferme). Ce qui existe est
# repris : la toile, les matières et l'enseigne de la forge (scripts/batiments/forge.py), les bois de la scierie
# (scripts/batiments/commerces.py).
#
#   - l'établi et les rayons de l'épicerie (l'établi de l'épicerie, deux cases de large, 32 × 46) : au fond, les rayons
#       de chêne (le dessus du meuble, ses montants, le fond dans l'ombre, trois tablettes dont on voit le dessus et le
#       chant) chargés de bocaux (chacun sa matière : carottes, haricots, tomates, marrons, cornichons ; le couvercle de
#       toile vu d'en haut, le verre et son reflet), de bouteilles d'huile dorée, de sachets d'épices ; devant, l'établi
#       (son plateau vu d'en haut, plus clair vers l'avant ; sa ceinture ; sa face, deux tiroirs et leurs boutons de
#       laiton) ; dessus, un sac de sucre ouvert (le bourrelet de jute, le sucre en tas dedans et sa pelle de laiton), la
#       balance de laiton (son socle, ses deux plateaux vus d'en haut, un poids) et une jatte d'épices rouges ;
#   - l'enseigne (dehors, près de la porte, 32 × 46) : celle de la forge (forge.py enseigne), coiffée d'un bocal découpé
#       (son couvercle de toile à carreaux) et peinte d'un pain de sucre dans son papier bleu et d'un piment.
#
#   python3 scripts/batiments/epicerie.py              écrit assets/meuble_etabli_epicerie.png, meuble_enseigne_epicerie.png
#                                                      (et compte leurs couleurs)
#   python3 scripts/batiments/epicerie.py --apercu D   écrit aussi D/apercu_epicerie.png (agrandi, sur le plancher)
import math
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'carte'))
from pixel import ASSETS, contour  # noqa: E402
from nuances import bruit, rampe, ton  # noqa: E402
from forge import OUT, CHENE, LAITON, NOIR, Toile, enseigne, couleurs  # noqa: E402
from commerces import FRAIS, melange  # noqa: E402

# ---------- les matières de plus : des rampes qui glissent du froid (l'ombre) au chaud (la lumière) ----------

VERRE = rampe([(30, 44, 58), (62, 86, 98), (108, 136, 140), (160, 190, 186), (212, 232, 224), (248, 252, 240)], 140)
JUTE = [rampe([(40, 30, 30), (84, 64, 46), (130, 102, 66), (174, 142, 94), (210, 180, 128), (236, 214, 166)], 160),
        rampe([(36, 30, 34), (78, 64, 52), (124, 104, 74), (168, 146, 102), (206, 186, 138), (234, 220, 176)], 160)]
SUCRE = rampe([(116, 122, 142), (168, 172, 184), (210, 212, 216), (236, 236, 234), (250, 248, 242), (255, 254, 250)], 140)
EPICE = rampe([(52, 14, 20), (106, 26, 22), (158, 46, 24), (202, 80, 34), (232, 128, 54), (250, 184, 100)], 160)
CURCUMA = rampe([(64, 36, 18), (124, 76, 18), (186, 124, 22), (226, 172, 40), (246, 212, 90), (254, 240, 170)], 140)
HUILE = rampe([(56, 36, 10), (112, 78, 14), (170, 124, 22), (214, 172, 46), (242, 214, 96), (254, 244, 180)], 160)
BOUCHON = rampe([(52, 34, 26), (98, 68, 44), (148, 108, 70), (192, 152, 104), (226, 196, 150)], 100)
# (ce que contiennent les bocaux : chacun sa rampe, du froid au chaud)
CONTENUS = [
    rampe([(60, 18, 14), (122, 44, 16), (186, 84, 22), (230, 128, 40), (248, 176, 88), (254, 220, 160)], 160),    # carottes
    rampe([(18, 34, 22), (36, 70, 34), (66, 110, 44), (110, 150, 62), (160, 190, 96), (210, 226, 150)], 160),     # haricots
    rampe([(56, 12, 22), (114, 24, 28), (170, 42, 34), (214, 76, 50), (240, 124, 86), (252, 182, 146)], 160),     # tomates
    rampe([(34, 18, 18), (70, 38, 26), (110, 64, 36), (150, 94, 52), (190, 132, 80), (224, 176, 120)], 160),      # marrons
    rampe([(28, 38, 18), (58, 72, 26), (94, 108, 38), (136, 146, 56), (180, 186, 92), (222, 222, 146)], 160),     # cornichons
    rampe([(60, 24, 40), (110, 38, 60), (156, 58, 82), (196, 92, 110), (228, 140, 150), (248, 196, 196)], 160),   # betteraves
]
# (les couvercles de toile : à carreaux rouges, à carreaux bleus, écrus)
TOILES = [(rampe([(60, 18, 24), (128, 36, 34), (190, 62, 48), (228, 106, 82), (248, 168, 146)], 120),
           rampe([(120, 112, 112), (182, 174, 166), (226, 220, 206), (248, 244, 232)], 100)),
          (rampe([(20, 30, 62), (36, 58, 110), (62, 94, 160), (108, 140, 200), (172, 196, 232)], 120),
           rampe([(120, 116, 122), (180, 176, 172), (224, 220, 210), (248, 246, 236)], 100)),
          (rampe([(84, 70, 58), (136, 120, 96), (186, 170, 136), (222, 210, 176), (244, 236, 210)], 120),
           rampe([(70, 58, 50), (118, 100, 80), (162, 144, 112), (200, 184, 148)], 100))]
SAGE = rampe([(40, 46, 40), (82, 94, 76), (128, 142, 110), (172, 186, 146), (212, 222, 184), (240, 244, 218)], 140)
PAPIER_BLEU = rampe([(16, 24, 58), (30, 48, 104), (52, 80, 148), (88, 120, 186), (140, 170, 220)], 120)

EW, EH = 32, 46
# les rayons : le dessus du meuble (y 1 à 3), sa corniche (y 4) ; les montants (x 1-2 et 29-30) ; trois casiers, chacun
# fermé en bas par une tablette (son dessus, 2 rangées, puis son chant)
RX0, RX1 = 1, 30
TAB = (12, 20)          # le dessus des deux tablettes des rayons (le casier du bas est fermé par le plateau de l'établi)
PL0, PL1 = 28, 33       # le plateau de l'établi (6 rangées : 10 px de profondeur)
CE0, CE1 = 34, 35       # sa ceinture
FA0, FA1 = 36, 45       # sa face (le bas de la case)


def rayons(t):
    """Le meuble des rayons : son dessus, sa corniche, ses montants, le fond des casiers dans l'ombre, les tablettes."""
    # le dessus du meuble (3 rangées : 5 px de profondeur), plus clair vers l'avant ; la corniche au soleil
    for y in range(1, 4):
        for x in range(RX0, RX1 + 1):
            u = (x - RX0) / (RX1 - RX0)
            t.put(x, y, ton(CHENE[1], 0.62 + 0.08 * (y - 1) - 0.22 * u + 0.04 * bruit(x // 3, y, 301) - (0.10 if y == 1 else 0)))
    for x in range(RX0, RX1 + 1):
        u = (x - RX0) / (RX1 - RX0)
        t.put(x, 4, ton(CHENE[0], 0.50 - 0.22 * u + 0.03 * bruit(x, 4, 302)))
    # le fond des casiers : des planches verticales dans l'ombre, plus sombres sous chaque tablette et dans les angles
    hauts = (5, TAB[0] + 3, TAB[1] + 3)
    bas = (TAB[0] - 1, TAB[1] - 1, PL0 - 1)
    for k, (ya, yb) in enumerate(zip(hauts, bas)):
        for y in range(ya, yb + 1):
            for x in range(RX0 + 2, RX1 - 1):
                u = (x - RX0 - 2) / (RX1 - RX0 - 4)
                g = (y - ya) / max(1, yb - ya)
                lum = 0.34 - 0.10 * u + 0.06 * g - 0.14 * max(0.0, 1 - (y - ya) / 2.5) + 0.03 * bruit(x, y // 2, 303 + k)
                if (x - RX0) % 6 == 0:
                    lum -= 0.07                                             # le joint des planches du fond
                lum -= 0.08 * max(0.0, 1 - (x - RX0 - 2) / 2.0) + 0.10 * max(0.0, 1 - (RX1 - 2 - x) / 2.5)
                c = ton(CHENE[(k + x // 6) % 3], lum)
                t.put(x, y, melange(c, ton(FRAIS, 0.5), 0.22 + 0.18 * (1 - g)))   # (l'ombre froide du fond)
    # les montants : la face gauche au jour, la droite dans l'ombre
    for y in range(5, PL0):
        g = (y - 5) / (PL0 - 5)
        for x, lum in ((RX0, 0.70), (RX0 + 1, 0.56), (RX1 - 1, 0.34), (RX1, 0.24)):
            t.put(x, y, ton(CHENE[0], lum - 0.08 * g + 0.03 * bruit(x, y // 2, 307)))
    # les deux tablettes : leur dessus (2 rangées, plus clair vers l'avant), leur chant, l'ombre dessous
    for k, y0 in enumerate(TAB):
        for y in (y0, y0 + 1):
            for x in range(RX0 + 2, RX1 - 1):
                u = (x - RX0 - 2) / (RX1 - RX0 - 4)
                t.put(x, y, ton(CHENE[(k + 2) % 3], 0.54 + 0.12 * (y - y0) - 0.22 * u + 0.04 * bruit(x // 2, y, 311 + k)))
        for x in range(RX0 + 2, RX1 - 1):
            u = (x - RX0 - 2) / (RX1 - RX0 - 4)
            t.put(x, y0 + 2, ton(CHENE[(k + 2) % 3], 0.40 - 0.18 * u + 0.03 * bruit(x, y0, 313 + k)))


def bocal(t, cx, ybas, r, h, R, cap, graine):
    """Un bocal posé (son pied à `ybas`) : le verre (le bord, un reflet chaud à gauche), sa matière (des morceaux,
    plus sombre à droite et au pied), l'air sous le couvercle ; le couvercle de toile vu d'en haut (une ellipse
    raccourcie, à carreaux) et sa jupe, la ficelle."""
    ry = max(1.0, r * 0.45)
    yd = ybas - h - ry + 0.5                     # le centre du dessus
    T1, T2 = cap
    for x in range(int(cx - r) - 1, int(cx + r) + 2):
        dx = (x + 0.5 - cx) / r
        if abs(dx) > 1:
            continue
        b = ry * math.sqrt(max(0.0, 1 - dx * dx))
        for y in range(int(yd - ry) - 1, ybas + 1):
            yy = y + 0.5
            if abs(yy - yd) <= b:                                           # le dessus du couvercle
                carreau = (x + y + graine) % 2 == 0
                lum = 0.80 - 0.24 * (dx + 1) / 2 - 0.10 * (yy - yd + b) / max(0.5, 2 * b) + 0.04 * bruit(x, y, graine)
                t.put(x, y, ton(T1 if carreau else T2, lum))
            elif yd < yy <= yd + b + 1.2:                                   # la jupe de toile, la ficelle
                lum = 0.50 - 0.28 * (dx + 1) / 2 + 0.03 * bruit(x, y, graine + 1)
                t.put(x, y, ton(BOUCHON, 0.66 - 0.3 * (dx + 1) / 2) if yy > yd + b + 0.6 else ton(T1, lum))
            elif yd + b + 1.2 < yy <= ybas + 0.5:                           # le verre et ce qu'il contient
                g = (yy - yd) / (ybas + 0.5 - yd)
                bord = abs(dx) > 0.74
                air = yy < yd + b + 2.4
                if bord:
                    c = ton(VERRE, 0.62 - 0.34 * (dx + 1) / 2 - 0.12 * g)
                elif air:
                    c = ton(VERRE, 0.78 - 0.20 * (dx + 1) / 2)
                else:
                    morceau = bruit(x // 2, (y + graine) // 2, graine + 3)
                    lum = 0.62 - 0.30 * (dx + 1) / 2 - 0.18 * g * g + 0.12 * morceau
                    c = ton(R, lum)
                    c = melange(c, ton(VERRE, 0.7), 0.16)                    # (vu à travers le verre)
                if -0.62 < dx < -0.30 and not air and g < 0.86:
                    c = melange(c, (255, 248, 226), 0.42 - 0.2 * g)           # le reflet, chaud
                if yy > ybas - 0.5:
                    c = melange(c, ton(FRAIS, 0.2), 0.35)                      # le pied, dans l'ombre
                t.put(x, y, c)


def bouteille(t, x0, ybas, h, graine):
    """Une bouteille d'huile (3 px de large) : le verre plein d'huile dorée, plus sombre à droite, un reflet ; l'épaule,
    le goulot, le bouchon dont on voit le dessus."""
    for y in range(ybas - h + 3, ybas + 1):
        g = (y - (ybas - h + 3)) / max(1, h - 3)
        for i in range(3):
            lum = (0.80, 0.58, 0.36)[i] - 0.16 * g + 0.04 * bruit(x0 + i, y, graine)
            t.put(x0 + i, y, ton(HUILE, lum))
        if g < 0.7:
            t.put(x0, y, melange(ton(HUILE, 0.86), (255, 252, 230), 0.4))
    t.put(x0, ybas - h + 2, ton(VERRE, 0.70)); t.put(x0 + 1, ybas - h + 2, ton(HUILE, 0.66)); t.put(x0 + 2, ybas - h + 2, ton(VERRE, 0.36))
    t.put(x0 + 1, ybas - h + 1, ton(VERRE, 0.56))
    t.put(x0 + 1, ybas - h, ton(BOUCHON, 0.80))


def sachet(t, x0, ybas, w, h, R, graine):
    """Un sachet de papier plié (le dessus replié, vu d'en haut), ce qu'il contient pointe au bord."""
    for y in range(ybas - h, ybas + 1):
        for x in range(x0, x0 + w):
            u = (x - x0) / max(1, w - 1)
            if y == ybas - h:
                lum = 0.86 - 0.20 * u
            elif y == ybas - h + 1:
                t.put(x, y, ton(R, 0.70 - 0.30 * u + 0.05 * bruit(x, y, graine)))
                continue
            else:
                lum = 0.66 - 0.32 * u - 0.12 * (y - ybas + h) / h + 0.03 * bruit(x, y, graine + 1)
            t.put(x, y, ton(SUCRE if graine % 2 else JUTE[1], lum))


def charger_rayons(t):
    # (le casier du haut : des bocaux ; celui du milieu : l'huile et des bocaux ; celui du bas : des sachets d'épices,
    # des bocaux de marrons)
    for i, (cx, r, h, k, cap) in enumerate(((4.6, 2.2, 3, 0, 0), (9.6, 2.4, 4, 1, 1), (14.8, 2.2, 3, 2, 2),
                                            (19.8, 2.4, 4, 4, 0), (25.2, 2.4, 3, 5, 1))):
        bocal(t, cx, TAB[0] - 1, r, h, CONTENUS[k], TOILES[cap], 321 + 5 * i)
    for i, x0 in enumerate((4, 7, 10)):
        bouteille(t, x0, TAB[1] - 1, 6 - (i % 2), 341 + i)
    for i, (cx, r, h, k, cap) in enumerate(((16.2, 2.2, 3, 0, 1), (21.4, 2.4, 3, 2, 0), (26.2, 2.0, 2, 1, 2))):
        bocal(t, cx, TAB[1] - 1, r, h, CONTENUS[k], TOILES[cap], 351 + 5 * i)
    for i, (x0, w, h, R) in enumerate(((4, 4, 4, EPICE), (9, 3, 3, CURCUMA), (13, 4, 4, EPICE))):
        sachet(t, x0, PL0 - 1, w, h, R, 361 + i)
    for i, (cx, r, h, k, cap) in enumerate(((20.4, 2.4, 3, 3, 2), (26.0, 2.4, 4, 3, 0))):
        bocal(t, cx, PL0 - 1, r, h, CONTENUS[k], TOILES[cap], 371 + 5 * i)


def etabli(t):
    """L'établi devant les rayons : le plateau vu d'en haut, sa ceinture, sa face et ses deux tiroirs."""
    for y in range(PL0, PL1 + 1):
        for x in range(0, EW):
            u = x / (EW - 1)
            v = (y - PL0) / (PL1 - PL0)
            lum = 0.58 + 0.24 * v - 0.22 * u + 0.04 * bruit(x // 3, y, 381) - 0.05 * ((x * 7 + y * 3) % 13 == 0)
            if y == PL0:
                lum -= 0.16                                                   # (l'ombre du pied des rayons)
            if (y - PL0) % 3 == 2:
                lum -= 0.05                                                   # le joint des planches du plateau
            t.put(x, y, ton(CHENE[2 if (y - PL0) // 3 else 1], lum))
    for y in (CE0, CE1):
        for x in range(0, EW):
            u = x / (EW - 1)
            t.put(x, y, ton(CHENE[0], (0.62 if y == CE0 else 0.44) - 0.24 * u + 0.03 * bruit(x, y, 383)))
    for y in range(FA0, FA1 + 1):
        g = (y - FA0) / (FA1 - FA0)
        for x in range(0, EW):
            u = x / (EW - 1)
            lum = 0.46 - 0.24 * u - 0.16 * g * g + 0.04 * bruit(x, y // 2, 385) - 0.05 * ((x * 5 + y) % 9 == 0)
            if x == 0:
                lum += 0.10
            if x == EW - 1:
                lum -= 0.10
            t.put(x, y, ton(CHENE[(x // 11) % 3], lum))
    # les deux tiroirs : leur cadre en creux (le haut et la gauche dans l'ombre, le bas et la droite au jour), le bouton
    for k, (xa, xb) in enumerate(((3, 14), (17, 28))):
        ya, yb = FA0 + 2, FA0 + 6
        for y in range(ya, yb + 1):
            for x in range(xa, xb + 1):
                u = x / (EW - 1)
                if y == ya or x == xa:
                    lum = 0.20 - 0.08 * u
                elif y == yb or x == xb:
                    lum = 0.56 - 0.20 * u
                else:
                    lum = 0.50 - 0.22 * u - 0.06 * (y - ya) / (yb - ya) + 0.04 * bruit(x, y, 387 + k)
                t.put(x, y, ton(CHENE[(k + 1) % 3], lum))
        m = (xa + xb) // 2
        t.put(m, ya + 2, ton(LAITON, 0.86)); t.put(m + 1, ya + 2, ton(LAITON, 0.52))
        t.put(m, ya + 3, ton(LAITON, 0.40)); t.put(m + 1, ya + 3, ton(LAITON, 0.26))
        # (l'étiquette du tiroir : une carte claire)
        for x in range(m - 2, m - 0):
            t.put(x - 2, ya + 1, ton(SUCRE, 0.66 - 0.1 * (x - m + 2)))
    # le pied de l'établi, l'occlusion au sol
    for x in range(0, EW):
        t.put(x, FA1, melange(t.get(x, FA1)[:3], ton(FRAIS, 0.2), 0.45))


def tas(t, cx, cy, rx, ry, R, graine, haut=1.6):
    """Un tas (du sucre, des épices) vu d'en haut : une bosse plus claire en haut à gauche, des grains."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            e = dx * dx + dy * dy
            if e > 1:
                continue
            bosse = haut * (1 - e)
            lum = 0.52 + 0.20 * bosse - 0.18 * dx - 0.14 * dy + 0.07 * bruit(x, y, graine)
            t.put(x, y, ton(R, lum))


def sac_ouvert(t, cx, ybas, r, h, R, graine):
    """Un sac de jute ouvert (son pied à `ybas`) : le flanc (plus sombre à droite et au pied, la trame), le bourrelet
    roulé vu d'en haut (un anneau, clair devant à gauche), dedans le sucre en tas et sa pelle de laiton."""
    ry = r * 0.5
    yd = ybas - h - ry + 0.5
    for x in range(int(cx - r) - 1, int(cx + r) + 2):
        dx = (x + 0.5 - cx) / r
        if abs(dx) > 1:
            continue
        b = ry * math.sqrt(max(0.0, 1 - dx * dx))
        for y in range(int(yd - ry) - 1, ybas + 1):
            yy = y + 0.5
            if abs(yy - yd) <= b:
                ex = (x + 0.5 - cx) / (r - 1.3)
                ey = (yy - yd) / max(0.6, ry - 0.8)
                if ex * ex + ey * ey <= 1:
                    continue                                                  # (le dedans : le tas)
                lum = 0.74 - 0.26 * (dx + 1) / 2 + 0.16 * (yy - yd) / max(0.5, b) + 0.05 * bruit(x, y, graine)
                t.put(x, y, ton(JUTE[0], lum))
            elif yd < yy <= ybas + 0.5:
                g = (yy - yd) / (ybas + 0.5 - yd)
                lum = 0.56 - 0.30 * (dx + 1) / 2 - 0.16 * g * g + 0.05 * bruit(x, y, graine + 1) - (0.05 if (x + y) % 2 else 0)
                if yy < yd + b + 1.0:
                    lum -= 0.12                                               # (l'ombre sous le bourrelet)
                t.put(x, y, ton(JUTE[(x // 3) % 2], lum))
    tas(t, cx - 0.2, yd + 0.1, r - 1.3, max(0.8, ry - 0.7), R, graine + 3)
    # la pelle de laiton plantée dans le tas : son manche, sa cuillère
    px, py = int(cx + 0.6), int(yd - 1)
    t.put(px, py, ton(LAITON, 0.92)); t.put(px + 1, py - 1, ton(LAITON, 0.62)); t.put(px + 2, py - 2, ton(CHENE[0], 0.70))
    t.put(px + 1, py, ton(LAITON, 0.50))


def balance(t, cx, ybas):
    """La balance de laiton : son socle (le dessus, la face), le fléau, ses deux plateaux vus d'en haut, un poids."""
    for y in range(ybas - 2, ybas + 1):
        for x in range(cx - 4, cx + 5):
            u = (x - cx + 4) / 8
            lum = (0.84 - 0.24 * u) if y == ybas - 2 else (0.52 - 0.28 * u - 0.10 * (y - ybas + 1))
            t.put(x, y, ton(LAITON, lum + 0.03 * bruit(x, y, 391)))
    for y in range(ybas - 5, ybas - 2):
        t.put(cx, y, ton(LAITON, 0.70)); t.put(cx + 1, y, ton(LAITON, 0.40))
    for x in range(cx - 5, cx + 7):
        t.put(x, ybas - 5, ton(LAITON, 0.80 - 0.32 * (x - cx + 5) / 11))
    for k, px in enumerate((cx - 4, cx + 5)):
        for y in range(ybas - 8, ybas - 5):
            for x in range(px - 3, px + 4):
                dx, dy = (x + 0.5 - px - 0.5) / 3.4, (y + 0.5 - (ybas - 6.5)) / 1.6
                if dx * dx + dy * dy > 1:
                    continue
                bord = dx * dx + dy * dy > 0.55
                lum = (0.86 - 0.26 * (dx + 1) / 2) if bord else (0.60 - 0.18 * (dx + 1) / 2 + 0.2 * dy)
                t.put(x, y, ton(LAITON, lum + 0.03 * bruit(x, y, 393 + k)))
    # (sur le plateau de droite, un poids de fonte ; sur celui de gauche, du sucre)
    t.put(cx + 5, ybas - 8, ton(NOIR, 0.70)); t.put(cx + 6, ybas - 8, ton(NOIR, 0.40))
    t.put(cx + 5, ybas - 7, ton(NOIR, 0.46)); t.put(cx + 6, ybas - 7, ton(NOIR, 0.26))
    tas(t, cx - 4.3, ybas - 6.8, 1.8, 0.9, SUCRE, 395)


def jatte(t, cx, ybas, r, R, graine):
    """Une jatte de terre : son bord vu d'en haut (un anneau), son flanc, dedans un tas d'épices."""
    ry = r * 0.5
    yd = ybas - 2 - ry + 0.5
    TERRE = rampe([(40, 24, 26), (84, 46, 36), (132, 76, 50), (176, 112, 70), (214, 156, 104), (238, 200, 150)], 120)
    for x in range(int(cx - r) - 1, int(cx + r) + 2):
        dx = (x + 0.5 - cx) / r
        if abs(dx) > 1:
            continue
        b = ry * math.sqrt(max(0.0, 1 - dx * dx))
        for y in range(int(yd - ry) - 1, ybas + 1):
            yy = y + 0.5
            if abs(yy - yd) <= b:
                t.put(x, y, ton(TERRE, 0.76 - 0.26 * (dx + 1) / 2 + 0.03 * bruit(x, y, graine)))
            elif yd < yy <= ybas + 0.5:
                t.put(x, y, ton(TERRE, 0.50 - 0.28 * (dx + 1) / 2 - 0.10 * (yy - yd) / 3 + 0.03 * bruit(x, y, graine + 1)))
    tas(t, cx - 0.2, yd, r - 1.0, max(0.7, ry - 0.5), R, graine + 2, haut=2.0)


def etabli_epicerie():
    t = Toile(EW, EH)
    rayons(t)
    charger_rayons(t)
    etabli(t)
    sac_ouvert(t, 6.0, PL1, 4.6, 3, SUCRE, 401)
    balance(t, 16, PL1 - 1)
    jatte(t, 26.5, PL1, 3.4, EPICE, 411)
    return contour(t.im, OUT)


# ---------- l'enseigne : la planche de la forge (forge.py), coiffée d'un bocal, peinte d'un pain de sucre ----------

def coiffe_bocal(t):
    """Un bocal découpé dans la tôle et peint : son couvercle à carreaux vu d'en haut, la ficelle, le verre et des
    carottes dedans, le reflet."""
    bocal(t, 18.0, 6, 4.2, 4, CONTENUS[0], TOILES[0], 421)


def embleme_pain_de_sucre(t):
    """Peint sous le nom : un pain de sucre (un cône blanc, sa pointe, plus sombre à droite) dans son papier bleu, et un
    piment rouge à côté."""
    cx = 14.0
    for y in range(22, 29):
        demi = 0.5 + (y - 22) * 0.62
        for x in range(int(cx - demi) - 1, int(cx + demi) + 2):
            dx = (x + 0.5 - cx) / max(0.6, demi)
            if abs(dx) > 1:
                continue
            if y >= 26:
                t.put(x, y, ton(PAPIER_BLEU, 0.70 - 0.40 * (dx + 1) / 2 - 0.08 * (y - 26) + 0.03 * bruit(x, y, 431)))
            else:
                t.put(x, y, ton(SUCRE, 0.86 - 0.40 * (dx + 1) / 2 + 0.03 * bruit(x, y, 433)))
    for (x, y, lum) in ((19, 26, 0.80), (20, 26, 0.70), (21, 27, 0.60), (22, 27, 0.50), (23, 26, 0.42)):
        t.put(x, y, ton(EPICE, lum))
    t.put(18, 25, ton(SAGE, 0.30)); t.put(18, 26, ton(SAGE, 0.24))


def main():
    images = {
        'etabli_epicerie': etabli_epicerie(),
        'enseigne_epicerie': enseigne(coiffe_bocal, embleme_pain_de_sucre, SAGE),
    }
    for nom, im in images.items():
        im.save(os.path.join(ASSETS, f'meuble_{nom}.png'), optimize=True)
        print(f'{nom} : {im.width} × {im.height}, {couleurs(im)} couleurs')
    if '--apercu' in sys.argv:
        dossier = sys.argv[sys.argv.index('--apercu') + 1] if len(sys.argv) > sys.argv.index('--apercu') + 1 else '.'
        L = list(images.values()) + [Image.open(os.path.join(ASSETS, f'meuble_{n}.png')).convert('RGBA') for n in ('comptoir', 'cave_affinage', 'enseigne_fromagerie')]
        ap = Image.new('RGBA', (sum(i.width for i in L) + 8 * (len(L) + 1), max(i.height for i in L) + 16), (0, 0, 0, 255))
        px = ap.load()
        for y in range(ap.height):
            for x in range(ap.width):
                px[x, y] = (150, 112, 74, 255) if (x // 4 + y // 16) % 2 else (140, 104, 70, 255)
        x = 8
        for im in L:
            ap.alpha_composite(im, (x, ap.height - 8 - im.height))
            x += im.width + 8
        ap.resize((ap.width * 8, ap.height * 8), Image.NEAREST).save(os.path.join(dossier, 'apercu_epicerie.png'))


if __name__ == '__main__':
    main()
