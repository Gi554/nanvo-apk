# Nanvo APK

Application Android des membres Nanvo. React Native, Expo SDK 58, TypeScript.

- [Règles du projet](REGLES.md)
- [Architecture](docs/architecture.md)
- [Préparer Nanvo Test sur iPhone](docs/ios.md)
- [À corriger sur le serveur](docs/serveur-a-corriger.md)

## Démarrer

```
npm install
npm start
```

`npm run verifier` contrôle les types, le style et les tests.

## Démarrer Nanvo Test sur le simulateur iPhone

Sur macOS, installer Xcode avec un simulateur iPhone et CocoaPods. Ouvrir Xcode une première fois pour terminer sa configuration. Depuis la racine du dépôt, lancer `npm ci` puis `npm run ios`. Expo génère le projet natif local, le compile et ouvre l’application. Le dossier `ios/` reste hors de Git.

Sur Windows, `npx expo export --platform ios --output-dir dist/ios` vérifie la création du bundle JavaScript et des ressources. La compilation native nécessite macOS.

## Obtenir l'APK

Chaque PR fabrique un APK de test : onglet **Actions** du dépôt, dernière exécution, fichier `nanvo-test-apk`.

`main` : version stable. `dev` : staging.
