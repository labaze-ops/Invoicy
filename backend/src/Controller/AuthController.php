<?php

namespace App\Controller;

use App\Dto\User\UserDto;
use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\KernelInterface;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api')]
class AuthController extends AbstractController
{
    public function __construct(
        private readonly Security $security,
        private readonly KernelInterface $kernel,
    ) {
    }

    #[Route('/profile', name: 'app_profile', methods: ['GET'])]
    public function profile(): JsonResponse
    {
        /** @var User|null $user */
        $user = $this->security->getUser();

        if (!$user) {
            return new JsonResponse(['error' => 'Non authentifié'], 403);
        }

        $userDto = new UserDto(
            id: $user->getId(),
            roles: $user->getRoles(),
            firstname: $user->getFirstname(),
            lastname: $user->getLastname(),
            email: $user->getEmail(),
            statut: $user->getStatut(),
            siren: $user->getSiren(),
            siret: $user->getSiret(),
            numRcs: $user->getNumRcs(),
            capitalSocial: $user->getCapitalSocial(),
            logo: $user->getLogo(),
            invoices: [],
            invoicesTemplate: [],
        );

        return new JsonResponse([
            'user' => $userDto,
        ]);
    }

    #[Route('/logout', name: 'app_logout', methods: ['POST'])]
    public function logout(): JsonResponse
    {
        $response = new JsonResponse([
            'message' => 'Déconnexion effectuée',
        ]);

        // Supprimer le cookie JWT
        $response->headers->clearCookie(
            'BEARER',
            '/',
            null,
            'prod' === $this->kernel->getEnvironment(),
            true,
            'Lax',
        );

        return $response;
    }
}
