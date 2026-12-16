# Le voilier de commerce (docs/jeu.md § 9.4 ; la scène : js/carte/ferme/voilier.js) : assets/voilier.png, 8 images
# de même taille, la proue vers N, NE, E, SE, S, SO, O, NO ; le bas de chaque image est la ligne de flottaison.
# Le dessin vient d'une planche générée (planche_generee.jpg, 4 × 2 cases, sur le gabarit de gabarit.py) : ici, chaque
# case est détourée (le fond blanc, par remplissage depuis les bords, et les taches blanches que les cordages
# enferment), réduite à l'échelle du jeu (FACT : le même pour les 8 vues), l'alpha net, puis le contour sombre d'un
# pixel. Relancer le script redonne la même image.
import os
import sys
from collections import deque
from PIL import Image, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', '..', '..', 'assets', 'voilier.png')
src = Image.open(os.path.join(ICI, 'planche_generee.jpg')).convert('RGB')
W, H = src.size
CW, CH = W // 4, H // 2
FACT = float(sys.argv[1]) if len(sys.argv) > 1 else 0.33
NOMS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']

def fond(p):
    r, g, b = p
    return min(r, g, b) > 214 and max(r, g, b) - min(r, g, b) < 22

cases = []
for i in range(8):
    x0, y0 = (i % 4) * CW, (i // 4) * CH
    c = src.crop((x0 + 6, y0 + 6, x0 + CW - 6, y0 + CH - 6))
    w, h = c.size
    px = c.load()
    vu = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        k = y * w + x
        if vu[k] or not fond(px[x, y]): continue
        vu[k] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    # (les zones blanches enfermées par les cordages : toute tache de fond de plus de 60 pixels)
    for y0_ in range(h):
        for x0_ in range(w):
            k0 = y0_ * w + x0_
            if vu[k0] or not fond(px[x0_, y0_]): continue
            tache, q2 = [], deque([(x0_, y0_)])
            vu[k0] = 2
            while q2:
                x, y = q2.popleft(); tache.append(y * w + x)
                for X, Y in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= X < w and 0 <= Y < h and not vu[Y * w + X] and fond(px[X, Y]):
                        vu[Y * w + X] = 2; q2.append((X, Y))
            v = 1 if len(tache) > 60 else 3
            for k in tache: vu[k] = v
    a = Image.frombytes('L', (w, h), bytes(0 if v == 1 else 255 for v in vu))
    a = a.filter(ImageFilter.MinFilter(3))  # (rogne le liseré blanc du jpeg)
    rgba = c.convert('RGBA'); rgba.putalpha(a)
    cases.append(rgba)

# même facteur pour toutes : la taille relative des vues est gardée
out = []
for im in cases:
    w, h = im.size
    nw, nh = round(w * FACT), round(h * FACT)
    # (réduction : couleurs moyennées sur les pixels opaques seulement)
    pre = Image.new('RGBA', im.size)
    pre.paste(im, (0, 0), im)
    r = im.resize((nw, nh), Image.BOX)
    al = r.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    # couleur : moyenne prémultipliée
    rgb = Image.composite(im, Image.new('RGBA', im.size, (0, 0, 0, 0)), im.getchannel('A')).resize((nw, nh), Image.BOX)
    px, pa, pr = rgb.load(), al.load(), r.load()
    res = Image.new('RGBA', (nw, nh), (0, 0, 0, 0)); po = res.load()
    for y in range(nh):
        for x in range(nw):
            if pa[x, y]:
                cr, cg, cb, ca = px[x, y]
                if ca: po[x, y] = (min(255, cr * 255 // ca), min(255, cg * 255 // ca), min(255, cb * 255 // ca), 255)
    out.append(res)

# cadre commun : le bas de l'image est le pied (la ligne de flottaison la plus basse), centré
boites = [im.getbbox() for im in out]
L = max(b[2] - b[0] for b in boites) + 2
Hh = max(b[3] - b[1] for b in boites) + 2
L += L % 2
planche = Image.new('RGBA', (L * 8, Hh), (0, 0, 0, 0))
for i, (im, b) in enumerate(zip(out, boites)):
    s = im.crop(b)
    planche.alpha_composite(s, (i * L + (L - s.width) // 2, Hh - 1 - s.height))
# contour sombre d'un pixel là où l'objet touche le vide
pl = planche.load()
cont = []
for y in range(Hh):
    for x in range(planche.width):
        if pl[x, y][3]: continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + dx, y + dy
            if 0 <= X < planche.width and 0 <= Y < Hh and pl[X, Y][3] and (X // L == x // L):
                cont.append((x, y)); break
for x, y in cont: pl[x, y] = (34, 22, 18, 255)
planche.save(SORTIE)
print('case', L, 'x', Hh, 'facteur', FACT)
