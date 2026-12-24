#!/usr/bin/env python3
"""Les fenêtres des lieux du village : les six commerces, la banque de graines, la mairie, l'école et le Silo, chacune dans la
matière de son lieu, comme les fenêtres des blocs (scripts/ui/fenetres.py, dont ce script reprend la toile, les
matières et les aides). Un cadre en morceaux, dans assets/ui :
  lieu_<lieu>_haut.png    (172 × 32 : le titre et les boutons s'y posent),
  lieu_<lieu>_corps.png   (172 × P : se répète vers le bas sans couture, P divise la hauteur du motif),
  lieu_<lieu>_bas.png     (172 × hb),
  lieu_<lieu>_panneau.png (32 × 32 : une bordure à 9 morceaux de 8, les cartes ; son milieu se répète tous les 16),
  lieu_<lieu>_case.png    (24 × 24 : une case d'objet, vue d'en haut).
Un pixel d'art fait 2 px à l'écran ; la largeur est celle de la sacoche (172, 344 px), les bords font 9.
Le CSS : css/jeu.css (« Les fenêtres des lieux ») ; les fenêtres : js/ui/stage-windows.js (`cadre`).
Lancer : python3 scripts/ui/fenetres_lieux.py (affiche le nombre de couleurs de chaque morceau)."""
import math
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
sys.path.insert(0, os.path.join(ICI, '..', 'carte'))
import fenetres as F  # noqa: E402
from fenetres import (Toile, W, bruit, doux, rampe, ton, arrondi, famille, plancher, rivet, plaque, creux,  # noqa: E402
                      pierres, lueur, planche_ton, FO_P, CHENE, FER, LAITON, VERRE, PIERRE, BRIQUE, FONTE,
                      LUEUR, ACAJOU, CHROME)

B = 9                       # l'épaisseur des bords
CONTOUR = (20, 10, 6)
CHAUD, FROID = (255, 232, 190), (10, 14, 34)

# ---------------------------------------------------------------- des matières de plus
PIN = famille([(48, 26, 16), (120, 74, 38), (186, 134, 76), (226, 184, 122), (248, 222, 170)], s=41)
SAPIN = famille([(58, 36, 22), (138, 94, 52), (204, 158, 98), (236, 204, 146), (252, 236, 196)], s=42, k=4, d=5)
ENDUIT = rampe([(120, 100, 80), (196, 176, 146), (230, 214, 184), (246, 236, 214), (255, 250, 236)], 140)
FARINE = (252, 248, 236)
OSIER = rampe([(54, 32, 14), (122, 80, 36), (184, 132, 66), (226, 180, 104), (248, 220, 156)], 140)
BLEU_F = rampe([(16, 28, 70), (36, 66, 138), (70, 110, 186), (130, 168, 220), (196, 216, 244)], 140)
ROSE = rampe([(70, 20, 40), (150, 60, 90), (206, 118, 146), (238, 176, 194), (252, 222, 230)], 140)
LAVANDE = rampe([(40, 30, 70), (96, 80, 150), (150, 136, 200), (196, 186, 232), (232, 228, 250)], 140)
BLEU_P = famille([(16, 28, 52), (40, 70, 110), (74, 116, 160), (120, 162, 200), (180, 210, 232)], s=45, k=3)
ROUGE = rampe([(50, 8, 10), (120, 24, 24), (184, 50, 40), (226, 98, 76), (250, 170, 140)], 120)
VERT_A = rampe([(16, 50, 28), (40, 104, 56), (80, 160, 90), (146, 210, 140), (210, 244, 200)], 120)
CREME = rampe([(120, 104, 80), (206, 188, 150), (240, 226, 192), (252, 246, 226)], 120)
KRAFT = rampe([(88, 58, 30), (152, 108, 62), (196, 152, 98), (224, 190, 138), (242, 218, 176)], 140)
SEYES = rampe([(150, 150, 160), (224, 226, 232), (246, 246, 248), (255, 255, 255)], 80)
CARTON = rampe([(14, 26, 60), (32, 58, 120), (58, 94, 168), (102, 140, 206), (164, 196, 236)], 140)
OR = rampe([(70, 40, 10), (150, 100, 24), (214, 166, 52), (246, 214, 120), (255, 246, 204)], 120)


FOND_K = 10 / 16          # la profondeur vue d'en haut
HAUT_K = 14 / 16          # la hauteur vue de face


# ---------------------------------------------------------------- l'assemblage d'un cadre
class Cadre:
    """Un cadre : `fond(t, x0, y0, x1, y1, oy)` (le dedans, périodique de P), `bords(t, y0, y1, oy)` (les deux côtés,
    périodiques de P), `haut(t)` (32 de haut, par-dessus), `bas(t, h)` (par-dessus le fond et les bords), `panneau(t)`,
    `case(t)` ; `hb` : la hauteur du bas."""

    def __init__(self, nom, P, fond, bords, haut, bas, hb, panneau, case):
        self.nom, self.P, self.fond, self.bords = nom, P, fond, bords
        self.f_haut, self.f_bas, self.hb, self.f_panneau, self.f_case = haut, bas, hb, panneau, case

    def morceaux(self):
        out = {}
        t = Toile(W, 32)
        self.fond(t, B, 0, W - B, 32, 0)
        self.bords(t, 0, 32, 0)
        self.f_haut(t)
        out['haut'] = t.save(f'{self.nom}_haut.png')
        t = Toile(W, self.P)
        self.fond(t, B, 0, W - B, self.P, 0)
        self.bords(t, 0, self.P, 0)
        out['corps'] = t.save(f'{self.nom}_corps.png')
        t = Toile(W, self.hb)
        self.fond(t, B, 0, W - B, self.hb, 0)
        self.bords(t, 0, self.hb, 0)
        self.f_bas(t, self.hb)
        out['bas'] = t.save(f'{self.nom}_bas.png')
        t = Toile(32, 32)
        self.f_panneau(t)
        out['panneau'] = t.save(f'{self.nom}_panneau.png')
        t = Toile(24, 24)
        self.f_case(t)
        out['case'] = t.save(f'{self.nom}_case.png')
        return out


def ombre_bords(t, y0, y1, xg=B, xd=W - B, k=0.35):
    """L'ombre portée par les bords sur le fond (plus sombre au pied des montants, froide)."""
    for y in range(y0, y1):
        for i in range(3):
            t.assombrit(xg + i, y, k * (1 - i / 3))
            t.assombrit(xd - 1 - i, y, k * 0.8 * (1 - i / 3))


def contour_v(t, y0, y1):
    for y in range(y0, y1):
        t.put(0, y, CONTOUR)
        t.put(W - 1, y, CONTOUR)


