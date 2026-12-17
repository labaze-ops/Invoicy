<?php

namespace App\Controller;

use App\Repository\UserRepository;
use App\Service\PasswordChecker;
use App\Service\SendEmailService;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/password-reset')]
final class PasswordResetController extends AbstractController
{
    private const RESET_TOKEN_LIFETIME = 'PT1H';
    private const REQUEST_COOLDOWN = 'PT1M';

    public function __construct(
        private readonly UserRepository $users,
        private readonly EntityManagerInterface $entityManager,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly PasswordChecker $passwordChecker,
        private readonly SendEmailService $emailService,
        private readonly LoggerInterface $logger,
        #[Autowire('%env(FRONTEND_URL)%')]
        private readonly string $frontendUrl,
    ) {
    }

    #[Route('/request', name: 'app_password_reset_request', methods: ['POST'])]
    public function requestReset(Request $request): JsonResponse
    {
        try {
            $payload = json_decode($request->getContent(), true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return $this->json(['error' => 'Corps JSON invalide.'], Response::HTTP_BAD_REQUEST);
        }

        $email = is_array($payload) ? ($payload['email'] ?? null) : null;
        if (!is_string($email) || !filter_var(trim($email), FILTER_VALIDATE_EMAIL)) {
            return $this->json(['error' => 'Saisissez une adresse e-mail valide.'], Response::HTTP_BAD_REQUEST);
        }

        $genericResponse = $this->json([
            'message' => 'Si cette adresse est associée à un compte, un lien de réinitialisation va être envoyé.',
        ]);
        $genericResponse->headers->set('Cache-Control', 'no-store');

        $user = $this->users->findOneBy(['email' => trim($email)]);
        if ($user === null) {
            return $genericResponse;
        }

        $now = new \DateTimeImmutable();
        $token = bin2hex(random_bytes(32));
        $expiresAt = $now->add(new \DateInterval(self::RESET_TOKEN_LIFETIME));
        $nowString = $now->format('Y-m-d H:i:s');
        $updatedRows = $this->entityManager->getConnection()->executeStatement(
            'UPDATE `user`
             SET password_reset_token_hash = ?,
                 password_reset_expires_at = ?,
                 password_reset_requested_at = ?
             WHERE id = ?
               AND (password_reset_requested_at IS NULL OR password_reset_requested_at <= ?)',
            [
                hash('sha256', $token),
                $expiresAt->format('Y-m-d H:i:s'),
                $nowString,
                $user->getId(),
                $now->sub(new \DateInterval(self::REQUEST_COOLDOWN))->format('Y-m-d H:i:s'),
            ],
        );

        if ($updatedRows !== 1) {
            return $genericResponse;
        }

        $frontendUrl = rtrim($this->frontendUrl ?: 'http://localhost:3000', '/');
        $resetUrl = $frontendUrl.'/connexion?resetToken='.rawurlencode($token);

        try {
            $this->emailService->send(
                'invoicy@contact.com',
                $user->getEmail(),
                'Réinitialisation de votre mot de passe Invoicy',
                'password_reset',
                [
                    'firstname' => $user->getFirstname(),
                    'resetUrl' => $resetUrl,
                    'expiresAt' => $expiresAt,
                ],
            );
        } catch (TransportExceptionInterface $exception) {
            $this->logger->error('Password reset email delivery failed.', [
                'user_id' => $user->getId(),
                'exception' => $exception::class,
            ]);
        }

        return $genericResponse;
    }

    #[Route('/reset', name: 'app_password_reset_complete', methods: ['POST'])]
    public function resetPassword(Request $request): JsonResponse
    {
        try {
            $payload = json_decode($request->getContent(), true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return $this->json(['error' => 'Corps JSON invalide.'], Response::HTTP_BAD_REQUEST);
        }

        $token = is_array($payload) ? ($payload['token'] ?? null) : null;
        $password = is_array($payload) ? ($payload['password'] ?? null) : null;
        $confirmPassword = is_array($payload) ? ($payload['confirmPassword'] ?? null) : null;

        if (
            !is_string($token)
            || !preg_match('/\A[a-f0-9]{64}\z/', $token)
            || !is_string($password)
            || !is_string($confirmPassword)
        ) {
            return $this->json(['error' => 'Lien de réinitialisation invalide ou expiré.'], Response::HTTP_BAD_REQUEST);
        }

        if ($password !== $confirmPassword) {
            return $this->json(['error' => 'Les mots de passe ne correspondent pas.'], Response::HTTP_BAD_REQUEST);
        }

        if (
            strlen($password) < 12
            || !preg_match('/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/', $password)
            || $this->passwordChecker->isPasswordBanned($password)
        ) {
            return $this->json([
                'error' => 'Le mot de passe doit contenir au moins 12 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.',
            ], Response::HTTP_BAD_REQUEST);
        }

        $tokenHash = hash('sha256', $token);
        $now = new \DateTimeImmutable();
        $user = $this->users->findOneBy(['passwordResetTokenHash' => $tokenHash]);
        if ($user === null || $user->getPasswordResetExpiresAt() === null || $user->getPasswordResetExpiresAt() <= $now) {
            return $this->json(['error' => 'Lien de réinitialisation invalide ou expiré.'], Response::HTTP_BAD_REQUEST);
        }

        $hashedPassword = $this->passwordHasher->hashPassword($user, $password);
        $nowString = $now->format('Y-m-d H:i:s');
        $updatedRows = $this->entityManager->getConnection()->executeStatement(
            'UPDATE `user`
             SET password = ?,
                 password_reset_token_hash = NULL,
                 password_reset_expires_at = NULL,
                 password_reset_requested_at = NULL,
                 updated_at = ?
             WHERE id = ?
               AND password_reset_token_hash = ?
               AND password_reset_expires_at > ?',
            [
                $hashedPassword,
                $nowString,
                $user->getId(),
                $tokenHash,
                $nowString,
            ],
        );

        if ($updatedRows !== 1) {
            return $this->json(['error' => 'Lien de réinitialisation invalide ou expiré.'], Response::HTTP_BAD_REQUEST);
        }

        $response = $this->json(['message' => 'Votre mot de passe a été modifié.']);
        $response->headers->set('Cache-Control', 'no-store');

        return $response;
    }
}
