#!/usr/bin/env python3
"""L'icône du panneau solaire (32 × 32) : « le tournesol » de la carte (scripts/carte/panneau_tournesol.py), ramené à
la taille de l'icône et repeint dans le style des icônes (scripts/icones/hd32.py) : peu de couleurs (une palette
courte, posée par taches), un contour d'un pixel, noir côté ombre (en bas, à droite), le ton le plus sombre côté
lumière ; pas d'ombre au sol.

Écrit scripts/icones/reference/panneau_solaire.png (que hd32.py recopie) et assets/icones/hd_panneau_solaire.png.

    python3 scripts/icones/panneau_solaire.py      puis : python3 scripts/icones/build.py
"""
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
import panneau_tournesol  # noqa: E402

N = 32
COULEURS = 18          # la palette courte (sans le contour)
NOIR = (0, 0, 0)


def icone():
    im = panneau_tournesol.dessin()
    a = np.array(im)
    # (sans le contour de la carte : on repose celui des icônes)
    sombre = (a[..., 3] > 0) & (np.abs(a[..., :3].astype(int) - panneau_tournesol.CONTOUR).sum(2) < 4)
    a[sombre, 3] = 0
    im = Image.fromarray(a, 'RGBA')
    im = im.crop(im.getbbox())
    # ramené dans 30 × 30 (le contour fait le reste), sans flou : le plus proche voisin sur un dessin réduit en boîte
    k = 30 / max(im.size)
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    petit = im.resize((w, h), Image.BOX)
    a = np.array(petit)
    a[..., 3] = np.where(a[..., 3] >= 128, 255, 0)
    # la palette courte
    rgb = Image.fromarray(a[..., :3], 'RGB').quantize(COULEURS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    a[..., :3] = np.array(rgb.convert('RGB'))
    out = np.zeros((N, N, 4), np.uint8)
    x0, y0 = (N - w) // 2, N - 1 - h
    out[y0:y0 + h, x0:x0 + w] = a
    # le contour : noir côté ombre (en bas, à droite), le ton le plus sombre de la matière côté lumière
    opq = out[..., 3] > 0
    bord = np.zeros_like(opq)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        bord |= np.roll(np.roll(opq, dy, 0), dx, 1)
    bord &= ~opq
    for y, x in zip(*np.nonzero(bord)):
        # le voisin opaque : à gauche ou au-dessus → ce pixel est côté ombre (en bas, à droite) : noir
        ombre = (x > 0 and opq[y, x - 1]) or (y > 0 and opq[y - 1, x])
        if ombre:
            c = NOIR
        else:
            vois = [out[y + dy, x + dx, :3] for dy, dx in ((1, 0), (0, 1)) if y + dy < N and x + dx < N and opq[y + dy, x + dx]]
            c = tuple(int(v * 0.35) for v in vois[0]) if vois else NOIR
        out[y, x, :3] = c
        out[y, x, 3] = 255
    return Image.fromarray(out, 'RGBA')


if __name__ == '__main__':
    im = icone()
    im.save(os.path.join(ICI, 'reference', 'panneau_solaire.png'))
    im.save(os.path.join(RACINE, 'assets', 'icones', 'hd_panneau_solaire.png'))
    a = np.array(im)
    print(len({tuple(p[:3]) for p in a.reshape(-1, 4) if p[3]}), 'couleurs')
