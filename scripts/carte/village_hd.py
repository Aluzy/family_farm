"""Les dessins du village refaits d'après trois planches générées (scripts/carte/planches/village_*.jpg) : le silo, les
rochers, les cailloux, les sols, les cultures.

Les planches ont été faites d'après celles que donnaient les fichiers du jeu (tout à la même échelle, 1 tuile = 64 px,
un fond uni) : chaque dessin y est repéré (les taches qui ne sont pas le fond, dans l'ordre de la planche), détouré,
puis ramené à la taille du dessin qu'il remplace dans le jeu.

- le silo : assets/silo_hd.png, en définition double (128 px de large : js/carte/ferme/silo.js HD.k = 2) ;
- les rochers (rocher_moussu, rocher) : assets/roches.png (la taille du jeu) et assets/roches_x2.png (la définition
  double, que js/carte/ferme/vegetation.js prend quand elle est chargée) ; les cailloux : assets/ramassables.png,
  l'image 0 ;
- les cultures : assets/crops.png (24 × 44 la case) et assets/crops_x2.png (la définition double : la ferme,
  modele.js et semis.js, et l'île, vegetation.js) ; chaque stade garde la place de l'ancien (son pied, son milieu,
  sa hauteur) ;
- les sols : les 16 tuiles pleines de l'herbe (ses trois teintes, assets/herbe_chemin.png), de la mousse, de la
  terre, des feuilles, de la lande (assets/sols_monde.png) et la terre labourée (assets/soil_dry.png,
  assets/soil_wet.png). Les grandes taches de lumière de la planche sont retirées (une tuile se pose à côté de
  n'importe quelle autre). Les autres tuiles de ces sols (les raccords entre teintes, les bords du chemin, les bords
  et les rives des sols, les bordures de la terre labourée) gardent leur dessin et prennent les couleurs neuves :
  chaque ancienne couleur prend celle qui a le même rang de clarté dans le sol neuf.

python3 scripts/carte/village_hd.py
"""
import json
import os
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
A = os.path.join(RACINE, 'assets')


def planche(nom):
    return np.array(Image.open(os.path.join(ICI, 'planches', nom)).convert('RGB')).astype(int)


def fond_de(a):
    return np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)


def composantes(m):
    """Les taches de `m` : (étiquettes, {numéro: (taille, x0, y0, x1, y1)})."""
    h, w = m.shape
    lab = np.zeros((h, w), int)
    n = 0
    info = {}
    for j, i in zip(*np.nonzero(m)):
        if lab[j, i]:
            continue
        n += 1
        q = deque([(j, i)])
        lab[j, i] = n
        k, x0, y0, x1, y1 = 0, i, j, i, j
        while q:
            jj, ii = q.popleft()
            k += 1
            x0, x1, y0, y1 = min(x0, ii), max(x1, ii), min(y0, jj), max(y1, jj)
            for a2, b2 in ((jj + 1, ii), (jj - 1, ii), (jj, ii + 1), (jj, ii - 1)):
                if 0 <= a2 < h and 0 <= b2 < w and m[a2, b2] and not lab[a2, b2]:
                    lab[a2, b2] = n
                    q.append((a2, b2))
        info[n] = (k, x0, y0, x1 + 1, y1 + 1)
    return lab, info


