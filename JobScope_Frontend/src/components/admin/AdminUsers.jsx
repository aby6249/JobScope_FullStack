import React, { useState, useEffect } from 'react';
import { Users, Ban, CheckCircle, Search, X, Save, Lock, Eye, ArrowLeft, Image as ImageIcon, Briefcase, Code, LayoutDashboard, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'sonner';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 6;

    // View Management
    const [view, setView] = useState('list'); // 'list', 'detail', 'edit'
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [userData, setUserData] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // Edit Form State
    const [editForm, setEditForm] = useState({ username: '', email: '', bio: '', experience: '', stack: '', skills: '' });
    const [profilePicture, setProfilePicture] = useState(null);

    useEffect(() => {
        if (view === 'list') {
            fetchUsers();
        }
    }, [view]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get('admin/users/');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    const fetchUserDetails = async (id) => {
        setDetailsLoading(true);
        try {
            const res = await api.get(`admin/users/${id}/`);
            setUserData(res.data);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load user details");
            setView('list');
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleViewDetails = (id) => {
        setSelectedUserId(id);
        setView('detail');
        fetchUserDetails(id);
    };

    const handleBackToList = () => {
        setView('list');
        setSelectedUserId(null);
        setUserData(null);
    };

    const handleBlock = async (id, currentStatus) => {
        try {
            if (currentStatus) {
                await api.post(`admin/users/${id}/block/`);
                toast.success("User successfully blocked");
            } else {
                await api.post(`admin/users/${id}/unblock/`);
                toast.success("User successfully unblocked");
            }
            // Update local state without full refetch if we're on details page
            if (view === 'detail' && userData?.id === id) {
                setUserData({ ...userData, is_active: !currentStatus });
            } else if (view === 'list') {
                fetchUsers();
            }
        } catch (err) {
            console.error(err);
            toast.error("Action failed");
        }
    };

    const initiateEdit = () => {
        setEditForm({
            username: userData.username || '',
            email: userData.email,
            bio: userData.bio || '',
            experience: userData.experience || '',
            stack: userData.stack || '',
            skills: Array.isArray(userData.skills) ? userData.skills.join(', ') : ''
        });
        setProfilePicture(null);
        setView('edit');
    };

    const handleEditSave = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('username', editForm.username);
            formData.append('email', editForm.email); // Required lockout binding

            if (editForm.bio.trim() !== '') formData.append('bio', editForm.bio);
            if (editForm.experience.trim() !== '') formData.append('experience', editForm.experience);
            if (editForm.stack.trim() !== '') formData.append('stack', editForm.stack);

            if (editForm.skills.trim() !== '') {
                const skillsList = editForm.skills.split(',').map(s => s.trim()).filter(s => s);
                skillsList.forEach(skill => formData.append('skills', skill));
            }
            if (profilePicture) {
                formData.append('profile_picture', profilePicture);
            }

            await api.put(`admin/users/${selectedUserId}/update/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("User profile updated successfully");
            setView('detail');
            fetchUserDetails(selectedUserId); // refresh the data layout
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.email?.[0] || err.response?.data?.username?.[0] || "Failed to update user profile");
        }
    };

    // Render List View
    if (view === 'list') {
        const filteredUsers = users
            .filter(u => !u.is_staff && u.username !== 'admin')
            .filter(u => statusFilter === 'all' ? true : statusFilter === 'active' ? u.is_active : !u.is_active)
            .filter(u =>
                (u.username && u.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (u.email && u.email.toLowerCase().includes(searchQuery.toLowerCase()))
            )
            .sort((a, b) => (a.username || '').localeCompare(b.username || ''));

        const totalPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
        const paginatedUsers = filteredUsers.slice((currentPage - 1) * usersPerPage, currentPage * usersPerPage);

        return (
            <div className="w-full max-w-6xl mx-auto animate-fade-in">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
                    <h2 className="text-2xl font-black text-white flex items-center gap-3">
                        <Users size={24} className="text-indigo-500" /> User Management
                    </h2>
                    <div className="flex items-center gap-4">
                        <div className="bg-slate-800/50 flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700">
                            <Search size={16} className="text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search users by name or email..."
                                className="bg-transparent border-none outline-none text-sm text-slate-200 placeholder-slate-500 w-64"
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                            />
                        </div>
                        <select
                            className="bg-slate-800/50 border border-slate-700 text-sm text-slate-200 outline-none rounded-xl px-4 py-2 hover:border-indigo-500/50 transition-colors cursor-pointer"
                            value={statusFilter}
                            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active Only</option>
                            <option value="blocked">Blocked Only</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 flex justify-center"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-300">
                                <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-800">
                                    <tr>
                                        <th className="px-6 py-4 font-bold">User</th>
                                        <th className="px-6 py-4 font-bold">Role</th>
                                        <th className="px-6 py-4 font-bold">Status</th>
                                        <th className="px-6 py-4 font-bold">Registered</th>
                                        <th className="px-6 py-4 font-bold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {paginatedUsers.map((u) => (
                                        <tr key={u.id} className="hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black uppercase text-sm border ${u.is_active ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'bg-red-500/20 text-red-500 border-red-500/30'}`}>
                                                        {u.username ? u.username.charAt(0) : 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-white text-base group-hover:text-indigo-400 transition-colors">{u.username || 'Unknown'}</div>
                                                        <div className="text-xs text-slate-500 font-medium">{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 bg-slate-800 text-slate-400 border border-slate-700 rounded-md text-[10px] font-bold uppercase tracking-wider">User</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {u.is_active ? (
                                                    <div className="flex items-center gap-1.5 text-emerald-400">
                                                        <CheckCircle size={14} /> <span className="text-xs font-bold uppercase">Active</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5 text-rose-500">
                                                        <Ban size={14} /> <span className="text-xs font-bold uppercase">Blocked</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 font-medium text-xs">
                                                {u.created_at ? new Date(u.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2 text-xs">
                                                    <button
                                                        onClick={() => handleViewDetails(u.id)}
                                                        className="px-3 py-1.5 bg-slate-800 hover:bg-amber-500/20 flex items-center gap-2 border border-slate-700 hover:border-amber-500/30 text-slate-300 hover:text-amber-400 rounded-lg transition-all shadow-sm"
                                                    >
                                                        <Eye size={14} /> <span className="font-bold">Details</span>
                                                    </button>

                                                    <button
                                                        onClick={() => handleBlock(u.id, u.is_active)}
                                                        className={`px-3 py-1.5 border rounded-lg transition-all flex items-center gap-2 shadow-sm ${u.is_active
                                                            ? 'bg-slate-800 hover:bg-rose-500/20 border-slate-700 hover:border-rose-500/30 text-slate-400 hover:text-rose-500'
                                                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-500'
                                                            }`}
                                                    >
                                                        {u.is_active ? (
                                                            <><Ban size={14} /><span className="font-bold">Block</span></>
                                                        ) : (
                                                            <><CheckCircle size={14} /><span className="font-bold">Unblock</span></>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium border-2 border-dashed border-slate-800/50 m-4 rounded-xl">No users found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {filteredUsers.length > 0 && (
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
                                                className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-bold transition-colors ${currentPage === i + 1 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-transparent text-slate-400 hover:bg-slate-800'}`}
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

    // Render Detail/Edit Views common shell
    if (!userData && !detailsLoading) return null;

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in">
            {/* Header Toolbar */}
            <div className="flex items-center justify-between mb-8">
                <button
                    onClick={view === 'edit' ? () => setView('detail') : handleBackToList}
                    className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl"
                >
                    <ArrowLeft size={16} /> {view === 'edit' ? 'Cancel Editing' : 'Back'}
                </button>

                {view === 'detail' && userData && (
                    <div className="flex gap-3 text-sm font-bold">
                        <button
                            onClick={initiateEdit}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                            <LayoutDashboard size={14} /> Edit Profile
                        </button>
                        <button
                            onClick={() => handleBlock(userData.id, userData.is_active)}
                            className={`px-4 py-2 flex items-center gap-2 rounded-xl transition-colors ${userData.is_active ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20' : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'}`}
                        >
                            {userData.is_active ? <><Ban size={14} /> Block Account</> : <><CheckCircle size={14} /> Unblock Account</>}
                        </button>
                    </div>
                )}
            </div>

            {detailsLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-indigo-500 w-10 h-10" /></div>
            ) : view === 'detail' && userData ? (
                /* Profile Display State */
                <div className="space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden shadow-xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] -mr-10 -mt-20"></div>

                        <div className="flex items-center gap-8 relative z-10">
                            <div className="w-32 h-32 rounded-2xl bg-slate-800 border-2 border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow-xl">
                                {userData.profile_picture ? (
                                    <img src={`http://localhost:8000${userData.profile_picture}`} alt={userData.username} className="w-full h-full object-cover" />
                                ) : (
                                    <ImageIcon size={40} className="text-slate-600" />
                                )}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h1 className="text-3xl font-black text-white">{userData.username}</h1>
                                    {userData.is_active ? (
                                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded text-[10px] uppercase font-bold tracking-widest">Active</span>
                                    ) : (
                                        <span className="px-2 py-0.5 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded text-[10px] uppercase font-bold tracking-widest">Blocked</span>
                                    )}
                                </div>
                                <p className="text-sm font-medium text-slate-400 mb-4">{userData.email}</p>

                                {userData.bio && (
                                    <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
                                        <p className="text-sm text-slate-300 leading-relaxed italic">"{userData.bio}"</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
                            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Briefcase size={16} /> Professional Data
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase">Experience Level</p>
                                    <p className="text-base font-bold text-white mt-0.5">{userData.experience || 'Not Specified'}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase">Primary Stack</p>
                                    <p className="text-base font-bold text-white mt-0.5">{userData.stack || 'Not Specified'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
                            <h3 className="text-sm font-black text-emerald-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Code size={16} /> Acquired Skills
                            </h3>
                            {userData.skills && userData.skills.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {userData.skills.map((skill, idx) => (
                                        <span key={idx} className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-slate-300 shadow-sm">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm font-medium text-slate-500 italic">No skills registered on profile.</p>
                            )}
                        </div>
                    </div>
                </div>
            ) : view === 'edit' && userData ? (
                /* Application Edit Form */
                <form onSubmit={handleEditSave} className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-[80px] -mr-20 -mt-20"></div>
                    <div className="relative z-10">
                        <h2 className="text-2xl font-black text-white mb-6 border-b border-slate-800 pb-4">Editing Database Entry: {userData.username}</h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Left Column Security */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Core Credentials</h3>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Username</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500"
                                        value={editForm.username}
                                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        className="w-full bg-slate-950/50 border border-slate-800/50 text-slate-500 rounded-xl px-4 py-3 outline-none cursor-not-allowed"
                                        value={editForm.email}
                                        disabled
                                    />
                                    <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1"><Lock size={10} /> Authenticator ID cannot be mutated.</p>
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 mt-8">Media Overrides</h3>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Avatar Direct Upload</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white outline-none text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-black file:bg-indigo-500/20 file:text-indigo-400 hover:file:bg-indigo-500/30 cursor-pointer"
                                        onChange={(e) => setProfilePicture(e.target.files[0])}
                                    />
                                </div>
                            </div>

                            {/* Right Column Profile Meta */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Metadata Object</h3>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Bio Header</label>
                                    <textarea
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 resize-none h-20"
                                        value={editForm.bio}
                                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                    ></textarea>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Experience</label>
                                        <select
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500"
                                            value={editForm.experience}
                                            onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                                        >
                                            <option value="">Unset</option>
                                            <option value="Fresher">Fresher</option>
                                            <option value="1-2">1-2 Years</option>
                                            <option value="3-5">3-5 Years</option>
                                            <option value="5+">5+ Years</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Tech Stack</label>
                                        <input
                                            type="text"
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500"
                                            value={editForm.stack}
                                            onChange={(e) => setEditForm({ ...editForm, stack: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Skill Nodes Array</label>
                                    <input
                                        type="text"
                                        placeholder="Comma-separated matrix..."
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-emerald-500"
                                        value={editForm.skills}
                                        onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                                    />
                                    <p className="text-[10px] text-slate-500 mt-2">Example: Django, React, Kubernetes</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 mt-6 border-t border-slate-800 flex justify-end">
                            <button type="submit" className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-500/20">
                                <Save size={18} /> Save Changes
                            </button>
                        </div>
                    </div>
                </form>
            ) : null}
        </div>
    );
};

export default AdminUsers;
