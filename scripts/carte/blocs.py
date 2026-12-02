# Les blocs qu'on pose sur la ferme générée (docs/carte-generee.md, étapes 4 et 5b), vus de
# haut à 45° comme la carte et ses bâtiments : de chaque bloc on voit le dessus (raccourci) et
# la face avant (tournée vers le bas de l'écran). Des images de 16 × 24 côte à côte ; le bas de
# chaque image est le bas de sa case, le haut dépasse sur la case du dessus.
#
#   python3 scripts/carte/blocs.py            écrit assets/blocs.png, assets/murs_hauts.png et assets/clotures.png
#                                             (les murs une case plus hauts des maisons de la
#                                             carte de transition, voir murs_hauts() ; puis le
#                                             réverbère, deux blocs de haut : reverbere())
#   python3 scripts/carte/blocs.py --apercu   écrit aussi apercu_blocs.png (la planche, puis
#                                             une pièce close sur l'herbe de la carte)
#
# La projection : une hauteur de h px se voit sur h × HAUT, une profondeur de p px (du devant
# de la case vers le fond) sur p × FOND. Un mur plein (16 de haut, 16 de fond) : 14 px de face
# et 10 de dessus, soit les 24 de l'image.
#
# Les couleurs sont celles des bâtiments (PALETTE_SERRE de scripts/batiments/style_v2.py : la
# pierre et le bois de la maison, de l'étable, du moulin, du puits) ; le contour, le brun sombre
# du puits. Lumière en haut à gauche : le dessus est le plus clair, le bord gauche éclairé, le
# bord droit dans l'ombre. Pas d'ombre portée : la scène peint celles du soleil d'après la
# silhouette de chaque image (js/carte/ferme/soleil.js).
#
# Ordre des images (js/carte/ferme/config.js, BLOCS_CARTE.frames) :
#   0 à 13 : mur_pierre (seul), porte, atelier, paillasse, drap (la couverture, posée par-dessus
#            le dormeur), four, cuisiniere, panneau, batterie, nichoir (le bloc clé du
#            Poulailler), mangeoire (de l'Étable), bac_semis (de la Serre), coffre_grain (du
#            Silo), meule (du Moulin) ;
#   14 à 29 : le mur raccordé à ses voisins (BLOCS_CARTE.murs) : 14 + masque, masque : 1 un mur
#            au-dessus, 2 à droite, 4 au-dessous, 8 à gauche (une porte compte à gauche et à
#            droite, pas au-dessus ni au-dessous : un mur s'arrête devant une porte percée dans
#            un mur vertical, sa face avant se voit) ;
#   30 : la porte percée dans un mur vertical (BLOCS_CARTE.porteVerticale) : le seuil vu de
#            haut, le battant ouvert contre le montant ;
#   31 à 46 : le plancher (BLOCS_CARTE.sols) : 31 + masque des planchers voisins, à plat sur sa
#            case (les 16 px du bas de l'image), sous les blocs qu'on pose dessus ;
#   47 à 49 : le four qui cuit (BLOCS_CARTE.feu) : ses flammes bougent, une image après
#            l'autre (FLAMMES) ;
#   50 à 65 : la barrière raccordée à ses voisines (BLOCS_CARTE.barrieres + masque) ;
#   66 à 68 : la lanterne scintillante (BLOCS_CARTE.lanterne) : éteinte, puis allumée (deux
#            images qui alternent, la nuit) ;
#   69 et 70 : l'escalier, puis son haut vu de l'étage (BLOCS_CARTE.escalier, un essai).
#   71 et 72 : la ruche, vide puis pleine (le miel se devine : BLOCS_CARTE.frames.ruche,
#            ruche_pleine).
#   73 : le bac à fleurs (BLOCS_CARTE.frames.bac_fleurs).
#   74 à 80 : la botteleuse (BLOCS_CARTE.frames) : l'entonnoir, la machine à l'arrêt puis en
#            marche, le convoyeur (deux images qui alternent quand la bande tourne), puis son
#            dernier segment (le rouleau d'où la botte tombe ; deux images aussi).
#   81 à 88 : la meule qui moud (BLOCS_CARTE.meule) : sa pierre du dessus et sa manivelle
#            tournent, une image après l'autre (un tour en 8 images).
#   89 : la boîte à nourriture ;
#   90 à 201 : les modèles de sols (BLOCS_CARTE.modelesSols, MODELES_SOLS) : 16 images
#            raccordées chacun, comme le plancher ;
#   202 à 208 : les modèles de portes percées dans un mur vertical (BLOCS_CARTE.portesVerticales,
#            MODELES_PORTES) ;
#   209 à 225 : le réservoir et les outils des chaînes de production ;
#   226 à 228 : la terrasse : la table, la chaise et le banc de jardin (BLOCS_CARTE.frames) ;
#   229 à 232 : la chaise de jardin de dos, de profil, puis le banc de dos, de profil (BLOCS_CARTE.sens) ;
#   233 à 248 : les collections des biomes (le lot 4 : data/plans.json) : banc et table en rondins, chaise
#            peinte, jarre aux coquillages, lanterne de papier, bassin aux nénuphars, banc et jardinière de
#            pierre, pergola, bac de lavande ; puis le banc en rondins, la chaise peinte et le banc de pierre,
#            de dos puis de profil.
#   249 à 252 : la cuisinière qui cuit (BLOCS_CARTE.cuisine) : le feu du foyer et les flammes sous la
#            marmite bougent, une image après l'autre (la 6 : éteinte, le foyer sombre).
#   253 : le mortier et son pilon (la station des colorants, js/engine/kitchen.js) : sur un petit établi, le
#            mortier de pierre et sa poudre violette, deux pots de colorant (rouge, bleu), un petit bouquet.
#   254 : le tonnelet d'affinage et de fermentation (js/engine/tonnelets.js ; rendu par scripts/carte/tonnelet.py).
#   255-257 : le bac à compost vide, peu rempli, plus qu'à moitié (js/engine/compost.js ; rendu par scripts/carte/compost.py).
# Un mur qui a un voisin au-dessous n'a pas de face avant : son dessus descend jusqu'au bas de
# la case et rejoint celui du voisin (un côté de la pièce fait une bande continue, seul le
# dernier mur montre sa face). Les pierres suivent la case dans la carte (un motif de 16 px de
# période) : deux murs voisins se raccordent sans couture.
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tonnelet import tonnelet as _tonnelet  # noqa: E402
from compost import compost as _compost  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))  # scripts/pixel.py
sys.path.insert(0, os.path.join(HERE, '..', 'batiments'))  # style_v2.py
from pixel import ASSETS, BAYER, ROOT, T, contour, hasard, rangee  # noqa: E402
from nuances import bruit, rampe, ton  # noqa: E402
from style_v2 import PALETTE_SERRE as PS  # noqa: E402

# les matières de brique et de pierre de taille (scripts/carte/briques.py, venues des immeubles
# de l'ancienne ville)
sys.path.append(HERE)   # (commun.py)
import briques as VB  # noqa: E402

W, H = 16, 24
HAUT, FOND = 14 / 16, 10 / 16
BAS = H - 1                        # la rangée du pied (le bas de la case)
FACE = round(16 * HAUT)            # la face d'un mur plein : 14 px
CHAPE = H - FACE                   # son dessus : 10 px (rangées 0 à 9)
LINTEAU = 4                        # le linteau de la porte, bien plus fin

# ---------- les matières (du plus sombre au plus clair) ----------
OUT = (36, 30, 20)                                     # le contour (celui du puits)
PIERRE = [(72, 64, 52)] + list(PS['pierre'])           # 0 : le joint, puis les 5 tons
BOIS = list(PS['bois'])
CADRE = list(PS['cadre'])
TOIT = list(PS['toit'])
FER = [(34, 38, 46), (62, 68, 80), (98, 106, 118), (146, 154, 164), (196, 202, 208)]
PAILLE = [(112, 78, 30), (168, 124, 50), (208, 166, 76), (236, 206, 122), (250, 232, 170)]
TOILE = [(118, 102, 78)] + list(PS['toile'])
LAINE = [(80, 26, 30), (136, 44, 44), (178, 70, 60), (214, 112, 88)]
FEU = [(70, 20, 12), (176, 58, 24), (232, 122, 36), (252, 196, 72), (255, 240, 176)]
TERRE = [(40, 28, 18), (62, 44, 28), (86, 62, 40), (108, 82, 54)]
VERT = [(30, 66, 36), (52, 104, 48), (88, 150, 64), (146, 196, 92)]
CELLULE = [(22, 34, 62), (36, 62, 112), (62, 104, 164), (138, 182, 226)]
OEUF = [(206, 192, 164), (238, 228, 206), (252, 248, 236)]

# les rampes de nuances (scripts/carte/nuances.py) : 40 tons interpolés entre quelques couleurs clés,
# pour les blocs dessinés avec dégradés (le nichoir, les blocs des chaînes de production)
R_CHENE = rampe([(46, 30, 18), (82, 56, 34), (124, 88, 54), (164, 124, 80), (204, 166, 112), (232, 204, 150)])
R_MIEL = rampe([(70, 40, 16), (118, 74, 30), (162, 112, 48), (200, 150, 70), (228, 186, 104), (246, 218, 150)])
R_FER = rampe([(24, 26, 32), (52, 58, 68), (92, 100, 112), (142, 150, 160), (200, 206, 212), (240, 244, 248)])
R_TOLE = rampe([(26, 40, 38), (46, 76, 70), (72, 118, 106), (110, 162, 144), (160, 206, 186), (214, 240, 226)])
R_ROUGE = rampe([(52, 14, 12), (110, 30, 24), (166, 50, 40), (212, 88, 66), (240, 148, 118), (252, 206, 184)])
R_GOMME = rampe([(14, 14, 18), (30, 30, 36), (50, 50, 58), (78, 78, 88), (112, 112, 124)])
R_CUIVRE = rampe([(70, 34, 14), (130, 70, 30), (190, 116, 56), (232, 168, 96), (252, 222, 168)])
R_VERRE = rampe([(20, 40, 52), (40, 78, 98), (74, 128, 156), (130, 184, 208), (214, 240, 248)])
R_LAIT = rampe([(150, 148, 140), (200, 198, 188), (234, 232, 222), (252, 252, 246)])
R_JUS = rampe([(110, 40, 8), (176, 78, 18), (226, 128, 36), (250, 186, 80), (255, 230, 160)])
R_PAILLE = rampe([(112, 78, 30), (168, 124, 50), (214, 176, 90), (246, 226, 160)])
R_OEUF = rampe([(168, 150, 120), (214, 200, 172), (240, 232, 214), (255, 252, 244)])
R_FEU = rampe([(90, 20, 10), (190, 60, 20), (240, 130, 36), (255, 206, 90), (255, 248, 200)])
R_VOYANT = rampe([(30, 60, 30), (60, 140, 60), (120, 230, 120), (220, 255, 220)])
R_FONTE = rampe([(14, 14, 16), (32, 32, 36), (56, 56, 62), (90, 90, 98), (140, 140, 150)])


def rcyl(t, x0, x1, y0, y1, r, base=0.52, ecl=0.30, reflet=True, s=0):
    """La face d'un cylindre debout, de x0 à x1 et de y0 à y1 : un dégradé arrondi (clair à gauche,
    sombre à droite), un reflet étroit, un peu plus sombre en bas."""
    for x in range(x0, x1 + 1):
        u = 2 * (x + .5 - x0) / max(1, x1 + 1 - x0) - 1          # -1 à gauche, 1 à droite
        for y in range(y0, y1 + 1):
            f = (y - y0) / max(1, y1 - y0)
            lum = base - ecl * u - 0.12 * u * u - 0.08 * f + 0.02 * bruit(x, y, s)
            if reflet and -0.62 < u < -0.38:
                lum += 0.18
            t.put(x, y, ton(r, lum))


def rell(t, cx, cy, rx, ry, f):
    """Une ellipse pleine ; f(u, v, d) : la couleur (u, v de -1 à 1 ; d : 0 au centre, 1 au bord)."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d = u * u + v * v
            if d <= 1:
                t.put(x, y, f(u, v, d))


def rboite(t, x0, x1, base, hf, hd, r, joints=None, s=0):
    """Une boîte vue de haut à 45° : son dessus (hd px, éclairé, plus clair au fond), son arête
    claire, sa face (hf px) en dégradé de gauche à droite et un peu plus sombre en bas ; joints :
    tous les combien de px une planche (sur la face). Renvoie (haut du dessus, haut de la face)."""
    yf, yd = base - hf + 1, base - hf - hd + 1
    for y in range(yd, yf):
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0)
            t.put(x, y, ton(r, 0.80 - 0.12 * u + 0.06 * (yf - y) / max(1, hd) + 0.02 * bruit(x, y, s)))
    for y in range(yf, base + 1):
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0)
            lum = 0.56 - 0.22 * u - 0.10 * (y - yf) / max(1, hf) + 0.025 * bruit(x, y, s + 1)
            if joints and (y - yf) % joints == joints - 1:
                lum -= 0.14
            if x == x0:
                lum += 0.16
            elif x == x1:
                lum -= 0.12
            t.put(x, y, ton(r, lum))
    for x in range(x0, x1 + 1):
        t.put(x, yf - 1, ton(r, 0.95 - 0.15 * (x - x0) / max(1, x1 - x0)))
    return yd, yf


def rrivet(t, x, y, r=None):
    t.put(x, y, ton(r or R_FER, 0.92))


def rvoyant(t, x, y, allume):
    """Le voyant : une lampe d'un pixel dans sa bague ; allumé, un halo vert autour."""
    t.put(x, y, ton(R_VOYANT, 0.95 if allume else 0.12))
    t.put(x, y + 1, ton(R_FER, 0.15))
    if allume:
        for dx, dy in ((-1, 0), (1, 0), (0, -1)):
            t.put(x + dx, y + dy, ton(R_VOYANT, 0.55))
FARINE = [(196, 188, 170), (236, 232, 222)]
ROUGE, NOIR = (178, 52, 44), (40, 40, 44)
INFRA = [(42, 24, 56), (72, 46, 104), (110, 74, 150), (152, 112, 196), (200, 164, 232)]   # le bois de l'infra-monde
LUEUR = [(14, 58, 64), (31, 140, 138), (79, 240, 210), (200, 255, 244)]                   # le champignon lumineux


class Toile:
    """Une image de W × H et ses pinceaux."""

    def __init__(self, im=None):
        self.im = im.copy() if im else Image.new('RGBA', (W, H), (0, 0, 0, 0))
        self.px = self.im.load()

    def put(self, x, y, c):
        if 0 <= x < W and 0 <= y < H and c is not None:
            self.px[int(x), int(y)] = tuple(c[:3]) + (255,)

    def get(self, x, y):
        return self.px[x, y] if 0 <= x < W and 0 <= y < H else (0, 0, 0, 0)

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.put(x, y, c)

    def efface(self, x, y):
        if 0 <= x < W and 0 <= y < H:
            self.px[x, y] = (0, 0, 0, 0)

    def fini(self):
        """L'image, entourée du contour sombre (les objets ; les murs posent le leur)."""
        return contour(self.im, OUT)


def trame(x, y, t):
    """Vrai pour une proportion t des pixels (trame ordonnée) : un fondu sans demi-teinte."""
    return BAYER[y % 4][x % 4] < t * 16


def boite(t, x0, x1, base, h, p, dessus, face, arete=True):
    """Un bloc droit vu de haut : sa face avant (h px de haut, avant projection) posée sur la
    rangée `base`, de x0 à x1, et son dessus (p px de fond) au-dessus. dessus, face : des
    fonctions (x, y) -> couleur, ou une rampe (le dessus clair, la face au ton moyen, son bord
    gauche éclairé, son bord droit dans l'ombre). Renvoie (haut du dessus, haut de la face)."""
    hf, hd = round(h * HAUT), round(p * FOND)
    yf, yd = base - hf + 1, base - hf - hd + 1
    fd = dessus if callable(dessus) else (lambda x, y, r=dessus: r[4] if x == x0 else r[3])
    ff = face if callable(face) else (lambda x, y, r=face: r[3] if x == x0 else r[1] if x == x1 else r[2])
    for y in range(yd, yf):
        for x in range(x0, x1 + 1):
            t.put(x, y, fd(x, y))
    for y in range(yf, base + 1):
        for x in range(x0, x1 + 1):
            t.put(x, y, ff(x, y))
    if arete and hf and not callable(dessus):
        for x in range(x0, x1 + 1):              # l'arête du dessus, éclairée
            t.put(x, yf - 1, dessus[4])
    return yd, yf


