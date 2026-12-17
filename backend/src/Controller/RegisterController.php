<?php

namespace App\Controller;

use App\Repository\UserRepository;
use App\Service\RegistrationService;
use App\Service\SendEmailService;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Encoder\JWTEncoderInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route(path: '/api')]
class RegisterController extends AbstractController
{
    public function __construct(
        private RegistrationService $rs,
        private LoggerInterface $logger,
        private SendEmailService $mail,
        private UserRepository $userRepository,
    ) {
    }

    #[Route('/register', name: 'app_register', methods: ['POST'])]
    public function index(Request $request): JsonResponse
    {
        $userInfo = json_decode($request->getContent(), true);
        if (!is_array($userInfo)) {
            return new JsonResponse(['error' => 'Invalid JSON payload.'], Response::HTTP_BAD_REQUEST);
        }

        $validationResponse = $this->rs->validateRegistrationData($userInfo);
        if ($validationResponse) {
            return $validationResponse;
        }
        $data = $this->rs->register(
            $userInfo['firstName'],
            $userInfo['lastName'],
            $userInfo['email'],
            $userInfo['password'],
            $userInfo['statut'],
            $userInfo['siren'] ?? '',
            $userInfo['siret'] ?? '',
            $userInfo['num_rcs'] ?? '',
            $userInfo['capital_social'] ?? ''
        );
        $token = $data['token'];
        $expirationToken = time() + 3600;
        $this->mail->send(
            'invoicy@contact.com',
            $data['email'],
            'Welcome to our platform Invoicy',
            'register',
            compact('data', 'token', 'expirationToken')
        );
        $this->logger->info('User registered successfully', ['user_id' => $data['user_id']]);
        unset($data['token']);

        return new JsonResponse([
            'data' => $data,
        ], 201);
    }

    #[Route('/verif/{token}', name: 'verify_user')]
    public function verifUser(string $token, EntityManagerInterface $em, JWTEncoderInterface $jwtEncoder): JsonResponse
    {
        if (!$token) {
            return $this->json(['message' => 'Token manquant'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $decodedToken = $jwtEncoder->decode($token);
        } catch (\Exception $e) {
            return $this->json(['message' => 'Token invalide'], Response::HTTP_BAD_REQUEST);
        }

        $user = $this->userRepository->findOneBy(['email' => $decodedToken['username']]);

        if (!$user) {
            return $this->json(['message' => 'Utilisateur non trouvé'], Response::HTTP_NOT_FOUND);
        }

        $user->setVerified(true);
        $em->flush();

        return $this->json(['message' => 'Utilisateur vérifié'], Response::HTTP_OK);
    }

    #[Route('/resend', name: 'resend_verification_email', methods: ['POST'])]
    public function resend(Request $request, JWTTokenManagerInterface $JWTManager, SendEmailService $email_service): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? null;

        if (!$email) {
            return $this->json(['message' => 'Email manquant'], Response::HTTP_BAD_REQUEST);
        }

        $user = $this->userRepository->findOneBy(['email' => $email]);

        if (!$user) {
            return $this->json(['message' => 'Si le compte existe et nécessite une vérification, un email sera envoyé.'], Response::HTTP_OK);
        }

        if ($user->isVerified()) {
            return $this->json(['message' => 'Si le compte existe et nécessite une vérification, un email sera envoyé.'], Response::HTTP_OK);
        }

        $token = $JWTManager->create($user);
        $expirationToken = time() + 3600;

        $email_service->send(
            'invoicy@contact.com',
            $user->getEmail(),
            'Resend Activation Email',
            'resend_verification',
            compact('user', 'token', 'expirationToken')
        );

        $this->logger->info('Verification email resent', ['user_id' => $user->getId()]);

        return $this->json(['message' => 'Si le compte existe et nécessite une vérification, un email sera envoyé.'], Response::HTTP_OK);
    }
}
