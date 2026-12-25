#!/usr/bin/env python3
"""Les planches à faire dessiner par Gemini (nano banana), chacune avec sa consigne (consigne_*.md, à côté) :

  cocotier/    le gabarit du cocotier, de sa noix tombée au sol et des icônes (noix de coco, lait de coco, gâteau
               coco), et la planche de référence du style (des cultures de la carte, des plats de l'inventaire) ;
  poissons/    les poissons du jeu (leurs icônes de 32 × 32) et des cases vides, chacune au nom d'une espèce à
               dessiner (l'étang, la mer, le fond) ;
  chene/       le gabarit du grand chêne (le chêne clair) et ses références à la même échelle ;
  a_refaire/   les dessins de la carte qui ne viennent pas d'une planche générée (dessinés par les scripts de
               scripts/carte et scripts/batiments), par thème, chacun dans sa case avec son nom.

    python3 scripts/planches_gemini/planches.py

(Le mobilier du dehors, les arbres, les herbes : planches_dehors.py.)

Rien ici n'entre dans le jeu : quand les dessins reviennent, ils sont découpés par le script de leur sorte (comme
scripts/batiments/decor_salon.py pour une planche de meubles)."""
import glob
import os

from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
ASSETS = os.path.join(RACINE, 'assets')
FOND = (255, 255, 255, 255)
TRAIT = (150, 150, 150, 255)
ENCRE = (40, 40, 40, 255)
MAGENTA = (255, 0, 255, 255)   # (le fond des nouvelles planches : aucun dessin n'a cette couleur, le détourage est exact)


def police(t):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, t)
    return ImageFont.load_default()


def pointilles(d, x0, y0, x1, y1, c=TRAIT, pas=6):
    for x in range(x0, x1, pas * 2):
        d.line((x, y0, min(x + pas, x1), y0), fill=c)
        d.line((x, y1, min(x + pas, x1), y1), fill=c)
    for y in range(y0, y1, pas * 2):
        d.line((x0, y, x0, min(y + pas, y1)), fill=c)
        d.line((x1, y, x1, min(y + pas, y1)), fill=c)


