import React, { useState, useEffect, useRef } from 'react';
import { X, User, Camera, Save, Settings, LogOut, ChevronRight, Briefcase, FileText, Globe, Check, AlertCircle, Loader2 } from 'lucide-react';
import { getProfile, updateProfile, searchSkills, searchStacks } from '../../services/api';
import { toast } from 'sonner';

const ProfileDrawer = ({ isOpen, onClose, onLogout }) => {
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        username: '',
        bio: '',
        stack_name: '',
        skill_names: [],
        experience: '0-1'
    });

    // Autocomplete State
    const [skillInput, setSkillInput] = useState('');
    const [skillSuggestions, setSkillSuggestions] = useState([]);
    const [stackSuggestions, setStackSuggestions] = useState([]);
    const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
    const [showStackSuggestions, setShowStackSuggestions] = useState(false);

    const drawerRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            // Slight delay to allow the opening animation to start smoothly
            const timer = setTimeout(() => {
                fetchProfile();
            }, 50);
            return () => clearTimeout(timer);
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    const fetchProfile = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getProfile();
            setProfile(response.data);
            setFormData({
                username: response.data.username || '',
                bio: response.data.bio || '',
                stack_name: response.data.stack?.name || '',
                skill_names: response.data.skills?.map(s => s.name) || [],
                experience: response.data.experience || '0-1'
            });
        } catch (err) {
            setError('Failed to load profile. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        setError(null);
        try {
            await updateProfile(formData);
            await fetchProfile(); // Refresh profile data
            setIsEditing(false);
            toast.success('Profile details updated successfully!');
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.response?.data?.detail || 'Failed to update profile.';
            toast.error(errorMsg);
            setError(errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const data = new FormData();
        data.append('profile_picture', file);

        setIsSaving(true);
        try {
            await updateProfile(data);
            await fetchProfile();
            toast.success('Profile picture updated successfully!');
        } catch (err) {
            let errorMsg = 'Failed to upload image.';
            if (err.response) {
                // Server responded with an error
                errorMsg = err.response.data?.message || err.response.data?.detail || `Server Error (${err.response.status})`;
            } else if (err.request) {
                // Request was made but no response received
                errorMsg = 'Network Error: Check your connection or proxy.';
            } else {
                errorMsg = err.message;
            }
            toast.error(errorMsg);
            setError(errorMsg);
            console.error('Image upload error:', err);
        } finally {
            setIsSaving(false);
        }
    };

    // Autocomplete logic for Skills
    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            if (skillInput.length >= 1) {
                const res = await searchSkills(skillInput);
                setSkillSuggestions(res.data);
            } else {
                setSkillSuggestions([]);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [skillInput]);

    // Autocomplete logic for Stacks
    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            if (formData.stack_name.length >= 1) {
                const res = await searchStacks(formData.stack_name);
                setStackSuggestions(res.data);
            } else {
                setStackSuggestions([]);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [formData.stack_name]);

    const addSkill = (skill) => {
        if (!formData.skill_names.includes(skill)) {
            setFormData({ ...formData, skill_names: [...formData.skill_names, skill] });
        }
        setSkillInput('');
        setShowSkillSuggestions(false);
    };

    const removeSkill = (skill) => {
        setFormData({ ...formData, skill_names: formData.skill_names.filter(s => s !== skill) });
    };

    const getFullImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) {
            // If the URL is already absolute (pointing to localhost:8000), 
            // we strip the origin so it goes through our Vite proxy (/media/...)
            const path = url.split('8000')[1];
            return path || url;
        }
        return url;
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
                ref={drawerRef}
                className="relative w-full max-w-md bg-card border-l border-border h-full shadow-2xl flex flex-col transition-transform duration-300 animate-slide-in-right"
            >
                {/* Header */}
                <div className="p-6 border-b border-border flex items-center justify-between bg-muted/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <User size={20} />
                        </div>
                        <h2 className="text-xl font-black font-outfit tracking-tight">Your Profile</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-muted/20 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-4">
                            <Loader2 className="animate-spin text-primary" size={32} />
                            <p className="text-sm font-bold text-muted-foreground">Loading your profile...</p>
                        </div>
                    ) : (
                        <>
                            {/* Profile Picture Section */}
                            <div className="flex flex-col items-center gap-4 py-4">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-3xl bg-primary/10 border-4 border-card shadow-xl overflow-hidden flex items-center justify-center">
                                        {profile?.profile_picture ? (
                                            <img
                                                src={getFullImageUrl(profile.profile_picture)}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <User size={40} className="text-primary/40" />
                                        )}
                                    </div>
                                    <label className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-xl shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-all">
                                        <Camera size={16} />
                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                    </label>
                                </div>
                                <div className="text-center">
                                    <h3 className="text-lg font-black">{profile?.username}</h3>
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{profile?.email}</p>
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center gap-3 text-sm font-bold animate-shake">
                                    <AlertCircle size={18} />
                                    {error}
                                </div>
                            )}

                            {/* Info Tabs / Sections */}
                            {!isEditing ? (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Professional Bio</label>
                                        <div className="p-4 rounded-2xl bg-muted/10 border border-border min-h-[80px]">
                                            <p className="text-sm font-medium leading-relaxed italic text-foreground opacity-80">
                                                {profile?.bio || "No bio added yet. Tell us about your journey!"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Primary Stack</label>
                                            <div className="p-3 rounded-2xl bg-muted/10 border border-border flex items-center gap-2">
                                                <Globe size={14} className="text-primary" />
                                                <span className="text-sm font-bold">{profile?.stack?.name || 'Set Stack'}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Experience</label>
                                            <div className="p-3 rounded-2xl bg-muted/10 border border-border flex items-center gap-2">
                                                <Briefcase size={14} className="text-primary" />
                                                <span className="text-sm font-bold">{profile?.experience} years</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Skills & Tools</label>
                                        <div className="flex flex-wrap gap-2">
                                            {profile?.skills?.length > 0 ? profile.skills.map((skill, i) => (
                                                <span key={i} className="px-3 py-1.5 rounded-xl bg-primary/5 border border-primary/20 text-[10px] font-black text-primary uppercase">
                                                    {skill.name}
                                                </span>
                                            )) : <span className="text-xs text-muted-foreground italic">No skills listed</span>}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6 animate-fade-in">
                                    {/* Edit Username */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Full Name</label>
                                        <input
                                            type="text"
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                            className="w-full p-4 bg-muted/10 border border-border rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-bold"
                                        />
                                    </div>

                                    {/* Edit Bio */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Bio</label>
                                        <textarea
                                            value={formData.bio}
                                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                            className="w-full p-4 bg-muted/10 border border-border rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-medium min-h-[100px] resize-none"
                                            placeholder="Write a short professional summary..."
                                        />
                                    </div>

                                    {/* Edit Stack (with Autocomplete) */}
                                    <div className="space-y-2 relative">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Current Tech Stack</label>
                                        <input
                                            type="text"
                                            value={formData.stack_name}
                                            onChange={(e) => {
                                                setFormData({ ...formData, stack_name: e.target.value });
                                                setShowStackSuggestions(true);
                                            }}
                                            onFocus={() => setShowStackSuggestions(true)}
                                            className="w-full p-4 bg-muted/10 border border-border rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-bold"
                                            placeholder="Search stacks (e.g. Backend...)"
                                        />
                                        {showStackSuggestions && stackSuggestions.length > 0 && (
                                            <div className="absolute z-50 w-full mt-2 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
                                                {stackSuggestions.map((stack) => (
                                                    <button
                                                        key={stack.id}
                                                        onClick={() => {
                                                            setFormData({ ...formData, stack_name: stack.name });
                                                            setShowStackSuggestions(false);
                                                        }}
                                                        className="w-full p-4 text-left hover:bg-muted/10 text-sm font-bold transition-colors flex items-center justify-between"
                                                    >
                                                        {stack.name}
                                                        <Check size={14} className="text-primary" />
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Experience Slider/Select */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Years of Experience</label>
                                        <select
                                            value={formData.experience}
                                            onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                            className="w-full p-4 bg-muted/10 border border-border rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-bold appearance-none"
                                        >
                                            <option value="0-1">0-1 years (Junior)</option>
                                            <option value="1-2">1-2 years</option>
                                            <option value="2-3">2-3 years</option>
                                            <option value="3-5">3-5 years (Mid-level)</option>
                                            <option value="5+">5+ years (Senior)</option>
                                        </select>
                                    </div>

                                    {/* Skills (with Autocomplete) */}
                                    <div className="space-y-2 relative">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-1">Top Skills</label>
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {formData.skill_names.map((skill, i) => (
                                                <span key={i} className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-primary text-white text-[10px] font-black uppercase">
                                                    {skill}
                                                    <button onClick={() => removeSkill(skill)} className="p-0.5 hover:bg-white/20 rounded-md">
                                                        <X size={12} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        <input
                                            type="text"
                                            value={skillInput}
                                            onChange={(e) => {
                                                setSkillInput(e.target.value);
                                                setShowSkillSuggestions(true);
                                            }}
                                            onFocus={() => setShowSkillSuggestions(true)}
                                            className="w-full p-4 bg-muted/10 border border-border rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-bold"
                                            placeholder="Add skill (Python, React...)"
                                        />
                                        {showSkillSuggestions && (skillSuggestions.length > 0 || skillInput) && (
                                            <div className="absolute z-50 w-full mt-2 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto">
                                                {skillSuggestions.map((skill) => (
                                                    <button
                                                        key={skill.id}
                                                        onClick={() => addSkill(skill.name)}
                                                        className="w-full p-4 text-left hover:bg-muted/10 text-sm font-bold transition-colors flex items-center justify-between"
                                                    >
                                                        {skill.name}
                                                        <Check size={14} className="text-primary" />
                                                    </button>
                                                ))}
                                                {skillInput && !skillSuggestions.find(s => s.name.toLowerCase() === skillInput.toLowerCase()) && (
                                                    <button
                                                        onClick={() => addSkill(skillInput)}
                                                        className="w-full p-4 text-left hover:bg-primary/5 text-primary text-sm font-black transition-colors"
                                                    >
                                                        Add "{skillInput}" as new skill
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-border bg-muted/5 flex flex-col gap-3">
                    {!isEditing ? (
                        <>
                            <button
                                onClick={() => setIsEditing(true)}
                                className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-card border-2 border-border font-bold text-sm hover:bg-muted/10 transition-all hover:scale-[1.02]"
                            >
                                <Settings size={18} />
                                Update Profile Details
                            </button>
                            <button
                                onClick={onLogout}
                                className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-red-500/10 text-red-500 font-bold text-sm hover:bg-red-500/20 transition-all border border-red-500/20"
                            >
                                <LogOut size={18} />
                                Logout Session
                            </button>
                        </>
                    ) : (
                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsEditing(false)}
                                className="flex-1 p-4 rounded-2xl bg-card border-2 border-border font-bold text-sm hover:bg-muted/10 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="flex-[2] flex items-center justify-center gap-2 p-4 rounded-2xl bg-primary text-white font-black text-sm hover:opacity-90 shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
                            >
                                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Save Profile Changes
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileDrawer;
