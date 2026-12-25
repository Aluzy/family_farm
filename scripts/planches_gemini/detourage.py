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


# ---------- le fond magenta (#FF00FF) des planches de planches_dehors.py ----------
def magenta(rgb):
    """La part de magenta de chaque pixel (0 à 1) : ce que le rouge et le bleu ont de plus que le vert, sur leur
    clarté ; une ombre que Gemini a peinte sur le fond (un magenta plus sombre) en a autant que lui."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return np.clip(np.minimum(r, b) - g, 0, None) / np.maximum(np.maximum(r, b), 1)


def sans_magenta(rgb, rose=False, seuil=0.62, sombre=70, portee=2):
    """(le dessin sans le magenta mêlé à ses bords, son masque). Le fond : les pixels presque tout magenta, où qu'ils
    soient (les jours entre deux branches aussi), et ceux du bord à moitié mêlés de fond. `rose` : le dessin a du rose ou du
    mauve à lui (la bruyère, le chardon) : seuls ses pixels à `portee` du fond sont repris."""
    rgb = rgb.astype(float)
    m = magenta(rgb)
    fond = (m >= seuil) & (np.maximum(rgb[..., 0], rgb[..., 2]) >= sombre)
    pres = fond.copy()
    for _ in range(portee):
        pres = pres | np.roll(pres, 1, 0) | np.roll(pres, -1, 0) | np.roll(pres, 1, 1) | np.roll(pres, -1, 1)
    # (le mélange : c = (1 − t) × dessin + t × magenta ; le dessin n'a pas plus de rouge et de bleu que de vert, au plus près)
    t = np.clip((np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]) / 255, 0, 0.95)
    if rose:
        t = np.where(pres, t, 0)
    propre = np.clip((rgb - t[..., None] * np.array([255.0, 0.0, 255.0])) / (1 - t[..., None]), 0, 255)
    masque = ~fond & ~(pres & (t >= 0.5))
    return bords_a_la_teinte(propre, masque, 1 if rose else portee + 1), masque


def bords_a_la_teinte(rgb, masque, portee, rayon=6):
    """Les pixels du bord (à `portee` du vide), que le JPEG a teintés de rose, prennent la teinte des pixels du dessin
    les plus proches vers l'intérieur, à leur clarté à eux."""
    dedans = masque.copy()
    for _ in range(portee):
        dedans &= np.roll(dedans, 1, 0) & np.roll(dedans, -1, 0) & np.roll(dedans, 1, 1) & np.roll(dedans, -1, 1)
    clarte = lambda c: c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11   # noqa: E731
    out, h, w = rgb.copy(), *masque.shape
    vois = sorted(((dy, dx) for dy in range(-rayon, rayon + 1) for dx in range(-rayon, rayon + 1)), key=lambda v: v[0] ** 2 + v[1] ** 2)
    for y, x in zip(*np.nonzero(masque & ~dedans)):
        pres = []
        for dy, dx in vois:
            if 0 <= y + dy < h and 0 <= x + dx < w and dedans[y + dy, x + dx]:
                pres.append(rgb[y + dy, x + dx])
                if len(pres) == 4:
                    break
        if pres:
            c = np.mean(pres, axis=0)
            out[y, x] = np.clip(c * min(1.15, clarte(rgb[y, x]) / max(1, clarte(c))), 0, 255)
    return out


def taches_utiles(masque, part=0.01):
    """Le masque sans ses poussières (les taches de moins de `part` de la plus grande)."""
    T = list(taches(masque))
    grand = max(map(len, T))
    out = np.zeros_like(masque)
    for pts in T:
        if len(pts) >= max(3, grand * part):
            out[tuple(zip(*pts))] = True
    return out
