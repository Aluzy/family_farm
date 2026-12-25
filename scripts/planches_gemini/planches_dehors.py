#!/usr/bin/env python3
"""Trois planches de plus à faire dessiner par Gemini (nano banana), chacune avec sa consigne (consigne.md, à côté) :

  mobilier/   le mobilier du dehors : les lampadaires, les bacs à plantes, les bancs publics, les coffres (celui de la
              maison, le coffre commun), les barrières et leur portail, le nichoir (le bloc du poulailler) et la
              mangeoire (le bloc de l'étable) ;
  arbres/     les arbres de l'île, sans aucun fruit (les fruitiers aussi) ; sur une seconde page, les fruits et les
              fleurs, seuls, que le jeu posera sur leur feuillage ;
  herbes/     les herbes qui se récoltent (à la faux, à la main).

    python3 scripts/planches_gemini/planches_dehors.py

Rien ici n'entre dans le jeu (voir planches.py, dont viennent les outils)."""
import json
import os

from PIL import Image

from planches import ASSETS, ICI, coller, ecrire, grille, pointilles


def ouvrir(f):
    return Image.open(os.path.join(ASSETS, f)).convert('RGBA')


def serre(im):
    return im.crop(im.getbbox())


def sans_ombre(im):
    """Le dessin sans son ombre au sol (ses pixels à demi transparents) : le jeu la pose lui-même."""
    im = im.copy()
    im.putalpha(im.getchannel('A').point(lambda a: 255 if a > 160 else 0))
    return im


