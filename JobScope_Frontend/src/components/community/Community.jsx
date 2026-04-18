import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Shield, ArrowRight, CheckCircle, Clock, Image as ImageIcon, X } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'sonner';

const Community = () => {
    const navigate = useNavigate();
    const [communities, setCommunities] = useState([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [formData, setFormData] = useState({
        name: '',
        bio: '',
        reason: '',
        logo: null
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchCommunities();

        const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://backend:8000'}/ws/notifications/`;
        let ws;
        let reconnectTimeout;

        const connectWebSocket = () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) return;

                ws = new WebSocket(`${wsUrl}?token=${token}`);

                ws.onmessage = (event) => {
                    const data = JSON.parse(event.data);
                    if (data.message) {
                        toast.success(data.message);
                        fetchCommunities();
                    }
                };

                ws.onclose = () => {
                    // Try to reconnect every 3 seconds if disconnected
                    reconnectTimeout = setTimeout(connectWebSocket, 3000);
                };
            } catch (error) {
                console.error("WebSocket setup error:", error);
            }
        };

        connectWebSocket();

        return () => {
            if (ws) {
                ws.onclose = null; // Prevent reconnect on unmount
                ws.close();
            }
            if (reconnectTimeout) clearTimeout(reconnectTimeout);
        };
    }, []);

    const fetchCommunities = async () => {
        try {
            const res = await api.get('community/');
            setCommunities(res.data);
        } catch (error) {
            console.error('Error fetching communities:', error);
            toast.error('Failed to load communities');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const submitData = new FormData();
            submitData.append('name', formData.name);
            submitData.append('bio', formData.bio);
            submitData.append('reason', formData.reason);
            if (formData.logo) {
                submitData.append('logo', formData.logo);
            }

            await api.post('community/create/', submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('Community created, waiting admin approval');
            setIsCreateModalOpen(false);
            setFormData({ name: '', bio: '', reason: '', logo: null });
        } catch (error) {
            if (error.response?.data?.name) {
                toast.error(`Name: ${error.response.data.name[0]}`);
            } else {
                toast.error(error.response?.data?.error || 'Failed to create community');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-card p-6 rounded-3xl shadow-sm border border-border">
                <div>
                    <h2 className="text-3xl font-black font-outfit tracking-tight">Communities</h2>
                    <p className="text-muted-foreground mt-1 font-medium">Connect, chat, and learn with other developers</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                    <Plus size={20} />
                    Create Community
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                </div>
            ) : communities.length === 0 ? (
                <div className="text-center py-20 bg-card rounded-3xl border border-border mt-6">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-bold mb-2">No Communities Found</h3>
                    <p className="text-muted-foreground mb-6">Be the first to create a community for your stack!</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                    {communities.map((community) => (
                        <div key={community.id} className="bg-card rounded-3xl border border-border overflow-hidden hover:border-primary/50 hover:shadow-lg transition-all group flex flex-col h-full">
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 text-primary group-hover:scale-110 transition-transform">
                                    {community.logo ? (
                                        <img src={community.logo} alt={community.name} className="w-full h-full rounded-2xl object-cover" />
                                    ) : (
                                        <Users size={24} />
                                    )}
                                </div>

                                <h3 className="text-xl font-black mb-2 flex items-center gap-2">
                                    {community.name}
                                    {community.is_approved && <CheckCircle size={16} className="text-emerald-500" />}
                                </h3>

                                <p className="text-sm text-muted-foreground font-medium mb-6 flex-1 line-clamp-3">
                                    {community.bio}
                                </p>

                                <div className="mt-auto space-y-4 pt-4 border-t border-border/50">
                                    <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
                                        <span className="flex items-center gap-1.5 bg-muted/20 px-3 py-1.5 rounded-full">
                                            <Users size={14} className="text-primary" />
                                            Active
                                        </span>
                                        {community.is_admin_only && (
                                            <span className="flex items-center gap-1.5 bg-rose-500/10 text-rose-500 px-3 py-1.5 rounded-full">
                                                <Shield size={14} />
                                                Admin-only
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => navigate(`/community/${community.id}`)}
                                        className="w-full flex items-center justify-center gap-2 bg-muted/10 hover:bg-primary hover:text-white px-4 py-3 rounded-2xl font-bold transition-all"
                                    >
                                        Enter Community
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-card w-full max-w-md rounded-3xl p-6 shadow-2xl relative border border-border/50 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black font-outfit">Create Community</h3>
                            <button onClick={() => setIsCreateModalOpen(false)} className="text-muted-foreground hover:text-foreground hover:bg-muted/10 p-2 rounded-xl transition-colors">
                                <Plus className="rotate-45" size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                            <div>
                                <label className="block text-sm font-bold mb-2">Community Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-muted/10 border border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                                    placeholder="e.g. React Kerala"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2">Bio / Description</label>
                                <textarea
                                    required
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="w-full px-4 py-3 bg-muted/10 border border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none resize-none h-24"
                                    placeholder="What is this community about?"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2">Reason for creation</label>
                                <textarea
                                    required
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    className="w-full px-4 py-3 bg-muted/10 border border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none resize-none h-24"
                                    placeholder="Why are you creating this?"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2">Community Logo (Optional)</label>
                                <div className="flex items-center gap-4">
                                    <label className="flex-1 flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border hover:border-primary rounded-xl cursor-pointer bg-muted/5 hover:bg-muted/10 transition-colors">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <ImageIcon size={24} className="text-muted-foreground mb-2" />
                                            <p className="text-xs text-muted-foreground font-medium text-center px-4 line-clamp-1">
                                                {formData.logo ? formData.logo.name : 'Click to upload logo'}
                                            </p>
                                        </div>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setFormData({ ...formData, logo: e.target.files[0] });
                                                }
                                            }}
                                        />
                                    </label>
                                    {formData.logo && (
                                        <div className="w-24 h-24 shrink-0 rounded-xl border border-border overflow-hidden bg-muted/10 relative group">
                                            <img src={URL.createObjectURL(formData.logo)} alt="Preview" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setFormData({ ...formData, logo: null });
                                                }}
                                                className="absolute top-1 right-1 bg-black/60 hover:bg-rose-500 rounded-full p-1 text-white transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-primary text-white font-bold py-4 rounded-xl mt-6 hover:opacity-90 transition-all flex justify-center items-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Submitting...
                                    </>
                                ) : 'Submit Request'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Community;
