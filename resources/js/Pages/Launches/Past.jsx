import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import LaunchCard from '@/Components/LaunchCard';

export default function Past({ auth, launches, userFavorites }) {
    const successfulLaunches = launches.filter(l => l.success === true).length;
    const failedLaunches = launches.filter(l => l.success === false).length;

    return (
        <AppLayout auth={auth}>
            <Head title="Past Launches" />

            <div className="min-h-screen py-24 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-12">
                        <h1 className="text-4xl sm:text-6xl font-bold text-white mb-4">
                            Past Missions
                        </h1>
                        <div className="flex gap-6 text-lg">
                            <p className="text-gray-300">
                                Total: <span className="text-white font-semibold">{launches.length}</span>
                            </p>
                            <p className="text-gray-300">
                                Successful: <span className="text-green-400 font-semibold">{successfulLaunches}</span>
                            </p>
                            <p className="text-gray-300">
                                Failed: <span className="text-red-400 font-semibold">{failedLaunches}</span>
                            </p>
                        </div>
                    </div>

                    {launches.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {launches.map((launch) => (
                                <LaunchCard
                                    key={launch.id}
                                    launch={launch}
                                    isFavorited={userFavorites.includes(launch.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <p className="text-2xl text-gray-400">No past launches found.</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}