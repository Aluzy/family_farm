#!/usr/bin/env python3
# Trois cadres de fenêtre en bois, dans la méthode de fenetres.py (1 pixel d'art = 2 px à l'écran ; un haut, un corps
# qui se répète tous les 24 pixels d'art, un bas) :
#   - boite_* : la boîte aux lettres d'une maison du village (js/ui/foyer-village.js) : son toit de planches à deux
#     pentes, sa façade, la fente où dépasse une lettre, le drapeau rouge ; dedans, des planches ; en bas, le seuil et
#     le poteau ;
#   - retour_* : « Ravi de te revoir » (js/ui/loop.js) : un panneau de planches pendu à deux cordes, un cœur gravé, du
#     lierre à ses angles ;
#   - evenement_* : « Créer un évènement » (js/ui/invitations.js) : un tableau d'affichage en liège dans son cadre de
#     chêne, des fanions en haut, une tablette en bas (des lettres, un crayon).
# Usage : python3 scripts/ui/fenetres_foyer.py
import math

from fenetres import (CHENE, FER, NOYER, PAPIER, Toile, W, bruit, doux, plancher, rampe, rivet, ton)

P = 24                                          # la période du corps
SAPIN = [rampe([(46, 26, 22), (112, 70, 40), (168, 116, 66), (208, 158, 98), (238, 204, 148)], 160),
         rampe([(42, 26, 24), (104, 66, 42), (158, 110, 66), (200, 152, 96), (232, 198, 144)], 160),
         rampe([(50, 28, 20), (118, 74, 38), (176, 120, 62), (214, 162, 94), (242, 206, 144)], 160)]
ROUGE = rampe([(58, 14, 20), (126, 30, 32), (186, 52, 42), (224, 96, 66), (248, 162, 116)], 120)
LIEGE = rampe([(92, 56, 36), (142, 94, 56), (178, 126, 78), (204, 154, 100), (228, 186, 132)], 140)
FEUILLE = rampe([(16, 40, 34), (34, 76, 44), (66, 116, 52), (118, 160, 66), (186, 206, 104)], 120)
CORDE = rampe([(70, 46, 32), (132, 94, 56), (186, 144, 90), (226, 194, 138)], 100)


def montants(t, y0, y1, R, larg, s):
    """Les deux montants (la gauche éclairée, la droite dans l'ombre), leur fil périodique ; l'ombre qu'ils jettent."""
    for y in range(y0, y1):
        for x in list(range(1, 1 + larg)) + list(range(W - 1 - larg, W - 1)):
            gauche = x < W // 2
            u = x - 1 if gauche else x - (W - 1 - larg)
            g = (0.6 if gauche else 0.44) + 0.05 * math.sin(u * 1.3 + 2 * doux(u, y % P, s, 6, 4)) + 0.025 * bruit(x, y % P, s + 1)
            if u == 0:
                g += 0.16
            elif u == larg - 1:
                g -= 0.24
            t.put(x, y, ton(R[0 if gauche else 1], g))
        for k in range(4):                      # l'occlusion au pied des montants
            t.assombrit(1 + larg + k, y, 0.42 - 0.1 * k)
            t.assombrit(W - 2 - larg - k, y, 0.3 - 0.07 * k)


