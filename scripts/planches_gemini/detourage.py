"""Le détourage exact d'un dessin de Gemini : le fond (blanc, ou magenta sur les nouvelles planches) est rempli de
proche en proche depuis le bord de l'image et depuis les jours donnés ; tout le reste est le dessin, blancs compris.
Rien n'est retouché : ni pixel ajouté, ni pixel repeint."""
from collections import deque

import numpy as np
from PIL import Image

BLANC = 214       # (un pixel de fond : ses trois canaux au moins à ça ; le bord flou du JPEG en est)


def est_blanc(rgb, seuil=BLANC):
    return rgb.min(axis=2) >= seuil


def detoure(rgb, trous=(), fond=None):
    """Le masque du dessin (True) ; `trous` : des points (x, y) dans les jours à vider ; `fond` : le masque des
    pixels de la couleur du fond (par défaut, les blancs)."""
    libre = est_blanc(rgb) if fond is None else fond
    h, w = libre.shape
    dehors = np.zeros((h, w), bool)
    pile = deque([(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
                 + [(int(y), int(x)) for x, y in trous])
    while pile:
        y, x = pile.popleft()
        if not (0 <= y < h and 0 <= x < w) or dehors[y, x] or not libre[y, x]:
            continue
        dehors[y, x] = True
        pile.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    return ~dehors


def taches(masque):
    """Les taches d'un masque (4 voisins) : des listes de (y, x)."""
    vu = np.zeros_like(masque)
    h, w = masque.shape
    for y0, x0 in zip(*np.nonzero(masque)):
        if vu[y0, x0]:
            continue
        pts, pile = [], deque([(y0, x0)])
        vu[y0, x0] = True
        while pile:
            y, x = pile.popleft()
            pts.append((y, x))
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < h and 0 <= u < w and masque[v, u] and not vu[v, u]:
                    vu[v, u] = True
                    pile.append((v, u))
        yield pts


def sans_jours(rgb, masque, y0=0, seuil=BLANC, teinte=22, bleu=0, mini=1):
    """Le masque sans le fond blanc enfermé dans un feuillage (entre deux branches), sous la rangée y0 (`seuil`, `teinte`,
    `bleu` : ce qui passe pour du blanc : assez clair, assez gris, assez de bleu, contre le blanc rosé d'une fleur ; `mini` : une
    tache d'au moins tant de pixels)."""
    blanc = est_blanc(rgb, seuil) & (rgb.max(axis=2) - rgb.min(axis=2) <= teinte) & (rgb[..., 2] >= bleu)
    blanc[:y0] = False
    if mini > 1:
        for pts in taches(blanc):
            if len(pts) < mini:
                blanc[tuple(zip(*pts))] = False
    return masque & ~blanc


def arbre(img, boite, fleurs=0, pale=(), trous=(), marge=6):
    """Un arbre de Gemini, détouré au pixel : (son morceau de planche, son masque). `fleurs` : la part du haut où le
    blanc est celui des fleurs, pas du ciel ; `trous` : des points dans des jours à vider (des
    parts de la boîte) ; `pale` : (seuil, teinte, bleu), ce qui y passe pour du fond mêlé
    au feuillage (sans_jours)."""
    x0, y0, x1, y1 = boite
    rgb = np.asarray(img.crop((x0 - marge, y0 - marge, x1 + marge, y1 + marge)).convert('RGB')).astype(float)
    masque = sans_jours(rgb, detoure(rgb, [(marge + u * (x1 - x0), marge + v * (y1 - y0)) for u, v in trous]), round(rgb.shape[0] * fleurs), *pale)
    return rgb, sans_halo(rgb, masque)


def sans_halo(rgb, masque, passes=2, clair=140, ecart=30):
    """Le masque sans le halo du JPEG : au bord, un pixel mêlé de blanc (clair, et nettement plus clair que son voisin
    vers l'intérieur, le contour du dessin) est du fond."""
    lum = rgb.mean(axis=2)
    m = masque.copy()
    for _ in range(passes):
        retire = np.zeros_like(m)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            vide = ~np.roll(m, (-dy, -dx), (0, 1))
            dedans = np.roll(m, (dy, dx), (0, 1))
            retire |= m & vide & dedans & (lum >= clair) & (lum - np.roll(lum, (dy, dx), (0, 1)) >= ecart)
        m &= ~retire
    return m


def reduit(rgb, masque, w, h):
    """Le dessin réduit par moyenne pour tenir dans w × h, au bas de l'image, centré ; un pixel est opaque quand la
    moitié en est couverte."""
    ys, xs = np.nonzero(masque)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    lw = min(w, max(1, round(h * (x1 - x0) / (y1 - y0))))
    lh = min(h, max(1, round(lw * (y1 - y0) / (x1 - x0))))
    m = masque[y0:y1, x0:x1].astype(np.float32)
    canaux = [np.asarray(Image.fromarray(np.ascontiguousarray(c, dtype=np.float32), 'F').resize((lw, lh), Image.BOX))
              for c in (*(rgb[y0:y1, x0:x1, i] * m for i in range(3)), m)]
    al = canaux[3]
    vu = al >= 0.5
    a = np.zeros((lh, lw, 4), np.uint8)
    for i in range(3):
        a[vu, i] = np.round(canaux[i][vu] / al[vu]).clip(0, 255)
    a[vu, 3] = 255
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.paste(Image.fromarray(a, 'RGBA'), ((w - lw) // 2, h - lh))
    return out
