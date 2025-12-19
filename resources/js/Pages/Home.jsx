import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import LaunchTimeline from '@/Components/LaunchTimeline';
import AuthModal from '@/Components/AuthModal';
import AllLaunchesModal from '@/Components/AllLaunchesModal';
import Effects from '@/Components/effects';
import SpaceXRockets from '@/Components/SpaceXRockets';
import Preloader from '@/Components/Preload';
import { TrendingUp } from 'lucide-react';
import { useState, useEffect, useRef } from 'react'; // original import { useState, useEffect } from 'react'; changed by jyd


export default function Home({ auth, nextLaunch, upcomingLaunches, stats }) {
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login', 'register', or 'forgot-password'
    const [allLaunchesModalOpen, setAllLaunchesModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true); //added this to create a cinematic intro hehe
    const hasShownPreloader = useRef(false);

    /* old 
    useEffect(() => {
        // Simulate loading for 2.5 seconds to show off the rocket animation
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2500);

        return () => clearTimeout(timer);
    }, []); */

    //new useEffect to only show preloader on first visit
    useEffect(() => {
        // Only show the cinematic preloader on the very first visit
        if (hasShownPreloader.current) {
            setIsLoading(false);
            return;
        }

        hasShownPreloader.current = true;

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
            <Head title="SpaceX Tracker" />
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
                
                <div className="relative max-w-7xl mx-auto text-center z-30 animate-fade-in-up">
                    <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold text-white mb-6">
                        YOUR JOURNEY TO THE
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 animate-pulse-slow">
                            GALAXY BEGINS HERE
                        </span>
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
                        Track every mission. Join the community. Never miss a moment of humanity's greatest adventure.
                    </p>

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

            {/* Explore History Section */}
            <section className="relative z-30 py-20 px-4 animate-fade-in">
                <div className="relative max-w-6xl mx-auto bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl px-6 sm:px-10 py-12 shadow-2xl shadow-blue-500/20">
                    <div className="grid gap-10 md:grid-cols-2 items-center">
                        {/* Text content (left) */}
                        <div className="text-center md:text-left">
                            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                                Explore SpaceX&rsquo;s launch history
                            </h2>
                            <p className="text-gray-400 text-sm sm:text-base max-w-xl md:max-w-none mx-auto md:mx-0 mb-8">
                                Dive into past missions, understand the journey so far, and see how each launch has brought us closer to the stars.
                            </p>
                            <button
                                onClick={() => {
                                    const element = document.getElementById('upcoming-launches-section');
                                    if (element) {
                                        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    }
                                }}
                                className="px-8 py-3 bg-white/10 hover:bg-white/20 text-blue-400 rounded-full font-semibold border border-white/20 transition hover:scale-105"
                            >
                                Scroll through launches
                            </button>
                        </div>

                        {/* Rocket launch image */}
                        <div className="relative h-64 sm:h-80 md:h-full rounded-2xl overflow-hidden border border-white/10">
                            <img
                                src="/images/spacex.jpg"
                                alt="Rocket launch into space"
                                className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Total Launches Section */}
            <section className="relative z-30 min-h-screen flex items-center justify-center px-4 animate-fade-in">
                <div className="max-w-6xl mx-auto text-center">
                    <p className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-gray-300 mb-8">
                        Since its first mission, SpaceX has completed
                    </p>
                    <div className="mb-8">
                        <span className="text-blue-400 font-bold text-6xl sm:text-7xl md:text-8xl lg:text-9xl block">
                            {(stats.total_launches || 0).toLocaleString()}
                        </span>
                    </div>
                    <p className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-gray-300">
                        launches
                    </p>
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

                            {(nextLaunch.description || nextLaunch.details) && (
                                <p className="text-gray-300 text-center mb-6">
                                    {nextLaunch.description || nextLaunch.details}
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
            <section id="upcoming-launches-section" className="relative z-30 py-20 px-4 animate-fade-in">
                <div className="max-w-6xl mx-auto">
                    <div className="relative z-30 flex items-center justify-between mb-12">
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
