<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261217123100 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Widen invoice amount columns and align user contact columns with the entities';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE invoices CHANGE amount_ht amount_ht NUMERIC(15, 2) DEFAULT NULL, CHANGE amount_ttc amount_ttc NUMERIC(15, 2) NOT NULL');
        $this->addSql('ALTER TABLE user CHANGE phone phone VARCHAR(255) DEFAULT NULL, CHANGE city city VARCHAR(255) DEFAULT NULL, CHANGE postal_code postal_code VARCHAR(255) DEFAULT NULL, CHANGE country country VARCHAR(255) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException();
    }
}
