#!/usr/bin/env python3
"""Les dessins repris des planches de Gemini, sur des planches à retoucher à la main (les pixels blancs laissés par
le découpage, un contour à reprendre…), puis repris dans le jeu.

    python3 scripts/planches_gemini/retouche.py --faire      les planches : scripts/planches_gemini/retouche/*.png
    python3 scripts/planches_gemini/retouche.py --reprendre  les planches retouchées → les dessins du jeu

Chaque planche montre les dessins à leur taille en jeu (K = 1 : un pixel de la planche est un pixel du jeu), sur un
fond magenta (#ff00ff) qui fait ressortir les pixels blancs ou clairs du bord. On retouche dans la case : le magenta
est le vide (le transparent du jeu), toute autre couleur est un pixel du dessin. Le nom est sous la case, hors de
ce qui est repris. La planche peut revenir agrandie ou réduite d'un facteur entier ou non : la reprise lit le
milieu de chaque carré, à l'échelle de l'image revenue. Le fichier .json à côté de chaque planche dit où est chaque
dessin et où il retourne (assets/meuble_<nom>.png, scripts/icones/reference/<poisson>.png).

Après la reprise : python3 scripts/carte/atlas.py (les meubles), python3 scripts/icones/hd32.py puis
python3 scripts/icones/build.py (les poissons).
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
sys.path.insert(0, ICI)
import planches as P   # noqa: E402

DOSSIER = os.path.join(ICI, 'retouche')
K = 1                       # (un pixel du jeu : K × K px de la planche ; 1 : les vrais pixels du jeu)
MAGENTA = (255, 0, 255)
COLONNES = 6
MARGE = 2                   # (pixels du jeu autour du dessin, dans la case)
ETIQUETTE = 24              # (la bande du nom sous la case, en px de la planche)
TEXTE = 9                   # (la taille du nom)
COMMIT_IMPORT = 'a8a59da1'  # (le commit des dessins de la carte repris de Gemini)
POISSONS = ['carpe', 'tanche', 'perche', 'gardon', 'anguille', 'maquereau', 'rouget', 'sole', 'merlan', 'thon',
            'lotte', 'congre']
PAR_PAGE = 24


def meubles():
    """Les dessins de la carte repris de Gemini (ceux du commit de l'import)."""
    sortie = subprocess.run(['git', 'show', '--name-only', '--format=', COMMIT_IMPORT], cwd=RACINE,
                            capture_output=True, text=True, check=True).stdout.split()
    return sorted(f[len('assets/meuble_'):-4] for f in sortie if f.startswith('assets/meuble_') and f.endswith('.png'))


def pages():
    """[(fichier, titre, [(nom, chemin relatif de l'image)])] : les meubles par thème, puis les poissons."""
    par_theme = {}
    for nom in meubles():
        par_theme.setdefault(P.theme_de(nom), []).append(nom)
    out = []
    for theme, _ in P.THEMES:
        noms = par_theme.get(theme, [])
        for i in range(0, len(noms), PAR_PAGE):
            lot = noms[i:i + PAR_PAGE]
            n = i // PAR_PAGE + 1
            suffixe = f'_{n}' if len(noms) > PAR_PAGE else ''
            fichier = theme.lower().replace('ê', 'e') + suffixe
            out.append((fichier, f'{theme}{f" ({n})" if suffixe else ""}',
                        [(nom, f'assets/meuble_{nom}.png') for nom in lot]))
    out.append(('poissons', 'Poissons (icônes)', [(p, f'scripts/icones/reference/{p}.png') for p in POISSONS]))
    return out


def faire():
    os.makedirs(DOSSIER, exist_ok=True)
    for fichier, titre, lot in pages():
        images = [(nom, chemin, Image.open(os.path.join(RACINE, chemin)).convert('RGBA')) for nom, chemin in lot]
        d = ImageDraw.Draw(Image.new('RGB', (1, 1)))
        f = P.police(TEXTE)
        noms = max(d.textlength(nom, font=f) for nom, _, _ in images)
        # (la case : le plus grand dessin, et assez large pour le nom dessous)
        cw = max((max(im.width for _, _, im in images) + 2 * MARGE) * K, int(noms) + 6)
        cw += (cw // K * K != cw) * (K - cw % K)
        ch = (max(im.height for _, _, im in images) + 2 * MARGE) * K
        lignes = -(-len(images) // COLONNES)
        haut = 40
        W = max(COLONNES * (cw + 8) + 8, 300)
        H = haut + lignes * (ch + ETIQUETTE + 8) + 8
        planche = Image.new('RGB', (W, H), (250, 248, 242))
        d = ImageDraw.Draw(planche)
        P.ecrire(d, 0, 6, W, f'{titre} — à retoucher\nle magenta est le vide' + (f' ; un pixel du jeu = {K} × {K}' if K > 1 else ' ; les vrais pixels du jeu'), 11)
        cases = []
        for i, (nom, chemin, im) in enumerate(images):
            x0 = 8 + (i % COLONNES) * (cw + 8)
            y0 = haut + (i // COLONNES) * (ch + ETIQUETTE + 8)
            d.rectangle((x0 - 1, y0 - 1, x0 + cw, y0 + ch), outline=(150, 150, 150), fill=MAGENTA)
            # (le dessin au bas de la case, centré, comme dans le jeu)
            dx = x0 + ((cw // K - im.width) // 2) * K
            dy = y0 + ch - (im.height + MARGE) * K
            a = np.asarray(im)
            grand = Image.fromarray(a[..., :3]).resize((im.width * K, im.height * K), Image.NEAREST)
            masque = Image.fromarray(np.where(a[..., 3] > 0, 255, 0).astype(np.uint8)).resize(grand.size, Image.NEAREST)
            planche.paste(grand, (dx, dy), masque)
            P.ecrire(d, x0, y0 + ch + 3, cw, f'{nom}\n{im.width}×{im.height}', TEXTE)
            cases.append({'nom': nom, 'vers': chemin, 'x': dx, 'y': dy, 'w': im.width, 'h': im.height})
        planche.save(os.path.join(DOSSIER, fichier + '.png'), optimize=True)
        json.dump({'k': K, 'largeur': W, 'hauteur': H, 'cases': cases},
                  open(os.path.join(DOSSIER, fichier + '.json'), 'w'), ensure_ascii=False, indent=1)
        print(f'{fichier}.png : {len(cases)} dessins')


def reprendre():
    """Les planches revenues (retouche/<page>.png, ou retouche/<page>_retouche.png/.jpg si présent) → les dessins."""
    n = 0
    for f in sorted(os.listdir(DOSSIER)):
        if not f.endswith('.json'):
            continue
        page = f[:-5]
        info = json.load(open(os.path.join(DOSSIER, f)))
        source = next((os.path.join(DOSSIER, page + s) for s in ('_retouche.png', '_retouche.jpg', '.png')
                       if os.path.exists(os.path.join(DOSSIER, page + s))))
        img = np.asarray(Image.open(source).convert('RGB')).astype(int)
        ex, ey = img.shape[1] / info['largeur'], img.shape[0] / info['hauteur']
        k = info['k']
        for c in info['cases']:
            out = np.zeros((c['h'], c['w'], 4), np.uint8)
            for j in range(c['h']):
                for i in range(c['w']):
                    px = int((c['x'] + (i + 0.5) * k) * ex)
                    py = int((c['y'] + (j + 0.5) * k) * ey)
                    r = int(k * min(ex, ey) * 0.25)   # (0 aux vrais pixels : le pixel seul)
                    bloc = img[max(0, py - r):py + r + 1, max(0, px - r):px + r + 1].reshape(-1, 3)
                    v = np.median(bloc, axis=0)
                    # (le magenta, même un peu altéré par une compression : le vide)
                    if v[0] > 200 and v[2] > 200 and v[1] < 90:
                        continue
                    out[j, i] = (*np.round(v).astype(np.uint8), 255)
            Image.fromarray(out, 'RGBA').save(os.path.join(RACINE, c['vers']), optimize=True)
            n += 1
    print(f'{n} dessins repris')


if __name__ == '__main__':
    if '--faire' in sys.argv:
        faire()
    elif '--reprendre' in sys.argv:
        reprendre()
    else:
        print(__doc__)
