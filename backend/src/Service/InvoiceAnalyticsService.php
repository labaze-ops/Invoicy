<?php

namespace App\Service;

use App\Entity\InvoiceAnalytics;
use App\Entity\Invoices;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;

class InvoiceAnalyticsService
{
    public function __construct(
        private EntityManagerInterface $entityManager
    ) {}

    public function analyzeInvoice(Invoices $invoice): InvoiceAnalytics
    {
        $user = $invoice->getUser();
        $analytics = new InvoiceAnalytics();
        $analytics->setInvoice($invoice);
        $analytics->setUser($user);

        // Analyze invoice and generate insights
        $insights = $this->generateInsights($invoice, $user);
        $analytics->setAiInsights($insights['insights']);
        $analytics->setPaymentForecast($insights['forecast']);
        $analytics->setRiskScore((string) $insights['risk_score']);
        $analytics->setRecommendations($insights['recommendations']);

        $this->entityManager->persist($analytics);
        $this->entityManager->flush();

        return $analytics;
    }

    private function generateInsights(Invoices $invoice, User $user): array
    {
        $insights = [];
        $recommendations = [];
        $riskScore = 0;

        // Analyze invoice amount
        $amountTtc = (float) $invoice->getAmountTtc();
        if ($amountTtc > 10000) {
            $insights[] = "Montant élevé : {$amountTtc} € — une attention particulière est recommandée";
            $recommendations[] = "Envisagez de fractionner les grosses factures pour accélérer le paiement";
        }

        // Analyze due date
        if ($invoice->getDueDate()) {
            $today = new \DateTimeImmutable('today');
            $daysUntilDue = (int) $today->diff($invoice->getDueDate())->format('%r%a');

            if ($daysUntilDue < 0) {
                $overdueDays = abs($daysUntilDue);
                $insights[] = "Facture en retard de {$overdueDays} jours";
                $riskScore += 30;
                $recommendations[] = "Envoyez un rappel de paiement immédiatement";
            } elseif ($daysUntilDue < 7) {
                $insights[] = "Échéance proche ({$daysUntilDue} jours)";
                $riskScore += 10;
                $recommendations[] = "Envisagez un rappel courtois";
            }
        }

        // Analyze client payment history
        $clientSignals = $this->analyzeClient($invoice);
        $riskScore += $clientSignals['risk'];
        foreach ($clientSignals['insights'] as $note) {
            $insights[] = $note;
        }
        foreach ($clientSignals['recommendations'] as $note) {
            $recommendations[] = $note;
        }

        // Generate payment forecast
        $forecast = $this->generatePaymentForecast($invoice, $riskScore);

        return [
            'insights' => $insights,
            'forecast' => $forecast,
            'risk_score' => min(100, $riskScore),
            'recommendations' => $recommendations
        ];
    }

    /**
     * @return array{risk: int, insights: string[], recommendations: string[]}
     */
    private function analyzeClient(Invoices $invoice): array
    {
        $client = $invoice->getClient();

        if (!$client) {
            return [
                'risk' => 20,
                'insights' => ["Aucun client n'est rattaché à cette facture"],
                'recommendations' => ['Associez un client pour permettre les relances automatiques'],
            ];
        }

        $risk = 0;
        $insights = [];
        $recommendations = [];
        $today = new \DateTimeImmutable('today');
        $history = $client->getInvoices()->filter(
            static fn (Invoices $other) => $other->getId() !== $invoice->getId()
                && !in_array($other->getStatut(), ['draft', 'cancelled'], true)
        );

        $paid = 0;
        $overdue = 0;
        foreach ($history as $other) {
            if ($other->getStatut() === 'paid') {
                ++$paid;
            } elseif ($other->getStatut() === 'overdue' || ($other->getDueDate() && $other->getDueDate() < $today)) {
                ++$overdue;
            }
        }

        if ($history->isEmpty()) {
            $risk += 15;
            $insights[] = "Nouveau client : aucun historique de paiement disponible";
        } elseif ($overdue > 0) {
            $risk += min(40, $overdue * 15);
            $insights[] = "Ce client a {$overdue} autre(s) facture(s) en retard";
            $recommendations[] = 'Envisagez un acompte ou un paiement à la commande pour ce client';
        } elseif ($paid >= 3) {
            $risk = max(0, $risk - 10);
            $insights[] = "Client fiable : {$paid} factures déjà réglées";
        }

        if (trim((string) $client->getEmail()) === '') {
            $risk += 5;
            $insights[] = "Le client n'a pas d'adresse email : aucune relance automatique n'est possible";
            $recommendations[] = "Ajoutez l'email du client pour activer les relances";
        }

        return ['risk' => min(40, $risk), 'insights' => $insights, 'recommendations' => $recommendations];
    }

    private function generatePaymentForecast(Invoices $invoice, int $riskScore): string
    {
        $dueDate = $invoice->getDueDate();
        
        if (!$dueDate) {
            return "Prévision impossible : aucune date d'échéance définie";
        }

        $paymentProbability = max(0, 100 - $riskScore);
        $forecast = "Paiement attendu : {$paymentProbability} % de probabilité avant le {$dueDate->format('d/m/Y')}. ";

        if ($riskScore >= 70) {
            $forecast .= "Risque élevé : relancez le client de façon proactive.";
        } elseif ($riskScore >= 40) {
            $forecast .= "Risque moyen : un suivi classique est recommandé.";
        } else {
            $forecast .= "Risque faible : le client devrait payer à temps.";
        }

        return $forecast;
    }

    public function getUserAnalytics(User $user): array
    {
        $invoices = $user->getInvoices();
        $totalAmount = 0;
        $paidAmount = 0;
        $overdueAmount = 0;
        $invoicesByStatus = [];

        foreach ($invoices as $invoice) {
            $amount = (float) $invoice->getAmountTtc();
            $totalAmount += $amount;

            match ($invoice->getStatut()) {
                'paid' => $paidAmount += $amount,
                'overdue' => $overdueAmount += $amount,
                default => null
            };

            $status = $invoice->getStatut();
            $invoicesByStatus[$status] = ($invoicesByStatus[$status] ?? 0) + 1;
        }

        return [
            'total_invoices' => count($invoices),
            'total_amount' => $totalAmount,
            'paid_amount' => $paidAmount,
            'overdue_amount' => $overdueAmount,
            'pending_amount' => $totalAmount - $paidAmount,
            'invoices_by_status' => $invoicesByStatus,
            'average_invoice_amount' => count($invoices) > 0 ? $totalAmount / count($invoices) : 0
        ];
    }

    public function getHighRiskInvoices(User $user, int $threshold = 70): array
    {
        $analyticsRepo = $this->entityManager->getRepository(InvoiceAnalytics::class);
        return $analyticsRepo->findHighRiskInvoices($user->getId(), $threshold);
    }
}
