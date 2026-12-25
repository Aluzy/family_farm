#!/usr/bin/env python3
"""Le retour de Gemini du cocotier (cocotier/retour.jpg) : Gemini n'a pas suivi le gabarit (ses cases ne sont pas
celles de planches.py gabarit_cocotier) ; les boîtes de ses six dessins sont écrites ici, à la main (BOITES).

- le cocotier adulte : trois dessins de la végétation (data/monde.json VEGETATION.SORTES cocotier) : avec ses noix,
  le même retourné, puis cueilli (sans noix : elles sont effacées et le trou bouché par les pixels voisins) ;
  scripts/carte/originaux/vegetation/cocotier_<k>.png (à la définition du jeu, LARGE × HAUT) et leur version
  HD_K fois plus fine (originaux/vegetation_hd), le pied dans pieds.json ; le sable sous l'arbre est ôté (l'arbre
  pousse sur la plage, son sable est celui de la case) ;
- la noix tombée au sol : noix_coco_0.png (VEGETATION.SORTES noix_coco, une petite plante « basse ») ;
- les trois icônes (noix de coco, lait de coco, gâteau coco) : scripts/icones/reference/<objet>.png, peu de couleurs
  et un contour tiré de leur couleur (comme les poissons : retour_poissons.py), que hd32.py copie telles quelles.
Le jeune cocotier n'est pas repris (il n'a pas d'usage en jeu pour l'instant).

    python3 scripts/planches_gemini/retour_cocotier.py [--apercu]
puis python3 scripts/carte/vegetation.py, python3 scripts/icones/hd32.py et python3 scripts/icones/build.py.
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
import retour_poissons as RP   # noqa: E402

RETOUR = os.path.join(ICI, 'cocotier', 'retour.jpg')
# (les boîtes des dessins dans le retour, mesurées à la main : x0, y0, x1, y1)
BOITES = {
    'adulte': (69, 105, 351, 479),
    'tombee': (884, 390, 1002, 473),
    'noix_coco': (129, 639, 291, 784),
    'lait_coco': (521, 634, 645, 785),
    'gateau_coco': (863, 644, 1022, 775),
}
BLANC = 232
LARGE, HAUT = 56, 74          # (le cocotier en jeu : un peu plus grand qu'un feuillu de 48 × 64)
HD_K = 4                      # (la version fine : scripts/carte/vegetation.py HD_K)
NOIX = (14, 11)               # (la noix tombée : dans sa case de 16)
ORIG = os.path.join(RACINE, 'scripts', 'carte', 'originaux')


def masque_du_dessin(a):
    """Les pixels du dessin (pas le fond blanc)."""
    return (a.min(axis=2) < BLANC) | ((a.max(axis=2) - a.min(axis=2)) > 18)


def sable(a):
    """Les pixels du sable peint sous le dessin : beige clair, peu saturé (pas le tronc, plus foncé et plus gris)."""
    out = np.zeros(a.shape[:2], bool)
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            r, g, b = a[y, x] / 255
            h, s, v = colorsys.rgb_to_hsv(r, g, b)
            out[y, x] = 0.06 <= h <= 0.17 and 0.12 <= s <= 0.5 and v >= 0.78
    return out


def reduire(a, m, w, h):
    """Le dessin (a, ses pixels m) réduit à w × h par moyenne de ses pixels ; un pixel couvert à moins de moitié est
    vide."""
    H, W = m.shape
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            xa, xb = int(i * W / w), max(int(i * W / w) + 1, int((i + 1) * W / w))
            ya, yb = int(j * H / h), max(int(j * H / h) + 1, int((j + 1) * H / h))
            mm = m[ya:yb, xa:xb]
            if mm.mean() < 0.5:
                continue
            out[j, i] = (*np.round(a[ya:yb, xa:xb][mm].mean(axis=0)).astype(np.uint8), 255)
    return out


def pale(a):
    """Les pixels pâles : presque blancs, peu saturés (le liseré clair que Gemini laisse autour du dessin)."""
    mx, mn = a.max(axis=2), a.min(axis=2)
    return (mx >= 200) & ((mx - mn) < 0.3 * mx)


def depuis_le_bord(libre):
    """Les pixels de `libre` qu'on atteint du bord de l'image sans en sortir (4 voisins)."""
    from collections import deque
    h, w = libre.shape
    vu = np.zeros_like(libre)
    pile = deque()
    for y in range(h):
        for x in (0, w - 1):
            if libre[y, x] and not vu[y, x]:
                vu[y, x] = True
                pile.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if libre[y, x] and not vu[y, x]:
                vu[y, x] = True
                pile.append((y, x))
    while pile:
        y, x = pile.popleft()
        for vy, vx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= vy < h and 0 <= vx < w and libre[vy, vx] and not vu[vy, vx]:
                vu[vy, vx] = True
                pile.append((vy, vx))
    return vu


def lire_arbre(img, boite, sans_sable=True):
    """Le dessin de la boîte, sans le fond, sans le liseré pâle qui le borde (ce qui est pâle et touche le fond), sans
    le sable peint au pied ni ce qui ne tient pas à l'arbre (les touffes d'herbe du sable), recadré sur ses pixels."""
    a = np.asarray(img.convert('RGB')).astype(float)[boite[1]:boite[3], boite[0]:boite[2]]
    m = masque_du_dessin(a)
    if sans_sable:
        # (le sable du bas seulement : le bas de l'image)
        s = sable(a)
        s[: int(a.shape[0] * 0.72)] = False
        m &= ~s
    m &= ~depuis_le_bord(~m | pale(a))
    m = RP.decor.plus_grande(m)
    ys, xs = np.nonzero(m)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def noix_du_cocotier(a, rayon=1):
    """Les noix du cocotier (a : RGBA) : brun-roux, foncé, saturé, dans le haut de l'arbre (le tronc, plus bas et plus
    gris, n'en est pas)."""
    rgb = a[..., :3].astype(float) / 255
    out = np.zeros(a.shape[:2], bool)
    for y in range(int(a.shape[0] * 0.55)):
        for x in range(a.shape[1]):
            if a[y, x, 3] == 0:
                continue
            h, s, v = colorsys.rgb_to_hsv(*rgb[y, x])
            out[y, x] = (h <= 0.1 or h >= 0.97) and s >= 0.45 and v <= 0.75
    # (leur contour sombre avec elles : `rayon` pixels autour, s'ils ne sont pas verts)
    grand = out.copy()
    for y, x in zip(*np.nonzero(out)):
        for dy in range(-rayon, rayon + 1):
            for dx in range(-rayon, rayon + 1):
                vy, vx = y + dy, x + dx
                if 0 <= vy < a.shape[0] and 0 <= vx < a.shape[1] and a[vy, vx, 3]:
                    h, s, v = colorsys.rgb_to_hsv(*rgb[vy, vx])
                    if not (0.17 < h < 0.5 and s > 0.25):
                        grand[vy, vx] = True
    return grand


