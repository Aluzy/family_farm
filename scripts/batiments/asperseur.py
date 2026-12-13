#!/usr/bin/env python3
"""L'asperseur de l'arrosage automatique (assets/asperseur.png) : une marguerite de cuivre, vue de haut à 45° comme la
carte. Une tige de cuivre verdi plantée dans une collerette de fonte, deux feuilles, une corolle de huit pétales à
plat autour d'un cœur bombé en laiton ; un des pétales porte la buse. 8 images de 16 × 28 px, une par position de la
corolle (0 : la buse vers la droite, puis tous les 45° dans le sens des aiguilles d'une montre).

Le bas de l'image est le bas de la case ; le pied est planté au centre de l'îlot d'herbe de la case (PIED px plus
haut que le bas, voir scripts/carte/terre_ilot.py) ; le cœur de la fleur est à COEUR px au-dessus du pied. Les gouttes
sont dessinées par la carte (js/carte/ferme/config.js SPRINKLER : `pied` et `h0` reprennent ces deux mesures).

    python3 scripts/batiments/asperseur.py            écrit l'image
    python3 scripts/batiments/asperseur.py --apercu   écrit aussi apercu_asperseur.png (agrandi)
"""
import math
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', 'carte'))
sys.path.insert(0, ICI)
from nuances import bruit, rampe, ton  # noqa: E402
from projets import LAITON, Toile  # noqa: E402

ASSETS = os.path.join(ICI, '..', '..', 'assets')
W, H, N = 16, 28, 8
FOND = 10 / 16
PX, PY = 8.0, H - 8.3            # le pied : le centre de l'îlot d'herbe
CY = 7.5                         # le cœur de la fleur
PIED, COEUR = round(H - PY), round(PY - CY)   # 8 et 12 : repris par SPRINKLER (pied, h0)

CUIVRE = rampe([(46, 20, 26), (110, 48, 34), (170, 86, 50), (214, 132, 78), (240, 184, 126), (252, 226, 180)], 120)
VERDI = rampe([(16, 40, 46), (34, 88, 80), (62, 136, 112), (110, 182, 146), (176, 222, 186), (226, 246, 214)], 120)
FONTE = rampe([(10, 12, 22), (26, 30, 40), (48, 52, 60), (78, 82, 88), (118, 120, 122), (168, 166, 160)], 120)
LAIT = rampe(LAITON, 120)
EAU = rampe([(30, 70, 120), (60, 130, 190), (120, 190, 232), (200, 236, 252)], 120)
TERRE = rampe([(34, 20, 16), (66, 40, 26), (100, 64, 40), (132, 90, 58)], 120)
OR = rampe([(60, 34, 12), (130, 84, 24), (196, 140, 40), (236, 196, 84), (252, 236, 160)], 120)


def proj(a, L):
    """Une longueur L à plat dans la direction a, vue de haut à 45° (la profondeur raccourcie de FOND)."""
    return math.cos(a) * L, math.sin(a) * L * FOND


def ellipse(t, cx, cy, rx, ry, r, base, pente=0.3, s=0, bord=0.1):
    """Un disque à plat (ou bombé) : plus clair en haut à gauche, son bord bas-droit dans l'ombre."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d = u * u + v * v
            if d <= 1:
                tt = base - pente * (u + v) / 2 + 0.03 * bruit(x, y, s)
                tt += -bord if d > 0.62 and u + v > 0 else bord * 0.6 if d > 0.62 and u + v < -0.4 else 0
                t.mettre(x, y, ton(r, tt))


def cylindre(t, cx, rx, ytop, ybot, r, base=0.55, s=0):
    """Une tige debout : éclairée à gauche, ombrée à droite, plus sombre vers le pied."""
    ry = max(0.5, rx * FOND)
    for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
        u = (x + 0.5 - cx) / rx
        if abs(u) > 1:
            continue
        bas = ybot + ry * math.sqrt(max(0, 1 - u * u))
        for y in range(int(ytop), int(bas) + 1):
            if y + 0.5 > bas + 0.3:
                continue
            tt = base - 0.3 * u - 0.16 * u * u + 0.03 * bruit(x, y, s) - 0.12 * (y - ytop) / max(1, bas - ytop)
            t.mettre(x, y, ton(r, tt + (0.1 if -0.85 < u < -0.55 else 0)))


def pied(t, rx=2.6):
    """Le pied planté dans l'herbe : une motte de terre et une collerette de fonte (le dessus clair, le chant avant)."""
    ellipse(t, PX, PY + 0.4, rx + 0.8, (rx + 0.8) * FOND, TERRE, 0.5, 0.4, 50)
    ellipse(t, PX, PY + 0.2, rx, rx * FOND, FONTE, 0.48, 0.3, 51)
    for x in range(int(PX - rx), int(PX + rx) + 1):
        u = (x + 0.5 - PX) / rx
        if abs(u) <= 1:
            t.mettre(x, int(PY + 0.2 + rx * FOND * math.sqrt(1 - u * u)), ton(FONTE, 0.3 - 0.15 * u))
    ellipse(t, PX, PY - 0.2, rx * 0.62, rx * 0.62 * FOND, FONTE, 0.74, 0.3, 52)


