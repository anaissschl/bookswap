# BookSwap · Web et mobile

BookSwap permet de consulter les livres proposés à l’échange, de les rechercher par titre ou auteur et d’ajouter une annonce avec une photo facultative. L’application affiche aussi une localisation approximative dans le menu, avec l’autorisation de l’utilisateur.

Le dépôt contient deux interfaces. `frontend/` est le site React, Bootstrap et Vite. `frontend-mobile/` est l’application React Native et Expo pour Android et iOS. Elle peut également s’ouvrir dans un navigateur pour tester ses écrans. Les deux interfaces utilisent l’API Express de `server/` et le même catalogue de démonstration. Un livre ajouté depuis l’une devient visible dans l’autre au prochain chargement du catalogue.

Pour lancer aussi l’application mobile, utiliser ces commandes dans un troisième terminal à la racine, pendant qu’Express tourne.

```sh
npm ci --prefix frontend-mobile
npm start --prefix frontend-mobile
```

Pour un téléphone physique, renseigner l’adresse locale du PC dans `frontend-mobile/.env.local`, puis scanner le QR code Expo avec un appareil connecté au même réseau. Le guide mobile explique la configuration, la structure Expo et les commandes de validation. [Guide React Native](frontend-mobile/README.md)

Les sections suivantes détaillent surtout l’interface Vite et son lien avec l’API commune.

## 1. Lancer le projet

Utiliser Node.js 22.13 ou une version LTS compatible plus récente. Ouvrir deux terminaux à la racine du projet.

**Terminal 1 · API Express**

```sh
npm ci
npm start
```

`npm start` exécute `node server/server.js`. L’API écoute sur le port 3000.

**Terminal 2 · Interface Vite**

```sh
cd frontend
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Vite, généralement `http://localhost:5173`. Une fois les dépendances installées, il suffit de relancer les deux serveurs. Pour vérifier le code, exécuter `npm run lint` dans `frontend`. Pour compiler l’interface, y exécuter `npm run build`. Le résultat se trouve dans `frontend/dist`. `npm run preview` permet de consulter cette version en local pendant que l’API tourne.

## 2. Qui fait quoi dans l’application

| Outil | Rôle dans BookSwap |
| --- | --- |
| HTML et JSX | Décrivent la structure de la page avec des éléments comme `nav`, `section`, `form` et `article`. |
| React | Met à jour l’écran quand la recherche, les livres ou l’état du formulaire changent. |
| Bootstrap | Fournit les classes de grille, de typographie, d’espacement et de composants. Ses modules JavaScript ouvrent le menu et la fenêtre de partage. |
| Sass et SCSS | Sass compile le fichier SCSS, qui personnalise Bootstrap et contient les règles propres au projet. |
| Vite | Sert l’interface en développement, compile le JSX et le SCSS, puis transmet les appels `/api` à Express grâce au proxy. |
| Express et Multer | Express traite l’URL `POST /api/books`. Multer lit les champs et la photo envoyés ensemble dans le formulaire. |

À l’ouverture, le navigateur charge `frontend/index.html`, qui contient `<div id="root"></div>`. `main.jsx` charge `custom.scss`, puis monte `App` dans cet élément avec `createRoot(...).render(...)`. `App` affiche la navigation, le catalogue et le formulaire de partage.

```mermaid
flowchart LR
    navigateur["Navigateur · React et Bootstrap"] <-->|"Requête /api/books et réponse JSON"| vite["Proxy Vite"]
    vite <-->|"Port 3000"| express["API Express et Multer"]
    navigateur <-->|"Coordonnées et libellé"| localisation["Service de localisation"]
```

## 3. Retrouver les fichiers

