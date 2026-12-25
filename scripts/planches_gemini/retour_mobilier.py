#!/usr/bin/env python3
"""Le mobilier du dehors refait par Gemini (mobilier/retour.jpg ; son gabarit : planches_dehors.py), sur fond magenta.
Chaque dessin est détouré (detourage.py sans_magenta) et ramené par moyenne à K = 1,5 px d'image par px de jeu, comme
les meubles et les machines (BLOCS_CARTE.hd.echelle) ; ce que Gemini n'a pas dessiné est fait d'après lui, avec ses
pixels et ses tons :

- assets/blocs_hd.png, à la suite des machines (30 × 45 par image, depuis DEBUT) : les trois bancs (de face ; de dos et de
  profil d'après la face), le coffre, le nichoir, la mangeoire ;
- assets/reverbere_hd.png (24 × 60) : le réverbère éteint (sa vitre froide), puis allumé (deux images de sa flamme) ;
- assets/meublehd_coffre_commun_vide.png et _garni.png ;
- assets/bacs.png (48 × 36 par état, une rangée par forme, dans l'ordre de scripts/carte/bacs.py NOMS) : les bacs, leur ferrure dans les tons
  exacts de data/meubles.json PALETTES (bac_cerclage, bac_bandeau : la carte la repeint), ce qui y pousse ;
- assets/clotures.png (24 × 36) : la barrière dans ses 7 couleurs, ses 12 détails et ses 16 raccords (blocs.py
  BARRIERE_COULEURS, BARRIERE_VARIANTES) ;
- assets/portails.png (144 × 96) et l'icône du portail.

    python3 scripts/planches_gemini/retour_mobilier.py [--apercu <png>]
puis python3 scripts/carte/atlas.py et python3 scripts/icones/build.py."""
import json
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, ICI)
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
import detourage as D   # noqa: E402
import vues_hd as V     # noqa: E402
import bacs as B        # noqa: E402
from blocs import BARRIERE_COULEURS as BLOCS_COULEURS, BARRIERE_VARIANTES as VARIANTES   # noqa: E402

ASSETS = os.path.join(RACINE, 'assets')
with open(os.path.join(RACINE, 'data', 'meubles.json'), encoding='utf-8') as f:
    PALETTES = json.load(f)['PALETTES']
K = 1.5
DEBUT = 31              # (blocs_hd.png : les 29 images de machines_hd.py, les 2 de la paillasse, retour_hd.py)
ECH = K / 4.24          # (la planche : 4,24 px par px de jeu, revenue réduite)
# les dessins de la planche : leur boîte (x0, y0, x1, y1)
BOITES = {
    'reverbere': (80, 40, 125, 212), 'bac_rond': (275, 145, 340, 212), 'bac_carre': (475, 148, 550, 211),
    'bac_long': (645, 148, 790, 211), 'banc_jardin': (880, 125, 965, 211), 'banc_rondins': (60, 345, 145, 437),
    'banc_pierre': (265, 343, 350, 437), 'coffre': (475, 365, 550, 436), 'coffre_commun_vide': (680, 362, 755, 436),
    'coffre_commun_garni': (880, 350, 965, 436), 'nichoir': (60, 555, 145, 662), 'mangeoire': (268, 570, 348, 662),
}


def planche():
    im = np.asarray(Image.open(os.path.join(ICI, 'mobilier', 'retour.jpg')).convert('RGB'))
    return D.sans_magenta(im)


def dessin(rgb, masque, nom, k=ECH):
    x0, y0, x1, y1 = BOITES[nom]
    m = D.taches_utiles(masque[y0:y1, x0:x1], 0.02)
    ys, xs = np.nonzero(m)
    w, h = xs.max() + 1 - xs.min(), ys.max() + 1 - ys.min()
    return np.asarray(D.reduit(rgb[y0:y1, x0:x1], m, round(w * k), round(h * k))).copy()


def img(a):
    return Image.fromarray(np.asarray(a).astype(np.uint8), 'RGBA')


def clarte(c):
    return c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11


# ---------- les vues que Gemini n'a pas dessinées ----------
def dos(face, assise, jambes, garde, planches=None):
    """Un banc de dos, d'après sa face : son dossier (les rangées 0 à `assise`), devant, cache l'assise ; il descend de
    `garde` rangées (les siennes, répétées : `planches`), puis viennent les pieds (la face depuis `jambes`). Retourné :
    la lumière reste à gauche."""
    a = face[:, ::-1].copy()
    w = a.shape[1]
    haut = a[:assise]
    r0, r1 = planches or (assise - garde, assise)
    suite = a[r0:r1][:garde] * [0.88, 0.88, 0.9, 1]
    return np.concatenate([haut, suite, a[jambes:]], axis=0).reshape(-1, w, 4)


