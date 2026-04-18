import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Clock, Check, X, Building, Info, FileText, LayoutDashboard, Search, Eye, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'sonner';

const AdminCommunities = () => {
    const [approved, setApproved] = useState([]);
    const [pending, setPending] = useState([]);
    const [archived, setArchived] = useState([]);
    const [loading, setLoading] = useState(true);

    // Manage tabs: 'pending', 'approved', 'archived'
    const [activeTab, setActiveTab] = useState('pending');

    // detail view
    const [view, setView] = useState('list');
    const [selectedCommunity, setSelectedCommunity] = useState(null);

    useEffect(() => {
        if (view === 'list') {
            fetchCommunities();
        }
    }, [view]);

    const fetchCommunities = async () => {
        setLoading(true);
        try {
            const [approvedRes, pendingRes, archivedRes] = await Promise.all([
                api.get('admin/communities/').catch(() => ({ data: [] })),
                api.get('admin/communities/pending/').catch(() => ({ data: [] })),
                api.get('admin/communities/archived/').catch(() => ({ data: [] }))
            ]);

            setApproved(approvedRes.data || []);
            setPending(pendingRes.data || []);
            setArchived(archivedRes.data || []);
        } catch (error) {
            console.error('Failed to fetch communities', error);
            toast.error('Failed to load communities directory');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id, name, e) => {
        if (e) e.stopPropagation();
        try {
            await api.post(`community/${id}/approve/`);
            toast.success(`${name} has been approved and is now live!`);

            if (view === 'detail') setView('list');
            else fetchCommunities();
        } catch (error) {
            console.error('Approval failed', error);
            toast.error('Failed to approve community');
        }
    };

    const handleReject = async (id, name, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(`Are you sure you want to reject the creation of ${name}?`)) return;
        try {
            await api.delete(`community/${id}/reject/`);
            toast.success(`${name} has been rejected.`);

            if (view === 'detail') setView('list');
            else fetchCommunities();
        } catch (error) {
            console.error('Rejection failed', error);
            toast.error('Failed to reject community');
        }
    };

    const handleArchive = async (id, name, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(`Move ${name} to the archives? This hides it from users.`)) return;
        try {
            await api.patch(`admin/communities/${id}/delete/`);
            toast.success(`${name} has been archived.`);
            if (view === 'detail') setView('list');
            else fetchCommunities();
        } catch (error) {
            toast.error('Failed to archive community');
        }
    };

    const handleRestore = async (id, name, e) => {
        if (e) e.stopPropagation();
        try {
            await api.patch(`admin/communities/${id}/restore/`);
            toast.success(`${name} restored to Live Ecosystem!`);
            if (view === 'detail') setView('list');
            else fetchCommunities();
        } catch (error) {
            toast.error('Failed to restore community');
        }
    };

    const openDetails = (comm) => {
        setSelectedCommunity(comm);
        setView('detail');
    };

    // Render Logic
    if (view === 'detail') {
        const c = selectedCommunity;
        if (!c) return null;

        return (
            <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
                <button
                    onClick={() => setView('list')}
                    className="mb-8 flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl"
                >
                    <ArrowLeftIcon /> Back to Communities
                </button>

                <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-8 md:p-10 shadow-2xl relative overflow-hidden">
                    {c.is_approved ? (
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-[60px] pointer-events-none -mr-10 -mt-10"></div>
                    ) : (
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-[60px] pointer-events-none -mr-10 -mt-10"></div>
                    )}

                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-32 h-32 bg-slate-950 rounded-3xl flex items-center justify-center border-2 border-slate-800 shrink-0 overflow-hidden text-4xl font-black text-slate-600 shadow-inner">
                            {c.logo ? (
                                <img src={c.logo} alt={c.name} className="w-full h-full object-cover" />
                            ) : c.name ? c.name.charAt(0).toUpperCase() : 'C'}
                        </div>

                        <div className="flex-1 w-full space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h1 className="text-3xl font-black text-white">{c.name}</h1>
                                    <p className="text-sm font-bold text-slate-400 mt-1 flex items-center gap-2">
                                        Requested by Username: <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">{c.created_by_username || 'System'}</span>
                                    </p>
                                </div>
                                <div>
                                    {c.is_approved ? (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-500 font-bold text-xs rounded-xl border border-emerald-500/20">
                                            <CheckCircle size={14} /> ACTIVE PLATFORM
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 text-amber-500 font-bold text-xs rounded-xl border border-amber-500/20">
                                            <Clock size={14} /> PENDING REVIEW
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="bg-slate-950/50 border border-slate-800 p-5 rounded-2xl">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5"><Info size={12} /> Community Bio</h3>
                                    <p className="text-slate-300 text-sm leading-relaxed">{c.bio || 'No bio provided.'}</p>
                                </div>
                                <div className="bg-slate-950/50 border border-slate-800 p-5 rounded-2xl">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5"><FileText size={12} /> Creation Reason</h3>
                                    <p className="text-slate-300 text-sm leading-relaxed">{c.reason || 'No specific reasoning provided.'}</p>
                                </div>
                            </div>

                            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <span className="text-xs font-bold text-slate-500 block mb-1">Administrative Actions</span>
                                    <span className="text-xs font-medium text-slate-400">Notifying user immediately upon resolution.</span>
                                </div>
                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    {activeTab === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => handleApprove(c.id, c.name)}
                                                className="flex-1 sm:flex-none border border-emerald-500 hover:bg-emerald-500 text-emerald-500 hover:text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                                            >
                                                <Check size={16} strokeWidth={3} /> APPROVE
                                            </button>
                                            <button
                                                onClick={() => handleReject(c.id, c.name)}
                                                className="flex-1 sm:flex-none border border-rose-500 hover:bg-rose-500 text-rose-500 hover:text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                                            >
                                                <X size={16} strokeWidth={3} /> REJECT
                                            </button>
                                        </>
                                    )}
                                    {activeTab === 'approved' && (
                                        <button
                                            onClick={() => handleArchive(c.id, c.name)}
                                            className="flex-1 sm:flex-none border border-amber-500 hover:bg-amber-500 text-amber-500 hover:text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                                        >
                                            <X size={16} strokeWidth={3} /> ARCHIVE
                                        </button>
                                    )}
                                    {activeTab === 'archived' && (
                                        <button
                                            onClick={() => handleRestore(c.id, c.name)}
                                            className="flex-1 sm:flex-none border border-blue-500 hover:bg-blue-500 text-blue-500 hover:text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                                        >
                                            <CheckCircle size={16} strokeWidth={3} /> RESTORE
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto pb-12 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h2 className="text-3xl font-black text-white flex items-center gap-3 tracking-tight">
                        <span className="p-2.5 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20">
                            <Users size={28} />
                        </span>
                        Manage Communities
                    </h2>
                    <p className="text-slate-400 font-medium text-sm mt-3 max-w-md">Review user requests, moderate platforms, and scale your job portal.</p>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 mb-8 bg-slate-900 border border-slate-800 p-2 rounded-2xl overflow-x-auto custom-scrollbar shadow-inner">
                <button
                    onClick={() => setActiveTab('pending')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex-1 justify-center ${activeTab === 'pending' ? 'bg-amber-500 text-slate-950 shadow-md scale-[1.01]' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                >
                    <Clock size={16} /> Pending Requests ({pending.length})
                </button>
                <button
                    onClick={() => setActiveTab('approved')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex-1 justify-center ${activeTab === 'approved' ? 'bg-emerald-500 text-slate-950 shadow-md scale-[1.01]' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                >
                    <CheckCircle size={16} /> Approved & Live ({approved.length})
                </button>
                <button
                    onClick={() => setActiveTab('archived')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex-1 justify-center ${activeTab === 'archived' ? 'bg-amber-500 text-slate-950 shadow-md scale-[1.01]' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                >
                    <XCircle size={16} /> Archived Vault ({archived.length})
                </button>
            </div>

            {/* Tab content */}
            {loading ? (
                <div className="py-24 flex justify-center"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
            ) : activeTab === 'pending' ? (
                <div className="space-y-4">
                    {pending.length > 0 ? pending.map(c => (
                        <CommunityStrap key={c.id} community={c} onOpen={() => openDetails(c)} onApprove={(e) => handleApprove(c.id, c.name, e)} onReject={(e) => handleReject(c.id, c.name, e)} type="pending" />
                    )) : (
                        <EmptyState icon={<CheckCircle size={40} />} text="Inbox Zero" subtext="There are no pending community requests requiring your attention." color="text-amber-500" />
                    )}
                </div>
            ) : activeTab === 'approved' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {approved.length > 0 ? approved.map(c => (
                        <CommunityStrap key={c.id} community={c} onOpen={() => openDetails(c)} onAction={(e) => handleArchive(c.id, c.name, e)} type="approved" />
                    )) : (
                        <div className="col-span-full"><EmptyState icon={<Building size={40} />} text="No Live Communities" subtext="You haven't approved any communities yet." color="text-emerald-500" /></div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {archived.length > 0 ? archived.map(c => (
                        <CommunityStrap key={c.id} community={c} onOpen={() => openDetails(c)} onAction={(e) => handleRestore(c.id, c.name, e)} type="archived" />
                    )) : (
                        <div className="col-span-full"><EmptyState icon={<XCircle size={40} />} text="Vault Empty" subtext="No communities have been moved to the archives yet." color="text-amber-500" /></div>
                    )}
                </div>
            )}
        </div>
    );
};

// Sub-components
const CommunityStrap = ({ community, onOpen, onApprove, onReject, onAction, type }) => {
    return (
        <div
            onClick={onOpen}
            className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all hover:bg-slate-800/50 hover:shadow-lg hover:shadow-indigo-500/5"
        >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-black shrink-0 border ${type === 'pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 group-hover:bg-amber-500/20' : type === 'archived' ? 'bg-slate-800 border-slate-700 text-slate-500 group-hover:bg-slate-700' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 group-hover:bg-emerald-500/20'} transition-colors`}>
                    {community.name ? community.name.charAt(0).toUpperCase() : 'C'}
                </div>
                <div>
                    <h3 className={`font-black text-lg leading-tight transition-colors ${type === 'archived' ? 'text-slate-400 group-hover:text-slate-300' : 'text-white group-hover:text-indigo-400'}`}>{community.name}</h3>
                    <p className="text-sm font-medium text-slate-400 truncate max-w-sm mt-0.5">By {community.created_by_username || 'Unknown'} • {new Date(community.created_at || Date.now()).toLocaleDateString()}</p>
                </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
                {type === 'pending' ? (
                    <>
                        <button onClick={onApprove} className="flex-1 sm:flex-none h-10 w-auto sm:w-12 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white rounded-lg flex items-center justify-center transition-all border border-emerald-500/20 hover:border-emerald-500" title="Approve immediately">
                            <Check size={18} strokeWidth={3} />
                        </button>
                        <button onClick={onReject} className="flex-1 sm:flex-none h-10 w-auto sm:w-12 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-lg flex items-center justify-center transition-all border border-rose-500/20 hover:border-rose-500" title="Reject and Delete">
                            <X size={18} strokeWidth={3} />
                        </button>
                    </>
                ) : type === 'approved' ? (
                    <button onClick={onAction} className="flex-1 sm:flex-none h-10 w-auto px-4 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white font-bold text-xs rounded-lg flex items-center justify-center transition-all" title="Archive Community">
                        ARCHIVE
                    </button>
                ) : (
                    <button onClick={onAction} className="flex-1 sm:flex-none h-10 w-auto px-4 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white font-bold text-xs rounded-lg flex items-center justify-center transition-all" title="Restore Community">
                        RESTORE
                    </button>
                )}
            </div>
        </div>
    );
};

const EmptyState = ({ icon, text, subtext, color }) => (
    <div className="py-20 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/30">
        <div className={`mb-4 opacity-50 ${color}`}>{icon}</div>
        <h3 className="text-xl font-black text-slate-300 mb-1">{text}</h3>
        <p className="text-sm text-slate-500 font-medium max-w-sm">{subtext}</p>
    </div>
);

const ArrowLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
);

export default AdminCommunities;