| Fichier | À repérer |
| --- | --- |
| [`frontend/index.html`](frontend/index.html) | Le titre de l’onglet, la langue française, la balise `viewport` pour les écrans mobiles et le point de montage de React. |
| [`frontend/src/main.jsx`](frontend/src/main.jsx) | Le chargement des styles et le démarrage de React. |
| [`frontend/src/App.jsx`](frontend/src/App.jsx) | L’état du catalogue et de la recherche, le filtrage ainsi que l’ajout d’une annonce. |
| [`shared/books.json`](shared/books.json) | Les six livres de démonstration qui initialisent Express et restent disponibles comme solution de repli dans Vite. |
| [`frontend/src/components/books/BookGrid.jsx`](frontend/src/components/books/BookGrid.jsx) | La grille Bootstrap, la boucle sur les livres et le message quand aucun livre ne correspond. |
| [`frontend/src/components/books/BookCard.jsx`](frontend/src/components/books/BookCard.jsx) | La couverture, le titre, l’auteur et la description d’un livre. |
| [`frontend/src/components/layout/Navbar.jsx`](frontend/src/components/layout/Navbar.jsx) | Le lien vers le catalogue et le menu repliable Bootstrap. |
| [`frontend/src/components/layout/SearchBar.jsx`](frontend/src/components/layout/SearchBar.jsx) | Le champ de recherche relié à l’état React. |
| [`frontend/src/components/layout/LocationItem.jsx`](frontend/src/components/layout/LocationItem.jsx) | L’affichage de la localisation, du chargement ou de l’indisponibilité. |
| [`frontend/src/components/share/ShareModal.jsx`](frontend/src/components/share/ShareModal.jsx) | La fenêtre, les champs, la soumission et les messages d’erreur. |
| [`frontend/src/components/share/CameraCapture.jsx`](frontend/src/components/share/CameraCapture.jsx) | Les boutons de la caméra, l’aperçu vidéo et la photo capturée. |
| [`frontend/src/hooks/useCamera.js`](frontend/src/hooks/useCamera.js) | L’accès à la caméra, la capture, la conversion en fichier et l’arrêt du flux. |
| [`frontend/src/hooks/useLocation.js`](frontend/src/hooks/useLocation.js) | La géolocalisation et son cache dans le navigateur. |
| [`frontend/src/utils/text.js`](frontend/src/utils/text.js) | La préparation du texte avant comparaison. |
| [`frontend/src/styles/custom.scss`](frontend/src/styles/custom.scss) | Les variables Bootstrap personnalisées et les deux classes du projet. |
| [`frontend/vite.config.js`](frontend/vite.config.js) | Le plugin React, la configuration du compilateur SCSS et le proxy API. |
| [`server/server.js`](server/server.js) | Le catalogue partagé, la réception du formulaire, la validation côté serveur et les réponses JSON. |
| [`package.json`](package.json) et [`frontend/package.json`](frontend/package.json) | Les scripts et les dépendances de l’API et de l’interface. Les fichiers `package-lock.json` fixent les versions installées par `npm ci`. |

## 4. Catalogue et recherche

1. Dans `App`, `useState(initialBooks)` initialise la liste `books`. Au montage, une requête `GET /api/books` récupère le catalogue partagé. `useState('')` initialise `query`, le texte de recherche.
2. Le champ de `SearchBar` reçoit `value={query}`. À chaque saisie, `onChange` transmet la nouvelle valeur à `setQuery`, passée par la prop `onQueryChange`. Le formulaire annule son envoi par défaut pour que la touche Entrée laisse la page ouverte.
3. `normalizeSearchText` sépare les lettres et les accents avec `normalize('NFD')`, retire les marques d’accent, convertit en minuscules et enlève les espaces en début et fin de chaîne. La requête `ETRANGER` peut donc retrouver `L’Étranger`.
4. `App` applique `filter` sur `books`. Pour chaque livre, il compare la requête normalisée au titre et à l’auteur réunis avec `includes`. Quand le champ est vide, la comparaison retient tous les livres.
5. `BookGrid` reçoit `filteredBooks` et crée une carte par livre avec `map`. `key={book.id}` permet à React d’identifier chaque élément de la liste. Quand aucun livre ne correspond, un message s’affiche à la place de la grille.

Une **prop** passe une donnée ou une fonction du parent à l’enfant. Ici, `App` fournit les livres à `BookGrid` et celui-ci fournit un objet `book` à chaque `BookCard`. Un **état** est une valeur conservée par React entre deux affichages. Une **ref** donne accès à un élément du navigateur, comme le formulaire ou le canevas, sans déclencher un nouvel affichage quand elle change.

## 5. Partage d’un livre

### Du bouton à la requête

