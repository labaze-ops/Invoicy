# Invoicy - Guide d'Installation et d'Utilisation

## 🚀 Nouvelles Fonctionnalités Implémentées

### 1. **Profil Utilisateur Moderne**
- Interface moderne et intuitive avec Material UI
- Sections tabulaires pour l'organisation des informations
- Édition facile des informations personnelles
- Gestion des coordonnées professionnelles
- Paramètres et préférences utilisateur

### 2. **Gestion Complète des Factures**
- **CRUD Operations**:
  - ✅ Créer une facture
  - ✅ Modifier une facture
  - ✅ Supprimer une facture
  - ✅ Consulter les détails
- Interface intuitive avec filtrage par statut
- Statuts multiples: Brouillon, Envoyée, En attente, Payée, En retard

### 3. **Système de Rappels Intelligents**
- Rappels automatiques programmés
- 3 niveaux de rappel:
  - 7 jours avant la date d'échéance
  - 1 jour avant la date d'échéance
  - Le jour de la date d'échéance
- Support Email (extensible pour SMS et notifications push)
- Suivi du statut (pending, sent, failed)

### 4. **Analyse IA des Factures**
- **Génération d'insights intelligents**:
  - Détection des factures voluminouses
  - Analyse des délais de paiement
  - Évaluation du risque client
  
- **Scoring de risque** (0-100):
  - Facteurs considérés: montant, délai, historique client
  - Recommandations automatiques
  
- **Prévisions de paiement**:
  - Probabilité de paiement estimée
  - Conseils de relance adaptés au niveau de risque

### 5. **Dashboard Analytique Complet**
- **Métriques clés**:
  - Nombre total de factures
  - Montant total des factures
  - Montant payé
  - Montant en attente
  - Montant en retard
  - Taux de paiement global

- **Visualisations**:
  - Graphique en camembert: Distribution par statut
  - Barre de progression: Taux de paiement
  - Tableau synthétique: Résumé financier
  - Liste d'alertes: Factures à risque élevé

## 📋 Installation

### Backend (Symfony)

1. **Cloner le projet**
```bash
cd /workspaces/Invoicy/backend
```

2. **Installer les dépendances**
```bash
composer install
```

3. **Créer la base de données**
```bash
php bin/console doctrine:database:create
```

4. **Exécuter les migrations**
```bash
php bin/console doctrine:migrations:migrate
```

5. **Charger les données de test** (optionnel)
```bash
php bin/console doctrine:fixtures:load
```

6. **Démarrer le serveur**
```bash
symfony serve
```

### Frontend (Next.js)

1. **Cloner le projet**
```bash
cd /workspaces/Invoicy/frontend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer les variables d'environnement**
```bash
cp .env.example .env.local
# Éditer .env.local avec l'URL de l'API
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

4. **Démarrer le serveur de développement**
```bash
npm run dev
```

Accéder à: http://localhost:3000

## 🔌 API Endpoints

### Profil Utilisateur
- `GET /api/user/profile` - Récupérer le profil
- `PUT /api/user/profile` - Mettre à jour le profil
- `GET /api/user/dashboard` - Récupérer le dashboard avec analyses

### Factures
- `POST /api/invoices` - Créer une facture
- `GET /api/invoices` - Lister les factures
- `GET /api/invoices/{id}` - Récupérer une facture
- `PUT /api/invoices/{id}` - Mettre à jour une facture
- `DELETE /api/invoices/{id}` - Supprimer une facture

### Analyses IA
- `POST /api/invoices/{id}/analyze` - Analyser une facture
- `GET /api/invoices/{id}/insights` - Récupérer les analyses
- `POST /api/invoices/{id}/reminders` - Créer des rappels

### Rappels
- `POST /api/invoices/reminders/send` - Envoyer les rappels (Cron Job)

## 🗂️ Structure du Projet

### Backend
```
backend/
├── src/
│   ├── Entity/
│   │   ├── User.php              # Utilisateur avec nouveaux champs profil
│   │   ├── Invoices.php          # Factures
│   │   ├── Reminder.php          # Rappels programmés
│   │   └── InvoiceAnalytics.php  # Analyses IA
│   ├── Controller/Api/
│   │   ├── UserProfileApiController.php
│   │   ├── InvoiceApiController.php
│   │   └── InvoiceAnalyticsApiController.php
│   ├── Service/
│   │   ├── ReminderService.php
│   │   └── InvoiceAnalyticsService.php
│   └── Repository/
│       ├── InvoiceAnalyticsRepository.php
│       └── ReminderRepository.php
```

### Frontend
```
frontend/src/
├── app/
│   ├── dashboard/page.tsx      # Page du tableau de bord
│   ├── profile/page.tsx        # Page du profil utilisateur
│   └── invoices/page.tsx       # Page de gestion des factures
├── components/
│   ├── Profile/
│   │   └── UserProfilePage.tsx
│   └── Invoices/
│       ├── InvoiceManagementPage.tsx
│       └── DashboardPage.tsx
└── hooks/
    ├── useInvoices.ts
    └── useUserProfile.ts
```

## 🔐 Sécurité

- Authentification JWT
- Autorisation au niveau des ressources
- Validation des entrées utilisateur
- Protection CORS configurée
- Chiffrement des mots de passe

## ⚙️ Configuration Avancée

### Variables d'environnement Backend
```
DATABASE_URL=postgresql://user:password@localhost/invoicy
JWT_SECRET=your_jwt_secret_key
MAILER_DSN=smtp://user:password@mail.example.com:587?encryption=tls
```

### Variables d'environnement Frontend
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_NAME=Invoicy
NEXT_PUBLIC_APP_VERSION=1.0.0
```

## 📊 Rappels et Notifications

### Configuration du Cron Job

Pour envoyer automatiquement les rappels, configurez un cron job:

```bash
# Toutes les heures
0 * * * * cd /workspaces/Invoicy/backend && php bin/console app:send-reminders

# Ou utilisez Symfony Scheduler
php bin/console messenger:consume async --limit=10
```

## 🧪 Tests

### Backend
```bash
cd backend
php bin/phpunit
php bin/phpstan analyse src/
```

### Frontend
```bash
cd frontend
npm run test
npm run lint
```

## 📈 Améliorations Futures

- [ ] Export PDF des factures
- [ ] Intégration de paiement (Stripe, PayPal)
- [ ] Support multi-devise
- [ ] Calendrier des paiements
- [ ] Template de factures personnalisées
- [ ] Notifications SMS
- [ ] Application mobile
- [ ] Synchronisation bancaire
- [ ] Facturation automatique
- [ ] Intégration comptable

## 🤝 Support

Pour toute question ou problème, veuillez:
1. Consulter la documentation complète
2. Vérifier les logs du serveur
3. Ouvrir une issue sur GitHub

## 📄 Licence

Propriétaire - Tous droits réservés

---

**Version**: 1.0.0  
**Dernière mise à jour**: 2024
