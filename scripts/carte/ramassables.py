# Ce qu'on ramasse sur la ferme générée (docs/historique/carte-generee.md, étape 3) : la petite pierre, le
# morceau de bois et la fibre que la faux lâche, posés au sol (le bas de l'image est le pied),
# puis une grappe de baies (posée plusieurs fois sur un buisson), puis la paille (une gerbe
# couchée, liée au milieu), la pomme de pin et le gland qu'un arbre abattu laisse, les jeunes
# pousses d'un sapin et d'un arbre plantés, et la botte de paille de la botteleuse : dix images
# de 16 × 16 côte à côte.
#
#   python3 scripts/carte/ramassables.py            écrit assets/ramassables.png
#   python3 scripts/carte/ramassables.py --apercu   écrit aussi apercu_ramassables.png
#
# Même ordre que js/carte/ferme/config.js (RAMASSABLES.frames) : petite_pierre, morceau_bois,
# fibre, baies, paille, pomme_de_pin, gland, pousse_pin, pousse_arbre, botte, puis les produits des
# chaînes de production (PRODUITS, dans leur ordre), puis un éclat de minerai de fer, de cuivre, d'or, de platine, et un éclat de quartz, d'améthyste. La grappe : 4 × 4 pixels, un dégradé de rouges du clair (en haut à gauche) au
# sombre, sans les quatre coins (pas de carré) et sans contour ; au bas milieu de l'image. Les gris sont ceux des rochers de la carte, les bruns ceux des troncs, les verts ceux de
# l'herbe haute ; contour d'un pixel dans la teinte très sombre de la matière, lumière en haut à
# gauche.
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))  # scripts/pixel.py
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # scripts/carte : gisements
from pixel import ASSETS, apercu, contour, rangee, rgb  # noqa: E402

PALETTE = {
    # pierre
    'a': '#4e4c52', 'b': '#7a7880', 'c': '#a4a2a8', 'd': '#d0ced2',
    # bois
    'k': '#4a2c16', 's': '#6a4426', 't': '#8a5a34', 'T': '#b07a48', 'e': '#d8b07a',
    # fibre (les verts de l'herbe haute fauchée)
    'G': '#24502a', 'g': '#3a7a34', 'l': '#5aa040', 'L': '#8cc85a',
    # baies : du plus clair au plus sombre
    'h': '#ff9c8c', 'r': '#e8463e', 'm': '#c22a30', 'n': '#921c26', 'N': '#5e121a',
    # paille : du plus clair au plus sombre, et le lien
    'p': '#fbe7a0', 'P': '#e9c464', 'q': '#c99a3a', 'Q': '#9a6e24', 'x': '#7a4a1c',
    # pomme de pin : écailles brunes, du clair au sombre
    'u': '#c08850', 'U': '#9a6434', 'v': '#74461f', 'V': '#4e2c12',
    # gland : la cupule et le fruit
    'c': '#8a6a3a', 'C': '#6a4e26', 'o': '#d8a050', 'O': '#b07a30', 'w': '#f0c878',
    # jeunes pousses : les verts des pins et des feuilles
    'i': '#2e6a3a', 'I': '#4a9a4e', 'j': '#7ac05a',
    # les produits des chaînes de production : le verre, le bouchon, ce qu'il y a dedans
    'W': '#f4fbfc', 'Z': '#b8dce4', 'K': '#8a5a34',
    'y': '#f6de70', 'Y': '#d6ac2e', 'z': '#96700f',           # l'huile
    'f': '#fab650', 'F': '#e28024', 'E': '#a84a12',           # le jus
    'M': '#fdfaf0', 'R': '#ece2c4', 'S': '#c8b48a',           # le fromage frais
    'A': '#fae496', 'B': '#e6c054', 'D': '#b08428',           # le fromage d'alpage
    'H': '#e8d8b8', 'J': '#c49a5e',                           # la compote (le pot de grès)
}
BAIES = [
    '.hr.',
    'hrmn',
    'rmnN',
    '.nN.',
]
CONTOURS = ['#28262c', '#2e1a0c', '#173418']

