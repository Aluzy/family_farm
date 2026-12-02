"""Les murs en pierre et en brique tirés des planches dessinées (scripts/carte/planches/mur_pierre_dessine.jpg,
mur_brique_dessine.jpg : l'angle gauche, le milieu, l'angle droit, puis un pan monté ; leurs ébauches :
scripts/carte/murs_planches.py), ramenés à la taille du jeu par l'échantillonneur du studio
(studio_sprite.echantillonne : le médoïde de chaque cellule, le verrou des traits), comme les rondins
(scripts/carte/mur_rondins.py).

Chaque bande de la planche (le dessus, puis chaque assise de la face) est ramenée à son nombre de rangées du mur haut
(16 × 40 : 10 rangées de dessus, 29 de face, le contour du pied) : les joints tombent sur les rangées voulues. La face
est une tuile de 16 px de large qui se raccorde à elle-même (le morceau du milieu, et sa largeur, dont les deux bouts
se ressemblent le plus) ; les pierres d'angle (harpes) sont prises dans les éléments d'angle. `monte` assemble le mur
de masque m (scripts/carte/blocs.py) ; `recolore` donne aux briques les autres couleurs du jeu.
"""
import os
from functools import lru_cache

import numpy as np
from PIL import Image

import studio_sprite as studio

HERE = os.path.dirname(os.path.abspath(__file__))

# les bandes (y0, y1 sur la planche ; rangées du mur haut), le pan du milieu (x0, x1), la largeur cherchée de 16 px
# (min, max sur la planche), les harpes (x0, x1 sur les angles gauche et droit ; leurs rangées), leur largeur en jeu
MURS = {
    'brique': {
        'planche': 'mur_brique_dessine.jpg',
        'dessus': [((80, 164), 5), ((164, 236), 4)],
        'face': [((236, 248), 1), ((248, 308), 3), ((308, 392), 4), ((392, 476), 4), ((476, 560), 4), ((560, 644), 4),
                 ((644, 717), 4), ((717, 751), 1), ((751, 843), 4)],
        'milieu': (860, 1540), 'largeur': (270, 330),
        'harpes': {'gauche': (90, 252), 'droit': (2160, 2316)}, 'rangs_harpes': (1, 8), 'epaisseur': 5,
    },
    'pierre': {
        'planche': 'mur_pierre_dessine.jpg',
        'dessus': [((80, 254), 9)],
        'face': [((254, 283), 1), ((283, 352), 3), ((352, 431), 4), ((431, 545), 6), ((545, 641), 5), ((641, 737), 5),
                 ((737, 830), 5)],
        'milieu': (860, 1540), 'largeur': (270, 340),
        'harpes': {'gauche': (90, 290), 'droit': (2106, 2310)}, 'rangs_harpes': (1, 7), 'epaisseur': 5,
    },
}


def _bandes(rgb, lab, plein, x0, x1, bandes, dw):
    rangs = [studio.echantillonne(rgb, lab, plein, (x0, a, x1, b), dw, n)[0] for (a, b), n in bandes]
    return np.concatenate(rangs, 0).astype(int)


@lru_cache(None)
def tuiles(nom):
    """Les tuiles du mur `nom` : {'dessus' (10, 16, 3), 'descente' (16, 14, 3), 'face' (29, 16, 3), 'gauche', 'droit'
    (n, epaisseur, 3) : les harpes sur les rangées 'rangs_harpes' de la face}, en RVB."""
    M = MURS[nom]
    rgb = np.asarray(Image.open(os.path.join(HERE, 'planches', M['planche'])).convert('RGB'))
    lab = studio.oklab(rgb)
    plein = np.ones(rgb.shape[:2], bool)
    bandes = M['dessus'] + M['face']
    meilleur = None
    for larg in range(M['largeur'][0], M['largeur'][1] + 1, 6):
        p = larg / 16
        for x0 in range(M['milieu'][0], M['milieu'][1] - larg - round(p), 8):
            t = _bandes(rgb, lab, plein, x0, x0 + larg + round(p), bandes, 17)
            ecart = np.abs(t[:, 16] - t[:, 0]).sum() + 0.5 * np.abs(t[:, 15] - t[:, 0]).sum()
            if meilleur is None or ecart < meilleur[0]:
                meilleur = (ecart, x0, larg)
    _, x0, larg = meilleur
    face = _bandes(rgb, lab, plein, x0, x0 + larg, M['face'], 16)
    dessus = _bandes(rgb, lab, plein, x0, x0 + larg, M['dessus'], 16)
    dessus = np.concatenate([dessus[:1] * 0, dessus], 0)              # la rangée 0 : le contour (mis par le mur)
    y0, y1 = M['dessus'][0][0][0], M['dessus'][-1][0][1]
    tourne = studio.echantillonne(rgb, lab, plein, (x0, y0, x0 + larg, y1), 16, 14)[0].astype(int)
    descente = np.transpose(tourne, (1, 0, 2))[:, ::-1]
    a, b = M['rangs_harpes']
    hb = M['face'][a:b]
    harpes = {k: _bandes(rgb, lab, plein, h0, h1, hb, M['epaisseur']) for k, (h0, h1) in M['harpes'].items()}
    return {'dessus': dessus, 'descente': descente, 'face': face, **harpes,
            'rangs_harpes': (sum(n for _, n in M['face'][:a]), sum(n for _, n in M['face'][:b])), 'epaisseur': M['epaisseur']}