def traverse(t, y0, h, R, s, clair=0.0):
    """Une traverse vue de face, son dessus raccourci (le premier tiers) puis sa face."""
    d = max(2, h // 3)
    for y in range(y0, y0 + h):
        for x in range(W):
            v = y - y0
            g = (0.84 - 0.03 * v if v < d else 0.56 - 0.02 * (v - d)) + clair
            g += 0.05 * math.sin(v * 1.2 + 2.6 * doux(x, v, s, 10)) + 0.025 * bruit(x, v, s + 1) - 0.06 * x / W
            if v == d:
                g -= 0.2
            if v == h - 1:
                g = 0.14
            t.put(x, y, ton(R[(x // 58) % len(R)], g))


# ---------------------------------------------------------------- la boîte aux lettres
def boite_fond(t, y0, y1, oy, sombre=0.3):
    plancher(t, 1, y0, W - 1, y1, NOYER, 12, 61, 57, py=P, oy=oy)
    for y in range(y0, y1):
        for x in range(1, W - 1):
            t.assombrit(x, y, sombre)
    montants(t, y0, y1, SAPIN, 7, 63)


def feuille_de_papier(t, x0, y0, w, h, s, cachet=True, penche=0.0):
    """Une lettre : le papier, son rabat, le cachet de cire."""
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            yy = y + round((x - x0) * penche)
            u, v = (x - x0) / (w - 1), (y - y0) / (h - 1)
            g = 0.84 - 0.16 * v + 0.03 * bruit(x, y, s)
            pli = abs(u - 0.5) * 2
            if abs(v - (1 - pli) * 0.62) < 0.07:
                g -= 0.34
            if x == x0 or y == y0:
                g = 0.98
            elif x == x0 + w - 1 or y == y0 + h - 1:
                g = 0.36
            t.put(x, yy, ton(PAPIER, g))
    if cachet:
        rivet(t, x0 + w // 2, y0 + round(h * 0.62) + round(w / 2 * penche), ROUGE, 1)


def boite_haut():
    """Le toit à deux pentes (ses bardeaux), le pignon, la plaque du nom, la fente et sa lettre, le drapeau."""
    H = 62
    t = Toile(W, H)
    cx, faite = W // 2 - 4, 2
    x_g, x_d = 0, W - 11                        # (la place du drapeau, à droite)
    demi = cx - x_g
    boite_fond(t, 48, H, (48 - H) % P, 0.36)
    for y in range(10, 48):                     # la façade (sous les pentes du toit)
        for x in range(4, W - 14):
            if y < faite + round(abs(x - cx) / demi * 16) + 2:
                continue
            k = (y - 18) // 10
            v = (y - 18) % 10
            g = 0.62 + 0.05 * bruit(k, 0, 66) + 0.05 * math.sin(v * 1.2 + 2.5 * doux(x, y, 67, 10)) + 0.02 * bruit(x, y, 68)
            g += 0.12 if v == 0 else -0.24 if v == 9 else 0
            g -= 0.1 * x / W
            t.put(x, y, ton(SAPIN[k % 3], g))
    for x in range(x_g, x_d + 1):               # le toit : la tranche suit la pente, les bardeaux au-dessus
        pente = abs(x - cx) / demi
        haut = faite + round(pente * 16)
        gauche = x <= cx
        for y in range(haut, haut + 13):
            v = y - haut
            rang, uu = v // 5, (x + (v // 5) * 6) % 13
            g = (0.74 if gauche else 0.5) - 0.02 * v + 0.05 * bruit(x // 13 + rang * 7, rang, 69) + 0.03 * bruit(x, y, 70)
            g += 0.12 if v % 5 == 0 else -0.16 if v % 5 == 4 else 0
            g -= 0.2 if uu == 0 else 0
            if v >= 11:
                g = 0.22 if v == 12 else 0.4
            t.put(x, y, ton(ROUGE, g))
        for k in range(4):                      # l'ombre du toit sur la façade
            t.assombrit(x, haut + 13 + k, 0.5 - 0.11 * k)
    for x in range(cx - 74, cx + 75):           # la fente, sous la plaque
        for y in range(40, 46):
            g = 0.02 + 0.03 * (y - 40)
            if y == 45:
                g = 0.8
            if y == 40:
                g = 0.12
            t.put(x, y, ton(NOYER[0], g))
    feuille_de_papier(t, cx + 30, 33, 30, 12, 71, penche=-0.06)
    for x in range(cx - 74, cx + 75):
        t.put(x, 45, ton(SAPIN[2], 0.9 - 0.1 * (x - cx + 74) / 150))
    traverse(t, 48, 5, SAPIN, 73)
    # le drapeau levé : sa hampe de fer, sa palette rouge
    for y in range(8, 44):
        t.put(W - 8, y, ton(FER, 0.75))
        t.put(W - 7, y, ton(FER, 0.35))
    for y in range(8, 19):
        for x in range(W - 13, W - 1):
            v = y - 8
            g = 0.66 - 0.025 * v + 0.03 * bruit(x, y, 74) + (0.2 if y == 8 or x == W - 13 else -0.24 if y == 18 or x == W - 2 else 0)
            t.put(x, y, ton(ROUGE, g))
    rivet(t, W - 8, 43, FER, 1)
    t.contour(cotes='hgd')
    return t.save('boite_haut.png')


def boite_corps():
    t = Toile(W, P)
    boite_fond(t, 0, P, 0, 0.36)
    for y in range(P):
        t.put(0, y, (20, 10, 6))
        t.put(W - 1, y, (20, 10, 6))
    return t.save('boite_corps.png')


def boite_bas():
    """Le seuil de la boîte, puis le haut de son poteau et deux touffes d'herbe."""
    H = 40
    t = Toile(W, H)
    boite_fond(t, 0, 8, 0, 0.36)
    traverse(t, 8, 12, SAPIN, 76)
    for x0, y0 in ((8, 14), (W - 9, 14)):
        rivet(t, x0, y0, FER, 0)
    for y in range(20, H - 1):                  # le poteau
        for x in range(W // 2 - 13, W // 2 + 13):
            u = x - W // 2 + 13
            g = 0.62 - 0.012 * u + 0.06 * math.sin(u * 0.9 + 2 * doux(u, y, 77, 6)) + 0.03 * bruit(x, y, 78)
            g += 0.14 if u == 0 else -0.24 if u >= 24 else 0
            t.put(x, y, ton(SAPIN[1], g))
            if y < 25:
                t.assombrit(x, y, 0.5 - 0.09 * (y - 20))
    herbe(t, W // 2, H - 2, 26, 79)
    t.contour(cotes='bgd')
    return t.save('boite_bas.png')


def herbe(t, cx, bas, demi, s):
    """Une touffe d'herbe au pied du poteau."""
    for i in range(-demi, demi + 1):
        h = round((1 - (i / demi) ** 2) * 6 + 4 + 3 * bruit(i, 0, s))
        for k in range(max(1, h)):
            x = cx + i + round(k * 0.25 * bruit(i, 1, s))
            t.put(x, bas - k, ton(FEUILLE, 0.26 + 0.5 * k / max(1, h) + 0.12 * bruit(i, 2, s) - 0.1 * i / demi))


# ---------------------------------------------------------------- « Ravi de te revoir » : le panneau pendu
def retour_fond(t, y0, y1, oy):
    plancher(t, 3, y0, W - 3, y1, SAPIN, 12, 81, 71, py=P, oy=oy)
    for y in range(y0, y1):                     # les bouts des planches, un peu inégaux
        k = ((y - y0 + oy) % P) // 12
        for x in range(3):
            if x >= 1 + (k % 2):
                t.put(x, y, ton(SAPIN[k], 0.74 + 0.05 * bruit(x, y % P, 82)))
                t.put(W - 1 - x, y, ton(SAPIN[k], 0.3 + 0.04 * bruit(x, y % P, 83)))


def lierre(t, x0, y0, sens, bas, s, n=9):
    """Un brin de lierre qui part de l'angle (x0, y0) le long du bord ; `bas` : il pend."""
    for i in range(n):
        x = x0 + sens * round(i * 4.2 + 1.5 * bruit(i, 0, s))
        y = y0 + (round(2.5 * math.sin(i * 1.3)) if not bas else round(abs(math.sin(i * 0.9)) * 3))
        t.put(x, y + 2, ton(FEUILLE, 0.1))
        for dy, l in ((-2, 1), (-1, 3), (0, 3), (1, 2), (2, 1)):
            for dx in range(-l, l + 1):
                g = 0.52 - 0.08 * dx / 3 - 0.07 * dy + 0.12 * bruit(i, 3, s) + 0.05 * bruit(x + dx, y + dy, s)
                if dx == 0:
                    g += 0.16
                if abs(dx) == l and (dy > 0 or dx > 0):
                    g -= 0.24
                t.put(x + dx, y + dy, ton(FEUILLE, g))


def retour_haut():
    H = 58
    t = Toile(W, H)
    haut = 18
    for cx in (26, W - 27):                     # les cordes, torsadées
        for y in range(0, haut + 6):
            for u in range(-2, 2):
                g = 0.62 + 0.24 * math.sin((y + u * 1.5) * 1.35) - 0.12 * (u + 2) / 3
                t.put(cx + u, y, ton(CORDE, g))
    retour_fond(t, haut, H, (haut - H) % P)
    for x in range(1, W - 1):                   # le chant du panneau, vu d'en haut
        for v in range(4):
            g = 0.9 - 0.04 * v + 0.04 * math.sin(x * 0.4 + 2 * doux(x, v, 84, 9)) + 0.02 * bruit(x, v, 85)
            t.put(x, haut + v, ton(SAPIN[2], g))
        t.assombrit(x, haut + 4, 0.3)
    for cx in (26, W - 27):                     # la corde passe dans le panneau : le trou, le nœud
        for dy in range(-3, 4):
            for dx in range(-4, 5):
                d = dx * dx / 16 + dy * dy / 9
                if d <= 1:
                    t.put(cx + dx, haut + 11 + dy, ton(CORDE, 0.68 - 0.1 * dx / 4 - 0.18 * dy / 3 + 0.2 * math.sin((dx + dy) * 1.5)))
        for dx in range(-4, 6):
            t.assombrit(cx + dx, haut + 15, 0.35)
        for y in range(haut, haut + 9):
            for u in range(-2, 2):
                g = 0.6 + 0.24 * math.sin((y + u * 1.5) * 1.35) - 0.12 * (u + 2) / 3
                t.put(cx + u, y, ton(CORDE, g))
    for dy in range(-7, 9):                     # le cœur cloué au milieu du bord haut
        for dx in range(-9, 10):
            X, Y = dx / 8, -dy / 7.4 + 0.25
            f = (X * X + Y * Y - 0.62) ** 3 - 0.9 * X * X * Y ** 3
            if f <= 0:
                bord = (dx + dy) / 16
                g = 0.52 + 0.3 * bord + 0.04 * bruit(dx, dy, 86)
                t.put(W // 2 + dx, haut + 1 + dy, ton(ROUGE, 0.74 - 0.3 * bord + 0.03 * bruit(dx, dy, 87)))
                if f > -0.02:
                    t.put(W // 2 + dx, haut + 1 + dy, ton(ROUGE, 0.92 if bord < 0 else 0.2))
    for dx in range(-6, 7):                     # son ombre sur le panneau
        t.assombrit(W // 2 + dx, haut + 10 - abs(dx), 0.4)
    lierre(t, 3, haut + 1, 1, True, 88, 5)
    lierre(t, W - 4, haut + 1, -1, True, 89, 7)
    t.contour(cotes='hgd')
    return t.save('retour_haut.png')


def retour_corde():
    """La corde seule, qui se répète au-dessus du panneau jusqu'en haut de l'écran (trois torsades en 14 px)."""
    t = Toile(6, 14)
    for y in range(14):
        t.put(0, y, (20, 10, 6))
        t.put(5, y, (20, 10, 6))
        for u in range(-2, 2):
            g = 0.62 + 0.24 * math.sin(y * 3 * 2 * math.pi / 14 + u * 1.5 * 1.35) - 0.12 * (u + 2) / 3
            t.put(3 + u, y, ton(CORDE, g))
    return t.save('retour_corde.png')


def retour_corps():
    t = Toile(W, P)
    retour_fond(t, 0, P, 0)
    for y in range(P):
        k = (y % P) // 12
        t.put(k % 2, y, (20, 10, 6))
        t.put(W - 1 - k % 2, y, (20, 10, 6))
    return t.save('retour_corps.png')


def retour_bas():
    H = 26
    t = Toile(W, H)
    retour_fond(t, 0, 12, 0)
    for x in range(1, W - 1):                   # l'épaisseur du panneau, dans l'ombre
        for v in range(4):
            t.put(x, 12 + v, ton(SAPIN[1], 0.3 - 0.05 * v + 0.03 * bruit(x, v, 90)))
    for cx, cy in ((9, 6), (W - 10, 6)):
        rivet(t, cx, cy, FER, 0)
    lierre(t, 4, 12, 1, False, 91, 11)
    lierre(t, W - 5, 13, -1, False, 92, 6)
    t.contour(cotes='bgd')
    return t.save('retour_bas.png')


# ---------------------------------------------------------------- le tableau d'affichage des évènements
def evenement_fond(t, y0, y1, oy):
    for y in range(y0, y1):
        for x in range(8, W - 8):
            yy = (y - y0 + oy) % P
            g = 0.62 + 0.13 * doux(x, yy, 95, 3, 8) + 0.07 * bruit(x, yy, 96)
            if bruit(x, yy, 97) > 0.93:         # les grains sombres du liège
                g -= 0.3
            elif bruit(x, yy, 98) > 0.93:
                g += 0.16
            t.put(x, y, ton(LIEGE, g))
    montants(t, y0, y1, CHENE, 7, 99)


def evenement_haut():
    """Le cadre de chêne (le titre s'y pose), puis une guirlande de fanions sur le liège."""
    H = 54
    t = Toile(W, H)
    evenement_fond(t, 26, H, (26 - H) % P)
    traverse(t, 1, 27, CHENE, 101)
    for x in range(8, W - 8):
        for k in range(4):
            t.assombrit(x, 28 + k, 0.5 - 0.11 * k)
    couleurs = [ROUGE, PAPIER, rampe([(18, 40, 74), (42, 88, 138), (92, 146, 188), (176, 210, 226)], 100),
                rampe([(110, 66, 18), (196, 134, 40), (240, 190, 84), (254, 232, 158)], 100), FEUILLE]
    def fil(x):
        u = ((x - 8) % 52) / 52
        return 31 + round(18 * u * (1 - u))
    for i in range(12):
        x0 = 13 + i * 13
        for dy in range(11):
            l = 5 - dy // 2
            for dx in range(-l, l + 1):
                x, y = x0 + dx, fil(x0) + 1 + dy
                g = 0.7 - 0.03 * dy - 0.05 * dx / 5 + 0.03 * bruit(x, y, 102)
                if dx == -l:
                    g += 0.12
                elif dx == l:
                    g -= 0.22
                t.put(x, y, ton(couleurs[i % 5], g))
                t.assombrit(x + 1, y + 1, 0.0)
    for x in range(8, W - 8):
        t.put(x, fil(x), ton(CORDE, 0.72 + 0.16 * math.sin(x * 1.6)))
    for x in (8, 60, 112, W - 9):
        rivet(t, x, fil(x), FER, 0)
    t.contour(cotes='hgd')
    return t.save('evenement_haut.png')


def evenement_corps():
    t = Toile(W, P)
    evenement_fond(t, 0, P, 0)
    for y in range(P):
        t.put(0, y, (20, 10, 6))
        t.put(W - 1, y, (20, 10, 6))
    return t.save('evenement_corps.png')


def evenement_bas():
    """La tablette : son dessus, sa face ; deux lettres et un crayon posés dessus."""
    H = 34
    t = Toile(W, H)
    evenement_fond(t, 0, 14, 0)
    for x in range(1, W - 1):
        for k in range(3):
            t.assombrit(x, 11 + k, 0.12 + 0.1 * k)
    traverse(t, 14, 18, CHENE, 104)
    feuille_de_papier(t, 14, 5, 26, 14, 105)
    feuille_de_papier(t, 34, 8, 24, 12, 106)
    jaune = rampe([(96, 58, 18), (188, 126, 34), (240, 188, 78), (255, 232, 160)], 80)
    for i in range(40):                         # le crayon, posé en biais
        x, y = 112 + i, 17 - i // 12
        R = jaune if i < 32 else SAPIN[2] if i < 38 else FER
        if i < 4:
            R = ROUGE
        n = 3 if i < 32 else 2 if i < 36 else 1
        for k in range(n):
            t.put(x, y + k, ton(R, (0.86, 0.6, 0.3)[k]))
        t.assombrit(x + 1, y + n, 0.4)
    t.contour(cotes='bgd')
    return t.save('evenement_bas.png')


if __name__ == '__main__':
    for f in (boite_haut, boite_corps, boite_bas, retour_haut, retour_corde, retour_corps, retour_bas, evenement_haut, evenement_corps, evenement_bas):
        print(f'{f.__name__} : {f()} couleurs')
