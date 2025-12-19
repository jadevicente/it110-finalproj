import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import TrackButton from '@/Components/TrackButton';
import { Calendar, MapPin, Rocket, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { isFutureDate } from '@/utils/dateUtils';

export default function Show({ auth, launch, isFavorited }) {

    const isUpcoming = launch.upcoming || isFutureDate(launch.date_utc);
    
    // Format exact date and time from API
    let launchDateUTC = 'TBD';
    let launchDateLocal = null;
    try {
        if (launch.date_utc) {
            const dateUTC = new Date(launch.date_utc);
            if (!isNaN(dateUTC.getTime())) {
                launchDateUTC = format(dateUTC, 'MMMM dd, yyyy \'at\' HH:mm:ss \'UTC\'');
            }
        }
        if (launch.date_local) {
            const dateLocal = new Date(launch.date_local);
            if (!isNaN(dateLocal.getTime())) {
                launchDateLocal = format(dateLocal, 'MMMM dd, yyyy \'at\' HH:mm:ss \'(Local)\'');
            }
        }
    } catch (e) {
        console.error('Date formatting error:', e);
    }
    const imageUrl = '/images/spacex_launch.jpg';

    return (
        <AppLayout auth={auth}>
            <Head title={`${launch.name} - Launch Details`} />

            {/* Hero Section */}
            <section className="relative py-20 px-4 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-transparent" />
                
                <div className="relative max-w-7xl mx-auto z-10 animate-fade-in">
                    <Link
                        href={route('home')}
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
                    >
                        ← Back to Home
                    </Link>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                        {/* Image */}
                        <div className="relative h-64 sm:h-80 md:h-96 lg:h-[500px] rounded-2xl overflow-hidden">
                            <img 
                                src={imageUrl}
                                alt={launch.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.src = '/images/spacex_launch.jpg';
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
                            
                            {/* Status Badge */}
                            {isUpcoming ? (
                                <div className="absolute top-6 right-6 px-4 py-2 rounded-full text-sm font-semibold bg-blue-500/90 text-white">
                                    UPCOMING
                                </div>
                            ) : launch.success !== null && (
                                <div className={`absolute top-6 right-6 px-4 py-2 rounded-full text-sm font-semibold ${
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

                        {/* Details */}
                        <div className="flex flex-col justify-center">
                            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
                                {launch.name}
                            </h1>
                            
                            {(launch.description || launch.details) && (
                                <p className="text-lg text-gray-300 mb-6">
                                    {launch.description || launch.details}
                                </p>
                            )}

                            {/* Launch Info */}
                            <div className="space-y-4 mb-6">
                                <InfoRow 
                                    icon={<Calendar className="w-5 h-5" />}
                                    label="Launch Date & Time (UTC)"
                                    value={launchDateUTC}
                                />
                                {launchDateLocal && (
                                    <InfoRow 
                                        icon={<Calendar className="w-5 h-5" />}
                                        label="Launch Date & Time (Local)"
                                        value={launchDateLocal}
                                    />
                                )}
                                {launch.rocket && (
                                    <InfoRow 
                                        icon={<Rocket className="w-5 h-5" />}
                                        label="Rocket"
                                        value={launch.rocket}
                                    />
                                )}
                                {launch.launchpad && (
                                    <InfoRow 
                                        icon={<MapPin className="w-5 h-5" />}
                                        label="Launchpad"
                                        value={launch.launchpad}
                                    />
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                                <div className="w-full sm:w-auto">
                                    <TrackButton launch={launch} isFavorited={isFavorited} auth={auth} />
                                </div>
                                {launch.links?.webcast && (
                                    <a
                                        href={launch.links.webcast}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition text-sm sm:text-base"
                                    >
                                        <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span className="whitespace-nowrap">Watch Webcast</span>
                                    </a>
                                )}
                                {launch.links?.article && (
                                    <a
                                        href={launch.links.article}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition border border-white/20 text-sm sm:text-base"
                                    >
                                        <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span className="whitespace-nowrap">Read Article</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

        </AppLayout>
    );
}

function InfoRow({ icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <div className="text-blue-400 mt-1">
                {icon}
            </div>
            <div>
                <p className="text-gray-400 text-sm mb-1">{label}</p>
                <p className="text-white font-semibold">{value}</p>
            </div>
        </div>
    );
}
