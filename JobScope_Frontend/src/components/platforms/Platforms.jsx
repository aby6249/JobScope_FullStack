import React, { useState, useEffect } from 'react';
import {
    Globe,
    Star,
    MessageSquare,
    ThumbsUp,
    ThumbsDown,
    Trash2,
    Plus,
    X,
    ExternalLink,
    Loader2,
    AlertCircle,
    Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    getPlatforms
} from '../../services/api';
import { toast } from 'sonner';

const Platforms = () => {
    const [platforms, setPlatforms] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const storedUser = JSON.parse(localStorage.getItem('user'));
    const user = storedUser?.user || storedUser; // Handle both nested and direct structures

    useEffect(() => {
        fetchPlatforms();
        const interval = setInterval(() => {
            fetchPlatforms(false);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchPlatforms = async (showLoading = true) => {
        if (showLoading) setIsLoading(true);
        try {
            const res = await getPlatforms();
            setPlatforms(res.data);
        } catch (err) {
            if (showLoading) toast.error('Failed to load platforms');
        } finally {
            if (showLoading) setIsLoading(false);
        }
    };

    const handleSelectPlatform = (platform) => {
        navigate(`/platforms/${platform.id}`);
    };

    const renderStars = (rating, interactive = false, onSelect = null) => {
        return (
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
    };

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
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="animate-spin text-primary" size={40} />
                <p className="text-sm font-bold text-muted-foreground">Discovering platforms...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-fade-in pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black font-outfit tracking-tight mb-2">Job Platforms</h1>
                    <p className="text-muted-foreground font-medium max-w-xl">
                        Discover and review the best platforms for tech jobs. Share your experiences to help other developers.
                    </p>
                </div>
                <div className="flex items-center gap-3 bg-primary/5 border border-primary/10 p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                        <Globe size={20} />
                    </div>
                    <div>
                        <p className="text-xs font-black text-primary uppercase tracking-widest">Active Platforms</p>
                        <p className="text-xl font-black">{platforms.length}</p>
                    </div>
                </div>
            </div>

            {/* Platform Selection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {platforms.map((platform) => (
                    <div
                        key={platform.id}
                        onClick={() => handleSelectPlatform(platform)}
                        className="group relative p-6 rounded-[2.5rem] border-2 transition-all cursor-pointer hover:shadow-2xl hover:-translate-y-1 bg-card border-border hover:border-primary/50"
                    >
                        <div className="flex items-start justify-between mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-muted/5 border border-border overflow-hidden flex items-center justify-center group-hover:scale-110 transition-transform">
                                {platform.logo ? (
                                    <img src={getFullImageUrl(platform.logo)} alt={platform.name} className="w-full h-full object-contain" />
                                ) : (
                                    <Globe className="text-muted-foreground/40" size={32} />
                                )}
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest bg-muted/10 px-2 py-1 rounded-lg">Official Site</span>
                                <a
                                    href={platform.website_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="p-2 mt-1 hover:bg-primary/10 rounded-lg text-primary transition-colors"
                                >
                                    <ExternalLink size={16} />
                                </a>
                            </div>
                        </div>

                        <h3 className="text-xl font-black tracking-tight mb-2 group-hover:text-primary transition-colors">{platform.name}</h3>
                        <p className="text-sm font-medium text-muted-foreground line-clamp-2 leading-relaxed mb-6">
                            {platform.description}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-border">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex items-center gap-1.5" title="Average Rating">
                                    <Star size={14} className="text-amber-500 fill-amber-500" />
                                    <span className="text-xs font-black">{platform.average_rating || '0.0'}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-muted-foreground" title="Total Reviews">
                                    <MessageSquare size={14} />
                                    <span className="text-xs font-bold">{platform.total_reviews || 0}</span>
                                </div>
                                <div className="flex items-center gap-1 text-emerald-600" title="Good Reactions">
                                    <ThumbsUp size={12} />
                                    <span className="text-[10px] font-black">{platform.good_count || 0}</span>
                                </div>
                                <div className="flex items-center gap-1 text-red-500" title="Bad Reactions">
                                    <ThumbsDown size={12} />
                                    <span className="text-[10px] font-black">{platform.bad_count || 0}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 group/btn min-w-fit">
                                <span className="text-[10px] font-black uppercase tracking-wider text-primary group-hover/btn:mr-1 transition-all">Details</span>
                                <Plus size={14} className="text-primary" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
};

export default Platforms;
