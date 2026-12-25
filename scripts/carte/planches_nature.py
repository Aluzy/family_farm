# Les planches de la nature de l'île, à redessiner (comme les planches des murs : scripts/carte/murs_planches.py) :
# chaque dessin du jeu posé sur un fond blanc, agrandi (k px de planche par px de jeu), les pieds d'une rangée alignés.
#
#   python3 scripts/carte/planches_nature.py [planche…]    écrit dans scripts/carte/planches :
#     nature_arbres.png         les arbres et les fruitiers (l'arbre, puis en fruits) ;
#     nature_champignons.png    les champignons ;
#     nature_sauvages.png       les buissons et les fleurs sauvages (sans les cultures ni les herbes) ;
#     nature_sol.png            ce qui est posé au sol : le bois (morceau, souche, tronc couché), le bois flotté, les
#                               coquillages, les étoiles de mer ;
#     nature_herbes.png         les herbes sauvages (sans la touffe du pré, l'herbe de la ferme) ;
#     nature_minerais.png       les gisements (fer, cuivre, or, platine) et les cristaux (quartz, améthyste) ;
#   et pour chacune son relevé (.json) : la place de chaque dessin sur la planche (sa sorte, sa variante, sa boîte
#   x, y, l, h en px de planche, son pied), pour remettre en jeu une planche redessinée.
#
# Les dessins viennent des planches du jeu (assets/vegetation.png, roches_hd.png, verger.png, ramassables.png ; les
# plantes en haute définition de js/carte/ferme/vegetation.js PLANTES_HD à leur taille en jeu). Une plante qui penche
# (cinq images par variante) n'y est qu'une fois, droite ; les fleurs teintées, dans leur teinte la plus claire. Les
# ombres au sol (translucides) n'y sont pas : le jeu les pose à part.
import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
ASSETS = os.path.join(ROOT, 'assets')
MONDE = json.load(open(os.path.join(ROOT, 'data', 'monde.json')))
SORTES = {s['nom']: s for s in MONDE['VEGETATION']['SORTES']} if 'VEGETATION' in MONDE else None
VEG = json.load(open(os.path.join(ASSETS, 'vegetation.json')))
ROCHES = json.load(open(os.path.join(ASSETS, 'roches.json')))
_ims = {}


def image(nom):
    if nom not in _ims:
        _ims[nom] = Image.open(os.path.join(ASSETS, nom)).convert('RGBA')
    return _ims[nom]


def penche(sorte):
    return any(s.get('nom') == sorte and s.get('penche') for s in _sortes())


def _sortes():
    def cherche(o):
        if isinstance(o, list) and o and isinstance(o[0], dict) and 'nom' in o[0] and 'genre' in o[0]:
            return o
        if isinstance(o, dict):
            for v in o.values():
                r = cherche(v)
                if r:
                    return r
        return None
    return cherche(MONDE)


