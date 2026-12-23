#!/usr/bin/env python3
"""Les décorations du restaurant communautaire (lot 1 : ce qui se pose au sol ou s'accroche au mur), tirées de la
planche générée scripts/carte/planches/restaurant_decor.png (864 × 1152, déjà en vue de haut à 45°) : chaque élément
découpé (sa boîte sur la planche), détouré sur le fond gris marbré et réduit à sa taille en jeu par le passage du
studio (scripts/carte/studio_sprite.py : le médoïde Oklab de chaque cellule, le verrou des traits, la frange).

Ce sont des meubles comme les autres (data/meubles.json, data/recipes.json ATELIER.BLOCS) : le menuisier les fait
(data/village.json PRIX.ARTISANS, commerce « scierie »), la mercerie coud les tapis. Le lot 2 : les objets qui se posent
sur une table (ATELIER.BLOCS[].sur = « table » : bols, assiettes, chopes, bougeoirs, lanternes, la corbeille de pain,
la caisse…), à la même échelle (0,27 de la planche).

Éclaircis (ECLAIRCIR) : la planche est sombre (une clarté moyenne de 60 sur 255, contre 100 environ pour le salon et
l'étable) ; la clarté Oklab de chaque pixel est relevée (1 − (1 − L)^ECLAIRCIR : les ombres plus que les lumières), un
peu moins sur le contour d'un pixel (il reste sombre), et les couleurs un peu ravivées (×1,06).

Une taille : la largeur en jeu (px) ; la hauteur suit les proportions de la planche. Les tapis, dessinés à plat sur
la planche, sont raccourcis en profondeur (FOND = 10/16 : la règle de la vue à 45°, scripts/carte/blocs.py).

    python3 scripts/batiments/decor_restaurant.py [--apercu]     puis : python3 scripts/carte/atlas.py
"""
import os
import sys

import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
ASSETS = os.path.join(RACINE, 'assets')
PLANCHE = os.path.join(RACINE, 'scripts', 'carte', 'planches', 'restaurant_decor.png')
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
import studio_sprite as studio  # noqa: E402

FOND = 10 / 16
ECLAIRCIR = 1.7   # (1 : tel quel ; plus, plus clair)
# le fond de la planche : des gris marbrés, sans teinte (Oklab : clarté de 0,5 à 0,85)
GRIS = np.array([[l, 0, 0] for l in np.linspace(0.5, 0.85, 15)])
# le halo jaune d'une lanterne allumée (Oklab : du gris au jaune clair)
HALO = np.array([[l, a, bb] for l in np.linspace(0.55, 0.97, 12) for a in (-0.02, 0, 0.02) for bb in np.linspace(0.02, 0.16, 8)])

# nom → (boîte sur la planche, largeur en jeu (px), options) ; options : jours (les trous entre les pieds, sous la
# table, entre les fanions sont du fond), plat (un tapis : raccourci en profondeur), trait (le verrou des traits
# sombres du studio, plus faible : les fanions, menus, gardent leurs couleurs)
ELEMENTS = {
    'tabouret': ((343, 89, 384, 146), 12, {}),
    'table_bancs': ((471, 97, 646, 223), 46, {'jours': True}),
    'table_taverne': ((36, 232, 184, 390), 40, {'jours': True}),
    'table_ronde': ((205, 284, 393, 376), 46, {'jours': True}),
    'etagere_garnie': ((425, 237, 528, 386), 28, {'jours': True}),
    'buffet_chaud': ((550, 294, 679, 385), 32, {}),
    'portemanteau': ((695, 259, 833, 386), 30, {'jours': True}),
    'plan_travail': ((36, 481, 189, 579), 40, {'jours': True}),
    'etagere_bocaux': ((206, 482, 314, 576), 28, {}),
    'ustensiles': ((333, 492, 441, 571), 22, {'jours': True}),
    'pile_buches': ((46, 602, 107, 670), 15, {}),
    'tas_buches': ((128, 605, 209, 670), 20, {}),
    'sacs_farine': ((339, 591, 427, 677), 22, {}),
    'tonneau': ((446, 596, 505, 680), 15, {}),
    'tonneau_robinet': ((578, 583, 647, 680), 18, {}),
    'fontaine_eau': ((663, 526, 733, 669), 17, {}),
    'marmite': ((750, 587, 820, 667), 18, {}),
    'ardoise_menu': ((41, 997, 124, 1106), 20, {'jours': True}),
    'menu_mural': ((586, 779, 646, 868), 15, {}),
    'panneau_affichage': ((658, 767, 754, 901), 26, {'jours': True}),
    'porte_parapluies': ((774, 811, 822, 900), 12, {}),
    'tapis_long': ((142, 990, 217, 1117), 30, {'plat': True}),
    'tapis_frange': ((232, 994, 348, 1049), 46, {'plat': True}),
    'tapis_brode': ((237, 1057, 343, 1109), 44, {'plat': True}),
    'plante_fougere_pot': ((360, 1001, 446, 1090), 24, {}),
    'plante_palme_pot': ((440, 1034, 494, 1111), 15, {}),
    'tonneau_fleuri': ((503, 1002, 572, 1090), 18, {}),
    'tonneau_fleuri_mauve': ((572, 1024, 634, 1112), 16, {}),
    'fanions': ((647, 994, 829, 1053), 44, {'jours': True, 'trait': 0}),
    'fanions_bleus': ((650, 1051, 828, 1110), 44, {'jours': True, 'trait': 0}),
    # (lot 2 : sur une table)
    'bol_soupe': ((40, 769, 90, 830), 13, {'trait': 0}),
    'bol_soupe_tomate': ((102, 780, 152, 830), 13, {'trait': 0}),
    'bol_veloute': ((41, 843, 91, 890), 13, {'trait': 0}),
    'bol_porridge': ((103, 853, 154, 893), 13, {'trait': 0}),
    'assiette_salade': ((177, 788, 231, 827), 14, {'trait': 0}),
    'assiette_omelette': ((243, 788, 296, 827), 14, {'trait': 0}),
    'chope_bois': ((318, 782, 344, 818), 8, {'trait': 0}),
    'tasse_bois': ((347, 792, 380, 823), 9, {'trait': 0}),
    'tasse': ((386, 793, 421, 823), 9, {'trait': 0}),
    'gobelet': ((470, 798, 493, 827), 7, {'trait': 0}),
    'lanterne_table': ((439, 773, 467, 823), 8, {'trait': 0}),
    'lanterne_cuivre': ((376, 836, 412, 899), 10, {'trait': 0}),
    'bougeoirs': ((316, 828, 367, 900), 14, {'jours': True, 'trait': 0}),
    'mortier': ((180, 848, 230, 900), 13, {'trait': 0}),
    'corbeille_pain': ((233, 838, 300, 900), 18, {'trait': 0}),
    'caisse': ((438, 840, 491, 898), 14, {'trait': 0}),
    'chopes_biere': ((515, 553, 586, 597), 19, {'jours': True, 'trait': 0}),
    'planche_pain': ((471, 498, 610, 550), 30, {'trait': 0}),
    'pains_planche': ((220, 591, 314, 671), 24, {'trait': 0}),
}


