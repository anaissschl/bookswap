# Guide de révision · BookSwap React Native et Express

Ce guide suit chaque fichier du code mobile et le serveur Express commun. Il explique ce que fait chaque fonction, les informations qu’elle reçoit et le fichier qui utilise son résultat. Le site Vite conserve sa propre interface dans `frontend/` et partage le même catalogue via Express.

## 1. Se repérer dans le projet

- [Écrans et navigation](#2-écrans-et-navigation)
- [Composants d’interface](#3-composants-dinterface)
- [Modèles, thème et état partagé](#4-modèles-thème-et-état-partagé)
- [Hooks et services](#5-hooks-et-services)
- [Configuration et ressources](#6-configuration-et-ressources)
- [Serveur Express et données](#7-serveur-express-et-données)
- [Démonstration et questions de révision](#8-démonstration-et-questions-de-révision)

```mermaid
flowchart LR
    User[Utilisateur] --> Routes[Écrans Expo Router]
    Routes --> UI[Composants React Native]
    Routes <--> State[Contexte du catalogue]
    Routes --> Hooks[Caméra et localisation]
    State --> Service[Service HTTP des livres]
    Routes --> Service
    Service <-->|GET et POST /api/books| API[Express et Multer]
    Seed[shared/books.json] --> API
    Hooks --> Geo[BigDataCloud et cache de localisation]
```

**React** calcule ce qui s’affiche à partir des props et des états. **React Native** fournit les éléments d’interface comme `View`, `Text`, `TextInput` et `Pressable`. Dans le navigateur, React Native Web les adapte au DOM. **Expo SDK 58** fournit notamment Metro, la caméra, la localisation et l’accès aux fichiers. **Expo Router** associe les fichiers de `src/app/` aux routes. **Express** répond aux requêtes HTTP et **Multer** extrait les champs et la photo du formulaire multipart.

Depuis la racine du dépôt, installer séparément les dépendances de l’API et d’Expo. Lancer ensuite chaque serveur dans son propre terminal. Le site Vite reste accessible avec `npm run dev --prefix frontend` après son installation.

```sh
npm ci
npm ci --prefix frontend-mobile

# Terminal 1
npm start

# Terminal 2
npm start --prefix frontend-mobile
```

Expo démarre par `expo-router/entry`, lit la configuration et repère `src/app/_layout.tsx`. Metro prépare le JavaScript utilisé par l’appareil ou le navigateur. L’écran initial `/` lance la lecture du catalogue quand il prend le focus. L’API Express écoute sur le port 3000. Le catalogue est partagé entre les clients qui joignent la même instance d’Express. [Documentation des routes Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/router/)

## 2. Écrans et navigation

### `src/app/_layout.tsx` · La racine de la navigation

**Fichier** [Ouvrir `_layout.tsx`](src/app/_layout.tsx)

`RootLayout()` rend un `CatalogueProvider` autour de la pile `Stack`. Le contexte existe donc aussi bien dans le catalogue que dans le formulaire. Le catalogue s’appelle `index` en interne et correspond à `/`. Le formulaire s’appelle `share` et correspond à `/share`.

```tsx
<Stack.Screen name="index" options={{ title: 'BookSwap', headerShown: false }} />
<Stack.Screen name="share" options={{ title: 'Partager un livre', presentation: 'modal' }} />
```

Sur le catalogue, `headerShown: false` laisse la place à la navbar BookSwap. Le partage utilise la présentation modale de la pile. Le layout donne une couleur verte à l’en-tête de navigation et une couleur crème au fond. La barre d’état du système, pilotée par `StatusBar`, reste distincte de cet en-tête. Le catalogue demande des icônes sombres sur fond clair et le formulaire demande des icônes claires.

### `src/app/index.tsx` · Le catalogue responsive

**Fichier** [Ouvrir `index.tsx`](src/app/index.tsx)

`CatalogueScreen()` assemble le menu, le bandeau de présentation et la recherche. Il obtient les données de `useCatalogue()`, la localisation de `useLocationLabel()` et la largeur de `useScreenWidth()`. Il confie l’affichage des livres filtrés à `BookGrid`. Le bouton ambré appelle `router.push('/share')`.

```tsx
const visibleBooks = filterBooks(books, query);

useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
```

- `filterBooks(books, query)` recalcule les résultats à partir de la liste et de la saisie courantes. `TextInput` est contrôlé par `value={query}` et `onChangeText={setQuery}`. La recherche filtre les données déjà chargées dans l’interface.
- `useFocusEffect` déclenche `refresh` quand l’écran devient actif, y compris au retour du formulaire. `useCallback` stabilise la fonction donnée à l’effet. `void refresh()` indique que l’écran lance la promesse sans la retourner comme fonction de nettoyage. L’écran transmet aussi `refresh` à `BookGrid` pour le geste de rafraîchissement.
- `frame` centre le contenu et applique la largeur maximale fournie par le thème. Les titres grandissent avec la largeur jusqu’à 56 unités pour le bandeau et 32 pour le catalogue. Sur tablette, la recherche suit une largeur équivalente à 6 colonnes sur 12. À partir de 992, elle en occupe 5. Les calculs tiennent compte des gouttières pour reproduire les alignements du site Vite.
- La navbar, le bandeau, le champ et les messages sont les `children` de `BookGrid`, que celui-ci affiche en en-tête de liste. Un partage réussi affiche `lastSharedTitle`. Une erreur de lecture affiche un bouton « Réessayer ».
- `SafeAreaView` respecte les zones réservées par le téléphone, comme l’encoche.

**Défilement du menu.** `scrollTo(target)` reçoit `accueil` ou `catalogue`. Sur le web, `nativeID` se traduit en identifiant de l’élément visé par `scrollIntoView()`. Sur Android et iOS, `onLayout` remplit `mainOffset` et `sectionOffset`. La référence `list`, transmise à `BookGrid` sous le nom `listRef`, permet à l’écran d’appeler `scrollToOffset` sur la liste native. Les références stockent les mesures sans déclencher de nouveau rendu.

### `src/app/share.tsx` · Le formulaire de partage

**Fichier** [Ouvrir `share.tsx`](src/app/share.tsx)

`emptyDraft` définit les champs initiaux, avec `bon` pour l’état du livre. `FormField()` affiche un libellé et transmet le reste des `TextInputProps` au champ natif grâce à `...props`. Avec `multiline`, il applique le style de zone de texte utilisé pour la description.

| État ou référence | Usage |
| --- | --- |
| `draft` | Réunit le titre, l’auteur, l’état, l’année et la description. |
| `cover` | Contient la photo facultative. `CoverCamera` le met à jour via `onChange={setCover}`. |
| `cameraOpen` | Contrôle l’aperçu caméra. Le bouton Partager est désactivé pendant cet aperçu. |
| `submitting` | Affiche « Envoi… » et désactive les contrôles pendant la requête. |
| `submittingRef` | Verrouille immédiatement la soumission, y compris entre deux rendus. |
| `error` | Affiche une erreur de validation ou d’envoi dans le formulaire. |
| `active` | L’effet la met à `true` au montage et à `false` au démontage. Elle évite de fermer un écran déjà quitté ou d’y publier une erreur après la réponse. |

`setField` modifie une propriété du brouillon en préservant les autres. Le type générique `Key extends keyof BookDraft` relie la clé au type de valeur `BookDraft[Key]`. `conditions.map(...)` affiche trois boutons radio accessibles. L’option active se lit avec `draft.condition === value`. `close()` appelle `router.dismissTo('/')` pour revenir au catalogue.

```tsx
function setField<Key extends keyof BookDraft>(key: Key, value: BookDraft[Key]) {
  setDraft((current) => ({ ...current, [key]: value }));
}
```

`submit()` vérifie le verrou et l’état de la caméra. Il nettoie les espaces autour du titre, de l’auteur et de l’année. Titre et auteur sont obligatoires. Si une année est saisie, elle doit avoir quatre chiffres et être comprise entre 1000 et 2100. Après ces contrôles, il appelle `shareBook`, puis `recordShare(book)` au succès. Si l’écran est encore actif, il revient au catalogue. Le `catch` conserve la saisie et distingue un problème de connexion d’un message précis remonté par le service. Le `finally` libère le verrou dans tous les cas. Le contrôle `active` s’applique à l’écran. Une publication déjà acceptée peut toujours actualiser le contexte.

Le formulaire peut défiler grâce à `ScrollView`. Sur iOS, `KeyboardAvoidingView` utilise `padding` pour garder le contenu accessible lorsque le clavier s’ouvre.

## 3. Composants d’interface

### `src/components/navbar.tsx` · Le menu hamburger

**Fichier** [Ouvrir `navbar.tsx`](src/components/navbar.tsx)

`Navbar()` reçoit `expanded`, `maxWidth`, les callbacks `onHome` et `onCatalogue`, ainsi que les données et l’action de localisation. Le parent calcule `expanded` avec le seuil `md`. `menuOpen` mémorise l’ouverture du hamburger sur petit écran.

```tsx
onPress={() => setMenuOpen((open) => !open)}
```

Le bouton apparaît uniquement quand `expanded` vaut `false`. `aria-expanded` expose l’état du menu et `aria-controls` désigne l’élément `menu-principal`. Les trois traits de l’icône sont des `View`. Le menu est caché par `display: 'none'` seulement lorsque la version étroite est fermée. En mode développé, les liens se rangent horizontalement.

`MenuLink()` mutualise le rendu des liens avec `Pressable`. La marque et **Accueil** appellent `onHome`. **Catalogue** appelle `onCatalogue`. Les entrées **Mes livres**, **Messages** et **Profil** utilisent `stayOnPage`, une fonction vide réservée aux liens de présentation. La zone de localisation affiche le libellé lorsqu’il existe, annonce l’attente pendant la requête et propose `locate` avant la première localisation. Un refus ou un échec apparaît comme alerte.

### `src/components/action-button.tsx` · Le bouton réutilisable

**Fichier** [Ouvrir `action-button.tsx`](src/components/action-button.tsx)

`ActionButton()` reçoit `label`, `onPress`, `disabled` et `variant`. Il rend un `Pressable` annoncé comme bouton. `primary` utilise le vert, `accent` l’ambre et `outline` une bordure sur fond blanc. La variante par défaut est `primary`. `hitSlop={3}` élargit la zone qui reçoit le toucher autour du bouton. `disabled` bloque la pression et annonce l’état aux technologies d’assistance.

Le callback de style combine le style commun, celui de la variante et l’opacité réduite quand le bouton est pressé ou désactivé. Cette structure garde la même base visuelle pour le catalogue, le formulaire et la caméra.

### `src/components/BookGrid.tsx` · La liste et ses colonnes

**Fichier** [Ouvrir `BookGrid.tsx`](src/components/BookGrid.tsx)

`BookGrid()` reçoit les livres déjà filtrés, la largeur et les styles de conteneur fournis par l’écran. Il configure `FlatList<Book>` et rend un `BookCard` pour chaque élément. La clé de chaque livre vient de `String(book.id)`. Le nombre de colonnes vaut 1 sous 768, 2 dès 768 et 3 dès 992. `key={columns}` remonte la liste lorsque le nombre de colonnes change. `BookSeparator()` crée l’espace de 16 unités entre les éléments ou les rangées.

`children` désigne tout ce que l’écran place entre les balises de `BookGrid`. Le composant le transmet à `ListHeaderComponent`. Le menu, la recherche et les livres restent ainsi dans la même zone de défilement. `listRef` reste attachée à la `FlatList` pour le défilement déclenché par les liens du menu. `RefreshControl` appelle `onRefresh` et `keyboardShouldPersistTaps="handled"` permet aux contrôles de la liste de recevoir les pressions qu’ils gèrent quand le clavier est affiché.

Quand la liste est vide, `loading` affiche un indicateur et `hasError` laisse l’alerte fournie dans l’en-tête. Une liste vide sans chargement ni erreur affiche « Aucun livre ne correspond à votre recherche ». La recherche et les décisions de navigation restent dans l’écran. [Référence de FlatList dans React Native](https://reactnative.dev/docs/0.88/flatlist)

### `src/components/book-card.tsx` · Une carte par livre

**Fichier** [Ouvrir `book-card.tsx`](src/components/book-card.tsx)

`BookCard({ book })` reçoit un `Book` de `BookGrid`. `expo-image` lit `book.image`, qui peut être une URL distante ou une data URL renvoyée par Express. `contentFit="cover"` remplit la vignette de 80 unités de large au ratio 2:3. Le fond clair reste visible pendant le chargement. La partie texte affiche le titre, l’auteur et la description. Le titre est marqué comme en-tête pour la navigation assistée. La carte représente un seul objet. La disposition des cartes appartient à `BookGrid`.

### `src/components/cover-camera.tsx` · Permission, aperçu et capture

**Fichier** [Ouvrir `cover-camera.tsx`](src/components/cover-camera.tsx)

`CoverCamera()` reçoit `cover`, `open`, `disabled`, `onChange` et `onOpenChange` du formulaire. La référence `camera` pointe vers `CameraView`. `facing` vaut `back` au départ, puis peut basculer vers `front`. `ready` signale que l’aperçu est prêt. `busy` met les boutons en attente et `pending` bloque les clics concurrents avant le prochain rendu. `error` affiche les problèmes de permission, de démarrage ou de capture.

1. `openCamera()` nettoie l’erreur, demande l’autorisation via `useCameraPermissions()` si nécessaire, puis appelle `onOpenChange(true)` si elle est accordée.
2. `open` fait monter `CameraView`. `onCameraReady` autorise la capture et `onMountError` ferme l’aperçu en affichant une erreur. En retournant la caméra, `key={facing}` crée une nouvelle instance et `ready` revient à `false` jusqu’au nouvel aperçu.
3. `capture()` attend une référence valide et un aperçu prêt. `takePictureAsync` demande une photo de qualité `0.65` au format JPG. La photo est transmise au formulaire avec `onChange(photo)`.
4. `onOpenChange(false)` enlève `CameraView` de l’écran. L’app affiche ensuite la couverture via `coverUri(cover)`. Le bouton Retirer appelle `onChange(null)`. La requête HTTP a lieu au moment de la soumission du formulaire.

```tsx
const photo = await camera.current.takePictureAsync({ quality: 0.65, imageType: 'jpg' });
if (!photo) throw new Error('Photo indisponible');
onChange(photo);
onOpenChange(false);
```

Le `finally` libère le verrou après la permission ou la capture, même en cas d’erreur. Cette séparation laisse `ShareScreen` propriétaire de la couverture et `CoverCamera` responsable de la prise de vue. [Caméra Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/camera/)

## 4. Modèles, thème et état partagé

### `src/models/book.ts` · Les types et la recherche

**Fichier** [Ouvrir `book.ts`](src/models/book.ts)

| Export | Contenu et consommateurs |
| --- | --- |
| `Book` | Livre du catalogue avec `id`, `title`, `author`, `description` et `image`. Utilisé par le service HTTP, le contexte, la liste et les cartes. |
| `conditions` | Choix affichés par le formulaire. `as const` garde les valeurs littérales `neuf`, `bon` et `use`. |
| `BookDraft` | Formulaire avant publication. L’année est une chaîne issue du champ de saisie. `condition` est déduite de la liste `conditions`. |
| `Cover` | Référence de l’image avec `uri` et format `jpg` ou `png`. Partagée entre la caméra, le formulaire et le service. |
| `filterBooks(books, query)` | Renvoie un nouveau tableau des livres dont la combinaison titre et auteur contient la recherche. |

La fonction interne `normalize(text)` décompose les caractères accentués avec `NFD`, retire les marques combinées, transforme en minuscules et enlève les espaces aux extrémités. Par exemple, `ETRANGER` retrouve `L’Étranger`. Quand la chaîne recherchée est vide, `includes('')` retient tous les livres. Les types servent à vérifier le code pendant le développement. Les données HTTP sont contrôlées par le service et par Express.

### `src/constants/bookswap.ts` · Les couleurs et les seuils

**Fichier** [Ouvrir `bookswap.ts`](src/constants/bookswap.ts)

`colors` réunit le vert principal, l’ambre, le fond crème et les couleurs de texte, des bordures, des couvertures et des alertes. `headingFont` choisit une police à empattements adaptée à la plateforme. `bodyFont` configure `system-ui` pour le web, tandis que le natif peut utiliser la police système. `bodyText` fournit les réglages de texte réutilisés notamment par la navbar, les cartes et le catalogue.

| Seuil | Largeur minimale | Largeur maximale du conteneur |
| --- | ---: | ---: |
| `sm` | 576 | 540 |
| `md` | 768 | 720 |
| `lg` | 992 | 960 |
| `xl` | 1200 | 1140 |
| `xxl` | 1400 | 1320 |

`getContainerMaxWidth(width)` parcourt les seuils du plus grand au plus petit et renvoie la largeur du premier seuil atteint. En dessous de `sm`, le résultat vaut `undefined` et les éléments gardent la largeur disponible prévue par leurs styles. Les nombres sont interprétés en unités logiques par React Native et en pixels CSS via React Native Web. Ces repères reproduisent la disposition du catalogue Bootstrap avec des styles React Native.

### `src/state/catalogue.tsx` · Un catalogue partagé entre les écrans

**Fichier** [Ouvrir `catalogue.tsx`](src/state/catalogue.tsx)

`useCatalogueState()` regroupe les états `books`, `query`, `lastSharedTitle`, `loading` et `error`. `CatalogueProvider({ children })` installe ce groupe dans `CatalogueContext`. `children` correspond à la pile d’écrans déclarée dans `_layout.tsx`. `useCatalogue()` lit le contexte avec `useContext` et signale une erreur si le fournisseur manque. Le partage peut donc actualiser le catalogue sans attendre de recevoir une prop du premier écran.

**`refresh()`** annule l’ancienne lecture avec `AbortController`, garde le nouveau contrôleur dans `loadRef`, active le chargement et efface l’erreur. Elle attend `getBooks(request.signal)`. Si la demande est toujours valide, elle remplace la liste. Une erreur d’une lecture annulée est ignorée. Le `finally` remet à zéro le contrôleur et l’indicateur seulement si la demande est toujours celle enregistrée. L’effet de nettoyage annule aussi la lecture encore active au démontage du fournisseur.

**`recordShare(book)`** annule une lecture éventuellement en cours, ajoute le livre publié en tête de liste, déduplique par `id`, vide le filtre et garde le titre pour l’annonce de succès. Le catalogue récupère ensuite la liste du serveur quand son écran reprend le focus.

```tsx
setBooks((current) => [book, ...current.filter((entry) => entry.id !== book.id)]);
setQuery('');
setLastSharedTitle(book.title);
```

La forme `setBooks((current) => ...)` reçoit l’état le plus récent. Elle construit un nouveau tableau, même quand plusieurs mises à jour sont en attente. `ReturnType<typeof useCatalogueState>` donne au contexte le type exact de l’objet produit par le hook.

## 5. Hooks et services

### `src/hooks/use-screen-width.ts` · La largeur sur Android et iOS

**Fichier** [Ouvrir `use-screen-width.ts`](src/hooks/use-screen-width.ts)

`useScreenWidth()` renvoie `useWindowDimensions().width`, c’est-à-dire la largeur de la fenêtre de l’application sur l’appareil. React Native actualise la mesure quand la fenêtre change de taille. L’écran du catalogue s’en sert pour déterminer le type de menu, les colonnes et les tailles de texte. Le hook renvoie seulement un nombre, ce qui permet à l’écran de garder le même appel sur toutes les plateformes.

### `src/hooks/use-screen-width.web.ts` · La largeur dans le navigateur

**Fichier** [Ouvrir `use-screen-width.web.ts`](src/hooks/use-screen-width.web.ts)

Expo sélectionne ce fichier sur le web pour le même import `@/hooks/use-screen-width`. `subscribe(onResize)` enregistre un écouteur `resize` et retourne sa fonction de suppression. `getWidth()` lit `window.innerWidth`. `useSyncExternalStore` abonne React à cette valeur externe.

```ts
return useSyncExternalStore(subscribe, getWidth, () => 0);
```

Le troisième argument fournit `0` à la génération du HTML statique et au premier rendu qui reprend ce HTML dans le navigateur. React lit ensuite la largeur réelle et met l’interface à jour. Cet accord au démarrage évite que React découvre une largeur différente dans le navigateur pendant qu’il attache ses comportements au HTML exporté. [Référence React de `useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore)

### `src/hooks/use-location-label.ts` · De la position au libellé

**Fichier** [Ouvrir `use-location-label.ts`](src/hooks/use-location-label.ts)

`useLocationLabel()` renvoie `{ label, locating, locationError, locate }`. Le catalogue transmet cet objet à la navbar. `label` contient le nom du lieu, `locating` indique une demande en cours et `locationError` contient le message à afficher en cas d’échec. La référence `pending` protège contre plusieurs demandes simultanées.

L’effet de démarrage appelle `loadCache()`. Cette fonction lit une chaîne JSON avec `readLocation()`. Elle accepte un libellé de type chaîne quand `Date.now() - cached.timestamp` est positif ou nul et inférieur à 24 heures. Une valeur corrompue ou une erreur de lecture laisse l’interface disponible. Le booléen local `active` empêche le rappel asynchrone de cet effet d’utiliser le cache après un démontage.

Quand l’utilisateur appuie sur **Afficher ma localisation**, `locate()` suit ce parcours.

1. Elle s’arrête si un libellé est déjà disponible ou si une demande est en cours.
2. Elle appelle `requestForegroundPermissionsAsync()`. Un refus produit un message dans le menu.
3. `getCurrentPositionAsync` lit la latitude et la longitude avec `Location.Accuracy.Balanced`.
4. Le hook envoie ces coordonnées à BigDataCloud avec `localityLanguage=fr`. C’est du géocodage inverse, qui transforme des coordonnées en noms de lieux. Le hook associe `principalSubdivision` et `countryName`, retire les valeurs vides et les doublons.
5. Il affiche le libellé et stocke `{ label, timestamp }`. Seuls ces deux champs entrent dans le cache. En cas d’erreur de permission, de position, de réponse HTTP ou de libellé vide, la navbar affiche un message. Le `finally` remet le verrou et `locating` à `false`. Une écriture de cache qui échoue laisse le libellé obtenu affiché.

La demande de localisation est lancée au premier plan, au clic de l’utilisateur. Le cache est local à l’application ou au navigateur. [Localisation Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/location/)

### `src/services/location-cache.ts` · Le cache du navigateur

**Fichier** [Ouvrir `location-cache.ts`](src/services/location-cache.ts)

`readLocation()` lit la clé `bookswap-location` dans `localStorage` et renvoie une promesse contenant la chaîne ou `null`. `storeLocation(value)` écrit la chaîne à cette clé. `localStorage` est synchrone, les wrappers `async` donnent au hook la même interface que celle du stockage natif. Le hook s’occupe du JSON et de la durée de validité.

### `src/services/location-cache.native.ts` · Le cache de l’application native

**Fichier** [Ouvrir `location-cache.native.ts`](src/services/location-cache.native.ts)

Metro sélectionne cette version sur Android et iOS. `new File(Paths.document, 'bookswap-location.json')` désigne un fichier dans les documents de l’application. `readLocation()` utilise `cache.text()` si `cache.exists` est vrai et renvoie `null` sinon. `storeLocation(value)` crée le fichier si nécessaire et écrit la chaîne. Les deux plateformes exposent ainsi les mêmes fonctions au hook, avec des supports de stockage adaptés. [Expo FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)

### `src/services/books.ts` · Les requêtes et la pièce jointe

**Fichier** [Ouvrir `books.ts`](src/services/books.ts)

Le fichier détermine l’URL de l’API à partir de `EXPO_PUBLIC_API_URL`. Une valeur vide donne `http://10.0.2.2:3000` sur Android, adresse de l’hôte depuis l’émulateur officiel, ou `http://localhost:3000` sur les autres cibles. Les barres finales sont retirées avant d’ajouter `/api/books`. Sur un téléphone physique, `.env.local` permet de choisir l’adresse du PC qui exécute Express.

| Fonction | Entrée | Résultat et responsabilité |
| --- | --- | --- |
| `getBooks(signal)` | Un `AbortSignal` fourni par le contexte. | Lance un `GET` et retourne `Promise<Book[]>`. Exige une réponse HTTP réussie, `status: 'Success'` et un tableau `books`. |
| `coverUri(cover)` | Un objet `Cover`. | Renvoie l’URI native ou une chaîne utilisable dans le navigateur. Si le web reçoit une chaîne base64 sans préfixe, la fonction ajoute le type MIME et le préfixe `data:`. |
| `shareBook(draft, cover)` | Un `BookDraft` et un `Cover` ou `null`. | Prépare le formulaire multipart et envoie un `POST`. Retourne `Promise<Book>` avec le livre créé par Express. |

`shareBook` ajoute chaque propriété du brouillon au `FormData`. Sur le web, `fetch(coverUri(cover))` lit la data URL comme une ressource puis `blob()` récupère ses octets. Sur mobile, l’import dynamique de `expo-file-system` fournit `File`. Le fichier est ouvert par son URI et son existence est vérifiée. Dans les deux cas, le champ de la pièce jointe s’appelle `cover`, le même nom qu’attend Multer.

```ts
const { File } = await import('expo-file-system');
const file = new File(cover.uri);
if (!file.exists) throw new Error('La photo est introuvable. Reprenez-la avant de partager.');
data.append('cover', file);
```

L’ancienne forme `{ uri, name, type }` déclenchait `Unsupported FormDataPart implementation` avec le sérialiseur utilisé par Expo SDK 58. Le code transmet maintenant un `File` sur mobile et un `Blob` sur le web. `expoFetch` encode `FormData` avec une délimitation qui sépare les champs dans le corps multipart. Le code lui laisse le soin de produire l’en-tête `Content-Type` correspondant. [Envoi multipart avec Expo FileSystem et `expo/fetch`](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/#uploading-files-using-expofetch)

Un HTTP 413 donne un message spécifique pour la limite de la photo. Pour les autres réponses, le service tente de décoder le JSON et exige un statut HTTP réussi, `status: 'Success'` et la présence de `book`. Le formulaire affiche l’erreur si ces conditions échouent ou si la requête est rejetée.

## 6. Configuration et ressources

### `package.json` · Les dépendances et scripts mobiles

**Fichier** [Ouvrir `package.json`](package.json)

Le manifeste associe le projet à `expo-router/entry` et déclare Expo SDK 58, React 19, React Native 0.88 et React Native Web. Les bibliothèques `expo-camera`, `expo-location`, `expo-file-system` et `expo-image` sont utilisées dans les fichiers étudiés ci-dessus. Le projet inclut aussi des dépendances du modèle Expo et de son infrastructure. `devDependencies` regroupe les outils de développement comme TypeScript, les types React et ESLint.

| Script du manifeste | Commande exécutée dans `frontend-mobile/` |
| --- | --- |
| `start` | `expo start` démarre Metro. |
| `android` | `expo start --android` lance Expo avec la cible Android. |
| `ios` | `expo start --ios` lance Expo avec la cible iOS. |
| `web` | `expo start --web` ouvre la cible navigateur. |
| `lint` | `eslint src` analyse le code source. |
| `typecheck` | `tsc --noEmit` vérifie les types sans produire de JavaScript. |

### `package-lock.json` · Le verrou npm

**Fichier** [Ouvrir `package-lock.json`](package-lock.json)

Le verrou enregistre les versions résolues et leurs dépendances indirectes. npm le génère. `npm ci --prefix frontend-mobile` se sert de cet arbre pour reproduire l’installation mobile. Le manifeste indique les dépendances souhaitées, le verrou enregistre l’installation résolue.

### `app.json` · Les réglages Expo et les permissions

**Fichier** [Ouvrir `app.json`](app.json)

Le fichier fixe le nom visible `BookSwap`, le slug `bookswap`, le schéma d’URL, l’orientation portrait et le thème clair. Il référence les icônes, l’écran de démarrage vert et un export web `static`. Les plugins renseignent Expo Router, les messages d’autorisation de la caméra et de la localisation, ainsi que l’écran de démarrage. La configuration de la caméra désactive la demande de microphone sur iOS et l’enregistrement audio Android. L’option de localisation configurée concerne l’usage de l’application au premier plan. Les expériences de routes typées et de compilation React sont activées.

Le plugin décrit la configuration native, alors que la demande interactive se trouve dans le code. Par exemple, le texte d’autorisation iOS est dans `app.json` et l’appel à `requestPermission()` est dans `cover-camera.tsx`.

### `tsconfig.json` · Les types et les alias

**Fichier** [Ouvrir `tsconfig.json`](tsconfig.json)

Le fichier étend la configuration Expo et active `strict` pour rendre les contrôles TypeScript plus précis. `@/*` pointe vers `src/*`. `@/assets/*` pointe vers `assets/*`. Les déclarations d’Expo et les types de routes générés sous `.expo/types` font partie des chemins inclus dans la vérification.

### `eslint.config.js` · L’analyse du code

**Fichier** [Ouvrir `eslint.config.js`](eslint.config.js)

La configuration charge `eslint-config-expo/flat` et ignore les dossiers générés `dist` et `.expo`. L’analyse ESLint applique des règles de code et de bonnes pratiques. `tsc --noEmit` vérifie de son côté les contrats de types. Metro reste l’outil qui produit les bundles de l’application.

### `.env.example` · Le modèle de configuration de l’API

**Fichier** [Ouvrir `.env.example`](.env.example)

Le modèle montre comment définir `EXPO_PUBLIC_API_URL` avec l’adresse du PC qui lance Express. Son exemple utilise `192.168.1.42`. Sous le préfixe `EXPO_PUBLIC_`, la valeur est accessible au code client après la préparation du bundle.

### `.env.local` · L’adresse propre à l’environnement de travail

Le fichier local permet d’utiliser une autre adresse que le défaut calculé par `books.ts`. Sur un téléphone, `localhost` désigne le téléphone. Pour appeler Express sur le PC, utiliser son adresse réseau et le port 3000. Relancer Expo après un changement d’adresse et utiliser la même instance d’Express pour partager les annonces avec Vite.

### `.gitignore` · Les fichiers locaux et générés

**Fichier** [Ouvrir `.gitignore`](.gitignore)

Le fichier exclut notamment `node_modules/`, `.expo/`, `dist/`, les configurations `.env*.local` et les dossiers natifs `/ios` et `/android` générés par Expo. Il écarte aussi des fichiers temporaires et de signature. `expo-env.d.ts` et `.expo/types` peuvent exister sur le poste pendant le développement et être utilisés par TypeScript.

### `.vscode/extensions.json` · L’extension Expo

**Fichier** [Ouvrir `extensions.json`](.vscode/extensions.json)

Ce fichier recommande l’extension `expo.vscode-expo-tools` dans VS Code. Il sert à l’éditeur pendant le développement.

### `.vscode/settings.json` · Les actions à l’enregistrement

**Fichier** [Ouvrir `settings.json`](.vscode/settings.json)

Ce fichier configure les actions de correction, d’organisation des imports et de tri des membres sur un enregistrement explicite dans VS Code.

### `README.md` · Le démarrage et la démonstration

**Fichier** [Ouvrir `README.md`](README.md)

Le README présente l’origine du dossier, résume son architecture et explique comment installer et lancer Expo avec Express. Il précise l’adresse de l’API selon le navigateur, l’émulateur ou le téléphone et propose un scénario de démonstration entre le site et l’application.

### `AGENTS.md` · Les consignes de développement dans ce dossier

**Fichier** [Ouvrir `AGENTS.md`](AGENTS.md)

Ce fichier décrit les conventions du projet Expo, les commandes de vérification et l’organisation des routes et de la configuration native. Il accompagne le projet comme documentation de contribution.

### `LICENSE` · La licence incluse dans le modèle

**Fichier** [Ouvrir `LICENSE`](LICENSE)

Le fichier contient la notice MIT associée au modèle Expo. Les images de configuration ci-dessous proviennent de ce projet de départ.

### Ressources de `assets/`

Les fichiers d’images fournissent des ressources visuelles à Expo ou proviennent des anciens écrans d’exemple. Le code applicatif de `src/` charge les couvertures depuis les objets `Book`. Le dossier `assets/` fournit surtout l’habillage de démarrage et les icônes du modèle.

| Fichier | Rôle dans le projet actuel |
| --- | --- |
| `assets/expo.icon/icon.json` | Décrit l’icône iOS et ses calques. Référencé via le dossier `expo.icon` dans `app.json`. |
| `assets/expo.icon/Assets/expo-symbol 2.svg` | Calque vectoriel du symbole utilisé par `icon.json`. |
| `assets/expo.icon/Assets/grid.png` | Calque de grille utilisé par `icon.json`. |
| `assets/images/icon.png` | Icône générale configurée par Expo. |
| `assets/images/android-icon-background.png` | Calque arrière de l’icône adaptative Android. |
| `assets/images/android-icon-foreground.png` | Calque avant de l’icône adaptative Android. |
| `assets/images/android-icon-monochrome.png` | Calque monochrome de l’icône adaptative Android. |
| `assets/images/favicon.png` | Icône de l’onglet d’Expo Web. |
| `assets/images/splash-icon.png` | Image du plugin d’écran de démarrage. |
| `assets/images/expo-badge.png` | Badge du modèle d’origine. |
| `assets/images/expo-badge-white.png` | Variante blanche du badge du modèle d’origine. |
| `assets/images/expo-logo.png` | Logo de démonstration du modèle d’origine. |
| `assets/images/logo-glow.png` | Image d’effet lumineux du modèle d’origine. |
| `assets/images/react-logo.png` | Logo React du modèle d’origine. |
| `assets/images/react-logo@2x.png` | Variante haute densité du logo React. |
| `assets/images/react-logo@3x.png` | Variante très haute densité du logo React. |
| `assets/images/tabIcons/home.png` | Icône Accueil des anciens onglets. |
| `assets/images/tabIcons/home@2x.png` | Variante haute densité de l’ancienne icône Accueil. |
| `assets/images/tabIcons/home@3x.png` | Variante très haute densité de l’ancienne icône Accueil. |
| `assets/images/tabIcons/explore.png` | Icône Explorer des anciens onglets. |
| `assets/images/tabIcons/explore@2x.png` | Variante haute densité de l’ancienne icône Explorer. |
| `assets/images/tabIcons/explore@3x.png` | Variante très haute densité de l’ancienne icône Explorer. |
| `assets/images/tutorial-web.png` | Image du tutoriel affiché par l’ancien écran de démonstration. |

## 7. Serveur Express et données

### `server/server.js` · L’API HTTP commune

**Fichier** [Ouvrir `server.js`](../server/server.js)

Le script `npm start` à la racine exécute `node server/server.js`. `require('express')` fournit le serveur et ses routes, `require('multer')` fournit le middleware de chargement de fichiers et `require('../shared/books.json')` lit les données initiales. `express()` construit `app`, puis `app.listen(PORT, ...)` ouvre le port 3000 après l’enregistrement des routes et du middleware d’erreur.

#### Initialisation du catalogue et identifiants

```js
const books = [...initialBooks];
let nextBookId = Math.max(...initialBooks.map((book) => book.id)) + 1;
```

La copie du tableau reçoit les nouvelles annonces. Le prochain identifiant est le plus grand identifiant de démonstration augmenté de un. `nextBookId++` affecte une valeur au livre puis prépare la suivante. Les requêtes de clients différents utilisent le même tableau tant qu’elles joignent le même processus Express. Au redémarrage de ce processus, le tableau repart du JSON initial.

#### Origines autorisées et lecture avec `GET /api/books`

Le premier `app.use('/api/books', ...)` lit le header `Origin`. `webOrigins` inclut `http://localhost:8081`, `http://127.0.0.1:8081` et les origines ajoutées via `BOOKSWAP_WEB_ORIGINS`, séparées par des virgules. Quand une origine appartient à la liste, le middleware la place dans `Access-Control-Allow-Origin`. `Vary: Origin` indique que cet en-tête peut changer selon le client. `next()` transmet ensuite la demande à la route. Ce contrôle d’origine concerne la lecture des réponses par les navigateurs. Le site Vite utilise son proxy `/api` en développement.

```js
app.get('/api/books', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: 'Success', books });
});
```

Express sérialise le tableau courant en JSON. `Cache-Control: no-store` demande aux clients et intermédiaires de ne pas stocker cette réponse dans leur cache HTTP. Quand Expo recharge le catalogue, il peut ainsi récupérer les dernières annonces reçues par le serveur.

#### Publication avec `POST /api/books`

```js
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
```

1. `upload.single('cover')` s’exécute avant la fonction de réponse de la route. Il décode le `multipart/form-data`. Les champs arrivent dans `req.body` et la couverture facultative dans `req.file`. Le buffer de la photo reste en mémoire, avec une limite de 5 Mio.
2. Le serveur lit `title`, `author`, `year` et `description` depuis `req.body ?? {}`. Il exige des chaînes non vides pour le titre et l’auteur. Quand `year` est fourni, `Number(year)` doit être un entier entre 1000 et 2100. Une validation échouée renvoie HTTP 400 et `Failure`. Le formulaire envoie aussi `condition`. Le serveur n’utilise pas ce champ pour construire le livre. `year` sert à la validation.
3. Si une photo existe, le serveur combine le type MIME de `req.file` et les octets de `req.file.buffer` encodés en base64 dans une data URL. Sans photo, il donne une URL d’image de remplacement. `BookCard` utilise la même propriété `image` dans les deux situations.
4. Express crée un livre `{ id, title, author, description, image }`, retire les espaces autour des textes, puis utilise `Aucune description.` si nécessaire. `books.unshift(book)` insère le livre au début du catalogue partagé. La réponse HTTP 200 contient `{ status: 'Success', book }`.

```js
const image = req.file
  ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
  : 'https://placehold.co/200x300?text=Sans+photo';
```

#### Réponses et traitement des erreurs

| Réponse | Sens dans BookSwap | Conséquence côté Expo |
| --- | --- | --- |
| `200` et `{ status: 'Success', books }` | Le `GET` a fourni le catalogue. | `refresh()` met à jour la liste. |
| `200` et `{ status: 'Success', book }` | Le `POST` a créé et ajouté le livre. | `recordShare` actualise le contexte et l’écran peut se fermer. |
| `400` et `{ status: 'Failure' }` | Titre, auteur ou année invalide. | Le formulaire affiche un refus et garde les données. |
| `413` et `{ status: 'Failure' }` | `LIMIT_FILE_SIZE` signalé par Multer. | Le composant reçoit un message sur la limite de 5 Mio. |
| `500` et `{ status: 'Failure' }` | Une autre erreur est parvenue au middleware d’erreur. | Le service signale un refus de l’envoi. |

Express reconnaît le middleware d’erreur à ses quatre paramètres `err`, `req`, `res`, `next`. Le code répond spécialement à `LIMIT_FILE_SIZE`, puis journalise les autres erreurs avec `console.error(err)` avant de renvoyer HTTP 500.

### `shared/books.json` · Les données de départ

**Fichier** [Ouvrir `books.json`](../shared/books.json)

Ce tableau contient les six livres de démonstration. Leurs identifiants vont de 1 à 6. Chaque objet contient exactement les champs utiles à une carte et au type `Book`. Express l’utilise au démarrage. Le site Vite l’utilise aussi comme liste de départ. Expo, lui, récupère son catalogue courant avec `GET /api/books`.

### Du bouton Partager au nouveau livre visible

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant F as share.tsx
    participant S as services/books.ts
    participant E as server.js
    participant C as catalogue.tsx
    U->>F: Valide le formulaire
    F->>F: Contrôle les champs et verrouille la soumission
    F->>S: shareBook avec brouillon et couverture facultative
    S->>E: POST /api/books en multipart
    E->>E: Multer lit les champs et le fichier
    alt Publication acceptée
        E->>E: Insère le livre dans le tableau partagé
        E-->>S: HTTP 200, Success et book
        S-->>F: Retourne book
        F->>C: recordShare(book)
        F-->>U: Retour vers le catalogue si le formulaire est actif
        C->>E: GET /api/books au retour du focus
        E-->>C: Catalogue courant
    else Publication refusée
        E-->>S: HTTP 400, 413 ou 500 et Failure
        S-->>F: Remonte une erreur
        F-->>U: Affiche le message et conserve le formulaire
    end
```

## 8. Démonstration et questions de révision

### Parcours à montrer

1. Ouvrir le catalogue Expo. Chercher `etranger` et retrouver `L’Étranger`. Présenter `TextInput`, le contexte et `filterBooks`.
2. Ouvrir le menu hamburger. Montrer les liens Accueil et Catalogue. Dans le navigateur, élargir la fenêtre pour passer à deux puis trois colonnes.
3. Demander la localisation. Expliquer la différence entre les coordonnées renvoyées par l’appareil, le libellé de BigDataCloud et le cache du libellé.
4. Lancer un partage sans titre ou avec une année invalide. Expliquer que la validation du formulaire évite la requête. Réessayer avec des données valides et une couverture facultative.
5. Montrer la nouvelle carte, puis recharger le site Vite ou rafraîchir le catalogue Expo sur un autre client. Expliquer pourquoi un seul serveur reçoit et redistribue la liste.

```sh
npm run lint --prefix frontend-mobile
npm run typecheck --prefix frontend-mobile
node --check server/server.js
```

Ces commandes vérifient les règles de code, les types et la syntaxe du serveur. Dans `frontend-mobile/`, `npx expo export --platform all` prépare les bundles Android, iOS et web. Les manipulations de la caméra physique et les permissions du système se vérifient pendant une démonstration sur appareil.

### Questions à savoir expliquer à l’oral

| Question | Ce qu’il faut savoir montrer |
| --- | --- |
| Pourquoi le fournisseur est-il autour de `Stack` ? | Les deux routes partagent la liste et peuvent appeler les actions du contexte. |
| Pourquoi la recherche réagit-elle à la frappe ? | `onChangeText` actualise `query`. Le rendu recalcule la liste filtrée à chaque changement de `query` ou de `books`. |
| Pourquoi des fonctions de largeur différentes selon la plateforme ? | Sur l’appareil, React Native fournit les dimensions. Sur le web, l’abonnement écoute le navigateur et coordonne le premier rendu avec le HTML statique. |
| Que fait `key={columns}` ? | La liste redémarre avec la bonne structure de rangées quand le nombre de colonnes change. |
| Pourquoi utiliser une référence et un état pendant le partage ? | La référence empêche immédiatement un double clic. L’état rend cet envoi visible dans l’interface. |
| Comment une lecture ancienne est-elle empêchée d’écraser la liste ? | La nouvelle lecture ou la publication annule la requête précédente. Le code vérifie le signal et l’identité de la demande avant d’appliquer les résultats. |
| Pourquoi transmettre un `File` sur mobile ? | L’URI donne un chemin vers la photo. Le `File` fournit les données que le sérialiseur multipart d’Expo peut joindre à la requête. |
| Où va la photo après publication ? | Multer la reçoit en mémoire. Le serveur l’encode en data URL et l’associe au livre dans le catalogue. |
| Pourquoi un rechargement de l’app conserve-t-il les livres tant que le serveur tourne ? | La liste de référence est dans Express. Le `GET` repart de ce tableau à chaque nouvelle lecture. |
| Pourquoi l’adresse IP du PC compte-t-elle sur téléphone ? | Le téléphone est un autre appareil. L’URL de l’API doit désigner le poste qui exécute Express. |
