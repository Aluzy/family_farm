# La lunette astronomique (data/recipes.json ATELIER.BLOCS lunette, `dessin`) : l'objet qu'on pose dehors, sur deux
# cases ; un appui dessus, le soir, ouvre le ciel vu dans la lunette (js/ui/lunette.js).
#
# Le dessin vient d'un visuel en pixel art (1024 × 1024, un pixel d'art tous les 8 px, sur un fond gris) : on isole
# la lunette (ce qui est saturé ou sombre, d'un seul tenant), on lit un pixel d'art par case de 8 (la médiane de son
# milieu) ; ces 70 × 101 pixels sont gardés dans scripts/batiments/originaux/lunette.png. Puis on les ramène à la
# taille de la carte (ECHELLE : une moyenne prémultipliée, le contraste relevé), avec un contour sombre d'un pixel.
#
#   python3 scripts/batiments/lunette.py                       écrit assets/meuble_lunette.png
#   python3 scripts/batiments/lunette.py --apercu              écrit aussi apercu_lunette.png (agrandi, sur l'herbe)
#   python3 scripts/batiments/lunette.py --visuel <image.png>  relit d'abord les pixels d'un nouveau visuel
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
from pixel import ASSETS, ROOT  # noqa: E402

SOURCE = os.path.join(HERE, 'originaux', 'lunette.png')
GRILLE, DECALAGE = 8, 7                      # un pixel d'art tous les 8 px, la grille commence à 7
GRAINE = (600, 512)                          # (y, x) un point de la lunette (le pied)
ECHELLE = 0.4                                # 70 × 101 pixels d'art → 28 × 40
CONTOUR = (28, 18, 14)


def masque(a):
    """La lunette : ce qui n'est pas le fond gris (saturé ou sombre), d'un seul tenant autour de GRAINE."""
    mx = a.max(2)
    m = (mx - a.min(2) > 38) | (mx < 95)
    m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(9))) > 128
    h, w = m.shape
    vu = np.zeros_like(m)
    q = deque([GRAINE])
    vu[GRAINE] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            Y, X = y + dy, x + dx
            if 0 <= Y < h and 0 <= X < w and m[Y, X] and not vu[Y, X]:
                vu[Y, X] = True
                q.append((Y, X))
    return vu


def natif(visuel):
    """Les pixels d'art du visuel : un par case de GRILLE px (la médiane du milieu de la case)."""
    a = np.asarray(Image.open(visuel).convert('RGB')).astype(int)
    m = masque(a)
    ys, xs = np.where(m)
    x0 = xs.min() - ((xs.min() - DECALAGE) % GRILLE)
    y0 = ys.min() - ((ys.min() - DECALAGE) % GRILLE)
    w, h = (xs.max() + 1 - x0 + GRILLE - 1) // GRILLE, (ys.max() + 1 - y0 + GRILLE - 1) // GRILLE
    out = np.zeros((h, w, 4), 'uint8')
    for j in range(h):
        for i in range(w):
            ya, xa = y0 + j * GRILLE + 2, x0 + i * GRILLE + 2
            if m[ya:ya + 4, xa:xa + 4].mean() > 0.5:
                out[j, i, :3] = np.median(a[ya:ya + 4, xa:xa + 4].reshape(-1, 3), axis=0)
                out[j, i, 3] = 255
    return Image.fromarray(out, 'RGBA')


def reduit(im, k):
    """Ramené à k fois sa taille : une moyenne prémultipliée, les bords nets (opaque ou rien), le contraste relevé,
    un contour sombre d'un pixel."""
    w, h = round(im.width * k), round(im.height * k)
    a = np.asarray(im).astype(float)
    al = a[..., 3:4] / 255
    pm = Image.fromarray(np.concatenate([a[..., :3] * al, a[..., 3:4]], 2).astype('uint8'), 'RGBA')
    r = np.asarray(pm.resize((w, h), Image.BOX)).astype(float)
    al = r[..., 3:4] / 255
    rgb = r[..., :3] / np.maximum(al, 1e-3)
    out = np.zeros((h + 2, w + 2, 4), 'uint8')                # (un pixel de marge pour le contour)
    plein = al[..., 0] > 0.45
    out[1:-1, 1:-1][plein, :3] = np.clip(rgb[plein], 0, 255)
    out[1:-1, 1:-1][plein, 3] = 255
    p = np.asarray(ImageEnhance.Contrast(Image.fromarray(out, 'RGBA')).enhance(1.12)).copy()
    A = p[..., 3] > 0
    bord = np.zeros_like(A)
    bord[1:] |= A[:-1]
    bord[:-1] |= A[1:]
    bord[:, 1:] |= A[:, :-1]
    bord[:, :-1] |= A[:, 1:]
    p[bord & ~A] = (*CONTOUR, 255)
    return Image.fromarray(p, 'RGBA')


def main():
    if '--visuel' in sys.argv:
        natif(sys.argv[sys.argv.index('--visuel') + 1]).save(SOURCE, optimize=True)
    im = reduit(Image.open(SOURCE).convert('RGBA'), ECHELLE)
    im.save(os.path.join(ASSETS, 'meuble_lunette.png'), optimize=True)
    n = len({p[:3] for p in im.get_flattened_data() if p[3]})
    print(f'la lunette : {im.width} × {im.height}, {n} couleurs')
    if '--apercu' in sys.argv:
        ap = Image.new('RGBA', (im.width + 8, im.height + 8), (92, 132, 64, 255))
        ap.alpha_composite(im, (4, 4))
        ap.resize((ap.width * 6, ap.height * 6), Image.NEAREST).save(os.path.join(ROOT, 'apercu_lunette.png'))


if __name__ == '__main__':
    main()
