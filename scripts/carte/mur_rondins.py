"""Le mur en bois en rondins, tiré de la planche dessinée (scripts/carte/planches/mur_bois_rondins.jpg : l'angle
gauche, le milieu, l'angle droit, une porte, puis un pan monté) et ramené à la taille du jeu par l'échantillonneur du
studio (studio_sprite.echantillonne : le médoïde de chaque cellule, le verrou des traits).

On n'en garde que les éléments qui se répètent, chacun calé sur les rangées du mur haut (scripts/carte/blocs.py
mur_bois, 16 × 40 : 10 rangées de dessus, 30 de face) :
- le dessus : les deux planches du couronnement, couchées dans le sens du mur (rangées 0 à 9), et le même couronnement
  tourné d'un quart (un mur qui descend : ses planches dans le sens de la descente) ;
- la face : cinq rondins (rangées 10 à 38), une tuile de 16 px de large qui se raccorde à elle-même (le morceau de
  la planche dont les deux bouts se ressemblent le plus) ;
- les poteaux d'angle, gauche et droit (4 px de large).
La porte de la planche n'est pas reprise : les portes se posent par-dessus le mur (blocs.py porte_haute et les
modèles de portes).
"""
import os
from functools import lru_cache

import numpy as np
from PIL import Image

import studio_sprite as studio

HERE = os.path.dirname(os.path.abspath(__file__))
PLANCHE = os.path.join(HERE, 'planches', 'mur_bois_rondins.jpg')

# les rangées de la planche (le pan du milieu) : les traits noirs entre les planches du couronnement et les rondins
COURONNE = [(66, 139), (139, 222)]                                    # deux planches : 4 et 5 rangées (1 à 9)
RONDINS = [(222, 337), (337, 460), (460, 581), (581, 706), (706, 828)]   # cinq rondins : 6, 6, 6, 6, 5 rangées (10 à 38)
LIGNES_COURONNE = [4, 5]
LIGNES_RONDINS = [6, 6, 6, 6, 5]
MILIEU = (730, 1262)                                                  # le pan du milieu, sans les bouts des rondins
LARGEUR = 300                                                         # 16 px du jeu sur la planche
POTEAUX = {'gauche': (80, 230), 'droit': (1759, 1910)}               # x0, x1 sur la planche (angle gauche, droit)


def _bandes(rgb, lab, plein, x0, x1, bandes, lignes, dw):
    rangs = [studio.echantillonne(rgb, lab, plein, (x0, a, x1, b), dw, n)[0] for (a, b), n in zip(bandes, lignes)]
    return np.concatenate(rangs, 0).astype(int)


@lru_cache(None)
def rondins():
    """Les tuiles du mur : {'dessus' (10, 16, 3), 'descente' (16, 14, 3), 'face' (29, 16, 3), 'gauche' (29, 4, 3),
    'droit' (29, 4, 3)} en RVB."""
    rgb = np.asarray(Image.open(PLANCHE).convert('RGB'))
    lab = studio.oklab(rgb)
    plein = np.ones(rgb.shape[:2], bool)
    # la tuile qui se raccorde le mieux à elle-même : le bout droit (une colonne de plus) ressemble au bout gauche
    meilleur = None
    for x0 in range(MILIEU[0], MILIEU[1] - LARGEUR - LARGEUR // 16, 6):
        p = LARGEUR / 16
        t = _bandes(rgb, lab, plein, x0, x0 + LARGEUR + round(p), RONDINS + COURONNE, LIGNES_RONDINS + LIGNES_COURONNE, 17)
        ecart = np.abs(t[:, 16] - t[:, 0]).sum() + 0.5 * np.abs(t[:, 15] - t[:, 0]).sum()
        if meilleur is None or ecart < meilleur[0]:
            meilleur = (ecart, x0)
    x0 = meilleur[1]
    face = _bandes(rgb, lab, plein, x0, x0 + LARGEUR, RONDINS, LIGNES_RONDINS, 16)
    dessus = _bandes(rgb, lab, plein, x0, x0 + LARGEUR, COURONNE, LIGNES_COURONNE, 16)
    dessus = np.concatenate([dessus[:1] * 0, dessus], 0)              # la rangée 0 : le contour (mis par le mur)
    # un mur qui descend : le couronnement tourné, ses deux planches côte à côte (14 px entre les bords)
    tourne = _bandes(rgb, lab, plein, x0, x0 + LARGEUR, COURONNE, [6, 8], 16)
    descente = np.transpose(tourne, (1, 0, 2))[:, ::-1]               # la planche claire à gauche (au soleil)
    poteaux = {k: studio.echantillonne(rgb, lab, plein, (a, RONDINS[0][0], b, RONDINS[-1][1]), 4, sum(LIGNES_RONDINS))[0].astype(int)
               for k, (a, b) in POTEAUX.items()}
    return {'dessus': dessus, 'descente': descente, 'face': face, **poteaux}