1. Le bouton « Partager un livre » a `data-bs-toggle="modal"` et `data-bs-target="#partage"`. Le module Bootstrap Modal cible l’élément `id="partage"` et gère l’ouverture, le fond, la touche Échap et le retour du focus vers le bouton.
2. Le formulaire contient le titre, l’auteur, l’état, l’année et la description. `required` rend les deux premiers champs obligatoires. Les limites `min` et `max` encadrent l’année si elle est renseignée. Chaque `label` est associé au champ par `htmlFor` et `id`.
3. `handleSubmit` bloque le rechargement avec `preventDefault()`. Il prépare `FormData` à partir des attributs `name` et ajoute éventuellement le fichier JPEG sous le nom `cover`.
4. `fetch('/api/books', { method: 'POST', body: formData })` envoie la requête. Le navigateur construit l’en-tête `multipart/form-data` avec le séparateur des champs. Vite transmet la requête au port 3000.
5. Pendant l’envoi, `submitting` désactive les champs et les boutons de la fenêtre. Un écouteur temporaire sur `hide.bs.modal` empêche aussi sa fermeture pendant la requête.

### Du serveur à la carte

1. `upload.single('cover')` permet à Multer de placer les champs dans `req.body` et la photo dans `req.file`. Le fichier reste en mémoire pendant le traitement et sa taille est limitée à 5 Mio.
2. Le serveur vérifie le titre, l’auteur et l’année si elle est indiquée. Un formulaire invalide reçoit un statut HTTP 400. Une photo au-delà de 5 Mio reçoit un statut HTTP 413. Au succès, Express conserve le livre en mémoire et renvoie `status: 'Success'` et l’objet `book`. L’image est une URL de données en base64 quand une photo est jointe, ou un lien de remplacement. La carte affiche le titre, l’auteur, la description et l’image.
3. `handleBookShared` insère le livre en tête de liste et retire un éventuel doublon par identifiant. La recherche est vidée pour que la nouvelle carte soit visible. Un message confirme l’ajout.
4. À la fermeture, l’événement `hidden.bs.modal` déclenche `resetForm`, qui vide les champs, efface l’erreur et réinitialise la caméra. En cas d’erreur d’envoi, la fenêtre reste ouverte avec les champs remplis pour permettre une nouvelle tentative.

Le catalogue est conservé en mémoire dans Express. Un rafraîchissement de la page récupère le catalogue courant. Un redémarrage du serveur revient aux six livres de démonstration. Les images de remplacement dépendent de la connexion à leur hébergeur.

## 6. Caméra et localisation

**Caméra.** `useCamera` regroupe la logique utilisée par `CameraCapture` et `ShareModal`. La caméra nécessite l’autorisation du navigateur et un contexte adapté, comme `localhost` ou HTTPS.

| Fonction | Rôle |
| --- | --- |
| `open` | Appelle `getUserMedia`, demande de préférence la caméra arrière et branche le flux sur `video.srcObject`. L’état passe de `idle` à `opening`, puis à `video` si l’autorisation est accordée. |
| `capture` | Lit les dimensions de la vidéo, copie l’image dans le `canvas` et passe à l’état `photo`. |
| `getBlob` | Transforme le contenu du `canvas` en un fichier JPEG que `FormData` peut envoyer. |
| `stop` et `reset` | Arrêtent les pistes vidéo. `reset` revient à `idle` et efface l’erreur. Si l’autorisation de la caméra arrive après la fermeture, le numéro de demande a changé et le flux reçu est arrêté aussitôt. |

**Localisation.** `useLocation` appelle `getCachedLocation` pour lire `userLocation` dans `localStorage`. Le cache contient le libellé et la date et reste valable 24 heures. Sinon, `getPosition` interroge `navigator.geolocation`. Le navigateur envoie les coordonnées à BigDataCloud pour obtenir une région et un pays. `saveLocation` conserve le libellé obtenu et `LocationItem` l’affiche. Si la permission est refusée ou si l’appel échoue, le menu affiche « Position indisponible ». La consultation du catalogue et le partage restent accessibles.

## 7. Style et personnalisation SCSS

Dans le JSX, `className` est la syntaxe de l’attribut HTML `class`. Par exemple, `<button className="btn btn-primary">` reçoit le style des deux classes Bootstrap. Le composant React est la fonction qui contient ce bouton. Pour le menu, l’interface utilise donc les balises `nav`, `button` et `ul` avec leurs classes Bootstrap. Le même principe s’applique aux cartes et au formulaire.

`custom.scss` charge les sources SCSS de Bootstrap avec `@use "bootstrap/scss/bootstrap" with (...)`. Le bloc `with` donne de nouvelles valeurs aux variables configurables **avant** la génération des classes.