def element(spec, planche):
    (x0, y0, x1, y1), w, opt = spec
    src = planche.crop((x0, y0, x1, y1))
    pad = Image.new('RGB', (src.width + 8, src.height + 8), (150, 150, 148))
    pad.paste(src, (4, 4))
    rgb = np.asarray(pad, dtype=float)
    # (un halo de lumière peint autour d'une lanterne : ses jaunes clairs sont du fond, depuis les bords ; la flamme,
    # fermée par la cage, reste)
    # (`tol` : un métal gris, proche du fond, veut une tolérance plus fine ; `bord` : le fond pris aux bords de la boîte)
    # (`gris` en plus : l'ombre douce de la planche autour de l'élément, grise, s'en va aussi)
    fond = np.vstack([fond_des_bords(np.asarray(planche.crop((x0 - 6, y0 - 6, x1 + 6, y1 + 6)), dtype=float))]
                     + ([GRIS] if opt.get('gris') else [])) if opt.get('bord') else np.vstack([GRIS, HALO]) if opt.get('halo') else GRIS
    masque, lab, fond = studio.detoure(rgb, fond=fond, tol=opt.get('tol', 0.045),
                                       trou_min=30 if opt.get('jours') else 10 ** 9)
    # (ne garder que la plus grande tache : un voisin de la planche qui déborde dans la boîte s'en va)
    masque = plus_grande(masque)
    ys, xs = np.nonzero(masque)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    h = (by1 - by0) / (bx1 - bx0) * w
    if opt.get('plat'):
        h *= FOND
    if opt.get('moyenne'):
        return moyenne(rgb, masque, (bx0, by0, bx1, by1), w, max(1, round(h)))
    studio.LINE_LOCK = opt.get('trait', 0.75)
    im = Image.fromarray(studio.sprite(rgb, lab, masque, fond, (bx0, by0, bx1, by1), w, max(1, round(h))), 'RGBA')
    return im.crop(im.getbbox())


def moyenne(rgb, masque, boite, w, h):
    """La réduction par moyenne (option `moyenne`) : pour un élément fin (un manche, des queues de billard, une tasse),
    où le médoïde du studio ne garde que le trait sombre. Chaque pixel en jeu : la moyenne de la matière de sa
    cellule, pondérée par sa couverture ; opaque s'il en est couvert au tiers."""
    x0, y0, x1, y1 = boite
    a = masque[y0:y1, x0:x1].astype(float)
    c = rgb[y0:y1, x0:x1] * a[..., None]
    # (les couleurs prémultipliées par la couverture, canal par canal en flottants : la moyenne ne tire pas vers le fond)
    reduit = [np.asarray(Image.fromarray(np.ascontiguousarray(v, dtype=np.float32), 'F').resize((w, h), Image.BOX))
              for v in (c[..., 0], c[..., 1], c[..., 2], a * 255)]
    r = np.dstack(reduit).astype(float)
    al = r[..., 3] / 255
    out = np.zeros((h, w, 4), np.uint8)
    vu = al >= 1 / 3
    out[vu, :3] = (r[vu, :3] / al[vu, None]).clip(0, 255)
    out[vu, 3] = 255
    im = Image.fromarray(out, 'RGBA')
    return im.crop(im.getbbox())


