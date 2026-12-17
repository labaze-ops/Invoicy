<?php

namespace App\Controller;

use App\Entity\User;
use App\Repository\InvoicesRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/invoices')]
final class InvoiceDueDateController extends AbstractController
{
    public function __construct(
        private readonly InvoicesRepository $invoices,
        private readonly EntityManagerInterface $entityManager,
        private readonly Security $security,
    ) {
    }

    #[Route('/{id}/due-date', name: 'invoice_due_date', requirements: ['id' => '\d+'], methods: ['PUT'])]
    public function __invoke(int $id, Request $request): JsonResponse
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            return new JsonResponse(['error' => 'Non authentifié'], 401);
        }

        $invoice = $this->invoices->findOneBy(['id' => $id, 'user' => $user]);
        if ($invoice === null) {
            return new JsonResponse(['error' => 'Facture introuvable'], 404);
        }

        try {
            $payload = json_decode($request->getContent(), true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return new JsonResponse(['error' => 'Corps JSON invalide'], 400);
        }

        $dateValue = is_array($payload) ? ($payload['dueDate'] ?? null) : null;
        if (!is_string($dateValue)) {
            return new JsonResponse(['error' => 'dueDate doit être une date au format YYYY-MM-DD'], 400);
        }

        $dueDate = \DateTimeImmutable::createFromFormat('!Y-m-d', $dateValue);
        $dateErrors = \DateTimeImmutable::getLastErrors();
        if (
            $dueDate === false
            || ($dateErrors !== false && ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0))
            || $dueDate->format('Y-m-d') !== $dateValue
        ) {
            return new JsonResponse(['error' => 'dueDate doit être une date valide au format YYYY-MM-DD'], 400);
        }

        $invoice->setDueDate($dueDate);
        $this->entityManager->flush();

        return new JsonResponse([
            'id' => $invoice->getId(),
            'dueDate' => $dueDate->format('Y-m-d'),
        ]);
    }
}
