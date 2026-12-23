#!/usr/bin/env python3
"""Le mobilier des commerces et des bâtiments du village, tiré de la planche générée
scripts/carte/planches/commerces_mobilier.png (864 × 1152) : dix meubles par bâtiment (la boulangerie, la mercerie, la
scierie, la forge, l'école, la banque de graines, la fromagerie, la mairie), chacun dans sa case de verre gris.

Chaque meuble est détouré par GrabCut (OpenCV : le tour de sa case est du fond, le reste se décide par les couleurs ; les
métaux et les vitres, proches du verre de la case, restent), les jours de verre fermés entre les pieds s'en vont (s'ils
ne mangent pas plus de JOURS_MAX de la matière : un meuble en métal gris garde ses gris), puis il est réduit à sa
largeur en jeu par moyenne (decor_restaurant.moyenne : les couleurs claires des vitrines et des métaux restent ; la
série « B » choisie sur la planche des propositions).

Le râtelier d'armes et le présentoir d'armure de la forge sont laissés de côté (une île paisible). Deux noms changent :
la cave d'affinage de la planche est une niche à fromages (la cave d'affinage est l'établi de la fromagerie), l'étagère
à bocaux de la banque de graines en est une « de graines » (l'étagère à bocaux est celle du restaurant).

Ce sont des meubles (data/meubles.json, pièce « commerce » ou « village ») : le menuisier les fait. Un meuble d'un
commerce (ATELIER.BLOCS[].commerces) entre aussi dans le local de ce commerce, une fois son établi posé
(js/engine/blocs.js, mobilierDe).

    python3 scripts/batiments/mobilier_commerces.py [--apercu]     puis : python3 scripts/carte/atlas.py
(il faut OpenCV : pip install -r requirements.txt)
"""
import os
import sys
from collections import deque

import numpy as np
from PIL import Image

import decor_restaurant as decor

PLANCHE = os.path.join(decor.RACINE, 'scripts', 'carte', 'planches', 'commerces_mobilier.png')

# la grille de la planche : la case (rang, colonne) commence à (X0 + PAS_X × colonne, Y0 + PAS_Y × rang), CASE de côté ;
# la boîte découpée en retire MARGE (le cadre clair de la case reste au bord, du fond pour GrabCut)
X0, Y0, PAS_X, PAS_Y, CASE, MARGE = 25, 135, 82, 131, 76, 4
JOURS_MAX = 0.06

# id → (rang, colonne, largeur en jeu (px ; 16 = une case))
ELEMENTS = {
    # la boulangerie
    'four_pain': (0, 0, 24), 'comptoir_vitre_pain': (0, 1, 32), 'etagere_pain': (0, 2, 24), 'etabli_petrissage': (0, 3, 28),
    'petrin_bois': (0, 4, 24), 'rack_baguettes': (0, 5, 18), 'meuble_farines': (0, 6, 22), 'presentoir_viennoiseries': (0, 7, 28),
    'banc_attente': (0, 8, 28), 'chevalet_menu': (0, 9, 14),
    # la mercerie
    'comptoir_mesurer': (1, 0, 32), 'portant_vetements': (1, 1, 24), 'etagere_tissus': (1, 2, 26), 'meuble_bobines': (1, 3, 24),
    'table_couture': (1, 4, 26), 'mannequin_couture': (1, 5, 12), 'cabine_essayage': (1, 6, 20), 'miroir_psyche': (1, 7, 12),
    'presentoir_chapeaux': (1, 8, 16), 'etagere_laines': (1, 9, 26),
    # la scierie
    'etabli_menuisier': (2, 0, 32), 'table_sciage': (2, 1, 30), 'rack_planches': (2, 2, 28), 'armoire_sculptee': (2, 3, 24),
    'table_bois_massif': (2, 4, 28), 'chaise_artisan': (2, 5, 12), 'buffet_chene': (2, 6, 30), 'ratelier_outils': (2, 7, 26),
    'poste_tournage': (2, 8, 30), 'coffre_chantier': (2, 9, 22),
    # la forge (sans le râtelier d'armes ni le présentoir d'armure : colonnes 6 et 7)
    'fourneau_forge': (3, 0, 26), 'enclume_billot': (3, 1, 16), 'grand_soufflet': (3, 2, 24), 'etabli_etau': (3, 3, 28),
    'bac_trempe': (3, 4, 26), 'support_outils': (3, 5, 26), 'coffre_charbon': (3, 8, 22), 'etagere_lingots': (3, 9, 26),
    # l'école
    'bureau_maitre': (4, 0, 32), 'tableau_noir': (4, 1, 30), 'pupitre_ecolier': (4, 2, 18), 'banc_bois': (4, 3, 28),
    'bibliotheque_scolaire': (4, 4, 26), 'casiers_ardoises': (4, 5, 26), 'table_lecture': (4, 6, 28), 'support_carte': (4, 7, 28),
    'porte_manteaux': (4, 8, 12), 'poele_bois': (4, 9, 14),
    # la banque de graines
    'meuble_grainier': (5, 0, 24), 'etagere_bocaux_graines': (5, 1, 26), 'comptoir_pesee': (5, 2, 28), 'presentoir_sachets': (5, 3, 16),
    'table_germination': (5, 4, 28), 'etagere_culture': (5, 5, 26), 'bureau_botanique': (5, 6, 30), 'palette_sacs': (5, 7, 26),
    'support_sechage': (5, 8, 26), 'chariot_graines': (5, 9, 26),
    # la fromagerie
    'etagere_affinage': (6, 0, 26), 'comptoir_vitre_fromage': (6, 1, 32), 'presse_fromage': (6, 2, 18), 'baratte': (6, 3, 18),
    'rack_bidons': (6, 4, 24), 'table_egouttage': (6, 5, 28), 'vaisselier': (6, 6, 20), 'niche_fromages': (6, 7, 20),
    'presentoir_paniers': (6, 8, 16), 'banc_degustation': (6, 9, 28),
    # la mairie
    'bureau_maire': (7, 0, 32), 'fauteuil_maire': (7, 1, 16), 'table_conseil': (7, 2, 30), 'pupitre_discours': (7, 3, 14),
    'meuble_archives': (7, 4, 22), 'bibliotheque_actes': (7, 5, 24), 'comptoir_accueil': (7, 6, 30), 'tableau_affichage': (7, 7, 26),
    'banc_public': (7, 8, 28), 'vitrine_honneur': (7, 9, 26),
}


