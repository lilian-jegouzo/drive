/* ============================================================
   CONTENU DU SITE DRIVE
   C'est le seul fichier à modifier pour mettre le site à jour.
   Après chaque modification : enregistrer → le site se met à jour
   tout seul en 1 à 2 minutes.
   ============================================================ */

window.DRIVE = {

  /* Logo : 'vitesse' (D penché) ou 'droit' (D droit) */
  logo: 'vitesse',

  /* Matière du DRIVE 3D en haut de page : 'chrome' ou 'bicolore' (chrome et bleu nuit) */
  matiere: 'chrome',

  /* ACCROCHE du haut de page. Le signe | marque un retour à la ligne.
     Autres pistes : 'Un parcours,|un trajet.'  ·  'Montez,|on vous écoute.' */
  accroche: 'Des parcours,|le temps d’un trajet.',

  /* Liens des réseaux. Laisser '' tant que le compte n'existe pas : le lien est alors masqué. */
  liens: {
    youtube:   'https://www.youtube.com/@DriveLeMedia',
    tiktok:    'https://www.tiktok.com/@drivelemedia',
    instagram: 'https://www.instagram.com/drivelemedia/',
    linkedin:  'https://www.linkedin.com/in/drivelemedia/',
    email:     'drivemedia.contact@gmail.com'
  },

  /* THÉMATIQUES : les univers de DRIVE, dans l'ordre d'affichage, tous présentés de la même façon.
     id      = un mot court sans accent (sert aux filtres et aux adresses, ex. #episodes?theme=tech)
     photo   = la photo en hauteur (en-tête de la page Thématiques), du dossier assets/photos, sans la taille ni l'extension
     bande   = la photo en largeur, en fond du thème sur la page Thématiques (sinon : photo)
     lexique = la photo du thème dans le lexique, différente de la précédente (sinon : bande) */
  themes: [
    { id: 'finance',      nom: 'Finance',      photo: 'assets/photos/marches',    bande: 'assets/photos/bande-finance',      lexique: 'assets/photos/lex-finance',
      phrase: 'La banque, les marchés et l’investissement, expliqués par ceux qui y travaillent.' },
    { id: 'tech',         nom: 'Tech',         photo: 'assets/photos/ordinateur', bande: 'assets/photos/bande-tech',         lexique: 'assets/photos/lex-tech',
      phrase: 'Les logiciels et l’intelligence artificielle, vus par ceux qui les fabriquent.' },
    { id: 'entreprendre', nom: 'Entreprendre', photo: 'assets/photos/equipe',     bande: 'assets/photos/bande-entreprendre', lexique: 'assets/photos/lex-entreprendre',
      phrase: 'Créer son entreprise, la faire grandir, et ce qu’on apprend en chemin.' },
    { id: 'economie',     nom: 'Économie',     photo: 'assets/photos/billets',    bande: 'assets/photos/bande-economie',     lexique: 'assets/photos/lex-economie',
      phrase: 'Comment fonctionne l’économie d’un pays : la croissance, l’emploi, les prix.' },
    { id: 'societe',      nom: 'Société',      photo: 'assets/photos/foule',      bande: 'assets/photos/bande-societe',      lexique: 'assets/photos/lex-societe',
      phrase: 'Le sport, la culture, les médias et l’éducation, racontés par ceux qui en vivent.' }
  ],

  /* ÉPISODES : copier le bloc d'exemple ci-dessous (sans les lignes de commentaire qui l'entourent),
     le plus récent en premier.
     youtube  = l'identifiant de la vidéo, c'est-à-dire ce qui suit "v=" dans le lien
                (https://www.youtube.com/watch?v=AbCdEf12345 → 'AbCdEf12345').
                La miniature est récupérée automatiquement, la vidéo s'ouvre dans le site.
     theme    = l'id d'une thématique ci-dessus ('finance', 'tech', ...)
     portrait = une photo de l'invité dans assets/photos (facultatif, sinon la miniature de la vidéo) */
  episodes: [
    /*
    {
      numero: 1,
      invite: 'Prénom Nom',
      role: 'Trader actions, banque X',
      theme: 'finance',
      titre: 'Le titre de l’épisode',
      date: '2027-01-27',
      duree: '42 min',
      youtube: 'AbCdEf12345',
      resume: 'Deux phrases sur ce qu’on apprend dans l’épisode.',
      portrait: ''
    },
    */
  ],

  /* ARTICLES : chaque article est une page dans le dossier articles/.
     Pour en ajouter un : dupliquer articles/qui-fait-quoi.html, changer le texte,
     puis ajouter une ligne ici. image (facultatif) : une photo du dossier assets/photos,
     sans la taille ni l'extension (ex. 'assets/photos/cotations').
     theme peut rester vide pour un article qui concerne tout le monde : rubrique (facultatif) s'affiche alors à sa place. */
  articles: [
    {
      titre: 'Comment se préparer avant de monter dans DRIVE',
      date: '2026-12-05',
      theme: '',
      rubrique: 'Pour nos invités',
      lien: 'articles/se-preparer.html',
      image: 'assets/photos/arriere',
      chapo: 'Ce qu’il faut préparer, quoi porter, et comment se passe le tournage quand on est l’invité.'
    },
    {
      titre: 'Sales, trading, structuration : qui fait quoi en salle de marché',
      date: '2026-11-24',
      theme: 'finance',
      lien: 'articles/qui-fait-quoi.html',
      image: 'assets/photos/cotations',
      chapo: 'Les trois métiers du front office, expliqués simplement, avant nos premiers épisodes.'
    }
  ],

  /* LEXIQUE (page Ressources) : un lexique par thématique, dans l'ordre d'affichage.
     La recherche de la page Ressources cherche dans tous les lexiques à la fois.
     Chaque ligne : ['Le mot', 'Sa définition.'] */
  lexique: {
    finance: [
      ['Front office', 'Les équipes au contact des clients et du marché : sales, traders, structureurs.'],
      ['Sales', 'Gère la relation avec les clients institutionnels (fonds, assureurs, entreprises) et leur propose des idées et des produits.'],
      ['Trader', 'Cote des prix, prend et couvre des positions, et répond du résultat de son book.'],
      ['Structureur', 'Conçoit des produits sur mesure en assemblant obligations et dérivés pour répondre au besoin d’un client.'],
      ['Quant', 'Construit les modèles de valorisation et les outils de gestion du risque.'],
      ['Dérivé', 'Contrat dont la valeur dépend d’un actif sous-jacent : action, taux, devise, matière première.'],
      ['Option', 'Le droit, sans obligation, d’acheter (call) ou de vendre (put) un actif à un prix fixé à l’avance.'],
      ['Delta', 'De combien bouge le prix d’une option quand le sous-jacent bouge d’une unité.'],
      ['Volatilité implicite', 'L’amplitude de mouvement que le marché anticipe, lue dans le prix des options.'],
      ['Autocall', 'Produit structuré remboursé par anticipation si le sous-jacent dépasse un seuil à une date d’observation. Très répandu en France.'],
      ['Market making', 'Coter en permanence un prix d’achat et un prix de vente, et gagner l’écart entre les deux.'],
      ['P&L', 'Profit and loss : le résultat, gain ou perte, d’une position ou d’un desk.']
    ],
    tech: [
      ['IA générative', 'Des modèles qui produisent du texte, des images ou du code à partir de ce qu’ils ont appris sur d’immenses volumes de données.'],
      ['Cloud', 'Louer à distance de la puissance de calcul et du stockage, sans avoir à acheter ses propres serveurs.'],
      ['SaaS', 'Software as a Service : un logiciel utilisé en ligne et payé par abonnement.'],
      ['Open source', 'Un logiciel dont le code est public : chacun peut le lire, le modifier et le redistribuer selon sa licence.'],
      ['Cybersécurité', 'L’ensemble des moyens qui protègent les systèmes et les données contre les attaques et les fuites.'],
      ['Semi-conducteur', 'Le matériau des puces électroniques et, par extension, l’industrie qui les conçoit et les fabrique.']
    ],
    entreprendre: [
      ['Levée de fonds', 'Ouvrir le capital de son entreprise à des investisseurs, en échange de l’argent qui finance sa croissance.'],
      ['Business angel', 'Un particulier qui investit son propre argent dans une jeune entreprise, souvent avec ses conseils et son réseau.'],
      ['Seed', 'Le premier tour de financement, qui sert à prouver que le produit trouve son marché.'],
      ['Valorisation', 'Le prix estimé de l’entreprise, qui fixe la part du capital cédée lors d’une levée.'],
      ['Burn rate', 'L’argent que l’entreprise dépense chaque mois au-delà de ses recettes.'],
      ['Exit', 'La sortie des investisseurs, par la revente de l’entreprise ou son introduction en Bourse.']
    ],
    economie: [
      ['Inflation', 'La hausse générale et durable des prix, qui réduit le pouvoir d’achat de la monnaie.'],
      ['PIB', 'Produit intérieur brut : la valeur de tout ce qu’un pays produit en un an.'],
      ['Taux directeur', 'Le taux auquel la banque centrale prête aux banques. Il oriente tous les autres taux de l’économie.'],
      ['Politique monétaire', 'Les décisions de la banque centrale sur les taux et la quantité de monnaie, pour tenir l’inflation.'],
      ['Récession', 'Un recul de l’activité. On parle souvent de récession après deux trimestres de baisse du PIB d’affilée.'],
      ['Dette publique', 'Ce que doivent l’État, les collectivités et la Sécurité sociale, souvent exprimé en pourcentage du PIB.']
    ],
    societe: [
      ['Reconversion', 'Changer de métier en cours de carrière, souvent après une formation.'],
      ['Alternance', 'Une formation partagée entre l’école et une entreprise, qui verse un salaire à l’étudiant.'],
      ['Pigiste', 'Un journaliste payé à l’article ou au reportage, qui travaille souvent pour plusieurs médias.'],
      ['Intermittent du spectacle', 'Un artiste ou un technicien employé sur des contrats courts, avec une assurance chômage prévue pour les périodes entre deux contrats.'],
      ['Sportif de haut niveau', 'Un statut accordé par le ministère des Sports, qui permet d’aménager ses études ou son travail autour des entraînements et des compétitions.'],
      ['Association loi 1901', 'Des personnes réunies autour d’un projet sans but lucratif. Beaucoup de clubs de sport et de festivals sont des associations.']
    ]
  },

  /* EXTRAITS (page Réseaux) : les vidéos courtes publiées sur les réseaux, la plus récente en premier.
     La section « Derniers extraits » n'apparaît que lorsqu'il y en a au moins un.
     reseau = 'youtube', 'tiktok', 'instagram' ou 'linkedin'
     lien   = l'adresse de la vidéo
     image  = une image verticale : adresse complète, ou photo du dossier assets/photos (facultatif)
     Exemple : { reseau: 'tiktok', titre: 'Le premier poste de notre invité', date: '2027-01-28', lien: 'https://www.tiktok.com/@drivelemedia/video/...', image: '' }, */
  extraits: [
  ],

  /* L'ÉQUIPE (section « Qui sommes-nous » et fiches de la voiture)
     photo    = une photo carrée du dossier assets/photos, sans la taille ni l'extension
     linkedin = l'adresse complète du profil : un clic sur la carte y mène */
  equipe: [
    {
      nom: 'Lilian Jégouzo',
      role: 'Co-fondateur · au volant',
      bio: 'Étudiant en master à ESCP Business School, spécialité finance de marché.',
      photo: 'assets/photos/lilian',
      linkedin: 'https://www.linkedin.com/in/lilian-j%C3%A9gouzo-9197ab2bb/'
    },
    {
      nom: 'Raphaël Chouraqui',
      role: 'Co-fondateur · à l’interview',
      bio: 'En master à ESCP Business School, il étudie la finance de marché.',
      photo: 'assets/photos/raphael',
      linkedin: 'https://www.linkedin.com/in/rapha%C3%ABl-chouraqui/'
    }
  ]
};
