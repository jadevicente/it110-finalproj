<?php

namespace App\Http\Controllers;

use App\Helpers\DateHelper;
use App\Models\Favorite;
use App\Services\SpaceXApiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FavoriteController extends Controller
{
    public function __construct(
        private SpaceXApiService $spaceXApi
    ) {}

    /**
     * Display user's journey page (favorites)
     */
    public function index(): Response
    {
        $favorites = auth()->user()
            ->favorites()
            ->orderBy('created_at', 'desc')
            ->get();
        
        // Verify each favorite's launch still exists in API
        $validatedFavorites = $favorites->map(function ($favorite) {
            $launch = $this->spaceXApi->getLaunchById($favorite->launch_api_id);
            return [
                'favorite' => $favorite,
                'exists_in_api' => $launch !== null,
            ];
        });
        
        $currentDate = DateHelper::getCurrentDate();
        $stats = [
            'total_tracked' => $favorites->count(),
            'upcoming_tracked' => $favorites->where('launch_date', '>', $currentDate)->count(),
            'past_tracked' => $favorites->where('launch_date', '<=', $currentDate)->count(),
        ];
        
        return Inertia::render('MyJourney', [
            'favorites' => $favorites,
            'stats' => $stats,
            'validatedFavorites' => $validatedFavorites,
        ]);
    }

    /**
     * Add launch to favorites (Track Mission)
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'launch_api_id' => 'required|string',
            'launch_name' => 'required|string',
            'launch_date' => 'nullable|date',
            'rocket_name' => 'nullable|string',
            'image_url' => 'nullable|string',
            'mission_patch' => 'nullable|string',
            'launchpad' => 'nullable|string',
        ]);

        // Verify launch exists in API
        $launch = $this->spaceXApi->getLaunchById($validated['launch_api_id']);
        if (!$launch) {
            return back()->with('error', 'Launch not found. It may have been removed from the API.');
        }

        // Check if already favorited
        $existing = auth()->user()->favorites()
            ->where('launch_api_id', $validated['launch_api_id'])
            ->first();
        
        if ($existing) {
            return back()->with('error', 'Already tracking this mission!');
        }

        auth()->user()->favorites()->create($validated);

        return back()->with('success', 'Mission tracked! Check your journey page.');
    }

    /**
     * Remove launch from favorites (Untrack)
     */
    public function destroy(string $launchApiId): RedirectResponse
    {
        $favorite = auth()->user()->favorites()
            ->where('launch_api_id', $launchApiId)
            ->first();
        
        if (!$favorite) {
            return back()->with('error', 'Launch not in your favorites.');
        }
        
        $favorite->delete();

        return back()->with('success', 'Mission removed from your journey.');
    }

    /**
     * Get journey data as JSON (for modal)
     */
    public function getJourneyData(): JsonResponse
    {
        $favorites = auth()->user()
            ->favorites()
            ->orderBy('created_at', 'desc')
            ->get();
        
        $currentDate = DateHelper::getCurrentDate();
        $stats = [
            'total_tracked' => $favorites->count(),
            'upcoming_tracked' => $favorites->filter(function ($favorite) use ($currentDate) {
                return $favorite->launch_date && \Carbon\Carbon::parse($favorite->launch_date)->gt($currentDate);
            })->count(),
            'past_tracked' => $favorites->filter(function ($favorite) use ($currentDate) {
                return !$favorite->launch_date || \Carbon\Carbon::parse($favorite->launch_date)->lte($currentDate);
            })->count(),
        ];
        
        return response()->json([
            'favorites' => $favorites,
            'stats' => $stats,
        ]);
    }
}