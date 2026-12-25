# assets/verger.png : les arbres fruitiers sur la carte.
#
#   python3 scripts/verger/arbres.py            écrit assets/verger.png
#   python3 scripts/verger/arbres.py --apercu   écrit aussi apercu_verger.png (agrandi ×4)
#
# Les arbres fruitiers sont les feuillus du jeu (scripts/carte/originaux/arbre_feuillu.png, l'arbre
# de assets/arbre_clair.png), le feuillage un peu teinté selon l'espèce. Une planche de cases de
# 80×80 (la place d'un arbre du Verger), chaque dessin posé pied au bas de la case, centré :
#   0 emplacement libre   butte de terre labourée (scripts/verger/originaux/plot-soil.png)
#   1 jeune arbre         jeune plant et son tuteur (assets/dessins/tree-young.png)
#   puis, pour chaque espèce de ESPECES (dans cet ordre), quatre cases :
#   2 + 4i     arbuste    un petit feuillu (le feuillage du grand, resserré), son tronc
#   3 + 4i     arbre      le feuillu, feuillage de l'espèce
#   4 + 4i     en fleur   le même, semé de fleurs de la couleur de l'espèce ; le cerisier est
#                         tout rose (son feuillage passe sur une rampe de roses), sauf le tronc
#   5 + 4i     en fruits  le même, prêt à être cueilli : l'icône de son fruit dans l'inventaire, posée sur le feuillage
# js/carte/ferme/config.js (ORCHARD_FRAMES, ORCHARD_ESPECES) suit cet ordre.
# Les pixels restent à l'échelle de la carte : aucun dessin n'est agrandi.
import colorsys
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))  # scripts/pixel.py
from pixel import ASSETS, ROOT, apercu, hasard  # noqa: E402

CASE = 80
ARBRE = os.path.join(ROOT, 'scripts', 'carte', 'originaux', 'arbre_feuillu.png')
CONTOUR = (7, 25, 6)
# les fruits de l'arbre prêt : l'icône de l'inventaire, à HAUT_FRUIT px de haut ; leurs places, en parts de la largeur de
# l'arbre et de la hauteur de son houppier (HOUPPIER px) : six, le compte d'une récolte (data/crops.json VERGER.FRUITS)
HAUT_FRUIT, HOUPPIER = 11, 46
FRUITS = [(0.5, 0.17), (0.22, 0.36), (0.78, 0.38), (0.5, 0.5), (0.26, 0.7), (0.74, 0.74)]

# Chaque espèce : le feuillage (dteinte en degrés, facteurs de saturation et de luminosité), ses
# fleurs (couleurs : pétale clair, pétale, cœur) et son fruit (son icône dans l'inventaire).
ESPECES = {
    'pommier': {
        'fruit': 'pomme',
        'feuilles': (0, 1.0, 1.0),
        'fleurs': [(255, 246, 248), (246, 196, 210), (236, 214, 92)],
    },
    'poirier': {
        'fruit': 'poire',
        'feuilles': (-8, 0.92, 1.06),
        'fleurs': [(255, 255, 250), (238, 240, 232), (196, 70, 90)],
    },
    'cerisier': {
        'fruit': 'cerise',
        'feuilles': (10, 1.05, 0.9),
        'rose': [(92, 30, 58), (150, 52, 92), (204, 92, 136), (234, 140, 176), (250, 186, 210), (255, 222, 236)],
    },
    'abricotier': {
        'fruit': 'abricot',
        'feuilles': (-14, 1.0, 1.04),
        'fleurs': [(255, 248, 240), (250, 222, 214), (220, 120, 60)],
    },
    'pecher': {
        'fruit': 'peche',
        'feuilles': (16, 0.88, 0.98),
        'fleurs': [(255, 178, 214), (232, 92, 156), (150, 30, 80)],
    },
}


def feuillu():
    return Image.open(ARBRE).convert('RGBA')


def est_feuille(c):
    """Un vert du feuillage (pas le brun du tronc, ni le noir)."""
    h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in c))
    return 70 / 360 <= h <= 170 / 360 and s > 0.15


def teinter(im, dteinte, fs, fl, rampe=None):
    """Le feuillage tourné de `dteinte` degrés, saturation × fs, luminosité × fl ; avec `rampe`,
    chaque vert prend la couleur de la rampe à sa luminosité (le cerisier en fleur)."""
    out = im.copy()
    px = out.load()
    w, h = im.size
    verts = sorted({px[x, y][:3] for y in range(h) for x in range(w) if px[x, y][3] and est_feuille(px[x, y][:3])},
                   key=lambda c: colorsys.rgb_to_hls(*(v / 255 for v in c))[1])
    rang = {c: i / max(1, len(verts) - 1) for i, c in enumerate(verts)}
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            if not p[3]:
                continue
            c = p[:3]
            # l'herbe au pied de l'arbre (sous le tronc) reste de l'herbe
            if c not in rang or (y >= 52 and rampe):
                continue
            if rampe:
                t = rang[c] * (len(rampe) - 1)
                i = min(len(rampe) - 2, int(t))
                f = t - i
                n = tuple(round(a * (1 - f) + b * f) for a, b in zip(rampe[i], rampe[i + 1]))
            else:
                hh, ll, ss = colorsys.rgb_to_hls(*(v / 255 for v in c))
                r, g, b = colorsys.hls_to_rgb((hh + dteinte / 360) % 1, min(1, ll * fl), min(1, ss * fs))
                n = (round(r * 255), round(g * 255), round(b * 255))
            px[x, y] = n + (p[3],)
    return out


