# Icônes de référence

Ces icônes de 32 × 32 viennent de planches de référence :
- une capture de l'inventaire (fruits, légumes, confiture, miel) ;
- une planche de 5 × 8 icônes générée d'après les anciens dessins (patate, poivron, épinard, ail des ours,
  salicorne, riz, myrtille, baies, farine, huile, houblon, cacao, vanille, café, sucre, épices, lait, viandes,
  truite, saumon, faisselle, tomme de cave, pain, et 15 plats) ;
- une deuxième planche de 5 × 8 (les 15 plats suivants, les poissons, les produits d'alpage, croissant, pizza,
  burger, frites, moût de houblon, herbes de montagne, algues, étoile de mer, laine, bois, pierre, paille) ;
- une troisième planche de 5 × 8 (fossiles, pierres précieuses, corail, perle, fleurs, ordinateur, conserve,
  l'équipement, les minerais, les lingots, la pomme dorée, fibre, planche, clous, corde, tissu) ;
- une quatrième planche de 5 × 8 (l'arrosoir, les objets de la ferme et les machines, le chemin, le pas japonais en
  pierre) ;
- une cinquième planche de 5 × 8 (les graines : sachets, plants, jeunes arbres, pépins et noyaux, graines de l'île ;
  le pas japonais en ardoise). Les sachets gardent 32 tons au lieu de 20, pour que leurs fleurs gardent leurs
  couleurs à côté du papier ;
- une sixième planche de 5 × 9 (les murs, les fenêtres, les sols, les barrières, les portes, les colorants ; les
  tomettes viennent d'une deuxième version de cette planche). Tout est détouré au contour ; les barrières perdent
  aussi le fond vu entre leurs lisses ;
- une septième planche de 5 × 5 (les machines, l'énergie, les postes des artisans : pompe, citerne, puits, panneau
  solaire, batterie, station du robot, réservoir, convoyeur, presse, centrifugeuse, mixeur, chaudron, tonneau,
  ensacheuse, tonnelet, fours, enclume, scie de long, cave d'affinage, rouet, charrette, lavoir, étal). Ces objets
  ne sont pas dessinés par hd32.py : il copie leur icône seule et l'inscrit à leur emoji (icones.json).
Chaque case a été découpée, son fond (et les chiffres de la capture) retirés, puis ramenée à 32 × 32 (les pixels
moyennés, 20 tons par icône).

Retouches à la main, là où les chiffres de la capture cachaient le dessin :
- `champignon` : le pied redessiné ;
- `tomate`, `pomme` : le bas droit reconstruit ; le reflet repris en rose clair ; la feuille de la pomme en vert ;
- `cerise` : la cerise de droite reprise de celle de gauche ;
- `poisson`, `dorade`, `anchois`, `sardine`, `bar` : bleutés comme le fond de la planche, détourés au contour,
  un contour sombre ajouté, le contraste relevé, l'œil redessiné.

`scripts/icones/hd32.py` copie ces fichiers à la place de ses dessins (hd_<objet>.png), et pour les objets qu'il ne
dessine pas ; pour changer une de ces
icônes, on remplace son fichier ici.
