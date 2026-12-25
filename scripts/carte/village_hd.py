"""Les dessins du village refaits d'après trois planches générées (scripts/carte/planches/village_*.jpg) : le silo, les
rochers, les cailloux, les sols, les cultures.

Les planches ont été faites d'après celles que donnaient les fichiers du jeu (tout à la même échelle, 1 tuile = 64 px,
un fond uni) : chaque dessin y est repéré (les taches qui ne sont pas le fond, dans l'ordre de la planche), puis passé
par le studio (scripts/carte/studio_sprite.py, le pipeline image → sprite de worker/src/sprites.html : le détourage
Oklab, le médoïde qui garde les vrais pixels du dessin, le verrou des traits sombres, la frange du JPEG retirée) à la
place et à la taille du dessin qu'il remplace (ORIGINE : les fichiers d'avant).

- le silo : assets/silo_hd.png, K = 4 px d'image par px de jeu (256 px de large : js/carte/ferme/silo.js HD.k), d'après
  sa propre planche (scripts/carte/planches/village_silo.jpg : le silo en bois, son toit de bardeaux moussu) ;
- les rochers (rocher_moussu, rocher) : assets/roches.png (la taille du jeu) et assets/roches_hd.png (K fois plus
  fin, que js/carte/ferme/vegetation.js prend quand elle est chargée) ; les cailloux : assets/ramassables.png,
  l'image 0 ;
- les cultures : assets/crops.png (24 × 44 la case) et assets/crops_hd.png (K fois plus fin : la ferme, modele.js
  et semis.js, et l'île, vegetation.js) ; chaque stade à la place de l'ancien (sa hauteur), le milieu de sa masse du
  bas sur le centre de la tache d'arrosage ;
- les sols : les 16 tuiles pleines de l'herbe (ses trois teintes, assets/herbe_chemin.png), de la mousse, de la
  terre, des feuilles, de la lande (assets/sols_monde.png) et la terre labourée (assets/soil_dry.png,
  assets/soil_wet.png). Les grandes taches de lumière de la planche sont retirées (une tuile se pose à côté de
  n'importe quelle autre). Les autres tuiles de ces sols (les raccords entre teintes, les bords du chemin, les bords
  et les rives des sols, les bordures de la terre labourée) gardent leur dessin et prennent les couleurs neuves :
  chaque ancienne couleur prend celle qui a le même rang de clarté dans le sol neuf.

python3 scripts/carte/village_hd.py
"""
import io
import json
import os
import subprocess
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import studio_sprite as studio  # noqa: E402
from contour_rochers import adoucir  # noqa: E402

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
A = os.path.join(RACINE, 'assets')


# la définition des dessins du silo, des rochers et des cultures : K px d'image par px de jeu (js/carte/ferme/silo.js
# HD.k, vegetation.js et sol.js : la texture « _hd » en résolution K)
K = 4
# les fichiers du jeu d'avant ces dessins : la place et la taille de chaque dessin, les couleurs des sols à remplacer
# (le script se relance toujours d'après eux)
ORIGINE = '6db9e93f60125769ce8d2800da122d8e31f9daff'


def avant(fichier):
    """assets/<fichier> tel qu'il était avant ces dessins (git show ORIGINE)."""
    brut = subprocess.run(['git', 'show', f'{ORIGINE}:assets/{fichier}'], cwd=RACINE, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(brut)).convert('RGBA')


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


class Dessin:
    """Un dessin de la planche, détouré par le studio (scripts/carte/studio_sprite.py) : le fond retiré depuis les
    bords (Oklab), les petites taches du JPEG écartées ; `boite` : son rectangle dans `rgb`."""

    def __init__(self, a, b, marge=8, **reglages):
        x0, y0, x1, y1 = b
        x0, y0 = max(0, x0 - marge), max(0, y0 - marge)
        x1, y1 = min(a.shape[1], x1 + marge), min(a.shape[0], y1 + marge)
        self.rgb = a[y0:y1, x0:x1].astype(np.uint8)
        masque, self.lab, self.fond = studio.detoure(self.rgb, **reglages)
        etiq, info = composantes(masque)
        grand = max(v[0] for v in info.values())
        self.masque = np.isin(etiq, [k for k, v in info.items() if v[0] > max(25, grand * 0.004)])
        ys, xs = np.nonzero(self.masque)
        self.boite = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        self.l, self.h = self.boite[2] - self.boite[0], self.boite[3] - self.boite[1]

    def rendu(self, dw, dh):
        return Image.fromarray(studio.sprite(self.rgb, self.lab, self.masque, self.fond, self.boite, dw, dh), 'RGBA')


def pose(d, ancien, kx, echelle=1.0, dx=0, dy=0):
    """Le dessin `d` à la place du dessin `ancien` (RGBA, en px de jeu), `kx` px d'image par px de jeu : la même
    hauteur (au plus la largeur du cadre ; `echelle` : plus petit d'autant), le pied et le milieu du bas au même
    endroit, décalé de (dx, dy) px de jeu. Rend une image de la taille du cadre agrandi."""
    W0, H0 = ancien.width, ancien.height
    bx0, by0, bx1, by1 = ancien.getbbox()
    k = min((by1 - by0) / d.h, W0 / d.l) * echelle
    w, h = d.l * k, d.h * k
    x = min(max(0.0, (bx0 + bx1) / 2 - w / 2), W0 - w)
    dw, dh = max(1, round(w * kx)), max(1, round(h * kx))
    out = Image.new('RGBA', (W0 * kx, H0 * kx))
    out.alpha_composite(d.rendu(dw, dh), (int(round((x + dx) * kx)), int(round((by1 + dy) * kx)) - dh))
    return out


