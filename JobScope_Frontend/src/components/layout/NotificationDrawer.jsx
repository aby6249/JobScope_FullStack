import React, { useState, useEffect } from 'react';
import { X, Bell, Trash2, CheckCircle2, Info, Sparkles, Globe, FileText, Users, Clock, ArrowRight } from 'lucide-react';
import { getNotifications, markNotificationSeen } from '../../services/api';
import { toast } from 'sonner';

const NotificationDrawer = ({ isOpen, onClose }) => {
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            fetchNotifications();
            // Poll for new notifications every 30 seconds while drawer is open
            const interval = setInterval(fetchNotifications, 30000);
            return () => {
                clearInterval(interval);
                document.body.style.overflow = 'unset';
            };
        }
    }, [isOpen]);

    const fetchNotifications = async () => {
        setIsLoading(true);
        try {
            const response = await getNotifications();
            setNotifications(response.data);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
            setError('Could not load notifications.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarkAsSeen = async (id) => {
        try {
            await markNotificationSeen(id);
            // Update local state to show it's seen
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_seen: true } : n));
        } catch (err) {
            console.error('Failed to mark notification as seen:', err);
        }
    };

    const getIcon = (title) => {
        const t = title.toLowerCase();
        if (t.includes('platform')) return <Globe className="text-blue-500" size={18} />;
        if (t.includes('resume')) return <FileText className="text-emerald-500" size={18} />;
        if (t.includes('community')) return <Users className="text-purple-500" size={18} />;
        return <Sparkles className="text-primary" size={18} />;
    };

    const getTimeAgo = (dateString) => {
        const now = new Date();
        const past = new Date(dateString);
        const diffInMs = now - past;
        const diffInMins = Math.floor(diffInMs / (1000 * 60));
        
        if (diffInMins < 1) return 'Just now';
        if (diffInMins < 60) return `${diffInMins}m ago`;
        
        const diffInHours = Math.floor(diffInMins / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        
        return past.toLocaleDateString();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[300] flex justify-end">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-only"
                onClick={onClose}
            />

            {/* Drawer Content */}
            <div
                className="relative w-full max-w-md bg-card border-l border-border h-full shadow-2xl flex flex-col transition-transform duration-300 animate-slide-in-right"
            >
                {/* Header */}
                <div className="p-6 border-b border-border flex items-center justify-between bg-muted/5">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="p-2 rounded-xl bg-primary/10 text-primary">
                                <Bell size={20} />
                            </div>
                            {notifications.filter(n => !n.is_seen).length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-card">
                                    {notifications.filter(n => !n.is_seen).length}
                                </span>
                            )}
                        </div>
                        <h2 className="text-xl font-black font-outfit tracking-tight">Notifications</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-muted/20 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto bg-card/50">
                    {isLoading && notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50">
                            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                            <p className="text-sm font-bold">Scanning for updates...</p>
                        </div>
                    ) : error ? (
                        <div className="p-10 text-center space-y-4">
                            <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto">
                                <Info size={32} />
                            </div>
                            <p className="text-sm font-bold text-muted-foreground">{error}</p>
                            <button 
                                onClick={fetchNotifications}
                                className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-black"
                            >
                                Retry
                            </button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full p-10 text-center space-y-4 opacity-40">
                            <div className="w-20 h-20 bg-muted/10 rounded-3xl flex items-center justify-center">
                                <Bell size={40} />
                            </div>
                            <div>
                                <h3 className="text-lg font-black">All Caught Up!</h3>
                                <p className="text-sm font-medium">No new notifications for you right now.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {notifications.map((notif) => (
                                <div 
                                    key={notif.id}
                                    onClick={() => !notif.is_seen && handleMarkAsSeen(notif.id)}
                                    className={`p-6 transition-all cursor-pointer group hover:bg-muted/5 relative overflow-hidden ${!notif.is_seen ? 'bg-primary/5' : ''}`}
                                >
                                    {!notif.is_seen && (
                                        <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
                                    )}
                                    
                                    <div className="flex gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border border-border ${!notif.is_seen ? 'bg-card' : 'bg-muted/10'}`}>
                                            {getIcon(notif.title)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2 mb-1">
                                                <h4 className={`text-sm font-black truncate ${!notif.is_seen ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                    {notif.title}
                                                </h4>
                                                <span className="text-[10px] font-bold text-muted-foreground/60 whitespace-nowrap flex items-center gap-1">
                                                    <Clock size={10} />
                                                    {getTimeAgo(notif.created_at)}
                                                </span>
                                            </div>
                                            <p className={`text-xs font-medium leading-relaxed ${!notif.is_seen ? 'text-muted-foreground' : 'text-muted-foreground/60'}`}>
                                                {notif.message}
                                            </p>
                                            
                                            {notif.is_seen && (
                                                <div className="mt-3 flex items-center gap-1 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                                                    <CheckCircle2 size={12} />
                                                    Marked as read
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {!notif.is_seen && (
                                        <button 
                                            className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white"
                                            title="Mark as seen"
                                        >
                                            <CheckCircle2 size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border bg-muted/5">
                    <p className="text-[10px] font-bold text-muted-foreground/60 text-center uppercase tracking-[0.2em]">
                        Seen notifications will be removed after 10 minutes
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NotificationDrawer;