def boucher(a, trou):
    """Bouche le trou (les noix effacées) : un pixel du trou qui touche le vide devient vide s'il touche plus de vide
    que de feuilles ; les autres prennent la moyenne de leurs voisins pleins, de l'extérieur vers l'intérieur."""
    a = a.copy()
    trou = trou.copy()
    h, w = trou.shape
    # (le bas du trou, sous la couronne : le tronc y monte, il se bouche de ses voisins, quels qu'ils soient)
    ys = np.nonzero(trou)[0]
    bas_du_trou = ys.min() + 0.6 * (ys.max() - ys.min()) if len(ys) else h
    trou_vert = True
    while trou.any():
        fait = []
        for y, x in zip(*np.nonzero(trou)):
            pleins, vides = [], 0
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    vy, vx = y + dy, x + dx
                    if (dy or dx) and 0 <= vy < h and 0 <= vx < w and not trou[vy, vx]:
                        if a[vy, vx, 3]:
                            pleins.append(a[vy, vx, :3].astype(float))
                        else:
                            vides += 1
            if not pleins and not vides:
                continue
            # (les feuilles d'abord : un voisin vert ; le tronc ne bouche pas le trou des noix)
            verts = [c for c in pleins if colorsys.rgb_to_hsv(*(c / 255))[0] > 0.17 and c[1] > c[0]]
            if vides > len(pleins):
                fait.append((y, x, None))
            elif y >= bas_du_trou and pleins:
                fait.append((y, x, np.mean(pleins, axis=0)))
            elif verts or not trou_vert:
                fait.append((y, x, np.mean(verts or pleins, axis=0)))
        if not fait:
            if not trou_vert:
                break
            trou_vert = False   # (plus de voisin vert : le reste du trou prend ses voisins, quels qu'ils soient)
            continue
        trou_vert = True
        for y, x, c in fait:
            a[y, x] = (0, 0, 0, 0) if c is None else (*np.round(c).astype(np.uint8), 255)
            trou[y, x] = False
    return a


def prolonger_le_tronc(a, trou):
    """Le tronc, qui montait sous les noix effacées, prolongé jusqu'aux palmes : sa première rangée sous le trou,
    recopiée vers le haut sur les pixels vides ou bouchés qui ne sont pas des feuilles."""
    a = a.copy()
    ys, xs = np.nonzero(trou)
    if not len(ys):
        return a
    x0, x1 = xs.min(), xs.max() + 1
    vert = lambda c: c[1] > c[0] and colorsys.rgb_to_hsv(*(c[:3] / 255))[0] > 0.17   # noqa: E731
    for y in range(ys.max() + 1, a.shape[0]):
        rang = [x for x in range(x0, x1) if a[y, x, 3] and not vert(a[y, x].astype(float))]
        if len(rang) >= 3:
            break
    else:
        return a
    modele = {x: a[y, x].copy() for x in range(min(rang), max(rang) + 1) if a[y, x, 3]}
    for yy in range(y - 1, ys.min() - 1, -1):
        for x, c in modele.items():
            if not a[yy, x, 3] or (trou[yy, x] and not vert(a[yy, x].astype(float))):
                a[yy, x] = c
            elif vert(a[yy, x].astype(float)) and not trou[yy, x]:
                continue
    return a


