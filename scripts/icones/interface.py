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


ROSES = ({'L': (255, 226, 232, 255), 'X': (240, 92, 130, 255), 'D': (188, 48, 96, 255)},
         {'L': (255, 240, 244, 255), 'X': (255, 150, 176, 255), 'D': (222, 92, 132, 255)})
PETIT_COEUR = ['.XX.XX.', 'XLXXXXX', 'XXXXXXD', '.XXXXD.', '..XXD..', '...D...']
BIBERON = ['................', '.......oo.......', '......oOOo......', '......oOOo......', '.....uUUUUu.....',
           '.....uuuuuu.....', '....WWWWWWWw....', '....WWWWuuWw....', '....WWWWWWWw....', '....WWWWuuWw....',
           '....WWWWWWWw....', '....WWWWuuWw....', '....WWWWWWww....', '.....wwwwww.....']


def amoureux():
    """Un grand cœur et un petit, roses tous les deux."""
    im = Image.new('RGBA', (16, 16))
    for lignes, dx, dy, tons in ((COEUR, 0, 6, ROSES[0]), (PETIT_COEUR, 8, 1, ROSES[1])):
        px = im.load()
        for y, l in enumerate(lignes):
            for x, ch in enumerate(l):
                if ch in tons:
                    px[x + dx, y + dy] = tons[ch]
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
LISTE['💕'] = amoureux
LISTE['🍼'] = lambda: grille(BIBERON)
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
        '💚': 'coeur_vert', '💞': 'coeurs', '💕': 'amoureux', '🍼': 'biberon', '🌈': 'arc_en_ciel', '😄': 'visage_rieur'}


