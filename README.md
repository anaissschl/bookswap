# BookSwap

BookSwap est une application pédagogique d’échange de livres. Le catalogue React se filtre par titre ou par auteur. Le formulaire permet d’ajouter un livre avec une photo de couverture facultative.

## Lancer le projet

Utiliser une version de Node.js compatible avec les dépendances verrouillées. La version 22.23.4 a servi à la validation. Les deux `package-lock.json` correspondent à deux installations distinctes.

```sh
npm ci
npm ci --prefix frontend
```

Depuis la racine, ouvrir deux terminaux.

```sh
# Terminal 1, Express sur le port 3000
npm start

# Terminal 2, Vite sur le port 5173 par défaut
npm run dev --prefix frontend
```

Ouvrir `http://localhost:5173`. Lire le [déroulement du démarrage et du build](docs/revision-finale/GUIDE-REVISION.md#3-fonctionnement-et-exécution-de-lapplication) pour comprendre le proxy, le rôle des deux serveurs et les conditions d’accès aux API du navigateur.

```sh
npm run lint --prefix frontend
npm run build --prefix frontend
```

Le projet ne déclare pas de script `npm test`. Le rapport décrit les vérifications réalisées et leurs limites. [Mise en conformité et validation](docs/revision-finale/MISE-EN-CONFORMITE.md)

## Documentation

- [Guide de révision](docs/revision-finale/GUIDE-REVISION.md)
- [Fiche de révision rapide](docs/revision-finale/FICHE-REVISION-RAPIDE.md)
- [Index de la documentation et historique](docs/README.md)
