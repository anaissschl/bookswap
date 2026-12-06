# Migration vers React · historique

La référence React avant mise en conformité est le commit `a640d72` sur `bookswap-react`. Vite servait déjà le frontend, Node exécutait `server/server.js` et le proxy relayait `/api`. Le catalogue était passé aux composants React, avec filtres et ajouts pilotés par l’état d’`App`. Express renvoyait l’objet `book`, ce qui permettait de mettre à jour immédiatement l’écran.

À cette étape, `useLocation` gérait déjà BigDataCloud et le cache `userLocation`. `useCamera` encapsulait l’accès à la caméra et le canvas. Les composants de navigation, les formulaires et la modale reposaient sur React-Bootstrap. Un seul `custom.scss` chargeait Bootstrap au complet, avec des seuils `md` et `lg` de 679 et 923 px.

Le README du modèle Vite a été récupéré à l’identique depuis le commit `82f8a8d`. [Archive du README](README-TEMPLATE-HISTORIQUE.md)

Le guide final décrit l’application actuelle. [Guide de révision](../revision-finale/GUIDE-REVISION.md)
