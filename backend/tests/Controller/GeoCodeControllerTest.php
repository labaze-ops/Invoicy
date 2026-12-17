<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class GeoCodeControllerTest extends KernelTestCase
{
    use KernelRequestTrait;

    public function testIndex(): void
    {
        $response = $this->requestWithoutAuthentication('POST', '/api/geocode', [
            'city' => 'Paris',
            'country' => 'France',
        ]);

        self::assertSame(401, $response->getStatusCode());
    }
}
