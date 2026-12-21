#!/usr/bin/env python3
# Les pièces de tenue dessinées sur la planche des tenues (docs/personnage-couches.md, § 16 « Les pièces de tenue »).
#
# La planche (planche_tenues.py) se remplit hors du jeu (à la main ou avec un générateur d'images), puis se ramène à
# 1 pixel par pixel du jeu : scripts/personnage/tenues/tenues_lot<N>.png, de la taille de la planche (300 × 300), les
# pixels dessinés opaques, le reste transparent. Ce script lit chaque pièce (une case par vue : de face, de dos, de
# profil ; le modèle à plat y est en x 2, y 7) et l'ajoute à assets/personnages/couches.json, que le jeu assemble
# (js/carte/planches.js) :
#   - chaque pièce devient un ou deux éléments (« haut:tshirt », « derriere:balai »…), ses pixels en lettres à elle
#     (« tshirt.0 », « tshirt.1 »…), des couleurs fixes (couleursFixes : ses couleurs dessinées, les mêmes pour tous) ;
#   - « pieces » dit, pour chacune, sa sorte, ses éléments et ce que la pose doit en savoir :
#       haut          sous le bas (la salopette recouvre la chemise) ;
#       dessus        par-dessus le bas (une robe, une cuirasse, un tablier) ;
#       bas           la taille (ce qui est au-dessus des jambes) ; les jambes gardent leur forme en marchant
#                     (couches.json « jambes ») : la pièce donne leurs couleurs (« palette » : s, r, u, v, A, Z) ; un
#                     short (« court ») laisse le bas des jambes nu (les rangées lues, ou celles données ici) ;
#       chaussures    la couleur des pieds (w, x, y) ; une botte (« bottes ») monte sur le bas des jambes ;
#       couvre_chef   sur la tête ; « masqueTete » : le haut des cheveux ne dépasse pas (comme sous une casquette) ;
#                     « sansCheveux » : aucun cheveu ne dépasse (un heaume) ;
#       accessoire    par-dessus tout (une écharpe, un sifflet, un bouclier) ; « gestes » : faux, caché quand les bras
#                     sont redessinés pour un geste (un bouclier tenu au bras) ;
#       mains         aux mains (des moufles, des gants, une montre) : effacé quand les bras sont redessinés, la main
#                     redessinée prend sa couleur (« palette » : Mk) ;
#       derriere      dans le dos (un balai) : derrière le corps de face et de profil, dessus de dos.
#   - « zonesPieces » : les bords des bras d'une pièce plus large que le modèle (une manche bouffante), effacés avec
#     les zones des bras quand les bras sont redessinés.
# Les pixels sous la taille (rangée 18 du modèle et au-delà) d'un haut, d'une robe, d'un accessoire se posent sur les
# jambes, sauf assis (les jambes y sont pliées) ; ceux d'un bas et des chaussures ne servent qu'à leurs couleurs.
#
# Usage : python3 scripts/personnage/tenues.py      ajoute les pièces à assets/personnages/couches.json
#         (couches.py --exporter les ajoute aussi : elles ne se perdent pas à un nouvel export)
import json
import os
import sys
from collections import Counter

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import planche_tenues as PT  # noqa: E402

RACINE = os.path.normpath(os.path.join(ICI, '..', '..'))
COUCHES = os.path.join(RACINE, 'assets', 'personnages', 'couches.json')
TORSE = 18                      # la première rangée des jambes dans le modèle (chibi.TORSE)

