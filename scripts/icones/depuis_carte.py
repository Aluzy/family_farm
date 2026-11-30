#!/usr/bin/env python3
"""Les icônes des objets qui se posent sur la carte, tirées de leur dessin de la carte (assets/meuble_<dessin>.png) :
le même dessin dans l'inventaire, l'Atelier et sur la carte. Une icône de 32 × 32 (la planche garde ses pixels) : le
dessin détouré, tel quel s'il y tient, sinon réduit (sa plus grande dimension à 32), posé en bas, centré.
L'emoji de l'objet devient une suite à lui (son emoji, puis une marque de couleur) : icones.json et data/items.json.

    python3 scripts/icones/depuis_carte.py      puis : node scripts/build-data.mjs ; python3 scripts/icones/build.py
"""
import json
import os
import re

from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSETS = os.path.join(RACINE, 'assets')
ICONES = os.path.join(ASSETS, 'icones')
ITEMS = os.path.join(RACINE, 'data', 'items.json')
TAILLE = 32
MARQUES = ['🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '🟫', '⬛', '⬜', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '🟤', '⚫', '⚪']

# objet → son dessin de la carte (voir source)
DESSINS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'depuis_carte.json'), encoding='utf8'))


def source(dessin):
    """Le dessin : « nom » (assets/meuble_<nom>.png), ou [planche, largeur, hauteur, case, « x2 »] : une case d'une
    planche de la carte ; « x2 » : posée deux fois côte à côte (un motif qui se répète : papier peint, sol, guirlande)."""
    if isinstance(dessin, str):
        return Image.open(os.path.join(ASSETS, f'meuble_{dessin}.png')).convert('RGBA')
    fichier, w, h, k = dessin[:4]
    planche = Image.open(os.path.join(ASSETS, fichier)).convert('RGBA')
    par_rangee = planche.width // w
    im = planche.crop(((k % par_rangee) * w, (k // par_rangee) * h, (k % par_rangee) * w + w, (k // par_rangee) * h + h))
    if 'x2' in dessin[4:]:
        im = im.crop(im.getbbox())
        double = Image.new('RGBA', (im.width * 2, im.height))
        double.paste(im, (0, 0))
        double.paste(im, (im.width, 0))
        im = double
    return im


def icone(dessin):
    im = source(dessin)
    im = im.crop(im.getbbox())
    w, h = im.size
    if max(w, h) > TAILLE:
        k = TAILLE / max(w, h)
        im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        im.putalpha(im.getchannel('A').point(lambda a: 255 if a >= 110 else 0))
    case = Image.new('RGBA', (TAILLE, TAILLE))
    case.alpha_composite(im, ((TAILLE - im.width) // 2, TAILLE - im.height))
    return case


def main():
    table = json.load(open(os.path.join(ICONES, 'icones.json'), encoding='utf8'))
    items = open(ITEMS, encoding='utf8').read()
    for objet, dessin in DESSINS.items():
        m = re.search(r'"%s": \{ "nom": "[^"]*", "icone": "([^"]*)"' % re.escape(objet), items)
        if m and '\u200d' in m.group(1) and m.group(1).replace('\ufe0f', '') in table and table[m.group(1).replace('\ufe0f', '')] == f'objet_{objet}.png':
            icone(dessin).save(os.path.join(ICONES, f'objet_{objet}.png'))   # (déjà fait : le dessin seul est refait)
            continue
        if not m:
            raise SystemExit(f'{objet} : introuvable dans data/items.json')
        if table.get(m.group(1).replace('\ufe0f', ''), '').startswith('hd_'):
            continue   # (passée en 32 × 32 : scripts/icones/hd32.py)
        base = m.group(1).replace('️', '').split('‍')[0]
        cle = next(base + '‍' + q for q in MARQUES if base + '‍' + q not in table)
        fichier = f'objet_{objet}.png'
        icone(dessin).save(os.path.join(ICONES, fichier))
        table[cle] = fichier
        items = items[:m.start(1)] + cle + items[m.end(1):]
    json.dump(table, open(os.path.join(ICONES, 'icones.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    open(ITEMS, 'w', encoding='utf8').write(items)
    print(f'{len(DESSINS)} icônes tirées de la carte')


if __name__ == '__main__':
    main()
