#!/usr/bin/env python3
"""Le retour de Gemini des dessins de la carte à refaire (a_refaire/retour_<page>.jpg) : chaque dessin découpé dans
sa case (la mise en page de planches.py pages_a_refaire, à l'échelle de l'image revenue), détouré sur le fond blanc et
réduit par moyenne à la taille de l'ancien dessin (scripts/batiments/decor_restaurant.py element), posé au bas de
l'image, centré, sans la frange claire du fond blanc (frange : le contour naturel du dessin reste le bord ; pas de
contour ajouté) : assets/meuble_<nom>.png, le dessin de face.

Pas repris (GARDES) : les lits (leur drap se repeint par-dessus, meuble_<lit>_drap.png, aux pixels de l'ancien
dessin), les meubles dont les variantes changent des tons exacts (data/meubles.json « remplace »), les dessins animés
(les fours, la forge, le rouet : leurs images du feu ou du travail sont celles de l'ancien dessin) et le tapis des fées
(Gemini en a fait un arc-en-ciel). Les vues de dos et de profil (meuble_<nom>_dos, _cote) restent les anciennes, en
attendant leur planche.

À relancer après les scripts qui dessinaient ces meubles (scripts/batiments/*.py : ils réécrivent l'ancien dessin),
puis : python3 scripts/carte/atlas.py

    python3 scripts/planches_gemini/retour_a_refaire.py [--apercu]
"""
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'batiments'))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
import decor_restaurant as decor   # noqa: E402
import planches as P               # noqa: E402

GARDES = {
    # (les lits : le drap)
    'chalet_lit', 'cottage_lit', 'fee_lit', 'lit_adulte', 'lit_double', 'lit_enfant', 'mer_lit', 'paillasse',
    # (les variantes de couleur)
    'canape', 'chaise', 'commode', 'table', 'cuisine', 'enseigne_bois', 'enseigne_email', 'enseigne_fer',
    # (les dessins animés)
    'four', 'four_boulanger', 'enclume_foyer', 'rouet_metier',
    # (ratés : un arc-en-ciel ; le marbre blanc, trop près du fond, sort délavé)
    'fee_tapis', 'fontaine_marbre',
}
# (les dessins ajourés : les trous fermés couleur du fond s'en vont aussi)
JOURS = {'couronne_noel', 'enseigne_boulangerie', 'enseigne_epicerie', 'enseigne_forge', 'enseigne_fromagerie',
         'enseigne_mercerie', 'enseigne_scierie', 'lunette', 'kiosque', 'lavoir', 'panier_oeufs', 'quai_chargement',
         'scie_long', 'lampadaire', 'machine_bulles'}
BLANC = 232     # (un pixel plus clair que ça sur les trois canaux : le fond)
FRANGE_CLAIR = 150    # (un pixel du bord plus clair que ça peut être de la frange)
FRANGE_ECART = 35     # (… s'il est plus clair que son voisin intérieur d'au moins ça)
FRANGE_PASSES = 3
BLANC_TACHE = 200     # (presque blanc : les trois canaux au moins à ça)
TACHE = 14            # (une tache blanche plus petite qui touche le vide : le fond vu par un trou)
ETIQUETTE = 50  # (le bas de la case, en px de la planche d'origine : le nom et la taille)


def boite_du_dessin(img, x0, y0, x1, y1):
    """La boîte du dessin dans la case (x0, y0, x1, y1) de l'image revenue : ce qui n'est pas blanc, la plus grande
    tache et ses voisines (decor.plus_grande)."""
    a = np.asarray(img.crop((x0, y0, x1, y1)).convert('RGB'))
    masque = (a < BLANC).any(axis=2)
    masque = decor.plus_grande(masque)
    ys, xs = np.nonzero(masque)
    return x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1