# Les pièces de chaque planche : {fichier: {(rangée, colonne): (id, sorte, options)}} ; les colonnes sont celles de
# planche_tenues.PIECES (0 haut, 1 bas, 2 chaussures, 3 couvre-chef, 4 accessoire). Les noms : data/general.json
# (FAMILLE.PROFIL.APPARENCE.PIECES).
LOTS = {
    'tenues_lot1.png': {
        (1, 0): ('tshirt', 'haut', {}), (1, 1): ('jean', 'bas', {}), (1, 2): ('baskets', 'chaussures', {}),
        (1, 3): ('casquette_sport', 'couvre_chef', {'masqueTete': True}), (1, 4): ('montre', 'mains', {'couleurMain': False}),
        (2, 0): ('chemise_bucheron', 'haut', {}), (2, 1): ('pantalon_toile', 'bas', {}), (2, 2): ('bottines', 'chaussures', {}),
        (2, 3): ('bonnet_laine', 'couvre_chef', {'masqueTete': True}), (2, 4): ('echarpe', 'accessoire', {}),
        (3, 0): ('maillot_raye', 'haut', {}), (3, 1): ('short', 'bas', {'court': 2}), (3, 2): ('chaussures_sport', 'chaussures', {}),
        (3, 3): ('bandeau_sport', 'couvre_chef', {}), (3, 4): ('sifflet', 'accessoire', {}),
        (4, 0): ('polaire', 'haut', {}), (4, 1): ('pantalon_beige', 'bas', {}), (4, 2): ('chaussures_marche', 'chaussures', {}),
        (4, 3): ('cache_oreilles', 'couvre_chef', {}), (4, 4): ('moufles', 'mains', {}),
        (5, 0): ('robe_sorciere', 'dessus', {}), (5, 1): ('pantalon_noir', 'bas', {}), (5, 2): ('souliers_pointus', 'chaussures', {}),
        (5, 3): ('chapeau_sorciere', 'couvre_chef', {'masqueTete': True}), (5, 4): ('balai', 'derriere', {}),
        (6, 0): ('cuirasse', 'dessus', {}), (6, 1): ('jambieres', 'bas', {}), (6, 2): ('solerets', 'chaussures', {}),
        (6, 3): ('heaume', 'couvre_chef', {'masqueTete': True, 'sansCheveux': True}), (6, 4): ('bouclier', 'accessoire', {'gestes': False}),
        (7, 0): ('tablier', 'dessus', {}), (7, 1): ('pantalon_travail', 'bas', {}), (7, 2): ('bottes_caoutchouc', 'chaussures', {}),
        (7, 3): ('capeline', 'couvre_chef', {'masqueTete': True}), (7, 4): ('gants', 'mains', {}),
    },
}
VUES = [v for v, _ in PT.VUES]                  # bas (de face), haut (de dos), cote (de profil)
PROCHES = 10                                    # deux couleurs d'une pièce plus proches que ça (par canal) : la même


def lire(chemin, r, p):
    """Les pixels opaques d'une pièce : {vue: {(x, y): (r, g, b)}}, dans les coordonnées du modèle (x 2, y 7 de la
    case : ce qui dépasse du modèle a des x ou des y hors de 0..11 et 0..24)."""
    im = Image.open(chemin).convert('RGBA')
    px = im.load()
    out = {}
    for k, v in enumerate(VUES):
        ox, oy = PT.origine(r, p, k)
        out[v] = {(X - ox - PT.MX, Y - oy - PT.MY): px[X, Y][:3]
                  for Y in range(oy, oy + PT.CASE_H) for X in range(ox, ox + PT.CASE_W) if px[X, Y][3] == 255}
    return out


def couleurs(vues):
    """Les couleurs d'une pièce, les très proches réunies (une même couleur lue un peu autrement d'une vue à l'autre) :
    {couleur lue: couleur retenue}, la plus fréquente de chaque groupe."""
    n = Counter(c for g in vues.values() for c in g.values())
    retenues, vers = [], {}
    for c, _ in n.most_common():
        proche = next((q for q in retenues if max(abs(a - b) for a, b in zip(c, q)) <= PROCHES), None)
        if proche is None:
            retenues.append(c)
            proche = c
        vers[c] = proche
    return vers


def commune(g, pts):
    n = Counter(g[p] for p in pts if p in g)
    return n.most_common(1)[0][0] if n else None


def mul(c, k):
    return tuple(max(0, min(255, round(v * k))) for v in c)


def hexa(c):
    return '#%02x%02x%02x' % c


