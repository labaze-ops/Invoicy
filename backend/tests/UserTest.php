<?php

namespace App\Tests;

use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class UserTest extends KernelTestCase
{
    private UserPasswordHasherInterface $passwordHasher;

    protected function setUp(): void
    {
        parent::setUp();

        $this->passwordHasher = self::getContainer()->get(UserPasswordHasherInterface::class);
    }

    public function testUserPasswordHashing(): void
    {
        $user = new User();
        $user->setEmail('test@example.com');

        $hashedPassword = $this->passwordHasher->hashPassword($user, 'password');
        $user->setPassword($hashedPassword);

        self::assertNotSame('password', $hashedPassword);
        self::assertTrue($this->passwordHasher->isPasswordValid($user, 'password'));
    }
}
