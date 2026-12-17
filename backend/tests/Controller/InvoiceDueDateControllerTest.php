<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class InvoiceDueDateControllerTest extends KernelTestCase
{
    use KernelRequestTrait;

    public function testUpdatingDueDateRequiresAuthentication(): void
    {
        $response = $this->requestWithoutAuthentication(
            'PUT',
            '/api/invoices/1/due-date',
            ['dueDate' => '2026-12-20'],
        );

        self::assertSame(401, $response->getStatusCode());
    }
}
