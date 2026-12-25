#!/usr/bin/env python3
"""Le retour de Gemini du cocotier (cocotier/retour.jpg) : Gemini n'a pas suivi le gabarit (ses cases ne sont pas
celles de planches.py gabarit_cocotier) ; les boîtes de ses six dessins sont écrites ici, à la main (BOITES).

- le cocotier adulte : deux dessins de la végétation (data/monde.json VEGETATION.SORTES cocotier) : avec ses noix,
  et le même retourné (il n'a pas de dessin sans noix : ses noix viennent quand on l'abat, et des noix tombées) ;
  scripts/carte/originaux/vegetation/cocotier_<k>.png (à la définition du jeu, LARGE × HAUT) et leur version
  HD_K fois plus fine (originaux/vegetation_hd), le pied dans pieds.json ; le sable sous l'arbre est ôté (l'arbre
  pousse sur la plage, son sable est celui de la case) ;
- la noix tombée au sol : noix_coco_0.png (VEGETATION.SORTES noix_coco, une petite plante « basse ») ;
- les trois icônes (noix de coco, lait de coco, gâteau coco) : scripts/icones/reference/<objet>.png, peu de couleurs
  et un contour tiré de leur couleur (comme les poissons : retour_poissons.py), que hd32.py copie telles quelles ;
  leur fond est le blanc qui touche le bord de la case (sans_le_fond) : le blanc enclos (la chair de la noix ouverte)
  reste au dessin. `--apercu` les montre aussi sur le fond magenta des planches à retoucher.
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
NOIX = (11, 9)                # (la noix tombée : dans sa case de 16 ; 20 % plus petite que le dessin d'origine, 14 × 11)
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


def cocotiers(img):
    """Les deux dessins du cocotier (avec ses noix, et le même retourné), à la définition du jeu et HD_K fois plus
    fins : [(jeu, hd, pied)…]."""
    a, m = lire_arbre(img, BOITES['adulte'])
    # (la taille : la hauteur HAUT, la largeur dans LARGE)
    z = min(HAUT / a.shape[0], LARGE / a.shape[1])
    w, h = round(a.shape[1] * z), round(a.shape[0] * z)
    jeu = _poser(reduire(a, m, w, h), LARGE, HAUT)
    hd = _poser(reduire(a, m, w * HD_K, h * HD_K), LARGE * HD_K, HAUT * HD_K)
    # (le pied : le bas du tronc, au milieu de ses pixels de la dernière rangée)
    bas = np.nonzero(jeu[..., 3][-1])[0]
    pied = [int(round(bas.mean())) if len(bas) else LARGE // 2, HAUT - 1]
    retourne = lambda im: im[:, ::-1].copy()   # noqa: E731
    return [(jeu, hd, pied), (retourne(jeu), retourne(hd), [LARGE - 1 - pied[0], pied[1]])]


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


def sans_le_fond(case):
    """Les pixels d'une icône : tout sauf le fond blanc qui touche le bord de la case ; le blanc enclos (la chair de
    la noix ouverte, le verre du lait, le glaçage) reste au dessin."""
    clair = (case.min(axis=2) >= BLANC - 12) & ((case.max(axis=2) - case.min(axis=2)) < 24)
    return ~depuis_le_bord(clair)


def icones(img):
    out = {}
    for nom in ('noix_coco', 'lait_coco', 'gateau_coco'):
        out[nom] = RP.en_case(RP.lire(img, *BOITES[nom], dessin=sans_le_fond))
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
        # (les icônes sur le fond magenta des planches à retoucher : un trou dans le dessin s'y voit)
        mag = Image.new('RGBA', (len(ics) * 36 * 8, 36 * 8), (255, 0, 255, 255))
        for k, im in enumerate(ics.values()):
            mag.alpha_composite(im.resize((256, 256), Image.NEAREST), (k * 288 + 16, 16))
        mag.save(dest.replace('.png', '_icones.png'))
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
