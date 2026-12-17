# 🗄️ Exécuter les Migrations - Invoicy

## Problème Rencontré
```
An exception occurred while executing a query: SQLSTATE[42S22]: Column not found: 1054 Unknown column 't0.bio'
```

**Cause**: Les colonnes du profil utilisateur n'ont pas été créées dans la base de données.

---

## ✅ Solution: 3 Options

### **Option 1: Avec Docker Compose (RECOMMANDÉ)**

```bash
# 1. Accédez à votre conteneur backend
docker-compose exec backend bash

# 2. Exécutez les migrations
php bin/console doctrine:migrations:migrate --no-interaction

# 3. Vérifiez
php bin/console doctrine:migrations:list
```

---

### **Option 2: Exécution Directe (Symfony Serve)**

```bash
cd /workspaces/Invoicy/backend

# 1. Exécutez les migrations
php bin/console doctrine:migrations:migrate --no-interaction

# 2. Vérifiez
php bin/console doctrine:migrations:list
```

---

### **Option 3: Exécution SQL Directe (MySQL Client)**

Si vous avez accès à MySQL directement:

```bash
# 1. Accédez à MySQL
mysql -h localhost -u root -p invoicy_db

# 2. Exécutez le script SQL
source /workspaces/Invoicy/backend/apply_migrations.sql;

# 3. Vérifiez les colonnes
DESCRIBE user;
SHOW TABLES;
```

---

## 📋 Migrations Appliquées

### Migration 1: Version20261217104000
✅ Ajoute 8 colonnes de profil à la table `user`:
- bio (LONGTEXT)
- phone (VARCHAR 20)
- website (VARCHAR 255)
- address (VARCHAR 255)
- city (VARCHAR 100)
- postal_code (VARCHAR 20)
- country (VARCHAR 100)
- preferences (JSON)

### Migration 2: Version20261217104100
✅ Crée la table `reminder`:
- Stocke les rappels automatiques
- Liens vers invoice et user
- Statuts: pending, sent, failed
- Indexes pour performance

### Migration 3: Version20261217104200
✅ Crée la table `invoice_analytics`:
- Stocke les analyses IA
- Scoring de risque (0-100)
- Insights et recommandations
- JSON pour flexibilité

---

## ✨ Après les Migrations

Vous pouvez maintenant:
1. ✅ Créer un compte utilisateur
2. ✅ Éditer le profil (tous les champs)
3. ✅ Créer des factures
4. ✅ Lancer les analyses IA
5. ✅ Générer des rappels automatiques

---

## 🔍 Vérification

```bash
# Vérifier les migrations appliquées
php bin/console doctrine:migrations:list

# Résultat attendu:
# Version20261217104000 - Add user profile columns ..................... [EXECUTED]
# Version20261217104100 - Create reminder table ......................... [EXECUTED]
# Version20261217104200 - Create invoice analytics table ................ [EXECUTED]
```

---

## ❌ Dépannage

### Erreur: "Could not find driver"
```bash
# Solution: Redémarrer le conteneur
docker-compose restart backend
docker-compose exec backend php bin/console doctrine:migrations:migrate
```

### Erreur: "Column already exists"
```bash
# Les migrations ont déjà été appliquées, c'est normal!
# Continuez sans problème.
```

### Erreur: Connexion BD refusée
```bash
# Vérifiez que MySQL est en cours d'exécution
docker-compose ps
docker-compose logs db
```

---

## 🎯 Prochaines Étapes

1. ✅ Exécuter les migrations
2. 🧪 Tester l'inscription
3. ✏️ Éditer le profil utilisateur
4. 📋 Créer des factures
5. 🎯 Lancer les analyses

---

**Besoin d'aide?** Consultez [QUICKSTART.md](QUICKSTART.md)

