#!/usr/bin/env python3
"""Trois propositions pour remplacer l'herbe haute des prés (assets/herbe_haute.png, ses griffes vert sombre et mauves) :
  a  les graminées : des brins fins et souples, des épis blonds qui dépassent ;
  b  l'herbe drue : des lames larges et arrondies, en dôme, dans l'esprit des touffes de Gemini ;
  c  le pré fleuri : une herbe plus basse et claire, marguerites, bleuets, trèfles et boutons d'or.
Même découpe que l'herbe d'aujourd'hui (une rangée par variante : herbe + 3 × (2 × teinte + fleurs) ; cinq images : droite,
deux penchées à droite, deux à gauche), mais K fois plus fine (44 × 40 px par case, comme les plantes autour). Le pied ne
bouge pas. Rien n'est mis en jeu : scripts/accueil/ile.mjs --herbe les montre sur la carte.

    python3 scripts/carte/herbe_haute_propositions.py <dossier>     herbe_<a|b|c>.png et planche.png"""
import math
import os
import random
import sys

from PIL import Image

from nuances import bruit, rampe, ton

K = 2
L, H = 22 * K, 20 * K
PENTES = (0, 2.5, 6, -2.5, -6)      # (px fins : de combien le haut d'un brin de 30 px part)
# quatre verts de pré (les ombres froides, les lumières chaudes) : vif, tendre, blond, bleuté
VERTS = [
    [(16, 52, 34), (36, 92, 38), (78, 138, 44), (134, 182, 62), (204, 224, 116)],
    [(30, 62, 28), (62, 106, 38), (112, 152, 52), (166, 192, 78), (224, 230, 140)],
    [(58, 62, 26), (104, 104, 42), (158, 146, 64), (206, 186, 98), (244, 228, 160)],
    [(16, 52, 46), (34, 90, 62), (70, 134, 80), (120, 176, 104), (188, 216, 146)],
]
EPI = rampe([(112, 78, 34), (176, 134, 62), (222, 186, 104), (250, 230, 168)], 120)
ROSE = rampe([(120, 60, 70), (190, 112, 116), (232, 172, 160), (252, 222, 206)], 120)
FLEURS = {                          # (pétales, cœur)
    'marguerite': (rampe([(176, 172, 190), (236, 234, 238), (255, 255, 250)], 60), (240, 186, 44)),
    'bouton': (rampe([(196, 130, 20), (246, 200, 50), (255, 238, 130)], 60), (214, 140, 24)),
    'bleuet': (rampe([(44, 62, 150), (90, 126, 222), (168, 196, 255)], 60), (50, 44, 110)),
    'trefle': (rampe([(150, 60, 110), (218, 122, 166), (252, 200, 220)], 60), (200, 96, 146)),
}


def rampes(t):
    """Le vert `t` en cinq rampes voisines : chaque brin la sienne."""
    base, out = VERTS[t], []
    for i in range(5):
        dr, dv, db = (i - 2) * 5, (i % 2) * 5 - 2, (2 - i) * 4
        out.append(rampe([tuple(max(0, min(255, c + d)) for c, d in zip(k, (dr, dv, db))) for k in base], 160))
    return out


