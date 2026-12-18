# Consignes Codex pour Nanvo

Travailler en français. Avant de coder, lire [les règles](REGLES.md) et [l’architecture](docs/architecture.md). Pour les échanges avec l’API, consulter [les points à corriger côté serveur](docs/serveur-a-corriger.md).

Pour iOS, suivre le [parcours de validation iPhone](docs/ios.md). Conserver les parcours Android existants.

Appliquer la [règle Git commune](REGLES.md#7-git) à chaque fonctionnalité.

1. Montrer les commits prévus dans l’ordre avant de modifier les fichiers. Viser 4 à 10 étapes utiles, moins pour une petite tâche.
2. Créer une branche dédiée depuis `dev`. Dès qu’une étape fonctionne, contrôler types, style et tests concernés, puis la committer en français. Garder les tests avec leur changement ou juste après.
3. Préserver les changements de l’utilisateur. Ne jamais ajouter Codex comme coauteur ni créer de commits pour le nombre.
4. Ouvrir une seule PR de fonctionnalité vers `dev` avec le détail des commits. Respecter les droits de fusion et la procédure de promotion. Utiliser uniquement **Create a merge commit**. Aucun envoi direct sur `test`, `dev` ou `main`.
