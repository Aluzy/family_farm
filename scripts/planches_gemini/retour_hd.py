#!/usr/bin/env python3
"""Les dessins refaits par Gemini (a_refaire/retour_<page>.jpg), en définition fine : K = 1,5 px d'image par px de jeu
(js/carte/ferme/config.js BLOCS_CARTE.hd.echelle) au lieu d'un, comme le four et la boîte aux lettres
(scripts/carte/machines_hd.py). La carte montre la version fine d'un meuble dès qu'elle existe (chantier.js imageMeuble).

- assets/meublehd_<nom>.png : les dessins de face de retour_a_refaire.py, et ceux qu'il laissait de côté :
  - les lits et la paillasse, avec leur couverture (meublehd_<lit>_drap.png : le lit à partir de DRAP px du haut) ;
  - les meubles et les enseignes qui se repeignent (REPEINTS) : les pixels de la matière sont ramenés sur sa rampe
    (data/meubles.json PALETTES), entre ses tons aussi ; la carte les reconnaît et les porte sur la rampe de la variante
    (chantier.js imageTeinte) ;
- le coffre de construction, agrandi de 15 % (AGRANDIS) ;
- assets/blocs_hd.png : la paillasse et sa couverture, à la suite des images de machines_hd.py (config.js
  BLOCS_CARTE.hd.images 3 et 4 : la paillasse de départ est un bloc, pas un meuble).

    python3 scripts/planches_gemini/retour_hd.py [--apercu]
puis python3 scripts/carte/atlas.py et scripts/carte/vegetation.py (le saule de l'île). À relancer après scripts/carte/machines_hd.py (il réécrit blocs_hd.png).
"""
import colorsys
import json
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, ICI)
import planches as P             # noqa: E402
import retour_a_refaire as R     # noqa: E402
import detourage as D            # noqa: E402

ASSETS = os.path.join(RACINE, 'assets')
K = 1.5
LITS = {'chalet_lit', 'cottage_lit', 'fee_lit', 'lit_adulte', 'lit_double', 'lit_enfant', 'mer_lit', 'paillasse'}
DRAP = 13                        # (px de jeu depuis le haut de l'image : sous l'oreiller)
# (découpés à part, pour leur feu, leur roue ou leur eau qui bougent : animes_hd.py)
ANIMES = {'four_boulanger', 'enclume_foyer', 'rouet_metier', 'fee_tapis', 'fontaine_marbre'}
# (pas faits ici : ceux-là, et ce qui a déjà sa version fine, machines_hd.py)
SANS = {'four', 'boite_aux_lettres'} | ANIMES
FLEURS = {'ornement_magnolia': 0.585}    # (la part du haut de l'arbre où le blanc est celui des fleurs)
# (dans ces feuillages, un pixel aussi clair et aussi gris que ça est du fond mêlé : le seuil, la teinte, le bleu, la taille ; detourage.py)
PALES = {'ornement_erable_rouge': (150, 75), 'ornement_saule_pleureur': (150, 75), 'ornement_cerisier_japon': (198, 62, 232, 4)}
# (un jour à la hauteur des fleurs : la fourche du magnolia, une feuille à gauche, en parts de sa boîte)
TROUS = {'ornement_magnolia': [(0.506, 0.557)] + [(0.15 + i / 130, 0.17 + j / 165) for i in range(4) for j in range(5)]}
AGRANDIS = {'coffre_construction': 1.15}
JOURS = {'enseigne_bois', 'enseigne_email', 'enseigne_fer', 'plante_monstera', 'plante_bonsai'}   # (ajourés : on voit à travers)


def vert(h, s, v):
    return 70 <= h <= 175 and s > 0.12


def bois(h, s, v):
    return (h <= 48 or h >= 345) and s > 0.24


def bleu(h, s, v):
    return 195 <= h <= 250 and s > 0.3


def fer(h, s, v):
    return s < 0.35 and v < 0.62


