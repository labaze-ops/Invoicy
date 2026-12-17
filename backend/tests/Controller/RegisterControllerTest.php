<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class RegisterControllerTest extends KernelTestCase
{
    use KernelRequestTrait;

    public function testRegistrationRejectsNonStringFields(): void
    {
        $response = $this->requestWithoutAuthentication('POST', '/api/register', [
            'email' => ['invalid@example.com'],
            'password' => 'LongEnough1!',
            'confirmPassword' => 'LongEnough1!',
            'firstName' => 'Alex',
            'lastName' => 'Smith',
            'statut' => 'EI',
            'acceptTerms' => true,
        ]);

        self::assertSame(400, $response->getStatusCode(), $response->getContent());
    }

    public function testResendVerificationEndpointIsPublic(): void
    {
        $response = $this->requestWithoutAuthentication('POST', '/api/resend', []);

        self::assertSame(400, $response->getStatusCode());
    }

    public function testVerificationEndpointIsPublic(): void
    {
        $response = $this->requestWithoutAuthentication('GET', '/api/verif/not-a-token');

        self::assertSame(400, $response->getStatusCode());
    }

    public function testPasswordResetRequestIsPublicAndValidatesEmail(): void
    {
        $response = $this->requestWithoutAuthentication('POST', '/api/password-reset/request', [
            'email' => 'not-an-email',
        ]);

        self::assertSame(400, $response->getStatusCode());
    }

    public function testPasswordResetRejectsMalformedTokensWithoutAuthentication(): void
    {
        $response = $this->requestWithoutAuthentication('POST', '/api/password-reset/reset', [
            'token' => 'invalid',
            'password' => 'SecurePassword1!',
            'confirmPassword' => 'SecurePassword1!',
        ]);

        self::assertSame(400, $response->getStatusCode());
    }
}
