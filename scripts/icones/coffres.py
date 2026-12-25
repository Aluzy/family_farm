#!/usr/bin/env python3
"""Les icônes des coffres : leur dessin de la carte (la planche de Gemini, scripts/planches_gemini/mobilier/retour.jpg),
ramené à la taille d'une icône de 32 px au lieu de celle de la carte. Le coffre (🧰, l'objet et tout ce qui parle de lui)
et le coffre commun (🧰‍🟥, ses récoltes qui dépassent).

    python3 scripts/icones/coffres.py      puis : python3 scripts/icones/build.py
"""
import json
import os
import sys

from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'planches_gemini'))
from planches_rochers import assise  # noqa: E402
from retour_mobilier import BOITES, dessin, img, planche  # noqa: E402

ICONES = os.path.join(RACINE, 'assets', 'icones')
N, TONS = 32, 44
COFFRES = {'🧰': ('coffre', 'objet_coffre.png'), '🧰\u200d🟥': ('coffre_commun_garni', 'objet_coffre_commun.png')}


def icone(rgb, masque, nom):
    x0, y0, x1, y1 = BOITES[nom]
    k = N / max(x1 - x0, y1 - y0)
    while True:                                 # (le plus grand qui tient dans la case)
        im = assise(img(dessin(rgb, masque, nom, k)), nom)
        im = im.crop(im.getbbox())
        if max(im.size) >= N:
            break
        k *= 1.01
    while max(im.size) > N:
        k *= 0.995
        im = assise(img(dessin(rgb, masque, nom, k)), nom)
        im = im.crop(im.getbbox())
    # (moins de tons que le dessin de la carte, comme les autres icônes)
    a = im.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
    im = im.convert('RGB').quantize(TONS, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGBA')
    im.putalpha(a)
    case = Image.new('RGBA', (N, N))
    case.alpha_composite(im, ((N - im.width) // 2, (N - im.height + 1) // 2))
    return case


def main():
    chemin = os.path.join(ICONES, 'icones.json')
    table = json.load(open(chemin, encoding='utf8'))
    rgb, masque = planche()[:2]
    for emoji, (nom, fichier) in COFFRES.items():
        icone(rgb, masque, nom).save(os.path.join(ICONES, fichier))
        table[emoji] = fichier
    json.dump(table, open(chemin, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'{len(COFFRES)} icônes de coffres')


if __name__ == '__main__':
    main()
