# Fiche de révision rapide · BookSwap

## Ce qu’on présente

BookSwap est un catalogue d’échange de livres. React affiche, filtre et actualise les livres. Bootstrap structure et présente l’interface. Sass personnalise Bootstrap à la compilation. Vite sert et compile le frontend. Express et Multer reçoivent les partages.

## Démarrage en deux terminaux

| Action depuis la racine | Commande |
| --- | --- |
| Installer | `npm ci` puis `npm ci --prefix frontend` |
| API | `npm start` sur `localhost:3000` |
| Interface | `npm run dev --prefix frontend`, généralement sur `localhost:5173` |
| Vérifier | `npm run lint --prefix frontend` et `npm run build --prefix frontend` |

`npm test` signale qu’aucun script de test n’est déclaré. `frontend/dist/` contient le résultat du build. Le proxy Vite relaie `/api` vers Express en développement.

## Le code à savoir expliquer

| Sujet | Réponse courte |
| --- | --- |
| `createRoot` | Relie React à `#root`, déclaré dans `index.html`, et déclenche le premier rendu. |
| `useState` | Garde une valeur entre deux rendus et planifie une mise à jour. `App` possède les livres, le filtre et le message de succès. |
| Props | Le parent transmet des données et fonctions. `onSuccess(book)` fait remonter le résultat du partage à `App`. |
| `useEffect` et `useRef` | L’effet synchronise le flux ou les événements Bootstrap avec React. La ref garde le nœud, le flux ou un verrou sans nouveau rendu. |
| `useCallback` | Stabilise une fonction selon ses dépendances. `stop` peut être utilisé par l’effet de la modale. |
| `setBooks((current) => [newBook, ...current])` | Reçoit la liste à jour, crée un tableau et insère le livre en tête. Un filtre actif peut le masquer. |
| Recherche | NFD, retrait des diacritiques, minuscules et `includes`. Elle réagit à la frappe. |
| Menu et modale | Bootstrap lit les attributs `data-bs-*`. L’ouverture focalise le champ Titre, la fermeture arrête le flux et remet le formulaire à zéro. |
| Géolocalisation | `getCurrentPosition` donne les coordonnées. BigDataCloud résout région et pays. Le cache `userLocation` dure 24 h. |
| Caméra et Canvas | `getUserMedia` fournit le flux, `drawImage` copie une image, `track.stop()` libère la caméra. Préférence caméra arrière. |
| Deux formats d’image | `toDataURL` pour l’écriture `lastCoverPhoto`. `toBlob` pour joindre `cover.jpg` au formulaire. |
| HTTP | `FormData` donne du multipart. Multer lit le fichier en mémoire. Express renvoie JSON, `200 Success`, `400 Failure` ou `500 Failure`. |

## Bootstrap et Sass en trois minutes

1. Montrer `row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4`. À partir de 768 px, deux cartes par rangée. À partir de 992 px, trois. Montrer `col-12 col-md-6` dans la modale.
2. Montrer `_variables.scss` avant les variables Bootstrap. `!default` utilise les valeurs déjà définies. `$primary` participe à la couleur du bouton principal et au halo des champs.
3. Montrer `map.merge` dans `main.scss`. L’API Utilities génère `mh-camera`, `shadow-nav` et `shadow-dialog` à partir des valeurs ajoutées. `_layout.scss` utilise `media-breakpoint-up(md)` et `_components.scss` garde les effets visuels particuliers.

## Démonstration et périmètre

Tester un mot sans accent, redimensionner la fenêtre, ouvrir la modale au clavier, montrer un champ requis et partager un livre. Vérifier le `POST` dans l’onglet Réseau et retrouver le livre en tête de liste. Le catalogue revient aux six livres initiaux après rechargement. Les coordonnées et la caméra dépendent des permissions du navigateur et d’un contexte sécurisé. Le code actuel écrit la dernière couverture sans la restaurer. La photo de profil, le basculement de caméra, Nominatim et `GET /api/books` ne sont pas implémentés dans la version de référence.

[Guide complet](GUIDE-REVISION.md) · [Compte rendu des vérifications](MISE-EN-CONFORMITE.md)
