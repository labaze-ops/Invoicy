<?php

namespace App\Entity;

use App\Repository\ReminderRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: ReminderRepository::class)]
#[ORM\Index(name: 'IDX_REMINDER_INVOICE', columns: ['invoice_id'])]
#[ORM\Index(name: 'IDX_REMINDER_STATUS', columns: ['status', 'scheduled_at'])]
class Reminder
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Invoices::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Invoices $invoice = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['reminder:read', 'reminder:write'])]
    private ?\DateTimeImmutable $scheduled_at = null;

    #[ORM\Column(length: 50)]
    #[Groups(['reminder:read', 'reminder:write'])]
    private ?string $status = 'pending'; // pending, sent, failed

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['reminder:read', 'reminder:write'])]
    private ?string $reminder_type = 'email'; // email, sms, push

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['reminder:read', 'reminder:write'])]
    private ?string $message = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $sent_at = null;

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

    public function getScheduledAt(): ?\DateTimeImmutable
    {
        return $this->scheduled_at;
    }

    public function setScheduledAt(\DateTimeImmutable $scheduled_at): static
    {
        $this->scheduled_at = $scheduled_at;
        return $this;
    }

    public function getStatus(): ?string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;
        return $this;
    }

    public function getReminderType(): ?string
    {
        return $this->reminder_type;
    }

    public function setReminderType(?string $reminder_type): static
    {
        $this->reminder_type = $reminder_type;
        return $this;
    }

    public function getMessage(): ?string
    {
        return $this->message;
    }

    public function setMessage(?string $message): static
    {
        $this->message = $message;
        return $this;
    }

    public function getSentAt(): ?\DateTimeImmutable
    {
        return $this->sent_at;
    }

    public function setSentAt(?\DateTimeImmutable $sent_at): static
    {
        $this->sent_at = $sent_at;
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