# Le second lot : gestes, visages, objets de l'interface.
G2 = {
    '👀': ['..WWWW....WWWW..', '.WWWWWW..WWWWWW.', '.WWWkkW..WWWkkW.', '.WWWkkW..WWWkkW.', '.WWWWWW..WWWWWW.',
          '..wwww....wwww..'],
    '💪': ['......PP........', '.....PPPP.......', '.....PPQP.......', '....PPP.........', '...PPP...PPPP...',
          '..PPPPPPPPPPPP..', '..PPPPPPPPPPPQ..', '..QPPPPPPPPPQ...', '...QQQQQQQQQ....'],
    '🙋': ['.............P..', '....ttttt...PP..', '...tttttt...P...', '...PPPPPP..PP...', '...PkPPkP..P....',
          '...PPPPPP.PP....', '....PrrP..P.....', '.uuuuuuuuuu.....', 'uUUUUUUUUUu.....', 'uUUUUUUUUUu.....'],
    '✋': ['....P.P.P.......', '....P.P.P.P.....', '....P.P.P.P.....', '....PPPPPPP.....', '.P..PPPPPPP.....',
          '.PP.PPPPPPP.....', '..PPPPPPPPP.....', '...PPPPPPPQ.....', '....PPPPPQ......', '.....QQQQ.......'],
    '👆': ['......PP........', '......PP........', '......PP........', '......PPPPPP....', '....PPPPPPPPP...',
          '....PPPPPPPPP...', '....PPPPPPPPQ...', '.....PPPPPPQ....', '......QQQQQ.....'],
    '🧍': ['......tt........', '.....tttt.......', '.....PPPP.......', '.....PPPP.......', '....uuuuuu......',
          '...uuUUUUuu.....', '...P.uUUu.P.....', '.....uUUu.......', '.....vv.vv......', '.....vv.vv......',
          '.....ss.ss......'],
    '👪': ['..tt......tt....', '.tttt....tttt...', '.PPPP....PPPP...', '.PPPP.tt.PPPP...', 'uuuuuuPPMMMMMM..',
          'uUUUUUPPMnnnnM..', 'uUUUUnnnnnMnnM..', '.vv.vnMMnvMMM...'],
    '🗣': ['....ttttt.......', '...tttttttt.....', '...PPPPPttt.....', '..PPkPPPtt....W.', '.PPPPPPPPt..W...',
          '..PPPPPPP......W', '...PrrPPP...W...', '....PPPP......W.', '....uuuuuu......'],
    '🔄': ['.....uuuuu......', '...uu.....uuU...', '..u.........uU..', '..u........uuuu.', '.uuuu........u..',
          '..uu.........u..', '..u.........uu..', '...uU.....uu....', '.....uuuuu......'],
    '🍴': ['..A.A.A.....A...', '..A.A.A....AA...', '..A.A.A....AA...', '..AAAAA....AA...', '...AAA.....AA...',
          '....A......mA...', '....A.......A...', '....m.......m...', '....m.......m...', '....D.......D...'],
    '🌹': ['.....rrRr.......', '....rRqRRr......', '....rqRqRr......', '....rRRqrr......', '.....rrrr.......',
          '......G..gG.....', '...gG.G.gGh.....', '...gGGG.........', '......G.........', '......G.........'],
    '🏛': ['.......AA.......', '.....AAAAAA.....', '...AAAAAAAAAA...', '..mmmmmmmmmmmm..', '...A.A..A..A....',
          '...A.A..A..A....', '...A.A..A..A....', '...A.A..A..A....', '..mmmmmmmmmmmm..', '.DDDDDDDDDDDDDD.'],
    '🪁': ['.......n........', '......nMn.......', '.....nMMMn......', '....nMMyMMn.....', '.....nMyMn......',
          '......nyn.......', '.......y........', '.......t........', '........t.......', '.......t.r......',
          '........t.......'],
    '🎊': ['...y..r...u.....', '.r..u...y..r....', '...TTTTTTTT.....', '..TrrrrrrrrT....', '..TyyyyyyyyT....',
          '..TuuuuuuuuT....', '...TTTTTTTT.....'],
    '☁': ['......WWW.......', '....WWWWWWW.....', '...WWWWWWWWWW...', '.WWWWWWWWWWWWWW.', '.WwwwwwwwwwwwwW.',
          '..xxxxxxxxxxxx..'],
    '🚩': ['..trrrrrrr......', '..tRRRRRRRr.....', '..tRRRRRRr......', '..trrrrrr.......', '..t.............',
          '..t.............', '..t.............', '..t.............', '.sss............'],
    '🧽': ['....yyyyyyyy....', '...YYyYYyYYy....', '...YyYYYYyYz....', '...yYYyYYYyz....', '...GGGGGGGGh....',
          '...hhhhhhhhh....'],
    '🏫': ['.......y........', '......rrr.......', '.....rrrrr......', '....rrrrrrr.....', '...EEEEEEEEE....',
          '...ETTEEETTE....', '...ETTEEETTE....', '...EEEEtEEEE....', '...EEEEtEEEE....', '...sssssssss....'],
    '🎹': ['.kkkkkkkkkkkkkk.', '.kWkWkWWkWkWkWk.', '.kWkWkWWkWkWkWk.', '.kWkWkWWkWkWkWk.', '.kWWWWWWWWWWWWk.',
          '.kWWWWWWWWWWWWk.', '.kkkkkkkkkkkkkk.'],
    '🪷': ['.......M........', '......nMn.......', '...n..nMn..n....', '...nM.nMn.Mn....', '....nMnMnMn.....',
          '..nnMMMMMMMnn...', '...nnnnnnnnn....', '..GGgGGGGgGGG...', '.uuUuuuuuuUuuu..'],
    '⛰': ['.......W........', '......WWx.......', '.....WxmmA......', '....mmDmmmA.....', '...mDmmmDmmA....',
          '..mmmmDmmmmmA...', '.mDmmmmmmDmmmA..', 'mmmmmmmmmmmmmmmA'],
    '🥪': ['...........E....', '.........EEE....', '.......EEEEE....', '.....EEEEEEE....', '...EEEEEEEEE....',
          '.GGgGGgGGgGG....', '.rrrRrrrRrrr....', '.yyyyyyyyyyy....', '.TTTTTTTTTTT....'],
    '🧳': ['......ssss......', '.....s....s.....', '..tttttttttttt..', '..tTTTTTTTTTTt..', '..tTTyTTTTyTTt..',
          '..tTTTTTTTTTTt..', '..tTTTTTTTTTTt..', '..tTTyTTTTyTTt..', '..tttttttttttt..'],
    '🏕': ['.......r........', '.......t........', '......OoO.......', '.....OOooo......', '....OOOkooo.....',
          '...OOOkkkooo....', '..OOOOkkkoooo...', 'GGGGGGGGGGGGGGG.'],
    '💦': ['...U.......U....', '..UuU.....UuU...', '..uuu.....uuu...', '...u...U...u....', '......UuU.......',
          '......uuu.......', '.......u........'],
    '🧹': ['...........t....', '..........t.....', '.........t......', '........t.......', '.......t........',
          '.....yyy........', '....yYyyy.......', '...yYyYyyz......', '..yYyYyyzz......', '..yyyyzzz.......'],
    '🌟': ['.......Y........', '.......Y........', '......YYY.......', '.YYYYYYyYYYYYY..', '...YYyyyyyYY....',
          '....YyyzyyY.....', '....YyzYzyY.....', '...YyY...YyY....', '...Y.......Y....'],
    '🗓': ['..k.k.k.k.k.....', '.rrrrrrrrrrrr...', '.WWWWWWWWWWWW...', '.WkWkWkWkWkWW...', '.WWWWWWWWWWWW...',
          '.WkWkWkWrWkWW...', '.WWWWWWWWWWWW...', '.WkWkWkWkWWWW...', '.xxxxxxxxxxxx...'],
    '💤': ['.........uuuu...', '...........u....', '..........u.....', '.........uuuu...', '....uuu.........',
          '.....u..........', '....uuu.........', 'uu..............', '.u..............', 'uu..............'],
    '📤': ['.......G........', '......GGG.......', '.....GGGGG......', '.......G........', '.......G........',
          '..T....G....T...', '..TTTTTTTTTTT...', '..TtttttttttT...'],
    '📥': ['.......G........', '.......G........', '.......G........', '.....GGGGG......', '......GGG.......',
          '..T....G....T...', '..TTTTTTTTTTT...', '..TtttttttttT...'],
    '🎯': ['....rrrrrr......', '..rrWWWWWWrr....', '.rWWrrrrrrWWr...', '.rWrrWWWWrrWr...', '.rWrWWrrWWrWr...',
          '.rWrWWrrWWrWr...', '.rWrrWWWWrrWr...', '.rWWrrrrrrWWr...', '..rrWWWWWWrr....', '....rrrrrr......'],
    '🖋': ['............kk..', '...........kkk..', '..........kkk...', '.........kkk....', '........kAk.....',
          '.......AAA......', '......AAm.......', '.....AAm........', '....Am..........', '...D............'],
    '🎄': ['.......y........', '......GgG.......', '.....GgGgG......', '......GrG.......', '....GgGgGgG.....',
          '...GgGuGgGgG....', '.....GgGyG......', '...GgGgGgGgGg...', '..GgGrGgGgGuGG..', '.......t........',
          '.....rrrrr......'],
    '🗜': ['..mmmmmmmmmm....', '..mAAAAAAAAm....', '..mA......Am....', '..mA......Am....', '..mA..AAAAAm....',
          '..mA..AmmmAm....', '..mA......Am....', '..mAAAAAAAAmm...', '..mmmmmmmmmmDDD.'],
    '🖼': ['.yyyyyyyyyyyyyy.', '.yzzzzzzzzzzzzy.', '.yzUUUUUUUWUUzy.', '.yzUUUUUUUUUUzy.', '.yzUUUGUUUUUUzy.',
          '.yzUUGGGUUGUUzy.', '.yzGGGGGGGGGGzy.', '.yzzzzzzzzzzzzy.', '.yyyyyyyyyyyyyy.'],
    '🔓': ['.........AAAA...', '........A....A..', '........A....A..', '........A.......', '..yyyyyyyyy.....',
          '..yYYYYYYYz.....', '..yYYYkYYYz.....', '..yYYYkYYYz.....', '..yYYYYYYYz.....', '..zzzzzzzzz.....'],
    '🐎': ['..........tt....', '.........tTTt...', '........tTkTT...', '.......tTTTTTs..', '..tTTTTTTTt.ss..',
          '.tTTTTTTTTt.....', '.tTTTTTTTTt.....', '.t.tT..tTt......', '...tT...tT......', '...s.....s......'],
    '🔊': ['.....k..........', '....kk....u.....', '.kkkAk.u...u....', '.kAAAk..u..u....', '.kAAAk..u..u....',
          '.kkkAk.u...u....', '....kk....u.....', '.....k..........'],
    '🔇': ['.....k..........', '....kk..........', '.kkkAk..r...r...', '.kAAAk...r.r....', '.kAAAk....r.....',
          '.kAAAk...r.r....', '.kkkAk..r...r...', '....kk..........', '.....k..........'],
    '🎵': ['.....kkkkkk.....', '.....kkkkkk.....', '.....k....k.....', '.....k....k.....', '.....k....k.....',
          '...kkk..kkk.....', '..kkkk.kkkk.....', '...kk...kk......'],
    '🎼': ['.wwwwwwwwwwwwww.', '.KKKKKKKKKKKKKK.', '.WWWWWWWWWWkWWW.', '.KKKKKKKKKKkKKK.', '.WWWWWWWWWWkWWW.',
          '.KKKKKKKKkkkKKK.', '.WWWWWWWWkkkWWW.', '.KKKKKKKKKKKKKK.', '.wwwwwwwwwwwwww.'],
    '🧈': ['....YYYYYYYY....', '...YYYYYYYYYy...', '..YYYYYYYYYYyy..', '..yyyyyyyyyyyz..', '..yyyyyyyyyyz...',
          '..WWWWWWWWWWWw..', '..xxxxxxxxxxxx..'],
    '🚚': ['.rrrrrrrr.......', '.rRRRRRRr.uuu...', '.rRRRRRRr.uWUu..', '.rRRRRRRr.uuuuu.', '.rrrrrrrrruuuuu.',
          '..kk......kk....', '.kAk.....kAk....', '..kk......kk....'],
    '🏷': ['......yyyyyyyy..', '.....yYYYYYYYy..', '....yYYkYYYYYy..', '...yYYYYYYYYYy..', '....yYYYYYYYYy..',
          '.....yYYYYYYYy..', '......zzzzzzzz..'],
    '💼': ['......ssss......', '.....s....s.....', '..tttttttttttt..', '..tTTTTTTTTTTt..', '..tTTTTyyTTTTt..',
          '..tttttttttttt..', '..tTTTTTTTTTTt..', '..tTTTTTTTTTTt..', '..tttttttttttt..'],
    '🧩': ['................', '....gggg........', '....gGGGh.......', '.....gGh........', '.ggggGGGgggh....',
          '.gGGGGGGGGGh....', '.gGGGGGGGGGh....', '....gGGGGGGhgg..', '...gGGGGGGGGGGh.', '....gGGGGGGhhh..',
          '.gGGGGGGGGGh....', '.gGGGGGGGGGh....', '.hhhhhhhhhhh....'],
}
LISTE.update({e: (lambda g=g: grille(g)) for e, g in G2.items()})

