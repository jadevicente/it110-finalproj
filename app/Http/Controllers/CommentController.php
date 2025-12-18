<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * Store a new comment
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'launch_api_id' => 'required|string',
            'content' => 'required|string|min:3|max:1000',
        ]);

        auth()->user()->comments()->create($validated);

        return back()->with('success', 'Comment posted!');
    }

    /**
     * Update a comment
     */
    public function update(Request $request, Comment $comment): RedirectResponse
    {
        // Check if user owns this comment
        if ($comment->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }
        
        $validated = $request->validate([
            'content' => 'required|string|min:3|max:1000',
        ]);

        $comment->update($validated);

        return back()->with('success', 'Comment updated!');
    }

    /**
     * Delete a comment
     */
    public function destroy(Comment $comment): RedirectResponse
    {
        // Check if user owns this comment
        if ($comment->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }
        
        $comment->delete();

        return back()->with('success', 'Comment deleted!');
    }
}