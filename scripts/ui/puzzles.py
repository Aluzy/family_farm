"""Les vues du Défi puzzle (docs/jeu.md « les mini-jeux ») : assets/puzzles.webp.

Chaque vue est un carré de COUPE px pris dans une grande image de l'accueil (assets/accueil/fond.webp, la ferme de
jour ; assets/accueil_ferme.webp, le village du soir), réduit à TAILLE px ; les vues sont côte à côte, dans l'ordre de
MINIJEUX.PUZZLE.IMAGES (data/minijeux.json). Le jeu découpe chaque vue en pièces (js/ui/minijeux.js).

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
    sources = {}
    planche = Image.new('RGB', (taille * len(P['IMAGES']), taille))
    for k, v in enumerate(P['IMAGES']):
        if v['source'] not in sources:
            sources[v['source']] = Image.open(os.path.join(RACINE, 'assets', v['source'])).convert('RGB')
        src = sources[v['source']]
        x, y = v['x'], v['y']
        assert x + coupe <= src.width and y + coupe <= src.height, v['nom']
        vue = src.crop((x, y, x + coupe, y + coupe)).resize((taille, taille), Image.BOX)
        planche.paste(vue, (k * taille, 0))
    sortie = os.path.join(RACINE, 'assets', 'puzzles.webp')
    planche.save(sortie, quality=88, method=6)
    print(sortie, planche.size, os.path.getsize(sortie) // 1024, 'Ko')
    if '--apercu' in sys.argv:
        os.makedirs(os.path.join(RACINE, 'apercus-ile'), exist_ok=True)
        planche.resize((planche.width * 2, planche.height * 2), Image.NEAREST).save(
            os.path.join(RACINE, 'apercus-ile', 'puzzles.png'))


if __name__ == '__main__':
    main()
