<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class SecurityAccessTest extends KernelTestCase
{
    use KernelRequestTrait;

    public function testInvoiceTemplateApiRequiresAuthentication(): void
    {
        self::assertSame(401, $this->requestWithoutAuthentication('GET', '/api/invoice_templates')->getStatusCode());
    }

    public function testInvoiceApiRequiresAuthentication(): void
    {
        self::assertSame(401, $this->requestWithoutAuthentication('GET', '/api/invoices')->getStatusCode());
    }

    public function testLoginEndpointReachesAuthenticator(): void
    {
        $response = $this->requestWithoutAuthentication('POST', '/api/login_check', []);
        $body = json_decode($response->getContent(), true);

        self::assertSame(401, $response->getStatusCode());
        self::assertArrayHasKey('error', $body);
    }
}