# (les tissus : leurs deux tons les plus clairs sont pour les fils et les liserés, pas pour tout un coussin)
CLAIR = {'tissu_vert': 0.72}
# (le dessin : la rampe de sa matière, et ce qui en est)
REPEINTS = {
    'canape': ('tissu_vert', vert), 'lit_adulte': ('tissu_vert', vert), 'lit_double': ('tissu_vert', vert),
    'chaise': ('bois_miel', bois), 'table': ('bois_miel', bois), 'commode': ('chene', bois),
    'enseigne_bois': ('enseigne_bois', bois), 'boite_lettres_bois': ('enseigne_bois', bois),
    'enseigne_email': ('enseigne_email', bleu), 'boite_lettres_email': ('enseigne_email', bleu),
    'enseigne_fer': ('enseigne_fer', fer), 'boite_lettres_fer': ('enseigne_fer', fer),
}
with open(os.path.join(RACINE, 'data', 'meubles.json'), encoding='utf-8') as f:
    PALETTES = json.load(f)['PALETTES']


def lum(c):
    return c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11


def sur_la_rampe(im, palette, choix):
    """Les pixels de la matière (`choix`) ramenés sur la rampe `palette`, à leur clarté : du 1er au 99e centile de la
    matière, du premier au dernier ton ; entre deux tons, le mélange des deux."""
    tons = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in PALETTES[palette]], float)
    a = np.asarray(im).copy()
    masque = np.zeros(a.shape[:2], bool)
    for y, x in zip(*np.nonzero(a[..., 3])):
        h, s, v = colorsys.rgb_to_hsv(*(a[y, x, :3] / 255))
        masque[y, x] = choix(h * 360, s, v)
    if not masque.any():
        return im
    L = lum(a[..., :3].astype(float))
    bas, haut = np.percentile(L[masque], (1, 99))
    # (la place sur la rampe : par la clarté de ses tons, pour garder le modelé du dessin)
    lt = lum(tons)
    cible = lt[0] + np.clip((L[masque] - bas) / max(1, haut - bas), 0, 1) * (lt[-1] - lt[0]) * CLAIR.get(palette, 1)
    t = np.interp(cible, lt, np.arange(len(tons)))
    k = np.minimum(t.astype(int), len(tons) - 2)
    a[masque, :3] = np.round(tons[k] + (tons[k + 1] - tons[k]) * (t - k)[:, None])
    return Image.fromarray(a, 'RGBA')


