#!/usr/bin/env python3
"""Les machines, l'eau et l'énergie de la carte en définition double, tirées de la planche des machines.

La planche (scripts/carte/planches/machines.jpg, 5 × 5 cases) est la même que celle des icônes de ces objets.
Chaque dessin y est découpé (son fond uni retiré jusqu'à son contour), puis ramené trois fois plus fin que la carte
et affiché à un tiers (comme le puits, puits_hd.png) : sur un écran de téléphone, il garde son détail.

  - assets/blocs_hd.png : 60 × 90 par image (3 × la case de blocs.png, et de la place autour) ; chaque machine des chaînes (à l'arrêt, en
    marche), le panneau solaire, la batterie. Leur première image : BLOCS_CARTE.hd.frames (js/carte/ferme/config.js),
    imprimée à la fin. Le réservoir : sa jauge du vide au plein (5 images).
  - assets/pompe_hd.png : la pompe, posée contre le puits (WELL.pompeHd).
  - assets/citerne_hd.png : 84 × 174 par image, les 25 images de citerne.png (5 niveaux de capacité, plus haute à
    chaque niveau ; son tube de niveau, du vide au plein), dans le même ordre (TANK.hd).

    python3 scripts/carte/machines_hd.py
"""
import os
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ICI, '..', '..', 'assets')
PLANCHE = os.path.join(ICI, 'planches', 'machines.jpg')
# les cases de la planche (px) et ce qu'elles montrent, ligne par ligne
COLS = [(24, 182), (213, 370), (401, 559), (590, 747), (778, 936)]
ROWS = [(24, 182), (243, 400), (461, 619), (679, 837), (897, 1055)]
CASES = ['pompe', 'citerne', 'puits_pierre', 'panneau_solaire', 'batterie', 'station_robot', 'reservoir', 'convoyeur',
         'pressoir', 'centrifugeuse', 'mixeur', 'chaudron', 'tonneau', 'ensacheuse', 'tonnelet', 'four_pierre',
         'four_commun', 'enclume_foyer', 'scie_long', 'four_boulanger', 'cave_affinage', 'rouet_metier', 'charrette',
         'lavoir', 'etal']
CONTOUR = (30, 26, 36, 255)        # le pixel sombre autour, comme les autres blocs de la carte
JAUGE = ((30, 36, 44, 255), (70, 84, 96, 255), (96, 180, 236, 255), (190, 230, 255, 255))   # (bord, vide, eau, reflet)


