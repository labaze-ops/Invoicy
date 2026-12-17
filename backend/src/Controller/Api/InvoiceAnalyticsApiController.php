<?php

namespace App\Controller\Api;

use App\Entity\Invoices;
use App\Entity\User;
use App\Repository\InvoicesRepository;
use App\Service\InvoiceAnalyticsService;
use App\Service\ReminderService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/invoices', name: 'api_invoices_')]
class InvoiceAnalyticsApiController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private InvoiceAnalyticsService $analyticsService,
        private ReminderService $reminderService,
        private InvoicesRepository $invoiceRepository
    ) {}

    #[Route('/{id}/analyze', name: 'analyze', methods: ['POST'])]
    public function analyzeInvoice(
        int $id,
        #[CurrentUser] User $user
    ): JsonResponse {
        try {
            $invoice = $this->invoiceRepository->find($id);

            if (!$invoice) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'Invoice not found'
                ], JsonResponse::HTTP_NOT_FOUND);
            }

            if ($invoice->getUser()->getId() !== $user->getId()) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], JsonResponse::HTTP_FORBIDDEN);
            }

            $analytics = $this->analyticsService->analyzeInvoice($invoice);

            return new JsonResponse([
                'success' => true,
                'message' => 'Invoice analyzed successfully',
                'data' => [
                    'insights' => $analytics->getAiInsights(),
                    'payment_forecast' => $analytics->getPaymentForecast(),
                    'risk_score' => $analytics->getRiskScore(),
                    'recommendations' => $analytics->getRecommendations()
                ]
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/{id}/reminders', name: 'create_reminders', methods: ['POST'])]
    public function createReminders(
        int $id,
        Request $request,
        #[CurrentUser] User $user
    ): JsonResponse {
        try {
            $invoice = $this->invoiceRepository->find($id);

            if (!$invoice) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'Invoice not found'
                ], JsonResponse::HTTP_NOT_FOUND);
            }

            if ($invoice->getUser()->getId() !== $user->getId()) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], JsonResponse::HTTP_FORBIDDEN);
            }

            if (trim((string) $invoice->getClient()?->getEmail()) === '') {
                return new JsonResponse([
                    'success' => false,
                    'message' => "Le client de cette facture n'a pas d'adresse email : ajoutez-la dans sa fiche pour programmer des rappels.",
                ], JsonResponse::HTTP_UNPROCESSABLE_ENTITY);
            }

            $data = json_decode($request->getContent(), true);

            // Create automatic reminders if not specified
            if (isset($data['auto']) && $data['auto'] === true) {
                $this->reminderService->scheduleAutomaticReminders($invoice);
            } else {
                // Create custom reminders
                if (isset($data['reminders'])) {
                    foreach ($data['reminders'] as $reminderData) {
                        $this->reminderService->createReminder(
                            $invoice,
                            new \DateTimeImmutable($reminderData['scheduled_at']),
                            $reminderData['type'] ?? 'email',
                            $reminderData['message'] ?? null
                        );
                    }
                }
            }

            return new JsonResponse([
                'success' => true,
                'message' => 'Reminders created successfully'
            ], JsonResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/reminders/send', name: 'send_reminders', methods: ['POST'])]
    public function sendReminders(): JsonResponse
    {
        try {
            // This should be called by a cron job or scheduler
            $this->reminderService->sendReminders();

            return new JsonResponse([
                'success' => true,
                'message' => 'Reminders sent successfully'
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/{id}/insights', name: 'get_insights', methods: ['GET'])]
    public function getInsights(
        int $id,
        #[CurrentUser] User $user
    ): JsonResponse {
        try {
            $invoice = $this->invoiceRepository->find($id);

            if (!$invoice) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'Invoice not found'
                ], JsonResponse::HTTP_NOT_FOUND);
            }

            if ($invoice->getUser()->getId() !== $user->getId()) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], JsonResponse::HTTP_FORBIDDEN);
            }

            $analyticsRepo = $this->entityManager->getRepository('App\Entity\InvoiceAnalytics');
            $analytics = $analyticsRepo->findByInvoice($id);

            if (!$analytics) {
                return new JsonResponse([
                    'success' => false,
                    'message' => 'No analytics found for this invoice'
                ], JsonResponse::HTTP_NOT_FOUND);
            }

            return new JsonResponse([
                'success' => true,
                'data' => [
                    'insights' => $analytics->getAiInsights(),
                    'payment_forecast' => $analytics->getPaymentForecast(),
                    'risk_score' => $analytics->getRiskScore(),
                    'recommendations' => $analytics->getRecommendations()
                ]
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }
}
