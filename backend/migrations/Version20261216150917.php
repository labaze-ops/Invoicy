<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261216150917 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add invoice due dates and reminder idempotency timestamps.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE invoices ADD due_date DATE DEFAULT NULL, ADD reminder_sent_at DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\'');
        $this->addSql('CREATE INDEX IDX_INVOICES_REMINDER_DUE ON invoices (reminder_sent_at, due_date, statut)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX IDX_INVOICES_REMINDER_DUE ON invoices');
        $this->addSql('ALTER TABLE invoices DROP due_date, DROP reminder_sent_at');
    }
}
