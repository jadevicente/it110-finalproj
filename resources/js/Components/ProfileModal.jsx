import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, User, Settings, Lock, Trash2 } from 'lucide-react';
import { useForm, usePage } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import { Transition as HeadlessTransition } from '@headlessui/react';

export default function ProfileModal({ show, onClose, auth }) {
    const user = auth?.user;
    const mustVerifyEmail = usePage().props.mustVerifyEmail || false;
    const status = usePage().props.status || null;

    // Profile Information Form
    const { 
        data: profileData, 
        setData: setProfileData, 
        patch: patchProfile, 
        errors: profileErrors, 
        processing: processingProfile, 
        recentlySuccessful: profileSuccess 
    } = useForm({
        name: user?.name || '',
        email: user?.email || '',
    });

    // Password Form
    const { 
        data: passwordData, 
        setData: setPasswordData, 
        put: putPassword, 
        errors: passwordErrors, 
        processing: processingPassword, 
        recentlySuccessful: passwordSuccess,
        reset: resetPassword
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    // Delete Account Form
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const { 
        data: deleteData, 
        setData: setDeleteData, 
        delete: deleteUser, 
        errors: deleteErrors, 
        processing: processingDelete,
        reset: resetDelete
    } = useForm({
        password: '',
    });

    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name,
                email: user.email,
            });
        }
    }, [user]);

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        patchProfile(route('profile.update'), {
            preserveScroll: true,
            preserveState: false,
            onSuccess: () => {
                // Profile updated, page will refresh with new data
            },
        });
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        putPassword(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                resetPassword();
            },
            onError: (errors) => {
                // Errors will be displayed
            },
        });
    };

    const handleDeleteAccount = () => {
        setConfirmingDeletion(true);
    };

    const confirmDelete = (e) => {
        e.preventDefault();
        deleteUser(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmingDeletion(false);
                onClose();
            },
            onFinish: () => {
                resetDelete();
            },
        });
    };

    const closeDeleteModal = () => {
        setConfirmingDeletion(false);
        resetDelete();
    };

    if (!user) return null;

    return (
        <>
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
                            <Dialog.Panel className="relative w-full max-w-2xl max-h-[90vh] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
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
                                            <User className="w-8 h-8 text-blue-400" />
                                        </div>
                                    </div>
                                    <Dialog.Title className="text-3xl font-bold text-white mb-2">
                                        Profile Settings
                                    </Dialog.Title>
                                    <p className="text-gray-400 text-sm">
                                        Manage your account information and preferences
                                    </p>
                                </div>

                                {/* Content - Scrollable */}
                                <div className="px-8 py-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-6">
                                    {/* Profile Information */}
                                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Settings className="w-5 h-5 text-blue-400" />
                                            <h3 className="text-lg font-semibold text-white">Profile Information</h3>
                                        </div>
                                        <p className="text-gray-400 text-sm mb-4">
                                            Update your account's profile information and email address.
                                        </p>
                                        
                                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                                            <div>
                                                <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                                                    Name
                                                </label>
                                                <input
                                                    id="name"
                                                    type="text"
                                                    value={profileData.name}
                                                    onChange={(e) => setProfileData('name', e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    required
                                                    autoComplete="name"
                                                />
                                                <InputError message={profileErrors.name} className="mt-2" />
                                            </div>

                                            <div>
                                                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                                                    Email
                                                </label>
                                                <input
                                                    id="email"
                                                    type="email"
                                                    value={profileData.email}
                                                    onChange={(e) => setProfileData('email', e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    required
                                                    autoComplete="username"
                                                />
                                                <InputError message={profileErrors.email} className="mt-2" />
                                            </div>

                                            {mustVerifyEmail && user.email_verified_at === null && (
                                                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                                    <p className="text-sm text-yellow-400">
                                                        Your email address is unverified.
                                                    </p>
                                                </div>
                                            )}

                                            <div className="flex items-center gap-4">
                                                <button
                                                    type="submit"
                                                    disabled={processingProfile}
                                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {processingProfile ? 'Saving...' : 'Save Changes'}
                                                </button>
                                                <HeadlessTransition
                                                    show={profileSuccess}
                                                    enter="transition ease-in-out"
                                                    enterFrom="opacity-0"
                                                    leave="transition ease-in-out"
                                                    leaveTo="opacity-0"
                                                >
                                                    <p className="text-sm text-green-400">Saved.</p>
                                                </HeadlessTransition>
                                            </div>
                                        </form>
                                    </div>

                                    {/* Update Password */}
                                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Lock className="w-5 h-5 text-blue-400" />
                                            <h3 className="text-lg font-semibold text-white">Update Password</h3>
                                        </div>
                                        <p className="text-gray-400 text-sm mb-4">
                                            Ensure your account is using a long, random password to stay secure.
                                        </p>
                                        
                                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                            <div>
                                                <label htmlFor="current_password" className="block text-sm font-medium text-gray-300 mb-1">
                                                    Current Password
                                                </label>
                                                <input
                                                    id="current_password"
                                                    type="password"
                                                    value={passwordData.current_password}
                                                    onChange={(e) => setPasswordData('current_password', e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    autoComplete="current-password"
                                                />
                                                <InputError message={passwordErrors.current_password} className="mt-2" />
                                            </div>

                                            <div>
                                                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                                                    New Password
                                                </label>
                                                <input
                                                    id="password"
                                                    type="password"
                                                    value={passwordData.password}
                                                    onChange={(e) => setPasswordData('password', e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    autoComplete="new-password"
                                                />
                                                <InputError message={passwordErrors.password} className="mt-2" />
                                            </div>

                                            <div>
                                                <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-300 mb-1">
                                                    Confirm Password
                                                </label>
                                                <input
                                                    id="password_confirmation"
                                                    type="password"
                                                    value={passwordData.password_confirmation}
                                                    onChange={(e) => setPasswordData('password_confirmation', e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                                    autoComplete="new-password"
                                                />
                                                <InputError message={passwordErrors.password_confirmation} className="mt-2" />
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <button
                                                    type="submit"
                                                    disabled={processingPassword}
                                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {processingPassword ? 'Updating...' : 'Update Password'}
                                                </button>
                                                <HeadlessTransition
                                                    show={passwordSuccess}
                                                    enter="transition ease-in-out"
                                                    enterFrom="opacity-0"
                                                    leave="transition ease-in-out"
                                                    leaveTo="opacity-0"
                                                >
                                                    <p className="text-sm text-green-400">Password updated.</p>
                                                </HeadlessTransition>
                                            </div>
                                        </form>
                                    </div>

                                    {/* Delete Account */}
                                    <div className="bg-white/5 backdrop-blur-sm border border-red-500/20 rounded-xl p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Trash2 className="w-5 h-5 text-red-400" />
                                            <h3 className="text-lg font-semibold text-white">Delete Account</h3>
                                        </div>
                                        <p className="text-gray-400 text-sm mb-4">
                                            Once your account is deleted, all of its resources and data will be permanently deleted.
                                        </p>
                                        
                                        <button
                                            onClick={handleDeleteAccount}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition transform hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            Delete Account
                                        </button>
                                    </div>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition>

            {/* Delete Confirmation Modal */}
            <Transition show={confirmingDeletion} as={Fragment}>
                <Dialog as="div" className="fixed inset-0 z-[60]" onClose={closeDeleteModal}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
                    </Transition.Child>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-red-500/20 p-6">
                                <Dialog.Title className="text-xl font-bold text-white mb-2">
                                    Delete Account
                                </Dialog.Title>
                                <p className="text-gray-400 text-sm mb-4">
                                    Are you sure you want to delete your account? This action cannot be undone. Please enter your password to confirm.
                                </p>

                                <form onSubmit={confirmDelete} className="space-y-4">
                                    <div>
                                        <label htmlFor="delete_password" className="block text-sm font-medium text-gray-300 mb-1">
                                            Password
                                        </label>
                                        <input
                                            id="delete_password"
                                            type="password"
                                            value={deleteData.password}
                                            onChange={(e) => setDeleteData('password', e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition"
                                            placeholder="Enter your password"
                                            autoFocus
                                        />
                                        <InputError message={deleteErrors.password} className="mt-2" />
                                    </div>

                                    <div className="flex gap-3 justify-end">
                                        <button
                                            type="button"
                                            onClick={closeDeleteModal}
                                            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processingDelete}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition disabled:opacity-50"
                                        >
                                            {processingDelete ? 'Deleting...' : 'Delete Account'}
                                        </button>
                                    </div>
                                </form>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition>
        </>
    );
}
