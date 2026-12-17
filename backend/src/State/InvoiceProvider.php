<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\Dto\Client\ClientDto;
use App\Dto\Invoice\InvoicesDto;
use App\Entity\Invoices;
use App\Entity\User;
use App\Repository\InvoicesRepository;
use Symfony\Bundle\SecurityBundle\Security;

final class InvoiceProvider implements ProviderInterface
{
    public function __construct(
        private InvoicesRepository $invoicesRepository,
        private Security $security,
    ) {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): iterable|object|null
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            return $operation instanceof \ApiPlatform\Metadata\GetCollection ? [] : null;
        }

        if ($operation instanceof \ApiPlatform\Metadata\GetCollection) {
            $invoices = $this->invoicesRepository->findByUserWithClientInfo($user);

            return array_map($this->toDto(...), $invoices);
        }

        if ($operation instanceof \ApiPlatform\Metadata\Get) {
            $invoice = $this->invoicesRepository->findOneBy([
                'id' => $uriVariables['id'] ?? null,
                'user' => $user,
            ]);
            if (!$invoice) {
                return null;
            }

            return $this->toDto($invoice);
        }

        return null;
    }

    private function toDto(Invoices $invoice): InvoicesDto
    {
        $client = $invoice->getClient();
        $clientDto = $client ? new ClientDto(
            id: $client->getId(),
            firstName: $client->getFirstName(),
            lastName: $client->getLastName(),
            companyName: $client->getCompanyName(),
            email: $client->getEmail(),
            phone: $client->getPhone(),
            country: $client->getCountry() ?? '',
            town: $client->getTown()
        ) : null;

        return new InvoicesDto(
            invoiceNumber: (string) $invoice->getInvoiceNumber(),
            amountHt: (string) $invoice->getAmountHt(),
            amountTtc: (string) $invoice->getAmountTtc(),
            description: (string) $invoice->getDescription(),
            statut: $invoice->getStatut(),
            user: null,
            client: $clientDto,
            dueDate: $invoice->getDueDate()?->format('Y-m-d'),
            id: $invoice->getId(),
        );
    }
}
