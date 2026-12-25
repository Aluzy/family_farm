#!/usr/bin/env python3
"""Les dessins refaits par Gemini qui bougent en jeu (retour_hd.py ANIMES), en définition fine (K = 1,5) et découpés
pour s'animer :

- la forge (enclume_foyer) : son feu, détouré dans le foyer ; éteinte, il n'en reste que des braises ; allumée, deux
  images où il danse (_braise_0, _braise_1) ;
- le four du boulanger : vide et froid ; allumé, le feu de la forge de Gemini, mis à la taille de sa bouche, en quatre
  images (_feu_0 à _feu_3), et ses briques qui en rougeoient ;
- le rouet et son métier (rouet_metier) : les rayons de la roue, détourés dans sa jante, tournent (_0 à _3) ;
- la fontaine de marbre : son eau, détourée (assets/fontaine_marbre_eau.png : quatre images côte à côte, posées
  par-dessus elle, config.js BLOCS_CARTE.fontaine.fins) ;
- le tapis arc-en-ciel, à plat : de face, de dos (en miroir), de profil (tourné d'un quart).

Le fond blanc de Gemini est rempli depuis le bord de l'image, et depuis les jours (`trous`) : rien d'autre ne part.

    python3 scripts/planches_gemini/animes_hd.py     puis : python3 scripts/carte/atlas.py
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import retour_hd as H            # noqa: E402
from detourage import detoure, reduit, sans_halo    # noqa: E402

M = 6             # (la marge gardée autour du dessin, en px de la planche)
IMAGES = 4
TROUS = {
    'enclume_foyer': [(x, y) for x in range(66, 77) for y in (102, 106, 110)] + [(68, 130)],
    'rouet_metier': [(x, 44) for x in range(17, 57)] + [(x, y) for x in range(62, 70) for y in (52, 58, 64, 70)]
    + [(x, y) for x in range(12, 105) for y in (112, 118, 124)],
    'fontaine_marbre': [(38, 40), (67, 40), (31, 68), (76, 68)],
}


def sources():
    """{nom : (le morceau de la planche revenue, la largeur et la hauteur en jeu de l'ancien dessin)}."""
    H.SANS -= H.ANIMES
    out = {}
    for nom, ancien, img, (x0, y0, x1, y1) in H.cases():
        if nom in H.ANIMES:
            out[nom] = (np.asarray(img.crop((x0 - M, y0 - M, x1 + M, y1 + M)).convert('RGB')).astype(float), ancien.size)
    return out


def ecrit(nom, rgb, masque, taille):
    net = sans_halo(rgb, masque)
    if nom.startswith('rouet_metier'):          # (les fils du métier, clairs et fins, restent)
        net[36:56, 15:58] = masque[36:56, 15:58]
    im = reduit(rgb, net, round(taille[0] * H.K), round(taille[1] * H.K))
    im.save(os.path.join(H.ASSETS, f'meublehd_{nom}.png'), optimize=True)
    return im


def arche(forme, boite, naissance):
    """Le masque d'une bouche en arche : `boite` (x0, y0, x1, y1), droite sous la rangée `naissance`."""
    im = Image.new('L', (forme[1], forme[0]), 0)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = boite
    d.ellipse((x0, y0, x1, 2 * naissance - y0), fill=255)
    d.rectangle((x0, naissance, x1, y1), fill=255)
    m = np.asarray(im) > 0
    m[y1 + 1:] = False
    return m


def danse(feu, k):
    """Le feu à l'image k : chaque colonne s'étire ou se tasse depuis le bas, les pointes ondulent."""
    h, w = feu.shape[:2]
    out = np.empty_like(feu)
    for x in range(w):
        phase = 2 * np.pi * (k / IMAGES + x * 0.31)
        s = 1 + 0.2 * np.sin(phase) + 0.09 * np.sin(2 * phase + x)
        for y in range(h):
            haut = (h - 1 - y) / s
            vx = x + 1.6 * np.sin(2 * np.pi * (k / IMAGES + y / 9)) * (h - 1 - y) / h
            out[y, x] = feu[int(np.clip(h - 1 - haut, 0, h - 1)), int(np.clip(round(vx), 0, w - 1))]
    return out


def forge(rgb, taille):
    """→ le feu détouré (pour le four du boulanger)."""
    nom, masque = 'enclume_foyer', detoure(rgb, TROUS['enclume_foyer'])
    b = (21, 96, 52, 116)
    bouche = arche(rgb.shape, b, 111)
    x0, y0, x1, y1 = b
    feu = rgb[y0:y1 + 1, x0:x1 + 1].copy()
    # (éteinte : la bouche noire, des braises au pied)
    froid = rgb.copy()
    for y, x in zip(*np.nonzero(bouche)):
        bas = (y - y0) / (y1 - y0)
        c = np.array((30, 22, 24)) * (1 + 0.5 * bas)
        if bas > 0.78 and (x * 5 + y * 3) % 7 < 4:
            c = np.array((120, 40, 26)) * (0.55 + 0.6 * ((x * 7 + y * 3) % 5) / 4)
        froid[y, x] = c
    ecrit(nom, froid, masque, taille)
    for k in range(2):
        a = rgb.copy()
        a[y0:y1 + 1, x0:x1 + 1][bouche[y0:y1 + 1, x0:x1 + 1]] = danse(feu, 1 + 2 * k)[bouche[y0:y1 + 1, x0:x1 + 1]]
        ecrit(f'{nom}_braise_{k}', a, masque, taille)
    return feu


def four(rgb, taille, feu):
    nom, masque = 'four_boulanger', detoure(rgb)
    ecrit(nom, rgb, masque, taille)
    x0, y0, x1, y1 = b = (29, 70, 53, 89)
    bouche = arche(rgb.shape, b, 82)
    f = np.asarray(Image.fromarray(feu.astype(np.uint8)).resize((x1 - x0 + 1, y1 - y0 + 1), Image.BICUBIC)).astype(float)
    # (les briques autour de la bouche prennent sa lueur, de moins en moins loin d'elle)
    yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
    loin = np.hypot((xx - (x0 + x1) / 2) / 1.05, yy - (y1 - 4))
    lueur = np.clip(1 - (loin - 10) / 16, 0, 1)[..., None] * (yy <= y1 + 7)[..., None]
    for k in range(IMAGES):
        a = rgb + lueur * (0.92 + 0.08 * (k % 2)) * (rgb / 255) * np.array((92, 44, 4))
        a[y0:y1 + 1, x0:x1 + 1][bouche[y0:y1 + 1, x0:x1 + 1]] = danse(f, k)[bouche[y0:y1 + 1, x0:x1 + 1]]
        ecrit(f'{nom}_feu_{k}', a.clip(0, 255), masque, taille)


def rouet(rgb, taille):
    nom = 'rouet_metier'
    cx, cy, r = 74.2, 30.8, 12.4
    yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
    disque = np.hypot(xx - cx, yy - cy) <= r
    base = Image.fromarray(rgb.astype(np.uint8))
    for k in range(IMAGES):
        # (huit rayons : un huitième de tour en quatre images)
        tourne = np.asarray(base.rotate(-45 * k / IMAGES, Image.BICUBIC, center=(cx, cy))).astype(float)
        a = np.where(disque[..., None], tourne, rgb)
        masque = detoure(a, TROUS[nom]) & ~(disque & (a.min(axis=2) >= 196))
        ecrit(f'{nom}_{k}', a, masque, taille)
        if k == 0:
            ecrit(nom, a, masque, taille)


def fontaine(rgb, taille):
    # (le bouillon du haut : son écume est blanche comme le fond)
    yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
    ecume = np.hypot((xx - 52.3) / 7, (yy - 13.5) / 7.6) <= 1
    im = ecrit('fontaine_marbre', rgb, detoure(rgb, TROUS['fontaine_marbre']) | ecume, taille)
    a = np.asarray(im).astype(float)
    h, w = a.shape[:2]
    # l'eau : ce qui tire vers le cyan ; un filet (sur l'image, debout) descend, un bassin fait des ronds
    eau = (a[..., 3] > 0) & (a[..., 2] - a[..., 0] > 17)
    eau[h - 14:] = False              # (la margelle)
    planche = np.zeros((h, w * IMAGES, 4), np.uint8)
    for y, x in zip(*np.nonzero(eau)):
        clair = a[y, x, :3].mean()
        filet = clair > 176
        for k in range(IMAGES):
            if filet:
                g = 0.17 * np.sin(2 * np.pi * (y / 5 - k / IMAGES) + x)
            else:
                rond = np.hypot((x - w / 2), (y - (h - 24 if y > h * 0.55 else h * 0.4)) * 1.7)
                g = 0.09 * np.sin(2 * np.pi * (rond / 5 - k / IMAGES)) + 0.05 * np.sin(2 * np.pi * k / IMAGES + x * 1.7 + y)
            c = a[y, x, :3] * (1 + min(0, g)) + (255 - a[y, x, :3]) * max(0, g) * 1.6
            planche[y, x + k * w] = (*np.round(c.clip(0, 255)), 255)
    Image.fromarray(planche, 'RGBA').save(os.path.join(H.ASSETS, 'fontaine_marbre_eau.png'), optimize=True)


def tapis(rgb, taille):
    im = ecrit('fee_tapis', rgb, detoure(rgb), taille)
    im.transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(H.ASSETS, 'meublehd_fee_tapis_dos.png'), optimize=True)
    im.rotate(90, expand=True).save(os.path.join(H.ASSETS, 'meublehd_fee_tapis_cote.png'), optimize=True)


def main():
    S = sources()
    feu = forge(*S['enclume_foyer'])
    four(*S['four_boulanger'], feu)
    rouet(*S['rouet_metier'])
    fontaine(*S['fontaine_marbre'])
    tapis(*S['fee_tapis'])
    print('la forge, le four du boulanger, le rouet, la fontaine de marbre et le tapis arc-en-ciel : en définition fine')


if __name__ == '__main__':
    main()
