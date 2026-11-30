/*
 * Réglages de la carte. C'est le seul fichier à modifier pour :
 *  - changer les photos par défaut,
 *  - ajouter un joueur préféré (copie le bloc "alcaraz" et adapte-le).
 */
window.CARTE_CONFIG = {
  // Photos de l'enfant. La silhouette doit avoir exactement la même taille que la photo
  // (même largeur, même hauteur), avec un fond transparent autour de l'enfant.
  photos: {
    enfant: 'photos/fils.jpg',
    silhouette: 'photos/fils-silhouette.png'
  },

  // Joueurs proposés dans « Joueur préféré ».
  // photos : liste d'objets { src, position, detouree }
  //   position : cadrage CSS (ex. '50% 25%' = centré, un peu vers le haut)
  //   detouree : true si l'image a un fond transparent (elle est alors affichée en entier)
  joueurs: {
    alcaraz: {
      nom: 'Carlos Alcaraz',
      court: 'Alcaraz',
      couleurs: ['#C60B1E', '#FFC400'],
      coup: 'Amorti éclair',
      description: 'Inspiré de son joueur préféré : la balle tombe juste derrière le filet et ne rebondit presque pas.',
      photos: [
        { src: 'photos/alcaraz-3.jpg', position: '50% 30%' },
        { src: 'photos/alcaraz-4.jpg', position: '50% 30%' },
        { src: 'photos/alcaraz-1.png', position: '50% 8%', detouree: true },
        { src: 'photos/alcaraz-2.jpg', position: '50% 25%' }
      ]
    }
  },

  // Bordure de la carte selon l'XP : bronze en dessous du palier argent,
  // argent à partir de 66, or à partir de 81, diamant à partir de 92.
  paliers: { argent: 66, or: 81, diamant: 92 },

  // Valeurs de départ (avant la première saisie dans le mode admin).
  depart: {
    prenom: 'Prénom',
    age: 8,
    classement: 'NC',
    matchs: 0,
    victoires: 0,
    tournois: 0,
    joueur: 'alcaraz',
    // Badges affichés sur la photo. couleur : terre, dur, gazon, blanc ou accent
    badges: [
      { texte: 'Terre battue', couleur: 'terre' },
      { texte: 'Fond de court', couleur: 'blanc' },
      { texte: '', couleur: 'accent' }
    ],
    // Caractéristiques (laisser vide pour ne pas les afficher)
    taille: '',        // en centimètres, ex. 132
    main: '',          // 'Droitier' ou 'Gaucher'
    revers: '',        // 'une' ou 'deux' (mains)
    depuis: '',        // année des débuts, ex. 2023
    drapeau: 'FR',     // FR, BE, IT, IE, DE, ES, NL, ou '' pour aucun
    accent: '#D7F34A',
    son: true,
    niveaux: { coupDroit: 5, revers: 5, volee: 5, service: 5, deplacement: 5, mental: 5 }
  }
};
