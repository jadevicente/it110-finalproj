import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import CountdownTimer from '@/Components/CountdownTimer';
import LaunchCard from '@/Components/LaunchCard';
import { Rocket, Users, TrendingUp, Calendar } from 'lucide-react';

export default function Home({ auth, nextLaunch, upcomingLaunches, stats }) {
    return (
        <AppLayout auth={auth}>
            <Head title="Your Journey to the Galaxy Begins Here" />

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-transparent" />
                
                <div className="relative max-w-7xl mx-auto text-center z-10">
                    <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white mb-6">
                        YOUR JOURNEY TO THE
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
                            GALAXY BEGINS HERE
                        </span>
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
                        Track every mission. Join the community. Never miss a moment of humanity's greatest adventure.
                    </p>

                    {/* Dynamic Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 max-w-4xl mx-auto">
                        <StatCard 
                            label="Launches This Year"
                            value={stats.total_launches || 0}
                            icon={<Rocket className="w-6 h-6" />}
                        />
                        <StatCard 
                            label="Community Members"
                            value={stats.total_members || 0}
                            icon={<Users className="w-6 h-6" />}
                        />
                        <StatCard 
                            label="Missions Tracked"
                            value={stats.total_tracked || 0}
                            icon={<TrendingUp className="w-6 h-6" />}
                        />
                        <StatCard 
                            label="Upcoming Launches"
                            value={stats.upcoming_launches || 0}
                            icon={<Calendar className="w-6 h-6" />}
                        />
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {auth.user ? (
                            <Link
                                href={route('journey.index')}
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold transition transform hover:scale-105"
                            >
                                View My Journey
                            </Link>
                        ) : (
                            <Link
                                href={route('register')}
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold transition transform hover:scale-105"
                            >
                                Start Tracking Launches
                            </Link>
                        )}
                        <Link
                            href={route('launches.upcoming')}
                            className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white rounded-full font-semibold border border-white/20 transition transform hover:scale-105"
                        >
                            Explore Upcoming Missions
                        </Link>
                    </div>
                </div>
            </section>

            {/* Next Launch Section */}
            {nextLaunch && nextLaunch.upcoming && (
                <section className="py-20 px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 sm:p-12">
                            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 text-center">
                                WHAT'S LAUNCHING NEXT
                            </h2>
                            <h3 className="text-3xl sm:text-5xl font-bold text-blue-400 mb-6 text-center">
                                {nextLaunch.name}
                            </h3>
                            
                            <div className="mb-8">
                                <CountdownTimer targetDate={nextLaunch.date_utc} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mb-6">
                                <div>
                                    <p className="text-gray-400 text-sm mb-1">VEHICLE</p>
                                    <p className="text-white font-semibold">
                                        {nextLaunch.rocket || 'TBD'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm mb-1">LOCATION</p>
                                    <p className="text-white font-semibold">
                                        {nextLaunch.launchpad || 'TBD'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm mb-1">STATUS</p>
                                    <p className="text-green-400 font-semibold">GO FOR LAUNCH</p>
                                </div>
                            </div>

                            {nextLaunch.details && (
                                <p className="text-gray-300 text-center mb-6">
                                    {nextLaunch.details}
                                </p>
                            )}

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    href={route('launches.show', nextLaunch.id)}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition text-center"
                                >
                                    View Details
                                </Link>
                                {nextLaunch.links?.webcast && (
                                    <a
                                        href={nextLaunch.links.webcast}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition text-center"
                                    >
                                        Watch Live
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Upcoming Missions Section */}
            <section className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-12">
                        <h2 className="text-3xl sm:text-4xl font-bold text-white">
                            THE NEXT 30 DAYS OF SPACEFLIGHT
                        </h2>
                        <Link
                            href={route('launches.upcoming')}
                            className="text-blue-400 hover:text-blue-300 flex items-center gap-2 text-sm sm:text-base"
                        >
                            View All
                            <TrendingUp className="w-5 h-5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {upcomingLaunches?.map((launch) => (
                            <LaunchCard key={launch.id} launch={launch} />
                        ))}
                    </div>

                    {upcomingLaunches && upcomingLaunches.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-400 text-lg">No upcoming launches at this time.</p>
                        </div>
                    )}
                </div>
            </section>
        </AppLayout>
    );
}

function StatCard({ label, value, icon }) {
    return (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <div className="flex items-center justify-center text-blue-400 mb-2">
                {icon}
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                {value.toLocaleString()}
            </div>
            <div className="text-xs sm:text-sm text-gray-400">
                {label}
            </div>
        </div>
    );
}