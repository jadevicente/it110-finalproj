import { Link } from '@inertiajs/react';
import { Calendar, MapPin, Rocket, MessageCircle, Heart } from 'lucide-react';
import { format } from 'date-fns';

export default function LaunchCard({ launch, isFavorited = false, commentCount = 0 }) {
    // Get image URL
    const imageUrl = launch.links?.patch?.small || 
                     launch.links?.flickr?.original?.[0] || 
                     'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400';
    
    // Format date
    const launchDate = launch.date_utc 
        ? format(new Date(launch.date_utc), 'MMM dd, yyyy')
        : 'TBD';
    
    // Determine if upcoming
    const isUpcoming = launch.upcoming || new Date(launch.date_utc) > new Date();
    
    return (
        <div className="group animate-fade-in">
            <Link href={route('launches.show', launch.id)}>
                <div className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/50 hover:transform hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300">
                    
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden">
                        <img 
                            src={imageUrl}
                            alt={launch.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400';
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
                        
                        {/* Status Badge */}
                        {launch.success !== null && !isUpcoming && (
                            <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${
                                launch.success ? 'bg-green-500/90' : 'bg-red-500/90'
                            } text-white`}>
                                {launch.success ? 'SUCCESS' : 'FAILED'}
                            </div>
                        )}
                        
                        {isUpcoming && (
                            <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/90 text-white">
                                UPCOMING
                            </div>
                        )}
                    </div>
                    
                    {/* Content */}
                    <div className="p-6">
                        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">
                            {launch.name}
                        </h3>
                        
                        <div className="space-y-2 text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 flex-shrink-0" />
                                <span>{launchDate}</span>
                            </div>
                            
                            {launch.rocket && (
                                <div className="flex items-center gap-2">
                                    <Rocket className="w-4 h-4 flex-shrink-0" />
                                    <span className="line-clamp-1">Rocket: {launch.rocket}</span>
                                </div>
                            )}
                            
                            {launch.launchpad && (
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 flex-shrink-0" />
                                    <span className="line-clamp-1">{launch.launchpad}</span>
                                </div>
                            )}
                        </div>
                        
                        {/* Footer with stats */}
                        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1 text-gray-400">
                                    <MessageCircle className="w-4 h-4" />
                                    {commentCount}
                                </span>
                                {isFavorited && (
                                    <span className="flex items-center gap-1 text-red-400">
                                        <Heart className="w-4 h-4 fill-current" />
                                    </span>
                                )}
                            </div>
                            <span className="text-blue-400 group-hover:text-blue-300">
                                View Details →
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    );
}