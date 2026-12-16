# La planche à envoyer au générateur d'images pour le voilier (le gabarit des 8 directions, les références de style
# du port, l'eau) ; la consigne : consigne.md. Usage : python3 gabarit.py <dossier de sortie>
import json, math
from PIL import Image, ImageDraw, ImageFont
R = '/home/user/family_farm/'
import os, sys
OUT = (sys.argv[1] if len(sys.argv) > 1 else '.') + '/'
B = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
P = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
T = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)

# --- 1. le gabarit : 8 cases de 512, la proue vers chaque direction (vue de haut à 45°, profondeur × 10/16) ---
C = 512
DIRS = [('N', 'vers le haut', -90), ('NE', 'haut-droite', -45), ('E', 'vers la droite', 0), ('SE', 'bas-droite', 45),
        ('S', 'vers le bas', 90), ('SO', 'bas-gauche', 135), ('O', 'vers la gauche', 180), ('NO', 'haut-gauche', -135)]
G = Image.new('RGB', (4 * C, 2 * C), (255, 255, 255))
d = ImageDraw.Draw(G)
for i, (code, txt, ang) in enumerate(DIRS):
    x0, y0 = (i % 4) * C, (i // 4) * C
    d.rectangle((x0, y0, x0 + C - 1, y0 + C - 1), outline=(200, 200, 200), width=2)
    d.text((x0 + 16, y0 + 12), f'{i + 1}. {code}', fill=(150, 150, 150), font=B)
    d.text((x0 + 16, y0 + 50), f'proue {txt}', fill=(170, 170, 170), font=P)
    # la flèche de cap, en haut à droite
    cx, cy, r = x0 + C - 50, y0 + 50, 28
    a = math.radians(ang)
    dx, dy = math.cos(a), math.sin(a)
    d.ellipse((cx - r - 6, cy - r - 6, cx + r + 6, cy + r + 6), outline=(215, 215, 215), width=2)
    d.line((cx - dx * r, cy - dy * r, cx + dx * r, cy + dy * r), fill=(160, 160, 160), width=4)
    px, py = -dy, dx
    d.polygon([(cx + dx * (r + 4), cy + dy * (r + 4)), (cx + dx * (r - 14) + px * 10, cy + dy * (r - 14) + py * 10),
               (cx + dx * (r - 14) - px * 10, cy + dy * (r - 14) - py * 10)], fill=(160, 160, 160))
    # l'empreinte de la coque sur l'eau (pointillés) : 300 px de long, 110 de large, profondeur × 10/16
    ccx, ccy = x0 + C / 2, y0 + C * 0.68
    pts = []
    for k in range(80):
        t = 2 * math.pi * k / 80
        u, v = math.cos(t) * 150, math.sin(t) * 55
        if u > 0: v *= 1 - (u / 150) ** 3 * 0.85  # la proue en pointe
        X = u * dx - v * dy
        Y = (u * dy + v * dx) * 10 / 16
        pts.append((ccx + X, ccy + Y))
    for k in range(0, 80, 2):
        d.line((pts[k], pts[(k + 1) % 80]), fill=(205, 205, 225), width=3)
G.save(OUT + 'planche_voilier_gabarit.png')

# --- 2. les références de style : des pièces du port du jeu, agrandies au pixel près (× 4) ---
port = Image.open(R + 'assets/port_ile.png').convert('RGBA')
J = json.load(open(R + 'assets/port_ile.json'))
pieces = [('phare', 'phare'), ('halle_toit', 'toit de la halle'), ('sechoir', 'séchoir à filets'),
          ('caisses', 'caisses'), ('tonneaux', 'tonneaux'), ('ponton_E', 'ponton'), ('mat', 'mât')]
fermier = Image.open(R + 'assets/fermier.png').convert('RGBA').crop((0, 0, 16, 32))
Z = 4
imgs = [(n, port.crop((J[k][0], J[k][1], J[k][0] + J[k][2], J[k][1] + J[k][3]))) for k, n in pieces] + [('personnage', fermier)]
eau = Image.open(R + 'assets/eau.png').convert('RGBA').crop((0, 0, 64, 64))
W = 40 + sum(im.width * Z + 40 for _, im in imgs)
H = 110 + max(im.height for _, im in imgs) * Z + 70
Rf = Image.new('RGBA', (W, H), (245, 240, 230, 255))
dr = ImageDraw.Draw(Rf)
dr.text((40, 24), 'Références de style : le port du jeu (pixel art, vue de haut à 45°, lumière en haut à gauche)', fill=(60, 50, 40), font=B)
x = 40
for n, im in imgs:
    big = im.resize((im.width * Z, im.height * Z), Image.NEAREST)
    y = 110 + max(i.height for _, i in imgs) * Z - big.height
    Rf.alpha_composite(big, (x, y))
    dr.text((x, H - 50), n, fill=(90, 80, 70), font=P)
    x += big.width + 40
Rf.convert('RGB').save(OUT + 'planche_voilier_references.png')
# l'eau du jeu, en carreau agrandi
eau.resize((256, 256), Image.NEAREST).convert('RGB').save(OUT + 'planche_voilier_eau.png')
print(G.size, Rf.size)