def monte(m, R, base, W=16, H=40, CHAPE=10, OUT=(36, 30, 20), recolore=None):
    """Le mur haut de masque m (1 haut, 2 droite, 4 bas, 8 gauche) avec les tuiles R, sur l'image `base` (le mur en
    pierre de blocs.py : sa silhouette et ses contours). Un mur qui descend montre le dessus tourné ; un angle libre,
    ses harpes ; les bords libres du dessus, clair à gauche, sombre à droite."""
    im = base.copy()
    px = im.load()
    BAS = H - 1
    long = m & 5 and not m & 10
    ra, rb = R['rangs_harpes']
    e = R['epaisseur']
    for y in range(H):
        for x in range(W):
            p = px[x, y]
            if not p[3] or p[:3] == OUT:
                continue
            if not m & 4 and CHAPE <= y < BAS:
                v = y - CHAPE
                col = R['face'][v][x]
                if ra <= v < rb:
                    if not m & 8 and 1 <= x <= e:
                        col = R['gauche'][v - ra][x - 1]
                    if not m & 2 and W - 1 - e <= x <= W - 2:
                        col = R['droit'][v - ra][x - (W - 1 - e)]
            elif long or y >= CHAPE:
                col = R['descente'][y % 16][min(13, max(0, x - 1))]
            else:
                col = R['dessus'][y][x]
            if not m & 8 and x == 1 and (m & 4 or y < CHAPE):
                col = [c * 1.1 for c in col]
            if not m & 2 and x == W - 2 and (m & 4 or y < CHAPE):
                col = [c * 0.82 for c in col]
            col = tuple(min(255, max(0, round(c))) for c in col)
            if recolore:
                col = recolore(col)
            px[x, y] = col + (255,)
    return im


def recoloreur(de, vers):
    """Une fonction couleur → couleur qui fait passer les briques (les pixels colorés) de la teinte `de` à `vers` (deux
    couleurs RVB : la brique de la planche, celle de la matière) ; la pierre et le mortier (gris) ne bougent pas."""
    a, b = studio.oklab(np.array(de, float)), studio.oklab(np.array(vers, float))
    ca, cb = np.hypot(*a[1:]), np.hypot(*b[1:])
    ha, hb = np.arctan2(a[2], a[1]), np.arctan2(b[2], b[1])
    rot = hb - ha
    M_inv = np.linalg.inv(np.array([[0.2104542553, 0.7936177850, -0.0040720468],
                                    [1.9779984951, -2.4285922050, 0.4505937099],
                                    [0.0259040371, 0.7827717662, -0.8086757660]]))
    LMS = np.linalg.inv(np.array([[0.4122214708, 0.5363325363, 0.0514459929],
                                  [0.2119034982, 0.6806995451, 0.1073969566],
                                  [0.0883024619, 0.2817188376, 0.6299787005]]))

    @lru_cache(None)
    def f(c):
        L, A, B = studio.oklab(np.array(c, float))
        C = np.hypot(A, B)
        w = min(1.0, max(0.0, (C - 0.035) / 0.04))
        if w == 0:
            return c
        h = np.arctan2(B, A) + rot
        C2 = C * cb / ca
        L2 = L + (b[0] - a[0])
        A2, B2 = C2 * np.cos(h), C2 * np.sin(h)
        lab = np.array([L * (1 - w) + L2 * w, A * (1 - w) + A2 * w, B * (1 - w) + B2 * w])
        lms = M_inv @ lab
        lin = LMS @ (lms ** 3)
        srgb = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.maximum(lin, 0) ** (1 / 2.4) - 0.055)
        return tuple(int(min(255, max(0, round(v * 255)))) for v in srgb)
    return f
