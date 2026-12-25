#!/usr/bin/env python3
"""Les arbres et les herbes refaits par Gemini (arbres/retour_arbres.jpg, herbes/retour.jpg ; leurs gabarits :
planches_dehors.py), sur fond magenta. Chaque dessin est détouré (detourage.py sans_magenta), ramené par moyenne à
FIN = 2 px d'image par px de jeu (comme le saule et le cocotier) et rangé où le jeu le prend :

- les arbres de l'île et les herbes : scripts/carte/originaux/vegetation/<sorte>_<k>.png (la définition du jeu) et
  originaux/vegetation_hd (HD_K = 4 : chaque pixel en fait 2 × 2), leur pied dans pieds.json ; les variantes d'une sorte
  viennent du même dessin : retourné, plus petit, un peu plus clair ou plus olive (VARIANTES) ;
- le grand chêne : assets/chene_hd.png (js/carte/ferme/vegetation.js PLANTES_HD) ;
- les fruitiers : scripts/verger/originaux/<espèce>.png, que scripts/verger/arbres.py garnit de fleurs et de fruits ; le
  châtaignier reçoit ses châtaignes de scripts/carte/vegetation.py.

    python3 scripts/planches_gemini/retour_nature.py
puis python3 scripts/verger/arbres.py, python3 scripts/carte/vegetation.py et python3 scripts/carte/atlas.py.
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
import detourage as D   # noqa: E402

ASSETS = os.path.join(RACINE, 'assets')
ORIG = os.path.join(RACINE, 'scripts', 'carte', 'originaux')
VERGER = os.path.join(RACINE, 'scripts', 'verger', 'originaux')
FIN, HD_K = 2, 4

# les cases des deux planches revenues : la largeur d'une colonne, puis pour chaque rangée (le haut, le bas sans l'étiquette)
ARBRES = ('arbres/retour_arbres.jpg', 336, [(28, 345), (380, 535), (569, 724)],
          ['chene', 'grand_chene', 'hetre', 'bouleau', 'sapin', 'petit_sapin', 'chataignier', 'pommier', 'poirier',
           'cerisier', 'abricotier', 'pecher'])
HERBES = ('herbes/retour.jpg', 1024 / 7, [(28, 233), (271, 484), (522, 735), (774, 987)],
          [f'{n}_{k}' for n in ('fougere', 'touffe_foret', 'touffe_pre', 'herbe_seche', 'touffe_mont', 'bruyere', 'jonc',
                                'oyat', 'chardon', 'roseaux', 'massette', 'nenuphar', 'ail_ours_sauvage', 'salicorne_sauvage')
           for k in (0, 1)])
ROSES = ('bruyere', 'chardon')      # (elles ont du rose et du mauve à elles)
# (le bord que le JPEG a teinté de rose, plus large autour des feuillages clairs)
PORTEE = {'bouleau': 4, 'pecher': 4, 'abricotier': 3, 'hetre': 3}
# (les teintes de chaque espèce, en degrés : un pixel hors d'elles, rosi par le JPEG, est ramené à la plus proche)
TEINTES = {'bouleau': (54, 170), 'abricotier': (18, 130), 'fougere': (78, 165), 'touffe_foret': (85, 175), 'touffe_pre': (52, 130),
           'herbe_seche': (36, 60), 'touffe_mont': (42, 150), 'jonc': (16, 165), 'massette': (16, 165), 'oyat': (52, 110),
           'roseaux': (34, 85), 'nenuphar': (75, 150), 'ail_ours_sauvage': (75, 160), 'salicorne_sauvage': (8, 130)}
# (la part du haut où le rouge et le brun sont à elle — ses épis, ses pointes ; plus bas, la plante est verte)
VERTE_DESSOUS = {'salicorne_sauvage': (0.4, 62), 'jonc': (0.36, 80), 'massette': (0.5, 80), 'roseaux': (0.55, 44)}
TEINTES_ARBRE = (14, 190)
# (les feuillages fins ou clairs, où le JPEG a grisé des feuilles : la part du haut qui est feuillage)
HOUPPIERS = {'cerisier': 0.72, 'bouleau': 0.74, 'pecher': 0.62, 'chataignier': 0.68, 'hetre': 0.72, 'pommier': 0.66}
VIF, CONTOUR = 1.3, 0.34            # (les herbes : des couleurs plus vives que la planche, un contour sombre d'un pixel)
ECHELLE_HERBES = 1 / 5.7            # (px de jeu par px de la planche : un peu plus grandes qu'avant, elles se lisent mieux)

# chaque variante : (le dessin, sa hauteur en px de jeu, retourné, (teinte en degrés, saturation, clarté) de ses feuilles)
NATUREL, OLIVE, FROID, CLAIR = (0, 1, 1), (-10, 0.95, 1.08), (6, 0.95, 0.92), (-4, 1, 1.08)
VARIANTES = {
    'feuillu': [('chene', 71, 0, NATUREL), ('chene', 66, 1, FROID), ('chene', 76, 1, NATUREL),
                ('chene', 68, 0, OLIVE), ('chene', 73, 1, OLIVE), ('chene', 63, 0, CLAIR)],
    'arbre_pre': [('hetre', 64, 0, NATUREL), ('hetre', 69, 1, NATUREL), ('hetre', 60, 1, CLAIR)],
    'bouleau': [('bouleau', 62, 0, NATUREL), ('bouleau', 58, 1, NATUREL), ('bouleau', 66, 1, CLAIR)],
    'sapin': [('sapin', 68, 0, NATUREL), ('sapin', 60, 1, NATUREL), ('sapin', 72, 1, FROID), ('sapin', 56, 0, CLAIR)],
    'sapin_nain': [('petit_sapin', 38, 0, NATUREL), ('petit_sapin', 32, 1, NATUREL), ('petit_sapin', 42, 1, FROID)],
    'chataignier': [('chataignier', 66, 0, NATUREL), ('chataignier', 66, 1, NATUREL), ('chataignier', 66, 0, NATUREL)],
}
FRUITIERS = {'pommier': 64, 'poirier': 68, 'cerisier': 66, 'abricotier': 62, 'pecher': 63}
GRAND_CHENE = 100
# (combien de variantes, data/monde.json : les deux dessins, puis les mêmes retournés, puis les mêmes un peu changés)
NOMBRE = {'fougere': 4, 'touffe_foret': 3, 'bruyere': 6, 'herbe_seche': 3, 'jonc': 3, 'oyat': 4, 'chardon': 2,
          'touffe_mont': 3, 'roseaux': 3, 'massette': 2, 'nenuphar': 4, 'ail_ours_sauvage': 2, 'salicorne_sauvage': 2}


def dessins(planche):
    """{ nom: (couleurs, masque) } : chaque dessin d'une planche revenue, détouré."""
    fichier, cw, rangs, noms = planche
    img = Image.open(os.path.join(ICI, fichier)).convert('RGB')
    cols, out = round(img.width / cw), {}
    for i, nom in enumerate(noms):
        (y0, y1), c = rangs[i // cols], i % cols
        rgb = np.asarray(img.crop((round(c * cw) + 3, y0, round((c + 1) * cw) - 3, y1)))
        rgb, masque = D.sans_magenta(rgb, rose=nom.startswith(ROSES), portee=PORTEE.get(nom, 2))
        masque = D.taches_utiles(masque)
        if planche is HERBES and not nom.startswith(ROSES):
            sorte = nom.rsplit('_', 1)[0]
            rgb = brins_propres(rgb, masque, *TEINTES[sorte], VERTE_DESSOUS.get(sorte, (1, 0)), nom.startswith('ail_ours'))
        elif not nom.startswith(ROSES):
            rgb = dans_ses_teintes(rgb, masque, *TEINTES.get(nom.rsplit('_', 1)[0], TEINTES.get(nom, TEINTES_ARBRE)))
            if nom in HOUPPIERS:
                rgb = feuilles_propres(rgb, masque, HOUPPIERS[nom])
        out[nom] = (rgb, masque)
    return out


def brins_propres(rgb, masque, bas, haut, dessous, fleurs):
    """Une herbe fine : le JPEG a mêlé du magenta à presque tous ses brins (le vert en devient gris). Ses pixels propres (dans
    ses teintes, assez vifs) donnent leur couleur aux autres : ceux de même clarté, à la même hauteur de la plante.
    `fleurs` : des fleurs blanches, laissées telles quelles."""
    ys, xs = np.nonzero(masque)
    px = rgb[ys, xs]
    clarte = px @ np.array([0.3, 0.59, 0.11])
    hls = np.array([colorsys.rgb_to_hls(*(c / 255)) for c in px])
    h, vif = hls[:, 0] * 360, px.max(axis=1) - px.min(axis=1)
    dedans = (h >= np.where(ys > ys.min() + dessous[0] * (ys.max() - ys.min()), max(bas, dessous[1]), bas)) & (h <= haut)
    part = vif / np.maximum(px.max(axis=1), 1)
    propre = dedans & (part >= np.percentile(part[dedans], 45))
    garde = propre | ((clarte > 135) & (part < 0.25) if fleurs else False)
    P, Py, Pl = px[propre], ys[propre], clarte[propre]
    out, haute = rgb.copy(), ys.max() - ys.min() + 1
    for i in np.nonzero(~garde)[0]:
        # (les plus proches : par la clarté, puis par la hauteur dans la plante)
        d = np.abs(Pl - clarte[i]) / 10 + np.abs(Py - ys[i]) / (haute * 0.12)
        proches = np.argpartition(d, min(5, len(d) - 1))[:6]
        c = P[proches].mean(axis=0)
        out[ys[i], xs[i]] = np.clip(c * np.clip(clarte[i] / max(1, Pl[proches].mean()), 0.6, 1.25), 0, 255)
    return out


def feuilles_propres(rgb, masque, part):
    """Les feuilles grisées d'un houppier prennent la couleur des feuilles vives les plus proches de même clarté ; les
    branches (brunes, ou blanches) et le tronc restent."""
    ys, xs = np.nonzero(masque)
    px = rgb[ys, xs]
    clarte = px @ np.array([0.3, 0.59, 0.11])
    h = np.array([colorsys.rgb_to_hls(*(c / 255))[0] for c in px]) * 360
    vif = (px.max(axis=1) - px.min(axis=1)) / np.maximum(px.max(axis=1), 1)
    haut = ys < ys.min() + part * (ys.max() - ys.min())
    feuille = haut & (h >= 50) & (h <= 185) & (vif >= 0.3)
    grise = haut & ~feuille & (vif < 0.42) & (clarte > 24) & (clarte < 150)
    P, Py, Px, Pl = px[feuille], ys[feuille], xs[feuille], clarte[feuille]
    out = rgb.copy()
    for i in np.nonzero(grise)[0]:
        d = np.abs(Pl - clarte[i]) / 8 + (np.abs(Py - ys[i]) + np.abs(Px - xs[i])) / 8
        proches = np.argpartition(d, 5)[:6]
        c = P[proches].mean(axis=0)
        out[ys[i], xs[i]] = np.clip(c * np.clip(clarte[i] / max(1, Pl[proches].mean()), 0.6, 1.25), 0, 255)
    return out


def ressort(im):
    """Une herbe qui se détache de la pelouse : ses couleurs plus vives (VIF), un contour sombre d'un pixel, de sa teinte."""
    a = np.zeros((im.height + 2, im.width + 2, 4))
    a[1:-1, 1:-1] = np.asarray(im)
    plein = a[..., 3] > 0
    gris = (a[..., :3] @ np.array([0.3, 0.59, 0.11]))[..., None]
    a[..., :3] = np.where(plein[..., None], np.clip(gris + (a[..., :3] - gris) * VIF, 0, 255), 0)
    somme, n = np.zeros(a.shape[:2] + (3,)), np.zeros(a.shape[:2])
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        somme += np.roll(a[..., :3], (dy, dx), (0, 1))
        n += np.roll(plein, (dy, dx), (0, 1))
    bord = ~plein & (n > 0)
    bord[-1] = False                 # (pas sous le pied : il touche le sol)
    a[bord, :3] = somme[bord] / n[bord][:, None] * CONTOUR
    a[bord, 3] = 255
    a = a[:-1]
    return Image.fromarray(np.round(a).astype(np.uint8), 'RGBA')


def dans_ses_teintes(rgb, masque, bas, haut):
    out = rgb.copy()
    for y, x in zip(*np.nonzero(masque)):
        h, l, s = colorsys.rgb_to_hls(*(rgb[y, x] / 255))
        h *= 360
        if bas <= h <= haut or s < 0.03:
            continue
        ecart = lambda b: abs((h - b + 180) % 360 - 180)   # noqa: E731
        # (un pixel rosi est aussi trop vif : il en perd un peu)
        c = colorsys.hls_to_rgb((bas if ecart(bas) < ecart(haut) else haut) / 360, l, s * 0.7)
        out[y, x] = [v * 255 for v in c]
    return out


def a_la_hauteur(dessin, h):
    """Le dessin à h px de haut (au bord net), au plus près de son cadre."""
    rgb, masque = dessin
    ys, xs = np.nonzero(masque)
    w = max(1, round(h * (xs.max() + 1 - xs.min()) / (ys.max() + 1 - ys.min())))
    return D.reduit(rgb, masque, w, h)


def teinte(im, reglage):
    """Les feuilles (tout ce qui est vert) tournées de quelques degrés, plus ou moins vives et claires."""
    if reglage == NATUREL:
        return im
    a = np.asarray(im).copy()
    for y, x in zip(*np.nonzero(a[..., 3])):
        h, l, s = colorsys.rgb_to_hls(*(a[y, x, :3] / 255))
        if 45 / 360 <= h <= 200 / 360 and s > 0.1:
            c = colorsys.hls_to_rgb((h + reglage[0] / 360) % 1, min(1, l * reglage[2]), min(1, s * reglage[1]))
            a[y, x, :3] = [round(v * 255) for v in c]
    return Image.fromarray(a, 'RGBA')


def cadre(im, marge=1):
    """Le dessin dans un cadre pair (sa moitié tombe juste), `marge` px de jeu autour, collé au bas."""
    w, h = (im.width + FIN - 1) // FIN * FIN + 2 * marge * FIN, (im.height + FIN - 1) // FIN * FIN + 2 * marge * FIN
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.alpha_composite(im, ((w - im.width) // 2, h - marge * FIN - im.height))
    return out


def petit_du(im):
    """Le même cadre à la définition du jeu, sans recadrer (cadre)."""
    a = np.asarray(im).astype(np.float32)
    m = (a[..., 3] > 0).astype(np.float32)
    bloc = lambda c: c.reshape(im.height // FIN, FIN, im.width // FIN, FIN).mean(axis=(1, 3))   # noqa: E731
    al = bloc(m)
    out = np.zeros((*al.shape, 4), np.uint8)
    vu = al >= 0.5
    for i in range(3):
        out[vu, i] = np.round(bloc(a[..., i] * m)[vu] / al[vu])
    out[vu, 3] = 255
    return Image.fromarray(out, 'RGBA')


def pied_de(jeu, rangs):
    """Le milieu du pied : la moyenne des pixels des dernières rangées, à la définition du jeu."""
    a = np.asarray(jeu)[..., 3] > 0
    bas = np.nonzero(a.any(axis=1))[0].max()
    xs = np.nonzero(a[max(0, bas - rangs + 1):bas + 1])[1]
    return int(round(float(xs.mean()))), int(bas)


def range_original(nom, fin, pieds, rangs, dessous):
    """Range un dessin (à FIN px par px de jeu) dans les originaux de la végétation ; `dessous` : le pied est à tant de
    px au-dessus du bas du dessin (les racines, les brins qui avancent vers nous)."""
    fin = cadre(fin)
    jeu = petit_du(fin)
    x, bas = pied_de(jeu, rangs)
    pieds[nom] = [x, bas - dessous]
    jeu.save(os.path.join(ORIG, 'vegetation', nom + '.png'), optimize=True)
    z = HD_K // FIN
    fin.resize((fin.width * z, fin.height * z), Image.NEAREST).save(os.path.join(ORIG, 'vegetation_hd', nom + '.png'), optimize=True)


def retourne(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def main():
    chemin = os.path.join(ORIG, 'vegetation', 'pieds.json')
    with open(chemin, encoding='utf-8') as f:
        pieds = json.load(f)
    arbres = dessins(ARBRES)
    for sorte, V in VARIANTES.items():
        for k, (nom, h, sens, reglage) in enumerate(V):
            im = teinte(a_la_hauteur(arbres[nom], h * FIN), reglage)
            range_original(f'{sorte}_{k}', retourne(im) if sens else im, pieds, 6, 4)
    a_la_hauteur(arbres['grand_chene'], GRAND_CHENE * FIN).save(os.path.join(ASSETS, 'chene_hd.png'), optimize=True)
    for nom, h in FRUITIERS.items():
        a_la_hauteur(arbres[nom], h * FIN).save(os.path.join(VERGER, nom + '.png'), optimize=True)

    herbes = dessins(HERBES)

    def herbe(sorte, k):
        d = herbes[f'{sorte}_{k % 2}']
        ys = np.nonzero(d[1])[0]
        im = a_la_hauteur(d, round((ys.max() + 1 - ys.min()) * ECHELLE_HERBES * FIN))
        im = ressort(im)
        return retourne(im) if (k // 2) % 2 else im
    for sorte, n in NOMBRE.items():
        for k in range(n):
            im = teinte(herbe(sorte, k), CLAIR if k >= 4 else NATUREL)
            range_original(f'{sorte}_{k}', im, pieds, 3, 3 if sorte == 'nenuphar' else 1)
    # (l'herbe du pré : quatre teintes d'herbe × quatre dessins, comme l'herbe sous elle : vegetation.py herbe_haute_pre)
    for te, reglage in enumerate((NATUREL, (2, 0.97, 0.94), (4, 0.94, 0.88), (-6, 0.95, 1.0))):
        for k in range(4):
            range_original(f'touffe_pre_{te * 4 + k}', teinte(herbe('touffe_pre', k), reglage), pieds, 3, 1)
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(pieds, f, ensure_ascii=False, indent=1)
    print(f'{sum(map(len, VARIANTES.values()))} arbres, le grand chêne, {len(FRUITIERS)} fruitiers, {sum(NOMBRE.values()) + 16} herbes')


if __name__ == '__main__':
    main()
