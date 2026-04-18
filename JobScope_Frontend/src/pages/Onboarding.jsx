import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile, searchSkills, searchStacks } from '../services/api';
import { toast } from 'sonner';
import { Briefcase, ChevronRight, Check, Loader2, User, Globe, FileText, ArrowLeft, X, Camera } from 'lucide-react';

const Onboarding = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));

    const [formData, setFormData] = useState({
        username: user?.username || '',
        bio: '',
        stack_name: '',
        skill_names: [],
        experience: '0-1'
    });

    const [profilePicture, setProfilePicture] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    // Autocomplete State
    const [skillInput, setSkillInput] = useState('');
    const [skillSuggestions, setSkillSuggestions] = useState([]);
    const [stackSuggestions, setStackSuggestions] = useState([]);
    const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
    const [showStackSuggestions, setShowStackSuggestions] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/');
        }
    }, [user, navigate]);

    // Autocomplete logic for Skills
    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            if (skillInput.length >= 1) {
                try {
                    const res = await searchSkills(skillInput);
                    setSkillSuggestions(res.data);
                } catch (e) { }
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
                try {
                    const res = await searchStacks(formData.stack_name);
                    setStackSuggestions(res.data);
                } catch (e) { }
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

    const handleSave = async () => {
        setIsLoading(true);
        try {
            if (profilePicture) {
                const data = new FormData();
                data.append('profile_picture', profilePicture);
                await updateProfile(data);
            }
            await updateProfile(formData);
            toast.success('Profile created successfully!');
            navigate('/home');
        } catch (err) {
            toast.error('Failed to save profile details');
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfilePicture(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSkip = () => {
        if (step < 3) {
            setStep(step + 1);
        } else {
            handleSave();
        }
    };

    const renderStepContent = () => {
        switch (step) {
            case 1:
                return (
                    <div className="space-y-6 animate-fade-in">
                        <div className="flex flex-col items-center gap-4 mb-2">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-3xl bg-primary/10 border-4 border-card shadow-xl overflow-hidden flex items-center justify-center">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Profile preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={40} className="text-primary/40" />
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-xl shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-all">
                                    <Camera size={16} />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageSelect} />
                                </label>
                            </div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Upload Photo</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Your Full Name</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted"
                                    placeholder="e.g. John Doe"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Professional Bio</label>
                            <div className="relative group">
                                <FileText className="absolute left-4 top-6 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-medium text-sm text-foreground placeholder:text-muted min-h-[120px] resize-none"
                                    placeholder="Write a short summary about yourself..."
                                />
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-6 animate-fade-in">
                        <div className="space-y-2 relative">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Primary Tech Stack</label>
                            <div className="relative group">
                                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="text"
                                    value={formData.stack_name}
                                    onChange={(e) => {
                                        setFormData({ ...formData, stack_name: e.target.value });
                                        setShowStackSuggestions(true);
                                    }}
                                    onFocus={() => setShowStackSuggestions(true)}
                                    className="w-full pl-12 pr-4 py-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted"
                                    placeholder="Search stacks (e.g. Backend...)"
                                />
                            </div>
                            {showStackSuggestions && stackSuggestions.length > 0 && (
                                <div className="absolute z-50 w-full mt-2 bg-card border-2 border-border rounded-2xl shadow-2xl overflow-hidden">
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

                        <div className="space-y-2">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Years of Experience</label>
                            <div className="relative group">
                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" size={20} />
                                <select
                                    value={formData.experience}
                                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground appearance-none cursor-pointer"
                                >
                                    <option className="bg-card text-foreground font-bold" value="0-1">0-1 years (Junior)</option>
                                    <option className="bg-card text-foreground font-bold" value="1-2">1-2 years</option>
                                    <option className="bg-card text-foreground font-bold" value="2-3">2-3 years</option>
                                    <option className="bg-card text-foreground font-bold" value="3-5">3-5 years (Mid-level)</option>
                                    <option className="bg-card text-foreground font-bold" value="5+">5+ years (Senior)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-6 animate-fade-in relative z-10">
                        <div className="space-y-4">
                            <label className="text-sm font-black text-foreground uppercase tracking-widest pl-1">Top Skills</label>

                            {formData.skill_names.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-4 bg-muted/5 rounded-2xl border border-border">
                                    {formData.skill_names.map((skill, i) => (
                                        <span key={i} className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-primary text-white text-[10px] font-black uppercase shadow-lg shadow-primary/20">
                                            {skill}
                                            <button onClick={() => removeSkill(skill)} className="p-0.5 hover:bg-white/20 rounded-md transition-colors">
                                                <X size={12} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="relative">
                                <input
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => {
                                        setSkillInput(e.target.value);
                                        setShowSkillSuggestions(true);
                                    }}
                                    onFocus={() => setShowSkillSuggestions(true)}
                                    className="w-full p-4 bg-muted/10 border-2 border-border rounded-2xl outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary transition-all font-bold text-sm text-foreground placeholder:text-muted"
                                    placeholder="Add skill (e.g. Python, React...)"
                                />
                                {showSkillSuggestions && (skillSuggestions.length > 0 || skillInput) && (
                                    <div className="absolute z-50 w-full mt-2 bg-card border-2 border-border rounded-2xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto custom-scrollbar">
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
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative font-inter">
            {/* Minimalist Header */}
            <div className="absolute top-8 left-8">
                <div className="flex items-center gap-2 group w-fit">
                    <div className="bg-primary p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-xl shadow-primary/20">
                        <Briefcase className="text-white" size={24} />
                    </div>
                    <span className="text-2xl font-black font-outfit tracking-tighter text-foreground">
                        <span className="text-primary">Job</span>Scope
                    </span>
                </div>
            </div>

            <div className="w-full max-w-xl bg-card border-2 border-border p-8 md:p-12 rounded-[2.5rem] shadow-2xl relative">

                {/* Progress Indicators */}
                <div className="flex items-center justify-center gap-3 mb-12">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all duration-300 ${step >= s ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-muted/20 text-muted-foreground'}`}>
                                {s}
                            </div>
                            {s !== 3 && (
                                <div className={`w-8 h-1 rounded-full ${step > s ? 'bg-primary' : 'bg-muted/20'}`} />
                            )}
                        </div>
                    ))}
                </div>

                <div className="mb-10 text-center">
                    <h1 className="text-3xl font-black font-outfit tracking-tight mb-2">
                        {step === 1 && "Tell us about yourself"}
                        {step === 2 && "What is your main focus?"}
                        {step === 3 && "Show off your skills"}
                    </h1>
                    <p className="text-muted-foreground font-medium">
                        {step === 1 && "This helps us personalize your JobScope experience."}
                        {step === 2 && "Let us know your core tech stack and experience level."}
                        {step === 3 && "Adding skills helps others discover you in the community."}
                    </p>
                </div>

                {renderStepContent()}

                <div className="mt-12 flex items-center justify-between pt-8 border-t border-border">
                    {step > 1 ? (
                        <button
                            onClick={() => setStep(step - 1)}
                            className="flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-xs hover:bg-muted/10 transition-colors uppercase tracking-widest text-muted-foreground group"
                        >
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            Back
                        </button>
                    ) : (
                        <div></div> // Spacer
                    )}

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleSkip}
                            className="px-6 py-4 rounded-2xl font-black text-xs hover:bg-muted/10 transition-colors uppercase tracking-widest text-muted-foreground"
                        >
                            Skip
                        </button>

                        {step < 3 ? (
                            <button
                                onClick={() => setStep(step + 1)}
                                className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs hover:opacity-90 hover:scale-[1.02] shadow-xl shadow-primary/20 transition-all uppercase tracking-widest group"
                            >
                                Next
                                <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSave}
                                disabled={isLoading}
                                className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs hover:opacity-90 hover:scale-[1.02] shadow-xl shadow-primary/20 transition-all uppercase tracking-widest group disabled:opacity-70 disabled:hover:scale-100"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                                Complete
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Onboarding;
