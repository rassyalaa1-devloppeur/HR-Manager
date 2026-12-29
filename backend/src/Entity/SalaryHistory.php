<?php

namespace App\Entity;

use App\Repository\SalaryHistoryRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SalaryHistoryRepository::class)]
class SalaryHistory
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private ?float $ancienSalaire = null;

    #[ORM\Column]
    private ?float $nouveauSalaire = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    private ?\DateTime $dateModificatio = null;

    #[ORM\ManyToOne(inversedBy: 'salaryHistories')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Employee $employee = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getAncienSalaire(): ?float
    {
        return $this->ancienSalaire;
    }

    public function setAncienSalaire(float $ancienSalaire): static
    {
        $this->ancienSalaire = $ancienSalaire;
        return $this;
    }

    public function getNouveauSalaire(): ?float
    {
        return $this->nouveauSalaire;
    }

    public function setNouveauSalaire(float $nouveauSalaire): static
    {
        $this->nouveauSalaire = $nouveauSalaire;
        return $this;
    }

    public function getDateModificatio(): ?\DateTime
    {
        return $this->dateModificatio;
    }

    public function setDateModificatio(\DateTime $dateModificatio): static
    {
        $this->dateModificatio = $dateModificatio;
        return $this;
    }

    public function getEmployee(): ?Employee
    {
        return $this->employee;
    }

    public function setEmployee(?Employee $employee): static
    {
        $this->employee = $employee;
        return $this;
    }
}