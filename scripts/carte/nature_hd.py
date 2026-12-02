"""Les dessins redessinés de la nature de l'île remis en jeu, en haute définition (K px d'image par px de jeu).

Les planches redessinées (scripts/carte/planches/nature_<nom>_dessine.jpg) suivent la disposition des planches
d'origine (scripts/carte/planches_nature.py) : chaque dessin est cherché autour de la boîte de son relevé
(nature_<nom>.json), détouré par le studio (studio_sprite : le fond retiré depuis les bords, le médoïde, le verrou des
traits, la frange) et ramené à sa taille en jeu (la taille sur la planche / k), posé sur le pied de l'ancien dessin
(le milieu du bas de sa partie opaque), avec l'ombre au sol de l'ancien (ses pixels translucides).

  python3 scripts/carte/nature_hd.py        écrit :
    - scripts/carte/originaux/vegetation/<sorte>_<variante>.png (et pieds.json), les dessins à 1 ×, et
      scripts/carte/originaux/vegetation_hd/ les mêmes à K × : scripts/carte/vegetation.py en fait
      assets/vegetation.png et vegetation_hd.png (il est relancé à la fin) ;
    - assets/buisson_hd.png (le buisson du pré, js/carte/ferme/vegetation.js PLANTES_HD) ;
    - dans assets/roches.png et roches_hd.png, les coquillages, les étoiles de mer, les gisements et les cristaux
      (roches_nature, aussi appelée par scripts/carte/village_hd.py, qui refait ces deux planches) ;
    - dans assets/ramassables.png, le morceau de bois (ramassables_nature, de même).
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import studio_sprite as studio  # noqa: E402

ROOT = os.path.join(HERE, '..', '..')
A = os.path.join(ROOT, 'assets')
PL = os.path.join(HERE, 'planches')
ORIG = os.path.join(HERE, 'originaux', 'vegetation')
ORIG_HD = os.path.join(HERE, 'originaux', 'vegetation_hd')
K = 4
ECART = 8                      # l'écart entre deux dessins des planches, en px de jeu (planches_nature.py)
MARGE_PENCHE = 3               # vegetation.py MARGE : les images d'une plante qui penche ont 3 px de plus de chaque côté
OMBRES = ('coquelicot', 'tournesol_sauvage', 'lavande', 'lupin', 'touffe_foret')   # vegetation.py OMBRES : leur ombre est refaite
# la taille d'un dessin en jeu, plus petite que sur la planche redessinée (l'hibiscus : 18 % de moins)
ECHELLES = {'fleur_rouge': 0.82}
# le détourage de chaque planche (les minerais : des ombres portées grises à retirer avec le fond)
REGLAGES = {'nature_minerais': {'ombre': True, 'trou_min': None}}   # (les veines blanches du platine ne sont pas des trous)
# les images d'avant les dessins redessinés (relancer le script redonne le même résultat)
AVANT = 'e4751c147aeb5b0923ac340a2ca22636a5f3daa7'


def avant(fichier):
    import io
    return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{AVANT}:assets/{fichier}'], cwd=ROOT, capture_output=True,
                                                check=True).stdout)).convert('RGBA')


def avant_json(fichier):
    return json.loads(subprocess.run(['git', 'show', f'{AVANT}:assets/{fichier}'], cwd=ROOT, capture_output=True,
                                     check=True).stdout)


def _voisins(m):
    out = m.copy()
    out[1:] |= m[:-1]
    out[:-1] |= m[1:]
    out[:, 1:] |= m[:, :-1]
    out[:, :-1] |= m[:, 1:]
    return out


def _sans_ombre(rgb, lab, masque):
    """Retire de `masque` l'ombre portée : les gris clairs (peu de chroma) reliés au fond, jusqu'au contour sombre."""
    chroma = np.hypot(lab[..., 1], lab[..., 2])
    passe = ~masque | ((chroma < 0.03) & (lab[..., 0] > 0.6))
    vu = np.zeros_like(masque)
    vu[0, :] = vu[-1, :] = vu[:, 0] = vu[:, -1] = True
    vu &= passe
    while True:
        suite = _voisins(vu) & passe
        if (suite == vu).all():
            break
        vu = suite
    return masque & ~vu


def _composantes(m):
    """Les taches de `m` (4 voisins) : liste de (taille, ys, xs)."""
    h, w = m.shape
    lab = np.zeros((h, w), np.int32)
    out = []
    for j, i in zip(*np.nonzero(m)):
        if lab[j, i]:
            continue
        pile = [(j, i)]
        lab[j, i] = len(out) + 1
        ys, xs = [], []
        while pile:
            a, b = pile.pop()
            ys.append(a)
            xs.append(b)
            for a2, b2 in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= a2 < h and 0 <= b2 < w and m[a2, b2] and not lab[a2, b2]:
                    lab[a2, b2] = len(out) + 1
                    pile.append((a2, b2))
        out.append((len(ys), np.array(ys), np.array(xs)))
    return out


class Dessin:
    """Un dessin de la planche redessinée : son détourage dans la région de sa boîte, sa taille en jeu (l, h)."""

    def __init__(self, a, boite, k, s, ombre=False, trou_min=6):
        x, y, w, h = [v * s for v in boite]
        m = ECART * k * s * 0.6                                  # (la marge : un peu plus de la moitié de l'écart)
        x0, y0 = int(max(0, x - m)), int(max(0, y - m))
        x1, y1 = int(min(a.shape[1], x + w + m)), int(min(a.shape[0], y + h + m))
        self.rgb = a[y0:y1, x0:x1].copy()
        masque, self.lab, self.fond = studio.detoure(self.rgb, fond=studio.oklab(np.array([[255, 255, 255]], float)),
                                                        trou_min=trou_min)
        if ombre:
            masque = _sans_ombre(self.rgb, self.lab, masque)
        # les taches dont le milieu tombe dans la boîte (agrandie d'un tiers de l'écart) : les morceaux du dessin
        bx0, by0, bx1, by1 = x - x0, y - y0, x + w - x0, y + h - y0
        e = ECART * k * s / 3
        garde = np.zeros_like(masque)
        taches = _composantes(masque)
        grand = max((t[0] for t in taches), default=0)
        for n, ys, xs in taches:
            cy, cx = ys.mean(), xs.mean()
            if n >= max(12, grand * 0.003) and bx0 - e <= cx <= bx1 + e and by0 - e <= cy <= by1 + e:
                garde[ys, xs] = True
        self.masque = garde
        ys, xs = np.nonzero(garde)
        self.boite = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        self.l = (self.boite[2] - self.boite[0]) / (k * s)          # la taille en jeu
        self.h = (self.boite[3] - self.boite[1]) / (k * s)

    def rendu(self, dw, dh):
        return Image.fromarray(studio.sprite(self.rgb, self.lab, self.masque, self.fond, self.boite, dw, dh), 'RGBA')


def dessins(nom):
    """{(sorte, variante): Dessin} de la planche redessinée `nom`."""
    rel = json.load(open(os.path.join(PL, nom + '.json')))
    pl = Image.open(os.path.join(PL, nom + '.png'))
    a = np.asarray(Image.open(os.path.join(PL, nom + '_dessine.jpg')).convert('RGB'))
    s = a.shape[1] / pl.width
    reg = REGLAGES.get(nom, {})
    return {(d['sorte'], d['variante']): Dessin(a, d['boite'], rel['k'], s, **reg) for d in rel['dessins']}


def opaque(im):
    """La boîte de la partie opaque (alpha ≥ 200 : sans l'ombre) d'une image."""
    return im.getchannel('A').point(lambda v: 255 if v >= 200 else 0).getbbox()


def ombre_de(im):
    """L'ombre au sol de l'image : ses pixels translucides."""
    a = np.array(im)
    a[a[..., 3] >= 200] = 0
    return Image.fromarray(a, 'RGBA')


def pose(d, ancien, cadre=None, echelle=1.0):
    """Le dessin d à la place de l'image `ancien` (px de jeu) : le milieu du bas de sa partie opaque au même endroit,
    à sa taille en jeu (× echelle). `cadre` (l, h) : l'image garde cette taille, le dessin réduit pour y tenir ; sinon
    elle s'agrandit pour le contenir. Rend (image 1 ×, image K ×, décalage (dx, dy) du coin de l'ancienne image)."""
    bx0, by0, bx1, by1 = opaque(ancien)
    l, h = d.l * echelle, d.h * echelle
    cx, bas = (bx0 + bx1) / 2, by1
    if cadre:
        W, H = cadre
        r = min(1.0, W / l, bas / h)
        l, h = l * r, h * r
        x0 = min(max(0.0, cx - l / 2), W - l)
        d0 = (0, 0)
    else:
        x0 = cx - l / 2
        d0 = (min(0, int(np.floor(x0))), min(0, int(np.floor(bas - h))))
        W = max(ancien.width, int(np.ceil(x0 + l))) - d0[0]
        H = ancien.height - d0[1]
    un = Image.new('RGBA', (W, H))
    hd = Image.new('RGBA', (W * K, H * K))
    om = ombre_de(ancien)
    un.alpha_composite(om, (-d0[0], -d0[1]))
    hd.alpha_composite(om.resize((om.width * K, om.height * K), Image.NEAREST), (-d0[0] * K, -d0[1] * K))
    X, Y = x0 - d0[0], bas - h - d0[1]
    dw, dh = max(1, round(l)), max(1, round(h))
    un.alpha_composite(d.rendu(dw, dh), (int(round(X + l / 2 - dw / 2)), int(round(Y + h - dh))))
    dw, dh = max(1, round(l * K)), max(1, round(h * K))
    hd.alpha_composite(d.rendu(dw, dh), (int(round((X + l / 2) * K - dw / 2)), int(round((Y + h) * K - dh))))
    return un, hd, d0


# ---------- la végétation (scripts/carte/vegetation.py, ses originaux) ----------

def _veg_ancien(sorte, v, penche, pas=None):
    """L'image d'avant de la variante v (droite : sans les marges d'une plante qui penche) et son pied."""
    veg = avant_json('vegetation.json')
    im = avant('vegetation.png')
    x, y, l, h, px, py = veg[sorte][v * (5 if penche else 1)]
    a = im.crop((x, y, x + l, y + h))
    if penche:
        a = a.crop((MARGE_PENCHE, 0, l - MARGE_PENCHE, h))
        px -= MARGE_PENCHE
    return a, px, py


def _penche(sorte):
    m = json.load(open(os.path.join(ROOT, 'data', 'monde.json')))

    def cherche(o):
        if isinstance(o, dict):
            if o.get('nom') == sorte and 'genre' in o:
                return bool(o.get('penche'))
            for v in o.values():
                r = cherche(v)
                if r is not None:
                    return r
        if isinstance(o, list):
            for v in o:
                r = cherche(v)
                if r is not None:
                    return r
        return None
    return bool(cherche(m))


def teinte_comme(im, ancien, base):
    """`im` assombri comme l'ancienne image `ancien` l'est par rapport à `base` (la teinte de l'herbe : les fleurs)."""
    def moy(x):
        a = np.array(x, float)
        m = a[..., 3] >= 200
        return a[m][:, :3].mean(0)
    f = moy(ancien) / np.maximum(moy(base), 1)
    a = np.array(im, float)
    a[..., :3] = np.clip(a[..., :3] * f, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def vegetation(tous):
    os.makedirs(ORIG_HD, exist_ok=True)
    chemin = os.path.join(ORIG, 'pieds.json')
    pieds = json.load(open(chemin)) if os.path.exists(chemin) else {}
    faits = {}
    for (sorte, v), d in tous.items():
        penche = _penche(sorte)
        ancien, px, py = _veg_ancien(sorte, v, penche)
        if sorte in OMBRES:                                       # (vegetation.py refait leur ombre)
            a = np.array(ancien)
            a[a[..., 3] < 200] = 0
            ancien = Image.fromarray(a, 'RGBA')
        un, hd, (dx, dy) = pose(d, ancien, echelle=ECHELLES.get(sorte, 1.0))
        faits[(sorte, v)] = (un, hd, px - dx, py - dy)
    # les fleurs teintées : les quatre dessins dans la teinte claire (0 à 3), puis assombris pour les teintes 1 à 3
    veg = avant_json('vegetation.json')
    if ('fleurs', 0) in faits:
        n = len(veg['fleurs']) // 5
        for k in range(4, n):
            un, hd, px, py = faits[('fleurs', k % 4)]
            a0 = _veg_ancien('fleurs', k % 4, True)[0]
            ak = _veg_ancien('fleurs', k, True)[0]
            faits[('fleurs', k)] = (teinte_comme(un, ak, a0), teinte_comme(hd, ak, a0), px, py)
    # le buisson du pré : ses deux variantes, le même dessin
    if ('buisson_pre', 0) in faits:
        faits[('buisson_pre', 1)] = faits[('buisson_pre', 0)]
    for (sorte, v), (un, hd, px, py) in faits.items():
        nom = f'{sorte}_{v}'
        un.save(os.path.join(ORIG, nom + '.png'))
        hd.save(os.path.join(ORIG_HD, nom + '.png'))
        pieds[nom] = [px, py]
    with open(chemin, 'w', encoding='utf-8') as f:
        json.dump(dict(sorted(pieds.items())), f, ensure_ascii=False, indent=1)
    print('originaux de la végétation :', len(faits))


def buisson_hd(d):
    """assets/buisson_hd.png (64 × 35, montré à 44 px de jeu, le pied à 24 / 27 de sa hauteur) : le nouveau buisson,
    à l'échelle de l'image, le bas sur le pied, l'ombre d'avant gardée."""
    ancien = avant('buisson_hd.png')
    k = ancien.width / 44                                         # px d'image par px de jeu
    bas = round(ancien.height * 24 / 27)
    out = ombre_de(ancien)
    r = min(1.0, ancien.width / (d.l * k), bas / (d.h * k))
    dw, dh = round(d.l * k * r), round(d.h * k * r)
    out.alpha_composite(d.rendu(dw, dh), ((ancien.width - dw) // 2, bas - dh))
    out.save(os.path.join(A, 'buisson_hd.png'))


# ---------- les roches et les ramassables ----------

ROCHES = ('coquillages', 'etoile_mer', 'gisement_fer', 'gisement_cuivre', 'gisement_or', 'gisement_platine',
          'cristaux_quartz', 'cristaux_amethyste')
_cache = {}


def _tous():
    if not _cache:
        for nom in ('nature_sol', 'nature_minerais', 'nature_sauvages', 'nature_champignons'):
            if os.path.exists(os.path.join(PL, nom + '_dessine.jpg')):
                _cache.update(dessins(nom))
    return _cache


def roches_nature(roches, grand):
    """Pose les dessins redessinés dans roches.png (`roches`, 1 ×) et roches_hd.png (`grand`, K ×), chacun dans sa
    case (le dessin réduit s'il n'y tient pas)."""
    table = json.load(open(os.path.join(A, 'roches.json')))
    vieux = avant('roches.png')
    tous = _tous()
    for sorte in ROCHES:
        for v, (x, y, w, h, _, _) in enumerate(table[sorte]):
            if (sorte, v) not in tous:
                continue
            ancien = vieux.crop((x, y, x + w, y + h))
            un, hd, _ = pose(tous[(sorte, v)], ancien, cadre=(w, h))
            roches.paste(un, (x, y))
            grand.paste(hd, (x * K, y * K))


def ramassables_nature(ram):
    """Le morceau de bois (l'image 1 de assets/ramassables.png, 16 × 16)."""
    d = _tous().get(('morceau_bois', 0))
    if d:
        un, _, _ = pose(d, avant('ramassables.png').crop((16, 0, 32, 16)), cadre=(16, 16))
        ram.paste(un, (16, 0))


def main():
    tous = _tous()
    veg = {k: d for k, d in tous.items() if k[0] not in ROCHES and k[0] != 'morceau_bois'}
    vegetation(veg)
    if ('buisson_pre', 0) in tous:
        buisson_hd(tous[('buisson_pre', 0)])
    roches = Image.open(os.path.join(A, 'roches.png')).convert('RGBA')
    grand = Image.open(os.path.join(A, 'roches_hd.png')).convert('RGBA')
    roches_nature(roches, grand)
    roches.save(os.path.join(A, 'roches.png'))
    grand.save(os.path.join(A, 'roches_hd.png'))
    ram = Image.open(os.path.join(A, 'ramassables.png')).convert('RGBA')
    ramassables_nature(ram)
    ram.save(os.path.join(A, 'ramassables.png'))
    subprocess.run([sys.executable, os.path.join(HERE, 'vegetation.py')], check=True)


if __name__ == '__main__':
    main()
