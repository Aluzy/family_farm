#!/usr/bin/env python3
"""Les planches des rochers et du logo à faire dessiner par Gemini (nano banana), chacune avec sa consigne (consigne.md) :

  rochers/gabarit_rochers.png     les rochers, les blocs, les rochers moussus, les galets et les pierres à ramasser ;
  rochers/gabarit_gisements.png   les gisements (fer, cuivre, or, platine) et les cristaux (quartz, améthyste) ;
  rochers/references.png          le style à suivre : des dessins de Gemini déjà en jeu, à leur pleine finesse ;
  logo/gabarit.png                le logo d'avant (assets/logo.png en 90 × 45), agrandi ; le nouveau : retour_logo.py ;
  logo/style.png                  le village de l'île : le style à suivre.

Le fond est magenta (#FF00FF : detourage.py). Rien ici n'entre dans le jeu (voir planches.py, dont viennent les outils).

    python3 scripts/planches_gemini/planches_rochers.py"""
import json
import os

from PIL import Image, ImageDraw

import retour_mobilier
from planches import ASSETS, ICI, MAGENTA, coller, ecrire, grille as grille_blanche
from planches_dehors import a_dessiner, ouvrir, sans_ombre, serre

ROCHES = json.load(open(os.path.join(ASSETS, 'roches.json'), encoding='utf-8'))
K = 8
# (sorte, nom, combien de ses dessins : les autres viendront d'eux, retournés)
ROCHERS = [('rocher', 'Rocher', 4), ('bloc', 'Gros bloc', 4), ('rocher_moussu', 'Rocher moussu', 3),
           ('galets', 'Galets', 3), ('pierres', 'Pierres', 3), ('pierres_moussues', 'Pierres moussues', 3)]
GISEMENTS = [('gisement_fer', 'Fer', 3), ('gisement_cuivre', 'Cuivre', 3), ('gisement_or', 'Or', 3),
             ('gisement_platine', 'Platine', 3), ('cristaux_quartz', 'Quartz', 3), ('cristaux_amethyste', 'Améthyste', 3)]


def grille(*a, **k):
    return grille_blanche(*a, **{'fond': MAGENTA, **k})


def roche(sorte, k):
    x, y, w, h = ROCHES[sorte][k][:4]
    im = serre(sans_ombre(ouvrir('roches.png').crop((x, y, x + w, y + h))))
    # (un trou dans la pierre — le magenta s'y verrait — prend la couleur de son voisin)
    fond = Image.new('L', (im.width + 2, im.height + 2), 0)
    fond.paste(im.getchannel('A'), (1, 1))
    ImageDraw.floodfill(fond, (0, 0), 128)
    for j in range(im.height):
        for i in range(im.width):
            if fond.getpixel((i + 1, j + 1)) == 0:
                im.putpixel((i, j), im.getpixel((i - 1, j)))
    return im


def gabarit(sortes, colonnes, titre):
    cases = [a_dessiner(f'{nom} {k + 1}', roche(s, k), K) for s, nom, n in sortes for k in range(n)]
    return grille(cases, colonnes, 300, 28 * K + 90,
                  f'{titre} — à refaire (×{K} : {K} px d\'image pour 1 px du jeu, la même échelle pour tous)')


def assise(im, nom):
    """Le bas droit d'un coffre ou d'un bac : ses dernières rangées, rongées par le détourage, sont coupées."""
    if nom not in ('coffre', 'bac_carre'):
        return im
    a = im.getchannel('A')
    pleines = [sum(a.getpixel((i, j)) > 128 for i in range(im.width)) for j in range(im.height)]
    bas = max(j for j, n in enumerate(pleines) if n >= 0.94 * max(pleines))
    return im.crop((0, 0, im.width, bas + 1))


def planche_references():
    """Au pixel près, le fond seul est parti : le banc de pierre, le coffre, le nichoir (mobilier/) ; les herbes (herbes/)."""
    rgb, masque = retour_mobilier.planche()
    cases = []
    for nom, titre in (('banc_pierre', 'Banc de pierre'), ('coffre', 'Coffre'), ('bac_carre', 'Bac à plantes'), ('nichoir', 'Nichoir')):
        src = assise(retour_mobilier.img(retour_mobilier.dessin(rgb, masque, nom, 1)), nom)

        def f(im, d, x, y, w, h, src=src, titre=titre):
            coller(im, src, x + 10, y + 10, w - 20, h - 55, k=3)
            ecrire(d, x, y + h - 34, w, titre)
        cases.append(f)
    return grille(cases, 4, 340, 400, 'Le style à suivre (des dessins du jeu : ne pas les redessiner)')


# ---------- le logo ----------
def gabarit_logo():
    k = 16
    logo = ouvrir('logo.png')
    im = Image.new('RGBA', (1600, 900), MAGENTA)
    g = logo.resize((logo.width * k, logo.height * k), Image.NEAREST)
    im.alpha_composite(g, ((im.width - g.width) // 2, (im.height - g.height) // 2))
    return im


def style_logo():
    """Le village de l'île (assets/accueil/ile_2.webp), à deux px d'image par px : ses toits, ses arbres, ses fleurs."""
    ile = Image.open(os.path.join(ASSETS, 'accueil', 'ile_2.webp')).convert('RGBA').crop((300, 20, 1100, 470))
    return ile.resize((1600, 900), Image.NEAREST)


def main():
    for chemin, f in (('rochers/gabarit_rochers', lambda: gabarit(ROCHERS, 5, 'Les rochers et les pierres')),
                      ('rochers/gabarit_gisements', lambda: gabarit(GISEMENTS, 6, 'Les gisements et les cristaux')),
                      ('rochers/references', planche_references),
                      ('logo/gabarit', gabarit_logo), ('logo/style', style_logo)):
        im = f().convert('RGB')
        im.save(os.path.join(ICI, chemin + '.png'), optimize=True)
        print(f'{chemin}.png : {im.width} × {im.height}')


if __name__ == '__main__':
    main()