def a_dessiner(nom, src, k, dw=None, dh=None):
    """Une case : le dessin d'aujourd'hui, à sa taille (k px d'image pour 1 px du jeu), ou sa place vide en pointillés
    (src None : dw × dh px du jeu)."""
    def f(im, d, x, y, w, h):
        lw, lh = (dw, dh) if src is None else src.size
        if src is None:
            pointilles(d, x + (w - dw * k) // 2, y + h - 62 - dh * k, x + (w + dw * k) // 2, y + h - 62)
        else:
            coller(im, src, x + 10, y + 10, w - 20, h - 72, k=k)
        ecrire(d, x, y + h - 52, w, f'{nom}\n{lw} × {lh} px', 15)
    return f


# ---------- le mobilier du dehors ----------
def bloc(k, planche='blocs.png', w=16, h=24):
    im = ouvrir(planche)
    c = im.width // w
    return im.crop((k % c * w, k // c * h, k % c * w + w, k // c * h + h))


def enclos(portail):
    """Un enclos de cinq cases sur quatre en barrières de bois (assets/clotures.png, la première couleur ; l'image : le
    masque de ses voisines, 1 au nord, 2 à l'est, 4 au sud, 8 à l'ouest) ; `portail` : une ouverture de deux cases
    dans le bas."""
    L, H = 5, 4
    posees = {(x, y) for x in range(L) for y in range(H) if x in (0, L - 1) or y in (0, H - 1)}
    if portail:
        posees -= {(2, H - 1)}
    out = Image.new('RGBA', (L * 16, H * 16 + 8))
    for x, y in sorted(posees, key=lambda c: (c[1], c[0])):
        m = sum(b for b, c in ((1, (x, y - 1)), (2, (x + 1, y)), (4, (x, y + 1)), (8, (x - 1, y))) if c in posees)
        out.alpha_composite(bloc(m, 'clotures.png'), (x * 16, y * 16))
    return out


def planche_mobilier():
    K = 6
    bacs = ouvrir('bacs.png')
    bac = lambda i, l: serre(bacs.crop((i * 32, 0, i * 32 + l, 24)))   # noqa: E731
    n = bacs.width // 32 // 3
    cases = [
        ('Lampadaire de la maison', ouvrir('meuble_lampadaire.png')),
        ('Réverbère de la ville', bloc(1337, 'murs_hauts.png', 16, 40)),
        ('Lanterne sur son poteau', bloc(66)),
        ('Bac à plantes rond', bac(0, 16)),
        ('Bac à plantes carré', bac(n, 16)),
        ('Bac à plantes long', bac(2 * n, 32)),
        ('Banc de jardin', bloc(228)),
        ('Banc en rondins', bloc(233)),
        ('Banc de pierre', bloc(239)),
        ('Banc public', ouvrir('meuble_banc_public.png')),
        ('Coffre de la maison', bloc(322)),
        ('Coffre commun du village, vide', ouvrir('meuble_coffre_commun_vide.png')),
        ('Coffre commun, garni', ouvrir('meuble_coffre_commun_garni.png')),
        ('Nichoir (bloc du poulailler)', bloc(9)),
        ('Mangeoire (bloc de l\'étable)', bloc(10)),
    ]
    cases = [(nom, serre(im)) for nom, im in cases]
    ch = max(im.height for _, im in cases) * K + 90
    haut = grille([a_dessiner(nom, im, K) for nom, im in cases], 5, 290, ch,
                  f'Le mobilier du dehors — à refaire (×{K} : {K} px d\'image pour 1 px du jeu, la même échelle pour tous)')
    enc = serre(enclos(False))
    bas = grille([a_dessiner('Barrières : un enclos (un côté, un angle, un poteau : les mêmes partout)', enc, K),
                  a_dessiner('Le même, un côté ouvert : la place du portail', serre(enclos(True)), K)],
                 2, haut.width // 2, enc.height * K + 90)
    im = Image.new('RGBA', (haut.width, haut.height + bas.height), (255, 255, 255, 255))
    im.alpha_composite(haut)
    im.alpha_composite(bas, (0, haut.height))
    return im


# ---------- les arbres ----------
VEG = json.load(open(os.path.join(ASSETS, 'vegetation.json'), encoding='utf-8'))


def plante(sorte, k=0, hd=False):
    x, y, w, h = VEG[sorte][k][:4]
    e = 4 if hd else 1
    return ouvrir('vegetation_hd.png' if hd else 'vegetation.png').crop((x * e, y * e, (x + w) * e, (y + h) * e))


def fruitier(i):
    """Le fruitier de rang `i` (assets/verger.png), son feuillage seul : ni fleurs, ni fruits."""
    k = 3 + 4 * i
    return serre(ouvrir('verger.png').crop((k * 80, 0, k * 80 + 80, 80)))


def planche_arbres():
    K = 4
    chene = ouvrir('chene_hd.png')
    grand = chene.resize((chene.width // 2, chene.height // 2), Image.NEAREST)
    cases = [
        ('Chêne', plante('feuillu')), ('Grand chêne', grand), ('Hêtre', plante('arbre_pre', 1)),
        ('Bouleau', plante('bouleau')), ('Sapin', plante('sapin', 2)), ('Petit sapin', plante('sapin_nain', 2)),
        ('Châtaignier (sans châtaignes)', plante('chataignier', 2)),
        ('Pommier (sans fruits)', fruitier(0)), ('Poirier (sans fruits)', fruitier(1)),
        ('Cerisier (sans fruits)', fruitier(2)), ('Abricotier (sans fruits)', fruitier(3)),
        ('Pêcher (sans fruits)', fruitier(4)),
    ]
    return grille([a_dessiner(nom, serre(im), K) for nom, im in cases], 4, 420, 102 * K + 85,
                  f'Les arbres — à refaire, sans aucun fruit (×{K} : {K} px d\'image pour 1 px du jeu, la même échelle pour tous)')


def planche_fruits():
    """Les fruits et les fleurs, seuls, à poser sur le feuillage : vides, à remplir."""
    K = 24
    noms = [('Pomme rouge', 7, 7), ('Poire jaune', 6, 8), ('Deux cerises', 7, 7), ('Abricot', 6, 6), ('Pêche', 7, 7),
            ('Bogue de châtaigne\nouverte', 8, 7),
            ('Fleur de pommier\n(blanche et rose)', 6, 6), ('Fleur de poirier\n(blanche)', 6, 6),
            ('Fleur de cerisier\n(rose)', 6, 6), ('Fleur d\'abricotier\n(blanc rosé)', 6, 6),
            ('Fleur de pêcher\n(rose vif)', 6, 6)]
    cases = []
    for nom, w, h in noms:
        def f(im, d, x, y, cw, ch, nom=nom, w=w, h=h):
            bx, by = x + (cw - w * K) // 2, y + 16 + (8 - h) * K
            for i in range(1, w):
                d.line((bx + i * K, by, bx + i * K, by + h * K), fill=(236, 236, 236, 255))
            for j in range(1, h):
                d.line((bx, by + j * K, bx + w * K, by + j * K), fill=(236, 236, 236, 255))
            pointilles(d, bx, by, bx + w * K, by + h * K)
            ecrire(d, x, y + ch - 68, cw, f'{nom}\n{w} × {h} px', 15)
        cases.append(f)
    return grille(cases, 6, 230, 8 * K + 95, 'Les fruits et les fleurs des arbres, seuls — à remplir (chaque carreau : 1 px du jeu)')


def references_arbres():
    """Le style à suivre : les arbres d'ornement du jeu (le saule d'ornement deviendra le saule de l'île)."""
    K = 6
    noms = [('ornement_saule_pleureur', 'Saule d\'ornement'), ('ornement_erable_rouge', 'Érable rouge'),
            ('ornement_magnolia', 'Magnolia'), ('ornement_cerisier_japon', 'Cerisier du Japon')]
    cases = []
    for n, nom in noms:
        src = serre(ouvrir(f'meublehd_{n}.png'))
        def f(im, d, x, y, w, h, src=src, nom=nom):
            coller(im, src, x + 10, y + 10, w - 20, h - 55, k=K // 2)
            ecrire(d, x, y + h - 34, w, nom)
        cases.append(f)
    return grille(cases, 4, 340, 430, 'Le style à suivre (des arbres du jeu : ne pas les redessiner)')


# ---------- les herbes qui se récoltent ----------
HERBES = [('fougere', 'Fougère'), ('touffe_foret', 'Herbe de la forêt'), ('touffe_pre', 'Herbe du pré'),
          ('herbe_seche', 'Herbe sèche'), ('touffe_mont', 'Herbes de montagne'), ('bruyere', 'Bruyère'),
          ('jonc', 'Jonc'), ('oyat', 'Oyat (dunes)'), ('chardon', 'Chardon'), ('roseaux', 'Roseaux'),
          ('massette', 'Massette'), ('nenuphar', 'Nénuphar'), ('ail_ours_sauvage', 'Ail des ours'),
          ('salicorne_sauvage', 'Salicorne')]


def variantes(sorte):
    """Les dessins d'une sorte, sans ses images penchées par le vent (cinq par dessin)."""
    monde = json.load(open(os.path.join(os.path.dirname(ASSETS), 'data', 'monde.json'), encoding='utf-8'))
    s = next(s for s in monde['VEGETATION']['SORTES'] if s['nom'] == sorte)
    return [plante(sorte, k * (5 if s.get('penche') else 1)) for k in range(s['variantes'])]


def planche_herbes():
    K = 8
    cases = [a_dessiner(nom + (f' {k + 1}' if len(V) > 1 else ''), serre(sans_ombre(im)), K)
             for sorte, nom in HERBES for V in [variantes(sorte)[:2]] for k, im in enumerate(V)]
    return grille(cases, 7, 240, 36 * K + 85,
                  f'Les herbes qui se récoltent — à refaire (×{K} : {K} px d\'image pour 1 px du jeu, la même échelle pour tous)')


def main():
    for dossier, fichiers in (('mobilier', {'gabarit': planche_mobilier}),
                              ('arbres', {'gabarit_arbres': planche_arbres, 'gabarit_fruits': planche_fruits, 'references': references_arbres}),
                              ('herbes', {'gabarit': planche_herbes})):
        os.makedirs(os.path.join(ICI, dossier), exist_ok=True)
        for nom, f in fichiers.items():
            im = f().convert('RGB')
            im.save(os.path.join(ICI, dossier, nom + '.png'), optimize=True)
            print(f'{dossier}/{nom}.png : {im.width} × {im.height}')


if __name__ == '__main__':
    main()