def poutre_h(t, y0, h, R, s, dessus=2):
    """Une poutre (ou une planche) sur toute la largeur : son dessus clair (dessus rangées), sa face, son ombre."""
    for y in range(y0, y0 + h):
        for x in range(W):
            v = y - y0
            Rk = R[(x // 40 + s) % len(R)] if isinstance(R[0], list) else R
            if v < dessus:
                g = 0.78 - 0.06 * v + 0.03 * bruit(x, y, s)
            else:
                g = 0.52 - 0.22 * (v - dessus) / max(1, h - dessus) + 0.05 * math.sin(x * 0.23 + 3 * doux(x, v, s, 8)) + 0.03 * bruit(x, y, s + 1)
            if x < 2:
                g += 0.08
            if x > W - 3:
                g -= 0.12
            t.put(x, y, ton(Rk, g))
    for x in range(W):
        t.put(x, y0 - 1, CONTOUR) if y0 > 0 else None
        t.put(x, y0 + h, CONTOUR)
        for i in range(1, 3):
            t.assombrit(x, y0 + h + i, 0.3 / i)


def panneau_base(t, f, bord, R_bord, r=3, s=0):
    """Un panneau à 9 morceaux : `f(x, y)` → couleur du milieu (périodique de 16), un bord de `bord` px en `R_bord`
    (biseau : haut gauche clair, bas droit sombre), coins arrondis, contour."""
    n = 32
    for y in range(n):
        for x in range(n):
            if not arrondi(x, y, 0, 0, n - 1, n - 1, r):
                continue
            if x < bord or y < bord or x >= n - bord or y >= n - bord:
                d = min(x, y, n - 1 - x, n - 1 - y)
                haut_g = (x < bord and x <= y and x <= n - 1 - y) or (y < bord and y <= x and y <= n - 1 - x)
                g = (0.74 if haut_g else 0.36) - 0.06 * d / max(1, bord) + 0.03 * bruit(x, y, s)
                t.put(x, y, ton(R_bord, g))
            else:
                t.put(x, y, f(x, y))
                # (l'occlusion sous le bord du haut et à gauche)
                k = max(0, 1 - (y - bord) / 3) * 0.25 + max(0, 1 - (x - bord) / 3) * 0.12
                t.assombrit(x, y, k)
    t.contour()


def case_base(t, R, fond=0.32, s=0):
    creux(t, 0, 0, 24, 24, R, fond=fond, s=s)
    t.contour()


def ellipse(t, cx, cy, rx, ry, f):
    """Remplit une ellipse ; f(u, v) → couleur ou None (u, v dans -1..1)."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            u, v = (x - cx) / max(0.5, rx), (y - cy) / max(0.5, ry)
            if u * u + v * v <= 1:
                c = f(u, v, x, y)
                if c:
                    t.put(x, y, c)


def cylindre(t, cx, ybas, r, h, R, dessus=None, s=0, Rd=None):
    """Un cylindre debout vu à 45° : sa face (éclairée à gauche), son dessus (une ellipse raccourcie) ; `dessus(u, v,
    x, y)` peint l'intérieur (l'eau, le contenu), sinon le dessus plein en `Rd`."""
    ry = max(1.5, r * FOND_K)
    hh = round(h * HAUT_K)
    ytop = ybas - hh
    for y in range(ytop, ybas + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            u = (x - cx) / r
            if abs(u) > 1:
                continue
            g = 0.62 - 0.34 * (u + 1) / 2 + 0.1 * math.exp(-((u + 0.45) ** 2) * 10) + 0.03 * bruit(x, y, s) + 0.03 * doux(x, y, s + 1, 4)
            g -= 0.08 * (y - ytop) / max(1, hh)
            t.put(x, y, ton(R, g))
    # le bas arrondi
    for x in range(int(cx - r), int(cx + r) + 1):
        u = (x - cx) / r
        if abs(u) <= 1:
            yb = ybas + ry * math.sqrt(max(0, 1 - u * u))
            for y in range(ybas, int(yb) + 1):
                g = 0.5 - 0.3 * (u + 1) / 2 + 0.03 * bruit(x, y, s)
                t.put(x, y, ton(R, g - 0.08))
    Rd = Rd or R
    ellipse(t, cx, ytop, r, ry, dessus or (lambda u, v, x, y: ton(Rd, 0.8 - 0.12 * v - 0.08 * u + 0.03 * bruit(x, y, s + 2) if u * u + v * v < 0.72 else 0.92 if v < 0 else 0.5)))
    return ytop, ry


def boite(t, x0, ybas, w, h, p, Rf, Rd=None, s=0, face=None, dessus=None):
    """Un pavé vu à 45° : son dessus (p × 10/16 rangées) au-dessus de sa face (h × 14/16) ; biseau et contour à part."""
    hh, pp = round(h * HAUT_K), round(p * FOND_K)
    Rd = Rd or Rf
    for y in range(ybas - hh - pp, ybas):
        for x in range(x0, x0 + w):
            u = x - x0
            if y < ybas - hh:
                v = y - (ybas - hh - pp)
                c = dessus(u, v, x, y) if dessus else ton(Rd, 0.8 - 0.06 * v / max(1, pp) + 0.03 * bruit(x, y, s) + (0.06 if u == 0 else -0.08 if u == w - 1 else 0))
            else:
                v = y - (ybas - hh)
                c = face(u, v, x, y) if face else ton(Rf, 0.52 - 0.14 * v / max(1, hh) + 0.03 * bruit(x, y, s + 1) + (0.08 if u <= 1 else -0.14 if u >= w - 2 else 0))
            if c:
                t.put(x, y, c)
    return ybas - hh - pp


def ombre_sol(t, cx, cy, rx, ry, k=0.35):
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d < 1:
                t.assombrit(x, y, k * (1 - d))


def sprite(t, dessin, ox, oy):
    """Dessine sur une toile à part puis la pose avec son contour (le contour d'un pixel autour de l'objet)."""
    o = Toile(t.w, t.h)
    dessin(o)
    o.contour()
    for y in range(o.h):
        for x in range(o.w):
            p = o.px[x, y]
            if p[3]:
                t.put(x + ox, y + oy, p[:3])


def bords_bois(R, s, P, clair=0.0, R2=None):
    """Deux montants de bois (lattes verticales), le gauche éclairé, le droit dans l'ombre ; périodiques de P."""
    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            for x in list(range(B)) + list(range(W - B, W)):
                d = x >= W - B
                u = x if not d else x - (W - B)
                Rk = (R2 or R)[(u // 5 + d) % len(R)] if isinstance(R[0], list) else R
                g = 0.56 + clair + 0.05 * math.sin(u * 1.3 + 2 * doux(u + d * 50, yy, s, 6, P // 2 if P % 2 == 0 else None)) + 0.025 * bruit(x, yy, s)
                if u == 0:
                    g += 0.16
                elif u == B - 1:
                    g -= 0.22
                elif u == B - 2:
                    g -= 0.08
                g += -0.12 if d else 0.04
                t.put(x, y, ton(Rk, g))
        contour_v(t, y0, y1)
    return bords


def bords_pierre(s, P):
    def bords(t, y0, y1, oy):
        tmp = Toile(W, y1 - y0)
        pierres(tmp, 0, 0, B, y1 - y0, s, oy=oy, py=P)
        pierres(tmp, W - B, 0, W, y1 - y0, s + 3, oy=oy, py=P)
        for y in range(y1 - y0):
            for x in list(range(B)) + list(range(W - B, W)):
                p = tmp.px[x, y]
                if p[3]:
                    t.put(x, y0 + y, p[:3])
                    if x >= W - B:
                        t.assombrit(x, y0 + y, 0.2)
                    elif x < 2:
                        t.melange(x, y0 + y, CHAUD, 0.15)
        contour_v(t, y0, y1)
    return bords


def fond_planches(R, larg, s, P, joints=60, ombre=True, eclaire=0.0):
    def fond(t, x0, y0, x1, y1, oy):
        plancher(t, x0, y0, x1, y1, R, larg, s, joints, py=P, oy=oy)
        if eclaire:
            for y in range(y0, y1):
                for x in range(x0, x1):
                    t.melange(x, y, CHAUD if eclaire > 0 else FROID, abs(eclaire))
        if ombre:
            ombre_bords(t, y0, y1)
    return fond


def pied(t, h):
    contour_v(t, 0, h)
    for x in range(W):
        t.put(x, h - 1, CONTOUR)


def tete_plaque(t, R, y0=0, h=28, s=0, rivets=None, dessus=3):
    """Le haut : une large planche (ou plaque) en travers, son dessus clair, son ombre portée sur le fond."""
    poutre_h(t, y0, h, R, s, dessus=dessus)
    if rivets:
        for x in range(6, W, rivets):
            rivet(t, x, y0 + h // 2 + 1, FER, 0)


def meule(o, cx, yb, r, h, s, croute=KRAFT, pate=CREME, entamee=False):
    """Une meule de fromage debout vue à 45° : sa croûte, son dessus ; `entamee` : la pâte d'une part coupée."""
    ytop, ry = cylindre(o, cx, yb, r, h, croute, s=s, Rd=croute)
    ellipse(o, cx, ytop, r - 1, ry - 0.6, lambda u, v, x, y: ton(croute, 0.8 - 0.15 * v - 0.06 * u + 0.03 * bruit(x, y, s + 3)) if u * u + v * v > 0.7 else ton(croute, 0.74 - 0.1 * v + 0.04 * doux(x, y, s, 2)))
    if entamee:
        for y in range(ytop - 2, yb + 2):
            for x in range(cx, cx + r + 1):
                if o.pris(x, y) and (x - cx) > (y - ytop) * 0.9:
                    o.put(x, y, ton(pate, 0.84 - 0.1 * (y - ytop) / max(1, yb - ytop) - (0.15 if bruit(x, y, s + 7) > 0.75 else 0)))


def etagere(t, y, R, s, hface=4):
    """Une planche d'étagère sur toute la largeur : son dessus (3 rangées), sa face, son ombre dessous."""
    for yy in range(y, y + 3 + hface):
        for x in range(B, W - B):
            v = yy - y
            g = (0.8 - 0.05 * v) if v < 3 else (0.48 - 0.05 * (v - 3))
            g += 0.04 * math.sin(x * 0.2 + 2 * doux(x, v, s, 7)) + 0.02 * bruit(x, yy, s)
            t.put(x, yy, ton(R, g))
    for x in range(B, W - B):
        t.put(x, y - 1, CONTOUR)
        t.put(x, y + 3 + hface, CONTOUR)
        for i in range(1, 4):
            t.assombrit(x, y + 3 + hface + i, 0.35 / i)


def osier_ton(x, y, s):
    """L'osier tressé : des brins qui passent dessus-dessous (période 8)."""
    u, v = x % 8, y % 8
    dessus = (u < 4) == (v < 4)
    if dessus:
        g = 0.66 - 0.05 * abs(v % 4 - 1.5) + (0.08 if v % 4 == 0 else -0.12 if v % 4 == 3 else 0)
    else:
        g = 0.5 - 0.05 * abs(u % 4 - 1.5) + (0.08 if u % 4 == 0 else -0.12 if u % 4 == 3 else 0)
    return g + 0.03 * bruit(x, y, s)


def tiroir(t, x0, y0, w, h, s):
    """Un tiroir de chêne vu de face : son biseau, son porte-étiquette de laiton, sa poignée."""
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            u, v = x - x0, y - y0
            g = planche_ton(CHENE[s % 4], s, x, v, h, s) + 0.06
            if u == 0 or v == 0:
                g = 0.2
            elif u == 1 or v == 1:
                g += 0.12
            elif u == w - 1 or v == h - 1:
                g -= 0.2
            t.put(x, y, ton(CHENE[(s + u // 30) % 4], g))
    # le porte-étiquette (un cadre de laiton, la carte crème) et la poignée
    cx = x0 + w // 2
    for y in range(y0 + 3, y0 + 7):
        for x in range(cx - 6, cx + 6):
            e = y in (y0 + 3, y0 + 6) or x in (cx - 6, cx + 5)
            t.put(x, y, ton(LAITON, 0.84 if (y == y0 + 3 or x == cx - 6) else 0.46) if e else ton(CREME, 0.9 - 0.04 * (y - y0)))
    for x in range(cx - 3, cx + 3):
        t.put(x, y0 + 9, ton(LAITON, 0.86))
        t.put(x, y0 + 10, ton(LAITON, 0.42))


# ---------------------------------------------------------------- la forge : la hotte
# Des montants de briques, un fond de tôles de fer rivetées que la braise éclaire d'en bas ; en haut la hotte de tôle et
# sa rangée de rivets, la lueur rouge dessous ; en bas l'enclume et le seau sur le sol de pierre.
def forge():
    P = 20

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                k = (x - x0) // 52
                u = (x - x0) % 52
                R = FER
                g = 0.30 + 0.05 * bruit(k, yy // 20, 3) + 0.06 * doux(x, yy, 5 + k, 6, P // 2 if P % 2 == 0 else None) + 0.025 * bruit(x, yy, 7)
                if u == 0:
                    g = 0.12
                elif u == 1:
                    g += 0.12
                elif u == 51:
                    g -= 0.1
                if yy == 0:
                    g = 0.14
                elif yy == 1:
                    g += 0.1
                t.put(x, y, ton(R, g))
                # (la braise : un reflet chaud qui monte d'en bas, uniforme sur la période)
                t.melange(x, y, (180, 70, 30), 0.10 + 0.04 * doux(x, yy, 9, 8))
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            if yy == 4:
                for x in range(x0 + 4, x1 - 2, 52):
                    rivet(t, x, y, FER, 0)
                    rivet(t, x + 46, y, FER, 0)
        ombre_bords(t, y0, y1)

    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            rang, v = yy // 5, yy % 5
            for x in list(range(0, B)) + list(range(W - B, W)):
                cote = 0 if x < B else 1
                u = (x if cote == 0 else x - (W - B)) + (4 if rang % 2 else 0)
                k = u // 9
                R = BRIQUE[(rang * 3 + k + cote * 2) % len(BRIQUE)]
                g = 0.5 + 0.08 * bruit(k, rang, 11 + cote) + 0.03 * bruit(x, yy, 12)
                if v == 4 or u % 9 == 8:
                    g, R = 0.62, ENDUIT
                elif v == 0:
                    g += 0.12
                elif v == 3:
                    g -= 0.12
                g += (0.08 if cote == 0 else -0.12)
                t.put(x, y, ton(R, g))
                if cote == 1:
                    t.melange(x, y, (150, 50, 20), 0.12)
        contour_v(t, y0, y1)

    def haut(t):
        # la hotte de tôle : un dessus étroit (vu d'en haut), une face inclinée, un rebord riveté, la lueur dessous
        for y in range(0, 27):
            for x in range(W):
                if y < 3:
                    g = 0.82 - 0.05 * y
                elif y < 22:
                    g = 0.58 - 0.24 * (y - 3) / 19 + 0.05 * doux(x, y, 21, 7) + 0.03 * bruit(x, y, 22)
                    if (x - 6) % 43 == 0:
                        g = 0.2
                    elif (x - 6) % 43 == 1:
                        g += 0.1
                else:
                    g = 0.66 - 0.08 * (y - 22)
                if x < 3:
                    g += 0.1
                elif x > W - 4:
                    g -= 0.14
                t.put(x, y, ton(FER, g))
        for x in range(6, W, 12):
            rivet(t, x, 24, FER, 0)
        for x in range(W):
            t.put(x, 27, CONTOUR)
            for i in range(28, 32):
                t.melange(x, i, (255, 110, 40), 0.35 * (1 - (i - 28) / 4))
        # (la rouille par taches)
        for y in range(3, 22):
            for x in range(W):
                if doux(x, y, 77, 5) > 0.55:
                    t.melange(x, y, (140, 60, 30), 0.3)

    def bas(t, h):
        # le sol de pierre vu d'en haut, puis l'enclume à droite et le billot, et la lueur
        for y in range(h - 12, h):
            for x in range(W):
                v = y - (h - 12)
                k = (x + (6 if (v // 6) % 2 else 0)) // 18
                R = PIERRE[(k + v // 6) % len(PIERRE)]
                g = 0.62 - 0.03 * v + 0.06 * bruit(k, v // 6, 31) + 0.02 * bruit(x, y, 32)
                if v % 6 == 0 or (x + (6 if (v // 6) % 2 else 0)) % 18 == 0:
                    g = 0.24
                t.put(x, y, ton(R, g))
        for x in range(W):
            t.put(x, h - 13, CONTOUR)
        # l'enclume : son dessus (table), sa face, sa bigorne à gauche, son pied
        ex, ey = 112, h - 22
        for y in range(ey, ey + 20):
            for x in range(ex - 14, ex + 40):
                v, u = y - ey, x - ex
                dedans = False
                g = 0.5
                if v < 4 and 0 <= u < 34:                 # la table, vue d'en haut
                    dedans, g = True, 0.86 - 0.06 * v + 0.03 * bruit(x, y, 40)
                elif v < 4 and -14 <= u < 0 and abs(v - 2) <= (u + 14) / 7:   # la bigorne
                    dedans, g = True, 0.78 - 0.04 * v
                elif 4 <= v < 9 and 0 <= u < 34:           # la face de la table
                    dedans, g = True, 0.46 - 0.04 * (v - 4)
                elif 9 <= v < 14 and 8 <= u < 26:          # la taille
                    dedans, g = True, 0.34 - 0.02 * (v - 9)
                elif 14 <= v < 20 and 3 <= u < 31:         # le pied
                    dedans, g = True, 0.42 - 0.03 * (v - 14)
                if dedans:
                    if u < 2:
                        g += 0.08
                    t.put(x, y, ton(FONTE, g + 0.02 * bruit(x, y, 41)))
                    t.melange(x, y, (255, 120, 50), 0.12 * max(0, 1 - abs(u - 17) / 30))
        # (l'ombre de l'enclume au sol)
        for x in range(ex - 2, ex + 38):
            t.assombrit(x, ey + 20, 0.4)
            t.assombrit(x, ey + 21, 0.2)
        # le seau d'eau à gauche : son bord vu d'en haut (une ellipse), l'eau dedans, sa face de bois
        sx, sy = 30, h - 20
        for y in range(sy, sy + 17):
            for x in range(sx - 10, sx + 11):
                u, v = x - sx, y - sy
                if (u / 10) ** 2 + ((v - 3) / 3.4) ** 2 <= 1:
                    inner = (u / 8) ** 2 + ((v - 3) / 2.2) ** 2 <= 1
                    t.put(x, y, ton(VERRE, 0.3 + 0.1 * (v - 1) / 4 + 0.05 * bruit(x, y, 50)) if inner else ton(CHENE[1], 0.74 - 0.05 * v))
                elif 3 <= v < 17 and abs(u) <= 10 - (v - 3) * 0.1:
                    g = 0.5 - 0.02 * (v - 3) + (0.1 if u < -7 else -0.15 if u > 7 else 0) + 0.03 * bruit(x, y, 51)
                    if v in (7, 13):
                        g = 0.3
                        t.put(x, y, ton(FER, 0.5))
                        continue
                    t.put(x, y, ton(CHENE[(u + 12) // 4 % 4], g))
        lueur(t, 112, h - 12, 70, 14, LUEUR, 0.18)
        contour_v(t, 0, h)
        for x in range(W):
            t.put(x, h - 1, CONTOUR)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(FER, 0.36 + 0.04 * doux(x % 16, y % 16, 61, 5) + 0.02 * bruit(x % 16, y % 16, 62)), 4, FER, s=63)
        for cx, cy in ((4, 4), (27, 4), (4, 27), (27, 27)):
            rivet(t, cx, cy, FER, 0)

    def case(t):
        case_base(t, FONTE, 0.3, 64)
        lueur(t, 12, 22, 12, 6, LUEUR, 0.18)

    return Cadre('lieu_forge', P, fond, bords, haut, bas, 30, panneau, case)


# ---------------------------------------------------------------- la scierie : l'atelier du menuisier
# Un fond de planches de sapin clair, des montants de poutres équarries ; en haut la lame d'une scie de long (ses
# dents) sur une poutre ; en bas l'établi : son plateau vu d'en haut, la sciure, un rabot et des copeaux.
def scierie():
    P = 20
    fond = fond_planches(SAPIN, 10, 71, P, joints=56)
    bords = bords_bois(PIN, 72, P)

    def haut(t):
        tete_plaque(t, PIN, 0, 18, 73, dessus=4)
        # la lame : une bande d'acier, ses dents en bas (une période de 6)
        for y in range(18, 27):
            for x in range(W):
                v = y - 18
                if v < 5:
                    g = 0.78 - 0.08 * v + 0.12 * math.exp(-(((x / W) - 0.25) ** 2) * 10) + 0.02 * bruit(x, y, 74)
                    t.put(x, y, ton(CHROME if 'CHROME' in globals() else FER, g))
                else:
                    k = x % 6
                    if k <= (8 - v) * 1.2 and k >= 0 and (v - 5) <= (5 - k) * 0.8:
                        t.put(x, y, ton(FER, 0.66 - 0.06 * k))
        for x in range(W):
            t.put(x, 17, CONTOUR)
            t.put(x, 31, CONTOUR)
            for i in range(28, 31):
                t.assombrit(x, i, 0.25 / (i - 27))
        for x in (12, W - 13):
            rivet(t, x, 20, LAITON, 1)

    def bas(t, h):
        def etabli(o):
            ytop = boite(o, 0, h - 1, W, 10, 22, PIN[2], PIN[1], s=75,
                         dessus=lambda u, v, x, y: ton(PIN[(v // 4) % 4], planche_ton(PIN[0], v // 4, x, v % 4, 4, 76) + 0.22))
            # la sciure : des taches claires sur le plateau
            for y in range(ytop, ytop + 14):
                for x in range(10, W - 10):
                    if doux(x, y, 77, 3) > 0.42 and bruit(x, y, 78) > -0.2:
                        o.put(x, y, ton(SAPIN[3], 0.9 + 0.05 * bruit(x, y, 79)))
            # le rabot : un pavé de bois, sa lame, sa poignée
            boite(o, 104, ytop + 11, 30, 5, 9, CHENE[1], CHENE[2], s=80)
            for x in range(116, 121):
                o.put(x, ytop + 2, ton(FER, 0.8))
            # des copeaux roulés
            for (cx, cy) in ((60, ytop + 6), (68, ytop + 9), (146, ytop + 5)):
                ellipse(o, cx, cy, 4, 2.5, lambda u, v, x, y: ton(SAPIN[2], 0.86 - 0.2 * v) if u * u + v * v > 0.25 else ton(SAPIN[0], 0.6))
        sprite(t, etabli, 0, 0)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(SAPIN[1], planche_ton(SAPIN[1], (y % 16) // 8, x % 16, y % 8, 8, 81) + 0.2), 4, PIN[0], s=82)

    def case(t):
        case_base(t, PIN[1], 0.36, 83)

    return Cadre('lieu_scierie', P, fond, bords, haut, bas, 32, panneau, case)


# ---------------------------------------------------------------- la boulangerie : le four à pain
# Le fond : la chaux d'un fournil, poudrée de farine ; les bords : des piédroits de briques ; en haut l'arc de la voûte
# du four (ses briques en claveaux, la clé au milieu) ; en bas le pétrin fariné, la pelle à enfourner et les miches.
def boulangerie():
    P = 20

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                g = 0.66 + 0.04 * doux(x, yy, 112, 5, P // 5) + 0.02 * bruit(x, yy, 113)
                t.put(x, y, ton(ENDUIT, g))
                if doux(x, yy, 114, 4, P // 4) > 0.45:
                    t.melange(x, y, FARINE, 0.35)
        ombre_bords(t, y0, y1, k=0.3)

    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            rang, v = yy // 5, yy % 5
            for x in list(range(B)) + list(range(W - B, W)):
                d = x >= W - B
                u = (x if not d else x - (W - B)) + (4 if rang % 2 else 0)
                k = u // 9
                R = BRIQUE[(rang * 3 + k + d * 2) % len(BRIQUE)]
                g = 0.55 + 0.08 * bruit(k, rang, 115 + d) + 0.03 * bruit(x, yy, 116)
                if v == 4 or u % 9 == 8:
                    g, R = 0.7, ENDUIT
                elif v == 0:
                    g += 0.12
                elif v == 3:
                    g -= 0.12
                g += (0.08 if not d else -0.12)
                t.put(x, y, ton(R, g))
        contour_v(t, y0, y1)

    def haut(t):
        # l'arc : des claveaux rayonnants entre deux courbes, sur toute la largeur ; le fond (la chaux) au-dessus
        cx, cy, r0, r1 = W / 2, 150, 152, 164
        for y in range(32):
            for x in range(W):
                d = math.hypot(x - cx, (y - cy) * 1.0)
                if d < r0 - 2:
                    continue
                if d > r1:
                    # au-dessus de l'arc : un rang de briques plates
                    rang, v = y // 5, y % 5
                    u = x + (4 if rang % 2 else 0)
                    R = BRIQUE[(rang + u // 9) % len(BRIQUE)]
                    g = 0.5 + 0.08 * bruit(u // 9, rang, 117) + (0.1 if v == 0 else -0.1 if v == 3 else 0)
                    if v == 4 or u % 9 == 8:
                        g, R = 0.62, ENDUIT
                    t.put(x, y, ton(R, g))
                    continue
                a = math.atan2(y - cy, x - cx)
                k = int((a + math.pi) * 60)
                R = BRIQUE[k % len(BRIQUE)]
                fr = (a + math.pi) * 60 - k
                g = 0.6 + 0.08 * bruit(k, 0, 118) + (0.14 if d > r1 - 2 else -0.14 if d < r0 else 0)
                if fr < 0.12:
                    g, R = 0.6, ENDUIT
                if abs(x - cx) < 6:
                    R, g = PIERRE[1], 0.72 - 0.2 * (y / 32)   # la clé de voûte
                t.put(x, y, ton(R, g))
        # (le contour sous l'arc)
        for y in range(32):
            for x in range(W):
                if r0 - 3 <= math.hypot(x - cx, y - cy) < r0 - 2:
                    t.put(x, y, CONTOUR)
        # sous l'arc, la lueur du feu
        for y in range(20, 32):
            for x in range(W):
                if math.hypot(x - cx, y - cy) < r0 - 3:
                    t.melange(x, y, (255, 170, 90), 0.18 * (y - 20) / 12)

    def bas(t, h):
        def petrin(o):
            ytop = boite(o, 0, h - 1, W, 8, 24, CHENE[1], CHENE[2], s=119,
                         dessus=lambda u, v, x, y: ton(CHENE[(v // 5) % 4], planche_ton(CHENE[0], v // 5, x, v % 5, 5, 120) + 0.16))
            # la farine répandue
            for y in range(ytop, ytop + 15):
                for x in range(20, 150):
                    if doux(x, y, 121, 6) > 0.25:
                        o.melange(x, y, FARINE, 0.65 + 0.2 * doux(x, y, 122, 3)) if o.pris(x, y) else None
            # la pelle à enfourner : la palette (vue d'en haut) et le manche
            for y in range(ytop + 2, ytop + 12):
                for x in range(110, 140):
                    if arrondi(x, y, 110, ytop + 2, 139, ytop + 11, 3):
                        o.put(x, y, ton(PIN[2], 0.74 - 0.03 * (y - ytop) + 0.03 * bruit(x, y, 123)))
            for x in range(140, W - 4):
                o.put(x, ytop + 6, ton(PIN[1], 0.72))
                o.put(x, ytop + 7, ton(PIN[1], 0.42))
            # deux miches : des dômes dorés, la grigne claire
            for cx in (36, 62):
                ellipse(o, cx, ytop + 6, 11, 6, lambda u, v, x, y: ton(KRAFT, 0.72 - 0.2 * v - 0.12 * u + 0.03 * bruit(x, y, 124)) if abs(u + v * 0.5) > 0.12 else ton(CREME, 0.86))
        sprite(t, petrin, 0, 0)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(ENDUIT, 0.74 + 0.03 * doux(x % 16, y % 16, 125, 4) + 0.02 * bruit(x % 16, y % 16, 126)), 4, BRIQUE[1], s=127)

    def case(t):
        case_base(t, ENDUIT, 0.42, 128)

    return Cadre('lieu_boulangerie', P, fond, bords, haut, bas, 30, panneau, case)


# ---------------------------------------------------------------- la fromagerie : la cave d'affinage
# Le fond : la voûte de pierre fraîche (bleutée, humide) ; les bords : des piliers de pierre ; en haut une étagère de
# planches où mûrissent les meules ; en bas une autre étagère, des meules et une bougie qui éclaire.
def fromagerie():
    P = FO_P
    CAVE = rampe([(20, 24, 34), (60, 66, 78), (104, 108, 116), (148, 148, 150), (196, 194, 188)], 140)

    def fond(t, x0, y0, x1, y1, oy):
        pierres(t, x0, y0, x1, y1, 151, oy=oy, py=P)
        for y in range(y0, y1):
            for x in range(x0, x1):
                t.melange(x, y, (40, 56, 80), 0.32)   # la fraîcheur de la cave : tout tire vers le bleu
                if doux(x, (y - y0 + oy) % P, 152, 3, P // 3) > 0.5:
                    t.melange(x, y, (70, 96, 70), 0.18)   # une mousse humide
        ombre_bords(t, y0, y1, k=0.4)

    bords = bords_pierre(153, P)

    def haut(t):
        # la voûte : un arc de pierre plus sombre, puis l'étagère et ses meules (à droite, sous les boutons non : au
        # milieu) ; le titre reste lisible à gauche
        etagere(t, 23, CHENE[1], 154)
        def meules(o):
            for i, (cx, r) in enumerate(((84, 8), (101, 7), (117, 8))):
                meule(o, cx, 22, r, 6, 155 + i, entamee=(i == 1))
        sprite(t, meules, 0, 0)
        for x in range(W):
            t.put(x, 31, CONTOUR)

    def bas(t, h):
        etagere(t, h - 9, CHENE[1], 156, hface=4)
        def objets(o):
            for i, (cx, r, hh) in enumerate(((30, 11, 8), (58, 9, 10), (126, 12, 7), (150, 7, 6))):
                meule(o, cx, h - 10, r, hh, 157 + i, croute=(KRAFT if i % 2 == 0 else OR), entamee=(i == 2))
            # la bougie : un cylindre de cire et sa flamme
            cylindre(o, 92, h - 10, 2.5, 9, CREME, s=158)
            for y, c in ((h - 22, (255, 240, 180)), (h - 21, (255, 200, 90)), (h - 20, (240, 140, 40))):
                o.put(92, y, c)
        sprite(t, objets, 0, 0)
        lueur(t, 92, h - 18, 46, 18, (255, 190, 110), 0.35)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(CAVE, 0.4 + 0.04 * doux(x % 16, y % 16, 159, 4) + 0.02 * bruit(x % 16, y % 16, 160)), 4, CHENE[1], s=161)

    def case(t):
        case_base(t, CAVE, 0.34, 162)

    return Cadre('lieu_fromagerie', P, fond, bords, haut, bas, 30, panneau, case)


# ---------------------------------------------------------------- la mercerie : la boîte à couture
# Le fond : la doublure de coton imprimé (des fleurettes, période 16) ; les bords : l'osier tressé ; en haut le
# couvercle capitonné et la pelote d'épingles ; en bas l'osier, le mètre ruban déroulé, des bobines.
def mercerie():
    P = 16

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                u, v = (x - x0) % 16, yy
                # (la toile de coton : une trame fine, des plis doux)
                g = 0.84 + (0.015 if (x + yy) % 2 else -0.01) + 0.03 * doux(x, yy, 190, 8, P // 8) + 0.015 * bruit(x, yy, 191)
                c = ton(CREME, g)
                # deux fleurettes par tuile
                for (fx, fy, R) in ((4, 4, ROSE), (12, 12, LAVANDE)):
                    d = abs(u - fx) + abs(v - fy)
                    if d == 1:
                        c = ton(R, 0.62 - 0.08 * (u - fx + v - fy))
                    elif d == 0:
                        c = ton(OR, 0.86)
                if (u, v) in ((6, 6), (10, 9), (2, 13)):
                    c = ton(VERT_A, 0.5)
                t.put(x, y, c)
        ombre_bords(t, y0, y1, k=0.3)

    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            for x in list(range(B)) + list(range(W - B, W)):
                d = x >= W - B
                u = x if not d else x - (W - B)
                g = osier_ton(u, yy, 192) + (0.08 if u == 0 else -0.2 if u == B - 1 else 0) + (-0.1 if d else 0.03)
                t.put(x, y, ton(OSIER, g))
        contour_v(t, y0, y1)

    def haut(t):
        # le bord de la boîte (osier, son dessus) puis le couvercle capitonné à plat sur toute la largeur
        for y in range(0, 26):
            for x in range(W):
                if y < 20:
                    u, v = x % 20, y % 20
                    # capitons : des losanges bombés, un bouton à chaque croisement
                    dd = abs(u - 10) + abs(v - 10)
                    g = 0.66 - 0.02 * dd + 0.12 * (1 - dd / 10) * (1 if (u + v) < 20 else 0.4) + 0.02 * bruit(x, y, 193)
                    t.put(x, y, ton(ROSE, g))
                    if dd >= 9:
                        t.put(x, y, ton(ROSE, 0.4))
                else:
                    t.put(x, y, ton(OSIER, osier_ton(x, y, 194) + 0.1 - 0.04 * (y - 20)))
        for x in range(0, W + 20, 20):
            rivet(t, x, 0, ROSE, 1)
            rivet(t, x + 10, 10, ROSE, 1)
        def pelote(o):
            cx, cy = 112, 14
            ellipse(o, cx, cy, 10, 7, lambda u, v, x, y: ton(ROUGE, 0.72 - 0.25 * (u + v) / 2 + 0.03 * bruit(x, y, 195)))
            for (dx, dy, c) in ((-4, -5, (240, 220, 80)), (2, -6, (120, 180, 240)), (6, -3, (250, 250, 250)), (-1, -2, (90, 200, 120))):
                o.put(cx + dx, cy + dy - 3, c)
                for k in range(3):
                    o.put(cx + dx, cy + dy - 2 + k, ton(CHROME, 0.8))
        sprite(t, pelote, 0, 0)
        for x in range(W):
            t.put(x, 26, CONTOUR)
            for i in range(27, 31):
                t.assombrit(x, i, 0.3 / (i - 26))

    def bas(t, h):
        def fond_bas(o):
            ytop = boite(o, 0, h - 1, W, 8, 20, OSIER, OSIER, s=196,
                         dessus=lambda u, v, x, y: ton(OSIER, osier_ton(x, y, 197) + 0.12),
                         face=lambda u, v, x, y: ton(OSIER, osier_ton(x, y, 198) - 0.08))
            # le mètre ruban jaune qui serpente, ses graduations
            for x in range(14, 150):
                yc = ytop + 6 + 3 * math.sin(x * 0.07)
                for k in range(4):
                    y = int(yc) + k
                    g = 0.82 - 0.08 * k
                    if x % 4 == 0 and k < 2:
                        g = 0.2
                    o.put(x, y, ton(OR, g))
            # deux bobines de fil
            for (cx, R) in ((44, ROUGE), (128, BLEU_P[1])):
                ytb, ry = cylindre(o, cx, ytop + 12, 5, 8, CHENE[2], s=199)
                for y in range(ytb + 2, ytop + 11):
                    for x in range(cx - 4, cx + 5):
                        o.put(x, y, ton(R, 0.66 - 0.06 * (x - cx) + (0.08 if y % 2 else 0)))
        sprite(t, fond_bas, 0, 0)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(CREME, 0.88 + 0.01 * bruit(x % 16, y % 16, 200)), 4, ROSE, s=201)
        # la piqûre : une ligne pointillée à 2 px du bord
        for i in range(6, 26):
            if i % 3 != 0:
                for (x, y) in ((i, 5), (i, 26), (5, i), (26, i)):
                    t.put(x, y, ton(ROSE, 0.5))

    def case(t):
        case_base(t, CREME, 0.5, 202)

    return Cadre('lieu_mercerie', P, fond, bords, haut, bas, 30, panneau, case)


# ---------------------------------------------------------------- l'épicerie : la vitrine au store
# Le fond : une boiserie peinte (vert d'eau) en panneaux, chacun sa nuance ; les bords : des pilastres crème cannelés ;
# en haut le store rayé (rouge et crème) et ses festons ; en bas le comptoir et ses paniers d'osier pleins de tomates,
# de pommes et d'œufs.
def epicerie():
    P = 32
    VERT_EAU = rampe([(30, 60, 56), (70, 120, 110), (120, 170, 156), (176, 212, 198), (226, 242, 232)], 140)

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                u = (x - x0) % 51
                g = 0.6 + 0.03 * bruit((x - x0) // 51, 0, 130) + 0.02 * bruit(x, yy, 131) + 0.03 * doux(x, yy, 132, 8, P // 8)
                # un panneau en creux : le cadre mouluré (le haut et la gauche dans l'ombre — on regarde dans le creux)
                if 3 <= u < 48 and 3 <= yy < P - 3:
                    if u in (3, 4) or yy in (3, 4):
                        g -= 0.12
                    elif u in (46, 47) or yy in (P - 5, P - 4):
                        g += 0.12
                    else:
                        g -= 0.03
                elif u in (0, 50):
                    g -= 0.2
                t.put(x, y, ton(VERT_EAU, g))
        ombre_bords(t, y0, y1, k=0.3)

    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            for x in list(range(B)) + list(range(W - B, W)):
                d = x >= W - B
                u = x if not d else x - (W - B)
                # un pilastre cannelé : des cannelures verticales
                g = 0.72 + (0.12 if u == 0 else -0.2 if u == B - 1 else 0) - (0.1 if u in (3, 6) else 0) + 0.02 * bruit(x, yy, 133)
                g += -0.1 if d else 0.03
                t.put(x, y, ton(CREME, g))
        contour_v(t, y0, y1)

    def haut(t):
        # le store : des bandes de 12 (rouge, crème), un dessus en pente (plus clair en haut), les festons
        for y in range(0, 26):
            for x in range(W):
                band = (x // 12) % 2
                R = ROUGE if band == 0 else CREME
                v = y / 26
                g = 0.8 - 0.32 * v + 0.04 * math.sin(x * 0.52) + 0.02 * bruit(x, y, 134)
                if x % 12 in (0, 11):
                    g -= 0.06
                # les festons : le bas de chaque bande, un demi-cercle
                if y >= 20:
                    cxb = (x // 12) * 12 + 6
                    if ((x - cxb) / 6) ** 2 + ((y - 20) / 6) ** 2 > 1:
                        continue
                    g -= 0.12
                t.put(x, y, ton(R, g))
        # la barre du store
        for x in range(W):
            t.put(x, 0, CONTOUR)
            t.put(x, 1, ton(LAITON, 0.86))
            t.put(x, 2, ton(LAITON, 0.5))
        # le contour des festons et leur ombre sur la boiserie
        for x in range(W):
            cxb = (x // 12) * 12 + 6
            yb = 20 + int(6 * math.sqrt(max(0, 1 - ((x - cxb) / 6) ** 2)))
            t.put(x, min(31, yb), CONTOUR)
            for i in range(1, 4):
                t.assombrit(x, min(31, yb + i), 0.3 / i)

    def bas(t, h):
        def comptoir(o):
            ytop = boite(o, 0, h - 1, W, 10, 16, CHENE[2], CHENE[1], s=135)
            # trois paniers d'osier ovales, vus d'en haut : le bord tressé, les pains dedans
            for i, cx in enumerate((34, 86, 138)):
                cy = ytop - 1
                ellipse(o, cx, cy, 20, 9, lambda u, v, x, y: ton(OSIER, 0.62 - 0.2 * v + 0.08 * ((x + y) % 3 == 0) - 0.1 * u))
                ellipse(o, cx, cy - 1, 17, 7, lambda u, v, x, y: ton(OSIER, 0.32 + 0.18 * (v + 1) / 2))
                # les denrées : des tomates (i=0), des pommes vertes (i=1), des œufs (i=2) ; chaque fruit sa nuance
                tas = ((-9, -3), (0, -4), (9, -3), (-5, 1), (5, 1), (-12, 1), (12, 0))
                for k, (ox, oy) in enumerate(tas):
                    if i == 2:
                        R, rx, ry = CREME, 3.6, 4.4
                    else:
                        R, rx, ry = (ROUGE, VERT_A)[i], 4.4, 3.8
                    dt = 0.06 * bruit(k, i, 140)
                    ellipse(o, cx + ox, cy + oy, rx, ry, lambda u, v, x, y, R=R, dt=dt: ton(R, 0.66 + dt - 0.22 * v - 0.12 * u + (0.22 if -0.75 < u < -0.3 and -0.7 < v < -0.3 else 0)))
                    if i < 2:
                        o.put(cx + ox, cy + oy - 3, ton(VERT_A if i == 0 else CHENE[0], 0.4))   # la queue
        sprite(t, comptoir, 0, 0)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(CREME, 0.8 + 0.02 * doux(x % 16, y % 16, 136, 4) + 0.015 * bruit(x % 16, y % 16, 137)), 4, ROUGE, s=138)

    def case(t):
        case_base(t, VERT_EAU, 0.4, 139)

    return Cadre('lieu_epicerie', P, fond, bords, haut, bas, 34, panneau, case)


# ---------------------------------------------------------------- la banque de graines : le meuble à tiroirs
# Le fond : la façade de chêne d'un meuble à graines (des tiroirs, chacun sa poignée et son porte-étiquette de laiton,
# période 16) ; les bords : les côtés du meuble ; en haut la corniche et la plaque gravée ; en bas la plinthe.
def banque():
    P = 16

    def fond(t, x0, y0, x1, y1, oy):
        tmp = Toile(W, P)
        for k, x in enumerate(range(x0, x1, 31)):
            tiroir(tmp, x, 0, min(31, x1 - x), P, 261 + k)
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                p = tmp.px[x, yy]
                t.put(x, y, p[:3])
                t.assombrit(x, y, 0.25)   # la façade en retrait : le contenu se lit dessus
        ombre_bords(t, y0, y1, k=0.35)

    bords = bords_bois(CHENE, 262, 16)

    def haut(t):
        from fenetres import corniche
        try:
            corniche(t, 0, 6, 16)
        except Exception:
            tete_plaque(t, CHENE, 0, 22, 263, dessus=6)
        for x in range(W):
            t.put(x, 23, CONTOUR)
            for i in range(24, 28):
                t.assombrit(x, i, 0.3 / (i - 23))
        plaque(t, 70, 8, 110, 20, LAITON, s=264)

    def bas(t, h):
        def plinthe(o):
            boite(o, 0, h - 6, W, 12, 6, CHENE[0], CHENE[1], s=265,
                  face=lambda u, v, x, y: ton(CHENE[0], 0.5 - 0.03 * v + (0.12 if v < 2 else 0) - (0.2 if v in (6,) else 0) + 0.02 * bruit(x, y, 266)))
            for fx in (4, W - 16):
                boite(o, fx, h - 1, 12, 5, 8, CHENE[0], CHENE[0], s=267)
        sprite(t, plinthe, 0, 0)
        ombre_sol(t, W // 2, h - 2, 80, 2, 0.3)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(CREME, 0.86 + 0.015 * bruit(x % 16, y % 16, 268) - (0.08 if (y % 8 == 0) else 0)), 4, LAITON, s=269)

    def case(t):
        # la case : un petit tiroir ouvert vu d'en haut (son fond, ses parois)
        creux(t, 0, 0, 24, 24, CHENE[1], fond=0.36, s=270)
        for x in range(8, 16):
            t.put(x, 20, ton(LAITON, 0.86))
            t.put(x, 21, ton(LAITON, 0.42))
        t.contour()

    return Cadre('lieu_banque', P, fond, bords, haut, bas, 22, panneau, case)


# ---------------------------------------------------------------- la mairie : le pupitre d'acajou
# Le fond : des panneaux d'acajou ciré ; les bords : des moulures dorées ; en haut le fronton (un ruban bleu et blanc,
# la plaque gravée) ; en bas le registre ouvert, la plume dans l'encrier, le sceau de cire rouge.
def mairie():
    P = 32
    ACA = ACAJOU[0]

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                u = (x - x0) % 51
                g = 0.46 + 0.05 * math.sin(x * 0.15 + 3 * doux(x, yy, 301, 9, None)) * 0.6 + 0.02 * bruit(x, yy, 302) + 0.03 * doux(x, yy, 303, 8, P // 8)
                if 4 <= u < 47 and 4 <= yy < P - 4:
                    if u in (4, 5) or yy in (4, 5):
                        g += 0.12   # le panneau en relief : le haut et la gauche éclairés
                    elif u in (45, 46) or yy in (P - 6, P - 5):
                        g -= 0.14
                elif u in (0, 50):
                    g -= 0.16
                t.put(x, y, ton(ACA, g))
        ombre_bords(t, y0, y1, k=0.35)

    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            for x in list(range(B)) + list(range(W - B, W)):
                d = x >= W - B
                u = x if not d else x - (W - B)
                if u in (3, 4, 5):
                    c = ton(OR, 0.82 - 0.12 * (u - 3) + 0.05 * math.sin(yy * 0.8))   # la baguette dorée
                else:
                    c = ton(ACA, 0.5 + (0.14 if u == 0 else -0.22 if u == B - 1 else 0) + (-0.1 if d else 0.03) + 0.02 * bruit(x, yy, 304))
                t.put(x, y, c)
        contour_v(t, y0, y1)

    def haut(t):
        tete_plaque(t, ACAJOU, 0, 24, 305, dessus=4)
        for x in range(W):
            t.put(x, 5, ton(OR, 0.86))
            t.put(x, 6, ton(OR, 0.5))
        # le ruban : deux bandes (bleu, blanc) qui tombent en V à droite
        def ruban(o):
            for k, R in enumerate((BLEU_F, CREME)):
                for y in range(4, 30):
                    for x in range(104 + k * 6, 110 + k * 6):
                        if y > 24 and abs(x - (107 + k * 6)) < (y - 24):
                            continue
                        o.put(x, y, ton(R, 0.7 - 0.2 * (x - 104 - k * 6) / 6 - 0.005 * y))
            ellipse(o, 112, 6, 6, 4, lambda u, v, x, y: ton(OR, 0.84 - 0.3 * (u + v) / 2))
        sprite(t, ruban, 0, 0)
        for x in range(W):
            t.put(x, 31, CONTOUR)

    def bas(t, h):
        def pupitre(o):
            ytop = boite(o, 0, h - 1, W, 8, 24, ACA, ACA, s=306,
                         dessus=lambda u, v, x, y: ton(ACA, 0.64 + 0.04 * math.sin(x * 0.12 + doux(x, y, 307, 7)) - 0.01 * v))
            # le registre ouvert : deux pages, des lignes d'écriture
            for y in range(ytop + 1, ytop + 14):
                for x in range(22, 92):
                    u = x - 22
                    if abs(u - 35) < 1:
                        o.put(x, y, ton(CREME, 0.5))
                        continue
                    g = 0.9 - 0.12 * (1 - abs(u - 35) / 35) * 0 - 0.08 * (abs(u - 35) < 4)
                    c = ton(CREME, g)
                    if (y - ytop) % 3 == 0 and 4 < (u % 35) < 31 and bruit(x // 3, y, 308) > -0.4:
                        c = ton(BLEU_F, 0.3)
                    o.put(x, y, c)
            for x in range(22, 92):
                o.put(x, ytop + 14, ton(ROUGE, 0.36))
            # l'encrier et la plume
            cylindre(o, 112, ytop + 8, 5, 6, VERRE, s=309, dessus=lambda u, v, x, y: ton(BLEU_F, 0.15) if u * u + v * v < 0.5 else ton(VERRE, 0.8))
            for k in range(16):
                o.put(113 + k // 2, ytop + 2 - k, ton(CREME, 0.95 - 0.02 * k))
                o.put(114 + k // 2, ytop + 2 - k, ton(CREME, 0.7))
            # le sceau de cire
            ellipse(o, 140, ytop + 8, 6, 4, lambda u, v, x, y: ton(ROUGE, 0.6 - 0.25 * (u + v) / 2 + (0.12 if 0.2 < u * u + v * v < 0.35 else 0)))
            cylindre(o, 154, ytop + 9, 3, 8, CHENE[0], s=310)
        sprite(t, pupitre, 0, 0)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(CREME, 0.88 + 0.012 * bruit(x % 16, y % 16, 311)), 4, OR, s=312)

    def case(t):
        case_base(t, ACA, 0.36, 313)

    return Cadre('lieu_mairie', P, fond, bords, haut, bas, 32, panneau, case)


# ---------------------------------------------------------------- l'école : le cahier d'écolier
# Le fond : une page Seyès (les grandes lignes tous les 8, les petites tous les 2, la marge rouge) ; les bords : la
# couverture de carton bleu, la spirale à gauche ; en haut la couverture et son étiquette ; en bas la règle graduée, le
# crayon et une tache d'encre.
def ecole():
    P = 16

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y - y0 + oy) % P
            for x in range(x0, x1):
                # le papier : un grain fin et des fibres (des taches douces), plus chaud au milieu de la page
                g = 0.9 + 0.012 * bruit(x, yy, 361) + 0.02 * doux(x, yy, 362, 4, P // 4) - 0.03 * abs(x - W / 2) / W
                c = ton(SEYES, g)
                encre = 0.04 * bruit(x // 3, yy, 363)     # l'encre des lignes, inégale
                if yy % 8 == 0:
                    c = ton(BLEU_F, 0.62 + encre)          # les grandes lignes
                elif yy % 2 == 0:
                    c = ton(BLEU_F, 0.86 + encre)          # les petites
                elif (x - x0) % 8 == 0:
                    c = ton(BLEU_F, 0.84 + encre)          # les lignes verticales
                if x - x0 in (18, 19):
                    c = ton(ROUGE, 0.62 + encre) if x - x0 == 18 else ton(ROUGE, 0.84 + encre)   # la marge rouge
                t.put(x, y, c)
        ombre_bords(t, y0, y1, k=0.2)

    def bords(t, y0, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            for x in list(range(B)) + list(range(W - B, W)):
                d = x >= W - B
                u = x if not d else x - (W - B)
                if not d and 2 <= u <= 6 and (yy % 8) in (2, 3, 4):
                    # la spirale : un anneau de métal
                    c = ton(CHROME, 0.9 - 0.12 * (yy % 8 - 2) - 0.05 * u)
                else:
                    c = ton(CARTON, 0.5 + (0.12 if u == 0 else -0.2 if u == B - 1 else 0) + (-0.08 if d else 0.03) + 0.02 * bruit(x, yy, 362))
                t.put(x, y, c)
        contour_v(t, y0, y1)

    def haut(t):
        for y in range(0, 26):
            for x in range(W):
                t.put(x, y, ton(CARTON, 0.5 - 0.12 * y / 26 + 0.02 * bruit(x, y, 363)))
        # l'étiquette blanche du cahier, bordée de bleu, à droite
        for y in range(5, 21):
            for x in range(98, 128):
                e = y in (5, 20) or x in (98, 127)
                c = ton(BLEU_F, 0.4) if e else ton(SEYES, 0.95)
                if not e and y in (12, 16) and 101 < x < 125:
                    c = (150, 170, 220)
                t.put(x, y, c)
        for x in range(W):
            t.put(x, 26, CONTOUR)
            for i in range(27, 30):
                t.assombrit(x, i, 0.25 / (i - 26))

    def bas(t, h):
        def objets(o):
            # la règle en bois (graduations), le crayon, une tache d'encre
            boite(o, 14, h - 3, 90, 2, 10, PIN[3], PIN[3], s=364,
                  dessus=lambda u, v, x, y: ton(PIN[3], 0.82) if not (u % 5 == 0 and v < (3 if u % 10 == 0 else 2)) else ton(PIN[0], 0.3))
            for k in range(40):
                x, y = 112 + k, h - 6 - k // 5
                c = ton(OR, 0.8) if k < 34 else ton(ROSE, 0.7) if k < 38 else ton(CHROME, 0.6)
                if k < 3:
                    c = ton(KRAFT, 0.8) if k else (40, 40, 40)
                o.put(x, y, c)
                o.put(x, y + 1, ton(OR, 0.5) if 2 < k < 34 else c)
        sprite(t, objets, 0, 0)
        ellipse(t, 60, h - 18, 6, 3.5, lambda u, v, x, y: ton(BLEU_F, 0.2 + 0.1 * (u + v < -0.6)))
        pied(t, h)

    def panneau(t):
        def m(x, y):
            return (206, 214, 240) if y % 4 == 0 else ton(SEYES, 0.94)
        panneau_base(t, m, 3, CARTON, s=365)

    def case(t):
        case_base(t, SEYES, 0.55, 366)

    return Cadre('lieu_ecole', P, fond, bords, haut, bas, 22, panneau, case)



# ---------------------------------------------------------------- le Silo : le grenier des grains
# Le fond : le dedans du silo, ses douelles de pin (une planche, une nuance) cerclées d'une frette de fer rivetée, une
# poussière de grains dorés ; les bords : les poteaux de chêne ; en haut le bord du toit de tuiles et sa poutre ; en bas
# le sol de planches, un tas de blé, un sac de jute ouvert (son grain vu d'en haut) et la pelle à grain.
BLE_D = rampe([(70, 40, 10), (150, 98, 30), (210, 160, 60), (240, 204, 110), (254, 238, 180)], 140)
BLE_F = rampe([(60, 36, 20), (128, 92, 40), (196, 150, 70), (232, 196, 120), (250, 232, 184)], 140)
JUTE = rampe([(58, 40, 22), (120, 90, 52), (176, 140, 90), (214, 184, 132), (238, 218, 176)], 140)
TUILE_S = famille([(54, 16, 10), (128, 46, 26), (184, 84, 46), (220, 132, 86), (244, 190, 150)], s=91, k=3, d=6)


def grain(t, x, y, s, R=BLE_D, g=0.7):
    """Un grain de blé vu d'en haut : 2 px, le haut gauche clair, le bas droit dans l'ombre."""
    t.put(x, y, ton(R, g + 0.16 + 0.04 * bruit(x, y, s)))
    t.put(x + 1, y, ton(R, g - 0.04))
    t.put(x + 1, y + 1, ton(R, g - 0.26))


def jute_ton(x, y, s):
    """La toile de jute : une trame (période 4), des fils un peu inégaux."""
    u, v = x % 4, y % 4
    g = 0.56 + (0.08 if (u < 2) == (v < 2) else -0.06) + (0.05 if u == 0 else -0.05 if u == 3 else 0)
    return g + 0.05 * doux(x, y, s, 5) + 0.03 * bruit(x, y, s + 1)


def silo():
    P = 32
    LARG = 10

    def fond(t, x0, y0, x1, y1, oy):
        for y in range(y0, y1):
            yy = (y + oy) % P
            for x in range(x0, x1):
                u = x - x0
                k, v = u // LARG, u % LARG
                R = SAPIN[(k * 3 + 1) % len(SAPIN)]
                g = planche_ton(R, k, yy, v, LARG, 92, py=P) - 0.04
                # la lumière d'en haut à gauche, l'ombre froide vers le bas de la douelle et à droite
                g += 0.06 * (1 - u / (x1 - x0)) - 0.04
                t.put(x, y, ton(R, g))
                if bruit(x, yy, 93) > 0.86 and doux(x, yy, 94, 6) > 0.1:
                    grain(t, x, y, 95, BLE_D, 0.62)
            # la frette : une bande de fer rivetée, sa lumière dessus, son ombre dessous
            if yy in (20, 21, 22, 23):
                pass
        for y in range(y0, y1):
            yy = (y + oy) % P
            if 20 <= yy <= 23:
                for x in range(x0, x1):
                    v = yy - 20
                    g = [0.86, 0.6, 0.44, 0.18][v] + 0.04 * doux(x, yy, 96, 5) + 0.02 * bruit(x, yy, 97)
                    t.put(x, y, ton(FER, g))
                    if doux(x, yy, 98, 4) > 0.5:
                        t.melange(x, y, (150, 74, 30), 0.3)
                for x in range(x0 + 6, x1, 20):
                    rivet(t, x, y - (yy - 21), FER, 0)
            elif yy in (24, 25):
                for x in range(x0, x1):
                    t.assombrit(x, y, 0.3 / (yy - 23))
        ombre_bords(t, y0, y1, k=0.4)

    bords = bords_bois(CHENE, 99, P)

    def haut(t):
        # la poutre du faîte et, devant, le bord du toit : des tuiles canal vues d'en haut (une nuance par tuile)
        poutre_h(t, 0, 10, CHENE, 100, dessus=3)
        for y in range(10, 26):
            for x in range(W):
                k, u = x // 12, x % 12
                v = y - 10
                rang = v // 8
                kk = k + rang * 7
                R = TUILE_S[(kk * 5 + rang) % len(TUILE_S)]
                uu = (u + rang * 6) % 12
                bombe = math.sin(math.pi * uu / 11)
                g = 0.36 + 0.4 * bombe - 0.1 * ((v % 8) / 7) + 0.05 * bruit(kk, 0, 101) + 0.03 * bruit(x, y, 102)
                if v % 8 == 7:
                    g = 0.2
                if uu == 0:
                    g -= 0.2
                t.put(x, y, ton(R, g))
        for x in range(W):
            t.put(x, 26, CONTOUR)
            for i in range(27, 32):
                t.assombrit(x, i, 0.4 / (i - 26))
        for x in (14, W - 15):
            rivet(t, x, 5, FER, 1)

    def bas(t, h):
        # le sol de planches
        for y in range(h - 14, h):
            for x in range(B, W - B):
                yy = y - (h - 14)
                k = yy // 5
                g = planche_ton(PIN[k % len(PIN)], k + 9, x, yy % 5, 5, 103) + 0.08
                t.put(x, y, ton(PIN[k % len(PIN)], g))
        for x in range(B, W - B):
            t.put(x, h - 15, CONTOUR)

        def tas(o):
            # le tas de blé : un dôme doré, la crête éclairée à gauche, son pied dans l'ombre, grain par grain
            cx, yb, rx, ry = 52, h - 4, 34, 18
            for y in range(yb - ry, yb + 1):
                for x in range(cx - rx, cx + rx + 1):
                    du, dv = (x - cx) / rx, (yb - y) / ry
                    hgt = 1 - du * du
                    if dv <= hgt:
                        g = 0.5 + 0.28 * (1 - dv / max(0.05, hgt)) * 0 + 0.3 * dv - 0.22 * du + 0.04 * bruit(x, y, 104)
                        o.put(x, y, ton(BLE_D, g))
            for y in range(yb - ry, yb + 1, 2):
                for x in range(cx - rx, cx + rx, 2):
                    if o.pris(x, y) and o.pris(x + 1, y + 1) and bruit(x, y, 105) > -0.2:
                        du, dv = (x - cx) / rx, (yb - y) / ry
                        grain(o, x + (y // 2) % 2, y, 106, BLE_D, 0.58 + 0.25 * dv - 0.18 * du)

        def sac(o):
            # le sac de jute, debout, ouvert : sa face, son col roulé, son grain vu d'en haut
            x0, yb, w, hh = 102, h - 3, 30, 22
            ytop = yb - hh
            for y in range(ytop, yb):
                for x in range(x0, x0 + w):
                    u = (x - x0) / (w - 1)
                    gonfle = math.sin(math.pi * u)
                    g = jute_ton(x, y, 107) - 0.24 * u + 0.1 * gonfle - 0.1 * (y - ytop) / hh
                    o.put(x, y, ton(JUTE, g))
            # le col roulé (un bourrelet clair) et l'ouverture : le grain dedans
            ellipse(o, x0 + w / 2, ytop, w / 2 + 1, 5, lambda u, v, x, y: ton(JUTE, 0.82 - 0.2 * (u + 1) / 2 - 0.1 * v + 0.03 * bruit(x, y, 108)) if u * u + v * v > 0.5 else None)
            ellipse(o, x0 + w / 2, ytop, w / 2 - 3, 3.2, lambda u, v, x, y: ton(BLE_D, 0.74 - 0.14 * v - 0.12 * u + 0.05 * bruit(x, y, 109) - (0.22 if v < -0.4 else 0)))
            # la ficelle et la marque peinte (trois épis)
            for x in range(x0 + 2, x0 + w - 2):
                o.put(x, ytop + 7, ton(KRAFT, 0.36))
            for i, dx in enumerate((-5, 0, 5)):
                bx = x0 + w // 2 + dx
                for j in range(5):
                    o.put(bx, ytop + 11 + j, ton(ROUGE, 0.5 - 0.04 * j))
                    if j % 2 == 0:
                        o.put(bx - 1, ytop + 11 + j, ton(ROUGE, 0.4))
                        o.put(bx + 1, ytop + 11 + j, ton(ROUGE, 0.36))

        def pelle(o):
            # la pelle à grain, posée au pied du sac : sa palette de bois (son dessus vu d'en haut) et son manche
            boite(o, 140, h - 3, 16, 3, 10, PIN[1], PIN[2], s=110,
                  dessus=lambda u, v, x, y: ton(PIN[2], planche_ton(PIN[2], 2, x, v, 6, 111) + 0.24 - 0.06 * (u > 13)))
            for i in range(14):
                x, y = 150 + i, h - 10 - i // 2
                o.put(x, y, ton(CHENE[1], 0.7))
                o.put(x, y + 1, ton(CHENE[1], 0.42))

        ombre_sol(t, 52, h - 3, 40, 5, 0.4)
        ombre_sol(t, 117, h - 2, 18, 4, 0.4)
        sprite(t, tas, 0, 0)
        sprite(t, sac, 0, 0)
        sprite(t, pelle, 0, 0)
        # des grains tombés sur les planches
        for (gx, gy) in ((90, h - 6), (94, h - 4), (98, h - 7), (20, h - 5), (136, h - 5), (84, h - 3)):
            grain(t, gx, gy, 112, BLE_D, 0.66)
        pied(t, h)

    def panneau(t):
        panneau_base(t, lambda x, y: ton(JUTE, jute_ton(x % 16, y % 16, 113) + 0.22), 4, CHENE[1], s=114)

    def case(t):
        case_base(t, PIN[2], 0.34, 115)

    return Cadre('lieu_silo', P, fond, bords, haut, bas, 40, panneau, case)


LIEUX = [forge, scierie, boulangerie, fromagerie, mercerie, epicerie, banque, mairie, ecole, silo]


def main():
    F.SORTIE = os.path.join(ICI, '..', '..', 'assets', 'ui')
    os.makedirs(F.SORTIE, exist_ok=True)
    for f in LIEUX:
        print(f.__name__, f().morceaux())


if __name__ == '__main__':
    main()
