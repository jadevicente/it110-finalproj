import { Calendar, MapPin, Rocket } from 'lucide-react';
import { format } from 'date-fns';
import { useEffect, useRef, useState } from 'react';
import LaunchDetailsPanel from '@/Components/LaunchDetailsPanel';
import axios from 'axios';
import { getCurrentDate, isFutureDate } from '@/utils/dateUtils';

export default function LaunchTimeline({ launches = [], auth = null }) {
    const timelineRef = useRef(null);
    const [progress, setProgress] = useState(0);
    const [selectedLaunchId, setSelectedLaunchId] = useState(null);
    const [launchDetails, setLaunchDetails] = useState(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [error, setError] = useState(null);
    const [clickedCardId, setClickedCardId] = useState(null);
    const [isClosing, setIsClosing] = useState(false);

    // Safety check
    if (!launches) {
        launches = [];
    }

    const handleCardClick = async (launchId) => {
        if (!launchId) {
            console.error('No launch ID provided');
            return;
        }
        
        // Trigger click animation
        setClickedCardId(launchId);
        setTimeout(() => setClickedCardId(null), 150);
        
        try {
            setError(null);
            setIsClosing(false);
            setSelectedLaunchId(launchId);
            setIsPanelOpen(true);
            setIsLoadingDetails(true);
            
            // Fetch launch details from API
            const response = await axios.get(`/api/launches/${launchId}/details`);
            
            if (response.data && response.data.launch) {
                setLaunchDetails(response.data);
            } else {
                throw new Error('Invalid response data');
            }
        } catch (error) {
            console.error('Error fetching launch details:', error);
            setError(error.message || 'Failed to load launch details');
            setLaunchDetails(null);
            setIsPanelOpen(false);
            alert('Failed to load launch details. Please try again.');
        } finally {
            setIsLoadingDetails(false);
        }
    };

    // Listen for refresh events (after favorite actions)
    useEffect(() => {
        const handleRefresh = async (event) => {
            const { launchId } = event.detail;
            if (launchId === selectedLaunchId && isPanelOpen) {
                try {
                    const response = await axios.get(`/api/launches/${launchId}/details`);
                    setLaunchDetails(response.data);
                } catch (error) {
                    console.error('Error refreshing launch details:', error);
                }
            }
        };

        window.addEventListener('refreshLaunchDetails', handleRefresh);
        return () => window.removeEventListener('refreshLaunchDetails', handleRefresh);
    }, [selectedLaunchId, isPanelOpen]);

    const handleClosePanel = () => {
        setIsClosing(true);
        // Wait for exit animation before closing
        setTimeout(() => {
            setIsPanelOpen(false);
            setSelectedLaunchId(null);
            setLaunchDetails(null);
            setIsClosing(false);
        }, 300);
    };

    useEffect(() => {
        const handleScroll = () => {
            if (!timelineRef.current) return;

            const rect = timelineRef.current.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            const timelineTop = rect.top;
            const timelineHeight = rect.height;

            // Calculate progress: 0% when timeline top is at bottom of viewport
            // 100% when timeline bottom is at top of viewport
            const viewportBottom = windowHeight;
            const viewportTop = 0;
            
            // When timeline top reaches viewport bottom, progress starts (0%)
            // When timeline bottom reaches viewport top, progress completes (100%)
            const timelineBottom = timelineTop + timelineHeight;
            
            // Progress calculation
            const totalScrollableDistance = timelineHeight + windowHeight;
            const scrolledDistance = viewportBottom - timelineTop;
            
            let newProgress = (scrolledDistance / totalScrollableDistance) * 100;
            newProgress = Math.max(0, Math.min(100, newProgress));
            
            setProgress(newProgress);
        };

        // Use requestAnimationFrame for smoother animation
        let ticking = false;
        const optimizedScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', optimizedScroll, { passive: true });
        handleScroll(); // Initial calculation

        return () => window.removeEventListener('scroll', optimizedScroll);
    }, []);

    if (!launches || !Array.isArray(launches) || launches.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No upcoming launches at this time.</p>
            </div>
        );
    }

    // Ensure we only show upcoming launches.
    // Use the SpaceX "upcoming" flag when available,
    // otherwise fall back to a simple date-in-the-future check.
    const now = getCurrentDate();
    const upcomingOnly = launches.filter((launch) => {
        if (!launch || !launch.id) return false;

        // If API provides an explicit upcoming flag, trust it.
        if (typeof launch.upcoming === 'boolean') {
            return launch.upcoming;
        }

        // Fallback: use the launch date
        if (!launch.date_utc) return false;

        try {
            return isFutureDate(launch.date_utc);
        } catch (e) {
            return false;
        }
    });

    if (upcomingOnly.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No upcoming launches at this time.</p>
            </div>
        );
    }
    
    // Sort upcoming launches by date (nearest first)
    const sortedLaunches = [...upcomingOnly]
        .sort((a, b) => {
            try {
                const dateA = a.date_utc ? new Date(a.date_utc) : new Date(0);
                const dateB = b.date_utc ? new Date(b.date_utc) : new Date(0);
                if (isNaN(dateA.getTime())) return 1;
                if (isNaN(dateB.getTime())) return -1;
                return dateA - dateB;
            } catch (e) {
                return 0;
            }
        });

    return (
        <div ref={timelineRef} className="relative py-12 pl-12 md:pl-16 pr-4">
            {/* Timeline Line Container */}
            <div className="absolute top-0 bottom-0 w-0.5 z-0" style={{ left: '24px' }}>
                {/* Background Line */}
                <div className="absolute inset-0 bg-white/10 rounded-full" />
                
                {/* Progress Line */}
                <div
                    className="absolute top-0 left-0 w-full bg-gradient-to-b from-blue-500 via-blue-400 to-purple-500 rounded-full shadow-lg shadow-blue-500/50"
                    style={{
                        height: `${progress}%`,
                        transition: 'height 0.1s ease-out',
                    }}
                />
            </div>

            {/* Timeline Items */}
            <div className="relative space-y-12">
                {sortedLaunches.map((launch, index) => {
                    if (!launch || !launch.id) return null;
                    
                    let launchDate = 'TBD';
                    let launchTime = '';
                    try {
                        if (launch.date_utc) {
                            const date = new Date(launch.date_utc);
                            if (!isNaN(date.getTime())) {
                                launchDate = format(date, 'MMM dd, yyyy');
                                launchTime = format(date, 'HH:mm:ss \'UTC\'');
                            }
                        }
                    } catch (e) {
                        console.error('Date formatting error:', e);
                    }
                    
                    // Use local SpaceX launch image
                    const imageUrl = '/images/spacex_launch.jpg';

                    return (
                        <div
                            key={launch.id}
                            className="relative animate-fade-in-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            {/* Timeline Dot - positioned on the line */}
                            <div 
                                className="absolute z-10 top-1/2"
                                style={{ 
                                    left: '-39px', // Exact same position as timeline line
                                    transform: 'translate(-50%, -50%)'
                                }}
                            >
                                <div className="relative">
                                    <div className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-blue-500 border-4 border-slate-900 shadow-lg shadow-blue-500/50 animate-pulse-slow" />
                                    {/* Glow effect */}
                                    <div className="absolute inset-0 w-4 h-4 md:w-6 md:h-6 rounded-full bg-blue-500 blur-md opacity-50 animate-pulse-slow" />
                                </div>
                            </div>

                            {/* Content Card */}
                            <div className="ml-8 md:ml-12">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleCardClick(launch.id);
                                    }}
                                    className="w-full text-left focus:outline-none"
                                >
                                    <div className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-blue-500/50 hover:transform hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300 group cursor-pointer ${
                                        clickedCardId === launch.id ? 'animate-scale-down' : ''
                                    }`}>
                                        <div className="grid md:grid-cols-3 gap-0">
                                            {/* Image */}
                                            <div className="md:col-span-1 relative h-48 md:h-full min-h-[200px] overflow-hidden">
                                                <img
                                                    src={imageUrl}
                                                    alt={launch.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                    onError={(e) => {
                                                        e.target.src = '/images/spacex_launch.jpg';
                                                    }}
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                                                
                                                {/* Date Badge */}
                                                <div className="absolute bottom-4 left-4 right-4">
                                                    <div className="bg-blue-500/90 backdrop-blur-sm rounded-lg px-3 py-2">
                                                        <div className="flex items-center gap-2 text-white">
                                                            <Calendar className="w-4 h-4" />
                                                            <div>
                                                                <div className="text-sm font-bold">{launchDate}</div>
                                                                {launchTime && (
                                                                    <div className="text-xs opacity-90">{launchTime}</div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Content */}
                                            <div className="md:col-span-2 p-6">
                                                <h3 className="text-xl md:text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">
                                                    {launch.name}
                                                </h3>

                                                {(launch.description || launch.details) && (
                                                    <p className="text-gray-300 mb-4 line-clamp-2 text-sm md:text-base">
                                                        {launch.description || launch.details}
                                                    </p>
                                                )}

                                                <div className="space-y-2 text-sm text-gray-400 mb-4">
                                                    {launch.rocket && (
                                                        <div className="flex items-center gap-2">
                                                            <Rocket className="w-4 h-4 flex-shrink-0" />
                                                            <span>{launch.rocket}</span>
                                                        </div>
                                                    )}
                                                    
                                                    {launch.launchpad && (
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="w-4 h-4 flex-shrink-0" />
                                                            <span>{launch.launchpad}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                                                    <span className="text-blue-400 group-hover:text-blue-300 text-sm font-semibold">
                                                        View Details →
                                                    </span>
                                                    <div className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">
                                                        UPCOMING
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Launch Details Side Panel */}
            {isPanelOpen && (
                <>
                    {isLoadingDetails ? (
                        <div 
                            className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
                                isClosing ? 'opacity-0' : 'opacity-100'
                            }`}
                            onClick={handleClosePanel}
                        >
                            <div className={`fixed top-0 right-0 h-full w-full md:w-[600px] lg:w-[700px] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 z-50 shadow-2xl border-l border-white/10 flex items-center justify-center ${
                                isClosing ? 'animate-slide-out-right' : 'animate-slide-in-right'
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
                            isClosing={isClosing}
                            onClose={handleClosePanel}
                        />
                    ) : null}
                </>
            )}
        </div>
    );
}
