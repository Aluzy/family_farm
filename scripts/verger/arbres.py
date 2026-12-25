# assets/verger.png : les arbres fruitiers sur la carte.
#
#   python3 scripts/verger/arbres.py            écrit assets/verger.png
#   python3 scripts/verger/arbres.py --apercu   écrit aussi apercu_verger.png (agrandi ×4)
#
# Les arbres fruitiers sont ceux de Gemini (scripts/verger/originaux/<espèce>.png, scripts/planches_gemini/
# retour_nature.py), à FIN = 2 px d'image par px de jeu. Deux planches de cases de 80 × 80 (la place d'un arbre du Verger) :
# assets/verger.png, à la définition du jeu, et assets/verger_hd.png, FIN fois plus fine, que la carte montre dès qu'elle est
# chargée (js/carte/ferme/vegetation.js, modele.js) ; chaque dessin posé pied au bas de la case, centré :
#   0 emplacement libre   butte de terre labourée (scripts/verger/originaux/plot-soil.png)
#   1 jeune arbre         jeune plant et son tuteur (assets/dessins/tree-young.png)
#   puis, pour chaque espèce de ESPECES (dans cet ordre), quatre cases :
#   2 + 4i     arbuste    le même arbre, petit (PETIT)
#   3 + 4i     arbre      l'arbre de l'espèce
#   4 + 4i     en fleur   le même, semé de fleurs de la couleur de l'espèce ; le cerisier est
#                         tout rose (son feuillage passe sur une rampe de roses), sauf le tronc
#   5 + 4i     en fruits  le même, prêt à être cueilli : l'icône de son fruit dans l'inventaire, posée sur le feuillage
# js/carte/ferme/config.js (ORCHARD_FRAMES, ORCHARD_ESPECES) suit cet ordre.
import colorsys
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))  # scripts/pixel.py
from pixel import ASSETS, ROOT, apercu, hasard  # noqa: E402

CASE = 80
FIN = 2
PETIT = 0.62
ORIGINAUX = os.path.join(ROOT, 'scripts', 'verger', 'originaux')
CONTOUR = (7, 25, 6)
# les fruits de l'arbre prêt : l'icône de l'inventaire, à HAUT_FRUIT px de haut ; leurs places, en parts de la largeur de
# l'arbre et de la hauteur de son houppier (HOUPPIER px) : six, le compte d'une récolte (data/crops.json VERGER.FRUITS)
HAUT_FRUIT, HOUPPIER = 11, 46
FRUITS = [(0.5, 0.17), (0.22, 0.36), (0.78, 0.38), (0.5, 0.5), (0.26, 0.7), (0.74, 0.74)]

# Chaque espèce : ses fleurs (couleurs : pétale clair, pétale, cœur) et son fruit (son icône dans l'inventaire).
ESPECES = {
    'pommier': {
        'fruit': 'pomme',
        'fleurs': [(255, 246, 248), (246, 196, 210), (236, 214, 92)],
    },
    'poirier': {
        'fruit': 'poire',
        'fleurs': [(255, 255, 250), (238, 240, 232), (196, 70, 90)],
    },
    'cerisier': {
        'fruit': 'cerise',
        'rose': [(92, 30, 58), (150, 52, 92), (204, 92, 136), (234, 140, 176), (250, 186, 210), (255, 222, 236)],
    },
    'abricotier': {
        'fruit': 'abricot',
        'fleurs': [(255, 248, 240), (250, 222, 214), (220, 120, 60)],
    },
    'pecher': {
        'fruit': 'peche',
        'fleurs': [(255, 178, 214), (232, 92, 156), (150, 30, 80)],
    },
}


def est_feuille(c):
    """Un pixel du feuillage (pas le brun du tronc et des branches, ni le noir)."""
    h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in c))
    return 40 / 360 <= h <= 200 / 360 and s > 0.15


def sur_la_rampe(im, rampe):
    """Le feuillage sur une rampe de couleurs, chaque feuille à sa clarté (le cerisier en fleur)."""
    a = np.asarray(im).copy()
    pts = [(y, x) for y, x in zip(*np.nonzero(a[..., 3])) if est_feuille(a[y, x, :3])]
    clarte = np.array([a[p][:3] @ np.array([0.3, 0.59, 0.11]) for p in pts])
    bas, haut = np.percentile(clarte, (2, 98))
    t = np.clip((clarte - bas) / (haut - bas), 0, 1) * (len(rampe) - 1)
    for p, v in zip(pts, t):
        i = min(len(rampe) - 2, int(v))
        a[p][:3] = [round(c + (d - c) * (v - i)) for c, d in zip(rampe[i], rampe[i + 1])]
    return Image.fromarray(a, 'RGBA')