def boite(rang, colonne):
    x, y = X0 + PAS_X * colonne, Y0 + PAS_Y * rang
    return (x + MARGE, y + MARGE, x + CASE - 1 - MARGE, y + CASE - MARGE)


def grabcut(src, bord=2):
    """Le masque du meuble dans sa case : GrabCut, le tour de `bord` px est du fond ; la plus grande tache."""
    import cv2
    h, w, _ = src.shape
    m = np.full((h, w), cv2.GC_PR_FGD, np.uint8)
    m[:bord, :] = m[-bord:, :] = m[:, :bord] = m[:, -bord:] = cv2.GC_BGD
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(cv2.cvtColor(src, cv2.COLOR_RGB2BGR), m, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
    return decor.plus_grande((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD))


def taches(masque):
    """Les taches (4 voisins) d'un masque : des listes de (y, x)."""
    h, w = masque.shape
    vu = np.zeros_like(masque)
    for y, x in zip(*np.nonzero(masque)):
        if vu[y, x]:
            continue
        pts, q = [], deque([(y, x)])
        vu[y, x] = True
        while q:
            cy, cx = q.popleft()
            pts.append((cy, cx))
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < h and 0 <= nx < w and masque[ny, nx] and not vu[ny, nx]:
                    vu[ny, nx] = True
                    q.append((ny, nx))
        yield pts


def sans_jours(src, masque, fond, tol=0.035, n=6):
    """Les jours fermés (le verre gris entre les pieds, sous un plateau) : des taches d'au moins `n` px à `tol` près
    (Oklab) du fond, sans teinte. Gardés si les retirer mangerait plus de JOURS_MAX du meuble (un meuble en métal)."""
    lab = decor.studio.oklab(src)
    d = np.min(np.linalg.norm(lab[:, :, None] - fond[None, None], axis=-1), -1)
    proche = (d < tol) & (np.hypot(lab[..., 1], lab[..., 2]) < 0.03) & masque
    m = masque.copy()
    for pts in taches(proche):
        if len(pts) >= n:
            for p in pts:
                m[p] = False
    return m if m.sum() >= (1 - JOURS_MAX) * masque.sum() else masque


def element(spec, planche):
    rang, colonne, w = spec
    x0, y0, x1, y1 = boite(rang, colonne)
    src = np.asarray(planche.crop((x0, y0, x1, y1)))
    masque = grabcut(src)
    fond = decor.fond_des_bords(np.asarray(planche.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2)), dtype=float))
    rgb = src.astype(float)
    masque = sans_jours(rgb, masque, fond)
    ys, xs = np.nonzero(masque)
    b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    h = max(1, round((b[3] - b[1]) / (b[2] - b[0]) * w))
    return decor.moyenne(rgb, masque, b, w, h)


if __name__ == '__main__':
    decor.main(PLANCHE, ELEMENTS, 'mobilier des commerces', 'apercu_mobilier_commerces.png', element)
