#!/usr/bin/env python3
"""Les icônes des objets qui n'ont ni dessin à eux ni dessin de la carte (matériaux, plats, viandes, fleurs,
ensembles de meubles), en 16 × 16 dans assets/icones/ ; leur emoji (une suite à eux) dans icones.json et
data/items.json (un plat : data/recipes.json). Même style que les graines (scripts/icones/graines.py) : contour d'un pixel, lumière en haut à
gauche ; un plant se range dans un sachet, comme une graine.

    python3 scripts/icones/objets.py      puis : node scripts/build-data.mjs ; python3 scripts/icones/build.py
"""
import json
import os
import re
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import graines  # noqa: E402

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ICONES = os.path.join(RACINE, 'assets', 'icones')
DONNEES = [os.path.join(RACINE, 'data', f) for f in ('items.json', 'recipes.json')]   # (un plat : recipes.json)

P = dict(graines.P)
P.update({k: graines._hex(v) for k, v in {
    'A': '#d6dde6', 'm': '#9aa4b2', 'D': '#5b6472',              # le métal
    'C': '#d6e8a0',                                              # les cônes du houblon
    'B': '#e8b060', 'b': '#b06c2c', 'v': '#6a3a18',              # le rôti, la croûte
    'F': '#ee9a86', 'f': '#bc5a4e', 'j': '#7a2e2a',              # la viande
    'L': '#c9adf2', 'l': '#8c66cc',
}.items()})

ENSEMBLE = ['................', '................', '................', '....EEEErEEEE...', '...EEEEErEEEEE..',
            '..EEEEEErEEEEEE.', '..TTTTTTrTTTTTT.', '..TTTTTTrTTTTTT.', '..rrrrrrrrrrrrr.', '..TTTTTTrTTTTTt.',
            '..TTTTTTrTTTTTt.', '..tttttttttttts.', '................', '................', '................',
            '................']
# l'emblème de l'ensemble, sur son couvercle (colonnes 1 à 8, rangées 0 à 6)
EMBLEMES = {
    'chalet': ['...W....', '..WWx...', '.WxmmA..', '.mmDmmA.', 'mDmmDmmA', '........', '........'],
    'cottage': ['..rRr...', '.rRRqr..', '.rqRRr..', '..rrr...', '...G.g..', '..gG.G..', '...G....'],
    'fee': ['...Y....', '..YYY...', 'YYYzYYY.', '.YzYzY..', '.Y...Y..', '...M....', '...n....'],
    'mer': ['..oOoO..', '.OoOoOo.', 'oOoOoOoO', '.oOoOoO.', '..pOpO..', '..pppp..', '........'],
}

