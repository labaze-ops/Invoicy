-- Migration 1: Add user profile columns
ALTER TABLE user ADD COLUMN bio LONGTEXT DEFAULT NULL;
ALTER TABLE user ADD COLUMN phone VARCHAR(20) DEFAULT NULL;
ALTER TABLE user ADD COLUMN website VARCHAR(255) DEFAULT NULL;
ALTER TABLE user ADD COLUMN address VARCHAR(255) DEFAULT NULL;
ALTER TABLE user ADD COLUMN city VARCHAR(100) DEFAULT NULL;
ALTER TABLE user ADD COLUMN postal_code VARCHAR(20) DEFAULT NULL;
ALTER TABLE user ADD COLUMN country VARCHAR(100) DEFAULT NULL;
ALTER TABLE user ADD COLUMN preferences JSON DEFAULT NULL;

-- Migration 2: Create reminder table
CREATE TABLE IF NOT EXISTS reminder (
    id INT AUTO_INCREMENT NOT NULL,
    invoice_id INT NOT NULL,
    user_id INT NOT NULL,
    reminder_type VARCHAR(50) NOT NULL DEFAULT 'email',
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    scheduled_at DATETIME NOT NULL,
    sent_at DATETIME DEFAULT NULL,
    message LONGTEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_invoice_id (invoice_id),
    KEY idx_user_id (user_id),
    KEY idx_scheduled_at (scheduled_at),
    KEY idx_status (status),
    CONSTRAINT fk_reminder_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    CONSTRAINT fk_reminder_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Migration 3: Create invoice_analytics table
CREATE TABLE IF NOT EXISTS invoice_analytics (
    id INT AUTO_INCREMENT NOT NULL,
    invoice_id INT NOT NULL,
    user_id INT NOT NULL,
    risk_score INT NOT NULL DEFAULT 50,
    risk_level VARCHAR(50) NOT NULL DEFAULT 'MEDIUM',
    payment_probability DECIMAL(3,2) NOT NULL DEFAULT 0.5,
    insights JSON DEFAULT NULL,
    recommendations JSON DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY unique_invoice_analytics (invoice_id),
    KEY idx_user_id (user_id),
    KEY idx_risk_score (risk_score),
    CONSTRAINT fk_analytics_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    CONSTRAINT fk_analytics_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Record migrations as executed
INSERT IGNORE INTO doctrine_migration_versions (version, executed_at) VALUES
('DoctrineMigrations\\Version20261217104000', NOW()),
('DoctrineMigrations\\Version20261217104100', NOW()),
('DoctrineMigrations\\Version20261217104200', NOW());
