#!/usr/bin/env python3
# Maquettes à choisir : le HUD (trois propositions) et la petite bulle qui dit ce qu'est un meuble touché (six), posées
# sur une vraie capture du jeu (fond_hud.png, 412 × 860). 1 pixel d'art = 2 px CSS ; les planches sont au double.
# Usage : python3 scripts/ui/maquettes/hud_bulles.py [dossier] → hud_propositions.png, bulles_propositions.png
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(ICI)))
sys.path.insert(0, os.path.join(RACINE, 'scripts', 'ui'))
from fenetres import ARDOISE, CHENE, CONTOUR, LAITON, PAPIER, Toile, bruit, doux, plancher, rampe, rivet, ton  # noqa: E402
from fenetres_foyer import CORDE, SAPIN  # noqa: E402

SORTIE = sys.argv[1] if len(sys.argv) > 1 else ICI
AW, AH = 206, 430                                # l'écran, en pixels d'art
POLICE = os.path.join(RACINE, 'assets', 'police_dialogue.woff')
KRAFT = rampe([(84, 54, 38), (150, 104, 64), (196, 148, 96), (222, 180, 128), (240, 208, 162)], 120)
BRUN, CREME, BLANC = (62, 36, 26), (255, 240, 208), (255, 253, 248)
ROUGE = rampe([(96, 16, 26), (196, 44, 44), (240, 96, 76), (255, 176, 140)], 60)
BLEU = rampe([(20, 40, 104), (44, 104, 200), (92, 168, 240), (190, 228, 255)], 60)
VERT = rampe([(16, 64, 40), (50, 140, 60), (116, 196, 84), (206, 240, 150)], 60)
OR = rampe([(110, 62, 14), (214, 146, 30), (250, 204, 70), (255, 244, 176)], 60)
CREUX = rampe([(24, 14, 18), (54, 34, 30), (84, 56, 44)], 60)
ICONES = {n: Image.open(os.path.join(RACINE, 'assets', 'hud', n + '.png')).convert('RGBA')
          for n in ('coeur', 'eclair', 'smiley', 'piece', 'niveau', 'etoile')}


class Scene:
    """Le fond du jeu, une couche de pixel art par-dessus (Toile), puis les textes à la police du jeu."""

    def __init__(self):
        self.fond = Image.open(os.path.join(ICI, 'fond_hud.png')).convert('RGBA')
        self.t = Toile(AW, AH)
        self.textes = []

    def colle(self, im, x, y):
        self.t.im.alpha_composite(im, (x, y))
        self.t.px = self.t.im.load()

    def texte(self, x, y, s, c=BRUN, taille=16, ancre='la', bord=None):
        self.textes.append((x, y, s, c, taille, ancre, bord))

    def rendu(self):
        out = self.fond.resize((AW * 4, AH * 4), 0)
        out.alpha_composite(self.t.im.resize(out.size, 0))
        d = ImageDraw.Draw(out)
        d.fontmode = '1'
        for x, y, s, c, taille, ancre, bord in self.textes:
            f = ImageFont.truetype(POLICE, taille * 2)
            if bord:
                for dx in (-4, -2, 0, 2, 4):
                    for dy in (-4, -2, 0, 2, 4):
                        d.text((x * 4 + dx, y * 4 + dy), s, fill=bord, font=f, anchor=ancre)
            d.text((x * 4, y * 4), s, fill=c, font=f, anchor=ancre)
        return out


def largeur(s, taille=16):
    """La largeur d'un texte, en pixels d'art."""
    return math.ceil(ImageFont.truetype(POLICE, taille * 2).getlength(s) / 4)


def pose(sc, t, x, y):
    sc.colle(t.im, x, y)


def bois(w, h, s, larg=9, R=SAPIN, coins=2):
    """Un panneau de planches : le dessus éclairé, la face, le bas dans l'ombre, des angles rabattus."""
    t = Toile(w + 2, h + 2)
    dans = lambda x, y: not (min(x - 1, w - x) + min(y - 1, h - y) < coins)  # noqa: E731
    plancher(t, 1, 1, w + 1, h + 1, R, larg, s, 61, fond=dans)
    for y in range(1, h + 1):
        for x in range(1, w + 1):
            if y <= 2 or x == 1:
                t.melange(x, y, (255, 236, 190), 0.34)
            if y >= h - 1:
                t.assombrit(x, y, 0.42)
            if x == w:
                t.assombrit(x, y, 0.36)
    t.contour()
    return t


