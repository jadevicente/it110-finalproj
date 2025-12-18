import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Rocket, Calendar, TrendingUp } from 'lucide-react';
import LaunchCard from '@/Components/LaunchCard';
import LaunchDetailsPanel from '@/Components/LaunchDetailsPanel';
import axios from 'axios';
import { getCurrentDate, isFutureDate, isPastDate } from '@/utils/dateUtils';

export default function AllLaunchesModal({ show, onClose, auth }) {
    const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' or 'past'
    const [allLaunches, setAllLaunches] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const [selectedLaunchId, setSelectedLaunchId] = useState(null);
    const [launchDetails, setLaunchDetails] = useState(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [detailsError, setDetailsError] = useState(null);
    const [isClosingPanel, setIsClosingPanel] = useState(false);

    // Fetch real launches for the modal when opened
    useEffect(() => {
        if (!show) return;

        const fetchLaunches = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const response = await axios.get('/api/launches/all');
                const launches = response.data || [];

                // Basic sanity filter
                const valid = launches.filter((l) => l && l.id);
                setAllLaunches(valid);
            } catch (e) {
                console.error('Error fetching all launches for modal:', e);
                setError('Failed to load launches. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchLaunches();
    }, [show]);

    // Refresh details when favorites change
    useEffect(() => {
        const handleRefresh = async (event) => {
            const { launchId } = event.detail;
            if (launchId === selectedLaunchId && isPanelOpen) {
                try {
                    const response = await axios.get(`/api/launches/${launchId}/details`);
                    setLaunchDetails(response.data);
                } catch (err) {
                    console.error('Error refreshing launch details from modal:', err);
                }
            }
        };

        window.addEventListener('refreshLaunchDetails', handleRefresh);
        return () => window.removeEventListener('refreshLaunchDetails', handleRefresh);
    }, [selectedLaunchId, isPanelOpen]);

    const handleLaunchCardClick = async (launchId) => {
        if (!launchId) {
            console.error('No launch ID provided');
            return;
        }

        try {
            setDetailsError(null);
            setIsClosingPanel(false);
            setSelectedLaunchId(launchId);
            setIsPanelOpen(true);
            setIsLoadingDetails(true);

            const response = await axios.get(`/api/launches/${launchId}/details`);

            if (response.data && response.data.launch) {
                setLaunchDetails(response.data);
            } else {
                throw new Error('Invalid response data');
            }
        } catch (err) {
            console.error('Error fetching launch details from modal:', err);
            setDetailsError(err.message || 'Failed to load launch details');
            setLaunchDetails(null);
            setIsPanelOpen(false);
            alert('Failed to load launch details. Please try again.');
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const handleClosePanel = () => {
        setIsClosingPanel(true);
        setTimeout(() => {
            setIsPanelOpen(false);
            setSelectedLaunchId(null);
            setLaunchDetails(null);
            setIsClosingPanel(false);
        }, 300);
    };

    const now = getCurrentDate();
    const upcomingLaunches = allLaunches
        .filter((launch) => {
            if (!launch) return false;
            if (typeof launch.upcoming === 'boolean') {
                return launch.upcoming;
            }
            if (!launch.date_utc) return false;
            return isFutureDate(launch.date_utc);
        })
        // Ascending by date: nearest upcoming first
        .sort((a, b) => {
            const da = a.date_utc ? new Date(a.date_utc) : new Date(0);
            const db = b.date_utc ? new Date(b.date_utc) : new Date(0);
            return da - db;
        });

    const pastLaunches = allLaunches
        .filter((launch) => {
            if (!launch) return false;
            if (typeof launch.upcoming === 'boolean') {
                return !launch.upcoming;
            }
            if (!launch.date_utc) return false;
            return isPastDate(launch.date_utc);
        })
        // Optional: most recent past first
        .sort((a, b) => {
            const da = a.date_utc ? new Date(a.date_utc) : new Date(0);
            const db = b.date_utc ? new Date(b.date_utc) : new Date(0);
            return db - da;
        });

    const currentLaunches = activeTab === 'upcoming' ? upcomingLaunches : pastLaunches;

    return (
        <>
        <Transition show={show} as={Fragment} leave="duration-200">
            <Dialog
                as="div"
                className="fixed inset-0 z-50 overflow-y-auto"
                onClose={() => {
                    if (isPanelOpen) {
                        handleClosePanel();
                    } else {
                        onClose();
                    }
                }}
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
                        <Dialog.Panel className="relative w-full max-w-7xl max-h-[90vh] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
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
                                    ALL LAUNCHES
                                </Dialog.Title>
                                <p className="text-gray-400 text-sm">
                                    Explore all upcoming and past space missions
                                </p>
                            </div>

                            {/* Tabs */}
                            <div className="px-8 pt-6 border-b border-white/10">
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setActiveTab('upcoming')}
                                        className={`px-6 py-3 font-semibold transition-all rounded-t-lg ${
                                            activeTab === 'upcoming'
                                                ? 'bg-blue-600 text-white border-b-2 border-blue-400'
                                                : 'text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-5 h-5" />
                                            Upcoming ({upcomingLaunches.length})
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('past')}
                                        className={`px-6 py-3 font-semibold transition-all rounded-t-lg ${
                                            activeTab === 'past'
                                                ? 'bg-blue-600 text-white border-b-2 border-blue-400'
                                                : 'text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <TrendingUp className="w-5 h-5" />
                                            Past ({pastLaunches.length})
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Content - Scrollable */}
                            <div className="px-8 py-6 overflow-y-auto max-h-[calc(90vh-300px)]">
                                {isLoading ? (
                                    <div className="text-center py-12 animate-fade-in">
                                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 max-w-md mx-auto">
                                            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                            <p className="text-gray-400 text-sm">
                                                Loading launches...
                                            </p>
                                        </div>
                                    </div>
                                ) : error ? (
                                    <div className="text-center py-12 animate-fade-in">
                                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 max-w-md mx-auto">
                                            <Rocket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <h2 className="text-xl font-bold text-white mb-2">
                                                Unable to load launches
                                            </h2>
                                            <p className="text-gray-400 text-sm">
                                                {error}
                                            </p>
                                        </div>
                                    </div>
                                ) : currentLaunches && currentLaunches.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {currentLaunches.map((launch, index) => (
                                            <div
                                                key={launch.id}
                                                className="animate-fade-in"
                                                style={{ animationDelay: `${index * 0.05}s` }}
                                            >
                                                <LaunchCard 
                                                    launch={launch} 
                                                    isFavorited={false}
                                                    onClick={() => handleLaunchCardClick(launch.id)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 animate-fade-in">
                                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 max-w-md mx-auto">
                                            <Rocket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <h2 className="text-xl font-bold text-white mb-2">
                                                No Launches Found
                                            </h2>
                                            <p className="text-gray-400 text-sm">
                                                {activeTab === 'upcoming' 
                                                    ? 'No upcoming launches at this time.'
                                                    : 'No past launches found.'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Dialog.Panel>
                    </Transition.Child>
                </div>

                {/* Launch Details Side Panel (same behavior as in LaunchTimeline) */}
                {isPanelOpen && (
                    <>
                        {isLoadingDetails ? (
                            <div 
                                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
                                    isClosingPanel ? 'opacity-0' : 'opacity-100'
                                }`}
                                onClick={handleClosePanel}
                            >
                                <div className={`fixed top-0 right-0 h-full w-full md:w-[600px] lg:w-[700px] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 z-[70] shadow-2xl border-l border-white/10 flex items-center justify-center ${
                                    isClosingPanel ? 'animate-slide-out-right' : 'animate-slide-in-right'
                                }`}>
                                    <div className="text-center animate-fade-in">
                                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                        <p className="text-gray-400">Loading launch details...</p>
                                    </div>
                                </div>
                            </div>
                        ) : launchDetails ? (
                            <LaunchDetailsPanel
                                auth={auth}
                                launch={launchDetails.launch}
                                isFavorited={launchDetails.isFavorited}
                                isOpen={isPanelOpen}
                                isClosing={isClosingPanel}
                                onClose={handleClosePanel}
                            />
                        ) : null}
                    </>
                )}
            </Dialog>
        </Transition>
        </>
    );
}
