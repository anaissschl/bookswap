# BookSwap · React Native et Expo

BookSwap dispose d’un site React/Vite dans [`frontend/`](../frontend) et d’une application React Native dans `frontend-mobile/`. Les deux clients utilisent le catalogue et le formulaire de partage d’Express. La version Expo s’exécute sur Android, iOS et dans un navigateur via React Native Web.

## 1. Analyse du dossier de départ

Le dossier était un projet généré avec Expo SDK 58, React Native 0.88, TypeScript et Expo Router. L’entrée `expo-router/entry` du manifeste chargeait `_layout.tsx`, qui montait une navigation par onglets. `index.tsx` affichait « Welcome to Expo » et `explore.tsx` présentait les exemples du modèle. Le reste de `src` habillait ces écrans et `assets` contenait les icônes et l’écran de démarrage du modèle. Il n’y avait pas encore d’écran BookSwap, d’appel à Express ni de flux caméra. `app.json` configurait déjà les cibles Android, iOS et navigateur. `tsconfig.json` active TypeScript strict et l’alias `@/`.

Le projet conserve la configuration Expo Router et remplace les écrans de démonstration par les parcours BookSwap. Les dossiers natifs Android et iOS sont générés par Expo lors d’une compilation native. Le nom affiché est BookSwap, avec les ressources d’icône du modèle Expo.

## 2. Structure actuelle

| Emplacement | Rôle |
| --- | --- |
| `src/app/_layout.tsx` | Configure la pile Expo Router, le catalogue partagé entre les écrans et la modale de partage. |
| `src/app/index.tsx` | Catalogue, recherche par titre ou auteur, localisation et accès au partage. Le catalogue se recharge au retour sur cet écran et par geste de rafraîchissement sur mobile. |
| `src/components/navbar.tsx` | Navbar inspirée de la version Bootstrap. Le menu est repliable sous 768 dp et visible au-delà. Accueil et Catalogue défilent vers leurs sections. Mes livres, Messages et Profil restent des liens de présentation. |
| `src/components/BookGrid.tsx` | Gère la `FlatList`, les colonnes, le rendu des cartes et le rafraîchissement. L’écran fournit les livres filtrés et le contenu d’en-tête. |
| `src/app/share.tsx` | Formulaire, validation et envoi. Un échec conserve le formulaire. Un succès ajoute le livre au catalogue et ramène au premier écran. |
| `src/components/` | Boutons, cartes et contrôles de caméra réutilisés dans les écrans. |
| `src/models/book.ts` | Types des livres, choix d’état et recherche insensible aux accents et à la casse. |
| `src/services/books.ts` | Adresse de l’API, lecture du catalogue et envoi multipart avec `expo/fetch`. Sur mobile, `expo-file-system` ouvre la couverture comme `File` à partir de son URI. Sur le web, l’image est convertie en `Blob`. |
| `src/state/catalogue.tsx` | États du catalogue, du filtre et du message de confirmation. Protège contre une réponse de lecture tardive. |
| `src/hooks/use-location-label.ts` | Demande la position au premier plan, géocode avec BigDataCloud et garde le libellé en cache pendant 24 h. |
| `src/services/location-cache.*` | Utilise le stockage privé Expo FileSystem sur mobile et `localStorage` sur le web. |
| `src/constants/bookswap.ts` | Reprend la palette verte, crème et ambre du site web dans les composants React Native. |
| `app.json` | Nom de l’application, configuration des cibles et messages d’autorisation de la caméra et de la localisation. |

### Ce qu’on réutilise du site

React et ses hooks restent les mêmes. Le site affiche du HTML et applique les classes Bootstrap compilées par Sass. L’application Expo affiche des composants React Native comme `View`, `Text`, `TextInput` et `FlatList`, mis en forme avec `StyleSheet`. `CameraView` remplace le couple vidéo et Canvas pour la capture sur mobile. La capture est facultative. Son aperçu est associé au formulaire ouvert, puis la couverture publiée est renvoyée par l’API avec le livre.

```mermaid
flowchart LR
    Vite[Site React Vite] <-->|GET et POST /api/books| API[Express et Multer]
    Expo[React Native Expo] <-->|GET et POST /api/books| API
    Seed[shared/books.json] --> API
    API --> Catalogue[Catalogue en mémoire]
```

