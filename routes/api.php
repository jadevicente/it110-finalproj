<?php

use App\Http\Controllers\LaunchController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\Auth\EmailValidationController;

// Launch details API endpoint for side panel
Route::get('/launches/{id}/details', [LaunchController::class, 'getDetails'])->name('api.launches.details');

// All launches API endpoint for modal
Route::get('/launches/all', [LaunchController::class, 'getAllLaunches'])->name('api.launches.all');

// Journey API endpoint for modal (requires authentication)
Route::middleware(['web', 'auth'])->get('/journey/data', [FavoriteController::class, 'getJourneyData'])->name('api.journey.data');

// Email validation endpoint
Route::post('/auth/check-email', [EmailValidationController::class, 'checkEmail'])->name('api.auth.check-email');
