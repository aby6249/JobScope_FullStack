import React, { useState, useEffect } from 'react';
import { FileText, Search, Plus, ArrowLeft, Edit2, Trash2, ExternalLink, Loader2, Image as ImageIcon, Briefcase, Link, Star, Eye, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'sonner';

const AdminResumeTools = () => {
    const [tools, setTools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // View Management: 'list', 'create', 'edit', 'detail'
    const [view, setView] = useState('list');
    const [selectedToolId, setSelectedToolId] = useState(null);
    const [toolData, setToolData] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // Form States
    const [formState, setFormState] = useState({ name: '', website_url: '', description: '' });
    const [logoFile, setLogoFile] = useState(null);
    const [currentLogoPreview, setCurrentLogoPreview] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (view === 'list') {
            fetchTools();
        }
    }, [view]);

    const fetchTools = async () => {
        setLoading(true);
        try {
            const response = await api.get('admin/resume-tools/');
            setTools(response.data);
        } catch (error) {
            console.error('Failed to fetch resume tools', error);
            toast.error('Failed to load resume tools');
        } finally {
            setLoading(false);
        }
    };

    const fetchToolDetails = async (id) => {
        setDetailsLoading(true);
        try {
            const response = await api.get(`admin/resume-tools/${id}/`);
            setToolData(response.data);
        } catch (error) {
            console.error('Failed to fetch tool details', error);
            toast.error('Failed to load tool details');
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleViewDetails = (id) => {
        setSelectedToolId(id);
        setView('detail');
        fetchToolDetails(id);
    };

    const handleInitiateCreate = () => {
        setFormState({ name: '', website_url: '', description: '' });
        setLogoFile(null);
        setCurrentLogoPreview(null);
        setView('create');
    };

    const handleInitiateEdit = (tool) => {
        setSelectedToolId(tool.id);
        setFormState({
            name: tool.name || toolData?.name || '',
            website_url: tool.website_url || toolData?.website_url || '',
            description: tool.description || toolData?.description || ''
        });
        setLogoFile(null);
        setCurrentLogoPreview(tool.logo || toolData?.logo);
        setView('edit');
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
        try {
            await api.delete(`admin/resume-tools/${id}/delete/`);
            toast.success("Resume site deleted successfully");
            if (view === 'list') {
                fetchTools();
            } else {
                setView('list');
            }
        } catch (error) {
            console.error('Failed to delete tool', error);
            toast.error('Failed to delete site');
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
                await api.post('admin/resume-tools/create/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Resume site added successfully!');
            } else if (view === 'edit') {
                await api.put(`admin/resume-tools/${selectedToolId}/update/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Resume site updated successfully!');
            }

            if (view === 'create') {
                setView('list');
            } else if (view === 'edit') {
                setView('detail');
                fetchToolDetails(selectedToolId);
            }
        } catch (error) {
            console.error('Save failed', error);
            const errs = error.response?.data;
            if (errs) {
                const firstErr = Object.values(errs)[0];
                toast.error(Array.isArray(firstErr) ? firstErr[0] : 'Failed to save changes');
            } else {
                toast.error('Network or server error occurred');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Filter pipeline
    const filteredTools = tools.filter(t =>
        (t.name && t.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.website_url && t.website_url.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    // --- RENDERS ---

    if (view === 'list') {
        return (
            <div className="w-full max-w-6xl mx-auto animate-fade-in pb-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-slate-800">
                    <h2 className="text-2xl font-black text-white flex items-center gap-3">
                        <FileText size={24} className="text-violet-500" /> Manage Resume Sites
                    </h2>
                    <div className="flex items-center gap-4 mt-4 md:mt-0">
                        <div className="bg-slate-800/50 flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700">
                            <Search size={16} className="text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search sites..."
                                className="bg-transparent border-none outline-none text-sm text-slate-200 placeholder-slate-500 w-56"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={handleInitiateCreate}
                            className="bg-violet-600 hover:bg-violet-500 text-white flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-colors border border-violet-500/50"
                        >
                            <Plus size={16} /> Add Site
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredTools.length > 0 ? (
                            filteredTools.map((tool) => (
                                <div key={tool.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-violet-500/50 transition-colors flex flex-col group">
                                    <div className="h-32 bg-slate-800/50 relative flex items-center justify-center p-4">
                                        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleInitiateEdit(tool)} className="p-1.5 bg-slate-700 hover:bg-violet-500 text-white rounded-lg transition-colors">
                                                <Edit2 size={12} />
                                            </button>
                                            <button onClick={() => handleDelete(tool.id, tool.name)} className="p-1.5 bg-slate-700 hover:bg-rose-500 text-white rounded-lg transition-colors">
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                        {tool.logo ? (
                                            <img src={`http://localhost:8000${tool.logo}`} alt={tool.name} className="max-w-[70%] max-h-full object-contain" />
                                        ) : (
                                            <Briefcase size={32} className="text-slate-600" />
                                        )}
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col">
                                        <h3 className="font-bold text-white text-lg mb-1 truncate">{tool.name}</h3>
                                        <a href={tool.website_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline mb-3 truncate block text-left">
                                            {tool.website_url}
                                        </a>
                                        <p className="text-sm text-slate-400 line-clamp-2 mb-4 flex-1">
                                            {tool.description || 'No description provided.'}
                                        </p>
                                        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                                            <span className="text-xs font-semibold text-slate-500">Added {new Date(tool.created_at).toLocaleDateString()}</span>
                                            <button
                                                onClick={() => handleViewDetails(tool.id)}
                                                className="text-xs font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1 bg-violet-500/10 px-3 py-1.5 rounded-lg transition-colors"
                                            >
                                                <Eye size={12} /> View Details
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-500 bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl">
                                <Search size={32} className="mb-3 text-slate-600" />
                                <p className="font-bold">No resume sites found.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    if (view === 'detail') {
        if (!toolData && !detailsLoading) return null;

        return (
            <div className="w-full max-w-4xl mx-auto animate-fade-in pb-12">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                    <button
                        onClick={() => setView('list')}
                        className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl"
                    >
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => handleInitiateEdit({ id: toolData.id, ...toolData })}
                            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl transition-colors flex items-center gap-2 text-sm"
                        >
                            <Edit2 size={16} /> Edit
                        </button>
                        <button
                            onClick={() => handleDelete(toolData.id, toolData.name)}
                            className="px-4 py-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 font-bold rounded-xl transition-colors flex items-center gap-2 text-sm"
                        >
                            <Trash2 size={16} /> Delete
                        </button>
                    </div>
                </div>

                {detailsLoading ? (
                    <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : toolData ? (
                    <div className="space-y-6">
                        {/* Main Info Card */}
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                            <div className="w-32 h-32 bg-slate-800 rounded-xl flex flex-col items-center justify-center border border-slate-700 shrink-0 p-3">
                                {toolData.logo ? (
                                    <img src={`http://localhost:8000${toolData.logo}`} alt="Logo" className="max-w-full max-h-full object-contain" />
                                ) : (
                                    <FileText size={40} className="text-slate-600" />
                                )}
                            </div>
                            <div className="flex-1">
                                <h1 className="text-3xl font-black text-white mb-2">{toolData.name}</h1>
                                <a href={toolData.website_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-medium flex items-center gap-1.5 text-sm mb-4">
                                    <Link size={14} /> {toolData.website_url}
                                </a>
                                <div className="bg-slate-800/40 border border-slate-800 p-4 rounded-xl text-slate-300 text-sm leading-relaxed">
                                    {toolData.description || "No description provided."}
                                </div>
                            </div>

                            {/* Ratings Block */}
                            <div className="shrink-0 flex gap-4 md:flex-col items-center md:items-end w-full md:w-auto">
                                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 text-center min-w-[120px] flex-1 md:flex-none">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Rating</p>
                                    <div className="flex items-center justify-center gap-1.5 text-xl font-bold text-amber-500">
                                        <Star size={18} className="fill-amber-500" />
                                        {toolData.average_rating ? Number(toolData.average_rating).toFixed(1) : '0.0'}
                                    </div>
                                </div>
                                <div className="flex gap-2 w-full md:w-auto flex-1 md:flex-none">
                                    <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-center flex-1">
                                        <span className="block text-lg font-bold text-emerald-500">{toolData.good_count || 0}</span>
                                        <span className="text-[10px] uppercase font-bold text-slate-500">Good</span>
                                    </div>
                                    <div className="bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 text-center flex-1">
                                        <span className="block text-lg font-bold text-rose-500">{toolData.bad_count || 0}</span>
                                        <span className="text-[10px] uppercase font-bold text-slate-500">Bad</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Reviews */}
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
                            <h3 className="text-lg font-black text-white flex items-center gap-2 mb-6">
                                <MessageSquare size={18} className="text-violet-400" /> User Reviews ({toolData.total_reviews || 0})
                            </h3>

                            {toolData.reviews && toolData.reviews.length > 0 ? (
                                <div className="space-y-4">
                                    {toolData.reviews.map(review => (
                                        <div key={review.id} className="bg-slate-800/30 border border-slate-800 rounded-xl p-5">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-700 font-bold text-white flex items-center justify-center text-sm">
                                                        {review.user ? String(review.user).charAt(0).toUpperCase() : 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-white text-sm">{review.user || 'User'}</div>
                                                        <div className="text-xs text-slate-500">{new Date(review.created_at).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={14} className={i < review.rating ? "fill-amber-500 text-amber-500" : "fill-transparent text-slate-600"} />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-slate-300 text-sm">{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 bg-slate-800/20 rounded-xl border border-dashed border-slate-800">
                                    <p className="text-slate-500 font-medium">No reviews have been left yet.</p>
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
            <div className="w-full max-w-2xl mx-auto animate-fade-in pb-12">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                    <button
                        onClick={() => setView('list')}
                        className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                    >
                        <ArrowLeft size={16} /> Cancel
                    </button>
                    <h2 className="text-2xl font-black text-white">
                        {view === 'create' ? 'Add Resume Site' : 'Edit Resume Site'}
                    </h2>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
                    <form onSubmit={handleSaveForm} className="space-y-6">
                        {/* Logo Upload */}
                        <div className="flex flex-col items-center justify-center pb-6 border-b border-slate-800 text-center">
                            <label className="text-xs font-bold text-slate-400 uppercase mb-3 text-center block">Site Logo</label>
                            <div className="relative group cursor-pointer inline-block mx-auto mb-2" onClick={() => document.getElementById('logoUpload').click()}>
                                <div className="w-24 h-24 mx-auto rounded-xl bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-600 group-hover:border-violet-500 transition-colors p-2">
                                    {logoFile ? (
                                        <img src={URL.createObjectURL(logoFile)} alt="Upload Preview" className="max-w-full max-h-full object-contain" />
                                    ) : (view === 'edit' && currentLogoPreview) ? (
                                        <img src={`http://localhost:8000${currentLogoPreview}`} alt="Current Logo" className="max-w-full max-h-full object-contain" />
                                    ) : (
                                        <ImageIcon size={32} className="text-slate-500 group-hover:text-violet-400 transition-colors" />
                                    )}
                                </div>
                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-800 text-xs font-bold px-3 py-1 rounded-full border border-slate-700 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    Upload Image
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

                        <div className="grid md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase">Site Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={formState.name}
                                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                                    placeholder="e.g. Canva resumes"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase">Website URL *</label>
                                <input
                                    type="url"
                                    required
                                    value={formState.website_url}
                                    onChange={(e) => setFormState({ ...formState, website_url: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                                    placeholder="https://example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">Description</label>
                            <textarea
                                value={formState.description}
                                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors min-h-[120px] resize-y"
                                placeholder="Describe the site..."
                            ></textarea>
                        </div>

                        <div className="pt-4 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Loader2 size={18} className="hidden" />}
                                {view === 'create' ? 'Add Resume Site' : 'Save Site Settings'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return null;
};

export default AdminResumeTools;
