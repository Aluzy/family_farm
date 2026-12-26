#!/usr/bin/env python3
"""La planche des deux boutons à faire dessiner par Gemini (nano banana), avec sa consigne (main_sac/consigne.md) :

  main_sac/gabarit.png      la main (le centre de la roue d'outils) et le sac à dos (la sacoche), chacun trois fois : le
                            dessin actuel (assets/icones/hd_main.png, hd_sac_a_dos.png : 32 × 32), puis deux cases vides ;
  main_sac/references.png   le style à suivre : des icônes du jeu, à la même échelle.

Le fond est magenta (#FF00FF : detourage.py). Rien ici n'entre dans le jeu (voir planches.py, dont viennent les outils).

    python3 scripts/planches_gemini/planche_main_sac.py"""
import os

from PIL import Image

from planches import ASSETS, ICI, MAGENTA, coller, ecrire, grille, pointilles

K = 10            # (10 px d'image pour 1 px de l'icône)
COTE = 32 * K
CW, CH = COTE + 40, COTE + 70
DESSINS = [('main', 'Main'), ('sac_a_dos', 'Sac à dos')]
REFERENCES = [('hd_gants_travail', 'Gants'), ('hd_chapeau_paille', 'Chapeau'), ('hd_bottes', 'Bottes'),
              ('hache_fer', 'Hache'), ('pioche_or', 'Pioche'), ('arrosoir_cuivre', 'Arrosoir'),
              ('hd_girolle', 'Girolle'), ('hd_pizza', 'Pizza')]


def icone(nom):
    return Image.open(os.path.join(ASSETS, 'icones', f'{nom}.png')).convert('RGBA')


def case(titre, src=None, cadre=True):
    def f(im, d, x, y, w, h):
        bx, by = x + (w - COTE) // 2, y + 20
        if src:
            coller(im, src, bx, by, COTE, COTE, k=COTE // src.width)
        if cadre:
            pointilles(d, bx, by, bx + COTE, by + COTE, c=(40, 40, 40, 255))
        ecrire(d, x, y + h - 36, w, titre, 18)
    return f


def main():
    sortie = os.path.join(ICI, 'main_sac')
    os.makedirs(sortie, exist_ok=True)
    cases = []
    for nom, titre in DESSINS:
        cases.append(case(f'{titre} : dessin actuel', icone(f'hd_{nom}'), cadre=False))
        cases += [case(f'{titre} {k} : à dessiner') for k in (1, 2)]
    grille(cases, 3, CW, CH, f'La main et le sac à dos — 32 × 32, {K} px d\'image pour 1 px du jeu', fond=MAGENTA).convert('RGB').save(os.path.join(sortie, 'gabarit.png'))
    refs = [case(titre, icone(nom), cadre=False) for nom, titre in REFERENCES]
    grille(refs, 4, CW, CH, 'Le style : des icônes du jeu, à la même échelle', fond=MAGENTA).convert('RGB').save(os.path.join(sortie, 'references.png'))


if __name__ == '__main__':
    main()
