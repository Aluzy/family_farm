#!/usr/bin/env python3
"""L'île de l'écran d'accueil : les captures de scripts/accueil/ile.mjs, rangées pour la page (js/ui/accueil-vivant.js).

La bande défile sans fin : sa fin rejoint son début, la mer des deux côtés. Les FONDU dernières colonnes se fondent dans
celles qui précèdent le début (la mer du large), pour que la jointure ne se voie pas. Écrit assets/accueil/ile_<k>.webp.

    python3 scripts/accueil/ile.py <dossier des captures>
"""
import os
import sys

from PIL import Image

RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SORTIE = os.path.join(RACINE, 'assets', 'accueil')
FONDU = 128
QUALITE = 74


def main():
    dossier, k, tranches = sys.argv[1], 0, []
    while os.path.exists(os.path.join(dossier, f'tranche_{k}.png')):
        tranches.append(Image.open(os.path.join(dossier, f'tranche_{k}.png')).convert('RGB'))
        k += 1
    larg, haut = tranches[0].size
    bande = Image.new('RGB', (larg * k, haut))
    for i, im in enumerate(tranches):
        bande.paste(im, (larg * i, 0))
    # le fondu : la dernière tranche glisse vers la mer du début, prise en miroir
    debut = bande.crop((0, 0, FONDU, haut)).transpose(Image.FLIP_LEFT_RIGHT)
    fin = bande.crop((bande.width - FONDU, 0, bande.width, haut))
    masque = Image.linear_gradient('L').rotate(90, expand=True).resize((FONDU, haut))
    bande.paste(Image.composite(debut, fin, masque), (bande.width - FONDU, 0))
    total = 0
    for i in range(k):
        f = os.path.join(SORTIE, f'ile_{i}.webp')
        bande.crop((larg * i, 0, larg * (i + 1), haut)).save(f, quality=QUALITE, method=6)
        total += os.path.getsize(f)
        print(f'assets/accueil/ile_{i}.webp : {larg} × {haut}, {os.path.getsize(f) // 1024} Ko')
    print(f'en tout {total // 1024} Ko')
    if '--apercu' in sys.argv:
        bande.resize((bande.width // 2, haut // 2)).save(sys.argv[sys.argv.index('--apercu') + 1])


if __name__ == '__main__':
    main()
