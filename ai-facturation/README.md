# Service de relance Invoicy

Le service vérifie périodiquement les factures `en attente` ou `non payée`.
Une facture peut recevoir une seule relance lorsqu'elle est échue depuis au
moins sept jours. Après envoi, son statut devient `rappel envoyé` et
`reminder_sent_at` empêche un doublon. Une erreur de livraison laisse la facture
éligible pour un nouvel essai.

## Démarrage local

```sh
docker compose up --build
docker compose exec backend php bin/console doctrine:migrations:migrate --no-interaction
```

MailDev est le mode d'envoi par défaut; ses messages sont visibles sur
<http://localhost:1080>. Aucune adresse SMTP externe n'est utilisée par défaut.
Les factures déjà présentes auront une échéance vide après migration et ne
seront pas relancées avant qu'une date soit définie.

Une date peut être définie pour une facture appartenant à l'utilisateur
authentifié avec `PUT /api/invoices/{id}/due-date` et un corps JSON tel que
`{"dueDate":"2026-12-20"}`. Le champ est également renvoyé dans les réponses de
factures.

Pour autoriser explicitement un SMTP externe, configurer
`INVOICY_SMTP_MODE=smtp`, `INVOICY_SMTP_HOST`, `INVOICY_SMTP_PORT`,
`INVOICY_EMAIL_FROM` et, si nécessaire, `INVOICY_SMTP_USER`,
`INVOICY_SMTP_PASSWORD`, `INVOICY_SMTP_USE_SSL` ou
`INVOICY_SMTP_USE_STARTTLS` dans l'environnement d'exécution. Ne pas
enregistrer de secrets dans le dépôt.

## Politique et modèle

En l'absence du jeu de données et du modèle entraîné, le service utilise une
règle explicable pour choisir le ton du message : amical avant 30 jours de
retard, plus ferme à partir de 30 jours. Les templates sont disponibles en
français et en anglais; les pays non reconnus utilisent le français.

L'entraînement reste une étape optionnelle et distincte du conteneur runtime.
Il nécessite `training/client_behavior.csv` et les dépendances listées dans
`training/requirements.txt`. Le pipeline encode les pays avec
`OneHotEncoder(handle_unknown="ignore")`; le modèle généré n'est pas activé
automatiquement par le worker.

Le service s'exécute en continu et vérifie les factures toutes les heures par
défaut. Modifier `REMINDER_INTERVAL_SECONDS` pour ajuster cet intervalle.