class Cote(V.Vue):
    """Un banc de profil, tourné vers la droite : son dossier à gauche, l'assise qui avance."""

    def bois_plein(self, r, x0, y0, x1, y1, t=0.55, fil=True):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                c = t + 0.05 * V.bruit(x // 6, y, self.g) + 0.03 * V.bruit(x, y, self.g + 2)
                c += 0.14 if y == y0 or x == x0 else -0.16 if y == y1 or x == x1 else 0
                if fil and (x * 3 + y * 7) % 23 == 0:
                    c -= 0.12
                self.px(x, y, V.ton(r, c))


def cote_jardin(face):
    bois, fer = V.rampe_de(face, (3, 14, 20, 20)), V.rampe_de(face, (0, 1, 4, 14))
    v = Cote(20, 31, 3)
    # (l'assise, vue d'en haut : ses lattes vont du fond vers nous, sous le dossier et l'accoudoir)
    for x in range(4, 18):
        for y in range(9, 22):
            v.px(x, y, V.ton(bois, 0.62 + 0.05 * V.bruit(x // 4, y // 5, 2) - (0.3 if x % 4 == 3 else 0) + (0.1 if x % 4 == 0 else 0) - 0.012 * (y - 9)))
    v.bois_plein(bois, 4, 21, 17, 22, 0.42)
    # (le dossier, par la tranche : une bande qui fuit vers le fond)
    for y in range(1, 20):
        for x in range(1, 5):
            v.px(x, y, V.ton(bois if y % 6 not in (4, 5) else fer, (0.6 if x < 3 else 0.34) + 0.05 * V.bruit(x, y, 5)))
    for y in range(3, 26):
        v.px(3, y, V.ton(fer, 0.62)); v.px(4, y, V.ton(fer, 0.35))
    # (l'accoudoir, son montant, les pieds en fonte)
    for x in range(4, 17):
        v.px(x, 16, V.ton(fer, 0.85)); v.px(x, 17, V.ton(fer, 0.4))
    for y in range(17, 24):
        v.px(16, y, V.ton(fer, 0.6)); v.px(17, y, V.ton(fer, 0.3))
    for k, x in enumerate((3, 15)):
        for y in range(23, 30):
            d = (y - 23) // 3 * (-1 if k == 0 else 1)
            v.px(x + d, y, V.ton(fer, 0.6)); v.px(x + d + 1, y, V.ton(fer, 0.28))
    for x in range(5, 16):
        v.px(x, 25, V.ton(fer, 0.45))
    v.contour(fer, 0.0)
    return v.a


def cote_rondins(face):
    """Le banc en rondins de profil : l'assise (deux demi-rondins qui fuient vers le fond, leur bout devant), le rondin du
    dossier, plus haut, sur son poteau ; deux rondins en pied."""
    bois = V.rampe_de(face, (1, 2, 23, 22))
    v = Cote(20, 32, 7)

    def rondin(x0, x1, ya, yb, r):
        """Un rondin couché, vu d'en haut (des rangées `ya` à `yb`), son bout rond devant."""
        cx, demi = (x0 + x1) / 2, (x1 - x0 + 1) / 2
        for y in range(ya, yb):
            for x in range(x0, x1 + 1):
                u = (x - cx) / demi
                fil = -0.14 if (x * 5 + y // 5 * 3) % 7 == 0 else 0
                v.px(x, y, V.ton(bois, 0.74 - 0.26 * max(0, u) - 0.1 * max(0, -u - 0.5) + fil + 0.05 * V.bruit(x, y // 4, 3)))
        for y in range(yb - r, yb + r + 1):
            for x in range(x0, x1 + 1):
                d = ((x - cx) / demi) ** 2 + ((y - yb) / (r + 0.4)) ** 2
                if d <= 1.12:
                    v.px(x, y, V.ton(bois, 0.1 if d > 0.82 else 0.9 if d < 0.1 else 0.6 if d < 0.36 else 0.82))
    for x0 in (5, 13):                                     # (les pieds : deux rondins debout, dans l'ombre de l'assise)
        for y in range(23, 31):
            for x in range(x0, x0 + 4):
                v.px(x, y, V.ton(bois, (0.5, 0.42, 0.34, 0.2)[x - x0] - (0.22 if y < 26 else 0) + 0.05 * V.bruit(x, y // 3, 4)))
    for x in range(5, 17):                                 # (l'ombre sous l'assise)
        v.px(x, 24, V.ton(bois, 0.04)); v.px(x, 23, V.ton(bois, 0.04))
    rondin(6, 11, 8, 21, 3)
    rondin(12, 17, 8, 21, 3)
    for y in range(12, 31):                                # (le poteau du dossier, qui descend au sol)
        for x in range(2, 5):
            v.px(x, y, V.ton(bois, (0.5, 0.4, 0.2)[x - 2] + 0.05 * V.bruit(x, y // 4, 6)))
    rondin(1, 5, 2, 12, 3)
    v.contour(bois, 0.0)
    return v.a


def cote_pierre(face):
    """Le banc de pierre de profil : la dalle de l'assise entre ses deux accoudoirs, celle du dossier, plus haute."""
    p = V.rampe_de(face, (1, 1, 24, 22))
    v = Cote(20, 32, 5)

    def bloc(x0, x1, dessus, face_, bas, clair=0.86, sombre=0.42):
        """Un bloc taillé : son dessus (de `dessus` à `face_`), sa face (jusqu'à `bas`), biseautés, un trait sombre au pied."""
        for y in range(dessus, bas + 1):
            for x in range(x0, x1 + 1):
                t = clair if y < face_ else sombre
                t += 0.06 * V.bruit(x // 3, y // 3, 4) + 0.03 * V.bruit(x, y, 9)
                t += 0.16 if y == face_ else 0
                t += 0.07 if x == x0 else -0.16 if x == x1 else 0
                v.px(x, y, V.ton(p, 0.04 if y == bas else t))
    for x0 in (3, 12):                                     # (les pieds, leur socle plus clair)
        bloc(x0, x0 + 5, 23, 25, 30, 0.24, 0.32)
        for x in range(x0, x0 + 6):
            v.px(x, 28, V.ton(p, 0.72)); v.px(x, 29, V.ton(p, 0.5))
    bloc(7, 17, 1, 3, 6, 0.95, 0.5)                        # (l'accoudoir du fond)
    bloc(7, 17, 6, 20, 24, 0.7, 0.4)                       # (l'assise)
    for x in range(7, 18):
        v.px(x, 6, V.ton(p, 0.12)); v.px(x, 7, V.ton(p, 0.36))
    for x, y in ((12, 9), (13, 10), (13, 11), (14, 12)):
        v.px(x, y, V.ton(p, 0.36))                         # (une fissure)
    bloc(7, 17, 14, 17, 23, 0.98, 0.52)                    # (l'accoudoir de devant : son dessus, son panneau en creux)
    for y in range(19, 22):
        for x in range(9, 16):
            v.px(x, y, V.ton(p, 0.2 if y == 19 or x == 9 else 0.36))
    bloc(1, 6, 0, 11, 25, 0.92, 0.46)                      # (le dossier)
    for y in range(11, 26):
        v.px(6, y, V.ton(p, 0.12))
    v.contour(p, 0.0)
    return v.a


def bancs(D_):
    """Chaque banc : (l'image de blocs.png, le dessin) de face, de dos, de profil."""
    j, r, p = (D_[n] for n in ('banc_jardin', 'banc_rondins', 'banc_pierre'))
    return [(228, j), (231, dos(j, 11, 20, 8, (1, 9))), (232, cote_jardin(j)),
            (233, r), (243, dos(r, 12, 20, 7, (0, 7))), (244, cote_rondins(r)),
            (239, p), (247, dos_pierre(p)), (248, cote_pierre(p))]


def dos_pierre(face):
    """Le banc de pierre de dos : une dalle unie (les tons de la face), ses joints, son dessus éclairé."""
    p = V.rampe_de(face, (1, 1, 24, 22))
    a = face[:, ::-1].copy()
    v = Cote(25, 28, 15)
    v.coller(a[19:, :], 0, 28 - (a.shape[0] - 19))
    for y in range(1, 22):
        for x in range(1, 24):
            if y < 4 and (x < 2 + (3 - y) or x > 22 - (3 - y)):
                continue
            t = 0.9 - 0.02 * y if y < 5 else 0.56 - 0.012 * (y - 5)
            joint = y == 13 or (y > 13 and x == 8) or (5 < y < 13 and x == 15)
            v.px(x, y, V.ton(p, t + 0.07 * V.bruit(x // 4, y // 4, 17) + 0.03 * V.bruit(x, y, 18) - (0.22 if joint else 0) + (0.1 if y in (5, 14) else 0) + (0.08 if x == 1 else -0.14 if x == 23 else 0)))
    v.contour(p, 0.0)
    return v.a


# ---------- le réverbère : éteint, allumé ----------
def reverberes(a):
    """La vitre (les pixels chauds et clairs de la lanterne) : froide, éteinte ; allumée, sa flamme plus vive, d'un côté
    puis de l'autre. 24 × 60 par image (la case de 16 × 40, K fois plus fine)."""
    h, w = a.shape[:2]
    c = a[..., :3].astype(float)
    vitre = (a[..., 3] > 0) & (clarte(c) > 112) & (c[..., 0] > c[..., 2] + 14)
    vitre[: round(h * 0.09)] = False
    vitre[round(h * 0.33):] = False
    ys, xs = np.nonzero(vitre)
    cy, cx = ys.mean() + 0.8, xs.mean()
    out = []
    for etat in (None, 0, 1):
        b = a.copy()
        for y, x in zip(ys, xs):
            t = np.clip((clarte(c[y, x]) - 105) / 130, 0, 1)
            if etat is None:
                n = np.array([52, 66, 84]) + t * np.array([92, 104, 104])
            else:
                d = ((x - cx - (0.7 if etat else -0.7)) / 2.6) ** 2 + ((y - cy + (0.6 if etat else 0)) / 4.2) ** 2
                feu = np.clip(1.15 - d, 0, 1)
                n = np.array([238, 150, 58]) + (0.45 * t + 0.55 * feu) * np.array([17, 98, 150])
            b[y, x, :3] = np.clip(n, 0, 255)
        toile = Image.new('RGBA', (24, 60))
        toile.alpha_composite(img(b), ((24 - w) // 2, 60 - h))
        out.append(toile)
    return out


# ---------- les bacs ----------
def rampe_exacte(nom):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in PALETTES[nom]], float)


def ferrure(a, nom):
    """Les pixels du fer (gris bleuté) dans la rampe exacte de la palette `nom`, que la carte repeint."""
    r, b = rampe_exacte(nom), a.copy()
    c = a[..., :3].astype(float)
    l = clarte(c)   # noqa: E741
    fer = (a[..., 3] > 0) & (c[..., 2] >= c[..., 0] - 4) & (l > 38)
    for y, x in zip(*np.nonzero(fer)):
        t = np.clip((l[y, x] - 45) / 120, 0, 1) * (len(r) - 1)
        k = min(int(t), len(r) - 2)
        b[y, x, :3] = np.round(r[k] + (r[k + 1] - r[k]) * (t - k))
    return b


FLEUR_VEG = {'coquelicot': ('coquelicot', 1), 'pavot': ('pavot_californie', 1), 'myosotis': ('myosotis', 0), 'lavande': ('lavande', 0), 'lupin': ('lupin', 0)}
# (la fleur en bac : sa hauteur en px d'image ; ses pieds par forme : x, y depuis le haut du bac)
FLEUR_H = {'coquelicot': 15, 'pavot': 15, 'myosotis': 9, 'lavande': 16, 'lupin': 17}
PIEDS = {'rond': [(6, 7), (12, 6), (9, 9)], 'carre': [(6, 8), (16, 8), (11, 9)],
         'long': [(6, 8), (13, 8), (20, 8), (27, 8), (34, 8), (40, 8), (10, 9), (24, 9), (37, 9)]}
VERT = [(34, 62, 34), (58, 104, 46), (92, 150, 62), (142, 196, 88)]


def fleur(nom):
    sorte, k = FLEUR_VEG[nom]
    a = np.asarray(Image.open(os.path.join(RACINE, 'scripts', 'carte', 'originaux', 'vegetation_hd', f'{sorte}_{k}.png')).convert('RGBA'))
    m = a[..., 3] > 127
    ys, xs = np.nonzero(m)
    ech = FLEUR_H[nom] / (ys.max() + 1 - ys.min())
    im = np.asarray(D.reduit(a[..., :3].astype(float), m, max(3, round((xs.max() + 1 - xs.min()) * ech)), FLEUR_H[nom])).copy()
    c = im[..., :3].astype(float)
    g = clarte(c)[..., None]
    im[..., :3] = np.clip(g + (c - g) * 1.25 + 14, 0, 255)      # (plus vives : elles se détachent de la terre)
    if nom == 'myosotis':                                        # (ses fleurs bleues, trop petites pour se voir de loin)
        for x, y in ((3, 2), (8, 1), (5, 4), (10, 3), (2, 6), (8, 6), (12, 5)):
            if x + 1 < im.shape[1]:
                im[y, x], im[y, x + 1] = (178, 222, 255, 255), (96, 160, 240, 255)
                im[y + 1, x], im[y + 1, x + 1] = (110, 174, 246, 255), (250, 222, 96, 255)
    return im


def pousse(im, x, y, etape, teinte, g):
    """Une jeune plante : des graines (0), deux ou trois feuilles (1), une tige et son bouton (2)."""
    px = im.load()

    def put(u, v, c):
        if 0 <= u < im.width and 0 <= v < im.height:
            px[u, v] = tuple(int(q) for q in c) + (255,)
    if etape == 0:
        for u, v in ((x, y), (x + 3, y - 1), (x - 2, y - 2)):
            put(u, v, (214, 178, 118)); put(u, v + 1, (92, 62, 40))
        return
    h = 3 if etape == 1 else 7
    for v in range(h):
        put(x, y - v, VERT[1 if v < 1 else 2])
    for s, v in ((-1, 1), (1, 2), (-1, 4), (1, 5)):
        if v < h:
            put(x + s, y - v, VERT[2]); put(x + 2 * s, y - v - 1, VERT[3] if s < 0 else VERT[1]); put(x + s, y - v + 1, VERT[0])
    if etape == 1:
        put(x, y - h, VERT[3])
        return
    put(x, y - h, teinte); put(x + 1, y - h, teinte * 0.7); put(x, y - h - 1, np.minimum(teinte * 1.2, 255)); put(x + 1, y - h + 1, VERT[0])


BOUTON = {'coquelicot': (214, 62, 48), 'pavot': (244, 140, 40), 'myosotis': (96, 160, 236), 'lavande': (150, 100, 212), 'lupin': (132, 78, 190)}


def bacs(D_):
    cw, ch = 48, 36
    out = Image.new('RGBA', (cw * len(B.ETATS), ch * len(B.FORMES)))      # (une rangée par forme)
    fleurs = {n: fleur(n) for n in FLEUR_VEG}
    for k, nom in enumerate(B.NOMS):
        _, forme, etat = nom.split('_', 2)
        a = ferrure(D_['bac_' + forme], 'bac_cerclage' if forme == 'rond' else 'bac_bandeau')
        larg = 48 if forme == 'long' else 24
        x0, y0 = (larg - a.shape[1]) // 2, ch - a.shape[0]
        im = Image.new('RGBA', (larg, ch))
        im.alpha_composite(img(a), (x0, y0))
        if etat != 'vide':
            sorte, _, e = etat.partition('_')
            etape = 0 if etat == 'semis' else int(e) if e else 3
            for j, (x, y) in enumerate(sorted(PIEDS[forme], key=lambda p: p[1])):
                if etape < 3:
                    pousse(im, x0 + x, y0 + y, etape, np.array(BOUTON.get(sorte, (0, 0, 0)), float), j)
                else:
                    f = fleurs[sorte][:, ::-1] if j % 2 else fleurs[sorte]
                    if y0 + y + 1 - f.shape[0] < 0:
                        f = f[f.shape[0] - (y0 + y + 1):]
                    q = Image.new('RGBA', im.size)
                    u = x0 + x - f.shape[1] // 2
                    q.paste(img(f), (min(max(u, 0), larg - f.shape[1]), y0 + y + 1 - f.shape[0]))
                    im.alpha_composite(q)
        out.paste(im, (k % len(B.ETATS) * cw, k // len(B.ETATS) * ch))
    return out


# ---------- les barrières ----------
# Les repères de l'enclos de la planche (px) : l'axe des poteaux de gauche, du deuxième, du troisième ; le pied de
# la rangée du bas ; celui du deuxième poteau de gauche (sa lisse vers nous le prolonge)
POT_X, POT2, POT3, PIED_BAS, PIED_COTE = 120.4, 188.4, 256.2, 980.6, 849.6
EX, EY = 24 / 67.85, 24 / 65.45


def morceau(rgb, masque, x0, y0, x1, y1, w, h):
    """La boîte (x0…x1, y0…y1), aux bords fractionnaires, ramenée à w × h par moyenne."""
    m = masque.astype(np.float32)
    can = [np.asarray(Image.fromarray(np.ascontiguousarray(c, dtype=np.float32), 'F').resize((w, h), Image.BOX, box=(x0, y0, x1, y1)))
           for c in (*(rgb[..., i].astype(np.float32) * m for i in range(3)), m)]
    vu = can[3] >= 0.5
    a = np.zeros((h, w, 4), np.uint8)
    for i in range(3):
        a[vu, i] = np.clip(np.round(can[i][vu] / can[3][vu]), 0, 255)
    a[vu, 3] = 255
    return a


def couches(rgb, masque):
    """Les morceaux d'une barrière, dans une image de 24 × 36 (le pied en bas) : le poteau, le poteau et sa lisse vers
    nous, les deux lisses de gauche et de droite, la lisse vers le fond."""
    demi, haut = 12 / EX, 36 / EY
    def cadre(cx, pied):   # noqa: E306
        return morceau(rgb, masque, cx - demi, pied - haut, cx + demi, pied, 24, 36)
    poteau = cadre(POT2, PIED_BAS)
    cote = cadre(POT_X, PIED_COTE)
    for a in (poteau, cote):
        a[:, :8] = 0
        a[:, 16:] = 0
        a[:13] = 0
    # (la lisse vers nous jusqu'au poteau suivant ; vers le fond : ses deux dernières rangées, au-dessus du poteau, et la
    # même, qui recouvre celle du poteau de derrière)
    bas = morceau(rgb, masque, POT_X - demi, PIED_COTE - 12 / EY, POT_X + demi, PIED_COTE + 2 / EY, 24, 14)
    bas[:, :8] = 0
    bas[:, 16:] = 0
    fond = np.zeros((36, 24, 4), np.uint8)
    fond[0:14] = bas
    # (les lisses de côté : l'entre-deux des poteaux 2 et 3 ; sa moitié gauche part vers la droite, sa droite vers la gauche)
    entre = morceau(rgb, masque, POT2, PIED_BAS - haut, POT3, PIED_BAS, 24, 36)
    for x in range(5):
        entre[:, x], entre[:, 23 - x] = entre[:, 5], entre[:, 18]
    est, ouest = np.zeros_like(entre), np.zeros_like(entre)
    est[:, 12:], ouest[:, :12] = entre[:, :12], entre[:, 12:]
    return {'poteau': poteau, 'cote': cote, 'fond': fond, 'e': est, 'w': ouest}


def poser(dst, src, masque=None):
    v = src[..., 3] > 0 if masque is None else masque & (src[..., 3] > 0)
    dst[v] = src[v]


def pinceau(a):
    def put(x, y, c):
        if 0 <= x < a.shape[1] and 0 <= y < a.shape[0]:
            a[y, x, :3], a[y, x, 3] = c, 255
    return put


HERBE = [(44, 92, 34), (62, 118, 42), (84, 146, 52), (114, 176, 68)]
LIERRE = [(30, 74, 34), (52, 112, 44), (82, 152, 62), (128, 190, 92)]


def touffe(put, x0, g):
    for k, x in enumerate(range(x0, x0 + 6)):
        h = 3 + (x * 7 + g * 5) % 5
        for v in range(h):
            put(x + (1 if v > 3 and k > 2 else -1 if v > 3 else 0), 35 - v, HERBE[min(3, (v + k % 2 + 1) * 3 // max(3, h - 1))])


def corolle(put, x, y, c, coeur):
    for u, v in ((0, -2), (0, 2), (-2, 0), (2, 0), (-1, -1), (1, -1), (-1, 1), (1, 1), (0, -1), (0, 1), (-1, 0), (1, 0)):
        k = 1.0 if u + v < 0 else 0.86 if u + v == 0 else 0.74
        put(x + u, y + v, tuple(int(q * k) for q in c))
    put(x, y, coeur); put(x + 1, y, tuple(int(q * 0.8) for q in coeur))


# les deux lisses : leurs rangées dans l'image
LISSES = ((17, 24), (25, 32))


def barriere(C, m, var):
    """La barrière de raccord m (1 une voisine au-dessus, 2 à droite, 4 au-dessous, 8 à gauche), au détail `var`."""
    n, e, s, w = m & 1, m & 2, m & 4, m & 8
    a = np.zeros((36, 24, 4), np.uint8)
    put = pinceau(a)
    cote = 'e' if e else 'w' if w else None
    if n:
        poser(a, C['fond'])
    for c, ok in (('w', w), ('e', e)):
        if not ok:
            continue
        L, ici = C[c], c == cote
        for i, (y0, y1) in enumerate(LISSES):
            if ici and var == 'manque' and i == 1:
                continue                             # (une planche tombée)
            p = L[y0:y1].astype(float)
            k = 1.0
            if ici:
                k = 0.7 if (var, i) in (('sombre', 0), ('rapiecee', 1)) else 1.28 if (var, i) in (('neuve', 1), ('rapiecee', 0)) else 1.0
            p[..., :3] = np.clip(p[..., :3] * k, 0, 255)
            for x in range(24):
                # (une planche cassée, qui pend vers le sol du côté du poteau qui ne la tient plus)
                pend = 0
                if ici and var == 'cassee' and i == 0:
                    pend = (x if c == 'w' else 23 - x) // 2
                for y in range(y1 - y0):
                    if p[y, x, 3] and y0 + y + pend < 36:
                        a[y0 + y + pend, x] = p[y, x]
            if ici and var == 'noeud' and i == 0:
                x = 20 if c == 'e' else 4
                for u, v, k in ((0, 0, 0.4), (1, 0, 0.5), (0, 1, 0.5), (1, 1, 0.62), (-1, 0, 0.75), (2, 1, 0.75), (0, -1, 0.75), (1, 2, 0.75)):
                    q = a[y0 + 3 + v, x + u]
                    if q[3]:
                        q[:3] = (q[:3] * k).astype(np.uint8)
            if ici and (var == 'neuve' and i == 1 or var == 'rapiecee'):
                x = 18 if c == 'e' else 5
                put(x, y0 + 3, (196, 204, 214)); put(x, y0 + 4, (54, 58, 70)); put(x + 1, y0 + 3, (112, 120, 134))
    poser(a, C['cote'] if s else C['poteau'])
    if var == 'fente':
        for y in range(20, 29):
            x = 12 + (y // 4) % 2
            q, r = a[y, x], a[y, x + 1]
            q[:3] = (q[:3] * 0.38).astype(np.uint8)
            r[:3] = np.minimum(r[:3] * 1.18, 255).astype(np.uint8)
    if var in ('touffe', 'fleurs'):
        touffe(put, 3, 1); touffe(put, 15, 2)
    if var == 'fleurs':
        for x, y, c, coeur in ((4, 28, (250, 248, 244), (244, 200, 66)), (19, 27, (240, 116, 150), (250, 216, 96))):
            for v in range(y + 2, 35):
                put(x, v, HERBE[1])
            corolle(put, x, y, c, coeur)
    if var == 'lierre':
        for k, (x, y) in enumerate(((9, 33), (10, 30), (12, 28), (14, 26), (13, 23), (11, 21), (9, 19), (10, 16), (13, 15), (15, 29), (8, 26), (16, 20), (14, 33))):
            for u, v, t in ((0, 0, 2), (1, 0, 1), (0, 1, 1), (1, 1, 0), (-1, 0, 3 if k % 2 else 2), (0, -1, 3)):
                put(x + u, y + v, LIERRE[t])
    return a


def repeint(a, tons):
    """La barrière dans une autre couleur : la clarté de chaque pixel sur la rampe de ses 5 tons (du plus sombre au plus
    clair) ; `tons` None : le bois de la planche."""
    if tons is None:
        return a
    b = a.copy()
    v = a[..., 3] > 0
    l = clarte(a[..., :3].astype(float))   # noqa: E741
    t = [0, 42, 66, 96, 128, 172, 230]
    r = [tuple(c * 0.42 for c in tons[0]), tons[0], tons[1], tons[2], tons[3], tons[4], tuple(min(255, c * 1.1) for c in tons[4])]
    for i in range(3):
        b[v, i] = np.clip(np.interp(l[v], t, [c[i] for c in r]), 0, 255)
    return b


def clotures(C):
    noms = list(BLOCS_COULEURS)
    out = Image.new('RGBA', (24 * 16, 36 * len(noms) * len(VARIANTES)))
    for i, coul in enumerate(noms):
        CC = {k: repeint(a, BLOCS_COULEURS[coul]) for k, a in C.items()}
        for j, var in enumerate(VARIANTES):
            for m in range(16):
                # (l'oiseau : un rouge-gorge vivant, js/carte/ferme/rougegorges.js ; l'image est celle sans détail)
                out.paste(img(barriere(CC, m, '' if var == 'oiseau' else var)), (24 * m, 36 * (i * len(VARIANTES) + j)))
    return out


# ---------- le portail ----------
def portails(C):
    """Les 4 images du portail, calé entre les poteaux de ses deux voisines (elles n'ont pas de lisse vers lui,
    js/carte/ferme/chantier.js masqueCloture) : fermé, ouvert (rabattu contre la barrière de gauche), et dans une
    barrière verticale, fermé (vu par la tranche), ouvert (rabattu contre celle du dessus)."""
    L, H = 144, 96
    cx, cy = 57, 60                                          # (la case du portail : son coin haut gauche)
    y0 = cy + 24 - 36                                        # (le haut d'une image de barrière)
    lisse = np.concatenate([C['e'][17:24, 17:24], C['w'][17:24, 0:7]], axis=1)[:, :14]
    bois = V.rampe_de(C['poteau'], (8, 13, 16, 36))
    fer = np.array([(30, 32, 44), (70, 76, 92), (128, 136, 152), (206, 212, 222)], float)

    def lame(a, x, y, w):
        """Une traverse : la lisse de la planche, répétée sur `w` px, affinée à 5 rangées."""
        for u in range(w):
            q = lisse[:, (u if (u // 14) % 2 == 0 else -1 - u) % 14]
            for v, r in enumerate((0, 1, 3, 4, 6)):
                if q[r, 3]:
                    a[y + v, x + u] = q[r]

    def montant(a, x, y, h):
        for v in range(h):
            for u, t in enumerate((0.05, 0.86, 0.6, 0.42, 0.05)):
                t = t if 0 < v < h - 1 else 0.05 if v == h - 1 or u in (0, 4) else 0.95
                a[y + v, x + u] = (*V.ton(bois, t + 0.05 * V.bruit(u, v // 4, 3)), 255)

    def vantail(a, x0):
        for yy in (17, 23, 29):
            lame(a, x0 + 2, y0 + yy, 38)
        n = 34
        for k in range(n + 1):                               # (l'écharpe, du bas du gond au haut du loquet)
            y = round(y0 + 30 - k * 12 / n)
            for v, t in enumerate((0.08, 0.92, 0.62, 0.4, 0.08)):
                a[y + v - 1, x0 + 4 + k] = (*V.ton(bois, t + 0.04 * V.bruit(k // 5, v, 5)), 255)
        montant(a, x0, y0 + 14, 21)
        montant(a, x0 + 37, y0 + 14, 21)

    def gond(a, x, y, sens=1):
        for u in range(5):
            for v in range(2):
                a[y + v, x + u * sens] = (*fer[2 if v == 0 else 1], 255)
        a[y, x] = (*fer[3], 255)
        a[y + 2, x:x + 5 * sens:sens, :] = (*fer[0], 255)

    def tranche(a, x, ya, yb):
        """Le vantail par la tranche : son dessus, qui fuit vers le fond."""
        for y in range(ya, yb):
            for u, t in enumerate((0.03, 0.9, 0.78, 0.58, 0.4, 0.03)):
                t = 0.03 if y == yb - 1 else t
                a[y, x + u] = (*V.ton(bois, t + 0.05 * V.bruit(u, y // 5, 9)), 255)

    out = []
    vide = lambda: np.zeros((H, L, 4), np.uint8)   # noqa: E731
    a = vide()                                                # (fermé)
    vantail(a, cx - 9)
    for yy in (18, 30):
        gond(a, cx - 9, y0 + yy)
    for u in range(4):
        a[y0 + 24, cx + 26 + u] = (*fer[2], 255)
        a[y0 + 25, cx + 26 + u] = (*fer[0], 255)
    a[y0 + 23, cx + 26] = (*fer[3], 255)
    out.append(a)
    a = vide()                                                # (ouvert, contre la barrière de gauche)
    vantail(a, cx - 51)
    for yy in (18, 30):
        gond(a, cx - 9, y0 + yy, -1)
    out.append(a)
    a = vide()                                                # (vertical, fermé)
    tranche(a, cx + 9, cy, cy + 26)
    for y in (cy + 3, cy + 19):
        gond(a, cx + 13, y, -1)
    out.append(a)
    a = vide()                                                # (vertical, ouvert, le long de la barrière du dessus)
    tranche(a, cx + 14, cy - 44, cy - 1)
    for y in (cy - 7, cy - 19):
        gond(a, cx + 13, y)
    out.append(a)
    return out


def main():
    rgb, masque = planche()
    D_ = {n: dessin(rgb, masque, n) for n in BOITES}
    # les blocs, à la suite des machines
    chemin = os.path.join(ASSETS, 'blocs_hd.png')
    avant = Image.open(chemin).convert('RGBA')
    fw, fh = 30, 45
    images = bancs(D_) + [(322, D_['coffre']), (9, D_['nichoir']), (10, D_['mangeoire'])]
    out = Image.new('RGBA', (fw * (DEBUT + len(images)), fh))
    out.paste(avant.crop((0, 0, fw * DEBUT, fh)), (0, 0))
    for k, (_, a) in enumerate(images):
        out.alpha_composite(img(a), ((DEBUT + k) * fw + (fw - a.shape[1]) // 2, fh - a.shape[0]))
    out.save(chemin, optimize=True)
    print('BLOCS_CARTE.hd.images :', ', '.join(f'{n}: {DEBUT + k}' for k, (n, _) in enumerate(images)))
    # le réverbère
    im = Image.new('RGBA', (72, 60))
    for k, r in enumerate(reverberes(D_['reverbere'])):
        im.paste(r, (24 * k, 0))
    im.save(os.path.join(ASSETS, 'reverbere_hd.png'), optimize=True)
    # le coffre commun
    for n in ('vide', 'garni'):
        a = D_['coffre_commun_' + n]
        t = Image.new('RGBA', (24, 42))
        t.alpha_composite(img(a), ((24 - a.shape[1]) // 2, 42 - a.shape[0]))
        t.save(os.path.join(ASSETS, f'meublehd_coffre_commun_{n}.png'), optimize=True)
    bacs(D_).save(os.path.join(ASSETS, 'bacs.png'), optimize=True)
    C = couches(rgb, masque)
    clotures(C).save(os.path.join(ASSETS, 'clotures.png'), optimize=True)
    P = portails(C)
    im = Image.new('RGBA', (144 * 4, 96))
    for k, a in enumerate(P):
        im.paste(img(a), (144 * k, 0))
    im.save(os.path.join(ASSETS, 'portails.png'), optimize=True)
    # (l'icône du portail : le vantail fermé, 48 × 48 ramené à 32)
    img(P[0]).crop((45, 47, 93, 95)).resize((32, 32), Image.BOX).save(os.path.join(ASSETS, 'icones', 'portail.png'))


if __name__ == '__main__':
    main()