def jambes_du_bas(vues):
    """Les couleurs des jambes d'un bas (les lettres des jambes communes, aux places de modeles.CORPS) et combien de
    rangées du bas des jambes il laisse nues (un short)."""
    face, dos = vues['bas'], vues['haut']
    rangs = range(TORSE, TORSE + 4)
    s = commune(face, [(x, y) for x in (3, 4) for y in rangs])
    r = commune(face, [(x, y) for x in (7, 8) for y in rangs]) or s
    u = commune(face, [(5, y) for y in rangs]) or mul(s, 0.82)
    v = commune(face, [(6, y) for y in range(TORSE + 1, TORSE + 4)]) or mul(s, 0.37)
    A = commune(dos, [(5, y) for y in rangs]) or u
    Z = commune(dos, [(6, y) for y in rangs]) or v
    court = 0
    for y in reversed(rangs):
        if any((x, y) in face for x in (3, 4, 7, 8)):
            break
        court += 1
    return {'s': s, 'r': r, 'u': u, 'v': v, 'A': A, 'Z': Z, 'Ms': s, 'Mr': r}, court


def pieds(vues):
    """Les couleurs des pieds (w, x, y aux places de modeles.CORPS) et combien de rangées des jambes une botte
    recouvre (au-dessus de la rangée 22, celle des chaussures)."""
    face = vues['bas']
    w = commune(face, [(x, y) for x in (3, 4, 7, 8) for y in (22, 23)])
    x = commune(face, [(5, y) for y in (22, 23)]) or mul(w, 0.75)
    y = commune(face, [(6, y) for y in (22, 23)]) or mul(w, 0.5)
    bottes = 0
    for yy in (21, 20, 19):
        if not all((xx, yy) in face for xx in (3, 4)):
            break
        bottes += 1
    # (une rangée seulement : le haut d'une chaussure basse, pas une botte)
    return {'w': w, 'x': x, 'y': y, 'Mw': w}, bottes if bottes >= 2 else 0


def piece(chemin, r, p, ident, sorte, options):
    vues = lire(chemin, r, p)
    vers = couleurs(vues)
    ordre = []
    for c in vers.values():
        if c not in ordre:
            ordre.append(c)
    lettre = {c: f'{ident}.{i}' for i, c in enumerate(ordre)}
    grilles = {v: {pt: lettre[vers[c]] for pt, c in g.items()} for v, g in vues.items()}
    vues = {v: {pt: vers[c] for pt, c in g.items()} for v, g in vues.items()}
    info = {'sorte': sorte}
    elements = {}
    if sorte == 'derriere':
        # dans le dos : derrière le corps de face et de profil ; de dos, par-dessus
        elements[f'derriere:{ident}'] = {v: (grilles[v] if v != 'haut' else {}) for v in VUES}
        elements[f'accessoire:{ident}'] = {v: (grilles[v] if v == 'haut' else {}) for v in VUES}
    else:
        elements[f'{sorte}:{ident}'] = grilles
    info['elements'] = list(elements)
    palette = {}
    if sorte == 'bas':
        palette, court = jambes_du_bas(vues)
        court = options.get('court', court)
        if court:
            info['court'] = court
    elif sorte == 'chaussures':
        palette, bottes = pieds(vues)
        if bottes:
            info['bottes'] = bottes
    elif sorte == 'mains' and options.get('couleurMain', True):
        palette = {'Mk': commune(vues['bas'], [(x, y) for x in (0, 1, 2, 9, 10, 11) for y in (14, 15, 16, 17)])}
    if palette:
        info['palette'] = {L: hexa(c) for L, c in palette.items()}
    if options.get('masqueTete'):
        info['masqueTete'] = True
    if options.get('sansCheveux'):
        info['sansCheveux'] = True
    if options.get('gestes') is False:
        info['gestes'] = False
    # la couleur de la pièce (sa pastille dans l'armoire) : la plus fréquente
    info['couleur'] = hexa(Counter(c for g in vues.values() for c in g.values()).most_common(1)[0][0])
    return ident, info, elements, {L: hexa(c) for c, L in lettre.items()}


