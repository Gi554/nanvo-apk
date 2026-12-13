# À corriger sur le serveur

Constaté en lisant le code de `nanvo_backend` (`main`, commit 9b4876d) le 13 décembre 2026. Ces corrections se font dans le dépôt du serveur, une PR chacune.

## Avant tout paiement réel

**1. Un client peut être débité sans que sa cotisation soit enregistrée.**
`cotisation_pension` et `tontine_cotiser` n'enregistrent la transaction qu'après la réponse de FeexPay. Si FeexPay met plus de 20 secondes, tout est annulé en base. Si le client confirme quand même, la confirmation arrive avec une référence inconnue et elle est ignorée.
À faire : enregistrer la transaction et sa clé avant l'appel, la garder « à vérifier » en cas de délai dépassé, et rattacher la confirmation grâce à `callback_info`.

**2. Un double envoi sur l'épargne crée deux paiements.**
`POST /epargne/cotiser/` crée une nouvelle cotisation à chaque appel. Les tontines ont une protection, pas l'épargne. `POST /epargne/retraits/` a le même défaut.
À faire : accepter un en-tête `Idempotency-Key` et renvoyer le premier résultat si la clé est déjà connue.

**3. Un retrait ne demande aucune confirmation d'identité.**
Un téléphone déverrouillé suffit. L'argent part sur le numéro du compte, ce qui limite le risque sans le supprimer.
À faire : exiger le mot de passe ou un code personnel au moment du retrait.

**4. L'attestation dit que l'épargne est « bloquée ».**
Le membre peut la retirer juste après.
À faire : corriger le texte, ou bloquer réellement le montant.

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

**9. Rien ne permet d'imposer une mise à jour.**
À faire : une adresse qui renvoie la version minimale acceptée.

## Avant le Play Store

**10. Le membre ne peut pas supprimer son compte.**
Google l'exige pour les applis qui permettent d'en créer un.
À faire : une demande de suppression, avec le sort de l'épargne restante et les durées de conservation légales.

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

**14. N'importe qui peut entrer dans une tontine, même dans l'épargne personnelle d'un autre membre. À corriger avant l'ouverture au public.**
`POST /tontines/<id>/rejoindre/` n'a besoin que d'un numéro, et les numéros se suivent : 1, 2, 3… Une fois entré, on lit le nom et le téléphone de tous les membres. L'épargne personnelle est rangée dans une tontine, elle s'ouvre donc de la même façon. L'appli en ressort aussitôt, mais ne peut pas empêcher un autre programme de le faire.
À faire : refuser `rejoindre` sur les tontines `[sys:pension]`, et remplacer le numéro par un code d'invitation impossible à deviner, que l'organisateur peut renouveler.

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

**20. L'attestation affirme une chose fausse. À corriger avant de la montrer à une microfinance.**
Le PDF dit que le montant est « épargné et bloqué » et qu'il peut servir de « garantie pour une demande de crédit ». Or rien n'est bloqué : le membre peut tout retirer le lendemain. De plus, le « montant garanti » ajoute des intérêts estimés, qui ne sont ni versés ni retirables.
À faire, au choix : écrire que le document montre seulement l'épargne à une date, avec le solde sans intérêts ; ou bloquer vraiment la somme tant que l'attestation est valable. La page de vérification du QR code doit dire la même chose.
