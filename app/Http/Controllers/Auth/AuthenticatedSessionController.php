<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Providers\RouteServiceProvider;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use Inertia\ResponseFactory;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request)
    {
        $request->authenticate();

        $request->session()->regenerate();

        // If request is from Inertia (modal), stay on current page
        if ($request->header('X-Inertia')) {
            // Clear any intended URL to prevent redirect to dashboard
            $request->session()->forget('url.intended');
            
            $referer = $request->header('Referer');
            if ($referer) {
                // Extract the path from the full URL
                $parsedUrl = parse_url($referer);
                $path = $parsedUrl['path'] ?? '/';
                // Only redirect to home or the referer path (not dashboard)
                if ($path === '/dashboard') {
                    return redirect('/');
                }
                return redirect($path);
            }
            return redirect('/');
        }

        return redirect()->intended(RouteServiceProvider::HOME);
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
