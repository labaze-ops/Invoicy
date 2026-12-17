<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Create invoice_analytics table for AI analysis
 */
final class Version20261217104200 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create invoice analytics table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE invoice_analytics (
            id INT AUTO_INCREMENT NOT NULL,
            invoice_id INT NOT NULL,
            user_id INT NOT NULL,
            risk_score INT NOT NULL DEFAULT 50,
            risk_level VARCHAR(50) NOT NULL DEFAULT \'MEDIUM\',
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE invoice_analytics');
    }
}
