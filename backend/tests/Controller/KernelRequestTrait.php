<?php

namespace App\Tests\Controller;

use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

trait KernelRequestTrait
{
    protected function requestWithoutAuthentication(
        string $method,
        string $path,
        ?array $payload = null,
    ): Response {
        $kernel = static::createKernel();
        $kernel->boot();
        $request = Request::create(
            $path,
            $method,
            [],
            [],
            [],
            null === $payload ? [] : ['CONTENT_TYPE' => 'application/json'],
            null === $payload ? null : json_encode($payload, JSON_THROW_ON_ERROR),
        );

        try {
            return $kernel->handle($request);
        } finally {
            $kernel->shutdown();
        }
    }
}