def veg(sorte, variantes=None):
    """Les dessins d'une sorte de vegetation.png : [(sorte, variante, image, pied x, pied y)]."""
    cases = VEG[sorte]
    pas = 5 if penche(sorte) else 1
    ks = range(0, len(cases), pas) if variantes is None else [v * pas for v in variantes]
    out = []
    for k in ks:
        x, y, l, h, px, py = cases[k]
        out.append((sorte, k // pas, image('vegetation.png').crop((x, y, x + l, y + h)), px, py, 1))
    return out


def hd(sorte, fichier, largeur, pied):
    """Une plante dessinée en haute définition (PLANTES_HD), à sa largeur en jeu : (image, facteur)."""
    im = image(fichier)
    f = im.width / largeur
    return [(sorte, 0, im, im.width / 2 / f, pied * im.height / f, f)]


def roche(sorte):
    out = []
    for k, (x, y, l, h, px, py) in enumerate(ROCHES[sorte]):
        out.append((sorte, k, image('roches_hd.png').crop((x * 4, y * 4, (x + l) * 4, (y + h) * 4)), px, py, 4))
    return out


def verger(espece, dessin):
    d = 2 + 4 * dessin
    im = image('verger.png')
    return [(espece, k, im.crop((i * 80, 0, i * 80 + 80, 80)), 40, 74, 1) for k, i in ((0, d + 1), (1, d + 3))]


def ramassable(nom, k):
    return [(nom, 0, image('ramassables.png').crop((k * 16, 0, k * 16 + 16, 16)), 8, 14, 1)]


def fruitiers():
    out = []
    # (l'ordre des dessins de verger.png : js/engine/ile/catalogue.js, les fiches de famille « fruitier »)
    for k, nom in enumerate(['pommier_sauvage', 'poirier_sauvage', 'cerisier_sauvage', 'abricotier_sauvage', 'pecher_sauvage']):
        out += verger(nom, k)
    return out


PLANCHES = {
    'nature_arbres': (6, 420, lambda: (veg('feuillu') + veg('bouleau') + hd('sapin', 'pin_hd.png', 42, 100 / 102) + veg('saule')
                                       + veg('pin_tordu') + veg('sapin_nain') + veg('arbre_pre')
                                       + hd('arbre_clair', 'chene_hd.png', 96, 99 / 102) + veg('chataignier') + fruitiers())),
    'nature_champignons': (16, 150, lambda: (veg('champignons') + veg('champignons_lumineux') + veg('champignon_blanc')
                                             + veg('champignon_jaune') + veg('champignon_bleu'))),
    'nature_sauvages': (10, 240, lambda: (hd('buisson_pre', 'buisson_hd.png', 44, 24 / 27) + veg('ronces') + veg('ajonc')
                                          + veg('genet') + veg('rhododendron') + veg('fleurs', range(4))
                                          + veg('coquelicot') + veg('pavot_californie') + veg('myosotis') + veg('lavande')
                                          + veg('lupin') + veg('fleur_rouge') + veg('fleur_mauve'))),
    'nature_sol': (14, 170, lambda: (ramassable('morceau_bois', 1) + veg('souche') + veg('tronc_couche') + veg('bois_flotte')
                                     + roche('coquillages') + roche('etoile_mer'))),
    # les herbes (sans la touffe du pré : l'herbe haute de la ferme, scripts/carte/vegetation.py herbe_haute_pre), une
    # rangée par sorte
    'nature_herbes': (12, 200, lambda: [d for m in ('fougere', 'touffe_foret', 'bruyere', 'herbe_seche', 'jonc', 'oyat',
                                                    'chardon', 'touffe_mont', 'roseaux', 'massette', 'nenuphar')
                                        for d in veg(m) + [None]]),
    # (une rangée par minerai)
    'nature_minerais': (16, 140, lambda: [d for m in ('gisement_fer', 'gisement_cuivre', 'gisement_or', 'gisement_platine',
                                                      'cristaux_quartz', 'cristaux_amethyste') for d in roche(m) + [None]]),
}
ECART = 8   # entre deux dessins, en px de jeu


def compose(nom, k, largeur, dessins):
    # les rangées : les dessins à la suite, jusqu'à `largeur` px de jeu
    rangs, rang, x = [], [], ECART
    for d in dessins:
        if d is None:                                    # (une rangée neuve)
            if rang:
                rangs.append(rang)
            rang, x = [], ECART
            continue
        l = d[2].width / d[5]
        if rang and x + l + ECART > largeur:
            rangs.append(rang)
            rang, x = [], ECART
        rang.append(d)
        x += l + ECART
    if rang:
        rangs.append(rang)
    hauts = [max(d[2].height / d[5] for d in r) for r in rangs]
    H = sum(hauts) + ECART * (len(rangs) + 1)
    pl = Image.new('RGB', (round(largeur * k), round(H * k)), (255, 255, 255))
    releve = {'k': k, 'dessins': []}
    y = ECART
    for r, hr in zip(rangs, hauts):
        x = ECART
        for sorte, v, im, px, py, f in r:
            l, h = im.width / f, im.height / f
            lw, hw = round(l * k), round(h * k)
            X, Y = round(x * k), round((y + hr - h) * k)       # les pieds sur le bas de la rangée
            g = im.resize((lw, hw), Image.NEAREST)
            a = g.getchannel('A').point(lambda v: 255 if v >= 200 else 0)   # (sans les ombres au sol, translucides)
            g.putalpha(a)
            fond = Image.new('RGBA', g.size, (255, 255, 255, 255))
            fond.alpha_composite(g)
            pl.paste(fond.convert('RGB'), (X, Y))
            releve['dessins'].append({'sorte': sorte, 'variante': v, 'boite': [X, Y, lw, hw],
                                      'jeu': [round(l), round(h)], 'pied': [round(px * 100 / f) / 100, round(py * 100 / f) / 100]})
            x += l + ECART
        y += hr + ECART
    dossier = os.path.join(HERE, 'planches')
    pl.save(os.path.join(dossier, nom + '.png'))
    json.dump(releve, open(os.path.join(dossier, nom + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(nom, pl.size, len(releve['dessins']), 'dessins')


def main():
    # (python3 scripts/carte/planches_nature.py nature_herbes : seulement cette planche ; les autres, déjà redessinées,
    # suivent maintenant les nouveaux dessins du jeu et ne doivent plus bouger)
    import sys
    noms = sys.argv[1:] or list(PLANCHES)
    for nom in noms:
        k, largeur, dessins = PLANCHES[nom]
        compose(nom, k, largeur, dessins())


if __name__ == '__main__':
    main()
