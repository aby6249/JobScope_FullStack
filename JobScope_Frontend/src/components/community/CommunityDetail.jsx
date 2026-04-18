import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Search, User, Bell, Home, Globe, FileText, Users, Settings,
    ArrowLeft, Shield, ShieldOff, Send, MoreVertical, LogOut, ShieldAlert,
    Ban, Unlock, UserX, UserPlus, Image as ImageIcon, Link as LinkIcon, MessageSquare, Briefcase, Sun, Moon, Camera, Heart, Trash, Edit3
} from 'lucide-react';
import { toast } from 'sonner';
import { logout } from '../../services/api';
import api from '../../services/api';
import ProfileDrawer from '../layout/ProfileDrawer';

const CommunityDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Core states
    const [community, setCommunity] = useState(null);
    const [status, setStatus] = useState({ joined: false, role: 'member', blocked: false });
    const [messages, setMessages] = useState([]);
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // UI states
    const [messageText, setMessageText] = useState('');
    const [expandedComments, setExpandedComments] = useState(new Set());
    const [editingMessageId, setEditingMessageId] = useState(null);
    const [editMessageContent, setEditMessageContent] = useState('');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isEditingBio, setIsEditingBio] = useState(false);
    const [editBioText, setEditBioText] = useState('');
    const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
    const messagesEndRef = useRef(null);
    const wsRef = useRef(null);
    const logoInputRef = useRef(null);

    const currentUser = JSON.parse(localStorage.getItem('user')) || { id: null };

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    const toggleTheme = () => setIsDark(!isDark);

    const handleLogout = async () => {
        try {
            const refresh = localStorage.getItem('refresh_token');
            if (refresh) {
                await logout({ refresh });
            }
        } catch (err) {
            console.error('Logout failed:', err);
        } finally {
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            navigate('/');
        }
    };

    useEffect(() => {
        const init = async () => {
            await fetchCommunityData();
            await fetchMessages();
            setIsLoading(false);
        };
        init();
        // Removed websocket connection from here
    }, [id]);

    useEffect(() => {
        let ws;
        // Step 3 — Connect WebSocket ONLY if joined
        if (status.joined) {
            try {
                const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://backend:8000'}/ws/chat/${id}/`;
                const token = localStorage.getItem('access_token');

                ws = new WebSocket(`${wsUrl}?token=${token}`);
                wsRef.current = ws;

                ws.onmessage = (event) => {
                    const data = JSON.parse(event.data);

                    if (data.action === 'update') {
                        setMessages(prev => prev.map(m => m.id === data.message_id ? { ...m, content: data.content } : m));
                        return;
                    }

                    if (data.action === 'delete') {
                        setMessages(prev => prev.filter(m => m.id !== data.message_id));
                        return;
                    }

                    const newMessage = {
                        ...data,
                        id: data.id || data.message_id,
                        content: data.message || data.content,
                        username: data.user || data.username,
                        created_at: data.created_at || new Date().toISOString()
                    };
                    setMessages((prev) => {
                        // avoid duplicate keys
                        if (prev.some(m => m.id === newMessage.id)) return prev;
                        return [...prev, newMessage];
                    });
                    scrollToBottom();
                };

                ws.onerror = (err) => {
                    console.error("Chat WS Error:", err);
                };
            } catch (err) {
                console.error("Failed to connect websocket", err);
            }
        }

        // Step 6 — When switching communities, close old socket
        return () => {
            if (ws) ws.close();
            if (wsRef.current === ws) wsRef.current = null;
        };
    }, [id, status.joined]);

    // Polling Effect for real-time reactivity without manual page reload
    useEffect(() => {
        let interval;
        if (status.joined) {
            interval = setInterval(async () => {
                try {
                    const [detailRes, statusRes, membersRes] = await Promise.all([
                        api.get(`community/${id}/`),
                        api.get(`community/${id}/status/`),
                        api.get(`community/${id}/members/`)
                    ]);
                    setCommunity(detailRes.data);
                    setStatus(statusRes.data);
                    setMembers(membersRes.data);
                } catch (err) {
                    console.error("Data polling failed", err);
                    if (err.response?.status === 404) {
                        toast.error("This community has been archived or removed.");
                        navigate('/home', { state: { activeTab: 'Community' } });
                    }
                }
            }, 3000); // Polling every 3 seconds for fast updates
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [id, status.joined]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const hasLoggedRef = useRef(false);

    const fetchCommunityData = async () => {
        try {
            const [detailRes, statusRes] = await Promise.all([
                api.get(`community/${id}/`),
                api.get(`community/${id}/status/`)
            ]);
            setCommunity(detailRes.data);
            setStatus(statusRes.data);
            setEditBioText(detailRes.data.bio);

            // If they are admin or need members list for settings
            if (statusRes.data.joined) {
                fetchMembers();
            }

            // Log activity only once per mount
            if (detailRes.data && !hasLoggedRef.current) {
                api.post('activities/log/', {
                    activity_type: 'community_visit',
                    object_id: id
                }).then(() => {
                    hasLoggedRef.current = true;
                }).catch(e => console.error('Failed to log visit:', e));
            }
        } catch (error) {
            console.error('Failed to load community details', error);
            if (error.response?.status === 404) {
                toast.error("Community not found");
                navigate('/home', { state: { activeTab: 'Community' } });
            }
        }
    };

    const fetchMessages = async () => {
        try {
            const res = await api.get(`community/${id}/messages/`);
            setMessages(res.data);
            scrollToBottom();
        } catch (error) {
            console.error("Failed to load messages:", error);
        }
    };

    const fetchMembers = async () => {
        try {
            const res = await api.get(`community/${id}/members/`);
            setMembers(res.data);
        } catch (error) {
            console.error("Failed to load members:", error);
        }
    };

    const handleJoin = async () => {
        try {
            await api.post(`community/${id}/join/`);
            toast.success("Joined community!");

            // Log activity
            if (community) {
                api.post('activities/log/', {
                    activity_type: 'community',
                    object_id: id
                }).catch(e => console.error('Failed to log join activity:', e));
            }

            fetchCommunityData();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to join");
        }
    };

    const handleLeave = async () => {
        try {
            await api.delete(`community/${id}/leave/`);
            toast.success("Left community");
            setIsSettingsOpen(false);
            fetchCommunityData();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to leave");
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!messageText.trim() || status.blocked) return;

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
                message: messageText,
                reply_to: null
            }));
            setMessageText('');
        } else {
            toast.error("Not connected to chat. Please refresh.");
        }
    };

    const handleEditMessageSubmit = async (messageId) => {
        if (!editMessageContent.trim()) return;
        try {
            const res = await api.put(`community/message/${messageId}/update/`, { content: editMessageContent });
            setMessages(prev => prev.map(m => m.id === messageId ? { ...m, content: res.data.content || editMessageContent } : m));
            setEditingMessageId(null);
            setEditMessageContent('');
            toast.success("Message updated");
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to update message");
        }
    };

    const handleDeleteMessage = async (messageId) => {
        if (!window.confirm("Are you sure you want to delete your post?")) return;
        try {
            await api.delete(`community/message/${messageId}/delete/`);
            setMessages(prev => prev.filter(m => m.id !== messageId));
            toast.success("Message deleted");
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to delete message");
        }
    };

    const toggleComments = (msgId) => {
        setExpandedComments(prev => {
            const next = new Set(prev);
            if (next.has(msgId)) next.delete(msgId);
            else next.add(msgId);
            return next;
        });
    };

    // Admin Actions
    const handleUpdateBio = async () => {
        try {
            await api.put(`community/${id}/update/`, { bio: editBioText });
            setCommunity((prev) => ({ ...prev, bio: editBioText }));
            setIsEditingBio(false);
            toast.success("Bio updated");
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to update bio");
        }
    };

    const handleLogoUpdate = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('logo', file);

        try {
            const res = await api.put(`community/${id}/update/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setCommunity((prev) => ({ ...prev, logo: res.data.logo }));
            toast.success("Logo updated successfully");
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to update logo");
        }
    };

    const handleToggleAdminOnly = async () => {
        try {
            const res = await api.post(`community/${id}/admin-only/`);
            setCommunity({ ...community, is_admin_only: res.data.admin_only });
            toast.success(res.data.admin_only ? "Admin-only mode enabled" : "Admin-only mode disabled");
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to toggle mode");
        }
    };

    const handleBlock = async (userId) => {
        try {
            await api.post(`community/${id}/block/${userId}/`);
            toast.success("User blocked");
            fetchMembers();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to block user");
        }
    };

    const handleUnblock = async (userId) => {
        try {
            await api.post(`community/${id}/unblock/${userId}/`);
            toast.success("User unblocked");
            fetchMembers();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to unblock user");
        }
    };

    const handleRemoveMember = async (userId) => {
        try {
            await api.delete(`community/${id}/remove/${userId}/`);
            toast.success("Member removed");
            fetchMembers();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to remove member");
        }
    };

    const handleMakeAdmin = async (userId) => {
        try {
            await api.post(`community/${id}/make-admin/${userId}/`);
            toast.success("New admin added");
            fetchMembers();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to make admin");
        }
    };

    const handleRemoveAdmin = async (userId) => {
        try {
            await api.post(`community/${id}/remove-admin/${userId}/`);
            toast.success("Admin role removed");
            fetchMembers();
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to remove admin");
        }
    };

    const handleDeleteCommunity = async () => {
        if (!window.confirm("Are you sure you want to delete this community? This action cannot be undone.")) return;
        try {
            await api.delete(`community/${id}/delete/`);
            toast.success("Community deleted");
            navigate('/home', { state: { activeTab: 'Community' } });
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to delete community");
        }
    };

    if (isLoading || !community) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-foreground">
                <div className="animate-spin h-10 w-10 border-b-4 border-primary rounded-full"></div>
            </div>
        );
    }

    const currentMember = members.find(m => m.username === currentUser.username || (currentUser.email && m.email === currentUser.email));
    const currentUserId = currentMember?.user || currentUser?.id;
    const isCreator = status.role === 'creator' || status.is_creator || (Boolean(currentUserId) && community?.created_by === currentUserId);
    const isAdmin = status.role === 'admin' || isCreator;
    const canPost = status.joined && !status.blocked && (!community.is_admin_only || isAdmin);

    const inputBlock = status.joined && !status.blocked && (!community.is_admin_only || isAdmin) ? (
        <div className={`bg-card rounded-2xl border border-border p-3 flex items-center gap-3 transition-all ${messages.length > 0 ? 'sticky bottom-4 z-40 lg:bottom-6 backdrop-blur-xl bg-card/95 shadow-[0_-4px_24px_-8px_rgba(0,0,0,0.15)] hover:shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.2)]' : 'shadow-sm z-10'}`}>
            <div className="w-9 h-9 bg-muted rounded-full shrink-0 flex items-center justify-center border border-border">
                <User size={18} className="text-muted-foreground" />
            </div>
            <form onSubmit={handleSendMessage} className="flex-1 flex items-center relative">
                <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Create Post"
                    className="w-full bg-muted/20 border border-border hover:bg-muted/50 hover:border-muted-foreground/30 focus:bg-card focus:border-primary px-4 py-2.5 rounded-[20px] outline-none transition-all text-sm font-medium"
                />
                <button type="button" className="p-2 text-muted-foreground hover:bg-muted rounded-lg absolute right-12 transition-colors">
                    <ImageIcon size={20} />
                </button>
                <button type="button" className="p-2 text-muted-foreground hover:bg-muted rounded-lg absolute right-2 transition-colors">
                    <LinkIcon size={20} />
                </button>
            </form>
            <button
                onClick={handleSendMessage}
                disabled={!messageText.trim()}
                className="p-2.5 bg-primary text-white rounded-[14px] disabled:opacity-50 disabled:bg-muted hover:opacity-90 transition-all shadow-sm"
            >
                <Send size={16} className="-ml-0.5 mt-0.5" />
            </button>
        </div>
    ) : null;

    return (
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden font-inter">
            {/* Top Navbar */}
            <header className="h-20 bg-card/70 backdrop-blur-lg border-b border-border flex items-center justify-between px-6 sticky top-0 z-50 gap-4 w-full">
                {/* Left: Back Button & Logo */}
                <div className="flex items-center gap-4 lg:w-72 shrink-0">
                    <button onClick={() => navigate('/home', { state: { activeTab: 'Community' } })} className="p-2 rounded-xl bg-muted/10 border border-border text-foreground transition-all hover:bg-muted/20">
                        <ArrowLeft size={20} />
                    </button>

                    <div onClick={() => navigate('/home', { state: { activeTab: 'Community' } })} className="flex items-center gap-2 group cursor-pointer hidden sm:flex">
                        <div className="bg-primary p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                            <Briefcase className="text-white" size={20} />
                        </div>
                        <span className="text-xl font-black font-outfit tracking-tighter"><span className="text-primary">Job</span>Scope</span>
                    </div>
                </div>

                {/* Center: Search Bar (Pill) */}
                <div className="flex-1 flex justify-center max-w-2xl px-4">
                    <form
                        onSubmit={(e) => { e.preventDefault(); console.log('Searching dashboard...'); }}
                        className="relative group w-full hidden md:block"
                    >
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Find anything..."
                            className="w-full pl-12 pr-4 py-2.5 bg-muted/10 border border-border rounded-full hover:bg-muted/20 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-medium"
                        />
                    </form>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-4 justify-end">
                    {/* Mobile Search Icon */}
                    <button className="md:hidden p-2 rounded-xl bg-muted/10 border border-border text-muted-foreground transition-all">
                        <Search size={20} />
                    </button>

                    <button className="hidden sm:flex p-2.5 rounded-xl bg-muted/10 hover:bg-muted/20 border border-border text-foreground transition-all relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-card"></span>
                    </button>

                    {/* Theme Switcher */}
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 rounded-xl bg-muted/10 hover:bg-muted/20 border border-border text-foreground transition-all group overflow-hidden relative"
                        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    >
                        <div className="relative w-5 h-5">
                            <Sun
                                className={`absolute inset-0 transition-all duration-500 ${isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100 text-amber-500'}`}
                                size={20}
                            />
                            <Moon
                                className={`absolute inset-0 transition-all duration-500 ${isDark ? 'rotate-0 scale-100 opacity-100 text-indigo-400' : '-rotate-90 scale-0 opacity-0'}`}
                                size={20}
                            />
                        </div>
                    </button>

                    {/* Profile Trigger */}
                    <div className="relative">
                        <button
                            onClick={() => setIsProfileDrawerOpen(true)}
                            className="flex items-center gap-3 p-1.5 pl-4 rounded-2xl bg-muted/10 hover:bg-muted/20 border border-border transition-all"
                        >
                            <span className="text-sm font-bold hidden md:block">{currentUser.username || (currentUser.email ? currentUser.email.split('@')[0] : 'User')}</span>
                            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                                <User className="text-white" size={18} />
                            </div>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Body */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar */}
                <aside className="w-64 border-r border-border bg-card overflow-y-auto hidden md:block shrink-0 pt-4">
                    <nav className="px-4 space-y-1">
                        <button onClick={() => navigate('/home', { state: { activeTab: 'Dashboard' } })} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/20 transition-colors text-muted-foreground hover:text-foreground">
                            <Home size={20} />
                            <span className="font-medium text-sm">Dashboard</span>
                        </button>
                        <button onClick={() => navigate('/home', { state: { activeTab: 'Platforms' } })} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/20 transition-colors text-muted-foreground hover:text-foreground">
                            <Globe size={20} />
                            <span className="font-medium text-sm">Platforms</span>
                        </button>
                        <button onClick={() => navigate('/home', { state: { activeTab: 'Resume Tools' } })} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/20 transition-colors text-muted-foreground hover:text-foreground">
                            <FileText size={20} />
                            <span className="font-medium text-sm">Resume Tools</span>
                        </button>
                    </nav>

                    <div className="mt-8">
                        <h3 className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-3 px-7">Communities</h3>
                        <div className="px-4 space-y-1.5">
                            <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 text-foreground transition-colors font-bold text-sm border border-border/50">
                                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                    {community.logo ? <img src={community.logo} alt="logo" className="w-full h-full rounded-full object-cover" /> : <Users size={12} />}
                                </div>
                                c/{community.name}
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Center Feed Content */}
                <main className="flex-1 overflow-y-auto bg-muted/10 relative">
                    <div className="max-w-5xl mx-auto w-full flex flex-col lg:flex-row gap-6 p-4 md:p-6 justify-center">

                        {/* Feed Column */}
                        <div className="flex-1 min-w-0 max-w-[700px] flex flex-col gap-4">

                            {/* Banner & Header */}
                            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mb-2">
                                <div className="h-24 md:h-32 bg-primary/20 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-purple-500/30 backdrop-blur-3xl"></div>
                                </div>
                                <div className="px-5 pb-5">
                                    <div className="flex items-end justify-between mb-3">
                                        <div className="flex items-end gap-4 -mt-10 md:-mt-12 relative z-10 mb-2">
                                            <div className="w-20 h-20 md:w-24 md:h-24 bg-card rounded-full p-1.5 shrink-0 relative group">
                                                <div className="w-full h-full bg-muted rounded-full flex items-center justify-center text-primary text-3xl font-black overflow-hidden border border-border shadow-sm bg-primary/5 relative">
                                                    {community.logo ? <img src={community.logo} alt="logo" className="w-full h-full object-cover" /> : <span className="uppercase">{community.name.charAt(0)}</span>}
                                                    {isAdmin && (
                                                        <div
                                                            onClick={() => logoInputRef.current?.click()}
                                                            className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-[2px]"
                                                        >
                                                            <Camera className="text-white" size={24} />
                                                        </div>
                                                    )}
                                                </div>
                                                <input
                                                    type="file"
                                                    ref={logoInputRef}
                                                    onChange={handleLogoUpdate}
                                                    accept="image/*"
                                                    className="hidden"
                                                />
                                            </div>
                                            <div className="pb-1.5">
                                                <h1 className="text-2xl md:text-3xl font-black">c/{community.name}</h1>
                                                <p className="text-sm font-bold text-muted-foreground mt-0.5">c/{community.name}</p>
                                            </div>
                                        </div>
                                        <div className="pb-1.5 shrink-0 ml-2 hidden sm:block">
                                            {!status.joined ? (
                                                <button onClick={handleJoin} className="bg-foreground text-background text-sm font-bold px-5 py-2 rounded-full hover:opacity-90 transition-opacity whitespace-nowrap">
                                                    Join
                                                </button>
                                            ) : (
                                                <button onClick={() => setIsSettingsOpen(true)} className="bg-muted hover:bg-muted/80 text-foreground text-sm font-bold px-5 py-2 rounded-full transition-colors border border-border">
                                                    Joined
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Mobile Join/Joined Button */}
                                    <div className="sm:hidden mt-2">
                                        {!status.joined ? (
                                            <button onClick={handleJoin} className="w-full bg-foreground text-background text-sm font-bold px-5 py-2 rounded-full hover:opacity-90 transition-opacity">
                                                Join
                                            </button>
                                        ) : (
                                            <button onClick={() => setIsSettingsOpen(true)} className="w-full bg-muted hover:bg-muted/80 text-foreground text-sm font-bold px-5 py-2 rounded-full transition-colors border border-border">
                                                Joined
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Top Input Block (when empty) */}
                            {messages.length === 0 && inputBlock}

                            {!status.joined && (
                                <div className="bg-card rounded-2xl border border-border p-6 text-center shadow-sm">
                                    <h3 className="font-black text-lg mb-2">Join community to participate</h3>
                                    <p className="text-sm font-medium text-muted-foreground mb-4">Read comments, share posts, and discover things.</p>
                                    <button onClick={handleJoin} className="bg-primary text-white font-bold px-8 py-2.5 rounded-full hover:opacity-90 transition-opacity shadow-lg shadow-primary/20">
                                        Join Now
                                    </button>
                                </div>
                            )}

                            {status.blocked && (
                                <div className="bg-rose-500/10 text-rose-500 rounded-2xl border border-rose-500/20 p-4 text-center font-bold flex items-center justify-center gap-2 mb-2 text-sm">
                                    <Ban size={18} /> You are blocked from posting here.
                                </div>
                            )}

                            {/* Feed Container */}
                            <div className="space-y-3 pb-4">
                                {messages.map((msg, i) => {
                                    const displayName = msg.username || msg.user;
                                    const isMyMessage = displayName === currentUser.username;

                                    return (
                                        <div key={i} className="bg-card rounded-[16px] border border-border/60 hover:border-border transition-colors overflow-hidden shadow-sm group">
                                            {/* Post Header */}
                                            <div className="px-4 pt-3 pb-1.5 flex items-center gap-2 text-[13px]">
                                                <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-[10px] font-bold text-primary uppercase">
                                                    {displayName ? displayName.substring(0, 2) : 'U'}
                                                </div>
                                                <span className="font-bold text-foreground">{displayName}</span>
                                                <span className="text-muted-foreground/60">•</span>
                                                <span className="text-muted-foreground font-medium">{new Date(msg.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                {isMyMessage && <span className="ml-[2px] font-black text-[10px] text-primary bg-primary/10 px-1.5 rounded uppercase">You</span>}
                                            </div>

                                            {/* Post Body */}
                                            <div className="px-4 py-2">
                                                {editingMessageId === msg.id ? (
                                                    <div className="flex flex-col gap-2 mt-2">
                                                        <textarea
                                                            value={editMessageContent}
                                                            onChange={(e) => setEditMessageContent(e.target.value)}
                                                            className="w-full bg-muted/20 border border-border p-3 rounded-xl text-sm focus:border-primary outline-none transition-all resize-none"
                                                            rows={3}
                                                        />
                                                        <div className="flex gap-2 justify-end">
                                                            <button onClick={() => { setEditingMessageId(null); setEditMessageContent(''); }} className="px-4 py-1.5 rounded-full text-xs font-bold text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
                                                            <button onClick={() => handleEditMessageSubmit(msg.id)} className="px-4 py-1.5 rounded-full text-xs font-bold bg-primary text-white hover:opacity-90 transition-opacity disabled:opacity-50">Save</button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <h3 className="text-[15px] font-medium leading-relaxed">{msg.content || msg.message}</h3>
                                                )}
                                            </div>

                                            {/* Post Actions */}
                                            <div className="px-2 py-2 flex items-center gap-1 text-muted-foreground pb-2">
                                                <button onClick={() => toggleComments(msg.id)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${expandedComments.has(msg.id) ? 'bg-primary/10 text-primary' : 'hover:bg-muted/40'}`}>
                                                    <MessageSquare size={16} /> <CommentCount messageId={msg.id} />
                                                </button>

                                                {isMyMessage && editingMessageId !== msg.id && (
                                                    <div className="ml-auto flex items-center gap-1">
                                                        <button
                                                            onClick={() => { setEditingMessageId(msg.id); setEditMessageContent(msg.content || msg.message); }}
                                                            className="text-xs font-bold px-3 py-1.5 hover:bg-muted/80 rounded-full transition-colors"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteMessage(msg.id)}
                                                            className="text-xs font-bold px-3 py-1.5 hover:bg-rose-500/20 text-rose-500 rounded-full transition-colors mr-2"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}

                                                {!isMyMessage && (
                                                    <button className="p-1.5 hover:bg-muted/40 rounded-full transition-colors ml-auto mr-2 lg:opacity-0 group-hover:opacity-100">
                                                        <MoreVertical size={16} />
                                                    </button>
                                                )}
                                            </div>

                                            {expandedComments.has(msg.id) && (
                                                <CommentSection
                                                    messageId={msg.id}
                                                    currentUser={currentUser}
                                                    isAdmin={isAdmin}
                                                    isMessageOwner={isMyMessage}
                                                    canPost={canPost}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                                {messages.length === 0 && (
                                    <div className="py-20 text-center text-muted-foreground/60 font-medium border border-dashed border-border rounded-3xl mt-4">
                                        <MessageSquare className="mx-auto h-10 w-10 mb-3 opacity-50 block" />
                                        No posts yet. Be the first to share!
                                    </div>
                                )}
                                <div ref={messagesEndRef} className="h-2" />
                            </div>

                            {/* Bottom Input Block (when messages exist) */}
                            {messages.length > 0 && inputBlock}
                        </div>

                        {/* Right Sidebar */}
                        <div className="w-[312px] hidden lg:flex flex-col gap-4 shrink-0">

                            {/* About Widget */}
                            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                                <div className="px-4 py-3 border-b border-border bg-muted/10 font-black text-sm uppercase tracking-wide">
                                    About Community
                                </div>
                                <div className="p-4 space-y-4">
                                    {isEditingBio ? (
                                        <div className="space-y-3">
                                            <textarea
                                                value={editBioText}
                                                onChange={(e) => setEditBioText(e.target.value)}
                                                className="w-full bg-muted/30 border border-border rounded-xl p-3 text-sm focus:border-primary outline-none resize-none transition-colors"
                                                rows={3}
                                            />
                                            <div className="flex gap-2">
                                                <button onClick={handleUpdateBio} className="flex-1 bg-primary text-white text-xs font-bold py-2 rounded-full hover:opacity-90">Save</button>
                                                <button onClick={() => setIsEditingBio(false)} className="flex-1 bg-muted/50 text-foreground text-xs font-bold py-2 rounded-full hover:bg-muted">Cancel</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm leading-relaxed">{community.bio}</p>
                                    )}

                                    <div className="flex items-center gap-x-6 gap-y-2 text-sm font-medium py-3 border-y border-border/50">
                                        <div>
                                            <div className="font-black text-xl leading-none mb-1">{members?.length || community.members_count || 1}</div>
                                            <div className="text-muted-foreground text-[11px] uppercase tracking-wide">Members</div>
                                        </div>
                                        <div>
                                            <div className="font-black text-xl flex items-center gap-1.5 leading-none mb-1">
                                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mb-0.5"></div> {(members?.length || community.members_count || 1)}
                                            </div>
                                            <div className="text-muted-foreground text-[11px] uppercase tracking-wide">Online</div>
                                        </div>
                                    </div>

                                    {isAdmin && !isEditingBio && (
                                        <button onClick={() => setIsEditingBio(true)} className="w-full text-center text-[13px] font-bold border border-border bg-card rounded-full py-2 hover:bg-muted/30 transition-colors">
                                            Edit Description
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Admin Controls */}
                            {isAdmin && (
                                <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                                    <div className="px-4 py-3 border-b border-border bg-muted/10 font-black text-sm uppercase tracking-wide flex items-center gap-2 text-rose-500">
                                        <ShieldAlert size={14} className="-mt-0.5" /> Moderation
                                    </div>
                                    <div className="p-4 bg-rose-500/5">
                                        <div className="flex items-center justify-between group">
                                            <div>
                                                <p className="text-sm font-bold text-foreground">Admin-Only Mode</p>
                                                <p className="text-[11px] text-muted-foreground mt-0.5 font-medium leading-tight max-w-[180px]">Restricts posting to admins only</p>
                                            </div>
                                            <button
                                                onClick={handleToggleAdminOnly}
                                                className={`w-11 h-6 rounded-full shrink-0 relative transition-colors ${community.is_admin_only ? 'bg-rose-500' : 'bg-muted'}`}
                                            >
                                                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${community.is_admin_only ? 'left-[22px]' : 'left-1'}`} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Members / Rules */}
                            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm mb-6">
                                <div className="px-4 py-3 border-b border-border bg-muted/10 font-black text-sm uppercase tracking-wide flex justify-between items-center">
                                    <span>Community Members</span>
                                </div>
                                <div className="p-3">
                                    <ul className="space-y-1">
                                        {members.length > 0 ? members.slice(0, 5).map((member, idx) => {
                                            const memberName = member.username || member.user;
                                            return (
                                                <li key={member.id} className="text-[13px] flex items-center justify-between p-2 hover:bg-muted/30 rounded-lg group">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold uppercase">
                                                            {String(memberName).substring(0, 2)}
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="font-semibold text-foreground leading-none">{memberName}</span>
                                                            {member.role === 'admin' && <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded leading-none font-black tracking-wide">MOD</span>}
                                                            {member.is_blocked && <span className="text-[9px] bg-rose-500/20 text-rose-500 px-1.5 py-0.5 rounded leading-none font-black tracking-wide">BANNED</span>}
                                                        </div>
                                                    </div>
                                                    {isAdmin && member.user !== currentUser.id && member.role !== 'creator' && !member.is_creator && (
                                                        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {member.role !== 'admin' && (
                                                                <button onClick={() => handleMakeAdmin(member.user)} title="Make Mod" className="p-1 hover:bg-muted rounded text-foreground">
                                                                    <Shield size={14} />
                                                                </button>
                                                            )}
                                                            {member.role === 'admin' && (
                                                                <button onClick={() => handleRemoveAdmin(member.user)} title="Remove Mod" className="p-1 hover:bg-rose-500/20 rounded text-rose-500">
                                                                    <ShieldOff size={14} />
                                                                </button>
                                                            )}
                                                            {!member.is_blocked && member.role !== 'admin' && (
                                                                <button onClick={() => handleBlock(member.user)} title="Ban" className="p-1 hover:bg-rose-500/20 rounded text-rose-500">
                                                                    <Ban size={14} />
                                                                </button>
                                                            )}
                                                            {member.is_blocked && member.role !== 'admin' && (
                                                                <button onClick={() => handleUnblock(member.user)} title="Unban" className="p-1 hover:bg-emerald-500/20 rounded text-emerald-500">
                                                                    <Unlock size={14} />
                                                                </button>
                                                            )}
                                                            {member.role !== 'admin' && (
                                                                <button onClick={() => handleRemoveMember(member.user)} title="Kick" className="p-1 hover:bg-rose-500/20 rounded text-rose-500">
                                                                    <UserX size={14} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </li>
                                            );
                                        }) : (
                                            <p className="text-[12px] font-medium text-muted-foreground text-center py-4 bg-muted/10 rounded-xl">Join community to view members</p>
                                        )}
                                    </ul>
                                </div>
                            </div>

                            {/* Actions Button */}
                            {status.joined && !isCreator && (
                                <button onClick={handleLeave} className="w-full py-3 mt-4 text-xs font-bold text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 rounded-xl transition-colors flex items-center justify-center gap-2">
                                    <LogOut size={14} /> Leave Community
                                </button>
                            )}

                            {/* Creator Delete Community */}
                            {status.joined && isCreator && (
                                <button onClick={handleDeleteCommunity} className="w-full py-3 mt-4 text-[13px] font-black text-white bg-rose-500 hover:bg-rose-600 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20">
                                    <ShieldAlert size={16} /> Delete Community
                                </button>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Mobile Settings Slideover (Simplified equivalent) */}
            {isSettingsOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)}></div>
                    <div className="w-80 bg-card h-full border-l border-border relative flex flex-col animate-in slide-in-from-right duration-200 shadow-2xl overflow-y-auto">
                        <div className="p-4 border-b border-border flex justify-between items-center bg-muted/5 sticky top-0 z-10">
                            <h2 className="font-black text-lg">Community Info</h2>
                            <button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-muted/50 rounded-full">
                                <ArrowLeft size={16} className="rotate-180" />
                            </button>
                        </div>
                        <div className="p-4 flex flex-col gap-6">
                            {/* Same components as right sidebar, duplicated here for mobile view logic */}
                            <div className="space-y-4">
                                <h3 className="font-black text-sm uppercase tracking-wider text-muted-foreground">About</h3>
                                <p className="text-sm bg-muted/20 p-4 rounded-xl border border-border/50">{community.bio}</p>
                            </div>

                            <div className="space-y-4">
                                <h3 className="font-black text-sm uppercase tracking-wider text-muted-foreground">Stats</h3>
                                <div className="bg-muted/20 p-4 rounded-xl border border-border/50 flex gap-8">
                                    <div>
                                        <div className="font-black text-xl mb-1">{members?.length || community.members_count || 1}</div>
                                        <div className="text-muted-foreground text-xs uppercase font-bold">Members</div>
                                    </div>
                                </div>
                            </div>

                            {status.joined && (
                                <button onClick={handleLeave} className="w-full py-3 text-sm font-bold text-rose-500 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl transition-colors mt-4 shadow-sm border border-rose-500/20">
                                    Leave Community
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Profile Drawer Component */}
            <ProfileDrawer
                isOpen={isProfileDrawerOpen}
                onClose={() => setIsProfileDrawerOpen(false)}
                onLogout={handleLogout}
            />
        </div>
    );
};

export default CommunityDetail;

const CommentCount = ({ messageId }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let mounted = true;
        const fetchCount = async () => {
            try {
                const res = await api.get(`community/message/${messageId}/comments/`);
                if (mounted) setCount(res.data?.length || 0);
            } catch (err) { }
        };
        fetchCount();
        const interval = setInterval(fetchCount, 4000);
        return () => {
            mounted = false;
            clearInterval(interval);
        };
    }, [messageId]);

    return <span>{count} Comments</span>;
};

const CommentSection = ({ messageId, currentUser, isAdmin, isMessageOwner, canPost }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentContent, setEditCommentContent] = useState("");

    const fetchComments = async () => {
        try {
            const res = await api.get(`community/message/${messageId}/comments/`);
            setComments(res.data);
        } catch (err) {
            console.error("Failed to load comments", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        let mounted = true;
        const initFetch = async () => {
            await fetchComments();
        };
        initFetch();

        const interval = setInterval(() => {
            if (mounted) fetchComments();
        }, 3000);

        return () => {
            mounted = false;
            clearInterval(interval);
        };
    }, [messageId]);

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        try {
            await api.post(`community/message/${messageId}/comment/`, { content: newComment, message: messageId });
            setNewComment("");
            fetchComments();
        } catch (err) {
            console.error(err.response?.data);
            const errMsg = err.response?.data?.error || (err.response?.data?.message && err.response?.data?.message[0]) || "Failed to post comment";
            toast.error(errMsg);
        }
    };

    const handleDelete = async (commentId) => {
        if (!window.confirm("Delete this comment?")) return;
        try {
            await api.delete(`community/comment/${commentId}/delete/`);
            fetchComments();
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to delete comment");
        }
    };

    const handleLike = async (commentId) => {
        try {
            const res = await api.post(`community/comment/${commentId}/like/`);
            setComments(prev => prev.map(c =>
                c.id === commentId
                    ? { ...c, like_count: res.data.like_count }
                    : c
            ));
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to like comment");
        }
    };

    const handleEditCommentSubmit = async (commentId) => {
        if (!editCommentContent.trim()) return;
        try {
            await api.put(`community/comment/${commentId}/update/`, { content: editCommentContent });
            setEditingCommentId(null);
            fetchComments();
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to update comment");
        }
    };

    if (isLoading) return <div className="p-4 text-[11px] font-bold text-muted-foreground text-center uppercase tracking-widest border-t border-border/50">Loading comments...</div>;

    return (
        <div className="border-t border-border/50 pt-3 px-4 pb-4 bg-muted/5 flex flex-col gap-3 rounded-b-[16px] animate-in slide-in-from-top-2 duration-200">
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                    <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest py-3 text-center">No comments yet.</div>
                ) : (
                    comments.map(comment => {
                        const isMyComment = comment.username === currentUser.username || (currentUser.email && comment.username === currentUser.email?.split('@')[0]);
                        return (
                            <div key={comment.id} className="bg-card p-3 rounded-[12px] border border-border/40 text-sm shadow-sm flex flex-col gap-1.5 group transition-colors hover:border-border">
                                <div className="flex items-center justify-between">
                                    <div className="font-bold flex items-center gap-1.5 text-xs text-foreground">
                                        <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center uppercase text-[9px] shadow-sm">
                                            {comment.username?.substring(0, 2) || 'U'}
                                        </div>
                                        {comment.username}
                                        <span className="text-muted-foreground/60 text-[10px] font-medium ml-1">
                                            {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {/* User who posted the message can reply using like button. Other users might just see it or click and get denied by backend */}
                                        {isMessageOwner ? (
                                            <button onClick={() => handleLike(comment.id)} title="Like" className={`p-1 rounded transition-colors flex items-center gap-1 hover:bg-rose-500/10 ${comment.like_count > 0 ? "text-rose-500" : "text-muted-foreground hover:text-rose-500"}`}>
                                                <Heart size={14} className={comment.like_count > 0 ? "fill-rose-500" : ""} />
                                                <span className="text-[10px] font-black">{comment.like_count || 0}</span>
                                            </button>
                                        ) : comment.like_count > 0 ? (
                                            <span className="text-rose-500 p-1 rounded text-[10px] font-black flex items-center gap-1">
                                                <Heart size={14} className="fill-rose-500" /> {comment.like_count}
                                            </span>
                                        ) : null}

                                        {(isMyComment) && (
                                            <>
                                                <button onClick={() => { setEditingCommentId(comment.id); setEditCommentContent(comment.content); }} title="Edit Comment" className="text-muted-foreground hover:text-primary hover:bg-primary/10 p-1 rounded transition-colors">
                                                    <Edit3 size={14} />
                                                </button>
                                                <button onClick={() => handleDelete(comment.id)} title="Delete Comment" className="text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 p-1 rounded transition-colors">
                                                    <Trash size={14} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                {editingCommentId === comment.id ? (
                                    <div className="pl-[26px] pr-2 pt-1 pb-1">
                                        <textarea
                                            value={editCommentContent}
                                            onChange={(e) => setEditCommentContent(e.target.value)}
                                            className="w-full bg-background border border-border p-2 rounded-lg text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none shadow-sm"
                                            rows={2}
                                        />
                                        <div className="flex gap-2 justify-end mt-1.5">
                                            <button onClick={() => { setEditingCommentId(null); setEditCommentContent(''); }} className="px-3 py-1 rounded-full text-[10px] font-bold text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
                                            <button onClick={() => handleEditCommentSubmit(comment.id)} disabled={!editCommentContent.trim() || editCommentContent === comment.content} className="px-3 py-1 rounded-full text-[10px] font-bold bg-primary text-white hover:opacity-90 transition-opacity disabled:opacity-50">Save</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="pl-[26px] text-[13px] text-foreground/90 font-medium leading-snug">{comment.content}</div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {canPost && (
                <form onSubmit={handlePostComment} className="flex items-center gap-2 mt-1 relative">
                    <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        className="flex-1 bg-background border border-border rounded-full pl-4 pr-10 py-2.5 text-[13px] font-medium outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm"
                    />
                    <button type="submit" disabled={!newComment.trim()} className="absolute right-1.5 p-1.5 bg-primary text-white rounded-full disabled:opacity-50 hover:opacity-90 transition-opacity shadow-sm">
                        <Send size={14} className="-ml-0.5 mt-0.5" />
                    </button>
                </form>
            )}
        </div>
    );
};
