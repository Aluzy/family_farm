# L'harmonie des sols de l'île (docs/jeu.md) : chaque sol est ramené à un ton et à un contraste voisins de ceux des
# autres (la forêt et la mousse plus claires, la lande plus verte, la terre moins orangée, l'herbe plus calme), pour
# que l'île se lise comme un seul paysage.
#
#   python3 scripts/carte/harmonie_sols.py
#
# À lancer en dernier, après sols_monde.py, teintes_carte.py et village_hd.py : il part de leurs planches. Il vise un
# ton moyen et un contraste (l'écart-type de la clarté) mesurés sur la rangée pleine de chaque sol : le relancer ne
# change plus rien.
#
# Il retouche assets/sols_monde.png (chaque sol, ses bords, ses rives) et, dans la planche de la carte
# (assets/farm_spring_summer.png), les trois verts de l'herbe, leurs raccords et les rives d'herbe. Il écrit à l'écran
# les couleurs moyennes, à recopier dans COULEURS_SOLS (js/ui/ile-sol.js) et COULEURS_BIOMES (js/engine/monde-sol.js).
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))  # scripts/pixel.py
from pixel import ASSETS, T  # noqa: E402

ORDRE = ['sable', 'galets', 'eau_basse', 'vase', 'terre', 'lande', 'feuilles', 'aiguilles', 'mousse']
RANGEES = 6                    # par sol : la pleine, trois bords, deux rives (sols_monde.py)
# le ton moyen et le contraste visés
CIBLES = {
    'sable': ((219, 194, 138), 9),
    'galets': ((178, 168, 144), 19),
    'terre': ((157, 121, 74), 10),
    'lande': ((146, 156, 62), 13),
    'feuilles': ((92, 101, 40), 13),
    'aiguilles': ((112, 97, 50), 12.5),
    'mousse': ((62, 105, 35), 11.5),
}
CONTRASTE_HERBE = (19.5, 16.5, 13.5)   # clair, moyen, foncé : leurs tons ne bougent pas
RACCORDS_HERBE = {13: (0, 1), 14: (1, 2), 15: (2, 2)}   # les rangées où deux verts se touchent
TOLERANCE = 0.6                # un écart plus petit : déjà fait
POIDS = np.array([0.3, 0.59, 0.11])


def mesure(a):
    """Le ton moyen et le contraste des pixels opaques."""
    p = a[a[..., 3] > 0][:, :3].astype(float)
    return p.mean(0), (p @ POIDS).std()


def regle(a, m, cible, k, masque=None):
    """Les pixels opaques (de `masque`) : leur écart au ton `m`, × k, autour de `cible`."""
    q = a[..., 3] > 0 if masque is None else masque
    p = a[..., :3].astype(float)
    a[..., :3][q] = np.clip(np.round(cible + (p[q] - m) * k), 0, 255).astype(np.uint8)


def sols():
    f = os.path.join(ASSETS, 'sols_monde.png')
    a = np.array(Image.open(f).convert('RGBA'))
    for nom, (cible, contraste) in CIBLES.items():
        y = ORDRE.index(nom) * RANGEES * T
        m, c = mesure(a[y:y + T])
        if np.abs(m - cible).max() > TOLERANCE or abs(c - contraste) > TOLERANCE:
            bloc = a[y:y + RANGEES * T]
            # (l'écume des rives reste blanche)
            regle(bloc, m, np.array(cible), contraste / c, (bloc[..., 3] == 255) & (bloc[..., :3].min(-1) < 250))
        m, _ = mesure(a[y:y + T])
        print(f'{nom:10s} {[int(round(v)) for v in m]}')
    Image.fromarray(a).save(f, optimize=True)


def bloc(nom):
    """La place d'un bloc de la planche de la carte : colonne, rangée (js/engine/planche.js BLOCS)."""
    import re
    with open(os.path.join(ASSETS, '..', 'js', 'engine', 'planche.js'), encoding='utf-8') as g:
        c, r = re.search(r'\b' + nom + r': \[(\d+), (\d+),', g.read()).groups()
    return int(c), int(r)


def herbe(place, rives):
    f = os.path.join(ASSETS, 'farm_spring_summer.png')
    a = np.array(Image.open(f).convert('RGBA'))
    rang = lambda p, r: a[(p[1] + r) * T:(p[1] + r + 1) * T, p[0] * T:(p[0] + 16) * T]  # noqa: E731
    k = {}
    for h, contraste in enumerate(CONTRASTE_HERBE):
        b = rang(place, h)
        m, c = mesure(b)
        k[h] = (m, contraste / c)
        print(f'herbe {h}    {[int(round(v)) for v in m]} (contraste {c:.1f})')
    if all(abs(q - 1) < 0.04 for _, q in k.values()):
        return
    for h, (m, q) in k.items():
        regle(rang(place, h), m, m, q)
        b = rang(rives, h)
        p = b[..., :3].astype(int)
        # (l'herbe de la rive seulement : ni l'écume, ni la terre mouillée)
        regle(b, m, m, q, (b[..., 3] == 255) & (p[..., 1] > p[..., 0] + 8) & (p[..., 1] > p[..., 2] + 20))
    for r, (h1, h2) in RACCORDS_HERBE.items():
        b = rang(place, r)
        m, _ = mesure(b)
        regle(b, m, m, (k[h1][1] + k[h2][1]) / 2)
    Image.fromarray(a).save(f, optimize=True)


if __name__ == '__main__':
    sols()
    herbe(bloc('herbe_chemin'), bloc('rive_herbe'))
