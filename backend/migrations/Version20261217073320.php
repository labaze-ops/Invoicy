<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261217073320 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add one-time password reset token fields to users.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(
            'ALTER TABLE user ADD password_reset_token_hash VARCHAR(64) DEFAULT NULL, ADD password_reset_expires_at DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', ADD password_reset_requested_at DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', ADD UNIQUE INDEX UNIQ_USER_PASSWORD_RESET_TOKEN_HASH (password_reset_token_hash)',
        );
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user DROP INDEX UNIQ_USER_PASSWORD_RESET_TOKEN_HASH');
        $this->addSql('ALTER TABLE user DROP password_reset_token_hash, DROP password_reset_expires_at, DROP password_reset_requested_at');
    }
}
