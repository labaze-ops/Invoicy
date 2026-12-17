<?php

namespace App\Controller\Api;

use App\Entity\Clients;
use App\Entity\Invoices;
use App\Entity\User;
use App\Repository\InvoicesRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/invoices', name: 'api_invoices_')]
class InvoiceApiController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private InvoicesRepository $invoiceRepository
    ) {}

    #[Route('', name: 'create', methods: ['POST'])]
    public function create(
        Request $request,
        #[CurrentUser] User $user
    ): JsonResponse {
        try {
            $data = json_decode($request->getContent(), true);

            $invoice = new Invoices();
            $invoice->setUser($user);
            $invoice->setInvoiceNumber($data['invoice_number'] ?? 'INV-'.time());
            $invoice->setAmountHt($data['amount_ht'] ?? null);
            $invoice->setAmountTtc($data['amount_ttc']);
            $invoice->setDescription($data['description'] ?? null);
            $invoice->setStatut($data['statut'] ?? 'draft');
            $invoice->setCreatedAt(new \DateTimeImmutable());

            if (isset($data['due_date'])) {
                $invoice->setDueDate(new \DateTimeImmutable($data['due_date']));
            }

            if (!empty($data['client_id'])) {
                $invoice->setClient($this->ownedClient((int) $data['client_id'], $user));
            } elseif (!empty($data['client_name'])) {
                $invoice->setClient($this->findOrCreateClient($data['client_name'], $user));
            }

            $this->entityManager->persist($invoice);
            $this->entityManager->flush();

            return new JsonResponse([
                'success' => true,
                'message' => 'Invoice created successfully',
                'data' => $this->serializeInvoice($invoice)
            ], JsonResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/{id}', name: 'update', methods: ['PUT', 'PATCH'], requirements: ['id' => '\d+'])]
    public function update(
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

            $data = json_decode($request->getContent(), true);

            if (isset($data['invoice_number'])) {
                $invoice->setInvoiceNumber($data['invoice_number']);
            }
            if (isset($data['amount_ht'])) {
                $invoice->setAmountHt($data['amount_ht']);
            }
            if (isset($data['amount_ttc'])) {
                $invoice->setAmountTtc($data['amount_ttc']);
            }
            if (isset($data['description'])) {
                $invoice->setDescription($data['description']);
            }
            if (isset($data['statut'])) {
                $invoice->setStatut($data['statut']);
            }
            if (isset($data['due_date'])) {
                $invoice->setDueDate(new \DateTimeImmutable($data['due_date']));
            }
            if (array_key_exists('client_id', $data)) {
                $invoice->setClient($data['client_id'] ? $this->ownedClient((int) $data['client_id'], $user) : null);
            } elseif (!empty($data['client_name'])) {
                $invoice->setClient($this->findOrCreateClient($data['client_name'], $user));
            }

            $this->entityManager->flush();

            return new JsonResponse([
                'success' => true,
                'message' => 'Invoice updated successfully',
                'data' => $this->serializeInvoice($invoice)
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function delete(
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

            $this->entityManager->remove($invoice);
            $this->entityManager->flush();

            return new JsonResponse([
                'success' => true,
                'message' => 'Invoice deleted successfully'
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/{id}', name: 'get', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function get(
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

            return new JsonResponse([
                'success' => true,
                'data' => $this->serializeInvoice($invoice)
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/mine', name: 'list', methods: ['GET'], priority: 10)]
    public function list(
        Request $request,
        #[CurrentUser] User $user
    ): JsonResponse {
        try {
            $page = $request->query->getInt('page', 1);
            $limit = $request->query->getInt('limit', 200);
            $status = $request->query->get('status');

            $query = $this->invoiceRepository->createQueryBuilder('i')
                ->andWhere('i.user = :user')
                ->setParameter('user', $user);

            if ($status) {
                $query->andWhere('i.statut = :status')
                    ->setParameter('status', $status);
            }

            $query->orderBy('i.created_at', 'DESC');
            $invoices = $query
                ->setFirstResult(($page - 1) * $limit)
                ->setMaxResults($limit)
                ->getQuery()
                ->getResult();

            return new JsonResponse([
                'success' => true,
                'data' => array_map([$this, 'serializeInvoice'], $invoices),
                'page' => $page,
                'limit' => $limit
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    private function ownedClient(int $id, User $user): Clients
    {
        $client = $this->entityManager->getRepository(Clients::class)->find($id);

        if (!$client || $client->getUser()?->getId() !== $user->getId()) {
            throw new \InvalidArgumentException('Client introuvable');
        }

        return $client;
    }

    private function findOrCreateClient(string $name, User $user): Clients
    {
        $name = trim($name);
        $client = $this->entityManager->getRepository(Clients::class)
            ->findOneBy(['company_name' => $name, 'user' => $user]);

        if (!$client) {
            $client = (new Clients())
                ->setUser($user)
                ->setFirstname($name)
                ->setLastname('')
                ->setCompanyName($name)
                ->setEmail('')
                ->setPhone('')
                ->setTown('');
            $this->entityManager->persist($client);
        }

        return $client;
    }

    private function serializeInvoice(Invoices $invoice): array
    {
        return [
            'id' => $invoice->getId(),
            'invoice_number' => $invoice->getInvoiceNumber(),
            'amount_ht' => $invoice->getAmountHt(),
            'amount_ttc' => $invoice->getAmountTtc(),
            'description' => $invoice->getDescription(),
            'statut' => $invoice->getStatut(),
            'due_date' => $invoice->getDueDate()?->format('Y-m-d'),
            'created_at' => $invoice->getCreatedAt()?->format('Y-m-d H:i:s'),
            'client' => $invoice->getClient() ? [
                'id' => $invoice->getClient()->getId(),
                'name' => $invoice->getClient()->getCompanyName(),
                'email' => $invoice->getClient()->getEmail()
            ] : null
        ];
    }
}
