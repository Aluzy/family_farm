"""Les vues du Défi puzzle (docs/jeu.md « les mini-jeux ») : assets/puzzles.webp.

Chaque vue est un carré de COUPE px pris dans une partie, au zoom 1, par scripts/ui/puzzles-captures.mjs
(apercus-ile/puzzles/<rang>.png), réduit ici à TAILLE px ; les vues sont côte à côte, dans l'ordre de
MINIJEUX.PUZZLE.IMAGES (data/minijeux.json). Le jeu découpe chaque vue en pièces (js/ui/minijeux.js).

    node scripts/ui/puzzles-captures.mjs <sauvegarde.json>
    python3 scripts/ui/puzzles.py            # écrit assets/puzzles.webp
    python3 scripts/ui/puzzles.py --apercu   # et apercus-ile/puzzles.png, agrandi deux fois
"""
import json
import os
import sys

from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main():
    P = json.load(open(os.path.join(RACINE, 'data', 'minijeux.json')))['MINIJEUX']['PUZZLE']
    taille, coupe = P['TAILLE'], P['COUPE']
    planche = Image.new('RGB', (taille * len(P['IMAGES']), taille))
    for k, v in enumerate(P['IMAGES']):
        prise = os.path.join(RACINE, 'apercus-ile', 'puzzles', f'{k}.png')
        if not os.path.exists(prise):
            sys.exit(f'{prise} manque : node scripts/ui/puzzles-captures.mjs <sauvegarde.json>')
        vue = Image.open(prise).convert('RGB')
        assert vue.size == (coupe, coupe), (v['nom'], vue.size)
        planche.paste(vue.resize((taille, taille), Image.BOX), (k * taille, 0))
    sortie = os.path.join(RACINE, 'assets', 'puzzles.webp')
    planche.save(sortie, quality=88, method=6)
    print(sortie, planche.size, os.path.getsize(sortie) // 1024, 'Ko')
    if '--apercu' in sys.argv:
        planche.resize((planche.width * 2, planche.height * 2), Image.NEAREST).save(
            os.path.join(RACINE, 'apercus-ile', 'puzzles.png'))


if __name__ == '__main__':
    main()
