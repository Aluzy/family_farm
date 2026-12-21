#!/usr/bin/env python3
"""Les décorations de l'Étable et du Poulailler, tirées de la planche générée
scripts/carte/planches/etable_decor.png (1152 × 864, déjà en vue de haut à 45°), découpées et réduites comme celles du
restaurant (scripts/batiments/decor_restaurant.py : la boîte sur la planche, la largeur en jeu, les options ; `halo` :
la lueur jaune peinte autour d'une lanterne est du fond).

Ce sont des meubles (data/meubles.json) que le menuisier fait (data/village.json PRIX.ARTISANS, commerce « scierie ») ;
ils entrent aussi dans le Poulailler, l'Étable et l'Écurie (data/recipes.json ATELIER.BLOCS[].batiments). Les bêtes,
les barrières, la mangeoire, le râtelier et les nichoirs de la planche ne sont pas repris : le jeu les a déjà.

    python3 scripts/batiments/decor_etable.py [--apercu]     puis : python3 scripts/carte/atlas.py
"""
import os

import decor_restaurant as decor

PLANCHE = os.path.join(decor.RACINE, 'scripts', 'carte', 'planches', 'etable_decor.png')

# (par défaut : la réduction par moyenne, le fond pris aux bords de chaque boîte et les gris de l'ombre, à 0,03 près :
# le passage du studio assombrit ces dessins fins ; `gris` False : un métal ou une faïence grise, qui garde ses gris)
DEFAUT = {'moyenne': True, 'bord': True, 'gris': True, 'tol': 0.03}

ELEMENTS = {
    'abreuvoir': ((30, 274, 196, 358), 30, {}),
    'bottes_foin': ((230, 254, 398, 370), 30, {}),
    'botte_foin': ((450, 288, 552, 364), 16, {}),
    'sacs_grain': ((602, 276, 734, 370), 22, {}),
    'tonneau_grain': ((774, 252, 854, 370), 15, {'gris': False}),
    'seau_eau': ((910, 276, 986, 368), 12, {'gris': False}),
    'fourche': ((36, 376, 102, 500), 12, {'gris': False}),
    'balai': ((138, 376, 194, 502), 10, {}),
    'tabouret_traite': ((330, 422, 396, 494), 12, {'jours': True}),
    'bidons_lait': ((438, 398, 558, 496), 20, {'gris': False}),
    'lanterne_etable': ((590, 390, 672, 480), 9, {'halo': True}),
    'fer_cheval': ((688, 408, 750, 476), 10, {'gris': False}),
    'panier_oeufs_frais': ((328, 630, 396, 702), 12, {}),
    'perchoir': ((414, 568, 558, 714), 28, {'jours': True}),
    'parc_poussins': ((26, 726, 230, 832), 32, {}),
    'abreuvoir_volaille': ((260, 722, 332, 832), 11, {'gris': False}),
    'auge_grain': ((370, 756, 568, 832), 32, {}),
    'sacs_aliment': ((602, 746, 716, 832), 18, {}),
    'panier_grain': ((986, 762, 1054, 832), 12, {}),
}
ELEMENTS = {nom: (boite, w, {**({} if opt.get('halo') else DEFAUT), **opt}) for nom, (boite, w, opt) in ELEMENTS.items()}

if __name__ == '__main__':
    decor.main(PLANCHE, ELEMENTS, 'décorations de l\'Étable et du Poulailler', 'apercu_decor_etable.png')
