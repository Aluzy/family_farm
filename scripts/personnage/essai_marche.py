#!/usr/bin/env python3
"""Le personnage en essai du mode test (« Personnage en essai » : js/ui/testmode.js), dessiné en trois planches de
marche (scripts/personnage/modeles/essai_marche_{face,dos,cote}.png) : 2 rangées de 4 images chacune, la face (vers le
bas), le dos (vers le haut) et le profil (vers la gauche), en pixels pleins sur fond transparent. Le profil a des cases
de 18 × 39, la face et le dos de 21 × 36.

Sorties :
  - assets/personnages/essai_marche.png : la planche de marche dans les 4 directions, une rangée par direction (bas,
    haut, gauche, droite), 8 images chacune (les deux rangées de la source à la suite ; la droite : le profil
    retourné), des cases de LARGEUR × HAUTEUR, les pieds en bas de case ;
  - assets/personnages/essai_hd.png et essai_hd.json : la planche que le jeu lit (les cases d'assets/fermier.json,
    8 par rangée, puis marche_<vue>_4..7). La marche garde les 8 images de chaque vue (contact, passage, contact de
    l'autre pied, passage, deux fois : les deux rangées de la source) : marche_<vue>_0..3, la première rangée, aux
    places de la planche du jeu, marche_<vue>_4..7, la seconde, au bout ; le jeu en fait défiler autant que la planche
    en a (essai_hd.json frames ; js/fermier.js setSheet, js/carte/kit.js imageMarche). Debout (idle) : l'image 1, un
    passage, la plus proche de la pose debout. Les autres gestes (houe, arrosoir, assis…) n'ont pas de dessin : la pose
    debout de leur vue (la marche, pour le panier). Les profils du jeu regardent à gauche, comme la source :
    le profil est pris tel quel (le jeu le retourne pour aller à droite).

Le jeu l'affiche à l'échelle ECHELLE, pour que le personnage de face ait la taille des autres (25 px de haut).

    python3 scripts/personnage/essai_marche.py
"""
import json
import os
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
MODELES = os.path.join(ICI, 'modeles')
PERSOS = os.path.join(RACINE, 'assets', 'personnages')
CASES = json.load(open(os.path.join(RACINE, 'assets', 'fermier.json')))['frames']
LARGEUR, HAUTEUR = 24, 40      # une case (le profil fait 39 px de haut)
HAUT_JEU = 25                  # la hauteur d'un personnage du jeu (assets/fermiere.png : 25 px, pieds en bas de case)
SOURCES = {'bas': ('essai_marche_face.png', 21, 36), 'haut': ('essai_marche_dos.png', 21, 36), 'cote': ('essai_marche_cote.png', 18, 39)}
IDLE = 1                       # l'image debout : un passage


def images(vue):
    """Les 8 images de la vue (les deux rangées à la suite), rognées à leur dessin."""
    nom, w, h = SOURCES[vue]
    src = Image.open(os.path.join(MODELES, nom)).convert('RGBA')
    out = []
    for r in range(2):
        for c in range(4):
            cel = src.crop((c * w, r * h, (c + 1) * w, (r + 1) * h))
            out.append(cel.crop(cel.getbbox()))
    return out


def ancre(img):
    """Le milieu de la tête (les 12 rangées du haut) : ce qui se place au milieu de la case."""
    px = img.load()
    cols = [x for x in range(img.width) if any(px[x, y][3] for y in range(min(12, img.height)))]
    return (cols[0] + cols[-1] + 1) / 2


def case(img):
    """L'image dans une case, la tête au milieu, les pieds en bas."""
    c = Image.new('RGBA', (LARGEUR, HAUTEUR), (0, 0, 0, 0))
    c.alpha_composite(img, (max(0, round(LARGEUR / 2 - ancre(img))), HAUTEUR - img.height))
    return c


def vue(nom):
    return 'cote' if '_cote' in nom else 'haut' if '_haut' in nom else 'bas'


def main():
    I = {v: images(v) for v in SOURCES}
    droite = lambda img: img.transpose(Image.FLIP_LEFT_RIGHT)

    # la planche de marche : bas, haut, gauche, droite
    marche = Image.new('RGBA', (8 * LARGEUR, 4 * HAUTEUR), (0, 0, 0, 0))
    for r, (v, f) in enumerate([('bas', None), ('haut', None), ('cote', None), ('cote', droite)]):
        for k, img in enumerate(I[v]):
            marche.alpha_composite(case(f(img) if f else img), (k * LARGEUR, r * HAUTEUR))
    marche.save(os.path.join(PERSOS, 'essai_marche.png'), optimize=True)

    # la planche du jeu
    noms = CASES + [f'marche_{v}_{i}' for v in ('bas', 'haut', 'cote') for i in range(4, 8)]
    n = len(noms)
    planche = Image.new('RGBA', (8 * LARGEUR, ((n + 7) // 8) * HAUTEUR), (0, 0, 0, 0))
    for k, nom in enumerate(noms):
        v, bout = vue(nom), nom.rsplit('_', 1)[1]
        geste = nom.split('_')[0]
        i = int(bout) if geste == 'marche' else int(bout) % 4 if geste == 'panier' and bout.isdigit() else IDLE
        img = I[v][i]
        planche.alpha_composite(case(img), ((k % 8) * LARGEUR, (k // 8) * HAUTEUR))
    planche.save(os.path.join(PERSOS, 'essai_hd.png'), optimize=True)
    echelle = round(HAUT_JEU / max(im.height for im in I['bas']), 4)
    json.dump({'frameWidth': LARGEUR, 'frameHeight': HAUTEUR, 'echelle': echelle, 'frames': noms},
              open(os.path.join(PERSOS, 'essai_hd.json'), 'w'), ensure_ascii=False)
    print(f'essai_marche.png : {marche.size} ; essai_hd.png : {planche.size}, {n} cases de {LARGEUR} × {HAUTEUR}, échelle {echelle}')


if __name__ == '__main__':
    main()
