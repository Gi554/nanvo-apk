# Règles du projet

Nanvo garde l'argent de gens qui gagnent leur vie au jour le jour. Une erreur d'affichage sur un montant ou un double débit leur coûte une journée de travail. Ces règles passent avant la vitesse.

## 1. Argent

1. **Le serveur a toujours raison.** L'appli n'additionne pas un solde, ne calcule pas une pénalité et ne devine pas un statut. Elle affiche ce que le serveur renvoie.
2. **Un montant est un entier de FCFA.** Jamais de nombre à virgule dans un calcul. Les montants reçus sous forme de texte (`"500.00"`) sont convertis à un seul endroit, à l'entrée.
3. **Un paiement en attente n'est pas un paiement réussi.** Trois états à l'écran : en attente, réussi, échoué. « Réussi » ne s'affiche que si le serveur l'a confirmé.
4. **Aucune relance automatique d'un paiement ou d'un retrait.** Si la réponse se perd, l'appli demande au serveur ce qui s'est passé avant de proposer de recommencer.
5. **Chaque action d'argent porte une clé unique** (`Idempotency-Key`), créée avant le premier envoi et réutilisée tant que l'issue est inconnue.
6. **Pas d'action d'argent hors connexion.** On ne met jamais un paiement en file pour plus tard.
7. **Avant de confirmer, on montre tout** : montant, numéro, réseau, pénalité, montant reçu.

## 2. Sécurité

1. Les jetons de connexion vont dans le stockage sécurisé du téléphone (`expo-secure-store`), jamais dans `AsyncStorage`.
2. Aucun secret dans l'appli : tout ce qui est dans un APK peut être lu. Les clés FeexPay restent sur le serveur.
3. Aucun mot de passe, code, jeton, numéro complet ou pièce d'identité dans les journaux ni les rapports d'erreur.
4. L'appli se verrouille après 2 minutes en arrière-plan. Empreinte ou code pour rouvrir, et encore avant un retrait.
5. Photo de la pièce d'identité : envoyée puis effacée du téléphone. Jamais dans la galerie.
6. Captures d'écran bloquées sur la pièce d'identité et les codes de vérification.
7. HTTPS uniquement. L'appli de test et l'appli réelle ont deux identifiants et deux serveurs distincts.
8. La clé de signature Android ne va jamais dans le dépôt. Elle est sauvegardée à deux endroits : la perdre peut bloquer les mises à jour.

## 3. Code

1. TypeScript strict. Pas de `any`, pas de `@ts-ignore` sans une phrase qui l'explique.
2. Toute réponse du serveur est vérifiée (Zod) avant d'être utilisée. Une réponse inattendue donne un message clair, pas un écran blanc.
3. Un écran n'appelle jamais le serveur directement : il passe par sa fonctionnalité (voir `docs/architecture.md`).
4. Couleurs, tailles et espacements viennent du thème. Aucune couleur écrite à la main dans un écran.
5. Tous les textes sont dans les fichiers de langue, dès le premier écran. Le français d'abord, le fon et le yoruba ensuite.
6. Une nouvelle dépendance se justifie dans la PR : à quoi elle sert, son poids, si elle est maintenue.
7. Les paquets Expo s'installent avec `npx expo install`, pour rester sur des versions compatibles.

## 4. Écrans

1. Une action principale par écran. Le montant est le plus gros texte.
2. Chaque écran prévoit cinq cas : chargement, vide, erreur, hors connexion, contenu.
3. Zones tactiles de 48 px au moins, texte jamais sous 16, contraste de 4,5 au moins.
4. Une couleur ne porte jamais l'information seule : elle est accompagnée d'un mot.
5. L'appli reste utilisable avec la taille de texte du téléphone à 130 % et avec le lecteur d'écran TalkBack.
6. Les mots sont ceux de la charte : « Posez votre pièce », pas « Effectuez un versement ».
7. Une erreur dit ce qui s'est passé et quoi faire. Pas de code technique.
8. Les animations s'arrêtent si le téléphone demande moins d'animations.

## 5. Petits téléphones et petit réseau

À tenir sur un Android à 2 Go de mémoire, en 3G :

| Mesure | Limite |
|---|---|
| Ouverture jusqu'au premier écran utile | 3 secondes, sans compter le film d'ouverture (4 secondes, passé d'un toucher) |
| Taille du téléchargement | 30 Mo |
| Données pour une cotisation complète | 100 Ko |
| Défilement des listes | Sans saccade visible |

Ces limites sont des objectifs. On les mesure dès la première version et à chaque étape.

## 6. Tests

1. Obligatoires pour tout ce qui touche à l'argent, à la connexion et aux montants affichés.
2. Pour chaque paiement, on teste au minimum : réussite, refus, réponse perdue, double appui, appli fermée pendant l'attente.
3. Un bug corrigé arrive avec le test qui l'aurait attrapé.
4. Avant de livrer une version : essai complet sur un vrai téléphone d'entrée de gamme.

## 7. Git

**Une fonctionnalité = une branche = une PR vers `dev`, avec plusieurs petits commits.**

### Avant de coder

- Partir de `dev` à jour. Nommer la branche `feat/…`, `fix/…`, `docs/…` ou `outil/…`.
- Montrer la liste ordonnée des commits prévus avant toute modification. Viser 4 à 10 commits pour une tâche normale, moins pour une petite tâche.
- Selon le besoin, avancer dans cet ordre — base de données, lecture des données, logique, écran ou API, textes, tests de bout en bout, documentation.

### À chaque étape

- Un commit porte une idée qu'on peut expliquer en une phrase sans « et ». Séparer les déplacements ou renommages, les corrections de bugs et les ajouts de fonctionnalités.
- Inclure les tests dans le même commit ou juste après. Vérifier les types, le style et les tests concernés avant de valider chaque étape. Chaque commit doit laisser le projet fonctionnel.
- Faire le commit dès que l'étape est prête. Ne jamais attendre la fin pour découper le travail.
- Écrire en français au format `type: ce que ça change`. Types admis — `feat`, `fix`, `test`, `refactor`, `docs`, `outil`. Exemple — `feat: lire l'historique FeexPay par jour`. Éviter « modifs », « suite » ou « wip ».
- Ne pas ajouter Codex comme coauteur.
- Interdits — commits vides ou artificiels, fragments qui ne fonctionnent pas seuls, modification suivie de son annulation pour gonfler le nombre de commits.

### Livraison

- Aucun envoi direct sur `main`, `dev` ou `test`.
- Ouvrir une seule PR de fonctionnalité vers `dev`. Lister les commits dans l'ordre avec l'effet de chacun et les vérifications réalisées. Joindre une capture pour tout écran modifié.
- Après relecture et contrôles au vert, seule une personne autorisée peut fusionner. Toujours choisir **Create a merge commit**. Ne jamais utiliser le squash ni le rebase pour fusionner.
- Terminer la fonctionnalité avant la suivante. La promotion de `dev` vers `main` passe par une PR distincte selon les autorisations habituelles. Vérifier son contenu pour éviter de publier d'autres travaux par inadvertance.

## 8. Une tâche est finie quand

- [ ] elle marche sur un vrai téléphone ;
- [ ] les cinq cas d'écran sont faits ;
- [ ] les tests passent ;
- [ ] les textes sont dans les fichiers de langue ;
- [ ] elle a été relue.
