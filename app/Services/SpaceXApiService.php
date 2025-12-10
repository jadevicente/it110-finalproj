<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class SpaceXApiService
{
    private string $baseUrl = 'https://api.spacexdata.com/v5';
    
    /**
     * Get the latest launch
     */
    public function getLatestLaunch(): ?array
    {
        return Cache::remember('spacex_latest_launch', 1800, function () {
            return $this->makeRequest('/launches/latest');
        });
    }
    
    /**
     * Get all upcoming launches
     */
    public function getUpcomingLaunches(): array
    {
        return Cache::remember('spacex_upcoming_launches', 3600, function () {
            $launches = $this->makeRequest('/launches/upcoming');
            return $launches ?? [];
        });
    }
    
    /**
     * Get past launches
     */
    public function getPastLaunches(int $limit = 20): array
    {
        return Cache::remember("spacex_past_launches_{$limit}", 3600, function () use ($limit) {
            $launches = $this->makeRequest('/launches/past');
            if (!$launches) return [];
            
            // Return most recent first
            $launches = array_reverse($launches);
            return array_slice($launches, 0, $limit);
        });
    }
    
    /**
     * Get all launches (upcoming + past)
     */
    public function getAllLaunches(): array
    {
        $upcoming = $this->getUpcomingLaunches();
        $past = $this->getPastLaunches(30);
        
        return array_merge($upcoming, $past);
    }
    
    /**
     * Get a single launch by ID
     */
    public function getLaunchById(string $id): ?array
    {
        return Cache::remember("spacex_launch_{$id}", 3600, function () use ($id) {
            return $this->makeRequest("/launches/{$id}");
        });
    }
    
    /**
     * Search launches by name
     */
    public function searchLaunches(string $query): array
    {
        try {
            $response = Http::timeout(10)
                ->post("{$this->baseUrl}/launches/query", [
                    'query' => [
                        'name' => ['$regex' => $query, '$options' => 'i']
                    ],
                    'options' => [
                        'limit' => 50,
                        'sort' => ['date_utc' => 'desc']
                    ]
                ]);
            
            if ($response->successful()) {
                return $response->json('docs') ?? [];
            }
            
            return [];
        } catch (\Exception $e) {
            Log::error('SpaceX API Search Error: ' . $e->getMessage());
            return [];
        }
    }
    
    /**
     * Get launch statistics
     */
    public function getStatistics(): array
    {
        $allLaunches = $this->makeRequest('/launches');
        
        if (!$allLaunches) {
            return [
                'total_launches' => 0,
                'successful_launches' => 0,
                'failed_launches' => 0,
                'upcoming_launches' => 0,
            ];
        }
        
        return [
            'total_launches' => count($allLaunches),
            'successful_launches' => count(array_filter($allLaunches, fn($l) => $l['success'] === true)),
            'failed_launches' => count(array_filter($allLaunches, fn($l) => $l['success'] === false)),
            'upcoming_launches' => count(array_filter($allLaunches, fn($l) => $l['upcoming'] === true)),
        ];
    }
    
    /**
     * Make HTTP request to SpaceX API
     */
    private function makeRequest(string $endpoint): ?array
    {
        try {
            $response = Http::timeout(15)->get($this->baseUrl . $endpoint);
            
            if ($response->successful()) {
                return $response->json();
            }
            
            Log::warning("SpaceX API returned status {$response->status()} for {$endpoint}");
            return null;
            
        } catch (\Exception $e) {
            Log::error("SpaceX API Error for {$endpoint}: " . $e->getMessage());
            return null;
        }
    }
    
    /**
     * Clear all cached data
     */
    public function clearCache(): void
    {
        Cache::forget('spacex_latest_launch');
        Cache::forget('spacex_upcoming_launches');
    }
}