import { Fragment, useEffect, useState, useRef } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Rocket, ArrowLeft } from 'lucide-react';
import { useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';

export default function AuthModal({ show, onClose, mode = 'login', onSwitchMode, canResetPassword = true }) {
    const isLogin = mode === 'login';
    const isForgotPassword = mode === 'forgot-password';
    const { props } = usePage();
    const status = props.status;
    
    const getLoginErrorMessage = () => {        //added this to show a generic error message on login failure (added by jyd need further enhancement)
    if (!isLogin) return null;

        // Laravel puts auth failure under `email` for security
        if (errors.email) {
            return "Incorrect email or password. If you don’t have an account yet, please register first.";
        }

        return null;
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        remember: false,
    });

    const [emailError, setEmailError] = useState('');
    const [isCheckingEmail, setIsCheckingEmail] = useState(false);
    const emailCheckTimeout = useRef(null);

    useEffect(() => {
        if (!show) {
            reset();
            setEmailError('');
            if (emailCheckTimeout.current) {
                clearTimeout(emailCheckTimeout.current);
            }
        }
    }, [show, reset]);

    // Check email availability when email changes (only for registration)
    useEffect(() => {
        if (isLogin || isForgotPassword || !show) {
            return;
        }

        if (emailCheckTimeout.current) {
            clearTimeout(emailCheckTimeout.current);
        }

        // Clear previous error when email changes
        setEmailError('');

        // Validate email format first
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            return;
        }

        // Debounce email check
        emailCheckTimeout.current = setTimeout(async () => {
            setIsCheckingEmail(true);
            try {
                const response = await axios.post('/api/auth/check-email', {
                    email: data.email,
                });
                
                if (!response.data.available) {
                    setEmailError('This email is already registered.');
                } else {
                    setEmailError('');
                }
            } catch (error) {
                // If there's an error, don't block submission - let server handle it
                setEmailError('');
            } finally {
                setIsCheckingEmail(false);
            }
        }, 500);

        return () => {
            if (emailCheckTimeout.current) {
                clearTimeout(emailCheckTimeout.current);
            }
        };
    }, [data.email, isLogin, isForgotPassword, show]);

    const submit = (e) => {
        e.preventDefault();
        
        // Validate password match for registration
        if (!isLogin && !isForgotPassword) {
            if (data.password !== data.password_confirmation) {
                return;
            }
            
            // Prevent submission if email is already taken
            if (emailError) {
                return;
            }
            
            // Prevent submission if there's an email error from server
            if (errors.email) {
                return;
            }
        }
        
        if (isForgotPassword) {
            post(route('password.email'), {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    // Status will be shown in the form
                },
                onError: (errors) => {
                    // Errors will be displayed in the form
                },
            });
        } else {
            post(isLogin ? route('login') : route('register'), {
                preserveScroll: true,
                preserveState: false, // Allow auth state to update
                onSuccess: (page) => {
                    onClose();
                    // The page will automatically update with new auth data
                    // If we're redirected, Inertia will handle it
                },
                onError: (errors) => {
                    // Errors will be displayed in the form
                },
            });
        }
    };

    const handleSwitchMode = () => {
        reset();
        if (onSwitchMode) {
            onSwitchMode(isLogin ? 'register' : 'login');
        }
    };

    const handleForgotPassword = (e) => {
        e.preventDefault();
        reset();
        if (onSwitchMode) {
            onSwitchMode('forgot-password');
        }
    };

    const handleBackToLogin = () => {
        reset();
        if (onSwitchMode) {
            onSwitchMode('login');
        }
    };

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
                        <Dialog.Panel className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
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
                                    {isForgotPassword 
                                        ? 'Reset Password' 
                                        : isLogin 
                                            ? 'Welcome Back' 
                                            : 'Start Your Journey'}
                                </Dialog.Title>
                                <p className="text-gray-400 text-sm">
                                    {isForgotPassword
                                        ? 'Enter your email and we\'ll send you a reset link'
                                        : isLogin 
                                            ? 'Sign in to continue tracking missions' 
                                            : 'Join the community and track your favorite launches'}
                                </p>
                            </div>

                            {/* Form */}
                            <form onSubmit={submit} className="px-8 py-6">

                                {/* Global login error message (added by jyd enhance pls hehhe)*/}
                            {getLoginErrorMessage() && (
                                <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                                    {getLoginErrorMessage()}
                                </div>
                            )}

                                {isForgotPassword && (
                                    <>
                                        <div className="mb-4 text-sm text-gray-400">
                                            Forgot your password? No problem. Just let us know your email address and we will email you a password reset link that will allow you to choose a new one.
                                        </div>

                                        {status && (
                                            <div className="mb-4 font-medium text-sm text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3">
                                                {status}
                                            </div>
                                        )}

                                        <div className="mb-4">
                                            <label htmlFor="forgot-email" className="block font-medium text-sm text-gray-300 mb-1">
                                                Email
                                            </label>
                                            <input
                                                id="forgot-email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                className="mt-1 block w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                autoComplete="email"
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                                autoFocus
                                            />
                                            <InputError message={errors.email} className="mt-2" />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {processing ? (
                                                <>
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    Sending...
                                                </>
                                            ) : (
                                                'Email Password Reset Link'
                                            )}
                                        </button>

                                        <div className="mt-6 text-center">
                                            <button
                                                type="button"
                                                onClick={handleBackToLogin}
                                                className="text-sm text-blue-400 hover:text-blue-300 transition flex items-center justify-center gap-2 mx-auto"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Back to login
                                            </button>
                                        </div>
                                    </>
                                )}

                                {!isForgotPassword && (
                                    <>
                                        {!isLogin && (
                                            <div className="mb-4">
                                                <label htmlFor="name" className="block font-medium text-sm text-gray-300 mb-1">
                                                    Name
                                                </label>
                                                <input
                                                    id="name"
                                                    name="name"
                                                    type="text"
                                                    value={data.name}
                                                    className="mt-1 block w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    autoComplete="name"
                                                    onChange={(e) => setData('name', e.target.value)}
                                                    required
                                                />
                                                <InputError message={errors.name} className="mt-2" />
                                            </div>
                                        )}

                                        <div className={!isLogin ? 'mb-4' : 'mb-4'}>
                                            <label htmlFor="email" className="block font-medium text-sm text-gray-300 mb-1">
                                                Email
                                            </label>
                                            <input
                                                id="email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                className="mt-1 block w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                autoComplete={isLogin ? 'username' : 'email'}
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                                autoFocus={isLogin}
                                            />
                                            <InputError message={errors.email || emailError} className="mt-2" />
                                            {!isLogin && !isForgotPassword && isCheckingEmail && (
                                                <p className="mt-2 text-sm text-gray-400">Checking email availability...</p>
                                            )}
                                        </div>

                                        <div className="mb-4">
                                            <label htmlFor="password" className="block font-medium text-sm text-gray-300 mb-1">
                                                Password
                                            </label>
                                            <input
                                                id="password"
                                                type="password"
                                                name="password"
                                                value={data.password}
                                                className="mt-1 block w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                autoComplete={isLogin ? 'current-password' : 'new-password'}
                                                onChange={(e) => setData('password', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.password} className="mt-2" />
                                        </div>

                                        {!isLogin && (
                                            <div className="mb-4">
                                                <label htmlFor="password_confirmation" className="block font-medium text-sm text-gray-300 mb-1">
                                                    Confirm Password
                                                </label>
                                                <input
                                                    id="password_confirmation"
                                                    type="password"
                                                    name="password_confirmation"
                                                    value={data.password_confirmation}
                                                    className="mt-1 block w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    autoComplete="new-password"
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    required
                                                />
                                                <InputError message={errors.password_confirmation} className="mt-2" />
                                                {data.password && data.password_confirmation && data.password !== data.password_confirmation && (
                                                    <InputError message="Passwords do not match." className="mt-2" />
                                                )}
                                            </div>
                                        )}

                                        {isLogin && (
                                            <div className="flex items-center justify-between mb-6">
                                                <label className="flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        name="remember"
                                                        checked={data.remember}
                                                        onChange={(e) => setData('remember', e.target.checked)}
                                                        className="rounded border-white/20 bg-white/5 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 focus:ring-offset-transparent"
                                                    />
                                                    <span className="ms-2 text-sm text-gray-400">Remember me</span>
                                                </label>
                                                {canResetPassword && (
                                                    <button
                                                        type="button"
                                                        onClick={handleForgotPassword}
                                                        className="text-sm text-blue-400 hover:text-blue-300 transition"
                                                    >
                                                        Forgot password?
                                                    </button>
                                                )}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={processing || (!isLogin && data.password && data.password_confirmation && data.password !== data.password_confirmation) || (!isLogin && (!!emailError || isCheckingEmail))}
                                            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {processing ? (
                                                <>
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    {isLogin ? 'Signing in...' : 'Creating account...'}
                                                </>
                                            ) : (
                                                isLogin ? 'Sign In' : 'Create Account'
                                            )}
                                        </button>

                                        {/* Switch Mode */}
                                        <div className="mt-6 text-center">
                                            <p className="text-sm text-gray-400">
                                                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                                                <button
                                                    type="button"
                                                    onClick={handleSwitchMode}
                                                    className="text-blue-400 hover:text-blue-300 font-semibold transition"
                                                >
                                                    {isLogin ? 'Sign up' : 'Sign in'}
                                                </button>
                                            </p>
                                        </div>
                                    </>
                                )}
                            </form>
                        </Dialog.Panel>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition>
    );
}
