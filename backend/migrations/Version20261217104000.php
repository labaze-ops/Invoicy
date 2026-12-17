<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Add user profile columns (bio, phone, website, address, city, postal_code, country, preferences)
 */
final class Version20261217104000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add user profile columns';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user ADD COLUMN bio LONGTEXT DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN phone VARCHAR(20) DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN website VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN address VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN city VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN postal_code VARCHAR(20) DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN country VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD COLUMN preferences JSON DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user DROP COLUMN bio');
        $this->addSql('ALTER TABLE user DROP COLUMN phone');
        $this->addSql('ALTER TABLE user DROP COLUMN website');
        $this->addSql('ALTER TABLE user DROP COLUMN address');
        $this->addSql('ALTER TABLE user DROP COLUMN city');
        $this->addSql('ALTER TABLE user DROP COLUMN postal_code');
        $this->addSql('ALTER TABLE user DROP COLUMN country');
        $this->addSql('ALTER TABLE user DROP COLUMN preferences');
    }
}
