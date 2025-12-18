import React, { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Rocket, Calendar, TrendingUp } from 'lucide-react';
import LaunchCard from '@/Components/LaunchCard';

export default function AllLaunchesModal({ show, onClose, auth }) {
    const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' or 'past'

    // Placeholder data - will be replaced with API calls later
    const placeholderUpcomingLaunches = [
        {
            id: 'upcoming-1',
            name: 'Falcon 9 - Starlink Group 6-50',
            date_utc: '2024-12-20T12:00:00Z',
            upcoming: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'upcoming-2',
            name: 'Falcon Heavy - USSF-52',
            date_utc: '2024-12-25T18:00:00Z',
            upcoming: true,
            rocket: 'Falcon Heavy',
            launchpad: 'Kennedy Space Center',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'upcoming-3',
            name: 'Falcon 9 - CRS-30',
            date_utc: '2025-01-05T10:30:00Z',
            upcoming: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'upcoming-4',
            name: 'Falcon 9 - Starlink Group 7-15',
            date_utc: '2025-01-12T14:00:00Z',
            upcoming: true,
            rocket: 'Falcon 9',
            launchpad: 'Vandenberg Space Force Base',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'upcoming-5',
            name: 'Falcon 9 - Transporter-10',
            date_utc: '2025-01-20T16:00:00Z',
            upcoming: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        }
    ];

    const placeholderPastLaunches = [
        {
            id: 'past-1',
            name: 'Falcon 9 - Starlink Group 6-49',
            date_utc: '2024-11-15T10:00:00Z',
            upcoming: false,
            success: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'past-2',
            name: 'Falcon Heavy - Psyche',
            date_utc: '2024-10-13T14:19:00Z',
            upcoming: false,
            success: true,
            rocket: 'Falcon Heavy',
            launchpad: 'Kennedy Space Center',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'past-3',
            name: 'Falcon 9 - CRS-29',
            date_utc: '2024-09-30T12:00:00Z',
            upcoming: false,
            success: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'past-4',
            name: 'Falcon 9 - Starlink Group 7-8',
            date_utc: '2024-09-20T18:00:00Z',
            upcoming: false,
            success: true,
            rocket: 'Falcon 9',
            launchpad: 'Vandenberg Space Force Base',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'past-5',
            name: 'Falcon 9 - Transporter-9',
            date_utc: '2024-09-10T14:00:00Z',
            upcoming: false,
            success: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        },
        {
            id: 'past-6',
            name: 'Falcon 9 - Starlink Group 6-45',
            date_utc: '2024-08-25T12:00:00Z',
            upcoming: false,
            success: true,
            rocket: 'Falcon 9',
            launchpad: 'Cape Canaveral Space Force Station',
            links: {
                patch: {
                    small: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400'
                }
            }
        }
    ];

    const currentLaunches = activeTab === 'upcoming' ? placeholderUpcomingLaunches : placeholderPastLaunches;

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
                                            Upcoming ({placeholderUpcomingLaunches.length})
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
                                            Past ({placeholderPastLaunches.length})
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Content - Scrollable */}
                            <div className="px-8 py-6 overflow-y-auto max-h-[calc(90vh-300px)]">
                                {currentLaunches && currentLaunches.length > 0 ? (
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
                                                    commentCount={0}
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
            </Dialog>
        </Transition>
    );
}