def petale(t, cx, cy, b, L, larg, r, base, s):
    """Un pétale à plat vu d'en haut à 45° : du cœur vers la pointe, plus clair vers la lumière, son chant avant sombre."""
    n = max(3, int(L * 2))
    lum = (-math.cos(b) - math.sin(b)) / 2
    for i in range(n + 1):
        f = i / n
        w = larg * math.sin(min(1, f * 1.15) * math.pi) ** 0.7
        for o in (-w, 0, w):
            ox, oy = proj(b + math.pi / 2, o)
            dx, dy = proj(b, L * f)
            x, y = cx + dx + ox, cy + dy + oy
            tt = base + 0.22 * lum + 0.1 * (1 - f) + (0.08 if o < 0 else -0.06 if o > 0 else 0) + 0.03 * bruit(int(x), int(y), s)
            t.mettre(int(round(x)), int(round(y)), ton(r, tt))
    dx, dy = proj(b, L)
    if math.sin(b) > -0.2:
        t.mettre(int(round(cx + dx)), int(round(cy + dy)) + 1, ton(r, base - 0.3))


def feuille(t, y0, sens, long, s):
    """Une feuille de cuivre verdi qui part de la tige, vers l'avant-gauche (sens < 0) ou l'arrière-droite ; sa nervure."""
    b = math.pi * 0.86 if sens < 0 else -math.pi * 0.12
    petale(t, PX, y0, b, long, 1.1, VERDI, 0.6 if sens < 0 else 0.5, s)
    for i in range(1, int(long) - 1):
        dx, dy = proj(b, i)
        t.mettre(int(round(PX + dx)), int(round(y0 + dy)), ton(VERDI, 0.88 if sens < 0 else 0.74))


def image(k):
    t = Toile(W, H)
    a = k * math.pi / 4
    pied(t)
    cylindre(t, PX, 0.9, 9, PY - 0.6, VERDI, 0.5, 53)
    feuille(t, 15, -1, 4.6, 60)
    feuille(t, 12.5, 1, 4.0, 61)
    for p in sorted(range(8), key=lambda p: math.sin(a + p * math.pi / 4)):   # les pétales du fond d'abord
        petale(t, PX, CY, a + p * math.pi / 4, 5.4, 0.9, CUIVRE, 0.68 if p == 0 else 0.6, 62 + p)
    ellipse(t, PX, CY, 2.0, 1.5, OR, 0.6, 0.4, 70)                        # le cœur bombé
    ellipse(t, PX - 0.4, CY - 0.5, 1.2, 0.9, OR, 0.86, 0.3, 71)
    dx, dy = proj(a, 5.6)                                                  # la buse, au bout du pétale porteur
    t.mettre(int(round(PX + dx)), int(round(CY + dy)), ton(LAIT, 1.0))
    ex, ey = proj(a, 1.0)
    t.mettre(int(PX + dx + ex), int(CY + dy + ey), ton(EAU, 0.95))
    t.contour()
    return t.im


def main():
    sheet = Image.new('RGBA', (W * N, H))
    for k in range(N):
        sheet.alpha_composite(image(k), (k * W, 0))
    sheet.save(os.path.join(ASSETS, 'asperseur.png'), optimize=True)
    n = len({p for p in sheet.getdata() if p[3]})
    print(f'assets/asperseur.png : {N} images de {W} × {H} px, {n} couleurs (pied {PIED} px, cœur {COEUR} px)')
    if '--apercu' in sys.argv:
        sheet.resize((W * N * 8, H * 8), Image.NEAREST).save('apercu_asperseur.png')


if __name__ == '__main__':
    main()
