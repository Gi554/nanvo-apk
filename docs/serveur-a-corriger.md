# À corriger sur le serveur

Constaté en lisant le code de `nanvo_backend` (`main`, commit 9b4876d) le 13 décembre 2026. Ces corrections se font dans le dépôt du serveur, une PR chacune.

## Avant tout paiement réel

**1. Corrigé sur le serveur de test (PR 48) : un paiement est enregistré avant l'appel à FeexPay, puis retrouvé si la réponse se perd.**
Reste à faire : l'essayer avec la sandbox de FeexPay avant la production.

**2. Corrigé sur le serveur de test (PR 49) : avec l'en-tête `Idempotency-Key`, un envoi répété ne crée qu'une pièce ou qu'un retrait.**
L'appli l'envoie. Reste à faire : l'ajouter au site.

**3. Corrigé sur le serveur de test (PR 42) : un retrait demande un code à 4 chiffres.** Voir le point 22 pour le site.

**4. L'attestation dit que l'épargne est « bloquée ».** Voir le point 20.

## Avant les premiers utilisateurs

**5. Corrigé sur le serveur de test (PR 51) : la session de l'appli dure 30 jours et repart à chaque usage.**
Le site et l'équipe Nanvo gardent 8 heures.

**6. Corrigé sur le serveur de test (PR 52) : les essais sont comptés par numéro, avec une limite large par adresse.**
Avant, changer l'en-tête `X-Forwarded-For` suffisait aussi pour échapper à toutes les limites.

**7. Les notifications ne marchent que dans un navigateur.**
À faire : accepter les jetons de notification Android.

**8. Les erreurs sont des phrases, sans code.**
L'appli ne peut pas distinguer « solde insuffisant » de « montant trop petit » ni traduire.
À faire : ajouter un champ `code` stable à côté de `detail`.

**9. Corrigé sur le serveur de test (PR 45) : `APP_VERSION_MINIMALE` impose une mise à jour.**
À chaque livraison de l'appli, il faut augmenter `versionCode` dans `app.json`, sinon le réglage ne sert à rien.

## Avant le Play Store

**10. Corrigé sur le serveur de test (PR 44) : le membre peut supprimer son compte.**
Reste à faire avant le Play Store : fixer avec un juriste combien de temps garder l'historique et les pièces d'identité, puis les effacer à cette date. Google demande aussi une page web qui explique comment supprimer son compte.

**11. `DEMO_MODE` renvoie le code de vérification dans la réponse.** Voir le point 25.

## Ajouté en faisant le profil

**12. Corrigé sur le serveur de test (PR 47) : changer de numéro demande le mot de passe et un code envoyé au nouveau numéro.**
Reste à décider : un délai après une réinitialisation du mot de passe.

**13. Corrigé sur le serveur de test (PR 46) : un nouveau mot de passe déconnecte les autres appareils.**

## Ajouté en faisant les tontines

**14. Corrigé sur le serveur de test (PR 40 et 41) : on entre avec un code secret, puis l'accord de l'organisateur.**
Reste à faire : passer la correction en production, et changer le bouton « Rejoindre » du site, qui utilise encore le numéro.

**15. Corrigé sur le serveur de test (PR 53) : l'organisateur peut retirer un membre avant le démarrage.**

**16. Corrigé sur le serveur de test (PR 53) : la commission est dans `GET /tontines/<id>/`, et figée au démarrage.**

**17. Corrigé sur le serveur de test (PR 53) : payer une tontine avant son démarrage est refusé.**
À faire avant la production : chercher les cotisations validées sans tour, hors épargne personnelle, et rendre cet argent.

## Ajouté en faisant les retraits

**18. Corrigé sur le serveur de test (PR 49).** Voir le point 2.

**19. Corrigé sur le serveur de test (PR 54) : on n'envoie plus d'argent sur un réseau non choisi.**
Le serveur mettait MTN par défaut. Un paiement réussi confirme maintenant le réseau du membre ; sinon il doit le choisir avant de retirer.

## Ajouté en faisant l'attestation

**20. L'attestation affirmait une chose fausse. Corrigé (nanvo_backend PR 39), en ligne sur le serveur de test.**
Elle montre maintenant l'épargne sans intérêts, et à part l'argent fermé au coffre-fort. Les anciennes attestations sont signalées à la vérification.

**21. Corrigé sur le serveur de test (PR 43) : le QR code ouvre une page de vérification.**
Reste à faire : la servir sous une adresse `nanvo.app`, qui inspire plus confiance que celle de l'API.

**22. Corrigé sur le serveur de test (nanvo_backend PR 63, nanvo-frontend PR 31) : le code de retrait est obligatoire.**
Le site le demande, et le fait choisir à ceux qui n'en ont pas.
En production : livrer le serveur, puis aussitôt le site. Vérifier que `RETRAIT_CODE_OBLIGATOIRE` n'est pas à `False` dans la configuration.

## Ajouté en corrigeant les envois d'argent

**23. Corrigé sur le serveur de test (PR 50) : un envoi sans réponse de FeexPay n'est plus remboursé ni relancé à l'aveugle.**
À faire avant la production : vérifier chez FeexPay les anciens retraits et versements échoués sans référence.

**24. Corrigé sur le serveur de test (PR 55) : une coupure pendant le renouvellement de la session ne déconnecte plus le membre.**

## Ajouté en cherchant les failles

**25. Revue de sécurité du 14 décembre 2026 : sept corrections sur le serveur de test (PR 56 à 62).**
Le détail est dans ces PR, pas ici : ce dépôt est public et la production n'est pas encore à jour.
Avant la production : mettre les responsables dans le groupe « Support Lead », et vérifier que `SECRET_KEY` et `KYC_ENCRYPTION_KEY` sont réglées.
À faire sur le site : demander le mot de passe pour changer d'e-mail.

## Pièce d'identité

**26. Règle décidée le 14 décembre 2026 : pièce envoyée pour entrer dans une tontine, validée dès que de l'argent bouge.**
- Sur le serveur de test (PR 64) : il faut avoir envoyé sa pièce pour créer une tontine ou y entrer.
- Sur le serveur de test (PR 66) : il faut une pièce validée pour cotiser. Une tontine ne démarre que si la pièce de chaque membre est validée.
- Sur le serveur de test (PR 65) : il faut une pièce validée pour retirer ou recevoir la cagnotte.
- L'équipe vérifie les pièces sur le site, dans `/backoffice/kyc` (nanvo_backend PR 34, nanvo-frontend PR 32). Il faut être dans le groupe « Conformité KYC ».

En production : livrer l'écran de l'équipe avant la règle, sinon les retraits restent bloqués.

À confirmer avec un juriste : ce que la loi impose avant d'accepter de l'argent.
