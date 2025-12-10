<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FavoriteController extends Controller
{
    /**
     * Display user's journey page (favorites)
     */
    public function index(): Response
    {
        $favorites = auth()->user()
            ->favorites()
            ->orderBy('created_at', 'desc')
            ->get();
        
        $stats = [
            'total_tracked' => $favorites->count(),
            'upcoming_tracked' => $favorites->where('launch_date', '>', now())->count(),
            'past_tracked' => $favorites->where('launch_date', '<=', now())->count(),
        ];
        
        return Inertia::render('MyJourney', [
            'favorites' => $favorites,
            'stats' => $stats,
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
}