def reduit(img, boite, w, h, nom):
    """Le dessin réduit pour tenir dans w × h (la largeur, ou la hauteur s'il est plus haut que l'ancien), au bas
    d'une image w × h, centré."""
    opt = {'moyenne': True, 'bord': True, 'tol': 0.02, 'jours': nom in JOURS}
    bx0, by0, bx1, by1 = boite
    # (la place du dessin : l'image moins le contour, 1 px à gauche, à droite et en haut ; le pied reste au bas)
    iw, ih = w - 2, h - 1
    lw = iw if (by1 - by0) / (bx1 - bx0) * iw <= ih + 0.5 else max(1, round(ih * (bx1 - bx0) / (by1 - by0)))
    m = 6
    im = decor.element(((bx0 - m, by0 - m, bx1 + m, by1 + m), lw, opt), img)
    im = im.crop((0, max(0, im.height - ih), min(im.width, iw), im.height))
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.alpha_composite(im, ((w - im.width) // 2, h - im.height))
    return frange(out)


def frange(im, passes=FRANGE_PASSES):
    """La frange claire du fond blanc de Gemini, autour du contour naturel du dessin : un pixel du bord (qui touche
    le vide, 4 voisins) s'en va s'il est clair et nettement plus clair que son voisin vers l'intérieur (le contour
    du dessin, plus sombre) ; plusieurs passes, de l'extérieur vers l'intérieur. Le blanc franc d'un dessin (la neige,
    le marbre) reste : son voisin intérieur est aussi clair que lui."""
    a = np.asarray(im).copy()
    h, w = a.shape[:2]
    for _ in range(passes):
        plein = a[..., 3] > 0
        lum = a[..., :3].astype(int).mean(axis=2)
        retire = []
        for y in range(h):
            for x in range(w):
                if not plein[y, x] or lum[y, x] < FRANGE_CLAIR:
                    continue
                for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                    vy, vx = y + dy, x + dx
                    vide = not (0 <= vy < h and 0 <= vx < w) or not plein[vy, vx]
                    if not vide or vy >= h:   # (le bas de l'image est le pied, pas un bord)
                        continue
                    iy, ix = y - dy, x - dx
                    if 0 <= iy < h and 0 <= ix < w and plein[iy, ix] and lum[y, x] - lum[iy, ix] >= FRANGE_ECART:
                        retire.append((y, x))
                        break
        if not retire:
            break
        for y, x in retire:
            a[y, x] = 0
    return Image.fromarray(taches_blanches(a), 'RGBA')


def taches_blanches(a):
    """Le fond blanc vu à travers un trou du dessin (sous un feuillage, entre les branches) : une petite tache presque
    blanche (au plus TACHE pixels) qui touche le vide s'en va ; une grande (la neige, le marbre) reste."""
    from collections import deque
    h, w = a.shape[:2]
    plein = a[..., 3] > 0
    rgb = a[..., :3].astype(int)
    blanc = plein & (rgb.min(axis=2) >= BLANC_TACHE) & (rgb.max(axis=2) - rgb.min(axis=2) <= 28)
    vu = np.zeros_like(blanc)
    for y0, x0 in zip(*np.nonzero(blanc)):
        if vu[y0, x0]:
            continue
        pile, pts, touche = deque([(y0, x0)]), [], False
        vu[y0, x0] = True
        while pile:
            y, x = pile.popleft()
            pts.append((y, x))
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if not (0 <= ny < h and 0 <= nx < w):
                    touche = touche or ny < 0 or nx < 0 or nx >= w
                    continue
                if not plein[ny, nx]:
                    touche = True
                elif blanc[ny, nx] and not vu[ny, nx]:
                    vu[ny, nx] = True
                    pile.append((ny, nx))
        if touche and len(pts) <= TACHE:
            for y, x in pts:
                a[y, x] = 0
    return a


def apercu(apercus, z=3, colonnes=6):
    """a_refaire/apercu_retour.png : pour chaque dessin, l'ancien et le nouveau côte à côte (×z), sur un fond de sol."""
    from PIL import ImageDraw
    cw = max(a.width + n.width for _, a, n in apercus) * z + 30
    ch = max(max(a.height, n.height) for _, a, n in apercus) * z + 30
    lignes = (len(apercus) + colonnes - 1) // colonnes
    ap = Image.new('RGBA', (colonnes * cw, lignes * ch), (196, 170, 130, 255))
    d = ImageDraw.Draw(ap)
    for i, (nom, a, n) in enumerate(apercus):
        x, y = (i % colonnes) * cw, (i // colonnes) * ch
        d.rectangle((x, y, x + cw - 1, y + ch - 1), outline=(150, 126, 92, 255))
        gx = x + 8
        for im in (a, n):
            g = im.resize((im.width * z, im.height * z), Image.NEAREST)
            ap.alpha_composite(g, (gx, y + ch - 18 - g.height))
            gx += g.width + 10
        d.text((x + 6, y + ch - 14), nom, fill=(40, 30, 20, 255))
    ap.save(os.path.join(ICI, 'a_refaire', 'apercu_retour.png'))


def main():
    faits, apercus = [], []
    for fichier, _titre, lot, cw, ch in P.pages_a_refaire():
        chemin = os.path.join(ICI, 'a_refaire', f'retour_{fichier}.jpg')
        if not os.path.exists(chemin):
            continue
        img = Image.open(chemin).convert('RGB')
        haut = 16 + 24
        lignes = (len(lot) + P.COLONNES - 1) // P.COLONNES
        k = img.width / (P.COLONNES * cw + 1)
        ky = img.height / (lignes * ch + 1 + haut)
        for i, (nom, ancien) in enumerate(lot):
            if nom in GARDES or not os.path.exists(os.path.join(decor.ASSETS, f'meuble_{nom}.png')):
                continue
            x, y = (i % P.COLONNES) * cw, haut + (i // P.COLONNES) * ch
            case = (round((x + 4) * k), round((y + 4) * ky), round((x + cw - 4) * k), round((y + ch - ETIQUETTE) * ky))
            neuf = reduit(img, boite_du_dessin(img, *case), ancien.width, ancien.height, nom)
            neuf.save(os.path.join(decor.ASSETS, f'meuble_{nom}.png'), optimize=True)
            faits.append(nom)
            apercus.append((nom, ancien, neuf))
    if '--apercu' in sys.argv:
        apercu(apercus)
    print(f'{len(faits)} dessins repris : {" ".join(faits)}')


if __name__ == '__main__':
    main()
