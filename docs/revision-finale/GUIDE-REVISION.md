# Guide de révision · BookSwap

## 1. Présentation générale du projet

BookSwap présente des livres à échanger. On peut filtrer le catalogue par titre ou par auteur et proposer un livre avec une couverture facultative prise à la caméra. Quand le serveur accepte le partage, le livre apparaît dans le catalogue de la page. La navigation affiche aussi une région et un pays si le navigateur et le service de géocodage fournissent cette information.

| Technologie | Rôle dans BookSwap |
| --- | --- |
| React et React DOM | Décrire l’interface en JSX, gérer les données et les événements, appliquer les changements au DOM. |
| Bootstrap | Fournir la grille, les utilitaires et l’apparence des composants. Ses modules Collapse et Modal gèrent les interactions correspondantes. |
| Sass (Dart Sass) et SCSS | Configurer Bootstrap avant la génération du CSS et décrire les quelques effets visuels propres au projet. |
| Vite | Servir le frontend pendant le développement, actualiser les modules modifiés et produire le build statique. |
| Node.js, npm, Express et Multer | Installer les dépendances, exécuter l’API, recevoir et lire le formulaire et sa pièce jointe. |
| API du navigateur et BigDataCloud | Obtenir les coordonnées et le flux caméra, traiter la photo, conserver des données locales et convertir les coordonnées en libellé. |

```mermaid
flowchart LR
    User[Utilisateur] --> Browser[Navigateur et React]
    Sass[Bootstrap et SCSS] --> Vite[Vite]
    Vite --> Browser
    Browser -->|POST /api/books via Vite en dev| Express[Express et Multer]
    Express -->|JSON avec le livre| Browser
    Browser -->|Coordonnées fournies par le navigateur| Geo[BigDataCloud]
    Browser --> Store[localStorage]
    Device[Caméra] --> Browser
```

## 2. Architecture des fichiers

Les entrées principales et les fichiers versionnés utiles à la révision apparaissent ci-dessous. npm crée les dossiers `node_modules` et Vite génère `frontend/dist`.

```text
bookswap/
├── README.md
├── package.json / package-lock.json
├── server/
│   └── server.js
├── frontend/
│   ├── README.md
│   ├── package.json / package-lock.json
│   ├── index.html
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── public/favicon.svg
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       │   ├── layout/     Navbar.jsx, SearchBar.jsx, LocationItem.jsx
│       │   ├── books/      BookGrid.jsx, BookCard.jsx, EmptyResults.jsx
│       │   └── share/      ShareButton.jsx, ShareModal.jsx, CameraCapture.jsx
│       ├── data/books.js
│       ├── hooks/          useCamera.js, useLocation.js
│       ├── scss/           main.scss, _variables.scss, _layout.scss, _components.scss
│       └── utils/text.js
└── docs/
    ├── README.md
    ├── ancienne-version/
    ├── migration-react/
    └── revision-finale/
```

| Fichier | Contenu, interactions et intérêt |
| --- | --- |
| `package.json` et `package-lock.json` à la racine | Déclarent et verrouillent Express et Multer. `npm start` lance `server/server.js`. |
| `frontend/package.json` et `frontend/package-lock.json` | Déclarent et verrouillent les dépendances du navigateur et de l’outillage. Les scripts `dev`, `build`, `preview` et `lint` s’exécutent ici. |
| `frontend/index.html` | Document HTML initial, en français, avec la balise viewport, le titre, le favicon et le nœud `root`. Charge `main.jsx` comme module. |
| `frontend/vite.config.js` | Active le plugin React, configure les diagnostics Sass et relaie `/api` vers `localhost:3000` en développement. |
| `frontend/eslint.config.js` | Déclare les règles JavaScript et React Hooks, les vérifications liées à React Refresh et les globales du navigateur. Ignore `dist`. |
| `frontend/public/favicon.svg` | Icône servie comme ressource publique. Le navigateur la récupère via le lien de `index.html`. |
| `src/main.jsx` | Charge Poppins, `scss/main.scss` et Collapse. Démarre React avec `createRoot` et rend `App` dans `StrictMode`. |
| `src/App.jsx` | `App()` possède `books`, `query` et `message`. Calcule le filtre, passe les valeurs aux composants et fournit `handleBookShared` à `ShareModal`. |
| `components/layout/Navbar.jsx` | `Navbar({ query, onQueryChange })` compose la marque, le menu Collapse, `SearchBar` et `LocationItem`. |
| `components/layout/SearchBar.jsx` | `SearchBar({ query, onQueryChange })` propage la frappe au parent. `handleSubmit(event)` empêche la navigation déclenchée par la soumission. |
| `components/layout/LocationItem.jsx` | `LocationItem()` appelle `useLocation()` et rend son état dans un élément annoncé par `aria-live`. |
| `components/books/BookGrid.jsx` | `BookGrid({ books })` choisit `EmptyResults` ou crée une colonne par livre. Réutilise `BookCard`. |
| `components/books/BookCard.jsx` | `BookCard({ book })` affiche l’image, le titre, l’auteur et la description. La grille positionne les cartes. |
| `components/books/EmptyResults.jsx` | `EmptyResults()` fournit un message de statut quand le filtre renvoie une liste vide. |
| `components/share/ShareButton.jsx` | `ShareButton()` produit le bouton qui désigne la modale avec les attributs `data-bs-*`. |
| `components/share/ShareModal.jsx` | `ShareModal({ onSuccess })` associe les événements Bootstrap au formulaire et à `useCamera`. `saveCover(canvas)` écrit la photo. `handleSubmit(event)` envoie le formulaire et appelle `onSuccess(book)`. |
| `components/share/CameraCapture.jsx` | `CameraCapture({ camera, disabled })` rend les contrôles, rattache les références au canvas et à la vidéo et réagit à l’état du hook. |
| `data/books.js` | Exporte six objets initiaux `{ id, title, author, description, image }`. `App` s’en sert pour initialiser l’état. |
| `utils/text.js` | Exporte `normalizeSearchText(text)`. Les comparaisons de recherche partagent la même règle pour la requête et les livres. |
| `hooks/useLocation.js` | `useLocation()` expose `{ label, loading }`. Les fonctions internes `getCachedLocation`, `saveLocation` et `getPosition` isolent le stockage et les interactions avec le navigateur. |
| `hooks/useCamera.js` | `useCamera({ onCapture })` possède les références vidéo, canvas et flux. Expose les états et actions d’ouverture, de capture, d’arrêt, de remise à zéro et d’export JPEG. |
| `scss/main.scss` | Point d’entrée qui assemble les sources Bootstrap, ajuste les maps, puis charge les partials du projet. |
| `scss/_variables.scss` | Définit la palette, les polices, les valeurs des composants et les paramètres visuels. |
| `scss/_layout.scss` | Règle le lettrage de la marque et la largeur maximale de la recherche à partir de `md`. |
| `scss/_components.scss` | Détermine les dimensions de couverture, l’interligne des titres et les effets de survol et d’ombre. |
| `server/server.js` | Crée Express, configure Multer, déclare `POST /api/books`, traite les erreurs et écoute sur le port 3000. |

