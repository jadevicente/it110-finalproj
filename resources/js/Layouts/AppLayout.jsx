import { Link } from '@inertiajs/react';
import { Rocket, User, LogOut, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import ProfileModal from '@/Components/ProfileModal';
import JourneyModal from '@/Components/JourneyModal';

export default function AppLayout({ auth, children, onOpenLoginModal, onOpenRegisterModal, onOpenJourneyModal }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [journeyModalOpen, setJourneyModalOpen] = useState(false);
    
    // Expose method to open journey modal from parent (optional)
    useEffect(() => {
        if (onOpenJourneyModal) {
            onOpenJourneyModal(() => setJourneyModalOpen(true));
        }
    }, [onOpenJourneyModal]);
    
    const handleLoginClick = (e) => {
        if (onOpenLoginModal) {
            e.preventDefault();
            onOpenLoginModal();
        }
    };
    
    const handleRegisterClick = (e) => {
        if (onOpenRegisterModal) {
            e.preventDefault();
            onOpenRegisterModal();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-slate-900/80 backdrop-blur-md border-b border-white/10 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2 hover:scale-105 transition-transform duration-200">
                            <Rocket className="w-8 h-8 text-blue-500 hover:rotate-12 transition-transform duration-300" />
                            <span className="text-xl font-bold text-white hidden sm:block">
                                SpaceX Tracker
                            </span>
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-6">
                            {auth?.user ? (
                                <>
                                    <button
                                        onClick={() => setJourneyModalOpen(true)}
                                        className="text-gray-300 hover:text-white transition hover:scale-105"
                                    >
                                        My Journey
                                    </button>
                                    <button
                                        onClick={() => setProfileModalOpen(true)}
                                        className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 hover:text-white transition hover:scale-105"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                                            <User className="w-4 h-4 text-blue-400" />
                                        </div>
                                        <span className="font-medium">{auth.user.name}</span>
                                    </button>
                                    <Link 
                                        href={route('logout')} 
                                        method="post" 
                                        as="button"
                                        className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition hover:scale-105"
                                        title="Log out"
                                    >
                                        <LogOut className="w-5 h-5" />
                                    </Link>
                                </>
                            ) : (
                                <>
                                    {onOpenLoginModal ? (
                                        <button
                                            onClick={handleLoginClick}
                                            className="text-gray-300 hover:text-white transition hover:scale-105"
                                        >
                                            Log in
                                        </button>
                                    ) : (
                                        <Link 
                                            href={route('login')} 
                                            className="text-gray-300 hover:text-white transition hover:scale-105"
                                        >
                                            Log in
                                        </Link>
                                    )}
                                    {onOpenRegisterModal ? (
                                        <button
                                            onClick={handleRegisterClick}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition hover:scale-105"
                                        >
                                            Register
                                        </button>
                                    ) : (
                                        <Link 
                                            href={route('register')} 
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition hover:scale-105"
                                        >
                                            Register
                                        </Link>
                                    )}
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
                            {auth?.user ? (
                                <>
                                    <button
                                        onClick={() => {
                                            setJourneyModalOpen(true);
                                            setMobileMenuOpen(false);
                                        }}
                                        className="block text-gray-300 hover:text-white transition w-full text-left"
                                    >
                                        My Journey
                                    </button>
                                    <button
                                        onClick={() => {
                                            setProfileModalOpen(true);
                                            setMobileMenuOpen(false);
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 hover:text-white transition w-full text-left"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                                            <User className="w-4 h-4 text-blue-400" />
                                        </div>
                                        <span className="font-medium">{auth.user.name}</span>
                                    </button>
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
                                    {onOpenLoginModal ? (
                                        <button
                                            onClick={handleLoginClick}
                                            className="block text-gray-300 hover:text-white transition w-full text-left"
                                        >
                                            Log in
                                        </button>
                                    ) : (
                                        <Link 
                                            href={route('login')} 
                                            className="block text-gray-300 hover:text-white transition"
                                        >
                                            Log in
                                        </Link>
                                    )}
                                    {onOpenRegisterModal ? (
                                        <button
                                            onClick={handleRegisterClick}
                                            className="block text-gray-300 hover:text-white transition w-full text-left"
                                        >
                                            Register
                                        </button>
                                    ) : (
                                        <Link 
                                            href={route('register')} 
                                            className="block text-gray-300 hover:text-white transition"
                                        >
                                            Register
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content */}
            <main className="pt-16 animate-fade-in">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-slate-900/50 backdrop-blur-sm border-t border-white/10 py-8 mt-20">
                <div className="max-w-7xl mx-auto px-4 text-center text-gray-400">
                    <p>© 2025 SpaceX Launch Tracker. Data provided by SpaceX API.</p>
                </div>
            </footer>

            {/* Profile Modal */}
            {auth?.user && (
                <ProfileModal
                    show={profileModalOpen}
                    onClose={() => setProfileModalOpen(false)}
                    auth={auth}
                />
            )}

            {/* Journey Modal */}
            {auth?.user && (
                <JourneyModal
                    show={journeyModalOpen}
                    onClose={() => setJourneyModalOpen(false)}
                    auth={auth}
                />
            )}
        </div>
    );
}