def blocs(a, seuil=30, dilate=5):
    """Les rectangles (x0, y0, x1, y1) des dessins de la planche (repérés à 1/4, un peu épaissis : les morceaux
    d'un même dessin se rejoignent), dans l'ordre de lecture."""
    m = np.sqrt(((a - fond_de(a)) ** 2).sum(2)) > seuil
    h, w = m.shape
    p = Image.fromarray((m * 255).astype(np.uint8)).resize((w // 4, h // 4), Image.BOX)
    p = np.array(p.point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(dilate))) > 0
    _, info = composantes(p)
    out = [(x0 * 4, y0 * 4, x1 * 4, y1 * 4) for (k, x0, y0, x1, y1) in info.values() if max(x1 - x0, y1 - y0) >= 6]
    return out


def par_rangees(bs, ecart=40):
    """Les rectangles en rangées (d'après leur bas), chaque rangée de gauche à droite."""
    rangs = []
    for b in sorted(bs, key=lambda b: b[3]):
        if rangs and b[3] - rangs[-1][0][3] < ecart:
            rangs[-1].append(b)
        else:
            rangs.append([b])
    return [sorted(r) for r in rangs]


def sans_legende(a, b, seuil=30, haut=80):
    """Le rectangle `b` sans la légende écrite sous le dessin (la dernière bande de lignes, de moins de `haut` px,
    après un blanc) ; sans légende, tel quel."""
    x0, y0, x1, y1 = b
    m = np.sqrt(((a[y0:y1, x0:x1] - fond_de(a)) ** 2).sum(2)) > seuil
    lignes = m.sum(1) > 0
    # (un blanc de moins de 4 lignes ne sépare rien : le jambage d'un « j »)
    lignes = np.array([lignes[max(0, j - 2):j + 3].any() for j in range(len(lignes))])
    bas = len(lignes) - 1
    while bas > 0 and not lignes[bas]:
        bas -= 1
    j = bas
    while j > 0 and lignes[j]:
        j -= 1
    if j == 0 or bas - j > haut:
        return b
    while j > 0 and not lignes[j]:
        j -= 1
    return (x0, y0, x1, y0 + j + 1)


def detoure(a, b, seuil=34, marge=6):
    """Le dessin du rectangle `b` détouré (RGBA, recadré) : le fond retiré depuis les bords jusqu'au contour, les
    trous du dessin (entre les feuilles) aussi, les petites taches du JPEG écartées."""
    x0, y0, x1, y1 = b
    x0, y0 = max(0, x0 - marge), max(0, y0 - marge)
    x1, y1 = min(a.shape[1], x1 + marge), min(a.shape[0], y1 + marge)
    c = a[y0:y1, x0:x1]
    dist = np.sqrt(((c - fond_de(a)) ** 2).sum(2))
    objet = dist > seuil
    lab, info = composantes(objet)
    grand = max(v[0] for v in info.values())
    garde = [k for k, v in info.items() if v[0] > max(25, grand * 0.004)]
    objet = np.isin(lab, garde)
    # (le liseré clair du JPEG autour du contour)
    dedans = np.array(Image.fromarray((objet * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 0
    objet &= ~(objet & ~dedans & (dist < 70))
    img = Image.fromarray(np.dstack([c, objet * 255]).astype(np.uint8), 'RGBA')
    return img.crop(img.getbbox())


def reduit(img, W, H, couleurs=40):
    """`img` ramenée à W × H : les pixels moyennés (le fond n'y entre pas), le bord net, une palette courte, le bruit
    du JPEG retiré (un pixel qui ne ressemble à aucun voisin prend leur couleur médiane)."""
    pre = np.array(img).astype(float)
    pre[:, :, :3] *= pre[:, :, 3:4] / 255
    p = np.array(Image.fromarray(pre.astype(np.uint8), 'RGBA').resize((W, H), Image.BOX)).astype(float)
    al = p[:, :, 3:4]
    p[:, :, :3] = np.clip(np.where(al > 0, p[:, :, :3] * 255 / np.maximum(al, 1), 0), 0, 255)
    p[:, :, 3] = np.where(al[:, :, 0] > 110, 255, 0)
    q = p.astype(np.uint8)
    op = q[:, :, 3] > 0
    if not op.any():
        return Image.fromarray(q, 'RGBA')
    q2 = q.copy()
    q2[~op, :3] = np.median(q[op, :3], axis=0).astype(np.uint8)
    rgb = np.array(Image.fromarray(q2[:, :, :3], 'RGB').quantize(couleurs, method=Image.Quantize.MEDIANCUT,
                                                                   dither=Image.Dither.NONE).convert('RGB')).astype(int)
    net = rgb.copy()
    for y, x in zip(*np.nonzero(op)):
        v = [rgb[j, i] for j in range(y - 1, y + 2) for i in range(x - 1, x + 2)
             if (j, i) != (y, x) and 0 <= j < H and 0 <= i < W and op[j, i]]
        if len(v) >= 3 and min(np.abs(rgb[y, x] - u).sum() for u in v) > 80:
            net[y, x] = np.median(np.array(v), axis=0)
    q[:, :, :3] = net
    return Image.fromarray(q, 'RGBA')


def ajuste(img, ancien, kx, couleurs=40, echelle=1.0):
    """`img` ramenée à la place du dessin `ancien` (RGBA) agrandi `kx` fois : la même hauteur (au plus la largeur du
    cadre), le pied et le milieu du bas au même endroit (`echelle` : plus petite d'autant). Rend une image de la taille
    du cadre agrandi."""
    W0, H0 = ancien.width * kx, ancien.height * kx
    bb = ancien.getbbox()
    bx0, by0, bx1, by1 = (v * kx for v in bb)
    h = by1 - by0
    k = h / img.height
    if img.width * k > W0:
        k = W0 / img.width
    k *= echelle
    w, h = max(1, round(img.width * k)), max(1, round(img.height * k))
    petit = reduit(img, w, h, couleurs)
    out = Image.new('RGBA', (W0, H0))
    cx = (bx0 + bx1) / 2
    x = int(round(min(max(0, cx - w / 2), W0 - w)))
    out.alpha_composite(petit, (x, by1 - h))
    return out


def x2(im):
    return im.resize((im.width * 2, im.height * 2), Image.NEAREST)


def demi(im, couleurs=40):
    """La définition double ramenée à la taille du jeu."""
    return reduit(im, im.width // 2, im.height // 2, couleurs)


# ---------- les objets : le silo, les rochers, les cailloux ----------

def objets():
    a = planche('village_objets.jpg')
    rangs = par_rangees([b for b in blocs(a) if b[3] - b[1] > 80], ecart=120)   # (sans les légendes, seules sur leur ligne)
    silo_b, moussus = rangs[0][0], rangs[0][1:]
    rochers, cailloux = rangs[1][:4], rangs[1][4]
    assert len(moussus) == 3 and len(rochers) == 4, rangs

    silo = Image.open(os.path.join(A, 'silo_hd.png')).convert('RGBA')
    neuf = ajuste(detoure(a, silo_b), silo, 2, couleurs=96)
    neuf.save(os.path.join(A, 'silo_hd.png'))

    roches = Image.open(os.path.join(A, 'roches.png')).convert('RGBA')
    table = json.load(open(os.path.join(A, 'roches.json')))
    grand = x2(roches)
    for nom, bs in (('rocher_moussu', moussus), ('rocher', rochers)):
        for (x, y, w, h, _, _), b in zip(table[nom], bs):
            ancien = roches.crop((x, y, x + w, y + h))
            neuf = ajuste(detoure(a, sans_legende(a, b)), ancien, 2, couleurs=40)
            grand.paste(Image.new('RGBA', (w * 2, h * 2)), (x * 2, y * 2))
            grand.alpha_composite(neuf, (x * 2, y * 2))
            roches.paste(Image.new('RGBA', (w, h)), (x, y))
            roches.alpha_composite(demi(neuf, 24), (x, y))
    grand.save(os.path.join(A, 'roches_x2.png'))
    roches.save(os.path.join(A, 'roches.png'))

    ram = Image.open(os.path.join(A, 'ramassables.png')).convert('RGBA')
    ancien = ram.crop((0, 0, 16, 16))
    ram.paste(Image.new('RGBA', (16, 16)), (0, 0))
    ram.alpha_composite(ajuste(detoure(a, cailloux), ancien, 1, couleurs=16), (0, 0))
    ram.save(os.path.join(A, 'ramassables.png'))


# ---------- les cultures ----------

def cale(im, L, H):
    """Le décalage (dx, dy) qui pose le milieu de la masse du bas du dessin (ses 6 rangées du bas : la butte, le
    bulbe) sur le centre de la tache d'arrosage (L / 2 ; H - 16 + 11,8 : scripts/carte/terre_arrosee.py CENTRE), le
    dessin entier dans sa case (un pixel libre tout autour) ; None s'il n'y tient pas (tests/engine/
    cultures-alignement.test.mjs)."""
    a = np.array(im)[:, :, 3] > 0
    ys, xs = np.nonzero(a)
    bas = ys.max()
    m = ys > bas - 6
    mx = (xs[m].min() + xs[m].max() + 1) / 2
    dx = int(np.floor(L / 2 - mx + 0.5))
    my = (ys[m].min() + ys[m].max() + 1) / 2
    dy = int(np.floor(H - 16 + 11.8 - my + 0.5))
    if xs.min() + dx > 0 and xs.max() + dx < L - 1 and ys.min() + dy > 0 and ys.max() + dy < H - 1:
        return dx, dy
    return None


def decale(im, dx, dy):
    out = Image.new('RGBA', im.size)
    out.alpha_composite(im, (dx, dy)) if dx >= 0 and dy >= 0 else out.paste(im, (dx, dy), im)
    return out


def cultures():
    a = planche('village_plantes.jpg')
    rangs = par_rangees(blocs(a))
    crops = Image.open(os.path.join(A, 'crops.png')).convert('RGBA')
    L, H = 24, 44
    stades = []   # (rangée, colonne) de chaque dessin non vide, dans l'ordre de la planche (deux cultures par ligne)
    for r in range(crops.height // H):
        stades += [(r, c) for c in range(crops.width // L) if crops.crop((c * L, r * H, c * L + L, r * H + H)).getbbox()]
    dessins = [b for rang in rangs for b in rang]
    assert len(dessins) == len(stades), (len(dessins), len(stades))
    grand = Image.new('RGBA', (crops.width * 2, crops.height * 2))
    petit = Image.new('RGBA', crops.size)
    for (r, c), b in zip(stades, dessins):
        ancien = crops.crop((c * L, r * H, c * L + L, r * H + H))
        dessin = detoure(a, sans_legende(a, b))
        echelle = 1.0
        while True:
            neuf = ajuste(dessin, ancien, 2, couleurs=32, echelle=echelle)
            un = demi(neuf, 20)
            d = cale(un, L, H)
            if d:
                break
            echelle *= 0.94
        dx, dy = d
        grand.alpha_composite(decale(neuf, 2 * dx, 2 * dy), (c * L * 2, r * H * 2))
        petit.alpha_composite(decale(un, dx, dy), (c * L, r * H))
    grand.save(os.path.join(A, 'crops_x2.png'))
    petit.save(os.path.join(A, 'crops.png'))


# ---------- les sols ----------

def lisse(bloc, rayon=5, force=0.85):
    """Les grandes taches de lumière du bloc retirées (la tuile se pose à côté de n'importe quelle autre) : le flou
    large du bloc (pris en boucle, comme posé en damier) remplacé par sa moyenne."""
    b = np.array(bloc.convert('RGB')).astype(float)
    h, w, _ = b.shape
    tour = np.tile(b, (3, 3, 1)).clip(0, 255).astype(np.uint8)
    flou = np.array(Image.fromarray(tour).filter(ImageFilter.GaussianBlur(rayon))).astype(float)[h:2 * h, w:2 * w]
    out = b - force * (flou - b.reshape(-1, 3).mean(0))
    # (le liseré que la planche garde aux bords des tuiles : chaque ligne et chaque colonne de bord prend la teinte
    # moyenne de ses voisines)
    for axe in (0, 1):
        moy = out.mean(axis=1 - axe)          # (une teinte par ligne, axe 0, ou par colonne, axe 1)
        for i in range(out.shape[axe]):
            if i % 16 in (0, 1, 14, 15):
                cible = (moy[(i - 3) % out.shape[axe]] + moy[(i + 3) % out.shape[axe]]) / 2
                if axe == 0:
                    out[i] += cible - moy[i]
                else:
                    out[:, i] += cible - moy[i]
    return out.clip(0, 255)


def tuiles_sol(a, b, couleurs=28):
    """Les 16 tuiles (16 × 16, RGBA) du bloc `b` de 4 × 4 tuiles de la planche des sols."""
    # (le carré au pixel près : les lignes et les colonnes du bloc qui ne sont presque que du sol)
    x0, y0, x1, y1 = b
    m = np.sqrt(((a[y0:y1, x0:x1] - fond_de(a)) ** 2).sum(2)) > 30
    lignes = np.nonzero(m.mean(1) > 0.9)[0]
    cols = np.nonzero(m[lignes[0]:lignes[-1] + 1].mean(0) > 0.9)[0]
    x0, y0 = x0 + cols[0], y0 + lignes[0]
    cote = min(cols[-1] - cols[0], lignes[-1] - lignes[0]) + 1
    c = Image.fromarray(a[y0:y0 + cote, x0:x0 + cote].astype(np.uint8)).resize((64, 64), Image.BOX)
    c = Image.fromarray(lisse(c).astype(np.uint8))
    c = c.quantize(couleurs, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA')
    return [c.crop(((k % 4) * 16, (k // 4) * 16, (k % 4) * 16 + 16, (k // 4) * 16 + 16)) for k in range(16)]


def couleurs_de(ims):
    """{couleur: nombre} des pixels opaques de `ims`."""
    n = {}
    for im in ims:
        a = np.array(im.convert('RGBA')).reshape(-1, 4)
        for p in a[a[:, 3] > 0]:
            t = tuple(int(v) for v in p[:3])
            n[t] = n.get(t, 0) + 1
    return n


def clarte(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def table_couleurs(anciennes, neuves):
    """Chaque couleur des anciennes tuiles pleines → la couleur qui a le même rang de clarté dans les neuves."""
    vieux = couleurs_de(anciennes)
    pix = np.concatenate([np.array(t.convert('RGBA')).reshape(-1, 4)[:, :3] for t in neuves]).astype(float)
    pix = pix[np.argsort([clarte(p) for p in pix])]
    total = sum(vieux.values())
    out, cumul = {}, 0
    for c in sorted(vieux, key=clarte):
        q = (cumul + vieux[c] / 2) / total
        cumul += vieux[c]
        i = int(q * (len(pix) - 1))
        lot = pix[max(0, i - 6):i + 7]
        out[c] = tuple(int(round(v)) for v in lot.mean(0))
    return out


def recolore(im, table, zone=None):
    """Les pixels de `im` (dans `zone` : x0, y0, x1, y1) dont la couleur est dans `table` prennent la neuve."""
    a = np.array(im.convert('RGBA'))
    x0, y0, x1, y1 = zone or (0, 0, im.width, im.height)
    s = a[y0:y1, x0:x1]
    for j in range(s.shape[0]):
        for i in range(s.shape[1]):
            if s[j, i, 3] > 0:
                t = table.get(tuple(int(v) for v in s[j, i, :3]))
                if t:
                    s[j, i, :3] = t
    return Image.fromarray(a, 'RGBA')


ORDRE_MONDE = ['sable', 'galets', 'eau_basse', 'vase', 'terre', 'lande', 'feuilles', 'aiguilles', 'mousse',
               'eboulis', 'roche', 'falaise', 'neige']


def sols():
    a = planche('village_sols.jpg')
    rangs = par_rangees([b for b in blocs(a) if b[2] - b[0] > 300], ecart=200)
    (h1, h2, h3, mousse), (terre, feuilles, lande, seche, mouillee) = rangs
    herbe = Image.open(os.path.join(A, 'herbe_chemin.png')).convert('RGBA')
    monde = Image.open(os.path.join(A, 'sols_monde.png')).convert('RGBA')

    def rangee(im, r):
        return [im.crop((k * 16, r * 16, k * 16 + 16, r * 16 + 16)) for k in range(16)]

    def pose(im, r, tuiles):
        for k, t in enumerate(tuiles):
            im.paste(t, (k * 16, r * 16))

    # l'herbe : ses trois teintes (rangées 0 à 2), puis le reste de la planche (le chemin, les raccords) recoloré
    tables = []
    for h, b in enumerate((h1, h2, h3)):
        neuves = tuiles_sol(a, b)
        tables.append(table_couleurs(rangee(herbe, h), neuves))
        pose(herbe, h, neuves)
    table = {}
    for t in reversed(tables):
        table.update(t)
    herbe = recolore(herbe, table, (0, 3 * 16, 256, 256))
    herbe.save(os.path.join(A, 'herbe_chemin.png'))

    # les sols du monde : la rangée pleine, puis ses bords et ses rives recolorés
    for nom, b in (('mousse', mousse), ('terre', terre), ('feuilles', feuilles), ('lande', lande)):
        r = ORDRE_MONDE.index(nom) * 6
        neuves = tuiles_sol(a, b)
        t = table_couleurs(rangee(monde, r), neuves)
        pose(monde, r, neuves)
        monde = recolore(monde, t, (0, (r + 1) * 16, 256, (r + 6) * 16))
    monde.save(os.path.join(A, 'sols_monde.png'))

    # la terre labourée : une tuile (elle se répète), sa bordure recolorée
    vieille = Image.open(os.path.join(A, 'soil_dry.png')).convert('RGBA')
    for fichier, b in (('soil_dry.png', seche), ('soil_wet.png', mouillee)):
        neuves = tuiles_sol(a, b, couleurs=20)
        if fichier == 'soil_dry.png':
            bords = Image.open(os.path.join(A, 'terre_bords.png')).convert('RGBA')
            recolore(bords, table_couleurs([vieille], neuves)).save(os.path.join(A, 'terre_bords.png'))
        neuves[5].save(os.path.join(A, fichier))


if __name__ == '__main__':
    objets()
    cultures()
    sols()
