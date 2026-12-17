<?php

namespace App\Controller\Api;

use App\Entity\Clients;
use App\Entity\User;
use App\Repository\ClientsRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/clients', name: 'api_clients_')]
class ClientApiController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private ClientsRepository $clientsRepository,
    ) {
    }

    #[Route('', name: 'list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        $clients = $this->clientsRepository->findBy(['user' => $user], ['company_name' => 'ASC']);

        return new JsonResponse([
            'success' => true,
            'data' => array_map($this->serialize(...), $clients),
        ]);
    }

    #[Route('', name: 'create', methods: ['POST'])]
    public function create(Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $client = (new Clients())->setUser($user);

        return $this->save($client, $request, $user);
    }

    #[Route('/{id}', name: 'update', methods: ['PUT', 'PATCH'], requirements: ['id' => '\d+'])]
    public function update(int $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $client = $this->findOwned($id, $user);
        if (!$client) {
            return $this->notFound();
        }

        return $this->save($client, $request, $user);
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function delete(int $id, #[CurrentUser] User $user): JsonResponse
    {
        $client = $this->findOwned($id, $user);
        if (!$client) {
            return $this->notFound();
        }

        $count = $client->getInvoices()->count();
        if ($count > 0) {
            return new JsonResponse([
                'success' => false,
                'message' => sprintf('Ce client a %d facture(s) : supprimez-les ou changez leur client avant de le supprimer.', $count),
            ], JsonResponse::HTTP_CONFLICT);
        }

        $this->entityManager->remove($client);
        $this->entityManager->flush();

        return new JsonResponse(['success' => true]);
    }

    private function save(Clients $client, Request $request, User $user): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            return $this->invalid('Corps de requête invalide');
        }

        $text = static fn (string $key, ?string $current): string => array_key_exists($key, $data)
            ? trim((string) $data[$key])
            : (string) $current;

        $firstname = $text('firstname', $client->getFirstname());
        $lastname = $text('lastname', $client->getLastname());
        $company = $text('company_name', $client->getCompanyName());
        $email = mb_strtolower($text('email', $client->getEmail()));

        if ($company === '' && $firstname === '' && $lastname === '') {
            return $this->invalid('Indiquez au moins un nom de société ou un nom de contact');
        }
        if ($company === '') {
            $company = trim($firstname.' '.$lastname);
        }
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->invalid("L'adresse email n'est pas valide");
        }
        if ($email !== '' && $this->emailTaken($user, $email, $client)) {
            return $this->invalid('Un autre client utilise déjà cette adresse email', JsonResponse::HTTP_CONFLICT);
        }

        $client
            ->setFirstname($firstname)
            ->setLastname($lastname)
            ->setCompanyName($company)
            ->setEmail($email)
            ->setPhone($text('phone', $client->getPhone()))
            ->setCountry($text('country', $client->getCountry()) ?: null)
            ->setTown($text('town', $client->getTown()));

        $this->entityManager->persist($client);
        $this->entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'data' => $this->serialize($client),
        ], $request->isMethod('POST') ? JsonResponse::HTTP_CREATED : JsonResponse::HTTP_OK);
    }

    private function emailTaken(User $user, string $email, Clients $current): bool
    {
        $other = $this->clientsRepository->findOneBy(['user' => $user, 'email' => $email]);

        return $other !== null && $other->getId() !== $current->getId();
    }

    private function findOwned(int $id, User $user): ?Clients
    {
        $client = $this->clientsRepository->find($id);

        return $client && $client->getUser()?->getId() === $user->getId() ? $client : null;
    }

    private function invalid(string $message, int $status = JsonResponse::HTTP_UNPROCESSABLE_ENTITY): JsonResponse
    {
        return new JsonResponse(['success' => false, 'message' => $message], $status);
    }

    private function notFound(): JsonResponse
    {
        return new JsonResponse(['success' => false, 'message' => 'Client introuvable'], JsonResponse::HTTP_NOT_FOUND);
    }

    private function serialize(Clients $client): array
    {
        $today = new \DateTimeImmutable('today');
        $total = $paid = $outstanding = 0.0;
        $overdue = 0;

        foreach ($client->getInvoices() as $invoice) {
            $amount = (float) $invoice->getAmountTtc();
            $status = $invoice->getStatut();
            $total += $amount;
            if ($status === 'paid') {
                $paid += $amount;
            } elseif ($status !== 'cancelled' && $status !== 'draft') {
                $outstanding += $amount;
                $dueDate = $invoice->getDueDate();
                if ($status === 'overdue' || ($dueDate && $dueDate < $today)) {
                    ++$overdue;
                }
            }
        }

        return [
            'id' => $client->getId(),
            'firstname' => $client->getFirstname(),
            'lastname' => $client->getLastname(),
            'company_name' => $client->getCompanyName(),
            'email' => $client->getEmail(),
            'phone' => $client->getPhone(),
            'country' => $client->getCountry(),
            'town' => $client->getTown(),
            'stats' => [
                'invoice_count' => $client->getInvoices()->count(),
                'total_amount' => $total,
                'paid_amount' => $paid,
                'outstanding_amount' => $outstanding,
                'overdue_count' => $overdue,
            ],
        ];
    }
}
