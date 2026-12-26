#!/usr/bin/env python3
"""Les icônes des champignons de l'île : leur dessin de la carte (scripts/carte/originaux/vegetation_hd/), deux fois moins
fin (ses vrais pixels), posé dans une case de 32 × 32, sans son ombre au sol.
Le détourage avait percé le blanc des chapeaux (les reflets, les pois) : --boucher rebouche ces trous dans les originaux.

    python3 scripts/icones/champignons.py [--boucher]     puis (--boucher) scripts/carte/vegetation.py ; scripts/icones/build.py"""
import os
import sys

import numpy as np
from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RACINE, 'scripts', 'carte', 'originaux')
SORTIE = os.path.join(RACINE, 'assets', 'icones')
ICONES = {                          # l'icône → son dessin
    'hd_amanite': 'champignons_0', 'hd_cepe': 'champignons_1', 'hd_mousseron': 'champignons_2', 'hd_champignon_paris': 'champignons_3',
    'hd_mycene': 'champignon_blanc_0', 'hd_girolle': 'champignon_jaune_0', 'hd_entolome': 'champignon_bleu_0',
    'hd_champignon_lumineux': 'champignons_lumineux_0',
}

COULEURS = 28


def dedans(m):
    """Les pixels vides que le dessin `m` (True : opaque) entoure."""
    dehors = np.zeros_like(m)
    dehors[0], dehors[-1], dehors[:, 0], dehors[:, -1] = ~m[0], ~m[-1], ~m[:, 0], ~m[:, -1]
    while True:
        v = dehors.copy()
        v[1:] |= dehors[:-1]
        v[:-1] |= dehors[1:]
        v[:, 1:] |= dehors[:, :-1]
        v[:, :-1] |= dehors[:, 1:]
        v &= ~m
        if (v == dehors).all():
            return ~m & ~dehors
        dehors = v


def bouche(im):
    """Les trous reprennent la couleur de leur tour, éclaircie (c'étaient des blancs)."""
    a = np.array(im.convert('RGBA')).astype(float)
    plein = a[..., 3] >= 128
    trous = dedans(plein)
    n = int(trous.sum())
    fait, k = plein.copy(), 0
    while (trous & ~fait).any():
        k += 1
        suite = []
        for y, x in np.argwhere(trous & ~fait):
            v = [a[y + d, x + e, :3] for d in (-1, 0, 1) for e in (-1, 0, 1) if fait[y + d, x + e]]
            if v:
                suite.append((y, x, np.mean(v, 0)))
        for y, x, c in suite:
            a[y, x] = [*(c + (np.array([246, 255, 250]) - c) * min(0.6, 0.3 * k)), 255]
            fait[y, x] = True
    return Image.fromarray(a.round().astype('uint8')), n


def icone(im):
    im = im.resize((im.width // 2, im.height // 2), Image.NEAREST)
    a = np.array(im)
    a[a[..., 3] < 200] = 0
    a[a[..., 3] > 0, 3] = 255
    im = Image.fromarray(a)
    im = im.crop(im.getbbox())
    if im.width > 32:               # (un chapeau trop large d'un px ou deux : son milieu)
        g = (im.width - 32) // 2
        im = im.crop((g, 0, g + 32, im.height))
    # (peu de couleurs, comme les autres icônes de l'inventaire : CLAUDE.md)
    alpha = im.getchannel('A')
    im = im.convert('RGB').quantize(COULEURS, dither=Image.Dither.NONE).convert('RGBA')
    im.putalpha(alpha)
    im = Image.composite(im, Image.new('RGBA', im.size), alpha.point(lambda v: 255 if v else 0))
    out = Image.new('RGBA', (32, 32))
    out.alpha_composite(im, ((32 - im.width) // 2, 31 - im.height))
    return out


def main():
    if '--boucher' in sys.argv:
        for d in ('vegetation', 'vegetation_hd'):
            for nom in sorted(os.listdir(os.path.join(ORIG, d))):
                if nom.startswith('champignon'):
                    f = os.path.join(ORIG, d, nom)
                    im, n = bouche(Image.open(f))
                    if n:
                        im.save(f)
                        print(f'{d}/{nom} : {n} px rebouchés')
    for nom, dessin in ICONES.items():
        im = icone(Image.open(os.path.join(ORIG, 'vegetation_hd', dessin + '.png')).convert('RGBA'))
        im.save(os.path.join(SORTIE, nom + '.png'))
        print(f'assets/icones/{nom}.png')


if __name__ == '__main__':
    main()
