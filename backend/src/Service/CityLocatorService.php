<?php

namespace App\Service;

class CityLocatorService
{
    private array $data;
    private array $coordinateCache = [];

    public function __construct(string $projectDir)
    {
        $jsonPath = $projectDir.'/src/Data/cities.json';
        if (!file_exists($jsonPath)) {
            throw new \RuntimeException("cities.json not found at $jsonPath");
        }

        $json = file_get_contents($jsonPath);
        if (false === $json) {
            throw new \RuntimeException("Unable to read cities.json at $jsonPath");
        }

        $data = json_decode($json, true);
        if (!is_array($data)) {
            throw new \RuntimeException('Failed to decode JSON from cities.json');
        }
        $this->data = $data;
    }

    public function getCoordinates(string $city, string $country): ?array
    {
        $cacheKey = mb_strtolower(trim($country))."\0".mb_strtolower(trim($city));
        if (array_key_exists($cacheKey, $this->coordinateCache)) {
            return $this->coordinateCache[$cacheKey];
        }

        foreach ($this->data as $countryData) {
            // Match country by name or translations
            $countryNames = array_filter([
                $countryData['name'] ?? null,
                $countryData['translations']['fr'] ?? null,
                $countryData['translations']['en'] ?? null,
            ]);

            if (!array_filter($countryNames, static fn (?string $name): bool => null !== $name && mb_strtolower(trim($country)) === mb_strtolower(trim($name)))) {
                continue;
            }

            foreach ($countryData['states'] as $state) {
                foreach ($state['cities'] as $cityData) {
                    if (mb_strtolower(trim($cityData['name'])) === mb_strtolower(trim($city))) {
                        return $this->coordinateCache[$cacheKey] = [
                            'lat' => $cityData['latitude'],
                            'lng' => $cityData['longitude'],
                            'city' => $cityData['name'],
                            'state' => $state['name'],
                            'country' => $countryData['name'],
                        ];
                    }
                }
            }
        }

        return $this->coordinateCache[$cacheKey] = null;
    }
}
