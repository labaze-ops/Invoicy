<?php

namespace App\Entity;

use App\Repository\InvoiceAnalyticsRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: InvoiceAnalyticsRepository::class)]
#[ORM\Index(name: 'IDX_ANALYTICS_INVOICE', columns: ['invoice_id'])]
#[ORM\Index(name: 'IDX_ANALYTICS_USER', columns: ['user_id'])]
class InvoiceAnalytics
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Invoices::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Invoices $invoice = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?User $user = null;

    #[ORM\Column(type: Types::JSON)]
    #[Groups(['analytics:read'])]
    private ?array $ai_insights = null; // AI-generated insights

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['analytics:read'])]
    private ?string $payment_forecast = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 5, scale: 2, nullable: true)]
    #[Groups(['analytics:read'])]
    private ?string $risk_score = null; // 0-100 score for payment risk

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['analytics:read'])]
    private ?array $recommendations = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $created_at = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $updated_at = null;

    public function __construct()
    {
        $this->created_at = new \DateTimeImmutable();
        $this->updated_at = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getInvoice(): ?Invoices
    {
        return $this->invoice;
    }

    public function setInvoice(?Invoices $invoice): static
    {
        $this->invoice = $invoice;
        return $this;
    }

    public function getUser(): ?User
    {
        return $this->user;
    }

    public function setUser(?User $user): static
    {
        $this->user = $user;
        return $this;
    }

    public function getAiInsights(): ?array
    {
        return $this->ai_insights;
    }

    public function setAiInsights(?array $ai_insights): static
    {
        $this->ai_insights = $ai_insights;
        return $this;
    }

    public function getPaymentForecast(): ?string
    {
        return $this->payment_forecast;
    }

    public function setPaymentForecast(?string $payment_forecast): static
    {
        $this->payment_forecast = $payment_forecast;
        return $this;
    }

    public function getRiskScore(): ?string
    {
        return $this->risk_score;
    }

    public function setRiskScore(?string $risk_score): static
    {
        $this->risk_score = $risk_score;
        return $this;
    }

    public function getRecommendations(): ?array
    {
        return $this->recommendations;
    }

    public function setRecommendations(?array $recommendations): static
    {
        $this->recommendations = $recommendations;
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->created_at;
    }

    public function setCreatedAt(\DateTimeImmutable $created_at): static
    {
        $this->created_at = $created_at;
        return $this;
    }

    public function getUpdatedAt(): ?\DateTimeImmutable
    {
        return $this->updated_at;
    }

    public function setUpdatedAt(\DateTimeImmutable $updated_at): static
    {
        $this->updated_at = $updated_at;
        return $this;
    }
}
