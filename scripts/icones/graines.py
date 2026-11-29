#!/usr/bin/env python3
"""Les icônes des graines, en 16 × 16, dans assets/icones/ ; icones.json reçoit leur emoji.

Une graine qui se sème (fleurs, herbe, buisson, spores) : un sachet de papier, comme les graines du potager, avec la
plante dessinée devant. Une graine d'arbre : ce qu'on ramasse sous l'arbre (chatons, aigrettes, samare, bogue, petit
fruit et ses pépins ou son noyau). Contour d'un pixel, sombre, de la teinte de ce qu'il entoure.

    python3 scripts/icones/graines.py      puis : python3 scripts/icones/build.py
"""
import json
import os

from PIL import Image

ICONES = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets', 'icones')


def _hex(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


P = {k: _hex(v) for k, v in {
    # le sachet (les tons de graine_coquelicot.png)
    'a': '#3a2414', 'b': '#7a5232', 'c': '#b07a48', 'd': '#ecc896', 'e': '#d8a670', 'f': '#e0d0b0', 'i': '#fbf3e0',
    'g': '#93c95a', 'G': '#5d9c3c', 'h': '#33702c', 'R': '#ff7a66', 'r': '#d9362b', 'q': '#8f1f22',
    'O': '#ffbe5c', 'o': '#f08c22', 'p': '#b65c14', 'U': '#a8d6ff', 'u': '#4f90ea',
    'M': '#efb4ec', 'n': '#bd70c0', 'N': '#7d4282', 'Y': '#fff27e', 'y': '#f4c534', 'z': '#b8861c',
    'W': '#ffffff', 'w': '#dfe3ec', 'T': '#c89060', 't': '#8d5c31', 's': '#5c381c', 'k': '#3b2f2b', 'K': '#6a5850',
    'E': '#f2dcb0', 'P': '#ffc39a', 'Q': '#f28a6a', 'Z': '#c8484a', 'x': '#aab1c2'}.items()}

SACHET = ['................', '.a.a.a.a.a.a.a..', '.ababababababa..', '.acbcbcbcbcbca..', '.adeeeeeeeeeca..',
          '.adfffffffffca..', '.adfiiiiiiifca..', '.adfiiiiiiifca..', '.adfiiiiiiifca..', '.adfiiiiiiifca..',
          '.adfiiiiiiifca..', '.adfiiiiiiifca..', '.adfiiiiiiifca..', '.adfffffffffca..', '.adeeeeeeeeeca..',
          '.aaaaaaaaaaaaa..']

# La plante devant le sachet : colonnes 6 à 15, rangées 6 à 15.
DEVANT = {
    'fleurs': ['..W...Y...', '.WyW.YzY..', '..W...Y.u.', '..G..G.uUu', '..G..G..u.', '...G.G.G..', '...GGGG...',
               '....hG....', '....Gh....', '....hh....'],
    'fleur_rouge': ['...rRr....', '.rrRRRrr..', 'rRRryrRRr.', 'rRryzyrRr.', '.rRryrRq..', '..qrrrq...', '....G..gG.',
                    '....G.gGh.', '...gG.Gh..', '....hh....'],
    'fleur_mauve': ['.....G....', '....G.G...', '..MMG..MM.', '.MnnN.Mnn.', '.nnnN.nnN.', '..N.N..N..', '.....G....',
                    '..gG.G....', '...gGh....', '....hh....'],
    'herbe': ['..T...T...', '.TtT.TtT..', '..t.T.t...', '..G.tTG...', '..G.tG.G..', '.gG.GG.Gg.', '.gGgGGgGh.',
              '..gGGGGh..', '...GhGh...', '...hhhh...'],
    'buisson': ['..........', '...gGGg...', '..gGGGGG..', '.gGrGGGrG.', '.GGGGrGGh.', '.GrGGGGGh.', '..GGhGrh..',
                '...hhhh...', '.....t....', '....st....'],
    'spores': ['..T...T...', '.....T....', '...tTTTt..', '..tTETTTt.', '.tTTTTTTts', '.ssssssss.', '....EE....',
               '....Ew....', '....Ew....', '...wEEw...'],
}

# Les graines d'arbres : l'icône entière.
ARBRES = {
    'bouleau': ['................', '.sstttttttt.....', '......t...t.....', '.....tTt.tTt....', '....tTEtttTEt...',
                '....TtTt.TtT....', '...tTtTttTtTt...', '....TtTs.TtTs...', '...tTtT.tTtT....', '....TtTstTtTs...',
                '....tTt..tTt.gG.', '.....Ts...Ts.gGg', '.....t.....tgGGh', '............Ghh.', '................',
                '................'],
    'saule': ['................', '....W....W......', '..WwWw..WwW.....', '.WwxwWWwWxwW....', '..WwWwxWwWw.....',
              '...xWwWxwW..W...', '....tWwtW..WwW..', '.....t..t.WwxwW.', '......t..tWwWw..', '.......t.t.x....',
              '........tt......', '........t.......', '.......t........', '......t.........', '................',
              '................'],
    'arbre_pre': ['................', '................', '..TT.......TT...', '.TEET.....TEET..', '.TEEET...TEEET..',
                  '..TEEET.TEEET...', '...TEEEtEEET....', '....TTEstEET....', '......tsst......', '.......st.......',
                  '.......t........', '.......t........', '.......t........', '................', '................',
                  '................'],
    'pommier_sauvage': ['................', '......t.........', '......tGG.......', '..rrr.tGg.......',
                        '.rRRrrrrr.......', '.rRYRrrrrq......', '.rRRrrrrrq......', '.rrrrrrrqq......',
                        '..rrrrrqq.......', '...qqqqq........', '...........K....', '..........KkK...',
                        '......K...Kkk...', '.....KkK...k....', '.....Kkk........', '......k.........'],
    'poirier_sauvage': ['................', '.......t........', '.......tgG......', '......yYy.......',
                        '.....yYYyz......', '.....yYyyz......', '....yYYyyyz.....', '...yYyyyyyzz....',
                        '...yyyyyyyzz....', '....zyyyyzz.....', '.....zzzzz...K..', '............KkK.',
                        '.........K..Kkk.', '........KkK..k..', '........Kkk.....', '.........k......'],
    'cerisier_sauvage': ['................', '........gG......', '.......t.Gg.....', '......t...t.....',
                         '.....t.....t....', '....t.......t...', '..rRr......rRr..', '.rRWrr....rRWrr.',
                         '.rRrrq....rRrrq.', '.rrrqq....rrrqq.', '..qqq......qqq..', '................',
                         '......EE........', '.....EwEw.......', '......ww........', '................'],
    'abricotier_sauvage': ['................', '........gG......', '......t.Ggh.....', '...OOOtoo.......',
                           '..OOOoopoo......', '.OOooopooop.....', '.OOoooopoop.....', '.Ooooooppop.....',
                           '.ooooooppp......', '..ooopppp.......', '...pppp.....TT..', '..........TttT..',
                           '.........TtsttT.', '.........TttssT.', '..........Tsst..', '...........ss...'],
    'pecher_sauvage': ['................', '.......gGg......', '......t.Gh......', '...PPPtPP.......',
                       '..PPPQQQQQ......', '.PPPQQQZQQQ.....', '.PPQQQQZQQZ.....', '.PQQQQZZQZZ.....',
                       '.QQQQZZZZZ......', '..ZQZZZZZ.......', '...ZZZZ.....tt..', '..........tTst..',
                       '.........tsTtst.', '.........tTstTs.', '..........tsTs..', '...........ss...'],
}


def grille(lignes, dx=0, dy=0):
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    for y, ligne in enumerate(lignes):
        for x, ch in enumerate(ligne):
            if ch in P and 0 <= x + dx < 16 and 0 <= y + dy < 16:
                px[x + dx, y + dy] = P[ch]
    return im


def contour(im):
    """Un pixel sombre autour de ce qui est dessiné, de la teinte la plus sombre qu'il touche."""
    px = im.load()
    out = im.copy()
    po = out.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][3]:
                continue
            v = [px[i, j] for i, j in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                 if 0 <= i < 16 and 0 <= j < 16 and px[i, j][3]]
            if v:
                c = min(v, key=lambda p: sum(p[:3]))
                po[x, y] = (int(c[0] * .35), int(c[1] * .3), int(c[2] * .35), 255)
    return out


