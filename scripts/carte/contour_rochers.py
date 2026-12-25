"""Le contour des rochers de l'île (rocher, rocher_moussu) sans trait noir : chaque pixel presque noir du bord prend la
pierre trois teintes plus claires que la plus foncée (la rampe du dessin en TEINTES tons, de son noir à son plus
clair), dans la teinte de la pierre ; les noirs du dedans (les fissures, le pied) restent.

village_hd.py l'applique à chaque rocher qu'il pose ; relancé seul, il reprend assets/roches.png et roches_hd.png
(sans effet sur un rocher déjà fait) :

    python3 scripts/carte/contour_rochers.py
"""
import json
import os

import numpy as np
from PIL import Image

A = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets')
SORTES = ('rocher', 'rocher_moussu')
TEINTES = 10
PLUS = 3
NOIR = 24       # (la clarté au plus d'un pixel du trait : la pierre la plus sombre est au-dessus)


def clarte(c):
    return c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11


def adoucir(im, epais=1):
    """Le dessin `im` (RGBA), son trait noir du bord (au plus `epais` px) adouci."""
    a = np.asarray(im.convert('RGBA')).copy()
    plein = a[..., 3] > 0
    L = clarte(a[..., :3].astype(float))
    noir = plein & (L < NOIR)
    # le trait : les pixels noirs qu'on atteint depuis le vide en ne passant que par eux, `epais` px au plus
    bord = ~plein
    trait = np.zeros_like(noir)
    for _ in range(epais):
        voisin = np.zeros_like(bord)
        p = np.pad(bord, 1, constant_values=True)
        for dy, dx in ((0, 1), (2, 1), (1, 0), (1, 2)):
            voisin |= p[dy:dy + bord.shape[0], dx:dx + bord.shape[1]]
        neuf = noir & voisin & ~trait
        trait |= neuf
        bord = bord | neuf
    if not trait.any():
        return im
    # la pierre : les pixels gris-brun du dedans (ni la mousse), rangés du sombre au clair
    c = a[..., :3].astype(int)
    pierre = plein & ~trait & (c[..., 1] <= c[..., 0] + 4)
    tons = c[pierre]
    rampe = np.linspace(L[trait].min(), np.percentile(L[pierre], 98), TEINTES)
    vise = rampe[PLUS]
    pres = tons[np.argsort(np.abs(clarte(tons.astype(float)) - vise))[:max(8, len(tons) // 40)]]
    a[trait, :3] = np.round(pres.mean(axis=0))
    return Image.fromarray(a, 'RGBA')


def main():
    with open(os.path.join(A, 'roches.json'), encoding='utf-8') as f:
        table = json.load(f)
    for fichier, k in (('roches.png', 1), ('roches_hd.png', 4)):
        planche = Image.open(os.path.join(A, fichier)).convert('RGBA')
        for sorte in SORTES:
            for x, y, w, h, *_ in table[sorte]:
                case = (x * k, y * k, (x + w) * k, (y + h) * k)
                planche.paste(adoucir(planche.crop(case), 2 * k), case[:2])
        planche.save(os.path.join(A, fichier), optimize=True)


if __name__ == '__main__':
    main()
