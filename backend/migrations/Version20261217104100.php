<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Create reminder table for invoice reminders
 */
final class Version20261217104100 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create reminder table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE reminder (
            id INT AUTO_INCREMENT NOT NULL,
            invoice_id INT NOT NULL,
            user_id INT NOT NULL,
            reminder_type VARCHAR(50) NOT NULL DEFAULT \'email\',
            status VARCHAR(50) NOT NULL DEFAULT \'pending\',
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE reminder');
    }
}