def papier(w, h, s, R=PAPIER, dechire=True):
    """Un parchemin : des taches douces, les bords roussis, le bas un peu déchiré."""
    t = Toile(w + 2, h + 4)
    for x in range(1, w + 1):
        bas = h + (round(1.6 * bruit(x // 2, 5, s)) if dechire else 0)
        for y in range(1, bas + 1):
            bord = min(x - 1, w - x, y - 1, bas - y)
            g = 0.76 + 0.1 * (doux(x, y, s, 9) - 0.5) + 0.05 * (bruit(x, y, s) - 0.5) - max(0, 3 - bord) * 0.09
            if y == 1 or x == 1:
                g += 0.14
            t.put(x, y, ton(R, max(0.05, min(0.99, g))))
    t.contour()
    return t


def corde(t, x, y0, y1):
    for y in range(y0, y1):
        for k in (0, 1):
            t.put(x + k, y, ton(CORDE, 0.72 - 0.3 * k + (0.18 if (y + k) % 3 == 0 else -0.12)))
        for q in (x - 1, x + 2):
            t.put(q, y, CONTOUR)


def barre(t, x, y, w, pct, R, h=4):
    """Une jauge : son creux, ce qui la remplit (un reflet en haut), le contour."""
    for j in range(-1, h + 1):
        for i in range(-1, w + 1):
            t.put(x + i, y + j, CONTOUR)
    plein = round(w * pct)
    for j in range(h):
        for i in range(w):
            if i < plein:
                g = (0.86 if j == 0 else 0.6 if j < h - 1 else 0.3) - 0.1 * i / w
                t.put(x + i, y + j, ton(R, g))
            else:
                t.put(x + i, y + j, ton(CREUX, 0.25 + 0.16 * j))


def visage():
    """Le personnage en buste, deux fois plus gros, pris au médaillon d'une capture du HUD d'aujourd'hui."""
    im = Image.open(os.path.join(ICI, 'visage_hud.png')).convert('RGBA')
    return im.resize((im.width * 2, im.height * 2), 0)


def ciel(t, x0, y0, w, h, rond=False):
    """Le ciel de 9 h : trois bandes, le soleil dans sa course, un nuage."""
    cx, cy = x0 + (w - 1) / 2, y0 + (h - 1) / 2
    R = rampe([(88, 160, 226), (142, 200, 240), (206, 234, 246)], 80)
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            if rond and math.hypot(x - cx, (y - cy)) > w / 2:
                continue
            t.put(x, y, ton(R, 0.08 + 0.84 * (y - y0) / h + 0.05 * bruit(x, y, 3)))


def soleil(t, cx, cy, r=3):
    for y in range(-r - 1, r + 2):
        for x in range(-r - 1, r + 2):
            d = math.hypot(x, y)
            if d <= r + 0.3:
                t.put(cx + x, cy + y, ton(OR, 0.86 - 0.12 * (x + y) / r - (0.2 if d > r - 0.7 else 0)))


def anneau(t, cx, cy, r, ep, pct, R, vide=CREUX):
    """Un anneau qui se remplit dans le sens des aiguilles d'une montre."""
    n = math.ceil(r + 1)
    for y in range(-n, n + 1):
        for x in range(-n, n + 1):
            d = math.hypot(x, y)
            if r - ep <= d <= r:
                a = (math.atan2(x, -y) / (2 * math.pi)) % 1
                t.put(cx + x, cy + y, ton(R if a <= pct else vide, 0.6 - 0.2 * (x + y) / r))
            elif r < d <= r + 1 or r - ep - 1 <= d < r - ep:
                t.put(cx + x, cy + y, CONTOUR)


def disque(t, cx, cy, r, c0, c1):
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if math.hypot(x, y) <= r:
                k = (y + r) / (2 * r)
                t.put(cx + x, cy + y, tuple(round(a + (b - a) * k) for a, b in zip(c0, c1)))


def boutons_du_bas(sc):
    """Le sac et l'outil en main, ceux d'aujourd'hui (ils sont déjà en bois et en cuir)."""
    im = Image.open(os.path.join(ICI, 'boutons_hud.png')).convert('RGBA')
    sc.fond.alpha_composite(im, (0, 0))


# ---------- le HUD ----------

def hud_bois():
    """A : des enseignes de bois pendues en haut de l'écran."""
    sc = Scene()
    boutons_du_bas(sc)
    t = sc.t
    for x in (16, 100):
        corde(t, x, 0, 9)
    pose(sc, bois(110, 42, 3), 3, 7)
    t = sc.t
    for x, y in ((8, 12), (109, 12), (8, 45), (109, 45)):
        rivet(t, x, y)
    # le portrait dans sa fenêtre
    for y in range(12, 46):
        for x in range(12, 44):
            t.put(x, y, CONTOUR if x in (12, 43) or y in (12, 45) else ton(PAPIER, 0.94 - 0.012 * (y - 12)))
    for k in range(13, 43):
        t.assombrit(k, 13, 0.35)
        t.assombrit(13, k + 1 if k < 44 else k, 0.25)
    v = visage()
    sc.colle(v.crop((0, 0, v.width, min(v.height, 31))), 28 - v.width // 2, 45 - min(v.height, 31))
    sc.colle(ICONES['niveau'], 3, 33)
    sc.texte(12.7, 43, '1', BRUN, 16, 'mm')
    for k, (n, p, R) in enumerate((('coeur', 0.85, ROUGE), ('eclair', 0.4, BLEU), ('smiley', 0.65, VERT))):
        y = 14 + 11 * k
        sc.colle(ICONES[n], 51 if n != 'eclair' else 52, y - 2)
        barre(sc.t, 64, y, 43, p, R)
    t = sc.t
    for x in (14, 52):
        corde(t, x, 50, 57)
    pose(sc, bois(56, 15, 9, 8), 5, 55)
    sc.colle(ICONES['piece'], 10, 58)
    sc.texte(24, 63.5, '1 450', CREME, 16, 'lm', BRUN)
    # à droite : le ciel, l'heure, le jour
    t = sc.t
    for x in (152, 194):
        corde(t, x, 0, 9)
    pose(sc, bois(62, 44, 14), 141, 7)
    t = sc.t
    for y in range(12, 28):
        for x in range(146, 199):
            t.put(x, y, CONTOUR)
    ciel(t, 147, 13, 51, 14)
    for k in range(0, 45):
        a = math.pi * (1 - k / 44)
        if k % 3 == 0:
            t.put(round(172 + 21 * math.cos(a)), round(26 - 10 * math.sin(a)), (255, 250, 226))
    soleil(t, 157, 18)
    sc.texte(173, 34, '9h10', CREME, 16, 'mm', BRUN)
    sc.texte(173, 44, 'Lun. 1 · Solaria', CREME, 13, 'mm', BRUN)
    # la languette du menu
    pose(sc, bois(9, 28, 21, 9), -2, 201)
    fleche(sc.t, 3, 215, CREME)
    return sc


def fleche(t, x, y, c):
    for k in range(4):
        for j in range(-3 + k, 4 - k):
            t.put(x + k, y + j, c)


def hud_parchemin():
    """B : une seule bande de parchemin, tout en haut ; la carte garde plus de place."""
    sc = Scene()
    boutons_du_bas(sc)
    pose(sc, papier(204, 25, 4), 0, -1)
    t = sc.t
    for x in range(0, AW):                      # l'ombre de la bande sur la carte
        for k in range(3):
            if not t.px[x, 28 + k][3]:
                t.put(x, 28 + k, (10, 12, 30), 90 - 28 * k)
    disque(t, 19, 20, 16, (255, 250, 236), (232, 214, 174))
    anneau(t, 19, 20, 18, 3, 0.55, OR)
    v = visage()
    sc.colle(v.crop((0, 0, v.width, 25)), 19 - v.width // 2, 9)
    anneau(sc.t, 19, 20, 18, 3, 0.55, OR)
    sc.colle(ICONES['niveau'], 26, 26)
    sc.texte(35.7, 36, '1', BRUN, 16, 'mm')
    for k, (n, p, R) in enumerate((('coeur', 0.85, ROUGE), ('eclair', 0.4, BLEU), ('smiley', 0.65, VERT))):
        x = 42 + 25 * k
        sc.colle(ICONES[n], x + 5, 2)
        barre(sc.t, x, 15, 19, p, R, 4)
    for x in (117, 160):                        # les traits à l'encre entre les parties
        for y in range(5, 22):
            sc.t.melange(x, y, (120, 82, 52), 0.55)
    sc.colle(ICONES['piece'], 121, 8)
    sc.texte(133, 13.5, '1 450', BRUN, 16, 'lm')
    sc.texte(164, 8, 'Lun. 1', BRUN, 16, 'lm')
    sc.texte(164, 18.5, '9h10', (140, 84, 44), 16, 'lm')
    soleil(sc.t, 197, 13, 4)
    for a in range(8):
        sc.t.put(round(197 + 6.6 * math.cos(a * math.pi / 4)), round(13 + 6.6 * math.sin(a * math.pi / 4)), ton(OR, 0.5))
    pose(sc, papier(9, 26, 8, dechire=False), -2, 202)
    fleche(sc.t, 3, 215, BRUN)
    return sc


def hud_leger():
    """C : presque rien : des icônes et des chiffres cernés, posés sur la carte."""
    sc = Scene()
    boutons_du_bas(sc)
    t = sc.t
    disque(t, 18, 19, 13, (255, 250, 236), (226, 206, 170))
    v = visage()
    sc.colle(v.crop((0, 0, v.width, 22)), 18 - v.width // 2, 10)
    anneau(sc.t, 18, 19, 14, 2, 0.55, OR)
    sc.colle(ICONES['etoile'], 26, 27)
    sc.texte(38, 32.5, '1', CREME, 16, 'lm', BRUN)
    for k, (n, p, R) in enumerate((('coeur', 0.85, ROUGE), ('eclair', 0.4, BLEU), ('smiley', 0.65, VERT))):
        y = 7 + 9 * k
        x = 38
        if k < 2:
            sc.colle(ICONES[n], x, y - 3)
            barre(sc.t, x + 12, y, 26, p, R, 3)
    sc.colle(ICONES['smiley'], 48, 24)
    barre(sc.t, 60, 27, 16, 0.65, VERT, 3)
    sc.colle(ICONES['piece'], 84, 4)
    sc.texte(97, 9.5, '1 450', CREME, 16, 'lm', BRUN)
    # la course du soleil : un arc, l'heure dessous
    t = sc.t
    for k in range(0, 61):
        a = math.pi * (1 - k / 60)
        x, y = round(176 + 24 * math.cos(a)), round(26 - 19 * math.sin(a))
        for dx, dy in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)):
            if not t.pris(x + dx, y + dy):
                t.put(x + dx, y + dy, CONTOUR)
    for k in range(0, 61):
        a = math.pi * (1 - k / 60)
        t.put(round(176 + 24 * math.cos(a)), round(26 - 19 * math.sin(a)), (255, 226, 140) if k <= 14 else (236, 226, 236))
    for x in range(156 - 5, 156 + 6):
        for y in range(11 - 5, 11 + 6):
            if math.hypot(x - 156, y - 11) <= 5.2:
                t.put(x, y, CONTOUR)
    soleil(t, 156, 11, 4)
    sc.texte(176, 20, '9h10', CREME, 16, 'mm', BRUN)
    sc.texte(176, 32, 'Lun. 1', CREME, 16, 'mm', BRUN)
    for k in range(3):                          # le menu : trois traits
        for x in range(4, 16):
            for y in range(208 + 5 * k, 211 + 5 * k):
                t.put(x, y, CONTOUR if x in (4, 15) or y != 209 + 5 * k else CREME)
    return sc


# ---------- la bulle d'un meuble : au-dessus du canapé (son haut : y = 86, son milieu : x = 62) ----------

CX, HAUT = 62, 84
NOM, PLUS = 'Canapé vert', 'Salon · bonheur +4'


def bulle_etiquette():
    """1 : une étiquette de papier kraft, son œillet, sa ficelle nouée au meuble."""
    sc = Scene()
    w = largeur(NOM) + 20
    t = Toile(w + 2, 18)
    for y in range(1, 17):
        for x in range(1, w + 1):
            if x < abs(y - 8.5) - 1.5:              # les deux coins coupés, côté œillet
                continue
            g = 0.66 + 0.12 * (doux(x, y, 5, 6) - 0.5) + 0.12 * (bruit(x, y, 6) - 0.5) + (0.18 if y == 1 else -0.24 if y == 16 or x == w else 0)
            t.put(x, y, ton(KRAFT, g))
    t.contour()
    for x, y in ((8, 7), (9, 7), (7, 8), (10, 8), (7, 9), (10, 9), (8, 10), (9, 10)):
        t.put(x, y, ton(LAITON, 0.7 if y < 9 else 0.4))
    for x, y in ((8, 8), (9, 8), (8, 9), (9, 9)):
        t.put(x, y, CONTOUR)
    x0 = CX - w // 2
    pose(sc, t, x0, HAUT - 24)
    for k in range(18):                         # la ficelle, de l'œillet au dossier
        x = x0 + 8 - round(4 * math.sin(k / 17 * math.pi)) + k // 3
        for c, d in ((CONTOUR, 1), (ton(CORDE, 0.8), 0)):
            sc.t.put(x + d, HAUT - 15 + k, c)
    sc.texte(x0 + 14, HAUT - 15.5, NOM, BRUN, 16, 'lm')
    return sc


def bulle_bd():
    """2 : une bulle claire, sa pointe ; le nom, puis la pièce et le bonheur."""
    sc = Scene()
    w = max(largeur(NOM), largeur(PLUS, 13)) + 12
    h = 24
    x0, y0 = CX - w // 2, HAUT - h - 8
    t = sc.t
    dedans = {(x, y) for y in range(h) for x in range(w) if min(x, w - 1 - x) + min(y, h - 1 - y) >= 2}
    dedans |= {(CX - x0 + i, h + j) for j in range(5) for i in range(-4 + j, 5 - j)}
    for x, y in dedans:
        t.put(x0 + x, y0 + y, (255, 253, 248) if y < h - 2 or y >= h else (228, 218, 232))
    for x, y in dedans:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in dedans:
                t.put(x0 + x + dx, y0 + y + dy, (74, 52, 110))
    sc.texte(CX, y0 + 7.5, NOM, (58, 40, 92), 16, 'mm')
    sc.texte(CX, y0 + 17, PLUS, (126, 96, 150), 13, 'mm')
    return sc


def bulle_bois():
    """3 : une planchette de bois clouée, comme les fenêtres du jeu."""
    sc = Scene()
    w = largeur(NOM) + 36
    x0, y0 = CX - w // 2, HAUT - 23
    pose(sc, bois(w, 17, 6, 9), x0, y0)
    for x in (x0 + 5, x0 + w - 3):
        rivet(sc.t, x, y0 + 9)
    for j in range(5):                          # la pointe, un éclat de bois
        for i in range(-4 + j, 5 - j):
            sc.t.put(CX + i, y0 + 18 + j, CONTOUR if abs(i) == 4 - j else ton(SAPIN[0], 0.45))
    sc.texte(x0 + 11, y0 + 9.5, NOM, CREME, 16, 'lm', BRUN)
    x = x0 + 13 + largeur(NOM)
    sc.colle(ICONES['smiley'], x, y0 + 5)
    sc.texte(x + 10, y0 + 9.5, '4', CREME, 16, 'lm', BRUN)
    return sc


def bulle_actions():
    """4 : un parchemin avec ce qu'on peut faire du meuble."""
    sc = Scene()
    actions = ["S'asseoir", 'Tourner', 'Ranger']
    larg = [largeur(a) + 8 for a in actions]
    w = sum(larg) + 4 * 2 + 10
    x0, y0 = max(2, CX - w // 2), HAUT - 42
    pose(sc, papier(w, 36, 12, dechire=False), x0, y0)
    t = sc.t
    for j in range(5):
        for i in range(-4 + j, 5 - j):
            t.put(CX + i, y0 + 37 + j, CONTOUR if abs(i) == 4 - j else ton(PAPIER, 0.62))
    sc.texte(x0 + 7, y0 + 9, NOM, BRUN, 16, 'lm')
    sc.colle(ICONES['smiley'], x0 + w - 24, y0 + 5)
    sc.texte(x0 + w - 13, y0 + 9.5, '+4', BRUN, 16, 'lm')
    x = x0 + 6
    for k, (a, l) in enumerate(zip(actions, larg)):
        pose(sc, bois(l, 15, 30 + k, 15, CHENE), x - 1, y0 + 17)
        sc.texte(x + l / 2, y0 + 25.5, a, CREME, 16, 'mm', BRUN)
        x += l + 4
    return sc


def bulle_ardoise():
    """5 : une petite ardoise dans son cadre, le nom à la craie."""
    sc = Scene()
    w = largeur(NOM) + 16
    x0, y0 = CX - w // 2, HAUT - 26
    pose(sc, bois(w, 20, 17, 20, CHENE, 1), x0, y0)
    for y in range(4, 18):
        for x in range(4, w - 1):
            g = 0.42 + 0.3 * (doux(x, y, 4, 8) - 0.5) + 0.08 * bruit(x, y, 9) - (0.2 if y == 4 or x == 4 else 0)
            sc.t.put(x0 + x, y0 + y, ton(ARDOISE, g))
    for j in range(4):
        for i in range(-3 + j, 4 - j):
            sc.t.put(CX + i, y0 + 21 + j, CONTOUR if abs(i) == 3 - j else ton(CHENE[0], 0.5))
    sc.texte(CX + 0.5, y0 + 11, NOM, (244, 244, 236), 16, 'mm')
    return sc


def bulle_legere():
    """6 : le nom cerné, sans cadre, et une petite flèche ; il s'efface seul."""
    sc = Scene()
    sc.texte(CX, HAUT - 13, NOM, CREME, 16, 'mm', BRUN)
    for j in range(4):
        for i in range(-3 + j, 4 - j):
            sc.t.put(CX + i, HAUT - 6 + j, BRUN if abs(i) == 3 - j or j == 0 else CREME)
    return sc


# ---------- les planches ----------

def planche(cases, cadre, cols, titre):
    f, g = ImageFont.truetype(POLICE, 44), ImageFont.truetype(POLICE, 32)
    x0, y0, x1, y1 = [4 * k for k in cadre]
    lw, lh, m = x1 - x0, y1 - y0, 32
    rangs = math.ceil(len(cases) / cols)
    out = Image.new('RGB', (cols * lw + (cols + 1) * m, 110 + rangs * (lh + 110 + m)), (246, 240, 228))
    d = ImageDraw.Draw(out)
    d.fontmode = '1'
    d.text((m, 30), titre, fill=BRUN, font=f)
    for k, (nom, sous, fn) in enumerate(cases):
        x, y = m + (k % cols) * (lw + m), 110 + (k // cols) * (lh + 110 + m)
        d.text((x, y), nom, fill=BRUN, font=f)
        d.text((x, y + 58), sous, fill=(120, 84, 60), font=g)
        out.paste(fn().rendu().crop((x0, y0, x1, y1)).convert('RGB'), (x, y + 108))
        d.rectangle((x - 2, y + 106, x + lw + 1, y + 108 + lh), outline=BRUN, width=2)
    return out


if __name__ == '__main__':
    planche([('A. Enseignes de bois', 'pendues en haut, comme les fenêtres', hud_bois),
             ('B. Bande de parchemin', 'une ligne : la carte respire', hud_parchemin),
             ('C. Léger', 'sans cadre, posé sur la carte', hud_leger)], (0, 0, AW, AH), 3, 'Le HUD : trois propositions').save(
        os.path.join(SORTIE, 'hud_propositions.png'))
    planche([('1. Étiquette', 'le nom, sur du kraft', bulle_etiquette), ('2. Bulle claire', 'le nom, la pièce, le bonheur', bulle_bd),
             ('3. Planchette', 'le nom et le bonheur', bulle_bois), ('4. Parchemin', "avec ce qu'on peut faire", bulle_actions),
             ('5. Ardoise', 'le nom à la craie', bulle_ardoise), ('6. Léger', "un mot qui s'efface seul", bulle_legere)],
            (0, 30, 172, 124), 2, 'Le meuble touché : six bulles').save(os.path.join(SORTIE, 'bulles_propositions.png'))
