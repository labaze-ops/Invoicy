# Migration SQL pour les nouvelles entités

Cette migration ajoute les tables pour les fonctionnalités suivantes:
- Rappels (Reminders)
- Analyses IA (InvoiceAnalytics)
- Champs supplémentaires au profil utilisateur

## Instructions d'exécution

### Via Doctrine Migrations (Symfony)
```bash
cd backend
php bin/console make:migration
php bin/console doctrine:migrations:migrate
```

### SQL brut (si nécessaire)

```sql
-- Table pour les rappels
CREATE TABLE reminder (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    scheduled_at DATETIME NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    reminder_type VARCHAR(255) DEFAULT 'email',
    message LONGTEXT,
    sent_at DATETIME,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    INDEX IDX_REMINDER_INVOICE (invoice_id),
    INDEX IDX_REMINDER_STATUS (status, scheduled_at)
);

-- Table pour les analyses IA
CREATE TABLE invoice_analytics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    user_id INT NOT NULL,
    ai_insights JSON,
    payment_forecast LONGTEXT,
    risk_score DECIMAL(5, 2),
    recommendations JSON,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    INDEX IDX_ANALYTICS_INVOICE (invoice_id),
    INDEX IDX_ANALYTICS_USER (user_id)
);

-- Ajout des colonnes au profil utilisateur
ALTER TABLE user ADD COLUMN bio LONGTEXT AFTER logo;
ALTER TABLE user ADD COLUMN phone VARCHAR(255) AFTER bio;
ALTER TABLE user ADD COLUMN website VARCHAR(255) AFTER phone;
ALTER TABLE user ADD COLUMN address VARCHAR(255) AFTER website;
ALTER TABLE user ADD COLUMN city VARCHAR(255) AFTER address;
ALTER TABLE user ADD COLUMN postal_code VARCHAR(255) AFTER city;
ALTER TABLE user ADD COLUMN country VARCHAR(255) AFTER postal_code;
ALTER TABLE user ADD COLUMN preferences JSON AFTER country;
```

## Rollback

Pour annuler les migrations:
```bash
php bin/console doctrine:migrations:migrate prev
```

Ou en SQL brut:
```sql
DROP TABLE IF EXISTS invoice_analytics;
DROP TABLE IF EXISTS reminder;
ALTER TABLE user DROP COLUMN bio;
ALTER TABLE user DROP COLUMN phone;
ALTER TABLE user DROP COLUMN website;
ALTER TABLE user DROP COLUMN address;
ALTER TABLE user DROP COLUMN city;
ALTER TABLE user DROP COLUMN postal_code;
ALTER TABLE user DROP COLUMN country;
ALTER TABLE user DROP COLUMN preferences;
```