DESSINS = {
    'ail_ours': ['................', '.......W.W......', '......WWYWW.....', '.......WWW......', '........G.......',
                 '..g.....G....g..', '..gG....G...gG..', '..gGg...G..gGg..', '...gGg..G.gGg...', '...gGGg.GgGGg...',
                 '....gGGgGGGg....', '....gGGGGGGg....', '.....gGGGGh.....', '......hGGh......', '.......hh.......',
                 '................'],
    'houblon': ['................', '..ttttttttt.....', '....t....t......', '...gCg..gCg.....', '..gCCCg.CCCg..G.',
                '..CgCgC.gCgC.GgG', '..gCgCg.CgCg.GgG', '..CgCgC..gCg..h.', '...gCg....C.....', '....C...........',
                '................', '................', '................', '................', '................',
                '................'],
    'faisselle': ['................', '................', '................', '.....WWWWW......', '...WWWWWWWWw....',
                  '..wWWWWWWWWwx...', '..AAAAAAAAAAA...', '..AmAmAmAmAmA...', '...AAmAAmAAA....', '...mAAmAAmAm....',
                  '....AAAmAAA.....', '....mAAAAAm.....', '.....mmmmm......', '................', '................',
                  '................'],
    'coquille': ['................', '................', '.....oOoOoOo....', '...oOoOoOoOoOo..', '..oOoOoOoOoOoOo.',
                 '..OoOoOoOoOoOoO.', '..oOoOoOoOoOoOo.', '...oOoOoOoOoOo..', '....oOoOoOoOo...', '.....oOoOoOo....',
                 '......pOpOp.....', '.....pppppp.....', '.....pp..pp.....', '................', '................',
                 '................'],
    'fil': ['................', '................', '.....nMMMn......', '...nMnnMMnMn....', '..nMMnMMnnMMn...',
            '..MnnMMnMMnnM...', '.nMMnnMMnnMMnn..', '.nMnMMnnMMnMMn..', '.nnMMnnMMnnMNn..', '..nnMnMMnMMNN...',
            '..NnnMMnnMNN....', '...NNnnNNN.M....', '.....NNN....M...', '.............MM.', '................',
            '................'],
    'hibiscus': ['................', '......rRr.......', '.....rRRRr..rr..', '..rr.rRRRrrRRr..', '.rRRrrRRrrRRRr..',
                 '.rRRRrqyqrRRr...', '..rRRRqyYyqr....', '...rrqyYzy......', '..rRRrqrqrRr....', '.rRRRrr.rRRRr...',
                 '.rRRr....rRRr...', '..rr......rr....', '................', '................', '................',
                 '................'],
    'tomme_cave': ['................', '................', '................', '....wxwxwxwx....', '..xwxwxwxwxwYY..',
                   '.wxwxwxwxwxYYYy.', '.xwxwxwxwxYYYyy.', '.KxKxKxKxKYyyyz.', '.xKxKxKxKxYyyz..', '.KxKxKxKxKyyz...',
                   '..KKKKKKKKzz....', '................', '................', '................', '................',
                   '................'],
    'poivrons_farcis': ['................', '................', '......G.........', '.....hG....G....', '...rrrrr..hG....',
                        '..rbBbBbr.rrrrr.', '..rBbBbBrrbBbBbr', '..rbBbBbrrBbBbBr', '..qrrrrrqrbBbBbr',
                        '...qqqqq.qrrrrrq', 'wwwwwwwwwwqqqqqw', '.xwwwwwwwwwwwwx.', '..xxxxxxxxxxxx..',
                        '................', '................', '................'],
    'poulet_roti_ail': ['................', '................', '.....BBBB.......', '...BBBBBBBB.....', '..BBBbBBBBBBW...',
                        '.BBBbbBBBBbBBW..', '.BBbBBBBBBbbBW..', '.bBBBBBBBBBbb...', '..bbBBBBBBbbv.WW',
                        '...vbbbbbbvv.WwW', 'wwwwwwwwwwwwwwww', '.xwwwwwwwwwwwwx.', '..xxxxxxxxxxxx..',
                        '................', '................', '................'],
    'ragout': ['................', '....W...W.......', '.....W...W......', '....W...W.......', '................',
               '..BbfbBfbBbfB...', '.bfBbFfbBfFbBb..', '.ttttttttttttt..', '.tTTTTTTTTTTTt..', '..tTTTTTTTTTt...',
               '...tttttttttt...', '.....ssssss.....', '................', '................', '................',
               '................'],
    'roti_boeuf': ['................', '................', '................', '...bbbbbbb......', '..bBBBBBBBb.....',
                   '.bBffffffBbFb...', '.bfFFffFFfbFfb..', '.bffFFFFffbfFb..', '.vbbbbbbbbvbFb..', '..vvvvvvvv.vbv..',
                   '.TTTTTTTTTTTTTT.', '.tttttttttttttt.', '................', '................', '................',
                   '................'],
    'charniere': ['................', '................', '..AAAAA.AAAAA...', '..AmAmA.AmAmA...', '..AAAAADAAAAA...',
                  '..AmAAADAAAmA...', '..AAAAADAAAAA...', '..AAAAADAAAAA...', '..AmAAADAAAmA...', '..AAAAADAAAAA...',
                  '..AmAmA.AmAmA...', '..AAAAA.AAAAA...', '................', '................', '................',
                  '................'],
    'charrette': ['................', '................', '................', '..TTTTTTTTTT....', '..tTtTtTtTtT....',
                  '..TTTTTTTTTTttt.', '..ssssssssss...t', '....sTTTs.......', '...sTsTsTs......', '...TsDsDsT......',
                  '...sTsTsTs......', '....sTTTs.......', '................', '................', '................',
                  '................'],
    'clous': ['................', '.AAA............', '..Am............', '...Am......AAA..', '....Am......mA..',
              '.....Am....mA...', '......Am..mA....', '.......Dm.D.....', '................', '..AAAAAAAAAAm...',
              '..mmmmmmmmmmD...', '................', '................', '................', '................',
              '................'],
    'lame': ['................', '............AA..', '...........AWA..', '..........AWm...', '.........AWm....',
             '........AWm.....', '.......AWm......', '......AWm.......', '.....AWm........', '....AWm.........',
             '..tTAm..........', '.tTt............', 'tTt.............', '................', '................',
             '................'],
    'jus_fruits': ['................', '...........r....', '..........r.....', '....wwwwwrwww...', '....wOOOrOOOw...',
                   '....wOOOOOOOw...', '....wOoOOOOow...', '....wOoOOOOow...', '.....wooooow....', '.....wooooow....',
                   '.....wppppw.....', '......wwww......', '................', '................', '................',
                   '................'],
}
DEVANT = {
    'plant_ail_ours': ['....W.W...', '...WWYWW..', '....WWW...', '.....G....', '.gG..G..Gg', '.gGg.G.gGg', '..gGgGgGg.',
                       '...gGGGg..', '....hGh...', '....hh....'],
    'plant_salicorne': ['..g....g..', '.gG...gG..', '.G.g..G.g.', '.gGG..GgG.', '..gG.gG...', '..GgGGg...', '...gGG....',
                        '...GgG....', '....hG....', '....hh....'],
}