YEUX = [(5, 6, 'k'), (5, 7, 'k'), (10, 6, 'k'), (10, 7, 'k')]
FERMES = [(4, 7, 'k'), (5, 6, 'k'), (6, 7, 'k'), (9, 7, 'k'), (10, 6, 'k'), (11, 7, 'k')]
TRISTES = [(4, 6, 'k'), (5, 7, 'k'), (6, 7, 'k'), (9, 7, 'k'), (10, 7, 'k'), (11, 6, 'k')]
SOURIRE = [(5, 10, 'q'), (6, 11, 'q'), (7, 11, 'q'), (8, 11, 'q'), (9, 11, 'q'), (10, 10, 'q')]
MOUE = [(5, 11, 'q'), (6, 10, 'q'), (7, 10, 'q'), (8, 10, 'q'), (9, 10, 'q'), (10, 11, 'q')]
DROITE = [(6, 11, 'q'), (7, 11, 'q'), (8, 11, 'q'), (9, 11, 'q')]
ROND = [(7, 10, 'q'), (8, 10, 'q'), (6, 11, 'q'), (9, 11, 'q'), (7, 12, 'q'), (8, 12, 'q'), (7, 11, 'k'), (8, 11, 'k')]
GRANDS = [(4, 6, 'W'), (5, 6, 'k'), (6, 6, 'W'), (4, 7, 'W'), (5, 7, 'k'), (6, 7, 'W'), (9, 6, 'W'), (10, 6, 'k'),
          (11, 6, 'W'), (9, 7, 'W'), (10, 7, 'k'), (11, 7, 'W')]
