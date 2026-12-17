<?php

namespace App\Factory;

use App\Service\CityLocatorService;
use Symfony\Component\HttpKernel\KernelInterface;

class CityLocatorFactory
{
    private ?CityLocatorService $cityLocatorService = null;

    public function __construct(private KernelInterface $kernel)
    {
    }

    public function create(): CityLocatorService
    {
        return $this->cityLocatorService ??= new CityLocatorService($this->kernel->getProjectDir());
    }
}