def grille(lignes):
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    for y, ligne in enumerate(lignes[:16]):
        for x, ch in enumerate(ligne[:16]):
            if ch in P:
                px[x, y] = P[ch]
    return im


def ensemble(nom):
    lignes = [list(l) for l in ENSEMBLE]
    for y, l in enumerate(EMBLEMES[nom]):
        for x, ch in enumerate(l):
            if ch != '.':
                lignes[y][x + 1] = ch
    return graines.contour(grille([''.join(l) for l in lignes]))


def plant(nom):
    graines.DEVANT[nom] = DEVANT[nom]
    return graines.sachet(nom)


LISTE = {k: (lambda v=v: graines.contour(grille(v))) for k, v in DESSINS.items()}
LISTE.update({f'ensemble_{n}': (lambda n=n: ensemble(n)) for n in EMBLEMES})
LISTE.update({k: (lambda k=k: plant(k)) for k in DEVANT})
MARQUES = ['🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '🟫', '⬛', '⬜', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '🟤', '⚫', '⚪']


def main():
    table = json.load(open(os.path.join(ICONES, 'icones.json'), encoding='utf8'))
    textes = [open(f, encoding='utf8').read() for f in DONNEES]
    for objet, dessin in LISTE.items():
        fichier = f'objet_{objet}.png'
        dessin().save(os.path.join(ICONES, fichier))
        motif = r'"%s": \{\s*"nom": "[^"]*",\s*"icone": "([^"]*)"' % re.escape(objet)
        n = next((n for n, t in enumerate(textes) if re.search(motif, t)), None)
        if n is None:
            raise SystemExit(f'{objet} : introuvable dans data/items.json ni data/recipes.json')
        items = textes[n]
        m = re.search(motif, items)
        actuel = m.group(1).replace('️', '')
        if table.get(actuel) == fichier:
            continue
        base = actuel.split('‍')[0]
        cle = next(base + '‍' + q for q in MARQUES if base + '‍' + q not in table)
        table[cle] = fichier
        textes[n] = items[:m.start(1)] + cle + items[m.end(1):]
    json.dump(table, open(os.path.join(ICONES, 'icones.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for f, t in zip(DONNEES, textes):
        open(f, 'w', encoding='utf8').write(t)
    print(f'{len(LISTE)} icônes d\'objets')


if __name__ == '__main__':
    main()