EN_HAUT = [(4, 6, 'W'), (5, 6, 'k'), (6, 6, 'W'), (4, 7, 'W'), (5, 7, 'W'), (6, 7, 'W'), (9, 6, 'W'), (10, 6, 'k'),
           (11, 6, 'W'), (9, 7, 'W'), (10, 7, 'W'), (11, 7, 'W')]
VISAGES = {
    '🥰': (FERMES, SOURIRE, True, None, [(1, 3, 'r'), (2, 3, 'r'), (1, 4, 'r'), (13, 2, 'r'), (14, 2, 'r'), (14, 3, 'r')]),
    '🤢': (YEUX, MOUE, False, ('g', 'G', 'h'), []),
    '😔': (TRISTES, MOUE, False, None, []),
    '🙄': (EN_HAUT, DROITE, False, None, []),
    '😜': ([(4, 7, 'k'), (5, 7, 'k'), (6, 7, 'k'), (10, 6, 'k'), (10, 7, 'k')], SOURIRE, False, None,
          [(8, 12, 'R'), (9, 12, 'R'), (8, 13, 'r')]),
    '😮': (YEUX, ROND, False, None, []),
    '☺': (FERMES, SOURIRE[1:-1], True, None, []),
    '🤫': (YEUX, DROITE, False, None, [(7, 9, 'Q'), (7, 10, 'P'), (7, 11, 'P'), (7, 12, 'P'), (7, 13, 'P'), (8, 13, 'Q')]),
    '😠': (YEUX, MOUE, False, ('O', 'o', 'p'),
          [(4, 5, 'k'), (5, 5, 'k'), (6, 6, 'k'), (9, 6, 'k'), (10, 5, 'k'), (11, 5, 'k')]),
    '😨': (GRANDS, ROND, False, None, [(x, y, 'u') for x in range(5, 11) for y in (2, 3)]),
    '😢': (YEUX, MOUE, False, None, [(4, 9, 'U'), (4, 10, 'u')]),
}


