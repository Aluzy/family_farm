#!/usr/bin/env python3
"""Le logo dessiné par Gemini (logo/retour.jpg ; son gabarit : planches_rochers.py), sur fond magenta. Sa grille est
régulière : PAS px d'image par px de dessin. Chaque pixel prend la couleur médiane du cœur de sa case (ni le flou du
JPEG, ni le magenta du bord). Écrit :

- assets/logo.png (180 × 90) : le double de l'ancien (90 × 45), le même cadrage ;
- assets/chargement_lettres.png (180 × 90) : ses seules lettres, en blanc, le masque de leur irisation (jeu.html, index.html).

    python3 scripts/planches_gemini/retour_logo.py"""
import os

import numpy as np
from PIL import Image

import detourage as D

ICI = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(os.path.dirname(ICI)), 'assets')
PAS = 6.72
L, H = 180, 90


def pixels(rgb):
    h, w = round(rgb.shape[0] / PAS - 0.5), round(rgb.shape[1] / PAS)
    out = np.zeros((h, w, 3))
    for y in range(h):
        for x in range(w):
            case = rgb[int(np.ceil((y + 0.2) * PAS)):int((y + 0.8) * PAS) + 1, int(np.ceil((x + 0.2) * PAS)):int((x + 0.8) * PAS) + 1]
            out[y, x] = np.median(case.reshape(-1, 3), axis=0)
    return out


def voisins(y, x, m):
    return [(v, u) for v in range(max(0, y - 1), min(m.shape[0], y + 2)) for u in range(max(0, x - 1), min(m.shape[1], x + 2))
            if (v, u) != (y, x)]


def sans_reflet(rgb, masque):
    """Le dessin sans le reflet du magenta : au bord (et dans les jours refermés), un pixel qui en est teinté prend la
    couleur de ses voisins du dedans, assombrie : le contour du pétale, de la lune."""
    out = rgb.copy()
    m = masque.copy()
    for pts in D.taches(masque):          # (les miettes)
        if len(pts) < 12:
            m[tuple(zip(*pts))] = False
    teinte = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    bord = np.zeros_like(m)
    for y, x in zip(*np.nonzero(m)):
        bord[y, x] = any(not m[q] for q in voisins(y, x, m))
    for y, x in zip(*np.nonzero(m)):
        V = [q for q in voisins(y, x, m) if m[q]]
        dedans = [q for q in V if not bord[q]]
        if bord[y, x] and teinte[y, x] > 38 and dedans:
            out[y, x] = np.mean([rgb[q] for q in dedans], axis=0) * (0.62, 0.58, 0.66)
        elif not bord[y, x] and teinte[y, x] > 60 and sum(teinte[q] > 40 for q in V) <= 2:   # (un point seul)
            out[y, x] = np.median([rgb[q] for q in V], axis=0)
    return out, m


def lettres(rgb, masque):
    """Les lettres : le pervenche (clair, bleu, à peine violet) ; pas les fleurs bleues (plus vives), par taches entières."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = masque & (b > 185) & (b - r > 40) & (r > 110) & (g - r > -12) & (g - r < 40) & (b - g > 35)
    out = np.zeros_like(m)
    for pts in D.taches(m):
        if len(pts) >= 12:
            out[tuple(zip(*pts))] = True
    return out


def main():
    rgb = pixels(np.asarray(Image.open(os.path.join(ICI, 'logo', 'retour.jpg')).convert('RGB')).astype(float))
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    masque = ~((r > 200) & (b > 200) & (g < 70))
    traits = lettres(rgb, masque)
    rgb, masque = sans_reflet(rgb, masque)
    ys, xs = np.nonzero(masque)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    print('dessin', x1 - x0, '×', y1 - y0)
    im = Image.fromarray(np.dstack([rgb, masque * 255]).astype(np.uint8), 'RGBA').crop((x0, y0, x1, y1))
    le = Image.fromarray(((traits & masque) * 255).astype(np.uint8), 'L').crop((x0, y0, x1, y1))
    ou = ((L - im.width) // 2, (H - im.height) // 2)
    # (256 tons au plus : l'image est écrite dans la page du jeu, scripts/build-site.mjs)
    a = im.getchannel('A')
    im = im.convert('RGB').quantize(255, kmeans=4, dither=Image.NONE).convert('RGBA')
    im.putalpha(a)
    for nom, src in (('logo', im), ('chargement_lettres', Image.merge('RGBA', (*[Image.new('L', le.size, 255)] * 3, le)))):
        out = Image.new('RGBA', (L, H))
        out.paste(src, ou, src.getchannel('A'))
        tons = {c: k + 1 for k, c in enumerate(sorted({p for _, p in out.getcolors(L * H) if p[3]}))}
        plan = Image.new('P', (L, H))
        plan.putdata([tons.get(p, 0) for p in out.get_flattened_data()])
        plan.putpalette([0, 0, 0] + [v for c in tons for v in c[:3]])
        out = plan
        out.save(os.path.join(ASSETS, nom + '.png'), optimize=True, transparency=0)
        print(f'assets/{nom}.png', out.size, os.path.getsize(os.path.join(ASSETS, nom + '.png')), 'octets')


if __name__ == '__main__':
    main()
