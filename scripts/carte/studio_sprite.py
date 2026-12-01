"""Le passage image → sprite du studio (worker/src/sprites.html, « pipeline haute fidélité » : buildHighFidelityImageGBuffer),
en Python, pour les scripts qui découpent des planches générées (scripts/carte/village_hd.py).

Les mêmes étapes et les mêmes réglages que le studio (state : tol 0,12, lineLock 0,75, defringe 1, échantillonneur
« medoid ») :

1. le détourage : le fond (les couleurs des coins) retiré depuis les bords par remplissage, à `tol` près en Oklab
   (en plus du studio : les trous fermés, le fond pris entre les feuilles) ;
2. l'échantillonnage : chaque pixel du sprite élit un vrai pixel de sa cellule dans l'image (le médoïde Oklab, qui
   garde la vivacité des couleurs ; jamais une moyenne RGB) ; une cellule à moins de 42 % de matière reste vide ;
3. le verrou des traits (« lineart lock ») : une cellule qui contient un trait nettement plus sombre que sa moyenne
   prend ce trait (le contour du dessin ne s'efface pas en réduisant) ;
4. la frange (« defringe ») : un pixel du bord qui ressemble au fond prend la couleur de ses voisins de l'intérieur,
   ou s'en va (le liseré clair du JPEG autour du dessin) ;
5. la poussière (« despeckle ») : un pixel seul, sans voisin, s'en va.
"""
from collections import deque

import numpy as np

TOL = 0.12          # le détourage (Oklab)
LINE_LOCK = 0.75    # le verrou des traits sombres
DEFRINGE = 1        # passes sur la frange
MATIERE = 0.42      # la part de matière d'une cellule pour qu'elle soit pleine


def oklab(rgb):
    """Les couleurs (…, 3) en 0..255 → Oklab (…, 3)."""
    c = np.asarray(rgb, float) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    r, g, b = lin[..., 0], lin[..., 1], lin[..., 2]
    l = np.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m = np.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s = np.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return np.stack([0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                     1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                     0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s], -1)


def couleurs_du_fond(rgb):
    """Les couleurs du fond : celles des quatre coins (à 2 px du bord), sans doublon (comme detectBackgroundFromSource)."""
    h, w, _ = rgb.shape
    vues = []
    for x, y in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)):
        lab = oklab(rgb[y, x])
        if not any(np.linalg.norm(lab - v) < 0.04 for v in vues):
            vues.append(lab)
    return np.array(vues[:3])


