import { router, useForm } from '@inertiajs/react';
import CountdownTimer from '@/Components/CountdownTimer';
import TrackButton from '@/Components/TrackButton';
import { Calendar, MapPin, Rocket, CheckCircle, XCircle, ExternalLink, Send, AlertCircle, X } from 'lucide-react';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';

export default function LaunchDetailsPanel({ auth = null, launch = null, comments = [], isFavorited = false, commentCount = 0, isOpen = false, isClosing = false, onClose }) {
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editContent, setEditContent] = useState('');

    const { data: commentData, setData: setCommentData, post: postComment, processing: postingComment } = useForm({
        content: '',
    });

    const { patch: updateComment, delete: deleteComment, processing: processingComment } = useForm({});
    
    // Safety checks - must be after hooks
    // Keep component mounted during closing animation
    if ((!isOpen && !isClosing) || !launch) {
        return null;
    }
    
    if (!onClose || typeof onClose !== 'function') {
        console.error('onClose callback is required');
        return null;
    }

    useEffect(() => {
        if (isOpen && !isClosing) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen, isClosing]);

    const handleSubmitComment = (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!launch || !launch.id) {
            console.error('Launch ID is missing');
            return;
        }
        
        try {
            let routePath = '/comments';
            try {
                if (typeof route === 'function') {
                    routePath = route('comments.store');
                }
            } catch (routeError) {
                console.warn('Route function not available, using default path');
            }
            
            postComment(routePath, {
                data: {
                    launch_api_id: launch.id,
                    content: commentData.content,
                },
                preserveScroll: true,
                onSuccess: () => {
                    setCommentData('content', '');
                    // Refresh launch details to get updated comments
                    if (launch?.id) {
                        window.dispatchEvent(new CustomEvent('refreshLaunchDetails', { detail: { launchId: launch.id } }));
                    }
                },
            });
        } catch (error) {
            console.error('Error posting comment:', error);
        }
    };

    const handleEditComment = (comment) => {
        setEditingCommentId(comment.id);
        setEditContent(comment.content);
    };

    const handleUpdateComment = (commentId) => {
        if (!launch || !launch.id) {
            console.error('Launch ID is missing');
            return;
        }
        
        try {
            let routePath = `/comments/${commentId}`;
            try {
                if (typeof route === 'function') {
                    routePath = route('comments.update', commentId);
                }
            } catch (routeError) {
                console.warn('Route function not available, using default path');
            }
            
            updateComment(routePath, {
                data: { content: editContent },
                preserveScroll: true,
                onSuccess: () => {
                    setEditingCommentId(null);
                    setEditContent('');
                    // Refresh launch details
                    if (launch?.id) {
                        window.dispatchEvent(new CustomEvent('refreshLaunchDetails', { detail: { launchId: launch.id } }));
                    }
                },
            });
        } catch (error) {
            console.error('Error updating comment:', error);
        }
    };

    const handleDeleteComment = (commentId) => {
        if (!confirm('Delete this comment?')) return;
        
        if (!launch || !launch.id) {
            console.error('Launch ID is missing');
            return;
        }
        
        try {
            let routePath = `/comments/${commentId}`;
            try {
                if (typeof route === 'function') {
                    routePath = route('comments.destroy', commentId);
                }
            } catch (routeError) {
                console.warn('Route function not available, using default path');
            }
            
            deleteComment(routePath, {
                preserveScroll: true,
                onSuccess: () => {
                    // Refresh launch details
                    if (launch?.id) {
                        window.dispatchEvent(new CustomEvent('refreshLaunchDetails', { detail: { launchId: launch.id } }));
                    }
                },
            });
        } catch (error) {
            console.error('Error deleting comment:', error);
        }
    };

    const isUpcoming = launch?.upcoming || (launch?.date_utc ? new Date(launch.date_utc) > new Date() : false);
    let launchDate = 'TBD';
    try {
        if (launch?.date_utc) {
            const date = new Date(launch.date_utc);
            if (!isNaN(date.getTime())) {
                launchDate = format(date, 'MMMM dd, yyyy \'at\' HH:mm UTC');
            }
        }
    } catch (e) {
        console.error('Date formatting error:', e);
    }
    const imageUrl = launch?.links?.patch?.large || launch?.links?.flickr?.original?.[0] || 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=800';

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
                    isOpen && !isClosing ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* Side Panel */}
            <div
                className={`fixed top-0 right-0 h-full w-full md:w-[600px] lg:w-[700px] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 z-50 shadow-2xl border-l border-white/10 overflow-y-auto ${
                    isClosing ? 'animate-slide-out-right' : 'animate-slide-in-right'
                }`}
            >
                {/* Header */}
                <div className="sticky top-0 bg-slate-900/95 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between z-10 animate-fade-in">
                    <h2 className="text-xl font-bold text-white">Launch Details</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white transition-all duration-200 rounded-lg hover:bg-white/10 hover:scale-110 active:scale-95"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Image */}
                    <div className="relative h-64 md:h-80 rounded-xl overflow-hidden animate-fade-in-delay-1">
                        <img
                            src={imageUrl}
                            alt={launch?.name || 'Launch'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=800';
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
                        
                        {/* Status Badge */}
                        {isUpcoming ? (
                            <div className="absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold bg-blue-500/90 text-white">
                                UPCOMING
                            </div>
                        ) : launch?.success !== null && (
                            <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold ${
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

                    {/* Title */}
                    <div className="animate-fade-in-delay-2">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            {launch?.name || 'Launch Details'}
                        </h1>
                        
                        {launch?.details && (
                            <p className="text-gray-300 text-base leading-relaxed">
                                {launch.details}
                            </p>
                        )}
                    </div>

                    {/* Countdown for upcoming */}
                    {isUpcoming && launch?.date_utc && (
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 animate-fade-in-delay-2">
                            <p className="text-gray-400 text-sm mb-3">LAUNCH COUNTDOWN</p>
                            <CountdownTimer targetDate={launch.date_utc} />
                        </div>
                    )}

                    {/* Launch Info */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4 animate-fade-in-delay-3">
                        <InfoRow
                            icon={<Calendar className="w-5 h-5" />}
                            label="Launch Date"
                            value={launchDate}
                        />
                        {launch?.rocket && (
                            <InfoRow
                                icon={<Rocket className="w-5 h-5" />}
                                label="Rocket"
                                value={launch.rocket}
                            />
                        )}
                        {launch?.launchpad && (
                            <InfoRow
                                icon={<MapPin className="w-5 h-5" />}
                                label="Launchpad"
                                value={launch.launchpad}
                            />
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-delay-3">
                        {launch && <TrackButton launch={launch} isFavorited={isFavorited} auth={auth} />}
                        {launch?.links?.webcast && (
                            <a
                                href={launch.links.webcast}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 text-sm"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Watch Webcast
                            </a>
                        )}
                        {launch?.links?.article && (
                            <a
                                href={launch.links.article}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-all duration-200 hover:scale-105 active:scale-95 border border-white/20 text-sm"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Read Article
                            </a>
                        )}
                    </div>

                    {/* Comments Section */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 animate-fade-in-delay-4">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            Community Discussion
                            <span className="text-sm text-gray-400 font-normal">
                                ({commentCount || comments?.length || 0})
                            </span>
                        </h3>

                        {/* Comment Form */}
                        {auth?.user && launch?.id ? (
                            <form onSubmit={handleSubmitComment} className="mb-6">
                                <textarea
                                    value={commentData.content}
                                    onChange={(e) => setCommentData('content', e.target.value)}
                                    placeholder="Share your thoughts about this launch..."
                                    rows="3"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                                    required
                                    minLength={3}
                                    maxLength={1000}
                                />
                                <div className="flex justify-end mt-3">
                                    <button
                                        type="submit"
                                        disabled={postingComment || !commentData.content.trim()}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Send className="w-4 h-4" />
                                        {postingComment ? 'Posting...' : 'Post Comment'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-lg text-center">
                                <p className="text-gray-400 text-sm">
                                    <button
                                        onClick={onClose}
                                        className="text-blue-400 hover:text-blue-300"
                                    >
                                        Log in
                                    </button>
                                    {' to join the discussion'}
                                </p>
                            </div>
                        )}

                        {/* Comments List */}
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {comments && Array.isArray(comments) && comments.length > 0 ? (
                                comments.map((comment) => {
                                    if (!comment || !comment.id) return null;
                                    return (
                                        <div
                                            key={comment.id}
                                            className="bg-white/5 border border-white/10 rounded-lg p-4"
                                        >
                                            {editingCommentId === comment.id ? (
                                                <div>
                                                    <textarea
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                        rows="2"
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm mb-2"
                                                        required
                                                        minLength={3}
                                                        maxLength={1000}
                                                    />
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUpdateComment(comment.id)}
                                                            disabled={processingComment || !editContent.trim()}
                                                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setEditingCommentId(null);
                                                                setEditContent('');
                                                            }}
                                                            className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div>
                                                            <p className="font-semibold text-white text-sm">{comment.user?.name || 'Anonymous'}</p>
                                                            <p className="text-xs text-gray-400">
                                                                {comment.created_at ? format(new Date(comment.created_at), 'MMM dd, yyyy \'at\' HH:mm') : ''}
                                                            </p>
                                                        </div>
                                                        {auth?.user && comment.user_id === auth.user.id && (
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => handleEditComment(comment)}
                                                                    className="p-1 text-gray-400 hover:text-blue-400 transition-all duration-200 hover:scale-110 active:scale-95 text-xs"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteComment(comment.id)}
                                                                    disabled={processingComment}
                                                                    className="p-1 text-gray-400 hover:text-red-400 transition-all duration-200 hover:scale-110 active:scale-95 text-xs disabled:opacity-50"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <p className="text-gray-300 text-sm whitespace-pre-wrap">{comment.content}</p>
                                                </>
                                            )}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                    <p className="text-sm">No comments yet. Be the first to share your thoughts!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function InfoRow({ icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <div className="text-blue-400 mt-1">
                {icon}
            </div>
            <div>
                <p className="text-gray-400 text-xs mb-1">{label}</p>
                <p className="text-white font-semibold text-sm">{value}</p>
            </div>
        </div>
    );
}
