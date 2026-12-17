<?php

namespace App\Controller;

use App\Dto\Client\ClientDto;
use App\Dto\Invoice\InvoicesDto;
use App\Entity\Invoices;
use App\Entity\User;
use App\Repository\InvoicesRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Serializer\SerializerInterface;

#[Route('/api')]
final class UserController extends AbstractController
{
    public function __construct(
        private InvoicesRepository $invoicesRepo,
        private SerializerInterface $serializer,
        private Security $security,
    ) {
        $this->invoicesRepo = $invoicesRepo;
        $this->serializer = $serializer;
        $this->security = $security;
    }

    #[Route('/me/invoices', name: 'me_invoices', methods: ['GET'])]
    public function getUserInvoices(): JsonResponse
    {
        $user = $this->security->getUser();

        if (!$user instanceof User) {
            return new JsonResponse(['error' => 'Non authentifié'], 401);
        }

        $invoices = $this->invoicesRepo->findByUserWithClientInfo($user);

        $dtos = array_map(function (Invoices $invoice) {
            $client = $invoice->getClient();

            $clientDto = $client ? new ClientDto(
                    $client->getId(),
                    $client->getFirstName(),
                    $client->getLastName(),
                    $client->getCompanyName(),
                    $client->getEmail(),
                    $client->getPhone(),
                    $client->getCountry() ?? '',
                    $client->getTown()
                ) : null;

            return new InvoicesDto(
                invoiceNumber: (string) $invoice->getInvoiceNumber(),
                amountHt: (string) $invoice->getAmountHt(),
                amountTtc: (string) $invoice->getAmountTtc(),
                description: (string) $invoice->getDescription(),
                user: null,
                client: $clientDto,
                statut: $invoice->getStatut(),
                dueDate: $invoice->getDueDate()?->format('Y-m-d'),
                id: $invoice->getId(),
            );
        }, $invoices);

        $json = $this->serializer->serialize($dtos, 'json', ['groups' => 'invoices:read']);

        return new JsonResponse($json, 200, [], true);
    }
}
