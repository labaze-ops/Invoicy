<?php

namespace App\Tests\Service;

use App\Repository\UserRepository;
use App\Service\PasswordChecker;
use App\Service\RegistrationService;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use PHPUnit\Framework\TestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\HttpKernel\KernelInterface;

final class RegistrationServiceTest extends TestCase
{
    public function testUserIsNotPersistedWhenJwtCreationFails(): void
    {
        $entityManager = $this->createMock(EntityManagerInterface::class);
        $entityManager->expects(self::never())->method('persist');
        $entityManager->expects(self::never())->method('flush');

        $passwordHasher = $this->createMock(UserPasswordHasherInterface::class);
        $passwordHasher->method('hashPassword')->willReturn('hashed-password');

        $jwtManager = $this->createMock(JWTTokenManagerInterface::class);
        $jwtManager->method('create')->willThrowException(new \RuntimeException('JWT key unavailable'));

        $service = new RegistrationService(
            $this->createMock(UserRepository::class),
            $passwordHasher,
            $entityManager,
            $this->createMock(PasswordChecker::class),
            $jwtManager,
            $this->createMock(KernelInterface::class),
        );

        $this->expectException(\RuntimeException::class);

        $service->register('Alex', 'Smith', 'alex@example.invalid', 'SecurePassword1!', 'EI', '', '', '', '');
    }
}
