<?php

namespace App\Http\Controllers;

use App\Services\SpaceXApiService;
use App\Models\Comment;
use App\Models\Favorite;
use Illuminate\Http\Request;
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
        $latest = $this->spaceXApi->getLatestLaunch();
        $upcoming = $this->spaceXApi->getUpcomingLaunches();
        $stats = $this->spaceXApi->getStatistics();
        
        // Get total community stats
        $communityStats = [
            'total_members' => \App\Models\User::count(),
            'total_tracked' => Favorite::count(),
            'total_comments' => Comment::count(),
        ];
        
        return Inertia::render('Home', [
            'nextLaunch' => $latest,
            'upcomingLaunches' => array_slice($upcoming, 0, 10),
            'stats' => array_merge($stats, $communityStats),
        ]);
    }

    /**
     * All upcoming launches page
     */
    public function upcoming(): Response
    {
        $launches = $this->spaceXApi->getUpcomingLaunches();
        
        // Get user's favorites if authenticated
        $userFavorites = auth()->check() 
            ? auth()->user()->favorites()->pluck('launch_api_id')->toArray()
            : [];
        
        return Inertia::render('Launches/Upcoming', [
            'launches' => $launches,
            'userFavorites' => $userFavorites,
        ]);
    }

    /**
     * Past launches page
     */
    public function past(): Response
    {
        $launches = $this->spaceXApi->getPastLaunches(50);
        
        $userFavorites = auth()->check() 
            ? auth()->user()->favorites()->pluck('launch_api_id')->toArray()
            : [];
        
        return Inertia::render('Launches/Past', [
            'launches' => $launches,
            'userFavorites' => $userFavorites,
        ]);
    }

    /**
     * Single launch detail page
     */
    public function show(string $id): Response
    {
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
    }

    /**
     * Search launches
     */
    public function search(Request $request): Response
    {
        $query = $request->input('q', '');
        $launches = $query ? $this->spaceXApi->searchLaunches($query) : [];
        
        return Inertia::render('Launches/Search', [
            'launches' => $launches,
            'query' => $query,
        ]);
    }
}