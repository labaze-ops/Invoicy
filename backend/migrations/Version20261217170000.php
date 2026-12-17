<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261217170000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Attach clients to their owner and split clients shared between several users';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE clients ADD user_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE clients ADD CONSTRAINT FK_C82E74A76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE');
        $this->addSql('CREATE INDEX IDX_C82E74A76ED395 ON clients (user_id)');

        // Chaque client appartient d'abord au premier utilisateur qui l'a facturé.
        $this->addSql('UPDATE clients c SET c.user_id = (SELECT MIN(i.user_id) FROM invoices i WHERE i.client_id = c.id)');

        // Les clients partagés entre plusieurs utilisateurs sont dupliqués pour chacun d'eux.
        $this->addSql('INSERT INTO clients (firstname, lastname, company_name, email, phone, country, town, user_id)
            SELECT DISTINCT c.firstname, c.lastname, c.company_name, c.email, c.phone, c.country, c.town, i.user_id
            FROM invoices i
            INNER JOIN clients c ON c.id = i.client_id
            WHERE i.user_id IS NOT NULL AND c.user_id IS NOT NULL AND c.user_id <> i.user_id');
        $this->addSql('UPDATE invoices i
            INNER JOIN clients old_c ON old_c.id = i.client_id
            INNER JOIN clients new_c ON new_c.user_id = i.user_id
                AND new_c.id <> old_c.id
                AND new_c.company_name = old_c.company_name
                AND new_c.email = old_c.email
            SET i.client_id = new_c.id
            WHERE old_c.user_id <> i.user_id');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE clients DROP FOREIGN KEY FK_C82E74A76ED395');
        $this->addSql('DROP INDEX IDX_C82E74A76ED395 ON clients');
        $this->addSql('ALTER TABLE clients DROP user_id');
    }
}
