import { router } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import { useState } from 'react';

export default function TrackButton({ launch, isFavorited, auth }) {
    const [isTracked, setIsTracked] = useState(isFavorited);
    const [isLoading, setIsLoading] = useState(false);

    const handleTrack = (e) => {
        e.preventDefault();
        
        // Require authentication
        if (!auth.user) {
            router.visit(route('login'));
            return;
        }

        setIsLoading(true);

        if (isTracked) {
            // Untrack
            router.delete(route('favorites.destroy', launch.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setIsTracked(false);
                    setIsLoading(false);
                },
                onError: () => {
                    setIsLoading(false);
                }
            });
        } else {
            // Track
            router.post(route('favorites.store'), {
                launch_api_id: launch.id,
                launch_name: launch.name,
                launch_date: launch.date_utc,
                rocket_name: launch.rocket,
                image_url: launch.links?.patch?.small || null,
                mission_patch: launch.links?.patch?.large || null,
                launchpad: launch.launchpad,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsTracked(true);
                    setIsLoading(false);
                },
                onError: () => {
                    setIsLoading(false);
                }
            });
        }
    };

    if (!auth.user) {
        return (
            <button
                onClick={handleTrack}
                className="flex items-center gap-2 px-6 py-3 bg-white/10 text-gray-400 rounded-lg border border-white/20 cursor-not-allowed"
                disabled
            >
                <Heart className="w-5 h-5" />
                <span>Login to Track</span>
            </button>
        );
    }

    return (
        <button
            onClick={handleTrack}
            disabled={isLoading}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                isTracked
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
                    : 'bg-blue-600 text-white border border-blue-600 hover:bg-blue-700'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <Heart className={`w-5 h-5 ${isTracked ? 'fill-current' : ''}`} />
            <span>{isTracked ? 'Tracked' : 'Track Mission'}</span>
        </button>
    );
}