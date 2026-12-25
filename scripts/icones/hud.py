# Les petits dessins du HUD, en pixel art : assets/hud/<nom>.png (js/ui/stage-windows.js, css/jeu.css ; les enseignes de
# bois où ils se posent : scripts/ui/hud_bois.py).
#   coeur.png, eclair.png, smiley.png : les jauges (les gestes de l'outil en main, le bonus du niveau, le bonheur) ;
#   piece.png    l'argent ;
#   niveau.png   la grande étoile du niveau (19 × 18) : le numéro du niveau s'écrit dans son cœur, en police pixel ;
#   etoiles.png  les étoiles du ciel du hublot (40 × 40), qui s'effacent le jour.
#
#   python3 scripts/icones/hud.py            écrit assets/hud/
#   python3 scripts/icones/hud.py --apercu   écrit aussi apercu_hud.png (agrandi)
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))  # scripts/pixel.py
from pixel import ASSETS, ROOT, rgb  # noqa: E402
DIR = os.path.join(ASSETS, 'hud')

PAL = {
    'o': '#1e1530',     # contour (prune nuit)
    'w': '#3a2a55',     # prune
    'm': '#5e4680',     # prune clair
    'l': '#7d5f99',     # mauve sombre
    'h': '#a888c2',     # reflet mauve
    'c': '#fbf3ff',     # pétale
    'C': '#e6d3f0',     # pétale ombré
    't': '#2a1f3d',     # fond des tubes
    'R': '#e04838', 'r': '#a82a24', 'P': '#ff9c8c',          # cœur
    'Y': '#f8d040', 'y': '#c89418', 'J': '#fff2a0',          # éclair, smiley, étoile, pièce
    'G': '#5ab43c', 'g': '#2e7a2a', 'L': '#9ce070',          # pousse
    'k': '#1e1530',                                          # traits du visage
}


def grille(rows):
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), rgb(PAL[ch]))
    return im


def couleur(c):
    """Une lettre de PAL, ou '#rrggbb' / '#rrggbbaa'."""
    if len(c) == 1:
        return rgb(PAL[c])
    a = int(c[7:9], 16) if len(c) > 7 else 255
    return rgb(c[:7])[:3] + (a,)


COEUR = [
    '.oo...oo.',
    'oRPo.oRRo',
    'oRRRoRRRo',
    'oRRRRRRro',
    '.oRRRRRo.',
    '..oRRro..',
    '...oro...',
    '....o....',
]
ECLAIR = [
    '....oooo',
    '...oJYYo',
    '...oYYo.',
    '..oJYo..',
    '..oYYooo',
    '.oYYYYYo',
    '.ooooYyo',
    '....oYo.',
    '...oyo..',
    '...oo...',
]
SMILEY = [
    '..ooooo..',
    '.oJYYYYo.',
    'oJYYYYYYo',
    'oYYkYkYYo',
    'oYYYYYYyo',
    'oYkYYYkyo',
    'oYYkkkYyo',
    '.oYYyyyo.',
    '..ooooo..',
]
PIECE = [
    '..oooooo..',
    '.oJYYYYyo.',
    'oJYYYYYYyo',
    'oYYYyyYYyo',
    'oYYyYYYYyo',
    'oYYyYYYYyo',
    'oYYYyyYYyo',
    'oYYYYYYYyo',
    '.oYYyyyyo.',
    '..oooooo..',
]


def etoile_niveau():
    """La grande étoile du niveau (19 × 18) : cinq branches, un cœur assez large pour deux
    chiffres de la police pixel (3 × 5) ; contour, reflet en haut à gauche, ombre en bas à droite."""
    W, H = 19, 18
    cx, cy = 9, 9.6
    R, r = 9.6, 5.6
    pts = []
    for k in range(10):
        a = math.pi / 2 + k * math.pi / 5
        rr = R if k % 2 == 0 else r
        pts.append((cx + rr * math.cos(a), cy - rr * math.sin(a)))

    def dedans(x, y):
        n, ok = len(pts), False
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
            if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
                ok = not ok
        return ok
    plein = {(x, y) for y in range(H) for x in range(W) if dedans(x + 0.5, y + 0.5)}
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for (x, y) in plein:
        bord = any((x + dx, y + dy) not in plein for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if bord:
            col = PAL['o']
        elif (x - cx) + (y - cy) < -6:
            col = PAL['J']
        elif (x - cx) + (y - cy) > 5:
            col = PAL['y']
        else:
            col = PAL['Y']
        im.putpixel((x, y), rgb(col))
    return im


HUBLOT = 40
# les étoiles du ciel, dans le peu de place que la lune leur laisse dans le hublot : (l'angle en degrés, vive)
ETOILES = [(20, 0), (62, 1), (105, 0), (150, 1), (196, 0), (240, 1), (282, 0), (325, 1)]


def etoiles():
    """Les étoiles du hublot (40 × 40), sur du vide, en couronne autour de la lune (js/ui/stage-windows.js renderHud)."""
    im = Image.new('RGBA', (HUBLOT, HUBLOT), (0, 0, 0, 0))
    for a, vive in ETOILES:
        x, y = (round(19.5 + 16.4 * f(math.radians(a))) for f in (math.cos, math.sin))
        im.putpixel((x, y), rgb('#fff6c8' if vive else '#8e98c8'))
    return im


def images():
    return {'coeur': grille(COEUR), 'eclair': grille(ECLAIR), 'smiley': grille(SMILEY), 'piece': grille(PIECE),
            'niveau': etoile_niveau(), 'etoiles': etoiles()}


def main():
    os.makedirs(DIR, exist_ok=True)
    ims = images()
    for nom, im in ims.items():
        im.save(os.path.join(DIR, nom + '.png'))
    print(f'assets/hud : {len(ims)} images')
    if '--apercu' in sys.argv:
        S = 8
        W = sum(im.width + 2 for im in ims.values())
        sheet = Image.new('RGBA', (W * S, 40 * S), (126, 170, 92, 255))
        x = 0
        for im in ims.values():
            sheet.alpha_composite(im.resize((im.width * S, im.height * S), Image.NEAREST), (x * S, 0))
            x += im.width + 2
        sheet.save(os.path.join(ROOT, 'apercu_hud.png'))


if __name__ == '__main__':
    main()