| Variable | Effet visible |
| --- | --- |
| `$primary` | Vert foncé du bandeau, de `text-primary` et du bouton principal. |
| `$warning` | Ambre du bouton « Partager un livre » qui utilise `btn-warning`. |
| `$body-bg` et `$body-color` | Fond crème et texte foncé de la page. |
| `$headings-font-family` et `$headings-font-weight` | Titres en Georgia et en gras. |
| `$border-color`, `$card-bg`, `$input-bg`, `$input-border-color`, `$modal-content-bg` | Aspect des bordures, des cartes, des champs et de la fenêtre. |

Les espacements, les arrondis, les couleurs utilitaires et l’alignement viennent de classes comme `gap-3`, `p-4`, `rounded-2`, `bg-white` et `align-items-start`. Le fichier SCSS ajoute deux règles propres au projet.

- `.book-cover` fixe la largeur de la vignette à `5rem` et son ratio à `2 / 3`. `object-fit-cover` permet à l’image de remplir cette zone.
- `.camera-preview` limite la hauteur de l’aperçu à la moitié de la hauteur de l’écran. `w-100` utilise la largeur disponible et `object-fit-contain` garde l’image entière visible.

Pour modifier la couleur principale, changer `$primary` dans `custom.scss`. Vite recompile cette configuration et les classes concernées prennent la nouvelle couleur.

## 8. Adaptation aux écrans avec Bootstrap

Bootstrap suit une approche **mobile d’abord**. Une classe sans suffixe s’applique à la base et une classe avec suffixe prend effet à partir de son seuil. Les seuils utilisés ici sont `sm` à 576 px, `md` à 768 px et `lg` à 992 px. Le conteneur suit aussi les largeurs Bootstrap aux seuils `xl` à 1 200 px et `xxl` à 1 400 px.

| Zone | Classes Bootstrap | Adaptation |
| --- | --- | --- |
| Contenu de la page | `container`, `py-4 py-lg-5` | Contenu centré avec marges automatiques et plus d’espace vertical dès `lg`. |
| Navigation | `navbar-expand-md`, `collapse navbar-collapse` | Le bouton donne accès au menu sous 768 px. Le menu s’affiche dans la barre dès 768 px. |
| Bandeau | `col-lg`, `col-lg-auto`, `d-grid d-sm-block`, `p-4 p-md-5` | Le bouton occupe sa ligne sur petit écran puis retrouve sa largeur naturelle à `sm`. Dès `lg`, il se place à droite du texte. |
| Recherche | `col-md`, `col-md-6 col-lg-5` | Le champ passe sous le titre sur mobile. À partir de `md`, il se place à côté du titre. |
| Catalogue | `row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3` | Une carte par ligne sur mobile, deux dès 768 px et trois dès 992 px. |
| Formulaire | `row g-3`, `col-md-6`, `col-12` | Les champs courts sont empilés sur mobile et regroupés par deux dès `md`. La description et la caméra occupent toute la largeur. |
| Fenêtre de partage | `modal-dialog modal-lg modal-dialog-scrollable` | La largeur est gérée par Bootstrap. Le contenu peut défiler si l’écran est bas. |

Exemple à expliquer à l’oral. Pour afficher trois cartes seulement à partir d’un écran de 1 200 px, remplacer `row-cols-lg-3` par `row-cols-xl-3` dans `BookGrid.jsx`. Bootstrap applique alors une colonne en dessous de `md`, deux entre `md` et `xl`, puis trois.

## 9. Démonstration devant le professeur

1. Ouvrir le catalogue, saisir `ETRANGER`, puis saisir un titre inconnu pour montrer le filtrage et le résultat vide.
2. Réduire la largeur du navigateur à 375 px, puis tester 768 px et 992 px pour expliquer la grille et le menu.
3. Ouvrir le partage sur mobile et sur un écran large pour montrer le passage des champs empilés aux deux colonnes.
4. Proposer un livre sans photo. Expliquer le passage de `FormData` à Express et montrer la nouvelle carte en tête de liste.
5. Tester la caméra si elle est disponible, prendre une photo et montrer l’aperçu. Expliquer le trajet `video` → `canvas` → fichier JPEG.
6. Ouvrir `custom.scss` et relier `$primary` à `bg-primary` ou `btn-primary`. Montrer ensuite comment les suffixes de grille règlent la largeur selon l’écran.
