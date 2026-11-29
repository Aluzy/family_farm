#!/usr/bin/env python3
"""Les icônes de l'interface (boutons, onglets, messages, aide) qui n'avaient pas de dessin : 16 × 16 dans
assets/icones/, leur emoji dans icones.json. Même style que les objets (scripts/icones/objets.py).

    python3 scripts/icones/interface.py      puis : python3 scripts/icones/build.py
"""
import json
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import graines  # noqa: E402
import objets  # noqa: E402

ICONES = objets.ICONES
P = objets.P

G = {
    '🌐': ['................', '.....uuuuuu.....', '...uUUuuUUuu....', '..uUuGGuuUGuu...', '..UuGGGuuuGGu...',
          '.uUuGGuuuGGGuu..', '.uUuuGuuuuGGuu..', '.uuuuuuGGuuuuu..', '.uuGGuuGGGuuuu..', '.uuGGGuuGGuuvu..',
          '..uuGGuuuuuvv...', '..vuuuuuuuvvv...', '...vvvuuvvvv....', '.....vvvvvv.....'],
    '⚓': ['................', '.......AA.......', '......A..A......', '.......AA.......', '....AAAAAAAA....',
          '.......Am.......', '.......Am.......', '.......Am.......', '.......Am.......', '.A.....Am.....A.',
          '.Am....Am....Am.', '..Am...Am...Am..', '...AmmmAmmmmm...', '.....mmmmmm.....'],
    '🏝': ['................', '.....G.GG.......', '...GGgGGgGG.....', '..G..GtgG..G....', '.......t........',
          '.......t........', '.......t........', '......t.........', '....EEtEEE......', '..EEEEEEEEEE....',
          'uUuEEEEEEEEEEuUu', 'uuuuuuuuuuuuuuuu', '.uUuuuUuuuUuuuU.'],
    '🎁': ['................', '....y....y......', '.....y..y.......', '......yy........', '..rrrrryrrrrr...',
          '..rRRRRyRRRRr...', '..qqqqqyqqqqq...', '...rRRRyRRRr....', '...rRRRyRRRr....', '...rRRRyRRRr....',
          '...rRRRyRRRr....', '...qqqqzqqqq....'],
    '👥': ['................', '.........mmm....', '....uuu.mAAAm...', '...uUUUu.mAAm...', '...uUUUumAAm....',
          '....uuu..mmm....', '..uuuuuuu.mmmm..', '.uUUUUUUUumAAm..', '.uUUUUUUUumAAAm.', '.uUUUUUUUu.mmmm.'],
    '🎨': ['................', '....TTTTTT......', '..TTTrrTTTTT....', '.TTuuTTTTyyTT...', '.TTuuTTTTyyTTT..',
          '.TTTTTTTTTTTTT..', '.TTGGTT...TTT...', '.TTGGTT....TT...', '..TTTTTT..TMMT..', '...TTTTTTTTMMT..',
          '....tttttttttt..'],
    '🧻': ['................', '................', '...wWWWWWWWw....', '..wWMWWMWWMWw...', '..WWWWWWWWWWWxx.',
          '..WMWWMWWMWWWxwx', '..WWWWWWWWWWWxx.', '..WWMWWMWWMWW...', '..wWWWWWWWWWw...', '...xxxxxxxxx....'],
    '💾': ['................', '..vvvvvvvvvvvv..', '..vuuWWWWWWuuv..', '..vuuWWWWWWuuv..', '..vuuWWWWWWuuv..',
          '..vuuuuuuuuuuv..', '..vuuAAAAAAuuv..', '..vuuAmmAAAuuv..', '..vuuAmmAAAuuv..', '..vvvvvvvvvvvv..'],
    '🤝': ['................', '................', '..PPP......PPP..', '.PPPPP....PPPPP.', '.PQPPPPPPPPPPQP.',
          '..QPPQPPQPPPPQ..', '...QPPQPPQPPQ...', '....QPPPPPPQ....', '.....QQQQQQ.....'],
    '⛴': ['................', '.......rr.......', '.......qq.......', '....WWWWWWW.....', '....WuWuWuW.....',
          '..WWWWWWWWWWW...', '.rrrrrrrrrrrrrr.', '..qqqqqqqqqqqq..', '.uUuuUuuUuuUuuU.'],
    '📏': ['................', '................', '................', '.yyyyyyyyyyyyyy.', '.YkYkYkYkYkYkYy.',
          '.YkYYYkYYYkYYYy.', '.YYYYYYYYYYYYYy.', '.zzzzzzzzzzzzzz.'],
    '🌷': ['................', '.....n.M.n......', '.....nMMMn......', '.....nMMMn......', '.....nMMnn......',
          '......nNn.......', '.......G........', '...gG..G........', '...gGG.G..Gg....', '....gGGG.GGg....',
          '.......GGG......', '.......G........'],
    '📌': ['................', '.......rr.......', '......rRRr......', '......rRRr......', '.....rrRRrr.....',
          '....qqqqqqqq....', '.......m........', '.......m........', '.......m........', '.......D........'],
    '👶': ['................', '.....PPPPP......', '....PPPPPPP.....', '...PPkPPPkPP....', '...PPPPPPPPP....',
          '...PQPPPPPQP....', '....PPPrPPP.....', '.....PPPPP......', '......wWw.......', '....wWWWWWw.....'],
    '🛞': ['................', '.....ssssss.....', '...sTTTTTTTTs...', '..sTs..t..sTs...', '..sT.s.t.s.Ts...',
          '.sT...sts...Ts..', '.sTtttsDsttTTs..', '.sT...sts...Ts..', '..sT.s.t.s.Ts...', '..sTs..t..sTs...',
          '...sTTTTTTTTs...', '.....ssssss.....'],
    '🟫': ['................', '..tttttttttttt..', '..tTTTTTTTTTTt..', '..tTTTTTTTTTTs..', '..tTTTTTTTTTTs..',
          '..tTTTTTTTTTTs..', '..tTTTTTTTTTTs..', '..tTTTTTTTTTTs..', '..tTTTTTTTTTTs..', '..tTTTTTTTTTTs..',
          '..tTTTTTTTTTTs..', '..ssssssssssss..'],
    '📊': ['................', '.kkkkkkkkkkkkkk.', '.kWWWWWWWWWWWWk.', '.kWWWWWWWWWuWWk.', '.kWWWWWrWWWuWWk.',
          '.kWWWWWrWWWuWWk.', '.kWWyWWrWWWuWWk.', '.kWWyWWrWGWuWWk.', '.kWWyWWrWGWuWWk.', '.kkkkkkkkkkkkkk.'],
    '🎲': ['................', '...WWWWWWWWW....', '..WWWWWWWWWWw...', '..WkWWWWWWWkw...', '..WWWWWWWWWWw...',
          '..WWWWWkWWWWw...', '..WWWWWWWWWWw...', '..WkWWWWWWWkw...', '..WWWWWWWWWWw...', '...xxxxxxxxx....'],
    '🌫': ['................', '..wwwwwwwww.....', '................', '....xxxxxxxxxxx.', '................',
          '.wwwwwwwwwww....', '................', '...xxxxxxxxxx...', '................', '.....wwwwwwwww..'],
    '🏭': ['................', '..DD......DD....', '..mm......mm....', '..mm..x...mm....', '..AA.....wAA....',
          '..AA..A..AAA....', '..AAAAAAAAAAAA..', '..ArrArrArrAAA..', '..AAAAAAAAAAAA..', '..AmmAmmAmmAkk..',
          '..AAAAAAAAAAkk..'],
    '💭': ['................', '...WWWWWWWW.....', '..WWWWWWWWWW....', '.WWWWWWWWWWWW...', '.WWWWWWWWWWWW...',
          '..WWWWWWWWWW....', '...WWWWWWWW.....', '.....WW.........', '....WW..........', '...W............'],
    '🧑': ['................', '.....ttttt......', '....tttttt......', '....PPPPPPt.....', '....PkPPkPt.....',
          '....PPPPPP......', '.....PrrP.......', '......PP........', '...uuuuuuuu.....', '..uUUUUUUUUu....',
          '..uUUUUUUUUu....'],
    '🪧': ['................', '..TTTTTTTTTTTT..', '..TEEEEEEEEEET..', '..TEttEttttEET..', '..TEEEEEEEEEET..',
          '..tttttttttttt..', '.......tT.......', '.......tT.......', '.......tT.......', '......GtTG......'],
    '💡': ['................', '......YYYY......', '.....YYYYYY.....', '....YYyYYYYY....', '....YYyYYYYY....',
          '....YyYYYYyY....', '.....YyYYyY.....', '......yYYy......', '......AmAm......', '......mAmA......',
          '.......mm.......'],
    '👍': ['................', '.......PP.......', '......PPP.......', '......PPQ.......', '..QQ..PPQ.......',
          '..uQPPPPPPPP....', '..uQPPPPPPPPQ...', '..uQPPPPPPPPQ...', '..uQPPPPPPPQ....', '..uQ.PPPPPPQ....',
          '.....QQQQQQ.....'],
    '🛋': ['................', '................', '...nnnnnnnnnn...', '..nMMMMMMMMMMn..', '..nMMMMMMMMMMn..',
          'nnnnnnnnnnnnnnnn', 'nMnMMMMMMMMMMnMn', 'nMnMMMMMMMMMMnMn', 'nNnNNNNNNNNNNnNn', '.t............t.'],
    '👛': ['................', '......yyyy......', '.....y....y.....', '...nnnnnnnnnn...', '..nMMMMMMMMMMn..',
          '..nMMMMyyMMMMn..', '..nMMMMMMMMMMn..', '..nNNNNNNNNNNn..', '...nnnnnnnnnn...'],
}
COEURS = {'💛': ('Y', 'y', 'z'), '💚': ('g', 'G', 'h')}
COEUR = ['..XXX..XXX..', '.XLXXXXXXXX.', '.XXXXXXXXXX.', '.XXXXXXXXXD.', '..XXXXXXXD..', '...XXXXXD...',
         '....XXXD....', '.....XD.....']