## 3. Fonctionnement et exécution de l’application

Node.js exécute JavaScript hors du navigateur. Il fait tourner Express et les outils de développement. npm installe les dépendances et exécute les scripts de chaque `package.json`. `npm ci` se base sur le verrou de versions existant. Node.js 22.13 ou supérieur sur la branche 22 satisfait les contraintes de Vite et d’ESLint du projet. La validation a utilisé Node.js 22.23.4.

| Commande depuis la racine | Résultat |
| --- | --- |
| `npm ci` | Installe les dépendances de l’API. |
| `npm ci --prefix frontend` | Installe React, Bootstrap, Sass, Vite et les dépendances du frontend. |
| `npm start` | Exécute `node server/server.js` et démarre l’API sur `http://localhost:3000`. |
| `npm run dev --prefix frontend` | Démarre Vite. Ouvrir l’adresse affichée, normalement `http://localhost:5173`. |
| `npm run lint --prefix frontend` | Vérifie le code JavaScript et JSX avec ESLint. |
| `npm test` et `npm test --prefix frontend` | npm signale `Missing script: "test"` dans les deux dossiers. Le dépôt ne contient aucune suite déclarée. |
| `npm run build --prefix frontend` | Produit `frontend/dist/` avec une page HTML et des fichiers JS, CSS, polices et ressources. |
| `npm run preview --prefix frontend` | Sert localement le dernier build pour une vérification avant déploiement. |