def planches(r, sens='v', pas=4, x0=0, y0=0):
    """Une surface de planches (rampe r) : joints sombres tous les `pas` px, le fil du bois ;
    sens 'v' : planches debout, 'h' : couchées."""
    def f(x, y):
        u, v = (x - x0, y - y0) if sens == 'v' else (y - y0, x - x0)
        if u % pas == pas - 1:
            return r[0]
        k = u // pas
        if (v + 3 * k) % 7 == 0 and hasard(k, v // 7) < 0.6:
            return r[1]                          # un nœud, une fente
        return r[2] if hasard(k, 3) < 0.4 else r[3]
    return f


def pieds(t, xs, y0, y1, r=BOIS):
    """Des pieds de 2 px de large (le gauche éclairé), de y0 à y1."""
    for x in xs:
        for y in range(y0, y1 + 1):
            t.put(x, y, r[2])
            t.put(x + 1, y, r[1])


# ---------- le mur en pierre ----------

def pierre_dessus(x, y):
    """Les dalles du dessus d'un mur : rangées de 4 px, joints décalés ; v suit la carte."""
    v = (y - 8) % 16
    rang = v // 4
    u = (x + (4 if rang % 2 else 0)) % 16
    if v % 4 == 3 or u % 8 == 7:
        return PIERRE[1]
    if v % 4 == 0 or u % 8 == 0:
        return PIERRE[5]                         # le haut et la gauche de la dalle, éclairés
    return PIERRE[4] if hasard(rang, u // 8) < 0.55 else PIERRE[3]


# les joints verticaux de chaque assise de la face (période 16)
ASSISES = [(0, 6, 11), (3, 9, 14), (1, 7, 12)]


def pierre_face(x, y):
    """Les moellons de la face avant : assises de 4 px sous l'arête de la chape, le bas du mur
    un ton plus sombre."""
    v = y - (CHAPE + 1)
    rang, w = v // 4, v % 4
    joints = ASSISES[rang % len(ASSISES)]
    if w == 3 or x % 16 in joints:
        return PIERRE[0]
    bas = v >= BAS - CHAPE - 5                   # (les deux dernières assises)
    if w == 0:
        return PIERRE[2 if bas else 3]
    if w == 2 or (x + 1) % 16 in joints:
        return PIERRE[1]
    return PIERRE[2] if (bas or hasard(rang, x // 5) < 0.35) else PIERRE[3]


def mur(m):
    """Le mur de masque m (1 haut, 2 droite, 4 bas, 8 gauche : les voisins qui le
    prolongent)."""
    t = Toile()
    n, e, s, w = (m & 1, m & 2, m & 4, m & 8)
    fin = BAS if s else CHAPE - 1               # la dernière rangée du dessus
    for y in range(0, fin + 1):
        for x in range(W):
            t.put(x, y, pierre_dessus(x, y))
    if not s:
        for x in range(W):
            t.put(x, CHAPE - 1, PIERRE[5])       # l'arête de la chape
            t.put(x, CHAPE, PIERRE[0])           # son ombre sur la face
            t.put(x, BAS, OUT)                   # le pied
        for y in range(CHAPE + 1, BAS):
            for x in range(W):
                t.put(x, y, pierre_face(x, y))
    # les bords libres : contour, liseré clair à gauche, ombre à droite
    if not n:
        for x in range(W):
            t.put(x, 1, PIERRE[5])
            t.put(x, 0, OUT)
    if not w:
        for y in range(1, H):
            t.put(1, y, PIERRE[5] if y <= fin else PIERRE[3])
        for y in range(H):
            t.put(0, y, OUT)
    if not e:
        for y in range(1, H):
            t.put(14, y, PIERRE[2] if y <= fin else PIERRE[1])
        for y in range(H):
            t.put(15, y, OUT)
    if not s:
        for x in range(W):
            t.put(x, BAS, OUT)
    # un mur qui descend (voisin au-dessous) à côté d'un mur qui ne descend pas : l'arête
    # entre son dessus et la face avant du voisin
    if s and e:
        for y in range(CHAPE, H):
            t.put(15, y, OUT)
    if s and w:
        for y in range(CHAPE, H):
            t.put(0, y, OUT)
    # les coins libres arrondis
    if not n and not w:
        t.efface(0, 0)
    if not n and not e:
        t.efface(15, 0)
    return t.im


def porte():
    """La porte dans un mur horizontal, comme le bloc de la première version : un linteau de
    pierre fin (LINTEAU rangées, bien moins haut que la chape des murs voisins), le bas aligné
    sur l'arête de leur chape ; au-dessous, une porte de planches cintrée sur presque toute la
    largeur de la case, ses deux pentures et sa poignée, le seuil en bas."""
    t = Toile()
    yl = CHAPE - LINTEAU                         # le haut du linteau ; son bas : l'arête des murs
    for y in range(LINTEAU):                     # le linteau : contour, dessus, l'arête claire
        for x in range(W):
            t.put(x, yl + y, (OUT, PIERRE[4], PIERRE[3], PIERRE[5])[y])
    t.put(15, yl + 2, PIERRE[2])
    x0, x1, y0 = 2, 13, CHAPE                    # le battant, de x0 à x1
    bois = planches([CADRE[1], BOIS[1], BOIS[2], BOIS[3]], pas=2, x0=x0)
    for y in range(y0, H):
        t.put(0, y, OUT)
        t.put(15, y, OUT)
        t.put(1, y, CADRE[0])                    # le chambranle
        t.put(14, y, CADRE[0])
        for x in range(x0, x1 + 1):
            t.put(x, y, bois(x, y))
    # le cintre : les coins du haut restent en pierre, l'arc sombre au-dessus du battant
    for x, y, c in ((1, y0, PIERRE[3]), (2, y0, PIERRE[3]), (3, y0, PIERRE[2]), (12, y0, PIERRE[2]), (13, y0, PIERRE[1]), (14, y0, PIERRE[1]),
                    (1, y0 + 1, PIERRE[3]), (14, y0 + 1, PIERRE[1])):
        t.put(x, y, c)
    for x, y in ((4, y0), (5, y0), (10, y0), (11, y0), (2, y0 + 1), (3, y0 + 1), (12, y0 + 1), (13, y0 + 1)):
        t.put(x, y, CADRE[0])
    for x in range(6, 10):
        t.put(x, y0, CADRE[0])
    for x in range(4, 12):                       # le haut du battant, éclairé
        t.put(x, y0 + 1, BOIS[3] if x % 2 else BOIS[2])
    for y in (y0 + 3, y0 + 10):                  # les pentures
        for x in range(x0, x1 + 1):
            t.put(x, y, FER[1])
        t.put(x0, y, FER[2])
        t.put(x1, y, FER[0])
    t.put(x1 - 2, y0 + 6, FER[4])                # la poignée
    t.put(x1 - 2, y0 + 7, FER[0])
    for x in range(1, 15):                       # le seuil
        t.put(x, BAS - 1, CADRE[2])
        t.put(x, BAS, OUT)
    return t.im


def porte_verticale(tons=None):
    """La porte percée dans un mur vertical : de haut, le seuil de planches entre les deux
    bouts du mur, et le battant ouvert, debout contre le montant de droite (`tons` : ceux de
    son chant, clair, moyen, sombre, ombre ; le bois de la porte de planches sans eux)."""
    clair, moyen, sombre, ombre = tons or (BOIS[4], BOIS[3], BOIS[2], BOIS[1])
    t = Toile()
    y0 = H - T                                   # le haut de la case
    seuil = planches([CADRE[1], BOIS[1], BOIS[2], BOIS[3]], 'h', pas=4, y0=y0)
    for y in range(y0, H):
        for x in range(1, W - 1):
            t.put(x, y, seuil(x, y))
        t.put(1, y, BOIS[4])
        t.put(W - 2, y, BOIS[0])
        t.put(0, y, OUT)
        t.put(W - 1, y, OUT)
    for x in range(W):
        t.put(x, y0, OUT)
        t.put(x, BAS, OUT)
    # le battant : une planche debout, son chant vu de haut puis son bas vu de face
    yb, yp = y0 - 4, BAS - 6
    for y in range(yb, BAS):
        t.put(11, y, clair if y < yp else sombre)
        t.put(12, y, moyen if y < yp else ombre)
        t.put(10, y, OUT)
        t.put(13, y, OUT)
    for x in (11, 12):
        t.put(x, yb - 1, OUT)
        t.put(x, BAS, OUT)
        t.put(x, yp - 1, clair)
    t.put(11, yb + 3, FER[2])
    t.put(11, yp + 2, FER[2])
    return t.im


# ---------- les modèles de portes ----------
# Les portes qu'on fabrique à l'Atelier en plus de la porte de planches (MODELES_PORTES, dans
# l'ordre de BLOCS_CARTE.hauts.modelesPortes) : chacune peint son battant (une fonction de la
# rangée u et de la colonne v d'un battant de w × h px : sa couleur), et les tons de son chant
# quand elle est ouverte dans un mur vertical (porte_verticale : clair, moyen, sombre, ombre).
# Le même battant, plus petit, a servi à dessiner l'icône de son objet (assets/icones/).
CHENE = [(48, 28, 16), (78, 46, 26), (106, 66, 38), (140, 92, 54)]
GRANGE = [(84, 22, 20), (132, 38, 32), (168, 54, 42), (200, 86, 66)]
BLANC_GRANGE = (232, 228, 214)
BLEU_PORTE = [(24, 40, 72), (42, 70, 118), (64, 100, 156), (108, 146, 194)]
VERT_ECURIE = [(22, 52, 32), (36, 84, 50), (54, 118, 68), (94, 158, 98)]
CREME = [(150, 146, 132), (196, 192, 178), (224, 220, 206), (246, 244, 234)]
LAITON = [(120, 86, 30), (206, 164, 70), (244, 214, 120)]
VITRE_PORTE = [(46, 68, 92), (92, 132, 166), (150, 192, 216), (214, 236, 244)]


def _panneau(u, v, u0, u1, v0, v1, tons, creux=False):
    """Un panneau de u0..u1 × v0..v1 : en relief (le haut et la gauche éclairés), ou en creux
    (l'inverse) ; None hors de lui."""
    if not (u0 <= u <= u1 and v0 <= v <= v1):
        return None
    sombre, moyen, clair = tons
    haut = u == u0 or v == v0
    bas = u == u1 or v == v1
    if haut:
        return sombre if creux else clair
    if bas:
        return clair if creux else sombre
    return moyen


def battant_chene(u, v, w, h):
    """Du chêne sombre : deux panneaux en relief en haut, deux en bas, une poignée de laiton."""
    C, mid, rail = CHENE, w // 2, round(h * 0.45)
    if (u, v) == (rail + 1, w - 3):
        return LAITON[2]
    if (u, v) == (rail + 2, w - 3):
        return LAITON[0]
    for u0, u1 in ((1, rail - 1), (rail + 2, h - 2)):
        for v0, v1 in ((1, mid - 2), (mid + 1, w - 2)):
            p = _panneau(u, v, u0, u1, v0, v1, (C[0], C[2], C[3]))
            if p:
                return p
    return C[1] if (u + 2 * v) % 7 else C[0]


def battant_vitre(u, v, w, h):
    """Un cadre de bois clair, quatre carreaux en haut, un panneau plein en bas."""
    g = round(h * 0.58)
    if (u, v) == (g + 2, w - 3):
        return FER[4]
    if 1 <= u <= g - 1 and 1 <= v <= w - 2:
        if v == w // 2 or u == g // 2:
            return BOIS[3]                       # les croisillons
        if u == 1 or v == 1:
            return VITRE_PORTE[0]                # l'ombre du cadre sur le verre
        return VITRE_PORTE[3] if (u + v) % 6 in (0, 1) else VITRE_PORTE[1]
    p = _panneau(u, v, g + 1, h - 2, 1, w - 2, (BOIS[1], BOIS[2], BOIS[4]))
    return p or BOIS[3]


def battant_grange(u, v, w, h):
    """Des planches rouges dans un cadre blanc, croisé d'un X blanc."""
    t = u / (h - 1) * (w - 1)
    if v in (0, w - 1) or u in (0, h - 1) or abs(v - t) < 0.75 or abs(v - (w - 1 - t)) < 0.75:
        return BLANC_GRANGE
    return GRANGE[1] if v % 3 == 2 else GRANGE[3] if v % 3 == 0 and u % 5 == 1 else GRANGE[2]


def battant_bleu(u, v, w, h):
    """Des planches peintes en bleu, deux pentures noires, une poignée de fer."""
    if (u, v) == (h // 2, w - 2):
        return FER[4]
    if u in (2, h - 4) and v <= w - 3:
        return FER[1] if v == w - 3 else FER[0]
    return BLEU_PORTE[3] if v % 3 == 0 else BLEU_PORTE[1] if v % 3 == 2 else BLEU_PORTE[2]


def battant_fer(u, v, w, h):
    """Des plaques de fer rivetées, l'une au-dessus de l'autre, un anneau pour l'ouvrir."""
    if (u, v) in ((h // 2, w - 3), (h // 2 + 1, w - 4), (h // 2 + 1, w - 2), (h // 2 + 2, w - 3)):
        return FER[4]
    if v in (0, w - 1) or u == h - 1:
        return FER[1]
    if u % 5 == 4:
        return FER[0]                            # la jointure de deux plaques
    if u % 5 == 1 and v in (1, w - 2):
        return FER[4]                            # un rivet
    return FER[3] if u % 5 == 0 else FER[2]


def battant_ecurie(u, v, w, h):
    """La porte d'écurie, verte : deux vantaux l'un au-dessus de l'autre, chacun barré d'une
    écharpe, la tablette de bois entre eux."""
    s, V = h // 2, VERT_ECURIE
    if u == s:
        return BOIS[4]                           # la tablette
    if u == s + 1:
        return V[0]                              # son ombre
    if (u, v) == (s - 2, w - 3):
        return FER[4]
    if v in (0, w - 1) or u in (0, h - 1):
        return V[1]
    u0, hh = (0, s) if u < s else (s + 1, h - s - 1)
    t = (u - u0) / max(1, hh - 1) * (w - 1)
    if abs(v - (w - 1 - t)) < 0.75:
        return V[3]                              # l'écharpe
    return V[1] if v % 3 == 2 else V[2]


def battant_blanc(u, v, w, h):
    """Une porte blanche à moulures : quatre panneaux en creux, une poignée de laiton."""
    mid, r = w // 2, round(h * 0.4)
    if (u, v) == (round(h * 0.52), w - 2):
        return LAITON[2]
    if (u, v) == (round(h * 0.52) + 1, w - 2):
        return LAITON[0]
    for u0, u1 in ((1, r - 1), (r + 2, h - 2)):
        for v0, v1 in ((1, mid - 2), (mid + 1, w - 2)):
            p = _panneau(u, v, u0, u1, v0, v1, (CREME[1], CREME[2], CREME[3]), creux=True)
            if p:
                return p
    return CREME[2]


# id du bloc : (le battant, les tons de son chant dans un mur vertical)
MODELES_PORTES = {
    'porte_chene': (battant_chene, (CHENE[3], CHENE[2], CHENE[1], CHENE[0])),
    'porte_vitree': (battant_vitre, (VITRE_PORTE[3], BOIS[3], BOIS[2], BOIS[1])),
    'porte_grange': (battant_grange, (BLANC_GRANGE, GRANGE[3], GRANGE[2], GRANGE[1])),
    'porte_bleue': (battant_bleu, (BLEU_PORTE[3], BLEU_PORTE[2], BLEU_PORTE[1], BLEU_PORTE[0])),
    'porte_fer': (battant_fer, (FER[4], FER[3], FER[2], FER[1])),
    'porte_ecurie': (battant_ecurie, (VERT_ECURIE[3], VERT_ECURIE[2], VERT_ECURIE[1], VERT_ECURIE[0])),
    'porte_blanche': (battant_blanc, (CREME[3], CREME[2], CREME[1], CREME[0])),
}


def icone_porte(battant):
    """L'icône de 16 × 16 d'une porte : son battant de 10 × 13 dans son chambranle, le seuil."""
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    px = im.load()
    for y in range(0, 15):
        for x in range(2, 14):
            px[x, y] = OUT + (255,)
    for u in range(13):
        for v in range(10):
            px[3 + v, 1 + u] = battant(u, v, 10, 13) + (255,)
    for x in range(3, 13):
        px[x, 14] = CADRE[2] + (255,)
    for x in range(2, 14):
        px[x, 15] = OUT + (255,)
    for x, y in ((2, 0), (13, 0)):
        px[x, y] = (0, 0, 0, 0)
    for x, y in ((3, 1), (12, 1)):
        px[x, y] = OUT + (255,)
    return im


# ---------- les murs hauts (les maisons de la carte de transition) ----------
# Les mêmes murs, une case plus hauts : une face de FACE + 16 px (images de 16 × 40, le bas sur
# la case, le haut dépasse de 24 px au-dessus) ; murs_hauts.png : les 16 murs raccordés
# (masque comme plus haut), puis la porte, percée au pied d'un mur plein, puis les 16 murs à
# fenêtre (17 + masque) et les 16 murs aux pierres d'angle (33 + masque), les fenêtres qu'une
# voisine prolonge (une grande fenêtre : 49, 65, 81 + masque) et les parois vitrées (97 à 160).
HAUTEUR_EN_PLUS = T


def porte_haute(fond=None, linteau=None, battant=None):
    """La porte dans un mur haut : le mur plein (raccordé à gauche et à droite), un linteau
    (`linteau` : ses tons clair, moyen, des coins du cintre ; de la pierre sans lui), et
    au-dessous la porte de planches cintrée, ses pentures, sa poignée, le seuil ; ou le
    battant d'un modèle de porte (`battant`, MODELES_PORTES), cintré de même."""
    t = Toile(fond(2 | 8) if fond else mur(2 | 8))
    clair, moyen, coin = linteau or (PIERRE[5], PIERRE[3], PIERRE[2])
    y0, x0, x1 = H - 22, 2, 13                   # le haut du battant (22 px de porte)
    for x in range(1, 15):                       # le linteau : clair, son ombre
        t.put(x, y0 - 3, OUT)
        t.put(x, y0 - 2, clair)
        t.put(x, y0 - 1, moyen)
    bois = planches([CADRE[1], BOIS[1], BOIS[2], BOIS[3]], pas=2, x0=x0)
    for y in range(y0, H):
        t.put(1, y, CADRE[0])                    # le chambranle
        t.put(14, y, CADRE[0])
        for x in range(x0, x1 + 1):
            t.put(x, y, battant(y - y0, x - x0, x1 - x0 + 1, BAS - 1 - y0) if battant and y < BAS - 1 else bois(x, y))
    if battant:
        for x, y in ((2, y0), (3, y0), (12, y0), (13, y0), (2, y0 + 1), (13, y0 + 1)):
            t.put(x, y, coin)
        for x, y in ((4, y0), (11, y0), (3, y0 + 1), (12, y0 + 1)):
            t.put(x, y, CADRE[0])
        for x in range(5, 11):
            t.put(x, y0, CADRE[0])
        for x in range(1, 15):                   # le seuil
            t.put(x, BAS - 1, CADRE[2])
            t.put(x, BAS, OUT)
        return t.im
    for x, y in ((2, y0), (3, y0), (12, y0), (13, y0), (2, y0 + 1), (13, y0 + 1)):
        t.put(x, y, coin)                        # le cintre : les coins du haut restent du linteau
    for x, y in ((4, y0), (11, y0), (3, y0 + 1), (12, y0 + 1)):
        t.put(x, y, CADRE[0])
    for x in range(5, 11):
        t.put(x, y0, CADRE[0])
    for x in range(4, 12):                       # le haut du battant, éclairé
        t.put(x, y0 + 1, BOIS[3] if x % 2 else BOIS[2])
    for y in (y0 + 4, y0 + 15):                  # les pentures
        for x in range(x0, x1 + 1):
            t.put(x, y, FER[1])
        t.put(x0, y, FER[2])
        t.put(x1, y, FER[0])
    t.put(x1 - 2, y0 + 10, FER[4])               # la poignée
    t.put(x1 - 2, y0 + 11, FER[0])
    for x in range(1, 15):                       # le seuil
        t.put(x, BAS - 1, CADRE[2])
        t.put(x, BAS, OUT)
    return t.im


VITRE = [(52, 74, 96), (96, 136, 168), (150, 192, 216), (214, 236, 244)]   # le verre, du fond au reflet
VITRE_ALPHA = [255, 150, 165, 210]   # son opacité : on voit l'intérieur au travers (le reflet, moins)


def fenetre(m, j=0, fond=None):
    """Le mur haut de masque m percé d'une fenêtre : sur la face (un mur sans voisin
    au-dessous), un cadre de bois, quatre carreaux et leurs croisillons, un appui de pierre ;
    un mur qui descend (vu de dessus seulement) reste plein ; `fond` : le mur où elle est percée
    (le mur en pierre, sinon). j : les fenêtres voisines qui la
    prolongent (1 à gauche, 2 à droite) : le verre, l'appui et le linteau vont jusqu'au bord
    de ce côté (deux fenêtres côte à côte font une grande fenêtre). Le verre est un peu
    transparent (VITRE_ALPHA) : on voit l'intérieur au travers."""
    t = Toile(fond(m) if fond else mur(m))
    if m & 4:
        return t.im
    g, d = j & 1, j & 2
    x0, x1, y0, y1 = 0 if g else 4, 15 if d else 11, CHAPE + 6, BAS - 8       # le dedans du cadre
    for y in range(y0 - 1, y1 + 2):                  # le cadre (pas du côté d'une fenêtre voisine)
        for x in range(max(0, x0 - 1), min(15, x1 + 1) + 1):
            bord = (x == x0 - 1 and not g) or (x == x1 + 1 and not d) or y in (y0 - 1, y1 + 1)
            t.put(x, y, CADRE[0] if bord else None)
    for y in range(y0, y1 + 1):                      # les carreaux : sombres en bas, un reflet en haut à gauche
        for x in range(x0, x1 + 1):
            k = 1 if y > (y0 + y1) // 2 else 2
            if not g and x - x0 + (y - y0) < 3:
                k = 3
            t.px[x, y] = VITRE[k] + (VITRE_ALPHA[k],)
    xm, ym = 7, (y0 + y1) // 2
    for y in range(y0, y1 + 1):                      # les croisillons de bois (et entre deux fenêtres)
        t.put(xm, y, BOIS[2])
        if g:
            t.put(0, y, BOIS[1])
    for x in range(x0, x1 + 1):
        t.put(x, ym, BOIS[2])
    for x in range(max(0, x0 - 2), min(15, x1 + 2) + 1):   # l'appui de pierre, éclairé, son ombre
        t.put(x, y1 + 2, PIERRE[5])
        t.put(x, y1 + 3, PIERRE[1])
    for x in range(max(0, x0 - 1), min(15, x1 + 1) + 1):   # le linteau
        t.put(x, y0 - 2, PIERRE[4])
    return t.im



# ---------- les modèles de fenêtres ----------
# Une fenêtre se perce dans un mur de n'importe quelle matière (la pierre, les briques, la
# pierre de taille, le bois : MATIERES_FENETRES) ; la fenêtre à carreaux (fenetre, plus haut)
# et quatre autres formes (MODELES_FENETRES) : l'œil-de-bœuf, la fenêtre cintrée, la fenêtre à
# volets, le vitrail. Chacune : une fonction (m, fond) → l'image du mur haut de masque m, sa
# fenêtre percée sur la face (un mur qui descend, vu de dessus seulement, reste plein).
VOLET = [(26, 60, 38), (40, 92, 56), (60, 126, 76), (104, 168, 112)]                 # les volets peints
VITRAIL = [(176, 48, 44), (52, 96, 170), (232, 186, 64), (70, 146, 70), (150, 70, 150)]   # le verre coloré
PLOMB = (44, 40, 50)                                                                   # les plombs du vitrail


def _vitre(t, x, y, x0, y0, haut, bas):
    """Un pixel de verre (VITRE, un peu transparent) : sombre en bas, clair en haut, un reflet
    en haut à gauche."""
    k = 3 if (x - x0) + (y - y0) < 3 else 2 if y < (haut + bas) // 2 else 1
    t.px[x, y] = VITRE[k] + (VITRE_ALPHA[k],)


def _appui(t, x0, x1, y):
    """L'appui de pierre sous la fenêtre (la rangée y), éclairé, et son ombre."""
    for x in range(max(0, x0), min(15, x1) + 1):
        t.put(x, y, PIERRE[5])
        t.put(x, y + 1, PIERRE[1])


def fenetre_ronde(m, fond=None):
    """L'œil-de-bœuf : une ouverture ronde, un cadre de bois, une croisée, un entourage de
    pierre et sa clé en haut."""
    t = Toile(fond(m) if fond else mur(m))
    if m & 4:
        return t.im
    cx, cy, r = 7.5, 22.5, 5.2
    for y in range(CHAPE + 2, BAS - 2):
        for x in range(W):
            d = math.hypot(x - cx, y - cy)
            if d <= r - 1:
                _vitre(t, x, y, 3, 18, 18, 27)
            elif d <= r:
                t.put(x, y, CADRE[0])                     # le cadre
            elif d <= r + 1.3:
                t.put(x, y, PIERRE[5] if (x - cx) + (y - cy) < 0 else PIERRE[3])   # l'entourage de pierre
            elif d <= r + 2:
                t.put(x, y, PIERRE[1])
    for k in range(-4, 5):                                # la croisée
        t.put(cx - 0.5, cy + k, BOIS[2])
        t.put(cx + k, cy - 0.5, BOIS[2])
    for x in (7, 8):                                      # la clé de voûte
        for y in range(round(cy - r - 2), round(cy - r)):
            t.put(x, y, PIERRE[5] if x == 7 else PIERRE[4])
    return t.im


def fenetre_cintree(m, fond=None):
    """La fenêtre cintrée : haute et étroite, le haut en arc ; un cadre de bois, un meneau et
    deux traverses, un arc de pierre au-dessus, un appui."""
    t = Toile(fond(m) if fond else mur(m))
    if m & 4:
        return t.im
    x0, x1, ya, y1 = 4, 11, 17, 32                         # le dedans ; ya : la naissance de l'arc
    cx, rx = 7.5, 4.0
    dedans = lambda x, y: x0 <= x <= x1 and ya <= y <= y1 or y < ya and (x - cx) ** 2 + ((y - ya) * 1.0) ** 2 <= (rx - 0.4) ** 2   # noqa: E731
    for y in range(CHAPE + 1, BAS):
        for x in range(W):
            if dedans(x, y):
                _vitre(t, x, y, x0, ya - 4, ya - 4, y1)
            elif any(dedans(x + u, y + v) for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1))):
                t.put(x, y, CADRE[0])                     # le cadre
            elif y < ya + 1 and any(dedans(x + u, y + v) for u in (-2, -1, 0, 1, 2) for v in (0, 1, 2)):
                t.put(x, y, PIERRE[5] if x < cx else PIERRE[4])   # l'arc de pierre
    for y in range(ya - 3, y1 + 1):                       # le meneau
        t.put(7, y, BOIS[2])
        t.put(8, y, BOIS[1])
    for y in (ya + 1, ya + 9):                            # les traverses
        for x in range(x0, x1 + 1):
            t.put(x, y, BOIS[2])
    _appui(t, x0 - 2, x1 + 2, y1 + 2)
    return t.im


def fenetre_volets(m, fond=None):
    """La fenêtre à volets : une fenêtre à carreaux plus étroite, et ses deux volets de bois
    peint ouverts de chaque côté (des lames, des pentures)."""
    t = Toile(fond(m) if fond else mur(m))
    if m & 4:
        return t.im
    x0, x1, y0, y1 = 5, 10, CHAPE + 6, BAS - 8
    for y in range(y0 - 1, y1 + 2):
        for x in range(x0 - 1, x1 + 2):
            if x in (x0 - 1, x1 + 1) or y in (y0 - 1, y1 + 1):
                t.put(x, y, CADRE[0])
            else:
                _vitre(t, x, y, x0, y0, y0, y1)
    for y in range(y0, y1 + 1):                           # les croisillons
        t.put(7, y, BOIS[2])
    for y in (y0 + 5, y0 + 10):
        for x in range(x0, x1 + 1):
            t.put(x, y, BOIS[2])
    for a, b in ((1, x0 - 2), (x1 + 2, 14)):              # les volets : des lames peintes
        for y in range(y0 - 1, y1 + 2):
            for x in range(a, b + 1):
                bord = x in (a, b) or y in (y0 - 1, y1 + 1)
                t.put(x, y, VOLET[0] if bord else VOLET[3] if (y - y0) % 3 == 0 else VOLET[2] if x < (a + b) / 2 + 0.5 else VOLET[1])
        for y in (y0 + 2, y1 - 2):                        # les pentures
            t.put(b if a == 1 else a, y, FER[3])
    _appui(t, x0 - 2, x1 + 2, y1 + 2)
    return t.im


def fenetre_vitrail(m, fond=None):
    """Le vitrail : une fenêtre en ogive, du verre de couleur serti de plombs en losanges, un
    entourage de pierre, un appui."""
    t = Toile(fond(m) if fond else mur(m))
    if m & 4:
        return t.im
    x0, x1, ya, y1, cx = 4, 11, 18, 32, 7.5
    dedans = lambda x, y: x0 <= x <= x1 and y <= y1 and (y >= ya or abs(x - cx) <= (y - (ya - 6)) * 0.62)   # noqa: E731
    for y in range(CHAPE + 1, BAS):
        for x in range(W):
            if dedans(x, y):
                if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                    t.put(x, y, PLOMB)                    # les plombs
                else:
                    c = VITRAIL[((x + y) // 4 + (x - y) // 4) % len(VITRAIL)]
                    c = VB.teinte(c, 1.25) if (x - x0) + (y - ya) < 2 else c   # un reflet en haut à gauche
                    t.px[x, y] = tuple(c) + (235,)
            elif any(dedans(x + u, y + v) for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                t.put(x, y, PIERRE[5] if x < cx else PIERRE[3])   # l'entourage de pierre
            elif any(dedans(x + u, y + v) for u, v in ((1, 1), (-1, 1), (2, 0), (-2, 0), (0, 2))):
                t.put(x, y, PIERRE[1])
    _appui(t, x0 - 2, x1 + 2, y1 + 2)
    return t.im


# id du bloc : sa fonction (dans l'ordre de BLOCS_CARTE.hauts.fenetres.modeles, après la fenêtre
# à carreaux) ; les matières des murs où une fenêtre se perce (BLOCS_CARTE.hauts.fenetres.matieres)
MODELES_FENETRES = {'fenetre_ronde': fenetre_ronde, 'fenetre_cintree': fenetre_cintree,
                    'fenetre_volets': fenetre_volets, 'fenetre_vitrail': fenetre_vitrail}
MATIERES_FENETRES = ['mur_pierre', 'mur_brique_rouge', 'mur_brique_orange', 'mur_brique_ocre', 'mur_brique_bleue', 'mur_pierre_taille', 'mur_bois']
COLONNES_HAUTS = 64     # murs_hauts.png : des rangées de 64 images (la planche ne dépasse pas 1024 px de large)


def fenetres_hautes():
    """Les fenêtres des murs hauts, rangées dans murs_hauts.png après les autres murs (à partir
    de BLOCS_CARTE.fenetres.debut) : la fenêtre à carreaux dans chaque matière
    (MATIERES_FENETRES), seule puis prolongée à gauche, à droite, des deux côtés (16 + masque
    chacune) ; puis chaque modèle (MODELES_FENETRES) dans chaque matière (16 + masque)."""
    global H, BAS, FACE
    garde = H, BAS, FACE
    ville = {nom: mur_haut_ville(nom) for nom, _, _ in MATIERES_VILLE}
    fonds = [mur_pierre_haut] + [ville[k] for k in ('brique_rouge', 'brique_orange', 'brique_ocre', 'brique_bleue', 'pierre_taille')] + [mur_bois]
    H += HAUTEUR_EN_PLUS
    BAS, FACE = H - 1, FACE + HAUTEUR_EN_PLUS
    try:
        ims = [fenetre(m, j, fond) for fond in fonds for j in range(4) for m in range(16)]
        ims += [f(m, fond) for f in MODELES_FENETRES.values() for fond in fonds for m in range(16)]
    finally:
        H, BAS, FACE = garde
    return ims


def grille(ims, w, h, cols):
    """Les images `ims` (w × h) en rangées de `cols` : l'image k en (k % cols, k // cols)."""
    out = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        out.paste(im, ((i % cols) * w, (i // cols) * h))
    return out

# les tons du métal de la paroi vitrée, à la place de ceux de la pierre
METAL = {PIERRE[0]: FER[1], PIERRE[1]: FER[1], PIERRE[2]: FER[2], PIERRE[3]: FER[3], PIERRE[4]: FER[3], PIERRE[5]: FER[4]}
VERRE = [(46, 84, 104), (70, 122, 148), (118, 170, 196), (196, 228, 240)]   # le verre teinté, du fond au reflet


def paroi_vitree(m, j=0):
    """Le mur haut de masque m en paroi vitrée : le dessus en métal ; sur la face, du verre
    teinté du pied à la chape, des montants de métal au bord droit (et au bord gauche, sans
    paroi voisine de ce côté) et des traverses (un étage d'immeuble tous les 13 px), des reflets
    en biais qui suivent d'une paroi à l'autre. j : les parois voisines (1 à gauche, 2 à droite)."""
    t = Toile(mur(m))
    for y in range(H):
        for x in range(W):
            c = t.im.getpixel((x, y))
            if c[3] and c[:3] in METAL:
                t.put(x, y, METAL[c[:3]])
    if m & 4:
        return t.im
    xa, xb = (0 if m & 8 else 1), (15 if m & 2 else 14)
    for y in range(CHAPE + 1, BAS):
        v = y - (CHAPE + 1)
        for x in range(xa, xb + 1):
            if (x == xa and not j & 1) or x == xb or v % 13 == 0 or y == BAS - 1:
                c = FER[1] if y == BAS - 1 else FER[2]   # les montants, les traverses, le socle
            elif (x + y) % 16 in (0, 1):
                c = VERRE[2]                             # le reflet en biais
            elif (x + y) % 16 == 2:
                c = VERRE[3]
            else:
                c = VERRE[1] if v % 13 < 7 else VERRE[0]
            t.put(x, y, c)
    return t.im


# le verre de la serre, clair et presque transparent (du fond au reflet, et son opacité), le
# dessus vu au travers un peu plus transparent que la face
VERRE_SERRE = [(150, 204, 192), (186, 226, 214), (226, 246, 238), (250, 255, 252)]
VERRE_ALPHA = {'dessus': 96, 'face': 128, 'reflet': 190}


def verre_serre(m, j=0):
    """Le mur haut de masque m de la serre : du verre clair, qu'on voit au travers, dans des
    arêtes de bois. Le dessus : une vitre posée à plat, une poutre de bois sur chaque bord libre
    et sur l'arête de la chape ; la face (un mur sans voisin au-dessous) : des vitres entre un
    montant de bois au bord droit (et au bord gauche, sans paroi voisine de ce côté), une
    traverse au milieu, une sablière sous la chape et un soubassement de planches au pied ; des
    reflets en biais. j : les murs de serre voisins (1 à gauche, 2 à droite)."""
    t = Toile()
    n, e, s, w = (m & 1, m & 2, m & 4, m & 8)
    fin = BAS if s else CHAPE - 1

    def vitre(x, y, a):
        k = 2 if (x + y) % 16 in (0, 1) else 3 if (x + y) % 16 == 2 else 1 if y % 9 < 5 else 0
        t.px[x, y] = VERRE_SERRE[k] + ((VERRE_ALPHA['reflet'] if k >= 2 else a),)

    for y in range(0, fin + 1):                   # le dessus : la vitre à plat
        for x in range(W):
            vitre(x, y, VERRE_ALPHA['dessus'])
    for x in range(W):                            # ses poutres : sur les bords libres
        if not n:
            t.put(x, 1, BOIS[3])
            t.put(x, 2, BOIS[2])
    for y in range(0, fin + 1):
        if not w:
            t.put(1, y, BOIS[3])
            t.put(2, y, BOIS[2])
        if not e:
            t.put(13, y, BOIS[1])
            t.put(14, y, BOIS[0])
    if not s:
        xa, xb = (0 if w else 1), (15 if e else 14)
        for x in range(W):
            t.put(x, CHAPE - 2, BOIS[3])          # l'arête de la chape : une poutre claire
            t.put(x, CHAPE - 1, BOIS[2])
            t.put(x, CHAPE, CADRE[0])             # son ombre sur la face
        for y in range(CHAPE + 1, BAS):
            v = y - (CHAPE + 1)
            for x in range(xa, xb + 1):
                if y >= BAS - 4:                  # le soubassement de planches
                    t.put(x, y, BOIS[1] if y == BAS - 4 or x % 8 == 7 else BOIS[2] if y < BAS - 1 else BOIS[0])
                elif v < 2:                       # la sablière
                    t.put(x, y, BOIS[2] if v == 0 else BOIS[1])
                elif (x == xa and not j & 1) or x == xb:
                    t.put(x, y, BOIS[2] if x == xa else BOIS[1])   # les montants
                elif v == (BAS - 4 - CHAPE) // 2:
                    t.put(x, y, BOIS[2])          # la traverse
                else:
                    vitre(x, y, VERRE_ALPHA['face'])
    # les bords libres : le contour
    if not n:
        for x in range(W):
            t.put(x, 0, OUT)
    if not w:
        for y in range(H):
            t.put(0, y, OUT)
    if not e:
        for y in range(H):
            t.put(15, y, OUT)
    if not s:
        for x in range(W):
            t.put(x, BAS, OUT)
    if s and e:
        for y in range(CHAPE, H):
            t.put(15, y, OUT)
    if s and w:
        for y in range(CHAPE, H):
            t.put(0, y, OUT)
    if not n and not w:
        t.efface(0, 0)
    if not n and not e:
        t.efface(15, 0)
    return t.im


def porte_serre():
    """La porte de la serre, dans un mur de verre horizontal : un battant de bois vitré (un
    cadre, deux carreaux, une traverse, un panneau plein en bas), sa poignée, le seuil."""
    t = Toile(verre_serre(2 | 8))
    y0, x0, x1 = H - 22, 2, 13                    # le haut du battant (22 px de porte)
    for y in range(y0 - 2, H):
        for x in range(x0 - 1, x1 + 2):
            t.efface(x, y)
    for x in range(x0 - 1, x1 + 2):               # le linteau
        t.put(x, y0 - 2, BOIS[3])
        t.put(x, y0 - 1, CADRE[0])
    for y in range(y0, BAS):
        for x in range(x0 - 1, x1 + 2):
            cadre = x in (x0 - 1, x1 + 1, x0, x1) or y in (y0, y0 + 1) or y >= BAS - 7 or y == y0 + 7
            if x in (x0 - 1, x1 + 1):
                t.put(x, y, CADRE[0])             # le chambranle
            elif cadre:
                t.put(x, y, BOIS[2] if y < BAS - 7 or (x + y) % 5 else BOIS[1])
            else:
                k = 2 if (x + y) % 12 in (0, 1) else 1
                t.px[x, y] = VERRE_SERRE[k] + ((VERRE_ALPHA['reflet'] if k == 2 else VERRE_ALPHA['face']),)
    t.put(x1 - 2, BAS - 10, FER[4])               # la poignée
    t.put(x1 - 2, BAS - 9, FER[0])
    for x in range(W):                            # le seuil
        t.put(x, BAS, OUT)
    return t.im


def pierre_angle(m):
    """Le mur haut de masque m aux pierres d'angle : sur la face, de grosses pierres taillées
    plus claires, une longue et une courte en alternance, aux bords libres (sans mur voisin à
    côté) ; entre deux murs, aux deux bords (un pilier)."""
    t = Toile(mur(m))
    if m & 4:
        return t.im
    bords = [b for b, libre in (('g', not m & 8), ('d', not m & 2)) if libre] or ['g', 'd']
    for k, y0 in enumerate(range(CHAPE + 1, BAS - 1, 5)):
        long_ = 7 if k % 2 == 0 else 4
        for b in bords:
            xs = range(1, 1 + long_) if b == 'g' else range(15 - long_, 15)
            for y in range(y0, min(y0 + 5, BAS)):
                for x in xs:
                    bordure = y == y0 + 4 or (b == 'g' and x == xs[-1]) or (b == 'd' and x == xs[0])
                    t.put(x, y, PIERRE[0] if bordure else (250, 240, 214) if y == y0 else PIERRE[5] if (x + y) % 6 else PIERRE[4])
    return t.im


# les murs aux matières des immeubles de la ville : (nom, motif (x, y) → couleur, tons de la
# corniche : base, joint, clair), dans l'ordre de murs_hauts.png
MATIERES_VILLE = [
    ('brique_rouge', lambda x, y: VB.brique(x, y, 'rouge'), VB.TAILLE),
    ('brique_orange', lambda x, y: VB.brique(x, y, 'orange'), VB.TAILLE),
    ('brique_ocre', lambda x, y: VB.brique(x, y, 'ocre'), VB.TAILLE),
    ('brique_bleue', lambda x, y: VB.brique(x, y, 'bleu'), VB.TAILLE),
    ('pierre_taille', VB.taille, VB.TAILLE),
]
SOCLE_VILLE = ((150, 140, 128), (118, 110, 102), (184, 176, 164))   # le soubassement (immeubles.py SOCLE)


def mur_ville(m, motif, dessus):
    """Le mur haut de masque m à la matière d'un immeuble de la ville : le dessus de la même
    matière, un peu plus clair ; la face, du motif `motif` (calé sur la case : deux murs voisins
    se raccordent), sous une corniche de pierre de taille et au-dessus d'un soubassement ; les
    bords libres gardent le contour du mur en pierre."""
    t = Toile(mur(m))
    b, j, c = dessus
    for y in range(H):
        for x in range(W):
            p = t.im.getpixel((x, y))
            if not p[3] or p[:3] == OUT:
                continue
            face = not m & 4 and CHAPE < y < BAS
            if face:
                r = BAS - y                               # la hauteur au-dessus du pied
                if y <= CHAPE + 2:
                    col = (40, 31, 31) if y == CHAPE + 2 else VB.teinte(b, 0.9)    # la corniche, son ombre
                elif r <= 5:
                    col = SOCLE_VILLE[2] if r == 5 else SOCLE_VILLE[0] if x % 16 else SOCLE_VILLE[1]
                else:
                    col = motif(x, y + 4)
                if (not m & 8 and x == 1) or (not m & 2 and x == 14):
                    col = VB.teinte(col, 1.12 if x == 1 else 0.82)   # les arêtes : claire à gauche, sombre à droite
            else:
                # le dessus : la même matière, un peu plus claire (le haut du mur, au soleil)
                col = c if y == 1 and not m & 1 else VB.teinte(motif(x, y), 1.06)
            t.put(x, y, col)
    return t.im


def mur_bois(m):
    """Le mur haut de masque m en bois : les rondins de la planche dessinée (scripts/carte/mur_rondins.py) ; le
    dessus, les deux planches du couronnement dans le sens du mur (tournées pour un mur qui descend) ; la face, cinq
    rondins (une tuile de 16 px qui se raccorde : deux murs voisins se suivent sans couture), un poteau à chaque
    angle libre ; les bords libres gardent le contour du mur."""
    from mur_rondins import rondins
    R = rondins()
    t = Toile(mur(m))
    long = m & 5 and not m & 10                   # un mur qui descend (sans voisin à gauche ni à droite)
    for y in range(H):
        for x in range(W):
            p = t.im.getpixel((x, y))
            if not p[3] or p[:3] == OUT:
                continue
            if not m & 4 and CHAPE <= y < BAS:
                col = R['face'][y - CHAPE][x]
                if not m & 8 and x <= 4:
                    col = R['gauche'][y - CHAPE][x - 1] if x else col
                if not m & 2 and x >= 11:
                    col = R['droit'][y - CHAPE][x - 11] if x < 15 else col
            elif long or y >= CHAPE:
                col = R['descente'][y % 16][min(13, max(0, x - 1))]
                if y < CHAPE and not m & 1 and y == 1:
                    col = R['descente'][y % 16][min(13, max(0, x - 1))] * 1.08
            else:
                col = R['dessus'][y][x]
            if not m & 8 and x == 1 and (m & 4 or y < CHAPE):
                col = [c * 1.1 for c in col]              # le bord gauche du dessus, éclairé
            if not m & 2 and x == 14 and (m & 4 or y < CHAPE):
                col = [c * 0.82 for c in col]             # le bord droit, dans l'ombre
            t.put(x, y, tuple(min(255, round(c)) for c in col))
    return t.im


def mur_pierre_haut(m):
    """Le mur haut en pierre de masque m : la planche dessinée (scripts/carte/murs_dessines.py), sur la silhouette du
    mur en pierre."""
    from murs_dessines import monte, tuiles
    return monte(m, tuiles('pierre'), mur(m), W, H, CHAPE, OUT)


def mur_haut_ville(nom):
    """Le mur haut d'une matière de la ville (MATIERES_VILLE) : les briques de la planche dessinée
    (scripts/carte/murs_dessines.py), recolorées pour les briques orange, ocre, bleues ; la pierre de taille,
    mur_ville."""
    if not nom.startswith('brique_'):
        motif, dessus = next((mo, de) for n, mo, de in MATIERES_VILLE if n == nom)
        return lambda m: mur_ville(m, motif, dessus)
    from murs_dessines import monte, recoloreur, tuiles
    couleur = {'brique_rouge': 'rouge', 'brique_orange': 'orange', 'brique_ocre': 'ocre', 'brique_bleue': 'bleu'}[nom]
    teinte = None if couleur == 'rouge' else recoloreur(VB.BRIQUES['rouge'][0], VB.BRIQUES[couleur][0])
    return lambda m: monte(m, tuiles('brique'), mur(m), W, H, CHAPE, OUT, teinte)


def linteau_bois():
    """Le linteau d'une porte dans le mur en bois : les tons clair, moyen et sombre du couronnement des rondins."""
    from mur_rondins import rondins
    tons = sorted((tuple(int(c) for c in p) for p in rondins()['dessus'][1:].reshape(-1, 3)), key=sum)
    return tons[len(tons) * 9 // 10], tons[len(tons) // 2], tons[len(tons) // 6]


def murs_hauts():
    """Les 16 murs raccordés et la porte, une case plus hauts (images de 16 × (24 + 16)) ; puis
    les 16 murs à fenêtre et les 16 murs aux pierres d'angle (BLOCS_CARTE.hauts.variantes) ; puis
    les fenêtres prolongées à gauche, à droite, des deux côtés (49, 65, 81 + masque) et les
    parois vitrées seules, prolongées à gauche, à droite, des deux côtés (97, 113, 129, 145 +
    masque ; BLOCS_CARTE.hauts.joints) ; puis les murs aux matières des immeubles de la ville
    (MATIERES_VILLE : 161, 177, 193, 209, 225 + masque) ; puis, dans le mur de briques ocre
    (l'immeuble de la ville), les fenêtres seules, prolongées à gauche, à droite, des deux
    côtés (241, 257, 273, 289 + masque) et la porte (305) ; puis les murs de verre de la serre,
    seuls, prolongés à gauche, à droite, des deux côtés (306, 322, 338, 354 + masque) et sa
    porte (370) ; puis le mur en bois (371 + masque) ; puis la porte dans les murs des autres
    matières (387 à 391 : briques rouges, orange, bleues, pierre de taille, bois ; celle des
    briques ocre est la 305), son linteau de pierre, de bois dans le mur en bois ; puis les
    modèles de portes (MODELES_PORTES, 392 + 7 × leur rang), chacun dans les 7 murs de
    BLOCS_CARTE.hauts.matieresPortes."""
    global H, BAS, FACE
    garde = H, BAS, FACE
    ocre = mur_haut_ville('brique_ocre')
    # (les modèles de portes, chacun dans les murs de BLOCS_CARTE.hauts.matieresPortes : la
    # pierre, les briques rouges, orange, ocre, bleues, la pierre de taille, le bois)
    ville = {nom: mur_haut_ville(nom) for nom, _, _ in MATIERES_VILLE}
    fonds_portes = [(mur_pierre_haut, None)] + [(ville[k], None) for k in ('brique_rouge', 'brique_orange', 'brique_ocre', 'brique_bleue', 'pierre_taille')] + [(mur_bois, linteau_bois())]
    H += HAUTEUR_EN_PLUS
    BAS, FACE = H - 1, FACE + HAUTEUR_EN_PLUS
    try:
        return ([mur_pierre_haut(m) for m in range(16)] + [porte_haute(mur_pierre_haut)] + [fenetre(m, 0, mur_pierre_haut) for m in range(16)] + [pierre_angle(m) for m in range(16)]
                + [fenetre(m, j, mur_pierre_haut) for j in (1, 2, 3) for m in range(16)] + [paroi_vitree(m, j) for j in range(4) for m in range(16)]
                + [ville[nom](m) for nom, _, _ in MATIERES_VILLE for m in range(16)]
                + [fenetre(m, j, ocre) for j in range(4) for m in range(16)] + [porte_haute(ocre)]
                + [verre_serre(m, j) for j in range(4) for m in range(16)] + [porte_serre()]
                + [mur_bois(m) for m in range(16)]
                + [porte_haute(ville[nom]) for nom, _, _ in MATIERES_VILLE if nom != 'brique_ocre']
                + [porte_haute(mur_bois, linteau_bois())]
                + [porte_haute(fond, linteau, battant) for battant, _ in MODELES_PORTES.values() for fond, linteau in fonds_portes], H)
    finally:
        H, BAS, FACE = garde


# ---------- le plancher ----------

def plancher(m):
    """Le plancher de masque m (1 un plancher au-dessus, 2 à droite, 4 au-dessous, 8 à
    gauche), à plat sur sa case : des lames couchées de 4 px, joints de bout décalés d'une lame
    à l'autre (motif de 16 px de période : deux planchers voisins se raccordent). Un bord libre
    a son contour ; en bas, le chant des lames, plus sombre."""
    t = Toile()
    n, e, s, w = (m & 1, m & 2, m & 4, m & 8)
    y0 = H - T
    for y in range(y0, H):
        v = (y - y0) % 16
        lame, k = v // 4, v % 4
        bout = (5 * lame + 3) % 16                # où la lame s'arrête
        for x in range(W):
            if k == 3:
                c = CADRE[2]                      # le joint entre deux lames
            elif x % 16 == bout:
                c = CADRE[3]                      # le joint de bout
            elif k == 0:
                c = BOIS[4] if hasard(lame, (x - bout) % 16 // 8) < 0.5 else BOIS[3]
            elif (x + 2 * lame) % 7 == 0 and k == 1:
                c = BOIS[1]                       # un nœud
            else:
                c = BOIS[3] if hasard(lame, (x - bout) % 16 // 8, 7) < 0.45 else BOIS[2]
            t.put(x, y, c)
    if not s:
        for x in range(W):
            t.put(x, BAS - 1, BOIS[1])            # le chant
            t.put(x, BAS, OUT)
    if not n:
        for x in range(W):
            t.put(x, y0, OUT)
            t.put(x, y0 + 1, BOIS[4])
    if not w:
        for y in range(y0, H):
            t.put(0, y, OUT)
    if not e:
        for y in range(y0, H):
            t.put(15, y, OUT)
    return t.im


# ---------- la barrière ----------

def barriere(m, P=None, var=0):
    """La barrière de masque m (1 une barrière au-dessus, 2 à droite, 4 au-dessous, 8 à
    gauche) : un poteau de bois au milieu de la case (son dessus clair, la face au ton moyen,
    le bord droit dans l'ombre) et deux lisses vers chaque voisine ; vers le haut et le bas,
    les lisses fuient vers le fond : on en voit le dessus, une bande de bois le long du poteau.
    Contour sombre autour (fini) : deux barrières voisines se raccordent sans couture.
    P : ses 5 tons (du plus sombre au plus clair ; BOIS, le bois naturel, par défaut) ; var : un détail
    qui la distingue de ses voisines dans une longue barrière (BARRIERE_VARIANTES ; 0 : aucun)."""
    P = P or BOIS
    t = Toile()
    n, e, s, w = (m & 1, m & 2, m & 4, m & 8)
    x0, x1, haut = 6, 9, 9                       # le poteau : 4 px de large, son dessus en haut
    v = BARRIERE_VARIANTES[var]
    # la lisse que le détail touche : à droite s'il y en a une, sinon à gauche (aucune : pas de détail de lisse)
    cote = 'e' if e else 'w' if w else None
    plus = lambda tons, k: [tuple(max(0, min(255, round(c * k))) for c in ton) for ton in tons]
    # les lisses vers le fond (au-dessus) et vers nous (au-dessous) : leur dessus
    if n:
        t.rect(x0 + 1, 0, x1 - 1, haut, P[3])
        for y in range(0, haut):
            t.put(x0 + 1, y, P[4])
    if s:
        t.rect(x0 + 1, BAS - 6, x1 - 1, BAS, P[3])
        for y in range(BAS - 6, BAS + 1):
            t.put(x0 + 1, y, P[4])
    # les lisses à gauche et à droite : deux planches couchées (le dessus clair, la face)
    for i, y0 in enumerate((12, 17)):
        for (a, b, ok, c) in ((0, x0 - 1, w, 'w'), (x1 + 1, W - 1, e, 'e')):
            if not ok:
                continue
            ici = c == cote
            if ici and v == 'manque' and i == 1:
                continue                         # une planche tombée
            Q = plus(P, 0.72) if ici and (v == 'sombre' and i == 0 or v == 'rapiecee' and i == 1) \
                else plus(P, 1.28) if ici and (v == 'neuve' and i == 1 or v == 'rapiecee' and i == 0) else P
            for x in range(a, b + 1):
                # une planche cassée, qui pend vers le sol du côté du poteau qui ne la tient plus
                yy = y0 + ((x - a) if c == 'w' else (b - x)) // 2 if ici and v == 'cassee' and i == 0 else y0
                t.put(x, yy, Q[4])
                t.put(x, yy + 1, Q[2] if (x + y0) % 7 else Q[1])
                t.put(x, yy + 2, Q[1])
            if ici and v == 'noeud' and i == 0:
                k = (a + b) // 2
                t.put(k, y0 + 1, Q[0]); t.put(k + 1, y0 + 1, Q[1]); t.put(k, y0, Q[2])
            if ici and v in ('neuve', 'rapiecee'):
                clou = a + 1 if c == 'w' else b - 1
                for j in ((1,) if v == 'neuve' else (0, 1)):
                    t.put(clou, (12, 17)[j] + 1, FER[1])
    # le poteau
    for y in range(haut, BAS + 1):
        for x in range(x0, x1 + 1):
            c = P[3] if x == x0 else P[1] if x == x1 else P[2]
            if y in (haut, haut + 1):
                c = P[4] if y == haut else P[3]  # le dessus du poteau, coupé net
            t.put(x, y, c)
    if v == 'fente':
        for y in range(haut + 4, haut + 9):
            t.put(x0 + 2, y, P[0])
    for x in range(x0, x1 + 1):
        t.put(x, BAS, P[0])                      # le pied, dans l'herbe
    # la nature au pied du poteau
    if v in ('touffe', 'fleurs'):
        for (x, y, c) in ((3, 22, HERBE_PIED[0]), (4, 21, HERBE_PIED[1]), (4, 20, HERBE_PIED[2]), (5, 22, HERBE_PIED[0]), (5, 19, HERBE_PIED[3]),
                          (10, 22, HERBE_PIED[0]), (10, 20, HERBE_PIED[2]), (11, 19, HERBE_PIED[3]), (11, 21, HERBE_PIED[1]), (12, 22, HERBE_PIED[0]), (12, 20, HERBE_PIED[2])):
            t.put(x, y, c)
    if v == 'fleurs':
        for (x, y, c) in ((2, 18, FLEUR_BLANCHE), (1, 19, FLEUR_BLANCHE), (3, 19, FLEUR_BLANCHE), (2, 20, FLEUR_BLANCHE), (2, 19, FLEUR_COEUR),
                          (2, 21, HERBE_PIED[0]), (13, 17, FLEUR_ROSE), (12, 18, FLEUR_ROSE), (14, 18, FLEUR_ROSE), (13, 19, FLEUR_ROSE), (13, 18, FLEUR_COEUR),
                          (13, 20, HERBE_PIED[0]), (13, 21, HERBE_PIED[0])):
            t.put(x, y, c)
    if v == 'lierre':
        for (x, y) in ((7, 10), (8, 11), (6, 12), (7, 13), (9, 14), (8, 15), (6, 16), (7, 17), (8, 18), (9, 19), (7, 20), (8, 21)):
            t.put(x, y, LIERRE[0])
        for (x, y) in ((5, 12), (10, 14), (5, 16), (10, 19)):
            t.put(x, y, LIERRE[1])
    im = t.fini()
    if v == 'oiseau':
        # un rouge-gorge posé sur le poteau (après le contour : il a le sien)
        o = im.load()
        for (x, y, c) in OISEAU:
            o[x, y] = c + (255,)
    return im


# Les détails qui distinguent une barrière de ses voisines (assets/clotures.png, BLOCS_CARTE.clotures) :
# le bois patiné (une planche sombre, une neuve clouée, un nœud, un poteau fendu), l'usure et les réparations (une
# planche tombée, une cassée qui pend, une rapiécée), la nature au pied (une touffe d'herbe, des fleurs, du lierre,
# un oiseau). La carte en tire un pour chaque case, d'après sa place (js/carte/ferme/chantier.js, varianteBarriere).
BARRIERE_VARIANTES = ['', 'sombre', 'neuve', 'noeud', 'fente', 'manque', 'cassee', 'rapiecee', 'touffe', 'fleurs', 'lierre', 'oiseau']
HERBE_PIED = [(60, 112, 40), (78, 138, 48), (96, 160, 58), (110, 172, 64)]
LIERRE = [(58, 120, 48), (90, 160, 70)]
FLEUR_BLANCHE, FLEUR_ROSE, FLEUR_COEUR = (250, 250, 250), (230, 90, 120), (240, 200, 60)
OISEAU = [(6, 4, OUT), (7, 4, OUT), (8, 4, OUT), (9, 4, OUT), (8, 3, OUT), (9, 3, OUT), (10, 4, OUT), (5, 5, OUT), (6, 5, (110, 80, 58)), (7, 5, (110, 80, 58)),
          (8, 5, (110, 80, 58)), (9, 5, OUT), (10, 5, (230, 150, 40)), (4, 6, OUT), (5, 6, OUT), (6, 6, (200, 90, 60)), (7, 6, (200, 90, 60)), (8, 6, (150, 110, 80)),
          (9, 6, OUT), (3, 7, OUT), (6, 7, OUT), (7, 7, OUT), (8, 7, OUT)]
# Les couleurs des barrières (leurs 5 tons, du plus sombre au plus clair), dans l'ordre de assets/clotures.png
BARRIERE_COULEURS = {
    'barriere': None,                                       # le bois naturel (BOIS)
    'barriere_blanche': [(92, 92, 96), (150, 152, 156), (196, 198, 200), (226, 228, 228), (250, 250, 246)],
    'barriere_rouge': [(70, 24, 20), (118, 40, 32), (150, 56, 42), (184, 80, 60), (214, 118, 92)],
    'barriere_grise': [(58, 58, 56), (92, 92, 88), (118, 118, 112), (152, 150, 142), (186, 184, 174)],
    'barriere_chene': [(36, 24, 14), (60, 40, 24), (80, 54, 32), (108, 76, 46), (140, 104, 66)],
    'barriere_verte': [(24, 46, 32), (40, 74, 52), (56, 98, 68), (82, 128, 90), (118, 160, 118)],
    'barriere_lavande': [(44, 52, 82), (70, 82, 124), (96, 110, 156), (128, 142, 186), (168, 180, 214)],
}


# Les icônes des barrières (assets/icones/, l'inventaire, les menus : scripts/icones/build.py) : chaque couleur,
# droite (raccordée à gauche et à droite), sans détail, ses 16 rangées du bas ; leurs émojis (data/items.json).
ICONES_BARRIERES = {'barriere': '🟫', 'barriere_blanche': '⬜', 'barriere_rouge': '🟥', 'barriere_grise': '⬛',
                    'barriere_chene': '🟤', 'barriere_verte': '🟩', 'barriere_lavande': '🟪'}


def icones_barrieres():
    """Écrit assets/icones/barriere*.png et les inscrit dans assets/icones/icones.json (🚧 + ZWJ + la couleur)."""
    import json
    dossier = os.path.join(ASSETS, 'icones')
    chemin = os.path.join(dossier, 'icones.json')
    with open(chemin, encoding='utf8') as f:
        table = json.load(f)
    for (sorte, P) in BARRIERE_COULEURS.items():
        if table.get('🚧\u200d' + ICONES_BARRIERES[sorte], '').startswith('hd_'):
            continue   # (dessinée en 32 × 32 : scripts/icones/hd32.py)
        barriere(10, P).crop((0, H - 16, W, H)).save(os.path.join(dossier, f'{sorte}.png'))
        table['🚧\u200d' + ICONES_BARRIERES[sorte]] = f'{sorte}.png'
    cx, cy = PORTAIL_CASE
    portails()[0].crop((cx - 8, cy - 9, cx + 24, cy + 23)).save(os.path.join(dossier, 'portail.png'))   # (32 × 32, le vantail fermé)
    table['🚧\u200d🚪'] = 'portail.png'
    with open(chemin, 'w', encoding='utf8') as f:
        f.write(json.dumps(table, ensure_ascii=False, indent=1))


# Le portail (proposition A) : une barrière de ferme calée entre les poteaux de ses deux voisines (elles n'ont pas de
# lisse vers lui, js/carte/ferme/chantier.js masqueCloture). Son image dépasse de sa case : une planche à part,
# assets/portails.png, des images de PORTAIL_L × PORTAIL_H ; la case du portail y est en PORTAIL_CASE (son coin haut
# gauche, en px), l'image posée par le milieu du bas de la case (BLOCS_CARTE.portails.origine).
PORTAIL_L, PORTAIL_H = 96, 64
PORTAIL_CASE = (38, 40)


def portails():
    """Les 4 images du portail : dans une barrière horizontale, fermé (le vantail d'un poteau voisin à l'autre :
    un cadre, trois traverses, une écharpe, le loquet, les gonds sur le poteau de gauche) puis ouvert (rabattu à plat
    contre la barrière de gauche) ; dans une barrière verticale, fermé (vu par la tranche, entre le poteau du dessus et
    celui du dessous) puis ouvert (rabattu contre la barrière du dessus, le long d'elle, vu par la tranche : ses gonds
    sur le poteau du dessus, au bout du vantail)."""
    cx, cy = PORTAIL_CASE
    y0 = cy - 8                                   # le haut d'une image de 16 × 24 de la case (comme les barrières)

    def toile():
        t = Toile()
        t.im = Image.new('RGBA', (PORTAIL_L, PORTAIL_H), (0, 0, 0, 0))
        t.px = t.im.load()
        return t

    def put(t, x, y, c):
        if 0 <= x < PORTAIL_L and 0 <= y < PORTAIL_H:
            t.px[x, y] = c + (255,)

    def vantail(t, x0):
        """Le vantail de face, de x0 à x0 + 27 : trois traverses, deux montants, une écharpe du bas du gond au haut
        du loquet."""
        x1 = x0 + 27
        for yy in (11, 15, 19):
            y = y0 + yy
            for x in range(x0 + 1, x1):
                put(t, x, y, BOIS[4]); put(t, x, y + 1, BOIS[2] if x % 7 else BOIS[1]); put(t, x, y + 2, BOIS[1])
        for x in (x0, x1 - 1):
            for y in range(y0 + 10, y0 + 23):
                put(t, x, y, BOIS[3]); put(t, x + 1, y, BOIS[1])
        n = (x1 - 3) - (x0 + 2)
        for k in range(n + 1):
            y = round(y0 + 20 - k * 9 / n)
            put(t, x0 + 2 + k, y, BOIS[3]); put(t, x0 + 2 + k, y + 1, BOIS[1])

    out = []
    # horizontal, fermé : de x -6 à 21 de la case (entre le poteau de gauche, en -10..-7, et celui de droite, en 22..25)
    t = toile()
    vantail(t, cx - 6)
    put(t, cx + 18, y0 + 16, FER[3]); put(t, cx + 18, y0 + 17, FER[1])          # le loquet
    for y in (12, 20):
        put(t, cx - 6, y0 + y, FER[2])                                           # les gonds
    out.append(t.fini())
    # horizontal, ouvert : rabattu contre la barrière de gauche, de x -34 à -7 (les gonds restent en -6)
    t = toile()
    vantail(t, cx - 34)
    for y in (12, 20):
        put(t, cx - 6, y0 + y, FER[2])
    out.append(t.fini())
    # vertical, fermé : vu par la tranche, une planche épaisse entre le poteau du dessus (son pied en y -1 de la
    # case) et celui du dessous (son haut en y 17), au milieu de la case comme les lisses verticales
    t = toile()
    for y in range(cy, cy + 17):
        put(t, cx + 6, y, BOIS[4]); put(t, cx + 7, y, BOIS[3]); put(t, cx + 8, y, BOIS[2]); put(t, cx + 9, y, BOIS[1])
    for y in (cy + 2, cy + 13):
        put(t, cx + 10, y, FER[2])
    put(t, cx + 5, cy + 9, FER[3])
    out.append(t.fini())
    # vertical, ouvert : rabattu contre la barrière du dessus (de y -29 à -2 de la case), le long d'elle, juste à
    # droite de ses lisses (on le voit par la tranche, comme fermé) ; ses gonds en bas, contre le poteau du dessus
    t = toile()
    for y in range(cy - 29, cy - 1):
        put(t, cx + 9, y, BOIS[4]); put(t, cx + 10, y, BOIS[3]); put(t, cx + 11, y, BOIS[2]); put(t, cx + 12, y, BOIS[1])
    for y in (cy - 28, cy - 16):
        put(t, cx + 10, y, BOIS[1]); put(t, cx + 11, y, BOIS[1])                 # les traverses, vues par le bout
    for y in (cy - 4, cy - 12):
        put(t, cx + 8, y, FER[2])                                                # les gonds, côté poteau
    out.append(t.fini())
    return out


def barrieres():
    """assets/clotures.png : pour chaque couleur (BARRIERE_COULEURS), chaque détail (BARRIERE_VARIANTES), une
    rangée des 16 barrières raccordées : l'image ((couleur × détails + détail) × 16 + masque)."""
    return [barriere(m, P, k) for P in BARRIERE_COULEURS.values() for k in range(len(BARRIERE_VARIANTES)) for m in range(16)]


# ---------- les objets ----------

def atelier():
    """L'Atelier : un établi de planches, vu de haut ; dessus, un marteau et une scie."""
    t = Toile()
    pieds(t, (2, 12), 18, 22)
    boite(t, 1, 14, 17, 3, 18, planches(BOIS, 'h', pas=3), lambda x, y: BOIS[0] if y == 17 else BOIS[3] if x == 1 else BOIS[2])
    for x in range(1, 15):
        t.put(x, 15, BOIS[4])                    # l'arête du plateau
    for x in range(4, 12):                       # la traverse basse
        t.put(x, 21, BOIS[1])
    # le marteau : le manche, la tête de fer
    for k in range(5):
        t.put(3 + k, 12 - k // 2, BOIS[4] if k < 4 else BOIS[3])
    t.rect(7, 8, 8, 10, FER[2])
    t.put(7, 8, FER[4])
    t.put(8, 10, FER[1])
    # la scie : la lame, ses dents, la poignée
    for x in range(9, 14):
        t.put(x, 6, FER[3])
        t.put(x, 7, FER[2] if x % 2 else FER[1])
    t.rect(13, 5, 13, 7, BOIS[0])
    t.put(12, 5, BOIS[0])
    return t.fini()


def paillasse():
    """La paillasse : un sac de toile bourré de paille, à plat, vu de haut ; la paille dépasse
    aux deux bouts."""
    t = Toile()

    def dessus(x, y):
        if y in (8, 9, 19):
            return PAILLE[3] if (x + y) % 3 else PAILLE[2]
        if x in (2, 13):
            return TOILE[1]
        if (x - 3) % 4 == 0:
            return TOILE[2]                      # les rayures de la toile
        return TOILE[4] if trame(x, y, 0.15) else TOILE[3]
    boite(t, 2, 13, 21, 2, 20, dessus, lambda x, y: TOILE[0] if y == 21 else TOILE[1], arete=False)
    for x in range(4, 13, 3):                    # les capitons
        t.put(x, 13, TOILE[0])
        t.put(x, 16, TOILE[0])
    t.efface(2, 8)
    t.efface(13, 8)
    return t.fini()


def drap():
    """La couverture : de la laine rouge sur le bas de la paillasse (et sur le dormeur)."""
    t = Toile()

    def dessus(x, y):
        if y == 13:
            return LAINE[3]                      # le bord retourné, plus clair
        if x in (1, 14):
            return LAINE[1]
        return LAINE[3] if trame(x, y, 0.2) else LAINE[2]
    boite(t, 1, 14, 21, 3, 13, dessus, lambda x, y: LAINE[0] if x in (1, 14) else LAINE[1], arete=False)
    for x in range(2, 14):                       # la rayure de la couverture
        t.put(x, 17, LAINE[3] if x % 2 else TOILE[4])
    return t.fini()


# Les flammes du four : (x, y, ton de FEU). FLAMMES[0] : le four au repos ; les suivantes, en
# boucle, quand une préparation cuit (BLOCS_CARTE.feu) : la flamme penche, monte, retombe.
FLAMMES = [
    ((7, 16, 3), (8, 16, 3), (7, 15, 4), (8, 14, 3), (6, 16, 2), (9, 16, 2)),
    ((6, 16, 3), (7, 16, 4), (8, 16, 3), (7, 15, 3), (7, 14, 4), (6, 13, 2), (9, 16, 2), (8, 15, 2)),
    ((7, 16, 3), (8, 16, 4), (9, 16, 3), (8, 15, 4), (8, 14, 3), (9, 13, 2), (8, 12, 1), (6, 16, 2), (9, 15, 2)),
    ((6, 16, 2), (7, 16, 3), (8, 16, 3), (6, 15, 3), (7, 15, 4), (7, 14, 3), (7, 13, 2), (9, 16, 2)),
]


def four(flamme=0):
    """Le four de pierre : une voûte de moellons sur son socle, la bouche où rougeoie le feu,
    tournée vers le bas de l'écran. flamme : l'image du feu (FLAMMES), les braises en suivent
    le rythme."""
    t = Toile()
    cx, cy, rx, ry = 7.5, 13.0, 7.0, 9.5
    for y in range(19):
        for x in range(W):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            if dx * dx + dy * dy > 1:
                continue
            # la voûte : un dôme éclairé en haut à gauche ; des moellons en quinconce
            lum = 1 - (dx * 0.6 + dy * 0.8 + 0.2)
            rang = (y - 3) // 3
            joint = (y - 3) % 3 == 2 or (x + 2 * rang) % 5 == 0
            k = 5 if lum > 1.15 else 4 if lum > 0.8 else 3 if lum > 0.45 else 2
            t.put(x, y, PIERRE[max(1, k - 2)] if joint else PIERRE[k])
    # le socle : une marche de pierre, dessus clair, face sombre
    boite(t, 1, 14, BAS - 1, 4, 4, PIERRE, lambda x, y: PIERRE[0] if y == BAS - 1 else PIERRE[3] if x == 1 else PIERRE[2])
    # la bouche : une arche sombre, les braises et la flamme
    for y in range(11, 19):
        for x in range(4, 12):
            dx = (x + 0.5 - 8) / 4
            if y + 0.5 >= 14 - 3 * max(0.0, 1 - dx * dx) ** 0.5:
                t.put(x, y, FEU[0])
    for x in range(5, 11):
        t.put(x, 18, FEU[2] if (x + flamme) % 2 else FEU[1])
        t.put(x, 17, FEU[1] if (x + flamme) % 3 else FEU[2])
    for x, y, k in FLAMMES[flamme]:
        t.put(x, y, FEU[k])
    for x in range(4, 12):
        t.put(x, 19, PIERRE[5])                  # la sole, au bord de la bouche
    return t.fini()


# Les flammes de la cuisinière qui cuit (BLOCS_CARTE.cuisine) : sous la marmite, des langues de feu qui
# dépassent de part et d'autre de son fond ; dans le foyer, derrière la grille, le feu qui vacille. Une
# image par rangée : (x, dy depuis le dessus du fourneau, nuance de FEU).
SOUS_MARMITE = [
    ((1, 2, 2), (1, 1, 3), (7, 2, 2), (2, 3, 3), (3, 3, 4), (4, 3, 3), (5, 3, 4), (6, 3, 2)),
    ((1, 2, 3), (7, 2, 2), (7, 1, 3), (2, 3, 4), (3, 3, 3), (4, 3, 4), (5, 3, 3), (6, 3, 3)),
    ((1, 2, 2), (7, 2, 3), (2, 3, 3), (3, 3, 3), (4, 3, 4), (5, 3, 4), (6, 3, 3), (1, 1, 2)),
    ((1, 2, 3), (1, 1, 2), (7, 2, 2), (7, 1, 2), (2, 3, 4), (3, 3, 4), (4, 3, 3), (5, 3, 3), (6, 3, 4)),
]
FOYER = [
    ((5, 5, 2), (6, 5, 1), (7, 5, 3), (8, 5, 3), (9, 5, 2), (10, 5, 1), (6, 4, 1), (7, 4, 3), (8, 4, 4), (9, 4, 1), (8, 3, 4)),
    ((5, 5, 1), (6, 5, 2), (7, 5, 3), (8, 5, 2), (9, 5, 3), (10, 5, 2), (6, 4, 2), (7, 4, 4), (8, 4, 3), (7, 3, 4), (6, 3, 2)),
    ((5, 5, 2), (6, 5, 3), (7, 5, 2), (8, 5, 3), (9, 5, 2), (10, 5, 1), (7, 4, 3), (8, 4, 4), (9, 4, 2), (8, 3, 3), (9, 3, 4)),
    ((5, 5, 1), (6, 5, 2), (7, 5, 3), (8, 5, 3), (9, 5, 3), (10, 5, 2), (6, 4, 3), (7, 4, 4), (8, 4, 3), (7, 3, 3), (8, 2, 4)),
]


# La marmite de la cuisinière, vue de trois quarts (la vue de la carte) : un couvercle bombé et son bouton, le
# rebord clair et ses deux anses de fer, des flancs droits, le fond arrondi posé sur la plaque. Lettres :
# MARMITE_COULEURS (k le bouton, o le contour, h, l, m, d de la lumière à l'ombre, i le rebord, a les anses).
MARMITE = [
    '....kk...',
    '..ohhhlo.',
    '.ohhllldo',
    'aiiiiiiia',
    '.olmmmmdo',
    '.olmmmmdo',
    '..ooooo..',
]
MARMITE_COULEURS = {'k': NOIR, 'o': (70, 20, 24), 'h': (232, 140, 112), 'l': LAINE[3], 'm': LAINE[2], 'd': LAINE[1],
                    'i': (240, 150, 120), 'a': FER[3]}


def cuisiniere(flamme=None):
    """La cuisinière : un fourneau de fonte vu de haut, deux plaques et la marmite, la porte
    du foyer sur la face, derrière la grille. flamme None : éteinte (le foyer sombre, deux braises) ;
    0 à 3 : elle cuit (BLOCS_CARTE.cuisine), une image du feu (FOYER) et des flammes qui dépassent
    sous la marmite (SOUS_MARMITE), qui bougent d'une image à l'autre."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 11, 13, lambda x, y: FER[2] if x == 1 else FER[1],
                   lambda x, y: FER[2] if x == 1 else FER[0] if x == 14 else FER[1])
    for x in range(1, 15):
        t.put(x, yf - 1, FER[3])                 # l'arête du dessus
        t.put(x, BAS - 1, FER[0])
    allume = flamme is not None
    # les plaques (celle de droite rougeoie quand le feu est pris)
    for cx in (4, 11):
        for x in range(cx - 2, cx + 2):
            t.put(x, yd + 2, FER[2])
            t.put(x, yd + 4, FER[0])
        t.put(cx - 2, yd + 3, FER[2])
        t.put(cx - 1, yd + 3, FER[0])
        t.put(cx, yd + 3, FEU[1] if allume else FER[0])
        t.put(cx + 1, yd + 3, FER[0])
    # les flammes sous la marmite (sur la plaque ; la marmite est posée par-dessus, puis les flammes du bas
    # lèchent son fond arrondi)
    if allume:
        for x, dy, c in SOUS_MARMITE[flamme % len(SOUS_MARMITE)]:
            t.put(x, yd + dy, FEU[c])
    # la marmite, sur la plaque de gauche, vue de trois quarts (MARMITE)
    for y, rang in enumerate(MARMITE):
        for x, ch in enumerate(rang):
            if ch in MARMITE_COULEURS:
                t.put(x, 1 + y, MARMITE_COULEURS[ch])
    if allume:
        for x, dy, c in SOUS_MARMITE[flamme % len(SOUS_MARMITE)]:
            if dy >= 2:                          # (celles qui lèchent le fond, devant lui)
                t.put(x, yd + dy, FEU[c])
    # la porte du foyer : la grille, le feu (ou deux braises)
    t.rect(4, yf + 1, 11, yf + 6, FER[0])
    if allume:
        for x, dy, c in FOYER[flamme % len(FOYER)]:
            t.put(x, yf + dy, FEU[c])
    else:
        t.put(7, yf + 5, FEU[0])
        t.put(9, yf + 5, FEU[1])
    for x in range(4, 12, 2):
        t.put(x, yf + 2, FER[2])
    t.put(12, yf + 3, FER[4])                    # la poignée
    return t.fini()


def panneau():
    """Le panneau solaire : un cadre de fer incliné vers le bas de l'écran, ses cellules
    bleues où passe le reflet du ciel, sur deux pieds."""
    t = Toile()
    pieds(t, (3, 11), 15, 22, FER)
    x0, x1, y0, y1 = 1, 14, 4, 15
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if x in (x0, x1) or y in (y0, y1):
                c = FER[3] if (x == x0 or y == y0) else FER[1]
            elif (x - x0) % 4 == 0 or (y - y0) % 4 == 0:
                c = CELLULE[1]
            elif x - y in (-3, -2) or x - y == 6:
                c = CELLULE[3]
            else:
                c = CELLULE[2]
            t.put(x, y, c)
    for x in range(x0, x1 + 1):                  # le chant du cadre, en bas
        t.put(x, y1 + 1, FER[0])
    return t.fini()


def batterie():
    """La batterie : un coffre de fer, vu de haut avec ses deux bornes ; l'éclair sur la face."""
    t = Toile()
    yd, yf = boite(t, 2, 13, BAS - 1, 10, 9, FER, FER)
    for x, c in ((4, ROUGE), (10, NOIR)):        # les bornes
        t.rect(x, yd + 1, x + 1, yd + 3, c)
        t.put(x, yd + 1, FER[4])
    for x, y in ((8, 0), (7, 1), (6, 2), (7, 2), (8, 2), (7, 3), (6, 4)):
        t.put(x, yf + 2 + y, PAILLE[3])
    for x in range(2, 14):
        t.put(x, BAS - 1, FER[0])
    return t.fini()


def nichoir():
    """Le nichoir, vu de haut à 45° : une caisse de planches de chêne sur pieds, son toit à deux
    pentes en planches couleur miel à couvre-joints (faîte au milieu, pente gauche au soleil), son
    ouverture sombre où l'on voit le nid de paille et deux œufs."""
    t = Toile()
    for x in (2, 12):                                          # les pieds
        for y in range(18, BAS + 1):
            t.put(x, y, ton(R_CHENE, 0.58 - 0.03 * (y - 18)))
            t.put(x + 1, y, ton(R_CHENE, 0.28))
    for y in range(9, 18):                                     # la face de planches
        for x in range(1, 15):
            u = (x - 1) / 13
            lum = 0.56 - 0.20 * u - 0.12 * max(0, 1 - (y - 9) / 3) + 0.03 * bruit(x, y, 91)
            if (x - 1) % 3 == 0:
                lum -= 0.15
            t.put(x, y, ton(R_CHENE, lum + (0.15 if x == 1 else -0.1 if x == 14 else 0)))
    for y in range(11, 17):                                    # l'ouverture, sombre au fond
        for x in range(3, 13):
            t.put(x, y, ton(R_FONTE, 0.08 + 0.05 * (y - 11)))
    for x in range(3, 13):                                     # le nid de paille
        t.put(x, 16, ton(R_PAILLE, 0.55 + 0.3 * bruit(x, 16, 92)))
        t.put(x, 15, ton(R_PAILLE, 0.35 + 0.3 * bruit(x, 15, 93)))
    for cx in (5, 9):                                          # deux œufs, éclairés en haut à gauche
        t.put(cx, 13, ton(R_OEUF, 0.95))
        t.put(cx + 1, 13, ton(R_OEUF, 0.70))
        t.put(cx, 14, ton(R_OEUF, 0.65))
        t.put(cx + 1, 14, ton(R_OEUF, 0.40))
    for x in range(1, 15):
        t.put(x, 17, ton(R_CHENE, 0.80 - 0.3 * (x - 1) / 13))     # l'appui
    for y in range(2, 9):                                      # le toit : deux pentes de planches
        for x in range(W):
            gauche = x < 8
            lum = (0.80 if gauche else 0.46) - 0.03 * (y - 2)
            if (y - 2) % 2 == 1:
                lum -= 0.18                                    # le couvre-joint
            t.put(x, y, ton(R_MIEL, lum + 0.03 * bruit(x, y, 94)))
    for y in range(1, 9):                                      # le faîtage
        t.put(7, y, ton(R_MIEL, 0.95))
        t.put(8, y, ton(R_MIEL, 0.60))
    for x in range(W):
        t.put(x, 9, ton(R_MIEL, 0.32))                         # la rive, son ombre
    return t.fini()


def mangeoire():
    """La mangeoire : une auge de planches sur pieds, vue de haut, pleine de foin."""
    t = Toile()
    pieds(t, (2, 12), 18, 22)
    yd, yf = boite(t, 1, 14, 18, 6, 14, BOIS, planches(BOIS, 'h', pas=3, y0=1))
    for y in range(yd + 1, yf - 1):              # le foin, dans l'auge
        for x in range(3, 13):
            k = 1 if (x * 3 + y) % 7 == 0 else 3 if trame(x, y, 0.3) else 2
            t.put(x, y, PAILLE[k])
    for x in range(3, 13):
        t.put(x, yd + 1, BOIS[0])                # l'ombre du bord du fond
    for x in (4, 7, 10):                         # des brins qui dépassent
        t.put(x, yd, PAILLE[3])
        t.put(x + 1, yd - 1, PAILLE[4])
    return t.fini()


def bac_semis():
    """Le bac à semis : une caisse de planches basse, vue de haut, pleine de terreau, des
    pousses en rangs."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 6, 16, BOIS, planches(BOIS, 'h', pas=3, y0=2))
    for y in range(yd + 2, yf - 1):
        for x in range(3, 13):
            t.put(x, y, TERRE[2] if (x + 2 * y) % 5 else TERRE[3])
    for x in range(3, 13):
        t.put(x, yd + 2, TERRE[0])
    for x in (4, 8, 12):                          # deux rangs de pousses
        for y0 in (yd + 5, yd + 9):
            t.put(x, y0, VERT[1])
            t.put(x - 1, y0 - 1, VERT[3])
            t.put(x, y0 - 1, VERT[2])
            t.put(x + 1, y0 - 2, VERT[2])
    for x in range(2, 14):
        t.put(x, BAS - 1, BOIS[0])
    return t.fini()


def coffre_grain():
    """Le coffre à grain : un coffre de planches cerclé de fer, vu de haut, son couvercle
    ouvert et le blé qui déborde."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 9, 12, BOIS, planches(BOIS, pas=3))
    for y in range(yd + 1, yf - 1):
        for x in range(2, 14):
            k = 1 if (x + y) % 5 == 0 else 3 if trame(x, y, 0.4) else 2
            t.put(x, y, PAILLE[k])
    for x in range(2, 14):
        t.put(x, yd, PAILLE[4] if x % 3 else PAILLE[3])
    for y in range(yd - 4, yd):                  # le couvercle ouvert, debout derrière
        for x in range(1, 15):
            t.put(x, y, BOIS[4] if y == yd - 4 else BOIS[3])
    for x in range(1, 15):
        t.put(x, yd - 2, FER[2])
    for y in (yf + 1, BAS - 2):                  # les cercles de fer, la serrure
        for x in range(1, 15):
            t.put(x, y, FER[3] if x == 1 else FER[2])
    t.rect(7, yf + 3, 8, yf + 4, FER[3])
    t.put(8, yf + 4, FER[0])
    for x in range(2, 14):
        t.put(x, BAS - 1, BOIS[0])
    return t.fini()


def meule(a=0.0):
    """La meule : deux meules de pierre l'une sur l'autre, vues de haut sur leur bâti de bois ;
    l'œil et l'axe de fer, la manivelle, de la farine au pied. `a` (radians) : où en est la meule
    du dessus dans son tour (la manivelle, les rayures de la pierre) ; 0 : la manivelle à droite."""
    import math
    t = Toile()
    pieds(t, (2, 12), 18, 22)
    boite(t, 1, 14, 18, 4, 14, BOIS, lambda x, y: BOIS[0] if y == 18 else BOIS[3] if x == 1 else BOIS[2])
    for cy, ep, rx, ry in ((12.5, 2, 6.5, 4.0), (9.5, 2, 5.5, 3.4)):
        for y in range(H):
            for x in range(W):
                dx = (x + 0.5 - 7.5) / rx
                if abs(dx) > 1:
                    continue
                hy = ry * (1 - dx * dx) ** 0.5
                if cy - hy <= y + 0.5 <= cy + hy:
                    d = dx * dx + ((y + 0.5 - cy) / ry) ** 2
                    lum = 0.6 - 0.5 * dx - 0.4 * (y + 0.5 - cy) / ry
                    k = 2 if 0.25 < d < 0.4 else 5 if lum > 0.95 else 4 if lum > 0.55 else 3
                    t.put(x, y, PIERRE[k])
                elif cy + hy < y + 0.5 <= cy + hy + ep:
                    t.put(x, y, PIERRE[2] if dx < 0.3 else PIERRE[1])    # la tranche
    # les rayures de la meule du dessus (elles tournent avec elle), entre l'œil et le bord
    for b in (a + 2 * math.pi / 3, a + 4 * math.pi / 3):
        for u in (0.55, 0.75, 0.92):
            t.put(int(7.5 + u * 5.5 * math.cos(b)), int(9.5 + u * 3.4 * math.sin(b)), PIERRE[1])
    t.rect(7, 9, 8, 10, FER[0])                  # l'œil, l'axe
    t.put(7, 9, FER[3])
    bx, by = int(7.5 + 4.5 * math.cos(a)), int(9.5 + 2.8 * math.sin(a))
    for y in range(by - 5, by + 1):              # la manivelle, plantée au bord de la meule
        t.put(bx, y, BOIS[3])
    t.put(bx, by - 6, BOIS[4])
    t.put(bx - round(math.cos(a)), by - 1 - round(math.sin(a)), FER[2])
    for x, y in ((3, 22), (4, 22), (5, 21), (10, 22), (11, 22)):
        t.put(x, y, FARINE[x % 2])
    return t.fini()


def lanterne(eclat=None):
    """La lanterne scintillante : un poteau tordu de bois de l'infra-monde, sa potence, et la
    cage de fer où luit un champignon de la grotte. eclat None : éteinte (le jour), la vitre
    sombre ; 0 ou 1 : allumée, le champignon et la vitre clairs (deux images qui alternent :
    elle scintille)."""
    t = Toile()
    for y in range(8, BAS + 1):                  # le poteau, qui ondule un peu
        x = 4 + (1 if 12 <= y <= 17 else 0)
        t.put(x, y, INFRA[3])
        t.put(x + 1, y, INFRA[2] if (y * 5) % 7 else INFRA[4])
        t.put(x + 2, y, INFRA[1])
    for x in range(3, 9):
        t.put(x, BAS, INFRA[0])                  # le pied, dans l'herbe
    for x in range(4, 12):                       # la potence
        t.put(x, 6, INFRA[4] if x < 6 else INFRA[3])
        t.put(x, 7, INFRA[1])
    t.put(11, 8, FER[1])                         # le crochet
    on = eclat is not None
    vitre = LUEUR[2] if on else LUEUR[0]
    for y in range(9, 18):                       # la cage : un toit de fer, la vitre, un fond
        for x in range(8, 15):
            if y == 9:
                c = FER[3] if 9 <= x <= 13 else None
            elif y == 10:
                c = FER[3] if x == 8 else FER[2]
            elif y == 17:
                c = FER[1]
            elif x in (8, 14):
                c = FER[2] if x == 8 else FER[1]
            elif x == 11:
                c = FER[1]                       # le montant du milieu
            else:
                c = vitre
            t.put(x, y, c)
    # le champignon, derrière la vitre : son chapeau et son pied
    cap = LUEUR[3] if on else LUEUR[1]
    for x in range(9, 14):
        t.put(x, 12, cap if x != 11 else (LUEUR[2] if on else LUEUR[1]))
    for x in range(10, 13):
        t.put(x, 11, cap)
    for y in (13, 14, 15):
        t.put(11, y, (236, 232, 222) if on else (118, 112, 100))
    if on:
        for x, y in ((9, 15 + eclat), (13, 14 - eclat), (12, 11 - eclat) if eclat else (10, 16)):
            t.put(x, y, LUEUR[3])                # des spores qui brillent
    return t.fini()


MURS = 14                                        # le premier des 16 murs raccordés
DESSINS = [mur(0), porte(), atelier(), paillasse(), drap(), four(), cuisiniere(), panneau(),
           batterie(), nichoir(), mangeoire(), bac_semis(), coffre_grain(), meule()] \
    + [mur(m) for m in range(16)] + [porte_verticale()]
PORTE_VERTICALE = len(DESSINS) - 1
SOLS = len(DESSINS)                              # le premier des 16 planchers raccordés
DESSINS += [plancher(m) for m in range(16)]
FEU_FOUR = len(DESSINS)                          # les flammes qui bougent (BLOCS_CARTE.feu)
DESSINS += [four(k) for k in range(1, len(FLAMMES))]
BARRIERES = len(DESSINS)                         # les 16 barrières raccordées (BLOCS_CARTE.barrieres)
DESSINS += [barriere(m) for m in range(16)]
LANTERNE = len(DESSINS)                          # la lanterne éteinte, puis allumée (2 images)
DESSINS += [lanterne(), lanterne(0), lanterne(1)]


# ---------- le réverbère (fiche 15 : il remplace le candélabre) ----------
#
# Deux blocs de haut, un demi-bloc de large : ses images (16 × 40, comme les murs hauts) vont dans
# assets/murs_hauts.png, après les fenêtres (BLOCS_CARTE.candelabre : la sorte garde son nom de
# candélabre ; éteint, puis allumé en deux images qui alternent). Un socle de pierre, un fût de
# fonte (sa bague, sa console), et en haut une lanterne vitrée sous son chapeau et son fleuron ;
# allumée, sa vitre luit (la flamme de la lampe à huile, qui vacille).

FORGE = [(20, 20, 24), (38, 38, 44), (60, 60, 68), (92, 92, 102), (138, 138, 150)]     # la fonte, noircie
SOCLE = [(92, 86, 76), (128, 120, 106), (164, 156, 140), (196, 188, 170)]               # la pierre du socle
VITRE_LAMPE = [(54, 66, 78), (84, 100, 114), (130, 150, 164)]                           # la vitre, éteinte


def reverbere(flamme=None):
    """Le réverbère, éteint (flamme None : la vitre sombre) ou allumé (flamme 0 ou 1 : les deux
    images de sa lueur, qui alternent la nuit)."""
    global H, BAS, FACE
    garde = H, BAS, FACE
    H += HAUTEUR_EN_PLUS
    BAS, FACE = H - 1, FACE + HAUTEUR_EN_PLUS
    try:
        t = Toile()
        b = BAS
        # le socle : une pierre taillée, plus large en bas, éclairée à gauche
        for y, x0, x1 in ((b, 4, 11), (b - 1, 4, 11), (b - 2, 5, 10), (b - 3, 5, 10)):
            for x in range(x0, x1 + 1):
                t.put(x, y, SOCLE[3] if x == x0 else SOCLE[0] if x == x1 else SOCLE[1] if y >= b - 1 else SOCLE[2])
        # le pied du fût, évasé, puis le fût de fonte jusqu'à la lanterne
        for x in range(6, 10):
            t.put(x, b - 4, FORGE[3] if x < 8 else FORGE[1])
        for y in range(13, b - 4):
            t.put(7, y, FORGE[4] if y % 6 == 0 else FORGE[3])
            t.put(8, y, FORGE[1])
        # la bague, au tiers du fût
        for x in range(6, 10):
            t.put(x, b - 12, FORGE[3] if x < 8 else FORGE[2])
            t.put(x, b - 11, FORGE[2] if x < 8 else FORGE[1])
        # la console sous la lanterne : deux petites volutes
        for x, y in ((6, 13), (5, 12), (9, 13), (10, 12)):
            t.put(x, y, FORGE[2] if x < 8 else FORGE[1])
        # la lanterne : un fond de fonte, la vitre entre ses montants, le chapeau, le fleuron
        for x in range(5, 11):
            t.put(x, 11, FORGE[2] if x < 8 else FORGE[1])
        on = flamme is not None
        for y in range(5, 11):
            for x in range(5, 11):
                if x in (5, 10):
                    c = FORGE[3] if x == 5 else FORGE[1]
                elif on:
                    # la lueur : claire au milieu, plus chaude au bord ; la flamme monte d'un côté puis de l'autre
                    coeur = 7 <= y <= 9 and 7 - (flamme if y == 7 else 0) <= x <= 8 + (1 - flamme if y == 7 else 0)
                    c = FEU[4] if coeur else FEU[3] if 6 <= x <= 9 and 6 <= y <= 10 else FEU[2]
                else:
                    c = VITRE_LAMPE[2] if (x == 6 and y <= 7) else VITRE_LAMPE[1] if x < 8 else VITRE_LAMPE[0]
                t.put(x, y, c)
        for y, x0, x1 in ((4, 4, 11), (3, 5, 10), (2, 6, 9)):          # le chapeau, qui déborde
            for x in range(x0, x1 + 1):
                t.put(x, y, FORGE[4] if x == x0 else FORGE[3] if x < 8 else FORGE[2])
        t.put(7, 1, FORGE[3])                                          # le fleuron
        t.put(8, 1, FORGE[2])
        t.put(7, 0, FORGE[4])
        return t.fini()
    finally:
        H, BAS, FACE = garde


REVERBERE = [reverbere(), reverbere(0), reverbere(1)]


# ---------- l'escalier (un essai : l'étage, js/engine/etage.js) ----------

def escalier():
    """L'escalier vu d'en bas : quatre marches de bois qui montent vers le fond de la case (la
    plus haute dépasse au-dessus d'elle), entre deux limons plus sombres."""
    t = Toile()
    for k in range(4):                           # de la plus haute (au fond) à la plus basse
        y0 = 3 + k * 5
        for x in range(1, 15):
            for y in range(y0, y0 + 3):          # le giron, éclairé
                t.put(x, y, BOIS[3] if (x + k) % 5 else BOIS[2])
            t.put(x, y0, BOIS[4])                # le nez de la marche
            for y in range(y0 + 3, y0 + 5):      # la contremarche, dans l'ombre
                t.put(x, y, BOIS[1])
    for y in range(3, H):                        # les limons, de chaque côté
        for x in (1, 2):
            t.put(x, y, CADRE[1] if x == 2 else CADRE[2])
        for x in (13, 14):
            t.put(x, y, CADRE[0])
    for x in range(1, 15):
        t.put(x, 2, OUT)
        t.put(x, BAS, OUT)
    for y in range(2, H):
        t.put(0, y, OUT)
        t.put(15, y, OUT)
    return t.im


def escalier_haut():
    """Le haut de l'escalier, vu de l'étage : la trémie (un trou sombre où les marches
    descendent, de plus en plus dans l'ombre) entourée d'une main courante de bois."""
    t = Toile()
    y0 = H - T                                   # le haut de la case
    sombre = [BOIS[2], BOIS[1], CADRE[0], OUT]
    for y in range(y0 + 2, H - 1):
        k = min(3, (y - y0 - 2) // 3)
        for x in range(3, 13):
            t.put(x, y, sombre[k] if (y - y0) % 3 else OUT)
    for x in range(1, 15):                       # la main courante (haut et bas)
        t.put(x, y0, BOIS[4])
        t.put(x, y0 + 1, BOIS[2])
        t.put(x, BAS, BOIS[1])
    for y in range(y0, H):                       # et ses côtés
        for x in (1, 2, 13, 14):
            t.put(x, y, BOIS[3] if x in (1, 13) else BOIS[1])
    for x in range(W):
        t.put(x, y0 - 1, OUT)
    for y in range(y0 - 1, H):
        t.put(0, y, OUT)
        t.put(15, y, OUT)
    return t.im


ESCALIER = len(DESSINS)                          # l'escalier, puis son haut (BLOCS_CARTE.escalier)
DESSINS += [escalier(), escalier_haut()]


# ---------- la ruche (js/engine/ruches.js) ----------

PEINT = [(112, 84, 38), (176, 140, 66), (214, 182, 98), (238, 214, 140), (252, 238, 188)]   # le bois peint, jaune pâle
MIEL = [(150, 84, 14), (214, 136, 22), (246, 186, 48), (255, 226, 120)]                  # le miel, du fond au reflet


def ruche(pleine=False):
    """La ruche, vue de haut à 45° comme les autres blocs : le dessus de son couvercle de zinc
    (raccourci) et son chant, qui débordent un peu ; dessous, la face avant de deux hausses de
    planches peintes (le joint entre elles, une poignée creusée dans chacune) ; en bas, le trou
    de vol et la planche d'envol qui avance devant (son dessus éclairé, son chant) ; le socle
    sur deux pieds. Lumière en haut à gauche. Pleine, le miel se devine : il luit dans le joint
    et perle au trou de vol, une goutte coule sur la planche d'envol."""
    t = Toile()
    pieds(t, (3, 11), 21, BAS)
    # le corps : deux hausses (13 px de haut, sous le couvercle), leurs planches couchées
    bois = planches(PEINT, 'h', pas=3, y0=1)
    _, yf = boite(t, 2, 13, 20, 13, 0, PEINT,
                  lambda x, y: PEINT[4] if x == 2 else PEINT[1] if x == 13 else bois(x, y), arete=False)
    joint = yf + (20 - yf) // 2                  # le joint entre les deux hausses
    for x in range(2, 14):
        t.put(x, joint, PEINT[0])
        t.put(x, joint + 1, PEINT[4] if x == 2 else PEINT[3])
    for y0 in (yf + 2, joint + 3):               # une poignée creusée dans chaque hausse
        t.rect(6, y0, 9, y0, PEINT[0])
        t.rect(6, y0 + 1, 9, y0 + 1, PEINT[4])
    # le couvercle de zinc : il déborde d'un pixel de chaque côté et devant ; son dessus,
    # raccourci (11 px de fond), éclairé en haut à gauche, des reflets en biais ; son chant
    yd, yc = boite(t, 1, 14, yf, 2, 11, FER, FER, arete=False)
    for y in range(yd, yc):
        for x in range(1, 15):
            if x == 1 or y == yd:
                c = FER[4]                       # les bords éclairés (gauche, fond)
            elif x == 14:
                c = FER[2]
            else:
                c = FER[4] if (x + y) % 7 == 0 else FER[3]
            t.put(x, y, c)
    for x in range(1, 15):
        t.put(x, yc - 1, FER[4])                 # l'arête du devant, éclairée
        t.put(x, yc, FER[2] if x > 1 else FER[3])
        t.put(x, yc + 1, FER[1])
    for x in range(2, 14):
        t.put(x, yc + 2, PEINT[1])               # l'ombre du couvercle sur la hausse
    # le trou de vol, et la planche d'envol qui avance devant : son dessus, puis son chant
    t.rect(6, 19, 9, 19, OUT)
    for x in range(4, 12):
        t.put(x, 20, PEINT[4] if x == 4 else PEINT[3])
        t.put(x, 21, PEINT[1])
    if pleine:
        for x in (4, 10, 12):                    # le miel luit dans le joint
            t.put(x, joint, MIEL[2])
        t.put(11, joint, MIEL[3])
        t.put(7, 19, MIEL[1])                    # il perle au trou de vol
        t.put(8, 19, MIEL[2])
        t.put(8, 20, MIEL[3])                    # une goutte coule sur la planche
        t.put(8, 21, MIEL[2])
        t.put(8, 22, MIEL[1])
    return t.fini()


RUCHE = len(DESSINS)                             # la ruche vide, puis pleine (BLOCS_CARTE.frames)
DESSINS += [ruche(), ruche(True)]


# ---------- le bac à fleurs (un bloc `fleurs` : les abeilles des ruches y butinent) ----------

FLEURS = [((214, 64, 72), (246, 120, 120)), ((240, 196, 48), (255, 232, 120)), ((150, 96, 210), (196, 156, 240)),
          ((236, 236, 240), (255, 255, 255)), ((236, 120, 170), (255, 176, 210))]   # (cœur sombre, pétales)


def bac_fleurs():
    """Le bac à fleurs : une jardinière de planches basse, vue de haut, pleine de terreau ; des
    tiges et des feuilles, et des fleurs de cinq couleurs qui dépassent du bord."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 7, 9, BOIS, planches(BOIS, 'h', pas=3, y0=2))
    for y in range(yd + 1, yf - 1):              # le terreau
        for x in range(2, 14):
            t.put(x, y, TERRE[2] if (x + 2 * y) % 5 else TERRE[3])
    for x in range(2, 14):
        t.put(x, yd + 1, TERRE[0])
    # les tiges et les feuilles, puis les fleurs (une croix de pétales autour d'un cœur)
    places = [(3, yd - 2), (6, yd - 4), (9, yd - 2), (12, yd - 4), (5, yd + 1), (10, yd + 1), (13, yd)]
    for k, (cx, cy) in enumerate(places):
        for y in range(cy + 1, yf - 1):
            t.put(cx, y, VERT[1])
        t.put(cx + (1 if k % 2 else -1), cy + 2, VERT[2])
    for k, (cx, cy) in enumerate(places):
        coeur, petale = FLEURS[k % len(FLEURS)]
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            t.put(cx + dx, cy + dy, petale)
        t.put(cx, cy, (250, 210, 60) if k % len(FLEURS) != 1 else (200, 120, 30))
    for x in range(2, 14):
        t.put(x, BAS - 1, BOIS[0])
    return t.fini()


BAC_FLEURS = len(DESSINS)                        # le bac à fleurs (BLOCS_CARTE.frames.bac_fleurs)
DESSINS += [bac_fleurs()]



# ---------- la botteleuse (js/engine/botteleuse.js) : l'entonnoir, la machine, le convoyeur ----------
# Posés côte à côte sur une rangée, de gauche à droite : l'entonnoir déverse dans la machine par
# un tuyau qui sort à droite à hauteur de BOTTE_ENTREE ; la machine rend la botte de paille à
# droite, sur le convoyeur, dont la bande est à la hauteur BANDE (le haut de la bande : la botte
# y pose son pied, js/carte/ferme/config.js BOTTELEUSE.bande). Les images s'enchaînent sans
# couture d'une case à l'autre.

BANDE = 16                                       # la rangée du haut de la bande du convoyeur
BOTTE_ENTREE = 15                                # la rangée du tuyau de l'entonnoir
CAOUTCHOUC = [(30, 30, 34), (48, 48, 54), (70, 70, 78)]
VOYANT = [(40, 70, 40), (110, 220, 110)]         # le voyant de la machine : éteint, allumé


def entonnoir():
    """L'entonnoir : un grand cône de tôle sur un bâti de bois, vu de haut : sa bouche ronde (le
    fond sombre, quelques brins de fibre), son rebord roulé éclairé ; le cône arrondi qui se
    resserre en un bec, puis le tuyau coudé vers la droite, vers la machine."""
    t = Toile()
    for x in (3, 10):                                          # le bâti
        for y in range(17, BAS):
            t.put(x, y, ton(R_CHENE, 0.62 - 0.02 * (y - 17)))
            t.put(x + 1, y, ton(R_CHENE, 0.32))
    for x in range(2, 13):
        t.put(x, 17, ton(R_CHENE, 0.80 - 0.25 * (x - 2) / 10))
        t.put(x, 18, ton(R_CHENE, 0.35))
    for y in range(5, 15):                                     # le cône, arrondi
        r = 7 - (y - 5) * 0.55
        x0, x1 = round(7.5 - r), round(7.5 + r) - 1
        rcyl(t, x0, x1, y, y, R_FER, base=0.60 - 0.02 * (y - 5), s=81)
    for y in range(15, BOTTE_ENTREE + 2):                      # le bec
        t.put(7, y, ton(R_FER, 0.75))
        t.put(8, y, ton(R_FER, 0.35))

    def bouche(u, v, d):
        if d > 0.62:
            return ton(R_FER, 0.95 - 0.35 * (u + v) / 2 - 0.1 * d)
        return ton(R_FONTE, 0.10 + 0.25 * max(0, v) + 0.05 * bruit(int(u * 9), int(v * 9), 82))
    rell(t, 7.5, 5, 7.3, 3.3, bouche)
    for x, y in ((5, 6), (7, 6), (9, 6), (8, 5)):              # des brins de fibre au fond
        t.put(x, y, VERT[1] if x != 8 else VERT[2])
    for x in range(7, W):                                      # le tuyau coudé vers la droite
        t.put(x, BOTTE_ENTREE, ton(R_FER, 0.78))
        t.put(x, BOTTE_ENTREE + 1, ton(R_FER, 0.36))
    t.put(12, BOTTE_ENTREE, ton(R_FER, 0.95))
    return t.fini()


def botteleuse(marche=False):
    """La machine (la botteleuse) : un caisson de bois cerclé de fer sur un socle, sa trappe
    d'entrée à gauche (le tuyau de l'entonnoir), la presse au-dessus (un volant), la bouche de
    sortie à droite au ras du convoyeur, un voyant (allumé : elle travaille, `marche`)."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 13, 10, BOIS, planches(BOIS, 'h', pas=3, y0=1))
    for x in range(0, W):                        # le socle de fer
        t.put(x, BAS, FER[1] if 0 < x < 15 else FER[0])
    for y in range(yd, BAS):                     # les cerclages de fer
        for x in (1, 14):
            t.put(x, y, FER[3] if x == 1 else FER[1])
    for x in range(1, 15):
        t.put(x, yf + 4, FER[2])
        t.put(x, yf + 5, FER[1])
    for x in (3, 7, 12):
        t.put(x, yf + 4, FER[4])                 # des rivets
    # le volant de la presse, sur le dessus
    for y in range(yd - 3, yd + 4):
        for x in range(W):
            d = ((x + 0.5 - 8) / 4.5) ** 2 + ((y + 0.5 - (yd + 1)) / 2.4) ** 2
            if 0.45 <= d <= 1:
                t.put(x, y, FER[3] if x < 8 else FER[2])
    t.rect(7, yd, 8, yd + 1, FER[1])             # l'axe
    t.put(7, yd, FER[4])
    # l'entrée (le tuyau de l'entonnoir) à gauche, la sortie à droite, au ras de la bande
    t.put(0, BOTTE_ENTREE, FER[3])
    t.put(0, BOTTE_ENTREE + 1, FER[1])
    t.rect(11, BANDE - 1, 15, BAS - 2, CAOUTCHOUC[0])
    for x in range(11, W):
        t.put(x, BANDE - 2, FER[2])
    for x, y in ((12, BAS - 3), (13, BAS - 2), (14, BAS - 3)):
        t.put(x, y, PAILLE[2])                   # de la paille qui dépasse
    # le voyant
    t.put(4, yf + 1, VOYANT[1] if marche else VOYANT[0])
    t.put(4, yf + 2, FER[0])
    return t.fini()


def convoyeur(phase=0, bout=False):
    """Un segment de convoyeur : une bande de caoutchouc vue de haut entre deux longerons de chêne,
    sur des pieds bas ; ses tasseaux défilent vers la droite (`phase` : 0 ou 1, deux images qui
    alternent quand elle tourne) ; les rouleaux se devinent sous la bande. `bout` : le dernier
    segment, avec le rouleau d'extrémité d'où la botte tombe. Les motifs ont une période qui
    divise 16 : les cases s'enchaînent sans couture."""
    t = Toile()
    for x in (2, 12):
        for y in range(BAS - 3, BAS + 1):
            t.put(x, y, ton(R_CHENE, 0.55))
            t.put(x + 1, y, ton(R_CHENE, 0.28))
    fin = 13 if bout else W - 1
    for y in range(BANDE, BANDE + 4):                          # la bande, plus claire au fond
        for x in range(0, fin + 1):
            lum = 0.62 - 0.12 * (y - BANDE)
            if (x + 2 * phase) % 4 == 0:
                lum += 0.30                                    # un tasseau
            elif (x + 2 * phase) % 4 == 1:
                lum -= 0.12                                    # son ombre
            t.put(x, y, ton(R_GOMME, lum))
    for x in range(0, fin + 1):
        t.put(x, BANDE + 4, ton(R_GOMME, 0.15 + (0.25 if x % 8 == 3 else 0)))   # l'épaisseur, les rouleaux
    for x in range(0, fin + 1):                                # les longerons
        t.put(x, BANDE - 1, ton(R_CHENE, 0.85 - 0.03 * (x % 4)))
        t.put(x, BANDE + 5, ton(R_CHENE, 0.58 - 0.04 * (x % 4)))
        t.put(x, BANDE + 6, ton(R_CHENE, 0.32))
    for x in (4, 12):
        if x <= fin:
            t.put(x, BANDE + 5, ton(R_FER, 0.85))              # les boulons
    if bout:                                                   # le rouleau d'extrémité
        for y in range(BANDE - 1, BANDE + 6):
            u = (y - (BANDE - 1)) / 6
            t.put(14, y, ton(R_FER, 0.85 - 0.5 * u))
            t.put(15, y, ton(R_FER, 0.45 - 0.3 * u))
        t.put(14, BANDE + 2, ton(R_FER, 1.0))
    return t.fini()


BOTTELEUSE = len(DESSINS)                        # l'entonnoir, la machine (à l'arrêt, en marche),
DESSINS += [entonnoir(), botteleuse(), botteleuse(True)]   # puis le convoyeur (BLOCS_CARTE.frames)
CONVOYEUR = len(DESSINS)
DESSINS += [convoyeur(0), convoyeur(1), convoyeur(0, True), convoyeur(1, True)]

# la meule qui moud (BLOCS_CARTE.meule) : sa pierre du dessus et sa manivelle font un tour en
# MEULE_IMAGES images (dans le sens inverse des aiguilles d'une montre)
MEULE = len(DESSINS)
MEULE_IMAGES = 8
DESSINS += [meule(-2 * 3.141592653589793 * k / MEULE_IMAGES) for k in range(MEULE_IMAGES)]

# ---------- l'aperçu : une pièce close et les objets, sur l'herbe de la carte ----------

PIECE = [
    'MMMMMMM...',
    'M=f=c=M...',
    'M=====P.MM',
    'M=p=d=M.MM',
    'MMMPMMM...',
    '..........',
    'a.n.g.s.r.',
    '..........',
    'b.m.o.l...',
    '..........',
    'BBBB..B...',
    '...B..B...',
    '...BBBB...',
]
SORTES = {'f': 5, 'c': 6, 'p': 3, 'd': 4, 'a': 2, 'n': 9, 'g': 10, 's': 11, 'b': 8, 'm': 13, 'o': 12, 'r': 7, 'l': 67}


def boite_nourriture():
    """La boîte à nourriture : une caisse de planches ouverte, vue de haut, où la famille vient
    prendre à manger : des carottes, une tomate, une patate, une boîte de conserve."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 8, 10, BOIS, planches(BOIS, 'h', pas=3, y0=1))
    for y in range(yd + 1, yf - 1):              # le fond de la caisse, dans l'ombre
        for x in range(2, 14):
            t.put(x, y, BOIS[0] if (x + y) % 4 else BOIS[1])
    # deux carottes couchées, leurs fanes
    for x in range(3, 7):
        t.put(x, yd + 2, (226, 120, 40) if x < 6 else (196, 92, 30))
    t.put(7, yd + 2, VERT[2]); t.put(7, yd + 1, VERT[3])
    for x in range(4, 8):
        t.put(x, yd + 4, (226, 120, 40) if x < 7 else (196, 92, 30))
    t.put(8, yd + 4, VERT[2]); t.put(8, yd + 3, VERT[3])
    # une tomate
    t.rect(9, yd + 1, 11, yd + 3, (204, 52, 48))
    t.put(9, yd + 1, (236, 110, 96)); t.put(10, yd, VERT[2])
    # une patate
    t.rect(10, yd + 4, 12, yd + 5, (176, 132, 76))
    t.put(12, yd + 5, (140, 100, 56))
    # une boîte de conserve, debout dans le coin
    t.rect(2, yd - 2, 4, yd + 1, (150, 156, 166))
    t.rect(2, yd - 1, 4, yd, (196, 60, 52))
    t.put(2, yd - 2, (214, 220, 228))
    for x in range(2, 14):
        t.put(x, BAS - 1, BOIS[0])
    return t.fini()


BOITE_NOURRITURE = len(DESSINS)                  # la boîte à nourriture (BLOCS_CARTE.frames.boite_nourriture)
DESSINS += [boite_nourriture()]


# ---------- les modèles de sols ----------
# Les sols qu'on fabrique à l'Atelier en plus du plancher (MODELES_SOLS, dans l'ordre de
# BLOCS_CARTE.modelesSols) : chacun un motif de 16 px de période (une fonction de x et de la
# rangée v de la case : sa couleur ; deux sols voisins de même sorte se raccordent), le ton du
# bord du haut et celui du chant du bas, comme le plancher.
DALLE = [(70, 64, 56), (128, 120, 106), (150, 142, 126), (172, 164, 146), (198, 190, 172)]
DAMIER = [(46, 50, 60), (62, 68, 80), (226, 220, 200), (244, 240, 226)]
TOMETTE = [(92, 40, 24), (150, 70, 42), (176, 88, 54), (198, 108, 68), (220, 140, 96)]
CHEVRON = [(112, 70, 36), (176, 120, 62), (198, 144, 82), (220, 170, 108)]
MARBRE = [(150, 150, 162), (184, 184, 194), (218, 218, 226), (236, 236, 242)]
PAVE = [(54, 50, 48), (104, 100, 96), (128, 124, 118), (152, 146, 138), (178, 172, 162)]
MOSAIQUE = [(214, 206, 186), (232, 188, 72), (98, 158, 214), (36, 70, 140)]


def motif_dalles(x, v):
    """De grandes dalles de pierre de 8 px, décalées d'une rangée à l'autre."""
    r = v // 8
    d = (x + 4 * (r % 2)) % 16
    if v % 8 == 7 or d % 8 == 7:
        return DALLE[0]
    if v % 8 == 0 or d % 8 == 0:
        return DALLE[4]
    k = hasard(r, d // 8, 3)
    return DALLE[1] if k < 0.33 else DALLE[2] if k < 0.66 else DALLE[3]


def motif_damier(x, v):
    """Un carrelage noir et blanc de carreaux de 4 px, un reflet au coin de chaque carreau."""
    blanc = ((x // 4) + (v // 4)) % 2 == 0
    coin = x % 4 == 0 and v % 4 == 0
    return (DAMIER[3] if coin else DAMIER[2]) if blanc else (DAMIER[1] if coin else DAMIER[0])


def motif_tomettes(x, v):
    """Des tomettes de terre cuite, rangées en quinconce, les coins coupés (presque des
    hexagones), chacune son ton."""
    r = v // 4
    d = (x + 4 * (r % 2)) % 16
    if v % 4 == 3 or d % 8 == 7 or (v % 4 == 0 and d % 8 in (0, 6)):
        return TOMETTE[0]
    k = hasard(r, d // 8, 5)
    if v % 4 == 0:
        return TOMETTE[4]
    return TOMETTE[1] if k < 0.3 else TOMETTE[2] if k < 0.7 else TOMETTE[3]


def motif_chevrons(x, v):
    """Un parquet à chevrons (point de Hongrie) : des lames en biais, d'un sens puis de l'autre,
    par bandes de 4 px."""
    b, i = x // 4, x % 4
    if i == 3:
        return CHEVRON[0]
    k = (i + v) if b % 2 == 0 else (i - v)
    if k % 4 == 0:
        return CHEVRON[0]
    return CHEVRON[3] if (k // 4 + b) % 2 else CHEVRON[2]


def motif_marbre(x, v):
    """Des plaques de marbre blanc de 8 px, veinées de gris."""
    if v % 8 == 7 or x % 8 == 7:
        return MARBRE[1]
    veine = (x + v + (2 if (v // 3) % 2 else 0)) % 9 == 0 and hasard(x // 8, v // 8, 9) < 0.8
    if veine:
        return MARBRE[0]
    return MARBRE[3] if hasard(x, v, 11) < 0.35 else MARBRE[2]


def motif_paves(x, v):
    """Des pavés de 4 px, en quinconce, le haut de chacun éclairé."""
    r = v // 4
    d = (x + 2 * (r % 2)) % 16
    if v % 4 == 3 or d % 4 == 3:
        return PAVE[0]
    k = hasard(r, d // 4, 7)
    if v % 4 == 0 and d % 4 == 0:
        return PAVE[4]
    return PAVE[1] if k < 0.33 else PAVE[2] if k < 0.66 else PAVE[3]


def motif_mosaique(x, v):
    """Une mosaïque de tesselles de 3 px dans un joint clair : un losange or et bleu par case."""
    if x % 4 == 3 or v % 4 == 3:
        return MOSAIQUE[0]
    d = abs(x // 4 - 1.5) + abs(v // 4 - 1.5)
    return MOSAIQUE[1] if d < 1.5 else MOSAIQUE[2] if d < 2.5 else MOSAIQUE[3]


# id du bloc : (le motif, le bord du haut, le chant du bas)
MODELES_SOLS = {
    'sol_dalles': (motif_dalles, DALLE[4], DALLE[0]),
    'sol_carrelage': (motif_damier, DAMIER[3], DAMIER[0]),
    'sol_tomettes': (motif_tomettes, TOMETTE[4], TOMETTE[0]),
    'sol_chevrons': (motif_chevrons, CHEVRON[3], CHEVRON[0]),
    'sol_marbre': (motif_marbre, MARBRE[3], MARBRE[0]),
    'sol_paves': (motif_paves, PAVE[4], PAVE[0]),
    'sol_mosaique': (motif_mosaique, MOSAIQUE[0], MOSAIQUE[3]),
}


def sol_modele(m, motif, haut, chant):
    """Le sol de masque m (comme le plancher), du motif `motif`."""
    t = Toile()
    n, e, s, w = (m & 1, m & 2, m & 4, m & 8)
    y0 = H - T
    for y in range(y0, H):
        for x in range(W):
            t.put(x, y, motif(x, y - y0))
    if not s:
        for x in range(W):
            t.put(x, BAS - 1, chant)
            t.put(x, BAS, OUT)
    if not n:
        for x in range(W):
            t.put(x, y0, OUT)
            t.put(x, y0 + 1, haut)
    if not w:
        for y in range(y0, H):
            t.put(0, y, OUT)
    if not e:
        for y in range(y0, H):
            t.put(15, y, OUT)
    return t.im


SOLS_MODELES = len(DESSINS)                      # les sols, 16 images chacun (BLOCS_CARTE.modelesSols)
DESSINS += [sol_modele(m, *MODELES_SOLS[k]) for k in MODELES_SOLS for m in range(16)]
PORTES_VERTICALES = len(DESSINS)                 # les portes dans un mur vertical (BLOCS_CARTE.portesVerticales)
DESSINS += [porte_verticale(MODELES_PORTES[k][1]) for k in MODELES_PORTES]


# ---------- les chaînes de production (js/engine/chaines.js) : le réservoir et les outils ----------
# La famille « atelier » : de la tôle peinte vert d'eau, des rivets, un bâti rouge pour la presse.
# Chaque outil a son tuyau d'entrée à gauche et de sortie à droite, à la hauteur de celui de
# l'entonnoir (BOTTE_ENTREE), et un voyant (allumé : il tourne, il tire du courant) ; deux images
# (à l'arrêt, en marche). Le réservoir : CH_NIVEAUX images, sa jauge du vide au plein.

CH_TOLE = [(36, 52, 50), (54, 86, 80), (78, 124, 112), (112, 164, 146), (168, 210, 190)]
CH_ROUGE = [(70, 20, 18), (128, 36, 30), (180, 56, 44), (222, 96, 74), (246, 160, 130)]
CH_GOMME = [(22, 22, 26)] + CAOUTCHOUC + [(96, 96, 104)]
CH_LAIT = [(196, 194, 184), (232, 230, 220), (252, 252, 246)]
CH_JUS = [(168, 74, 18), (226, 128, 36), (250, 186, 80)]
CH_JAUGE = (236, 196, 92)
CH_NIVEAUX = 5


def ch_cylindre(t, x0, x1, y0, y1, r):
    """Un cylindre debout (sa face) de x0 à x1, éclairé à gauche."""
    for x in range(x0, x1 + 1):
        u = (x - x0) / max(1, x1 - x0)
        k = 4 if u < 0.15 else 3 if u < 0.45 else 2 if u < 0.8 else 1
        for y in range(y0, y1 + 1):
            t.put(x, y, r[k])


def ch_ellipse(t, cx, cy, rx, ry, f):
    """Une ellipse pleine ; f(x, y, d) : la couleur du pixel (d : 0 au centre, 1 au bord)."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
            if d <= 1:
                t.put(x, y, f(x, y, d))


def ch_tuyaux(t):
    """Le tuyau d'entrée (à gauche) et celui de sortie (à droite), arrondis (reflet en haut), leur
    bride de raccord sombre contre la machine."""
    for x in (0, 1, 14, 15):
        t.put(x, BOTTE_ENTREE, ton(R_FER, 0.78))
        t.put(x, BOTTE_ENTREE + 1, ton(R_FER, 0.36))
    for x in (1, 14):
        for y in (BOTTE_ENTREE - 1, BOTTE_ENTREE + 2):
            t.put(x, y, ton(R_FER, 0.25))


def ch_socle(t):
    """Le socle de fer, plus sombre vers la droite."""
    for x in range(1, 15):
        t.put(x, BAS, ton(R_FER, 0.30 - 0.12 * (x - 1) / 13))



def ch_bocal(t, x, y, c):
    """Un petit bocal de verre de 3 × 4 (c : la rampe de ce qu'il contient), son reflet, son
    couvercle rouge."""
    for dy in range(4):
        for dx in range(3):
            lum = 0.65 - 0.2 * dx - 0.08 * dy
            t.put(x + dx, y + dy, ton(c, lum))
    t.put(x, y + 1, ton(R_VERRE, 0.95))                         # le reflet du verre
    for dx in range(3):
        t.put(x + dx, y - 1, ton(R_ROUGE, 0.75 - 0.2 * dx))


def reservoir(niveau):
    """Le réservoir : un silo de tôle vert d'eau, rond, rivé par viroles, son dôme éclairé ; une
    jauge de verre où la matière monte (`niveau` : de 0, vide, à 1, plein), graduée."""
    t = Toile()
    ch_socle(t)
    for x in (3, 11):                                          # les pieds
        for y in range(BAS - 3, BAS):
            t.put(x, y, ton(R_FER, 0.55))
            t.put(x + 1, y, ton(R_FER, 0.30))
    rcyl(t, 2, 13, 4, BAS - 3, R_TOLE, s=11)
    for y in (8, 13, 18):                                      # les viroles, leurs rivets
        for x in range(2, 14):
            t.put(x, y, ton(R_TOLE, 0.25 + 0.15 * (x < 6)))
            t.put(x, y + 1, ton(R_TOLE, 0.62 - 0.25 * (x - 2) / 11))
        for x in (4, 9):
            rrivet(t, x, y)
    rell(t, 7.5, 4, 6.0, 2.4, lambda u, v, d: ton(R_TOLE, 0.95 - 0.25 * (u + v) / 2 - 0.2 * d))   # le dôme
    t.put(7, 3, ton(R_FER, 0.6))
    t.put(8, 3, ton(R_FER, 0.35))                              # la bouche de remplissage
    haut, bas = 6, 19                                          # la jauge
    for y in range(haut - 1, bas + 2):
        t.put(9, y, ton(R_FER, 0.70))
        t.put(12, y, ton(R_FER, 0.30))
    for y in range(haut, bas + 1):
        plein = y >= haut + (1 - niveau) * (bas - haut + 1)
        for x in (10, 11):
            if plein:
                c = ton(R_JUS, 0.80 - 0.25 * (x - 10) - 0.25 * (y - haut) / (bas - haut))
            else:
                c = ton(R_VERRE, 0.30 - 0.1 * (x - 10) + (0.5 if x == 10 and y % 4 == 0 else 0))
            t.put(x, y, c)
    for y in range(haut, bas + 1, 3):
        t.put(12, y, ton(R_FER, 0.85))                         # les graduations
    ch_tuyaux(t)
    return t.fini()


def pressoir(marche=False):
    """La presse : un bâti de tôle rouge (deux colonnes, une traverse rivée), la vis qui descend le
    plateau sur la cuve de bois cerclée ; le jus qui perle au bec ; un voyant."""
    t = Toile()
    ch_socle(t)
    rcyl(t, 1, 3, 5, BAS - 1, R_ROUGE, s=21)
    rcyl(t, 12, 14, 5, BAS - 1, R_ROUGE, s=22)
    rboite(t, 0, 15, 6, 3, 3, R_ROUGE, s=23)
    for x in (2, 13):
        rrivet(t, x, 5)
    d = 4 if marche else 1
    for y in range(7, 9 + d):                                  # la vis, son filet
        t.put(7, y, ton(R_FER, 0.85 if y % 2 else 0.55))
        t.put(8, y, ton(R_FER, 0.45 if y % 2 else 0.25))
    rboite(t, 4, 11, 10 + d, 2, 2, R_FER, s=24)                # le plateau
    for y in range(BAS - 7, BAS - 1):                          # la cuve, ses douelles
        for x in range(4, 12):
            u = 2 * (x + .5 - 4) / 8 - 1
            lum = 0.58 - 0.28 * u - 0.1 * u * u - (0.15 if (x - 4) % 2 == 1 else 0)
            t.put(x, y, ton(R_CHENE, lum))
    for x in range(4, 12):
        t.put(x, BAS - 5, ton(R_FER, 0.70 - 0.3 * (x - 4) / 7))   # le cercle
        t.put(x, BAS - 8, ton(R_JUS, 0.85 if marche and x % 2 else 0.60))   # le jus dans la cuve
    t.put(11, BAS - 3, ton(R_JUS, 0.9))                        # le bec
    if marche:
        t.put(12, BAS - 2, ton(R_JUS, 0.75))
    ch_tuyaux(t)
    rvoyant(t, 5, 3, marche)
    return t.fini()


def centrifugeuse(marche=False):
    """La centrifugeuse : un carter de tôle vert d'eau, rivé, son hublot rond cerclé de cuivre où le
    lait tourne (en marche, la spirale a tourné), son cadran ; un voyant."""
    t = Toile()
    ch_socle(t)
    yd, yf = rboite(t, 1, 14, BAS - 1, 14, 5, R_TOLE, s=31)
    for x, y in ((2, yf + 1), (13, yf + 1), (2, BAS - 2), (13, BAS - 2)):
        rrivet(t, x, y)
    cx, cy = 7.5, yf + 7
    ph = 1.6 if marche else 0

    def hublot(u, v, d):
        if d > 0.70:
            return ton(R_CUIVRE, 0.85 - 0.35 * (u + v) / 2)
        a = math.atan2(v, u) + ph + 3.2 * d
        lum = 0.55 + 0.25 * math.sin(2 * a) - 0.15 * (u + v) / 2
        if u < -0.25 and v < -0.25 and d < 0.5:
            lum += 0.35                                        # le reflet sur la vitre
        return ton(R_LAIT, lum)
    rell(t, cx, cy, 4.8, 4.6, hublot)
    rell(t, 11.5, yd + 2, 1.6, 0.9, lambda u, v, d: ton(R_FER, 0.85) if d > 0.5 else ton(R_FER, 0.2))   # le cadran
    t.put(12 if marche else 11, yd + 2, ton(R_ROUGE, 0.7))
    ch_tuyaux(t)
    rvoyant(t, 3, yd + 2, marche)
    return t.fini()


def mixeur(marche=False):
    """Le mixeur : un socle-moteur de tôle, son bol de fer bombé, le jus dedans (en marche, il fait un
    tourbillon) ; l'arbre et l'hélice au-dessus ; un voyant."""
    t = Toile()
    ch_socle(t)
    yd, yf = rboite(t, 2, 13, BAS - 1, 5, 3, R_TOLE, s=41)
    for y in range(6, 16):                                     # le bol, bombé
        r = 5.6 - max(0, (y - 12)) * 0.6
        x0, x1 = round(7.5 - r), round(7.5 + r) - 1
        rcyl(t, x0, x1, y, y, R_FER, base=0.55, s=42)
    ph = 1.0 if marche else 0

    def dessus(u, v, d):
        if d > 0.7:
            return ton(R_FER, 0.92 - 0.3 * (u + v) / 2)
        a = math.atan2(v, u) + ph
        return ton(R_JUS, 0.55 + (0.3 * math.sin(3 * a + 4 * d) if marche else 0.12 * u) - 0.1 * v)
    rell(t, 7.5, 6, 5.6, 2.0, dessus)
    for y in range(0, 6):                                      # l'arbre
        t.put(7, y, ton(R_FER, 0.80))
        t.put(8, y, ton(R_FER, 0.40))
    pales = [(4, 1), (5, 1), (6, 2), (9, 2), (10, 1), (11, 1)] if marche else [(5, 2), (6, 2), (9, 2), (10, 2)]
    for x, y in pales:                                         # l'hélice
        t.put(x, y, ton(R_FER, 0.75 if x < 8 else 0.45))
    ch_tuyaux(t)
    rvoyant(t, 4, BAS - 4, marche)
    return t.fini()


def chaudron(marche=False):
    """Le chaudron : de fonte, ronde et luisante, sur son trépied ; la soupe dedans (en marche, elle
    bouillonne) ; la grande cuillère de bois ; en marche, le feu de bûches dessous."""
    t = Toile()
    for x in (2, 12):                                          # le trépied
        for y in range(16, BAS + 1):
            t.put(x, y, ton(R_FONTE, 0.55))
            t.put(x + 1, y, ton(R_FONTE, 0.25))
    if marche:                                                 # le feu de bûches
        for x in range(4, 12):
            t.put(x, BAS, ton(R_CHENE, 0.35 + 0.1 * (x % 2)))
        for x in range(5, 11):
            for y in range(BAS - 3, BAS):
                if bruit(x, y, 51) > -0.3 + 0.3 * (BAS - y):
                    t.put(x, y, ton(R_FEU, 0.95 - 0.2 * (BAS - y) + 0.1 * bruit(x, y, 52)))
    rell(t, 7.5, 12.5, 6.6, 6.2, lambda u, v, d: ton(R_FONTE, 0.62 - 0.40 * (u + v) / 2 - 0.25 * d
                                                       + (0.35 if -0.7 < u < -0.35 and -0.6 < v < -0.1 else 0)))
    ph = 1 if marche else 0

    def soupe(u, v, d):
        if d > 0.62:
            return ton(R_FONTE, 0.80 - 0.3 * (u + v) / 2)
        lum = 0.55 - 0.15 * v
        if marche and bruit(int(u * 6), int(v * 3), 53 + ph) > 0.4:
            lum += 0.35                                        # une bulle
        return ton(R_JUS, lum)
    rell(t, 7.5, 7.5, 6.2, 2.2, soupe)
    for k in range(7):                                         # la cuillère
        t.put(10 + k // 2, k, ton(R_CHENE, 0.85 - 0.05 * k))
        t.put(11 + k // 2, k, ton(R_CHENE, 0.45))
    ch_tuyaux(t)
    rvoyant(t, 3, 13, marche)
    return t.fini()


def tonneau(marche=False):
    """Le tonneau : debout, en douelles de chêne bombées et cerclées de fer, arrondi en bas, son fond
    de planches ;
    son barboteur de verre (des bulles qui montent quand il travaille) ; un voyant."""
    t = Toile()
    arrondi = {BAS - 2: 0.8, BAS - 1: 1.8, BAS: 3.2}           # le bas arrondi : les douelles se resserrent
    for y in range(7, BAS + 1):
        bombe = 1 - ((y - 15) / 9) ** 2                       # plus large au milieu
        r = 5.6 + 0.6 * bombe - arrondi.get(y, 0)
        x0, x1 = round(7.5 - r), round(7.5 + r) - 1
        for x in range(x0, x1 + 1):
            u = 2 * (x + .5 - x0) / (x1 + 1 - x0) - 1
            lum = 0.58 - 0.30 * u - 0.1 * u * u + 0.03 * bruit(x, y, 61)
            if (x - x0) % 3 == 2:
                lum -= 0.18                                    # le joint des douelles
            lum -= 0.10 * arrondi.get(y, 0)                    # le dessous, qui tourne vers l'ombre
            t.put(x, y, ton(R_CHENE, lum))
    for y in (9, 14, 20):                                      # les cercles de fer
        for x in range(2, 14):
            if t.get(x, y)[3]:
                u = 2 * (x + .5 - 2) / 12 - 1
                t.put(x, y, ton(R_FER, 0.70 - 0.35 * u))
    rell(t, 7.5, 7, 6.0, 2.2, lambda u, v, d: ton(R_CHENE, 0.88 - 0.2 * (u + v) / 2 - (0.12 if int((u + 1) * 3) % 2 else 0))
         if d < 0.75 else ton(R_CHENE, 0.55))
    for y in range(1, 7):                                      # le barboteur
        t.put(9, y, ton(R_VERRE, 0.70))
        t.put(10, y, ton(R_VERRE, 0.40))
    t.put(9, 0, ton(R_VERRE, 0.95))
    if marche:
        t.put(9, 2, ton(R_VERRE, 1.0))
        t.put(10, 4, ton(R_VERRE, 0.95))
    ch_tuyaux(t)
    rvoyant(t, 4, 12, marche)
    return t.fini()


def ensacheuse(marche=False):
    """L'ensacheuse : un socle de tôle vert d'eau, sa colonne, la tête qui descend capsuler le bocal
    de verre (en marche, elle est en bas), son levier rouge ; un voyant."""
    t = Toile()
    ch_socle(t)
    yd, yf = rboite(t, 1, 14, BAS - 1, 6, 4, R_TOLE, s=71)
    rcyl(t, 11, 13, 2, yd, R_TOLE, s=72)                       # la colonne
    d = 2 if marche else 0
    rboite(t, 3, 11, 7 + d, 3, 2, R_TOLE, s=73)                # la tête
    t.put(7, 8 + d, ton(R_FER, 0.3))
    for k in range(5):                                         # le levier rouge et sa boule
        t.put(13 - k, 2 + k // 2 - (0 if marche else 1), ton(R_ROUGE, 0.75 - 0.05 * k))
    t.put(8, 1 if not marche else 2, ton(R_ROUGE, 0.95))
    ch_bocal(t, 6, 10 + d, R_JUS)
    for x in (2, 13):
        rrivet(t, x, yf + 1)
    ch_tuyaux(t)
    rvoyant(t, 3, BAS - 3, marche)
    return t.fini()


RESERVOIR = len(DESSINS)                         # le réservoir, sa jauge du vide au plein (BLOCS_CARTE.frames.reservoir)
DESSINS += [reservoir(k / (CH_NIVEAUX - 1)) for k in range(CH_NIVEAUX)]
OUTILS_CHAINE = len(DESSINS)                     # les outils, à l'arrêt puis en marche (BLOCS_CARTE.frames)
DESSINS += [f(m) for f in (pressoir, centrifugeuse, mixeur, chaudron, tonneau, ensacheuse) for m in (False, True)]


# ---------- la terrasse : la table, la chaise et le banc de jardin (les invitations, js/engine/invitations.js) ----------
# Un bois clair, peint en vert sauge ; la nappe de la table, à carreaux rouges. Une chaise ou un banc
# qui touche la table (à gauche, à droite, au-dessus, au-dessous) est une place à table pour les invités.

SAUGE = [(40, 62, 46), (70, 104, 76), (104, 142, 104), (146, 182, 136), (190, 218, 172)]
NAPPE = [(150, 40, 40), (206, 66, 60), (244, 236, 222), (255, 250, 240)]


def table_jardin():
    """La table de jardin : un plateau carré sur quatre pieds, une nappe à carreaux rouges, une
    cruche et deux assiettes."""
    t = Toile()
    pieds(t, (2, 12), 15, BAS - 1, SAUGE)
    for x in range(4, 12):                       # la traverse, entre les pieds
        t.put(x, BAS - 3, SAUGE[1])

    def nappe(x, y):                             # le vichy : rouge sur rouge, rouge sur blanc, blanc
        a, b = (x // 2) % 2, (y // 2) % 2
        return NAPPE[1] if a and b else NAPPE[3] if not a and not b else (232, 150, 140)
    yd, yf = boite(t, 1, 14, 15, 3, 13, nappe, lambda x, y: NAPPE[0] if (x // 2) % 2 else NAPPE[1])
    for x in range(1, 15):                       # le pan de nappe qui tombe, plus sombre au bas
        t.put(x, 16, NAPPE[0] if x % 3 == 0 else NAPPE[1])
    # deux assiettes et une cruche
    for cx, cy in ((4, yd + 4), (11, yd + 6)):
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1), (0, 0)):
            t.put(cx + dx, cy + dy, (238, 238, 232) if (dx, dy) != (0, 0) else (210, 214, 210))
    t.rect(7, yd + 2, 8, yd + 5, (196, 120, 70))
    t.put(7, yd + 2, (230, 160, 100))
    t.put(9, yd + 3, (150, 86, 50))
    return t.fini()


def chaise_jardin():
    """La chaise de jardin : un siège à lattes, un dossier haut à barreaux, peints en vert sauge."""
    t = Toile()
    pieds(t, (3, 11), 16, BAS - 1, SAUGE)
    boite(t, 2, 13, 16, 2, 8, planches(SAUGE, 'h', pas=2), SAUGE)
    # le dossier, au fond du siège
    for y in range(3, 12):
        t.put(2, y, SAUGE[3])
        t.put(13, y, SAUGE[1])
    for x in range(2, 14):
        t.put(x, 3, SAUGE[4])
        t.put(x, 4, SAUGE[2])
    for x in (5, 8, 11):
        for y in range(5, 12):
            t.put(x, y, SAUGE[2])
    return t.fini()


def banc_jardin():
    """Le banc de jardin : une assise de trois lattes, un dossier de deux lattes, des pieds de fer."""
    t = Toile()
    pieds(t, (1, 13), 17, BAS - 1, FER)
    boite(t, 0, 15, 17, 2, 7, planches(BOIS, 'h', pas=2), BOIS)
    for y in (6, 7, 9, 10):                      # le dossier
        for x in range(0, 16):
            t.put(x, y, BOIS[3] if y in (6, 9) else BOIS[2])
    for y in range(5, 12):
        t.put(1, y, FER[2])
        t.put(14, y, FER[1])
    return t.fini()


TERRASSE = len(DESSINS)                          # la table, la chaise et le banc de jardin (BLOCS_CARTE.frames)
DESSINS += [table_jardin(), chaise_jardin(), banc_jardin()]


def chaise_jardin_dos():
    """La chaise de jardin de dos : le dossier à barreaux devant, l'assise derrière."""
    t = Toile()
    boite(t, 2, 13, 14, 2, 8, planches(SAUGE, 'h', pas=2), SAUGE)
    pieds(t, (3, 11), 15, BAS - 1, SAUGE)
    for x in range(2, 14):
        t.put(x, 3, SAUGE[4]); t.put(x, 4, SAUGE[2]); t.put(x, 17, SAUGE[2])
    for x in (2, 5, 8, 11, 13):
        for y in range(5, 17):
            t.put(x, y, SAUGE[3] if x < 13 else SAUGE[1])
    return t.fini()


def chaise_jardin_cote():
    """La chaise de jardin de profil, tournée à droite : le dossier à gauche, de chant ; l'assise."""
    t = Toile()
    pieds(t, (3, 11), 16, BAS - 1, SAUGE)
    yd, yf = boite(t, 2, 13, 16, 2, 12, planches(SAUGE, 'v', pas=2), SAUGE)
    for y in range(3, yf):
        t.put(2, y, SAUGE[4]); t.put(3, y, SAUGE[3]); t.put(4, y, SAUGE[1])
    for x in range(2, 5):
        t.put(x, 3, SAUGE[4])
    return t.fini()


def banc_jardin_dos():
    """Le banc de jardin de dos : les deux lattes du dossier devant, l'assise derrière, les pieds de fer."""
    t = Toile()
    boite(t, 0, 15, 15, 2, 7, planches(BOIS, 'h', pas=2), BOIS)
    pieds(t, (1, 13), 16, BAS - 1, FER)
    for y in (7, 8, 11, 12):
        for x in range(0, 16):
            t.put(x, y, BOIS[3] if y in (7, 11) else BOIS[2])
    for y in range(6, 16):
        t.put(1, y, FER[2]); t.put(14, y, FER[1])
    return t.fini()


def banc_jardin_cote():
    """Le banc de jardin de profil, tourné à droite : le dossier à gauche, de chant ; les lattes de
    l'assise ; le pied de fer qu'on voit."""
    t = Toile()
    yd, yf = boite(t, 2, 13, 17, 2, 12, planches(BOIS, 'v', pas=2), BOIS)
    for y in range(4, yf):
        t.put(2, y, BOIS[3]); t.put(3, y, BOIS[2])
    for y in range(17, BAS):
        t.put(3, y, FER[2]); t.put(12, y, FER[2])
    for x in range(3, 13):
        t.put(x, 20, FER[1])
    return t.fini()


TERRASSE_SENS = len(DESSINS)                     # la chaise et le banc, de dos puis de profil (BLOCS_CARTE.sens)
DESSINS += [chaise_jardin_dos(), chaise_jardin_cote(), banc_jardin_dos(), banc_jardin_cote()]


# ---------- les collections des biomes (le lot 4 : des plans à trouver, data/plans.json) ----------
# Forêt : le banc et la table en rondins ; côte : la chaise peinte et la jarre aux coquillages ; marais : la
# lanterne de papier et le bassin aux nénuphars ; montagne : le banc et la jardinière de pierre ; prairie :
# la pergola fleurie et le bac de lavande. Les sièges tournent (leurs vues de dos et de profil suivent).

ECORCE = [(46, 30, 18), (78, 52, 30), (110, 76, 44), (148, 106, 64), (186, 142, 92)]
COEUR = [(150, 112, 62), (196, 156, 96), (226, 196, 140)]          # le bois coupé, ses cernes
BLEU_PEINT = [(30, 62, 104), (52, 96, 150), (88, 136, 190), (140, 180, 222), (196, 222, 244)]
LAVANDE = [(86, 60, 140), (124, 92, 186), (168, 136, 222)]
EAU = [(26, 58, 92), (40, 92, 130), (70, 132, 170), (130, 186, 214)]


def rondin(t, x0, x1, y, epais=4):
    """Un rondin couché de x0 à x1 (son dessus à la rangée y) : l'écorce, son bout coupé à droite."""
    for x in range(x0, x1 + 1):
        for k in range(epais):
            t.put(x, y + k, ECORCE[3] if k == 0 else ECORCE[2] if k < epais - 1 else ECORCE[1])
        if x % 5 == 2:
            t.put(x, y + 1, ECORCE[1])
    t.rect(x1 - 1, y, x1, y + epais - 1, COEUR[1]); t.put(x1, y + 1, COEUR[0])


def banc_rondins(vue=0):
    """Le banc en rondins : un demi-tronc posé sur deux billots ; un dossier de rondin (de face, de dos,
    de profil : vue 0, 2, 1)."""
    t = Toile()
    if vue == 1:                                 # de profil : les rondins vus par le bout, à gauche le dossier
        for y in range(4, 18):
            t.put(2, y, ECORCE[3]); t.put(3, y, ECORCE[2]); t.put(4, y, ECORCE[1])
        boite(t, 2, 13, 17, 3, 12, lambda x, y: ECORCE[3] if (x + y) % 6 else ECORCE[2], ECORCE)
        t.rect(3, 18, 5, BAS, ECORCE[1]); t.rect(10, 18, 12, BAS, ECORCE[1])
        return t.fini()
    t.rect(2, 17, 5, BAS, ECORCE[2]); t.rect(10, 17, 13, BAS, ECORCE[2])          # les billots
    t.rect(2, 17, 5, 17, COEUR[1]); t.rect(10, 17, 13, 17, COEUR[1])
    if vue == 2:
        rondin(t, 0, 15, 11, 4); rondin(t, 0, 15, 5, 4)                           # l'assise, le dossier devant
    else:
        rondin(t, 0, 15, 5, 4)                                                    # le dossier, au fond
        rondin(t, 0, 15, 12, 5)
    return t.fini()


def table_rondins():
    """La table en rondins : un plateau de planches brutes sur une souche."""
    t = Toile()
    t.rect(5, 15, 10, BAS, ECORCE[2]); t.rect(5, 15, 5, BAS, ECORCE[3]); t.rect(10, 15, 10, BAS, ECORCE[1])
    for x in (4, 11):
        t.put(x, BAS, ECORCE[1])
    boite(t, 0, 15, 15, 3, 14, planches(COEUR + [COEUR[2], COEUR[2]], 'h', pas=3), ECORCE)
    t.put(4, 7, COEUR[0]); t.put(11, 10, COEUR[0])
    return t.fini()


def chaise_peinte(vue=0):
    """La chaise peinte en bleu, au dossier découpé d'un poisson (de face, de profil, de dos)."""
    t = Toile()
    pieds(t, (3, 11), 16, BAS - 1, BLEU_PEINT)
    if vue == 1:
        boite(t, 2, 13, 16, 2, 12, planches(BLEU_PEINT, 'v', pas=3), BLEU_PEINT)
        for y in range(2, 15):
            t.put(2, y, BLEU_PEINT[4]); t.put(3, y, BLEU_PEINT[3]); t.put(4, y, BLEU_PEINT[1])
        return t.fini()
    if vue == 2:
        boite(t, 2, 13, 14, 2, 8, planches(BLEU_PEINT, 'h', pas=2), BLEU_PEINT)
    for y in range(2, 13 if vue != 2 else 17):
        for x in range(2, 14):
            t.put(x, y, BLEU_PEINT[3] if x in (2, 13) or y == 2 else BLEU_PEINT[2])
    # le poisson découpé dans le dossier
    for x, y in ((5, 7), (6, 6), (6, 8), (7, 6), (7, 7), (7, 8), (8, 6), (8, 7), (8, 8), (9, 7), (10, 6), (10, 8)):
        t.put(x, y, (240, 236, 220) if vue != 2 else BLEU_PEINT[1])
    if vue != 2:
        boite(t, 2, 13, 16, 2, 4, planches(BLEU_PEINT, 'h', pas=2), BLEU_PEINT)
    return t.fini()


def jarre_coquillages():
    """La jarre de terre, ses coquillages et une étoile de mer posés au pied."""
    t = Toile()
    for y in range(5, BAS):
        for x in range(2, 14):
            dx = (x + .5 - 8) / (4.5 + 1.8 * (1 - abs((y - 13) / 9)))
            if abs(dx) > 1:
                continue
            t.put(x, y, (176, 104, 66) if dx < -.4 else (152, 86, 52) if dx < .4 else (118, 64, 40))
    t.rect(5, 4, 10, 5, (196, 128, 86)); t.rect(6, 4, 9, 4, (90, 50, 30))
    t.rect(4, 13, 11, 14, (226, 220, 196))                                          # une bande peinte
    for x in (5, 8, 11):
        t.put(x, 13, BLEU_PEINT[2])
    t.put(1, BAS - 1, (240, 200, 180)); t.put(2, BAS - 2, (240, 200, 180)); t.put(2, BAS - 1, (220, 160, 140))   # un coquillage
    for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 0), (-1, 1), (1, 1)):                          # l'étoile de mer
        t.put(13 + dx, BAS - 2 + dy, (232, 120, 70))
    return t.fini()


def lanterne_papier():
    """La lanterne de papier, accrochée à un piquet de bambou, son papier rouge et sa lueur."""
    t = Toile()
    t.rect(7, 4, 8, BAS, (150, 170, 80)); t.put(7, 10, (110, 130, 50)); t.put(7, 17, (110, 130, 50))
    t.rect(8, 2, 13, 2, (150, 170, 80))
    for y in range(4, 13):
        for x in range(9, 16):
            dx = (x + .5 - 12.5) / 3.5
            if abs(dx) > 1 - abs((y - 8) / 6) ** 2 * .4:
                continue
            t.put(x, y, (250, 210, 120) if abs(dx) < .3 and 6 <= y <= 10 else (220, 70, 56) if dx < .3 else (170, 44, 40))
    t.rect(11, 3, 13, 3, (60, 40, 30)); t.rect(11, 13, 13, 13, (60, 40, 30))
    return t.fini()


def bassin_nenuphars():
    """Le petit bassin cerclé de pierres : l'eau, deux nénuphars et leur fleur rose."""
    t = Toile()
    yd, yf = boite(t, 0, 15, BAS, 3, 16, PIERRE[1:], PIERRE[1:])
    for y in range(yd + 2, yf - 1):
        for x in range(2, 14):
            t.put(x, y, EAU[2] if (x + y) % 7 else EAU[3])
    for cx, cy in ((5, yd + 5), (10, yd + 8)):
        for dx in range(-2, 3):
            for dy in range(-1, 2):
                if abs(dx) + abs(dy) < 3:
                    t.put(cx + dx, cy + dy, VERT[2] if dy < 1 else VERT[1])
        t.put(cx + 1, cy - 1, EAU[2])
    t.put(10, yd + 7, (246, 170, 200)); t.put(11, yd + 7, (250, 210, 226)); t.put(10, yd + 6, (246, 170, 200))
    return t.fini()


def banc_pierre(vue=0):
    """Le banc de pierre : une dalle sur deux blocs taillés ; son dossier de pierre (de face, profil, dos)."""
    t = Toile()
    P = PIERRE[1:]
    if vue == 1:
        t.rect(2, 3, 4, 16, P[2]); t.rect(2, 3, 4, 3, P[4]); t.rect(4, 4, 4, 16, P[1])
        boite(t, 2, 13, 18, 3, 12, P, P)
        t.rect(3, 19, 5, BAS, P[1]); t.rect(10, 19, 12, BAS, P[1])
        return t.fini()
    t.rect(1, 18, 4, BAS, P[1]); t.rect(11, 18, 14, BAS, P[1])
    if vue == 2:
        boite(t, 0, 15, 15, 3, 6, P, P)
        t.rect(0, 5, 15, 13, P[2]); t.rect(0, 5, 15, 5, P[4]); t.rect(0, 13, 15, 13, P[1])
    else:
        t.rect(0, 4, 15, 9, P[2]); t.rect(0, 4, 15, 4, P[4])
        boite(t, 0, 15, 17, 3, 8, P, P)
    for x in (4, 9, 13):
        t.put(x, 7, P[1])
    return t.fini()


def jardiniere_pierre():
    """La jardinière de pierre taillée, ses herbes de montagne et une edelweiss."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS, 8, 11, PIERRE[1:], PIERRE[1:])
    for y in range(yd + 1, yf - 1):
        for x in range(3, 13):
            t.put(x, y, TERRE[2])
    for x in range(3, 13, 2):
        for y in range(yd - 3 + (x % 3), yd + 3):
            t.put(x, y, VERT[2] if y % 2 else VERT[3])
    for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
        t.put(8 + dx, yd - 2 + dy, (244, 244, 236))
    t.put(8, yd - 2, (236, 200, 60))
    return t.fini()


def pergola():
    """La pergola fleurie : deux poteaux, une poutre, une glycine qui retombe."""
    t = Toile()
    for x in (1, 13):
        t.rect(x, 4, x + 1, BAS, BOIS[2]); t.rect(x, 4, x, BAS, BOIS[3])
    t.rect(0, 2, 15, 4, BOIS[3]); t.rect(0, 2, 15, 2, BOIS[4]); t.rect(0, 4, 15, 4, BOIS[1])
    for x in range(0, 16):
        for y in range(5, 5 + (3 + (x * 7) % 5)):
            if (x + y) % 3:
                t.put(x, y, LAVANDE[2] if (x * y) % 4 else LAVANDE[1])
        t.put(x, 4 + (x % 2), VERT[2])
    return t.fini()


def bac_lavande():
    """Le bac de lavande : une caisse de planches, des touffes violettes (les abeilles y butinent)."""
    t = Toile()
    yd, yf = boite(t, 1, 14, BAS - 1, 7, 9, BOIS, planches(BOIS, 'h', pas=3, y0=2))
    for x in range(2, 14):
        for y in range(yd - 4 + (x % 3), yd + 3):
            t.put(x, y, LAVANDE[(x + y) % 3] if y < yd else VERT[1])
    return t.fini()


COLLECTION = len(DESSINS)                        # les collections des biomes (BLOCS_CARTE.frames, BLOCS_CARTE.sens)
DESSINS += [banc_rondins(), table_rondins(), chaise_peinte(), jarre_coquillages(), lanterne_papier(), bassin_nenuphars(),
            banc_pierre(), jardiniere_pierre(), pergola(), bac_lavande(),
            banc_rondins(2), banc_rondins(1), chaise_peinte(2), chaise_peinte(1), banc_pierre(2), banc_pierre(1)]
CUISINE_FEU = len(DESSINS)                       # la cuisinière qui cuit (BLOCS_CARTE.cuisine : 4 images)
DESSINS += [cuisiniere(k) for k in range(len(FOYER))]


# ---------- le mortier et son pilon (les colorants : data/recipes.json, station « mortier ») ----------

# les poudres de colorant : sombre, moyen, clair, reflet (comme les icônes des colorants, scripts/icones/colorants.py)
POUDRES = {
    'rouge': [(110, 18, 22), (186, 36, 36), (226, 72, 60), (250, 150, 130)],
    'orange': [(140, 58, 10), (220, 110, 24), (246, 154, 48), (255, 210, 140)],
    'jaune': [(150, 110, 10), (226, 186, 30), (250, 222, 70), (255, 246, 170)],
    'vert': [(22, 74, 26), (52, 132, 44), (98, 180, 66), (176, 224, 130)],
    'bleu': [(24, 52, 120), (52, 104, 196), (100, 160, 236), (180, 220, 255)],
    'violet': [(60, 26, 96), (112, 62, 164), (156, 110, 214), (214, 186, 244)],
}
POT_TERRE = [(110, 62, 34), (150, 92, 50), (196, 128, 74)]


def ovale(t, cx, cy, rx, ry, couleur_de):
    """Remplit l'ovale de centre (cx, cy) : couleur_de(dx, dy, d) (d : la distance au centre, au carré, de 0 à 1)."""
    for y in range(H):
        for x in range(W):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d = dx * dx + dy * dy
            if d <= 1:
                c = couleur_de(dx, dy, d)
                if c:
                    t.put(x, y, c)


def bol_mortier(t, cx, top, rx, ry, prof, poudre):
    """Un mortier de pierre vu de haut : sa tranche (prof px), son bord clair, le creux, la poudre au fond,
    et le pilon de bois penché vers la droite, la tête dans la poudre."""
    for k in range(prof, 0, -1):
        ovale(t, cx, top + k, rx, ry, lambda dx, dy, d: PIERRE[3] if dx < -0.3 else PIERRE[2] if dx < 0.4 else PIERRE[1])
    ovale(t, cx, top, rx, ry, lambda dx, dy, d: PIERRE[5] if dy < 0 and dx < 0.2 else PIERRE[4])
    ovale(t, cx, top + 0.3, rx * 0.7, ry * 0.62, lambda dx, dy, d: PIERRE[1] if dy < -0.2 else PIERRE[2])
    ovale(t, cx, top + 0.8, rx * 0.5, ry * 0.4, lambda dx, dy, d: poudre[2] if dx < -0.2 and dy < 0 else poudre[1])
    for k in range(7):
        x, y = int(cx + 1 + k * 0.7), int(top - k)
        t.put(x, y, BOIS[3] if k % 2 else BOIS[4])
        t.put(x + 1, y, BOIS[2])
    t.put(int(cx + 5.9), int(top - 7), BOIS[4])


def mortier():
    """Le mortier et son pilon : un petit établi (un dessus de planches, quatre pieds), le mortier de pierre et sa
    poudre violette, deux pots de terre pleins de colorant (rouge, bleu), un petit bouquet couché."""
    t = Toile()
    pieds(t, (2, 12), 18, 22)
    boite(t, 1, 14, 18, 3, 13, BOIS, lambda x, y: BOIS[0] if y == 18 else BOIS[3] if x == 1 else BOIS[2])
    bol_mortier(t, 6, 11, 4.4, 2.6, 3, POUDRES['violet'])
    for x0, c in ((11, POUDRES['rouge']), (13, POUDRES['bleu'])):
        t.rect(x0, 10, x0 + 1, 14, POT_TERRE[1])
        t.put(x0, 10, POT_TERRE[2])
        t.put(x0, 9, c[2])
        t.put(x0 + 1, 9, c[1])
        t.put(x0, 8, c[3])
    for x, y, c in ((2, 9, POUDRES['jaune'][2]), (3, 8, POUDRES['orange'][2]), (2, 10, VERT[2]), (3, 10, VERT[2])):
        t.put(x, y, c)
    return t.fini()


MORTIER = len(DESSINS)                           # le mortier (BLOCS_CARTE.frames.mortier)
DESSINS += [mortier()]
TONNELET = len(DESSINS)                          # le tonnelet d'affinage (BLOCS_CARTE.frames.tonnelet ; scripts/carte/tonnelet.py)
DESSINS += [_tonnelet()]
COMPOST = len(DESSINS)                           # le bac à compost, vide, peu rempli, plus qu'à moitié (BLOCS_CARTE.frames.compost + niveau)
DESSINS += [_compost(0), _compost(1), _compost(2)]


# ---------- les sols de la boutique de gemmes (ajoutés au bout : les images d'avant gardent leur place) ----------
# Le plancher de mélèze de l'ensemble « chalet » (BLOCS_CARTE.modelesSols.sol_meleze) : de larges lames couchées,
# quatre par case (4 rangées chacune), leurs bouts décalés d'une lame à l'autre ; chaque lame sa rampe et son ton,
# son chant du haut clair, le joint sombre dessous, le fil du bois, quelques nœuds, un clou à chaque bout.
MELEZES = [rampe([(70, 40, 26), (118, 72, 42), (158, 104, 60), (194, 138, 84), (224, 176, 118)], 120),
           rampe([(66, 38, 28), (112, 68, 44), (152, 100, 62), (188, 134, 86), (220, 172, 120)], 120),
           rampe([(76, 44, 24), (126, 78, 40), (168, 112, 56), (204, 148, 80), (232, 186, 114)], 120)]


def motif_meleze(x, v):
    lame = v // 4
    d = (x + (lame * 7) % 16) % 16                        # (le bout de chaque lame, décalé)
    R = MELEZES[int((hasard(lame, (x + (lame * 7) % 16) // 16, 21) * 3)) % 3]
    lum = 0.62 + 0.10 * (hasard(lame, 0, 22) - 0.5) - 0.10 * x / 16
    i = v % 4
    if i == 3:
        return ton(R, 0.12)                               # le joint
    if i == 0:
        lum += 0.16                                       # le chant éclairé
    if d == 0:
        return ton(R, 0.16)                               # le bout de la lame
    if d in (1, 15) and i == 1:
        return ton(FER_CLOU, 0.8 if d == 1 else 0.4)      # un clou
    lum += 0.06 * bruit(x, v, 23) - 0.06 * ((x * 3 + lame) % 5 == 0)
    if (x * 5 + lame * 3) % 23 == 0 and i == 1:
        lum -= 0.22                                       # un nœud
    return ton(R, lum)


FER_CLOU = rampe([(40, 40, 46), (110, 110, 118), (190, 190, 196)], 40)

# Le plancher blanchi de l'ensemble « cottage anglais » (BLOCS_CARTE.modelesSols.sol_blanchi) : des lames étroites
# (deux rangées chacune) passées à la chaux, le bois qui transparaît par endroits, chaque lame son ton.
BLANCHIS = [rampe([(120, 112, 104), (176, 168, 156), (214, 208, 196), (236, 232, 222), (250, 248, 240)], 120),
            rampe([(116, 110, 106), (170, 164, 156), (208, 204, 194), (232, 228, 220), (248, 246, 240)], 120),
            rampe([(124, 114, 100), (180, 168, 150), (218, 208, 190), (238, 230, 214), (252, 248, 236)], 120)]
BOIS_DESSOUS = rampe([(120, 86, 56), (170, 130, 90)], 20)


def motif_blanchi(x, v):
    lame = v // 2
    d = (x + (lame * 5) % 16) % 16
    R = BLANCHIS[int(hasard(lame, (x + (lame * 5) % 16) // 16, 24) * 3) % 3]
    if v % 2 == 1 and (x + lame) % 7 != 0:
        return ton(R, 0.30)                               # le joint
    if d == 0:
        return ton(R, 0.26)                               # le bout de la lame
    if bruit(x, v, 25) > 0.9 and hasard(lame, x // 4, 29) < 0.5:
        return ton(BOIS_DESSOUS, 0.4 + 0.3 * hasard(x, v, 26))   # le bois sous la chaux
    return ton(R, 0.70 - 0.10 * x / 16 + 0.06 * bruit(x // 2, v, 27) + 0.08 * (hasard(lame, 0, 28) - 0.5))


# Le plancher flotté de l'ensemble « bord de mer » (BLOCS_CARTE.modelesSols.sol_flotte) : de larges lames grises
# (4 rangées), argentées par le sel, chacune sa rampe, le fil du bois en traits plus clairs, le joint sombre.
FLOTTES_SOL = [rampe([(70, 72, 78), (112, 112, 112), (150, 146, 138), (184, 178, 166), (212, 206, 192)], 120),
               rampe([(66, 70, 80), (106, 108, 112), (144, 142, 138), (178, 174, 166), (208, 204, 194)], 120),
               rampe([(76, 74, 74), (118, 114, 106), (158, 150, 136), (192, 182, 164), (218, 210, 190)], 120)]


def motif_flotte(x, v):
    lame = v // 4
    d = (x + (lame * 9) % 16) % 16
    R = FLOTTES_SOL[int(hasard(lame, (x + (lame * 9) % 16) // 16, 31) * 3) % 3]
    i = v % 4
    if i == 3:
        return ton(R, 0.14)
    if d == 0:
        return ton(R, 0.2)
    lum = 0.60 + 0.12 * (i == 0) - 0.08 * x / 16 + 0.08 * (hasard(lame, 0, 32) - 0.5)
    if (x + lame * 5) % 7 == 0 and i == 1:
        lum += 0.14                                       # le fil du bois, blanchi
    return ton(R, lum + 0.05 * bruit(x, v, 33))


# Le parquet pastel de la chambre féerique (BLOCS_CARTE.modelesSols.sol_pastel) : des lames (4 rangées) peintes en
# menthe, rose et lilas, une couleur par lame, leur chant clair, le joint sombre, le bois qui transparaît à peine.
PASTELS = [rampe([(80, 140, 128), (130, 188, 172), (176, 222, 206), (214, 242, 232)], 120),
           rampe([(160, 96, 130), (214, 146, 178), (240, 190, 210), (252, 224, 234)], 120),
           rampe([(110, 92, 160), (156, 136, 204), (194, 178, 230), (226, 216, 246)], 120)]


def motif_pastel(x, v):
    lame = v // 4
    d = (x + (lame * 6) % 16) % 16
    R = PASTELS[(lame + (x + (lame * 6) % 16) // 16) % 3]
    i = v % 4
    if i == 3:
        return ton(R, 0.12)
    if d == 0:
        return ton(R, 0.2)
    lum = 0.58 + 0.16 * (i == 0) - 0.10 * x / 16 + 0.05 * bruit(x, v, 34)
    return ton(R, lum)


SOLS_BOUTIQUE = {'sol_meleze': (motif_meleze, ton(MELEZES[2], 0.9), ton(MELEZES[0], 0.12)),
                 'sol_blanchi': (motif_blanchi, ton(BLANCHIS[0], 0.95), ton(BLANCHIS[0], 0.25)),
                 'sol_flotte': (motif_flotte, ton(FLOTTES_SOL[2], 0.92), ton(FLOTTES_SOL[0], 0.16)),
                 'sol_pastel': (motif_pastel, ton(PASTELS[0], 0.95), ton(PASTELS[2], 0.15))}
SOLS_BOUTIQUE_DEBUT = len(DESSINS)                # 16 images par sol (BLOCS_CARTE.modelesSols)
DESSINS += [sol_modele(m, *SOLS_BOUTIQUE[k]) for k in SOLS_BOUTIQUE for m in range(16)]


def masque(g, x, y):
    """Comme js/carte/ferme/chantier.js (wallMask) : les murs voisins, et les portes à gauche
    et à droite."""
    def est(dx, dy, portes):
        yy, xx = y + dy, x + dx
        return 0 <= yy < len(g) and 0 <= xx < len(g[yy]) and (g[yy][xx] == 'M' or (portes and g[yy][xx] == 'P'))
    return (1 if est(0, -1, False) else 0) | (2 if est(1, 0, True) else 0) | (4 if est(0, 1, False) else 0) | (8 if est(-1, 0, True) else 0)


def apercu_piece(sheet):
    herbe = Image.open(os.path.join(ASSETS, 'herbe_chemin.png')).convert('RGBA').crop((0, T, T, 2 * T))
    cols, rows = len(PIECE[0]) + 2, len(PIECE) + 2
    fond = Image.new('RGBA', (cols * T, rows * T))
    for y in range(rows):
        for x in range(cols):
            fond.paste(herbe, (x * T, y * T))
    pose = []
    sol = [[x > 0 and y > 0 and x < 6 and y < 4 for x in range(len(PIECE[0]))] for y in range(len(PIECE))]
    for y in range(len(PIECE)):
        for x in range(len(PIECE[0])):
            if sol[y][x]:
                m = sum(b for b, (dx, dy) in ((1, (0, -1)), (2, (1, 0)), (4, (0, 1)), (8, (-1, 0))) if sol[y + dy][x + dx])
                fond.alpha_composite(sheet.crop(((SOLS + m) * W, 0, (SOLS + m + 1) * W, H)), ((x + 1) * T, (y + 2) * T - H))
    for y, rang in enumerate(PIECE):
        for x, ch in enumerate(rang):
            if ch == 'M':
                k = MURS + masque(PIECE, x, y)
            elif ch == 'P':
                m = masque(PIECE, x, y)
                vert = any(0 <= y + d < len(PIECE) and PIECE[y + d][x] == 'M' for d in (-1, 1)) and not m & 10
                k = PORTE_VERTICALE if vert else 1
            elif ch == 'd':                    # une paillasse et sa couverture
                pose.append((y, x, SORTES['p']))
                k = SORTES['d']
            elif ch == 'B':                    # une barrière, raccordée aux voisines
                k = BARRIERES + sum(b for b, (dx, dy) in ((1, (0, -1)), (2, (1, 0)), (4, (0, 1)), (8, (-1, 0)))
                                    if 0 <= y + dy < len(PIECE) and 0 <= x + dx < len(rang) and PIECE[y + dy][x + dx] == 'B')
            elif ch in SORTES:
                k = SORTES[ch]
            else:
                continue
            pose.append((y, x, k))
    for y, x, k in sorted(pose, key=lambda p: (p[0], p[1])):
        im = sheet.crop((k * W, 0, (k + 1) * W, H))
        fond.alpha_composite(im, ((x + 1) * T, (y + 2) * T - H))
    planche = Image.new('RGBA', sheet.size, (106, 150, 84, 255))
    planche.alpha_composite(sheet)
    planche = planche.resize((planche.width * 3, planche.height * 3), Image.NEAREST)
    big = fond.resize((fond.width * 5, fond.height * 5), Image.NEAREST)
    out = Image.new('RGBA', (max(planche.width, big.width), planche.height + 12 + big.height), (40, 40, 40, 255))
    out.paste(planche, (0, 0))
    out.paste(big, (0, planche.height + 12))
    out.save(os.path.join(ROOT, 'apercu_blocs.png'))


def main():
    sheet = rangee(DESSINS, W, H)
    sheet.save(os.path.join(ASSETS, 'blocs.png'))
    print(f'assets/blocs.png : {len(DESSINS)} images de {W} × {H}')
    hauts, h = murs_hauts()
    fen = fenetres_hautes()
    grille(hauts + fen + REVERBERE, W, h, COLONNES_HAUTS).save(os.path.join(ASSETS, 'murs_hauts.png'))
    grille(barrieres(), W, H, 16).save(os.path.join(ASSETS, 'clotures.png'))
    icones_barrieres()
    grille(portails(), PORTAIL_L, PORTAIL_H, 4).save(os.path.join(ASSETS, 'portails.png'))
    print(f'assets/clotures.png : {len(BARRIERE_COULEURS)} couleurs × {len(BARRIERE_VARIANTES)} détails × 16 barrières raccordées')
    print(f'assets/murs_hauts.png : {len(hauts)} murs puis {len(fen)} fenêtres (à partir de {len(hauts)}), '
          f'puis le réverbère (à partir de {len(hauts) + len(fen)}), images de {W} × {h}')
    if '--apercu' in sys.argv:
        apercu_piece(sheet)


if __name__ == '__main__':
    main()