def places(im, n, graine, marge=3, ecart=6, bas=44):
    """`n` places sur le feuillage (le coin haut-gauche d'un dessin de 3 × 4 au plus), loin des bords
    du houppier et les unes des autres, toujours les mêmes."""
    px = im.load()
    w, _ = im.size

    def plein(x, y):
        for dy in range(-marge, 4 + marge):
            for dx in range(-marge, 3 + marge):
                xx, yy = x + dx, y + dy
                if not (0 <= xx < w and 0 <= yy < bas) or not px[xx, yy][3] or not est_feuille(px[xx, yy][:3]):
                    return False
        return True
    cand = sorted(((x, y) for y in range(bas) for x in range(w) if plein(x, y)), key=lambda p: hasard(graine, p[0], p[1]))
    out = []
    for x, y in cand:
        if all(max(abs(x - a), abs(y - b)) >= ecart for a, b in out):
            out.append((x, y))
        if len(out) >= n:
            break
    return out


def avec_fleurs(im, esp, graine):
    out = im.copy()
    px = out.load()
    clair, petale, coeur = esp['fleurs']
    # une fleur : cinq pixels en croix, le cœur au milieu ; quelques boutons d'un pixel entre elles
    for x, y in places(im, 26, graine, marge=1, ecart=4):
        for dx, dy, c in ((1, 0, petale), (0, 1, petale), (2, 1, petale), (1, 2, petale), (1, 1, coeur)):
            px[x + dx, y + dy] = c + (255,)
        px[x + 1, y] = clair + (255,)
    for x, y in places(im, 18, graine + 7, marge=0, ecart=3):
        if px[x + 1, y + 1][:3] not in esp['fleurs']:
            px[x + 1, y + 1] = clair + (255,)
    return out


def icone_fruit(nom, h=HAUT_FRUIT):
    """L'icône du fruit dans l'inventaire (assets/icones/hd_<fruit>.png), réduite à `h` px de haut par moyenne ; un liseré
    sombre la détache des feuilles."""
    im = Image.open(os.path.join(ASSETS, 'icones', f'hd_{nom}.png')).convert('RGBA')
    im = im.crop(im.getbbox())
    # (les couleurs prémultipliées : la moyenne ne tire pas vers le vide)
    im = im.convert('RGBa').resize((max(1, round(im.width * h / im.height)), h), Image.BOX).convert('RGBA')
    plein = im.getchannel('A').point(lambda a: 255 if a >= 128 else 0)
    im.putalpha(plein)
    out = Image.new('RGBA', (im.width + 2, im.height + 2), (0, 0, 0, 0))
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)):
        out.paste(CONTOUR + (255,), (dx, dy), plein)
    out.alpha_composite(im, (1, 1))
    return out


def avec_fruits(im, fruit):
    """L'arbre prêt : l'icône de son fruit, à chaque place de FRUITS (le milieu, en parts du houppier)."""
    out, ic = im.copy(), icone_fruit(fruit)
    x0, y0, x1, _ = im.getbbox()
    for u, v in FRUITS:
        out.alpha_composite(ic, (round(x0 + u * (x1 - x0) - ic.width / 2), round(y0 + v * HOUPPIER - ic.height / 2)))
    return out


def arbuste(im):
    """Un petit feuillu : le houppier du grand resserré (un pixel sur deux tiers), son tronc
    raccourci, l'herbe du pied."""
    w, h = im.size
    hou = im.crop((0, 0, w, 46))
    hou = hou.resize((round(w * 0.62), round(46 * 0.62)), Image.NEAREST)
    pied = im.crop((14, 46, 34, h))
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.alpha_composite(pied.crop((0, 6, pied.width, pied.height)), (14, h - pied.height + 6))
    # (le houppier recouvre le haut du tronc : pas de jour entre eux)
    out.alpha_composite(hou, ((w - hou.width) // 2 + 1, h - pied.height + 6 - hou.height + 2))
    return out


def dessin(nom, dossier=os.path.join(ASSETS, 'dessins')):
    return Image.open(os.path.join(dossier, nom + '.png')).convert('RGBA')


def foot(im):
    """Case de 80×80 avec le dessin centré, pied sur le bas."""
    out = Image.new('RGBA', (CASE, CASE), (0, 0, 0, 0))
    box = im.getbbox()
    im = im.crop(box)
    out.alpha_composite(im, ((CASE - im.width) // 2, CASE - im.height))
    return out


def planche():
    base = feuillu()
    cases = [foot(dessin('plot-soil', os.path.join(ROOT, 'scripts', 'verger', 'originaux'))), foot(dessin('tree-young'))]
    for i, (nom, esp) in enumerate(ESPECES.items()):
        arbre = teinter(base, *esp['feuilles'])
        fleur = teinter(base, 0, 1, 1, esp['rose']) if 'rose' in esp else avec_fleurs(arbre, esp, 11 + i)
        if 'rose' in esp:
            # des fleurs plus claires semées sur le rose, pour qu'il pétille
            fleur = avec_fleurs(fleur, {'fleurs': [esp['rose'][-1], esp['rose'][-2], (236, 214, 92)]}, 11 + i)
        cases += [foot(arbuste(arbre)), foot(arbre), foot(fleur), foot(avec_fruits(arbre, esp['fruit']))]
    sheet = Image.new('RGBA', (CASE * len(cases), CASE), (0, 0, 0, 0))
    for i, im in enumerate(cases):
        sheet.alpha_composite(im, (i * CASE, 0))
    return sheet


def main():
    sheet = planche()
    sheet.save(os.path.join(ASSETS, 'verger.png'))
    print(f'assets/verger.png : {sheet.width} × {sheet.height} ({sheet.width // CASE} cases)')
    if '--apercu' in sys.argv:
        apercu(sheet, 'apercu_verger.png', 4, (74, 112, 58))


if __name__ == '__main__':
    main()
