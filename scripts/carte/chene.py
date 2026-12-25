#!/usr/bin/env python3
"""Le premier dessin du grand chêne de l'île (le chêne clair, celui d'un gland planté). Le jeu montre maintenant celui de
Gemini (scripts/planches_gemini/retour_nature.py, qui écrit assets/chene_hd.png) : ce script n'écrit qu'un aperçu.

Dessiné en définition double (D px d'image pour 1 px du jeu : 96 px de jeu de large, js/carte/ferme/vegetation.js
PLANTES_HD), vu de haut à 45° comme le reste de la carte :
  - le feuillage en touffes rondes, chacune modelée (le haut et la gauche éclairés, le bas et la droite dans l'ombre)
    et prise dans sa propre rampe de verts (les ombres vers le bleu froid, les lumières vers le jaune chaud), un grain
    de feuilles, l'occlusion entre les touffes et sous la couronne ;
  - le tronc et ses deux maîtresses branches, ronds (la gauche éclairée), l'écorce striée, assombris sous la couronne ;
  - des touffes d'herbe au pied, qui cachent les racines ;
  - un contour sombre d'un pixel, de la teinte de ce qu'il borde ; pas d'ombre au sol (la scène la peint).

    python3 scripts/carte/chene.py
"""
import math
import os

from PIL import Image

from nuances import bruit, rampe, ton

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', '..', 'apercu_chene.png')
D = 2                     # (la définition : 2 px d'image pour 1 px du jeu)
L, H = 96 * D, 102 * D    # (l'image ; le pied, au bas du tronc, à la rangée PIED)
PIED = 99 * D
LUM = (-0.55, -0.62, 0.56)
n = math.sqrt(sum(c * c for c in LUM))
LUM = tuple(c / n for c in LUM)

FEUILLES = [rampe([(16, 34, 42), (24, 58, 50), (40, 90, 52), (70, 124, 54), (120, 162, 62), (186, 204, 100)], 140),
            rampe([(18, 36, 46), (26, 62, 56), (44, 96, 58), (78, 130, 58), (130, 170, 70), (196, 210, 112)], 140),
            rampe([(14, 32, 38), (22, 54, 44), (38, 84, 46), (66, 118, 48), (112, 154, 56), (176, 196, 92)], 140),
            rampe([(20, 36, 44), (30, 64, 52), (50, 100, 52), (88, 136, 56), (142, 176, 72), (204, 214, 118)], 140)]
ECORCE = rampe([(34, 22, 30), (58, 38, 36), (88, 60, 44), (122, 88, 58), (156, 120, 80), (190, 156, 110)], 120)
HERBE = [rampe([(20, 50, 40), (36, 86, 46), (70, 130, 52), (132, 178, 74), (192, 214, 116)], 100),
         rampe([(22, 54, 44), (40, 92, 50), (80, 138, 56), (146, 186, 82), (204, 220, 126)], 100)]

# (les touffes du feuillage, en px du jeu : (x, y, rayon), du fond vers l'avant)
TOUFFES = [(48, 13, 13), (33, 17, 12), (63, 17, 12), (21, 29, 12), (75, 29, 12), (48, 27, 15), (35, 32, 12),
           (61, 32, 12), (13, 44, 10), (83, 44, 10), (30, 44, 13), (66, 44, 13), (48, 46, 13), (20, 57, 11),
           (76, 57, 11), (36, 56, 9), (60, 56, 9)]


