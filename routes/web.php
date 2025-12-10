<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\LaunchController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\CommentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes (No Authentication Required)
|--------------------------------------------------------------------------
*/

// Homepage
Route::get('/', [LaunchController::class, 'index'])->name('home');

// Browse launches
Route::get('/launches/upcoming', [LaunchController::class, 'upcoming'])->name('launches.upcoming');
Route::get('/launches/past', [LaunchController::class, 'past'])->name('launches.past');
Route::get('/launches/{id}', [LaunchController::class, 'show'])->name('launches.show');

// Search
Route::get('/search', [LaunchController::class, 'search'])->name('launches.search');

/*
|--------------------------------------------------------------------------
| Protected Routes (Authentication Required)
|--------------------------------------------------------------------------
*/

Route::middleware('auth')->group(function () {
    
    // User's Journey Page (Favorites)
    Route::get('/my-journey', [FavoriteController::class, 'index'])->name('journey.index');
    
    // Favorites CRUD
    Route::post('/favorites', [FavoriteController::class, 'store'])->name('favorites.store');
    Route::delete('/favorites/{launchApiId}', [FavoriteController::class, 'destroy'])->name('favorites.destroy');
    
    // Comments CRUD
    Route::post('/comments', [CommentController::class, 'store'])->name('comments.store');
    Route::put('/comments/{comment}', [CommentController::class, 'update'])->name('comments.update');
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy'])->name('comments.destroy');
    
    // Profile Management
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Auth routes (provided by Laravel Breeze)
require __DIR__.'/auth.php';