def visage2(yeux, bouche, joues, teinte, autour):
    clair, moyen, sombre = teinte or ('Y', 'y', 'z')
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    for y in range(16):
        for x in range(16):
            if math.hypot(x - 7.5, y - 8) <= 6.6:
                lum = (x - 7.5) * 0.5 + (y - 8) * 0.7
                px[x, y] = P[clair if lum < -2.5 else moyen if lum < 3 else sombre]
    for x, y, c in yeux + bouche + ([(4, 10, 'Q'), (11, 10, 'Q')] if joues else []) + autour:
        px[x, y] = P[c]
    return graines.contour(im)


LISTE.update({e: (lambda v=v: visage2(*v)) for e, v in VISAGES.items()})
NOMS.update({
    '👀': 'yeux', '💪': 'biceps', '🙋': 'main_levee', '✋': 'main', '👆': 'index', '🧍': 'debout', '👪': 'famille',
    '🗣': 'parole', '🔄': 'recommencer', '🍴': 'couverts', '🌹': 'rose', '🏛': 'monument', '🪁': 'cerf_volant',
    '🎊': 'confettis', '☁': 'nuage', '🚩': 'drapeau', '🧽': 'eponge', '🏫': 'ecole', '🎹': 'clavier', '🪷': 'lotus',
    '⛰': 'montagne', '🥪': 'sandwich', '🧳': 'valise', '🏕': 'camping', '💦': 'gouttes', '🧹': 'balai',
    '🌟': 'etoile_brillante', '🗓': 'calendrier', '💤': 'sommeil', '📤': 'envoyer', '📥': 'recevoir', '🎯': 'cible',
    '🖋': 'plume', '🎄': 'sapin_noel', '🗜': 'serre_joint', '🖼': 'tableau', '🔓': 'ouvert', '🐎': 'cheval',
    '🔊': 'son', '🔇': 'muet', '🎵': 'musique', '🎼': 'partition', '🧈': 'beurre', '🚚': 'camion', '🏷': 'etiquette',
    '💼': 'mallette', '🧩': 'puzzle', '🥰': 'visage_amoureux', '🤢': 'visage_malade', '😔': 'visage_triste', '🙄': 'visage_agace',
    '😜': 'visage_farceur', '😮': 'visage_surpris', '☺': 'visage_doux', '🤫': 'visage_chut', '😠': 'visage_fache',
    '😨': 'visage_peur', '😢': 'visage_larme'})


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
