import { router } from '@inertiajs/react';
import TrackButton from '@/Components/TrackButton';
import { Calendar, MapPin, Rocket, CheckCircle, XCircle, ExternalLink, X } from 'lucide-react';
import { format } from 'date-fns';
import { useEffect } from 'react';
import { isFutureDate } from '@/utils/dateUtils';

export default function LaunchDetailsPanel({ auth = null, launch = null, isFavorited = false, isOpen = false, isClosing = false, onClose }) {
    
    // Safety checks - must be after hooks
    // Keep component mounted during closing animation
    if ((!isOpen && !isClosing) || !launch) {
        return null;
    }
    
    if (!onClose || typeof onClose !== 'function') {
        console.error('onClose callback is required');
        return null;
    }

    useEffect(() => {
        if (isOpen && !isClosing) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen, isClosing]);

    // Debug: Log launch data to see what fields are available
    useEffect(() => {
        if (isOpen && launch) {
            console.log('Launch object:', launch);
            console.log('date_utc:', launch.date_utc);
            console.log('launch_date_utc:', launch.launch_date_utc);
            console.log('date_local:', launch.date_local);
        }
    }, [isOpen, launch]);

    const isUpcoming = launch?.upcoming || (launch?.date_utc ? isFutureDate(launch.date_utc) : false);
    
    // Format exact date and time from API
    // Check both date_utc and launch_date_utc (enriched field)
    let launchDateUTC = 'TBD';
    try {
        // Try date_utc first, then fallback to launch_date_utc
        const dateUtcValue = launch?.date_utc || launch?.launch_date_utc;
        if (dateUtcValue) {
            const dateUTC = new Date(dateUtcValue);
            if (!isNaN(dateUTC.getTime())) {
                launchDateUTC = format(dateUTC, 'MMMM dd, yyyy \'at\' HH:mm:ss \'UTC\'');
            } else {
                console.warn('Invalid date_utc value:', dateUtcValue);
            }
        } else {
            console.warn('No date_utc or launch_date_utc found in launch object');
        }
    } catch (e) {
        console.error('Date formatting error:', e);
    }
    const imageUrl = '/images/spacex_launch.jpg';

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
                    isOpen && !isClosing ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* Side Panel */}
            <div
                className={`fixed top-0 right-0 h-full w-full md:w-[600px] lg:w-[700px] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 z-[70] shadow-2xl border-l border-white/10 overflow-y-auto ${
                    isClosing ? 'animate-slide-out-right' : 'animate-slide-in-right'
                }`}
            >
                {/* Header */}
                <div className="sticky top-0 bg-slate-900/95 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between z-10 animate-fade-in">
                    <h2 className="text-xl font-bold text-white">Launch Details</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white transition-all duration-200 rounded-lg hover:bg-white/10 hover:scale-110 active:scale-95"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Image */}
                    <div className="relative h-64 md:h-80 rounded-xl overflow-hidden animate-fade-in-delay-1">
                        <img
                            src={imageUrl}
                            alt={launch?.name || 'Launch'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.src = '/images/spacex_launch.jpg';
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
                        
                        {/* Status Badge */}
                        {isUpcoming ? (
                            <div className="absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold bg-blue-500/90 text-white">
                                UPCOMING
                            </div>
                        ) : launch?.success !== null && (
                            <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold ${
                                launch.success ? 'bg-green-500/90' : 'bg-red-500/90'
                            } text-white flex items-center gap-2`}>
                                {launch.success ? (
                                    <>
                                        <CheckCircle className="w-4 h-4" />
                                        SUCCESS
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="w-4 h-4" />
                                        FAILED
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Title */}
                    <div className="animate-fade-in-delay-2">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            {launch?.name || 'Launch Details'}
                        </h1>
                        
                        {(launch?.description || launch?.details) && (
                            <p className="text-gray-300 text-base leading-relaxed">
                                {launch.description || launch.details}
                            </p>
                        )}
                    </div>

                    {/* Launch Info */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4 animate-fade-in-delay-3">
                        <InfoRow
                            icon={<Calendar className="w-5 h-5" />}
                            label="Launch Date & Time (UTC)"
                            value={launchDateUTC}
                        />
                        {launch?.rocket && (
                            <InfoRow
                                icon={<Rocket className="w-5 h-5" />}
                                label="Rocket"
                                value={launch.rocket}
                            />
                        )}
                        {launch?.launchpad && (
                            <InfoRow
                                icon={<MapPin className="w-5 h-5" />}
                                label="Launchpad"
                                value={launch.launchpad}
                            />
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-delay-3">
                        {launch && <TrackButton launch={launch} isFavorited={isFavorited} auth={auth} />}
                        {launch?.links?.webcast && (
                            <a
                                href={launch.links.webcast}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 text-sm"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Watch Webcast
                            </a>
                        )}
                        {launch?.links?.article && (
                            <a
                                href={launch.links.article}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 border border-white/20 text-sm"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Read Article
                            </a>
                        )}
                    </div>

                </div>
            </div>
        </>
    );
}

function InfoRow({ icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <div className="text-blue-400 mt-1">
                {icon}
            </div>
            <div>
                <p className="text-gray-400 text-xs mb-1">{label}</p>
                <p className="text-white font-semibold text-sm">{value}</p>
            </div>
        </div>
    );
}
