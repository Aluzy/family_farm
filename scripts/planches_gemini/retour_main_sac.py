#!/usr/bin/env python3
"""La main et le sac à dos dessinés par Gemini (main_sac/retour.jpg ; leur gabarit : planche_main_sac.py), sur fond
magenta. Leur grille est régulière : PAS px d'image par px de l'icône ; son calage se cherche dessin par dessin (là où
les couleurs changent le plus aux bords des cases). Chaque pixel prend la couleur médiane du cœur de sa case. Écrit, en
32 × 32, COULEURS couleurs au plus (la règle des icônes de l'inventaire) :

- assets/icones/hd_main.png : la main ouverte (la roue d'outils) ;
- assets/icones/hd_sac_a_dos.png : le sac fermé ; hd_sac_a_dos_ouvert.png : le même, la sacoche ouverte.

    python3 scripts/planches_gemini/retour_main_sac.py     puis : python3 scripts/icones/build.py"""
import os

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
ICONES = os.path.join(os.path.dirname(os.path.dirname(ICI)), 'assets', 'icones')
PAS = 1137 / 1081 * 10      # (la planche revient un peu agrandie)
COULEURS = 28
# (les boîtes des dessins retenus, en px d'image, dans leur case)
DESSINS = {'hd_main': (385, 48, 752, 408), 'hd_sac_a_dos': (385, 462, 752, 822), 'hd_sac_a_dos_ouvert': (764, 462, 1131, 822)}


def calage(rgb, axe):
    """Le décalage (0 à PAS) de la grille le long d'un axe : les bords des cases tombent sur les changements de couleur."""
    saut = np.abs(np.diff(rgb, axis=axe)).sum(axis=2).sum(axis=1 - axe)
    n = len(saut)
    note = lambda d: sum(saut[round(p) - 1] for p in np.arange(d + PAS, n - 1, PAS))
    return max(np.arange(0, PAS, 0.25), key=note)


def pixels(rgb):
    dy, dx = calage(rgb, 0), calage(rgb, 1)
    h, w = int((rgb.shape[0] - dy) / PAS), int((rgb.shape[1] - dx) / PAS)
    out = np.zeros((h, w, 3))
    for y in range(h):
        for x in range(w):
            y0, x0 = dy + y * PAS, dx + x * PAS
            case = rgb[round(y0 + 0.28 * PAS):round(y0 + 0.72 * PAS) + 1, round(x0 + 0.28 * PAS):round(x0 + 0.72 * PAS) + 1]
            out[y, x] = np.median(case.reshape(-1, 3), axis=0)
    return out


def fondre(p, m):
    """Les couleurs du dessin ramenées à COULEURS : les deux tons les plus proches se fondent, jusqu'au compte (une petite
    tache d'une autre couleur, une boucle, une fane, garde la sienne)."""
    pts = p[m]
    groupes = [[i] for i in range(len(pts))]
    tons = pts.copy()
    d = ((tons[:, None] - tons[None]) ** 2).sum(axis=2)
    np.fill_diagonal(d, np.inf)
    for _ in range(len(pts) - COULEURS):
        a, b = np.unravel_index(d.argmin(), d.shape)
        groupes[a] += groupes[b]
        groupes[b] = []
        tons[a] = pts[groupes[a]].mean(axis=0)
        d[b] = d[:, b] = np.inf
        libre = [k for k, g in enumerate(groupes) if g and k != a]
        d[a, libre] = d[libre, a] = ((tons[libre] - tons[a]) ** 2).sum(axis=1)
    out = np.zeros_like(p)
    neuf = pts.copy()
    for k, g in enumerate(groupes):
        if g:
            neuf[g] = tons[k]
    out[m] = neuf
    return out


def icone(rgb):
    p = pixels(rgb)
    dessin = np.minimum(p[..., 0], p[..., 2]) - p[..., 1] < 90       # (le reste : le magenta)
    ys, xs = np.nonzero(dessin)
    p, m = (a[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for a in (p, dessin))
    h, w = m.shape
    assert h <= 32 and w <= 32, (w, h)
    im = Image.fromarray(np.dstack([fondre(p, m), m * 255]).round().astype('uint8'))
    out = Image.new('RGBA', (32, 32))
    out.paste(im, ((32 - w) // 2, 32 - h if h > 30 else (33 - h) // 2), im)
    return out


def main():
    rgb = np.asarray(Image.open(os.path.join(ICI, 'main_sac', 'retour.jpg')).convert('RGB')).astype(float)
    for nom, (x0, y0, x1, y1) in DESSINS.items():
        im = icone(rgb[y0:y1, x0:x1])
        im.save(os.path.join(ICONES, f'{nom}.png'))
        print(nom, im.getbbox(), len({p for p in im.get_flattened_data() if p[3]}), 'couleurs')


if __name__ == '__main__':
    main()
