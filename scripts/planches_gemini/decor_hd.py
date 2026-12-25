#!/usr/bin/env python3
"""Les meubles des quatre planches générées (scripts/carte/planches : commerces_mobilier, restaurant_decor, salon_decor,
etable_decor), en définition fine : K = 1,5 px d'image par px de jeu, comme ceux de retour_hd.py (js/carte/ferme/config.js
BLOCS_CARTE.hd.echelle). Les mêmes découpes que scripts/batiments (mobilier_commerces.py, decor_restaurant.py,
decor_salon.py, decor_etable.py), réduites moins fort, par moyenne : assets/meublehd_<nom>.png, que la carte prend à la
place de meuble_<nom>.png.

    python3 scripts/planches_gemini/decor_hd.py [--apercu <png>]     puis : python3 scripts/carte/atlas.py
(il faut OpenCV : pip install -r requirements.txt)
"""
import os
import sys

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'batiments'))
import decor_etable as etable              # noqa: E402
import decor_restaurant as restaurant      # noqa: E402
import decor_salon as salon                # noqa: E402
import mobilier_commerces as commerces     # noqa: E402

ASSETS = os.path.join(RACINE, 'assets')
K = 1.5
# (gardés à leur taille : ils n'auraient rien de plus)
SANS = set()


def fins():
    """(nom, l'image d'aujourd'hui, la fine) de chaque meuble en jeu."""
    for module, coupe, clarte in ((commerces, commerces.element, 1), (restaurant, restaurant.element, restaurant.ECLAIRCIR),
                                  (salon, restaurant.element, 1), (etable, restaurant.element, 1)):
        planche = Image.open(module.PLANCHE).convert('RGB')
        for nom, spec in module.ELEMENTS.items():
            chemin = os.path.join(ASSETS, f'meuble_{nom}.png')
            if nom in SANS or not os.path.exists(chemin):
                continue
            if module is commerces:
                spec = (spec[0], spec[1], round(spec[2] * K))
            else:
                spec = (spec[0], round(spec[1] * K), {**spec[2], 'moyenne': True})
            im = coupe(spec, planche)
            if clarte != 1:
                im = restaurant.eclaircir(im, clarte)
            yield nom, Image.open(chemin).convert('RGBA'), im


def main():
    faits = []
    for nom, ancien, im in fins():
        im.save(os.path.join(ASSETS, f'meublehd_{nom}.png'), optimize=True)
        faits.append((nom, ancien, im))
    if '--apercu' in sys.argv:
        dest = sys.argv[sys.argv.index('--apercu') + 1]
        toile, x, y, rang = Image.new('RGBA', (1800, 4000), (196, 170, 130, 255)), 6, 6, 0
        for _nom, a, n in faits:
            a, n = a.resize((a.width * 3, a.height * 3), 0), n.resize((n.width * 2, n.height * 2), 0)
            if x + a.width + n.width + 14 > toile.width:
                x, y, rang = 6, y + rang + 10, 0
            toile.alpha_composite(a, (x, y))
            toile.alpha_composite(n, (x + a.width + 3, y))
            x, rang = x + a.width + n.width + 14, max(rang, a.height, n.height)
        toile.crop((0, 0, toile.width, y + rang + 6)).save(dest)
    print(f'{len(faits)} meubles en définition fine')


if __name__ == '__main__':
    main()
