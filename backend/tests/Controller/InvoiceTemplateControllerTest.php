<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class InvoiceTemplateControllerTest extends KernelTestCase
{
    use KernelRequestTrait;

    public function testIndex(): void
    {
        $response = $this->requestWithoutAuthentication('GET', '/api/invoice_templates');

        self::assertSame(401, $response->getStatusCode());
    }
}
