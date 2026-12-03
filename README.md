# DRIVE · site web

Le site du média DRIVE : https://drivelemedia.fr/

Site statique (HTML, CSS, JavaScript), sans outil à installer, hébergé gratuitement par GitHub Pages. Chaque modification enregistrée sur la branche `main` est en ligne en 1 à 2 minutes.

## Mettre le site à jour

Tout le contenu courant est dans **`contenu.js`** :

- changer l'accroche du haut de page (`accroche`) ;
- gérer les thématiques (`themes`) : toutes présentées de la même façon, dans l'ordre de la liste, chacune avec sa photo ;
- ajouter un épisode (il suffit de l'identifiant de la vidéo YouTube et de sa thématique ; la miniature, le lecteur intégré, les filtres et la rubrique « Invités » se mettent à jour tout seuls) ;
- compléter les lexiques de la section Ressources (`lexique`, un par thématique) ;
- ajouter un article ;
- renseigner les liens YouTube, TikTok, Instagram, LinkedIn et l'adresse de contact (un lien vide est masqué) ;
- présenter l'équipe (`equipe`) : rôle, bio, photo et lien LinkedIn de chacun (le lien n'apparaît que s'il est rempli) ;
- choisir le logo (`vitesse` ou `droit`) et la matière du DRIVE 3D (`chrome` ou `bicolore`).

Depuis le navigateur : ouvrir `contenu.js` sur GitHub, cliquer sur le crayon, modifier, puis « Commit changes ».

## Ajouter un article

1. Dupliquer `articles/qui-fait-quoi.html` sous un nouveau nom.
2. Remplacer le titre, la date et le texte.
3. Ajouter une ligne dans la liste `articles` de `contenu.js`.

## Fichiers

- `index.html` : la page d'accueil (le média, le format, les thématiques, la voiture, épisodes, articles, réseaux, ressources, contact)
- `mentions-legales.html`, `404.html` : mentions légales et page introuvable
- `sitemap.xml`, `robots.txt`, `site.webmanifest` : référencement et icônes
- `style.css` : l'apparence (blanc et bleu nuit, police Archivo)
- `site.js` : affiche le contenu de `contenu.js` (thématiques, épisodes et filtres, lecteur vidéo, invités, lexiques), le menu, les animations au défilement et le formulaire de contact
- `hero3d.js` : le mot DRIVE en 3D (Three.js, police Archivo Expanded Black, penché à 12,4°)
- `voiture.js` : la voiture 3D pilotée par le défilement (chargée quand on s'en approche)
- `reseaux3d.js` : les logos des réseaux en chrome 3D
- `assets/photos/` : les photos (Unsplash, libres de droits), en WebP et JPEG à plusieurs tailles
- `assets/` : logo, favicon, image de partage, glyphes 3D, modèle de la voiture, Three.js
