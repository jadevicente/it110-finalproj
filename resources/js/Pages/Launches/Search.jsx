import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import LaunchCard from '@/Components/LaunchCard';
import { Search, Rocket, AlertCircle } from 'lucide-react';
import { useState } from 'react';

export default function SearchPage({ auth, launches, query: initialQuery, userFavorites = [] }) {
    const { data, setData, get, processing } = useForm({
        q: initialQuery || '',
    });

    const handleSearch = (e) => {
        e.preventDefault();
        get(route('launches.search'), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout auth={auth}>
            <Head title="Search Launches" />

            {/* Hero Section */}
            <section className="relative py-20 px-4 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-transparent" />
                
                <div className="relative max-w-4xl mx-auto text-center z-10 animate-fade-in">
                    <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4">
                        DISCOVER
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
                            YOUR MISSION
                        </span>
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-gray-300 mb-8">
                        Search through decades of space exploration history and find the missions that inspire you.
                    </p>

                    {/* Search Form */}
                    <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
                        <div className="flex flex-col sm:flex-row gap-2">
                            <div className="flex-1 relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={data.q}
                                    onChange={(e) => setData('q', e.target.value)}
                                    placeholder="Search by mission name..."
                                    className="w-full pl-12 pr-4 py-3 sm:py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm sm:text-base"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={processing || !data.q.trim()}
                                className="px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
                            >
                                {processing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Searching...
                                    </>
                                ) : (
                                    <>
                                        <Search className="w-5 h-5" />
                                        Search
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </section>

            {/* Results Section */}
            <section className="py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    {initialQuery && (
                        <div className="mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                                Search Results
                            </h2>
                            <p className="text-gray-400">
                                Found {launches?.length || 0} {launches?.length === 1 ? 'mission' : 'missions'} for "{initialQuery}"
                            </p>
                        </div>
                    )}

                    {launches && launches.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {launches.map((launch, index) => (
                                <div
                                    key={launch.id}
                                    className="animate-fade-in"
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    <LaunchCard 
                                        launch={launch} 
                                        isFavorited={userFavorites.includes(launch.id)}
                                        commentCount={0}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : initialQuery ? (
                        <div className="text-center py-20 animate-fade-in">
                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12 max-w-2xl mx-auto">
                                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-white mb-4">
                                    No Missions Found
                                </h2>
                                <p className="text-gray-400 mb-8">
                                    We couldn't find any missions matching "{initialQuery}". Try a different search term or browse our upcoming launches.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Link
                                        href={route('home')}
                                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
                                    >
                                        Back to Home
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-20 animate-fade-in">
                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12 max-w-2xl mx-auto">
                                <Rocket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-white mb-4">
                                    Start Your Search
                                </h2>
                                <p className="text-gray-400 mb-8">
                                    Enter a mission name above to search through our database of launches. Discover historical missions, upcoming launches, and everything in between.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Link
                                        href={route('home')}
                                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
                                    >
                                        Back to Home
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </AppLayout>
    );
}
