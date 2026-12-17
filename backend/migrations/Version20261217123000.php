<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261217123000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Align reminder and invoice_analytics tables with their entities';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE reminder DROP FOREIGN KEY fk_reminder_user');
        $this->addSql('DROP INDEX idx_user_id ON reminder');
        $this->addSql('DROP INDEX idx_status ON reminder');
        $this->addSql('DROP INDEX idx_scheduled_at ON reminder');
        $this->addSql('ALTER TABLE reminder DROP user_id, CHANGE reminder_type reminder_type VARCHAR(255) DEFAULT NULL, CHANGE status status VARCHAR(50) NOT NULL, CHANGE scheduled_at scheduled_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', CHANGE sent_at sent_at DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', CHANGE created_at created_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', CHANGE updated_at updated_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\'');
        $this->addSql('CREATE INDEX IDX_REMINDER_STATUS ON reminder (status, scheduled_at)');
        $this->addSql('ALTER TABLE reminder RENAME INDEX idx_invoice_id TO IDX_REMINDER_INVOICE');

        $this->addSql('ALTER TABLE invoice_analytics DROP INDEX unique_invoice_analytics, ADD INDEX IDX_ANALYTICS_INVOICE (invoice_id)');
        $this->addSql('DROP INDEX idx_risk_score ON invoice_analytics');
        $this->addSql('ALTER TABLE invoice_analytics ADD ai_insights JSON NOT NULL, ADD payment_forecast LONGTEXT DEFAULT NULL, DROP risk_level, DROP payment_probability, DROP insights, CHANGE risk_score risk_score NUMERIC(5, 2) DEFAULT NULL, CHANGE created_at created_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', CHANGE updated_at updated_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\'');
        $this->addSql('ALTER TABLE invoice_analytics RENAME INDEX idx_user_id TO IDX_ANALYTICS_USER');
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException();
    }
}
