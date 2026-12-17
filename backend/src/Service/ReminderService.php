<?php

namespace App\Service;

use App\Entity\Invoices;
use App\Entity\Reminder;
use App\Entity\User;
use App\Repository\ReminderRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

class ReminderService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private ReminderRepository $reminderRepository,
        private MailerInterface $mailer
    ) {}

    public function createReminder(
        Invoices $invoice,
        \DateTimeImmutable $scheduledAt,
        string $reminderType = 'email',
        ?string $message = null
    ): Reminder {
        $reminder = new Reminder();
        $reminder->setInvoice($invoice);
        $reminder->setScheduledAt($scheduledAt);
        $reminder->setReminderType($reminderType);
        $reminder->setStatus('pending');
        $reminder->setMessage($message ?? $this->generateDefaultMessage($invoice));

        $this->entityManager->persist($reminder);
        $this->entityManager->flush();

        return $reminder;
    }

    public function sendReminders(): void
    {
        $pendingReminders = $this->reminderRepository->createQueryBuilder('r')
            ->andWhere('r.status = :status')
            ->andWhere('r.scheduled_at <= :now')
            ->setParameter('status', 'pending')
            ->setParameter('now', new \DateTimeImmutable())
            ->getQuery()
            ->getResult();

        foreach ($pendingReminders as $reminder) {
            $this->sendReminder($reminder);
        }
    }

    public function sendReminder(Reminder $reminder): void
    {
        try {
            if ($reminder->getReminderType() === 'email') {
                $this->sendEmailReminder($reminder);
            }

            $reminder->setStatus('sent');
            $reminder->setSentAt(new \DateTimeImmutable());
        } catch (\Exception $e) {
            $reminder->setStatus('failed');
        }

        $reminder->setUpdatedAt(new \DateTimeImmutable());
        $this->entityManager->flush();
    }

    private function sendEmailReminder(Reminder $reminder): void
    {
        $invoice = $reminder->getInvoice();
        $user = $invoice->getUser();
        $client = $invoice->getClient();

        if (!$client || !$client->getEmail()) {
            throw new \Exception('Client email not found');
        }

        $email = (new Email())
            ->from('invoicy@example.com')
            ->to($client->getEmail())
            ->cc($user->getEmail())
            ->subject('Rappel de facture : '.$invoice->getInvoiceNumber())
            ->html($this->buildEmailContent($reminder));

        $this->mailer->send($email);
    }

    private function buildEmailContent(Reminder $reminder): string
    {
        $invoice = $reminder->getInvoice();
        $client = $invoice->getClient();
        $dueDate = $invoice->getDueDate()?->format('d/m/Y');

        return <<<HTML
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Rappel de facture</h2>
            <p>Bonjour {$client->getFirstname()},</p>
            <p>Nous vous rappelons que la facture suivante arrive à échéance le <strong>{$dueDate}</strong> :</p>
            <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
                <p><strong>Numéro de facture :</strong> {$invoice->getInvoiceNumber()}</p>
                <p><strong>Montant :</strong> {$invoice->getAmountTtc()} EUR</p>
                <p><strong>Description :</strong> {$invoice->getDescription()}</p>
            </div>
            <p>{$reminder->getMessage()}</p>
            <p>Merci pour votre confiance !</p>
        </div>
        HTML;
    }

    private function generateDefaultMessage(Invoices $invoice): string
    {
        return "Merci de régler la facture {$invoice->getInvoiceNumber()} avant le {$invoice->getDueDate()?->format('d/m/Y')}. "
            ."Si vous avez déjà effectué ce paiement, veuillez ignorer ce message.";
    }

    public function scheduleAutomaticReminders(Invoices $invoice): void
    {
        if (!$invoice->getDueDate()) {
            return;
        }

        // Reminder 7 days before due date
        $sevenDaysBefore = $invoice->getDueDate()->modify('-7 days');
        $this->createReminder($invoice, $sevenDaysBefore, 'email', 
            'Votre facture arrive à échéance dans 7 jours');

        // Reminder 1 day before due date
        $oneDayBefore = $invoice->getDueDate()->modify('-1 day');
        $this->createReminder($invoice, $oneDayBefore, 'email',
            'Votre facture arrive à échéance demain');

        // Reminder on due date
        $this->createReminder($invoice, $invoice->getDueDate(), 'email',
            'Votre facture arrive à échéance aujourd\'hui');
    }
}