def cases():
    """Chaque dessin des pages revenues : (nom, l'ancien dessin, l'image, la boîte du nouveau)."""
    for fichier, _titre, lot, cw, ch in P.pages_a_refaire():
        chemin = os.path.join(ICI, 'a_refaire', f'retour_{fichier}.jpg')
        if not os.path.exists(chemin):
            continue
        img = Image.open(chemin).convert('RGB')
        haut = 16 + 24
        lignes = (len(lot) + P.COLONNES - 1) // P.COLONNES
        k, ky = img.width / (P.COLONNES * cw + 1), img.height / (lignes * ch + 1 + haut)
        for i, (nom, ancien) in enumerate(lot):
            if nom in SANS or not os.path.exists(os.path.join(ASSETS, f'meuble_{nom}.png')):
                continue
            x, y = (i % P.COLONNES) * cw, haut + (i // P.COLONNES) * ch
            case = (round((x + 4) * k), round((y + 4) * ky), round((x + cw - 4) * k), round((y + ch - R.ETIQUETTE) * ky))
            yield nom, ancien, img, R.boite_du_dessin(img, *case)


def dessus_du_frigo(im):
    """Le réfrigérateur : son dessus, blanc sur le fond blanc de Gemini, est parti avec le fond ; il est repeint."""
    a = np.asarray(im).copy()
    L, sombre = a.shape[1], (104, 112, 126, 255)
    a[:14] = 0
    for y in range(4, 13):
        for x in range(1, L - 1):
            c = 250 - (y - 4) - (16 if x == L - 2 else 0) - (x + y) % 3
            a[y, x] = (c - 4, c - 1, min(255, c + 2), 255)
    a[13, 1:L - 1] = (178, 186, 198, 255)
    a[3, 1:L - 1] = sombre
    a[4:14, 0] = a[4:14, L - 1] = sombre
    return Image.fromarray(a, 'RGBA')


def drap(im, px=DRAP):
    a = np.asarray(im).copy()
    a[:round(px * K)] = 0
    return Image.fromarray(a, 'RGBA')


def paillasse_du_sol(img, boite):
    """La paillasse de départ (un bloc) et sa couverture, dans les cases de blocs_hd.png."""
    chemin = os.path.join(ASSETS, 'blocs_hd.png')
    planche = Image.open(chemin).convert('RGBA')
    fw, fh, n = 30, 45, 29                       # (les images de machines_hd.py : 0 à 28)
    im = R.reduit(img, boite, 26, 42, 'paillasse')
    im = im.crop((0, im.getbbox()[1], im.width, im.height))
    out = Image.new('RGBA', (fw * (n + 2), fh))
    out.paste(planche.crop((0, 0, fw * n, fh)), (0, 0))
    couverture = np.asarray(im).copy()
    couverture[:round(im.height * 0.36)] = 0
    for k, c in enumerate((im, Image.fromarray(couverture, 'RGBA'))):
        out.paste(c, ((n + k) * fw + (fw - im.width) // 2, fh - im.height))
    out.save(chemin, optimize=True)


def saule_de_l_ile(saule):
    """Le saule de l'île prend le dessin du saule d'ornement (64 × 80 px de jeu), et le même retourné : les originaux
    de scripts/carte/vegetation.py, à la définition du jeu et HD_K = 4 fois plus fins (l'image revenue de Gemini a deux
    pixels par pixel du jeu : chacun en fait 2 × 2)."""
    ici = os.path.join(RACINE, 'scripts', 'carte', 'originaux')
    jeu, fin = D.reduit(*saule, 64, 80), D.reduit(*saule, 128, 160)
    fin = fin.resize((256, 320), Image.NEAREST)
    pied = np.nonzero(np.asarray(jeu)[-3, :, 3])[0]
    x = int(round(pied.mean()))
    for k, sens in enumerate((False, True)):
        for im, d in ((jeu, 'vegetation'), (fin, 'vegetation_hd')):
            (im.transpose(Image.FLIP_LEFT_RIGHT) if sens else im).save(os.path.join(ici, d, f'saule_{k}.png'), optimize=True)
    chemin = os.path.join(ici, 'vegetation', 'pieds.json')
    with open(chemin, encoding='utf-8') as f:
        pieds = json.load(f)
    pieds['saule_0'], pieds['saule_1'] = [x, 77], [63 - x, 77]
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(pieds, f, ensure_ascii=False, indent=1)


def main():
    R.JOURS |= JOURS
    faits = []
    for nom, ancien, img, boite in cases():
        z = K * AGRANDIS.get(nom, 1)
        w, h = round(ancien.width * z), round(ancien.height * z)
        # (les arbres : détourés au pixel, detourage.py ; les fleurs du magnolia, en haut, sont blanches)
        arbre = D.arbre(img, boite, FLEURS.get(nom, 0), PALES.get(nom, ()), TROUS.get(nom, ())) if nom.startswith('ornement_') else None
        neuf = D.reduit(*arbre, w, h) if arbre else R.reduit(img, boite, w, h, nom)
        if nom == 'refrigerateur':
            neuf = dessus_du_frigo(neuf)
        if nom in REPEINTS:
            neuf = sur_la_rampe(neuf, *REPEINTS[nom])
        neuf.save(os.path.join(ASSETS, f'meublehd_{nom}.png'), optimize=True)
        if nom in LITS:
            drap(neuf).save(os.path.join(ASSETS, f'meublehd_{nom}_drap.png'), optimize=True)
        if nom == 'paillasse':
            paillasse_du_sol(img, boite)
        if nom == 'ornement_saule_pleureur':
            saule_de_l_ile(arbre)
        faits.append((nom, ancien, neuf))
    if '--apercu' in sys.argv:
        dest = sys.argv[sys.argv.index('--apercu') + 1]
        W, x, y, rang = 1500, 5, 5, 0
        toile = Image.new('RGBA', (W, 4000), (196, 170, 130, 255))
        for _nom, ancien, neuf in faits:
            for im, z in ((ancien, 3), (neuf, 2)):
                g = im.resize((im.width * z, im.height * z), Image.NEAREST)
                if x + g.width > W - 5:
                    x, y, rang = 5, y + rang + 8, 0
                toile.alpha_composite(g, (x, y))
                x, rang = x + g.width + 4, max(rang, g.height)
            x += 14
        toile.crop((0, 0, W, y + rang + 5)).save(dest)
    print(f'{len(faits)} dessins en définition fine : {" ".join(n for n, _, _ in faits)}')


if __name__ == '__main__':
    main()
