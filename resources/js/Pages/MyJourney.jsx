import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Rocket, Calendar, TrendingUp, Heart, Trash2, ExternalLink, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function MyJourney({ auth, favorites, stats }) {
    const [deletingId, setDeletingId] = useState(null);

    const handleUntrack = (launchApiId) => {
        if (!confirm('Remove this mission from your journey?')) return;
        
        setDeletingId(launchApiId);
        router.delete(route('favorites.destroy', launchApiId), {
            preserveScroll: true,
            onFinish: () => setDeletingId(null),
        });
    };

    const isUpcoming = (date) => {
        if (!date) return false;
        return new Date(date) > new Date();
    };

    return (
        <AppLayout auth={auth}>
            <Head title="My Journey - Tracked Missions" />

            {/* Hero Section */}
            <section className="relative py-20 px-4 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-transparent" />
                
                <div className="relative max-w-7xl mx-auto text-center z-10 animate-fade-in">
                    <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4">
                        YOUR SPACE
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
                            JOURNEY
                        </span>
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
                        Every mission you track tells a story. This is your personal collection of humanity's greatest adventures.
                    </p>

                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 max-w-3xl mx-auto">
                        <StatCard 
                            label="Total Tracked"
                            value={stats.total_tracked || 0}
                            icon={<Rocket className="w-6 h-6" />}
                        />
                        <StatCard 
                            label="Upcoming"
                            value={stats.upcoming_tracked || 0}
                            icon={<Calendar className="w-6 h-6" />}
                        />
                        <StatCard 
                            label="Completed"
                            value={stats.past_tracked || 0}
                            icon={<TrendingUp className="w-6 h-6" />}
                        />
                    </div>
                </div>
            </section>

            {/* Missions List */}
            <section className="py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    {favorites && favorites.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {favorites.map((favorite, index) => (
                                <div
                                    key={favorite.id}
                                    className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 animate-fade-in"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    {/* Image */}
                                    <div className="relative h-48 overflow-hidden">
                                        <img 
                                            src={favorite.image_url || favorite.mission_patch || 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'}
                                            alt={favorite.launch_name}
                                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                                            onError={(e) => {
                                                e.target.src = 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400';
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                                        
                                        {/* Status Badge */}
                                        {isUpcoming(favorite.launch_date) ? (
                                            <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/90 text-white">
                                                UPCOMING
                                            </div>
                                        ) : (
                                            <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold bg-green-500/90 text-white">
                                                COMPLETED
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Content */}
                                    <div className="p-6">
                                        <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">
                                            {favorite.launch_name}
                                        </h3>
                                        
                                        <div className="space-y-2 text-sm text-gray-400 mb-4">
                                            {favorite.launch_date && (
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4 flex-shrink-0" />
                                                    <span>{format(new Date(favorite.launch_date), 'MMM dd, yyyy')}</span>
                                                </div>
                                            )}
                                            
                                            {favorite.rocket_name && (
                                                <div className="flex items-center gap-2">
                                                    <Rocket className="w-4 h-4 flex-shrink-0" />
                                                    <span className="line-clamp-1">{favorite.rocket_name}</span>
                                                </div>
                                            )}
                                            
                                            {favorite.launchpad && (
                                                <div className="flex items-center gap-2">
                                                    <span className="line-clamp-1">{favorite.launchpad}</span>
                                                </div>
                                            )}
                                        </div>
                                        
                                        {/* Actions */}
                                        <div className="flex gap-2 pt-4 border-t border-white/10">
                                            <Link
                                                href={route('launches.show', favorite.launch_api_id)}
                                                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition text-center flex items-center justify-center gap-2"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                                View Details
                                            </Link>
                                            <button
                                                onClick={() => handleUntrack(favorite.launch_api_id)}
                                                disabled={deletingId === favorite.launch_api_id}
                                                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 rounded-lg transition disabled:opacity-50"
                                                title="Remove from journey"
                                            >
                                                {deletingId === favorite.launch_api_id ? (
                                                    <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                                                ) : (
                                                    <Trash2 className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 animate-fade-in">
                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12 max-w-2xl mx-auto">
                                <Rocket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-white mb-4">
                                    Your Journey Awaits
                                </h2>
                                <p className="text-gray-400 mb-8">
                                    Start tracking missions to build your personal space journey. Every launch you follow becomes part of your story.
                                </p>
                                <Link
                                    href={route('home')}
                                    className="inline-block px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold transition transform hover:scale-105"
                                >
                                    Explore Launches
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </AppLayout>
    );
}

function StatCard({ label, value, icon }) {
    return (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
            <div className="flex items-center justify-center text-blue-400 mb-2">
                {icon}
            </div>
            <div className="text-3xl sm:text-4xl font-bold text-white mb-1">
                {value.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">
                {label}
            </div>
        </div>
    );
}
