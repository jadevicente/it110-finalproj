import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import CountdownTimer from '@/Components/CountdownTimer';
import TrackButton from '@/Components/TrackButton';
import { Calendar, MapPin, Rocket, CheckCircle, XCircle, ExternalLink, Edit2, Trash2, Send, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function Show({ auth, launch, comments, isFavorited, commentCount }) {
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editContent, setEditContent] = useState('');

    const { data: commentData, setData: setCommentData, post: postComment, processing: postingComment } = useForm({
        content: '',
    });

    const { patch: updateComment, delete: deleteComment, processing: processingComment } = useForm({});

    const handleSubmitComment = (e) => {
        e.preventDefault();
        postComment(route('comments.store'), {
            data: {
                launch_api_id: launch.id,
                content: commentData.content,
            },
            preserveScroll: true,
            onSuccess: () => {
                setCommentData('content', '');
            },
        });
    };

    const handleEditComment = (comment) => {
        setEditingCommentId(comment.id);
        setEditContent(comment.content);
    };

    const handleUpdateComment = (commentId) => {
        updateComment(route('comments.update', commentId), {
            data: { content: editContent },
            preserveScroll: true,
            onSuccess: () => {
                setEditingCommentId(null);
                setEditContent('');
            },
        });
    };

    const handleDeleteComment = (commentId) => {
        if (!confirm('Delete this comment?')) return;
        deleteComment(route('comments.destroy', commentId), {
            preserveScroll: true,
        });
    };

    const isUpcoming = launch.upcoming || new Date(launch.date_utc) > new Date();
    const launchDate = launch.date_utc ? format(new Date(launch.date_utc), 'MMMM dd, yyyy \'at\' HH:mm UTC') : 'TBD';
    const imageUrl = launch.links?.patch?.large || launch.links?.flickr?.original?.[0] || 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=800';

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
                                    e.target.src = 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=800';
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
                            
                            {launch.details && (
                                <p className="text-lg text-gray-300 mb-6">
                                    {launch.details}
                                </p>
                            )}

                            {/* Countdown for upcoming */}
                            {isUpcoming && launch.date_utc && (
                                <div className="mb-8">
                                    <p className="text-gray-400 text-sm mb-3">LAUNCH COUNTDOWN</p>
                                    <CountdownTimer targetDate={launch.date_utc} />
                                </div>
                            )}

                            {/* Launch Info */}
                            <div className="space-y-4 mb-6">
                                <InfoRow 
                                    icon={<Calendar className="w-5 h-5" />}
                                    label="Launch Date"
                                    value={launchDate}
                                />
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

            {/* Comments Section */}
            <section className="py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8">
                        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 flex items-center gap-3">
                            Community Discussion
                            <span className="text-lg text-gray-400 font-normal">
                                ({commentCount || comments.length})
                            </span>
                        </h2>

                        {/* Comment Form */}
                        {auth.user ? (
                            <form onSubmit={handleSubmitComment} className="mb-8">
                                <textarea
                                    value={commentData.content}
                                    onChange={(e) => setCommentData('content', e.target.value)}
                                    placeholder="Share your thoughts about this launch..."
                                    rows="4"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                                    required
                                    minLength={3}
                                    maxLength={1000}
                                />
                                <div className="flex justify-end mt-4">
                                    <button
                                        type="submit"
                                        disabled={postingComment || !commentData.content.trim()}
                                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Send className="w-4 h-4" />
                                        {postingComment ? 'Posting...' : 'Post Comment'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="mb-8 p-4 bg-white/5 border border-white/10 rounded-lg text-center">
                                <p className="text-gray-400 mb-4">
                                    <Link href={route('login')} className="text-blue-400 hover:text-blue-300">
                                        Log in
                                    </Link>
                                    {' or '}
                                    <Link href={route('register')} className="text-blue-400 hover:text-blue-300">
                                        register
                                    </Link>
                                    {' to join the discussion'}
                                </p>
                            </div>
                        )}

                        {/* Comments List */}
                        <div className="space-y-4">
                            {comments && comments.length > 0 ? (
                                comments.map((comment, index) => (
                                    <div
                                        key={comment.id}
                                        className="bg-white/5 border border-white/10 rounded-lg p-4 animate-fade-in"
                                        style={{ animationDelay: `${index * 0.05}s` }}
                                    >
                                        {editingCommentId === comment.id ? (
                                            <div>
                                                <textarea
                                                    value={editContent}
                                                    onChange={(e) => setEditContent(e.target.value)}
                                                    rows="3"
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition mb-3"
                                                    required
                                                    minLength={3}
                                                    maxLength={1000}
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateComment(comment.id)}
                                                        disabled={processingComment || !editContent.trim()}
                                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setEditingCommentId(null);
                                                            setEditContent('');
                                                        }}
                                                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-semibold transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <p className="font-semibold text-white">{comment.user.name}</p>
                                                        <p className="text-xs text-gray-400">
                                                            {format(new Date(comment.created_at), 'MMM dd, yyyy \'at\' HH:mm')}
                                                        </p>
                                                    </div>
                                                    {auth.user && auth.user.id === comment.user_id && (
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleEditComment(comment)}
                                                                className="p-2 text-gray-400 hover:text-blue-400 transition"
                                                                title="Edit comment"
                                                            >
                                                                <Edit2 className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteComment(comment.id)}
                                                                disabled={processingComment}
                                                                className="p-2 text-gray-400 hover:text-red-400 transition disabled:opacity-50"
                                                                title="Delete comment"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-gray-300 whitespace-pre-wrap">{comment.content}</p>
                                            </>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12 text-gray-400">
                                    <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                    <p>No comments yet. Be the first to share your thoughts!</p>
                                </div>
                            )}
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