## 3. Démarrer les deux interfaces

Utiliser Node.js 22.13 ou une version LTS compatible plus récente. Depuis la racine, installer les dépendances une fois.

```sh
npm ci
npm ci --prefix frontend
npm ci --prefix frontend-mobile
```

Ouvrir un terminal par serveur.

| Interface | Commande depuis la racine | Accès |
| --- | --- | --- |
| API Express | `npm start` | Port 3000 |
| Site web Vite | `npm run dev --prefix frontend` | `http://localhost:5173` par défaut |
| Application Expo | `npm start --prefix frontend-mobile` | QR code Expo Go, `a` pour un émulateur Android, `i` pour un simulateur iOS sur macOS ou `w` pour le navigateur |
| Expo dans le navigateur uniquement | `npm run web --prefix frontend-mobile` | `http://localhost:8081` par défaut. Utiliser cette commande à la place de `npm start` pour le serveur Expo. |

### Configurer l’adresse de l’API

| Où tourne Expo ? | URL de l’API |
| --- | --- |
| Téléphone Android ou iPhone | Renseigner l’adresse IP locale du PC dans `frontend-mobile/.env.local`. |
| Émulateur Android officiel | `http://10.0.2.2:3000` par défaut. |
| Simulateur iOS ou navigateur sur le PC | `http://localhost:3000` par défaut. |

Sur un téléphone, connecter le PC et l’appareil au même réseau. Sur Windows, `ipconfig` affiche l’adresse IPv4 du PC sous la carte Wi-Fi. Copier `.env.example` vers `.env.local` et renseigner cette adresse. Exemple à adapter.

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.42:3000
```

Relancer Expo après le changement, puis ouvrir le QR code dans Expo Go compatible avec le SDK 58. Si le catalogue reste indisponible, ouvrir l’URL `http://<adresse-du-PC>:3000/api/books` dans le navigateur du téléphone pour vérifier la connexion à Express. Le mode tunnel de Metro concerne le chargement du bundle Expo. L’API Express garde sa propre adresse.

Pour héberger Expo Web sur une autre origine, renseigner `EXPO_PUBLIC_API_URL` avec l’adresse HTTPS de l’API avant l’export. Côté Express, `BOOKSWAP_WEB_ORIGINS` peut contenir les origines autorisées, séparées par des virgules. Les origines locales `http://localhost:8081` et `http://127.0.0.1:8081` sont déjà prévues. Pour Vite, conserver un accès à `/api` sur la même origine via le proxy de l’hébergement, comme en développement.

## 4. Démonstration et vérifications

1. Ouvrir le site Vite et l’application Expo. Tester le menu sous et au-dessus de 768, puis chercher `etranger` dans le catalogue. Les cartes passent à deux colonnes à 768 et à trois à 992.
2. Depuis Expo, partager un livre avec ou sans couverture. Vérifier le retour au catalogue et le message de succès.
3. Recharger le site Vite et vérifier que le même livre apparaît. Partager un deuxième livre sur Vite et rafraîchir le catalogue Expo.
4. Sur un appareil avec caméra, ouvrir puis retourner la caméra, capturer une couverture et vérifier son aperçu. Refuser une permission pour vérifier que le reste du formulaire fonctionne.

```sh
npm run lint --prefix frontend
npm run build --prefix frontend
npm run lint --prefix frontend-mobile
npm run typecheck --prefix frontend-mobile
cd frontend-mobile
npx expo export --platform all
```

L’export Expo génère les bundles Android, iOS et web. Une application autonome à installer nécessite une compilation native. Le catalogue partagé se réinitialise au redémarrage d’Express. Le déploiement de l’API sur Internet et la publication dans les boutiques sont des opérations distinctes.

Le lint Vite et Expo, la vérification TypeScript et les exports ont réussi. Dans Chrome, le test a couvert le partage entre les deux interfaces dans les deux sens, les contrôles du formulaire et une capture virtuelle envoyée à Express. La géolocalisation a utilisé des coordonnées et une réponse de géocodage simulées. L’exécution sur un appareil Android ou iOS physique reste à vérifier.

- [Documentation Expo Router](https://docs.expo.dev/router/introduction/)
- [Caméra · Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/camera/)
- [Localisation · Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/location/)
- [Stockage de fichiers · Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)