def bogue():
    """La bogue du châtaignier, entrouverte sur sa châtaigne."""
    import math
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    cx, cy = 7.5, 8.5
    for y in range(16):
        for x in range(16):
            if math.hypot(x - cx, y - cy) <= 5.0:
                lum = (x - cx) * 0.6 + (y - cy) * 0.8
                px[x, y] = P['g' if lum < -2 else 'G' if lum < 2.2 else 'h']
    for a in range(0, 360, 36):
        for r in (5.8, 6.8):
            x = round(cx + r * math.cos(math.radians(a + 18)))
            y = round(cy + r * math.sin(math.radians(a + 18)))
            if 0 <= x < 16 and 0 <= y < 16:
                px[x, y] = P['g' if r < 6 else 'G']
    for x, y, c in [(8, 4, 's'), (9, 4, 's'), (7, 5, 's'), (8, 5, 'T'), (9, 5, 'T'), (10, 5, 's'), (7, 6, 't'),
                    (8, 6, 'T'), (9, 6, 'E'), (10, 6, 't'), (7, 7, 't'), (8, 7, 't'), (9, 7, 'T'), (10, 7, 't'),
                    (8, 8, 'E'), (9, 8, 'E')]:
        px[x, y] = P[c]
    return contour(im)


def sachet(nom):
    im = grille(SACHET)
    im.alpha_composite(contour(grille(DEVANT[nom], 6, 6)))
    return im


