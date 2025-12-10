import { Link } from '@inertiajs/react';
import { Rocket, User, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function AppLayout({ auth, children }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-slate-900/80 backdrop-blur-md border-b border-white/10 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <Rocket className="w-8 h-8 text-blue-500" />
                            <span className="text-xl font-bold text-white hidden sm:block">
                                SpaceX Tracker
                            </span>
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-6">
                            <Link 
                                href={route('launches.upcoming')} 
                                className="text-gray-300 hover:text-white transition"
                            >
                                Upcoming
                            </Link>
                            <Link 
                                href={route('launches.past')} 
                                className="text-gray-300 hover:text-white transition"
                            >
                                Past Launches
                            </Link>

                            {auth.user ? (
                                <>
                                    <Link 
                                        href={route('journey.index')} 
                                        className="text-gray-300 hover:text-white transition"
                                    >
                                        My Journey
                                    </Link>
                                    <Link 
                                        href={route('profile.edit')} 
                                        className="flex items-center gap-2 text-gray-300 hover:text-white transition"
                                    >
                                        <User className="w-5 h-5" />
                                        {auth.user.name}
                                    </Link>
                                    <Link 
                                        href={route('logout')} 
                                        method="post" 
                                        as="button"
                                        className="text-gray-300 hover:text-white transition"
                                    >
                                        <LogOut className="w-5 h-5" />
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link 
                                        href={route('login')} 
                                        className="text-gray-300 hover:text-white transition"
                                    >
                                        Log in
                                    </Link>
                                    <Link 
                                        href={route('register')} 
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </div>

                        {/* Mobile menu button */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden text-white"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>

                    {/* Mobile Navigation */}
                    {mobileMenuOpen && (
                        <div className="md:hidden py-4 space-y-3">
                            <Link 
                                href={route('launches.upcoming')} 
                                className="block text-gray-300 hover:text-white transition"
                            >
                                Upcoming
                            </Link>
                            <Link 
                                href={route('launches.past')} 
                                className="block text-gray-300 hover:text-white transition"
                            >
                                Past Launches
                            </Link>

                            {auth.user ? (
                                <>
                                    <Link 
                                        href={route('journey.index')} 
                                        className="block text-gray-300 hover:text-white transition"
                                    >
                                        My Journey
                                    </Link>
                                    <Link 
                                        href={route('profile.edit')} 
                                        className="block text-gray-300 hover:text-white transition"
                                    >
                                        Profile
                                    </Link>
                                    <Link 
                                        href={route('logout')} 
                                        method="post" 
                                        as="button"
                                        className="block text-gray-300 hover:text-white transition"
                                    >
                                        Log Out
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link 
                                        href={route('login')} 
                                        className="block text-gray-300 hover:text-white transition"
                                    >
                                        Log in
                                    </Link>
                                    <Link 
                                        href={route('register')} 
                                        className="block text-gray-300 hover:text-white transition"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content */}
            <main className="pt-16">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-slate-900/50 backdrop-blur-sm border-t border-white/10 py-8 mt-20">
                <div className="max-w-7xl mx-auto px-4 text-center text-gray-400">
                    <p>© 2024 SpaceX Launch Tracker. Data provided by SpaceX API.</p>
                </div>
            </footer>
        </div>
    );
}