# Architecture

## Choix

| Besoin | Outil | Pourquoi |
|---|---|---|
| Appli | React Native avec Expo, SDK 58 | Version stable actuelle. Le SDK 59 vient de sortir, on attend qu'il se stabilise. |
| Langage | TypeScript strict | Déjà utilisé par l'équipe sur le site. |
| Navigation | Expo Router | Un fichier = un écran. |
| Données du serveur | TanStack Query | Cache, rechargement et états d'erreur sans code maison. |
| Vérification des réponses | Zod | Une réponse inattendue est détectée à l'entrée. |
| État local | Zustand | Uniquement la session et les préférences. |
| Jetons | expo-secure-store | Chiffré par le téléphone. |
| Dessins et animations | react-native-svg, Reanimated | Arches, pièces, ronde de tontine. |
| Tests | Jest, React Native Testing Library | Logique et écrans. Maestro pour les parcours complets. |

## Dossiers

```
src/
  app/              écrans (Expo Router), sans logique
  fonctionnalites/  un dossier par sujet
    session/  cotisation/  tontine/  epargne/  identite/  attestation/
      api.ts        appels au serveur
      schemas.ts    formes attendues (Zod)
      hooks.ts      ce que les écrans utilisent
      composants/
  ui/               boutons, champs, cartes, thème
  coeur/            client réseau, montants, erreurs, stockage sécurisé
  langues/          fr.json
```

**Sens des dépendances :** `app` utilise `fonctionnalites`, qui utilise `ui` et `coeur`. Jamais l'inverse. Une fonctionnalité n'importe pas les fichiers internes d'une autre.

## Parcours d'un paiement

1. Le membre choisit un montant et un réseau, puis voit le récapitulatif.
2. L'appli crée une clé unique, l'enregistre sur le téléphone, puis envoie la demande.
3. Le membre confirme avec son code Mobile Money.
4. L'appli interroge `GET /cotisations/<id>/statut/` : toutes les 3 secondes pendant 1 minute, puis toutes les 10 secondes.
5. Après 3 minutes sans réponse : « Nous attendons la confirmation. Vous serez prévenu. » Jamais « échec ».
6. Si l'appli a été fermée, elle reprend le suivi à l'ouverture.

## Deux applis

| | Test | Réelle |
|---|---|---|
| Nom affiché | Nanvo Test | Nanvo |
| Identifiant | `app.nanvo.test` | `app.nanvo` |
| Serveur | `api-test.nanvo.app` | À définir |
| Paiements | Simulés | Réels |

L'identifiant ne peut plus changer une fois l'appli publiée.

## Hors périmètre

Le back-office reste sur le web. L'appli est réservée aux membres.
