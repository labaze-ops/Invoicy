<?php

namespace App\Controller\Api;

use App\Entity\InvoiceAnalytics;
use App\Entity\User;
use App\Repository\InvoiceAnalyticsRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/analytics', name: 'api_analytics_')]
class AnalyticsApiController extends AbstractController
{
    public function __construct(private InvoiceAnalyticsRepository $analyticsRepository)
    {
    }

    #[Route('/ai-analysis', name: 'list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        $latestByInvoice = [];
        foreach ($this->analyticsRepository->findByUser($user->getId()) as $analytics) {
            $invoiceId = $analytics->getInvoice()?->getId();
            $latestByInvoice[$invoiceId] ??= $analytics;
        }

        return new JsonResponse([
            'success' => true,
            'data' => array_values(array_map($this->serialize(...), $latestByInvoice)),
        ]);
    }

    private function serialize(InvoiceAnalytics $analytics): array
    {
        $risk = (float) $analytics->getRiskScore();
        $invoice = $analytics->getInvoice();
        $today = new \DateTimeImmutable('today');
        $dueDate = $invoice?->getDueDate();
        $overdueDays = $dueDate && $dueDate < $today ? (int) $dueDate->diff($today)->days : 0;

        return [
            'id' => $analytics->getId(),
            'invoiceId' => $invoice?->getId(),
            'invoiceNumber' => $invoice?->getInvoiceNumber(),
            'riskScore' => (int) round($risk),
            'paymentProbability' => round(max(0, 100 - $risk) / 100, 2),
            'delayRiskDays' => $overdueDays ?: (int) round($risk / 10),
            'insights' => $analytics->getAiInsights() ?? [],
            'recommendations' => $analytics->getRecommendations() ?? [],
            'suggestedAction' => $analytics->getPaymentForecast() ?? '',
        ];
    }
}