class Touffe:
    def __init__(self, pente):
        self.im = Image.new('RGBA', (L, H))
        self.px = self.im.load()
        self.pente = pente

    def put(self, x, y, c, a=255):
        x, y = round(x), round(y)
        if 0 <= x < L and 0 <= y < H:
            self.px[x, y] = tuple(c) + (a,)

    def courbe(self, x0, y0, dx, h, courbure):
        """Les points d'un brin, du pied au bout : il part droit, se couche vers le bout, penche avec le vent."""
        n = max(6, int(h * 1.6))
        for i in range(n + 1):
            f = i / n
            x = x0 + dx * f ** 1.4 + self.pente * (h / 30) * f ** 1.7
            y = y0 - h * (f - courbure * f ** 3)
            yield f, x, y

    def brin(self, x0, y0, dx, h, R, large, courbure=0.12, clair=0.0, s=0):
        for f, x, y in self.courbe(x0, y0, dx, h, courbure):
            w = max(1, round(large * (1 - f ** 2.2)))
            for u in range(w):
                g = 0.16 + 0.66 * f ** 0.8 + clair + 0.03 * bruit(x, y, s)
                g += 0.12 if u == 0 and w > 1 else -0.13 if u == w - 1 and w > 1 else 0
                g += -0.05 if dx > 3 else 0.04 if dx < -3 else 0
                self.put(x - w // 2 + u, y, ton(R, max(0.02, min(1, g))))

    def pied(self, cx, cy, l, R, s):
        """Le cœur sombre de la touffe, son ombre douce au sol."""
        for dy in range(-3, 3):
            for dx in range(-l - 2, l + 3):
                d = (dx / (l + 2)) ** 2 + (dy / 3) ** 2
                if d < 1 and not self.px[max(0, min(L - 1, cx + dx)), min(H - 1, cy + dy)][3]:
                    self.put(cx + dx, cy + dy, (22, 44, 26), round(110 * (1 - d)))

    def bords(self, R):
        """Le liseré : d'un ton sombre du même vert, à droite et en bas (la touffe se détache sans trait noir)."""
        im = self.im.copy()
        p = im.load()
        for y in range(H):
            for x in range(1, L):
                if p[x, y][3] < 200 and p[x - 1, y][3] == 255 and y > H * 0.45:
                    self.put(x, y, ton(R, 0.08), 170)


def fleur(t, x, y, nom, s):
    R, coeur = FLEURS[nom]
    if nom == 'trefle':
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if dx * dx + dy * dy < 6:
                    t.put(x + dx, y + dy, ton(R, 0.62 - 0.12 * dx - 0.14 * dy + 0.2 * bruit(dx, dy, s)))
        return
    for dx, dy, g in ((0, -2, 0.95), (-1, -2, 0.85), (1, -2, 0.8), (-2, -1, 0.95), (2, -1, 0.6), (-2, 0, 0.8), (2, 0, 0.45), (-1, 1, 0.55),
                      (0, 1, 0.5), (1, 1, 0.3), (-1, -1, 1), (1, -1, 0.75), (-1, 0, 0.8), (1, 0, 0.6)):
        t.put(x + dx, y + dy, ton(R, g))
    t.put(x, y, coeur)
    t.put(x, y - 1, tuple(min(255, c + 30) for c in coeur))


def epi(t, x, y, R, s, n=7, sens=1):
    for i in range(n):
        w = 1 if i in (0, n - 1) else 2
        for u in range(w + (i % 2)):
            t.put(x + sens * i * 0.35 + u - w / 2, y - i, ton(R, 0.45 + 0.07 * i - 0.2 * u + 0.1 * bruit(i, u, s)))
    t.put(x + sens * n * 0.35, y - n, ton(R, 0.95))


def bout(t, x0, y0, dx, h, courbure=0.12):
    return list(t.courbe(x0, y0, dx, h, courbure))[-1][1:]


def graminees(herbe, teinte, fleurie, pente):
    r, t, R = random.Random(100 + herbe), Touffe(pente), rampes(teinte)
    n, larg, haut = ((13, 7, 22), (17, 9, 25), (21, 11, 28))[herbe]
    cx, cy = L // 2, H - 4
    t.pied(cx, cy, larg, R[0], 1)
    B = []
    for i in range(n):
        u = (i + 0.5) / n * 2 - 1 + r.uniform(-0.12, 0.12)
        B.append((r.uniform(0, 1), cx + u * larg * 0.75, cy - r.uniform(0, 2), u * larg * r.uniform(0.7, 1.35), haut * (1 - 0.42 * u * u) * r.uniform(0.66, 0.92), r.randrange(5)))
    for i, (z, x, y, dx, h, k) in enumerate(sorted(B)):
        t.brin(x, y + 2 * z, dx, h, R[k], 2, 0.16, -0.14 + 0.2 * z, i)
    for i in range(2 + herbe):
        u = (i + 0.5) / (2 + herbe) * 2 - 1 + r.uniform(-0.2, 0.2)
        x, y, dx, h = cx + u * larg * 0.5, cy, u * larg * 1.1, haut * r.uniform(0.9, 1.1)
        t.brin(x, y, dx, h, R[2], 1, 0.08, 0.1, 40 + i)
        X, Y = bout(t, x, y, dx, h, 0.08)
        epi(t, X, Y + 2, ROSE if fleurie and i % 2 else EPI, 50 + i, 6 + (i + herbe) % 3, 1 if dx + pente > 0 else -1)
    t.bords(R[0])
    return t.im


def drue(herbe, teinte, fleurie, pente):
    r, t, R = random.Random(200 + herbe), Touffe(pente), rampes(teinte)
    n, larg, haut = ((15, 9, 17), (20, 11, 20), (26, 13, 22))[herbe]
    cx, cy = L // 2, H - 4
    t.pied(cx, cy, larg, R[0], 1)
    B = []
    for i in range(n):                      # trois rangs : derrière (haut, sombre), au milieu, devant (bas, clair)
        rang = i % 3
        u = ((i // 3) + 0.5) / (n / 3) * 2 - 1 + r.uniform(-0.14, 0.14)
        B.append((rang, u, cx + u * larg * 0.62, cy - 3 + rang * 2, u * larg * 0.85, haut * (1.02 - 0.2 * rang) * (1 - 0.34 * u * u) * r.uniform(0.86, 1.06), r.randrange(5)))
    for i, (rang, u, x, y, dx, h, k) in enumerate(B[0::3] + B[1::3] + B[2::3]):
        t.brin(x, y, dx, h, R[k], 4 if rang else 3, 0.24, -0.17 + 0.1 * rang, i)
    if fleurie:
        for i in range(1 + herbe % 2 + (herbe == 2)):
            x, dx, h = cx + r.uniform(-0.6, 0.6) * larg, r.uniform(-5, 5), haut * r.uniform(1.05, 1.2)
            t.brin(x, cy, dx, h, R[1], 1, 0.08, 0, 60 + i)
            X, Y = bout(t, x, cy, dx, h, 0.08)
            fleur(t, X, Y, ('marguerite', 'bouton', 'trefle')[(i + herbe + teinte) % 3], 70 + i)
    t.bords(R[0])
    return t.im


def fleuri(herbe, teinte, fleurie, pente):
    r, t, R = random.Random(300 + herbe), Touffe(pente), rampes(teinte)
    n, larg, haut = ((16, 9, 14), (21, 12, 16), (26, 14, 18))[herbe]
    cx, cy = L // 2, H - 4
    t.pied(cx, cy, larg, R[0], 1)
    B = []
    for i in range(n):
        u = (i + 0.5) / n * 2 - 1 + r.uniform(-0.12, 0.12)
        B.append((r.uniform(0, 1), cx + u * larg * 0.85, cy, u * larg * r.uniform(0.3, 0.9), haut * (1 - 0.3 * u * u) * r.uniform(0.6, 1.0), r.randrange(5)))
    for i, (z, x, y, dx, h, k) in enumerate(sorted(B)):
        t.brin(x, y - 2 + 4 * z, dx, h, R[k], 2 + (i % 3 == 0), 0.14, -0.06 + 0.16 * z, i)
    noms = list(FLEURS)
    for i in range((3 + 2 * herbe) if fleurie else 1 + herbe // 2):
        x = cx + ((i + 0.5) / (3 + 2 * herbe) * 2 - 1 if fleurie else r.uniform(-0.5, 0.5)) * larg * 0.9
        dx, h = r.uniform(-3, 3), haut * r.uniform(0.8, 1.35)
        t.brin(x, cy, dx, h, R[1], 1, 0.06, -0.05, 60 + i)
        X, Y = bout(t, x, cy, dx, h, 0.06)
        fleur(t, X, Y, noms[(i * (1 + herbe % 2) + herbe + teinte) % 4], 80 + i)
    t.bords(R[0])
    return t.im


PROPOSITIONS = {'a': graminees, 'b': drue, 'c': fleuri}


def feuille(dessin):
    out = Image.new('RGBA', (L * 5, H * 24))
    for teinte in range(4):
        for f in range(2):
            for herbe in range(3):
                for i, p in enumerate(PENTES):
                    out.paste(dessin(herbe, teinte, bool(f), p), (i * L, (herbe + 3 * (2 * teinte + f)) * H))
    return out


def main():
    d = sys.argv[1]
    os.makedirs(d, exist_ok=True)
    fs = {k: feuille(f) for k, f in PROPOSITIONS.items()}
    planche = Image.new('RGBA', (L * 13 + 40, H * 8 + 20), (126, 168, 58, 255))
    for i, (k, f) in enumerate(fs.items()):
        f.save(os.path.join(d, f'herbe_{k}.png'))
        print(k, f.size, len({p for p in f.get_flattened_data() if p[3] == 255}), 'couleurs')
        for r in range(24):
            planche.alpha_composite(f.crop((0, r * H, L, r * H + H)), (10 + i * (L * 3 + 20) + (r % 3) * (L + 2), 10 + (r // 3) * H))
    planche.resize((planche.width * 3, planche.height * 3), 0).save(os.path.join(d, 'planche.png'))


if __name__ == '__main__':
    main()