def grille(lignes, dy=0):
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    h = len(lignes)
    dy = dy if dy else max(0, (15 - h) // 2 + 1)   # (centrée en hauteur)
    for y, ligne in enumerate(lignes):
        for x, ch in enumerate(ligne[:16]):
            if ch in P and 0 <= y + dy < 16:
                px[x, y + dy] = P[ch]
    return graines.contour(im)


def coeur(clair, moyen, sombre, dx=2, dy=4, im=None):
    lignes = [l.replace('L', clair).replace('X', moyen).replace('D', sombre) for l in COEUR]
    im = im or Image.new('RGBA', (16, 16))
    px = im.load()
    for y, l in enumerate(lignes):
        for x, ch in enumerate(l):
            if ch in P and 0 <= x + dx < 16:
                px[x + dx, y + dy] = P[ch]
    return im


def deux_coeurs():
    im = coeur('M', 'n', 'N', dx=0, dy=2)
    im.alpha_composite(graines.contour(coeur('R', 'r', 'q', dx=5, dy=7)))
    return graines.contour(im)


def arc_en_ciel():
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    bandes = ['r', 'o', 'y', 'G', 'u', 'l']
    for y in range(16):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 13)
            k = int(7.5 - d)
            if 0 <= k < len(bandes) and y <= 13:
                px[x, y] = P[bandes[len(bandes) - 1 - k]]
    return graines.contour(im)


