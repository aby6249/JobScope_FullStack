import React, { useState, useEffect } from 'react';
import { Globe, Search, Plus, ArrowLeft, Eye, Edit2, Trash2, ExternalLink, Star, StarHalf, MessageSquare, Loader2, Image as ImageIcon } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'sonner';

const AdminPlatforms = () => {
    const [platforms, setPlatforms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    // View Management: 'list', 'detail', 'create', 'edit'
    const [view, setView] = useState('list');
    const [selectedPlatformId, setSelectedPlatformId] = useState(null);
    const [platformData, setPlatformData] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // Form States
    const [formState, setFormState] = useState({ name: '', website_url: '', description: '' });
    const [logoFile, setLogoFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (view === 'list') {
            fetchPlatforms();
        }
    }, [view]);

    const fetchPlatforms = async () => {
        setLoading(true);
        try {
            const response = await api.get('admin/platforms/');
            setPlatforms(response.data);
        } catch (error) {
            console.error('Failed to fetch platforms', error);
            toast.error('Failed to load platforms');
        } finally {
            setLoading(false);
        }
    };

    const fetchPlatformDetails = async (id) => {
        setDetailsLoading(true);
        try {
            const response = await api.get(`admin/platforms/${id}/`);
            setPlatformData(response.data);
        } catch (error) {
            console.error('Failed to fetch platform details', error);
            toast.error('Failed to load platform details');
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleViewDetails = (id) => {
        setSelectedPlatformId(id);
        setView('detail');
        fetchPlatformDetails(id);
    };

    const handleInitiateCreate = () => {
        setFormState({ name: '', website_url: '', description: '' });
        setLogoFile(null);
        setView('create');
    };

    const handleInitiateEdit = () => {
        setFormState({
            name: platformData.name || '',
            website_url: platformData.website_url || '',
            description: platformData.description || ''
        });
        setLogoFile(null);
        setView('edit');
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to permanently delete this platform? This cannot be undone.")) return;
        try {
            await api.delete(`admin/platforms/${id}/delete/`);
            toast.success("Platform deleted successfully");
            if (view === 'list') {
                fetchPlatforms();
            } else {
                setView('list');
            }
        } catch (error) {
            console.error('Failed to delete platform', error);
            toast.error('Failed to delete platform');
        }
    };

    const handleSaveForm = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('name', formState.name);
        formData.append('website_url', formState.website_url);
        formData.append('description', formState.description);

        if (logoFile) {
            formData.append('logo', logoFile);
        }

        try {
            if (view === 'create') {
                await api.post('admin/platforms/create/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Platform created successfully!');
                setView('list');
            } else if (view === 'edit') {
                await api.put(`admin/platforms/${selectedPlatformId}/update/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Platform updated successfully!');
                setView('detail');
                fetchPlatformDetails(selectedPlatformId);
            }
        } catch (error) {
            console.error('Save failed', error);
            const errs = error.response?.data;
            if (errs) {
                // Try grabbing specific validation errors
                const firstErr = Object.values(errs)[0];
                toast.error(Array.isArray(firstErr) ? firstErr[0] : 'Failed to save platform parameters');
            } else {
                toast.error('Network or server error occurred');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Derived variables for Pagination & Search
    const filteredPlatforms = platforms.filter(p =>
        (p.name && p.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.website_url && p.website_url.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    const totalPages = Math.max(1, Math.ceil(filteredPlatforms.length / itemsPerPage));
    const paginatedPlatforms = filteredPlatforms.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // --- RENDERS ---

    if (view === 'list') {
        return (
            <div className="w-full max-w-6xl mx-auto animate-fade-in">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                    <h2 className="text-2xl font-black text-white flex items-center gap-3">
                        <Globe size={24} className="text-emerald-500" /> Platform Management
                    </h2>
                    <div className="flex items-center gap-4">
                        <div className="bg-slate-800/50 flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700">
                            <Search size={16} className="text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search platforms..."
                                className="bg-transparent border-none outline-none text-sm text-slate-200 placeholder-slate-500 w-56"
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                            />
                        </div>
                        <button
                            onClick={handleInitiateCreate}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-colors shadow-lg shadow-emerald-500/20 border border-emerald-500/50"
                        >
                            <Plus size={16} /> Create Platform
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-300">
                                <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-800">
                                    <tr>
                                        <th className="px-6 py-4 font-bold">Platform</th>
                                        <th className="px-6 py-4 font-bold text-center">Rating</th>
                                        <th className="px-6 py-4 font-bold text-center">Reviews</th>
                                        <th className="px-6 py-4 font-bold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {paginatedPlatforms.map((p) => (
                                        <tr key={p.id} className="hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-slate-800 overflow-hidden border border-slate-700 shrink-0 flex items-center justify-center">
                                                        {p.logo || p.profile_picture ? (
                                                            <img src={p.logo ? `http://localhost:8000${p.logo}` : ''} alt={p.name} className="w-full h-full object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
                                                        ) : (
                                                            <Globe size={20} className="text-slate-500" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-black text-white text-base group-hover:text-emerald-400 transition-colors flex items-center gap-2">{p.name}</div>
                                                        <a href={p.website_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 mt-0.5">
                                                            {p.website_url} <ExternalLink size={10} />
                                                        </a>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-1.5 text-amber-500 font-black">
                                                    <Star size={14} className="fill-amber-500" />
                                                    {p.average_rating ? Number(p.average_rating).toFixed(1) : '0.0'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center text-slate-400 font-bold">
                                                    <span className="bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">{p.total_reviews || 0}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2 text-xs">
                                                    <button
                                                        onClick={() => handleViewDetails(p.id)}
                                                        className="px-3 py-2 bg-slate-800 hover:bg-emerald-500/20 flex items-center gap-2 border border-slate-700 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-400 rounded-lg transition-all shadow-sm font-bold"
                                                    >
                                                        <Eye size={14} /> Details
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(p.id)}
                                                        className="px-3 py-2 bg-slate-800 hover:bg-rose-500/20 flex items-center gap-2 border border-slate-700 hover:border-rose-500/30 text-slate-300 hover:text-rose-500 rounded-lg transition-all shadow-sm font-bold"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredPlatforms.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-12 text-center text-slate-500 font-medium border-2 border-dashed border-slate-800/50 m-4 rounded-xl">No platforms found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {filteredPlatforms.length > 0 && (
                            <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-end bg-slate-900/50">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors text-sm font-bold"
                                    >
                                        Prev
                                    </button>
                                    <div className="flex gap-1">
                                        {[...Array(totalPages)].map((_, i) => (
                                            <button
                                                key={i + 1}
                                                onClick={() => setCurrentPage(i + 1)}
                                                className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-bold transition-colors ${currentPage === i + 1 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-transparent text-slate-400 hover:bg-slate-800'}`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors text-sm font-bold"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    if (view === 'detail') {
        if (!platformData && !detailsLoading) return null;

        return (
            <div className="w-full max-w-4xl mx-auto animate-fade-in pb-12">
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={() => setView('list')}
                        className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl"
                    >
                        <ArrowLeft size={16} /> Back to Platforms
                    </button>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleInitiateEdit}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2 text-sm"
                        >
                            <Edit2 size={16} /> Edit Platform
                        </button>
                        <button
                            onClick={() => handleDelete(platformData.id)}
                            className="px-4 py-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/20 font-bold rounded-xl transition-colors flex items-center gap-2 text-sm"
                        >
                            <Trash2 size={16} /> Delete
                        </button>
                    </div>
                </div>

                {detailsLoading ? (
                    <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : platformData ? (
                    <div className="space-y-6">
                        {/* Hero Header */}
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden shadow-xl">
                            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-emerald-500/10 to-transparent"></div>
                            <div className="relative flex flex-col md:flex-row gap-8 items-start">
                                <div className="w-32 h-32 bg-slate-800 rounded-2xl flex items-center justify-center border-2 border-slate-700/50 shrink-0 overflow-hidden shadow-xl">
                                    {platformData.logo ? (
                                        <img src={`http://localhost:8000${platformData.logo}`} alt="Logo" className="w-full h-full object-cover" />
                                    ) : (
                                        <Globe size={48} className="text-slate-600" />
                                    )}
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <h1 className="text-4xl font-black text-white tracking-tight">{platformData.name}</h1>
                                        <a href={platformData.website_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 mt-2 w-fit bg-blue-500/10 px-3 py-1 rounded-md">
                                            <ExternalLink size={14} /> {platformData.website_url}
                                        </a>
                                    </div>
                                    <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl text-slate-300 text-sm leading-relaxed">
                                        {platformData.description || "No description provided."}
                                    </div>
                                </div>

                                {/* Stats Block */}
                                <div className="shrink-0 flex flex-col gap-3 min-w-[160px]">
                                    <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                                        <span className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">Avg Rating</span>
                                        <div className="flex items-center gap-2 text-2xl font-black text-amber-500">
                                            <Star size={20} className="fill-amber-500" />
                                            {platformData.average_rating ? Number(platformData.average_rating).toFixed(1) : '0.0'}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold text-slate-400">
                                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl">
                                            <span className="text-emerald-500 block text-lg mb-0.5">{platformData.good_count || 0}</span> Good
                                        </div>
                                        <div className="bg-rose-500/10 border border-rose-500/20 p-2 rounded-xl">
                                            <span className="text-rose-500 block text-lg mb-0.5">{platformData.bad_count || 0}</span> Bad
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Reviews Section */}
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
                            <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
                                <MessageSquare className="text-indigo-400" size={20} /> User Reviews <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-md">{platformData.total_reviews || 0}</span>
                            </h3>

                            {platformData.reviews && platformData.reviews.length > 0 ? (
                                <div className="space-y-4">
                                    {platformData.reviews.map(review => (
                                        <div key={review.id} className="bg-slate-800/30 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-black text-white">
                                                        {review.user ? String(review.user).charAt(0).toUpperCase() : 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-white text-sm">{review.user || 'Anonymous'}</div>
                                                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">{new Date(review.created_at).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1 text-amber-500">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={12} className={i < review.rating ? "fill-amber-500 text-amber-500" : "fill-transparent text-slate-600"} />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-slate-300 text-sm pb-2">{review.comment || 'No comment text provided.'}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                                    <p className="text-slate-500 font-bold">No user reviews have been left for this platform yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : null}
            </div>
        );
    }

    if (view === 'create' || view === 'edit') {
        return (
            <div className="w-full max-w-3xl mx-auto animate-fade-in pb-12">
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={() => {
                            if (view === 'edit') setView('detail');
                            else setView('list');
                        }}
                        className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl"
                    >
                        <ArrowLeft size={16} /> Cancel
                    </button>
                    <h2 className="text-2xl font-black text-white">
                        {view === 'create' ? 'Create New Platform' : 'Edit Platform Parameters'}
                    </h2>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-6">
                    <form onSubmit={handleSaveForm} className="space-y-6">
                        {/* Logo Upload */}
                        <div className="flex flex-col items-center justify-center pb-6 border-b border-slate-800">
                            <div className="relative group cursor-pointer" onClick={() => document.getElementById('logoUpload').click()}>
                                <div className="w-24 h-24 rounded-2xl bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-600 group-hover:border-emerald-500 transition-colors">
                                    {logoFile ? (
                                        <img src={URL.createObjectURL(logoFile)} alt="Upload Preview" className="w-full h-full object-cover" />
                                    ) : (view === 'edit' && platformData?.logo) ? (
                                        <img src={`http://localhost:8000${platformData.logo}`} alt="Current Logo" className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon size={32} className="text-slate-500 group-hover:text-emerald-400" />
                                    )}
                                </div>
                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-800 text-xs font-bold px-3 py-1 rounded-full border border-slate-700 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    Change Logo
                                </div>
                            </div>
                            <input
                                id="logoUpload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) setLogoFile(e.target.files[0]);
                                }}
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Platform Name <span className="text-rose-500">*</span></label>
                                <input
                                    type="text"
                                    required
                                    value={formState.name}
                                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                                    placeholder="e.g. LinkedIn"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Website URL <span className="text-rose-500">*</span></label>
                                <input
                                    type="url"
                                    required
                                    value={formState.website_url}
                                    onChange={(e) => setFormState({ ...formState, website_url: e.target.value })}
                                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                                    placeholder="https://example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Description</label>
                            <textarea
                                value={formState.description}
                                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors min-h-[120px] resize-y"
                                placeholder="Write a succinct description to categorize this platform..."
                            ></textarea>
                        </div>

                        <div className="pt-4 border-t border-slate-800 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-black transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                            >
                                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Loader2 size={18} className="hidden" />}
                                {view === 'create' ? 'Publish Platform' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return null;
};

export default AdminPlatforms;