def cocotiers(img):
    """Les trois dessins du cocotier, à la définition du jeu et HD_K fois plus fins : [(jeu, hd, pied)…]. Le cocotier
    cueilli : ses noix effacées sur le dessin de Gemini (le trou bouché par les palmes voisines), puis réduit."""
    a, m = lire_arbre(img, BOITES['adulte'])
    src = np.dstack([a, np.where(m, 255, 0)]).astype(np.uint8)
    trou = noix_du_cocotier(src, rayon=4)
    sans_src = prolonger_le_tronc(boucher(src, trou), trou)
    # (la taille : la hauteur HAUT, la largeur dans LARGE)
    z = min(HAUT / a.shape[0], LARGE / a.shape[1])
    w, h = round(a.shape[1] * z), round(a.shape[0] * z)

    def deux(rgba):
        rgb, mm = rgba[..., :3].astype(float), rgba[..., 3] > 0
        return _poser(reduire(rgb, mm, w, h), LARGE, HAUT), _poser(reduire(rgb, mm, w * HD_K, h * HD_K), LARGE * HD_K, HAUT * HD_K)

    jeu, hd = deux(src)
    sans, sans_hd = deux(sans_src)
    # (le pied : le bas du tronc, au milieu de ses pixels de la dernière rangée)
    bas = np.nonzero(jeu[..., 3][-1])[0]
    pied = [int(round(bas.mean())) if len(bas) else LARGE // 2, HAUT - 1]
    retourne = lambda im: im[:, ::-1].copy()   # noqa: E731
    return [
        (jeu, hd, pied),
        (retourne(jeu), retourne(hd), [LARGE - 1 - pied[0], pied[1]]),
        (sans, sans_hd, pied),
    ]


def _poser(im, W, H):
    """L'image au bas d'une toile W × H, centrée."""
    out = np.zeros((H, W, 4), np.uint8)
    h, w = im.shape[:2]
    x0 = (W - w) // 2
    out[H - h:, x0:x0 + w] = im
    return out


def noix_tombee(img):
    a, m = lire_arbre(img, BOITES['tombee'])
    jeu = reduire(a, m, *NOIX)
    hd = reduire(a, m, NOIX[0] * HD_K, NOIX[1] * HD_K)
    jeu, hd = _poser(jeu, 16, 13), _poser(hd, 16 * HD_K, 13 * HD_K)
    return jeu, hd, [8, 11]


def icones(img):
    out = {}
    for nom in ('noix_coco', 'lait_coco', 'gateau_coco'):
        out[nom] = RP.en_case(RP.lire(img, *BOITES[nom]))
    return out


def ecrire_original(nom, jeu, hd, pied, pieds):
    Image.fromarray(jeu, 'RGBA').save(os.path.join(ORIG, 'vegetation', nom + '.png'))
    Image.fromarray(hd, 'RGBA').save(os.path.join(ORIG, 'vegetation_hd', nom + '.png'))
    pieds[nom] = pied


def apercu(images, z=4):
    W = sum(im.shape[1] * z + 8 for im in images) + 8
    H = max(im.shape[0] for im in images) * z + 16
    toile = Image.new('RGBA', (W, H), (86, 132, 58, 255))   # (sur l'herbe : un liseré pâle s'y voit)
    x = 8
    for im in images:
        g = Image.fromarray(im, 'RGBA').resize((im.shape[1] * z, im.shape[0] * z), Image.NEAREST)
        toile.alpha_composite(g, (x, H - 8 - g.height))
        x += g.width + 8
    return toile


def main():
    img = Image.open(RETOUR)
    arbres = cocotiers(img)
    tombee = noix_tombee(img)
    ics = icones(img)
    if '--apercu' in sys.argv:
        dest = sys.argv[sys.argv.index('--apercu') + 1] if len(sys.argv) > sys.argv.index('--apercu') + 1 else 'apercu.png'
        apercu([a[0] for a in arbres] + [tombee[0]] + [np.asarray(i) for i in ics.values()]).save(dest)
        print('aperçu :', dest)
        return
    chemin = os.path.join(ORIG, 'vegetation', 'pieds.json')
    with open(chemin, encoding='utf-8') as f:
        pieds = json.load(f)
    for k, (jeu, hd, pied) in enumerate(arbres):
        ecrire_original(f'cocotier_{k}', jeu, hd, pied, pieds)
    ecrire_original('noix_coco_0', *tombee, pieds)
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(dict(sorted(pieds.items())), f, indent=1, ensure_ascii=False)
    for nom, im in ics.items():
        im.save(os.path.join(RP.SORTIE, nom + '.png'))
    couleurs = lambda im: len({tuple(p) for p in np.asarray(im).reshape(-1, 4) if p[3]})   # noqa: E731
    print('cocotier :', [couleurs(a[0]) for a in arbres], 'couleurs ; noix tombée :', couleurs(tombee[0]),
          '; icônes :', {n: couleurs(i) for n, i in ics.items()})


if __name__ == '__main__':
    main()
