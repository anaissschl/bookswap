# Ancienne version JavaScript · historique

Le commit `40b124f`, présent sur `main` au début de la révision, contient une page HTML rendue statiquement. Express servait `public/`, les fichiers de Bootstrap et les polices. La feuille `public/css/custom.css` était compilée depuis `scss/custom.scss` avec le script `npm run sass` de cette version. On peut consulter les fichiers archivés avec `git show 40b124f:public/index.html` ou `git show 40b124f:scss/custom.scss`.

`public/js/script.js` reconstruisait directement le catalogue et contenait la recherche et la localisation. `public/js/camera.js` dessinait le flux vidéo dans un canvas. `public/js/share.js` collectait le formulaire, envoyait `POST /api/books` et fermait la modale Bootstrap au succès. Le serveur de cette version renvoyait `Success` sans objet `book`. Un commentaire dans `share.js` décrit une piste de refactorisation autour d’une photo de profil, sans exécution de ce code.

L’arborescence historique est conservée dans Git. Pour exécuter la version React finale, consulter le [README actuel](../../README.md).