def dessin(nom, marge=11):
    """Le dessin de la case `nom`, détouré, en pleine taille (RGBA, recadré) : le fond de la case retiré depuis ses
    bords jusqu'au contour du dessin, les petits morceaux détachés écartés."""
    i = CASES.index(nom)
    (x0, x1), (y0, y1) = COLS[i % 5], ROWS[i // 5]
    a = np.array(Image.open(PLANCHE).convert('RGB')).astype(int)[y0 + marge:y1 - marge + 1, x0 + marge:x1 - marge + 1]
    h, w, _ = a.shape
    fond = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
    dist = np.sqrt(((a - fond) ** 2).sum(2))
    vu = np.zeros((h, w), bool)
    q = deque((j, i) for j in range(h) for i in range(w) if (j in (0, h - 1) or i in (0, w - 1)) and dist[j, i] < 24)
    for p in q:
        vu[p] = True
    while q:
        j, i = q.popleft()
        for jj, ii in ((j + 1, i), (j - 1, i), (j, i + 1), (j, i - 1)):
            if 0 <= jj < h and 0 <= ii < w and not vu[jj, ii] and dist[jj, ii] < 24:
                vu[jj, ii] = True
                q.append((jj, ii))
    objet = ~vu
    # (la plus grande tache et celles qui comptent ; pas les traits fins du bord de la case)
    lab = np.zeros((h, w), int)
    tailles = {}
    for j in range(h):
        for i in range(w):
            if objet[j, i] and not lab[j, i]:
                n = len(tailles) + 1
                q = deque([(j, i)])
                lab[j, i] = n
                pts = []
                while q:
                    jj, ii = q.popleft()
                    pts.append((jj, ii))
                    for a2, b2 in ((jj + 1, ii), (jj - 1, ii), (jj, ii + 1), (jj, ii - 1)):
                        if 0 <= a2 < h and 0 <= b2 < w and objet[a2, b2] and not lab[a2, b2]:
                            lab[a2, b2] = n
                            q.append((a2, b2))
                js, is_ = zip(*pts)
                tailles[n] = (len(pts), max(js) - min(js) >= 5 and max(is_) - min(is_) >= 5)
    grand = max(t for t, _ in tailles.values())
    objet = np.isin(lab, [k for k, (t, epais) in tailles.items() if epais and t > max(30, grand * 0.02)])
    bord = objet & ~(np.array(Image.fromarray((objet * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 0)
    objet &= ~(bord & (dist < 36))
    im = Image.fromarray(np.dstack([a, objet * 255]).astype(np.uint8), 'RGBA')
    return im.crop(im.getbbox())


def reduit(im, w, h, couleurs=48, etire=1.0):
    """Ramené à w × h au plus (proportions gardées), puis allongé de `etire` en hauteur : les pixels moyennés, le bord
    net, une palette courte."""
    k = min(w / im.width, h / im.height)
    W, H = max(1, round(im.width * k)), max(1, round(im.height * k * etire))
    pre = np.array(im).astype(float)
    pre[:, :, :3] *= pre[:, :, 3:4] / 255
    p = np.array(Image.fromarray(pre.astype(np.uint8), 'RGBA').resize((W, H), Image.BOX)).astype(float)
    al = p[:, :, 3:4]
    p[:, :, :3] = np.clip(np.where(al > 0, p[:, :, :3] * 255 / np.maximum(al, 1), 0), 0, 255)
    p[:, :, 3] = np.where(al[:, :, 0] > 128, 255, 0)
    q = p.astype(np.uint8)
    op = q[:, :, 3] > 0
    q2 = q.copy()
    q2[~op, :3] = np.median(q[op, :3], axis=0).astype(np.uint8)
    q[:, :, :3] = np.array(Image.fromarray(q2[:, :, :3], 'RGB').quantize(couleurs, method=Image.Quantize.MEDIANCUT,
                                                                          dither=Image.Dither.NONE).convert('RGB'))
    return Image.fromarray(q, 'RGBA')


def contour(im):
    """Un pixel sombre autour du dessin."""
    a = np.array(im)
    op = a[:, :, 3] > 0
    out = Image.new('RGBA', (im.width + 2, im.height + 2))
    o = np.array(out)
    pad = np.zeros((im.height + 2, im.width + 2), bool)
    pad[1:-1, 1:-1] = op
    voisin = np.zeros_like(pad)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        voisin |= np.roll(np.roll(pad, dy, 0), dx, 1)
    o[voisin & ~pad] = CONTOUR
    o[1:-1, 1:-1][op] = a[op]
    return Image.fromarray(o, 'RGBA')


def jauge(c, x, y0, y1, part):
    """Un tube de niveau vertical (3 px de large) de y0 à y1, rempli d'eau aux `part` (0 … 1) depuis le bas."""
    d = ImageDraw.Draw(c)
    d.rectangle((x - 1, y0 - 1, x + 3, y1 + 1), fill=JAUGE[0])
    d.rectangle((x, y0, x + 2, y1), fill=JAUGE[1])
    n = round((y1 - y0) * part)
    if n:
        d.rectangle((x, y1 - n, x + 2, y1), fill=JAUGE[2])
        d.line((x, y1 - n, x + 2, y1 - n), fill=JAUGE[3])


def blocs_hd():
    FW, FH = 60, 90
    # (la presse, allongée d'un tiers en hauteur)
    etire = {'pressoir': 1.3}
    # (l'ensacheuse et le réservoir, agrandis d'un tiers : ils débordent un peu de leur case, de chaque côté)
    grand = {'ensacheuse': 1.3, 'reservoir': 1.3}
    ordre = [('reservoir', 5), ('pressoir', 2), ('centrifugeuse', 2), ('mixeur', 2), ('chaudron', 2), ('tonneau', 2),
             ('ensacheuse', 2), ('panneau', 1), ('batterie', 1)]
    source = {'panneau': 'panneau_solaire'}
    frames, images = {}, []
    for nom, n in ordre:
        frames[nom] = len(images)
        g = grand.get(nom, 1.0)
        im = contour(reduit(dessin(source.get(nom, nom)), round(44 * g), round(68 * g), etire=etire.get(nom, 1.0)))
        for k in range(n):
            c = Image.new('RGBA', (FW, FH))
            c.alpha_composite(im, ((FW - im.width) // 2, FH - im.height))
            if nom == 'reservoir':
                # (sa jauge : un tube de niveau sur la cuve, du vide au plein)
                jauge(c, FW // 2 + 2, FH - im.height + int(im.height * 0.28), FH - int(im.height * 0.2) - 1, k / (n - 1))
            images.append(c)
    planche = Image.new('RGBA', (FW * len(images), FH))
    for i, c in enumerate(images):
        planche.alpha_composite(c, (i * FW, 0))
    planche.save(os.path.join(ASSETS, 'blocs_hd.png'))
    return frames


def citerne_hd():
    """Les 25 images de citerne.png, trois fois plus fines : le niveau de capacité (5 images chacun, 30 px de haut
    puis 6 de plus par niveau, comme citerne.png) étire le milieu de la cuve ; le tube de niveau sur sa gauche."""
    FW, FH, n = 84, 174, 25
    base = contour(reduit(dessin('citerne'), 72, 90))
    w, h = base.size
    haut, mil, bas = base.crop((0, 0, w, int(h * 0.35))), base.crop((0, int(h * 0.35), w, int(h * 0.75))), base.crop((0, int(h * 0.75), w, h))
    planche = Image.new('RGBA', (FW * n, FH))
    for f in range(n):
        cap, part = f // 5, (f % 5) / 4
        H = (30 + cap * 6) * 3
        im = Image.new('RGBA', (w, H))
        im.alpha_composite(haut, (0, 0))
        im.alpha_composite(mil.resize((w, max(1, H - haut.height - bas.height)), Image.NEAREST), (0, haut.height))
        im.alpha_composite(bas, (0, H - bas.height))
        jauge(im, 8, int(H * 0.25), H - 16, part)
        planche.alpha_composite(im, (f * FW + (FW - w) // 2, FH - H))
    planche.save(os.path.join(ASSETS, 'citerne_hd.png'))


def main():
    frames = blocs_hd()
    contour(reduit(dessin('pompe'), 51, 63)).save(os.path.join(ASSETS, 'pompe_hd.png'))
    citerne_hd()
    print('blocs_hd.png, pompe_hd.png, citerne_hd.png ; BLOCS_CARTE.hd.frames :', frames)


if __name__ == '__main__':
    main()