# objet → (emoji de son icône, fichier, dessin)
LISTE = {
    'graine_ile_fleurs': ('🌱‍🌼', 'graine_fleurs_champs', lambda: sachet('fleurs')),
    'graine_ile_fleur_rouge': ('🌱‍🥀', 'graine_fleur_rouge', lambda: sachet('fleur_rouge')),
    'graine_ile_fleur_mauve': ('🌱‍🌸', 'graine_fleur_mauve', lambda: sachet('fleur_mauve')),
    'graine_herbe': ('🌱‍🌾', 'graine_herbe', lambda: sachet('herbe')),
    'graine_buisson': ('🌱‍🫐', 'graine_buisson', lambda: sachet('buisson')),
    'spores_champignon': ('🌱‍🍄', 'spores_champignon', lambda: sachet('spores')),
    'graine_ile_bouleau': ('🌰‍🍂', 'graine_bouleau', lambda: contour(grille(ARBRES['bouleau']))),
    'graine_ile_saule': ('🌰‍☁', 'graine_saule', lambda: contour(grille(ARBRES['saule']))),
    'graine_ile_arbre_pre': ('🌰‍🍃', 'graine_arbre_pre', lambda: contour(grille(ARBRES['arbre_pre']))),
    'graine_ile_chataignier': ('🌰‍🟢', 'graine_chataignier', bogue),
    'graine_ile_pommier_sauvage': ('🫘‍🍎', 'graine_pommier', lambda: contour(grille(ARBRES['pommier_sauvage']))),
    'graine_ile_poirier_sauvage': ('🫘‍🍐', 'graine_poirier', lambda: contour(grille(ARBRES['poirier_sauvage']))),
    'graine_ile_cerisier_sauvage': ('🫘‍🍒', 'graine_cerisier', lambda: contour(grille(ARBRES['cerisier_sauvage']))),
    'graine_ile_abricotier_sauvage': ('🫘‍🟠', 'graine_abricotier',
                                      lambda: contour(grille(ARBRES['abricotier_sauvage']))),
    'graine_ile_pecher_sauvage': ('🫘‍🍑', 'graine_pecher', lambda: contour(grille(ARBRES['pecher_sauvage']))),
}


def main():
    chemin = os.path.join(ICONES, 'icones.json')
    with open(chemin, encoding='utf8') as f:
        table = json.load(f)
    for emoji, fichier, dessin in LISTE.values():
        dessin().save(os.path.join(ICONES, fichier + '.png'))
        table[emoji] = fichier + '.png'
    with open(chemin, 'w', encoding='utf8') as f:
        json.dump(table, f, ensure_ascii=False, indent=1)
    print(f'{len(LISTE)} icônes de graines ; puis : python3 scripts/icones/build.py')


if __name__ == '__main__':
    main()
