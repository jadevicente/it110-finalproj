import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Rocket, Calendar, TrendingUp, Trash2, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { router } from '@inertiajs/react';
import axios from 'axios';

export default function JourneyModal({ show, onClose, auth }) {
    const [favorites, setFavorites] = useState([]);
    const [stats, setStats] = useState({
        total_tracked: 0,
        upcoming_tracked: 0,
        past_tracked: 0,
    });
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        if (show && auth?.user) {
            fetchJourneyData();
        }
    }, [show, auth]);

    const fetchJourneyData = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/journey/data', {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                withCredentials: true,
            });
            if (response.data) {
                setFavorites(response.data.favorites || []);
                setStats(response.data.stats || {
                    total_tracked: 0,
                    upcoming_tracked: 0,
                    past_tracked: 0,
                });
            }
        } catch (error) {
            console.error('Error fetching journey data:', error);
            // If unauthorized, user might need to refresh
            if (error.response?.status === 401) {
                window.location.reload();
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUntrack = async (launchApiId) => {
        if (!confirm('Remove this mission from your journey?')) return;
        
        setDeletingId(launchApiId);
        try {
            const routePath = typeof route !== 'undefined' && typeof route === 'function'
                ? route('favorites.destroy', launchApiId)
                : `/favorites/${launchApiId}`;
            
            router.delete(routePath, {
                preserveScroll: true,
                onSuccess: () => {
                    // Refresh journey data
                    fetchJourneyData();
                },
                onFinish: () => {
                    setDeletingId(null);
                },
            });
        } catch (error) {
            console.error('Error untracking mission:', error);
            setDeletingId(null);
        }
    };

    const isUpcoming = (date) => {
        if (!date) return false;
        return new Date(date) > new Date();
    };

    if (!auth?.user) return null;

    return (
        <Transition show={show} as={Fragment} leave="duration-200">
            <Dialog
                as="div"
                className="fixed inset-0 z-50 overflow-y-auto"
                onClose={onClose}
            >
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 scale-95 translate-y-4"
                        enterTo="opacity-100 scale-100 translate-y-0"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 scale-100 translate-y-0"
                        leaveTo="opacity-0 scale-95 translate-y-4"
                    >
                        <Dialog.Panel className="relative w-full max-w-6xl max-h-[90vh] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 text-gray-400 hover:text-white transition z-10"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            {/* Header */}
                            <div className="px-8 pt-8 pb-6 text-center border-b border-white/10">
                                <div className="flex justify-center mb-4">
                                    <div className="bg-blue-500/20 p-3 rounded-full">
                                        <Rocket className="w-8 h-8 text-blue-400" />
                                    </div>
                                </div>
                                <Dialog.Title className="text-3xl font-bold text-white mb-2">
                                    YOUR SPACE JOURNEY
                                </Dialog.Title>
                                <p className="text-gray-400 text-sm">
                                    Every mission you track tells a story. This is your personal collection of humanity's greatest adventures.
                                </p>
                            </div>

                            {/* Content - Scrollable */}
                            <div className="px-8 py-6 overflow-y-auto max-h-[calc(90vh-250px)]">
                                {loading ? (
                                    <div className="text-center py-12">
                                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                        <p className="text-gray-400">Loading your journey...</p>
                                    </div>
                                ) : (
                                    <>
                                        {/* Stats */}
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                                                <div className="flex items-center justify-center text-blue-400 mb-2">
                                                    <Rocket className="w-6 h-6" />
                                                </div>
                                                <div className="text-3xl font-bold text-white mb-1">
                                                    {stats.total_tracked.toLocaleString()}
                                                </div>
                                                <div className="text-sm text-gray-400">
                                                    Total Tracked
                                                </div>
                                            </div>
                                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                                                <div className="flex items-center justify-center text-blue-400 mb-2">
                                                    <Calendar className="w-6 h-6" />
                                                </div>
                                                <div className="text-3xl font-bold text-white mb-1">
                                                    {stats.upcoming_tracked.toLocaleString()}
                                                </div>
                                                <div className="text-sm text-gray-400">
                                                    Upcoming
                                                </div>
                                            </div>
                                            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:border-blue-500/50 transition-all duration-300">
                                                <div className="flex items-center justify-center text-blue-400 mb-2">
                                                    <TrendingUp className="w-6 h-6" />
                                                </div>
                                                <div className="text-3xl font-bold text-white mb-1">
                                                    {stats.past_tracked.toLocaleString()}
                                                </div>
                                                <div className="text-sm text-gray-400">
                                                    Completed
                                                </div>
                                            </div>
                                        </div>

                                        {/* Missions List */}
                                        {favorites && favorites.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {favorites.map((favorite, index) => (
                                                    <div
                                                        key={favorite.id}
                                                        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 animate-fade-in"
                                                        style={{ animationDelay: `${index * 0.05}s` }}
                                                    >
                                                        {/* Image */}
                                                        <div className="relative h-40 overflow-hidden">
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
                                                                <div className="absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold bg-blue-500/90 text-white">
                                                                    UPCOMING
                                                                </div>
                                                            ) : (
                                                                <div className="absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold bg-green-500/90 text-white">
                                                                    COMPLETED
                                                                </div>
                                                            )}
                                                        </div>
                                                        
                                                        {/* Content */}
                                                        <div className="p-4">
                                                            <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
                                                                {favorite.launch_name}
                                                            </h3>
                                                            
                                                            <div className="space-y-1 text-xs text-gray-400 mb-3">
                                                                {favorite.launch_date && (
                                                                    <div className="flex items-center gap-2">
                                                                        <Calendar className="w-3 h-3 flex-shrink-0" />
                                                                        <span>{format(new Date(favorite.launch_date), 'MMM dd, yyyy')}</span>
                                                                    </div>
                                                                )}
                                                                
                                                                {favorite.rocket_name && (
                                                                    <div className="flex items-center gap-2">
                                                                        <Rocket className="w-3 h-3 flex-shrink-0" />
                                                                        <span className="line-clamp-1">{favorite.rocket_name}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            
                                                            {/* Actions */}
                                                            <div className="flex gap-2 pt-3 border-t border-white/10">
                                                                <a
                                                                    href={typeof route !== 'undefined' && typeof route === 'function'
                                                                        ? route('launches.show', favorite.launch_api_id)
                                                                        : `/launches/${favorite.launch_api_id}`}
                                                                    className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition text-center flex items-center justify-center gap-1"
                                                                >
                                                                    <ExternalLink className="w-3 h-3" />
                                                                    View
                                                                </a>
                                                                <button
                                                                    onClick={() => handleUntrack(favorite.launch_api_id)}
                                                                    disabled={deletingId === favorite.launch_api_id}
                                                                    className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 rounded-lg transition disabled:opacity-50"
                                                                    title="Remove from journey"
                                                                >
                                                                    {deletingId === favorite.launch_api_id ? (
                                                                        <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                                                                    ) : (
                                                                        <Trash2 className="w-3 h-3" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 animate-fade-in">
                                                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 max-w-md mx-auto">
                                                    <Rocket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                    <h2 className="text-xl font-bold text-white mb-2">
                                                        Your Journey Awaits
                                                    </h2>
                                                    <p className="text-gray-400 text-sm mb-6">
                                                        Start tracking missions to build your personal space journey. Every launch you follow becomes part of your story.
                                                    </p>
                                                    <button
                                                        onClick={onClose}
                                                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition transform hover:scale-105 text-sm"
                                                    >
                                                        Explore Upcoming Launches
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </Dialog.Panel>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition>
    );
}