DESSINS = [
    # la petite pierre : deux cailloux
    [
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '......cd........',
        '....bccdc.......',
        '...abcccb...cd..',
        '...abbbcb..bccb.',
        '....aabba..abba.',
        '................',
        '................',
    ],
    # le morceau de bois : une branche tombée, avec un rameau
    [
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '.........s......',
        '..........s.....',
        '..........ts....',
        '..eTTTTTTTTTTt..',
        '..etssstttssss..',
        '...kkkkkkkkkk...',
        '................',
        '................',
    ],
    # la fibre : une poignée de brins d'herbe fauchés, couchés en travers, liés d'un brin
    [
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................',
        '.L.......L......',
        '..lL..L.lLl..L..',
        '...lllLlklllLl..',
        '.Ll.ggllkggllg..',
        '...gGgGgkgGgG...',
        '................',
        '................',
    ],
]


# Les produits des chaînes de production (js/engine/chaines.js), tombés en tas au bout du convoyeur :
# l'huile et le jus en bouteille, les fromages, la compote en pot, la confiture et les légumes en
# bocal, la bière en bouteille brune. Petits (le tas en porte une douzaine sur une case).
PRODUITS = {
    'huile': ['......kk......', '......KK......', '.....ZWyZ.....', '....ZyyyYZ....', '....ZyyyYZ....', '....ZyYYzZ....', '....ZYYzzZ....', '.....ZZZZ.....'],
    'jus_fruits': ['......mm......', '......nn......', '.....ZWfZ.....', '....ZffFFZ....', '....ZfFFEZ....', '....ZFFFEZ....', '....ZFEEEZ....', '.....ZZZZ.....'],
    'fromage_frais': ['..............', '..............', '..............', '....MMMMMM....', '...MMMMMMRR...', '...RMMMMRRS...', '...RRRRRRSS...', '....SSSSSS....'],
    'fromage_alpage': ['..............', '..............', '....AAAAAA....', '...AAAAAABB...', '...BAAAABBD...', '...BBBBBBDD...', '...DDDDDDDD...', '....DDDDDD....'],
    'compote': ['..............', '..............', '....HHHHHH....', '...HfffffFH...', '...JHHHHHHJ...', '...JHHHHHJJ...', '...JJHHHJJJ...', '....JJJJJJ....'],
    'confiture_fraises': ['..............', '.....mrrm.....', '....nmrrmn....', '....ZhrrrZ....', '....ZrmmmZ....', '....ZrmmnZ....', '....ZmnnnZ....', '.....ZZZZ.....'],
    'biere_artisanale': ['......dd......', '......tt......', '.....tTet.....', '....sTTTts....', '....sTTtts....', '....sTttks....', '....sttkks....', '.....kkkk.....'],
    'bocal_legumes': ['..............', '.....aaaa.....', '....bccccb....', '....ZlFlZZ....', '....ZFlFlZ....', '....ZlgFgZ....', '....ZgFggZ....', '.....ZZZZ.....'],
}
CONTOUR_PRODUIT = '#2a2420'


def produit(rangs):
    """Un produit, posé au bas de son image de 16 × 16 (centré)."""
    return dessin(['................'] * (15 - len(rangs)) + ['.' + r + '.' for r in rangs] + ['................'], CONTOUR_PRODUIT)


def dessin(rangs, ombre):
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, rang in enumerate(rangs):
        for x, ch in enumerate(rang):
            if ch != '.':
                im.putpixel((x, y), rgb(PALETTE[ch]))
    return contour(im, rgb(ombre))


def grappe():
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, rang in enumerate(BAIES):
        for x, ch in enumerate(rang):
            if ch != '.':
                im.putpixel((6 + x, 12 + y), rgb(PALETTE[ch]))
    return im


# la paille : une gerbe couchée, ses tiges dépassent des deux bouts, liée au milieu
PAILLE = [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '..p.pp.x.pp.p...',
    '.pPpPPPxPPpPpP..',
    '..PqPqPxqPqPqp..',
    '.qQqQqqxQqQqQq..',
    '..QQ.QQxQQ.QQ...',
    '................',
    '................',
]


# la botte de paille de la botteleuse (js/engine/botteleuse.js) : un pavé de paille pressée vu de
# haut à 45°, son dessus clair, sa face avant plus sombre, deux ficelles qui l'enserrent
BOTTE = [
    '................',
    '................',
    '................',
    '................',
    '................',
    '..pppxppppxppp..',
    '.pPpPxPpPpxPpPp.',
    '.PpPpxpPpPxpPpP.',
    '.pPpPxPpPpxPpPp.',
    '.PPPPxPPPPxPPPP.',
    '.qQqqxqQqqxqqQq.',
    '.QqQqxQqQqxQqQq.',
    '.qQqQxqQqQxQqQq.',
    '.QQQQxQQQQxQQQQ.',
    '................',
    '................',
]


