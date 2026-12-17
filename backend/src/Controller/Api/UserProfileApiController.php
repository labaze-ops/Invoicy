<?php

namespace App\Controller\Api;

use App\Entity\InvoiceAnalytics;
use App\Entity\User;
use App\Service\InvoiceAnalyticsService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/user', name: 'api_user_')]
class UserProfileApiController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private InvoiceAnalyticsService $analyticsService
    ) {}

    #[Route('/profile', name: 'profile', methods: ['GET'])]
    public function profile(#[CurrentUser] User $user): JsonResponse
    {
        return new JsonResponse([
            'success' => true,
            'data' => $this->serializeUser($user)
        ]);
    }

    #[Route('/profile', name: 'update_profile', methods: ['PUT', 'PATCH'])]
    public function updateProfile(Request $request, #[CurrentUser] User $user): JsonResponse
    {
        try {
            $data = json_decode($request->getContent(), true);

            if (isset($data['firstname'])) {
                $user->setFirstname($data['firstname']);
            }
            if (isset($data['lastname'])) {
                $user->setLastname($data['lastname']);
            }
            if (isset($data['bio'])) {
                $user->setBio($data['bio']);
            }
            if (isset($data['phone'])) {
                $user->setPhone($data['phone']);
            }
            if (isset($data['website'])) {
                $user->setWebsite($data['website']);
            }
            if (isset($data['address'])) {
                $user->setAddress($data['address']);
            }
            if (isset($data['city'])) {
                $user->setCity($data['city']);
            }
            if (isset($data['postal_code'])) {
                $user->setPostalCode($data['postal_code']);
            }
            if (isset($data['country'])) {
                $user->setCountry($data['country']);
            }
            if (isset($data['preferences'])) {
                $user->setPreferences($data['preferences']);
            }

            $user->setUpdatedAt(new \DateTimeImmutable());
            $this->entityManager->flush();

            return new JsonResponse([
                'success' => true,
                'message' => 'Profile updated successfully',
                'data' => $this->serializeUser($user)
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/stats', name: 'stats', methods: ['GET'])]
    public function stats(#[CurrentUser] User $user): JsonResponse
    {
        $analytics = $this->analyticsService->getUserAnalytics($user);
        $risks = array_map(
            fn($a) => (float) $a->getRiskScore(),
            $this->entityManager->getRepository(InvoiceAnalytics::class)->findByUser($user->getId())
        );

        return new JsonResponse([
            'success' => true,
            'data' => [
                'totalInvoices' => $analytics['total_invoices'],
                'totalRevenue' => $analytics['paid_amount'],
                'pendingAmount' => $analytics['pending_amount'],
                'paidAmount' => $analytics['paid_amount'],
                'aiScore' => $risks ? (int) round(100 - array_sum($risks) / count($risks)) : 0,
            ],
        ]);
    }

    #[Route('/dashboard', name: 'dashboard', methods: ['GET'])]
    public function dashboard(#[CurrentUser] User $user): JsonResponse
    {
        try {
            $analytics = $this->analyticsService->getUserAnalytics($user);
            $highRiskInvoices = $this->analyticsService->getHighRiskInvoices($user, 70);

            return new JsonResponse([
                'success' => true,
                'data' => [
                    'profile' => $this->serializeUser($user),
                    'analytics' => $analytics,
                    'high_risk_invoices' => array_map(
                        fn($a) => [
                            'invoice_id' => $a->getInvoice()->getId(),
                            'invoice_number' => $a->getInvoice()->getInvoiceNumber(),
                            'risk_score' => $a->getRiskScore(),
                            'forecast' => $a->getPaymentForecast(),
                            'recommendations' => $a->getRecommendations()
                        ],
                        $highRiskInvoices
                    )
                ]
            ]);
        } catch (\Exception $e) {
            return new JsonResponse([
                'success' => false,
                'message' => $e->getMessage()
            ], JsonResponse::HTTP_BAD_REQUEST);
        }
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'firstname' => $user->getFirstname(),
            'lastname' => $user->getLastname(),
            'statut' => $user->getStatut(),
            'siren' => $user->getSiren(),
            'siret' => $user->getSiret(),
            'num_rcs' => $user->getNumRcs(),
            'capital_social' => $user->getCapitalSocial(),
            'bio' => $user->getBio(),
            'phone' => $user->getPhone(),
            'website' => $user->getWebsite(),
            'address' => $user->getAddress(),
            'city' => $user->getCity(),
            'postal_code' => $user->getPostalCode(),
            'country' => $user->getCountry(),
            'logo' => $user->getLogo(),
            'preferences' => $user->getPreferences(),
            'is_verified' => $user->isVerified(),
            'created_at' => $user->getCreatedAt()?->format('Y-m-d H:i:s'),
            'updated_at' => $user->getUpdatedAt()?->format('Y-m-d H:i:s')
        ];
    }
}
