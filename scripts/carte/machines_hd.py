#!/usr/bin/env python3
"""Les machines, l'eau, l'énergie et la cuisine de la carte en définition double, tirées des planches générées.

Les planches : scripts/carte/planches/machines.jpg (5 × 5 cases, la même que celle des icônes de ces objets) et
cuisine.jpg (le four, la cuisinière, la boîte aux lettres, le convoyeur, l'entonnoir). Chaque dessin y est découpé (son
fond uni retiré jusqu'à son contour), puis ramené trois fois plus fin que la carte et affiché à un tiers (comme le
puits, puits_hd.png) : sur un écran de téléphone, il garde son détail.

  - assets/blocs_hd.png : 60 × 90 par image (3 × la case de blocs.png, et de la place autour) : le réservoir (sa jauge
    du vide au plein), chaque machine des chaînes (à l'arrêt, en marche), le panneau solaire, la batterie, la
    cuisinière (éteinte, puis son four qui rougeoie), l'entonnoir, le convoyeur (un segment, puis le bout ; sa bande
    à l'arrêt, puis décalée). BLOCS_CARTE.hd.images (js/carte/ferme/config.js) : pour chaque image de blocs.png, la
    sienne ici, imprimée à la fin.
  - assets/meublehd_<dessin>.png : le four (éteint, puis les 8 images de son feu) et la boîte aux lettres, dessinés
    comme des meubles (BLOCS_CARTE.hd.meubles ; chargés à part, hors des atlas des meubles).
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
# les planches : leur image, leurs cases (px), la marge de leur bordure (px), et ce qu'elles montrent, ligne par ligne
PLANCHES = {
    'machines': ('machines.jpg', [(24, 182), (213, 370), (401, 559), (590, 747), (778, 936)],
                 [(24, 182), (243, 400), (461, 619), (679, 837), (897, 1055)], 11,
                 ['pompe', 'citerne', 'puits_pierre', 'panneau_solaire', 'batterie', 'station_robot', 'reservoir',
                  'convoyeur_planche', 'pressoir', 'centrifugeuse', 'mixeur', 'chaudron', 'tonneau', 'ensacheuse',
                  'tonnelet', 'four_pierre', 'four_commun', 'enclume_foyer', 'scie_long', 'four_boulanger',
                  'cave_affinage', 'rouet_metier', 'charrette', 'lavoir', 'etal']),
    'cuisine': ('cuisine.jpg', [(51, 397), (463, 809), (874, 1221), (1287, 1633), (1699, 2045)], [(51, 397)], 20,
                ['four', 'cuisiniere', 'boite_aux_lettres', 'convoyeur', 'entonnoir']),
}
# les images de blocs.png (js/carte/ferme/config.js BLOCS_CARTE.frames ; cuisine.frames : la cuisinière qui cuit)
BLOCS = {'reservoir': 209, 'pressoir': 214, 'centrifugeuse': 216, 'mixeur': 218, 'chaudron': 220, 'tonneau': 222,
         'ensacheuse': 224, 'panneau': 7, 'batterie': 8, 'cuisiniere': 6, 'cuisiniere_feu': 249, 'entonnoir': 74,
         'convoyeur': 77, 'convoyeur_bout': 79}
CONTOUR = (30, 26, 36, 255)        # le pixel sombre autour, comme les autres blocs de la carte
JAUGE = ((30, 36, 44, 255), (70, 84, 96, 255), (96, 180, 236, 255), (190, 230, 255, 255))   # (bord, vide, eau, reflet)


def dessin(nom):
    """Le dessin de la case `nom` (dans la planche qui le montre), détouré, en pleine taille (RGBA, recadré) : le fond
    de la case retiré depuis ses bords jusqu'au contour du dessin, les petits morceaux détachés écartés."""
    fichier, cols, rows, marge, cases = next(p for p in PLANCHES.values() if nom in p[4])
    i = cases.index(nom)
    (x0, x1), (y0, y1) = cols[i % 5], rows[i // 5]
    a = np.array(Image.open(os.path.join(ICI, 'planches', fichier)).convert('RGB')).astype(int)
    a = a[y0 + marge:y1 - marge + 1, x0 + marge:x1 - marge + 1]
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
    if fichier == 'cuisine.jpg':
        # (l'ombre portée dans la case, bleutée, sous l'objet : écartée ; l'ombre au sol, c'est la carte qui la peint)
        r_, g_, b_ = a[:, :, 0], a[:, :, 1], a[:, :, 2]
        ombre = (b_ > r_ + 22) & (b_ > g_ + 8)
        ys = np.nonzero(objet.any(1))[0]
        ombre[:int(ys.min() + (ys.max() - ys.min()) * 0.8)] = False   # (seulement au pied : pas le métal bleuté)
        objet &= ~ombre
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


def chaud(im, part, graine=0):
    """Les tons de braise (rouges, orangés, jaunes) de l'image, ravivés (part > 1) ou éteints (part < 1), avec un peu de
    hasard par pixel (le feu qui danse)."""
    a = np.array(im).astype(float)
    r, g, b, al = a[:, :, 0], a[:, :, 1], a[:, :, 2], a[:, :, 3]
    feu = (al > 0) & (r > 120) & (r > g + 35) & (r > b + 60)
    h = np.random.default_rng(graine).random(r.shape)
    k = np.clip(part * (0.85 + 0.3 * h), 0.15, 1.6)
    for c in range(3):
        a[:, :, c] = np.where(feu, np.clip(a[:, :, c] * k, 0, 255), a[:, :, c])
    if part < 1:   # (éteint : les braises virent au gris brun)
        gris = a[:, :, :3].mean(2)
        for c, t in enumerate((0.75, 0.62, 0.55)):
            a[:, :, c] = np.where(feu, gris * t, a[:, :, c])
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def rougeoie(im, part, graine=0):
    """La vitre du four de la cuisinière qui rougeoie (la porte reste noire) : les tons sombres de la vitre (au milieu
    de la porte, rangées 69 à 83 % de la hauteur, colonnes 27 à 73 % de la largeur), mêlés d'orangé aux `part`, plus
    chaud vers le bas, avec un peu de hasard (le feu qui danse)."""
    a = np.array(im).astype(float)
    h, w = a.shape[:2]
    lum = a[:, :, :3].mean(2)
    y0, y1, x0, x1 = int(h * 0.69), int(h * 0.83), int(w * 0.27), int(w * 0.73)
    zone = np.zeros((h, w), bool)
    zone[y0:y1, x0:x1] = True
    vitre = zone & (a[:, :, 3] > 0) & (lum < 55)
    bas = np.clip((np.arange(h)[:, None] - y0) / max(1, y1 - y0), 0, 1)
    t = np.clip(part * (0.75 + 0.35 * bas) * (0.85 + 0.3 * np.random.default_rng(graine).random((h, w))), 0, 0.95)
    for c, v in enumerate((255, 140, 40)):
        a[:, :, c] = np.where(vitre, a[:, :, c] * (1 - t) + v * t, a[:, :, c])
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def case(im, FW, FH):
    c = Image.new('RGBA', (FW, FH))
    c.alpha_composite(im, ((FW - im.width) // 2, FH - im.height))
    return c


def blocs_hd():
    FW, FH = 60, 90
    # (la presse, allongée d'un tiers en hauteur)
    etire = {'pressoir': 1.3}
    # (l'ensacheuse et le réservoir, agrandis d'un tiers : ils débordent un peu de leur case, de chaque côté)
    grand = {'ensacheuse': 1.3, 'reservoir': 1.3}
    ordre = [('reservoir', 5), ('pressoir', 2), ('centrifugeuse', 2), ('mixeur', 2), ('chaudron', 2), ('tonneau', 2),
             ('ensacheuse', 2), ('panneau', 1), ('batterie', 1), ('entonnoir', 1)]
    source = {'panneau': 'panneau_solaire'}
    correspond, images = {}, []
    for nom, n in ordre:
        g = grand.get(nom, 1.0)
        im = contour(reduit(dessin(source.get(nom, nom)), round(44 * g), round(68 * g), etire=etire.get(nom, 1.0)))
        for k in range(n):
            correspond[BLOCS[nom] + k] = len(images)
            c = case(im, FW, FH)
            if nom == 'reservoir':
                # (sa jauge : un tube de niveau sur la cuve, du vide au plein)
                jauge(c, FW // 2 + 2, FH - im.height + int(im.height * 0.28), FH - int(im.height * 0.2) - 1, k / (n - 1))
            images.append(c)
    # la cuisinière : éteinte, puis les 4 images où elle cuit (le four qui rougeoie)
    cui = contour(reduit(dessin('cuisiniere'), 46, 68))
    correspond[BLOCS['cuisiniere']] = len(images)
    images.append(case(cui, FW, FH))
    for k, part in enumerate((0.6, 0.8, 0.65, 0.85)):
        correspond[BLOCS['cuisiniere_feu'] + k] = len(images)
        images.append(case(rougeoie(cui, part, k + 1), FW, FH))
    # le convoyeur : le milieu du dessin (sans ses bouts) pour un segment, sa moitié droite pour le bout de la ligne ;
    # sa bande à l'arrêt, puis décalée de quelques pixels (elle avance)
    conv = dessin('convoyeur')
    w, h = conv.size
    # (les segments se raccordent : un segment remplit toute la largeur de la case (48 px), sans contour sur les côtés
    # qui se touchent ; le bout, à la même échelle, prend la suite du dessin, son bord gauche contre la case, son
    # contour à droite)
    k = 48 / (w * 0.44)
    # (tassé en hauteur : 34 px fins, 11 px de carte, à peu près la hauteur de l'ancien convoyeur)
    tasse = 34 / (h * k)
    for nom, (x0, x1) in (('convoyeur', (0.28, 0.72)), ('convoyeur_bout', (0.72, 1.0))):
        part = conv.crop((int(w * x0), 0, int(w * x1), h))
        part = part.resize((part.width, round(part.height * tasse)), Image.BOX)
        W = 48 if nom == 'convoyeur' else round(part.width * k)
        im = contour(reduit(part, W, round(part.height * k) + 1))
        a = np.array(im)
        a[:, 0] = 0
        if nom == 'convoyeur':
            a[:, -1] = 0
        im = Image.fromarray(a, 'RGBA').crop((1, 0, im.width - (1 if nom == 'convoyeur' else 0), im.height))
        for t in range(2):
            a = np.array(im)
            if t:   # (la bande, en haut : décalée)
                haut = int(a.shape[0] * 0.45)
                a[:haut, 2:-2] = np.roll(a[:haut, 2:-2], 4, axis=1)
            correspond[BLOCS[nom] + t] = len(images)
            c = Image.new('RGBA', (FW, FH))
            c.alpha_composite(Image.fromarray(a, 'RGBA'), ((FW - 48) // 2, FH - im.height))
            images.append(c)
    planche = Image.new('RGBA', (FW * len(images), FH))
    for i, c in enumerate(images):
        planche.alpha_composite(c, (i * FW, 0))
    planche.save(os.path.join(ASSETS, 'blocs_hd.png'))
    return correspond


def meubles_hd():
    """Le four (deux cases : 96 × 120, éteint puis les 8 images de son feu) et la boîte aux lettres (48 × 84), comme
    leurs meubles (assets/meuble_<dessin>.png), trois fois plus fins : assets/meublehd_<dessin>.png."""
    four = contour(reduit(dessin('four'), 94, 118))
    chaud(four, 0.35).save(os.path.join(ASSETS, 'meublehd_four.png'))
    for k in range(8):
        chaud(four, 1.05 + 0.25 * np.sin(k * 0.8), 10 + k).save(os.path.join(ASSETS, f'meublehd_four_feu_{k}.png'))
    contour(reduit(dessin('boite_aux_lettres'), 46, 82)).save(os.path.join(ASSETS, 'meublehd_boite_aux_lettres.png'))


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
    correspond = blocs_hd()
    contour(reduit(dessin('pompe'), 51, 63)).save(os.path.join(ASSETS, 'pompe_hd.png'))
    citerne_hd()
    meubles_hd()
    print('blocs_hd.png, pompe_hd.png, citerne_hd.png, meublehd_four(_feu_0…7).png, meublehd_boite_aux_lettres.png')
    print('BLOCS_CARTE.hd.images :', '{ ' + ', '.join(f'{k}: {v}' for k, v in sorted(correspond.items())) + ' }')


if __name__ == '__main__':
    main()
