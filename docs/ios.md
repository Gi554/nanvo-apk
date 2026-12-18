# Nanvo Test sur iPhone

Conserver la même application Expo, les écrans et les règles métier partagés avec Android. Isoler les différences liées au téléphone dans les modules concernés. Commencer sur le serveur de test, avec des données fictives.

## Première PR proposée — rendre Nanvo Test exécutable sur le simulateur iOS

Partir de `dev` sur `feat/ios-simulateur`. Présenter ce plan actualisé avant de coder. Inclure les tests de chaque changement dans son commit.

1. `feat: définir l’identité iOS de Nanvo Test` — configurer dans `app.json` le bundle `app.nanvo.test` prévu par l’architecture, le numéro de build et l’icône. Vérifier que l’export cible exclusivement `https://api-test.nanvo.app/api`.
2. `outil: ajouter une commande de démarrage sur simulateur iOS` — fournir `npm run ios` sur Mac. Documenter ses prérequis dans le même commit.
3. `test: exécuter le premier écran sous le profil Jest iOS` — conserver la suite Android, ajouter une exécution iOS indépendante et vérifier le démarrage sans session.
4. `outil: vérifier l’export iOS en intégration continue` — produire le bundle avec `npx expo export --platform ios` dans un job indépendant de l’APK.
5. `docs: consigner le premier essai sur simulateur iOS` — noter la version du système, le modèle simulé, le résultat réel et les anomalies. Joindre une capture sans données personnelles à la PR.

Sur Windows, contrôler les types, le style, les tests et l’export JavaScript. Pour vérifier le code natif, compiler sur un environnement macOS équipé de Xcode et ouvrir l’application sur simulateur. Sans cet essai, laisser la PR en brouillon et préciser le blocage. Un export réussi ne prouve pas que l’application démarre.

## PR suivantes par priorité

| Priorité | Fonctionnalité | Critère de validation |
|---|---|---|
| 1 | Identification auprès du serveur | Confirmer avec le serveur la valeur iOS de `X-Nanvo-Client` avant de changer `src/coeur/client.ts`. Tester la connexion, le renouvellement et l’expiration sur les deux plateformes. |
| 2 | Mise à jour | Vérifier le contrat de `/application/` pour chaque plateforme. Dans `src/fonctionnalites/version/api.ts`, empêcher toute redirection iPhone vers Google Play. Tester le lien absent, invalide ou destiné à Android. |
| 3 | Déverrouillage | Vérifier le stockage sécurisé, la demande Face ID en français, le refus, le retour au code et le verrouillage après deux minutes en arrière-plan. |
| 4 | Identité | Tester sur iPhone la caméra, le refus d’accès, la protection des données à l’écran et la suppression des fichiers temporaires. Documenter les limites de protection observées sur iOS. |
| 5 | Paiement | Simuler réussite, refus, double appui, réponse perdue et fermeture de l’application. Au retour, consulter le serveur sans réémettre le débit. |
| 6 | Rappels | Tester le consentement aux notifications, le refus et l’ouverture du bon écran depuis un rappel. |
| 7 | Accessibilité | Vérifier VoiceOver, le texte à 130 %, les zones sûres, le clavier et la réduction des animations sur petit écran. |

Pour chaque PR, suivre la [règle Git](../REGLES.md#7-git) et contrôler Android. Découper les corrections indépendantes en PR distinctes.

## Distribution de test

Confirmer l’accès à l’équipe Apple et la disponibilité de l’identifiant avant la signature. Préparer une compilation signée de Nanvo Test pour TestFlight. Garder certificats et clés de signature hors du dépôt. Vérifier sur un iPhone physique les parcours ci-dessus et joindre les résultats à la livraison. Réserver `app.nanvo` à la production.