1. Le navigateur demande `/` à Vite. `index.html` lui donne le conteneur `<div id="root"></div>` et charge `/src/main.jsx` avec `type="module"`.
2. Vite transforme les fichiers JSX en JavaScript exécutable et résout les imports de modules. En développement, le plugin React permet de rafraîchir rapidement les composants après une modification.
3. L’import de `scss/main.scss` indique à Vite de faire intervenir Dart Sass. Sass évalue les variables, maps, boucles et mixins pour produire du CSS. Le navigateur reçoit ce CSS et les polices Poppins.
4. `createRoot` donne à React la responsabilité du contenu du nœud `root`. Le premier rendu construit `App` et ses composants. Le catalogue vient de `books.js`. Ensuite, les effets connectent les écouteurs et lancent la localisation si besoin.
5. Quand le frontend envoie `fetch('/api/books', ...)`, le navigateur parle à la même origine que la page. Vite relaie la requête vers Express en développement. Un déploiement qui sert seulement `dist/` doit aussi exposer `/api/books` à la même origine, par exemple via un proxy de production. `server/server.js` fournit l’API et aucun service de fichiers statiques.

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`StrictMode` effectue des vérifications supplémentaires en développement. Il peut rejouer le cycle installation et nettoyage des effets. C’est une raison de rendre les nettoyages robustes et les initialisations dépourvues d’effets de bord. La caméra et la géolocalisation exigent un contexte sécurisé. `localhost` permet de tester localement. Pour une démonstration sur téléphone via le réseau, servir l’interface en HTTPS. [Vite, fonctionnalités](https://vite.dev/guide/features) · [MDN, contexte sécurisé et caméra](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

## 4. Compréhension de React

**Composant fonctionnel.** Une fonction qui reçoit des props et renvoie des éléments React. `BookCard({ book })` traduit un objet en interface. `LocationItem()` lit les valeurs fournies par un hook. Les noms avec une majuscule permettent à JSX de reconnaître les composants.

**JSX et `className`.** JSX mêle balises et expressions JavaScript. Dans `<h3 className="card-title h5">{book.title}</h3>`, les accolades insèrent le titre et `className` devient l’attribut HTML `class`. React choisit les éléments et classes. Le navigateur calcule leur présentation à partir du CSS compilé.

**Props et `children`.** Une prop est une entrée d’un composant, reçue comme propriété de son unique argument. Dans `<Navbar query={query} onQueryChange={setQuery} />`, `query` descend comme valeur et `onQueryChange` descend comme fonction que l’enfant peut appeler. `children` désigne le contenu situé entre les balises d’un composant, comme `<App />` à l’intérieur de `<StrictMode>`. Les composants BookSwap utilisent ici des props nommées pour leurs données et leurs actions.

**`useState`.** Le hook renvoie une valeur persistante entre deux rendus et sa fonction de mise à jour. Les états `books`, `query` et `message` appartiennent à `App`. La forme fonctionnelle ci-dessous reçoit la liste la plus récente, construit une nouvelle liste et la communique à React.

```jsx
const [books, setBooks] = useState(initialBooks);
const [query, setQuery] = useState('');
const [message, setMessage] = useState('');

const handleBookShared = (newBook) => {
  setBooks((current) => [newBook, ...current]); // en tête de liste
  setMessage('Livre partagé avec succès !');
};
```

**`useEffect`.** Un effet synchronise React avec un système externe après le rendu. Dans `useCamera`, l’effet ci-dessous attache un objet `MediaStream` à une propriété du DOM une fois la vidéo accessible. Dans `ShareModal`, un autre effet enregistre les écouteurs de la modale et retourne leur nettoyage. Les dépendances déclenchent la resynchronisation quand leur valeur change.

```js
useEffect(() => {
  if (isOpen && videoRef.current && streamRef.current) {
    videoRef.current.srcObject = streamRef.current;
  }
}, [isOpen]);
```

**`useRef`.** Une référence garde un objet stable avec une propriété `.current` modifiable sans demander de nouveau rendu. `videoRef` et `canvasRef` pointent vers des nœuds. `streamRef` contient un flux. `submittingRef` protège immédiatement contre deux soumissions successives, pendant que `submitting` pilote le rendu des boutons.

**`useCallback`.** Mémorise l’identité d’une fonction tant que ses dépendances gardent les mêmes valeurs. `const stop = useCallback(() => { … }, [release])` stabilise l’action utilisée dans l’effet d’abonnement de `ShareModal`. Lorsque `release` change, React produit une fonction `stop` cohérente avec la nouvelle dépendance.

**Hooks personnalisés.** Une fonction dont le nom commence par `use` peut composer d’autres hooks. `useLocation()` concentre le cache et les appels asynchrones. `useCamera({ onCapture })` expose les références, les actions et les états dont le rendu a besoin. Chaque appel possède ses propres états.

**Rendu conditionnel et événements.** `if (books.length === 0) return <EmptyResults />` sélectionne un écran. `{error && <div className="alert alert-danger" role="alert">{error}</div>}` affiche une alerte quand une chaîne existe. `onChange`, `onClick`, `onCanPlay` et `onSubmit` reçoivent des fonctions que React appelle au moment de l’événement.

**Communication parent-enfant.** `App` transmet à `BookGrid` la liste déjà filtrée. `BookGrid` transmet un livre à chaque `BookCard`. Lors d’un partage, `ShareModal` appelle la fonction `onSuccess(result.book)` reçue d’`App`. React recalcule ensuite les données dérivées et rend le nouvel état.

**Références impératives.** Les références sont attachées à des éléments DOM dans le composant qui en a besoin. Le code final utilise `useRef` et les API DOM, sans `forwardRef` ni `useImperativeHandle`.

## 5. Fonctionnalités de BookSwap

### 5.1 Navigation et menu responsive

`Navbar({ query, onQueryChange })` renvoie une navigation JSX et transmet ces deux props à `SearchBar`. Il n’a aucun état React de menu. `main.jsx` importe `bootstrap/js/dist/collapse`. Le bouton envoie une commande de bascule à l’élément `#menu` et Bootstrap met à jour `aria-expanded` et la classe `show`. Dès `md`, `navbar-expand-md` affiche le contenu et masque le bouton. Les liens `href="#"` restent des entrées de navigation sans écran dédié. Cette interaction locale ne dépend d’aucune requête HTTP.

```jsx
data-bs-toggle="collapse"
data-bs-target="#menu"
aria-controls="menu"
aria-expanded="false"
```

### 5.2 Catalogue de livres

Le catalogue affiche la liste en mémoire. `App()` initialise `books` avec le tableau de `data/books.js`. Il transmet `filteredBooks` à `BookGrid({ books })`, qui renvoie une rangée avec une colonne par `id`. `BookCard({ book })` restitue chaque objet. `EmptyResults()` fournit un message accessible pour une liste vide. Les couvertures initiales sont chargées depuis `placehold.co`. En cas d’échec d’image, l’attribut `alt={book.title}` fournit le texte alternatif.

```jsx
{books.map((book) => (
  <div key={book.id} className="col">
    <BookCard book={book} />
  </div>
))}
```

### 5.3 Recherche par titre ou auteur

`SearchBar({ query, onQueryChange })` rend un champ contrôlé. La frappe appelle `onQueryChange(event.target.value)`, c’est-à-dire `setQuery`. `normalizeSearchText(text)` renvoie une chaîne passée en NFD, débarrassée des diacritiques puis mise en minuscules et nettoyée aux bords. `App` compare les chaînes normalisées avec `includes`. `handleSubmit(event)` empêche le rechargement. Une recherche vide retrouve l’ensemble du catalogue, un filtre sans résultat déclenche `EmptyResults`. Le filtre s’exécute dans le navigateur sans requête réseau.

```js
const normalizedQuery = normalizeSearchText(query);
const filteredBooks = books.filter((book) =>
  normalizeSearchText(`${book.title} ${book.author}`).includes(normalizedQuery)
);
```

### 5.4 Géolocalisation

`LocationItem()` utilise `{ label, loading }` renvoyé par `useLocation()`. Quand le cache est vide ou expiré, l’effet du hook appelle `getPosition()`. Cette fonction renvoie une promesse, résolue avec un objet `GeolocationPosition` ou rejetée par l’API du navigateur. Pendant l’attente, le composant annonce `📍 Localisation…`. Un refus ou un autre échec traité par le `catch` donne `📍 Position indisponible`. Le nettoyage marque l’effet comme annulé pour éviter de mettre son état à jour après démontage.

```js
function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}
```

### 5.5 Géocodage inverse

Le géocodage inverse convertit les coordonnées en libellé de lieu. La version de départ et la version finale appellent BigDataCloud. Nominatim est mentionné dans le cahier des charges et son intégration est absente du dépôt. `fetchLocation()` dans `useLocation.js` utilise `latitude` et `longitude`, demande un résultat en français et lit `principalSubdivision` et `countryName`. Il sauvegarde le libellé et met à jour `label`, puis remet `loading` à `false`. Les exceptions réseau et les erreurs de décodage JSON mènent au libellé de repli. Le hook actuel lit la réponse sans validation séparée du statut HTTP ou de la présence de ces champs.

```js
const url =
  'https://api.bigdatacloud.net/data/reverse-geocode-client' +
  `?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`;
const response = await fetch(url);
const data = await response.json();

const newLabel = `📍 ${data.principalSubdivision}, ${data.countryName}`;
```

### 5.6 Cache de localisation

`getCachedLocation()` lit `userLocation` dans `localStorage`, décode le JSON et renvoie le libellé ou `null`. `saveLocation(label)` écrit la chaîne et la date courante en millisecondes. Au démarrage, les initialisations paresseuses de `useState` lisent le cache. L’effet vérifie sa validité avant d’engager la géolocalisation. Les données non lisibles ou périmées entraînent une nouvelle tentative. Si une écriture échoue pendant `fetchLocation()`, le `catch` affiche la position indisponible. La valeur en cache est locale au navigateur et à l’origine.

```js
const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
if (cached && Date.now() - cached.timestamp < MAX_AGE) {
  return cached.label;
}
```

```mermaid
flowchart TD
    Start[Montage de LocationItem] --> Cached{Cache de moins de 24 h}
    Cached -->|Oui| Label[Afficher le libellé]
    Cached -->|Non| Position[Demander les coordonnées au navigateur]
    Position --> Geo[Requête BigDataCloud]
    Geo --> Store[Enregistrer libellé et date]
    Store --> Label
    Position -->|Erreur| Error[Position indisponible]
    Geo -->|Exception| Error
    Store -->|Exception| Error
```

### 5.7 Accès à la caméra

`CameraCapture` lance `open()` fourni par `useCamera`. Celui-ci renvoie une promesse et gère les transitions de `status` entre `idle`, `opening`, `open` et `ready`. `getUserMedia` demande le flux vidéo avec préférence pour la caméra arrière. Le navigateur peut choisir une autre caméra compatible. L’interface actuelle ne propose aucune commande pour basculer entre les caméras. L’effet associe le flux à `video.srcObject`. `markReady()` reçoit l’événement `canplay`, ce qui autorise le bouton de capture. En cas de permission refusée, d’absence de caméra ou de contexte incompatible, `error` alimente une alerte dans le panneau.

```js
const stream = await navigator.mediaDevices.getUserMedia({
  video: { facingMode: 'environment' },
});

// Une demande peut se terminer après la fermeture de la modale.
if (requestRef.current !== request) {
  stream.getTracks().forEach((track) => track.stop());
  return;
}
```

`stop()` appelle `release()`, invalide la demande courante, arrête les pistes, enlève `srcObject` et remet le statut à `idle`. Une promesse navigateur encore en attente peut se résoudre plus tard. Le contrôle d’identité arrête alors les pistes du flux tardif. Le nettoyage du hook libère aussi ces ressources si le composant est démonté.

### 5.8 Capture et traitement des images

Lorsque la vidéo est prête, `capture()` vérifie la présence du flux, des dimensions et du contexte 2D. Il règle le canvas sur la taille de la vidéo et y dessine l’image courante. `hasPhoto` devient vrai, `stop()` coupe la vidéo et `onCapture(canvas)` exécute l’écriture locale. `getBlob()` renvoie une promesse qui fournit un `Blob` JPEG (qualité `0.85`) ou `null`. Si une photo existe et que l’export échoue, la modale signale le problème à la soumission. Les classes `d-none`, `object-fit-contain` et `mh-camera` gèrent l’aperçu indépendamment des dimensions du bitmap.

```js
canvas.width = video.videoWidth;
canvas.height = video.videoHeight;
context.drawImage(video, 0, 0, canvas.width, canvas.height);

setHasPhoto(true);
stop();
```

### 5.9 Stockage local et restauration des images

`saveCover(canvas)`, dans `ShareModal.jsx`, reçoit le canvas par l’option `onCapture` du hook. `toDataURL` renvoie une chaîne JPEG avec un préfixe `data:`. La clé `lastCoverPhoto` enregistre la dernière capture à une qualité `0.7`. Si le navigateur refuse l’écriture ou si le quota est atteint, le hook affiche une alerte. Le contenu du canvas reste disponible pour `getBlob()` et l’envoi. La chaîne peut subsister dans `localStorage` après fermeture ou rechargement. Aucun code ne la lit pour restaurer un aperçu. À la fermeture, `reset()` remet `hasPhoto` à `false`.

```js
function saveCover(canvas) {
  localStorage.setItem('lastCoverPhoto', canvas.toDataURL('image/jpeg', 0.7));
}
```

### 5.10 Photo de profil

Une photo de profil serait une image associée à un utilisateur. L’entrée `Profil` de `Navbar.jsx` est un lien `href="#"`. Le code actif ne comporte ni composant de profil, ni état, fonction, clé de stockage ou workflow de photo de profil. La caméra, le canvas et `lastCoverPhoto` appartiennent au formulaire de couverture. L’ancienne version contient une piste commentée sur ce sujet. [Historique JavaScript](../ancienne-version/README.md)

### 5.11 Gestion de la modale

`ShareButton()` désigne `#share-modal` par la Data API de Bootstrap. Bootstrap ouvre le dialogue, installe le fond et retient le focus à l’intérieur. Les refs `dialogRef`, `formRef` et `titleRef` permettent à `ShareModal` d’agir sur le DOM. Après l’ouverture, l’écouteur `shown.bs.modal` place le focus sur le champ Titre et crée un identifiant de session dans `sessionRef`. La croix, Annuler, Échap et le clic extérieur demandent la fermeture. Le bouton Annuler est désactivé pendant l’envoi. `hide.bs.modal` invalide la session et arrête la caméra. `hidden.bs.modal` réinitialise les champs, l’aperçu et les erreurs. Bootstrap restitue le focus au bouton d’ouverture via sa Data API. Si le serveur refuse le livre et que la même session est ouverte, la modale conserve la saisie et affiche l’erreur.

```js
dialog.addEventListener('shown.bs.modal', handleShown);
dialog.addEventListener('hide.bs.modal', handleHide);
dialog.addEventListener('hidden.bs.modal', resetForm);
```

### 5.12 Formulaire de partage

`ShareModal({ onSuccess })` affiche `title`, `author`, `condition`, `year` et `description`. Ce sont des champs HTML non contrôlés par React. La valeur initiale de `condition` est `bon`. Le navigateur vérifie `required` et l’intervalle de l’année si elle est remplie. `handleSubmit(event)` est asynchrone et ne renvoie aucune donnée utile au rendu. Il empêche la navigation, bloque une double soumission via une ref et fait évoluer `submitting` et `error`. Il lit les champs à partir du formulaire et joint le `Blob` de couverture lorsqu’il existe. Le retour du serveur conduit à un message ou à la fermeture.

```js
const formData = new FormData(event.currentTarget);
const blob = await camera.getBlob();
```

### 5.13 Communication avec le backend

`ShareModal.jsx` construit et envoie le `FormData`. `vite.config.js` définit le relais vers Express. `server/server.js` reçoit les champs via `req.body` et la couverture via `req.file`. `fetch` retourne une promesse de `Response`. `response.json()` retourne une autre promesse avec le corps décodé. Un rejet de `fetch` ou un JSON illisible déclenche le message de serveur injoignable. `finally` libère le verrou et réactive l’interface.

```js
const response = await fetch('/api/books', { method: 'POST', body: formData });
const result = await response.json();
```

### 5.14 Réponses `Success` et `Failure`

Le serveur renvoie `200` et `{ status: 'Success', book: {...} }` si le formulaire est accepté. Il renvoie `400` et `{ status: 'Failure' }` en cas de titre ou d’auteur manquant, ou `500` en cas d’erreur remontée, par exemple une limite Multer. Le composant exige `response.ok` et `result.status === 'Success'` avant d’appeler la prop `onSuccess` avec le livre. Une réponse refusée alimente `error` et conserve la saisie si la session d’origine est encore active. Au succès, la modale se ferme après que `submittingRef` a repris sa valeur `false`, à condition que l’ouverture soit toujours la même. Un succès reçu après fermeture ajoute quand même le livre au catalogue.

```js
if (response.ok && result.status === 'Success') {
  onSuccess(result.book);
  shouldClose = true;
} else {
  reportError("Le serveur a refusé l'envoi. Réessayez.");
}
```

### 5.15 Mise à jour dynamique du catalogue

`handleBookShared(newBook)` est défini dans `App.jsx` et reçu par la modale sous le nom `onSuccess`. Après le succès, `setBooks` ajoute le nouveau livre en tête et `setMessage` fournit une confirmation. Au rendu, `BookGrid` reçoit la liste recalculée. Un filtre actif peut masquer le nouveau livre s’il ne correspond pas. Le nouveau livre utilise l’`id` fourni par le serveur comme clé React. Après rechargement, le catalogue repart du tableau initial.

```js
setBooks((current) => [newBook, ...current]); // en tête de liste
setMessage('Livre partagé avec succès !');
```

## 6. Bootstrap et construction de l’interface

Le paquet npm `bootstrap` a deux usages. `scss/main.scss` compose sa feuille de style à partir des sources. Les modules JavaScript Collapse et Modal fournissent l’interaction. Les éléments JSX gardent la sémantique HTML (`nav`, `main`, `article`, `form`, `label`, `button`) afin que le navigateur et les technologies d’assistance en reconnaissent les rôles.

| Section | Classes et rôle |
| --- | --- |
| Navigation | `navbar`, `navbar-expand-md`, `navbar-brand`, `navbar-toggler`, `collapse navbar-collapse`, `navbar-nav`, `nav-item`, `nav-link`. `container-fluid` occupe toute la largeur. `ms-md-auto` utilise la marge gauche automatique en LTR dès `md`. |
| Recherche | `d-flex` place le champ et le bouton côte à côte. `gap-2` crée un écart. `w-100` donne toute la largeur disponible, `flex-shrink-0` protège le bouton et `my-2 my-md-0 mx-md-3` adapte les marges. |
| Catalogue | `container py-4` centre le contenu. Le titre et le bouton s’alignent avec `d-flex flex-wrap justify-content-between align-items-center gap-2`. `row-cols-*` répartit les colonnes. |
| Carte | `card`, `card-img-top`, `card-body`, `card-title` et `card-text` fournissent la structure. `h-100` égalise la hauteur des cartes d’une rangée. `bg-white`, `shadow-sm`, `fst-italic`, `text-secondary` et `text-body-secondary` donnent la présentation de base. |
| Modale | `modal fade`, `modal-dialog modal-lg`, `modal-content` et ses trois sections fournissent le cadre, la taille, l’affichage et la disposition. `btn-close` donne l’icône de fermeture. |
| Formulaire | `row g-3`, `col-12 col-md-6`, `form-label`, `form-control`, `form-select`, `alert alert-danger` et les variantes `btn-*`. |
| Caméra | `d-flex flex-wrap gap-2` dispose les actions. `w-100`, `h-auto`, `rounded`, `border`, `object-fit-contain`, `bg-black` et `d-none` composent les médias. `mh-camera` vient de l’API Utilities étendue. |

La grille Bootstrap découpe une rangée en douze unités. `col-12` couvre la rangée entière, `col-md-6` couvre six unités à partir de `md`. Avec `row-cols-md-2`, Bootstrap calcule la largeur des enfants directs pour obtenir deux colonnes au même seuil. Les espacements `m` et `p` concernent marges et paddings. `gap` sépare des enfants d’un conteneur flex ou grid. `g` définit les gouttières de grille. Les classes d’alignement traitent les axes principal et transversal dans le contexte flex.

## 7. Sass et personnalisation graphique

### 7.1 CSS, Sass et SCSS

CSS est le langage interprété par le navigateur. Sass est un langage compilé vers CSS et Dart Sass est son compilateur dans le projet. Sass offre deux syntaxes. SCSS emploie les accolades et les points-virgules du CSS. L’autre syntaxe, généralement dans des fichiers `.sass`, s’appuie sur l’indentation. BookSwap emploie des fichiers `.scss` pour configurer Bootstrap et partager des paramètres graphiques entre des composants.

`$primary` est évaluée à la compilation. L’expression `rgba($primary, .16)` produit une couleur calculée par Sass. `--bs-primary` est une propriété CSS personnalisée inscrite dans le résultat. Elle reste accessible à la cascade et à `var(...)` dans le navigateur. `.book-card:hover` modifie ainsi localement `--bs-box-shadow-sm`, que consomme `.shadow-sm`.

### 7.2 Partials, ordre de compilation et `!default`

Un partial comme `_variables.scss` fournit une partie du programme Sass et s’importe sous le nom `variables`. Ici, `main.scss` est l’unique entrée de compilation des styles du projet. `@use "sass:map"` donne accès au module Sass à travers `map`. Puis les `@import` suivent l’organisation de Bootstrap 5.3.

1. `functions` fournit les fonctions internes. Le partial `variables` de BookSwap définit les réglages avant `bootstrap/scss/variables` et `variables-dark`.
2. `!default` donne une valeur à une variable Sass si elle est absente ou `null`. Les valeurs de BookSwap sont donc utilisées par les variables qui en dépendent, au moment où Bootstrap les lit.
3. `maps`, `mixins` et `utilities` calculent des tables dérivées, définissent les recettes Sass et chargent les familles d’utilitaires. BookSwap complète ensuite la map `$utilities`.
4. `root` émet les propriétés CSS personnalisées. `reboot`, `type`, `containers`, `grid` et les modules de composants sélectionnés génèrent les règles. Par exemple, `transitions` fournit la feuille de style de `.collapse`, `.collapsing` et `.fade`, et `close` celle de `.btn-close`.
5. `utilities/api` génère les classes en fonction de la map finale. `layout` et `components` ajoutent ensuite les cas spécifiques du projet et peuvent utiliser les variables et mixins déjà chargées.

Bootstrap 5.3 partage ses variables entre partials via `@import`. Vite configure `quietDeps: true` pour limiter le bruit des dépendances et `silenceDeprecations: ['import']` pour cette syntaxe dépréciée de Dart Sass. Ce réglage garde la compatibilité avec l’organisation de Bootstrap utilisée dans le dépôt. [Bootstrap, Sass et ordre d’import](https://getbootstrap.com/docs/5.3/customize/sass/)

### 7.3 Maps, thème et API Utilities

Une map Sass associe une clé à une valeur. Bootstrap construit `$theme-colors` à partir de `$primary`, `$secondary`, `$warning`, etc. Les variables individuelles restent la source du thème. On obtient ainsi les variantes natives de couleurs sans écrire leurs sélecteurs à la main. Changer `$primary` change la variante `btn-primary` et les utilitaires dérivés de la couleur. La même valeur intervient directement dans `$input-btn-focus-color`, qui colore le halo de focus des contrôles de formulaire.

```scss
$primary: #356b5b;
$input-btn-focus-width: .22rem;
$input-btn-focus-color: rgba($primary, .16);
```

`map.merge` avec le chemin `"max-height", "values"` conserve les entrées de la map existante et ajoute `camera: 50vh` par le biais de `$camera-max-height`. Le premier merge conserve par exemple `mh-100` et ajoute `mh-camera`. Le second conserve les ombres natives et ajoute `shadow-nav` et `shadow-dialog`. Une fois générés, ces utilitaires s’appliquent dans le JSX comme les autres classes Bootstrap.

```scss
$utilities: map.merge($utilities, "max-height", "values", (camera: $camera-max-height));
$utilities: map.merge($utilities, "shadow", "values", (nav: $navbar-shadow, dialog: $dialog-shadow));
```

Déclarer `mh-camera` dans l’API exprime un besoin précis, car la valeur native `mh-100` dépend de la taille du parent. `50vh` correspond à la moitié de la hauteur du viewport. Cela limite la place occupée par un flux ou par sa photo dans une modale courte. [Bootstrap, API Utilities](https://getbootstrap.com/docs/5.3/utilities/api/)

### 7.4 Ce que chaque fichier fait apparaître à l’écran

| Fichier | Choix concrets et effets visibles |
| --- | --- |
| `main.scss` | Charge notamment nav, navbar, cards, forms, boutons et modale. Configure les dimensions caméra et les ombres supplémentaires avant de générer les utilitaires. Accordion, carousel et tooltip font partie des modules CSS écartés. |
| `_variables.scss` | Définit les verts, l’ambre, les surfaces, les polices et les paramètres de focus. `$card-spacer-x` et `$card-spacer-y` règlent les paddings des cartes. `$card-border-radius` et le rayon Bootstrap `lg` harmonisent carte et modale. `$form-label-color`, `$form-label-font-weight` et `$btn-font-weight` alimentent les composants eux-mêmes. |
| `_layout.scss` | Conserve le lettrage serré de la marque et limite la largeur du formulaire de recherche en mode développé. `media-breakpoint-up(md)` prend son seuil dans Bootstrap. |
| `_components.scss` | Fixe la hauteur de la couverture à `200px`, règle l’interligne du titre, garde l’ombre des actions et ajoute le déplacement au survol quand le matériel et la préférence de mouvement le permettent. Le mixin `transition` applique aussi les réglages Bootstrap de réduction de mouvement. |

La feuille personnalisée précédente fixait par sélecteur la couleur `bg-dark`, les paddings de carte et certains contours. `bg-dark` utilise déjà la palette. Bootstrap lit directement les variables de carte et de modale, ce qui évite les règles concurrentes. Les objets `style` de la vidéo et du canvas deviennent des classes Bootstrap et l’utilitaire `mh-camera`. Les couvertures de 200 px, l’interligne et le survol restent des choix visuels propres à BookSwap. Le code JSX ne définit aucune couleur pour une illustration SVG. Le favicon public reste un fichier autonome.

## 8. Responsivité

Le mobile-first commence avec une mise en page adaptée à la plus petite largeur. Les classes à suffixe ajoutent un comportement à partir de leur point de rupture. Le projet utilise les points de rupture par défaut de Bootstrap.

| Seuil | Largeur minimale | Effet pertinent dans BookSwap |
| --- | ---: | --- |
| `xs` | 0 px | Une carte par ligne, champs sur une colonne, menu replié. |
| `sm` | 576 px | Le `container` reçoit sa première largeur maximale et la modale standard est centrée avec des marges adaptées. |
| `md` | 768 px | Menu développé, deux cartes par ligne, champs courts par deux, recherche limitée en largeur. |
| `lg` | 992 px | Trois cartes par ligne et largeur `modal-lg` disponible. |
| `xl` | 1200 px | Le conteneur principal gagne en largeur. |
| `xxl` | 1400 px | Le conteneur principal atteint son dernier palier. |

- **Navbar et recherche.** `navbar-expand-md` gère les deux modes du menu. `d-flex w-100 my-2 my-md-0 mx-md-3 gap-2` adapte les espacements de la recherche. La règle `media-breakpoint-up(md)` limite sa largeur sur tablette et ordinateur. `flex-md-wrap` laisse un libellé de localisation long se répartir dans l’espace disponible.
- **Zone de titre.** L’en-tête du catalogue regroupe le `h1` et l’action de partage avec `flex-wrap` pour que le bouton puisse passer à la ligne. Aucun hero indépendant n’existe dans la version React d’origine.
- **Catalogue et cartes.** `row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4` donne une, deux ou trois cartes. `h-100` et `object-fit-cover` conservent une présentation régulière. `text-break` donne aux textes longs la possibilité de revenir à la ligne.
- **Modale et formulaire.** `modal-dialog modal-lg` s’appuie sur les marges et largeurs natives. `col-12 col-md-6` donne une colonne sur téléphone et deux dès `md`. Description et caméra utilisent `col-12` à toutes les largeurs.
- **Caméra.** Les actions peuvent revenir à la ligne. `w-100`, `h-auto`, `object-fit-contain` et `mh-camera` permettent de voir l’image sans étirement et sans dépasser `50vh`. Les bascules React `d-none` dépendent de l’état du flux et de la capture.

Le CSS décide de la disposition aux différentes largeurs. L’unique adaptation de largeur spécifique utilise le mixin Bootstrap de `md`. La requête de capacités de survol et de mouvement répond au matériel et aux préférences d’accessibilité. [Bootstrap, points de rupture](https://getbootstrap.com/docs/5.3/layout/breakpoints/)

## 9. Backend et communication HTTP

Express associe une méthode et un chemin à une fonction de traitement. Un `GET` demande une représentation. Ici, Vite sert la page et les ressources demandées par le navigateur. Express ne définit aucun `GET /api/books`. Les livres initiaux sont importés dans React. Un `POST` envoie des données à traiter. La route `POST /api/books` utilise le middleware `upload.single('cover')` avant la fonction de réponse.

```js
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
```

`new FormData(form)` rassemble les champs nommés. Le navigateur encode ces champs en `multipart/form-data` et ajoute une délimitation dans l’en-tête `Content-Type`. Ajouter soi-même cet en-tête sans la délimitation empêcherait Multer de reconnaître les différentes parties. Multer remplit `req.body` avec les champs texte et `req.file` avec le fichier `cover` facultatif. `memoryStorage()` fournit un buffer en mémoire, dans une limite de 5 Mio par fichier.

Le navigateur vérifie `required`, `min` et `max`. Le serveur vérifie la présence de `title` et `author`. La condition et l’année sont transmises et journalisées, puis l’objet `book` renvoyé contient `id`, `title`, `author`, `description` et `image`. La description par défaut est `Aucune description.`. `id: Date.now()` fournit un identifiant simple avec une précision à la milliseconde. Deux ajouts au même instant peuvent donc partager une valeur. Un véritable stockage persistant nécessiterait une stratégie d’identifiants durable.

```js
const image = req.file
  ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
  : 'https://placehold.co/200x300?text=Sans+photo';
```

`res.json()` sérialise l’objet de réponse en JSON. Express encode la couverture en data URL pour que `BookCard` puisse l’utiliser directement dans `src`. Le serveur ne maintient aucun registre de livres partagé entre utilisateurs. Les nouveaux livres vivent dans l’état de la page qui les a ajoutés. Lors d’une erreur Multer ou d’un autre échec remonté à Express, le middleware d’erreur à quatre paramètres renvoie `500` et `Failure`.

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant R as ShareModal
    participant V as Vite (dev)
    participant E as Express et Multer
    participant A as App
    U->>R: Valide le formulaire
    R->>R: Prépare FormData et Blob facultatif
    R->>V: POST /api/books
    V->>E: Relaie la requête multipart
    alt Formulaire accepté
        E-->>R: 200, Success et book via Vite
        R->>A: onSuccess(book)
        A-->>U: Nouvel objet dans le catalogue filtré
        R-->>U: Modale fermée
    else Envoi refusé
        E-->>R: 400 ou 500, Failure via Vite
        R-->>U: Message et formulaire conservé
    end
```

## 10. Questions possibles de l’enseignant

| Question | Réponse à expliquer |
| --- | --- |
| Pourquoi `App` possède-t-il le filtre ? | Il compose la recherche et le catalogue. En étant leur parent commun, il donne à la recherche sa valeur et à la grille les résultats calculés. |
| Pourquoi `books.filter(...)` est-il calculé au rendu ? | La liste filtrée dépend déjà de `books` et de `query`. La calculer directement garantit la cohérence quand l’un des deux change. |
| Que fait `setBooks((current) => [newBook, ...current])` ? | La fonction reçoit la valeur précédente la plus récente et construit un nouveau tableau en tête duquel figure `newBook`. |
| Pourquoi `key={book.id}` ? | React fait correspondre les éléments de la liste entre deux rendus, notamment lorsque le nouveau livre décale les autres colonnes. |
| Quelle différence entre `submitting` et `submittingRef.current` ? | L’état actualise le texte et les boutons. La ref verrouille immédiatement la soumission et permet à l’écouteur Bootstrap de lire la valeur courante. |
| Pourquoi nettoyer les écouteurs dans l’effet de `ShareModal` ? | Un nouvel abonnement doit remplacer l’ancien lorsqu’il y a démontage ou resynchronisation. Le nettoyage évite les déclenchements multiples. |
| Comment fonctionne le menu avec React ? | React rend la structure et les cibles. Collapse lit les attributs `data-bs-*`, ajoute ou enlève `show` et met à jour `aria-expanded`. La largeur relève du CSS `navbar-expand-md`. |
| Que signifie `row-cols-md-2` ? | À partir de 768 px, Bootstrap affecte la moitié de la largeur de la rangée à chacun de ses enfants directs. |
| Pourquoi pas une règle `@media (max-width: 678.98px)` pour la recherche ? | `w-100` couvre le besoin de base. `media-breakpoint-up(md)` s’appuie sur le même seuil que le menu pour activer la limite à 19 rem. |
| Comment se construit `mh-camera` ? | Deux niveaux de la map mènent aux valeurs de la famille `max-height`. `map.merge` ajoute `camera` et `utilities/api` génère la classe. |
| Que se passe-t-il si on affecte `$primary` après l’import de `variables` ? | Les valeurs déjà calculées, dont `$theme-colors`, gardent leur ancienne valeur jusqu’à une redéfinition explicite. Les réglages principaux sont donc chargés avant les variables Bootstrap. |
| Quel intérêt de `canplay` avant `drawImage` ? | Le navigateur a commencé à disposer de données vidéo. Le hook protège aussi la capture en vérifiant les dimensions et le contexte. |
| Pourquoi appeler `track.stop()` ? | `d-none` masque l’élément. Arrêter les pistes libère la caméra, y compris après une promesse résolue tardivement si le panneau a été fermé. |
| Quelle différence entre `toDataURL` et `toBlob` ? | Le premier donne une chaîne stockable dans `localStorage`. Le second produit un objet binaire que `FormData` peut envoyer comme un fichier. |
| Comment calcule-t-on l’âge du cache ? | `Date.now() - cached.timestamp` donne le temps écoulé en millisecondes, comparé à `24 * 60 * 60 * 1000`. |
| Est-ce le navigateur qui fournit le nom de la région ? | Le navigateur fournit les coordonnées. BigDataCloud effectue le géocodage inverse. `useLocation` assemble région et pays. |
| Pourquoi `response.ok` et `result.status` ? | Le premier indique une réponse HTTP entre 200 et 299. Le second vérifie que l’API a déclaré l’opération réussie dans son propre protocole JSON. |
| Quel est le rôle du proxy Vite ? | Il relaie les appels `/api` vers Express pendant le développement pour que l’interface fasse des requêtes relatives à sa propre origine. |
| Le nouveau livre reste-t-il après rechargement ? | Le tableau React est recréé avec les six livres d’origine. La clé `lastCoverPhoto` peut rester dans `localStorage` et l’interface ne la relit pas. |
| Quelle différence entre l’ancienne version et la version finale ? | L’ancienne version ajoutait les cartes via le DOM et `innerHTML`. La version actuelle génère le catalogue avec les composants, filtre pendant la frappe et ajoute l’objet renvoyé par l’API. Les comportements de menu et de modale sont fournis par Bootstrap natif. |

Pour une démonstration, ouvrir la page, changer la largeur, chercher `etranger`, effacer la recherche, ouvrir la modale au clavier, ajouter un livre et montrer `POST /api/books` dans l’onglet Réseau. Les vérifications réellement exécutées et leurs conditions figurent dans le rapport. [Mise en conformité et validation](MISE-EN-CONFORMITE.md)
