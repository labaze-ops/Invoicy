<?php

namespace App\Controller\Api;

use App\Entity\Reminder;
use App\Entity\User;
use App\Repository\ReminderRepository;
use App\Service\ReminderService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/reminders', name: 'api_reminders_')]
class ReminderApiController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private ReminderRepository $reminderRepository,
        private ReminderService $reminderService,
    ) {
    }

    #[Route('', name: 'list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        $reminders = $this->reminderRepository->createQueryBuilder('r')
            ->join('r.invoice', 'i')
            ->andWhere('i.user = :user')
            ->setParameter('user', $user)
            ->orderBy('r.scheduled_at', 'ASC')
            ->getQuery()
            ->getResult();

        return new JsonResponse([
            'success' => true,
            'data' => array_map($this->serialize(...), $reminders),
        ]);
    }

    #[Route('/{id}/send', name: 'send', methods: ['POST'], requirements: ['id' => '\d+'])]
    public function send(int $id, #[CurrentUser] User $user): JsonResponse
    {
        $reminder = $this->findOwned($id, $user);
        if (!$reminder) {
            return new JsonResponse(['success' => false, 'message' => 'Reminder not found'], JsonResponse::HTTP_NOT_FOUND);
        }

        $this->reminderService->sendReminder($reminder);

        return new JsonResponse([
            'success' => $reminder->getStatus() === 'sent',
            'data' => $this->serialize($reminder),
        ]);
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function delete(int $id, #[CurrentUser] User $user): JsonResponse
    {
        $reminder = $this->findOwned($id, $user);
        if (!$reminder) {
            return new JsonResponse(['success' => false, 'message' => 'Reminder not found'], JsonResponse::HTTP_NOT_FOUND);
        }

        $this->entityManager->remove($reminder);
        $this->entityManager->flush();

        return new JsonResponse(['success' => true]);
    }

    private function findOwned(int $id, User $user): ?Reminder
    {
        $reminder = $this->reminderRepository->find($id);

        return $reminder && $reminder->getInvoice()?->getUser()?->getId() === $user->getId() ? $reminder : null;
    }

    private function serialize(Reminder $reminder): array
    {
        $invoice = $reminder->getInvoice();
        $client = $invoice?->getClient();

        return [
            'id' => $reminder->getId(),
            'invoiceId' => $invoice?->getId(),
            'invoiceNumber' => $invoice?->getInvoiceNumber(),
            'clientName' => $client?->getCompanyName() ?: trim(($client?->getFirstname() ?? '').' '.($client?->getLastname() ?? '')),
            'amount' => (float) $invoice?->getAmountTtc(),
            'dueDate' => $reminder->getScheduledAt()?->format('c'),
            'status' => $reminder->getStatus(),
            'message' => $reminder->getMessage(),
            'createdAt' => $reminder->getCreatedAt()?->format('c'),
        ];
    }
}
