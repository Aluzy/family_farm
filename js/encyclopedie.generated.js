// FICHIER GÉNÉRÉ par scripts/build-encyclopedie.mjs à partir de encyclopedie_ferme_familiale.json.
// Ne pas le modifier : changer le fichier JSON, puis lancer
//   node scripts/build-encyclopedie.mjs
export const ENCYCLOPEDIE = {
 "categories": [
  {
   "id": "guides",
   "icone": "🧭",
   "nom": "Comment faire",
   "entrees": [
    {
     "id": "guide_villageois",
     "terme": "Faire venir des villageois",
     "description": "Les villageois arrivent sur la place, pas par le port : il leur faut une maison et de la place au village.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "panneau_village",
       "nom": "Panneau du village",
       "icone": "🪧‍⬜",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 planche, 2 bois"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "boite_aux_lettres",
       "nom": "Boîte aux lettres",
       "icone": "📫‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Logement » (son meuble clé) · Le village le donne pour le projet « Logement en pierre » (son meuble clé) · Atelier : 2 planche, 1 bois"
        ],
        [
         "Prix de vente",
         "20 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "La place",
       "Poser le panneau du village (Atelier : 3 planche, 2 bois) : la place du village, une seule."
      ],
      [
       "Une maison libre",
       "Une pièce close avec un lit libre et une boîte aux lettres contre sa porte (le projet « Logement » en donne les blocs)."
      ],
      [
       "De la place",
       "Le niveau de la place fixe combien de villageois l'île accueille ; il monte par la bourse du village : niveau 1 : 1 villageois ; niveau 2 : 3 villageois (600 pièces) ; niveau 3 : 6 villageois (2 000 pièces) ; niveau 4 : 10 villageois (5 000 pièces) ; niveau 5 : 15 villageois (12 000 pièces)."
      ],
      [
       "L'arrivée",
       "Au plus un villageois tous les 2 jours, de 9 h à 17 h."
      ]
     ]
    },
    {
     "id": "guide_forge",
     "terme": "Ouvrir la forge",
     "description": "La forge est tenue par un villageois devenu forgeron : c'est lui qui en a l'envie, c'est toi qui décides.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "enclume_foyer",
       "nom": "Enclume et foyer",
       "icone": "⚒‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 3 lingot de fer, 4 bois"
        ],
        [
         "Prix de vente",
         "138 pièces"
        ]
       ]
      },
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "enseigne_forge",
       "nom": "Enseigne du forgeron",
       "icone": "🪧‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 charnière, 2 clous"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "L'envie",
       "Un villageois en a l'envie après 10 jours à la tâche « La pierre et le minerai » (5 jours une fois l'école bâtie). Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent."
      ],
      [
       "L'amitié",
       "Être « cordial » avec lui (25 points d'amitié) : lui parler, lui offrir ce qu'il aime."
      ],
      [
       "Le local",
       "Une pièce close (des murs, une porte) avec l'enclume et son foyer (Atelier : 8 pierre, 3 lingot de fer, 4 bois) et un comptoir (Atelier : 4 planche, 4 clous) ; dehors, à 2 cases au plus de la porte, l'enseigne du forgeron (Atelier : 2 planche, 2 charnière, 2 clous)."
      ],
      [
       "La place au village",
       "Le nombre de commerces suit le village : le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; le 3e : 6 villageois et le port au niveau 3 ; le 4e : 8 villageois et le port au niveau 3 ; le 5e : 10 villageois et le port au niveau 4 ; le 6e : 12 villageois et le port au niveau 5."
      ],
      [
       "Lui confier",
       "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place."
      ],
      [
       "Ensuite",
       "L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à 10 cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (25 % du prix). Il apprend de nouvelles pièces quand votre amitié grandit."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Matières",
       "Appris"
      ],
      "lignes": [
       [
        "🧈‍🔩 Lingot de fer",
        "4 minerai de fer, 3 bois",
        "dès l'ouverture"
       ],
       [
        "📌‍🟧 Clous (×4)",
        "1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🔗‍🟥 Charnière (×2)",
        "1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🔪‍🟥 Lame d'outil",
        "1 lingot de fer, 1 bois",
        "dès l'ouverture"
       ],
       [
        "🧈‍🟠 Lingot de cuivre",
        "4 minerai de cuivre, 3 bois",
        "amitié « proche »"
       ],
       [
        "🧈‍🟡 Lingot d'or",
        "4 minerai d'or, 4 bois",
        "amitié « intime »"
       ]
      ]
     }
    },
    {
     "id": "guide_scierie",
     "terme": "Ouvrir la scierie",
     "description": "La scierie est tenue par un villageois devenu menuisier : c'est lui qui en a l'envie, c'est toi qui décides.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "scie_long",
       "nom": "Scie de long et établi",
       "icone": "🪚‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 1 lame d'outil, 2 clous"
        ],
        [
         "Prix de vente",
         "123 pièces"
        ]
       ]
      },
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "enseigne_scierie",
       "nom": "Enseigne du menuisier",
       "icone": "🪧‍⬛",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 charnière, 2 clous"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "L'envie",
       "Un villageois en a l'envie après 10 jours à la tâche « Le bois » (5 jours une fois l'école bâtie). Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent."
      ],
      [
       "L'amitié",
       "Être « cordial » avec lui (25 points d'amitié) : lui parler, lui offrir ce qu'il aime."
      ],
      [
       "Le local",
       "Une pièce close (des murs, une porte) avec la scie de long et l'établi (Atelier : 6 planche, 1 lame d'outil, 2 clous) et un comptoir (Atelier : 4 planche, 4 clous) ; dehors, à 2 cases au plus de la porte, l'enseigne du menuisier (Atelier : 2 planche, 2 charnière, 2 clous)."
      ],
      [
       "La place au village",
       "Le nombre de commerces suit le village : le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; le 3e : 6 villageois et le port au niveau 3 ; le 4e : 8 villageois et le port au niveau 3 ; le 5e : 10 villageois et le port au niveau 4 ; le 6e : 12 villageois et le port au niveau 5."
      ],
      [
       "Lui confier",
       "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place."
      ],
      [
       "Ensuite",
       "L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à 10 cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (25 % du prix). Il apprend de nouvelles pièces quand votre amitié grandit."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Matières",
       "Appris"
      ],
      "lignes": [
       [
        "🪚‍🟧 Planche (×2)",
        "4 bois",
        "dès l'ouverture"
       ],
       [
        "🪑‍🟥 Chaise",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🗄‍🟥 Table de chevet",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "☕‍🟥 Table basse",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🍽‍🟧 Table",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🗄‍🟧 Commode",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "📚‍🟥 Bibliothèque étroite",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "🚪‍🟧 Armoire de chêne",
        "8 planche",
        "amitié « intime »"
       ],
       [
        "🍽‍🟥 Buffet vaisselier",
        "6 planche, 2 pierre",
        "amitié « intime »"
       ],
       [
        "🛏‍🟪 Lit enfant",
        "4 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🛏‍🟦 Lit adulte",
        "6 planche, 2 tissu de laine",
        "amitié « intime »"
       ],
       [
        "🛋‍🟩 Canapé",
        "4 planche, 3 tissu de laine",
        "amitié « intime »"
       ],
       [
        "🧺‍🟧 Tapis tressé",
        "6 fibre",
        "dès l'ouverture"
       ],
       [
        "🟥‍🟥 Tapis rouge",
        "2 tissu de laine, 1 colorant rouge",
        "amitié « proche »"
       ],
       [
        "🟦‍🟥 Tapis bleu",
        "2 tissu de laine, 1 colorant bleu",
        "amitié « proche »"
       ],
       [
        "🖼‍🟧 Tableau : la ferme",
        "1 planche, 1 colorant vert",
        "amitié « proche »"
       ],
       [
        "💐‍🟥 Tableau : le bouquet",
        "1 planche, 1 colorant rouge",
        "amitié « proche »"
       ],
       [
        "🌊‍🟥 Tableau : la mer",
        "1 planche, 2 colorant bleu",
        "amitié « proche »"
       ],
       [
        "🚪‍🟨 Armoire peinte",
        "8 planche, 2 colorant bleu",
        "amitié « intime »"
       ],
       [
        "🪞‍🟥 Armoire à glace",
        "6 planche, 1 lingot de fer",
        "amitié « intime »"
       ],
       [
        "🍞‍🟥 Bas de cuisine à porte",
        "3 planche, 1 pierre",
        "amitié « proche »"
       ],
       [
        "🥄‍🟥 Bas de cuisine à tiroirs",
        "4 planche",
        "amitié « proche »"
       ],
       [
        "🍵‍🟥 Bas de cuisine vitré",
        "3 planche, 1 colorant vert",
        "amitié « proche »"
       ],
       [
        "🗑‍🟥 Poubelle",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "📚‍🟧 Bibliothèque vitrée",
        "6 planche, 1 lingot de fer",
        "amitié « intime »"
       ],
       [
        "💡‍🟥 Lampadaire",
        "1 planche, 1 lingot de fer, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🧸‍🟥 Coffre à jouets",
        "4 planche, 1 colorant rouge",
        "amitié « proche »"
       ],
       [
        "🌳‍🟥 Ficus",
        "1 planche, 1 engrais",
        "dès l'ouverture"
       ],
       [
        "🪴‍🟧 Monstera",
        "1 planche, 2 engrais",
        "amitié « proche »"
       ],
       [
        "🌿‍🟧 Sansevière",
        "1 planche, 1 engrais",
        "dès l'ouverture"
       ],
       [
        "🌵‍🟥 Cactus cierge",
        "1 pierre, 1 engrais",
        "dès l'ouverture"
       ],
       [
        "🌿‍🟥 Fougère",
        "1 planche, 1 engrais, 1 fibre",
        "dès l'ouverture"
       ],
       [
        "🌴‍🟥 Palmier kentia",
        "2 planche, 2 engrais",
        "amitié « proche »"
       ],
       [
        "🍋‍🟥 Citronnier",
        "2 planche, 3 engrais",
        "amitié « proche »"
       ],
       [
        "🌸‍🟥 Orchidée",
        "1 pierre, 2 engrais",
        "amitié « proche »"
       ],
       [
        "🪴‍🟥 Aloe vera",
        "1 pierre, 1 engrais",
        "dès l'ouverture"
       ],
       [
        "🌲‍🟥 Bonsaï",
        "2 pierre, 2 engrais",
        "amitié « intime »"
       ],
       [
        "🪑‍🟩 Tabouret",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "🍽‍🟩 Table à bancs",
        "5 planche",
        "dès l'ouverture"
       ],
       [
        "🍽‍🟦 Table de taverne",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "🍽‍🟪 Table ronde et ses chaises",
        "4 planche",
        "amitié « proche »"
       ],
       [
        "📚‍🟨 Étagère garnie",
        "3 planche, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🧱‍🟩 Buffet chaud",
        "2 planche, 2 lingot de fer",
        "amitié « intime »"
       ],
       [
        "🧥‍🟥 Portemanteau",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🔪‍🟧 Plan de travail",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🏺‍🟧 Étagère à bocaux",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🍳‍🟧 Ustensiles suspendus",
        "2 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🪓‍🟥 Pile de bûches",
        "6 bois",
        "dès l'ouverture"
       ],
       [
        "🪓‍🟧 Tas de bûches",
        "6 bois",
        "dès l'ouverture"
       ],
       [
        "🛍‍🟥 Sacs de farine",
        "4 fibre, 2 farine",
        "dès l'ouverture"
       ],
       [
        "🛢‍🟩 Barrique",
        "2 planche, 1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🛢‍🟦 Tonneau à robinet",
        "2 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🚰‍🟥 Fontaine à eau",
        "1 planche, 2 lingot de fer",
        "amitié « intime »"
       ],
       [
        "🪣‍🟥 Marmite",
        "3 lingot de fer",
        "amitié « proche »"
       ],
       [
        "📋‍🟥 Ardoise du menu",
        "1 planche, 1 pierre",
        "dès l'ouverture"
       ],
       [
        "📋‍🟧 Menu mural",
        "1 planche, 1 pierre",
        "dès l'ouverture"
       ],
       [
        "📌‍🟨 Panneau d'affichage",
        "3 planche, 2 fibre",
        "amitié « proche »"
       ],
       [
        "☂‍🟥 Porte-parapluies",
        "1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🧺‍🟦 Tapis long",
        "2 tissu de laine, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🧺‍🟪 Tapis à franges",
        "2 tissu de laine, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🧺‍🟫 Tapis brodé",
        "2 tissu de laine, 2 fil de laine",
        "amitié « proche »"
       ],
       [
        "🪴‍🟩 Grande fougère en pot",
        "1 pierre, 2 engrais",
        "amitié « proche »"
       ],
       [
        "🪴‍🟦 Petit palmier en pot",
        "1 pierre, 1 engrais",
        "dès l'ouverture"
       ],
       [
        "🌸‍🟨 Tonneau fleuri",
        "2 planche, 2 engrais",
        "amitié « proche »"
       ],
       [
        "🌸‍🟩 Tonneau fleuri mauve",
        "2 planche, 2 engrais",
        "amitié « proche »"
       ],
       [
        "🎏‍🟥 Guirlande de fanions",
        "1 tissu de laine, 2 fibre",
        "dès l'ouverture"
       ],
       [
        "🎏‍🟧 Guirlande de fanions bleus",
        "1 tissu de laine, 2 fibre",
        "dès l'ouverture"
       ],
       [
        "🍜‍🟥 Bol de soupe",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🍜‍🟧 Bol de soupe de tomate",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🍜‍🟨 Bol de velouté",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🍜‍🟩 Bol de porridge",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🍽‍🟫 Assiette de salade",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🍳‍🟨 Assiette d'omelette",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🥤‍🟧 Chope de bois",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "🫖‍🟥 Tasse de bois",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "🫖‍🟧 Tasse",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🥤‍🟨 Gobelet",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🏮‍🟨 Petite lanterne",
        "1 lingot de fer, 1 fibre",
        "amitié « proche »"
       ],
       [
        "🏮‍🟩 Lanterne de cuivre",
        "1 lingot de cuivre, 1 fibre",
        "amitié « proche »"
       ],
       [
        "🕯‍🟥 Bougeoirs",
        "1 lingot de cuivre, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🥥‍🟥 Mortier et pilon",
        "2 pierre",
        "dès l'ouverture"
       ],
       [
        "🧺‍⬛ Corbeille de pain",
        "3 fibre",
        "dès l'ouverture"
       ],
       [
        "🧾‍🟥 Caisse enregistreuse",
        "2 lingot de fer",
        "amitié « intime »"
       ],
       [
        "🍻‍🟥 Chopes de bière",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "🥨‍🟥 Planche à pain",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "🫓‍🟥 Pains sur leur planche",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🎱‍🟥 Billard",
        "6 planche, 2 fibre, 1 lingot de fer",
        "amitié « intime »"
       ],
       [
        "🛋‍🟪 Canapé à coussins",
        "4 planche, 4 fibre",
        "amitié « proche »"
       ],
       [
        "♟‍🟥 Table basse aux échecs",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "📌‍🟩 Panneau de liège",
        "2 planche, 1 fibre",
        "dès l'ouverture"
       ],
       [
        "💡‍🟧 Guirlande d'ampoules",
        "1 lingot de cuivre, 2 fibre",
        "amitié « proche »"
       ],
       [
        "📚‍🟩 Étagère de livres et de jeux",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "♟‍🟧 Table d'échecs et ses chaises",
        "5 planche, 1 pierre",
        "amitié « proche »"
       ],
       [
        "🎯‍🟥 Cible de fléchettes",
        "1 planche, 1 fibre",
        "dès l'ouverture"
       ],
       [
        "📋‍🟨 Ardoise des scores",
        "1 planche, 1 pierre",
        "dès l'ouverture"
       ],
       [
        "🫗‍🟥 Coin café",
        "6 planche, 2 lingot de fer, 1 pierre",
        "amitié « intime »"
       ],
       [
        "🎏‍🟨 Fanions de couleurs",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "🎌‍🟥 Paillasson",
        "3 fibre",
        "dès l'ouverture"
       ],
       [
        "📻‍🟥 Gramophone",
        "2 planche, 2 lingot de cuivre",
        "amitié « intime »"
       ],
       [
        "🎸‍🟥 Guitare",
        "2 planche, 1 fibre",
        "amitié « proche »"
       ],
       [
        "🎱‍🟧 Porte-queues de billard",
        "3 planche",
        "amitié « proche »"
       ],
       [
        "🎲‍🟥 Jeux de société",
        "1 planche, 1 fibre",
        "dès l'ouverture"
       ],
       [
        "🍵‍🟧 Tasses à café",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "🧉‍🟥 Grande tasse",
        "1 pierre",
        "dès l'ouverture"
       ],
       [
        "📄‍🟥 Papiers",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "✉‍🟥 Lettres",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "🛁‍🟥 Abreuvoir",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🐄‍🟥 Bottes de foin",
        "6 paille",
        "dès l'ouverture"
       ],
       [
        "🐐‍🟥 Botte de foin",
        "3 paille",
        "dès l'ouverture"
       ],
       [
        "🛍‍🟧 Sacs de grain",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "🛢‍🟪 Tonneau de grain",
        "2 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🪣‍🟧 Seau d'eau",
        "1 planche, 1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🔱‍🟥 Fourche",
        "1 planche, 1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🧹‍🟥 Balai de paille",
        "1 planche, 2 paille",
        "dès l'ouverture"
       ],
       [
        "🪑‍🟦 Tabouret de traite",
        "1 planche",
        "dès l'ouverture"
       ],
       [
        "🍼‍🟥 Bidons de lait",
        "2 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🏮‍🟦 Lanterne d'étable",
        "1 lingot de fer, 1 fibre",
        "amitié « proche »"
       ],
       [
        "🐴‍🟥 Fer à cheval",
        "1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🪺‍🟧 Panier d'œufs frais",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "🐔‍🟥 Perchoir",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🐣‍🟥 Parc à poussins",
        "3 planche, 2 paille",
        "amitié « proche »"
       ],
       [
        "🧃‍🟧 Abreuvoir à volaille",
        "1 lingot de fer",
        "dès l'ouverture"
       ],
       [
        "🌽‍🟥 Auge à grain",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🛍‍🟨 Sacs d'aliment",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "🧺‍⬜ Panier de grain",
        "2 fibre",
        "dès l'ouverture"
       ],
       [
        "🍞‍🟧 Four à pain",
        "8 pierre, 1 planche",
        "amitié « proche »"
       ],
       [
        "🥐‍🟥 Comptoir vitré à pains",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🥖‍🟧 Étagère à pain",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🫓‍🟧 Établi de pétrissage",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🥣‍🟥 Pétrin en bois",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🥖‍🟨 Panier à baguettes",
        "2 planche, 2 fibre",
        "dès l'ouverture"
       ],
       [
        "🌾‍🟥 Meuble à farines",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🥐‍🟧 Présentoir à viennoiseries",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🪑‍🟪 Banc d'attente",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "📋‍🟩 Chevalet du menu",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "📏‍🟥 Comptoir à mesurer",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "👗‍🟥 Portant à vêtements",
        "1 lingot de fer, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🧶‍🟦 Étagère à tissus",
        "4 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🧵‍🟥 Meuble à bobines",
        "4 planche, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🪡‍🟥 Table de couture",
        "3 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "👚‍🟥 Mannequin de couture",
        "1 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🚪‍🟪 Cabine d'essayage",
        "4 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🪞‍🟧 Miroir psyché",
        "2 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "👒‍🟥 Présentoir à chapeaux",
        "2 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🧶‍🟪 Étagère à laines",
        "4 planche, 3 fibre",
        "amitié « proche »"
       ],
       [
        "🪚‍🟨 Établi de menuisier",
        "5 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🪚‍🟩 Table de sciage",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🪵‍🟩 Rack à planches",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "🗄‍🟦 Armoire sculptée",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "🪵‍🟦 Table en bois massif",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "🪑‍🟫 Chaise d'artisan",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🗄‍🟪 Buffet en chêne",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "🔨‍🟥 Râtelier à outils",
        "3 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "⚙‍🟥 Tour à bois",
        "4 planche, 2 lingot de fer",
        "amitié « intime »"
       ],
       [
        "🧰‍🟨 Coffre de chantier",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🔥‍🟪 Fourneau de forge",
        "8 pierre, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "⚒‍🟧 Enclume sur billot",
        "1 planche, 2 lingot de fer",
        "amitié « proche »"
       ],
       [
        "💨‍🟥 Grand soufflet",
        "3 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🔧‍🟥 Établi à étau",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "💧‍🟥 Bac de trempe",
        "4 pierre, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🔨‍🟧 Support à outils",
        "3 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "⚫‍🟥 Coffre à charbon",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🪙‍🟥 Étagère à lingots",
        "2 lingot de fer, 2 planche",
        "amitié « proche »"
       ],
       [
        "📝‍🟥 Bureau du maître",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "✏‍🟥 Tableau noir mural",
        "2 planche, 2 pierre",
        "dès l'ouverture"
       ],
       [
        "✏‍🟧 Pupitre d'écolier",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🪑‍⬛ Banc d'école",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "📚‍🟦 Bibliothèque scolaire",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "🗃‍🟧 Casiers à ardoises",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "📖‍🟥 Table de lecture",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🌍‍🟥 Carte et globe",
        "3 planche, 1 lingot de cuivre",
        "amitié « proche »"
       ],
       [
        "🧥‍🟧 Portemanteau d'école",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🔥‍🟫 Poêle à bois",
        "2 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🌱‍🟩 Meuble à tiroirs de graines",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "🫙‍🟩 Étagère à bocaux de graines",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "⚖‍🟥 Comptoir de pesée",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🌻‍🟥 Présentoir à sachets",
        "2 planche",
        "dès l'ouverture"
       ],
       [
        "🌿‍🟦 Table de germination",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🪴‍🟪 Étagère de culture",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🔬‍🟥 Bureau de botaniste",
        "4 planche, 1 lingot de cuivre",
        "amitié « proche »"
       ],
       [
        "🌾‍🟧 Palette de sacs de graines",
        "2 planche, 4 fibre",
        "dès l'ouverture"
       ],
       [
        "🌿‍🟪 Séchoir à plantes",
        "3 planche, 1 corde",
        "dès l'ouverture"
       ],
       [
        "🛒‍🟨 Chariot à graines",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🧀‍🟨 Étagère d'affinage",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🧀‍🟩 Comptoir vitré à fromages",
        "4 planche, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🧀‍🟦 Presse à fromage",
        "1 planche, 2 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🧈‍🟥 Baratte à beurre",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "🥛‍🟥 Rack à bidons de lait",
        "2 lingot de fer, 1 planche",
        "amitié « proche »"
       ],
       [
        "🧀‍🟪 Table d'égouttage",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🍽‍⬛ Vaisselier",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "🧀‍🟫 Niche à fromages",
        "5 pierre, 2 planche",
        "amitié « proche »"
       ],
       [
        "📦‍🟥 Présentoir à paniers",
        "1 planche, 4 fibre",
        "dès l'ouverture"
       ],
       [
        "🪑‍⬜ Banc de dégustation",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🏛‍🟥 Bureau du maire",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "💺‍🟥 Fauteuil du maire",
        "2 planche, 1 tissu de laine",
        "amitié « proche »"
       ],
       [
        "🏛‍🟧 Table du conseil",
        "6 planche",
        "amitié « proche »"
       ],
       [
        "🎤‍🟥 Pupitre de discours",
        "3 planche, 1 lingot de cuivre",
        "amitié « proche »"
       ],
       [
        "🗄‍🟫 Meuble d'archives",
        "3 lingot de fer",
        "amitié « intime »"
       ],
       [
        "📚‍🟪 Bibliothèque des actes",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "🛎‍🟥 Comptoir d'accueil",
        "5 planche",
        "amitié « proche »"
       ],
       [
        "📌‍🟦 Tableau d'affichage",
        "3 planche",
        "dès l'ouverture"
       ],
       [
        "💺‍🟧 Banc du public",
        "4 planche",
        "dès l'ouverture"
       ],
       [
        "🏆‍🟥 Vitrine d'honneur",
        "3 planche, 1 lingot de fer",
        "amitié « proche »"
       ]
      ]
     }
    },
    {
     "id": "guide_boulangerie",
     "terme": "Ouvrir la boulangerie",
     "description": "La boulangerie est tenue par un villageois devenu boulanger : c'est lui qui en a l'envie, c'est toi qui décides.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "four_boulanger",
       "nom": "Four à bois et étal à pains",
       "icone": "🥖‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 10 pierre, 2 planche, 4 bois"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "enseigne_boulangerie",
       "nom": "Enseigne du boulanger",
       "icone": "🪧‍🟧",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 charnière, 2 clous"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "L'envie",
       "Un villageois en a l'envie après 10 jours à la tâche « Les champs » (5 jours une fois l'école bâtie). Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent."
      ],
      [
       "L'amitié",
       "Être « cordial » avec lui (25 points d'amitié) : lui parler, lui offrir ce qu'il aime."
      ],
      [
       "Le local",
       "Une pièce close (des murs, une porte) avec le four à bois et l'étal à pains (Atelier : 10 pierre, 2 planche, 4 bois) et un comptoir (Atelier : 4 planche, 4 clous) ; dehors, à 2 cases au plus de la porte, l'enseigne du boulanger (Atelier : 2 planche, 2 charnière, 2 clous)."
      ],
      [
       "La place au village",
       "Le nombre de commerces suit le village : le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; le 3e : 6 villageois et le port au niveau 3 ; le 4e : 8 villageois et le port au niveau 3 ; le 5e : 10 villageois et le port au niveau 4 ; le 6e : 12 villageois et le port au niveau 5."
      ],
      [
       "Lui confier",
       "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place."
      ],
      [
       "Ensuite",
       "L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à 10 cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (25 % du prix). Il apprend de nouvelles pièces quand votre amitié grandit."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Matières",
       "Appris"
      ],
      "lignes": [
       [
        "🍞 Pain (×2)",
        "5 farine",
        "dès l'ouverture"
       ],
       [
        "🥧 Tarte aux pommes",
        "2 farine, 3 pomme, 1 œuf",
        "dès l'ouverture"
       ],
       [
        "🥧‍🫐 Tarte aux myrtilles",
        "2 farine, 4 myrtille, 1 sucre",
        "amitié « proche »"
       ],
       [
        "🍰 Tarte aux fraises",
        "2 farine, 3 fraise, 1 œuf",
        "amitié « proche »"
       ],
       [
        "🍞‍🍯 Pain d'épices",
        "2 farine, 1 miel, 1 épices",
        "amitié « intime »"
       ]
      ]
     }
    },
    {
     "id": "guide_fromagerie",
     "terme": "Ouvrir la fromagerie",
     "description": "La fromagerie est tenue par un villageois devenu fromager : c'est lui qui en a l'envie, c'est toi qui décides.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "cave_affinage",
       "nom": "Cave d'affinage",
       "icone": "🧀‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 6 pierre, 2 clous"
        ],
        [
         "Prix de vente",
         "102 pièces"
        ]
       ]
      },
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "enseigne_fromagerie",
       "nom": "Enseigne du fromager",
       "icone": "🪧‍🟪",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 charnière, 2 clous"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "L'envie",
       "Un villageois en a l'envie après 10 jours à la tâche « Les bêtes » (5 jours une fois l'école bâtie). Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent."
      ],
      [
       "L'amitié",
       "Être « cordial » avec lui (25 points d'amitié) : lui parler, lui offrir ce qu'il aime."
      ],
      [
       "Le local",
       "Une pièce close (des murs, une porte) avec la cave d'affinage (Atelier : 6 planche, 6 pierre, 2 clous) et un comptoir (Atelier : 4 planche, 4 clous) ; dehors, à 2 cases au plus de la porte, l'enseigne du fromager (Atelier : 2 planche, 2 charnière, 2 clous)."
      ],
      [
       "La place au village",
       "Le nombre de commerces suit le village : le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; le 3e : 6 villageois et le port au niveau 3 ; le 4e : 8 villageois et le port au niveau 3 ; le 5e : 10 villageois et le port au niveau 4 ; le 6e : 12 villageois et le port au niveau 5."
      ],
      [
       "Lui confier",
       "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place."
      ],
      [
       "Ensuite",
       "L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à 10 cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (25 % du prix). Il apprend de nouvelles pièces quand votre amitié grandit."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Matières",
       "Appris"
      ],
      "lignes": [
       [
        "🫙‍🟧 Faisselle",
        "2 lait",
        "dès l'ouverture"
       ],
       [
        "🧀‍🟧 Tomme de cave",
        "2 faisselle",
        "dès l'ouverture"
       ]
      ]
     }
    },
    {
     "id": "guide_mercerie",
     "terme": "Ouvrir la mercerie",
     "description": "La mercerie est tenue par un villageois devenu mercier : c'est lui qui en a l'envie, c'est toi qui décides.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "rouet_metier",
       "nom": "Rouet et métier à tisser",
       "icone": "🧶‍🟩",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 2 bois, 4 fibre"
        ],
        [
         "Prix de vente",
         "66 pièces"
        ]
       ]
      },
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "enseigne_mercerie",
       "nom": "Enseigne de la mercerie",
       "icone": "🪧‍🟫",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 charnière, 2 clous"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "L'envie",
       "Un villageois en a l'envie après 10 jours à la tâche « Les bêtes » (5 jours une fois l'école bâtie). Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent."
      ],
      [
       "L'amitié",
       "Être « cordial » avec lui (25 points d'amitié) : lui parler, lui offrir ce qu'il aime."
      ],
      [
       "Le local",
       "Une pièce close (des murs, une porte) avec le rouet et le métier à tisser (Atelier : 6 planche, 2 bois, 4 fibre) et un comptoir (Atelier : 4 planche, 4 clous) ; dehors, à 2 cases au plus de la porte, l'enseigne de la mercerie (Atelier : 2 planche, 2 charnière, 2 clous)."
      ],
      [
       "La place au village",
       "Le nombre de commerces suit le village : le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; le 3e : 6 villageois et le port au niveau 3 ; le 4e : 8 villageois et le port au niveau 3 ; le 5e : 10 villageois et le port au niveau 4 ; le 6e : 12 villageois et le port au niveau 5."
      ],
      [
       "Lui confier",
       "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place."
      ],
      [
       "Ensuite",
       "L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à 10 cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (25 % du prix). Il apprend de nouvelles pièces quand votre amitié grandit."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Matières",
       "Appris"
      ],
      "lignes": [
       [
        "🧤‍🟫 Gants de travail",
        "1 tissu de laine",
        "dès l'ouverture"
       ],
       [
        "👖‍🔧 Salopette solide",
        "2 tissu de laine, 1 lingot de fer",
        "amitié « proche »"
       ],
       [
        "🧵 Tissu de laine",
        "2 fil de laine",
        "dès l'ouverture"
       ],
       [
        "🪢‍🟥 Fil de laine (×2)",
        "2 laine",
        "dès l'ouverture"
       ],
       [
        "🥼‍🌱 Tablier de jardinier",
        "8 fibre",
        "dès l'ouverture"
       ],
       [
        "🟥‍🟥 Tapis rouge",
        "2 tissu de laine, 1 colorant rouge",
        "amitié « proche »"
       ],
       [
        "🟦‍🟥 Tapis bleu",
        "2 tissu de laine, 1 colorant bleu",
        "amitié « proche »"
       ],
       [
        "🧺‍🟦 Tapis long",
        "2 tissu de laine, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🧺‍🟪 Tapis à franges",
        "2 tissu de laine, 2 fibre",
        "amitié « proche »"
       ],
       [
        "🧺‍🟫 Tapis brodé",
        "2 tissu de laine, 2 fil de laine",
        "amitié « proche »"
       ],
       [
        "🎌‍🟥 Paillasson",
        "3 fibre",
        "dès l'ouverture"
       ]
      ]
     }
    },
    {
     "id": "guide_epicerie",
     "terme": "Ouvrir l'épicerie",
     "description": "L'épicerie est tenue par un villageois devenu épicier : c'est lui qui en a l'envie, c'est toi qui décides.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "etabli_epicerie",
       "nom": "Établi et rayons de l'épicerie",
       "icone": "🫙‍🟨",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 planche, 2 clous, 2 pierre"
        ],
        [
         "Prix de vente",
         "102 pièces"
        ]
       ]
      },
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "enseigne_epicerie",
       "nom": "Enseigne de l'épicier",
       "icone": "🪧‍🔴",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 charnière, 2 clous"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "L'envie",
       "Un villageois en a l'envie après 10 jours à la tâche « La cueillette » (5 jours une fois l'école bâtie). Il le dit quand on lui parle ; sa fiche et l'onglet 💭 Vocations de la mairie le montrent."
      ],
      [
       "L'amitié",
       "Être « cordial » avec lui (25 points d'amitié) : lui parler, lui offrir ce qu'il aime."
      ],
      [
       "Le local",
       "Une pièce close (des murs, une porte) avec l'établi et les rayons de l'épicerie (Atelier : 8 planche, 2 clous, 2 pierre) et un comptoir (Atelier : 4 planche, 4 clous) ; dehors, à 2 cases au plus de la porte, l'enseigne de l'épicier (Atelier : 2 planche, 2 charnière, 2 clous)."
      ],
      [
       "La place au village",
       "Le nombre de commerces suit le village : le premier : 1 villageois ; le 2e : 4 villageois et le port au niveau 2 ; le 3e : 6 villageois et le port au niveau 3 ; le 4e : 8 villageois et le port au niveau 3 ; le 5e : 10 villageois et le port au niveau 4 ; le 6e : 12 villageois et le port au niveau 5."
      ],
      [
       "Lui confier",
       "« Lui confier » sur sa fiche, ou dans l'onglet 💭 Vocations de la mairie. L'ouverture donne une fête sur la place."
      ],
      [
       "Ensuite",
       "L'artisan achète ses matières au coffre commun et vend à son comptoir. Un coffre posé à 10 cases au plus de l'établi ou du comptoir devient le coffre du commerce : on y dépose la matière d'une commande à façon (25 % du prix). Il apprend de nouvelles pièces quand votre amitié grandit."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Matières",
       "Appris"
      ],
      "lignes": [
       [
        "🛢‍🟨 Huile de tournesol",
        "3 graines de tournesol",
        "dès l'ouverture"
       ],
       [
        "🫙 Bocal de légumes",
        "4 au choix (carotte, patate, tomate, courgette, aubergine, oignon, poivron, épinard, ail des ours, salicorne)",
        "dès l'ouverture"
       ],
       [
        "🫙‍🌰 Crème de marrons",
        "4 châtaigne, 1 sucre",
        "amitié « proche »"
       ],
       [
        "🍬 Sucre",
        "toujours à l'étal",
        "—"
       ],
       [
        "🌶 Épices",
        "toujours à l'étal",
        "—"
       ]
      ]
     }
    },
    {
     "id": "guide_projet_mairie",
     "terme": "Bâtir : mairie",
     "description": "🏛️ Mairie : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "tableau_liege",
       "nom": "Tableau en liège",
       "icone": "📌‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Mairie » (son meuble clé)"
        ],
        [
         "Prix de vente",
         "40 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut la place du village au niveau 2."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 1 500 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 28 mur en pierre, 4 fenêtre, 1 porte, 1 tableau en liège. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en pierre (portes et fenêtres comptent pour tous), et le tableau en liège accroché à un de ses murs, dedans ou sur la façade. Les blocs donnés ne se comptent pas : ce qui reste est à toi."
      ],
      [
       "Ce qu'il apporte",
       "Son tableau en liège règle la taxe ; elle ouvre les autres projets."
      ]
     ]
    },
    {
     "id": "guide_projet_logement",
     "terme": "Bâtir : logement",
     "description": "🏠 Logement (se refait) : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "boite_aux_lettres",
       "nom": "Boîte aux lettres",
       "icone": "📫‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Logement » (son meuble clé) · Le village le donne pour le projet « Logement en pierre » (son meuble clé) · Atelier : 2 planche, 1 bois"
        ],
        [
         "Prix de vente",
         "20 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut la place du village posée."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 400 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 22 mur en bois, 2 fenêtre, 1 porte, 1 paillasse, 1 boîte aux lettres. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en bois avec un lit (la paillasse), et la boîte aux lettres contre sa porte."
      ],
      [
       "Ce qu'il apporte",
       "Une maison de plus pour un villageois qui arrive."
      ]
     ]
    },
    {
     "id": "guide_projet_logement_pierre",
     "terme": "Bâtir : logement en pierre",
     "description": "🏘️ Logement en pierre (se refait) : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "boite_aux_lettres",
       "nom": "Boîte aux lettres",
       "icone": "📫‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Logement » (son meuble clé) · Le village le donne pour le projet « Logement en pierre » (son meuble clé) · Atelier : 2 planche, 1 bois"
        ],
        [
         "Prix de vente",
         "20 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut la place du village posée et mairie bâtie."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 400 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 22 mur en pierre, 2 fenêtre, 1 porte, 1 paillasse, 1 boîte aux lettres. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en pierre avec un lit (la paillasse), et la boîte aux lettres contre sa porte."
      ],
      [
       "Ce qu'il apporte",
       "Une maison de plus pour un villageois qui arrive, en pierre (même prix, même effet que celle en bois)."
      ]
     ]
    },
    {
     "id": "guide_projet_restaurant",
     "terme": "Bâtir : restaurant communautaire",
     "description": "🍲 Restaurant communautaire : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "comptoir",
       "nom": "Comptoir",
       "icone": "🏪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Restaurant communautaire » (son meuble clé) · Atelier : 4 planche, 4 clous"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut mairie bâtie."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 2 500 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 32 mur en pierre, 4 fenêtre, 1 porte, 1 comptoir. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en pierre (portes et fenêtres comptent pour tous), et le comptoir dedans. Les blocs donnés ne se comptent pas : ce qui reste est à toi."
      ],
      [
       "Ce qu'il apporte",
       "Les villageois y mangent : un plat y donne une action de plus le lendemain."
      ]
     ]
    },
    {
     "id": "guide_projet_ecole",
     "terme": "Bâtir : école",
     "description": "🏫 École : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "tableau_ardoise",
       "nom": "Tableau noir",
       "icone": "🧑‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « École » (son meuble clé)"
        ],
        [
         "Prix de vente",
         "40 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut mairie bâtie."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 3 000 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 32 mur en pierre, 6 fenêtre, 1 porte, 1 tableau noir. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en pierre (portes et fenêtres comptent pour tous), et le tableau noir accroché à un de ses murs, dedans ou sur la façade. Les blocs donnés ne se comptent pas : ce qui reste est à toi."
      ],
      [
       "Ce qu'il apporte",
       "Un villageois apprend un métier plus vite : l'envie d'artisan vient deux fois plus tôt. Son tableau noir envoie un villageois s'y former, payé par la bourse du village."
      ]
     ]
    },
    {
     "id": "guide_projet_divertissement",
     "terme": "Bâtir : lieu de divertissement",
     "description": "🎹 Lieu de divertissement : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "piano_droit",
       "nom": "Piano droit",
       "icone": "🎹‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Lieu de divertissement » (son meuble clé)"
        ],
        [
         "Prix de vente",
         "120 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut mairie bâtie."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 2 000 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 32 mur en bois, 4 fenêtre, 1 porte, 1 piano droit. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en bois (portes et fenêtres comptent pour tous), et le piano droit dedans. Les blocs donnés ne se comptent pas : ce qui reste est à toi."
      ],
      [
       "Ce qu'il apporte",
       "L'amitié monte moitié plus vite au village."
      ]
     ]
    },
    {
     "id": "guide_projet_banque_graines",
     "terme": "Bâtir : banque de graines",
     "description": "🌱 Banque de graines : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "grainetier",
       "nom": "Grainetier",
       "icone": "🗄‍🟨",
       "lignes": [
        [
         "Vient de",
         "Le village le donne pour le projet « Banque de graines » (son meuble clé)"
        ],
        [
         "Prix de vente",
         "60 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Il faut mairie bâtie."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village), un projet à la fois. La bourse du village (la taxe, les dons) paie 2 000 pièces dès qu'elle les a."
      ],
      [
       "Les blocs",
       "Le village te donne : 28 mur en bois, 4 fenêtre, 1 porte, 1 grainetier. Tu les poses où tu veux, de la forme que tu veux."
      ],
      [
       "Le finir",
       "Une pièce close aux murs en bois (portes et fenêtres comptent pour tous), et le grainetier dedans. Les blocs donnés ne se comptent pas : ce qui reste est à toi."
      ],
      [
       "Ce qu'il apporte",
       "Elle garde une semence de chaque espèce de l'île, en collections (arbres, fruitiers, buissons, fleurs, herbes, champignons, potager) ; une espèce perdue, elle en rend des semences. Elle ne vend rien."
      ]
     ]
    },
    {
     "id": "guide_projet_port",
     "terme": "Développer le port",
     "description": "⚓ Développer le port (se refait) : un projet du village, payé par sa bourse.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "etapes": [
      [
       "Avant",
       "Il faut le port posé (son comptoir au bord de la mer)."
      ],
      [
       "Le choisir",
       "À la fenêtre de la place (le panneau du village). La bourse du village paie le prochain niveau dès qu'elle a la somme (niveau 2 : 1 800 ; niveau 3 : 5 000 ; niveau 4 : 11 000 ; niveau 5 : 24 000 pièces)."
      ],
      [
       "Ensuite",
       "Le port monte d'un niveau : un quai plus long. Le projet se refait jusqu'au dernier niveau."
      ]
     ]
    },
    {
     "id": "guide_batiment_poulailler",
     "terme": "Bâtir : le Poulailler",
     "description": "🐔 Le Poulailler : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "nichoir",
       "nom": "Nichoir",
       "icone": "🪺‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 3 fibre"
        ],
        [
         "Prix de vente",
         "39 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Le niveau 3 du joueur : avant, son bloc clé ne paraît pas à l'Atelier."
      ],
      [
       "Le bloc clé",
       "Nichoir (Atelier : 4 planche, 3 fibre), posé dans une pièce close (des murs tout autour, sans toucher le bord de la carte)."
      ],
      [
       "Deux portes",
       "Une porte de l'enceinte donne sur le dehors ; une autre donne dans l'enclos."
      ],
      [
       "L'enclos",
       "Des barrières (Atelier : 1 planche) tout autour de la case devant la seconde porte, jointes aux murs, sans ouverture (1200 cases au plus). Laisse libre la case devant la porte."
      ],
      [
       "La place",
       "Une case libre par poule, dans l'enceinte (hors nichoir) et dans l'enclos."
      ],
      [
       "Les poules",
       "Elles ne s'achètent pas : un nid garni (Atelier : 4 fibre, 3 blé) en fait venir une. Son niveau fixe combien il en loge (4, 8, 12, 16, 24) ; il monte dans sa fenêtre (100, 220, 450, 900 pièces)."
      ],
      [
       "Ensuite",
       "Chaque nuit, une poule nourrie pond 1 œuf : 2 poules mangent 1 blé, pris au Silo."
      ]
     ]
    },
    {
     "id": "guide_batiment_paturage",
     "terme": "Bâtir : l'Étable",
     "description": "🐑 L'Étable : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "mangeoire",
       "nom": "Mangeoire",
       "icone": "🛶‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 4 pierre, 2 fibre"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Le niveau 5 du joueur : avant, son bloc clé ne paraît pas à l'Atelier."
      ],
      [
       "Le bloc clé",
       "Mangeoire (Atelier : 6 planche, 4 pierre, 2 fibre), posé dans une pièce close (des murs tout autour, sans toucher le bord de la carte)."
      ],
      [
       "Deux portes",
       "Une porte de l'enceinte donne sur le dehors ; une autre donne dans l'enclos."
      ],
      [
       "L'enclos",
       "Des barrières (Atelier : 1 planche) tout autour de la case devant la seconde porte, jointes aux murs, sans ouverture (1200 cases au plus). Laisse libre la case devant la porte."
      ],
      [
       "La place",
       "Une case libre par place (un mouton en prend 1, une vache 3), dans l'enceinte (hors mangeoire) et dans l'enclos."
      ],
      [
       "Les bêtes",
       "Elles ne s'achètent pas : une pierre à sel et du foin font venir un mouton (Atelier : 4 pierre, 6 paille, 4 fibre) ou une vache (6 pierre, 12 paille, 2 planche)."
      ],
      [
       "Ensuite",
       "Chaque nuit, un mouton mange 1 paille et sa laine se tond tous les 2 jours nourris ; une vache mange 2 paille et donne 1 lait."
      ]
     ]
    },
    {
     "id": "guide_batiment_ecurie",
     "terme": "Bâtir : l'Écurie",
     "description": "🐴 L'Écurie : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "ratelier",
       "nom": "Râtelier",
       "icone": "🌾‍🪜",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 2 fibre"
        ],
        [
         "Prix de vente",
         "38 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Le niveau 6 du joueur : avant, son bloc clé ne paraît pas à l'Atelier."
      ],
      [
       "Le bloc clé",
       "Râtelier (Atelier : 4 planche, 2 fibre), posé dans une pièce close (des murs tout autour, sans toucher le bord de la carte)."
      ],
      [
       "La porte",
       "Une porte de l'enceinte donne sur le dehors (pas d'enclos)."
      ],
      [
       "La place",
       "2 cases libres dans l'enceinte, hors le râtelier."
      ],
      [
       "Le cheval",
       "Un licol et des friandises (Atelier : 2 corde, 6 carotte, 4 pomme) le font venir. En selle, tu vas 1,4 fois plus vite ; il mange 2 paille par nuit."
      ]
     ]
    },
    {
     "id": "guide_batiment_serre",
     "terme": "Bâtir : la Serre",
     "description": "🌱 La Serre : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "bac_semis",
       "nom": "Bac à semis",
       "icone": "🎍‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 planche, 4 pierre, 4 fibre"
        ],
        [
         "Prix de vente",
         "96 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Le niveau 7 du joueur : avant, son bloc clé ne paraît pas à l'Atelier."
      ],
      [
       "Le bloc clé",
       "Bac à semis (Atelier : 8 planche, 4 pierre, 4 fibre), posé dans une pièce close (des murs tout autour, sans toucher le bord de la carte) avec une porte."
      ],
      [
       "Les bacs",
       "Ses murs deviennent du verre. Chaque case libre de la pièce, hors le passage derrière ses portes, se laboure à la houe : un bac de culture, sans compter dans le plafond de terre. Pour une plus grande serre, agrandis la pièce."
      ],
      [
       "Ensuite",
       "Le cacao, la vanille et le café ne poussent que là ; quelques légumes aussi. Seul l'asperseur peut y entrer : on rebouche un bac et on l'y pose."
      ]
     ]
    },
    {
     "id": "guide_batiment_silo",
     "terme": "Bâtir : le Silo",
     "description": "🛖 Le Silo : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "bloc_silo",
       "nom": "Bloc de silo",
       "icone": "🗃‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 planche, 1 pierre"
        ],
        [
         "Prix de vente",
         "30 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Le niveau 3 du joueur : avant, son bloc clé ne paraît pas à l'Atelier."
      ],
      [
       "Les blocs",
       "Des blocs de silo (Atelier : 3 planche, 1 pierre), posés dehors côte à côte, sur une même rangée."
      ],
      [
       "La forme",
       "2 colonnes hautes de 3 blocs au moins : un bloc posé sur un autre rehausse sa colonne (6 au plus). Un seul silo."
      ],
      [
       "Ensuite",
       "Chaque bloc garde 10 blés ; on l'agrandit en largeur ou en hauteur. Le blé ne se sème qu'une fois le Silo bâti ; il nourrit les poules et le moulin."
      ]
     ]
    },
    {
     "id": "guide_batiment_moulin",
     "terme": "Bâtir : le Moulin",
     "description": "⚙️ Le Moulin : un bâtiment de la ferme, que tu bâtis toi-même autour de son bloc clé.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "fiche": [
      {
       "objet": "meule",
       "nom": "Meule",
       "icone": "🪨‍⚙️",
       "lignes": [
        [
         "Vient de",
         "Atelier : 10 pierre, 4 planche"
        ],
        [
         "Prix de vente",
         "78 pièces"
        ]
       ]
      }
     ],
     "etapes": [
      [
       "Avant",
       "Le niveau 4 du joueur : avant, son bloc clé ne paraît pas à l'Atelier."
      ],
      [
       "La meule",
       "Meule (Atelier : 10 pierre, 4 planche), posée au centre d'une pièce close (des murs tout autour, sans toucher le bord de la carte) avec une porte."
      ],
      [
       "La tour",
       "Tous les murs de la pièce hauts de 3 blocs : en mode Construire, choisis le niveau 1 puis 2 et touche les murs pour les rehausser."
      ],
      [
       "Ensuite",
       "Il moud le blé en farine (1 blé, 1 farine, en 5 secondes), sans courant ; la mouture se lance dans sa fenêtre. Sa voilure tourne quand il moud."
      ]
     ]
    },
    {
     "id": "guide_gestes",
     "terme": "Gagner des gestes",
     "description": "Chaque outil a ses gestes du jour : la houe, l'arrosoir, la hache, la pioche, la faux, la canne, la cueillette, la cuisine. Labourer, arroser, couper, piocher, faucher, pêcher, cueillir et cuisiner en coûtent un ; ramasser, semer, récolter, fabriquer, vendre et bâtir ne coûtent rien.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "etapes": [
      [
       "Monter de niveau",
       "Chaque niveau du joueur donne +1 geste à chaque outil."
      ],
      [
       "Manger",
       "Un repas remet les compteurs à zéro ; un plat donne +1 geste par outil jusqu'au repas suivant. Certains plats en donnent plus (le tableau)."
      ],
      [
       "Porter son équipement",
       "Le chapeau de paille, les gants, le tablier, la salopette : depuis la fiche du personnage, dans la fenêtre Famille."
      ],
      [
       "Pratiquer",
       "Chaque compétence donne un geste de plus à ses outils aux niveaux 3 et 7."
      ],
      [
       "Ne pas sauter de repas",
       "Une journée sans repas retire 1 geste par outil le lendemain (jamais moins de 1)."
      ]
     ],
     "tableau": {
      "colonnes": [
       "Source",
       "Gestes"
      ],
      "lignes": [
       [
        "Ton niveau",
        "8 gestes par jour et par outil, +1 par niveau"
       ],
       [
        "Un repas",
        "remet tous les compteurs à zéro, à n'importe quelle heure (« Manger »)"
       ],
       [
        "Un plat",
        "+1 geste par outil jusqu'au repas suivant"
       ],
       [
        "Le restaurant communautaire bâti",
        "+1 de plus pour un plat"
       ],
       [
        "🧀‍🟧 Tomme de cave",
        "+1 geste par outil jusqu'à 22 h"
       ],
       [
        "🥘 Gratin de patates",
        "+2 gestes par outil jusqu'à 22 h"
       ],
       [
        "🥧‍🥬 Quiche aux épinards",
        "+1 geste par outil jusqu'à 22 h"
       ],
       [
        "🫕 Raclette",
        "+3 gestes par outil jusqu'à 22 h"
       ],
       [
        "👒‍🌾 Chapeau de paille",
        "+1 geste par jour à la houe, l'arrosoir, la cueillette, la faux, de 11 h à 17 h"
       ],
       [
        "🧤‍🟫 Gants de travail",
        "+1 geste par jour à la hache, la pioche"
       ],
       [
        "🥼‍🌱 Tablier de jardinier",
        "+1 geste par jour à la houe, l'arrosoir, la cueillette ; un autre membre a 25 % moins faim quand il aide"
       ],
       [
        "👖‍🔧 Salopette solide",
        "+1 geste par jour à chaque outil"
       ],
       [
        "Les compétences",
        "+1 aux outils de la compétence à ses niveaux 3 et 7"
       ],
       [
        "Une journée sans repas",
        "−1 par outil le lendemain"
       ]
      ]
     }
    },
    {
     "id": "guide_pieces",
     "terme": "Gagner des pièces",
     "description": "Tu pars avec 450 pièces. Elles se gagnent en vendant : au port, au coffre commun, aux villageois.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "etapes": [
      [
       "Vendre au port",
       "Le port bâti et le village fondé, son comptoir achète tout ce qui se vend, sans limite, à prix fixe : le prix de l'île, le même à chaque vente."
      ],
      [
       "Soigner la récolte",
       "Seules les étoiles font varier ce prix : une récolte ou un plat se vend 100 %, 130 %, 170 %, 200 % du prix selon sa note (la houe, l'arrosoir, l'engrais, la pleine lune, la compétence d'agriculture)."
      ],
      [
       "Transformer",
       "Un plat ou un produit des chaînes vaut plus que ses ingrédients ; les recettes de luxe (cacao, café, vanille, bière) se vendent le triple."
      ],
      [
       "Le coffre commun",
       "Posé près de la place, il est le marché de l'île (24 cases) : les villageois y achètent ce qu'ils aiment et ce dont ils ont besoin (un vêtement, un meuble), et leurs pièces vont à toi."
      ],
      [
       "La taxe",
       "Chaque revenu est taxé la nuit au profit du village (5 % au départ, réglable à la mairie de 0 à 30 %) : cette bourse paie la place et les projets."
      ]
     ]
    },
    {
     "id": "guide_famille",
     "terme": "Nourrir sa famille",
     "description": "On arrive sans nourriture : tout ce qui se mange vient de l'île. La famille mange à la boîte à nourriture, puis au réfrigérateur.",
     "liens": [],
     "decouverte": [
      "depart"
     ],
     "etapes": [
      [
       "Les premiers jours",
       "Cueille les baies et les fruits sauvages, pêche, ramasse : un aliment se mange depuis le sac (« Manger »)."
      ],
      [
       "La boîte à nourriture",
       "Posée dans une pièce close du foyer (Atelier : 3 planche) : 6 aliments différents, 10 de chacun. Les membres qui ont faim y mangent, d'abord ce qui périme le plus tôt."
      ],
      [
       "Cuisiner",
       "La cuisinière (Atelier : 6 pierre, 4 planche) (niveau 2) et le four (Atelier : 8 pierre, 2 planche) (niveau 5), posés dans la maison. Un plat nourrit mieux que ses ingrédients."
      ],
      [
       "Le bonheur",
       "Les 3 meilleurs plats différents de la journée le font monter (+3 de la cuisinière, +5 du four, plus avec de l'huile, un fruit, du cacao, du café ou de la vanille) ; une table variée encore plus. Les aliments crus ne donnent rien."
      ],
      [
       "Le réfrigérateur",
       "Niveau 8 : la boîte revient au sac et la famille mange au frigo ; ce qu'il garde ne vieillit pas, et un plat pris frais y dure plus longtemps."
      ]
     ]
    }
   ]
  },
  {
   "id": "port",
   "icone": "⚓",
   "nom": "Le port",
   "entrees": [
    {
     "id": "port",
     "terme": "Le port",
     "description": "Il se bâtit : son comptoir (Atelier : 6 planches, 6 bois, 12 pierres) se pose sur une case de la rive et devient un ponton vers la mer et une halle sur la terre, le comptoir au milieu. Un seul par île. Il n'ouvre qu'une fois le village fondé, de 6 h à 21 h, à 3 cases au plus du comptoir. Il achète et ne vend rien : on y vend ce qu'on a (l'inventaire et le réfrigérateur), au prix de vente et sans limite. Les graines, les outils et les matériaux viennent de l'île. Le développer est un projet du village.",
     "liens": [
      "bac",
      "guide_projet_port",
      "chemins_et_gues"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "bac",
     "terme": "Le bac",
     "description": "Le bateau du port. Il accoste tous les 3 jours, de 9 h à 17 h, le long du ponton : la cloche sonne, le calendrier marque ses jours (⛴️). Il emporte les caisses de ce qui a été vendu depuis son dernier passage ; il n'apporte pas de commandes. Les villageois, eux, arrivent sur la place du village.",
     "liens": [
      "port",
      "villageois"
     ],
     "decouverte": [
      "depart"
     ]
    }
   ]
  },
  {
   "id": "village",
   "icone": "🏝️",
   "nom": "L'île et son village",
   "entrees": [
    {
     "id": "village",
     "terme": "Le village",
     "description": "On arrive sur une île déserte, avec une tente : rien n'est bâti, ni ferme ni port. Le village naît quand on pose le panneau du village (la place) et qu'un premier villageois s'installe dans une maison libre. Les villageois travaillent, se lient, ouvrent des commerces ; la bourse du village paie ses projets (la mairie, l'école, le restaurant…). Au troisième, le village reçoit un nom. Il n'y a pas d'histoire écrite : c'est toi qui fais celle de ton île, et la chronique la note.",
     "liens": [
      "villageois",
      "maison_libre",
      "chronique",
      "noms",
      "vocations"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "maison_libre",
     "terme": "La maison d'un villageois",
     "description": "Un villageois s'installe dans une maison libre : une pièce close du genre maison, avec un lit que la famille ne prend pas, et une boîte aux lettres (Atelier) posée dehors contre sa porte. Un villageois par maison. Il arrive sur la place du village, une fois la place posée, au plus un tous les 2 jours ; les suivants viennent s'il reste de la place au village. Sur sa fiche, ✏️ donne un nom à sa maison.",
     "liens": [
      "villageois",
      "piece_close",
      "guide_projet_port",
      "noms"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "villageois",
     "terme": "Les villageois",
     "description": "Ils arrivent sur la place du village, un au plus tous les 2 jours, quand une maison libre les attend et que la place a de la place. Chacun a son prénom, son visage, ses goûts et ses traits. Ils se lèvent, travaillent à leur tâche, mangent, sortent, se saluent, causent entre eux, rentrent dormir. Assez amis avec toi, ils peuvent avoir l'envie d'ouvrir un commerce. Personne ne part. Le menu latéral compte les villageois : un appui, leur liste, puis la fiche de chacun.",
     "liens": [
      "maison_libre",
      "taches",
      "tableau_villageois",
      "amitie_villageois",
      "liens_villageois",
      "traits",
      "garde_manger"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "taches",
     "terme": "Les tâches",
     "description": "C'est toi qui donnes une tâche à chaque villageois, sur sa fiche : les champs (récolter, arroser, ressemer), les bêtes, le verger et les ruches, le bois (une hache), la pierre et le minerai (une pioche), la pêche (une canne), la cueillette, le fauchage et la paille (une faux), la cuisine (celle du village, s'il y en a une), les machines. Il la fait chaque jour à son poste, à ses heures de travail : 8 actions le matin (une de plus par palier de son outil au-dessus de la pierre), puis il mange (au restaurant, au réfrigérateur ou à la boîte, un plat d'abord) et en refait autant l'après-midi, une de plus après un plat (deux au restaurant) ; sans rien à manger, il se repose l'après-midi et fait une action de moins le lendemain. Aux champs, seuls labourer et arroser comptent. Ce qu'il produit va au coffre de la ferme. L'outil de sa tâche, tu le fabriques et tu le lui donnes : sans lui, ou sans rien à faire, la tâche attend et il le dit.",
     "liens": [
      "villageois",
      "tableau_villageois",
      "part",
      "outils",
      "garde_manger"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "tableau_villageois",
     "terme": "Le tableau des villageois",
     "description": "Le bouton 📊, sur la carte du joueur : une ligne par villageois, sa tâche et ce qu'elle a donné, ce qu'il a coûté (ce qu'il a mangé, sa part, ce que son travail a pris au coffre), ce qu'il a produit, le solde et son humeur, hier ou sur sept jours, triable par colonne ; et ce qui lui manque aujourd'hui. Un appui sur un prénom : ses sept jours et son rendement. C'est un repère pour décider qui fait quoi, pas une note.",
     "liens": [
      "taches",
      "part",
      "villageois"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "garde_manger",
     "terme": "Le garde-manger commun et la cuisine du village",
     "description": "La boîte à nourriture ou le réfrigérateur, rendus communs au village d'un appui (« Le rendre commun ») : les villageois y mangent, et ce que leur travail produit qui se mange y va de lui-même, jusqu'à 3 jours de repas du village (un réglage de sa fenêtre) ; le reste va au coffre. Tu y déposes ce que tu veux. Au réfrigérateur, ce qui périt garde sa fraîcheur ; dans la boîte, il vieillit. Une cuisinière ou un four posés dans une maison deviennent la cuisine du village (« Cuisine du village ») : les villageois à qui tu confies la cuisine y font chacun 8 plats le matin et autant l'après-midi après leur repas, avec le garde-manger (la farine et l'huile au coffre), et les y rangent ; un plat nourrit mieux que ses légumes. Le soir, on mange ensemble à la table commune : les plats se partagent, chacun goûte à tous. Le tableau des villageois a sa ligne.",
     "liens": [
      "villageois",
      "taches",
      "tableau_villageois",
      "part"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "part",
     "terme": "La part du villageois",
     "description": "Chaque nuit, un villageois garde 30 % de la valeur de ce que son travail a produit ce jour-là : des objets de sa récolte quittent le coffre pour son panier, jamais des pièces de ta caisse. S'il a encore faim, il mange de son panier ; le reste se vend pour lui au passage du bac et va dans sa bourse. Le tableau la compte dans son coût.",
     "liens": [
      "taches",
      "tableau_villageois",
      "coffre_commun",
      "bac"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "coffre_commun",
     "terme": "Le coffre commun et la bourse",
     "description": "La bourse d'un villageois sert à ses plaisirs. Le coffre commun (Atelier : des planches et un lingot de fer), posé près de la place du village, à 10 cases au plus du panneau, est le marché de l'île : tu y déposes ce que tu veux vendre, jusqu'à 24 cases. En fin d'après-midi, un villageois vient y acheter ce qu'il adore, ce dont il a besoin (un vêtement, un meuble pour sa maison), puis ce qu'il aime, s'il peut le payer : ses pièces vont à qui l'a déposé, et il est plus heureux cette nuit-là. Tu reprends ce que tu y as mis sans rien payer, et tu achètes ce que les villageois y ont déposé. Un villageois qui a une maison y achète aussi les planches de son coffre, qu'il bâtit et pose chez lui pour ses affaires : ce coffre est à lui. Avec assez de pièces, un villageois commande aussi au bac un objet qu'il adore.",
     "liens": [
      "part",
      "villageois",
      "meubles",
      "bac"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "amitie_villageois",
     "terme": "L'amitié",
     "description": "Chaque villageois a sa jauge d'amitié avec toi, de 0 à 100, en cinq paliers : inconnu, poli, cordial, proche, intime. Elle monte quand tu lui parles (+2, une fois par jour) et avec un cadeau, un par jour : chacun a ses goûts, qui se découvrent en offrant (ce qu'il adore vaut +8, ce qu'il aime +4, ce qu'il déteste -4). L'absence ne la fait jamais baisser. Un ami te confie parfois ce qu'il aimerait recevoir, et t'offre de temps en temps un présent de sa main.",
     "liens": [
      "villageois",
      "liens_villageois",
      "traits"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "liens_villageois",
     "terme": "Les liens entre villageois",
     "description": "Les villageois se lient entre eux à force de se croiser : voisins, au même poste, à table, en sortie, à la fête. Une affinité, des paliers (connaissance, camarade, ami, proche) : deux amis sont plus heureux, travaillent mieux ensemble, s'entraident, s'assoient sur le même banc, se rendent visite le soir. Deux villageois proches peuvent former un foyer si tu leur bâtis une maison ; un enfant peut y naître.",
     "liens": [
      "villageois",
      "amitie_villageois",
      "traits",
      "maison_libre"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "traits",
     "terme": "Les traits",
     "description": "Chaque villageois a deux ou trois traits de personnalité, parmi douze : matinal, couche-tard, bavard, réservé, travailleur, flâneur, casanier, curieux, gourmand, rêveur, soigneux, taquin. Ils pèsent sur ses horaires, ses phrases, les postes qu'il préfère et ceux avec qui il s'entend. On les découvre en le voyant vivre, ou en l'écoutant ; sa fiche dit ceux qu'on connaît.",
     "liens": [
      "villageois",
      "liens_villageois",
      "taches"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "commerces",
     "terme": "Les commerces",
     "description": "Un villageois assez proche de toi peut avoir envie d'ouvrir un commerce d'artisan ; c'est toi qui le décides. Il faut qu'il ait pratiqué 10 jours la tâche de sa filière, son amitié, et un local que tu bâtis : une pièce close avec l'établi et le comptoir, l'enseigne près de la porte. Un commerce reste artisanal : 3 lots par jour, un de plus avec l'ancienneté. L'artisan achète sa matière au coffre commun avec sa bourse (ses pièces vont à qui l'y a déposée), et vend au comptoir : à toi, aux villageois, le surplus au bac ; tu peux lui commander une pièce, ou la faire à façon : tu déposes alors la matière dans le coffre du commerce, un coffre posé près de son établi. La forge fond le minerai en lingots et fait des clous, des charnières et des lames ; la mercerie file, tisse et coud la laine. La scierie scie des planches et fait les meubles de la maison : sur ta commande (ils entrent dans ta maison) ou pour les maisons des villageois. La boulangerie cuit le pain et les tartes au four à bois : un villageois qui n'a plus de provisions vient y chercher son pain, qu'il mange à son repas. La fromagerie caille le lait en faisselles et met des tommes à s'affiner en cave, quelques nuits. L'épicerie a toujours du sucre et des épices sur son étal, et prépare l'huile, les bocaux de légumes et la crème de marrons. Un commerce ne te retire rien : tu peux toujours scier, cuire et cailler toi-même ; il fait mieux ou autre chose, en petite quantité. Le village tient d'autant plus de commerces qu'il a de villageois et que son port est grand. Le premier commerce ouvert franchit un palier de l'île, a son nom, et sa fête d'ouverture.",
     "liens": [
      "mercerie",
      "epicerie",
      "villageois",
      "amitie_villageois",
      "noms",
      "fetes_village",
      "meubles"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "mercerie",
     "terme": "La mercerie",
     "description": "Le commerce de la laine. Un villageois qui s'occupe des bêtes 10 jours rêve d'une mercerie : son établi, le rouet et le métier à tisser, avec le comptoir et l'enseigne près de la porte. La laine de la tonte, qu'il t'achète, devient du fil au rouet, le fil du tissu au métier, le tissu des gants, une salopette, un tablier, ou un tapis ; chaque étape vaut plus que la précédente, 3 lots par jour en tout. Avec un colorant du mortier, il teint le vêtement : rouge, orange, jaune, vert, bleu ou violet ; les villageois l'achètent et le portent. Sans mercerie, tu tisses et tu couds toi-même à l'Atelier. Quand le village a grandi (6 villageois), un second villageois qui en a l'envie peut la rejoindre : l'un file et tisse, l'autre coud, et ils font deux fois plus de lots, sans machine.",
     "liens": [
      "commerces",
      "villageois",
      "coffre_commun"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "epicerie",
     "terme": "L'épicerie",
     "description": "Le commerce de la cueillette. Un villageois qui cueille 10 jours rêve d'une épicerie : son établi et ses rayons, avec le comptoir et l'enseigne près de la porte. Dès son ouverture, son étal a toujours du sucre et des épices, que le bac n'apporte pas : tu les y achètes, et le boulanger aussi pour ses tartes et son pain d'épices. L'épicier presse l'huile des graines de tournesol, met en bocal les légumes que ton coffre a en plus grand nombre, et fait la crème de marrons avec les châtaignes qu'il t'achète ; les villageois y viennent chercher de quoi manger. Chaque vente est taxée.",
     "liens": [
      "commerces",
      "villageois"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "vocations",
     "terme": "Les vocations",
     "description": "L'île prend une vocation de ce que tu y bâtis, sans menu à choisir : un village convivial (les fêtes, les projets faits ensemble, les repas partagés, l'amitié entre villageois, une jolie place) ou une ferme productive. Chacune a son score et ses paliers, qui débloquent des plans, des projets, une seconde fête par mois ; un palier atteint n'est jamais perdu. La fenêtre « L'île », onglet Vocations, les montre.",
     "liens": [
      "fetes_village",
      "projets_village",
      "village"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "fetes_village",
     "terme": "Les fêtes du village",
     "description": "Une fête se fixe un jour à venir (la fenêtre « L'île », le calendrier), une par mois de lune : il lui faut une place (le panneau du village, un puits ou une table de jardin) et des plats cuisinés. De 17 h à 21 h, tous viennent sur la place, attablés ou en cercle, et causent. La veillée de pleine lune se tient d'elle-même, le premier soir de pleine lune du mois, dès deux villageois. Une fête rapproche ceux qui y sont et les rend plus heureux.",
     "liens": [
      "vocations",
      "projets_village",
      "liens_villageois"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "projets_village",
     "terme": "Les projets du village",
     "description": "Des ouvrages qu'on bâtit ensemble, un à la fois : la place, le jardin partagé, le lavoir, le kiosque, la fontaine du village, le four commun. Tu lances le projet, tu apportes les matériaux, tu poses son chantier ; les villageois que tu y envoies y travaillent à la place de leur tâche, une journée après l'autre. Fini, il prend son dessin achevé, et les villageois reprennent leur tâche.",
     "liens": [
      "vocations",
      "fetes_village",
      "taches"
     ],
     "decouverte": [
      "villageois"
     ]
    },
    {
     "id": "chronique",
     "terme": "La chronique",
     "description": "Le menu « Chronique » 📜 : ce qui compte sur l'île, noté de lui-même, une ligne datée par moment — l'arrivée, la première récolte, la première vente, chaque villageois, le nom du village, les paliers, le port agrandi, deux villageois devenus proches, un foyer, une fête, un projet fini. Les mois anciens se résument. 📌 épingle une ligne ; ✏️ y écrit ta note.",
     "liens": [
      "noms",
      "village"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "noms",
     "terme": "Les noms",
     "description": "Tu nommes ton île au départ, ton village quand le troisième villageois s'installe, les commerces et les maisons : un nom est proposé, « 🎲 Un autre nom » en tire un autre, ou tu écris le tien (2 à 20 signes). « ✏️ Renommer », dans la chronique, les change à tout moment. Le panneau du village (Atelier) écrit son nom sur sa planche.",
     "liens": [
      "chronique",
      "village",
      "maison_libre",
      "commerces"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "styles_ile",
     "terme": "Styles d'aménagement",
     "description": "Chaque bloc, sol ou meuble décoratif a un style : champêtre 🌾 (la pierre, le bois brut, le chêne), forestier 🌳 (les planches, les bibliothèques, les fougères), côtier 🐚 (le bleu, le blanc, le carrelage, les palmiers) ou fleuri 🌷 (les fleurs, les briques rouges, le vitrail, les tapis et les plantes). Une petite icône le montre dans le mode Construire. Aucun n'est plus beau qu'un autre : ce sont des goûts. La famille est plus heureuse (+5 à sa cible de bonheur) quand la ferme réunit 3 styles d'au moins 2 sortes de blocs, ou 6 sortes d'un même style : on compte les sortes différentes, pas les blocs.",
     "liens": [
      "meubles",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "plans_ile",
     "terme": "Plans de collection",
     "description": "Certains meubles de jardin ne se fabriquent à l'Atelier qu'une fois leur plan connu. Chaque pays de l'île a sa collection : la forêt (le banc et la table en rondins), la plage (la chaise peinte, la jarre aux coquillages), les lacs (la lanterne de papier, le bassin), la lande (le banc et la jardinière de pierre), la prairie (la pergola fleurie). En parcourant un pays, ou en longeant la mer et les lacs, on y trouve un plan, puis un autre 7 jours plus tard ; les paliers de l'île en offrent aussi. Le carnet de plans, sous l'Atelier, montre ce que tu as trouvé.",
     "liens": [
      "styles_ile",
      "terrasse"
     ],
     "decouverte": [
      "depart"
     ]
    }
   ]
  },
  {
   "id": "batiments",
   "icone": "🏗️",
   "nom": "Bâtiments & infrastructures",
   "entrees": [
    {
     "id": "maison",
     "terme": "Maison",
     "description": "La maison de la famille, c'est le foyer qu'on bâtit soi-même : une pièce close (des murs tout autour et une porte) où l'on pose une paillasse ou un lit. On peut l'agrandir de plusieurs pièces, y poser le four, la cuisinière et les meubles fabriqués à l'Atelier, et lui ajouter un étage. Le soir, la famille y rentre dormir, et chaque matin le personnage en ressort. Sa fenêtre regroupe la Famille, le Livre de recette et les Installations.",
     "liens": [
      "foyer",
      "piece_close",
      "famille",
      "livre_de_recette",
      "installations",
      "meubles"
     ],
     "decouverte": [
      "piece_close"
     ]
    },
    {
     "id": "installations",
     "terme": "Installations",
     "description": "Onglet de la Maison qui regroupe ce qui se gère sans aller sur place : les ateliers (Four, Cuisine), la production et le stockage d'énergie, le réfrigérateur et le silo.",
     "liens": [
      "maison",
      "four",
      "cuisine",
      "presse",
      "panneau_solaire",
      "batterie",
      "refrigerateur",
      "silo"
     ],
     "decouverte": [
      "objet:four_pierre",
      "objet:cuisiniere",
      "objet:meule"
     ],
     "fiche": [
      {
       "objet": "four_pierre",
       "nom": "Four de pierre",
       "icone": "🔥‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 2 planche"
        ],
        [
         "Prix de vente",
         "52 pièces"
        ]
       ]
      },
      {
       "objet": "cuisiniere",
       "nom": "Cuisinière",
       "icone": "🍳‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 pierre, 4 planche"
        ],
        [
         "Prix de vente",
         "61 pièces"
        ]
       ]
      },
      {
       "objet": "meule",
       "nom": "Meule",
       "icone": "🪨‍⚙️",
       "lignes": [
        [
         "Vient de",
         "Atelier : 10 pierre, 4 planche"
        ],
        [
         "Prix de vente",
         "78 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "panneau_solaire",
     "terme": "Panneau solaire",
     "description": "Produit de l'électricité à partir du soleil, de 7 h à 19 h seulement, rangée dans la batterie ; sans batterie (ou batterie pleine), il alimente directement les appareils. Il se fabrique à l'Atelier (2 lingots de fer, 1 de cuivre, 2 planches) et se pose dehors, en mode Construire. Il monte de niveau. Les chaînes de production demandent le panneau et la batterie posés ; le réfrigérateur s'en sert aussi. Le moulin, le four et la cuisinière s'en passent.",
     "liens": [
      "atelier",
      "mode_construire",
      "batterie",
      "lingot",
      "foyer"
     ],
     "decouverte": [
      "objet:panneau_solaire"
     ],
     "fiche": [
      {
       "objet": "panneau_solaire",
       "nom": "Panneau solaire",
       "icone": "☀‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de fer, 1 lingot de cuivre, 2 planche"
        ],
        [
         "Prix de vente",
         "117 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "batterie",
     "terme": "Batterie",
     "description": "Stocke l'électricité produite par le panneau solaire, pour le soir et la nuit. Facultative ; elle se fabrique à l'Atelier (2 lingots de cuivre, 1 de fer) et se pose en mode Construire. Alimente le moulin, la presse et le réfrigérateur. La ferme n'en a qu'une : elle s'améliore en niveau.",
     "liens": [
      "panneau_solaire",
      "atelier",
      "mode_construire",
      "lingot"
     ],
     "decouverte": [
      "objet:batterie"
     ],
     "fiche": [
      {
       "objet": "batterie",
       "nom": "Batterie",
       "icone": "🔋‍🔩",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de cuivre, 1 lingot de fer"
        ],
        [
         "Prix de vente",
         "104 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "puit",
     "terme": "Puits",
     "description": "Source d'eau illimitée : l'arrosoir s'y remplit. Il se fabrique à l'Atelier (8 pierres, 2 planches) et se pose dehors. Dès qu'il est posé, les recettes qui demandent de l'eau peuvent se faire (rien ne se consomme), et le compagnon et les villageois arrosent.",
     "liens": [
      "arrosoir",
      "eau",
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "objet:puits_pierre",
      "depart"
     ],
     "fiche": [
      {
       "objet": "puits_pierre",
       "nom": "Puits de pierre",
       "icone": "🪣‍🧱",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 2 planche"
        ],
        [
         "Prix de vente",
         "52 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "arrosoir",
     "terme": "Arrosoir",
     "description": "On arrose avec lui, à la main. Il se fabrique à l'Atelier (3 bois) ; il se remplit au puits posé sur l'île : un appui sur le puits, et le personnage y marche, puise, et l'arrosoir est plein. Chaque parcelle arrosée prend une charge, quelle que soit la plante (8 charges par plein pour l'arrosoir en bois) ; la jauge bleue de l'arrosoir, dans la roue des outils, dit ce qui reste. À la lune décroissante, un geste sur deux ne prend pas de charge. Il s'améliore à l'Atelier, du cuivre au platine : un meilleur arrosoir arrose plus de cases d'un geste (jusqu'à 6, en 2 × 3, pour le platine), contient plus de charges (72) et fatigue moins. Pour arroser plusieurs cultures à la suite, l'arrosoir en main, on glisse le doigt de l'une à l'autre : elles s'allument en bleu, puis le personnage les arrose dans l'ordre ; l'arrosoir vide en chemin, il va le remplir au puits et reprend où il s'était arrêté.",
     "liens": [
      "puit",
      "eau"
     ],
     "decouverte": [
      "outil:arrosoir",
      "depart"
     ],
     "fiche": [
      {
       "objet": "arrosoir",
       "nom": "Arrosoir",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois · Atelier (en cuivre, sur l'outil d'avant) : 2 lingot de cuivre, 1 planche · Atelier (en fer, sur l'outil d'avant) : 2 lingot de fer, 1 lingot de cuivre · Atelier (en or, sur l'outil d'avant) : 2 lingot d'or, 1 lingot de fer · Atelier (en platine, sur l'outil d'avant) : 2 lingot de platine, 1 lingot d'or"
        ]
       ]
      }
     ]
    },
    {
     "id": "potager",
     "terme": "Zone de culture",
     "description": "Toute l'herbe de la carte où poussent les cultures de plein air : les légumes (carotte, patate, tomate, courgette, aubergine, oignon, poivron, ail, épinard, fraise), le blé (une fois le Silo construit), le tournesol, le riz et le houblon. Chaque culture arrive à son niveau et suit les mêmes règles : une plante arrosée gagne un stade 24 heures plus tard, puis redemande de l'eau. La houe y change une tuile d'herbe en terre, n'importe où sur la carte, sauf sur les chemins, l'eau, les pierres, les arbres et les arbustes, et aux abords des bâtiments. Le nombre de tuiles de terre est plafonné par le niveau. Un appui sur une terre y sème, l'arrose ou la récolte ; s'il n'y a rien à faire, une petite bulle dit où elle en est (arrosée, mûre dans quelques heures). Sans outil en main, un glissement du doigt d'une terre vide à l'autre les allume en vert : au relâchement, on choisit la graine une seule fois : une graine irisée se pose sur chacune, et le personnage va les semer dans l'ordre (la graine part à chaque geste ; semer ne coûte pas de geste). Un appui long sur une terre ouvre la fenêtre de la zone : toutes les parcelles, « Planter partout », « Arroser tout » et « Récolter tout ». L'asperseur arrose tout seul les 8 tuiles autour de lui ; récolter et semer, ce sont le personnage et les villageois.",
     "liens": [
      "arrosoir",
      "carotte",
      "patate",
      "tomate",
      "courgette",
      "aubergine",
      "oignon",
      "ail",
      "poivron",
      "epinard",
      "fraise",
      "ble",
      "tournesol",
      "riz",
      "houblon",
      "houe",
      "tuiles_de_terre",
      "asperseurs"
     ],
     "decouverte": [
      "outil:houe",
      "depart"
     ],
     "fiche": [
      {
       "objet": "houe",
       "nom": "Houe",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 1 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      }
     ]
    },
    {
     "id": "tuiles_de_terre",
     "terme": "Tuiles de terre",
     "description": "Nombre de tuiles labourées sur toute la carte, plafonné par le niveau, qui le relève à chaque fois : 12 au niveau 1, puis 24, 40, 60, 84, 112, 144, 180, 220 et 264 au niveau 10. Au plafond, la houe ne laboure plus, mais on peut reboucher une terre vide pour labourer ailleurs.",
     "liens": [
      "houe",
      "niveaux",
      "potager"
     ],
     "decouverte": [
      "depart",
      "outil:houe"
     ],
     "fiche": [
      {
       "objet": "houe",
       "nom": "Houe",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 1 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      }
     ]
    },
    {
     "id": "serre",
     "terme": "Serre",
     "description": "Un bâtiment qu'on bâtit : une pièce close où l'on pose le bac à semis (fabriqué à l'Atelier). Ses cases se labourent à la houe : chaque case libre de sa pièce, labourée, devient une parcelle de culture protégée (pour une plus grande Serre, on agrandit sa pièce) ; ses murs, quels qu'ils soient, deviennent du verre. C'est le seul endroit où peuvent être cultivés le cacao, la vanille et le café, les cultures de rente ; quelques légumes y poussent aussi.",
     "liens": [
      "piece_close",
      "bloc_cle",
      "cacao",
      "vanille",
      "cafe"
     ],
     "decouverte": [
      "objet:bac_semis",
      "construit:serre"
     ],
     "fiche": [
      {
       "objet": "bac_semis",
       "nom": "Bac à semis",
       "icone": "🎍‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 planche, 4 pierre, 4 fibre"
        ],
        [
         "Prix de vente",
         "96 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "verger",
     "terme": "Verger",
     "description": "Les arbres fruitiers : pommier, poirier, cerisier, abricotier et pêcher. Un jeune arbre se trouve parfois en cueillant un fruitier sauvage de l'île, et se plante depuis sa fiche de l'Inventaire (« Planter », puis une case en surbrillance sur la carte), à au moins 3 cases d'un autre arbre planté. L'arbre passe par 4 dessins : jeune arbre, arbuste, arbre (5 nuits chacun), puis arbre en fruits, 15 nuits après sa plantation. Les fruits attendent sur l'arbre : un appui le cueille (6 fruits, un geste de cueillette, 20 XP), et l'arbre redonne ses fruits 3 nuits plus tard, toute l'année. Un villageois au verger les cueille aussi. Il ne s'arrose pas.",
     "liens": [
      "pommier",
      "poirier",
      "mode_construire"
     ],
     "decouverte": [
      "objet:jeune_pommier",
      "objet:jeune_poirier",
      "objet:jeune_cerisier",
      "objet:jeune_abricotier",
      "objet:jeune_pecher",
      "construit:verger"
     ],
     "fiche": [
      {
       "objet": "jeune_pommier",
       "nom": "Jeune pommier",
       "icone": "🌱‍🍎",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pommier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "40 pièces"
        ]
       ]
      },
      {
       "objet": "jeune_poirier",
       "nom": "Jeune poirier",
       "icone": "🌱‍🍐",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : poirier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "40 pièces"
        ]
       ]
      },
      {
       "objet": "jeune_cerisier",
       "nom": "Jeune cerisier",
       "icone": "🌱‍🍒",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : cerisier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "50 pièces"
        ]
       ]
      },
      {
       "objet": "jeune_abricotier",
       "nom": "Jeune abricotier",
       "icone": "🌱‍🟠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : abricotier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "45 pièces"
        ]
       ]
      },
      {
       "objet": "jeune_pecher",
       "nom": "Jeune pêcher",
       "icone": "🌱‍🍑",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pêcher sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "45 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "poulailler",
     "terme": "Poulailler",
     "description": "Un bâtiment qu'on bâtit : une pièce close avec le nichoir (fabriqué à l'Atelier), une porte sur le dehors et un enclos de barrières relié à la pièce par une autre porte. Il loge une poule par case libre, dans la pièce comme dans l'enclos, et au plus selon son niveau (4, 8, 12, 16 puis 24 poules). Les poules doivent y être nourries avec du blé pour pondre : 1 blé nourrit 2 poules pour la nuit ; le jour, elles sortent dans l'enclos.",
     "liens": [
      "piece_close",
      "bloc_cle",
      "barriere_enclos",
      "poule"
     ],
     "decouverte": [
      "objet:nichoir",
      "construit:poulailler",
      "animal:poule"
     ],
     "fiche": [
      {
       "objet": "nichoir",
       "nom": "Nichoir",
       "icone": "🪺‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 3 fibre"
        ],
        [
         "Prix de vente",
         "39 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "etable",
     "terme": "Étable",
     "description": "Un bâtiment qu'on bâtit, comme le Poulailler : une pièce close avec la mangeoire (fabriquée à l'Atelier), une porte sur le dehors et un enclos de barrières relié par une autre porte. Un mouton occupe 1 place, une vache 3 ; il faut une case libre par place, dans la pièce et dans l'enclos. Chaque nuit, les moutons et les vaches y mangent de la paille. Les animaux ne s'achètent pas : une pierre à sel et du foin, fabriqués à l'Atelier, en font venir un.",
     "liens": [
      "piece_close",
      "bloc_cle",
      "barriere_enclos",
      "mouton",
      "vache",
      "paille"
     ],
     "decouverte": [
      "objet:mangeoire",
      "construit:paturage",
      "animal:mouton",
      "animal:vache"
     ],
     "fiche": [
      {
       "objet": "mangeoire",
       "nom": "Mangeoire",
       "icone": "🛶‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 4 pierre, 2 fibre"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "silo",
     "terme": "Silo",
     "description": "Stock de blé récolté, en bois : des blocs de silo (fabriqués à l'Atelier) posés dehors, en colonnes côte à côte. Deux colonnes de trois blocs, et les blocs deviennent un silo. Chaque bloc garde 10 blés : on l'agrandit en y posant d'autres blocs, en largeur ou en hauteur (un appui long sur le silo). Il nourrit les poules du poulailler et alimente le moulin, qui prend d'abord le blé de l'inventaire.",
     "liens": [
      "ble",
      "moulin",
      "poulailler"
     ],
     "decouverte": [
      "objet:bloc_silo",
      "construit:silo"
     ],
     "fiche": [
      {
       "objet": "bloc_silo",
       "nom": "Bloc de silo",
       "icone": "🗃‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 planche, 1 pierre"
        ],
        [
         "Prix de vente",
         "30 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "moulin",
     "terme": "Moulin",
     "description": "Bâtiment de la carte qui transforme le blé : 1 blé donne 1 farine, en 5 secondes. La mouture se lance dans sa fenêtre, en choisissant le nombre de blés, et non depuis le livre de recette. Il se bâtit en tour : une pièce close dont les murs ont 3 blocs de haut (le même mur posé sur un mur le rehausse), la meule au centre ; sa voilure tourne dehors quand il moud. La farine sert au pain, aux tartes, à la quiche, à la quenelle de poisson et au pain d'épices. Il tourne sans courant, comme le four et la cuisinière.",
     "liens": [
      "ble",
      "farine",
      "batterie",
      "pain",
      "quenelle_de_poisson",
      "pain_d_epices"
     ],
     "decouverte": [
      "objet:meule",
      "objet:farine"
     ],
     "fiche": [
      {
       "objet": "meule",
       "nom": "Meule",
       "icone": "🪨‍⚙️",
       "lignes": [
        [
         "Vient de",
         "Atelier : 10 pierre, 4 planche"
        ],
        [
         "Prix de vente",
         "78 pièces"
        ]
       ]
      },
      {
       "objet": "farine",
       "nom": "Farine",
       "icone": "🥣",
       "lignes": [
        [
         "Vient de",
         "Moulin : 1 blé"
        ],
        [
         "Sert à",
         "Pain, Tarte aux pommes, Quiche aux épinards, Tarte aux fraises, Tarte aux myrtilles, Pain d'épices, Quenelle de poisson, Pain (la boulangerie), Tarte aux pommes (la boulangerie), Tarte aux myrtilles (la boulangerie), Tarte aux fraises (la boulangerie), Pain d'épices (la boulangerie), Sacs de farine (la scierie)"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "presse",
     "terme": "Presse",
     "description": "Outil des chaînes de production, fabriqué à l'Atelier : posée seule après un entonnoir, elle presse les graines de tournesol en huile ; après un mixeur, les fruits en jus ; après une centrifugeuse, le lait en fromage. Elle tire du courant pendant qu'elle tourne.",
     "liens": [
      "chaine_production",
      "tournesol",
      "huile",
      "batterie"
     ],
     "decouverte": [
      "objet:huile"
     ],
     "fiche": [
      {
       "objet": "huile",
       "nom": "Huile de tournesol",
       "icone": "🛢‍🟨",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 3 graines de tournesol · L'épicerie (le épicier) : 3 graines de tournesol"
        ],
        [
         "Sert à",
         "Omelette, Ratatouille, Salade de tomates, Pain à l'ail, Réverbère, Machine à bulles"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "chaine_production",
     "terme": "Chaîne de production",
     "description": "Des blocs de l'Atelier posés côte à côte sur une rangée, de gauche à droite : un entonnoir, un réservoir (facultatif), des outils (presse, centrifugeuse, mixeur, chaudron, tonneau, ensacheuse), puis au moins un convoyeur ; la case au bout reste libre. La suite des outils fait la recette : huile (presse), jus de fruits (mixeur, presse), fromage frais (centrifugeuse, presse), fromage d'alpage (centrifugeuse, presse, tonneau), compote (mixeur, chaudron), confiture (mixeur, chaudron, ensacheuse), bière (chaudron, tonneau), bocal de légumes (chaudron, ensacheuse). Un appui sur la chaîne : ton personnage jette dans l'entonnoir les ingrédients qu'il a ; avec un réservoir, jusqu'à 30. Elle travaille seule, avec le courant de la ferme, tant qu'il lui reste de quoi faire ; les produits tombent en tas au bout du convoyeur, à ramasser en marchant dessus. Ces produits ne se font plus en cuisine.",
     "liens": [
      "presse",
      "electricite",
      "atelier",
      "botteleuse"
     ],
     "decouverte": [
      "objet:entonnoir"
     ],
     "fiche": [
      {
       "objet": "entonnoir",
       "nom": "Entonnoir",
       "icone": "🔻‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 1 pierre"
        ],
        [
         "Prix de vente",
         "22 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "four",
     "terme": "Four",
     "description": "Station qui débloque le livre de recette dès qu'elle est là : le four de pierre se fabrique à l'Atelier (8 pierres, 2 planches) et se pose dans la maison. Sert à cuire le pain et d'autres plats comme le gratin de patates, les tartes ou le pain d'épices. Il fond aussi le minerai des gisements en lingots : 4 minerais et quelques bûches de bois donnent 1 lingot.",
     "liens": [
      "livre_de_recette",
      "atelier",
      "maison",
      "lingot"
     ],
     "decouverte": [
      "objet:four_pierre"
     ],
     "fiche": [
      {
       "objet": "four_pierre",
       "nom": "Four de pierre",
       "icone": "🔥‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 2 planche"
        ],
        [
         "Prix de vente",
         "52 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "cuisine",
     "terme": "Cuisine",
     "description": "Station où l'on prépare des plats comme l'omelette, la ratatouille, la soupe de légumes ou la compote : la cuisinière se fabrique à l'Atelier (6 pierres, 4 planches) et se pose dans la maison.",
     "liens": [
      "atelier",
      "maison",
      "livre_de_recette"
     ],
     "decouverte": [
      "objet:cuisiniere"
     ],
     "fiche": [
      {
       "objet": "cuisiniere",
       "nom": "Cuisinière",
       "icone": "🍳‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 pierre, 4 planche"
        ],
        [
         "Prix de vente",
         "61 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "refrigerateur",
     "terme": "Réfrigérateur",
     "description": "Acheté, il arrive dans l'Inventaire : il se pose dans la maison avec 🔨 Construire. Posé, la famille y mange et va s'y servir (la boîte à nourriture revient dans l'Inventaire). Il contient 25 unités au niveau 1, puis 40, 60, 90 et 120 en l'agrandissant (300, 700, 1 500 et 3 000 pièces) ; plein, on ne peut plus rien y ranger. Il consomme 100 mWh/s par unité stockée (rien s'il est vide), jour et nuit, prélevés sur la batterie. Rien ne s'y gâte, même sans courant.",
     "liens": [
      "batterie",
      "peremption"
     ],
     "decouverte": [
      "construit:frigo"
     ]
    },
    {
     "id": "livre_de_recette",
     "terme": "Livre de recette",
     "description": "Onglet de la Maison (et non un objet possédé) débloqué par la construction du four, qui permet de lancer la préparation des plats à partir des ingrédients disponibles dans l'inventaire. Toutes les recettes sont ouvertes ; il faut leur station et leurs ingrédients. La farine, elle, se fait directement au moulin.",
     "liens": [
      "maison",
      "four",
      "cuisine",
      "moulin",
      "inventaire"
     ],
     "decouverte": [
      "objet:four_pierre",
      "objet:cuisiniere"
     ],
     "fiche": [
      {
       "objet": "four_pierre",
       "nom": "Four de pierre",
       "icone": "🔥‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 2 planche"
        ],
        [
         "Prix de vente",
         "52 pièces"
        ]
       ]
      },
      {
       "objet": "cuisiniere",
       "nom": "Cuisinière",
       "icone": "🍳‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 pierre, 4 planche"
        ],
        [
         "Prix de vente",
         "61 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "construction",
   "icone": "🔨",
   "nom": "Ramassage & construction",
   "entrees": [
    {
     "id": "terre_sauvage",
     "terme": "L'île",
     "description": "Une île de 300 × 300 cases entourée par la mer, tirée d'une graine à la nouvelle partie puis gardée telle quelle. Six paysages : la mer, la plage, la prairie, la forêt, la lande et les lacs. Toutes les plantes y poussent à l'état sauvage, cultures et fruitiers compris ; des rochers, des gisements et des cristaux sur la lande. Elle est entièrement à toi : on bâtit, laboure et plante partout, sauf sur l'eau. On arrive au centre, dans une prairie, avec une tente ; ni ferme ni port n'y sont posés.",
     "liens": [
      "ramassage",
      "atelier",
      "mode_construire",
      "carte"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "ramassage",
     "terme": "Ramassage",
     "description": "Chaque matin, des petites pierres et des morceaux de bois apparaissent sur l'herbe de la ferme, et des baies sur les buissons : un appui les ramasse (pierre, bois, baies), sans geste pour la pierre et le bois. Les baies se cueillent pour un geste de cueillette : de quoi manger quand il n'y a plus rien.",
     "liens": [
      "bois_et_pierre",
      "buissons",
      "atelier"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "fibre",
     "terme": "Fibre",
     "description": "Matériau tiré de l'herbe haute fauchée (la faux). Elle sert à l'Atelier (paillasses, outils de pierre, nichoir, mangeoire, convoyeur…) et, dans la botteleuse, devient de la paille.",
     "liens": [
      "faux",
      "botteleuse",
      "atelier"
     ],
     "decouverte": [
      "objet:fibre"
     ],
     "fiche": [
      {
       "objet": "fibre",
       "nom": "Fibre",
       "icone": "🪢",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des roseaux, la faux, 1 à 2 (les lacs, la prairie) · Sur l'île : une massette, la faux, 1 à 2 (les lacs, la prairie) · Sur l'île : une fougère, la faux, 1 (la forêt) · Sur l'île : une touffe des bois, la faux, 1 (la forêt) · Sur l'île : de la bruyère, la faux, 1 (la lande) · Sur l'île : de l'herbe sèche, la faux, 1 (la lande) · Sur l'île : un jonc, la faux, 1 (la prairie, la forêt) · Sur l'île : un nénuphar, la faux, 1 (les lacs) · Sur l'île : un oyat, la faux, 1 (la plage) · Sur l'île : un chardon, la faux, 1 (la plage) · Sur l'île : des fleurs, la faux, 1 (la prairie) · Sur l'île : une touffe des prés, la faux, 1 (la prairie)"
        ],
        [
         "Sert à",
         "Porte d'écurie, Réverbère, Paillasse, Nichoir, Mangeoire, Râtelier, Corde, Bac à semis, Convoyeur, Bac à compost, Rouet et métier à tisser, Houe, Hache, Pioche et 55 autres"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "botteleuse",
     "terme": "Botteleuse",
     "description": "Machine de l'Atelier qui fait des bottes de paille. Trois sortes de blocs, posés côte à côte sur une rangée, de gauche à droite : l'entonnoir, la botteleuse, puis 2 segments de convoyeur ; la case au bout du convoyeur reste libre. Un appui sur l'entonnoir : ton personnage y jette ses fibres, au-dessus de sa tête. Quand la machine en a reçu 10, elle vibre 3 secondes, puis une botte de paille (10 paille) sort sur le convoyeur et tombe au bout : marche dessus pour la ramasser.",
     "liens": [
      "fibre",
      "paille",
      "atelier",
      "faux"
     ],
     "decouverte": [
      "objet:entonnoir",
      "objet:botteleuse",
      "objet:convoyeur"
     ],
     "fiche": [
      {
       "objet": "entonnoir",
       "nom": "Entonnoir",
       "icone": "🔻‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 1 pierre"
        ],
        [
         "Prix de vente",
         "22 pièces"
        ]
       ]
      },
      {
       "objet": "botteleuse",
       "nom": "Botteleuse",
       "icone": "⚙️‍🌾",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 6 pierre"
        ],
        [
         "Prix de vente",
         "61 pièces"
        ]
       ]
      },
      {
       "objet": "convoyeur",
       "nom": "Convoyeur",
       "icone": "🛤‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 planche, 2 fibre (→ 2)"
        ],
        [
         "Prix de vente",
         "10 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "distributeur",
     "terme": "Distributeur de grain",
     "description": "Machine de l'Atelier qui nourrit les poules toute seule. Trois blocs, posés côte à côte sur une rangée dans l'enclos du Poulailler, de gauche à droite : un entonnoir (celui de la botteleuse), le distributeur, puis la mangeoire à grain, deux cases de large. Un appui sur l'une de ses pièces : ton personnage jette son blé dans l'entonnoir ; le distributeur en garde jusqu'à 40. Chaque jour à 7 h, il nourrit les poules qui ne le sont pas encore, avec les mêmes rations qu'à la main.",
     "liens": [
      "poulailler",
      "botteleuse",
      "atelier",
      "ble"
     ],
     "decouverte": [
      "objet:distributeur",
      "objet:mangeoire_grain"
     ],
     "fiche": [
      {
       "objet": "distributeur",
       "nom": "Distributeur de grain",
       "icone": "🌾‍⚙️",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 1 lingot de fer"
        ],
        [
         "Prix de vente",
         "81 pièces"
        ]
       ]
      },
      {
       "objet": "mangeoire_grain",
       "nom": "Mangeoire à grain",
       "icone": "🌾‍🛶",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 2 pierre"
        ],
        [
         "Prix de vente",
         "44 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "cheval",
     "terme": "Cheval et Écurie",
     "description": "Le cheval vient une fois l'Écurie construite, attiré par un licol et des friandises fabriqués à l'Atelier (deux cordes, des carottes et des pommes) : une enceinte de murs avec une porte sur le dehors, son râtelier (Atelier) et 2 cases libres. Sa case de la roue des outils te met en selle : tu vas 1,4 fois plus vite. Quand tu en descends, il rentre à l'Écurie. Chaque nuit il mange 2 paille s'il y en a. Le poteau d'attache et la corde de fibre (Atelier) ne servent pas encore : le cheval rentre toujours à l'Écurie.",
     "liens": [
      "atelier",
      "murs",
      "paille",
      "fibre",
      "terre_sauvage"
     ],
     "decouverte": [
      "objet:ratelier",
      "objet:corde",
      "objet:poteau_attache"
     ],
     "fiche": [
      {
       "objet": "ratelier",
       "nom": "Râtelier",
       "icone": "🌾‍🪜",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 2 fibre"
        ],
        [
         "Prix de vente",
         "38 pièces"
        ]
       ]
      },
      {
       "objet": "corde",
       "nom": "Corde",
       "icone": "➰",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 fibre"
        ],
        [
         "Sert à",
         "Canne (en cuivre), Canne (en fer), Canne (en or), Licol et friandises : un cheval, Tente, Séchoir à plantes (la scierie)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "poteau_attache",
       "nom": "Poteau d'attache",
       "icone": "🪵‍🔗",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      }
     ],
     "visuels": [
      {
       "image": "cheval.png",
       "w": 48,
       "h": 40,
       "x": 0,
       "l": 672,
       "hh": 40
      }
     ]
    },
    {
     "id": "buissons",
     "terme": "Buissons et baies",
     "description": "Chaque matin, des buissons de la ferme portent des baies (3 sur un petit buisson, 5 sur un grand), qui se cueillent pour un geste de cueillette. La hache les coupe d'un coup (2 bois pour un grand, 1 pour un petit) ; ils repoussent quelques jours plus tard, sauf si l'on a bâti sur leur place.",
     "liens": [
      "hache",
      "ramassage"
     ],
     "decouverte": [
      "objet:baies"
     ],
     "fiche": [
      {
       "objet": "baies",
       "nom": "Baies sauvages",
       "icone": "🍒",
       "lignes": [
        [
         "Vient de",
         "Les buissons, à la main : 3 sur un petit, 5 sur un grand, chaque matin"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "atelier",
     "terme": "Atelier",
     "description": "Le premier bâtiment : il se construit avec 3 bois et 3 pierres, puis se pose sur la carte. On y fabrique les planches, les murs, les fenêtres, les portes, la paillasse, le plancher, le chemin, la barrière, l'escalier, les blocs clés des bâtiments, le four et la cuisinière, le puits, les appareils (panneau, batterie, avec des lingots ; l'asperseur, avec du platine), et tout ce qui ne s'achète pas : les outils (houe, hache, pioche, faux, canne à pêche), de quoi attirer les bêtes (le nid garni d'une poule, la pierre à sel et le foin d'un mouton ou d'une vache, le licol et les friandises du cheval), la ruche, le bac à fleurs, la boîte aux lettres d'une maison de villageois, le coffre commun et le panneau du village. Ce qu'un artisan sait mieux faire viendra des commerces de l'île.",
     "liens": [
      "bois_et_pierre",
      "fibre",
      "mode_construire",
      "lingot",
      "outils",
      "meubles",
      "ruche",
      "cheval",
      "port"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "mode_construire",
     "terme": "Mode Construire",
     "description": "La case 🔨 de la roue des outils : un menu sur le côté propose les blocs qu'on a en main ; un appui sur une case de la carte pose le bloc choisi, un appui sur un bloc posé le reprend (il revient dans l'inventaire). Un glissement du doigt pose toute une rangée de murs, de barrières ou de sol ; l'outil pièce (le carré au bout de la barre, un mur en main) pose d'un glissement, d'un coin à l'autre, tous les murs d'une pièce. S'il en manque, une fenêtre propose de les fabriquer sur place, avec les matériaux de l'inventaire, et de les poser. Le bouton ↶ annule la dernière opération ; la gomme reprend d'un glissement les blocs d'une même sorte. Un appui maintenu sur un bloc posé le prend en main (la pipette). Un meuble ou un bloc seul (lanterne, four, ruche…) se déplace d'un glissement. En construisant, la carte montre le mur qui manque à une enceinte, une enceinte sans porte, et ce qu'est chaque pièce (maison, bâtiment, ou ce qui la ferait devenir quelque chose). On ne bâtit que sur l'herbe libre : l'herbe haute se fauche d'abord, un rocher ou un arbre se casse ou s'abat. Un niveau au-dessus du sol sert à rehausser les murs ou à bâtir à l'étage.",
     "liens": [
      "atelier",
      "murs",
      "piece_close",
      "etage"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "murs",
     "terme": "Murs, fenêtres et portes",
     "description": "Les murs ferment les pièces : en pierre, en briques (rouges, orange, ocre, bleues), en pierre de taille, la pierre d'angle et la paroi vitrée. Une fenêtre se pose sur un mur, à sa place (le mur revient dans l'inventaire) ; une porte aussi, ou directement sur une case libre. Le même mur posé sur un mur le rehausse, jusqu'à 3 blocs. Un mur qui porte l'étage ne se reprend pas tant qu'il y a quelque chose au-dessus.",
     "liens": [
      "piece_close",
      "mode_construire",
      "etage"
     ],
     "decouverte": [
      "objet:mur_bois",
      "objet:mur_pierre",
      "objet:porte",
      "depart"
     ],
     "fiche": [
      {
       "objet": "mur_bois",
       "nom": "Mur en bois",
       "icone": "🧱‍🟫",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      },
      {
       "objet": "mur_pierre",
       "nom": "Mur en pierre",
       "icone": "🧱‍🪨",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 pierre"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      },
      {
       "objet": "porte",
       "nom": "Porte",
       "icone": "🚪",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 planche"
        ],
        [
         "Prix de vente",
         "24 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "piece_close",
     "terme": "Pièce close",
     "description": "Des cases entourées de murs (et de portes), sans toucher le bord de la carte, d'au plus 400 cases, avec au moins une porte. Une pièce close a un toit. Le premier bloc posé dedans décide de ce qu'elle est : la maison (une paillasse, un lit, le four, la cuisinière, un meuble) ou un bâtiment (son bloc clé) ; une pièce vide reste une simple enceinte.",
     "liens": [
      "murs",
      "foyer",
      "bloc_cle",
      "maison"
     ],
     "decouverte": [
      "piece_close"
     ]
    },
    {
     "id": "foyer",
     "terme": "Foyer",
     "description": "La pièce close où l'on dort, avec une paillasse ou un lit. Tant qu'il n'existe pas, rien d'autre ne s'installe (panneau, batterie…). Il faut un couchage par membre de la famille, dans une pièce close : c'est là que chacun dort. Le personnage rentre au foyer le soir et en ressort le matin. Le premier couchage est le sien ; un appui sur un autre lit lui demande s'il le choisit : il y dormira, et le membre qui y dormait prend son ancien lit.",
     "liens": [
      "maison",
      "piece_close",
      "bonheur"
     ],
     "decouverte": [
      "piece_close"
     ]
    },
    {
     "id": "bloc_cle",
     "terme": "Bloc clé d'un bâtiment",
     "description": "Posé dans une pièce close vide (un plancher peut y être), il en fait un bâtiment : le nichoir fait le Poulailler, la mangeoire l'Étable, le bac à semis la Serre, la meule le Moulin (dans une tour de murs rehaussés). Repris, le bâtiment n'est plus là ; ses bêtes restent.",
     "liens": [
      "poulailler",
      "etable",
      "serre",
      "moulin",
      "piece_close"
     ],
     "decouverte": [
      "objet:nichoir",
      "objet:mangeoire",
      "objet:bac_semis"
     ],
     "fiche": [
      {
       "objet": "nichoir",
       "nom": "Nichoir",
       "icone": "🪺‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 3 fibre"
        ],
        [
         "Prix de vente",
         "39 pièces"
        ]
       ]
      },
      {
       "objet": "mangeoire",
       "nom": "Mangeoire",
       "icone": "🛶‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 4 pierre, 2 fibre"
        ],
        [
         "Prix de vente",
         "75 pièces"
        ]
       ]
      },
      {
       "objet": "bac_semis",
       "nom": "Bac à semis",
       "icone": "🎍‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 planche, 4 pierre, 4 fibre"
        ],
        [
         "Prix de vente",
         "96 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "etage",
     "terme": "Étage",
     "description": "Un escalier posé dans une pièce close ouvre un étage au-dessus d'elle et de ses murs : on y monte par l'escalier, et l'on y pose des murs, des fenêtres, des portes, des paillasses, des lits, des lanternes, des réverbères et des meubles. Le toit de la maison se pose alors sur les murs de l'étage.",
     "liens": [
      "piece_close",
      "murs",
      "maison"
     ],
     "decouverte": [
      "objet:escalier"
     ],
     "fiche": [
      {
       "objet": "escalier",
       "nom": "Escalier",
       "icone": "🪜‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche, 2 bois"
        ],
        [
         "Prix de vente",
         "58 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "barriere_enclos",
     "terme": "Barrière et enclos",
     "description": "La barrière arrête le passage et se raccorde à ses voisines, sans fermer de pièce. Une étendue close de barrières, reliée à un bâtiment par une porte, fait l'enclos du Poulailler ou de l'Étable.",
     "liens": [
      "poulailler",
      "etable"
     ],
     "decouverte": [
      "objet:barriere"
     ],
     "fiche": [
      {
       "objet": "barriere",
       "nom": "Barrière",
       "icone": "🚧‍🟫",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 planche (→ 2)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "plancher_chemin",
     "terme": "Plancher et chemin",
     "description": "Des sols qui se posent à plat sous les autres blocs : le plancher dans les pièces, le chemin de terre dehors, qui se raccorde aux chemins de la carte.",
     "liens": [
      "mode_construire"
     ],
     "decouverte": [
      "objet:plancher",
      "objet:chemin"
     ],
     "fiche": [
      {
       "objet": "plancher",
       "nom": "Plancher",
       "icone": "🟫‍🪚",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      },
      {
       "objet": "chemin",
       "nom": "Chemin",
       "icone": "🟫‍🪨",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 pierre (→ 2)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "pas_japonais",
     "terme": "Pas japonais",
     "description": "Des pas d'ardoise, de pierre ou de bois, enfoncés dans l'herbe, pour dessiner les allées de la ferme. Ils se fabriquent à l'Atelier (deux pierres, ou deux bois, pour deux pas) et se posent dehors, sur l'herbe, comme le chemin : posés à la suite, ils suivent l'allée, un pas à droite, un pas à gauche, et se tournent quand elle tourne.",
     "liens": [
      "plancher_chemin",
      "mode_construire"
     ],
     "decouverte": [
      "objet:sol_pas_ardoise",
      "objet:sol_pas_pierre",
      "objet:sol_pas_bois"
     ],
     "fiche": [
      {
       "objet": "sol_pas_ardoise",
       "nom": "Pas japonais en ardoise",
       "icone": "👣‍⬛",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 pierre (→ 2)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "sol_pas_pierre",
       "nom": "Pas japonais en pierre",
       "icone": "👣‍🪨",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 pierre (→ 2)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "sol_pas_bois",
       "nom": "Pas japonais en bois",
       "icone": "👣‍🪵",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois (→ 2)"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "lanterne",
     "terme": "Lanterne scintillante",
     "description": "Un bloc qui éclaire autour de lui la nuit. Elle se fabrique à l'Atelier avec un champignon lumineux (des touffes qui poussent dans la forêt de l'île et luisent la nuit) et deux bois, et se pose dehors comme dans la maison.",
     "liens": [
      "atelier",
      "cristaux_lumineux",
      "candelabre"
     ],
     "decouverte": [
      "objet:lanterne",
      "objet:champignon_lumineux"
     ],
     "fiche": [
      {
       "objet": "lanterne",
       "nom": "Lanterne scintillante",
       "icone": "🏮‍🟥",
       "lignes": [
        [
         "Vient de",
         "Le projet de la place « Aménager la place » en donne 1, fini · Atelier : 1 champignon lumineux, 2 bois"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      },
      {
       "objet": "champignon_lumineux",
       "nom": "Champignon lumineux",
       "icone": "🍄‍✨",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des champignons lumineux, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Lanterne scintillante, Potion rouge, Potion orange, Potion jaune, Potion verte, Potion bleue, Potion violette, Lanterne-tempête, Casque à lampe"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "candelabre",
     "terme": "Réverbère",
     "description": "Une lanterne à huile sous son chapeau, sur un fût de fonte haut de deux blocs et un socle de pierre : la nuit, elle s'allume et éclaire autour d'elle d'une lumière chaude, comme la lanterne. Il se fabrique à l'Atelier avec 2 lingots de fer, 1 pierre (le socle), 1 huile de tournesol (pour la lampe) et 1 fibre (la mèche), et se pose comme un bloc avec 🔨 Construire (onglet Maison), dehors comme dans la maison ou à l'étage. C'est un décor : il ne fait d'une pièce ni la maison ni un bâtiment. Il a remplacé le candélabre et ses bougies.",
     "liens": [
      "lanterne",
      "atelier",
      "huile",
      "lingot",
      "mode_construire"
     ],
     "decouverte": [
      "objet:candelabre"
     ],
     "fiche": [
      {
       "objet": "candelabre",
       "nom": "Réverbère",
       "icone": "🏮‍🔩",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de fer, 1 pierre, 1 huile de tournesol, 1 fibre"
        ],
        [
         "Prix de vente",
         "72 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "meubles",
     "terme": "Meubles",
     "description": "Chaises, tables, tapis, lits (adulte, enfant ; deux lits côte à côte font un lit deux places), tables de chevet, canapés, tables basses, tableaux, mais aussi buffet, commode, armoires, bas de cuisine, poubelle, bibliothèques, lampadaire, coffre à jouets et dix plantes vertes : sur l'île, le menuisier les fait (la scierie, un commerce) : commandés, ils entrent dans ta maison ; ils se posent dans la maison, et un villageois peut en acheter un pour la sienne, au coffre commun ou au comptoir du menuisier. Chacun élève pour de bon le bonheur que vise la famille (voir « Bonheur »). Une grille aide à les placer ; les tableaux s'accrochent à un mur. Presque tous se tournent (en mode Construire, le bouton ↻) : de face, de dos ou de profil ; de profil, un meuble long (la table, le canapé, l'armoire) prend sa longueur vers le haut. Les lits, les tableaux et le réfrigérateur restent de face.",
     "liens": [
      "maison",
      "coffre_commun",
      "commerces"
     ],
     "decouverte": [
      "objet:meuble_chaise",
      "objet:meuble_table",
      "objet:meuble_tapis_1",
      "objet:meuble_tapis_2",
      "objet:meuble_tapis_3",
      "objet:meuble_lit_adulte",
      "objet:meuble_lit_enfant",
      "objet:meuble_chevet",
      "objet:meuble_canape",
      "objet:meuble_table_basse",
      "objet:meuble_tableau_1",
      "objet:meuble_tableau_2",
      "objet:meuble_tableau_3",
      "objet:meuble_buffet",
      "objet:meuble_commode",
      "objet:meuble_armoire_chene",
      "objet:meuble_armoire_peinte",
      "objet:meuble_armoire_glace",
      "objet:meuble_cuisine_porte",
      "objet:meuble_cuisine_tiroirs",
      "objet:meuble_cuisine_sauge",
      "objet:meuble_poubelle",
      "objet:meuble_bibliotheque",
      "objet:meuble_bibliotheque_vitree",
      "objet:meuble_lampadaire",
      "objet:meuble_coffre_jouets",
      "objet:meuble_plante_ficus",
      "objet:meuble_plante_monstera",
      "objet:meuble_plante_sansevieria",
      "objet:meuble_plante_cactus",
      "objet:meuble_plante_fougere",
      "objet:meuble_plante_palmier",
      "objet:meuble_plante_citronnier",
      "objet:meuble_plante_orchidee",
      "objet:meuble_plante_aloe",
      "objet:meuble_plante_bonsai"
     ]
    },
    {
     "id": "ruche",
     "terme": "Ruche",
     "description": "Se fabrique à l'Atelier (des planches, de la fibre tressée, une pierre) et se pose dehors comme un bloc : un essaim vient l'habiter. Au bout de 2 nuits, elle est pleine : une bulle avec un pot de miel s'affiche au-dessus d'elle, et un appui la récolte (3 pots). Ses abeilles volent vers les fleurs.",
     "liens": [
      "miel",
      "abeilles",
      "bac_a_fleurs"
     ],
     "decouverte": [
      "objet:ruche",
      "objet:miel"
     ],
     "fiche": [
      {
       "objet": "ruche",
       "nom": "Ruche",
       "icone": "🐝‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 8 fibre, 1 pierre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "miel",
       "nom": "Miel",
       "icone": "🍯",
       "lignes": [
        [
         "Vient de",
         "La ruche : 3 pots toutes les 2 nuits"
        ],
        [
         "Sert à",
         "Crème de marrons, Tarte aux myrtilles, Pain d'épices, Pain d'épices (la boulangerie)"
        ],
        [
         "Se mange",
         "oui (valeur 15)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "abeilles",
     "terme": "Abeilles",
     "description": "Chaque ruche a ses abeilles : le jour, elles sortent, butinent les fleurs de l'herbe et des bacs à fleurs, puis rentrent à la ruche. La nuit, elles restent dedans.",
     "liens": [
      "ruche",
      "bac_a_fleurs"
     ],
     "decouverte": [
      "objet:ruche",
      "objet:miel"
     ],
     "fiche": [
      {
       "objet": "ruche",
       "nom": "Ruche",
       "icone": "🐝‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 planche, 8 fibre, 1 pierre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "miel",
       "nom": "Miel",
       "icone": "🍯",
       "lignes": [
        [
         "Vient de",
         "La ruche : 3 pots toutes les 2 nuits"
        ],
        [
         "Sert à",
         "Crème de marrons, Tarte aux myrtilles, Pain d'épices, Pain d'épices (la boulangerie)"
        ],
        [
         "Se mange",
         "oui (valeur 15)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "bac_a_fleurs",
     "terme": "Bacs à fleurs",
     "description": "Le bac rond, le bac carré et le bac long (sur deux cases) se fabriquent à l'Atelier (des planches, de la fibre, de la pierre) et se posent dehors comme un bloc. Un appui sur un bac vide y sème une graine de fleur (une seule espèce par bac) : coquelicot, pavot, myosotis, lavande ou lupin, des graines qu'on trouve parfois en cueillant ces fleurs sur l'île. Elle fleurit en 3 nuits, sans arrosage ; la faux y coupe alors 2 à 3 fleurs, et le bac refleurit en 3 nuits, sans resemer. En fleurs, il attire les abeilles des ruches. Le pinceau du mode Construire le repeint, gratuitement : le bois naturel ou l'une des six couleurs des colorants.",
     "liens": [
      "abeilles",
      "ruche",
      "faux",
      "port"
     ],
     "decouverte": [
      "objet:bac_carre",
      "objet:bac_rond",
      "objet:bac_long"
     ],
     "fiche": [
      {
       "objet": "bac_carre",
       "nom": "Bac carré",
       "icone": "🪴‍🟫",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 planche, 2 pierre, 1 fibre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "bac_rond",
       "nom": "Bac rond",
       "icone": "🪴‍⭕",
       "lignes": [
        [
         "Vient de",
         "Le projet de la place « Aménager la place » en donne 2, fini · Atelier : 3 planche, 1 fibre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "bac_long",
       "nom": "Bac long",
       "icone": "🪴‍➖",
       "lignes": [
        [
         "Vient de",
         "Le projet de la place « Un jardin partagé » en donne 2, fini · Atelier : 5 planche, 3 pierre, 1 fibre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "bassin",
     "terme": "Bassin",
     "description": "Un meuble de collection des lacs : sa recette demande son plan, qu'on trouve en longeant les lacs (voir les plans de collection). Une case de bassin se fabrique ensuite à l'Atelier (3 pierres) et se pose dehors comme un bloc. Les cases posées côte à côte se raccordent en un seul bassin, cerclé d'une margelle de pierre taillée : on en fait un carré, une longue allée d'eau, un L… Son eau bouge comme celle des lacs, des nénuphars y poussent tout seuls, et l'on ne marche pas dedans.",
     "liens": [
      "plans_ile",
      "mode_construire"
     ],
     "decouverte": [
      "objet:bassin"
     ],
     "fiche": [
      {
       "objet": "bassin",
       "nom": "Bassin",
       "icone": "🪷‍🧱",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 pierre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "terrasse",
     "terme": "Terrasse",
     "description": "La table de jardin (des planches et de la fibre pour sa nappe), la chaise de jardin et le banc de jardin se fabriquent à l'Atelier et se posent dehors (l'onglet « Jardin » du mode Construire). Une chaise ou un banc qui touche la table est une place : c'est là que s'assoient tes invités quand tu les invites à un repas depuis le calendrier.",
     "liens": [
      "bac_a_fleurs"
     ],
     "decouverte": [
      "objet:table_jardin"
     ],
     "fiche": [
      {
       "objet": "table_jardin",
       "nom": "Table de jardin",
       "icone": "🍽‍🟨",
       "lignes": [
        [
         "Vient de",
         "Le projet de la place « Aménager la place » en donne 1, fini · Atelier : 4 planche, 3 fibre"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "graines_d_arbre",
     "terme": "Pomme de pin et gland",
     "description": "Sur la ferme, un arbre abattu ne repousse pas : il laisse sa graine, une pomme de pin pour un sapin, un gland pour un autre arbre. Plantée depuis sa fiche de l'Inventaire (« Planter », puis une case en surbrillance sur la carte) sur n'importe quelle case d'herbe libre, dehors, c'est d'abord une jeune pousse pendant 2 à 4 jours, puis un arbre qui se coupe comme les autres.",
     "liens": [
      "hache",
      "mode_construire",
      "graines"
     ],
     "decouverte": [
      "objet:pomme_de_pin",
      "objet:gland"
     ],
     "fiche": [
      {
       "objet": "pomme_de_pin",
       "nom": "Pomme de pin",
       "icone": "🌲‍🟤",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un sapin, la hache, parfois (30 %) (la forêt) · Sur l'île : un pin tordu, la hache, parfois (30 %) (la lande) · Sur l'île : un sapin nain, la hache, parfois (20 %) (la lande, la forêt) · Sur l'île : un pin de clairière, la hache, parfois (30 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      },
      {
       "objet": "gland",
       "nom": "Gland",
       "icone": "🌳‍🟤",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un feuillu, la hache, parfois (25 %) (la forêt) · Sur l'île : un arbre des prés, la hache, parfois (25 %) (la prairie) · Sur l'île : un arbre de clairière, la hache, parfois (25 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "recolte_du_monde",
     "terme": "Récolter la nature",
     "description": "Sur l'île, tout se prend avec les gestes de la ferme. La main ramasse les fleurs, les champignons, les cultures sauvages mûres, le bois et les pierres au sol, les coquillages, les étoiles de mer et les algues de la plage ; la hache coupe les arbres et les buissons ; la pioche casse les rochers, les gisements et les cristaux ; la faux fauche les herbes, les fougères, les roseaux et l'herbe haute (de la fibre) ; la canne pêche dans les lacs et la mer. Ce qui est coupé ne repousse pas tout seul : on replante sa graine, qu'une plante coupée ou cueillie donne une fois sur deux. Une roche cassée revient à sa place, et un fruitier sauvage cueilli refait ses fruits.",
     "liens": [
      "hache",
      "pioche",
      "faux",
      "mures",
      "laisse_de_mer",
      "bois_et_pierre"
     ],
     "decouverte": [
      "objet:mures",
      "objet:etoile_mer",
      "objet:algues"
     ],
     "fiche": [
      {
       "objet": "mures",
       "nom": "Mûres",
       "icone": "🫐‍⚫",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un roncier, à la main, 2 à 4 (la forêt)"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      },
      {
       "objet": "etoile_mer",
       "nom": "Étoile de mer",
       "icone": "⭐‍🌊",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une étoile de mer, à la main, 1 (la plage)"
        ],
        [
         "Sert à",
         "Jarre aux coquillages"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "algues",
       "nom": "Algues",
       "icone": "🌿‍🌊",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des algues, à la main, 1 à 2 (la plage)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "mures",
     "terme": "Mûres",
     "description": "Sur l'île, dans la forêt, les ronciers qui portent des mûres (noires ou rouges ; un roncier en fleur n'en a pas encore) se cueillent à la main : 2 à 4 mûres, pour un geste de cueillette. La hache en main, le roncier se coupe pour 1 bois. Elles se mangent fraîches (elles se gardent peu) ou se vendent. Elles font partie de la collection « Cueillette des sous-bois ».",
     "liens": [
      "recolte_du_monde",
      "buissons"
     ],
     "decouverte": [
      "objet:mures"
     ],
     "fiche": [
      {
       "objet": "mures",
       "nom": "Mûres",
       "icone": "🫐‍⚫",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un roncier, à la main, 2 à 4 (la forêt)"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "laisse_de_mer",
     "terme": "Étoiles de mer, algues et coquillages",
     "description": "Sur les plages de l'île, au bord de l'eau, la mer laisse des coquillages (une coquille Saint-Jacques, parfois un bulot avec), des étoiles de mer et des algues : un appui dessus, le personnage va les ramasser à la main. Les coquillages et les étoiles de mer servent à la jarre aux coquillages ; le reste se vend au port. Ils font partie de la collection « Trésors de la plage ».",
     "liens": [
      "recolte_du_monde"
     ],
     "decouverte": [
      "objet:etoile_mer",
      "objet:algues",
      "objet:coquille"
     ],
     "fiche": [
      {
       "objet": "etoile_mer",
       "nom": "Étoile de mer",
       "icone": "⭐‍🌊",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une étoile de mer, à la main, 1 (la plage)"
        ],
        [
         "Sert à",
         "Jarre aux coquillages"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "algues",
       "nom": "Algues",
       "icone": "🌿‍🌊",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des algues, à la main, 1 à 2 (la plage)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      },
      {
       "objet": "coquille",
       "nom": "Coquille Saint-Jacques",
       "icone": "🐚‍🟥",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des coquillages, à la main, 1 (la plage)"
        ],
        [
         "Sert à",
         "Jarre aux coquillages"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "g_atelier_batir",
     "terme": "L'Atelier : Bâtir",
     "description": "Les blocs de l'onglet 🧱 Bâtir du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "🧱‍🪨 Mur en pierre",
        "4 pierre"
       ],
       [
        "🪟 Fenêtre",
        "3 pierre, 1 planche"
       ],
       [
        "🪟‍⭕ Œil-de-bœuf",
        "2 pierre, 1 planche"
       ],
       [
        "🪟‍🌙 Fenêtre cintrée",
        "3 pierre, 2 planche"
       ],
       [
        "🪟‍🟩 Fenêtre à volets",
        "3 planche, 1 pierre, 1 colorant vert"
       ],
       [
        "🪟‍🌈 Vitrail",
        "3 pierre, 1 lingot de cuivre, 1 colorant bleu, 1 colorant jaune"
       ],
       [
        "🧱‍📐 Pierre d'angle",
        "5 pierre"
       ],
       [
        "🧱‍🟥 Mur de briques rouges",
        "3 pierre, 1 colorant rouge"
       ],
       [
        "🧱‍🟧 Mur de briques orange",
        "3 pierre, 1 colorant orange"
       ],
       [
        "🧱‍🟨 Mur de briques ocre",
        "3 pierre, 1 colorant jaune"
       ],
       [
        "🧱‍🟦 Mur de briques bleues",
        "3 pierre, 1 colorant bleu"
       ],
       [
        "🧱‍⬜ Mur en pierre de taille",
        "5 pierre"
       ],
       [
        "🧱‍🟫 Mur en bois",
        "2 bois"
       ],
       [
        "🧱‍🪟 Paroi vitrée",
        "2 pierre, 1 lingot de fer"
       ],
       [
        "🚪 Porte",
        "3 planche"
       ],
       [
        "🚪‍🟤 Porte en chêne",
        "4 planche"
       ],
       [
        "🚪‍🪟 Porte vitrée",
        "2 planche, 1 lingot de fer"
       ],
       [
        "🚪‍🟥 Porte de grange",
        "3 planche, 1 bois"
       ],
       [
        "🚪‍🟦 Porte bleue",
        "3 planche, 1 colorant bleu"
       ],
       [
        "🚪‍⬛ Porte en fer",
        "2 lingot de fer, 1 planche"
       ],
       [
        "🚪‍🟩 Porte d'écurie",
        "4 planche, 1 fibre"
       ],
       [
        "🚪‍⬜ Porte blanche",
        "3 planche, 1 pierre"
       ],
       [
        "🟫‍🪚 Plancher",
        "2 bois"
       ],
       [
        "🟫‍🔲 Dalles de pierre",
        "2 pierre"
       ],
       [
        "🟫‍🏁 Carrelage en damier",
        "2 pierre, 1 bois"
       ],
       [
        "🟫‍🟧 Tomettes",
        "1 pierre, 1 bois"
       ],
       [
        "🟫‍🪵 Parquet à chevrons",
        "3 bois"
       ],
       [
        "🟫‍⬜ Marbre",
        "4 pierre"
       ],
       [
        "🟫‍⚫ Pavés",
        "2 pierre"
       ],
       [
        "🟫‍🟦 Mosaïque",
        "3 pierre, 1 lingot de cuivre"
       ],
       [
        "🪵‍🟧 Plancher de mélèze",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🤍‍🟥 Plancher blanchi",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌊‍🟧 Plancher flotté",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🍬‍🟥 Parquet pastel",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🟫‍🪨 Chemin",
        "1 pierre"
       ],
       [
        "🧱‍🟪 Pavés du village",
        "Le projet de la place « Paver la place » en donne 120, fini · Le projet de la place « Des allées pavées » en donne 120, fini"
       ],
       [
        "⬜‍🟥 Trottoir",
        "Le projet de la place « Des trottoirs » en donne 100, fini"
       ],
       [
        "🌉‍🟥 Pont de planches",
        "3 planche, 2 bois"
       ],
       [
        "👣‍⬛ Pas japonais en ardoise",
        "2 pierre"
       ],
       [
        "👣‍🪨 Pas japonais en pierre",
        "2 pierre"
       ],
       [
        "👣‍🪵 Pas japonais en bois",
        "2 bois"
       ],
       [
        "🚧‍🟫 Barrière",
        "1 planche"
       ],
       [
        "🚧‍⬜ Barrière blanche",
        "1 planche"
       ],
       [
        "🚧‍🟥 Barrière rouge",
        "1 planche"
       ],
       [
        "🚧‍⬛ Barrière grise",
        "1 planche"
       ],
       [
        "🚧‍🟤 Barrière en chêne sombre",
        "1 planche"
       ],
       [
        "🚧‍🟩 Barrière verte",
        "1 planche"
       ],
       [
        "🚧‍🟪 Barrière lavande",
        "1 planche"
       ],
       [
        "🚧‍🚪 Portail",
        "2 planche"
       ],
       [
        "🪜‍🟥 Escalier",
        "6 planche, 2 bois"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_maison",
     "terme": "L'Atelier : Maison",
     "description": "Les blocs de l'onglet 🏠 Maison du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "⛺ Tente",
        "12 fibre, 2 planche, 2 corde"
       ],
       [
        "🛏‍🟫 Paillasse",
        "2 fibre"
       ],
       [
        "🧰 Coffre",
        "6 planche"
       ],
       [
        "🧰‍🟧 Coffre de construction",
        "16 planche, 2 lingot de fer"
       ],
       [
        "🗄‍🟩 Gestionnaire de coffres",
        "12 planche, 2 lingot de fer"
       ],
       [
        "🧺‍🟩 Boîte à nourriture",
        "3 planche"
       ],
       [
        "📫‍🟥 Boîte aux lettres",
        "2 planche, 1 bois"
       ],
       [
        "🧰‍🟥 Coffre commun",
        "10 planche, 1 lingot de fer"
       ],
       [
        "🧊‍🟥 Réfrigérateur",
        "S'achète 600 pièces, dès le niveau 8"
       ],
       [
        "📖‍🟧 Pupitre du chef",
        "10 planche, 2 lingot de fer"
       ],
       [
        "🔥‍🟦 Four",
        "8 pierre, 2 planche"
       ],
       [
        "🍳‍🟥 Cuisinière",
        "6 pierre, 4 planche"
       ],
       [
        "⚱‍🟥 Mortier et pilon",
        "4 pierre, 1 planche"
       ],
       [
        "🏮‍🟥 Lanterne scintillante",
        "1 champignon lumineux, 2 bois"
       ],
       [
        "🏮‍🔩 Réverbère",
        "2 lingot de fer, 1 pierre, 1 huile de tournesol, 1 fibre"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_meubles",
     "terme": "L'Atelier : Meubles",
     "description": "Les blocs de l'onglet 🛏 Meubles du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "🔥‍🟨 Cheminée en pierre",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🔥‍🟥 Cheminée en briques",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🔥‍🟧 Cheminée en marbre",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛏‍🟥 Lit de chalet",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛋‍🟥 Chevet de chalet",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🧶‍🟥 Tapis alpin",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🏔‍🟥 Tableau : le sommet enneigé",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛏‍🟧 Lit de cottage",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛋‍🟧 Chevet de cottage",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🧶‍🟧 Tapis aux roses",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🖼‍🟥 Tableau : le jardin du cottage",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛏‍🟩 Lit de bord de mer",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛋‍🟨 Chevet de bord de mer",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🧶‍🟨 Tapis de jute",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🗼‍🟥 Tableau : le phare",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🛏‍🟨 Lit féerique",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🍄‍🟥 Chevet féerique",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌈‍🟥 Tapis arc-en-ciel",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🦄‍🟥 Tableau : la licorne",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🎄‍🟥 Sapin de Noël",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🎀‍🟥 Couronne de Noël",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⛲‍🟫 Station d'arrosage",
        "6 lingot de cuivre, 2 lingot de fer"
       ],
       [
        "🪑‍🟥 Chaise",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🍽‍🟧 Table",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🧺‍🟧 Tapis tressé",
        "La scierie (le menuisier) : 6 fibre"
       ],
       [
        "🟥‍🟥 Tapis rouge",
        "La mercerie (le mercier) : 2 tissu de laine, 1 colorant rouge · La scierie (le menuisier) : 2 tissu de laine, 1 colorant rouge"
       ],
       [
        "🟦‍🟥 Tapis bleu",
        "La mercerie (le mercier) : 2 tissu de laine, 1 colorant bleu · La scierie (le menuisier) : 2 tissu de laine, 1 colorant bleu"
       ],
       [
        "🛏‍🟦 Lit adulte",
        "La scierie (le menuisier) : 6 planche, 2 tissu de laine"
       ],
       [
        "🛏‍🟪 Lit enfant",
        "La scierie (le menuisier) : 4 planche, 1 tissu de laine"
       ],
       [
        "🗄‍🟥 Table de chevet",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🛋‍🟩 Canapé",
        "La scierie (le menuisier) : 4 planche, 3 tissu de laine"
       ],
       [
        "☕‍🟥 Table basse",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "📌‍🟥 Tableau en liège",
        "Le village le donne pour le projet « Mairie » (son meuble clé)"
       ],
       [
        "🧑‍🟥 Tableau noir",
        "Le village le donne pour le projet « École » (son meuble clé)"
       ],
       [
        "🎹‍🟥 Piano droit",
        "Le village le donne pour le projet « Lieu de divertissement » (son meuble clé)"
       ],
       [
        "🗄‍🟨 Grainetier",
        "Le village le donne pour le projet « Banque de graines » (son meuble clé)"
       ],
       [
        "🖼‍🟧 Tableau : la ferme",
        "La scierie (le menuisier) : 1 planche, 1 colorant vert"
       ],
       [
        "💐‍🟥 Tableau : le bouquet",
        "La scierie (le menuisier) : 1 planche, 1 colorant rouge"
       ],
       [
        "🌊‍🟥 Tableau : la mer",
        "La scierie (le menuisier) : 1 planche, 2 colorant bleu"
       ],
       [
        "🍽‍🟥 Buffet vaisselier",
        "La scierie (le menuisier) : 6 planche, 2 pierre"
       ],
       [
        "🗄‍🟧 Commode",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🚪‍🟧 Armoire de chêne",
        "La scierie (le menuisier) : 8 planche"
       ],
       [
        "🚪‍🟨 Armoire peinte",
        "La scierie (le menuisier) : 8 planche, 2 colorant bleu"
       ],
       [
        "🪞‍🟥 Armoire à glace",
        "La scierie (le menuisier) : 6 planche, 1 lingot de fer"
       ],
       [
        "🍞‍🟥 Bas de cuisine à porte",
        "La scierie (le menuisier) : 3 planche, 1 pierre"
       ],
       [
        "🥄‍🟥 Bas de cuisine à tiroirs",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🍵‍🟥 Bas de cuisine vitré",
        "La scierie (le menuisier) : 3 planche, 1 colorant vert"
       ],
       [
        "🗑‍🟥 Poubelle",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "📚‍🟥 Bibliothèque étroite",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "📚‍🟧 Bibliothèque vitrée",
        "La scierie (le menuisier) : 6 planche, 1 lingot de fer"
       ],
       [
        "💡‍🟥 Lampadaire",
        "La scierie (le menuisier) : 1 planche, 1 lingot de fer, 2 fibre"
       ],
       [
        "🧸‍🟥 Coffre à jouets",
        "La scierie (le menuisier) : 4 planche, 1 colorant rouge"
       ],
       [
        "🌳‍🟥 Ficus",
        "La scierie (le menuisier) : 1 planche, 1 engrais"
       ],
       [
        "🪴‍🟧 Monstera",
        "La scierie (le menuisier) : 1 planche, 2 engrais"
       ],
       [
        "🌿‍🟧 Sansevière",
        "La scierie (le menuisier) : 1 planche, 1 engrais"
       ],
       [
        "🌵‍🟥 Cactus cierge",
        "La scierie (le menuisier) : 1 pierre, 1 engrais"
       ],
       [
        "🌿‍🟥 Fougère",
        "La scierie (le menuisier) : 1 planche, 1 engrais, 1 fibre"
       ],
       [
        "🌴‍🟥 Palmier kentia",
        "La scierie (le menuisier) : 2 planche, 2 engrais"
       ],
       [
        "🍋‍🟥 Citronnier",
        "La scierie (le menuisier) : 2 planche, 3 engrais"
       ],
       [
        "🌸‍🟥 Orchidée",
        "La scierie (le menuisier) : 1 pierre, 2 engrais"
       ],
       [
        "🪴‍🟥 Aloe vera",
        "La scierie (le menuisier) : 1 pierre, 1 engrais"
       ],
       [
        "🌲‍🟥 Bonsaï",
        "La scierie (le menuisier) : 2 pierre, 2 engrais"
       ],
       [
        "🪑‍🟩 Tabouret",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "🍽‍🟩 Table à bancs",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🍽‍🟦 Table de taverne",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🍽‍🟪 Table ronde et ses chaises",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "📚‍🟨 Étagère garnie",
        "La scierie (le menuisier) : 3 planche, 2 fibre"
       ],
       [
        "🧱‍🟩 Buffet chaud",
        "La scierie (le menuisier) : 2 planche, 2 lingot de fer"
       ],
       [
        "🧥‍🟥 Portemanteau",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🔪‍🟧 Plan de travail",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🏺‍🟧 Étagère à bocaux",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🍳‍🟧 Ustensiles suspendus",
        "La scierie (le menuisier) : 2 lingot de fer"
       ],
       [
        "🪓‍🟥 Pile de bûches",
        "La scierie (le menuisier) : 6 bois"
       ],
       [
        "🪓‍🟧 Tas de bûches",
        "La scierie (le menuisier) : 6 bois"
       ],
       [
        "🛍‍🟥 Sacs de farine",
        "La scierie (le menuisier) : 4 fibre, 2 farine"
       ],
       [
        "🛢‍🟩 Barrique",
        "La scierie (le menuisier) : 2 planche, 1 lingot de fer"
       ],
       [
        "🛢‍🟦 Tonneau à robinet",
        "La scierie (le menuisier) : 2 planche, 1 lingot de fer"
       ],
       [
        "🚰‍🟥 Fontaine à eau",
        "La scierie (le menuisier) : 1 planche, 2 lingot de fer"
       ],
       [
        "🪣‍🟥 Marmite",
        "La scierie (le menuisier) : 3 lingot de fer"
       ],
       [
        "📋‍🟥 Ardoise du menu",
        "La scierie (le menuisier) : 1 planche, 1 pierre"
       ],
       [
        "📋‍🟧 Menu mural",
        "La scierie (le menuisier) : 1 planche, 1 pierre"
       ],
       [
        "📌‍🟨 Panneau d'affichage",
        "La scierie (le menuisier) : 3 planche, 2 fibre"
       ],
       [
        "☂‍🟥 Porte-parapluies",
        "La scierie (le menuisier) : 1 lingot de fer"
       ],
       [
        "🧺‍🟦 Tapis long",
        "La mercerie (le mercier) : 2 tissu de laine, 2 fibre · La scierie (le menuisier) : 2 tissu de laine, 2 fibre"
       ],
       [
        "🧺‍🟪 Tapis à franges",
        "La mercerie (le mercier) : 2 tissu de laine, 2 fibre · La scierie (le menuisier) : 2 tissu de laine, 2 fibre"
       ],
       [
        "🧺‍🟫 Tapis brodé",
        "La mercerie (le mercier) : 2 tissu de laine, 2 fil de laine · La scierie (le menuisier) : 2 tissu de laine, 2 fil de laine"
       ],
       [
        "🪴‍🟩 Grande fougère en pot",
        "La scierie (le menuisier) : 1 pierre, 2 engrais"
       ],
       [
        "🪴‍🟦 Petit palmier en pot",
        "La scierie (le menuisier) : 1 pierre, 1 engrais"
       ],
       [
        "🌸‍🟨 Tonneau fleuri",
        "La scierie (le menuisier) : 2 planche, 2 engrais"
       ],
       [
        "🌸‍🟩 Tonneau fleuri mauve",
        "La scierie (le menuisier) : 2 planche, 2 engrais"
       ],
       [
        "🎏‍🟥 Guirlande de fanions",
        "La scierie (le menuisier) : 1 tissu de laine, 2 fibre"
       ],
       [
        "🎏‍🟧 Guirlande de fanions bleus",
        "La scierie (le menuisier) : 1 tissu de laine, 2 fibre"
       ],
       [
        "🍜‍🟥 Bol de soupe",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🍜‍🟧 Bol de soupe de tomate",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🍜‍🟨 Bol de velouté",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🍜‍🟩 Bol de porridge",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🍽‍🟫 Assiette de salade",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🍳‍🟨 Assiette d'omelette",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🥤‍🟧 Chope de bois",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "🫖‍🟥 Tasse de bois",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "🫖‍🟧 Tasse",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🥤‍🟨 Gobelet",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🏮‍🟨 Petite lanterne",
        "La scierie (le menuisier) : 1 lingot de fer, 1 fibre"
       ],
       [
        "🏮‍🟩 Lanterne de cuivre",
        "La scierie (le menuisier) : 1 lingot de cuivre, 1 fibre"
       ],
       [
        "🕯‍🟥 Bougeoirs",
        "La scierie (le menuisier) : 1 lingot de cuivre, 2 fibre"
       ],
       [
        "🥥‍🟥 Mortier et pilon",
        "La scierie (le menuisier) : 2 pierre"
       ],
       [
        "🧺‍⬛ Corbeille de pain",
        "La scierie (le menuisier) : 3 fibre"
       ],
       [
        "🧾‍🟥 Caisse enregistreuse",
        "La scierie (le menuisier) : 2 lingot de fer"
       ],
       [
        "🍻‍🟥 Chopes de bière",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "🥨‍🟥 Planche à pain",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "🫓‍🟥 Pains sur leur planche",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🎱‍🟥 Billard",
        "La scierie (le menuisier) : 6 planche, 2 fibre, 1 lingot de fer"
       ],
       [
        "🛋‍🟪 Canapé à coussins",
        "La scierie (le menuisier) : 4 planche, 4 fibre"
       ],
       [
        "♟‍🟥 Table basse aux échecs",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "📌‍🟩 Panneau de liège",
        "La scierie (le menuisier) : 2 planche, 1 fibre"
       ],
       [
        "💡‍🟧 Guirlande d'ampoules",
        "La scierie (le menuisier) : 1 lingot de cuivre, 2 fibre"
       ],
       [
        "📚‍🟩 Étagère de livres et de jeux",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "♟‍🟧 Table d'échecs et ses chaises",
        "La scierie (le menuisier) : 5 planche, 1 pierre"
       ],
       [
        "🎯‍🟥 Cible de fléchettes",
        "La scierie (le menuisier) : 1 planche, 1 fibre"
       ],
       [
        "📋‍🟨 Ardoise des scores",
        "La scierie (le menuisier) : 1 planche, 1 pierre"
       ],
       [
        "🫗‍🟥 Coin café",
        "La scierie (le menuisier) : 6 planche, 2 lingot de fer, 1 pierre"
       ],
       [
        "🎏‍🟨 Fanions de couleurs",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "🎌‍🟥 Paillasson",
        "La mercerie (le mercier) : 3 fibre · La scierie (le menuisier) : 3 fibre"
       ],
       [
        "📻‍🟥 Gramophone",
        "La scierie (le menuisier) : 2 planche, 2 lingot de cuivre"
       ],
       [
        "🎸‍🟥 Guitare",
        "La scierie (le menuisier) : 2 planche, 1 fibre"
       ],
       [
        "🎱‍🟧 Porte-queues de billard",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🎲‍🟥 Jeux de société",
        "La scierie (le menuisier) : 1 planche, 1 fibre"
       ],
       [
        "🍵‍🟧 Tasses à café",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "🧉‍🟥 Grande tasse",
        "La scierie (le menuisier) : 1 pierre"
       ],
       [
        "📄‍🟥 Papiers",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "✉‍🟥 Lettres",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "🛁‍🟥 Abreuvoir",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🐄‍🟥 Bottes de foin",
        "La scierie (le menuisier) : 6 paille"
       ],
       [
        "🐐‍🟥 Botte de foin",
        "La scierie (le menuisier) : 3 paille"
       ],
       [
        "🛍‍🟧 Sacs de grain",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "🛢‍🟪 Tonneau de grain",
        "La scierie (le menuisier) : 2 planche, 1 lingot de fer"
       ],
       [
        "🪣‍🟧 Seau d'eau",
        "La scierie (le menuisier) : 1 planche, 1 lingot de fer"
       ],
       [
        "🔱‍🟥 Fourche",
        "La scierie (le menuisier) : 1 planche, 1 lingot de fer"
       ],
       [
        "🧹‍🟥 Balai de paille",
        "La scierie (le menuisier) : 1 planche, 2 paille"
       ],
       [
        "🪑‍🟦 Tabouret de traite",
        "La scierie (le menuisier) : 1 planche"
       ],
       [
        "🍼‍🟥 Bidons de lait",
        "La scierie (le menuisier) : 2 lingot de fer"
       ],
       [
        "🏮‍🟦 Lanterne d'étable",
        "La scierie (le menuisier) : 1 lingot de fer, 1 fibre"
       ],
       [
        "🐴‍🟥 Fer à cheval",
        "La scierie (le menuisier) : 1 lingot de fer"
       ],
       [
        "🪺‍🟧 Panier d'œufs frais",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "🐔‍🟥 Perchoir",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🐣‍🟥 Parc à poussins",
        "La scierie (le menuisier) : 3 planche, 2 paille"
       ],
       [
        "🧃‍🟧 Abreuvoir à volaille",
        "La scierie (le menuisier) : 1 lingot de fer"
       ],
       [
        "🌽‍🟥 Auge à grain",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🛍‍🟨 Sacs d'aliment",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "🧺‍⬜ Panier de grain",
        "La scierie (le menuisier) : 2 fibre"
       ],
       [
        "🍞‍🟧 Four à pain",
        "La scierie (le menuisier) : 8 pierre, 1 planche"
       ],
       [
        "🥐‍🟥 Comptoir vitré à pains",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🥖‍🟧 Étagère à pain",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🫓‍🟧 Établi de pétrissage",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🥣‍🟥 Pétrin en bois",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🥖‍🟨 Panier à baguettes",
        "La scierie (le menuisier) : 2 planche, 2 fibre"
       ],
       [
        "🌾‍🟥 Meuble à farines",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🥐‍🟧 Présentoir à viennoiseries",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🪑‍🟪 Banc d'attente",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "📋‍🟩 Chevalet du menu",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "📏‍🟥 Comptoir à mesurer",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "👗‍🟥 Portant à vêtements",
        "La scierie (le menuisier) : 1 lingot de fer, 1 tissu de laine"
       ],
       [
        "🧶‍🟦 Étagère à tissus",
        "La scierie (le menuisier) : 4 planche, 1 tissu de laine"
       ],
       [
        "🧵‍🟥 Meuble à bobines",
        "La scierie (le menuisier) : 4 planche, 2 fibre"
       ],
       [
        "🪡‍🟥 Table de couture",
        "La scierie (le menuisier) : 3 planche, 1 lingot de fer"
       ],
       [
        "👚‍🟥 Mannequin de couture",
        "La scierie (le menuisier) : 1 planche, 1 tissu de laine"
       ],
       [
        "🚪‍🟪 Cabine d'essayage",
        "La scierie (le menuisier) : 4 planche, 1 tissu de laine"
       ],
       [
        "🪞‍🟧 Miroir psyché",
        "La scierie (le menuisier) : 2 planche, 1 lingot de fer"
       ],
       [
        "👒‍🟥 Présentoir à chapeaux",
        "La scierie (le menuisier) : 2 planche, 1 tissu de laine"
       ],
       [
        "🧶‍🟪 Étagère à laines",
        "La scierie (le menuisier) : 4 planche, 3 fibre"
       ],
       [
        "🪚‍🟨 Établi de menuisier",
        "La scierie (le menuisier) : 5 planche, 1 lingot de fer"
       ],
       [
        "🪚‍🟩 Table de sciage",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🪵‍🟩 Rack à planches",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "🗄‍🟦 Armoire sculptée",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "🪵‍🟦 Table en bois massif",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🪑‍🟫 Chaise d'artisan",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🗄‍🟪 Buffet en chêne",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "🔨‍🟥 Râtelier à outils",
        "La scierie (le menuisier) : 3 planche, 1 lingot de fer"
       ],
       [
        "⚙‍🟥 Tour à bois",
        "La scierie (le menuisier) : 4 planche, 2 lingot de fer"
       ],
       [
        "🧰‍🟨 Coffre de chantier",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🔥‍🟪 Fourneau de forge",
        "La scierie (le menuisier) : 8 pierre, 1 lingot de fer"
       ],
       [
        "⚒‍🟧 Enclume sur billot",
        "La scierie (le menuisier) : 1 planche, 2 lingot de fer"
       ],
       [
        "💨‍🟥 Grand soufflet",
        "La scierie (le menuisier) : 3 planche, 1 tissu de laine"
       ],
       [
        "🔧‍🟥 Établi à étau",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "💧‍🟥 Bac de trempe",
        "La scierie (le menuisier) : 4 pierre, 1 lingot de fer"
       ],
       [
        "🔨‍🟧 Support à outils",
        "La scierie (le menuisier) : 3 planche, 1 lingot de fer"
       ],
       [
        "⚫‍🟥 Coffre à charbon",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🪙‍🟥 Étagère à lingots",
        "La scierie (le menuisier) : 2 lingot de fer, 2 planche"
       ],
       [
        "📝‍🟥 Bureau du maître",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "✏‍🟥 Tableau noir mural",
        "La scierie (le menuisier) : 2 planche, 2 pierre"
       ],
       [
        "✏‍🟧 Pupitre d'écolier",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🪑‍⬛ Banc d'école",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "📚‍🟦 Bibliothèque scolaire",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🗃‍🟧 Casiers à ardoises",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "📖‍🟥 Table de lecture",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🌍‍🟥 Carte et globe",
        "La scierie (le menuisier) : 3 planche, 1 lingot de cuivre"
       ],
       [
        "🧥‍🟧 Portemanteau d'école",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🔥‍🟫 Poêle à bois",
        "La scierie (le menuisier) : 2 lingot de fer"
       ],
       [
        "🌱‍🟩 Meuble à tiroirs de graines",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "🫙‍🟩 Étagère à bocaux de graines",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "⚖‍🟥 Comptoir de pesée",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🌻‍🟥 Présentoir à sachets",
        "La scierie (le menuisier) : 2 planche"
       ],
       [
        "🌿‍🟦 Table de germination",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🪴‍🟪 Étagère de culture",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🔬‍🟥 Bureau de botaniste",
        "La scierie (le menuisier) : 4 planche, 1 lingot de cuivre"
       ],
       [
        "🌾‍🟧 Palette de sacs de graines",
        "La scierie (le menuisier) : 2 planche, 4 fibre"
       ],
       [
        "🌿‍🟪 Séchoir à plantes",
        "La scierie (le menuisier) : 3 planche, 1 corde"
       ],
       [
        "🛒‍🟨 Chariot à graines",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🧀‍🟨 Étagère d'affinage",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🧀‍🟩 Comptoir vitré à fromages",
        "La scierie (le menuisier) : 4 planche, 1 lingot de fer"
       ],
       [
        "🧀‍🟦 Presse à fromage",
        "La scierie (le menuisier) : 1 planche, 2 lingot de fer"
       ],
       [
        "🧈‍🟥 Baratte à beurre",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "🥛‍🟥 Rack à bidons de lait",
        "La scierie (le menuisier) : 2 lingot de fer, 1 planche"
       ],
       [
        "🧀‍🟪 Table d'égouttage",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🍽‍⬛ Vaisselier",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🧀‍🟫 Niche à fromages",
        "La scierie (le menuisier) : 5 pierre, 2 planche"
       ],
       [
        "📦‍🟥 Présentoir à paniers",
        "La scierie (le menuisier) : 1 planche, 4 fibre"
       ],
       [
        "🪑‍⬜ Banc de dégustation",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🏛‍🟥 Bureau du maire",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "💺‍🟥 Fauteuil du maire",
        "La scierie (le menuisier) : 2 planche, 1 tissu de laine"
       ],
       [
        "🏛‍🟧 Table du conseil",
        "La scierie (le menuisier) : 6 planche"
       ],
       [
        "🎤‍🟥 Pupitre de discours",
        "La scierie (le menuisier) : 3 planche, 1 lingot de cuivre"
       ],
       [
        "🗄‍🟫 Meuble d'archives",
        "La scierie (le menuisier) : 3 lingot de fer"
       ],
       [
        "📚‍🟪 Bibliothèque des actes",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "🛎‍🟥 Comptoir d'accueil",
        "La scierie (le menuisier) : 5 planche"
       ],
       [
        "📌‍🟦 Tableau d'affichage",
        "La scierie (le menuisier) : 3 planche"
       ],
       [
        "💺‍🟧 Banc du public",
        "La scierie (le menuisier) : 4 planche"
       ],
       [
        "🏆‍🟥 Vitrine d'honneur",
        "La scierie (le menuisier) : 3 planche, 1 lingot de fer"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_elevage",
     "terme": "L'Atelier : Élevage",
     "description": "Les blocs de l'onglet 🐔 Élevage du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "🪺‍🟥 Nichoir",
        "4 planche, 3 fibre"
       ],
       [
        "🌾‍⚙️ Distributeur de grain",
        "6 planche, 1 lingot de fer"
       ],
       [
        "🌾‍🛶 Mangeoire à grain",
        "4 planche, 2 pierre"
       ],
       [
        "🛶‍🟥 Mangeoire",
        "6 planche, 4 pierre, 2 fibre"
       ],
       [
        "🌾‍🪜 Râtelier",
        "4 planche, 2 fibre"
       ],
       [
        "🎍‍🟥 Bac à semis",
        "8 planche, 4 pierre, 4 fibre"
       ],
       [
        "🐝‍🟥 Ruche",
        "4 planche, 8 fibre, 1 pierre"
       ],
       [
        "🪵‍🍂 Bac à compost",
        "4 planche, 2 fibre"
       ],
       [
        "🗃‍🟥 Bloc de silo",
        "3 planche, 1 pierre"
       ],
       [
        "🪨‍⚙️ Meule",
        "10 pierre, 4 planche"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_jardin",
     "terme": "L'Atelier : Jardin",
     "description": "Les blocs de l'onglet 🌷 Jardin du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "🍽‍🟨 Table de jardin",
        "4 planche, 3 fibre"
       ],
       [
        "🪑‍🟧 Chaise de jardin",
        "2 planche"
       ],
       [
        "🛋‍🟦 Banc de jardin",
        "3 planche, 1 pierre"
       ],
       [
        "🫧‍🟥 Machine à bulles",
        "2 planche, 1 lingot de cuivre, 1 huile de tournesol"
       ],
       [
        "🔭‍🟥 Lunette astronomique",
        "3 lingot de cuivre, 3 planche, 2 cristal de quartz"
       ],
       [
        "🪴‍🟫 Bac carré",
        "3 planche, 2 pierre, 1 fibre"
       ],
       [
        "🪴‍⭕ Bac rond",
        "3 planche, 1 fibre"
       ],
       [
        "🪴‍➖ Bac long",
        "5 planche, 3 pierre, 1 fibre"
       ],
       [
        "🪵‍🟥 Banc en rondins",
        "4 bois"
       ],
       [
        "🪵‍🟨 Table en rondins",
        "5 bois"
       ],
       [
        "🪑‍🟨 Chaise peinte",
        "2 planche, 1 colorant bleu"
       ],
       [
        "🏺‍🟥 Jarre aux coquillages",
        "2 pierre, 2 coquille saint-jacques, 1 étoile de mer"
       ],
       [
        "🏮‍🟧 Lanterne de papier",
        "1 planche, 3 fibre, 1 colorant rouge"
       ],
       [
        "🪷‍🧱 Bassin",
        "3 pierre"
       ],
       [
        "🪨‍🟥 Banc de pierre",
        "5 pierre"
       ],
       [
        "🪴‍🟨 Jardinière de pierre",
        "3 pierre, 2 herbes de montagne"
       ],
       [
        "🌸‍🟧 Pergola fleurie",
        "4 planche, 2 fibre"
       ],
       [
        "🪴‍🌷 Bac à fleurs (ancien)",
        "—"
       ],
       [
        "🪻‍🟥 Bac de lavande (ancien)",
        "—"
       ],
       [
        "🪷‍🟥 Bassin aux nénuphars (ancien)",
        "—"
       ],
       [
        "🌹‍🟨 Rosier grimpant multicolore",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌹‍🟩 Rosier grimpant rouge",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌹‍🟥 Rosier grimpant blanc",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌹‍🟧 Rosier grimpant jaune",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "✨‍🟥 Guirlande lumineuse blanche",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🎆‍🟥 Guirlande lumineuse multicolore",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⭐‍🟥 Guirlande d'étoiles",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "💖‍🟥 Guirlande de cœurs",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⛲‍🟩 Fontaine en pierre",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⛲‍🟨 Fontaine en marbre",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⛲‍🟧 Fontaine à la grenouille",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⛲‍🟥 Fontaine à l'angelot",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌳‍🟧 Cerisier du Japon",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌳‍🟨 Érable rouge",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌳‍🟩 Magnolia",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🌳‍🟦 Saule pleureur",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🪧‍⬜ Panneau du village",
        "3 planche, 2 bois"
       ],
       [
        "🪧‍🟥 Enseigne de ferme en bois gravé",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "📮‍🟥 Boîte aux lettres en bois",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🪧‍🟨 Enseigne de ferme émaillée",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "📮‍🟧 Boîte aux lettres émaillée",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🪧‍🟩 Enseigne de ferme en fer forgé",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "📮‍🟨 Boîte aux lettres en fer forgé",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "⛄‍🟥 Bonhomme de neige",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🎃‍🟥 Citrouille sculptée",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🎃‍🟧 Tas de citrouilles",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🧺‍🟥 Lavoir",
        "Un projet de la place, que les villageois bâtissent (le village convivial)"
       ],
       [
        "🎶‍🟥 Kiosque",
        "Un projet de la place, que les villageois bâtissent (le village convivial)"
       ],
       [
        "⛲‍🟦 Fontaine du village",
        "Un projet de la place, que les villageois bâtissent (le village convivial)"
       ],
       [
        "🔥‍🟩 Four commun",
        "Un projet de la place, que les villageois bâtissent (le village convivial)"
       ],
       [
        "🧺‍🟨 Panier d'œufs peints",
        "La boutique du jeu en ligne (💎)"
       ],
       [
        "🥚‍🟥 Œuf de Pâques géant",
        "La boutique du jeu en ligne (💎)"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_energie",
     "terme": "L'Atelier : Énergie",
     "description": "Les blocs de l'onglet ⚡ Énergie du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "🪣‍🧱 Puits",
        "8 pierre, 2 planche"
       ],
       [
        "⛲‍🟪 Asperseur",
        "3 lingot de platine"
       ],
       [
        "☀‍🟦 Panneau solaire",
        "2 lingot de fer, 1 lingot de cuivre, 2 planche"
       ],
       [
        "🔋‍🔩 Batterie",
        "2 lingot de cuivre, 1 lingot de fer"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_machines",
     "terme": "L'Atelier : Machines",
     "description": "Les blocs de l'onglet ⚙️ Machines du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "Atelier",
        "—"
       ],
       [
        "🔻‍🟥 Entonnoir",
        "2 planche, 1 pierre"
       ],
       [
        "⚙️‍🌾 Botteleuse",
        "4 planche, 6 pierre"
       ],
       [
        "🛤‍🟥 Convoyeur",
        "2 planche, 2 fibre"
       ],
       [
        "🛢‍🟥 Réservoir",
        "3 planche, 2 lingot de fer"
       ],
       [
        "🗜‍🟥 Presse",
        "2 planche, 2 lingot de fer"
       ],
       [
        "🌀‍🟥 Centrifugeuse",
        "3 lingot de fer, 1 lingot de cuivre"
       ],
       [
        "🥤‍🟥 Mixeur",
        "2 lingot de fer, 2 pierre"
       ],
       [
        "🍲‍🟥 Chaudron",
        "2 lingot de fer, 1 lingot de cuivre"
       ],
       [
        "🛢‍🟧 Tonneau",
        "4 planche, 1 lingot de fer"
       ],
       [
        "🫙‍🟥 Ensacheuse",
        "2 lingot de fer, 2 planche"
       ],
       [
        "🛢️‍🧀 Tonnelet",
        "3 planche, 1 lingot de fer"
       ],
       [
        "🏗‍🟥 Quai de chargement",
        "12 planche, 8 pierre, 2 lingot de fer"
       ]
      ]
     }
    },
    {
     "id": "g_atelier_commerces",
     "terme": "L'Atelier : Commerces",
     "description": "Les blocs de l'onglet 🏪 Commerces du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.",
     "liens": [
      "atelier",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Bloc",
       "Fabrication"
      ],
      "lignes": [
       [
        "⚓‍🟥 Port (ponton et halle)",
        "6 planche, 6 bois, 12 pierre"
       ],
       [
        "⚒‍🟥 Enclume et foyer",
        "8 pierre, 3 lingot de fer, 4 bois"
       ],
       [
        "🪚‍🟥 Scie de long et établi",
        "6 planche, 1 lame d'outil, 2 clous"
       ],
       [
        "🥖‍🟥 Four à bois et étal à pains",
        "10 pierre, 2 planche, 4 bois"
       ],
       [
        "🧀‍🟥 Cave d'affinage",
        "6 planche, 6 pierre, 2 clous"
       ],
       [
        "🧶‍🟩 Rouet et métier à tisser",
        "6 planche, 2 bois, 4 fibre"
       ],
       [
        "🏪‍🟥 Comptoir",
        "4 planche, 4 clous"
       ],
       [
        "🪧‍🟦 Enseigne du forgeron",
        "2 planche, 2 charnière, 2 clous"
       ],
       [
        "🪧‍⬛ Enseigne du menuisier",
        "2 planche, 2 charnière, 2 clous"
       ],
       [
        "🪧‍🟧 Enseigne du boulanger",
        "2 planche, 2 charnière, 2 clous"
       ],
       [
        "🪧‍🟪 Enseigne du fromager",
        "2 planche, 2 charnière, 2 clous"
       ],
       [
        "🪧‍🟫 Enseigne de la mercerie",
        "2 planche, 2 charnière, 2 clous"
       ],
       [
        "🫙‍🟨 Établi et rayons de l'épicerie",
        "8 planche, 2 clous, 2 pierre"
       ],
       [
        "🪧‍🔴 Enseigne de l'épicier",
        "2 planche, 2 charnière, 2 clous"
       ]
      ]
     }
    }
   ]
  },
  {
   "id": "cultures",
   "icone": "🌾",
   "nom": "Cultures & plantes",
   "entrees": [
    {
     "id": "vigne",
     "terme": "Vigne",
     "description": "Une culture pérenne de la zone de culture. Le plant de vigne se trouve parfois en cueillant une vigne sauvage de l'île (sur la lande et dans la forêt). Le pied grimpe le long de son tuteur et donne ses grappes de raisin noir au bout de 6 stades de croissance (un arrosage chacun) ; après la vendange (4 raisins), le pied reste dans sa parcelle, en feuillage, et refait ses grappes sans replanter : il repart de son stade 4 sur 6. Pour libérer la parcelle, la houe arrache une vigne qui n'est pas mûre.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:vigne"
     ],
     "fiche": [
      {
       "objet": "vigne",
       "nom": "vigne",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 6 stades (un arrosage chacun)"
        ],
        [
         "Débloqué",
         "au niveau 6"
        ]
       ]
      }
     ]
    },
    {
     "id": "carotte",
     "terme": "Carotte",
     "description": "Légume de plein air (Zone de culture) qui atteint sa maturité en 4 stades de croissance (un stade 24 heures après chaque arrosage). Sa récolte rend aussi 1 à 2 graines de carotte.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:carotte"
     ],
     "fiche": [
      {
       "objet": "carotte",
       "nom": "Carotte",
       "icone": "🥕",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 4 stades (un arrosage chacun) · Sur l'île : carotte sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Soupe de légumes, Bocal de légumes, Licol et friandises : un cheval"
        ],
        [
         "Se mange",
         "oui (valeur 8)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "patate",
     "terme": "Patate",
     "description": "Légume de plein air (Zone de culture) qui atteint sa maturité en 6 stades. Une patate récoltée peut directement être replantée comme un plant.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:patate"
     ],
     "fiche": [
      {
       "objet": "patate",
       "nom": "Patate",
       "icone": "🥔",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 6 stades (un arrosage chacun) · Sur l'île : patate sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Gratin de patates, Soupe de légumes, Bocal de légumes, Raclette"
        ],
        [
         "Se mange",
         "oui (valeur 19)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "tomate",
     "terme": "Tomate",
     "description": "Légume qui peut être cultivé aussi bien dans la Zone de culture qu'en serre, en 5 stades.",
     "liens": [
      "potager",
      "serre"
     ],
     "decouverte": [
      "culture:tomate"
     ],
     "fiche": [
      {
       "objet": "tomate",
       "nom": "Tomate",
       "icone": "🍅",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air ou de la Serre : 5 stades (un arrosage chacun) · Sur l'île : tomate sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Ratatouille, Salade de tomates, Bocal de légumes"
        ],
        [
         "Se mange",
         "oui (valeur 8)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "courgette",
     "terme": "Courgette",
     "description": "Légume qui peut être cultivé aussi bien dans la Zone de culture qu'en serre, en 5 stades.",
     "liens": [
      "potager",
      "serre"
     ],
     "decouverte": [
      "culture:courgette"
     ],
     "fiche": [
      {
       "objet": "courgette",
       "nom": "Courgette",
       "icone": "🥒",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air ou de la Serre : 5 stades (un arrosage chacun) · Sur l'île : courgette sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Ratatouille, Bocal de légumes"
        ],
        [
         "Se mange",
         "oui (valeur 10)"
        ],
        [
         "Débloqué",
         "au niveau 2"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "aubergine",
     "terme": "Aubergine",
     "description": "Légume qui peut être cultivé aussi bien dans la Zone de culture qu'en serre, en 6 stades.",
     "liens": [
      "potager",
      "serre"
     ],
     "decouverte": [
      "culture:aubergine"
     ],
     "fiche": [
      {
       "objet": "aubergine",
       "nom": "Aubergine",
       "icone": "🍆",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air ou de la Serre : 6 stades (un arrosage chacun) · Sur l'île : aubergine sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Ratatouille, Bocal de légumes"
        ],
        [
         "Se mange",
         "oui (valeur 10)"
        ],
        [
         "Débloqué",
         "au niveau 2"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "oignon",
     "terme": "Oignon",
     "description": "Légume de plein air (Zone de culture), en 5 stades de croissance.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:oignon"
     ],
     "fiche": [
      {
       "objet": "oignon",
       "nom": "Oignon",
       "icone": "🧅",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 5 stades (un arrosage chacun) · Sur l'île : oignon sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Soupe de légumes, Bocal de légumes"
        ],
        [
         "Se mange",
         "oui (valeur 6)"
        ],
        [
         "Débloqué",
         "au niveau 2"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "ail",
     "terme": "Ail",
     "description": "Légume de plein air (Zone de culture), en 6 stades. Une fois récolté, il peut directement être replanté comme un plant.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:ail"
     ],
     "fiche": [
      {
       "objet": "ail",
       "nom": "Ail",
       "icone": "🧄",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 6 stades (un arrosage chacun) · Sur l'île : ail sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Pain à l'ail, Poisson grillé à l'ail"
        ],
        [
         "Se mange",
         "oui (valeur 6)"
        ],
        [
         "Débloqué",
         "au niveau 3"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "poivron",
     "terme": "Poivron",
     "description": "Légume qui peut être cultivé aussi bien dans la Zone de culture qu'en serre, en 6 stades.",
     "liens": [
      "potager",
      "serre"
     ],
     "decouverte": [
      "culture:poivron"
     ],
     "fiche": [
      {
       "objet": "poivron",
       "nom": "Poivron",
       "icone": "🫑",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air ou de la Serre : 6 stades (un arrosage chacun) · Sur l'île : poivron sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Bocal de légumes"
        ],
        [
         "Se mange",
         "oui (valeur 7)"
        ],
        [
         "Débloqué",
         "au niveau 3"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "epinard",
     "terme": "Épinard",
     "description": "Légume de plein air (Zone de culture) qui pousse le plus rapidement, en seulement 3 stades.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:epinard"
     ],
     "fiche": [
      {
       "objet": "epinard",
       "nom": "Épinard",
       "icone": "🥬",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 3 stades (un arrosage chacun) · Sur l'île : épinard sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Quiche aux épinards, Bocal de légumes, Colorant vert"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Débloqué",
         "au niveau 4"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "fraise",
     "terme": "Fraise",
     "description": "Légume de plein air (Zone de culture), en 4 stades, qui rend le plus de graines par récolte.",
     "liens": [
      "potager"
     ],
     "decouverte": [
      "culture:fraise"
     ],
     "fiche": [
      {
       "objet": "fraise",
       "nom": "Fraise",
       "icone": "🍓",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 4 stades (un arrosage chacun) · Sur l'île : fraise sauvage, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Jus de fruits, Tarte aux fraises, Confiture de fraises, Tarte aux fraises (la boulangerie)"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Débloqué",
         "au niveau 3"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "ble",
     "terme": "Blé",
     "description": "Culture de la Zone de culture, qui ne se plante qu'une fois le Silo construit. Sert à la fois d'ingrédient (moulu au moulin, qui en tire de la farine, ou donné aux poules du poulailler) et de semence pour replanter.",
     "liens": [
      "potager",
      "silo",
      "moulin",
      "farine",
      "poulailler",
      "poule"
     ],
     "decouverte": [
      "culture:ble"
     ],
     "fiche": [
      {
       "objet": "ble",
       "nom": "Blé",
       "icone": "🌾",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 7 stades (un arrosage chacun) · Sur l'île : blé sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Farine, Nid garni : une poule, nourrir les poules (1 pour 2)"
        ],
        [
         "Débloqué",
         "au niveau 3"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "tournesol",
     "terme": "Tournesol",
     "description": "Culture de la Zone de culture, dont les graines sont soit replantées, soit transformées en huile par la presse.",
     "liens": [
      "potager",
      "presse",
      "huile"
     ],
     "decouverte": [
      "culture:tournesol"
     ],
     "fiche": [
      {
       "objet": "tournesol",
       "nom": "tournesol",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 7 stades (un arrosage chacun)"
        ],
        [
         "Débloqué",
         "au niveau 4"
        ]
       ]
      }
     ]
    },
    {
     "id": "riz",
     "terme": "Riz",
     "description": "Culture de la Zone de culture, comestible directement (contrairement au blé).",
     "liens": [
      "potager",
      "riz_au_lait"
     ],
     "decouverte": [
      "culture:riz"
     ],
     "fiche": [
      {
       "objet": "riz",
       "nom": "Riz",
       "icone": "🍚",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 8 stades (un arrosage chacun) · Sur l'île : riz sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Riz au lait"
        ],
        [
         "Se mange",
         "oui (valeur 10)"
        ],
        [
         "Débloqué",
         "au niveau 4"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "houblon",
     "terme": "Houblon",
     "description": "Culture de la Zone de culture, non comestible, utilisée uniquement pour la vente et pour préparer la bière artisanale.",
     "liens": [
      "potager",
      "biere_artisanale"
     ],
     "decouverte": [
      "culture:houblon"
     ],
     "fiche": [
      {
       "objet": "houblon",
       "nom": "Houblon",
       "icone": "🌿‍🟩",
       "lignes": [
        [
         "Vient de",
         "Culture de plein air : 6 stades (un arrosage chacun) · Sur l'île : houblon sauvage, à la main, 1 à 2 (la forêt, la prairie)"
        ],
        [
         "Sert à",
         "Bière artisanale"
        ],
        [
         "Débloqué",
         "au niveau 5"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "cacao",
     "terme": "Cacao",
     "description": "Culture de rente cultivée exclusivement en serre, jamais comestible. Utilisée pour la vente et pour préparer le chocolat chaud.",
     "liens": [
      "serre",
      "chocolat_chaud"
     ],
     "decouverte": [
      "culture:cacao"
     ],
     "fiche": [
      {
       "objet": "cacao",
       "nom": "Cacao",
       "icone": "🍫",
       "lignes": [
        [
         "Vient de",
         "Culture de la Serre : 8 stades (un arrosage chacun) · Sur l'île : cacao sauvage, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Chocolat chaud"
        ],
        [
         "Débloqué",
         "au niveau 7"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "vanille",
     "terme": "Vanille",
     "description": "Culture de rente cultivée exclusivement en serre, jamais comestible et la plus chère à la vente. Utilisée pour préparer la crème à la vanille.",
     "liens": [
      "serre",
      "creme_a_la_vanille"
     ],
     "decouverte": [
      "culture:vanille"
     ],
     "fiche": [
      {
       "objet": "vanille",
       "nom": "Vanille",
       "icone": "🫘‍🟥",
       "lignes": [
        [
         "Vient de",
         "Culture de la Serre : 10 stades (un arrosage chacun) · Sur l'île : vanille sauvage, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Crème à la vanille"
        ],
        [
         "Débloqué",
         "au niveau 7"
        ],
        [
         "Prix de vente",
         "30 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "cafe",
     "terme": "Café",
     "description": "Culture de rente cultivée exclusivement en serre, jamais comestible. Utilisée pour préparer la boisson du même nom.",
     "liens": [
      "serre"
     ],
     "decouverte": [
      "culture:cafe"
     ],
     "fiche": [
      {
       "objet": "cafe",
       "nom": "Café",
       "icone": "☕",
       "lignes": [
        [
         "Vient de",
         "Culture de la Serre : 8 stades (un arrosage chacun) · Sur l'île : café sauvage, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Café chaud"
        ],
        [
         "Débloqué",
         "au niveau 7"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "pommier",
     "terme": "Pommier",
     "description": "Arbre fruitier permanent du verger, planté dans le sol (un jeune arbre commandé au port). Porte 6 pommes 15 nuits après sa plantation, puis 3 nuits après chaque cueillette, toute l'année.",
     "liens": [
      "verger"
     ],
     "decouverte": [
      "objet:jeune_pommier",
      "objet:pomme"
     ],
     "fiche": [
      {
       "objet": "jeune_pommier",
       "nom": "Jeune pommier",
       "icone": "🌱‍🍎",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pommier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "40 pièces"
        ]
       ]
      },
      {
       "objet": "pomme",
       "nom": "Pomme",
       "icone": "🍎",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pommier sauvage, à la main, 2 à 4 (la prairie, la forêt) · Le pommier planté : 6 fruits toutes les 3 nuits"
        ],
        [
         "Sert à",
         "Compote, Jus de fruits, Tarte aux pommes, Pomme dorée, Licol et friandises : un cheval, Tarte aux pommes (la boulangerie)"
        ],
        [
         "Se mange",
         "oui (valeur 10)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "poirier",
     "terme": "Poirier",
     "description": "Arbre fruitier permanent du verger, planté dans le sol (un jeune arbre commandé au port). Porte 6 poires 15 nuits après sa plantation, puis 3 nuits après chaque cueillette, toute l'année.",
     "liens": [
      "verger"
     ],
     "decouverte": [
      "objet:jeune_poirier",
      "objet:poire"
     ],
     "fiche": [
      {
       "objet": "jeune_poirier",
       "nom": "Jeune poirier",
       "icone": "🌱‍🍐",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : poirier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "40 pièces"
        ]
       ]
      },
      {
       "objet": "poire",
       "nom": "Poire",
       "icone": "🍐",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : poirier sauvage, à la main, 2 à 4 (la prairie, la forêt) · Le poirier planté : 6 fruits toutes les 3 nuits"
        ],
        [
         "Sert à",
         "Compote, Jus de fruits"
        ],
        [
         "Se mange",
         "oui (valeur 10)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "autres_fruitiers",
     "terme": "Cerisier, abricotier, pêcher",
     "description": "Arbres fruitiers du verger, comme le pommier et le poirier : un jeune arbre se trouve parfois en cueillant un fruitier sauvage de l'île, et se plante dans le sol. Ils donnent cerises, abricots et pêches, et fleurissent avant de porter leurs fruits.",
     "liens": [
      "verger",
      "pommier",
      "poirier"
     ],
     "decouverte": [
      "objet:jeune_cerisier",
      "objet:jeune_abricotier",
      "objet:jeune_pecher",
      "objet:cerise",
      "objet:abricot",
      "objet:peche"
     ],
     "fiche": [
      {
       "objet": "jeune_cerisier",
       "nom": "Jeune cerisier",
       "icone": "🌱‍🍒",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : cerisier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "50 pièces"
        ]
       ]
      },
      {
       "objet": "jeune_abricotier",
       "nom": "Jeune abricotier",
       "icone": "🌱‍🟠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : abricotier sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "45 pièces"
        ]
       ]
      },
      {
       "objet": "jeune_pecher",
       "nom": "Jeune pêcher",
       "icone": "🌱‍🍑",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pêcher sauvage, à la main, parfois (10 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "45 pièces"
        ]
       ]
      },
      {
       "objet": "cerise",
       "nom": "Cerises",
       "icone": "🍒‍🌸",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : cerisier sauvage, à la main, 2 à 4 (la prairie, la forêt) · Le cerisier planté : 6 fruits toutes les 3 nuits"
        ],
        [
         "Se mange",
         "oui (valeur 7)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "abricot",
       "nom": "Abricot",
       "icone": "🍑‍🟠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : abricotier sauvage, à la main, 2 à 4 (la prairie, la forêt) · Le abricotier planté : 6 fruits toutes les 3 nuits"
        ],
        [
         "Se mange",
         "oui (valeur 9)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "peche",
       "nom": "Pêche",
       "icone": "🍑",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pêcher sauvage, à la main, 2 à 4 (la prairie, la forêt) · Le pêcher planté : 6 fruits toutes les 3 nuits"
        ],
        [
         "Se mange",
         "oui (valeur 10)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_tomate",
     "terme": "Graines de tomate",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_tomate"
     ],
     "fiche": [
      {
       "objet": "graine_tomate",
       "nom": "Graines de tomate",
       "icone": "🌱‍🍅",
       "lignes": [
        [
         "Vient de",
         "La récolte de tomate : 1 à 2 à chaque fois · Sur l'île : tomate sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_courgette",
     "terme": "Graines de courgette",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_courgette"
     ],
     "fiche": [
      {
       "objet": "graine_courgette",
       "nom": "Graines de courgette",
       "icone": "🌱‍🥒",
       "lignes": [
        [
         "Vient de",
         "La récolte de courgette : 1 à 2 à chaque fois · Sur l'île : courgette sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_aubergine",
     "terme": "Graines d'aubergine",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_aubergine"
     ],
     "fiche": [
      {
       "objet": "graine_aubergine",
       "nom": "Graines d'aubergine",
       "icone": "🌱‍🍆",
       "lignes": [
        [
         "Vient de",
         "La récolte de aubergine : 1 à 2 à chaque fois · Sur l'île : aubergine sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_tournesol",
     "terme": "Graines de tournesol",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_tournesol"
     ],
     "fiche": [
      {
       "objet": "graine_tournesol",
       "nom": "Graines de tournesol",
       "icone": "🌱‍🌻",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : tournesol sauvage, à la main, 1 à 2 (la prairie)"
        ],
        [
         "Sert à",
         "Huile de tournesol, Huile de tournesol (l'épicerie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_plant_vigne",
     "terme": "Plant de vigne",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:plant_vigne"
     ],
     "fiche": [
      {
       "objet": "plant_vigne",
       "nom": "Plant de vigne",
       "icone": "🌱‍🍇",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : vigne sauvage, à la main, parfois (30 %) (la lande, la forêt)"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_coquelicot",
     "terme": "Graines de coquelicot",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_coquelicot"
     ],
     "fiche": [
      {
       "objet": "graine_coquelicot",
       "nom": "Graines de coquelicot",
       "icone": "🌱‍🌺",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un coquelicot, à la main, parfois (25 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_pavot",
     "terme": "Graines de pavot de Californie",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_pavot"
     ],
     "fiche": [
      {
       "objet": "graine_pavot",
       "nom": "Graines de pavot de Californie",
       "icone": "🌱‍🏵",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un pavot de Californie, à la main, parfois (25 %) (la prairie, la lande)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_myosotis",
     "terme": "Graines de myosotis",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_myosotis"
     ],
     "fiche": [
      {
       "objet": "graine_myosotis",
       "nom": "Graines de myosotis",
       "icone": "🌱‍💠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un myosotis, à la main, parfois (25 %) (la prairie, la forêt)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_lavande",
     "terme": "Graines de lavande",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_lavande"
     ],
     "fiche": [
      {
       "objet": "graine_lavande",
       "nom": "Graines de lavande",
       "icone": "🌱‍🪻",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : de la lavande, à la main, parfois (25 %) (la lande)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_lupin",
     "terme": "Graines de lupin",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_lupin"
     ],
     "fiche": [
      {
       "objet": "graine_lupin",
       "nom": "Graines de lupin",
       "icone": "🌱‍💮",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un lupin, à la main, parfois (25 %) (la prairie, la forêt, la lande)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_oignon",
     "terme": "Graines d'oignon",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_oignon"
     ],
     "fiche": [
      {
       "objet": "graine_oignon",
       "nom": "Graines d'oignon",
       "icone": "🌱‍🧅",
       "lignes": [
        [
         "Vient de",
         "La récolte de oignon : 1 à 2 à chaque fois · Sur l'île : oignon sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_poivron",
     "terme": "Graines de poivron",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_poivron"
     ],
     "fiche": [
      {
       "objet": "graine_poivron",
       "nom": "Graines de poivron",
       "icone": "🌱‍🫑",
       "lignes": [
        [
         "Vient de",
         "La récolte de poivron : 1 à 2 à chaque fois · Sur l'île : poivron sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_epinard",
     "terme": "Graines d'épinard",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_epinard"
     ],
     "fiche": [
      {
       "objet": "graine_epinard",
       "nom": "Graines d'épinard",
       "icone": "🌱‍🥬",
       "lignes": [
        [
         "Vient de",
         "La récolte de épinard : 1 à 2 à chaque fois · Sur l'île : épinard sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_raisin",
     "terme": "Raisin",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:raisin"
     ],
     "fiche": [
      {
       "objet": "raisin",
       "nom": "Raisin",
       "icone": "🍇",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : vigne sauvage, à la main, 1 à 2 (la lande, la forêt)"
        ],
        [
         "Se mange",
         "oui (valeur 6)"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_ail_ours",
     "terme": "Ail des ours",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:ail_ours"
     ],
     "fiche": [
      {
       "objet": "ail_ours",
       "nom": "Ail des ours",
       "icone": "🌿‍🟨",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : de l'ail des ours, à la main, 2 à 3 (la forêt)"
        ],
        [
         "Sert à",
         "Bocal de légumes, Poisson grillé à l'ail"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Prix de vente",
         "5 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_salicorne",
     "terme": "Salicorne",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:salicorne"
     ],
     "fiche": [
      {
       "objet": "salicorne",
       "nom": "Salicorne",
       "icone": "🌱‍🟨",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : de la salicorne, à la main, 2 à 3 (la plage)"
        ],
        [
         "Sert à",
         "Bocal de légumes"
        ],
        [
         "Se mange",
         "oui (valeur 5)"
        ],
        [
         "Prix de vente",
         "5 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_fraise",
     "terme": "Graines de fraise",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_fraise"
     ],
     "fiche": [
      {
       "objet": "graine_fraise",
       "nom": "Graines de fraise",
       "icone": "🌱‍🍓",
       "lignes": [
        [
         "Vient de",
         "La récolte de fraise : 2 à 3 à chaque fois · Sur l'île : fraise sauvage, à la main, parfois (30 %) (la forêt)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fleur_coquelicot",
     "terme": "Coquelicot",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fleur_coquelicot"
     ],
     "fiche": [
      {
       "objet": "fleur_coquelicot",
       "nom": "Coquelicot",
       "icone": "🌺",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un coquelicot, à la main, 2 à 3 (la prairie)"
        ],
        [
         "Sert à",
         "Colorant rouge"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fleur_pavot",
     "terme": "Pavot de Californie",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fleur_pavot"
     ],
     "fiche": [
      {
       "objet": "fleur_pavot",
       "nom": "Pavot de Californie",
       "icone": "🏵",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un pavot de Californie, à la main, 2 à 3 (la prairie, la lande)"
        ],
        [
         "Sert à",
         "Colorant orange"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fleur_tournesol",
     "terme": "Tournesol",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fleur_tournesol"
     ],
     "fiche": [
      {
       "objet": "fleur_tournesol",
       "nom": "Tournesol",
       "icone": "🌻",
       "lignes": [
        [
         "Vient de",
         "La faux sur un tournesol mûr : 1 à 2"
        ],
        [
         "Sert à",
         "Colorant jaune"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fleur_myosotis",
     "terme": "Myosotis",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fleur_myosotis"
     ],
     "fiche": [
      {
       "objet": "fleur_myosotis",
       "nom": "Myosotis",
       "icone": "💠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un myosotis, à la main, 2 à 3 (la prairie, la forêt)"
        ],
        [
         "Sert à",
         "Colorant bleu"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fleur_lavande",
     "terme": "Lavande",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fleur_lavande"
     ],
     "fiche": [
      {
       "objet": "fleur_lavande",
       "nom": "Lavande",
       "icone": "🪻",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : de la lavande, à la main, 2 à 3 (la lande)"
        ],
        [
         "Sert à",
         "Colorant violet"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fleur_lupin",
     "terme": "Lupin",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fleur_lupin"
     ],
     "fiche": [
      {
       "objet": "fleur_lupin",
       "nom": "Lupin",
       "icone": "💮",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un lupin, à la main, 2 à 3 (la prairie, la forêt, la lande)"
        ],
        [
         "Sert à",
         "Colorant violet"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_hibiscus",
     "terme": "Hibiscus",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:hibiscus"
     ],
     "fiche": [
      {
       "objet": "hibiscus",
       "nom": "Hibiscus",
       "icone": "🌺‍🟥",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une fleur rouge, à la main, 1 (la prairie, la forêt) · Sur l'île : une fleur mauve, à la main, 1 (la prairie, la forêt, la lande)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_bouleau",
     "terme": "Graine de bouleau",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_bouleau"
     ],
     "fiche": [
      {
       "objet": "graine_ile_bouleau",
       "nom": "Graine de bouleau",
       "icone": "🌰‍🍂",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un bouleau, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_saule",
     "terme": "Graine de saule",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_saule"
     ],
     "fiche": [
      {
       "objet": "graine_ile_saule",
       "nom": "Graine de saule",
       "icone": "🌰‍☁",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un saule, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_arbre_pre",
     "terme": "Graine d'arbre des prés",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_arbre_pre"
     ],
     "fiche": [
      {
       "objet": "graine_ile_arbre_pre",
       "nom": "Graine d'arbre des prés",
       "icone": "🌰‍🍃",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un arbre des prés, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_fleurs",
     "terme": "Graine de fleurs des champs",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_fleurs"
     ],
     "fiche": [
      {
       "objet": "graine_ile_fleurs",
       "nom": "Graine de fleurs des champs",
       "icone": "🌱‍🌼",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des fleurs, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_chataignier",
     "terme": "Châtaigne à planter",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_chataignier"
     ],
     "fiche": [
      {
       "objet": "graine_ile_chataignier",
       "nom": "Châtaigne à planter",
       "icone": "🌰‍🟢",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un châtaignier, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_fleur_rouge",
     "terme": "Graine de fleur rouge",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_fleur_rouge"
     ],
     "fiche": [
      {
       "objet": "graine_ile_fleur_rouge",
       "nom": "Graine de fleur rouge",
       "icone": "🌱‍🥀",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une fleur rouge, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_fleur_mauve",
     "terme": "Graine de fleur mauve",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_fleur_mauve"
     ],
     "fiche": [
      {
       "objet": "graine_ile_fleur_mauve",
       "nom": "Graine de fleur mauve",
       "icone": "🌱‍🌸",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une fleur mauve, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_pommier_sauvage",
     "terme": "Pépin de pommier sauvage",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_pommier_sauvage"
     ],
     "fiche": [
      {
       "objet": "graine_ile_pommier_sauvage",
       "nom": "Pépin de pommier sauvage",
       "icone": "🫘‍🍎",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pommier sauvage, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_poirier_sauvage",
     "terme": "Pépin de poirier sauvage",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_poirier_sauvage"
     ],
     "fiche": [
      {
       "objet": "graine_ile_poirier_sauvage",
       "nom": "Pépin de poirier sauvage",
       "icone": "🫘‍🍐",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : poirier sauvage, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_cerisier_sauvage",
     "terme": "Noyau de cerisier sauvage",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_cerisier_sauvage"
     ],
     "fiche": [
      {
       "objet": "graine_ile_cerisier_sauvage",
       "nom": "Noyau de cerisier sauvage",
       "icone": "🫘‍🍒",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : cerisier sauvage, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_abricotier_sauvage",
     "terme": "Noyau d'abricotier sauvage",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_abricotier_sauvage"
     ],
     "fiche": [
      {
       "objet": "graine_ile_abricotier_sauvage",
       "nom": "Noyau d'abricotier sauvage",
       "icone": "🫘‍🟠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : abricotier sauvage, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_ile_pecher_sauvage",
     "terme": "Noyau de pêcher sauvage",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_ile_pecher_sauvage"
     ],
     "fiche": [
      {
       "objet": "graine_ile_pecher_sauvage",
       "nom": "Noyau de pêcher sauvage",
       "icone": "🫘‍🍑",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : pêcher sauvage, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_buisson",
     "terme": "Graine de buisson",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_buisson"
     ],
     "fiche": [
      {
       "objet": "graine_buisson",
       "nom": "Graine de buisson",
       "icone": "🌱‍🫐",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un roncier, un ajonc, un genêt, un rhododendron, coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_graine_herbe",
     "terme": "Graine d'herbe",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:graine_herbe"
     ],
     "fiche": [
      {
       "objet": "graine_herbe",
       "nom": "Graine d'herbe",
       "icone": "🌱‍🌾",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des roseaux, une massette, une fougère, une touffe des bois… (13 plantes), coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_spores_champignon",
     "terme": "Spores de champignon",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:spores_champignon"
     ],
     "fiche": [
      {
       "objet": "spores_champignon",
       "nom": "Spores de champignon",
       "icone": "🌱‍🍄",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des champignons, des champignons lumineux, un champignon blanc, un champignon jaune… (5 plantes), coupé, ramassé ou fauché, une fois sur deux"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "animaux",
   "icone": "🐄",
   "nom": "Animaux & produits animaux",
   "entrees": [
    {
     "id": "poule",
     "terme": "Poule",
     "description": "Animal du Poulailler, attiré par un nid garni (de la fibre et du blé, fabriqué à l'Atelier). Pond un œuf chaque nuit où elle a été nourrie avec du blé (1 blé pour 2 poules), et cela toute sa vie. Le jour, elle sort dans l'enclos.",
     "liens": [
      "poulailler",
      "etable",
      "port",
      "silo",
      "ble",
      "oeuf"
     ],
     "decouverte": [
      "animal:poule"
     ],
     "visuels": [
      {
       "image": "poule.png",
       "w": 16,
       "h": 16,
       "x": 0,
       "l": 272,
       "hh": 16
      }
     ]
    },
    {
     "id": "mouton",
     "terme": "Mouton",
     "description": "Animal de l'Étable, venu pour une pierre à sel et du foin (Atelier), qui occupe 1 place. Il mange 1 paille par nuit ; sa laine est prête à tondre après 2 nuits où il a été nourri. Sans paille, sa laine n'avance pas cette nuit-là, et rien d'autre ne lui arrive. Le second adulte de la famille peut s'occuper des bêtes.",
     "liens": [
      "etable",
      "port",
      "paille",
      "laine"
     ],
     "decouverte": [
      "animal:mouton"
     ],
     "visuels": [
      {
       "image": "mouton.png",
       "w": 32,
       "h": 24,
       "x": 0,
       "l": 256,
       "hh": 24
      }
     ]
    },
    {
     "id": "vache",
     "terme": "Vache",
     "description": "Animal de l'Étable, venue pour une pierre à sel et du foin (Atelier), qui occupe 3 places. Elle mange 2 pailles par nuit et donne 1 lait chaque nuit où elle a mangé. Sans paille, elle ne donne pas de lait cette nuit-là, et rien d'autre ne lui arrive. Nourrie aux herbes de montagne (bouton « Nourrir les vaches aux herbes » de l'Étable), elle mange 1 herbe à la place de sa paille et donne du lait d'alpage.",
     "liens": [
      "etable",
      "port",
      "paille",
      "lait",
      "fromage_d_alpage"
     ],
     "decouverte": [
      "animal:vache"
     ],
     "visuels": [
      {
       "image": "vache.png",
       "w": 32,
       "h": 24,
       "x": 0,
       "l": 480,
       "hh": 24
      }
     ]
    },
    {
     "id": "paille",
     "terme": "Paille",
     "description": "Nourriture des moutons et des vaches, que fait la botteleuse : on y jette 10 fibres et une botte de paille (10 paille) sort sur son convoyeur, à ramasser en marchant dessus. Chaque nuit, un mouton en mange 1 et une vache 2, dans l'ordre de leur liste. Elle ne se mange pas et ne s'achète pas ; elle ne périme pas.",
     "liens": [
      "botteleuse",
      "fibre",
      "mouton",
      "vache",
      "etable"
     ],
     "decouverte": [
      "objet:paille"
     ],
     "fiche": [
      {
       "objet": "paille",
       "nom": "Paille",
       "icone": "🪹‍🟥",
       "lignes": [
        [
         "Vient de",
         "La botteleuse : 10 fibres font 10 paille"
        ],
        [
         "Sert à",
         "Pierre à sel et foin : un mouton, Pierre à sel et foin : une vache, Chapeau de paille, Bottes de foin (la scierie), Botte de foin (la scierie), Balai de paille (la scierie), Parc à poussins (la scierie), nourrir un mouton (1 par nuit), nourrir une vache (2 par nuit)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "oeuf",
     "terme": "Œuf",
     "description": "Aliment produit par les poules du poulailler, consommé par la famille ou utilisé dans des recettes comme l'omelette.",
     "liens": [
      "poule",
      "omelette"
     ],
     "decouverte": [
      "objet:oeuf"
     ],
     "fiche": [
      {
       "objet": "oeuf",
       "nom": "Œuf",
       "icone": "🥚",
       "lignes": [
        [
         "Vient de",
         "Poule"
        ],
        [
         "Sert à",
         "Omelette, Gratin de patates, Tarte aux pommes, Quiche aux épinards, Tarte aux fraises, Crème à la vanille, Omelette aux champignons, Mayonnaise, Tarte aux pommes (la boulangerie), Tarte aux fraises (la boulangerie)"
        ],
        [
         "Se mange",
         "oui (valeur 13)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "laine",
     "terme": "Laine",
     "description": "Produit obtenu en tondant un mouton dont la laine est prête ; il se vend au port, et sert aux tapis, aux lits et au canapé (Atelier). Ne se consomme pas et ne périme jamais.",
     "liens": [
      "mouton",
      "port"
     ],
     "decouverte": [
      "objet:laine"
     ],
     "fiche": [
      {
       "objet": "laine",
       "nom": "Laine",
       "icone": "🧶",
       "lignes": [
        [
         "Vient de",
         "Mouton"
        ],
        [
         "Sert à",
         "Tissu de laine, Sac (niveau 3), Fil de laine (la mercerie)"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "lait",
     "terme": "Lait",
     "description": "Produit donné chaque nuit par les vaches qui ont mangé leur paille, consommé par la famille ou utilisé dans des recettes comme le fromage frais ou le chocolat chaud.",
     "liens": [
      "vache",
      "paille",
      "fromage_frais",
      "chocolat_chaud"
     ],
     "decouverte": [
      "objet:lait"
     ],
     "fiche": [
      {
       "objet": "lait",
       "nom": "Lait",
       "icone": "🥛",
       "lignes": [
        [
         "Vient de",
         "Vache"
        ],
        [
         "Sert à",
         "Quiche aux épinards, Fromage frais, Riz au lait, Chocolat chaud, Crème à la vanille, Faisselle (la fromagerie)"
        ],
        [
         "Se mange",
         "oui (valeur 16)"
        ],
        [
         "Prix de vente",
         "8 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "fromage_d_alpage",
     "terme": "Herbes, lait et fromage d'alpage",
     "description": "Les herbes de montagne se cueillent à la main sur la lande de l'île (des touffes fleuries) ; ce sont des aliments frais. Dans l'Étable, le bouton « Nourrir les vaches aux herbes » les donne aux vaches : chaque nuit, une vache mange 1 herbe à la place de ses 2 pailles et donne du lait d'alpage au lieu du lait ; quand les herbes manquent, elle reprend sa paille. Sur une chaîne de production, 3 laits d'alpage font un fromage d'alpage, plus cher que le fromage frais. Le fromage d'alpage sert à la raclette.",
     "liens": [
      "vache",
      "etable",
      "lait",
      "cuisine",
      "raclette",
      "recolte_du_monde"
     ],
     "decouverte": [
      "objet:herbes_montagne",
      "objet:lait_alpage",
      "objet:fromage_alpage"
     ],
     "fiche": [
      {
       "objet": "herbes_montagne",
       "nom": "Herbes de montagne",
       "icone": "🌿‍🏔️",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une touffe de la lande, à la main, 1 (la lande)"
        ],
        [
         "Sert à",
         "Pain d'épices, Jardinière de pierre, le lait d'alpage d'une vache (1 par nuit)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      },
      {
       "objet": "lait_alpage",
       "nom": "Lait d'alpage",
       "icone": "🥛‍🏔️",
       "lignes": [
        [
         "Vient de",
         "Vache, nourrie aux herbes"
        ],
        [
         "Sert à",
         "Fromage d'alpage"
        ],
        [
         "Se mange",
         "oui (valeur 18)"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      },
      {
       "objet": "fromage_alpage",
       "nom": "Fromage d'alpage",
       "icone": "🧀",
       "lignes": [
        [
         "Vient de",
         "Le tonnelet : tomme d'alpage, 2 nuits · Chaîne de production : 3 lait d'alpage"
        ],
        [
         "Sert à",
         "Raclette"
        ],
        [
         "Se mange",
         "oui (valeur 70)"
        ],
        [
         "Prix de vente",
         "49 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "viandes",
     "terme": "Viandes et plats à la viande",
     "description": "Depuis la version 1.1, les animaux ne sont plus abattus : la ferme ne produit plus de viande, et le ragoût, les poivrons farcis, le rôti de bœuf et le poulet rôti à l'ail ne se préparent plus. Les viandes et les plats à la viande qui restent dans une ancienne partie se mangent et se vendent toujours.",
     "liens": [
      "poule",
      "mouton",
      "vache"
     ],
     "decouverte": [
      "objet:viande_mouton",
      "objet:viande_boeuf",
      "objet:viande_volaille",
      "animal:mouton",
      "animal:vache"
     ],
     "fiche": [
      {
       "objet": "viande_mouton",
       "nom": "Viande de mouton",
       "icone": "🥩",
       "lignes": [
        [
         "Se mange",
         "oui (valeur 38)"
        ],
        [
         "Prix de vente",
         "10 pièces"
        ]
       ]
      },
      {
       "objet": "viande_boeuf",
       "nom": "Viande de bœuf",
       "icone": "🍖",
       "lignes": [
        [
         "Se mange",
         "oui (valeur 38)"
        ],
        [
         "Prix de vente",
         "10 pièces"
        ]
       ]
      },
      {
       "objet": "viande_volaille",
       "nom": "Viande de volaille",
       "icone": "🍗",
       "lignes": [
        [
         "Se mange",
         "oui (valeur 14)"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "miel",
     "terme": "Miel",
     "description": "Produit des ruches : une ruche pleine donne 3 pots de miel. Il se vend au port.",
     "liens": [
      "ruche",
      "abeilles"
     ],
     "decouverte": [
      "objet:miel"
     ],
     "fiche": [
      {
       "objet": "miel",
       "nom": "Miel",
       "icone": "🍯",
       "lignes": [
        [
         "Vient de",
         "La ruche : 3 pots toutes les 2 nuits"
        ],
        [
         "Sert à",
         "Crème de marrons, Tarte aux myrtilles, Pain d'épices, Pain d'épices (la boulangerie)"
        ],
        [
         "Se mange",
         "oui (valeur 15)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_faisselle",
     "terme": "Faisselle",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:faisselle"
     ],
     "fiche": [
      {
       "objet": "faisselle",
       "nom": "Faisselle",
       "icone": "🫙‍🟧",
       "lignes": [
        [
         "Vient de",
         "La fromagerie (le fromager) : 2 lait"
        ],
        [
         "Sert à",
         "Tomme de cave (la fromagerie)"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 40)"
        ],
        [
         "Prix de vente",
         "22 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_tomme_cave",
     "terme": "Tomme de cave",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:tomme_cave"
     ],
     "fiche": [
      {
       "objet": "tomme_cave",
       "nom": "Tomme de cave",
       "icone": "🧀‍🟧",
       "lignes": [
        [
         "Vient de",
         "La fromagerie (le fromager) : 2 faisselle"
        ],
        [
         "Effet",
         "+1 geste par outil jusqu'à 22 h"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 90)"
        ],
        [
         "Prix de vente",
         "66 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_tomme_alpage",
     "terme": "Tomme d'alpage",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:tomme_alpage"
     ],
     "fiche": [
      {
       "objet": "tomme_alpage",
       "nom": "Tomme d'alpage",
       "icone": "🧀‍⚪",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production, avant le tonnelet : 3 lait d'alpage"
        ],
        [
         "Prix de vente",
         "36 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_mout_houblon",
     "terme": "Moût de houblon",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:mout_houblon"
     ],
     "fiche": [
      {
       "objet": "mout_houblon",
       "nom": "Moût de houblon",
       "icone": "🍺‍🟤",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production, avant le tonnelet : 2 houblon"
        ],
        [
         "Prix de vente",
         "13 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_potion_peau_rouge",
     "terme": "Potion rouge",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:potion_peau_rouge"
     ],
     "fiche": [
      {
       "objet": "potion_peau_rouge",
       "nom": "Potion rouge",
       "icone": "🧪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 30 champignon lumineux, 1 colorant rouge"
        ],
        [
         "Prix de vente",
         "140 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_potion_peau_orange",
     "terme": "Potion orange",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:potion_peau_orange"
     ],
     "fiche": [
      {
       "objet": "potion_peau_orange",
       "nom": "Potion orange",
       "icone": "🧪‍🟧",
       "lignes": [
        [
         "Vient de",
         "Atelier : 30 champignon lumineux, 1 colorant orange"
        ],
        [
         "Prix de vente",
         "140 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_potion_peau_jaune",
     "terme": "Potion jaune",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:potion_peau_jaune"
     ],
     "fiche": [
      {
       "objet": "potion_peau_jaune",
       "nom": "Potion jaune",
       "icone": "🧪‍🟨",
       "lignes": [
        [
         "Vient de",
         "Atelier : 30 champignon lumineux, 1 colorant jaune"
        ],
        [
         "Prix de vente",
         "140 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_potion_peau_vert",
     "terme": "Potion verte",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:potion_peau_vert"
     ],
     "fiche": [
      {
       "objet": "potion_peau_vert",
       "nom": "Potion verte",
       "icone": "🧪‍🟩",
       "lignes": [
        [
         "Vient de",
         "Atelier : 30 champignon lumineux, 1 colorant vert"
        ],
        [
         "Prix de vente",
         "140 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_potion_peau_bleu",
     "terme": "Potion bleue",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:potion_peau_bleu"
     ],
     "fiche": [
      {
       "objet": "potion_peau_bleu",
       "nom": "Potion bleue",
       "icone": "🧪‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 30 champignon lumineux, 1 colorant bleu"
        ],
        [
         "Prix de vente",
         "140 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_potion_peau_violet",
     "terme": "Potion violette",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:potion_peau_violet"
     ],
     "fiche": [
      {
       "objet": "potion_peau_violet",
       "nom": "Potion violette",
       "icone": "🧪‍🟪",
       "lignes": [
        [
         "Vient de",
         "Atelier : 30 champignon lumineux, 1 colorant violet"
        ],
        [
         "Prix de vente",
         "140 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "ressources",
   "icone": "📦",
   "nom": "Ressources, ingrédients & stockage",
   "entrees": [
    {
     "id": "electricite",
     "terme": "Électricité",
     "description": "Ressource produite par le panneau solaire (de 7 h à 19 h), stockée dans la batterie, et consommée par le moulin, les chaînes de production et le réfrigérateur.",
     "liens": [
      "panneau_solaire",
      "batterie"
     ],
     "decouverte": [
      "objet:panneau_solaire",
      "objet:batterie"
     ],
     "fiche": [
      {
       "objet": "panneau_solaire",
       "nom": "Panneau solaire",
       "icone": "☀‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de fer, 1 lingot de cuivre, 2 planche"
        ],
        [
         "Prix de vente",
         "117 pièces"
        ]
       ]
      },
      {
       "objet": "batterie",
       "nom": "Batterie",
       "icone": "🔋‍🔩",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de cuivre, 1 lingot de fer"
        ],
        [
         "Prix de vente",
         "104 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "eau",
     "terme": "Eau",
     "description": "L'eau vient du puits : on la puise avec l'arrosoir (une charge par parcelle arrosée), l'asperseur arrose sans rien puiser, et les recettes à l'eau demandent seulement un puits posé. Il n'y a ni pompe ni réservoir, et l'eau ne se compte pas en litres.",
     "liens": [
      "puit",
      "arrosoir",
      "asperseurs"
     ],
     "decouverte": [
      "objet:puits_pierre",
      "outil:arrosoir",
      "depart"
     ],
     "fiche": [
      {
       "objet": "puits_pierre",
       "nom": "Puits de pierre",
       "icone": "🪣‍🧱",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 2 planche"
        ],
        [
         "Prix de vente",
         "52 pièces"
        ]
       ]
      },
      {
       "objet": "arrosoir",
       "nom": "Arrosoir",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois · Atelier (en cuivre, sur l'outil d'avant) : 2 lingot de cuivre, 1 planche · Atelier (en fer, sur l'outil d'avant) : 2 lingot de fer, 1 lingot de cuivre · Atelier (en or, sur l'outil d'avant) : 2 lingot d'or, 1 lingot de fer · Atelier (en platine, sur l'outil d'avant) : 2 lingot de platine, 1 lingot d'or"
        ]
       ]
      }
     ]
    },
    {
     "id": "pieces",
     "terme": "Pièces",
     "description": "La monnaie du jeu. On en gagne en vendant au port, et quand un villageois ou un artisan achète au coffre commun ce que tu y as déposé. On en dépense aux comptoirs des commerces, en dons à la bourse du village (qui paie la place et les projets), pour le réfrigérateur et les améliorations. On part avec 450 pièces.",
     "liens": [
      "port",
      "coffre_commun"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "farine",
     "terme": "Farine",
     "description": "Ingrédient obtenu en moulant le blé au moulin, utilisé dans des recettes comme le pain, les tartes, la quiche, la quenelle de poisson ou le pain d'épices.",
     "liens": [
      "ble",
      "moulin",
      "pain"
     ],
     "decouverte": [
      "objet:farine"
     ],
     "fiche": [
      {
       "objet": "farine",
       "nom": "Farine",
       "icone": "🥣",
       "lignes": [
        [
         "Vient de",
         "Moulin : 1 blé"
        ],
        [
         "Sert à",
         "Pain, Tarte aux pommes, Quiche aux épinards, Tarte aux fraises, Tarte aux myrtilles, Pain d'épices, Quenelle de poisson, Pain (la boulangerie), Tarte aux pommes (la boulangerie), Tarte aux myrtilles (la boulangerie), Tarte aux fraises (la boulangerie), Pain d'épices (la boulangerie), Sacs de farine (la scierie)"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "huile",
     "terme": "Huile",
     "description": "Ingrédient obtenu en pressant les graines de tournesol sur une chaîne de production (un entonnoir, la presse, un convoyeur), utilisé dans des recettes comme l'omelette ou la ratatouille.",
     "liens": [
      "tournesol",
      "presse",
      "omelette",
      "ratatouille"
     ],
     "decouverte": [
      "objet:huile"
     ],
     "fiche": [
      {
       "objet": "huile",
       "nom": "Huile de tournesol",
       "icone": "🛢‍🟨",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 3 graines de tournesol · L'épicerie (le épicier) : 3 graines de tournesol"
        ],
        [
         "Sert à",
         "Omelette, Ratatouille, Salade de tomates, Pain à l'ail, Réverbère, Machine à bulles"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "graines",
     "terme": "Graines",
     "description": "Obtenues normalement en récoltant les cultures, elles permettent de replanter. Peuvent aussi être achetées au comptoir du port, en dépannage, mais à un prix plus élevé que la production ; elles vont droit à la ferme. Les arbres abattus laissent aussi leurs graines : la pomme de pin et le gland.",
     "liens": [
      "graines_d_arbre",
      "port"
     ],
     "decouverte": [
      "objet:graine_carotte",
      "depart"
     ],
     "fiche": [
      {
       "objet": "graine_carotte",
       "nom": "Graines de carotte",
       "icone": "🌱‍🥕",
       "lignes": [
        [
         "Vient de",
         "La récolte de carotte : 1 à 2 à chaque fois · Sur l'île : carotte sauvage, à la main, parfois (30 %) (la prairie)"
        ],
        [
         "Prix de vente",
         "1 pièce"
        ]
       ]
      }
     ]
    },
    {
     "id": "conserve",
     "terme": "Boîte de conserve",
     "description": "Aliment non périssable. Une partie sur l'île n'en donne plus au départ : tout ce qui se mange se trouve dans la nature, les cultures sauvages et les fruitiers. Ne peut pas être racheté. À ne pas confondre avec le bocal de légumes.",
     "liens": [
      "apport_journalier",
      "potager",
      "bocal_de_legumes"
     ],
     "decouverte": [
      "objet:conserve"
     ],
     "fiche": [
      {
       "objet": "conserve",
       "nom": "Boîte de conserve",
       "icone": "🥫",
       "lignes": [
        [
         "Se mange",
         "oui (valeur 25)"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "inventaire",
     "terme": "Inventaire",
     "description": "Stock illimité de tous les objets possédés par la ferme, rangés par lots selon leur récolte.",
     "liens": [
      "peremption"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "apport_journalier",
     "terme": "Faim de la famille",
     "description": "Chaque membre de la famille, sauf le personnage principal, a une jauge de faim de 0 à 100 (dans la fenêtre Famille). Elle baisse quand il marche sur la carte (1 point tous les 100 pixels) et quand il aide aux bêtes (5 points par tâche). À 20, il va manger jusqu'à 100 dans la boîte à nourriture (ou au réfrigérateur) ; s'il n'y trouve rien, il a faim et perd du bonheur la nuit. Les animaux de compagnie n'y comptent pas.",
     "liens": [
      "famille",
      "adulte",
      "enfant",
      "animal_de_compagnie",
      "repas",
      "energie_personnage"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "peremption",
     "terme": "Péremption",
     "description": "Les aliments et les plats ne se gâtent pas : ce que tu récoltes, cuisines ou ranges se garde, que tu reviennes le lendemain ou dans un mois. Les aliments frais (les récoltes, le lait, les œufs, la viande, le poisson et la plupart des plats) ont leur onglet dans le sac et vont au réfrigérateur ou au compost ; un plat à effet qui sort frais du réfrigérateur dure plus longtemps.",
     "liens": [
      "refrigerateur"
     ],
     "decouverte": [
      "jour:2"
     ]
    },
    {
     "id": "o_sucre",
     "terme": "Sucre",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:sucre"
     ],
     "fiche": [
      {
       "objet": "sucre",
       "nom": "Sucre",
       "icone": "🍬",
       "lignes": [
        [
         "Vient de",
         "L'étal de l'épicerie, toujours"
        ],
        [
         "Sert à",
         "Crème de marrons, Tarte aux myrtilles, Tarte aux myrtilles (la boulangerie), Crème de marrons (l'épicerie)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_epices",
     "terme": "Épices",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:epices"
     ],
     "fiche": [
      {
       "objet": "epices",
       "nom": "Épices",
       "icone": "🌶",
       "lignes": [
        [
         "Vient de",
         "L'étal de l'épicerie, toujours"
        ],
        [
         "Sert à",
         "Pain d'épices, Pain d'épices (la boulangerie)"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "recettes",
   "icone": "🍲",
   "nom": "Recettes & plats",
   "entrees": [
    {
     "id": "pain",
     "terme": "Pain",
     "description": "Plat cuit au four à partir de farine et d'eau.",
     "liens": [
      "four",
      "farine"
     ],
     "decouverte": [
      "objet:pain",
      "recette:pain"
     ],
     "fiche": [
      {
       "objet": "pain",
       "nom": "Pain",
       "icone": "🍞",
       "lignes": [
        [
         "Vient de",
         "Four : 2 farine, l'eau du puits · La boulangerie (le boulanger) : 5 farine (→ 2)"
        ],
        [
         "Sert à",
         "Pain à l'ail"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 34)"
        ],
        [
         "Prix de vente",
         "11 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "omelette",
     "terme": "Omelette",
     "description": "Plat préparé à la cuisine à partir d'œufs et d'huile.",
     "liens": [
      "cuisine",
      "oeuf",
      "huile"
     ],
     "decouverte": [
      "objet:omelette",
      "recette:omelette"
     ],
     "fiche": [
      {
       "objet": "omelette",
       "nom": "Omelette",
       "icone": "🍳‍🥚",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 3 œuf, 1 huile de tournesol"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 68)"
        ],
        [
         "Prix de vente",
         "21 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "ratatouille",
     "terme": "Ratatouille",
     "description": "Plat préparé à la cuisine à partir de tomate, courgette, aubergine et huile.",
     "liens": [
      "cuisine",
      "tomate",
      "courgette",
      "aubergine",
      "huile"
     ],
     "decouverte": [
      "objet:ratatouille",
      "recette:ratatouille"
     ],
     "fiche": [
      {
       "objet": "ratatouille",
       "nom": "Ratatouille",
       "icone": "🍲",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 tomate, 1 courgette, 1 aubergine, 1 huile de tournesol"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 53)"
        ],
        [
         "Prix de vente",
         "18 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "gratin_de_patates",
     "terme": "Gratin de patates",
     "description": "Plat cuit au four à partir de patates et d'œuf, dont la valeur nutritionnelle est élevée : il rassasie à lui seul un membre affamé.",
     "liens": [
      "four",
      "patate",
      "oeuf",
      "apport_journalier"
     ],
     "decouverte": [
      "objet:gratin_patates",
      "recette:gratin_patates"
     ],
     "fiche": [
      {
       "objet": "gratin_patates",
       "nom": "Gratin de patates",
       "icone": "🥘",
       "lignes": [
        [
         "Vient de",
         "Four : 3 patate, 1 œuf"
        ],
        [
         "Effet",
         "+2 gestes par outil jusqu'à 22 h"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 150)"
        ],
        [
         "Prix de vente",
         "21 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "compote",
     "terme": "Compote",
     "description": "Plat préparé à la cuisine à partir de pommes ou de poires.",
     "liens": [
      "cuisine",
      "pommier",
      "poirier"
     ],
     "decouverte": [
      "objet:compote",
      "recette:compote"
     ],
     "fiche": [
      {
       "objet": "compote",
       "nom": "Compote",
       "icone": "🍮",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 3 pomme ou poire"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 39)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "tarte_aux_pommes",
     "terme": "Tarte aux pommes",
     "description": "Plat cuit au four à partir de farine, pommes et œuf.",
     "liens": [
      "four",
      "farine",
      "pommier",
      "oeuf"
     ],
     "decouverte": [
      "objet:tarte_pommes",
      "recette:tarte_pommes"
     ],
     "fiche": [
      {
       "objet": "tarte_pommes",
       "nom": "Tarte aux pommes",
       "icone": "🥧",
       "lignes": [
        [
         "Vient de",
         "Four : 2 farine, 3 pomme, 1 œuf · La boulangerie (le boulanger) : 2 farine, 3 pomme, 1 œuf"
        ],
        [
         "Effet",
         "+1 graine à chaque récolte au potager pendant 6 h (frais du frigo : +1 graine à chaque récolte au potager pendant 9 h)"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 90)"
        ],
        [
         "Prix de vente",
         "29 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "soupe_de_legumes",
     "terme": "Soupe de légumes",
     "description": "Plat préparé à la cuisine à partir de carotte, oignon, patate et eau.",
     "liens": [
      "cuisine",
      "carotte",
      "oignon",
      "patate"
     ],
     "decouverte": [
      "objet:soupe_legumes",
      "recette:soupe_legumes"
     ],
     "fiche": [
      {
       "objet": "soupe_legumes",
       "nom": "Soupe de légumes",
       "icone": "🍲‍🥕",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 carotte, 1 oignon, 1 patate, l'eau du puits"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 43)"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "salade_de_tomates",
     "terme": "Salade de tomates",
     "description": "Plat préparé à la cuisine à partir de tomates et d'huile.",
     "liens": [
      "cuisine",
      "tomate",
      "huile"
     ],
     "decouverte": [
      "objet:salade_tomates",
      "recette:salade_tomates"
     ],
     "fiche": [
      {
       "objet": "salade_tomates",
       "nom": "Salade de tomates",
       "icone": "🥗",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 2 tomate, 1 huile de tournesol"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 38)"
        ],
        [
         "Prix de vente",
         "10 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "quiche_aux_epinards",
     "terme": "Quiche aux épinards",
     "description": "Plat cuit au four à partir de farine, œufs, lait et épinard.",
     "liens": [
      "four",
      "farine",
      "oeuf",
      "lait",
      "epinard"
     ],
     "decouverte": [
      "objet:quiche_epinards",
      "recette:quiche_epinards"
     ],
     "fiche": [
      {
       "objet": "quiche_epinards",
       "nom": "Quiche aux épinards",
       "icone": "🥧‍🥬",
       "lignes": [
        [
         "Vient de",
         "Four : 2 farine, 2 œuf, 1 lait, 1 épinard"
        ],
        [
         "Effet",
         "+1 geste par outil jusqu'à 22 h"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 95)"
        ],
        [
         "Prix de vente",
         "31 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "fromage_frais",
     "terme": "Fromage frais",
     "description": "Plat préparé à la cuisine à partir de lait, se conservant mieux que le lait cru.",
     "liens": [
      "cuisine",
      "lait",
      "fromage_d_alpage"
     ],
     "decouverte": [
      "objet:fromage_frais",
      "recette:fromage_frais"
     ],
     "fiche": [
      {
       "objet": "fromage_frais",
       "nom": "Fromage frais",
       "icone": "🧀‍🥛",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 3 lait"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 62)"
        ],
        [
         "Prix de vente",
         "31 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "riz_au_lait",
     "terme": "Riz au lait",
     "description": "Plat préparé à la cuisine à partir de riz et de lait.",
     "liens": [
      "cuisine",
      "riz",
      "lait"
     ],
     "decouverte": [
      "objet:riz_au_lait",
      "recette:riz_au_lait"
     ],
     "fiche": [
      {
       "objet": "riz_au_lait",
       "nom": "Riz au lait",
       "icone": "🍚‍🥛",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 2 riz, 1 lait"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 47)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "pain_a_lail",
     "terme": "Pain à l'ail",
     "description": "Plat cuit au four à partir de pain, d'ail et d'huile.",
     "liens": [
      "four",
      "pain",
      "ail",
      "huile"
     ],
     "decouverte": [
      "objet:pain_ail",
      "recette:pain_ail"
     ],
     "fiche": [
      {
       "objet": "pain_ail",
       "nom": "Pain à l'ail",
       "icone": "🥖",
       "lignes": [
        [
         "Vient de",
         "Four : 1 pain, 1 ail, 1 huile de tournesol"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 69)"
        ],
        [
         "Prix de vente",
         "25 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "tarte_aux_fraises",
     "terme": "Tarte aux fraises",
     "description": "Plat cuit au four à partir de farine, fraises et œuf.",
     "liens": [
      "four",
      "farine",
      "fraise",
      "oeuf"
     ],
     "decouverte": [
      "objet:tarte_fraises",
      "recette:tarte_fraises"
     ],
     "fiche": [
      {
       "objet": "tarte_fraises",
       "nom": "Tarte aux fraises",
       "icone": "🍰",
       "lignes": [
        [
         "Vient de",
         "Four : 2 farine, 3 fraise, 1 œuf · La boulangerie (le boulanger) : 2 farine, 3 fraise, 1 œuf"
        ],
        [
         "Effet",
         "+1 graine à chaque récolte au potager pendant 6 h (frais du frigo : +1 graine à chaque récolte au potager pendant 9 h)"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 70)"
        ],
        [
         "Prix de vente",
         "29 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "confiture_de_fraises",
     "terme": "Confiture de fraises",
     "description": "Plat préparé à la cuisine à partir de fraises, ne périmant pas.",
     "liens": [
      "cuisine",
      "fraise",
      "bocal_de_legumes"
     ],
     "decouverte": [
      "objet:confiture_fraises",
      "recette:confiture_fraises"
     ],
     "fiche": [
      {
       "objet": "confiture_fraises",
       "nom": "Confiture de fraises",
       "icone": "🫙‍🍓",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 4 fraise"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 26)"
        ],
        [
         "Prix de vente",
         "21 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "bocal_de_legumes",
     "terme": "Bocal de légumes",
     "description": "Plat préparé à la cuisine à partir de 4 légumes d'une même sorte et d'eau (un puits posé) ; ne périme pas.",
     "liens": [
      "cuisine",
      "conserve"
     ],
     "decouverte": [
      "objet:bocal_legumes",
      "recette:bocal_legumes"
     ],
     "fiche": [
      {
       "objet": "bocal_legumes",
       "nom": "Bocal de légumes",
       "icone": "🫙",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 4 carotte ou patate ou tomate ou courgette ou aubergine ou oignon ou poivron ou épinard ou ail des ours ou salicorne, l'eau du puits · L'épicerie (le épicier) : "
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 40)"
        ],
        [
         "Prix de vente",
         "27 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "chocolat_chaud",
     "terme": "Chocolat chaud",
     "description": "Recette de luxe préparée à la cuisine à partir de cacao et de lait, vendue trois fois le prix de ses ingrédients.",
     "liens": [
      "cuisine",
      "cacao",
      "lait"
     ],
     "decouverte": [
      "objet:chocolat_chaud",
      "recette:chocolat_chaud"
     ],
     "fiche": [
      {
       "objet": "chocolat_chaud",
       "nom": "Chocolat chaud",
       "icone": "☕‍🍫",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 cacao, 1 lait"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 21)"
        ],
        [
         "Prix de vente",
         "72 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "cafe_boisson",
     "terme": "Café chaud",
     "description": "Boisson de luxe préparée à la cuisine à partir de café et d'eau, vendue trois fois le prix de ses ingrédients.",
     "liens": [
      "cuisine",
      "cafe"
     ],
     "decouverte": [
      "objet:cafe_boisson",
      "recette:cafe_boisson"
     ],
     "fiche": [
      {
       "objet": "cafe_boisson",
       "nom": "Café chaud",
       "icone": "☕‍🔥",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 café, l'eau du puits"
        ],
        [
         "Effet",
         "+25 % de vitesse à pied pendant 6 h (frais du frigo : +25 % de vitesse à pied pendant 9 h)"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 25)"
        ],
        [
         "Prix de vente",
         "39 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "creme_a_la_vanille",
     "terme": "Crème à la vanille",
     "description": "Recette de luxe préparée à la cuisine à partir de vanille, lait et œufs, vendue trois fois le prix de ses ingrédients.",
     "liens": [
      "cuisine",
      "vanille",
      "lait",
      "oeuf"
     ],
     "decouverte": [
      "objet:creme_vanille",
      "recette:creme_vanille"
     ],
     "fiche": [
      {
       "objet": "creme_vanille",
       "nom": "Crème à la vanille",
       "icone": "🍨",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 vanille, 2 lait, 2 œuf"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 75)"
        ],
        [
         "Prix de vente",
         "162 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "biere_artisanale",
     "terme": "Bière artisanale",
     "description": "Recette de luxe préparée à la cuisine à partir de houblon et d'eau, vendue trois fois le prix de ses ingrédients et ne périmant pas.",
     "liens": [
      "cuisine",
      "houblon"
     ],
     "decouverte": [
      "objet:biere_artisanale",
      "recette:biere_artisanale"
     ],
     "fiche": [
      {
       "objet": "biere_artisanale",
       "nom": "Bière artisanale",
       "icone": "🍺",
       "lignes": [
        [
         "Vient de",
         "Le tonnelet : moût de houblon, 2 nuits · Chaîne de production : 2 houblon, l'eau du puits"
        ],
        [
         "Effet",
         "−20 % de vitesse à pied pendant 4 h, +2 d'amitié à chaque première conversation du jour jusqu'au coucher (frais du frigo : −20 % de vitesse à pied pendant 6 h, +2 d'amitié à chaque première conversation du jour jusqu'au coucher)"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 45)"
        ],
        [
         "Prix de vente",
         "39 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "omelette_aux_champignons",
     "terme": "Omelette aux champignons",
     "description": "Plat préparé à la cuisine à partir d'œufs et de champignons, ramassés à la main dans la forêt de l'île.",
     "liens": [
      "cuisine",
      "oeuf",
      "recolte_du_monde"
     ],
     "decouverte": [
      "objet:omelette_champignons",
      "recette:omelette_champignons"
     ],
     "fiche": [
      {
       "objet": "omelette_champignons",
       "nom": "Omelette aux champignons",
       "icone": "🍳‍🍄",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 2 œuf, 2 champignon"
        ],
        [
         "Effet",
         "+1 à chaque cueillette (mûres, champignon, châtaigne) pendant 8 h (frais du frigo : +1 à chaque cueillette (mûres, champignon, châtaigne) pendant 12 h)"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 49)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "poisson_grille",
     "terme": "Poisson grillé à l'ail",
     "description": "Plat préparé à la cuisine à partir d'un poisson (des lacs ou de la mer) et d'ail.",
     "liens": [
      "cuisine",
      "peche",
      "ail"
     ],
     "decouverte": [
      "objet:poisson_grille",
      "recette:poisson_grille"
     ],
     "fiche": [
      {
       "objet": "poisson_grille",
       "nom": "Poisson grillé à l'ail",
       "icone": "🐟‍🔥",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 poisson ou truite ou sardine ou anchois ou goujon, 1 ail ou ail des ours"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 40)"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "raclette",
     "terme": "Raclette",
     "description": "Plat préparé à la cuisine à partir de fromage d'alpage et de patates ; l'un des plats les plus nourrissants.",
     "liens": [
      "cuisine",
      "patate",
      "fromage_d_alpage"
     ],
     "decouverte": [
      "objet:raclette",
      "recette:raclette"
     ],
     "fiche": [
      {
       "objet": "raclette",
       "nom": "Raclette",
       "icone": "🫕",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 fromage d'alpage, 3 patate"
        ],
        [
         "Effet",
         "+3 gestes par outil jusqu'à 22 h"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 165)"
        ],
        [
         "Prix de vente",
         "79 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "creme_de_marrons",
     "terme": "Crème de marrons",
     "description": "Plat préparé à la cuisine à partir de châtaignes et de miel ou de sucre (le sucre est toujours à l'étal de l'épicerie). Les châtaignes se cueillent sur les châtaigniers de la forêt de l'île. L'épicier en fait aussi.",
     "liens": [
      "cuisine",
      "miel"
     ],
     "decouverte": [
      "objet:creme_marrons",
      "recette:creme_marrons"
     ],
     "fiche": [
      {
       "objet": "creme_marrons",
       "nom": "Crème de marrons",
       "icone": "🫙‍🌰",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 4 châtaigne, 1 sucre ou miel · L'épicerie (le épicier) : 4 châtaigne, 1 sucre"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 81)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "tarte_aux_myrtilles",
     "terme": "Tarte aux myrtilles",
     "description": "Plat cuit au four à partir de farine, de myrtilles et de miel ou de sucre (le sucre est toujours à l'étal de l'épicerie). Les myrtilles ne poussent pas sur l'île : la tarte ne se fait qu'avec celles qu'on a déjà.",
     "liens": [
      "four",
      "farine",
      "miel"
     ],
     "decouverte": [
      "objet:tarte_myrtilles",
      "recette:tarte_myrtilles"
     ],
     "fiche": [
      {
       "objet": "tarte_myrtilles",
       "nom": "Tarte aux myrtilles",
       "icone": "🥧‍🫐",
       "lignes": [
        [
         "Vient de",
         "Four : 2 farine, 4 myrtille, 1 sucre ou miel · La boulangerie (le boulanger) : 2 farine, 4 myrtille, 1 sucre"
        ],
        [
         "Effet",
         "+1 graine à chaque récolte au potager pendant 6 h (frais du frigo : +1 graine à chaque récolte au potager pendant 9 h)"
        ],
        [
         "Bonheur",
         "+7 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 73)"
        ],
        [
         "Prix de vente",
         "23 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "pain_d_epices",
     "terme": "Pain d'épices",
     "description": "Plat cuit au four à partir de farine, de miel et d'herbes de montagne (ou d'épices, qu'une ancienne partie aurait encore).",
     "liens": [
      "four",
      "farine",
      "miel",
      "fromage_d_alpage"
     ],
     "decouverte": [
      "objet:pain_epices",
      "recette:pain_epices"
     ],
     "fiche": [
      {
       "objet": "pain_epices",
       "nom": "Pain d'épices",
       "icone": "🍞‍🍯",
       "lignes": [
        [
         "Vient de",
         "Four : 2 farine, 1 miel, 1 épices ou herbes de montagne · La boulangerie (le boulanger) : 2 farine, 1 miel, 1 épices"
        ],
        [
         "Effet",
         "+1 à chaque cueillette (mûres, champignon, châtaigne) pendant 8 h (frais du frigo : +1 à chaque cueillette (mûres, champignon, châtaigne) pendant 12 h)"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 53)"
        ],
        [
         "Prix de vente",
         "17 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "mayonnaise",
     "terme": "Mayonnaise",
     "description": "Préparation de la cuisine à partir d'œufs de la ferme, qui compte comme un plat.",
     "liens": [
      "cuisine",
      "oeuf"
     ],
     "decouverte": [
      "objet:mayonnaise",
      "recette:mayonnaise"
     ],
     "fiche": [
      {
       "objet": "mayonnaise",
       "nom": "Mayonnaise",
       "icone": "🫙‍🥚",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 3 œuf"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 51)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "quenelle_de_poisson",
     "terme": "Quenelle de poisson",
     "description": "Plat préparé à la cuisine à partir de farine et d'un poisson pêché à la canne.",
     "liens": [
      "cuisine",
      "farine",
      "peche"
     ],
     "decouverte": [
      "objet:quenelle_poisson",
      "recette:quenelle_poisson"
     ],
     "fiche": [
      {
       "objet": "quenelle_poisson",
       "nom": "Quenelle de poisson",
       "icone": "🐟‍🥟",
       "lignes": [
        [
         "Vient de",
         "Cuisinière : 1 farine, 1 truite ou brochet ou omble chevalier ou dorade ou sardine ou anchois ou goujon ou bar ou saumon ou poisson"
        ],
        [
         "Bonheur",
         "+3 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 49)"
        ],
        [
         "Prix de vente",
         "21 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "g_effets_plats",
     "terme": "Les effets des plats",
     "description": "Certains plats, mangés par ton personnage (« Manger » dans la fiche de l'objet), lui donnent un effet pour un temps : des gestes en plus, de la vitesse, une graine ou une cueillette de plus. Un seul effet à la fois : le plat suivant remplace le précédent, et la nuit l'arrête. Pris frais au réfrigérateur alimenté, un effet en heures dure 1,5 fois plus longtemps. Les villageois n'en profitent pas.",
     "liens": [
      "en_cas",
      "refrigerateur"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Plat",
       "Où",
       "Effet"
      ],
      "lignes": [
       [
        "🧀‍🟧 Tomme de cave",
        "La fromagerie (le fromager) : 2 faisselle",
        "+1 geste par outil jusqu'à 22 h"
       ],
       [
        "🥘 Gratin de patates",
        "Four",
        "+2 gestes par outil jusqu'à 22 h"
       ],
       [
        "🥧 Tarte aux pommes",
        "Four",
        "+1 graine à chaque récolte au potager pendant 6 h"
       ],
       [
        "🥧‍🥬 Quiche aux épinards",
        "Four",
        "+1 geste par outil jusqu'à 22 h"
       ],
       [
        "🍰 Tarte aux fraises",
        "Four",
        "+1 graine à chaque récolte au potager pendant 6 h"
       ],
       [
        "☕‍🔥 Café chaud",
        "Cuisinière",
        "+25 % de vitesse à pied pendant 6 h"
       ],
       [
        "🍺 Bière artisanale",
        "Chaîne de production",
        "−20 % de vitesse à pied pendant 4 h, +2 d'amitié à chaque première conversation du jour jusqu'au coucher"
       ],
       [
        "🍳‍🍄 Omelette aux champignons",
        "Cuisinière",
        "+1 à chaque cueillette (mûres, champignon, châtaigne) pendant 8 h"
       ],
       [
        "🫕 Raclette",
        "Cuisinière",
        "+3 gestes par outil jusqu'à 22 h"
       ],
       [
        "🥧‍🫐 Tarte aux myrtilles",
        "Four",
        "+1 graine à chaque récolte au potager pendant 6 h"
       ],
       [
        "🍞‍🍯 Pain d'épices",
        "Four",
        "+1 à chaque cueillette (mûres, champignon, châtaigne) pendant 8 h"
       ]
      ]
     }
    },
    {
     "id": "o_jus_fruits",
     "terme": "Jus de fruits",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:jus_fruits"
     ],
     "fiche": [
      {
       "objet": "jus_fruits",
       "nom": "Jus de fruits",
       "icone": "🧃‍🟥",
       "lignes": [
        [
         "Vient de",
         "Chaîne de production : 3 pomme ou poire ou fraise"
        ],
        [
         "Bonheur",
         "+5 au bonheur visé, mangé au repas du soir"
        ],
        [
         "Se mange",
         "oui (valeur 39)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "outils",
   "icone": "🛠️",
   "nom": "Outils & matériaux",
   "entrees": [
    {
     "id": "outils",
     "terme": "Outils",
     "description": "Les outils se fabriquent une fois chacun à l'Atelier (onglet Outils) : la houe, la hache, la pioche et la faux avec du bois, de la pierre et de la fibre, et la canne à pêche avec du bois, de la fibre et une pierre. On choisit celui qu'on tient dans la roue des outils de la carte, puis on touche l'herbe, un arbre, un rocher, une touffe d'herbe haute, un minerai ou l'eau. Un appui maintenu sur le personnage qui tient un outil donne un coup fort : il tremble puis frappe quand on relâche ; la hache ou la pioche comptent 2 coups, la faux tournoie et fauche toute l'herbe haute autour de lui, la houe laboure les tuiles autour de lui. Chaque geste prend un des gestes du jour de son outil et rapporte de l'XP.",
     "liens": [
      "houe",
      "hache",
      "pioche",
      "faux",
      "canne_a_peche",
      "atelier"
     ],
     "decouverte": [
      "outil:houe",
      "outil:hache",
      "outil:faux",
      "outil:pioche",
      "outil:canne",
      "depart"
     ],
     "fiche": [
      {
       "objet": "houe",
       "nom": "Houe",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 1 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      },
      {
       "objet": "hache",
       "nom": "Hache",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 2 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      },
      {
       "objet": "faux",
       "nom": "Faux",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois, 2 pierre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      },
      {
       "objet": "pioche",
       "nom": "Pioche",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 3 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      },
      {
       "objet": "canne",
       "nom": "Canne",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois, 4 fibre, 1 pierre · Atelier (en cuivre, sur l'outil d'avant) : 2 lingot de cuivre, 2 planche, 1 corde · Atelier (en fer, sur l'outil d'avant) : 2 lingot de fer, 1 lingot de cuivre, 2 corde · Atelier (en or, sur l'outil d'avant) : 2 lingot d'or, 1 lingot de fer, 2 corde"
        ]
       ]
      }
     ]
    },
    {
     "id": "houe",
     "terme": "Houe",
     "description": "Outil fabriqué une seule fois à l'Atelier, avec du bois, une pierre et de la fibre. Houe en main (roue des outils de la carte), un appui sur une tuile d'herbe de la carte la laboure (un geste de houe, 10 XP) et un appui sur une terre vide la rebouche, gratuitement. La terre déborde en bordure mi-herbe mi-terre sur les 8 tuiles autour : si l'une d'elles ne peut pas la porter (chemin, eau, pierre, arbre), la houe refuse et dit pourquoi, comme sur un chemin ou aux abords d'un bâtiment.",
     "liens": [
      "outils",
      "potager",
      "tuiles_de_terre",
      "energie_personnage"
     ],
     "decouverte": [
      "outil:houe"
     ],
     "fiche": [
      {
       "objet": "houe",
       "nom": "Houe",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 1 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      }
     ]
    },
    {
     "id": "hache",
     "terme": "Hache",
     "description": "Outil fabriqué à l'Atelier, puis amélioré (cuivre, fer, or, platine). Hache en main, un appui sur un arbre donne un coup : un geste de hache et 1 bois. L'arbre tombe au 3e coup (moins avec une meilleure hache) et ne repousse pas : il laisse sa graine une fois sur deux (une pomme de pin pour un conifère, un gland pour un feuillu, sa graine pour un autre arbre), qu'on replante où l'on veut. Elle coupe aussi les buissons, avec leurs baies.",
     "liens": [
      "graines_d_arbre",
      "bois_et_pierre",
      "buissons",
      "recolte_du_monde"
     ],
     "decouverte": [
      "outil:hache"
     ],
     "fiche": [
      {
       "objet": "hache",
       "nom": "Hache",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 2 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      }
     ]
    },
    {
     "id": "faux",
     "terme": "Faux",
     "description": "Outil fabriqué une fois à l'Atelier. Faux en main, un appui sur une touffe d'herbe haute de la carte la fauche : un geste de faux et 1 fibre qui tombe au sol. La touffe repousse 2 à 4 jours plus tard. C'est la seule façon d'avoir de la fibre, et donc de la paille (la botteleuse).",
     "liens": [
      "outils",
      "fibre",
      "botteleuse",
      "paille"
     ],
     "decouverte": [
      "outil:faux"
     ],
     "fiche": [
      {
       "objet": "faux",
       "nom": "Faux",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois, 2 pierre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      }
     ]
    },
    {
     "id": "pioche",
     "terme": "Pioche",
     "description": "Outil fabriqué à l'Atelier, puis amélioré (cuivre, fer, or, platine). Pioche en main, un appui sur un rocher donne un coup : un geste de pioche et 1 pierre. Le rocher se casse au 3e coup (moins avec une meilleure pioche) et revient 1 à 3 jours plus tard, si rien n'est bâti dessus. Elle brise aussi les gisements (leur minerai ; l'or demande une pioche de fer, le platine une pioche d'or) et les cristaux de la lande. Un caillou se ramasse aussi à la main, sans pioche : 1 pierre.",
     "liens": [
      "outils",
      "bois_et_pierre",
      "gisements",
      "minerai",
      "recolte_du_monde"
     ],
     "decouverte": [
      "outil:pioche"
     ],
     "fiche": [
      {
       "objet": "pioche",
       "nom": "Pioche",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois, 3 pierre, 1 fibre · Atelier (en cuivre, sur l'outil d'avant) : 3 lingot de cuivre, 2 planche · Atelier (en fer, sur l'outil d'avant) : 3 lingot de fer, 1 lingot de cuivre, 1 lame d'outil · Atelier (en or, sur l'outil d'avant) : 3 lingot d'or, 1 lingot de fer, 2 lame d'outil · Atelier (en platine, sur l'outil d'avant) : 3 lingot de platine, 2 améthyste, 2 lame d'outil"
        ]
       ]
      }
     ]
    },
    {
     "id": "canne_a_peche",
     "terme": "Canne à pêche",
     "description": "Outil fabriqué à l'Atelier (du bois, des fibres pour la ligne, une pierre), puis amélioré : en cuivre, en fer, en or (des lingots et des cordes, sur la canne d'avant). Canne en main, un appui sur un lac ou sur la mer lance la ligne (un geste de canne). Il arrive que rien ne morde.",
     "liens": [
      "outils",
      "peche"
     ],
     "decouverte": [
      "outil:canne"
     ],
     "fiche": [
      {
       "objet": "canne",
       "nom": "Canne",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois, 4 fibre, 1 pierre · Atelier (en cuivre, sur l'outil d'avant) : 2 lingot de cuivre, 2 planche, 1 corde · Atelier (en fer, sur l'outil d'avant) : 2 lingot de fer, 1 lingot de cuivre, 2 corde · Atelier (en or, sur l'outil d'avant) : 2 lingot d'or, 1 lingot de fer, 2 corde"
        ]
       ]
      }
     ]
    },
    {
     "id": "bois_et_pierre",
     "terme": "Bois et pierre",
     "description": "Ressources de la carte : le bois tombe des arbres coupés à la hache, la pierre des rochers cassés à la pioche ; sur la ferme, on ramasse aussi à la main des petites pierres et des morceaux de bois. Ils ne périment pas et se vendent au port, mais servent surtout à l'Atelier (planches, murs, outils…) et au chantier du port ; le bois sert aussi au Four pour fondre les lingots. Un villageois au bois ou à la pierre en rapporte chaque jour.",
     "liens": [
      "ramassage",
      "atelier"
     ],
     "decouverte": [
      "objet:bois",
      "objet:pierre"
     ],
     "fiche": [
      {
       "objet": "bois",
       "nom": "Bois",
       "icone": "🪵",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un feuillu, la hache, 2 à 3 (la forêt) · Sur l'île : un feuillu, la hache, à chaque coup (la forêt) · Sur l'île : un bouleau, la hache, 2 à 3 (la forêt) · Sur l'île : un bouleau, la hache, à chaque coup (la forêt) · Sur l'île : un sapin, la hache, 2 à 3 (la forêt) · Sur l'île : un sapin, la hache, à chaque coup (la forêt) · Sur l'île : un saule, la hache, 2 à 3 (la prairie, la forêt) · Sur l'île : un saule, la hache, à chaque coup (la prairie, la forêt) · Sur l'île : un pin tordu, la hache, 1 à 2 (la lande) · Sur l'île : un pin tordu, la hache, à chaque coup (la lande) · Sur l'île : un sapin nain, la hache, 1 à 2 (la lande, la forêt) · Sur l'île : un sapin nain, la hache, à chaque coup (la lande, la forêt) · Sur l'île : un arbre des prés, la hache, 2 à 3 (la prairie) · Sur l'île : un arbre des prés, la hache, à chaque coup (la prairie) · Sur l'île : un roncier, la hache, 1 (la forêt) · Sur l'île : une souche, la hache, 1 à 2 (la forêt) · Sur l'île : une souche, la hache, à chaque coup (la forêt) · Sur l'île : un tronc couché, la hache, 2 à 4 (la forêt) · Sur l'île : un tronc couché, la hache, à chaque coup (la forêt) · Sur l'île : un ajonc, la hache, 1 (la lande) · Sur l'île : un genêt, la hache, 1 (la lande) · Sur l'île : un rhododendron, la hache, 1 à 2 (la lande, la forêt) · Sur l'île : du bois flotté, à la main, 1 à 2 (la plage) · Sur l'île : un châtaignier, la hache, 2 à 3 (la forêt) · Sur l'île : un châtaignier, la hache, à chaque coup (la forêt) · Sur l'île : un arbre de clairière, la hache, 2 à 3 (la prairie, la forêt) · Sur l'île : un arbre de clairière, la hache, à chaque coup (la prairie, la forêt) · Sur l'île : un pin de clairière, la hache, 2 à 3 (la prairie, la forêt) · Sur l'île : un pin de clairière, la hache, à chaque coup (la prairie, la forêt)"
        ],
        [
         "Sert à",
         "Lingot de fer, Lingot de cuivre, Lingot d'or, Lingot de platine, Planche, Mur en bois, Arrosoir, Plancher, Porte de grange, Carrelage en damier, Tomettes, Parquet à chevrons, Pas japonais en bois, Lanterne scintillante et 24 autres"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      },
      {
       "objet": "pierre",
       "nom": "Pierre",
       "icone": "🪨",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un rocher, la pioche, 2 (la prairie, la forêt, la lande, la plage) · Sur l'île : un rocher, la pioche, à chaque coup (la prairie, la forêt, la lande, la plage) · Sur l'île : un gros bloc, la pioche, 3 à 4 (la lande) · Sur l'île : un gros bloc, la pioche, à chaque coup (la lande) · Sur l'île : un rocher moussu, la pioche, 2 à 3 (la forêt) · Sur l'île : un rocher moussu, la pioche, à chaque coup (la forêt) · Sur l'île : des galets, à la main, 1 (la lande, la plage) · Sur l'île : des pierres, à la main, 1 (la prairie, la lande) · Sur l'île : des pierres moussues, à la main, 1 (la forêt) · Sur l'île : un gisement de fer, la pioche, à chaque coup (la prairie, la forêt, la lande) · Sur l'île : un gisement de cuivre, la pioche, à chaque coup (la forêt, la lande) · Sur l'île : un gisement d'or, la pioche, à chaque coup (la lande, la forêt) · Sur l'île : un gisement de platine, la pioche, à chaque coup (la lande)"
        ],
        [
         "Sert à",
         "Mur en pierre, Fenêtre, Œil-de-bœuf, Fenêtre cintrée, Fenêtre à volets, Vitrail, Pierre d'angle, Mur de briques rouges, Mur de briques orange, Mur de briques ocre, Mur de briques bleues, Mur en pierre de taille, Paroi vitrée, Porte blanche et 72 autres"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "minerai",
     "terme": "Minerai",
     "description": "Fer, cuivre, or et platine, que donnent les gisements brisés à la pioche : le fer et le cuivre un peu partout, l'or et le platine sur les hauts de la lande (il leur faut une pioche de fer, puis d'or). Le minerai va dans l'inventaire ; c'est un matériau, qui ne se mange pas et ne se vend pas. Au Four, des minerais et du bois font un lingot.",
     "liens": [
      "gisements",
      "pioche",
      "lingot",
      "four"
     ],
     "decouverte": [
      "objet:minerai_fer",
      "objet:minerai_cuivre",
      "objet:minerai_or",
      "objet:minerai_platine"
     ],
     "fiche": [
      {
       "objet": "minerai_fer",
       "nom": "Minerai de fer",
       "icone": "🪨‍🔩",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un gisement de fer, la pioche, 3 à 5 (la prairie, la forêt, la lande)"
        ],
        [
         "Sert à",
         "Lingot de fer, Lingot de fer (la forge)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "minerai_cuivre",
       "nom": "Minerai de cuivre",
       "icone": "🪨‍🟠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un gisement de cuivre, la pioche, 3 à 5 (la forêt, la lande)"
        ],
        [
         "Sert à",
         "Lingot de cuivre, Lingot de cuivre (la forge)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "minerai_or",
       "nom": "Minerai d'or",
       "icone": "🪨‍🟡",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un gisement d'or, la pioche, 2 à 4 (la lande, la forêt)"
        ],
        [
         "Sert à",
         "Lingot d'or, Lingot d'or (la forge)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "minerai_platine",
       "nom": "Minerai de platine",
       "icone": "🪨‍⚪",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un gisement de platine, la pioche, 2 à 3 (la lande)"
        ],
        [
         "Sert à",
         "Lingot de platine"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "lingot",
     "terme": "Lingot",
     "description": "Lingot de fer, de cuivre, d'or ou de platine, fondu au Four à partir de 4 minerais et de bois (le fer en premier : 20 secondes). Matériau invendable : il sert aux outils, à l'asperseur et aux blocs de l'Atelier.",
     "liens": [
      "minerai",
      "four",
      "bois_et_pierre"
     ],
     "decouverte": [
      "objet:lingot_fer",
      "objet:lingot_cuivre",
      "objet:lingot_or",
      "objet:lingot_platine"
     ],
     "fiche": [
      {
       "objet": "lingot_fer",
       "nom": "Lingot de fer",
       "icone": "🧈‍🔩",
       "lignes": [
        [
         "Vient de",
         "Four : 4 minerai de fer, 3 bois · La forge (le forgeron) : 4 minerai de fer, 3 bois"
        ],
        [
         "Sert à",
         "Arrosoir (en fer), Arrosoir (en or), Paroi vitrée, Porte vitrée, Porte en fer, Réverbère, Coffre commun, Panneau solaire, Batterie, Station d'arrosage, Réservoir, Presse, Centrifugeuse, Mixeur et 82 autres"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "lingot_cuivre",
       "nom": "Lingot de cuivre",
       "icone": "🧈‍🟠",
       "lignes": [
        [
         "Vient de",
         "Four : 4 minerai de cuivre, 3 bois · La forge (le forgeron) : 4 minerai de cuivre, 3 bois"
        ],
        [
         "Sert à",
         "Vitrail, Arrosoir (en cuivre), Arrosoir (en fer), Mosaïque, Lunette astronomique, Machine à bulles, Panneau solaire, Batterie, Station d'arrosage, Centrifugeuse, Chaudron, Houe (en cuivre), Houe (en fer), Hache (en cuivre) et 15 autres"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "lingot_or",
       "nom": "Lingot d'or",
       "icone": "🧈‍🟡",
       "lignes": [
        [
         "Vient de",
         "Four : 4 minerai d'or, 4 bois · La forge (le forgeron) : 4 minerai d'or, 4 bois"
        ],
        [
         "Sert à",
         "Pomme dorée, Arrosoir (en or), Arrosoir (en platine), Houe (en or), Hache (en or), Pioche (en or), Faux (en or), Canne (en or), Sac (niveau 5), Coffre (niveau 4)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "lingot_platine",
       "nom": "Lingot de platine",
       "icone": "🧈‍⚪",
       "lignes": [
        [
         "Vient de",
         "Four : 4 minerai de platine, 5 bois"
        ],
        [
         "Sert à",
         "Arrosoir (en platine), Asperseur, Houe (en platine), Hache (en platine), Pioche (en platine), Faux (en platine), Coffre (niveau 5)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_planche",
     "terme": "Planche",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:planche"
     ],
     "fiche": [
      {
       "objet": "planche",
       "nom": "Planche",
       "icone": "🪚‍🟧",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 bois · La scierie (le menuisier) : 4 bois (→ 2)"
        ],
        [
         "Sert à",
         "Fenêtre, Œil-de-bœuf, Fenêtre cintrée, Fenêtre à volets, Arrosoir (en cuivre), Porte, Porte en chêne, Porte vitrée, Porte de grange, Porte bleue, Porte en fer, Porte d'écurie, Porte blanche, Barrière et 225 autres"
        ],
        [
         "Prix de vente",
         "6 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_fleurettes",
     "terme": "Papier peint fleurettes",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_fleurettes"
     ],
     "fiche": [
      {
       "objet": "papier_peint_fleurettes",
       "nom": "Papier peint fleurettes",
       "icone": "🧻‍🟩",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_rayures",
     "terme": "Papier peint rayures",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_rayures"
     ],
     "fiche": [
      {
       "objet": "papier_peint_rayures",
       "nom": "Papier peint rayures",
       "icone": "🧻‍🟫",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_vichy",
     "terme": "Papier peint carreaux vichy",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_vichy"
     ],
     "fiche": [
      {
       "objet": "papier_peint_vichy",
       "nom": "Papier peint carreaux vichy",
       "icone": "🧻‍🔴",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_damas",
     "terme": "Papier peint damas",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_damas"
     ],
     "fiche": [
      {
       "objet": "papier_peint_damas",
       "nom": "Papier peint damas",
       "icone": "🧻‍🟥",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_feuillages",
     "terme": "Papier peint feuillages",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_feuillages"
     ],
     "fiche": [
      {
       "objet": "papier_peint_feuillages",
       "nom": "Papier peint feuillages",
       "icone": "🧻‍🟨",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_etoiles",
     "terme": "Papier peint étoiles",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_etoiles"
     ],
     "fiche": [
      {
       "objet": "papier_peint_etoiles",
       "nom": "Papier peint étoiles",
       "icone": "🧻‍🟧",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_lambris",
     "terme": "Papier peint lambris de pin",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_lambris"
     ],
     "fiche": [
      {
       "objet": "papier_peint_lambris",
       "nom": "Papier peint lambris de pin",
       "icone": "🧻‍🟦",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_ensemble_chalet",
     "terme": "Ensemble chalet de montagne",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:ensemble_chalet"
     ],
     "fiche": [
      {
       "objet": "ensemble_chalet",
       "nom": "Ensemble chalet de montagne",
       "icone": "🏔‍🟧",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_roses",
     "terme": "Papier peint roses anglaises",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_roses"
     ],
     "fiche": [
      {
       "objet": "papier_peint_roses",
       "nom": "Papier peint roses anglaises",
       "icone": "🧻‍⬛",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_ensemble_cottage",
     "terme": "Ensemble cottage anglais",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:ensemble_cottage"
     ],
     "fiche": [
      {
       "objet": "ensemble_cottage",
       "nom": "Ensemble cottage anglais",
       "icone": "🌹‍🟦",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_vagues",
     "terme": "Papier peint vagues",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_vagues"
     ],
     "fiche": [
      {
       "objet": "papier_peint_vagues",
       "nom": "Papier peint vagues",
       "icone": "🧻‍⬜",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_ensemble_mer",
     "terme": "Ensemble bord de mer",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:ensemble_mer"
     ],
     "fiche": [
      {
       "objet": "ensemble_mer",
       "nom": "Ensemble bord de mer",
       "icone": "🐚‍🟧",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_papier_peint_nuages",
     "terme": "Papier peint nuages et étoiles",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:papier_peint_nuages"
     ],
     "fiche": [
      {
       "objet": "papier_peint_nuages",
       "nom": "Papier peint nuages et étoiles",
       "icone": "🧻‍🟪",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_ensemble_fee",
     "terme": "Ensemble chambre d'enfant féerique",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:ensemble_fee"
     ],
     "fiche": [
      {
       "objet": "ensemble_fee",
       "nom": "Ensemble chambre d'enfant féerique",
       "icone": "🧚‍🟥",
       "lignes": [
        [
         "Vient de",
         "La boutique du jeu en ligne (💎)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_clous",
     "terme": "Clous",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:clous"
     ],
     "fiche": [
      {
       "objet": "clous",
       "nom": "Clous",
       "icone": "📌‍🟧",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 lingot de fer (→ 4) · La forge (le forgeron) : 1 lingot de fer (→ 4)"
        ],
        [
         "Sert à",
         "Comptoir, Enseigne du forgeron, Scie de long et établi, Cave d'affinage, Enseigne du menuisier, Enseigne du boulanger, Enseigne du fromager, Établi et rayons de l'épicerie, Enseigne de l'épicier, Enseigne de la mercerie"
        ],
        [
         "Prix de vente",
         "7 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_charniere",
     "terme": "Charnière",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:charniere"
     ],
     "fiche": [
      {
       "objet": "charniere",
       "nom": "Charnière",
       "icone": "🔗‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 lingot de fer (→ 2) · La forge (le forgeron) : 1 lingot de fer (→ 2)"
        ],
        [
         "Sert à",
         "Enseigne du forgeron, Enseigne du menuisier, Enseigne du boulanger, Enseigne du fromager, Enseigne de l'épicier, Enseigne de la mercerie"
        ],
        [
         "Prix de vente",
         "14 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_lame",
     "terme": "Lame d'outil",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:lame"
     ],
     "fiche": [
      {
       "objet": "lame",
       "nom": "Lame d'outil",
       "icone": "🔪‍🟥",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 lingot de fer, 1 bois · La forge (le forgeron) : 1 lingot de fer, 1 bois"
        ],
        [
         "Sert à",
         "Scie de long et établi, Houe (en fer), Houe (en or), Houe (en platine), Hache (en fer), Hache (en or), Hache (en platine), Pioche (en fer), Pioche (en or), Pioche (en platine), Faux (en fer), Faux (en or), Faux (en platine)"
        ],
        [
         "Prix de vente",
         "32 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_fil",
     "terme": "Fil de laine",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:fil"
     ],
     "fiche": [
      {
       "objet": "fil",
       "nom": "Fil de laine",
       "icone": "🪢‍🟥",
       "lignes": [
        [
         "Vient de",
         "La mercerie (le mercier) : 2 laine (→ 2)"
        ],
        [
         "Sert à",
         "Tissu de laine (la mercerie), Tapis brodé (la mercerie), Tapis brodé (la scierie)"
        ],
        [
         "Prix de vente",
         "16 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_tissu",
     "terme": "Tissu de laine",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:tissu"
     ],
     "fiche": [
      {
       "objet": "tissu",
       "nom": "Tissu de laine",
       "icone": "🧵",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 laine · La mercerie (le mercier) : 2 fil de laine"
        ],
        [
         "Sert à",
         "Gants de travail, Salopette solide, Sac (niveau 2), Sac (niveau 3), Sac (niveau 4), Sac (niveau 5), Gants de travail (la mercerie), Salopette solide (la mercerie), Tapis rouge (la mercerie), Tapis bleu (la mercerie), Tapis long (la mercerie), Tapis à franges (la mercerie), Tapis brodé (la mercerie), Lit enfant (la scierie) et 16 autres"
        ],
        [
         "Prix de vente",
         "43 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_engrais",
     "terme": "Engrais",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:engrais"
     ],
     "fiche": [
      {
       "objet": "engrais",
       "nom": "Engrais",
       "icone": "🟫‍✨",
       "lignes": [
        [
         "Vient de",
         "Le bac à compost : 1 engrais par aliment qu'on y jette"
        ],
        [
         "Sert à",
         "Ficus (la scierie), Monstera (la scierie), Sansevière (la scierie), Cactus cierge (la scierie), Fougère (la scierie), Palmier kentia (la scierie), Citronnier (la scierie), Orchidée (la scierie), Aloe vera (la scierie), Bonsaï (la scierie), Grande fougère en pot (la scierie), Petit palmier en pot (la scierie), Tonneau fleuri (la scierie), Tonneau fleuri mauve (la scierie) et 2 autres"
        ],
        [
         "Prix de vente",
         "5 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_pomme_doree",
     "terme": "Pomme dorée",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:pomme_doree"
     ],
     "fiche": [
      {
       "objet": "pomme_doree",
       "nom": "Pomme dorée",
       "icone": "🍎‍✨",
       "lignes": [
        [
         "Vient de",
         "Four : 1 pomme, 5 lingot d'or"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_colorant_rouge",
     "terme": "Colorant rouge",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:colorant_rouge"
     ],
     "fiche": [
      {
       "objet": "colorant_rouge",
       "nom": "Colorant rouge",
       "icone": "🔴",
       "lignes": [
        [
         "Vient de",
         "Mortier : 3 coquelicot"
        ],
        [
         "Sert à",
         "Mur de briques rouges, Potion rouge, Lanterne de papier, Tapis rouge (la mercerie), Tapis rouge (la scierie), Tableau : le bouquet (la scierie), Coffre à jouets (la scierie)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_colorant_orange",
     "terme": "Colorant orange",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:colorant_orange"
     ],
     "fiche": [
      {
       "objet": "colorant_orange",
       "nom": "Colorant orange",
       "icone": "🟠",
       "lignes": [
        [
         "Vient de",
         "Mortier : 3 pavot de californie"
        ],
        [
         "Sert à",
         "Mur de briques orange, Potion orange"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_colorant_jaune",
     "terme": "Colorant jaune",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:colorant_jaune"
     ],
     "fiche": [
      {
       "objet": "colorant_jaune",
       "nom": "Colorant jaune",
       "icone": "🟡",
       "lignes": [
        [
         "Vient de",
         "Mortier : 3 tournesol"
        ],
        [
         "Sert à",
         "Vitrail, Mur de briques ocre, Potion jaune"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_colorant_vert",
     "terme": "Colorant vert",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:colorant_vert"
     ],
     "fiche": [
      {
       "objet": "colorant_vert",
       "nom": "Colorant vert",
       "icone": "🟢",
       "lignes": [
        [
         "Vient de",
         "Mortier : 3 épinard"
        ],
        [
         "Sert à",
         "Fenêtre à volets, Potion verte, Tableau : la ferme (la scierie), Bas de cuisine vitré (la scierie)"
        ],
        [
         "Prix de vente",
         "8 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_colorant_bleu",
     "terme": "Colorant bleu",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:colorant_bleu"
     ],
     "fiche": [
      {
       "objet": "colorant_bleu",
       "nom": "Colorant bleu",
       "icone": "🔵",
       "lignes": [
        [
         "Vient de",
         "Mortier : 3 myosotis"
        ],
        [
         "Sert à",
         "Vitrail, Mur de briques bleues, Porte bleue, Potion bleue, Chaise peinte, Tapis bleu (la mercerie), Tapis bleu (la scierie), Tableau : la mer (la scierie), Armoire peinte (la scierie)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_colorant_violet",
     "terme": "Colorant violet",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:colorant_violet"
     ],
     "fiche": [
      {
       "objet": "colorant_violet",
       "nom": "Colorant violet",
       "icone": "🟣",
       "lignes": [
        [
         "Vient de",
         "Mortier : 3 lavande ou lupin"
        ],
        [
         "Sert à",
         "Potion violette"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "mine",
   "icone": "🏙️",
   "nom": "Minerais & pêche",
   "entrees": [
    {
     "id": "gisements",
     "terme": "Gisements",
     "description": "Des tas de blocs de pierre veinés de métal, posés sur l'île : le fer et le cuivre dans la prairie, la forêt et la lande, l'or et le platine sur les hauts de la lande. La pioche les brise en plus de coups qu'un rocher : chaque coup lâche une pierre, le dernier le minerai ; l'or demande une pioche de fer, le platine une pioche d'or. Ils reviennent quelques jours plus tard. Ils font partie de la collection « Cristaux et gisements ».",
     "liens": [
      "minerai",
      "pioche",
      "lingot",
      "cristaux_lumineux"
     ],
     "decouverte": [
      "objet:minerai_fer",
      "objet:minerai_cuivre"
     ],
     "fiche": [
      {
       "objet": "minerai_fer",
       "nom": "Minerai de fer",
       "icone": "🪨‍🔩",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un gisement de fer, la pioche, 3 à 5 (la prairie, la forêt, la lande)"
        ],
        [
         "Sert à",
         "Lingot de fer, Lingot de fer (la forge)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      },
      {
       "objet": "minerai_cuivre",
       "nom": "Minerai de cuivre",
       "icone": "🪨‍🟠",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un gisement de cuivre, la pioche, 3 à 5 (la forêt, la lande)"
        ],
        [
         "Sert à",
         "Lingot de cuivre, Lingot de cuivre (la forge)"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "peche",
     "terme": "Pêche et poissons",
     "description": "Deux eaux sur l'île : les lacs (eau douce, 6 prises par jour au plus, tous les lacs ensemble) et la mer (8). La canne en bois prend le goujon et la truite au lac, l'anchois et la sardine en mer ; la canne en cuivre y ajoute le brochet et la dorade ; en fer, l'omble chevalier et le bar ; en or, le saumon, au lac comme en mer. Une meilleure canne donne plus de prises par jour (+6 en or) et fait mordre plus souvent : en fer, un poisson à 85 % des lancers au moins ; en or, jamais bredouille. Le poisson frais se mange, se vend ou se cuisine (poisson grillé à l'ail, quenelle de poisson).",
     "liens": [
      "canne_a_peche",
      "poisson_grille",
      "quenelle_de_poisson"
     ],
     "decouverte": [
      "outil:canne",
      "objet:truite",
      "objet:brochet",
      "objet:omble",
      "objet:goujon",
      "objet:dorade"
     ],
     "fiche": [
      {
       "objet": "canne",
       "nom": "Canne",
       "icone": "",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 bois, 4 fibre, 1 pierre · Atelier (en cuivre, sur l'outil d'avant) : 2 lingot de cuivre, 2 planche, 1 corde · Atelier (en fer, sur l'outil d'avant) : 2 lingot de fer, 1 lingot de cuivre, 2 corde · Atelier (en or, sur l'outil d'avant) : 2 lingot d'or, 1 lingot de fer, 2 corde"
        ]
       ]
      },
      {
       "objet": "truite",
       "nom": "Truite",
       "icone": "🐟‍🌈",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, bois au moins"
        ],
        [
         "Sert à",
         "Poisson grillé à l'ail, Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 25)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "brochet",
       "nom": "Brochet",
       "icone": "🐟‍🦷",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, cuivre au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 38)"
        ],
        [
         "Prix de vente",
         "7 pièces"
        ]
       ]
      },
      {
       "objet": "omble",
       "nom": "Omble chevalier",
       "icone": "🐟‍❄",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, fer au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 34)"
        ],
        [
         "Prix de vente",
         "9 pièces"
        ]
       ]
      },
      {
       "objet": "goujon",
       "nom": "Goujon",
       "icone": "🐟‍🪨",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, bois au moins"
        ],
        [
         "Sert à",
         "Poisson grillé à l'ail, Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 12)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      },
      {
       "objet": "dorade",
       "nom": "Dorade",
       "icone": "🐟‍⭐",
       "lignes": [
        [
         "Vient de",
         "La pêche : la mer, cuivre au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 36)"
        ],
        [
         "Prix de vente",
         "10 pièces"
        ]
       ]
      }
     ],
     "icones": [
      "🐟‍🪨",
      "🐟‍🌈",
      "🐟‍🦷",
      "🐟‍❄",
      "🐟‍🔶",
      "🐟‍💧",
      "🐟‍🌊",
      "🐟‍⭐",
      "🐟‍🌀"
     ]
    },
    {
     "id": "cristaux_lumineux",
     "terme": "Ce qui luit la nuit",
     "description": "Dans la forêt, des touffes de champignons lumineux, qu'on ramasse à la main (pour les lanternes et le casque à lampe) ; sur l'île, des amas de cristaux de quartz et, sur la lande, d'améthyste, que la pioche brise. Le jour, on les voit à peine ; la nuit, chacun luit de sa couleur : cyan, bleu pâle, violet.",
     "liens": [
      "gisements",
      "quartz",
      "amethyste",
      "lanterne"
     ],
     "decouverte": [
      "objet:champignon_lumineux",
      "objet:quartz",
      "objet:amethyste"
     ],
     "fiche": [
      {
       "objet": "champignon_lumineux",
       "nom": "Champignon lumineux",
       "icone": "🍄‍✨",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des champignons lumineux, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Lanterne scintillante, Potion rouge, Potion orange, Potion jaune, Potion verte, Potion bleue, Potion violette, Lanterne-tempête, Casque à lampe"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "quartz",
       "nom": "Cristal de quartz",
       "icone": "💎‍🟥",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des cristaux de quartz, la pioche, 1 à 2 (la lande, la forêt, la prairie)"
        ],
        [
         "Sert à",
         "Lunette astronomique"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      },
      {
       "objet": "amethyste",
       "nom": "Améthyste",
       "icone": "💎‍🟣",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des cristaux d'améthyste, la pioche, 1 à 2 (la lande)"
        ],
        [
         "Sert à",
         "Houe (en platine), Hache (en platine), Pioche (en platine), Faux (en platine)"
        ],
        [
         "Prix de vente",
         "7 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "trouvailles",
   "icone": "🔎",
   "nom": "Les trouvailles du naturaliste",
   "entrees": [
    {
     "id": "quartz",
     "terme": "Cristal de quartz",
     "description": "Un cristal clair comme de l'eau gelée, qui pousse dans les fentes de la roche. Sur l'île, il pousse en amas qui luisent la nuit (sur la lande, dans la forêt, dans la prairie) : la pioche les brise. Il fait partie de la collection « Cristaux et gisements ».",
     "liens": [
      "amethyste",
      "b_lande"
     ],
     "decouverte": [
      "objet:quartz"
     ],
     "fiche": [
      {
       "objet": "quartz",
       "nom": "Cristal de quartz",
       "icone": "💎‍🟥",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des cristaux de quartz, la pioche, 1 à 2 (la lande, la forêt, la prairie)"
        ],
        [
         "Sert à",
         "Lunette astronomique"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "amethyste",
     "terme": "Améthyste",
     "description": "Le cousin violet du quartz, plus rare : ses amas luisent en violet la nuit, sur la lande. La pioche les brise. Elle entre dans les outils de platine. Elle fait partie de la collection « Cristaux et gisements ».",
     "liens": [
      "quartz",
      "b_lande"
     ],
     "decouverte": [
      "objet:amethyste"
     ],
     "fiche": [
      {
       "objet": "amethyste",
       "nom": "Améthyste",
       "icone": "💎‍🟣",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des cristaux d'améthyste, la pioche, 1 à 2 (la lande)"
        ],
        [
         "Sert à",
         "Houe (en platine), Hache (en platine), Pioche (en platine), Faux (en platine)"
        ],
        [
         "Prix de vente",
         "7 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "coquille",
     "terme": "Coquille Saint-Jacques",
     "description": "Une grande coquille en éventail, que la mer laisse sur le sable. On la ramasse à la main sur la plage de l'île, parfois avec un bulot. Elle fait partie de la collection « Trésors de la plage ».",
     "liens": [
      "bulot",
      "b_plage"
     ],
     "decouverte": [
      "objet:coquille"
     ],
     "fiche": [
      {
       "objet": "coquille",
       "nom": "Coquille Saint-Jacques",
       "icone": "🐚‍🟥",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des coquillages, à la main, 1 (la plage)"
        ],
        [
         "Sert à",
         "Jarre aux coquillages"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "bulot",
     "terme": "Bulot",
     "description": "Un coquillage en spirale, que la mer roule jusqu'au rivage. Sur la plage, il suffit de regarder ses pieds. Il fait partie de la collection « Trésors de la plage ».",
     "liens": [
      "coquille",
      "b_plage"
     ],
     "decouverte": [
      "objet:bulot"
     ],
     "fiche": [
      {
       "objet": "bulot",
       "nom": "Bulot",
       "icone": "🐌",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des coquillages, à la main, parfois (30 %) (la plage)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "champignon",
     "terme": "Champignon",
     "description": "Le chapeau brun des sous-bois, après la pluie. On le cueille dans la forêt. Il se mange, et fait partie de la collection « Cueillette des sous-bois ».",
     "liens": [
      "chataigne",
      "b_foret"
     ],
     "decouverte": [
      "objet:champignon"
     ],
     "fiche": [
      {
       "objet": "champignon",
       "nom": "Champignon",
       "icone": "🍄",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : des champignons, à la main, 1 à 2 (la forêt) · Sur l'île : un champignon blanc, à la main, 1 à 2 (la prairie, la forêt) · Sur l'île : un champignon jaune, à la main, 1 à 2 (la forêt) · Sur l'île : un champignon bleu, à la main, 1 à 2 (la forêt)"
        ],
        [
         "Sert à",
         "Omelette aux champignons"
        ],
        [
         "Se mange",
         "oui (valeur 6)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "chataigne",
     "terme": "Châtaigne",
     "description": "Bien protégée par sa bogue piquante, elle pousse sur les châtaigniers de la forêt de l'île (un grand arbre au feuillage sombre, piqué de bogues brunes ouvertes) : à la main, on en cueille quelques-unes ; la hache l'abat, comme un autre arbre. Grillée, c'est un régal ; elle fait la crème de marrons.",
     "liens": [
      "champignon",
      "b_foret"
     ],
     "decouverte": [
      "objet:chataigne"
     ],
     "fiche": [
      {
       "objet": "chataigne",
       "nom": "Châtaigne",
       "icone": "🌰",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : un châtaignier, à la main, 3 à 5 (la forêt)"
        ],
        [
         "Sert à",
         "Crème de marrons, Crème de marrons (l'épicerie)"
        ],
        [
         "Se mange",
         "oui (valeur 13)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "herbes_montagne",
     "terme": "Herbes de montagne",
     "description": "Des herbes parfumées, en touffes fleuries sur la lande de l'île, qu'on cueille à la main. Les vaches qui en mangent donnent un lait d'alpage ; elles entrent aussi dans le pain d'épices.",
     "liens": [
      "b_lande"
     ],
     "decouverte": [
      "objet:herbes_montagne"
     ],
     "fiche": [
      {
       "objet": "herbes_montagne",
       "nom": "Herbes de montagne",
       "icone": "🌿‍🏔️",
       "lignes": [
        [
         "Vient de",
         "Sur l'île : une touffe de la lande, à la main, 1 (la lande)"
        ],
        [
         "Sert à",
         "Pain d'épices, Jardinière de pierre, le lait d'alpage d'une vache (1 par nuit)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "poissons",
   "icone": "🐟",
   "nom": "Les poissons",
   "entrees": [
    {
     "id": "truite",
     "terme": "Truite",
     "description": "Le poisson le plus commun des lacs, avec le goujon : la canne en bois la prend. Tachetée, vive, elle mord volontiers. Elle fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "brochet",
      "omble"
     ],
     "decouverte": [
      "objet:truite"
     ],
     "fiche": [
      {
       "objet": "truite",
       "nom": "Truite",
       "icone": "🐟‍🌈",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, bois au moins"
        ],
        [
         "Sert à",
         "Poisson grillé à l'ail, Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 25)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "brochet",
     "terme": "Brochet",
     "description": "Le grand chasseur des lacs, au long museau. Il faut une canne en cuivre au moins pour le prendre. Il fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "truite"
     ],
     "decouverte": [
      "objet:brochet"
     ],
     "fiche": [
      {
       "objet": "brochet",
       "nom": "Brochet",
       "icone": "🐟‍🦷",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, cuivre au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 38)"
        ],
        [
         "Prix de vente",
         "7 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "omble",
     "terme": "Omble chevalier",
     "description": "Un poisson des lacs froids, au ventre rouge. Il faut une canne en fer au moins pour le prendre. Il fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "b_lac"
     ],
     "decouverte": [
      "objet:omble"
     ],
     "fiche": [
      {
       "objet": "omble",
       "nom": "Omble chevalier",
       "icone": "🐟‍❄",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, fer au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 34)"
        ],
        [
         "Prix de vente",
         "9 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "goujon",
     "terme": "Goujon",
     "description": "Un petit poisson des lacs, qui file au ras des cailloux. La canne en bois le prend. Il fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "b_lac"
     ],
     "decouverte": [
      "objet:goujon"
     ],
     "fiche": [
      {
       "objet": "goujon",
       "nom": "Goujon",
       "icone": "🐟‍🪨",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs, bois au moins"
        ],
        [
         "Sert à",
         "Poisson grillé à l'ail, Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 12)"
        ],
        [
         "Prix de vente",
         "2 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "dorade",
     "terme": "Dorade",
     "description": "Un poisson de mer au reflet doré sur la tête. Il faut une canne en cuivre au moins pour le prendre. Il fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "b_mer"
     ],
     "decouverte": [
      "objet:dorade"
     ],
     "fiche": [
      {
       "objet": "dorade",
       "nom": "Dorade",
       "icone": "🐟‍⭐",
       "lignes": [
        [
         "Vient de",
         "La pêche : la mer, cuivre au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 36)"
        ],
        [
         "Prix de vente",
         "10 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "sardine",
     "terme": "Sardine",
     "description": "Elle nage en bancs serrés le long de la côte : quand la mer en est pleine, ça mord sans arrêt. Elle fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "anchois",
      "b_mer"
     ],
     "decouverte": [
      "objet:sardine"
     ],
     "fiche": [
      {
       "objet": "sardine",
       "nom": "Sardine",
       "icone": "🐟‍🌊",
       "lignes": [
        [
         "Vient de",
         "La pêche : la mer, bois au moins"
        ],
        [
         "Sert à",
         "Poisson grillé à l'ail, Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 20)"
        ],
        [
         "Prix de vente",
         "4 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "anchois",
     "terme": "Anchois",
     "description": "Un tout petit poisson de mer, cousin de la sardine. Salé, il relève les plats. Il fait partie de la collection « Poissons d'ici ».",
     "liens": [
      "peche",
      "sardine",
      "b_mer"
     ],
     "decouverte": [
      "objet:anchois"
     ],
     "fiche": [
      {
       "objet": "anchois",
       "nom": "Anchois",
       "icone": "🐟‍💧",
       "lignes": [
        [
         "Vient de",
         "La pêche : la mer, bois au moins"
        ],
        [
         "Sert à",
         "Poisson grillé à l'ail, Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 14)"
        ],
        [
         "Prix de vente",
         "3 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_saumon",
     "terme": "Saumon",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:saumon"
     ],
     "fiche": [
      {
       "objet": "saumon",
       "nom": "Saumon",
       "icone": "🐟‍🔶",
       "lignes": [
        [
         "Vient de",
         "La pêche : les lacs et la mer, or au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 42)"
        ],
        [
         "Prix de vente",
         "13 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "o_bar",
     "terme": "Bar",
     "description": "",
     "liens": [],
     "decouverte": [
      "objet:bar"
     ],
     "fiche": [
      {
       "objet": "bar",
       "nom": "Bar",
       "icone": "🐟‍🌀",
       "lignes": [
        [
         "Vient de",
         "La pêche : la mer, fer au moins"
        ],
        [
         "Sert à",
         "Quenelle de poisson"
        ],
        [
         "Se mange",
         "oui (valeur 38)"
        ],
        [
         "Prix de vente",
         "12 pièces"
        ]
       ]
      }
     ]
    }
   ]
  },
  {
   "id": "biomes",
   "icone": "🗺️",
   "nom": "Les paysages de l'île",
   "entrees": [
    {
     "id": "b_mer",
     "terme": "La mer",
     "description": "Elle entoure l'île : on ne la traverse pas, mais on pêche depuis la côte l'anchois, la sardine, la dorade, le bar et, rarement, le saumon. Les mouettes tournent au-dessus.",
     "liens": [
      "b_plage",
      "dorade"
     ],
     "decouverte": [
      "biome:mer"
     ]
    },
    {
     "id": "b_plage",
     "terme": "La plage",
     "description": "Une bande de sable entre la terre et la mer. La mer y laisse des coquillages, des étoiles de mer et des algues ; la salicorne pousse dans le sable. Rien ne s'y plante.",
     "liens": [
      "coquille",
      "b_mer"
     ],
     "decouverte": [
      "biome:plage"
     ]
    },
    {
     "id": "b_prairie",
     "terme": "La prairie",
     "description": "Le pays de la ferme : de l'herbe à perte de vue, des fleurs, des chemins.",
     "liens": [
      "b_foret",
      "b_lande"
     ],
     "decouverte": [
      "biome:prairie"
     ]
    },
    {
     "id": "b_foret",
     "terme": "La forêt",
     "description": "De grands arbres, des sous-bois frais, des buissons couverts de baies. On y cueille les champignons, les mûres des ronciers et les châtaignes ; l'ail des ours pousse à l'ombre.",
     "liens": [
      "champignon",
      "chataigne"
     ],
     "decouverte": [
      "biome:foret"
     ]
    },
    {
     "id": "b_lande",
     "terme": "La lande",
     "description": "Une terre rase, balayée par le vent, couverte de bruyère, d'ajoncs et de genêts. Ses hauts gardent les gisements d'or et de platine et les cristaux d'améthyste ; les herbes de montagne y fleurissent.",
     "liens": [
      "b_prairie"
     ],
     "decouverte": [
      "biome:lande"
     ]
    },
    {
     "id": "b_lac",
     "terme": "Le lac",
     "description": "Une grande eau calme, au milieu des terres : l'île en a quelques-uns. On y pêche le goujon, la truite, le brochet, l'omble chevalier et, rarement, le saumon ; roseaux, joncs et nénuphars poussent sur leurs berges.",
     "liens": [
      "omble"
     ],
     "decouverte": [
      "biome:lac"
     ]
    }
   ]
  },
  {
   "id": "mecaniques",
   "icone": "⚙️",
   "nom": "Mécaniques de jeu",
   "entrees": [
    {
     "id": "carte",
     "terme": "La carte de l'île",
     "description": "La vue principale du jeu : l'île, où l'on marche sans changer de carte. La vue suit ton personnage : le doigt posé puis glissé le fait marcher dans cette direction tant qu'il reste posé (il tourne avec le doigt), et un double appui sur l'herbe ou un chemin l'y envoie. Un appui sur ce qu'on a bâti ouvre sa fenêtre ; un appui sur une parcelle la plante, l'arrose ou la récolte (rien à faire : une bulle dit où elle en est), un appui long ouvre la fenêtre de sa zone ; la houe en main laboure l'herbe touchée, la hache coupe un arbre, la pioche casse un rocher et la canne pêche dans l'eau. Un appui sur une pierre, un morceau de bois, une herbe ou des baies les ramasse. Sa lumière change avec l'heure.",
     "liens": [
      "terre_sauvage",
      "ramassage",
      "mode_construire"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "chemins_et_gues",
     "terme": "Les chemins",
     "description": "Les chemins sont des blocs que tu poses en mode Construire, où tu veux : tu en poses, tu en reprends, tu les déplaces. On ne va pas plus vite sur un chemin (seuls certains plats donnent de la vitesse). Rien ne pousse sur un chemin ni sur sa bordure : aucune graine ne s'y plante. On marche partout sur la terre ferme, mais ni sur la mer ni sur un lac. Les arbres, les rochers et les murs ferment leurs cases ; jamais un chemin.",
     "liens": [
      "terre_sauvage",
      "port",
      "boussole"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "brouillard",
     "terme": "Le brouillard",
     "description": "Au départ, l'île est cachée : seuls les alentours de ton personnage sont dégagés. Partout ailleurs, un brouillard blanc la couvre. Il se lève autour de toi à mesure que tu marches (12 cases autour de toi, moitié moins la nuit ; le casque à lampe et la lanterne-tempête voient plus loin), et ce que tu as vu le reste. Ce que tu as vu s'inscrit sur la carte de l'île.",
     "liens": [
      "carte_du_monde",
      "boussole",
      "port",
      "terre_sauvage"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "carte_du_monde",
     "terme": "La carte de l'île",
     "description": "Elle s'ouvre par le menu latéral ou la touche M au clavier. Elle montre, en petit, tout ce que tu as vu de l'île — la mer, la plage, la prairie, la forêt, la lande, les lacs, tes chemins et ce que tu as bâti — et laisse le reste dans le brouillard. Fais-la glisser du doigt ou à la souris, zoome à deux doigts, à la molette ou avec les boutons ; « 📌 Épingler la boussole » met la boussole à l'écran.",
     "liens": [
      "brouillard",
      "boussole",
      "port"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "boussole",
     "terme": "La boussole",
     "description": "Une petite boussole de laiton, sous l'horloge : son aiguille rouge montre la maison, ou le lieu que tu as choisi sur la carte de l'île, et dessous s'affichent son nom et sa distance en cases. Près de la maison, sans lieu choisi, elle se cache ; « 📌 Épingler la boussole », sur la carte, la garde à l'écran. Un appui long la décroche : elle suit le doigt et se pose où on la lâche. Un appui bref ouvre la carte de l'île ; les Options la retirent de l'écran.",
     "liens": [
      "carte_du_monde",
      "brouillard"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "horloge",
     "terme": "Horloge",
     "description": "La journée va de 6 h à 22 h, la nuit de 22 h à 6 h ; une heure dure 30 secondes. À 22 h, la famille va se coucher et reste à la maison, et la nuit défile à la même vitesse. La nuit n'empêche pas d'agir : seul le sommeil du personnage bloque les actions. À minuit, la nuit passe (ponte, lait, récolte automatique…) et le jour change ; à 6 h, c'est le réveil. L'horloge s'arrête quand le jeu est fermé.",
     "liens": [
      "repas",
      "bouton_dormir",
      "absence"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "repas",
     "terme": "Boîte à nourriture",
     "description": "Bloc fabriqué à l'Atelier (3 planches) et posé dans une pièce close du foyer. Le joueur la remplit depuis l'Inventaire (un appui sur la boîte) : 6 aliments différents au plus, 10 de chacun. Les membres qui ont faim y mangent, d'abord ce qui périme le plus tôt ; ce qu'elle contient périme comme dans l'Inventaire. Chaque aliment rend sa valeur : son énergie ÷ 5, + 10 %, arrondie au-dessus. Une fois le réfrigérateur posé dans la maison, la boîte revient dans l'Inventaire avec son contenu et la famille mange au frigo.",
     "liens": [
      "apport_journalier",
      "energie_personnage",
      "bonheur",
      "peremption",
      "horloge"
     ],
     "decouverte": [
      "jour:2"
     ]
    },
    {
     "id": "bouton_dormir",
     "terme": "Dormir",
     "description": "Dormir, c'est toucher son lit : le premier appui sur un lit (une paillasse, un lit d'une pièce close, une place de la tente) en fait le sien ; ensuite, de 20 h à 7 h, un appui l'y couche et la nuit défile en accéléré. Tant qu'il dort, ses actions sont bloquées. À minuit, la nuit passe : les plantes poussent, les poules nourries pondent, les moutons et les vaches mangent leur paille (laine, lait).",
     "liens": [
      "horloge",
      "repas",
      "energie_personnage",
      "peremption"
     ],
     "decouverte": [
      "jour:2"
     ]
    },
    {
     "id": "energie_personnage",
     "terme": "Gestes du jour",
     "description": "Chaque outil donne au personnage 8 gestes par jour au niveau 1 : la houe (labourer), l'arrosoir, la hache (couper), la pioche, la faux, la canne (pêcher), la cueillette et la cuisine. La médaille du bandeau montre ceux de l'outil en main. Ramasser au sol la pierre et le bois, semer, récolter, tondre, fabriquer, vendre et bâtir ne coûtent rien. Un outil sans geste refuse le suivant ; les autres outils restent. Un meilleur outil élargit le geste sans en donner de plus. Un repas, à n'importe quelle heure, remet tous les compteurs à zéro ; un plat donne 1 geste de plus par outil jusqu'au repas suivant. Une journée sans repas en retire 1 par outil le lendemain. L'équipement en donne de plus ; les asperseurs n'en prennent pas.",
     "liens": [
      "repas",
      "en_cas",
      "bonheur",
      "endurance",
      "automatisation",
      "outils"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "endurance",
     "terme": "Gestes et niveaux",
     "description": "Chaque niveau au-delà du premier donne 1 geste de plus par jour à chaque outil.",
     "liens": [
      "energie_personnage",
      "niveaux"
     ],
     "decouverte": [
      "niveau:2"
     ]
    },
    {
     "id": "competences",
     "terme": "Compétences",
     "description": "Le personnage et chaque villageois ont huit compétences : agriculture, cueillette, minage, bûcheronnage, pêche, élevage, manufacture et cuisine, chacune de niveau 1 à 10. Chaque geste de la compétence donne un point (semer et récolter comptent pour l'agriculture) ; un villageois en gagne un à chaque action de son métier. Il faut 60 points pour le niveau 2 et 4 000 pour le niveau 10. Aux niveaux 3 et 7, une action de plus par jour pour ses outils (un villageois : à son matin) ; aux niveaux 5 et 9, un de plus à chaque geste qui produit. Le niveau 10 fait un maître : 5 minerais de plus au rocher qui se brise, 5 bois de plus à l'arbre qui tombe, une touche à chaque lancer de canne en 2 secondes au plus, un plat ou un lot sur 5 en double, 3 de plus par cueillette, 5 de plus par récolte, 5 de plus à chaque ramassage d'œufs, de lait ou de laine. Les automatisations n'en profitent pas. La fiche du personnage et celle d'un villageois les montrent.",
     "liens": [
      "energie_personnage",
      "endurance",
      "outils"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "en_cas",
     "terme": "En-cas",
     "description": "Aliment mangé dans la journée depuis l'Inventaire (bouton « Manger ») : les gestes du jour repartent de zéro. Un plat donne en plus 1 geste par outil jusqu'au repas suivant ; un aliment simple ne se mange que si un outil a déjà servi.",
     "liens": [
      "energie_personnage"
     ],
     "decouverte": [
      "jour:2"
     ]
    },
    {
     "id": "bonheur",
     "terme": "Bonheur",
     "description": "Valeur de 0 à 100 pour chaque membre de la famille (60 au départ). Chaque nuit, il fait 25 % du chemin vers sa cible : 40, plus les meubles de la maison (le bonheur de chacun, jusqu'à 30 en tout), plus les plats mangés dans la journée : chacun des 3 meilleurs plats différents ajoute 3 (Cuisine) ou 5 (Four), +2 avec de l'huile ou un fruit, +4 avec du cacao, du café ou de la vanille ; les aliments crus ne donnent rien. Une table variée ajoute encore +4 à partir de 4 plats différents dans la journée, +8 à partir de 6. La nuit, il ne fait que monter : ni la faim, ni une nuit sans paillasse, ni ton absence ne le font baisser. De bons repas et une maison meublée le portent plus haut. Le bonheur joue sur l'amitié, pas sur les gestes du personnage.",
     "liens": [
      "repas",
      "energie_personnage",
      "famille"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "chapitres",
     "terme": "Les paliers de l'île",
     "description": "7 paliers, sans histoire à lire : S'installer, La première vente au port, Le premier villageois, Les bêtes, Trois villageois au travail, Le premier commerce, puis Un village de dix. Chacun a ses objectifs (la fenêtre « L'île », dans le menu, les coche) ; tous remplis, le palier est franchi : une notification, de l'expérience et sa récompense (des plans de meubles de collection, du décor) tombent aussitôt. Le dernier ouvre le jeu libre : agrandir le port, accueillir, bâtir le village.",
     "liens": [
      "niveaux",
      "port",
      "villageois",
      "commerces",
      "vocations"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "niveaux",
     "terme": "Niveaux",
     "description": "Dix niveaux d'expérience (XP) qui débloquent les cultures, les bâtiments et les ateliers : par exemple la Cuisine au niveau 2, le Silo et le Poulailler au niveau 3, le Four au niveau 5, la Serre au niveau 7. Chaque niveau relève aussi le plafond de tuiles de terre. L'XP vient des actions (labourer 10, couper 10, piocher 10, pêcher 15, planter 10, arroser 10, récolter 20, cuisiner 40, cuire au four 50…), des œufs et du lait, des ventes (1 XP par pièce) et des chapitres terminés ; une automatisation rapporte la moitié. Le niveau s'affiche dans le bandeau (⭐).",
     "liens": [
      "chapitres",
      "experience",
      "tuiles_de_terre"
     ],
     "decouverte": [
      "niveau:2"
     ]
    },
    {
     "id": "experience",
     "terme": "Expérience (XP)",
     "description": "Points gagnés en jouant, qui font monter de niveau : 500 XP pour le niveau 2, 1 200 pour le 3, puis 3 000, 7 500, 20 000, 40 000, 80 000, 180 000 et 400 000.",
     "liens": [
      "niveaux"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "usure",
     "terme": "Usure",
     "description": "Les appareils électriques (panneau, batterie, moulin, réfrigérateur) ne s'usent pas et ne tombent pas en panne : ils tournent tant qu'ils ont du courant. Il n'y a ni entretien ni réparation.",
     "liens": [
      "panneau_solaire",
      "batterie",
      "moulin",
      "presse"
     ],
     "decouverte": [
      "objet:panneau_solaire",
      "objet:batterie"
     ],
     "fiche": [
      {
       "objet": "panneau_solaire",
       "nom": "Panneau solaire",
       "icone": "☀‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de fer, 1 lingot de cuivre, 2 planche"
        ],
        [
         "Prix de vente",
         "117 pièces"
        ]
       ]
      },
      {
       "objet": "batterie",
       "nom": "Batterie",
       "icone": "🔋‍🔩",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de cuivre, 1 lingot de fer"
        ],
        [
         "Prix de vente",
         "104 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "automatisation",
     "terme": "Automatisation",
     "description": "Ce qui se fait sans geste du personnage : l'arrosage des asperseurs posés, chaque matin. Il n'y a pas d'autre automatisation sur l'île : récolter, semer, nourrir les bêtes, tondre et cueillir, ce sont les villageois qui le font (chacun à sa tâche), ou le personnage.",
     "liens": [
      "energie_personnage",
      "asperseurs"
     ],
     "decouverte": [
      "objet:asperseur"
     ],
     "fiche": [
      {
       "objet": "asperseur",
       "nom": "Asperseur",
       "icone": "⛲‍🟪",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 lingot de platine"
        ],
        [
         "Prix de vente",
         "318 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "asperseurs",
     "terme": "Asperseurs",
     "description": "Un bloc de l'Atelier (3 lingots de platine) qui se pose sur une tuile : chaque matin à 7 h, il arrose tout seul les plantes qui ont soif sur les 8 tuiles autour de lui, sans pompe, sans électricité et sans charge d'arrosoir. Il repasse dans la journée pour les plantes qui ont soif plus tard (semées après 7 h). On en pose autant qu'on veut.",
     "liens": [
      "automatisation",
      "arrosoir",
      "potager",
      "serre",
      "lingot"
     ],
     "decouverte": [
      "objet:asperseur"
     ],
     "fiche": [
      {
       "objet": "asperseur",
       "nom": "Asperseur",
       "icone": "⛲‍🟪",
       "lignes": [
        [
         "Vient de",
         "Atelier : 3 lingot de platine"
        ],
        [
         "Prix de vente",
         "318 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "actions_groupees",
     "terme": "Actions groupées",
     "description": "Boutons « Arroser tout » et « Récolter tout » de la Zone de culture et de la Serre : une tentative par parcelle, chacune payée d'un geste comme un clic (arroser ; récolter ne coûte rien).",
     "liens": [
      "energie_personnage"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "file_de_preparations",
     "terme": "File de préparations",
     "description": "Chaque atelier garde jusqu'à 3 préparations, celle en cours comprise. Les ingrédients sont retirés à la mise en file et rendus si l'on annule.",
     "liens": [
      "livre_de_recette"
     ],
     "decouverte": [
      "objet:four_pierre"
     ],
     "fiche": [
      {
       "objet": "four_pierre",
       "nom": "Four de pierre",
       "icone": "🔥‍🟦",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 pierre, 2 planche"
        ],
        [
         "Prix de vente",
         "52 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "absence",
     "terme": "Absence",
     "description": "Quand le jeu est fermé, la ferme continue de tourner pendant 8 heures au plus : le panneau charge la batterie (si l'horloge s'est arrêtée entre 7 h et 19 h), les ateliers finissent leurs préparations. Aucune nuit ne passe (une nuit déjà commencée se termine) et l'horloge s'arrête. Rien ne se perd pendant ton absence : les aliments ne se gâtent pas, les plantes attendent d'être arrosées ou récoltées, les bêtes pas nourries ne produisent rien mais restent, le bonheur de la famille ne baisse pas. Au retour, la fenêtre « Ravi de te revoir ! » donne la date, l'argent et les biens produits pendant l'absence.",
     "liens": [
      "horloge",
      "bouton_dormir",
      "batterie"
     ],
     "decouverte": [
      "jour:2"
     ]
    },
    {
     "id": "notifications",
     "terme": "Notifications",
     "description": "Le menu latéral (la languette à gauche) les rassemble, et son badge les compte : ce qui demande l'attention (une batterie vide, un réfrigérateur sans courant, des parcelles à arroser, des bêtes à nourrir, de la paille qui manque, des récoltes prêtes), les ventes des commerces, les commandes prêtes. Un appui sur une ligne mène directement à l'endroit concerné.",
     "liens": [
      "carte",
      "usure",
      "peremption",
      "paille"
     ],
     "decouverte": [
      "depart"
     ]
    }
   ]
  },
  {
   "id": "famille",
   "icone": "👨‍👩‍👧‍👦",
   "nom": "Famille",
   "entrees": [
    {
     "id": "adulte",
     "terme": "Adulte",
     "description": "Membre de la famille. La famille en compte deux au départ : le personnage principal et son compagnon, qui vient toujours. Le second adulte s'occupe des bêtes et, le jour, aide à la ferme de lui-même (il arrose quelques légumes, prépare un repas quand la famille a faim, ramasse du bois ou des pierres), ce qui lui donne faim ; la Famille permet de le laisser faire ou non. Quand tu pars explorer, il garde la ferme et, à ton retour, il te dit ce qu'il a fait.",
     "liens": [
      "apport_journalier",
      "famille"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "enfant",
     "terme": "Enfant",
     "description": "Membre de la famille. La famille en compte deux au départ.",
     "liens": [
      "apport_journalier",
      "famille"
     ],
     "decouverte": [
      "famille:enfant"
     ]
    },
    {
     "id": "famille",
     "terme": "Famille",
     "description": "On arrive seul, ou en famille : « Seul », un adulte et rien d'autre ; « En famille », de 1 à 6 membres, dont au moins un adulte, un compagnon si tu veux, des enfants et jusqu'à trois chiens ou chats. Tout se compose avant la première journée (nom de famille, membres, personnage principal), puis à tout moment dans la fenêtre Famille (carte du joueur, en haut à gauche). Chacun a un prénom, un sexe, une coiffure (cinq par âge, dont blond) et une couleur de peau au choix. Un nouveau membre arrive avec le bonheur moyen de la famille. La famille se nourrit de la ferme ; les villageois, eux, arrivent sur la place et vivent dans leur maison.",
     "liens": [
      "adulte",
      "enfant",
      "animal_de_compagnie",
      "apport_journalier",
      "bonheur",
      "maison",
      "villageois"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "personnage_principal",
     "terme": "Personnage principal",
     "description": "L'adulte de la famille qui tient la ferme au quotidien : c'est lui qui fait les gestes du jour. Il se choisit sur l'écran « Ta famille », puis dans la Famille (⭐) ; il ne peut pas quitter la famille.",
     "liens": [
      "famille",
      "energie_personnage"
     ],
     "decouverte": [
      "depart"
     ]
    },
    {
     "id": "animal_de_compagnie",
     "terme": "Animal de compagnie",
     "description": "Chien ou chat adopté dans la fenêtre Famille (carte du joueur, en haut à gauche) : trois au plus. Il porte un nom, ne coûte rien et ne mange pas les réserves : il n'a pas de jauge de faim et ne compte pas dans le bonheur.",
     "liens": [
      "famille",
      "apport_journalier"
     ],
     "decouverte": [
      "famille:animal"
     ]
    },
    {
     "id": "equipement",
     "terme": "Équipement de la famille",
     "description": "Dans la fenêtre Famille, un onglet par membre ouvre sa fiche : 3 cases d'équipement, son portrait en pied (on y voit ce qu'il porte) et ses jauges. Une case vide se remplit d'une pièce de l'inventaire, une case pleine la rend à l'inventaire ; une pièce portée ne se vend pas. Une pièce par place (tête, corps, mains, pieds) ; un enfant porte seulement ce qui existe à sa taille. Les pièces se fabriquent à l'Atelier (onglet Équipement). Leurs effets, modestes, valent pour le personnage principal ; pour un autre membre, seulement dans ce qu'il fait de lui-même sur la ferme (marcher, aider).",
     "liens": [
      "casque_a_lampe",
      "chapeau_de_paille",
      "bottes_de_marche",
      "gants_de_travail",
      "tablier_de_jardinier",
      "salopette_solide",
      "lanterne_tempete",
      "sac_et_coffre",
      "tente",
      "atelier"
     ],
     "decouverte": [
      "objet:casque_lampe",
      "objet:chapeau_paille",
      "objet:bottes",
      "objet:gants_travail",
      "objet:tablier",
      "objet:salopette",
      "objet:lanterne_tempete",
      "objet:tente"
     ]
    },
    {
     "id": "casque_a_lampe",
     "terme": "Casque à lampe",
     "description": "Un casque jaune, une lampe au front, fabriqué à l'Atelier avec deux lingots de fer, un lingot de cuivre et deux champignons lumineux. Sur la tête du personnage principal, la nuit, il voit plus loin dans le brouillard (150 % du rayon). Pour les adultes seulement.",
     "liens": [
      "equipement",
      "cristaux_lumineux",
      "carte_du_monde"
     ],
     "decouverte": [
      "objet:casque_lampe"
     ],
     "fiche": [
      {
       "objet": "casque_lampe",
       "nom": "Casque à lampe",
       "icone": "⛑‍💡",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 lingot de fer, 1 lingot de cuivre, 2 champignon lumineux"
        ],
        [
         "Effet",
         "voit 50 % plus loin la nuit"
        ],
        [
         "Se porte",
         "tête, adultes seulement"
        ],
        [
         "Prix de vente",
         "111 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "chapeau_de_paille",
     "terme": "Chapeau de paille",
     "description": "Tressé à l'Atelier avec de la paille et une fibre. Au soleil, de 11 h à 17 h, le personnage principal a 1 geste de plus par jour à la houe, à l'arrosoir, à la cueillette et à la faux. Il existe en taille enfant.",
     "liens": [
      "equipement",
      "energie_personnage"
     ],
     "decouverte": [
      "objet:chapeau_paille"
     ],
     "fiche": [
      {
       "objet": "chapeau_paille",
       "nom": "Chapeau de paille",
       "icone": "👒‍🌾",
       "lignes": [
        [
         "Vient de",
         "Atelier : 4 paille, 1 fibre"
        ],
        [
         "Effet",
         "+1 geste par jour à la houe, l'arrosoir, la cueillette, la faux, de 11 h à 17 h"
        ],
        [
         "Se porte",
         "tête, existe en taille enfant"
        ],
        [
         "Prix de vente",
         "7 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "bottes_de_marche",
     "terme": "Bottes de marche",
     "description": "Des bottes à semelle de bois, fabriquées à l'Atelier avec une planche et des fibres. À pied, le personnage principal va plus vite en forêt et sur la lande (125 %) et sur la plage (120 %). Un autre membre qui les porte a moins faim en marchant sur la ferme (25 % de moins). Elles existent en taille enfant.",
     "liens": [
      "equipement",
      "terre_sauvage"
     ],
     "decouverte": [
      "objet:bottes"
     ],
     "fiche": [
      {
       "objet": "bottes",
       "nom": "Bottes de marche",
       "icone": "👢‍🟫",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 planche, 6 fibre"
        ],
        [
         "Effet",
         "marche plus vite : +25 % sur la forêt, +25 % sur la lande, +20 % sur la plage ; un autre membre a 25 % moins faim en marchant"
        ],
        [
         "Se porte",
         "pieds, existe en taille enfant"
        ],
        [
         "Prix de vente",
         "17 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "gants_de_travail",
     "terme": "Gants de travail",
     "description": "Des gants de tissu de laine. Le personnage principal a 1 geste de plus par jour à la hache et à la pioche. Pour les adultes seulement. Ils viendront d'un commerce de l'île.",
     "liens": [
      "equipement",
      "hache",
      "pioche"
     ],
     "decouverte": [
      "objet:gants_travail"
     ],
     "fiche": [
      {
       "objet": "gants_travail",
       "nom": "Gants de travail",
       "icone": "🧤‍🟫",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 tissu de laine · La mercerie (le mercier) : 1 tissu de laine"
        ],
        [
         "Effet",
         "+1 geste par jour à la hache, la pioche"
        ],
        [
         "Se porte",
         "mains, adultes seulement"
        ],
        [
         "Prix de vente",
         "60 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "tablier_de_jardinier",
     "terme": "Tablier de jardinier",
     "description": "Un tablier vert de fibres tressées, fabriqué à l'Atelier. Le personnage principal a 1 geste de plus par jour à la houe, à l'arrosoir et à la cueillette. Un autre membre qui le porte a moins faim quand il aide (25 % de moins). Il se porte sur le corps, comme la salopette : un des deux. Il existe en taille enfant.",
     "liens": [
      "equipement",
      "potager"
     ],
     "decouverte": [
      "objet:tablier"
     ],
     "fiche": [
      {
       "objet": "tablier",
       "nom": "Tablier de jardinier",
       "icone": "🥼‍🌱",
       "lignes": [
        [
         "Vient de",
         "Atelier : 8 fibre · La mercerie (le mercier) : 8 fibre"
        ],
        [
         "Effet",
         "+1 geste par jour à la houe, l'arrosoir, la cueillette ; un autre membre a 25 % moins faim quand il aide"
        ],
        [
         "Se porte",
         "corps, existe en taille enfant"
        ],
        [
         "Prix de vente",
         "11 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "salopette_solide",
     "terme": "Salopette solide",
     "description": "Une salopette de laine épaisse aux boucles de fer. Le personnage principal a 1 geste de plus par jour à chaque outil. Pour les adultes seulement. Elle viendra d'un commerce de l'île.",
     "liens": [
      "equipement",
      "energie_personnage"
     ],
     "decouverte": [
      "objet:salopette"
     ],
     "fiche": [
      {
       "objet": "salopette",
       "nom": "Salopette solide",
       "icone": "👖‍🔧",
       "lignes": [
        [
         "Vient de",
         "Atelier : 2 tissu de laine, 1 lingot de fer · La mercerie (le mercier) : 2 tissu de laine, 1 lingot de fer"
        ],
        [
         "Effet",
         "+1 geste par jour à chaque outil"
        ],
        [
         "Se porte",
         "corps, adultes seulement"
        ],
        [
         "Prix de vente",
         "154 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "sac_et_coffre",
     "terme": "Sac et coffre",
     "description": "Ce que porte le personnage tient dans son sac : 12 cases au départ, chacune de 99 d'un même objet ; le coffre de la maison, posé comme un meuble, en a 24. Leurs niveaux suivants se fabriquent à l'Atelier. On puise dans les deux pour bâtir, cuisiner et fabriquer ; les villageois déposent leur travail au coffre. Le sac plein, ce que l'on prend tombe au sol en tas : on le ramasse en marchant dessus, une fois de la place faite. Un aliment du coffre s'envoie au réfrigérateur ou à la boîte à nourriture.",
     "liens": [
      "equipement",
      "personnage_principal"
     ],
     "decouverte": [
      "objet:coffre"
     ],
     "fiche": [
      {
       "objet": "coffre",
       "nom": "Coffre",
       "icone": "🧰",
       "lignes": [
        [
         "Vient de",
         "Atelier : 6 planche"
        ],
        [
         "Prix de vente",
         "ne se vend pas"
        ]
       ]
      }
     ]
    },
    {
     "id": "tente",
     "terme": "La tente",
     "description": "On arrive sur l'île avec elle. Elle se pose au sol, où l'on veut ; posée, la famille y dort (4 places) en attendant une maison : le soir, un appui sur une de ses places y couche le personnage. Elle se fabrique aussi à l'Atelier.",
     "liens": [
      "sac_et_coffre",
      "adulte",
      "bouton_dormir"
     ],
     "decouverte": [
      "objet:tente"
     ],
     "fiche": [
      {
       "objet": "tente",
       "nom": "Tente",
       "icone": "⛺",
       "lignes": [
        [
         "Vient de",
         "Atelier : 12 fibre, 2 planche, 2 corde"
        ],
        [
         "Prix de vente",
         "48 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "lanterne_tempete",
     "terme": "Lanterne-tempête",
     "description": "Une petite lanterne de fer à porter à la main (une case d'équipement), fabriquée à l'Atelier. La nuit, on voit un peu plus loin dans le brouillard (130 % du rayon).",
     "liens": [
      "equipement"
     ],
     "decouverte": [
      "objet:lanterne_tempete"
     ],
     "fiche": [
      {
       "objet": "lanterne_tempete",
       "nom": "Lanterne-tempête",
       "icone": "🪔",
       "lignes": [
        [
         "Vient de",
         "Atelier : 1 lingot de fer, 1 planche, 1 champignon lumineux"
        ],
        [
         "Effet",
         "voit 30 % plus loin la nuit"
        ],
        [
         "Se porte",
         "mains, adultes seulement"
        ],
        [
         "Prix de vente",
         "45 pièces"
        ]
       ]
      }
     ]
    },
    {
     "id": "g_equipement",
     "terme": "L'équipement et ses effets",
     "description": "Chaque pièce se porte à sa place (tête, corps, mains, pieds) depuis la fiche d'un membre de la famille. Ses effets valent pour le personnage principal ; pour un autre membre, seulement dans ce qu'il fait de lui-même.",
     "liens": [
      "equipement"
     ],
     "decouverte": [
      "depart"
     ],
     "tableau": {
      "colonnes": [
       "Pièce",
       "Place",
       "Effet",
       "Vient de"
      ],
      "lignes": [
       [
        "⛑‍💡 Casque à lampe",
        "tête",
        "voit 50 % plus loin la nuit",
        "Atelier : 2 lingot de fer, 1 lingot de cuivre, 2 champignon lumineux"
       ],
       [
        "👒‍🌾 Chapeau de paille",
        "tête",
        "+1 geste par jour à la houe, l'arrosoir, la cueillette, la faux, de 11 h à 17 h",
        "Atelier : 4 paille, 1 fibre"
       ],
       [
        "👢‍🟫 Bottes de marche",
        "pieds",
        "marche plus vite : +25 % sur la forêt, +25 % sur la lande, +20 % sur la plage ; un autre membre a 25 % moins faim en marchant",
        "Atelier : 1 planche, 6 fibre"
       ],
       [
        "🧤‍🟫 Gants de travail",
        "mains",
        "+1 geste par jour à la hache, la pioche",
        "Atelier : 1 tissu de laine · La mercerie (le mercier) : 1 tissu de laine"
       ],
       [
        "🥼‍🌱 Tablier de jardinier",
        "corps",
        "+1 geste par jour à la houe, l'arrosoir, la cueillette ; un autre membre a 25 % moins faim quand il aide",
        "Atelier : 8 fibre · La mercerie (le mercier) : 8 fibre"
       ],
       [
        "👖‍🔧 Salopette solide",
        "corps",
        "+1 geste par jour à chaque outil",
        "Atelier : 2 tissu de laine, 1 lingot de fer · La mercerie (le mercier) : 2 tissu de laine, 1 lingot de fer"
       ],
       [
        "🪔 Lanterne-tempête",
        "mains",
        "voit 30 % plus loin la nuit",
        "Atelier : 1 lingot de fer, 1 planche, 1 champignon lumineux"
       ]
      ]
     }
    }
   ]
  }
 ]
};
