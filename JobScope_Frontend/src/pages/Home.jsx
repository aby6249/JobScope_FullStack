import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { googleLogout } from '@react-oauth/google';
import {
    Briefcase,
    Search,
    User,
    LogOut,
    LayoutDashboard,
    Globe,
    FileText,
    Users,
    Settings,
    Bell,
    Menu,
    X,
    ChevronRight,
    ArrowRight,
    TrendingUp,
    Clock,
    MapPin,
    Sun,
    Moon,
    Sparkles
} from 'lucide-react';
import { logout, getUserDashboard, getNotifications } from '../services/api';
import ProfileDrawer from '../components/layout/ProfileDrawer';
import NotificationDrawer from '../components/layout/NotificationDrawer';
import Platforms from '../components/platforms/Platforms';
import ResumeTools from '../components/resume-tools/ResumeTools';
import Community from '../components/community/Community';
import AIAssistant from '../components/ai/AIAssistant';
import SearchRAG from '../components/search/SearchRAG';

const Home = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('user');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (e) {
            return null;
        }
    });
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
    const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
    const [dashboardData, setDashboardData] = useState({
        total_platforms: 0,
        total_resume_tools: 0,
        total_communities: 0,
        recent_activity: [],
        recent_community: []
    });
    const [isDashboardLoading, setIsDashboardLoading] = useState(true);
    const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);
    const [isSearchSticky, setIsSearchSticky] = useState(false);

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

    useEffect(() => {
        if (!user) {
            navigate('/');
        }
    }, [user, navigate]);

    useEffect(() => {
        if (user && activeTab === 'Dashboard') {
            fetchDashboard();
        }
    }, [activeTab]);

    const fetchDashboard = async () => {
        setIsDashboardLoading(true);
        try {
            const res = await getUserDashboard();
            console.log('DASHBOARD DATA:', res.data);
            setDashboardData(res.data);
        } catch (err) {
            console.error('Dashboard load failed:', err);
        } finally {
            setIsDashboardLoading(false);
        }
    };

    const fetchNotifications = async () => {
        try {
            const res = await getNotifications();
            setNotifications(res.data);
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 60000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const unseenCount = notifications.filter(n => !n.is_seen).length;

    // Handle incoming tab state (e.g., from PlatformDetail)
    useEffect(() => {
        if (location.state?.activeTab) {
            setActiveTab(location.state.activeTab);
            // Clear state after reading to avoid sticking on the tab across other navigations
            window.history.replaceState({}, document.title);
        }
    }, [location]);

    const handleLogout = async () => {
        try {
            const refresh = localStorage.getItem('refresh_token');
            if (refresh) {
                await logout({ refresh });
            }
        } catch (err) {
            console.error('Logout failed:', err);
        } finally {
            googleLogout();
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            navigate('/');
        }
    };

    if (!user) return null;

    const navItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { icon: <Search size={20} />, label: 'Discovery Search' },
        { icon: <Sparkles size={20} />, label: 'AI Assistant' },
        { icon: <Globe size={20} />, label: 'Platforms' },
        { icon: <FileText size={20} />, label: 'Resume Tools' },
        { icon: <Users size={20} />, label: 'Community' },
        { icon: <Settings size={20} />, label: 'Settings' },
    ];

    return (
        <div className="min-h-screen bg-background font-inter transition-colors duration-300 flex flex-col">
            {/* Top Navbar */}
            <header className="h-20 bg-card/70 backdrop-blur-lg border-b border-border flex items-center justify-between px-6 sticky top-0 z-50 gap-4 w-full">
                {/* Left: Menu & Logo */}
                <div className="flex items-center gap-4 lg:w-72">
                    <button onClick={() => setIsSidebarOpen(true)} className={`p-2 rounded-xl bg-muted/10 border border-border text-foreground transition-all lg:hidden ${isSidebarOpen ? 'hidden' : 'block'}`}>
                        <Menu size={20} />
                    </button>

                    <Link to="/home" className="flex items-center gap-2 group">
                        <div className="bg-primary p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                            <Briefcase className="text-white" size={20} />
                        </div>
                        <span className="text-xl font-black font-outfit tracking-tighter"><span className="text-primary">Job</span>Scope</span>
                    </Link>
                </div>

                {/* Center: Search Bar (Pill) - Discovery Trigger */}
                <div className="flex-1 flex justify-center max-w-2xl px-4 relative">
                    <div
                        onMouseEnter={() => setIsSearchOverlayOpen(true)}
                        onMouseLeave={() => {
                            if (!isSearchSticky) setIsSearchOverlayOpen(false);
                        }}
                        className="w-full hidden md:block relative"
                    >
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsSearchSticky(!isSearchSticky);
                                setIsSearchOverlayOpen(true);
                            }}
                            className={`w-full pl-12 pr-4 py-2.5 bg-muted/10 border rounded-full transition-all text-sm font-medium flex items-center cursor-pointer group ${isSearchSticky || isSearchOverlayOpen ? 'border-primary/50 bg-muted/20' : 'border-border hover:bg-muted/20'}`}
                        >
                            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${isSearchSticky || isSearchOverlayOpen ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`} size={18} />
                            <span className={isSearchSticky || isSearchOverlayOpen ? 'text-foreground' : 'text-muted-foreground'}>Search platforms, tools, communities...</span>
                        </div>

                        {/* Search Discovery Overlay */}
                        {isSearchOverlayOpen && (
                            <div 
                                className="absolute top-full left-0 right-0 mt-3 p-6 bg-card border border-border rounded-[2rem] shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 z-[60]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-start gap-6">
                                    <div className="w-20 h-20 bg-primary/10 rounded-[1.5rem] flex items-center justify-center shrink-0">
                                        <Sparkles className="text-primary" size={32} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-lg font-black font-outfit">AI Discovery Portal</h3>
                                            {isSearchSticky && (
                                                <button 
                                                    onClick={() => {
                                                        setIsSearchSticky(false);
                                                        setIsSearchOverlayOpen(false);
                                                    }}
                                                    className="p-1 hover:bg-muted rounded-lg transition-colors"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground font-medium mb-6 leading-relaxed">
                                            Find exactly what you need with our <span className="text-primary font-bold">RAG-powered discovery search</span>. Platforms, tools, and developer communities tailored for you.
                                        </p>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                console.log('Switching to Discovery Search');
                                                setActiveTab('Discovery Search');
                                                setIsSearchOverlayOpen(false);
                                                setIsSearchSticky(false);
                                            }}
                                            className="px-6 py-3 bg-primary text-white rounded-xl font-black text-xs hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center gap-2 group/btn"
                                        >
                                            Start Searching <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-4">
                    {/* Mobile Search Icon */}
                    <button className="md:hidden p-2 rounded-xl bg-muted/10 border border-border text-muted-foreground transition-all">
                        <Search size={20} />
                    </button>

                    <button
                        onClick={() => setIsNotificationDrawerOpen(true)}
                        className="hidden sm:flex p-2.5 rounded-xl bg-muted/10 hover:bg-muted/20 border border-border text-foreground transition-all relative group"
                    >
                        <Bell size={20} className="group-hover:animate-swing" />
                        {unseenCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-card animate-bounce">
                                {unseenCount}
                            </span>
                        )}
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
                            <span className="text-sm font-bold hidden md:block">{user?.username || user?.email?.split('@')[0] || 'User'}</span>
                            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                                <User className="text-white" size={18} />
                            </div>
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex flex-1">
                {/* Left Sidebar */}
                <aside className={`fixed inset-y-0 left-0 lg:sticky lg:top-20 z-50 w-72 bg-card border-r border-border transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 h-[calc(100vh-5rem)] shrink-0`}>
                    <div className="flex flex-col h-full">
                        {/* Sidebar Toggle (Mobile only) */}
                        <div className="p-6 lg:hidden flex items-center justify-end">
                            <button onClick={() => setIsSidebarOpen(false)} className="p-2 rounded-lg hover:bg-muted/10">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Sidebar Nav */}
                        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                            {navItems.map((item, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveTab(item.label)}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${activeTab === item.label ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-muted/10 hover:text-foreground'}`}
                                >
                                    <div className="flex items-center gap-3">
                                        {item.icon}
                                        <span className="font-bold text-sm tracking-tight">{item.label}</span>
                                    </div>
                                    {activeTab === item.label && <ChevronRight size={16} />}
                                </button>
                            ))}
                        </nav>

                        {/* Sidebar Footer Removed */}
                    </div>
                </aside>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0">


                    {/* Main Content */}
                    <main className="flex-1 p-6 sm:p-10">
                        <div className="max-w-6xl mx-auto space-y-10">
                            {activeTab === 'Dashboard' ? (
                                <>
                                    {/* Welcome Banner */}
                                    <section className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 sm:p-12 text-white shadow-2xl">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                                        <div className="relative z-10">
                                            <h1 className="text-4xl sm:text-5xl font-black font-outfit tracking-tight mb-4">
                                                Welcome, <br />
                                                <span className="text-primary">{user.username || 'Developer'}!</span>
                                            </h1>
                                            <p className="text-lg text-slate-400 font-medium max-w-lg leading-relaxed mb-6">
                                                Your personal <span className="text-primary font-bold">AI career assistant</span> is ready. Let's optimize your job search journey.
                                            </p>
                                            <div className="mt-8 flex flex-wrap gap-4">
                                                <button onClick={() => setActiveTab('AI Assistant')} className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-black text-sm hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-purple-500/30 flex items-center gap-2 group">
                                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                                    <span className="relative z-10 flex items-center gap-2">
                                                        <Sparkles className="w-4 h-4" /> Start AI Analysis
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Stats Grid */}
                                    <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {[
                                            { label: 'Platforms', value: dashboardData.total_platforms, change: '+', icon: <Globe className="text-blue-500" /> },
                                            { label: 'Resume Tools', value: dashboardData.total_resume_tools, change: '+', icon: <FileText className="text-emerald-500" /> },
                                            { label: 'Community', value: dashboardData.total_communities, change: '+', icon: <Users className="text-purple-500" /> },
                                        ].map((stat, i) => (
                                            <div key={i} className="p-6 rounded-3xl bg-card border border-border hover:border-primary/50 transition-all shadow-sm group">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="p-3 rounded-2xl bg-muted/10 group-hover:scale-110 transition-transform">
                                                        {stat.icon}
                                                    </div>
                                                    <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg italic">{stat.change}</span>
                                                </div>
                                                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                                                <p className="text-3xl font-black mt-1">{isDashboardLoading ? '...' : stat.value}</p>
                                            </div>
                                        ))}
                                    </section>

                                    {/* Recent Items Grid */}
                                    <div className="grid lg:grid-cols-2 gap-10">
                                        <section>
                                            <div className="flex items-center justify-between mb-6">
                                                <h2 className="text-2xl font-black tracking-tight">Recent Activity</h2>
                                                <button className="text-sm font-black text-primary hover:underline">View All</button>
                                            </div>
                                            <div className="space-y-4">
                                                {dashboardData.recent_activity?.length > 0 ? dashboardData.recent_activity.slice(0, 5).map((item, i) => (
                                                    <div
                                                        key={i}
                                                        onClick={() => navigate(item.type === 'platform' ? `/platform/${item.id}` : `/resume-tool/${item.id}`)}
                                                        className="flex items-center gap-4 p-4 rounded-2xl bg-card border border-border hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group"
                                                    >
                                                        <div className="w-12 h-12 rounded-xl bg-muted/10 flex items-center justify-center overflow-hidden border border-border">
                                                            {item.logo ? (
                                                                <img src={item.logo} alt={item.name} className="w-full h-full object-contain p-1" />
                                                            ) : (
                                                                item.type === 'platform' ? <Globe className="text-blue-500" size={20} /> : <FileText className="text-emerald-500" size={20} />
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-bold group-hover:text-primary transition-colors">{item.name}</p>
                                                            <p className="text-xs text-muted-foreground font-medium italic">
                                                                {item.type === 'platform' ? 'Visited Platform' : 'Used Resume Tool'}
                                                            </p>
                                                        </div>
                                                        <ChevronRight className="text-muted-foreground group-hover:translate-x-1 transition-transform" size={16} />
                                                    </div>
                                                )) : (
                                                    <div className="py-10 text-center border-2 border-dashed border-border rounded-3xl opacity-50">
                                                        <p className="text-sm font-bold italic">No recent activity</p>
                                                    </div>
                                                )}
                                            </div>
                                        </section>

                                        <section>
                                            <div className="flex items-center justify-between mb-6">
                                                <h2 className="text-2xl font-black tracking-tight">Recent Community</h2>
                                                <button onClick={() => setActiveTab('Community')} className="text-sm font-black text-primary hover:underline">Explore</button>
                                            </div>
                                            <div className="space-y-4">
                                                {dashboardData.recent_community?.length > 0 ? dashboardData.recent_community.slice(0, 5).map((community, i) => (
                                                    <div
                                                        key={i}
                                                        onClick={() => navigate(`/community/${community.id}`)}
                                                        className="p-5 rounded-3xl bg-card border border-border hover:border-primary/30 shadow-sm transition-all cursor-pointer group flex items-start gap-4"
                                                    >
                                                        <div className="w-14 h-14 rounded-2xl bg-muted/10 flex items-center justify-center overflow-hidden flex-shrink-0 border border-border group-hover:scale-105 transition-transform">
                                                            {community.logo ? (
                                                                <img src={community.logo} alt={community.name} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <Users className="text-purple-500" size={24} />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="font-black text-base group-hover:text-primary transition-colors truncate">{community.name}</h4>
                                                            <p className="text-xs font-bold text-muted-foreground mb-3 italic">Verified Community</p>
                                                            <span className="text-[10px] font-black text-purple-500 bg-purple-500/10 px-3 py-1.5 rounded-full flex items-center gap-1 w-fit uppercase">
                                                                <Users size={12} />
                                                                Active Member
                                                            </span>
                                                        </div>
                                                    </div>
                                                )) : (
                                                    <div className="py-10 text-center border-2 border-dashed border-border rounded-3xl opacity-50">
                                                        <p className="text-sm font-bold italic">No recent communities</p>
                                                    </div>
                                                )}
                                            </div>
                                        </section>
                                    </div>
                                </>
                            ) : activeTab === 'Platforms' ? (
                                <Platforms />
                            ) : activeTab === 'Resume Tools' ? (
                                <ResumeTools />
                            ) : activeTab === 'Community' ? (
                                <Community />
                            ) : activeTab === 'AI Assistant' ? (
                                <AIAssistant />
                            ) : activeTab === 'Discovery Search' ? (
                                <SearchRAG />
                            ) : (
                                <div className="flex flex-col items-center justify-center min-h-[400px] opacity-20">
                                    <h2 className="text-4xl font-black italic">{activeTab} Coming Soon</h2>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <footer className="mt-20 pt-10 border-t border-border">
                            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <Briefcase className="text-primary" size={20} />
                                    <span className="font-black font-outfit tracking-tighter text-lg">JobScope</span>
                                </div>
                                <div className="flex items-center gap-8 text-sm font-bold text-muted-foreground">
                                    <a href="#" className="hover:text-primary transition-colors">Help Center</a>
                                    <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
                                    <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
                                </div>
                                <p className="text-xs font-bold text-muted-foreground/60 italic">
                                    &copy; {new Date().getFullYear()} JobScope Inc. All rights reserved.
                                </p>
                            </div>
                        </footer>
                    </main>
                </div>
            </div>

            {/* Profile Drawer Component */}
            <ProfileDrawer
                isOpen={isProfileDrawerOpen}
                onClose={() => setIsProfileDrawerOpen(false)}
                onLogout={handleLogout}
            />

            {/* Notification Drawer Component */}
            <NotificationDrawer
                isOpen={isNotificationDrawerOpen}
                onClose={() => {
                    setIsNotificationDrawerOpen(false);
                    fetchNotifications();
                }}
            />
        </div>
    );
};

export default Home;
