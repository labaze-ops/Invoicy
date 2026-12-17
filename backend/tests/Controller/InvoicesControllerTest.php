<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class InvoicesControllerTest extends KernelTestCase
{
    use KernelRequestTrait;

    public function testIndex(): void
    {
        $response = $this->requestWithoutAuthentication('GET', '/api/invoices');

        self::assertSame(401, $response->getStatusCode());
    }
}
