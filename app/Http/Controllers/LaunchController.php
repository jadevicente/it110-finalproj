<?php

namespace App\Http\Controllers;

use App\Services\SpaceXApiService;
use App\Models\Comment;
use App\Models\Favorite;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class LaunchController extends Controller
{
    public function __construct(
        private SpaceXApiService $spaceXApi
    ) {}

    /**
     * Homepage - "Your Journey Begins"
     */
    public function index(): Response
    {
        try {
        $latest = $this->spaceXApi->getLatestLaunch();
        $upcoming = $this->spaceXApi->getUpcomingLaunches();
        $stats = $this->spaceXApi->getStatistics();
            
            // Fallback if API fails
            if (!$stats) {
                $stats = [
                    'total_launches' => 0,
                    'successful_launches' => 0,
                    'failed_launches' => 0,
                    'upcoming_launches' => count($upcoming ?? []),
                ];
            }
        
        // Get total community stats
        $communityStats = [
            'total_members' => \App\Models\User::count(),
            'total_tracked' => Favorite::count(),
            'total_comments' => Comment::count(),
        ];
        
        return Inertia::render('Home', [
            'nextLaunch' => $latest,
                'upcomingLaunches' => array_slice($upcoming ?? [], 0, 10),
            'stats' => array_merge($stats, $communityStats),
        ]);
        } catch (\Exception $e) {
            \Log::error('LaunchController@index error: ' . $e->getMessage());
            
            // Return with fallback data
            return Inertia::render('Home', [
                'nextLaunch' => null,
                'upcomingLaunches' => [],
                'stats' => [
                    'total_launches' => 0,
                    'successful_launches' => 0,
                    'failed_launches' => 0,
                    'upcoming_launches' => 0,
                    'total_members' => \App\Models\User::count(),
                    'total_tracked' => Favorite::count(),
                    'total_comments' => Comment::count(),
                ],
            ]);
        }
    }

    /**
     * Single launch detail page
     */
    public function show(string $id): Response
    {
        try {
            // Validate ID format
            if (empty($id) || !is_string($id)) {
                abort(404, 'Invalid launch ID');
            }
            
        $launch = $this->spaceXApi->getLaunchById($id);
        
        if (!$launch) {
            abort(404, 'Launch not found');
        }
        
        // Get comments for this launch
        $comments = Comment::where('launch_api_id', $id)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();
        
        // Check if user has favorited this launch
        $isFavorited = auth()->check() 
            ? auth()->user()->favorites()->where('launch_api_id', $id)->exists()
            : false;
        
        return Inertia::render('Launches/Show', [
            'launch' => $launch,
            'comments' => $comments,
            'isFavorited' => $isFavorited,
            'commentCount' => $comments->count(),
        ]);
        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            \Log::error('LaunchController@show connection error: ' . $e->getMessage());
            abort(503, 'Unable to connect to launch data service. Please try again later.');
        } catch (\Exception $e) {
            \Log::error('LaunchController@show error: ' . $e->getMessage());
            abort(404, 'Launch not found');
        }
    }

    /**
     * Search launches
     */
    public function search(Request $request): Response
    {
        try {
        $query = $request->input('q', '');
        $launches = $query ? $this->spaceXApi->searchLaunches($query) : [];
        
            // Get user's favorites if authenticated
            $userFavorites = auth()->check() 
                ? auth()->user()->favorites()->pluck('launch_api_id')->toArray()
                : [];
            
        return Inertia::render('Launches/Search', [
                'launches' => $launches ?? [],
            'query' => $query,
                'userFavorites' => $userFavorites,
            ]);
        } catch (\Exception $e) {
            \Log::error('LaunchController@search error: ' . $e->getMessage());
            
            return Inertia::render('Launches/Search', [
                'launches' => [],
                'query' => $request->input('q', ''),
                'userFavorites' => [],
        ]);
        }
    }

    /**
     * Get launch details as JSON (for side panel)
     */
    public function getDetails(string $id): JsonResponse
    {
        try {
            if (empty($id) || !is_string($id)) {
                return response()->json(['error' => 'Invalid launch ID'], 404);
            }
            
            $launch = $this->spaceXApi->getLaunchById($id);
            
            if (!$launch) {
                return response()->json(['error' => 'Launch not found'], 404);
            }
            
            // Get comments for this launch
            $comments = Comment::where('launch_api_id', $id)
                ->with('user')
                ->orderBy('created_at', 'desc')
                ->get();
            
            // Check if user has favorited this launch
            $isFavorited = auth()->check() 
                ? auth()->user()->favorites()->where('launch_api_id', $id)->exists()
                : false;
            
            return response()->json([
                'launch' => $launch,
                'comments' => $comments,
                'isFavorited' => $isFavorited,
                'commentCount' => $comments->count(),
            ]);
        } catch (\Exception $e) {
            \Log::error('LaunchController@getDetails error: ' . $e->getMessage());
            return response()->json(['error' => 'Unable to fetch launch details'], 500);
        }
    }
}