def dessiner():
    px = [[None] * L for _ in range(H)]      # (la couleur)
    qui = [[-1] * L for _ in range(H)]       # (la touffe de chaque pixel du feuillage ; -2 le bois ; -3 l'herbe)

    # le tronc : de 16 px du jeu au pied à 9 sous la couronne
    for y in range(40 * D, PIED + 1):
        f = (PIED - y) / (PIED - 40 * D)
        demi = (8 - 3.6 * f ** 0.6) * D + (1.5 * D * (1 - f) ** 6)
        cx = 48 * D + math.sin(f * 2.4) * 1.2 * D
        for x in range(int(cx - demi), int(cx + demi) + 1):
            u = (x - cx) / demi
            if abs(u) > 1:
                continue
            t = 0.42 - 0.38 * u + 0.18 * math.sqrt(max(0, 1 - u * u))
            t += 0.10 * bruit(x, y // (3 * D), 7)                       # (les stries de l'écorce)
            if bruit(x // D, 0, 9) > 0.55:
                t -= 0.16 + 0.06 * bruit(x, y, 3)                       # (les crevasses)
            t -= 0.30 * max(0, (66 * D - y) / (26 * D))                 # (l'ombre de la couronne)
            px[y][x], qui[y][x] = ton(ECORCE, t), -2

    # les deux maîtresses branches, qui partent dans la couronne
    for (x0, y0, x1, y1, r0, r1) in [(46, 74, 32, 52, 3.6, 2.0), (50, 72, 65, 50, 3.4, 1.8), (48, 70, 48, 50, 3.0, 2.0)]:
        x0, y0, x1, y1, r0, r1 = x0 * D, y0 * D, x1 * D, y1 * D, r0 * D, r1 * D
        lg = math.hypot(x1 - x0, y1 - y0)
        nx, ny = -(y1 - y0) / lg, (x1 - x0) / lg
        for y in range(int(min(y0, y1) - r0), int(max(y0, y1) + r0) + 1):
            for x in range(int(min(x0, x1) - r0), int(max(x0, x1) + r0) + 1):
                s = max(0, min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / lg ** 2))
                r = r0 + (r1 - r0) * s
                d = (x - x0 - s * (x1 - x0)) * nx + (y - y0 - s * (y1 - y0)) * ny
                if abs(d) > r or math.hypot(x - x0 - s * (x1 - x0), y - y0 - s * (y1 - y0)) > r:
                    continue
                u = d / r * (1 if nx > 0 else -1)
                t = 0.40 - 0.34 * u + 0.08 * bruit(x, y // 3, 5) - 0.30 * max(0, (66 * D - y) / (26 * D))
                px[y][x], qui[y][x] = ton(ECORCE, t), -2

    # le feuillage
    for i, (cx, cy, r) in enumerate(TOUFFES):
        cx, cy, r = cx * D, cy * D, r * D
        ramp = FEUILLES[(i * 3 + 1) % len(FEUILLES)]
        phase = i * 1.7
        for y in range(int(cy - r * 1.25), int(cy + r * 1.25) + 1):
            for x in range(int(cx - r * 1.25), int(cx + r * 1.25) + 1):
                if not (0 <= x < L and 0 <= y < H):
                    continue
                dx, dy = (x - cx) / r, (y - cy) / r
                a = math.atan2(dy, dx)
                bord = 1 + 0.10 * math.sin(a * 7 + phase) + 0.06 * math.sin(a * 13 + phase * 2) \
                    + 0.05 * bruit(x // D, y // D, i)
                d2 = dx * dx + dy * dy
                if d2 > bord * bord:
                    continue
                dx, dy = dx / bord, dy / bord
                nz = math.sqrt(max(0, 1 - dx * dx - dy * dy))
                lam = dx * LUM[0] + dy * LUM[1] + nz * LUM[2]
                t = 0.10 + 0.80 * max(0, lam)
                t += 0.13 * bruit(x // (2 * D), y // (2 * D), 11 + i)    # (le grain des feuilles, par bouquets)
                t += 0.05 * bruit(x, y, 31)
                if lam > 0.55 and bruit(x // D, y // D, 41) > 0.55:
                    t += 0.14                                           # (les feuilles qui prennent le soleil)
                if lam < 0.15 and bruit(x // D, y // D, 43) > 0.6:
                    t -= 0.12                                           # (les trous d'ombre)
                t -= 0.22 * max(0, (y - 44 * D) / (28 * D))             # (le dessous de la couronne)
                px[y][x], qui[y][x] = ton(ramp, t), i

    # l'occlusion : le fond d'une touffe, juste au-dessus d'une touffe plus en avant
    for y in range(H - 3 * D):
        for x in range(L - D):
            i = qui[y][x]
            if i < 0:
                continue
            for k in range(1, 2 * D + 1):
                j = qui[y + k][x]
                if j > i:
                    r, g, b = px[y][x]
                    f = 0.70 + 0.12 * (k - 1) / (2 * D)
                    px[y][x] = (round(r * f * 0.95), round(g * f), round(b * f * 1.05 + 4))
                    break

    # l'herbe au pied : des brins qui cachent le bas du tronc
    for k in range(70):
        bx = 48 * D + (bruit(k, 1, 51) * 15 + bruit(k, 2, 52) * 4) * D
        if abs(bx - 48 * D) > 17 * D:
            continue
        base = PIED + int(abs(bruit(k, 3, 53)) * 1.5 * D)
        loin = abs(bx - 48 * D) / (17 * D)
        hb = (4 + 5 * (1 - loin) + 2 * bruit(k, 4, 54)) * D
        pente = bruit(k, 5, 55) * 0.5 + (bx - 48 * D) / (60 * D)
        ramp = HERBE[k % 2]
        larg = 1.4 * D
        for j in range(int(hb)):
            h = j / hb
            xc = bx + pente * j * h
            w = larg * (1 - h) + 0.5
            for x in range(int(xc - w), int(xc + w) + 1):
                y = base - j
                if 0 <= x < L and 0 <= y < H:
                    u = (x - xc) / max(w, 0.5)
                    t = 0.18 + 0.62 * h - 0.18 * u + 0.06 * bruit(x, y, 57)
                    px[y][x], qui[y][x] = ton(ramp, t), -3

    # le contour : un pixel, de la teinte (très assombrie) de ce qu'il borde
    img = Image.new('RGBA', (L, H), (0, 0, 0, 0))
    for y in range(H):
        for x in range(L):
            if px[y][x] is not None:
                img.putpixel((x, y), px[y][x] + (255,))
                continue
            voisins = [px[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                       if 0 <= x + dx < L and 0 <= y + dy < H and px[y + dy][x + dx] is not None]
            if voisins:
                r, g, b = voisins[0]
                img.putpixel((x, y), (round(r * 0.32 + 4), round(g * 0.30 + 6), round(b * 0.34 + 10), 255))
    return img


if __name__ == '__main__':
    im = dessiner()
    im.save(SORTIE)
    print(f'apercu_chene.png : {im.width} × {im.height}, {len({c for c in im.getdata() if c[3]})} couleurs')
