# DRIVE · site web

Le site du média DRIVE : https://drivelemedia.fr/

Site statique (HTML, CSS, JavaScript), sans outil à installer, hébergé gratuitement par GitHub Pages. Chaque modification enregistrée sur la branche `main` est en ligne en 1 à 2 minutes.

## Mettre le site à jour

Tout le contenu courant est dans **`contenu.js`** :

- changer l'accroche du haut de page (`accroche`) ;
- gérer les thématiques (`themes`) : toutes présentées de la même façon, dans l'ordre de la liste, chacune avec sa photo ;
- ajouter un épisode (il suffit de l'identifiant de la vidéo YouTube et de sa thématique ; la miniature, le lecteur intégré, les filtres et la rubrique « Invités » se mettent à jour tout seuls) ;
- compléter les lexiques de la page Ressources (`lexique`, un par thématique, avec une recherche dans tous les lexiques) ;
- ajouter les derniers extraits publiés sur les réseaux (`extraits`) : la section apparaît sur la page Réseaux dès qu'il y en a un ;
- ajouter un article ;
- renseigner les liens YouTube, TikTok, Instagram, LinkedIn et l'adresse de contact (un lien vide est masqué) ;
- présenter l'équipe (`equipe`) : rôle, bio, photo et lien LinkedIn de chacun (le lien n'apparaît que s'il est rempli) ;
- choisir le logo (`vitesse` ou `droit`) et la matière du DRIVE 3D (`chrome` ou `bicolore`).

Depuis le navigateur : ouvrir `contenu.js` sur GitHub, cliquer sur le crayon, modifier, puis « Commit changes ».

## Ajouter un article

1. Dupliquer `articles/qui-fait-quoi.html` sous un nouveau nom.
2. Remplacer le titre, la date et le texte.
3. Ajouter une ligne dans la liste `articles` de `contenu.js`.

## Menu et pied de page

La barre du haut (avec ses onglets), le menu du téléphone, le pied de page, la bande « Suivez DRIVE » et la section contact « Vous souhaitez monter à l’arrière ? » sont les mêmes sur toutes les pages. Ils sont recopiés dans chaque page entre des repères (`debut:barre`, `debut:pied`, `debut:reseaux`, `debut:contact`) : pour changer un lien, il faut le changer dans chaque page.

## Fichiers

- `index.html` : la page d'accueil, à faire défiler (le DRIVE 3D, le média, le format, la voiture, puis cinq cartes vers les autres pages)
- `thematiques.html` : les cinq thématiques
- `equipe.html` : Qui sommes-nous ?
- `episodes.html` : tous les épisodes, avec les filtres par thématique et les invités
- `ressources.html` : les articles et le lexique
- `reseaux.html` : une grande carte par réseau (YouTube, TikTok, Instagram, LinkedIn) et les derniers extraits
- `articles/` : une page par article
- `mentions-legales.html`, `404.html` : mentions légales et page introuvable
- `sitemap.xml`, `robots.txt`, `site.webmanifest` : référencement et icônes
- `style.css` : l'apparence (blanc et bleu nuit, police Archivo)
- `site.js` : affiche le contenu de `contenu.js` (thématiques, épisodes et filtres, lecteur vidéo, invités, lexiques), le menu, les animations au défilement et le formulaire de contact
- `hero3d.js` : le mot DRIVE en 3D (Three.js, police Archivo Expanded Black, penché à 12,4°)
- `voiture.js` : la voiture 3D pilotée par le défilement (chargée quand on s'en approche)
- `reseaux3d.js` : les logos des réseaux en 3D (laqués, couleurs d'origine)
- `page3d.js` : l'objet 3D du haut des pages Épisodes (écran et bouton de lecture), Thématiques (poteau indicateur), Ressources (fiches) et Réseaux (téléphone) ; une image fixe (`assets/photos/objet-*.webp`) le remplace si la 3D ne démarre pas
- `assets/photos/` : les photos (Unsplash, libres de droits), en WebP et JPEG à plusieurs tailles
- `assets/` : logo, favicon, image de partage, glyphes 3D, modèle de la voiture, Three.js
