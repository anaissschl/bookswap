# Mise en conformité Bootstrap, Sass et React

## Référence de l’audit

La refonte part du commit `a640d72` de la branche `bookswap-react`. L’audit a couvert React et son point d’entrée, les composants et hooks, les données et l’utilitaire de recherche, la feuille `custom.scss`, les dépendances, Vite, ESLint et Express. La version JavaScript de référence est `40b124f`. Les archives répertorient ces états et conservent le README d’origine du modèle Vite. [Index de la documentation](../README.md)

| Déjà en place | À traiter dans la refonte |
| --- | --- |
| Catalogue et recherche pilotés par l’état React, filtre mis à jour à la frappe. | Les conserver et simplifier le balisage de la grille avec `row-cols-*`. |
| Bootstrap déjà utilisé pour les cartes, la grille et plusieurs espacements. Palette déjà initialisée avant l’import de Bootstrap. | Remplacer les wrappers React-Bootstrap, sélectionner les partials nécessaires et faire porter les réglages par les variables Sass des composants. |
| Capture dans un canvas, envoi d’un `Blob` avec `FormData` et écriture locale de la dernière couverture. | Remplacer les objets `style` et arrêter le flux dès la fermeture de la modale, même si la demande de caméra se termine après la fermeture. |
| API Express et proxy Vite déjà opérationnels. Noms de champs et format JSON partagés entre les deux côtés. | Conserver le contrat HTTP. Remplacer les anciennes commandes Sass à la racine par l’entrée `npm start` de l’API. |
| Cache de localisation de 24 h, BigDataCloud et affichage du statut dans la navigation. | Conserver le fournisseur et le hook. Améliorer la disposition de la navigation pour laisser de la place aux libellés longs. |
| ESLint présent. | Exécuter le lint, le build et des contrôles de navigation et de partage. L’audit ne trouve aucun fichier ni script de test versionné. |

Le checkout de départ contient `frontend/src/styles/custom.scss` comme unique source SCSS active. Il ne contient aucun hero indépendant ni illustration SVG dans le JSX. Le code de localisation appelle BigDataCloud. L’appel caméra exprime une préférence pour l’arrière, sans commande dédiée de bascule. L’application écrit `lastCoverPhoto` mais ne restaure pas la photo, et le lien Profil ne mène à aucun écran. Express expose `POST /api/books` et le catalogue part d’un tableau React, sans route `GET /api/books`. La refonte porte sur le périmètre fonctionnel constaté dans le code.

## Configuration Sass

**Avant**

```scss
$grid-breakpoints: (
  xs: 0, sm: 576px, md: 679px, lg: 923px, xl: 1200px, xxl: 1400px
);

@import "bootstrap/scss/bootstrap";
```

**Après, extrait de `scss/main.scss`**

```scss
@import "bootstrap/scss/functions";
@import "variables";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/utilities";

$utilities: map.merge($utilities, "max-height", "values", (camera: $camera-max-height));
$utilities: map.merge($utilities, "shadow", "values", (nav: $navbar-shadow, dialog: $dialog-shadow));
```

