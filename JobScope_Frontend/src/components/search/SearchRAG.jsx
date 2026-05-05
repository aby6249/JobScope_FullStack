import React, { useState } from 'react';
import { Search, Sparkles, Globe, FileText, Users, ArrowRight, Loader2, Star, Heart } from 'lucide-react';
import { searchRAG } from '../../services/api';

const SearchRAG = () => {
    const [query, setQuery] = useState('');
    const [selectedType, setSelectedType] = useState('all'); // 'all', 'platform', 'community', 'tool'
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setHasSearched(true);
        try {
            const res = await searchRAG(query, selectedType);
            // Filter out 0% match results as requested
            const filteredResults = (res.data.results || []).filter(item => item.score > 0);
            setResults(filteredResults);
        } catch (err) {
            console.error('Search failed:', err);
        } finally {
            setLoading(false);
        }
    };

    const searchTypes = [
        { label: 'All', value: 'all', icon: <Sparkles size={16} /> },
        { label: 'Platforms', value: 'platform', icon: <Globe size={16} /> },
        { label: 'Communities', value: 'community', icon: <Users size={16} /> },
        { label: 'Tools', value: 'tool', icon: <FileText size={16} /> },
    ];

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Search Header Section */}
            <section className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 sm:p-12 text-white shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                <div className="relative z-10 max-w-3xl">
                    <h1 className="text-4xl sm:text-5xl font-black font-outfit tracking-tight mb-4">
                        Discovery <span className="text-primary">Search</span>
                    </h1>
                    <p className="text-lg text-slate-400 font-medium leading-relaxed mb-8">
                        Our RAG-powered engine finds the best platforms, tools, and communities tailored to your tech stack.
                    </p>

                    <div className="space-y-6">
                        <form onSubmit={handleSearch} className="relative group">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={24} />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Try 'Python developer platforms' or 'ATS resume tools'..."
                                className="w-full pl-16 pr-32 py-5 bg-white/10 backdrop-blur-md border-2 border-white/10 rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-white placeholder:text-slate-500 shadow-2xl"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="absolute right-3 top-1/2 -translate-y-1/2 bg-primary text-white px-6 py-3 rounded-xl font-black text-sm hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/30 flex items-center gap-2 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : (
                                    <>
                                        Search <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Search Type Filters */}
                        <div className="flex flex-wrap gap-3">
                            {searchTypes.map((type) => (
                                <button
                                    key={type.value}
                                    onClick={() => setSelectedType(type.value)}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all border ${selectedType === type.value ? 'bg-white text-slate-900 border-white shadow-lg' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'}`}
                                >
                                    {type.icon}
                                    {type.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Results Section */}
            <section>
                {!hasSearched ? (
                    <div className="py-20 text-center border-2 border-dashed border-border rounded-[2.5rem] bg-card/30">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Sparkles className="text-primary" size={32} />
                        </div>
                        <h2 className="text-2xl font-black mb-2">Ready to explore?</h2>
                        <p className="text-muted-foreground font-medium italic">Enter a query above to start your AI-powered discovery journey.</p>
                    </div>
                ) : loading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-64 rounded-3xl bg-card border border-border animate-pulse flex flex-col p-6 gap-4">
                                <div className="w-12 h-12 bg-muted rounded-xl"></div>
                                <div className="h-6 bg-muted rounded-lg w-3/4"></div>
                                <div className="h-4 bg-muted rounded-lg w-1/2"></div>
                                <div className="mt-auto h-10 bg-muted rounded-xl"></div>
                            </div>
                        ))}
                    </div>
                ) : results.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {results.map((item) => (
                            <div key={item.id} className="p-6 rounded-3xl bg-card border border-border hover:border-primary/50 transition-all shadow-sm group hover:shadow-xl hover:-translate-y-1 flex flex-col h-full">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 rounded-2xl bg-muted/10 group-hover:scale-110 transition-transform">
                                        {item.type === 'platform' ? <Globe className="text-blue-500" size={24} /> :
                                         item.type === 'resume-tool' ? <FileText className="text-emerald-500" size={24} /> :
                                         <Users className="text-purple-500" size={24} />}
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-black text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full uppercase tracking-tighter">
                                        <Star size={12} fill="currentColor" />
                                        {(item.score * 100).toFixed(0)}% Match
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <h3 className="text-xl font-black mb-2 group-hover:text-primary transition-colors">{item.name}</h3>
                                    <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4 opacity-60">
                                        {item.type.replace('-', ' ')}
                                    </p>

                                    <div className="flex items-center gap-4 text-sm font-bold text-muted-foreground mb-6">
                                        <div className="flex items-center gap-1.5">
                                            <Star size={14} className="text-amber-500" /> {item.rating || '4.0'}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Heart size={14} className="text-rose-500" /> {item.likes || '0'}
                                        </div>
                                    </div>
                                </div>

                                <button className="w-full py-4 rounded-2xl bg-muted/10 group-hover:bg-primary group-hover:text-white font-black text-xs transition-all flex items-center justify-center gap-2 mt-auto">
                                    View Details <ArrowRight size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center border-2 border-dashed border-border rounded-[2.5rem] bg-card/30 opacity-50">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                            <X size={32} />
                        </div>
                        <h2 className="text-xl font-black">No results found</h2>
                        <p className="text-sm font-medium italic mt-2">Try adjusting your search terms or exploring other categories.</p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default SearchRAG;