def visage(yeux, bouche, joues=False):
    """Un visage rond, jaune, éclairé en haut à gauche ; `yeux` et `bouche` : [(x, y, lettre)]."""
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    for y in range(16):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 8)
            if d <= 6.6:
                lum = (x - 7.5) * 0.5 + (y - 8) * 0.7
                px[x, y] = P['Y' if lum < -2.5 else 'y' if lum < 3 else 'z']
    for x, y, c in yeux + bouche + ([(4, 10, 'Q'), (11, 10, 'Q')] if joues else []):
        px[x, y] = P[c]
    return graines.contour(im)


def retourne(im):
    return im.transpose(Image.FLIP_TOP_BOTTOM)


LISTE = {e: (lambda g=g: grille(g)) for e, g in G.items()}
LISTE.update({e: (lambda c=c: graines.contour(coeur(*c))) for e, c in COEURS.items()})
LISTE['💞'] = deux_coeurs
LISTE['🌈'] = arc_en_ciel
LISTE['👎'] = lambda: retourne(grille(G['👍']))
LISTE['😄'] = lambda: visage([(5, 6, 'k'), (10, 6, 'k'), (5, 7, 'k'), (10, 7, 'k')],
                             [(4, 9, 'q'), (11, 9, 'q'), (5, 10, 'q'), (6, 11, 'q'), (7, 11, 'r'), (8, 11, 'r'),
                              (9, 11, 'q'), (10, 10, 'q'), (6, 10, 'W'), (7, 10, 'W'), (8, 10, 'W'), (9, 10, 'W')],
                             joues=True)
NOMS = {'🌐': 'globe', '⚓': 'ancre', '🏝': 'ile', '🎁': 'cadeau', '👥': 'personnes', '🎨': 'palette',
        '🧻': 'rouleau_papier', '💾': 'enregistrer', '🤝': 'poignee_main', '⛴': 'bac', '📏': 'regle', '🌷': 'tulipe',
        '📌': 'punaise', '👶': 'bebe', '🛞': 'roue', '🟫': 'carre_brun', '📊': 'graphique', '🎲': 'de',
        '🌫': 'brouillard', '🏭': 'usine', '💭': 'pensee', '🧑': 'personne', '🪧': 'pancarte', '💡': 'ampoule',
        '👍': 'pouce_haut', '👎': 'pouce_bas', '🛋': 'canape', '👛': 'porte_monnaie', '💛': 'coeur_jaune',
        '💚': 'coeur_vert', '💞': 'coeurs', '🌈': 'arc_en_ciel', '😄': 'visage_rieur'}


def main():
    chemin = os.path.join(ICONES, 'icones.json')
    table = json.load(open(chemin, encoding='utf8'))
    for emoji, dessin in LISTE.items():
        fichier = f'ui_{NOMS[emoji]}.png'
        dessin().save(os.path.join(ICONES, fichier))
        table[emoji] = fichier
    json.dump(table, open(chemin, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'{len(LISTE)} icônes de l\'interface')


if __name__ == '__main__':
    main()