# sRGB → Oklab et retour (les matrices d'Oklab ; studio.oklab ne va que dans un sens)
_M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566],
                [0.0883024619, 0.2817188376, 0.6299787005]])
_M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099],
                [0.0259040371, 0.7827717662, -0.8086757660]])


def _vers_oklab(rgb):
    c = rgb / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return np.cbrt(lin @ _M1.T) @ _M2.T


def _depuis_oklab(lab):
    lin = np.clip(((lab @ np.linalg.inv(_M2).T) ** 3) @ np.linalg.inv(_M1).T, 0, 1)
    return 255 * np.where(lin <= 0.0031308, 12.92 * lin, 1.055 * lin ** (1 / 2.4) - 0.055)


def eclaircir(im, force=ECLAIRCIR):
    """L'image plus claire : la clarté Oklab relevée (1 − (1 − L)^force), à 35 % seulement sur le contour (les pixels
    opaques qui touchent le vide), les couleurs ravivées de 6 %."""
    a = np.asarray(im.convert('RGBA')).astype(float)
    op = a[..., 3] > 0
    pad = np.pad(op, 1)
    bord = op & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    lab = _vers_oklab(a[..., :3])
    L = lab[..., 0]
    haut = 1 - (1 - np.clip(L, 0, 1)) ** force
    lab[..., 0] = np.where(bord, L + (haut - L) * 0.35, haut)
    lab[..., 1:] *= 1.06
    a[..., :3] = np.where(op[..., None], _depuis_oklab(lab), a[..., :3])
    return Image.fromarray(np.round(a).astype(np.uint8), 'RGBA')


def fond_des_bords(rgb):
    """Les couleurs du fond autour de l'élément : celles d'un tour pris à 6 px hors de sa boîte (Oklab, sans doublon à
    0,015 près), et le gris du bourrage."""
    tour = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1], [[150, 150, 148]]])
    vues = []
    for v in studio.oklab(tour):
        if not any(np.linalg.norm(v - u) < 0.015 for u in vues):
            vues.append(v)
    return np.array(vues)


def plus_grande(masque):
    """Les taches de la matière (4 voisins) ; seules restent la plus grande et celles d'au moins le quart de sa taille
    (les fanions d'une guirlande, les deux sacs de farine)."""
    from collections import deque
    h, w = masque.shape
    vu = np.zeros_like(masque, bool)
    taches = []
    for y, x in zip(*np.nonzero(masque)):
        if vu[y, x]:
            continue
        pile, pts = deque([(y, x)]), []
        vu[y, x] = True
        while pile:
            cy, cx = pile.popleft()
            pts.append((cy, cx))
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < h and 0 <= nx < w and masque[ny, nx] and not vu[ny, nx]:
                    vu[ny, nx] = True
                    pile.append((ny, nx))
        taches.append(pts)
    grande = max(len(t) for t in taches)
    out = np.zeros_like(masque, bool)
    for t in taches:
        if len(t) * 4 >= grande:
            for y, x in t:
                out[y, x] = True
    return out


def main(chemin=PLANCHE, elements=None, titre='décorations du restaurant', apercu='apercu_decor_restaurant.png', decoupe=None,
         clarte=1):
    """Découpe les éléments d'une planche (scripts/batiments/decor_salon.py, decor_etable.py s'en servent aussi ;
    mobilier_commerces.py avec sa propre découpe, `decoupe(spec, planche)`). `clarte` : éclaircir (1 : tel quel)."""
    decoupe = decoupe or element
    elements = ELEMENTS if elements is None else elements
    planche = Image.open(chemin).convert('RGB')
    out = {nom: decoupe(spec, planche) for nom, spec in elements.items()}
    if clarte != 1:
        out = {nom: eclaircir(im, clarte) for nom, im in out.items()}
    for nom, im in out.items():
        im.save(os.path.join(ASSETS, f'meuble_{nom}.png'), optimize=True)
    if '--apercu' in sys.argv:
        k, gap = 4, 8
        W = sum(im.width * k + gap for im in out.values())
        H = max(im.height for im in out.values()) * k
        ap = Image.new('RGBA', (W, H), (152, 124, 88, 255))
        x = 0
        for im in out.values():
            big = im.resize((im.width * k, im.height * k), Image.NEAREST)
            ap.alpha_composite(big, (x, H - big.height))
            x += big.width + gap
        ap.save(sys.argv[sys.argv.index('--apercu') + 1] if len(sys.argv) > sys.argv.index('--apercu') + 1
                else os.path.join(RACINE, apercu))
    for nom, im in out.items():
        n = len({p for p in im.get_flattened_data() if p[3]})
        print(f'  {nom:22} {im.width:3} × {im.height:3}  {n} couleurs')
    print(f'{titre} : {len(out)} images')


if __name__ == '__main__':
    main(clarte=ECLAIRCIR)
