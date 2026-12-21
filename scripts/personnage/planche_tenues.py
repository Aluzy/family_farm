#!/usr/bin/env python3
# La planche à dessiner les tenues de l'armoire (docs/personnage-couches.md, « La planche des tenues »).
#
# Chaque rangée est un ensemble ; chaque colonne, une pièce de la tenue (le haut, le bas, les chaussures, le couvre-chef,
# un accessoire), dessinée dans ses trois vues : de face, de dos, de profil. Une case fait 16 × 32 px, la case d'une
# planche du jeu : le mannequin (le modèle à plat de 12 × 25 que chibi.py pose dans toutes les animations, la marche,
# les gestes des outils, assis…) y est à sa place (x 2, y 7). Ce qui dépasse du modèle (un grand chapeau, un bord
# large) a la place de la case autour.
#
# Le mannequin est translucide : c'est un guide, que l'import ignore. Ce qu'on dessine est opaque (alpha 255) ; seuls
# ces pixels sont lus. La pièce de la colonne est teintée sur le mannequin (là où elle se pose d'habitude). La première
# rangée est un exemple, dessiné : la tenue de départ d'un personnage (chemise lilas, salopette, chaussures de cuir,
# chapeau de paille, lunettes).
#
# Usage : python3 scripts/personnage/planche_tenues.py
#   → scripts/personnage/tenues/planche_tenues.png      la planche à dessiner (1 pixel = 1 pixel du jeu)
#   → scripts/personnage/tenues/planche_tenues_guide.png la même, agrandie six fois, avec les titres
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import modeles  # noqa: E402

SORTIE = os.path.join(ICI, 'tenues')
CASE_W, CASE_H = 16, 32
MX, MY = 2, 7                       # le modèle dans la case (couches.json : modele.x, modele.y)
VUES = [('bas', 'face'), ('haut', 'dos'), ('cote', 'profil')]
PIECES = [
    ('haut', 'Haut', ('haut',), (120, 170, 235)),
    ('bas', 'Bas', ('bas',), (110, 200, 150)),
    ('chaussures', 'Chaussures', ('chaussures',), (230, 170, 90)),
    ('couvre_chef', 'Couvre-chef', ('couvre_chef',), (235, 120, 150)),
    ('accessoire', 'Accessoire', ('lunettes', 'boucles', 'pansement'), (190, 140, 235)),
]
RANGEES = 8
GOUTTIERE, ENTRE_PIECES, MARGE, TETE = 2, 8, 4, 8
ALPHA_GUIDE, ALPHA_PIECE = 70, 140

# Le mannequin : des couleurs neutres par famille de lettres (modeles.FAMILLES) ; le contour gris.
GUIDE = {
    'corps': (226, 206, 190), 'coiffure': (150, 138, 126), 'haut': (198, 204, 214), 'bas': (160, 168, 182),
    'chaussures': (112, 112, 122), None: (86, 86, 98),
}

# L'exemple (la première rangée) et le mannequin : un personnage du catalogue sans retouche, cheveux courts.
BASE = dict(peau='claire', cheveux='chatains', coupe='courts', yeux='brun', chapeau=None, accessoire=(196, 52, 44),
            details=[], habit='lilas', motif=None, bas=((58, 92, 150), (40, 64, 110)))
EXEMPLE = dict(BASE, chapeau='paille', details=['lunettes'])


def lettres(d):
    return modeles.lettres('gabarit', d)


def pieces(d):
    """Les grilles entières de chaque famille (modeles.elements : chaque élément seul, même là où un autre le recouvre,
    comme la chemise sous la salopette) : {famille: {vue: {(x, y): lettre}}}."""
    out = {}
    for couche, _, grilles in modeles.elements('gabarit', d):
        for vue, g in grilles.items():
            if ':' not in vue:
                out.setdefault(couche, {}).setdefault(vue, {}).update(g)
    return out


def largeur_piece():
    return 3 * CASE_W + 2 * GOUTTIERE


def origine(r, p, v):
    x = MARGE + p * (largeur_piece() + ENTRE_PIECES) + v * (CASE_W + GOUTTIERE)
    y = MARGE + TETE + r * (CASE_H + GOUTTIERE * 2)
    return x, y


