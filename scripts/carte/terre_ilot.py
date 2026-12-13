# L'îlot d'herbe de la terre labourée : la case 0 de assets/terre_bords.png (le masque 0 n'est jamais dessiné).
#
#   python3 scripts/carte/terre_ilot.py            écrit la case 0 de assets/terre_bords.png
#   python3 scripts/carte/terre_ilot.py --apercu   écrit aussi apercu_terre_ilot.png
#
# Une tuile d'herbe dont les quatre coins touchent de la terre (masque 15 : entourée de terre, ou prise entre deux
# terres) se dessinait toute en terre : l'herbe disparaissait, et le moteur refusait de la reboucher. L'îlot est la
# terre pleine de la case 15 (les tons de la terre labourée, recolorés par scripts/carte/village_hd.py : on les reprend
# tels quels) creusée d'une pastille d'herbe arrondie au milieu, un peu plus large que haute (la vue de haut à 45°
# tasse les hauteurs). Ses quatre côtés restent de la terre : ils se raccordent aux tuiles voisines, labourées ou
# bordures. Au bord de la pastille, la terre s'éboule (plus sombre, des grains épars), comme au bord des bordures. Le
# reste est transparent : l'herbe de la carte se voit dessous. Le script repart toujours de la case 15 : on peut le
# relancer après terre_bords.py ou village_hd.py.
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))  # scripts/pixel.py
from pixel import ASSETS, apercu, hasard  # noqa: E402

T = 16
RX, RY = 7.0, 6.4   # les demi-axes de la pastille d'herbe (un liseré de terre sur les côtés, plus dans les coins)


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def main():
    chemin = os.path.join(ASSETS, 'terre_bords.png')
    bords = Image.open(chemin).convert('RGBA')
    plein = bords.crop((15 * T, 0, 16 * T, T))
    src = plein.load()
    # les tons de la terre, du plus sombre au plus clair (pour l'éboulis du bord : deux rangs plus sombre)
    tons = sorted({src[x, y][:3] for y in range(T) for x in range(T) if src[x, y][3]}, key=lum)
    rang = {c: k for k, c in enumerate(tons)}
    ilot = Image.new('RGBA', (T, T), (0, 0, 0, 0))
    px = ilot.load()
    cx, cy = (T - 1) / 2, (T - 1) / 2 + 0.2
    for y in range(T):
        for x in range(T):
            # la distance au centre de la pastille (1 : son bord), un peu bruitée pour un bord irrégulier
            d = math.hypot((x - cx) / RX, (y - cy) / RY)
            d += (hasard(x, y, 0, 17) - 0.5) * 0.22 + 0.06 * math.sin(math.atan2(y - cy, x - cx) * 3 + 1)
            if d < 1:
                continue                      # l'herbe : transparente
            c = src[x, y]
            if not c[3]:
                continue
            if d < 1.28:                      # le bord : la terre s'éboule, plus sombre, des grains
                if d < 1.12 and hasard(x, y, 5, 0) < 0.4:
                    continue
                c = tons[max(0, rang[c[:3]] - 2)] + (255,)
            px[x, y] = c
    bords.paste(ilot, (0, 0))
    bords.save(chemin)
    print('assets/terre_bords.png : la case 0 (l\'îlot d\'herbe) écrite')
    if '--apercu' in sys.argv:
        # l'îlot au milieu d'un carré de 3 × 3 cases labourées, sur de l'herbe
        fond = Image.new('RGBA', (3 * T, 3 * T), (96, 140, 70, 255))
        for k in range(9):
            fond.alpha_composite(ilot if k == 4 else plein, ((k % 3) * T, (k // 3) * T))
        apercu(fond, 'apercu_terre_ilot.png', 8)


if __name__ == '__main__':
    main()
