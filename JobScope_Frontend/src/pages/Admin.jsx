import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { googleLogout } from '@react-oauth/google';
import { Shield, Users, LogOut, Activity, Database, Settings, Globe, FileText, Loader2, Calendar, MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { logout } from '../services/api';
import api from '../services/api';
import { toast } from 'sonner';
import AdminUsers from '../components/admin/AdminUsers.jsx';
import AdminPlatforms from '../components/admin/AdminPlatforms.jsx';
import AdminResumeTools from '../components/admin/AdminResumeTools.jsx';
import AdminCommunities from '../components/admin/AdminCommunities.jsx';

const Admin = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');

    useEffect(() => {
        if (!user || (!user.is_superuser && !user.is_staff)) {
            navigate('/login');
        } else {
            fetchDashboardData();
        }
    }, [navigate]);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (!token) return;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.exp) {
                const timeUntilExpiry = (payload.exp * 1000) - Date.now();
                if (timeUntilExpiry <= 0) {
                    // Force synchronous cleanup if token is already stale on load
                    localStorage.removeItem('user');
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    navigate('/login?expired=true');
                } else {
                    const timer = setTimeout(() => {
                        toast.error("Session expired. Automatically logging you out...", { duration: 5000 });
                        localStorage.removeItem('user');
                        localStorage.removeItem('access_token');
                        localStorage.removeItem('refresh_token');
                        navigate('/login?expired=true');
                    }, timeUntilExpiry);
                    return () => clearTimeout(timer);
                }
            }
        } catch (e) {
            console.error("Invalid token format");
        }
    }, [navigate]);

    const fetchDashboardData = async () => {
        try {
            const res = await api.get('admin/dashboard/');
            setDashboardData(res.data);
        } catch (err) {
            console.error('Failed to fetch admin dashboard', err);
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    // Live WebSockets for Admin Master Hub
    useEffect(() => {
        if (!user || (!user.is_superuser && !user.is_staff)) return;

        const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://backend:8000'}/ws/notifications/`;
        let ws;
        let reconnectTimeout;

        const connectAdminWS = () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) return;

                ws = new WebSocket(`${wsUrl}?token=${token}`);

                ws.onmessage = (event) => {
                    const data = JSON.parse(event.data);
                    if (data.message) {
                        // Resync dashboard counts anytime the system broadcasts a community change!
                        fetchDashboardData();
                    }
                };

                ws.onclose = () => {
                    reconnectTimeout = setTimeout(connectAdminWS, 3000);
                };
            } catch (err) {
                console.error("Admin WS connect error:", err);
            }
        };

        connectAdminWS();

        return () => {
            if (ws) {
                ws.onclose = null;
                ws.close();
            }
            if (reconnectTimeout) clearTimeout(reconnectTimeout);
        };
    }, [user]);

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
            navigate('/login');
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-inter flex">
            {/* Sidebar */}
            <aside className="w-64 border-r border-slate-800 bg-slate-900 hidden md:flex flex-col">
                <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                    <div className="bg-rose-500/20 p-2 rounded-xl border border-rose-500/30 text-rose-500">
                        <Shield size={24} />
                    </div>
                    <span className="text-xl font-black font-outfit tracking-tighter text-white">
                        <span className="text-rose-500">Admin</span>Panel
                    </span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${activeTab === 'dashboard' ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/20 border-transparent' : 'border-transparent hover:bg-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                    >
                        <Activity size={18} /> Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${activeTab === 'users' ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/20 border-transparent' : 'border-transparent hover:bg-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                    >
                        <Users size={18} /> Manage Users
                    </button>
                    <button
                        onClick={() => setActiveTab('platforms')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${activeTab === 'platforms' ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/20 border-transparent' : 'border-transparent hover:bg-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                    >
                        <Globe size={18} /> Manage Platforms
                    </button>
                    <button
                        onClick={() => setActiveTab('resumes')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${activeTab === 'resumes' ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/20 border-transparent' : 'border-transparent hover:bg-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                    >
                        <FileText size={18} /> Manage Resume Sites
                    </button>
                    <button
                        onClick={() => setActiveTab('communities')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${activeTab === 'communities' ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/20 border-transparent' : 'border-transparent hover:bg-slate-800 text-slate-400 hover:text-white hover:border-slate-700'}`}
                    >
                        <Users size={18} /> Manage Communities
                    </button>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-sm transition-all"
                    >
                        <LogOut size={16} /> Secure Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="h-20 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-8 shrink-0">
                    <h1 className="text-xl font-black text-white flex items-center gap-2"><Activity size={20} className="text-rose-500" /> System Overview</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-slate-400 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 flex items-center gap-2">
                            Logged in as <span className="text-rose-500 px-2 py-0.5 bg-rose-500/10 rounded-md border border-rose-500/20">{user.email}</span>
                        </span>
                        <button onClick={handleLogout} className="md:hidden p-2 bg-slate-800 rounded-lg text-slate-400"><LogOut size={18} /></button>
                    </div>
                </header>

                <div className="flex-1 p-8 overflow-y-auto w-full max-w-6xl mx-auto">
                    {activeTab === 'users' ? (
                        <AdminUsers />
                    ) : activeTab === 'platforms' ? (
                        <AdminPlatforms />
                    ) : activeTab === 'resumes' ? (
                        <AdminResumeTools />
                    ) : activeTab === 'communities' ? (
                        <AdminCommunities />
                    ) : loading ? (
                        <div className="flex flex-col items-center justify-center h-full gap-4 text-rose-500">
                            <Loader2 className="animate-spin" size={40} />
                            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Fetching secure payload...</p>
                        </div>
                    ) : dashboardData ? (
                        <div className="animate-fade-in space-y-8">
                            <h2 className="text-lg font-bold text-slate-300">Live Statistics</h2>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-rose-500/50 transition-colors col-span-2 md:col-span-1">
                                    <Users className="text-indigo-400 mb-3" size={24} />
                                    <h3 className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-1">Total Users</h3>
                                    <p className="text-3xl font-black text-white">{dashboardData.total_users || 0}</p>
                                </div>

                                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-rose-500/50 transition-colors">
                                    <Globe className="text-emerald-400 mb-3" size={24} />
                                    <h3 className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-1">Platforms</h3>
                                    <p className="text-3xl font-black text-white">{dashboardData.total_platforms || 0}</p>
                                </div>

                                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-rose-500/50 transition-colors">
                                    <FileText className="text-blue-400 mb-3" size={24} />
                                    <h3 className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-1">Res. Tools</h3>
                                    <p className="text-3xl font-black text-white">{dashboardData.total_resume_tools || 0}</p>
                                </div>

                                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-rose-500/50 transition-colors">
                                    <Database className="text-purple-400 mb-3" size={24} />
                                    <h3 className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-1">Communities</h3>
                                    <p className="text-3xl font-black text-white">{dashboardData.total_communities || 0}</p>
                                </div>

                                <div className="bg-slate-900 border border-rose-500/30 p-5 rounded-2xl relative overflow-hidden group hover:border-rose-500 transition-colors">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/20 rounded-full blur-[40px] -mr-10 -mt-10"></div>
                                    <Activity className="text-rose-400 mb-3" size={24} />
                                    <h3 className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mb-1">Pending Comms</h3>
                                    <p className="text-3xl font-black text-rose-400">{dashboardData.pending_communities || 0}</p>
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-8">
                                <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-800">
                                    <h2 className="text-xl font-black text-white flex items-center gap-2">
                                        <Users size={20} className="text-rose-500" /> Recent User Registrations
                                    </h2>
                                    <span className="text-xs font-bold bg-slate-800 text-slate-400 px-3 py-1 rounded-lg">Last 5 Signups</span>
                                </div>

                                {dashboardData.recent_users && dashboardData.recent_users.length > 0 ? (
                                    <div className="space-y-3">
                                        {dashboardData.recent_users
                                            .filter(u => !(u.username?.toLowerCase() === 'admin' || u.email?.toLowerCase().includes('admin')))
                                            .map((u) => (
                                                <div key={u.id} className="flex items-center justify-between p-4 bg-slate-800/30 border border-slate-800 rounded-2xl hover:bg-slate-800/50 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black uppercase text-sm border border-indigo-500/30">
                                                            {u.username ? u.username.charAt(0) : 'U'}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-white text-sm">{u.username || 'Unknown User'}</p>
                                                            <p className="text-xs font-medium text-slate-400">{u.email}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700/50">
                                                        <Calendar size={14} />
                                                        {new Date(u.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                ) : (
                                    <div className="py-12 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-2xl">
                                        <Users size={40} className="mb-3 opacity-20" />
                                        <p className="font-bold">No recent users found.</p>
                                    </div>
                                )}
                            </div>

                            {/* Recent Communities Block */}
                            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-8">
                                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                                    <h2 className="text-xl font-black text-white flex items-center gap-2">
                                        <MessageSquare size={20} className="text-emerald-500" /> Recent Communities
                                    </h2>
                                    <span className="text-xs font-bold bg-slate-800 text-slate-400 px-3 py-1 rounded-lg">Latest Hubs</span>
                                </div>

                                {dashboardData.recent_communities && dashboardData.recent_communities.length > 0 ? (
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {dashboardData.recent_communities.map((c) => (
                                            <div key={c.id} className="group relative p-5 bg-gradient-to-br from-slate-800/40 to-slate-800/10 border border-slate-800 border-l-4 border-l-emerald-500 rounded-2xl hover:border-emerald-500/50 transition-all shadow-md">
                                                <div className="flex items-start justify-between mb-4">
                                                    <h3 className="font-black text-white text-base group-hover:text-emerald-400 transition-colors line-clamp-1">{c.name}</h3>
                                                    {c.is_approved ? (
                                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded-md border border-emerald-500/20 shadow-sm shrink-0">
                                                            <CheckCircle2 size={12} />
                                                            <span className="text-[9px] font-black uppercase tracking-wider">Live</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-500/10 text-amber-500 rounded-md border border-amber-500/20 shadow-sm shrink-0">
                                                            <Clock size={12} />
                                                            <span className="text-[9px] font-black uppercase tracking-wider">Pending</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center justify-between text-xs font-bold">
                                                    <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                                                        <Calendar size={13} className="text-slate-600" />
                                                        {new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                    </span>
                                                    <span className="text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700/50">
                                                        Creator: {c.created_by?.username || c.created_by || c.creator_username || dashboardData.recent_users?.find(u => u.id === (c.created_by_id || c.created_by))?.username || c.created_by_id || 'Unknown'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-12 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-2xl">
                                        <MessageSquare size={40} className="mb-3 opacity-20" />
                                        <p className="font-bold">No recent communities created.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>
            </main>
        </div>
    );
};

export default Admin;