def coller(im, src, x, y, w, h, k=None):
    """`src` agrandi d'un facteur entier `k` (pixels nets ; par défaut, le plus grand qui tient), centré en bas de la
    boîte (x, y, w, h). Sur une même planche, le même `k` pour tous : un petit objet n'est pas grossi plus qu'un grand
    (il ne paraît pas plus détaillé qu'en jeu)."""
    k = k or max(1, min(w // src.width, h // src.height))
    g = src.resize((src.width * k, src.height * k), Image.NEAREST)
    im.alpha_composite(g, (x + (w - g.width) // 2, y + h - g.height))
    return k


def ecrire(d, x, y, w, texte, t=15, c=ENCRE):
    f = police(t)
    for k, ligne in enumerate(texte.split('\n')):
        lg = d.textlength(ligne, font=f)
        d.text((x + (w - lg) / 2, y + k * (t + 3)), ligne, font=f, fill=c)


def grille(cases, colonnes, cw, ch, titre=None, fond=FOND):
    lignes = (len(cases) + colonnes - 1) // colonnes
    haut = (16 + 24 * len(titre.split('\n'))) if titre else 0
    im = Image.new('RGBA', (colonnes * cw + 1, lignes * ch + 1 + haut), fond)
    d = ImageDraw.Draw(im)
    if titre:
        ecrire(d, 0, 10, im.width, titre, 20)
    for i, case in enumerate(cases):
        x, y = (i % colonnes) * cw, haut + (i // colonnes) * ch
        d.rectangle((x, y, x + cw, y + ch), outline=TRAIT)
        case(im, d, x, y, cw, ch)
    return im


# ---------- le cocotier ----------
T = 4   # (le gabarit : 4 px d'image pour 1 px du jeu ; une case de la carte = 16 px du jeu)


def gabarit_cocotier():
    cases = [
        ('Cocotier adulte\n3 × 5 cases (48 × 80 px)', 3, 5),
        ('Jeune cocotier\n2 × 3 cases (32 × 48 px)', 2, 3),
        ('Noix de coco tombée\nau sol, 1 case (16 px)', 1, 1),
        ('Icône : noix de coco\n32 × 32', 2, 2),
        ('Icône : lait de coco\n32 × 32', 2, 2),
        ('Icône : gâteau coco\n32 × 32', 2, 2),
    ]
    cw, ch = 3 * 16 * T + 40, 5 * 16 * T + 90
    def case(nom, l, h):
        def f(im, d, x, y, w, hh):
            bw, bh = l * 16 * T, h * 16 * T
            bx, by = x + (w - bw) // 2, y + 20 + (5 * 16 * T - bh)
            for k in range(1, l):   # (les cases de la carte, en léger)
                d.line((bx + k * 16 * T, by, bx + k * 16 * T, by + bh), fill=(225, 225, 225, 255))
            for k in range(1, h):
                d.line((bx, by + k * 16 * T, bx + bw, by + k * 16 * T), fill=(225, 225, 225, 255))
            pointilles(d, bx, by, bx + bw, by + bh)
            ecrire(d, x, y + hh - 55, w, nom)
        return f
    return grille([case(*c) for c in cases], 3, cw, ch, 'Cocotier et noix de coco — à remplir')


# (la planche du style : des cultures de la carte, à leur dernier stade, et des plats de l'inventaire)
FIN = 4   # (assets/crops_hd.png est dessinée 4 fois plus fin que la case du jeu : à l'échelle T, elle reste telle quelle)
CULTURES = [(0, 'Carottes'), (2, 'Tomates'), (4, 'Aubergines'), (5, 'Poivrons'), (9, 'Fraises'), (10, 'Blé'),
            (11, 'Tournesol'), (14, 'Cacao')]
PLATS = ['burger', 'pizza', 'tarte_pommes', 'ratatouille', 'quiche_epinards', 'soupe_legumes', 'poulet_roti_ail',
         'croissant', 'gratin_patates', 'salade_tomates', 'confiture_fraises', 'raclette']


def derniere_case(planche, ligne, cw, ch):
    """La case la plus avancée (la dernière qui n'est pas vide) d'une ligne de la planche des cultures."""
    for k in range(planche.width // cw - 1, -1, -1):
        case = planche.crop((k * cw, ligne * ch, (k + 1) * cw, (ligne + 1) * ch))
        if case.getbbox():
            return case.crop(case.getbbox())
    return None


def references_cocotier():
    planche = Image.open(os.path.join(ASSETS, 'crops_hd.png')).convert('RGBA')
    cw, ch = planche.width // 5, planche.height // 20
    cases = []
    for ligne, nom in CULTURES:
        src = derniere_case(planche, ligne, cw, ch)
        def c(im, d, x, y, w, h, src=src, nom=nom):
            coller(im, src, x + 10, y + 10, w - 20, h - 50, k=T // FIN)
            ecrire(d, x, y + h - 32, w, nom)
        cases.append(c)
    haut = grille(cases, 4, 240, 240, f'Le style du jeu, à la même échelle que le gabarit ({T} px d\'image pour 1 px du jeu) —\ndes cultures sur la carte (vue de haut à 45°)')
    cases = []
    for p in PLATS:
        src = Image.open(os.path.join(ASSETS, 'icones', f'hd_{p}.png')).convert('RGBA')
        def c(im, d, x, y, w, h, src=src, p=p):
            coller(im, src, x + 20, y + 15, w - 40, h - 55, k=T)
            ecrire(d, x, y + h - 32, w, p.replace('_', ' '))
        cases.append(c)
    bas = grille(cases, 6, 170, 190, 'Des plats de l\'inventaire (icônes 32 × 32)')
    im = Image.new('RGBA', (max(haut.width, bas.width), haut.height + bas.height + 20), FOND)
    im.alpha_composite(haut, ((im.width - haut.width) // 2, 0))
    im.alpha_composite(bas, ((im.width - bas.width) // 2, haut.height + 20))
    return im


# ---------- les poissons ----------
POISSONS = ['goujon', 'truite', 'anchois', 'sardine', 'brochet', 'dorade', 'omble', 'bar', 'saumon']
NOMS = {'goujon': 'Goujon', 'truite': 'Truite', 'anchois': 'Anchois', 'sardine': 'Sardine', 'brochet': 'Brochet',
        'dorade': 'Dorade', 'omble': 'Omble chevalier', 'bar': 'Bar', 'saumon': 'Saumon'}
NOUVEAUX = [('Carpe', 'étang'), ('Tanche', 'étang'), ('Perche', 'étang'), ('Gardon', 'étang'), ('Anguille', 'étang'),
            ('Maquereau', 'mer'), ('Rouget', 'mer'), ('Sole', 'mer'), ('Merlan', 'mer'), ('Thon', 'mer'),
            ('Lotte', 'fond de la mer'), ('Congre', 'fond de la mer')]


def planche_poissons():
    cases = []
    for p in POISSONS:
        src = Image.open(os.path.join(ASSETS, 'icones', f'hd_{p}.png')).convert('RGBA')
        def c(im, d, x, y, w, h, src=src, p=p):
            coller(im, src, x + 20, y + 15, w - 40, h - 70, k=T)
            ecrire(d, x, y + h - 45, w, f'{NOMS[p]}\n(existe)', 14)
        cases.append(c)
    for nom, eau in NOUVEAUX:
        def c(im, d, x, y, w, h, nom=nom, eau=eau):
            pointilles(d, x + (w - 32 * T) // 2, y + h - 70 - 32 * T, x + (w + 32 * T) // 2, y + h - 70)
            ecrire(d, x, y + h - 45, w, f'{nom}\n({eau})', 14)
        cases.append(c)
    return grille(cases, 7, 220, 240, f'Les poissons — icônes 32 × 32 (×{T}, la même échelle pour tous) ; remplir les cases vides')


# ---------- les dessins à refaire ----------
THEMES = [
    ('Cuisine', ('cuisine', 'frigo', 'refrigerateur', 'evier', 'plan', 'four', 'poubelle')),
    ('Chambres', ('lit', 'chevet', 'paillasse', 'chalet_', 'cottage_', 'fee_', 'mer_', 'armoire', 'commode',
                  'coffre_jouets')),
    ('Salon', ('canape', 'table', 'chaise', 'buffet', 'bibliotheque', 'piano', 'cheminee', 'lampadaire', 'fenetre',
               'plante')),
    ('Commerces', ('enseigne', 'comptoir', 'enclume', 'scie', 'rouet', 'etabli', 'grainetier', 'cave', 'quai')),
    ('Fêtes', ('sapin', 'couronne', 'bonhomme', 'citrouille', 'tas_citrouilles', 'oeuf', 'panier_oeufs')),
    ('Dehors', ('',)),
]
# (les meubles et objets dessinés par un script, sans planche générée : la sortie des scripts de scripts/carte et
# scripts/batiments qui ne lisent pas scripts/carte/planches ; leurs vues de dos, de profil et leurs images
# animées suivront le dessin de face)
A_REFAIRE = '''armoire_chene armoire_glace armoire_peinte bibliotheque bibliotheque_vitree boite_aux_lettres boite_jeux
boite_lettres_bois boite_lettres_email boite_lettres_fer bonhomme_neige buffet canape cave_affinage chaise
chalet_chevet chalet_lit chalet_tableau chalet_tapis cheminee_briques cheminee_marbre cheminee_pierre chevet
citrouille_halloween coffre_construction coffre_jouets commode comptoir cottage_chevet cottage_lit cottage_tableau
cottage_tapis couronne_noel cuisine cuisine_porte cuisine_sauge cuisine_tiroirs enclume_foyer enseigne_bois
enseigne_boulangerie enseigne_email enseigne_epicerie enseigne_fer enseigne_forge enseigne_fromagerie
enseigne_mercerie enseigne_scierie etabli_epicerie evier fee_chevet fee_lit fee_tableau fee_tapis fenetre
fontaine_angelot fontaine_grenouille fontaine_marbre fontaine_pierre fontaine_village four four_boulanger
four_commun frigo gestionnaire_coffres grainetier kiosque lampadaire lavoir lit_adulte lit_double lit_enfant lunette
machine_bulles mangeoire_grain_pleine mangeoire_grain_vide mer_chevet mer_lit mer_tableau mer_tapis oeuf_geant
ornement_cerisier_japon ornement_erable_rouge ornement_magnolia ornement_saule_pleureur paillasse panier_oeufs
panneau_village piano_droit plan plante plante_aloe plante_bonsai plante_cactus plante_citronnier plante_ficus
plante_fougere plante_monstera plante_orchidee plante_palmier plante_sansevieria poubelle pupitre_chef
quai_chargement refrigerateur rouet_metier sapin_noel scie_long station_arrosage table table_basse tableau_ardoise
tableau_liege tas_citrouilles'''.split()
# (les objets seuls, hors meubles : l'image, sa boîte dans le fichier, son nom)
SEULS = [('puits.png', (0, 0, 50, 50), 'puits'), ('tente.png', None, 'tente'),
         ('tronc_creux.png', None, 'tronc_creux'), ('asperseur.png', (0, 0, 32, 28), 'asperseur'),
         ('poule.png', (0, 0, 16, 16), 'poule')]
PAR_PAGE = 24
COLONNES = 6
K_REFAIRE = 3   # (3 px d'image pour 1 px du jeu, pour tous les dessins)


def theme_de(nom):
    for t, prefixes in THEMES:
        if any(nom.startswith(p) for p in prefixes):
            return t
    return 'Dehors'


def pages_a_refaire():
    """Les pages des dessins à refaire : [(fichier, titre, [(nom, image)], largeur et hauteur d'une case)] ; la mise en
    page que lit aussi le retour (retour_a_refaire.py)."""
    par = {t: [] for t, _ in THEMES}
    for n in A_REFAIRE:
        src = Image.open(os.path.join(ASSETS, f'meuble_{n}.png')).convert('RGBA')
        par[theme_de(n)].append((n, src))
    for f, boite, n in SEULS:
        src = Image.open(os.path.join(ASSETS, f)).convert('RGBA')
        par['Dehors'].append((n, src.crop(boite) if boite else src))
    pages = []
    for t, _ in THEMES:
        objets = par[t]
        for k in range(0, len(objets), PAR_PAGE):
            lot = objets[k:k + PAR_PAGE]
            # (une seule échelle pour toute la page : les tailles relatives du jeu restent)
            cw = max(200, max(src.width for _, src in lot) * K_REFAIRE + 30)
            ch = max(src.height for _, src in lot) * K_REFAIRE + 70
            suite = f' ({k // PAR_PAGE + 1})' if len(objets) > PAR_PAGE else ''
            fichier = t.lower().replace('ê', 'e') + (f'_{k // PAR_PAGE + 1}' if suite else '')
            pages.append((fichier, f'À refaire — {t}{suite} (×{K_REFAIRE}, la même échelle pour tous)', lot, cw, ch))
    return pages


def planches_a_refaire():
    out = []
    for fichier, titre, lot, cw, ch in pages_a_refaire():
        cases = []
        for n, src in lot:
            def c(im, d, x, y, w, h, n=n, src=src):
                coller(im, src, x + 15, y + 12, w - 30, h - 62, k=K_REFAIRE)
                ecrire(d, x, y + h - 42, w, f'{n}\n{src.width} × {src.height} px', 13)
            cases.append(c)
        out.append((fichier, grille(cases, COLONNES, cw, ch, titre)))
    return out


# ---------- le grand chêne ----------
def planche_chene():
    """Le gabarit du grand chêne (96 × 102 px du jeu, à l'échelle T) et ses références, à la même échelle : l'ancien
    dessin, celui du script (scripts/carte/chene.py), un feuillu de la forêt."""
    import sys
    sys.path.insert(0, os.path.join(RACINE, 'scripts', 'carte'))
    import planches_nature as P
    nouveau = Image.open(os.path.join(ASSETS, 'chene_hd.png')).convert('RGBA')       # (définition double)
    feuillus = [im for (_, _, im, _, _, _) in P.veg('feuillu')][:2]
    cw, ch = 96 * T + 120, 102 * T + 90

    def gabarit(im, d, x, y, w, h):
        bw, bh = 96 * T, 102 * T
        bx, by = x + (w - bw) // 2, y + 20
        for k in range(1, 6):
            d.line((bx + k * 16 * T, by, bx + k * 16 * T, by + bh), fill=(232, 232, 232, 255))
        for k in range(1, 7):
            d.line((bx, by + bh - k * 16 * T, bx + bw, by + bh - k * 16 * T), fill=(232, 232, 232, 255))
        pointilles(d, bx, by, bx + bw, by + bh)
        d.line((bx + bw // 2 - 30, by + bh - 3 * T, bx + bw // 2 + 30, by + bh - 3 * T), fill=(220, 120, 120, 255))
        ecrire(d, x, y + h - 60, w, 'À DESSINER : le grand chêne, 96 × 102 px du jeu\n(6 cases de large) ; le pied sur le trait rouge')

    def ref(src, k, nom):
        def f(im, d, x, y, w, h):
            coller(im, src, x + 30, y + 20, w - 60, 102 * T, k=k)
            ecrire(d, x, y + h - 60, w, nom)
        return f
    cases = [gabarit, ref(nouveau, T // 2, 'Le dessin actuel (script)\nmême taille')]
    for f in feuillus:
        cases.append(ref(f, T, 'Un feuillu de la forêt\n(le style de la carte, même échelle)'))
    return grille(cases, 2, cw, ch, f'Le grand chêne — à remplir (×{T} : 4 px d\'image pour 1 px du jeu)')


def main():
    for dossier in ('cocotier', 'poissons', 'a_refaire', 'chene'):
        os.makedirs(os.path.join(ICI, dossier), exist_ok=True)
    gabarit_cocotier().save(os.path.join(ICI, 'cocotier', 'gabarit.png'))
    references_cocotier().save(os.path.join(ICI, 'cocotier', 'references.png'))
    planche_poissons().save(os.path.join(ICI, 'poissons', 'gabarit.png'))
    planche_chene().save(os.path.join(ICI, 'chene', 'gabarit.png'))
    for f in glob.glob(os.path.join(ICI, 'a_refaire', '*.png')):
        os.remove(f)
    pages = planches_a_refaire()
    for nom, im in pages:
        im.save(os.path.join(ICI, 'a_refaire', f'{nom}.png'))
    print(f'cocotier, poissons, {len(pages)} pages à refaire ({len(A_REFAIRE) + len(SEULS)} dessins)')


if __name__ == '__main__':
    main()
