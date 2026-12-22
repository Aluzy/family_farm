#!/usr/bin/env python3
# Le pavage du village (docs/jeu.md, « Paver la place, les allées, les trottoirs ») : assets/pavage.png, tiré de la
# planche scripts/carte/planches/pavage.jpg (16 × 16 et 32 × 32 px, nano banana).
#
# La planche (assets/pavage.png, 256 px de large) :
#   - rangées 0 à 31 : les PAVES, tuiles de pavés de 32 × 32 px (deux cases de côté : une pierre fait 6 à 8 px, les arcs
#     de l'éventail se voient), réduites des tuiles grises aux joints verts de la planche (sa section 1) ;
#   - rangées 32 à 47 : DALLES dalles de trottoir de 16 × 16 px (une par case), réduites des dalles de la section 2,
#     modelées (biseau : le haut et la gauche plus clairs, un joint sombre en bas et à droite : période 16) ;
#   - rangées 48 à 51 : les rampes (RAMPE nuances, du sombre au clair) des bordures, prises dans les pixels de la
#     planche : la pierre de la petite bordure (section 3), le dessus de la bordure du trottoir, sa face, le joint.
# La scène (js/carte/ferme/pavage.js) peint les cases pavées dans le sol avec elles.
#
# Lancer : python3 scripts/carte/pavage.py [aperçu.png]  (l'aperçu : la planche agrandie quatre fois)
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from nuances import rampe  # noqa: E402

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
PLANCHE = os.path.join(ICI, 'planches', 'pavage.jpg')
SORTIE = os.path.join(RACINE, 'assets', 'pavage.png')

# la grille de la planche : le coin haut-gauche des colonnes, des rangées de chaque section ; une tuile fait 67 px
X = [35, 116, 197, 278, 358, 439, 519, 600, 680, 761]
Y_PLACE = [196, 277, 358]
Y_TROTTOIR = [507, 588, 669]
Y_ALLEE = [819, 899]
COTE = 67
RAMPE = 128

# les tuiles de pavés gris aux joints verts, comme la végétation (colonne, rangée de la section 1) : seules
# celles-là, pas les pavés aux joints nus
PAVES = [(6, 1), (6, 0), (1, 2), (7, 0)]
# les dalles (colonne, rangée de la section 2 ; la boîte de la dalle seule, dans la tuile)
DALLES = [(5, 0, (3, 3, 63, 53)), (6, 0, (3, 3, 63, 53)), (5, 1, (3, 3, 63, 38)), (6, 1, (3, 3, 63, 38)),
          (7, 1, (3, 3, 52, 40)), (0, 0, (2, 2, 32, 32)), (1, 0, (2, 2, 32, 32)), (0, 1, (34, 2, 64, 32))]


def tuile(im, x, y, boite=(1, 1, COTE - 1, COTE - 1)):
    return im.crop((x + boite[0], y + boite[1], x + boite[2], y + boite[3]))


def dalle(img):
    """Une dalle de 16 px : réduite, puis modelée (biseau clair en haut à gauche, joint sombre en bas à droite)."""
    a = np.asarray(img.resize((16, 16), Image.LANCZOS)).astype(float)
    for i in range(16):
        a[0, i] *= 1.10
        a[i, 0] *= 1.07
        a[14, i] *= 0.88
        a[i, 14] *= 0.90
        a[15, i] = a[15, i] * 0.55 + np.array([20, 22, 34]) * 0.45   # le joint (vers le froid)
        a[i, 15] = a[i, 15] * 0.55 + np.array([20, 22, 34]) * 0.45
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def cles(pixels, n=5):
    """n couleurs clés (du sombre au clair) des pixels donnés, par quantiles de clarté."""
    p = np.asarray(pixels, dtype=float).reshape(-1, 3)
    lum = p @ np.array([0.3, 0.59, 0.11])
    ordre = p[np.argsort(lum)]
    return [tuple(ordre[min(len(ordre) - 1, int(q * (len(ordre) - 1)))]) for q in np.linspace(0.04, 0.96, n)]


def glisse(ks):
    """Les ombres vers le froid, les lumières vers le chaud (CLAUDE.md)."""
    out = []
    for i, (r, g, b) in enumerate(ks):
        t = i / (len(ks) - 1) - 0.5
        out.append((r + 14 * t, g + 3 * t, b - 14 * t))
    return [tuple(max(0, min(255, round(v))) for v in c) for c in out]


def main():
    im = Image.open(PLANCHE).convert('RGB')
    out = Image.new('RGBA', (256, 52), (0, 0, 0, 0))
    # (les tuiles de la planche n'ont pas toutes la même pierre : chacune ramenée à la clarté et au contraste de la
    # première, sinon les blocs de 2 × 2 cases font un damier ; la clarté seule, le vert des joints garde sa teinte)
    tuiles = [np.asarray(tuile(im, X[c], Y_PLACE[r]).resize((32, 32), Image.LANCZOS)).astype(float) for c, r in PAVES]
    LUM = np.array([0.3, 0.59, 0.11])
    ref = tuiles[0].reshape(-1, 3) @ LUM
    for i, t in enumerate(tuiles):
        f = t.reshape(-1, 3)
        lum = f @ LUM
        neuf = (lum - lum.mean()) / (lum.std() + 1e-6) * ref.std() + ref.mean()
        f = f + (neuf - lum)[:, None]
        out.paste(Image.fromarray(np.clip(f, 0, 255).round().astype(np.uint8).reshape(32, 32, 3)), (i * 32, 0))
    for i, (c, r, b) in enumerate(DALLES):
        out.paste(dalle(tuile(im, X[c], Y_TROTTOIR[r], b)), (i * 16, 32))
    a = np.asarray(im).astype(int)
    lum = a @ np.array([30, 59, 11]) // 100

    def zone(x, y, b, mini=0):
        z, l = a[y + b[1]:y + b[3], x + b[0]:x + b[2]], lum[y + b[1]:y + b[3], x + b[0]:x + b[2]]
        return z[l >= mini]

    rampes = [
        zone(X[0], Y_ALLEE[0], (8, 2, 16, 64), 120),        # la pierre de la petite bordure (les joints exclus)
        zone(X[5], Y_TROTTOIR[1], (2, 42, 64, 50), 120),    # le dessus de la bordure du trottoir
        zone(X[5], Y_TROTTOIR[1], (2, 52, 64, 58)),         # sa face
        zone(X[0], Y_ALLEE[0], (8, 2, 16, 64)),             # le joint (le plus sombre de la bordure)
    ]
    for k, px in enumerate(rampes):
        ks = cles(px)
        if k == 3:
            ks = [tuple(v * 0.5 for v in c) for c in ks[:2]] + [ks[1]]
        for x, col in enumerate(rampe(glisse(ks), RAMPE)):
            out.putpixel((x, 48 + k), col + (255,))
    out.save(SORTIE)
    if len(sys.argv) > 1:
        out.resize((out.width * 4, out.height * 4), Image.NEAREST).save(sys.argv[1])
    px = np.asarray(out).reshape(-1, 4)
    n = len({tuple(p) for p in px[px[:, 3] == 255]})
    print(f'{SORTIE} : {out.width} × {out.height}, {n} couleurs opaques')


if __name__ == '__main__':
    main()