# la pomme de pin : debout, ses écailles en losanges, la queue en haut
POMME_DE_PIN = [
    '................',
    '................',
    '................',
    '.......x........',
    '......uUu.......',
    '.....uVuVu......',
    '.....UuUuU......',
    '....uVuVuVu.....',
    '....UuUuUuU.....',
    '....vVuVuVv.....',
    '....UvUvUvU.....',
    '.....VvVvV......',
    '.....vUvUv......',
    '......VVV.......',
    '................',
    '................',
]

# le gland : son fruit sous sa cupule, un petit pédoncule
GLAND = [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.......C........',
    '.....ccCcc......',
    '....cCcCcCc.....',
    '....wooooOO.....',
    '....woooOOO.....',
    '.....ooOOO......',
    '......OOO.......',
    '................',
    '................',
]

# la jeune pousse d'un sapin : trois étages d'aiguilles sur une tige
POUSSE_PIN = [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.......j........',
    '......jIj.......',
    '.......I........',
    '.....jIIIj......',
    '......iIi.......',
    '....jIIiIIj.....',
    '.....iiIii......',
    '.......x........',
    '......VxV.......',
    '................',
    '................',
]

# la jeune pousse d'un arbre : une tige et quatre feuilles
POUSSE_ARBRE = [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '......jj........',
    '.....jIIj.jj....',
    '......Ii.jIIj...',
    '...jj..x.iI.....',
    '..jIIj.x.x......',
    '...iIi.xx.......',
    '.....x.x........',
    '......VxV.......',
    '................',
    '................',
]


# un éclat de minerai (les gisements, docs/historique/gisements.md) : un caillou gris piqué de métal, à la lumière en haut à
# gauche ; m, M, W : le métal (sombre, moyen, éclat), dans les teintes des gisements (scripts/carte/gisements.py)
MINERAI = [
    '.....bbcc.......',
    '....bcMWdc......',
    '...bcMmMcdc.....',
    '...bmcbcMWc.....',
    '..abcMmbccmb....',
    '..abmmcbMcba....',
    '...aabbabba.....',
]


def minerai(metal):
    from gisements import METAUX
    pal = METAUX[metal]
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    couleurs = {'m': pal[1], 'M': pal[2], 'W': pal[4]}
    for y, rang in enumerate(MINERAI):
        for x, ch in enumerate(rang):
            if ch == '.':
                continue
            c = couleurs.get(ch)
            im.putpixel((x + 1, 7 + y), c + (255,) if c else rgb(PALETTE[ch]))
    return contour(im, rgb('#26242a'))


# un éclat de cristal (les cristaux de la montagne) : un prisme couché et un petit debout, la face gauche claire
CRISTAL = [
    '........4.......',
    '.......343......',
    '...3...232......',
    '..343..121.4....',
    '..232..121343...',
    '..121..010232...',
]


def eclat_cristal(sorte):
    from lumineux import AMETHYSTE, QUARTZ
    pal = QUARTZ if sorte == 'quartz' else AMETHYSTE
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, rang in enumerate(CRISTAL):
        for x, ch in enumerate(rang):
            if ch != '.':
                im.putpixel((x + 1, 8 + y), pal[int(ch)] + (255,))
    return contour(im, rgb('#22202c'))


def main():
    images = [dessin(d, c) for d, c in zip(DESSINS, CONTOURS)] + [grappe(), dessin(PAILLE, '#4a3010')]
    images += [dessin(POMME_DE_PIN, '#2e1a0c'), dessin(GLAND, '#2e1a0c'), dessin(POUSSE_PIN, '#173418'), dessin(POUSSE_ARBRE, '#173418')]
    images += [dessin(BOTTE, '#4a3010')]
    images += [produit(PRODUITS[k]) for k in PRODUITS]
    images += [minerai(m) for m in ('fer', 'cuivre', 'or', 'platine')]   # (18 à 21 : js/carte/nature.js MORCEAUX)
    images += [eclat_cristal(s) for s in ('quartz', 'amethyste')]       # (22, 23)
    sheet = rangee(images, 16, 16)
    sheet.save(os.path.join(ASSETS, 'ramassables.png'))
    print(f'assets/ramassables.png : {len(images)} images de 16 × 16')
    if '--apercu' in sys.argv:
        apercu(sheet, 'apercu_ramassables.png', zoom=8, fond=(106, 150, 84))


if __name__ == '__main__':
    main()
