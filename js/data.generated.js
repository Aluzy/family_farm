// FICHIER GÉNÉRÉ par scripts/build-data.mjs à partir de data/*.json.
// Ne pas le modifier : changer les fichiers JSON, puis lancer
//   node scripts/build-data.mjs
// (GitHub le régénère aussi à chaque mise en ligne.)
// Les valeurs sont celles des fichiers, avant les calculs du chargement (prix
// de production doublés, temps de cuisson, plats) : voir buildCatalog() dans
// js/engine/catalog.js, qui en fait DATA.
export const RAW_DATA = {
  "DEPART": {
    "PIECES": 1500,
    "PIECES_SAUVAGE": 300,
    "INVENTAIRE": {},
    "MAISON": 650,
    "ACHATS": { "panneau": 150, "batterie": 180 },
    "NOM": "Martin",
    "NOM_MIN": 2,
    "NOM_MAX": 20,
    "ETAT_INITIAL": { "PIECES": 350, "INVENTAIRE": { "conserve": 160, "graine_carotte": 10, "patate": 6, "graine_tomate": 4 } },
    "PRIX_APPAREIL": 0
  },
  "TEMPS": {
    "HEURE_REVEIL": 6,
    "SECONDES_PAR_HEURE": 30,
    "EVEIL_MIN_S": 30,
    "HEURE_NUIT": 22,
    "SECONDES_PAR_HEURE_SOMMEIL": 3,
    "POUSSE_HEURES": 24,
    "ARROSAGE_HEURE": 7,
    "ARROSAGE_S": 9,
    "HEURE_COUCHER": 20,
    "HEURE_LEVER": 7
  },
  "FAMILLE": {
    "MEMBRES": [
      { "id": "adulte-1", "nom": "Adulte 1", "enfant": false, "genre": "f" },
      { "id": "adulte-2", "nom": "Adulte 2", "enfant": false, "genre": "m" },
      { "id": "enfant-1", "nom": "Enfant 1", "enfant": true, "genre": "m" },
      { "id": "enfant-2", "nom": "Enfant 2", "enfant": true, "genre": "f" }
    ],
    "PROFIL": {
      "PRENOM_MAX": 12,
      "GENRES": ["f", "m"],
      "TEINTS": ["", "🏻", "🏼", "🏽", "🏾", "🏿"],
      "PORTRAITS": { "adulte": { "f": "👩", "m": "👨" }, "enfant": { "f": "👧", "m": "👦" } },
      "STYLE_NOMS": {
        "adulte": ["Classique", "Roux", "Frisé", "Cheveux gris", "Blond"],
        "enfant": ["Classique", "Roux", "Frisé", "Casquette", "Blond"]
      },
      "PERSOS": 50,
      "PERSO_DEFAUT": { "f": 1, "m": 7 },
      "PERSOS_ENFANT": 50,
      "PERSO_DEFAUT_ENFANT": { "f": 2, "m": 1 },
      "APPARENCE": {
        "PEAU": {
          "tres_claire": "Très claire",
          "claire": "Claire",
          "rosee": "Rosée",
          "mate": "Mate",
          "olive": "Olive",
          "foncee": "Foncée",
          "tres_foncee": "Très foncée"
        },
        "YEUX": { "brun": "Bruns", "noisette": "Noisette", "vert": "Verts", "bleu": "Bleus", "violet": "Violets", "turquoise": "Turquoise" },
        "CHEVEUX": {
          "noirs": "Noirs",
          "chocolat": "Chocolat",
          "bruns": "Bruns",
          "chatains": "Châtains",
          "auburn": "Auburn",
          "roux": "Roux",
          "blonds": "Blonds",
          "platine": "Platine",
          "gris": "Gris",
          "blancs": "Blancs",
          "roses": "Roses",
          "violets": "Violets",
          "bleus": "Bleus",
          "verts": "Verts"
        },
        "COUPE": {
          "adulte": {
            "courts": "Courts",
            "frange": "Frange",
            "mi": "Mi-longs",
            "longs": "Longs",
            "carre": "Carré",
            "frange_carre": "Carré à frange",
            "couettes": "Couettes",
            "chignon": "Chignon",
            "chauve": "Dégarni"
          },
          "enfant": {
            "court": "Courts",
            "frange": "Frange",
            "long": "Longs",
            "queue": "Queue de cheval",
            "couettes": "Couettes",
            "chignon": "Chignon",
            "meche": "Mèche",
            "herisse": "Hérissés",
            "boucles": "Bouclés"
          }
        },
        "COUPE_PROPOSEE": { "enfant": ["court", "frange", "long", "queue", "couettes", "chignon"] },
        "PILOSITE": { "barbe": "Barbe", "moustache": "Moustache" },
        "SIGNES": { "rousseur": "Taches de rousseur", "joues": "Joues roses" },
        "TISSU": {
          "rouge": "Rouge",
          "orange": "Orange",
          "jaune": "Jaune",
          "vert": "Vert",
          "kaki": "Kaki",
          "turquoise": "Turquoise",
          "ciel": "Ciel",
          "jean": "Jean",
          "marine": "Marine",
          "lilas": "Lilas",
          "rose": "Rose",
          "bordeaux": "Bordeaux",
          "marron": "Marron",
          "beige": "Beige",
          "blanc": "Blanc",
          "noir": "Noir"
        },
        "MOTIF": { "rayures": "Rayures", "carreaux": "Carreaux", "pois": "Pois" },
        "BAS": { "bleu": "Bleu", "brun": "Brun", "gris": "Gris", "sombre": "Sombre", "vert": "Vert" },
        "COUVRE_CHEF": {
          "adulte": {
            "paille": "Chapeau de paille",
            "casquette": "Casquette",
            "bonnet": "Bonnet",
            "beret": "Béret",
            "bandeau": "Bandeau",
            "fleur": "Fleur"
          },
          "enfant": {
            "casquette": "Casquette",
            "bonnet": "Bonnet",
            "paille": "Chapeau de paille",
            "noeud": "Nœud",
            "serre_tete": "Serre-tête",
            "fleur": "Fleur"
          }
        },
        "ACCESSOIRE": {
          "rouge": "Rouge",
          "orange": "Orange",
          "jaune": "Jaune",
          "vert": "Vert",
          "bleu": "Bleu",
          "marine": "Marine",
          "violet": "Violet",
          "rose": "Rose",
          "brun": "Brun",
          "gris": "Gris",
          "noir": "Noir",
          "blanc": "Blanc"
        },
        "ACCESSOIRES": { "lunettes": "Lunettes", "boucles": "Boucles d'oreilles", "pansement": "Pansement" },
        "PIECES": {
          "haut": {
            "tshirt": "T-shirt",
            "chemise_bucheron": "Chemise de bûcheron",
            "maillot_raye": "Maillot rayé",
            "polaire": "Polaire",
            "robe_sorciere": "Robe de sorcière",
            "cuirasse": "Cuirasse",
            "tablier": "Tablier de jardin"
          },
          "bas": {
            "jean": "Jean",
            "pantalon_toile": "Pantalon de toile",
            "short": "Short",
            "pantalon_beige": "Pantalon beige",
            "pantalon_noir": "Pantalon noir",
            "jambieres": "Jambières",
            "pantalon_travail": "Pantalon de travail"
          },
          "chaussures": {
            "baskets": "Baskets",
            "bottines": "Bottines",
            "chaussures_sport": "Chaussures de sport",
            "chaussures_marche": "Chaussures de marche",
            "souliers_pointus": "Souliers pointus",
            "solerets": "Solerets",
            "bottes_caoutchouc": "Bottes en caoutchouc"
          },
          "couvre_chef": {
            "casquette_sport": "Casquette rouge",
            "bonnet_laine": "Bonnet de laine",
            "bandeau_sport": "Bandeau de sport",
            "cache_oreilles": "Cache-oreilles",
            "chapeau_sorciere": "Chapeau de sorcière",
            "heaume": "Heaume",
            "capeline": "Capeline"
          },
          "accessoire": {
            "montre": "Montre",
            "echarpe": "Écharpe",
            "sifflet": "Sifflet",
            "moufles": "Moufles",
            "balai": "Balai",
            "bouclier": "Bouclier",
            "gants": "Gants de jardin"
          }
        }
      }
    },
    "AJ": { "adulte": 50, "enfant": 25 },
    "COMPOSITION": { "MEMBRES_MIN": 1, "MEMBRES_MAX": 6, "ADULTES_MIN": 1 },
    "COMPAGNIE": { "MAX": 3, "ESPECES": { "chien": { "nom": "Chien", "icone": "🐶" }, "chat": { "nom": "Chat", "icone": "🐱" } } },
    "FAIM": { "MAX": 100, "SEUIL": 20, "PX_PAR_POINT": 100, "AIDE": 5 },
    "HORAIRE": { "COUCHER_ENFANTS": 20, "LEVER_ENFANTS": 8, "FIN_TRAVAIL_ADULTES": 19, "COUCHER_ADULTES": 22 },
    "RESERVE_DEPART": {}
  },
  "COMPAGNON": {
    "HEURES": [8, 18],
    "ABSENCE_S": 60,
    "FAIM_MIN": 30,
    "ARROSER": { "PAR_FOIS": 3, "PAR_JOUR": 6, "ECART_H": 3, "FAIM": 2 },
    "CUISINER": {
      "PAR_JOUR": 1,
      "ECART_H": 4,
      "FAIM": 4,
      "FAIM_FAMILLE": 70,
      "RECETTES": [
        "soupe_legumes",
        "ratatouille",
        "omelette",
        "omelette_champignons",
        "poisson_grille",
        "raclette",
        "salade_tomates",
        "riz_au_lait",
        "compote"
      ]
    },
    "RAMASSER": { "PAR_JOUR": 3, "ECART_H": 2, "FAIM": 2, "RAYON": 24, "SORTES": ["morceau_bois", "petite_pierre"] },
    "DEMANDE": {
      "FAIM": 2,
      "QUESTION": "Est-ce que tu veux de l'aide ?",
      "QUOI": "Dis-moi ce que je peux faire pour toi ?",
      "NON": "D'accord, je suis là si tu as besoin !",
      "CHOIX": {
        "legumes": "🥕 Ramasser les légumes",
        "arroser": "💧 Arroser",
        "recolter": "🍎 Récolter",
        "cuisiner": "🍳 Cuisiner",
        "nourrir": "🐔 Nourrir les animaux"
      },
      "OUI": {
        "legumes": "Je m'occupe de ramasser les légumes mûrs !",
        "arroser": "Je m'occupe d'arroser ce qui a soif !",
        "recolter": "Je vais cueillir les fruits des arbres !",
        "cuisiner": "Je vais préparer un bon plat à la cuisinière !",
        "nourrir": "Je vais donner du blé aux poules !"
      },
      "RIEN": {
        "legumes": "Aucun légume n'est mûr pour l'instant.",
        "arroser": "Rien n'a soif pour l'instant.",
        "recolter": "Aucun arbre n'a de fruits pour l'instant.",
        "cuisiner": "Il n'y a pas de quoi cuisiner : il manque des ingrédients.",
        "nourrir": "Il n'y a pas de poules à nourrir. Les moutons et les vaches mangent la paille de l'Étable d'eux-mêmes, la nuit."
      },
      "SANS_BLE": "Il n'y a plus de blé pour les poules.",
      "DEJA_NOURRIES": "Les poules ont déjà toutes mangé aujourd'hui.",
      "SANS_CUISINIERE": "Il n'y a pas de cuisinière : il faudrait en installer une.",
      "SANS_EAU": "Je n'ai pas d'eau pour arroser : il faudrait un puits.",
      "TARD": "Ma journée de travail est finie. Demain, si tu veux !",
      "FAIM_TEXTE": "J'ai trop faim pour travailler, il faut que je mange d'abord."
    }
  },
  "PERSONNAGE": {
    "POTION_PEAU": { "JOURS": 3 },
    "MANGER_DIVISEUR": 5,
    "MANGER_BONUS": 10,
    "GESTES": {
      "PAR_JOUR": 8,
      "PAR_NIVEAU": 1,
      "PLAT": 1,
      "FAIM": 1,
      "MIN": 1,
      "ACTIONS": {
        "labourer": "houe",
        "arroser": "arrosoir",
        "couper": "hache",
        "piocher": "pioche",
        "faucher": "faux",
        "pecher": "canne",
        "cueillir": "cueillette",
        "cuisiner": "cuisine",
        "cuireFour": "cuisine"
      },
      "OUTILS": {
        "houe": { "nom": "la houe", "icone": "⛏️" },
        "arrosoir": { "nom": "l'arrosoir", "icone": "🚿" },
        "hache": { "nom": "la hache", "icone": "🪓" },
        "pioche": { "nom": "la pioche", "icone": "⚒️" },
        "faux": { "nom": "la faux", "icone": "🌾‍🔪" },
        "canne": { "nom": "la canne", "icone": "🎣" },
        "cueillette": { "nom": "la cueillette", "icone": "🫐" },
        "cuisine": { "nom": "la cuisine", "icone": "🍳" }
      }
    }
  },
  "MARCHE": { "PLANCHER": { "defaut": 120, "graine": 200 }, "PAS": 10, "MULTIPLICATEUR_PRODUCTION": 2, "TRANSFORMATIONS_DOUBLEES": ["farine"] },
  "HORS_LIGNE": { "MAX_S": 28800, "PAS_S": 5, "ECRAN_S": 60 },
  "PENALITES": { "BONHEUR_BAISSE": false, "NUIT_SANS_DORMIR": false, "SERIE_REMISE": false, "RATION_PERDUE": false },
  "AIDE": { "ETAPES": ["eau", "potager", "dormir"] },
  "DIDACTICIEL": { "LABOURS": 3, "ABRI": { "LARGEUR": 6, "PROFONDEUR": 3, "PORTE": 3, "MATIERE": "mur_bois", "SOL": "plancher" } },
  "OBJECTIFS": {
    "TIRES": {
      "NOMBRE": 3,
      "CHANGER": 1,
      "RECOMPENSE": { "xp": [20, 10], "pieces": [10, 5] },
      "LISTE": [
        { "id": "recolter", "icone": "🥕", "libelle": "Récolter {n} culture{s}", "quoi": "recolter", "n": [3, 1, 12], "guide": "recolter" },
        { "id": "planter", "icone": "🌱", "libelle": "Semer {n} parcelle{s}", "quoi": "planter", "n": [3, 1, 10], "si": "houe", "guide": "semis" },
        { "id": "arroser", "icone": "💧", "libelle": "Arroser {n} plante{s}", "quoi": "arroser", "n": [3, 1, 12], "si": "puits", "guide": "arroser" },
        { "id": "labourer", "icone": "🌾", "libelle": "Labourer {n} case{s}", "quoi": "labourer", "n": [3, 1, 8], "si": "houe", "guide": "labour" },
        {
          "id": "faucher",
          "icone": "🌾",
          "libelle": "Faucher {n} touffe{s} d'herbe haute",
          "quoi": "faucher",
          "n": [6, 2, 20],
          "si": "faux",
          "guide": "fibres"
        },
        { "id": "abattre", "icone": "🌳", "libelle": "Abattre {n} arbre{s}", "quoi": "abattu", "n": [1, 0.25, 4], "si": "hache", "guide": "couper" },
        { "id": "casser", "icone": "🪨", "libelle": "Casser {n} rocher{s}", "quoi": "casse", "n": [1, 0.25, 4], "si": "pioche", "guide": "casser" },
        { "id": "cueillir", "icone": "🫐", "libelle": "Cueillir {n} fois", "quoi": "cueillir", "n": [2, 0.5, 6], "guide": "cueillir" },
        {
          "id": "cuisiner",
          "icone": "🍳",
          "libelle": "Préparer {n} plat{s}",
          "quoi": "cuisiner",
          "n": [1, 0.25, 4],
          "si": "cuisiniere",
          "guide": "cuisiner"
        },
        { "id": "pecher", "icone": "🐟", "libelle": "Pêcher {n} poisson{s}", "quoi": "pecher", "n": [1, 0.25, 5], "si": "canne", "guide": "pecher" },
        { "id": "oeufs", "icone": "🥚", "libelle": "Ramasser les œufs {n} fois", "quoi": "oeuf", "n": [1, 0, 1], "si": "poules", "guide": "oeufs" },
        { "id": "lait", "icone": "🥛", "libelle": "Traire les vaches {n} fois", "quoi": "lait", "n": [1, 0, 1], "si": "vaches", "guide": "lait" }
      ]
    }
  },
  "BONHEUR": {
    "DEPART": 60,
    "MAX": 100,
    "DECLIN": -5,
    "PLATS": { "cuisine": 3, "four": 5 },
    "HUILE_FRUIT": 2,
    "SPECIALES": { "objets": ["cacao", "cafe", "vanille"], "bonus": 4 },
    "PLATS_MAX": 3,
    "FAIM": -2,
    "BULLE": 5,
    "CIBLE": { "BASE": 40, "VITESSE": 25, "MEUBLES_MAX": 30, "FAIM": 0, "VARIETE": { "4": 4, "6": 8 } }
  },
  "NIVEAU_MAX": 5,
  "RESEAU": {
    "panneau": { "whParS": [40, 90, 160, 260, 400], "prixNiveaux": [0, 150, 400, 900, 2000] },
    "batterie": { "wh": [6000, 15000, 30000, 60000, 100000], "pleine": 98, "prixNiveaux": [0, 180, 450, 1000, 2200] }
  },
  "SOLEIL": { "DEBUT": 7, "FIN": 19 },
  "FRIGO": {
    "PRIX_CONSTRUCTION": 600,
    "BASE_WH_S": 0,
    "PAR_UNITE_MWH_S": 100,
    "CAPACITE": [25, 40, 60, 90, 120],
    "PRIX_NIVEAUX": [0, 300, 700, 1500, 3000],
    "BLOC_NUIT_S": 30,
    "FRAICHEUR": 1.5
  },
  "NUTRITION": { "AUGMENTATION": 125 },
  "OBJETS": {
    "carotte": { "nom": "Carotte", "icone": "🥕", "energie": 8, "prix": 1, "mangeable": true, "categorie": "légume" },
    "patate": { "nom": "Patate", "icone": "🥔", "energie": 19, "prix": 2, "mangeable": true, "categorie": "légume" },
    "tomate": { "nom": "Tomate", "icone": "🍅", "energie": 8, "prix": 1, "mangeable": true, "categorie": "légume" },
    "courgette": { "nom": "Courgette", "icone": "🥒", "energie": 10, "prix": 2, "mangeable": true, "categorie": "légume" },
    "aubergine": { "nom": "Aubergine", "icone": "🍆", "energie": 10, "prix": 2, "mangeable": true, "categorie": "légume" },
    "conserve": {
      "nom": "Boîte de conserve",
      "icone": "🥫",
      "energie": 25,
      "prix": 3,
      "mangeable": true,
      "categorie": "conserve",
      "rachetable": false
    },
    "graine_carotte": { "nom": "Graines de carotte", "icone": "🌱‍🥕", "prix": 1, "mangeable": false, "categorie": "graine" },
    "graine_tomate": { "nom": "Graines de tomate", "icone": "🌱‍🍅", "prix": 1, "mangeable": false, "categorie": "graine" },
    "graine_courgette": { "nom": "Graines de courgette", "icone": "🌱‍🥒", "prix": 1, "mangeable": false, "categorie": "graine" },
    "graine_aubergine": { "nom": "Graines d'aubergine", "icone": "🌱‍🍆", "prix": 1, "mangeable": false, "categorie": "graine" },
    "ble": { "nom": "Blé", "icone": "🌾", "prix": 1, "mangeable": false, "categorie": "ingrédient" },
    "graine_tournesol": { "nom": "Graines de tournesol", "icone": "🌱‍🌻", "prix": 1, "mangeable": false, "categorie": "graine" },
    "plant_vigne": { "nom": "Plant de vigne", "icone": "🌱‍🍇", "prix": 6, "mangeable": false, "categorie": "graine" },
    "plant_ail_ours": {
      "nom": "Plant d'ail des ours",
      "icone": "🌱‍🟥",
      "prix": 1,
      "mangeable": false,
      "categorie": "graine",
      "rachetable": false,
      "retire": true
    },
    "plant_salicorne": {
      "nom": "Plant de salicorne",
      "icone": "🌱‍🟧",
      "prix": 1,
      "mangeable": false,
      "categorie": "graine",
      "rachetable": false,
      "retire": true
    },
    "graine_coquelicot": {
      "nom": "Graines de coquelicot",
      "icone": "🌱‍🌺",
      "prix": 1,
      "mangeable": false,
      "categorie": "graine",
      "rachetable": false
    },
    "graine_pavot": {
      "nom": "Graines de pavot de Californie",
      "icone": "🌱‍🏵",
      "prix": 1,
      "mangeable": false,
      "categorie": "graine",
      "rachetable": false
    },
    "graine_myosotis": { "nom": "Graines de myosotis", "icone": "🌱‍💠", "prix": 1, "mangeable": false, "categorie": "graine", "rachetable": false },
    "graine_lavande": { "nom": "Graines de lavande", "icone": "🌱‍🪻", "prix": 1, "mangeable": false, "categorie": "graine", "rachetable": false },
    "graine_lupin": { "nom": "Graines de lupin", "icone": "🌱‍💮", "prix": 1, "mangeable": false, "categorie": "graine", "rachetable": false },
    "oeuf": { "nom": "Œuf", "icone": "🥚", "energie": 13, "prix": 2, "mangeable": true, "categorie": "produit" },
    "viande_mouton": {
      "nom": "Viande de mouton",
      "icone": "🥩",
      "energie": 38,
      "prix": 10,
      "mangeable": true,
      "categorie": "produit",
      "rachetable": false,
      "retire": true
    },
    "pomme": { "nom": "Pomme", "icone": "🍎", "energie": 10, "prix": 2, "mangeable": true, "categorie": "fruit" },
    "poire": { "nom": "Poire", "icone": "🍐", "energie": 10, "prix": 2, "mangeable": true, "categorie": "fruit" },
    "cerise": { "nom": "Cerises", "icone": "🍒‍🌸", "energie": 7, "prix": 2, "mangeable": true, "categorie": "fruit" },
    "abricot": { "nom": "Abricot", "icone": "🍑‍🟠", "energie": 9, "prix": 2, "mangeable": true, "categorie": "fruit" },
    "peche": { "nom": "Pêche", "icone": "🍑", "energie": 10, "prix": 2, "mangeable": true, "categorie": "fruit" },
    "farine": { "nom": "Farine", "icone": "🥣", "energie": 13, "prix": 1, "mangeable": false, "categorie": "ingrédient" },
    "huile": { "nom": "Huile de tournesol", "icone": "🛢‍🟨", "energie": 13, "prix": 4, "mangeable": false, "categorie": "ingrédient" },
    "laine": { "nom": "Laine", "icone": "🧶", "prix": 6, "mangeable": false, "categorie": "produit", "rachetable": false },
    "bois": { "nom": "Bois", "icone": "🪵", "prix": 2, "mangeable": false, "categorie": "produit", "rachetable": false },
    "truite": { "nom": "Truite", "icone": "🐟‍🌈", "energie": 25, "prix": 4, "mangeable": true, "categorie": "produit", "rachetable": false },
    "brochet": { "nom": "Brochet", "icone": "🐟‍🦷", "energie": 38, "prix": 7, "mangeable": true, "categorie": "produit", "rachetable": false },
    "omble": { "nom": "Omble chevalier", "icone": "🐟‍❄", "energie": 34, "prix": 9, "mangeable": true, "categorie": "produit", "rachetable": false },
    "dorade": { "nom": "Dorade", "icone": "🐟‍⭐", "energie": 36, "prix": 10, "mangeable": true, "categorie": "produit", "rachetable": false },
    "anchois": { "nom": "Anchois", "icone": "🐟‍💧", "energie": 14, "prix": 3, "mangeable": true, "categorie": "produit", "rachetable": false },
    "sardine": { "nom": "Sardine", "icone": "🐟‍🌊", "energie": 20, "prix": 4, "mangeable": true, "categorie": "produit", "rachetable": false },
    "goujon": { "nom": "Goujon", "icone": "🐟‍🪨", "energie": 12, "prix": 2, "mangeable": true, "categorie": "produit", "rachetable": false },
    "saumon": { "nom": "Saumon", "icone": "🐟‍🔶", "energie": 42, "prix": 13, "mangeable": true, "categorie": "produit", "rachetable": false },
    "bar": { "nom": "Bar", "icone": "🐟‍🌀", "energie": 38, "prix": 12, "mangeable": true, "categorie": "produit", "rachetable": false },
    "carpe": { "nom": "Carpe", "icone": "🐟‍🍂", "energie": 24, "prix": 4, "mangeable": true, "categorie": "produit", "rachetable": false },
    "gardon": { "nom": "Gardon", "icone": "🐟‍🔴", "energie": 16, "prix": 3, "mangeable": true, "categorie": "produit", "rachetable": false },
    "tanche": { "nom": "Tanche", "icone": "🐟‍🌿", "energie": 30, "prix": 6, "mangeable": true, "categorie": "produit", "rachetable": false },
    "perche": { "nom": "Perche", "icone": "🐟‍🦓", "energie": 32, "prix": 7, "mangeable": true, "categorie": "produit", "rachetable": false },
    "anguille": { "nom": "Anguille", "icone": "🐟‍〰", "energie": 40, "prix": 11, "mangeable": true, "categorie": "produit", "rachetable": false },
    "maquereau": { "nom": "Maquereau", "icone": "🐟‍🔷", "energie": 22, "prix": 4, "mangeable": true, "categorie": "produit", "rachetable": false },
    "merlan": { "nom": "Merlan", "icone": "🐟‍🥈", "energie": 18, "prix": 3, "mangeable": true, "categorie": "produit", "rachetable": false },
    "rouget": { "nom": "Rouget", "icone": "🐟‍🌺", "energie": 30, "prix": 9, "mangeable": true, "categorie": "produit", "rachetable": false },
    "sole": { "nom": "Sole", "icone": "🐟‍🥞", "energie": 34, "prix": 12, "mangeable": true, "categorie": "produit", "rachetable": false },
    "thon": { "nom": "Thon", "icone": "🐟‍🔵", "energie": 50, "prix": 16, "mangeable": true, "categorie": "produit", "rachetable": false },
    "congre": { "nom": "Congre", "icone": "🐟‍🌑", "energie": 36, "prix": 8, "mangeable": true, "categorie": "produit", "rachetable": false },
    "lotte": { "nom": "Lotte", "icone": "🐟‍👹", "energie": 44, "prix": 14, "mangeable": true, "categorie": "produit", "rachetable": false },
    "pierre": { "nom": "Pierre", "icone": "🪨", "prix": 3, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fibre": { "nom": "Fibre", "icone": "🪢", "prix": 1, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "papier": { "nom": "Papier", "icone": "📄", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "livre_guides": {
      "nom": "Livre « Comment faire »",
      "icone": "📕‍🧭",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "guides"
    },
    "livre_port": {
      "nom": "Livre « Le port »",
      "icone": "📕‍⚓",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "port"
    },
    "livre_village": {
      "nom": "Livre « L'île et son village »",
      "icone": "📕‍🏝️",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "village"
    },
    "livre_batiments": {
      "nom": "Livre « Bâtiments & infrastructures »",
      "icone": "📕‍🏗️",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "batiments"
    },
    "livre_construction": {
      "nom": "Livre « Ramassage & construction »",
      "icone": "📕‍🔨",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "construction"
    },
    "livre_cultures": {
      "nom": "Livre « Cultures & plantes »",
      "icone": "📕‍🌾",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "cultures"
    },
    "livre_animaux": {
      "nom": "Livre « Animaux & produits animaux »",
      "icone": "📕‍🐄",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "animaux"
    },
    "livre_ressources": {
      "nom": "Livre « Ressources, ingrédients & stockage »",
      "icone": "📕‍📦",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "ressources"
    },
    "livre_recettes": {
      "nom": "Livre « Recettes & plats »",
      "icone": "📕‍🍲",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "recettes"
    },
    "livre_outils": {
      "nom": "Livre « Outils & matériaux »",
      "icone": "📕‍🛠️",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "outils"
    },
    "livre_mine": {
      "nom": "Livre « Minerais & pêche »",
      "icone": "📕‍⛏️",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "mine"
    },
    "livre_trouvailles": {
      "nom": "Livre « Les trouvailles du naturaliste »",
      "icone": "📕‍🔎",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "trouvailles"
    },
    "livre_poissons": {
      "nom": "Livre « Les poissons »",
      "icone": "📕‍🐟",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "poissons"
    },
    "livre_biomes": {
      "nom": "Livre « Les paysages de l'île »",
      "icone": "📕‍🗺️",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "biomes"
    },
    "livre_mecaniques": {
      "nom": "Livre « Mécaniques de jeu »",
      "icone": "📕‍⚙️",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "mecaniques"
    },
    "livre_famille": {
      "nom": "Livre « Famille »",
      "icone": "📕‍👪",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "livre": "famille"
    },
    "planche": { "nom": "Planche", "icone": "🪚‍🟧", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mur_pierre": { "nom": "Mur en pierre", "icone": "🧱‍🪨", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mur_fenetre": { "nom": "Fenêtre", "icone": "🪟", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "fenetre_ronde": { "nom": "Œil-de-bœuf", "icone": "🪟‍⭕", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "fenetre_cintree": { "nom": "Fenêtre cintrée", "icone": "🪟‍🌙", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "fenetre_volets": { "nom": "Fenêtre à volets", "icone": "🪟‍🟩", "prix": 18, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "fenetre_vitrail": { "nom": "Vitrail", "icone": "🪟‍🌈", "prix": 24, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "pierre_angle": { "nom": "Pierre d'angle", "icone": "🧱‍📐", "prix": 15, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mur_brique_rouge": {
      "nom": "Mur de briques rouges",
      "icone": "🧱‍🟥",
      "prix": 14,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "mur_brique_orange": {
      "nom": "Mur de briques orange",
      "icone": "🧱‍🟧",
      "prix": 14,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "mur_brique_ocre": {
      "nom": "Mur de briques ocre",
      "icone": "🧱‍🟨",
      "prix": 14,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "mur_brique_bleue": {
      "nom": "Mur de briques bleues",
      "icone": "🧱‍🟦",
      "prix": 14,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "mur_pierre_taille": {
      "nom": "Mur en pierre de taille",
      "icone": "🧱‍⬜",
      "prix": 16,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "mur_bois": { "nom": "Mur en bois", "icone": "🧱‍🟫", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "paroi_vitree": { "nom": "Paroi vitrée", "icone": "🧱‍🪟", "prix": 30, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "plancher": { "nom": "Plancher", "icone": "🟫‍🪚", "prix": 6, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_dalles": { "nom": "Dalles de pierre", "icone": "🟫‍🔲", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_carrelage": { "nom": "Carrelage en damier", "icone": "🟫‍🏁", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_tomettes": { "nom": "Tomettes", "icone": "🟫‍🟧", "prix": 6, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_chevrons": { "nom": "Parquet à chevrons", "icone": "🟫‍🪵", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_marbre": { "nom": "Marbre", "icone": "🟫‍⬜", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_paves": { "nom": "Pavés", "icone": "🟫‍⚫", "prix": 2, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "sol_mosaique": { "nom": "Mosaïque", "icone": "🟫‍🟦", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "barriere": { "nom": "Barrière", "icone": "🚧‍🟫", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "barriere_blanche": { "nom": "Barrière blanche", "icone": "🚧‍⬜", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "barriere_rouge": { "nom": "Barrière rouge", "icone": "🚧‍🟥", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "barriere_grise": { "nom": "Barrière grise", "icone": "🚧‍⬛", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "barriere_chene": {
      "nom": "Barrière en chêne sombre",
      "icone": "🚧‍🟤",
      "prix": 3,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "barriere_verte": { "nom": "Barrière verte", "icone": "🚧‍🟩", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "barriere_lavande": { "nom": "Barrière lavande", "icone": "🚧‍🟪", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "portail": { "nom": "Portail", "icone": "🚧‍🚪", "prix": 6, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "chemin": { "nom": "Chemin", "icone": "🟫‍🪨", "prix": 1, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "pave": {
      "nom": "Pavés du village",
      "icone": "🧱‍🟪",
      "prix": 2,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "trottoir": {
      "nom": "Trottoir",
      "icone": "⬜‍🟥",
      "prix": 2,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "sol_pas_ardoise": {
      "nom": "Pas japonais en ardoise",
      "icone": "👣‍⬛",
      "prix": 2,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "sol_pas_pierre": {
      "nom": "Pas japonais en pierre",
      "icone": "👣‍🪨",
      "prix": 2,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "sol_pas_bois": { "nom": "Pas japonais en bois", "icone": "👣‍🪵", "prix": 2, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "champignon_lumineux": {
      "nom": "Champignon lumineux",
      "icone": "🍄‍✨",
      "prix": 4,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "bois_infra": {
      "nom": "Morceau d'arbre de l'infra-monde",
      "icone": "🪵‍🌈",
      "prix": 4,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "retire": true
    },
    "bac_fleurs": {
      "nom": "Bac à fleurs (ancien)",
      "icone": "🪴‍🌷",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "retire": true
    },
    "table_jardin": {
      "nom": "Table de jardin",
      "icone": "🍽‍🟨",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "chaise_jardin": {
      "nom": "Chaise de jardin",
      "icone": "🪑‍🟧",
      "prix": 15,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "banc_jardin": {
      "nom": "Banc de jardin",
      "icone": "🛋‍🟦",
      "prix": 25,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "banc_rondins": {
      "nom": "Banc en rondins",
      "icone": "🪵‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "table_rondins": {
      "nom": "Table en rondins",
      "icone": "🪵‍🟨",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "chaise_peinte": {
      "nom": "Chaise peinte",
      "icone": "🪑‍🟨",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "lunette_astro": {
      "nom": "Lunette astronomique",
      "icone": "🔭‍🟥",
      "prix": 80,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "machine_bulles": {
      "nom": "Machine à bulles",
      "icone": "🫧‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "jarre_coquillages": {
      "nom": "Jarre aux coquillages",
      "icone": "🏺‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "lanterne_papier": {
      "nom": "Lanterne de papier",
      "icone": "🏮‍🟧",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "bassin_nenuphars": {
      "nom": "Bassin aux nénuphars (ancien)",
      "icone": "🪷‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "retire": true
    },
    "bassin": { "nom": "Bassin", "icone": "🪷‍🧱", "prix": 30, "mangeable": false, "categorie": "matériau", "rachetable": false, "invendable": true },
    "banc_pierre": {
      "nom": "Banc de pierre",
      "icone": "🪨‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "jardiniere_pierre": {
      "nom": "Jardinière de pierre",
      "icone": "🪴‍🟨",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "rosier_multicolore": {
      "nom": "Rosier grimpant multicolore",
      "icone": "🌹‍🟨",
      "prix": 25,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "rosier_rouge": {
      "nom": "Rosier grimpant rouge",
      "icone": "🌹‍🟩",
      "prix": 25,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "rosier_blanc": {
      "nom": "Rosier grimpant blanc",
      "icone": "🌹‍🟥",
      "prix": 25,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "rosier_jaune": {
      "nom": "Rosier grimpant jaune",
      "icone": "🌹‍🟧",
      "prix": 25,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "papier_peint_fleurettes": {
      "nom": "Papier peint fleurettes",
      "icone": "🧻‍🟩",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "fleurettes"
    },
    "papier_peint_rayures": {
      "nom": "Papier peint rayures",
      "icone": "🧻‍🟫",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "rayures"
    },
    "papier_peint_vichy": {
      "nom": "Papier peint carreaux vichy",
      "icone": "🧻‍🔴",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "vichy"
    },
    "papier_peint_damas": {
      "nom": "Papier peint damas",
      "icone": "🧻‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "damas"
    },
    "papier_peint_feuillages": {
      "nom": "Papier peint feuillages",
      "icone": "🧻‍🟨",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "feuillages"
    },
    "papier_peint_etoiles": {
      "nom": "Papier peint étoiles",
      "icone": "🧻‍🟧",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "etoiles"
    },
    "guirlande_blanche": {
      "nom": "Guirlande lumineuse blanche",
      "icone": "✨‍🟥",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 8
    },
    "guirlande_multicolore": {
      "nom": "Guirlande lumineuse multicolore",
      "icone": "🎆‍🟥",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 8
    },
    "guirlande_etoiles": {
      "nom": "Guirlande d'étoiles",
      "icone": "⭐‍🟥",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 8
    },
    "guirlande_coeurs": {
      "nom": "Guirlande de cœurs",
      "icone": "💖‍🟥",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 8
    },
    "cheminee_pierre": {
      "nom": "Cheminée en pierre",
      "icone": "🔥‍🟨",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "cheminee_briques": {
      "nom": "Cheminée en briques",
      "icone": "🔥‍🟥",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "cheminee_marbre": {
      "nom": "Cheminée en marbre",
      "icone": "🔥‍🟧",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fontaine_pierre": {
      "nom": "Fontaine en pierre",
      "icone": "⛲‍🟩",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fontaine_marbre": {
      "nom": "Fontaine en marbre",
      "icone": "⛲‍🟨",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fontaine_grenouille": {
      "nom": "Fontaine à la grenouille",
      "icone": "⛲‍🟧",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fontaine_angelot": {
      "nom": "Fontaine à l'angelot",
      "icone": "⛲‍🟥",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "ornement_cerisier_japon": {
      "nom": "Cerisier du Japon",
      "icone": "🌳‍🟧",
      "prix": 90,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "ornement_erable_rouge": {
      "nom": "Érable rouge",
      "icone": "🌳‍🟨",
      "prix": 90,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "ornement_magnolia": {
      "nom": "Magnolia",
      "icone": "🌳‍🟩",
      "prix": 90,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "ornement_saule_pleureur": {
      "nom": "Saule pleureur",
      "icone": "🌳‍🟦",
      "prix": 90,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "enseigne_bois": {
      "nom": "Enseigne de ferme en bois gravé",
      "icone": "🪧‍🟥",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "avec": "boite_lettres_bois"
    },
    "boite_lettres_bois": {
      "nom": "Boîte aux lettres en bois",
      "icone": "📮‍🟥",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "enseigne_email": {
      "nom": "Enseigne de ferme émaillée",
      "icone": "🪧‍🟨",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "avec": "boite_lettres_email"
    },
    "boite_lettres_email": {
      "nom": "Boîte aux lettres émaillée",
      "icone": "📮‍🟧",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "enseigne_fer": {
      "nom": "Enseigne de ferme en fer forgé",
      "icone": "🪧‍🟩",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "avec": "boite_lettres_fer"
    },
    "boite_lettres_fer": {
      "nom": "Boîte aux lettres en fer forgé",
      "icone": "📮‍🟨",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "chalet_lit": {
      "nom": "Lit de chalet",
      "icone": "🛏‍🟥",
      "prix": 80,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "chalet_chevet": {
      "nom": "Chevet de chalet",
      "icone": "🛋‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "chalet_tapis": {
      "nom": "Tapis alpin",
      "icone": "🧶‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "chalet_tableau": {
      "nom": "Tableau : le sommet enneigé",
      "icone": "🏔‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "sol_meleze": {
      "nom": "Plancher de mélèze",
      "icone": "🪵‍🟧",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 24
    },
    "papier_peint_lambris": {
      "nom": "Papier peint lambris de pin",
      "icone": "🧻‍🟦",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "lambris"
    },
    "ensemble_chalet": {
      "nom": "Ensemble chalet de montagne",
      "icone": "🏔‍🟧",
      "prix": 220,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "contenu": { "chalet_lit": 1, "chalet_chevet": 1, "chalet_tapis": 1, "chalet_tableau": 1, "sol_meleze": 24, "papier_peint_lambris": 1 }
    },
    "cottage_lit": {
      "nom": "Lit de cottage",
      "icone": "🛏‍🟧",
      "prix": 80,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "cottage_chevet": {
      "nom": "Chevet de cottage",
      "icone": "🛋‍🟧",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "cottage_tapis": {
      "nom": "Tapis aux roses",
      "icone": "🧶‍🟧",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "cottage_tableau": {
      "nom": "Tableau : le jardin du cottage",
      "icone": "🖼‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "sol_blanchi": {
      "nom": "Plancher blanchi",
      "icone": "🤍‍🟥",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 24
    },
    "papier_peint_roses": {
      "nom": "Papier peint roses anglaises",
      "icone": "🧻‍⬛",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "roses"
    },
    "ensemble_cottage": {
      "nom": "Ensemble cottage anglais",
      "icone": "🌹‍🟦",
      "prix": 220,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "contenu": { "cottage_lit": 1, "cottage_chevet": 1, "cottage_tapis": 1, "cottage_tableau": 1, "sol_blanchi": 24, "papier_peint_roses": 1 }
    },
    "mer_lit": {
      "nom": "Lit de bord de mer",
      "icone": "🛏‍🟩",
      "prix": 80,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "mer_chevet": {
      "nom": "Chevet de bord de mer",
      "icone": "🛋‍🟨",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "mer_tapis": {
      "nom": "Tapis de jute",
      "icone": "🧶‍🟨",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "mer_tableau": {
      "nom": "Tableau : le phare",
      "icone": "🗼‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "sol_flotte": {
      "nom": "Plancher flotté",
      "icone": "🌊‍🟧",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 24
    },
    "papier_peint_vagues": {
      "nom": "Papier peint vagues",
      "icone": "🧻‍⬜",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "vagues"
    },
    "ensemble_mer": {
      "nom": "Ensemble bord de mer",
      "icone": "🐚‍🟧",
      "prix": 220,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "contenu": { "mer_lit": 1, "mer_chevet": 1, "mer_tapis": 1, "mer_tableau": 1, "sol_flotte": 24, "papier_peint_vagues": 1 }
    },
    "fee_lit": {
      "nom": "Lit féerique",
      "icone": "🛏‍🟨",
      "prix": 80,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fee_chevet": {
      "nom": "Chevet féerique",
      "icone": "🍄‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fee_tapis": {
      "nom": "Tapis arc-en-ciel",
      "icone": "🌈‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "fee_tableau": {
      "nom": "Tableau : la licorne",
      "icone": "🦄‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "sol_pastel": {
      "nom": "Parquet pastel",
      "icone": "🍬‍🟥",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "lot": 24
    },
    "papier_peint_nuages": {
      "nom": "Papier peint nuages et étoiles",
      "icone": "🧻‍🟪",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "papier": "nuages"
    },
    "ensemble_fee": {
      "nom": "Ensemble chambre d'enfant féerique",
      "icone": "🧚‍🟥",
      "prix": 220,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true,
      "contenu": { "fee_lit": 1, "fee_chevet": 1, "fee_tapis": 1, "fee_tableau": 1, "sol_pastel": 24, "papier_peint_nuages": 1 }
    },
    "sapin_noel": {
      "nom": "Sapin de Noël",
      "icone": "🎄‍🟥",
      "prix": 120,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "couronne_noel": {
      "nom": "Couronne de Noël",
      "icone": "🎀‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "bonhomme_neige": {
      "nom": "Bonhomme de neige",
      "icone": "⛄‍🟥",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "citrouille_halloween": {
      "nom": "Citrouille sculptée",
      "icone": "🎃‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "tas_citrouilles": {
      "nom": "Tas de citrouilles",
      "icone": "🎃‍🟧",
      "prix": 70,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "panier_oeufs": {
      "nom": "Panier d'œufs peints",
      "icone": "🧺‍🟨",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "oeuf_geant": {
      "nom": "Œuf de Pâques géant",
      "icone": "🥚‍🟥",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "boutique": true
    },
    "pergola": {
      "nom": "Pergola fleurie",
      "icone": "🌸‍🟧",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "bac_lavande": {
      "nom": "Bac de lavande",
      "icone": "🪻‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "retire": true
    },
    "bac_carre": {
      "nom": "Bac carré",
      "icone": "🪴‍🟫",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "bac_rond": {
      "nom": "Bac rond",
      "icone": "🪴‍⭕",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "bac_long": {
      "nom": "Bac long",
      "icone": "🪴‍➖",
      "prix": 90,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "ruche": { "nom": "Ruche", "icone": "🐝‍🟥", "prix": 200, "mangeable": false, "categorie": "matériau", "rachetable": false, "invendable": true },
    "candelabre": { "nom": "Réverbère", "icone": "🏮‍🔩", "prix": 30, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte": { "nom": "Porte", "icone": "🚪", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_chene": { "nom": "Porte en chêne", "icone": "🚪‍🟤", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_vitree": { "nom": "Porte vitrée", "icone": "🚪‍🪟", "prix": 20, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_grange": { "nom": "Porte de grange", "icone": "🚪‍🟥", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_bleue": { "nom": "Porte bleue", "icone": "🚪‍🟦", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_fer": { "nom": "Porte en fer", "icone": "🚪‍⬛", "prix": 22, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_ecurie": { "nom": "Porte d'écurie", "icone": "🚪‍🟩", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "porte_blanche": { "nom": "Porte blanche", "icone": "🚪‍⬜", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "paillasse": { "nom": "Paillasse", "icone": "🛏‍🟫", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "boite_nourriture": { "nom": "Boîte à nourriture", "icone": "🧺‍🟩", "prix": 6, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "boite_aux_lettres": {
      "nom": "Boîte aux lettres",
      "icone": "📫‍🟥",
      "prix": 4,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "pont_planches": {
      "nom": "Pont de planches",
      "icone": "🌉‍🟥",
      "prix": 4,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "rails": {
      "nom": "Rails",
      "icone": "🛤‍🟧",
      "prix": 6,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "village": true,
      "retire": true
    },
    "coffre_commun": {
      "nom": "Coffre commun",
      "icone": "🧰‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "comptoir_port": { "nom": "Comptoir du port", "icone": "⚓‍🟥", "prix": 40, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "panneau_village": {
      "nom": "Panneau du village",
      "icone": "🪧‍⬜",
      "prix": 4,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "quai_chargement": {
      "nom": "Quai de chargement",
      "icone": "🏗‍🟥",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "enclume_foyer": {
      "nom": "Enclume et foyer",
      "icone": "⚒‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "comptoir": { "nom": "Comptoir", "icone": "🏪‍🟥", "prix": 24, "mangeable": false, "categorie": "matériau", "rachetable": false, "village": true },
    "enseigne_forge": {
      "nom": "Enseigne du forgeron",
      "icone": "🪧‍🟦",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "scie_long": {
      "nom": "Scie de long et établi",
      "icone": "🪚‍🟥",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "four_boulanger": {
      "nom": "Four à bois et étal à pains",
      "icone": "🥖‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "cave_affinage": {
      "nom": "Cave d'affinage",
      "icone": "🧀‍🟥",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "enseigne_scierie": {
      "nom": "Enseigne du menuisier",
      "icone": "🪧‍⬛",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "enseigne_boulangerie": {
      "nom": "Enseigne du boulanger",
      "icone": "🪧‍🟧",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "enseigne_fromagerie": {
      "nom": "Enseigne du fromager",
      "icone": "🪧‍🟪",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "etabli_epicerie": {
      "nom": "Établi et rayons de l'épicerie",
      "icone": "🫙‍🟨",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "enseigne_epicerie": {
      "nom": "Enseigne de l'épicier",
      "icone": "🪧‍🔴",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "faisselle": {
      "nom": "Faisselle",
      "icone": "🫙‍🟧",
      "energie": 40,
      "prix": 22,
      "mangeable": true,
      "categorie": "produit",
      "bonheur": 3,
      "rachetable": false,
      "village": true
    },
    "tomme_cave": {
      "nom": "Tomme de cave",
      "icone": "🧀‍🟧",
      "energie": 90,
      "prix": 66,
      "mangeable": true,
      "categorie": "produit",
      "bonheur": 5,
      "rachetable": false,
      "village": true,
      "effet": { "actions": 1, "jusqua": 22 }
    },
    "clous": { "nom": "Clous", "icone": "📌‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false, "village": true },
    "charniere": {
      "nom": "Charnière",
      "icone": "🔗‍🟥",
      "prix": 10,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "lame": { "nom": "Lame d'outil", "icone": "🔪‍🟥", "prix": 22, "mangeable": false, "categorie": "matériau", "rachetable": false, "village": true },
    "rouet_metier": {
      "nom": "Rouet et métier à tisser",
      "icone": "🧶‍🟩",
      "prix": 36,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "enseigne_mercerie": {
      "nom": "Enseigne de la mercerie",
      "icone": "🪧‍🟫",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true
    },
    "fil": { "nom": "Fil de laine", "icone": "🪢‍🟥", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false, "village": true },
    "brouette": {
      "nom": "Brouette",
      "icone": "🛒‍🟧",
      "prix": 12,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true,
      "retire": true
    },
    "charrette": {
      "nom": "Charrette",
      "icone": "🛞‍🟥",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "village": true,
      "retire": true
    },
    "lavoir": {
      "nom": "Lavoir",
      "icone": "🧺‍🟥",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "village": true
    },
    "kiosque": {
      "nom": "Kiosque",
      "icone": "🎶‍🟥",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "village": true
    },
    "fontaine_village": {
      "nom": "Fontaine du village",
      "icone": "⛲‍🟦",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "village": true
    },
    "four_commun": {
      "nom": "Four commun",
      "icone": "🔥‍🟩",
      "prix": 0,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true,
      "village": true
    },
    "casque_lampe": { "nom": "Casque à lampe", "icone": "⛑‍💡", "prix": 30, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "chapeau_paille": { "nom": "Chapeau de paille", "icone": "👒‍🌾", "prix": 6, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "bottes": { "nom": "Bottes de marche", "icone": "👢‍🟫", "prix": 10, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "gants_travail": { "nom": "Gants de travail", "icone": "🧤‍🟫", "prix": 14, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "tablier": { "nom": "Tablier de jardinier", "icone": "🥼‍🌱", "prix": 8, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "salopette": { "nom": "Salopette solide", "icone": "👖‍🔧", "prix": 34, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "coffre": { "nom": "Coffre", "icone": "🧰", "prix": 30, "mangeable": false, "categorie": "matériau", "rachetable": false, "invendable": true },
    "coffre_construction": {
      "nom": "Coffre de construction",
      "icone": "🧰‍🟧",
      "prix": 60,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "gestionnaire_coffres": {
      "nom": "Gestionnaire de coffres",
      "icone": "🗄‍🟩",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "pupitre_chef": {
      "nom": "Pupitre du chef",
      "icone": "📖‍🟧",
      "prix": 50,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "tente": { "nom": "Tente", "icone": "⛺", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "lanterne_tempete": { "nom": "Lanterne-tempête", "icone": "🪔", "prix": 14, "mangeable": false, "categorie": "équipement", "rachetable": false },
    "sac_petit": {
      "nom": "Petit sac à provisions",
      "icone": "🎒‍🌿",
      "prix": 5,
      "mangeable": false,
      "categorie": "équipement",
      "rachetable": false,
      "retire": true
    },
    "sac_grand": {
      "nom": "Grand sac à provisions",
      "icone": "🎒‍🧶",
      "prix": 20,
      "mangeable": false,
      "categorie": "équipement",
      "rachetable": false,
      "retire": true
    },
    "refrigerateur": { "nom": "Réfrigérateur", "icone": "🧊‍🟥", "prix": 120, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_chaise": { "nom": "Chaise", "icone": "🪑‍🟥", "prix": 7, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_table": { "nom": "Table", "icone": "🍽‍🟧", "prix": 22, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tapis_1": { "nom": "Tapis tressé", "icone": "🧺‍🟧", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tapis_2": { "nom": "Tapis rouge", "icone": "🟥‍🟥", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tapis_3": { "nom": "Tapis bleu", "icone": "🟦‍🟥", "prix": 15, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_lit_adulte": { "nom": "Lit adulte", "icone": "🛏‍🟦", "prix": 30, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_lit_enfant": { "nom": "Lit enfant", "icone": "🛏‍🟪", "prix": 22, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_chevet": { "nom": "Table de chevet", "icone": "🗄‍🟥", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_canape": { "nom": "Canapé", "icone": "🛋‍🟩", "prix": 37, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_table_basse": { "nom": "Table basse", "icone": "☕‍🟥", "prix": 15, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "tableau_liege": { "nom": "Tableau en liège", "icone": "📌‍🟥", "prix": 40, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "tableau_ardoise": { "nom": "Tableau noir", "icone": "🧑‍🟥", "prix": 40, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "piano_droit": { "nom": "Piano droit", "icone": "🎹‍🟥", "prix": 120, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "grainetier": { "nom": "Grainetier", "icone": "🗄‍🟨", "prix": 60, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tableau_1": {
      "nom": "Tableau : la ferme",
      "icone": "🖼‍🟧",
      "prix": 11,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tableau_2": {
      "nom": "Tableau : le bouquet",
      "icone": "💐‍🟥",
      "prix": 13,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tableau_3": { "nom": "Tableau : la mer", "icone": "🌊‍🟥", "prix": 17, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_buffet": { "nom": "Buffet vaisselier", "icone": "🍽‍🟥", "prix": 35, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_commode": { "nom": "Commode", "icone": "🗄‍🟧", "prix": 28, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_armoire_chene": {
      "nom": "Armoire de chêne",
      "icone": "🚪‍🟧",
      "prix": 40,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_armoire_peinte": {
      "nom": "Armoire peinte",
      "icone": "🚪‍🟨",
      "prix": 45,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_armoire_glace": {
      "nom": "Armoire à glace",
      "icone": "🪞‍🟥",
      "prix": 32,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_cuisine_porte": {
      "nom": "Bas de cuisine à porte",
      "icone": "🍞‍🟥",
      "prix": 12,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_cuisine_tiroirs": {
      "nom": "Bas de cuisine à tiroirs",
      "icone": "🥄‍🟥",
      "prix": 14,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_cuisine_sauge": {
      "nom": "Bas de cuisine vitré",
      "icone": "🍵‍🟥",
      "prix": 18,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_poubelle": { "nom": "Poubelle", "icone": "🗑‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_bibliotheque": {
      "nom": "Bibliothèque étroite",
      "icone": "📚‍🟥",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bibliotheque_vitree": {
      "nom": "Bibliothèque vitrée",
      "icone": "📚‍🟧",
      "prix": 42,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_lampadaire": { "nom": "Lampadaire", "icone": "💡‍🟥", "prix": 11, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_coffre_jouets": {
      "nom": "Coffre à jouets",
      "icone": "🧸‍🟥",
      "prix": 15,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_plante_ficus": { "nom": "Ficus", "icone": "🌳‍🟥", "prix": 9, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_monstera": { "nom": "Monstera", "icone": "🪴‍🟧", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_sansevieria": {
      "nom": "Sansevière",
      "icone": "🌿‍🟧",
      "prix": 6,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_plante_cactus": { "nom": "Cactus cierge", "icone": "🌵‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_fougere": { "nom": "Fougère", "icone": "🌿‍🟥", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_palmier": {
      "nom": "Palmier kentia",
      "icone": "🌴‍🟥",
      "prix": 12,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_plante_citronnier": {
      "nom": "Citronnier",
      "icone": "🍋‍🟥",
      "prix": 15,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_plante_orchidee": { "nom": "Orchidée", "icone": "🌸‍🟥", "prix": 9, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_aloe": { "nom": "Aloe vera", "icone": "🪴‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_bonsai": { "nom": "Bonsaï", "icone": "🌲‍🟥", "prix": 18, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tabouret": { "nom": "Tabouret", "icone": "🪑‍🟩", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_table_bancs": { "nom": "Table à bancs", "icone": "🍽‍🟩", "prix": 28, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_table_taverne": {
      "nom": "Table de taverne",
      "icone": "🍽‍🟦",
      "prix": 30,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_ronde": {
      "nom": "Table ronde et ses chaises",
      "icone": "🍽‍🟪",
      "prix": 28,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_garnie": {
      "nom": "Étagère garnie",
      "icone": "📚‍🟨",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_buffet_chaud": { "nom": "Buffet chaud", "icone": "🧱‍🟩", "prix": 22, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_portemanteau": { "nom": "Portemanteau", "icone": "🧥‍🟥", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plan_travail": {
      "nom": "Plan de travail",
      "icone": "🔪‍🟧",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_bocaux": {
      "nom": "Étagère à bocaux",
      "icone": "🏺‍🟧",
      "prix": 15,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_ustensiles": {
      "nom": "Ustensiles suspendus",
      "icone": "🍳‍🟧",
      "prix": 10,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_pile_buches": { "nom": "Pile de bûches", "icone": "🪓‍🟥", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tas_buches": { "nom": "Tas de bûches", "icone": "🪓‍🟧", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_sacs_farine": { "nom": "Sacs de farine", "icone": "🛍‍🟥", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tonneau": { "nom": "Barrique", "icone": "🛢‍🟩", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tonneau_robinet": {
      "nom": "Tonneau à robinet",
      "icone": "🛢‍🟦",
      "prix": 11,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_fontaine_eau": { "nom": "Fontaine à eau", "icone": "🚰‍🟥", "prix": 15, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_marmite": { "nom": "Marmite", "icone": "🪣‍🟥", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_ardoise_menu": { "nom": "Ardoise du menu", "icone": "📋‍🟥", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_menu_mural": { "nom": "Menu mural", "icone": "📋‍🟧", "prix": 6, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_panneau_affichage": {
      "nom": "Panneau d'affichage",
      "icone": "📌‍🟨",
      "prix": 12,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_porte_parapluies": {
      "nom": "Porte-parapluies",
      "icone": "☂‍🟥",
      "prix": 6,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tapis_long": { "nom": "Tapis long", "icone": "🧺‍🟦", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tapis_frange": {
      "nom": "Tapis à franges",
      "icone": "🧺‍🟪",
      "prix": 12,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tapis_brode": { "nom": "Tapis brodé", "icone": "🧺‍🟫", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_plante_fougere_pot": {
      "nom": "Grande fougère en pot",
      "icone": "🪴‍🟩",
      "prix": 10,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_plante_palme_pot": {
      "nom": "Petit palmier en pot",
      "icone": "🪴‍🟦",
      "prix": 8,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tonneau_fleuri": {
      "nom": "Tonneau fleuri",
      "icone": "🌸‍🟨",
      "prix": 11,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tonneau_fleuri_mauve": {
      "nom": "Tonneau fleuri mauve",
      "icone": "🌸‍🟩",
      "prix": 11,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_fanions": { "nom": "Guirlande de fanions", "icone": "🎏‍🟥", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_fanions_bleus": {
      "nom": "Guirlande de fanions bleus",
      "icone": "🎏‍🟧",
      "prix": 8,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bol_soupe": { "nom": "Bol de soupe", "icone": "🍜‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_bol_soupe_tomate": {
      "nom": "Bol de soupe de tomate",
      "icone": "🍜‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bol_veloute": { "nom": "Bol de velouté", "icone": "🍜‍🟨", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_bol_porridge": { "nom": "Bol de porridge", "icone": "🍜‍🟩", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_assiette_salade": {
      "nom": "Assiette de salade",
      "icone": "🍽‍🟫",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_assiette_omelette": {
      "nom": "Assiette d'omelette",
      "icone": "🍳‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_chope_bois": { "nom": "Chope de bois", "icone": "🥤‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tasse_bois": { "nom": "Tasse de bois", "icone": "🫖‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tasse": { "nom": "Tasse", "icone": "🫖‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_gobelet": { "nom": "Gobelet", "icone": "🥤‍🟨", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_lanterne_table": {
      "nom": "Petite lanterne",
      "icone": "🏮‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_lanterne_cuivre": {
      "nom": "Lanterne de cuivre",
      "icone": "🏮‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bougeoirs": { "nom": "Bougeoirs", "icone": "🕯‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_mortier": { "nom": "Mortier et pilon", "icone": "🥥‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_corbeille_pain": {
      "nom": "Corbeille de pain",
      "icone": "🧺‍⬛",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_caisse": { "nom": "Caisse enregistreuse", "icone": "🧾‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_chopes_biere": { "nom": "Chopes de bière", "icone": "🍻‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_planche_pain": { "nom": "Planche à pain", "icone": "🥨‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_pains_planche": {
      "nom": "Pains sur leur planche",
      "icone": "🫓‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_billard": { "nom": "Billard", "icone": "🎱‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_canape_coussins": {
      "nom": "Canapé à coussins",
      "icone": "🛋‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_basse_jeux": {
      "nom": "Table basse aux échecs",
      "icone": "♟‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_panneau_liege": {
      "nom": "Panneau de liège",
      "icone": "📌‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_guirlande_ampoules": {
      "nom": "Guirlande d'ampoules",
      "icone": "💡‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_jeux": {
      "nom": "Étagère de livres et de jeux",
      "icone": "📚‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_boite_jeux": {
      "nom": "Boîte de jeux",
      "icone": "🎲‍🟧",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "meuble_table_echecs": {
      "nom": "Table d'échecs et ses chaises",
      "icone": "♟‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_cible_flechettes": {
      "nom": "Cible de fléchettes",
      "icone": "🎯‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_ardoise_scores": {
      "nom": "Ardoise des scores",
      "icone": "📋‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bar_cafe": { "nom": "Coin café", "icone": "🫗‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_fanions_couleurs": {
      "nom": "Fanions de couleurs",
      "icone": "🎏‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_paillasson": { "nom": "Paillasson", "icone": "🎌‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_gramophone": { "nom": "Gramophone", "icone": "📻‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_guitare": { "nom": "Guitare", "icone": "🎸‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_porte_queues": {
      "nom": "Porte-queues de billard",
      "icone": "🎱‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_jeux_societe": { "nom": "Jeux de société", "icone": "🎲‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tasses_cafe": { "nom": "Tasses à café", "icone": "🍵‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_mug": { "nom": "Grande tasse", "icone": "🧉‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_papiers": { "nom": "Papiers", "icone": "📄‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_lettres": { "nom": "Lettres", "icone": "✉‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_abreuvoir": { "nom": "Abreuvoir", "icone": "🛁‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_bottes_foin": { "nom": "Bottes de foin", "icone": "🐄‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_botte_foin": { "nom": "Botte de foin", "icone": "🐐‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_sacs_grain": { "nom": "Sacs de grain", "icone": "🛍‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tonneau_grain": {
      "nom": "Tonneau de grain",
      "icone": "🛢‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_seau_eau": { "nom": "Seau d'eau", "icone": "🪣‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_fourche": { "nom": "Fourche", "icone": "🔱‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_balai": { "nom": "Balai de paille", "icone": "🧹‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_tabouret_traite": {
      "nom": "Tabouret de traite",
      "icone": "🪑‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bidons_lait": { "nom": "Bidons de lait", "icone": "🍼‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_lanterne_etable": {
      "nom": "Lanterne d'étable",
      "icone": "🏮‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_fer_cheval": { "nom": "Fer à cheval", "icone": "🐴‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_panier_oeufs_frais": {
      "nom": "Panier d'œufs frais",
      "icone": "🪺‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_perchoir": { "nom": "Perchoir", "icone": "🐔‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_parc_poussins": {
      "nom": "Parc à poussins",
      "icone": "🐣‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_abreuvoir_volaille": {
      "nom": "Abreuvoir à volaille",
      "icone": "🧃‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_auge_grain": { "nom": "Auge à grain", "icone": "🌽‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_sacs_aliment": { "nom": "Sacs d'aliment", "icone": "🛍‍🟨", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_panier_grain": { "nom": "Panier de grain", "icone": "🧺‍⬜", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_four_pain": { "nom": "Four à pain", "icone": "🍞‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_comptoir_vitre_pain": {
      "nom": "Comptoir vitré à pains",
      "icone": "🥐‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_pain": { "nom": "Étagère à pain", "icone": "🥖‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_etabli_petrissage": {
      "nom": "Établi de pétrissage",
      "icone": "🫓‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_petrin_bois": { "nom": "Pétrin en bois", "icone": "🥣‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_rack_baguettes": {
      "nom": "Panier à baguettes",
      "icone": "🥖‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_meuble_farines": {
      "nom": "Meuble à farines",
      "icone": "🌾‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_presentoir_viennoiseries": {
      "nom": "Présentoir à viennoiseries",
      "icone": "🥐‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_banc_attente": { "nom": "Banc d'attente", "icone": "🪑‍🟪", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_chevalet_menu": {
      "nom": "Chevalet du menu",
      "icone": "📋‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_comptoir_mesurer": {
      "nom": "Comptoir à mesurer",
      "icone": "📏‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_portant_vetements": {
      "nom": "Portant à vêtements",
      "icone": "👗‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_tissus": {
      "nom": "Étagère à tissus",
      "icone": "🧶‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_meuble_bobines": {
      "nom": "Meuble à bobines",
      "icone": "🧵‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_couture": {
      "nom": "Table de couture",
      "icone": "🪡‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_mannequin_couture": {
      "nom": "Mannequin de couture",
      "icone": "👚‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_cabine_essayage": {
      "nom": "Cabine d'essayage",
      "icone": "🚪‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_miroir_psyche": { "nom": "Miroir psyché", "icone": "🪞‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_presentoir_chapeaux": {
      "nom": "Présentoir à chapeaux",
      "icone": "👒‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_laines": {
      "nom": "Étagère à laines",
      "icone": "🧶‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etabli_menuisier": {
      "nom": "Établi de menuisier",
      "icone": "🪚‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_sciage": { "nom": "Table de sciage", "icone": "🪚‍🟩", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_rack_planches": {
      "nom": "Rack à planches",
      "icone": "🪵‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_armoire_sculptee": {
      "nom": "Armoire sculptée",
      "icone": "🗄‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_bois_massif": {
      "nom": "Table en bois massif",
      "icone": "🪵‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_chaise_artisan": {
      "nom": "Chaise d'artisan",
      "icone": "🪑‍🟫",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_buffet_chene": { "nom": "Buffet en chêne", "icone": "🗄‍🟪", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_ratelier_outils": {
      "nom": "Râtelier à outils",
      "icone": "🔨‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_poste_tournage": { "nom": "Tour à bois", "icone": "⚙‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_coffre_chantier": {
      "nom": "Coffre de chantier",
      "icone": "🧰‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_fourneau_forge": {
      "nom": "Fourneau de forge",
      "icone": "🔥‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_enclume_billot": {
      "nom": "Enclume sur billot",
      "icone": "⚒‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_grand_soufflet": {
      "nom": "Grand soufflet",
      "icone": "💨‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etabli_etau": { "nom": "Établi à étau", "icone": "🔧‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_bac_trempe": { "nom": "Bac de trempe", "icone": "💧‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_support_outils": {
      "nom": "Support à outils",
      "icone": "🔨‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_coffre_charbon": {
      "nom": "Coffre à charbon",
      "icone": "⚫‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_lingots": {
      "nom": "Étagère à lingots",
      "icone": "🪙‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bureau_maitre": {
      "nom": "Bureau du maître",
      "icone": "📝‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tableau_noir": {
      "nom": "Tableau noir mural",
      "icone": "✏‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_pupitre_ecolier": {
      "nom": "Pupitre d'écolier",
      "icone": "✏‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_banc_bois": { "nom": "Banc d'école", "icone": "🪑‍⬛", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_bibliotheque_scolaire": {
      "nom": "Bibliothèque scolaire",
      "icone": "📚‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_casiers_ardoises": {
      "nom": "Casiers à ardoises",
      "icone": "🗃‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_lecture": {
      "nom": "Table de lecture",
      "icone": "📖‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_support_carte": { "nom": "Carte et globe", "icone": "🌍‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_porte_manteaux": {
      "nom": "Portemanteau d'école",
      "icone": "🧥‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_poele_bois": { "nom": "Poêle à bois", "icone": "🔥‍🟫", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_meuble_grainier": {
      "nom": "Meuble à tiroirs de graines",
      "icone": "🌱‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_bocaux_graines": {
      "nom": "Étagère à bocaux de graines",
      "icone": "🫙‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_comptoir_pesee": {
      "nom": "Comptoir de pesée",
      "icone": "⚖‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_presentoir_sachets": {
      "nom": "Présentoir à sachets",
      "icone": "🌻‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_germination": {
      "nom": "Table de germination",
      "icone": "🌿‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_culture": {
      "nom": "Étagère de culture",
      "icone": "🪴‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bureau_botanique": {
      "nom": "Bureau de botaniste",
      "icone": "🔬‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_palette_sacs": {
      "nom": "Palette de sacs de graines",
      "icone": "🌾‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_support_sechage": {
      "nom": "Séchoir à plantes",
      "icone": "🌿‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_chariot_graines": {
      "nom": "Chariot à graines",
      "icone": "🛒‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_etagere_affinage": {
      "nom": "Étagère d'affinage",
      "icone": "🧀‍🟨",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_comptoir_vitre_fromage": {
      "nom": "Comptoir vitré à fromages",
      "icone": "🧀‍🟩",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_presse_fromage": {
      "nom": "Presse à fromage",
      "icone": "🧀‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_baratte": { "nom": "Baratte à beurre", "icone": "🧈‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_rack_bidons": {
      "nom": "Rack à bidons de lait",
      "icone": "🥛‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_egouttage": {
      "nom": "Table d'égouttage",
      "icone": "🧀‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_vaisselier": { "nom": "Vaisselier", "icone": "🍽‍⬛", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_niche_fromages": {
      "nom": "Niche à fromages",
      "icone": "🧀‍🟫",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_presentoir_paniers": {
      "nom": "Présentoir à paniers",
      "icone": "📦‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_banc_degustation": {
      "nom": "Banc de dégustation",
      "icone": "🪑‍⬜",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bureau_maire": { "nom": "Bureau du maire", "icone": "🏛‍🟥", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_fauteuil_maire": {
      "nom": "Fauteuil du maire",
      "icone": "💺‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_table_conseil": {
      "nom": "Table du conseil",
      "icone": "🏛‍🟧",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_pupitre_discours": {
      "nom": "Pupitre de discours",
      "icone": "🎤‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_meuble_archives": {
      "nom": "Meuble d'archives",
      "icone": "🗄‍🟫",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_bibliotheque_actes": {
      "nom": "Bibliothèque des actes",
      "icone": "📚‍🟪",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_comptoir_accueil": {
      "nom": "Comptoir d'accueil",
      "icone": "🛎‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_tableau_affichage": {
      "nom": "Tableau d'affichage",
      "icone": "📌‍🟦",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "meuble_banc_public": { "nom": "Banc du public", "icone": "💺‍🟧", "prix": 5, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meuble_vitrine_honneur": {
      "nom": "Vitrine d'honneur",
      "icone": "🏆‍🟥",
      "prix": 5,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false
    },
    "four_pierre": { "nom": "Four de pierre", "icone": "🔥‍🟦", "prix": 20, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mortier": { "nom": "Mortier et pilon", "icone": "⚱‍🟥", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "nichoir": { "nom": "Nichoir", "icone": "🪺‍🟥", "prix": 10, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mangeoire": { "nom": "Mangeoire", "icone": "🛶‍🟥", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "ratelier": { "nom": "Râtelier", "icone": "🌾‍🪜", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "tissu": { "nom": "Tissu de laine", "icone": "🧵", "prix": 18, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "corde": { "nom": "Corde", "icone": "➰", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "poteau_attache": { "nom": "Poteau d'attache", "icone": "🪵‍🔗", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "bac_semis": { "nom": "Bac à semis", "icone": "🎍‍🟥", "prix": 20, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "bloc_silo": { "nom": "Bloc de silo", "icone": "🗃‍🟥", "prix": 7, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "meule": { "nom": "Meule", "icone": "🪨‍⚙️", "prix": 24, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "entonnoir": { "nom": "Entonnoir", "icone": "🔻‍🟥", "prix": 6, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "botteleuse": { "nom": "Botteleuse", "icone": "⚙️‍🌾", "prix": 20, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "distributeur": { "nom": "Distributeur de grain", "icone": "🌾‍⚙️", "prix": 18, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mangeoire_grain": { "nom": "Mangeoire à grain", "icone": "🌾‍🛶", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "convoyeur": { "nom": "Convoyeur", "icone": "🛤‍🟥", "prix": 3, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "reservoir": { "nom": "Réservoir", "icone": "🛢‍🟥", "prix": 18, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "pressoir": { "nom": "Presse", "icone": "🗜‍🟥", "prix": 18, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "centrifugeuse": { "nom": "Centrifugeuse", "icone": "🌀‍🟥", "prix": 24, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "mixeur": { "nom": "Mixeur", "icone": "🥤‍🟥", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "chaudron": { "nom": "Chaudron", "icone": "🍲‍🟥", "prix": 22, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "tonneau": { "nom": "Tonneau", "icone": "🛢‍🟧", "prix": 14, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "ensacheuse": { "nom": "Ensacheuse", "icone": "🫙‍🟥", "prix": 16, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "tonnelet": { "nom": "Tonnelet", "icone": "🛢️‍🧀", "prix": 12, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "bac_compost": { "nom": "Bac à compost", "icone": "🪵‍🍂", "prix": 8, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "engrais": { "nom": "Engrais", "icone": "🟫‍✨", "prix": 5, "mangeable": false, "categorie": "matériau", "comptoir": true },
    "pomme_de_pin": { "nom": "Pomme de pin", "icone": "🌲‍🟤", "prix": 1, "mangeable": false, "categorie": "graine", "rachetable": false },
    "gland": { "nom": "Gland", "icone": "🌳‍🟤", "prix": 1, "mangeable": false, "categorie": "graine", "rachetable": false },
    "jeune_pommier": { "nom": "Jeune pommier", "icone": "🌱‍🍎", "prix": 40, "mangeable": false, "categorie": "graine", "arbre": "pommier" },
    "jeune_poirier": { "nom": "Jeune poirier", "icone": "🌱‍🍐", "prix": 40, "mangeable": false, "categorie": "graine", "arbre": "poirier" },
    "jeune_cerisier": { "nom": "Jeune cerisier", "icone": "🌱‍🍒", "prix": 50, "mangeable": false, "categorie": "graine", "arbre": "cerisier" },
    "jeune_abricotier": { "nom": "Jeune abricotier", "icone": "🌱‍🟠", "prix": 45, "mangeable": false, "categorie": "graine", "arbre": "abricotier" },
    "jeune_pecher": { "nom": "Jeune pêcher", "icone": "🌱‍🍑", "prix": 45, "mangeable": false, "categorie": "graine", "arbre": "pecher" },
    "puits_pierre": { "nom": "Puits de pierre", "icone": "🪣‍🧱", "prix": 20, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "panneau_solaire": { "nom": "Panneau solaire", "icone": "☀‍🟦", "prix": 40, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "batterie": { "nom": "Batterie", "icone": "🔋‍🔩", "prix": 40, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "escalier": { "nom": "Escalier", "icone": "🪜‍🟥", "prix": 20, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "asperseur": { "nom": "Asperseur", "icone": "⛲‍🟪", "prix": 240, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "station_arrosage": {
      "nom": "Station d'arrosage",
      "icone": "⛲‍🟫",
      "prix": 90,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "cuisiniere": { "nom": "Cuisinière", "icone": "🍳‍🟥", "prix": 24, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "ammonite": {
      "nom": "Ammonite fossile",
      "icone": "🪨‍🐚",
      "prix": 6,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "montagne"
    },
    "trilobite": {
      "nom": "Trilobite fossile",
      "icone": "🪨‍🪲",
      "prix": 6,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "montagne"
    },
    "quartz": {
      "nom": "Cristal de quartz",
      "icone": "💎‍🟥",
      "prix": 4,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "montagne"
    },
    "amethyste": {
      "nom": "Améthyste",
      "icone": "💎‍🟣",
      "prix": 7,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "montagne"
    },
    "coquille": {
      "nom": "Coquille Saint-Jacques",
      "icone": "🐚‍🟥",
      "prix": 3,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "plage"
    },
    "bulot": { "nom": "Bulot", "icone": "🐌", "prix": 2, "mangeable": false, "categorie": "produit", "rachetable": false, "trouvaille": "plage" },
    "corail": {
      "nom": "Branche de corail",
      "icone": "🪸",
      "prix": 5,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "plage"
    },
    "perle": { "nom": "Perle", "icone": "🦪", "prix": 12, "mangeable": false, "categorie": "produit", "rachetable": false, "trouvaille": "plage" },
    "herbes_montagne": {
      "nom": "Herbes de montagne",
      "icone": "🌿‍🏔️",
      "prix": 2,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "trouvaille": "montagne"
    },
    "minerai_fer": {
      "nom": "Minerai de fer",
      "icone": "🪨‍🔩",
      "prix": 2,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "minerai_cuivre": {
      "nom": "Minerai de cuivre",
      "icone": "🪨‍🟠",
      "prix": 3,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "minerai_or": {
      "nom": "Minerai d'or",
      "icone": "🪨‍🟡",
      "prix": 6,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "minerai_platine": {
      "nom": "Minerai de platine",
      "icone": "🪨‍⚪",
      "prix": 10,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "lingot_fer": {
      "nom": "Lingot de fer",
      "icone": "🧈‍🔩",
      "prix": 15,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "lingot_cuivre": {
      "nom": "Lingot de cuivre",
      "icone": "🧈‍🟠",
      "prix": 20,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "lingot_or": {
      "nom": "Lingot d'or",
      "icone": "🧈‍🟡",
      "prix": 35,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "pomme_doree": {
      "nom": "Pomme dorée",
      "icone": "🍎‍✨",
      "prix": 200,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "lingot_platine": {
      "nom": "Lingot de platine",
      "icone": "🧈‍⚪",
      "prix": 55,
      "mangeable": false,
      "categorie": "matériau",
      "rachetable": false,
      "invendable": true
    },
    "oignon": { "nom": "Oignon", "icone": "🧅", "energie": 6, "prix": 1, "mangeable": true, "categorie": "légume" },
    "graine_oignon": { "nom": "Graines d'oignon", "icone": "🌱‍🧅", "prix": 1, "mangeable": false, "categorie": "graine" },
    "ail": { "nom": "Ail", "icone": "🧄", "energie": 6, "prix": 2, "mangeable": true, "categorie": "légume" },
    "poivron": { "nom": "Poivron", "icone": "🫑", "energie": 7, "prix": 2, "mangeable": true, "categorie": "légume" },
    "graine_poivron": { "nom": "Graines de poivron", "icone": "🌱‍🫑", "prix": 1, "mangeable": false, "categorie": "graine" },
    "epinard": { "nom": "Épinard", "icone": "🥬", "energie": 5, "prix": 1, "mangeable": true, "categorie": "légume" },
    "graine_epinard": { "nom": "Graines d'épinard", "icone": "🌱‍🥬", "prix": 1, "mangeable": false, "categorie": "graine" },
    "fraise": { "nom": "Fraise", "icone": "🍓", "energie": 5, "prix": 2, "mangeable": true, "categorie": "fruit" },
    "raisin": { "nom": "Raisin", "icone": "🍇", "energie": 6, "prix": 3, "mangeable": true, "categorie": "fruit" },
    "ail_ours": { "nom": "Ail des ours", "icone": "🌿‍🟨", "energie": 5, "prix": 5, "mangeable": true, "categorie": "légume", "rachetable": false },
    "salicorne": { "nom": "Salicorne", "icone": "🌱‍🟨", "energie": 5, "prix": 5, "mangeable": true, "categorie": "légume", "rachetable": false },
    "graine_fraise": { "nom": "Graines de fraise", "icone": "🌱‍🍓", "prix": 1, "mangeable": false, "categorie": "graine" },
    "riz": { "nom": "Riz", "icone": "🍚", "energie": 10, "prix": 1, "mangeable": true, "categorie": "légume" },
    "houblon": { "nom": "Houblon", "icone": "🌿‍🟩", "prix": 3, "mangeable": false, "categorie": "ingrédient" },
    "cacao": { "nom": "Cacao", "icone": "🍫", "prix": 8, "mangeable": false, "categorie": "ingrédient" },
    "vanille": { "nom": "Vanille", "icone": "🫘‍🟥", "prix": 15, "mangeable": false, "categorie": "ingrédient" },
    "cafe": { "nom": "Café", "icone": "☕", "prix": 6, "mangeable": false, "categorie": "ingrédient" },
    "viande_boeuf": {
      "nom": "Viande de bœuf",
      "icone": "🍖",
      "energie": 38,
      "prix": 10,
      "mangeable": true,
      "categorie": "produit",
      "rachetable": false,
      "retire": true
    },
    "viande_volaille": {
      "nom": "Viande de volaille",
      "icone": "🍗",
      "energie": 14,
      "prix": 6,
      "mangeable": true,
      "categorie": "produit",
      "rachetable": false,
      "retire": true
    },
    "lait": { "nom": "Lait", "icone": "🥛", "energie": 16, "prix": 4, "mangeable": true, "categorie": "produit" },
    "lait_alpage": {
      "nom": "Lait d'alpage",
      "icone": "🥛‍🏔️",
      "energie": 18,
      "prix": 12,
      "mangeable": true,
      "categorie": "produit",
      "rachetable": false
    },
    "paille": { "nom": "Paille", "icone": "🪹‍🟥", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "poisson": { "nom": "Poisson", "icone": "🐟", "energie": 25, "prix": 4, "mangeable": true, "categorie": "produit" },
    "miel": { "nom": "Miel", "icone": "🍯", "energie": 15, "prix": 4, "mangeable": true, "categorie": "produit" },
    "croissant": {
      "nom": "Croissant",
      "icone": "🥐",
      "energie": 22,
      "prix": 5,
      "mangeable": true,
      "categorie": "produit",
      "bonheur": 3,
      "rachetable": false,
      "retire": true
    },
    "pizza": {
      "nom": "Pizza",
      "icone": "🍕",
      "energie": 80,
      "prix": 18,
      "mangeable": true,
      "categorie": "produit",
      "bonheur": 5,
      "rachetable": false,
      "retire": true
    },
    "burger": {
      "nom": "Burger",
      "icone": "🍔",
      "energie": 90,
      "prix": 16,
      "mangeable": true,
      "categorie": "produit",
      "bonheur": 5,
      "rachetable": false,
      "retire": true
    },
    "frites": {
      "nom": "Frites",
      "icone": "🍟",
      "energie": 30,
      "prix": 5,
      "mangeable": true,
      "categorie": "produit",
      "bonheur": 3,
      "rachetable": false,
      "retire": true
    },
    "ordinateur": { "nom": "Ordinateur", "icone": "💻", "prix": 240, "mangeable": false, "categorie": "produit", "rachetable": false, "retire": true },
    "tomme_alpage": { "nom": "Tomme d'alpage", "icone": "🧀‍⚪", "prix": 36, "mangeable": false, "categorie": "produit", "rachetable": false },
    "mout_houblon": { "nom": "Moût de houblon", "icone": "🍺‍🟤", "prix": 13, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fromage_alpage": { "nom": "Fromage d'alpage", "icone": "🧀", "energie": 70, "prix": 47, "mangeable": true, "categorie": "produit" },
    "sucre": { "nom": "Sucre", "icone": "🍬", "energie": 10, "prix": 2, "mangeable": false, "categorie": "ingrédient" },
    "epices": { "nom": "Épices", "icone": "🌶", "energie": 0, "prix": 3, "mangeable": false, "categorie": "ingrédient" },
    "champignon": {
      "nom": "Champignon de Paris",
      "icone": "🍄‍⚪",
      "energie": 6,
      "prix": 2,
      "mangeable": true,
      "categorie": "légume",
      "rachetable": false,
      "trouvaille": "foret",
      "champignon": true
    },
    "cepe": {
      "nom": "Cèpe",
      "icone": "🍄‍🟤",
      "energie": 9,
      "prix": 4,
      "mangeable": true,
      "categorie": "légume",
      "rachetable": false,
      "champignon": true
    },
    "mousseron": {
      "nom": "Mousseron",
      "icone": "🍄‍🟠",
      "energie": 6,
      "prix": 2,
      "mangeable": true,
      "categorie": "légume",
      "rachetable": false,
      "champignon": true
    },
    "girolle": {
      "nom": "Girolle",
      "icone": "🍄‍🟡",
      "energie": 7,
      "prix": 3,
      "mangeable": true,
      "categorie": "légume",
      "rachetable": false,
      "champignon": true
    },
    "amanite": {
      "nom": "Amanite tue-mouches",
      "icone": "🍄‍🔴",
      "prix": 3,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "champignon": true
    },
    "mycene": {
      "nom": "Mycène argentée",
      "icone": "🍄‍⚫",
      "prix": 2,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "champignon": true
    },
    "entolome": {
      "nom": "Entolome bleu",
      "icone": "🍄‍🔵",
      "prix": 3,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "champignon": true
    },
    "myrtille": {
      "nom": "Myrtille",
      "icone": "🫐",
      "energie": 5,
      "prix": 2,
      "mangeable": true,
      "categorie": "fruit",
      "rachetable": false,
      "trouvaille": "foret"
    },
    "baies": { "nom": "Baies sauvages", "icone": "🍒", "energie": 5, "prix": 1, "mangeable": true, "categorie": "fruit", "rachetable": false },
    "chataigne": {
      "nom": "Châtaigne",
      "icone": "🌰",
      "energie": 13,
      "prix": 2,
      "mangeable": true,
      "categorie": "fruit",
      "rachetable": false,
      "trouvaille": "foret"
    },
    "noix_coco": {
      "nom": "Noix de coco",
      "icone": "🥥",
      "energie": 16,
      "prix": 4,
      "mangeable": true,
      "categorie": "fruit",
      "rachetable": false,
      "trouvaille": "plage"
    },
    "mures": { "nom": "Mûres", "icone": "🫐‍⚫", "energie": 5, "prix": 2, "mangeable": true, "categorie": "fruit", "rachetable": false },
    "fleur_coquelicot": { "nom": "Coquelicot", "icone": "🌺", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fleur_pavot": { "nom": "Pavot de Californie", "icone": "🏵", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fleur_tournesol": { "nom": "Tournesol", "icone": "🌻", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fleur_myosotis": { "nom": "Myosotis", "icone": "💠", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fleur_lavande": { "nom": "Lavande", "icone": "🪻", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "fleur_lupin": { "nom": "Lupin", "icone": "💮", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "hibiscus": { "nom": "Hibiscus", "icone": "🌺‍🟥", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false },
    "potion_peau_rouge": {
      "nom": "Potion rouge",
      "icone": "🧪‍🟥",
      "prix": 140,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "potionPeau": "rouge"
    },
    "potion_peau_orange": {
      "nom": "Potion orange",
      "icone": "🧪‍🟧",
      "prix": 140,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "potionPeau": "orange"
    },
    "potion_peau_jaune": {
      "nom": "Potion jaune",
      "icone": "🧪‍🟨",
      "prix": 140,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "potionPeau": "jaune"
    },
    "potion_peau_vert": {
      "nom": "Potion verte",
      "icone": "🧪‍🟩",
      "prix": 140,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "potionPeau": "vert"
    },
    "potion_peau_bleu": {
      "nom": "Potion bleue",
      "icone": "🧪‍🟦",
      "prix": 140,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "potionPeau": "bleu"
    },
    "potion_peau_violet": {
      "nom": "Potion violette",
      "icone": "🧪‍🟪",
      "prix": 140,
      "mangeable": false,
      "categorie": "produit",
      "rachetable": false,
      "potionPeau": "violet"
    },
    "colorant_rouge": { "nom": "Colorant rouge", "icone": "🔴", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "colorant_orange": { "nom": "Colorant orange", "icone": "🟠", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "colorant_jaune": { "nom": "Colorant jaune", "icone": "🟡", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "colorant_vert": { "nom": "Colorant vert", "icone": "🟢", "prix": 7, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "colorant_bleu": { "nom": "Colorant bleu", "icone": "🔵", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "colorant_violet": { "nom": "Colorant violet", "icone": "🟣", "prix": 4, "mangeable": false, "categorie": "matériau", "rachetable": false },
    "etoile_mer": { "nom": "Étoile de mer", "icone": "⭐‍🌊", "prix": 4, "mangeable": false, "categorie": "produit", "rachetable": false },
    "algues": { "nom": "Algues", "icone": "🌿‍🌊", "prix": 1, "mangeable": false, "categorie": "produit", "rachetable": false }
  },
  "BIBLIOTHEQUE": {
    "MEUBLES": ["meuble_bibliotheque", "meuble_bibliotheque_vitree"],
    "LIVRES": {
      "guides": { "objet": "livre_guides", "couleur": "#c8a040", "dos": "Guide" },
      "port": { "objet": "livre_port", "couleur": "#2f5f8f", "dos": "Port" },
      "village": { "objet": "livre_village", "couleur": "#3f8a5a", "dos": "Village" },
      "batiments": { "objet": "livre_batiments", "couleur": "#8a4a2a", "dos": "Bâtir" },
      "construction": { "objet": "livre_construction", "couleur": "#7a6a4a", "dos": "Chantier" },
      "cultures": { "objet": "livre_cultures", "couleur": "#5a9a3a", "dos": "Cultures" },
      "animaux": { "objet": "livre_animaux", "couleur": "#b07a40", "dos": "Bêtes" },
      "ressources": { "objet": "livre_ressources", "couleur": "#9a8a5a", "dos": "Réserves" },
      "recettes": { "objet": "livre_recettes", "couleur": "#b8402a", "dos": "Recettes" },
      "outils": { "objet": "livre_outils", "couleur": "#5a5a6a", "dos": "Outils" },
      "mine": { "objet": "livre_mine", "couleur": "#4a4a7a", "dos": "Mine" },
      "trouvailles": { "objet": "livre_trouvailles", "couleur": "#6a8a7a", "dos": "Nature" },
      "poissons": { "objet": "livre_poissons", "couleur": "#3a7aa0", "dos": "Poissons" },
      "biomes": { "objet": "livre_biomes", "couleur": "#7a9a4a", "dos": "Paysages" },
      "mecaniques": { "objet": "livre_mecaniques", "couleur": "#6a4a8a", "dos": "Règles" },
      "famille": { "objet": "livre_famille", "couleur": "#c06a8a", "dos": "Famille" }
    }
  },
  "PLATS_RETIRES": {
    "ragout": { "nom": "Ragoût", "icone": "🍖‍🟥", "energie": 144, "prix": 36 },
    "poivrons_farcis": { "nom": "Poivrons farcis", "icone": "🫑‍🟥", "energie": 81, "prix": 26 },
    "roti_boeuf": { "nom": "Rôti de bœuf", "icone": "🥩‍🟥", "energie": 144, "prix": 36 },
    "poulet_roti_ail": { "nom": "Poulet rôti à l'ail", "icone": "🍗‍🟥", "energie": 75, "prix": 23 }
  },
  "FRAIS_CATEGORIE": ["plat"],
  "ORIGINE": { "PRODUIT": "produit", "ACHETE": "acheté", "PAR_CATEGORIE": { "conserve": "acheté" } },
  "ATELIER": {
    "NOM": "Atelier",
    "ICONE": "🔨",
    "NIVEAU": 1,
    "CONSTRUCTION": { "bois": 3, "pierre": 3 },
    "RECETTES": {
      "planche": { "entrees": { "bois": 2 }, "sortie": { "planche": 1 }, "coefPrix": 145 },
      "papier": { "entrees": { "fibre": 3 }, "sortie": { "papier": 1 }, "coefPrix": 145 },
      "livre_guides": { "entrees": { "papier": 3 }, "sortie": { "livre_guides": 1 }, "coefPrix": 145 },
      "livre_port": { "entrees": { "papier": 3 }, "sortie": { "livre_port": 1 }, "coefPrix": 145 },
      "livre_village": { "entrees": { "papier": 3 }, "sortie": { "livre_village": 1 }, "coefPrix": 145 },
      "livre_batiments": { "entrees": { "papier": 3 }, "sortie": { "livre_batiments": 1 }, "coefPrix": 145 },
      "livre_construction": { "entrees": { "papier": 3 }, "sortie": { "livre_construction": 1 }, "coefPrix": 145 },
      "livre_cultures": { "entrees": { "papier": 3 }, "sortie": { "livre_cultures": 1 }, "coefPrix": 145 },
      "livre_animaux": { "entrees": { "papier": 3 }, "sortie": { "livre_animaux": 1 }, "coefPrix": 145 },
      "livre_ressources": { "entrees": { "papier": 3 }, "sortie": { "livre_ressources": 1 }, "coefPrix": 145 },
      "livre_recettes": { "entrees": { "papier": 3 }, "sortie": { "livre_recettes": 1 }, "coefPrix": 145 },
      "livre_outils": { "entrees": { "papier": 3 }, "sortie": { "livre_outils": 1 }, "coefPrix": 145 },
      "livre_mine": { "entrees": { "papier": 3 }, "sortie": { "livre_mine": 1 }, "coefPrix": 145 },
      "livre_trouvailles": { "entrees": { "papier": 3 }, "sortie": { "livre_trouvailles": 1 }, "coefPrix": 145 },
      "livre_poissons": { "entrees": { "papier": 3 }, "sortie": { "livre_poissons": 1 }, "coefPrix": 145 },
      "livre_biomes": { "entrees": { "papier": 3 }, "sortie": { "livre_biomes": 1 }, "coefPrix": 145 },
      "livre_mecaniques": { "entrees": { "papier": 3 }, "sortie": { "livre_mecaniques": 1 }, "coefPrix": 145 },
      "livre_famille": { "entrees": { "papier": 3 }, "sortie": { "livre_famille": 1 }, "coefPrix": 145 },
      "meuble_bibliotheque": { "nom": "Bibliothèque étroite", "entrees": { "planche": 6 }, "sortie": { "meuble_bibliotheque": 1 }, "coefPrix": 145 },
      "mur_pierre": { "entrees": { "pierre": 4 }, "sortie": { "mur_pierre": 1 }, "coefPrix": 135 },
      "mur_fenetre": { "entrees": { "pierre": 3, "planche": 1 }, "sortie": { "mur_fenetre": 1 }, "coefPrix": 145 },
      "fenetre_ronde": { "entrees": { "pierre": 2, "planche": 1 }, "sortie": { "fenetre_ronde": 1 }, "coefPrix": 145 },
      "fenetre_cintree": { "entrees": { "pierre": 3, "planche": 2 }, "sortie": { "fenetre_cintree": 1 }, "coefPrix": 145 },
      "fenetre_volets": { "entrees": { "planche": 3, "pierre": 1, "colorant_vert": 1 }, "sortie": { "fenetre_volets": 1 }, "coefPrix": 150 },
      "fenetre_vitrail": {
        "entrees": { "pierre": 3, "lingot_cuivre": 1, "colorant_bleu": 1, "colorant_jaune": 1 },
        "sortie": { "fenetre_vitrail": 1 },
        "coefPrix": 150
      },
      "pierre_angle": { "entrees": { "pierre": 5 }, "sortie": { "pierre_angle": 1 }, "coefPrix": 135 },
      "mur_brique_rouge": { "entrees": { "pierre": 3, "colorant_rouge": 1 }, "sortie": { "mur_brique_rouge": 1 }, "coefPrix": 145 },
      "mur_brique_orange": { "entrees": { "pierre": 3, "colorant_orange": 1 }, "sortie": { "mur_brique_orange": 1 }, "coefPrix": 145 },
      "mur_brique_ocre": { "entrees": { "pierre": 3, "colorant_jaune": 1 }, "sortie": { "mur_brique_ocre": 1 }, "coefPrix": 145 },
      "mur_brique_bleue": { "entrees": { "pierre": 3, "colorant_bleu": 1 }, "sortie": { "mur_brique_bleue": 1 }, "coefPrix": 145 },
      "mur_pierre_taille": { "entrees": { "pierre": 5 }, "sortie": { "mur_pierre_taille": 1 }, "coefPrix": 135 },
      "mur_bois": { "entrees": { "bois": 2 }, "sortie": { "mur_bois": 1 }, "coefPrix": 145 },
      "arrosoir": { "entrees": { "bois": 3 }, "outil": "arrosoir" },
      "arrosoir_cuivre": { "entrees": { "lingot_cuivre": 2, "planche": 1 }, "outil": "arrosoir", "niveau": 2 },
      "arrosoir_fer": { "entrees": { "lingot_fer": 2, "lingot_cuivre": 1 }, "outil": "arrosoir", "niveau": 3 },
      "arrosoir_or": { "entrees": { "lingot_or": 2, "lingot_fer": 1 }, "outil": "arrosoir", "niveau": 4 },
      "arrosoir_platine": { "entrees": { "lingot_platine": 2, "lingot_or": 1 }, "outil": "arrosoir", "niveau": 5 },
      "paroi_vitree": { "entrees": { "pierre": 2, "lingot_fer": 1 }, "sortie": { "paroi_vitree": 1 }, "coefPrix": 145 },
      "porte": { "entrees": { "planche": 3 }, "sortie": { "porte": 1 }, "coefPrix": 135 },
      "plancher": { "entrees": { "bois": 2 }, "sortie": { "plancher": 1 }, "coefPrix": 145 },
      "porte_chene": { "entrees": { "planche": 4 }, "sortie": { "porte_chene": 1 }, "coefPrix": 135 },
      "porte_vitree": { "entrees": { "planche": 2, "lingot_fer": 1 }, "sortie": { "porte_vitree": 1 }, "coefPrix": 145 },
      "porte_grange": { "entrees": { "planche": 3, "bois": 1 }, "sortie": { "porte_grange": 1 }, "coefPrix": 145 },
      "porte_bleue": { "entrees": { "planche": 3, "colorant_bleu": 1 }, "sortie": { "porte_bleue": 1 }, "coefPrix": 145 },
      "porte_fer": { "entrees": { "lingot_fer": 2, "planche": 1 }, "sortie": { "porte_fer": 1 }, "coefPrix": 145 },
      "porte_ecurie": { "entrees": { "planche": 4, "fibre": 1 }, "sortie": { "porte_ecurie": 1 }, "coefPrix": 145 },
      "porte_blanche": { "entrees": { "planche": 3, "pierre": 1 }, "sortie": { "porte_blanche": 1 }, "coefPrix": 145 },
      "sol_dalles": { "entrees": { "pierre": 2 }, "sortie": { "sol_dalles": 1 }, "coefPrix": 135 },
      "sol_carrelage": { "entrees": { "pierre": 2, "bois": 1 }, "sortie": { "sol_carrelage": 2 }, "coefPrix": 145 },
      "sol_tomettes": { "entrees": { "pierre": 1, "bois": 1 }, "sortie": { "sol_tomettes": 1 }, "coefPrix": 145 },
      "sol_chevrons": { "entrees": { "bois": 3 }, "sortie": { "sol_chevrons": 1 }, "coefPrix": 135 },
      "sol_marbre": { "entrees": { "pierre": 4 }, "sortie": { "sol_marbre": 1 }, "coefPrix": 135 },
      "sol_paves": { "entrees": { "pierre": 2 }, "sortie": { "sol_paves": 2 }, "coefPrix": 135 },
      "sol_mosaique": { "entrees": { "pierre": 3, "lingot_cuivre": 1 }, "sortie": { "sol_mosaique": 2 }, "coefPrix": 145 },
      "barriere": { "entrees": { "planche": 1 }, "sortie": { "barriere": 2 }, "coefPrix": 135 },
      "barriere_blanche": { "entrees": { "planche": 1 }, "sortie": { "barriere_blanche": 2 }, "coefPrix": 135 },
      "barriere_rouge": { "entrees": { "planche": 1 }, "sortie": { "barriere_rouge": 2 }, "coefPrix": 135 },
      "barriere_grise": { "entrees": { "planche": 1 }, "sortie": { "barriere_grise": 2 }, "coefPrix": 135 },
      "barriere_chene": { "entrees": { "planche": 1 }, "sortie": { "barriere_chene": 2 }, "coefPrix": 135 },
      "barriere_verte": { "entrees": { "planche": 1 }, "sortie": { "barriere_verte": 2 }, "coefPrix": 135 },
      "barriere_lavande": { "entrees": { "planche": 1 }, "sortie": { "barriere_lavande": 2 }, "coefPrix": 135 },
      "portail": { "entrees": { "planche": 2 }, "sortie": { "portail": 1 }, "coefPrix": 135 },
      "chemin": { "entrees": { "pierre": 1 }, "sortie": { "chemin": 2 }, "coefPrix": 135 },
      "sol_pas_ardoise": { "entrees": { "pierre": 2 }, "sortie": { "sol_pas_ardoise": 2 }, "coefPrix": 135 },
      "sol_pas_pierre": { "entrees": { "pierre": 2 }, "sortie": { "sol_pas_pierre": 2 }, "coefPrix": 135 },
      "sol_pas_bois": { "entrees": { "bois": 2 }, "sortie": { "sol_pas_bois": 2 }, "coefPrix": 135 },
      "candelabre": { "entrees": { "lingot_fer": 2, "pierre": 1, "huile": 1, "fibre": 1 }, "sortie": { "candelabre": 1 }, "coefPrix": 150 },
      "potion_peau_rouge": { "entrees": { "champignon_lumineux": 30, "colorant_rouge": 1 }, "sortie": { "potion_peau_rouge": 1 } },
      "potion_peau_orange": { "entrees": { "champignon_lumineux": 30, "colorant_orange": 1 }, "sortie": { "potion_peau_orange": 1 } },
      "potion_peau_jaune": { "entrees": { "champignon_lumineux": 30, "colorant_jaune": 1 }, "sortie": { "potion_peau_jaune": 1 } },
      "potion_peau_vert": { "entrees": { "champignon_lumineux": 30, "colorant_vert": 1 }, "sortie": { "potion_peau_vert": 1 } },
      "potion_peau_bleu": { "entrees": { "champignon_lumineux": 30, "colorant_bleu": 1 }, "sortie": { "potion_peau_bleu": 1 } },
      "potion_peau_violet": { "entrees": { "champignon_lumineux": 30, "colorant_violet": 1 }, "sortie": { "potion_peau_violet": 1 } },
      "lunette_astro": { "entrees": { "lingot_cuivre": 3, "planche": 3, "quartz": 2 }, "sortie": { "lunette_astro": 1 }, "coefPrix": 150 },
      "machine_bulles": { "entrees": { "planche": 2, "lingot_cuivre": 1, "huile": 1 }, "sortie": { "machine_bulles": 1 }, "coefPrix": 150 },
      "paillasse": { "entrees": { "fibre": 2 }, "sortie": { "paillasse": 1 }, "coefPrix": 135 },
      "boite_nourriture": { "entrees": { "planche": 3 }, "sortie": { "boite_nourriture": 1 }, "coefPrix": 135 },
      "boite_aux_lettres": { "entrees": { "planche": 2, "bois": 1 }, "sortie": { "boite_aux_lettres": 1 }, "village": true, "coefPrix": 145 },
      "pont_planches": { "entrees": { "planche": 3, "bois": 2 }, "sortie": { "pont_planches": 2 }, "village": true, "coefPrix": 145 },
      "coffre_commun": { "entrees": { "planche": 10, "lingot_fer": 1 }, "sortie": { "coffre_commun": 1 }, "village": true, "coefPrix": 145 },
      "four_pierre": { "entrees": { "pierre": 8, "planche": 2 }, "sortie": { "four_pierre": 1 }, "coefPrix": 145 },
      "cuisiniere": { "entrees": { "pierre": 6, "planche": 4 }, "sortie": { "cuisiniere": 1 }, "coefPrix": 145 },
      "mortier": { "entrees": { "pierre": 4, "planche": 1 }, "sortie": { "mortier": 1 }, "coefPrix": 145 },
      "puits_pierre": { "entrees": { "pierre": 8, "planche": 2 }, "sortie": { "puits_pierre": 1 }, "coefPrix": 145 },
      "nichoir": { "entrees": { "planche": 4, "fibre": 3 }, "sortie": { "nichoir": 1 }, "coefPrix": 145 },
      "mangeoire": { "entrees": { "planche": 6, "pierre": 4, "fibre": 2 }, "sortie": { "mangeoire": 1 }, "coefPrix": 150 },
      "ratelier": { "entrees": { "planche": 4, "fibre": 2 }, "sortie": { "ratelier": 1 }, "debloque": "ecurie", "coefPrix": 145 },
      "corde": { "entrees": { "fibre": 3 }, "sortie": { "corde": 1 }, "debloque": "ecurie", "coefPrix": 135 },
      "poteau_attache": { "entrees": { "bois": 2 }, "sortie": { "poteau_attache": 1 }, "debloque": "ecurie", "coefPrix": 145 },
      "bac_semis": { "entrees": { "planche": 8, "pierre": 4, "fibre": 4 }, "sortie": { "bac_semis": 1 }, "coefPrix": 150 },
      "bloc_silo": { "entrees": { "planche": 3, "pierre": 1 }, "sortie": { "bloc_silo": 1 }, "debloque": "silo", "coefPrix": 145 },
      "meule": { "entrees": { "pierre": 10, "planche": 4 }, "sortie": { "meule": 1 }, "coefPrix": 145 },
      "panneau_solaire": {
        "entrees": { "lingot_fer": 2, "lingot_cuivre": 1, "planche": 2 },
        "sortie": { "panneau_solaire": 1 },
        "debloque": "energie",
        "coefPrix": 150
      },
      "batterie": { "entrees": { "lingot_cuivre": 2, "lingot_fer": 1 }, "sortie": { "batterie": 1 }, "debloque": "energie", "coefPrix": 145 },
      "escalier": { "entrees": { "planche": 6, "bois": 2 }, "sortie": { "escalier": 1 }, "coefPrix": 145 },
      "asperseur": { "entrees": { "lingot_platine": 3 }, "sortie": { "asperseur": 1 }, "coefPrix": 145 },
      "station_arrosage": {
        "nom": "Station d'arrosage",
        "entrees": { "lingot_cuivre": 6, "lingot_fer": 2 },
        "sortie": { "station_arrosage": 1 },
        "coefPrix": 140
      },
      "entonnoir": { "entrees": { "planche": 2, "pierre": 1 }, "sortie": { "entonnoir": 1 }, "coefPrix": 145 },
      "botteleuse": { "entrees": { "planche": 4, "pierre": 6 }, "sortie": { "botteleuse": 1 }, "coefPrix": 145 },
      "convoyeur": { "entrees": { "planche": 2, "fibre": 2 }, "sortie": { "convoyeur": 2 }, "coefPrix": 145 },
      "reservoir": { "entrees": { "planche": 3, "lingot_fer": 2 }, "sortie": { "reservoir": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "pressoir": { "entrees": { "planche": 2, "lingot_fer": 2 }, "sortie": { "pressoir": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "centrifugeuse": {
        "entrees": { "lingot_fer": 3, "lingot_cuivre": 1 },
        "sortie": { "centrifugeuse": 1 },
        "debloque": "chaines",
        "coefPrix": 145
      },
      "mixeur": { "entrees": { "lingot_fer": 2, "pierre": 2 }, "sortie": { "mixeur": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "chaudron": { "entrees": { "lingot_fer": 2, "lingot_cuivre": 1 }, "sortie": { "chaudron": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "tonneau": { "entrees": { "planche": 4, "lingot_fer": 1 }, "sortie": { "tonneau": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "ensacheuse": { "entrees": { "lingot_fer": 2, "planche": 2 }, "sortie": { "ensacheuse": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "tonnelet": { "entrees": { "planche": 3, "lingot_fer": 1 }, "sortie": { "tonnelet": 1 }, "debloque": "chaines", "coefPrix": 145 },
      "bac_compost": { "entrees": { "planche": 4, "fibre": 2 }, "sortie": { "bac_compost": 1 }, "coefPrix": 145 },
      "distributeur": { "entrees": { "planche": 6, "lingot_fer": 1 }, "sortie": { "distributeur": 1 }, "debloque": "poulailler", "coefPrix": 145 },
      "mangeoire_grain": { "entrees": { "planche": 4, "pierre": 2 }, "sortie": { "mangeoire_grain": 1 }, "debloque": "poulailler", "coefPrix": 145 },
      "panneau_village": { "entrees": { "planche": 3, "bois": 2 }, "sortie": { "panneau_village": 1 }, "village": true },
      "quai_chargement": {
        "entrees": { "planche": 12, "pierre": 8, "lingot_fer": 2 },
        "sortie": { "quai_chargement": 1 },
        "village": true,
        "port": 2
      },
      "enclume_foyer": { "entrees": { "pierre": 8, "lingot_fer": 3, "bois": 4 }, "sortie": { "enclume_foyer": 1 }, "village": true, "coefPrix": 150 },
      "comptoir": { "entrees": { "planche": 4, "clous": 4 }, "sortie": { "comptoir": 1 }, "village": true, "coefPrix": 145 },
      "comptoir_port": { "entrees": { "planche": 6, "bois": 6, "pierre": 12 }, "sortie": { "comptoir_port": 1 } },
      "enseigne_forge": {
        "entrees": { "planche": 2, "charniere": 2, "clous": 2 },
        "sortie": { "enseigne_forge": 1 },
        "village": true,
        "coefPrix": 150
      },
      "scie_long": { "entrees": { "planche": 6, "lame": 1, "clous": 2 }, "sortie": { "scie_long": 1 }, "village": true, "coefPrix": 150 },
      "four_boulanger": { "entrees": { "pierre": 10, "planche": 2, "bois": 4 }, "sortie": { "four_boulanger": 1 }, "village": true, "coefPrix": 150 },
      "cave_affinage": { "entrees": { "planche": 6, "pierre": 6, "clous": 2 }, "sortie": { "cave_affinage": 1 }, "village": true, "coefPrix": 150 },
      "enseigne_scierie": {
        "entrees": { "planche": 2, "charniere": 2, "clous": 2 },
        "sortie": { "enseigne_scierie": 1 },
        "village": true,
        "coefPrix": 150
      },
      "enseigne_boulangerie": {
        "entrees": { "planche": 2, "charniere": 2, "clous": 2 },
        "sortie": { "enseigne_boulangerie": 1 },
        "village": true,
        "coefPrix": 150
      },
      "enseigne_fromagerie": {
        "entrees": { "planche": 2, "charniere": 2, "clous": 2 },
        "sortie": { "enseigne_fromagerie": 1 },
        "village": true,
        "coefPrix": 150
      },
      "etabli_epicerie": {
        "entrees": { "planche": 8, "clous": 2, "pierre": 2 },
        "sortie": { "etabli_epicerie": 1 },
        "village": true,
        "coefPrix": 150
      },
      "enseigne_epicerie": {
        "entrees": { "planche": 2, "charniere": 2, "clous": 2 },
        "sortie": { "enseigne_epicerie": 1 },
        "village": true,
        "coefPrix": 150
      },
      "clous": { "entrees": { "lingot_fer": 1 }, "sortie": { "clous": 4 }, "village": true, "commerce": "forge", "coefPrix": 135 },
      "charniere": { "entrees": { "lingot_fer": 1 }, "sortie": { "charniere": 2 }, "village": true, "commerce": "forge", "coefPrix": 135 },
      "lame": { "entrees": { "lingot_fer": 1, "bois": 1 }, "sortie": { "lame": 1 }, "village": true, "commerce": "forge", "coefPrix": 145 },
      "rouet_metier": { "entrees": { "planche": 6, "bois": 2, "fibre": 4 }, "sortie": { "rouet_metier": 1 }, "village": true, "coefPrix": 150 },
      "enseigne_mercerie": {
        "entrees": { "planche": 2, "charniere": 2, "clous": 2 },
        "sortie": { "enseigne_mercerie": 1 },
        "village": true,
        "coefPrix": 150
      },
      "tissu": { "entrees": { "laine": 2 }, "sortie": { "tissu": 1 }, "village": true, "commerce": "mercerie" },
      "gants_travail": { "entrees": { "tissu": 1 }, "sortie": { "gants_travail": 1 }, "village": true, "commerce": "mercerie" },
      "salopette": { "entrees": { "tissu": 2, "lingot_fer": 1 }, "sortie": { "salopette": 1 }, "village": true, "commerce": "mercerie" },
      "houe": { "entrees": { "bois": 2, "pierre": 1, "fibre": 1 }, "outil": "houe" },
      "houe_cuivre": { "entrees": { "lingot_cuivre": 3, "planche": 2 }, "outil": "houe", "niveau": 2 },
      "houe_fer": { "entrees": { "lingot_fer": 3, "lingot_cuivre": 1, "lame": 1 }, "outil": "houe", "niveau": 3 },
      "houe_or": { "entrees": { "lingot_or": 3, "lingot_fer": 1, "lame": 2 }, "outil": "houe", "niveau": 4 },
      "houe_platine": { "entrees": { "lingot_platine": 3, "amethyste": 2, "lame": 2 }, "outil": "houe", "niveau": 5 },
      "hache": { "entrees": { "bois": 2, "pierre": 2, "fibre": 1 }, "outil": "hache" },
      "hache_cuivre": { "entrees": { "lingot_cuivre": 3, "planche": 2 }, "outil": "hache", "niveau": 2 },
      "hache_fer": { "entrees": { "lingot_fer": 3, "lingot_cuivre": 1, "lame": 1 }, "outil": "hache", "niveau": 3 },
      "hache_or": { "entrees": { "lingot_or": 3, "lingot_fer": 1, "lame": 2 }, "outil": "hache", "niveau": 4 },
      "hache_platine": { "entrees": { "lingot_platine": 3, "amethyste": 2, "lame": 2 }, "outil": "hache", "niveau": 5 },
      "pioche": { "entrees": { "bois": 2, "pierre": 3, "fibre": 1 }, "outil": "pioche" },
      "pioche_cuivre": { "entrees": { "lingot_cuivre": 3, "planche": 2 }, "outil": "pioche", "niveau": 2 },
      "pioche_fer": { "entrees": { "lingot_fer": 3, "lingot_cuivre": 1, "lame": 1 }, "outil": "pioche", "niveau": 3 },
      "pioche_or": { "entrees": { "lingot_or": 3, "lingot_fer": 1, "lame": 2 }, "outil": "pioche", "niveau": 4 },
      "pioche_platine": { "entrees": { "lingot_platine": 3, "amethyste": 2, "lame": 2 }, "outil": "pioche", "niveau": 5 },
      "faux": { "entrees": { "bois": 3, "pierre": 2 }, "outil": "faux" },
      "faux_cuivre": { "entrees": { "lingot_cuivre": 3, "planche": 2 }, "outil": "faux", "niveau": 2 },
      "faux_fer": { "entrees": { "lingot_fer": 3, "lingot_cuivre": 1, "lame": 1 }, "outil": "faux", "niveau": 3 },
      "faux_or": { "entrees": { "lingot_or": 3, "lingot_fer": 1, "lame": 2 }, "outil": "faux", "niveau": 4 },
      "faux_platine": { "entrees": { "lingot_platine": 3, "amethyste": 2, "lame": 2 }, "outil": "faux", "niveau": 5 },
      "canne": { "entrees": { "bois": 3, "fibre": 4, "pierre": 1 }, "outil": "canne" },
      "canne_cuivre": { "entrees": { "lingot_cuivre": 2, "planche": 2, "corde": 1 }, "outil": "canne", "niveau": 2 },
      "canne_fer": { "entrees": { "lingot_fer": 2, "lingot_cuivre": 1, "corde": 2 }, "outil": "canne", "niveau": 3 },
      "canne_or": { "entrees": { "lingot_or": 2, "lingot_fer": 1, "corde": 2 }, "outil": "canne", "niveau": 4 },
      "nid_poule": { "nom": "Nid garni : une poule", "entrees": { "fibre": 4, "ble": 3 }, "animal": "poule", "debloque": "poulailler" },
      "sel_mouton": {
        "nom": "Pierre à sel et foin : un mouton",
        "entrees": { "pierre": 4, "paille": 6, "fibre": 4 },
        "animal": "mouton",
        "debloque": "moutons"
      },
      "sel_vache": {
        "nom": "Pierre à sel et foin : une vache",
        "entrees": { "pierre": 6, "paille": 12, "planche": 2 },
        "animal": "vache",
        "debloque": "moutons"
      },
      "licol_cheval": {
        "nom": "Licol et friandises : un cheval",
        "entrees": { "corde": 2, "carotte": 6, "pomme": 4 },
        "cheval": true,
        "debloque": "ecurie"
      },
      "sac_2": { "nom": "Sac (niveau 2)", "entrees": { "fibre": 10, "tissu": 2 }, "rangement": "sac", "niveau": 2 },
      "sac_3": { "nom": "Sac (niveau 3)", "entrees": { "tissu": 4, "laine": 4 }, "rangement": "sac", "niveau": 3 },
      "sac_4": { "nom": "Sac (niveau 4)", "entrees": { "tissu": 6, "lingot_fer": 2 }, "rangement": "sac", "niveau": 4 },
      "sac_5": { "nom": "Sac (niveau 5)", "entrees": { "tissu": 10, "lingot_fer": 4, "lingot_or": 1 }, "rangement": "sac", "niveau": 5 },
      "coffre": { "nom": "Coffre", "entrees": { "planche": 6 }, "sortie": { "coffre": 1 }, "coefPrix": 135 },
      "coffre_construction": {
        "nom": "Coffre de construction",
        "entrees": { "planche": 16, "lingot_fer": 2 },
        "sortie": { "coffre_construction": 1 },
        "coefPrix": 135
      },
      "gestionnaire_coffres": {
        "nom": "Gestionnaire de coffres",
        "entrees": { "planche": 12, "lingot_fer": 2 },
        "sortie": { "gestionnaire_coffres": 1 },
        "coefPrix": 135
      },
      "pupitre_chef": { "nom": "Pupitre du chef", "entrees": { "planche": 10, "lingot_fer": 2 }, "sortie": { "pupitre_chef": 1 }, "coefPrix": 135 },
      "meuble_boite_jeux": {
        "nom": "Boîte de jeux",
        "entrees": { "planche": 6, "fibre": 4, "lingot_cuivre": 1 },
        "sortie": { "meuble_boite_jeux": 1 },
        "coefPrix": 135
      },
      "coffre_2": { "nom": "Coffre (niveau 2)", "entrees": { "planche": 10, "lingot_fer": 1 }, "rangement": "coffre", "niveau": 2 },
      "coffre_3": { "nom": "Coffre (niveau 3)", "entrees": { "planche": 20, "lingot_fer": 3 }, "rangement": "coffre", "niveau": 3 },
      "coffre_4": { "nom": "Coffre (niveau 4)", "entrees": { "planche": 30, "lingot_fer": 6, "lingot_or": 1 }, "rangement": "coffre", "niveau": 4 },
      "coffre_5": {
        "nom": "Coffre (niveau 5)",
        "entrees": { "planche": 40, "lingot_fer": 10, "lingot_platine": 1 },
        "rangement": "coffre",
        "niveau": 5
      },
      "sacoche_cheval": { "nom": "La sacoche du cheval", "entrees": { "fibre": 6, "planche": 2 }, "sacoche": true, "debloque": "ecurie" },
      "tente": { "entrees": { "fibre": 12, "planche": 2, "corde": 2 }, "sortie": { "tente": 1 }, "coefPrix": 150 },
      "lanterne_tempete": {
        "entrees": { "lingot_fer": 1, "planche": 1, "champignon_lumineux": 1 },
        "sortie": { "lanterne_tempete": 1 },
        "coefPrix": 150
      },
      "chapeau_paille": { "entrees": { "paille": 4, "fibre": 1 }, "sortie": { "chapeau_paille": 1 }, "coefPrix": 145 },
      "tablier": { "entrees": { "fibre": 8 }, "sortie": { "tablier": 1 }, "commerce": "mercerie", "coefPrix": 135 },
      "bottes": { "entrees": { "planche": 1, "fibre": 6 }, "sortie": { "bottes": 1 }, "coefPrix": 145 },
      "casque_lampe": {
        "entrees": { "lingot_fer": 2, "lingot_cuivre": 1, "champignon_lumineux": 2 },
        "sortie": { "casque_lampe": 1 },
        "debloque": "four",
        "coefPrix": 150
      },
      "ruche": { "entrees": { "planche": 4, "fibre": 8, "pierre": 1 }, "sortie": { "ruche": 1 } },
      "bac_carre": { "entrees": { "planche": 3, "pierre": 2, "fibre": 1 }, "sortie": { "bac_carre": 1 } },
      "bac_rond": { "entrees": { "planche": 3, "fibre": 1 }, "sortie": { "bac_rond": 1 } },
      "bac_long": { "entrees": { "planche": 5, "pierre": 3, "fibre": 1 }, "sortie": { "bac_long": 1 } },
      "table_jardin": { "entrees": { "planche": 4, "fibre": 3 }, "sortie": { "table_jardin": 1 } },
      "chaise_jardin": { "entrees": { "planche": 2 }, "sortie": { "chaise_jardin": 1 } },
      "banc_jardin": { "entrees": { "planche": 3, "pierre": 1 }, "sortie": { "banc_jardin": 1 } },
      "banc_rondins": { "entrees": { "bois": 4 }, "sortie": { "banc_rondins": 1 }, "plan": true },
      "table_rondins": { "entrees": { "bois": 5 }, "sortie": { "table_rondins": 1 }, "plan": true },
      "chaise_peinte": { "entrees": { "planche": 2, "colorant_bleu": 1 }, "sortie": { "chaise_peinte": 1 }, "plan": true },
      "jarre_coquillages": { "entrees": { "pierre": 2, "coquille": 2, "etoile_mer": 1 }, "sortie": { "jarre_coquillages": 1 }, "plan": true },
      "lanterne_papier": { "entrees": { "planche": 1, "fibre": 3, "colorant_rouge": 1 }, "sortie": { "lanterne_papier": 1 }, "plan": true },
      "bassin": { "entrees": { "pierre": 3 }, "sortie": { "bassin": 1 }, "plan": true },
      "banc_pierre": { "entrees": { "pierre": 5 }, "sortie": { "banc_pierre": 1 }, "plan": true },
      "jardiniere_pierre": { "entrees": { "pierre": 3, "herbes_montagne": 2 }, "sortie": { "jardiniere_pierre": 1 }, "plan": true },
      "pergola": { "entrees": { "planche": 4, "fibre": 2 }, "sortie": { "pergola": 1 }, "plan": true }
    },
    "BLOCS": {
      "mur_pierre": { "nom": "Mur en pierre", "objet": "mur_pierre", "bloque": true, "ferme": true, "mur": true },
      "mur_fenetre": { "nom": "Fenêtre", "objet": "mur_fenetre", "bloque": true, "ferme": true, "mur": true, "fenetre": true },
      "fenetre_ronde": { "nom": "Œil-de-bœuf", "objet": "fenetre_ronde", "bloque": true, "ferme": true, "mur": true, "fenetre": true },
      "fenetre_cintree": { "nom": "Fenêtre cintrée", "objet": "fenetre_cintree", "bloque": true, "ferme": true, "mur": true, "fenetre": true },
      "fenetre_volets": { "nom": "Fenêtre à volets", "objet": "fenetre_volets", "bloque": true, "ferme": true, "mur": true, "fenetre": true },
      "fenetre_vitrail": { "nom": "Vitrail", "objet": "fenetre_vitrail", "bloque": true, "ferme": true, "mur": true, "fenetre": true },
      "pierre_angle": { "nom": "Pierre d'angle", "objet": "pierre_angle", "bloque": true, "ferme": true, "mur": true },
      "mur_brique_rouge": { "nom": "Mur de briques rouges", "objet": "mur_brique_rouge", "bloque": true, "ferme": true, "mur": true },
      "mur_brique_orange": { "nom": "Mur de briques orange", "objet": "mur_brique_orange", "bloque": true, "ferme": true, "mur": true },
      "mur_brique_ocre": { "nom": "Mur de briques ocre", "objet": "mur_brique_ocre", "bloque": true, "ferme": true, "mur": true },
      "mur_brique_bleue": { "nom": "Mur de briques bleues", "objet": "mur_brique_bleue", "bloque": true, "ferme": true, "mur": true },
      "mur_pierre_taille": { "nom": "Mur en pierre de taille", "objet": "mur_pierre_taille", "bloque": true, "ferme": true, "mur": true },
      "mur_bois": { "nom": "Mur en bois", "objet": "mur_bois", "bloque": true, "ferme": true, "mur": true },
      "paroi_vitree": { "nom": "Paroi vitrée", "objet": "paroi_vitree", "bloque": true, "ferme": true, "mur": true },
      "porte": { "nom": "Porte", "objet": "porte", "porte": true, "ferme": true },
      "porte_chene": { "nom": "Porte en chêne", "objet": "porte_chene", "porte": true, "ferme": true },
      "porte_vitree": { "nom": "Porte vitrée", "objet": "porte_vitree", "porte": true, "ferme": true },
      "porte_grange": { "nom": "Porte de grange", "objet": "porte_grange", "porte": true, "ferme": true },
      "porte_bleue": { "nom": "Porte bleue", "objet": "porte_bleue", "porte": true, "ferme": true },
      "porte_fer": { "nom": "Porte en fer", "objet": "porte_fer", "porte": true, "ferme": true },
      "porte_ecurie": { "nom": "Porte d'écurie", "objet": "porte_ecurie", "porte": true, "ferme": true },
      "porte_blanche": { "nom": "Porte blanche", "objet": "porte_blanche", "porte": true, "ferme": true },
      "paillasse": { "nom": "Paillasse", "objet": "paillasse", "dedans": true },
      "boite_nourriture": { "nom": "Boîte à nourriture", "objet": "boite_nourriture", "dedans": true, "bloque": true, "unique": true, "boite": true },
      "coffre": { "nom": "Coffre", "objet": "coffre", "bloque": true, "coffre": true },
      "coffre_construction": {
        "nom": "Coffre de construction",
        "objet": "coffre_construction",
        "meuble": "coffre_construction",
        "bloque": true,
        "coffre": true,
        "construction": true,
        "unique": true,
        "tourne": true
      },
      "gestionnaire_coffres": {
        "nom": "Gestionnaire de coffres",
        "objet": "gestionnaire_coffres",
        "meuble": "gestionnaire_coffres",
        "bloque": true,
        "unique": true,
        "gestionnaire": true
      },
      "pupitre_chef": {
        "nom": "Pupitre du chef",
        "objet": "pupitre_chef",
        "meuble": "pupitre_chef",
        "dedans": true,
        "bloque": true,
        "unique": true,
        "pupitre": true,
        "piece": "cuisine"
      },
      "boite_aux_lettres": {
        "nom": "Boîte aux lettres",
        "objet": "boite_aux_lettres",
        "dehors": true,
        "bloque": true,
        "dessin": "boite_aux_lettres",
        "villageois": true
      },
      "lavoir": {
        "nom": "Lavoir",
        "objet": "lavoir",
        "dehors": true,
        "bloque": true,
        "dessin": "lavoir",
        "largeur": 3,
        "hauteur": 2,
        "projetVillage": "lavoir",
        "village": true
      },
      "kiosque": {
        "nom": "Kiosque",
        "objet": "kiosque",
        "dehors": true,
        "bloque": true,
        "dessin": "kiosque",
        "largeur": 3,
        "hauteur": 3,
        "projetVillage": "kiosque",
        "village": true
      },
      "fontaine_village": {
        "nom": "Fontaine du village",
        "objet": "fontaine_village",
        "dehors": true,
        "bloque": true,
        "dessin": "fontaine_village",
        "largeur": 2,
        "hauteur": 2,
        "projetVillage": "fontaine",
        "village": true
      },
      "four_commun": {
        "nom": "Four commun",
        "objet": "four_commun",
        "dehors": true,
        "bloque": true,
        "dessin": "four_commun",
        "largeur": 2,
        "hauteur": 2,
        "projetVillage": "four",
        "village": true
      },
      "pont_planches": {
        "nom": "Pont de planches",
        "objet": "pont_planches",
        "dehors": true,
        "pont": true,
        "plat": true,
        "dessin": "pont_planches",
        "tourne": true,
        "village": true
      },
      "coffre_commun": {
        "nom": "Coffre commun",
        "objet": "coffre_commun",
        "dehors": true,
        "bloque": true,
        "unique": true,
        "dessin": "coffre_commun_vide",
        "commun": true,
        "village": true
      },
      "panneau_village": {
        "nom": "Panneau du village",
        "objet": "panneau_village",
        "dehors": true,
        "bloque": true,
        "dessin": "panneau_village",
        "largeur": 2,
        "panneau": "village",
        "texte": "#3a2212",
        "village": true
      },
      "quai_chargement": {
        "nom": "Quai de chargement",
        "objet": "quai_chargement",
        "dehors": true,
        "bloque": true,
        "unique": true,
        "dessin": "quai_chargement",
        "largeur": 2,
        "village": true
      },
      "enclume_foyer": {
        "nom": "Enclume et foyer",
        "objet": "enclume_foyer",
        "dedans": true,
        "bloque": true,
        "dessin": "enclume_foyer",
        "ouvert": "enclume_foyer_braise_0",
        "largeur": 2,
        "commerce": "forge",
        "village": true
      },
      "scie_long": {
        "nom": "Scie de long et établi",
        "objet": "scie_long",
        "dedans": true,
        "bloque": true,
        "dessin": "scie_long",
        "largeur": 2,
        "commerce": "scierie",
        "village": true
      },
      "four_boulanger": {
        "nom": "Four à bois et étal à pains",
        "objet": "four_boulanger",
        "dedans": true,
        "bloque": true,
        "dessin": "four_boulanger",
        "ouvert": "four_boulanger_feu_0",
        "largeur": 2,
        "commerce": "boulangerie",
        "village": true
      },
      "cave_affinage": {
        "nom": "Cave d'affinage",
        "objet": "cave_affinage",
        "dedans": true,
        "bloque": true,
        "dessin": "cave_affinage",
        "largeur": 2,
        "commerce": "fromagerie",
        "village": true
      },
      "comptoir": {
        "nom": "Comptoir",
        "objet": "comptoir",
        "dedans": true,
        "bloque": true,
        "dessin": "comptoir",
        "largeur": 2,
        "comptoir": true,
        "village": true
      },
      "comptoir_port": { "nom": "Port (ponton et halle)", "objet": "comptoir_port", "dehors": true, "plat": true, "dessin": "comptoir", "port": true },
      "enseigne_forge": {
        "nom": "Enseigne du forgeron",
        "objet": "enseigne_forge",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_forge",
        "largeur": 2,
        "enseigneCommerce": "forge",
        "texte": "#2b1a0e",
        "village": true
      },
      "enseigne_scierie": {
        "nom": "Enseigne du menuisier",
        "objet": "enseigne_scierie",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_scierie",
        "largeur": 2,
        "enseigneCommerce": "scierie",
        "texte": "#2b1a0e",
        "village": true
      },
      "enseigne_boulangerie": {
        "nom": "Enseigne du boulanger",
        "objet": "enseigne_boulangerie",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_boulangerie",
        "largeur": 2,
        "enseigneCommerce": "boulangerie",
        "texte": "#2b1a0e",
        "village": true
      },
      "enseigne_fromagerie": {
        "nom": "Enseigne du fromager",
        "objet": "enseigne_fromagerie",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_fromagerie",
        "largeur": 2,
        "enseigneCommerce": "fromagerie",
        "texte": "#2b1a0e",
        "village": true
      },
      "rouet_metier": {
        "nom": "Rouet et métier à tisser",
        "objet": "rouet_metier",
        "dedans": true,
        "bloque": true,
        "dessin": "rouet_metier",
        "ouvert": "rouet_metier_0",
        "largeur": 2,
        "commerce": "mercerie",
        "village": true
      },
      "enseigne_mercerie": {
        "nom": "Enseigne de la mercerie",
        "objet": "enseigne_mercerie",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_mercerie",
        "largeur": 2,
        "enseigneCommerce": "mercerie",
        "texte": "#2a1830",
        "village": true
      },
      "etabli_epicerie": {
        "nom": "Établi et rayons de l'épicerie",
        "objet": "etabli_epicerie",
        "dedans": true,
        "bloque": true,
        "dessin": "etabli_epicerie",
        "largeur": 2,
        "commerce": "epicerie",
        "village": true
      },
      "enseigne_epicerie": {
        "nom": "Enseigne de l'épicier",
        "objet": "enseigne_epicerie",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_epicerie",
        "largeur": 2,
        "enseigneCommerce": "epicerie",
        "texte": "#2b1a0e",
        "village": true
      },
      "refrigerateur": {
        "nom": "Réfrigérateur",
        "objet": "refrigerateur",
        "meuble": "refrigerateur",
        "dedans": true,
        "bloque": true,
        "unique": true,
        "frigo": true,
        "debloque": "frigo",
        "tourne": true
      },
      "plancher": { "nom": "Plancher", "objet": "plancher", "sol": true },
      "sol_dalles": { "nom": "Dalles de pierre", "objet": "sol_dalles", "sol": true },
      "sol_carrelage": { "nom": "Carrelage en damier", "objet": "sol_carrelage", "sol": true },
      "sol_tomettes": { "nom": "Tomettes", "objet": "sol_tomettes", "sol": true },
      "sol_chevrons": { "nom": "Parquet à chevrons", "objet": "sol_chevrons", "sol": true },
      "sol_marbre": { "nom": "Marbre", "objet": "sol_marbre", "sol": true },
      "sol_paves": { "nom": "Pavés", "objet": "sol_paves", "sol": true },
      "sol_mosaique": { "nom": "Mosaïque", "objet": "sol_mosaique", "sol": true },
      "chemin": { "nom": "Chemin", "objet": "chemin", "sol": true, "dehors": true },
      "pave": { "nom": "Pavés du village", "objet": "pave", "sol": true, "dehors": true, "pavage": "pave" },
      "trottoir": { "nom": "Trottoir", "objet": "trottoir", "sol": true, "dehors": true, "pavage": "trottoir" },
      "sol_pas_ardoise": { "nom": "Pas japonais en ardoise", "objet": "sol_pas_ardoise", "sol": true, "dehors": true, "pasJaponais": true },
      "sol_pas_pierre": { "nom": "Pas japonais en pierre", "objet": "sol_pas_pierre", "sol": true, "dehors": true, "pasJaponais": true },
      "sol_pas_bois": { "nom": "Pas japonais en bois", "objet": "sol_pas_bois", "sol": true, "dehors": true, "pasJaponais": true },
      "barriere": { "nom": "Barrière", "objet": "barriere", "bloque": true, "cloture": true },
      "barriere_blanche": { "nom": "Barrière blanche", "objet": "barriere_blanche", "bloque": true, "cloture": true },
      "barriere_rouge": { "nom": "Barrière rouge", "objet": "barriere_rouge", "bloque": true, "cloture": true },
      "barriere_grise": { "nom": "Barrière grise", "objet": "barriere_grise", "bloque": true, "cloture": true },
      "barriere_chene": { "nom": "Barrière en chêne sombre", "objet": "barriere_chene", "bloque": true, "cloture": true },
      "barriere_verte": { "nom": "Barrière verte", "objet": "barriere_verte", "bloque": true, "cloture": true },
      "barriere_lavande": { "nom": "Barrière lavande", "objet": "barriere_lavande", "bloque": true, "cloture": true },
      "portail": { "nom": "Portail", "objet": "portail", "bloque": true, "cloture": true, "portail": true },
      "portail_ouvert": { "nom": "Portail ouvert", "objet": "portail", "cloture": true, "portail": true, "ouvert": true },
      "tente": { "nom": "Tente", "objet": "tente", "bloque": true, "tente": true },
      "candelabre": { "nom": "Réverbère", "objet": "candelabre", "bloque": true, "lumiere": true },
      "four": { "nom": "Four", "objet": "four_pierre", "dedans": true, "bloque": true, "station": "four", "dessin": "four", "largeur": 2 },
      "cuisiniere": { "nom": "Cuisinière", "objet": "cuisiniere", "dedans": true, "bloque": true, "station": "cuisine" },
      "mortier": { "nom": "Mortier et pilon", "objet": "mortier", "dedans": true, "bloque": true, "station": "mortier" },
      "meule": { "nom": "Meule", "objet": "meule", "dedans": true, "bloque": true, "unique": true, "station": "moulin", "debloque": "moulin" },
      "pommier": { "nom": "Pommier", "objet": "jeune_pommier", "dehors": true, "arbre": "pommier" },
      "poirier": { "nom": "Poirier", "objet": "jeune_poirier", "dehors": true, "arbre": "poirier" },
      "cerisier": { "nom": "Cerisier", "objet": "jeune_cerisier", "dehors": true, "arbre": "cerisier" },
      "abricotier": { "nom": "Abricotier", "objet": "jeune_abricotier", "dehors": true, "arbre": "abricotier" },
      "pecher": { "nom": "Pêcher", "objet": "jeune_pecher", "dehors": true, "arbre": "pecher" },
      "nichoir": { "nom": "Nichoir", "objet": "nichoir", "dedans": true, "bloque": true, "unique": true, "batiment": "poulailler" },
      "mangeoire": { "nom": "Mangeoire", "objet": "mangeoire", "dedans": true, "bloque": true, "unique": true, "batiment": "paturage" },
      "ratelier": {
        "nom": "Râtelier",
        "objet": "ratelier",
        "dedans": true,
        "bloque": true,
        "unique": true,
        "ecurie": true,
        "dessin": "ratelier",
        "debloque": "ecurie"
      },
      "bac_semis": { "nom": "Bac à semis", "objet": "bac_semis", "dedans": true, "bloque": true, "unique": true, "batiment": "serre" },
      "bloc_silo": { "nom": "Bloc de silo", "objet": "bloc_silo", "dehors": true, "bloque": true, "silo": true, "debloque": "silo" },
      "puits": { "nom": "Puits", "objet": "puits_pierre", "dehors": true, "bloque": true, "unique": true },
      "panneau": {
        "nom": "Panneau solaire",
        "objet": "panneau_solaire",
        "dehors": true,
        "bloque": true,
        "unique": true,
        "appareil": "panneau",
        "debloque": "energie"
      },
      "batterie": { "nom": "Batterie", "objet": "batterie", "bloque": true, "unique": true, "appareil": "batterie", "debloque": "energie" },
      "escalier": { "nom": "Escalier", "objet": "escalier", "dedans": true, "escalier": true },
      "pomme_de_pin": { "nom": "Pomme de pin", "objet": "pomme_de_pin", "dehors": true, "semis": "pin" },
      "gland": { "nom": "Gland", "objet": "gland", "dehors": true, "semis": "arbre" },
      "massif_coquelicot": { "nom": "Coquelicots", "objet": "graine_coquelicot", "dehors": true, "massif": "coquelicot" },
      "massif_pavot": { "nom": "Pavots de Californie", "objet": "graine_pavot", "dehors": true, "massif": "pavot" },
      "massif_myosotis": { "nom": "Myosotis", "objet": "graine_myosotis", "dehors": true, "massif": "myosotis" },
      "massif_lavande": { "nom": "Lavande", "objet": "graine_lavande", "dehors": true, "massif": "lavande" },
      "massif_lupin": { "nom": "Lupins", "objet": "graine_lupin", "dehors": true, "massif": "lupin" },
      "ruche": { "nom": "Ruche", "objet": "ruche", "dehors": true, "bloque": true, "ruche": true, "marche": "Animaux" },
      "bac_fleurs": { "nom": "Bac à fleurs (ancien)", "objet": "bac_fleurs", "bloque": true, "fleurs": true },
      "bac_carre": {
        "nom": "Bac carré",
        "objet": "bac_carre",
        "dehors": true,
        "bloque": true,
        "bac": "carre",
        "dessin": "bac_carre",
        "peinture": "bandeau",
        "marche": "Meubles"
      },
      "bac_rond": {
        "nom": "Bac rond",
        "objet": "bac_rond",
        "dehors": true,
        "bloque": true,
        "bac": "rond",
        "dessin": "bac_rond",
        "peinture": "cerclage"
      },
      "bac_long": {
        "nom": "Bac long",
        "objet": "bac_long",
        "dehors": true,
        "bloque": true,
        "bac": "long",
        "dessin": "bac_long",
        "largeur": 2,
        "peinture": "bandeau"
      },
      "table_jardin": { "nom": "Table de jardin", "objet": "table_jardin", "bloque": true, "terrasse": "table", "tourne": "symetrique" },
      "chaise_jardin": { "nom": "Chaise de jardin", "objet": "chaise_jardin", "bloque": true, "siege": 1, "terrasse": "siege", "tourne": true },
      "banc_jardin": { "nom": "Banc de jardin", "objet": "banc_jardin", "bloque": true, "siege": 1, "terrasse": "siege", "tourne": true },
      "banc_rondins": { "nom": "Banc en rondins", "objet": "banc_rondins", "bloque": true, "siege": 1, "terrasse": "siege", "tourne": true },
      "table_rondins": { "nom": "Table en rondins", "objet": "table_rondins", "bloque": true, "terrasse": "table", "tourne": "symetrique" },
      "chaise_peinte": { "nom": "Chaise peinte", "objet": "chaise_peinte", "bloque": true, "siege": 1, "terrasse": "siege", "tourne": true },
      "jarre_coquillages": { "nom": "Jarre aux coquillages", "objet": "jarre_coquillages", "bloque": true, "tourne": "symetrique" },
      "lanterne_papier": { "nom": "Lanterne de papier", "objet": "lanterne_papier", "bloque": true, "tourne": "symetrique" },
      "bassin_nenuphars": { "nom": "Bassin aux nénuphars (ancien)", "objet": "bassin_nenuphars", "bloque": true, "tourne": "symetrique" },
      "bassin": { "nom": "Bassin", "objet": "bassin", "dehors": true, "bloque": true, "bassin": true },
      "banc_pierre": { "nom": "Banc de pierre", "objet": "banc_pierre", "bloque": true, "siege": 1, "terrasse": "siege", "tourne": true },
      "jardiniere_pierre": { "nom": "Jardinière de pierre", "objet": "jardiniere_pierre", "bloque": true, "tourne": "symetrique" },
      "rosier_multicolore": { "nom": "Rosier grimpant multicolore", "objet": "rosier_multicolore", "sur": "mur", "grimpant": "multicolore" },
      "rosier_rouge": { "nom": "Rosier grimpant rouge", "objet": "rosier_rouge", "sur": "mur", "grimpant": "rouge" },
      "rosier_blanc": { "nom": "Rosier grimpant blanc", "objet": "rosier_blanc", "sur": "mur", "grimpant": "blanc" },
      "rosier_jaune": { "nom": "Rosier grimpant jaune", "objet": "rosier_jaune", "sur": "mur", "grimpant": "jaune" },
      "guirlande_blanche": { "nom": "Guirlande lumineuse blanche", "objet": "guirlande_blanche", "sur": "mur", "guirlande": "blanche" },
      "guirlande_multicolore": {
        "nom": "Guirlande lumineuse multicolore",
        "objet": "guirlande_multicolore",
        "sur": "mur",
        "guirlande": "multicolore"
      },
      "guirlande_etoiles": { "nom": "Guirlande d'étoiles", "objet": "guirlande_etoiles", "sur": "mur", "guirlande": "etoiles" },
      "guirlande_coeurs": { "nom": "Guirlande de cœurs", "objet": "guirlande_coeurs", "sur": "mur", "guirlande": "coeurs" },
      "cheminee_pierre": {
        "nom": "Cheminée en pierre",
        "objet": "cheminee_pierre",
        "meuble": "cheminee_pierre",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "cheminee": true,
        "piece": "salon",
        "tourne": "symetrique"
      },
      "cheminee_briques": {
        "nom": "Cheminée en briques",
        "objet": "cheminee_briques",
        "meuble": "cheminee_briques",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "cheminee": true,
        "piece": "salon",
        "tourne": "symetrique"
      },
      "cheminee_marbre": {
        "nom": "Cheminée en marbre",
        "objet": "cheminee_marbre",
        "meuble": "cheminee_marbre",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "cheminee": true,
        "piece": "salon",
        "tourne": "symetrique"
      },
      "fontaine_pierre": {
        "nom": "Fontaine en pierre",
        "objet": "fontaine_pierre",
        "dehors": true,
        "bloque": true,
        "dessin": "fontaine_pierre",
        "largeur": 2,
        "hauteur": 2,
        "fontaine": true
      },
      "fontaine_marbre": {
        "nom": "Fontaine en marbre",
        "objet": "fontaine_marbre",
        "dehors": true,
        "bloque": true,
        "dessin": "fontaine_marbre",
        "largeur": 2,
        "hauteur": 2,
        "fontaine": true
      },
      "fontaine_grenouille": {
        "nom": "Fontaine à la grenouille",
        "objet": "fontaine_grenouille",
        "dehors": true,
        "bloque": true,
        "dessin": "fontaine_grenouille",
        "largeur": 2,
        "hauteur": 2,
        "fontaine": true
      },
      "fontaine_angelot": {
        "nom": "Fontaine à l'angelot",
        "objet": "fontaine_angelot",
        "dehors": true,
        "bloque": true,
        "dessin": "fontaine_angelot",
        "largeur": 2,
        "hauteur": 2,
        "fontaine": true
      },
      "ornement_cerisier_japon": {
        "nom": "Cerisier du Japon",
        "objet": "ornement_cerisier_japon",
        "dehors": true,
        "bloque": true,
        "dessin": "ornement_cerisier_japon",
        "largeur": 2,
        "hauteur": 2,
        "ornement": true
      },
      "ornement_erable_rouge": {
        "nom": "Érable rouge",
        "objet": "ornement_erable_rouge",
        "dehors": true,
        "bloque": true,
        "dessin": "ornement_erable_rouge",
        "largeur": 2,
        "hauteur": 2,
        "ornement": true
      },
      "ornement_magnolia": {
        "nom": "Magnolia",
        "objet": "ornement_magnolia",
        "dehors": true,
        "bloque": true,
        "dessin": "ornement_magnolia",
        "largeur": 2,
        "hauteur": 2,
        "ornement": true
      },
      "ornement_saule_pleureur": {
        "nom": "Saule pleureur",
        "objet": "ornement_saule_pleureur",
        "dehors": true,
        "bloque": true,
        "dessin": "ornement_saule_pleureur",
        "largeur": 2,
        "hauteur": 2,
        "ornement": true
      },
      "enseigne_bois": {
        "nom": "Enseigne de ferme en bois gravé",
        "objet": "enseigne_bois",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_bois",
        "largeur": 2,
        "peinture": "enseigne_bois",
        "enseigne": "bois"
      },
      "boite_lettres_bois": {
        "nom": "Boîte aux lettres en bois",
        "objet": "boite_lettres_bois",
        "dehors": true,
        "bloque": true,
        "dessin": "boite_lettres_bois",
        "peinture": "enseigne_bois",
        "boite_lettres": true
      },
      "enseigne_email": {
        "nom": "Enseigne de ferme émaillée",
        "objet": "enseigne_email",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_email",
        "largeur": 2,
        "peinture": "enseigne_email",
        "enseigne": "email"
      },
      "boite_lettres_email": {
        "nom": "Boîte aux lettres émaillée",
        "objet": "boite_lettres_email",
        "dehors": true,
        "bloque": true,
        "dessin": "boite_lettres_email",
        "peinture": "enseigne_email",
        "boite_lettres": true
      },
      "enseigne_fer": {
        "nom": "Enseigne de ferme en fer forgé",
        "objet": "enseigne_fer",
        "dehors": true,
        "bloque": true,
        "dessin": "enseigne_fer",
        "largeur": 2,
        "peinture": "enseigne_fer",
        "enseigne": "fer"
      },
      "boite_lettres_fer": {
        "nom": "Boîte aux lettres en fer forgé",
        "objet": "boite_lettres_fer",
        "dehors": true,
        "bloque": true,
        "dessin": "boite_lettres_fer",
        "peinture": "enseigne_fer",
        "boite_lettres": true
      },
      "chalet_lit": {
        "nom": "Lit de chalet",
        "objet": "chalet_lit",
        "meuble": "chalet_lit",
        "dedans": true,
        "lit": true,
        "hauteur": 2,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "chalet_chevet": {
        "nom": "Chevet de chalet",
        "objet": "chalet_chevet",
        "meuble": "chalet_chevet",
        "dedans": true,
        "bloque": true,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "chalet_tapis": {
        "nom": "Tapis alpin",
        "objet": "chalet_tapis",
        "meuble": "chalet_tapis",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "tourne": true,
        "profil": [2, 3],
        "piece": "chambre",
        "boutique": true
      },
      "chalet_tableau": {
        "nom": "Tableau : le sommet enneigé",
        "objet": "chalet_tableau",
        "meuble": "chalet_tableau",
        "sur": "mur",
        "piece": "chambre",
        "boutique": true
      },
      "sol_meleze": { "nom": "Plancher de mélèze", "objet": "sol_meleze", "sol": true, "boutique": true },
      "cottage_lit": {
        "nom": "Lit de cottage",
        "objet": "cottage_lit",
        "meuble": "cottage_lit",
        "dedans": true,
        "lit": true,
        "hauteur": 2,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "cottage_chevet": {
        "nom": "Chevet de cottage",
        "objet": "cottage_chevet",
        "meuble": "cottage_chevet",
        "dedans": true,
        "bloque": true,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "cottage_tapis": {
        "nom": "Tapis aux roses",
        "objet": "cottage_tapis",
        "meuble": "cottage_tapis",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "tourne": true,
        "profil": [2, 3],
        "piece": "chambre",
        "boutique": true
      },
      "cottage_tableau": {
        "nom": "Tableau : le jardin du cottage",
        "objet": "cottage_tableau",
        "meuble": "cottage_tableau",
        "sur": "mur",
        "piece": "chambre",
        "boutique": true
      },
      "sol_blanchi": { "nom": "Plancher blanchi", "objet": "sol_blanchi", "sol": true, "boutique": true },
      "mer_lit": {
        "nom": "Lit de bord de mer",
        "objet": "mer_lit",
        "meuble": "mer_lit",
        "dedans": true,
        "lit": true,
        "hauteur": 2,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "mer_chevet": {
        "nom": "Chevet de bord de mer",
        "objet": "mer_chevet",
        "meuble": "mer_chevet",
        "dedans": true,
        "bloque": true,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "mer_tapis": {
        "nom": "Tapis de jute",
        "objet": "mer_tapis",
        "meuble": "mer_tapis",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "tourne": true,
        "profil": [2, 3],
        "piece": "chambre",
        "boutique": true
      },
      "mer_tableau": {
        "nom": "Tableau : le phare",
        "objet": "mer_tableau",
        "meuble": "mer_tableau",
        "sur": "mur",
        "piece": "chambre",
        "boutique": true
      },
      "sol_flotte": { "nom": "Plancher flotté", "objet": "sol_flotte", "sol": true, "boutique": true },
      "fee_lit": {
        "nom": "Lit féerique",
        "objet": "fee_lit",
        "meuble": "fee_lit",
        "dedans": true,
        "lit": true,
        "hauteur": 2,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "fee_chevet": {
        "nom": "Chevet féerique",
        "objet": "fee_chevet",
        "meuble": "fee_chevet",
        "dedans": true,
        "bloque": true,
        "tourne": true,
        "piece": "chambre",
        "boutique": true
      },
      "fee_tapis": {
        "nom": "Tapis arc-en-ciel",
        "objet": "fee_tapis",
        "meuble": "fee_tapis",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "tourne": true,
        "profil": [2, 3],
        "piece": "chambre",
        "boutique": true
      },
      "fee_tableau": {
        "nom": "Tableau : la licorne",
        "objet": "fee_tableau",
        "meuble": "fee_tableau",
        "sur": "mur",
        "piece": "chambre",
        "boutique": true
      },
      "sol_pastel": { "nom": "Parquet pastel", "objet": "sol_pastel", "sol": true, "boutique": true },
      "sapin_noel": {
        "nom": "Sapin de Noël",
        "objet": "sapin_noel",
        "meuble": "sapin_noel",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "piece": "salon",
        "boutique": true
      },
      "couronne_noel": {
        "nom": "Couronne de Noël",
        "objet": "couronne_noel",
        "meuble": "couronne_noel",
        "sur": "mur",
        "piece": "salon",
        "boutique": true
      },
      "bonhomme_neige": {
        "nom": "Bonhomme de neige",
        "objet": "bonhomme_neige",
        "dehors": true,
        "bloque": true,
        "dessin": "bonhomme_neige",
        "boutique": true
      },
      "citrouille_halloween": {
        "nom": "Citrouille sculptée",
        "objet": "citrouille_halloween",
        "dehors": true,
        "bloque": true,
        "dessin": "citrouille_halloween",
        "boutique": true
      },
      "lunette_astro": { "nom": "Lunette astronomique", "objet": "lunette_astro", "dehors": true, "bloque": true, "dessin": "lunette", "largeur": 2 },
      "machine_bulles": { "nom": "Machine à bulles", "objet": "machine_bulles", "dehors": true, "bloque": true, "dessin": "machine_bulles" },
      "tas_citrouilles": {
        "nom": "Tas de citrouilles",
        "objet": "tas_citrouilles",
        "dehors": true,
        "bloque": true,
        "dessin": "tas_citrouilles",
        "largeur": 2,
        "boutique": true
      },
      "panier_oeufs": {
        "nom": "Panier d'œufs peints",
        "objet": "panier_oeufs",
        "dehors": true,
        "bloque": true,
        "dessin": "panier_oeufs",
        "boutique": true
      },
      "oeuf_geant": { "nom": "Œuf de Pâques géant", "objet": "oeuf_geant", "dehors": true, "bloque": true, "dessin": "oeuf_geant", "boutique": true },
      "pergola": { "nom": "Pergola fleurie", "objet": "pergola", "bloque": false, "tourne": "symetrique" },
      "bac_lavande": { "nom": "Bac de lavande (ancien)", "objet": "bac_lavande", "bloque": true, "fleurs": true, "tourne": "symetrique" },
      "asperseur": { "nom": "Asperseur", "objet": "asperseur", "dehors": true, "serre": true, "bloque": true },
      "station_arrosage": {
        "nom": "Station d'arrosage",
        "objet": "station_arrosage",
        "meuble": "station_arrosage",
        "bloque": true,
        "unique": true,
        "arrosage": true
      },
      "entonnoir": { "nom": "Entonnoir", "objet": "entonnoir", "bloque": true, "botteleuse": "entonnoir" },
      "botteleuse": { "nom": "Botteleuse", "objet": "botteleuse", "bloque": true, "botteleuse": "machine" },
      "convoyeur": { "nom": "Convoyeur", "objet": "convoyeur", "bloque": true, "botteleuse": "convoyeur" },
      "reservoir": { "nom": "Réservoir", "objet": "reservoir", "bloque": true, "chaine": "reservoir" },
      "pressoir": { "nom": "Presse", "objet": "pressoir", "bloque": true, "chaine": "outil" },
      "centrifugeuse": { "nom": "Centrifugeuse", "objet": "centrifugeuse", "bloque": true, "chaine": "outil" },
      "mixeur": { "nom": "Mixeur", "objet": "mixeur", "bloque": true, "chaine": "outil" },
      "chaudron": { "nom": "Chaudron", "objet": "chaudron", "bloque": true, "chaine": "outil" },
      "tonneau": { "nom": "Tonneau", "objet": "tonneau", "bloque": true, "chaine": "outil" },
      "ensacheuse": { "nom": "Ensacheuse", "objet": "ensacheuse", "bloque": true, "chaine": "outil" },
      "tonnelet": { "nom": "Tonnelet", "objet": "tonnelet", "dehors": true, "bloque": true, "tonnelet": true },
      "compost": { "nom": "Bac à compost", "objet": "bac_compost", "dehors": true, "bloque": true, "compost": true },
      "distributeur": {
        "nom": "Distributeur de grain",
        "objet": "distributeur",
        "dehors": true,
        "bloque": true,
        "distributeur": "machine",
        "dessin": "distributeur"
      },
      "mangeoire_grain": {
        "nom": "Mangeoire à grain",
        "objet": "mangeoire_grain",
        "dehors": true,
        "bloque": true,
        "distributeur": "mangeoire",
        "dessin": "mangeoire_grain",
        "largeur": 2
      },
      "meuble_chaise": { "nom": "Chaise", "objet": "meuble_chaise", "meuble": "chaise", "dedans": true, "bloque": true, "siege": 1, "tourne": true },
      "meuble_table": {
        "nom": "Table",
        "objet": "meuble_table",
        "meuble": "table",
        "dedans": true,
        "bloque": true,
        "largeur": 3,
        "tourne": true,
        "plateau": 12,
        "plateauCases": [0]
      },
      "meuble_tapis_1": {
        "nom": "Tapis tressé",
        "objet": "meuble_tapis_1",
        "meuble": "tapis_1",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "tourne": true,
        "profil": [2, 3]
      },
      "meuble_tapis_2": {
        "nom": "Tapis rouge",
        "objet": "meuble_tapis_2",
        "meuble": "tapis_2",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "hauteur": 2,
        "tourne": true
      },
      "meuble_tapis_3": {
        "nom": "Tapis bleu",
        "objet": "meuble_tapis_3",
        "meuble": "tapis_3",
        "dedans": true,
        "plat": true,
        "largeur": 3,
        "tourne": true,
        "profil": [2, 3]
      },
      "meuble_lit_adulte": {
        "nom": "Lit adulte",
        "objet": "meuble_lit_adulte",
        "meuble": "lit_adulte",
        "dedans": true,
        "lit": true,
        "hauteur": 2,
        "tourne": true
      },
      "meuble_lit_enfant": {
        "nom": "Lit enfant",
        "objet": "meuble_lit_enfant",
        "meuble": "lit_enfant",
        "dedans": true,
        "lit": true,
        "hauteur": 2,
        "tourne": true
      },
      "meuble_chevet": { "nom": "Table de chevet", "objet": "meuble_chevet", "meuble": "chevet", "dedans": true, "bloque": true, "tourne": true },
      "meuble_canape": {
        "nom": "Canapé",
        "objet": "meuble_canape",
        "meuble": "canape",
        "dedans": true,
        "bloque": true,
        "siege": 3,
        "largeur": 3,
        "tourne": true
      },
      "meuble_table_basse": {
        "nom": "Table basse",
        "objet": "meuble_table_basse",
        "meuble": "table_basse",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "tableau_liege": {
        "nom": "Tableau en liège",
        "objet": "tableau_liege",
        "meuble": "tableau_liege",
        "sur": "mur",
        "piece": "salon",
        "village": true
      },
      "tableau_ardoise": {
        "nom": "Tableau noir",
        "objet": "tableau_ardoise",
        "meuble": "tableau_ardoise",
        "sur": "mur",
        "piece": "salon",
        "village": true
      },
      "piano_droit": {
        "nom": "Piano droit",
        "objet": "piano_droit",
        "meuble": "piano_droit",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true,
        "piece": "salon",
        "village": true
      },
      "grainetier": {
        "nom": "Grainetier",
        "objet": "grainetier",
        "meuble": "grainetier",
        "dedans": true,
        "bloque": true,
        "piece": "salon",
        "village": true,
        "tourne": true
      },
      "meuble_tableau_1": { "nom": "Tableau : la ferme", "objet": "meuble_tableau_1", "meuble": "tableau_1", "sur": "mur" },
      "meuble_tableau_2": { "nom": "Tableau : le bouquet", "objet": "meuble_tableau_2", "meuble": "tableau_2", "sur": "mur" },
      "meuble_tableau_3": { "nom": "Tableau : la mer", "objet": "meuble_tableau_3", "meuble": "tableau_3", "sur": "mur" },
      "meuble_buffet": {
        "nom": "Buffet vaisselier",
        "objet": "meuble_buffet",
        "meuble": "buffet",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "meuble_commode": {
        "nom": "Commode",
        "objet": "meuble_commode",
        "meuble": "commode",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "meuble_armoire_chene": {
        "nom": "Armoire de chêne",
        "objet": "meuble_armoire_chene",
        "meuble": "armoire_chene",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "meuble_armoire_peinte": {
        "nom": "Armoire peinte",
        "objet": "meuble_armoire_peinte",
        "meuble": "armoire_peinte",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "meuble_armoire_glace": {
        "nom": "Armoire à glace",
        "objet": "meuble_armoire_glace",
        "meuble": "armoire_glace",
        "dedans": true,
        "bloque": true,
        "tourne": true
      },
      "meuble_cuisine_porte": {
        "nom": "Bas de cuisine à porte",
        "objet": "meuble_cuisine_porte",
        "meuble": "cuisine_porte",
        "dedans": true,
        "bloque": true,
        "tourne": true
      },
      "meuble_cuisine_tiroirs": {
        "nom": "Bas de cuisine à tiroirs",
        "objet": "meuble_cuisine_tiroirs",
        "meuble": "cuisine_tiroirs",
        "dedans": true,
        "bloque": true,
        "tourne": true
      },
      "meuble_cuisine_sauge": {
        "nom": "Bas de cuisine vitré",
        "objet": "meuble_cuisine_sauge",
        "meuble": "cuisine_sauge",
        "dedans": true,
        "bloque": true,
        "tourne": true
      },
      "meuble_poubelle": {
        "nom": "Poubelle",
        "objet": "meuble_poubelle",
        "meuble": "poubelle",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_bibliotheque": {
        "nom": "Bibliothèque étroite",
        "objet": "meuble_bibliotheque",
        "meuble": "bibliotheque",
        "dedans": true,
        "bloque": true,
        "tourne": true
      },
      "meuble_bibliotheque_vitree": {
        "nom": "Bibliothèque vitrée",
        "objet": "meuble_bibliotheque_vitree",
        "meuble": "bibliotheque_vitree",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "meuble_lampadaire": {
        "nom": "Lampadaire",
        "objet": "meuble_lampadaire",
        "meuble": "lampadaire",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_coffre_jouets": {
        "nom": "Coffre à jouets",
        "objet": "meuble_coffre_jouets",
        "meuble": "coffre_jouets",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": true
      },
      "meuble_plante_ficus": {
        "nom": "Ficus",
        "objet": "meuble_plante_ficus",
        "meuble": "plante_ficus",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_monstera": {
        "nom": "Monstera",
        "objet": "meuble_plante_monstera",
        "meuble": "plante_monstera",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_sansevieria": {
        "nom": "Sansevière",
        "objet": "meuble_plante_sansevieria",
        "meuble": "plante_sansevieria",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_cactus": {
        "nom": "Cactus cierge",
        "objet": "meuble_plante_cactus",
        "meuble": "plante_cactus",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_fougere": {
        "nom": "Fougère",
        "objet": "meuble_plante_fougere",
        "meuble": "plante_fougere",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_palmier": {
        "nom": "Palmier kentia",
        "objet": "meuble_plante_palmier",
        "meuble": "plante_palmier",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_citronnier": {
        "nom": "Citronnier",
        "objet": "meuble_plante_citronnier",
        "meuble": "plante_citronnier",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_orchidee": {
        "nom": "Orchidée",
        "objet": "meuble_plante_orchidee",
        "meuble": "plante_orchidee",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_aloe": {
        "nom": "Aloe vera",
        "objet": "meuble_plante_aloe",
        "meuble": "plante_aloe",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_plante_bonsai": {
        "nom": "Bonsaï",
        "objet": "meuble_plante_bonsai",
        "meuble": "plante_bonsai",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_tabouret": {
        "nom": "Tabouret",
        "objet": "meuble_tabouret",
        "meuble": "tabouret",
        "dedans": true,
        "bloque": true,
        "siege": 1,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_table_bancs": {
        "nom": "Table à bancs",
        "objet": "meuble_table_bancs",
        "meuble": "table_bancs",
        "dedans": true,
        "bloque": true,
        "siege": 3,
        "salle": true,
        "largeur": 3,
        "tourne": "symetrique",
        "plateau": 19
      },
      "meuble_table_taverne": {
        "nom": "Table de taverne",
        "objet": "meuble_table_taverne",
        "meuble": "table_taverne",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 3,
        "tourne": "symetrique",
        "plateau": 20
      },
      "meuble_table_ronde": {
        "nom": "Table ronde et ses chaises",
        "objet": "meuble_table_ronde",
        "meuble": "table_ronde",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "salle": true,
        "largeur": 3,
        "tourne": "symetrique",
        "plateau": 14,
        "plateauCases": [1]
      },
      "meuble_etagere_garnie": {
        "nom": "Étagère garnie",
        "objet": "meuble_etagere_garnie",
        "meuble": "etagere_garnie",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_buffet_chaud": {
        "nom": "Buffet chaud",
        "objet": "meuble_buffet_chaud",
        "meuble": "buffet_chaud",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_portemanteau": {
        "nom": "Portemanteau",
        "objet": "meuble_portemanteau",
        "meuble": "portemanteau",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_plan_travail": {
        "nom": "Plan de travail",
        "objet": "meuble_plan_travail",
        "meuble": "plan_travail",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_etagere_bocaux": {
        "nom": "Étagère à bocaux",
        "objet": "meuble_etagere_bocaux",
        "meuble": "etagere_bocaux",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_ustensiles": { "nom": "Ustensiles suspendus", "objet": "meuble_ustensiles", "meuble": "ustensiles", "sur": "mur", "salle": true },
      "meuble_pile_buches": {
        "nom": "Pile de bûches",
        "objet": "meuble_pile_buches",
        "meuble": "pile_buches",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_tas_buches": {
        "nom": "Tas de bûches",
        "objet": "meuble_tas_buches",
        "meuble": "tas_buches",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_sacs_farine": {
        "nom": "Sacs de farine",
        "objet": "meuble_sacs_farine",
        "meuble": "sacs_farine",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_tonneau": {
        "nom": "Barrique",
        "objet": "meuble_tonneau",
        "meuble": "tonneau",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_tonneau_robinet": {
        "nom": "Tonneau à robinet",
        "objet": "meuble_tonneau_robinet",
        "meuble": "tonneau_robinet",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_fontaine_eau": {
        "nom": "Fontaine à eau",
        "objet": "meuble_fontaine_eau",
        "meuble": "fontaine_eau",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_marmite": {
        "nom": "Marmite",
        "objet": "meuble_marmite",
        "meuble": "marmite",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_ardoise_menu": {
        "nom": "Ardoise du menu",
        "objet": "meuble_ardoise_menu",
        "meuble": "ardoise_menu",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_menu_mural": { "nom": "Menu mural", "objet": "meuble_menu_mural", "meuble": "menu_mural", "sur": "mur", "salle": true },
      "meuble_panneau_affichage": {
        "nom": "Panneau d'affichage",
        "objet": "meuble_panneau_affichage",
        "meuble": "panneau_affichage",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_porte_parapluies": {
        "nom": "Porte-parapluies",
        "objet": "meuble_porte_parapluies",
        "meuble": "porte_parapluies",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_tapis_long": {
        "nom": "Tapis long",
        "objet": "meuble_tapis_long",
        "meuble": "tapis_long",
        "dedans": true,
        "plat": true,
        "salle": true,
        "largeur": 2,
        "hauteur": 3,
        "tourne": "symetrique"
      },
      "meuble_tapis_frange": {
        "nom": "Tapis à franges",
        "objet": "meuble_tapis_frange",
        "meuble": "tapis_frange",
        "dedans": true,
        "plat": true,
        "salle": true,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_tapis_brode": {
        "nom": "Tapis brodé",
        "objet": "meuble_tapis_brode",
        "meuble": "tapis_brode",
        "dedans": true,
        "plat": true,
        "salle": true,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_plante_fougere_pot": {
        "nom": "Grande fougère en pot",
        "objet": "meuble_plante_fougere_pot",
        "meuble": "plante_fougere_pot",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_plante_palme_pot": {
        "nom": "Petit palmier en pot",
        "objet": "meuble_plante_palme_pot",
        "meuble": "plante_palme_pot",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_tonneau_fleuri": {
        "nom": "Tonneau fleuri",
        "objet": "meuble_tonneau_fleuri",
        "meuble": "tonneau_fleuri",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_tonneau_fleuri_mauve": {
        "nom": "Tonneau fleuri mauve",
        "objet": "meuble_tonneau_fleuri_mauve",
        "meuble": "tonneau_fleuri_mauve",
        "dedans": true,
        "bloque": true,
        "salle": true,
        "tourne": "symetrique"
      },
      "meuble_fanions": { "nom": "Guirlande de fanions", "objet": "meuble_fanions", "meuble": "fanions", "sur": "mur", "salle": true },
      "meuble_fanions_bleus": {
        "nom": "Guirlande de fanions bleus",
        "objet": "meuble_fanions_bleus",
        "meuble": "fanions_bleus",
        "sur": "mur",
        "salle": true
      },
      "meuble_bol_soupe": { "nom": "Bol de soupe", "objet": "meuble_bol_soupe", "meuble": "bol_soupe", "sur": "table" },
      "meuble_bol_soupe_tomate": { "nom": "Bol de soupe de tomate", "objet": "meuble_bol_soupe_tomate", "meuble": "bol_soupe_tomate", "sur": "table" },
      "meuble_bol_veloute": { "nom": "Bol de velouté", "objet": "meuble_bol_veloute", "meuble": "bol_veloute", "sur": "table" },
      "meuble_bol_porridge": { "nom": "Bol de porridge", "objet": "meuble_bol_porridge", "meuble": "bol_porridge", "sur": "table" },
      "meuble_assiette_salade": { "nom": "Assiette de salade", "objet": "meuble_assiette_salade", "meuble": "assiette_salade", "sur": "table" },
      "meuble_assiette_omelette": { "nom": "Assiette d'omelette", "objet": "meuble_assiette_omelette", "meuble": "assiette_omelette", "sur": "table" },
      "meuble_chope_bois": { "nom": "Chope de bois", "objet": "meuble_chope_bois", "meuble": "chope_bois", "sur": "table" },
      "meuble_tasse_bois": { "nom": "Tasse de bois", "objet": "meuble_tasse_bois", "meuble": "tasse_bois", "sur": "table" },
      "meuble_tasse": { "nom": "Tasse", "objet": "meuble_tasse", "meuble": "tasse", "sur": "table" },
      "meuble_gobelet": { "nom": "Gobelet", "objet": "meuble_gobelet", "meuble": "gobelet", "sur": "table" },
      "meuble_lanterne_table": { "nom": "Petite lanterne", "objet": "meuble_lanterne_table", "meuble": "lanterne_table", "sur": "table" },
      "meuble_lanterne_cuivre": { "nom": "Lanterne de cuivre", "objet": "meuble_lanterne_cuivre", "meuble": "lanterne_cuivre", "sur": "table" },
      "meuble_bougeoirs": { "nom": "Bougeoirs", "objet": "meuble_bougeoirs", "meuble": "bougeoirs", "sur": "table" },
      "meuble_mortier": { "nom": "Mortier et pilon", "objet": "meuble_mortier", "meuble": "mortier", "sur": "table" },
      "meuble_corbeille_pain": { "nom": "Corbeille de pain", "objet": "meuble_corbeille_pain", "meuble": "corbeille_pain", "sur": "table" },
      "meuble_caisse": { "nom": "Caisse enregistreuse", "objet": "meuble_caisse", "meuble": "caisse", "sur": "table" },
      "meuble_chopes_biere": { "nom": "Chopes de bière", "objet": "meuble_chopes_biere", "meuble": "chopes_biere", "sur": "table" },
      "meuble_planche_pain": { "nom": "Planche à pain", "objet": "meuble_planche_pain", "meuble": "planche_pain", "sur": "table" },
      "meuble_pains_planche": { "nom": "Pains sur leur planche", "objet": "meuble_pains_planche", "meuble": "pains_planche", "sur": "table" },
      "meuble_billard": {
        "nom": "Billard",
        "objet": "meuble_billard",
        "meuble": "billard",
        "dedans": true,
        "bloque": true,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_canape_coussins": {
        "nom": "Canapé à coussins",
        "objet": "meuble_canape_coussins",
        "meuble": "canape_coussins",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_table_basse_jeux": {
        "nom": "Table basse aux échecs",
        "objet": "meuble_table_basse_jeux",
        "meuble": "table_basse_jeux",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_panneau_liege": { "nom": "Panneau de liège", "objet": "meuble_panneau_liege", "meuble": "panneau_liege", "sur": "mur" },
      "meuble_guirlande_ampoules": {
        "nom": "Guirlande d'ampoules",
        "objet": "meuble_guirlande_ampoules",
        "meuble": "guirlande_ampoules",
        "sur": "mur"
      },
      "meuble_etagere_jeux": {
        "nom": "Étagère de livres et de jeux",
        "objet": "meuble_etagere_jeux",
        "meuble": "etagere_jeux",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_table_echecs": {
        "nom": "Table d'échecs et ses chaises",
        "objet": "meuble_table_echecs",
        "meuble": "table_echecs",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_boite_jeux": {
        "nom": "Boîte de jeux",
        "objet": "meuble_boite_jeux",
        "meuble": "boite_jeux",
        "dedans": true,
        "bloque": true,
        "piece": "salon",
        "tourne": "symetrique"
      },
      "meuble_cible_flechettes": { "nom": "Cible de fléchettes", "objet": "meuble_cible_flechettes", "meuble": "cible_flechettes", "sur": "mur" },
      "meuble_ardoise_scores": { "nom": "Ardoise des scores", "objet": "meuble_ardoise_scores", "meuble": "ardoise_scores", "sur": "mur" },
      "meuble_bar_cafe": {
        "nom": "Coin café",
        "objet": "meuble_bar_cafe",
        "meuble": "bar_cafe",
        "dedans": true,
        "bloque": true,
        "largeur": 3,
        "tourne": "symetrique"
      },
      "meuble_fanions_couleurs": { "nom": "Fanions de couleurs", "objet": "meuble_fanions_couleurs", "meuble": "fanions_couleurs", "sur": "mur" },
      "meuble_paillasson": {
        "nom": "Paillasson",
        "objet": "meuble_paillasson",
        "meuble": "paillasson",
        "dedans": true,
        "plat": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_gramophone": {
        "nom": "Gramophone",
        "objet": "meuble_gramophone",
        "meuble": "gramophone",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_guitare": { "nom": "Guitare", "objet": "meuble_guitare", "meuble": "guitare", "dedans": true, "bloque": true, "tourne": "symetrique" },
      "meuble_porte_queues": {
        "nom": "Porte-queues de billard",
        "objet": "meuble_porte_queues",
        "meuble": "porte_queues",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_jeux_societe": { "nom": "Jeux de société", "objet": "meuble_jeux_societe", "meuble": "jeux_societe", "sur": "table" },
      "meuble_tasses_cafe": { "nom": "Tasses à café", "objet": "meuble_tasses_cafe", "meuble": "tasses_cafe", "sur": "table" },
      "meuble_mug": { "nom": "Grande tasse", "objet": "meuble_mug", "meuble": "mug", "sur": "table" },
      "meuble_papiers": { "nom": "Papiers", "objet": "meuble_papiers", "meuble": "papiers", "sur": "table" },
      "meuble_lettres": { "nom": "Lettres", "objet": "meuble_lettres", "meuble": "lettres", "sur": "table" },
      "meuble_abreuvoir": {
        "nom": "Abreuvoir",
        "objet": "meuble_abreuvoir",
        "meuble": "abreuvoir",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_bottes_foin": {
        "nom": "Bottes de foin",
        "objet": "meuble_bottes_foin",
        "meuble": "bottes_foin",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_botte_foin": {
        "nom": "Botte de foin",
        "objet": "meuble_botte_foin",
        "meuble": "botte_foin",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_sacs_grain": {
        "nom": "Sacs de grain",
        "objet": "meuble_sacs_grain",
        "meuble": "sacs_grain",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_tonneau_grain": {
        "nom": "Tonneau de grain",
        "objet": "meuble_tonneau_grain",
        "meuble": "tonneau_grain",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_seau_eau": {
        "nom": "Seau d'eau",
        "objet": "meuble_seau_eau",
        "meuble": "seau_eau",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_fourche": {
        "nom": "Fourche",
        "objet": "meuble_fourche",
        "meuble": "fourche",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_balai": {
        "nom": "Balai de paille",
        "objet": "meuble_balai",
        "meuble": "balai",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_tabouret_traite": {
        "nom": "Tabouret de traite",
        "objet": "meuble_tabouret_traite",
        "meuble": "tabouret_traite",
        "dedans": true,
        "bloque": true,
        "siege": 1,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_bidons_lait": {
        "nom": "Bidons de lait",
        "objet": "meuble_bidons_lait",
        "meuble": "bidons_lait",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_lanterne_etable": {
        "nom": "Lanterne d'étable",
        "objet": "meuble_lanterne_etable",
        "meuble": "lanterne_etable",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_fer_cheval": { "nom": "Fer à cheval", "objet": "meuble_fer_cheval", "meuble": "fer_cheval", "sur": "mur" },
      "meuble_panier_oeufs_frais": {
        "nom": "Panier d'œufs frais",
        "objet": "meuble_panier_oeufs_frais",
        "meuble": "panier_oeufs_frais",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_perchoir": {
        "nom": "Perchoir",
        "objet": "meuble_perchoir",
        "meuble": "perchoir",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_parc_poussins": {
        "nom": "Parc à poussins",
        "objet": "meuble_parc_poussins",
        "meuble": "parc_poussins",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_abreuvoir_volaille": {
        "nom": "Abreuvoir à volaille",
        "objet": "meuble_abreuvoir_volaille",
        "meuble": "abreuvoir_volaille",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_auge_grain": {
        "nom": "Auge à grain",
        "objet": "meuble_auge_grain",
        "meuble": "auge_grain",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_sacs_aliment": {
        "nom": "Sacs d'aliment",
        "objet": "meuble_sacs_aliment",
        "meuble": "sacs_aliment",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_panier_grain": {
        "nom": "Panier de grain",
        "objet": "meuble_panier_grain",
        "meuble": "panier_grain",
        "dedans": true,
        "bloque": true,
        "batiments": ["poulailler", "paturage", "ecurie"],
        "tourne": "symetrique"
      },
      "meuble_four_pain": {
        "nom": "Four à pain",
        "objet": "meuble_four_pain",
        "meuble": "four_pain",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_comptoir_vitre_pain": {
        "nom": "Comptoir vitré à pains",
        "objet": "meuble_comptoir_vitre_pain",
        "meuble": "comptoir_vitre_pain",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_etagere_pain": {
        "nom": "Étagère à pain",
        "objet": "meuble_etagere_pain",
        "meuble": "etagere_pain",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_etabli_petrissage": {
        "nom": "Établi de pétrissage",
        "objet": "meuble_etabli_petrissage",
        "meuble": "etabli_petrissage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_petrin_bois": {
        "nom": "Pétrin en bois",
        "objet": "meuble_petrin_bois",
        "meuble": "petrin_bois",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_rack_baguettes": {
        "nom": "Panier à baguettes",
        "objet": "meuble_rack_baguettes",
        "meuble": "rack_baguettes",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_meuble_farines": {
        "nom": "Meuble à farines",
        "objet": "meuble_meuble_farines",
        "meuble": "meuble_farines",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_presentoir_viennoiseries": {
        "nom": "Présentoir à viennoiseries",
        "objet": "meuble_presentoir_viennoiseries",
        "meuble": "presentoir_viennoiseries",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_banc_attente": {
        "nom": "Banc d'attente",
        "objet": "meuble_banc_attente",
        "meuble": "banc_attente",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_chevalet_menu": {
        "nom": "Chevalet du menu",
        "objet": "meuble_chevalet_menu",
        "meuble": "chevalet_menu",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["boulangerie"]
      },
      "meuble_comptoir_mesurer": {
        "nom": "Comptoir à mesurer",
        "objet": "meuble_comptoir_mesurer",
        "meuble": "comptoir_mesurer",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_portant_vetements": {
        "nom": "Portant à vêtements",
        "objet": "meuble_portant_vetements",
        "meuble": "portant_vetements",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_etagere_tissus": {
        "nom": "Étagère à tissus",
        "objet": "meuble_etagere_tissus",
        "meuble": "etagere_tissus",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_meuble_bobines": {
        "nom": "Meuble à bobines",
        "objet": "meuble_meuble_bobines",
        "meuble": "meuble_bobines",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_table_couture": {
        "nom": "Table de couture",
        "objet": "meuble_table_couture",
        "meuble": "table_couture",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_mannequin_couture": {
        "nom": "Mannequin de couture",
        "objet": "meuble_mannequin_couture",
        "meuble": "mannequin_couture",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_cabine_essayage": {
        "nom": "Cabine d'essayage",
        "objet": "meuble_cabine_essayage",
        "meuble": "cabine_essayage",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_miroir_psyche": {
        "nom": "Miroir psyché",
        "objet": "meuble_miroir_psyche",
        "meuble": "miroir_psyche",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_presentoir_chapeaux": {
        "nom": "Présentoir à chapeaux",
        "objet": "meuble_presentoir_chapeaux",
        "meuble": "presentoir_chapeaux",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_etagere_laines": {
        "nom": "Étagère à laines",
        "objet": "meuble_etagere_laines",
        "meuble": "etagere_laines",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["mercerie"]
      },
      "meuble_etabli_menuisier": {
        "nom": "Établi de menuisier",
        "objet": "meuble_etabli_menuisier",
        "meuble": "etabli_menuisier",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_table_sciage": {
        "nom": "Table de sciage",
        "objet": "meuble_table_sciage",
        "meuble": "table_sciage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_rack_planches": {
        "nom": "Rack à planches",
        "objet": "meuble_rack_planches",
        "meuble": "rack_planches",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_armoire_sculptee": {
        "nom": "Armoire sculptée",
        "objet": "meuble_armoire_sculptee",
        "meuble": "armoire_sculptee",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_table_bois_massif": {
        "nom": "Table en bois massif",
        "objet": "meuble_table_bois_massif",
        "meuble": "table_bois_massif",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_chaise_artisan": {
        "nom": "Chaise d'artisan",
        "objet": "meuble_chaise_artisan",
        "meuble": "chaise_artisan",
        "dedans": true,
        "bloque": true,
        "siege": 1,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_buffet_chene": {
        "nom": "Buffet en chêne",
        "objet": "meuble_buffet_chene",
        "meuble": "buffet_chene",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_ratelier_outils": {
        "nom": "Râtelier à outils",
        "objet": "meuble_ratelier_outils",
        "meuble": "ratelier_outils",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_poste_tournage": {
        "nom": "Tour à bois",
        "objet": "meuble_poste_tournage",
        "meuble": "poste_tournage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_coffre_chantier": {
        "nom": "Coffre de chantier",
        "objet": "meuble_coffre_chantier",
        "meuble": "coffre_chantier",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["scierie"]
      },
      "meuble_fourneau_forge": {
        "nom": "Fourneau de forge",
        "objet": "meuble_fourneau_forge",
        "meuble": "fourneau_forge",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_enclume_billot": {
        "nom": "Enclume sur billot",
        "objet": "meuble_enclume_billot",
        "meuble": "enclume_billot",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_grand_soufflet": {
        "nom": "Grand soufflet",
        "objet": "meuble_grand_soufflet",
        "meuble": "grand_soufflet",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_etabli_etau": {
        "nom": "Établi à étau",
        "objet": "meuble_etabli_etau",
        "meuble": "etabli_etau",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_bac_trempe": {
        "nom": "Bac de trempe",
        "objet": "meuble_bac_trempe",
        "meuble": "bac_trempe",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_support_outils": {
        "nom": "Support à outils",
        "objet": "meuble_support_outils",
        "meuble": "support_outils",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_coffre_charbon": {
        "nom": "Coffre à charbon",
        "objet": "meuble_coffre_charbon",
        "meuble": "coffre_charbon",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_etagere_lingots": {
        "nom": "Étagère à lingots",
        "objet": "meuble_etagere_lingots",
        "meuble": "etagere_lingots",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["forge"]
      },
      "meuble_bureau_maitre": {
        "nom": "Bureau du maître",
        "objet": "meuble_bureau_maitre",
        "meuble": "bureau_maitre",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_tableau_noir": { "nom": "Tableau noir mural", "objet": "meuble_tableau_noir", "meuble": "tableau_noir", "sur": "mur" },
      "meuble_pupitre_ecolier": {
        "nom": "Pupitre d'écolier",
        "objet": "meuble_pupitre_ecolier",
        "meuble": "pupitre_ecolier",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_banc_bois": {
        "nom": "Banc d'école",
        "objet": "meuble_banc_bois",
        "meuble": "banc_bois",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_bibliotheque_scolaire": {
        "nom": "Bibliothèque scolaire",
        "objet": "meuble_bibliotheque_scolaire",
        "meuble": "bibliotheque_scolaire",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_casiers_ardoises": {
        "nom": "Casiers à ardoises",
        "objet": "meuble_casiers_ardoises",
        "meuble": "casiers_ardoises",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_table_lecture": {
        "nom": "Table de lecture",
        "objet": "meuble_table_lecture",
        "meuble": "table_lecture",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_support_carte": {
        "nom": "Carte et globe",
        "objet": "meuble_support_carte",
        "meuble": "support_carte",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_porte_manteaux": {
        "nom": "Portemanteau d'école",
        "objet": "meuble_porte_manteaux",
        "meuble": "porte_manteaux",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_poele_bois": {
        "nom": "Poêle à bois",
        "objet": "meuble_poele_bois",
        "meuble": "poele_bois",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_meuble_grainier": {
        "nom": "Meuble à tiroirs de graines",
        "objet": "meuble_meuble_grainier",
        "meuble": "meuble_grainier",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_etagere_bocaux_graines": {
        "nom": "Étagère à bocaux de graines",
        "objet": "meuble_etagere_bocaux_graines",
        "meuble": "etagere_bocaux_graines",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_comptoir_pesee": {
        "nom": "Comptoir de pesée",
        "objet": "meuble_comptoir_pesee",
        "meuble": "comptoir_pesee",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_presentoir_sachets": {
        "nom": "Présentoir à sachets",
        "objet": "meuble_presentoir_sachets",
        "meuble": "presentoir_sachets",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_table_germination": {
        "nom": "Table de germination",
        "objet": "meuble_table_germination",
        "meuble": "table_germination",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_etagere_culture": {
        "nom": "Étagère de culture",
        "objet": "meuble_etagere_culture",
        "meuble": "etagere_culture",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_bureau_botanique": {
        "nom": "Bureau de botaniste",
        "objet": "meuble_bureau_botanique",
        "meuble": "bureau_botanique",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_palette_sacs": {
        "nom": "Palette de sacs de graines",
        "objet": "meuble_palette_sacs",
        "meuble": "palette_sacs",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_support_sechage": {
        "nom": "Séchoir à plantes",
        "objet": "meuble_support_sechage",
        "meuble": "support_sechage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_chariot_graines": {
        "nom": "Chariot à graines",
        "objet": "meuble_chariot_graines",
        "meuble": "chariot_graines",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_etagere_affinage": {
        "nom": "Étagère d'affinage",
        "objet": "meuble_etagere_affinage",
        "meuble": "etagere_affinage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_comptoir_vitre_fromage": {
        "nom": "Comptoir vitré à fromages",
        "objet": "meuble_comptoir_vitre_fromage",
        "meuble": "comptoir_vitre_fromage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_presse_fromage": {
        "nom": "Presse à fromage",
        "objet": "meuble_presse_fromage",
        "meuble": "presse_fromage",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_baratte": {
        "nom": "Baratte à beurre",
        "objet": "meuble_baratte",
        "meuble": "baratte",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_rack_bidons": {
        "nom": "Rack à bidons de lait",
        "objet": "meuble_rack_bidons",
        "meuble": "rack_bidons",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_table_egouttage": {
        "nom": "Table d'égouttage",
        "objet": "meuble_table_egouttage",
        "meuble": "table_egouttage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_vaisselier": {
        "nom": "Vaisselier",
        "objet": "meuble_vaisselier",
        "meuble": "vaisselier",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_niche_fromages": {
        "nom": "Niche à fromages",
        "objet": "meuble_niche_fromages",
        "meuble": "niche_fromages",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_presentoir_paniers": {
        "nom": "Présentoir à paniers",
        "objet": "meuble_presentoir_paniers",
        "meuble": "presentoir_paniers",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_banc_degustation": {
        "nom": "Banc de dégustation",
        "objet": "meuble_banc_degustation",
        "meuble": "banc_degustation",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "largeur": 2,
        "tourne": "symetrique",
        "commerces": ["fromagerie"]
      },
      "meuble_bureau_maire": {
        "nom": "Bureau du maire",
        "objet": "meuble_bureau_maire",
        "meuble": "bureau_maire",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_fauteuil_maire": {
        "nom": "Fauteuil du maire",
        "objet": "meuble_fauteuil_maire",
        "meuble": "fauteuil_maire",
        "dedans": true,
        "bloque": true,
        "siege": 1,
        "tourne": "symetrique"
      },
      "meuble_table_conseil": {
        "nom": "Table du conseil",
        "objet": "meuble_table_conseil",
        "meuble": "table_conseil",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_pupitre_discours": {
        "nom": "Pupitre de discours",
        "objet": "meuble_pupitre_discours",
        "meuble": "pupitre_discours",
        "dedans": true,
        "bloque": true,
        "tourne": "symetrique"
      },
      "meuble_meuble_archives": {
        "nom": "Meuble d'archives",
        "objet": "meuble_meuble_archives",
        "meuble": "meuble_archives",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_bibliotheque_actes": {
        "nom": "Bibliothèque des actes",
        "objet": "meuble_bibliotheque_actes",
        "meuble": "bibliotheque_actes",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_comptoir_accueil": {
        "nom": "Comptoir d'accueil",
        "objet": "meuble_comptoir_accueil",
        "meuble": "comptoir_accueil",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_tableau_affichage": {
        "nom": "Tableau d'affichage",
        "objet": "meuble_tableau_affichage",
        "meuble": "tableau_affichage",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_banc_public": {
        "nom": "Banc du public",
        "objet": "meuble_banc_public",
        "meuble": "banc_public",
        "dedans": true,
        "bloque": true,
        "siege": 2,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "meuble_vitrine_honneur": {
        "nom": "Vitrine d'honneur",
        "objet": "meuble_vitrine_honneur",
        "meuble": "vitrine_honneur",
        "dedans": true,
        "bloque": true,
        "largeur": 2,
        "tourne": "symetrique"
      },
      "atelier": { "nom": "Atelier", "bloque": true, "ferme": true }
    },
    "PIECE_MAX": 400,
    "ENCLOS_MAX": 1200,
    "BOITE": { "PLATS": 6, "QUANTITE": 10 },
    "HAUTEUR_MAX": 3,
    "MOULIN": { "HAUTEUR": 3 },
    "CATEGORIES": {
      "batir": {
        "nom": "Bâtir",
        "icone": "🧱",
        "murs": true,
        "blocs": [
          "porte",
          "porte_chene",
          "porte_vitree",
          "porte_grange",
          "porte_bleue",
          "porte_fer",
          "porte_ecurie",
          "porte_blanche",
          "plancher",
          "sol_dalles",
          "sol_carrelage",
          "sol_tomettes",
          "sol_chevrons",
          "sol_marbre",
          "sol_paves",
          "sol_mosaique",
          "sol_meleze",
          "sol_blanchi",
          "sol_flotte",
          "sol_pastel",
          "chemin",
          "pave",
          "trottoir",
          "pont_planches",
          "sol_pas_ardoise",
          "sol_pas_pierre",
          "sol_pas_bois",
          "barriere",
          "barriere_blanche",
          "barriere_rouge",
          "barriere_grise",
          "barriere_chene",
          "barriere_verte",
          "barriere_lavande",
          "portail",
          "escalier"
        ]
      },
      "maison": {
        "nom": "Maison",
        "icone": "🏠",
        "blocs": [
          "tente",
          "paillasse",
          "coffre",
          "coffre_construction",
          "gestionnaire_coffres",
          "boite_nourriture",
          "boite_aux_lettres",
          "coffre_commun",
          "refrigerateur",
          "pupitre_chef",
          "meuble_boite_jeux",
          "four",
          "cuisiniere",
          "mortier",
          "candelabre"
        ]
      },
      "meubles": { "nom": "Meubles", "icone": "🛏", "meubles": true },
      "elevage": {
        "nom": "Élevage",
        "icone": "🐔",
        "blocs": ["nichoir", "distributeur", "mangeoire_grain", "mangeoire", "ratelier", "bac_semis", "ruche", "compost", "bloc_silo", "meule"]
      },
      "jardin": {
        "nom": "Jardin",
        "icone": "🌷",
        "blocs": [
          "table_jardin",
          "chaise_jardin",
          "banc_jardin",
          "machine_bulles",
          "lunette_astro",
          "bac_carre",
          "bac_rond",
          "bac_long",
          "banc_rondins",
          "table_rondins",
          "chaise_peinte",
          "jarre_coquillages",
          "lanterne_papier",
          "bassin",
          "banc_pierre",
          "jardiniere_pierre",
          "pergola",
          "bac_fleurs",
          "bac_lavande",
          "bassin_nenuphars",
          "rosier_multicolore",
          "rosier_rouge",
          "rosier_blanc",
          "rosier_jaune",
          "guirlande_blanche",
          "guirlande_multicolore",
          "guirlande_etoiles",
          "guirlande_coeurs",
          "fontaine_pierre",
          "fontaine_marbre",
          "fontaine_grenouille",
          "fontaine_angelot",
          "ornement_cerisier_japon",
          "ornement_erable_rouge",
          "ornement_magnolia",
          "ornement_saule_pleureur",
          "panneau_village",
          "enseigne_bois",
          "boite_lettres_bois",
          "enseigne_email",
          "boite_lettres_email",
          "enseigne_fer",
          "boite_lettres_fer",
          "bonhomme_neige",
          "citrouille_halloween",
          "tas_citrouilles",
          "lavoir",
          "kiosque",
          "fontaine_village",
          "four_commun",
          "panier_oeufs",
          "oeuf_geant"
        ]
      },
      "energie": { "nom": "Énergie", "icone": "⚡", "blocs": ["puits", "asperseur", "station_arrosage", "panneau", "batterie"] },
      "machines": {
        "nom": "Machines",
        "icone": "⚙️",
        "blocs": [
          "atelier",
          "entonnoir",
          "botteleuse",
          "convoyeur",
          "reservoir",
          "pressoir",
          "centrifugeuse",
          "mixeur",
          "chaudron",
          "tonneau",
          "ensacheuse",
          "tonnelet",
          "quai_chargement"
        ]
      },
      "commerces": {
        "nom": "Commerces",
        "icone": "🏪",
        "blocs": [
          "comptoir_port",
          "enclume_foyer",
          "scie_long",
          "four_boulanger",
          "cave_affinage",
          "rouet_metier",
          "comptoir",
          "enseigne_forge",
          "enseigne_scierie",
          "enseigne_boulangerie",
          "enseigne_fromagerie",
          "enseigne_mercerie",
          "etabli_epicerie",
          "enseigne_epicerie"
        ]
      }
    },
    "SILO": { "LARGEUR": 2, "HAUTEUR": 3, "HAUTEUR_MAX": 6, "BLES_PAR_BLOC": 10 },
    "ARBRE_ECART": 3,
    "BONHEUR_SANS_COUCHAGE": 0,
    "RAMASSAGE": {
      "petite_pierre": { "nom": "Petite pierre", "objet": "pierre", "nombre": 14 },
      "morceau_bois": { "nom": "Morceau de bois", "objet": "bois", "nombre": 14 },
      "baies": {
        "nom": "Baies",
        "objet": "baies",
        "nombre": 32,
        "quantite": 3,
        "parTaille": { "petit": 3, "grand": 5 },
        "buissons": true,
        "gratuit": true
      }
    },
    "RAMASSAGE_DEPART": { "RAYON": [2, 7], "petite_pierre": 6, "morceau_bois": 9 }
  },
  "DISTRIBUTEUR": { "NOM": "Distributeur de grain", "ICONE": "🌾‍⚙️", "CAPACITE": 40, "HEURE": 7 },
  "CHAINES": {
    "NOM": "Chaîne de production",
    "ICONE": "🏭",
    "RESERVOIR": 30,
    "TAS": 12,
    "OUTILS": {
      "pressoir": { "whParS": 20, "secondes": 8 },
      "centrifugeuse": { "whParS": 25, "secondes": 10 },
      "mixeur": { "whParS": 15, "secondes": 6 },
      "chaudron": { "whParS": 30, "secondes": 12 },
      "tonneau": { "whParS": 5, "secondes": 40 },
      "ensacheuse": { "whParS": 10, "secondes": 6 }
    },
    "RECETTES": {
      "huile": ["pressoir"],
      "jus_fruits": ["mixeur", "pressoir"],
      "fromage_frais": ["centrifugeuse", "pressoir"],
      "fromage_alpage": ["centrifugeuse", "pressoir", "tonneau"],
      "compote": ["mixeur", "chaudron"],
      "confiture_fraises": ["mixeur", "chaudron", "ensacheuse"],
      "biere_artisanale": ["chaudron", "tonneau"],
      "bocal_legumes": ["chaudron", "ensacheuse"]
    }
  },
  "TONNELET": {
    "NOM": "Tonnelet",
    "ICONE": "🛢️‍🧀",
    "OBJET": "tonnelet",
    "NUITS": 2,
    "AFFINE": { "tomme_alpage": "fromage_alpage", "mout_houblon": "biere_artisanale" }
  },
  "COMPOST": { "NOM": "Bac à compost", "ICONE": "🪵‍🍂", "OBJET": "compost", "ENGRAIS": "engrais", "PAR_ENGRAIS": 1, "MAX_ENGRAIS": 20 },
  "ARROSAGE": { "NOM": "Station d'arrosage", "BLOC": "station_arrosage", "MAX_ENGRAIS": 40, "PAR_ASPERSEUR": 1 },
  "BOTTELEUSE": { "NOM": "Botteleuse", "ICONE": "⚙️‍🌾", "FIBRES": 10, "VIBRE_S": 3, "PAILLE": 10, "CONVOYEUR": 2 },
  "STATIONS": {
    "four": { "nom": "Four", "article": "le", "icone": "🔥", "prixConstruction": 100, "debloque": ["recettes"], "action": "cuireFour" },
    "cuisine": { "nom": "Cuisine", "article": "la", "icone": "🍳", "prixConstruction": 150, "debloque": ["recettes"], "action": "cuisiner" },
    "moulin": { "nom": "Moulin", "article": "le", "icone": "⚙️", "prixConstruction": 120, "action": "moudre" },
    "mortier": { "nom": "Mortier", "article": "le", "icone": "⚱", "prixConstruction": 0, "action": "broyer" }
  },
  "CUISINE": {
    "COEF_PLAT": 130,
    "ENERGIE_EAU": 0,
    "PRIX_EAU": 1,
    "DIVISEUR_TEMPS": 2,
    "STATIONS_TEMPS_DIVISE": ["four", "cuisine"],
    "FILE": { "BASE": 3, "PRIX": [250, 600, 1500, 4000] },
    "STATIONS_NIVEAUX": ["four", "cuisine"]
  },
  "RECETTES": {
    "pain": {
      "nom": "Pain",
      "icone": "🍞",
      "station": "four",
      "temps": 20,
      "ingredients": [{ "item": "farine", "qte": 2 }],
      "eau": 1,
      "coefPrix": 160
    },
    "omelette": {
      "nom": "Omelette",
      "icone": "🍳‍🥚",
      "station": "cuisine",
      "temps": 15,
      "ingredients": [{ "item": "oeuf", "qte": 3 }, { "item": "huile", "qte": 1 }]
    },
    "ratatouille": {
      "nom": "Ratatouille",
      "icone": "🍲",
      "station": "cuisine",
      "temps": 30,
      "ingredients": [
        { "item": "tomate", "qte": 1 },
        { "item": "courgette", "qte": 1 },
        { "item": "aubergine", "qte": 1 },
        { "item": "huile", "qte": 1 }
      ]
    },
    "gratin_patates": {
      "nom": "Gratin de patates",
      "icone": "🥘",
      "station": "four",
      "temps": 30,
      "ingredients": [{ "item": "patate", "qte": 3 }, { "item": "oeuf", "qte": 1 }],
      "energieForcee": 150,
      "effet": { "actions": 2, "jusqua": 22 }
    },
    "compote": { "nom": "Compote", "icone": "🍮", "station": "chaine", "temps": 15, "ingredients": [{ "ou": ["pomme", "poire"], "qte": 3 }] },
    "jus_fruits": {
      "nom": "Jus de fruits",
      "icone": "🧃‍🟥",
      "station": "chaine",
      "temps": 10,
      "ingredients": [{ "ou": ["pomme", "poire", "fraise"], "qte": 3 }]
    },
    "tarte_pommes": {
      "nom": "Tarte aux pommes",
      "icone": "🥧",
      "station": "four",
      "temps": 45,
      "ingredients": [{ "item": "farine", "qte": 2 }, { "item": "pomme", "qte": 3 }, { "item": "oeuf", "qte": 1 }],
      "effet": { "heures": 6, "graines": 1 }
    },
    "soupe_legumes": {
      "nom": "Soupe de légumes",
      "icone": "🍲‍🥕",
      "station": "cuisine",
      "temps": 30,
      "ingredients": [{ "item": "carotte", "qte": 1 }, { "item": "oignon", "qte": 1 }, { "item": "patate", "qte": 1 }],
      "eau": 1
    },
    "salade_tomates": {
      "nom": "Salade de tomates",
      "icone": "🥗",
      "station": "cuisine",
      "temps": 10,
      "ingredients": [{ "item": "tomate", "qte": 2 }, { "item": "huile", "qte": 1 }]
    },
    "quiche_epinards": {
      "nom": "Quiche aux épinards",
      "icone": "🥧‍🥬",
      "station": "four",
      "temps": 40,
      "ingredients": [{ "item": "farine", "qte": 2 }, { "item": "oeuf", "qte": 2 }, { "item": "lait", "qte": 1 }, { "item": "epinard", "qte": 1 }],
      "effet": { "actions": 1, "jusqua": 22 }
    },
    "fromage_frais": { "nom": "Fromage frais", "icone": "🧀‍🥛", "station": "chaine", "temps": 60, "ingredients": [{ "item": "lait", "qte": 3 }] },
    "fromage_alpage": {
      "nom": "Fromage d'alpage",
      "icone": "🧀",
      "station": "chaine",
      "temps": 60,
      "ingredients": [{ "item": "lait_alpage", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "fromage_alpage",
      "cave": "tomme_alpage",
      "qteSortie": 1
    },
    "riz_au_lait": {
      "nom": "Riz au lait",
      "icone": "🍚‍🥛",
      "station": "cuisine",
      "temps": 30,
      "ingredients": [{ "item": "riz", "qte": 2 }, { "item": "lait", "qte": 1 }]
    },
    "pain_ail": {
      "nom": "Pain à l'ail",
      "icone": "🥖",
      "station": "four",
      "temps": 15,
      "ingredients": [{ "item": "pain", "qte": 1 }, { "item": "ail", "qte": 1 }, { "item": "huile", "qte": 1 }]
    },
    "tarte_fraises": {
      "nom": "Tarte aux fraises",
      "icone": "🍰",
      "station": "four",
      "temps": 40,
      "ingredients": [{ "item": "farine", "qte": 2 }, { "item": "fraise", "qte": 3 }, { "item": "oeuf", "qte": 1 }],
      "effet": { "heures": 6, "graines": 1 }
    },
    "confiture_fraises": {
      "nom": "Confiture de fraises",
      "icone": "🫙‍🍓",
      "station": "chaine",
      "temps": 30,
      "ingredients": [{ "item": "fraise", "qte": 4 }]
    },
    "chocolat_chaud": {
      "nom": "Chocolat chaud",
      "icone": "☕‍🍫",
      "station": "cuisine",
      "temps": 20,
      "ingredients": [{ "item": "cacao", "qte": 1 }, { "item": "lait", "qte": 1 }],
      "coefPrix": 300
    },
    "cafe_boisson": {
      "nom": "Café chaud",
      "icone": "☕‍🔥",
      "station": "cuisine",
      "temps": 10,
      "ingredients": [{ "item": "cafe", "qte": 1 }],
      "eau": 1,
      "energieForcee": 25,
      "effet": { "vitesse": 125, "heures": 6 },
      "coefPrix": 300
    },
    "creme_vanille": {
      "nom": "Crème à la vanille",
      "icone": "🍨",
      "station": "cuisine",
      "temps": 45,
      "ingredients": [{ "item": "vanille", "qte": 1 }, { "item": "lait", "qte": 2 }, { "item": "oeuf", "qte": 2 }],
      "coefPrix": 300
    },
    "biere_artisanale": {
      "nom": "Bière artisanale",
      "icone": "🍺",
      "station": "chaine",
      "temps": 60,
      "ingredients": [{ "item": "houblon", "qte": 2 }],
      "eau": 1,
      "cave": "mout_houblon",
      "energieForcee": 45,
      "effet": { "vitesse": 80, "heures": 4, "amitie": 2 },
      "coefPrix": 300
    },
    "bocal_legumes": {
      "nom": "Bocal de légumes",
      "icone": "🫙",
      "station": "chaine",
      "temps": 60,
      "ingredients": [
        { "ou": ["carotte", "patate", "tomate", "courgette", "aubergine", "oignon", "poivron", "epinard", "ail_ours", "salicorne"], "qte": 4 }
      ],
      "eau": 1,
      "energieForcee": 40
    },
    "farine": {
      "nom": "Moudre du blé",
      "icone": "⚙️",
      "station": "moulin",
      "temps": 5,
      "ingredients": [{ "item": "ble", "qte": 1 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "farine",
      "qteSortie": 1,
      "horsLivre": true
    },
    "huile": {
      "nom": "Huile de tournesol",
      "icone": "🌻",
      "station": "chaine",
      "temps": 10,
      "ingredients": [{ "item": "graine_tournesol", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "huile",
      "qteSortie": 1
    },
    "lingot_fer": {
      "nom": "Fondre du fer",
      "icone": "🧈‍🔩",
      "station": "four",
      "temps": 40,
      "ingredients": [{ "item": "minerai_fer", "qte": 4 }, { "item": "bois", "qte": 3 }],
      "transformation": true,
      "coefPrix": 145,
      "sortie": "lingot_fer",
      "qteSortie": 1
    },
    "lingot_cuivre": {
      "nom": "Fondre du cuivre",
      "icone": "🧈‍🟠",
      "station": "four",
      "temps": 50,
      "ingredients": [{ "item": "minerai_cuivre", "qte": 4 }, { "item": "bois", "qte": 3 }],
      "transformation": true,
      "coefPrix": 145,
      "sortie": "lingot_cuivre",
      "qteSortie": 1
    },
    "lingot_or": {
      "nom": "Fondre de l'or",
      "icone": "🧈‍🟡",
      "station": "four",
      "temps": 60,
      "ingredients": [{ "item": "minerai_or", "qte": 4 }, { "item": "bois", "qte": 4 }],
      "transformation": true,
      "coefPrix": 145,
      "sortie": "lingot_or",
      "qteSortie": 1
    },
    "pomme_doree": {
      "nom": "Pomme dorée",
      "icone": "🍎‍✨",
      "station": "four",
      "temps": 60,
      "ingredients": [{ "item": "pomme", "qte": 1 }, { "item": "lingot_or", "qte": 5 }],
      "transformation": true,
      "coefPrix": 145,
      "sortie": "pomme_doree",
      "qteSortie": 1
    },
    "lingot_platine": {
      "nom": "Fondre du platine",
      "icone": "🧈‍⚪",
      "station": "four",
      "temps": 80,
      "ingredients": [{ "item": "minerai_platine", "qte": 4 }, { "item": "bois", "qte": 5 }],
      "transformation": true,
      "coefPrix": 145,
      "sortie": "lingot_platine",
      "qteSortie": 1
    },
    "colorant_rouge": {
      "nom": "Colorant rouge",
      "icone": "🔴",
      "station": "mortier",
      "temps": 10,
      "ingredients": [{ "item": "fleur_coquelicot", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "colorant_rouge",
      "qteSortie": 1
    },
    "colorant_orange": {
      "nom": "Colorant orange",
      "icone": "🟠",
      "station": "mortier",
      "temps": 10,
      "ingredients": [{ "item": "fleur_pavot", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "colorant_orange",
      "qteSortie": 1
    },
    "colorant_jaune": {
      "nom": "Colorant jaune",
      "icone": "🟡",
      "station": "mortier",
      "temps": 10,
      "ingredients": [{ "item": "fleur_tournesol", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "colorant_jaune",
      "qteSortie": 1
    },
    "colorant_vert": {
      "nom": "Colorant vert",
      "icone": "🟢",
      "station": "mortier",
      "temps": 10,
      "ingredients": [{ "item": "epinard", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "colorant_vert",
      "qteSortie": 1
    },
    "colorant_bleu": {
      "nom": "Colorant bleu",
      "icone": "🔵",
      "station": "mortier",
      "temps": 10,
      "ingredients": [{ "item": "fleur_myosotis", "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "colorant_bleu",
      "qteSortie": 1
    },
    "colorant_violet": {
      "nom": "Colorant violet",
      "icone": "🟣",
      "station": "mortier",
      "temps": 10,
      "ingredients": [{ "ou": ["fleur_lavande", "fleur_lupin"], "qte": 3 }],
      "transformation": true,
      "coefPrix": 135,
      "sortie": "colorant_violet",
      "qteSortie": 1
    },
    "omelette_champignons": {
      "nom": "Omelette aux champignons",
      "icone": "🍳‍🍄",
      "station": "cuisine",
      "temps": 15,
      "ingredients": [{ "item": "oeuf", "qte": 2 }, { "ou": ["champignon", "cepe", "girolle", "mousseron"], "qte": 2 }],
      "effet": { "heures": 8, "recolte": { "mures": 1, "champignon": 1, "chataigne": 1 } }
    },
    "poisson_grille": {
      "nom": "Poisson grillé à l'ail",
      "icone": "🐟‍🔥",
      "station": "cuisine",
      "temps": 15,
      "ingredients": [
        { "ou": ["poisson", "truite", "sardine", "anchois", "goujon", "gardon", "maquereau", "merlan", "carpe"], "qte": 1 },
        { "ou": ["ail", "ail_ours"], "qte": 1 }
      ]
    },
    "raclette": {
      "nom": "Raclette",
      "icone": "🫕",
      "station": "cuisine",
      "temps": 20,
      "ingredients": [{ "item": "fromage_alpage", "qte": 1 }, { "item": "patate", "qte": 3 }],
      "effet": { "actions": 3, "jusqua": 22 }
    },
    "creme_marrons": {
      "nom": "Crème de marrons",
      "icone": "🫙‍🌰",
      "station": "cuisine",
      "temps": 25,
      "ingredients": [{ "item": "chataigne", "qte": 4 }, { "ou": ["sucre", "miel"], "qte": 1 }]
    },
    "lait_coco": { "nom": "Lait de coco", "icone": "🥥‍🥛", "station": "cuisine", "temps": 10, "ingredients": [{ "item": "noix_coco", "qte": 2 }] },
    "gateau_coco": {
      "nom": "Gâteau coco",
      "icone": "🍰‍🥥",
      "station": "four",
      "temps": 35,
      "ingredients": [
        { "item": "farine", "qte": 2 },
        { "item": "lait_coco", "qte": 1 },
        { "item": "oeuf", "qte": 1 },
        { "ou": ["sucre", "miel"], "qte": 1 }
      ]
    },
    "tarte_myrtilles": {
      "nom": "Tarte aux myrtilles",
      "icone": "🥧‍🫐",
      "station": "four",
      "temps": 30,
      "ingredients": [{ "item": "farine", "qte": 2 }, { "item": "myrtille", "qte": 4 }, { "ou": ["sucre", "miel"], "qte": 1 }],
      "effet": { "heures": 6, "graines": 1 }
    },
    "pain_epices": {
      "nom": "Pain d'épices",
      "icone": "🍞‍🍯",
      "station": "four",
      "temps": 30,
      "ingredients": [{ "item": "farine", "qte": 2 }, { "item": "miel", "qte": 1 }, { "ou": ["epices", "herbes_montagne"], "qte": 1 }],
      "effet": { "heures": 8, "recolte": { "mures": 1, "champignon": 1, "chataigne": 1 } }
    },
    "mayonnaise": { "nom": "Mayonnaise", "icone": "🫙‍🥚", "station": "cuisine", "temps": 10, "ingredients": [{ "item": "oeuf", "qte": 3 }] },
    "quenelle_poisson": {
      "nom": "Quenelle de poisson",
      "icone": "🐟‍🥟",
      "station": "cuisine",
      "temps": 20,
      "ingredients": [
        { "item": "farine", "qte": 1 },
        {
          "ou": [
            "truite",
            "brochet",
            "omble",
            "dorade",
            "sardine",
            "anchois",
            "goujon",
            "bar",
            "saumon",
            "carpe",
            "gardon",
            "tanche",
            "perche",
            "anguille",
            "maquereau",
            "rouget",
            "sole",
            "merlan",
            "thon",
            "congre",
            "lotte",
            "poisson"
          ],
          "qte": 1
        }
      ]
    }
  },
  "CULTURES": {
    "carotte": {
      "nom": "Carotte",
      "icone": "🥕",
      "lieux": ["potager"],
      "stades": 4,
      "rendement": 6,
      "graines": { "item": "graine_carotte", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 0, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "patate": {
      "nom": "Patate",
      "icone": "🥔",
      "lieux": ["potager"],
      "stades": 6,
      "rendement": 8,
      "graines": { "item": "patate", "mode": "plant" },
      "sprite": { "r": 1, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "tomate": {
      "nom": "Tomate",
      "icone": "🍅",
      "lieux": ["potager", "serre"],
      "stades": 5,
      "rendement": 10,
      "graines": { "item": "graine_tomate", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 2, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "courgette": {
      "nom": "Courgette",
      "icone": "🥒",
      "lieux": ["potager", "serre"],
      "stades": 5,
      "rendement": 6,
      "graines": { "item": "graine_courgette", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 3, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "aubergine": {
      "nom": "Aubergine",
      "icone": "🍆",
      "lieux": ["potager", "serre"],
      "stades": 6,
      "rendement": 6,
      "graines": { "item": "graine_aubergine", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 4, "c": [0, 1, 2, 3, 4], "l": 24, "h": 44 }
    },
    "poivron": {
      "nom": "Poivron",
      "icone": "🫑",
      "lieux": ["potager", "serre"],
      "stades": 6,
      "rendement": 6,
      "graines": { "item": "graine_poivron", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 5, "c": [0, 1, 2, 3, 4], "l": 24, "h": 44 }
    },
    "oignon": {
      "nom": "Oignon",
      "icone": "🧅",
      "lieux": ["potager"],
      "stades": 5,
      "rendement": 8,
      "graines": { "item": "graine_oignon", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 6, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "ail": {
      "nom": "Ail",
      "icone": "🧄",
      "lieux": ["potager"],
      "stades": 6,
      "rendement": 6,
      "graines": { "item": "ail", "mode": "plant" },
      "sprite": { "r": 7, "c": [0, 1, 2, 3, 4], "l": 24, "h": 44 }
    },
    "epinard": {
      "nom": "Épinard",
      "icone": "🥬",
      "lieux": ["potager"],
      "stades": 3,
      "rendement": 8,
      "graines": { "item": "graine_epinard", "mode": "recolte", "min": 1, "max": 2 },
      "sprite": { "r": 8, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "fraise": {
      "nom": "Fraise",
      "icone": "🍓",
      "lieux": ["potager"],
      "stades": 4,
      "rendement": 10,
      "graines": { "item": "graine_fraise", "mode": "recolte", "min": 2, "max": 3 },
      "sprite": { "r": 9, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "ble": {
      "nom": "Blé",
      "icone": "🌾",
      "lieux": ["potager"],
      "pleinChamp": true,
      "requiert": "silo",
      "stades": 7,
      "rendement": 8,
      "graines": { "item": "ble", "mode": "plant" },
      "sprite": { "r": 10, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "tournesol": {
      "nom": "Tournesol",
      "icone": "🌻",
      "lieux": ["potager"],
      "pleinChamp": true,
      "stades": 7,
      "rendement": 9,
      "produit": "graine_tournesol",
      "faux": { "fleur_tournesol": [1, 2] },
      "graines": { "item": "graine_tournesol", "mode": "plant" },
      "sprite": { "r": 11, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "riz": {
      "nom": "Riz",
      "icone": "🍚",
      "lieux": ["potager"],
      "pleinChamp": true,
      "stades": 8,
      "rendement": 10,
      "graines": { "item": "riz", "mode": "plant" },
      "sprite": { "r": 12, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "houblon": {
      "nom": "Houblon",
      "icone": "🌿",
      "lieux": ["potager"],
      "pleinChamp": true,
      "stades": 6,
      "rendement": 6,
      "graines": { "item": "houblon", "mode": "plant" },
      "sprite": { "r": 13, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    },
    "cacao": {
      "nom": "Cacao",
      "icone": "🍫",
      "lieux": ["serre"],
      "stades": 8,
      "rendement": 5,
      "graines": { "item": "cacao", "mode": "plant" },
      "sprite": { "r": 14, "c": [0, 1, 2, 3, 4], "l": 24, "h": 44 }
    },
    "vanille": {
      "nom": "Vanille",
      "icone": "🫘",
      "lieux": ["serre"],
      "stades": 10,
      "rendement": 3,
      "graines": { "item": "vanille", "mode": "plant" },
      "sprite": { "r": 15, "c": [0, 1, 2, 3, 4], "l": 24, "h": 44 }
    },
    "cafe": {
      "nom": "Café",
      "icone": "☕",
      "lieux": ["serre"],
      "stades": 8,
      "rendement": 6,
      "graines": { "item": "cafe", "mode": "plant" },
      "sprite": { "r": 16, "c": [0, 1, 2, 3, 4], "l": 24, "h": 44 }
    },
    "vigne": {
      "nom": "Vigne",
      "icone": "🍇",
      "lieux": ["potager"],
      "stades": 6,
      "rendement": 4,
      "produit": "raisin",
      "graines": { "item": "plant_vigne", "mode": "plant" },
      "vivace": { "stade": 4 },
      "sprite": { "r": 17, "c": [0, 1, 2, 3], "l": 24, "h": 44 }
    }
  },
  "POTAGER": {
    "LIEU": "potager",
    "NOM": "Zone de culture",
    "ICONE": "🌱",
    "COLONNES": 5,
    "CASES": 30,
    "DEPART": [0, 1, 2, 5, 6, 7],
    "PARCELLES_V1": [6, 12, 18, 24, 30],
    "ZONE2": { "ID": "zone2", "NOM": "Champ", "ICONE": "🌾", "CASES": 64, "COLONNES": 8, "DEBLOCAGE": "moulin" }
  },
  "HOUE": {
    "NOM": "Houe",
    "ICONE": "⛏️",
    "PRIX": 40,
    "NIVEAUX": [
      { "nom": "pierre", "icone": "⛏‍🪨", "fort": [[-1, 0], [0, 0], [1, 0]] },
      { "nom": "cuivre", "icone": "⛏‍🟠", "fort": [[0, 0], [1, 0], [0, 1], [1, 1]] },
      { "nom": "fer", "icone": "⛏‍⚙", "fort": [[-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] },
      { "nom": "or", "icone": "⛏‍🟡", "fort": [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] },
      { "nom": "platine", "icone": "⛏‍⚪", "fort": [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] }
    ]
  },
  "HACHE": {
    "NOM": "Hache",
    "ICONE": "🪓",
    "PRIX": 60,
    "BOIS": 1,
    "CHUTE": 3,
    "COUPES": 3,
    "RETOUR": [1, 3],
    "BUISSONS": { "grand": 2, "petit": 1, "RETOUR": [2, 4] },
    "GRAINES": { "pin": "pomme_de_pin", "arbre": "gland" },
    "POUSSE": [2, 4],
    "NIVEAUX": [
      { "nom": "pierre", "icone": "🪓‍🪨" },
      { "nom": "cuivre", "icone": "🪓‍🟠", "coupsMoins": 1 },
      { "nom": "fer", "icone": "🪓‍⚙", "coupsMoins": 1, "chute": 1 },
      { "nom": "or", "icone": "🪓‍🟡", "coupsMoins": 1, "chute": 2, "graine": true },
      { "nom": "platine", "icone": "🪓‍⚪", "abat": true, "chute": 2, "graine": true, "planche": 1 }
    ]
  },
  "ARROSOIR": {
    "NOM": "Arrosoir",
    "ARTICLE": "un",
    "ICONE": "🚿‍🪵",
    "PRIX": 20,
    "NIVEAUX": [
      { "nom": "bois", "icone": "🚿‍🪵", "charges": 8, "forme": [[0, 0]] },
      { "nom": "cuivre", "icone": "🚿‍🟠", "charges": 16, "forme": [[0, 0], [1, 0]] },
      { "nom": "fer", "icone": "🚿‍⚙", "charges": 30, "forme": [[0, 0], [1, 0], [2, 0]] },
      { "nom": "or", "icone": "🚿‍🟡", "charges": 48, "forme": [[0, 0], [1, 0], [0, 1], [1, 1]] },
      { "nom": "platine", "icone": "🚿‍⚪", "charges": 72, "forme": [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] }
    ]
  },
  "PIOCHE": {
    "NOM": "Pioche",
    "ICONE": "⚒️",
    "PRIX": 60,
    "PIERRE": 1,
    "BRIS": 2,
    "COUPS": 3,
    "RETOUR": [1, 3],
    "MAIN": 1,
    "GISEMENTS": { "fer": 3, "cuivre": 2 },
    "NIVEAUX": [
      { "nom": "pierre", "icone": "⚒‍🪨" },
      { "nom": "cuivre", "icone": "⚒‍🟠", "coupsMoins": 1, "bris": 1 },
      { "nom": "fer", "icone": "⚒‍⚙", "coupsMoins": 1, "bris": 1, "minerai": 1 },
      { "nom": "or", "icone": "⚒‍🟡", "coupsMoins": 1, "bris": 1, "minerai": 2, "cristal": 1 },
      { "nom": "platine", "icone": "⚒‍⚪", "coupsMoins": 2, "bris": 1, "minerai": 3, "cristal": 1, "cristalNuit": 2 }
    ],
    "MINERAIS": { "or": 3, "platine": 4 }
  },
  "COUP_FORT": { "COUPS": 2 },
  "FAUX": {
    "NOM": "Faux",
    "ICONE": "🌾‍🔪",
    "PRIX": 50,
    "FIBRE": 1,
    "RETOUR": [2, 4],
    "BOT_TOUFFES": 40,
    "NIVEAUX": [
      { "nom": "pierre", "icone": "🌾‍🔪‍🪨", "fibre": 1, "rayon": 16 },
      { "nom": "cuivre", "icone": "🌾‍🔪‍🟠", "fibre": 1, "rayon": 24 },
      { "nom": "fer", "icone": "🌾‍🔪‍⚙", "fibre": 2, "rayon": 24 },
      { "nom": "or", "icone": "🌾‍🔪‍🟡", "fibre": 2, "rayon": 32 },
      { "nom": "platine", "icone": "🌾‍🔪‍⚪", "fibre": 3, "rayon": 40 }
    ]
  },
  "CANNE": {
    "NOM": "Canne à pêche",
    "ICONE": "🎣",
    "PRIX": 60,
    "NIVEAUX": [
      { "nom": "bois", "icone": "🎣", "prisesJour": 0, "toucheMin": 0 },
      { "nom": "cuivre", "icone": "🎣‍🟠", "prisesJour": 2, "toucheMin": 0 },
      { "nom": "fer", "icone": "🎣‍⚙", "prisesJour": 4, "toucheMin": 85 },
      { "nom": "or", "icone": "🎣‍🟡", "prisesJour": 6, "toucheMin": 100 }
    ],
    "POISSONS": {
      "goujon": 1,
      "truite": 1,
      "anchois": 1,
      "sardine": 1,
      "carpe": 1,
      "gardon": 1,
      "maquereau": 1,
      "merlan": 1,
      "brochet": 2,
      "dorade": 2,
      "tanche": 2,
      "perche": 2,
      "rouget": 2,
      "congre": 2,
      "omble": 3,
      "bar": 3,
      "anguille": 3,
      "sole": 3,
      "lotte": 3,
      "saumon": 4,
      "thon": 4
    },
    "PRISES": {
      "lac": {
        "goujon": 16,
        "truite": 16,
        "gardon": 14,
        "carpe": 12,
        "brochet": 10,
        "tanche": 8,
        "perche": 8,
        "omble": 7,
        "anguille": 5,
        "saumon": 4
      },
      "mer": { "anchois": 18, "sardine": 18, "maquereau": 14, "merlan": 12, "dorade": 10, "rouget": 9, "bar": 8, "sole": 6, "saumon": 3, "thon": 2 },
      "fond": { "congre": 30, "lotte": 22, "bar": 18, "sole": 12, "thon": 10, "saumon": 8 }
    },
    "JOUR": { "lac": 6, "mer": 8, "fond": 4 }
  },
  "SERRE": { "LIEU": "serre", "PRIX_CONSTRUCTION": 1000 },
  "VERGER": {
    "PRIX_CONSTRUCTION": 0,
    "EMPLACEMENTS_DEPART": 2,
    "EMPLACEMENTS_MAX": 12,
    "EMPLACEMENT": { "base": 50, "croissance": 125 },
    "MATURITE": 15,
    "FRUITS": 6,
    "PERIODE": 3,
    "NUITS_STADE": 5,
    "STADES": ["Jeune arbre", "Arbuste", "Arbre", "Arbre en fruits"],
    "FLORAISON": 1,
    "FLEUR": "Arbre en fleur",
    "ARBRES": {
      "pommier": { "nom": "Pommier", "icone": "🌳", "fruit": "pomme", "prix": 40, "dessin": 0 },
      "poirier": { "nom": "Poirier", "icone": "🌳", "fruit": "poire", "prix": 40, "dessin": 1 },
      "cerisier": { "nom": "Cerisier", "icone": "🌳", "fruit": "cerise", "prix": 50, "dessin": 2 },
      "abricotier": { "nom": "Abricotier", "icone": "🌳", "fruit": "abricot", "prix": 45, "dessin": 3 },
      "pecher": { "nom": "Pêcher", "icone": "🌳", "fruit": "peche", "prix": 45, "dessin": 4 }
    }
  },
  "LUNE": {
    "JOURS_MOIS": 14,
    "MOIS": ["Solaria", "Florea", "Halima", "Verdia", "Pluvia", "Zephyria", "Frutera", "Granaria", "Messidia", "Aurea", "Solena", "Silentia"],
    "PHASES": [
      { "id": "croissante", "nom": "Lune croissante", "icone": "🌒", "jours": 5 },
      { "id": "pleine", "nom": "Pleine lune", "icone": "🌕", "jours": 2 },
      { "id": "decroissante", "nom": "Lune décroissante", "icone": "🌘", "jours": 5 },
      { "id": "nouvelle", "nom": "Nouvelle lune", "icone": "🌑", "jours": 2 }
    ],
    "POUSSE_CHANCE": 25,
    "POUSSE_NOUVELLE": 0,
    "RECOLTE_PLEINE": 150,
    "GESTE_GRATUIT": true
  },
  "ETOILES": {
    "MAX": 4,
    "COEF": [100, 130, 170, 200],
    "POIDS": { "houe": 1, "arrosoir": 1, "agriculture": 2, "engrais": 1, "lune": 1 },
    "LUNE": "pleine",
    "TROIS": [1, 35],
    "DEUX": [8, 45]
  },
  "SILO": {
    "ITEM": "ble",
    "PRIX_CONSTRUCTION": 0,
    "CAPACITE": [60, 120, 200, 320, 500],
    "PRIX_NIVEAUX": [0, 250, 600, 1300, 2600],
    "GRAINS": ["ble", "riz", "graine_tournesol", "houblon"],
    "GROS": { "LOT": 50, "BONUS": 1.5 }
  },
  "RUCHE": { "NOM": "Ruche", "ICONE": "🐝", "OBJET": "ruche", "PRIX": 200, "NUITS": 2, "PRODUIT": "miel", "MIEL": 3 },
  "CHEVAL": {
    "NOM": "Cheval",
    "ICONE": "🐴",
    "PRIX": 600,
    "PLACES": 2,
    "VITESSE": 1.4,
    "VITESSE_FAIM": 1.4,
    "RATION": 2,
    "ATTACHE": ["poteau_attache", "corde"],
    "PROCHE": 40,
    "GALOP": { "PLACES": 5, "FRIANDISES": { "pomme": { "vitesse": 2, "secondes": 30 }, "pomme_doree": { "vitesse": 2.5, "secondes": 600 } } }
  },
  "POULAILLER": { "PRIX_CONSTRUCTION": 40, "CAPACITE": [4, 8, 12, 16, 24], "PRIX_NIVEAUX": [0, 100, 220, 450, 900] },
  "ANIMAUX": {
    "poule": { "nom": "Poule", "icone": "🐔", "prix": 15, "poulesParBle": 2, "oeufsParNuit": 1, "produit": "oeuf" },
    "mouton": { "nom": "Mouton", "icone": "🐑", "prix": 60, "pailleParNuit": 1, "joursLaine": 2, "laineParTonte": 1, "laine": "laine" },
    "vache": {
      "nom": "Vache",
      "icone": "🐄",
      "prix": 200,
      "pailleParNuit": 2,
      "laitParNuit": 1,
      "lait": "lait",
      "herbesParNuit": 1,
      "laitAlpage": "lait_alpage"
    }
  },
  "PATURAGE": {
    "PRIX_CONSTRUCTION": 150,
    "PLACES_DEPART": 10,
    "MANGEOIRE": 100,
    "PLACES_PAR_MOUTON": 1,
    "PLACES_PAR_VACHE": 3,
    "PRIX_PLACE": 40,
    "CROISSANCE": 120,
    "NOURRITURE": "paille",
    "HERBES": "herbes_montagne"
  },
  "NIVEAUX": {
    "SEUILS": [0, 500, 1200, 3000, 7500, 20000, 40000, 80000, 180000, 400000],
    "liste": [
      { "debloque": ["carotte", "patate", "tomate"] },
      { "debloque": ["courgette", "aubergine", "oignon", "cuisine"] },
      { "debloque": ["poivron", "ail", "fraise", "ble", "silo", "poulailler", "marche"] },
      { "debloque": ["epinard", "tournesol", "riz", "moulin"] },
      { "debloque": ["houblon", "four", "paturage", "moutons"] },
      { "debloque": ["chaines", "verger", "ecurie", "vigne", "energie"] },
      { "debloque": ["cacao", "vanille", "cafe", "serre"] },
      { "debloque": ["frigo"] },
      { "debloque": [], "note": "une carte postale de Maurice : une enveloppe pour l'île" },
      { "debloque": ["veillee"] }
    ],
    "ELEMENTS": {
      "marche": {
        "sauvage": true,
        "nom": "La calèche",
        "icone": "🐴",
        "note": "elle passe à la ferme chaque jour : vends-lui tes récoltes, achète-lui des graines et les produits des hameaux"
      },
      "energie": { "sauvage": true, "nom": "Énergie", "icone": "☀️", "note": "panneau solaire et batterie : le courant des chaînes de production" },
      "silo": { "nom": "Silo", "icone": "🛖", "note": "stock de blé ; le blé ne se plante qu'une fois le Silo construit" },
      "poulailler": { "nom": "Poulailler", "icone": "🐔", "note": "poules et œufs (une poule s'attire à l'Atelier : un nid garni)" },
      "four": { "nom": "Four", "icone": "🔥", "note": "pain, gratin, tartes" },
      "cuisine": { "nom": "Cuisine", "icone": "🍳", "note": "omelette, ratatouille, compote, soupe, et le Livre de recette" },
      "moulin": { "nom": "Moulin", "icone": "⚙️", "note": "la farine" },
      "chaines": { "nom": "Chaînes de production", "icone": "🏭", "note": "huile, jus, fromages, compote, confiture, bière, bocaux" },
      "paturage": { "nom": "Étable", "icone": "🐑", "note": "des places pour les moutons et les vaches" },
      "moutons": { "nom": "Moutons et vaches", "icone": "🧶", "note": "la laine des moutons, le lait des vaches ; ils mangent la paille fauchée" },
      "serre": { "nom": "Serre", "icone": "🏡", "note": "cacao, vanille et café, et des légumes à l'abri" },
      "verger": { "nom": "Verger", "icone": "🌳", "note": "pommiers et poiriers" },
      "ecurie": {
        "sauvage": true,
        "nom": "Écurie",
        "icone": "🐴",
        "note": "un cheval à monter sur toutes les cartes, la corde et le poteau pour l'attacher"
      },
      "veillee": { "nom": "Veillée à la ferme", "icone": "🌕", "note": "les soirs de pleine lune, les voisins des hameaux viennent veiller chez toi" },
      "frigo": { "nom": "Réfrigérateur", "icone": "🧊", "note": "conservation sans péremption" }
    },
    "XP": {
      "labourer": 10,
      "ramasser": 2,
      "fabriquer": 10,
      "couper": 10,
      "piocher": 10,
      "faucher": 4,
      "pecher": 15,
      "planter": 10,
      "arroser": 10,
      "recolter": 20,
      "cueillir": 20,
      "oeuf": 10,
      "lait": 30,
      "tondre": 30,
      "cuisiner": 40,
      "cuireFour": 50,
      "moudre": 10,
      "broyer": 10,
      "presser": 10,
      "vendre": 1
    },
    "AUTO": 50,
    "TUILES": [12, 24, 40, 60, 84, 112, 144, 180, 220, 264],
    "CHAPITRES_XP": [600, 1100, 1600, 3300, 2800, 5000, 9000],
    "MAITRISE": {
      "XP": 200,
      "LISTE": [
        { "id": "arrosages_500", "compteur": "arrosages", "cible": 500, "libelle": "Arroser 500 plantes" },
        { "id": "plats_10", "compteur": "plats", "cible": 10, "libelle": "Préparer 10 plats différents" },
        { "id": "pains_50", "compteur": "pains", "cible": 50, "libelle": "Cuire 50 pains" },
        { "id": "laines_40", "compteur": "laines", "cible": 40, "libelle": "Tondre 40 laines" },
        { "id": "annee_1", "compteur": "nuits", "cible": 40, "libelle": "Traverser une année complète (40 nuits)" },
        { "id": "repas_5", "compteur": "repasInvites", "cible": 5, "libelle": "Partager 5 repas avec des invités" }
      ]
    },
    "ARBRE_RENDU": {
      "NOEUDS": {
        "en_entretien": { "prix": 100, "ressources": { "bois": 6, "pierre": 4 } },
        "en_delestage": { "prix": 400, "ressources": { "lingot_fer": 3, "lingot_cuivre": 2 } },
        "en_entretien_auto": { "prix": 500, "ressources": { "lingot_fer": 4, "lingot_cuivre": 1 } },
        "en_frigo_eco": { "prix": 600, "ressources": { "lingot_cuivre": 3, "lingot_or": 1 } },
        "en_hiver": { "prix": 800, "ressources": { "lingot_fer": 4, "lingot_cuivre": 3, "lingot_or": 1 } },
        "cu_outils": { "prix": 100, "ressources": { "bois": 8, "pierre": 5 } },
        "cu_semences": { "prix": 200, "ressources": { "bois": 6, "pierre": 4 } },
        "cu_recolte_auto": { "prix": 900, "ressources": { "lingot_fer": 5, "lingot_cuivre": 2 } },
        "semis_auto": { "prix": 1200, "ressources": { "lingot_fer": 4, "lingot_cuivre": 3, "lingot_or": 1 } },
        "cu_serre_auto": { "prix": 1500, "ressources": { "lingot_fer": 4, "lingot_or": 2, "lingot_platine": 2 } },
        "cu_verger_auto": { "prix": 800, "ressources": { "bois": 10, "lingot_fer": 3, "lingot_cuivre": 2 } },
        "el_ration": { "prix": 200, "ressources": { "bois": 8, "lingot_fer": 1 } },
        "el_mangeoire": { "prix": 600, "ressources": { "bois": 6, "lingot_fer": 3 } },
        "el_tonte": { "prix": 500, "ressources": { "lingot_fer": 3, "lingot_or": 1 } },
        "el_paturage": { "prix": 400, "ressources": { "bois": 20, "pierre": 10 } },
        "prepa_1": { "prix": 300, "ressources": { "pierre": 4, "lingot_fer": 2 } },
        "cui_serie": { "prix": 500, "ressources": { "lingot_fer": 3, "lingot_cuivre": 1 } },
        "prepa_2": { "prix": 700, "ressources": { "lingot_cuivre": 3, "lingot_or": 1 } },
        "fa_sommeil": { "prix": 100, "ressources": { "bois": 10 } },
        "fa_cellier": { "prix": 250, "ressources": { "pierre": 12, "bois": 6 } },
        "fa_gouter": { "prix": 300, "ressources": { "bois": 8, "lingot_fer": 1 } },
        "out_hotte": { "prix": 80, "ressources": { "bois": 12, "pierre": 2 } },
        "out_lames": { "prix": 200, "ressources": { "bois": 4, "lingot_fer": 2 } },
        "out_socs": { "prix": 200, "ressources": { "bois": 4, "lingot_fer": 2 } },
        "out_lampe": { "prix": 300, "ressources": { "lingot_fer": 1, "lingot_cuivre": 2 } },
        "out_moulinet": { "prix": 300, "ressources": { "lingot_fer": 1, "lingot_cuivre": 2 } },
        "out_platine": { "prix": 1200, "ressources": { "lingot_or": 2, "lingot_platine": 2 } },
        "cui_rotisserie": { "prix": 300 },
        "fa_remedes": { "prix": 100 },
        "fa_menus": { "prix": 300 },
        "reveil_1": { "prix": 200 },
        "reveil_2": { "prix": 500 },
        "fa_routine": { "prix": 2500 },
        "cui_boulangerie": { "prix": 200 },
        "cui_laiterie": { "prix": 300 },
        "cui_conserverie": { "prix": 600 },
        "cui_epicerie": { "prix": 800 },
        "ea_econome": { "prix": 150 },
        "ea_pluie": { "prix": 250 },
        "ea_irrigation": { "prix": 900 },
        "ea_pompe_eco": { "prix": 500 },
        "ea_serre": { "prix": 600 },
        "ea_gestion": { "prix": 1500 }
      },
      "STATION_ROBOT": { "lingot_fer": 1, "lingot_cuivre": 1, "planche": 2 }
    },
    "CHAPITRE_NIVEAU": [1, 2, 3, 6, 6, 8, 8, 8]
  },
  "COMPETENCES": {
    "SEUILS": [0, 60, 160, 320, 560, 900, 1360, 2000, 2900, 4000],
    "ACTIONS": [3, 7],
    "PRODUIT": [5, 9],
    "LISTE": {
      "agriculture": {
        "nom": "Agriculture",
        "icone": "🌾",
        "gestes": ["labourer", "planter", "arroser", "recolter", "faucher"],
        "outils": ["houe", "arrosoir", "faux"],
        "taches": ["champs", "fauchage"],
        "maitre": "cinq de plus à chaque récolte",
        "MAITRE": { "fin": 5 }
      },
      "cueillette": {
        "nom": "Cueillette",
        "icone": "🫐",
        "gestes": ["cueillir"],
        "outils": ["cueillette"],
        "taches": ["verger", "cueillette"],
        "maitre": "trois de plus à chaque cueillette",
        "MAITRE": { "fin": 3 }
      },
      "minage": {
        "nom": "Minage",
        "icone": "⛏️",
        "gestes": ["piocher"],
        "outils": ["pioche"],
        "taches": ["pierre"],
        "maitre": "cinq minerais de plus à chaque rocher qui se brise",
        "MAITRE": { "fin": 5 }
      },
      "bucheronnage": {
        "nom": "Bûcheronnage",
        "icone": "🪓",
        "gestes": ["couper"],
        "outils": ["hache"],
        "taches": ["bois"],
        "maitre": "cinq bois de plus à chaque arbre qui tombe",
        "MAITRE": { "fin": 5 }
      },
      "peche": {
        "nom": "Pêche",
        "icone": "🎣",
        "gestes": ["pecher"],
        "outils": ["canne"],
        "taches": ["peche"],
        "maitre": "une touche à chaque lancer, en deux secondes au plus",
        "MAITRE": { "touche": true, "attente": 2 }
      },
      "elevage": {
        "nom": "Élevage",
        "icone": "🐑",
        "gestes": ["tondre"],
        "outils": [],
        "taches": ["betes"],
        "maitre": "cinq de plus à chaque ramassage d'œufs, de lait ou de laine",
        "MAITRE": { "fin": 5 }
      },
      "manufacture": {
        "nom": "Manufacture",
        "icone": "🧵",
        "gestes": ["fabriquer", "moudre", "broyer", "presser"],
        "outils": [],
        "taches": ["chaine", "commerce", "batir"],
        "maitre": "une préparation sur cinq en double",
        "MAITRE": { "double": 5 }
      },
      "cuisine": {
        "nom": "Cuisine",
        "icone": "🍳",
        "gestes": ["cuisiner", "cuireFour"],
        "outils": ["cuisine"],
        "taches": ["cuisine"],
        "maitre": "un plat sur cinq en double",
        "MAITRE": { "double": 5 }
      }
    }
  },
  "PAPIERS_PEINTS": {
    "fleurettes": { "nom": "Fleurettes", "objet": "papier_peint_fleurettes" },
    "rayures": { "nom": "Rayures", "objet": "papier_peint_rayures" },
    "vichy": { "nom": "Carreaux vichy", "objet": "papier_peint_vichy" },
    "damas": { "nom": "Damas", "objet": "papier_peint_damas" },
    "feuillages": { "nom": "Feuillages", "objet": "papier_peint_feuillages" },
    "etoiles": { "nom": "Étoiles", "objet": "papier_peint_etoiles" },
    "lambris": { "nom": "Lambris de pin", "objet": "papier_peint_lambris" },
    "roses": { "nom": "Roses anglaises", "objet": "papier_peint_roses" },
    "vagues": { "nom": "Vagues", "objet": "papier_peint_vagues" },
    "nuages": { "nom": "Nuages et étoiles", "objet": "papier_peint_nuages" }
  },
  "PALETTES": {
    "bois_miel": ["#3c1e16", "#603620", "#86522e", "#aa7040", "#cc965c"],
    "bois_noyer": ["#2c1810", "#4a2a1a", "#66402a", "#845a3c", "#a27654"],
    "bois_blanchi": ["#6e5c4a", "#9a8670", "#bcaa90", "#d6c8b0", "#ece2d0"],
    "bois_bleu": ["#283a54", "#3e5878", "#5a7a9c", "#80a0bc", "#a8c4da"],
    "chene": ["#382f1d", "#5a4c32", "#706041", "#96825c", "#bca37a"],
    "chene_noyer": ["#2a1c12", "#46301e", "#5e4028", "#7e5a3a", "#a27c58"],
    "chene_sauge": ["#465846", "#60765c", "#7e9474", "#a0b494", "#c6d4b8"],
    "tissu_vert": ["#1b3826", "#285238", "#356744", "#427c50", "#59925f", "#70a86e", "#8fbb8e", "#accdab", "#c9dec8"],
    "tissu_rouge": ["#3f1418", "#5c1e24", "#75282d", "#8e3236", "#a74442", "#c0564e", "#ce7b75", "#da9d98", "#e7bfbc"],
    "tissu_bleu": ["#142341", "#1e3460", "#294577", "#34568e", "#4f72a9", "#6a8ec4", "#8ba7d1", "#a9bddd", "#c6d4e9"],
    "tissu_moutarde": ["#533910", "#7a5418", "#956c20", "#b08428", "#c69e3c", "#dcb850", "#e4c876", "#ebd69a", "#f2e4bc"],
    "bac_bandeau": ["#40434f", "#656b78", "#969da8"],
    "bac_cerclage": ["#3e4451", "#626a77", "#929aa5"],
    "bac_bandeau_rouge": ["#ba2424", "#e2483c", "#fa9682"],
    "bac_cerclage_rouge": ["#ba2424", "#e2483c", "#fa9682"],
    "bac_bandeau_orange": ["#dc6e18", "#f69a30", "#ffd28c"],
    "bac_cerclage_orange": ["#dc6e18", "#f69a30", "#ffd28c"],
    "bac_bandeau_jaune": ["#e2ba1e", "#fade46", "#fff6aa"],
    "bac_cerclage_jaune": ["#e2ba1e", "#fade46", "#fff6aa"],
    "bac_bandeau_vert": ["#34842c", "#62b442", "#b0e082"],
    "bac_cerclage_vert": ["#34842c", "#62b442", "#b0e082"],
    "bac_bandeau_bleu": ["#3468c4", "#64a0ec", "#b4dcff"],
    "bac_cerclage_bleu": ["#3468c4", "#64a0ec", "#b4dcff"],
    "bac_bandeau_violet": ["#703ea4", "#9c6ed6", "#d6baf4"],
    "bac_cerclage_violet": ["#703ea4", "#9c6ed6", "#d6baf4"],
    "enseigne_bois": ["#3a2214", "#5a3620", "#7a4e2c", "#9a6a3c", "#b88850", "#d2a868", "#e8c890"],
    "enseigne_bois_rouge": ["#4a1414", "#6e1e1c", "#962c24", "#b8402e", "#d45e40", "#e88460", "#f6b08c"],
    "enseigne_bois_vert": ["#14301e", "#1e4a2a", "#2c6438", "#3e7e48", "#58985c", "#7cb47a", "#a8d0a0"],
    "enseigne_bois_bleu": ["#142438", "#1e3654", "#2a4c70", "#3c648c", "#5480a8", "#78a0c4", "#a4c4dc"],
    "enseigne_bois_blanc": ["#6a6458", "#8a8476", "#a8a294", "#c4beb0", "#dad6c8", "#ece8dc", "#faf8f0"],
    "enseigne_email": ["#0e1c4a", "#16286a", "#1e3888", "#2a4aa4", "#3c62bc", "#5a80d0", "#86a6e4"],
    "enseigne_email_vert": ["#0c3424", "#124a32", "#186242", "#227a52", "#349466", "#52ae80", "#80caa2"],
    "enseigne_email_rouge": ["#4a0c12", "#6c121a", "#8e1a22", "#ae242c", "#c83a3c", "#de5c58", "#f08a82"],
    "enseigne_email_noir": ["#0c0c12", "#16161e", "#20202a", "#2c2c38", "#3c3c4a", "#52525e", "#6e6e7a"],
    "enseigne_email_creme": ["#8a7a5a", "#a69674", "#c0b08c", "#d6c8a4", "#e6dabc", "#f2ead0", "#fcf6e6"],
    "enseigne_fer": ["#0e0e12", "#18181e", "#22222a", "#2e2e38", "#3e3e4a", "#545462", "#70707e"],
    "enseigne_fer_vert": ["#0c2418", "#123422", "#1a462e", "#24583a", "#326c48", "#48845c", "#66a078"],
    "enseigne_fer_bleu": ["#0e1a30", "#142440", "#1c3052", "#263e66", "#344e7a", "#4a6692", "#6882ac"],
    "enseigne_fer_rouge": ["#2a0a10", "#3c0e16", "#50141e", "#661c28", "#7e2834", "#983c46", "#b25a60"],
    "enseigne_fer_blanc": ["#6e6c66", "#8c8a84", "#a8a6a0", "#c2c0ba", "#d8d6d0", "#eae8e2", "#f8f6f2"]
  },
  "PEINTURES": {
    "bandeau": [
      { "id": "naturel", "nom": "bois naturel" },
      { "id": "rouge", "nom": "peint en rouge", "remplace": { "bac_bandeau": "bac_bandeau_rouge" } },
      { "id": "orange", "nom": "peint en orange", "remplace": { "bac_bandeau": "bac_bandeau_orange" } },
      { "id": "jaune", "nom": "peint en jaune", "remplace": { "bac_bandeau": "bac_bandeau_jaune" } },
      { "id": "vert", "nom": "peint en vert", "remplace": { "bac_bandeau": "bac_bandeau_vert" } },
      { "id": "bleu", "nom": "peint en bleu", "remplace": { "bac_bandeau": "bac_bandeau_bleu" } },
      { "id": "violet", "nom": "peint en violet", "remplace": { "bac_bandeau": "bac_bandeau_violet" } }
    ],
    "cerclage": [
      { "id": "naturel", "nom": "bois naturel" },
      { "id": "rouge", "nom": "peint en rouge", "remplace": { "bac_cerclage": "bac_cerclage_rouge" } },
      { "id": "orange", "nom": "peint en orange", "remplace": { "bac_cerclage": "bac_cerclage_orange" } },
      { "id": "jaune", "nom": "peint en jaune", "remplace": { "bac_cerclage": "bac_cerclage_jaune" } },
      { "id": "vert", "nom": "peint en vert", "remplace": { "bac_cerclage": "bac_cerclage_vert" } },
      { "id": "bleu", "nom": "peint en bleu", "remplace": { "bac_cerclage": "bac_cerclage_bleu" } },
      { "id": "violet", "nom": "peint en violet", "remplace": { "bac_cerclage": "bac_cerclage_violet" } }
    ],
    "enseigne_bois": [
      { "id": "naturel", "nom": "bois naturel" },
      { "id": "rouge", "nom": "peint en rouge", "remplace": { "enseigne_bois": "enseigne_bois_rouge" } },
      { "id": "vert", "nom": "peint en vert", "remplace": { "enseigne_bois": "enseigne_bois_vert" } },
      { "id": "bleu", "nom": "peint en bleu", "remplace": { "enseigne_bois": "enseigne_bois_bleu" } },
      { "id": "blanc", "nom": "peint en blanc", "remplace": { "enseigne_bois": "enseigne_bois_blanc" } }
    ],
    "enseigne_email": [
      { "id": "bleu", "nom": "émail bleu" },
      { "id": "vert", "nom": "émail vert", "remplace": { "enseigne_email": "enseigne_email_vert" } },
      { "id": "rouge", "nom": "émail rouge", "remplace": { "enseigne_email": "enseigne_email_rouge" } },
      { "id": "noir", "nom": "émail noir", "remplace": { "enseigne_email": "enseigne_email_noir" } },
      { "id": "creme", "nom": "émail crème", "remplace": { "enseigne_email": "enseigne_email_creme" } }
    ],
    "enseigne_fer": [
      { "id": "noir", "nom": "fer noir" },
      { "id": "vert", "nom": "vert anglais", "remplace": { "enseigne_fer": "enseigne_fer_vert" } },
      { "id": "bleu", "nom": "bleu nuit", "remplace": { "enseigne_fer": "enseigne_fer_bleu" } },
      { "id": "rouge", "nom": "bordeaux", "remplace": { "enseigne_fer": "enseigne_fer_rouge" } },
      { "id": "blanc", "nom": "fer blanc", "remplace": { "enseigne_fer": "enseigne_fer_blanc" } }
    ]
  },
  "BACS": {
    "NUITS": 3,
    "RECOLTE": [2, 3],
    "FLEURS": {
      "coquelicot": { "nom": "Coquelicots", "graine": "graine_coquelicot", "fleur": "fleur_coquelicot" },
      "pavot": { "nom": "Pavots de Californie", "graine": "graine_pavot", "fleur": "fleur_pavot" },
      "myosotis": { "nom": "Myosotis", "graine": "graine_myosotis", "fleur": "fleur_myosotis" },
      "lavande": { "nom": "Lavande", "graine": "graine_lavande", "fleur": "fleur_lavande" },
      "lupin": { "nom": "Lupins", "graine": "graine_lupin", "fleur": "fleur_lupin" }
    }
  },
  "MASSIFS": {
    "NUITS": 3,
    "CUEILLETTE": [2, 3],
    "GRAINE": 25,
    "DESSIN": { "coquelicot": "coquelicot", "pavot": "pavot_californie", "myosotis": "myosotis", "lavande": "lavande", "lupin": "lupin" }
  },
  "DEHORS": { "bac_carre": { "nom": "Bac carré", "prix": 60 } },
  "MEUBLES": {
    "chaise": {
      "nom": "Chaise",
      "piece": "cuisine",
      "prix": 30,
      "bonheur": 1,
      "max": "membres",
      "variantes": [
        { "id": "miel", "nom": "miel" },
        { "id": "noyer", "nom": "noyer", "remplace": { "bois_miel": "bois_noyer" } },
        { "id": "bleu", "nom": "peinte en bleu", "remplace": { "bois_miel": "bois_bleu" } }
      ]
    },
    "table": {
      "nom": "Table",
      "piece": "cuisine",
      "prix": 90,
      "bonheur": 3,
      "variantes": [
        { "id": "miel", "nom": "miel" },
        { "id": "noyer", "nom": "noyer", "remplace": { "bois_miel": "bois_noyer" } },
        { "id": "blanchi", "nom": "bois blanchi", "remplace": { "bois_miel": "bois_blanchi" } }
      ]
    },
    "tapis_1": { "vendeur": "genets", "nom": "Tapis tressé", "piece": "salon", "prix": 40, "bonheur": 2 },
    "tapis_2": { "vendeur": "genets", "nom": "Tapis rouge", "piece": "chambre", "prix": 50, "bonheur": 2 },
    "tapis_3": { "vendeur": "genets", "nom": "Tapis bleu", "piece": "cuisine", "prix": 60, "bonheur": 2 },
    "lit_adulte": {
      "nom": "Lit adulte",
      "piece": "chambre",
      "prix": 120,
      "bonheur": 4,
      "max": "adultes",
      "variantes": [
        { "id": "vert", "nom": "vert" },
        { "id": "rouge", "nom": "rouge", "remplace": { "tissu_vert": "tissu_rouge" } },
        { "id": "bleu", "nom": "bleu", "remplace": { "tissu_vert": "tissu_bleu" } }
      ]
    },
    "lit_enfant": { "nom": "Lit enfant", "piece": "chambre", "prix": 90, "bonheur": 4, "max": "enfants" },
    "chevet": { "nom": "Table de chevet", "piece": "chambre", "prix": 35, "bonheur": 1 },
    "canape": {
      "nom": "Canapé",
      "piece": "salon",
      "prix": 150,
      "bonheur": 4,
      "variantes": [
        { "id": "vert", "nom": "vert" },
        { "id": "rouge", "nom": "rouge", "remplace": { "tissu_vert": "tissu_rouge" } },
        { "id": "bleu", "nom": "bleu", "remplace": { "tissu_vert": "tissu_bleu" } },
        { "id": "moutarde", "nom": "moutarde", "remplace": { "tissu_vert": "tissu_moutarde" } }
      ]
    },
    "table_basse": { "nom": "Table basse", "piece": "salon", "prix": 60, "bonheur": 2 },
    "tableau_1": { "nom": "Tableau : la ferme", "piece": "salon", "prix": 45, "bonheur": 2 },
    "tableau_2": { "nom": "Tableau : le bouquet", "piece": "salon", "prix": 55, "bonheur": 2 },
    "tableau_3": { "nom": "Tableau : la mer", "piece": "chambre", "prix": 70, "bonheur": 3 },
    "buffet": { "nom": "Buffet vaisselier", "piece": "cuisine", "prix": 140, "bonheur": 4 },
    "commode": {
      "nom": "Commode",
      "piece": "chambre",
      "prix": 110,
      "bonheur": 3,
      "variantes": [
        { "id": "chene", "nom": "chêne" },
        { "id": "noyer", "nom": "noyer", "remplace": { "chene": "chene_noyer" } },
        { "id": "sauge", "nom": "peinte en sauge", "remplace": { "chene": "chene_sauge" } }
      ]
    },
    "armoire_chene": { "nom": "Armoire de chêne", "piece": "chambre", "prix": 160, "bonheur": 4 },
    "armoire_peinte": { "nom": "Armoire peinte", "piece": "chambre", "prix": 180, "bonheur": 4 },
    "armoire_glace": { "nom": "Armoire à glace", "piece": "chambre", "prix": 130, "bonheur": 3 },
    "cuisine_porte": { "nom": "Bas de cuisine à porte", "piece": "cuisine", "prix": 50, "bonheur": 1, "max": 4 },
    "cuisine_tiroirs": { "nom": "Bas de cuisine à tiroirs", "piece": "cuisine", "prix": 55, "bonheur": 1, "max": 4 },
    "cuisine_sauge": { "nom": "Bas de cuisine vitré", "piece": "cuisine", "prix": 70, "bonheur": 2, "max": 4 },
    "poubelle": { "nom": "Poubelle", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "bibliotheque": { "nom": "Bibliothèque étroite", "piece": "salon", "prix": 80, "bonheur": 2 },
    "bibliotheque_vitree": { "nom": "Bibliothèque vitrée", "piece": "salon", "prix": 170, "bonheur": 4 },
    "lampadaire": { "nom": "Lampadaire", "piece": "salon", "prix": 45, "bonheur": 2 },
    "coffre_jouets": { "nom": "Coffre à jouets", "piece": "chambre", "prix": 60, "bonheur": 3 },
    "plante_ficus": { "nom": "Ficus", "piece": "salon", "prix": 35, "bonheur": 2 },
    "plante_monstera": { "nom": "Monstera", "piece": "salon", "prix": 40, "bonheur": 2 },
    "plante_sansevieria": { "nom": "Sansevière", "piece": "chambre", "prix": 25, "bonheur": 1 },
    "plante_cactus": { "nom": "Cactus cierge", "piece": "salon", "prix": 20, "bonheur": 1 },
    "plante_fougere": { "nom": "Fougère", "piece": "salon", "prix": 30, "bonheur": 2 },
    "plante_palmier": { "nom": "Palmier kentia", "piece": "salon", "prix": 50, "bonheur": 2 },
    "plante_citronnier": { "nom": "Citronnier", "piece": "cuisine", "prix": 60, "bonheur": 3 },
    "plante_orchidee": { "nom": "Orchidée", "piece": "chambre", "prix": 35, "bonheur": 2 },
    "plante_aloe": { "nom": "Aloe vera", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "plante_bonsai": { "nom": "Bonsaï", "piece": "salon", "prix": 70, "bonheur": 3 },
    "tabouret": { "nom": "Tabouret", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "table_bancs": { "nom": "Table à bancs", "piece": "cuisine", "prix": 110, "bonheur": 3 },
    "table_taverne": { "nom": "Table de taverne", "piece": "cuisine", "prix": 120, "bonheur": 3 },
    "table_ronde": { "nom": "Table ronde et ses chaises", "piece": "cuisine", "prix": 110, "bonheur": 3 },
    "etagere_garnie": { "nom": "Étagère garnie", "piece": "salon", "prix": 80, "bonheur": 3 },
    "buffet_chaud": { "nom": "Buffet chaud", "piece": "cuisine", "prix": 90, "bonheur": 3 },
    "portemanteau": { "nom": "Portemanteau", "piece": "salon", "prix": 40, "bonheur": 2 },
    "plan_travail": { "nom": "Plan de travail", "piece": "cuisine", "prix": 80, "bonheur": 2 },
    "etagere_bocaux": { "nom": "Étagère à bocaux", "piece": "cuisine", "prix": 60, "bonheur": 2 },
    "ustensiles": { "nom": "Ustensiles suspendus", "piece": "cuisine", "prix": 40, "bonheur": 2 },
    "pile_buches": { "nom": "Pile de bûches", "piece": "salon", "prix": 15, "bonheur": 1 },
    "tas_buches": { "nom": "Tas de bûches", "piece": "salon", "prix": 15, "bonheur": 1 },
    "sacs_farine": { "nom": "Sacs de farine", "piece": "cuisine", "prix": 30, "bonheur": 1 },
    "tonneau": { "nom": "Barrique", "piece": "cuisine", "prix": 30, "bonheur": 1 },
    "tonneau_robinet": { "nom": "Tonneau à robinet", "piece": "cuisine", "prix": 45, "bonheur": 2 },
    "fontaine_eau": { "nom": "Fontaine à eau", "piece": "cuisine", "prix": 60, "bonheur": 2 },
    "marmite": { "nom": "Marmite", "piece": "cuisine", "prix": 40, "bonheur": 2 },
    "ardoise_menu": { "nom": "Ardoise du menu", "piece": "salon", "prix": 30, "bonheur": 1 },
    "menu_mural": { "nom": "Menu mural", "piece": "salon", "prix": 25, "bonheur": 1 },
    "panneau_affichage": { "nom": "Panneau d'affichage", "piece": "salon", "prix": 50, "bonheur": 2 },
    "porte_parapluies": { "nom": "Porte-parapluies", "piece": "salon", "prix": 25, "bonheur": 1 },
    "tapis_long": { "nom": "Tapis long", "piece": "salon", "prix": 50, "bonheur": 2 },
    "tapis_frange": { "nom": "Tapis à franges", "piece": "salon", "prix": 50, "bonheur": 2 },
    "tapis_brode": { "nom": "Tapis brodé", "piece": "salon", "prix": 55, "bonheur": 2 },
    "plante_fougere_pot": { "nom": "Grande fougère en pot", "piece": "salon", "prix": 40, "bonheur": 2 },
    "plante_palme_pot": { "nom": "Petit palmier en pot", "piece": "salon", "prix": 30, "bonheur": 1 },
    "tonneau_fleuri": { "nom": "Tonneau fleuri", "piece": "salon", "prix": 45, "bonheur": 2 },
    "tonneau_fleuri_mauve": { "nom": "Tonneau fleuri mauve", "piece": "salon", "prix": 45, "bonheur": 2 },
    "fanions": { "nom": "Guirlande de fanions", "piece": "salon", "prix": 30, "bonheur": 2 },
    "fanions_bleus": { "nom": "Guirlande de fanions bleus", "piece": "salon", "prix": 30, "bonheur": 2 },
    "bol_soupe": { "nom": "Bol de soupe", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "bol_soupe_tomate": { "nom": "Bol de soupe de tomate", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "bol_veloute": { "nom": "Bol de velouté", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "bol_porridge": { "nom": "Bol de porridge", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "assiette_salade": { "nom": "Assiette de salade", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "assiette_omelette": { "nom": "Assiette d'omelette", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "chope_bois": { "nom": "Chope de bois", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "tasse_bois": { "nom": "Tasse de bois", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "tasse": { "nom": "Tasse", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "gobelet": { "nom": "Gobelet", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "lanterne_table": { "nom": "Petite lanterne", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "lanterne_cuivre": { "nom": "Lanterne de cuivre", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "bougeoirs": { "nom": "Bougeoirs", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "mortier": { "nom": "Mortier et pilon", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "corbeille_pain": { "nom": "Corbeille de pain", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "caisse": { "nom": "Caisse enregistreuse", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "chopes_biere": { "nom": "Chopes de bière", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "planche_pain": { "nom": "Planche à pain", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "pains_planche": { "nom": "Pains sur leur planche", "piece": "cuisine", "prix": 20, "bonheur": 1 },
    "billard": { "nom": "Billard", "piece": "salon", "prix": 150, "bonheur": 4 },
    "canape_coussins": { "nom": "Canapé à coussins", "piece": "salon", "prix": 110, "bonheur": 4 },
    "table_basse_jeux": { "nom": "Table basse aux échecs", "piece": "salon", "prix": 60, "bonheur": 2 },
    "panneau_liege": { "nom": "Panneau de liège", "piece": "salon", "prix": 30, "bonheur": 1 },
    "guirlande_ampoules": { "nom": "Guirlande d'ampoules", "piece": "salon", "prix": 40, "bonheur": 2 },
    "etagere_jeux": { "nom": "Étagère de livres et de jeux", "piece": "salon", "prix": 90, "bonheur": 3 },
    "table_echecs": { "nom": "Table d'échecs et ses chaises", "piece": "salon", "prix": 110, "bonheur": 3 },
    "cible_flechettes": { "nom": "Cible de fléchettes", "piece": "salon", "prix": 30, "bonheur": 1 },
    "ardoise_scores": { "nom": "Ardoise des scores", "piece": "salon", "prix": 20, "bonheur": 1 },
    "bar_cafe": { "nom": "Coin café", "piece": "salon", "prix": 150, "bonheur": 4 },
    "fanions_couleurs": { "nom": "Fanions de couleurs", "piece": "salon", "prix": 30, "bonheur": 2 },
    "paillasson": { "nom": "Paillasson", "piece": "salon", "prix": 20, "bonheur": 1 },
    "gramophone": { "nom": "Gramophone", "piece": "salon", "prix": 90, "bonheur": 3 },
    "guitare": { "nom": "Guitare", "piece": "salon", "prix": 60, "bonheur": 2 },
    "porte_queues": { "nom": "Porte-queues de billard", "piece": "salon", "prix": 40, "bonheur": 1 },
    "jeux_societe": { "nom": "Jeux de société", "piece": "salon", "prix": 20, "bonheur": 1 },
    "tasses_cafe": { "nom": "Tasses à café", "piece": "salon", "prix": 20, "bonheur": 1 },
    "mug": { "nom": "Grande tasse", "piece": "salon", "prix": 20, "bonheur": 1 },
    "papiers": { "nom": "Papiers", "piece": "salon", "prix": 20, "bonheur": 1 },
    "lettres": { "nom": "Lettres", "piece": "salon", "prix": 20, "bonheur": 1 },
    "abreuvoir": { "nom": "Abreuvoir", "piece": "etable", "prix": 40, "bonheur": 1 },
    "bottes_foin": { "nom": "Bottes de foin", "piece": "etable", "prix": 30, "bonheur": 1 },
    "botte_foin": { "nom": "Botte de foin", "piece": "etable", "prix": 20, "bonheur": 1 },
    "sacs_grain": { "nom": "Sacs de grain", "piece": "etable", "prix": 20, "bonheur": 1 },
    "tonneau_grain": { "nom": "Tonneau de grain", "piece": "etable", "prix": 30, "bonheur": 1 },
    "seau_eau": { "nom": "Seau d'eau", "piece": "etable", "prix": 20, "bonheur": 1 },
    "fourche": { "nom": "Fourche", "piece": "etable", "prix": 20, "bonheur": 1 },
    "balai": { "nom": "Balai de paille", "piece": "etable", "prix": 20, "bonheur": 1 },
    "tabouret_traite": { "nom": "Tabouret de traite", "piece": "etable", "prix": 20, "bonheur": 1 },
    "bidons_lait": { "nom": "Bidons de lait", "piece": "etable", "prix": 40, "bonheur": 1 },
    "lanterne_etable": { "nom": "Lanterne d'étable", "piece": "etable", "prix": 30, "bonheur": 1 },
    "fer_cheval": { "nom": "Fer à cheval", "piece": "etable", "prix": 20, "bonheur": 1 },
    "panier_oeufs_frais": { "nom": "Panier d'œufs frais", "piece": "etable", "prix": 20, "bonheur": 1 },
    "perchoir": { "nom": "Perchoir", "piece": "etable", "prix": 40, "bonheur": 1 },
    "parc_poussins": { "nom": "Parc à poussins", "piece": "etable", "prix": 50, "bonheur": 2 },
    "abreuvoir_volaille": { "nom": "Abreuvoir à volaille", "piece": "etable", "prix": 20, "bonheur": 1 },
    "auge_grain": { "nom": "Auge à grain", "piece": "etable", "prix": 30, "bonheur": 1 },
    "sacs_aliment": { "nom": "Sacs d'aliment", "piece": "etable", "prix": 20, "bonheur": 1 },
    "panier_grain": { "nom": "Panier de grain", "piece": "etable", "prix": 20, "bonheur": 1 },
    "four_pain": { "nom": "Four à pain", "piece": "commerce", "prix": 70, "bonheur": 2 },
    "comptoir_vitre_pain": { "nom": "Comptoir vitré à pains", "piece": "commerce", "prix": 80, "bonheur": 2 },
    "etagere_pain": { "nom": "Étagère à pain", "piece": "commerce", "prix": 40, "bonheur": 2 },
    "etabli_petrissage": { "nom": "Établi de pétrissage", "piece": "commerce", "prix": 40, "bonheur": 1 },
    "petrin_bois": { "nom": "Pétrin en bois", "piece": "commerce", "prix": 30, "bonheur": 1 },
    "rack_baguettes": { "nom": "Panier à baguettes", "piece": "commerce", "prix": 25, "bonheur": 1 },
    "meuble_farines": { "nom": "Meuble à farines", "piece": "commerce", "prix": 40, "bonheur": 1 },
    "presentoir_viennoiseries": { "nom": "Présentoir à viennoiseries", "piece": "commerce", "prix": 80, "bonheur": 2 },
    "banc_attente": { "nom": "Banc d'attente", "piece": "commerce", "prix": 40, "bonheur": 1 },
    "chevalet_menu": { "nom": "Chevalet du menu", "piece": "commerce", "prix": 20, "bonheur": 1 },
    "comptoir_mesurer": { "nom": "Comptoir à mesurer", "piece": "commerce", "prix": 50, "bonheur": 1 },
    "portant_vetements": { "nom": "Portant à vêtements", "piece": "commerce", "prix": 80, "bonheur": 2 },
    "etagere_tissus": { "nom": "Étagère à tissus", "piece": "commerce", "prix": 85, "bonheur": 2 },
    "meuble_bobines": { "nom": "Meuble à bobines", "piece": "commerce", "prix": 45, "bonheur": 2 },
    "table_couture": { "nom": "Table de couture", "piece": "commerce", "prix": 70, "bonheur": 2 },
    "mannequin_couture": { "nom": "Mannequin de couture", "piece": "commerce", "prix": 55, "bonheur": 2 },
    "cabine_essayage": { "nom": "Cabine d'essayage", "piece": "commerce", "prix": 85, "bonheur": 2 },
    "miroir_psyche": { "nom": "Miroir psyché", "piece": "commerce", "prix": 60, "bonheur": 2 },
    "presentoir_chapeaux": { "nom": "Présentoir à chapeaux", "piece": "commerce", "prix": 65, "bonheur": 2 },
    "etagere_laines": { "nom": "Étagère à laines", "piece": "commerce", "prix": 50, "bonheur": 2 },
    "etabli_menuisier": { "nom": "Établi de menuisier", "piece": "commerce", "prix": 90, "bonheur": 1 },
    "table_sciage": { "nom": "Table de sciage", "piece": "commerce", "prix": 80, "bonheur": 1 },
    "rack_planches": { "nom": "Rack à planches", "piece": "commerce", "prix": 60, "bonheur": 1 },
    "armoire_sculptee": { "nom": "Armoire sculptée", "piece": "commerce", "prix": 60, "bonheur": 3 },
    "table_bois_massif": { "nom": "Table en bois massif", "piece": "commerce", "prix": 50, "bonheur": 2 },
    "chaise_artisan": { "nom": "Chaise d'artisan", "piece": "commerce", "prix": 20, "bonheur": 1 },
    "buffet_chene": { "nom": "Buffet en chêne", "piece": "commerce", "prix": 60, "bonheur": 3 },
    "ratelier_outils": { "nom": "Râtelier à outils", "piece": "commerce", "prix": 70, "bonheur": 1 },
    "poste_tournage": { "nom": "Tour à bois", "piece": "commerce", "prix": 115, "bonheur": 1 },
    "coffre_chantier": { "nom": "Coffre de chantier", "piece": "commerce", "prix": 80, "bonheur": 1 },
    "fourneau_forge": { "nom": "Fourneau de forge", "piece": "commerce", "prix": 100, "bonheur": 1 },
    "enclume_billot": { "nom": "Enclume sur billot", "piece": "commerce", "prix": 85, "bonheur": 1 },
    "grand_soufflet": { "nom": "Grand soufflet", "piece": "commerce", "prix": 75, "bonheur": 1 },
    "etabli_etau": { "nom": "Établi à étau", "piece": "commerce", "prix": 80, "bonheur": 1 },
    "bac_trempe": { "nom": "Bac de trempe", "piece": "commerce", "prix": 70, "bonheur": 1 },
    "support_outils": { "nom": "Support à outils", "piece": "commerce", "prix": 70, "bonheur": 1 },
    "coffre_charbon": { "nom": "Coffre à charbon", "piece": "commerce", "prix": 80, "bonheur": 1 },
    "etagere_lingots": { "nom": "Étagère à lingots", "piece": "commerce", "prix": 95, "bonheur": 2 },
    "bureau_maitre": { "nom": "Bureau du maître", "piece": "village", "prix": 50, "bonheur": 2 },
    "tableau_noir": { "nom": "Tableau noir mural", "piece": "village", "prix": 35, "bonheur": 1 },
    "pupitre_ecolier": { "nom": "Pupitre d'écolier", "piece": "village", "prix": 30, "bonheur": 1 },
    "banc_bois": { "nom": "Banc d'école", "piece": "village", "prix": 40, "bonheur": 1 },
    "bibliotheque_scolaire": { "nom": "Bibliothèque scolaire", "piece": "village", "prix": 50, "bonheur": 3 },
    "casiers_ardoises": { "nom": "Casiers à ardoises", "piece": "village", "prix": 50, "bonheur": 1 },
    "table_lecture": { "nom": "Table de lecture", "piece": "village", "prix": 40, "bonheur": 2 },
    "support_carte": { "nom": "Carte et globe", "piece": "village", "prix": 80, "bonheur": 3 },
    "porte_manteaux": { "nom": "Portemanteau d'école", "piece": "village", "prix": 20, "bonheur": 1 },
    "poele_bois": { "nom": "Poêle à bois", "piece": "village", "prix": 75, "bonheur": 2 },
    "meuble_grainier": { "nom": "Meuble à tiroirs de graines", "piece": "village", "prix": 60, "bonheur": 2 },
    "etagere_bocaux_graines": { "nom": "Étagère à bocaux de graines", "piece": "village", "prix": 40, "bonheur": 2 },
    "comptoir_pesee": { "nom": "Comptoir de pesée", "piece": "village", "prix": 80, "bonheur": 1 },
    "presentoir_sachets": { "nom": "Présentoir à sachets", "piece": "village", "prix": 20, "bonheur": 1 },
    "table_germination": { "nom": "Table de germination", "piece": "village", "prix": 40, "bonheur": 2 },
    "etagere_culture": { "nom": "Étagère de culture", "piece": "village", "prix": 40, "bonheur": 2 },
    "bureau_botanique": { "nom": "Bureau de botaniste", "piece": "village", "prix": 90, "bonheur": 2 },
    "palette_sacs": { "nom": "Palette de sacs de graines", "piece": "village", "prix": 30, "bonheur": 1 },
    "support_sechage": { "nom": "Séchoir à plantes", "piece": "village", "prix": 40, "bonheur": 2 },
    "chariot_graines": { "nom": "Chariot à graines", "piece": "village", "prix": 80, "bonheur": 2 },
    "etagere_affinage": { "nom": "Étagère d'affinage", "piece": "commerce", "prix": 40, "bonheur": 2 },
    "comptoir_vitre_fromage": { "nom": "Comptoir vitré à fromages", "piece": "commerce", "prix": 80, "bonheur": 2 },
    "presse_fromage": { "nom": "Presse à fromage", "piece": "commerce", "prix": 85, "bonheur": 1 },
    "baratte": { "nom": "Baratte à beurre", "piece": "commerce", "prix": 30, "bonheur": 1 },
    "rack_bidons": { "nom": "Rack à bidons de lait", "piece": "commerce", "prix": 85, "bonheur": 1 },
    "table_egouttage": { "nom": "Table d'égouttage", "piece": "commerce", "prix": 40, "bonheur": 1 },
    "vaisselier": { "nom": "Vaisselier", "piece": "commerce", "prix": 50, "bonheur": 2 },
    "niche_fromages": { "nom": "Niche à fromages", "piece": "commerce", "prix": 60, "bonheur": 2 },
    "presentoir_paniers": { "nom": "Présentoir à paniers", "piece": "commerce", "prix": 20, "bonheur": 1 },
    "banc_degustation": { "nom": "Banc de dégustation", "piece": "commerce", "prix": 40, "bonheur": 1 },
    "bureau_maire": { "nom": "Bureau du maire", "piece": "village", "prix": 60, "bonheur": 3 },
    "fauteuil_maire": { "nom": "Fauteuil du maire", "piece": "village", "prix": 65, "bonheur": 3 },
    "table_conseil": { "nom": "Table du conseil", "piece": "village", "prix": 60, "bonheur": 2 },
    "pupitre_discours": { "nom": "Pupitre de discours", "piece": "village", "prix": 80, "bonheur": 1 },
    "meuble_archives": { "nom": "Meuble d'archives", "piece": "village", "prix": 110, "bonheur": 1 },
    "bibliotheque_actes": { "nom": "Bibliothèque des actes", "piece": "village", "prix": 50, "bonheur": 3 },
    "comptoir_accueil": { "nom": "Comptoir d'accueil", "piece": "village", "prix": 50, "bonheur": 2 },
    "tableau_affichage": { "nom": "Tableau d'affichage", "piece": "village", "prix": 30, "bonheur": 1 },
    "banc_public": { "nom": "Banc du public", "piece": "village", "prix": 40, "bonheur": 1 },
    "vitrine_honneur": { "nom": "Vitrine d'honneur", "piece": "village", "prix": 70, "bonheur": 3 }
  },
  "RANGEMENT": {
    "PILE": 99,
    "SAC": [12, 18, 24, 32, 40],
    "POCHE": [8, 12, 16, 20, 24],
    "COFFRE": [24, 36, 48, 72, 96],
    "VILLAGEOIS": 10,
    "PORTEE": 10,
    "RANGER_SAC": 50
  },
  "EQUIPEMENT": {
    "CASES": 3,
    "PLACES": { "tete": "Tête", "corps": "Corps", "mains": "Mains", "pieds": "Pieds" },
    "PIECES": {
      "casque_lampe": { "place": "tete", "enfant": false, "vueNuit": 150, "carte": "casque" },
      "chapeau_paille": {
        "place": "tete",
        "enfant": true,
        "carte": "paille",
        "gestes": { "houe": 1, "arrosoir": 1, "cueillette": 1, "faux": 1 },
        "soleil": [11, 17]
      },
      "bottes": { "place": "pieds", "enfant": true, "pied": { "foret": 125, "lande": 125, "plage": 120 }, "faimMarche": 25 },
      "gants_travail": { "place": "mains", "enfant": false, "gestes": { "hache": 1, "pioche": 1 } },
      "tablier": { "place": "corps", "enfant": true, "gestes": { "houe": 1, "arrosoir": 1, "cueillette": 1 }, "faimAide": 25 },
      "salopette": { "place": "corps", "enfant": false, "tous": 1 },
      "lanterne_tempete": { "place": "mains", "enfant": false, "vueNuit": 130 }
    }
  },
  "SIMULATION": {
    "NUITS": 80,
    "GRAINE": 1,
    "PAS_S": 5,
    "FAIM_JOUR": 10,
    "LISSAGE": 7,
    "STRATEGIES": { "applique": { "nom": "Joueur appliqué", "eveilS": 60 }, "minimal": { "nom": "Joueur minimal", "eveilS": 30 } },
    "BRUTS": [
      "bois",
      "pierre",
      "fibre",
      "minerai_fer",
      "minerai_cuivre",
      "minerai_or",
      "minerai_platine",
      "quartz",
      "lingot_fer",
      "lingot_cuivre",
      "lingot_or",
      "champignon_lumineux"
    ],
    "MATERIAUX_GARDES": 40,
    "VIVRES_GARDES": 10,
    "SEMENCES_GARDEES": 6,
    "PORT": { "SEUIL": 60, "VITESSE": 3.6 },
    "VILLAGEOIS": {
      "MAISON_PALIER": 3,
      "MAISON": { "paillasse": 1, "boite_aux_lettres": 1 },
      "TACHES": ["champs", "betes", "cuisine", "verger", "peche", "bois", "pierre", "fauchage", "cueillette"],
      "REATTRIBUER": {
        "JOURS": 7,
        "SEMAINES": 2,
        "SEUIL": 0,
        "MARGE": 0,
        "GARDER": ["champs"],
        "VERS": ["betes", "verger", "peche", "bois", "pierre", "fauchage", "cueillette"]
      },
      "COMMUN": { "PAR_OBJET": 2 },
      "COMMERCES": [
        { "PALIER": 4, "SORTE": "forge", "MATIERES": { "minerai_fer": 12, "bois": 8 } },
        { "PALIER": 6, "SORTE": "mercerie", "MATIERES": {}, "GARDER": { "laine": 12 }, "AVANCE": 60 }
      ],
      "GARDE_MANGER": { "CUISINIERS": { "3": 1, "6": 2 }, "GARDE": 6 }
    },
    "VOCATIONS": {
      "village": { "nom": "Vocation village", "eveilS": 60 },
      "production": {
        "nom": "Vocation production",
        "eveilS": 60,
        "vocation": "production",
        "TACHES": {
          "champs": 1,
          "chaine": 1,
          "cuisine": 1,
          "betes": 1,
          "verger": 1,
          "peche": 1,
          "bois": 1,
          "pierre": 1,
          "fauchage": 1,
          "cueillette": 1
        },
        "REATTRIBUER": false,
        "QUAI": true,
        "FARINE_MAX": 80
      }
    },
    "BATIR": {
      "foyer": { "paillasse": 4 },
      "puits": { "puits_pierre": 1 },
      "boite": { "boite_nourriture": 1 },
      "four": { "four_pierre": 1 },
      "cuisine": { "cuisiniere": 1 },
      "moulin": { "meule": 1 },
      "poulailler": { "nichoir": 1 },
      "etable": { "mangeoire": 1 },
      "serre": { "bac_semis": 1 },
      "silo": { "bloc_silo": 6 },
      "panneau": { "panneau_solaire": 1 },
      "batterie": { "batterie": 1 }
    },
    "CAISSE": 20,
    "CONSERVES_GARDEES": 96,
    "PRIX_GRAINE_MAX": 4,
    "ETALEMENT_JOURS": 1,
    "PART_PLEIN_CHAMP": 40,
    "PARCELLES_TOURNESOL": 2,
    "DIVERSITE_STOCK": 2,
    "BONHEUR_CIBLE": 80,
    "PRIORITE_BONHEUR": 1000,
    "BLE_JOURS_GARDES": 3,
    "BLE_MAX": 40,
    "STOCK_FARINE": 4,
    "STOCK_HUILE": 6,
    "PAILLE_NUITS": 3,
    "PAILLE_MAX_NUITS": 6,
    "FARINE_MAX": 12,
    "LANCERS_MER": 8,
    "MARGE_ENERGIE": 150,
    "MARGE_BATTERIE": 70,
    "PRIORITE": {
      "1": [{ "type": "maison" }, { "type": "houe" }],
      "2": [{ "type": "houe" }, { "type": "silo", "niveau": 2 }],
      "3": [{ "type": "poulailler", "niveau": 1 }, { "type": "silo", "niveau": 1 }, { "type": "poules", "n": 4 }],
      "4": [{ "type": "station", "id": "four" }, { "type": "station", "id": "moulin" }, { "type": "station", "id": "cuisine" }],
      "5": [{ "type": "station", "id": "moulin" }, { "type": "paturage" }, { "type": "moutons", "n": 3 }],
      "6": [{ "type": "serre" }, { "type": "verger" }, { "type": "arbres", "n": 2 }, { "type": "frigo" }],
      "7": []
    },
    "PLAN": [
      { "type": "houe" },
      { "type": "achat", "id": "panneau" },
      { "type": "achat", "id": "batterie" },
      { "type": "poulailler", "niveau": 1 },
      { "type": "silo", "niveau": 1 },
      { "type": "poules", "n": 4 },
      { "type": "poulailler", "niveau": 2 },
      { "type": "poules", "n": 8 },
      { "type": "silo", "niveau": 2 },
      { "type": "station", "id": "four" },
      { "type": "station", "id": "moulin" },
      { "type": "station", "id": "cuisine" },
      { "type": "poulailler", "niveau": 3 },
      { "type": "paturage" },
      { "type": "moutons", "n": 3 },
      { "type": "poules", "n": 12 },
      { "type": "verger" },
      { "type": "arbres", "n": 2 },
      { "type": "serre" },
      { "type": "frigo" },
      { "type": "frigo", "niveau": 2 },
      { "type": "arbres", "n": 4 },
      { "type": "moutons", "n": 6 },
      { "type": "poules", "n": 16 },
      { "type": "vaches", "n": 4 },
      { "type": "arbres", "n": 8 },
      { "type": "vaches", "n": 8 },
      { "type": "moutons", "n": 10 },
      { "type": "arbres", "n": 12 }
    ],
    "VERIFS": { "CHAPITRE_7_AVANT": 60, "CAISSE_FOIS_DEPENSE": 2, "NUITS_DEPENSE": 20 },
    "DEPANNAGE": { "item": "carotte", "nuit": 30 }
  },
  "TERRAIN": {
    "LARGEUR": 72,
    "HAUTEUR": 57,
    "ZONES": { "1": { "X": 29, "Y": 24, "COLONNES": 5 }, "2": { "X": 39, "Y": 38, "COLONNES": 8 } },
    "LIGNES": [
      "...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o",
      "...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o...o",
      "oooooooo...ooooo...ooooooooooooooooo...ooooooooo...ooooooooo...ooooo...o",
      "oooooooo...ooooo...ooooooooooooooooo...ooooooooo...ooooooooo...ooooo...o",
      "ooo#ooo#...#ooo#...#ooo#ooooooo#ooo#...#ooo#ooo#...oooo#ooo#...#ooo#...#",
      "ooo#ooo#...#ooo#...#ooo#ooooooo#ooo#...#ooo#ooo#...oooo#ooo#...#ooo#...#",
      "##########################oooo####################oooo##################",
      "###################...o###oooo######...###########oooo###########oo#####",
      "#####+++++++...####...o#############...###...o##############...ooooo####",
      "ooo+++...+++...++##...o#...###############...o##############...ooooo####",
      "oo++++...+++++++++#...o#...############oo#...o##############...ooooo#...",
      "o+++++...++++++++++###########...#####oooo...o##############...o#####...",
      "o+++++...++++++++++######oo###...#####oooo######################...##...",
      "+++++++++++++++++++++++++++++#########oooo...##########...o#####...##...",
      "++++++++++++++++++++++++++++++#++++++++#++...++++++++##...o#############",
      "++++++++++...+++++++++++++++++#++++++++#++++++++++++++#...o#############",
      "++++++++++...+++++...+++++++++o++++++++#++++++++++++......o##########...",
      "++++...+++++++...+...+++++++++..++++++++++++++++++++...#########...##...",
      "++++...+++++++...+++++++++++++..+++++++++++++++++++++++#########...##...",
      "+++++++++++++++++..++++++++..+o++++++++++++++++++++++++##############...",
      "+++++++++++++++++....++++....+#+++++++++++#++++++++++++#...o########...#",
      "+++++++++++++++++++.+++++++.++#++....+...##+++...+..+++#...o########...#",
      "+++++++++++++...+++.+++++++.+..............................o############",
      "+++...+++++++...+++.+++++++.+#####.........................o#####...o###",
      "o++...++...++...+++.#####o#.#######.......................#######...o###",
      "oo+...++...++...++#.........#######...+++++++++.....##.....#...##...o###",
      "oo+...++++++++++++#################...++++++++.......#.....#...##...o###",
      "ooo#++++++++++++##o################...++++++++.......#oo................",
      "ooo###++++++++###########oo########...+++++++++.....##oo................",
      "##ooooo#################oooo#######....+++++++++#..######...............",
      "##oooooooo#oooooooo#####oooo#######....+++++...+#################...o###",
      "##ooooooooooooooooo#ooo#oooo########.....+++...+##########...+++#...o###",
      ".#ooooooooooooooooo#ooo#############.....+++++...#########...++++...+...",
      "#######oooooooooooo#ooo#############........++...####++++++++++++...+...",
      "oooooo###ooo####ooo#ooooo#######...#.........+++#####++++++++++++++++...",
      "oooooo###ooo#.##ooo###oooooo####...#........++++###++++++++++++++++++...",
      "oooooo###ooo####ooo###oooo..##.#######++++++++##...+++++++++++++++++++##",
      "ooooo...#ooo####oooooooooooo####################...+++++++++++++++++++##",
      "ooo##...#ooo#######oooo##ooo####...################+++++++++++++++++++##",
      "ooo############ooo#oooo#########...################+++++++++++++++++++##",
      "ooo############ooo#oooo#####ooo####################++++++++++++++++++...",
      "ooo####.........oo##########o.o####################+++++...++++++++++...",
      "ooo#.............o######ooo#ooo##ooo################++++...++++++++##...",
      "...#.............###...#ooo#ooo##ooo################+++++++++++++++##...",
      "...###............##...#ooo######ooo################+++++++++++++++#####",
      "ooo##..............##oo#ooo###oooooo###################+++.+++++###...o#",
      "..o#...............###########ooo#########################++++++###...o#",
      "..##...............#ooo#######oooooo######################++++++###...o#",
      "ooo#..............##ooo###ooo#oooooo###ooo#######oo###...###...o###...o#",
      "ooo##............#o#ooo###ooo###oooo###ooo######oooo##...###...o#####...",
      "ooo#####..........##ooo###ooo###oooo###ooo######oooo########...o##......",
      "ooo#..............########ooo###ooo####ooo...###oooo########...o##......",
      "ooo#..............##############ooo#######...########################...",
      "ooo#oo............o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#",
      "o....o............o#o....oo#o....oo#o....oo#o...........................",
      "o.......................................................................",
      "o......................................................................."
    ],
    "ROCHERS": {
      "25,13": [889, 890, 961, 962],
      "44,16": [1196],
      "40,17": [1264],
      "66,18": [1362],
      "43,20": [1411, 1412, 1483, 1484],
      "25,24": [1753],
      "18,27": [1962],
      "37,28": [2053],
      "34,35": [2554],
      "7,38": [2743],
      "62,41": [2942, 2943, 3014, 3015],
      "1,45": [3170, 3241, 3242],
      "21,45": [3190, 3261, 3262],
      "16,46": [3328],
      "18,49": [3546]
    },
    "ARBRES": {
      "1,12": [648, 649, 650, 720, 721, 792, 864],
      "1,25": [1728, 1800, 1801],
      "1,28": [1800, 1801, 1872, 1873, 1944, 1945, 1946, 2016, 2017, 2018],
      "1,3": [144, 145, 216, 217],
      "1,37": [2448, 2449, 2450, 2520, 2521, 2522, 2592, 2593, 2594, 2664, 2665, 2666],
      "1,40": [2664, 2665, 2666, 2736, 2737, 2738, 2808, 2809, 2810, 2880, 2881, 2882],
      "1,43": [2880, 2881, 2882, 2952, 2953, 2954, 3024, 3025, 3026],
      "1,46": [3240, 3241, 3242, 3314],
      "1,5": [144, 145, 146, 216, 217, 218, 288, 289, 290, 360, 361, 362],
      "1,51": [3456, 3457, 3458, 3528, 3529, 3530, 3600, 3601, 3602, 3672, 3673, 3674],
      "1,54": [3672, 3673, 3674, 3744, 3745, 3746, 3816, 3817, 3818, 3888],
      "1,56": [3816, 3817, 3818, 3888, 3960, 4032],
      "10,34": [2241, 2242, 2243, 2313, 2314, 2315, 2385, 2386, 2387, 2457, 2458, 2459],
      "10,38": [2529, 2530, 2531, 2601, 2602, 2603, 2673, 2674, 2675, 2745, 2746, 2747],
      "11,3": [11, 83, 155, 156, 227, 228],
      "12,33": [2171, 2172, 2173, 2243, 2244, 2245, 2315, 2316, 2317, 2387, 2388, 2389],
      "13,5": [156, 157, 158, 228, 229, 230, 300, 301, 302, 372, 373, 374],
      "14,33": [2173, 2174, 2175, 2245, 2246, 2247, 2317, 2318, 2319, 2389, 2390, 2391],
      "15,3": [15, 87, 158, 159, 230, 231],
      "16,42": [2823, 2824, 2825, 2895, 2896, 2897, 2968, 2969, 3041],
      "17,33": [2176, 2177, 2178, 2248, 2249, 2250, 2320, 2321, 2322, 2392, 2393, 2394],
      "17,37": [2464, 2465, 2466, 2536, 2537, 2538, 2608, 2609, 2610, 2680, 2681, 2682],
      "17,56": [3834, 3906],
      "19,3": [19, 91, 163, 164, 235, 236],
      "20,40": [2683, 2684, 2685, 2755, 2756, 2757, 2827, 2828, 2829, 2899, 2900, 2901],
      "21,10": [526, 598, 670, 742],
      "21,34": [2252, 2253, 2254, 2324, 2325, 2326, 2396, 2397, 2398, 2468, 2469, 2470],
      "21,40": [2684, 2685, 2686, 2756, 2757, 2758, 2828, 2829, 2830, 2900, 2901, 2902],
      "21,5": [164, 165, 166, 236, 237, 238, 308, 309, 310, 380, 381, 382],
      "21,50": [3404, 3405, 3406, 3476, 3477, 3478, 3548, 3549, 3550, 3620, 3621, 3622],
      "21,56": [3836, 3837, 3838, 3908],
      "23,3": [23, 95, 166, 167, 168, 238, 239, 240],
      "23,37": [2470, 2471, 2472, 2542, 2543, 2544, 2614, 2615, 2616, 2686, 2687, 2688],
      "25,45": [3048, 3049, 3050, 3120, 3121, 3122, 3192, 3193, 3194, 3264, 3265, 3266],
      "25,5": [168, 169, 170, 240, 241, 242, 312, 313, 314, 384, 385, 386],
      "25,56": [3840, 3841, 3842, 3913, 3914],
      "26,31": [2041, 2042, 2112, 2113, 2114, 2115, 2184, 2185, 2186, 2187, 2256, 2257, 2258, 2259],
      "26,38": [2545, 2546, 2547, 2617, 2689, 2690, 2691, 2761, 2762, 2763],
      "27,3": [27, 99, 170, 171, 172, 242, 243, 244],
      "27,51": [3482, 3483, 3484, 3554, 3555, 3556, 3626, 3627, 3628, 3698, 3699, 3700],
      "28,7": [315, 316, 386, 387, 388, 389, 458, 459, 460, 461, 530, 531, 532, 533],
      "29,19": [1182, 1398],
      "29,43": [2908, 2909, 2910, 2980, 2982, 3052, 3053, 3054, 3124, 3125, 3126],
      "29,5": [172, 173, 174, 244, 245, 246, 316, 317, 318, 388, 389, 390],
      "29,56": [3844, 3845, 3846, 3916],
      "3,3": [3, 75, 146, 147, 148, 218, 219, 220],
      "3,32": [2090, 2091, 2092, 2162, 2163, 2164, 2234, 2235, 2236, 2306, 2307, 2308],
      "31,3": [31, 103, 174, 175, 176, 246, 247, 248],
      "31,48": [3270, 3271, 3272, 3342, 3343, 3344, 3414, 3415, 3416, 3486, 3487, 3488],
      "33,5": [176, 177, 178, 248, 249, 250, 320, 321, 322, 392, 393, 394],
      "33,52": [3560, 3561, 3562, 3632, 3633, 3634, 3704, 3705, 3706, 3776, 3777, 3778],
      "33,56": [3848, 3849, 3850, 3921, 3922],
      "34,45": [3057, 3058, 3059, 3129, 3130, 3131, 3201, 3202, 3203, 3273, 3274, 3275],
      "34,50": [3417, 3418, 3419, 3489, 3490, 3491, 3561, 3562, 3563, 3633, 3634, 3635],
      "35,3": [35, 107, 178, 179, 250, 251],
      "37,56": [3852, 3853, 3854, 3924],
      "39,3": [39, 111, 183, 184, 255, 256],
      "4,37": [2451, 2452, 2453, 2523, 2524, 2525, 2595, 2596, 2597, 2667, 2668],
      "40,13": [759, 760, 830, 831, 832, 833, 902, 903, 904, 905, 974, 975, 976, 977],
      "40,51": [3495, 3496, 3497, 3567, 3568, 3569, 3639, 3640, 3641, 3711, 3712, 3713],
      "41,5": [184, 185, 186, 256, 257, 258, 328, 329, 330, 400, 401, 402],
      "41,56": [3856, 3857, 3858, 3929, 3930],
      "43,3": [43, 115, 186, 187, 188, 258, 259, 260],
      "44,11": [621, 693, 765, 837],
      "45,5": [188, 189, 190, 260, 261, 262, 332, 333, 334, 404, 405, 406],
      "45,56": [3860, 3861, 3862, 3932],
      "47,3": [47, 119, 190, 191, 262, 263],
      "49,56": [3864, 3865, 3866],
      "5,32": [2092, 2093, 2094, 2164, 2165, 2166, 2236, 2237, 2238, 2308, 2309, 2310],
      "5,5": [148, 149, 150, 220, 221, 222, 292, 293, 294, 364, 365, 366],
      "5,56": [3820, 3821, 3893],
      "50,51": [3505, 3506, 3576, 3577, 3578, 3579, 3648, 3649, 3650, 3651, 3720, 3721, 3722, 3723],
      "51,3": [51, 123, 195, 196, 267, 268],
      "52,7": [339, 340, 411, 412, 413, 482, 483, 484, 485, 554, 555, 556, 557],
      "53,5": [196, 197, 198, 268, 269, 270, 340, 341, 342, 412, 413, 414],
      "53,56": [3868, 3869, 3870],
      "55,3": [55, 127, 198, 199, 200, 270, 271, 272],
      "56,28": [1998, 1999, 2070, 2071],
      "57,16": [994, 1066, 1138, 1210],
      "57,5": [200, 201, 202, 272, 273, 274, 344, 345, 346, 416, 417, 418],
      "57,56": [3872, 3873, 3874],
      "58,23": [1499, 1571, 1643, 1715],
      "59,3": [59, 131, 202, 203, 274, 275],
      "61,56": [3876, 3877, 3878],
      "62,11": [639, 711, 783, 855],
      "62,51": [3519, 3591, 3663, 3735],
      "63,3": [63, 135, 207, 208, 279, 280],
      "65,5": [208, 209, 210, 280, 281, 282, 352, 353, 354, 424, 425, 426],
      "65,56": [3880, 3881, 3882],
      "66,10": [569, 570, 640, 641, 642, 643, 712, 713, 714, 715, 784, 785, 786, 787],
      "67,26": [1724, 1796, 1868, 1940],
      "67,3": [67, 139, 210, 211, 282, 283],
      "67,33": [2228, 2300],
      "69,48": [3310, 3382, 3454, 3526],
      "69,56": [3884, 3885, 3886],
      "7,3": [7, 79, 150, 151, 222, 223],
      "71,3": [71, 143, 215, 287],
      "8,33": [2167, 2168, 2169, 2239, 2240, 2241, 2311, 2312, 2313, 2383, 2384, 2385]
    }
  },
  "BIOMES": ["mer", "plage", "prairie", "foret", "lande", "lac"],
  "VEGETATION": {
    "SORTES": [
      { "nom": "feuillu", "genre": "arbre", "variantes": 6, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "bouleau", "genre": "arbre", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "sapin", "genre": "arbre", "variantes": 4, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "saule", "genre": "arbre", "variantes": 2, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "pin_tordu", "genre": "arbre", "variantes": 2, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "sapin_nain", "genre": "arbre", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "arbre_pre", "genre": "arbre", "variantes": 3, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "buisson_pre", "genre": "buisson", "variantes": 2, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "ronces", "genre": "buisson", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "souche", "genre": "buisson", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "tronc_couche", "genre": "buisson", "variantes": 2, "bloque": [[0, 0], [1, 0]], "ecart": 1 },
      { "nom": "ajonc", "genre": "buisson", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "genet", "genre": "buisson", "variantes": 2, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "rhododendron", "genre": "buisson", "variantes": 2, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "roseaux", "genre": "haute", "variantes": 3, "penche": true, "ecart": 0 },
      { "nom": "massette", "genre": "haute", "variantes": 2, "penche": true, "ecart": 0 },
      { "nom": "fougere", "genre": "basse", "variantes": 4, "penche": true },
      { "nom": "champignons", "genre": "basse", "variantes": 4 },
      { "nom": "touffe_foret", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "bruyere", "genre": "basse", "variantes": 6, "penche": true },
      { "nom": "herbe_seche", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "jonc", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "nenuphar", "genre": "basse", "variantes": 4 },
      { "nom": "oyat", "genre": "basse", "variantes": 4, "penche": true, "eau": [2, 99] },
      { "nom": "chardon", "genre": "basse", "variantes": 2, "penche": true, "eau": [2, 99] },
      { "nom": "bois_flotte", "genre": "basse", "variantes": 2, "eau": [0, 3] },
      { "nom": "touffe_mont", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "fleurs", "genre": "basse", "variantes": 16, "penche": true, "teinte": true },
      { "nom": "touffe_pre", "genre": "basse", "variantes": 16, "penche": true, "teinte": true },
      { "nom": "coquelicot", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "pavot_californie", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "tournesol_sauvage", "genre": "basse", "variantes": 2, "penche": true },
      { "nom": "myosotis", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "lavande", "genre": "basse", "variantes": 3, "penche": true },
      { "nom": "lupin", "genre": "basse", "variantes": 2, "penche": true },
      { "nom": "chataignier", "genre": "arbre", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "champignons_lumineux", "genre": "haute", "variantes": 3, "ecart": 1 },
      { "nom": "fleur_rouge", "genre": "basse", "variantes": 1, "penche": true },
      { "nom": "fleur_mauve", "genre": "basse", "variantes": 1, "penche": true },
      { "nom": "pierre", "genre": "basse", "variantes": 1 },
      { "nom": "champignon_blanc", "genre": "basse", "variantes": 1 },
      { "nom": "champignon_jaune", "genre": "basse", "variantes": 1 },
      { "nom": "champignon_bleu", "genre": "basse", "variantes": 1 },
      { "nom": "ail_ours_sauvage", "genre": "basse", "variantes": 2, "penche": true },
      { "nom": "salicorne_sauvage", "genre": "basse", "variantes": 2, "penche": true },
      { "nom": "arbre_clair", "genre": "arbre", "variantes": 1, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "pin_clair", "genre": "arbre", "variantes": 1, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "cocotier", "genre": "arbre", "variantes": 2, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "noix_coco", "genre": "basse", "variantes": 1 }
    ]
  },
  "ROCHES": {
    "SORTES": [
      { "nom": "rocher", "genre": "bloc", "variantes": 4, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "bloc", "genre": "bloc", "variantes": 4, "bloque": [[0, 0], [1, 0]], "ecart": 2 },
      { "nom": "rocher_moussu", "genre": "bloc", "variantes": 3, "bloque": [[0, 0], [1, 0]], "ecart": 2 },
      { "nom": "eboulis", "genre": "bloc", "variantes": 3, "bloque": [[0, 0], [1, 0]], "ecart": 2 },
      { "nom": "piton", "genre": "bloc", "variantes": 3, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "piton_neige", "genre": "bloc", "variantes": 2, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "rocher_neige", "genre": "bloc", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "sapin_neige", "genre": "bloc", "variantes": 3, "bloque": [[0, 0]], "ecart": 1 },
      { "nom": "rocher_mer", "genre": "mer", "variantes": 4, "ecart": 2 },
      { "nom": "epave", "genre": "epave", "variantes": 2, "bloque": [[0, 0], [1, 0], [2, 0], [0, -1], [1, -1], [2, -1]] },
      { "nom": "paroi", "genre": "paroi", "variantes": 81 },
      { "nom": "paroi_herbe", "genre": "paroi", "variantes": 81 },
      { "nom": "paroi_neige", "genre": "paroi", "variantes": 81 },
      { "nom": "galets", "genre": "basse", "variantes": 6 },
      { "nom": "pierres", "genre": "basse", "variantes": 6 },
      { "nom": "pierres_moussues", "genre": "basse", "variantes": 3 },
      { "nom": "coquillages", "genre": "basse", "variantes": 6, "eau": [0, 2] },
      { "nom": "etoile_mer", "genre": "basse", "variantes": 3, "eau": [0, 1] },
      { "nom": "algues", "genre": "basse", "variantes": 4, "eau": [0, 1] },
      { "nom": "congere", "genre": "basse", "variantes": 4 },
      { "nom": "gisement_fer", "genre": "bloc", "variantes": 3, "bloque": [[0, 0], [1, 0]], "ecart": 3 },
      { "nom": "gisement_cuivre", "genre": "bloc", "variantes": 3, "bloque": [[0, 0], [1, 0]], "ecart": 3 },
      { "nom": "gisement_or", "genre": "bloc", "variantes": 3, "bloque": [[0, 0], [1, 0]], "ecart": 3 },
      { "nom": "gisement_platine", "genre": "bloc", "variantes": 3, "bloque": [[0, 0], [1, 0]], "ecart": 3 },
      { "nom": "cristaux_quartz", "genre": "bloc", "variantes": 3, "bloque": [[0, 0]], "ecart": 2 },
      { "nom": "cristaux_amethyste", "genre": "bloc", "variantes": 3, "bloque": [[0, 0]], "ecart": 2 }
    ]
  },
  "RECOLTE": {
    "PORTEE": 40,
    "SORTES": {
      "feuillu": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "chance": { "gland": 25 }, "retour": [5, 8] },
      "bouleau": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "retour": [5, 8] },
      "sapin": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "chance": { "pomme_de_pin": 30 }, "retour": [5, 8] },
      "saule": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "retour": [5, 8] },
      "pin_tordu": {
        "geste": "couper",
        "coups": 2,
        "coup": { "bois": 1 },
        "fin": { "bois": [1, 2] },
        "chance": { "pomme_de_pin": 30 },
        "retour": [6, 10]
      },
      "sapin_nain": {
        "geste": "couper",
        "coups": 2,
        "coup": { "bois": 1 },
        "fin": { "bois": [1, 2] },
        "chance": { "pomme_de_pin": 20 },
        "retour": [6, 10]
      },
      "sapin_neige": {
        "geste": "couper",
        "coups": 3,
        "coup": { "bois": 1 },
        "fin": { "bois": [2, 3] },
        "chance": { "pomme_de_pin": 20 },
        "retour": [6, 10]
      },
      "arbre_pre": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "chance": { "gland": 25 }, "retour": [5, 8] },
      "arbre_clair": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "chance": { "gland": 25 }, "retour": [5, 8] },
      "pin_clair": {
        "geste": "couper",
        "coups": 3,
        "coup": { "bois": 1 },
        "fin": { "bois": [2, 3] },
        "chance": { "pomme_de_pin": 30 },
        "retour": [5, 8]
      },
      "buisson_pre": { "geste": "couper", "coups": 1, "fin": { "bois": [1, 2] }, "retour": [3, 5] },
      "ajonc": { "geste": "couper", "coups": 1, "fin": { "bois": [1, 1] }, "retour": [3, 5] },
      "genet": { "geste": "couper", "coups": 1, "fin": { "bois": [1, 1] }, "retour": [3, 5] },
      "souche": { "geste": "couper", "coups": 2, "coup": { "bois": 1 }, "fin": { "bois": [1, 2] }, "retour": [12, 20] },
      "tronc_couche": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 4] }, "retour": [12, 20] },
      "ronces": {
        "geste": "couper",
        "coups": 1,
        "fin": { "bois": [1, 1] },
        "retour": [3, 5],
        "aussi": { "geste": "cueillir", "variantes": [0, 1], "apres": 2, "fin": { "mures": [2, 4] }, "retour": [3, 5] }
      },
      "chataignier": {
        "geste": "couper",
        "coups": 3,
        "coup": { "bois": 1 },
        "fin": { "bois": [2, 3] },
        "retour": [5, 8],
        "aussi": { "geste": "cueillir", "variantes": [0, 1], "apres": 2, "fin": { "chataigne": [3, 5] }, "retour": [4, 7] }
      },
      "cocotier": { "geste": "couper", "coups": 3, "coup": { "bois": 1 }, "fin": { "bois": [2, 3] }, "retour": [6, 9] },
      "noix_coco": { "geste": "ramasser", "fin": { "noix_coco": [1, 1] }, "retour": [5, 9] },
      "champignons": {
        "geste": "ramasser",
        "fin": { "champignon": [1, 2] },
        "parVariante": [{ "amanite": [1, 2] }, { "cepe": [1, 2] }, { "mousseron": [1, 2] }, { "champignon": [1, 2] }],
        "retour": [3, 6]
      },
      "champignon_blanc": { "geste": "ramasser", "fin": { "mycene": [1, 2] }, "retour": [3, 6] },
      "champignon_jaune": { "geste": "ramasser", "fin": { "girolle": [1, 2] }, "retour": [3, 6] },
      "champignon_bleu": { "geste": "ramasser", "fin": { "entolome": [1, 2] }, "retour": [3, 6] },
      "touffe_mont": { "geste": "ramasser", "fin": { "herbes_montagne": [1, 1] }, "retour": [4, 6] },
      "fleur_rouge": { "geste": "ramasser", "fin": { "hibiscus": [1, 1] }, "retour": [4, 7] },
      "fleur_mauve": { "geste": "ramasser", "fin": { "hibiscus": [1, 1] }, "retour": [4, 7] },
      "fleurs": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "touffe_pre": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "touffe_foret": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "herbe_seche": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "chardon": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "nenuphar": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "rhododendron": { "geste": "couper", "coups": 1, "fin": { "bois": [1, 2] }, "retour": [3, 5] },
      "coquelicot": { "geste": "ramasser", "fin": { "fleur_coquelicot": [2, 3] }, "chance": { "graine_coquelicot": 25 }, "retour": [4, 7] },
      "pavot_californie": { "geste": "ramasser", "fin": { "fleur_pavot": [2, 3] }, "chance": { "graine_pavot": 25 }, "retour": [4, 7] },
      "tournesol_sauvage": { "geste": "ramasser", "fin": { "fleur_tournesol": [2, 3] }, "chance": { "graine_tournesol": 25 }, "retour": [4, 7] },
      "myosotis": { "geste": "ramasser", "fin": { "fleur_myosotis": [2, 3] }, "chance": { "graine_myosotis": 25 }, "retour": [4, 7] },
      "lavande": { "geste": "ramasser", "fin": { "fleur_lavande": [2, 3] }, "chance": { "graine_lavande": 25 }, "retour": [4, 7] },
      "lupin": { "geste": "ramasser", "fin": { "fleur_lupin": [2, 3] }, "chance": { "graine_lupin": 25 }, "retour": [4, 7] },
      "bois_flotte": { "geste": "ramasser", "fin": { "bois": [1, 2] }, "retour": [5, 8] },
      "fougere": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "bruyere": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "jonc": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "oyat": { "geste": "faucher", "fin": { "fibre": [1, 1] }, "retour": [3, 5] },
      "roseaux": { "geste": "faucher", "fin": { "fibre": [1, 2] }, "retour": [3, 5] },
      "massette": { "geste": "faucher", "fin": { "fibre": [1, 2] }, "retour": [3, 5] },
      "rocher": { "geste": "casser", "coups": 3, "coup": { "pierre": 1 }, "fin": { "pierre": [2, 2] }, "retour": [5, 8] },
      "rocher_moussu": { "geste": "casser", "coups": 4, "coup": { "pierre": 1 }, "fin": { "pierre": [2, 3] }, "retour": [6, 10] },
      "bloc": { "geste": "casser", "coups": 5, "coup": { "pierre": 1 }, "fin": { "pierre": [3, 4] }, "retour": [8, 12] },
      "eboulis": { "geste": "casser", "coups": 2, "coup": { "pierre": 1 }, "fin": { "pierre": [2, 3] }, "retour": [5, 8] },
      "rocher_neige": { "geste": "casser", "coups": 3, "coup": { "pierre": 1 }, "fin": { "pierre": [2, 2] }, "retour": [6, 10] },
      "gisement_fer": {
        "geste": "casser",
        "minerai": "fer",
        "coups": 6,
        "coup": { "pierre": 1 },
        "fin": { "minerai_fer": [3, 5] },
        "retour": [8, 12]
      },
      "gisement_cuivre": {
        "geste": "casser",
        "minerai": "cuivre",
        "coups": 6,
        "coup": { "pierre": 1 },
        "fin": { "minerai_cuivre": [3, 5] },
        "retour": [8, 12]
      },
      "gisement_or": { "geste": "casser", "minerai": "or", "coups": 8, "coup": { "pierre": 1 }, "fin": { "minerai_or": [2, 4] }, "retour": [10, 15] },
      "champignons_lumineux": { "geste": "ramasser", "fin": { "champignon_lumineux": [1, 2] }, "retour": [2, 4] },
      "cristaux_quartz": { "geste": "casser", "coups": 2, "fin": { "quartz": [1, 2] }, "retour": [6, 10] },
      "cristaux_amethyste": { "geste": "casser", "coups": 3, "fin": { "amethyste": [1, 2] }, "retour": [8, 12] },
      "gisement_platine": {
        "geste": "casser",
        "minerai": "platine",
        "coups": 8,
        "coup": { "pierre": 1 },
        "fin": { "minerai_platine": [2, 3] },
        "retour": [12, 18]
      },
      "galets": { "geste": "ramasser", "fin": { "pierre": [1, 1] }, "retour": [4, 6] },
      "pierres": { "geste": "ramasser", "fin": { "pierre": [1, 1] }, "retour": [4, 6] },
      "pierres_moussues": { "geste": "ramasser", "fin": { "pierre": [1, 1] }, "retour": [4, 6] },
      "coquillages": { "geste": "ramasser", "fin": { "coquille": [1, 1] }, "chance": { "bulot": 30 }, "retour": [2, 4] },
      "etoile_mer": { "geste": "ramasser", "fin": { "etoile_mer": [1, 1] }, "retour": [3, 5] },
      "algues": { "geste": "ramasser", "fin": { "algues": [1, 2] }, "retour": [2, 4] },
      "ail_ours_sauvage": { "geste": "ramasser", "fin": { "ail_ours": [2, 3] }, "retour": [4, 6] },
      "salicorne_sauvage": { "geste": "ramasser", "fin": { "salicorne": [2, 3] }, "retour": [4, 6] }
    }
  },
  "HABITANTS": {
    "TRISTE": 30,
    "HEUREUX": 70,
    "PRENOMS": {
      "f": [
        "Agathe",
        "Albane",
        "Alice",
        "Anaïs",
        "Anne",
        "Apolline",
        "Bérénice",
        "Blanche",
        "Camille",
        "Capucine",
        "Céleste",
        "Clémence",
        "Colette",
        "Douce",
        "Élise",
        "Émeline",
        "Faustine",
        "Flavie",
        "Gabrielle",
        "Garance",
        "Hélène",
        "Iris",
        "Jeanne",
        "Joséphine",
        "Léonie",
        "Lise",
        "Lucie",
        "Madeleine",
        "Margot",
        "Marthe",
        "Maud",
        "Mélanie",
        "Ninon",
        "Odile",
        "Pauline",
        "Rose",
        "Salomé",
        "Solène",
        "Suzanne",
        "Violette"
      ],
      "m": [
        "Achille",
        "Adrien",
        "Aimé",
        "Albin",
        "Ambroise",
        "Anatole",
        "Armand",
        "Arthur",
        "Augustin",
        "Baptiste",
        "Basile",
        "Benoît",
        "Célestin",
        "Clément",
        "Côme",
        "Damien",
        "Émile",
        "Étienne",
        "Eugène",
        "Félix",
        "Fernand",
        "Gaspard",
        "Gustave",
        "Henri",
        "Honoré",
        "Jules",
        "Léon",
        "Louis",
        "Lucien",
        "Marius",
        "Mathurin",
        "Noé",
        "Octave",
        "Paul",
        "Quentin",
        "Raphaël",
        "Simon",
        "Théo",
        "Victor",
        "Yves"
      ]
    },
    "APPARENCE": {
      "PILOSITE": 35,
      "ROUSSEUR": 15,
      "JOUES": 10,
      "JOUES_ENFANT": 60,
      "MOTIF": 40,
      "COUVRE_CHEF": 30,
      "LUNETTES": 12,
      "BOUCLES": 10,
      "PANSEMENT_ENFANT": 8,
      "CHEVEUX_RARES": ["roses", "bleus", "verts", "violets"],
      "RARES": 6,
      "ESSAIS": 6
    },
    "PERSOS": {
      "adulte": {
        "f": [1, 2, 4, 5, 6, 11, 13, 15, 16, 17, 19, 20, 21, 22, 24, 26, 27, 28, 30, 31, 32, 34, 35, 37, 38, 40, 41, 42, 46, 47, 49],
        "m": [3, 7, 8, 9, 10, 12, 14, 18, 23, 25, 29, 33, 36, 39, 43, 44, 45, 48, 50]
      },
      "enfant": {
        "f": [2, 6, 8, 11, 13, 15, 17, 19, 21, 22, 24, 26, 27, 30, 32, 34, 37, 38, 40, 41, 42, 44, 45, 46, 49, 50],
        "m": [1, 3, 4, 5, 7, 9, 10, 12, 14, 16, 18, 20, 23, 25, 28, 29, 31, 33, 35, 36, 39, 43, 47, 48]
      }
    },
    "PHRASES": {
      "salut": {
        "matin": ["Bonjour !", "Belle matinée, n'est-ce pas ?", "Le jour se lève à peine."],
        "jour": ["Belle journée !", "Salut à toi !", "Tiens, de la visite !"],
        "soir": ["Bonsoir !", "La journée s'achève.", "Le soleil se couche."],
        "nuit": ["Il est tard. Chez nous, tout le monde dort déjà.", "Il est bien tard."]
      }
    },
    "PROPOS": {
      "_": [
        "V-1 (docs/jeu.md) : les phrases des sujets que gardent les villageois de l'île (VILLAGE.PROPOS.GARDES ; un sujet que VILLAGE.PROPOS réécrit y prend ses phrases). Chaque sujet a sa condition (js/engine/propos.js) ; {mots} entre accolades : remplacés par la partie. MEMOIRE : les derniers sujets d'un villageois, qu'il ne redit pas."
      ],
      "MEMOIRE": 4,
      "ferme_cultures": [
        "On voit ton coin de {culture} depuis le chemin : il a fière allure !",
        "Paraît que tu fais pousser de la {culture}. Tu me garderas un conseil ?",
        "Ton potager, on en parle jusqu'ici. Surtout ta {culture} !",
        "De la {culture} à la ferme ? Ça me donne des idées pour mon jardin.",
        "Tu arroses ta {culture} le matin ou le soir ? Chez nous, on hésite toujours.",
        "J'ai goûté une {culture} comme la tienne, une fois. Quel souvenir !",
        "Avec toute cette {culture}, tu ne dois pas manquer de soupe.",
        "Le jour où tu as trop de {culture}, pense à nous !",
        "{n} parcelles cultivées ? Tu as la main verte.",
        "La {culture}, ça aime la patience. Et toi, tu en as, de la patience !"
      ],
      "ferme_vide": [
        "Ton potager se repose ? La terre aime bien ça, de temps en temps.",
        "Alors, qu'est-ce que tu vas planter ?",
        "Un potager vide, c'est un potager qui attend une idée.",
        "Si tu cherches quoi semer, la carotte ne déçoit jamais.",
        "Une houe, quelques graines, un peu d'eau : c'est tout ce qu'il faut pour commencer."
      ],
      "ferme_poules": [
        "Tes {n} poules, elles pondent bien ?",
        "On entend tes poules d'ici, le matin. Enfin… presque.",
        "Des poules à la ferme, c'est des œufs au petit-déjeuner !",
        "Une ferme avec des poules, c'est une ferme qui vit.",
        "Un peu de blé chaque jour, et tes poules te le rendront en œufs."
      ],
      "ferme_moutons": [
        "Tes moutons, tu les tonds toi-même ? Ce n'est pas facile !",
        "Une laine de ta ferme, ça ferait de beaux pulls pour les soirées fraîches.",
        "Combien de moutons, maintenant ? {n} ? Bravo !",
        "Les moutons aiment la paille bien sèche. Les tiens doivent être gâtés."
      ],
      "ferme_vaches": [
        "Du lait frais tous les matins, quelle chance tu as !",
        "Tes vaches ont l'air bien soignées, ça se voit à leur lait.",
        "Une vache, c'est une amie qui donne du lait. Prends-en soin !",
        "Les vaches qui broutent la lande, on dit que leur lait sent la bruyère."
      ],
      "ferme_ruches": [
        "Des ruches à la ferme ? Le miel doit être doux, avec toutes ces fleurs.",
        "Les abeilles aiment les fleurs. Plantes-en autour de tes ruches !",
        "Ton miel, il paraît qu'il a un goût de prairie.",
        "Le bourdonnement des abeilles, c'est la plus belle musique de l'été."
      ],
      "ferme_verger": [
        "Un verger, c'est un cadeau pour dans dix ans. Et pour tout de suite aussi !",
        "Tes arbres fruitiers ont bien pris ?",
        "Rien ne vaut un fruit cueilli sur son propre arbre.",
        "{n} arbres au verger ? Il en faudra, des paniers !"
      ],
      "ferme_maison": [
        "On dit que ta maison a bien changé depuis ton arrivée.",
        "Ta ferme commence à te ressembler, à ce qu'on raconte.",
        "Il paraît que tu as encore construit quelque chose. Tu ne t'arrêtes jamais !",
        "Une maison qui grandit, c'est une famille heureuse.",
        "Le jour où tu nous invites, on viendra voir ta maison !"
      ],
      "ferme_moulin": [
        "Un moulin à la ferme ! Ta farine doit être fine.",
        "Avec ton moulin, tu fais ton pain toi-même ? Chapeau.",
        "Le moulin qui tourne, ça s'entend de loin, les jours de vent."
      ],
      "cadeau_merci": [
        "Merci encore pour ton cadeau. On en parle encore à la maison !",
        "Ton cadeau de l'autre jour m'a fait tellement plaisir.",
        "Tu sais, je repense encore à ton cadeau. C'était gentil.",
        "Ton cadeau a trouvé sa place chez nous. Merci !"
      ],
      "gout_connu": [
        "Tu te souviens de ce que j'aime ? {objet}, toujours !",
        "{objet}… rien que d'y penser, j'ai faim !",
        "{objet} : si un jour tu en as en trop, tu sais à qui penser !",
        "Tu as bonne mémoire : {objet}, c'est mon péché mignon."
      ],
      "lune_pleine": [
        "La lune est pleine, cette nuit. On dit qu'elle porte bonheur aux semis.",
        "Pleine lune ce soir : on verra le chemin jusqu'au puits !",
        "Une nuit de pleine lune, c'est une nuit de veillée."
      ],
      "lune_nouvelle": [
        "Nouvelle lune… cette nuit, les étoiles seront à nous.",
        "Il fera bien noir ce soir, c'est la nouvelle lune. Ne te perds pas !"
      ],
      "lune_croissante": ["La lune grandit, chaque soir un peu plus.", "Bientôt la pleine lune ! On prépare déjà la veillée."],
      "lune_decroissante": ["La lune décroît. Bientôt les nuits sans lune.", "La lune s'en va doucement. Elle reviendra."],
      "meteo_pluie": [
        "Il va pleuvoir aujourd'hui, je le sens dans mes genoux.",
        "Une averse, aujourd'hui ! Mes plantes vont être contentes.",
        "Avec la pluie, pas besoin d'arroser. Profites-en !",
        "On dirait que le ciel va se vider sur nous, tout à l'heure."
      ],
      "meteo_brume": [
        "Quelle brume ce matin ! On n'y voyait pas à trois pas.",
        "La brume du matin, ça annonce une belle journée.",
        "Avec cette brume, j'ai cru voir un fantôme… c'était un mouton !"
      ],
      "mois": ["Déjà le mois de {mois} ! Le temps passe vite.", "{mois} commence… J'aime bien ce mois-là.", "On est en {mois}. Il faut fêter ça !"],
      "ami_proche": [
        "Toi, au moins, tu passes nous voir. Ça compte.",
        "Quand je te vois arriver, ma journée s'éclaire.",
        "Tu fais partie du village, maintenant. Tu le sais ?",
        "Il y a toujours une place pour toi à notre table.",
        "Je raconte tes histoires de ferme à tout le monde !",
        "Si tu as besoin de quoi que ce soit, tu sais où me trouver."
      ],
      "jours": [
        "Ça fait déjà {jours} jours que tu as repris la ferme. Le temps file !",
        "{jours} jours à la ferme… et tu as déjà changé tant de choses.",
        "Tu te souviens de ton premier jour ? C'était il y a {jours} jours !"
      ]
    }
  },
  "DECOUVERTE": {
    "CELLULE": 8,
    "MARGE_FERME": 12,
    "RAYON": 12,
    "RAYONS": { "prairie": 12, "lande": 15, "plage": 15, "foret": 7 },
    "NUIT": 0.5,
    "RAYON_MIN": 5,
    "ARRIVEE": 4
  },
  "AMITIE": {
    "ECHELLE": { "MAX": 100, "PALIERS": [0, 10, 25, 45, 70], "NOMS": ["inconnu", "poli", "cordial", "proche", "intime"] },
    "CADEAU": { "adore": 8, "aime": 4, "neutre": 1, "deteste": -4 },
    "PAROLE": 2,
    "VISITE": 1,
    "RETROUVAILLES": { "JOURS": 7, "BONUS": 3 },
    "OFFRABLES": ["légume", "fruit", "plat", "produit", "ingrédient", "conserve"],
    "GOUTS": { "adore": 2, "aime": 3, "deteste": 2 },
    "METIERS": {
      "bucheron": {
        "adore": ["gratin_patates", "omelette", "cafe_boisson"],
        "aime": ["pain", "patate", "chataigne", "biere_artisanale"],
        "deteste": ["algues", "anchois", "epinard"]
      },
      "pecheur": {
        "adore": ["poisson_grille", "quenelle_poisson", "pain_ail"],
        "aime": ["saumon", "pain", "oignon", "biere_artisanale"],
        "deteste": ["chocolat_chaud", "lait", "myrtille"]
      },
      "mineur": {
        "adore": ["raclette", "gratin_patates", "biere_artisanale"],
        "aime": ["pain", "fromage_frais", "viande_boeuf", "amethyste"],
        "deteste": ["salade_tomates", "fraise", "algues"]
      },
      "berger": {
        "adore": ["fromage_alpage", "pain_epices", "riz_au_lait"],
        "aime": ["lait_alpage", "pomme", "herbes_montagne", "miel"],
        "deteste": ["viande_mouton", "poivron", "anchois"]
      },
      "cueilleur": {
        "adore": ["tarte_myrtilles", "confiture_fraises", "creme_marrons"],
        "aime": ["miel", "mures", "champignon", "cepe", "girolle", "mousseron", "chataigne"],
        "deteste": ["burger", "frites", "sardine"]
      },
      "jardinier": {
        "adore": ["ratatouille", "quiche_epinards", "soupe_legumes"],
        "aime": ["tomate", "courgette", "oeuf", "compote"],
        "deteste": ["pizza", "goujon", "ail"]
      },
      "enfant": {
        "adore": ["chocolat_chaud", "tarte_fraises", "creme_vanille"],
        "aime": ["fraise", "pomme", "croissant", "miel"],
        "deteste": ["epinard", "oignon", "ail", "poisson"]
      }
    },
    "COMMUN": {
      "adore": ["tarte_pommes", "chocolat_chaud", "raclette", "omelette_champignons"],
      "aime": ["pomme", "poire", "cerise", "pain", "oeuf", "compote", "jus_fruits"],
      "deteste": ["algues", "corail", "conserve", "farine"]
    },
    "CONFIANCE": { "BASE": 40, "PART": 60 },
    "RETOUR": {
      "PALIER": 3,
      "CHANCE": { "3": 15, "4": 25 },
      "PRESENTS": {
        "bucheron": { "bois": [3, 6], "planche": [1, 3], "pomme_de_pin": [1, 2] },
        "pecheur": { "truite": [1, 2], "sardine": [2, 3], "saumon": [1, 1] },
        "mineur": { "pierre": [3, 6], "minerai_fer": [1, 2], "quartz": [1, 1] },
        "berger": { "laine": [1, 3], "lait": [1, 2], "fromage_alpage": [1, 1] },
        "cueilleur": { "baies": [2, 4], "champignon": [1, 3], "cepe": [1, 2], "girolle": [1, 2], "myrtille": [2, 3] },
        "jardinier": { "carotte": [2, 4], "tomate": [2, 3], "oeuf": [1, 3] },
        "enfant": { "baies": [1, 3], "pomme": [1, 2], "fraise": [1, 2] }
      }
    },
    "REMISE": [0, 0, 5, 10, 20],
    "DELAI": [0, 0, 0, 1, 1],
    "HUMEUR": { "CONNU": 10, "JOIE": 3 },
    "INVITATION": {
      "MOMENTS": { "midi": { "nom": "le déjeuner", "heure": 12, "icone": "☀️" }, "soir": { "nom": "le dîner", "heure": 19, "icone": "🌙" } },
      "DELAI": [1, 28],
      "INVITES_MAX": 4,
      "ACCEPTE": [50, 70, 85, 95, 100],
      "VIENNENT": 1,
      "ATTENTE": 3,
      "REPAS": { "BASE": 4, "PLATS_MAX": 3, "GOUT": { "adore": 4, "aime": 2, "neutre": 0, "deteste": -2 }, "TERRASSE": 2, "BONHEUR": 6 },
      "SOUVENIR": { "RECENT": 7, "ANCIEN": 30, "MAX": 3 },
      "PAROLES": {
        "ARRIVE": ["Bonjour ! Merci pour l'invitation.", "Me voilà ! Ça sent bon, ici.", "Quelle bonne idée, ce repas !"],
        "TABLE": [
          "Tu as une belle ferme.",
          "Le temps est doux, aujourd'hui.",
          "Chez nous, on parle de ta famille.",
          "Ça fait du bien de s'asseoir un peu.",
          "Tu as vu passer le bac, ce matin ?"
        ],
        "MERCI": ["Merci pour ce repas, c'était délicieux !", "Quel bon moment. À bientôt !", "Merci ! Je reviendrai avec plaisir."],
        "SEUL": ["Personne à table… Je reviendrai une autre fois.", "Tu étais occupé, on dirait. Ce n'est rien !"],
        "SOUVENIR_TERRASSE": "Le repas sur ta terrasse, quel bon moment ! Et ton « {plat} », je m'en souviens encore.",
        "SOUVENIR_MAISON": "Le repas chez toi, quel bon moment ! Et ton « {plat} », je m'en souviens encore.",
        "SOUVENIR_SIMPLE": "Ce repas chez toi, l'autre jour… quel bon moment !",
        "SOUVENIR_ANCIEN": "Je repense parfois à ce repas chez toi. On recommence quand tu veux !"
      }
    }
  },
  "DEMANDES": {
    "_": [
      "V-2 (docs/jeu.md, js/engine/demandes.js) : les petites demandes des habitants. Chaque nuit, un habitant d'un hameau déjà visité peut en faire une (CHANCE), s'il y en a moins de MAX ouvertes ; elle attend DUREE jours, puis s'oublie sans rien coûter. BESOINS : par métier, [objet, au moins, au plus, motif]. La rendre : AMITIE points, et un présent de son métier (RETOUR.PRESENTS)."
    ],
    "MAX": 3,
    "DUREE": 7,
    "CHANCE": 0.6,
    "DEPUIS": 3,
    "AMITIE": 6,
    "BESOINS": {
      "bucheron": [
        ["pierre", 3, 6, "pour caler le bûcher"],
        ["fibre", 3, 5, "pour tresser une corde"],
        ["pain", 1, 2, "pour la pause de midi"],
        ["carotte", 3, 5, "pour la soupe du soir"]
      ],
      "pecheur": [
        ["fibre", 4, 6, "pour réparer mes filets"],
        ["bois", 3, 5, "pour retaper ma barque"],
        ["pain", 1, 2, "pour la pêche de l'aube"],
        ["oignon", 2, 3, "pour accompagner la friture"]
      ],
      "mineur": [
        ["bois", 4, 6, "pour étayer le tas de minerai"],
        ["pain", 1, 2, "pour la journée au gisement"],
        ["patate", 3, 5, "pour le gratin du soir"],
        ["fibre", 2, 4, "pour les mèches des lampes"]
      ],
      "berger": [
        ["ble", 4, 8, "pour la réserve des bêtes"],
        ["paille", 3, 6, "pour la litière"],
        ["carotte", 3, 5, "pour gâter mes bêtes"],
        ["bois", 2, 4, "pour réparer l'enclos"]
      ],
      "cueilleur": [
        ["fibre", 3, 5, "pour tresser des paniers"],
        ["pain", 1, 2, "pour la cueillette"],
        ["oeuf", 2, 4, "pour une omelette aux champignons"],
        ["bois", 2, 4, "pour le séchoir"]
      ],
      "jardinier": [
        ["oeuf", 2, 4, "pour la tarte du dimanche"],
        ["fibre", 2, 4, "pour attacher les tomates"],
        ["pierre", 2, 4, "pour une bordure de potager"],
        ["ble", 3, 5, "pour faire mon pain"]
      ]
    },
    "PHRASES": {
      "demande": [
        "J'aurais besoin de {n} × {objet}, {motif}. Tu pourrais m'en apporter ?",
        "Dis, tu n'aurais pas {n} × {objet} ? C'est {motif}.",
        "Si tu repasses avec {n} × {objet}, ça m'aiderait beaucoup : c'est {motif}."
      ],
      "merci": [
        "Merci mille fois ! Tiens, pour toi : {cadeau}.",
        "Tu es formidable ! Prends ça : {cadeau}.",
        "Je savais que je pouvais compter sur toi. Voilà {cadeau}, de bon cœur."
      ],
      "annonce": "📜 {prenom}, de {hameau}, a une demande pour toi : {n} × {objet}."
    }
  },
  "VOISINS": {
    "_": [
      "V-3 (docs/jeu.md, js/engine/voisins.js) : entre voisins. Chaque adulte d'un hameau a un ami dans son hameau et un cousin dans un autre (tirés une fois, gardés). La nuit, un foyer qui a eu faim reçoit jusqu'à AIDE aliments du garde-manger d'un ami ou d'un cousin ; parfois (VISITE), un cousin rend visite à l'autre. EVENEMENTS : ce qu'on garde de ces nuits (pour les paroles, la fiche du hameau) ; RECENT : les jours où l'on en parle encore."
    ],
    "AIDE": 3,
    "VISITE": 0.35,
    "EVENEMENTS": 40,
    "RECENT": 3,
    "TEXTES": { "entraide": "{de} ({deHameau}) a apporté à manger à {a}, qui en manquait", "visite": "{qui}, {deHameau}, est venu{e} voir {chez}" }
  },
  "STYLES": {
    "LISTE": {
      "champetre": {
        "nom": "champêtre",
        "icone": "🌾",
        "adj": "champêtre",
        "blocs": [
          "mur_pierre",
          "mur_brique_ocre",
          "pierre_angle",
          "fenetre_volets",
          "porte",
          "porte_grange",
          "porte_ecurie",
          "sol_tomettes",
          "sol_dalles",
          "chemin",
          "meuble_table",
          "meuble_chaise",
          "meuble_buffet",
          "meuble_commode",
          "meuble_armoire_chene",
          "meuble_cuisine_porte",
          "meuble_cuisine_tiroirs",
          "meuble_tapis_1",
          "meuble_coffre_jouets",
          "table_jardin",
          "chaise_jardin",
          "banc_pierre",
          "jardiniere_pierre"
        ]
      },
      "forestier": {
        "nom": "forestier",
        "icone": "🌳",
        "adj": "forestier",
        "blocs": [
          "mur_bois",
          "porte_chene",
          "plancher",
          "sol_chevrons",
          "meuble_bibliotheque",
          "meuble_bibliotheque_vitree",
          "meuble_chevet",
          "meuble_armoire_glace",
          "meuble_plante_fougere",
          "meuble_plante_bonsai",
          "meuble_plante_sansevieria",
          "meuble_lampadaire",
          "banc_jardin",
          "candelabre",
          "banc_rondins",
          "table_rondins",
          "bassin"
        ]
      },
      "cotier": {
        "nom": "côtier",
        "icone": "🐚",
        "adj": "côtier",
        "blocs": [
          "mur_brique_bleue",
          "mur_pierre_taille",
          "fenetre_ronde",
          "porte_bleue",
          "porte_blanche",
          "porte_vitree",
          "sol_carrelage",
          "sol_mosaique",
          "sol_paves",
          "meuble_armoire_peinte",
          "meuble_tapis_3",
          "meuble_cuisine_sauge",
          "meuble_plante_palmier",
          "meuble_plante_aloe",
          "meuble_plante_cactus",
          "meuble_tableau_3",
          "chaise_peinte",
          "jarre_coquillages"
        ]
      },
      "fleuri": {
        "nom": "fleuri",
        "icone": "🌷",
        "adj": "fleuri",
        "blocs": [
          "bac_carre",
          "bac_rond",
          "fenetre_vitrail",
          "fenetre_cintree",
          "mur_brique_rouge",
          "mur_brique_orange",
          "sol_marbre",
          "meuble_tapis_2",
          "meuble_canape",
          "meuble_table_basse",
          "meuble_plante_orchidee",
          "meuble_plante_citronnier",
          "meuble_plante_ficus",
          "meuble_plante_monstera",
          "meuble_tableau_1",
          "meuble_tableau_2",
          "lanterne_papier",
          "pergola",
          "bac_long"
        ]
      }
    },
    "RAYON": 5,
    "ADMIRE": 3,
    "BONUS_REPAS": 3,
    "REVELE": 2,
    "MAISON": { "PIECES": 2, "VARIETE": 3, "COMPLET": 6, "BONUS": 5 },
    "BIOMES": {
      "prairie": ["fleuri", "champetre"],
      "lande": ["champetre", "fleuri"],
      "montagne": ["champetre", "forestier"],
      "foret": ["forestier"],
      "marais": ["forestier", "fleuri"],
      "cote": ["cotier"]
    },
    "ADMIRE_PAROLES": [
      "Oh, quel joli coin {adj} ! J'adore.",
      "Ce coin {adj}, c'est tout à fait mon goût !",
      "Comme c'est {adj}, ici : on s'y sent bien."
    ]
  },
  "PLANS": {
    "AMI": 3,
    "ATTENTE": 7,
    "COLLECTIONS": {
      "foret": { "nom": "la forêt", "icone": "🌳", "biomes": ["foret"], "hameaux": ["foret"], "plans": ["banc_rondins", "table_rondins"] },
      "cote": { "nom": "la côte", "icone": "🐚", "biomes": ["plage"], "hameaux": ["cote"], "plans": ["chaise_peinte", "jarre_coquillages"] },
      "marais": { "nom": "les lacs", "icone": "🪷", "biomes": ["lac"], "hameaux": ["marais"], "plans": ["lanterne_papier", "bassin"] },
      "montagne": { "nom": "la lande", "icone": "🪨", "biomes": ["lande"], "hameaux": ["montagne"], "plans": ["banc_pierre", "jardiniere_pierre"] },
      "prairie": { "nom": "la prairie", "icone": "🌻", "biomes": ["prairie"], "hameaux": ["prairie", "lande"], "plans": ["pergola"] }
    },
    "TROUVE": [
      "En chemin, tu ramasses un vieux carnet abîmé : le plan {de} ({pays}).",
      "Sous une pierre, une feuille pliée : le plan {de} ({pays}).",
      "Accroché à une branche, un dessin oublié : le plan {de} ({pays})."
    ]
  },
  "NATURALISTE": {
    "COLLECTIONS": {
      "fossiles": {
        "nom": "Cristaux et gisements",
        "icone": "🪨",
        "pages": ["quartz", "amethyste", "gisements"],
        "recompense": "meuble_bibliotheque_vitree",
        "texte": "une bibliothèque vitrée, pour les exposer"
      },
      "plage": {
        "nom": "Trésors de la plage",
        "icone": "🐚",
        "pages": ["coquille", "bulot", "laisse_de_mer"],
        "recompense": "meuble_tapis_3",
        "texte": "un tapis bleu comme la mer"
      },
      "sous_bois": {
        "nom": "Cueillette des sous-bois",
        "icone": "🍄",
        "pages": ["champignon", "mures", "chataigne", "herbes_montagne"],
        "recompense": "meuble_plante_fougere",
        "texte": "une fougère en pot"
      },
      "poissons": {
        "nom": "Poissons d'ici",
        "icone": "🎣",
        "pages": ["truite", "brochet", "omble", "goujon", "dorade", "sardine", "anchois"],
        "recompense": "meuble_tableau_3",
        "texte": "un tableau de la mer"
      },
      "paysages": {
        "nom": "Les paysages de l'île",
        "icone": "🧭",
        "pages": ["b_mer", "b_plage", "b_prairie", "b_foret", "b_lande", "b_lac"],
        "recompense": "meuble_plante_bonsai",
        "texte": "un bonsaï, le monde en miniature"
      }
    }
  },
  "METEO": {
    "DEPUIS": 3,
    "CHANCES": { "pluie": 0.2, "brume": 0.15 },
    "PAR_MOIS": { "Pluvia": 0.45, "Zephyria": 0.3, "Florea": 0.28, "Silentia": 0.25, "Messidia": 0.1, "Aurea": 0.08 },
    "PLUIE_HEURES": [8, 18],
    "PLUIE_DUREE": [2, 5],
    "BRUME_FIN": 10,
    "ARC": { "CHANCE": 0.4, "DUREE": 1.5, "FONDU": 0.3, "FIN_AVANT": 18 },
    "NOMS": { "clair": "☀️ Beau temps", "pluie": "🌧️ Averse", "brume": "🌫️ Brume du matin" }
  },
  "VILLAGE": {
    "CADENCE": { "FAIM": -1, "PLAT": 1, "RESTAURANT": 1 },
    "ARRIVEE": {
      "BOURSE": 20,
      "JOURNAL": 7,
      "TOC": "Toc, toc !",
      "PHRASES": [
        "Je suis {prenom}, on m'a dit qu'une maison m'attendait : c'est celle-ci ?",
        "Moi, c'est {prenom}. Merci pour la maison, je m'installe !",
        "{prenom}, pour te servir : me voilà chez moi."
      ]
    },
    "HORAIRE": {
      "LEVER": 6.5,
      "SORTIE": 7.5,
      "MIDI": 12,
      "REPRISE": 13.25,
      "SOUPER": 18.5,
      "VEILLEE": 19.5,
      "COUCHER": 21.25,
      "DECALE": 0.5,
      "CRENEAU": 0.5,
      "FLANER": [0.2, 0.4],
      "PLACE": 3,
      "PROMENADE": 8,
      "VITESSE": 1,
      "CHEMIN": 1.5
    },
    "PHRASES": {
      "ACTIVITE": {
        "lever": ["Je me lève à peine.", "Encore un peu de café et je sors.", "Le jour se lève sur l'île."],
        "dehors": ["Je fais le tour de la ferme.", "Je me dégourdis les jambes.", "Il fait bon marcher par ici."],
        "repas": ["C'est l'heure de manger.", "À table !", "Ça sent bon, ce midi."],
        "flaner": ["Je prends le temps de souffler.", "On est bien, sur ce banc.", "Je regarde pousser tes cultures."],
        "rentrer": ["Je rentre à la maison.", "La journée s'achève, je rentre.", "Une veillée au chaud, et au lit."],
        "dormir": ["(ça dort à poings fermés)", "(un ronflement tranquille)"],
        "bebe": ["(un bébé dort, le pouce dans la bouche)", "(chut… un tout petit souffle)", "(un sourire, dans son sommeil)"],
        "repos": ["Je me repose aujourd'hui.", "Une journée tranquille à la maison.", "Je reprends des forces."],
        "abri": ["Quelle averse ! Je reste à l'abri.", "J'attends que la pluie passe.", "Il pleut des cordes."],
        "recoit": ["J'attends une visite.", "Un ami doit passer me voir.", "Je guette la porte : on vient me voir !"],
        "travail": ["Je suis au travail.", "Le travail, ça ne se fait pas tout seul !"],
        "attend": ["J'attends de pouvoir me mettre au travail : {raison}", "Je ne peux pas encore travailler : {raison}"]
      },
      "HUMEUR": {
        "heureux": ["On vit bien, sur l'île.", "La vie est douce, ici.", "Je suis bien, dans ma maison."],
        "content": ["Ça va, ça va.", "Tout va bien, merci !", "Encore une belle journée."],
        "triste": ["J'ai eu une petite semaine. Ça ira mieux demain !", "Un peu de soleil me ferait du bien."],
        "faim": ["La boîte à nourriture est un peu légère, ces jours-ci.", "Je mangerais bien une bonne soupe."]
      }
    },
    "SOCIAL": {
      "SUJETS": {
        "connaissance": "👋",
        "ami": "😊",
        "proche": "🤝",
        "couple": "💕",
        "intime": "🥰",
        "retrouvailles": "😄",
        "present": "🎁",
        "matin": "🌅",
        "jour": "☀️",
        "soir": "🌙",
        "pluie": "🌧️",
        "clair": "☀️",
        "triste": "😔",
        "visite": "🏠",
        "groupe": "💬",
        "repas": "🍲",
        "soiree": "🌙",
        "apporte": "🧺",
        "banc": "🪑",
        "promenade": "🌿",
        "travail": "🔨",
        "fete": "🎉",
        "chantier": "🏗️",
        "trait": "💬",
        "achat": "🛒",
        "toc": "🚪"
      },
      "BESOIN": { "impaye": "💰", "poste": "🏗️", "faim": "🍞", "coffre": "📦" },
      "CONNAISSANCE": { "PAR_JOUR": 2, "VOISIN": 2, "VOISINE": 14, "TABLE": 1, "AFFINITE": 30, "COLLEGUE": 2 },
      "BUTS": {
        "POIDS": { "visite": 2, "rdv": 1.5, "promenade": 2, "banc": 1.5, "eau": 1.5, "voir": 2.5, "port": 1 },
        "RECOIT": 0.1,
        "DUREE": 2,
        "PORT_MAX": 40,
        "OUVRAGES": [
          "ruche",
          "bassin",
          "fontaine_",
          "ornement_",
          "massif_",
          "bloc_silo",
          "compost",
          "tonnelet",
          "tas_citrouilles",
          "citrouille_halloween",
          "bonhomme_neige",
          "bac_",
          "pommier",
          "poirier",
          "cerisier",
          "abricotier",
          "pecher",
          "mangeoire_grain",
          "distributeur",
          "lavoir",
          "kiosque",
          "fontaine_village",
          "four_commun"
        ],
        "EMOJI": {
          "eau": "💧",
          "jardin": "🌱",
          "betes": "🐑",
          "ouvrage": "👀",
          "port": "⚓",
          "promenade": "🌿",
          "banc": "☺️",
          "soir": "🌙",
          "apporte": "🍲",
          "jeu": "🪁",
          "fete": "🎉",
          "chantier": "🔨"
        }
      },
      "CROISE": {
        "RAYON": 24,
        "ATTENTE": 40,
        "DUREE": [1.6, 2.5],
        "SIGNE": 0.5,
        "ENSEMBLE": 0.35,
        "BOUT": 12,
        "REGARD": 48,
        "JOUEUR": 28,
        "JOUEUR_AMI": 56,
        "JOUEUR_ATTENTE": 60,
        "TOUR": 3.2
      },
      "EMOJI": {
        "connaissance": ["👋", "😊"],
        "ami": ["😄", "❤️", "😊", "👋"],
        "proche": ["😄", "❤️", "🥰"],
        "couple": ["💕", "🥰", "❤️"],
        "intime": ["❤️", "🥰", "😄"],
        "retrouvailles": ["😄", "🥰"],
        "present": ["🎁"],
        "triste": ["🙂"]
      },
      "REPLIQUES": {
        "connaissance": [
          ["Bonjour, {prenom} !", "Bonjour ! Ça va bien ?"],
          ["Salut {prenom} !", "Salut ! Bonne journée !"],
          ["Tiens, {prenom} !", "Tiens, bonjour !"],
          ["Ça va, {prenom} ?", "Très bien, et toi ?"],
          ["On se croise souvent !", "C'est que l'île n'est pas si grande !"],
          ["Bien installé{e}, {prenom} ?", "Oui, je commence à m'y faire."],
          ["Bonne journée, {prenom} !", "Merci, à toi aussi !"],
          ["Tu vas loin comme ça ?", "Juste un petit tour !"],
          ["Bonjour, voisin{e} !", "Bonjour ! Tout va bien chez toi ?"],
          ["Il fait bon vivre ici, non ?", "Ah ça, on ne regrette pas le bac !"],
          ["Toujours en vadrouille, {prenom} ?", "Il faut bien se dégourdir les jambes !"],
          ["Bien dormi, {prenom} ?", "Comme un loir !"]
        ],
        "ami": [
          ["{prenom} ! Justement je pensais à toi !", "Ha ! Me voilà !"],
          ["Coucou {prenom} !", "Coucou ! Quelle bonne surprise !"],
          ["Tu passes ce soir ?", "Avec plaisir, j'apporte des gâteaux !"],
          ["Ça me fait plaisir de te voir !", "Moi aussi, {prenom} !"],
          ["Alors, ces nouvelles ?", "Tout va bien ! Et toi ?"],
          ["Tu as une mine superbe !", "C'est l'air de l'île !"],
          ["Je te garde une place à table ?", "Oh oui, à côté de toi !"],
          ["On fait un bout de chemin ?", "Allez, je t'accompagne !"],
          ["Tu m'as manqué, toi !", "On s'est vus hier, voyons !"],
          ["Mon ami{e} {prenom} !", "Toujours là, toujours fidèle !"],
          ["Tu sais quoi ? J'ai bien dormi !", "Ha ! Une grande nouvelle !"],
          ["Tu viens voir mes fleurs, un de ces jours ?", "Avec joie !"],
          ["Quel plaisir, {prenom} !", "Le plaisir est pour moi !"],
          ["Je t'ai cherché{e} partout !", "J'étais au puits, voyons !"]
        ],
        "matin": [
          ["Déjà debout, {prenom} ?", "Le soleil se lève tôt, moi aussi !"],
          ["Bien le bonjour !", "Bonjour ! Belle matinée, hein ?"],
          ["Un petit café ce matin ?", "Déjà bu, mais j'en reprendrais bien !"],
          ["Tu as vu la rosée ?", "Tout brille, ce matin !"],
          ["On commence la journée ensemble ?", "Bonne idée !"]
        ],
        "jour": [
          ["Bon appétit pour tout à l'heure !", "Merci ! Ça sent bon de partout."],
          ["Quelle journée, hein ?", "Une belle journée d'île !"],
          ["Tu as vu les cultures ?", "Elles poussent à vue d'œil !"],
          ["Il fait bon, cet après-midi.", "On resterait dehors jusqu'au soir !"],
          ["Tu as fait quoi, ce matin ?", "Pas grand-chose, et c'était parfait !"]
        ],
        "proche": [
          ["Te voilà, toi ! Ma journée est complète.", "La mienne aussi, maintenant !"],
          ["Je savais que je te trouverais ici.", "Tu me connais trop bien !"],
          ["Tu viens t'asseoir avec moi ?", "Toujours, tu le sais bien."],
          ["Qu'est-ce que je ferais sans toi, {prenom} ?", "Tu t'ennuierais, voilà tout !"],
          ["On est bien, tous les deux.", "Comme toujours."],
          ["Tu as bien dormi, mon ami{e} ?", "Oui ! J'ai rêvé de l'île."]
        ],
        "couple": [
          ["Te voilà, mon cœur !", "Je te cherchais, justement !"],
          ["Donne-moi la main, {prenom}.", "Elle ne te quitte jamais."],
          ["On regarde la lune, ce soir ?", "Avec toi, tous les soirs."],
          ["Tu m'as manqué, ce matin.", "Et toi donc !"],
          ["Je t'ai cueilli une fleur.", "Oh ! Je la garde sur moi."],
          ["Tu es mon plus beau voyage, {prenom}.", "Et dire que j'ai failli ne pas venir ici !"],
          ["On rentre ensemble ?", "Toujours ensemble."]
        ],
        "soir": [
          ["Bonne soirée, {prenom} !", "Bonne soirée ! Dors bien !"],
          ["Déjà le soir...", "Les journées filent, ici."],
          ["On rentre ?", "Oui, la soupe m'attend !"],
          ["À demain, {prenom} !", "À demain !"],
          ["Quel beau coucher de soleil !", "On ne s'en lasse pas."]
        ],
        "pluie": [
          ["Quelle averse !", "Bon pour les cultures, au moins !"],
          ["Tu es trempé{e} !", "Toi aussi, regarde-toi !"],
          ["Ça va se lever, tu crois ?", "Un peu de patience !"],
          ["Il pleut des cordes, aujourd'hui.", "Une soupe bien chaude, ce soir !"]
        ],
        "clair": [
          ["Quel beau soleil !", "Une vraie journée d'été !"],
          ["Pas un nuage !", "Le temps idéal pour se promener !"],
          ["Il fait doux, hein ?", "On est bien, sur l'île."],
          ["Tu sens ce petit vent ?", "Ça sent la mer !"]
        ],
        "triste": [
          ["Ça n'a pas l'air d'aller ?", "Une petite fatigue. Ça passera !"],
          ["Tu veux un peu de compagnie ?", "Oh oui, merci, {prenom}."],
          ["Courage, {prenom} !", "Merci, ça fait du bien !"],
          ["Tu as bien mangé ?", "Pas assez... Ça ira mieux demain."]
        ],
        "visite": [
          ["Coucou, c'est moi !", "Oh, entre donc ! Enfin, sortons !"],
          ["Je passais te dire bonjour !", "Quelle bonne idée !"],
          ["Tu as un moment ?", "Pour toi, toujours !"],
          ["Je ne te dérange pas ?", "Jamais, voyons !"],
          ["Il fallait que je te raconte !", "Raconte, raconte !"],
          ["J'ai vu de la lumière !", "Viens, on prend l'air !"],
          ["On fait un brin de causette ?", "Avec plaisir !"],
          ["Je venais prendre de tes nouvelles.", "C'est gentil ! Tout va bien."]
        ],
        "groupe": [
          ["Vous avez vu le bac, ce matin ?", "Oui ! Il y avait du monde !"],
          ["Et si on faisait une fête ?", "Bonne idée ! On en parle à la famille ?"],
          ["L'eau du puits est fraîche !", "La meilleure de l'île !"],
          ["Qui a planté ces fleurs ?", "La famille, je crois. C'est beau !"],
          ["On est bien, tous ensemble.", "Ça, c'est vrai."],
          ["Vous savez la nouvelle ?", "Non ! Raconte !"],
          ["J'ai entendu un drôle d'oiseau.", "Moi aussi ! Il chantait faux !"],
          ["On devrait se voir plus souvent.", "On se voit tous les jours, voyons !"],
          ["Il paraît qu'un nouveau va arriver.", "Il faudra bien l'accueillir !"],
          ["Ça pousse bien, cette année.", "La famille s'y connaît !"],
          ["Qu'est-ce qu'on mange ce soir ?", "Une bonne soupe, j'espère !"],
          ["Vous avez bien dormi ?", "Comme des marmottes !"]
        ],
        "repas": [
          ["Tu me passes le pain ?", "Tiens, il est encore tiède !"],
          ["C'est bon, hein ?", "Un régal, comme toujours !"],
          ["Encore un peu de soupe ?", "Juste une louche, merci !"],
          ["À la vôtre !", "À la nôtre, et à l'île !"],
          ["Qui a cuisiné, ce soir ?", "La famille ! On a de la chance."],
          ["On mange bien, ici.", "Mieux que sur le bac, ça !"],
          ["Il reste de la tarte ?", "Je t'en ai gardé une part !"],
          ["Bon appétit, tout le monde !", "Bon appétit !"]
        ],
        "soiree": [
          ["Bonsoir ! Je ne te dérange pas ?", "Jamais ! Viens, on prend le frais."],
          ["J'ai vu ta lumière, alors je passe.", "Tu as bien fait, j'allais m'ennuyer !"],
          ["Une petite visite avant de dormir ?", "Avec plaisir, il fait si doux."],
          ["Regarde les étoiles, {prenom} !", "On en voit tellement, d'ici."],
          ["Tu me racontes ta journée ?", "Oh, il y a tant à dire !"],
          ["Je t'ai gardé une part de tarte.", "Tu es un amour !"],
          ["Bonne nuit, à demain !", "Dors bien, à demain !"]
        ],
        "apporte": [
          ["Je t'apporte de la soupe, toute chaude !", "Oh, merci… Ça me touche beaucoup."],
          ["Tiens, c'est pour toi. Repose-toi bien.", "Tu es trop gentil{e}, {prenom}."],
          ["Il faut manger pour reprendre des forces !", "Merci, ça va déjà mieux."],
          ["J'ai fait un peu trop de ragoût…", "Comme par hasard ! Merci, mon ami{e}."],
          ["Ne bouge pas, je m'occupe de tout.", "Qu'est-ce que je ferais sans toi ?"]
        ],
        "banc": [
          ["On est bien, sur ce banc.", "On y resterait des heures."],
          ["Tu te souviens de ton premier jour ?", "Comme si c'était hier !"],
          ["Regarde, le jardin a encore poussé.", "La famille travaille bien."],
          ["Assieds-toi, je te garde la place.", "Merci, mes jambes te remercient !"],
          ["Il fait bon, à l'ombre.", "Le meilleur banc de l'île."]
        ],
        "promenade": [
          ["On va jusqu'au bout du chemin ?", "Allons-y, à petits pas !"],
          ["Il fait bon marcher avec toi.", "On refait ça demain ?"],
          ["Regarde comme c'est beau, par là.", "On a de la chance de vivre ici."],
          ["Tu marches trop vite !", "Pardon, j'avais hâte de voir !"],
          ["Tu te souviens de ton arrivée ?", "Comme si c'était hier !"]
        ],
        "travail": [
          ["On s'y remet, {prenom} ?", "Allez, courage, on y est presque !"],
          ["Tu me passes un coup de main ?", "Bien sûr, à deux ça va plus vite !"],
          ["Ça avance bien, non ?", "On fait du bon travail, tous les deux."],
          ["Tu as vu tout ce qu'on a fait ce matin ?", "Le joueur va être content !"],
          ["Je commence à avoir faim.", "Tiens bon, c'est bientôt midi !"],
          ["Tu as l'œil, {prenom} !", "Je regarde comment tu fais, tiens !"],
          ["Une petite pause ?", "Juste le temps de souffler, alors."],
          ["Attention où tu mets les pieds !", "Merci, j'ai failli tomber !"],
          ["On forme une bonne équipe.", "La meilleure de l'île !"],
          ["Encore un peu et on a fini.", "Après, une bonne soupe !"]
        ],
        "fete": [
          ["Quelle belle fête !", "On devrait en faire plus souvent !"],
          ["Tu as goûté à tout ?", "Deux fois, même ! Chut !"],
          ["À la santé du village !", "Et à tous ceux qui y vivent !"],
          ["Regarde, tout le monde est là.", "On est une vraie famille, ici."],
          ["Tu danses, {prenom} ?", "Si tu me promets de ne pas rire !"],
          ["Les lampions sont magnifiques.", "On se croirait dans un conte."],
          ["Tu te souviens de la première fête ?", "On n'était que trois, à l'époque !"],
          ["Encore un peu de tarte ?", "Juste une petite part, alors."],
          ["Merci d'être venu, {prenom}.", "Je n'aurais manqué ça pour rien au monde !"],
          ["On chante quelque chose ?", "Toi d'abord, je te suis !"],
          ["Il fait bon, ce soir.", "Une soirée comme on les aime."],
          ["Quelle chance, cette île.", "Et ces voisins, surtout !"]
        ],
        "chantier": [
          ["Tu tiens la planche, {prenom} ?", "Vas-y, je la tiens bien droite !"],
          ["Ça prend forme, regarde !", "Le village va être fier !"],
          ["Encore une pierre et on fait une pause.", "Je t'attends à l'ombre, alors !"],
          ["On le bâtit pour tout le monde.", "C'est ça qui donne du cœur à l'ouvrage."],
          ["Tu crois qu'on aura fini pour la fête ?", "Si on s'y met tous, sûrement !"],
          ["Passe-moi le marteau, tu veux ?", "Tiens, et attention aux doigts !"]
        ]
      },
      "JOUEUR": {
        "connaissance": ["Bonjour, {joueur} !", "Salut, {joueur} !", "Belle journée, {joueur} !", "Oh, bonjour !", "Ça va, {joueur} ?"],
        "ami": [
          "{joueur} ! Ça fait plaisir !",
          "Coucou, {joueur} !",
          "Merci pour tout, {joueur} !",
          "Te voilà, {joueur} !",
          "Toujours au travail, {joueur} ?"
        ],
        "proche": [
          "{joueur} ! Je pensais justement à toi !",
          "Ah, {joueur} ! Ma journée est plus belle.",
          "Viens, {joueur}, que je te dise bonjour !",
          "{joueur} ! Tu as une minute pour moi ?",
          "Quel plaisir de te croiser, {joueur} !"
        ],
        "intime": [
          "{joueur} ! Toi, tu me fais toujours sourire.",
          "Mon ami {joueur} ! Viens là !",
          "{joueur} ! L'île ne serait pas pareille sans toi.",
          "Ah, te voilà enfin, {joueur} ! Je t'attendais.",
          "{joueur} ! Tu sais que tu comptes, ici ?"
        ],
        "retrouvailles": [
          "{joueur} ! Te revoilà ! Ça faisait longtemps !",
          "Oh, {joueur} ! Tu m'as manqué, tu sais.",
          "{joueur} ! Quelle joie de te revoir !"
        ],
        "present": [
          "{joueur} ! Attends, j'ai un petit quelque chose pour toi !",
          "Tiens, {joueur}, je t'ai gardé ça !",
          "{joueur} ! C'est pour toi, de bon cœur."
        ]
      },
      "ACTIVITE": {
        "visite": ["Je rends visite à un ami.", "On cause un peu, devant la porte.", "Je passais dire bonjour."],
        "commun": ["Je fais mes courses au coffre commun.", "Je regarde ce qu'il y a au coffre commun.", "Le coffre commun est bien garni !"],
        "commerce": ["Je fais un tour au comptoir.", "Je viens voir ce que l'artisan a fait aujourd'hui.", "Une petite emplette au commerce."],
        "rdv": ["On se retrouve entre amis.", "On bavarde un peu, ici.", "On refait le monde, sur la place."],
        "promenade": ["On se promène à deux.", "Un petit tour avec un ami.", "On marche un peu ensemble."],
        "eau": ["Je viens puiser de l'eau.", "L'eau du puits est bien fraîche."],
        "jardin": ["Je regarde pousser ton jardin.", "Tes cultures ont belle allure !"],
        "betes": ["Je viens voir les bêtes.", "Elles ont l'air bien, tes bêtes."],
        "ouvrage": ["J'admire ce que tu as bâti.", "C'est du beau travail, ça."],
        "port": ["Je descends voir le port.", "J'aime regarder les bateaux."],
        "banc": ["On se repose un peu, côte à côte.", "Un banc, un ami : que demander de plus ?"],
        "soir": ["Je passe la soirée chez un ami.", "Une petite visite avant d'aller dormir."],
        "apporte": ["J'apporte un repas à un ami qui se repose.", "Il faut bien s'entraider !"],
        "jeu": ["Je joue sur la place !", "On s'amuse bien, ici !"],
        "fete": ["C'est la fête du village !", "Quelle belle fête, tu ne trouves pas ?", "Tout le village est sur la place !"],
        "chantier": ["Je travaille au chantier du village.", "On bâtit quelque chose de beau, tous ensemble.", "Le chantier avance bien !"]
      }
    },
    "AMITIE": {
      "ACCUEIL": 10,
      "FAMILLE_AMI": 2,
      "CONFIE": { "PALIER": 2, "CHANCE": 0.35 },
      "TACHE_SANS_HUMEUR": 3,
      "PROPOS_PART": 0.4,
      "METIERS": {
        "bois": "bucheron",
        "pierre": "mineur",
        "peche": "pecheur",
        "betes": "berger",
        "cueillette": "cueilleur",
        "verger": "cueilleur",
        "champs": "jardinier",
        "fauchage": "jardinier",
        "cuisine": "jardinier",
        "forge": "mineur",
        "*": "jardinier"
      },
      "DEMANDES": { "CHANCE": 0.35, "MAX": 2, "DEPUIS": 2 },
      "PHRASES": {
        "cadeau": {
          "adore": ["Oh ! J'adore ça ! Merci !", "Mon préféré ! Tu as deviné ?", "Ça, c'est un vrai cadeau ! Merci !"],
          "aime": ["Oh, merci ! J'aime bien ça.", "C'est gentil, ça me fait plaisir !", "Merci ! Ça tombe bien."],
          "neutre": ["Merci, c'est gentil.", "Oh, merci beaucoup !"],
          "deteste": ["Oh… merci quand même.", "Hum… c'est l'intention qui compte !"]
        },
        "gout": {
          "adore": ["Tu sais ce que j'adore ? {objet} !", "Un secret : {objet}, j'en raffole.", "{Objet}… rien ne me fait plus plaisir !"],
          "aime": ["J'aime bien {objet}, tu sais.", "{Objet}, ça me fait toujours plaisir.", "Si tu as {objet} en trop, pense à moi !"],
          "deteste": ["Entre nous, {objet}… très peu pour moi !", "Je te le dis : {objet}, je n'aime pas du tout."]
        },
        "present": [
          "Tiens, c'est pour toi : {quoi}. De bon cœur !",
          "Je t'ai gardé ça : {quoi}. Pour toi !",
          "Un petit présent : {quoi}. Merci pour tout !"
        ],
        "retrouvailles": ["Te revoilà ! Ça faisait longtemps.", "Quelle joie de te revoir !", "Ah, te voilà enfin ! Tu m'as manqué."],
        "annonce": "📜 {prenom} a une demande pour toi : {n} × {objet}.",
        "table": [
          "Ça fait du bien de manger ensemble.",
          "Quel bon repas, entre voisins !",
          "On est bien, sur cette île.",
          "Le village, c'est aussi ça : une table à partager."
        ]
      }
    },
    "PROPOS": {
      "GARDES": [
        "ferme_vide",
        "ferme_moutons",
        "ferme_vaches",
        "ferme_ruches",
        "ferme_verger",
        "ferme_moulin",
        "gout_connu",
        "lune_pleine",
        "lune_nouvelle",
        "lune_croissante",
        "lune_decroissante",
        "meteo_pluie",
        "meteo_brume",
        "mois"
      ],
      "ferme_cultures": [
        "Ton coin de {culture} a fière allure, ce matin !",
        "Ta {culture} pousse bien. Tu me diras ton secret ?",
        "Je passe devant ta {culture} chaque jour : quel plaisir !",
        "{n} parcelles cultivées ? Tu as la main verte.",
        "La {culture}, ça aime la patience. Toi aussi, on dirait !",
        "Avec toute cette {culture}, l'île ne manquera pas de soupe."
      ],
      "ferme_poules": [
        "Tes {n} poules, elles pondent bien ?",
        "Je les entends, tes poules, le matin. Ça réveille !",
        "Des poules sur l'île, c'est des œufs au petit-déjeuner !",
        "Un peu de blé chaque jour, et tes poules te le rendront en œufs."
      ],
      "ferme_maison": [
        "Ta ferme a bien changé depuis que je suis là.",
        "Tu as encore construit quelque chose ? Tu ne t'arrêtes jamais !",
        "Le village prend forme, grâce à toi.",
        "Une maison qui grandit, c'est une famille heureuse."
      ],
      "cadeau_merci": [
        "Merci encore pour ton cadeau. J'y pense encore !",
        "Ton cadeau de l'autre jour m'a fait tellement plaisir.",
        "Ton cadeau a trouvé sa place chez moi. Merci !"
      ],
      "ami_proche": [
        "Quand je te vois arriver, ma journée s'éclaire.",
        "Je ne regrette pas d'avoir pris le bac jusqu'ici, tu sais.",
        "Si tu as besoin de quoi que ce soit, tu sais où me trouver.",
        "Il y a toujours une place pour toi à ma table.",
        "Sur cette île, je me sens chez moi. Grâce à toi."
      ],
      "jours": ["Déjà {jours} jours sur l'île ! Le temps file.", "{jours} jours sur l'île… et tant de choses déjà bâties."],
      "village_depuis": ["Ça fait {jours} jours que j'ai débarqué. Je me sens chez moi.", "Déjà {jours} jours ici ! Je ne regrette pas le voyage."],
      "village_ami": [
        "{ami} et moi, on s'entend vraiment bien.",
        "Si tu cherches {ami}, on est souvent ensemble.",
        "Avec {ami}, on se raconte tout. Enfin, presque !",
        "{ami} m'a bien aidé{e} ce matin. Un vrai ami."
      ],
      "village_voisin": [
        "Tu connais bien {voisin} ? Dis-lui bonjour de ma part.",
        "{voisin} m'a parlé de toi hier. Que du bien !",
        "J'apprends à connaître {voisin}. Quelqu'un de bien.",
        "{voisin} a ri toute la soirée hier. Ça fait du bien !"
      ],
      "village_collegue": [
        "Avec {collegue}, on fait une bonne équipe, au travail.",
        "{collegue} travaille avec moi : le temps passe plus vite.",
        "Le travail à deux, avec {collegue}, c'est plus gai."
      ],
      "village_nouveau": [
        "Tu as vu ? {qui} vient d'arriver par le bac !",
        "{qui} s'installe à peine. On l'aidera un peu.",
        "Bienvenue à {qui} ! Le village grandit."
      ],
      "voisin": [
        "{voisin} habite juste à côté. On se fait signe chaque matin !",
        "Entre voisins, avec {voisin}, on se rend service.",
        "Je vois la lumière de {voisin} le soir : ça rassure."
      ],
      "lien_ami": [
        "{ami} et moi, on ne se quitte plus.",
        "Tu cherches {ami} ? Demande-moi, je sais toujours où {il_ami} est !",
        "Avec {ami}, on partage tout : le pain, les nouvelles, les fous rires."
      ],
      "visite_recue": [
        "{qui} est passé{e_qui} me voir hier soir. On a bavardé jusqu'à la nuit !",
        "J'ai eu de la visite : {qui}. Ça m'a fait chaud au cœur."
      ],
      "visite_faite": ["Hier soir, je suis allé{e} chez {chez}. Quelle bonne soirée !", "J'ai rendu visite à {chez} après le souper. On a bien ri."],
      "entraide_recue": [
        "Quand je me reposais, {qui} m'a apporté à manger. On n'oublie pas ça.",
        "Sans {qui}, j'aurais eu le ventre vide. Quel ami !"
      ],
      "entraide_donnee": ["J'ai porté un repas à {aide} : entre amis, c'est normal.", "{aide} se reposait : je lui ai apporté de la soupe."],
      "foyer": [
        "Avec {conjoint}, on a notre maison à nous. Merci pour tout !",
        "Vivre avec {conjoint}, c'est le bonheur tout simple.",
        "Le soir, avec {conjoint}, on regarde la lune depuis la porte."
      ],
      "enfant": ["{enfant} a encore joué toute la journée sur la place !", "Tu as vu {enfant} ? {il_enfant} grandit si vite !"],
      "couple": [
        "{conjoint} et moi… oui, c'est du sérieux ! On rêve d'une maison à deux lits.",
        "Je suis avec {conjoint}, maintenant. Si seulement on avait une maison à nous !",
        "Chaque matin, je pense d'abord à {conjoint}."
      ],
      "attend_enfant": [
        "On attend un enfant ! Le petit lit est prêt.",
        "Bientôt, on sera un de plus à la maison !",
        "{conjoint} n'en dort plus : un enfant arrive chez nous !"
      ],
      "bebe": [
        "Chut… {enfant} dort, à la maison.",
        "{enfant} a souri, ce matin ! J'en suis encore tout chose.",
        "On dort peu, avec {enfant}, mais quel bonheur !"
      ],
      "souvenir_couple": [
        "Il y a {jours} jours, {autre} et moi, on s'est dit qu'on s'aimait.",
        "Le jour {jour}, {autre} m'a pris la main. Je n'ai rien oublié."
      ],
      "port_bac": [
        "Le bac passe demain. Qui sait qui il amènera ?",
        "Demain, c'est jour de bac. J'irai voir le port !",
        "Le bac arrive demain : l'île va avoir de la visite."
      ],
      "souvenir_villageois": [
        "Tu te souviens du jour où j'ai débarqué du bac ? Il y a déjà {jours} jours !",
        "Il y a {jours} jours, je posais ma valise ici. Je m'en souviens comme d'hier.",
        "Le jour {jour}, je découvrais {village}. Quel souvenir !"
      ],
      "souvenir_proche": [
        "Tu te souviens ? Il y a {jours} jours, {autre} et moi, on est devenus inséparables.",
        "{autre}, c'est devenu quelqu'un de cher. Depuis le jour {jour}, on ne se quitte plus."
      ],
      "souvenir_foyer": [
        "Le jour {jour}, {autre} et moi, on a emménagé ensemble. Je n'oublierai pas.",
        "Ça fait {jours} jours qu'on vit sous le même toit, {autre} et moi."
      ],
      "souvenir_commerce": ["Tu te souviens du jour où j'ai ouvert {commerce} ?", "{Commerce} a ouvert il y a {jours} jours. Le temps passe !"],
      "souvenir_dixieme": [
        "Quand je suis arrivé{e}, on est devenus dix au village. Tu te souviens ?",
        "Dixième villageois ! Ça m'a fait drôle, le jour {jour}."
      ],
      "souvenir_fete": ["Tu te souviens de {fete} ? Quelle journée !", "{Fete}, il y a {jours} jours… On en parle encore."],
      "souvenir_projet": ["Tu te souviens quand on a fini {projet} ? Il y a {jours} jours déjà.", "{Projet} : quelle fierté d'y avoir mis la main !"]
    },
    "LIENS": {
      "AFFINITE": 20,
      "PALIERS": { "connaissance": 10, "camarade": 25, "ami": 45, "proche": 75 },
      "GAINS": { "ILE": 1, "VOISIN": 1, "VOISINE": 14, "POSTE": 4, "TABLE": 1, "SORTIE": 1, "FETE": 4, "FOYER": 3, "ENTRAIDE": 5 },
      "LENT": 45,
      "BONHEUR": { "AMI": 4, "PROCHE": 6, "COUPLE": 9 },
      "TRAVAIL": { "PALIER": 3, "ACTIONS": 1 },
      "SOIR": { "CHANCE": 0.35, "DUREE": 1, "PAR": 3 },
      "ENTRAIDE": { "BONHEUR": 6 },
      "COUPLE": { "PALIER": 4, "CHANCE": 0.35, "ENSEMBLE": 4 },
      "ENFANT": { "PARENTS": 85, "MAX": 2, "ATTENTE": 3, "BEBE": 4 },
      "AVIS": [3, 4]
    },
    "NOMS": {
      "VILLAGE_A": 3,
      "ILE": [
        "Île aux Mouettes",
        "Île des Brumes",
        "Île du Grand Vent",
        "Île aux Saules",
        "Île des Lucioles",
        "Île Clairelune",
        "Île aux Coquelicots",
        "Île de la Marée",
        "Île Belle-Anse",
        "Île des Trois Pins",
        "Île aux Hérons",
        "Île du Phare",
        "Île Douce-Lune",
        "Île des Galets",
        "Île aux Abeilles",
        "Île Verte-Rive"
      ],
      "VILLAGE": {
        "DEBUTS": ["Pré", "Val", "Mont", "Bois", "Clair", "Beau", "Roche", "Fontaine", "Rive", "Haute", "Belle", "Font"],
        "FINS": [
          "-Fleuri",
          "-Doré",
          "-Joli",
          "-sur-Mer",
          "-la-Lune",
          "-aux-Pins",
          "-le-Vent",
          "-Tranquille",
          "-des-Prés",
          "-les-Bains",
          "-Soleil",
          "-les-Saules"
        ]
      },
      "COMMERCES": {
        "forge": ["la", "Forge"],
        "mercerie": ["la", "Mercerie"],
        "scierie": ["la", "Scierie"],
        "boulangerie": ["la", "Boulangerie"],
        "fromagerie": ["la", "Fromagerie"],
        "epicerie": ["l'", "Épicerie"],
        "*": ["l'", "Échoppe"]
      },
      "COMPLEMENTS": [
        "du Vieux Chêne",
        "de la Lune",
        "du Coq",
        "de l'Ancre",
        "des Mouettes",
        "du Moulin",
        "du Port",
        "des Saules",
        "du Puits",
        "de l'Étoile",
        "des Galets",
        "du Pont"
      ],
      "MAISONS": [
        "des Saules",
        "du Puits",
        "des Roses",
        "du Vent",
        "des Galets",
        "de la Lune",
        "aux Volets Bleus",
        "du Verger",
        "des Lilas",
        "du Phare"
      ]
    },
    "CHRONIQUE": {
      "MAX": 120,
      "EPINGLES": 24,
      "NOTE_MAX": 140,
      "SOUVENIR": { "DEPUIS": 3, "JUSQUA": 120 },
      "TYPES": {
        "avant": { "icone": "📖", "texte": "{texte}", "cle": "avant:{id}" },
        "arrivee": { "icone": "🏝️", "texte": "La famille {famille} débarque sur {lIle} : tout est à bâtir.", "cle": "arrivee" },
        "recolte": { "icone": "🌱", "texte": "Première récolte de l'île : {culture}.", "cle": "recolte" },
        "vente": { "icone": "⚓", "texte": "Première vente au port : {objet}.", "cle": "vente" },
        "villageois": { "icone": "🧳", "texte": "{prenom} débarque du bac et s'installe sur l'île.", "cle": "villageois:{qui}" },
        "enfant": { "icone": "👶", "texte": "{prenom} naît chez {pa} et {pb}.", "cle": "villageois:{qui}" },
        "village": { "icone": "🏘️", "texte": "Le village prend un nom : {village}.", "cle": "village" },
        "village_nom": { "icone": "🏘️", "texte": "Le village s'appelle désormais {village}.", "cle": "village_nom:{jour}" },
        "ile_nom": { "icone": "🏝️", "texte": "L'île s'appelle désormais {ile}.", "cle": "ile_nom:{jour}" },
        "dixieme": { "icone": "🎉", "texte": "Avec {prenom}, {village} compte dix villageois.", "cle": "dixieme" },
        "palier": { "icone": "🏅", "texte": "Palier {n} franchi : {titre}.", "cle": "palier:{n}" },
        "port": { "icone": "🏗️", "texte": "Le port passe au niveau {niveau}.", "cle": "port:{niveau}" },
        "commerce": { "icone": "🛠️", "texte": "{prenom} ouvre {commerce}.", "cle": "commerce:{id}" },
        "envie": { "icone": "💭", "texte": "{prenom} rêve d'ouvrir {quoi}.", "cle": "envie:{qui}:{sorte}" },
        "proche": { "icone": "💞", "texte": "{pa} et {pb} deviennent proches.", "cle": "proche:{a}|{b}" },
        "couple": { "icone": "💕", "texte": "{pa} et {pb} sont en couple.", "cle": "couple:{a}|{b}" },
        "foyer": { "icone": "🏡", "texte": "{pa} et {pb} s'installent ensemble.", "cle": "foyer:{id}" },
        "fete": { "icone": "🎊", "texte": "{Nom} {lieu}.", "cle": "fete:{id}:{jour}" },
        "projet": { "icone": "🧱", "texte": "{Lieu} achève son projet : {nom}.", "cle": "projet:{id}" },
        "collection": { "icone": "🌱", "texte": "La banque de graines a sa collection complète : {nom}.", "cle": "collection:{id}" }
      },
      "RESUME": {
        "villageois": ["un villageois arrivé", "{n} villageois arrivés"],
        "enfant": ["une naissance", "{n} naissances"],
        "couple": ["un couple formé", "{n} couples formés"],
        "palier": ["un palier franchi", "{n} paliers franchis"],
        "port": ["le port agrandi", "le port agrandi {n} fois"],
        "commerce": ["un commerce ouvert", "{n} commerces ouverts"],
        "envie": ["une envie de commerce", "{n} envies de commerce"],
        "proche": ["deux villageois devenus proches", "{n} paires devenues proches"],
        "foyer": ["un foyer formé", "{n} foyers formés"],
        "fete": ["une fête", "{n} fêtes"],
        "projet": ["un projet achevé", "{n} projets achevés"],
        "*": ["un moment noté", "{n} moments notés"]
      }
    },
    "PALIERS": [
      {
        "titre": "S'installer",
        "icone": "🏕️",
        "recompense": { "objets": { "bac_carre": 2, "candelabre": 1 } },
        "objectifs": [
          { "type": "maison", "cible": 1, "libelle": "Bâtir le foyer (une pièce close, une paillasse)", "unite": "" },
          { "type": "houe", "cible": 1, "libelle": "Fabriquer une houe à l'Atelier", "unite": "" },
          { "type": "labours", "cible": 6, "libelle": "Labourer 6 tuiles", "unite": "" },
          { "type": "semis", "cible": 6, "libelle": "Planter 6 parcelles", "unite": "" },
          { "type": "arrosees", "cible": 6, "libelle": "Arroser 6 parcelles le même jour", "unite": "" },
          { "type": "recoltes", "cible": 1, "libelle": "Faire une première récolte", "unite": "" }
        ]
      },
      {
        "titre": "Le premier villageois",
        "icone": "🧑‍🌾",
        "recompense": { "plans": ["pergola"], "objets": { "banc_jardin": 1 } },
        "objectifs": [
          { "type": "niveau", "cible": 2, "libelle": "Atteindre le niveau 2", "unite": "" },
          { "type": "cultures", "cible": 4, "libelle": "Récolter 4 cultures différentes", "unite": "" },
          { "type": "silo", "cible": 1, "libelle": "Construire le Silo (niveau 3)", "unite": "" },
          { "type": "villageois", "cible": 1, "libelle": "Installer un villageois dans sa maison", "unite": "" }
        ]
      },
      {
        "titre": "La première vente au port",
        "icone": "⚓",
        "recompense": { "plans": ["banc_rondins"] },
        "objectifs": [
          { "type": "siloBle", "cible": 50, "libelle": "Stocker 50 blés au Silo", "unite": "" },
          { "type": "objet", "item": "minerai_fer", "cible": 4, "libelle": "Rapporter 4 minerais de fer d'un gisement", "unite": "" },
          { "type": "ventesPort", "cible": 50, "libelle": "Vendre pour 50 pièces au port", "unite": "💰" }
        ]
      },
      {
        "titre": "Les bêtes",
        "icone": "🐔",
        "recompense": { "plans": ["table_rondins"] },
        "objectifs": [
          { "type": "pontes", "cible": 7, "libelle": "Pondre 7 nuits d'affilée", "unite": "nuits" },
          { "type": "laines", "cible": 10, "libelle": "Tondre 10 laines", "unite": "" },
          { "type": "portNiveau", "cible": 2, "libelle": "Agrandir le port (niveau 2)", "unite": "" }
        ]
      },
      {
        "titre": "Trois villageois au travail",
        "icone": "🧺",
        "recompense": { "plans": ["chaise_peinte"] },
        "objectifs": [
          { "type": "villageois", "cible": 3, "libelle": "Installer 3 villageois", "unite": "" },
          { "type": "taches", "cible": 3, "libelle": "Confier une tâche à 3 villageois", "unite": "" },
          { "type": "pains", "cible": 5, "recette": "pain", "libelle": "Cuire 5 pains", "unite": "" },
          { "type": "plats", "cible": 3, "exclut": ["pain"], "libelle": "Préparer 3 plats différents (hors pain)", "unite": "" }
        ]
      },
      {
        "titre": "Le premier commerce",
        "icone": "🔨",
        "recompense": { "objets": { "bac_long": 1, "graine_lavande": 3, "cacao": 1, "vanille": 1, "cafe": 1 } },
        "objectifs": [
          { "type": "commerces", "cible": 1, "libelle": "Ouvrir un premier commerce", "unite": "" },
          { "type": "amitieVillageois", "palier": 2, "cible": 1, "libelle": "Devenir « cordial » avec un villageois", "unite": "" },
          { "type": "objet", "item": "lingot_fer", "cible": 1, "libelle": "Fondre un lingot de fer au Four", "unite": "" },
          { "type": "portNiveau", "cible": 3, "libelle": "Agrandir le port (niveau 3)", "unite": "" }
        ]
      },
      {
        "titre": "Un village de dix",
        "icone": "🏘️",
        "recompense": { "plans": ["banc_pierre"], "objets": { "candelabre": 2 } },
        "objectifs": [
          { "type": "villageois", "cible": 10, "libelle": "Installer 10 villageois", "unite": "" },
          { "type": "commerces", "cible": 2, "libelle": "Ouvrir 2 commerces", "unite": "" },
          { "type": "amitieVillageois", "palier": 3, "cible": 3, "libelle": "Devenir « proche » de 3 villageois", "unite": "" },
          { "type": "styles", "cible": 3, "libelle": "Mêler 3 styles à la ferme (ou un style complet)", "unite": "" }
        ]
      }
    ],
    "OBJECTIFS": {
      "SEMAINE": [
        {
          "titre": "Les outils",
          "recompense": { "xp": 40, "pieces": 20, "objets": { "planche": 4 } },
          "objectifs": [
            {
              "id": "outils",
              "icone": "🪓",
              "libelle": "Fabriquer la hache et la pioche",
              "sous": "Bois, pierres et fibres, à l'Atelier",
              "taches": [{ "type": "etat", "quoi": "hache", "guide": "outils" }, { "type": "etat", "quoi": "pioche", "guide": "outils" }]
            },
            {
              "id": "arbre",
              "icone": "🌳",
              "libelle": "Abattre un arbre",
              "sous": "La hache en main, quelques coups",
              "taches": [{ "type": "compte", "quoi": "abattu", "n": 1, "guide": "couper" }]
            },
            {
              "id": "rocher",
              "icone": "🪨",
              "libelle": "Casser un rocher",
              "sous": "La pioche en main",
              "taches": [{ "type": "compte", "quoi": "casse", "n": 1, "guide": "casser" }]
            }
          ]
        },
        {
          "titre": "La nature",
          "recompense": { "xp": 40, "pieces": 20 },
          "objectifs": [
            {
              "id": "faux",
              "icone": "🌾",
              "libelle": "Faucher l'herbe haute",
              "sous": "La faux, puis 6 touffes fauchées",
              "taches": [{ "type": "etat", "quoi": "faux", "guide": "faux" }, { "type": "compte", "quoi": "faucher", "n": 6, "guide": "fibres" }]
            },
            {
              "id": "cueillir",
              "icone": "🫐",
              "libelle": "Cueillir des fruits sauvages",
              "sous": "Des mûres sur un roncier, des châtaignes",
              "taches": [{ "type": "compte", "quoi": "cueillir", "n": 1, "guide": "cueillir" }]
            },
            {
              "id": "ramasser",
              "icone": "🐚",
              "libelle": "Ramasser 5 trouvailles",
              "sous": "Galets, coquillages, champignons : touche-les",
              "taches": [{ "type": "compte", "quoi": "ramasser", "n": 5, "guide": "recolte_monde" }]
            }
          ]
        },
        {
          "titre": "La cuisine",
          "recompense": { "xp": 50, "pieces": 30 },
          "objectifs": [
            {
              "id": "cuisiniere",
              "icone": "🍳",
              "libelle": "Poser la cuisinière dans une pièce close",
              "sous": "Des murs tout autour, une porte ; 6 pierres, 4 planches",
              "taches": [{ "type": "etat", "quoi": "cuisiniere", "guide": "cuisiniere" }]
            },
            {
              "id": "plat",
              "icone": "🍲",
              "libelle": "Préparer un plat",
              "sous": "À la cuisinière : un plat rend un geste de plus à chaque outil",
              "taches": [{ "type": "compte", "quoi": "cuisiner", "n": 1, "guide": "cuisiner" }]
            }
          ]
        },
        {
          "titre": "Le potager",
          "recompense": { "xp": 60, "pieces": 30 },
          "objectifs": [
            {
              "id": "semer",
              "icone": "🌱",
              "libelle": "Semer 6 parcelles",
              "sous": "Laboure d'abord, puis sème",
              "taches": [{ "type": "compte", "quoi": "planter", "n": 6, "guide": "semis" }]
            },
            {
              "id": "arroser",
              "icone": "💧",
              "libelle": "Arroser 6 plantes",
              "sous": "Chaque jour, elles grandissent",
              "taches": [{ "type": "compte", "quoi": "arroser", "n": 6, "guide": "arroser" }]
            },
            {
              "id": "recolter",
              "icone": "🥕",
              "libelle": "Récolter 3 cultures",
              "sous": "Touche une plante mûre",
              "taches": [{ "type": "compte", "quoi": "recolter", "n": 3, "guide": "recolter" }]
            }
          ]
        },
        {
          "titre": "L'île",
          "recompense": { "xp": 60, "pieces": 30 },
          "objectifs": [
            {
              "id": "carte",
              "icone": "🧭",
              "libelle": "Ouvrir la carte de l'île",
              "taches": [{ "type": "compte", "quoi": "carte", "n": 1, "guide": "carte" }]
            },
            {
              "id": "prise",
              "icone": "🍄",
              "libelle": "Récolter quelque chose dehors",
              "sous": "Un arbre, un rocher, des mûres…",
              "taches": [{ "type": "etat", "quoi": "prise_monde", "guide": "recolte_monde" }]
            }
          ]
        },
        {
          "titre": "Le village",
          "recompense": { "xp": 80, "pieces": 40 },
          "objectifs": [
            {
              "id": "parler",
              "icone": "💬",
              "libelle": "Parler à un villageois",
              "sous": "Touche-le",
              "taches": [{ "type": "compte", "quoi": "parler", "n": 1, "guide": "parler" }]
            },
            {
              "id": "cadeau",
              "icone": "🎁",
              "libelle": "Offrir un cadeau à un villageois",
              "sous": "Sur sa fiche, ce qu'il aime",
              "taches": [{ "type": "compte", "quoi": "cadeau_villageois", "n": 1, "guide": "parler" }]
            },
            {
              "id": "vente",
              "icone": "⚓",
              "libelle": "Gagner 30 pièces au port",
              "sous": "Sous la halle, au comptoir",
              "taches": [{ "type": "compte", "quoi": "vendre", "n": 30, "guide": "port" }]
            }
          ]
        }
      ],
      "TIRES": {
        "LISTE": [
          {
            "id": "vendre",
            "icone": "⚓",
            "libelle": "Gagner {n} pièce{s} au port",
            "quoi": "vendre",
            "n": [20, 10, 300],
            "si": "marche",
            "guide": "port"
          },
          {
            "id": "parler",
            "icone": "💬",
            "libelle": "Parler à {n} villageois",
            "quoi": "parler",
            "n": [1, 0.25, 4],
            "si": "villageois",
            "guide": "parler"
          },
          {
            "id": "cadeau",
            "icone": "🎁",
            "libelle": "Offrir un cadeau à un villageois",
            "quoi": "cadeau_villageois",
            "n": [1, 0, 1],
            "si": "villageois",
            "guide": "parler"
          }
        ]
      }
    },
    "DEHORS": [
      "chemin",
      "sol_pas_ardoise",
      "sol_pas_pierre",
      "sol_pas_bois",
      "candelabre",
      "pont_planches",
      "barriere",
      "barriere_blanche",
      "barriere_rouge",
      "barriere_grise",
      "barriere_chene",
      "barriere_verte",
      "barriere_lavande",
      "banc_jardin",
      "banc_rondins",
      "banc_pierre"
    ],
    "CHEMIN": { "PINCEAU": 2, "PRES_FERME": 8 },
    "PRIX": {
      "FOURCHETTE": [130, 160],
      "ARTISANS": {
        "fil": { "entrees": { "laine": 1 }, "sortie": { "fil": 1 }, "coefPrix": 130 },
        "tissu": { "entrees": { "fil": 2 }, "sortie": { "tissu": 1 }, "coefPrix": 135 },
        "gants_travail": { "entrees": { "tissu": 1 }, "sortie": { "gants_travail": 1 }, "coefPrix": 140 },
        "salopette": { "entrees": { "tissu": 2, "lingot_fer": 1 }, "sortie": { "salopette": 1 }, "coefPrix": 145 },
        "meuble_chaise": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_chaise": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_chevet": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_chevet": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_table_basse": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_table_basse": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_table": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_table": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_commode": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_commode": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_bibliotheque": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_bibliotheque": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_armoire_chene": {
          "entrees": { "planche": 8 },
          "sortie": { "meuble_armoire_chene": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_buffet": {
          "entrees": { "planche": 6, "pierre": 2 },
          "sortie": { "meuble_buffet": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_lit_enfant": {
          "entrees": { "planche": 4, "tissu": 1 },
          "sortie": { "meuble_lit_enfant": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_lit_adulte": {
          "entrees": { "planche": 6, "tissu": 2 },
          "sortie": { "meuble_lit_adulte": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_canape": {
          "entrees": { "planche": 4, "tissu": 3 },
          "sortie": { "meuble_canape": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_tapis_1": {
          "entrees": { "fibre": 6 },
          "sortie": { "meuble_tapis_1": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tapis_2": {
          "entrees": { "tissu": 2, "colorant_rouge": 1 },
          "sortie": { "meuble_tapis_2": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_tapis_3": {
          "entrees": { "tissu": 2, "colorant_bleu": 1 },
          "sortie": { "meuble_tapis_3": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_tableau_1": {
          "entrees": { "planche": 1, "colorant_vert": 1 },
          "sortie": { "meuble_tableau_1": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_tableau_2": {
          "entrees": { "planche": 1, "colorant_rouge": 1 },
          "sortie": { "meuble_tableau_2": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_tableau_3": {
          "entrees": { "planche": 1, "colorant_bleu": 2 },
          "sortie": { "meuble_tableau_3": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_armoire_peinte": {
          "entrees": { "planche": 8, "colorant_bleu": 2 },
          "sortie": { "meuble_armoire_peinte": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_armoire_glace": {
          "entrees": { "planche": 6, "lingot_fer": 1 },
          "sortie": { "meuble_armoire_glace": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_cuisine_porte": {
          "entrees": { "planche": 3, "pierre": 1 },
          "sortie": { "meuble_cuisine_porte": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_cuisine_tiroirs": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_cuisine_tiroirs": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_cuisine_sauge": {
          "entrees": { "planche": 3, "colorant_vert": 1 },
          "sortie": { "meuble_cuisine_sauge": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_poubelle": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_poubelle": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_bibliotheque_vitree": {
          "entrees": { "planche": 6, "lingot_fer": 1 },
          "sortie": { "meuble_bibliotheque_vitree": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_lampadaire": {
          "entrees": { "planche": 1, "lingot_fer": 1, "fibre": 2 },
          "sortie": { "meuble_lampadaire": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_coffre_jouets": {
          "entrees": { "planche": 4, "colorant_rouge": 1 },
          "sortie": { "meuble_coffre_jouets": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_plante_ficus": {
          "entrees": { "planche": 1, "engrais": 1 },
          "sortie": { "meuble_plante_ficus": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_plante_monstera": {
          "entrees": { "planche": 1, "engrais": 2 },
          "sortie": { "meuble_plante_monstera": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_plante_sansevieria": {
          "entrees": { "planche": 1, "engrais": 1 },
          "sortie": { "meuble_plante_sansevieria": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_plante_cactus": {
          "entrees": { "pierre": 1, "engrais": 1 },
          "sortie": { "meuble_plante_cactus": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_plante_fougere": {
          "entrees": { "planche": 1, "engrais": 1, "fibre": 1 },
          "sortie": { "meuble_plante_fougere": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_plante_palmier": {
          "entrees": { "planche": 2, "engrais": 2 },
          "sortie": { "meuble_plante_palmier": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_plante_citronnier": {
          "entrees": { "planche": 2, "engrais": 3 },
          "sortie": { "meuble_plante_citronnier": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_plante_orchidee": {
          "entrees": { "pierre": 1, "engrais": 2 },
          "sortie": { "meuble_plante_orchidee": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_plante_aloe": {
          "entrees": { "pierre": 1, "engrais": 1 },
          "sortie": { "meuble_plante_aloe": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_plante_bonsai": {
          "entrees": { "pierre": 2, "engrais": 2 },
          "sortie": { "meuble_plante_bonsai": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_tabouret": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_tabouret": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_table_bancs": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_table_bancs": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_table_taverne": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_table_taverne": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_ronde": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_table_ronde": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_garnie": {
          "entrees": { "planche": 3, "fibre": 2 },
          "sortie": { "meuble_etagere_garnie": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_buffet_chaud": {
          "entrees": { "planche": 2, "lingot_fer": 2 },
          "sortie": { "meuble_buffet_chaud": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_portemanteau": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_portemanteau": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_plan_travail": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_plan_travail": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_etagere_bocaux": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_etagere_bocaux": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "commande": true
        },
        "meuble_ustensiles": {
          "entrees": { "lingot_fer": 2 },
          "sortie": { "meuble_ustensiles": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_pile_buches": {
          "entrees": { "bois": 6 },
          "sortie": { "meuble_pile_buches": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tas_buches": {
          "entrees": { "bois": 6 },
          "sortie": { "meuble_tas_buches": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_sacs_farine": {
          "entrees": { "fibre": 4, "farine": 2 },
          "sortie": { "meuble_sacs_farine": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tonneau": {
          "entrees": { "planche": 2, "lingot_fer": 1 },
          "sortie": { "meuble_tonneau": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tonneau_robinet": {
          "entrees": { "planche": 2, "lingot_fer": 1 },
          "sortie": { "meuble_tonneau_robinet": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_fontaine_eau": {
          "entrees": { "planche": 1, "lingot_fer": 2 },
          "sortie": { "meuble_fontaine_eau": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_marmite": {
          "entrees": { "lingot_fer": 3 },
          "sortie": { "meuble_marmite": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_ardoise_menu": {
          "entrees": { "planche": 1, "pierre": 1 },
          "sortie": { "meuble_ardoise_menu": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_menu_mural": {
          "entrees": { "planche": 1, "pierre": 1 },
          "sortie": { "meuble_menu_mural": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_panneau_affichage": {
          "entrees": { "planche": 3, "fibre": 2 },
          "sortie": { "meuble_panneau_affichage": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_porte_parapluies": {
          "entrees": { "lingot_fer": 1 },
          "sortie": { "meuble_porte_parapluies": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tapis_long": {
          "entrees": { "tissu": 2, "fibre": 2 },
          "sortie": { "meuble_tapis_long": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_tapis_frange": {
          "entrees": { "tissu": 2, "fibre": 2 },
          "sortie": { "meuble_tapis_frange": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_tapis_brode": {
          "entrees": { "tissu": 2, "fil": 2 },
          "sortie": { "meuble_tapis_brode": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_plante_fougere_pot": {
          "entrees": { "pierre": 1, "engrais": 2 },
          "sortie": { "meuble_plante_fougere_pot": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_plante_palme_pot": {
          "entrees": { "pierre": 1, "engrais": 1 },
          "sortie": { "meuble_plante_palme_pot": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tonneau_fleuri": {
          "entrees": { "planche": 2, "engrais": 2 },
          "sortie": { "meuble_tonneau_fleuri": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_tonneau_fleuri_mauve": {
          "entrees": { "planche": 2, "engrais": 2 },
          "sortie": { "meuble_tonneau_fleuri_mauve": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_fanions": {
          "entrees": { "tissu": 1, "fibre": 2 },
          "sortie": { "meuble_fanions": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_fanions_bleus": {
          "entrees": { "tissu": 1, "fibre": 2 },
          "sortie": { "meuble_fanions_bleus": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bol_soupe": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_bol_soupe": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bol_soupe_tomate": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_bol_soupe_tomate": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bol_veloute": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_bol_veloute": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bol_porridge": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_bol_porridge": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_assiette_salade": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_assiette_salade": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_assiette_omelette": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_assiette_omelette": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_chope_bois": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_chope_bois": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tasse_bois": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_tasse_bois": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tasse": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_tasse": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_gobelet": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_gobelet": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_lanterne_table": {
          "entrees": { "lingot_fer": 1, "fibre": 1 },
          "sortie": { "meuble_lanterne_table": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_lanterne_cuivre": {
          "entrees": { "lingot_cuivre": 1, "fibre": 1 },
          "sortie": { "meuble_lanterne_cuivre": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_bougeoirs": {
          "entrees": { "lingot_cuivre": 1, "fibre": 2 },
          "sortie": { "meuble_bougeoirs": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_mortier": {
          "entrees": { "pierre": 2 },
          "sortie": { "meuble_mortier": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_corbeille_pain": {
          "entrees": { "fibre": 3 },
          "sortie": { "meuble_corbeille_pain": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_caisse": {
          "entrees": { "lingot_fer": 2 },
          "sortie": { "meuble_caisse": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 4,
          "stock": 1
        },
        "meuble_chopes_biere": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_chopes_biere": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_planche_pain": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_planche_pain": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_pains_planche": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_pains_planche": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_billard": {
          "entrees": { "planche": 6, "fibre": 2, "lingot_fer": 1 },
          "sortie": { "meuble_billard": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_canape_coussins": {
          "entrees": { "planche": 4, "fibre": 4 },
          "sortie": { "meuble_canape_coussins": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_basse_jeux": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_table_basse_jeux": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_panneau_liege": {
          "entrees": { "planche": 2, "fibre": 1 },
          "sortie": { "meuble_panneau_liege": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_guirlande_ampoules": {
          "entrees": { "lingot_cuivre": 1, "fibre": 2 },
          "sortie": { "meuble_guirlande_ampoules": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_etagere_jeux": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_etagere_jeux": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_echecs": {
          "entrees": { "planche": 5, "pierre": 1 },
          "sortie": { "meuble_table_echecs": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_cible_flechettes": {
          "entrees": { "planche": 1, "fibre": 1 },
          "sortie": { "meuble_cible_flechettes": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_ardoise_scores": {
          "entrees": { "planche": 1, "pierre": 1 },
          "sortie": { "meuble_ardoise_scores": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bar_cafe": {
          "entrees": { "planche": 6, "lingot_fer": 2, "pierre": 1 },
          "sortie": { "meuble_bar_cafe": 1 },
          "coefPrix": 150,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_fanions_couleurs": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_fanions_couleurs": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_paillasson": {
          "entrees": { "fibre": 3 },
          "sortie": { "meuble_paillasson": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_gramophone": {
          "entrees": { "planche": 2, "lingot_cuivre": 2 },
          "sortie": { "meuble_gramophone": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_guitare": {
          "entrees": { "planche": 2, "fibre": 1 },
          "sortie": { "meuble_guitare": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_porte_queues": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_porte_queues": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_jeux_societe": {
          "entrees": { "planche": 1, "fibre": 1 },
          "sortie": { "meuble_jeux_societe": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tasses_cafe": {
          "entrees": { "pierre": 1 },
          "sortie": { "meuble_tasses_cafe": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_mug": { "entrees": { "pierre": 1 }, "sortie": { "meuble_mug": 1 }, "coefPrix": 135, "commerce": "scierie", "palier": 2, "stock": 1 },
        "meuble_papiers": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_papiers": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_lettres": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_lettres": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_abreuvoir": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_abreuvoir": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bottes_foin": {
          "entrees": { "paille": 6 },
          "sortie": { "meuble_bottes_foin": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_botte_foin": {
          "entrees": { "paille": 3 },
          "sortie": { "meuble_botte_foin": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_sacs_grain": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_sacs_grain": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tonneau_grain": {
          "entrees": { "planche": 2, "lingot_fer": 1 },
          "sortie": { "meuble_tonneau_grain": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_seau_eau": {
          "entrees": { "planche": 1, "lingot_fer": 1 },
          "sortie": { "meuble_seau_eau": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_fourche": {
          "entrees": { "planche": 1, "lingot_fer": 1 },
          "sortie": { "meuble_fourche": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_balai": {
          "entrees": { "planche": 1, "paille": 2 },
          "sortie": { "meuble_balai": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_tabouret_traite": {
          "entrees": { "planche": 1 },
          "sortie": { "meuble_tabouret_traite": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bidons_lait": {
          "entrees": { "lingot_fer": 2 },
          "sortie": { "meuble_bidons_lait": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_lanterne_etable": {
          "entrees": { "lingot_fer": 1, "fibre": 1 },
          "sortie": { "meuble_lanterne_etable": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_fer_cheval": {
          "entrees": { "lingot_fer": 1 },
          "sortie": { "meuble_fer_cheval": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_panier_oeufs_frais": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_panier_oeufs_frais": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_perchoir": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_perchoir": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_parc_poussins": {
          "entrees": { "planche": 3, "paille": 2 },
          "sortie": { "meuble_parc_poussins": 1 },
          "coefPrix": 145,
          "commerce": "scierie",
          "palier": 3,
          "stock": 1
        },
        "meuble_abreuvoir_volaille": {
          "entrees": { "lingot_fer": 1 },
          "sortie": { "meuble_abreuvoir_volaille": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_auge_grain": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_auge_grain": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_sacs_aliment": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_sacs_aliment": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_panier_grain": {
          "entrees": { "fibre": 2 },
          "sortie": { "meuble_panier_grain": 1 },
          "coefPrix": 135,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_four_pain": {
          "entrees": { "pierre": 8, "planche": 1 },
          "sortie": { "meuble_four_pain": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_comptoir_vitre_pain": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_comptoir_vitre_pain": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_pain": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_etagere_pain": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_etabli_petrissage": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_etabli_petrissage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_petrin_bois": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_petrin_bois": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_rack_baguettes": {
          "entrees": { "planche": 2, "fibre": 2 },
          "sortie": { "meuble_rack_baguettes": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_meuble_farines": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_meuble_farines": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_presentoir_viennoiseries": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_presentoir_viennoiseries": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_banc_attente": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_banc_attente": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_chevalet_menu": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_chevalet_menu": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_comptoir_mesurer": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_comptoir_mesurer": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_portant_vetements": {
          "entrees": { "lingot_fer": 1, "tissu": 1 },
          "sortie": { "meuble_portant_vetements": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_tissus": {
          "entrees": { "planche": 4, "tissu": 1 },
          "sortie": { "meuble_etagere_tissus": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_meuble_bobines": {
          "entrees": { "planche": 4, "fibre": 2 },
          "sortie": { "meuble_meuble_bobines": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_couture": {
          "entrees": { "planche": 3, "lingot_fer": 1 },
          "sortie": { "meuble_table_couture": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_mannequin_couture": {
          "entrees": { "planche": 1, "tissu": 1 },
          "sortie": { "meuble_mannequin_couture": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_cabine_essayage": {
          "entrees": { "planche": 4, "tissu": 1 },
          "sortie": { "meuble_cabine_essayage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_miroir_psyche": {
          "entrees": { "planche": 2, "lingot_fer": 1 },
          "sortie": { "meuble_miroir_psyche": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_presentoir_chapeaux": {
          "entrees": { "planche": 2, "tissu": 1 },
          "sortie": { "meuble_presentoir_chapeaux": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_laines": {
          "entrees": { "planche": 4, "fibre": 3 },
          "sortie": { "meuble_etagere_laines": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etabli_menuisier": {
          "entrees": { "planche": 5, "lingot_fer": 1 },
          "sortie": { "meuble_etabli_menuisier": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_sciage": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_table_sciage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_rack_planches": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_rack_planches": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_armoire_sculptee": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_armoire_sculptee": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_bois_massif": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_table_bois_massif": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_chaise_artisan": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_chaise_artisan": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_buffet_chene": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_buffet_chene": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_ratelier_outils": {
          "entrees": { "planche": 3, "lingot_fer": 1 },
          "sortie": { "meuble_ratelier_outils": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_poste_tournage": {
          "entrees": { "planche": 4, "lingot_fer": 2 },
          "sortie": { "meuble_poste_tournage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_coffre_chantier": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_coffre_chantier": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_fourneau_forge": {
          "entrees": { "pierre": 8, "lingot_fer": 1 },
          "sortie": { "meuble_fourneau_forge": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_enclume_billot": {
          "entrees": { "planche": 1, "lingot_fer": 2 },
          "sortie": { "meuble_enclume_billot": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_grand_soufflet": {
          "entrees": { "planche": 3, "tissu": 1 },
          "sortie": { "meuble_grand_soufflet": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etabli_etau": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_etabli_etau": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_bac_trempe": {
          "entrees": { "pierre": 4, "lingot_fer": 1 },
          "sortie": { "meuble_bac_trempe": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_support_outils": {
          "entrees": { "planche": 3, "lingot_fer": 1 },
          "sortie": { "meuble_support_outils": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_coffre_charbon": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_coffre_charbon": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_lingots": {
          "entrees": { "lingot_fer": 2, "planche": 2 },
          "sortie": { "meuble_etagere_lingots": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_bureau_maitre": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_bureau_maitre": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_tableau_noir": {
          "entrees": { "planche": 2, "pierre": 2 },
          "sortie": { "meuble_tableau_noir": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_pupitre_ecolier": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_pupitre_ecolier": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_banc_bois": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_banc_bois": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bibliotheque_scolaire": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_bibliotheque_scolaire": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_casiers_ardoises": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_casiers_ardoises": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_lecture": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_table_lecture": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_support_carte": {
          "entrees": { "planche": 3, "lingot_cuivre": 1 },
          "sortie": { "meuble_support_carte": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_porte_manteaux": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_porte_manteaux": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_poele_bois": {
          "entrees": { "lingot_fer": 2 },
          "sortie": { "meuble_poele_bois": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_meuble_grainier": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_meuble_grainier": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_bocaux_graines": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_etagere_bocaux_graines": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_comptoir_pesee": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_comptoir_pesee": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_presentoir_sachets": {
          "entrees": { "planche": 2 },
          "sortie": { "meuble_presentoir_sachets": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_table_germination": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_table_germination": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_etagere_culture": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_etagere_culture": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bureau_botanique": {
          "entrees": { "planche": 4, "lingot_cuivre": 1 },
          "sortie": { "meuble_bureau_botanique": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_palette_sacs": {
          "entrees": { "planche": 2, "fibre": 4 },
          "sortie": { "meuble_palette_sacs": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_support_sechage": {
          "entrees": { "planche": 3, "corde": 1 },
          "sortie": { "meuble_support_sechage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_chariot_graines": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_chariot_graines": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_etagere_affinage": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_etagere_affinage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_comptoir_vitre_fromage": {
          "entrees": { "planche": 4, "lingot_fer": 1 },
          "sortie": { "meuble_comptoir_vitre_fromage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_presse_fromage": {
          "entrees": { "planche": 1, "lingot_fer": 2 },
          "sortie": { "meuble_presse_fromage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_baratte": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_baratte": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_rack_bidons": {
          "entrees": { "lingot_fer": 2, "planche": 1 },
          "sortie": { "meuble_rack_bidons": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_egouttage": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_table_egouttage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_vaisselier": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_vaisselier": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_niche_fromages": {
          "entrees": { "pierre": 5, "planche": 2 },
          "sortie": { "meuble_niche_fromages": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_presentoir_paniers": {
          "entrees": { "planche": 1, "fibre": 4 },
          "sortie": { "meuble_presentoir_paniers": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_banc_degustation": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_banc_degustation": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_bureau_maire": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_bureau_maire": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_fauteuil_maire": {
          "entrees": { "planche": 2, "tissu": 1 },
          "sortie": { "meuble_fauteuil_maire": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_table_conseil": {
          "entrees": { "planche": 6 },
          "sortie": { "meuble_table_conseil": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_pupitre_discours": {
          "entrees": { "planche": 3, "lingot_cuivre": 1 },
          "sortie": { "meuble_pupitre_discours": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_meuble_archives": {
          "entrees": { "lingot_fer": 3 },
          "sortie": { "meuble_meuble_archives": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 4,
          "commande": true
        },
        "meuble_bibliotheque_actes": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_bibliotheque_actes": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_comptoir_accueil": {
          "entrees": { "planche": 5 },
          "sortie": { "meuble_comptoir_accueil": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "meuble_tableau_affichage": {
          "entrees": { "planche": 3 },
          "sortie": { "meuble_tableau_affichage": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_banc_public": {
          "entrees": { "planche": 4 },
          "sortie": { "meuble_banc_public": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 2,
          "stock": 1
        },
        "meuble_vitrine_honneur": {
          "entrees": { "planche": 3, "lingot_fer": 1 },
          "sortie": { "meuble_vitrine_honneur": 1 },
          "coefPrix": 140,
          "commerce": "scierie",
          "palier": 3,
          "commande": true
        },
        "faisselle": { "entrees": { "lait": 2 }, "sortie": { "faisselle": 1 }, "coefPrix": 140, "commerce": "fromagerie", "palier": 2 },
        "tomme_cave": {
          "entrees": { "faisselle": 2 },
          "sortie": { "tomme_cave": 1 },
          "coefPrix": 150,
          "commerce": "fromagerie",
          "palier": 2,
          "cave": 4,
          "stock": 2
        }
      },
      "EXCEPTIONS": {
        "paille": "La botteleuse (une machine, pas une recette) rend une paille par fibre : à une pièce l'unité, un prix ne descend pas sous une pièce."
      }
    },
    "PART": 30,
    "BOURSE": {
      "COMMUN": { "CASES": 24, "EMOJI": "🧰", "GARDE_COMPTE": 4 },
      "ACHATS": 1,
      "ACHATS_GARDES": 6,
      "BONHEUR": { "adore": 6, "aime": 3, "besoin": 4 },
      "BESOINS": {
        "vetement": ["gants_travail", "salopette", "chapeau_paille", "tablier", "bottes"],
        "meuble": [
          "meuble_chaise",
          "meuble_chevet",
          "meuble_table_basse",
          "meuble_tapis_1",
          "meuble_tapis_2",
          "meuble_tapis_3",
          "meuble_commode",
          "meuble_bibliotheque"
        ],
        "lit": ["meuble_lit_adulte"]
      },
      "PHRASES": [
        "Pour moi : {objet}, s'il te plaît.",
        "{objet} ! Juste ce qu'il me fallait.",
        "Je me fais plaisir : {objet}.",
        "Ça, je le prends : {objet}. Voilà les pièces."
      ]
    },
    "GARDE_MANGER": {
      "RESERVE": 3,
      "RESERVES": [0, 1, 2, 3, 5],
      "ENERGIE_MIN": 12,
      "PLACES_PLATS": { "boite": 1, "frigo": 4 },
      "JOURNAL": 7,
      "CUISINE": {
        "MAX": 2,
        "RECETTES": [
          "soupe_legumes",
          "ratatouille",
          "omelette",
          "omelette_champignons",
          "mayonnaise",
          "poisson_grille",
          "salade_tomates",
          "riz_au_lait",
          "gratin_patates",
          "quiche_epinards",
          "tarte_pommes",
          "tarte_fraises",
          "tarte_myrtilles",
          "pain_ail",
          "pain"
        ],
        "NOM": "La cuisine du village",
        "SANS": "Le garde-manger commun n'a pas de quoi faire un plat du menu.",
        "PHRASES": [
          "Je cuisine pour tout le village.",
          "Ce soir, on mange ensemble !",
          "Ça sent bon jusqu'à la place.",
          "Encore un plat pour le garde-manger."
        ]
      }
    },
    "FAMILLE_BATEAU": { "NIVEAU": 5, "ENFANTS_MAX": 2 },
    "DEPART": {
      "PHRASE": "Bienvenue sur Moon Bloom Village !",
      "PIECES": 450,
      "PLAT": "gratin_patates",
      "GRAINES": { "graine_carotte": 6 },
      "LARGEUR": 2,
      "SORTIE": 6,
      "HORS_COULOIR": 4,
      "CHAPITRES": [
        { "titre": "S'installer", "icone": "⛺" },
        { "titre": "Faire pousser", "icone": "🌱" },
        { "titre": "Le village", "icone": "🏘️" },
        { "titre": "Le port", "icone": "⚓" }
      ],
      "ETAPES": [
        { "id": "tente", "chapitre": 0, "icone": "⛺", "ligne": "Pose ta tente : c'est là que tu dormiras." },
        { "id": "ramasser", "chapitre": 0, "icone": "🪨", "ligne": "Ramasse 3 pierres et 3 morceaux de bois." },
        { "id": "atelier", "chapitre": 0, "icone": "🔨", "ligne": "Bâtis l'Atelier." },
        { "id": "houe", "chapitre": 0, "icone": "🛠️", "ligne": "Fabrique la houe à l'Atelier." },
        { "id": "labour", "chapitre": 0, "icone": "🟫", "ligne": "Laboure 3 cases d'herbe." },
        { "id": "semis", "chapitre": 0, "icone": "🌱", "ligne": "Sème une graine." },
        { "id": "arrosoir", "chapitre": 1, "icone": "💧", "ligne": "Fabrique le puits et l'arrosoir, pose le puits." },
        { "id": "arroser", "chapitre": 1, "icone": "💦", "ligne": "Remplis l'arrosoir au puits, arrose." },
        { "id": "dormir", "chapitre": 1, "icone": "🌙", "ligne": "Le soir, touche ta tente pour dormir : la plante pousse la nuit." },
        { "id": "recolte", "chapitre": 1, "icone": "🥕", "ligne": "Récolte ta première plante mûre." },
        { "id": "place", "chapitre": 2, "icone": "🪧", "ligne": "Pose le panneau du village : la place, où arrivent les villageois." },
        { "id": "murs", "chapitre": 2, "icone": "🧱", "ligne": "Ferme une pièce : des murs tout autour, une porte." },
        { "id": "lit", "chapitre": 2, "icone": "🛏️", "ligne": "Pose une paillasse dans la pièce." },
        { "id": "maison", "chapitre": 2, "icone": "🏠", "ligne": "Pose une boîte aux lettres dehors, contre la porte : la maison est libre." },
        { "id": "villageois", "chapitre": 2, "icone": "🧑‍🌾", "ligne": "Attends le premier villageois : il arrive sur la place, de jour." },
        { "id": "tache", "chapitre": 2, "icone": "📋", "ligne": "Donne-lui une tâche, sur sa fiche." },
        { "id": "comptoir", "chapitre": 3, "icone": "⚓", "ligne": "Construis le port, au bord de la mer : son ponton et sa halle." },
        { "id": "vendre", "chapitre": 3, "icone": "💰", "ligne": "Vends au comptoir du port : le seul moyen de gagner de l'argent." }
      ]
    },
    "SANS_RECIT": {
      "NOMS": [
        "Maurice",
        "Philomène",
        "Adèle",
        "Odile",
        "Achille",
        "Frida",
        "Basile",
        "Théo",
        "Garance",
        "Lise",
        "Fernand",
        "Céron",
        "Cadolon",
        "Le Gué",
        "Bois-Joli",
        "Les Genêts",
        "Les Mouettes",
        "Brumeval"
      ],
      "MOTS": ["calèche", "cocher", "hameau"],
      "NIVEAUX": {
        "ELEMENTS": { "veillee": null },
        "NOTES": {
          "9": "",
          "10": "Le plus haut niveau. Sur l'île, la veillée de pleine lune se tient d'elle-même, sans niveau : deux villageois et une place (le panneau du village, un puits ou une table de jardin) suffisent"
        }
      }
    },
    "MIGRATION": {
      "AMI": 2,
      "CADEAU": { "pieces": 300, "objets": { "boite_aux_lettres": 1, "planche": 30, "pierre": 20 } },
      "RETOUR": {
        "TITRE": "Bienvenue sur l'île à bâtir",
        "INTRO": "Ta ferme est intacte. Autour d'elle, l'île a changé :",
        "PORT": "Le port t'attend au bout du chemin de la ferme : on y vend tout, on y achète les graines, et le bac y passe tous les {periode} jours.",
        "VILLAGEOIS": "Des villageois débarquent du bac dès qu'une maison libre les attend : une pièce close, un lit, une boîte aux lettres contre sa porte.",
        "AMIS": "Tes amis d'avant viendront les premiers : {amis}.",
        "SANS_AMIS": "Tes voisins d'avant sont partis ; d'autres viendront par le bac.",
        "RENDU": "Tes commandes en cours et ce qui attendait d'être livré te sont rendus : {rendu}.",
        "SANS_RENDU": "Tu n'avais aucune commande en cours : rien n'est perdu.",
        "PRIX": "Les prix ont changé : ce qu'on fabrique se vend de {de} à {a} % plus cher que ses matières, et les villageois gardent {part} % de ce qu'ils produisent.",
        "CADEAU": "Un cadeau de bienvenue : {cadeau}.",
        "BOUTON": "Merci, au travail !"
      },
      "MONDE": {
        "INTRO": "Ce monde en ligne est passé sur l'île à bâtir. La ferme et le coffre commun sont intacts ; autour d'eux, l'île a changé :",
        "HORLOGE": "Le temps passe maintenant dans ce monde tant qu'un joueur au moins y est : la nuit vient seule à 22 h, et sans personne, il dort.",
        "ROLES": "Les rôles suivent ceux d'une île : tes amis jardiniers fabriquent maintenant à l'Atelier, et c'est toi qui attribues les tâches des villageois, décides des commerces, nommes l'île et agrandis le port (👥).",
        "ROLES_AMI": "Tu aides le propriétaire à faire grandir son village : ce que ton rôle permet suit maintenant celui d'une île (👥).",
        "SAUVEGARDE": "La ferme d'avant est gardée dans les sauvegardes du monde (👥 › 💾, « avant le passage sur l'île ») : tu peux y revenir.",
        "CADEAU": "Un cadeau de bienvenue est au coffre commun, pour tous : {cadeau}."
      },
      "CHRONIQUE": {
        "DEBUT": "La famille {famille} s'installe sur sa terre.",
        "VENTE": "Première vente de la ferme : le début des affaires.",
        "VOISINS": "Tu rencontres des voisins {lieu}.",
        "AMI": "Tu te lies d'amitié avec un voisin {lieu}.",
        "AMIS": "Tu te lies d'amitié avec {n} voisins {lieu}.",
        "BILAN": "Avant l'île : {chapitres}, le niveau {niveau} atteint.",
        "CHAPITRE": "un chapitre de la ferme franchi",
        "CHAPITRES": "{n} chapitres de la ferme franchis",
        "SANS_CHAPITRE": "le premier chapitre de la ferme en cours",
        "ILE": "Le port ouvre au bout du chemin : l'île est à bâtir."
      },
      "LIEUX": {
        "lande": "dans la lande",
        "prairie": "dans la prairie",
        "cote": "sur la côte",
        "foret": "dans la forêt",
        "montagne": "dans la montagne",
        "marais": "dans le marais",
        "*": "sur l'île"
      }
    },
    "EN_LIGNE": { "PARTIE_KO": 256, "DEHORS_KO": 64, "PAS_MS": 5000, "RETARD_PAS": 60 }
  },
  "TACHES": {
    "TRAVAIL": [[8, 11.5], [13.5, 16.5]],
    "ACTIONS": 8,
    "PAUSE": 1,
    "POSTE": 2,
    "CAUSE": 26,
    "ESSAI": 0.5,
    "RAYON": 28,
    "LISTE": {
      "champs": {
        "nom": "Les champs",
        "icone": "🌱",
        "outil": null,
        "PALIERS": { "outil": "houe" },
        "lieu": "champs",
        "geste": "arrose",
        "emoji": "🌱",
        "donne": "une parcelle récoltée, arrosée ou ressemée, au potager et dans la Serre",
        "SANS": "Il n'y a pas de parcelle labourée sur la ferme ni dans la Serre.",
        "PHRASES": ["Je m'occupe des champs.", "Ça pousse bien, cette année !", "Encore une rangée et je fais une pause."]
      },
      "betes": {
        "nom": "Les bêtes",
        "icone": "🐔",
        "outil": null,
        "lieu": "betes",
        "geste": "ramasse",
        "emoji": "🥚",
        "donne": "les poules nourries, les œufs pris, un mouton tondu, le lait et la laine pris",
        "SANS": "Il n'y a ni poulailler ni étable avec des bêtes.",
        "PHRASES": ["Je soigne les bêtes.", "Les poules ont bon appétit ce matin !", "Doucement, ma belle…"]
      },
      "verger": {
        "nom": "Le verger et les ruches",
        "icone": "🍎",
        "outil": null,
        "lieu": "verger",
        "geste": "ramasse",
        "emoji": "🍎",
        "donne": "un arbre en fruits cueilli, une ruche pleine récoltée",
        "SANS": "Il n'y a ni arbre fruitier planté ni ruche.",
        "PHRASES": ["Je surveille le verger.", "Les abeilles sont de bonne humeur !", "Ces fruits sentent bon !"]
      },
      "bois": {
        "nom": "Le bois",
        "icone": "🪵",
        "outil": "hache",
        "PALIERS": { "outil": "hache" },
        "lieu": "arbre",
        "geste": "hache",
        "emoji": "🪵",
        "donne": "un coup de hache sur un arbre ou un buisson de l'île, comme le joueur : son bois, et sa graine quand il tombe",
        "SANS": "Il n'y a plus d'arbre debout près de sa maison.",
        "PHRASES": ["Je coupe du bois.", "Attention, ça va tomber !", "Du bon bois bien sec, pour l'hiver."]
      },
      "pierre": {
        "nom": "La pierre et le minerai",
        "icone": "🪨",
        "outil": "pioche",
        "PALIERS": { "outil": "pioche" },
        "lieu": "rocher",
        "geste": "pioche",
        "emoji": "🪨",
        "donne": "un coup de pioche sur un rocher de l'île, comme le joueur : sa pierre (le minerai d'un gisement, si la pioche a son niveau)",
        "SANS": "Il n'y a plus de rocher près de sa maison.",
        "PHRASES": ["Je casse des cailloux.", "Il est coriace, celui-là !", "Encore quelques coups…"]
      },
      "peche": {
        "nom": "La pêche",
        "icone": "🎣",
        "outil": "canne",
        "lieu": "rive",
        "geste": "peche",
        "emoji": "🐟",
        "donne": "un lancer dans un lac ou la mer, depuis la rive la plus proche (le quota du jour du joueur)",
        "SANS": "Il n'y a ni lac ni mer où pêcher.",
        "PHRASES": ["Chut, ça mord !", "Le poisson se fait prier aujourd'hui.", "Rien de tel qu'une ligne à l'eau."]
      },
      "cueillette": {
        "nom": "La cueillette",
        "icone": "🫐",
        "outil": null,
        "lieu": "cueillette",
        "geste": "ramasse",
        "emoji": "🫐",
        "donne": "ce que l'île offre ce matin autour de sa maison : une baie, une branche, un caillou",
        "SANS": "L'île n'offre rien à cueillir ce matin.",
        "PHRASES": ["Je fais la cueillette.", "Les buissons sont pleins ce matin !", "Une pour le panier, une pour moi…"]
      },
      "fauchage": {
        "nom": "Le fauchage et la paille",
        "icone": "🌾",
        "outil": "faux",
        "PALIERS": { "outil": "faux" },
        "lieu": "herbe",
        "geste": "faux",
        "emoji": "🌾",
        "donne": "un coup de faux : FAUX.FIBRE fibre (une botteleuse posée en fait de la paille)",
        "SANS": "Il n'y a plus d'herbe haute à faucher sur l'île.",
        "PHRASES": ["Je fauche l'herbe haute.", "Ça fera de la bonne paille.", "Quel parfum, l'herbe coupée !"]
      },
      "cuisine": {
        "nom": "La cuisine",
        "icone": "🍲",
        "outil": null,
        "lieu": "cuisine",
        "geste": "cuisine",
        "emoji": "🍲",
        "donne": "une préparation lancée à la cuisinière ou au four",
        "RECETTES": ["soupe_legumes", "ratatouille", "omelette", "poisson_grille", "salade_tomates", "pain", "gratin_patates", "tarte_pommes"],
        "SANS": "Il faut une cuisinière ou un four dans le foyer.",
        "PHRASES": ["Je prépare à manger pour tout le monde.", "Ça mijote !", "Une pincée de sel, et voilà."]
      },
      "chaine": {
        "nom": "Conduire les machines",
        "icone": "🏭",
        "outil": null,
        "lieu": "machine",
        "geste": "ramasse",
        "emoji": "⚙️",
        "donne": "un tour des machines : il vide les chaînes, les alimente, les relance ; il verse le blé au Moulin, relance la fournée",
        "MOULIN": 10,
        "GARDE": 10,
        "FOURNEE": "pain",
        "SANS": "Il n'y a ni chaîne de production prête, ni Moulin, ni four sur la ferme.",
        "PHRASES": ["Je surveille les machines.", "Tout tourne rond !", "Encore une fournée et je vide la chaîne."]
      },
      "batir": {
        "nom": "Bâtir",
        "icone": "🧱",
        "outil": null,
        "lieu": "fantome",
        "geste": "ramasse",
        "emoji": "🧱",
        "donne": "un plan fantôme bâti : le bloc, ou de quoi le fabriquer, pris dans son sac et les coffres à 10 cases du plan",
        "SANS": "Il n'y a pas de plan à bâtir : pose-en en mode Construire (un bloc que tu n'as pas).",
        "PHRASES": ["Je bâtis ce qui est prévu.", "Un mur de plus !", "Pierre après pierre…"]
      }
    }
  },
  "ARTISANS": {
    "AMITIE": 2,
    "JOURS": 10,
    "LOTS": 3,
    "LOTS_MAX": 5,
    "ANCIENNETE": 20,
    "STOCK": 4,
    "BAC": 1,
    "FACON": 25,
    "FACON_MIN": 2,
    "COMMANDES": 3,
    "COMMANDE_JOURS": 7,
    "RESERVE": 40,
    "JOURNAL": 7,
    "ENSEIGNE": 2,
    "ENTRETIEN": 7,
    "COMPTOIR": "comptoir",
    "CAVE": 6,
    "PLAFOND": { "VILLAGEOIS": [1, 4, 6, 8, 10, 12], "PORT": [1, 2, 3, 3, 4, 5] },
    "EMOJI": "🏪",
    "PHRASES_COMPTOIR": ["Pour moi : {objet}, s'il te plaît.", "{objet} ! Voilà les pièces.", "Pour mon outil : {objet}, s'il te plaît."],
    "COMMERCES": {
      "forge": {
        "nom": "La forge",
        "un": "une forge",
        "icone": "⚒️",
        "metier": "forgeron",
        "tache": "pierre",
        "etabli": "enclume_foyer",
        "enseigne": "enseigne_forge",
        "LOCAL": { "etabli": "l'enclume et son foyer", "enseigne": "l'enseigne du forgeron" },
        "geste": "forge",
        "emoji": "🔨",
        "ou": "à l'enclume",
        "donne": "un lot à l'enclume : il fond un lingot, ou forge des clous, des charnières, une lame",
        "SANS": "Le local de la forge n'est plus complet : l'enclume et le foyer, le comptoir dans la pièce, l'enseigne dehors.",
        "ENVIE": [
          "J'aimerais bien ouvrir une forge… le minerai, je le connais.",
          "Une forge à moi, avec une enclume : j'y pense souvent.",
          "Tout ce minerai… j'aimerais le fondre moi-même, dans une forge."
        ],
        "PHRASES": ["Je bats le fer tant qu'il est chaud !", "Encore un lingot, et je forge des clous.", "Le foyer ronfle bien aujourd'hui."],
        "RECETTES": {
          "lingot_fer": { "entrees": { "minerai_fer": 4, "bois": 3 }, "sortie": { "lingot_fer": 1 }, "palier": 2 },
          "clous": { "entrees": { "lingot_fer": 1 }, "sortie": { "clous": 4 }, "palier": 2 },
          "charniere": { "entrees": { "lingot_fer": 1 }, "sortie": { "charniere": 2 }, "palier": 3 },
          "lame": { "entrees": { "lingot_fer": 1, "bois": 1 }, "sortie": { "lame": 1 }, "palier": 2 },
          "lingot_cuivre": { "entrees": { "minerai_cuivre": 4, "bois": 3 }, "sortie": { "lingot_cuivre": 1 }, "palier": 3 },
          "lingot_or": { "entrees": { "minerai_or": 4, "bois": 4 }, "sortie": { "lingot_or": 1 }, "palier": 4 }
        },
        "CLIENTS": { "lame": "outil" }
      },
      "scierie": {
        "nom": "La scierie",
        "un": "une scierie",
        "icone": "🪚",
        "metier": "menuisier",
        "tache": "bois",
        "etabli": "scie_long",
        "enseigne": "enseigne_scierie",
        "LOCAL": { "etabli": "la scie de long et l'établi", "enseigne": "l'enseigne du menuisier" },
        "geste": "scie",
        "emoji": "🪚",
        "ou": "à l'établi",
        "donne": "un lot à l'établi : il scie des planches, ou fait un meuble (pour le comptoir, ou commandé)",
        "SANS": "Le local de la scierie n'est plus complet : la scie de long et l'établi, le comptoir dans la pièce, l'enseigne dehors.",
        "ENVIE": [
          "Tout ce bois… j'en ferais bien des planches, et des meubles, dans une scierie.",
          "Une scierie à moi, avec un établi : une chaise, une table, un lit…",
          "J'aimerais tant ouvrir une scierie : le bois, je le connais."
        ],
        "PHRASES": ["Une planche droite, une !", "Ce chêne fera une belle table.", "Ça sent bon la sciure, ici."],
        "RECETTES": { "planches": { "entrees": { "bois": 4 }, "sortie": { "planche": 2 }, "palier": 2 } },
        "CLIENTS": {
          "meuble_chaise": "maison",
          "meuble_chevet": "maison",
          "meuble_table_basse": "maison",
          "meuble_tapis_1": "maison",
          "meuble_tapis_2": "maison",
          "meuble_tapis_3": "maison",
          "meuble_commode": "maison",
          "meuble_bibliotheque": "maison"
        }
      },
      "boulangerie": {
        "nom": "La boulangerie",
        "un": "une boulangerie",
        "icone": "🥖",
        "metier": "boulanger",
        "tache": "champs",
        "etabli": "four_boulanger",
        "enseigne": "enseigne_boulangerie",
        "LOCAL": { "etabli": "le four à bois et l'étal à pains", "enseigne": "l'enseigne du boulanger" },
        "geste": "cuisine",
        "emoji": "🍞",
        "ou": "au four à bois",
        "donne": "une fournée au four à bois : deux pains, une tarte, un pain d'épices",
        "SANS": "Le local de la boulangerie n'est plus complet : le four à bois, le comptoir dans la pièce, l'enseigne dehors.",
        "ENVIE": [
          "Tout ce blé… j'en ferais bien du pain, dans un four à bois.",
          "Une boulangerie à moi : l'odeur du pain chaud dès le matin !",
          "J'aimerais ouvrir une boulangerie, pour nourrir tout le village."
        ],
        "PHRASES": ["Le four est chaud : la fournée arrive !", "Du bon pain pour tout le village.", "Encore une tarte, et je souffle un peu."],
        "RECETTES": {
          "pain": { "entrees": { "farine": 5 }, "sortie": { "pain": 2 }, "palier": 2, "stock": 6 },
          "tarte_pommes": { "entrees": { "farine": 2, "pomme": 3, "oeuf": 1 }, "sortie": { "tarte_pommes": 1 }, "palier": 2, "stock": 2 },
          "tarte_myrtilles": { "entrees": { "farine": 2, "myrtille": 4, "sucre": 1 }, "sortie": { "tarte_myrtilles": 1 }, "palier": 3, "stock": 2 },
          "tarte_fraises": { "entrees": { "farine": 2, "fraise": 3, "oeuf": 1 }, "sortie": { "tarte_fraises": 1 }, "palier": 3, "stock": 2 },
          "pain_epices": { "entrees": { "farine": 2, "miel": 1, "epices": 1 }, "sortie": { "pain_epices": 1 }, "palier": 4, "stock": 2 }
        },
        "CLIENTS": { "pain": "repas" }
      },
      "fromagerie": {
        "nom": "La fromagerie",
        "un": "une fromagerie",
        "icone": "🧀",
        "metier": "fromager",
        "tache": "betes",
        "etabli": "cave_affinage",
        "enseigne": "enseigne_fromagerie",
        "LOCAL": { "etabli": "la cave d'affinage", "enseigne": "l'enseigne du fromager" },
        "geste": "ramasse",
        "emoji": "🧀",
        "ou": "à la cave",
        "donne": "un lot au chaudron : il caille du lait en faisselles, ou met une tomme en cave",
        "SANS": "Le local de la fromagerie n'est plus complet : la cave d'affinage, le comptoir dans la pièce, l'enseigne dehors.",
        "ENVIE": [
          "Tout ce lait… j'en ferais bien des fromages, dans une cave à moi.",
          "Une fromagerie, avec ses meules qui s'affinent en cave : j'y pense souvent.",
          "J'aimerais ouvrir une fromagerie : le lait, je le connais."
        ],
        "PHRASES": ["Une tomme de plus en cave !", "Il faut les retourner chaque jour, mes meules.", "Le caillé prend bien ce matin."],
        "RECETTES": {},
        "CLIENTS": { "faisselle": "repas" }
      },
      "mercerie": {
        "nom": "La mercerie",
        "un": "une mercerie",
        "icone": "🧶",
        "metier": "mercier",
        "tache": "betes",
        "etabli": "rouet_metier",
        "enseigne": "enseigne_mercerie",
        "LOCAL": { "etabli": "le rouet et le métier à tisser", "enseigne": "l'enseigne de la mercerie" },
        "geste": "filer",
        "emoji": "🧶",
        "ou": "au rouet et au métier",
        "donne": "un lot au rouet ou au métier : il file la laine, tisse le fil, coud un vêtement (teint s'il a un colorant) ou un tapis",
        "SANS": "Le local de la mercerie n'est plus complet : le rouet et le métier à tisser, le comptoir dans la pièce, l'enseigne dehors.",
        "ENVIE": [
          "Toute cette laine… j'aimerais la filer moi-même, dans une mercerie.",
          "Un rouet, un métier à tisser, un comptoir : une mercerie à moi, j'y pense souvent.",
          "Je tonds les moutons ; je voudrais aussi coudre les tabliers du village."
        ],
        "PHRASES": [
          "Le rouet tourne, le fil vient tout seul.",
          "Encore une pièce de tissu, et je couds une paire de gants.",
          "Une belle laine, bien filée !"
        ],
        "PHRASES_COMPTOIR": ["Pour moi : {objet}, s'il te plaît.", "{objet} ! Voilà les pièces.", "Pour le travail : {objet}, s'il te plaît."],
        "RECETTES": {
          "gants_travail": { "entrees": { "tissu": 1 }, "sortie": { "gants_travail": 1 }, "palier": 2, "etape": "coudre", "teinte": true },
          "salopette": { "entrees": { "tissu": 2, "lingot_fer": 1 }, "sortie": { "salopette": 1 }, "palier": 3, "etape": "coudre", "teinte": true },
          "tissu": { "entrees": { "fil": 2 }, "sortie": { "tissu": 1 }, "palier": 2, "etape": "tisser" },
          "fil": { "entrees": { "laine": 2 }, "sortie": { "fil": 2 }, "palier": 2, "etape": "filer" },
          "tablier": { "entrees": { "fibre": 8 }, "sortie": { "tablier": 1 }, "palier": 2, "etape": "coudre", "teinte": true },
          "meuble_tapis_2": { "entrees": { "tissu": 2, "colorant_rouge": 1 }, "sortie": { "meuble_tapis_2": 1 }, "palier": 3, "etape": "coudre" },
          "meuble_tapis_3": { "entrees": { "tissu": 2, "colorant_bleu": 1 }, "sortie": { "meuble_tapis_3": 1 }, "palier": 3, "etape": "coudre" },
          "meuble_tapis_long": { "entrees": { "tissu": 2, "fibre": 2 }, "sortie": { "meuble_tapis_long": 1 }, "palier": 3, "etape": "coudre" },
          "meuble_tapis_frange": { "entrees": { "tissu": 2, "fibre": 2 }, "sortie": { "meuble_tapis_frange": 1 }, "palier": 3, "etape": "coudre" },
          "meuble_tapis_brode": { "entrees": { "tissu": 2, "fil": 2 }, "sortie": { "meuble_tapis_brode": 1 }, "palier": 3, "etape": "coudre" },
          "meuble_paillasson": { "entrees": { "fibre": 3 }, "sortie": { "meuble_paillasson": 1 }, "palier": 2, "etape": "coudre" }
        },
        "DEUX": { "VILLAGEOIS": 6, "TITULAIRE": ["filer", "tisser"], "SECOND": ["coudre"] }
      },
      "epicerie": {
        "nom": "L'épicerie",
        "un": "une épicerie",
        "icone": "🫙",
        "metier": "épicier",
        "tache": "cueillette",
        "etabli": "etabli_epicerie",
        "enseigne": "enseigne_epicerie",
        "LOCAL": { "etabli": "l'établi et les rayons de l'épicerie", "enseigne": "l'enseigne de l'épicier" },
        "geste": "cuisine",
        "emoji": "🫙",
        "ou": "à l'établi",
        "donne": "un lot à l'établi : il presse l'huile, met des légumes en bocal, fait la crème de marrons",
        "SANS": "Le local de l'épicerie n'est plus complet : l'établi et ses rayons, le comptoir dans la pièce, l'enseigne dehors.",
        "ENVIE": [
          "Tout ce que je cueille… j'en ferais bien des bocaux, dans une épicerie à moi.",
          "Une épicerie, avec du sucre et des épices venus d'ailleurs : j'y pense souvent.",
          "J'aimerais ouvrir une épicerie : des rayons pleins, et tout le village qui passe."
        ],
        "PHRASES": ["Un bocal de plus sur le rayon !", "Ces marrons feront une crème bien douce.", "Ça sent bon les épices, ici."],
        "PHRASES_COMPTOIR": ["Pour moi : {objet}, s'il te plaît.", "{objet} ! Voilà les pièces.", "Pour mon garde-manger : {objet}, s'il te plaît."],
        "TOUJOURS": ["sucre", "epices"],
        "TOUJOURS_DIT": "du sucre et des épices",
        "RECETTES": {
          "huile": { "entrees": { "graine_tournesol": 3 }, "sortie": { "huile": 1 }, "palier": 2 },
          "bocal_legumes": {
            "entrees": {},
            "auChoix": {
              "n": 4,
              "parmi": ["carotte", "patate", "tomate", "courgette", "aubergine", "oignon", "poivron", "epinard", "ail_ours", "salicorne"]
            },
            "sortie": { "bocal_legumes": 1 },
            "palier": 2,
            "stock": 3
          },
          "creme_marrons": { "entrees": { "chataigne": 4, "sucre": 1 }, "sortie": { "creme_marrons": 1 }, "palier": 3, "stock": 3 }
        },
        "CLIENTS": { "bocal_legumes": "repas", "creme_marrons": "repas" }
      }
    },
    "TEINTURE": {
      "COEF": 145,
      "CORPS": ["salopette", "tablier"],
      "COULEURS": {
        "rouge": { "colorant": "colorant_rouge", "nom": "rouge", "tissu": "rouge", "palette": "tissu_rouge", "point": "#c0564e" },
        "orange": { "colorant": "colorant_orange", "nom": "orange", "tissu": "orange", "palette": null, "point": "#e8862e" },
        "jaune": { "colorant": "colorant_jaune", "nom": "jaune", "tissu": "jaune", "palette": "tissu_moutarde", "point": "#dcb850" },
        "vert": { "colorant": "colorant_vert", "nom": "vert", "tissu": "vert", "palette": "tissu_vert", "point": "#70a86e" },
        "bleu": { "colorant": "colorant_bleu", "nom": "bleu", "tissu": "ciel", "palette": "tissu_bleu", "point": "#6a8ec4" },
        "violet": { "colorant": "colorant_violet", "nom": "violet", "tissu": "lilas", "palette": null, "point": "#9c6ed6" }
      }
    }
  },
  "TRAITS": {
    "NOMBRE": [2, 3],
    "TROIS": 0.5,
    "DECOUVERTE": { "VU": 3, "DIT": 2 },
    "PAROLE": {
      "CHANCE": 0.3,
      "REPLIQUE": 0.3,
      "POSTE": {
        "aime": [
          "Ce travail-là, c'est tout à fait pour moi !",
          "Je suis bien, à ce poste. Merci de me l'avoir confié.",
          "Je ne vois pas le temps passer, ici."
        ],
        "boude": [
          "Ce n'est pas mon travail préféré… mais je m'y mets.",
          "Bon. Il faut bien que quelqu'un le fasse !",
          "J'aurais préféré autre chose, mais ça ira."
        ]
      }
    },
    "POSTES": { "AIME": 6, "BOUDE": 3 },
    "ACCORD": { "GAIN": 1, "MAX": 2 },
    "ACCORDS": [
      ["matinal", "matinal"],
      ["matinal", "travailleur"],
      ["couche_tard", "couche_tard"],
      ["couche_tard", "reveur"],
      ["bavard", "bavard"],
      ["bavard", "taquin"],
      ["bavard", "curieux"],
      ["reserve", "reveur"],
      ["reserve", "soigneux"],
      ["travailleur", "soigneux"],
      ["flaneur", "reveur"],
      ["flaneur", "gourmand"],
      ["casanier", "casanier"],
      ["casanier", "gourmand"],
      ["curieux", "curieux"],
      ["gourmand", "gourmand"],
      ["taquin", "taquin"]
    ],
    "LISTE": {
      "matinal": {
        "nom": ["matinale", "matinal"],
        "icone": "🌅",
        "oppose": "couche_tard",
        "dit": "dehors avant tout le monde, au petit matin",
        "HORAIRE": { "LEVER": -0.5, "SORTIE": -1, "SOUPER": -0.25, "VEILLEE": -0.5, "COUCHER": -0.75 },
        "POSTE": { "champs": "aime", "cuisine": "boude" },
        "SIGNE": { "etats": ["dehors", "flaner", "travail"], "heures": [[6, 7.5]] },
        "PROPOS": { "meteo_brume": 2 },
        "PHRASES": [
          "Je suis dehors avant le coq, moi. C'est le meilleur moment de la journée !",
          "À l'aube, l'île est toute à moi : la rosée, le silence…",
          "Tôt levé{e}, tôt couché{e} : c'est ma devise.",
          "Tu as vu le soleil se lever, ce matin ? Non ? Dommage !"
        ]
      },
      "couche_tard": {
        "nom": ["couche-tard", "couche-tard"],
        "icone": "🌙",
        "oppose": "matinal",
        "dit": "encore à table quand les autres sont rentrés",
        "HORAIRE": { "LEVER": 0.5, "SORTIE": 0.5, "SOUPER": 0.5, "VEILLEE": 0.75, "COUCHER": 0.5 },
        "SOIR": 2,
        "POSTE": { "peche": "aime", "champs": "boude" },
        "SIGNE": { "etats": ["repas"], "heures": [[20, 22]] },
        "PROPOS": { "lune_*": 2 },
        "PHRASES": [
          "Le matin, ne me parle pas avant mon café…",
          "Le soir, je suis bien plus réveillé{e} que le matin !",
          "Je regarde les étoiles bien après que tout le monde dort.",
          "Encore une petite veillée, et au lit. Enfin… peut-être."
        ]
      },
      "bavard": {
        "nom": ["bavarde", "bavard"],
        "icone": "💬",
        "oppose": "reserve",
        "dit": "toujours en train de causer avec quelqu'un",
        "BUTS": { "visite": 1.5, "rdv": 1.6 },
        "PAROLE": { "PART": 2 },
        "SCENE": { "CAUSE": 1.6, "EMOJI": "😄" },
        "POSTE": { "betes": "aime", "peche": "boude" },
        "SIGNE": { "buts": ["visite", "rdv", "promenade", "banc"] },
        "PROPOS": { "village_ami": 2, "village_voisin": 2, "voisin": 2, "lien_ami": 2, "visite_recue": 2, "visite_faite": 2 },
        "PHRASES": [
          "Tu sais la dernière ? Non ? Alors écoute bien…",
          "Je parlerais des heures, moi. D'ailleurs, je parle des heures !",
          "Ici, tout le monde se connaît. Un peu grâce à moi !",
          "J'ai croisé tout le village ce matin, et j'ai causé avec chacun."
        ],
        "REPLIQUES": [
          ["{prenom} ! Tu ne devineras jamais ce que j'ai vu ce matin…", "Raconte, raconte !"],
          ["Attends, je ne t'ai pas tout dit !", "Toujours une histoire, toi !"],
          ["Tu as cinq minutes ? Enfin… dix ?", "Pour toi, toujours."]
        ]
      },
      "reserve": {
        "nom": ["réservée", "réservé"],
        "icone": "🤫",
        "oppose": "bavard",
        "dit": "souvent seul{e}, un peu à l'écart",
        "BUTS": { "visite": 0.6, "rdv": 0.5, "voir": 1.5, "eau": 1.3 },
        "PAROLE": { "PART": 0.4, "BREF": true },
        "SCENE": { "CAUSE": 0.6 },
        "POSTE": { "peche": "aime", "cuisine": "boude" },
        "SIGNE": { "buts": ["eau", "jardin", "betes", "ouvrage"] },
        "PHRASES": [
          "Je parle peu. Mais j'écoute beaucoup.",
          "Le calme me va bien.",
          "… Bonjour. Belle journée, oui.",
          "Pas besoin de mots pour être bien ensemble."
        ],
        "REPLIQUES": [
          ["Bonjour, {prenom}.", "Toujours aussi discret{e} !"],
          ["…", "Toi, tu es dans tes pensées."],
          ["Hm. Belle journée.", "Oui, très belle !"]
        ]
      },
      "travailleur": {
        "nom": ["travailleuse", "travailleur"],
        "icone": "💪",
        "oppose": "flaneur",
        "dit": "à son poste avant et après les autres",
        "HORAIRE": { "SORTIE": -0.25 },
        "FLANER": [-0.1, -0.15],
        "TRAVAIL": { "DEBUT": -0.5, "FIN": 0.5, "PAUSE": -1 },
        "POSTE": { "bois": "aime", "cueillette": "boude" },
        "SIGNE": { "etats": ["travail"], "heures": [[7.5, 8], [16.5, 17]] },
        "PHRASES": [
          "Une journée sans ouvrage, c'est une journée perdue !",
          "J'aime quand le travail est bien fait. Et fini avant l'heure !",
          "Je me mets au travail avant les autres : j'aime prendre de l'avance."
        ]
      },
      "flaneur": {
        "nom": ["flâneuse", "flâneur"],
        "icone": "🌿",
        "oppose": "travailleur",
        "dit": "à flâner sur un banc ou sur la place",
        "HORAIRE": { "SORTIE": 0.25 },
        "FLANER": [0.2, 0.2],
        "TRAVAIL": { "PAUSE": 1 },
        "BUTS": { "banc": 1.6, "promenade": 1.5 },
        "POSTE": { "cueillette": "aime", "pierre": "boude" },
        "SIGNE": { "etats": ["flaner"] },
        "PHRASES": [
          "Rien ne presse : l'île ne va pas s'envoler.",
          "Un banc, un rayon de soleil… que demander de plus ?",
          "Je prends le temps de regarder. Le travail attendra un peu."
        ]
      },
      "casanier": {
        "nom": ["casanière", "casanier"],
        "icone": "🏠",
        "oppose": "curieux",
        "dit": "chez soi en pleine journée",
        "HORAIRE": { "VEILLEE": -0.25 },
        "CHEZ_LUI": 0.3,
        "BUTS": { "voir": 0.4, "port": 0, "promenade": 0.6 },
        "POSTE": { "cuisine": "aime", "cueillette": "boude" },
        "SIGNE": { "etats": ["rentrer"], "heures": [[8, 18]] },
        "PROPOS": { "foyer": 2, "voisin": 2, "ferme_maison": 1.5 },
        "PHRASES": [
          "On n'est jamais si bien que chez soi.",
          "Ma maison, c'est mon petit monde. J'y suis bien.",
          "Sortir ? Oui… mais pas trop loin de ma porte."
        ]
      },
      "curieux": {
        "nom": ["curieuse", "curieux"],
        "icone": "🔎",
        "oppose": "casanier",
        "dit": "à regarder partout : le jardin, les bêtes, ce qu'on bâtit",
        "BUTS": { "voir": 2.2, "port": 3 },
        "POSTE": { "cueillette": "aime", "cuisine": "boude" },
        "SIGNE": { "buts": ["jardin", "betes", "ouvrage", "port"] },
        "PROPOS": { "ferme_maison": 2, "port_bac": 3, "village_nouveau": 3 },
        "PHRASES": [
          "Qu'est-ce que tu bâtis, là ? Raconte-moi tout !",
          "Je suis allé{e} voir ce qu'il y a derrière les arbres.",
          "Le bac amène toujours des nouvelles. J'adore ça !",
          "Je veux tout voir de l'île : chaque coin, chaque bête."
        ],
        "REPLIQUES": [
          ["{prenom}, tu as vu ce qu'on bâtit près du puits ?", "Pas encore ! Montre-moi."],
          ["Qu'est-ce que tu fais de beau, {prenom} ?", "Rien de bien neuf, curieux{e} !"]
        ]
      },
      "gourmand": {
        "nom": ["gourmande", "gourmand"],
        "icone": "🍰",
        "dit": "à table avant les autres",
        "HORAIRE": { "MIDI": -0.5, "REPRISE": 0.25 },
        "POSTE": { "cuisine": "aime", "fauchage": "boude" },
        "SIGNE": { "etats": ["repas"], "heures": [[11.5, 12]] },
        "PROPOS": { "gout_connu": 3, "ferme_cultures": 2, "ferme_poules": 2, "cadeau_merci": 2 },
        "PHRASES": [
          "Je rêve d'un bon plat : {plat}, rien que d'y penser…",
          "Tu sens ? Quelqu'un cuisine quelque part. Miam !",
          "Le meilleur moment de la journée ? Le repas, bien sûr !",
          "Si tu fais {plat}, garde-m'en une part !"
        ],
        "REPLIQUES": [
          ["Ça sent bon chez toi, {prenom}. Tu cuisines quoi ?", "Viens goûter, si tu veux !"],
          ["Tu as déjà mangé ? Moi, j'ai encore faim.", "Toi, alors !"]
        ]
      },
      "reveur": {
        "nom": ["rêveuse", "rêveur"],
        "icone": "☁️",
        "dit": "le nez dans les nuages",
        "FLANER": [0.1, 0.15],
        "BUTS": { "voir": 1.4 },
        "POSTE": { "verger": "aime", "pierre": "boude" },
        "PROPOS": { "lune_*": 3, "meteo_*": 2, "mois": 2 },
        "PHRASES": [
          "Tu crois que les nuages ont des noms ?",
          "Parfois, je regarde la mer et j'oublie l'heure.",
          "La nuit, la lune a l'air de veiller sur l'île."
        ]
      },
      "soigneux": {
        "nom": ["soigneuse", "soigneux"],
        "icone": "🧹",
        "dit": "attentif à tout ce qui l'entoure",
        "POSTE": { "betes": "aime", "bois": "boude" },
        "PROPOS": { "ferme_cultures": 2, "ferme_maison": 2, "ferme_verger": 2 },
        "PHRASES": [
          "Chaque chose à sa place, et l'île est plus belle.",
          "J'ai rangé mes outils trois fois ce matin. Bien rangés !",
          "Un travail soigné, ça se voit de loin."
        ]
      },
      "taquin": {
        "nom": ["taquine", "taquin"],
        "icone": "😜",
        "dit": "toujours une blague en réserve",
        "SCENE": { "CAUSE": 1.2, "EMOJI": "😜" },
        "POSTE": { "fauchage": "aime", "verger": "boude" },
        "PROPOS": { "village_ami": 2, "village_collegue": 2 },
        "PHRASES": [
          "Attention, une abeille ! … Mais non, je te taquine.",
          "Les autres disent que je suis taquin{e}. Moi ? Jamais !",
          "Tu cours toujours partout ! Tu vas finir par t'envoler."
        ],
        "REPLIQUES": [
          ["Tiens, {prenom} ! Tu t'es coiffé{e} avec un râteau ?", "Très drôle…"],
          ["Je t'ai vu{e} bâiller au travail !", "Même pas vrai !"],
          ["{prenom}, tu as un brin d'herbe dans les cheveux. Ha, non !", "Toi alors !"]
        ]
      }
    }
  },
  "PORT": {
    "NOM": "Le port",
    "ICONE": "⚓",
    "NIVEAU_DEPART": 1,
    "PORTEE": 3,
    "HEURES": [6, 21],
    "ELEMENT": {
      "nom": "Le port",
      "icone": "⚓",
      "note": "sa halle sur la rive, une fois le village fondé : vends-y tes récoltes ; le bac passe prendre les caisses et apporte des commandes"
    },
    "PLAN": {
      "QUAI": 12,
      "LARGEUR": 2,
      "EAU": 3,
      "HALLE": [6, 4],
      "FERME": 80,
      "LOIN": 100,
      "HAMEAU": 26,
      "LIEUX": 12,
      "PRIX_MAX": 2400,
      "PAS": 2,
      "ESSAIS": 8
    },
    "NIVEAUX": [
      { "quai": 8, "ajoute": ["halle", "comptoir", "balance", "cale", "panneau", "lanternes"] },
      { "quai": 9, "ajoute": ["caisses"], "prix": { "pieces": 1800 } },
      { "quai": 10, "ajoute": ["tonneaux", "mat"], "prix": { "pieces": 5000 } },
      { "quai": 11, "ajoute": ["caisses_terre"], "prix": { "pieces": 11000 } },
      { "quai": 12, "ajoute": ["tonneaux_terre"], "prix": { "pieces": 24000 } }
    ],
    "BAC": {
      "PERIODE": 3,
      "HEURES": [9, 17],
      "RATTRAPAGE": 3,
      "CAISSE": 12,
      "CAISSES_MAX": 4,
      "ARRIVEE_S": 7,
      "QUOTIDIEN": 5,
      "VOILIER": { "APPROCHE": 1, "LARGE": 18, "VIRAGE": 0.25 },
      "VOLUMES": {
        "bois": 2,
        "planche": 2,
        "pierre": 3,
        "minerai_fer": 3,
        "minerai_cuivre": 3,
        "minerai_or": 3,
        "minerai_platine": 3,
        "lingot_fer": 3,
        "lingot_cuivre": 3,
        "lingot_or": 3,
        "lingot_platine": 3,
        "bloc_silo": 4,
        "pierre_angle": 3
      }
    },
    "HEBDO": {
      "SORTES": [3, 5],
      "VALEUR": [100, 600],
      "ECART": 20,
      "QUANTITE": 60,
      "PAIEMENT": 2,
      "XP": 100,
      "BASE": ["bois", "pierre", "planche", "fibre"]
    },
    "TOURISTES": {
      "PALIERS": [
        { "des": 0, "n": 0.5, "budget": [15, 25] },
        { "des": 20, "n": 1, "budget": [20, 35] },
        { "des": 40, "n": 2, "budget": [25, 45] },
        { "des": 60, "n": 3, "budget": [30, 55] },
        { "des": 80, "n": 4, "budget": [35, 65] },
        { "des": 95, "n": 5, "budget": [40, 80] }
      ],
      "WEEKEND": 1,
      "ARRIVEE": 9.25,
      "ECART": 0.2,
      "COMMERCES": [1, 3],
      "VISITE": 0.75,
      "RETOUR": 16,
      "PAROLES": [
        "Quelle jolie île !",
        "On m'avait dit que c'était charmant ici.",
        "Je rapporte un souvenir à la maison.",
        "Le voilier repart à 17 h, je ne dois pas le rater.",
        "Vos artisans font de belles choses !",
        "Quel calme, ça repose."
      ]
    }
  },
  "VOCATIONS": {
    "village": {
      "nom": "Un village convivial",
      "icone": "🎉",
      "texte": "Des fêtes, des projets faits ensemble, des repas partagés et une jolie place rendent le village convivial.",
      "PALIERS": [
        {
          "score": 20,
          "nom": "Des voisins qui se saluent",
          "icone": "👋",
          "debloque": ["plan:banc_pierre", "plan:lanterne_papier", "projet:kiosque"]
        },
        {
          "score": 50,
          "nom": "Un village en fête",
          "icone": "🎉",
          "debloque": ["fete:seconde", "plan:table_rondins", "plan:banc_rondins", "projet:fontaine"]
        },
        {
          "score": 90,
          "nom": "Un village accueillant",
          "icone": "🤝",
          "debloque": ["arrivee:lien", "plan:pergola", "plan:jardiniere_pierre", "projet:four"]
        },
        {
          "score": 140,
          "nom": "Un village où il fait bon vivre",
          "icone": "🌟",
          "debloque": ["enseigne:couleurs", "plan:chaise_peinte", "plan:bassin", "plan:jarre_coquillages"]
        }
      ],
      "CAUSES": {
        "bonheur": { "nom": "Le bonheur des villageois", "icone": "😊", "BASE": 40, "PAR": 2, "MAX": 25 },
        "ami": { "nom": "Des amis entre eux", "icone": "🤝", "POINTS": 2, "MAX": 30 },
        "proche": { "nom": "Des proches", "icone": "💞", "POINTS": 4, "MAX": 30 },
        "fete": { "nom": "Les fêtes tenues", "icone": "🎉", "POINTS": 6, "MAX": 60 },
        "projet": { "nom": "Les projets finis", "icone": "🏗️", "POINTS": 10, "MAX": 60 },
        "repas": { "nom": "Les repas partagés", "icone": "🍽️", "POINTS": 2, "MAX": 20 },
        "decor": { "nom": "Le décor de la place", "icone": "🌷", "POINTS": 1, "MAX": 25 }
      },
      "DECOR": {
        "RAYON": 7,
        "CENTRES": ["panneau_village", "puits"],
        "SORTES": {
          "banc_": 1,
          "chaise_": 1,
          "table_jardin": 1,
          "table_rondins": 1,
          "lanterne_papier": 2,
          "candelabre": 2,
          "bac_": 1,
          "massif_": 1,
          "rosier_": 1,
          "guirlande_": 1,
          "pergola": 2,
          "jardiniere_pierre": 1,
          "jarre_coquillages": 1,
          "bassin": 2,
          "fontaine_": 3,
          "ornement_": 2,
          "lavoir": 4,
          "kiosque": 4,
          "four_commun": 4
        }
      },
      "ARRIVEE_LIEN": { "PARENT": 0.3, "AMI": 50, "PROCHE": 80 },
      "ENSEIGNES": [{ "id": "or", "nom": "lettres dorées", "texte": "#e2b04a" }, { "id": "lune", "nom": "lettres de lune", "texte": "#cfd8ff" }],
      "FETES": {
        "PAR_MOIS": 1,
        "JOURS_MAX": 40,
        "DEBUT": 17,
        "FIN": 21,
        "VEILLEE": [19.75, 21],
        "VEILLEE_MIN": 2,
        "PLATS": { "PAR": 2, "MIN": 2 },
        "BONHEUR": 6,
        "VARIETE": 3,
        "ANNONCE": 3,
        "NOMS": {
          "mois": ["🎉", "La fête du village"],
          "pleine_lune": ["🌕", "La veillée de pleine lune"],
          "ouverture": ["🎊", "La fête de l'ouverture"]
        },
        "LUMIERES": { "teinte": 16757350, "alpha": 1, "rayon": 60 }
      },
      "PROJETS": {
        "ORDRE": ["place", "jardin", "lavoir", "kiosque", "fontaine", "four", "paver_place", "allees", "trottoirs"],
        "SORTES": {
          "place": {
            "nom": "Aménager la place",
            "icone": "🪑",
            "journees": 2,
            "texte": "Des bancs, des bacs de fleurs, une table et un réverbère, pour se retrouver le soir sur la place.",
            "besoin": { "bois": 20, "pierre": 15, "fibre": 10 },
            "donne": { "banc_jardin": 2, "bac_rond": 2, "table_jardin": 1, "chaise_jardin": 4, "candelabre": 1 }
          },
          "jardin": {
            "nom": "Un jardin partagé",
            "icone": "🌷",
            "journees": 2,
            "texte": "Une pergola, des jardinières et un banc de rondins, que tout le village soigne ensemble.",
            "besoin": { "bois": 15, "pierre": 10, "fibre": 15 },
            "donne": { "pergola": 1, "bac_long": 2, "jardiniere_pierre": 1, "banc_rondins": 1 }
          },
          "lavoir": {
            "nom": "Le lavoir",
            "icone": "🧺",
            "journees": 4,
            "bloc": "lavoir",
            "texte": "Un bassin de pierre sous un toit de bois, où l'on se retrouve pour laver et bavarder.",
            "besoin": { "pierre": 30, "planche": 12, "bois": 10 }
          },
          "kiosque": {
            "nom": "Le kiosque",
            "icone": "🎵",
            "journees": 3,
            "bloc": "kiosque",
            "palier": "projet:kiosque",
            "texte": "Un kiosque de bois sur une estrade de pierre, au cœur de la place : on y danse les soirs de fête.",
            "besoin": { "planche": 24, "pierre": 12, "lingot_fer": 2 }
          },
          "fontaine": {
            "nom": "La fontaine du village",
            "icone": "⛲",
            "journees": 4,
            "bloc": "fontaine_village",
            "palier": "projet:fontaine",
            "texte": "Une grande fontaine à quatre goulots, où l'on vient puiser et causer.",
            "besoin": { "pierre": 40, "lingot_cuivre": 2, "planche": 4 }
          },
          "four": {
            "nom": "Le four commun",
            "icone": "🔥",
            "journees": 5,
            "bloc": "four_commun",
            "palier": "projet:four",
            "texte": "Un four à pain de pierre sous son auvent, que le village allume pour les fêtes.",
            "besoin": { "pierre": 36, "bois": 20, "planche": 8 }
          },
          "paver_place": {
            "nom": "Paver la place",
            "icone": "🧱",
            "journees": 3,
            "texte": "Des pavés taillés pour la place : on les pose au pinceau, chacun bordé d'une petite bordure sur l'herbe.",
            "besoin": { "pierre": 60, "bois": 10 },
            "donne": { "pave": 120 }
          },
          "allees": {
            "nom": "Des allées pavées",
            "icone": "🛤",
            "journees": 3,
            "apres": "paver_place",
            "texte": "Encore des pavés, pour relier la place aux maisons et aux commerces par de belles allées.",
            "besoin": { "pierre": 60 },
            "donne": { "pave": 120 }
          },
          "trottoirs": {
            "nom": "Des trottoirs",
            "icone": "🏘",
            "journees": 3,
            "apres": "allees",
            "texte": "De grandes dalles bordées de pierre le long des maisons : fini, l'herbe entre les pavés et chaque bâtiment devient un trottoir, et les pavés qui les touchent prennent leur bordure.",
            "besoin": { "pierre": 50, "lingot_fer": 1 },
            "donne": { "trottoir": 100 }
          }
        },
        "TRAVAIL": { "geste": "hache", "emoji": "🔨" }
      },
      "TROTTOIRS": { "ECART": 2 }
    },
    "production": {
      "nom": "La ferme productive",
      "icone": "🏭",
      "PALIERS": [{ "score": 120, "debloque": [] }, { "score": 300, "debloque": ["machines_grandes"] }, { "score": 600, "debloque": [] }],
      "CAUSES": {
        "export": { "icone": "💰", "nom": "La valeur exportée ce mois de lune", "PIECES": 25 },
        "machines": { "icone": "🏭", "nom": "Les machines en état de marche", "POINTS": 15 },
        "energie": { "icone": "⚡", "nom": "L'énergie produite ce mois de lune", "WH": 4000 }
      },
      "TEXTES": { "machines_grandes": "des machines plus grandes : le réservoir des chaînes double" }
    }
  },
  "PRODUCTION": { "COURANT": { "WH_PAR_PIECE": 250 }, "QUAI": { "NIVEAU": 2 }, "MACHINES": { "RESERVOIR": 200 } },
  "ILE": {
    "TAILLE": 300,
    "BORD_MER": 12,
    "REGION": 32,
    "APPARITION": { "x": 150, "y": 150, "rayon": 6, "fondu": 6, "prairie": 18 },
    "BIOMES": ["mer", "plage", "prairie", "foret", "lande", "lac"],
    "SOLS": {
      "mer": { "eau_profonde": { "eau": true } },
      "plage": { "sable": {}, "galets": {} },
      "prairie": { "herbe": {} },
      "foret": { "feuilles": {}, "aiguilles": {}, "mousse": {}, "clairiere": {} },
      "lande": { "lande": {}, "terre": {} },
      "lac": { "eau_basse": { "eau": true }, "eau": { "eau": true } }
    },
    "FORME": {
      "MARGE": 4,
      "CARRE": 0.15,
      "DEFORMATION": { "echelle": 70, "force": 32 },
      "DECOUPE": { "echelle": 45, "force": 0.42, "octaves": 5 },
      "BOSSE": { "rayon": 45, "force": 0.35 },
      "TAILLE": [0.8, 0.95],
      "ALLONGEMENT": 0.25,
      "FONDU": 16,
      "LISSAGE": 2
    },
    "RELIEF": { "PENTE": 45, "COLLINES": { "echelle": 70, "octaves": 5 }, "PLAINES": 0.12, "RIVAGES": [0.25, 1.75], "LISSAGE": 6, "PENTE_MAX": 0.05 },
    "HUMIDITE": { "echelle": 70, "octaves": 3, "BAS": 0.12 },
    "LACS": {
      "NOMBRE": [3, 6],
      "AIRE": [80, 450],
      "COTE_MIN": 14,
      "FOND_COTE_MIN": 30,
      "LOIN_DEPART": 28,
      "ECART": 50,
      "CREUX": { "profondeur": 0.01 },
      "FORME": { "allongement": 0.6, "deformation": 0.35, "echelle": 0.9 },
      "BERGE": { "humidite": 0.3, "portee": 8 }
    },
    "REPARTITION": {
      "lande": 0.2,
      "foret": 0.4,
      "HAUTEUR": 0.1,
      "BRUIT": { "echelle": 22, "force": 0.18 },
      "SOLS": {
        "aiguilles": 0.25,
        "mousse": 0.2,
        "clairiere": { "echelle": 16, "seuil": 0.7 },
        "terre": { "echelle": 12, "seuil": 0.66 },
        "galets": { "echelle": 26, "seuil": 0.68 }
      }
    },
    "PLAGES": {
      "LARGEUR": [0, 5],
      "MIN": 2,
      "echelle": 35,
      "HAUTEUR_MAX": 0.15,
      "SANS_ARBRES": 2,
      "ARBRES_DE_PLAGE": ["cocotier"],
      "LAISSE_DE_MER": ["algues", "noix_coco"]
    },
    "POUSSE": {
      "TOUFFES": { "pas": 9, "min": 0.3, "max": 1.8 },
      "BOSQUET": { "rayon": 2 },
      "JEUNES": 0.25,
      "QUOTAS": { "essais": 5000 },
      "DEPART": { "pierres": 3, "bois_flotte": 3, "distance": [2, 7] },
      "RIVAGE": 1
    },
    "VIE": { "REPOUSSE": [5, 8], "SAUVEGARDE": 1 },
    "PARTIE": { "INVENTAIRE": { "tente": 1, "coffre": 1 }, "TENTE": { "places": 4 }, "EN_LIGNE": true },
    "HERBES": { "ECHELLE": 7, "SEUIL": 0.66, "COEUR": 0.08, "DENSITE": [0.9, 0.3], "ZONE": 0.7, "FLEURS": 0.2, "DEPART": 8 },
    "GRAINES": {
      "CHANCE": 50,
      "NUITS": [2, 3],
      "SANS_POUSSE": { "champignon": 1, "herbe": 2 },
      "EXCLUES": ["souche", "tronc_couche", "bois_flotte", "ail_ours_sauvage", "salicorne_sauvage", "cocotier", "noix_coco"],
      "ARBRES": {
        "feuillu": "gland",
        "arbre_clair": "gland",
        "sapin": "pomme_de_pin",
        "pin_tordu": "pomme_de_pin",
        "sapin_nain": "pomme_de_pin",
        "pin_clair": "pomme_de_pin"
      },
      "GROUPES": {
        "gland": { "plantes": ["feuillu"], "choix": "tous", "sols": { "clairiere": "arbre_clair" } },
        "pomme_de_pin": { "plantes": ["sapin", "pin_tordu", "sapin_nain", "pin_clair"], "choix": "biome" }
      },
      "PROPRES": ["arbre", "fleur", "fruitier"],
      "FAMILLES": {
        "buisson": { "objet": "graine_buisson", "choix": "biome" },
        "herbe": { "objet": "graine_herbe", "choix": "sol", "herbeHaute": true },
        "champignon": { "objet": "spores_champignon", "choix": "tous" }
      },
      "OBJETS": {
        "graine_buisson": { "nom": "Graine de buisson", "icone": "🌱‍🫐" },
        "graine_herbe": { "nom": "Graine d'herbe", "icone": "🌱‍🌾" },
        "spores_champignon": { "nom": "Spores de champignon", "icone": "🌱‍🍄" }
      },
      "SACHETS": {
        "coquelicot": "graine_coquelicot",
        "pavot_californie": "graine_pavot",
        "myosotis": "graine_myosotis",
        "lavande": "graine_lavande",
        "lupin": "graine_lupin"
      },
      "NOMS": {
        "bouleau": "Graine de bouleau",
        "saule": "Graine de saule",
        "arbre_pre": "Graine d'arbre des prés",
        "chataignier": "Châtaigne à planter",
        "fleurs": "Graine de fleurs des champs",
        "fleur_rouge": "Graine de fleur rouge",
        "fleur_mauve": "Graine de fleur mauve",
        "pommier_sauvage": "Pépin de pommier sauvage",
        "poirier_sauvage": "Pépin de poirier sauvage",
        "cerisier_sauvage": "Noyau de cerisier sauvage",
        "abricotier_sauvage": "Noyau d'abricotier sauvage",
        "pecher_sauvage": "Noyau de pêcher sauvage"
      },
      "ICONES": {
        "bouleau": "🌰‍🍂",
        "saule": "🌰‍☁",
        "arbre_pre": "🌰‍🍃",
        "chataignier": "🌰‍🟢",
        "fleurs": "🌱‍🌼",
        "fleur_rouge": "🌱‍🥀",
        "fleur_mauve": "🌱‍🌸",
        "pommier_sauvage": "🫘‍🍎",
        "poirier_sauvage": "🫘‍🍐",
        "cerisier_sauvage": "🫘‍🍒",
        "abricotier_sauvage": "🫘‍🟠",
        "pecher_sauvage": "🫘‍🍑"
      }
    },
    "ECONOMIE": { "SALAIRE": 30, "TAUX": 5, "TAUX_MIN": 0, "TAUX_MAX": 30, "JOURNAL": 60, "DONS": [10, 50, 100, 500] },
    "PROJETS": {
      "mairie": {
        "nom": "Mairie",
        "icone": "🏛️",
        "prix": 1500,
        "place": 2,
        "cle": "tableau_liege",
        "blocs": { "mur_pierre": 28, "mur_fenetre": 4, "porte": 1, "tableau_liege": 1 },
        "effet": "Son tableau en liège règle la taxe ; elle ouvre les autres projets."
      },
      "logement": {
        "nom": "Logement",
        "icone": "🏠",
        "prix": 400,
        "place": 1,
        "repetable": true,
        "cle": "boite_aux_lettres",
        "blocs": { "mur_bois": 22, "mur_fenetre": 2, "porte": 1, "paillasse": 1, "boite_aux_lettres": 1 },
        "effet": "Une maison de plus pour un villageois qui arrive."
      },
      "logement_pierre": {
        "nom": "Logement en pierre",
        "icone": "🏘️",
        "prix": 400,
        "place": 1,
        "apres": "mairie",
        "repetable": true,
        "cle": "boite_aux_lettres",
        "blocs": { "mur_pierre": 22, "mur_fenetre": 2, "porte": 1, "paillasse": 1, "boite_aux_lettres": 1 },
        "effet": "Une maison de plus pour un villageois qui arrive, en pierre (même prix, même effet que celle en bois)."
      },
      "restaurant": {
        "nom": "Restaurant communautaire",
        "icone": "🍲",
        "prix": 2500,
        "apres": "mairie",
        "cle": "comptoir",
        "blocs": { "mur_pierre": 32, "mur_fenetre": 4, "porte": 1, "comptoir": 1 },
        "effet": "Les villageois y mangent : un plat y donne une action de plus le lendemain."
      },
      "ecole": {
        "nom": "École",
        "icone": "🏫",
        "prix": 3000,
        "apres": "mairie",
        "cle": "tableau_ardoise",
        "blocs": { "mur_pierre": 32, "mur_fenetre": 6, "porte": 1, "tableau_ardoise": 1 },
        "envie": 2,
        "formation": { "prix": 100, "niveauMax": 5, "attente": 7 },
        "effet": "Un villageois apprend un métier plus vite : l'envie d'artisan vient deux fois plus tôt. Son tableau noir envoie un villageois s'y former, payé par la bourse du village."
      },
      "divertissement": {
        "nom": "Lieu de divertissement",
        "icone": "🎹",
        "prix": 2000,
        "apres": "mairie",
        "cle": "piano_droit",
        "blocs": { "mur_bois": 32, "mur_fenetre": 4, "porte": 1, "piano_droit": 1 },
        "amitie": 1.5,
        "effet": "L'amitié monte moitié plus vite au village."
      },
      "banque_graines": {
        "nom": "Banque de graines",
        "icone": "🌱",
        "prix": 2000,
        "apres": "mairie",
        "cle": "grainetier",
        "blocs": { "mur_bois": 28, "mur_fenetre": 4, "porte": 1, "grainetier": 1 },
        "banque": { "rendre": 3, "attente": 7, "xp": 150, "bonheur": 5 },
        "effet": "Elle garde une semence de chaque espèce de l'île, en collections (arbres, fruitiers, buissons, fleurs, herbes, champignons, potager) ; une espèce perdue, elle en rend des semences. Elle ne vend rien."
      },
      "port": { "nom": "Développer le port", "icone": "⚓", "repetable": true, "effet": "Le port monte d'un niveau : un quai plus long." }
    },
    "VILLAGE": {
      "PLACE": "panneau_village",
      "PORT": "comptoir_port",
      "NIVEAUX": [
        { "prix": 0, "villageois": 1 },
        { "prix": 600, "villageois": 3 },
        { "prix": 2000, "villageois": 6 },
        { "prix": 5000, "villageois": 10 },
        { "prix": 12000, "villageois": 15 }
      ],
      "ARRIVEE": { "PERIODE": 2, "HEURES": [9, 17] }
    },
    "ESPECES": {
      "FAMILLES": ["arbre", "fruitier", "buisson", "fleur", "culture", "herbe", "champignon", "decor", "roche"],
      "ROCHES": [
        "rocher",
        "bloc",
        "rocher_moussu",
        "galets",
        "pierres",
        "pierres_moussues",
        "coquillages",
        "etoile_mer",
        "algues",
        "gisement_fer",
        "gisement_cuivre",
        "gisement_or",
        "gisement_platine",
        "cristaux_quartz",
        "cristaux_amethyste"
      ],
      "CLASSEMENT": {
        "decor": ["souche", "tronc_couche", "bois_flotte", "noix_coco"],
        "champignon": ["champignons", "champignons_lumineux", "champignon_blanc", "champignon_jaune", "champignon_bleu"],
        "fleur": ["fleurs", "fleur_rouge", "fleur_mauve"],
        "fruitier": ["chataignier", "cocotier"]
      },
      "CULTURES_DEJA_SAUVAGES": {},
      "EXCLUES": ["tournesol_sauvage", "buisson_pre", "pierre"],
      "CONDITIONS": { "berge": { "rayon": 2 }, "lisiere": { "rayon": 3 }, "haut": { "hauteur": 0.62 } },
      "PLACEMENTS": {
        "partout": {
          "prairie": {
            "herbe": {
              "arbre_pre": 0.004,
              "arbre_clair": 0.0015,
              "pin_clair": 0.0008,
              "fleurs": 0.03,
              "touffe_pre": 0.05,
              "coquelicot": 0.006,
              "pavot_californie": 0.002,
              "lupin": 0.002,
              "myosotis": 0.002,
              "fleur_rouge": 0.012,
              "fleur_mauve": 0.012,
              "champignon_blanc": 0.001,
              "rocher": 0.002,
              "pierres": 0.006,
              "gisement_fer": 0.0005
            }
          },
          "foret": {
            "feuilles": {
              "feuillu": 0.34,
              "bouleau": 0.03,
              "sapin": 0.03,
              "chataignier": 0.006,
              "ronces": 0.012,
              "souche": 0.006,
              "tronc_couche": 0.004,
              "fougere": 0.07,
              "champignons": 0.015,
              "touffe_foret": 0.04,
              "champignons_lumineux": 0.004,
              "champignon_blanc": 0.012,
              "champignon_jaune": 0.01,
              "champignon_bleu": 0.01,
              "ail_ours_sauvage": 0.004,
              "rocher_moussu": 0.03,
              "pierres_moussues": 0.03,
              "gisement_fer": 0.0015,
              "gisement_cuivre": 0.001
            },
            "aiguilles": {
              "sapin": 0.36,
              "feuillu": 0.03,
              "souche": 0.008,
              "tronc_couche": 0.003,
              "fougere": 0.03,
              "champignons": 0.03,
              "touffe_foret": 0.02,
              "champignons_lumineux": 0.005,
              "champignon_blanc": 0.012,
              "champignon_jaune": 0.01,
              "champignon_bleu": 0.01,
              "rocher_moussu": 0.02,
              "rocher": 0.01,
              "pierres_moussues": 0.025,
              "gisement_fer": 0.0015,
              "gisement_cuivre": 0.001
            },
            "mousse": {
              "feuillu": 0.22,
              "bouleau": 0.08,
              "sapin": 0.04,
              "chataignier": 0.004,
              "souche": 0.008,
              "tronc_couche": 0.006,
              "ronces": 0.008,
              "fougere": 0.16,
              "champignons": 0.04,
              "champignons_lumineux": 0.006,
              "champignon_blanc": 0.012,
              "champignon_jaune": 0.01,
              "champignon_bleu": 0.01,
              "ail_ours_sauvage": 0.006,
              "rocher_moussu": 0.045,
              "pierres_moussues": 0.05
            },
            "clairiere": {
              "touffe_foret": 0.1,
              "fougere": 0.05,
              "ronces": 0.01,
              "bouleau": 0.01,
              "myosotis": 0.012,
              "lupin": 0.006,
              "champignon_blanc": 0.004,
              "fleur_rouge": 0.004,
              "fleur_mauve": 0.004
            }
          },
          "lande": {
            "lande": {
              "ajonc": 0.022,
              "genet": 0.012,
              "pin_tordu": 0.006,
              "sapin_nain": 0.01,
              "rhododendron": 0.008,
              "bruyere": 0.18,
              "herbe_seche": 0.05,
              "touffe_mont": 0.04,
              "lavande": 0.012,
              "pavot_californie": 0.004,
              "lupin": 0.004,
              "fleur_mauve": 0.002,
              "rocher": 0.006,
              "bloc": 0.002,
              "pierres": 0.02,
              "gisement_fer": 0.002,
              "gisement_cuivre": 0.0015
            },
            "terre": {
              "herbe_seche": 0.05,
              "bruyere": 0.03,
              "ajonc": 0.004,
              "pavot_californie": 0.006,
              "rocher": 0.01,
              "bloc": 0.004,
              "pierres": 0.06,
              "galets": 0.02,
              "gisement_fer": 0.003,
              "gisement_cuivre": 0.002
            }
          },
          "plage": {
            "sable": {
              "oyat": 0.12,
              "chardon": 0.025,
              "bois_flotte": 0.02,
              "salicorne_sauvage": 0.004,
              "cocotier": 0.008,
              "noix_coco": 0.004,
              "rocher": 0.002,
              "galets": 0.01,
              "coquillages": 0.05,
              "etoile_mer": 0.012,
              "algues": 0.04
            },
            "galets": { "bois_flotte": 0.015, "oyat": 0.01, "rocher": 0.012, "galets": 0.16, "coquillages": 0.02, "algues": 0.03 }
          },
          "lac": { "eau_basse": { "nenuphar": 0.12, "roseaux": 0.06, "massette": 0.05 } }
        },
        "berge": {
          "prairie": { "herbe": { "saule": 0.012, "roseaux": 0.15, "massette": 0.03, "jonc": 0.14, "myosotis": 0.02 } },
          "foret": { "mousse": { "saule": 0.01, "jonc": 0.06, "myosotis": 0.01 } }
        },
        "lisiere": { "foret": { "clairiere": { "rhododendron": 0.006, "sapin_nain": 0.004, "arbre_clair": 0.004, "pin_clair": 0.002 } } },
        "haut": {
          "lande": {
            "lande": { "bloc": 0.008, "gisement_or": 0.0015, "gisement_platine": 0.0012, "cristaux_quartz": 0.003, "cristaux_amethyste": 0.0015 },
            "terre": { "bloc": 0.01, "gisement_or": 0.002, "gisement_platine": 0.0015, "cristaux_quartz": 0.004, "cristaux_amethyste": 0.002 }
          },
          "foret": { "aiguilles": { "cristaux_quartz": 0.002, "gisement_or": 0.0008 } },
          "prairie": { "herbe": { "rocher": 0.004, "cristaux_quartz": 0.001 } }
        }
      },
      "PAR_FAMILLE": {
        "arbre": { "groupe": [1, 1], "min": 30, "loinDuDepart": 0 },
        "fruitier": {
          "groupe": [1, 3],
          "min": 6,
          "loinDuDepart": 20,
          "placement": { "lisiere": { "prairie": { "herbe": 0.0006 }, "foret": { "clairiere": 0.0006 } } }
        },
        "buisson": { "groupe": [1, 1], "min": 20, "loinDuDepart": 0 },
        "fleur": { "groupe": [1, 1], "min": 20, "loinDuDepart": 0 },
        "culture": { "groupe": [3, 6], "min": 8, "loinDuDepart": 15, "placement": { "partout": { "prairie": { "herbe": 0.0004 } } } },
        "herbe": { "groupe": [1, 1], "min": 20, "loinDuDepart": 0 },
        "champignon": { "groupe": [1, 1], "min": 10, "loinDuDepart": 0 },
        "decor": { "groupe": [1, 1], "min": 0, "loinDuDepart": 0 },
        "roche": { "groupe": [1, 1], "min": 0, "loinDuDepart": 0 }
      },
      "EXCEPTIONS": {
        "fraise_sauvage": { "placement": { "partout": { "foret": { "clairiere": 0.002 } } } },
        "riz_sauvage": { "placement": { "berge": { "prairie": { "herbe": 0.004 } } } },
        "houblon_sauvage": { "placement": { "lisiere": { "foret": { "clairiere": 0.002 }, "prairie": { "herbe": 0.0006 } } } },
        "vigne_sauvage": { "placement": { "lisiere": { "lande": { "lande": 0.001 }, "foret": { "clairiere": 0.001 } } } },
        "cacao_sauvage": { "placement": { "partout": { "foret": { "mousse": 0.0006 } } }, "min": 4, "loinDuDepart": 80 },
        "vanille_sauvage": { "placement": { "partout": { "foret": { "mousse": 0.0006 } } }, "min": 4, "loinDuDepart": 80 },
        "cafe_sauvage": { "placement": { "partout": { "foret": { "mousse": 0.0006 } } }, "min": 4, "loinDuDepart": 80 },
        "ail_ours_sauvage": { "groupe": [3, 8] },
        "arbre_clair": { "groupe": [3, 8], "min": 30, "loinDuDepart": 6 },
        "pin_clair": { "groupe": [3, 7], "min": 20, "loinDuDepart": 6 },
        "salicorne_sauvage": { "groupe": [3, 8] },
        "chataignier": { "min": 10 },
        "cocotier": { "min": 36, "loinDuDepart": 0 },
        "noix_coco": { "min": 30 },
        "pin_tordu": { "min": 15 },
        "sapin_nain": { "min": 15 },
        "saule": { "min": 12 },
        "champignons_lumineux": { "min": 6, "loinDuDepart": 40 },
        "gisement_fer": { "min": 12 },
        "gisement_cuivre": { "min": 10 },
        "gisement_or": { "min": 6, "loinDuDepart": 60 },
        "gisement_platine": { "min": 5, "loinDuDepart": 60 },
        "cristaux_quartz": { "min": 6 },
        "cristaux_amethyste": { "min": 5, "loinDuDepart": 60 }
      },
      "RECOLTES": {
        "culture": { "geste": "cueillir", "fin": [1, 2], "chance": 30 },
        "fruitier": { "geste": "cueillir", "fin": [2, 4], "chance": 10 }
      }
    }
  },
  "JEUX": {
    "NIVEAU": {
      "BASE": 1.6,
      "HASARD": 0.6,
      "ENTRAINEMENT": 0.04,
      "ENTRAINEMENT_MAX": 1,
      "MIN": 1,
      "MAX": 4,
      "TRAITS": {
        "echecs": {
          "soigneux": 0.6,
          "reserve": 0.5,
          "curieux": 0.4,
          "casanier": 0.3,
          "matinal": 0.1,
          "reveur": -0.4,
          "bavard": -0.3,
          "flaneur": -0.3,
          "taquin": -0.1
        },
        "billard": {
          "taquin": 0.5,
          "bavard": 0.4,
          "couche_tard": 0.5,
          "flaneur": 0.3,
          "gourmand": 0.1,
          "reserve": -0.3,
          "casanier": -0.3,
          "matinal": -0.2
        }
      }
    },
    "ECHECS": {
      "MEUBLES": ["meuble_table_echecs"],
      "ADVERSAIRE": [
        { "profondeur": 1, "erreur": 0.45, "ecart": 320 },
        { "profondeur": 2, "erreur": 0.25, "ecart": 220 },
        { "profondeur": 2, "erreur": 0.08, "ecart": 120 },
        { "profondeur": 3, "erreur": 0, "ecart": 60 }
      ],
      "REFLEXION": 700
    },
    "BILLARD": {
      "MEUBLES": ["meuble_billard"],
      "ADVERSAIRE": [
        { "visee": 0.05, "force": 0.15, "essais": 1 },
        { "visee": 0.028, "force": 0.1, "essais": 3 },
        { "visee": 0.014, "force": 0.07, "essais": 6 },
        { "visee": 0.006, "force": 0.04, "essais": 10 }
      ],
      "ATTENTE": 700
    },
    "MUSIQUE": {
      "MEUBLES": { "guitare": ["meuble_guitare"], "piano": ["piano_droit"] },
      "AVANCE": 2.2,
      "DEPART": 2,
      "PARFAIT": 0.08,
      "BIEN": 0.16,
      "POINTS": { "parfait": 100, "bien": 50 },
      "SERIE": 0.05,
      "ETOILES": [50, 70, 85, 95],
      "MORCEAUX": {
        "clair": {
          "nom": "Au clair de la lune",
          "tempo": 108,
          "instruments": ["guitare", "piano"],
          "notes": "Do4 Do4 Do4 Ré4 Mi4:2 Ré4:2 Do4 Mi4 Ré4 Ré4 Do4:4 Do4 Do4 Do4 Ré4 Mi4:2 Ré4:2 Do4 Mi4 Ré4 Ré4 Do4:4"
        },
        "maman": {
          "nom": "Ah ! vous dirai-je, maman",
          "tempo": 112,
          "instruments": ["guitare", "piano"],
          "notes": "Do4 Do4 Sol4 Sol4 La4 La4 Sol4:2 Fa4 Fa4 Mi4 Mi4 Ré4 Ré4 Do4:2 Sol4 Sol4 Fa4 Fa4 Mi4 Mi4 Ré4:2 Sol4 Sol4 Fa4 Fa4 Mi4 Mi4 Ré4:2 Do4 Do4 Sol4 Sol4 La4 La4 Sol4:2 Fa4 Fa4 Mi4 Mi4 Ré4 Ré4 Do4:2"
        },
        "frere": {
          "nom": "Frère Jacques",
          "tempo": 116,
          "instruments": ["guitare", "piano"],
          "notes": "Do4 Ré4 Mi4 Do4 Do4 Ré4 Mi4 Do4 Mi4 Fa4 Sol4:2 Mi4 Fa4 Sol4:2 Sol4:0.5 La4:0.5 Sol4:0.5 Fa4:0.5 Mi4 Do4 Sol4:0.5 La4:0.5 Sol4:0.5 Fa4:0.5 Mi4 Do4 Do4 Sol4 Do4:2 Do4 Sol4 Do4:2"
        },
        "joie": {
          "nom": "L'hymne à la joie",
          "tempo": 116,
          "instruments": ["guitare", "piano"],
          "notes": "Mi4 Mi4 Fa4 Sol4 Sol4 Fa4 Mi4 Ré4 Do4 Do4 Ré4 Mi4 Mi4:1.5 Ré4:0.5 Ré4:2 Mi4 Mi4 Fa4 Sol4 Sol4 Fa4 Mi4 Ré4 Do4 Do4 Ré4 Mi4 Ré4:1.5 Do4:0.5 Do4:2"
        },
        "gymnopedie": {
          "nom": "Gymnopédie",
          "tempo": 150,
          "instruments": ["piano"],
          "notes": "Fa#5:3 La5:3 Sol5:3 Fa#5:3 Do#5:3 Si4:3 Do#5:3 Ré5:3 La4:3 Fa#4:6 -:3 Fa#5:3 La5:3 Sol5:3 Fa#5:3 Do#5:3 Si4:3 Do#5:3 Ré5:3 La4:3 Do#5:3 Fa#5:6"
        },
        "elise": {
          "nom": "Lettre à Élise",
          "tempo": 132,
          "instruments": ["piano"],
          "notes": "Mi5:0.5 Ré#5:0.5 Mi5:0.5 Ré#5:0.5 Mi5:0.5 Si4:0.5 Ré5:0.5 Do5:0.5 La4 -:0.5 Do4:0.5 Mi4:0.5 La4:0.5 Si4 -:0.5 Mi4:0.5 Sol#4:0.5 Si4:0.5 Do5 -:0.5 Mi4:0.5 Mi5:0.5 Ré#5:0.5 Mi5:0.5 Ré#5:0.5 Mi5:0.5 Si4:0.5 Ré5:0.5 Do5:0.5 La4 -:0.5 Do4:0.5 Mi4:0.5 La4:0.5 Si4 -:0.5 Mi4:0.5 Do5:0.5 Si4:0.5 La4:2"
        }
      }
    },
    "SOIREE": { "PARTIES": 2, "ECART": 1.4, "NULLE": 0.12, "GARDER": 8 },
    "CLASSEMENT": { "MEUBLES": ["meuble_ardoise_scores"], "DEPART": 1000, "K": 32, "ECHELLE": 400 }
  },
  "MINIJEUX": {
    "MEUBLES": ["meuble_boite_jeux"],
    "JOUEURS_MAX": 4,
    "TOUR_MS": 30000,
    "ATTENTE_MS": 600000,
    "FIN_MS": 120000,
    "PLAFOND_JOUR": 20,
    "GAINS": {
      "facile": { "fini": 3, "joue": 1 },
      "normal": { "fini": 5, "joue": 2 },
      "difficile": { "fini": 8, "joue": 3 },
      "expert": { "fini": 12, "joue": 4 }
    },
    "NIVEAUX": ["facile", "normal", "difficile", "expert"],
    "PUZZLE": {
      "COTES": { "facile": 3, "normal": 4, "difficile": 5, "expert": 6 },
      "TEMPS": { "facile": 75, "normal": 150, "difficile": 240, "expert": 360 },
      "POINTS": 10,
      "BONUS": 30,
      "TAILLE": 240,
      "COUPE": 360,
      "IMAGES": [
        { "nom": "La place du kiosque", "x": 2240, "y": 2120 },
        { "nom": "Le moulin et la serre", "x": 2480, "y": 2330 },
        { "nom": "Le silo et les potagers", "x": 2560, "y": 2400 },
        { "nom": "Les ruches et les cerisiers", "x": 2560, "y": 2760 },
        { "nom": "L'enclos", "x": 2120, "y": 2800 },
        { "nom": "Le poulailler", "x": 2330, "y": 2700 },
        { "nom": "L'érable rouge", "x": 1920, "y": 2250 },
        { "nom": "Le puits", "x": 2290, "y": 2420 },
        { "nom": "Le port et le phare", "x": 4230, "y": 2720 },
        { "nom": "L'étang aux saules", "x": 1340, "y": 1880 }
      ]
    },
    "DEFIS": {
      "RECOMPENSE": { "jour": 8, "semaine": 25 },
      "JOUR": [
        { "id": "j_memo", "texte": "Finis un Mémo du village", "jeu": "memo", "issue": "fini", "n": 1 },
        { "id": "j_peche", "texte": "Remonte 5 prises à la Pêche au trésor", "jeu": "peche", "compte": "prises", "n": 5 },
        { "id": "j_puzzle", "texte": "Finis un Défi puzzle", "jeu": "puzzle", "issue": "fini", "n": 1 },
        { "id": "j_points", "texte": "Marque 100 points aux mini-jeux", "compte": "points", "n": 100 },
        { "id": "j_memo_normal", "texte": "Finis un Mémo en normal ou plus dur", "jeu": "memo", "niveau": "normal", "issue": "fini", "n": 1 },
        { "id": "j_coffre", "texte": "Remonte un coffre au trésor", "jeu": "peche", "compte": "coffres", "n": 1 },
        { "id": "j_puzzle_normal", "texte": "Finis un puzzle 4 × 4 ou plus grand", "jeu": "puzzle", "niveau": "normal", "issue": "fini", "n": 1 },
        { "id": "j_trois", "texte": "Joue 3 parties de mini-jeux", "n": 3 }
      ],
      "SEMAINE": [
        { "id": "s_parties", "texte": "Joue 15 parties de mini-jeux", "n": 15 },
        { "id": "s_rares", "texte": "Remonte 5 prises rares ou mieux", "jeu": "peche", "compte": "rares", "n": 5 },
        { "id": "s_expert", "texte": "Finis une partie en expert", "niveau": "expert", "issue": "fini", "n": 1 },
        { "id": "s_victoires", "texte": "Gagne 3 parties à plusieurs", "mode": "multi", "issue": "fini", "n": 3 },
        { "id": "s_points", "texte": "Marque 600 points aux mini-jeux", "compte": "points", "n": 600 },
        { "id": "s_jeux", "texte": "Finis une partie de chaque mini-jeu", "issue": "fini", "compte": "jeux", "n": 3 }
      ]
    },
    "TROPHEES": {
      "LISTE": [
        { "id": "premiere", "nom": "Première partie", "e": "🎉", "texte": "Finir une partie de mini-jeu.", "parties": 1 },
        { "id": "habitue", "nom": "Habitué de la boîte", "e": "🏅", "texte": "Jouer 25 parties.", "parties": 25 },
        { "id": "elephant", "nom": "Mémoire d'éléphant", "e": "🎲", "texte": "Finir un Mémo du village en expert.", "fini": "memo:expert" },
        { "id": "puzzle_maitre", "nom": "Maître du puzzle", "e": "🧩", "texte": "Finir un puzzle 6 × 6.", "fini": "puzzle:expert" },
        { "id": "pecheur", "nom": "Pêcheur confirmé", "e": "🎣", "texte": "Réussir une pêche en difficile.", "fini": "peche:difficile" },
        { "id": "tresor", "nom": "Chercheur de trésor", "e": "🧰", "texte": "Remonter un coffre au trésor.", "coffres": 1 },
        { "id": "gemme", "nom": "La gemme de lune", "e": "💎", "texte": "Pêcher la gemme de lune.", "codex": "gemme" },
        { "id": "codex", "nom": "Codex complet", "e": "📖", "texte": "Remonter chaque prise du codex.", "codexComplet": true },
        { "id": "champion", "nom": "Champion", "e": "🏆", "texte": "Gagner 10 parties à plusieurs.", "victoires": 10 },
        { "id": "assidu", "nom": "Assidu", "e": "📅", "texte": "Faire 7 défis.", "defis": 7 },
        { "id": "mille", "nom": "Mille points", "e": "🔥", "texte": "Marquer 1 000 points aux mini-jeux.", "points": 1000 },
        { "id": "touche_a_tout", "nom": "Touche-à-tout", "e": "⭐", "texte": "Finir une partie de chaque mini-jeu.", "tousLesJeux": true }
      ]
    },
    "PECHE": {
      "JOUEURS": 2,
      "TEMPS": { "facile": 90, "normal": 120, "difficile": 150, "expert": 180 },
      "PLACES": { "facile": 3, "normal": 4, "difficile": 5, "expert": 6 },
      "PAR_PLACE": 8,
      "TRESORS": { "facile": 1, "normal": 2, "difficile": 3, "expert": 4 },
      "OBJECTIF": { "facile": 40, "normal": 80, "difficile": 130, "expert": 200 },
      "FENETRE_MS": { "facile": 1300, "normal": 1100, "difficile": 900, "expert": 750 },
      "ZONE_NIVEAU": { "facile": 1.15, "normal": 1, "difficile": 0.9, "expert": 0.8 },
      "ATTENTE_MS": [1500, 4500],
      "TOLERANCE_MS": 500,
      "COMBAT_MS": 9000,
      "ECHAPPE": 2,
      "PARTIES_JOUR": 5,
      "RANGS": {
        "babiole": { "nom": "Babiole", "TIRAGES": 1, "ZONE": 0.45, "PERIODE": 1800 },
        "commun": { "nom": "Commun", "TIRAGES": 1, "ZONE": 0.36, "PERIODE": 1600 },
        "rare": { "nom": "Rare", "TIRAGES": 2, "ZONE": 0.3, "PERIODE": 1350 },
        "legende": { "nom": "Légendaire", "TIRAGES": 3, "ZONE": 0.22, "PERIODE": 1150 },
        "tresor": { "nom": "Trésor", "TIRAGES": 2, "ZONE": 0.28, "PERIODE": 1500 }
      },
      "ZONES": {
        "bord": {
          "nom": "Le bord",
          "POIDS": {
            "goujon": 24,
            "truite": 20,
            "gardon": 12,
            "carpe": 10,
            "brochet": 8,
            "perche": 6,
            "seau": 10,
            "coquillage": 14,
            "bouteille": 5,
            "huitre": 3
          }
        },
        "large": {
          "nom": "Le large",
          "POIDS": {
            "anchois": 20,
            "sardine": 20,
            "maquereau": 12,
            "merlan": 10,
            "dorade": 10,
            "rouget": 6,
            "bar": 5,
            "saumon": 2,
            "thon": 2,
            "coquillage": 8,
            "bouteille": 6,
            "corail": 6,
            "huitre": 6,
            "carte": 3
          }
        },
        "fond": {
          "nom": "Le fond",
          "POIDS": {
            "congre": 12,
            "lotte": 10,
            "omble": 10,
            "bar": 10,
            "anguille": 6,
            "sole": 6,
            "brochet": 6,
            "saumon": 4,
            "corail": 10,
            "urne": 7,
            "boussole": 6,
            "huitre": 6,
            "carte": 5,
            "gemme": 2,
            "seau": 8
          }
        }
      },
      "PRISES": [
        { "id": "goujon", "objet": "goujon", "rang": "commun", "points": 6 },
        { "id": "truite", "objet": "truite", "rang": "commun", "points": 8 },
        { "id": "anchois", "objet": "anchois", "rang": "commun", "points": 6 },
        { "id": "sardine", "objet": "sardine", "rang": "commun", "points": 7 },
        { "id": "brochet", "objet": "brochet", "rang": "rare", "points": 16 },
        { "id": "dorade", "objet": "dorade", "rang": "rare", "points": 18 },
        { "id": "omble", "objet": "omble", "rang": "rare", "points": 20 },
        { "id": "bar", "objet": "bar", "rang": "rare", "points": 22 },
        { "id": "saumon", "objet": "saumon", "rang": "legende", "points": 40 },
        { "id": "gardon", "objet": "gardon", "rang": "commun", "points": 6 },
        { "id": "carpe", "objet": "carpe", "rang": "commun", "points": 8 },
        { "id": "maquereau", "objet": "maquereau", "rang": "commun", "points": 7 },
        { "id": "merlan", "objet": "merlan", "rang": "commun", "points": 6 },
        { "id": "perche", "objet": "perche", "rang": "rare", "points": 16 },
        { "id": "rouget", "objet": "rouget", "rang": "rare", "points": 18 },
        { "id": "congre", "objet": "congre", "rang": "rare", "points": 18 },
        { "id": "anguille", "objet": "anguille", "rang": "rare", "points": 22 },
        { "id": "sole", "objet": "sole", "rang": "rare", "points": 22 },
        { "id": "lotte", "objet": "lotte", "rang": "rare", "points": 26 },
        { "id": "thon", "objet": "thon", "rang": "legende", "points": 45 },
        { "id": "seau", "nom": "Seau rouillé", "e": "🪣", "rang": "babiole", "points": 1 },
        { "id": "coquillage", "nom": "Coquillage nacré", "e": "🐚", "rang": "babiole", "points": 3 },
        { "id": "bouteille", "nom": "Message dans une bouteille", "e": "📜", "rang": "commun", "points": 12 },
        { "id": "corail", "nom": "Branche de corail", "e": "🪸", "rang": "commun", "points": 10 },
        { "id": "huitre", "nom": "Huître perlière", "e": "🦪", "rang": "rare", "points": 24 },
        { "id": "carte", "nom": "Carte ancienne", "e": "🗺️", "rang": "rare", "points": 26 },
        { "id": "urne", "nom": "Urne engloutie", "e": "⚱️", "rang": "rare", "points": 30 },
        { "id": "boussole", "nom": "Boussole du vieux marin", "e": "🧭", "rang": "rare", "points": 30 },
        { "id": "gemme", "nom": "Gemme de lune", "e": "💎", "rang": "legende", "points": 55 },
        { "id": "coffre", "nom": "Coffre au trésor", "e": "🧰", "rang": "tresor", "points": 50 }
      ]
    },
    "MEMO": {
      "CARTES": { "facile": 12, "normal": 20, "difficile": 30, "expert": 40 },
      "TEMPS_COOP": { "facile": 90, "normal": 150, "difficile": 240, "expert": 330 },
      "CACHE_MS": 1100,
      "POINTS": 10,
      "SERIE": 5,
      "DESSINS": [
        { "e": "🐄", "nom": "Vache" },
        { "e": "🐑", "nom": "Mouton" },
        { "e": "🐔", "nom": "Poule" },
        { "e": "🐝", "nom": "Abeille" },
        { "e": "🐱", "nom": "Chat" },
        { "e": "🐶", "nom": "Chien" },
        { "e": "🐴", "nom": "Cheval" },
        { "e": "🐌", "nom": "Escargot" },
        { "e": "🌻", "nom": "Tournesol" },
        { "e": "🌺", "nom": "Coquelicot" },
        { "e": "🪻", "nom": "Lavande" },
        { "e": "🌷", "nom": "Tulipe" },
        { "e": "🌹", "nom": "Rose" },
        { "e": "🥕", "nom": "Carotte" },
        { "e": "🍎", "nom": "Pomme" },
        { "e": "🍓", "nom": "Fraise" },
        { "e": "🍇", "nom": "Raisin" },
        { "e": "🍅", "nom": "Tomate" },
        { "e": "🍄", "nom": "Champignon" },
        { "e": "🌰", "nom": "Châtaigne" },
        { "e": "🪵", "nom": "Bois" },
        { "e": "🪨", "nom": "Pierre" },
        { "e": "🍯", "nom": "Miel" },
        { "e": "🧶", "nom": "Laine" },
        { "e": "🥚", "nom": "Œuf" },
        { "e": "🥛", "nom": "Lait" },
        { "e": "🐟", "nom": "Poisson" },
        { "e": "⭐‍🌊", "nom": "Étoile de mer" },
        { "e": "🦪", "nom": "Perle" },
        { "e": "🪸", "nom": "Corail" },
        { "e": "🏡", "nom": "Maison" },
        { "e": "🥐", "nom": "Croissant" }
      ]
    }
  },
  "FRAIS": {
    "carotte": true,
    "patate": true,
    "tomate": true,
    "courgette": true,
    "aubergine": true,
    "ble": true,
    "oeuf": true,
    "viande_mouton": true,
    "pomme": true,
    "poire": true,
    "cerise": true,
    "abricot": true,
    "peche": true,
    "truite": true,
    "brochet": true,
    "omble": true,
    "dorade": true,
    "anchois": true,
    "sardine": true,
    "goujon": true,
    "saumon": true,
    "bar": true,
    "carpe": true,
    "gardon": true,
    "tanche": true,
    "perche": true,
    "anguille": true,
    "maquereau": true,
    "merlan": true,
    "rouget": true,
    "sole": true,
    "thon": true,
    "congre": true,
    "lotte": true,
    "faisselle": true,
    "tomme_cave": true,
    "herbes_montagne": true,
    "oignon": true,
    "ail": true,
    "poivron": true,
    "epinard": true,
    "fraise": true,
    "raisin": true,
    "ail_ours": true,
    "salicorne": true,
    "viande_boeuf": true,
    "viande_volaille": true,
    "lait": true,
    "lait_alpage": true,
    "poisson": true,
    "croissant": true,
    "pizza": true,
    "burger": true,
    "frites": true,
    "tomme_alpage": true,
    "mout_houblon": true,
    "fromage_alpage": true,
    "champignon": true,
    "cepe": true,
    "mousseron": true,
    "girolle": true,
    "myrtille": true,
    "baies": true,
    "chataigne": true,
    "noix_coco": true,
    "mures": true,
    "pain": true,
    "fromage_frais": true,
    "confiture_fraises": false,
    "biere_artisanale": false,
    "bocal_legumes": false
  }
};
