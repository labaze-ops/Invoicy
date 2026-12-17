# 🚀 Guide de Démarrage Rapide - Invoicy

## ⚡ Démarrage en 5 minutes

### 1. Backend (Symfony)

```bash
cd backend

# Installer les dépendances
composer install

# Configurer la base de données
# Éditer .env si nécessaire
cp .env.local.example .env.local

# Créer et configurer la BD
php bin/console doctrine:database:create
php bin/console doctrine:migrations:migrate

# Démarrer le serveur
symfony serve

# Le serveur écoute sur http://localhost:8000
```

### 2. Frontend (Next.js)

```bash
cd frontend

# Installer les dépendances
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env.local

# Éditer .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Démarrer le serveur de développement
npm run dev

# L'application est accessible sur http://localhost:3000
```

## 🔗 Accès aux Pages

### URLs Principales

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | http://localhost:3000/dashboard | Tableau de bord avec analyses |
| Profil | http://localhost:3000/profile | Gestion du profil utilisateur |
| Factures | http://localhost:3000/invoices | Gestion des factures (CRUD) |
| Admin | http://localhost:3000/admin | Interface d'administration |

## 📝 Données de Test

### Créer un utilisateur de test

```bash
cd backend

# Via la console Symfony
php bin/console

# Créer un utilisateur (utiliser via fixture)
php bin/console doctrine:fixtures:load --env=test
```

Ou créer manuellement via l'API:

```bash
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstname": "Jean",
    "lastname": "Dupont",
    "password": "Password123!",
    "statut": "Entrepreneur individuel"
  }'
```

## 🔑 Authentification

### Login

```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!"
  }'
```

### Token JWT

Le token JWT est retourné et automatiquement utilisé par le frontend pour les requêtes suivantes.

## 🧪 Tester les Fonctionnalités

### 1. Créer une facture

```bash
curl -X POST http://localhost:8000/api/invoices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "invoice_number": "INV-001",
    "amount_ttc": "1500.00",
    "description": "Développement web",
    "statut": "sent",
    "due_date": "2025-01-31"
  }'
```

### 2. Analyser une facture (IA)

```bash
curl -X POST http://localhost:8000/api/invoices/1/analyze \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Créer des rappels

```bash
curl -X POST http://localhost:8000/api/invoices/1/reminders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "auto": true
  }'
```

### 4. Consulter le dashboard

```bash
curl http://localhost:8000/api/user/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🛠️ Commandes Utiles

### Backend

```bash
cd backend

# Vérifier la santé de l'application
php bin/console about

# Voir les routes disponibles
php bin/console debug:router

# Exécuter les tests
php bin/phpunit

# Vérifier la qualité du code
php bin/phpstan analyse src/

# Formater le code
php bin/php-cs-fixer fix src/
```

### Frontend

```bash
cd frontend

# Build pour la production
npm run build

# Lancer la production
npm start

# Linter
npm run lint

# Tests
npm run test

# Tests en mode watch
npm run test:watch
```

## 🐛 Dépannage

### L'API ne répond pas

1. Vérifier que Symfony écoute sur le port 8000
2. Vérifier les logs: `symfony console tail -f`
3. Vérifier les CORS: s'assurer que l'API autorise http://localhost:3000

### Le frontend ne se connecte pas à l'API

1. Vérifier que `NEXT_PUBLIC_API_URL` est correctement configurée
2. Vérifier que le serveur Symfony fonctionne
3. Ouvrir la console du navigateur (F12) pour voir les erreurs CORS

### La base de données ne se crée pas

1. Vérifier que MySQL/PostgreSQL est en cours d'exécution
2. Vérifier `DATABASE_URL` dans `.env.local`
3. Vérifier les permissions de l'utilisateur BD

## 📚 Documentation Complète

Voir [FEATURES.md](./FEATURES.md) pour la documentation complète des fonctionnalités.

## 🚢 Déploiement

### Docker

```bash
# Build les images
docker-compose build

# Démarrer les conteneurs
docker-compose up -d

# Exécuter les migrations
docker-compose exec backend php bin/console doctrine:migrations:migrate
```

### Vercel (Frontend)

```bash
vercel deploy
```

### Heroku ou autre (Backend)

```bash
# Push vers Heroku
git push heroku main
```

## 📞 Support

Pour toute question:
1. Consulter la documentation complète
2. Vérifier les logs (`symfony console tail -f` / navigateur F12)
3. Ouvrir une issue sur GitHub

---

**Bon développement! 🎉**