def planche():
    W = 2 * MARGE + len(PIECES) * largeur_piece() + (len(PIECES) - 1) * ENTRE_PIECES
    H = 2 * MARGE + TETE + RANGEES * (CASE_H + GOUTTIERE * 2) - GOUTTIERE * 2
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = im.load()
    mannequin = lettres(BASE)
    zones = pieces(BASE)
    exemple = pieces(EXEMPLE)
    pal = modeles.palette_de('gabarit', EXEMPLE, 0)
    for p, (_, _, familles, teinte) in enumerate(PIECES):
        # la pastille de la pièce, en tête de sa colonne (5 × 4, opaque : hors des cases, l'import ne la lit pas)
        x0 = MARGE + p * (largeur_piece() + ENTRE_PIECES)
        for y in range(MARGE, MARGE + 4):
            for x in range(x0, x0 + largeur_piece()):
                px[x, y] = (*teinte, 255 if y < MARGE + 3 else 120)
        for r in range(RANGEES):
            for v, (vue, _) in enumerate(VUES):
                ox, oy = origine(r, p, v)
                # le cadre de la case, dans la gouttière (translucide)
                for x in range(ox - 1, ox + CASE_W + 1):
                    for y in (oy - 1, oy + CASE_H):
                        px[x, y] = (*teinte, 60)
                for y in range(oy, oy + CASE_H):
                    for x in (ox - 1, ox + CASE_W):
                        px[x, y] = (*teinte, 60)
                # le mannequin (sans couvre-chef ni accessoire), puis la place de la pièce de la colonne, teintée (toute
                # la pièce, même là où une autre la recouvre)
                for (x, y), L in mannequin[vue].items():
                    f = modeles.famille(None, L) if L != 'a' else None
                    c = GUIDE.get(f, GUIDE['corps'] if f else GUIDE[None])
                    px[ox + MX + x, oy + MY + y] = (*c, ALPHA_GUIDE)
                for f in familles:
                    for (x, y) in zones.get(f, {}).get(vue, {}):
                        c = GUIDE.get(f, GUIDE['corps'])
                        px[ox + MX + x, oy + MY + y] = (*(round(0.5 * k + 0.5 * t) for k, t in zip(c, teinte)), ALPHA_PIECE)
                if r == 0:
                    # l'exemple : la pièce dessinée, opaque, avec ses vraies couleurs (sans contour : il est ajouté)
                    for f in familles:
                        for (x, y), L in exemple.get(f, {}).get(vue, {}).items():
                            px[ox + MX + x, oy + MY + y] = (*pal[L], 255)
    return im


def guide(im, k=6):
    """La planche agrandie (k fois), sur un damier (le translucide se voit), avec les titres des pièces, des vues et
    des rangées."""
    W, H = im.size
    haut, gauche = 64, 70
    out = Image.new('RGBA', (W * k + gauche + 10, H * k + haut + 70), (250, 247, 240, 255))
    dr = ImageDraw.Draw(out)
    for y in range(0, H * k, 12):
        for x in range(0, W * k, 12):
            if (x // 12 + y // 12) % 2:
                dr.rectangle([gauche + x, haut + y, gauche + x + 11, haut + y + 11], fill=(232, 228, 220, 255))
    grand = im.resize((W * k, H * k), Image.NEAREST)
    out.alpha_composite(grand, (gauche, haut))
    try:
        f1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
        f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    except OSError:
        f1 = f2 = ImageFont.load_default()
    dr.text((gauche, 8), 'Moon Bloom Village : la planche des tenues (une rangée = un ensemble)', font=f1, fill=(40, 30, 24))
    for p, (_, nom, _, teinte) in enumerate(PIECES):
        x0 = gauche + (MARGE + p * (largeur_piece() + ENTRE_PIECES)) * k
        dr.text((x0, 36), nom, font=f1, fill=tuple(round(c * 0.6) for c in teinte))
        for v, (_, nv) in enumerate(VUES):
            ox, _ = origine(0, p, v)
            dr.text((gauche + ox * k + 4, haut + (MARGE + TETE) * k - 22), nv, font=f2, fill=(90, 80, 70))
    for r in range(RANGEES):
        _, oy = origine(r, 0, 0)
        dr.text((8, haut + oy * k + CASE_H * k // 2 - 10), 'exemple' if r == 0 else f'n° {r}', font=f2, fill=(60, 50, 40))
    dr.text((gauche, haut + H * k + 12), 'Dessine en opaque (alpha 255) par-dessus le mannequin translucide : seuls les pixels opaques des cases sont lus.',
            font=f2, fill=(60, 50, 40))
    dr.text((gauche, haut + H * k + 34), 'Une case = 16 × 32 px, le mannequin à sa place ; ce qui dépasse (un grand chapeau) prend la place autour.',
            font=f2, fill=(60, 50, 40))
    return out


def main():
    os.makedirs(SORTIE, exist_ok=True)
    im = planche()
    im.save(os.path.join(SORTIE, 'planche_tenues.png'))
    guide(im).save(os.path.join(SORTIE, 'planche_tenues_guide.png'))
    print(f'planche_tenues.png : {im.size[0]} × {im.size[1]} px, {RANGEES} rangées de {len(PIECES)} pièces en 3 vues')


if __name__ == '__main__':
    main()