def places(im, n, graine, marge=3, ecart=6):
    """`n` places sur le feuillage (le coin haut-gauche d'un dessin de 3 × 4 au plus), loin des bords
    du houppier et les unes des autres, toujours les mêmes."""
    a = np.asarray(im)
    h, w = a.shape[:2]
    feuille = np.array([[a[y, x, 3] and est_feuille(a[y, x, :3]) for x in range(w)] for y in range(h)])

    def plein(x, y):
        y0, y1, x0, x1 = y - marge, y + 4 + marge, x - marge, x + 3 + marge
        return y0 >= 0 and x0 >= 0 and y1 <= h and x1 <= w and feuille[y0:y1, x0:x1].mean() > 0.9
    cand = sorted(((x, y) for y in range(h) for x in range(w) if plein(x, y)), key=lambda p: hasard(graine, p[0], p[1]))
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
    # une fleur : cinq pixels en croix, le cœur au milieu ; quelques boutons entre elles
    for x, y in places(im, 95, graine, marge=1, ecart=5):
        for dx, dy, c in ((1, 0, clair), (0, 1, clair), (2, 1, petale), (1, 2, petale), (1, 1, coeur)):
            px[x + dx, y + dy] = c + (255,)
    for x, y in places(im, 60, graine + 7, marge=0, ecart=4):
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


def avec_fruits(im, fruit, z=FIN):
    """L'arbre prêt (z px d'image par px de jeu) : l'icône de son fruit, à chaque place de FRUITS (le milieu, en parts du
    houppier)."""
    out, ic = im.copy(), icone_fruit(fruit, HAUT_FRUIT * z)
    x0, y0, x1, _ = im.getbbox()
    for u, v in FRUITS:
        out.alpha_composite(ic, (round(x0 + u * (x1 - x0) - ic.width / 2), round(y0 + v * HOUPPIER * z - ic.height / 2)))
    return out


def moyenne(im, w, h):
    """L'image réduite à w × h par moyenne, au bord net."""
    p = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
    plein = p.getchannel('A').point(lambda a: 255 if a >= 128 else 0)
    p.putalpha(plein)
    return p


def dessin(nom, dossier=os.path.join(ASSETS, 'dessins')):
    return Image.open(os.path.join(dossier, nom + '.png')).convert('RGBA')


def foot(im, z=1):
    """Case de 80 × 80 (z px d'image par px de jeu) avec le dessin centré, pied sur le bas."""
    out = Image.new('RGBA', (CASE * z, CASE * z), (0, 0, 0, 0))
    im = im.crop(im.getbbox())
    out.alpha_composite(im, ((CASE * z - im.width) // 2, CASE * z - im.height))
    return out


def planches():
    """(la planche à la définition du jeu, la fine)."""
    cases = []
    for im in (dessin('plot-soil', ORIGINAUX), dessin('tree-young')):
        jeu = foot(im)
        cases.append((jeu, jeu.resize((CASE * FIN, CASE * FIN), Image.NEAREST)))
    for i, (nom, esp) in enumerate(ESPECES.items()):
        arbre = dessin(nom, ORIGINAUX)
        if 'rose' in esp:
            # des fleurs plus claires semées sur le rose, pour qu'il pétille
            semees = {'fleurs': [esp['rose'][-1], esp['rose'][-2], (236, 214, 92)]}
            fleur = avec_fleurs(arbre, semees, 11 + i)
            verts = sur_la_rampe(arbre, esp['rose'])
            # (les fleurs trouvent leur place sur les feuilles ; le reste du feuillage est rose)
            a, f, v = np.asarray(arbre), np.asarray(fleur), np.asarray(verts)
            fleur = Image.fromarray(np.where((a != f).any(axis=2)[..., None], f, v), 'RGBA')
        else:
            fleur = avec_fleurs(arbre, esp, 11 + i)
        petit = moyenne(arbre, round(arbre.width * PETIT), round(arbre.height * PETIT))
        for im in (petit, arbre, fleur, avec_fruits(arbre, esp['fruit'])):
            fin = foot(im, FIN)
            cases.append((moyenne(fin, CASE, CASE), fin))
    out = []
    for k, z in enumerate((1, FIN)):
        sheet = Image.new('RGBA', (CASE * z * len(cases), CASE * z), (0, 0, 0, 0))
        for i, c in enumerate(cases):
            sheet.alpha_composite(c[k], (i * CASE * z, 0))
        out.append(sheet)
    return out


def main():
    sheet, fine = planches()
    sheet.save(os.path.join(ASSETS, 'verger.png'), optimize=True)
    fine.save(os.path.join(ASSETS, 'verger_hd.png'), optimize=True)
    print(f'assets/verger.png : {sheet.width} × {sheet.height} ({sheet.width // CASE} cases) ; verger_hd.png : {fine.width} × {fine.height}')
    if '--apercu' in sys.argv:
        apercu(fine, 'apercu_verger.png', 2, (74, 112, 58))


if __name__ == '__main__':
    main()
