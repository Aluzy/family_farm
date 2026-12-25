#!/usr/bin/env python3
"""Le retour de Gemini des poissons (poissons/retour.jpg) : les 12 espèces des cases vides de la planche
(planches.py planche_poissons, NOUVEAUX) en icônes de 32 × 32 : scripts/icones/reference/<poisson>.png, que
scripts/icones/hd32.py copie telles quelles (assets/icones/hd_<poisson>.png).

Gemini a peint plus fin que demandé (des pixels de 2 px, pas de 4) : chaque poisson est réduit par moyenne de ses
pixels (le fond blanc ne compte pas) à 28 px au plus, ramené à peu de couleurs (le style des icônes), cerné d'un
contour tiré de sa couleur, foncée (plus côté ombre) et posé au milieu de sa case de 32 × 32, un peu sous le milieu comme les autres.

    python3 scripts/planches_gemini/retour_poissons.py [--apercu]
"""
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'batiments'))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
import decor_restaurant as decor   # noqa: E402

# (l'ordre des cases vides de la planche, après les 9 poissons du jeu)
POISSONS = ['carpe', 'tanche', 'perche', 'gardon', 'anguille', 'maquereau', 'rouget', 'sole', 'merlan', 'thon',
            'lotte', 'congre']
DEJA = 9
COLONNES, CW, CH, TITRE = 7, 220, 240, 40   # (la grille de la planche d'origine : planches.py grille)
LARGEUR = 1541                              # (la largeur de la planche d'origine)
LARGE, HAUT = 28, 28                        # (la place du poisson, sans son contour : 30 de large au plus)
COULEURS = 22                               # (le poisson, sans son contour)
TOTAL = 30                                  # (avec le contour : les icônes ont 10 à 30 couleurs)
BLANC = 228
N = 32
SORTIE = os.path.join(RACINE, 'scripts', 'icones', 'reference')


def lire(img, x0, y0, x1, y1, dessin=None):
    """Le poisson de la boîte (x0, y0, x1, y1) de l'image revenue, réduit par moyenne (ses pixels seuls, pas le fond)
    dans LARGE × HAUT (sans le contour), peu de couleurs (COULEURS), cerné d'un contour d'un pixel. `dessin` : une
    fonction (la case → ses pixels) pour un dessin qui a du blanc à l'intérieur (retour_cocotier.py)."""
    a = np.asarray(img.convert('RGB')).astype(float)
    case = a[y0:y1, x0:x1]
    masque = decor.plus_grande(dessin(case) if dessin else (case < BLANC).any(axis=2))
    ys, xs = np.nonzero(masque)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    z = min(LARGE / (bx1 - bx0), HAUT / (by1 - by0))
    w, h = max(1, round((bx1 - bx0) * z)), max(1, round((by1 - by0) * z))
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            xa, xb = bx0 + int(i / z), bx0 + max(int(i / z) + 1, int((i + 1) / z))
            ya, yb = by0 + int(j / z), by0 + max(int(j / z) + 1, int((j + 1) / z))
            m = masque[ya:yb, xa:xb]
            if m.mean() < 0.5:
                continue
            out[j, i] = (*np.round(case[ya:yb, xa:xb][m].mean(axis=0)).astype(np.uint8), 255)
    im = Image.fromarray(out, 'RGBA')
    # (peu de couleurs : la palette de l'icône, tirée de ses pixels)
    plein = np.asarray(im)[..., 3] > 0
    q = im.convert('RGB').quantize(COULEURS, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).convert('RGB')
    rgba = np.dstack([np.asarray(q), np.where(plein, 255, 0).astype(np.uint8)])
    return contour(rgba)


def contour(a):
    """Le contour d'un pixel, comme les poissons du jeu : la couleur du poisson qu'il borde, foncée (plus côté ombre,
    à droite et en bas ; moins côté lumière, à gauche et en haut), un peu refroidie ; jamais un noir commun à tous."""
    h, w = a.shape[:2]
    out = np.zeros((h + 2, w + 2, 4), np.uint8)
    out[1:-1, 1:-1] = a
    plein = out[..., 3] > 0
    res = out.copy()
    for y in range(h + 2):
        for x in range(w + 2):
            if plein[y, x]:
                continue
            # (les voisins pleins : à gauche ou au-dessus, ce bord est côté ombre ; à droite ou en dessous, côté lumière)
            ombre = [out[y, x - 1]] if x > 0 and plein[y, x - 1] else []
            ombre += [out[y - 1, x]] if y > 0 and plein[y - 1, x] else []
            lumiere = [out[y, x + 1]] if x < w + 1 and plein[y, x + 1] else []
            lumiere += [out[y + 1, x]] if y < h + 1 and plein[y + 1, x] else []
            voisins, k = (ombre, 0.46) if ombre else (lumiere, 0.62)
            if not voisins:
                continue
            r, g, b = np.mean([v[:3] for v in voisins], axis=0)
            res[y, x] = (round(r * k), round(g * k * 0.97), round(b * k * 1.05 + 4), 255)
    # (le dessin entier, contour compris, ramené à TOTAL couleurs : le style des icônes)
    plein = res[..., 3] > 0
    q = np.asarray(Image.fromarray(res[..., :3]).quantize(TOTAL, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).convert('RGB'))
    return Image.fromarray(np.dstack([q, np.where(plein, 255, 0).astype(np.uint8)]), 'RGBA')


def en_case(im):
    """Le poisson au milieu de sa case de 32 × 32, un peu sous le milieu comme les autres."""
    out = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    out.alpha_composite(im, ((N - im.width) // 2, min(N - im.height, (N - im.height + 1) // 2 + 1)))
    return out


def main():
    img = Image.open(os.path.join(ICI, 'poissons', 'retour.jpg'))
    e = img.width / LARGEUR
    icones = []
    for n, nom in enumerate(POISSONS):
        c = DEJA + n
        x, y = (c % COLONNES) * CW, TITRE + (c // COLONNES) * CH
        boite = (round((x + 6) * e), round((y + 6) * e), round((x + CW - 6) * e), round((y + CH - 62) * e))
        im = en_case(lire(img, *boite))
        im.save(os.path.join(SORTIE, nom + '.png'))
        icones.append((nom, im))
        couleurs = len({p for p in im.get_flattened_data() if p[3]})
        print(f'{nom} : {couleurs} couleurs')
    if '--apercu' in sys.argv:
        z = 6
        ap = Image.new('RGBA', (len(icones) * (N * z + 8), N * z), (196, 168, 128, 255))
        for i, (_, im) in enumerate(icones):
            ap.alpha_composite(im.resize((N * z, N * z), Image.NEAREST), (i * (N * z + 8), 0))
        ap.save(os.path.join(ICI, 'poissons', 'apercu_retour.png'))


if __name__ == '__main__':
    main()