def gros(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


# ---------- les objets : le silo, les rochers, les cailloux ----------

def silo():
    """Le silo en bois (scripts/carte/planches/village_silo.jpg : un seul dessin sur un fond uni), à la place du silo
    d'avant (64 × 115 px de jeu), K fois plus fin."""
    a = planche('village_silo.jpg')
    b = max(blocs(a), key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
    d = Dessin(a, b)
    # (la mousse et le lierre ont le vert du fond : les trous qu'ils laissent dans le dessin, sans issue vers le bord,
    # sont rebouchés)
    etiq, info = composantes(~d.masque)
    h, w = d.masque.shape
    dehors = [k for k, (_, x0, y0, x1, y1) in info.items() if x0 == 0 or y0 == 0 or x1 == w or y1 == h]
    d.masque = ~np.isin(etiq, dehors)
    pose(d, avant('silo_hd.png'), K).save(os.path.join(A, 'silo_hd.png'))


def objets():
    a = planche('village_objets.jpg')
    rangs = par_rangees([b for b in blocs(a) if b[3] - b[1] > 80], ecart=120)   # (sans les légendes, seules sur leur ligne)
    silo_b, moussus = rangs[0][0], rangs[0][1:]
    rochers, cailloux = rangs[1][:4], rangs[1][4]
    assert len(moussus) == 3 and len(rochers) == 4, rangs

    # (le silo : son propre dessin, silo())
    silo()

    roches = avant('roches.png')
    table = json.load(open(os.path.join(A, 'roches.json')))
    grand = gros(roches, K)
    for nom, bs in (('rocher_moussu', moussus), ('rocher', rochers)):
        for (x, y, w, h, _, _), b in zip(table[nom], bs):
            ancien = roches.crop((x, y, x + w, y + h))
            d = Dessin(a, sans_legende(a, b))
            grand.paste(Image.new('RGBA', (w * K, h * K)), (x * K, y * K))
            grand.alpha_composite(adoucir(pose(d, ancien, K), 2 * K), (x * K, y * K))   # (sans trait noir : contour_rochers.py)
            roches.paste(Image.new('RGBA', (w, h)), (x, y))
            roches.alpha_composite(adoucir(pose(d, ancien, 1), 2), (x, y))
    # (les coquillages, les étoiles de mer, les gisements et les cristaux redessinés : scripts/carte/nature_hd.py)
    from nature_hd import ramassables_nature, roches_nature
    roches_nature(roches, grand)
    grand.save(os.path.join(A, 'roches_hd.png'))
    roches.save(os.path.join(A, 'roches.png'))

    ram = avant('ramassables.png')
    ancien = ram.crop((0, 0, 16, 16))
    ram.paste(Image.new('RGBA', (16, 16)), (0, 0))
    ram.alpha_composite(pose(Dessin(a, cailloux), ancien, 1), (0, 0))
    ramassables_nature(ram)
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
    out.paste(im, (dx, dy), im)
    return out


# les réglages du détourage d'un dessin, par (rangée, colonne) de crops.png :
RETOUCHES = {
    # l'ail des ours en fleurs : ses fleurs blanches ont la teinte du fond et un contour pointillé (les brèches
    # bouchées plus large, ses trous gardés, pas de second remplissage)
    (18, 3): {'breche': 3, 'trou_min': None, 'franc': False},
    # l'ail : son bulbe blanc a la teinte du fond
    (7, 3): {'trou_franc': False}, (7, 4): {'trou_franc': False},
    # le blé en herbe : les petits jours entre ses tiges
    (10, 2): {'breche': 0, 'trou_min': 3},
}


def cultures():
    a = planche('village_plantes.jpg')
    rangs = par_rangees(blocs(a))
    crops = avant('crops.png')
    L, H = 24, 44
    stades = []   # (rangée, colonne) de chaque dessin non vide, dans l'ordre de la planche (deux cultures par ligne)
    for r in range(crops.height // H):
        stades += [(r, c) for c in range(crops.width // L) if crops.crop((c * L, r * H, c * L + L, r * H + H)).getbbox()]
    dessins = [b for rang in rangs for b in rang]
    assert len(dessins) == len(stades), (len(dessins), len(stades))
    grand = Image.new('RGBA', (crops.width * K, crops.height * K))
    petit = Image.new('RGBA', crops.size)
    for (r, c), b in zip(stades, dessins):
        ancien = crops.crop((c * L, r * H, c * L + L, r * H + H))
        d = Dessin(a, sans_legende(a, b), **RETOUCHES.get((r, c), {}))
        echelle = 1.0
        while True:
            un = pose(d, ancien, 1, echelle)
            dxy = cale(un, L, H)
            if dxy:
                break
            echelle *= 0.94
        grand.alpha_composite(pose(d, ancien, K, echelle, *dxy), (c * L * K, r * H * K))
        petit.alpha_composite(decale(un, *dxy), (c * L, r * H))
    grand.save(os.path.join(A, 'crops_hd.png'))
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
    herbe = avant('herbe_chemin.png')
    monde = avant('sols_monde.png')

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
    vieille = avant('soil_dry.png')
    for fichier, b in (('soil_dry.png', seche), ('soil_wet.png', mouillee)):
        neuves = tuiles_sol(a, b, couleurs=20)
        if fichier == 'soil_dry.png':
            bords = avant('terre_bords.png')
            recolore(bords, table_couleurs([vieille], neuves)).save(os.path.join(A, 'terre_bords.png'))
        neuves[5].save(os.path.join(A, fichier))


if __name__ == '__main__':
    objets()
    cultures()
    sols()
