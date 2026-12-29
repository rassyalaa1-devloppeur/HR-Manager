<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261223003102 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE employee CHANGE dernier_diplome dernier_diplome VARCHAR(255) NOT NULL');
        $this->addSql('ALTER TABLE salary_history ADD employee_id INT NOT NULL');
        $this->addSql('ALTER TABLE salary_history ADD CONSTRAINT FK_B0BEEA878C03F15C FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE');
        $this->addSql('CREATE INDEX IDX_B0BEEA878C03F15C ON salary_history (employee_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE employee CHANGE dernier_diplome dernier_diplome VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE salary_history DROP FOREIGN KEY FK_B0BEEA878C03F15C');
        $this->addSql('DROP INDEX IDX_B0BEEA878C03F15C ON salary_history');
        $this->addSql('ALTER TABLE salary_history DROP employee_id');
    }
}