def detoure(rgb, fond=None, tol=TOL, trou_min=6, breche=1, franc=True, trou_franc=True):
    """Le masque de la matière de `rgb` (h, w, 3) : le fond retiré depuis les bords par remplissage (4 voisins), un
    pixel est du fond s'il est à `tol` près (Oklab) d'une couleur du fond ; les trous fermés de `trou_min` pixels et
    plus aussi, s'ils sont bordés du trait du dessin (borde_de_trait). Rend (masque, lab, fond)."""
    h, w, _ = rgb.shape
    lab = oklab(rgb)
    fond = couleurs_du_fond(rgb) if fond is None else fond
    dfond = np.min(np.linalg.norm(lab[:, :, None, :] - fond[None, None], axis=-1), axis=-1)
    proche = dfond <= tol
    # (en plus du studio : le remplissage ne passe pas par les brèches du contour de moins de 2 × `breche` pixels (le
    # JPEG l'abîme), puis il reprend `breche` pixels de fond contre le dessin : le blanc d'une fleur au bord reste ;
    # `trou_min` None : les trous fermés restent ; `franc` False : pas de second remplissage ; `trou_franc` False : un
    # trou de la teinte du fond n'est retiré que s'il est bordé du trait)
    barriere = ~proche
    for _ in range(breche):
        p = np.pad(barriere, 1)
        b = barriere.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                b |= p[1 + dy:h + 1 + dy, 1 + dx:w + 1 + dx]
        barriere = b
    passe = proche & ~barriere
    vu = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if passe[y, x] and not vu[y, x]:
                vu[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if passe[y, x] and not vu[y, x]:
                vu[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < h and 0 <= xx < w and not vu[yy, xx] and passe[yy, xx]:
                vu[yy, xx] = True
                q.append((yy, xx))
    for _ in range(breche):
        p = np.pad(vu, 1)
        autour = np.zeros_like(vu)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                autour |= p[1 + dy:h + 1 + dy, 1 + dx:w + 1 + dx]
        vu |= autour & proche
    # (puis, depuis ce fond, le fond franc (à tol × 0,6 près) sans barrière : les couloirs étroits entre les tiges)
    if franc:
        franc_ = dfond <= tol * 0.6
        q = deque(zip(*np.nonzero(vu)))
        while q:
            y, x = q.popleft()
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and not vu[yy, xx] and franc_[yy, xx]:
                    vu[yy, xx] = True
                    q.append((yy, xx))
        p = np.pad(vu, 1)
        autour = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        vu |= autour & proche
    # (les trous fermés : le fond pris entre les feuilles, que le remplissage depuis les bords n'atteint pas, s'en va
    # aussi, dès quelques pixels ; ses bords sont repris par la frange)
    trous = proche & ~vu
    vu2 = np.zeros((h, w), bool)
    for y0, x0 in zip(*np.nonzero(trous)):
        if vu2[y0, x0]:
            continue
        tache, q = [(y0, x0)], deque([(y0, x0)])
        vu2[y0, x0] = True
        while q:
            y, x = q.popleft()
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and trous[yy, xx] and not vu2[yy, xx]:
                    vu2[yy, xx] = True
                    q.append((yy, xx))
                    tache.append((yy, xx))
        ty, tx = np.array(tache).T
        # (ou s'il a franchement la teinte du fond, sans être plus clair que lui : entre les tiges du blé)
        franc_trou = trou_franc and np.median(dfond[ty, tx]) <= tol * 0.4 and np.median(lab[ty, tx, 0]) <= fond[:, 0].max() + 0.015
        if trou_min and len(tache) >= trou_min and (franc_trou or borde_de_trait(tache, lab, proche)):
            for y, x in tache:
                vu[y, x] = True
    return ~vu, lab, fond


def borde_de_trait(tache, lab, proche, ecart=3, sombre=0.45, part=0.5):
    """Le trou `tache` est-il du fond pris dans le dessin ? Oui si son tour (à `ecart` px) est surtout le trait sombre
    du dessin ; un reflet clair (sur une pierre, une fleur blanche) est entouré de matière claire et reste."""
    ys = np.array([p[0] for p in tache])
    xs = np.array([p[1] for p in tache])
    h, w = proche.shape
    y0, y1 = max(0, ys.min() - ecart), min(h, ys.max() + ecart + 1)
    x0, x1 = max(0, xs.min() - ecart), min(w, xs.max() + ecart + 1)
    t = np.zeros((y1 - y0, x1 - x0), bool)
    t[ys - y0, xs - x0] = True
    tour = t.copy()
    for _ in range(ecart):
        p = np.pad(tour, 1)
        tour = tour | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    tour &= ~t & ~proche[y0:y1, x0:x1]
    if not tour.any():
        return False
    return (lab[y0:y1, x0:x1, 0][tour] < sombre).mean() >= part


def echantillonne(rgb, lab, masque, boite, dw, dh, echantillons=5):
    """Le dessin de la boîte (x0, y0, x1, y1) de l'image ramené à dw × dh (le médoïde Oklab de chaque cellule, le
    verrou des traits). Rend (rgb (dh, dw, 3) uint8, matière (dh, dw) bool)."""
    x0, y0, x1, y1 = boite
    bw, bh = x1 - x0, y1 - y0

    def axe(n, b, o):
        # (pour chaque pixel du sprite, jusqu'à `echantillons` positions dans sa cellule, comme le pas du studio)
        a0 = o + np.arange(n) * b / n
        a1 = o + (np.arange(n) + 1) * b / n
        i0 = np.clip(np.floor(a0), o, o + b - 1).astype(int)
        i1 = np.clip(np.maximum(i0, np.ceil(a1) - 1), o, o + b - 1).astype(int)
        pas = np.maximum(1, (i1 - i0 + 1) // echantillons)
        k = np.arange(echantillons)
        pos = i0[:, None] + k[None, :] * pas[:, None]
        ok = pos <= i1[:, None]
        return np.minimum(pos, i1[:, None]), ok

    ys, oky = axe(dh, bh, y0)
    xs, okx = axe(dw, bw, x0)
    E = echantillons
    Y = ys[:, None, :, None].repeat(dw, 1).repeat(E, 3)
    X = xs[None, :, None, :].repeat(dh, 0).repeat(E, 2)
    vrai = oky[:, None, :, None] & okx[None, :, None, :]
    Y, X, vrai = Y.reshape(dh, dw, E * E), X.reshape(dh, dw, E * E), np.broadcast_to(vrai, (dh, dw, E, E)).reshape(dh, dw, E * E)
    m = masque[Y, X] & vrai
    tot = vrai.sum(-1)
    cnt = m.sum(-1)
    plein = (cnt > 0) & (cnt >= tot * MATIERE)
    L = lab[Y, X]                                    # (dh, dw, E², 3)
    moy = (L * m[..., None]).sum(2) / np.maximum(cnt, 1)[..., None]
    # le verrou des traits : le plus sombre de la cellule, s'il tranche sur sa moyenne (ou s'il est très sombre)
    Ls = np.where(m, L[..., 0], 99)
    k_sombre = Ls.argmin(-1)
    sombre = np.take_along_axis(Ls, k_sombre[..., None], -1)[..., 0]
    trait = (moy[..., 0] - sombre > 0.20 - LINE_LOCK * 0.12) | ((sombre < 0.27) & (moy[..., 0] < 0.48))
    # le médoïde : proche de la moyenne, en gardant la chroma
    d = np.linalg.norm(L - moy[:, :, None, :], axis=-1)
    chroma = np.hypot(L[..., 1], L[..., 2])
    score = np.where(m, -d * 1.15 + chroma * 0.42, -1e9)
    k_med = score.argmax(-1)
    k = np.where(trait, k_sombre, k_med)
    yy = np.take_along_axis(Y, k[..., None], -1)[..., 0]
    xx = np.take_along_axis(X, k[..., None], -1)[..., 0]
    out = rgb[yy, xx].astype(np.uint8)
    return out, plein


V4 = ((-1, 0), (1, 0), (0, -1), (0, 1))
V8 = V4 + ((-1, -1), (1, -1), (-1, 1), (1, 1))


def defrange(rgb, plein, fond, tol=TOL, passes=DEFRINGE):
    """La frange : un pixel du bord (qui touche le vide) proche du fond prend la moyenne de ses voisins de l'intérieur
    qui ne le sont pas (au moins deux), sinon il s'en va."""
    rgb, plein = rgb.copy(), plein.copy()
    h, w = plein.shape
    for _ in range(passes):
        lab = oklab(rgb)
        dfond = np.min(np.linalg.norm(lab[:, :, None, :] - fond[None, None], axis=-1), axis=-1)
        nouv, retire = rgb.copy(), np.zeros_like(plein)
        for y in range(h):
            for x in range(w):
                if not plein[y, x]:
                    continue
                if all(0 <= y + oy < h and 0 <= x + ox < w and plein[y + oy, x + ox] for ox, oy in V4):
                    continue
                if dfond[y, x] > tol * 1.65 + 0.06:
                    continue
                v = [rgb[y + oy, x + ox] for ox, oy in V8 if 0 <= y + oy < h and 0 <= x + ox < w and plein[y + oy, x + ox]
                     and dfond[y + oy, x + ox] > tol * 1.5 + 0.05]
                if len(v) >= 2:
                    nouv[y, x] = np.round(np.mean(v, 0))
                else:
                    retire[y, x] = True
        rgb, plein = nouv, plein & ~retire
    return rgb, plein


def sans_poussiere(plein):
    """Les pixels seuls (aucun voisin sur 4) retirés."""
    p = np.pad(plein, 1)
    voisins = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
    return plein & (voisins > 0)


def sprite(rgb, lab, masque, fond, boite, dw, dh):
    """Le dessin de la boîte ramené à dw × dh par le studio : RGBA (dh, dw, 4) uint8."""
    out, plein = echantillonne(rgb, lab, masque, boite, dw, dh)
    out, plein = defrange(out, plein, fond)
    plein = sans_poussiere(plein)
    return np.dstack([out, plein.astype(np.uint8) * 255])
