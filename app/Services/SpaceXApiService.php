<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class SpaceXApiService
{
    // v5 is used for launches; rockets / pads are still on v4
    private string $baseUrl = 'https://api.spacexdata.com/v5';
    private string $v4BaseUrl = 'https://api.spacexdata.com/v4';
    
    /**
     * Get the latest launch
     */
    public function getLatestLaunch(): ?array
    {
        return Cache::remember('spacex_latest_launch', 1800, function () {
            $launch = $this->makeRequest('/launches/latest');
            return $launch ? $this->enrichLaunch($launch) : null;
        });
    }
    
    /**
     * Get all upcoming launches
     */
    public function getUpcomingLaunches(): array
    {
        return Cache::remember('spacex_upcoming_launches', 3600, function () {
            $launches = $this->makeRequest('/launches/upcoming');
            if (!$launches) {
                return [];
            }

            return array_map(fn ($launch) => $this->enrichLaunch($launch), $launches);
        });
    }
    
    /**
     * Get past launches
     */
    public function getPastLaunches(?int $limit = 20): array
    {
        $cacheKey = $limit ? "spacex_past_launches_{$limit}" : 'spacex_past_launches_all';
        
        return Cache::remember($cacheKey, 3600, function () use ($limit) {
            $launches = $this->makeRequest('/launches/past');
            if (!$launches) {
                return [];
            }

            // Return most recent first and enrich
            $launches = array_reverse($launches);
            
            // Only slice if a limit is specified
            if ($limit !== null) {
                $launches = array_slice($launches, 0, $limit);
            }

            return array_map(fn ($launch) => $this->enrichLaunch($launch), $launches);
        });
    }
    
    /**
     * Get all launches (upcoming + past)
     */
    public function getAllLaunches(): array
    {
        $upcoming = $this->getUpcomingLaunches();
        // Get all past launches (no limit) for the "All Launches" modal
        $past = $this->getPastLaunches(null); // null = no limit, get all past launches
        
        return array_merge($upcoming, $past);
    }
    
    /**
     * Get a single launch by ID
     */
    public function getLaunchById(string $id): ?array
    {
        return Cache::remember("spacex_launch_{$id}", 3600, function () use ($id) {
            $launch = $this->makeRequest("/launches/{$id}");
            return $launch ? $this->enrichLaunch($launch) : null;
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
                $docs = $response->json('docs') ?? [];

                return array_map(fn ($launch) => $this->enrichLaunch($launch), $docs);
            }
            
            return [];
        } catch (\Exception $e) {
            Log::error('SpaceX API Search Error: ' . $e->getMessage());
            return [];
        }
    }
    
    /**
     * Get launch statistics
     * Note: total_launches excludes upcoming launches (only counts completed/past launches)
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
        
        // Filter out upcoming launches for total count (only count completed/past launches)
        $completedLaunches = array_filter($allLaunches, fn($l) => !($l['upcoming'] ?? false));
        
        return [
            'total_launches' => count($completedLaunches),
            'successful_launches' => count(array_filter($allLaunches, fn($l) => $l['success'] === true)),
            'failed_launches' => count(array_filter($allLaunches, fn($l) => $l['success'] === false)),
            'upcoming_launches' => count(array_filter($allLaunches, fn($l) => $l['upcoming'] === true)),
        ];
    }
    
    /**
     * Make HTTP request to SpaceX API with retry logic
     */
    private function makeRequest(string $endpoint, int $retries = 2): ?array
    {
        $attempt = 0;
        
        while ($attempt <= $retries) {
        try {
            $response = Http::timeout(15)->get($this->baseUrl . $endpoint);
            
            if ($response->successful()) {
                return $response->json();
            }
                
                // Retry on server errors (5xx) but not on client errors (4xx)
                if ($response->status() >= 500 && $attempt < $retries) {
                    $attempt++;
                    sleep(min($attempt, 3)); // Exponential backoff: 1s, 2s, 3s
                    continue;
                }
            
            Log::warning("SpaceX API returned status {$response->status()} for {$endpoint}");
            return null;
            
            } catch (\Illuminate\Http\Client\ConnectionException $e) {
                // Network error - retry
                if ($attempt < $retries) {
                    $attempt++;
                    sleep(min($attempt, 3));
                    continue;
                }
                Log::error("SpaceX API Connection Error for {$endpoint}: " . $e->getMessage());
                return null;
        } catch (\Exception $e) {
            Log::error("SpaceX API Error for {$endpoint}: " . $e->getMessage());
            return null;
        }
        }
        
        return null;
    }

    /**
     * Enrich a single launch array with human-readable fields
     *
     * Ensures we always have:
     * - Mission name
     * - Vehicle (rocket name)
     * - Launch site (launchpad full name)
     * - Landing site (landpad full name, if available)
     * - Launch date & time
     * - Description
     * - Display image (mission patch / photo)
     */
    private function enrichLaunch(array $launch): array
    {
        // Keep original IDs so the frontend can still use them if needed
        $rocketId = $launch['rocket'] ?? null;
        $launchpadId = $launch['launchpad'] ?? null;
        $landpadId = $launch['cores'][0]['landpad'] ?? null;

        // Human readable names
        $rocketName = $rocketId ? $this->getRocketName($rocketId) : null;
        $launchpadName = $launchpadId ? $this->getLaunchpadName($launchpadId) : null;
        $landpadName = $landpadId ? $this->getLandpadName($landpadId) : null;

        // Mission name (already provided as "name" on the launch)
        $launch['mission_name'] = $launch['name'] ?? null;

        // Vehicle / rocket
        $launch['rocket_id'] = $rocketId;
        if ($rocketName) {
            $launch['rocket'] = $rocketName;
        }

        // Launch site
        $launch['launchpad_id'] = $launchpadId;
        if ($launchpadName) {
            $launch['launchpad'] = $launchpadName;
        }

        // Landing site
        $launch['landing_site_id'] = $landpadId;
        if ($landpadName) {
            $launch['landing_site'] = $landpadName;
        } else {
            // Fallback keys so the frontend always has something
            $launch['landing_site'] = $launch['cores'][0]['landing_type'] ?? null;
        }

        // Launch date & time (already on the object; just ensure the keys exist)
        $launch['launch_date_utc'] = $launch['date_utc'] ?? null;
        $launch['launch_date_local'] = $launch['date_local'] ?? null;

        // Description / details
        $launch['description'] = $launch['details'] ?? null;

        // Display image: use local SpaceX launch image
        $launch['display_image'] = '/images/spacex_launch.jpg';

        return $launch;
    }

    /**
     * Get rocket name from SpaceX API (v4), with caching
     */
    private function getRocketName(string $rocketId): ?string
    {
        return Cache::remember("spacex_rocket_{$rocketId}", 86400, function () use ($rocketId) {
            try {
                $response = Http::timeout(15)->get("{$this->v4BaseUrl}/rockets/{$rocketId}");
                if ($response->successful()) {
                    return $response->json('name');
                }
                Log::warning("SpaceX API returned status {$response->status()} for v4 rocket {$rocketId}");
            } catch (\Exception $e) {
                Log::error("SpaceX API Error for v4 rocket {$rocketId}: " . $e->getMessage());
            }

            return null;
        });
    }

    /**
     * Get launchpad name from SpaceX API (v4), with caching
     */
    private function getLaunchpadName(string $launchpadId): ?string
    {
        return Cache::remember("spacex_launchpad_{$launchpadId}", 86400, function () use ($launchpadId) {
            try {
                $response = Http::timeout(15)->get("{$this->v4BaseUrl}/launchpads/{$launchpadId}");
                if ($response->successful()) {
                    $launchpad = $response->json();
                    // Prefer full_name, fall back to name
                    return $launchpad['full_name'] ?? $launchpad['name'] ?? null;
                }
                Log::warning("SpaceX API returned status {$response->status()} for v4 launchpad {$launchpadId}");
            } catch (\Exception $e) {
                Log::error("SpaceX API Error for v4 launchpad {$launchpadId}: " . $e->getMessage());
            }

            return null;
        });
    }

    /**
     * Get landpad (landing site) name from SpaceX API (v4), with caching
     */
    private function getLandpadName(string $landpadId): ?string
    {
        return Cache::remember("spacex_landpad_{$landpadId}", 86400, function () use ($landpadId) {
            try {
                $response = Http::timeout(15)->get("{$this->v4BaseUrl}/landpads/{$landpadId}");
                if ($response->successful()) {
                    $landpad = $response->json();
                    return $landpad['full_name'] ?? $landpad['name'] ?? null;
                }
                Log::warning("SpaceX API returned status {$response->status()} for v4 landpad {$landpadId}");
            } catch (\Exception $e) {
                Log::error("SpaceX API Error for v4 landpad {$landpadId}: " . $e->getMessage());
            }

            return null;
        });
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