Les composants utilisés et `utilities/api` suivent cet extrait. Les formulaires chargent les partials des libellés, champs et sélecteurs. Bootstrap lit les variables de palette et de composants avant la génération du CSS. Les points de rupture `md` et `lg` reprennent volontairement les valeurs natives, 768 et 992 px. Il y a donc une colonne de moins qu’avant entre 679 et 767 px, et entre 923 et 991 px. La modale et la navigation suivent les mêmes seuils que la grille et les formulaires. Les quatre fichiers sont détaillés dans le guide. [Guide, Sass et personnalisation graphique](GUIDE-REVISION.md#7-sass-et-personnalisation-graphique)

## Composants et styles remplacés

| Avant | Après | Justification |
| --- | --- | --- |
| `BsNavbar`, `Container`, `Nav` et leurs wrappers | `navbar navbar-expand-md bg-dark`, `container-fluid`, `navbar-nav`, `nav-link` et Collapse natif | Le balisage explicite montre la structure Bootstrap. Le module Collapse gère le repli et `aria-expanded`. |
| Positionnement de la recherche par des règles de largeur et `max-width: 678.98px` | `w-100`, `gap-2`, `my-2 my-md-0 mx-md-3` et un `max-width` via `media-breakpoint-up(md)` | Le formulaire remplit la largeur mobile. Sa limite en mode développé suit le seuil du menu. |
| `col-12 col-md-6 col-lg-4` sur chaque colonne du catalogue | `row-cols-1 row-cols-md-2 row-cols-lg-3` sur le parent et `col` sur chaque enfant | La règle de composition de la grille se lit à un seul endroit. |
| `background-color` forcée sur `.navbar.bg-dark` | `bg-dark` à partir de `$dark` | La couleur était déjà générée par Bootstrap. |
| `.card-body` fixait `padding: 1.25rem`. La carte redéclarait rayon, bordure et découpe via plusieurs utilitaires. | `$card-spacer-x`, `$card-spacer-y`, `$card-border-radius` et styles natifs de `card` | Bootstrap calcule les dimensions de carte et le rayon des éléments internes. |
| `.description` fixait une couleur, `.form-label` et `.modal-content` redéclaraient couleurs ou bordures | `text-body-secondary`, variables `$body-secondary-color`, `$form-label-*`, `$modal-content-border-color` et rayon `lg` de Bootstrap | Les valeurs de présentation sont consommées à la source ou par un utilitaire natif. |
| `Modal`, `Form`, `Row`, `Col`, `Alert` et `Button` de React-Bootstrap | `modal`, `modal-dialog modal-lg`, `form-control`, `form-select`, `row g-3`, `col-12 col-md-6`, `alert`, `btn` et variantes | Le navigateur traite les contraintes de formulaire. Modal natif gère le dialogue, l’arrière-plan, le focus et les demandes de fermeture. |
| Objets `style` sur `video` et `canvas` | `w-100`, `h-auto`, `rounded`, `border`, `object-fit-contain`, `bg-black`, `d-none` et `mh-camera` | Les utilitaires natifs couvrent la disposition et l’API Utilities génère la hauteur maximale spécifique. |
| Ombres spécifiques directement sur la navbar et la modale | `shadow-nav` et `shadow-dialog` générées depuis `$utilities` | Les ombres sont définies avec les autres paramètres du thème. |

**Avant, dans `CameraCapture.jsx`**

```jsx
style={{ width: '100%', maxHeight: '50vh', objectFit: 'contain', background: '#000' }}
```

**Après, dans `CameraCapture.jsx`**

```jsx
className={`w-100 mh-camera rounded object-fit-contain bg-black ${isOpen ? '' : 'd-none'}`}
```

Le SCSS propre aux composants conserve le recadrage de couverture par une hauteur de `200px`, l’interligne du titre, les ombres des boutons et les translations de survol. Les translations s’activent pour un pointeur précis qui permet le survol, si la préférence de mouvement l’autorise. Les transitions des composants utilisent le mécanisme Bootstrap de réduction de mouvement. Le favicon public est le SVG statique hérité, avec ses propres attributs graphiques.

## Modale, focus et cycle de vie caméra

Le remplacement du composant de modale impose de raccorder ses événements à React. `shown.bs.modal` place le focus dans le champ Titre. `hide.bs.modal` arrête les pistes et invalide la session courante. `hidden.bs.modal` remet à zéro l’aperçu et le formulaire. La Data API de Bootstrap restitue le focus au bouton d’ouverture. Une réponse HTTP tardive peut mettre le catalogue à jour et ses effets sur la modale restent limités à l’ouverture qui a lancé l’envoi. Le hook invalide les demandes caméra en cours lors de la fermeture. Un flux arrivé en retard est immédiatement arrêté. La capture attend que la vidéo puisse être lue. Un échec d’écriture dans `localStorage` garde le canvas disponible pour l’envoi.

## Fichiers concernés

- **Front et thème** `frontend/src/main.jsx`, `App.jsx`, `components/{books,layout,share}`, `hooks/useCamera.js` et `scss/{main.scss,_variables.scss,_layout.scss,_components.scss}`. `styles/custom.scss` est remplacé par le dossier `scss`.
- **Configuration** `frontend/index.html`, `vite.config.js`, les manifestes et verrous npm. React-Bootstrap est retiré du frontend et le générateur Vite inutilisé est retiré des dépendances de l’API.
- **Documentation** `README.md`, `frontend/README.md`, l’index `docs/README.md`, les deux dossiers historiques et les quatre documents de `docs/revision-finale/`.

## Vérification finale

| Vérification | Résultat |
| --- | --- |
| `npm test` à la racine et `npm test --prefix frontend` | Code de sortie 1, `Missing script: "test"`. |
| `npm run lint --prefix frontend` | ESLint terminé avec le code 0. |
| `npm run build --prefix frontend` | Build Vite terminé avec le code 0. |

Les contrôles de l’interface ont utilisé Chrome 158 en mode headless, avec Vite et Express lancés localement. Les captures du catalogue et du menu à 390 px, du catalogue à 1 440 px et de la modale à 390 px ont été examinées.

| Scénario navigateur ou HTTP | Résultat |
| --- | --- |
| Largeurs 320, 390, 576, 679, 767, 768, 820, 923, 991, 992, 1 024 et 1 440 px | Nombre de colonnes attendu, menu replié sous `md`, champ de recherche visible à partir de `md`, aucun débordement horizontal détecté. |
| Recherche et menu | Ouverture et fermeture du menu, valeur d’`aria-expanded`, recherche par titre et auteur sans accents et message sans résultat vérifiés. |
| Modale et formulaire | Focus d’entrée et de retour, maintien du focus au Tab, fermeture par Échap, croix et clic extérieur, colonnes mobile et bureau, champs requis et bornes de l’année vérifiés. |
| Géolocalisation | Coordonnées émulées dans Chrome, réponse du fournisseur simulée, affichage et cache de 24 h vérifiés avec rechargement et expiration. |
| Caméra et canvas | Caméra virtuelle Chrome, refus simulé, aperçu JPEG, écriture `lastCoverPhoto`, flux relâché à la capture et aux fermetures avant et après acquisition vérifiés. |
| Express et catalogue | Requêtes réelles de partage avec et sans couverture, fermeture au succès, insertion du livre et affichage du JPEG vérifiés. Un POST incomplet à Express a renvoyé `400 Failure`. L’interface a conservé la saisie après un refus simulé et une erreur réseau simulée. |
| Réponse asynchrone après réouverture | Avec le POST différé par le navigateur de test, Échap a fermé la modale pendant l’envoi. La réponse réelle d’Express a actualisé le catalogue en préservant la nouvelle ouverture et son brouillon. |

La vérification des sources React n’a trouvé ni attribut `style`, ni import de React-Bootstrap, ni détection de largeur en JavaScript. La seule adaptation de mise en page propre à BookSwap qui dépend de la largeur utilise `media-breakpoint-up(md)`. La requête qui porte sur le survol et le mouvement répond aux capacités et préférences du navigateur.

Les vérifications sur un téléphone physique et dans les autres moteurs de navigateur, la qualité d’image d’une caméra physique, le dialogue de permission propre à chaque système et un géocodage en direct avec les coordonnées d’un utilisateur réel n’ont pas été réalisés. Le navigateur a utilisé un flux et des coordonnées émulés. La vue Profil, la restauration de la couverture et la commutation entre caméras ne font pas partie du code actif et ne disposent donc d’aucun parcours à valider.