def _px(g):
    return ';'.join(f'{x},{y},{L}' for (x, y), L in sorted(g.items(), key=lambda t: (t[0][1], t[0][0])))


def zones_pieces():
    """Les bords des bras d'une pièce plus large que le modèle (une manche bouffante, un gant), au-delà des zones des
    bras de chibi.ZONES : effacés avec elles quand les bras sont redessinés. De face et de dos : hors du torse
    (colonnes 3 à 8), des épaules aux mains ; de profil : derrière le dos et devant le ventre."""
    out = {}
    for v in VUES:
        pts = set()
        for y in range(12, 20):
            for x in range(-2, 14):
                if v in ('bas', 'haut') and (x <= 0 or x >= 11 or (y <= 17 and x in (1, 2, 9, 10))):
                    pts.add((x, y))
                if v == 'cote' and (x <= 0 or (x >= 9 and y <= 18)):
                    pts.add((x, y))
        out[v] = ';'.join(f'{x},{y}' for x, y in sorted(pts, key=lambda t: (t[1], t[0])))
    return out


# L'ordre des couches du modèle, les pièces comprises : le dos d'abord (un balai), la robe par-dessus le bas et les
# chaussures, les mains, et les accessoires par-dessus tout.
def ordre_modele(ordre):
    ordre = [c for c in ordre if c not in ('derriere', 'dessus', 'mains', 'accessoire')]
    i = ordre.index('chaussures') + 1
    return ['derriere'] + ordre[:i] + ['dessus', 'mains'] + ordre[i:] + ['accessoire']


def ajouter(doc):
    """Ajoute (ou remplace) les pièces de toutes les planches dans `doc` (le contenu de couches.json)."""
    for k in [k for k in doc['elements'] if k.split(':')[0] in ('derriere', 'dessus', 'mains', 'accessoire')]:
        del doc['elements'][k]
    anciennes = doc.get('pieces', {})
    for ident, info in anciennes.items():
        for e in info['elements']:
            doc['elements'].pop(e, None)
    lettres_pieces = {L for L in doc['couleursFixes'] if '.' in L}
    for L in lettres_pieces:
        del doc['couleursFixes'][L]
    for f in doc['familles']:
        doc['familles'][f] = [L for L in doc['familles'][f] if L not in lettres_pieces]
    for f in ('derriere', 'dessus', 'mains', 'accessoire'):
        doc['familles'].pop(f, None)
    pieces = {}
    for fichier, table in LOTS.items():
        chemin = os.path.join(ICI, 'tenues', fichier)
        for (r, p), (ident, sorte, options) in sorted(table.items()):
            assert PT.PIECES[p][0] == ('haut' if sorte == 'dessus' else 'accessoire' if sorte in ('mains', 'derriere') else sorte), (ident, p)
            ident, info, elements, couleurs_ = piece(chemin, r, p, ident, sorte, options)
            pieces[ident] = info
            for e, grilles in elements.items():
                doc['elements'][e] = {v: _px(g) for v, g in grilles.items()}
            doc['couleursFixes'].update(couleurs_)
            famille = 'accessoire' if sorte == 'derriere' else sorte
            doc['familles'].setdefault(famille, []).extend(couleurs_)
    doc['pieces'] = pieces
    doc['zonesPieces'] = zones_pieces()
    doc['ordreModele'] = ordre_modele(doc['ordreModele'])
    M = doc['modele']
    M['couvreTete'] = [c for c in M['couvreTete'] if c not in anciennes] + [i for i, x in pieces.items() if x.get('masqueTete')]
    M['retire'] = [c for c in M['retire'] if c not in ('dessus', 'mains')] + ['dessus', 'mains']
    return doc


def main():
    with open(COUCHES, encoding='utf-8') as f:
        doc = json.load(f)
    ajouter(doc)
    with open(COUCHES, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    n = Counter(x['sorte'] for x in doc['pieces'].values())
    print(f'{len(doc["pieces"])} pièces ajoutées à assets/personnages/couches.json : '
          + ', '.join(f'{k} {v}' for k, v in sorted(n.items())))


if __name__ == '__main__':
    main()
