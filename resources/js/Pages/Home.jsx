import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import CountdownTimer from '@/Components/CountdownTimer';
import LaunchTimeline from '@/Components/LaunchTimeline';
import AuthModal from '@/Components/AuthModal';
import AllLaunchesModal from '@/Components/AllLaunchesModal';
import Effects from '@/Components/effects';
import SpaceXRockets from '@/Components/SpaceXRockets';
import Preloader from '@/Components/Preload';
import { Rocket, Users, TrendingUp, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';


export default function Home({ auth, nextLaunch, upcomingLaunches, stats }) {
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
    const [allLaunchesModalOpen, setAllLaunchesModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate loading for 2.5 seconds to show off the rocket animation
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2500);

        return () => clearTimeout(timer);
    }, []);


    const openLoginModal = () => {
        setAuthMode('login');
        setAuthModalOpen(true);
    };

    const openRegisterModal = () => {
        setAuthMode('register');
        setAuthModalOpen(true);
    };

    return (
        <>
        <Preloader isLoading={isLoading} />
        
        
        <AppLayout 
            auth={auth}
            onOpenLoginModal={openLoginModal}
            onOpenRegisterModal={openRegisterModal}
        >
            <Head title="Your Journey to the Galaxy Begins Here" />
            <SpaceXRockets className="fixed inset-0 z-20 pointer-events-none" />

            <div className="fixed inset-0 z-0 pointer-events-none">
                <Effects className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 via-black to-black" />
            </div>
            
            {/* Auth Modal */}
            <AuthModal
                show={authModalOpen}
                onClose={() => setAuthModalOpen(false)}
                mode={authMode}
                onSwitchMode={(newMode) => setAuthMode(newMode)}
                canResetPassword={true}
            />

            {/* All Launches Modal */}
            <AllLaunchesModal
                show={allLaunchesModalOpen}
                onClose={() => setAllLaunchesModalOpen(false)}
                auth={auth}
            />

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-transparent" />
                
                <div className="relative max-w-7xl mx-auto text-center z-10 animate-fade-in-up">
                    <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white mb-6">
                        YOUR JOURNEY TO THE
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 animate-pulse-slow">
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
                            delay="0.1s"
                        />
                        <StatCard 
                            label="Community Members"
                            value={stats.total_members || 0}
                            icon={<Users className="w-6 h-6" />}
                            delay="0.2s"
                        />
                        <StatCard 
                            label="Missions Tracked"
                            value={stats.total_tracked || 0}
                            icon={<TrendingUp className="w-6 h-6" />}
                            delay="0.3s"
                        />
                        <StatCard 
                            label="Upcoming Launches"
                            value={stats.upcoming_launches || 0}
                            icon={<Calendar className="w-6 h-6" />}
                            delay="0.4s"
                        />
                    </div>

                    {/* CTA Buttons */}
                    {!auth.user && (
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={openRegisterModal}
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold transition transform hover:scale-105"
                            >
                                Start Tracking Launches
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Next Launch Section */}
            {nextLaunch && nextLaunch.upcoming && (
                <section className="py-20 px-4 animate-fade-in">
                    <div className="max-w-5xl mx-auto">
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 sm:p-12 hover:border-blue-500/30 transition-all duration-300">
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

            {/* Upcoming Missions Timeline Section */}
            <section className="py-20 px-4 animate-fade-in">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                                UPCOMING LAUNCHES
                            </h2>
                            <p className="text-gray-400 text-sm sm:text-base">
                                Scroll to explore upcoming missions chronologically
                            </p>
                        </div>
                        <button
                            onClick={() => setAllLaunchesModalOpen(true)}
                            className="text-blue-400 hover:text-blue-300 flex items-center gap-2 text-sm sm:text-base transition hover:scale-105 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10"
                        >
                            View All
                            <TrendingUp className="w-5 h-5" />
                        </button>
                    </div>

                    <LaunchTimeline launches={upcomingLaunches || []} auth={auth} />
                </div>
            </section>
        </AppLayout>
        </>
    );
}

function StatCard({ label, value, icon, delay = '0s' }) {
    return (
        <div 
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:border-blue-500/50 hover:bg-white/10 transition-all duration-300 hover:scale-105 animate-fade-in-up"
            style={{ animationDelay: delay }}
        >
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