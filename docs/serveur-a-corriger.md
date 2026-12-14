# À corriger sur le serveur

Constaté en lisant le code de `nanvo_backend` (`main`, commit 9b4876d) le 13 décembre 2026. Ces corrections se font dans le dépôt du serveur, une PR chacune.

## Avant tout paiement réel

**1. Un client peut être débité sans que sa cotisation soit enregistrée.**
`cotisation_pension` et `tontine_cotiser` n'enregistrent la transaction qu'après la réponse de FeexPay. Si FeexPay met plus de 20 secondes, tout est annulé en base. Si le client confirme quand même, la confirmation arrive avec une référence inconnue et elle est ignorée.
À faire : enregistrer la transaction et sa clé avant l'appel, la garder « à vérifier » en cas de délai dépassé, et rattacher la confirmation grâce à `callback_info`.

**2. Un double envoi sur l'épargne crée deux paiements.**
`POST /epargne/cotiser/` crée une nouvelle cotisation à chaque appel. Les tontines ont une protection, pas l'épargne. `POST /epargne/retraits/` a le même défaut.
À faire : accepter un en-tête `Idempotency-Key` et renvoyer le premier résultat si la clé est déjà connue.

**3. Corrigé sur le serveur de test (PR 42) : un retrait demande un code à 4 chiffres.** Voir le dernier point pour le site.

**4. L'attestation dit que l'épargne est « bloquée ».** Voir le point 20.

## Avant les premiers utilisateurs

**5. La session dure 8 heures, même si on utilise l'appli.**
L'échéance est fixée à la connexion et ne bouge plus. Le membre devrait retaper son mot de passe chaque jour.
À faire : une session longue pour l'appli (30 jours sans activité), protégée par le verrouillage du téléphone.

**6. Les limites d'essais sont comptées par adresse internet.**
10 vérifications de code par heure et par adresse. Les opérateurs mobiles partagent souvent une adresse entre beaucoup de clients : de vrais membres peuvent être bloqués par d'autres.
À faire : compter par numéro de téléphone, avec une limite plus large par adresse.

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

**11. `DEMO_MODE` renvoie le code de vérification dans la réponse.**
Utile en test. À vérifier : désactivé en production.

## Ajouté en faisant le profil

**12. Le numéro de téléphone se change sans code. À corriger avant tout paiement réel.**
`PATCH /profil/` accepte un nouveau `phone` sans le vérifier, et les retraits comme les cagnottes partent vers ce numéro. Un téléphone laissé déverrouillé suffit pour détourner l'argent. L'appli n'envoie jamais ce champ, mais le serveur l'accepte toujours.
À faire : refuser `phone` dans `PATCH /profil/`, et créer un changement de numéro avec mot de passe et code envoyé au nouveau numéro.

**13. Changer de mot de passe laisse les autres téléphones connectés.**
À faire : fermer les autres sessions dans `password_change`. Même chose
quand le mot de passe est oublié, dans `password_reset_confirm`.

## Ajouté en faisant les tontines

**14. Corrigé sur le serveur de test (PR 40 et 41) : on entre avec un code secret, puis l'accord de l'organisateur.**
Reste à faire : passer la correction en production, et changer le bouton « Rejoindre » du site, qui utilise encore le numéro.

**15. L'organisateur ne peut pas retirer un membre avant le démarrage.**
À faire : une adresse pour exclure un membre tant que la tontine n'a pas démarré.

**16. La commission sur les cagnottes n'est annoncée nulle part avant le versement.**
Elle est à 0 aujourd'hui (`NANVO_COMMISSION_POURCENTAGE`). Si elle change, les membres verraient « cagnotte 15 000 FCFA » et recevraient moins.
À faire : la donner dans `GET /tontines/<id>/`, et la figer au démarrage de la tontine.

**17. `POST /tontines/<id>/cotiser/` accepte un paiement avant le démarrage.**
Ce paiement n'est rattaché à aucun tour, donc à aucune cagnotte. L'appli ne le propose pas.
À faire : refuser tant que la tontine n'a pas démarré.

## Ajouté en faisant les retraits

**18. Deux demandes de retrait identiques peuvent être créées par erreur.**
`POST /epargne/retraits/` n'a pas de clé pour reconnaître une demande déjà reçue. Si la réponse se perd, l'appli relit la liste avant de laisser recommencer, mais le serveur ne protège pas.
À faire : accepter un identifiant de demande unique envoyé par l'appli.

**19. Le serveur accepte un retrait sans réseau Mobile Money.**
L'envoi échoue alors après la validation par l'équipe. L'appli demande le réseau avant.
À faire : refuser la demande tant que `reseau_mobile_money` est vide.

## Ajouté en faisant l'attestation

**20. L'attestation affirmait une chose fausse. Corrigé (nanvo_backend PR 39), en ligne sur le serveur de test.**
Elle montre maintenant l'épargne sans intérêts, et à part l'argent fermé au coffre-fort. Les anciennes attestations sont signalées à la vérification.

**21. Corrigé sur le serveur de test (PR 43) : le QR code ouvre une page de vérification.**
Reste à faire : la servir sous une adresse `nanvo.app`, qui inspire plus confiance que celle de l'API.

**22. Le site ne demande pas le code de retrait.**
Le serveur de test le vérifie (PR 42). Un membre qui a choisi un code dans l'appli ne peut plus retirer depuis le site. Un membre sans code peut encore retirer sans rien prouver.
À faire : demander le code sur le site, ou y enlever le retrait, puis mettre `RETRAIT_CODE_OBLIGATOIRE=True` sur le serveur.
