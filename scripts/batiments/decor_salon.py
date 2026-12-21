#!/usr/bin/env python3
"""Les décorations du salon (la salle de jeux), tirées de la planche générée scripts/carte/planches/salon_decor.png
(1152 × 864, déjà en vue de haut à 45°), découpées et réduites comme celles du restaurant
(scripts/batiments/decor_restaurant.py : la boîte sur la planche, la largeur en jeu, les options).

Ce sont des meubles du salon (data/meubles.json) : le menuisier les fait (data/village.json PRIX.ARTISANS, commerce
« scierie ») ; les petits (les jeux de société, les tasses, les papiers) se posent sur une table (sur : « table »).

    python3 scripts/batiments/decor_salon.py [--apercu]     puis : python3 scripts/carte/atlas.py
"""
import os

import decor_restaurant as decor

PLANCHE = os.path.join(decor.RACINE, 'scripts', 'carte', 'planches', 'salon_decor.png')

# (par défaut : la réduction par moyenne, le fond pris aux bords de chaque boîte et les gris de l'ombre, à 0,03 près :
# le passage du studio assombrit ces dessins fins ; `gris` False : un métal ou une faïence grise, qui garde ses gris)
DEFAUT = {'moyenne': True, 'bord': True, 'gris': True, 'tol': 0.03}

ELEMENTS = {
    'billard': ((50, 72, 290, 232), 46, {'jours': True}),
    'canape_coussins': ((352, 68, 574, 210), 46, {'jours': True}),
    'table_basse_jeux': ((648, 98, 818, 214), 32, {'gris': False, 'jours': True}),
    'panneau_liege': ((905, 75, 1103, 205), 30, {}),
    'guirlande_ampoules': ((30, 282, 320, 358), 46, {'jours': True}),
    'etagere_jeux': ((380, 280, 522, 516), 26, {}),
    'table_echecs': ((580, 296, 860, 440), 46, {'jours': True}),
    'cible_flechettes': ((926, 304, 1020, 400), 14, {'gris': False}),
    'ardoise_scores': ((1014, 302, 1084, 420), 11, {'gris': False}),
    'bar_cafe': ((60, 400, 275, 638), 44, {'gris': False}),
    'fanions_couleurs': ((610, 512, 854, 594), 44, {'jours': True}),
    'paillasson': ((368, 602, 536, 682), 30, {'plat': True}),
    'gramophone': ((914, 516, 1000, 672), 16, {'jours': True}),
    'guitare': ((1016, 516, 1086, 690), 12, {'jours': True}),
    'porte_queues': ((628, 640, 702, 804), 16, {'jours': True}),
    # (sur une table)
    'jeux_societe': ((68, 712, 184, 792), 16, {}),
    'tasses_cafe': ((236, 732, 284, 774), 10, {}),
    'mug': ((300, 736, 342, 780), 9, {'gris': False, 'tol': 0.05}),
    'papiers': ((434, 732, 498, 780), 12, {}),
    'lettres': ((514, 736, 574, 788), 12, {}),
}
ELEMENTS = {nom: (boite, w, {**({} if opt.get('halo') else DEFAUT), **opt}) for nom, (boite, w, opt) in ELEMENTS.items()}

if __name__ == '__main__':
    decor.main(PLANCHE, ELEMENTS, 'décorations du salon', 'apercu_decor_salon.png')
