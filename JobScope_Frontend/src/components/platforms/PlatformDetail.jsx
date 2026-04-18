import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Globe,
    Star,
    MessageSquare,
    ThumbsUp,
    ThumbsDown,
    Trash2,
    Pencil,
    Plus,
    X,
    ExternalLink,
    Loader2,
    Check,
    ChevronLeft
} from 'lucide-react';
import {
    getPlatformDetail,
    createReview,
    deleteReview,
    updateReview,
    postPlatformReaction,
    getPlatforms,
    logActivity
} from '../../services/api';
import { toast } from 'sonner';

const PlatformDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [platform, setPlatform] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [isSavingReview, setIsSavingReview] = useState(false);
    const [editingReviewId, setEditingReviewId] = useState(null);

    // Form State for new review
    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        comment: ''
    });

    const storedUser = JSON.parse(localStorage.getItem('user'));
    const user = storedUser?.user || storedUser;

    useEffect(() => {
        fetchDetail();
        const interval = setInterval(() => {
            fetchDetail(false);
        }, 5000);
        return () => clearInterval(interval);
    }, [id]);

    const fetchDetail = async (showLoading = true) => {
        if (showLoading) setIsLoading(true);
        try {
            const res = await getPlatformDetail(id);
            setPlatform(res.data.platform);
            setReviews(res.data.reviews || []);

            if (showLoading && res.data.platform) {
                logActivity({
                    activity_type: 'platform',
                    object_id: res.data.platform.id
                }).catch(e => console.error('Failed to log visit:', e));
            }
        } catch (err) {
            if (showLoading) {
                toast.error('Failed to load platform details');
                navigate('/home'); // Fallback if platform not found
            }
        } finally {
            if (showLoading) setIsLoading(false);
        }
    };

    const handleCreateReview = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.error('Please login to leave a review');
            return;
        }
        setIsSavingReview(true);
        try {
            if (editingReviewId) {
                await updateReview(editingReviewId, reviewForm);
                toast.success('Review updated successfully!');
            } else {
                await createReview({
                    platform: platform.id,
                    ...reviewForm
                });
                toast.success('Review added successfully!');
            }
            setShowReviewModal(false);
            setEditingReviewId(null);
            setReviewForm({ rating: 5, comment: '' });

            // Refresh detail
            const res = await getPlatformDetail(id);
            setPlatform(res.data.platform);
            setReviews(res.data.reviews || []);
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.detail || 'Failed to save review';
            toast.error(msg);
        } finally {
            setIsSavingReview(false);
        }
    };

    const handleEditClick = (review) => {
        setEditingReviewId(review.id);
        setReviewForm({ rating: review.rating, comment: review.comment });
        setShowReviewModal(true);
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm('Are you sure you want to delete this review?')) return;
        try {
            await deleteReview(reviewId);
            toast.success('Review deleted');

            // Refresh data
            const res = await getPlatformDetail(id);
            setPlatform(res.data.platform);
            setReviews(res.data.reviews || []);
        } catch (err) {
            toast.error('Failed to delete review');
        }
    };

    const handleReaction = async (reactionType) => {
        if (!user) {
            toast.error('Please login to react');
            return;
        }

        const isRemoving = platform.user_reaction === reactionType;

        // Optimistically update
        setPlatform(prev => ({
            ...prev,
            user_reaction: isRemoving ? null : reactionType,
            good_count: reactionType === 'good'
                ? (isRemoving ? (prev.good_count - 1) : (prev.good_count + 1))
                : (prev.user_reaction === 'good' ? (prev.good_count - 1) : prev.good_count),
            bad_count: reactionType === 'bad'
                ? (isRemoving ? (prev.bad_count - 1) : (prev.bad_count + 1))
                : (prev.user_reaction === 'bad' ? (prev.bad_count - 1) : prev.bad_count)
        }));

        try {
            const res = await postPlatformReaction({
                platform: id,
                reaction: reactionType
            });
            toast.success(res.data.message);

            // Sync with server but preserve the reaction we just set if it's not in the response
            const detailRes = await getPlatformDetail(id);
            setPlatform(prev => ({
                ...detailRes.data.platform,
                user_reaction: isRemoving ? null : reactionType // Force our local state to stay
            }));
        } catch (err) {
            toast.error('Failed to update reaction');
            const detailRes = await getPlatformDetail(id);
            setPlatform(detailRes.data.platform);
        }
    };

    const renderStars = (rating, interactive = false, onSelect = null) => (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={interactive ? 24 : 14}
                    className={`${star <= rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'} ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
                    onClick={() => interactive && onSelect && onSelect(star)}
                />
            ))}
        </div>
    );

    const getFullImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) {
            const path = url.split('8000')[1];
            return path || url;
        }
        return url;
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-background">
                <Loader2 className="animate-spin text-primary" size={40} />
                <p className="text-sm font-bold text-muted-foreground italic">Crunching community data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background p-6 md:p-10 animate-fade-in pb-32">
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/home', { state: { activeTab: 'Platforms' } })}
                    className="flex items-center gap-2 text-sm font-black text-muted-foreground hover:text-primary transition-colors group mb-6"
                >
                    <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Platforms
                </button>

                <div className="bg-card border-2 border-border rounded-[2rem] overflow-hidden shadow-2xl">
                    <div className="grid lg:grid-cols-5 min-h-[700px]">
                        {/* Info Column */}
                        <div className="lg:col-span-2 p-8 bg-muted/5 border-r border-border space-y-6 flex flex-col">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-white border border-border shadow-lg flex items-center justify-center overflow-hidden flex-shrink-0 group">
                                    {platform.logo ? (
                                        <img src={getFullImageUrl(platform.logo)} alt={platform.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform" />
                                    ) : (
                                        <Globe className="text-muted-foreground/40" size={24} />
                                    )}
                                </div>
                                <div className="space-y-0.5">
                                    <h2 className="text-2xl font-black tracking-tighter font-outfit">{platform.name}</h2>
                                    <a
                                        href={platform.website_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline italic"
                                    >
                                        Visit Official Website
                                        <ExternalLink size={12} />
                                    </a>
                                </div>
                            </div>

                            {/* Summary Stats Row */}
                            <div className="flex items-center gap-4 py-3 border-y border-border/50">
                                <div className="flex items-center gap-2">
                                    <Star size={16} className="text-amber-500 fill-amber-500" />
                                    <span className="text-base font-black">{platform.average_rating || '0.0'}</span>
                                </div>
                                <div className="w-px h-4 bg-border/50" />
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <MessageSquare size={16} />
                                    <span className="text-xs font-bold">{platform.total_reviews || 0}</span>
                                </div>
                                <div className="w-px h-4 bg-border/50" />
                                <div className="flex items-center gap-2 text-emerald-600">
                                    <ThumbsUp size={16} />
                                    <span className="text-xs font-black">{platform.good_count || 0}</span>
                                </div>
                                <div className="w-px h-4 bg-border/50" />
                                <div className="flex items-center gap-2 text-red-500">
                                    <ThumbsDown size={16} />
                                    <span className="text-xs font-black">{platform.bad_count || 0}</span>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">About the Platform</h4>
                                <p className="text-lg font-medium leading-relaxed text-foreground/80 italic">
                                    "{platform.description}"
                                </p>
                            </div>

                            <div className="pt-8 mt-auto border-t border-border space-y-6">
                                <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 shadow-inner">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-amber-500/10 rounded-2xl">
                                                <Star className="text-amber-500 fill-amber-500" size={24} />
                                            </div>
                                            <h4 className="text-xl font-black italic tracking-tight">Platform Trust</h4>
                                        </div>
                                        {platform.average_rating && (
                                            <div className="px-4 py-1.5 bg-amber-500 text-white rounded-xl text-xs font-black shadow-lg shadow-amber-500/20">
                                                ★ {platform.average_rating}
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-sm font-medium text-muted-foreground mb-6 leading-relaxed italic">
                                        Is this platform helping you find jobs? Your feedback builds the tech community!
                                    </p>

                                    <div className="flex gap-3 mb-6">
                                        <button
                                            onClick={() => handleReaction('good')}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-black text-xs transition-all duration-300 active:scale-95 shadow-lg ${platform.user_reaction === 'good' ? 'bg-emerald-600 border-emerald-600 text-white shadow-emerald-600/40' : 'bg-card border-border hover:border-emerald-500/50 text-emerald-600 shadow-none'}`}
                                        >
                                            <ThumbsUp size={18} className={platform.user_reaction === 'good' ? 'fill-white' : ''} />
                                            Good
                                        </button>
                                        <button
                                            onClick={() => handleReaction('bad')}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-black text-xs transition-all duration-300 active:scale-95 shadow-lg ${platform.user_reaction === 'bad' ? 'bg-red-600 border-red-600 text-white shadow-xl shadow-red-600/40' : 'bg-card border-border hover:border-red-500/50 text-red-600 shadow-none'}`}
                                        >
                                            <ThumbsDown size={18} className={platform.user_reaction === 'bad' ? 'fill-white' : ''} />
                                            Bad
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => setShowReviewModal(true)}
                                        className="w-full py-4 bg-primary text-white rounded-xl font-black text-sm hover:opacity-90 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 shadow-xl shadow-primary/30"
                                    >
                                        <Plus size={20} />
                                        Share Your Experience
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Reviews Column */}
                        <div className="lg:col-span-3 p-8 flex flex-col bg-card relative">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-primary/10 rounded-2xl">
                                    <MessageSquare className="text-primary" size={24} />
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="text-xl font-black tracking-tight">User Experiences</h3>
                                    {platform.total_reviews !== undefined && (
                                        <p className="text-xs font-bold text-muted-foreground italic">
                                            Trusted by {platform.total_reviews} developers
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar max-h-[800px]">
                                {reviews.length > 0 ? reviews.map((review) => (
                                    <div key={review.id} className="p-6 rounded-[2rem] border border-border bg-muted/5 hover:bg-muted/10 transition-all group relative">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
                                                    <span className="text-xs font-black text-primary">{review.user.substring(0, 2).toUpperCase()}</span>
                                                </div>
                                                <div>
                                                    <p className="text-base font-black tracking-tight">{review.user.split('@')[0]}</p>
                                                    <p className="text-[10px] font-bold text-muted-foreground flex items-center gap-1.5 uppercase tracking-widest">
                                                        <Globe size={10} />
                                                        {new Date(review.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-3">
                                                {renderStars(review.rating)}
                                                {(user?.email === review.user || user?.username === review.user) && (
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => handleEditClick(review)}
                                                            className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-xl transition-colors hover:scale-110 active:scale-95 shadow-sm"
                                                            title="Edit Review"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteReview(review.id)}
                                                            className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors hover:scale-110 active:scale-95 shadow-sm"
                                                            title="Delete Review"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="relative">
                                            <span className="absolute -left-4 -top-2 text-primary opacity-20 text-4xl font-serif">"</span>
                                            <p className="text-base font-medium leading-relaxed text-foreground/90 italic pl-2">
                                                {review.comment}
                                            </p>
                                            <span className="absolute -right-2 -bottom-4 text-primary opacity-20 text-4xl font-serif">"</span>
                                        </div>

                                        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-border/10">
                                            <Check className="text-emerald-500" size={12} />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground italic">Verified Community Feedback</span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
                                        <div className="w-24 h-24 rounded-full bg-muted/10 border-2 border-dashed border-border flex items-center justify-center opacity-40">
                                            <MessageSquare size={40} className="text-muted-foreground" />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-2xl font-black italic opacity-40">No reviews yet</p>
                                            <p className="text-sm font-medium text-muted-foreground italic">Be the first to share your experience with {platform.name}!</p>
                                        </div>
                                        <button
                                            onClick={() => { setEditingReviewId(null); setReviewForm({ rating: 5, comment: '' }); setShowReviewModal(true); }}
                                            className="px-8 py-3 bg-muted/10 border border-border rounded-xl text-xs font-black hover:bg-primary hover:text-white hover:border-primary transition-all"
                                        >
                                            Write Initial Review
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Review Modal - Repurposed here */}
            {showReviewModal && (
                <div className="fixed inset-0 z-[500] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-only" onClick={() => setShowReviewModal(false)} />
                    <div className="relative w-full max-w-lg bg-card border-2 border-border p-8 rounded-[2rem] shadow-2xl animate-zoom-in">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-3xl font-black font-outfit tracking-tighter">{editingReviewId ? 'Edit Experience' : 'Share Experience'}</h2>
                                <p className="text-xs font-bold text-muted-foreground italic mt-1">Reviewing {platform.name}</p>
                            </div>
                            <button onClick={() => { setShowReviewModal(false); setEditingReviewId(null); setReviewForm({ rating: 5, comment: '' }); }} className="p-3 hover:bg-muted/20 rounded-full transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateReview} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-4">Rating Scale</label>
                                <div className="flex justify-center py-4 bg-muted/5 rounded-[1.5rem] border border-border shadow-inner">
                                    {renderStars(reviewForm.rating, true, (val) => setReviewForm({ ...reviewForm, rating: val }))}
                                </div>
                                <div className="flex justify-between mt-3 px-4 italic font-bold">
                                    <span className="text-[10px] text-red-500/50">Needs Work</span>
                                    <span className="text-[10px] text-emerald-500/50">Excellent</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">Personal Feedback</label>
                                <textarea
                                    required
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    className="w-full p-6 bg-muted/5 border-2 border-border rounded-[1.5rem] outline-none focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all text-base font-medium min-h-[150px] resize-none placeholder:text-muted-foreground/30 italic"
                                    placeholder="How has this platform helped your career? Tips for others?"
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => { setShowReviewModal(false); setEditingReviewId(null); setReviewForm({ rating: 5, comment: '' }); }}
                                    className="flex-1 py-4 border-2 border-border rounded-2xl font-black text-xs hover:bg-muted/10 transition-all uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingReview}
                                    className="flex-[2] py-4 bg-primary text-white rounded-2xl font-black text-xs hover:opacity-90 transition-all shadow-xl shadow-primary/30 flex items-center justify-center gap-2 uppercase tracking-widest"
                                >
                                    {isSavingReview ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
                                    {editingReviewId ? 'Update Review' : 'Submit Review'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlatformDetail;
